import assert from 'node:assert/strict';
import {puzzle as bridge} from '../src/bridge.js';
import {puzzle as quay} from '../src/quay.js';
import {pond} from '../src/villageStudies.js';

const [a,b,key]=bridge.example(),[left,middle,right]=quay.example();
const low=[[.21,.475,5],[.79,.475,5]];
assert.match(bridge.check([low]).error,/Lyktan tar i/);
assert.match(bridge.check([a]).error,/droppar/);
assert.match(bridge.check([a,b.slice(0,20)]).error,/vänster/);
assert.equal(bridge.check([low,a,b]).ink,0);
assert.equal(bridge.check([low,a,b,key]).kind,'ink');
assert.equal(quay.check([left]).ink,2);
const gap=[left,middle.slice(0,8),middle.slice(23),right];
assert.match(quay.check(gap).error,/2 av 3.*mitten.*lucka/);
assert.equal(quay.check(gap).ink,2);
assert.equal(quay.check([...gap,middle.slice(7,24).reverse()]).kind,'ink');

// Record the two boards in paper coordinates, with separate contexts for
// the cached backgrounds. No browser, image library or fake clock needed.
function canvas(events){
 return new Proxy({},{
  get:(_,name)=>(...args)=>{
   if(name==='drawImage')args.shift();
   assert.ok(args.every(Number.isFinite),name);
   events?.push([name,...args]);
   if(name.endsWith('Gradient'))return {addColorStop(){}}
  }
 })
}
let sheets=0;
globalThis.document={createElement(){sheets++;return {getContext:()=>canvas()}}};
const tick=(time,age=0)=>({time,age,solved:age>0,dt:1/25});
function render(board,paths,frame){
 const events=[];
 board.draw(canvas(events),paths,null,frame);
 const count=key=>events.filter(([op])=>op===key).length;
 assert.equal(count('save'),count('restore'));
 assert.equal(count('drawImage'),1);
 const [,x,y]=events.find(([op])=>op==='translate');
 return {events,x,y}
}
for(const board of [bridge,quay]){
 const paths=board.example(),copy=structuredClone(paths);
 const thumb=render(board,paths);
 assert.deepEqual(render(board,paths,{...tick(9,8),reduced:true}),thumb);
 assert.notDeepEqual(render(board,[paths[0]],tick(0)),render(board,[paths[0]],tick(1)));
 const start=render(board,paths,tick(0)),end=render(board,paths,tick(4,4));
 if(board===bridge)assert.ok(end.y<start.y&&end.x>start.x+100);
 else assert.ok(end.y>600);
 // Undo restores the previous attempt even with a stale success clock.
 assert.deepEqual(render(board,[paths[0]],tick(4,4)),render(board,[paths[0]],tick(4)));
 assert.deepEqual(paths,copy)
}
const contact=render(bridge,[low],tick(0));
assert.ok(contact.y>render(bridge,[a],tick(0)).y);
assert.ok(render(bridge,[low],tick(1.3)).y>contact.y);
assert.equal(sheets,2);
// The knot, the mirrored trail and the free blossom are distinct.
// Undoing the last correction should reveal exactly the old echo.
const [wave,gold,pearl]=pond.example();
const mirror=gold.map(([x,y])=>[x,1-y,1]);
const events=[],ctx=canvas(events),night={width:1500,height:940};
function still(paths){
 events.length=0;
 pond.draw(ctx,paths,night,{reduced:true,...tick(7,4)});
 return events.slice()
}
still([wave,gold,mirror]);
const bound=still([wave,gold,mirror]);
const free=still([wave,gold,mirror,pearl]);
assert.notDeepEqual(free,bound);
assert.deepEqual(bound,still([wave,gold,mirror]));
assert.deepEqual(free,still([wave,gold,pearl]));
console.log('Bridge contact, departure, moving reflections and static miniatures verified.');
