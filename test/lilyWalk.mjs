import assert from 'node:assert/strict';
import * as T from 'three';
import {makeLilyWalk} from '../src/lilyWalk.js';
import {recordStudy} from '../src/giverny.js';
const scene=new T.Scene(),water={strike(){},sample:()=>.014},cam=new T.PerspectiveCamera(55,1.56,.05,580);
const game=makeLilyWalk(scene,water);
const C=[-2.7,3],S=[-.22,1.48],E=[-3.72,4.99];
for(const [w,h] of [[1080,745],[390,844],[844,390],[360,740]]){
 cam.aspect=w/h;cam.fov=w<h?68:55;cam.updateProjectionMatrix();game.camera(cam);
 const a={light:2};
 for(const [x,z] of [C,S,E,game.arrival,[-4.12,3],[-1.28,3],[-2.7,1.58],[-2.7,4.42]]){
   const screen=new T.Vector3(x,0,z).project(cam);
   assert.ok(Math.abs(screen.x)<.88&&Math.abs(screen.y)<.82);
   const ray=new T.Raycaster();ray.setFromCamera(screen,cam);
   const p=game.point(ray.ray,a);
   assert.ok(Math.hypot(p.x-x,p.z-z)<.001);assert.ok(game.inside(p.x,p.z))
 }
}
for(const order of [[0,3],[3,0]]){
 let a={light:1};
 const steps=(side,offset=0)=>{
   let found;
   for(let j=0;j<=32;j++){
     const v=-1.52+j*3.04/32+offset;
     const x=C[0]+(side===0?1:-1)*Math.cos(v)*1.44,z=C[1]+Math.sin(v)*1.44;
     const press=game.step(a,{x,z,speed:1.04});
     if(press?.result){found=press.result;break}
   }
   game.render(10,{garden:a},cam);
   return found
 };
 assert.equal(steps(order[0]),undefined);
 a.light=order[0];
 assert.equal(steps(order[1]),undefined);
 assert.equal(steps(order[0]),undefined);
 assert.equal(steps(order[0]),undefined);
 a=structuredClone(a);a.light=order[1];
 const hit=steps(order[1]);
 assert.equal(hit.method,'leaf');assert.ok(hit.strokes.length);
 const s={giverny:a};assert.ok(recordStudy(s,'moment',hit,a.light));
 assert.equal(steps(order[0]),undefined);
 game.render(12,{garden:a},cam);
 assert.ok(scene.children.every(m=>!m.visible));
}
for(const hour of [2,3]){
 let a={light:1};
 const run=(end,start=end)=>{
   let done;
   for(let j=0;j<=38;j++){
     const x=start[0]+(end[0]-start[0])*j/38,z=start[1]+(end[1]-start[1])*j/38;
     const event=game.step(a,{x,z,speed:1.4});
     game.render(j/20,{garden:a},cam);
     if(event?.result){done=event.result;break}
   }
   return done
 };
 run(S);assert.ok(!a.openAir?.moment?.sun);
 a.light=hour;run(S);
 assert.equal(a.openAir.moment.sun,1);
 run(E,S);
 assert.equal(a.openAir.moment.sun,hour);
 a=structuredClone(a);
 if(hour===2){
   assert.equal(run(C,E),undefined);
   a.light=3;assert.equal(run(C),undefined);run(E,C)
 }
 const done=run(C,E);assert.equal(done.method,'sun');
 assert.ok(done.strokes[0].length>5);
 assert.ok(done.strokes.flat(2).every(u=>u>=0&&u<=1));
 for(const n of [1,2,3])assert.ok(game.hint(a,n).length>5)
}
game.render(0,{garden:{light:2},study:'moment'},cam);
for(const m of scene.children){
 assert.ok(!m.visible);
 assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
 assert.ok(m.geometry.attributes.color.array.every(Number.isFinite));
}
console.log('Vingarna · two sun routes, leaf in either order, wet paint, save/resume, four camera sizes.');
