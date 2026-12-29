// Ten minutes of Vincent, at work, talking and without his brush. Nothing may
// snap: joints keep a human pace, the arms reach their goal, shoes stay put.
import assert from 'node:assert/strict';
import * as T from 'three';
import {makePainter} from '../src/painter.js';
import {makeNotice} from '../src/notice.js';
const g=(p,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);p?.add(o);return o};
const root=g(),rig=g(root),body=g(rig,0,.86,0),head=g(body,0,.598,.018);
const arm=s=>{const shoulder=g(body,s*.204,.443,0),elbow=g(shoulder,0,-.319,0),hand=g(elbow,0,-.301,0);return {shoulder,elbow,hand}};
const right=arm(-1),left=arm(1),tool=g(right.hand,0,0,.031),tip=g(tool,0,.276,0);
const legs=new T.Mesh(new T.BoxGeometry(.4,.86,.3,4,12,2).translate(0,.437,0));
const painter=makePainter({rig,body,head,right,left,tool,legs});
const joints={shoulder:right.shoulder,elbow:right.elbow,hand:right.hand,other:left.shoulder,head,body},old={},peak={},acts=new Set(),p=new T.Vector3(),q=new T.Vector3();
const rest=legs.geometry.attributes.position.array.slice();let palette=9,sky=-9,slide=0,feet;
for(let i=0;i<60*600;i++){
  const t=i/60,talking=t%97>80,brush=t<420,level=talking?Math.max(0,Math.sin(t*9)*Math.sin(t*2.3)):0;
  painter.tick(t,1/60,{talking,level,brush,attend:talking?1:0,yaw:.3*Math.sin(t*.1),offer:0});acts.add(painter.act);
  root.updateMatrixWorld(true);
  for(const [k,o] of Object.entries(joints)){
    assert.ok(o.quaternion.toArray().every(Number.isFinite),k);
    if(old[k]){const v=old[k].angleTo(o.quaternion)*60;peak[k]=Math.max(peak[k]||0,v)}old[k]=o.quaternion.clone();
  }
  tip.getWorldPosition(p);if(brush&&!talking){palette=Math.min(palette,p.distanceTo(q.set(.3,1.09,.42)));sky=Math.max(sky,p.y)}
  // The soles only move while they are in the air.
  const a=legs.geometry.attributes.position.array,now=[];
  for(let k=0;k<a.length;k+=3)if(rest[k+1]<.02&&Math.abs(rest[k])>.15)now.push([a[k],a[k+1]-rest[k+1],a[k+2]]);
  if(feet)now.forEach((n,k)=>{if(n[1]<.0005&&feet[k][1]<.0005)slide=Math.max(slide,Math.hypot(n[0]-feet[k][0],n[2]-feet[k][2]))});feet=now;
}
if(process.env.REPORT)console.log(peak,{palette,sky,slide},[...acts]);
assert.ok(palette<.09,'the brush never reaches the palette');assert.ok(sky>1.7,'nor the sky');
assert.ok(acts.size>=11,'too few things to do');assert.ok(slide<.002,'a planted shoe slides');
for(const [k,v] of Object.entries(peak))assert.ok(v<(k==='hand'?26:k==='shoulder'||k==='elbow'?16:9),k+' snaps: '+v.toFixed(1));
// Attention moves on: with two things in sight neither is stared at.
const look=makeNotice(),times={};
for(let t=0;t<60;t+=.1){const n=look(t,{x:0,z:0,facing:0},[{id:'a',x:1,z:-3,y:1,pull:.9,reach:6,live:true},{id:'b',x:-1,z:-3,y:1,pull:.9,reach:6},{id:'behind',x:0,z:4,y:1,pull:1,reach:9}]);const k=n?n[0]+','+n[1]:'none';times[k]=(times[k]||0)+.1}
assert.ok(!times['0,4']&&times['1,-3']>4&&times['-1,-3']>2&&times.none>8,JSON.stringify(times));
// She answers a greeting, but does not wave at nobody on her way out.
globalThis.document={createElement(){const c=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})});return {getContext:()=>c}}};
const {makeFigure}=await import('../src/figure.js'),hero=makeFigure();hero.style(0);let clock=0;
const upperArm=hero.root.children[0].children[0].children.filter(o=>o.isGroup&&Math.abs(Math.abs(o.position.x)-.2)<.02&&o.position.y>1.3)[0];
const lifted=hail=>{let most=0;for(let i=0;i<150;i++){clock+=1/60;hero.tick(clock,1/60,0,0,'idle',{ground:()=>0,hail,notice:[0,-3,1.5,1]});most=Math.max(most,-upperArm.rotation.z)}return most};
lifted(undefined);lifted(3);assert.ok(lifted(4)>1.05,'no wave back');assert.ok(lifted(undefined)<1.05,'waves at nobody');
console.log('Vincent: palette, sky, eleven habits, planted shoes and no snap in ten minutes.');
