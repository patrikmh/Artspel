import {Paint,sampler} from './pigment.js';

const {PI,atan2,cos,sin,hypot,min,max,round}=Math,turn=2*PI;
const core=[-2.7,3],eye=[-3.72,4.99],sun=[-.22,1.48];
const up=[0,1,0],clamp=(n,a,b)=>max(a,min(b,n)),sat=n=>clamp(n,0,1);
const inside=(x,z)=>x>-6.55&&x<1.02&&z>-.5&&z<7.8;
const away=(p,x,z)=>hypot(x-p[0],z-p[1]);
const warmth=h=>h===2||h===3;
const side=i=>i>=4&&i<12?2:1;
const count=(a,n)=>a?.ring?.filter(v=>v===n).length??0;
const paints=[
 [0x205d71,0x399579,0x9aca66,0xe2ed8e,0xfffbc8],
 [0x663565,0xc45c46,0xffa540,0xffd669,0xfff9c4],
 [0x653d70,0xba6b44,0xef9226,0xffda73,0xfffbd7]
];
function hint(a,n){
 const b=a?.openAir?.moment,east=count(b,1),west=count(b,2);
 const hints=a?.studies?.moment?['She has found her place.']:b?.sun>=2?[
   'It is only in the mirror that the wings have grown warm.',
   'When the sun sinks, the two pairs of wings take the same colour.',
   'Walk across the golden wings in the water in evening glow. From there, walk to the middle of the lily pad.'
 ]:b?.sun===1?[
   'There is a glitter in my footprints.',
   'Two pairs of wings. The ones on the water are quite cold.',
   'Carry the light to the wings in the water below the pad. Choose evening glow and walk across the wings to the middle of the pad.'
 ]:east>=5?[
   'One side holds. The other is thin as mist.',
   'The last warmth of the day stays on the west side of the pad.',
   'In evening glow, walk in a half circle along the left edge, from one tip of the light to the other.'
 ]:west>=5?[
   'One half of the pad has its colour. The other is waiting.',
   'The morning brushes the east side.',
   'Choose forenoon and follow the right edge with your feet. Walk in an arc along the whole half.'
 ]:[
   'She needs something that will hold her. Or a little warmth.',
   'Low light makes the edges of the pad glow. Where I walk, the colour stays.',
   'Walk in an arc along the right edge of the pad in the forenoon, and the left in evening glow. Or fetch the glitter of the sun in midday light.'
 ];
 return hints[min(hints.length,max(1,n||1))-1]
}
function retain(line,x,z){
 if(line.length&&away(line.at(-1),x,z)<.105)return;
 if(line.length>110)line.splice(1,line.length-2,...line.slice(1,-1).filter((_,j)=>j%2));
 line.push([round(x*100)/100,round(z*100)/100])
}
function result(b,method){
 const paths=method==='sun'?[b.line]:b.leaves;
 const strokes=paths.filter(p=>p.length>1).map(path=>path.map(([x,z])=>[sat(.5+(x+2.7)*.17),sat(.5+(z-3)*.17)]));
 return {method,strokes}
}
function motion(ripples){
 let previous,path,lastSide=0;
 return function step(a,{x,z,speed=0}){
   if(!a||a.studies?.moment||!inside(x,z)){
     previous=path=null;lastSide=0;return
   }
   const hour=a.light??0,d=away(core,x,z);
   const area=hour===0?1:hour===3?2:0;
   const nearSun=warmth(hour)&&away(sun,x,z)<.76;
   if(!a.openAir?.moment&&!nearSun&&(d>2.05||!area)){
     previous=path=null;lastSide=0;return
   }
   const b=(a.openAir??={}).moment??={};
   b.ring??=Array(16).fill(0);b.sun??=0;b.line??=[];b.leaves??=[];
   const onEcho=away(eye,x,z)<.79;
   let event;
   if(nearSun&&b.sun===0){
     b.sun=1;b.line=[sun.slice()];
     event={note:'A crumb of sun came with me.'}
   }
   if(b.sun===1||b.sun===3){
     // A route interrupted by a visit elsewhere resumes with a fresh
     // sweep. Never draw a straight chord across an unseen crossing.
     if(b.line.length&&away(b.line.at(-1),x,z)>1.9)b.line=[];
     retain(b.line,x,z)
   }
   if(b.sun===1&&onEcho){
     b.sun=hour===3?3:2;retain(b.line,...eye);
     event={note:'In the mirror she was given golden wings.'}
   }else if(b.sun===2&&onEcho&&hour===3){
     b.sun=3;retain(b.line,...eye);
     event={note:'The warmth follows me again.'}
   }
   if(b.sun===3&&hour!==3)b.sun=2;
   if(b.sun===3&&d<.72){
     retain(b.line,...core);ripples?.strike(...core,.71);
     return {note:'The warmth reached through the surface.',result:result(b,'sun')}
   }
   // Swept foot positions fill consecutive sectors. Going over the
   // same bright patch repeatedly never paints the rest of the leaf.
   const before=count(b,area),u=previous;
   previous={x,z,b};
   const length=u?hypot(x-u.x,z-u.z):0;
   const join=u&&length<.72&&u.b===b&&area===lastSide;
   const steps=join?max(1,Math.ceil(length/.08)):1;
   if(!join)path=null;
   lastSide=area;
   for(let j=1;area&&j<=steps;j++){
     const px=join?u.x+(x-u.x)*j/steps:x,pz=join?u.z+(z-u.z)*j/steps:z;
     const r=away(core,px,pz);
     const sector=Math.floor((turn+atan2(pz-core[1],px-core[0]))*16/turn)%16;
     if(r<.61||r>2.01||side(sector)!==area){path=null;continue}
     if(speed<.016&&length<.03&&b.ring[sector])continue;
     b.ring[sector]=area;
     if(!path){
       path=[];b.leaves.push(path);
       if(b.leaves.length>15)b.leaves.shift()
     }
     retain(path,px,pz)
   }
   if(area){
     const now=count(b,area);
     if(now>before){
       if(now>=5&&count(b,3-area)>=5){
         ripples?.strike(...core,.65);
         return {note:'The pad holds. She is resting.',result:result(b,'leaf')}
       }
       if(before<5&&now>=5)event??={note:'Half a water lily. The light reaches no further.'};
       else if(!before)event??={note:area===1?'My steps leave green on the pad.':'A streak of amber stays behind.'};
     }
   }
   if(event)ripples?.strike(x,z,.35);
   return event
 }
}

function camera(cam){
 const reach=3.78/(cam.aspect*Math.tan(cam.fov*PI/360));
 const r=clamp(reach+1.3,7.36,8.45),zoom=min(1,(r-1.3)/reach);
 if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix()}
 cam.position.set(-2.7,r*.695,3.54+r*.719);
 cam.up.set(0,1,0);cam.lookAt(-2.7,.1,3.54);cam.updateMatrixWorld()
}
function point(ray,a){
 const {origin:o,direction:d}=ray;
 if(d.y>-.005)return;
 const t=-o.y/d.y;
 let x=clamp(o.x+t*d.x,-6.13,.91),z=clamp(o.z+t*d.z,-.2,7.38);
 const b=a?.openAir?.moment,hr=a?.light??0;
 if(warmth(hr)&&!b?.sun&&away(sun,x,z)<.93)[x,z]=sun;
 else if(b?.sun&&b.sun!==3&&away(eye,x,z)<1.06)[x,z]=eye;
 else if(b?.sun===3&&away(core,x,z)<1.04)[x,z]=core;
 return {x,z}
}

// An incomplete leaf painted into the pond. Its vanes and veins
// rise over the real lily pad and inherit the local wave heights.
function rims(scene,ripples,r,pick){
 const groups=[];
 for(let i=0;i<16;i++){
   const j=side(i),p=new Paint(),pal=paints[j-1],centre=(i+.5)*turn/16;
   for(let h=0;h<26;h++){
     const a=centre+r(-.193,.193),l=r(1.13,1.42)+.074*sin(a*5),d=r(.67,.89);
     const pt=(w,f)=>[cos(a+f)*w,.103+.052*(1.4-w),sin(a+f)*w];
     const c=pick([pal[0],pal[1],pal[1],pal[2]]);
     p.dash(pt(d,0),pt(l,-.05),r(.014,.064),c,r(.006,.021),pick([pal[1],pal[2],pal[3]]),up);
     if(h%2===0)p.dash(pt(l,-.05),pt(l+.061,.012),r(.007,.03),pal[3],.005,pal[4],up)
   }
   for(let h=0;h<13;h++){
     const a=centre+r(-.17,.17),d=r(1.09,1.4);
     const at=u=>[d*cos(u),.126,d*sin(u)];
     p.dash(at(a),at(a+.076),r(.012,.036),pick(pal.slice(2)),.003,pal[4],up)
   }
   const m=p.mesh(scene,'Lumière sur le limbe',{transparent:true,opacity:.88,depthWrite:false,forceSinglePass:true});
   m.renderOrder=5.6;groups.push({i,j,m,centre})
 }
 return (t,b,hr)=>{
   for(const {m,i,j,centre} of groups){
     const paint=b?.ring?.[i],light=hr===(j===1?0:3);
     m.visible=!!paint||light;
     if(!m.visible)continue;
     const a=.87+.13*sin(3*centre-1.6*t),h=ripples?.sample(core[0]+cos(centre),core[1]+sin(centre))||0;
     m.position.set(core[0],h,core[1]);
     m.material.opacity=paint?.98:a*.39;
     m.scale.setScalar(paint?1.06:.93+.028*sin(3*t-centre));
   }
 }
}
function wingtips(scene,r,pick){
 const p=new Paint();
 const active=[0xffffff,0xffe6aa,0xf6bc52,0xc86e37,0xf09622];
 const pale=[0xf1ffed,0xe3fbf9,0x98eee8,0x2d99c3,0x393e81];
 const shapes=[];
 for(let c=0;c<2;c++){
   const colors=c?active:pale;
   const body=(x,z)=>[x,.079,z];
   for(const side of [-1,1])for(const a of [-1,1]){
     const at=(u,off=0)=>[side*(.015+.74*u),.065+.018*sin(u*PI),u*a*.26+.045*a+sin(u*PI)*off];
     for(let j=0;j<20;j++){
       const v=r(-.118,.118),u=r(.08,.25);
       p.dash(at(u,v),at(r(.85,1.07),v+r(-.03,.03)),r(.012,.044),
         pick([colors[4],colors[3],colors[2]]),.002,pick(colors.slice(0,3)),up)
     }
     p.dash(at(.17,-.094),at(1.01,0),.017,colors[1],.007,colors[0],up);
     p.dash(at(.68,.048),at(.91,.065),.031,0xef8236,.014,colors[1],up);
   }
   p.dash(body(0,-.28),body(.018,.58),.068,colors[4],.014,colors[2],up);
   p.dash(body(-.036,-.32),body(-.024,.42),.016,colors[0],.003,colors[1],up);
   for(let j=0;j<12;j++){
     const z=.06+j*.04;
     p.dash(body(-.026,z),body(.061,z),.008,colors[j%2],.006,colors[3],up)
   }
   const m=p.mesh(scene,'L’autre libellule',{transparent:true,opacity:.85,depthWrite:false,forceSinglePass:true});
   m.renderOrder=6.4;shapes.push(m)
 }
 return (t,b,h)=>{
   const bright=(b?.sun||0)>1;
   for(const [j,m] of shapes.entries()){
     m.visible=(!!j===bright);
     m.position.set(eye[0],h,eye[1]);m.rotation.y=.47+.026*sin(2*t);
     m.scale.set((bright?1.07:.96)+.08*sin(t*5),1,.86+.13*cos(t*4));
     m.material.opacity=bright?.96:(b?.sun===1?.83:.62)+.125*sin(2.6*t)
   }
 }
}
function shimmer(scene,r,pick){
 const p=new Paint();
 for(let i=0;i<188;i++){
   const d=r(0,.61),a=r(0,turn);
   const v=d*sin(a),x=.9*d*cos(a),z=v*(1.05+1.6*d),w=r(.04,.19)*(1-.6*d);
   const c=d<.33?pick([0xfffdcc,0xffef86,0xffffee]):pick([0xee823e,0xffba39,0xffcc89,0xfce58a]);
   p.dash([x-w,.073,z],[x+w,.076,z+r(-.018,.018)],r(.011,.056),c,.005,pick([c,0xfffce4]),up)
 }
 const m=p.mesh(scene,'Soleil dans la mare',{transparent:true,opacity:.94,depthWrite:false,forceSinglePass:true});
 m.renderOrder=6.1;
 return (t,b,hr,h)=>{
   m.visible=warmth(hr)&&!b?.sun;
   m.position.set(sun[0]+.068*sin(t*1.41),h,sun[1]);m.rotation.y=.036*sin(1.5*t);
   m.material.opacity=.83+.15*cos(t*2.85)
 }
}
function sunlight(scene){
 const fill=new Paint();let lastLine,lastTip,lastSize,bundle;
 for(let j=0;j<114*7;j++)fill.dash([0,0,0],[1,0,0],.01,0xffffff);
 const m=fill.mesh(scene,'La trace du soleil',{transparent:true,depthWrite:false,forceSinglePass:true});
 m.frustumCulled=false;m.renderOrder=6.28;
 const {position,color}=m.geometry.attributes;
 return (t,b)=>{
   const line=b?.line;
   m.visible=!!(b?.sun&&line?.length>1);
   if(!m.visible)return;
   m.position.y=.006*sin(2.47*t);m.material.opacity=(b.sun===2?.56:.87)+.09*sin(t*2.8);
   if(line===lastLine&&line.length===lastSize&&line.at(-1)===lastTip)return;
   const start=line===lastLine&&line.length>lastSize&&line[lastSize-1]===lastTip?lastSize:1;
   if(start===1)bundle=sampler(4357);
   const p=new Paint(),[r,pick]=bundle;
   lastLine=line;lastSize=line.length;lastTip=line.at(-1);
   for(let i=start;i<line.length;i++){
     const [a,b]=line[i-1],[x,z]=line[i];
     const dx=x-a,dz=z-b,w=hypot(dx,dz)||1;
     const at=(u,k)=>[a+u*dx+k*dz/w,.088,b+u*dz-k*dx/w];
     p.dash(at(-.07,0),at(1.1,0),.14,0xd66c2d,.102,0xffde36,up);
     for(let j=0;j<6;j++){
       const k=r(-.19,.19);
       p.dash(at(r(-.33,.16),k),at(r(.72,1.3),k+.027),r(.018,.064),
         pick([0xf2822e,0xffce33,0xfffa93,0xffdf8d]),.005,0xffffee,up);
     }
   }
   const offset=(start-1)*7*12;
   if(!offset)position.array.fill(0);
   position.array.set(p.v,offset);color.array.set(p.rgb,offset);
   position.needsUpdate=color.needsUpdate=true;m.geometry.setDrawRange(0,(line.length-1)*7*6)
 }
}
export function makeLilyWalk(scene,ripples){
 const [r,pick]=sampler(1467),edges=rims(scene,ripples,r,pick);
 const echo=wingtips(scene,r,pick),glint=shimmer(scene,r,pick),trail=sunlight(scene);
 // Let the final marks sink into the water as the real corolla
 // opens. This happens only on a fresh bloom, not on loading a save.
 let after=null,lastTime=0;
 const advance=motion(ripples);
 function step(a,s){
   const event=advance(a,s);
   if(event?.result)after={b:a.openAir.moment,hr:a.light??0,at:lastTime};
   return event
 }
 const names=new Set(['Lumière sur le limbe','L’autre libellule','Soleil dans la mare','La trace du soleil']);
 const elements=scene.children.filter(m=>names.has(m.name));
 function render(time,s){
   const a=s.garden||{},hr=a.light??0,b=a.openAir?.moment,t=s.reduced?0:time;
   lastTime=time;
   const solved=s.awake||a.studies?.moment;
   if(after&&(s.reduced||!solved||time-after.at>=1.55||time<after.at||s.study))after=null;
   if((solved&&!after)||s.study||scene.userData.pond?.visible===false){
     for(const m of elements)m.visible=false;
     return
   }
   if(after){
     const u=sat((time-after.at)/1.55),fade=1-u*u*(3-2*u);
     edges(t,after.b,after.hr);trail(t,after.b);echo(t,after.b,0);
     for(const m of elements){
       if(m.name==='Soleil dans la mare')m.visible=false;
       if(m.visible)m.material.opacity*=fade;
     }
     return
   }
   edges(t,b,hr);echo(t,b,ripples?.sample(...eye)||0);
   glint(t,b,hr,ripples?.sample(...sun)||0);trail(t,b)
 }
 return {step,camera,point,hint,inside,render,arrival:[-1.28,5.83,'',.51]}
}
