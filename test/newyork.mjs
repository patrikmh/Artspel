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
// ——— Between the cellars ———
import {windows,windowIds,makeLook,waves,pictureOf} from '../src/ny/card.js';
import {beatOf,hints,taleOpen,taleAt,taleStep,tree} from '../src/ny/beats.js';
import {tales,taleOrder,letter,shouts} from '../src/ny/script.js';
import {slowTune} from '../src/ny/tunes.js';
for(const id of windowIds){const w=windows[id];assert(gap(...w.at)>.5,id+': one can stand there');for(const [a,b,,,to] of w.lines)for(const p of [a,b,...(to||[])])assert(Math.abs(p[0])<=1.01&&Math.abs(p[1])<=1.01,id);assert(pictureOf(id).lines.length===w.lines.length);
  // Whoever looks for it finds it, and nobody finds it by accident.
  const l=makeLook(id,{x:w.at[0]+.7,z:w.at[1]-.5,yaw:w.yaw+1.4,pitch:0});for(let i=0;i<60;i++)l.tick(1/60);assert.equal(l.phase,'look',id+' is not given away');for(let i=0;i<900&&l.phase==='look';i++){l.turn(Math.max(-.01,Math.min(.01,(w.yaw-l.yaw)*.06)),Math.max(-.01,Math.min(.01,(w.pitch-l.pitch)*.06)));const dx=-l.ox,dz=-l.oz,d=Math.hypot(dx,dz)||1,k=Math.min(1,d*4);l.tick(1/60,(Math.cos(l.yaw)*dx+Math.sin(l.yaw)*dz)/d*k,(Math.sin(l.yaw)*dx-Math.cos(l.yaw)*dz)/d*k)}assert.equal(l.phase,'found',id+' can be found');for(let i=0;i<90;i++)l.tick(1/60);assert(Math.abs(l.yaw-w.yaw)<.002)}
assert(waves().length>60);
{const c=fresh(),said=[];c.stage=2;const flag={card:'card',avenue:'w_avenue',tree:'w_tree',toldTree:'toldTree',sea:'w_sea',toldSea:'toldSea',lost:'lost',bench:'bench',chase:'caught',found:'found'};for(const st of [2,3,4]){c.stage=st;for(let b;b=beatOf(c);){said.push(b);assert(hints[b],b);c.n[flag[b]]=1}}assert.deepEqual(said,Object.keys(flag),'the night in its order')}
{const c=fresh();c.stage=4;for(const id of order)c.q[id]=3;const met=new Set();for(const id of taleOrder){const t=tales[id];assert(t.steps.every(s=>s.at||s.place));let n=0;while(taleOpen(c,id)&&n++<9){const s=t.steps[taleStep(c,id)];if(s.at){met.add(s.at);if(s.at!=='piet')assert(taleAt(c,s.at),id)}c.t[id]=taleStep(c,id)+1}assert.equal(taleStep(c,id),t.steps.length,id)}for(const id of order)assert(met.has(id),id+' has a second half');c.stage=5;assert(!taleOrder.some(id=>taleOpen(c,id)))}
assert(letter.length===3&&letter.every(l=>l.length===3));for(const id in shouts)assert(order.includes(id));assert(gap(tree.x,tree.z)>1);
{const out=perform(slowTune(),128,60/76).out;assert(out.filter(q=>q[0]==='upright').length>60)}
console.log(`Between them: ${windowIds.length} windows, ten beats, ${taleOrder.length} stories that need somebody to walk, ${Object.values(tales).reduce((a,t)=>a+t.steps.length,0)} steps.`);
// ——— The street under one's feet ———
import {follow,STEP,chalkAt} from '../src/ny/pavement.js';
import {walkTune} from '../src/ny/tunes.js';
{let seed=5;const r=()=>(seed=seed*16807%2147483647)/2147483647,free=(x,z)=>gap(x,z)>.7;let total=0,red=0;for(const [from,to] of [[stops[1],stops[2]],[stops[2],stops[3]]]){const e=course(...to,{at:from}),g=course(...from,{at:to}).at(-1);let q={x:course(...to,{at:from}).at(-1)[0],z:e.at(-1)[1],run:6,off:0},n=0,last=q;const seen=[];while(n++<1500){const p=follow(q,g,free,r);if(!p)break;const d=Math.hypot(p.x-q.x,p.z-q.z);assert(d<STEP*2.7,'no square is out of reach: '+d.toFixed(2));if(!p.skip){assert(free(p.x,p.z));seen.push(p);if(p.kind==='red')red++}q=p}assert(n<1500&&Math.hypot(q.x-g[0],q.z-g[1])<6,`the squares lead there: ${n} ${q.x.toFixed(0)},${q.z.toFixed(0)}`);total+=seen.length;void last}
assert(total>450&&red>60);const ch=chalkAt((x,z,k)=>gap(x,z)>k,[[-44,-196],[-104,-30],[-46,108],[24,232]]);assert.equal(ch.length,4);
{const t=walkTune(),{out}=perform(t,256,60/126,(n,b)=>{t.level=Math.min(4,n>>5);if(n%2===0)t.touch(b,n*.24,['yellow','red','blue','white'][n%8>>1])});assert(out.length>500)}
console.log(`Underfoot: ${total} squares between the cellars, ${red} corners, four hopscotches.`)}
