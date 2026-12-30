import * as T from 'three';
import {Paint,sampler,add,tint} from './pigment.js';
import {bridgeHeight} from './pont.js';
import {castVector} from './heures.js';

const {cos,sin,PI,abs,max,min}=Math;
const clamp=(x,l,h)=>max(l,min(h,x)),tau=PI*2,up=[0,1,0];
const west=-3.42,east=2.28,post=5.7,reed=-2.28;
const inside=(x,z)=>abs(z+6)<1.02&&abs(x)<7.8;
// The old close-up saved a single checkpoint after the first pair.
// In the garden 1 remembers the dew, 2 the violet pair, 3 the shadow,
// 4 the brass post and 6 the released double. 5 is the finished study.
const phase=a=>a?.studies?.pont?5:a?.openAir?.pont?.phase??(a?.drafts?.pont?.phase===1?2:0);

// Nothing in this simulation depends on the camera. The two travellers
// ordinarily share an origin. Only the shadow can hold one of them back.
function step(a,{x,z}){
 if(!inside(x,z)||phase(a)===5)return;
 const hour=a.light??0,k=phase(a);
 const change=(n,note)=>{
   (a.openAir??={}).pont={phase:n};return {note}
 };
 if(!k&&hour===1&&abs(x)<.68)return change(1,'A drop fell. My reflection turned round.');
 if(k===1&&abs(x-west)<.56)return change(2,'Two violet flowers opened at once.');
 if((k===2&&hour===3&&x>=east-.37)||k===3){
   if(x>=post-.43)return change(4,'The reeds hold the other one back. My shadow is long.');
   if(k===2)return change(3,'I go on. The other one is caught in the shadow of the reeds.');
   if(hour===2)return change(2,'The shadow shrank. Now we walk equally far again.');
 }
 if(k===4&&hour===2)return change(6,'The reeds let go. Now we have equally far to the flowers.');
 if(k===6&&abs(x-east)<.55){
   delete a.openAir.pont;
   if(a.drafts)delete a.drafts.pont;
   return {note:'We each stopped at a flower. She took one more step.',result:{trace:Math.round(100*x)/100}}
 }
}

function hint(a,n=1){
 const k=phase(a);
 const choices=[
  ['Whose scarf shows under the bridge?','Something glitters under the middle of the bridge in the first light of day.','Stop in the middle of the bridge and choose dawn mist.'],
  ['Are we really walking the same way?','A violet flower on the railing. Another in the pond on the other side.','Walk left to the violet rose. Let the reflection walk right.'],
  ['How can I walk further than my reflection?','In the evening the shadow of the reeds falls across the other one’s path.','Choose evening glow and walk right, past the red rose to the golden post.'],
  ['The other one is waiting for me.','Beyond the rose something glimmers on the railing.','Keep right to the golden post, past the rose.'],
  ['How do you make a shadow disappear?','When the sun is highest, almost all the shadow of the reeds disappears.','Choose midday light. Then walk back to the coral-red rose.'],
  ['We have already met here.'],
  ['Both colours are waiting.','The other one’s flower lies in the water just right of the middle.','Go to the coral-red rose on the railing, right of the middle.']
 ][k]||[];
 return choices[clamp(n-1,0,choices.length-1)]
}

function camera(cam){
 // Keep the banks in frame but project the real bridge to the central
 // band of a phone. Backing farther away would clip the willow fronds.
 const zoom=min(1.38,11.38*Math.tan(cam.fov*PI/360)/max(5.2,7.77/cam.aspect));
 if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix()}
 cam.position.set(0,4.62,6.45);cam.up.set(0,1,0);
 cam.lookAt(0,1.22,-5.24);cam.updateMatrixWorld();
 cam.userData.focus=12.32
}
function point(ray){
 if(Math.abs(ray.direction.z)<.001)return;
 const intersect=z=>ray.origin.x+(z-ray.origin.z)*ray.direction.x/ray.direction.z;
 const u=intersect(-6),p=intersect(-4.83);
 const x=[west,0,east,post].find(x=>abs(x-u)<.53||abs(x-p)<.53);
 return {x:x??clamp(u,-7.2,7.2),z:-6}
}

const cool=[0x302a7e,0x6844af,0x9369fa,0xdbbcff,0xfbebff];
const warm=[0x86224b,0xcd2c44,0xff6564,0xffa07e,0xfff0af];
const leaf=[0x254469,0x376f6d,0x5d9676,0xa3bc6f,0xe5edab];
function flower(root,x,col,wet,r,pick){
 const p=new Paint(),green=new Paint();
 const y=wet?.096:bridgeHeight(x)+1.04,z=wet?-3.2:-4.6;
 // A tilted bowl of individual, overlapping knife marks with broken
 // tips. The blooms on the rail and in the water share one palette.
 for(let j=0;j<28;j++){
   const a=j*2.4,f=1-j/33,w=r(.76,1.03)*f+.065;
   const petal=(turn,d,h)=>[.41*cos(a+turn)*d,.31*h+.196*sin(a+turn)*d,.38*sin(a+turn)*d-.24*h];
   const lip=t=>petal(t,w*(1-.41*t*t),.55-.42*f+.18*cos(t*4.9));
   const shade=pick([col[1],col[2],col[3]]);
   for(let l=0;l<5;l++){
     const a0=l*.19-.46,b=lip(a0),c=lip(a0+.19),vein=petal(a0,.16*w,.035);
     p.tri(vein,b,c,col[0],shade);p.dash(b,c,.017,shade,.01,pick(col.slice(2)));
     if(l%2)p.dash(vein,c,.008,col[2],.002,col[4]);
   }
 }
 for(let j=0;j<23;j++){
   const a=j*2.4,d=r(.012,.07);
   p.dash([0,.1,0],[d*cos(a),.224+r(-.04,.04),d*sin(a)-.094],.013,0xff9256,.015,0xfff4a8)
 }
 for(let j=0;j<(wet?19:12);j++){
   const a=j*2.4,d=r(.31,.59);
   const v=[d*cos(a),wet?0:-.21-.48*sin(a)**2,d*sin(a)*(wet?1:.4)];
   const mid=add(v,-.45*v[0],-.38*v[1]+.045,-.45*v[2]);
   const origin=[0,-.045,0];
   for(let k of [-1,1])green.tri(origin,add(mid,-.12*k*sin(a),.03,k*.12*cos(a)),v,pick(leaf.slice(0,3)),pick(leaf.slice(2)));
   green.dash(mid,v,.014,leaf[2],.003,leaf[4],up)
 }
 const vine=green.mesh(root,'Feuilles de la paire');
 vine.position.set(x,y-.044,z);
 const m=p.mesh(root,'Fleur jumelle');
 m.position.set(x,y,z);
 if(!wet)m.rotation.x=.82;
 return (t,opening)=>{
   const q=opening+.035*sin(2*t+x+z);
   m.scale.set(q,wet?q:q*.88,q);m.rotation.y=.041*sin(t+x);
   if(wet)vine.position.y=(m.position.y=y+.014*sin(t*1.36+x))-.044;
 }
}
function marsh(root,r,pick){
 const p=new Paint(),shadow=new Paint();
 for(let i=0;i<38;i++){
   const x=r(-.23,.23),z=r(-.26,.24),h=r(.51,1.43),side=r(-.29,.29);
   const a=[x,.012,z],b=[x+side*.24,h*.65,z+.08],v=[x+side,h,z-.04];
   p.dash(a,b,.038,leaf[0],.025,pick(leaf));
   p.dash(b,v,.026,leaf[2],.002,leaf[4]);
   if(i%4===0){
     p.dash(b,v,.012,0x534135,.006,0xe9a844);
     p.dash(v,add(v,side*.26,.22,.02),.044,0x8c4f40,.024,0xf3be65);
   }
   shadow.dash([x,.061,z],[x+side,.062,z+h],.041,0x29315f,.01,0x3e3975,up)
 }
 const stems=p.mesh(root,'Laîches sous le pont');
 const shade=shadow.mesh(root,'Ombre des laîches',{transparent:true,opacity:.8,depthWrite:false});
 shade.renderOrder=5;
 stems.position.set(reed-.93,0,-3.38);shade.position.copy(stems.position);
 return (hour,t,k)=>{
   const [dx,dz]=castVector[hour];
   shade.rotation.y=hour===3?1.31:Math.atan2(dx,dz);
   shade.scale.z=hour===2?.14:hour===3?1.36:.73;
   shade.material.color.setHex(k===3||k===4?0xdb85ac:0xffffff);
   stems.rotation.z=.047*sin(t*1.9)
 }
}
function glints(root,r,pick,air=false){
 const p=new Paint();
 for(let i=0;i<68;i++){
   const a=r(0,tau),rad=r(.41,.69);
   const v=[cos(a)*rad,sin(a)*rad*(air?.74:0),air?0:rad*sin(a)];
   p.dash(v,add(v,r(.036,.16),.004,0),r(.005,.031),pick([0xffbc53,0xffebb2,0xffffd6,0xa4e3e3]),.001,0xffe491,air?[0,0,1]:up)
 }
 const m=p.mesh(root,'Éclats de rosée',{transparent:true,depthWrite:false});
 m.renderOrder=6;return m
}
function gilded(root,r,pick){
 const p=new Paint();
 for(let j=0;j<36;j++){
   const a=tau*j/36,w=cos(a),v=sin(a);
   p.dash([.079*w,-.47,.079*v],[.144*w,.17,.144*v],.021,0x9b4838,.021,pick([0xffb84f,0xffe789,0xd78c37]))
 }
 p.oval(0,.204,0,.167,.168,.167,0xffb63e,12);
 p.oval(0,.241,.045,.112,.12,.112,0xfff0a2,11);
 const m=p.mesh(root,'Pommeau de cuivre');m.position.set(post,bridgeHeight(post)+.981,-4.83);
 return m
}

// The real reflected rig is seen through several thin glazes. Catch its
// light a second time on the very surface, as the broken tips of a brush
// carrying the straw hat, cobalt coat and scarf. Reproject from underwater
// on every orbit so a step or a change of viewing angle breaks the marks.
function surfaceFigure(root,r,pick){
 const p=new Paint(),dots=[];
 function daub(x,y,w,h,col,leg=0,tail=0){
   dots.push([x,y,w,h,leg,tail]);
   p.quad([0,0,0],[0,0,0],[0,0,0],[0,0,0],col,tint(col,0xffddb4,r(.04,.31)))
 }
 const coat=[0x243b7d,0x2d4374,0x415491,0x547ea9,0xa7ccc2,0xd1ddb2];
 const silk=[0x73223c,0xa61643,0xe62340,0xff5d39,0xec6a58];
 for(let side of [-1,1])for(let i=0;i<48;i++){
   const h=r(.03,.77);
   daub(side*.105+r(-.054,.054),h,r(.039,.133),r(.014,.044),pick(coat.slice(0,4)),side)
 }
 for(let i=0;i<180;i++){
   const h=r(.53,1.43),x=r(-1,1)*(.175+.074*cos(6*h));
   daub(x,h,r(.035,.124),r(.02,.067),pick(coat.slice(x<0?0:1)))
 }
 for(let i=0;i<63;i++)daub(r(-.13,.14),r(1.38,1.74),r(.047,.128),.047,pick([0x4c2850,0x4b2948,0x853852,0xdb7641]));
 for(let i=0;i<105;i++){
   const y=r(1.652,1.971),w=y>1.786?.165:.304;
   daub(r(-w,w),y,r(.06,.172),r(.019,.059),pick([0xa34625,0xe58932,0xf3b24a,0xffe485,0xfff1b3]))
 }
 for(let i=0;i<95;i++){
   const tail=i%3?r(.02,1):0;
   daub(tail?r(-.053,.053):r(-.21,.21),r(1.23,1.37)-tail*.83,r(.057,.134),r(.021,.062),pick(silk),0,tail)
 }
 const m=p.mesh(root,'La seconde écharpe',{transparent:true,opacity:.93,depthWrite:false});
 m.renderOrder=7;m.frustumCulled=false;m.material.forceSinglePass=true;
 const attr=m.geometry.attributes.position;
 return (t,cam,wet,moving,dir)=>{
   const eye=cam?.position;
   m.visible=wet!==null&&!!eye&&eye.y>.3&&eye.z>-2.4;
   if(!m.visible)return;
   for(let j=0;j<dots.length;j++){
     const [a,y,w,h,leg,tail]=dots[j];
     const sway=tail*(.47+.12*sin(5*t-4*tail))*dir+leg*.167*sin(9*t)*moving*max(0,1-y/.7);
     const f=(eye.y-.078)/(eye.y+y),local=a+sway;
     const x=eye.x+(wet+local-eye.x)*f+.045*sin(t*2.7+j*.37);
     const z=eye.z+(-3.54-eye.z)*f+.032*cos(t*1.6+j*.4);
     const d=w*(.94+.28*cos(t*2.76+j)),v=h*1.24;
     attr.setXYZ(4*j,x-d,.078,z);
     attr.setXYZ(4*j+1,x,.078,z-v);
     attr.setXYZ(4*j+2,x+d,.078,z+.026*sin(j*4.2+t));
     attr.setXYZ(4*j+3,x-.014,.078,z+v)
   }
   attr.needsUpdate=true
 }
}

export function makePontWalk(scene){
 const root=new T.Group();root.name='Le pas de l’autre';scene.add(root);
 const [r,pick]=sampler(7371);
 const first=[flower(root,west,cool,false,r,pick),flower(root,-west,cool,true,r,pick)];
 const second=[flower(root,east,warm,false,r,pick),flower(root,1.14,warm,true,r,pick)];
 const reeds=marsh(root,r,pick),copper=gilded(root,r,pick);
 const p=new Paint();
 p.oval(0,0,0,.101,.136,.101,0xb0f2ff,12);
 p.oval(0,-.014,.054,.084,.085,.084,0xfff09d,12);
 p.oval(-.031,.057,.083,.045,.047,.045,0xfffee7,10);
 const dew=p.mesh(root,'Goutte du matin'),ring=glints(root,r,pick),gold=glints(root,r,pick,true);
 const mist=glints(root,r,pick),pigment=surfaceFigure(root,r,pick);
 let proxy,old=-1,jolt=0,reply=false;
 function render(t,s,cam){
   root.visible=!s.study&&Math.abs((s.z??0)+6)<23;
   if(!root.visible)return;
   const a=s.garden,k=phase(a),hour=a?.light??0,x=s.x??0;
   if(k!==old){reply=k===5&&old===6;old=k;jolt=t}
   const age=s.reduced?3:max(0,t-jolt),now=s.reduced?0:t;
   const lastStep=reply&&age<1.53;
   const active=inside(x,s.z)&&(k!==5||lastStep);
   const pulse=sin(now*2.7)*.09;
   const open1=k>=2,open2=k===5;
   for(const fn of first)fn(now,open1?1.03:k===1?.79+pulse:.43);
   for(const fn of second)fn(now,open2?1.06:k===6?.87+pulse:open1?.65:.27);
   reeds(hour,now,k);
   const aim=hour===3&&k===2||k===3||k===4;
   gold.visible=aim;copper.material.color.setHex(aim?0xffffe7:0xaa846a);
   gold.position.copy(copper.position);gold.position.z+=.14;
   gold.material.opacity=.8+pulse;gold.scale.setScalar(.71+pulse);
   dew.visible=!k&&hour===1||k===1&&age<.52;
   const fall=k?min(1,age/.52):(now*.42)%1;
   dew.position.set(0,2.4-2.27*fall*fall,-4.72);
   ring.visible=!k&&hour===1||k===1&&age<1.38;
   ring.position.set(0,.063,-4.59);ring.scale.setScalar(.72+.73*(k?age:fall));
   ring.material.opacity=k?clamp(1.4-age,0,1):.7;
   mist.visible=active&&k>0;
   if(!active){pigment(now,cam,null);return}
   // Reuse the genuine rig already mirrored by water.js. Shift it in
   // world space, keeping the scarf, costume and live stride in sync.
   proxy??=scene.getObjectByName('Souvenir');
   if(!proxy)return;
   const pinned=k===3||k===4;
   const lead=clamp((age-.11)*1.61,0,1);
   const offset=k===6?3.42:k===1?1.14*lead*lead*(3-2*lead)*clamp((x-west)/3.42,0,1):0;
   const mirrored=!!k;
   // The double takes one last step after the traveller stops. It
   // dissolves back into the ordinary reflection without trapping input.
   const u=clamp(age/1.53,0,1);
   const wet=clamp(lastStep?1.14-1.42*sin(u*PI)+u*u*(x-1.14):pinned?reed:mirrored?offset-x:x,-7.8,7.8);
   proxy.scale.x=mirrored?-1:1;
   proxy.position.set(wet-(mirrored?-x:x),bridgeHeight(x),-3.54-s.z);
   pigment(now,cam,wet,lastStep?1:pinned?0:clamp((s.speed||0)/2,0,1),Math.sin(s.hero?.root.rotation.y||0)*(mirrored?-1:1));
   mist.position.set(wet,.092,-3.52);
   mist.material.opacity=pinned?.92:.52+pulse;
   mist.scale.setScalar((pinned?.94:.65)+pulse);
 }
 return {step,render,camera,point,hint,inside,arrival:[0,-6,'',.46]}
}
