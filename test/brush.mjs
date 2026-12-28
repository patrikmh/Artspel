import assert from 'node:assert/strict';
import {studyClue,brushExample,guideBounds,identify,initPainting} from '../src/paint.js';

const tasks='light bridge quay wind crows mill well almond grove letter orbit chart star pond dawn'.split(' ');
for(const tag of tasks){
 const clues=[0,1,2].map(n=>studyClue(tag,n));
 assert.ok(clues.every(Boolean),tag);
 assert.equal(new Set(clues).size,3,tag)
}
// Check that the demonstration shown above the palette is always an
// accepted answer, even when the canvas uses a different aspect ratio.
for(const [w,h,top,bottom] of [[320,568,142,395],[390,844,126,644],[844,390,77,265],[1363,936,119,760],[568,320,85,208]]){
 globalThis.innerWidth=w;globalThis.innerHeight=h;
 const b=guideBounds(w,top,bottom);
 assert.ok(b.top>=top&&b.top+b.height<=bottom&&b.width<=w);
 const samples=tag=>brushExample(tag,b.width,b.height).map(line=>line.map(([x,y,...rest])=>
   [(.5*(w-b.width)+x*b.width)/w,(b.top+y*b.height)/h,...rest]));
 for(const [tag,kind] of [['light','sun'],['wind','wind'],['star','sun'],...['bridge','crows','orbit','quay','almond','pond','grove','mill','well','letter','chart','dawn'].map(k=>[k,'ink'])]){
   const paths=samples(tag);
   assert.ok(paths.every(l=>l.every(([x,y])=>x>0&&x<1&&y*h>top&&y*h<bottom)));
   assert.equal(identify(tag==='light'?paths:brushExample(tag,b.width,b.height),tag).kind,kind,tag);
 }
 assert.equal(brushExample('free',w,h).length,0);
 const [loop]=samples('light'),[first,second]=brushExample('star',w,h);
 assert.ok(identify([loop.slice(0,53)],'light').error);
 assert.ok(identify([loop.map(([x,y])=>[x,y,9,'#356fcd'])],'light').error);
 assert.equal(identify([loop.slice(0,-4)],'light').kind,'sun');
 assert.ok(identify([first],'star').partial);
 assert.ok(identify([first,first.map(([x,y,...p])=>[x+.17,y,...p])],'star').error);
 assert.equal(identify([first,second.toReversed()],'star').kind,'sun');
}

// A small hand drift and wavy brush path should still carry the same
// intention. At 366 px paper width the maximum offset per axis is 7.3 px.
globalThis.innerWidth=1000;globalThis.innerHeight=600;
let seed=0x5eed;
const wiggle=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*2-1;
for(const tag of [...tasks,'water']){
 const id=tag==='water'?'dawn':tag;
 const base=brushExample(id,1000,600,tag==='water'?2:4);
 for(let trial=0;trial<32;trial++){
  const attempt=base.map(line=>{
   const dx=13*wiggle(),dy=13*wiggle(),u=6*wiggle(),v=6*wiggle();
   return line.map(([x,y,...rest],i)=>[
    x+(dx+7*Math.sin(i/line.length*9+u))/1000,
    y+(dy+7*Math.cos(i/line.length*11+v))/600,...rest
   ])
  });
  const result=identify(attempt,id,[.5,.5]);
  assert.ok(result.kind,tag+' · '+trial+' · '+result.error)
 }
}

// Exercise pointer capture, error recovery, the real two-step signature
// and reduced motion without a DOM dependency or a WebGL context.
let motions=false,scheduled=0,resize;
const nodes={},noop=()=>{};
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get:(v,k)=>v[k]??noop});
function node(id){
 return {id,children:[],style:{setProperty:noop},classList:{toggle:noop},
   setAttribute:noop,getContext:()=>ctx,get clientWidth(){return innerWidth},get clientHeight(){return innerHeight},
   setPointerCapture(key){this.idHeld=key},hasPointerCapture(key){return this.idHeld===key},
   appendChild(obj){nodes[obj.id]=obj;this.children.push(obj)},append(...items){items.forEach(o=>this.appendChild(o))},
   prepend(obj){nodes[obj.id]=obj;this.children.unshift(obj)},
   getBoundingClientRect(){return {width:innerWidth,height:innerHeight,left:0,top:id==='rack'?innerHeight-159:0,bottom:id==='paintHead'?110:innerHeight}}
 }
}
globalThis.document={head:node('head'),createElement:()=>node(''),getElementById:id=>nodes[id]??=node(id)};
globalThis.window={addEventListener(key,fn){if(key==='resize')resize=fn}};
globalThis.devicePixelRatio=2;
globalThis.matchMedia=()=>({get matches(){return !motions}});
globalThis.requestAnimationFrame=()=>++scheduled;
globalThis.cancelAnimationFrame=noop;
const state={},works=[];
const open=initPainting({state,onFinish:work=>{works.push(work);state.mark=work.mark},onCancel:noop,bristle:noop});
const stroke=(line,target=nodes.drawing)=>{
 const event=([x,y])=>({pointerId:8,button:0,preventDefault:noop,clientX:x*innerWidth,clientY:y*innerHeight});
 target.onpointerdown(event(line[0]));
 for(const p of line.slice(1,-1))target.onpointermove(event(p));
 target.onpointerup(event(line.at(-1)));
 target.onlostpointercapture(event(line.at(-1)))
};
globalThis.innerWidth=390;globalThis.innerHeight=844;
open('light');
assert.equal(scheduled,0);
assert.equal(nodes.brushColour.textContent,'Solgult');
assert.ok(nodes.finish.disabled&&nodes.brushGuide.hidden);
stroke([[.5,.4],[.6,.53]]);
assert.ok(nodes.brushGuide.hidden&&nodes.finish.disabled);
assert.match(nodes.brushHint.textContent,/ändarna/);
nodes.paints.children[3].onclick();
assert.match(nodes.brushHint.textContent,/solgult/);
nodes.brushReplay.onclick();
assert.equal(nodes.brushColour.textContent,'Solgult');
assert.ok(nodes.brushGuide.hidden&&!nodes.undo.disabled);
nodes.brushReplay.onclick();
assert.ok(nodes.brushGuide.hidden);
nodes.brushReplay.onclick();
assert.ok(!nodes.brushGuide.hidden&&!nodes.undo.disabled);
nodes.undo.onclick();
assert.ok(nodes.undo.disabled);
stroke(brushExample('light',innerWidth,innerHeight)[0]);
assert.ok(!nodes.finish.disabled&&nodes.brushGuide.hidden);
nodes.finish.onclick();
assert.ok(nodes.confirm.disabled&&!nodes.signature.hidden);
stroke([[.1,.2],[.4,.7],[.7,.3]],nodes.sign);
assert.ok(!nodes.confirm.disabled);
nodes.clear.onclick();
assert.ok(nodes.confirm.disabled);
nodes.back.onclick();
assert.ok(nodes.signature.hidden&&!nodes.finish.disabled);
nodes.finish.onclick();
stroke([[.1,.2],[.4,.7],[.7,.3]],nodes.sign);
nodes.confirm.onclick();
assert.equal(works[0].kind,'sun');
assert.equal(works[0].mark.length,1);
motions=true;
open('wind');
assert.equal(nodes.brushColour.textContent,'Isblått');
assert.ok(nodes.brushGuide.hidden);nodes.brushReplay.onclick();assert.ok(scheduled>0);
globalThis.innerWidth=844;globalThis.innerHeight=390;resize();
const blows=brushExample('wind',innerWidth,innerHeight);
stroke(blows[0].toReversed());assert.ok(nodes.finish.disabled);assert.match(nodes.brushHint.textContent,/Vänd/);
nodes.undo.onclick();
stroke(blows[0]);assert.ok(nodes.finish.disabled);assert.match(nodes.brushHint.textContent,/höger/);
stroke(blows[1]);assert.ok(!nodes.finish.disabled);
nodes.undo.onclick();assert.ok(nodes.finish.disabled);nodes.redo.onclick();assert.ok(!nodes.finish.disabled);
nodes.finish.onclick();
assert.ok(!nodes.confirm.disabled);
nodes.confirm.onclick();
assert.equal(works[1].kind,'wind');
open('star');
const [a,b]=brushExample('star',innerWidth,innerHeight);
nodes.paints.children[0].onclick();stroke(a);
assert.ok(nodes.finish.disabled);
assert.match(nodes.brushHint.textContent,/tvärs/);
nodes.paints.children[1].onclick();stroke(b);
assert.ok(!nodes.finish.disabled);
nodes.finish.onclick();nodes.confirm.onclick();
assert.equal(works[2].tag,'star');
open('free');
assert.ok(nodes.brushGuide.hidden&&nodes.brushReplay.hidden);
nodes.implement.onclick();nodes.paints.children[4].onclick();
stroke([[.5,.15],[.5,.75]]);
nodes.finish.onclick();nodes.confirm.onclick();
assert.equal(works[3].kind,'cypress');assert.equal(works[3].knots[0][0][4],1);
assert.equal(works[3].color,'#579363');

// Returning from free paint must re-select the right colour. A tap
// offers a text clue without adding an invisible mark.
open('light');
assert.equal(nodes.brushColour.textContent,'Solgult');
stroke([[.32,.42]]);
assert.ok(nodes.finish.disabled&&nodes.undo.disabled&&nodes.brushGuide.hidden);
nodes.paints.children[3].onclick();
stroke(brushExample('light',innerWidth,innerHeight)[0]);
assert.ok(nodes.finish.disabled&&nodes.brushGuide.hidden);
nodes.paints.children[0].onclick();
assert.match(nodes.brushHint.textContent,/redan valt/);
nodes.undo.onclick();
const held=[];
for(let i=0;i<=740;i++){
 const a=i/740*Math.PI*2;
 held.push([.5+.2*Math.cos(a),.5+.31*Math.sin(a)])
}
stroke(held);
assert.ok(!nodes.finish.disabled);
nodes.finish.onclick();nodes.confirm.onclick();
assert.equal(works[4].tag,'light');
assert.equal(works[4].knots.length,1);
const [start,last]=[works[4].knots[0][0],works[4].knots[0].at(-1)];
assert.ok(Math.hypot(start[0]-last[0],start[1]-last[1])<.01);
console.log('Guides, replay, colour recovery, signature, free painting, reduced motion and long gestures verified.')

// A hint is never applied as paint. Incomplete strokes and spare fingers
// cannot finish an attempt or clobber the undo history.
for(const tag of ['bridge','pond','quay','orbit','almond','crows','grove','mill','well','letter','chart','dawn']){
 open(tag);
 assert.ok(nodes.brushGuide.hidden);
 nodes.brushReplay.onclick();assert.equal(nodes.brushReplay.textContent,'Mer hjälp');
 assert.ok(nodes.finish.disabled&&nodes.brushGuide.hidden);
 nodes.brushReplay.onclick();assert.equal(nodes.brushReplay.textContent,'Visa drag');
 assert.ok(nodes.finish.disabled&&nodes.brushGuide.hidden);
 nodes.brushReplay.onclick();assert.ok(nodes.finish.disabled&&!nodes.brushGuide.hidden);
 nodes.brushReplay.onclick();assert.ok(nodes.brushGuide.hidden);
 const e={pointerId:8,button:0,preventDefault:noop,clientX:240,clientY:100};
 nodes.drawing.onpointerdown(e);
 nodes.drawing.onpointermove({...e,clientY:190,getCoalescedEvents(){return [e,{...e,clientY:160}]}});
 nodes.drawing.onpointerdown({...e,pointerId:10});
 nodes.drawing.onpointercancel(e);
 assert.ok(nodes.finish.disabled&&nodes.undo.disabled);
 for(const line of brushExample(tag,innerWidth,innerHeight)){
  const i=['#ffcb41','#fff1ac','#6bbdd8','#356fcd','#579363','#b46538'].indexOf(line[0][3]);
  nodes.paints.children[i].onclick();stroke(line);
 }
 assert.equal(nodes.finish.disabled,false,tag+': '+nodes.brushHint.textContent);
 nodes.undo.onclick();assert.equal(nodes.finish.disabled,true,tag);
 nodes.redo.onclick();assert.equal(nodes.finish.disabled,false);
 nodes.finish.onclick();nodes.confirm.onclick();
 assert.equal(works.at(-1).tag,tag)
}
console.log('Fifteen studies, explicit hints, redo, cancellation and repeated signing passed.');
const saved=works.length;
let returned=0;
open('wind',()=>returned++);
for(const l of brushExample('wind',innerWidth,innerHeight))stroke(l);
assert.equal(nodes.finish.textContent,'Klar');
nodes.finish.onclick();
assert.equal(returned,1);
assert.ok(nodes.signature.hidden);
assert.equal(works.length,saved);
open('light');
assert.equal(nodes.finish.textContent,'Signera');
console.log('Rehearsal preserves signed works and returns to a normal painting session.');

// Lifting a lower layer at a point in the middle of a long segment must
// preserve the newer, intersecting stroke, its tool and its pigment.
open('free');
const horizontal=[[.12,.52],[.82,.52]],vertical=[[.46,.12],[.46,.88]];
stroke(horizontal);nodes.paints.children[2].onclick();nodes.implement.onclick();stroke(vertical);
nodes.lift.onclick();stroke([[.22,.52]]);
nodes.undo.onclick();nodes.redo.onclick();nodes.cancel.onclick();
open('free');assert.equal(nodes.brushColour.textContent,'Isblått');assert.equal(nodes.implement.textContent,'Palettkniv');
nodes.finish.onclick();nodes.confirm.onclick();
assert.equal(works.at(-1).knots.length,1);assert.equal(works.at(-1).knots[0][0][3],'#6bbdd8');
assert.equal(works.at(-1).knots[0][0][4],1);
open('free');assert.ok(nodes.finish.disabled&&nodes.undo.disabled);
stroke(horizontal);nodes.paints.children[4].onclick();stroke(vertical);
nodes.lift.onclick();stroke([[.22,.52]]);nodes.undo.onclick();
nodes.finish.onclick();nodes.confirm.onclick();
assert.deepEqual(works.at(-1).knots.map(line=>line[0][3]),['#ffcb41','#579363']);

// The two studios keep different drafts, and rehearsing cannot sign or
// overwrite a real painting. Undo remains available when coming back.
const [g1,g2]=brushExample('grove',innerWidth,innerHeight);
open('grove');stroke(g1);nodes.cancel.onclick();
open('grove',noop);assert.ok(nodes.undo.disabled);stroke(g2);nodes.cancel.onclick();
open('grove');assert.ok(!nodes.undo.disabled&&nodes.finish.disabled);
stroke(g2);assert.ok(!nodes.finish.disabled);
nodes.lift.onclick();stroke([g1[11]]);assert.ok(nodes.finish.disabled);
nodes.undo.onclick();assert.ok(!nodes.finish.disabled);
nodes.finish.onclick();nodes.confirm.onclick();
assert.equal(works.at(-1).vision,'faces');
open('grove',noop);assert.ok(!nodes.undo.disabled);stroke(g1);assert.ok(!nodes.finish.disabled);nodes.finish.onclick();
open('grove',noop);assert.ok(nodes.undo.disabled);

// The ink in a personal mark survives going back to the palette and
// leaving the easel. Repairing the last flourish keeps earlier lines.
open('free');stroke(horizontal);nodes.finish.onclick();nodes.clear.onclick();
stroke(horizontal,nodes.sign);stroke(vertical,nodes.sign);
nodes.undoMark.onclick();assert.ok(!nodes.confirm.disabled);
nodes.back.onclick();nodes.finish.onclick();assert.ok(!nodes.confirm.disabled);
nodes.back.onclick();nodes.cancel.onclick();open('free');
nodes.finish.onclick();nodes.confirm.onclick();
assert.deepEqual(works.at(-1).mark,[horizontal]);
open('free');stroke(horizontal);stroke(vertical);
const finger=(x,y)=>({button:0,pointerId:6,pointerType:'touch',preventDefault:noop,clientX:x*innerWidth,clientY:y*innerHeight});
const d=nodes.drawing;
nodes.lift.onclick();
d.onpointerdown(finger(.25,.52));assert.ok(!nodes.strokeRim.hidden);
d.onpointermove(finger(.46,.22));d.onpointercancel(finger(.46,.22));
assert.ok(nodes.strokeRim.hidden&&nodes.redo.disabled);
d.onpointerdown(finger(.25,.52));d.onpointermove(finger(.46,.22));d.onpointerup(finger(.46,.22));
nodes.finish.onclick();nodes.confirm.onclick();
assert.equal(works.at(-1).knots.length,1);assert.equal(works.at(-1).knots[0][0][1],.52);
open('free');d.onpointerdown(finger(.22,.31));d.onpointermove(finger(.8,.3));resize();
d.onlostpointercapture(finger(.8,.3));assert.ok(!nodes.undo.disabled&&!nodes.finish.disabled);
nodes.cancel.onclick();
console.log('Mark editing, natural lift release, touch cancellation and rotation passed.');

// Exactly one animation loop belongs to a board, and it stops for a
// signature, cancellation, hidden page or the reduced motion preference.
let key=0,frames=new Map(),listener;
globalThis.requestAnimationFrame=cb=>{frames.set(++key,cb);return key};
globalThis.cancelAnimationFrame=id=>frames.delete(id);
document.addEventListener=(name,cb)=>{if(name==='visibilitychange')listener=cb};
const original=nodes.paints;
nodes.paints=node('paints');
const launch=initPainting({state,onFinish:noop,onCancel:noop,bristle:noop});
launch('grove');assert.equal(frames.size,1);
for(let i=0;i<8;i++){
 const current=frames;frames=new Map();
 for(const cb of current.values())cb(performance.now()+i*20);
 assert.equal(frames.size,1)
}
document.hidden=true;listener();assert.equal(frames.size,0);
document.hidden=false;listener();assert.equal(frames.size,1);
stroke(g1);stroke(g2);nodes.finish.onclick();assert.equal(frames.size,0);
nodes.back.onclick();assert.equal(frames.size,1);
nodes.cancel.onclick();assert.equal(frames.size,0);
motions=false;launch('grove');assert.equal(frames.size,0);
nodes.paints=original;
console.log('Targeted lift, retained layer order, draft isolation and animation lifetime passed.');
