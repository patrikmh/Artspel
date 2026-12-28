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
