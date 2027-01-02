import * as T from 'three';
// It is the last night of December. Whoever breathes can be seen doing it: a
// small cloud leaves the mouth, is carried forward, catches the nearest lamp and
// is gone before the next one. Talking comes out in shorter pieces.
const {min,max,abs,sin,PI,random,hypot}=Math,sat=x=>min(1,max(0,x));
export function makeBreath(stuff,lamps,{most=72}={}){
  const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
  const at=new T.InstancedBufferAttribute(new Float32Array(most*4).fill(-99),4),go=new T.InstancedBufferAttribute(new Float32Array(most*4),4),lit=new T.InstancedBufferAttribute(new Float32Array(most*4),4);for(const a of [at,go,lit])a.setUsage(T.DynamicDrawUsage);g.setAttribute('at',at);g.setAttribute('go',go);g.setAttribute('lit',lit);g.instanceCount=most;
  const m=new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{uTime:stuff.u.uTime,uWind:stuff.u.uWind,uHaze:stuff.u.uHaze,uFog:stuff.u.uFog},
    // at: where it was born and when. go: which way, and how long it lives.
    vertexShader:`in vec4 at,go,lit;out vec2 vUv;out vec3 vC;out vec3 vT;uniform float uTime,uFog;uniform vec3 uWind,uHaze;
      void main(){vUv=uv;float t=(uTime-at.w)/go.w;if(t<0.||t>1.){gl_Position=vec4(2.,2.,2.,1.);return;}float age=uTime-at.w,s=lit.w,drag=(1.-exp(-age*2.6))/2.6;
      vec3 c=at.xyz+go.xyz*drag+vec3(0.,.085*age*age*.6+.03*age,0.)+uWind*vec3(.16,0.,.16)*age*age*.55;float size=mix(.055,.36,pow(t,.62))*s,a=at.w*17.+t*1.5*(fract(at.w*7.3)-.5)*3.;
      vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*size;vec4 v=viewMatrix*vec4(c,1.);v.xy+=p;gl_Position=projectionMatrix*v;float d=length(v.xyz),front=abs(dot(normalize(go.xyz+1e-4),normalize(cameraPosition-at.xyz)));vT=vec3(t,fract(at.w*3.7),smoothstep(0.,.24,t)*pow(1.-t,1.55)*smoothstep(.35,1.9,d)*smoothstep(17.,11.,d)*mix(1.,.22,front*front));vC=mix(lit.rgb,uHaze*2.,1.-exp(-d*uFog));}`,
    fragmentShader:`precision highp float;in vec2 vUv;in vec3 vC;in vec3 vT;out vec4 pc_fragColor;uniform float uTime;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 q=vUv-.5;float r=length(q)*2.,f=n(q*3.6+vT.y*41.+uTime*.25)*.6+n(q*8.5-uTime*.4+vT.y*19.)*.4,a=smoothstep(1.,.1,r+(f-.5)*1.05)*vT.z*.21;pc_fragColor=vec4(vC*(.5+.8*f)*a,a*.55);}`});
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=16;o.layers.mask=1;let next=0;const V=new T.Vector3(),F=new T.Vector3(),Q=new T.Quaternion();
  function light(x,y,z){let r=.018,b=.022,e_=.020;for(const {l,e} of lamps.at(x,y,z,5)){const t=e/(l.r+l.g+l.b+1e-6);r+=l.r*t*.30;e_+=l.g*t*.30;b+=l.b*t*.30}const k=max(r,e_,b),c=k>1.1?1.1/k:1;return [r*c,e_*c,b*c]}
  function puff(p,strong,life){
    const T_=p.rig.me?.T,head=p.rig.head;if(!T_)return;head.updateWorldMatrix(true,false);const E=T_[16],J=T_[3];V.set(0,E[1]-.066-J[1],E[2]+.028-J[2]).applyMatrix4(head.matrixWorld);head.getWorldQuaternion(Q);F.set((random()-.5)*.25,-.16,1).applyQuaternion(Q);
    const time=stuff.u.uTime.value,s=.40+.35*random(),i=next++%most,c=p.smoke_&&time-p.smoke_.t<.8&&hypot(p.smoke_.x-V.x,p.smoke_.z-V.z)<1?p.smoke_.c:(p.smoke_={t:time,x:V.x,z:V.z,c:light(V.x,V.y,V.z)}).c;
    at.setXYZW(i,V.x,V.y,V.z,time);go.setXYZW(i,F.x*s*strong+sin(p.yaw)*(p.v||0)*.55,F.y*s*strong,F.z*s*strong+Math.cos(p.yaw)*(p.v||0)*.55,life);lit.setXYZW(i,c[0],c[1],c[2],.75+.5*strong);for(const a of [at,go,lit])a.needsUpdate=true;
  }
  return {mesh:o,tick(dt,people,on=true){if(!on||!dt)return;for(const p of people){
    if(!p.def.build.real||p.hidden||!p.rig.root.visible||(p.eyeFar??99)>13)continue;const b=p.airy??={t:random()*3,out:0,n:0,say:0};b.say-=dt;
    // One slow breath is three small clouds; a runner has less time for each.
    b.t-=dt*(1+1.3*(p.motion||0)*sat((p.v||0)/2));if(b.t<0&&!(p.mouth>.12)){b.t=2.9+1.2*random();b.n=3;b.out=0}
    if(b.n>0&&(b.out-=dt)<0){b.out=.13;b.n--;puff(p,.55+.25*b.n/2,1.15+.4*random())}
    if((p.mouth||0)>.34&&b.say<0){b.say=.42+.55*random();puff(p,.45+.4*min(1,p.mouth),.8+.35*random())}}}};
}
