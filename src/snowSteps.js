import {Paint,glaze} from './monet.js';
import {names,dawn} from './winterDay.js';
import {onIce} from './december.js';

// Rebuild a short strip of prints from the same itinerary when the clock
// jumps. This keeps the snow consistent after waiting and reloading.
export function snowSteps(scene,height,walks){
 const n=40,count=n*Object.keys(names).length;
 const prints=new Paint(),up=[0,1,0];
 for(let i=0;i<count;i++){
   prints.dash([0,0,-.116],[0,0,.09],.056,0x443222,.043,0x675742,up);
   prints.dash([.047,0,-.1],[.046,0,.069],.013,0xffefd0,.009,0xc0ad89,up);
 }
 const mesh=prints.mesh(scene,'The latest steps',{transparent:true,opacity:.36,depthWrite:false,forceSinglePass:true});
 mesh.frustumCulled=false;
 const attr=mesh.geometry.attributes.position,rest=attr.array.slice();
 const past=[],recent=new Map();
 let minute=-1,lastDay=0;
 function step(w,m){
   const actors=walks({...w,minute:m,end:''});
   const row=[];
   for(const a of actors){
     const prev=recent.get(a.id);
     const d=prev?Math.hypot(a.x-prev.x,a.z-prev.z):1;
     if(!a.walking||onIce(a.x,a.z)){
       recent.delete(a.id);continue;
     }
     if(d<.43)continue;
     const side=prev?-prev.side:1;
     recent.set(a.id,{x:a.x,z:a.z,side});
     const yaw=a.yaw+.08*side,c=Math.cos(yaw),s=Math.sin(yaw);
     row.push({x:a.x+.102*c*side,z:a.z+.102*s*side,c,s});
   }
   past.push(row);if(past.length>n)past.shift();
 }
 return w=>{
   const m=Math.floor(w.minute);
   if(lastDay===w.day&&minute===m)return;
   if(lastDay!==w.day||m<minute||m-minute>n){
     past.length=0;recent.clear();minute=Math.max(dawn-1,m-n);lastDay=w.day;
   }
   while(minute<m)step(w,++minute);
   let i=0;
   for(const row of past)for(const {x,z,c,s} of row){
     for(let j=0;j<8;j++){
       const u=rest[i*3],v=rest[i*3+2],X=x+c*u-s*v,Z=z+s*u+c*v;
       attr.setXYZ(i++,X,height(X,Z)+.024,Z);
     }
   }
   // The software renderer also consumes the position buffer directly.
   attr.array.fill(0,i*3);attr.needsUpdate=true;
   mesh.visible=i>0;mesh.geometry.setDrawRange(0,i*1.5);
 };
}

// The cross stands in the lee of the church. Margriet leaves the holly
// when she kneels, well before her visit to Anneke.
export function churchyard(scene,height,tempera){
 const p=new Paint(),bough=new Paint(),x=8.97,z=-30.96,h=height(x,z);
 const stem=(u,v,t)=>[x+u,h+v,z+t];
 p.pole(stem(0,-.37,0),stem(.043,1.14,-.095),.084,0x50321d,.061,5);
 p.pole(stem(-.34,.83,-.071),stem(.38,.855,-.071),.066,0x563d2b,.063,5);
 p.pole(stem(-.34,.899,-.071),stem(.38,.924,-.071),.035,0xfff0cc,.028,5);
 p.oval(...stem(.043,1.145,-.095),.093,.035,.086,0xfff7dc,6);
 for(let j=0;j<9;j++){
   const a=j*2.39,b=Math.sin(a)*.4,d=Math.cos(a)*.23;
   p.oval(...stem(b,.04,d),.245,.09,.16,j%2?0xd4cab5:0xfff8de,6);
 }
 bough.pole(stem(-.26,.152,.192),stem(.32,.44,.03),.02,0x4e301d,.011,4);
 for(let j=0;j<14;j++){
   const a=j/15,d=j%2?1:-1,u=-.17+a*.43,v=.196+a*.224;
   bough.dash(stem(u,v,.17-a*.12),stem(u+.119,v+d*.115,.13-a*.13),.04,j%3?0x263e27:0x334023,.004,0x949056);
   if(j%2)bough.oval(...stem(u+.034,v+.02,.205-a*.13),.036,.033,.03,0xb63113,5);
 }
 glaze(p.mesh(scene,'Jan’s cross'),tempera,1.65,1.15);
 const leaves=bough.mesh(scene,'Margriet’s holly');
 return w=>{leaves.visible=w.minute>=590};
}
