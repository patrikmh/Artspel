import * as T from 'three';
import {loadedBrush} from './paintfilm.js';
import {Paint,sampler,tint} from './pigment.js';
const {sin,cos,min,max}=Math;
const sat=v=>min(1,max(0,v));

// A few filaments on a travelling wave catch the sky before their neighbours.
// Draw these over the submerged blue and green vertical marks. Spatial groups
// let both renderers skip almost all of the fine work on the opposite bank.
export function surfaceLight(scene,bank,ripples){
 const [r,pick]=sampler(1921),up=[0,1,0];
 const fields=new Map(),halo=sunTrail(scene,ripples),morning=new T.Vector3();
 const tones=[[0x466284,0x809ed6,0xb8bfd1,0x7288c1,0x486ab6],
  [0x345754,0x8db99a,0xdcdc9a,0x607762,0x4c8791],
  [0x7f6895,0xe3bcb0,0xffe6be,0xba8fa3,0x8f94c3]];
 for(let i=0;i<3370;i++){
   const x=r(-18,18),z=r(-21,17),depth=-bank(x,z);
   if(depth<.24)continue;
   const cellX=Math.floor(x/6)*6,cellZ=Math.floor(z/6)*6,key=cellX+cellZ*100;
   if(!fields.has(key))fields.set(key,{paint:new Paint(),marks:[],x:cellX+3,z:cellZ+3});
   const {paint,marks}=fields.get(key);
   const phi=.15*sin(x*1.6+z*2.35)+r(-.128,.128),cx=cos(phi),cz=sin(phi);
   const swatch=tones[i%9===1?2:depth<3.6||cos(x*1.41+.36*z)>.61?1:0];
   const u=pick(swatch),v=pick(swatch),e=pick([0xffdf96,0xffebcc,0xbee2dc,0xcac9eb]);
   const len=min(depth,r(.097,.458)),w=r(.008,.045),start=paint.v.length;
   for(let j=0;j<4;j++){
     const a=r(-.76,.08),b=a+r(.28,1.12),d=r(-1.28,1.23)*w;
     const pt=t=>[x+t*len*cx-d*cz,r(.006,.011)+j*.0017,z+t*len*cz+d*cx];
     const k=j===0?.84:j===1?.46:.18;
     paint.dash(pt(a),pt(b),w*k,j===3?e:j?u:v,w*k*.38,j===2?e:tint(u,v,.63),up);
   }
   marks.push({start,x,z,phase:r(0,6.28),peak:i%5===1});
 }
 for(const tile of fields.values()){
   const mesh=tile.paint.mesh(scene,'Clarté du ciel',{transparent:true,opacity:.61,depthWrite:false});
   mesh.material.forceSinglePass=true;mesh.renderOrder=2.06;mesh.visible=false;
   const a=mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
   mesh.geometry.computeBoundingSphere();mesh.geometry.boundingSphere.radius+=.54;
   tile.mesh=mesh;tile.base=a.array.slice();delete tile.paint;
 }
 const clip=new T.Frustum(),matrix=new T.Matrix4();
 let previous=0,sunPhase=0,skyPhase=0;
 return (t,camera,visible)=>{
   const eye=camera?.position;
   const {x:mist,y:high,z:copper}=scene.userData.giverny||morning;
   // Accumulate rates rather than multiplying the entire elapsed time by
   // a changing light weight. A late change of hour must not cause flashes.
   if(t<previous){previous=0;sunPhase=0;skyPhase=0}
   const dt=t-previous;previous=t;
   skyPhase+=dt*(1.68-1.11*mist+.86*high);
   sunPhase+=dt*(1.82-1.42*mist+1.44*high-.48*copper);
   halo(t,visible,mist,high,copper,sunPhase);
   if(camera?.isCamera)clip.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   for(const tile of fields.values()){
     const {mesh,base,marks}=tile;
     mesh.visible=!!(visible&&eye&&(eye.x-tile.x)**2+(eye.z-tile.z)**2<268&&clip.intersectsSphere(mesh.geometry.boundingSphere));
     if(!mesh.visible)continue;
     mesh.material.opacity=.43-.24*mist+.14*high+.08*copper;
     mesh.material.color.setRGB(1-.13*high,1-.38*copper-.11*mist,1-.26*copper);
     const a=mesh.geometry.attributes.position,p=a.array;
     for(const {start,x,z,phase,peak} of marks){
       const range=(x-eye.x)**2+(z-eye.z)**2;
       const amount=sat((143-range)*.011);
       if(!amount){p.fill(0,start,start+48);continue}
       const y=ripples.sample(x,z),dx=(ripples.sample(x+.12,z)-ripples.sample(x-.12,z))/.24;
       const dz=(ripples.sample(x,z+.12)-ripples.sample(x,z-.12))/.24;
       const wave=sin(phase+skyPhase+.46*sin(.97*t+z));
       const light=sat(.36+dz*12+dx*4+.24*wave);
       const strength=(peak?light*light:.23+.65*light)*amount;
       const spread=(.43+.53*strength+wave*.18)*(1+.45*mist+.28*copper-.23*high);
       const x0=x+.63*y+.046*wave,z0=z+.25*y;
       for(let j=start;j<start+48;j+=3){
         const u=(base[j]-x)*spread,v=(base[j+2]-z)*strength;
         p[j]=x0+u;p[j+1]=base[j+1]+y+u*dx+v*dz;p[j+2]=z0+v;
       }
     }
     a.needsUpdate=true;
   }
 };
}

// Sunlight breaks into separate horizontal touches. Keep the same touches
// through the four studies, gathering into a long copper path at sunset.
function sunTrail(scene,ripples){
 const [r]=sampler(1903),paint=new Paint(),marks=[],count=416,zero=[0,0,0];
 const uv=new Float32Array(count*8);
 const paints=[
   [0xfffcee,0xfce9a8,0xfffcdb,0xbce7ed,0xeed4b9],
   [0xffdcc6,0xfaccd6,0xffedda,0xe5eaff,0xf8bba2],
   [0xfffef3,0xfffcce,0xffffff,0xace9ff,0xdfffff],
   [0xffb13e,0xfc724f,0xffeba0,0xff9095,0xfda471]
 ].map(p=>p.map(c=>new T.Color(c)));
 for(let i=0;i<count;i++){
   const h=r(-1,1),v=i%8/8;
   marks.push({x:r(-1,1)*r(.19,1),z:h*(.57+.43*Math.abs(h)),j:r(0,6.28),speed:r(.55,1.63),
     width:r(.025,.109),length:r(.098,.365),slant:r(-.12,.12)});
   paint.quad(zero,zero,zero,zero,paints[0][i%5]);
   uv.set([.003,v+.003,.003,v+.122,.997,v+.122,.997,v+.003],8*i);
 }
 const mesh=paint.mesh(scene,'Poussière de soleil',{map:loadedBrush(),transparent:true,opacity:.76,depthWrite:false,forceSinglePass:true});
 mesh.renderOrder=2.86;mesh.frustumCulled=false;
 const g=mesh.geometry;g.setAttribute('uv',new T.BufferAttribute(uv,2));
 const pos=g.attributes.position.setUsage(T.DynamicDrawUsage),p=pos.array,col=g.attributes.color;
 const palette=paints[0].map(c=>c.clone()),prev=new T.Vector3(-1,-1,-1);
 return (t,visible,a,b,d,speed)=>{
   mesh.visible=visible;
   if(!visible)return;
   if(prev.x!==a||prev.y!==b||prev.z!==d){
     prev.set(a,b,d);
     const weights=[1-a-b-d,a,b,d];
     for(let k=0;k<palette.length;k++){
       const c=palette[k].setRGB(0,0,0);
       for(let j=0;j<4;j++){
         const p=paints[j][k],w=weights[j];
         c.r+=p.r*w;c.g+=p.g*w;c.b+=p.b*w;
       }
     }
     for(let i=0;i<count;i++){
       const {r,g,b}=palette[i%5];
       for(let j=0;j<4;j++)col.setXYZ(4*i+j,r,g,b);
     }
     col.needsUpdate=true;
   }
   const sx=3.36+.24*sin(t*.75)-6.42*d,sz=1.29+4.4062*d-2.1*a;
   const broad=1+.8*a-.34*b+.46*d;
   mesh.material.opacity=.74-.26*a+.22*b+.16*d;
   for(let i=0;i<count;i++){
     const m=marks[i],l=i*12;
     const z=sz+m.z*(m.z<0?5.1+4.24*d-1.2*a:7.7+1.7*b);
     const wave=sin(m.j+speed*m.speed+.6*sin(3.1*z-.51*speed));
     const x=sx+m.x*(3.25+1.3*b-1.22*d)+.32*sin(z*.81)+.092*wave;
     const dx=(ripples.sample(x+.11,z)-ripples.sample(x-.11,z))/.22;
     const flash=sat(.56+wave*(.51-.22*a+.21*b)+5*dx-.22*b);
     if(flash<.01){p.fill(0,l,l+12);continue}
     const u=m.length*broad*(.39+.9*flash),v=u*(m.slant+.061*sin(z*2.7+x));
     const w=m.width*flash*(1-.46*a+.11*b+.25*d);
     const y=ripples.sample(x,z)+.019,h=u*dx;
     p[l]=x-u;p[l+1]=y-h;p[l+2]=z-v-w;
     p[l+3]=x-u;p[l+4]=y-h;p[l+5]=z-v+w;
     p[l+6]=x+u;p[l+7]=y+h;p[l+8]=z+v+w;
     p[l+9]=x+u;p[l+10]=y+h;p[l+11]=z+v-w;
   }
   pos.needsUpdate=true;
 };
}
