import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
// You and Mondrian on the avenue, measured: he leads, you catch up, and from
// then on the two walk side by side, in step, with your hand on the picture.
const stub=()=>{const c=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})});return {getContext:()=>c}};
globalThis.document={createElement:stub};
const {makeTownsfolk}=await import('../src/townsfolk.js'),{makeHumans}=await import('../src/ny/human.js'),{person}=await import('../src/ny/club.js'),{makeDances}=await import('../src/ny/dances.js');
const {makeCompanion,sideBySide,course}=await import('../src/ny/companion.js'),{makeTogether}=await import('../src/ny/together.js'),{makeCart}=await import('../src/ny/street.js');
const index=JSON.parse(readFileSync(new URL('../dist/assets/folk/index.json',import.meta.url))),{sin,cos,PI,abs,hypot,atan2,max,min,exp}=Math,wrap=a=>atan2(sin(a),cos(a)),loud=process.argv.includes('-v');
const flat=new T.MeshBasicMaterial(),cart=makeCart({city:flat,thin:flat},{make:()=>flat}),human=makeHumans(index,{});
const F=makeTownsfolk(new T.Scene(),{height:()=>0,colliders:[]},flat,{only:['hero','piet'].map(id=>person(index,id,{plan:[[0,0,'idle',99]],yaw:0,walk:id})),person:(a,d,k)=>{const r=human(a,d,k);r.show=()=>{};return r},lazy:true,phrases:{},acts:makeDances({beat:()=>0}),free:()=>true,route:()=>[],level:()=>null}),[hero,piet]=F.people,cam=new T.PerspectiveCamera();
hero.puppet={x:0,z:0,yaw:0,speed:0};piet.puppet={x:0,z:0,yaw:0,speed:0};
const H={x:-24,z:-240,face:0,speed:0},P={x:0,z:0,yaw:0,v:0,mode:'push'},goal={id:'far',at:[-60,-100]},trail=[];let clock=0;
const mate=makeCompanion({P,H,cart,piet,push:(x,z)=>[x,z],free:()=>true,gap:()=>9,height:()=>0,goal:()=>goal,playing:()=>true,trail,eye:{yaw:0},cam});cart.towards(true);
const way=course(H.x,H.z,goal),a0=atan2(way[2][0]-way[1][0],way[2][1]-way[1][1]);mate.put(H.x+sin(a0)*3.4+cos(a0)*1.6,H.z+cos(a0)*3.4-sin(a0)*1.6,a0);H.face=PI-a0;
const pair=makeTogether({H,P,hero,piet,cart}),A=new T.Vector3(),B=new T.Vector3(),edge=new T.Line3(),was=hero.rig.arms.map(()=>new T.Quaternion());
const seen={side:0,n:0,step:0,hand:0,far:0,jerk:0,fast:0},dt=1/60;let worst='';
for(let i=0;i<60*34;i++){
  const t=i*dt,fast=2.9;clock=t;const yaw=PI-H.face;
  // You hold the stick forward and steer a little towards the cart.
  const l=mate.lead,c=cart.at,side=(H.x-c.x)*cos(P.yaw)-(H.z-c.z)*sin(P.yaw),s=side<0?-1:1,to=wrap(P.yaw-s*max(-.5,min(.5,(abs(side)-1.22)*.8))-yaw)*(t>6?1:0),want=t>30?0:sideBySide(fast,yaw,P);
  H.face-=to*(1-exp(-dt*4));H.speed+=(want-H.speed)*(1-exp(-dt*5));if(H.speed<.03)H.speed=0;H.x+=sin(H.face)*H.speed*dt;H.z-=cos(H.face)*H.speed*dt;
  {const x=(H.x-c.x)*cos(c.yaw)-(H.z-c.z)*sin(c.yaw),z=(H.x-c.x)*sin(c.yaw)+(H.z-c.z)*cos(c.yaw),q=max(-.6,min(.6,x)),e=hypot(x-q,z);if(e<.56&&e>0){const X=q+(x-q)/e*.56,Z=z/e*.56;H.x=c.x+X*cos(c.yaw)+Z*sin(c.yaw);H.z=c.z-X*sin(c.yaw)+Z*cos(c.yaw)}}
  Object.assign(hero.puppet,{x:H.x,z:H.z,yaw:PI-H.face,speed:H.speed});mate.tick(dt);pair.before(dt,{calm:true,talks:false});cam.position.set(H.x,2,H.z-3);F.tick(t,{x:H.x,z:H.z,speed:H.speed,facing:H.face},cam);mate.hands(dt,clock);pair.after(dt,clock,{calm:true,free:true});
  hero.rig.root.updateMatrixWorld(true);if(t>1)hero.rig.arms.forEach((a,k)=>{const v=2*Math.acos(min(1,abs(a.shoulder.quaternion.dot(was[k]))))/dt;if(v>seen.jerk){seen.jerk=v;worst=t.toFixed(2)+' '+k}});hero.rig.arms.forEach((a,k)=>was[k].copy(a.shoulder.quaternion));
  if(t>12&&t<30){seen.n++;const beside=P.fore>.2&&P.fore<2.3&&abs(side)<1.8;if(beside)seen.side++;if(H.speed>1.9&&H.speed<2.95)seen.fast++;const e=((hero.phase-piet.phase+.5)%1+1)%1-.5;if(t>20&&abs(e)<.10)seen.step++;
    if(pair.holding){seen.hand++;let best=9;hero.rig.arms.forEach(a=>{a.wrist.getWorldPosition(A);for(const k of [-1,1]){cart.face.updateWorldMatrix(true,false);edge.start.set(0,-cart.d,0).applyMatrix4(cart.face.matrixWorld);edge.end.set(k*cart.d,0,0).applyMatrix4(cart.face.matrixWorld);edge.closestPointToPoint(A,true,B);best=min(best,B.distanceTo(A))}});seen.far=max(seen.far,best)}}
}
if(loud)console.log(seen,'worst',worst,'phase',hero.phase,piet.phase,'fore',P.fore,'speeds',H.speed,P.v);
assert.ok(seen.side/seen.n>.9,'they walk side by side only '+(100*seen.side/seen.n).toFixed(0)+'% of the way');assert.ok(seen.fast/seen.n>.88,'the pace is uneven');
assert.ok(seen.step/(60*10)>.7,'they are in step only '+(100*seen.step/600).toFixed(0)+'%');assert.ok(seen.hand/seen.n>.6,'the hand is on the picture only '+(100*seen.hand/seen.n).toFixed(0)+'%');
assert.ok(seen.jerk<12,'an arm jerks '+seen.jerk.toFixed(1)+' at '+worst);
console.log('The two of them: side by side '+(100*seen.side/seen.n).toFixed(0)+'% of the way, in step '+(100*seen.step/600).toFixed(0)+'%, a hand on the picture '+(100*seen.hand/seen.n).toFixed(0)+'%.');
