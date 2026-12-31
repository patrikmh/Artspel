import * as T from 'three';
import {nodes,edges,blocks,bounds,ends} from './plan.js';
import {PAINT} from './tape.js';
import {dice} from './mason.js';
// The quarter as a painting. The same streets, once as they are and once as he
// would rather have had them: every line either lies down or stands up.
const {max,min,abs,hypot,round,floor,PI,sqrt}=Math,lin=h=>new T.Color(h).toArray();
// Corners that nearly share a line are moved onto it.
function snapped(k,gap){const v=Object.entries(nodes).map(([id,p])=>[id,p[k]]).sort((a,b)=>a[1]-b[1]),out={};let set=[];const close=()=>{const m=set.reduce((a,q)=>a+q[1],0)/set.length;for(const q of set)out[q[0]]=m;set=[]};for(const q of v){if(set.length&&q[1]-set[0][1]>gap)close();set.push(q)}close();return out}
const vertex=`in vec4 e0,e1,e2,q,c;in vec2 w;out vec4 vC;out vec2 vP,vL;out float vF;uniform float uBend,uTime,uBeat;uniform vec2 uFrom;
void main(){float t=q.w==0.?q.x:fract(q.x+uTime*q.w);vec2 a=e0.xy,b=e0.zw,fa=e1.xy,fb=e1.zw,fc=e2.xy;float h=e2.z;vec2 P=mix(a,b,t),dR=normalize(b-a+1e-4);bool one=t<h;vec2 F=one?mix(fa,fc,h>0.?t/h:0.):mix(fc,fb,(t-h)/max(1.-h,1e-4)),dF=one?normalize(fc-fa+1e-4):normalize(fb-fc+1e-4);
if(abs(dF.x)>abs(dF.y))dF=vec2(sign(dF.x),0.);else dF=vec2(0.,sign(dF.y));vec2 d=normalize(mix(dF,dR,uBend)+1e-4),n=vec2(-d.y,d.x);float k=mix(w.x,w.y,uBend),l=mix(e2.w,e2.w*w.y/max(w.x,.01),uBend);if(q.z!=0.)k*=1.+.22*uBeat*step(.5,fract(c.a*7.3+floor(uTime*1.87)*.5));
vec2 o=mix(F,P,uBend)+d*q.y*(q.z!=0.?k*l:0.)+n*(q.z!=0.?q.z*k:0.);if(q.z==0.)o=mix(F,P,uBend)+n*q.y*k;
vC=c;vP=o;vL=q.yz;vF=distance(o,uFrom);gl_Position=projectionMatrix*viewMatrix*vec4(o.x,.56+c.a*.05,o.y,1.);}`;
const fragment=`precision highp float;in vec4 vC;in vec2 vP,vL;in float vF;out vec4 o;uniform float uWash,uSense,uShow,uLum;uniform vec3 uGround;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float b=n(vP*vec2(.35,2.1))*.5+n(vP*vec2(1.9,.30))*.5,a=uShow*(uSense>0.?smoothstep(-14.,14.,vF-uWash+9.*(n(vP*.12)-.5)):smoothstep(14.,-14.,vF-uWash+9.*(n(vP*.12)-.5)));if(a<.004)discard;vec3 c=vC.rgb*(.90+.18*b);o=vec4(c*uLum*a,a);}`;
export function makeBoard(){
  const X=snapped(0,17),Z=snapped(1,17),E0=[],E1=[],E2=[],Q=[],C=[],W=[],I=[];let n=0;const r=dice(1942);
  const put=(e,q,c,w)=>{E0.push(...e.r);E1.push(...e.f);E2.push(...e.c,e.h,q[4]??1);Q.push(q[0],q[1],q[2],q[3]);C.push(...c);W.push(...w);return n++};
  const path=e=>{const A=nodes[e.from],B=nodes[e.to],fa=[X[e.from],Z[e.from]],fb=[X[e.to],Z[e.to]],dx=abs(fb[0]-fa[0]),dz=abs(fb[1]-fa[1]),first=dx>dz,fc=first?[fb[0],fa[1]]:[fa[0],fb[1]],h=(first?dx:dz)/max(1,dx+dz);return {r:[...A,...B],f:[...fa,...fb],c:fc,h:min(.999,h)}};
  // The street does not stop where the map does: it runs on to the frame.
  const on=ends.map(e=>{const f=[X[e.id],Z[e.id]],lie=abs(e.dx)>abs(e.dz),g=lie?[f[0]+Math.sign(e.dx)*1300,f[1]]:[f[0],f[1]+Math.sign(e.dz)*1300];return {len:1300,w:e.w,walk:4,p:{r:[e.x,e.z,e.x+e.dx*1300,e.z+e.dz*1300],f:[...f,...g],c:[(f[0]+g[0])/2,(f[1]+g[1])/2],h:.5}}});
  // Lines, of tape, with the corner sharp.
  const Y=[...lin(PAINT.yellow),.30],all=[...edges.map(e=>({len:e.len,w:e.w,walk:e.walk,p:path(e)})),...on];for(const e of all){const p=e.p,w=[e.w>25?7.2:5.0,min(9,e.w/2-e.walk*.6)],ts=[];for(let i=0;i<=14;i++)ts.push(i/14);ts.push(p.h-.0005,p.h+.0005);ts.sort((a,b)=>a-b);let last=null;for(const t of ts){if(t<0||t>1)continue;const a=put(p,[t,-1,0,0],Y,w),b=put(p,[t,1,0,0],Y,w);if(last)I.push(last[0],last[1],b,last[0],b,a);last=[a,b]}}
  const quad=(p,t,speed,s,c,z,long=1)=>{const k=[...lin(c),z],v=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>put(p,[t,a,b,speed,long],k,s));I.push(v[0],v[1],v[2],v[0],v[2],v[3])};
  // Squares: some stay where they are, some are traffic.
  const tint=[PAINT.red,PAINT.blue,PAINT.grey,PAINT.white,PAINT.red,PAINT.blue];
  for(const e of all){const p=e.p,k=max(2,round(e.len/21)),w=e.w>25?[7.2,4.2]:[5.0,3.0];for(let i=0;i<k;i++)quad(p,(i+.3+.4*r())/k,0,w,tint[floor(r()*6)],.45+.2*r(),r()<.75?1:1.7);for(let i=0;i<max(1,round(e.len/60));i++)quad(p,r(),(r()<.5?1:-1)*(3.5+3*r())/e.len,[w[0]*.98,w[1]*.8],tint[floor(r()*2)],.7+.2*r())}
  for(const [id,A] of Object.entries(nodes)){const f=[X[id],Z[id]],p={r:[A[0]-1,A[1],A[0]+1,A[1]],f:[f[0]-1,f[1],f[0]+1,f[1]],c:f,h:.5};quad(p,.5,0,[7.6,6.4],[PAINT.red,PAINT.blue,PAINT.yellow][floor(r()*3)],.62)}
  // Planes in the white between the lines, where the houses will be.
  for(const b of blocks){if(b.outer)continue;const m=b.pts.reduce((a,p)=>[a[0]+p[0]/b.pts.length,a[1]+p[1]/b.pts.length],[0,0]),big=sqrt(b.area);if(big<26)continue;const k=big>90?3:2;for(let i=0;i<k;i++){const x=m[0]+(r()-.5)*big*.5,z=m[1]+(r()-.5)*big*.5,s=big*(.07+.07*r()),p={r:[x-1,z,x+1,z],f:[x-1,z,x+1,z],c:[x,z],h:.5},c=pick(r);quad(p,.5,0,[s,s*.9],c,.10,.7+1.1*r());if(r()<.55)quad(p,.5,0,[s*.42,s*.36],c===PAINT.white?PAINT.red:r()<.5?PAINT.white:PAINT.yellow,.2,1)}}
  const g=new T.BufferGeometry();for(const [k,a,s] of [['e0',E0,4],['e1',E1,4],['e2',E2,4],['q',Q,4],['c',C,4],['w',W,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(n*3),3));g.setIndex(I);
  const u={uBend:{value:0},uTime:{value:0},uBeat:{value:0},uFrom:{value:new T.Vector2()},uWash:{value:0},uSense:{value:1},uShow:{value:1},uLum:{value:.80},uGround:{value:new T.Vector3()}};
  const blend={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor};
  const m=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vertex,fragmentShader:fragment,uniforms:u,...blend}));m.frustumCulled=false;m.renderOrder=52;m.layers.mask=1;
  const s=1500,G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute([-s,.5,-s,s,.5,-s,s,.5,s,-s,.5,s],3));G.setIndex([0,2,1,0,3,2]);
  const base=new T.Mesh(G,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:`out vec4 vC;out vec2 vP,vL;out float vF;uniform vec2 uFrom;void main(){vC=vec4(.80,.77,.68,0.);vP=position.xz;vL=vec2(0.);vF=distance(position.xz,uFrom);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:fragment.replace('in float vF;','in float vF;').replace('vF-uWash','distance(vP,uFrom_)-uWash').replace('vF-uWash','distance(vP,uFrom_)-uWash').replace('uniform vec3 uGround;','uniform vec3 uGround;uniform vec2 uFrom;\n#define uFrom_ uFrom\n'),uniforms:u,...blend}));base.frustumCulled=false;base.renderOrder=51;base.layers.mask=1;
  const group=new T.Group();group.add(base,m);return {group,u,middle:[(bounds.x0+bounds.x1)/2,(bounds.z0+bounds.z1)/2],dispose(){g.dispose();G.dispose()}};
}
const pick=r=>{const k=r();return k<.30?PAINT.red:k<.55?PAINT.blue:k<.75?PAINT.grey:PAINT.yellow};
