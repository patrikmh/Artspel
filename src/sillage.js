import {Paint,sampler,tint} from './pigment.js';
import {quills} from './flight.js';
const {sin,cos,PI}=Math,up=[0,1,0];
const tones={
  blue:[0x283675,0x284bcf,0x3e95ff,0xabeaff,0xf5fbfe],
  coral:[0x913350,0xd93e45,0xff7648,0xffc28c,0xfff9d5],
  breast:[0x614d8b,0xb7afdc,0xf4ddae,0xfff2d2,0xfffffd]
};
function feather(scene,name,ripples){
 const q=quills[name],centre=name==='breast',blue=name==='blue',p=new Paint(),spark=new Paint();
 const [r,pick]=sampler(blue?9031:centre?1040:3781);
 const palette=tones[name],y=.072;
 const at=(t,w=0,h=0)=>[(t-.5)*1.58,y+h+.053*sin(PI*t),w-.11*sin(PI*t)];
 // Short hooked barbs fan out from a curved, split shaft. Leave
 // little breaks on the trailing vane where the water shows through.
 for(let side of [-1,1]){
   for(let j=0;j<68;j++){
     let t=.13+.0124*j;
     const w=side*(side>0?.225:.157)*sin((t-.12)*PI/.9)**.64*r(.83,1.05);
     const d=(1-t)*r(.19,.32);
     const c=pick([1,1,2,2,3]),u=at(t,0,.005),v=at(t+d*.46,w*.76),b=at(t+d,w,-.013);
     p.dash(u,v,.026,side===1?c===1?palette[0]:palette[1]:palette[2],.021,palette[c],up);
     p.dash(v,b,.019,palette[c],.003,palette[t>.75||j%3===0?4:c],up);
     if(j%3===1)p.dash(at(t,.1*w,.011),at(t+d,w,.003),.005,palette[3],.001,palette[4],up)
   }
 }
 for(let j=0;j<23;j++){
   const t=j/23,u=(j+1)/23;
   p.dash(at(t,0,.016),at(u,0,.016),.021-.014*t,palette[4],.019-.014*t,palette[3],up)
 }
 // Broken streaks of reflected sun, drawn along the surface, not
 // a screen overlay. The streaks converge on the loose calamus.
 for(let i=0;i<83;i++){
   const x=r(-1.06,1.06),z=r(-.69,.69)*(1-.51*Math.abs(x));
   const c=pick([0xffea8d,palette[3],palette[4],palette[2]]);
   spark.dash([x,.061,z],[x+r(.086,.29),.062,z+.014],r(.012,.036),c,.004,0xfffbc9,up)
 }
 const quill=p.mesh(scene,'Plume · '+name,{transparent:true,depthWrite:false}),shine=spark.mesh(scene,'Éclats · '+name,{transparent:true,depthWrite:false});
 quill.renderOrder=8;shine.renderOrder=7;
 const col=quill.geometry.attributes.color,base=col.array.slice();
 const lilac=tint(0x8679a7,0xfaf1d5,.55);
 let last;
 return (t,a,hidden)=>{
   const f=a?.flight,full=centre?f?.thread===2:f?.[name]?.length;
   const active=(a?.light??0)===q.hour&&(!centre||f?.carry)&&!full;
   const touched=name===f?.carry||!!full;
   const lit=active||touched;
   quill.visible=!hidden&&!f?.liberated;
   shine.visible=quill.visible&&!!active;
   if(!quill.visible)return;
   if(lit!==last){
     last=lit;
     for(let j=0;j<base.length;j+=3){
       const w=lit?1:quill.geometry.attributes.position.array[j]>.37?.87:.39;
       col.array[j]=base[j]*w+lilac.r*(1-w);col.array[j+1]=base[j+1]*w+lilac.g*(1-w);col.array[j+2]=base[j+2]*w+lilac.b*(1-w)
     }
     col.needsUpdate=true;
   }
   const a0=(centre?1.14:blue?.54:2.61)+sin(t*.72+q.x)*.074;
   quill.rotation.y=a0;
   quill.position.set(q.x,ripples.sample(q.x,q.z),q.z+.036*sin(t+q.x));
   quill.material.opacity=active?.98:touched?.59:.93;
   quill.scale.setScalar((centre?.86:1)*(active?1.1:full?.6:1));
   shine.position.copy(quill.position);shine.position.x+=.12*cos(t+q.x);
   shine.material.opacity=.75+.23*sin(t*3+q.x)
 }
}
function wake(scene,name){
 const out=new Paint(),[c0,c1,c2,c3,c4]=tones[name];
 const capacity=130*10;
 for(let j=0;j<capacity;j++)out.dash([0,0,0],[1,0,0],.1,c1);
 const mesh=out.mesh(scene,'Sillage · '+name,{transparent:true,depthWrite:false});
 mesh.frustumCulled=false;mesh.renderOrder=6;
 const {position,color}=mesh.geometry.attributes;
 let line,n,tip,random;
 return (t,f,hidden)=>{
   const points=f?.[name]||((f?.carry===name)&&f.trail);
   mesh.visible=!hidden&&points?.length>1;
   if(!mesh.visible)return;
   mesh.material.opacity=f.liberated?.36:f[name]?.72:.96;
   mesh.position.y=.008*sin(t*2.7+(name==='blue'?0:3));
   if(points===line&&n===line.length&&tip===line[n-1])return;
   // Consecutive footsteps only append paint. Rebuild once after an
   // undo, restored game or path simplification changed older segments.
   const start=points===line&&points.length>n&&points[n-1]===tip?n:1;
   if(start===1)random=sampler(name==='blue'?236:733);
   line=points;n=line.length;tip=line[n-1];
   const p=new Paint(),[r,pick]=random;
   for(let i=start;i<n;i++){
     const [a,b]=line[i-1],[x,z]=line[i];
     const l=Math.hypot(x-a,z-b)||1,u=(b-z)/l,v=(x-a)/l;
     const mark=(d,w,h)=>[a+(x-a)*d+u*w,.048+h,b+(z-b)*d+v*w];
     const width=.151+.041*sin(i*.62);
     p.dash(mark(-.24,0,0),mark(1.25,0,0),width,c0,width*.79,c1,up);
     for(let k=0;k<8;k++){
       const w=r(-1,1)*width*(k<6?1:1.55);
       const c=k<5?pick([c1,c1,c2,c2,c3]):pick([c3,c4]);
       p.dash(mark(r(-.38,.26),w,k*.001),mark(r(.65,1.48),w+r(-.06,.06),k*.001),
         k<5?r(.02,.062):r(.005,.021),c,.003,k===7?c4:c2,up)
     }
   }
   const offset=(start-1)*9*12;
   if(!offset)position.array.fill(0);
   position.array.set(p.v,offset);color.array.set(p.rgb,offset);
   position.needsUpdate=color.needsUpdate=true;
   mesh.geometry.setDrawRange(0,(n-1)*9*6)
 }
}
export function paintSillage(scene,ripples){
 const feathers=Object.keys(quills).map(key=>feather(scene,key,ripples));
 const trails=['blue','coral'].map(key=>wake(scene,key));
 return (t,s)=>{
   const hidden=!!s.study||scene.userData.pond?.visible===false;
   for(const fn of feathers)fn(t,s.garden,hidden);
   for(const fn of trails)fn(t,s.garden?.flight,hidden)
 }
}
