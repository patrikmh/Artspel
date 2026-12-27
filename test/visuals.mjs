import assert from 'node:assert/strict';
import * as T from 'three';
import {closeup} from '../src/closeup.js';
import {makeFigure} from '../src/figure.js';
import {starrySky} from '../src/sky.js';
import {makeGrounding} from '../src/shade.js';
import {makeLens,lightShader,blurShader,finishShader} from '../src/lens.js';

// Stub canvas drawing only. Geometry, material variants and render targets are real.
globalThis.document={createElement(){
  const ctx=new Proxy({getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},
    {get:(o,k)=>o[k]??(()=>{})});
  return {getContext:()=>ctx};
}};
const hero=makeFigure(),ground=makeGrounding(),stage={height:(x,z)=>.2*x-.12*z};
const scene=new T.Scene(),camera=new T.PerspectiveCamera();
const sky=starrySky(scene,new T.Texture({width:960,height:760}));
const dome=scene.children[0],{uv,position}=dome.geometry.attributes;
const mesh=hero.root.getObjectByProperty('isMesh',true),base=mesh.geometry,cloth=mesh.material.map;
let prev;
for(const [i,world] of [0,1,1,0].entries()){
  const time=i*2.7;
  hero.tick(time,1/30,i?4.7:0,world,['idle','walk','paint','touch'][i]);
  assert.equal(mesh.material.map===cloth,!world);
  assert.equal(mesh.geometry===base,!world);
  assert.ok(mesh.material.map.isTexture);
  let relief=0;
  hero.root.traverseVisible(o=>{
    if(!o.isMesh)return;
    if(o.userData.impasto)relief++;
    for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
  });
  assert.equal(relief>0,!!world);

  camera.position.set(i,5-i,-2*i);
  sky(camera,time,i===2);
  assert.ok(dome.position.equals(camera.position));
  assert.ok(position.array.every(Number.isFinite));
  assert.ok(uv.array.every(v=>v>=0&&v<=1));
  if(prev)assert.ok(uv.array.some((v,j)=>v!==prev[j]));
  prev=uv.array.slice();

  ground.update({x:i,z:-i,world},stage,4.7,1/30,true);
  const p=ground.body.geometry.attributes.position;
  for(let n=0;n<p.count;n++){
    const gap=p.getY(n)-stage.height(p.getX(n),p.getZ(n));
    assert.ok(gap>0&&gap<.1,'Shadow must follow terrain');
  }
}
ground.update({},stage,0,0,false);
assert.ok(!ground.body.visible);

// Track the extraction, two blur directions and final pass across a resize.
let target,w,h,passes;
const lens=makeLens({
  getDrawingBufferSize:s=>s.set(w,h),
  setRenderTarget:t=>target=t,
  render(s){
    if(s===scene){assert.equal(target.width,w);assert.equal(target.height,h);passes.push(target);return}
    const {fragmentShader:shader,uniforms:u}=s.children[0].material;
    assert.equal(u.beauty.value,passes[0].texture);
    assert.ok(u.zMap.value?.isDepthTexture&&u.zMap.value===passes[0].depthTexture);
    if(shader!==lightShader){
      assert.equal(u.field.value,passes.at(-1).texture);
      assert.notEqual(u.field.value,target?.texture,'Avoid read/write feedback');
    }
    if(shader===blurShader)assert.ok(u.strideUV.value.getComponent(passes.length-2)>0);
    passes.push({texture:target?.texture,shader,world:u.painting.value,focus:u.focus.value});
  }
});
for(const [world,close] of [[0,false],[1,true]]){
  [w,h]=world?[391,844]:[1363,936];passes=[];
  lens(scene,camera,world,close);
  assert.equal(target,null);
  assert.deepEqual(passes.slice(1).map(p=>p.shader),[lightShader,blurShader,blurShader,finishShader]);
  assert.equal(passes.at(-1).world,world);
  assert.ok(passes.at(-1).focus>0);
}
console.log('Hero, sky, shadows and lens passes verified in both worlds.');

// A step should land in the same spot on a slow CPU and on a high-refresh
// phone. The snow must keep the original trail while water and oil disperse.
const {makeTraces}=await import('../src/traces.js');
for(const w of [1,2,3]){
  function run(steps){
    const sc=new T.Scene(),walk=makeTraces(sc,w,stage);
    for(let i=0;i<=steps;i++)walk(i/steps,i*2.7/steps,-.3);
    const marks=sc.children.filter(o=>o.visible);
    assert.ok(marks.length>=4&&marks.length<=8);
    const centres=marks.map(o=>{
      const a=o.geometry.attributes.position;
      assert.ok(a.array.every(Number.isFinite));
      o.geometry.computeBoundingBox();return o.geometry.boundingBox.getCenter(new T.Vector3())
    });
    walk(4,2.7,-.3);assert.equal(sc.children.some(o=>o.visible),w===3);
    walk.clear();assert.ok(sc.children.every(o=>!o.visible));
    walk(1,-17,9);assert.ok(sc.children.every(o=>!o.visible));
    return centres
  }
  const slow=run(20),fast=run(120);
  assert.equal(slow.length,fast.length);
  for(let i=0;i<slow.length;i++)assert.ok(slow[i].distanceTo(fast[i])<(w===3?.002:.08));
}
const shadowState={world:5,x:-2,z:5,discoveries:{}};
for(let i=0;i<120;i++)ground.update(shadowState,stage,0,1/60,true);
shadowState.x=-3.6;
ground.update(shadowState,stage,4,1/30,true);
const sh=ground.body.geometry.attributes.position;
const delayed=sh.getX(3);shadowState.discoveries[5]=true;
for(let i=0;i<120;i++)ground.update(shadowState,stage,0,1/30,true);
assert.ok(delayed-sh.getX(3)>.91);
console.log('Traces, spacing, re-entry and the time-delayed shadow verified.');


// All three controls share one zoom distance. A pinch must not also tap
// the ground, even if its second finger is lifted before the first.
{
 const view=closeup(), snap=()=>view.tick(0,true);
 const touch=(pointerId,clientX)=>({pointerId,pointerType:'touch',clientX,clientY:100});
 assert.equal(snap(),0);
 view.toggle();
 const mid=view.tick(1/60,false);
 assert.ok(mid>0 && mid<1);
 assert.equal(snap(),1);
 view.toggle();
 assert.equal(snap(),0);
 view.wheel({deltaY:-500,deltaMode:0});
 assert.equal(snap(),1);
 view.wheel({deltaY:30,deltaMode:1});
 assert.equal(snap(),0);
 assert.equal(view.down(touch(1,0)),false);
 assert.equal(view.move(touch(1,8)),false);
 assert.equal(view.up(touch(1,8)),false);
 view.down(touch(1,0));
 assert.ok(view.down(touch(2,100)));
 assert.ok(view.move(touch(2,300)));
 assert.equal(snap(),1);
 view.move(touch(2,100));
 assert.equal(snap(),0);
 assert.ok(view.up(touch(2,100)));
 assert.ok(view.move(touch(1,10)));
 assert.ok(view.up(touch(1,10)));
 assert.equal(view.active,false);
 view.toggle();
 view.down(touch(3,10));
 view.down(touch(4,120));
 view.reset();
 assert.equal(view.active,false);
 assert.equal(snap(),0);
}
