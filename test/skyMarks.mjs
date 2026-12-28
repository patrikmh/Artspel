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
 const [path]=puzzle.example();
 ok(puzzle,[path]);
 // Sparse touch events and an accidental lift should not cost a solution.
 ok(puzzle,[path.filter((_,i)=>!(i%4))]);
 ok(puzzle,[path.slice(0,34),path.slice(35)]);
 ok(puzzle,[path.slice(0,7),path]);
 assert.ok(puzzle.check([path.slice(0,37)]).partial);
 fail(puzzle,[]);
 fail(puzzle,[path.slice(0,1)]);
 fail(puzzle,[path.map(([x,y])=>[x,y,4])]);
 fail(puzzle,[[path[0],path.at(-1)]]);
 fail(puzzle,[path.toReversed()])
}
// Above, between and below the cells. Aim at an individual bird or the flock.
const flight=(...pts)=>pts.map(([x,y])=>[x/1000,y/600,3]);
ok(field,[flight([118,303],[284,93],[660,68],[935,130])]);
ok(field,[flight([118,303],[369,107],[512,246],[530,398],[743,273])]);
ok(field,[flight([118,303],[450,472],[833,250])]);
fail(field,[flight([118,303],[371,291],[833,250])]);
fail(field,[flight([118,303],[242,258]),flight([627,407],[828,242])]);
// Either handedness, both luminous pigments, a slightly uneven spiral.
const spiral=(turn,radius)=>Array.from({length:49},(_,i)=>{
 const t=i/48,a=turn(t)*2*Math.PI,d=radius(t);
 return [.5+Math.cos(a)*d/1000,.5+Math.sin(a)*d/600,1]
});
ok(sky,[spiral(t=>-t,t=>235*t+7*Math.sin(t*23))]);
ok(sky,[spiral(t=>t+.28,t=>221*t)]);
fail(sky,[spiral(t=>t,()=>204)]);
fail(sky,[spiral(t=>2*t,t=>93*t)]);
fail(sky,[spiral(t=>Math.sin(t*20)*.15,t=>238*t)]);
fail(sky,[spiral(t=>t*.53,t=>218*t)]);
console.log('Crow routes, collision, spiral direction and forgiving gestures verified.');
