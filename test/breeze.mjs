import assert from 'node:assert/strict';
import {puzzle as field,route} from '../src/crows.js';
import {puzzle as sky} from '../src/orbit.js';
import {puzzle as grove} from '../src/almond.js';

// Record the moving layers, not the thousands of cached paint strokes.
// No browser or platform canvas library needed.
const gradient=()=>({addColorStop(){}});
const brush=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},
 {get:(target,key)=>target[key]??(()=>{})});
let sheets=0;
globalThis.document={createElement(type){
 assert.equal(type,'canvas');sheets++;
 return {getContext:()=>brush}
}};
function paper(){
 const events=[];
 let depth=0;
 const g=new Proxy({},{
  get:(obj,key)=>(...args)=>{
   if(key==='save')depth++;
   if(key==='restore')assert.ok(--depth>=0);
   if(key==='drawImage')args.shift();
   if(key==='createRadialGradient'||key==='rotate'||key==='drawImage'||key==='translate'){
    assert.ok(args.every(Number.isFinite));
    events.push([key,...args])
   }
   if(key==='createRadialGradient')return gradient()
  }
 });
 return (p,paths,frame)=>{
  events.length=0;
  p.draw(g,paths,undefined,frame);
  assert.equal(depth,0);
  return events.slice()
 }
}
const frame=(age,solved=true)=>({age,solved,time:age+4,dt:1/24,reduced:false,strokeAge:age,painting:false});
for(const p of [field,sky,grove]){
 const draw=paper(),paths=p.example(),still=draw(p,paths);
 assert.deepEqual(draw(p,paths,{...frame(8),reduced:true}),still);
 assert.notDeepEqual(draw(p,paths,frame(.24)),draw(p,paths,frame(1.3)));
 const count=sheets;
 draw(p,paths,frame(1.7));draw(p,paths,frame(2));
 assert.equal(sheets,count,'No new surfaces for idle frames')
}

// Sparse strokes must keep their corners and stop exactly at the first
// storm, even if a single event takes the pointer past both storms.
const track=route([[0,0],[0,0],[100,0],[100,200]]);
assert.equal(track.length,300);
assert.deepEqual(track.at(125),[100,25]);
const wind=(...pts)=>pts.map(([x,y])=>[x/1000,y/600,2]);
const low=wind([124,298],[124,505],[860,505],[860,220]);
const blocked=wind([124,291],[997,291]);
const glows=events=>events.filter(([type])=>type==='createRadialGradient');
assert.ok(glows(paper()(field,[low],frame(.1))).some(([,x,y])=>x===124&&y>430&&y<470));
assert.ok(glows(paper()(field,[blocked],frame(1,false))).some(([,x,y])=>Math.abs(x-284)<.01&&y===291));
assert.match(field.check([blocked]).error,/vänstra/);
const above=wind([124,298],[382,58],[782,149],[998,248]);
assert.equal(field.check([above]).ink,0);
assert.equal(field.check([above,...field.example().slice(1)]).kind,'ink');

// Mirroring the gesture reverses the painted sky, including its momentum.
const [clockwise]=sky.example();
const mirror=clockwise.map(([x,y,c])=>[x,1-y,c]);
const angle=(path,age)=>paper()(sky,[path],frame(age)).find(([key])=>key==='rotate')[1];
assert.ok(angle(clockwise,2)>angle(clockwise,.1));
assert.ok(angle(mirror,2)<angle(mirror,.1));
assert.match(sky.check([mirror.slice(0,48)]).error,/moturs/);

// One crossing wakes three buds. Unattached wood stays dormant and undo
// removes flowers immediately. Reuse an array to exercise cache invalidation.
const draw=paper(),wood=[[[.79,.402,4],[.205,.371,4]]];
const flowers=t=>draw(grove,wood,frame(t)).filter(([key,x,y,w])=>key==='drawImage'&&w===136).length;
assert.equal(flowers(0),0);
wood.push([[.51,.181,5],[.415,.763,5]]);
assert.equal(flowers(.01),0);
assert.equal(flowers(1.5),9);
wood.pop();
assert.equal(flowers(2),0);
console.log('Flight, storm impact, signed rotation, sap, stills and layer reuse verified.');
