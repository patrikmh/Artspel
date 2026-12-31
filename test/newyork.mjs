// New York, 31 December 1943: the streets hold together, everybody can be
// reached, every line has a voice, and the four pieces of music come to an end.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {blocks,edges,nodes,onRoad} from '../src/ny/plan.js';
import {doors,gates,spots,park,square} from '../src/ny/places.js';
import {route} from '../src/ny/route.js';
import {course,carrot,along} from '../src/ny/companion.js';
import {gap,fresh,clubs,records} from '../src/ny/city.js';
import {spoken,story,quests,order,names,crowd,asides,calls} from '../src/ny/script.js';
import {takes} from '../src/ny/voicebank.js';
import {lips} from '../src/ny/lips.js';
import '../src/ny/speech.js';
import {score,moods} from '../src/acting.js';
import samples from '../src/ny/samples.js';
import {tapeTune,tradeTune,danceTune,finalTune,answer,licks,padNote,parts,pulse} from '../src/ny/tunes.js';
const asset=n=>new URL('../dist/assets/'+n,import.meta.url),size=n=>fs.statSync(asset(n)).size;
// ——— The streets ———
gates();for(const id of [...clubs,'cafe'])assert(Number.isFinite(doors[id].x)&&Number.isFinite(doors[id].yaw),id+' has a door');
const start=[-7.6,-262.6],stops=[start,...clubs.map(k=>[doors[k].x,doors[k].z])];
for(let i=1;i<stops.length;i++){
  const l=course(...stops[i-1],{id:clubs[i-1],at:stops[i]}),m=along(l);assert(m>15&&m<700,`a walk of ${m.toFixed(0)} m to ${clubs[i-1]}`);
  // Every step of the way is on a street, never through a house.
  let off=0;for(let s=1;s<m;s+=1){const p=carrot(l,s);if(gap(p[0],p[1])<.8)off++}assert.equal(off,0,'the way to '+clubs[i-1]+' stays in the street');
  const e=l[l.length-1];assert(onRoad(e[0],e[1]),'the cart stops in the roadway outside '+clubs[i-1]);assert(Math.hypot(e[0]-stops[i][0],e[1]-stops[i][1])<9,'and close to the door');
}
{const l=route(...start,...start);assert.equal(along(l.slice(1,-1)),0,'no way at all to where one stands')}
for(const e of edges)assert(nodes[e.from]&&nodes[e.to]&&e.len>1);assert(blocks.length>10);
// ——— What is said ———
const lines=spoken();assert(lines.length>120);const dumb=lines.filter(([w,t])=>!takes[w]?.[t]);assert.deepEqual(dumb,[],'every line has a voice');
for(const [id,l] of Object.entries(takes)){let end=0;for(const [t,[at,s,bytes]] of Object.entries(l)){assert.equal(at,end,id+': one take after the other');assert(s>.2&&s<16,id+' '+t);assert(Math.abs(bytes/8000-s)<.35,id+': bytes and seconds agree');end+=bytes;assert(lines.some(q=>q[0]===id&&q[1]===t),'nobody says '+t)}assert.equal(size('v-ny-'+id+'.mp3'),end,id+': the reel is as long as its lines')}
assert.equal(order.length,12);for(const id of order){const q=quests[id];assert(names[id]&&q.ask&&q.done&&q.gives,id);if(q.answers)assert.equal(q.answers.length,3);assert(parts[id],id+' has a sound for midnight')}
for(const k of ['meet','up2','up3']){const p=story[k]().find(p=>p[3]);assert.equal(p[3].length,3,k+' has three answers')}
for(const id of crowd)assert(order.includes(id));assert(Object.keys(asides).length>=10&&calls.june.length===5);
// ——— What is heard ———
for(const [k,l] of Object.entries(samples)){let end=0;for(const [at,len] of l){assert(at>=end-.001&&len>0,k);end=at+len}assert(size('ny-'+k+'.mp3')>1e5)}for(const k in records)assert(size('ny-rec-'+k+'.mp3')>5e5,k);
const tags=new Set(samples.street.map(s=>s[2]));for(const [id,p] of Object.entries(parts))assert(p[0]==='hum'||tags.has(p[0]),id+': '+p[0]);
function perform(tune,steps,beat=60/130,each){
  const out=[],put=n=>(m,when,o)=>{assert(n==='drum'||n==='street'?typeof m==='string':m>20&&m<100,n+' '+m);assert(Number.isFinite(when)&&when>-1);out.push([n,m,when,o])},b={upright:put('upright'),grand:put('grand'),bass:put('bass'),tenor:put('tenor'),drum:put('drum'),street:put('street'),time:0};
  let n=0;for(;n<steps&&!tune.done;n++){each?.(n,b);tune.play(n,n*beat/2,beat,b);b.time=n*beat/2}return {out,n};
}
{const st={h:[],v:[],hue:{}},t=tapeTune(st),a=perform(t,96).out;assert(!a.some(q=>q[0]==='upright'),'an empty picture leaves the piano alone');st.h=[1,3,5];st.v=[0,6,10];st.hue={'3,6':'white'};const b=perform(tapeTune(st),96).out;assert(b.filter(q=>q[0]==='upright').length>100);st.hue={};assert(perform(tapeTune(st),96).out.length>b.length,'a white crossing is silent')}
{const st={yours:[],seed:2},t=tradeTune(st),said=[];const {n}=perform(t,2000,60/132,()=>{while(t.events.length){const e=t.events.shift();if(e.phase){said.push(e.phase);if(e.phase==='you')st.yours[e.round]=[{e:0,l:1,k:padNote[1]},{e:3,l:1,k:padNote[4]}]}}});assert(t.done&&n<400,'she stops after six rounds');assert.equal(said.filter(p=>p==='you').length,6);assert.equal(said.at(-1),'end')}
for(const l of licks)for(const [e,len,k] of l)assert(e>=0&&e<16&&len>0&&Math.abs(k)<25);assert(answer([{e:0,l:1,k:5},{e:4,l:2,k:10}]).at(-1)[2]===0,'home again');
{const st={steps:0},t=danceTune(st),out=perform(t,288,60/126,(n,b)=>{if(n%2===0){st.steps=n/2;t.step(b,n*.2,{idx:n%13,corner:n%14===0?1+n/14:0,beat:.47,n})}}).out;assert(out.length>600)}
{const who=order.slice(),t=finalTune({tape:null,trade:[],dance:[]},who,{play(){}}),out=perform(t,16*12,60/pulse,n=>{t.stage=Math.min(4,Math.floor(n/32))}).out;for(const n of ['street','bass','upright','tenor','drum'])assert(out.some(q=>q[0]===n),'the last piece has '+n)}
// ——— Mouths: the shapes fill the line they were heard in, and every feeling exists ———
{let missing=0;for(const [who,l] of Object.entries(takes)){const keys=Object.keys(l);assert.equal(lips[who]?.length,keys.length,who);keys.forEach((t,i)=>{const s=lips[who][i];if(!s){missing++;return}assert(/^([_pftdcrkwoaei][1-9a-z])+$/.test(s),who+': '+t);const d=[...s].filter((_,k)=>k%2).reduce((a,c)=>a+parseInt(c,36)*.02,0);assert(Math.abs(d-l[t][1])<1,`${who}: ${t} ${d} ${l[t][1]}`);const q=score(t,l[t][1],who);assert(q.heard?.length>1,who+": "+t+" "+s);for(const m of q.sentences)assert(moods[m.mood],m.mood)})}assert(missing<=2,missing+' lines without lips')}
// ——— A night that begins ———
const f=fresh();assert.equal(f.stage,0);assert.deepEqual(f.helped,[]);assert(!Object.is(fresh().q,f.q));
console.log(`New York: ${lines.length} lines spoken by ${Object.keys(takes).length}, ${along(course(...stops[1],{at:stops[2]})).toFixed(0)} + ${along(course(...stops[2],{at:stops[3]})).toFixed(0)} m between the cellars, twelve errands, four pieces of music.`);
