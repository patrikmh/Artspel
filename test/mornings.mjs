import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {mornings,greeting,roofs,sunrise,awake,everybody,whereabouts,greetedBy,nightly} from '../src/mornings.js';
import * as film from '../src/sunrise.js';
import {story,morning,nightStep,night,hint} from '../src/story.js';
import {scenes} from '../src/kinship.js';
import {askable,talks} from '../src/talks.js';
import {phrases,script} from '../src/phrases.js';
import {recorded,chooseCue} from '../src/soundscape.js';
import {echoes,hits,loops} from '../src/soundbank.js';
import {cast,voices,wellkeeper} from '../src/cast.js';
import {sheets,sketchTo} from '../src/drawings.js';
import {drawings} from '../src/kinship.js';
// Everybody in the valley has a morning of their own, in their own voice.
const people=[...cast,wellkeeper,{id:'boy',voice:voices['The boy']}].filter(c=>c.id!=='boy'||1),voiceOf=id=>people.find(c=>c.id===id).voice;
for(const c of cast)assert.equal(mornings[c.id]?.length,2,c.id);
for(const [id,list] of Object.entries(mornings))for(const l of list){assert.ok(l.length<=110,l);assert.ok(recorded(voiceOf(id),l),id+' has not recorded: '+l)}
for(const l of [greeting,roofs])assert.ok(recorded(voices.hero,l),l);for(const l of sunrise)assert.ok(recorded(voices.Vincent,l),l);
assert.deepEqual(Object.keys(whereabouts).sort(),[...Object.keys(mornings),'vincent'].sort());assert.equal(everybody,Object.keys(whereabouts).length);
// The film: four pictures, told in order, from somewhere above the ground.
const land=(x,z)=>2+.03*z+.5*Math.sin(x*.2);let before=0;
for(let t=0;t<=film.length;t+=.1){const l=film.light(t);assert.ok(l>=before-1e-9&&l<=1);before=l;for(const tall of [false,true]){const {eye,look}=film.camera(t,tall,land);assert.ok([...eye,...look].every(Number.isFinite));assert.ok(eye[1]>land(eye[0],eye[2])+1);assert.ok(Math.hypot(eye[0]-look[0],eye[2]-look[2])>1)}
  const him=film.himself(t);assert.ok(him.turn>=0&&him.turn<=1&&['village','morning'].includes(him.act))}
assert.equal(film.light(0),0);assert.equal(film.light(film.length),1);assert.ok(film.cuts.every((c,i)=>!i||c>film.cuts[i-1]));
film.cues.forEach(([t,who,line],i)=>{assert.ok(t<film.length-3&&(!i||t>film.cues[i-1][0]+4));assert.ok(recorded(voices[who],line))});
assert.equal(film.shotAt(film.cues[1][0]),1,'he says it with his face');assert.ok(film.card.at<film.length-5&&film.card.text.length<130);
// When it is morning, and what people then say.
const done=Object.fromEntries(night.map(n=>[n.key,true])),art=night.map(n=>({tag:n.key}));
const s={world:1,...done,finished:true,art,folk:{}};let said=[],then=null,rang=[];
assert.ok(morning(s));assert.ok(!morning({...s,nightAgain:true})&&!morning({...s,stone:false})&&!morning({...s,finished:false}));
const act=story({s,lines(p,d){said=p;then=d},paint(){},enter(){},book(){},ending(){},save(){},change(){},greeted:id=>rang.push(id)});
assert.equal(awake(s),0);assert.match(hint(s),/good morning/);assert.equal(nightStep(s).site,'gate');
for(const id of ['boy','woman']){act(id);assert.deepEqual(said.map(l=>l[1]),[greeting,...mornings[id]]);assert.equal(said[0][0],'You');assert.ok(greetedBy(s,id));act(id);assert.notEqual(said[0][1],greeting,'only once')}
act('vincent');assert.equal(said[0][1],greeting);assert.deepEqual(said.slice(1).map(l=>l[1]).sort(),scenes.epilogue.map(l=>l[1]).sort());then();assert.ok(s.epilogue);assert.deepEqual(rang,['boy','woman','vincent']);
assert.equal(awake(s),3);assert.match(hint(s),/^3 of 17/);for(const c of cast)(s.folk[c.id]??={n:0}).morning=true;assert.equal(awake(s),everybody);assert.equal(nightStep(s).title,'Dawn in the valley');
// A save that was finished before the stone gets its morning on the way down.
{const old={world:1,...done,finished:true,stone:false,art,folk:{}};let dawned=0;const go=story({s:old,lines(p,d){said=p;then=d},paint(){},enter(){},book(){},ending(){},save(){},change(){},memory(id,d){d()},dawn(){dawned++}});go('boy');then();assert.ok(old.stone&&dawned===1&&morning(old));
 old.stone=false;old.recall={sky:2};go('boy');assert.equal(said.length,1,'not the whole story again')}
// At night they still greet with the night. In the morning something is left to say.
assert.ok(cast.filter(c=>[...phrases[c.id].greet,...(phrases[c.id].hum||[])].some(l=>!nightly.test(l[0]))).length>=cast.length-1,'too many have only got night words');
assert.deepEqual(chooseCue({world:1,mode:'sunrise',s}),['dawn',.95]);assert.equal(chooseCue({world:1,s,x:60,z:60})[0],'dawn');assert.notEqual(chooseCue({world:1,s:{...s,nightAgain:true},x:60,z:60})[0],'dawn');
// The questions that come with the story are there when it has got that far.
for(const id of ['vincent','boy']){const few=askable(id,{}).length,all=askable(id,s).length;assert.equal(few,talks[id].topics.length);assert.ok(all>=few+4,id);for(const [q,a,i] of askable(id,s)){assert.ok(recorded(voices.hero,q),q);assert.ok(recorded(id==='boy'?voices['The boy']:voices.Vincent,a),a);assert.ok(Number.isInteger(i))}assert.equal(new Set(askable(id,s).map(q=>q[2])).size,all)}
// The new sounds are in their file, one after the other.
let end=0;for(const [name,set] of Object.entries(echoes)){assert.ok(!hits[name],name);for(const [a,b] of set){assert.ok(a>=end-1e-6&&b>.04,name);end=a+b}}
for(const k of ['mine','snowfield','arles','heights','birds','cage','updraft','gas'])assert.ok(loops[k]>=8&&existsSync(new URL('../dist/assets/s-'+k+'.mp3',import.meta.url)),k);assert.ok(existsSync(new URL('../dist/assets/s-memories.mp3',import.meta.url)));
// Nine drawings, and every one of them has ink on it.
assert.deepEqual(Object.keys(sheets).sort(),Object.keys(drawings).sort());
for(const id of Object.keys(sheets)){let ink=0,bad=0;const g=new Proxy({},{get:(o,k)=>k in o?o[k]:(...a)=>{if(a.some(v=>typeof v==='number'&&!Number.isFinite(v)))bad++;if(k==='stroke')ink++},set:(o,k,v)=>{o[k]=v;return true}});sketchTo({width:300,height:210,getContext:()=>g},id);assert.ok(ink>250,id+' '+ink);assert.equal(bad,0,id)}
console.log(everybody+' good mornings, a film of '+film.length+' seconds and nine drawings.');
