import * as T from 'three';
import {Paint,sampler,tint} from './pigment.js';
import {lightNames,missingStudy} from './giverny.js';
import {inkLines} from './miroir.js';

const {sin,cos,min,max,hypot,PI}=Math;
const X=-15.02,Z=-64.64,ground=.34,up=[0,1,0];
const clamp=(a,b,c)=>min(c,max(b,a));
const arrival=[X+1.18,-62.12,'',.66];
const inside=(x,z)=>Math.abs(x-X)<3.98&&z>=-66.53&&z< -60.95;
const count=a=>a.openAir?.table?.locked.filter(Boolean).length||0;
const done=a=>count(a)===3;
const brushPlace=(x,z)=>inside(x,z)&&Math.abs(x-X)<1.76&&z< -65.32;
const blank=()=>({locked:[false,false,false],ink:[]});
const names=['the dragonfly','halsduken','the butterfly'];
// Echo the specific visitor on the bridge, the insect's rescue and the
// order of pollen. The unknown end of a bridge is not a fixed metronome.
export function memoriesAt(a){
 const b=a.studies||{},sun=b.moment?.method==='sun',rose=b.roses?.first==='korall';
 return [
   {x:X-2.05,hour:sun?3:0,c:sun?0xffab2e:0x74bf70},
   {x:X+clamp((b.pont?.trace||0)*.185,-.83,.83),hour:1,c:0xe63446},
   {x:X+2.05,hour:2,c:rose?0xff7752:0x4241cf}
 ]
}
function hint(a,n){
 if(missingStudy({giverny:a}))return 'The water in the yard remembers three meetings. Something is still missing.';
 if(a.studies?.table)return a.studies.table.water?'My mark is moving in the water.':'My mark stayed on the bridge.';
 if(done(a))return ['The canvas on the table is almost dry.','Go right up to the easel. Which side of the water do you want to belong to?',
  'Go up to the easel and draw on the canvas. Then tap Sign. You can also stamp a ready-made mark.'][n-1];
 const list=memoriesAt(a),idx=list.findIndex((_,i)=>!a.openAir?.table?.locked[i]);
 return ['After the rain the whole pond lay in front of the house. I recognised three things from my walk.',
 'See how one reflection follows you sideways. Each memory belongs to its own hour.',
 'Choose '+lightNames[list[idx].hour].toLowerCase()+'. Walk sideways until the reflection lies under '+names[idx]+'. Stop for a moment.'][n-1]
}
function puddle(scene){
 const [r,pick]=sampler(64831),p=new Paint(),glints=new Paint(),rim=new Paint();
 const sky=[0x658fab,0x737daa,0x7fa2ca,0x98b9c9,0x879db3,0x92bbae],leaf=[0x385779,0x3e8074,0x78a692,0x707d9b,0x5c6288];
 // Puddle on damp gravel. A broken inverse image of the Japanese bridge
 // appears under the studio window although the pond is far behind us.
 for(let i=0;i<122;i++){
   const z=2*i/121-1,w=3.47*Math.sqrt(1-z*z)+.12*sin(22*z);
   const v=z*1.41;
   p.dash([-w,0,v],[w,0,v],.025,pick(sky),.023,pick(leaf),up)
 }
 for(let i=0;i<2360;i++){
   const z=r(-1.4,1.4),x=r(-3.53,3.53),h=(x/3.44)**2+(z/1.39)**2;
   if(h>1+r(-.06,.16))continue;
   const shade=Math.abs(x)>.68+.46*sin(z*2)+r(-1,1);
   const c=pick(shade?leaf:sky);
   const px=[x,.012,z],q=[x+r(.035,.39),.013,z+r(-.038,.036)];
   if(i%11===1)glints.dash(px,q,r(.005,.023),pick([0xffe6ae,0xfffcf6,0xbda6ed]),.002,c,up);
   else p.dash(px,q,r(.015,.086),c,.008,tint(c,pick(sky),.63),up)
 }
 for(let i=0;i<420;i++){
   const x=r(-3.15,3.15),v=x/3.2;
   const z=.29-.59*v*v+(i%2?.18:-.19)+r(-.033,.033);
   const c=pick([0x325a65,0x204670,0x62a698,0x4f8282]);
   p.dash([x,.018,z],[x+r(.08,.27),.019,z-.064*v],r(.013,.05),c,.012,0x9ec4a8,up)
 }
 for(let i=-6;i<=6;i++){
   const x=i*.456,z=.29-.59*(x/3.2)**2;
   p.dash([x,.016,z-.25],[x+.026,.018,z+.28],.036,0x2d4863,.022,0x9adbab,up)
 }
 for(let i=0;i<250;i++){
   const a=r(0,PI*2),x=3.45*cos(a),z=1.44*sin(a)+r(-.09,.09);
   rim.dash([x,.001,z],[x+r(.08,.32),.004,z-.038],r(.006,.032),pick([0xfff0cc,0xac95a6,0x807089,0xcdb483]),.004,0xf5bd90,up)
 }
 const out=new T.Group();scene.add(out);out.name='Après la pluie';out.position.set(X,ground+.061,Z);
 const lake=p.mesh(out,'Le jardin à rebours',{transparent:true,opacity:.91,depthWrite:false}),shine=glints.mesh(out,'Lueurs de la cour',{transparent:true,opacity:.72,depthWrite:false});
 rim.mesh(out,'Gravier humide',{transparent:true,opacity:.8,depthWrite:false}).renderOrder=4;
 lake.renderOrder=3;shine.renderOrder=4;
 return {out,lake,shine}
}
function memory(scene,k){
 const [r,pick]=sampler(13581+32*k),p=new Paint(),spark=new Paint();
 // A silk scarf, a pair of gauze wings and a butterfly. The same
 // bristles lie reflected in the courtyard with a second layer of dye.
 for(let side of [-1,1]){
   for(let j=0;j<84;j++){
     const a=r(0,2*PI),h=r(.08,.89);
     const x=side*(.21+.215*h*cos(a)),z=h*.247*sin(a);
     let c=pick([0xffe4ac,0xe2edff,0xd5cde5,0xfff7dc,0xc6f4f3]);
     if(k===1){
       const u=(j-42)/85,v=.135*sin(6.32*u);
       p.dash([u,.012,v],[u+.11,.017,.135*sin((u+.11)*6.32)+r(-.11,.12)],r(.02,.068),pick([0x91244b,0xed3f41,0xe13337]),.007,side>0?0xffb992:0x9f184f,up)
     }else{
       const y=k===0?z*.46+side*.13*x:z*.75+x*.12;
       p.dash([0,.021,y*.23],[x,.026,y+(k===0?(j%2?.103:-.103):.01)],r(.016,.052),k===0?0x60b38a:0xbf517d,.016,c,up)
     }
   }
   if(k!==1)for(let j=0;j<68;j++){
     const x=r(.04,.44),sgn=j%2===0?1:-1,z=sgn*(.024+(k===0?.34:.53)*x);
     const c=k===0?pick([0x6696c3,0xdefaff,0x9fe0ff]):pick([0x8263cd,0xff895d,0xffdf96]);
     p.dash([side*x,.032,z],[side*(x+.035),.033,z+sgn*r(.023,.074)],.026,c,.007,0xffefa2,up)
   }
   for(let i=0;i<110;i++){
     const a=r(0,PI*2),x=cos(a),y=sin(a),h=r(.53,.69);
     spark.dash([x*h,.003,y*h*.67],[x*h+r(.011,.124),.003,y*h*.67-.007],r(.003,.017),pick([0xffe196,0xfffea6,0xffffff]),.002,0xec99a1,up)
   }
 }
 if(k!==1){
   p.dash([0,.038,-.32],[.021,.038,.34],.043,0x202c53,.027,0xffb546,up);
   p.dash([-.015,.039,-.2],[0,.039,.19],.012,0xffe1ae,.014,0xedd679,up);
 }
 const top=p.mesh(scene,'Mémoire · '+k,{transparent:true,depthWrite:false});
 const reflection=top.clone();reflection.material=top.material.clone();scene.add(reflection);
 reflection.scale.z=-1;reflection.renderOrder=7;top.renderOrder=7;
 const halo=spark.mesh(scene,'Or dans le miroir',{transparent:true,depthWrite:false});
 halo.renderOrder=6;
 return {top,reflection,halo}
}
function wetInk(canvas){
 if(!canvas)return ()=>{};
 const p=new Paint();
 for(let i=0;i<2048;i++)p.dash([0,0,0],[1,0,0],.001,0xffffff);
 const draft=p.mesh(canvas,'Encre fraîche',{depthWrite:false,transparent:true});
 draft.renderOrder=9;draft.frustumCulled=false;
 const {position,color}=draft.geometry.attributes;
 let previous;
 return active=>{
   draft.visible=!!active?.ink?.length;if(!draft.visible)return;
   const stamp=active.ink.length+':'+active.ink.at(-1)?.length;
   if(previous?.ink===active.ink&&previous.stamp===stamp&&previous.last===active.ink.at(-1))return;
   previous={ink:active.ink,stamp,last:active.ink.at(-1)};
   const q=new Paint(),at=([u,v])=>[1.56*(u-.5),1.032*(.5-v),.013];
   for(const path of active.ink)for(let j=1;j<path.length;j++){
     const c=path[j][1]>.5?0xffec94:0xffa08d;
     q.dash(at(path[j-1]),at(path[j]),.009,c,.006,j%5?c:0xffdeb7)
   }
   position.array.fill(0);position.array.set(q.v);color.array.set(q.rgb);
   position.needsUpdate=color.needsUpdate=true;draft.geometry.setDrawRange(0,q.ids.length)
 }
}
export function makeTableWalk(scene){
 const easel=scene.getObjectByName('Esquisse du pont'),ink=wetInk(easel);
 const {out,lake,shine}=puddle(scene);
 const shapes=[0,1,2].map(k=>memory(out,k));
 const [r,pick]=sampler(10991),spatter=new Paint();
 for(let j=0;j<128;j++){
   const h=r(-3.13,.14),x=.46+.64*sin(h*1.53)+r(-.19,.19);
   spatter.dash([x,.11,h],[x+r(.02,.13),.125,h-.057],r(.007,.036),pick([0xffcf49,0xffe189,0xe78331]),.004,0xfffee1,up)
 }
 const crumbs=spatter.mesh(out,'Les touches du peintre',{transparent:true,opacity:.8,depthWrite:false});crumbs.renderOrder=8;
 const light=[0xfafbe6,0xe5ccff,0xfff6d4,0xf8b59f];
 let hush=0,under=-1,previous,atDesk=false;
 function step(a,{x,z,speed,dt}){
   if(!inside(x,z)||a.studies?.table||missingStudy({giverny:a})){
     previous=null;hush=0;under=-1;atDesk=false;return
   }
   a.openAir??={};
   const d=a.openAir.table??=blank();
   // An unsigned draft is stable across frames even when replay hides
   // the old painting. A new draft or a different visit breaks the hold.
   if(previous!==d){previous=d;hush=0;under=-1;atDesk=false}
   if(done(a)){
     const close=brushPlace(x,z);
     if(close&&!atDesk){atDesk=true;return {note:'Draw your mark on the canvas. Above or below the water?'}}
     atDesk=close;return
   }
   const list=memoriesAt(a),i=list.findIndex((m,j)=>!d.locked[j]&&m.hour===(a.light??0));
   if(i!==under){under=i;hush=0}
   const still=i!==-1&&Math.abs(list[i].x-x)<.4&&speed<.16;
   hush=still?hush+dt:0;
   if(hush<.58)return;
   d.locked[i]=true;hush=0;
   return {note:done(a)?'All three reflections are at rest. The brush by the easel is wet.':i===1?'The scarf moves on both sides of the bridge.':i===2?'A butterfly rests in your reflection.':'The dragonfly’s wings meet in the water.'}
 }
 function render(t,s){
   const a=s.garden||{},d=a.openAir?.table;
   out.visible=!s.study&&s.z< -41;
   ink(!s.study&&!a.studies?.table&&d);
   if(!out.visible)return;
   crumbs.visible=!a.studies?.table&&done(a);
   crumbs.material.opacity=.73+.24*sin(t*3.1);
   const hour=a.light??0,items=memoriesAt(a);
   lake.material.color.setHex(light[hour]);shine.position.x=.083*sin(t*1.7);
   shine.material.opacity=.68+.22*sin(t*1.53);
   shapes.forEach(({top,reflection,halo},i)=>{
     const m=items[i],got=a.studies?.[['moment','pont','roses'][i]];
     top.visible=halo.visible=reflection.visible=!!got;
     if(!got)return;
     const fixed=d?.locked[i]||!!a.studies.table,on=m.hour===hour&&!fixed;
     const x=m.x-X,dx=clamp(s.x-X,-2.62,2.62);
     const echo=fixed?x:on?dx:clamp(-x*.65+.26*sin(t*1.6+i),-2.5,2.5);
     const distance=Math.abs(x-echo);
     top.position.set(x,.055,-.69+.028*sin(2*t+i));
     reflection.position.set(echo,.048,.64+.044*cos(1.84*t+i));
     reflection.material.color.setHex(m.c);top.material.color.setHex(on||fixed?0xffefcf:0xbebbd8);
     top.material.opacity=on||fixed?1:.83;
     reflection.material.opacity=fixed?.92:on?.99:.19;
     halo.visible=on||!!fixed;
     halo.position.set(x,.08,-.69);
     halo.material.opacity=fixed?.39:clamp(1.08-distance*.22,.32,.94);
     halo.scale.setScalar(fixed?.77:.92+sin(t*3)*.1)
   })
 }
 function camera(cam,s){
   const a=s.giverny,close=ready(a,s.x,s.z)||a.studies?.table&&brushPlace(s.x,s.z);
   const r=Math.tan(cam.fov*PI/360);
   // The very same plane supports the final brush. Approach from over
   // the visitor's shoulder; keep the display aspect out of ink storage.
   if(close){
     cam.position.set(X+.34,3.59,-64.25);cam.lookAt(X+.07,3.01,-68.99);
   }else{
     cam.position.set(X,5.87,-58.56);cam.lookAt(X,1.32,-65.1)
   }
   const zoom=close?min(4.79*r/.97,4.79*r*cam.aspect/1.04):min(1.05,7.1*r*cam.aspect/4.15);
   if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix()}
   cam.userData.focus=close?4.7:7.6;cam.updateMatrixWorld()
 }
 function point(ray,a){
   if((done(a)||a.studies?.table)&&ray.distanceToPoint(new T.Vector3(X,3.03,-68.99))<1.46)return {x:X+.97,z:-66.19};
   if(ray.direction.y>-.001)return;
   const p=ray.at((ground-ray.origin.y)/ray.direction.y,new T.Vector3());
   const x=clamp(p.x,X-3.12,X+3.12);
   if((done(a)||a.studies?.table)&&p.z<Z-.24)return {x:X+.97,z:-66.19};
   const near=memoriesAt(a).find(m=>Math.abs(m.x-x)<.46);
   return {x:near?.x??x,z:clamp(p.z,-66.15,-61.61)}
 }
 function ready(a,x,z){return !a?.studies?.table&&done(a)&&brushPlace(x,z)}
 function surface(ray,edge=false){
   if(!easel)return;
   // Find the intersection with the actual canvas, not its bounding box
   // on screen. The back wall is not a drawing surface.
   easel.updateWorldMatrix(true,false);
   const local=ray.clone().applyMatrix4(easel.matrixWorld.clone().invert());
   if(local.direction.z>=-.001)return;
   const p=local.at(-local.origin.z/local.direction.z,new T.Vector3());
   const u=p.x/1.56+.5,v=.5-p.y/1.032;
   if(!edge&&(u<-.021||u>1.021||v<-.03||v>1.03))return;
   return [clamp(u,0,1),clamp(v,0,1)]
 }
 function pen(a,ray,start=false){
   const d=a.openAir?.table;
   if(!d||!done(a))return false;
   const p=surface(ray,!start);
   if(!p)return false;
   if(start){if(d.ink.length>=16)d.ink.shift();d.ink.push([p]);return true}
   const stroke=d.ink.at(-1);if(!stroke?.length||stroke.length>=128)return false;
   const [u,v]=stroke.at(-1);
   if(hypot(p[0]-u,p[1]-v)<.003)return false;
   stroke.push(p);return true
 }
 function stamp(a,under=true){
   const d=a.openAir?.table;
   if(!d||!done(a))return;
   if(d.ink.length>=16)d.ink.shift();
   const h=under?.84:.19;
   d.ink.push([[.76,h],[.81,h-.068],[.785,h+.042],[.861,h-.071],[.827,h+.04],[.904,h-.06]])
 }
 function sign(a){
   if(!done(a)||a.studies?.table)return;
   const strokes=inkLines(a.openAir.table.ink),all=strokes.flat();
   if(!all.length)return;
   return {strokes,water:all.reduce((v,p)=>v+p[1]-.5,0)>0}
 }
 return {arrival,inside,render,camera,point,step,hint,stamp,sign,pen,ready}
}
