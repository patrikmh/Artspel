import assert from 'node:assert/strict';
import {traceLantern} from '../src/lantern.js';

function* orders(items){
 if(!items.length){yield [];return}
 for(const item of items)for(const rest of orders(items.filter(x=>x!==item)))yield [item,...rest]
}
for(const [w,h] of [[320,568],[844,390],[1363,936]]){
 const check=lines=>traceLantern(lines,w,h);
 const dot=(x,y)=>[.5+x/w,.5+y/h,10,'#ffcb41',0];
 const arc=Array.from({length:97},(_,i)=>dot(90*Math.cos(i*Math.PI/48),76*Math.sin(i*Math.PI/48)));
 const parts=[0,24,48,72].map(i=>arc.slice(i,i+25));
 const stray=[dot(-140,-132),dot(140,-132)];
 const copy=structuredClone(parts);
 assert.deepEqual(check([]),{shape:null,chain:[]});
 assert.ok(check([arc]).shape);
 assert.ok(check([arc.slice(0,-4)]).shape);
 const {shape,chain}=check([parts[0].toReversed(),stray,parts[2],parts[1]]);
 assert.equal(shape,null);
 assert.deepEqual([chain[0],chain.at(-1)].sort((a,b)=>a[0]-b[0]),[arc[72],arc[0]]);
 for(const sequence of orders(parts)){
  for(let mask=0;mask<16;mask++){
   const input=sequence.map((l,i)=>mask&(1<<i)?l.toReversed():l);
   input.splice(2,0,stray);
   assert.ok(check(input).shape)
  }
 }
 assert.deepEqual(parts,copy);
 // Interrupted strokes, a red herring sharing an endpoint and few events.
 assert.ok(check(parts.map(l=>l.slice(0,-2))).shape);
 assert.ok(check([parts[0],[arc[24],dot(-136,-133)],...parts.slice(1)]).shape);
 const [a,b,c]=[dot(0,-75),dot(65,49),dot(-65,49)];
 assert.ok(check([[b,a],[c,b],[a,c]]).shape);
 assert.equal(check([[a,b],[b,c]]).shape,null);
 assert.equal(check([[a,b,c,b,a]]).shape,null);
 assert.equal(check([[dot(0,0),dot(5,9),dot(-6,8),dot(0,0)]]).shape,null);
 assert.equal(check([[dot(-76,0),dot(76,0)],[dot(76,17),dot(-76,17)]]).shape,null);
 const bow=[dot(-65,30),dot(65,-30),dot(-65,-30),dot(65,30),dot(-65,30)];
 assert.equal(check([bow]).shape,null);
 // Even a full rack of overlapping marks must leave a final attempt usable.
 const cluster=Array.from({length:24},(_,i)=>[dot(i/2,0),dot(i/2,12)]);
 assert.equal(check(cluster).shape,null);
 assert.ok(check([...cluster,arc]).shape)
}
console.log('Lantern verified with reversed, reordered and incomplete arcs, sparse gestures and stray strokes.');
