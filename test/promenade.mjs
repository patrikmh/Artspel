import * as T from 'three';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {walkStudies,openSketches,finishWalk,readyToWalk,resetWalk} from '../src/promenade.js';
import {approachBloom,gardenGoal} from '../src/giverny.js';
import {memoriesAt} from '../src/tableWalk.js';

const scene=new T.Scene(),canvas=new T.Mesh(new T.PlaneGeometry(1.56,1.032));
canvas.position.set(-15.02,3.033,-68.988);canvas.name='Esquisse du pont';scene.add(canvas);
const walks=walkStudies(scene,{strike(){},sample:()=>0});
const s={world:2,discoveries:{},giverny:{light:2,flight:{thread:1}}};
let a=s.giverny;
function step(id,x,z,light=0,dt=.05,speed=0){
 a.light=light;
 const e=walks[id].step(openSketches(a),{x,z,speed,dt,active:false});
 if(e?.result)assert.ok(finishWalk(s,id,e.result));
 return e
}
assert.equal(readyToWalk(s,'table'),false);
assert.equal(step('table',-15,-64),undefined);
assert.equal(gardenGoal(s),'moment');
step('moment',-.22,1.48,2);
step('moment',-3.72,4.99,2);
s.giverny=a=JSON.parse(JSON.stringify(a));
step('moment',-3.72,4.99,3);
step('moment',-2.7,3,3);
assert.equal(a.studies.moment.method,'sun');assert.equal(s.discoveries[2],true);
for(const [x,h] of [[0,1],[-3.42,1],[5.7,3],[5.7,2],[2.28,2]])step('pont',x,-6,h);
assert.equal(a.studies.pont.trace,2.28);
assert.equal(readyToWalk(s,'roses'),false);
a.light=3;approachBloom(a,'west');a.light=0;approachBloom(a,'east');
step('roses',1.78,-41,3);step('roses',-1.78,-41,0);step('roses',0,-43.45,2,.56);
assert.equal(a.studies.roses.first,'blå');
assert.equal(gardenGoal(s),'table');assert.ok(readyToWalk(s,'table'));
const tableau=walks.table,list=memoriesAt(a);
assert.deepEqual(list.map(m=>m.hour),[3,1,2]);
const cam=new T.PerspectiveCamera(55,1,.05,580);
function ray(x,y,z){
 const p=new T.Vector3(x,y,z).project(cam);
 assert.ok(Math.abs(p.x)<.98&&Math.abs(p.y)<.98);
 const r=new T.Raycaster();r.setFromCamera(p,cam);return r.ray
}
for(const aspect of [390/844,1,1.5,2.18]){
 cam.aspect=aspect;cam.fov=aspect<.9?68:55;cam.updateProjectionMatrix();
 tableau.camera(cam,{giverny:a,x:-14,z:-62.1});
 for(const m of list){
   const dest=tableau.point(ray(m.x,.46,-65.22),a);
   assert.ok(Math.abs(dest.x-m.x)<.41);assert.ok(tableau.inside(dest.x,dest.z))
 }
}
for(const j of [2,0,1]){
 const m=list[j];
 step('table',m.x,-62,0,.7);assert.equal(a.openAir.table.locked[j],false);
 step('table',m.x,-62,m.hour,.7,1);assert.equal(a.openAir.table.locked[j],false);
 step('table',m.x,-62,m.hour,.4);step('table',m.x,-62,m.hour,.21);
 assert.equal(a.openAir.table.locked[j],true);
 s.giverny=a=JSON.parse(JSON.stringify(a))
}
const spot=tableau.point(ray(-15.02,3.033,-68.988),a);
assert.ok(tableau.ready(a,spot.x,spot.z));
assert.equal(tableau.sign(a),undefined);
for(const aspect of [390/844,844/390,1.55]){
 cam.aspect=aspect;cam.updateProjectionMatrix();tableau.camera(cam,{giverny:a,...spot});
 for(const [x,y,j] of [[.22,.74,true],[.37,.67,false],[.45,.89,false]]){
   assert.ok(tableau.pen(a,ray(-15.02+(x-.5)*1.56,3.033+(.5-y)*1.032,-68.988),j))
 }
 assert.ok(tableau.sign(a).water)
}
tableau.render(0,{garden:a,z:-66});assert.ok(scene.getObjectByName('Encre fraîche').visible);
assert.equal(tableau.sign(a).strokes.length,3);
assert.ok(finishWalk(s,'table',tableau.sign(a)));
assert.equal(gardenGoal(s),'heron');
assert.equal(a.flight.thread,1);
const old=a.studies.table;
resetWalk(a,'table');assert.equal(openSketches(a).studies.table,undefined);assert.equal(a.studies.table,old);
// The UI builds a view of the old visit on each frame during a replay.
// No frame in normal gameplay is long enough to finish the stillness hold.
for(const [i,m] of list.entries()){
 for(let j=0;j<34;j++)step('table',m.x,-62,m.hour,1/60);
 assert.equal(a.openAir.table.locked[i],false);
 step('table',m.x,-62,m.hour,1/60);
 assert.equal(a.openAir.table.locked[i],true);
 assert.equal(a.studies.table,old)
}
tableau.stamp(openSketches(a),false);const newResult=tableau.sign(openSketches(a));
assert.ok(!newResult.water);assert.ok(finishWalk(s,'table',newResult));
assert.equal(a.openAir.retake,undefined);
let draft={drafts:{moment:{ring:[1,0,2],charged:true},pont:{phase:1},roses:{drops:[{painted:true}]},table:{locked:[true,false,true]}}};
openSketches(draft);
assert.deepEqual(draft.openAir.moment.ring.slice(0,3),[1,0,2]);
assert.equal(draft.openAir.moment.sun,2);
assert.equal(draft.openAir.pont.phase,2);assert.equal(draft.openAir.roses.count,1);
assert.deepEqual(draft.openAir.table.locked,[true,false,true]);
for(const id in walks){
 const g=walks[id];assert.ok(g.inside(...g.arrival));
 for(let j=1;j<=3;j++)assert.ok(g.hint(a,j)?.length)
}
const main=readFileSync('src/main.js','utf8');
assert.doesNotMatch(main,/show\('study'\)|newStudies\(|openGardenStudy\(/);
assert.doesNotMatch(readFileSync('dist/index.html','utf8'),/id="studies"|id="pigments"/);
console.log('Open garden • continuous walk through four studies, saved progress, real easel & replay verified.');
