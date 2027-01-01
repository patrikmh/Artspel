import {margins} from './margins.js';
import {places} from './story.js';
import * as T from 'three';
const {sin,cos,hypot,sqrt,min,max,abs,PI}=Math,turn=2*PI;
const mix=(x,y,k)=>x+(y-x)*k;
const sat=x=>max(0,min(1,x));
const smooth=x=>sat(x)**2*(3-2*sat(x));
const add=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z];
const mid=(a,b,t=.5)=>a.map((v,i)=>mix(v,b[i],t));
const palette=new Map();
function shade(c){
  if(c.isColor)return c;
  if(!palette.has(c))palette.set(c,new T.Color(c));
  return palette.get(c)
}
function tint(c,q){return shade(c).clone().multiplyScalar(q)}
// Each stroke has a shaded side, an illuminated ridge and a dragged, tapering end.
// Geometry is packed by subject (including the moving parts), never by brushmark.
export class Oil {
  constructor(map){
    this.map=map;this.p=[];this.c=[];this.i=[];this.u=[];
  }
  vertex(a,c,u,v,light=1){
    this.p.push(...a);
    const q=shade(c);
    this.c.push(q.r*light,q.g*light,q.b*light);
    if(this.map)this.u.push(u,v)
  }
  face(a,b,c,d,ink,tip=ink,s=1,t=.18){
    const j=this.p.length/3;
    this.vertex(a,ink,0,0);this.vertex(b,tip,s,0);
    this.vertex(c,tip,s,t);this.vertex(d,ink,0,t);
    this.i.push(j,j+1,j+2,j,j+2,j+3)
  }
  tri(a,b,c,ink,tip=ink){
    const j=this.p.length/3;
    this.vertex(a,ink,0,0);this.vertex(b,tip,.6,0);this.vertex(c,tip,.21,.23);
    this.i.push(j,j+1,j+2)
  }
  // A low, tapered paint ridge for ground cover. The hidden underside
  // is omitted. Two strips meet at a thin, illuminated brush ridge.
  skim(a,c,b,w,ink,n,aspect,tail=.21,tip=ink,base=.79){
    const dx=b[0]-a[0],dz=b[2]-a[2],r=w/(hypot(dx,dz)||1),X=dz*r,Z=-dx*r;
    const j=this.p.length/3,lit=shade(ink).clone().lerp(shade(tip),.5);
    this.vertex(add(a,-X*base,0,-Z*base),ink,0,0,.62);
    this.vertex(add(a,X*base,0,Z*base),ink,0,.18);
    this.vertex(add(c,-X,0,-Z),lit,.135,0,.56);
    this.vertex(add(c,0,aspect*w,0),lit,.135,.093,1.55);
    this.vertex(add(c,X,0,Z),lit,.135,.188,.84);
    this.vertex(b,tip,.324,.082,1.16);
    this.i.push(j,j+1,j+3,j,j+3,j+2,j+3,j+1,j+4,j+2,j+3,j+5,j+3,j+4,j+5)
  }
  // An oblique solid dab pulled from 'a' through 'c' and back onto 'b'.
  pull(a,c,b,w,ink,n=4,aspect=1,tail=.21,tip=ink,base=.79){
    const p0=this.p.length/3;
    let u=0;
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    let A=Math.abs(dy)>.72*hypot(dx,dz)?[.82,0,-.55]:[0,1,0];
    let q0=0,q1=0,q2=0;
    for(let i=0;i<=n;i++){
      const t=i/n,h=1-t,r=w*(h*base+t*tail+sin(t*PI)*.37);
      const x=h*h*a[0]+2*h*t*c[0]+t*t*b[0];
      const y=h*h*a[1]+2*h*t*c[1]+t*t*b[1];
      const z=h*h*a[2]+2*h*t*c[2]+t*t*b[2];
      if(i)u+=min(.46,hypot(x-q0,y-q1,z-q2)*.24);q0=x;q1=y;q2=z;
      const vx=(c[0]-a[0])*h+(b[0]-c[0])*t,vy=(c[1]-a[1])*h+(b[1]-c[1])*t,vz=(c[2]-a[2])*h+(b[2]-c[2])*t;
      const inv=1/(hypot(vx,vy,vz)||1);
      const x1=vy*A[2]-vz*A[1],y1=vz*A[0]-vx*A[2],z1=vx*A[1]-vy*A[0];
      const m=1/(hypot(x1,y1,z1)||1);
      const X=x1*m,Y=y1*m,Z=z1*m;
      A=[(Y*vz-Z*vy)*inv,(Z*vx-X*vz)*inv,(X*vy-Y*vx)*inv];
      const col=tip===ink?ink:shade(ink).clone().lerp(shade(tip),t);
      const j=this.p.length/3;
      for(let d=0;d<4;d++){
        const f=d===1?r:d===3?-r:0;
        const v=d===0?r*aspect:d===2?-r*aspect:0;
        this.vertex([x+X*f+v*A[0],y+Y*f+v*A[1],z+Z*f+v*A[2]],col,u,.053*d,d===0?1.39:d===2?.37:d===1?.93:.79);
        if(i){const o=(d+1)%4;this.i.push(j-4+d,j+d,j+o,j-4+d,j+o,j-4+o)}
      }
    }
    const e=this.p.length/3-4;
    this.i.push(p0,p0+1,p0+2,p0,p0+2,p0+3,e,e+1,e+2,e,e+2,e+3)
  }
  bar(a,b,r,c,aspect=1){
    this.pull(a,mid(a,b),b,r,c,1,aspect,1,c,1)
  }
  mesh(parent,name){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
    if(this.map)geo.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));
    geo.setIndex(this.i);
    const obj=new T.Mesh(geo,new T.MeshBasicMaterial({map:this.map??null,vertexColors:true,side:T.DoubleSide}));
    obj.name=name;parent.add(obj);
    this.c=this.p=this.i=this.u=null;return obj
  }
}
function random(seed){
  const r=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  r.pick=A=>A[Math.floor(r(0,A.length))];return r
}
function animated(obj){
  const pos=obj.geometry.attributes.position;
  pos.setUsage(T.DynamicDrawUsage);
  obj.frustumCulled=false;
  return {pos,basis:pos.array.slice()}
}
// Luminous cores and concentric, imperfect tracks of yellow against cobalt.
function fire(batch,O,r,n,ring=0,cyan=false){
  const [x,y,z]=O,angle=ring*turn;
  const point=(k,a)=>[x+r*k*cos(a)*cos(angle),y+r*k*sin(a),z+r*k*cos(a)*sin(angle)];
  for(let i=0;i<n;i++){
    const a=turn*i/n,b=turn*(i+1)/n;
    batch.tri(O,point(.68,a),point(.68,b),0xfffbe2,cyan?0x95e2ff:0xffe98a);
    batch.face(point(.67,a),point(.67,b),point(.94,b),point(.94,a),cyan?0x6bbccc:0xffd747,0xfffcab);
    batch.face(point(1.05,a),point(1.05,b),point(1.18,b),point(1.18,a),cyan?0x477ac2:0xde900c,0xfff69c);
    if(i%4!==0)batch.face(point(1.28,a),point(1.28,b),point(1.36,b),point(1.44,a),cyan?0xcffcf3:0xfff7a8)
  }
}
function field(parent,{height,pigment}){
  const R=random(223847),pick=R.pick;
  const ochre=[0xffd240,0xe5ae23,0xffea65,0xe98816,0xffcf2c,0xbba02a,0xeccf4b,0xffbd36],road=[0xb97941,0x936337,0xe48632,0xc65823];
  const rock=new Oil(pigment),grain=new Oil(pigment),tops=new Oil(pigment),corn=[];
  const h=(x,z)=>height(-79+x,-16+z)-parent.position.y;
  // Three russet tracks split into the field. The wheat heads follow the
  // local slope but the path stays bare enough to frame the visitor.
  function path(x,z){
    return min(abs(z+.92*sin(x*.31)),abs(x*.79+z+.23*sin(z)),abs(x*.5-z-.53*sin(x*.78)))
  }
  const floor=(x,z,off)=>[x+.131*sin(z*.635),h(x,z)+off,z+.188*sin(x*.617)];
  for(let i=-21;i<=21;i++)for(let j=-18;j<=18;j++){
    if(hypot(i/20,j/17)>1+R(-.12,.18))continue;
    const d=path(i,j);
    const c=d<.724?pick(road):d<1.4?pick([0x635728,0x48702b,0x888c24]):pick(ochre);
    rock.face(floor(i-.59,j-.59,.047),floor(i+.59,j-.59,.047),floor(i+.59,j+.58,.047),floor(i-.58,j+.58,.047),tint(c,.76),c,.62,.48);
    for(let k=0;k<2;k++){
      const x=i+R(-.37,.37),z=j+R(-.44,.44),dx=R(.35,1.55),dz=R(-.21,.38);
      rock.skim(floor(x,z,.074),floor(x+dx*.61,z+dz*.7,.102),floor(x+dx,z+dz,.066),R(.06,.17),d<1.13?pick(road):pick(ochre),2,.18)
    }
  }
  for(let i=0;i<1650;i++){
    const x=R(-18,17),j=i%3,z=(j===0?-.92*sin(x*.31):j===1?-.79*x:.5*x)+R(-.99,.99);
    const k=j===0?-.285*cos(x*.31):j===1?-.79:.5;
    const c=pick([0x713625,0xd18c33,0xe3aa49,0xbe5627,0x925332,0x7f4a21,0x7c4328,0x78442c]);
    const r=R(.28,1.26),a=floor(x,z,.123),b=floor(x+r,z+k*r+.07,.122),d=add(mid(a,b),.046,.058,-.073);
    rock.skim(a,d,b,R(.056,.136),c,2,.19,.09,tint(c,.83),.54)
  }
  rock.mesh(parent,'The three paths of the earth');
  for(let i=0;i<9800;i++){
    const x=R(-20,19),z=R(-17,17);
    if(hypot(x*.053,z*.061)>R(.77,1.19))continue;
    const d=path(x,z);
    if(d<R(.35,1.09)||hypot(x,z)<2.13)continue;
    const y=h(x,z),k=R(.58,1.12)*(.86+.16*sin(.7*z+.62*x))*(.36+.64*sat(d-1.09));
    const dx=.18*k+.18*k*cos(.34*x-.5*z),dz=.14*k*sin(.62*z+.28*x);
    const root=[x,y+.01,z],tip=add(root,dx,k,dz),c=pick(ochre);
    const width=R(.024,.068);
    const span=[dz*.46+width*.51,0,width];
    const b=grain.p.length/3;
    const heel=pick([0x78531e,0x734a1f,0x526324,0xb06318]);
    grain.face(root,tip,add(tip,...span),add(root,...span),heel,c,.81,.053);
    if(i%3===0)grain.tri(add(root,.01,.037,.012),add(tip,-.14,.017,-.15),add(tip,.05,-.27,.023),0x6a640c,0xeca821);
    const light=pick([0xffea62,0xfff09d,0xf5c82b]);
    // Break the line at each ear. Split the tips along the direction of
    // the wind and let the occasional awn catch the light edge-on.
    const sway=.066*sin(5*x+z*2),lean=.095+.61*dx+.088*cos(z*3.1+x);
    const head=add(tip,lean,.265+sway,dz*.46),heart=mid(tip,head,.49);
    const l=add(heart,-.061,.012,-.043),r=add(heart,.073,-.026,.041);
    const foot=add(tip,-.031,-.018,-width*.31);
    grain.face(foot,l,add(head,-.015,.043,-.043),head,heel,light,.68,.086);
    grain.tri(foot,head,r,c,light);
    if(i%3===0){
      grain.tri(l,add(head,-.031,.15,-.065),add(heart,.032,.011,-.014),0xbc7013,light);
      for(let j=0;j<3;j++){
        const a=mid(tip,head,j*.22+.09),b=add(a,lean*.41,.139,-.086);
        grain.tri(a,b,add(a,.051,.041,.013),0x823c16,light)
      }
    }
    corn.push([b,grain.p.length/3,x,z,y,k]);
  }
  const stalks=animated(grain.mesh(parent,'Ochre in a headwind'));
  let lastWave=-100;
  // Broad ridged paint laid across the tops, in the direction of the wind.
  for(let i=0;i<870;i++){
    const x=R(-17,18),z=R(-15,15);if(path(x,z)<1.55)continue;
    const y=h(x,z)+R(.53,.804);
    tops.pull([x,y,z],[x+.28,y+.18,z-.06],[x+.51,y+.18,z+.07],.071,pick(ochre),2,.85,.11,0xffe264)
  }
  tops.mesh(parent,'Ears of wheat');
  const feather=new Oil(),flock=[];
  for(let i=0;i<47;i++){
    const b=feather.p.length/3;
    const size=R(.33,.72),x=R(-22,-1.23),z=R(-13,13),y=R(2.16,4.7);
    feather.pull([0,0,-size*.49],[0,.081,size*.02],[0,0,size*.41],size*.134,0x120f1c,3,1,.41,0x040818);
    feather.tri([0,.034,-size*.4],[.056,-.015,-size*.68],[-.059,.024,-size*.68],0x121121,0x070817);
    const wing=feather.p.length/3;
    for(const d of [-1,1]){
      const elbow=[size*d*.54,.054,size*.047],tip=[size*d,.16,-size*.14];
      feather.face([0,0,-size*.14],elbow,add(elbow,-.031*d,.021,-size*.23),[0,0,-size*.39],0x08091a,0x151527);
      feather.tri(elbow,tip,add(elbow,-.03*d,.01,-size*.25),0x0b1021,0x020611);
      for(let j=0;j<3;j++)feather.tri(elbow,add(tip,-j*.061*d,0,-j*.058),add(elbow,-.04,.01,-size*.198),0x131123,0x050713);
    }
    flock.push({b,wing,e:feather.p.length/3,x,y,z,size,a:R(0,turn),freq:R(.42,.79)});
  }
  const birds=animated(feather.mesh(parent,'Crows over the field'));
  // Wheat parts for somebody walking through and closes slowly after her.
  const lean=new Float32Array(corn.length*2);
  return (t,q,cam,d,dt,reduced,who)=>{
    if(t>lastWave&&t-lastWave<(d>32?.09:.022))return;
    const gone=min(.1,max(0,t-lastWave)),wx=who?who.x-parent.position.x:1e4,wz=who?who.z-parent.position.z:1e4,near=d<22;
    lastWave=t;let row=0;
    const dst=stalks.pos.array,old=stalks.basis;
    for(const [b,e,x,z,y,k] of corn){
      const wave=sin(1.94*t+x*.82+z*.51)+.45*cos(2.65*t+x*.76-z*1.07);
      const wind=wave*(.089+.12*q);
      let ex=0,ez=0;
      if(near){const X=x-wx,Z=z-wz,l=hypot(X,Z),w=l<1.2?1-smooth((l-.15)/1.05):0,k=1-Math.exp(-gone*(w?13:1.7)),o=row*2;lean[o]+=(w*X/max(l,.1)-lean[o])*k;lean[o+1]+=(w*Z/max(l,.1)-lean[o+1])*k;ex=lean[o]*.62;ez=lean[o+1]*.62}
      row++;const drop=.5*(ex*ex+ez*ez);
      for(let i=b*3;i<e*3;i+=3){
        const f=sat((old[i+1]-y)/k);
        dst[i]=old[i]+f*(wind+ex);
        dst[i+1]=old[i+1]-f*(wind*.19+drop);
        dst[i+2]=old[i+2]+f*(wave*.068+ez)
      }
    }
    stalks.pos.needsUpdate=true;
    const P=birds.pos.array,B=birds.basis;
    for(const {b,wing,e,x,y,z,a,freq} of flock){
      const phase=t*freq+a,theta=phase*.55;
      const returner=b===0,go=returner?-1:1;
      const cx=x+sin(theta)*5.1-4*q*go;
      const cy=returner?2.16+1.63*q:y+.44*sin(1.1*phase)+q*(3.46+2.32*sin(a));
      const cz=returner?-1.31+.83*cos(theta):z+cos(theta)*4.84;
      const flap=.77*sin(phase*11.54),roll=sin(theta)*.33;
      for(let i=3*b;i<e*3;i+=3){
        const r=B[i],v=B[i+1]+r*roll+(i>=3*wing?abs(r)*flap:0),d=B[i+2];
        P[i]=cx+r*sin(theta)-d*cos(theta);
        P[i+1]=cy+v;P[i+2]=cz+r*cos(theta)+d*sin(theta)
      }
    }
    birds.pos.needsUpdate=true
  }
}

// A giant tripod holds an unfinished armillary sphere. Its planets are built
// of paint floating in separate counter-rotating planes, not a sky decal.
function observatory(parent,{height,pigment}){
  const R=random(192),pick=R.pick,wood=new Oil(pigment),metal=new Oil(),tilts=[];
  const h=(x,z)=>height(x-28,z-79)-parent.position.y;
  const gold=[0xffd24f,0xe68c27,0xd18d35,0xdb9d2c,0xffd573,0xc67316];
  const blue=[0x142369,0x3661ad,0x467c96,0x193369,0x213765,0x1d408d,0x7abcd3];
  const timber=[0x491e1d,0x2d1f39,0x8e4a24,0xbe6d24,0xc18432],midnight=0x071637;
  const O=[0,5.22,-6.59], hub=[0,2.31,-6.59];
  const foot=(x,z)=>[x,h(x,z)-.35,z];
  const axis=[[-2.63,-5.28],[2.66,-5.28],[.09,-8.47]];
  for(let j=0;j<axis.length;j++){
    const [x,z]=axis[j],a=foot(x,z);
    const top=add(hub,j===2?0:.18*Math.sign(x),0,j===2?-.18:.08);
    wood.pull(a,mid(a,top),top,.21,midnight,1,1.52,.83,timber[0],1.2);
    wood.pull(add(a,0,.03,.13),add(mid(a,top),0,.19,.16),add(top,.009,.038,.128),.18,timber[3],2,1.12,.8,0xb36d23,1.1);
    for(let i=0;i<5;i++){
      const off=R(-.128,.128),t=R(0,.41);
      wood.bar(add(mid(a,top,t),off,0,.259),add(mid(a,top,R(.66,.993)),off,.03,.27),R(.012,.036),pick(timber))
    }
    for(const t of [.09,.73,.77,.94])metal.bar(mid(a,top,t),mid(a,top,t+.035),.298,pick(gold),1.26)
  }
  wood.bar([-2.63,.69,-5.66],[2.66,.69,-5.66],.13,0x5d3633);
  wood.bar([-2.61,.78,-5.56],[2.66,.78,-5.56],.045,0xffba39);
  for(const [d,c] of [[.28,midnight],[.185,0x7d4a25],[.102,0xffc553]]){
    wood.bar([0,.27,-6.66+d*.55],[0,2.92,-6.66+d*.55],d,c)
  }
  for(const side of [-1,1]){
    const a=add(hub,side*.084,-1.07,0);
    wood.pull(a,[side*3.47,2.05,-6.6],add(O,side*3.4,.15,0),.21,0x792a22,21,1,.6,0xc38631);
    metal.pull(add(a,0,.17,.13),[side*3.27,2.23,-6.47],add(O,side*3.37,.15,.13),.04,0xffd965,21,1,.84)
  }
  for(let j=0;j<3;j++){
    const r=2.93+.126*j,col=[0x15244f,0xb67721,0xffcf48][j];
    const point=(a,s)=>add(O,cos(a)*s,sin(a)*s,.065*j);
    for(let i=0;i<78;i++){
      const a=i/78*turn,b=(i+1)/78*turn;
      wood.pull(point(a,r),point((a+b)*.5,r+.02),point(b,r),j===0?.172:j===1?.121:.058,col,2,1.54,1,col,1);
      if(j===2){
        metal.bar(point(a,r+.008),point(a,r+(i%6?.127:.31)),i%6?.015:.049,pick(gold),1.32);
        if(i%6===0)fire(metal,point(a,r+.36),.086,9,0,i%3===0)
      }
    }
  }
  // Observatory floor. The names of stars are deliberately absent.
  for(let i=0;i<87;i++){
    const a=i/87*turn,b=a+turn/86,p=(k,r)=>[r*cos(k),h(r*cos(k),r*sin(k))+.053,r*sin(k)];
    wood.face(p(a,.02),p(b,.02),p(b,3.54),p(a,3.54),0x071328,pick(blue));
    for(let j=0;j<4;j++){
      const r=[.63,1.62,3.13,3.44][j];
      metal.bar(add(p(a,r),0,.035,0),add(p(b,r),0,.035,0),.014,j<2?0xb5ab65:pick(gold))
    }
    if(i%3===0)metal.bar(add(p(a,2.87),0,.051,0),add(p(a,3.24),0,.05,0),.031,pick(gold))
  }
  wood.mesh(parent,'An easel of chestnut');metal.mesh(parent,'The dial of the star house');
  const arms=new Oil(pigment),stars=new Oil();
  for(let j=0;j<256;j++){
    const theta=R(0,turn),r=R(.13,2.76),length=R(.19,.62)/max(.37,r)*1.6;
    const P=t=>[(r-.109*t)*cos(theta+length*t),(r-.109*t)*sin(theta+length*t),R(-.34,-.22)+.114*r];
    const c=r<.65||j%14===0?pick(gold):pick(blue);
    arms.pull(P(0),P(.55),P(1),R(.029,.119),c,4,1.26,.15,tint(c,1.54))
  }
  for(let k=0;k<4;k++){
    const arc=new Oil(),r=1.36+k*.44,planet=[.41,.24,.31,.16][k];
    const point=a=>[r*cos(a),r*sin(a),0];
    for(let i=0;i<52;i++){
      const a=i/52*turn,b=a+turn/51.9;
      arc.bar(point(a),point(b),k%2?.021:.033,k%2?0xffce68:0xc2ecfa)
    }
    fire(arc,point(.45+k*1.14),planet,27,0,k%2===0);
    fire(arc,point(2.94+k*1.32),planet*.34,14,0,false);
    const orbit=arc.mesh(parent,'Wandering stars');orbit.position.set(...O);
    tilts.push(orbit)
  }
  fire(stars,[0,0,.36],.564,28);
  for(let i=0;i<53;i++){
    const a=i/53*turn,r=R(.78,1.53);
    stars.pull([.48*cos(a),.48*sin(a),.265],[r*.89*cos(a+.23),r*.89*sin(a+.23),.42],[r*cos(a+.69),r*sin(a+.69),.235],R(.019,.074),pick(gold),4,.89,.075,0xfff0a0)
  }
  const pearl=new Oil();fire(pearl,[0,0,0],.18,13,0,true);
  const comet=pearl.mesh(parent,'A star out of its orbit');
  const rotor=arms.mesh(parent,'The whirl between the circles'),sun=stars.mesh(parent,'The last star');
  rotor.position.set(...O);sun.position.set(...O);
  return (t,q)=>{
    const d=1.86+q*3.22,theta=t*.32+q*.77;
    comet.position.set(O[0]+d*cos(theta),O[1]+d*sin(theta)*.6,O[2]+2.16+q);
    rotor.rotation.z=t*.075+q*2.7;
    rotor.scale.setScalar(1-.062*q);
    sun.rotation.z=-t*.083-3.74*q;
    sun.scale.setScalar(.68+.48*q+.042*sin(t*2.14));
    for(const [i,o] of tilts.entries()){
      o.rotation.order='ZXY';
      o.rotation.z=.62*i+.088*t*(i%2?-1:1)+q*(i+1)*1.42;
      o.rotation.x=(.92+.19*cos(t*.256+i*1.8))*(1-q*.69);
      o.rotation.y=.27*sin(.128*t+i)
    }
  }
}

// Port at the bend in the Rhône. The roofs are intentionally narrow and
// slant against one another. Each window paints a broken, vertical shimmer.
function harbour(parent,{height,pigment}){
  const R=random(92131),pick=R.pick;
  const quay=new Oil(pigment),harbour=new Oil(pigment),gold=new Oil(),water=new Oil(),lamps=[];
  const y=.027-parent.position.y;
  const blues=[0x132d53,0x0d1d49,0x27558b,0x123466,0x233d68,0x286689,0x2a4c73];
  const amber=[0xffed86,0xf5c63a,0xffd671,0xffdf63,0xe68c23,0xffd726],night=0x081332;
  const wood=[0x605031,0x9e5831,0x905731,0xb17539,0x613830,0x694e37];
  const scarlet=[0x935426,0x761f1a,0x602332,0x943817,0x44202b];
  const line=(x,u,z,w,c)=>harbour.bar([x,u,z-w*.5],[x,u,z+w*.5],.059,c);
  let edge=-41;
  function light(x,u,z,r){
    fire(gold,[x,u,z],r,12,.25);
    lamps.push([x,z,r,u])
  }
  for(let i=0;edge<29;i++){
    const d=min(30-edge,R(1.81,4.24)),z=edge+d/2,x=R(47.33,48.26),h=R(3.43,5.29)+(i%7===2?2.08:0),peak=R(.9,1.98);
    const front=(t,v)=>[x,v,z+d*t],A=front(-.5,h),B=front(.5,h-.04),C=front(R(-.13,.14),h+peak);
    const wall=pick(blues),col=pick(scarlet);
    harbour.face(front(-.5,y),front(.5,y),B,A,night,wall,d*.28,h*.23);
    harbour.tri(A,B,C,wall,tint(wall,1.62));
    for(const k of [A,B]){
      harbour.face(k,C,add(C,4.11,0,0),add(k,4.11,0,0),col,tint(col,.53));
      harbour.bar(k,C,.122,0x131734);
      harbour.bar(add(k,-.114,.061,0),add(C,-.115,.071,0),.026,0xff9d36)
    }
    const levels=Math.floor(h/1.49);
    for(let j=0;j<levels;j++){
      const high=h-(j+1)*1.265+.135;
      for(let k=0;k<3;k++){
        const w=d*.083,u=k/3-.331,Z=z+u*d;
        const lit=R()>.46;
        harbour.face([x-.056,high-.12,Z-w],[x-.056,high+.77,Z-w],[x-.056,high+.77,Z+w],[x-.056,high-.12,Z+w],night);
        if(lit){
          const c=pick(amber);
          gold.face([x-.13,high,Z-.64*w],[x-.13,high+.606,Z-.64*w],[x-.13,high+.606,Z+w*.73],[x-.13,high,Z+w*.73],c,0xfff8b1)
        }
      }
      line(x-.09,high-.16,z,d,pick(blues))
    }
    harbour.bar(add(C,0,-.27,.39),add(C,0,.329,.39),.12,night);
    if(i%3===0)light(x-.69,.795,z-.31,R(.149,.266));
    if(i%4===0){
      const a=[x+1.6,h*.68,z+.26*d],b=add(a,0,R(3,5),0);
      harbour.bar(a,b,.646,pick(blues));
      harbour.pull(b,add(b,.042,1.59,0),add(b,.01,4.32,.2),.82,night,4,1,.05,0x1d3d5c,1.08);
      fire(gold,add(b,-.742,-.515,0),.19,7,.25)
    }
    edge+=d
  }
  for(let i=0;i<34;i++){
    const z=-41+i*2.087,x=46.02+cos(z*.26)*.65;
    harbour.bar([x,y+.24,z],[x+.07,y+.28,z+2.17],.34,0x0b2041);
    harbour.bar([x,y+.53,z],[x+.07,y+.58,z+2.14],.053,pick(wood));
    if(i%3!==0)continue;
    harbour.bar([x,y,z],[x,1.5,z],.086,night);light(x-.08,1.544,z,R(.22,.313))
  }
  harbour.mesh(parent,'The last lamps of the town');
  const deck=.52-parent.position.y;
  for(let j=0;j<27;j++){
    const x=3.7+j*.289,dx=.276;
    const c=pick(wood),d=1.061+.04*sin(j*4.74);
    const p=(u,v)=>[x+u,deck-.012*cos(j*2.13),v];
    quay.face(p(0,-d),p(0,d),p(dx,d),p(dx,-d),c,tint(c,.86),.83,.21);
    quay.face(p(0,-d),p(0,d),add(p(0,d),0,-.19,0),add(p(0,-d),0,-.19,0),tint(c,.45),night);
    for(let k=0;k<3;k++){
      const u=R(.04,.249),z=R(-1,.03);
      quay.bar(add(p(u,z),0,.013,0),add(p(u+.02,z+R(.37,1)),0,.017,0),.009,pick([0xffc478,0xba8144,0x241d2a]))
    }
    for(const d of [-1,1])quay.bar(p(.061,.88*d),p(.091,.88*d),.019,night)
  }
  for(const d of [-1,1]){
    quay.bar([3.74,deck-.121,1.012*d],[11.52,deck-.125,1.012*d],.123,0x53402f);
    for(let j=0;j<5;j++){
      const x=4+j*1.824,z=d*1.148,b=[x,y-.45,z],a=[x+.046,.728,z+.041*d];
      quay.bar(b,a,.122,night);
      quay.bar(add(b,-.094,0,0),add(a,-.087,-.044,.01),.05,0x9a6636);
      for(let k=0;k<4;k++)quay.bar(add(a,0,-.28+.061*k,0),add(a,0,-.243+.061*k,0),.154,k%2?0x704231:0xea9d45);
      if(j<4)quay.pull(add(a,0,-.152,0),add(a,.84,-.628,.076),add(a,1.824,-.171,0),.031,0x9e7644,6,1,.8,0x9f6a38,1)
    }
  }
  function gaslight(x,z,top){
    const base=height(x+78,z-41)-parent.position.y;
    const a=[x,top,z];
    quay.bar([x,base-.29,z],a,.092,night);
    quay.bar([x-.066,base-.09,z+.026],add(a,-.066,0,.03),.023,0xd38728);
    for(const v of [-.32,-.28,.28,.31])quay.bar(add(a,0,v,0),add(a,0,v+.046,0),v>0?.306:.226,0x352537);
    quay.pull(add(a,0,.34,0),add(a,0,.44,0),add(a,0,.7,0),.274,0x10233d,3);
    for(let i=0;i<4;i++){
      const A=turn*i/4,B=turn*(i+1)/4,pt=(a,h)=>add([x,top,z],cos(a)*(.255+.11*h),h,sin(a)*(.255+.11*h));
      gold.face(pt(A,-.27),pt(B,-.27),pt(B,.28),pt(A,.28),0xffbb29,0xffffae);
      quay.bar(pt(A,-.27),pt(A,.28),.027,night)
    }
    light(x-.246,top,z,.282)
  }
  gaslight(3.56,-1.62,2.52);gaslight(11.25,1.151,1.48);
  for(const s of [-1,1])for(let i=0;i<114;i++){
    const z=s*R(2.51,12.41),x=R(4.62,6.43),b=height(78+x,-41+z)-parent.position.y;
    const a=[x,b,z],t=R(.29,1.18),dx=R(-.15,.41);
    quay.pull(a,add(a,.17,t*.7,-.02),add(a,dx,t,.07),.047,pick([0x94702b,0x466235,0x152535,0x254437]),2,.49,.048,0xc0ad51);
    if(i%5===0)quay.bar(add(a,dx,t-.114,.04),add(a,dx+.082,t+.135,.074),.04,0xa86b2e)
  }
  quay.mesh(parent,'The creaking jetty');
  // Groups turn on in succession, following the line of the wharf.
  const cityLights=gold.mesh(parent,'Gaslight');
  const lights=new Oil(),bulbs=[];
  for(const [x,z,r,u] of lamps){
    if(x<33)continue;
    const start=lights.p.length;
    fire(lights,[x-.057,u,z],r*1.17,12,.25);
    bulbs.push({start,end:lights.p.length,x:x-.057,z,y:u,offset:.71*sat((z+46)/78)})
  }
  const plumes=animated(lights.mesh(parent,'The lanterns are lit one after another'));
  const glimmer=new Oil();
  for(const [x,z,r,u] of lamps) {
    const k=r*(x>32?R(2.31,4.07):1.81),c=pick(amber);
    const o=[x-.072,u,z];
    for(let i=0;i<15;i++){
      const a=i/15*turn,b=a+turn/15;
      const P=(u,r)=>add(o,0,r*cos(u),r*sin(u));
      glimmer.face(P(a,k*.38),P(b,k*.38),P(b,k),P(a,k),c,tint(c,.02))
    }
  }
  const warm=glimmer.mesh(parent,'Light at dusk');
  warm.material.transparent=true;warm.material.opacity=.161;warm.material.blending=T.AdditiveBlending;warm.material.depthWrite=false;warm.material.forceSinglePass=true;
  for(const [x,z,r] of lamps)for(let k=0;k<57;k++){
    const f=R()**.88,L=x>33?min(36,31+39*r):4.4;
    const j=x-f*L,w=.24+.36*sin(1.1*x+z*2.28)**2+f*.42;
    const Z=z+w*R(-1,1),len=R(.12,1.64)*(.32+.72*f);
    const c=pick(amber),dy=y+.059+R(.02,.056);
    if(j<7||abs(Z)>34&&j<13)continue;
    water.tri([j,dy,Z-.5*len],[j,dy,Z+.5*len],[j+.18,dy+.036,Z+.34*len],tint(c,1-.48*f),0xe2be48)
  }
  const flicker=water.mesh(parent,'Broken reflections'),blink=animated(flicker);
  const flotilla=[];
  for(const [x,z,s,a] of [[8.11,-3.39,.92,.19],[9.74,4.54,.87,-.14],[14.78,-8.7,1.23,.42],[23.43,12.62,.92,.28],[29.24,-3.51,.69,1.22]]){
    const hull=new Oil(pigment),sail=new Oil();
    for(let i=0;i<14;i++){
      const point=(k,d,w,q)=>[d*(.072+.72*sin(PI*k/14)**.81)*w,.43*((k-7)/7)**2+q,(k-7)*.394];
      for(const d of [-1,1]){
        for(const [w0,w1,h0,h1,c] of [[.66,.92,-.176,.224,0x050e2a],[.92,1,.224,.375,0x702d1e],[1,1.063,.375,.485,0xe59a42]]){
          hull.face(point(i,d,w0,h0),point(i+1,d,w0,h0),point(i+1,d,w1,h1),point(i,d,w1,h1),c,tint(c,1.42))
        }
      }
      hull.face(point(i,-1,.91,.279),point(i,1,.91,.279),point(i+1,1,.91,.279),point(i+1,-1,.91,.279),0x241b29,0x65402a)
    }
    hull.bar([.06,5.01,-.96],[0,.69,2.65],.016,night);
    hull.bar([.06,5.02,-.96],[0,.81,-2.61],.018,night);
    hull.bar([0,.27,-.8],[.22,5.04,-.96],.054,night);
    hull.bar([.09,4.63,-.83],[-.04,.968,1.46],.025,0xe7bd65);
    hull.bar([.13,4.61,-.94],[.06,1.094,1.33],.069,0x9b4422);
    for(let i=0;i<16;i++){
      const p=(j,d)=>[-.04-.384*(1-j/16)*sin(d*PI),1.079+j*.219-.31*sin(PI*d)*(1-j/16),-.814+d*(2.08-j*.12)];
      const c=i===3||i===12?0x9e4439:i%3===0?0xffdf8a:0xf9bc67;
      for(let j=0;j<5;j++)hull.face(p(i,j*.2),p(i+1,j*.2),p(i+1,(j+1)*.2),p(i,(j+1)*.2),c,tint(c,.78),.42,.09)
    }
    sail.tri([.22,5.08,-.96],[.22,4.71,-.96],[.13,4.761,-1.815],0xb6241e,0xffb235);
    fire(sail,[-.34,.73,1.6],.104,9,.25);
    const boat=new T.Group();parent.add(boat);
    hull.mesh(boat,'The red sailing boat');sail.mesh(boat,'Lanterna');flotilla.push({x,z,s,a,boat})
  }
  return (t,q)=>{
    cityLights.material.color.setRGB(.28+.74*q,.24+.78*q,.32+.65*q);
    const points=plumes.pos.array,old=plumes.basis;
    for(const light of bulbs){
      const size=smooth((q-light.offset)*4.3);
      for(let j=light.start;j<light.end;j+=3){
        points[j]=light.x;points[j+1]=mix(light.y,old[j+1],size);points[j+2]=mix(light.z,old[j+2],size)
      }
    }
    plumes.pos.needsUpdate=true;
    flicker.material.color.setRGB(.41+.71*q,.34+.82*q,.27+.57*q);
    warm.material.opacity=.031+.29*q+.018*cos(t*2.31);
    const a=blink.pos.array,b=blink.basis;
    for(let i=0;i<a.length;i+=9){
      const w=.083*sin(b[i]*1.3+b[i+2]+t*2.53),u=.092*cos(b[i]*2.69+t*2.17);
      for(let j=i;j<i+9;j+=3){a[j]=b[j]+u;a[j+1]=b[j+1]+w*.44;a[j+2]=b[j+2]+w}
    }
    blink.pos.needsUpdate=true;
    for(const [i,{x,z,s,a,boat}] of flotilla.entries()){
      const wind=sin(1.388*t+i*3.13);
      boat.position.set(x+q*(i===0?8.12:1.04)+.084*wind,y+.065*wind,z+.138*sin(t*.73+i)+q*(i===0?.85:-.08));
      boat.rotation.set(.041*wind,a+.031*sin(t*.67)+q*(i===0?-1.08:-.16),.068*cos(t*.964+i));
      boat.scale.setScalar(s);boat.children[0].material.color.setRGB(.73+.5*q,.69+.418*q,.65+.236*q)
    }
  }
}

// Dark ink contours, turquoise blue underpainting, shell-white blossom.
// Each branch bends first towards the clearing and then back to the light.
const orchard=[[-3.61,1.46,6.04],[1.41,4.54,5.48],[6.79,1.88,6.17],[1.42,-4.7,5.79],[-5.48,-4.11,4.447],[-4.53,7.44,6],[9.28,7.23,7.94],[6.29,11.38,6.48],[12.68,1.83,6.47],[-9.73,2.1,5.33],[8.65,-5.7,6.29],[-1.21,12.85,6.41]];
function grove(parent,{height,pigment}){
  const R=random(6141332),pick=R.pick;
  const h=(x,z)=>height(62+x,49+z)-parent.position.y;
  const wood=new Oil(pigment),flowers=new Oil(pigment),sky=new Oil(pigment),carpet=new Oil(pigment);
  const touch=random(1818);
  const bark=[0x132339,0x423e28,0x303324,0x6a6127,0x171b29,0x403d2a],sun=[0xf8e39f,0x93aa65,0xf2ab4b,0x51af95,0xa5bc81];
  const white=[0xfffce5,0xfcfada,0xffd9ba,0xecfff9,0xc0e1e3],leaf=[0x198f7b,0x7d9d4c,0x738a39,0x3f785c,0x2d8779];
  const buds=[];
  const ground=[0x116872,0x40775c,0x246887,0x0b345b,0x264867,0x0d2759];
  function bloom(o,r,angle,droop,full=true){
    const c=pick(white),phase=R(0,turn);
    for(let i=0;i<5;i++){
      const a=i/5*turn+phase+touch(-.13,.13),k=r*R(.87,1.08),w=k*touch(.412,.605);
      const pt=(s,t,depth=0)=>{const u=s*cos(a)+t*sin(a),v=s*sin(a)-t*cos(a);
        return add(o,u*cos(angle)-v*sin(droop)*sin(angle)-depth*sin(angle),v*cos(droop),u*sin(angle)+v*sin(droop)*cos(angle)+depth*cos(angle))
      };
      const l=pt(k*.54,w),m=pt(k,0),n=pt(k*.54,-w);
      if(full){
        const ridge=pt(k*.67,.073*w,.116*k);
        const first=pt(k*.98,w*.56,.009),last=pt(k*.93,-w*.65,-.005);
        flowers.face(o,l,first,ridge,0xdd8a7a,0xfffbe4,.42,.066);
        flowers.face(o,ridge,last,n,0xffcbb6,tint(c,1.54),.37,.095);
        flowers.tri(ridge,first,last,c,0xfffce9);
        flowers.tri(pt(k*.39,0,.011),pt(k*.99,.14*w,.01),ridge,0xffc06d,0xffffff);
        flowers.tri(pt(k*.15,0),pt(k*.62,.52*w,.02),pt(k*.34,.079*w,.017),0xcf5c43,0xffe387)
      }else flowers.face(o,l,m,n,0xc9947d,c)
    }
    const p=add(o,.002,.025,.002);
    flowers.tri(add(p,r*.24,0,.008),add(p,-r*.19,r*.13,.01),add(p,-r*.032,-r*.29,0),0xc48137,0xffe786);
  }
  function limb(o,a,l,r,dy,n,tree){
    const x=cos(a),z=sin(a),tip=add(o,l*x,dy,l*z),lift=R(-.26,.28)*l;
    const bend=add(mid(o,tip),z*lift,dy*R(-.41,.34),-x*lift),c=pick(bark);
    wood.pull(o,bend,tip,r*1.14,0x0c2131,n>1?6:3,1,.431,c,1.06);
    wood.pull(add(o,-r*.31,.023,-r*.751),add(bend,0,.029,-r*.54),add(tip,-r*.11,.013,-r*.24),r*.71,c,n>1?5:3,.86,.27,pick(sun));
    if(n>0){
      const offset=R(.38,.86);
      limb(tip,a+offset,l*R(.53,.89),r*.642,R(.28,1.22),n-1,tree);
      limb(tip,a-R(.36,1.065),l*R(.48,.89),r*.51,R(-.41,.91),n-1,tree);
      if(n===2)limb(mid(o,tip,.45),a+R(-1.22,1.7),l*.78,r*.4,R(.16,1.15),0,tree)
    }
    if(n>=2)return;
    for(let i=0;i<3;i++){
      const u=.34+i*.31,p=mid(mid(o,bend,u),mid(bend,tip,u),u),f=R(0,turn);
      const q=add(p,.18*cos(f),R(.081,.24),.2*sin(f));
      wood.bar(p,q,.017,pick(leaf));
      const radius=R(.106,.239);buds.push(q);
      bloom(q,radius,R(0,turn),R(-.77,.84),tree<4);
      if(i>=1)bloom(add(q,.113,.09,-.092),radius*.68,f+.28,.62,false);
      const end=add(p,.32*cos(f+1.6),.108,.37*sin(f+1.6)),b=mid(p,end);
      flowers.face(p,add(b,.051,.056,.014),end,add(b,-.054,-.032,-.023),pick(leaf),pick(sun))
    }
  }
  const stand=orchard;
  for(let tree=0;tree<stand.length;tree++){
    const [x,z,H]=stand[tree],base=[x,h(x,z)-.35,z];
    const crotch=add(base,R(-.69,.67),H*.381,R(-.43,.67));
    const bend=add(mid(base,crotch),R(-.74,.65),.15,R(-.45,.42));
    wood.pull(base,bend,crotch,.556,0x162f40,8,1,.54,pick(bark),1.2);
    for(let k=0;k<11;k++){
      const f=turn*k/11,v=cos(f),d=sin(f);
      wood.pull(add(base,.512*v,0,.548*d),add(bend,.437*v,.033,.441*d),add(crotch,.279*v,.062,.293*d),R(.078,.149),pick(bark),7,.72,.28,k%3===0?pick(sun):pick(bark));
      if(k%2===0)wood.pull(add(base,0,.71,0),add(base,.35*v,.173,.43*d),[x+1.21*v,h(x+1.21*v,z+1.24*d)+.018,z+1.24*d],.152,pick(bark),3,.71)
    }
    // Curl blue shadow and copper slivers around the knot of the wood.
    for(let j=0;j<32;j++){
      const a=j*turn/32,cosine=cos(a),sine=sin(a),side=touch(-.11,.12);
      const foot=add(base,.574*cosine,.09,.582*sine);
      const fork=add(crotch,.285*cos(a+side),.085,.29*sin(a+side));
      const knot=add(bend,.459*cosine+.13*sine*side,.052,.452*sine-.11*cosine*side);
      const color=touch.pick([0x121b31,0xb68846,0x307175,0x514934,0x102e4c,0x465338,0x99894a]);
      wood.pull(foot,knot,fork,touch(.018,.053),color,6,.6,.16,touch.pick(sun),.82)
    }
    for(let j=0;j<5;j++)limb(add(crotch,.06*j-.16,-j*.061,0),R(.11,.52)+turn*j/5,R(.78,1.98),R(.124,.312),H*R(.125,.482),tree<5?2:1,tree)
  }
  for(let i=0;i<76;i++){
    const a=turn*i/76,d=.78+1.8*R(),x=d*cos(a),z=d*sin(a),base=[x,h(x,z),z];
    if(i%4===0||hypot(x,z)<2.11)continue;
    const b=add(base,.24*cos(1.3*a),.21,-.076*sin(a));
    wood.pull(base,b,add(b,.38,.28,.09),.043,pick(leaf),3);
    bloom(add(b,.38,.28,.09),.123,a,.48)
  }
  for(let i=0;i<1207;i++){
    const a=R(0,turn),r=R(.48,15),x=r*cos(a),z=r*sin(a);
    const spin=a+.87+.6*sin(r*.73);
    const x1=x-.38*cos(spin+.47),z1=z-.39*sin(spin-.53);
    const x2=x-1.024*cos(spin+.33),z2=z-1.07*sin(spin-.23);
    const width=R(.069,.232),under=pick(ground),tip=pick(leaf);
    const a0=[x,h(x,z)+.042,z],a1=[x1,h(x1,z1)+.068,z1],a2=[x2,h(x2,z2)+.04,z2];
    carpet.skim(a0,a1,a2,width*.87,under,2,.19,.14,tip);
    if(i%3===0)carpet.skim(a0,add(a1,.044,.032,0),a2,width*.29,tip,2,.32,.11,touch.pick(sun))
  }
  // A cool turquoise sweep between the trunks makes the almond trees
  // conspicuous all the way from the far hillside.
  for(let j=0;j<520;j++){
    const t=R(0,turn),r=R(15,21),f=R(.04,.18),a=R(2.1,9.91),b=R(-.46,.57);
    const p=k=>[r*cos(t+f*k),a+b*k+.38*sin(k*PI),r*sin(t+f*k)];
    const ink=pick([0x3ac0ce,0x278aac,0x1d94b3,0x2f89aa,0x53c9c4,0x23719a]);
    sky.pull(p(0),p(.53),p(1),R(.038,.157),ink,3,.857,.102,tint(ink,1.37))
  }
  for(let i=0;i<386;i++){
    const a=R(0,turn),r=R(.2,8.91),x=r*cos(a),z=r*sin(a);
    const p=[x,h(x,z)+.093,z];
    flowers.face(p,add(p,.058,.013,.043),add(p,.151,.034,.033),add(p,.134,.021,-.054),pick(white),0xffdbc2)
  }
  carpet.mesh(parent,'Moss of the grove');sky.mesh(parent,'Turquoise spring wind');
  wood.mesh(parent,'Almond trees');
  const crown=flowers.mesh(parent,'Almond Blossom');
  const after=new Oil();
  for(let i=0;i<366;i++){
    const a=R(0,turn),p=add(pick(buds),.105*cos(a),.067,.105*sin(a));
    for(let j=0;j<5;j++){
      const u=a+turn*j/5,v=R(.12,.22);
      const q=add(p,v*cos(u),v*sin(u),v*.74*sin(j));
      const f=sin(u)*.07,g=cos(u)*.07;
      after.face(p,add(q,-f-.036,g,.054),q,add(q,f-.036,-g,-.04),0xe8988d,pick(white))
    }
  }
  const bloomPulse=after.mesh(parent,'A new blossoming');
  bloomPulse.material.transparent=true;bloomPulse.material.depthWrite=false;bloomPulse.material.forceSinglePass=true;
  const falling=new Oil(),leaves=[];
  for(let j=0;j<430;j++){
    const x=R(-6.97,7.23),z=R(-7.93,8.54),r=R(.028,.093);
    leaves.push({x,z,r,a:R(0,turn),freq:R(.079,.193),off:R(),base:h(x,z)+.096});
    falling.face([0,0,0],[0,0,0],[0,0,0],[0,0,0],pick(white),0xfffcee)
  }
  const petals=animated(falling.mesh(parent,'Rain of petals'));
  return (t,q,cam)=>{
    crown.material.color.setRGB(.93+.37*q,.92+.291*q,1.05+.28*q);
    bloomPulse.visible=q>.02;bloomPulse.material.opacity=q;
    const P=petals.pos.array;
    for(const [j,{x,z,r,a,freq,off,base}] of leaves.entries()){
      const f=(t*freq+off)%1,u=t*1.087+a,phase=5.54*u;
      const cx=x+.61*sin(u)+q*(2.18*f-1.29),cz=z+.89*cos(.71*u),cy=base+5.73*(1-f);
      const k=cam?min(1,hypot(cam.position.x-62-cx,cam.position.y-parent.position.y-cy,cam.position.z-49-cz)*.41):1;
      const w=r*min(1,f*12,(1-f)*12)*(j<24?1:q)*k;
      const dx=w*cos(phase),dy=w*sin(phase),dz=.576*w;
      const b=j*12;
      P[b]=cx+dx;P[b+1]=cy+dy;P[b+2]=cz;
      P[b+3]=cx+.18*dy;P[b+4]=cy-.18*dx;P[b+5]=cz+dz;
      P[b+6]=cx-dx;P[b+7]=cy-dy;P[b+8]=cz;
      P[b+9]=cx-.18*dy;P[b+10]=cy+.18*dx;P[b+11]=cz-dz
    }
    petals.pos.needsUpdate=true
  }
}

// The same loaded-brush geometry as the wheat field, kept in separate
// batches for the tower, shaft and the three lengths of missing canvas.
function windmill(parent,{pigment}){
 const R=random(8312),pick=R.pick;
 const tower=new Oil(pigment),rotor=new T.Group(),spars=new Oil(pigment),linen=new Oil(pigment);
 const umber=0x6a4530,ink=0x1b2445,ochre=0xc18147;
 const shades=[0x213765,0x354a87,0x566a94,0x96a7bf,0xbbab89,0xe9c889];
 const point=(a,y,w=3.06-.089*y)=>[w*sin(a),y,-4.4+w*cos(a)];
 for(let j=0;j<52;j++){
   const a=j*turn/52,b=(j+1)*turn/52;
   const shade=.5+.5*cos(a-.91),q=shade*shade*(shades.length-1.01),k=Math.floor(q),c=tint(shades[k],1).lerp(new T.Color(shades[k+1]),q-k);
   tower.face(point(a,-.52),point(b,-.52),point(b,9),point(a,9),tint(c,.6),c,1.3,4);
   tower.tri(point(a,8.82,2.88),point(b,8.82,2.88),[.08,12.18,-4.46],pick([ink,0x48273d,0x673539,0x984533]),0xb87743);
   for(let i=0;i<5;i++){
    const y=8.54+i*.08;
    tower.bar(point(a,y,2.51+i*.086),point(b,y,2.51+i*.086),.085,i%2?umber:ink)
   }
   for(let i=0;i<19;i++){
    const u=R(a,b),y=R(.02,8.22),w=3.07-.089*y;
    tower.pull(point(u,y,w),point(u+.012,y+.25,w),point(u+R(-.07,.08),y+R(.27,.75),w-.041),R(.014,.081),
      tint(c,R(.51,1.65)),2,.55,.09)
   }
 }
 // Recessed door and lintel; the yellow underpainting peeks through panel gaps.
 for(let i=-6;i<=6;i++){
   const x=i*.154,h=2.15+.56*cos(i*.21);
   tower.bar([x,-.15,-1.23],[x,h,-1.41],.124,pick([ink,0x4f302a,0x623936,0x293152]));
   tower.bar([x-.043,0,-1.124],[x-.046,h,-1.305],.019,ochre);
   tower.bar([x,h,-1.32],[x,h+.29,-1.34],.16,pick([0x6570a0,0x827974,0xb7a180]))
 }
 for(const y of [.37,1.83])tower.bar([-1,y,-1.13],[1,y,-1.13],.073,ink);
 for(let i=0;i<5;i++){
   const a=i*turn/5+.32;
   for(let j=-3;j<=3;j++)tower.bar(point(a+j*.034,4.35,2.8),point(a+j*.034,5.55,2.74),.079,
    j===0||Math.abs(j)===3?ink:pick([0xffea87,0xffcf4a,0xdf8335]));
   for(const y of [4.38,4.99,5.54])tower.bar(point(a-.15,y,2.89),point(a+.15,y,2.89),.064,ink)
 }
 tower.bar([0,8.1,-4],[0,8.1,-.38],.32,umber);
 tower.bar([0,11.92,-4.42],[0,13.07,-4.42],.062,ochre);
 tower.tri([0,13,-4.42],[2,12.33,-4.32],[0,12.24,-4.42],0xc94031,0xec942c);
 tower.mesh(parent,'The windmill on the ridge');
 rotor.position.set(0,8.1,-.38);parent.add(rotor);
 for(let j=0;j<4;j++){
   const a=.98-j*PI/2,c=cos(a),s=sin(a);
   const p=(u,v,h=0)=>[u*c+v*s,u*s-v*c,h];
   const edge=u=>u*.265+.31*sin(u*.53);
   spars.bar(p(0,0),p(6.39,0),.146,umber);
   spars.bar(p(.5,-.05,.14),p(6.36,-.05,.14),.036,0xe8a854);
   spars.bar(p(.83,.19),p(6.35,edge(6.35)),.053,ochre);
   for(let k=0;k<15;k++){
     const u=1.1+k*.37;
     spars.bar(p(u,-.14),p(u,edge(u)+.14),.045,0x754532)
   }
   const cloth=j?linen:spars;
   for(let k=0;k<56;k++){
     const u=1.08+k*.092,v=u+.107,w=edge(u),W=edge(v),d=.041+.039*sin(k*1.35);
     // The colours the player mixed for this arm, seen from the whole valley.
     const col=pick([[0xb99163,0xe4c985,0xffe6a3,0xfff0b5,0xd4c38f],[0xc95f1a,0xe37a1f,0xf6a23a,0xffc766,0xef8b2b],[0x2c6641,0x3c8242,0x5fae55,0xa6cf6a,0x4d9b4c],[0x4d3186,0x68409a,0x8f63c2,0xb79be0,0x7d4fae]][j]);
     cloth.face(p(u,.09,d),p(v,.09,d),p(v,W,d),p(u,w,d),tint(col,.65),col);
     if(k%2===0)cloth.pull(p(u,.07,d+.012),p(u+.05,w*.57,d+.127),p(u+.019,w,d+.03),.029,col,3,.78)
   }
   for(const [u,v] of [[6.2,edge(6.2)],[1,.23]]){
     const q=p(u,v,.16);fire(spars,q,.105,9)
   }
 }
 fire(spars,[0,0,.29],.37,21);
 spars.mesh(rotor,'The mill axle');const canvas=linen.mesh(rotor,'Three sails of linen');
 let angle=0;
 return (t,k,cam,d,dt,reduced)=>{
  canvas.visible=k>.005;
  if(!k)angle=0;
  if(!reduced)angle+=dt*k*(.54+.088*sin(t*.71));
  rotor.rotation.z=-angle
 }
}
function postbox(parent,{pigment}){
 const body=new Oil(pigment),paper=new Oil(),dark=0x142141,azure=0x3566a4,amber=0xf5af3e;
 for(const x of [-.54,.54])body.bar([x,-.18,-2.62],[x,1.94,-2.62],.114,0x8c512a);
 for(const d of [1,-1]){
   const z=-2.56+d*.46;
   body.face([-.72,.84,z],[.72,.84,z],[.72,1.87,z],[-.72,1.87,z],dark,azure);
   const x=.72*d;
   body.face([x,.84,-3.02],[x,.84,-2.1],[x,1.87,-2.1],[x,1.87,-3.02],dark,0x5086b4);
   body.face([0,2.28,-3.23],[0,2.28,-1.92],[d*.94,1.85,-1.92],[d*.94,1.85,-3.23],amber,0x924428);
   body.bar([0,2.28,-1.91],[d*.94,1.85,-1.91],.075,amber)
 }
 for(let i=-6;i<=6;i++){
   const x=i*.108;
   body.bar([x,.93,-2.08],[x,1.94-.02*Math.abs(i),-2.08],.059,i%3?azure:0x507db6);
   body.bar([x,1.48,-2.02],[x,1.61,-2.02],.086,dark)
 }
 for(const h of [.9,1.64])body.bar([-.69,h,-2],[.69,h,-2],.045,amber);
 const a=[-.48,1.55,-1.95],b=[.48,1.55,-1.95],c=[.48,1.07,-1.65],d=[-.48,1.07,-1.65];
 paper.face(a,b,c,d,0xffedb2,0xeeb26e);paper.tri(a,b,[0,1.23,-1.68],0xffffc4,0xba7441);
 fire(paper,[0,1.26,-1.63],.083,12);
 body.mesh(parent,'The post box');const letter=paper.mesh(parent,'The letter to Theo');
 return (t,k,cam,d,dt,reduced)=>{letter.rotation.x=reduced?0:sin(t*2)*.012;letter.position.y=-.12*k}
}
function keepsake(scene,stage,id,m){
 const group=new T.Group(),body=new Oil(stage.pigment),b=new Oil();
 group.position.set(m.x,stage.height(m.x,m.z),m.z);scene.add(group);
 body.bar([0,-.17,0],[0,.81,0],.21,0x69402c);
 for(let i=0;i<14;i++){
   const a=turn*i/14,u=turn*(i+1)/14;
   body.tri([0,.825,0],[.54*cos(a),.83,.54*sin(a)],[.54*cos(u),.83,.54*sin(u)],0x896142,0xdcae61)
 }
 body.mesh(group,'Olive trees');
 const line=(x,y,u,v,r,c)=>b.bar([x,y,.03],[u,v,.03],r,c);
 const light=0xffdb73,blue=0x5dadde;
 if(id==='ear'){
   // Cobalt glaze with a pale rim, a curl of cartilage and linen ribbon.
   const pts=[[-.12,.84],[-.24,1.2],[-.3,1.42],[-.21,1.67],[.13,1.79],[.34,1.56],[.19,1.27],[.05,.89],[-.14,.86]];
   for(let j=1;j<pts.length;j++){
    const a=pts[j-1],q=pts[j];
    b.tri([0,1.34,0],[...a,0],[...q,0],0x143771,blue);
    line(...a,...q,.046,0xacdcef)
   }
   b.pull([-.14,1.35,.04],[.15,1.91,.06],[.12,1.29,.04],.058,blue,8);
   b.pull([.1,1.33,.056],[-.13,1.65,.13],[-.075,1.03,.12],.049,0x91bcdd,7);
   line(-.22,1.06,.08,.91,.055,0xfff2c2)
 }else if(id==='window'){
   for(let i=-2;i<=2;i++)line(i*.19,.82,i*.19,1.76,abs(i)===2?.061:.013,abs(i)===2?light:0x865235);
   for(const h of [.85,1.77])line(-.43,h,.43,h,.049,light)
 }else if(id==='birth'){
   for(let i=0;i<14;i++){
    const x=(i-7)*.043;
    b.pull([x,1.24,.24],[x,.46,0],[x,1.24,-.24],.042,i%2?0xa16438:light,8);
    b.pull([x,1.22,.21],[x,1.48,0],[x,1.24,-.21],.046,i%4?0xffead1:blue,5)
   }
 }else{
   fire(b,[0,1.32,.08],.24,36);
   for(let i=0;i<44;i++){
    const a=turn*i/44,v=a+.137;
    line(.44*sin(a),1.32+.44*cos(a),.44*sin(v),1.32+.44*cos(v),.024,light)
   }
 }
 const relic=b.mesh(group,m.title),glow=new Oil();
 fire(glow,[0,1.99,0],.075,12);const glint=glow.mesh(group,'Glint');
 return (t,s,cam,reduced)=>{
   group.visible=hypot(s.x-m.x,s.z-m.z)<34;
   if(!group.visible)return;
   glint.visible=!s.finds?.[id];glint.position.y=reduced?0:.06*sin(t*2.7);
   glint.rotation.y=relic.rotation.y=cam?Math.atan2(cam.position.x-m.x,cam.position.z-m.z):0
 }
}

export function makeLandmarks(scene,stage){
  const [mx,mz]=places.mill,[px,pz]=places.letter;
  const finds=Object.entries(margins).map(([id,m])=>keepsake(scene,stage,id,m));
  // Register every solid before any path can be planned, even while the
  // meshes themselves are still too distant to justify building.
  if(stage.colliders){
    stage.colliders.push({x:mx,z:mz-4.4,w:6.16,d:6.16},{x:px,z:pz-2.56,w:1.55,d:1.06});
    for(const {x,z} of Object.values(margins))stage.colliders.push({x,z,w:.68,d:.68});
    for(const [x,z] of orchard)stage.colliders.push({x:62+x,z:49+z,w:.9,d:.9,canopyRadius:.94});
    stage.colliders.push({x:-28,z:-85.08,w:5.74,d:2.41});
    stage.colliders.push({x:81.56,z:-42.62,w:.19,d:.19});
  }
  const sites=[['mill',mx,mz,windmill],['letter',px,pz,postbox],['crows',-79,-16,field],['orbit',-28,-79,observatory],['quay',78,-41,harbour],['almond',62,49,grove]];
  const marks=sites.map(([key,x,z,make])=>{
    const group=new T.Group();
    group.position.set(x,stage.height(x,z),z);
    group.name=key;group.visible=false;scene.add(group);
    return {group,x,z,key,make,amount:0,run:null}
  });
  let before;
  return (t,state,cam,reduced=false)=>{
    for(const f of finds)f(t,state,cam,reduced);
    const dt=before===undefined?0:max(0,min(.1,t-before));before=t;
    for(const o of marks){
      const d=hypot(state.x-o.x,state.z-o.z);
      o.group.visible=d<(o.key==='mill'?144:64);
      if(!o.group.visible)continue;
      if(!o.run){
        o.run=o.make(o.group,stage);
        o.amount=+!!state[o.key]
      }
      o.amount+=((+!!state[o.key])-o.amount)*(1-Math.exp(-dt*1.55));
      o.run(t,smooth(o.amount),cam,d,dt,reduced,state)
    }
  }
}
