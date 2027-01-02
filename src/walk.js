import {breeze} from './breeze.js';
import {steer} from './performance.js';
const {ceil,min,max,hypot,sin,cos,exp,PI,atan2}=Math;

// The hips do not jump up with the first boot on a step. They know the ground
// from the heel behind to the toes in front.
const level=(stage,x,z,facing)=>{
 const a=sin(facing)*.19,b=-cos(facing)*.19;let y=0;
 for(let i=-2;i<=2;i++)y+=stage.height(x+a*i,z+b*i);
 return y/5;
};
// Sample short stances even when a software frame takes longer than one step.
// The intermediate joint poses are sufficient for contact timing. Generate the
// fine cloth meshes only at the end of the visible frame.
export function walkGarden(hero,stage,{x,z,facing,speed,phase,gesture,t,elapsed,dt,reachStarted,reduced,pace}){
 const root=hero.root,p=root.position;
 const dx=x-p.x,dz=z-p.z;
 const moved=hypot(dx,dz)<=speed*dt+.15;
 const n=ceil(dt/.05),step=dt/n,landings=[];
 for(let i=1;i<=n;i++){
   const remain=(n-i)*step,u=moved?remain/dt:0;
   const a=x-dx*u,b=z-dz*u,now=t-remain;
   p.set(a,level(stage,a,b,facing),b);
   const delta=-facing-root.rotation.y;
   // On the way she already leads with the chest. On the spot she takes her time.
   steer(root,atan2(sin(delta),cos(delta)),step,pace>0||speed>.1?22:8);
   const bridge=stage.onPont(a,b);
   const before=hero.plant;
   hero.tick(elapsed-remain,step,speed,phase,gesture,{
     wet:stage.wet(a,b),bridge,ground:stage.height,heading:-facing,pace,
     wind:breeze(a,b,reduced?0:now),reduced,intermediate:i<n,span:dt,
     reach:sin(PI*min(1,max(0,(now-reachStarted)/1.62)))**2
   });
   if(hero.plant!==before){
     const foot=hero.feet[hero.planted];
     landings.push({x:foot.x,z:foot.z,angle:root.rotation.y,bridge,side:hero.planted,remain});
   }
 }
 return landings;
}
// The other paintings have one kind of ground under every frame. The figure
// divides a long frame into steps by herself.
export function walkAbout(hero,stage,{x,z,facing,speed,pace,phase,gesture,elapsed,dt,...more}){
 const root=hero.root,delta=-facing-root.rotation.y;
 root.position.set(x,level(stage,x,z,facing),z);
 steer(root,atan2(sin(delta),cos(delta)),dt,pace>0||speed>.1?22:8);
 hero.tick(elapsed,dt,speed,phase,gesture,{ground:stage.height,heading:-facing,pace,...more});
}
