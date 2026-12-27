import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BOOGIE_BPM} from '../src/boogieAudio.js';
import {readScore,stationList,response} from '../src/score.js';
import {streetLayout,echoPoint} from '../src/streets.js';
import {makeScoreView} from '../src/scoreView.js';

// Use the actual page's ids, a small DOM stand-in and a deterministic clock.
const noop=()=>{};
function element(tag='div'){
  const classes=new Set();
  return {
    nodeName:tag.toUpperCase(),
    children:[],style:{},dataset:{},hidden:false,
    classList:{
      add:c=>classes.add(c),remove:(...cs)=>cs.forEach(c=>classes.delete(c)),
      contains:c=>classes.has(c),toggle:(c,on)=>on?classes.add(c):classes.delete(c)
    },
    append(...nodes){this.children.push(...nodes)},
    replaceChildren(...nodes){this.children=nodes},
    querySelector(sel){return this.children.find(n=>n.classList.contains(sel.slice(1)))},
    setAttribute(k,v){this[k]=String(v)},
    focus(){document.activeElement=this},
    click(){assert.ok(!this.hidden);this.onclick()}
  }
}
const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
const ui=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(([,id])=>[id,element()]));
ui.beatMeter.append(...Array.from({length:4},element));
globalThis.document={body:element(),getElementById:id=>ui[id],createElement:element};
const s={world:4,hue:2,x:0,z:0,discoveries:{},score:readScore()};
const notes=[],pages=[];
const sound={
  enabled:true,resetBoogie:()=>{frame=0},tempo:noop,cancelBlocks:noop,boogieFocus:noop,
  playBlock(h,pitch){notes.push([h,pitch])}
};
const view=makeScoreView({
  s,sound,clearInput:noop,tint:noop,save:noop,go:noop,book:i=>pages.push(i),
  toggleSound:noop,reduced:{matches:false}
});
const play=h=>ui.scorePads.children[h-1].click();
// Simulate keydown bubbling from a focused button to the game shortcut.
function pressButton(button,code){
  button.focus();
  let stopped=false;
  ui.broadway.onkeydown?.({code,target:button,stopPropagation(){stopped=true}});
  if(!stopped&&view.key(code))return;
  button.click()
}
const heard=()=>notes.splice(0);
let frame=0;
function advance(beats){
  for(let i=0;i<beats*16;i++)view.tick(++frame*60/(16*BOOGIE_BPM),0,null,null,true);
}
function hearPiet(i){
  view.open(i);
  advance(6);
  const {phrase,pitch}=stationList[i],call=heard();
  assert.deepEqual(call,phrase.map((h,j)=>[h,pitch[j]]));
  return call
}

view.enter();
const first=hearPiet(0);
ui.pietRow.children[1].click();
assert.deepEqual(heard(),[first[1]]);
assert.deepEqual(s.score.answers[0],[]);
play(2);play(3); // A wrong instrument must leave the accepted prefix intact.
assert.deepEqual(s.score.answers[0],[2]);
assert.equal(ui.scorePads.querySelector('.suggest'),ui.scorePads.children[0]);
advance(2);
assert.deepEqual(heard().at(-1),first[1]);
view.key('Escape');
assert.ok(!view.active());
hearPiet(0);
play(1);play(2);
assert.deepEqual(heard(),first.slice(1));
ui.scoreNext.click();

hearPiet(1);
// Dropping on a second tile changes the row only once. Cancelling leaves it unchanged.
const tiles=ui.myRow.children,initial=s.score.answers[1].slice();
tiles.forEach((tile,j)=>{
  tile.setPointerCapture=noop;
  tile.getBoundingClientRect=()=>({left:60*j,right:60*j+52,top:0,bottom:45})
});
const point=x=>({pointerId:5,isPrimary:true,button:0,clientX:x,clientY:20,detail:1});
const left=tiles[0];
left.onpointerdown(point(23));left.onpointermove(point(144));left.onpointercancel();
assert.deepEqual(s.score.answers[1],initial);
assert.ok(!tiles[2].classList.contains('landing'));
left.onpointerdown(point(23));left.onpointermove(point(144));left.onpointerup(point(144));
left.onclick(point(144));
assert.deepEqual(s.score.answers[1],[1,3,2,1]);
ui.scoreUndo.click();assert.deepEqual(s.score.answers[1],initial);

for(const key of ['Digit1','Digit4','Digit2','Digit4'])view.key(key);
assert.equal(s.score.progress,2);
ui.scoreClose.click();
assert.ok(ui.scoreBoard.hidden&&!ui.broadway.classList.contains('arrange'));
heard();play(3);
assert.equal(heard()[0][0],3);
view.enter();

// Mirroring must reverse both the instruments and the register.
const mirror=hearPiet(2).reverse();
for(const [h] of mirror)view.key('Digit'+h);
assert.deepEqual(heard(),mirror);
ui.scoreNext.click();

view.open(3);
const improv=[3,1,1,2];
improv.forEach(play);
assert.deepEqual(heard().map(([h])=>h),improv);
advance(4);
assert.deepEqual(heard().map(([h])=>h),response(improv).slice(0,3));
assert.equal(s.score.progress,3);
pressButton(ui.myRow.children[1],'Space');
assert.equal(s.score.progress,3,'Space on a tile must not save the duet');
assert.equal(document.activeElement,ui.myRow.children[1]);
assert.ok(ui.scoreNext.hidden);
pressButton(document.activeElement,'Space');
assert.equal(s.score.progress,3);
assert.ok(!ui.scoreNext.hidden);
pressButton(document.activeElement,'Enter');
assert.ok(ui.scoreNext.hidden);
play(3);assert.deepEqual(s.score.answers[3],[3,3,1,2]);
view.key('Backspace');assert.deepEqual(s.score.answers[3],improv);
ui.scoreNext.click();
assert.equal(s.discoveries[4],true);
ui.scoreNext.click();
assert.deepEqual(pages,[3]);
assert.ok(!view.active());
delete globalThis.document;
for(const [w,h] of [[320,568],[390,844],[844,390],[667,375],[1280,720],[1920,1080]]){
  const narrow=w/h<.9;
  const cam={position:{y:narrow?14.7:17.2},projectionMatrix:{elements:{5:1/Math.tan((narrow?68:55)*Math.PI/360)}}};
  for(const station of stationList){
    const map=streetLayout(station,cam,w,h);
    const edge=map.d*(station.id==='moment'?2:2.5);
    for(const sign of [-1,1]){
      assert.equal(map.target(w/2+sign*(edge-1),h/2).id,station.id);
      assert.equal(map.target(w/2+sign*(edge+12),h/2).id,undefined);
      const [x,y]=echoPoint(w*sign*2,h*sign*2,w,h);
      assert.ok(x>=20&&x<=w-20&&y>=60&&y<=h-60)
    }
  }
  const map=streetLayout({x:48,z:-46},cam,w,h);
  assert.deepEqual(map.target(w,0),{x:48,z:-46});
  assert.equal(streetLayout({x:0,z:4},cam,w,h).target(w/2,h/2).id,'gate');
}
console.log('Mondrian controls verified: hints, pitches, swaps, re-entry and improvised replies.');
