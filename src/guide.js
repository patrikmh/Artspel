import * as T from 'three';
import {goal,places,nightStep} from './story.js';
import {makeRoute} from './path.js';
import {makePaintedWay} from './strokes.js';

const {max,min,sin,cos,hypot}=Math;
export const excursions={
 crows:[-Math.PI/2,-.18],orbit:[0,-.39],quay:[Math.PI/2,-.145],almond:[2.45,-.215]
};
const actions={
 vincent:'Go to Vincent',light:'Go to the lamp',woman:'Go to the well',wind:'Go to the church',
 boy:'Go to the window',book:'Open the sketches',mill:'Go to the mill',letter:'Go to Letter Hill',
 bridge:'Go to the stream',gust:'Follow the crows',pond:'Go to the pond',gate:'Show the map',
 crows:'Go to the wheat',orbit:'Go to the mountain',quay:'Go to the harbour',almond:'Go to the grove',grove:'Go to the cypresses'
};
export function lesson(s,id=goal(s)){
 return [nightStep(s).title,actions[id]]
}
// A ribbon composed of individual, interrupted brush marks. It bends around
// real obstacles and has no depth override, so houses can hide the paint.
export function makeGuide(scene,stage){
 if(!stage.brushed)return plainGuide(scene,stage);
 const way=makePaintedWay(scene,stage),mark=way.ink.mesh;let current='',wait=0;
 const reset=()=>{if(current||mark.visible){current='';mark.visible=false;way.clear()}};
 function tick(s,id,t){
  if(!id||!places[id])return reset();
  const [tx,tz,,range]=places[id];if(hypot(tx-s.x,tz-s.z)<=range-.12)return reset();
  let here=current===id?way.measure(s.x,s.z):null;
  if(!here||here.off>2.4&&t>wait){
   wait=t+1.2;const kind=id==='wind'?'blue':id==='boy'||id==='pond'?'cool':'warm';
   way.follow([{x:s.x,z:s.z},...makeRoute(1,stage.colliders,s,places[id]),{x:tx,z:tz}].filter((p,i,a)=>!i||hypot(p.x-a[i-1].x,p.z-a[i-1].z)>.05),kind,t);current=id;here=way.measure(s.x,s.z);
  }
  mark.visible=true;way.tick(t,here.u);
 }
 return {tick,reset,trail:mark,strength:v=>{way.ink.uniforms.strength.value=v}};
}
function plainGuide(scene,stage){
 const lines=25,steps=6,stride=steps*3,p=new Float32Array(stride*lines*3),colour=new Float32Array(p.length),idx=[];
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(p,3),rgb=new T.BufferAttribute(colour,3);
 geo.setAttribute('position',pos);geo.setAttribute('color',rgb);
 for(let i=0;i<lines;i++)for(let j=0;j<steps-1;j++){
  const o=i*stride+j*3;
  for(let b=o;b<o+2;b++)idx.push(b,b+1,b+3,b+1,b+4,b+3)
 }
 geo.setIndex(idx);
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.93,depthWrite:false});
 mat.forceSinglePass=true;
 const trail=new T.Mesh(geo,mat);trail.name='Path in oil';trail.frustumCulled=false;trail.renderOrder=3;trail.visible=false;scene.add(trail);
 let previous='',originX=-1000,originZ=-1000,points=[],last=-1;
 function reset(){previous='';trail.visible=false}
 function tick(s,id,t,reduced=false){
  if(!id||!places[id]){reset();return}
  const [tx,tz,,range]=places[id],distance=hypot(tx-s.x,tz-s.z);
  if(distance<=range-.12){reset();return}
  if(id!==previous||hypot(s.x-originX,s.z-originZ)>1.55){
   originX=s.x;originZ=s.z;previous=id;
   const path=makeRoute(1,stage.colliders,s,places[id]);
   points=[{x:originX,z:originZ},...path,{x:tx,z:tz}];last=-1;
   const blue=id==='wind',cool=id==='boy'||id==='pond';
   const palette=(blue?[0x173376,0x68ceff,0xd7f9ff]:cool?[0x6180a9,0xffefbf,0xffffff]:[0xa44a0f,0xffbb29,0xffffac]).map(c=>new T.Color(c));
   for(let j=0;j<rgb.count;j++){
     const v=palette[j%3],k=.92+.15*sin(j*.47);
     rgb.setXYZ(j,k*v.r,k*v.g,k*v.b)
   }
   rgb.needsUpdate=true
  }
  if(reduced&&last===t||!reduced&&t-last<1/36)return;
  last=t;trail.visible=true;
  const time=reduced?0:t;
  const path=[s,...points.slice(1)];
  let total=0;
  for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j];total+=hypot(b.x-a.x,b.z-a.z);b.u=total;
  }
  const span=min(total-.42,21.5),spacing=span/lines;
  let j=1;
  for(let i=0;i<lines;i++){
    const part=i/lines;
    for(let k=0;k<steps;k++){
      const u=k/(steps-1),d=.42+spacing*(i+.73*u);
      while(j+1<path.length&&path[j].u<d)j++;
      const a=path[j-1],b=path[j],len=max(.00001,b.u-(a.u||0)),dx=(b.x-a.x)/len,dz=(b.z-a.z)/len;
      const wobble=.205*sin(d*1.72-time*1.4)+.065*sin(d*3.1+time);
      const pulse=.5+.5*cos(d*1.7-time*3.1);
      const x=b.x+(d-b.u)*dx-dz*wobble,z=b.z+(d-b.u)*dz+dx*wobble;
      const flow=sin(u*Math.PI)**.56,tip=.052*flow*(1+.37*pulse)*min(1,part*16+.2,(1-part)*11);
      const lift=.167+.123*pulse+.075*sin(d*2.7-time)+flow*.041;
      for(let q=0;q<3;q++){
       const v=(q-1)*tip,px=x+v*dz,pz=z-v*dx;
       pos.setXYZ(i*stride+k*3+q,px,stage.height(px,pz)+lift+(q===1?.036:0)*flow,pz);
      }
    }
  }
  pos.needsUpdate=true
 }
 return {tick,reset,trail,strength:v=>{mat.opacity=v}}
}
