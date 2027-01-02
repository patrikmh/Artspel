import * as T from 'three';
import {Paste,wander,dice,sparing} from '../pastose.js';
// Brush strokes that walk over a living shape. A touch begins somewhere on the
// cloth, goes the way the cloth falls, over the edges from one corner to the
// next, and remembers whose bones it lies on, so it goes with the arm.
const {sin,cos,min,max,abs,floor,hypot,PI,sqrt}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
const hsl={h:0,s:0,l:0},ink=new T.Color(0x0c1433);
const linear=new Float32Array(256);for(let i=0;i<256;i++){const c=i/255;linear[i]=c<=.04045?c/12.92:((c+.055)/1.055)**2.4}
export const toLinear=v=>linear[v];

// A surface one can walk on: triangles, who lies next to whom, and how large.
export class Ground{
  constructor(body,index){
    const {P}=body,n=index.length/3,seat=new Map(),weld=new Int32Array(P.length/3).fill(-1);this.b=body;this.i=index;
    for(let q=0;q<index.length;q++){const v=index[q];if(weld[v]>=0)continue;const k=Math.round(P[v*3]*2e4)*73856093^Math.round(P[v*3+1]*2e4)*19349663^Math.round(P[v*3+2]*2e4)*83492791;let w=seat.get(k);if(w===undefined)seat.set(k,w=seat.size);weld[v]=w}
    const edge=new Map(),next=this.next=new Int32Array(n*3).fill(-1),area=this.area=new Float32Array(n);let sum=0;
    for(let t=0;t<n;t++){
      const a=index[t*3]*3,b=index[t*3+1]*3,c=index[t*3+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
      area[t]=sum+=.5*hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);
      for(let e=0;e<3;e++){const p=weld[index[t*3+e]],q=weld[index[t*3+(e+1)%3]],k=p<q?p*65536+q:q*65536+p,o=edge.get(k);if(o===undefined)edge.set(k,t*3+e);else if(next[o]<0){next[o]=t;next[t*3+e]=o/3|0}}
    }
    this.size=sum;
  }
  pick(r){const a=this.area,x=r()*this.size;let lo=0,hi=a.length-1;while(lo<hi){const m=lo+hi>>1;if(a[m]<x)lo=m+1;else hi=m}return lo}
  // Everything known at a place inside a triangle.
  at(t,u,v,out){
    const {P,N,D,C}=this.b,I=this.i,a=I[t*3],b=I[t*3+1],c=I[t*3+2],w=1-u-v;
    for(let k=0;k<3;k++){out.p[k]=P[a*3+k]*w+P[b*3+k]*u+P[c*3+k]*v;out.n[k]=N[a*3+k]*w+N[b*3+k]*u+N[c*3+k]*v;out.d[k]=D[a*3+k]*w+D[b*3+k]*u+D[c*3+k]*v;out.c[k]=linear[C[a*4+k]]*w+linear[C[b*4+k]]*u+linear[C[c*4+k]]*v}
    out.ao=(C[a*4+3]*w+C[b*4+3]*u+C[c*4+3]*v)/255;const l=hypot(...out.n)||1;out.n[0]/=l;out.n[1]/=l;out.n[2]/=l;return out;
  }
  // From here, this way, this far. Calls back at every step, and stops at a hem
  // or where another colour begins.
  walk(t,p,d,far,steps,tone,see){
    const {P}=this.b,I=this.i;let x=p[0],y=p[1],z=p[2],dx=d[0],dy=d[1],dz=d[2],left=far/steps,done=0,from=-1;
    for(let guard=0;guard<48;guard++){
      const a=I[t*3]*3,b=I[t*3+1]*3,c=I[t*3+2]*3,e1x=P[b]-P[a],e1y=P[b+1]-P[a+1],e1z=P[b+2]-P[a+2],e2x=P[c]-P[a],e2y=P[c+1]-P[a+1],e2z=P[c+2]-P[a+2];
      const d11=e1x*e1x+e1y*e1y+e1z*e1z,d12=e1x*e2x+e1y*e2y+e1z*e2z,d22=e2x*e2x+e2y*e2y+e2z*e2z,det=d11*d22-d12*d12;if(det<1e-16)return done;
      const inside=(vx,vy,vz)=>{const q1=vx*e1x+vy*e1y+vz*e1z,q2=vx*e2x+vy*e2y+vz*e2z;return [(d22*q1-d12*q2)/det,(d11*q2-d12*q1)/det]};
      // The way on, flat against this triangle.
      let nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x;const nl=hypot(nx,ny,nz);nx/=nl;ny/=nl;nz/=nl;const o=dx*nx+dy*ny+dz*nz;let gx=dx-nx*o,gy=dy-ny*o,gz=dz-nz*o;const gl=hypot(gx,gy,gz);if(gl<.05)return done;gx/=gl;gy/=gl;gz/=gl;
      let [u,v]=inside(x-P[a],y-P[a+1],z-P[a+2]);const [du,dv]=inside(gx,gy,gz);
      let reach=1e9,out=-1;const w=1-u-v,dw=-du-dv;
      if(dv<-1e-9&&from!==0){const s=-v/dv;if(s<reach){reach=s;out=0}}if(dw<-1e-9&&from!==1){const s=-w/dw;if(s<reach){reach=s;out=1}}if(du<-1e-9&&from!==2){const s=-u/du;if(s<reach){reach=s;out=2}}
      reach=max(0,reach);
      while(left<=reach){x+=gx*left;y+=gy*left;z+=gz*left;u+=du*left;v+=dv*left;reach-=left;left=far/steps;done++;const go=see(t,sat(u),sat(v),gx,gy,gz);if(done>=steps||go===false)return done;}
      if(out<0)return done;
      x+=gx*reach;y+=gy*reach;z+=gz*reach;left-=reach;const n=this.next[t*3+out];if(n<0)return done;
      // Not over a seam into another colour.
      if(tone){const {C}=this.b,i=I[n*3]*4,j=I[n*3+1]*4,k=I[n*3+2]*4;let far_=0;for(let q=0;q<3;q++)far_=max(far_,abs((linear[C[i+q]]+linear[C[j+q]]+linear[C[k+q]])/3-tone[q]));if(far_>.11)return done}
      from=-1;for(let e=0;e<3;e++)if(this.next[n*3+e]===t)from=e;t=n;dx=gx;dy=gy;dz=gz;
    }
    return done;
  }
}
// The four bones that matter most where a touch lies.
const ids=new Int32Array(12),ws=new Float32Array(12);
function bones(body,index,t,u,v,J,W){
  const a=index[t*3],b=index[t*3+1],c=index[t*3+2],w=1-u-v;let n=0;
  for(const [k,m] of [[a,w],[b,u],[c,v]])for(let q=0;q<4;q++){const g=body.W[k*4+q]*m;if(g<.5)continue;const j=body.J[k*4+q];let i=0;while(i<n&&ids[i]!==j)i++;if(i===n){ids[n]=j;ws[n++]=0}ws[i]+=g}
  let sum=0;const o=J.length;for(let q=0;q<4;q++){let best=-1;for(let i=0;i<n;i++)if(ws[i]>0&&(best<0||ws[i]>ws[best]))best=i;if(best<0){J.push(0);W.push(0);continue}J.push(ids[best]);W.push(ws[best]);sum+=ws[best];ws[best]=0}
  for(let q=0;q<4;q++)W[o+q]/=sum||1;
}
export class Coat extends Paste{
  constructor(seed){super(seed);this.J=[];this.W=[];this.live=[]}
  bone(j,w,times){for(let i=0;i<times;i++)for(let q=0;q<4;q++){this.J.push(j[q]);this.W.push(w[q])}}
  // Cover a surface. size: of the brush. kinds: cloth, skin or whatever has an edge.
  cover(...a){for(const _ of this.covering(...a));return this}
  // The same a little at a time, so that nobody has to wait for it.
  *covering(body,index,{w=.021,len=.105,dense=1,lights=.19,lines=.09,much=1,lift=.0014,wild=.34,steps=3,scale=1,accents=null,share=0}={}){
    if(index.length<3)return;if(sparing()){dense*=.62;w*=1.26}let since=performance.now();
    const g=new Ground(body,index),r=this.r,c=new T.Color(),here={p:[0,0,0],n:[0,0,0],d:[0,0,0],c:[0,0,0],ao:1},q={p:[0,0,0],n:[0,0,0],d:[0,0,0],c:[0,0,0],ao:1};w*=scale;len*=scale;
    // What a blue coat catches from the lamps and the sky.
    const caught=accents?.map(a=>new T.Color(a));
    const count=floor(g.size/(w*len)*4.6*dense);
    for(let s=0;s<count;s++){
      if(!(s&63)&&performance.now()-since>9){yield;since=performance.now()}
      const t=g.pick(r);let u=r(),v=r();if(u+v>1){u=1-u;v=1-v}g.at(t,u,v,here);const dl=hypot(...here.d);if(dl<.2)continue;
      const a=r(),kind=a<lines?-1:a<lines+lights?1:0,L=len*(.55+.75*r())*(kind<0?1.3:kind?.75:1),turn=(r()-.5)*wild*2+.16*sin(here.p[1]*23+here.p[0]*17),cs=cos(turn),sn=sin(turn),n=here.n,d=here.d.map(k=>k/dl),x=[n[1]*d[2]-n[2]*d[1],n[2]*d[0]-n[0]*d[2],n[0]*d[1]-n[1]*d[0]],way=d.map((k,i)=>k*cs+x[i]*sn);
      const path=[],norm=[],bt=[],tone=[here.c[0],here.c[1],here.c[2]],high=lift*(1+1.5*r())*scale+(kind>0?.0018:kind<0?.0008:0)*scale;
      const see=(k,a,b)=>{g.at(k,a,b,q);path.push([q.p[0]+q.n[0]*high,q.p[1]+q.n[1]*high,q.p[2]+q.n[2]*high]);norm.push([...q.n]);bt.push([k,a,b]);return q.n[0]*n[0]+q.n[1]*n[1]+q.n[2]*n[2]>.1};
      g.walk(t,here.p,way.map(k=>-k),L*.5,steps-1,tone,see);path.reverse();norm.reverse();bt.reverse();see(t,u,v);g.walk(t,here.p,way,L*.5,steps-1,tone,see);
      if(path.length<2)continue;const real=hypot(path[0][0]-path[path.length-1][0],path[0][1]-path[path.length-1][1],path[0][2]-path[path.length-1][2]);if(real<w*.7)continue;
      c.setRGB(tone[0],tone[1],tone[2]);wander(c,r,much,c);if(caught&&tone[2]>tone[0]*1.5&&r()<share)c.lerp(caught[floor(r()*caught.length)],.45+.4*r());const shade=mix(.50,1,here.ao**1.1);c.multiplyScalar(shade);if(kind<0)c.lerp(ink,.70);else if(kind>0){c.getHSL(hsl);c.setHSL(hsl.h,hsl.s*.92,min(.94,hsl.l*1.42+.05))}
      this.touch(path,norm,w*.5*(kind<0?.44:kind?.55:.80+.45*r())*min(1,.35+real/(w*1.6)),c,{temper:kind*(kind<0?.7:1)});
      for(const [k,a,b] of bt){const o=this.J.length;bones(body,index,k,a,b,this.J,this.W);for(let z=0;z<4;z++){this.J.push(this.J[o+z]);this.W.push(this.W[o+z])}}
    }
  }
  // He draws round what he loves. Hems, lapels and pockets get a broken line of
  // Prussian blue, wherever the cloth ends or folds sharply.
  outline(body,index,{half=.0034,least=.045,bend=.42,hue=0x14224e,much=.72,scale=1}={}){
    const g=new Ground(body,index),{P,C}=body,n=index.length/3,N=new Float32Array(n*3),ends=new Map(),key=(x,y,z)=>Math.round(x*2e4)*73856093^Math.round(y*2e4)*19349663^Math.round(z*2e4)*83492791,r=this.r,dark=new T.Color(hue),c=new T.Color();
    for(let t=0;t<n;t++){const a=index[t*3]*3,b=index[t*3+1]*3,q=index[t*3+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[q]-P[a],vy=P[q+1]-P[a+1],vz=P[q+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=hypot(x,y,z)||1;N[t*3]=x/l;N[t*3+1]=y/l;N[t*3+2]=z/l}
    const put=(k,e)=>{const l=ends.get(k);l?l.push(e):ends.set(k,[e])},edges=[];
    for(let t=0;t<n;t++)for(let e=0;e<3;e++){const o=g.next[t*3+e];let sharp=o<0;if(o>=0&&o>t)sharp=N[t*3]*N[o*3]+N[t*3+1]*N[o*3+1]+N[t*3+2]*N[o*3+2]<bend;if(!sharp)continue;const a=index[t*3+e],b=index[t*3+(e+1)%3];if(abs(body.D[a*3])+abs(body.D[a*3+1])+abs(body.D[a*3+2])<.2)continue;const ka=key(P[a*3],P[a*3+1],P[a*3+2]),kb=key(P[b*3],P[b*3+1],P[b*3+2]);if(ka===kb)continue;const E={a,b,ka,kb,used:false};edges.push(E);put(ka,E);put(kb,E)}
    for(const E of edges){
      if(E.used)continue;E.used=true;const chain=[E.a,E.b],follow=(k,add)=>{for(let i=0;i<400;i++){const e=(ends.get(k)||[]).find(q=>!q.used);if(!e)return;e.used=true;const far=e.ka===k;add(far?e.b:e.a);k=far?e.kb:e.ka}};follow(E.kb,v=>chain.push(v));follow(E.ka,v=>chain.unshift(v));
      const run=[0];for(let i=1;i<chain.length;i++){const a=chain[i-1]*3,b=chain[i]*3;run.push(run[i-1]+hypot(P[a]-P[b],P[a+1]-P[b+1],P[a+2]-P[b+2]))}const total=run[run.length-1];if(total<least)continue;
      const spot=s=>{let i=1;while(i<chain.length-1&&run[i]<s)i++;const f=sat((s-run[i-1])/(run[i]-run[i-1]||1)),a=chain[i-1],b=chain[i];return [a,b,f]};
      for(let s=-.02*r();s<total;){const L=(.05+.07*r())*scale,path=[],norm=[],who=[];for(let k=0;k<4;k++){const [a,b,f]=spot(min(total,max(0,s+L*k/3))),nn=[0,1,2].map(q=>mix(body.N[a*3+q],body.N[b*3+q],f)),l=hypot(...nn)||1;path.push([0,1,2].map(q=>mix(P[a*3+q],P[b*3+q],f)+nn[q]/l*.0042*scale));norm.push(nn.map(v=>v/l));who.push(f<.5?a:b)}
        if(hypot(path[0][0]-path[3][0],path[0][1]-path[3][1],path[0][2]-path[3][2])>L*.25){const v=who[1]*4;c.setRGB(linear[C[v]],linear[C[v+1]],linear[C[v+2]],T.LinearSRGBColorSpace).lerp(dark,much);this.touch(path,norm,half*scale*(.7+.7*r()),c);for(const q of who)this.bone([0,1,2,3].map(i=>body.J[q*4+i]),[0,1,2,3].map(i=>body.W[q*4+i]/255),2)}
        s+=L*(.80+.30*r())}
    }
    return this;
  }
  // Hair was combed beforehand: five points to a strand.
  comb(h,{scale=1,keep=1}={}){
    const n=h.n,c=new T.Color(),r=this.r;if(!n)return this;const wide=keep<1?min(1.5,1/keep**.6):1;
    for(let i=0;i<n;i++){
      const drawn=h.T[i]>120;if(!drawn&&r()>keep)continue;const path=[],norm=[],o=i*5;for(let k=0;k<5;k++){const q=(o+k)*3;path.push([h.P[q],h.P[q+1],h.P[q+2]]);norm.push([h.N[q]/127,h.N[q+1]/127,h.N[q+2]/127])}
      c.setRGB(linear[h.C[i*4]],linear[h.C[i*4+1]],linear[h.C[i*4+2]]);const first=this.size;this.touch(path,norm,h.C[i*4+3]/255*.02*scale*(drawn?1:wide),c,{temper:drawn?0:h.T[i]/100,swell:drawn?.30:.45});
      for(let k=0;k<5;k++){const q=(o+k)*4;this.bone([h.J[q],h.J[q+1],h.J[q+2],h.J[q+3]],[h.W[q]/255,h.W[q+1]/255,h.W[q+2]/255,h.W[q+3]/255],2);const g=(o+k)*3;if(h.G[g]+h.G[g+1]+h.G[g+2])this.live.push([first+k*2,h.R[g],h.R[g+1],h.R[g+2],h.G[g]/255,h.G[g+1]/255,h.G[g+2]/255])}
    }
    return this;
  }
  finish(){
    const g=this.geometry(),n=this.J.length/4,J=new Uint8Array(n*4),W=new Uint8Array(n*4);for(let i=0;i<n*4;i++){J[i]=this.J[i];W[i]=Math.round(255*this.W[i])}
    g.setAttribute('skinIndex',new T.BufferAttribute(J,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4,true));return g;
  }
}
