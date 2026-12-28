import assert from 'node:assert/strict';
import {puzzle} from '../src/grove.js';
import {story,hang,unhang,hasStudy,signed,goal} from '../src/story.js';
const {check,example}=puzzle;
const green=example(),gold=[0,1].map(side=>[[.376,.22],[.424,.34],[.467,.50],[.44,.65],[.412,.78]].map(([x,y])=>[side?1-x:x,y,0]));
for(const [pair,outcome] of [[green,'faces'],[gold,'cup']]){
 const [a,b]=pair;
 assert.equal(check(pair).vision,outcome);
 assert.equal(check([b.toReversed(),a]).vision,outcome);
 assert.equal(check(pair.flatMap(l=>[l.slice(0,3),l.slice(2)])).vision,outcome);
 assert.equal(check([a]).partial,true);
 assert.ok(check([a,a.toReversed()]).error);
 assert.ok(check(pair.map(l=>l.map(([x,y])=>[x,y,1]))).error);
 assert.ok(check(pair.map(l=>l.map(([x,y])=>[x,.5,4]))).error);
 assert.ok(check(pair.map(l=>l.map(([x,y])=>[.5,y,4]))).error)
}
assert.equal(check(example(0)).vision,'cup');
assert.ok(check([green[0],gold[1]]).error);
assert.ok(check([]).error);
const s={world:1,art:[],returned:true,linked:true,finished:true};
let opened=null,pages;
const go=story({s,lines:p=>pages=p,paint:t=>opened=t,save(){}});
go('grove');assert.ok(s.grove&&!opened&&pages.length);
s.vincent=true;
for(const pair of [green,gold]){
 const next=goal(s);
 go('grove');assert.equal(opened,'grove');
 hang(s,{tag:opened,...check(pair)});
 const text=signed(opened,s);
 assert.match(text[0][1],pair===green?/ansikten/:/skålen/);
 opened=null;go('grove');assert.ok(!opened);
 const saved=JSON.parse(JSON.stringify(s));
 unhang(saved);
 assert.equal(goal(saved),next);assert.ok(saved.grove&&!hasStudy(saved,'grove'));
 assert.ok(saved.linked&&saved.finished&&saved.returned);
 unhang(s)
}
console.log('Two grove interpretations, ambiguous traces, early visit, re-entry and undo verified.');
