import assert from 'node:assert/strict';
import {gusts,gustAt,musings,remark,scene} from '../src/road.js';
import {goal,near,places,complete} from '../src/story.js';
import {recorded} from '../src/soundscape.js';
import {voices} from '../src/cast.js';
const s={world:1,vincent:true,x:0,z:0,art:['light','bridge','quay','wind'].map(tag=>({tag})),light:true,confide:true,woman:true,boy:true,wind:true};
assert.equal(gustAt(s),null);assert.equal(goal(s),'crows');
s.art.push({tag:'crows'});
// Three places, one after the other, and only then the mill.
for(const [i,[x,z]] of gusts.entries()){s.gust=i;assert.equal(goal(s),'gust');assert.deepEqual(gustAt(s),[x,z]);s.x=x+2;s.z=z;assert.equal(near(s),'gust');assert.deepEqual(places.gust.slice(0,2),[x,z])}
assert.ok(!Object.keys(places).includes('gust'),'the wind is not on the map');
s.gust=3;assert.equal(gustAt(s),null);assert.equal(goal(s),'mill');assert.notEqual(near(s),'gust');
// A save from before the wind had to be woken is not sent back for it.
assert.ok(complete({world:1,art:[{tag:'mill'}]},'gust')&&complete({world:1,finished:true,art:[]},'gust'));
// He says every line once on a walk along the road, and each is recorded.
const walk={...s,gust:0,mused:0},heard=[],road=[[-79,-16],gusts[0],gusts[1],scene,gusts[2],[49,-106]];
for(let k=1;k<road.length;k++)for(let u=0;u<=1;u+=.02){walk.x=road[k-1][0]+(road[k][0]-road[k-1][0])*u;walk.z=road[k-1][1]+(road[k][1]-road[k-1][1])*u;const g=gustAt(walk);if(g&&Math.hypot(walk.x-g[0],walk.z-g[1])<1)walk.gust++;const i=remark(walk,walk);if(i>=0){heard.push(i);walk.mused|=1<<i}}
assert.deepEqual(heard,[0,1,2,3,4]);
for(const line of musings)assert.ok(recorded(voices.Vincent,line)?.length>2,line);
console.log('The wind is woken in three places, older saves keep their way, and Vincent says each line once.');
