// The people of the valley have bodies. Each one is a file, a place in a list
// and a small portrait, and what they wear has to go round what is under it.
import {strict as assert} from 'node:assert';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {cast,wellkeeper,pickers} from '../src/cast.js';
import {painted} from '../src/provence/sitters.js';
import {sat,SIDE,ACROSS,idOf} from '../src/provence/faces.js';
import {hem,reachOf} from '../src/provence/hem.js';
import {knitting} from '../src/provence/knitting.js';
const {sin,cos,PI,hypot,abs,max,min}=Math,at=f=>new URL('../'+f,import.meta.url),index=JSON.parse(readFileSync(at('src/provence/index.json'),'utf8')),everybody=[...Object.keys(painted),...[...cast,wellkeeper,...pickers].map(c=>c.id)];
// Nobody is missing, and nobody is too heavy to send.
for(const id of everybody){
  assert.ok(index[id],id+' is in the list');assert.ok(existsSync(at(`dist/assets/night/${id}.webp`)),id+' has skin');
  const b=gunzipSync(Buffer.from(JSON.parse(readFileSync(at(`dist/assets/night/${id}.json`),'utf8')),'base64')),n=b.readUInt32LE(0),h=JSON.parse(b.subarray(4,4+n)),arrays=Object.fromEntries(h.arrays.map(([k,type,length,stride,size])=>[k,{type,length,stride,size}]));
  assert.equal(h.T.length,56,id+' has all joints');assert.equal(index[id].T.length,56);h.T.forEach((t,i)=>t.forEach((v,k)=>assert.ok(abs(v-index[id].T[i][k])<2e-4,id+' moves with the bones it was painted on')));
  assert.ok(h.verts<65536&&arrays.p.length===h.verts*3&&arrays.w.length===h.verts*4,id);assert.equal(4+n+h.arrays.reduce((s,a)=>s+a[4],0),b.length,id+' arrives whole');
  const size=readFileSync(at(`dist/assets/night/${id}.json`)).length;assert.ok(size<760e3,id+' '+size);
}
// Everybody has sat for the portrait beside their words, and it is found by the name they are called.
assert.deepEqual([...sat].sort(),[...new Set(everybody)].sort());for(const c of [...cast,wellkeeper,...pickers])assert.equal(idOf(c.short||c.id),c.id);for(const [name,id] of [['You','hero'],['Vincent','vincent'],['The boy','boy']])assert.equal(idOf(name),id);
{const b=readFileSync(at('dist/assets/night/faces.webp')),kind=b.toString('latin1',12,16),[w,h]=kind==='VP8X'?[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]:kind==='VP8L'?[1+(b.readUInt32LE(21)&16383),1+(b.readUInt32LE(21)>>14&16383)]:[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];assert.deepEqual([w,h],[ACROSS*SIDE,Math.ceil(sat.length/ACROSS)*SIDE])}
// A skirt goes round the shoes however somebody stands.
const body=id=>{
  const me=index[id],J=me.T,group=(p,t,o=[0,0,0])=>{const g=new T.Object3D();g.position.set(t[0]-o[0],t[1]-o[1],t[2]-o[2]);p.add(g);return g},root=new T.Group(),hips=group(root,J[0]);root.scale.setScalar(1);
  return {me,root,hips,legs:[10,13].map(i=>{const hip=group(root,J[i]),knee=group(hip,J[i+1],J[i]),ankle=group(knee,J[i+2],J[i+1]);return {hip,knee,ankle}}),coat:Array.from({length:8},(_,i)=>{const g=group(hips,J[48+i],J[0]);g.userData={a:i/8*2*PI,x:0,z:0,vx:0,vz:0};return g}),props:{}};
};
let skirts=0,worst=0;const P=new T.Vector3();
for(const id of everybody)if(index[id].wall&&id!=='hero'){
  skirts++;const rig=body(id),room=hem(rig,rig.me);
  for(const [thigh,knee,out,toe] of [[0,0,0,0],[-.25,.3,.08,.5],[.35,.2,-.05,0],[-.6,.9,.10,-.4],[-.1,.2,.20,.9]]){
    for(const c of rig.coat){Object.assign(c.userData,{x:0,z:0,vx:0,vz:0});c.rotation.set(0,0,0)}
    rig.legs.forEach((l,i)=>{const s=i?1:-1;l.hip.rotation.set(i?thigh:-thigh*.6,0,s*out);l.knee.rotation.x=i?knee:0;l.ankle.rotation.set(i?-thigh-knee:thigh*.6,s*toe,0)});
    for(let k=0;k<6;k++)room(1/60);rig.root.updateMatrixWorld(true);
    for(const {knee,ankle} of rig.legs)for(const [b,v,r] of [[knee,[0,0,0],.06],[ankle,[0,0,0],.045],[ankle,[0,-.04,.13],.03]]){
      P.set(...v).applyMatrix4(b.matrixWorld);if(P.y<index[id].hem-.02)continue;const a=Math.atan2(P.x,P.z),inside=hypot(P.x,P.z)+r-reachOf(rig,a,P.y);worst=max(worst,inside);
    }
  }
}
assert.ok(skirts>=9);assert.ok(worst<.035,'a shoe through the cloth: '+worst.toFixed(3));
// The scarf nobody asked for: as long as it was knitted, outside the skirt, and behind her when she walks.
const rig=body('fantine'),needles=new T.Object3D();rig.root.scale.setScalar(.94);needles.position.set(.10,.16,.24);rig.hips.add(needles);rig.props.knitting=needles;
const {mesh,lay}=knitting(new T.MeshBasicMaterial()),land={height:(x,z)=>.1*sin(x*.3)},her={x:0,z:0,yaw:0},bones=mesh.skeleton.bones,spot=i=>P.setFromMatrixPosition(bones[i].matrixWorld).clone();
for(const a of ['skinIndex','skinWeight'])assert.equal(mesh.geometry.attributes[a].count,mesh.geometry.attributes.position.count);assert.ok(mesh.geometry.userData.full/3<26000,'triangles');
let through=0;
for(let i=0;i<360;i++){
  if(i>60&&i<240){her.yaw+=.006;her.x+=sin(her.yaw)*.9/60;her.z+=cos(her.yaw)*.9/60}rig.root.position.set(her.x,land.height(her.x,her.z),her.z);rig.root.rotation.y=her.yaw;rig.root.updateMatrixWorld(true);lay(her,rig,land,i?1/60:0,3);
  const q=bones.map((_,k)=>spot(k));assert.ok(q.every(v=>Number.isFinite(v.x+v.y+v.z)));
  for(let k=1;k<q.length;k++){const d=q[k].distanceTo(q[k-1]);assert.ok(d<.20,'it does not stretch: '+d)}
  for(const v of q){const y=(v.y-rig.root.position.y)/.94;if(y>.7)continue;const dx=v.x-her.x,dz=v.z-her.z,a=Math.atan2(dx*cos(her.yaw)-dz*sin(her.yaw),dx*sin(her.yaw)+dz*cos(her.yaw));through=max(through,reachOf(rig,a,max(0,y))-hypot(dx,dz)/.94)}
}
assert.ok(through<.05,'through the skirt '+through.toFixed(3));const end=spot(bones.length-1);assert.ok(end.y-land.height(end.x,end.z)<.06,'the end lies on the ground');assert.ok((end.x-her.x)*sin(her.yaw)+(end.z-her.z)*cos(her.yaw)<-.5,'and behind her');
console.log(`Provence verified: ${everybody.length} people with bodies and portraits, ${skirts} skirts that go round the shoes (${(worst*100).toFixed(1)} cm), and a scarf of ${(bones.length-1)*.14|0} metres.`);
