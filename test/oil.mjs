import assert from 'node:assert/strict';
import {brushWidth,drawLine} from '../src/oil.js';

const colour='#6bbdd8';
for(let tool=0;tool<3;tool++){
 const fast=brushWidth(tool,3,null),slow=brushWidth(tool,.06,null);
 assert.ok(slow>fast*1.7);
 assert.ok(brushWidth(tool,1,.1)<brushWidth(tool,1,.85));
 const eased=brushWidth(tool,3,null,slow);
 assert.ok(fast<eased&&eased<slow);
 assert.ok(brushWidth(tool,99,0)>0&&brushWidth(tool,0,1)<=46);
}

// The same marks should appear after replay, including very short moves
// and sparse tablet events. Drawing must leave the caller's transform intact.
function record(tool){
 const ops=[];
 const ctx=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{
  get:(obj,id)=>obj[id]??((...args)=>{assert.ok(args.every(Number.isFinite));ops.push([id,...args])})
 });
 for(const x of [.1,.103,.89]){
  drawLine(ctx,[.1,.24,7,colour,tool],[x,.24,15,colour,tool],710,320,15,colour,tool)
 }
 const count=id=>ops.filter(([op])=>op===id).length;
 assert.equal(count('save'),count('restore'));
 assert.equal(count('rotate'),2);
 return ops
}
const strokes=[0,1,2].map(record);
assert.deepEqual(strokes,[0,1,2].map(record));
assert.notDeepEqual(strokes[0],strokes[1]);assert.notDeepEqual(strokes[1],strokes[2]);

// Inspect the cross-section in the local frame of each segment. After
// a turn, the incoming knife edge must still lie along the previous cut.
function segment(tool,prev,a,b,scale=1){
 const pts=[],opacity=[];
 const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}}),
  fillRect(){opacity.push(this.globalAlpha)}},{
  get:(obj,id)=>obj[id]??((...p)=>{
   assert.ok(p.every(Number.isFinite));
   if(id==='moveTo'||id==='lineTo')pts.push(p)
  })
 });
 drawLine(ctx,[a[0],a[1],a[2]*scale],b,600*scale,600*scale,b[2]*scale,colour,tool,prev);
 return {pts,opacity}
}
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8);
const a=[.4,.4,20],b=[.6,.4,31],prev=[.2,.4,14];
for(const angle of [-.61,.14,.56]){
 const c=Math.cos(angle),s=Math.sin(angle);
 const before=segment(1,null,prev,a).pts,after=segment(1,prev,a,[a[0]+.2*c,a[1]+.2*s,11]).pts;
 for(let i=0;i<before.length;i+=4){
  const dx=after[i+3][0]-after[i][0],dy=after[i+3][1]-after[i][1];
  near(dx*c-dy*s,before[i+2][0]-before[i+1][0]);
  near(dx*s+dy*c,before[i+2][1]-before[i+1][1])
 }
}
for(const tool of [0,1]){
 assert.deepEqual(segment(tool,a,a,b),segment(tool,null,a,b));
 assert.deepEqual(segment(tool,b,a,b),segment(tool,null,a,b));
 const full=segment(tool,null,a,b).pts,mini=segment(tool,null,a,b,.4).pts;
 full.forEach(([x,y],i)=>{near(x*.4,mini[i][0]);near(y*.4,mini[i][1])})
}
// Optical density at the centre of a finger dab should add up to the
// same amount for one sparse event or a series of short pen samples.
function transmission(n){
 let light=1;
 for(let i=0;i<n;i++){
  const pt=j=>[.17+.07*j/n,.55,23];
  for(const alpha of segment(2,null,pt(i),pt(i+1)).opacity)light*=1-.6*alpha
 }
 return light
}
near(transmission(1),transmission(35));

globalThis.document={createElement:()=>({getContext:()=>({
 createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
})})};
const {artObject}=await import('../src/objects.js');
const path=tool=>[[0,.5,4,colour,tool],[.5,.5,9,colour,tool],[1,.5,18,colour,tool]];
function mesh(knots,mark){
 const group=artObject({xyz:[1,2,3],yaw:.36,scale:2,kind:'ink',color:colour,knots,mark});
 assert.equal(group.userData.base,2);
 assert.equal(group.children.length,1);
 const {geometry,material}=group.children[0];
 assert.ok(material.vertexColors);
 const {color,position}=geometry.attributes;
 assert.ok(position.array.every(Number.isFinite)&&color.array.every(Number.isFinite));
 assert.equal(position.count,color.count);
 assert.ok(geometry.index.array.every(i=>i<position.count));
 return position
}
const old=mesh([path(0).map(p=>p.slice(0,4))]);
assert.deepEqual(old.array,mesh([path(0)]).array);
const shapes=[0,1,2].map(tool=>{
 const p=mesh([path(tool)]);
 const large=x=>Math.max(...Array.from({length:p.count},(_,i)=>x*p.getX(i)>.7?Math.abs(p.getY(i)):0));
 assert.ok(large(1)>large(-1)*2,'The wide end should carry more paint');
 return p.array
});
assert.notDeepEqual(shapes[0],shapes[1]);assert.notDeepEqual(shapes[1],shapes[2]);
const full=mesh(Array.from({length:25},(_,i)=>path(i%3)),[[[0,0],[.5,.85],[.5,.85],[.7,.1]]]);
assert.ok(full.count>old.count*10);
for(const kind of ['sun','cypress']){
 const obj=artObject({xyz:[0,0,0],yaw:0,kind,color:colour,knots:[path(0)]});
 const parts=obj.children.filter(c=>c.isMesh);
 assert.equal(parts.length,1);
 const pos=parts[0].geometry.attributes.position;
 assert.ok(pos.count>old.count&&pos.array.every(Number.isFinite));
 assert.equal(obj.children.some(c=>c.isSprite),kind==='sun');
}
console.log('Paint speed, pressure, tool replay, legacy marks and batched 3D relief verified.');
