import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
// How the people of New York move, measured. Nobody slides, nobody snaps, no hand goes through
// a chest, and nobody stands like a post.
const stub=()=>{const c=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})});return {getContext:()=>c}};
globalThis.document={createElement:stub};
const {makeTownsfolk}=await import('../src/townsfolk.js');
const {makeHumans}=await import('../src/ny/human.js'),{person}=await import('../src/ny/club.js');
const {makeDances,steps}=await import('../src/ny/dances.js');let now=0;
const index=JSON.parse(readFileSync(new URL('../dist/assets/folk/index.json',import.meta.url)));
const {abs,max,min,hypot,sin,cos,PI,atan2}=Math,wrap=a=>atan2(sin(a),cos(a)),loud=process.argv.includes('-v');
const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),I=new T.Matrix4();
export function watch(p){
  const rig=p.rig,h=p.def.build.h,real=p.def.build.real,sole=real?.0835:.085,s={slide:0,slides:0,planted:0,worst:0,snap:[],deep:0,deepAt:'',n:0,still:0,frozen:0,bad:[],moves:new Float64Array(8),hands:0,sink:0};
  const joints={hips:rig.hips,spine:rig.spine,neck:rig.neck,head:rig.head};['R','L'].forEach((k,i)=>{const a=rig.arms[i],l=rig.legs[i];Object.assign(joints,{['shoulder'+k]:a.shoulder,['elbow'+k]:a.elbow,['wrist'+k]:a.wrist,['hip'+k]:l.hip,['knee'+k]:l.knee,['ankle'+k]:l.ankle})});
  const was={},vel={};const pts=[0,1].map(()=>({heel:new T.Vector3(),toe:new T.Vector3(),seen:false}));
  s.see=(dt,label='')=>{
    rig.root.updateMatrixWorld(true);s.n++;const ground=p.ground??0;
    rig.legs.forEach(({ankle},i)=>{const q=pts[i],he=A.set(0,-sole,-.050).applyMatrix4(ankle.matrixWorld),to=B.set(0,-sole,.118).applyMatrix4(ankle.matrixWorld);
      if(q.seen&&dt){let best=9;for(const [now,old] of [[he,q.heel],[to,q.toe]])if(now.y-ground<.006*h&&old.y-ground<.006*h)best=min(best,hypot(now.x-old.x,now.z-old.z));
        if(best<9){s.planted++;s.slide+=best;const v=best/dt;if(v>.10)s.slides++;if(v>s.worst){s.worst=v;s.worstAt=label}}}
      s.sink=min(s.sink,he.y-ground,to.y-ground);q.heel.copy(he);q.toe.copy(to);q.seen=true;if(rig.legs[i].knee.rotation.x<-.02)s.bad.push('knee '+label)});
    let motion=0;for(const [k,o] of Object.entries(joints)){const q=o.quaternion,w=was[k];assert.ok(Number.isFinite(q.x+q.y+q.z+q.w),p.def.id+' '+k+' '+label);if(w&&dt){const ang=2*Math.acos(min(1,abs(q.dot(w)))),v=ang/dt;motion+=ang;const j=abs(v-(vel[k]||0));if(vel[k]!==undefined&&j>6.5)s.snap.push([+j.toFixed(1),k,label,s.n]);vel[k]=v;w.copy(q)}else was[k]=q.clone()}
    if(motion<.0009)s.still++;else s.still=0;s.frozen=max(s.frozen,s.still*dt);
    // A hand inside a chest.
    I.copy(rig.spine.matrixWorld).invert();const w=p.def.build.w||1;rig.arms.forEach(({wrist,elbow},i)=>{for(const [o,r,nm] of [[wrist,.0,'wrist'],[elbow,.0,'elbow']]){o.getWorldPosition(C).applyMatrix4(I);if(C.y<.02||C.y>.40)continue;const d=1-hypot(C.x/(.125*w),C.z/.085);if(d>s.deep){s.deep=d;s.deepAt=nm+' '+label}}});
  };
  return s;
}
const rows=[],all=[];const report=(name,s)=>{all.push([name,s]);rows.push({name,slide:(s.slide/max(1,s.planted)*60*130).toFixed(1),slides:(100*s.slides/max(1,s.planted)).toFixed(1)+'%',worst:s.worst.toFixed(2)+' '+(s.worstAt||''),snaps:s.snap.length,top:s.snap.sort((a,b)=>b[0]-a[0]).slice(0,3).map(q=>q.join(' ')).join(' | '),deep:s.deep.toFixed(2)+' '+s.deepAt,frozen:s.frozen.toFixed(1),sink:s.sink.toFixed(3),bad:[...new Set(s.bad)].slice(0,2).join()});return s};
// ——— New York ———
const ids=['hero','piet','sal','ruth','abe','willem','dot','ferrante','loretta','clarence','harriet','tomasz','eddie','gus'];
const human=makeHumans(index,{});
const acts=['idle','gaze','rub','heart','offer','talk','inspect','salute','call','boogie','charleston','ruler','sway','clap','cheer','wave','pockets','scarf','blow','glasses','measure','behind'];
{const F=makeTownsfolk(new T.Scene(),{height:()=>0,colliders:[]},new T.MeshBasicMaterial(),{only:ids.map((id,i)=>person(index,id,{plan:[[0,0,'idle',99]],yaw:0,walk:['hero','piet'].includes(id)?id:'plain'})),person:(a,d,k)=>{const r=human(a,d,k);r.show=()=>{};return r},lazy:true,phrases:{},acts:makeDances({beat:()=>now*2.2}),free:()=>true,route:()=>[],level:()=>null,seconds:()=>3}),cam=new T.PerspectiveCamera(),W=F.people.map(watch);
 // A walk as anybody takes it: off, round a corner, a stop, an about turn, a slow bit, a quick bit, then standing about.
 const path=t=>t<2?[0,0]:t<7?[1.25,0]:t<9.5?[1.25,1.1]:t<12?[1.3,-1.0]:t<14?[0,0]:t<15.2?[0,2.6]:t<19?[.6,.25]:t<23?[2.0,.5]:t<24?[0,0]:t<27?[1.3,0]:[0,0];
 F.people.forEach((p,i)=>p.puppet={x:0,z:0,yaw:0,speed:0,free:false});
 for(let i=0;i<60*130;i++){const t=i/60;now=t;const q=path(t);F.people.forEach((p,k)=>{const u=p.puppet;u.speed+=(q[0]-u.speed)*(1-Math.exp(-4/60));if(u.speed<.02&&!q[0])u.speed=0;u.yaw+=q[1]/60;u.x+=sin(u.yaw)*u.speed/60;u.z+=cos(u.yaw)*u.speed/60;const n=Math.floor((t-28)/5);u.act=t<28?undefined:acts[(n+k)%acts.length];u.talking=u.act==='talk';u.level=u.talking?max(0,sin(t*9)*sin(t*2.1)):0;u.free=u.talking});
   cam.position.set(F.people[0].x,1.6,F.people[0].z+4);F.tick(t,{x:0,z:5,speed:0,facing:0,talk:{text:'I walked all the way down from the hospital and nobody said a word to me, not one.',age:(t%5),seconds:5}},cam);F.people.forEach((p,k)=>{if(i>60)W[k].see(1/60,t<28?'walk '+t.toFixed(1):p.act)})}
 F.people.forEach((p,k)=>report(p.def.id,W[k]))}
// ——— A bench: down, a while, and up again ———
{const F=makeTownsfolk(new T.Scene(),{height:()=>0,colliders:[]},new T.MeshBasicMaterial(),{only:['hero','piet'].map(id=>person(index,id,{plan:[[0,0,'idle',99]],yaw:0,walk:id})),person:(a,d,k)=>{const r=human(a,d,k);r.show=()=>{};return r},lazy:true,phrases:{},free:()=>true,route:()=>[],level:()=>null}),cam=new T.PerspectiveCamera(),W=F.people.map(watch);
 for(const p of F.people)p.puppet={x:0,z:.30,yaw:0,speed:0};const hip=F.people.map(()=>[]);
 for(let i=0;i<60*12;i++){const t=i/60;if(i===180)for(const p of F.people)Object.assign(p.puppet,{z:0,sit:1,ground:true,low:.44,reach:[.38,.34]});if(i===420)for(const p of F.people){p.puppet={x:0,z:.42,yaw:0,speed:0}}cam.position.set(0,1.6,4);F.tick(t,{x:0,z:5,speed:0,facing:0},cam);F.people.forEach((p,k)=>{if(i>60)W[k].see(1/60,'bench '+t.toFixed(1));p.rig.hips.getWorldPosition(A);hip[k].push([A.y,A.z])})}
 F.people.forEach((p,k)=>{report(p.def.id+' bench',W[k]);let j=0;for(let i=61;i<hip[k].length;i++)j=max(j,hypot(hip[k][i][0]-hip[k][i-1][0],hip[k][i][1]-hip[k][i-1][1])*60);rows[rows.length-1].bad='hips '+j.toFixed(2)+' m/s, lowest '+min(...hip[k].map(q=>q[0])).toFixed(2)})}
// ——— The two who walk all night take the steps that people were recorded taking ———
for(const [who,v,low,high] of [['hero',.62,60,95],['hero',1.42,100,126],['hero',3.15,145,185],['piet',1.12,95,130]]){
 const F=makeTownsfolk(new T.Scene(),{height:()=>0,colliders:[]},new T.MeshBasicMaterial(),{only:[person(index,who,{plan:[[0,0,'idle',99]],yaw:0,walk:who})],person:(a,d,k)=>{const r=human(a,d,k);r.show=()=>{};return r},lazy:true,phrases:{},free:()=>true,route:()=>[],level:()=>null}),p=F.people[0],u=p.puppet={x:0,z:0,yaw:0,speed:0},cam=new T.PerspectiveCamera();
 let steps=0,air=0,n=0,was=[0,0],reach=[9,-9],knee=[9,-9];for(let i=0;i<60*24;i++){u.speed+=(v-u.speed)*(1-Math.exp(-4/60));u.z+=u.speed/60;cam.position.set(3,1.6,u.z);F.tick(i/60,{x:0,z:5,speed:0,facing:0},cam);const go=p.feet.map(f=>f.go>=0?1:0);if(i>=240){n++;if(go[0]&&go[1])air++;for(let k=0;k<2;k++){if(was[k]&&!go[k])steps++;reach=[min(reach[0],p.feet[k].Z),max(reach[1],p.feet[k].Z)];const b=p.rig.legs[k].knee.rotation.x;knee=[min(knee[0],b),max(knee[1],b)]}}was=go}
 const beat=steps/n*3600,name=who+' at '+v;assert.ok(beat>low&&beat<high,name+': '+beat.toFixed(0)+' steps a minute');assert.ok(v>2?air/n>.2&&air/n<.5:air===0,name+': both feet off the ground '+(100*air/n).toFixed(0)+'%');
 assert.ok(knee[0]>0&&knee[0]<.42,name+' never straightens a knee: '+knee[0].toFixed(2));assert.ok(knee[1]>.95,name+' drags his feet: '+knee[1].toFixed(2));assert.ok(-reach[0]>reach[1],name+' walks as if he sat: '+reach.map(x=>x.toFixed(2)).join(' '))}
if(loud)console.table(rows);

// The limits. Before the shoes were put down properly 18 frames in a hundred slid.
for(const [name,s] of all){const slid=s.slides/max(1,s.planted),bench=name.includes('bench'),top=s.snap[0]||[0,'',''];
  assert.ok(slid<(bench?.10:.032),name+' slides '+(100*slid).toFixed(1)+'%');assert.ok(s.sink>-.04,name+' stands in the pavement '+s.sink);assert.ok(top[0]<32,name+' jerks: '+top.join(' '));assert.ok(s.snap.filter(q=>q[0]>14).length<8,name+' jerks too often');assert.ok(s.deep<.6,name+' has a hand in the chest: '+s.deepAt);assert.ok(s.frozen<4,name+' stands like a post');assert.equal(s.bad.length,0,name+' '+s.bad[0])}
console.log('Movement: '+(all.length-2)+' New Yorkers walk, turn, run, stop, talk and dance; '+(100*all.reduce((a,[,s])=>a+s.slides,0)/all.reduce((a,[,s])=>a+s.planted,0)).toFixed(1)+'% of planted frames slide, no shoe below the pavement, two of them sit down and get up.');
