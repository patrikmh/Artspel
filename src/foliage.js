import * as T from 'three';
import {Ground,pasteMaterial,wander,dice} from './pastose.js';
// The cypress is always on my mind, he wrote. It is black, but a black one
// finds in the sunniest landscape. Over the dark body of every tree go long
// touches that climb, lean out and let go of it, like tongues of fire.
const {sin,cos,min,max,abs,hypot,floor,PI}=Math,TAU=2*PI;
const mix=(a,b,t)=>a+(b-a)*t,sat=x=>min(1,max(0,x)),ease=t=>(t=sat(t),t*t*(3-2*t));
const barks=[0x1c3a30,0x24463a,0x2d5140,0x3a5a3a,0x51602f,0x6b5a2c,0x5a3422,0x7a4524,0x1f3550,0x2c4668,0x16253a],lights=[0x8a8f4a,0xb39a48,0x6f9a78,0x7f9fc0,0xc07a35];
export function makeFoliage(night,{seed=9119,height=()=>0,turf=null}={}){
  const m=pasteMaterial(night,{canopy:true,near:15,lod:78,fringe:.92,gloss:.05}),trees=new Ground(m,{cell:17,near:15,lod:78,seed,name:'Flammor'}),d=dice(seed),r=(a,b)=>a+(b-a)*d(),choose=a=>a[floor(d()*a.length)];
  const kept=new Map(),paint=c=>{let q=kept.get(c);if(!q)kept.set(c,q=new T.Color(c));return q};
  // pt(k, t, out): the skin of one flame, k of n round it and t up it.
  function flame(pt,{x,y,z,H,r:wide,n,share=1,count=30,foot=true}){
    const bed=trees.at(x,z),rise=p=>H*ease(((p[1]-y)/H-.11)/.93);
    const lay=(k,t0,len,turn,out,half,c,temper=0)=>{
      const P=[],N=[],R=[];for(let i=0;i<5;i++){const v=i/4,t=min(1.0,t0+len*v),k_=k+turn*sin(PI*.5*v),o=out(v),p=pt(k_,t,o),q=pt(k_,t,o+.35),l=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])||1;P.push(p);N.push([(q[0]-p[0])/l,(q[1]-p[1])/l,(q[2]-p[2])/l]);R.push(rise(p))}
      if(R[0]===undefined)return;bed.touch(P,N,[half*.62,half,half*.96,half*.70,half*.28],c,{rise:R,temper});
    };
    const thick=min(.105,.020+H*.0062)*(share<.6?.85:1);
    for(let i=0;i<count;i++){
      const t0=.02+.90*d()**1.15,len=min(1-t0,r(.10,.24)*(1.1-.5*t0)),lick=d()<.42,k=d()*n,a=d(),light=a<.16,dark=a>.86,c=wander(paint(light?choose(lights):choose(barks)),d,.8);
      if(dark)c.lerp(paint(0x070d22),.7);
      const go=r(.02,.06),out=lick?v=>go+.06*v+.30*v*v*v:v=>go+.05*sin(PI*v);
      lay(k,t0,len,r(-.55,.55),out,thick*r(.62,1.15)*(light?.5:1),c,light?.75:dark?-.5:0);
    }
    // The point of it is one last touch, straight up and a little to the side.
    for(let i=0;i<3;i++)lay(d()*n,.80+.05*i,.24,r(-.3,.3),v=>.05+.10*v*v,thick*.62,wander(paint(choose(barks)),d,.7));
    if(!foot)return;
    // Roots: the paint runs out over the ground.
    for(let i=0;i<13;i++){
      const p=pt(i/13*n+r(-.2,.2),r(.05,.11),.03),dx=p[0]-x,dz=p[2]-z,l=hypot(dx,dz)||1,ux=dx/l,uz=dz/l,go=wide*r(.35,.85),bow=r(-.4,.4),P=[],N=[],R=[];
      for(let k=0;k<5;k++){const v=k/4,o=go*v*v,X=p[0]+ux*o-uz*bow*go*v*v,Z=p[2]+uz*o+ux*bow*go*v*v,g=height(X,Z)+.02,Y=mix(p[1],g,min(1,1.25*v));P.push([X,max(g,Y),Z]);const h=mix(.2,.95,v),e=Math.sqrt(1-h*h);N.push([ux*e,h,uz*e]);R.push(0)}
      bed.touch(P,N,[thick*.9,thick*1.15,thick*1.1,thick*.8,thick*.4],wander(paint(choose([0x1a2230,0x2c2a30,0x4a3428,0x24403a,0x6a4a2c])),d,.7),{rise:R,temper:i%5===0?-.3:0});
    }
    if(turf)for(let i=0;i<9;i++){const a=r(0,TAU),o=wide*r(.9,1.5),X=x+cos(a)*o,Z=z+sin(a)*o,g=height(X,Z)-.04;for(let k=0;k<3;k++)turf.blade(0,X+r(-.07,.07),g,Z+r(-.07,.07),r(.16,.48),r(.014,.03),r(-3,3),r(-.3,.3)+.2*cos(a),r(-.2,.2),choose([0x22574f,0x3f6a45,0x34549a,0x74823f]),choose([0xb5c672,0x89bfec,0xd8c868]),3)}
  }
  // A bush, or an olive: every touch is a handful of leaves, turned the way
  // the whole crown turns. P(a, v, bias) is its skin.
  function crown(P,{x,z,r:wide,phase=0,count=120}){
    const bed=trees.at(x,z),up=[0,1,0];
    for(let i=0;i<count;i++){
      const a0=d()*TAU,v0=-.62+2.05*d()**.8,swirl=sin(3*a0+phase)*.5+.6*cos(v0*3+phase),L=r(.16,.34)/max(.5,wide)**.35,q=d(),light=v0>.35&&q<.36,dark=v0<.25&&q<.34,bias=r(.02,.10),tip=r(.0,.16),A=[],N=[];
      for(let k=0;k<4;k++){const e=k/3,a=a0+cos(swirl)*L*(e-.3)*1.3/max(.35,cos(min(1.45,max(-1.4,v0)))),v=min(1.52,v0+sin(swirl)*L*(e-.3)+.10*L*sin(PI*e)),p=P(a,v,bias+tip*e*e),o=P(a,v,bias+tip*e*e+.2),l=hypot(o[0]-p[0],o[1]-p[1],o[2]-p[2])||1;A.push(p);N.push([(o[0]-p[0])/l,(o[1]-p[1])/l,(o[2]-p[2])/l])}
      const c=wander(paint(light?choose([0xa9b98a,0x8fb0d8,0xc9c27a,0x7fae96]):dark?choose([0x101c3a,0x152a3c,0x1a2350]):choose([0x2f5a5c,0x3a62a0,0x3f6f55,0x56743f,0x2a4a80,0x4a7a78])),d,.8),h=min(.052,.022+.015*wide)*r(.7,1.25)*(light?.72:1);
      bed.touch(A,N,[h*.7,h,h*.8,h*.3],c,{temper:light?.6:dark?-.5:0});
    }
  }
  return {flame,crown,trees,finish(scene){trees.finish(scene)},tick(eye,f){trees.tick(eye,f)}};
}
