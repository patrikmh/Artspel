import assert from 'node:assert/strict';
import * as T from 'three';
import {makeRipples} from '../src/ripples.js';
import {makeWater,floatingLeaves} from '../src/water.js';
import {walkGarden} from '../src/walk.js';
import {makeFigure} from '../src/figure.js';
import {makeLens} from '../src/lens.js';
import {paintVisitor,leaveTrace} from '../src/etude.js';
import {bristleGround} from '../src/pleinair.js';
import {bridgeHeight} from '../src/pont.js';
import {studyView,flowerView,frameGarden} from '../src/loupe.js';
import {paintFilm} from '../src/paintfilm.js';

const bank=(x,z)=>Math.hypot(x,z)-12;
const a=makeRipples(bank),b=makeRipples(bank);
const maxAbs=v=>v.reduce((m,x)=>Math.max(m,Math.abs(x)),0);
assert.equal(a.strike(12.1,0),false);
assert.equal(maxAbs(a.elevation),0);
for(const field of [a,b]){
  assert.ok(field.strike(0,0,.92));
  assert.ok(Math.abs(field.elevation.reduce((v,k)=>v+k,0))<1e-6);
  assert.ok(field.sample(0,0,field.elevation)<-.08);
  assert.equal(field.sample(2.4,0,field.elevation),0);
}
for(let i=0;i<45;i++)a.tick(1/60);
for(let i=0;i<18;i++)b.tick(1/24);
assert.deepEqual(a.elevation,b.elevation);
assert.ok(Math.abs(a.sample(2.4,0,a.elevation))>.002);
for(let i=0;i<20;i++)a.tick(.5);
assert.ok(maxAbs(a.elevation)<.00002);
assert.equal(a.sample(13.5,0),0);
a.clear();a.tick(.4,.99,true);
assert.equal(maxAbs(a.surface),0);

// Exercise the real kinematic chain. The same stride crosses two contacts in
// one slow frame and at 60 Hz. The pond must receive both, at distinct times.
const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={createElement(){
 const canvas={};
 const ctx=new Proxy({canvas,createLinearGradient:gradient,createRadialGradient:gradient,
   measureText:()=>({width:33}),createPattern:()=>({setTransform:noop})},{get:(v,k)=>v[k]??noop});
 canvas.getContext=()=>ctx;return canvas
}};
const stage={wet:(x,z)=>!stage.onPont(x,z)&&bank(x,z)<0,onPont:(x,z)=>Math.abs(z+6)<1,
 height:(x,z)=>stage.onPont(x,z)?2.4-.18*x:.043};
const hero=makeFigure();hero.style(2,0x961032);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1.7,.05,580);
camera.position.set(0,3,12);camera.lookAt(0,1,1);camera.updateMatrixWorld();
scene.add(hero.root);scene.userData.world=2;
const lake=makeWater(scene,bank,new T.Texture(),stage.onPont);
const calls=[];
let t=0,z=7;
function frame(dt,speed=2.48,opts={}){
  t+=dt;z-=speed*dt;
  const state={x:0,z,facing:0,t,elapsed:t,dt,speed,phase:1,gesture:'walk',reachStarted:-Infinity,reduced:false,...opts};
  const landings=walkGarden(hero,stage,state);
  lake.tick(t,{...state,hero,landings,footfall:(...args)=>calls.push(args)},camera,0);
  return landings;
}
frame(.02,0);
for(let i=0;i<10;i++)frame(.05);
const hits=[...frame(.55),...frame(.55)];
assert.ok(hits.length>=3&&calls.some(c=>c[3]>0));
assert.ok(hits.every((h,i)=>!i||h.side!==hits[i-1].side));
assert.ok(calls.every(c=>c[0]==='water'));
assert.ok(maxAbs(lake.ripples.elevation)>.001);
for(const v of Object.values(lake.surface.geometry.attributes))assert.ok(v.array.every(Number.isFinite));
// A wrapped UV would repeat the opposite bank in the middle of a ripple.
const uv=lake.surface.geometry.attributes.uv;
for(const i of lake.surface.geometry.index.array){
  assert.ok(uv.getX(i)>0&&uv.getX(i)<1&&uv.getY(i)>0&&uv.getY(i)<1);
}
const count=calls.length;
for(let i=0;i<20;i++)frame(.08,0);
assert.equal(calls.length,count);
assert.ok(!scene.getObjectByName('Écume').visible);
const reflected=scene.getObjectByName('Souvenir');
scene.updateMatrixWorld();
assert.ok(reflected.children.length>0&&reflected.visible);
for(const m of reflected.children.filter(m=>m.visible)){
  const src=m.userData.reflectedSource;
  assert.equal(m.layers.mask,16);assert.equal(m.geometry,src.geometry);
  assert.ok(Math.abs(m.matrixWorld.elements[13]+src.matrixWorld.elements[13])<.00001);
}
for(let i=0;i<14;i++)frame(.05,3.45,{x:i*.1725,z:-6,facing:Math.PI*.5});
assert.equal(calls.at(-1)[0],'bridge');
// Signing in the reflection changes the next crossing, even after reloading.
for(const water of [false,true,false]){
  const garden={pont:true,studies:{table:{water}}};
  frame(.05,0,{x:2,z:-6,garden});scene.updateMatrixWorld();
  const part=reflected.children.find(m=>m.visible);
  const x=part.userData.reflectedSource.matrixWorld.elements[12];
  assert.ok(Math.abs(part.matrixWorld.elements[12]-(water?-x:x))<.00001);
}
for(let i=0;i<14;i++)frame(.05,4.7,{x:15,z:-i*.235});
assert.equal(calls.at(-1)[0],'gravel');
const mesh=new T.Mesh(new T.PlaneGeometry(1,1)),v=mesh.geometry.attributes.position;
const leaf={x:0,z:0,r:.5,u:0,v:0,roll:0,pitch:0,y:0,start:[0],end:[v.array.length]};
const float=floatingLeaves([mesh],[leaf],b);
b.clear();b.strike(.5,0);b.tick(.02);
float(1,{x:4,z:6},.05,true);
assert.ok(Math.abs(leaf.pitch)>.02);
assert.ok(v.array.every(Number.isFinite));

// A failed reflection pass must not leave the camera stuck on layer 4.
const before=camera.layers.mask;
const renderer={isWebGLRenderer:true,getClearColor:noop,getClearAlpha:()=>1,setClearColor:noop,
  getDrawingBufferSize:s=>s.set(420,215),setRenderTarget:noop,render(s,c){
    if(c.layers.mask===16)throw Error('mirror');
  }};
scene.userData.giverny=new T.Vector3();
assert.throws(()=>makeLens(renderer)(scene,camera,2,false),/mirror/);
assert.equal(camera.layers.mask,before);
camera.position.set(0,3,-40);camera.lookAt(0,2,-50);camera.updateMatrixWorld();
frame(.05,0);
assert.equal(lake.pond.visible,false);
assert.equal(lake.surface.visible,false);
lake.tick(0,{hero,x:0,z:0},camera,0);
assert.equal(maxAbs(lake.ripples.elevation),0);

// Check the loupe at the dragonfly viewpoint on both phone and desktop.
const gaze=flowerView(-1.81,5.21);
for(const aspect of [.5,1.77]){
  const eye=new T.PerspectiveCamera(aspect<1?68:55,aspect,.05,580);
  let initial;
  for(const zoom of [0,1]){
    eye.userData.closeView=zoom;
    studyView(eye,hero.root,-1.81,.043,5.21,gaze.yaw,gaze.pitch,0);
    const center=new T.Vector3(-2.7,.533,3).project(eye);
    assert.ok(Math.abs(center.x)<.001&&Math.abs(center.y)<.001);
    assert.equal(hero.root.visible,false);
    if(zoom)assert.ok(eye.zoom>initial);
    else initial=eye.zoom;
  }
}

// The miniature's coordinates match the player's stopping point on the
// bridge, survive a save, and stay clear of both approaches.
const trace={},panel=new T.Group(),miniature=paintVisitor(panel);
const [traveller,echo]=panel.children;
miniature(0,trace);
assert.ok(!traveller.visible&&!echo.visible);
let lastX=-1;
for(const x of [-10.7,-5,0,6,10.7]){
  leaveTrace(trace,x);miniature(0,JSON.parse(JSON.stringify(trace)));
  assert.ok(traveller.visible&&echo.visible);
  assert.ok(traveller.position.x>lastX&&traveller.position.x<.78);
  assert.equal(echo.position.x,traveller.position.x);
  lastX=traveller.position.x;
}
leaveTrace(trace,13);
assert.equal(trace.trace,10.7);
const mirror=echo.geometry.attributes.position.array.slice();
miniature(2,trace);assert.notDeepEqual(echo.geometry.attributes.position.array,mirror);
miniature(0,trace);assert.deepEqual(echo.geometry.attributes.position.array,mirror);
for(const x of [-11.4,11.4]){
  assert.ok(Math.abs(bridgeHeight(x+.00001)-bridgeHeight(x-.00001))<.00001);
}
for(const aspect of [.52,1.77]){
  const eye=new T.PerspectiveCamera(aspect<1?68:55,aspect,.05,580);
  eye.userData.closeView=1;
  for(const [x,z] of [[-12.14,-65.8],[-14,-63.7],[-15,-66.46]]){
    const view=frameGarden(x,z,'table');
    studyView(eye,hero.root,x,.34,z,view.yaw,view.pitch,0);
    const pos=new T.Vector3(-15.02,3.033,-68.99).project(eye);
    assert.ok(Math.abs(pos.x)<.001&&Math.abs(pos.y)<.001);
  }
}

// Inspect the relief map used for the specular response of oil paint.
let tile;
globalThis.document={createElement:()=>({getContext:()=>({
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  putImageData:im=>tile=im.data
})})};
paintFilm();
for(let c=0;c<3;c++){
  let lo=255,hi=0;
  for(let j=c;j<tile.length;j+=4){lo=Math.min(lo,tile[j]);hi=Math.max(hi,tile[j])}
  assert.ok(lo<85&&hi>171);
}
bristleGround(true);
const wood=tile;
bristleGround(false);
assert.notDeepEqual(tile,wood);
bristleGround(true);
assert.deepEqual(tile,wood);
console.log('The deck, study on the easel, loupe, gravel and timber verified.');
console.log('Wave propagation, shore UVs, footsteps, lily tilt, mirrored joints, layer isolation, loupe framing and paint relief verified.');
