import * as T from 'three';
import {Ground,pasteMaterial,wander,dice,sparing} from './pastose.js';
// Everything that grows at her feet, one touch to a blade. He pulled the brush
// from the root and let it go at the tip, dark first and then lighter, so the
// paint is thickest where the leaf bends.
const {sin,cos,min,max,hypot,PI}=Math,TAU=2*PI;
const mix=(a,b,t)=>a+(b-a)*t;
const petals=[
  [0x1c1a5c,0x2b3fc0,0x6f72ee,0xb9c6ff],
  [0x75340f,0xe68c14,0xffdb3d,0xfff29e],
  [0x5e1927,0xd42313,0xff5523,0xffae51],
  [0x345689,0x8eabd6,0xe3e6e5,0xffefb5]
];
const foliage=[0x28738b,0x3a59a4,0x1e4880,0x2f6b62,0x6f8a3c,0x468a70,0x224968,0x5c7a50];
export function makeTurf(night,{seed=77015,near=8,lod=44,cell=13}={}){
  const material=pasteMaterial(night,{stems:true,fringe:.75,gloss:.05}),beds=new Ground(material,{cell,near,lod,seed,name:'Strån och blad'}),d=dice(seed),r=(a,b)=>a+(b-a)*d(),choose=a=>a[Math.floor(d()*a.length)];
  const kept=new Map(),paint=c=>{if(c.isColor)return c;let q=kept.get(c);if(!q)kept.set(c,q=new T.Color(c));return q},blend=(a,b,t)=>paint(a).clone().lerp(paint(b),t);
  let root=0,groundOf=()=>0;
  // side: which way the flat of the leaf lies. Its face is made to fit.
  function leaf(path,half,colors,side,o={}){
    const n=path.length,N=[];for(let k=0;k<n;k++){const a=path[max(0,k-1)],b=path[min(n-1,k+1)],A=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],W=typeof side==='function'?side(k/(n-1)):side,x=A[1]*W[2]-A[2]*W[1],y=A[2]*W[0]-A[0]*W[2],z=A[0]*W[1]-A[1]*W[0],l=hypot(x,y,z)||1;N.push([x/l,y/l,z/l])}
    const at=path[0],out=beds.at(at[0],at[2]);out.touch(path,N,half,colors,{rise:path.map(p=>max(0,p[1]-root)*4),...o});
  }
  const sweep=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)));
  function blade(_,x,y,z,height,w,a,lean,bend,colour,tip,steps=3,crease=false){
    const twist=r(-.79,.79),s=sin(a),n=steps>=4?4:3;root=y;
    const at=u=>{const q=sin(PI*u);return [x+height*(lean*u+bend*q*(1.35-1.7*u)),y+u*height,z+height*(.29*s*u+.17*bend*q)]},path=sweep(n,at);
    const own=wander(blend(colour,colour,0),d,.5),dark=blend(own,0x0d1a3c,.62),body=sweep(n,u=>{const q=dark.clone().lerp(own,min(1,u*2.2));return u>.45?q.lerp(paint(tip),(u-.45)/.55*.8):q});
    const few=sparing(),girth=max(.007,min(w*.92,.016+.040*height))*(few?1.15:1);if(few&&d()<.34)return at(1);leaf(path,sweep(n,u=>girth*(u<.5?mix(.62,1,u*2):mix(1,.16,(u-.5)*2))),body,u=>[cos(a+u*twist),0,sin(a+u*twist)]);
    // The light runs up one edge.
    if(crease||height>.42&&d()<.18){const o=girth*.42,c=cos(a),e=sin(a);leaf(sweep(3,u=>{const p=at(.2+.72*u);return [p[0]+c*o,p[1]+.004,p[2]+e*o]}),girth*.34,blend(tip,0xf6efb0,.35),[c,0,e],{temper:.85})}
    return at(1);
  }
  function ear(_,[x,y,z],a,lean,colour){
    const L=r(.17,.27),gold=blend(colour,0xffe890,.55),deep=blend(colour,0x7a4210,.45),c=cos(a),s=sin(a);
    const p=(u,v)=>[x+L*(u*lean+.24*u*u)+v*c,y+u*L*.92,z+L*.21*u+v*s];
    for(let k=0;k<7;k++){const u=k*.125,side=k%2?1:-1;leaf([p(u,side*.002),p(u+.14,side*.017),p(u+.30,side*.012)],k===6?.009:.0125,k%3?gold:deep,[c,0,s],{swell:.4})}
    for(let k=0;k<4;k++){const u=.25+k*.2,side=k%2?1:-1;leaf([p(u,side*.01),p(u+.34,side*.028),p(u+.66,side*.040)],.0032,blend(gold,0xfff6c8,.5),[c,0,s])}
  }
  // One turn of the wrist for each petal, and a second, lighter, inside it.
  function flower(_,[x,y,z],a,size,kind,full){
    const [dark,body,rim,edge]=petals[kind],iris=kind===0||kind===3,pose=r(.10,iris?.55:.95),yaw=a+r(-.5,.5),cs=cos(yaw),sn=sin(yaw),cp=cos(pose),sp=sin(pose);
    const P=(u,v,h)=>{const o=cp*v+sp*h;return [x+size*(cs*u+sn*o),y+size*(cp*h-sp*v),z+size*(-sn*u+cs*o)]},way=t=>{const u=-sin(t),v=cos(t),o=cp*v;return [cs*u+sn*o,-sp*v,-sn*u+cs*o]};
    const count=iris?6:kind===2?5:9;
    for(let i=0;i<count;i++){
      const high=iris&&i%2,t=a+TAU*i/count+r(-.18,.18),s=sin(t),c=cos(t),reach=r(.86,1.18)*(high?.55:1),wide=size*(iris?high?.30:.42:kind===2?.56:.24)*r(.85,1.2),bow=r(-.25,.25);
      const q=u=>iris?high?P(c*reach*(.12+.9*sin(u*2.0)*.62),s*reach*(.12+.9*sin(u*2.0)*.62),.10+1.15*u):P(c*reach*u*1.05+s*bow*u*u,s*reach*u*1.05-c*bow*u*u,.16+.52*sin(PI*min(1,u*1.05))-.62*u*u)
        :P(c*reach*(.12+.9*u)+s*bow*u*u,s*reach*(.12+.9*u)-c*bow*u*u,(kind===2?.12:.05)+.34*u*(kind===2?1:.5)-.10*u*u);
      const under=blend(dark,body,.35+.4*d()),over=blend(body,rim,.35+.55*d());
      leaf(sweep(4,q),sweep(4,u=>wide*(.42+.62*sin(PI*min(1,.16+u*.78)))),[under,blend(under,over,.6),over,blend(over,edge,.35)],way(t),{swell:.3});
      if(full!==false||size>.12){const lift=u=>{const p=q(.12+.74*u);return [p[0],p[1]+size*.035,p[2]]};leaf(sweep(4,lift),wide*.40,blend(rim,edge,.25+.6*d()),way(t),{temper:.35})}
      if(iris&&!high)leaf(sweep(3,u=>{const p=q(.06+.34*u);return [p[0],p[1]+size*.06,p[2]]}),wide*.30,i%4?0xffc22a:0xf09a1c,way(t));
    }
    if(!iris){const heart=kind===2?0x141a34:0x6d3a14;for(let i=0;i<5;i++){const t=TAU*i/5+a,u=.12;leaf([P(cos(t)*u,sin(t)*u,.10),P(cos(t+.7)*u*1.5,sin(t+.7)*u*1.5,.17),P(cos(t+1.5)*u,sin(t+1.5)*u,.20)],size*.11,i%2?heart:blend(heart,0xe8a62a,.4),way(t))}}
  }
  function clump(_,tips,x,z,kind,h){
    const y=groundOf(x,z)-.058,a=r(-PI,PI),arc=.43*sin(x*.93+z*1.17)-.28;
    for(let i=0;i<6;i++){const co=choose(foliage),tip=blend(co,i%2?0xb5c972:0x89bfec,.6),k=i-2.5;blade(0,x+k*.034,y,z+r(-.03,.03),h*r(.42,.90),r(.030,.052)*(.6+.5*h),a+2.25*i,arc+.24*k,r(-.40,.36),co,tip,4,i%2===0)}
    if(kind>=0){const top=blade(0,x,y,z,h*r(.72,1.12),.012,a,arc*.55,r(-.14,.16),0x466540,0xadd360,4,false);flower(0,top,a,r(.13,.17)*h,kind,true)}
  }
  // The bank of a stream: bulrushes, some of them broken, and leaves that
  // have grown too long to stand.
  function reeds(x,z,h=1,{y=groundOf(x,z)-.04,lean=0,toward=0,brown=.4}={}){
    const n=4+Math.floor(d()*4);
    for(let i=0;i<n;i++){
      const a=r(-PI,PI),tall=h*r(.55,1.15),X=x+r(-.13,.13),Z=z+r(-.13,.13),falls=d()<.3,co=choose([0x2f6b62,0x44764a,0x6f8a3c,0x1f5a74,0x8b8038,0x2a4f86]),tip=blend(co,choose([0xe0cf62,0xa9d08a,0x9cc7e2]),.62),k=falls?r(.5,.95):r(-.16,.2),dx=cos(a)*k+lean*cos(toward),dz=sin(a)*k+lean*sin(toward);root=y;
      const at=u=>[X+tall*dx*(falls?u**1.6:u*u),y+tall*(falls?u*1.25-.72*u*u:u),Z+tall*dz*(falls?u**1.6:u*u)],W=r(.014,.026)*(.7+.35*h),own=wander(paint(co),d,.7),dark=blend(own,0x0b1838,.68);
      leaf(sweep(5,at),sweep(5,u=>W*(u<.4?mix(.7,1,u/.4):mix(1,.12,(u-.4)/.6))),sweep(5,u=>u<.5?dark.clone().lerp(own,u*2):own.clone().lerp(tip,(u-.5)*1.7)),u=>[-sin(a)*.9+.2,0,cos(a)*.9]);
      if(d()<.5)leaf(sweep(4,u=>{const p=at(.3+.6*u);return [p[0]-sin(a)*W*.4,p[1],p[2]+cos(a)*W*.4]}),W*.30,blend(tip,0xfff2b0,.4),[-sin(a),0,cos(a)],{temper:.8});
    }
    if(d()<brown){
      const X=x+r(-.08,.08),Z=z+r(-.08,.08),H=h*r(1.0,1.45),kx=r(-.12,.12)+lean*.4*cos(toward),kz=r(-.1,.1)+lean*.4*sin(toward),at=u=>[X+H*kx*u*u,y+H*u,Z+H*kz*u*u];root=y;
      leaf(sweep(4,at),.0065,[blend(0x2c4a3a,0x0b1838,.5),paint(0x4f6b3a),paint(0x8a8a4a),paint(0xc9b865)],[1,0,0]);
      for(const [o,c,t] of [[-.006,0x4a2413,0],[.007,0x8a4a20,0],[.001,0xc98a45,.8]])leaf(sweep(4,u=>{const p=at(.74+.17*u);return [p[0]+o,p[1],p[2]+o*.6]}),t?.006:.017,c,[1,0,.4],{temper:t,swell:.1});
    }
  }
  return {blade,ear,flower,clump,reeds,anchor(){},r,map:null,beds,material,leaf,
    fleck(top,c,tip){leaf([[top[0]-.05,top[1]-.05,top[2]],[top[0]+.02,top[1]+.02,top[2]+.02],[top[0]+.09,top[1]+.07,top[2]-.02]],.022,blend(c,tip,.6),[.5,.2,.8])},
    on(height){groundOf=height},
    finish(scene){beds.finish(scene)},
    tick(eye,frustum){beds.tick(eye,frustum)}};
}
