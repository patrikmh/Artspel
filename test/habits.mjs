import assert from 'node:assert/strict';
import * as T from 'three';
const stub=()=>{const c=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})});return {getContext:()=>c}};
globalThis.document={createElement:stub};
const {habits,makeHabits,perform,suits,reachTo,wristAt,round,flights,orangeAt}=await import('../src/acts.js'),{moods}=await import('../src/acting.js'),{shapes}=await import('../src/hands.js');
const {makeTownsfolk}=await import('../src/townsfolk.js'),{cast,wellkeeper,pickers}=await import('../src/cast.js'),{makeStrokeCat,acts}=await import('../src/strokecat.js');
// An arm that is told to be somewhere is there.
for(const [x,y,z] of [[-.1,.17,.2],[.2,.1,.3],[0,.4,.1],[0,-.45,0],[-.05,-.2,.3],[.3,.3,.05]])for(const s of [-1,1]){const q=wristAt(reachTo(s*x,y,z,s,.3));assert.ok(Math.hypot(q[0]-s*x,q[1]-y,q[2]-z)<.02,[x,y,z,s].join())}
assert.ok(Object.keys(habits).length>=30);
for(const [name,h] of Object.entries(habits))for(let u=0;u<=h.len;u+=.1){const out=new Float32Array(26),r=perform(name,u,out,{side:u%2<1?1:-1});assert.ok(out.every(Number.isFinite),name);assert.ok(moods[r.mood],name+' '+r.mood);for(const f of r.fingers)assert.ok(!f||shapes[f],name+' '+f)}
// Nobody repeats themselves until most of the others have had a turn.
for(const d of cast){const deck=makeHabits(3,d.build,2),seen=[];for(let i=0;i<40;i++){const k=deck.next(false);assert.ok(suits(k,d.build)&&!seen.slice(-7).includes(k),d.id+' '+k);seen.push(k)}assert.ok(new Set(seen).size>=12,d.id)}
// The whole village, awake for four minutes.
const F=makeTownsfolk(new T.Scene(),{height:()=>0,colliders:[]},undefined,{extras:[wellkeeper,...pickers],lazy:true}),him=F.people.find(p=>p.def.duet==='him'),her=F.people.find(p=>p.def.duet==='her'),cam=new T.PerspectiveCamera();cam.position.set(-10,1.6,-12);
const scene=him.rig.root.parent,was=new Map(),v=new T.Vector3(),o=new T.Vector3(),last=new T.Vector3();let fast=0,thrown=0,done=new Set(),hats=0,where='';
for(let i=0;i<60*240;i++){
  const t=i/60;F.tick(t,{x:-10,z:-11.5,speed:0,facing:0},cam);
  for(const p of F.people){if(p.habit){done.add(p.habit.name);if(habits[p.habit.name].meet)hats++}if(!p.rig.root.visible||i%2)continue;for(const k of [0,1]){const w=p.rig.arms[k].wrist;p.rig.root.updateWorldMatrix(true,true);w.getWorldPosition(v).sub(p.rig.root.position);assert.ok(Number.isFinite(v.x+v.y+v.z),p.def.id);const id=p.index*2+k,b=was.get(id);if(b&&i>120){const s=v.distanceTo(b)*30;if(s>fast){fast=s;where=p.def.id+' '+p.act+' '+p.habit?.name}b.copy(v)}else was.set(id,v.clone())}}
  scene.getObjectByName('The orange').getWorldPosition(o);if(i>120){thrown=Math.max(thrown,o.distanceTo(last)*60);assert.ok(o.y>.2,'the orange is on the ground')}last.copy(o);
}
assert.ok(done.size>=22,'only '+[...done]);assert.ok(hats>0,'nobody says good evening');assert.ok(fast<9,where+' '+fast);assert.ok(thrown<9,'the orange jumps '+thrown);
assert.equal(orangeAt(6).who,'her');assert.equal(orangeAt(round-1).who,'him');assert.ok(flights.every(([a,b])=>b>a&&b<round));
// The cat never leaves its skin.
const S=new T.Scene(),K=makeStrokeCat(S,{height:()=>0,colliders:[]}),at=S.children[0].geometry.attributes.position.array;let ct=0,old=null,jump=0,which='';
for(const k of Object.keys(acts)){K.cat.mode='sit';K.cat.left=99;K.cat.act=k;K.cat.actAt=K.cat.clock;for(let i=0;i<acts[k][0]*60;i++){ct+=1/60;K.tick(ct,{x:50,z:50},null,1);assert.ok(at.every(Number.isFinite),k);if(old)for(let j=1;j<at.length;j+=3){assert.ok(at[j]>-.12&&at[j]<1,k+' '+at[j]);const q=Math.abs(at[j]-old[j]);if(q>jump){jump=q;which=k}}old=at.slice()}}
assert.ok(jump<.09,'the cat jumps in '+which+' '+jump);
console.log(Object.keys(habits).length+' habits, '+done.size+' seen in four minutes, greetings, a game of catch, '+Object.keys(acts).length+' moods of a cat. Fastest hand '+fast.toFixed(1)+' m/s.');
