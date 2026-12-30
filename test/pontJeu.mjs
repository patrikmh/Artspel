import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {pontJeu} from '../src/pontJeu.js';
import {bridgeHeight} from '../src/pont.js';

let depth=0;
function finite(...args){
 for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a));
}
const g=new Proxy({
 save(){depth++},restore(){assert.ok(--depth>=0)},
 createRadialGradient(...args){finite(...args);return {addColorStop:finite}}
},{get:(target,name)=>target[name]??finite});

// Project the actual deck. Both the portrait camera and a very short
// landscape strip must be playable with the same direct taps.
for(const [w,h,reduced] of [[1363,936,false],[390,844,false],[844,350,true],[320,640,true]]){
 const cam=new PerspectiveCamera(w/h<.9?68:56,w/h,.05,580);
 cam.position.set(0,1.58,8.52);cam.lookAt(0,0,-6);cam.updateMatrixWorld();
 const ppu=new Vector3(1,bridgeHeight(0),-6).project(cam).x*w/2;
 const range=Math.min(7.7,.366*w/ppu);
 const touch=u=>(new Vector3(u*range,bridgeHeight(u*range),-6).project(cam).x+1)*w/2;
 let wins=[],tones=[],cue='';
 const c={cam,w,h,g,dt:.09,t:0,light:0,keys:new Set(),reduced,draft:{},
   tone:n=>tones.push(n),progress:s=>{assert.ok(s.length<=65);cue=s},
   say:()=>assert.fail('Only explicit hints should supply help'),finish:r=>wins.push(r.trace)};
 let p=pontJeu(c);
 const tick=(time=1)=>{
   for(let i=0;i<Math.round(time/c.dt);i++){c.t+=c.dt;p.draw();assert.equal(depth,0)}
   for(let n=1;n<4;n++)assert.ok(p.hint(n).length<=65);
 };
 const tap=u=>{p.down(touch(u),h*.3);p.up(touch(u),h*.3)};
 assert.match(cue,/scarf/);tick();
 // Perfect reflection outside dawn. Dawn away from the bead is also inert.
 tap(-.6);tick(2);c.light=2;tap(.6);tick();c.light=3;tap(-.6);tick(2);
 c.light=1;tick();assert.deepEqual(tones,[]);assert.deepEqual(c.draft,{});
 tap(0);tick(1.5);assert.deepEqual(tones,[5]);
 tap(.6);tick(1.6);assert.deepEqual(c.draft,{});
 tap(-.6);tick(3);assert.equal(c.draft.phase,1);assert.match(cue,/two pairs of steps/);
 // The old solution no longer works in noon light. Nor can evening alone
 // solve it, even walking over the rose in both directions.
 c.light=2;tap(.4);tick();tap(1);tick();tap(.4);tick();
 assert.deepEqual(tones,[5,7]);assert.deepEqual(wins,[]);
 c.light=3;p.down(touch(.4),h*.3);p.move(w,h*.35);tick(2);p.up(w,h*.35);
 assert.deepEqual(tones,[5,7,2,9]);
 c.light=0;tick();c.light=1;tick();
 assert.deepEqual(tones,[5,7,2,9]);assert.match(p.hint(3),/midday light/);
 tap(.4);tick(2);assert.deepEqual(wins,[]);
 // Releasing too early fails safely. Retrying, no clock or precise timing.
 c.light=2;tick();tap(1);tick();tap(.4);tick(2);assert.deepEqual(wins,[]);
 c.light=3;tap(1);tick();c.light=2;tick(2);
 tap(.4);tick(3);tap(.4);tick();
 const trace=Math.round(100*.4*range)/100;
 assert.deepEqual(wins,[trace]);assert.deepEqual(tones.slice(-4),[2,9,6,12]);
 // On returning to the painting, continue with the second pair of flowers.
 p=pontJeu(c);assert.match(cue,/two pairs of steps/);tick();
 c.light=3;tap(1);tick(2);c.light=2;p.key('Space');tick(3);
 assert.deepEqual(wins,[trace,trace]);
 // Reset during the first blossom, release a cancelled drag, then solve
 // with only individual arrow steps and held directions.
 p.reset();assert.deepEqual(c.draft,{});
 c.light=1;tick();p.key('Enter');tick(.8);assert.equal(c.draft.phase,1);
 p.reset();assert.deepEqual(c.draft,{});
 p.down(0,0);p.cancel();p.move(0,0);p.up(0,0);tick(3);
 assert.deepEqual(wins,[trace,trace]);assert.match(cue,/scarf/);
 for(let j=0;j<3;j++)p.key('ArrowLeft');
 tick(3);assert.equal(c.draft.phase,1);
 c.light=3;c.keys.add('KeyD');tick(2);c.keys.clear();tick();
 c.light=2;c.keys.add('ArrowLeft');tick(4);c.keys.clear();
 assert.deepEqual(wins,[trace,trace,trace]);
 // A broad swipe through the centre in dawn light must work without
 // precision, as must casting the shadow after walking to the right bank.
 c.draft={};c.light=0;p=pontJeu(c);
 tap(1);tick();c.light=1;tap(-1);tick(4);assert.equal(c.draft.phase,1);
 c.light=2;tap(1);tick(2);c.light=3;tick();assert.equal(tones.at(-1),9);
 c.light=2;tap(-1);tick(3);
 assert.deepEqual(wins,[trace,trace,trace,trace]);
}
console.log('Bridge: dew, shadow, release, checkpoint, reset and four touch/keyboard viewports verified.');
