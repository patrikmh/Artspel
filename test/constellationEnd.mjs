import assert from 'node:assert/strict';
import {puzzle as almond} from '../src/almond.js';
import {puzzle as grove} from '../src/grove.js';
import {puzzle as orbit} from '../src/orbit.js';
import {star,pond} from '../src/villageStudies.js';

const dye=(l,i)=>l.map(([x,y])=>[x,y,i]);
const ends=l=>[l[0],l.at(-1)];
const mirror=l=>l.map(([x,y])=>[x,1-y,1]);
const solved=(board,paths)=>{
 const result=board.check(paths);
 assert.equal(result.kind,board===star?'sun':'ink',result.error)
};
for(const board of [almond,grove,orbit,star,pond]){
 const lines=board.example(),copy=structuredClone(lines);
 assert.ok(board.observation&&board.idea&&board.how);
 assert.equal(new Set([board.observation,board.idea,board.how]).size,3);
 for(let i=0;i<lines.length;i++){
  const first=lines.slice(0,i);
  assert.ok(board.check(first).error);
  solved(board,[...first,...lines.slice(board.exampleFrom?.(first)??0)])
  if(board.exampleHere){
   const next=[...first,...board.exampleHere(first)];
   if(board===almond&&i<4){
    assert.ok(board.guidance(next).prompt);
    solved(board,[...next,...board.exampleHere(next)])
   }else solved(board,next)
  }
 }
 // Only a few samples at the scale of a phone, including a slightly
 // uneven lift. Check that sharing points with the replay is harmless.
 const coalesced=lines.map(l=>l.filter((_,i)=>!(i%5)||i===l.length-1));
 solved(board,coalesced);
 solved(board,coalesced.map(l=>l.map(([x,y,c],i)=>[x+.015*Math.sin(i),y+.015*Math.cos(i),c])));
 assert.deepEqual(lines,copy)
}

const [a,b]=star.example();
const misses=[[dye(a,1),b],[a,dye(b,0)],[dye(a,1),dye(b,0)]];
for(const pair of misses){
 assert.ok(star.check(pair).error);
 solved(star,[...pair,a,b])
}
assert.equal(star.check([a]).ink,1);
assert.equal(star.check([b]).ink,0);
assert.deepEqual(star.exampleHere([b]),[a]);
solved(star,[ends(b).toReversed(),ends(a)]);
const above=[a,b].map(l=>[l[0],[.5,.18,l[0][2]],l.at(-1)]);
assert.match(star.check(above).error,/ringen/);
solved(star,[...above,a,b]);

const [wave,gold,pearl]=pond.example();
const low=mirror(gold);
assert.ok(pond.check([gold,pearl,wave]).error);
assert.ok(pond.check([wave,gold,dye(pearl,0)]).error);
assert.equal(pond.check([wave,pearl]).ink,0);
assert.match(pond.check([wave,gold,low]).error,/härmar/);
assert.match(pond.check([wave,ends(gold),ends(pearl)]).error,/härmar/);
solved(pond,[wave,gold,low,pearl]);
for(const first of [[wave,pearl],[wave,gold,low],[wave,dye(mirror(pearl),0)]]){
 const remaining=pond.exampleHere(first);
 assert.equal(remaining.length,1);
 solved(pond,[...first,...remaining])
}
solved(pond,[ends(wave),ends(gold),[pearl.at(-1),pearl[25],pearl[0]]]);
solved(pond,[wave,ends(pearl),gold]);
assert.ok(pond.check([wave,gold,[pearl[0],[.5,.27,1],pearl.at(-1)]]).error);
console.log('Final night studies, replay by phase, sparse ink, matching lights and independent hands verified.');
