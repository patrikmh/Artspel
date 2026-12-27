// Three continuous studies of the Alpilles. Each row wraps around a separate
// relief. Texture v follows the crest, so even the finest cuts turn uphill.
// Build from the project root using the same optional canvas as the sky.
const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs');
const {sin,cos,min,max,abs,round,floor,PI}=Math;
const W=4096,H=384,T=2*PI;
const canvas=createCanvas(W,H*3),ctx=canvas.getContext('2d');
const image=ctx.createImageData(W,H*3),dst=image.data;
let seed=188906;
const R=(l=0,h=1)=>l+(h-l)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const sat=x=>min(1,max(0,x)),mix=(x,y,t)=>x+(y-x)*t;
const hues=[
 '111830 171e44 232960 2a3c84 374ca6 4960ac 657bbb 839ac4 b4bcb2',
 '101125 101631 141c46 1d275e 242f7e 2d4391 3c539c 5d77ab 909398',
 '141631 151e42 242e64 324789 3c56ae 5166b2 667eb4 8694bb c0bd9b'
].map(p=>p.split(' ').map(s=>[0,2,4].map(i=>parseInt(s.substr(i,2),16))));
for(let layer=0;layer<3;layer++){
 const palette=hues[layer],n=H*W;
 const depth=new Float32Array(n),rgb=new Float32Array(n*3);
 // An unbroken dark incision along the skyline, indigo underneath,
 // then parallel runs of ultramarine and softer lead-white on the turn.
 function grade(x,y){
   const a=x*T/W,f=y+6*sin(13*a+.008*y)+2*sin(52*a)+13*sin(3*a+y*.01);
   const patch=sin(9*a+f*.02)+.52*cos(40*a+f*.06)+.62*sin(19*a-.028*f);
   const slope=.58*sin(22*a-.032*y)+.44*sin(66*a-.04*y);
   let v=[4.2,3.54,4.42][layer]+.63*patch+.53*slope+.69*sin(.127*f+7*a)+.63*cos(f*.245);
   if(layer===0)v+=1.2*sin(3*a+1.5)-.65*cos(7*a-.01*f);
   if(layer===1)v+=.51*sin(.203*y+5*a);
   if(layer===2)v+=.75*sin(.07*f+sin(11*a));
   const rim=y-13+2.6*sin(a*22)+1.4*cos(66*a);
   if(rim<0)return .36+.4*sin(a*26)+.41*sin(y);
   return v-1.11*sat(1-rim/9)-1.8*sat((y-124)/209)
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const j=W*y+x,k=max(0,min(7,round(grade(x,y)+R(-.68,.64))));
   for(let c=0;c<3;c++)rgb[3*j+c]=palette[k][c]
 }
 // Pull a brush in small increments, letting the paint run dry on one edge.
 function drag(x,y,length,th,curve,w,k){
   const base=max(0,min(7.99,k)),lo=palette[floor(base)],hi=palette[floor(base)+1];
   const col=lo.map((v,i)=>mix(v,hi[i],base%1)+R(-5,5));
   const a=cos(th),b=sin(th),seed=R(0,T),h=R(.42,1.42),teeth=R(7,18);
   const M=length*.5+abs(curve)+w,D=abs(b)*M+abs(curve)+w+1;
   for(let yy=max(0,floor(y-D));yy<=min(H-1,y+D);yy++)for(let xx=floor(x-M);xx<x+M;xx++){
     const u=((xx-x)*a+(yy-y)*b)/length,t=u+.5;
     if(abs(u)>.54)continue;
     const v=(-(xx-x)*b+(yy-y)*a-curve*(1-u*u*4))/w;
     if(abs(v)>.83)continue;
     const q=v+.034*sin(t*9+v*5+seed)+.022*cos(xx*.55+yy*.3+seed);
     const z=.42+.14*sin(t*3.14)+.05*sin(q*14+seed+t*13);
     const edge=sat((z-abs(q))*w*1.38);
     if(!edge)continue;
     const r=sin(teeth*q+seed+u*.44),split=cos(q*37+u*.83+seed);
     const end=sat(min(t+.031*r,1-t-.097*q+.047*split)*length*.72);
     const alpha=edge*end;if(!alpha)continue;
     const hair=.12*r+.11*split+.086*sin(q*85+t+seed);
     const j=yy*W+((xx+W)%W),streak=(hair*63-q*7)*h;
     for(let c=0;c<3;c++)rgb[3*j+c]=mix(rgb[3*j+c],col[c]+streak,alpha*.96);
     depth[j]=mix(depth[j],.24*depth[j]+h*(.73+.24*cos(q*6)+hair),alpha);
   }
 }
 for(const step of [14,7,5]){
   for(let row=H+step;row>=3;row-=step)for(let i=0;i<W;i+=step*1.4){
     const x=i+R(-step,step),y=row+R(-.85,.85)*step,a=x*T/W;
     const change=sat((y-15)/25);
     const riffle=.14*sin(23*a+.024*y)+.08*cos(46*a-.031*y);
     const slope=[-.76+.39*sin(a*11+y*.012),.22*sin(y*.021+12*a),-.53-.49*cos(a*7-.019*y)][layer];
     const theta=riffle+change*slope+R(-.095,.095);
     const w=step*R(.7,1.79),L=step*R(2.6,7.8);
     drag(x,y,L,theta,R(-.069,.061)*L,w,grade(x,y)+R(-1.22,1.12));
   }
 }
 for(let x=0;x<W;x+=R(11,28)){
    const a=x*T/W,y=11-2.6*sin(22*a)-1.4*cos(66*a);
    drag(x,y-3,R(22,80),R(-.1,.1),R(-2,2),R(2,7),R(.06,1.38));
    if(R()<.51)drag(x,y+5,R(16,54),R(-.1,.1),R(-2,2),R(.9,3),R(3.2,6.41));
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const i=y*W+x,p=(layer*n+i)*4;
   const d=(depth[i]-depth[i>=W?i-W:i])*.81+(depth[i]-depth[x?i-1:i+W-1])*.41;
   const glint=max(-24,min(48,d*43))+R(-7,7);
   for(let c=0;c<3;c++)dst[p+c]=rgb[i*3+c]+glint;
   dst[p+3]=255;
 }
}
ctx.putImageData(image,0,0);
fs.writeFileSync('dist/assets/alpilles.jpg',canvas.toBuffer('image/jpeg',89));
