import {crank,rotated,hintPath,sockets,aligned} from '../src/cords.js';
import {crankAt,crankPoint} from '../src/ford.js';
import {nextActivity} from '../src/winterWatch.js';
import {sleighPose} from '../src/sleighRide.js';
import assert from 'node:assert/strict';
import * as T from 'three';
import {makeWinter} from '../src/winter.js';
import {makeRoute} from '../src/path.js';
import {goal,near,here} from '../src/story.js';
import {winterSites,firstSnow,readWinter,notch,onIce,meet,lift} from '../src/december.js';
import {winterCamera,winterWalk,iceTarget} from '../src/winterWalk.js';
import {winterMap,winterNotes} from '../src/decemberBook.js';
import {dawn,night,names,ready,passTime,nextMorning,nextBell,slot,loadCart,
  strike,setField,breadTime,delivered,testimony} from '../src/winterDay.js';
import {itinerary} from '../src/villageWalks.js';
import {status,followCamera} from '../src/winterWatch.js';
import {throwStock,glide,throwCamera} from '../src/iceStock.js';
import {icePosts} from '../src/villageSigns.js';

const noop=()=>{},gradient=()=>({addColorStop:noop});
let overlay;
globalThis.document={body:{appendChild(node){overlay=node}},createElement(){
 const canvas={style:{},append:noop};
 const ctx=new Proxy({canvas,createLinearGradient:gradient,createRadialGradient:gradient,
   measureText:()=>({width:33}),createPattern:()=>({setTransform:noop})},{get:(v,k)=>v[k]??noop});
 canvas.getContext=()=>ctx;return canvas
}};
const scene=new T.Scene(),stage=makeWinter(scene,new T.Texture({width:1280,height:911}));
const s={x:firstSnow[0],z:firstSnow[1],world:3,discoveries:{},winter:readWinter()};
const spots=Object.entries(here(s)),map=winterMap(s);
assert.equal(spots.length,14);
const starts=spots.map(([id,p])=>{
 assert.ok(map.includes('data-id="'+id+'"'),id);
 const dest=makeRoute(3,stage.colliders,s,p).at(-1);
 assert.ok(dest,id);
 assert.equal(near({...s,...dest}),id);
 return [id,dest];
});
// A path around the inn can cut a corner between two unoccupied cells.
// Inspect the whole autopilot segment with the player's actual width.
let count=0;
for(const [from,spot] of starts)for(const [id,p] of spots){
 if(from===id)continue;
 const cursor={...spot,world:3};
 const route=makeRoute(3,stage.colliders,cursor,p);
 assert.ok(route.length,from+' to '+id);
 for(const step of route){
   const {x,z}=cursor,n=Math.ceil(Math.hypot(step.x-x,step.z-z)/.1);
   for(let j=1;j<=n;j++){
     cursor.x=x+(step.x-x)*j/n;cursor.z=z+(step.z-z)*j/n;
     assert.ok(!stage.colliders.some(b=>Math.abs(b.x-cursor.x)<.32+b.w/2&&Math.abs(b.z-cursor.z)<.32+b.d/2),from+' to '+id);
   }
 }
 assert.equal(near(cursor),id,from+' to '+id);
 count++;
}
const cam=new T.PerspectiveCamera(55,1,.05,580);
for(const aspect of [.44,.56,1,16/9,2.18]){
 cam.fov=aspect<.9?68:aspect>2?57:55;cam.aspect=aspect;cam.updateProjectionMatrix();
 for(const id of Object.keys(winterSites).filter(id=>id!=='gate'&&id!=='moment').concat('skate')){
   assert.ok(winterCamera(cam,id,stage.height));
   assert.ok(cam.matrixWorld.elements.every(Number.isFinite));
 }
 for(let i=1;i<=8;i++){
   const pin=new T.Vector3(...notch(i)).project(cam);
   assert.ok(Math.abs(pin.x)<.98&&Math.abs(pin.y)<.94,'skate '+aspect);
 }
 winterCamera(cam,'wheel',stage.height);
 for(let i=0;i<3;i++){
   const pin=new T.Vector3(23.87,i===1?4.19:3.54,4.61+i*1.51).project(cam);
   assert.ok(Math.abs(pin.x)<.98&&Math.abs(pin.y)<.94,'ice '+aspect);
   assert.equal(iceTarget(cam,pin.x,pin.y,0),i);
   assert.equal(iceTarget(cam,pin.x,pin.y,1<<i),-1);
 }
 winterCamera(cam,'ford',stage.height);
 for(let i=0;i<3;i++){
   const pin=new T.Vector3(...crankPoint(i,stage.height)).project(cam);
   assert.ok(Math.abs(pin.x)<.92&&Math.abs(pin.y)<.79);
   assert.equal(crankAt(cam,pin.x,pin.y,stage.height),i);
 }
 throwCamera(cam,stage.height);
 for(const [x,z] of [[5,-26.85],[.25,-22.85],[9.75,-22.85],...Object.values(icePosts)]){
   const pin=new T.Vector3(x,stage.height(x,z),z).project(cam);
   assert.ok(Math.abs(pin.x)<.94&&Math.abs(pin.y)<.94,'isstock '+aspect);
 }
}

// Playing from the keyboard, both targets must be reachable on the .25 m
// grid. A missed throw should never select a bank on the player's behalf.
assert.equal(throwStock(0,0).landing,undefined);
assert.equal(throwStock(0,500).d,6.65);
for(const side of ['gold','blue']){
 const sign=side==='gold'?-1:1;
 const direct=throwStock(sign*2.5,4);
 assert.ok(direct.blocked);
 assert.equal(direct.landing,undefined);
 assert.ok(glide(direct.duration+1,direct)[1]<icePosts[side][1]-1);
 assert.equal(throwStock(sign*4.75,2).landing,undefined);
 const shot=throwStock(sign*4.75,4);
 assert.ok(shot.bank);
 const [x,z]=glide(shot.impact,shot);
 assert.ok(Math.abs(x-5-sign*3.625)<1e-6);
 for(const dt of [-.01,.01]){
   const [u,v]=glide(shot.impact+dt,shot);
   assert.ok((u-x)*sign<0&&(v-z)*dt>0);
 }
 assert.equal(shot.landing,side);
 assert.deepEqual(glide(-1,shot),[5,-26.85]);
 assert.deepEqual(glide(shot.duration+1,shot),icePosts[side]);
 const half=glide(shot.duration/2,shot);
 assert.ok(Math.abs(Math.hypot(half[0]-5,half[1]+26.85)-.75*shot.d)<1e-6);
}
const actor=(w,id)=>stage.peopleAt(w).find(a=>a.id===id);
const apart=(w,a,b)=>Math.hypot(actor(w,a).x-actor(w,b).x,actor(w,a).z-actor(w,b).z);
function visible(w,name){
 stage.tick(4,{...s,winter:w},cam);
 return scene.getObjectByName(name).visible;
}
function thaw(w){
 assert.equal(lift(w),false);
 assert.deepEqual([2,1,0].map(i=>strike(w,i)),['break','break','free']);
 assert.ok(lift(w));assert.equal(w.groundAt,w.minute);
 assert.equal(lift(w),false);
}
// The crossed ropes have 64 configurations. Even a detour must be reversible.
for(let mask=0;mask<64;mask++){
 const d=[mask%4,(mask>>2)%4,mask>>4];
 assert.ok(aligned(hintPath(d).reduce(rotated,d)));
}
const solution=hintPath([0,0,0]);
assert.equal(solution.length,6);
assert.equal(new Set(solution).size,3);
const loose=readWinter();
crank(loose,2);crank(loose,0);crank(loose,'undo');
assert.deepEqual(loose.dials,[0,1,1]);
assert.deepEqual(readWinter(JSON.parse(JSON.stringify(loose))),loose);
crank(loose,'reset');assert.deepEqual(loose.dials,[0,0,0]);
const launch=(time,flag=true)=>{
 const w=readWinter({met:true,mill:true,groundAt:452,loads:['wood','lime'],field:'blue',flag});
 passTime(w,time);
 for(const i of solution)assert.ok(crank(w,i));
 assert.deepEqual(w.dials,sockets);assert.equal(w.repairedAt,time);
 assert.equal(crank(w,1),false);
 return w;
};
for(const m of [600,840]){
 const pose=sleighPose(m+23);
 assert.ok(pose.away&&pose.walk>0&&pose.z>-21);
 assert.ok(!sleighPose(m+102).away);
 assert.equal(nextActivity({minute:m},'coach'),m+9);
}
const fish=launch(569.5);
passTime(fish,570);assert.equal(fish.catchAt,570);
assert.equal(actor(fish,'fisher').parcel,'fish');
passTime(fish,639);assert.ok(apart(fish,'hunter','fisher')<1.6);
assert.ok(!fish.hunt&&fish.flag);
passTime(fish,640);assert.ok(fish.hunt);assert.equal(actor(fish,'hunter').parcel,'fish');
assert.equal(actor(fish,'fisher').parcel,undefined);
passTime(fish,680);assert.ok(!fish.flag);assert.equal(actor(fish,'hunter').site,'post');
passTime(fish,780);assert.equal(fish.loaf,'supper');assert.ok(apart(fish,'widow','baker')<2.1);
passTime(fish,880);assert.equal(actor(fish,'widow').site,'sill');
passTime(fish,990);assert.ok(fish.pair&&fish.hunt);
assert.ok(visible(fish,'Floats in the current'));assert.ok(visible(fish,'Margriet’s holly'));
const missedCatch=launch(570,false);
passTime(missedCatch,880);assert.equal(missedCatch.catchAt,null);
passTime(missedCatch,990);assert.ok(!missedCatch.pair&&!missedCatch.hunt);
assert.ok(apart(missedCatch,'weaver','fisher')>8);
passTime(missedCatch,995);assert.ok(missedCatch.hunt);
assert.equal(actor(missedCatch,'hunter').parcel,'fish');
assert.ok(apart(missedCatch,'hunter','fisher')<2.1);
assert.match(winterNotes({winter:missedCatch}),/alone at the blue/);
const tooLate=launch(915,false);
passTime(tooLate,1030);assert.ok(tooLate.pair&&!tooLate.hunt);
const resetNet=readWinter(nextMorning(fish));
assert.deepEqual(resetNet.dials,[0,0,0]);assert.equal(resetNet.catchAt,null);
assert.ok(!visible(resetNet,'Margriet’s holly'));
for(const [time,flag] of [[532,true],[570,false],[601,true],[914.99,false],[915,false]]){
 const leap=launch(time,flag),step=readWinter(leap),log=[];
 for(let m=Math.floor(time)+1;m<=night;m++)log.push(...passTime(step,m));
 assert.deepEqual(passTime(leap,night),log);
 assert.deepEqual(leap,step);
 assert.deepEqual(readWinter(step),step);
}
const ice=readWinter();
assert.equal(strike(ice,3),'empty');
assert.equal(strike(ice,2),'break');
assert.equal(strike(ice,2),'empty');
assert.equal(strike(ice,0),'slip');
assert.equal(ice.cracks,0);assert.equal(ice.tries,1);
thaw(ice);
assert.equal(strike(ice,2),'empty');

// Waiting several hours in one go must visit all the same handoffs as
// advancing in single minutes. Neither time nor the first load can rewind.
const early=readWinter({met:true});
assert.equal(early.minute,dawn);assert.equal(nextBell(early),540);
assert.equal(loadCart(early,'flour'),false);
assert.ok(loadCart(early,'lime'));assert.ok(loadCart(early,'wood'));
assert.ok(visible(early,'Split wood'));assert.equal(delivered(early,'wood'),-1);
passTime(early,600);assert.equal(slot(early),1);assert.equal(delivered(early,'wood'),0);
assert.ok(!visible(early,'Wood by the fire'));assert.ok(visible(early,'Ved på väg'));
const woodOnRoad=readWinter(early);passTime(woodOnRoad,645);
assert.ok(visible(woodOnRoad,'Wood by the fire'));assert.ok(!visible(woodOnRoad,'Ved på väg'));
assert.ok(loadCart(early,'lime'));assert.deepEqual(early.loads,['wood','lime']);
passTime(early,630);thaw(early);
assert.equal(breadTime(early),780);
assert.ok(visible(early,'The lime branch'));
const later=readWinter(early),report=[];
for(let minute=631;minute<=night;minute++)report.push(...passTime(later,minute));
const endOfDay=readWinter(early);
assert.deepEqual(passTime(endOfDay,9999),report);
assert.deepEqual(endOfDay,later);assert.equal(endOfDay.minute,night);
assert.equal(loadCart(endOfDay,'wood'),false);assert.equal(slot(endOfDay),-1);
for(const minute of [NaN,Infinity,-5,630,631]){
 assert.deepEqual(passTime(endOfDay,minute),[]);
 assert.deepEqual(endOfDay,later);
}
// Arriving one minute late costs the first delivery, not the whole day.
const missed=readWinter({loads:['wood','']});
passTime(missed,631);thaw(missed);assert.equal(breadTime(missed),Infinity);
passTime(missed,780);assert.equal(missed.loaf,'');
assert.ok(loadCart(missed,'wood'));assert.equal(breadTime(missed),1020);
passTime(missed,1020);assert.equal(missed.loaf,'supper');

// At noon the baker has already chosen a road. Moving the mitten later
// cannot divert a loaf in transit, and one loaf cannot feed both houses.
for(const flag of [false,true]){
 const w=readWinter(early);
 passTime(w,641);assert.ok(actor(w,'miller').walking&&actor(w,'miller').carry);
 passTime(w,660);assert.ok(visible(w,'The flour by the oven'));
 assert.ok(apart(w,'miller','baker')<2);
 passTime(w,719);assert.equal(w.loaf,'');w.flag=flag;
 assert.equal(visible(w,'The red mitten'),flag);
 passTime(w,720);w.flag=!flag;
 passTime(w,779);assert.equal(w.loaf,flag?'hunt':'supper');
 assert.equal(ready(w,'hunt'),false);assert.equal(ready(w,'supper'),false);
 passTime(w,780);
 assert.equal(ready(w,'hunt'),flag);assert.equal(ready(w,'supper'),false);
 if(flag){
   assert.ok(apart(w,'hunter','baker')<2.5);
   assert.ok(meet(w,'hunt'));assert.equal(meet(w,'supper'),false);
 }else assert.equal(actor(w,'baker').site,'table');
}

// The two calls to the frozen pond lock independently. The toy passes
// from one hand to the other, then the couple meet on the other bank.
const river=readWinter({met:true,heard:['daughter','weaver']});
assert.ok(loadCart(river,'lime'));assert.equal(setField(river,'red'),false);
assert.ok(setField(river,throwStock(-4.75,4).landing));
passTime(river,720);assert.ok(setField(river,throwStock(4.75,4).landing));
passTime(river,749);assert.equal(river.played[0],'gold');
assert.ok(actor(river,'carver').carry&&!actor(river,'daughter').carry);
assert.equal(meet(river,'toy'),false);
const clue=testimony(river,'daughter');
passTime(river,750);assert.ok(ready(river,'toy'));
assert.notEqual(testimony(river,'daughter'),clue);
assert.ok(!actor(river,'carver').carry&&actor(river,'daughter').carry);
assert.ok(apart(river,'carver','daughter')<1.6);
passTime(river,960);setField(river,'gold');
passTime(river,989);assert.equal(ready(river,'pair'),false);
passTime(river,990);assert.ok(ready(river,'pair'));
assert.deepEqual(river.played,['gold','blue']);
assert.ok(apart(river,'weaver','fisher')<1.6);
for(const key of ['toy','pair']){
 const w=readWinter(river);
 assert.equal(meet({...w,met:false},key),false);
 assert.ok(meet(w,key));assert.equal(meet(w,key==='toy'?'pair':'toy'),false);
 const restored=readWinter(JSON.parse(JSON.stringify(w)));
 assert.deepEqual(restored,w);
 const morning=readWinter(nextMorning(restored));
 assert.deepEqual(morning.memories,[key]);assert.deepEqual(morning.heard,w.heard);
 assert.equal(morning.day,2);assert.equal(morning.minute,dawn);
 assert.deepEqual(morning.loads,['','']);assert.deepEqual(morning.played,['','']);
 assert.ok(!morning.end&&!morning.toy&&!morning.pair&&!morning.flag);
}
const noTimber=readWinter({field:'gold'});
passTime(noTimber,night);assert.ok(!noTimber.toy&&!noTimber.pair);
const retry=readWinter({met:true,loads:['lime',''],field:'blue'});
passTime(retry,750);assert.ok(!retry.toy&&!retry.pair);
setField(retry,'gold');passTime(retry,990);
assert.ok(retry.toy&&!retry.pair);
assert.ok(apart(retry,'carver','daughter')<1.6);
const legacy=readWinter({day:3,met:true,mill:true,bread:true,end:'supper',track:8});
assert.ok(legacy.figureEight&&legacy.bread&&legacy.mill);
assert.deepEqual(legacy.memories,['supper']);assert.equal(legacy.loaf,'supper');
assert.equal(legacy.minute,breadTime(legacy));

// Follow each villager over the real road mesh and check the same status
// strings, close camera and positions that the observer sees.
assert.equal(Object.keys(names).length,8);
for(const id of Object.keys(names)){
 const plan=itinerary(id,early);
 assert.equal(plan[0].start,dawn);assert.equal(plan.at(-1).end,night);
 for(let i=1;i<plan.length;i++)assert.ok(plan[i].start>=plan[i-1].end,id);
}
let samples=0;
for(const w of [readWinter({repairedAt:450,flag:true,loads:['wood','lime'],field:'blue',mill:true}),readWinter(),readWinter({loads:['lime','wood'],field:'gold',mill:true}),readWinter({loads:['wood','lime'],field:'blue',mill:true,flag:true})]){
 const memory={},moved=new Set();
 for(let minute=dawn;minute<=night;minute+=3){
   passTime(w,minute);
   const group=stage.peopleAt(w);
   assert.equal(group.length,8);
   for(const [i,a] of group.entries())for(const b of group.slice(i+1)){
     if(!a.walking&&!b.walking)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.52,a.id+' and '+b.id+' overlap at '+minute);
   }
   for(const a of group){
     assert.ok([a.x,a.z,a.yaw].every(Number.isFinite));
     assert.ok(!stage.colliders.some(b=>Math.abs(a.x-b.x)<.32+b.w/2&&Math.abs(a.z-b.z)<.32+b.d/2),a.id+' at '+minute);
     if(a.walking)moved.add(a.id);
     assert.doesNotMatch(status(a),/undefined/);
     if(minute%30===0){
       followCamera(cam,stage,a,memory[a.id]??={},.04);
       assert.ok(cam.matrixWorld.elements.every(Number.isFinite));
     }
     samples++;
   }
 }
 assert.equal(moved.size,8);
}
let choices,mode,saved;
const walk=winterWalk({s,cam,near,restore:noop,note:noop,back:()=>mode='play',show:m=>mode=m,
 panel:(a,b,c)=>choices=c,lines:()=>mode='dialogue',sound:{rustle:noop,crack:noop,portal:noop,toll:noop},
 teleport:(x,z)=>Object.assign(s,{x,z}),save:()=>saved=JSON.stringify(s.winter)});
const visit=id=>{walk.interact(id);stage.tick(4,s,cam)};
function skateEight(){
 visit('moment');
 for(let i=1;i<=8;i++){
   [s.x,,s.z]=notch(i);assert.ok(onIce(s.x,s.z));
   walk.move();assert.equal(s.winter.track,i);
 }
 assert.equal(s.winter.skating,false);
}
assert.equal(readWinter(null,true).track,8);
assert.equal(goal(s),'pieter');
visit('pieter');
assert.equal(goal(s),'moment');
const initial=s.winter;
s.winter=readWinter({met:true});
visit('ford');assert.equal(mode,'frost');
walk.key({code:'Digit1'});walk.key({code:'KeyU'});assert.deepEqual(s.winter.dials,[0,0,0]);
walk.key({code:'KeyH'});walk.key({code:'KeyH'});walk.key({code:'KeyH'});
for(const i of solution)walk.key({code:'Digit'+(i+1)});
walk.key({code:'Escape'});assert.equal(mode,'play');
assert.equal(readWinter(JSON.parse(saved)).repairedAt,dawn);
s.winter=initial;
skateEight();
assert.match(winterNotes(s),/crossed/);
visit('moment');walk.stopSkating();
assert.equal(readWinter(JSON.parse(saved)).track,8);
visit('child');assert.equal(goal(s),'hearth');
visit('hearth');assert.equal(goal(s),'child');
visit('child');assert.equal(goal(s),'pieter');
visit('pieter');choices[0][1]();
assert.equal(s.winter.end,'child');
assert.ok(s.discoveries[3]&&winterNotes(s).includes('feather'));
assert.equal(goal(s),'gate');
visit('church');choices[0][1]();
assert.equal(s.winter.day,2);assert.ok(!s.winter.coal&&!s.discoveries[3]);
assert.deepEqual(s.winter.memories,['child']);
visit('pieter');visit('supper');assert.equal(goal(s),'wheel');
visit('sluice');assert.equal(s.winter.mill,false);
visit('wheel');assert.equal(mode,'frost');assert.equal(overlay.hidden,false);
walk.key({code:'Digit1'});assert.equal(s.winter.tries,1);assert.equal(s.winter.cracks,0);
walk.key({code:'Digit3'});walk.key({code:'Digit3'});walk.key({code:'Escape'});
s.winter=readWinter(JSON.parse(saved));
assert.equal(s.winter.cracks,4);
visit('wheel');walk.key({code:'Numpad2'});walk.key({code:'Digit1'});
assert.equal(overlay.hidden,true);assert.equal(goal(s),'sluice');
visit('sluice');assert.equal(goal(s),'horse');
visit('supper');assert.ok(!s.winter.bread);
visit('horse');choices[0][1]();assert.equal(s.winter.loads[0],'wood');
passTime(s.winter,779);visit('supper');assert.ok(!s.winter.bread);
passTime(s.winter,780);assert.equal(goal(s),'supper');
visit('supper');assert.ok(s.winter.bread);
visit('hearth');visit('child');assert.ok(!s.winter.coal);
skateEight();visit('child');visit('pieter');
assert.equal(choices.length,3);choices[1][1]();
assert.equal(s.winter.end,'supper');assert.equal(meet(s.winter,'child'),false);
assert.deepEqual(s.winter.memories,['child','supper']);
assert.deepEqual(readWinter(JSON.parse(saved)),s.winter);
assert.match(winterNotes(s),/bread/);
const frozen=structuredClone(s.winter);
visit('horse');visit('moment');visit('hunters');
passTime(s.winter,night);assert.equal(loadCart(s.winter,'wood'),false);assert.equal(setField(s.winter,'blue'),false);
assert.deepEqual(s.winter,frozen);
visit('church');choices[0][1]();
visit('pieter');visit('horse');choices[0][1]();thaw(s.winter);
visit('hunters');choices[0][1]();assert.ok(s.winter.flag);
passTime(s.winter,720);visit('hunters');assert.ok(s.winter.flag);
passTime(s.winter,780);visit('supper');assert.ok(!s.winter.bread);
visit('pieter');choices[0][1]();assert.equal(s.winter.end,'hunt');
assert.equal(actor(s.winter,'hunter').parcel,'bread');
assert.equal(actor(river,'weaver').parcel,'scarf');
const combined=readWinter({met:true,mill:true,loads:['lime','wood'],field:'blue',flag:true});
const news=passTime(combined,1020);
assert.ok(combined.pair&&combined.hunt);
assert.match(news.at(-2),/Anneke/);assert.match(news.at(-1),/Joos/);
assert.ok(visible(combined,'Winter people · hunter'));
assert.match(winterNotes({winter:combined}),/the blue pennant/);
assert.deepEqual(readWinter(JSON.parse(saved)),s.winter);
stage.tick(6,s,cam);
scene.traverse(o=>{
 const attr=o.geometry?.attributes.position;
 if(attr)assert.ok(attr.array.every(Number.isFinite),o.name);
});
console.log(count+' winter routes, '+samples+' schedule samples, map, skating, thaw, ice stock, five window shapes, five encounters, save and replay verified.');
