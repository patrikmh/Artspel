import assert from 'node:assert/strict';
import * as T from 'three';
import {makeHeron} from '../src/heron.js';

const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1.5,.05,580);
camera.position.set(7,3.8,10);
camera.lookAt(6.1,-.38,1.8);
camera.updateMatrixWorld();
const update=makeHeron(scene),flight={thread:0,liberated:false},s={garden:{flight}};
const tick=t=>{update(t,s,camera);scene.updateMatrixWorld()};
const bird=scene.getObjectByName('Le héron'),reflection=scene.getObjectByName('Reflet · Héron');
const glaze=scene.getObjectByName('Les éclats du héron');
tick(0);
assert(!bird.visible&&glaze.visible&&reflection.visible);
assert(reflection.children.filter(m=>m.visible).length>5);
const ink=reflection.children[0].material;
const cold=ink.color.r;
flight.thread=1;tick(1);assert(ink.color.r>cold);
flight.thread=2;s.x=6.3;s.z=2.7;s.speed=0;s.garden.light=1;tick(1.25);
const warm=scene.getObjectByName('Contre-jour · corail'),cool=scene.getObjectByName('Contre-jour · bleu');
assert(warm.visible&&cool.visible&&warm.position.x>cool.position.x);
s.z=6.3;s.speed=2;tick(1.51);assert(warm.visible);
s.speed=0;tick(1.7);assert(!warm.visible&&!cool.visible);
s.garden.light=0;tick(1.81);assert(warm.visible);
flight.liberated=true;tick(2);
assert(bird.visible&&!glaze.visible&&bird.position.y<0);
for(let i=1;i<=240;i++){
 tick(2+i/30);
 for(const m of reflection.children){
   const source=m.userData.reflectedSource;
   assert.equal(source.geometry,m.geometry);
   if(m.visible&&i>30)assert(Math.abs(source.matrixWorld.elements[13]+m.matrixWorld.elements[13])<.0001);
 }
 if(i===90)assert(bird.position.x<4&&bird.position.y>1);
}
assert(bird.position.distanceTo(new T.Vector3(6.3,0,1.8))<.001);
const neck=bird.getObjectByName('Gorge').geometry.attributes.position;
const still=neck.version;
tick(15);assert(neck.version>still&&neck.array.every(Number.isFinite));
s.study={};tick(16);
assert(!bird.visible&&!reflection.visible&&!glaze.visible);
s.study=null;s.reduced=true;tick(40);
assert(bird.visible&&bird.position.y===0);
console.log('Heron: water, flight, landing, preening and reduced motion OK');
