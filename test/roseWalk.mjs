import assert from 'node:assert/strict';
import * as T from 'three';
import {makeRoseWalk} from '../src/roseWalk.js';
import {recordStudy} from '../src/giverny.js';
const scene=new T.Scene(),game=makeRoseWalk(scene);
const cam=new T.PerspectiveCamera(55,1.52,.05,580);
game.render(0,{x:0,z:-41},cam);
game.render(1,{x:0,z:-41,garden:{openAir:{roses:{count:2}}}},cam);
assert.ok(game.hint({openAir:{roses:{count:2}}},1).includes('rabatterna'));
const foot=[[-1.78,-41,0],[1.78,-41,3]],centre=[0,-43.45,2];
for(const order of [[0,1],[1,0]]){
 let a={pollen:[]},step=game.step;
 const [first,second]=order.map(i=>foot[i]);
 function stand([x,z,h],hour=h,speed=0,dt=.2){
   a.light=hour;
   return step(a,{x,z,speed,dt,active:false});
 }
 assert.equal(stand(first),undefined);
 a.pollen=order.map(i=>i?'blå':'korall');
 assert.ok(stand(second).note);
 assert.ok(stand(first,1).note);
 assert.equal(a.openAir,undefined);
 assert.ok(stand(first).note);
 assert.equal(a.openAir.roses.count,1);
 a=JSON.parse(JSON.stringify(a));step=makeRoseWalk(new T.Scene()).step;
 assert.equal(stand(first),undefined);
 assert.ok(stand(second).note);
 assert.equal(a.openAir.roses.count,2);
 assert.ok(stand(centre,3).note);
 assert.equal(stand(centre,2,0,.4),undefined);
 assert.equal(stand(centre,2,.63,.3),undefined);
 assert.equal(stand(centre,2,0,.4),undefined);
 const completed=stand(centre,2,0,.15);
 assert.deepEqual(completed.result,{first:a.pollen[0],flower:'violett'});
 assert.ok(recordStudy({giverny:a},'roses',completed.result,2));
 assert.equal(stand(first),undefined);
 assert.ok(game.hint(a,1).includes('violett'));
 game.render(6,{x:0,z:-44,garden:a},cam)
}
for(const aspect of [390/844,1,1.61,2.4]){
 cam.fov=aspect<.9?68:55;cam.aspect=aspect;cam.updateProjectionMatrix();game.camera(cam);
 for(const [x,z] of [...foot,centre]){
   assert.ok(game.inside(x,z));
   for(const [y,b] of [[.43,z],x?[2.04,-43.1]:[2.86,-44.46]]){
     const projected=new T.Vector3(x,y,b).project(cam);
     assert.ok(Math.abs(projected.x)<.85&&Math.abs(projected.y)<.8);
     const caster=new T.Raycaster();caster.setFromCamera(projected,cam);
     const target=game.point(caster.ray);
     assert.ok(Math.hypot(target.x-x,target.z-z)<.1);
   }
 }
}
scene.traverse(o=>{
 if(o.isMesh){
   for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite),o.name);
   assert.ok(o.geometry.index.array.every(v=>v<o.geometry.attributes.position.count));
 }
});
console.log('Rose walk: two pollen orders, sunlight, resume, stillness and touch rays verified.')
