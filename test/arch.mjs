import assert from 'node:assert/strict';
import {puzzle as bridge} from '../src/bridge.js';
const [a,b,key]=bridge.example();
const pass=paths=>assert.equal(bridge.check([...paths,key]).kind,'ink');
const fail=paths=>{
 assert.ok(bridge.check(paths).error);
 assert.ok(bridge.check([...paths,key]).error);
 assert.equal(bridge.exampleFrom(paths),0)
};
const coat=(width,tool)=>a.map(([x,y])=>[x,y,5,width,tool]);
pass([a,b]);
pass([[...b].reverse(),[...a].reverse()]);
pass([a,b].map(line=>line.filter((_,i)=>i%10===0)));
pass([coat(4,1)]);
pass([coat(15,0)]);
pass([a.slice(0,22),a.slice(20),b]);
fail([coat(32,2)]);
fail([coat(8,0)]);
fail([a.slice(0,24),b]);
fail([a.map(([x,y])=>[x,y,0,20,1])]);
fail([[[.21,.48,5,21,1],[.79,.48,5,21,1]]]);
fail([a.map(([x,y])=>[x,2*y-.48,5,21,1])]);
fail([coat(15,0).slice(0,18),coat(15,0).slice(27)]);
assert.equal(bridge.exampleFrom([a,b]),2);
for(const paths of [[a,b],[key,a,b],[a,key,b],[a,b,[[.3,.19,0],[.7,.19,0]]],
 [a,b,key.map(([x,y])=>[x,y,5])],[a,b,key.slice(0,5)],[a,b,key.map(([x,y])=>[x+.19,y,0])]]){
 assert.equal(bridge.check(paths).ink,0);
 assert.ok(bridge.check(paths).partial);
}
assert.equal(bridge.check([a,b,key.toReversed()]).kind,'ink');
assert.equal(bridge.check([a,b,key.slice(0,8),key.slice(9)]).kind,'ink');
assert.equal(bridge.check([a,b,[key[0],key.at(-1)]]).kind,'ink');
assert.equal(bridge.check([coat(4,1),[[.47,.05,0],[.53,.39,0]]]).kind,'ink');
// The last hint follows the painted crown, not a fixed spot in the sky.
for(const shift of [-.08,.104]){
 const arch=coat(4,1).map(([x,y,...rest])=>[x,y+shift*(1-Math.abs(x-.5)/.29),...rest]);
 const guide=bridge.exampleHere([arch]);
 assert.equal(guide.length,1);
 assert.ok(Math.abs(guide[0][8][1]-arch[20][1])<.025);
 assert.equal(bridge.check([arch,...guide]).kind,'ink')
}
console.log('Bridge clearance, layering, tools and sparse motion verified.');
