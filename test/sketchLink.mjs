import assert from 'node:assert/strict';
import { spreadPoint, pagePoint, readSketch } from '../src/sketchLink.js';

// Hand-drawn examples in local page coordinates, independent of the art.
const arch = [[.2,.62],[.25,.52],[.35,.43],[.50,.39],[.65,.43],[.75,.52],[.80,.62]];
const crow = [[.15,.22],[.25,.18],[.36,.22],[.47,.30],[.57,.21],[.68,.19],[.75,.22]];
const hull = [[.23,.735],[.38,.85],[.61,.85],[.77,.735]];
for (const stacked of [false,true]) for (const morning of [false,true]) {
  const recover = ([x,y]) => {
    const [u,v] = spreadPoint(x,y,morning,stacked);
    assert.ok(u >= 0 && u <= 1 && v >= 0 && v <= 1);
    const [a,b] = pagePoint(u,v,morning,stacked);
    assert.ok(Math.hypot(a-x,b-y) < 1e-8);
  };
  [arch,crow,hull].flat().forEach(recover);
}
assert.equal(readSketch([]).count, 0);
for (const y of [.18,.214,.23,.245,.391,.49,.64,.733,.77,.801,.84]) {
  assert.equal(readSketch([[[.15,y],[.8,y]]]).count, 0);
}
const half = arch.slice(0,4);
const partial = readSketch([half, half]);
assert.equal(partial.count, 0);
assert.ok(partial.progress[0] > .4);
assert.equal(readSketch([arch.slice(3).toReversed(),half]).count,1);
assert.deepEqual(readSketch([crow.toReversed(),hull]).done,[false,true,true]);
assert.equal(readSketch([arch.concat(arch,arch)]).count,0);
const wobbly = [hull,arch,crow].map(line => line.map(([x,y],i) =>
  [x+.023*Math.sin(i*1.6), y+.021*Math.cos(i*1.73)]));
assert.equal(readSketch(wobbly).count,3);

// Exercise the journal through its actual pointer handlers. Rotate the device
// between fragments, re-open with a saved draft, then finish the two drawings.
const noop = () => {};
const gradient = () => ({addColorStop:noop});
const context = new Proxy({createLinearGradient:gradient,createRadialGradient:gradient}, {
  get: (target,key) => target[key] ?? noop
});
globalThis.window = {devicePixelRatio:2};
globalThis.ResizeObserver = class {observe(){} disconnect(){}};
globalThis.Path2D = class {};
let rect = {width:860,height:420,left:32,top:58};
const canvas = {getContext:()=>context,getBoundingClientRect:()=>rect,setPointerCapture:noop};
const nodes = {canvas,label:{},'#jb-free':{},'#jb-hint-link':{},'#jb-back':{},'#jb-clear':{}};
const host = {parentElement:{classList:{toggle:noop}},querySelector:key=>nodes[key],querySelectorAll:()=>[]};
globalThis.document = {
  head:{append:noop},getElementById:id=>id==='folio'?host:{},
  createElement:()=>canvas,querySelectorAll:()=>[]
};
const {initBook} = await import('../src/journal.js');
let state = {world:1,art:[{tag:'bridge'},{tag:'star'}],vincent:true,boy:true,star:true};
let saved,book;
const strokes=[],hints=[];
function show(){
  book=initBook({state, save:()=>{saved=JSON.stringify(state)},
    onStroke:key=>strokes.push(key), onClue:(key,level)=>hints.push([key,level])});
  assert.equal(book.paired(),false);
  book(2);
}
function stroke(points, morning=false) {
  const pointer = ([x,y]) => {
    const [u,v] = spreadPoint(x,y,morning,rect.height>rect.width);
    return {pointerId:6,button:0,preventDefault:noop,
      clientX:rect.left+u*rect.width,clientY:rect.top+v*rect.height};
  };
  canvas.onpointerdown(pointer(points[0]));
  for (const point of points.slice(1,-1)) canvas.onpointermove(pointer(point));
  canvas.onpointerup({...pointer(points.at(-1)),type:'pointerup'});
}
show();
stroke(arch);
assert.equal(strokes.length,0);
assert.equal(book.paired(),false);
assert.equal(state.notes.length,1);
assert.ok(!state.linked && nodes['#jb-free'].hidden);
state.returned=true;
show();
assert.equal(book.paired(),true);
stroke(half,true);
stroke(arch.slice(3));
assert.match(nodes.label.textContent,/1 av 3/);
nodes['#jb-back'].onclick();
assert.match(nodes.label.textContent,/0 av 3/);
state=JSON.parse(saved);
rect={...rect,width:352,height:520};
show();
stroke(arch.slice(3).toReversed(),true);
assert.match(nodes.label.textContent,/1 av 3/);
nodes['#jb-free'].onclick();
assert.equal(book.paired(),false);
assert.match(nodes.label.textContent,/Rita fritt/);
nodes['#jb-free'].onclick();
assert.match(nodes.label.textContent,/1 av 3/);
assert.equal(book.paired(),true);
// Move the pen and set it down using the keyboard alone.
function keys(code,n=1){
  for(let j=0;j<n;j++) canvas.onkeydown({code,shiftKey:true,preventDefault:noop,stopPropagation:noop});
}
canvas.onfocus();
keys('ArrowLeft',5);keys('ArrowDown',5);keys('Space');
for(let j=0;j<2;j++){keys('ArrowRight');keys('ArrowDown')}
keys('ArrowRight',6);
for(let j=0;j<2;j++){keys('ArrowUp');keys('ArrowRight')}
keys('Space');canvas.onblur();
assert.match(nodes.label.textContent,/2 av 3/);
for (let i=0;i<3;i++) nodes['#jb-hint-link'].onclick();
assert.ok(!state.linked);
assert.equal(nodes['#jb-hint-link'].textContent,'Dölj tips');
assert.deepEqual(hints,[["linked",1],["linked",2],["linked",3]]);
stroke(crow,true);
assert.ok(JSON.parse(saved).linked);
assert.match(nodes.label.textContent,/kvarndammen/);
assert.equal(state.notes.length,1);
assert.deepEqual(strokes,Array(5).fill('linked'));
stroke(crow);
assert.equal(strokes.length,5);
nodes['#jb-clear'].onclick();
assert.ok(state.linked && state.notes.length===1);
console.log('Paired sketches, free drawing, mirrored gestures, hints, saved fragments and rotation passed.');
