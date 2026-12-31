import * as T from 'three';
import {Mason} from './mason.js';
import {MAT} from './stuff.js';
import {blocks,edges,ends,nodes,bounds,toSegment,inside,onRoad} from './plan.js';
import {PARK,SQUARE,ISLANDS,houses} from './lots.js';
import {KERB} from './houses.js';
// The floor of the city: one sheet of road, slabs along every house, granite
// kerbs, stone setts in the old lanes, worn paint and iron lids.
const {max,min,hypot,round,ceil,floor,PI,cos,sin}=Math;
const old=['Gay Street','Minetta Lane','Minetta Street','Jones Street','Cornelia Street','Charles Street','Washington Place','Barrow Street'];
export const setts=name=>old.includes(name);
// How far to the nearest kerb, for the water that collects there.
export function gutters(cell=.6,reach=3){
  const w=ceil((bounds.x1-bounds.x0)/cell),h=ceil((bounds.z1-bounds.z0)/cell),d=new Uint8Array(w*h).fill(255);
  for(const b of blocks)for(const s of b.kerbSides){
    const x0=max(0,floor((min(s.a[0],s.b[0])-reach-bounds.x0)/cell)),x1=min(w-1,ceil((max(s.a[0],s.b[0])+reach-bounds.x0)/cell)),z0=max(0,floor((min(s.a[1],s.b[1])-reach-bounds.z0)/cell)),z1=min(h-1,ceil((max(s.a[1],s.b[1])+reach-bounds.z0)/cell));
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){const q=toSegment(bounds.x0+(i+.5)*cell,bounds.z0+(j+.5)*cell,s.a,s.b)[0]/reach*255;if(q<d[j*w+i])d[j*w+i]=q}
  }
  const t=new T.DataTexture(d,w,h,T.RedFormat,T.UnsignedByteType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
const strip=(M,a,b,c,d,y,mat,tint,seed,ao=1)=>{
  // a b along the house, d c along the kerb. Slabs follow the street.
  const l=hypot(b[0]-a[0],b[1]-a[1])||1,t=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-t[1],t[0]],uv=p=>[(p[0]-a[0])*t[0]+(p[1]-a[1])*t[1],-((p[0]-a[0])*n[0]+(p[1]-a[1])*n[1])];
  M.use(mat,tint,seed);const i=M.n;for(const p of [a,d,c,b]){const [u,v]=uv(p);M.vert([p[0],y,p[1]],[0,1,0],u,v,ao)}M.I.push(i,i+1,i+2,i,i+2,i+3);
};
export function pave(){
  const M=new Mason(1<<14),x0=bounds.x0-40,x1=bounds.x1+40,z0=bounds.z0-40,z1=bounds.z1+40;
  // The road, cut into fields so that far corners keep their precision.
  M.use(MAT.asphalt,0xb5b5b5,1);const step=60;for(let x=x0;x<x1;x+=step)for(let z=z0;z<z1;z+=step){const a=min(x1,x+step),b=min(z1,z+step),i=M.n;for(const [p,q] of [[x,z],[x,b],[a,b],[a,z]])M.vert([p,0,q],[0,1,0],p,-q,1);M.I.push(i,i+1,i+2,i,i+2,i+3)}
  for(const b of blocks){
    const n=b.sides.length,isle=ISLANDS.includes(b.id),green=b.id===PARK,square=b.id===SQUARE;
    for(let i=0;i<n;i++){const s=b.sides[i],k=b.kerbSides[i];if(!s.edge)continue;
      strip(M,s.a,s.b,k.b,k.a,KERB,MAT.walk,[0xb5b5b5,0xaeb0b2,0xb8b2aa][(b.id+i)%3],b.id*7+i);
      // Granite, a hand high, worn round by wheels.
      const l=hypot(k.b[0]-k.a[0],k.b[1]-k.a[1])||1,t=[(k.b[0]-k.a[0])/l,(k.b[1]-k.a[1])/l];M.home(k.a[0],0,k.a[1],t[0],t[1]);M.use(MAT.granite,0xb0b0b0,b.id);M.wall(0,-.02,l,KERB-.02,0,.45,.95);M.face([0,KERB-.02,0],[l,KERB-.02,0],[l,KERB+.004,-.022],[0,KERB+.004,-.022],[0,.7,.7],[[0,0],[l,0],[l,.03],[0,.03]]);M.face([0,KERB+.004,-.022],[l,KERB+.004,-.022],[l,KERB+.004,-.17],[0,KERB+.004,-.17],[0,1,0],[[0,0],[l,0],[l,.15],[0,.15]]);
    }
    if(isle||green||square)M.use(isle?MAT.walk:square?MAT.cobble:MAT.walk,0xb0b0b0,b.id).plate(b.pts,KERB,{});
  }
  return M;
}
// What lies on top of the road: setts, stripes, lids.
export function overlay(){
  const M=new Mason(1<<13),y=.0;
  for(const e of edges){
    const l=e.len,t=[(e.b[0]-e.a[0])/l,(e.b[1]-e.a[1])/l],half=e.w/2-e.walk;M.home(e.a[0],0,e.a[1],t[0],t[1]);
    const cut=id=>{const near=edges.filter(q=>q!==e&&(q.from===id||q.to===id));return near.length?max(...near.map(q=>q.w/2-q.walk))+.6:0};const c0=cut(e.from),c1=l-cut(e.to);
    if(c1-c0<3)continue;
    if(setts(e.name)){M.use(MAT.cobble,0xb5b5b5,3);const n=ceil((c1-c0)/20);for(let i=0;i<n;i++){const a=c0+(c1-c0)*i/n,b=c0+(c1-c0)*(i+1)/n;M.face([a,y,half],[b,y,half],[b,y,-half],[a,y,-half],[0,1,0],[[-half,a],[-half,b],[half,b],[half,a]])}}
    // Two worn lines where people cross, as they were painted before the war.
    const paint=(a,b,w0,w1)=>{const W=b-a,L=w1-w0,x=W<L;M.use(MAT.flat,0xd8d4c8,9,min(250,min(W,L)*100),min(250,max(W,L)*10));const uv=x?[[0,0],[W,0],[W,L],[0,L]]:[[0,0],[0,W],[L,W],[L,0]];M.face([a,y,w1],[b,y,w1],[b,y,w0],[a,y,w0],[0,1,0],uv)};
    if(e.w>15)for(const [q,s] of [[c0+.6,1],[c1-.6,-1]]){if((s>0?cut(e.from):cut(e.to))<1)continue;for(const d of [0,2.9]){const a=q+s*d;paint(a-.13,a+.13,-half+.3,half-.3)}}
    if(e.w>28&&l>40)for(let u=c0+8;u<c1-10;u+=7.5)paint(u,u+2.4,-.07,.07);
    for(let u=c0+5,i=0;u<c1-4;u+=17+((i*7+l|0)%9),i++){const w=((i*37+(l|0))%10/10-.5)*half*1.1,p=M.at(u,y,w),r=.37;lids.push([p[0],p[2]]);M.use(MAT.plate,0x9a9da0,i);const k=M.vert([p[0],y,p[2]],[0,1,0],0,0,1),f=M.n;for(let j=0;j<=18;j++){const a=-j/18*2*PI;M.vert([p[0]+r*cos(a),y,p[2]+r*sin(a)],[0,1,0],r*cos(a)*2.2,r*sin(a)*2.2,1)}for(let j=0;j<18;j++)M.tri(k,f+j,f+j+1)}
  }
  return M;
}
export const lids=[];
// Drains by the kerb where two streets meet: bars over the dark.
export function drains(){
  const M=new Mason(1<<12),out=[];for(const b of blocks){for(const k of b.kerbSides){const l=hypot(k.b[0]-k.a[0],k.b[1]-k.a[1]);if(!k.edge||l<16||(b.id*7+Math.round(l))%3===0)continue;const t=[(k.b[0]-k.a[0])/l,(k.b[1]-k.a[1])/l],u=l-5.2;M.home(k.a[0]+t[0]*u,0,k.a[1]+t[1]*u,t[0],t[1]);out.push([M.o[0],M.o[2]]);M.use(MAT.flat,0x020202);M.face([0,.004,.46],[.9,.004,.46],[.9,.004,.03],[0,.004,.03],[0,1,0],[[0,0],[1,0],[1,1],[0,1]]);M.use(MAT.plate,0x8a8d90,3);M.box(-.05,0,.0,.95,.016,.045,'u');M.box(-.05,0,.445,.95,.016,.50,'u');for(let i=0;i<=13;i++)M.box(.0+i*.066,0,.03,.028+i*.066,.014,.46,'ufb');M.use(MAT.granite,0x8a8a8a,2);M.box(-.12,.02,-.02,1.02,KERB+.012,.012,'b')}}
  M.drains=out;return M;
}
// Cellar doors, coal holes and gratings in the pavement in front of the shops.
export function hatches(){
  const M=new Mason(4096);
  for(const h of houses){if(!(h.shop>=0)||h.seed%3)continue;M.home(h.x,KERB+.002,h.z,h.t[0],h.t[1]);const u=min(h.w-1.9,.5+(h.seed%4)*.5);if(u<.2)continue;M.use(MAT.plate,0x9a9da0,h.seed);for(const k of [0,.78])M.box(u+k,-.02,.25,u+k+.74,.016,1.5,'u');M.use(MAT.iron,0x2a2c2e,2);M.box(u-.05,-.02,.20,u+1.57,.010,1.55,'u');for(const k of [.68,.84])M.tube([[u+k,.016,.82],[u+k,.035,.85],[u+k,.035,.93],[u+k,.016,.96]],.006,5);for(const k of [.0,1.50])for(const w of [.45,1.28])M.box(u+k,.014,w,u+k+.05,.026,w+.10,'u')}
  return M;
}
// Behind the houses. Nobody walks there, but on the way in one sees it from
// above: fences, a tree, washing that was forgotten, a bulb over a back door.
export function yards(){
  const M=new Mason(1<<15),trees=[],bulbs=[],by={};for(const h of houses)(by[h.block]??=[]).push(h);
  const hit=(x,z,me)=>by[me.block].some(h=>{if(h===me)return false;const dx=x-h.x,dz=z-h.z,u=dx*h.t[0]+dz*h.t[1],w=-dx*h.t[1]+dz*h.t[0];return u>-.3&&u<h.w+.3&&w<.3&&w>-h.deep-.4});
  const grounds=[[0x2c361c,MAT.plaster],[0x4a4630,MAT.plaster],[0xa09a88,MAT.walk],[0x20301a,MAT.plaster],[0x7c5a48,MAT.brick]];
  for(const h of houses){
    const b=blocks[h.block];if(!b||!h.w||h.w>30)continue;const at=(u,w)=>[h.x+h.t[0]*u-h.t[1]*w,h.z+h.t[1]*u+h.t[0]*w],s=h.seed*7919%997/997,q=(h.seed*104729%991)/991;let D=11.5;
    for(;D>2.5;D-=.75){const p=[.2,.5,.8].map(k=>at(h.w*k,-h.deep-D));if(p.every(([x,z])=>(b.outer?true:inside(b.pts,x,z))&&!hit(x,z,h)))break}
    if(D<=2.5)continue;const d=h.deep,[tint,mat]=grounds[(h.seed>>2)%5];M.home(h.x,0,h.z,h.t[0],h.t[1]);
    M.use(mat,tint,h.seed);M.face([0,.05,-d],[h.w,.05,-d],[h.w,.05,-d-D],[0,.05,-d-D],[0,1,0],[[0,0],[h.w,0],[h.w,D],[0,D]],[.35,.35,.9,.9]);
    // A flagged path down the middle of the better kept ones.
    if(s>.35){M.use(MAT.walk,0xa8a296,h.seed+1);const u=h.w*(.25+.5*q);M.face([u-.5,.07,-d],[u+.5,.07,-d],[u+.5,.07,-d-D*.8],[u-.5,.07,-d-D*.8],[0,1,0],[[0,0],[1,0],[1,D],[0,D]],[.4,.4,1,1])}
    M.use(MAT.wood,[0x4a4038,0x38342e,0x5a5046][h.seed%3],h.seed);M.box(-.05,0,-d-D,.05,1.7,-d,'u');M.box(0,0,-d-D-.05,h.w,1.7,-d-D+.05,'u');
    if(q>.55){M.use(MAT.wood,0x54483c,h.seed+5);const u=h.w*.1;M.box(u,0,-d-D+.3,u+1.9,2.1,-d-D+2.1,'u')}
    if(D>5.5&&s>.42)trees.push([...at(h.w*(.3+.4*q),-d-D*.62),q]);
    if(s<.30&&!b.outer)bulbs.push([...at(h.w*(.3+.4*q),-d-.35),2.5+q,q]);
    // At the edge of the quarter another row of houses stands behind the first.
    if(b.outer){const w0=-d-D-3-3*q,dd=9+7*s,free=[.1,.9].every(k=>[0,.5,1].every(m=>{const [x,z]=at(h.w*k,w0-dd*m);return !onRoad(x,z)&&!hit(x,z,h)&&!blocks.some(o=>!o.outer&&inside(o.pts,x,z))}));
      if(free){const H=8+9*((h.seed*31%97)/97);M.use(MAT.brick,[0x7a5648,0x8c8074,0x5c4a44,0x9a8a78][h.seed%4],h.seed+9);M.box(.1,0,w0-dd,h.w-.1,H,w0,'u');M.use(MAT.roof,[0xa0a0a0,0x7c7c7c,0x94867a][h.seed%3],h.seed);M.box(0,H,w0-dd-.1,h.w,H+.25,w0+.1,'');M.use(MAT.brick,0x6c5448,h.seed);M.box(h.w*.2,H,w0-dd*.6,h.w*.2+1.1,H+1.6,w0-dd*.6+.8,'u');
        if(q>.35){M.use(MAT.lamp,[0xffd9a0,0xffe9c8,0xd8ffd8][h.seed%3],0,3);const u=h.w*(.3+.4*s);M.box(u,H+.26,w0-dd*.35,u+1.3,H+.32,w0-dd*.35+.9,'')}}}
    // A line between two posts, with sheets on it.
    if(s>.62&&D>5){const w=-d-D*.42;M.use(MAT.cloth,[0xc9c4b8,0xb8bcc4,0xc4b49c][h.seed%3],h.seed);for(let k=0;k<3;k++){const u=h.w*(.12+.27*k);M.face([u,1.0,w],[u+h.w*.2,1.0,w],[u+h.w*.2,2.0,w-.2],[u,2.0,w-.2],[0,.6,.8],[[0,0],[1,0],[1,1],[0,1]])}}
  }
  // Deeper in: sheds, workshops, a stable that is a garage now.
  for(const b of blocks){
    if(b.outer||b.id===PARK||b.id===SQUARE)continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of b.pts){x0=min(x0,p[0]);x1=max(x1,p[0]);z0=min(z0,p[1]);z1=max(z1,p[1])}const s0=b.sides[0],l=hypot(s0.b[0]-s0.a[0],s0.b[1]-s0.a[1])||1,t=[(s0.b[0]-s0.a[0])/l,(s0.b[1]-s0.a[1])/l],me={block:b.id};if(!by[b.id])continue;
    let k=0;for(let x=x0+4;x<x1;x+=8.5)for(let z=z0+4;z<z1;z+=8.5){k++;const q=(Math.abs(Math.sin(k*12.9898+b.id*7.1)*43758.5453))%1,r=(q*97)%1,p=[x+(q-.5)*3,z+(r-.5)*3];if(!inside(b.pts,...p))continue;let far=true;for(let a=0;a<8&&far;a++)if(hit(p[0]+cos(a*PI/4)*12.5,p[1]+sin(a*PI/4)*12.5,me)||!inside(b.pts,p[0]+cos(a*PI/4)*9,p[1]+sin(a*PI/4)*9))far=false;if(!far)continue;
      M.home(p[0],0,p[1],t[0],t[1]);const w=2.6+3*r,d=2.4+3.4*q,H=2.8+2.6*((r*31)%1);
      if(q<.62){M.use(MAT.brick,[0x8a5a48,0x9a8c7c,0x6c5448][k%3],k);M.box(-w/2,0,-d/2,w/2,H,d/2,'u');M.use(MAT.roof,[0xc0c0c0,0x8a8a8a,0xa89888][k%3],k);M.box(-w/2-.12,H,-d/2-.12,w/2+.12,H+.12,d/2+.12,'')}
      else if(q<.84)trees.push([p[0],p[1],r]);
      M.use(...[[MAT.plaster,0x2c361c],[MAT.walk,0xa09a88],[MAT.brick,0x7c5a48]][k%3],k);M.face([-4.2,.045,4.2],[4.2,.045,4.2],[4.2,.045,-4.2],[-4.2,.045,-4.2],[0,1,0],[[0,0],[8.4,0],[8.4,8.4],[0,8.4]],[.8,.8,.8,.8])}
  }
  return {M,trees,bulbs};
}
