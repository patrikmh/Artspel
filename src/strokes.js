import * as T from 'three';
// Loaded brush strokes on the ground. Each one is laid down from its first
// touch to its last, thick where the brush pressed, ragged where it ran dry,
// with several pigments side by side in the same bristles. Then it sinks back
// into the picture it came from.
const {sin,cos,hypot,PI,min,max,abs,floor,pow}=Math,TAU=2*PI;
const sat=v=>min(1,max(0,v));
const inside=v=>v<=.04045?v/12.92:pow((v+.055)/1.055,2.4);
// Pigments, not lights: each absorbs its share, so yellow over blue is green.
export function mixPigment(a,b,k,out=new T.Color()){
  const f=(p,q)=>{const x=max(.006,p),y=max(.006,q);return pow(x,1-k)*pow(y,k)};
  const A=a.isColor?a:new T.Color(a),B=b.isColor?b:new T.Color(b);
  const r=f(A.r,B.r),g=f(A.g,B.g),bl=f(A.b,B.b),m=max(A.r,A.g,A.b)*(1-k)+max(B.r,B.g,B.b)*k,h=max(r,g,bl,.001),q=1+(min(1.9,m/h)-1)*.62*4*k*(1-k);
  return out.setRGB(min(1,r*q),min(1,g*q),min(1,bl*q));
}
export function makeStrokes(scene,name,count,{fade=1.6,order=1}={}){
  const NX=14,NY=6,g=new T.InstancedBufferGeometry(),p=[],ix=[];
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){p.push(i/NX,j/NY*2-1,0);if(i&&j){const a=j*(NX+1)+i;ix.push(a-NX-2,a-1,a-NX-1,a-NX-1,a-1,a)}}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.instanceCount=count;
  const attr={};for(const [k,n] of [['place',4],['form',4],['time',4],['first',3],['second',3],['slope',3]]){attr[k]=new T.InstancedBufferAttribute(new Float32Array(count*n),n).setUsage(T.DynamicDrawUsage);g.setAttribute(k,attr[k])}
  attr.time.array.fill(-1e4);
  const uniforms={clock:{value:0},strength:{value:1},fogColor:{value:new T.Color(0x38528a)},fogDensity:{value:.0071},leave:{value:fade}};
  const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,
    // place: x y z angle · form: length width bend thickness · time: born, lay, life, seed · slope: dy/dx dy/dz lift
    vertexShader:`attribute vec4 place,form,time;attribute vec3 first,second,slope;uniform float clock,leave;
      varying vec2 vq;varying vec3 vA,vB;varying vec4 vt;varying float vz,vw;varying vec2 along;
      void main(){float age=clock-time.x,u=position.x,v=position.y;vq=vec2(u,v);vA=first;vB=second;
        float laid=clamp(age/max(.01,time.y),0.,1.),gone=clamp((age-time.z)/leave,0.,1.);vt=vec4(laid,gone,time.w,form.x/max(.01,form.y));vw=form.w;
        float press=.42+.58*pow(sin(3.14159*clamp(u*.80+.14,0.,1.)),.45),s=(u-.42)*form.x,a=place.w+form.z*(u-.4);
        vec2 mid=vec2(cos(place.w+form.z*(u-.4)*.5),sin(place.w+form.z*(u-.4)*.5))*s,n=vec2(-sin(a),cos(a));
        along=vec2(cos(a),sin(a));vec2 q=mid+n*v*form.y*.5*press;
        float body=(1.-v*v)*press*form.w*(1.-gone*.9);
        vec3 w=vec3(place.x+q.x,place.y+dot(slope.xy,q)+slope.z+body,place.z+q.y);
        vec4 e=viewMatrix*vec4(w,1.);vz=-e.z;gl_Position=(age<0.||gone>=1.)?vec4(2.,2.,2.,1.):projectionMatrix*e;}`,
    fragmentShader:`uniform vec3 fogColor;uniform float fogDensity,strength;varying vec2 vq;varying vec3 vA,vB;varying vec4 vt;varying float vz,vw;varying vec2 along;
      float h1(float n){return fract(sin(n*91.345+vt.z*47.17)*43758.5453);}
      float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h1(i.x+i.y*57.),b=h1(i.x+1.+i.y*57.),c=h1(i.x+(i.y+1.)*57.),d=h1(i.x+1.+(i.y+1.)*57.);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
      float ridge(vec2 q){return .60*n2(vec2(q.x*vt.w*.30,q.y*3.4))+.30*n2(vec2(q.x*vt.w*.42,q.y*7.5))+.10*n1(q.y*15.);}
      void main(){float u=vq.x,v=vq.y,lane=n1(v*7.+3.),fine=n1(v*19.);
        // The front of the wet stroke is as uneven as the brush that pulls it.
        float front=vt.x*1.28-.10*lane-.06*fine;if(u>front)discard;
        float edge=1.-smoothstep(.80+.15*n1(u*vt.w*.8+9.),.99,abs(v));
        float start=smoothstep(.02+.07*lane,.06+.08*fine+.05*lane,u-.03*v*v),dry=1.-smoothstep(.0,.12,u-.72-.34*fine+.12*lane);
        float a=edge*start*dry;
        // It leaves bristle by bristle, not as a sheet of glass.
        a*=1.-smoothstep(0.,.35,vt.y*1.35-ridge(vq)*.95);
        if(a<.03)discard;
        float r=smoothstep(.16,.84,ridge(vq)),e=.03,dv=smoothstep(.16,.84,ridge(vq+vec2(0.,e)))-r,du=smoothstep(.16,.84,ridge(vq+vec2(.02,0.)))-r;
        float load=smoothstep(.36,.64,lane*.6+.4*n2(vec2(u*2.2,v*2.6))+.12*(v));
        vec3 c=mix(vA,vB,load*.85);c*=.62+.74*r;c*=1.-.5*smoothstep(.62,.98,-v*sign(along.x+.001))*edge;c=mix(c,vB*1.25,.35*smoothstep(.62,.78,r));
        vec2 across=vec2(-along.y,along.x);float light=dot(normalize(vec3(-(across*dv*5.5+along*du*2.).x,.62,-(across*dv*5.5+along*du*2.).y)),normalize(vec3(.46,.78,-.42)));
        float wet=1.-smoothstep(.0,1.,vt.y);c*=.62+.52*light;c+=(.10+.20*c)*pow(max(0.,light),14.)*wet;
        c=mix(c,fogColor,1.-exp(-fogDensity*fogDensity*vz*vz));
        gl_FragColor=vec4(c,a*strength);
        #include <colorspace_fragment>
      }`});
  const mesh=new T.Mesh(g,material);mesh.name=name;mesh.frustumCulled=false;mesh.renderOrder=order;scene.add(mesh);
  let slot=0,dirty=false;
  return {mesh,uniforms,count,
    lay(o,at){
      const i=at??slot++%count,q=o.seed??(i*.618%1);
      attr.place.setXYZW(i,o.x,o.y,o.z,o.angle);attr.form.setXYZW(i,o.length,o.width,o.bend||0,o.thick??.03);attr.time.setXYZW(i,o.born,o.lay??.25,o.life,q);
      attr.first.setXYZ(i,o.a.r,o.a.g,o.a.b);attr.second.setXYZ(i,o.b.r,o.b.g,o.b.b);attr.slope.setXYZ(i,o.sx||0,o.sz||0,o.lift??.03);dirty=true;return i;
    },
    // Let a stroke go early.
    release(i,t){const n=attr.time.array,k=i*4;if(n[k]+n[k+2]>t){n[k+2]=t-n[k];dirty=true}},
    tick(t){uniforms.clock.value=t;if(dirty){for(const a of Object.values(attr))a.needsUpdate=true;dirty=false}},
    clear(){attr.time.array.fill(-1e4);dirty=true}};
}
export function slopeAt(stage,x,z,e=.22){
  return {y:stage.height(x,z),sx:(stage.height(x+e,z)-stage.height(x-e,z))/(2*e),sz:(stage.height(x,z+e)-stage.height(x,z-e))/(2*e)};
}
const cobalt=new T.Color(0x2f62b4),deep=new T.Color(0x16305f),chrome=new T.Color(0xf0b531),cream=new T.Color(0xf7eec2),green=new T.Color(0x4f8f66),orange=new T.Color(0xd9732c),violet=new T.Color(0x6a5bb0),sky=new T.Color(0x8fc0dc);
// The colours he would reach for beside the one that is already there.
export function neighbours(ground,k){
  const l=.2126*ground.r+.7152*ground.g+.0722*ground.b,warm=ground.r>ground.b*1.15,out=new T.Color(),two=new T.Color();
  const lift=warm?[chrome,cream,green,chrome]:[sky,cobalt,green,violet],accent=warm?[cobalt]:[chrome];
  const n=floor(k*97)%4;out.copy(ground).multiplyScalar(k<.45?.62:1.25).lerp(lift[n],.22+.3*((k*13)%1));
  two.copy(ground).lerp((k*31)%1<.09?accent[0]:lift[(n+1)%4],.42+.3*((k*7)%1));
  if(l<.03){out.lerp(deep,.4)}
  return [out,two];
}
// What her boots do to the paint she walks on.
export function makeStir(scene,stage){
  const ink=makeStrokes(scene,'Whirl of paint',230,{fade:2.6});const air=makeStrokes(scene,'Air closing',48,{fade:.7,order:4});air.uniforms.strength.value=.42;const pick=(a,k)=>a[min(a.length-1,floor(k*a.length))];let n=0,x0,z0,rest=0;const ground=new T.Color(),c=new T.Color();
  const r=()=>{n++;return abs(sin(n*12.9898)*43758.5453)%1};
  function dab(t,x,z,angle,length,width,bend,o={}){
    const s=slopeAt(stage,x,z);(stage.soil?.(x,z,ground))||ground.set(0x2b4a7c);
    let [a,b]=neighbours(ground,r());if(o.tint&&o.wet>0){a=mixPigment(a,o.tint,o.wet*.8);b=mixPigment(b,o.tint,o.wet)}
    ink.lay({x,z,...s,angle,length,width,bend,thick:.022+.02*r(),lift:.028+.012*r(),born:t+(o.wait||0),lay:o.lay||.22,life:o.life||(o.wet>.15?9:3.2)+2.6*r(),a,b,seed:r()});
  }
  function tick(t,x,z,footprints,speed=0,wet=null){
    if(x0===undefined){x0=x;z0=z}
    const X=x-x0,Z=z-z0,ds=hypot(X,Z),run=sat((speed-3)/3.2),o={tint:wet?.colour,wet:wet?sat(wet.load/26):0};
    if(ds<4&&ds>.0001){
      // The footfall presses the paint out to both sides and pulls some along.
      for(const f of footprints||[]){
        const h=Math.atan2(-cos(f.angle),-sin(f.angle)),fx=cos(h),fz=sin(h),side=f.side?1:-1,cx=f.x+fx*.03,cz=f.z+fz*.03,m=5+floor(3*run),first=h+PI*.55*side;
        // A small whirl round the footfall, like the ones round his stars.
        for(let i=0;i<m;i++){
          const ring=i%2,R=.2+.12*ring+.05*r()+.05*run,a=first+side*(i*TAU/m*.86+.3*r()),len=R*(1.05+.5*r()),dir=a+side*PI/2;
          dab(t,cx+cos(a)*R*1.1,cz+sin(a)*R*1.1,dir,len,.07+.035*r()-.012*ring,side*len/R*.95,{...o,wet:o.wet*(ring?.35:.75),wait:.03+i*.035,lay:.16});
        }
        // Loaded boots, and running ones, drag a tail behind the heel.
        if(o.wet>.15||run>.2)dab(t,f.x-fx*(.27+.1*r()),f.z-fz*(.27+.1*r()),h+PI+.3*(r()-.5),.24+.3*run+.12*r(),.075+.03*r(),side*.4*r(),{...o,wait:.05,lay:.12});
        if(run>.35)for(let i=0;i<2;i++)dab(t,f.x-fx*(.4+.3*r())+fz*(r()-.5)*.4,f.z-fz*(.4+.3*r())-fx*(r()-.5)*.4,h+PI+(r()-.5),.1+.07*r(),.04,.6*(r()-.5),{...o,wait:.1,lay:.07});
      }
      // Between the steps the ground itself turns after her, in its own rhythm.
      rest+=ds;const gap=.95;
      while(rest>gap){rest-=gap;const u=1-rest/ds||0,px=x0+X*sat(u),pz=z0+Z*sat(u),d=(.42+.5*r())*(r()<.5?-1:1),h=Math.atan2(Z,X),qx=px-sin(h)*d-cos(h)*.2,qz=pz+cos(h)*d-sin(h)*.2;
        const own=sin(qz*.54+qx*.17)*.44+cos(qx*.23)*.32;let turn=own-h;turn=Math.atan2(sin(turn),cos(turn));if(abs(turn)>PI/2)turn-=Math.sign(turn)*PI;
        dab(t,qx,qz,h+turn*.55,.46+.3*r(),.10+.05*r(),(d>0?.4:-.4)*(.5+r()),{wait:.05+.1*r(),lay:.4,life:3.2+2*r(),wet:0})}
    }else if(ds>=4)rest=0;
    if(ds<4&&t>before)draught(t,x,z,X/(t-before),Z/(t-before),speed);before=t;
    x0=x;z0=z;ink.tick(t);air.tick(t);
  }
  // Air is paint as well. When she runs, or stops short, it closes behind her
  // in a few pale strokes, and leaves turn over where it does.
  let before=0,vx=0,vz=0,gust=0,turnedAt=0;
  function draught(t,x,z,X,Z,speed){
    const dt=min(.1,t-before),ux=vx,uz=vz,k=1-Math.exp(-5*dt);vx+=(X-vx)*k;vz+=(Z-vz)*k;
    const v=hypot(vx,vz),jolt=hypot(vx-ux,vz-uz)/max(dt,.001);gust+=dt*(sat((v-2.6)/3)*7+sat((jolt-6)/16)*9);
    while(gust>1){gust--;const h=Math.atan2(vz,vx),s=r()<.5?-1:1,off=.3+.75*r(),back=.25+1.1*r(),y=.25+1.5*r(),X0=x-cos(h)*back-sin(h)*off*s,Z0=z-sin(h)*back+cos(h)*off*s;
      const [a,b]=pick([[0x8fbfe0,0xe9f2e4],[0x4f86c8,0x9fd0e8],[0xf0dc9a,0xfff6d8],[0x7fa7d8,0xcfe2ee],[0x3f6ab8,0x8fb8e2]],r());
      air.lay({x:X0,z:Z0,y:stage.height(X0,Z0)+y,sx:(r()-.5)*.2,sz:(r()-.5)*.2,angle:h+PI-.25*s,length:.5+.55*r()+.09*v,width:.04+.035*r(),bend:s*(.9+.8*r()),thick:.01,lift:0,born:t+.04*r(),lay:.2,life:.24+.18*r(),a:c.setHex(a).clone(),b:c.setHex(b).clone(),seed:r()})}
  }
  tick.clear=()=>{x0=undefined;rest=vx=vz=gust=0;ink.clear();ink.tick(0);air.clear();air.tick(0)};tick.ink=ink;return tick;
}
// The way there, painted a little ahead of her by a brush nobody sees. The
// strokes stay where they were put; behind her they dry into the ground.
const families={warm:[[0xf2b226,0xfff0a8],[0xe08a2a,0xf7cf55],[0xffd968,0xc9d58a],[0xc97a22,0xf0b531],[0xf6e6a0,0x7fb0c4]],
  blue:[[0x2c63b4,0x9fd4ee],[0x5aa2d6,0xe2f4f2],[0x1f4a94,0x6bb0dc],[0x86b9d8,0xf3e7ac],[0x3c7fc0,0xb9dfe0]],
  cool:[[0x7f9dc0,0xf7e6b4],[0xc7d3b0,0x6f96b8],[0xf2dfa0,0xfff8dc],[0x5f86ae,0xc9d8d2],[0xe9c872,0x9fbcc8]]};
export function makePaintedWay(scene,stage){
  const ink=makeStrokes(scene,'Path in oil',150,{fade:1.9,order:2}),A=new T.Color(),B=new T.Color(),soil=new T.Color();
  let path=[],total=0,done=0,laid=[],family='warm',seed=0;const at={x:0,z:0,dx:1,dz:0};
  const h=k=>abs(sin((k+seed)*78.233)*43758.5453)%1;
  function where(d){let j=1;while(j+1<path.length&&path[j].u<d)j++;const a=path[j-1],b=path[j],l=max(1e-5,b.u-a.u),u=(d-a.u)/l;at.dx=(b.x-a.x)/l;at.dz=(b.z-a.z)/l;at.x=a.x+(b.x-a.x)*u;at.z=a.z+(b.z-a.z)*u;return at}
  // Nearest place on the painted way, and how far off it she has strayed.
  function measure(x,z){let best=1e9,u=0;for(let j=1;j<path.length;j++){const a=path[j-1],b=path[j],dx=b.x-a.x,dz=b.z-a.z,q=sat(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)),d=hypot(a.x+dx*q-x,a.z+dz*q-z);if(d<best){best=d;u=a.u+(b.u-a.u)*q}}return {off:best,u}}
  const gap=.36;
  return {ink,measure,get length(){return total},
    follow(points,kind,t){for(const q of laid)ink.release(q.i,t+h(q.k)*.5);laid=[];path=points.map(q=>({x:q.x,z:q.z}));total=0;path[0].u=0;for(let j=1;j<path.length;j++)path[j].u=total+=hypot(path[j].x-path[j-1].x,path[j].z-path[j-1].z);done=2;family=kind;seed++},
    tick(t,u){
      const end=min(total-.5,u+17);let burst=0;
      while(done*gap<end&&burst<(u+17-done*gap>16?40:3)){
        const k=done++,d=k*gap;if(d<u+.9)continue;const p=where(d),side=k%3-1,wave=.17*sin(d*.95+seed)+side*(.17+.05*h(k));
        const x=p.x-p.dz*wave,z=p.z+p.dx*wave,s=slopeAt(stage,x,z),turn=.17*.95*cos(d*.95+seed),[a,b]=families[family][floor(h(k+.3)*5)];
        A.setHex(a);B.setHex(b);if(stage.soil?.(x,z,soil)){A.lerp(soil,.16);B.lerp(soil,.06)}
        const tip=sat((total-d)/3)*.55+.45;
        laid.push({k,d,i:ink.lay({x,z,...s,angle:Math.atan2(p.dz,p.dx)+turn+side*.16*(h(k+.7)-.3),length:.62+.34*h(k+.1),width:(.13+.07*h(k+.2))*tip,bend:-.5*side+.5*(h(k+.5)-.5),thick:.05,lift:.042,born:t+max(0,(d-u)*.06)*(burst>3?1:.2),lay:.34,life:1e6,a:A.clone(),b:B.clone(),seed:h(k+.9)})});burst++;
      }
      laid=laid.filter(q=>{if(q.d<u+.35){ink.release(q.i,t);return false}return true});ink.tick(t);
    },
    clear(){path=[];laid=[];total=done=0;ink.clear();ink.tick(0)}};
}
