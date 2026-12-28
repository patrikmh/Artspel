import * as T from 'three';
import {coastSites} from './hours.js';

const {sin,cos,PI,max,min}=Math;
const [x,z]=coastSites.boat;

// Tiny sand ridges along the receding tide, painted in ground metres.
export function paintShore(g){
 let seed=341;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 g.save();g.translate(x,z);
 const stain=g.createRadialGradient(0,0,.4,0,0,3.8);
 for(const [t,col] of [[0,'#1b1524'],[.46,'#440f2088'],[.71,'#421e205c'],[1,'#b2602900']])stain.addColorStop(t,col);
 g.save();g.scale(1.11,.57);g.fillStyle=stain;g.fillRect(-5,-5,10,10);g.restore();
 for(let i=0;i<206;i++){
   const a=r()*2*PI,b=a+.021+.52*r(),d=1+r()**2*1.52;
   const stone=(t,v)=>[d*2.56*cos(t),1.2*d*sin(t)*(1-.32*cos(t)**2)+v+.038*sin(12*t+4*d)];
   for(const v of [0,.028]){
     g.lineWidth=.014+.023*r();g.strokeStyle=v?'#ffcd7772':'#4d201c6b';g.beginPath();
     for(let j=0;j<=10;j++)g.lineTo(...stone(a+(b-a)*j/10,v));
     g.stroke()
   }
 }
 // Faint wave fronts follow each other inland but never reach the tree.
 for(let i=0;i<380;i++){
   const u=r()*39-9,v=r()*6-4.3;
   const w=.43+r()*3.7;
   g.beginPath();
   for(let j=0;j<=18;j++){
     const a=u+w*j/18;
     g.lineTo(a,v+.33*cos(.91*a)+.11*sin(a*2.41+v))
   }
   g.lineWidth=.016+.059*r();g.strokeStyle=i%2?'#ffeb8f32':'#5724292b';g.stroke()
 }
 g.restore()
}

// One geometry for the path. Alternating webbed footprints are lit on
// the far lip and dark on the near one, like shallow indentations.
export function birdTrail(scene,height){
 const path=new T.CatmullRomCurve3([
   [-5.47,7.99],[-7.05,7.52],[-8.31,5.25],[-8.33,1.42],
   [-9.55,-1.69],[-8.45,-4.36],[-9.82,-7.2],[x,z+1.54]
 ].map(([x,z])=>new T.Vector3(x,0,z)));
 const p=[],tint=[],index=[];
 const dark=new T.Color(0x5c2618),rim=new T.Color(0xffdb77),glaze=new T.Color(0xfffaca);
 const n=39;
 for(let i=0;i<n;i++){
   const u=i/(n-1),pt=path.getPointAt(u),dir=path.getTangentAt(u),side=i%2?1:-1;
   function add(l,d,c){
     const x=pt.x+dir.x*l-dir.z*(d+.099*side),z=pt.z+dir.z*l+dir.x*(d+.099*side);
     p.push(x,height(x,z)+.026,z);tint.push(c.r,c.g,c.b)
   }
   for(let j=-1;j<=1;j++){
     const offset=p.length/3,reach=j?.105:.167;
     add(-.05,0,dark);add(0,j*.029-.024,dark);add(reach,.108*j,rim);
     add(0,j*.029+.02,glaze);add(.028,j*.036+.018,rim);
     index.push(offset,offset+1,offset+2,offset,offset+2,offset+3,offset+3,offset+2,offset+4)
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(tint,3));geo.setIndex(index);
 const marks=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
 marks.name='Steg före fågeln';scene.add(marks);
 let seen=0;
 return (dt,q)=>{
   marks.visible=q.frozen&&q.letter<2;
   seen=marks.visible?q.still?n:min(n,seen+dt*13):0;
   // The fallback renderer shares the geometry but doesn't use drawRange.
   // Change the vertex buffer only as each new track becomes visible.
   const pos=geo.attributes.position;
   const next=Math.ceil(seen);
   if(marks.userData.last===next)return;
   marks.userData.last=next;
   for(let i=0;i<pos.count;i++)pos.setY(i,i<next*15?p[i*3+1]:-2);
   pos.needsUpdate=true
 }
}

// Bent reflections across the eye. Arc endpoints drift independently.
export function tideRings(scene,y){
 const n=42,p=[],idx=[],arcs=[];
 for(let i=0;i<19;i++){
   const offset=p.length/3;
   arcs.push([i*2.44,.19+.067*(i%6),.21+.53*(i*1.32%1)]);
   for(let k=0;k<=n;k++){
     p.push(0,0,0,0,0,0);
     if(k===n)continue;
     const a=offset+k*2;
     idx.push(a,a+1,a+2,a+2,a+1,a+3)
   }
 }
 const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(p,3);
 geo.setAttribute('position',pos);geo.setIndex(idx);
 const ripples=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xfff3cf,transparent:true,opacity:.7,depthWrite:false,side:T.DoubleSide}));
 ripples.name='Vattenringar';ripples.frustumCulled=false;ripples.position.set(x,y+.033,z);
 ripples.renderOrder=1;scene.add(ripples);
 return t=>{
   for(let i=0;i<arcs.length;i++){
     const [a,length,start]=arcs[i],r=.17+(start+t*.098)%.72;
     const span=.011*sin(PI*(r-.17)/.72);
     for(let k=0;k<=n;k++){
       const u=k/n,angle=a+length*u+.093*sin(i+t*.45),thickness=span*sin(PI*u);
       const dx=1.6*r*cos(angle),dz=r*sin(angle)+.011*sin(t*2+angle*11);
       const o=(i*(n+1)+k)*2;
       pos.setXYZ(o,dx,0,dz-thickness);pos.setXYZ(o+1,dx,0,dz+thickness)
     }
   }
   pos.needsUpdate=true
 }
}
