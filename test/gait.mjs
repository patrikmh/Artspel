import assert from 'node:assert/strict';
import * as T from 'three';
import {makeFigure} from '../src/figure.js';
import {makeGrounding} from '../src/shade.js';
import {makeTraces} from '../src/traces.js';
import {makeSound} from '../src/audio.js';

// Stub canvas painting, keep the actual joints, transforms and garments.
const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={createElement(){
  const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
    getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??noop});
  return {getContext:()=>ctx};
}};
const hero=makeFigure(),shadow=makeGrounding(),p=hero.root.position;
const {head}=hero.silhouette,brush=hero.root.getObjectByName('Vincent’s brush');
const slope=(x,z)=>.16*x+.11*z,flat=()=>0;
let t=0;
function frame(world,speed,dt,env,gesture=speed?'walk':'idle'){
  t+=dt;
  p.z-=dt*speed;p.y=env.ground(p.x,p.z);
  hero.tick(t,dt,speed,Number(!!world),gesture,env);
}
function verifyPose(){
  hero.root.updateMatrixWorld(true);
  hero.root.traverseVisible(node=>{
    assert.ok(node.matrixWorld.elements.every(Number.isFinite));
    if(node.isMesh)assert.ok(node.geometry.attributes.position.array.every(Number.isFinite));
  });
}

// Walking has double support. Running has a flight phase. Changing the
// proportions of the walker must not make a boot sink into the incline.
for(const world of [0,1,2,3,5]){
  hero.style(world);p.set(0,0,0);
  for(const speed of [1.12,4.7]){
    const before=hero.plant;
    let flight=0,lift=0,support=0;
    const prev=hero.feet.map(f=>f.clone());
    for(let i=0;i<120;i++){
      frame(world,speed,1/60,{ground:slope,intermediate:i!==119});
      const heights=hero.feet.map(f=>f.y-slope(f.x,f.z));
      assert.ok(Math.min(...heights)>-.001,'boot below slope');
      if(i>34){
        if(Math.min(...heights)>.004)flight++;
        lift=Math.max(lift,...heights);
        for(let j=0;j<2;j++){
          if(heights[j]<.001&&hero.feet[j].distanceTo(prev[j])<.001)support++;
          prev[j].copy(hero.feet[j]);
        }
      }
    }
    assert.ok(hero.plant-before>=3);
    if(speed<2){
      assert.ok(lift>.05&&flight===0&&support>12,'walking contact '+world);
    }else{
      assert.ok(lift>.17&&flight>8,'running clearance '+world);
    }
    verifyPose();
  }
  shadow.update({x:p.x,z:p.z,world},{height:slope},4.7,1/60,true,hero);
  const a=shadow.body.geometry.attributes.position;
  for(let i=0;i<a.count;i++){
    const gap=a.getY(i)-slope(a.getX(i),a.getZ(i));
    assert.ok(gap>0&&gap<.1);
  }
  for(let i=0;i<48;i++)frame(world,0,1/30,{ground:slope,intermediate:i!==47});
  for(const f of hero.feet)assert.ok(Math.abs(f.y-slope(f.x,f.z))<.001,'resting sole');
}

// One slow software frame must not discard a step or rotate the root
// through the long arc at the -PI/PI boundary.
function crossing(n){
  hero.style(0);hero.style(1);p.set(0,0,0);
  const count=hero.plant;
  const env={ground:flat,intermediate:true};
  hero.root.rotation.y=Math.PI-.01;
  frame(1,0,1/60,env);
  hero.root.rotation.y=-Math.PI+.01;
  for(let i=0;i<n;i++)frame(1,6.7,.55/n,env);
  assert.equal(hero.root.rotation.y,-Math.PI+.01);
  return hero.plant-count;
}
assert.ok(crossing(1)>=2);
assert.equal(crossing(1),crossing(33));

hero.style(0);hero.style(1);p.set(0,0,0);hero.root.rotation.y=0;
const env={ground:flat,brush:false,target:[1,-1]};
frame(1,0,.4,env,'listen');
assert.ok(head.rotation.y<-.3&&!brush.visible);
verifyPose();
env.brush=true;
frame(1,0,.05,env,'look');
frame(1,0,.46,env,'look');
frame(1,0,.45,env,'look');
const up=brush.getWorldPosition(new T.Vector3());
assert.ok(brush.visible&&up.y>1.17&&up.x>.3);
frame(1,0,.5,env,'look');
frame(1,0,.5,env,'look');
assert.ok(brush.getWorldPosition(new T.Vector3()).y<up.y-.24);
verifyPose();
// Returning to an existing save does not replay the gift.
hero.style(0);hero.style(1);
for(let i=0;i<3;i++)frame(1,0,.45,env,'look');
assert.ok(brush.visible&&brush.getWorldPosition(new T.Vector3()).y<up.y-.24);
env.brush=false;
frame(1,0,.3,env,'idle');
assert.ok(!brush.visible);
// Every contact from a slow frame has its own sound and snow imprint.
// Re-running the renderer with no movement cannot create another print.
hero.style(3);p.set(0,0,13);
frame(3,0,1/60,{ground:flat});
const snow=new T.Scene(),traces=makeTraces(snow,3,{height:flat});
traces(t,p.x,p.z,hero.footprints);
frame(3,6.7,.55,{ground:flat});
const contacts=hero.footprints.slice();
assert.ok(contacts.length>=2&&contacts[0].side!==contacts[1].side);
traces(t,p.x,p.z,contacts);
frame(3,0,.1,{ground:flat});
assert.equal(hero.footprints.length,0);
traces(t,p.x,p.z,hero.footprints);
const shown=snow.children.filter(m=>m.visible);
assert.equal(shown.length,contacts.length);
for(const [i,mark] of shown.entries()){
  mark.geometry.computeBoundingBox();
  const centre=mark.geometry.boundingBox.getCenter(new T.Vector3());
  assert.ok(Math.hypot(centre.x-contacts[i].x,centre.z-contacts[i].z)<.001);
}
const times=[],originalFetch=globalThis.fetch;
const param=()=>({setValueAtTime:noop,setTargetAtTime:noop,exponentialRampToValueAtTime:noop});
const context={
  currentTime:10,sampleRate:8000,async resume(){},
  createBuffer:()=>({getChannelData:()=>new Float32Array(0)}),
  createBufferSource:()=>({connect:noop,start:noop,stop:noop}),
  createGain:()=>({connect:noop,gain:param()}),
  createBiquadFilter:()=>({connect:noop,frequency:param(),Q:param()}),
  createMediaElementSource:()=>({connect:noop}),
  createOscillator:()=>({frequency:param(),connect:noop,start:t=>times.push(t),stop:noop})
};
try{
  globalThis.fetch=async()=>{throw new Error('Offline')};
  globalThis.Audio=class {async play(){} pause(){}};
  globalThis.window={AudioContext:class {constructor(){return context}}};
  const sound=makeSound();
  sound.start();
  sound.update(.55,1,0,6.7,0,0,null,contacts);
  assert.equal(times.length,contacts.length);
  assert.ok(times[0]<times[1]&&times.at(-1)-times[0]<=.17);
  sound.update(.55,1,0,6.7,0,0,null,[]);
  sound.update(.55,3,0,6.7,0,0,{x:4,z:-7.5,winter:{}},contacts);
  assert.equal(times.length,contacts.length,'no boots in midair or while gliding');
}finally{
  globalThis.fetch=originalFetch;
  delete globalThis.window;
  delete globalThis.Audio;
}
console.log('Stride, slopes, shadow, brush, slow frames, snow and heel sounds verified.');

// A running stride still has suspension, but the head should remain
// readable and the ribcage should not whip from side to side.
hero.style(1);hero.style(0);p.set(0,0,0);
hero.root.rotation.y=0;
const probe=new T.Vector3();
let high=-Infinity,low=Infinity,twist=0,previousYaw;
for(let i=0;i<180;i++){
  frame(0,4.7,1/60,{ground:flat});
  if(i<60)continue;
  const y=head.getWorldPosition(probe).y,angle=head.parent.rotation.y;
  high=Math.max(high,y);low=Math.min(low,y);
  if(previousYaw!==undefined)twist=Math.max(twist,Math.abs(angle-previousYaw)*60);
  previousYaw=angle;
}
assert.ok(high-low>.045&&high-low<.105,'running head travel '+(high-low));
assert.ok(twist>1&&twist<2.8,'running shoulder speed '+twist);
