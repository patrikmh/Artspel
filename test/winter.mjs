import assert from 'node:assert/strict';
import * as T from 'three';
import {makeWinter} from '../src/winter.js';
import {makeRoute} from '../src/path.js';
import {goal,near,here} from '../src/story.js';
import {winterSites,firstSnow,readWinter,notch,onIce,meet} from '../src/december.js';
import {winterCamera,winterWalk,iceTarget} from '../src/winterWalk.js';
import {winterMap,winterNotes} from '../src/decemberBook.js';

const noop=()=>{},gradient=()=>({addColorStop:noop});
let overlay;
globalThis.document={body:{appendChild(node){overlay=node}},createElement(){
 const canvas={style:{},append:noop};
 const ctx=new Proxy({canvas,createLinearGradient:gradient,createRadialGradient:gradient,
   measureText:()=>({width:33}),createPattern:()=>({setTransform:noop})},{get:(v,k)=>v[k]??noop});
 canvas.getContext=()=>ctx;return canvas
}};
const scene=new T.Scene(),stage=makeWinter(scene,new T.Texture({width:1280,height:911}));
const s={x:firstSnow[0],z:firstSnow[1],world:3,discoveries:{},winter:readWinter()};
const spots=Object.entries(here(s)),map=winterMap(s);
assert.equal(spots.length,13);
const starts=spots.map(([id,p])=>{
 assert.ok(map.includes('data-id="'+id+'"'),id);
 const dest=makeRoute(3,stage.colliders,s,p).at(-1);
 assert.ok(dest,id);
 assert.equal(near({...s,...dest}),id);
 return [id,dest];
});
// A path around the inn can cut a corner between two unoccupied cells.
// Inspect the whole autopilot segment with the player's actual width.
let count=0;
for(const [from,spot] of starts)for(const [id,p] of spots){
 if(from===id)continue;
 const cursor={...spot,world:3};
 const route=makeRoute(3,stage.colliders,cursor,p);
 assert.ok(route.length,from+' to '+id);
 for(const step of route){
   const {x,z}=cursor,n=Math.ceil(Math.hypot(step.x-x,step.z-z)/.1);
   for(let j=1;j<=n;j++){
     cursor.x=x+(step.x-x)*j/n;cursor.z=z+(step.z-z)*j/n;
     assert.ok(!stage.colliders.some(b=>Math.abs(b.x-cursor.x)<.32+b.w/2&&Math.abs(b.z-cursor.z)<.32+b.d/2),from+' to '+id);
   }
 }
 assert.equal(near(cursor),id,from+' to '+id);
 count++;
}
const cam=new T.PerspectiveCamera(55,1,.05,580);
for(const aspect of [.44,.56,1,16/9,2.18]){
 cam.fov=aspect<.9?68:aspect>2?57:55;cam.aspect=aspect;cam.updateProjectionMatrix();
 for(const id of Object.keys(winterSites).filter(id=>id!=='gate'&&id!=='moment').concat('skate')){
   assert.ok(winterCamera(cam,id,stage.height));
   assert.ok(cam.matrixWorld.elements.every(Number.isFinite));
 }
 for(let i=1;i<=8;i++){
   const pin=new T.Vector3(...notch(i)).project(cam);
   assert.ok(Math.abs(pin.x)<.98&&Math.abs(pin.y)<.94,'skate '+aspect);
 }
 winterCamera(cam,'wheel',stage.height);
 for(let i=0;i<3;i++){
   const pin=new T.Vector3(23.87,i===1?4.19:3.54,4.61+i*1.51).project(cam);
   assert.ok(Math.abs(pin.x)<.98&&Math.abs(pin.y)<.94,'ice '+aspect);
   assert.equal(iceTarget(cam,pin.x,pin.y,0),i);
   assert.equal(iceTarget(cam,pin.x,pin.y,1<<i),-1);
 }
}
let choices,mode,saved;
const walk=winterWalk({s,cam,near,restore:noop,note:noop,back:()=>mode='play',show:m=>mode=m,
 panel:(a,b,c)=>choices=c,lines:()=>mode='dialogue',sound:{rustle:noop,crack:noop,portal:noop,toll:noop},
 teleport:(x,z)=>Object.assign(s,{x,z}),save:()=>saved=JSON.stringify(s.winter)});
const visit=id=>{walk.interact(id);stage.tick(4,s,cam)};
assert.equal(readWinter(null,true).track,8);
assert.equal(goal(s),'pieter');
visit('pieter');
assert.equal(goal(s),'moment');
visit('moment');
for(let i=1;i<=8;i++){
 [s.x,,s.z]=notch(i);assert.ok(onIce(s.x,s.z));
 walk.move();assert.equal(s.winter.track,i);
}
assert.equal(s.winter.skating,false);
assert.match(winterNotes(s),/korsade/);
visit('moment');walk.stopSkating();
assert.equal(readWinter(JSON.parse(saved)).track,8);
visit('child');assert.equal(goal(s),'hearth');
visit('hearth');assert.equal(goal(s),'child');
visit('child');assert.equal(goal(s),'pieter');
visit('pieter');choices[0][1]();
assert.equal(s.winter.end,'child');
assert.ok(s.discoveries[3]&&winterNotes(s).includes('fjädern'));
assert.equal(goal(s),'gate');
visit('church');choices[0][1]();
assert.equal(s.winter.day,2);assert.ok(!s.winter.coal&&!s.discoveries[3]);
visit('pieter');visit('supper');assert.equal(goal(s),'wheel');
visit('sluice');assert.equal(s.winter.mill,false);
visit('wheel');assert.equal(mode,'frost');assert.equal(overlay.hidden,false);
walk.key({code:'Digit3'});walk.key({code:'Digit3'});walk.key({code:'Escape'});
s.winter=readWinter(JSON.parse(saved));
assert.equal(s.winter.cracks,4);
visit('wheel');walk.key({code:'Numpad2'});walk.key({code:'Digit1'});
assert.equal(overlay.hidden,true);assert.equal(goal(s),'sluice');
visit('sluice');assert.equal(goal(s),'supper');
visit('supper');visit('hearth');visit('child');visit('pieter');
assert.equal(choices.length,3);choices[1][1]();
assert.equal(s.winter.end,'supper');assert.equal(meet(s.winter,'child'),false);
assert.deepEqual(readWinter(JSON.parse(saved)),s.winter);
assert.match(winterNotes(s),/Brödet/);
stage.tick(6,s,cam);
scene.traverse(o=>{
 const attr=o.geometry?.attributes.position;
 if(attr)assert.ok(attr.array.every(Number.isFinite),o.name);
});
console.log(count+' winter routes, map, skating, thaw, five window shapes, both endings, save and replay verified.');
