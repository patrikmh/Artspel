import assert from 'node:assert/strict';
import {story,goal,hang,unhang,hasStudy,signed} from '../src/story.js';

globalThis.document={createElement(){
 const ctx={createRadialGradient(){return {addColorStop(){}}},fillRect(){}};
 return {getContext(){return ctx}};
}};
const {identify,brushExample}=await import('../src/paint.js');
for (const [w,h] of [[390,844],[844,390],[1363,936]]){
 globalThis.innerWidth=w;globalThis.innerHeight=h;
 const line=(x,y,u,v,col='#ffcb41')=>[[x,y,10,col],[u,v,10,col]];
 const loop=[line(.5,.2,.3,.6),line(.3,.6,.7,.6),line(.7,.6,.5,.2)];
 const circle=Array.from({length:42},(_,i)=>[.5+.23*Math.cos(i/41*6.28),.5+.23*Math.sin(i/41*6.28),9,'#ffcb41']);
 assert.equal(identify([circle],'light').kind,'sun');
 assert.equal(identify(loop,'light').kind,'sun');
 assert.ok(identify(loop.slice(0,2),'light').error);
 assert.ok(identify([line(.3,.1,.4,.7)],'wind').error);
 assert.ok(identify([line(.1,.4,.9,.4,'#356fcd')],'wind').error);
 assert.equal(identify(brushExample('wind',w,h),'wind').kind,'wind');
 assert.equal(identify([line(.3,.1,.3,.8)],'free').kind,'cypress');
 assert.ok(identify([line(.3,.1,.5,.8)],'star').error);
 assert.ok(identify([line(.5,.3,.5,.7),line(.35,.5,.65,.5,'#fff1ac')],'star').error);
 assert.equal(identify(brushExample('star',w,h),'star').kind,'sun');
 assert.ok(identify([line(.5,.1,.76,.53),line(.76,.53,.5,.1)],'light').error);
 const [wave,gold,pearl]=brushExample('pond',w,h);
 assert.ok(identify([gold,pearl,wave],'pond').error);
 assert.ok(identify([wave,gold,gold],'pond').error);
 assert.ok(identify([wave,gold,pearl.map(p=>[p[0],p[1],9,'#ffcb41'])],'pond').error);
 assert.equal(identify([wave,pearl.toReversed(),gold],'pond').kind,'ink');
}
for (const visitEarly of [false,true]){
 const s={world:0,art:[]}, played=[];
 let page=-1,ended=false,cmd;
 const act=story({s,lines(lines,then){assert.ok(lines.length);then?.()},paint(tag){cmd=tag;played.push(tag)},enter(){s.world=1-s.world},book(n){page=n},ending(){ended=true},save(){},change(){}});
 const paint=(id,t)=>{cmd=null;act(id);assert.equal(cmd,t);hang(s,{tag:t})};
 assert.equal(goal(s),'gate');act('gate');act('light');assert(!cmd);
 assert.equal(goal(s),'vincent');act('vincent');
 if(visitEarly){act('boy');act('pond');assert(!ended);assert(!cmd);paint('wind','wind')}
 paint('light','light');act('woman');if(!s.wind)paint('wind','wind');
 assert.equal(goal(s),'boy');paint('boy','star');assert.equal(goal(s),'vincent');
 act('vincent');assert.equal(page,2);act('pond');assert(!ended);assert.equal(goal(s),'book');
 if(visitEarly)paint('bridge','bridge');
 s.linked=true;
 if(!visitEarly){
  assert.equal(goal(s),'bridge');cmd=null;act('pond');assert.ok(!ended&&!cmd);
  paint('bridge','bridge')
 }
 assert.equal(goal(s),'pond');
 act('pond');assert.equal(cmd,'pond');assert.ok(!ended&&!s.finished);
 hang(s,{tag:'pond'});act('pond');assert.ok(ended&&s.finished);
 unhang(s);assert.ok(s.linked&&s.returned&&!s.finished);
 assert.equal(goal(s),'pond');
 act('gate');assert.equal(s.world,0);assert.equal(played.length,5);
}
console.log('Paint rules passed at three viewport sizes. Both story orders reached the ending.');

// A walk around the outer valley is optional and cannot skip a painting lesson.
for(const order of [['crows','orbit','quay','almond'],['almond','quay','orbit','crows']]){
 const s={world:1,art:[]};let pages,cmd;
 const act=story({s,lines:lines=>pages=lines,save(){},paint:t=>cmd=t});
 act(order[0]);assert.ok(!cmd&&!s[order[0]]);
 Object.assign(s,{vincent:true,linked:true,finished:true,returned:true});
 order.forEach((key,i)=>{
   cmd=null;act(key);assert.equal(cmd,key);assert.ok(!hasStudy(s,key));
   hang(s,{tag:key});
   assert.equal(!!s.afterglow,i===3);
   assert.equal(signed(key,s).length,i===3?2:1);
   cmd=null;act(key);assert.equal(pages.length,1);assert.ok(!cmd);
   assert.ok(s.finished&&s.linked&&s.returned);
 });
 const restored=JSON.parse(JSON.stringify(s));
 unhang(restored);assert.ok(!restored.afterglow&&!hasStudy(restored,order[3]));
 assert.ok(restored.finished&&restored.linked&&restored.returned);
 assert.ok(order.slice(0,3).every(k=>hasStudy(restored,k)));
}
const legacy={world:1,art:[],crows:true,vincent:true};
let opened;
story({s:legacy,paint:t=>opened=t})('crows');
assert.equal(opened,'crows');hang(legacy,{tag:'crows'});unhang(legacy);
assert.equal(legacy.crows,true);
console.log('Optional studies, prior discoveries, ending, save recovery and undo passed.');

// In older saves a walk to the bridge alone set bridge=true. Both pages
// must follow the signed work, including when it is removed again.
const {initBook}=await import('../src/journal.js');
const state={world:1,art:[],bridge:true,vincent:true,boy:true,wind:true,
 light:true,woman:true,star:true,linked:true,returned:true};
const label={},canvas={getContext:()=>({}),getBoundingClientRect:()=>({width:0,height:0})};
const host={parentElement:{classList:{toggle(){}}},querySelectorAll:()=>[],
 querySelector:key=>key==='canvas'?canvas:key==='label'?label:key.startsWith('#jb-')?{}:null};
Object.assign(document,{head:{append(){}},querySelectorAll:()=>[],getElementById:id=>id==='folio'?host:{}});
globalThis.ResizeObserver=class{observe(){} disconnect(){}};
const show=initBook({state,step:()=>goal(state)});
function checkBridge(painted){
 assert.equal(goal(state),painted?'pond':'bridge');
 show(0);
 assert.equal(host.innerHTML.includes('En båt med en liten lykta'),painted);
 show(2);
 assert.match(label.textContent,painted?/kvarndammen/:/stenbron/);
}
checkBridge(false);
hang(state,{tag:'bridge'});checkBridge(true);
unhang(state);checkBridge(false);
