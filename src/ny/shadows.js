import * as T from 'three';
// Where things keep the light off the ground. What stands still has its shadow
// worked out once: a soft darkness right under it, and one long shape for each
// of the lamps that really reach it.
const {max,min,abs,hypot,sin,cos,PI,exp,atan2,sqrt}=Math,sat=x=>min(1,max(0,x));
const fragment='precision highp float;in float vA;in vec3 vP;out vec4 pc_fragColor;uniform vec3 uEye;uniform float uRise;void main(){float d=distance(vP,uEye);pc_fragColor=vec4(0.,0.,0.,clamp(vA,0.,.92)*smoothstep(130.,60.,d)*smoothstep(.96,1.,uRise));}';
const vertex='in float dark;out float vA;out vec3 vP;void main(){vA=dark;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
export const shadeMaterial=u=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vertex,fragmentShader:fragment,uniforms:{uEye:u.uEye,uRise:u.uRise},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
function hull(p){p=p.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=l=>{const s=[];for(const q of l){while(s.length>1&&c(s[s.length-2],s[s.length-1],q)<=0)s.pop();s.push(q)}s.pop();return s};return [...h(p),...h(p.reverse())]}
export function makeShadows(lamps,height){
  const P=[],A=[],I=[];const v=(x,y,z,a)=>{P.push(x,y,z);A.push(a);return A.length-1};
  // A polygon with a soft edge: dark inside, nothing at the outer ring.
  const soft=(ring,y,a,inn,out,fade=null)=>{const n=ring.length;if(n<3)return;const c=[0,0];for(const q of ring){c[0]+=q[0]/n;c[1]+=q[1]/n}const k=fade||(()=>1),m=v(c[0],y,c[1],a*k(c)),R=[-inn,out].map(o=>ring.map(q=>{const dx=q[0]-c[0],dz=q[1]-c[1],l=hypot(dx,dz)||1,f=max(.05,(l+o)/l);return [c[0]+dx*f,c[1]+dz*f]})),i0=R[0].map(q=>v(q[0],y,q[1],a*k(q))),i1=R[1].map(q=>v(q[0],y,q[1],0));for(let i=0;i<n;i++){const j=(i+1)%n;I.push(m,i0[i],i0[j],i0[i],i1[i],i1[j],i0[i],i1[j],i0[j])}};
  const amb=.30;
  // half width, half length, height, what it stands on.
  function add(x,z,yaw,w,l,h,{under=.8,feather=.30,lift=0,own=0}={}){
    const y=height(x,z)+.012,c=cos(yaw),s=sin(yaw),corner=(k,m=1)=>k.map(([a,b])=>[x+c*a*w*m+s*b*l*m,z-s*a*w*m+c*b*l*m]),n=w===l?10:4,shape=n===4?[[-1,-1],[1,-1],[1,1],[-1,1]]:Array.from({length:n},(_,i)=>[cos(i/n*2*PI),sin(i/n*2*PI)]),base=corner(shape),round=n===4?hull([...corner([[-1,-.86],[1,-.86],[1,.86],[-1,.86]]),...corner([[-.78,-1],[.78,-1],[.78,1],[-.78,1]])]):base;
    soft(round,y,under,feather*.55,feather);
    const near=lamps.at(x,1,z,8).filter(q=>q.l.kind!==2&&q.l.y>h+.7&&hypot(q.l.x-x,q.l.z-z)>own),sum=near.reduce((t,q)=>t+q.e,0)+amb;
    for(const {l:L,e} of near.slice(0,3)){const share=e/sum;if(share<.10)continue;const d=hypot(L.x-x,L.z-z);const top=base.map(([a,b])=>{const k=min(L.y/(L.y-h),1+7/max(1,d));return [L.x+(a-L.x)*k,L.z+(b-L.z)*k]});const ring=hull([...base.map(([a,b])=>[a+(x-a)*lift,b+(z-b)*lift]),...top]),far=hypot(...[0,1].map(i=>top.reduce((t,q)=>t+q[i],0)/top.length-[x,z][i]))+.5;soft(ring,y-.004,min(.62,share*.85),min(.10,w*.5),.10+.05*h,q=>1-.55*sat(hypot(q[0]-x,q[1]-z)/far))}
  }
  return {add,build(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('dark',new T.Float32BufferAttribute(A,1));g.setIndex(A.length>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1));return g},count:()=>I.length/3};
}
