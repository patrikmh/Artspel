// node test/paths.mjs
import * as T from 'three';
import { strict as assert } from 'node:assert';
import { makeValley } from '../src/valley.js';
import { makeLandmarks } from '../src/landmarks.js';
import { makeRoute, waypointRadius } from '../src/path.js';
import { near, places } from '../src/story.js';
import { cast } from '../src/cast.js';
import { relics } from '../src/reveries.js';

// The only DOM dependency of the geometry builders is procedural canvas paint.
globalThis.document = {
  createElement(type) {
    assert.equal(type, 'canvas');
    const noop = () => {};
    const gradient = () => ({ addColorStop: noop });
    const canvas = {};
    const ctx = new Proxy({ canvas, createLinearGradient: gradient, createRadialGradient: gradient }, {
      get: (target, key) => target[key] ?? noop
    });
    canvas.getContext = () => ctx;
    return canvas;
  }
};
const { details } = await import('../src/objects.js');
const scene = new T.Scene();
const mountains = new T.Texture();
const valley = makeValley(scene, new T.Texture(), false, mountains);
const ranges = scene.children.filter(m => m.name === 'Les Alpilles');
assert.equal(ranges.length, 3);
for (const mesh of ranges) {
  assert.equal(mesh.material.map, mountains);
  assert.ok(mesh.geometry.attributes.uv.array.every(Number.isFinite));
}
const updateObjects = details(scene, valley, new T.Texture());  // adds easel, table and lamp colliders
makeLandmarks(scene, valley);
delete globalThis.document;

// The river and village share a scene. Exercise the painted window and the
// moving pools of lamplight both before and after restoring an earlier save.
const camera = new T.PerspectiveCamera(55, 1.5, .05, 580);
camera.position.set(3.2, 2, -6.5);
camera.lookAt(6.3, 1.8, -6.5);
camera.updateMatrixWorld();
for (const [t, light] of [[0, false], [1, true], [2, false]]) {
  const state = {world:1, x:4, z:-6.5, art:[], light};
  valley.tick(t, state, camera);
  updateObjects(t, state, -1, camera);
  for (const name of ['Ljus under fönstret', 'Lyktsken']) {
    assert.equal(scene.getObjectByName(name).visible, light);
  }
  for (const name of ['Window in oil', 'Raised edges', 'The back of a brushstroke', 'Kring ljusen', 'Two flames', 'Irises in the wind', 'The lie of the leaves', 'Wind over the field']) {
    const mesh = scene.getObjectByName(name);
    assert.ok(mesh?.geometry.attributes.position.count > 0, name);
    for (const [key, attr] of Object.entries(mesh.geometry.attributes)) {
      assert.ok(attr.array.every(Number.isFinite), name + ' ' + key);
    }
  }
}
// Each neighbour must return to the detailed model after stepping away.
for (const name of ['The woman by the well', 'The orange picker', 'The sunflower']) {
  const root = scene.getObjectByName(name);
  const study = distance => {
    camera.position.copy(root.position);
    camera.position.z += distance;
    updateObjects(1, { world:1, x:4, z:-6.5, art:[] }, -1, camera);
    return root.children[0].geometry.attributes.position.count;
  };
  const full = study(2), far = study(22);
  assert.ok(full > far && far > 0, name);
  assert.equal(study(17), far);
  assert.equal(study(14), full);
}
// The reflected arch releases a boat. Undo removes just that boat.
const boat=scene.getObjectByName('Lyktan på vattnet');
const onBridge={world:1,x:26,z:-13,art:[{tag:'bridge'}]};
updateObjects(3,onBridge,-1,camera);
assert.ok(boat.visible);
const launch=boat.position.z;
updateObjects(10,onBridge,-1,camera);
assert.ok(boat.position.z<launch-4);
assert.ok(Math.abs(boat.position.x-valley.riverX(boat.position.z))<.001);
updateObjects(17,onBridge,-1,camera);
assert.ok(boat.position.z < -27);
updateObjects(18,{...onBridge,art:[]},-1,camera);
assert.ok(!boat.visible);

const obstacles = valley.colliders;
const blocked = (x,z) => obstacles.some(o => Math.abs(o.x-x) < o.w*.5+.32 && Math.abs(o.z-z) < o.d*.5+.32);
const start = {x: 0, z: 22, world: 1};
const ids = Object.keys(places);

// main.js move() checks X and Z independently, accepts .10 m at turns and .44 m at
// the destination. It splits slow frames into substeps of at most .05 s.
// Arrivals here are fed back as starts instead of teleporting through props.
let walked=0;
function walk(source, from, id, dt) {
  const pos={...source};
  const route=makeRoute(1, obstacles, pos, places[id]);
  const fault = reason => assert.fail(
    `${reason} on ${from} → ${id} at (${pos.x}, ${pos.z}), dt=${dt}`
  );
  if(!route.length) return fault('No route');
  let i=0;
  for(let f=0;f<5000;f++){
    const dx=route[i].x-pos.x, dz=route[i].z-pos.z;
    const dist=Math.hypot(dx,dz);
    if(dist<waypointRadius(1,i+1<route.length)){
      if(++i<route.length) continue;
      if(near(pos)!==id) return fault('Outside trigger');
      walked++;
      return pos;
    }
    const step=(Math.hypot(pos.x-places[id][0],pos.z-places[id][1])>26?7.3:4.7)*dt/Math.max(.44,dist);
    const x=pos.x+dx*step,z=pos.z+dz*step;
    const x0=pos.x,z0=pos.z;
    if(!blocked(x,pos.z))pos.x=x;
    if(!blocked(pos.x,z))pos.z=z;
    if(Math.hypot(pos.x-x0,pos.z-z0)/dt<.025) return fault('Blocked');
    if(Math.abs(pos.x)<1.17&&Math.abs(pos.z-27)<.37&&pos.z>z0 && id!=='gate')return fault('Gate');
  }
  return fault('Timeout');
}
for(const dt of [1/120,1/60,1/40,1/30,1/24,.05]){
  for(const a of ids){
    const from = walk(start,'start',a,dt);
    for(const b of ids) if(a!==b) walk(from,a,b,dt);
  }
  let pos=start, prev='start';
  for(const id of ['vincent','light','woman','wind','boy','vincent','bridge','pond','gate']){
    pos=walk(pos,prev,id,dt);
    prev=id;
  }
}
console.log(`${walked} walks passed across ${ids.length} destinations and ${obstacles.length} obstacles.`);


// The same water crossing, before, after and after undo. Remove only bank
// constraints, keeping the colliders added by later scene builders.
const deck=scene.getObjectByName('The painted arch');
const ashore=()=>makeRoute(1,obstacles,{x:21,z:-13},[32,-13,'',1.8]);
assert.equal(deck.visible,false);assert.ok(blocked(26,-13));assert.ok(valley.height(26,-13)<0);
assert.ok(ashore().some(p=>Math.abs(p.z+13)>20));
for(const x of [21,31])assert.ok(!blocked(x,-13)&&!blocked(x,-14.93));
valley.crossing(true);
for(const x of [21,31])assert.ok(!blocked(x,-13)&&blocked(x,-14.93));
assert.equal(deck.visible,true);assert.ok(!blocked(26,-13));assert.ok(valley.height(26,-13)>1);
assert.ok(ashore().length&&ashore().every(p=>Math.abs(p.z+13)<1));
assert.ok(blocked(26,-11.07));
for(const a of ids)walk(start,'with bridge',a,1/30);
// The final path into the village depends on the exact position at which
// the player put the telescope down. Vary that position, not just delta time.
const beforeDescent=walked;
for(const dt of [.05,.049,.043,.039,.033,.016]){
 for(let k=0;k<69;k++){
  const t=k*2.4,r=2.85*Math.sqrt(k/69);
  const x=-28+r*Math.cos(t),z=-79+r*Math.sin(t);
  if(!blocked(x,z))walk({world:1,x,z},'orbit','boy',dt)
 }
}
assert.ok(walked-beforeDescent>400);
console.log(walked-beforeDescent+' descents from the observatory to the window passed.');
valley.crossing(false);
for(const x of [21,31])assert.ok(!blocked(x,-13)&&!blocked(x,-14.93));
assert.ok(!deck.visible&&blocked(26,-13)&&blocked(49,-110)&&blocked(-68,88.4));
console.log('Crossing changes the route, height, render and collision, including undo.');

// Everybody in the valley stands somewhere one can walk to, near the work of
// the day, and so does everything they have lost.
for(const c of cast)for(const [x,z] of c.plan){
  assert.ok(!blocked(x,z),c.id+' stands inside something at '+[x,z]);
  assert.ok(makeRoute(1,obstacles,start,[x,z,'',.7]).length,c.id+' cannot be reached');
}
for(const [id,r] of Object.entries(relics)){
  const spot=[0,1,2,3,4,5,6,7].map(i=>[r.x+1.6*Math.cos(i*.785),r.z+1.6*Math.sin(i*.785)]).find(([x,z])=>!blocked(x,z)&&makeRoute(1,obstacles,start,[x,z,'',.4]).length);
  assert.ok(spot,id+': nobody can get there');
}
const crowd=(x,z,r)=>cast.filter(c=>c.plan.some(p=>Math.hypot(p[0]-x,p[1]-z)<r)).length;
assert.ok(crowd(0,0,16)<=4,'too many people at the start');
for(const id of ['light','bridge','mill','letter','pond','crows','orbit','quay','almond','grove'])assert.ok(crowd(places[id][0],places[id][1],14)>=1,'nobody lives by '+id);
console.log('Villagers, lost things and the way to them verified.');
