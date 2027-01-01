import assert from 'node:assert/strict';
import {puzzle as field} from '../src/crows.js';
import {puzzle as sky} from '../src/orbit.js';

function ok(puzzle,paths){
 assert.equal(puzzle.check(paths).kind,'ink')
}
function fail(puzzle,paths){
 assert.ok(puzzle.check(paths).error)
}
for(const puzzle of [sky]){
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
// Three crows, three currents, one brush that does not hold enough paint.
const gust=(...pts)=>pts.map(([x,y])=>[x/1000,y/600,2]),legs=field.example();
ok(field,legs);ok(field,legs.toReversed());ok(field,legs.map(l=>[l[0],l.at(-1)]));
for(const [i] of legs.entries()){fail(field,legs.filter((_,k)=>k!==i));assert.ok(field.check([legs[i]]).partial)}
fail(field,[]);fail(field,legs.map(l=>l.toReversed()));fail(field,legs.map(l=>l.map(([x,y])=>[x,y,4])));
// Nobody can be dragged the whole way, and the last stroke laid is the one that counts.
fail(field,[gust([262,238],[930,120])]);
assert.match(field.check([gust([60,200],[940,200])]).error,/dry|crow/);
fail(field,[...legs,gust([262,120],[262,262])]);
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
