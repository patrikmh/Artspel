// The garden owns both finished strokes. Stillness belongs to the current
// observer, so a saved game never opens in the middle of a take-off.
export const quills={
 blue:{x:3.15,z:4.7,hour:3},coral:{x:9.45,z:4.7,hour:0},breast:{x:6.3,z:2.7,hour:2}
};
export const inPool=(x,z)=>x>1&&x<11.6&&z>-.5&&z<8.7;
const close=(p,x,z)=>Math.hypot(p.x-x,p.z-z);
const pos=v=>Math.round(v*100)/100;
function draw(line,x,z){
 const [a,b]=line[line.length-1];
 if(Math.hypot(x-a,z-b)<.135)return;
 if(line.length>=128){
   // Discard the most nearly collinear sample. A long detour must
   // neither lose the origin nor consume the rest of the save slot.
   let cost=Infinity,k=1;
   for(let j=1;j<line.length-1;j++){
     const [a,b]=line[j-1],[u,v]=line[j],[c,d]=line[j+1];
     const score=Math.abs((u-a)*(d-b)-(v-b)*(c-a))+.003*((c-a)**2+(d-b)**2);
     if(score<cost){k=j;cost=score}
   }
   line.splice(k,1)
 }
 line.push([pos(x),pos(z)])
}
export function pondWalk(){
 let hush=0,previous=null;
 return (a,x,z,speed,dt,watching=true)=>{
   const f=a?.flight;
   if(!watching||!a||f?.liberated||!inPool(x,z)){
     hush=0;previous=null;
     if(f?.carry&&(!watching||!inPool(x,z))){f.trail=[];f.carry=null;return 'washed'}
     return
   }
   const hour=a.light??0,d=close(quills.breast,x,z);
   if(f?.thread===2){
     hush=hour===1&&speed<.1&&d>=3?hush+dt:0;
     if(hush>=1.55){f.liberated=true;hush=0;return 'flight'}
     return
   }
   hush=0;
   for(const name of ['blue','coral']){
     const q=quills[name];
     if(f?.[name]?.length||close(q,x,z)>.94||f?.carry===name||hour!==q.hour)continue;
     const ink=a.flight??={thread:0,liberated:false};
     ink.carry=name;ink.trail=[[q.x,q.z]];draw(ink.trail,x,z);
     previous=null;return name
   }
   if(!f?.carry)return;
   draw(f.trail,x,z);
   if(d>1.07||speed>.14){previous=null;return}
   if(hour!==quills.breast.hour){
     if(previous!=='pale'){previous='pale';return 'pale'}
     return
   }
   draw(f.trail,quills.breast.x,quills.breast.z);
   f[f.carry]=f.trail;f.trail=[];f.carry=null;f.thread=f.blue&&f.coral?2:1;
   previous=null;return f.thread===1?'fixed':'wings'
 }
}
// Retain both banks and the faint reflection on a narrow phone. Pull
// back to the horizon as soon as the bird rises above the surface.
export function pondPose(cam,flight=-1){
 const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
 const k=ease(flight/1.82)*(1-ease((flight-6.95)/2.75));
 // A long backward dolly on a phone puts the camera inside the willow.
 // Widen the lens instead, keeping the flight path in front of the leaves.
 const reach=4.45/(cam.aspect*Math.tan(cam.fov*Math.PI/360));
 const r=Math.min(9.15,Math.max(8.28,reach+1.2));
 const zoom=Math.min(1,(r-1.2)/reach);
 if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix()}
 const a=.573-.306*k;
 cam.up.set(0,1,0);
 cam.position.set(6.3,Math.sin(a)*(r+1.66*k)+k,3.84-2.61*k+Math.cos(a)*(r+1.66*k));
 cam.lookAt(6.3,k,3.84-2.61*k);
 cam.updateMatrixWorld()
}
