import {stationList,cityMap,cityBounds} from './score.js';

const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));

// Use the very same projection for painted keys, finger hits and destinations.
// In a short landscape viewport the keys are larger than their world units.
export function streetLayout(s,cam,w,h){
 const u=h*cam.projectionMatrix.elements[5]/2/(cam.position.y-.12);
 const d=clamp(u*1.14,30,64);
 const X=x=>w/2+(x-s.x)*u,Z=z=>h/2+(z-s.z)*u;
 function target(px,py){
   for(const {id,x,z,phrase} of stationList){
     const n=(phrase.length||4)+1;
     if(Math.abs(px-X(x))<=n*d*.5+6&&Math.abs(py-Z(z))<=Math.max(23,d*.5+6))return {id}
   }
   const [gx,gz]=cityMap.gate;
   if(Math.abs(px-X(gx))<=Math.max(22,u*.8)&&Math.abs(py-Z(gz))<=Math.max(22,u*1.06))return {id:'gate'};
   return {x:clamp(s.x+(px-w/2)/u,-cityBounds.x,cityBounds.x),
           z:clamp(s.z+(py-h/2)/u,cityBounds.top,cityBounds.bottom)}
 }
 return {u,d,X,Z,target}
}

// An echo can fall beyond the short side of a phone. Keep its direction
// and label in the playing area while the source footprint moves off-screen.
export function echoPoint(x,y,w,h){
 const dx=x-w/2,dy=y-h/2;
 const k=Math.min(1,Math.max(12,w/2-29)/Math.max(1,Math.abs(dx)),
   Math.max(12,h/2-(h<520?88:158))/Math.max(1,Math.abs(dy)));
 return [w/2+dx*k,h/2+dy*k]
}
