import assert from 'node:assert/strict';
import * as T from 'three';
import {makePontWalk} from '../src/pontWalk.js';
import {makeRoute} from '../src/path.js';
import {bridgeHeight} from '../src/pont.js';

const scene=new T.Scene(),echo=new T.Group();
echo.name='Souvenir';scene.add(echo);
const walk=makePontWalk(scene),state={};
walk.render(0,{});
walk.render(.05,{x:1,z:-6});
const run=(x,hour,z=-6)=>{
 state.light=hour;
 return walk.step(state,{x,z,dt:1/60,speed:0,active:false});
};
const visual=(x,t=4)=>{
 walk.render(t,{x,z:-6,garden:state});
 return Math.round((echo.position.x+echo.scale.x*x)*100)/100
};
assert(!run(0,1,-3));
assert(!run(0,0));assert(!run(-3.42,3));
assert(run(0,1).note);assert.equal(state.openAir.pont.phase,1);
visual(0,1);assert(visual(0,2)>1);
assert(!run(3.42,0));assert.equal(visual(-3.42),3.42);
assert(run(-3.42,0).note);assert.equal(state.openAir.pont.phase,2);
assert(!run(5.7,2));assert(!run(2.28,1));
assert(run(2.28,3).note);assert.equal(state.openAir.pont.phase,3);
assert.equal(visual(3.1),-2.28);
assert(run(3.1,2).note);assert.equal(state.openAir.pont.phase,2);
assert(run(5.7,3).note);assert.equal(state.openAir.pont.phase,4);
assert.equal(visual(5.7),-2.28);
const copy=JSON.parse(JSON.stringify(state));copy.light=2;
assert(walk.step(copy,{x:5.7,z:-6}).note);
assert(walk.step(copy,{x:2.28,z:-6}).result);
assert.equal(copy.openAir.pont,undefined);
assert(run(5.7,2).note);assert.equal(visual(2.28),1.14);
assert.deepEqual(run(2.28,3).result,{trace:2.28});
state.studies={pont:{trace:2.28}};
assert(!run(0,1));
const old={drafts:{pont:{phase:1}},light:3};
assert(walk.step(old,{x:5.7,z:-6}).note);
assert.equal(old.openAir.pont.phase,4);
for(let phase=0;phase<=6;phase++){
 const a={openAir:{pont:{phase}}};
 for(let i=1;i<=3;i++)assert(walk.hint(a,i).length>12);
}
const rails=[-7.17,-4.83].map(z=>({x:0,z,w:22.7,d:.09}));
for(const start of [{x:-2.7,z:3},{x:-2.8,z:-12},{x:0,z:-40},{x:5,z:-6}]){
 const route=makeRoute(2,rails,start,walk.arrival);
 assert.deepEqual(route.at(-1),{x:0,z:-6});
}
for(const aspect of [390/844,1,16/9,2.1]){
 const cam=new T.PerspectiveCamera(aspect<.9?68:55,aspect,.05,580);
 walk.camera(cam);
 walk.render(5,{x:0,z:-6,garden:{light:1,openAir:{pont:{phase:1}}}},cam);
 const brush=scene.getObjectByName('La seconde écharpe');
 assert(brush.visible&&brush.geometry.attributes.position.array.every(Number.isFinite));
 walk.render(6,{x:-2,z:5,garden:{}},cam);
 assert(!brush.visible);
 for(const x of [-3.42,0,2.28,5.7]){
   for(const [z,y] of [[-6,bridgeHeight(x)],[-4.83,bridgeHeight(x)+1.08]]){
     const screen=new T.Vector3(x,y,z).project(cam);
     assert(Math.abs(screen.x)<.88&&Math.abs(screen.y)<.8);
     const caster=new T.Raycaster();caster.setFromCamera(screen,cam);
     assert.deepEqual(walk.point(caster.ray),{x,z:-6});
   }
 }
}
console.log('Bridge walk: rails, reflection lead, both flower pairs, early release, old and new saves, four camera aspects.')
