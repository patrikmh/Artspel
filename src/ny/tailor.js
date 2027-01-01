import * as T from 'three';
// Cuts and sews. A garment is a row of rings round the body, let out where
// the body is and taken in where it is not, with folds where cloth has to go
// somewhere. Seams are pressed so that nobody sees them.
const {sin,cos,max,min,abs,PI,hypot,floor}=Math,TAU=2*PI,C=new T.Color();
export const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x)),bell=(x,s)=>Math.exp(-((x/s)**2));
const spline=(l,t)=>{const n=l.length-1,u=sat(t)*n,i=min(n-1,floor(u)),k=u-i,p=[l[max(0,i-1)],l[i],l[i+1],l[min(n,i+2)]];return p[1].map((v,j)=>typeof v!=='number'?v:.5*(2*v+(p[2][j]-p[0][j])*k+(2*p[0][j]-5*v+4*p[2][j]-p[3][j])*k*k+(3*v-p[0][j]-3*p[2][j]+p[3][j])*k**3))};
export class Cloth{
  constructor(){this.P=[];this.U=[];this.K=[];this.I=[];this.S=[]}
  // Any sheet: f(u,v) gives a place, and colour where it changes.
  net(n,m,f,colour,{closed=false,uv=[1,1]}={}){
    const first=this.P.length/3;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const u=i/n,v=j/m,[x,y,z,c,k=1]=f(u,v,i,j);this.P.push(x,y,z);this.U.push(u*uv[0],v*uv[1]);C.setHex(c??colour).multiplyScalar(k);this.K.push(C.r,C.g,C.b);if(i&&j){const a=first+j*(n+1)+i;this.I.push(a-n-2,a-n-1,a,a-n-2,a,a-1)}}
    if(closed)for(let j=0;j<=m;j++)this.S.push([first+j*(n+1),first+j*(n+1)+n]);return this;
  }
  // rings: [height, half width, half depth, forward, colour, sideways]; the
  // seam runs down the back. fold(a,v) is how far the cloth stands out.
  body(rings,colour,{n=30,m=26,fold=null,from=-PI,to=PI,square=0,uv=[1.6,1]}={}){
    const list=rings.map(r=>[r[0],r[1],r[2],r[3]||0,r[5]||0]),tones=rings.map(r=>r[4]);
    return this.net(n,m,(u,v)=>{const a=mix(from,to,u),[y,w,d,z,x]=spline(list,v),q=fold?fold(a,v):0,s=sin(a),c=cos(a),e=square?(abs(s)**(4)+abs(c)**(4))**(-.25*square):1;return [x+(w+q)*s*e,y,z+(d+q)*c*e,tones[min(tones.length-1,Math.round(v*(tones.length-1)))]??colour]},colour,{closed:to-from>6.2,uv:[uv[0],uv[1]*abs(list[list.length-1][0]-list[0][0])]});
  }
  // Round things along a line: straps, brims, locks, ropes.
  cord(pts,r,colour,{n=7,flat=1,up=null,uv=[.2,1]}={}){
    const V=pts.map(p=>new T.Vector3(p[0],p[1],p[2])),L=pts.length,rad=i=>typeof r==='number'?r:r[min(i,r.length-1)];let x=new T.Vector3(...(up||[1,0,0]));const F=V.map((v,i)=>{const t=V[min(L-1,i+1)].clone().sub(V[max(0,i-1)]).normalize();if(abs(x.dot(t))>.95)x.set(0,1,0.01).normalize();const y=t.clone().cross(x).normalize();x=y.clone().cross(t).normalize();return [x.clone(),y]});
    return this.net(n,L-1,(u,v,i,j)=>{const a=u*TAU,[X,Y]=F[j],q=rad(j),c=cos(a)*q,s=sin(a)*q*flat;return [V[j].x+X.x*c+Y.x*s,V[j].y+X.y*c+Y.y*s,V[j].z+X.z*c+Y.z*s,pts[j][3]]},colour,{closed:true,uv});
  }
  oval(x,y,z,w,h,d,colour,n=12,m=8){return this.net(n,m,(u,v)=>{const a=u*TAU,b=PI*(v-.5);return [x+w*sin(a)*cos(b),y+h*sin(b),z+d*cos(a)*cos(b)]},colour,{closed:true,uv:[.2,.2]})}
  panel(a,b,c,d,colour,n=1,m=1){return this.net(n,m,(u,v)=>[0,1,2].map(k=>mix(mix(a[k],b[k],u),mix(d[k],c[k],u),v)),colour)}
  // Where light has trouble getting in.
  shade(f,from=0){for(let i=from/3|0;i<this.P.length/3;i++){const k=f(this.P[i*3],this.P[i*3+1],this.P[i*3+2]);this.K[i*3]*=k;this.K[i*3+1]*=k;this.K[i*3+2]*=k}return this}
  geometry(){
    const g=new T.BufferGeometry(),P=new Float32Array(this.P);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.U,2));g.setAttribute('color',new T.Float32BufferAttribute(this.K,3));g.setIndex(this.I);g.computeVertexNormals();
    const N=g.attributes.normal.array;for(const [a,b] of this.S){const x=N[a*3]+N[b*3],y=N[a*3+1]+N[b*3+1],z=N[a*3+2]+N[b*3+2],l=hypot(x,y,z)||1;for(const k of [a,b]){N[k*3]=x/l;N[k*3+1]=y/l;N[k*3+2]=z/l}}return g;
  }
  sew(parent,material){const o=new T.Mesh(this.geometry(),material);o.layers.mask=3;o.frustumCulled=false;parent.add(o);return o}
}
