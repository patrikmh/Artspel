// Quarter turns are measured clockwise, looking down from the bridge.
// The two outside cranks pull the same line. The middle one is crossed.
const pulls=[[1,1,0],[-1,1,-1],[0,1,1]];
export const catches=[570,915],handoffs=[640,995];
export const sockets=[3,2,1];
export const aligned=d=>d.every((v,i)=>v===sockets[i]);
export const rotated=(d,i)=>d.map((v,k)=>(v+pulls[i][k]+4)%4);
export function castState(old,minute){
 const repairedAt=Number.isFinite(old.repairedAt)&&old.repairedAt>=450&&old.repairedAt<=minute?old.repairedAt:null;
 const catchAt=catches.find(m=>m===old.catchAt&&m<=minute&&repairedAt!=null&&repairedAt<m)??null;
 const turns=Array.isArray(old.turns)?old.turns.filter(i=>!!pulls[i]&&Number.isInteger(i)).slice(-64):[];
 const dials=turns.reduce(rotated,[0,0,0]);
 if(repairedAt!=null||aligned(dials))turns.length=0;
 return {repairedAt,catchAt,turns,dials:repairedAt!=null?[...sockets]:turns.length?dials:[0,0,0]};
}
export function crank(w,i){
 if(w.end||w.repairedAt!=null)return false;
 if(i==='reset'||i==='undo'){
   if(i==='reset')w.turns.length=0;
   else w.turns.pop();
   w.dials=w.turns.reduce(rotated,[0,0,0]);
 }else{
   if(!Number.isInteger(i)||!pulls[i])return false;
   w.dials=rotated(w.dials,i);
   w.turns.push(i);
   // Remove closed cycles. The remaining path fits in the 64 possible states.
   let p=[0,0,0];
   for(let j=0;j<w.turns.length;j++){
     if(p.every((v,k)=>v===w.dials[k])){w.turns.length=j;break}
     p=rotated(p,w.turns[j]);
   }
   if(aligned(w.dials)){w.repairedAt=w.minute;w.turns.length=0}
 }
 return true;
}
// Find a hint from the player's actual configuration, including detours.
export function hintPath(d){
 const queue=[[d,[]]],seen=new Set();
 for(const [state,path] of queue){
   if(aligned(state))return path;
   const key=state.join('');
   if(seen.has(key))continue;
   seen.add(key);
   for(let i=0;i<3;i++)queue.push([rotated(state,i),[...path,i]]);
 }
}
