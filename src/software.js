import {stillSoftware} from './stillSoftware.js';
import * as T from 'three';
// Software rendering path for WebGL-free browsers. Same positions, meshes, art,
// skinned character hierarchy, journal, interactions and collision simulation.
export async function makeRaster(){
 const {instance}=await WebAssembly.instantiate(await (await fetch('assets/soft.wasm')).arrayBuffer());
 const engine=instance.exports,heap=engine.memory;
 heap.grow(1536);
 const canvas=document.createElement('canvas'),out=canvas.getContext('2d',{alpha:false}),objects=new WeakMap(),images=new WeakMap();
 let ptr=engine.base(),W,H,screen;
 function alloc(n){const p=ptr;ptr+=Math.ceil(n/16)*16;if(ptr>heap.buffer.byteLength)heap.grow(Math.ceil((ptr-heap.buffer.byteLength)/65536)+64);return p}
 const viewVolume=new T.Frustum(),projection=new T.Matrix4();
 const transform=alloc(64),matrix=new T.Matrix4(),mv=new T.Matrix4(),xyz=new T.Vector3(),camPos=new T.Vector3(),white=new T.Color(0xffffff);
 function data(arr,idx=false){
  if(!arr)return 0;const len=arr.length,addr=alloc(len*4);new (idx?Uint32Array:Float32Array)(heap.buffer,addr,len).set(arr);return addr
 }
 function bitmap(map){
  if(!map)return null;
  let im=images.get(map);
  if(im)return im;
  const pic=map.image,w=pic.width,h=pic.height,c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d');ctx.drawImage(pic,0,0);
  im={w,h,p:alloc(w*h*4)};new Uint8Array(heap.buffer,im.p,w*h*4).set(ctx.getImageData(0,0,w,h).data);
  images.set(map,im);return im
 }
 const srgb=v=>Math.min(1.45,v<.0031308?v*12.92:1.055*Math.pow(v,.41667)-.055);
 function create(m,world){
  const g=m.geometry,mat=m.material,a=g.attributes,N=a.position.count;
  let col=a.color?.array,lighting=!!(mat.isMeshPhongMaterial||mat.isMeshLambertMaterial),colors=null;
  if(col||lighting){
   colors=new Float32Array(3*N);
   const norm=a.normal?.array,mat3=new T.Matrix3().getNormalMatrix(m.matrixWorld);
   for(let i=0;i<3*N;i+=3){
    let s=1;
    if(lighting&&norm){
     xyz.fromArray(norm,i).applyMatrix3(mat3).normalize();
     const f=Math.max(0,xyz.x*-.54+xyz.y*.73+xyz.z*.42);
     const edge=.17*Math.max(0,xyz.x*-.08+xyz.y*.54-xyz.z*.82);
     s=.66+.48*f+edge+(world?.19:0);
     if(a.color)s+=.09;
    }
    colors[i]=(col?srgb(col[i]):1)*s;colors[i+1]=(col?srgb(col[i+1]):1)*s*(lighting?.957:1);colors[i+2]=(col?srgb(col[i+2]):1)*s*(lighting&& !world?.89:1);
    if(mat.userData.oil&&!world){
      const rim=Math.max(0,-xyz.x*.81+xyz.y*.38-xyz.z*.36)*Math.pow(1-Math.abs(xyz.z),2);
      colors[i]+=.60*rim;colors[i+1]+=.37*rim;colors[i+2]+=.15*rim;
    }
   }
  }
  const ent={pos:data(a.position.array),idx:data(g.index?.array,true),uv:data(a.uv?.array),col:data(colors),version:a.position.version,uvVersion:a.uv?.version,colVersion:a.color?.version,n:N,k:g.index?.count||N};
  objects.set(g,ent);return ent
 }
 function draw(m,cam,world,texture=m.material.map){
  let mat=m.material,g=m.geometry,attr=g.attributes;
  const ent=objects.get(g)||create(m,world);
  if(attr.position.version!==ent.version){new Float32Array(heap.buffer,ent.pos,ent.n*3).set(attr.position.array);ent.version=attr.position.version}
  if(attr.uv&&attr.uv.version!==ent.uvVersion){new Float32Array(heap.buffer,ent.uv,ent.n*2).set(attr.uv.array);ent.uvVersion=attr.uv.version}
  // Paint and glints may change colour without the underlying mesh moving.
  if(attr.color&&attr.color.version!==ent.colVersion){
    const from=attr.color.array,buffer=new Float32Array(heap.buffer,ent.col,ent.n*3);
    for(let i=0;i<buffer.length;i++)buffer[i]=srgb(from[i]);
    ent.colVersion=attr.color.version
  }
  mv.multiplyMatrices(cam.matrixWorldInverse,m.matrixWorld);new Float32Array(heap.buffer,transform,16).set(mv.elements);
  const c=mat.color||white,im=bitmap(texture);
  engine.draw(transform,ent.pos,ent.uv,ent.col,ent.idx,ent.n,ent.k,srgb(c.r),srgb(c.g),srgb(c.b),
    im?.p||0,im?.w||0,im?.h||0,texture?.repeat.x||1,texture?.repeat.y||1,texture?.offset.x||0,texture?.offset.y||0,
    mat.fog&&world<2?(world?.0078:.014):0,mat.polygonOffset&&mat.transparent?3:mat.transparent?(mat.blending===T.AdditiveBlending?2:1):0,mat.opacity)
 }
 function motes(m,cam){
  const p=m.geometry?.attributes.position,mat=m.material,c=mat.color;
  mv.multiplyMatrices(cam.matrixWorldInverse,m.matrixWorld);
  const r=m.isSprite?m.scale.x*.51:mat.size*.42;
  for(let i=0;i<(m.isSprite?1:p.count);i++){
   if(m.isSprite)xyz.set(0,0,0);else xyz.fromBufferAttribute(p,i);
   xyz.applyMatrix4(mv);engine.dot(xyz.x,xyz.y,-xyz.z,r,255*srgb(c.r),255*srgb(c.g),255*srgb(c.b),mat.opacity)
  }
 }
 return {
  software:true,domElement:canvas,setPixelRatio(){},setClearColor(){},
  setSize(w,h){let factor=Math.min(1,Math.sqrt(490000/(w*h)));W=canvas.width=Math.ceil(w*factor);H=canvas.height=Math.ceil(h*factor);canvas.style.width='100%';canvas.style.height='100%'},
  render(scene,cam){
   const base=engine.start(W,H,H*.5*cam.projectionMatrix.elements[5]);
   scene.updateMatrixWorld();let world=scene.userData.world??+!scene.background;
   const opaque=[],fx=[],dust=[];
   if(world===5)viewVolume.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   scene.traverseVisible(m=>{
    if(m.isPoints||m.isSprite)dust.push(m);
    else if(m.isMesh){
      if(world===5&&m.frustumCulled&&!viewVolume.intersectsObject(m))return;
      if(m.renderOrder===-20)draw(m,cam,true);
      else if(m.material.transparent)fx.push(m);else opaque.push(m);
    }
   });
   for(let m of opaque){
     const u=m.material.uniforms;
     if(u?.floorTex)draw(m,cam,world,u.floorTex.value);
     else if(u?.art){const a=u.art.value;a.offset.x=.004*Math.sin(u.clock.value*.5)*u.gate.value;draw(m,cam,world,a);a.offset.x=0}
     else draw(m,cam,world)
   }
   fx.sort((a,b)=>a.renderOrder-b.renderOrder);
   for(let m of fx)draw(m,cam,world);
   for(let m of dust)motes(m,cam);
   if(!screen||screen.width!==W||screen.height!==H||screen.data.buffer!==heap.buffer)screen=new ImageData(new Uint8ClampedArray(heap.buffer,base,W*H*4),W,H);
   engine.finish(+world,cam.userData.focus??4.25);if(world&&cam.userData.still>0)stillSoftware(screen,world,cam.userData.still);
   out.putImageData(screen,0,0)
  }
 }
}
