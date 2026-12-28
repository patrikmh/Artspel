import * as T from 'three';
const {sin,cos,min,max,hypot,PI,abs}=Math, TAU=2*PI,clamp01=x=>min(1,max(0,x));
const pal=new Map();
export const hue=x=>{
  if(x.isColor)return x;
  if(!pal.has(x))pal.set(x,new T.Color(x));
  return pal.get(x);
};
export const tint=(a,b,t)=>hue(a).clone().lerp(hue(b),t);
export const mul=(a,t)=>hue(a).clone().multiplyScalar(t);
export const add=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z];
export function sampler(seed){
  const u=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  return [(a,b)=>a+(b-a)*u(),a=>a[Math.floor(u()*a.length)]];
}
// Shared geometry for individual, tapered marks, with per-vertex pigment.
export class Paint {
  v=[]; rgb=[]; ids=[];
  vtx(a,c){
    this.v.push(...a);const p=hue(c);this.rgb.push(p.r,p.g,p.b);
  }
  tri(a,b,c,k,l=k){
    let i=this.v.length/3;this.vtx(a,k);this.vtx(b,k);this.vtx(c,l);this.ids.push(i,i+1,i+2);
  }
  quad(a,b,c,d,k,l=k){
    let i=this.v.length/3;this.vtx(a,k);this.vtx(b,k);this.vtx(c,l);this.vtx(d,l);this.ids.push(i,i+1,i+2,i,i+2,i+3);
  }
  dash(a,b,r,k,e=r,l=k,axis=[0,0,1]){
    let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    let u=y*axis[2]-z*axis[1],v=z*axis[0]-x*axis[2],w=x*axis[1]-y*axis[0],d=hypot(u,v,w)||1;u/=d;v/=d;w/=d;
    this.quad(add(a,-r*u,-r*v,-r*w),add(a,r*u,r*v,r*w),add(b,e*u,e*v,e*w),add(b,-e*u,-e*v,-e*w),k,l);
  }
  pole(a,b,r,k,e=r,n=6){
    const t=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
    const u=new T.Vector3(0,abs(t.y)<.82?1:0,abs(t.y)<.82?0:1).cross(t).normalize(),v=t.clone().cross(u);
    function p(j,s,d){const a=TAU*j/n;return add(s,...['x','y','z'].map(b=>d*(u[b]*sin(a)+v[b]*cos(a))))}
    for(let i=0;i<n;i++)this.quad(p(i,a,r),p(i+1,a,r),p(i+1,b,e),p(i,b,e),mul(k,.81+.26*sin(i*TAU/n)),mul(k,1+.31*sin(i*TAU/n)));
  }
  oval(x,y,z,w,h,d,c,n=8){
    const p=(j,l)=>[x+w*cos(j*TAU/n)*cos(l),y+h*sin(l),z+d*sin(j*TAU/n)*cos(l)];
    for(let j=0;j<n;j++){
      const m=mul(c,.73+.25*cos(TAU*j/n));
      this.tri(p(j,0),p(j+1,0),[x,y-h,z],m,mul(c,.33));
      this.quad(p(j,0),p(j+1,0),p(j+1,.78),p(j,.78),m,c);
      this.tri(p(j,.78),p(j+1,.78),[x,y+h,z],c,mul(c,1.31));
    }
  }
  mesh(parent,name,props={}){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.v,3));g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3));g.setIndex(this.ids);
    const m=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false,...props}));
    m.name=name;parent.add(m);this.v=[];this.ids=[];this.rgb=[];return m;
  }
}
export function skyWash(scene,base,cloud,zenith,summer=false){
  const [rand,choose]=sampler(1249);
  const c=document.createElement('canvas');c.width=1024;c.height=512;
  const g=c.getContext('2d'),grad=g.createLinearGradient(0,256,0,summer?115:8);
  grad.addColorStop(0,base);grad.addColorStop(1,zenith);g.fillStyle=grad;g.fillRect(0,0,1024,512);g.lineCap='round';
  for(let i=0;i<4900;i++){
    let x=rand(-55,1024),y=rand(21,306),d=rand(3,68);
    g.strokeStyle=choose([cloud,cloud,zenith,base]);g.globalAlpha=rand(.04,.31);
    g.lineWidth=rand(.32,4);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+.66*d,y+rand(-2,3),x+d,y+rand(-2,2));g.stroke();
  }
  if(summer)for(let k=0;k<38;k++){
    const u=rand(-20,1018),v=rand(123,249);
    for(let j=0;j<116;j++){
      const x=rand(-52,52),y=rand(-13,10)*(1-abs(x)/55);
      g.globalAlpha=rand(.07,.41);
      g.strokeStyle=choose(y>4?['#a695bd','#edc3cb','#cfdef3']:['#fffde5','#ffc797','#fff6df','#fffceb']);
      g.lineWidth=rand(.4,4);
      g.beginPath();g.moveTo(u+x,v+y);g.lineTo(u+x+rand(2,26),v+y+rand(-2,1));g.stroke();
    }
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const sky=new T.Mesh(new T.SphereGeometry(174,36,18),new T.MeshBasicMaterial({side:T.DoubleSide,map,depthWrite:false,fog:false}));
  sky.renderOrder=-20;sky.name='Luft';sky.frustumCulled=false;scene.add(sky);
}
// Each mark in a batch receives a continuous glaze in world coordinates.
// The plane of projection follows the dominant face, including along the
// roof slopes and across the water. Mirrored meshes share the same UVs.
export function glaze(mesh,map,span,lift=1){
  const g=mesh.geometry,points=g.attributes.position.array,uv=new Float32Array(points.length/3*2);
  const idx=g.index.array;
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*3,b=idx[i+1]*3,d=idx[i+2]*3;
    const x=points[b]-points[a],y=points[b+1]-points[a+1],z=points[b+2]-points[a+2];
    const u=points[d]-points[a],v=points[d+1]-points[a+1],w=points[d+2]-points[a+2];
    const X=abs(y*w-z*v),Y=abs(z*u-x*w),Z=abs(x*v-y*u);
    for(let n=i;n<i+3;n++){
      const j=idx[n];
      uv[j*2]=points[3*j+(X>Y&&X>Z?2:0)]/span;
      uv[j*2+1]=points[3*j+(Y>X&&Y>Z?2:1)]/span;
    }
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  mesh.material.map=map;mesh.material.color.multiplyScalar(lift);return mesh;
}
export function groundCanvas(size,paint){
  const c=document.createElement('canvas');c.width=c.height=size;
  paint(c.getContext('2d'),size);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
}
