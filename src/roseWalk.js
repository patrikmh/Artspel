// The arch refracts the colour of the opposite bed. The butterfly
// remembers which one was picked first, even across a saved visit.
import * as T from 'three';
import {Paint,add,tint,sampler} from './pigment.js';
import {butterfly,bloom} from './butine.js';
import {beds,pollen} from './giverny.js';
const {sin,cos,hypot,PI,max,min,abs}=Math,turn=PI*2;
const clamp=(x,l,h)=>min(h,max(l,x));
const up=[0,1,0],pearl=0xfff9d1;
const shades={
 korall:[0x701543,0xaa0d42,0xf53c42,0xff7961,0xffbd92,0xffedcc],
 blå:[0x172b6a,0x243b99,0x1e4fd7,0x457eff,0x8be4ff,0xd7faff]
};
const arch=[{...beds.east,x:-1.78,z:-41},{...beds.west,x:1.78,z:-41}];
const rose={x:0,z:-43.45};
const near=(x,z,q)=>hypot(x-q.x,z-q.z)<.87;
const inside=(x,z)=>abs(x)<3.15&&z> -45.6&&z< -37.35;
const count=(a={})=>a.studies?.roses?3:clamp(a.openAir?.roses?.count||0,0,2);
function hint(a,n=1){
 const order=pollen(a),done=count(a);
 if(done===3)return 'The white rose is violet. Both colours are still in the wings.';
 if(order.length<2)return 'In the beds east and west of the avenue two different roses open, each at its own hour.';
 const warm=order[done]==='korall';
 const clues=done===2?[
   'The two traces point to the same rose. What is it waiting for?',
   'When the sun is highest the shadow between the colours disappears.',
   'Go to the white rose right under the arch. Stand still there in midday light.'
 ]:[
   done?'The butterfly remembers the other colour too.':'Which bed did I visit first? The butterfly remembers.',
   'In the drop, east and west are swapped. Where does the light from the other side land?',
   warm?'Choose forenoon and go to the coral-red petals on the left of the path.':'Choose evening glow and go to the blue petals on the right of the path.'
 ];
 return clues[clamp(n-1,0,2)]
}
function walk(){
 let previous='',quiet=0;
 function observe(tag,note){
   if(tag===previous)return;
   previous=tag;
   if(note)return {note}
 }
 return (a,{x,z,speed=0,dt=0})=>{
   const done=count(a),hour=a.light??0;
   if(!inside(x,z)||done===3){quiet=0;previous='';return}
   const order=pollen(a);
   if(order.length!==2){quiet=0;previous='';return}
   if(done===2&&near(x,z,rose)&&hour===2&&speed<.16){
     quiet+=dt;
     if(quiet>=.52&&previous!=='bloom'){
       quiet=0;previous='bloom';
       return {result:{flower:'violett',first:order[0]},note:'Violet. A colour neither of them carried alone.'}
     }
     return
   }
   quiet=0;
   if(near(x,z,rose))return done===2&&hour!==2?observe('shadow','The white rose is still in shade.'):observe('');
   const drop=arch.find(q=>near(x,z,q));
   if(!drop||done===2||done===1&&order[0]===drop.ink)return observe('');
   if(order[done]!==drop.ink)return observe('away','The butterfly lingers on the other side.');
   if(drop.hour!==hour)return observe('shade','The dew has colour. The gravel is still pale.');
   const air=a.openAir??={};
   air.roses={count:done+1};
   return observe('petal'+done,done?'Two colours reach for the white rose.':drop.ink==='korall'?'A coral-red petal rose from the gravel.':'A blue petal rose from the gravel.')
 }
}

// A cane trails from the iron arch. Its last folded leaf cups the droplet.
function cascade(parent,start,end,seed){
 const p=new Paint(),[r,pick]=sampler(seed);
 let prev=start;
 for(let j=1;j<=23;j++){
   const k=j/23,side=j%2?1:-1;
   const tip=start.map((x,i)=>x+(end[i]-x)*k);
   tip[0]+=.086*sin(k*PI)*sin(j*.8);
   tip[2]+=.085*sin(k*PI)*sin(j*.32);
   p.pole(prev,tip,.029,0x375143,.024,4);
   p.dash(add(prev,-.008,0,.022),add(tip,-.008,0,.022),.008,0xb6cb5b,.003,0x84b679);
   if(j%3||j===23){
     const x=side*r(.22,.51),h=r(-.22,.19),z=r(.036,.16);
     const mid=add(tip,x*.55,h*.55+.06,z*.5),high=add(mid,0,.104,-.024),low=add(mid,0,-.108,.03);
     const b=add(tip,x,h,z);
     p.quad(tip,high,b,mid,pick([0x428354,0x6a9328,0x3c7254]),0xb3c95f);
     p.quad(tip,mid,b,low,0x1c5547,pick([0x609658,0x437978]));
     p.dash(add(tip,0,0,.018),add(b,0,0,.018),.01,0xe6e48f,.001,0x8cb253)
   }
   prev=tip;
 }
 return p.mesh(parent,'Liane de la rosée')
}
function glass(parent,q,index){
 const p=new Paint(),[r,pick]=sampler(478+index),c=shades[q.ink];
 const sphere=(a,b,h=1)=>[.298*h*cos(a)*sin(b)*(1-.24*cos(b)),.344*h*cos(b)+.083*h*max(0,cos(b))**5,.296*h*sin(a)*sin(b)];
 // Inverted sky, band of flowers and narrow raised crescents of sunlight.
 for(let k=0;k<11;k++)for(let j=0;j<20;j++){
   const a=j*PI/10,b=k*PI/11,w=PI/10,v=PI/11;
   const colour=k<4?pick([0x38656a,0x4b6584,0x28665e]):k<8?pick([c[1],c[2],c[3],c[4]]):pick([0x9ae6dd,0x83aacc,0xaabadd]);
   p.quad(sphere(a,b),sphere(a+w,b),sphere(a+w,b+v),sphere(a,b+v),colour,tint(colour,pearl,.21));
 }
 for(let j=0;j<43;j++){
   const a=r(0,turn),b=r(.83,2.1);
   p.dash(sphere(a,b,1.04),sphere(a+.17,b+.091,1.04),r(.005,.025),pick([c[1],c[4],c[3],0xffefa8]),.008,c[5]);
 }
 for(let j=0;j<19;j++){
   const b=.43+j*.109;
   for(const a of [.13,2.88])p.dash(sphere(a,b,1.033),sphere(a,b+.14,1.033),r(.002,.016),0xffffd6,.007,0x8ae2ff)
 }
 p.oval(-.12,.139,.23,.053,.074,.017,0xfffeed,6);
 p.oval(-.049,.101,.287,.02,.031,.011,pearl,6);
 const m=p.mesh(parent,'Rosée · '+q.ink);
 m.position.set(q.x,2.04,-43.1);
 return m
}
function light(parent,q,index){
 const p=new Paint(),[r,pick]=sampler(143+index),c=shades[q.ink];
 const source=[q.x,2.04,-43.1],foot=[q.x,.432,q.z];
 const archX=Math.sign(q.x)*2.09;
 cascade(parent,[archX,2.99+Math.sqrt(3.12**2-archX**2),-45],add(source,0,.41,0),888+index);
 const drop=glass(parent,q,index);
 // The gravel is strewn with painted, folded petals. Scattered across
 // different heights so the nearer ones still read among the nasturtiums.
 for(let j=0;j<117;j++){
   const a=j*2.39,b=r(0,.82),t=r(0,turn),x=b*cos(a),z=b*sin(a);
   const at=(d,w,h)=>[x+d*cos(t)-w*sin(t),r(-.02,.04)+h,z+d*sin(t)+w*cos(t)];
   const root=at(-.048,0,.006),lip=at(.115,0,.024),high=at(.06,.069,.075),low=at(.053,-.07,.043);
   p.tri(root,low,lip,pick([c[0],c[1],c[2]]),c[3]);p.tri(root,high,lip,c[2],pick([c[4],c[5],c[3]]));
 }
 const petals=p.mesh(parent,'Pétales au sol · '+q.ink);
 petals.position.set(...foot);
 for(let j=0;j<112;j++){
   const t=r(0,1),x=r(-.38,.38),z=r(-.32,.32),b=r(.027,.2);
   const along=k=>[q.x+k*x,1.91-1.42*k,-43.1+(2.1+z)*k];
   p.dash(along(t),along(min(t+b,1)),r(.003,.017),pick([c[4],c[3],pearl]),.003,pearl)
 }
 const sun=p.mesh(parent,'Rayon · '+q.ink,{transparent:true,opacity:.66,depthWrite:false});
 for(let j=0;j<100;j++){
   const k=j/100,side=j%2?.1:-.1;
   const a=[q.x*(1-k)+side*r(.14,1.24),.423+r(-.03,.076),q.z-2.45*k];
   p.dash(a,add(a,-q.x*r(.055,.122),.028,r(-.23,-.047)),r(.014,.064),pick([c[2],c[3],c[4]]),.004,c[5],up)
 }
 const path=p.mesh(parent,'Chemin de pollen · '+q.ink);
 return (t,a,order,done)=>{
   const lit=(a.light??0)===q.hour;
   const fixed=done>order.indexOf(q.ink)&&order.includes(q.ink);
   const ready=order.includes(q.ink)&&lit;
   const bright=ready||fixed;
   path.visible=fixed;
   petals.material.color.setHex(bright?0xffffff:0x9fa3be);
   petals.scale.setScalar(bright?1.12:.59);
   sun.visible=ready&&!fixed;
   sun.material.opacity=.62+.24*sin(t*3);
   sun.renderOrder=3;
   drop.material.color.setHex(bright?0xfffce5:0xb6c4d6);
   drop.rotation.y=sin(.63*t)*.16;
   drop.position.y=2.04+.012*sin(t*1.6);
 }
}
function camera(cam){
 cam.up.set(0,1,0);cam.position.set(0,4.52,-34.15);
 const zoom=min(1,cam.aspect*Math.tan(cam.fov*PI/360)*7.1/2.95);
 if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix()}
 cam.lookAt(0,1.31,-41.24);cam.updateMatrixWorld()
}
function point(ray){
 // A touch on the hanging blossom, the insect or the sunlit petals
 // takes the visitor to the corresponding spot on the path.
 for(const q of arch){
   if(ray.distanceToPoint(new T.Vector3(q.x,2.04,-43.1))<.53||
      ray.distanceToPoint(new T.Vector3(q.x,1.2,-41.4))<.58)return {x:q.x,z:q.z}
 }
 if(ray.distanceToPoint(new T.Vector3(0,2.86,-44.46))<.98)return {...rose};
 if(ray.direction.y>=-.008)return;
 const p=ray.at((.43-ray.origin.y)/ray.direction.y,new T.Vector3());
 for(const q of [...arch,rose])if(near(p.x,p.z,q))return {x:q.x,z:q.z};
 return {x:clamp(p.x,-2.39,2.39),z:clamp(p.z,-44.62,-38)}
}
export function makeRoseWalk(scene){
 const all=new T.Group();all.name='La mémoire du papillon';scene.add(all);
 const lenses=arch.map((q,j)=>light(all,q,j));
 cascade(all,[0,6.11,-45],[0,2.87,-44.51],2550);
 const flower=new T.Group();all.add(flower);flower.position.set(0,2.86,-44.51);
 const unfold=bloom(flower,[0x503568,0x966d9c,0xe3c7ef,0xfff4e3,0xffeaca,0xfffffd]);
 const blossom=flower.children[0];
 const {body,wings}=butterfly(all,shades.korall,shades.blå);
 body.name='Deux mémoires';body.scale.setScalar(1.59);
 const perch=new T.Vector3();
 let last=-1,opening=0;
 function render(t,s={},cam){
   const a=s.garden||{},order=pollen(a),done=count(a),won=done===3;
   const d=hypot(s.x,s.z+41);
   all.visible=!s.study&&!(d>26);
   if(!all.visible){last=-1;return}
   const snap=last<0||t<last||s.reduced||cam?.userData.still===1;
   const dt=clamp(t-last,0,.4);
   last=t;
   const time=s.reduced?0:t;
   for(const fn of lenses)fn(time,a,order,done);
   const full=(a.light??0)===2&&done===2;
   const target=won?1:full?.78:done===2?.55:.25+.09*done;
   opening=snap?target:opening+(target-opening)*(1-Math.exp(-dt*3.3));
   if(abs(opening-target)<.001)opening=target;
   unfold(opening);
   blossom.material.color.setHex(won?0xc595ff:full?0xffdda2:0xffffff);
   flower.rotation.set(-.35+.026*sin(time*1.7),.129*sin(time*.78),.037*sin(time));
   flower.scale.setScalar(won?1.39:1.26);
   body.visible=order.length===2&&(s.promenade==='roses'||d<5.4||won);
   if(!body.visible)return;
   const q=arch.find(b=>b.ink===order[done]);
   const lit=q&&(a.light??0)===q.hour;
   if(q){
     const u=.5+.5*cos(time*1.58);
     perch.set(q.x+.34*sin(2*time),lit?.93+.62*u:1.79+.56*u,lit?-41.07-.7*u:-42.72+.35*sin(time))
   }else if(!won)perch.set(.43*sin(1.37*time),full?1.23+.46*sin(time*1.6):2.43+.4*sin(2*time),full?-43.47:-43.96);
   else perch.set(.21,3.35,-43.91);
   if(snap)body.position.copy(perch);
   else body.position.lerp(perch,1-Math.exp(-dt*2.7));
   body.rotation.order='YXZ';
   body.rotation.set(.89+.14*cos(time),.26*sin(time*1.7),.16*sin(time));
   const flap=won?.25+.13*sin(time*2.6):.42+.42*sin(time*15);
   wings[0].rotation.z=-flap;wings[1].rotation.z=flap
 }
 return {step:walk(),render,camera,hint,point,inside,arrival:[0,-38.3,'',.5]}
}
