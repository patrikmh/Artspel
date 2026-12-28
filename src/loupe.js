import {works} from './works.js';
const {sin,cos,hypot,atan2,min,max}=Math;
export function flowerView(x,z){
 const [tx,tz]=works[2].target,d=hypot(tx-x,tz-z);
 return {yaw:atan2(tx-x,z-tz),pitch:atan2(.63,max(.42,d))-.38,d};
}

// A low, unobstructed view from the player's position. Rotation and motion
// remain the same as in third person. Zoom here changes the field of view.
export function studyView(camera,root,x,y,z,yaw,pitch,bob){
 const long=camera.aspect<.87,zoom=camera.userData.closeView||0;
 const angle=min(1.38,max(-.93,pitch+.38));
 const lift=y+1.12+tableLift(x,z)+bob*.47;
 const magnification=long?.91+.49*zoom:1.23+.72*zoom;
 if(camera.zoom!==magnification){
   camera.zoom=magnification;camera.updateProjectionMatrix();
 }
 camera.position.set(x,lift,z);
 camera.lookAt(x+sin(yaw)*cos(angle),lift-sin(angle),z-cos(yaw)*cos(angle));
 camera.userData.focus=min(7,1.08/max(.1,sin(angle)));
 root.visible=false;
 camera.updateMatrixWorld();
}

// Rise just enough to see the wet study over the edge of the work table.
function tableLift(x,z){
 const t=min(1,max(0,(7.7-hypot(x+14,z+65.8))*.28));
 return 1.37*t*t*(3-2*t);
}
export function frameGarden(x,z,id){
 if(id==='east'||id==='west'){
   const tx=(id==='east'?17.45:-17.45)-x,dz=z+49.04;
   if(hypot(tx,dz)<.73)return;
   return {yaw:atan2(tx,dz),pitch:atan2(1.46-1.82,hypot(tx,dz))-.38}
 }
 if(id==='table'){
   const tx=-15.02-x,dz=z+68.99;
   return {yaw:atan2(tx,dz),pitch:atan2(1.46+tableLift(x,z)-3.033,hypot(tx,dz))-.38};
 }
 if(id==='salon')return {yaw:atan2(-x,z+69.9),pitch:atan2(-1.16,hypot(x,z+69.9))-.38};
 if(id==='roses')return {yaw:atan2(-x,z+69),pitch:-.47};
 if(id==='pont'&&Math.abs(z+6)<1.17)return {yaw:atan2(x<0?1:-1,(z+6)*.14),pitch:-.16};
 if(id==='pont')return {yaw:atan2(-x,z+6),pitch:atan2(-1.95,hypot(x,z+6))-.38};
}
