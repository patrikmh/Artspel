import * as T from 'three';
import {MAT} from './stuff.js';
// Lays brick. Collects corners for the one material of the city: a place, a
// direction, metres along the wall, a tint with the dirt of the corner in it,
// and four small numbers that say what it is.
const {sin,cos,max,min,abs,hypot,PI}=Math,TAU=2*PI;
export const rgb=h=>[h>>16&255,h>>8&255,h&255];
export const dice=seed=>{let s=seed*2654435761>>>0||1;return ()=>((s=Math.imul(s^s>>>15,1|s),s=s+Math.imul(s^s>>>7,61|s)^s,((s^s>>>14)>>>0)/4294967296))};
const NEUTRAL=[181,181,181];
export class Mason{
  constructor(size=4096){this.n=0;this.m=0;this.cap=size;this.P=new Float32Array(size*3);this.N=new Int8Array(size*4);this.U=new Float32Array(size*2);this.C=new Uint8Array(size*4);this.K=new Uint8Array(size*4);this.I=[];
    this.home();this.mat=0;this.seed=0;this.tint=NEUTRAL;this.ao=1;this.extra=[0,0]}
  room(k){if(this.n+k<=this.cap)return;const c=this.cap=max(this.cap*2,this.n+k);for(const [f,w] of [['P',3],['N',4],['U',2],['C',4],['K',4]]){const a=new this[f].constructor(c*w);a.set(this[f]);this[f]=a}}
  // A place to work from: origin, the direction to the right, and outwards.
  home(ox=0,oy=0,oz=0,tx=1,tz=0){this.o=[ox,oy,oz];this.t=[tx,tz];this.w=[-tz,tx];return this}
  use(mat,tint,seed,a,b){this.mat=typeof mat==='string'?MAT[mat]:mat;if(tint!==undefined)this.tint=typeof tint==='number'?rgb(tint):tint||NEUTRAL;if(seed!==undefined)this.seed=seed&255;this.extra=[a||0,b||0];return this}
  // u to the right, y up, w out of the wall.
  at(u,y,w){const {o,t,w:n}=this;return [o[0]+t[0]*u+n[0]*w,o[1]+y,o[2]+t[1]*u+n[1]*w]}
  dir(u,y,w){const {t,w:n}=this;return [t[0]*u+n[0]*w,y,t[1]*u+n[1]*w]}
  vert(p,n,u,v,ao=this.ao,tint=this.tint){
    this.room(1);const i=this.n++,a=i*3,b=i*4;this.P[a]=p[0];this.P[a+1]=p[1];this.P[a+2]=p[2];const l=127/(hypot(n[0],n[1],n[2])||1);
    this.N[b]=n[0]*l;this.N[b+1]=n[1]*l;this.N[b+2]=n[2]*l;this.U[i*2]=u;this.U[i*2+1]=v;this.C[b]=tint[0];this.C[b+1]=tint[1];this.C[b+2]=tint[2];this.C[b+3]=max(0,min(255,ao*255));
    this.K[b]=this.mat;this.K[b+1]=this.seed;this.K[b+2]=this.extra[0];this.K[b+3]=this.extra[1];return i;
  }
  tri(a,b,c){this.I.push(a,b,c)}
  // Four corners given anticlockwise as one looks at them, in wall terms.
  face(a,b,c,d,n,uv,ao){
    const w=this.dir(...n),i=this.n,q=[a,b,c,d];
    for(let k=0;k<4;k++)this.vert(this.at(...q[k]),w,uv[k][0],uv[k][1],ao?ao[k]:this.ao);
    this.I.push(i,i+1,i+2,i,i+2,i+3);return this;
  }
  // A piece of wall. uv are the metres themselves, so that courses run on.
  wall(u0,y0,u1,y1,w=0,ao=1,aoTop=ao){return u1-u0<.001||y1-y0<.001?this:this.face([u0,y0,w],[u1,y0,w],[u1,y1,w],[u0,y1,w],[0,0,1],[[u0,y0],[u1,y0],[u1,y1],[u0,y1]],[ao,ao,aoTop,aoTop])}
  // The same with a picture stretched over it.
  sheet(u0,y0,u1,y1,w,[a,b,c,d]){return this.face([u0,y0,w],[u1,y0,w],[u1,y1,w],[u0,y1,w],[0,0,1],[[a,b],[c,b],[c,d],[a,d]])}
  pane(u0,y0,u1,y1,w,seed,muntins=false){const W=u1-u0,H=y1-y0,m=this.mat;this.use(m,this.tint,seed,min(255,W*40),min(127,H*40)+(muntins?128:0));return this.face([u0,y0,w],[u1,y0,w],[u1,y1,w],[u0,y1,w],[0,0,1],[[0,0],[W,0],[W,H],[0,H]])}
  // A box in wall terms. skip: letters of the sides nobody sees (f b l r t u).
  box(u0,y0,w0,u1,y1,w1,skip='b',ao=this.ao){
    const U=u1-u0,H=y1-y0,D=w1-w0;
    if(!skip.includes('f'))this.face([u0,y0,w1],[u1,y0,w1],[u1,y1,w1],[u0,y1,w1],[0,0,1],[[u0,y0],[u1,y0],[u1,y1],[u0,y1]],[ao*.85,ao*.85,ao,ao]);
    if(!skip.includes('b'))this.face([u1,y0,w0],[u0,y0,w0],[u0,y1,w0],[u1,y1,w0],[0,0,-1],[[0,y0],[U,y0],[U,y1],[0,y1]]);
    if(!skip.includes('l'))this.face([u0,y0,w0],[u0,y0,w1],[u0,y1,w1],[u0,y1,w0],[-1,0,0],[[w0,y0],[w1,y0],[w1,y1],[w0,y1]]);
    if(!skip.includes('r'))this.face([u1,y0,w1],[u1,y0,w0],[u1,y1,w0],[u1,y1,w1],[1,0,0],[[0,y0],[D,y0],[D,y1],[0,y1]]);
    if(!skip.includes('t'))this.face([u0,y1,w1],[u1,y1,w1],[u1,y1,w0],[u0,y1,w0],[0,1,0],[[u0,0],[u1,0],[u1,D],[u0,D]],[ao,ao,ao,ao]);
    if(!skip.includes('u'))this.face([u0,y0,w0],[u1,y0,w0],[u1,y0,w1],[u0,y0,w1],[0,-1,0],[[u0,0],[u1,0],[u1,D],[u0,D]],[ao*.4,ao*.4,ao*.4,ao*.4]);
    return this;
  }
  // A moulding: a profile of [y, out] pulled along the wall, with ends.
  moulding(u0,u1,profile,{ends=true,ao=1}={}){
    let v=0;
    for(let i=1;i<profile.length;i++){const [y0,w0]=profile[i-1],[y1,w1]=profile[i],l=hypot(y1-y0,w1-w0);if(l<1e-4)continue;const n=[0,(w0-w1)/l,(y1-y0)/l],s=n[1]<-.3?.45:n[1]>.3?1:.85;
      this.face([u0,y0,w0],[u1,y0,w0],[u1,y1,w1],[u0,y1,w1],n,[[u0,v],[u1,v],[u1,v+l],[u0,v+l]],[ao*s,ao*s,ao*s,ao*s]);v+=l}
    if(ends)for(const [u,s] of [[u0,-1],[u1,1]]){const i=this.n,w=this.dir(s,0,0);this.vert(this.at(u,profile[0][0],0),w,0,profile[0][0]);for(const [y,q] of profile)this.vert(this.at(u,y,q),w,q,y);const e=this.vert(this.at(u,profile[profile.length-1][0],0),w,0,profile[profile.length-1][0]);for(let k=i+1;k<e;k++)s<0?this.tri(i,k,k+1):this.tri(i,k+1,k)}
    return this;
  }
  // A round thing between two spots of the world, or along many of them.
  tube(path,r,sides=6,{caps=false,world=false,ao=this.ao}={}){
    const pts=world?path:path.map(p=>this.at(...p)),R=k=>typeof r==='number'?r:r[min(k,r.length-1)],first=this.n;let v=0,up=null;
    for(let i=0;i<pts.length;i++){
      const a=pts[max(0,i-1)],b=pts[min(pts.length-1,i+1)],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)||1;d[0]/=l;d[1]/=l;d[2]/=l;
      if(!up)up=abs(d[1])>.9?[1,0,0]:[0,1,0];
      let x=[up[1]*d[2]-up[2]*d[1],up[2]*d[0]-up[0]*d[2],up[0]*d[1]-up[1]*d[0]];const q=hypot(...x)||1;x=x.map(k=>k/q);const y=[d[1]*x[2]-d[2]*x[1],d[2]*x[0]-d[0]*x[2],d[0]*x[1]-d[1]*x[0]];up=y;
      if(i)v+=hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],pts[i][2]-pts[i-1][2]);
      for(let j=0;j<=sides;j++){const t=j/sides*TAU,c=cos(t),s=sin(t),n=[x[0]*c+y[0]*s,x[1]*c+y[1]*s,x[2]*c+y[2]*s],k=R(i);this.vert([pts[i][0]+n[0]*k,pts[i][1]+n[1]*k,pts[i][2]+n[2]*k],n,j/sides*TAU*k,v,ao)}
      if(i)for(let j=0;j<sides;j++){const p=first+(i-1)*(sides+1)+j,q=p+sides+1;this.I.push(p,p+1,q+1,p,q+1,q)}
    }
    if(caps)for(const e of [0,pts.length-1]){const c=pts[e],o=pts[e?e-1:1],l=hypot(c[0]-o[0],c[1]-o[1],c[2]-o[2])||1,n=[(c[0]-o[0])/l,(c[1]-o[1])/l,(c[2]-o[2])/l],m=this.vert(c,n,0,0,ao),f=this.n;for(let j=0;j<=sides;j++){const k=(first+e*(sides+1)+j)*3;this.vert([this.P[k],this.P[k+1],this.P[k+2]],n,0,0,ao)}for(let j=0;j<sides;j++)e?this.tri(m,f+j,f+j+1):this.tri(m,f+j+1,f+j)}
    return this;
  }
  // Turned on a lathe: [height, radius] from the bottom, round a spot.
  turn(cx,cy,cz,profile,sides=14,{squash=1,from=0,to=TAU,ao=this.ao}={}){
    const first=this.n,m=profile.length;let v=0;
    for(let i=0;i<m;i++){
      const [y,r]=profile[i],a=profile[max(0,i-1)],b=profile[min(m-1,i+1)],dy=b[0]-a[0],dr=b[1]-a[1],l=hypot(dy,dr)||1;if(i)v+=hypot(y-profile[i-1][0],r-profile[i-1][1]);
      for(let j=0;j<=sides;j++){const t=from+(to-from)*j/sides,c=cos(t),s=sin(t);this.vert([cx+c*r,cy+y,cz+s*r*squash],[c*dy/l,-dr/l,s*dy/l],t*r,v,ao)}
      if(i)for(let j=0;j<sides;j++){const p=first+(i-1)*(sides+1)+j,q=p+sides+1;this.I.push(p,q+1,p+1,p,q,q+1)}
    }
    return this;
  }
  // A flat piece of ground or roof with any outline, given in world x and z.
  plate(ring,y,{flip=false,ao=1,scale=1}={}){
    const c=ring.map(p=>new T.Vector2(p[0],p[1])),t=T.ShapeUtils.triangulateShape(c,[]),i=this.n;for(const p of ring)this.vert([p[0],y,p[1]],[0,flip?-1:1,0],p[0]*scale,-p[1]*scale,ao);
    for(const [a,b,d] of t){const A=ring[a],B=ring[b],D=ring[d],s=(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0]);(s>0)===flip?this.tri(i+a,i+b,i+d):this.tri(i+a,i+d,i+b)}return this;
  }
  get triangles(){return this.I.length/3}
  build(){
    const g=new T.BufferGeometry(),n=this.n;
    g.setAttribute('position',new T.BufferAttribute(this.P.slice(0,n*3),3));g.setAttribute('normal',new T.BufferAttribute(this.N.slice(0,n*4),4,true));g.setAttribute('uv',new T.BufferAttribute(this.U.slice(0,n*2),2));
    g.setAttribute('tint',new T.BufferAttribute(this.C.slice(0,n*4),4,true));g.setAttribute('kind',new T.BufferAttribute(this.K.slice(0,n*4),4,true));
    g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(this.I):new Uint16Array(this.I),1));g.computeBoundingSphere();g.computeBoundingBox();return g;
  }
}
