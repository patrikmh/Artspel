import assert from 'node:assert/strict';
import {Scene} from 'three';
import {makeBoogie} from '../src/boogie.js';
import {makeRoute,worldBounds} from '../src/path.js';
import {gardenBounds} from '../src/giverny.js';
import {goal,here,hint,near} from '../src/story.js';
import {
  cityBounds,stationList,rates,validHue,initialRow,targetRow,response,
  readScore,recordStep,playNote,swap,finish
} from '../src/score.js';

// Use the stage's actual colliders, including any added in future.
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){}})})};
const {colliders}=makeBoogie(new Scene());
delete globalThis.document;
const bounds=worldBounds(4);
assert.deepEqual(bounds,cityBounds);
assert.deepEqual(worldBounds(2),gardenBounds);
assert.deepEqual(worldBounds(3),{x:34,top:-37,bottom:27});
assert.deepEqual(worldBounds(5),{x:54,top:-16,bottom:55});
const inside=({x,z})=>Math.abs(x)<=bounds.x&&z>=bounds.top&&z<=bounds.bottom;
const s={world:4,x:0,z:0,discoveries:{4:true},score:readScore()};
const ids=['moment','bass','drums','duet','gate'];
assert.equal(near(s),null);
assert.deepEqual(stationList.map(st=>st.id),ids.slice(0,4));
function walk(pos,id){
  const route=makeRoute(4,colliders,pos,here(pos)[id]);
  assert.ok(route.length,'No route to '+id);
  assert.ok(route.every(inside),'Route leaves the city on the way to '+id);
  Object.assign(pos,route.at(-1));
  assert.equal(near(pos),id);
}
for(const a of ids){
  const [x,z]=here(s)[a];
  assert.ok(inside({x,z}));
  for(const b of ids)if(a!==b)walk({...s,x,z},b);
}
function visit(i){
  assert.equal(s.score.progress,i);
  assert.equal(goal(s),ids[i]); // Legacy discovery alone cannot skip a station.
  if(i<4){
    const station=stationList[i];
    assert.ok(hint(s).includes(station.title));
    assert.deepEqual(here(s)[station.id].slice(0,2),[station.x,station.z]);
  }
  walk(s,goal(s));
}
function reload(score){
  const loaded=readScore(JSON.parse(JSON.stringify(score)));
  assert.deepEqual(loaded,score);
  return loaded;
}

// Play a wrong colour before each correct one. Missing a note should keep
// the accepted prefix, even after leaving the chapter and returning.
function playPhrase(notes){
  for(const hue of notes){
    const before=readScore(s.score);
    for(const wrong of [0,1,2,3,4,1.5,'1',null])if(wrong!==hue){
      assert.equal(playNote(s.score,wrong),false);
      assert.deepEqual(s.score,before);
    }
    assert.equal(playNote(s.score,hue),true);
    s.score=reload(s.score);
  }
}
visit(0);
swap(s.score,0,1);
finish(s.score);
assert.deepEqual(s.score,readScore());
playPhrase(stationList[0].phrase);
visit(1);
for(const [a,b] of [[-1,2],[0,4],[.5,1],[2,2]])swap(s.score,a,b);
assert.equal(playNote(s.score,1),false);
assert.deepEqual(s.score.answers[1],initialRow(1));
swap(s.score,0,2);
assert.deepEqual(s.score.answers[1],[1,3,2,1]);
assert.equal(s.score.progress,1);
s.score=reload(s.score);
swap(s.score,1,2);
swap(s.score,2,3);
assert.deepEqual(s.score.answers[1],stationList[1].phrase);
swap(s.score,0,1);
assert.deepEqual(s.score.answers[1],stationList[1].phrase);
visit(2);
const original=stationList[2].phrase.slice();
const reverse=original.slice().reverse();
assert.deepEqual(targetRow(2),reverse);
assert.notDeepEqual(original,reverse);
playPhrase(reverse);
assert.deepEqual(stationList[2].phrase,original);
visit(3);

// Invalid saves may retain completed movements, never unlock later ones
// across a broken row, or carry invalid trails/tempi into the renderer.
for(const malformed of [null,true,'legacy',{progress:4},{answers:[null]},
  {progress:4,answers:[[3,2,1]],rate:9,trail:[null,[1,1,0],[0,NaN,1],[0,99,1],[99,0,1]]}
])assert.deepEqual(readScore(malformed),readScore());
const broken=reload(s.score);
broken.answers[1]=[1,2,3,3];
assert.deepEqual(readScore(broken).answers,[stationList[0].phrase,initialRow(1),[],[]]);
assert.equal(readScore(broken).progress,1);
for(const rate of rates)assert.equal(reload({...s.score,rate}).rate,rate);
for(let i=0;i<1300;i++)recordStep(s.score,i%30+.123,0-i%20,1+i%3);
assert.ok(s.score.trail.length<=512);
assert.deepEqual(s.score.trail.at(-1),[9.1,-19,1]);
s.score=reload(s.score);

// Every possible four-colour phrase is allowed, including repeated notes.
// Piet responds in other colours, leaving the final beat to the player.
for(let n=0;n<3**4;n++){
  const score=readScore(s.score);
  const row=Array.from({length:4},(_,j)=>1+Math.floor(n/3**j)%3);
  for(const hue of row){
    finish(score);
    assert.equal(score.progress,3);
    assert.ok(playNote(score,hue));
    reload(score);
  }
  assert.equal(playNote(score,1),false);
  assert.deepEqual(score.answers[3],row);
  const reply=response(row);
  assert.equal(reply.length,4);
  assert.equal(reply[3],0);
  assert.ok(reply.slice(0,3).every((v,i)=>validHue(v)&&v!==row[i]));
  finish(score);
  assert.equal(score.progress,4);
  const frozen=reload(score);
  recordStep(score,1,1,2);
  assert.equal(playNote(score,2),false);
  assert.deepEqual(score,frozen);
  if(n===80)s.score=frozen;
}
visit(4);
console.log('Mondrian verified: city routes, four stations, recovery, 81 duets and frozen prints.');
