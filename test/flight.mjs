import assert from 'node:assert/strict';
import * as T from 'three';
import {pondWalk,pondPose,quills} from '../src/flight.js';
import {paintSillage} from '../src/sillage.js';
import {gardenGoal} from '../src/giverny.js';
import {heronHint} from '../src/plumePage.js';

for(const order of [['coral','blue'],['blue','coral']]){
 let a={studies:{moment:{},roses:{},table:{},pont:{}}},step=pondWalk();
 const at=(key,hour=quills[key].hour,speed=0,watch=true)=>{
   a.light=hour;const p=quills[key];return step(a,p.x,p.z,speed,.05,watch)
 };
 assert.equal(gardenGoal({giverny:a}),'heron');
 assert.equal(at(order[0],1),undefined);
 assert.equal(at(order[0],undefined,0,false),undefined);
 assert.equal(a.flight,undefined);
 assert.equal(at(order[0]),order[0]);
 assert.equal(step(a,0,10,1,.05),'washed');
 assert.ok(!a.flight.carry&&!a.flight.thread);
 for(let i=0;i<2;i++){
   const name=order[i];
   assert.equal(at(name),name);
   for(let j=0;j<175;j++)step(a,5+Math.cos(j*.27),4.6+Math.sin(j*.27),2,.05);
   assert.equal(at('breast',1),'pale');
   assert.equal(at('breast',2,1.3),undefined);
   a=JSON.parse(JSON.stringify(a));step=pondWalk();
   assert.equal(at('breast'),i?'wings':'fixed');
   assert.equal(a.flight.thread,i+1);
   const p=a.flight[name];
   assert.ok(p.length<=128&&p.length>30);
   assert.deepEqual(p[0],[quills[name].x,quills[name].z]);
   assert.deepEqual(p.at(-1),[6.3,2.7]);
   assert.equal(at(name),undefined);
   assert.equal(a.flight.carry,null);
   assert.equal(step(a,6.3,6,0,2),undefined);
   assert.equal(a.flight[name],p);
   assert.ok(heronHint(a,3).length>20)
 }
 a.light=1;
 assert.equal(step(a,6.3,4,0,2),undefined);
 assert.equal(step(a,6.3,6,0,1.5),undefined);
 assert.equal(step(a,6.3,6,.5,.1),undefined);
 assert.equal(step(a,6.3,6,0,1.5),undefined);
 assert.equal(step(a,6.3,6,0,.1),'flight');
 assert.equal(step(a,6.3,6,0,2),undefined);
 assert.equal(gardenGoal({giverny:a}),'gate');
 const scene=new T.Scene(),ink=paintSillage(scene,{sample:()=>0});
 ink(0,{garden:a});
 assert.equal(scene.getObjectByName('Plume · coral').visible,false);
 assert.equal(scene.getObjectByName('Sillage · blue').visible,true);
 ink(1,{garden:a,study:'moment'});
 assert.equal(scene.getObjectByName('Sillage · blue').visible,false);
 for(const m of scene.children){
   const {position,color}=m.geometry.attributes;
   assert.ok(position.array.every(Number.isFinite)&&color.array.every(Number.isFinite));
   assert.ok(m.geometry.index.array.every(i=>i<position.count))
 }
}
// Replaying a saved line must give exactly the same bristle marks as
// painting it live, also after shortening the recorded line.
{
 const scene=new T.Scene(),ink=paintSillage(scene,{sample:()=>0}),trail=[[3.15,4.7]];
 const f={carry:'blue',trail},s={garden:{flight:f}};
 for(let i=1;i<=15;i++){trail.push([3.15+i*.2,4.7-i*.1]);ink(i,s)}
 const mesh=scene.getObjectByName('Sillage · blue');
 const saved=mesh.geometry.attributes.position.array.slice();
 ink(16,structuredClone(s));
 assert.deepEqual(mesh.geometry.attributes.position.array,saved);
 trail.splice(6,10);ink(17,s);
 assert.ok(mesh.geometry.attributes.position.array.slice(5*9*12).every(n=>n===0))
}
for(const aspect of [390/844,1,16/9,2.2]){
 const c=new T.PerspectiveCamera(aspect<.9?68:55,aspect,.05,580);
 pondPose(c);
 for(const {x,z} of Object.values(quills)){
   const v=new T.Vector3(x,0,z).project(c);
   assert.ok(Math.abs(v.x)<.8&&Math.abs(v.y)<.69);
   const ray=new T.Raycaster();ray.setFromCamera(v,c);
   const hit=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0)),new T.Vector3());
   assert.ok(Math.hypot(hit.x-x,hit.z-z)<.001)
 }
}
console.log('Hägern · both orders, unfinished strokes, quiet water, raycasting and old saves verified.')
