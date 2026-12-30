// node test/pastose.mjs
import {strict as assert} from 'node:assert';
import * as T from 'three';
import {Paste,Sleeve,cover,paintOver,detail,outward,makeNight,pasteMaterial,LAMPS} from '../src/pastose.js';
import {brush} from '../src/villagers.js';
import {makeTurf} from '../src/turf.js';
const finite=g=>{for(const [k,a] of Object.entries(g.attributes))assert.ok(a.array.every(Number.isFinite),k)};
const night=makeNight(),paint=pasteMaterial(night),k=brush(new T.MeshBasicMaterial(),false,.35,true);
k.profile(0xb5483a,[[0,.2,.18],[.3,.18,.16],[.6,.2,.17,0,0xffe9b8],[.64,.2,.17]],.05,18);
k.rope([[0,.6,.2,.01],[.1,.4,.22,.012],[.12,.2,.2,.002]],0x224466,6);
const base=k.raw.v.length/3,m=paintOver(k,paint,{seed:3}),g=m.geometry,{base:under,full}=g.userData;
finite(g);assert.ok(full>under*3,'there is paint on the cloth');
// Every index points at a vertex, and the first layer comes first.
assert.ok(Math.max(...g.index.array)<g.attributes.position.count);
assert.ok(Math.max(...g.index.array.slice(0,under))<base);
// Touches lie on the outside: away from the axis, never inside the sleeve.
const p=g.attributes.position,n=g.attributes.normal;let out=0,all=0;
for(let i=0;i<19*4;i++){all++;if(n.getX(i)*p.getX(i)+n.getZ(i)*p.getZ(i)>0)out++}
assert.ok(out/all>.97,'the cloth faces outwards');
// The further off, the fewer, and never less than what is underneath.
let last=Infinity;for(const far of [1,6,9,14,19,40]){detail(m,far);const c=g.drawRange.count;assert.ok(c<=last&&c>=under&&(c-under)%6===0);last=c}
assert.equal(last,under);
// Loose hair has no scalp of its own, so it can hang on the muscles of a face.
const h=brush(new T.MeshBasicMaterial(),false,.05,true);h.rope([[0,0,.1,.003],[0,-.02,.11,.003],[0,-.04,.1,.001]],0xaa5522,4);
const loose=paintOver(h,paint,{kind:'hair',loose:true}).geometry;finite(loose);assert.equal(loose.userData.base,0);
// Lamps: the nearest ones, and a lamp that is not lit gives no light.
for(let i=0;i<30;i++)night.lamp(i*3,2.7,0,1,i===1?s=>s?.light?1:0:null);
const cam=new T.PerspectiveCamera(55,1.6,.05,580);cam.position.set(0,2,7);cam.lookAt(0,2,0);cam.updateMatrixWorld();
night.tick(1,cam,{state:{light:false}});assert.equal(night.shared.lamps.value.length,LAMPS);
assert.ok(night.shared.lamps.value.some(q=>q.x===0&&q.w>.9));assert.equal(night.shared.lamps.value.find(q=>q.x===3).w,0);
night.tick(2,cam,{state:{light:true}});assert.ok(night.shared.lamps.value.find(q=>q.x===3).w>.9);
night.tick(3,cam,{day:1});assert.ok(night.shared.wick.value<.1,'nobody burns lamps in the morning');
// Grass stands on the ground: the foot does not move, the tip does.
const scene=new T.Scene(),turf=makeTurf(night);turf.on(()=>2);turf.clump(0,null,1,1,0,1);turf.reeds(3,1,1);turf.finish(scene);
assert.ok(turf.beds.meshes.length);for(const b of turf.beds.meshes){finite(b.geometry);const t=b.geometry.attributes.tag.array;assert.ok(Math.min(...t)===0&&Math.max(...t)>1)}
turf.tick(new T.Vector3(500,0,0),null);assert.ok(turf.beds.meshes.every(b=>!b.visible));
console.log('pastose ok');
