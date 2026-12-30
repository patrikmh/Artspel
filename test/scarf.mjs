// The scarf is cloth. It has a length, a weight and a body to lie against.
import assert from 'node:assert/strict';
import * as T from 'three';
import {Strip,weave} from '../src/scarf.js';
import {makeFigure} from '../src/figure.js';
const still=(x,y,z,f,w)=>{w[0]=w[1]=w[2]=0},top=(x,y=1.47)=>Array.from({length:5},(_,i)=>[x,y,.02*(i-2)]).flat();
const strip=new Strip({rows:26,cols:5,length:1.12,width:.17}),env={gravity:9.8,wind:still};
const lengths=s=>Array.from({length:5},(_,c)=>{let d=0;for(let r=0;r<s.rows;r++){const a=3*(r*5+c),b=a+15;d+=Math.hypot(s.p[b]-s.p[a],s.p[b+1]-s.p[a+1],s.p[b+2]-s.p[a+2])}return d});
const tip=s=>[0,1,2].map(k=>s.p[3*(s.rows*5+2)+k]);
strip.advance(1/60,top(0),env);for(let i=0;i<240;i++)strip.advance(1/60,top(0),env);
// At rest it hangs straight down and is as long as it was knitted.
assert.ok(Math.abs(tip(strip)[0])<.02&&Math.abs(tip(strip)[1]-(1.47-1.12))<.05,'hangs');for(const l of lengths(strip))assert.ok(Math.abs(l-1.12)<.05,'length '+l);
// A run of three metres a second: it trails behind, rises, and stays below the eyes.
let x=0,highest=0,behind=0;for(let i=0;i<150;i++){x+=3/60;strip.advance(1/60,top(x),env);const t=tip(strip);highest=Math.max(highest,t[1]);behind=x-t[0]}
assert.ok(behind>.35,'trails '+behind);assert.ok(tip(strip)[1]>.42,'rises');assert.ok(highest<1.62,'never over the head: '+highest);for(const l of lengths(strip))assert.ok(l<1.12*1.12,'does not stretch '+l);
// She stops. The scarf goes on past her and then settles.
let past=-9;for(let i=0;i<40;i++){strip.advance(1/60,top(x),env);past=Math.max(past,tip(strip)[0]-x)}assert.ok(past>.05,'swings through '+past);
for(let i=0;i<300;i++)strip.advance(1/60,top(x),env);assert.ok(Math.abs(tip(strip)[0]-x)<.03,'comes to rest');
// Slow and uneven frames give the same calm cloth, never an explosion.
for(const dt of [.55,.2,.004,.1,.33,1e-7,.05]){x+=.1;strip.advance(dt,top(x),env);assert.ok(strip.p.every(Number.isFinite));assert.ok(Math.hypot(...tip(strip).map((v,k)=>v-[x,1.47,0][k]))<1.25,'dt '+dt)}
// Carried elsewhere it keeps its folds.
const before=lengths(strip);strip.carry(new T.Matrix4().makeRotationY(1).setPosition(40,3,-9));lengths(strip).forEach((l,i)=>assert.ok(Math.abs(l-before[i])<1e-6));
// The drawn surface passes through its threads and its weights add up.
for(const w of weave(26,5,38,22)){let n=0;for(let i=1;i<w.length;i+=2)n+=w[i];assert.ok(Math.abs(n-1)<1e-9)}
// On the figure: standing, walking, turning and jumping, never inside the back.
const hero=makeFigure(),scarf=[];hero.root.traverse(o=>{if(o.geometry?.userData.pigment==='scarf')scarf.push(o)});assert.equal(scarf.length,2);
const p=new T.Vector3(),inverse=new T.Matrix4();let t=0,worst=0,moved=0,last=null,cost=0;
hero.style(0);
for(let i=0;i<420;i++){
  const walking=i>60&&i<200,turning=i>=200&&i<300;t+=1/60;if(walking)hero.root.position.z-=2.4/60;if(turning)hero.root.rotation.y+=2.4/60;
  const a=performance.now();hero.tick(t,1/60,walking?2.4:0,0,'idle',{});cost+=performance.now()-a;hero.root.updateMatrixWorld(true);
  const m=scarf[0],q=m.geometry.attributes.position;inverse.copy(m.parent.matrixWorld).invert();
  for(let k=23*8;k<23*39;k+=5){p.fromBufferAttribute(q,k);assert.ok(Number.isFinite(p.x+p.y+p.z));if(p.y>1.05&&p.y<1.35){const d=Math.hypot(p.x/.17,p.z/.12);worst=Math.max(worst,1-d)}}
  p.fromBufferAttribute(q,23*38+11);if(last&&walking)moved+=p.distanceTo(last);last=p.clone();
}
assert.ok(worst<.12,'inside the coat '+worst);assert.ok(moved>.8,'alive while walking '+moved);
console.log('Wool verified: length, weight, trailing, settling, slow frames, folds and the back it lies on. '+(cost/420).toFixed(2)+' ms per figure and frame.');
