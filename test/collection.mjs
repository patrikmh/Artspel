import {clearView} from '../src/framing.js';
import assert from 'node:assert/strict';
import * as T from 'three';
import {works,slots,slotWorld,slotFor} from '../src/works.js';
import {here,near,goal,story} from '../src/story.js';
import {readHour} from '../src/hours.js';
import {makeRoute} from '../src/path.js';
import {makeMuseum} from '../src/museum.js';
import {makeMonet} from '../src/monet.js';
import {makeWinter} from '../src/winter.js';
import {makeBoogie} from '../src/boogie.js';
import {makeDream} from '../src/dream.js';
import {makeFigure} from '../src/figure.js';
import {threshold} from '../src/passage.js';
const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={createElement(){
 const canvas={};
 const ctx=new Proxy({canvas,createLinearGradient:gradient,createRadialGradient:gradient,
   measureText:()=>({width:33}),createPattern:()=>({setTransform:noop})},{get:(v,k)=>v[k]??noop});
 canvas.getContext=()=>ctx;return canvas
}};
const camera=new T.PerspectiveCamera(),hero=makeFigure();
const textures=works.map(()=>new T.Texture({width:200,height:200}));
const gallery=new T.Scene(),museum=makeMuseum(gallery,textures[1],textures.slice(2));
const checkRoute=(s,stage,id)=>{
 const p=here(s)[id],path=makeRoute(s.world,stage.colliders,s,p);
 assert.ok(path.length||near(s)===id,'Missing path to '+id);
 for(const step of path){
   const x0=s.x,z0=s.z;
   for(let j=1;j<=50;j++){
     s.x=x0+(step.x-x0)*j/50;s.z=z0+(step.z-z0)*j/50;
     for(const b of stage.colliders)assert.ok(Math.abs(s.x-b.x)>=b.w/2+.32||Math.abs(s.z-b.z)>=b.d/2+.32,'Collision on '+s.world+' to '+id)
   }
 }
 assert.equal(near(s),id);
};
for(let changes=0;changes<8;changes++){
 museum.change(changes);
 for(const slot of slots){
   const s={world:0,x:0,z:6.4,changes};
   const w=slotWorld(slot,s);
   assert.equal(slotFor(w,s),slot);
   assert.equal(here(s)[slot][2],works[w].title);
   const screen=gallery.children.find(o=>o.userData.galleryArt===slots.indexOf(slot)+1);
   assert.equal(screen.material.map,textures[w]);
   checkRoute(s,museum,slot);
   let entered;
   story({s,enter:id=>entered=id})(slot);assert.equal(entered,w)
 }
}
for(const world of [2,3,4,5]){
 const s={x:0,z:world===4?0:10,world,discoveries:{}};
 const scene=new T.Scene(),build=[null,null,makeMonet,makeWinter,makeBoogie,makeDream][world];
 const stage=build(scene,textures[world]);
 if(world===5){
   const group=scene.getObjectByName('En hand som håller kvar en annan');
   const {position,color}=group.geometry.attributes;
   assert.ok(position.count>0&&position.count===color.count);
   assert.ok(position.array.every(Number.isFinite));
   assert.ok(group.geometry.index.array.every(i=>i<position.count));
   // Do not let the camera sit inside the watch at the foot of the tree.
   assert.ok(clearView(stage.cameraObstacles,-5.7,6.6,1,-5.1,.52,5)*5.1<.63);
 }
 if(world===4){
   // Static blocks and painted streets reach past all four playable edges.
   const corners=new Set();
   for(const mesh of scene.children){
     if(mesh.name!=='Kvarter')continue;
     const a=mesh.geometry.attributes.position;
     for(let i=0;i<a.count;i++){
       const x=a.getX(i),z=a.getZ(i);
       if(Math.abs(x)>62&&Math.abs(z)>55)corners.add(Math.sign(x)+','+Math.sign(z));
     }
   }
   assert.equal(corners.size,4)
 }
 const update=threshold(scene,stage,world);
 scene.add(hero.root);hero.style(world,0x952434);
 assert.equal(goal(s),'moment');
 checkRoute(s,stage,'moment');s.discoveries[world]=true;
 if(world===5){
   // A previous completion still leaves the new plain to explore.
   assert.equal(goal(s),'lake');
   s.hour=readHour({phase:5,necks:[2,1,0],drawers:4,noon:1,stride:2,gaze:3,level:1,awakened:true});
   assert.equal(goal(s),'moment');
   s.hour.farewell=true
 }
 assert.equal(goal(s),'gate');
 for(const awake of [true,false,true]){
   const t=awake?8:4;
   hero.root.position.set(s.x,stage.height(s.x,s.z),s.z);
   hero.tick(t,.042,2,1,'walk');stage.tick(t,{...s,speed:2,awake},camera);update(camera);
   scene.updateMatrixWorld();
   scene.traverseVisible(o=>{
    if(!o.isMesh)return;
    for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
    assert.ok(o.matrixWorld.elements.every(Number.isFinite))
   })
 }
 checkRoute(s,stage,'gate')
}
console.log('32 wall changes, 4 round trips, hero and interaction states verified.');
