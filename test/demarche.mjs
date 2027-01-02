import assert from 'node:assert/strict';
import * as T from 'three';
import {makeFigure} from '../src/figure.js';
import {walkGarden,walkAbout} from '../src/walk.js';
import {makeTempo,makeSecondWind,paceFor,paceAlong,tempo} from '../src/tempo.js';
import {waypointRadius} from '../src/path.js';
import {walk,jog} from '../src/allures.js';

// Stub canvas painting, keep the actual joints, transforms and garments.
const noop=()=>{},gradient=()=>({addColorStop:noop});
globalThis.document={createElement(){
  const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
    getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??noop});
  return {getContext:()=>ctx};
}};
const {hypot,abs,min,max,sin,cos,atan2,PI}=Math,lawn={height:()=>0,onPont:()=>false,wet:()=>false};

// The walker on a lawn, dressed for one of the paintings, with her joints within reach.
function walker(world=2,stage=lawn){
  const hero=makeFigure();hero.style(world);
  const body=hero.root.children[0],legs=body.children.filter(o=>o.isGroup&&o.children.some(k=>k.isGroup&&abs(k.position.y+.423)<1e-6));
  const upper=body.children.find(o=>o.isGroup&&!legs.includes(o)),arms=upper.children.filter(o=>o.isGroup&&o.children.some(k=>k.isGroup&&abs(k.position.y+.309)<1e-6));
  const knees=legs.map(o=>o.children.find(k=>k.isGroup)),ankles=knees.map(o=>o.children.find(k=>k.isGroup)),boots=ankles.map(a=>a.children.find(o=>o.isMesh));
  const s={x:0,z:0,t:0,heading:0,speed:0},q=new T.Vector3();
  assert.ok(legs.length===2&&arms.length===2&&boots.every(Boolean));
  return {hero,body,legs,knees,ankles,arms,upper,s,
    go(x,z,speed,heading,pace,dt,coarse=true,reduced=false){
      s.x+=x*dt;s.z+=z*dt;s.t+=dt;s.speed=speed;s.heading=heading;
      const tick=hero.tick;if(coarse)hero.tick=(t,d,v,p,g,env)=>tick(t,d,v,p,g,{...env,intermediate:true});
      const to={x:s.x,z:s.z,facing:heading,speed,phase:1,gesture:speed>.22?'walk':'idle',elapsed:s.t,dt,reduced,pace};
      if(world===2)walkGarden(hero,stage,{...to,t:s.t,reachStarted:-1e9});else walkAbout(hero,stage,{...to,span:dt});
      hero.tick=tick;
    },
    // The lowest point of a boot as it is drawn, and how high it is.
    sole(i){
      hero.root.updateMatrixWorld(true);const p=boots[i].geometry.attributes.position;let low=Infinity,who=0;
      for(let k=0;k<p.count;k+=2){q.fromBufferAttribute(p,k).applyMatrix4(boots[i].matrixWorld);const h=q.y-stage.height(q.x,q.z);if(h<low){low=h;who=k}}
      return {low,who,at:k=>q.fromBufferAttribute(p,k).applyMatrix4(boots[i].matrixWorld).clone()};
    }
  };
}

// The strides come from people. They keep the timing of people.
for(const a of [walk,jog])for(const [k,c] of Object.entries(a.c)){
  assert.ok(c.every(row=>row.length===c[0].length&&row.every(Number.isFinite)),k);
}
// She is not equally tall in every painting, but she is a person in all of them.
for(const world of [2,0,1,3,5]){
const seen={};
for(const v of world===2?[.45,.95,1.55,2.45,3.25]:[.8,1.55,3.25,4.6]){
  const w=walker(world),dt=1/60,n=world===2?240:120;for(let i=0;i<240;i++)w.go(0,-v,v,0,v,dt);
  const plants=w.hero.plant;for(let i=0;i<480;i++)w.go(0,-v,v,0,v,dt);const cadence=(w.hero.plant-plants)/8;
  const knee=[180,0],height=[9,-9];let slide=0,held=0,flight=0,before=null,across=0;
  for(let i=0;i<n;i++){
    w.go(0,-v,v,0,v,dt,false);const soles=[0,1].map(w.sole);
    assert.ok(min(soles[0].low,soles[1].low)>-.004,`a boot in the ground at ${v} m/s in painting ${world}`);
    flight+=min(soles[0].low,soles[1].low)>.006;
    // What carries the weight stays where it is.
    soles.forEach((a,j)=>{const b=before?.[j];if(b&&a.low<.004&&b.low<.004){const p=a.at(b.who);slide+=hypot(p.x-b.p.x,p.z-b.p.z);held++}});
    before=soles.map(a=>({low:a.low,who:a.who,p:a.at(a.who)}));
    for(const k of w.knees){const a=-T.MathUtils.radToDeg(k.rotation.x);knee[0]=min(knee[0],a);knee[1]=max(knee[1],a)}
    height[0]=min(height[0],w.body.position.y);height[1]=max(height[1],w.body.position.y);
    // Left arm with the right leg.
    const fore=w.ankles.map(a=>a.getWorldPosition(new T.Vector3()).z-w.s.z),hands=w.arms.map(a=>a.children.find(k=>k.isGroup&&abs(k.position.y+.309)<1e-6).children.find(k=>k.isGroup).getWorldPosition(new T.Vector3()).z-w.s.z);
    across+=(fore[0]-fore[1])*(hands[0]-hands[1]);
  }
  const a=seen[v]={cadence,slide:slide/held/dt,flight:flight/n,knee,bob:height[1]-height[0]};
  a.step=v/a.cadence;
  assert.ok(a.slide<.02,`the sole slides at ${v} m/s in painting ${world}: ${a.slide}`);
  assert.ok(knee[0]>2&&knee[0]<22&&knee[1]>45&&knee[1]<125,`knee ${knee} at ${v} m/s in painting ${world}`);
  assert.ok(across<0,'arms against legs');assert.ok(a.bob>.012&&a.bob<.13);
  if(v<2)assert.equal(a.flight,0,`both feet off the ground at ${v} m/s in painting ${world}`);else assert.ok(a.flight>.12,`no flight at ${v} m/s in painting ${world}`);
}
// A stroll has few and short steps. Speed comes from both.
const order=Object.values(seen);for(let i=1;i<order.length;i++)assert.ok(order[i].cadence>order[i-1].cadence-.13&&order[i].step>order[i-1].step);
assert.ok(seen[1.55].cadence>1.7&&seen[1.55].cadence<2.3&&seen[3.25].cadence>2.4&&seen[3.25].cadence<3.1&&!(seen[4.6]?.cadence>3.4),`steps per second of a person in painting ${world}: ${order.map(a=>a.cadence)}`);
}

// The stick: nothing in the middle, a stroll near it, a half run at the rim.
let last=0;for(let p=0;p<=1.0001;p+=.01){const v=paceFor(p);assert.ok(v>=last);last=v}
assert.equal(paceFor(.04),0);assert.ok(paceFor(.15)>0&&paceFor(.25)<.9&&paceFor(.6)<1.6&&paceFor(1)===tempo.jog&&paceFor(1.4)===tempo.jog);

// Far out in an open landscape, whoever keeps pushing breaks into a run.
{
  const wind=makeSecondWind();let v;for(let i=0;i<60;i++)v=wind(tempo.jog,1/60,4.6);assert.equal(v,tempo.jog);
  for(let i=0;i<240;i++)v=wind(tempo.jog,1/60,4.6);assert.ok(v>4.5);
  for(const a of [tempo.walk,0])assert.equal(wind(a,1/60,4.6),a,'she listens at once');
  for(let i=0;i<300;i++)v=wind(tempo.jog,1/60,0);assert.equal(v,tempo.jog,'nobody runs in a garden or a museum');
}

// A restless thumb for fifteen seconds. Nothing jumps, whatever it asks for.
for(const world of [2,0,5]){
  const w=walker(world),will=makeTempo(),dt=1/60,joints=[...w.legs,...w.knees,...w.arms,w.upper];let seed=5,dir=0,push=0,left=0,y=null,prev=null;
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  for(let i=0;i<900;i++){
    if((left-=dt)<0){left=.3+rnd()*1.6;const r=rnd();push=r<.2?0:r<.55?.3+.3*rnd():1;if(rnd()<.6)dir+=(rnd()-.5)*(rnd()<.3?6.28:2)}
    const was=will.speed,turned=will.heading;will.step(push?sin(dir):0,push?-cos(dir):0,paceFor(push),dt);
    assert.ok(abs(will.speed-was)<.14&&abs(atan2(sin(will.heading-turned),cos(will.heading-turned)))<.18,'speed and direction change gradually');
    w.go(will.x,will.z,will.speed,will.heading,will.pace,dt,false);
    const now=joints.map(o=>o.quaternion.clone());
    if(prev)now.forEach((q,j)=>assert.ok(q.angleTo(prev[j])<.36,`joint ${j} jumps ${q.angleTo(prev[j])} at ${i} in painting ${world}`));
    if(y!==null)assert.ok(abs(w.body.position.y-y)<.032,`the hips jump ${w.body.position.y-y} at ${i} in painting ${world}`);
    prev=now;y=w.body.position.y;
    if(i%6===0)for(const j of [0,1])assert.ok(w.sole(j).low>-.006,'a boot in the ground in a turn');
  }
  // Thumb off: within a second and a half she stands on both feet.
  for(let i=0;i<90;i++){will.step(0,0,0,dt);w.go(will.x,will.z,will.speed,will.heading,will.pace,dt)}
  assert.equal(will.speed,0);
  const feet=w.hero.feet.map(f=>f.clone());for(const f of feet)assert.ok(abs(f.y)<.002&&hypot(f.x-w.s.x,f.z-w.s.z)<.32);
  for(let i=0;i<30;i++)w.go(0,0,0,will.heading,0,dt);
  w.hero.feet.forEach((f,j)=>assert.ok(f.distanceTo(feet[j])<.002,'she stands still'));
}

// Another pace in the middle of a step: a boot in the air finishes its swing.
for(const [a,b] of [[3.25,.6],[1.5,3.25],[3.25,0],[4.6,1.5]])for(let k=0;k<12;k++){
  const w=walker(1),will=makeTempo(),dt=1/60,at=w.ankles.map(()=>null);
  for(let i=0;i<170+4*k;i++){
    const pace=i<110+4*k?a:b;will.step(0,pace?-1:0,pace,dt);w.go(will.x,will.z,will.speed,will.heading,will.pace,dt);w.hero.root.updateMatrixWorld(true);
    w.ankles.forEach((o,j)=>{const p=o.getWorldPosition(new T.Vector3());if(i>100&&at[j])assert.ok(p.distanceTo(at[j])<.19,`a boot jumps ${p.distanceTo(at[j])} from ${a} to ${b} m/s`);at[j]=p});
  }
}

// In a leap both boots leave the ground, and both come back to it.
{
  const w=walker(1),dt=1/60;let t=0,z=0,y=0,vy=0;const low=()=>min(w.sole(0).low,w.sole(1).low);
  const step=air=>{t+=dt;z-=4*dt;w.hero.root.position.set(0,y,z);w.hero.tick(t,dt,4,1,'walk',{ground:()=>air?y-.02:0,heading:0,air:air?{vy}:null})};
  for(let i=0;i<60;i++)step(false);
  vy=5;for(let i=0;i<50;i++){y+=vy*dt;vy-=12*dt;if(y<=0){y=0;break}step(true);if(i>6&&i<40)assert.ok(low()>.1,'a boot left behind on the ground')}
  for(let i=0;i<40;i++){step(false);if(i>12)assert.ok(low()>-.006&&low()<.12)}
}

// Led by the map: every corner of a route is reached, on any screen.
for(const dt of [1/120,1/60,1/24]){
  const points=[[0,-20],[3,-20.5],[3,-26],[-8,-24],[-8.6,-24.2],[-8,-40]],will=makeTempo(),s={x:0,z:0};
  const tail=points.map(([x,z])=>({x,z})),to={...tail.shift(),tail};let t=0,top=0;
  for(;;t+=dt){
    assert.ok(t<30,'she walks in circles');
    let dx=to.x-s.x,dz=to.z-s.z;
    if(hypot(dx,dz)<waypointRadius(2,to.tail.length)){if(!to.tail.length)break;Object.assign(to,to.tail.shift());dx=to.x-s.x;dz=to.z-s.z}
    const go=will.step(dx,dz,paceAlong(will,to,dx,dz),dt,{agile:1.5});s.x+=go.x*dt;s.z+=go.z*dt;top=max(top,will.speed);
  }
  assert.ok(top>3&&will.speed<1.7,'jogs the straights and walks the last bit');
}

// Cloth: the coat stays outside the legs, whoever she is, and comes to rest.
for(const world of [2,0,1,3,5]){
  const w=walker(world),dt=1/60,coat=w.body.children.find(o=>o.isMesh),back=new T.Matrix4(),p=new T.Vector3();
  const hem=()=>{const P=coat.geometry.attributes.position;let z=-9;for(let i=0;i<P.count;i++)if(P.getY(i)<.5&&abs(P.getX(i))<.05)z=max(z,P.getZ(i));return z};
  // The tails: everything that hangs behind her when she stands.
  w.go(0,0,0,0,0,dt,false,true);const tail=[...Array(coat.geometry.attributes.position.count).keys()].filter(k=>{const P=coat.geometry.attributes.position;return P.getY(k)<.75&&abs(atan2(P.getX(k),P.getZ(k)))<1});
  let through=0,seen=0;
  for(let i=0;i<180;i++){
    w.go(0,-3.25,3.25,0,3.25,dt,false);if(i<90||i%3)continue;
    // The tails ride on a calf that is thrown up behind. None of it ends up in front.
    w.hero.root.updateMatrixWorld(true);const P=coat.geometry.attributes.position;
    for(const knee of w.knees){
      if(knee.rotation.x>-.9)continue;back.copy(knee.matrixWorld).invert().multiply(coat.matrixWorld);
      for(const k of tail){p.fromBufferAttribute(P,k).applyMatrix4(back);if(abs(p.x)<.05&&p.y<-.06&&p.y>-.40&&p.z>-.25){seen++;through+=p.z<.06}}
    }
  }
  assert.ok(seen>300&&through/seen<.02,`the calf goes through the coat in painting ${world}: ${through} of ${seen}`);
  w.hero.root.traverse(o=>{if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))});
  for(let i=0;i<240;i++)w.go(0,0,0,0,0,dt,false,true);
  const a=coat.geometry.attributes.position.array.slice(),b=coat.geometry.attributes.position.array;
  for(let i=0;i<6;i++)w.go(0,0,0,0,0,dt,false,true);
  for(let k=0;k<a.length;k++)assert.ok(abs(a[k]-b[k])<.03,`the coat settles in painting ${world}`);
  // Put down somewhere else, the coat comes along with its folds.
  const was=hem();w.s.z-=13.6;for(let i=0;i<4;i++){w.go(0,0,0,0,0,dt,false,true);assert.ok(hem()>was-.06,`the coat is lost on the way in painting ${world}: ${hem()} ${was}`)}
}
console.log('Walk: stroll to half run in five paintings. No slide, no snap, every route reached, the coat stays outside the legs.');
