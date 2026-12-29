import {breeze} from './breeze.js';
import {steer} from './performance.js';
const {ceil,min,max,hypot,sin,cos,exp,PI,atan2}=Math;

// Sample short stances even when a software frame takes longer than one step.
// The intermediate joint poses are sufficient for contact timing. Generate the
// fine cloth meshes only at the end of the visible frame.
export function walkGarden(hero,stage,{x,z,facing,speed,phase,gesture,t,elapsed,dt,reachStarted,reduced}){
 const root=hero.root,p=root.position;
 const dx=x-p.x,dz=z-p.z;
 const moved=hypot(dx,dz)<=speed*dt+.15;
 const n=ceil(dt/.05),step=dt/n,landings=[];
 for(let i=1;i<=n;i++){
   const remain=(n-i)*step,u=moved?remain/dt:0;
   const a=x-dx*u,b=z-dz*u,now=t-remain;
   p.set(a,stage.height(a,b),b);
   const delta=-facing-root.rotation.y;
   steer(root,atan2(sin(delta),cos(delta)),step,speed>.5?15:8);
   const bridge=stage.onPont(a,b);
   const before=hero.plant;
   hero.tick(elapsed-remain,step,speed,phase,gesture,{
     wet:stage.wet(a,b),bridge,ground:stage.height,heading:-facing,
     wind:breeze(a,b,reduced?0:now),reduced,intermediate:i<n,
     reach:sin(PI*min(1,max(0,(now-reachStarted)/1.62)))**2
   });
   if(hero.plant!==before){
     const foot=hero.feet[hero.planted];
     landings.push({x:foot.x,z:foot.z,angle:root.rotation.y,bridge,side:hero.planted,remain});
   }
 }
 return landings;
}
