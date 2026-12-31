import * as T from 'three';
import {PAINT} from './tape.js';
import {KERB} from './houses.js';
// The wind of the last hour: the strip of tape that it takes with it, the
// leaves and papers that go the same way, and the snow that comes after.
const {min,max,abs,sin,cos,exp,PI,atan2,hypot,floor,random}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x));
export function makeRibbon(paint){
  // Two ends that never do the same thing at the same time.
  const N=26,L=1.35,W=.082,g=new T.PlaneGeometry(L,W,N,1),p=g.attributes.position,m=new T.Mesh(g,paint.make({rough:.35,lift:.75}));m.material.vertexColors=true;{const c=new Float32Array(p.count*3),k=new T.Color(PAINT.yellow);for(let i=0;i<p.count;i++)k.toArray(c,i*3);g.setAttribute('color',new T.BufferAttribute(c,3))}m.frustumCulled=false;m.layers.mask=3;m.visible=false;
  const st={x:0,y:0,z:0,yaw:0,fly:null,t:0,wild:.3,droop:0,hold:false},A=new T.Vector3(),B=new T.Vector3();
  return {mesh:m,state:st,get flying(){return !!st.fly},
    put(x,y,z,yaw=0){Object.assign(st,{x,y,z,yaw,fly:null});m.visible=true},
    go(b,{s=2.4,high=2.2,side=1.6,then}={}){st.fly={a:[st.x,st.y,st.z],b,t:0,s,high,side:side*(random()<.5?-1:1),then};m.visible=true},
    hide(){m.visible=false;st.fly=null},lit(d){m.material.uniforms.uLift.value=.16+.62*sat((d-3)/16)},
    tick(dt){if(!m.visible)return;st.t+=dt;const t=st.t;
      if(st.fly){const f=st.fly;f.t+=dt/f.s;const u=sat(f.t),k=smooth(u),px=st.x,pz=st.z,dx=f.b[0]-f.a[0],dz=f.b[2]-f.a[2],l=hypot(dx,dz)||1,w=sin(u*PI)*(f.side+.5*sin(t*3.1));
        st.x=f.a[0]+dx*k-dz/l*w;st.z=f.a[2]+dz*k+dx/l*w;st.y=mix(f.a[1],f.b[1],k)+f.high*sin(u*PI)*(.75+.25*sin(t*2.3));if(hypot(st.x-px,st.z-pz)>1e-4){const a=atan2(-(st.z-pz),st.x-px);st.yaw+=atan2(sin(a-st.yaw),cos(a-st.yaw))*(1-exp(-dt*6))}st.wild+=(1-st.wild)*(1-exp(-dt*5));if(f.t>=1){st.fly=null;f.then?.()}}
      else st.wild+=((st.hold?.06:.34)-st.wild)*(1-exp(-dt*1.6));
      const q=st.wild;for(let i=0;i<=N;i++){const u=i/N,v=u-.5,a=t*(4+9*q)-u*(4+3*q),amp=q*(.05+.20*u),y=amp*sin(a)+.03*q*sin(a*2.3)-st.droop*(1-q)*.9*v*v,z=amp*.75*cos(a*.83+1),tw=.5*q*sin(a*.7+u*3)+.12*sin(t*1.1+u*2);
        for(const k of [0,1]){const j=k*(N+1)+i,s=(k?-1:1)*W/2;p.setXYZ(j,v*L*(1-.10*q),y+s*cos(tw),z+s*sin(tw))}}
      p.needsUpdate=true;g.computeVertexNormals();m.position.set(st.x,st.y,st.z);m.rotation.set(0,st.yaw,q*.22*sin(t*1.7));void A;void B}};
}
// Everything loose that a gust finds on its way.
export function makeGust(paint,most=90){
  const o=new T.InstancedMesh(new T.PlaneGeometry(1,1),paint.make({rough:.9,own:0,lift:.02}),most),list=[],X=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),S=new T.Vector3(),C=new T.Color();o.frustumCulled=false;o.layers.mask=1;o.count=0;o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(most*3).fill(1),3);
  const tint=[0x5a3a1a,0x6a4a20,0x4a2c14,0xcfc6b0,0xd8d0bc,0x8a6a34];
  return {mesh:o,blow(x,y,z,dx,dz,n=5){for(let i=0;i<n&&list.length<most;i++){const paper=random()<.28;list.push({x:x+(random()-.5)*4,y:KERB+random()*.5,z:z+(random()-.5)*4,vx:dx*(3+5*random()),vz:dz*(3+5*random()),vy:.6+2*random(),t:0,life:2.6+2.4*random(),s:paper?.16+.10*random():.05+.05*random(),c:tint[paper?3+(random()*2|0):random()*3|0],a:random()*9,b:3+6*random()})}void y},
    tick(dt){let n=0;for(let i=list.length-1;i>=0;i--){const q=list[i];q.t+=dt;q.vy+=(-2.6+2.4*sin(q.t*3+q.a))*dt;q.x+=(q.vx+1.2*sin(q.t*2.4+q.a))*dt;q.z+=(q.vz+1.2*cos(q.t*2.1+q.a))*dt;q.y+=q.vy*dt;if(q.y<KERB+.01){q.y=KERB+.01;q.vy=.4+random()*1.1}q.vx*=exp(-dt*.28);q.vz*=exp(-dt*.28);if(q.t>q.life)list.splice(i,1)}
      for(const q of list){const k=min(1,(q.life-q.t)*2,q.t*5);Q.setFromEuler(E.set(q.a+q.t*q.b,q.a*2+q.t*q.b*.6,q.t*2));o.setMatrixAt(n,X.compose(P.set(q.x,q.y,q.z),Q,S.set(q.s*k,q.s*.78*k,1)));o.setColorAt(n++,C.setHex(q.c))}o.count=n;o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}};
}
// Flakes in a box that follows the eye. The nearest ones are out of focus.
export function makeSnow(stuff,{phone=false}={}){
  const n=phone?1500:3600,g=new T.BufferGeometry(),a=new Float32Array(n*3),b=new Float32Array(n*2);for(let i=0;i<n;i++){a[i*3]=random();a[i*3+1]=random();a[i*3+2]=random();b[i*2]=random();b[i*2+1]=random()}g.setAttribute('position',new T.BufferAttribute(a,3));g.setAttribute('kind',new T.BufferAttribute(b,2));
  const u={uTime:stuff.u.uTime,uScreen:stuff.u.uScreen,uGlow:stuff.u.uGlow,uSky:stuff.u.uSky,uHaze:stuff.u.uHaze,uMuch:{value:0},uBlow:{value:new T.Vector2(.5,.2)},uCam:{value:new T.Vector3()},uLight:{value:1}};
  const m=new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:u,
    vertexShader:`in vec2 kind;out float vA;out float vN;uniform float uTime,uMuch;uniform vec2 uScreen,uBlow;uniform vec3 uCam;
void main(){vec3 box=vec3(30.,17.,30.);float s=.7+.6*kind.x;vec3 q=position*box;q.y-=uTime*(.95+.65*kind.y);q.xz+=uBlow*uTime*(1.2+kind.x)+vec2(sin(uTime*(.7+kind.x)+kind.y*40.),cos(uTime*(.6+kind.y)+kind.x*40.))*(.35+.3*kind.y);
q=mod(q-uCam+box*.5,box)-box*.5+uCam;vec4 v=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;float d=-v.z;float far=1.-smoothstep(11.,15.,length(q.xz-uCam.xz));vN=smoothstep(2.6,.8,d);
gl_PointSize=clamp((.020*s+.030*vN)*projectionMatrix[1][1]*uScreen.y*.5/max(d,.25),1.2,46.);vA=step(kind.y*.999,uMuch)*far*step(.02,q.y)*(1.-.62*vN)*smoothstep(.2,.55,d);}`,
    fragmentShader:`precision highp float;in float vA,vN;out vec4 o;uniform vec3 uGlow,uSky;uniform float uLight;void main(){float r=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,mix(.35,.75,vN),r)*vA;if(k<.01)discard;o=vec4((uGlow*2.6+uSky*1.8+vec3(.075,.066,.056))*uLight,k*.85);}`});
  const o=new T.Points(g,m);o.frustumCulled=false;o.layers.mask=1;o.visible=false;o.renderOrder=20;let much=0;
  return {mesh:o,u,get much(){return much},set much(v){much=v},tick(dt,cam){const w=u.uMuch;w.value+=(much-w.value)*(1-exp(-dt*.35));o.visible=w.value>.004;u.uCam.value.copy(cam.position)},now(v){much=u.uMuch.value=v}};
}
