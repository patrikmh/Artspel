import * as T from 'three';
import {nodes,edges,blocks,bounds,ends} from './plan.js';
import {PAINT} from './tape.js';
import {dice} from './mason.js';
// The quarter as a painting. The same streets, once as they are and once as he
// would rather have had them: every line either lies down or stands up.
const {max,min,abs,hypot,round,floor,PI,sqrt}=Math,lin=h=>new T.Color(h).toArray();
// Corners that nearly share a line are moved onto it.
function snapped(k,gap){const v=Object.entries(nodes).map(([id,p])=>[id,p[k]]).sort((a,b)=>a[1]-b[1]),out={};let set=[];const close=()=>{const m=set.reduce((a,q)=>a+q[1],0)/set.length;for(const q of set)out[q[0]]=m;set=[]};for(const q of v){if(set.length&&q[1]-set[0][1]>gap)close();set.push(q)}close();return out}
const vertex=`in vec4 e0,e1,e2,q,c;in vec2 w;out vec4 vC;out vec2 vP,vL;out float vF;out vec2 vS;out float vH;uniform vec3 uGo;uniform float uBend,uTime,uBeat;uniform vec2 uFrom;
void main(){float t=q.w==0.?q.x:fract(q.x+uTime*q.w);vec2 a=e0.xy,b=e0.zw,fa=e1.xy,fb=e1.zw,fc=e2.xy;float h=e2.z;vec2 P=mix(a,b,t),dR=normalize(b-a+1e-4);bool one=t<h;vec2 F=one?mix(fa,fc,h>0.?t/h:0.):mix(fc,fb,(t-h)/max(1.-h,1e-4)),dF=one?normalize(fc-fa+1e-4):normalize(fb-fc+1e-4);
if(abs(dF.x)>abs(dF.y))dF=vec2(sign(dF.x),0.);else dF=vec2(0.,sign(dF.y));vec2 d=normalize(mix(dF,dR,uBend)+1e-4),n=vec2(-d.y,d.x);float k=mix(w.x,w.y,uBend),l=mix(e2.w,e2.w*w.y/max(w.x,.01),uBend);if(q.z!=0.){float s=mix(1.,.40,uGo.z);k*=s;l*=s;}if(q.z!=0.)k*=1.+.22*uBeat*step(.5,fract(c.a*7.3+floor(uTime*1.87)*.5));
vec2 o=mix(F,P,uBend)+d*q.y*(q.z!=0.?k*l:0.)+n*(q.z!=0.?q.z*k:0.);if(q.z==0.)o=mix(F,P,uBend)+n*q.y*k;
vH=fract(sin(dot(e0.xy+e0.zw*.37,vec2(12.9898,78.233))+(q.z!=0.?floor(q.x*97.)*7.1*step(abs(q.w),0.):0.))*43758.5453);vC=c;vP=o;vL=q.z==0.?vec2(q.y,q.x):q.yz;vS=vec2(q.z==0.?9e3:k*l,k);vF=distance(o,uFrom);gl_Position=projectionMatrix*viewMatrix*vec4(o.x,.56+c.a*.05,o.y,1.);}`;
const fragment=`precision highp float;in vec4 vC;in vec2 vP,vL,vS;in float vF,vH;out vec4 o;uniform vec3 uGo;uniform float uWash,uSense,uShow,uLum,uNear;uniform vec3 uGround,uEye,uLamp;uniform float uGlowing;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
// Linen, the ridges a flat brush leaves, and paint that has dried and cracked.
float cracks(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),q=i+g;vec2 r=g+vec2(h(q),h(q+37.))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(b)-sqrt(a);}
float relief(vec2 p,float along){vec2 q=along>.5?p.yx:p;float brush=n(q*vec2(.22,3.1))*.6+n(q*vec2(.5,7.3)+9.)*.4,weave=sin(p.x*8.2+n(p*.8)*1.5)*sin(p.y*8.2+n(p.yx*.8)*1.5);return brush*.115+weave*.020+n(p*.13)*.05;}
void main(){float b=n(vP*vec2(.35,2.1))*.5+n(vP*vec2(1.9,.30))*.5,d0=vF-uWash+9.*(n(vP*.12)-.5);
 // Close by it comes undone thread by thread.
 if(uNear>.01){float t1=h(vec2(floor(vP.x*2.6),floor(vP.y*.07+.3*vP.x))),t2=h(vec2(floor(vP.y*2.6)+9.,floor(vP.x*.07+.3*vP.y)));d0+=uNear*(max(t1,t2)*2.-1.25)*11.;}
 float w0=mix(14.,1.6,uNear),a=uShow*(uSense>0.?smoothstep(-w0,w0,d0):smoothstep(w0,-w0,d0));
 // The picture lets go of the city: first the linen, then the lines run out
 // along their streets like burnt fuses, and last of all the small squares.
 float ember=0.,g=vS.y<=0.?uGo.x:vS.x>8e3?uGo.y:uGo.z;
 if(g>0.){float T;
  if(vS.y<=0.){float t1=h(vec2(floor(vP.x*.9),floor(vP.y*.05+.3*vP.x))),t2=h(vec2(floor(vP.y*.9)+9.,floor(vP.x*.05+.3*vP.y)));T=.55*n(vP*.016)+.25*n(vP*.06+5.)+.20*max(t1,t2);}
  else if(vS.x>8e3)T=.42*vH+.46*(1.-abs(vL.y*2.-1.))+.12*h(vec2(floor((vL.x*.5+.5)*6.)+vH*91.,floor(vL.y*40.)));
  else T=vH;
  float x=(g*1.16-T)/.10;a*=1.-smoothstep(0.,1.,x);ember=vS.y<=0.?0.:exp(-pow(x-.35,2.)*3.2)*step(.0001,g)*(1.-g*.5);}
 if(a<.004&&ember<.01)discard;vec3 c=vC.rgb*(.90+.18*b);
 // How many metres one pixel covers: nothing finer than that is drawn.
 float px=max(length(dFdx(vP)),length(dFdy(vP))),near=uNear*smoothstep(.75,.12,px);
 vec2 side=vec2(1.);float lip=0.;
 if(vS.y>0.){side=(1.-abs(vL))*vec2(min(vS.x,40.),vS.y);if(vS.x>8e3){side.x=9.;side.y=(1.-abs(vL.x))*vS.y;}
  // Tape was cut by hand, and the paint along it was never quite straight.
  float rough=(n(vP*1.1)-.5)*.34+(n(vP*4.3)-.5)*.12,e=min(side.x,side.y)-.17+rough;if(uNear>.01){a*=mix(1.,smoothstep(-px*.7,px*.7,e),uNear);if(a<.004)discard;}lip=smoothstep(.55,.0,e)*uNear;}
 if(near>.004){
  float w=vS.x>8e3?1.:step(.5,h(floor(vP*.05)+vC.rg)),e=max(px,.05);
  float h0=relief(vP,w),hx=relief(vP+vec2(e,0.),w)-h0,hy=relief(vP+vec2(0.,e),w)-h0;
  float yellow=smoothstep(.25,.0,vC.b)*smoothstep(.45,.62,vC.g)*smoothstep(.45,.75,n(vP*.045+3.)),crack=yellow*smoothstep(px*.5+.05,.0,cracks(vP*.62+.5*n(vP*.9)));
  vec3 N=normalize(vec3(-vec2(hx,hy)/e*1.5,1.));if(lip>0.)N.xy+=lip*.55*(side.x<side.y?vec2(sign(vL.x),0.):vec2(0.,sign(vL.y)));N=normalize(N);
  vec3 W=normalize(vec3(N.x,N.z,N.y)),V=normalize(uEye-vec3(vP.x,.55,vP.y)),L=normalize(vec3(-.62,.55,-.50)),H=normalize(L+V);
  float d=max(dot(W,L),0.)/.55,s=pow(max(dot(W,H),0.),42.)*.55+pow(max(dot(W,H),0.),7.)*.05;
  c*=mix(1.,(.40+.62*d)*(1.-.55*crack)*(1.-.22*lip),near);c=mix(c,c*uLamp,uNear);c+=near*s*uLamp*.34;
 }else c=mix(c,c*uLamp,uNear);
 // Where the paint lets go of the street it stands up in a wet edge.
 float rim=a*(1.-a)*4.;c*=1.+.55*rim*(b-.25);
 o=vec4(c*uLum*a+(vC.rgb+vec3(.10,.07,.03))*ember*uGlowing,a);}`;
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
  const u={uBend:{value:0},uTime:{value:0},uBeat:{value:0},uFrom:{value:new T.Vector2()},uWash:{value:0},uSense:{value:1},uShow:{value:1},uLum:{value:.80},uNear:{value:0},uGo:{value:new T.Vector3()},uGlowing:{value:0},uEye:{value:new T.Vector3(0,600,0)},uLamp:{value:new T.Vector3(1,1,1)},uGround:{value:new T.Vector3()}};
  const blend={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor};
  const m=new T.Mesh(g,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vertex,fragmentShader:fragment,uniforms:u,...blend}));m.frustumCulled=false;m.renderOrder=52;m.layers.mask=1;
  const s=1500,G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute([-s,.5,-s,s,.5,-s,s,.5,s,-s,.5,s],3));G.setIndex([0,2,1,0,3,2]);
  const base=new T.Mesh(G,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:`out vec4 vC;out vec2 vP,vL,vS;out float vF,vH;uniform vec2 uFrom;void main(){vC=vec4(.80,.77,.68,0.);vP=position.xz;vL=vec2(0.);vS=vec2(0.);vH=0.;vF=distance(position.xz,uFrom);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:fragment.replace('in float vF;','in float vF;').replace('vF-uWash','distance(vP,uFrom_)-uWash').replace('vF-uWash','distance(vP,uFrom_)-uWash').replace('uniform vec3 uGround,','uniform vec2 uFrom;\n#define uFrom_ uFrom\nuniform vec3 uGround,'),uniforms:u,...blend}));base.frustumCulled=false;base.renderOrder=51;base.layers.mask=1;
  const group=new T.Group();group.add(base,m);return {group,u,base,at:(id,k)=>[X[id]+(nodes[id][0]-X[id])*k,Z[id]+(nodes[id][1]-Z[id])*k],middle:[(bounds.x0+bounds.x1)/2,(bounds.z0+bounds.z1)/2],dispose(){g.dispose();G.dispose()}};
}
const pick=r=>{const k=r();return k<.30?PAINT.red:k<.55?PAINT.blue:k<.75?PAINT.grey:PAINT.yellow};
