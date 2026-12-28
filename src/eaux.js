import * as T from 'three';
import {groundCanvas,sampler} from './pigment.js';
const {sin,cos,min,max,exp,abs}=Math,sat=a=>min(1,max(0,a));

// Four washes, each taking in the entire pond. From left to right:
// reflections in shadow, open sky, a bank of cloud, reflected light,
// leaves and the broken edge where two colours meet.
const colours=[
 ['#285664','#61abb5','#b4c8dd','#ffe09b','#549a81','#f6efd0'],
 ['#635b9c','#9eafe0','#ceccef','#ffb4a2','#8087b1','#f5e1db'],
 ['#093891','#1967e9','#7fd9f9','#fff5a8','#009065','#dbffef'],
 ['#191254','#1a2fc0','#cb60a3','#ff9953','#173792','#fa7997']
];

export function pondStudies(){
 const [rand,choose]=sampler(1907);
 const map=groundCanvas(1024,(ctx,N)=>{
   const n=N/2;
   for(let k=0;k<4;k++){
     const x0=k%2*n,z0=(k>>1)*n,p=colours[k];
     const palette=p.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
     const field=ctx.createImageData(n,n);
     if(!field)continue;
     const [shadow,sky,cloud,lit,leaf]=palette;
     const heat=[.63,.69,.36,.91][k],sx=k===3?-3.06:3.36,sz=[1.29,-.81,1.29,5.7][k];
     // Group the touches in large masses. The willows leave irregular
     // gaps, so a warm sky can also appear between two cool shadows.
     for(let j=0;j<n;j++){
       const z=j*44/n-24,a=.55*sin(z*.56)+.19*cos(z*1.91+k);
       for(let i=0;i<n;i++){
         const x=i*40/n-20,u=x+a;
         const stand=sin(u*.52+.77*cos(z*.36))+cos(1.33*u+.31*z+k);
         const fringe=sat((abs(x)-5.8)*.16+stand*.27+abs(z+2)*.018);
         const light=sat(.49+sin(.73*u+.45*z)*.28+.27*sin(.25*z-1.6*x+k));
         const veil=sat(.27+.27*cos(.45*z-.19*x+k)+.27*sin(z*1.47+.37*x));
         const dx=x-sx+.26*sin(z*.86)+.39*sin(z*.33+k),dz=z-sz;
         const core=exp(-dx*dx/(k===1?10:4)-dz*dz/(k===3?64:24));
         const warmth=core*heat*(.79+.14*sin(4.5*z+x)+.07*sin(8.7*z+u));
         const fade=k===3?sat(.18+.64*cos(.74*u+.66*cos(z*.31))):0;
         const cloudCover=k===3?sat(.85*veil+.1-.38*fade):.71*veil;
         let m=(j*n+i)*4;
         for(let h=0;h<3;h++){
           const bank=shadow[h]+(leaf[h]-shadow[h])*light;
           const glade=sky[h]+(cloud[h]-sky[h])*cloudCover;
           const c=glade+(bank-glade)*fringe;
           field.data[m+h]=c+(lit[h]-c)*warmth;
         }
         field.data[m+3]=255;
       }
     }
     ctx.putImageData(field,x0,z0);
     ctx.save();ctx.translate(x0,z0);ctx.beginPath();ctx.rect(0,0,n,n);ctx.clip();
     for(let j=0;j<3100;j++){
       const x=rand(0,n),y=rand(0,n),stem=abs(x-n*.5)>n*.19&&j%3!==0;
       const length=rand(4,stem?67:[42,71,23,53][k]),w=rand(1,6);
       const angle=stem?1.54+rand(-.16,.19):.11*sin(x*.047+y*.013)+rand(-.1,.1);
       const dx=cos(angle)*length,dy=sin(angle)*length;
       ctx.lineWidth=w;ctx.lineCap=j%3?'round':'butt';
       ctx.globalAlpha=rand(.062,k===3?.44:.35);
       ctx.strokeStyle=p[stem?choose([0,4,4,1,2]):choose([0,1,1,2,2,4,5])];
       ctx.beginPath();ctx.moveTo(x,y);
       ctx.quadraticCurveTo(x+.5*dx+rand(-2,2),y+.5*dy+rand(-2,2),x+dx,y+dy);
       ctx.stroke();
     }
     ctx.restore();
   }
 });
 // Both renderers read these as artist's colour values before lighting.
 map.colorSpace=T.NoColorSpace;map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
 return map;
}
