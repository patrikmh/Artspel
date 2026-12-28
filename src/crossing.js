// The rigging has seven perches. In a colour group only the leading
// butterfly facing the gap can fly. It may pass one of the opposite kind.
export const firstWire='bbb.ggg',lastWire='ggg.bbb';
export function flight(wire,i){
 const gap=wire.indexOf('.'),dir=wire[i]==='b'?1:wire[i]==='g'?-1:0;
 if(dir&&((gap-i===dir)||(gap-i===2*dir&&wire[i+dir]!==wire[i]))){
   const next=wire.split('');next[gap]=next[i];next[i]='.';return next.join('')
 }
}
export function flying(wire,blue){
 const gap=wire.indexOf('.'),dir=blue?-1:1;
 return [gap+dir,gap+dir*2].find(i=>flight(wire,i))
}
// Store the path instead of trusting a board or completion flag. The
// previous perch can be recovered after leaving the beach or reloading.
const cache=new Map();
export function flock(track=''){
 if(typeof track!=='string'||!/^[bg]{0,15}$/.test(track))return flock('');
 if(cache.has(track))return cache.get(track);
 let wire=firstWire;
 for(const c of track){
   const next=flight(wire,flying(wire,c==='b'));
   if(!next)return flock('');
   wire=next
 }
 const result={track,wire,sailed:wire===lastWire};cache.set(track,result);
 return result
}
const solution=new Map();
export function canFinish(wire){
 if(!solution.has(wire))solution.set(wire,wire===lastWire||[true,false].some(blue=>{
   const next=flight(wire,flying(wire,blue));
   return !!next&&canFinish(next)
 }));
 return solution.get(wire)
}
export function wingHint(wire){
 for(const blue of [true,false]){
   const i=flying(wire,blue);
   if(i!==undefined&&canFinish(flight(wire,i)))return i
 }
 return -1
}
