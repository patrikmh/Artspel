import * as T from 'three';
const {sin,cos,abs,min,max,exp,PI}=Math;

// The tree in the source painting is now in front of the player in real space.
// Carry short bands of neighbouring sky across its former position, keeping the
// arc of the cloud intact. The original, unaltered image stays on the museum wall.
function backdrop(art,night){
 const c=document.createElement('canvas'),source=art.image;
 const w=c.width=source.width,h=c.height=source.height;
 const g=c.getContext('2d');
 g.drawImage(source,0,0);
 const regions=[[.04,.179,.213],[.155,.173,.209],[.283,.174,.221],[.338,.146,.236],[.504,.138,.256],[.582,.128,.294],[.717,.101,.34]];
 // Extend the dark blue and pale arcs to meet underneath the actual 3D cypress.
 const src=g.getImageData(0,0,w,h),dst=g.getImageData(0,0,w,h);
 for(let j=Math.round(.04*h);j<.717*h;j++){
  const y=j/h,i=Math.max(1,regions.findIndex(v=>y<=v[0]));
  const [a,l,r]=regions[i-1],[b,x,z]=regions[i],t=(y-a)/(b-a);
  const u=Math.floor((l+(x-l)*t)*w),v=Math.ceil((r+(z-r)*t)*w);
  for(let ix=u-24;ix<=v+24;ix++){
   const k=(ix-u)/(v-u),taper=max(0,min(1,(ix-u+24)/24,(v-ix+24)/24,(y-.04)*58));
   const wobble=sin(ix*.083+sin(j*.21))*4+sin(ix*.43+j*.012)*1.5;
   const overlap=max(0,min(1,k+.056*sin(j*.91+ix*.07)+.013*wobble));
   const yl=Math.round(j+max(0,k)*(-20*sin(y*13)+wobble*1.6));
   const yr=Math.round(j+max(0,1-k)*(27*sin(y*13)+wobble*1.6));
   const p=(j*w+ix)*4,al=(yl*w+u-1-abs(ix-u)%51)*4,ar=(yr*w+v+1+abs(v-ix)%34)*4;
   for(let c=0;c<3;c++)dst.data[p+c]=src.data[p+c]*(1-taper)+taper*(src.data[al+c]*(1-overlap)+src.data[ar+c]*overlap);
  }
 }
 g.putImageData(dst,0,0);
 // Fade only the outside of the original into a separate dome of painted
 // eddies. All four edges stay in the texture, even when looking straight up.
 const panorama=document.createElement('canvas'),pw=panorama.width=4096,ph=panorama.height=1700;
 const d=panorama.getContext('2d',{alpha:false});
 if(night)d.drawImage(night.image,0,0,pw,ph);
 else {d.fillStyle='#192e63';d.fillRect(0,0,pw,ph)}
 g.globalCompositeOperation='destination-in';
 const feather=(x,y,n)=>{
   const stop=g.createLinearGradient?.(0,0,x,y);
   if(!stop)return;
   for(const [t,col] of n)stop.addColorStop(t,col);
   g.fillStyle=stop;g.fillRect(0,0,w,h);
 };
 feather(w,0,[[0,'#0000'],[.047,'#000'],[.963,'#000'],[1,'#0000']]);
 feather(0,h,[[0,'#0000'],[.044,'#000'],[.577,'#000'],[.664,'#0000'],[1,'#0000']]);
 d.drawImage(c,1264,713,1568,1241);
 const m=new T.CanvasTexture(panorama);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
}
const flankShade=x=>ease((abs(x)-.54)/.44);
const clamp=v=>min(1,max(0,v)),ease=t=>clamp(t)**2*(3-2*clamp(t));
const eddies=[[.505,.665,.179,1],[.688,.524,.096,-.90],[.906,.838,.102,1],
 [.106,.953,.053,1],[.603,.918,.064,1],[.354,.467,.086,-1],[.705,.766,.044,.72],[.238,.82,.056,-1],
 [.352,.831,.027,1],[.672,.85,.025,-1],[.664,.903,.029,1],[.450,.966,.041,-1]];
// Map the front 80 degrees of the sphere to the painting. A monotonic
// continuation reaches the zenith and both sides of the wraparound canvas.
function locate(lon,lat){
 const q=abs(lon),flank=ease((q-.54)/.54);
 let x=.014+.972*(.521+lon*(.764-.119*min(1,q*.76)));
 if(q>.69){
   const t=(q-.69)/(PI-.69),sign=lon>0?1:-1,start=.014+.972*.521+sign*.972*.69*(.764-.119*.69*.76);
   x=start+((.5+sign*2046/1568)-start)*(t+.73*t*(1-t)*(1-t));
 }
 const theta=Math.atan2(sin(lat),cos(lat)*max(.78,cos(lon)));
 const h=.368+1.112*theta;
 let y=h>1?1+.624*(h-1):h;
 y+=flank*(.339+.79*lat+.032*sin(10*lon+4*lat)+.037*cos(6*lon)-y);
 y=max(.207,min(1.569,y));
 return [x,y]
}
export function starrySky(scene,art,night){
 const map=backdrop(art,night),N=192,L=84,geo=new T.SphereGeometry(495,N,L);
 const a=geo.attributes.position,uv=geo.attributes.uv,colors=new Float32Array(a.count*3),values=[];
 const tau=PI*2;
 for(let i=0;i<a.count;i++){
  const lon=(i%(N+1)/N-.5)*tau,lat=(uv.getY(i)-.5)*PI;
  a.setXYZ(i,495*cos(lat)*sin(lon),495*sin(lat),-495*cos(lat)*cos(lon));
  const q=abs(lon),[x,y]=locate(lon,lat);
  let vx=0,vy=0,ripple=0;
  for(const [u,q,r,s] of eddies){
   const dx=x-u,dy=(y-q)*.79,k=exp(-1.68*(dx*dx+dy*dy)/(r*r));
   vx-=s*dy*k;vy+=s*dx*k*1.25;ripple+=k
  }
  const shade=1.04-.255*flankShade(lon)-.5*ease((lat-.60)/.71)-.42*ease(-lat*5);
  colors[3*i]=shade;colors[3*i+1]=shade;colors[3*i+2]=shade+.025;
  values.push([.5+(x-.5)*1568/4096,(1241*y-254)/1700,vx*1568/4096,vy*1241/1700,lat*11+lon*8,1-(q/PI)**8,ripple])
 }
 geo.setAttribute('color',new T.BufferAttribute(colors,3));
 const mat=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,depthWrite:false,fog:false});
 const sky=new T.Mesh(geo,mat);sky.frustumCulled=false;sky.renderOrder=-20;scene.add(sky);
 const ribbon=makeRibbon(scene);let gust=0,prev=0;
 return function(cam,t,wind,afterglow){
   ribbon(cam,t,afterglow);
   sky.position.copy(cam.position);const dt=clamp(t-prev);prev=t;gust+=((wind?1:0)-gust)*(1-exp(-2.2*dt));
   const curl=.172+.32*gust;
   for(let i=0;i<values.length;i++){
    const [u,v,x,y,phase,d,k]=values[i];
    const wave=sin(t*.60+phase*.23+3.1*k)*curl;
    const drift=(.0018+.003*gust)*d;
    uv.setXY(i,clamp(u+x*wave+.5*drift*cos(phase-t*.41)),clamp(v+y*wave+drift*sin(phase*1.2+t*.56)));
   }
   uv.needsUpdate=true
 }
}

// Four trails, each with a separate broken edge of bristle marks. They wind
// all the way around the sky so the last stop can be any of the four.
function makeRibbon(scene){
 let mesh,paint=0;
 function build(){
  const pos=[],tint=[],index=[],p=new T.Vector3(),palette=[0xffd457,0x699ef4,0x64ded4,0xffcfbf];
  let seed=93990;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let j=0;j<4;j++){
   for(let a=0;a<2*PI;){
    const len=.008+.064*rand(),w=.0007+.0031*rand(),off=(rand()-.5)*.021;
    const c=new T.Color(palette[j]).multiplyScalar(.65+.85*rand());
    for(let i=0;i<6;i++){
     const f=i/5,lon=a+f*len,lat=.235+.036*sin(lon*4+.7)+.043*sin(7*lon)
         +.012*sin(14*lon+j*1.6)+.006*(j-1.5)+off;
     const n=pos.length/3;
     for(let side of [-1,1]){
      const y=lat+w*side*(.14+sin(PI*f)**.6)+rand()*.0012;
      p.set(sin(lon)*cos(y),sin(y),-cos(lon)*cos(y)).multiplyScalar(308);
      pos.push(...p.toArray());tint.push(c.r,c.g,c.b);
     }
     if(i)index.push(n-2,n-1,n,n-1,n+1,n);
    }
    a+=len*.78+.004*rand()
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tint,3));geo.setIndex(index);
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,fog:false}));
  m.renderOrder=-18;m.material.forceSinglePass=true;m.frustumCulled=false;scene.add(m);return m
 }
 return (cam,t,visible)=>{
  if(!visible){if(mesh)mesh.visible=false;return}
  if(!mesh){mesh=build();paint=t}
  mesh.visible=true;mesh.position.copy(cam.position);mesh.rotation.set(.014*sin(t*.27),-.013*t,.022*cos(t*.21));
  mesh.material.opacity=(.54+.075*sin(t*.94))*ease((t-paint)*.61);
 }
}
