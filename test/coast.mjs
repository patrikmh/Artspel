import assert from 'node:assert/strict';
import {studyView} from '../src/sight.js';
import * as T from 'three';
import {findLetter,sendLetter,borrowShadow,approachDoor,arches,coastSites,coastLabel,conversation,crossHour,readHour} from '../src/hours.js';
import {coastNotes,coastMap} from '../src/coastJournal.js';
import {near,here,goal,hint} from '../src/story.js';
import {worldBounds,makeRoute} from '../src/path.js';
import {makeDream} from '../src/dream.js';

// The canvas stand-in only skips drawing the textures. Keep real Three.js
// geometry, ray picking, obstacle generation and walking calculations.
const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={createElement(){
 const canvas={};
 const ctx=new Proxy({canvas,createLinearGradient:gradient,createRadialGradient:gradient,
   measureText:()=>({width:33}),createPattern:()=>({setTransform:noop})},{get:(v,k)=>v[k]??noop});
 canvas.getContext=()=>ctx;return canvas
}};
const scene=new T.Scene(),camera=new T.PerspectiveCamera();
const texture=()=>new T.Texture({width:200,height:200});
const stage=makeDream(scene,texture(),texture(),texture());
const start={world:5,x:0,z:10,hour:readHour()};
const sites=Object.keys(here(start));
const bounds=worldBounds(5);
function blocked(x,z){
 return stage.colliders.some(b=>Math.abs(b.x-x)<b.w/2+.32&&Math.abs(b.z-z)<b.d/2+.32)
}

// The boat is optional at every stage, including the epilogue. Inspecting
// a sealed envelope reveals the watch but never changes the day or the goal.
for(const letter of [null,undefined,'1',NaN,4,-1])assert.equal(readHour({letter}).letter,0);
for(let phase=0;phase<=5;phase++){
 const q=readHour({phase}),s={...start,hour:q},target=goal(s);
 assert.equal(sendLetter(q),false);
 assert.equal(findLetter(q),'sealed');
 assert.ok(coastMap(s).includes('data-id="watch"'));
 assert.equal(sendLetter(q),false);
 q.watch=q.frozen=true;
 assert.equal(findLetter(q),'read');
 assert.ok(coastNotes(s).includes('jb-letter'));
 q.frozen=false;
 assert.equal(findLetter(q),'read','A kept letter can be reopened after restarting time');
 assert.deepEqual(readHour(JSON.parse(JSON.stringify(q))),q);
 const kept=conversation(q);
 q.frozen=true;
 assert.equal(sendLetter(q),true);
 assert.equal(q.frozen,false);
 assert.equal(sendLetter(q),false);
 assert.equal(findLetter(q),'sent');
 if(phase===4)assert.notDeepEqual(kept,conversation(q));
 assert.equal(goal(s),target);
 assert.deepEqual(readHour(JSON.parse(JSON.stringify(q))),q)
}
const normal=readHour();
assert.equal(normal.released,false);
for(const phase of [-1,6,'2',3.5,NaN,null])assert.equal(readHour({phase}).phase,0);
assert.equal(readHour({sky:4}).sky,1);
assert.equal(readHour({doors:255}).doors,7);
const legacy=readHour(undefined,true);
assert.equal(legacy.released,true,'Keep the sundial discovery from the earlier study');
assert.equal(goal({...start,hour:legacy,discoveries:{5:true}}),'moment','A previous discovery does not skip the portrait');
assert.equal(crossHour(normal,'dial'),null);
assert.deepEqual(normal,readHour());

const goals=['moment','dial','doors','tea','moment','lake'];
const cycle=['past','noon','future'];
assert.deepEqual(arches.map(a=>a.id),cycle);
for(const [phase,target] of goals.entries()){
 const s={...start,hour:readHour({phase})};
 assert.equal(goal(s),target);
 assert.ok(hint(s));
 assert.ok(conversation(s.hour).every(([name,en,sv])=>name&&en&&sv));
 assert.equal(s.hour.released,phase>=2);
 const map=coastMap(s);
 if(target==='doors'){
   assert.equal(here(s).doors,undefined);
   for(const id of cycle)assert.ok(map.includes('current" data-id="'+id+'"'));
 }else assert.ok(here(s)[target]);
 assert.ok(!map.includes('data-id="watch"'));
 s.hour.watch=s.hour.frozen=true;
 assert.ok(coastMap(s).includes('data-id="watch"'));
 assert.notEqual(coastLabel(s,'watch'),coastSites.watch[2]);
 for(const [i,id] of cycle.entries()){
   const q=readHour(s.hour),out=crossHour(q,id);
   const exit=arches[(i+1)%3],advance=phase===2&&id==='future';
   assert.equal(q.sky,(i+1)%3);
   assert.equal(q.doors,1<<i);
   assert.deepEqual([out.x,out.z],exit.exit);
   assert.equal(out.title,exit.title);
   assert.ok(Number.isFinite(out.yaw));
   assert.equal(out.arrived,advance);
   assert.equal(q.phase,phase===3&&id!=='future'?2:phase+Number(advance));
   assert.deepEqual(readHour(JSON.parse(JSON.stringify(q))),q)
 }
}
for(const sky of [0,1,2]){
 const q=readHour({phase:1,sky});
 borrowShadow(q);
 assert.equal(q.released,true);
 assert.equal(q.phase,sky===0?3:2,'Recognise a day reached before speaking to the portrait')
}
const retry=readHour({phase:2});
for(const id of ['past','noon','past','future','future'])crossHour(retry,id);
assert.equal(retry.phase,3);
assert.equal(retry.doors,7);
crossHour(retry,'noon');
assert.equal(retry.phase,2,'Leaving yesterday closes the knife until you return');
assert.equal(goal({...start,hour:retry}),'doors');
assert.match(hint({...start,hour:retry}),/sketchbook/);
crossHour(retry,'future');
assert.equal(retry.phase,3);
assert.equal(readHour({phase:3,sky:1}).phase,2);
for(const a of arches){
 const hit=stage.colliders.find(b=>b.door===a.id);
 const x=a.x-Math.sign(a.x)*(hit.w/2+.33),z=a.z;
 assert.equal(approachDoor(hit,x,z,Math.sign(a.x),0),a.id,'Approach '+a.id+' from the side');
 assert.equal(approachDoor(hit,x,z,0,1),null,'Glancing pass');
 assert.equal(approachDoor(hit,x,z,-Math.sign(a.x),0),null,'Walking away');
 assert.equal(approachDoor({},x,z,1,0),null,'Other obstacle')
}

// Reach every location from the entry, from every other location and from
// all three portal exits. Start at the reachable edge, never inside a prop.
function stand({x,z},label){
 assert.ok(Math.abs(x)<=bounds.x&&z>=bounds.top&&z<=bounds.bottom,label+' out of bounds');
 assert.ok(!blocked(x,z),label+' blocked at '+x+', '+z);
 assert.ok(stage.height(x,z)>-.55,label+' under water')
}
let routes=0;
function walk(source,from,id){
 const path=makeRoute(5,stage.colliders,source,here(start)[id]);
 const label=from+' → '+id;
 assert.ok(path.length||near(source)===id,'Missing path '+label);
 const s={...source};
 for(const target of path){
   const {x,z}=s,dx=target.x-x,dz=target.z-z;
   const n=Math.max(1,Math.ceil(25*Math.hypot(dx,dz)));
   for(let j=1;j<=n;j++){
     s.x=x+dx*j/n;s.z=z+dz*j/n;stand(s,label)
   }
 }
 assert.equal(near(s),id,label);
 routes++;
 return s
}
const sources={};
stand(start,'entry');
for(const id of sites)sources[id]=walk(start,'entry',id);
for(const {id,exit:[x,z]} of arches)sources['exit-'+id]={...start,x,z};
for(const [from,source] of Object.entries(sources)){
 stand(source,from);
 for(const id of sites)if(from!==id)walk(source,from,id)
}

// Direct rays at the portrait and doors, with downward rays for low objects.
// Test both arrangements of the arches and the artist's signature.
const approach=new T.PerspectiveCamera(54,1.6,.05,580);
approach.position.set(3.134,2.069,15.09);
approach.lookAt(3.134,1.3,7.3);
approach.updateMatrixWorld();
stage.tick(0,{phase:0,x:4.7,z:10,still:true},approach);
scene.updateMatrixWorld();
const portrait=scene.getObjectByName('Salvador Dalí').getWorldPosition(new T.Vector3());
const sight=new T.Raycaster(approach.position,portrait.sub(approach.position).normalize());
assert.equal(stage.pickSite(sight),'moment','The glow around the sundial must not intercept taps on the portrait');
let picked=1;
for(const phase of [0,5]){
 stage.tick(5,{phase,still:true},camera);scene.updateMatrixWorld();
 assert.equal(scene.getObjectByName('Signaturen').visible,phase!==5);
 for(const id of sites){
   if(id==='gate')continue; // The museum frame uses the common threshold.
   const [x,z]=coastSites[id],y=stage.height(x,z);
   const face=id==='moment'||cycle.includes(id);
   const ray=face?new T.Raycaster(new T.Vector3(x,y+2.4,z+5),new T.Vector3(0,0,-1)):
     new T.Raycaster(new T.Vector3(x,y+8,z),new T.Vector3(0,-1,0));
   picked++;assert.equal(stage.pickSite(ray),id,'Picking '+id+' at phase '+phase)
 }
}
for(const sky of [0,1,2]){
 stage.tick(7,{phase:sky===0?3:2,sky,still:true},camera);
 assert.equal(scene.getObjectByName('The tea rises').visible,sky===0);
 assert.equal(scene.getObjectByName('The tea falls').visible,sky===2);
 assert.ok(scene.getObjectByName('Drops in time').visible)
}
stage.tick(8,{phase:4,sky:0,still:true},camera);
for(const n of ['The crack in the china','Hot tea'])assert.ok(scene.getObjectByName(n).visible);
for(const n of ['The tea rises','The tea falls','Drops in time'])assert.ok(!scene.getObjectByName(n).visible);
stage.tick(8.1,{phase:5},camera);
assert.ok(scene.getObjectByName('Den sista minuten').visible);
stage.tick(8.2,{phase:5,still:true},camera);
assert.ok(scene.getObjectByName('En enda minut').visible);
assert.ok(!scene.getObjectByName('Den sista minuten').visible);
const [bx,bz]=coastSites.boat;
const post=scene.getObjectByName('Brevet från Gala');
const rest=post.position.y;
stage.tick(9,{phase:1,letter:1,frozen:true,still:true},camera);
assert.ok(post.position.y>rest+.77);
assert.ok(scene.getObjectByName('Steg före fågeln').visible);
stage.tick(9.2,{phase:1,letter:2,reading:true,still:true},camera);
assert.ok(scene.getObjectByName('Galas brevpapper').visible);
assert.ok(!scene.getObjectByName('Steg före fågeln').visible);
stage.tick(10,{phase:1,letter:3,still:true},camera);
assert.ok(!scene.getObjectByName('Galas brevpapper').visible);
assert.ok(scene.getObjectByName('Galas brevduvor').visible);
assert.ok(post.position.y>rest+4.5);
assert.ok(!blocked(bx,bz));
assert.ok(makeRoute(5,stage.colliders,start,coastSites.boat).length);
stage.tick(10.3,readHour(),camera);
assert.ok(blocked(bx,bz),'The beached hull is solid again on a replay');
assert.equal(post.position.y,rest);
assert.ok(!scene.getObjectByName('Galas brevduvor').visible);
// The load-time position check runs before the first animation frame.
const reloadedScene=new T.Scene();
const saved=readHour({phase:4,letter:3,sky:0,watch:true,released:true});
const reloaded=makeDream(reloadedScene,texture(),texture(),texture(),undefined,saved);
assert.ok(!reloaded.colliders.some(b=>b.x===bx&&b.z===bz),'A save under the departed boat must not send the player back to the entrance');
assert.ok(reloadedScene.getObjectByName('Brevet från Gala').position.y>rest+4.5,'The boat is already airborne when resuming');
// Pick real 3D geometry with the same rays used in the canvas. Test
// portrait, phone landscape and desktop with the camera at each stop.
for(const aspect of [390/844,844/390,16/9]){
 const cam=new T.PerspectiveCamera(aspect<.9?68:aspect>2?57:55,aspect,.05,580);
 function find(id,q,obj,offset=0){
   studyView(cam,id,q);
   stage.tick(11,{...q,still:true,study:id},cam);scene.updateMatrixWorld();
   const pt=scene.getObjectByName(obj).localToWorld(new T.Vector3(0,offset,0)).project(cam);
   assert.ok(Math.abs(pt.x)<1&&Math.abs(pt.y)<1,obj+' out of frame');
   const ray=new T.Raycaster();ray.setFromCamera(pt,cam);
   picked++;
   return stage.pickStudy(ray,id)
 }
 for(const noon of [0,1,2]){
   assert.equal(find('obelisk',readHour({noon}),'Solens grepp').step,2)
 }
 for(const track of ['', 'bggb', 'bggbbbgggbbbgg']){
   const q=readHour({track});
   for(let j=0;j<6;j++){
     const hit=find('sails',q,'Mariposa '+(j+1),.85);
     const pos=[...q.wire].map((c,k)=>c===(j<3?'b':'g')?k:-1).filter(k=>k!==-1);
     assert.deepEqual(hit,{id:'sails',perch:pos[j%3],step:j<3?0:1})
   }
 }
}
delete globalThis.document;
console.log('Dalí verified: legacy save, six phases, 18 door choices, Gala’s letter, '+picked+' picks and '+routes+' shore routes.');
