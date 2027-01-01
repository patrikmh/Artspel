import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
// You and Mondrian on the avenue, measured: he walks at your side, in step,
// stops when you stop, comes along when you run or turn, never walks through
// you, never jerks, and never lets go of the study under his arm.
const stub=()=>{const c=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})});return {getContext:()=>c}};
globalThis.document={createElement:stub};
const {makeTownsfolk}=await import('../src/townsfolk.js'),{makeHumans}=await import('../src/ny/human.js'),{person}=await import('../src/ny/club.js'),{makeDances}=await import('../src/ny/dances.js');
const {makeCompanion}=await import('../src/ny/companion.js'),{makeTogether}=await import('../src/ny/together.js'),{makePicture}=await import('../src/ny/street.js');
const index=JSON.parse(readFileSync(new URL('../dist/assets/folk/index.json',import.meta.url))),{sin,cos,PI,abs,hypot,atan2,max,min,exp}=Math,wrap=a=>atan2(sin(a),cos(a)),loud=process.argv.includes('-v');
const flat=new T.MeshBasicMaterial(),art=makePicture({city:flat,thin:flat},{make:()=>flat}),human=makeHumans(index,{});
const F=makeTownsfolk(new T.Scene(),{height:()=>0,colliders:[]},flat,{only:['hero','piet'].map(id=>person(index,id,{plan:[[0,0,'idle',99]],yaw:0,walk:id})),person:(a,d,k)=>{const r=human(a,d,k);r.show=()=>{};return r},lazy:true,phrases:{},acts:makeDances({beat:()=>0}),free:()=>true,route:()=>[],level:()=>null}),[hero,piet]=F.people,cam=new T.PerspectiveCamera();
hero.puppet={x:0,z:0,yaw:0,speed:0};piet.puppet={x:0,z:0,yaw:0,speed:0};
const H={x:-24,z:-240,face:PI-.35,speed:0},P={x:0,z:0,yaw:0,v:0},goal={id:'far',at:[-60,-100]},trail=[];let clock=0,veer=0;
const mate=makeCompanion({P,H,art,piet,push:(x,z)=>[x,z],free:()=>true,gap:()=>9,height:()=>0,goal:()=>goal,playing:()=>true,trail,eye:{yaw:0},cam});mate.put(H.x+1.1,H.z+.4,PI-H.face);
const pair=makeTogether({H,P,hero,piet}),A=new T.Vector3(),B=new T.Vector3(),was=[...hero.rig.arms,...piet.rig.arms].map(()=>new T.Quaternion());
const seen={side:0,n:0,step:0,steps:0,far:0,jerk:0,pull:0,turn:0,close:9,lost:0,wait:0},dt=1/60;let worst='',vx=0,vz=0,yaw=P.yaw,px=P.x,pz=P.z;
// Off, along the avenue, round a corner, a run, a stop, and then you stand about for a while.
const plan=t=>t<1?[0,0]:t<16?[1.42,0]:t<17.5?[1.42,1.0]:t<26?[1.42,0]:t<32?[3.15,0]:t<41?[1.42,0]:t<42.5?[1.42,-1.0]:t<50?[1.42,0]:[0,0];
for(let i=0;i<60*72;i++){
  const t=i*dt,[want,bend]=plan(t);clock=t;H.speed+=max(-4.4*dt,min((want>2?3.2:2.3)*dt,(want-H.speed)*(1-exp(-dt*9))));if(!want&&H.speed<.05)H.speed=0;veer+=(bend-veer)*(1-exp(-dt*9));H.face+=veer*dt;H.x+=sin(H.face)*H.speed*dt;H.z-=cos(H.face)*H.speed*dt;
  Object.assign(hero.puppet,{x:H.x,z:H.z,yaw:PI-H.face,speed:H.speed});mate.tick(dt);pair.before(dt,{calm:true,talks:false});cam.position.set(H.x,2,H.z-3);F.tick(t,{x:H.x,z:H.z,speed:H.speed,facing:H.face},cam);mate.hands(dt,clock);pair.after(dt,clock);
  for(const p of [hero,piet])p.rig.root.updateMatrixWorld(true);if(t>1)[...hero.rig.arms,...piet.rig.arms].forEach((a,k)=>{const v=2*Math.acos(min(1,abs(a.shoulder.quaternion.dot(was[k]))))/dt;if(v>seen.jerk){seen.jerk=v;worst=t.toFixed(2)+' '+k}});[...hero.rig.arms,...piet.rig.arms].forEach((a,k)=>was[k].copy(a.shoulder.quaternion));
  const d=hypot(P.x-H.x,P.z-H.z),nx=(P.x-px)/dt,nz=(P.z-pz)/dt;if(i>2){seen.pull=max(seen.pull,hypot(nx-vx,nz-vz)/dt);seen.turn=max(seen.turn,abs(wrap(P.yaw-yaw))/dt)}vx=nx;vz=nz;px=P.x;pz=P.z;yaw=P.yaw;seen.close=min(seen.close,d);if(d>seen.lost){seen.lost=d;seen.when=t}
  if(t>5&&t<16||t>21&&t<26||t>45&&t<50){seen.n++;if(d<1.75&&abs((P.x-H.x)*sin(PI-H.face)+(P.z-H.z)*cos(PI-H.face))<1)seen.side++;const e=((hero.phase-piet.phase+.5)%1+1)%1-.5;if(t>10&&t<16||t>47){seen.steps++;if(abs(e)<.12)seen.step++}}
  if(t>55&&t<57.5)seen.wait=max(seen.wait,d);
  // The lower edge of the study lies in his hand.
  A.set(0,-art.side/2+.066,.030).applyMatrix4(art.study.matrixWorld);piet.rig.arms[1].wrist.getWorldPosition(B);if(t>1)seen.far=max(seen.far,A.distanceTo(B));
}
if(loud)console.log(seen,'worst',worst,'phase',hero.phase,piet.phase,'speeds',H.speed,P.v);
assert.ok(seen.side/seen.n>.9,'they walk side by side only '+(100*seen.side/seen.n).toFixed(0)+'% of the way');assert.ok(seen.step/seen.steps>.7,'they are in step only '+(100*seen.step/seen.steps).toFixed(0)+'%');
assert.ok(seen.close>.68,'he walks through you: '+seen.close.toFixed(2));assert.ok(seen.lost<9,'he loses you: '+seen.lost.toFixed(1));assert.ok(seen.wait<2.4,'when you stop he stands '+seen.wait.toFixed(1)+' m away');
assert.ok(seen.pull<9,'he jerks: '+seen.pull.toFixed(1)+' m/s²');assert.ok(seen.turn<3.2,'he spins: '+seen.turn.toFixed(1)+' rad/s');assert.ok(seen.jerk<12,'an arm jerks '+seen.jerk.toFixed(1)+' at '+worst);assert.ok(seen.far<.05,'the study is '+(seen.far*100).toFixed(0)+' cm out of his hand');
console.log('The two of them: side by side '+(100*seen.side/seen.n).toFixed(0)+'% of the way, in step '+(100*seen.step/seen.steps).toFixed(0)+'%, never closer than '+seen.close.toFixed(2)+' m, the study never out of his hand.');
