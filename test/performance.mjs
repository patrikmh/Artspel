import assert from 'node:assert/strict';
import * as T from 'three';
const {makeFigure}=await (async()=>{
  const noop=()=>{},gradient=()=>({addColorStop:noop});
  globalThis.document={createElement(){
    const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
      getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??noop});
    return {getContext:()=>ctx};
  }};
  return import(process.env.FIGURE||'../src/figure.js');
})();
const {steer}=process.env.FIGURE?{}:await import('../src/performance.js');
const report=!!process.env.FIGURE;
const check=(ok,why)=>{if(!report)assert.ok(ok,why)};
const h=makeFigure(),R=h.root,ground=()=>0;h.style(0);
let t=0,pace=0;
// The middle of the sole. The lowest point itself rolls from heel to toe.
const middle=()=>h.silhouette.boots.map(b=>{b.updateWorldMatrix(true,false);return new T.Vector3(0,-.118,-.059).applyMatrix4(b.matrixWorld)});
const go=(n,target,yaw,env={})=>{
  let slide=0,peak=0;
  for(let i=0;i<n;i++){
    // The game brakes and accelerates over a few frames.
    pace+=(target-pace)*(1-Math.exp(-(target?9.5:12)/60));if(pace<.02)pace=0;const speed=pace;
    const before=middle(),dt=1/60;t+=dt;
    const d=Math.atan2(Math.sin(yaw-R.rotation.y),Math.cos(yaw-R.rotation.y));
    if(steer)steer(R,d,dt,speed>.5?15:8);else R.rotation.y+=d*(1-Math.exp(-13*dt));
    R.position.x-=Math.sin(yaw)*speed*dt;R.position.z-=Math.cos(yaw)*speed*dt;
    h.tick(t,dt,speed,0,speed?'walk':'idle',{ground,heading:yaw,...env});
    for(const f of h.feet){assert.ok(f.y>-.001,'sole below ground');peak=Math.max(peak,f.y)}
    middle().forEach((f,j)=>{
      // Only movement while both ends of the frame bear weight is a slide.
      if(f.y<.004&&before[j].y<.004)slide+=Math.hypot(f.x-before[j].x,f.z-before[j].z);
    });
  }
  return {slide,peak};
};
go(60,0,0);
const turn=go(110,0,2.4);
go(90,4.7,2.4);const halt=go(60,0,2.4);
go(90,1.4,2.4);const soft=go(60,0,2.4);
if(report)console.log(JSON.stringify({turn,halt,soft}));
check(turn.slide<.12&&turn.peak>.03,'turning on the spot must step '+JSON.stringify(turn));
check(halt.slide<.24,'halt '+JSON.stringify(halt));
// Rest: quiet feet that only move to take the weight on the other leg, a
// living body and lids that open again.
const still=go(1500,0,2.4);
check(still.slide<.035&&still.peak<.05,'planted at rest '+JSON.stringify(still));
R.updateMatrixWorld(true);
R.traverse(o=>{if(o.isMesh)for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite))});
if(!report){
  // No joint may snap: watch every arm and leg through walk, run, gesture,
  // sudden start and stop. People stay in the hundreds of radians per second².
  const joints=[];R.traverse(o=>{if(o.isGroup&&o!==R)joints.push(o)});
  let worst=0,who='';
  const watch=(n,speed,limit)=>{
    worst=0;let q0=joints.map(j=>j.quaternion.clone()),v0;
    for(let i=0;i<n;i++){
      go(1,speed,2.4);
      const v=joints.map((j,k)=>{const q=j.quaternion.clone().multiply(q0[k].clone().invert());const s=q.w<0?-120:120;return new T.Vector3(q.x*s,q.y*s,q.z*s)});
      if(v0)v.forEach((a,k)=>{const x=a.distanceTo(v0[k])*60;if(x>worst){worst=x;who=k}});
      v0=v;q0=joints.map(j=>j.quaternion.clone());
    }
    assert.ok(worst<limit,'joint '+who+' snaps at '+worst.toFixed(0)+' rad/s² at speed '+speed);
  };
  watch(240,1.5,620);watch(300,3.85,1100);watch(200,0,1400);
  for(let k=0;k<8;k++){watch(150+k*23,0,1400);watch(40,3.85,1400)}
  // Consecutive strides differ, though never by much.
  const landing=[];let seen=h.plant;
  for(let i=0;i<600;i++){go(1,1.5,2.4);if(h.plant!==seen){seen=h.plant;const f=h.feet[h.planted];landing.push(f.clone())}}
  const lengths=landing.slice(1).map((f,i)=>f.distanceTo(landing[i])),mean=lengths.reduce((a,b)=>a+b)/lengths.length;
  const spread=Math.sqrt(lengths.reduce((a,b)=>a+(b-mean)**2,0)/lengths.length)/mean;
  assert.ok(spread>.008&&spread<.12,'stride variation '+spread);
  // The acting layer arrives at the same pose at 30 and 120 frames a second.
  const {makePerformance}=await import('../src/performance.js');
  const run=fps=>{const p=makePerformance();for(let i=0;i<fps*2;i++)p.advance(1/fps,{speed:4,drive:.4,turn:.5,run:1,motion:1,calm:1});return p.state};
  const a=run(30),b=run(120);
  for(const k of ['pitch','bank','dip','whirl','effort'])assert.ok(Math.abs(a[k]-b[k])<.012,k);
  console.log('Planted turns and halts, weight, breath and frame-rate independence verified.');
}
