import * as T from 'three';
import {Mason,dice,rgb} from './mason.js';
import {MAT} from './stuff.js';
import {KERB} from './houses.js';
// Everything that stands in the street more than once. Each thing is made one
// time and set out many times; only those in sight are sent to the card.
const {max,min,abs,sin,cos,PI,hypot,round,sqrt,floor}=Math,TAU=2*PI;
export class Herd{
  // near and far: the same thing with all its screws, and as a shape.
  constructor(near,far,material,{reach=120,split=26,radius=4}={}){this.g=[near,far||near];this.two=!!far;this.m=material;this.far=reach;this.split=split;this.radius=radius;this.all=[]}
  add(x,y,z,turn=0,scale=1,tint=null){const q=new T.Object3D();q.position.set(x,y,z);q.rotation.y=turn;typeof scale==='number'?q.scale.setScalar(scale):q.scale.set(...scale);q.updateMatrix();const e={x,y,z,m:q.matrix.clone(),tint:tint===null?null:new T.Color(tint)};this.all.push(e);return e}
  mesh(){
    if(this.o)return this.o;const n=max(1,this.all.length),tinted=this.all.some(e=>e.tint);
    this.o=(this.two?[0,1]:[1]).map(k=>{const o=new T.InstancedMesh(this.g[k],this.m,n);o.frustumCulled=false;o.layers.mask=k?3:1;o.count=0;if(tinted)o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);return o});return this.o;
  }
  // f: planes of what the eye sees; p: where it is.
  sift(f,p){
    const a=this.o[this.o.length-1],b=this.two?this.o[0]:null;let k=0,j=0;const late=this.late??=[];late.length=0;
    const put=(o,i,e)=>{e.m.toArray(o.instanceMatrix.array,i*16);if(o.instanceColor)(e.tint||white).toArray(o.instanceColor.array,i*3)};
    for(const e of this.all){if(e.off)continue;const dx=e.x-p.x,dz=e.z-p.z,d=dx*dx+dz*dz;if(d>this.far*this.far)continue;let ok=true;if(d>60)for(const q of f.planes)if(q.normal.x*e.x+q.normal.y*(e.y+1.5)+q.normal.z*e.z+q.constant<-this.radius){ok=false;break}if(!ok)continue;
      if(b&&d<this.split*this.split){put(b,j++,e);late.push(e)}else put(a,k++,e)}
    this.plain=k;for(const e of late)put(a,k++,e);this.every=k;a.count=this.plain;if(b)b.count=j;for(const o of this.o){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
  }
  // Upside down in the street the shape is enough, for all of them.
  under(yes){if(this.o)this.o[this.o.length-1].count=yes?this.every:this.plain}
}
const white=new T.Color(1,1,1);
// The crook that held up New York's light from 1900 on.
export function lamppost(fine=true){
  const M=new Mason(4096);if(!fine){M.use(MAT.iron,0x3c4a44,3);M.turn(0,0,0,[[0,.24],[.55,.17],[1.2,.11],[5.6,.06],[6.35,.05]],7);const a=[];for(let i=0;i<=8;i++){const q=PI*(1.0-1.22*i/8);a.push([.62+.62*cos(q),6.35+.65*sin(q),0])}M.tube(a,.04,4,{world:true});M.turn(1.24,5.74,0,[[0,.21],[.16,.10],[.4,.03]],7);M.use(MAT.lamp,0xffe9c4,0,90);M.turn(1.24,5.38,0,[[0,.001],[.10,.135],[.32,.17],[.36,.16]],8);return M.build()}
  M.use(MAT.iron,0x3c4a44,3);const f=(y,r)=>[y,r];
  M.turn(0,0,0,[f(0,.24),f(.10,.25),f(.16,.20),f(.55,.17),f(.62,.20),f(.70,.17),f(1.15,.115),f(1.25,.14),f(1.32,.105),f(5.4,.062),f(5.5,.09),f(5.58,.062),f(5.9,.055)],14);
  for(let i=0;i<8;i++){const a=i*TAU/8,c=cos(a),s=sin(a);M.tube([[c*.165,.18,s*.165],[c*.155,.54,s*.155]],.018,4,{world:true})}
  // The arm goes up, round and down again, with a scroll of iron in it.
  const arm=[];for(let i=0;i<=22;i++){const t=i/22,a=PI*(1.0-1.22*t);arm.push([.62+.62*cos(a),6.35+.62*sin(a)*1.05,0])}M.tube([[0,5.8,0],[0,6.35,0],...arm.slice(1)],[.055,.05,.045,.042,.04,.038,.036,.034,.032,.03],8,{world:true});
  const roll=(cx,cy,r,from,to,n=16)=>{const p=[];for(let i=0;i<=n;i++){const t=i/n,a=from+(to-from)*t,q=r*(1-.72*t);p.push([cx+q*cos(a),cy+q*sin(a),0])}M.tube(p,.014,5,{world:true})};roll(.44,6.36,.36,PI,PI-7.6);roll(.20,5.98,.18,PI*1.2,PI*1.2+6.4);roll(.86,6.62,.17,PI*.5,PI*.5-6.2);
  M.tube([[1.22,6.22,0],[1.24,6.05,0],[1.24,5.95,0]],.02,6,{world:true});
  M.use(MAT.iron,0x3c4a44,3);M.turn(1.24,5.74,0,[[0,.21],[.02,.225],[.06,.16],[.16,.10],[.24,.05],[.27,.03]],14);
  M.use(MAT.lamp,0xffe9c4,0,90);M.turn(1.24,5.38,0,[[0,.001],[.02,.07],[.10,.135],[.22,.165],[.32,.17],[.36,.16]],16);return M.build();
}
// Two lights, one word each: red or green, and a little iron man on top.
export function signal(){
  const M=new Mason(1024);M.use(MAT.iron,0x4a4326,2);M.turn(0,0,0,[[0,.17],[.12,.17],[.18,.10],[.6,.075],[3.0,.06],[3.05,.09]],10);M.use(MAT.paint,0x5a4f22);M.home(0,3.05,0,1,0);M.box(-.16,0,-.16,.16,.82,.16,'');M.use(MAT.iron,0x4a4326);M.turn(0,3.87,0,[[0,.19],[.05,.14],[.12,.05],[.3,.045],[.34,.001]],10);
  for(const [tx,tz] of [[1,0],[0,1],[-1,0],[0,-1]]){M.home(0,3.05,0,tx,tz);for(const [y,c] of [[.58,0xff2a18],[.24,0x1c6a3a]]){M.use(MAT.lamp,c,0,y>.4?46:4);const k=M.vert(M.at(0,y,.175),M.dir(0,0,1),0,0),f=M.n;for(let i=0;i<=12;i++){const a=i/12*TAU;M.vert(M.at(.10*cos(a),y+.10*sin(a),.17),M.dir(0,0,1),0,0)}for(let i=0;i<12;i++)M.tri(k,f+i,f+i+1);M.use(MAT.iron,0x3a3420);M.tube([[-.11,y+.02,.16],[-.10,y+.11,.30],[0,y+.14,.33],[.10,y+.11,.30],[.11,y+.02,.16]],.012,4)}}return M.build();
}
export function hydrant(){const M=new Mason(1024);M.use(MAT.paint,0x2a2c2e,5);M.turn(0,0,0,[[0,.16],[.05,.16],[.07,.105],[.42,.10],[.45,.135],[.50,.135],[.52,.105],[.62,.10],[.70,.07],[.74,.03],[.80,.028],[.805,.001]],12);for(const [x,z,r] of [[1,0,.05],[-1,0,.05],[0,1,.065]]){M.tube([[x*.09,.36,z*.09],[x*.17,.36,z*.17]],r,8,{world:true,caps:true})}return M.build()}
export function mailbox(){const M=new Mason(1024);M.use(MAT.paint,0x2f4a2c,6);M.home(0,0,0,1,0);for(const u of [-.22,.18])for(const w of [-.2,.16])M.box(u,0,w,u+.04,.32,w+.04,'');M.box(-.26,.32,-.24,.26,1.05,.24,'t');const n=10;for(let i=0;i<n;i++){const a=PI*i/n,b=PI*(i+1)/n;M.face([-.26,1.05+.24*sin(b),-.24*cos(b)*-1*-1],[-.26,1.05+.24*sin(a),-.24*cos(a)],[.26,1.05+.24*sin(a),-.24*cos(a)],[.26,1.05+.24*sin(b),-.24*cos(b)],[0,sin((a+b)/2),-cos((a+b)/2)],[[0,0],[0,.1],[.5,.1],[.5,0]])}for(const u of [-.26,.26]){const k=M.vert(M.at(u,1.05,0),M.dir(Math.sign(u),0,0),0,0),f=M.n;for(let i=0;i<=n;i++){const a=PI*i/n;M.vert(M.at(u,1.05+.24*sin(a),-.24*cos(a)),M.dir(Math.sign(u),0,0),0,0)}for(let i=0;i<n;i++)u>0?M.tri(k,f+i+1,f+i):M.tri(k,f+i,f+i+1)}M.use(MAT.chrome,0x8a8a84);M.box(-.17,.98,.235,.17,1.04,.262,'b');return M.build()}
export function ashcan(){const M=new Mason(1024);M.use(MAT.iron,0x8a8d90,7);M.turn(0,0,0,[[0,.20],[.02,.215],[.25,.225],[.27,.235],[.30,.225],[.60,.24],[.62,.255],[.64,.24]],14);for(let i=0;i<14;i++){const a=i*TAU/14;M.tube([[.222*cos(a),.03,.222*sin(a)],[.242*cos(a),.6,.242*sin(a)]],.008,3,{world:true})}M.turn(0,.64,0,[[0,.262],[.03,.262],[.05,.2],[.08,.05],[.10,.001]],14);M.tube([[-.07,.72,0],[-.05,.78,0],[.05,.78,0],[.07,.72,0]],.01,4,{world:true});return M.build()}
export function tank(){
  // A barrel of rain on four legs. The Village has one on every tall roof.
  const M=new Mason(2048);M.use(MAT.iron,0x3a3c3e,3);for(const x of [-1,1])for(const z of [-1,1]){M.tube([[x*1.15,0,z*1.15],[x*1.0,2.6,z*1.0]],.06,4,{world:true})}for(const [a,b] of [[[-1.1,.2,-1.1],[1.05,2.4,-1.05]],[[1.1,.2,-1.1],[-1.05,2.4,-1.05]],[[-1.1,.2,1.1],[1.05,2.4,1.05]],[[1.1,.2,1.1],[-1.05,2.4,1.05]]])M.tube([a,b],.025,3,{world:true});
  M.home(0,2.6,0,1,0);M.box(-1.25,0,-1.25,1.25,.16,1.25,'');M.use(MAT.wood,0x7a6450,4);M.turn(0,2.76,0,[[0,1.35],[3.1,1.28]],18);M.use(MAT.iron,0x3a3c3e);for(const y of [.25,.8,1.45,2.1,2.8])M.turn(0,2.76+y,0,[[0,1.36-.02*y],[.05,1.375-.02*y],[.1,1.36-.02*y]],18);M.use(MAT.roof,0x9a9a9a,4);M.turn(0,5.86,0,[[0,1.5],[.02,1.48],[1.25,.06],[1.3,.001]],18);return M.build();
}
// A tree without leaves: every branch is the end of another one.
export function tree(seed){
  const M=new Mason(8192),r=dice(seed);M.use(MAT.flat,0x4a4038,seed);
  const grow=(p,d,len,rad,k)=>{
    const n=k>3?3:2,path=[p],w=[rad];let q=p,e=d;for(let i=1;i<=n;i++){e=[e[0]+(r()-.5)*.34,e[1]+(r()-.5)*.2+(k<3?.10:.02),e[2]+(r()-.5)*.34];const l=hypot(...e);e=e.map(v=>v/l);q=[q[0]+e[0]*len/n,q[1]+e[1]*len/n,q[2]+e[2]*len/n];path.push(q);w.push(rad*(1-.42*i/n))}
    M.tube(path,w,k>4?7:k>2?5:3,{world:true,ao:1});if(!k)return;const c=k>4?3:2+(r()<.6);for(let i=0;i<c;i++){const a=r()*TAU,t=.42+.45*r(),s=sin(t),x=abs(e[1])>.9?[1,0,0]:[0,1,0],u=[x[1]*e[2]-x[2]*e[1],x[2]*e[0]-x[0]*e[2],x[0]*e[1]-x[1]*e[0]],l=hypot(...u),A=u.map(v=>v/l),B=[e[1]*A[2]-e[2]*A[1],e[2]*A[0]-e[0]*A[2],e[0]*A[1]-e[1]*A[0]];
      grow(i?path[max(1,n-(r()<.35?1:0))]:q,[0,1,2].map(j=>e[j]*cos(t)+(A[j]*cos(a)+B[j]*sin(a))*s),len*(.66+.18*r()),w[w.length-1]*(i?.72:.86),k-1)}
  };
  grow([0,0,0],[.03,1,.02],2.4,.13,5);return M.build();
}
// ——— Cars of 1936 to 1942 ———
// A body is drawn as a row of ribs: how wide and how high at every point from
// the bumper to the tail.
export function car(kind='sedan',fine=true){
  const M=new Mason(1<<13),taxi=kind==='taxi',truck=kind==='truck',coupe=kind==='coupe';M.use(MAT.paint,0xb5b5b5,1,0,1);
  // Lower body: hood, scuttle, doors, tail. [z, half width, sill, shoulder, roundness]
  const ribs=truck?[[2.35,.42,.42,1.05,.5],[2.25,.52,.40,1.16,.4],[1.6,.58,.40,1.22,.35],[1.15,.66,.40,1.26,.3],[1.05,.86,.38,1.30,.2],[-.05,.88,.38,1.32,.2],[-.10,.95,.55,1.30,.05],[-2.5,.95,.55,1.30,.05]]
    :[[2.42,.30,.50,.86,.7],[2.34,.42,.46,1.02,.6],[2.1,.50,.42,1.10,.5],[1.5,.58,.40,1.15,.45],[.98,.68,.38,1.18,.4],[.80,.76,.36,1.18,.3],[.1,.82,.35,1.18,.25],[-.9,.82,.35,1.17,.25],[-1.5,.78,.36,1.13,.35],[-2.0,.66,.40,1.02,.5],[-2.35,.46,.48,.84,.7],[-2.44,.30,.54,.72,.8]];
  const ring=(w,y0,y1,k,n=fine?16:8)=>{const p=[];for(let i=0;i<=n;i++){const a=PI*(i/n),c=cos(a),s=sin(a),e=2/(1+k*1.2+1);const x=w*Math.sign(c)*abs(c)**(e),y=y0+(y1-y0)*s**(e*.8);p.push([x,y])}return p};
  const loft=(rows)=>{const first=M.n,n=rows[0].p.length;for(let i=0;i<rows.length;i++){const a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)],q=rows[i];for(let j=0;j<n;j++){const l=q.p[max(0,j-1)],r=q.p[min(n-1,j+1)],u=[r[0]-l[0],r[1]-l[1],0],v=[b.p[j][0]-a.p[j][0],b.p[j][1]-a.p[j][1],b.z-a.z],N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],L=hypot(...N)||1;M.vert([q.p[j][0],q.p[j][1],q.z],N.map(t=>t/L),j*.1,q.z,min(1,.35+q.p[j][1]*.7))}}
    for(let i=1;i<rows.length;i++)for(let j=1;j<n;j++){const a=first+(i-1)*n+j-1,b=a+1,c=a+n,d=c+1;M.tri(a,c,d);M.tri(a,d,b)}};
  const smooth=(list,m)=>{if(!fine)return list;const out=[];for(let i=0;i<list.length-1;i++){const [p0,p1,p2,p3]=[list[max(0,i-1)],list[i],list[i+1],list[min(list.length-1,i+2)]];for(let k=0;k<m;k++){const u=k/m;out.push(p1.map((v,j)=>.5*(2*v+(p2[j]-p0[j])*u+(2*p0[j]-5*v+4*p2[j]-p3[j])*u*u+(3*v-p0[j]-3*p2[j]+p3[j])*u**3)))}}out.push(list[list.length-1]);return out};
  loft((truck?ribs:smooth(ribs,3)).map(([z,w,a,b,k])=>({z,p:ring(w,a,b,k)})));
  for(const [z,w,a,b,k,s] of [[...ribs[0],1],[...ribs[ribs.length-1],-1]]){const p=ring(w,a,b,k),c=M.vert([0,(a+b)/2,z],[0,0,s],0,0),f=M.n;for(const q of p)M.vert([q[0],q[1],z],[0,0,s],0,0);for(let i=0;i<p.length-1;i++)s>0?M.tri(c,f+i,f+i+1):M.tri(c,f+i+1,f+i)}
  // Greenhouse: glass all round under a rounded roof.
  if(!truck){
    const top=1.62,g=smooth(coupe?[[.72,.60,1.14],[.42,.60,1.50],[.1,.60,top],[-.5,.58,top],[-1.0,.54,1.50],[-1.7,.42,1.12]]:[[.80,.62,1.14],[.48,.61,1.52],[.15,.61,top+.02],[-.75,.60,top+.02],[-1.25,.56,1.50],[-1.95,.44,1.02]],3);
    loft(g.map(([z,w,y])=>({z,p:ring(w,1.05,max(1.07,y),.18)})));
    M.use(MAT.glass,0x15171a,0);const win=(a,b,s)=>{const [z0,z1]=[a,b],y0=1.17,y1=1.50,x=s*.655,i=M.n;const p=s>0?[[z1,y0],[z0,y0],[z0-.04,y1],[z1+.04,y1]]:[[z0,y0],[z1,y0],[z1+.04,y1],[z0-.04,y1]];M.use(MAT.gloss,0x0b0d10);p.forEach(([z,y])=>M.vert([x-s*(y-y0)*.16,y,z],[s,.16,0],0,0));M.tri(i,i+1,i+2);M.tri(i,i+2,i+3);if(!fine)return;M.use(MAT.chrome,0xa8a8a4);for(let k=0;k<4;k++){const a=p[k],b=p[(k+1)%4];M.tube([[x+s*.004-s*(a[1]-y0)*.16,a[1],a[0]],[x+s*.004-s*(b[1]-y0)*.16,b[1],b[0]]],.009,4,{world:true})}};
    for(const s of [-1,1]){win(.40,-.18,s);win(-.26,coupe?-.72:-.92,s);if(!coupe)win(-1.0,-1.28,s)}
    for(const s of [-1,1]){M.use(MAT.gloss,0x0b0d10);const i=M.n;for(const [x,y,z] of s<0?[[-.02,1.22,.80],[-.50,1.22,.76],[-.44,1.50,.54],[-.02,1.52,.57]]:[[.50,1.22,.76],[.02,1.22,.80],[.02,1.52,.57],[.44,1.50,.54]])M.vert([x,y,z],[0,.55,.83],0,0);M.tri(i,i+2,i+1);M.tri(i,i+3,i+2)}
    M.use(MAT.gloss,0x0b0d10);{const i=M.n,z=coupe?-1.18:-1.38,y=1.22;for(const [x,Y,Z] of [[-.34,y,z-.16],[.34,y,z-.16],[.30,y+.22,z+.10],[-.30,y+.22,z+.10]])M.vert([x,Y,Z],[0,.6,-.8],0,0);M.tri(i,i+2,i+1);M.tri(i,i+3,i+2)}
  }else{M.use(MAT.paint,0xb5b5b5,1,0,1);M.home(0,0,0,1,0);M.box(-.80,1.2,-.05,.80,1.98,.88,'u');M.use(MAT.gloss,0x0b0d10);M.box(-.7,1.42,.80,.7,1.84,.895,'b');for(const s of [-1,1])M.box(s>0?.79:-.815,1.42,.1,s>0?.815:-.79,1.84,.72,'');M.use(MAT.paint,0x8a8270,2);M.box(-.98,.62,-2.7,.98,2.25,-.12,'u');M.use(MAT.wood,0x4a3a2c,2);M.box(-1.0,.55,-2.72,1.0,.64,-.1,'')}
  // Mudguards swell over every wheel; the running board joins them.
  const guard=(cx,cz,r,w,a0,a1)=>{M.use(MAT.paint,taxi?0x1a1a1c:0xb5b5b5,1,0,taxi?0:1);const rows=[];const n=fine?14:6;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,c=cos(a),s=sin(a),p=[];for(let j=0;j<=8;j++){const t=PI*j/8,x=cx+Math.sign(cx)*w*.5*(-cos(t)),q=r+.10*sin(t)-.02;p.push([x,.34+q*s,cz+q*c])}rows.push(p)}
    const f=M.n;rows.forEach((p,i)=>p.forEach((q,j)=>{const a=rows[max(0,i-1)][j],b=rows[min(n,i+1)][j],l=p[max(0,j-1)],r=p[min(8,j+1)],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[r[0]-l[0],r[1]-l[1],r[2]-l[2]];let N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const o=[q[0]-cx,q[1]-.34,q[2]-cz],s=N[0]*o[0]+N[1]*o[1]+N[2]*o[2]<0?-1:1,L=hypot(...N)||1;M.vert(q,N.map(k=>k*s/L),0,0)}));
    for(let i=1;i<=n;i++)for(let j=1;j<=8;j++){const a=f+(i-1)*9+j-1,b=a+1,c=a+9,d=c+1;if(cx>0){M.tri(a,b,d);M.tri(a,d,c)}else{M.tri(a,d,b);M.tri(a,c,d)}}};
  const fz=1.52,bz=-1.50;for(const s of [-1,1]){guard(s*.72,fz,.40,.36,-.15,PI+.35);guard(s*.74,bz,.40,.34,-.35,PI+.15);M.use(MAT.gloss,0x141414);M.home(0,0,0,1,0);const x0=s>0?.62:-.90,x1=s>0?.90:-.62;M.box(x0,.30,-1.12,x1,.35,1.05,'');
    for(const z of [fz,bz]){M.use(MAT.gloss,0x0c0c0d);const c=[s*.74,.34,z],t=[];const w=fine?20:9;for(let i=0;i<=w;i++){const a=i/w*TAU;t.push([c[0],c[1]+.265*sin(a),c[2]+.265*cos(a)])}M.tube(t,.088,fine?8:4,{world:true});if(!fine)continue;M.use(MAT.chrome,0xb0b0aa);M.tube([[c[0]+s*.03,c[1],c[2]],[c[0]+s*.075,c[1],c[2]],[c[0]+s*.095,c[1],c[2]]],[.19,.15,.03],14,{world:true,caps:true})}
    // Lamps like eyes, on the shoulders of the hood.
    M.use(MAT.paint,taxi?0x1a1a1c:0xb5b5b5,1,0,taxi?0:1);M.tube([[s*.52,.86,1.78],[s*.52,.87,2.02],[s*.52,.87,2.16]],[.03,.10,.125],10,{world:true});M.use(MAT.chrome,0xc0c0ba);M.tube([[s*.52,.87,2.15],[s*.52,.87,2.18]],[.13,.12],12,{world:true});M.use(MAT.lamp,0xffe6b8,0,1);M.tube([[s*.52,.87,2.175],[s*.52,.87,2.20]],[.112,.02],12,{world:true,caps:true});
    M.use(MAT.lamp,0xff2010,0,5);M.tube([[s*.50,.78,-2.24],[s*.50,.78,-2.36]],[.045,.03],8,{world:true,caps:true})}
  M.use(MAT.chrome,0xb8b8b2);M.home(0,0,0,1,0);if(!fine)M.box(-.30,.52,2.34,.30,.92,2.455,'b');else for(let i=0;i<9;i++)M.box(-.30,.52+i*.045,2.34-.0*i,.30,.54+i*.045,2.455-abs(i-4)*.006,'b');M.tube([[0,.95,2.42],[0,1.12,2.2],[0,1.2,1.0]],[.014,.014,.008],5,{world:true});
  for(const [z,s] of [[2.62,1],[-2.60,-1]]){const p=[];for(let i=0;i<=10;i++){const t=i/10*2-1;p.push([t*.84,.46,z-s*.14*t*t])}M.tube(p,.05,fine?6:4,{world:true});if(fine)for(const x of [-.34,.34])M.tube([[x,.34,z+s*.03],[x,.46,z+s*.06],[x,.58,z+s*.03]],.03,5,{world:true});M.use(MAT.iron,0x2a2c2e);for(const x of [-.4,.4])M.tube([[x,.44,z-s*.05],[x,.42,z-s*.4]],.03,4,{world:true});M.use(MAT.chrome,0xb8b8b2)}
  if(fine)for(const s of [-1,1]){M.tube([[s*.835,1.0,.02],[s*.86,1.0,-.10]],.012,5,{world:true});M.tube([[s*.835,1.0,-.95],[s*.86,1.0,-.83]],.012,5,{world:true})}
  if(taxi){M.use(MAT.paint,0x1a1a1c);M.home(0,0,0,1,0);M.box(-.62,1.64,-.38,.62,1.68,-.02,'u');M.use(MAT.lamp,0xffc64a,0,46);M.box(-.24,1.68,-.30,.24,1.84,-.10,'u')}
  // The black underneath, so that nobody sees the street through it.
  M.use(MAT.flat,0x050505);M.home(0,0,0,1,0);M.box(-.6,.24,-2.1,.6,.42,2.1,'');
  return M.build();
}
