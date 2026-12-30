import {sleighPose} from './sleighRide.js';
import {Paint,glaze} from './monet.js';
import {slot,breadTime,breadRun,runs} from './winterDay.js';

// Visible consequences on both sides of the ridge. The same two dyes
// distinguish the pennants, their rings on the ice and the thread in the book.
export const inks={gold:0xe9a335,blue:0x326992};
export const icePosts={gold:[2.5,-22.85],blue:[7.5,-22.85]};
export function villageSigns(scene,height,tempera){
 const p=new Paint(),cord=0x33231b,honey=0x9c5e2c;
 const visible=[];
 for(const [which,[x,z]] of Object.entries(icePosts)){
   const h=height(x,z),cloth=new Paint(),ink=inks[which],d=x<5?-1:1;
   p.pole([x+1.12*d,h,z],[x+1.12*d,h+1.35,z],.024,cord,.016,5);
   for(let i=0;i<5;i++){
     const a=i/5,b=a+.2;
     const q=(u,v)=>[x+d*(1.12+u*.64),h+1.33-v*(1-u*.86)-.08*u,z+.096*Math.sin(5*u)];
     cloth.quad(q(a,0),q(b,0),q(b,.32),q(a,.32),ink,i%2?ink:0xe1ce98);
   }
   const addY=([x,y,z])=>[x,y+.006,z];
   for(let i=0;i<38;i++){
     const q=k=>[x+.62*Math.cos(k*.165),h+.03,z+.62*Math.sin(k*.165)];
     p.dash(q(i),q(i+1),.049,0x342b1d,.042,cord,[0,1,0]);
     p.dash(addY(q(i)),addY(q(i+1)),.037,which==='gold'?0xffbe38:0x5ca7dc,.026,ink,[0,1,0]);
   }
   const flag=cloth.mesh(scene,which==='gold'?'Yellow pennant':'Blue pennant');
   const marker=new Paint();
   marker.oval(x,h+.064,z,.19,.066,.19,ink,8);
   marker.pole([x,h+.07,z],[x,h+.26,z],.024,cord,.043,5);
   const stock=marker.mesh(scene,'The player’s ice stock');
   visible.push((w,t)=>{flag.position.y=.018*Math.sin(t*4+x);stock.visible=w.field===which});
 }
 const mitt=new Paint(),x=-2.43,z=6.9,y=height(x,z);
 p.pole([x,y-.14,z],[x,y+1.27,z],.034,cord,.014);
 p.pole([x-.17,y+1.18,z],[x+.22,y+1.23,z],.023,cord);
 mitt.oval(x,y+1.08,z,.103,.179,.064,0xaf2516);
 mitt.oval(x+.102,y+1.085,z,.056,.078,.041,0xc83517);
 mitt.pole([x,y+1.196,z],[x,y+1.26,z],.092,0xf5ddb7,.079,6);
 const glove=mitt.mesh(scene,'The red mitten');
 const bundles=['lime','wood'].map((type,i)=>{
   const pack=new Paint();
   for(let j=0;j<(i?6:1);j++){
     const a=[21.62,1.51+.096*Math.floor(j/3),-22.86+.145*(j%3)],b=[i?22.68:23.23,a[1]+.15,a[2]];
     pack.pole(a,b,i?.073:.109,i?0x9f542a:0xdfbe89,.078,7);
     if(!i)pack.pole([22.62,1.60,-22.85],[23.09,2,-22.72],.041,0xccae77,.016);
   }
   // Ties distinguish the reserved load from the ordinary logs.
   for(const a of [21.91,22.43]){
     const h=1.51+(a-21.62)*.14;
     const c=i?0xab3721:0x264967;
     pack.pole([a,h+.185,-22.95],[a,h+.185,-22.48],.027,c);
     for(const z of [-22.95,-22.48])pack.pole([a,h+.18,z],[a,h-.087,z],.025,c);
   }
   const mesh=pack.mesh(scene,type==='lime'?'The lime branch':'Split wood');
   mesh.geometry.translate(-21.94,-.39,22.6);
   return mesh;
 });
 const sled=scene.getObjectByName('The sledge by the stream');
 const shipment=bundles[1].clone();
 shipment.name='Ved på väg';
 sled.add(shipment);
 const oven=new Paint();
 for(let i=0;i<5;i++){
   const h=height(-5.41,10.43)+.079+Math.floor(i/3)*.153,v=10.38+i%3*.141;
   oven.pole([-5.62,h,v],[-5.08,h,v],.089,honey,.08,6);
 }
 const fuel=oven.mesh(scene,'Wood by the fire');
 const parcel=new Paint();
 parcel.oval(-4.75,height(-4.75,10.59)+.3,10.59,.23,.327,.21,0xc3975f);
 parcel.oval(-4.75,height(-4.75,10.59)+.61,10.59,.135,.082,.135,0xbd956d);
 const flour=parcel.mesh(scene,'The flour by the oven');
 glaze(p.mesh(scene,'Marks in the ice'),tempera,2.4,1.15);
 return (w,t)=>{
   const i=slot(w),b=breadRun(w);
   for(const update of visible)update(w,t);
   glove.visible=w.flag;
   const {away,age,run}=sleighPose(w.minute);
   shipment.visible=away&&age<45&&w.loads[run]==='wood';
   for(const [j,mesh] of bundles.entries()){
     mesh.visible=w.loads[i]===(j?'wood':'lime');
     // While the team is away the next order rests on the hitching rails.
     if(away)mesh.position.set(19.03,.333,-23.63);
     else mesh.position.set(21.94,.39,-22.6);
   }
   fuel.visible=runs.some((m,k)=>w.loads[k]==='wood'&&w.minute>=m+45&&w.minute<m+120);
   flour.visible=b>=0&&w.minute>=breadTime(w)-120&&w.minute<breadTime(w)-60;
 };
}
