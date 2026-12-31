import * as T from 'three';
// Under the streets run pipes with steam for half of Manhattan, and they have
// never been quite tight. Puffs that are born small at a lid, swell, lean with
// the wind, catch the lamps and are gone at the height of a first floor.
const {random,PI,max,min,hypot}=Math;
export function makeSteam(stuff,lamps,spots,{puffs=9}={}){
  const n=spots.length*puffs,g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);const at=new Float32Array(n*4),lit=new Float32Array(n*4);let k=0;
  for(const [x,y,z,s=1] of spots){let r=.010,gg=.010,b=.012;for(const {l,e} of lamps.at(x,y+1.6,z,6)){const t=e/(l.r+l.g+l.b+1e-6);r+=l.r*t*.32;gg+=l.g*t*.32;b+=l.b*t*.32}const m=max(r,gg,b),c=m>1.5?1.5/m:1;for(let i=0;i<puffs;i++){at.set([x,y,z,(i+random()*.6)/puffs+random()*.01],k*4);lit.set([r*c,gg*c,b*c,s],k*4);k++}}
  g.setAttribute('at',new T.InstancedBufferAttribute(at,4));g.setAttribute('lit',new T.InstancedBufferAttribute(lit,4));g.instanceCount=n;
  const m=new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{uTime:stuff.u.uTime,uRise:stuff.u.uRise,uHaze:stuff.u.uHaze,uFog:stuff.u.uFog},
    vertexShader:`in vec4 at,lit;out vec2 vUv;out vec3 vC;out vec4 vT;uniform float uTime,uRise,uFog;uniform vec3 uHaze;float h(float n){return fract(sin(n*91.3458)*47453.5453);}
      void main(){float id=floor(uTime*.155+at.w),t=fract(uTime*.155+at.w),e=h(at.w*77.+id);vUv=uv;float s=lit.w,grow=mix(.16,2.1,pow(t,.72))*s*(.8+.5*e);vec3 c=at.xyz+vec3(0.,.05+3.1*pow(t,.80)*s,0.);float g=.55+.45*sin(uTime*.21+at.x);c.xz+=vec2(.95,.42)*g*t*t*2.1*s+vec2(sin(uTime*.9+e*9.),cos(uTime*.7+e*7.))*.10*t;
      float a=(e-.5)*2.4*t+e*6.283;vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*grow;vec4 v=viewMatrix*vec4(c,1.);v.xy+=p;gl_Position=projectionMatrix*v;float d=length(v.xyz);vT=vec4(t,e,(smoothstep(0.,.10,t)*pow(1.-t,1.5))*smoothstep(.6,2.4,d)*smoothstep(.97,1.,uRise)*smoothstep(90.,55.,d),c.y+p.y-at.y);vC=mix(lit.rgb,uHaze*2.,1.-exp(-d*uFog));}`,
    fragmentShader:`precision highp float;in vec2 vUv;in vec3 vC;in vec4 vT;out vec4 pc_fragColor;uniform float uTime;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 q=vUv-.5;float r=length(q)*2.,f=n(q*4.2+vT.y*40.+uTime*.10)*.55+n(q*9.5-uTime*.16+vT.y*17.)*.30+n(q*21.+vT.y*9.)*.15;float a=smoothstep(1.,.15,r+(f-.5)*.95)*mix(.42,.20,vT.x)*vT.z*smoothstep(.0,.14,vT.w);vec3 c=vC*(.55+.75*f);pc_fragColor=vec4(c*a,a*.72);}`});
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=15;o.layers.mask=1;return o;
}
