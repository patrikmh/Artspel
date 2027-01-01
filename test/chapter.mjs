import assert from 'node:assert/strict';
import {story,goal,hang,unhang,hasStudy,signed,nightStep,hint} from '../src/story.js';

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
// Test both branch orders, early visits, reloads at every step and the
// interruption window between signing the last work and closing dialogue.
for(const westFirst of [true,false]){
 const s={world:0,art:[]},played=[],walked=[];
 const said=[];let page=-1,ended=false,cmd,after;
 const act=story({s,lines(lines,then){
  assert.ok(lines.length&&lines.every(l=>l[1]));
  after=then;said.push(...lines.map(l=>l[1]))
 },memory(id,then){walked.push(id);then()},paint(tag){cmd=tag;played.push(tag)},enter(){s.world=1-s.world},book(n){page=n},ending(){ended=true},save(){},change(){}});
 const visit=id=>{after=cmd=null;act(id);after?.()};
 const paint=(id,t=id)=>{
  visit(id);assert.equal(cmd,t);
  hang(s,{tag:t,vision:westFirst?'flower':'water'});
  assert.equal(goal(s),goal(JSON.parse(JSON.stringify(s))));
  assert.ok(!ended)
 };
 assert.equal(goal(s),'gate');visit('gate');visit('light');assert(!cmd);
 assert.equal(goal(s),'vincent');act('vincent');
 assert.ok(!s.vincent&&after);after();assert.equal(goal(s),'light');
 for(const id of ['boy','pond','woman','well','bridge','quay','mill','crows','letter','orbit','grove','almond']){
  visit(id);assert.ok(!ended&&!cmd,id)
 }
 assert.ok(!s.woman);
 paint('light');assert.equal(goal(s),'vincent');visit('vincent');assert.ok(s.confide);assert.deepEqual(walked,['coal']);
 visit('woman');assert.equal(goal(s),'boy');visit('boy');assert.ok(s.boy&&said.some(l=>/elephant/.test(l)));
 const east=['bridge','quay'],west=['wind','crows'];
 for(const key of westFirst?west:east)paint(key);
 visit('mill');assert.ok(!cmd);
 for(const key of westFirst?east:west)paint(key);
 // The wind has to be woken in three places before the mill will listen.
 assert.equal(goal(s),'gust');visit('mill');assert.ok(!cmd);s.gust=2;assert.equal(goal(s),'gust');s.gust=3;
 assert.equal(goal(s),'mill');paint('mill');paint('woman','well');
 assert.equal(goal(s),'vincent');visit('almond');assert.ok(!cmd);visit('vincent');assert.deepEqual(walked,['coal','chairs']);
 for(const key of westFirst?['grove','almond']:['almond','grove'])paint(key);
 visit('boy');assert.ok(!cmd);paint('letter');visit('orbit');assert.ok(!cmd);assert.equal(goal(s),'vincent');visit('vincent');assert.ok(s.theo);paint('orbit');
 visit('boy');assert.ok(!cmd);assert.equal(goal(s),'orbit');paint('orbit','chart');
 assert.equal(goal(s),'boy');paint('boy','star');assert.equal(goal(s),'vincent');
 visit('vincent');assert.equal(page,2);visit('pond');assert.ok(!ended&&!cmd);assert.equal(goal(s),'book');
 s.linked=true;
 assert.equal(goal(s),'pond');paint('pond');
 assert.equal(goal(s),'boy');visit('boy');assert.ok(s.stone&&!cmd);assert.deepEqual(walked,['coal','chairs','sky']);
 assert.equal(goal(s),'boy');paint('boy','dawn');
 assert.equal(goal(s),'boy');assert.ok(!s.finished);
 visit('boy');assert.ok(ended&&s.finished);
 visit('vincent');assert.ok(s.epilogue&&said.some(l=>/only sign them Vincent/.test(l)));
 for(const id of ['ear','window','birth','venus'])visit(id);
 assert.equal(Object.keys(s.finds).length,4);
 assert.equal(goal(s),'gate');unhang(s);
 assert.ok(s.linked&&s.returned&&!s.finished&&!s.dawn);
 assert.equal(goal(s),'boy');unhang(s);
 assert.equal(goal(s),'pond');unhang(s);
 assert.equal(goal(s),'boy');assert.ok(!s.linked&&!s.returned);
 visit('gate');assert.equal(s.world,0);assert.equal(played.length,15)
}
console.log('Both routes, four keepsakes, handover, 15 signed works and both endings passed.');

// Finished legacy saves can still paint missing works without reopening the ending.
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
   cmd=null;act(key);
   if(key==='orbit')assert.equal(cmd,'chart');
   else{assert.equal(pages.length,1);assert.ok(!cmd)}
   assert.ok(s.finished&&s.linked&&s.returned);
 });
 const restored=JSON.parse(JSON.stringify(s));
 unhang(restored);assert.ok(!restored.afterglow&&!hasStudy(restored,order[3]));
 assert.ok(restored.finished&&restored.linked&&restored.returned);
 assert.ok(order.slice(0,3).every(k=>hasStudy(restored,k)));
}
const legacy={world:1,art:[],crows:true,vincent:true,wind:true};
let opened;
story({s:legacy,paint:t=>opened=t})('crows');
assert.equal(opened,'crows');hang(legacy,{tag:'crows'});unhang(legacy);
assert.equal(legacy.crows,true);
console.log('Optional studies, prior discoveries, ending, save recovery and undo passed.');

// In older saves a walk to the bridge alone set bridge=true. Both pages
// must follow the signed work, including when it is removed again.
const {initBook}=await import('../src/journal.js');
const state={world:1,art:['quay','crows','mill','well','grove','almond','letter','orbit','chart'].map(tag=>({tag})),
 bridge:true,vincent:true,boy:true,wind:true,confide:true,doubt:true,theo:true,stone:true,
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
 assert.equal(host.innerHTML.includes('it hardened into stone'),painted);
 show(2);
 assert.match(label.textContent,painted?/mill pond/:/stone bridge/);
}
checkBridge(false);
hang(state,{tag:'bridge'});checkBridge(true);
unhang(state);checkBridge(false);

// A victory in an earlier edition must allow the new shared painting,
// even if the player leaves immediately after signing it.
const former={world:1,finished:true,vincent:true,boy:true,wind:true,woman:true,light:true,linked:true,star:true,returned:true,
 art:['bridge','quay','crows','mill','well','grove','almond','letter','orbit','pond'].map(tag=>({tag}))};
let offered,finish=0;
function talk(save,where){
 story({s:save,save(){},paint:key=>offered=key,lines:(_,then)=>then?.(),ending:()=>finish++})(where)
}
assert.equal(goal(former),'orbit');talk(former,'boy');assert.equal(offered,undefined);
talk(former,'orbit');assert.equal(offered,'chart');hang(former,{tag:'chart'});
assert.equal(goal(former),'boy');talk(former,'boy');assert.equal(offered,'dawn');
hang(former,{tag:'dawn',vision:'water'});assert.equal(former.finished,false);
const reloaded=JSON.parse(JSON.stringify(former));
assert.equal(nightStep(reloaded).key,'farewell');
assert.match(hint(reloaded),/signed/);
showAfterReload(reloaded,/signed/);
talk(reloaded,'boy');talk(reloaded,'boy');assert.equal(finish,1);
showAfterReload(reloaded,/own hand/);
// A night finished in an earlier edition still leads back to Vincent, once.
delete reloaded.boy;const way=[];
for(let i=0;i<9&&goal(reloaded)!=='gate';i++){way.push(goal(reloaded));talk(reloaded,goal(reloaded))}
assert.deepEqual(way,['vincent','boy','vincent','vincent','boy']);talk(reloaded,'vincent');
assert.ok(reloaded.epilogue&&reloaded.stone&&finish===1);
assert.ok(reloaded.finished);assert.equal(goal(reloaded),'gate');
unhang(reloaded);assert.ok(reloaded.finished);assert.equal(goal(reloaded),'boy');
assert.equal(nightStep(reloaded).key,'dawn');
function showAfterReload(state,expected){
 const open=initBook({state,step:()=>hint(state)});
 open(2);
 assert.match(label.textContent,expected);
}
