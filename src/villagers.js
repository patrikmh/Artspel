import {portraits} from './portraits.js';
import * as T from 'three';
import {drift} from './performance.js';

const {PI,sin,cos,abs}=Math,turn=PI*2;
const night=0x182446, ochre=0xffcb54, skin=0xffb665, linen=0xffecb0;

// One study in flesh and another in wool. The portrait covers the entire
// head, with its seam at the nape, the folds are combed up each garment.
export function studies(){
 const sheet=document.createElement('canvas');
 sheet.width=sheet.height=1024;
 const g=sheet.getContext('2d');
 let seed=814;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function arc(x,y,u,v,X,Y,w,hue){
  g.strokeStyle=hue;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(u,v,X,Y);g.stroke()
 }
 function paint(x,y,u,v,X,Y,w,hue){
  arc(x,y,u,v,X,Y,w,hue);
  const a=Math.atan2(Y-y,X-x);
  for(let i=0;i<5;i++){
   const k=(i===0?-.44:i===1?.37:r()-.5)*w;
   const h=-sin(a)*k,b=cos(a)*k;
   arc(x+h,y+b,u+h*1.1,v+b,X+h*.6,Y+b*.6,.5+.13*w*r(),i===1?'#39275066':'#fff4bf51')
  }
 }
 portraits(g,r);
 // The canvas below the head provides a separate weave, from long,
 // dark grooves to highly loaded strokes with a split tip.
 g.fillStyle='#ded9d2';g.fillRect(0,512,1024,512);
 for(let i=0;i<2200;i++){
  const x=r()*1040-9,y=517+r()*606,n=19+117*r(),k=10*sin(.019*x+1.6*cos(y*.014));
  const hue=['#f0ddba','#fdfbe0','#a0c6f3','#96a1bf','#797b9b','#e2f0fd','#fcf5e1','#d5cff9'][i%8];
  g.lineCap=i%2?'square':'round';
  arc(x,y,x+k*2,y-n*.46,x+k,Math.max(520,y-n),13,'#19235598');
  paint(x+3,y,x+k*2+2,y-n*.46,x+k+3,Math.max(521,y-n),6+10*r(),hue)
 }
 const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true})
}

// Swept sections carry their own lit and shadow edges, even in software.
// Each group of brush marks stays in the same indexed batch as its sitter.
// bare: only the colours of the cloth, for paint that takes its light as it goes.
export function brush(material,far,swatch=1,bare=false){
 const v=[],colors=[],uv=[],ids=[],grids=[];
 function sweep(n,m,color,point,face=false){
  if(far)n=Math.max(3,Math.floor(n/3));
  const first=v.length/3,ink=new T.Color();grids.push({first,n,m});
  for(let i=0;i<=m;i++){
   for(let j=0;j<=n;j++){
    const u=j/n,t=i/m,a=(u-.5)*turn;
    const [x,y,z,shade=1,tone=color,U=u,V=t,soft=false]=point(a,t,i,j);
    const q=.69+.28*cos(a-.78)+.14*cos(9*a+3*t)+.06*sin(15*a-8*t);
    v.push(x,y,z);
    const light=bare?1:face?.81+.23*cos(a-.56):soft||swatch<.08?.75+.3*cos(a-.78):q;
    ink.setHex(tone).multiplyScalar((bare?.45+.55*shade:shade)*light);
    colors.push(ink.r,ink.g,ink.b);
    if(face)uv.push(U,V);
    else if(swatch===1)uv.push(.012+U*.97,.031+V*.419);
    else{
      // Finer dabs need only a small patch of linen. Vary the patch and
      // the bias of its threads, or each knuckle looks like the same cut.
      const offset=.5+.46*sin(first*1.383);
      const sampleU=swatch*(U+.096*sin(4*V+offset*9));
      uv.push(.053+.88*(offset*(1-swatch)+sampleU),.045+.37*(V*swatch+(1-swatch)*(1-offset)))
    }
    if(i&&j){
     const k=first+i*(n+1)+j;
     ids.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
    }
   }
  }
 }
 function profile(color,sections,folds=0,n=28){
  sweep(n,sections.length-1,color,(a,t,i)=>{
   const [y,w,d,z=0,c=color,k=1,x=0]=sections[i];
   const q=folds*sin(13*a+t*3.1)+.022*cos(a*3+4*t);
   return [x+w*sin(a)*(1+q),y,z+d*cos(a)*(1+q),k*(1+2.17*q),c]
  })
 }
 function dab(x,y,z,w,h,d,c,lean=0,n=10){
  sweep(n,far||n<6?3:6,c,(a,t)=>{
   const b=PI*(t-.5);
   return [x+w*sin(a)*cos(b)+lean*sin(b),y+h*sin(b),z+d*cos(a)*cos(b),.85+.22*sin(b),c,t*.39,.82-t*.52+cos(a)*.09]
  })
 }
 function rope(line,c,n=10){
  const points=line.map(([x,y,z])=>new T.Vector3(x,y,z));
  const tangents=points.map((v,i)=>points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize());
  let x=new T.Vector3(1,0,0);
  if(abs(x.dot(tangents[0]))>.88)x.set(0,1,0);
  const frames=tangents.map(t=>{
   const y=t.clone().cross(x).normalize();x=y.clone().cross(t).normalize();return [x,y]
  });
  sweep(n,line.length-1,c,(a,t,i)=>{
   const [x,y,z,r,color=c]=line[i],[u,b]=frames[i];
   const X=r*sin(a),B=r*cos(a);
   return [x+u.x*X+b.x*B,y+u.y*X+b.y*B,z+u.z*X+b.z*B,1,color]
  })
 }
 function finish(){
  const g=new T.BufferGeometry();
  for(const [name,data,size] of [['position',v,3],['uv',uv,2],['color',colors,3]])
   g.setAttribute(name,new T.Float32BufferAttribute(data,size));
  g.setIndex(ids);
  return new T.Mesh(g,material)
 }
 return {sweep,profile,dab,rope,finish,count:()=>v.length/3,raw:{v,colors,uv,ids,grids}}
}
