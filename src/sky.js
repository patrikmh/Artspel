import * as T from 'three';
import {makeStellation,laySky} from './stellation.js';
import {foldOut} from './nightwater.js';
const {sin,cos,abs,min,max,exp,PI}=Math;

// The tree in the source painting is now in front of the player in real space.
// Carry short bands of neighbouring sky across its former position, keeping the
// arc of the cloud intact. The original, unaltered image stays on the museum wall.
function backdrop(art,night){
 const c=document.createElement('canvas'),source=art.image;
 const w=c.width=source.width,h=c.height=source.height;
 const g=c.getContext('2d');
 g.drawImage(source,0,0);
 // Trace the space behind the two trunks in the 1568-wide reference.
 const regions=[[48,295,301],[83,290,314],[116,280,326],[165,277,326],
   [210,276,315],[267,274,309],[301,278,318],[338,289,334],[364,287,345],
   [382,231,350],[433,225,354],[486,224,356],[526,226,378],[569,235,384],
   [599,241,386],[631,230,390],[707,214,402],[710,214,414],
   [714,214,472],[743,214,479],[774,214,484],[825,214,490],[832,216,492]];
 const scale=w/1568,src=g.getImageData(0,0,w,h).data,dst=g.getImageData(0,0,w,h);
 function sample(x,y){
   return (max(0,min(h-1,Math.round(y*scale)))*w+max(0,min(w-1,Math.round(x*scale))))*4
 }
 for(let j=Math.ceil(48*scale);j<830*scale;j++){
   const y=j/scale,i=regions.findIndex(v=>y<v[0]);
   const [a,l,r]=regions[i-1],[b,x,z]=regions[i],t=(y-a)/(b-a);
   const u=l+(x-l)*t,v=r+(z-r)*t;
   for(let ix=Math.floor((u-30)*scale);ix<=(v+30)*scale;ix++){
     const X=ix/scale;
     const curl=sin(.043*X+.61*y+sin(.064*y))*3.4+sin(y*2.7+.023*X)*1.25;
     const f=ease((y-48)/9)*ease((X-u+27+curl)/27)*ease((v-X+27-curl)/27);
     if(!f)continue;
     // Pick up whole neighbouring brush strokes, advancing along the curve
     // of the cloud. A seam follows the broken edges of the pigment.
     const d=sin(.03*y+.06*X)*2+1.6*sin(.117*y+.08*X);
     const top=sample(148+X,y+d);
     const blue=sample(223-(X-321)*.77,y+.9*d);
     const lift=113+71*ease((y-336)/123)+.12*(278-X);
     const bandY=y-.48*lift+.5*d+14*sin(.013*y)+21*(1-ease((y-318)/78));
     const cloud=sample(X+lift,bandY);
     const second=sample(395+(X-275)*.54,y-.19*(463-X)-26);
     const dusk=sample(818+(X-326),.74*(y-683)+700-.11*(X-285)+.5*d);
     const start=ease((y-110+curl)/30),white=ease((y-296+curl+.18*(X-276))/35);
     const base=ease((y-405+.39*(X-285)+curl)/36),low=ease((y-548+.33*(X-285)+curl)/56);
     // Extend each original corona from the opposite side of its own star.
     const cx=y<345?372:208,cy=y<345?217:593;
     const dist=Math.hypot(X-cx,y-cy);
     const halo=ease((76-dist+curl)/23);
     const star=sample(2*cx-X+3*sin(.07*y),y+d+4*sin(.12*X));
     const p=(j*w+ix)*4;
     for(let c=0;c<3;c++){
       const dark=src[top+c]*(1-start)+src[blue+c]*start;
       const light=src[cloud+c]*(1-base)+src[second+c]*base;
       const sky=dark*(1-white)+light*white;
       const band=sky*(1-low)+src[dusk+c]*low;
       dst.data[p+c]=src[p+c]*(1-f)+f*(band*(1-halo)+src[star+c]*halo)
     }
   }
 }
 g.putImageData(dst,0,0);
 laySky(g,w,h);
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
 // Counter the wide-angle stretch at the eastern edge. Let the moon
 // keep its curved silhouette as the player turns towards the mill.
 const mx=x-.904,my=y-.826,f=exp(-mx*mx/.027-my*my/.058);
 x+=.178*mx*f;y-=.175*my*f;
 y=max(.207,min(1.569,y));
 return [x,y]
}
export function starrySky(scene,art,night){
 const map=backdrop(art,night);
 if(scene.userData.mirrored)scene.userData.mirrored(foldOut(map.image,(lon,lat)=>{const [x,y]=locate(lon,lat);return [.5+(x-.5)*1568/4096,clamp((1241*y-254)/1700)]}));
 const N=192,L=84,geo=new T.SphereGeometry(495,N,L);
 const tau=PI*2,count=(N+1)*(L/2+6);
 const a=geo.attributes.position,uv=geo.attributes.uv,colors=new Float32Array(a.count*3),values=new Float32Array(count*7);
 for(let i=0;i<a.count;i++){
  const lon=(i%(N+1)/N-.5)*tau,lat=(uv.getY(i)-.5)*PI;
  a.setXYZ(i,495*cos(lat)*sin(lon),495*sin(lat),-495*cos(lat)*cos(lon));
  const q=abs(lon),[x,y]=locate(lon,lat);
  const shade=1.04-.255*flankShade(lon)-.5*ease((lat-.60)/.71)-.42*ease(-lat*5);
  colors[3*i]=shade;colors[3*i+1]=shade;colors[3*i+2]=shade+.025;
  if(i>=count){uv.setXY(i,.5+(x-.5)*1568/4096,clamp((1241*y-254)/1700));continue}
  const phase=lat*11+lon*8;
  let vx=0,vy=0,ripple=0;
  for(const [u,q,r,s] of eddies){
   const dx=x-u,dy=(y-q)*.79,k=exp(-1.68*(dx*dx+dy*dy)/(r*r));
   vx-=s*dy*k;vy+=s*dx*k*1.25;ripple+=k
  }
  values.set([.5+(x-.5)*1568/4096,(1241*y-254)/1700,vx*1568/4096,vy*1241/1700,
    phase,1-(q/PI)**8,phase*.23+3.1*ripple],7*i)
 }
 geo.setAttribute('color',new T.BufferAttribute(colors,3));
 const mat=new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,depthWrite:false,fog:false});
 const sky=new T.Mesh(geo,mat);sky.frustumCulled=false;sky.renderOrder=-20;scene.add(sky);
 const ribbon=makeRibbon(scene),stars=makeStellation(scene,geo,N,L);
 const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 let gust=0,prev;
 return function(cam,t,wind,afterglow,state){
   const still=!!reduce?.matches;
   if(still)t=0;
   ribbon(cam,t,afterglow,still);
   sky.position.copy(cam.position);
   if(t!==prev){
    const dt=clamp(t-(prev??0));prev=t;
    gust+=((wind?1:0)-gust)*(1-exp(-2.2*dt));
    const curl=.172+.32*gust;
    // Keep the eddy field flat in memory. Vertices below the painted
    // horizon sample the same strip and need no animation.
    for(let i=0,k=0;i<count;i++,k+=7){
     const phase=values[k+4],wave=sin(t*.60+values[k+6])*curl;
     const drift=(.0018+.003*gust)*values[k+5];
     uv.setXY(i,clamp(values[k]+values[k+2]*wave+.5*drift*cos(phase-t*.41)),
       clamp(values[k+1]+values[k+3]*wave+drift*sin(phase*1.2+t*.56)));
    }
    uv.needsUpdate=true
   }
   stars(cam,t,state,still)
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
     const f=i/5,lon=a+f*len,lat=.175+.027*sin(lon*4+.7)+.034*sin(7*lon)-.079*max(0,cos(lon))**8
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
 return (cam,t,visible,still)=>{
  if(!visible){if(mesh)mesh.visible=false;return}
  if(!mesh){mesh=build();paint=t}
  mesh.visible=true;mesh.position.copy(cam.position);mesh.rotation.set(.011*sin(t*.27),-.12*sin(t*.105),.018*cos(t*.21));
  mesh.material.opacity=(.38+.06*sin(t*.94))*(still?1:ease((t-paint)*.61));
 }
}
