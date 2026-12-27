import assert from 'node:assert/strict';
import {readScore,duetNotes,rates,response} from '../src/score.js';
import {playPrint} from '../src/playPrint.js';

const score=readScore({progress:4,answers:[[2,1,2],[1,2,1,3],[1,2,3,3],[2,1,3,2]]});
const notes=score.answers[3],timeline=duetNotes(notes);
assert.deepEqual(timeline.filter(q=>q.r===0).map(q=>q.h),response(notes));
assert.deepEqual(timeline.filter(q=>q.r===1).map(q=>q.h),notes);
assert.deepEqual(timeline.map(q=>q.pitch),[0,2,4,6,2,4,5,0]);
let queued,time=0;
const original={performance,setTimeout,clearTimeout};
globalThis.performance={now:()=>time};
globalThis.setTimeout=(fn,ms)=>queued={fn,ms};
globalThis.clearTimeout=()=>{queued=null};
try{
 for(const rate of rates){
   const played=[],seen=[];
   let ended=0,stops=0;
   const sound={previewBlock(...n){played.push(n)},stopPreview(){stops++}};
   const start=offset=>playPrint({...score,rate},sound,(r,j)=>seen.push([r,j]),()=>ended++,offset);
   const step=()=>{const {fn,ms}=queued;queued=null;time+=ms;fn()};
   const pause=start(0);
   step();step();pause();
   assert.equal(stops,1);assert.equal(queued,null);
   time+=3000;
   start(3);
   while(queued)step();
   assert.equal(ended,1);
   assert.deepEqual(seen,timeline.map(q=>[q.r,q.j]));
   assert.deepEqual(played,timeline.slice(0,-1).map(q=>[q.h,q.pitch,rate]));
 }
}finally{Object.assign(globalThis,original)}
console.log('Signed duet verified: original sequence, pause/resume, three tempi and a silent last reply.');
