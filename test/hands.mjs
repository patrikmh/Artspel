import assert from 'node:assert/strict';
import * as T from 'three';
import {makeHand,shapes,speaks} from '../src/hands.js';
import {makePainter} from '../src/painter.js';
import {makeFace,bearded,place,unplace} from '../src/faces.js';
globalThis.document={createElement(){const c=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})});return {getContext:()=>c}}};
// Every shape gives a whole hand, fingers bend and nothing tears.
const oil=new T.MeshBasicMaterial({vertexColors:true});
for(const side of [-1,1])for(const hang of [false,true]){
  const h=makeHand(oil,side,{hang}),at=h.mesh.geometry.attributes.position.array;let t=0,last=at.slice(),jump=0;const seen=new Set();
  for(const name of [...Object.keys(shapes),...Object.values(speaks)]){for(let i=0;i<50;i++){t+=1/60;h.tick(t,1/60,name);for(let k=0;k<at.length;k++){assert.ok(Number.isFinite(at[k]),name);jump=Math.max(jump,Math.abs(at[k]-last[k]))}last=at.slice()}seen.add([...at].map(v=>v.toFixed(2)).join())}
  assert.ok(jump<.035,'finger jumps '+jump);assert.ok(seen.size>=Object.keys(shapes).length,'shapes look alike');
}
for(const k of Object.values(speaks))assert.ok(shapes[k],k);
// The brush changes hands for a talk and comes back for the gift and the work.
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g},rig=new T.Group(),body=group(rig,0,.86),head=group(body,0,.598),mesh=()=>new T.Mesh(new T.BoxGeometry(.3,.9,.2,2,6,2));
const arm=s=>{const shoulder=group(body,s*.204,.443),elbow=group(shoulder,0,-.319),hand=group(elbow,0,-.301);return {shoulder,elbow,hand}},right=arm(-1),left=arm(1),tool=group(right.hand),free=makeHand(oil,-1);right.hand.add(free.mesh);
const man=makePainter({rig,body,head,right,left,tool,legs:mesh(),coat:mesh(),free}),q=new T.Vector3(),was=new T.Vector3();let t=0,fast=0;
const run=(sec,o)=>{for(let i=0;i<sec*60;i++){t+=1/60;man.tick(t,1/60,{brush:true,level:o.talking?Math.max(0,Math.sin(t*20)*Math.sin(t*5)):0,speech:o.talking?'A boy down there is drawing. Every time I move my hand, his pencil follows.':null,age:i/60%5,...o});rig.updateMatrixWorld(true);right.hand.getWorldPosition(q);assert.ok(Number.isFinite(q.x+tool.getWorldPosition(new T.Vector3()).y));if(t>1)fast=Math.max(fast,q.distanceTo(was)*60);was.copy(q)}};
run(8,{});assert.ok(man.holding);run(1.2,{talking:true});assert.ok(!man.holding&&tool.parent===left.hand,'hand is not free to talk');run(12,{talking:true});
run(1.2,{talking:true,offer:1});assert.ok(man.holding&&tool.parent===right.hand,'no brush to give');run(2,{talking:true});assert.ok(!man.holding);run(3,{});assert.ok(man.holding,'cannot work without a brush');run(60,{});
assert.ok(fast<5.5,'hand moves at '+fast+' m/s');
// His beard follows his jaw.
const def={id:'vincent',build:{skin:0xdcc083,hair:0xa8581c,age:.52,w:.84,nose:1.12,beard:'full',own:true}},face=makeFace(def),g=new T.BufferGeometry();
for(const [x,y] of [[.02,.05],[-.04,.1],[.06,.15]]){const [X,Y]=place(def.build,x,y),[a,b]=unplace(def.build,X,Y);assert.ok(Math.hypot(a-x,b-y)<1e-3)}
assert.ok(bearded(.01,.02)>.5&&bearded(.01,.052)<.3&&bearded(.03,.2)<.1);
const chin=face.surface(0,.012);g.setAttribute('position',new T.Float32BufferAttribute(chin,3));face.attach(g);face.act({open:1});assert.ok(g.attributes.position.getY(0)<chin[1]-.01);
console.log('Hands: '+Object.keys(shapes).length+' shapes, the brush changes hands and comes back, top speed '+fast.toFixed(1)+' m/s, the beard follows the jaw.');
