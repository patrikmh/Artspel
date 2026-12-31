import assert from 'node:assert/strict';
import * as T from 'three';
import {makeSoul,score,lips,muscles} from '../src/acting.js';
import {makeFace} from '../src/faces.js';
import {makeTownsfolk} from '../src/townsfolk.js';
import {cast} from '../src/cast.js';
globalThis.document??={createElement(){const c=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})});return {getContext:()=>c}}};
// Lips meet for m, b and p, go round for o and open for a.
const q=score('Mama bought a boat. Move over, father!',3,'odile'),at=k=>q.lips.filter(l=>l.k===k).map(l=>[...lips(q.lips,l.t)]);
assert.ok(at('M').every(s=>s[3]>.45&&s[0]<.45),'lips do not meet');assert.ok(at('A').some(s=>s[0]>.55),'a is shut');assert.ok(at('F').some(s=>s[4]>.4),'no f');
assert.ok(q.lips.every((l,i)=>!i||l.t>=q.lips[i-1].t));
// A mouth stays shut while the traveller talks, and only then listens.
const soul=makeSoul('odile',3);let t=0,most=0;const told=score('Do you ever sleep? I am so sorry.',2.6,'you');
for(let i=0;i<180;i++){t+=1/60;soul.tick(t,1/60,{speech:q,age:i/60,level:Math.max(0,Math.sin(t*22))});most=Math.max(most,soul.face.jaw)}
assert.ok(most>.3,'nothing is said');let open=0,nod=0;
for(let i=0;i<120;i++){t+=1/60;soul.tick(t,1/60,{listening:1,level:0,tone:'warm',heard:9,told,toldAge:i/60});if(i>20)open=Math.max(open,soul.face.jaw);nod=Math.max(nod,Math.abs(soul.nod))}
assert.ok(open<.06,'the mouth reads the traveller’s line: '+open);assert.ok(nod>.02,'nobody listens');
// Interrupted: whoever had the word falls silent at once.
const def={...cast.find(c=>c.id==='odile')},F=makeTownsfolk(new T.Scene(),{height:()=>0,colliders:[]},undefined,{only:[def],lazy:true,seconds:()=>4,level:()=>null}),p=F.people[0];
p.x=p.z=0;F.talk('odile',0,2);F.line('Warm bread! Well. Warm in colour.');const cam=new T.PerspectiveCamera();cam.position.set(0,1.6,2);
const run=(n,talk)=>{let m=0;for(let i=0;i<n;i++){t+=1/60;F.tick(t,{x:0,z:2,facing:0,speed:0,talk:{site:'odile',voice:'x',...talk},mouth:{}},cam);m=Math.max(m,p.felt.face.jaw)}return m};
assert.ok(run(60,{})>.1);F.hush();run(14,{mine:true,text:'Goodnight.',long:1.4,age:.1});assert.ok(run(60,{mine:true,text:'Goodnight.',long:1.4,age:.5})<.08,'still talking');assert.ok(!p.speak&&!p.script);
// Every muscle keeps the face whole.
const face=makeFace(def),o=Object.fromEntries(muscles.map(k=>[k,1]));for(const v of [{},o,{...o,open:1,blink:1,lookX:1,lookY:-1},{blink:1}]){face.act(v);face.eyes.traverse(m=>{if(m.isMesh)assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))})}
// People walk at a human pace.
for(const c of cast){const G=makeTownsfolk(new T.Scene(),{height:()=>0,colliders:[]},undefined,{only:[c],lazy:true}).people[0].def,w=G.walk,fast=w.speed>2,steps=2*w.speed/G.build.h*(fast?.42:.62)/(2*w.stride);assert.ok(steps<(fast?4.6:3),c.id+' '+steps.toFixed(1)+' steps a second')}
console.log('Speech: lips follow the sounds, stop when interrupted, and listen. A human pace.');
