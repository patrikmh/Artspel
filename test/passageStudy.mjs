import assert from 'node:assert/strict';
import {bristles,lift,studyPassage} from '../src/passageStudy.js';

// All pixels start on the outgoing canvas and reveal the new view
// monotonically, even with irregular frame times and on a portrait screen.
for(const id of ['moment','pont','roses','table'])for(const back of [false,true]){
 const w=back?88:144,h=back?144:88;
 const field=bristles(w,h,id,back);
 const curve=new Uint8Array(256),alpha=new Float32Array(256).fill(1);
 let last=0;
 for(const t of [0,5,39,70,126,160,257,312,320]){
   lift(curve,last,t);last=t;
   for(let i=0;i<256;i++){
     alpha[i]*=curve[i]/255;
     assert.ok(Math.abs(alpha[i]-Math.min(1,Math.max(0,(i+65-t)/65)))<.01);
   }
   const coverage=field.reduce((s,n)=>s+alpha[n],0)/field.length;
   if(t===0)assert.equal(coverage,1);
   if(t===160)assert.ok(coverage>.15&&coverage<.85);
   if(t===320)assert.equal(coverage,0);
 }
}

const listeners={},frames=new Map(),layers=new Set();
let serial=0,oil=null,blend=null,refreshes=0;
const next=()=>{for(const [id,fn] of [...frames]){frames.delete(id);fn(performance.now()+800)}};
globalThis.requestAnimationFrame=fn=>{frames.set(++serial,fn);return serial};
globalThis.cancelAnimationFrame=id=>frames.delete(id);
globalThis.window={addEventListener:(name,fn)=>listeners[name]=fn};
class Canvas{
 width=120;height=78;style={};draws=[];
 getContext(){return this}
 putImageData(){}
 createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}}
 drawImage(src){this.draws.push([src,this.globalAlpha])}
 setAttribute(){}
 remove(){layers.delete(this)}
 after(e){layers.add(e)}
}
globalThis.document={
 querySelector:s=>s==='#impression.finished'?oil:blend,
 getElementById:()=>({appendChild:e=>layers.add(e)}),
 createElement:()=>new Canvas()
};
globalThis.getComputedStyle=()=>({opacity:'.42'});
const reduced={matches:false},sheet=new Canvas(),screen=new Canvas();
const p=studyPassage(reduced,sheet);
const enter=()=>p.capture('moment',screen,()=>refreshes++);
enter();p.rendered();
assert.equal(layers.size,1);
next();assert.equal(layers.size,0);
p.close('moment');p.reveal();
assert.equal(layers.size,1);
listeners.pointerdown();
assert.equal(layers.size+frames.size,0);
oil=new Canvas();blend=new Canvas();
enter();p.rendered();p.close('moment');p.reveal();
assert.equal(layers.size,1);
assert.deepEqual([...layers][0].draws[1],[blend,.42]);
assert.equal(refreshes,1);
enter();p.rendered();
assert.equal(layers.size,1);
listeners.resize();next();
assert.equal(layers.size+frames.size,0);
reduced.matches=true;oil=blend=null;
enter();p.rendered();p.close('moment');p.reveal();
assert.equal(layers.size+frames.size,0);
assert.equal(refreshes,1);
console.log('Passage: four studies, portrait and landscape, interrupted transitions, time of day and reduced motion OK');
