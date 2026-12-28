import assert from 'node:assert/strict';
import {coastGoal,readHour} from '../src/hours.js';
import {changeStudy,completed,focusEye,fragments,nextStudy,readMirages,studies} from '../src/mirages.js';
import {makeSight} from '../src/sight.js';

const restore=q=>readHour(JSON.parse(JSON.stringify(q)));
const unlocked={necks:[2,1,0],stride:2,noon:1,drawers:4};
const sizes={lake:27,obelisk:24,palace:8,iris:22};
const keys={lake:'12233',obelisk:'232',palace:'1213121',iris:'223'};

// Explore the actual directed transitions. Working backwards from each
// successful configuration checks for dead ends, including after reload.
let count=0;
for(const id of studies){
 const start=readHour({phase:5,letter:3,...(id==='iris'?unlocked:{})});
 const queue=[start],seen=new Set(),parents=new Map(),goals=[];
 for(const q of queue){
   const key=JSON.stringify(q);
   if(seen.has(key))continue;
   seen.add(key);
   assert.deepEqual(restore(q),q,id+' must round-trip through a save');
   const done=completed(q,id);
   if(done)goals.push(key);
   for(const action of [0,1,2,'wait']){
     const next=restore(q);
     const ok=action==='wait'?focusEye(next):changeStudy(next,id,action);
     if(!ok){assert.deepEqual(next,q,'A blocked move must be inert');continue}
     assert.ok(!done,'A solved study must remain solved');
     const dest=JSON.stringify(next);
     if(!parents.has(dest))parents.set(dest,[]);
     parents.get(dest).push(key);
     queue.push(next)
   }
 }
 const solvable=new Set(goals);
 for(const key of solvable)for(const prev of parents.get(key)||[])solvable.add(prev);
 assert.equal(seen.size,sizes[id],id+' reachable states');
 assert.deepEqual(solvable,seen,id+' has an unreachable ending');
 count+=seen.size
}

// The results come from the physical positions, never stale reward flags.
assert.deepEqual(readMirages({necks:[3,-1,'0'],stride:4,noon:-1,fixed:1,drawers:8,
 gaze:7,level:3,pond:true,tall:true,palace:true,awakened:true}),readMirages());
assert.equal(readMirages({...unlocked,awakened:true}).awakened,false);
assert.equal(readHour({phase:5,awakened:true,farewell:true}).farewell,false,
 'A stale farewell must not bypass the last conversation');
const early=readHour({gaze:3,level:1});
assert.ok(!focusEye(early));
assert.ok(!changeStudy(early,'iris',2));
for(const id of studies)for(const i of [-1,3,.5,'1',null])assert.ok(!changeStudy(early,id,i));
const solve=(q,id)=>{
 for(const digit of keys[id])assert.ok(changeStudy(q,id,Number(digit)-1));
 if(id==='iris')assert.ok(focusEye(q));
 assert.ok(completed(q,id))
};
for(const order of ['012','021','102','120','201','210']){
 const q=readHour({phase:1,letter:2,watch:true,frozen:true});
 for(const [i,index] of [...order].entries()){
   solve(q,studies[index]);
   assert.equal(fragments(q),i+1);
   assert.equal(nextStudy(q),studies.find(id=>!completed(q,id)));
   assert.equal(coastGoal({hour:q}),'dial','Exploration must leave the main story intact')
 }
 assert.equal(nextStudy(q),'iris');
 solve(q,'iris');assert.ok(q.frozen);assert.equal(q.letter,2);
 q.phase=5;q.released=true;
 assert.equal(coastGoal({hour:restore(q)}),'moment');
 q.farewell=true;
 assert.equal(coastGoal({hour:restore(q)}),'gate')
}

// Use the controller itself for undo, shortcuts, scene taps, exit and dwell.
// Minimal DOM stand-in keeps the tests independent of browser packages.
const noop=()=>{},ui={},original=globalThis.document;
function element(){
 return {children:[],dataset:{},setAttribute:noop,click(){this.onclick()},
   appendChild(child){this.append(child)},append(child){this.children.push(child)},replaceChildren(){this.children=[]},
   querySelector(key){return ui[key]??=element()}}
}
try{
 globalThis.document={body:element(),createElement:element};
 const s={hour:readHour({phase:5})};
 let saved,target,awards=0;
 const ctrl=makeSight({s,wake:noop,show:noop,back:noop,save:()=>{saved=restore(s.hour)},
   point:id=>{target=id},sound:{minute:noop,rustle:noop,portal:()=>awards++}});
 const press=(code,repeat=false)=>ctrl.keyboard({code,repeat});
 const moves=()=>ui['.moves'].children;
 ctrl.open('iris');press('Digit3');assert.equal(s.hour.level,0);
 moves()[0].click();assert.equal(target,'lake');assert.equal(ctrl.id,'');
 ctrl.open('lake');
 press('Digit1',true);ctrl.tap({id:'palace',step:0});
 assert.deepEqual(s.hour.necks,[2,2,2]);
 ctrl.tap({id:'lake',step:0});assert.deepEqual(saved.necks,[0,0,2]);
 press('KeyZ');assert.deepEqual(saved.necks,[2,2,2]);
 for(const id of studies){
   if(id!=='lake')ctrl.open(id);
   for(const [i,digit] of [...keys[id]].entries()){
     if(i===0)moves()[Number(digit)-1].click();else press((i%2?'Digit':'Numpad')+digit)
   }
   if(id==='iris'){
     for(let i=0;i<10;i++)ctrl.tick(.15);
     assert.equal(saved.awakened,false);
     press('KeyZ');assert.equal(saved.level,0);
     press('Digit3');ctrl.tick(30);
     assert.equal(saved.awakened,false,'A single slow frame must not solve the eye');
     press('Escape');ctrl.open('iris');
     for(let i=0;i<18;i++)ctrl.tick(.15)
   }
   assert.ok(completed(saved,id));
   press('KeyZ');assert.ok(completed(s.hour,id));
   press('Escape')
 }
 assert.equal(awards,4);
 s.hour=readHour();ctrl.open('palace');
 press('Digit1');press('Digit3'); // Star blocked, moving the sun must remain undoable.
 assert.equal(s.hour.drawers,1);press('KeyZ');assert.equal(s.hour.drawers,0);
 press('Digit1');press('Digit2');press('Escape');
 s.hour=readHour();
 ctrl.open('lake');press('KeyZ');
 assert.deepEqual(s.hour,readHour(),'Replaying must clear the previous undo stack');
 assert.equal(fragments(s.hour),0)
}finally{
 if(original===undefined)delete globalThis.document;else globalThis.document=original
}
console.log('Dalí studies verified: '+count+' solvable states, six orders, saves, undo, scene taps, keyboard and dwell.');
