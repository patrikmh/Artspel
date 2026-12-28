import assert from 'node:assert/strict';
import {puzzle as field} from '../src/crows.js';
import {puzzle as sky} from '../src/orbit.js';

function ok(puzzle,paths){
 assert.equal(puzzle.check(paths).kind,'ink')
}
function fail(puzzle,paths){
 assert.ok(puzzle.check(paths).error)
}
for(const puzzle of [field,sky]){
 const [path,...rest]=puzzle.example();
 ok(puzzle,[path,...rest]);
 // Sparse touch events and an accidental lift should not cost a solution.
 ok(puzzle,[path.filter((_,i)=>!(i%4)),...rest]);
 ok(puzzle,[path.slice(0,34),path.slice(35),...rest]);
 ok(puzzle,[path.slice(0,7),path,...rest]);
 assert.ok(puzzle.check([path.slice(0,37)]).partial);
 fail(puzzle,[]);
 fail(puzzle,[path.slice(0,1),...rest]);
 fail(puzzle,[path.map(([x,y])=>[x,y,4]),...rest]);
 fail(puzzle,[[path[0],path.at(-1)],...rest]);
 fail(puzzle,[path.toReversed(),...rest])
}
// Above, between and below the cells. Aim at an individual bird or the flock.
const flight=(...pts)=>pts.map(([x,y])=>[x/1000,y/600,3]);
const [crow,wheatA,wheatB]=field.example();
const harvest=[wheatA,wheatB];
ok(field,[flight([118,303],[284,93],[660,68],[935,130]),...harvest]);
ok(field,[flight([118,303],[369,107],[512,246],[530,398],[743,273]),...harvest]);
ok(field,[flight([118,303],[450,472],[833,250]),...harvest]);
fail(field,[flight([118,303],[371,291],[833,250]),...harvest]);
fail(field,[flight([118,303],[242,258]),flight([627,407],[828,242]),...harvest]);
assert.equal(field.exampleFrom([crow]),1);
assert.deepEqual(field.exampleHere([crow,wheatB]),[wheatA]);
assert.equal(field.check([crow]).ink,0);
fail(field,[...harvest,crow]);
fail(field,[crow,wheatA,wheatA]);
fail(field,[crow,wheatA,wheatB.map(([x,y])=>[x,y,2])]);
fail(field,[crow,[[.14,.65,0],[.82,.62,0]]]);
ok(field,[crow,[[.14,.79,0],[.82,.92,0]]]);
ok(field,[crow,wheatB.toReversed(),wheatA.slice(0,10),wheatA.slice(12)]);
ok(field,field.example().map(l=>[l[0],l[(l.length-1)/2],l.at(-1)]));
// Either handedness, both luminous pigments, a slightly uneven spiral.
const spiral=(turn,radius)=>Array.from({length:49},(_,i)=>{
 const t=i/48,a=turn(t)*2*Math.PI,d=radius(t);
 return [.5+Math.cos(a)*d/1000,.5+Math.sin(a)*d/600,1]
});
ok(sky,[spiral(t=>-t,t=>235*t+7*Math.sin(t*23))]);
ok(sky,[spiral(t=>t+.04,t=>221*t)]);
const trapped=spiral(t=>t+.28,t=>221*t);
assert.match(sky.check([trapped]).error,/mässingen/);
for(const path of [trapped,trapped.map(([x,y,c])=>[x,1-y,c])]){
 const hint=sky.exampleHere([path],1);
 assert.ok(Math.abs(hint[0][0][0]-path.at(-1)[0])<1e-5);
 ok(sky,[path,...hint])
}
// A lift against solid brass is recoverable by following its edge.
const arc=spiral(t=>.28+.72*t,()=>221);
ok(sky,[trapped,arc]);
fail(sky,[trapped,arc.slice(17)]);
const [turn]=sky.example();
ok(sky,[turn.filter((_,i)=>!(i%10))]);
ok(sky,[turn.map(([x,y,c],i)=>[x+.012*Math.sin(i),y+.015*Math.cos(i),c])]);
fail(sky,[turn.map(([x,y,c])=>[1-x,y,c])]);
fail(sky,[spiral(t=>t,()=>204)]);
fail(sky,[spiral(t=>2*t,t=>93*t)]);
fail(sky,[spiral(t=>Math.sin(t*20)*.15,t=>238*t)]);
fail(sky,[spiral(t=>t*.53,t=>218*t)]);
console.log('Crow routes, collision, spiral direction and forgiving gestures verified.');
