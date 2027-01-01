import {Mason,dice} from './mason.js';
import {MAT} from './stuff.js';
import {KERB,spot} from './houses.js';
import {blocks,edges,nodes,onRoad,open} from './plan.js';
import {signs} from './signs.js';
import {leaf} from './props.js';
// The small things: names on the corners, leaves in the gutters, crates by
// the cellar doors, numbers over the doors, advertisements for things that
// are no longer sold. Sorted by neighbourhood, so that only what is near is drawn.
const {max,min,abs,hypot,sin,cos,PI,round,floor,atan2}=Math,TAU=2*PI;
const short=n=>'st:'+n.toUpperCase().replace('7TH AVENUE SOUTH','7 AVE SOUTH').replace('7TH AVENUE','7 AVE SOUTH').replace('6TH AVENUE','6 AVE').replace('GREENWICH AVENUE','GREENWICH AVE').replace(/^WEST (\d+)(ST|ND|RD|TH) /,'W $1 ').replace(' STREET',' ST').replace(' PLACE',' PL');
export function dress({houses,herds,obstacles,paved}){
  const parts=new Map(),part=(x,z)=>{const k=round(x/70)+','+round(z/70);if(!parts.has(k))parts.set(k,new Mason(1<<12));return parts.get(k)},r=dice(1944);
  const clear=(x,z,q)=>!obstacles.some(o=>hypot(o[0]-x,o[1]-z)<(o.length===3?o[2]:max(o[2],o[5]*.8))+q);
  // ——— Names on the corners ———
  const done=[];for(const b of blocks)for(let i=0;i<b.kerb.length;i++){
    const s=b.sides[i],q=b.sides[(i+1)%b.sides.length];if(!s.edge||!q.edge||s.edge.name===q.edge.name)continue;const k=b.kerb[i],c=b.pts[i],l=hypot(c[0]-k[0],c[1]-k[1])||1;let p=null;for(const d of [.75,1.1,1.6]){const t=[k[0]+(c[0]-k[0])/l*d,k[1]+(c[1]-k[1])/l*d];if(paved(t[0],t[1],.14)&&clear(t[0],t[1],.35)){p=t;break}}if(!p||done.some(o=>hypot(o[0]-p[0],o[1]-p[1])<9))continue;done.push(p);obstacles.push([p[0],p[1],.09]);
    const M=part(...p);M.use(MAT.enamel,0x23302a,4);M.turn(p[0],KERB,p[1],[[0,.085],[.05,.09],[.09,.05],[2.72,.034],[2.76,.05],[2.80,.05],[2.83,.034],[3.36,.030],[3.38,.045],[3.42,.034],[3.45,.001]],9);
    [[s.edge,2.86],[q.edge,3.12]].forEach(([e,y])=>{const w=signs.word(short(e.name));if(!w)return;const t=[(e.b[0]-e.a[0])/e.len,(e.b[1]-e.a[1])/e.len],W=.98,H=W/w.ratio;for(const g of [1,-1]){M.home(p[0],KERB,p[1],t[0]*g,t[1]*g);M.use(MAT.sign,0xc4c4c4,3);M.sheet(-W/2,y,W/2,y+H,.040,w.uv)}M.home(p[0],KERB,p[1],t[0],t[1]);M.use(MAT.enamel,0x10244a,2);M.box(-W/2-.012,y-.012,-.038,W/2+.012,y+H+.012,.038,'');M.box(-.16,y+H,-.030,.16,y+H+.05,.030,'u')});
  }
  // ——— Leaves, and paper that has been read ———
  const lie=(x,z,k)=>{const M=part(x,z),y=(onRoad(x,z)?0:KERB)+.008+.006*r();M.home();
    if(k==='leaf'){M.use(MAT.leaf,[0x4a2c14,0x5e3c1a,0x34200f,0x6e4c20,0x2a1a0c][floor(r()*5)]);leaf(M,x,y,z,r()*TAU,.045+.045*r(),.45*r())}
    else if(k==='paper'){const s=signs.word(r()<.6?'paper':['poster1','poster2','poster3'][floor(r()*3)]);if(!s)return;const a=r()*TAU,c=cos(a),d=sin(a),w=.15+.05*r(),h=w*1.33,p=(u,v,o)=>[x+c*u-d*v,y+o,z+d*u+c*v],u=s.uv;M.use(MAT.sign,0x787470,floor(r()*255));const q=M.n,L=.012+.03*r();for(let j=0;j<=3;j++)for(let i=0;i<=2;i++){const U=i/2,V=j/3;M.vert(p((U-.5)*2*w,-(V-.5)*2*h*.75,L*abs(sin(U*5+V*4))),[.15*sin(U*7),1,.15*cos(V*6)],u[0]+(u[2]-u[0])*U,u[1]+(u[3]-u[1])*V)}for(let j=0;j<3;j++)for(let i=0;i<2;i++){const f=q+j*3+i;M.tri(f,f+1,f+4);M.tri(f,f+4,f+3)}}
    else{M.use(MAT.cloth,[0x9a1c14,0xc89a18,0x1d3a8a,0xc8c0b0][floor(r()*4)],3);const a=r()*TAU,l=.18+.3*r();let px=x,pz=z,t=a;for(let i=0;i<5;i++){t+=(r()-.5)*1.2;const qx=px+cos(t)*l/5,qz=pz+sin(t)*l/5,nx=-sin(t)*.012,nz=cos(t)*.012,o=.004+.014*sin(i*1.9)**2;M.face([px+nx,y+o,pz+nz],[qx+nx,y+.004,qz+nz],[qx-nx,y+.004,qz-nz],[px-nx,y+o,pz-nz],[0,1,0],[[0,0],[.1,0],[.1,.02],[0,.02]]);px=qx;pz=qz}}};
  for(let i=0;i<4;i++)for(const e of herds['tree'+i].all)for(let k=0;k<13;k++){const a=r()*TAU,d=.7+2.6*r()**1.4,x=e.x+cos(a)*d,z=e.z+sin(a)*d;if(open(x,z)>.1)lie(x,z,'leaf')}
  for(const b of blocks)for(const s of b.kerbSides){if(!s.edge)continue;const l=hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]);if(l<6)continue;const t=[(s.b[0]-s.a[0])/l,(s.b[1]-s.a[1])/l],n=[-t[1],t[0]];for(let u=1+r()*3;u<l-1;u+=.7+2.6*r()){const w=.05+.40*r()**2,x=s.a[0]+t[0]*u+n[0]*w,z=s.a[1]+t[1]*u+n[1]*w,k=r();lie(x,z,k<.80?'leaf':k<.92?'streamer':'paper')}for(let u=2+r()*9;u<l-2;u+=6+14*r()){const w=-.4-2.2*r(),x=s.a[0]+t[0]*u+n[0]*w,z=s.a[1]+t[1]*u+n[1]*w;if(open(x,z)>.2)lie(x,z,r()<.45?'streamer':r()<.6?'paper':'leaf')}}
  // ——— By the walls ———
  const crate=(M,u,w,W,H,D,c,y=0)=>{M.use(MAT.wood,c,4);for(let k=0;k<3;k++){const a=y+k*H/3+.008,b=y+(k+1)*H/3-.010;M.box(u,a,w+D-.014,u+W,b,w+D,'');M.box(u,a,w,u+W,b,w+.014,'');M.box(u,a,w,u+.014,b,w+D,'');M.box(u+W-.014,a,w,u+W,b,w+D,'')}for(const [a,b] of [[u+.014,w+.014],[u+W-.044,w+.014],[u+.014,w+D-.044],[u+W-.044,w+D-.044]])M.box(a,y,b,a+.03,y+H,b+.03,'');M.use(MAT.flat,0x0c0906);M.box(u+.015,y+.01,w+.015,u+W-.015,y+H*.35,w+D-.015,'')};
  for(const h of houses){if(h.kind==='gas'||h.kind==='theatre'||h.id)continue;const q=dice(h.seed*41+3),M=part(h.x,h.z),home=()=>M.home(h.x,KERB,h.z,h.t[0],h.t[1]),free=(u,w,k)=>{const p=spot(h,u,w);return clear(p[0],p[1],k)&&open(p[0],p[1])>.02},hold=(u,w,k)=>{const p=spot(h,u,w);obstacles.push([p[0],p[1],k])};home();
    if(h.shop>=0&&q()<.42){const u=q()<.5?.25:h.w-1.25;if(free(u+.4,.4,.45)){const n=1+floor(q()*3),c=[0x9a7a50,0x8a6640,0x7a5c3a][floor(q()*3)];crate(M,u,.10,.62,.34,.42,c);if(n>1)crate(M,u+.06,.13,.58,.34,.40,0x8a6640,.35);if(n>2)crate(M,u+.66,.12,.50,.30,.40,c);hold(u+.45,.36,.45);
      if(h.shop===0&&n<3){M.use(MAT.gloss,0xb02014);for(let i=0;i<14;i++){const p=M.at(u+.08+.11*(i%5),.34*(n>1?2:1)+.0,.18+.11*floor(i/5));M.use(MAT.gloss,[0xa81c12,0xc8641a,0xb83018][i%3]);M.turn(p[0],p[1],p[2],[[0,.02],[.02,.045],[.05,.048],[.08,.03],[.086,.004]],8)}}}}
    if(h.kind==='row'&&q()<.6&&h.w>5){// Milk for the morning, or last week's bottles.
      const u=(h.door||h.w/2)+(q()<.5?-1:1)*.42,n=1+floor(q()*3);for(let i=0;i<n;i++){const p=M.at(u+i*.11,h.ground,-.10+.03*(i%2));M.use(MAT.gloss,0xc8c4b8);M.turn(p[0],p[1],p[2],[[0,.042],[.01,.045],[.13,.045],[.18,.026],[.215,.022],[.225,.026],[.235,.001]],10)}}
    if(q()<.30){const n=signs.word('no'+floor(q()*6));if(n&&h.kind==='row'&&h.door){M.use(MAT.sign,0xc0c0c0,3);M.sheet(h.door-.12,h.ground+2.42,h.door+.12,h.ground+2.42+.24/n.ratio,-.262,n.uv)}}
    // Pots with something evergreen beside the better doors.
    if(h.kind==='row'&&q()<.22&&h.door){for(const s of [-1,1]){const u=h.door+s*.98;if(!free(u,.5+h.ground*1.3,.3))continue;}}
  }
  return [...parts.values()].filter(M=>M.n).flatMap(M=>M.chunks(32));
}
