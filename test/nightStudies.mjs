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
assert.match(chart.check([dye(segments[0],0)]).error,/colour/);
assert.match(chart.check([dye(segments[0],0),segments[0]]).error,/1 of 9/);
for(const [i,l] of segments.entries()){
 fail(chart,segments.filter((_,k)=>k!==i));
 fail(chart,segments.with(i,dye(l,(l[0][2]+2)%6)));
}
fail(chart,segments.with(3,[segments[3][0],[.07,.75,0],segments[3][1]]));
const sails=mill.example();
pass(mill,sails.map(l=>[l[0],l.at(-1)]));
pass(mill,sails.toReversed().map(l=>l.toReversed()));
pass(mill,sails.flatMap(halves));
// Each arm wants its own two pigments, and a third one makes mud.
fail(mill,[sails[1],sails[2],sails[1]]);
for(const i of sails.keys())fail(mill,sails.filter((_,k)=>k!==i));
assert.match(mill.check([sails[0],dye(sails[0],3)]).error,/green/);
assert.match(mill.check([...sails,dye(sails[0],3)]).error,/mud/);
const wet=sails.map(l=>l.map(([x,y,i])=>[x,y,10,['#ffcb41','','','#356fcd','','','#cf3f2e'][i]]));
assert.notEqual(mill.project(wet,sails)[2][0][3],wet[2][0][3],'two pigments on an arm turn into one');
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
pass(letter,[[...parts[0],...parts[0].toReversed()],fold]);
for(const ink of [2,3,4]){
 const [arc,lower]=dawn.example(ink);
 assert.equal(dawn.check([arc,lower]).vision,ink===4?'flower':'water');
 pass(dawn,[...halves(arc),lower.toReversed()]);
 fail(dawn,[lower,arc]);fail(dawn,[[arc.at(-1),arc[0]],lower]);
}
const loop=x=>Array.from({length:54},(_,i)=>[x+.11*Math.cos(i*2*Math.PI/53),.5+.15*Math.sin(i*2*Math.PI/53)]);
assert.equal(traceLantern([loop(.2)],800,440,[.5,.5]).shape,null);
assert.ok(traceLantern([loop(.2),loop(.5)],800,440,[.5,.5]).shape);
console.log('Gesture tolerances, rope order, envelope trail, spark position and both dawn choices passed.');
