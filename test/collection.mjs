import {clearView} from '../src/framing.js';
import assert from 'node:assert/strict';
import * as T from 'three';
import {works,slots,slotWorld,slotFor} from '../src/works.js';
import {here,near,goal,story} from '../src/story.js';
import {readHour} from '../src/hours.js';
import {approachBloom,bedViewpoint,recordStudy,visit,gardenGoal,gardenHint,stops,nextLight,hours} from '../src/giverny.js';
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
 const p=(s.world===2&&bedViewpoint(id))||here(s)[id],path=makeRoute(s.world,stage.colliders,s,p);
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
 if(world===2){
   assert.deepEqual(Object.keys(here(s)),Object.keys(stops));
   // The actual paths between the small clues have to clear trellises,
   // low railings, beds and the table with the same radius as the avatar.
   const sweeps={
     moment:[[-.22,1.48],[-3.72,4.99],[-2.7,3]],
     pont:[[-3.42,-6],[5.7,-6],[2.28,-6]],
     roses:[[-1.78,-41],[1.78,-41],[0,-43.45],[-1.78,-41]],
     table:[[-17.07,-62.12],[-12.97,-62.12],[-15,-62.12],[-14.05,-66.19]]
   };
   for(const [id,w] of Object.entries(stage.walks)){
     let [x0,z0]=w.arrival;
     for(const [x1,z1] of sweeps[id]){
       for(let j=0;j<=60;j++){
         const x=x0+(x1-x0)*j/60,z=z0+(z1-z0)*j/60;
         assert.ok(w.inside(x,z));
         for(const b of stage.colliders)assert.ok(Math.abs(x-b.x)>=b.w/2+.32||Math.abs(z-b.z)>=b.d/2+.32,'Blocked clue at '+[id,x,z])
       }
       x0=x1;z0=z1
     }
     for(const prev of Object.values(stage.walks)){
       if(w===prev)continue;
       const [x,z]=prev.arrival;
       const path=makeRoute(2,stage.colliders,{x,z},w.arrival);
       assert.ok(path.length&&w.inside(path.at(-1).x,path.at(-1).z),'Walk to '+id);
     }
   }
   scene.traverse(o=>{
     if(!o.isMesh)return;
     const g=o.geometry,attributes=g.attributes,n=attributes.position.count;
     assert.ok(n<=350000,'Software renderer vertex limit: '+o.name);
     for(const a of Object.values(attributes)){
       assert.equal(a.count,n,o.name);assert.ok(a.array.every(Number.isFinite),o.name);
     }
     if(g.index)assert.ok(g.index.array.every(i=>i<n),o.name);
   });
   const arch=scene.getObjectByName('Le pont japonais');
   const reflection=scene.getObjectByName('Reflet · Le pont japonais');
   assert.equal(arch.geometry,reflection.geometry);assert.equal(reflection.layers.mask,16);
   assert.ok(stage.wet(0,10)&&!stage.wet(0,-6)&&!stage.wet(0,-23));
   assert.ok(stage.height(0,-6)>2.7&&stage.height(0,-51)>.3);
   const spot={...s,giverny:{}};
   // A previous visit is not a solution. In particular older saves can
   // return to the first study without losing their discoveries.
   const old={...s,giverny:{pont:true,roses:true,salon:true},discoveries:{2:true}};
   assert.equal(gardenGoal(old),'moment');
   assert.equal(recordStudy(old,'table',{},0),false);
   assert.ok(recordStudy(spot,'moment',{method:'leaf'},0));
   for(const id of ['pont','roses','salon']){
     if(id==='roses'){
       assert.equal(goal(spot),'east');
       assert.equal(recordStudy(spot,'roses',{first:'korall'},2),false);
       assert.equal(approachBloom(spot.giverny,'east'),'bud');
       spot.giverny.light=0;checkRoute(spot,stage,'east');
       assert.equal(approachBloom(spot.giverny,'east'),'bloom');
       assert.equal(goal(spot),'west');
       spot.giverny.light=3;checkRoute(spot,stage,'west');
       assert.equal(approachBloom(spot.giverny,'west'),'bloom')
     }
     if(id!=='salon')assert.equal(goal(spot),id);
     checkRoute(spot,stage,id);
     assert.ok(visit(spot,id));
     if(id!=='salon')assert.ok(recordStudy(spot,id,id==='pont'?{trace:2.4}:{first:'korall'},spot.giverny.light));
     assert.ok(gardenHint(spot));
   }
   for(const id of ['table','east','west','gate','pont','moment','roses','gate']){
     checkRoute(spot,stage,id);
   }
   for(const [a,[x,z]] of Object.entries(here(s)))for(const b of Object.keys(stops)){
     if(a!==b)checkRoute({...s,x,z},stage,b)
   }
   assert.equal(gardenGoal(spot),'table');
   assert.ok(recordStudy(spot,'table',{water:true,strokes:[[[.75,.7],[.78,.76],[.8,.72]]]},3));
   assert.equal(gardenGoal(spot),'heron');
   spot.giverny.flight={liberated:true,thread:2};
   assert.equal(gardenGoal(spot),'gate');
   assert.equal(spot.giverny.light,3);
   for(const light of [1,0,2,3]){
     visit(spot,'salon');assert.equal(spot.giverny.light,light);
     stage.tick(light+1,{...spot,garden:spot.giverny,reduced:true},camera);
     const blend=scene.userData.giverny;
     assert.deepEqual(blend.toArray(),[+(light===1),+(light===2),+(light===3)]);
   }
   // Relight a completely frozen frame, with no simulation step between
   // hours. Returning to the first light must not accumulate dye or motion.
   const sky=scene.getObjectByName('Luft'),waterSky=scene.getObjectByName('Reflet · Luft');
   assert.equal(waterSky.geometry,sky.geometry);
   assert.equal(waterSky.layers.mask,16);
   const full=camera.userData.still;
   camera.userData.still=1;
   const frames=[],sun=scene.children.find(o=>o.isDirectionalLight);
   for(const light of [...hours,hours[0]]){
     assert.equal(nextLight(nextLight(light),-1),light);
     const study={...spot,garden:{light},reduced:false};
     stage.tick(4,study,camera);
     assert.deepEqual(scene.userData.giverny.toArray(),[+(light===1),+(light===2),+(light===3)]);
     assert.ok(stage.light.equals(scene.userData.pond.uniforms.hour.value));
     const snapshot={bridge:arch.geometry.attributes.color.array.slice(0,240),
        cloud:sky.geometry.attributes.color.array.slice(10040,10240),x:sun.position.x,z:sun.position.z};
     if(frames.length===4)assert.deepEqual(snapshot,frames[0]);
     else for(const previous of frames){
       assert.notDeepEqual(snapshot.bridge,previous.bridge);
       assert.notDeepEqual(snapshot.cloud,previous.cloud);
       assert.notEqual(snapshot.x,previous.x);
     }
     frames.push(snapshot);
   }
   camera.userData.still=full;
   console.log('Four distinct lights and reflection layers verified at fixed simulation time.');
   assert.equal(goal(JSON.parse(JSON.stringify(spot))),'gate');
   console.log('Giverny: 72 pairs of destinations, reflection, light, approach and return verified.');
 }else assert.equal(goal(s),'gate');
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
