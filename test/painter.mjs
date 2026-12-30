// Ten minutes of Vincent, at work, talking and without his brush. Nothing may
// snap: joints keep a human pace, the arms reach their goal, shoes stay put.
import assert from 'node:assert/strict';
import * as T from 'three';
import {makePainter} from '../src/painter.js';
import {makeHand} from '../src/hands.js';
import {makeNotice} from '../src/notice.js';
const g=(p,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);p?.add(o);return o};
const root=g(),rig=g(root),body=g(rig,0,.86,0),head=g(body,0,.598,.018);
const arm=s=>{const shoulder=g(body,s*.204,.443,0),elbow=g(shoulder,0,-.319,0),hand=g(elbow,0,-.301,0);return {shoulder,elbow,hand}};
const right=arm(-1),left=arm(1),tool=g(right.hand,0,0,.031),tip=g(tool,0,.276,0);
const legs=new T.Mesh(new T.BoxGeometry(.4,.86,.3,4,12,2).translate(0,.437,0));
const free=makeHand(new T.MeshBasicMaterial({vertexColors:true}),-1);right.hand.add(free.mesh);
const painter=makePainter({rig,body,head,right,left,tool,legs,free});
const lines=['I can hear him drawing. No, look at the sky, the village down there!','Perhaps you should hold the brush and paint something big.','Quiet, a moment. Do you hear that scratching?','I have ruined better evenings than this one. Go on.'];
const joints={shoulder:right.shoulder,elbow:right.elbow,hand:right.hand,other:left.shoulder,head,body},old={},peak={},acts=new Set(),p=new T.Vector3(),q=new T.Vector3();
const rest=legs.geometry.attributes.position.array.slice();let palette=9,sky=-9,slide=0,feet;
for(let i=0;i<60*600;i++){
  const t=i/60,talking=t%97>80,brush=t<420,level=talking?Math.max(0,Math.sin(t*9)*Math.sin(t*2.3)):0;
  painter.tick(t,1/60,{speech:lines[Math.floor(t/97)%lines.length],age:t%97-80,listening:t%97>94?1:0,talking,level,brush,attend:talking?1:0,yaw:.3*Math.sin(t*.1),offer:0});acts.add(painter.act);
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
assert.ok(acts.size>=24,'too few things to do');assert.ok(slide<.002,'a planted shoe slides');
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
// Every line has a mood for each sentence, every mood a face of its own, and
// the hands know what the words are about.
const {score,moods,makeSoul,muscles}=await import('../src/acting.js'),{roles}=await import('../src/phrases.js'),{extra}=await import('../src/conversations.js'),{cast}=await import('../src/cast.js');
const used=new Set(),signs=new Set();let mute=0,total=0;
for(const id of ['vincent','boy','woman',...cast.map(c=>c.id)])for(const line of [...(roles[id]||[]),...extra(id),...(cast.find(c=>c.id===id)?.talk.flat().map(l=>l[0])||[])]){const q=score(line,3,id);total++;for(const x of q.sentences){assert.ok(moods[x.mood],line);used.add(x.mood)}q.beats.forEach((b,i)=>{signs.add(b.kind);assert.ok(b.t>=0&&b.t<=3&&(!i||b.t>q.beats[i-1].t),line)});if(!q.beats.length)mute++}
assert.ok(used.size>=15&&signs.size>=14&&mute<total*.25,[used.size,signs.size,mute,total].join());
const faces=Object.keys(moods).map(m=>{const soul=makeSoul('x',5);let o;for(let i=0;i<90;i++)o=soul.tick(i/30,1/30,{doing:m});return muscles.map(k=>o.face[k])});
for(let i=0;i<faces.length;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(...faces[i].map((v,k)=>v-faces[j][k]))>.22,Object.keys(moods)[i]+' looks like '+Object.keys(moods)[j]);
console.log('Vincent: palette, sky, '+acts.size+' habits, '+used.size+' moods, '+signs.size+' gestures, planted shoes and no snap in ten minutes.');
