import {extra as short,heroLines as brief} from '../src/conversations.js';
import {theirs,ours} from '../src/talks.js';
const extra=id=>[...short(id),...theirs(id)],heroLines=()=>[...brief(),...ours()];
import {roles} from '../src/phrases.js';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {hits,loops,music,lines} from '../src/soundbank.js';
import {cast,voices,chatter,stuckLines} from '../src/cast.js';
import {phrases,script} from '../src/phrases.js';
import {recorded,chooseCue,makeSoundscape} from '../src/soundscape.js';
const file=n=>new URL('../dist/assets/'+n+'.mp3',import.meta.url);
// Every line that can be spoken has a take of a believable length, in both languages.
const check=(voice,text)=>{const r=recorded(voice,text);assert.ok(r,'not recorded: '+text);assert.ok(r.length>.25&&r.length<12,text+' '+r.length);return r};
let n=0;
for(const c of cast){
  assert.ok(existsSync(file('v-'+c.id)));assert.equal(lines[c.id].length,script(c.id,c.talk).length,c.id);
  for(const l of [...c.talk.flat(),...Object.values(phrases[c.id]).flat()]){assert.equal(check(c.voice,l[0]).i,check(c.voice,l[1]).i);n++}
  for(const [i,[at,length]] of lines[c.id].entries())if(i)assert.ok(at>=lines[c.id][i-1][0]+lines[c.id][i-1][1]-.01,'lines overlap '+c.id);
}
const pairs={couple:['baptiste','margot'],kids:['luc','colette']};
for(const [k,ids] of Object.entries(pairs))for(const talk of chatter[k])talk.forEach((t,i)=>check(cast.find(c=>c.id===ids[i%2]).voice,t));
for(const t of stuckLines)check(voices.hero,t);
const story=readFileSync(new URL('../src/story.js',import.meta.url),'utf8'),main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');
for(const [en,sv] of phrases.vincent.hum){check(voices.Vincent,en);check(voices.Vincent,sv)}
for(const f of ['strokecat','wetpaint'])for(const m of readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8').matchAll(/say\?\.\('([^']+)'\)/g))check(voices.hero,m[1]);
// Everything the three of the story say, every answer and every reply.
for(const [id,voice] of [['vincent',voices.Vincent],['boy',voices['The boy']],['woman',voices['The woman by the well']]]){
  for(const line of roles[id]){assert.ok(recorded(voice,line),'story line without a voice: '+line);assert.ok(story.includes(line)||main.includes(line),'recorded but never said: '+line);n++}
  for(const line of extra(id)){assert.ok(recorded(voice,line),'reply without a voice: '+line);n++}
}
for(const c of cast)for(const line of extra(c.id)){assert.ok(recorded(c.voice,line),c.id+' has no voice for: '+line);n++}
for(const line of heroLines()){assert.ok(recorded(voices.hero,line),'answer without a voice: '+line);n++}
for(const k of Object.keys(music))assert.ok(existsSync(file('m-'+k))&&music[k]>4);
for(const k of Object.keys(loops))assert.ok(existsSync(file('s-'+k)));
for(const set of Object.values(hits))for(const [a,b] of set)assert.ok(a>=0&&b>.04);
// The score follows the story.
const at=(x,z,q={})=>chooseCue({world:1,x,z,...q})[0];
assert.equal(chooseCue({started:false})[0],'theme');assert.equal(chooseCue({world:0})[0],'museum');
assert.equal(at(0,20),'night');assert.equal(at(0,-8),'village');assert.equal(at(-79,-16),'tension');assert.equal(at(-79,-16,{s:{crows:true}}),'night');
assert.equal(at(-3,15,{mode:'dialogue',speaker:'Vincent'}),'tender');assert.equal(at(0,0,{mode:'art',study:'dawn'}),'dawn');assert.equal(at(-40,20),'canvas');
assert.equal(at(0,20,{s:{finished:true}}),'dawn');assert.equal(chooseCue({world:4})[0],null);
// Without a sound card nothing may throw.
const mute=makeSoundscape();mute.tick(.1,{s:{world:1,x:0,z:0},started:true});mute.hit('bell');assert.equal(mute.footstep({surface:'cobble'}),false);assert.ok(mute.say(voices.Vincent,'No. Bluer than that.')>.3);
console.log(n+' spoken lines, '+Object.values(hits).flat().length+' effects, '+Object.keys(loops).length+' places and '+Object.keys(music).length+' cues verified.');
