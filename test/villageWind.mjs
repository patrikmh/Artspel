import assert from 'node:assert/strict';
import {wind,star,pond} from '../src/villageStudies.js';

const dye=(l,ink)=>l.map(([x,y])=>[x,y,ink]);
const halves=l=>[l.slice(0,25),l.slice(26)];
const [west,east]=wind.example();
const [w1,w2]=halves(west),[e1,e2]=halves(east);
assert.equal(wind.check([w1,e1,dye(w2,3),e2]).kind,'wind');
assert.ok(wind.check([w1,east]).partial);
assert.ok(wind.check([w1,w2.toReversed(),east]).error);
assert.ok(wind.check([w1,dye(w2,1),east]).error);
assert.ok(wind.check([west.slice(0,9),west.slice(37),east]).error);
assert.match(wind.check([east.toReversed()]).error,/Vänd/);
const emptyGust=west.map((p,j)=>[p[0],.315+.225*j/50,2]);
assert.match(wind.check([emptyGust,east]).error,/fröna/);
assert.equal(wind.check([emptyGust,east,west]).kind,'wind');
assert.deepEqual(wind.exampleHere([emptyGust,east]),[west]);
const spare=wind.example().map(l=>[l[0],l[25],l.at(-1)]);
assert.equal(wind.check(spare).kind,'wind');
assert.equal(wind.check(spare.map(l=>l.map(([x,y])=>[x-.038,y+.052,3]))).kind,'wind');
assert.ok(wind.check(spare.map(l=>[l[0],l.at(-1)])).error);

// Draw four rays outwards from the ring in any order.
const [a,b]=star.example();
const rays=[a,b].flatMap(l=>[l.slice(0,26).toReversed(),l.slice(25)]);
assert.equal(star.check([rays[2],dye(rays[1],0),rays[3],rays[0]]).kind,'sun');
assert.equal(star.check([a,b].map(l=>[l[0],l.at(-1)])).kind,'sun');
assert.ok(star.check([...halves(a),dye(b,2)]).error);
const miss=[a,b].map(l=>[l[0],[.5,.18,0],l.at(-1)]);
assert.match(star.check(miss).error,/ringen/);
assert.equal(star.check([...miss,a,b]).kind,'sun');

const [wave,gold,pearl]=pond.example();
const sweep=[wave.slice(13,22),wave.slice(23,31).toReversed()];
assert.equal(pond.check(sweep).ink,0);
assert.equal(pond.check([sweep[0],gold,sweep[1],pearl]).ink,0);
assert.equal(pond.check([...sweep,...halves(gold)]).ink,1);
assert.equal(pond.check([...sweep,...halves(gold),...halves(pearl.toReversed())]).kind,'ink');
assert.equal(pond.check([wave.slice(0,12),wave.slice(29),gold,pearl]).ink,2);
assert.ok(pond.check([wave,pearl,dye(gold,1)]).error);

// A static print and reduced motion share the same finished composition.
// Check the animation separately, with actual caches and no DOM dependency.
let sheets=0,ops=[];
function context(){
 return new Proxy({createRadialGradient:()=>({addColorStop(){}})},{
  get:(obj,key)=>obj[key]??((...args)=>{
   assert.ok(args.filter(v=>typeof v==='number').every(Number.isFinite));
   ops.push([key,...args])
  })
 })
}
globalThis.document={createElement:()=>({id:++sheets,getContext:context})};
const night={width:1400,height:1000};
for(const puzzle of [wind,star,pond]){
 const g=context(),full=puzzle.example(),partial=full.slice(0,1);
 const frame=(time,reduced=false)=>({time,reduced,dt:1/24,age:0,painting:false,strokeAge:time,solved:false});
 const draw=(marks,f)=>{ops=[];puzzle.draw(g,marks,night,f);return ops};
 draw(full); // Prime the sky and swirl caches.
 assert.deepEqual(draw(full),draw(full,frame(7,true)));
 draw(partial,frame(0));
 const first=draw(partial,frame(.05)),count=sheets;
 assert.notDeepEqual(first,draw(partial,frame(1.2)));
 assert.equal(sheets,count);
 draw([],frame(2)); // Undo must reset the reaction without rewinding time.
 const restored=draw(partial,frame(2));
 const fresh=context();
 ops=[];puzzle.draw(fresh,partial,night,frame(2));
 assert.deepEqual(restored,ops)
}
console.log('Village wind, crossed rays, the freed reflection and reversible animation verified.');
