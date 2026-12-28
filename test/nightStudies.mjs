import assert from 'node:assert/strict';
import {chart} from '../src/chart.js';
import {mill,well,letter,dawn} from '../src/nightStudies.js';
import {traceLantern} from '../src/lantern.js';
const pass=(s,l)=>assert.equal(s.check(l).kind,'ink',s.place);
const fail=(s,l)=>assert.ok(s.check(l).error,s.place);
const halves=l=>[l.slice(0,Math.ceil(l.length/2)),l.slice(Math.floor(l.length/2))];
const dye=(l,ink)=>l.map(([x,y])=>[x,y,ink]);
for(const s of [mill,well,letter,chart,dawn]){
 const l=s.example();
 pass(s,l);
 fail(s,[]);fail(s,l.slice(0,-1));fail(s,l.map(a=>dye(a,3)));
 pass(s,l.map(a=>a.map(([x,y,c],i)=>[x+.009*Math.sin(i),y+.009*Math.cos(i),c])));
 pass(s,l.map(a=>a.filter((_,i)=>!(i%4)||i===a.length-1)));
}
const groups=chart.example();
pass(chart,groups.toReversed().map(l=>l.toReversed()));
pass(chart,groups.flatMap(halves));
const segments=groups.flatMap(l=>[0,17,34].map(i=>[l[i],l[i+16]]));
pass(chart,segments.toReversed());
assert.match(chart.check([dye(segments[0],0)]).error,/färg/);
assert.match(chart.check([dye(segments[0],0),segments[0]]).error,/1 av 9/);
for(const [i,l] of segments.entries()){
 fail(chart,segments.filter((_,k)=>k!==i));
 fail(chart,segments.with(i,dye(l,(l[0][2]+2)%6)));
}
fail(chart,segments.with(3,[segments[3][0],[.07,.75,0],segments[3][1]]));
const sails=mill.example();
pass(mill,sails.map(l=>[l[0],l.at(-1)]));
const cloth=sails.slice(0,3),belts=sails.slice(3);
pass(mill,[...cloth.toReversed(),...belts.toReversed()].map(l=>l.toReversed()));
fail(mill,sails.toReversed().map(l=>l.toReversed()));
fail(mill,cloth);
fail(mill,[...cloth,[belts[0][0],belts[1].at(-1)], [belts[1][0],belts[0].at(-1)]]);
assert.deepEqual(mill.project(sails,sails),[[],[],[],...belts]);
pass(mill,sails.flatMap(halves));
fail(mill,[sails[1],sails[2],sails[1]]);
const [rope,pour]=well.example();
pass(well,[...halves(rope),...halves(pour)]);
const rig=well.project([rope,pour],[rope,pour]);
assert.ok(Math.abs(rig[0][0][1]*600-240)<1);
assert.deepEqual(rig[1],pour);assert.ok(Math.abs(rope[0][1]*600-481)<1);
fail(well,[pour,rope]);fail(well,[rope,pour.toReversed()]);
fail(well,[[rope[0],rope.at(-1)],pour]);fail(well,[rope,[pour[0],pour.at(-1)]]);
const [fold]=letter.example();
const parts=Array.from({length:8},(_,i)=>fold.slice(17*i,17*(i+1)));
pass(letter,parts);pass(letter,[fold.toReversed()]);
fail(letter,[parts[0],parts[0].toReversed(),...parts.slice(1)]);
fail(letter,parts.toReversed());
const retrace=[...parts[0],...parts[0].toReversed()];
pass(letter,[retrace,fold]);
assert.deepEqual(letter.project([retrace,fold],[retrace,fold]),[[],fold]);
const deadEnd=[0,5,4,3,6].map(i=>parts[i].toReversed());
assert.match(letter.check(deadEnd).error,/Inga lediga/);
assert.match(letter.guidance(deadEnd).how,/Ångra/);
pass(letter,[...deadEnd,...letter.exampleHere(deadEnd)]);
for(const all of [parts,parts.toReversed().map(l=>l.toReversed())]){
 for(let i=0;i<8;i++){
  const first=all.slice(0,i),remaining=letter.exampleHere(first);
  assert.equal(remaining.length,8-i);
  pass(letter,[...first,...remaining])
 }
}
for(const study of [chart,mill,well,dawn]){
 for(const i of [0,2,4]){
  const strokes=[];
  for(let n=0;n<4&&!study.check(strokes).kind;n++)strokes.push(...study.exampleHere(strokes,i));
  pass(study,strokes)
 }
}
for(const ink of [2,3,4]){
 const [arc,lower,last]=dawn.example(ink);
 fail(dawn,[arc,lower]);fail(dawn,[arc,lower,dye(last,0)]);
 assert.equal(dawn.check([arc,lower,last]).vision,ink===4?'flower':'water');
 pass(dawn,[...halves(arc),lower.toReversed(),last.toReversed()]);
 fail(dawn,[lower,arc]);fail(dawn,[[arc.at(-1),arc[0]],lower]);
}
const loop=x=>Array.from({length:54},(_,i)=>[x+.11*Math.cos(i*2*Math.PI/53),.5+.15*Math.sin(i*2*Math.PI/53)]);
assert.equal(traceLantern([loop(.2)],800,440,[.5,.5]).shape,null);
assert.ok(traceLantern([loop(.2)],800,440,[.5,.5]).outside);
assert.ok(traceLantern([loop(.2),loop(.5)],800,440,[.5,.5]).shape);
console.log('Gesture tolerances, rope order, envelope trail, spark position and both dawn choices passed.');
