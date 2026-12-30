import assert from 'node:assert/strict';
import {canFinish,firstWire,flight,flock,flying,lastWire,wingHint} from '../src/crossing.js';
import {readHour,coastGoal,coastLabel,conversation} from '../src/hours.js';
import {changeStudy,completed} from '../src/mirages.js';
import {makeSight} from '../src/sight.js';

// Independently enumerate the paths. No matter which mistake a player made,
// the suggested number of undo operations must land on a recoverable path.
const paths=[''],wins=[],boards=new Set();
for(const path of paths){
 const q=readHour({phase:5,track:path}),{wire}=q;
 boards.add(wire);
 assert.equal(q.track,path);
 assert.equal(coastGoal({hour:q}),'lake');
 assert.equal(completed(q,'sails'),wire===lastWire);
 assert.deepEqual(readHour(JSON.parse(JSON.stringify(q))),q);
 if(q.sailed)wins.push(path);
 for(const [i,c] of ['b','g'].entries()){
   const next={...q},gap=wire.indexOf('.');
   const pos=[...wire].findIndex((a,k)=>a===c&&[1,2].includes((gap-k)*(i?-1:1))&&
     (Math.abs(gap-k)===1||wire[(k+gap)/2]!==a));
   assert.equal(changeStudy(next,'sails',i),pos>=0);
   if(pos<0){assert.deepEqual(next,q);continue}
   assert.equal(flying(wire,i===0),pos);
   assert.equal(next.wire[gap],c);
   assert.equal(next.wire[pos],'.');
   paths.push(path+c)
 }
}
assert.equal(boards.size,72);
assert.equal(paths.length,101);
assert.deepEqual(wins,['bggbbbgggbbbggb','gbbgggbbbgggbbg']);
for(const path of paths){
 const q=flock(path),win=wins.find(t=>t.startsWith(path));
 assert.equal(canFinish(q.wire),!!win);
 const i=wingHint(q.wire);
 if(!win||q.sailed)assert.equal(i,-1);
 else assert.ok(canFinish(flight(q.wire,i)))
}
for(const t of ['bggbbz',{},22,[],'.','bbbb',wins[0]+'b'])assert.equal(flock(t).wire,firstWire);
const ending=readHour({track:wins[0],phase:5,necks:[2,1,0],drawers:4,noon:1,stride:2,gaze:3,level:1,awakened:true});
assert.ok(conversation(ending).some(pair=>pair[1].includes('ship')));
assert.equal(coastLabel({hour:ending},'sails'),'See the painting again');

// Use actual camera gestures and keyboard dispatch, including cancellation.
const noop=()=>{},ui={};
function element(){
 return {children:[],dataset:{},setAttribute:noop,click(){this.onclick()},
   appendChild(child){this.append(child)},append(child){this.children.push(child)},replaceChildren(){this.children=[]},
   querySelector(key){return ui[key]??=element()}}
}
Object.assign(globalThis,{innerWidth:390,innerHeight:844,document:{body:element(),createElement:element}});
const s={hour:readHour()};
const ctrl=makeSight({s,wake:noop,show:noop,back:noop,save:noop,point:noop,sound:{minute:noop,rustle:noop,portal:noop}});
const key=code=>ctrl.keyboard({code});
ctrl.open('sails');
ctrl.tap({id:'sails',step:0,perch:0});
assert.equal(s.hour.track,'','An unreachable butterfly may not move another one');
key('KeyH');assert.ok(ctrl.effects.wingHint>=0);
for(const path of paths){
 s.hour=readHour({track:path});ctrl.open('sails');
 if(s.hour.sailed)continue;
 key('KeyH');
 if(canFinish(s.hour.wire)){
   const i=ctrl.effects.wingHint;
   ctrl.tap({id:'sails',step:s.hour.wire[i]==='b'?0:1,perch:i});
   assert.equal(s.hour.track.length,path.length+1)
 }else{
   const count=Number(ui.p.textContent.match(/\d+/)[0]);
   for(let j=0;j<count;j++)key('KeyZ');
   assert.ok(canFinish(s.hour.wire));
   assert.equal(s.hour.track.length,path.length-count)
 }
}
s.hour=readHour();ctrl.open('obelisk');
const pointer=(x,y)=>({clientX:x,clientY:y,pointerId:3});
const tap={id:'obelisk',step:2};
const swipe=(x,y)=>{
 ctrl.begin(pointer(100,300),tap);
 ctrl.drag(pointer(100+x,300+y));ctrl.end(pointer(100+x,300+y),false)
};
swipe(0,-45);
assert.equal(s.hour.stride,1);assert.equal(s.hour.fixed,false);
ctrl.begin(pointer(100,300),tap);ctrl.cancel(pointer());ctrl.end(pointer(100,300));
assert.equal(s.hour.fixed,false);
ctrl.begin(pointer(100,300),tap);ctrl.end(pointer(100,300));
assert.equal(s.hour.fixed,true);
swipe(0,-45);assert.equal(s.hour.tall,true);
ctrl.open('palace');key('Digit3');assert.equal(ctrl.effects.blockedDrawer,2);
ctrl.tick(.85);assert.equal(ctrl.effects.blockedDrawer,-1);
s.hour=readHour({...ending,gaze:1,level:0,awakened:false});ctrl.open('iris');
swipe(84,0);swipe(0,-45);
assert.equal(s.hour.level,1);assert.equal(s.hour.gaze,3);
ctrl.begin(pointer(100,300));
for(let i=0;i<22;i++)ctrl.tick(.15);
assert.equal(s.hour.awakened,false,'Must release the image for it to settle');
ctrl.end(pointer(100,300));
for(let i=0;i<22;i++)ctrl.tick(.15);
assert.equal(s.hour.awakened,true);
console.log('Flight paths verified: 72 boards, 101 paths, both endings, undo, hints and gestures.');
