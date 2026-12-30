import assert from 'node:assert/strict';
import {roseJeu} from '../src/roseJeu.js';

let balance=0;
function finite(...args){
 for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a));
}
const g=new Proxy({
 save(){balance++},restore(){assert.ok(--balance>=0)},
 createRadialGradient(...args){finite(...args);return {addColorStop:finite}}
},{get:(target,name)=>name==='getImageData'?undefined:target[name]??finite});
globalThis.document={createElement:()=>({getContext:()=>g})};

for(const [w,h] of [[1363,936],[390,844],[844,350],[320,640]]){
 for(const first of ['korall','blue']){
   const paint=[],sfx=[],reduced=first==='blue';
   const pollen=Object.freeze([first,first==='korall'?'blue':'korall']);
   const ctx={g,w,h,t:0,dt:.1,reduced,light:1,keys:new Set(),draft:{},pollen,
     finish:result=>paint.push(result),tone:key=>sfx.push(key),brush:finite,
     say:()=>assert.fail('automatic tip'),progress:()=>assert.fail('automatic instruction')};
   let p=roseJeu(ctx);
   function tick(hour=ctx.light,duration=.18){
     ctx.light=hour;ctx.dt=duration;ctx.t+=duration;p.draw();assert.equal(balance,0);
   }
   function drop(i){
     const x=ctx.w/2+i*Math.min(.264*ctx.w,.44*ctx.h),y=ctx.h*.617;
     return {x,y,d:Math.min(.161*ctx.w,.115*ctx.h)*.48};
   }
   function stroke(i,way=1){
     const {x,y,d}=drop(i);
     p.down(x,y);p.move(x+i*d*.5,y+d*.37);tick();
     p.move(x+i*d*way,y+d*way);tick();
     p.up(x+i*d*way,y+d*way);tick();
   }
   const result={flower:'violett',first};
   // Light alone, random touches on the path and the untouched centre
   // of a lens never inject paint. No cue reveals a solution on its own.
   tick();p.down(30,40);p.up(30,40);
   for(const i of [-1,1]){
     const {x,y}=drop(i);p.down(x,y);p.up(x,y);
   }
   for(const light of [1,0,2,3])tick(light);
   assert.deepEqual(sfx,[]);assert.deepEqual(ctx.draft,{});
   assert.deepEqual(paint,[]);
   for(const n of [1,2,3])assert.ok(p.hint(n).length<=65);
   assert.match(p.hint(3),/midday light/i);

   // The west lens catches the evening, and the east lens the morning.
   for(const [side,hour] of [[-1,3],[1,0]]){
     tick(hour);stroke(side);assert.equal(sfx.at(-1),7);
     tick(3-hour);stroke(side);assert.notEqual(sfx.at(-1),7);
     assert.deepEqual(paint,[]);p.reset();
   }
   // Both pigments are present, but pushing the left mark at the rose
   // sends its beam the opposite way. A lost pointer restores the ink.
   tick(2);stroke(-1,-1);stroke(1);
   const before=JSON.stringify(ctx.draft);
   const {x,y,d}=drop(-1);
   p.down(x,y);p.move(x-d,y+d);tick(2,30);
   assert.deepEqual(paint,[]);p.cancel();p.up(x-d,y+d);tick();
   assert.equal(JSON.stringify(ctx.draft),before);assert.deepEqual(paint,[]);
   // A gesture starting on the butterfly can enter a drop. Only noon
   // lights both sides. Reopening retains both angles across rotation.
   tick(0);p.down(ctx.w/2,y);p.move(x,y);p.up(x-d,y+d);tick();
   assert.equal(ctx.draft.drops.length,2);
   for(const light of [3,0,1])tick(light,10);
   assert.deepEqual(paint,[]);
   [ctx.w,ctx.h]=[h,w];p=roseJeu(ctx);tick(0);tick(2);
   tick(2,2);tick(3,3);tick(2);assert.deepEqual(paint,[result]);

   // Single taps are an alternative to precise dragging. A replay resets
   // both the draft and inputs but leaves the garden's colour order alone.
   [ctx.w,ctx.h]=[w,h];p.reset();tick();
   assert.deepEqual(ctx.draft,{});
   for(const i of [1,-1]){
     const {x,y,d}=drop(i);p.down(x+i*d,y+d);p.up(x+i*d,y+d);tick();
   }
   assert.deepEqual(paint,[result,result]);

   // Paint one drop, stir it away with a long brush stroke, then adjust
   // both using only the keyboard. Long strokes have a bounded history.
   p.reset();p.down(x,y);
   for(let j=0;j<263;j++)p.move(x+d*Math.cos(.14*j),y+d*Math.sin(.14*j));
   p.up(x+d,y);tick();
   assert.equal(ctx.draft.drops[0].path.length,112);
   p.reset();tick(2);p.key('ArrowLeft');
   assert.match(p.hint(3),/↑ ↓/);
   for(let j=0;j<3;j++){p.key('ArrowUp');tick()}
   assert.equal(sfx.at(-1),7);
   p.key('ArrowRight');assert.equal(paint.length,2);
   for(let j=0;j<4;j++){p.key('ArrowDown');tick()}
   tick(2,2);assert.deepEqual(paint,[result,result,result]);
 }
}
delete globalThis.document;
console.log('Rose optics passed for both pigment orders, four sizes, refraction, hours, gestures, cancellation, draft, keyboard and reduced motion.');
