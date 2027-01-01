import * as T from 'three';
import {edges,nodes} from './plan.js';
import {shadeMaterial} from './shadows.js';
// The few who are still driving tonight. They keep to the right, slow down for
// the corners, and wait for a man with a handcart as long as they can stand it.
const {max,min,abs,hypot,sin,cos,PI,atan2,floor,exp,random}=Math,wrap=a=>atan2(sin(a),cos(a));
const rounds=[['mulry','perry','sevC','sev10','chr7','four10','fourC','fourP','four11','wav11'],['chr7','sevG','sevB','four_B','fourJ','fourCo','six4','sixWP','washB','washG','chrG'],['six4','six3','mac3','mac4']];
const lane={avenue:3.1,wide:2.2,street:1.15,narrow:.85,lane:0};
export function course(ids){
  const n=ids.length,L=ids.map((id,i)=>{const to=ids[(i+1)%n],e=edges.find(e=>e.from===id&&e.to===to||e.from===to&&e.to===id),a=nodes[id],b=nodes[to],l=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],k=lane[e?.kind]??1;return {u,a:[a[0]-u[1]*k,a[1]+u[0]*k],b:[b[0]-u[1]*k,b[1]+u[0]*k]}});
  const corner=L.map((p,i)=>{const q=L[(i+1)%n],c=p.u[0]*q.u[1]-p.u[1]*q.u[0];if(abs(c)<.12)return [(p.b[0]+q.a[0])/2,(p.b[1]+q.a[1])/2];const t=((q.a[0]-p.a[0])*q.u[1]-(q.a[1]-p.a[1])*q.u[0])/c;return [p.a[0]+p.u[0]*t,p.a[1]+p.u[1]*t]}),raw=[];
  for(let i=0;i<n;i++){const c=corner[i],p=corner[(i+n-1)%n],q=corner[(i+1)%n],lp=hypot(c[0]-p[0],c[1]-p[1]),lq=hypot(q[0]-c[0],q[1]-c[1]),turn=abs(wrap(atan2(q[1]-c[1],q[0]-c[0])-atan2(c[1]-p[1],c[0]-p[0]))),r=min(lp*.45,lq*.45,2+6.5*min(1,turn)),A=[c[0]+(p[0]-c[0])*r/lp,c[1]+(p[1]-c[1])*r/lp],B=[c[0]+(q[0]-c[0])*r/lq,c[1]+(q[1]-c[1])*r/lq];for(let k=0;k<=10;k++){const t=k/10;raw.push([0,1].map(j=>(1-t)**2*A[j]+2*t*(1-t)*c[j]+t*t*B[j]))}}
  const out=[],step=.8;let left=0;for(let i=0;i<raw.length;i++){const a=raw[i],b=raw[(i+1)%raw.length],l=hypot(b[0]-a[0],b[1]-a[1]);let s=left;while(s<l){out.push([a[0]+(b[0]-a[0])*s/l,a[1]+(b[1]-a[1])*s/l]);s+=step}left=s-l}
  const m=out.length,yaw=out.map((p,i)=>{const a=out[(i+m-2)%m],b=out[(i+3)%m];return atan2(b[0]-a[0],b[1]-a[1])}),bend=yaw.map((y,i)=>abs(wrap(yaw[(i+6)%m]-yaw[(i+m-2)%m])));return {out,yaw,bend,m,step};
}
export function makeTraffic(stuff,herds,{phone=false}={}){
  const list=[],paint=[0x0e1116,0x18222c,0x2a1512,0x20261e],who=[[0,'sedan',.05],[0,'taxi',.40],[0,'coupe',.74],[1,'van',.10],[1,'sedan',.58],[2,'taxi',.25]].slice(0,phone?4:6),paths=rounds.map(course);
  who.forEach(([k,kind,u],i)=>{const C=paths[k],e=herds[kind].add(0,0,0,0,1,kind==='taxi'?0xe8a50a:kind==='van'?0x1d3527:paint[i%4]);e.off=true;e.loose=true;list.push({C,e,s:u*C.m*C.step,v:0,pitch:0,wait:0,kind,x:0,z:0,yaw:0,seen:0})});
  // Light on the road in front, and a dark place that goes along underneath.
  const beam=new T.InstancedMesh(new T.PlaneGeometry(9,17,1,1).rotateX(-PI/2).translate(0,.03,11),new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{uRise:stuff.u.uRise},
    vertexShader:'out vec2 q;out vec3 vP;void main(){q=vec2(position.x,position.z);vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'precision highp float;in vec2 q;in vec3 vP;out vec4 pc_fragColor;uniform float uRise;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float z=q.y-2.6,a=0.;for(int i=0;i<2;i++){float x=q.x-(i==0?-.64:.64)*(1.+z*.02),w=.30+z*.17;a+=exp(-x*x/(w*w))*smoothstep(.2,3.,z)*exp(-z*.20)*1.4;}a*=.55+.9*n(vP.xz*2.7)*n(vP.xz*11.+3.);a*=smoothstep(17.,11.,z)*smoothstep(4.5,3.2,abs(q.x));pc_fragColor=vec4(vec3(1.,.82,.55)*a*.105*uRise,0.);}'}),who.length);
  const g=new T.BufferGeometry(),R=[1.55,1.05,.35].map((k,i)=>[k,[0,.62,.86][i]]),P=[],A=[],I=[];for(const [k,a] of R)for(let i=0;i<20;i++){const t=i/20*2*PI,c=cos(t),s=sin(t),f=1/max(abs(c),abs(s))**.8;P.push(c*f*.92*k,.02,s*f*2.42*(1+(k-1)*.42));A.push(a)}for(let r=0;r<2;r++)for(let i=0;i<20;i++){const a=r*20+i,b=r*20+(i+1)%20;I.push(a,b,a+20,b,b+20,a+20)}for(let i=1;i<19;i++)I.push(40,40+i,40+i+1);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('dark',new T.Float32BufferAttribute(A,1));g.setIndex(I);
  const sm=shadeMaterial(stuff.u);sm.vertexShader=sm.vertexShader.replace('modelMatrix*vec4','modelMatrix*instanceMatrix*vec4');sm.side=T.DoubleSide;const dark=new T.InstancedMesh(g,sm,who.length);for(const o of [beam,dark]){o.frustumCulled=false;o.layers.mask=1;o.renderOrder=3}beam.renderOrder=4;
  // Two eyes and two red sparks, seen through wet air.
  const n=who.length*4,hp=new Float32Array(n*3),hc=new Float32Array(n*4),hg=new T.BufferGeometry();hg.setAttribute('position',new T.BufferAttribute(hp,3));hg.setAttribute('glow',new T.BufferAttribute(hc,4));
  const eyes=new T.Points(hg,new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{uScreen:stuff.u.uScreen,uFog:stuff.u.uFog,uRise:stuff.u.uRise},
    vertexShader:'in vec4 glow;out vec3 vC;out float vS;uniform vec2 uScreen;uniform float uFog,uRise;void main(){vec4 v=viewMatrix*vec4(position,1.);float d=length(v.xyz);vS=mix(.28,1.,smoothstep(5.,16.,d));v.xyz*=1.-min(.30,d*.3)/d;gl_Position=projectionMatrix*v;gl_PointSize=min(uScreen.y*.5,glow.w*projectionMatrix[1][1]*uScreen.y/max(-v.z,.1));vC=glow.rgb*exp(-d*uFog)*smoothstep(.9,1.,uRise);}',
    fragmentShader:'precision highp float;in vec3 vC;in float vS;out vec4 pc_fragColor;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(.12,.04,r)*7.+(exp(-r*r*16.)*1.1+exp(-r*4.)*.35)*vS;a*=smoothstep(1.,.6,r);pc_fragColor=vec4(vC*a,0.);}'}));eyes.frustumCulled=false;eyes.renderOrder=21;eyes.layers.mask=3;
  const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(0,0,0,'YXZ'),V=new T.Vector3(),K=new T.Vector3(1,1,1),Z=new T.Matrix4().makeScale(0,0,0);let on=true;
  const at=(c,s)=>{const {out,yaw,m,step}=c.C,x=((s/step)%m+m)%m,i=floor(x),u=x-i,a=out[i],b=out[(i+1)%m];c.x=a[0]+(b[0]-a[0])*u;c.z=a[1]+(b[1]-a[1])*u;c.yaw=yaw[i]+wrap(yaw[(i+1)%m]-yaw[i])*u;return i};
  for(const c of list)at(c,c.s);
  let guest=null;
  return {list,meshes:[dark,beam,eyes],get on(){return on},set(k){on=k},
    // Somebody else's car gets the same lights and the same shadow for a while.
    lend(g){guest=g},
    // folk: everybody a driver has to look out for, as [x, z, radius].
    tick(dt,folk,eye,honk){
      list.forEach((c,j)=>{const {C}=c,i=at(c,c.s);let want=c.kind==='van'?5.6:7.2;for(let k=0;k<14;k+=2)want=min(want,7.4-4.6*min(1,C.bend[(i+k)%C.m]*1.1)+k*.12);
        let free=99;for(const [x,z,r] of folk){const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz>420)continue;for(let k=0;k<22;k+=2){const p=C.out[(i+k+2)%C.m];if(hypot(p[0]-x,p[1]-z)<1.25+r){free=min(free,k*C.step-2.2);break}}}
        for(const o of list)if(o!==c&&hypot(o.x-c.x,o.z-c.z)<16)for(let k=2;k<18;k+=2){const p=C.out[(i+k)%C.m];if(hypot(p[0]-o.x,p[1]-o.z)<2.0&&cos(o.yaw-c.yaw)>-.5&&(cos(o.yaw-c.yaw)>.5||j>list.indexOf(o))){free=min(free,k*C.step-6.4);break}}
        want=min(want,free<1.2?0:Math.sqrt(2*2.4*(free-1)));const old=c.v;c.v+=max(-5.2*dt,min(1.7*dt,want-c.v));if(c.v<.02)c.v=0;c.s+=c.v*dt;c.pitch+=(max(-1,min(1,(c.v-old)/max(dt,.001)/4))-c.pitch)*(1-exp(-dt*7));
        if(on&&c.v<.1&&free<9){c.wait+=dt;if(c.wait>2.6){c.wait=-3-5*random();honk?.(c)}}else if(c.v>1)c.wait=0;
        E.set(-.016*c.pitch+.0012*sin(c.s*3.1)*min(1,c.v),c.yaw,.0014*sin(c.s*2.3)*min(1,c.v));Q.setFromEuler(E);V.set(c.x,.004*sin(c.s*4.7)*min(1,c.v/3),c.z);M.compose(V,Q,K);c.e.m.copy(M);c.e.x=c.x;c.e.z=c.z;c.e.off=!on;const own=[c.x,c.z,c.yaw];if(guest&&!j){c.x=guest.car.x;c.z=guest.car.z;c.yaw=guest.car.yaw}const near=(on||guest&&!j)&&hypot(c.x-eye.x,c.z-eye.z)<150;
        M.makeRotationY(c.yaw).setPosition(c.x,0,c.z);beam.setMatrixAt(j,near?M:Z);dark.setMatrixAt(j,near?M:Z);const s=sin(c.yaw),k=cos(c.yaw),f=[s,k],r=[k,-s];for(let q=0;q<4;q++){const lr=q%2?.64:-.64,back=q>1,l=back?-2.22:2.02,o=(j*4+q)*3,w=(j*4+q)*4,h=back?.80:.80,see=max(0,((eye.x-c.x)*f[0]+(eye.z-c.z)*f[1])/(hypot(eye.x-c.x,eye.z-c.z)||1)*(back?-1:1));hp[o]=c.x+f[0]*l+r[0]*lr;hp[o+1]=h;hp[o+2]=c.z+f[1]*l+r[1]*lr;const p=near?(back?.05+.10*max(0,-c.pitch)+(c.v<.1?.08:0):.07+.42*see**5)*(see>0?1:0):0;hc[w]=p*(back?1:1);hc[w+1]=p*(back?.10:.84);hc[w+2]=p*(back?.06:.60);hc[w+3]=back?.55:1.0+1.6*see**6}[c.x,c.z,c.yaw]=own});
      beam.instanceMatrix.needsUpdate=dark.instanceMatrix.needsUpdate=true;hg.attributes.position.needsUpdate=hg.attributes.glow.needsUpdate=true;
    },
    // Out of the way of everything that rolls.
    push(x,z,r){for(const c of list){const dx=x-c.x,dz=z-c.z;if(abs(dx)>4||abs(dz)>4)continue;const s=sin(c.yaw),k=cos(c.yaw),u=dx*s+dz*k,w=dx*k-dz*s,a=2.55+r-abs(u),b=.95+r-abs(w);if(a>0&&b>0){if(b<a){const m=b*(w<0?-1:1);x+=k*m;z-=s*m}else{const m=a*(u<0?-1:1);x+=s*m;z+=k*m}}}return [x,z]}};
}

// Sal's own way of going somewhere: a stretch of road, and an eye that keeps
// up with the cab.
export function makeRide(herd,start,legs){
  let e=null,d=1e9;for(const q of herd.all)if(!q.loose){const k=hypot(q.x-start[0],q.z-start[1]);if(k<d){d=k;e=q}}const home={m:e.m.clone(),x:e.x,z:e.z},M=new T.Matrix4();let n=0,s=0,v=0,x=0,z=0,yaw=0,t=0;
  const road=legs.map((ids,i)=>{const p=[];for(let k=0;k<ids.length;k++){const a=nodes[ids[k]],b=nodes[ids[min(ids.length-1,k+1)]],o=nodes[ids[max(0,k-1)]],u=[b[0]-o[0],b[1]-o[1]],l=hypot(...u)||1,w=1.3;p.push([a[0]-u[1]/l*w,a[1]+u[0]/l*w])}
    if(!i){p[0]=[start[0],start[1]];const l=hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]),u=[(p[1][0]-p[0][0])/l,(p[1][1]-p[0][1])/l],a=nodes[ids[0]],b=nodes[ids[1]],m=hypot(b[0]-a[0],b[1]-a[1]),k=[(b[0]-a[0])/m,(b[1]-a[1])/m],q=(start[0]-a[0])*k[0]+(start[1]-a[1])*k[1]+9;void u;p.splice(1,0,[a[0]+k[0]*q-k[1]*1.0,a[1]+k[1]*q+k[0]*1.0])}const c=[];for(let k=1;k<p.length;k++){const [p0,p1,p2,p3]=[p[max(0,k-2)],p[k-1],p[k],p[min(p.length-1,k+1)]],l=hypot(p2[0]-p1[0],p2[1]-p1[1]),m=max(4,Math.round(l/.7)),T0=min(1,18/l);for(let j=0;j<m;j++){const u=j/m,near=u<T0?1-u/T0:u>1-T0?-(1-(1-u)/T0):0;void near;c.push([0,1].map(q=>{const a=p1[q]+(p2[q]-p1[q])*u;if(u<T0&&k>1){const w=(1-u/T0)**2*.25,back=p1[q]+(p0[q]-p1[q])*min(1,(T0-u)*l/hypot(p1[0]-p0[0],p1[1]-p0[1]));return a*(1-w)+w*back}if(u>1-T0&&k<p.length-1){const w=(1-(1-u)/T0)**2*.25,on=p2[q]+(p3[q]-p2[q])*min(1,(u-1+T0)*l/hypot(p3[0]-p2[0],p3[1]-p2[1]));return a*(1-w)+w*on}return a}))}}
    const S=[0];for(let k=1;k<c.length;k++)S.push(S[k-1]+hypot(c[k][0]-c[k-1][0],c[k][1]-c[k-1][1]));return {c,S,len:S[S.length-1]}});
  const at=(q)=>{const {c,S}=road[n];let i=1;while(i<c.length-1&&S[i]<q)i++;const u=max(0,min(1,(q-S[i-1])/(S[i]-S[i-1]||1)));return [c[i-1][0]+(c[i][0]-c[i-1][0])*u,c[i-1][1]+(c[i][1]-c[i-1][1])*u]};
  yaw=start[2];return {get car(){return {x,z,yaw,v}},next(){n=1;s=0;v=15;t=0;const a=at(0),b=at(3);yaw=atan2(b[0]-a[0],b[1]-a[1])},end(){e.m.copy(home.m);e.x=home.x;e.z=home.z},
    tick(dt){t+=dt;const R=road[n],left=R.len-s,want=n?max(2.2,min(15,left*.62)):16;v+=max(-9*dt,min(4.2*dt,want-v));s=min(R.len-.5,s+v*dt);const a=at(max(0,s-1.5)),b=at(min(R.len,s+2.2)),p=at(s);x=p[0];z=p[1];const y=atan2(b[0]-a[0],b[1]-a[1]);yaw+=wrap(y-yaw)*(1-exp(-dt*5));M.makeRotationFromEuler(new T.Euler(-.010*min(1,max(-1,(want-v)/6)),yaw,max(-.03,min(.03,wrap(y-yaw)*.10)),'YXZ')).setPosition(x,.004*sin(s*2.1),z);e.m.copy(M);e.x=x;e.z=z},
    // First from the back wheel, forwards into the lights; then from in front.
    shot(E,A,tall){const S=sin(yaw),K=cos(yaw),w=(a,b)=>[x+K*a+S*b,z-S*a+K*b],q=n?w(2.3+.25*sin(t*.5),6.4-.27*t):w(tall?1.7:1.95,-3.7+.22*t),l=n?w(-.15,.2):w(.2,7);E.set(q[0],n?.92+.05*t:1.18+.05*sin(t*.7),q[1]);A.set(l[0],n?1.0:1.25,l[1]);return [n,tall?62:n?46:54]}};
}
