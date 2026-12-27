import assert from 'node:assert/strict';
import {story,goal} from '../src/story.js';

globalThis.document={createElement(){
 const ctx={createRadialGradient(){return {addColorStop(){}}},fillRect(){}};
 return {getContext(){return ctx}};
}};
const {identify}=await import('../src/paint.js');
for (const [w,h] of [[390,844],[844,390],[1363,936]]){
 globalThis.innerWidth=w;globalThis.innerHeight=h;
 const line=(x,y,u,v,col='#ffcb41')=>[[x,y,10,col],[u,v,10,col]];
 const loop=[line(.5,.2,.3,.6),line(.3,.6,.7,.6),line(.7,.6,.5,.2)];
 const circle=Array.from({length:42},(_,i)=>[.5+.23*Math.cos(i/41*6.28),.5+.23*Math.sin(i/41*6.28),9,'#ffcb41']);
 assert.equal(identify([circle],'light').kind,'sun');
 assert.equal(identify(loop,'light').kind,'sun');
 assert.ok(identify(loop.slice(0,2),'light').error);
 assert.ok(identify([line(.3,.1,.4,.7)],'wind').error);
 assert.equal(identify([line(.1,.4,.9,.4,'#356fcd')],'wind').kind,'wind');
 assert.equal(identify([line(.3,.1,.3,.8)],'free').kind,'cypress');
 assert.ok(identify([line(.3,.1,.5,.8)],'star').error);
 assert.equal(identify([line(.5,.3,.5,.7),line(.35,.5,.65,.5,'#fff1ac')],'star').kind,'sun');
}
for (const visitEarly of [false,true]){
 const s={world:0}, played=[];
 let page=-1,ended=false,cmd;
 const act=story({s,lines(lines,then){assert.ok(lines.length);then?.()},paint(tag){cmd=tag;played.push(tag)},enter(){s.world=1-s.world},book(n){page=n},ending(){ended=true},save(){},change(){}});
 const paint=(id,t)=>{cmd=null;act(id);assert.equal(cmd,t);s[t]=true};
 assert.equal(goal(s),'gate');act('gate');act('light');assert(!cmd);
 assert.equal(goal(s),'vincent');act('vincent');
 if(visitEarly){act('boy');act('pond');assert(!ended);assert(!cmd);paint('wind','wind')}
 paint('light','light');act('woman');if(!s.wind)paint('wind','wind');
 assert.equal(goal(s),'boy');paint('boy','star');assert.equal(goal(s),'vincent');
 act('vincent');assert.equal(page,2);act('pond');assert(!ended);assert.equal(goal(s),'book');
 s.linked=true;assert.equal(goal(s),'pond');act('pond');assert.ok(ended&&s.finished);
 act('gate');assert.equal(s.world,0);assert.equal(played.length,3);
}
console.log('Paint rules passed at three viewport sizes. Both story orders reached the ending.');

// A walk around the outer valley is optional and cannot skip a painting lesson.
for(const order of [['crows','orbit','quay','almond'],['almond','quay','orbit','crows']]){
 const s={world:1};let pages;
 const act=story({s,lines:lines=>pages=lines,save(){}});
 order.forEach((key,i)=>{
   act(key);assert.equal(!!s.afterglow,i===3);
   assert.equal(pages.length,i===3?2:1);
   act(key);assert.equal(pages.length,1);assert.equal(goal(s),'vincent');
 });
}
