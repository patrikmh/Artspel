import assert from 'node:assert/strict';
import {compose,clearView,hasPortrait} from '../src/framing.js';
import * as T from 'three';
import {contemplation,attachContemplation} from '../src/contemplation.js';
import {stillSoftware} from '../src/stillSoftware.js';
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
// Hands and face have their own skin material without a weave. Follow a garment.
let mesh;hero.root.traverse(o=>{if(!mesh&&o.isMesh&&o.material.map)mesh=o});
const base=mesh.geometry,cloth=mesh.material.map;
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
    passes.push({texture:target?.texture,shader,world:u.painting.value,focus:u.focus.value,still:u.still.value});
  }
});
camera.userData.still=1;
for(const [world,close] of [[0,false],[1,true],[2,false],[3,false],[4,false],[5,false],[0,false]]){
  [w,h]=world?[391,844]:[1363,936];passes=[];
  lens(scene,camera,world,close);
  assert.equal(target,null);
  assert.deepEqual(passes.slice(1).map(p=>p.shader),[lightShader,blurShader,blurShader,finishShader]);
  assert.equal(passes.at(-1).world,world);
  assert.ok(passes.at(-1).focus>0);
  assert.equal(passes.at(-1).still,world?1:0);
}
console.log('Hero, sky, shadows and lens passes verified in all worlds.');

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

// It is the player's framing that freezes. The museum and active puzzles
// should stay live even when input is quiet for a long time.
{
  const c=contemplation(),width=32,height=24;
  const pixels=Uint8ClampedArray.from({length:width*height*4},(_,i)=>i%4===3?255:(i*17)%233);
  const studies=[pixels];
  for(let world=1;world<=5;world++){
    assert.equal(c.tick(.2,world,false),0);
    const wash=c.tick(1,world,false);
    assert.ok(wash>0&&wash<1);
    assert.equal(c.tick(.85,world,false),1);
    assert.equal(c.tick(4,world,false),1);
    assert.equal(c.tick(1/60,world,true),0);
    assert.equal(c.tick(3,world,true),0);
    const frame={data:pixels.slice(),width,height};
    stillSoftware(frame,world,0);
    assert.deepEqual(frame.data,pixels);
    stillSoftware(frame,world,1);
    for(const previous of studies)assert.notDeepEqual(frame.data,previous);
    assert.ok(frame.data.every((v,i)=>i%4!==3||v===255));
    studies.push(frame.data);
  }
  for(const [w,h] of [[121,83],[71,191]]){
    const raster=Uint8ClampedArray.from({length:w*h*4},(_,i)=>i%4===3?255:(i*17)%233);
    const outputs=[1,0,2,3,1].map(hour=>{
      const frame={data:raster.slice(),width:w,height:h};
      stillSoftware(frame,2,1,hour);
      assert.ok(frame.data.every((v,i)=>i%4!==3||v===255));
      return frame.data;
    });
    assert.deepEqual(outputs[0],outputs.at(-1));
    for(let i=1;i<4;i++)assert.notDeepEqual(outputs[0],outputs[i]);
  }
  assert.equal(c.tick(10,0,false),0);
  c.wake(3);
  assert.equal(c.tick(2,1,false),0);
  assert.equal(c.tick(1,1,false,true),0);
  assert.equal(c.tick(.5,1,false,true),1);
  c.wake();
  assert.ok(!c.frozen);
}
{
  const events={},hud={style:{}},tap={target:{},pointerId:4};
  globalThis.window={addEventListener:(type,fn)=>{events[type]=fn}};
  document.body={classList:{toggle(){}}};
  const idle=attachContemplation(hud,{contains:el=>tap.target===el});
  idle.tick(3,3,false);
  assert.equal(hud.inert,true);
  events.pointerdown(tap);
  assert.equal(hud.inert,false);
  assert.ok(idle.consume(tap));
  assert.ok(!idle.consume(tap));
  idle.tick(3,3,false);
  events.keydown();
  assert.equal(hud.style.opacity,'');
  const cycle=attachContemplation(hud,{contains:()=>true},e=>e.code==='KeyL'||e.pointerId===4);
  cycle.tick(3,2,false);
  events.keydown({code:'KeyL'});
  assert.equal(cycle.tick(.05,2,false),1);
  events.pointerdown(tap);
  assert.ok(cycle.consume(tap));
  assert.equal(cycle.tick(.05,2,false),1);
  events.keydown({code:'KeyW'});
  assert.equal(cycle.tick(.05,2,false),0);
  delete globalThis.window;
}
console.log('All five paintings settle, retain distinct palettes and resume on input.');

// Both the subject and the obstacle can be off-axis. Exercise the exact
// sweep, including the rotations where one ray component is zero.
{
  assert.deepEqual([0,1,2,3,4,5].filter(hasPortrait),[1,2,3,5]);
  const post={x:0,z:2.33,w:.06,d:.06};
  const wall={x:0,z:3,w:5,d:.5};
  const tree={x:0,z:1,w:.33,d:.33,canopyRadius:1.55};
  const sight=(b,x=0,z=6,dy=.8)=>clearView([b],0,0,x,z,dy,5);
  assert.ok(Math.abs(sight(wall)-(3-.25-.14-.1)/6)<1e-8);
  assert.equal(sight(wall,4,0),1);
  assert.ok(sight({...wall,x:3,z:0,yaw:Math.PI/2},6,0)<.5);
  assert.equal(sight({...wall,x:2,z:3,yaw:Math.PI/2}),1);
  assert.equal(sight({...wall,low:true}),1);
  assert.equal(sight({...wall,cameraHeight:1.45}),1);
  assert.ok(sight({...wall,cameraHeight:1.45},0,6,-.6)<.5);
  assert.ok(sight(post)<.4);
  assert.equal(sight(tree,0,-6),1);
  assert.ok(sight(tree)<.05);
  const stage={colliders:[post,wall,tree]};
  for(const world of [1,2,3,5])for(const aspect of [.52,1,1.8,3.2]){
    for(const close of [0,.5,1])for(let a=0;a<360;a+=5){
      const yaw=a*Math.PI/180,arm=6-3.5*close;
      const frame=compose({world,x:0,z:0},{aspect},stage,Math.sin(yaw),Math.cos(yaw),arm,.12,-.53,close,0);
      assert.ok(frame.extent>0&&frame.extent<=1);
      assert.ok(Math.abs(frame.shift)<=2.14*frame.extent);
    }
  }
  const ridge=compose({world:1,x:0,z:22},{aspect:1.6},{colliders:[]},0,1,6,.1,-1.29,0,1);
  assert.deepEqual(ridge,{extent:1,shift:-1.29});
}

// Preserve the instrument's silhouette through colour changes and return trips.
{
  const marker=hero.root.getObjectByName('Färgens motstämma');
  let blue;
  for(const [hex,count] of [[0x1749a4,1],[0xd63324,2],[0xffce12,3],[0x1749a4,1]]){
    hero.style(4,hex);
    assert.ok(marker.parent.visible);
    assert.equal(marker.geometry.attributes.position.count,(count+1)*4);
    if(count===1){
      blue??=marker.geometry;
      assert.equal(marker.geometry,blue);
    }
    hero.style(0);
    assert.equal(marker.parent.visible,false);
  }
}

// Look beside the traveller towards the figures on the shore. A turn away
// releases the correction, and architecture still takes precedence.
{
  const pose={world:5,x:9.33,z:-13.53};
  const frame=(aspect,cosY,colliders=[])=>compose(pose,{aspect},{colliders},0,cosY,2.52,.1,-.422,1,0);
  for(const aspect of [.52,1.55,2]){
    const facing=frame(aspect,1);
    assert.ok(facing.shift<-.422&&facing.convergence<-.5);
    assert.deepEqual(frame(aspect,-1),{shift:-.422,extent:1});
    const behind=frame(aspect,1,[{x:9.33,z:-12,w:8,d:.8}]);
    assert.ok(behind.extent<.5&&Math.abs(behind.shift)<Math.abs(facing.shift));
  }
  const sill={x:2,z:0,w:2,d:4,cameraBox:{x:1.75,z:0,w:2.5,d:4}};
  assert.ok(clearView([sill],.45,0,3,0,.1,1)<.1);
  assert.equal(clearView([sill],.45,0,-3,0,.1,1),1);
}

// The sky is rebuilt from the night flags and the visitor's saved lines.
// Undo removes dawn but leaves the earlier drawing in the book. A restored
// game and reduced motion both get the final shot immediately.
{
 const skyScene=new T.Scene(),eye=new T.PerspectiveCamera();
 const sun=new T.DirectionalLight(0xffedc4,1.3);
 skyScene.add(sun);skyScene.fog=new T.FogExp2(0x38528a,.0071);
 const night=skyScene.fog.color.clone(),moon=sun.color.clone();
 const reduced={matches:false};
 const query=globalThis.matchMedia;
 try{
  globalThis.matchMedia=()=>reduced;
  const picture=new T.Texture({width:480,height:380});
  const sky=starrySky(skyScene,picture);
  const mark={tag:'star',knots:[[[.5,.3,14,'#ffcb41',0],[1,.7,12,'#ffcb41',0]]]};
  const s={star:true,art:[mark]};
  const shot=time=>sky(eye,time,true,false,s);
  shot(0);
  assert.equal(skyScene.getObjectByName('Pojkens stjärna'),undefined);
  const crowns=skyScene.getObjectByName('Stjärnornas kronor');
  const tones=crowns.geometry.attributes.color.array.slice();
  s.well=true;shot(1);
  assert.ok(crowns.geometry.attributes.color.array.some((v,i)=>v>tones[i]+.23));
  assert.ok(crowns.geometry.attributes.uv.array.every(v=>v>=0&&v<=1));

  s.dawn=true;shot(2);
  assert.ok(skyScene.userData.firstLight>0&&skyScene.userData.firstLight<1);
  const child=skyScene.getObjectByName('Pojkens stjärna');
  const map=child.material.map;
  for(let i=1;i<=16;i++)shot(2+i*.2);
  assert.equal(skyScene.userData.firstLight,1);
  assert.ok(child.material.opacity>.9&&child.visible);
  assert.equal(child.material.map,map);
  assert.notDeepEqual(skyScene.fog.color,night);
  const band=skyScene.getObjectByName('Första ljuset');
  const gold=band.material.color.clone();
  s.art.push({tag:'dawn',vision:'water'});shot(6);
  assert.ok(band.material.color.b>gold.b);

  s.dawn=false;s.art.pop();shot(6.1);
  assert.ok(!child.visible);
  for(let i=1;i<=16;i++)shot(6.1+i*.2);
  assert.equal(skyScene.userData.firstLight,0);
  assert.ok(!band.visible);
  assert.deepEqual(skyScene.fog.color,night);
  assert.deepEqual(sun.color,moon);assert.equal(sun.intensity,1.3);
  reduced.matches=true;s.dawn=true;shot(10);
  const wash=crowns.geometry.attributes.uv.array.slice();
  assert.ok(child.material.opacity>.9&&band.visible);
  eye.position.set(6,7,8);shot(14);
  assert.ok(crowns.position.equals(eye.position));
  assert.deepEqual(crowns.geometry.attributes.uv.array,wash);
  reduced.matches=false;
  const loaded=new T.Scene();
  starrySky(loaded,picture)(eye,0,true,true,{...s,dawn:false,finished:true});
  assert.equal(loaded.userData.firstLight,1);
  assert.ok(loaded.getObjectByName('Pojkens stjärna').material.opacity>.9)
 }finally{
  if(query)globalThis.matchMedia=query;else delete globalThis.matchMedia
 }
}
console.log('Star halos, two dawn colours, undo, stillness and completed saves verified.');
