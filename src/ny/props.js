import * as T from 'three';
import {Mason,dice,rgb} from './mason.js';
import {MAT} from './stuff.js';
import {signs} from './signs.js';
export {car} from './autos.js';
// Everything that stands in the street more than once. Each thing is made one
// time and set out many times; only those in sight are sent to the card.
const {max,min,abs,sin,cos,PI,hypot,round,sqrt,floor}=Math,TAU=2*PI;
export class Herd{
  // near and far: the same thing with all its screws, and as a shape.
  constructor(near,far,material,{reach=120,split=26,radius=4,extra=null}={}){this.extra=extra;this.g=[near,far||near];this.two=!!far;this.m=material;this.far=reach;this.split=split;this.radius=radius;this.all=[]}
  add(x,y,z,turn=0,scale=1,tint=null){const q=new T.Object3D();q.position.set(x,y,z);q.rotation.y=turn;typeof scale==='number'?q.scale.setScalar(scale):q.scale.set(...scale);q.updateMatrix();const e={x,y,z,m:q.matrix.clone(),tint:tint===null?null:new T.Color(tint)};this.all.push(e);return e}
  mesh(){
    if(this.o)return [...this.o,...this.more.map(q=>q[0])];const n=max(1,this.all.length),tinted=this.all.some(e=>e.tint);
    this.o=(this.two?[0,1]:[1]).map(k=>{const o=new T.InstancedMesh(this.g[k],this.m,n);o.frustumCulled=false;o.layers.mask=k?3:1;o.count=0;if(tinted)o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);return o});
    // Panes and signs are painted by other programs, in the same places. Thin rods are left off from afar.
    this.more=[];if(this.extra)for(const [k,o] of this.o.entries()){const g=o.geometry,c=g.userData.cut;if(!c)continue;const near=this.two&&!k;g.setDrawRange(0,this.two&&!near?c[0]:c[1]);for(const [i,m] of [[2,this.extra.panes],[3,this.extra.signs]])if(c[i]>c[i-1]){const q=new T.BufferGeometry();for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);q.setIndex(g.index);q.setDrawRange(c[i-1],c[i]-c[i-1]);const e=new T.InstancedMesh(q,m,1);e.instanceMatrix=o.instanceMatrix;e.instanceColor=o.instanceColor;e.frustumCulled=false;e.layers.mask=o.layers.mask;e.count=0;this.more.push([e,o])}}
    return [...this.o,...this.more.map(q=>q[0])];
  }
  even(){for(const o of this.o)o.visible=o.count>0;for(const [e,o] of this.more||[]){e.count=o.count;e.visible=o.count>0}}
  // f: planes of what the eye sees; p: where it is.
  sift(f,p,sight=null){
    const a=this.o[this.o.length-1],b=this.two?this.o[0]:null;let k=0,j=0;const late=this.late??=[];late.length=0;
    const put=(o,i,e)=>{e.m.toArray(o.instanceMatrix.array,i*16);if(o.instanceColor)(e.tint||white).toArray(o.instanceColor.array,i*3)};
    for(const e of this.all){if(e.off)continue;const dx=e.x-p.x,dz=e.z-p.z,d=dx*dx+dz*dz;if(d>this.far*this.far)continue;let ok=true;if(d>60)for(const q of f.planes)if(q.normal.x*e.x+q.normal.y*(e.y+1.5)+q.normal.z*e.z+q.constant<-this.radius){ok=false;break}if(!ok||sight&&d>400&&!this.high&&!sight(e.x,e.z,1.5))continue;
      if(b&&d<this.split*this.split){put(b,j++,e);late.push(e)}else put(a,k++,e)}
    this.plain=k;for(const e of late)put(a,k++,e);this.every=k;a.count=this.plain;if(b)b.count=j;for(const o of this.o){o.instanceMatrix.needsUpdate=true;if(o.instanceColor&&o.count)o.instanceColor.needsUpdate=true}this.even()
  }
  // Upside down in the street the shape is enough, for all of them.
  under(yes){if(this.o){this.o[this.o.length-1].count=yes?this.every:this.plain;this.even()}}
}
const white=new T.Color(1,1,1);
// The crook that held up New York's light from 1900 on.
export function lamppost(fine=true){
  const M=new Mason(4096),green=0x2c4438;if(!fine){M.use(MAT.enamel,green,3);M.turn(0,0,0,[[0,.24],[.55,.17],[1.2,.11],[5.6,.06],[6.35,.05]],7);const a=[];for(let i=0;i<=8;i++){const q=PI*(1.0-1.22*i/8);a.push([.62+.62*cos(q),6.35+.65*sin(q),0])}M.tube(a,.04,4,{world:true});M.turn(1.24,5.74,0,[[0,.21],[.16,.10],[.4,.03]],7);M.use(MAT.lamp,0xffe9c4,0,90);M.turn(1.24,5.38,0,[[0,.001],[.10,.135],[.32,.17],[.36,.16]],8);return M.build()}
  M.use(MAT.enamel,green,3);const f=(y,r)=>[y,r];
  M.turn(0,0,0,[f(0,.25),f(.05,.255),f(.09,.235),f(.12,.24),f(.17,.20),f(.24,.185),f(.50,.170),f(.56,.175),f(.60,.205),f(.65,.205),f(.69,.170),f(.74,.150),f(1.12,.118),f(1.17,.125),f(1.22,.145),f(1.27,.140),f(1.32,.108),f(2.9,.088),f(5.38,.062),f(5.43,.075),f(5.48,.092),f(5.54,.088),f(5.60,.062),f(5.9,.055)],20);
  // Leaves of iron round the foot, and a door that nobody has the key to.
  for(let i=0;i<10;i++){const a=i*TAU/10,c=cos(a),s=sin(a);M.tube([[c*.190,.20,s*.190],[c*.183,.36,s*.183],[c*.172,.52,s*.172]],[.020,.016,.007],5,{world:true});M.tube([[c*.128,.76,s*.128],[c*.118,.95,s*.118],[c*.112,1.10,s*.112]],[.012,.010,.004],4,{world:true})}
  M.home(0,0,0,1,0);M.box(-.055,.27,.165,.055,.47,.188,'b');M.use(MAT.chrome,0x8a7440);M.tube([[.035,.37,.188],[.035,.37,.194]],.009,6,{world:true,caps:true});M.use(MAT.enamel,green,3);
  // The arm goes up, round and down again, with a scroll of iron in it.
  const arm=[];for(let i=0;i<=22;i++){const t=i/22,a=PI*(1.0-1.22*t);arm.push([.62+.62*cos(a),6.35+.62*sin(a)*1.05,0])}M.tube([[0,5.8,0],[0,6.35,0],...arm.slice(1)],[.055,.05,.045,.042,.04,.038,.036,.034,.032,.03],10,{world:true});
  const roll=(cx,cy,r,from,to,n=20)=>{const p=[],w=[];for(let i=0;i<=n;i++){const t=i/n,a=from+(to-from)*t,q=r*(1-.72*t);p.push([cx+q*cos(a),cy+q*sin(a),0]);w.push(.015-.006*t)}M.tube(p,w,6,{world:true});const e=p[n];M.tube([[e[0],e[1],-.014],[e[0],e[1],.014]],.020,8,{world:true,caps:true})};roll(.44,6.36,.36,PI,PI-7.6);roll(.20,5.98,.18,PI*1.2,PI*1.2+6.4);roll(.86,6.62,.17,PI*.5,PI*.5-6.2);
  M.turn(0,6.30,0,[[0,.05],[.04,.075],[.08,.05]],10);M.tube([[1.22,6.22,0],[1.24,6.05,0],[1.24,5.95,0]],.02,8,{world:true});
  M.turn(1.24,5.72,0,[[0,.232],[.012,.236],[.03,.222],[.06,.165],[.12,.125],[.17,.105],[.20,.068],[.24,.055],[.28,.034],[.30,.030]],20);
  // Prisms in the globe, and the wire cage round it.
  M.use(MAT.lamp,0xffe9c4,0,90);M.turn(1.24,5.36,0,[[0,.001],[.012,.035],[.04,.085],[.10,.130],[.18,.156],[.28,.168],[.36,.160]],20);M.use(MAT.iron,0x3a3c3a);for(let i=0;i<6;i++){const a=i*TAU/6,c=cos(a),s=sin(a);M.tube([[1.24,5.345,0],[1.24+c*.09,5.40,s*.09],[1.24+c*.160,5.53,s*.160],[1.24+c*.176,5.72,s*.176]],.0035,4,{world:true})}return M.build();
}
// Two lights, one word each: red or green, and a little iron man on top.
export function signal(){
  const M=new Mason(4096),g=0x3c3818;M.use(MAT.enamel,g,2);M.turn(0,0,0,[[0,.18],[.10,.18],[.13,.15],[.18,.10],[.5,.085],[.56,.10],[.60,.075],[3.0,.058],[3.03,.085],[3.05,.09]],16);M.home(0,3.05,0,1,0);M.box(-.165,0,-.165,.165,.84,.165,'');for(const s of [-1,1])for(const q of [-1,1])M.tube([[s*.165,3.05,q*.165],[s*.165,3.89,q*.165]],.014,5,{world:true});M.turn(0,3.89,0,[[0,.21],[.03,.20],[.06,.13],[.12,.075],[.16,.05]],14);
  // The iron man: Mercury, one foot in the air, bringing the green.
  M.use(MAT.iron,0x6a6a50,3);M.tube([[0,4.04,0],[.005,4.14,.01],[0,4.22,.0],[-.005,4.30,.0]],[.010,.014,.022,.012],7,{world:true});M.tube([[0,4.22,0],[-.02,4.15,-.04],[-.02,4.12,-.10]],[.013,.010,.005],6,{world:true});M.tube([[0,4.28,0],[.04,4.33,.02],[.06,4.40,.03]],.0065,5,{world:true});M.tube([[0,4.28,0],[-.05,4.25,.02],[-.05,4.21,.06]],.0065,5,{world:true});M.turn(0,4.30,0,[[0,.006],[.012,.016],[.03,.017],[.042,.008],[.044,.024],[.047,.001]],9);
  for(const [tx,tz] of [[1,0],[0,1],[-1,0],[0,-1]]){const red=tx!==0;M.home(0,3.05,0,tx,tz);for(const [y,c,on] of [[.60,0xff2a14,red],[.24,0x12c060,!red]]){
    M.use(MAT.iron,0x15150f);const ring=(r0,w0,r1,w1,mat)=>{const f=M.n;for(let i=0;i<=16;i++){const a=i/16*TAU;for(const [r,w] of [[r0,w0],[r1,w1]])M.vert(M.at(r*cos(a),y+r*sin(a),w),M.dir(-(w1-w0)*cos(a),-(w1-w0)*sin(a),(r0-r1)||.2),0,0)}for(let i=0;i<16;i++){const p=f+i*2;M.tri(p,p+2,p+3);M.tri(p,p+3,p+1)}};ring(.132,.168,.108,.178);
    on?M.use(MAT.lamp,c,0,52):M.use(MAT.lens,c===0xff2a14?0x8a1408:0x0a5a2c,0,1);{const k=M.vert(M.at(0,y,.200),M.dir(0,0,1),0,0),f=M.n;for(const [r,w,q] of [[.06,.194,.9],[.108,.174,.6]])for(let i=0;i<=16;i++){const a=i/16*TAU;M.vert(M.at(r*cos(a),y+r*sin(a),w),M.dir(cos(a)*(1-q),sin(a)*(1-q),q),r*cos(a),r*sin(a))}for(let i=0;i<16;i++){M.tri(k,f+i,f+i+1);const p=f+i,q=p+17;M.tri(p,q,q+1);M.tri(p,q+1,p+1)}}
    // A hood, open below, so that the sun does not lie about it.
    M.use(MAT.enamel,g,2);const h=M.n,n=12;for(let i=0;i<=n;i++){const a=PI*(-.12+1.24*i/n),c=cos(a),s=sin(a);for(const [w,o] of [[.166,0],[.166+.20*(.55+.45*s),.01]])M.vert(M.at((.125+o)*c,y+(.125+o)*s,w),M.dir(c,s,0),w,a*.12)}for(let i=0;i<n;i++){const p=h+i*2;M.tri(p,p+3,p+1);M.tri(p,p+2,p+3)}M.use(MAT.flat,0x040404);const b=M.n;for(let i=0;i<=n;i++){const a=PI*(-.12+1.24*i/n),c=cos(a),s=sin(a);for(const w of [.168,.164+.20*(.55+.45*s)])M.vert(M.at(.122*c,y+.122*s,w),M.dir(-c,-s,0),0,0)}for(let i=0;i<n;i++){const p=b+i*2;M.tri(p,p+1,p+3);M.tri(p,p+3,p+2)}}}
  return M.build();
}
export function hydrant(){
  const M=new Mason(4096);M.use(MAT.enamel,0x1c1f22,5);M.turn(0,0,0,[[0,.17],[.03,.175],[.05,.165],[.065,.112],[.10,.106],[.40,.102],[.43,.108],[.445,.142],[.475,.145],[.49,.142],[.505,.106],[.56,.108],[.60,.104],[.65,.088],[.69,.060],[.71,.050]],18);for(let i=0;i<8;i++){const a=i*TAU/8;for(const [y,r] of [[.05,.145],[.49,.127]])M.turn(r*cos(a),y,r*sin(a),[[0,.013],[.014,.013],[.016,.001]],6)}
  M.use(MAT.enamel,0xb8b4a8,5);M.turn(0,.71,0,[[0,.050],[.02,.052],[.05,.034],[.06,.022]],14);M.turn(0,.77,0,[[0,.022],[.035,.021],[.037,.001]],5);
  for(const [x,z,r] of [[1,0,.052],[-1,0,.052],[0,1,.070]]){M.use(MAT.enamel,0x1c1f22,5);M.tube([[x*.08,.36,z*.08],[x*.135,.36,z*.135]],r,12,{world:true});M.tube([[x*.135,.36,z*.135],[x*.150,.36,z*.150]],r*1.18,12,{world:true,caps:true});M.use(MAT.enamel,0xb8b4a8,5);M.tube([[x*.150,.36,z*.150],[x*.180,.36,z*.180],[x*.188,.36,z*.188]],[r*1.05,r*1.0,r*.6],10,{world:true,caps:true});M.tube([[x*.185,.36,z*.185],[x*.212,.36,z*.212]],r*.30,5,{world:true,caps:true});
    // A chain, so that the cap comes home.
    M.use(MAT.iron,0x4a4a48);M.tube([[x*.16,.36-r,z*.16],[x*.15+z*.02,.25,z*.15+x*.02],[x*.115,.30,z*.115]],.0045,4,{world:true})}return M.build();
}
export function mailbox(){
  const M=new Mason(2048);M.home(0,0,0,1,0);M.use(MAT.enamel,0x223e2c,6);for(const u of [-.235,.195])for(const w of [-.215,.175]){M.box(u,0,w,u+.04,.34,w+.04,'');M.box(u-.012,0,w-.012,u+.052,.02,w+.052,'u')}M.box(-.26,.32,-.24,.26,1.06,.24,'t');for(const u of [-.262,.248])M.box(u,.32,.232,u+.014,1.06,.248,'b');const n=14;
  for(let i=0;i<n;i++){const a=PI*i/n,b=PI*(i+1)/n,F=M.n,p=(u,q)=>[M.at(u,1.06+.24*sin(q),.24*cos(q)),M.dir(0,sin(q),cos(q))];for(const [u,q] of [[-.26,a],[.26,a],[.26,b],[-.26,b]]){const [P,N]=p(u,q);M.vert(P,N,u,q*.24)}M.tri(F,F+1,F+2);M.tri(F,F+2,F+3)}
  for(const u of [-.26,.26]){const k=M.vert(M.at(u,1.06,0),M.dir(Math.sign(u),0,0),0,0),f=M.n;for(let i=0;i<=n;i++){const a=PI*i/n;M.vert(M.at(u,1.06+.24*sin(a),.24*cos(a)),M.dir(Math.sign(u),0,0),.24*cos(a),.24*sin(a))}for(let i=0;i<n;i++)u>0?M.tri(k,f+i+1,f+i):M.tri(k,f+i,f+i+1);const c=[];for(let i=0;i<=n;i++){const a=PI*i/n;c.push([u,1.06+.24*sin(a),.24*cos(a)])}M.tube(c,.011,5)}
  // The drop with its handle, the hours, and what it is for.
  M.use(MAT.enamel,0x1c3525,6);M.box(-.19,1.03,.225,.19,1.19,.256,'b');M.use(MAT.chrome,0x9a9a90);M.tube([[-.12,1.10,.26],[-.12,1.10,.285],[.12,1.10,.285],[.12,1.10,.26]],.008,6);const a=signs.word('mail'),b=signs.word('letters'),c=signs.word('paper');M.use(MAT.sign,0xb5b5b5,2);if(a){M.sheet(-.18,.84,.18,.84+.36/a.ratio,.2415,a.uv);M.home(0,0,0,0,1);M.sheet(-.19,.86,.19,.86+.38/a.ratio,.2615,a.uv);M.home(0,0,0,0,-1);M.sheet(-.19,.86,.19,.86+.38/a.ratio,.2615,a.uv);M.home(0,0,0,1,0)}if(b)M.sheet(-.10,1.125,.10,1.125+.20/b.ratio*.5,.2575,b.uv);M.use(MAT.chrome,0x8a8a80);M.box(-.09,.52,.235,.09,.76,.247,'b');M.use(MAT.sign,0xc8c0a8);if(c)M.sheet(-.075,.535,.075,.745,.2485,c.uv);return M.build();
}
export function ashcan(){
  const M=new Mason(4096);M.use(MAT.iron,0x7e8184,7);M.turn(0,0,0,[[0,.205],[.02,.218],[.05,.214],[.24,.222],[.25,.234],[.27,.236],[.285,.224],[.58,.238],[.60,.252],[.625,.254],[.64,.240]],20);for(let i=0;i<20;i++){const a=i*TAU/20;M.tube([[.216*cos(a),.05,.216*sin(a)],[.224*cos(a),.24,.224*sin(a)]],.0075,4,{world:true});M.tube([[.226*cos(a),.29,.226*sin(a)],[.239*cos(a),.58,.239*sin(a)]],.0075,4,{world:true})}
  for(const s of [-1,1])M.tube([[s*.238,.50,-.055],[s*.285,.485,-.05],[s*.290,.47,0],[s*.285,.485,.05],[s*.238,.50,.055]],.008,5,{world:true});
  // The lid never sits straight.
  M.use(MAT.iron,0x8a8d90,9);const f=M.P.length;void f;const n0=M.n;M.turn(0,.645,0,[[-.03,.262],[-.028,.266],[.0,.264],[.03,.235],[.055,.13],[.065,.05],[.067,.001]],20);M.tube([[-.075,.70,0],[-.06,.765,0],[.06,.765,0],[.075,.70,0]],.009,6,{world:true});for(let i=n0;i<M.n;i++){const x=M.P[i*3]-.02,y=M.P[i*3+1]-.645,c=cos(.13),s=sin(.13);M.P[i*3]=x*c-y*s+.03;M.P[i*3+1]=x*s+y*c+.655}
  // Somebody has read this one.
  const p=signs.word('paper');if(p){M.home(.02,.62,.18,1,0);M.use(MAT.sign,0xb0a898);M.face([-.10,0,.0],[.06,.01,.02],[.05,.16,.10],[-.11,.15,.07],[0,-.4,.9],[[p.uv[0],p.uv[1]],[p.uv[2],p.uv[1]],[p.uv[2],p.uv[3]],[p.uv[0],p.uv[3]]])}return M.build();
}
// Red, on a pillar, with a white handle that everybody has wanted to pull.
export function firebox(){
  const M=new Mason(2048);M.use(MAT.enamel,0x7a120e,4);M.turn(0,0,0,[[0,.20],[.06,.20],[.10,.15],[.16,.12],[.9,.075],[.96,.11],[1.0,.12]],12);M.home(0,1.0,0,1,0);M.box(-.16,0,-.11,.16,.42,.11,'');M.face([-.18,.42,.13],[.18,.42,.13],[0,.58,.13],[0,.58,.13],[0,0,1],[[0,0],[1,0],[.5,1],[.5,1]]);M.face([.18,.42,-.13],[-.18,.42,-.13],[0,.58,-.13],[0,.58,-.13],[0,0,-1],[[0,0],[1,0],[.5,1],[.5,1]]);M.face([.18,.42,.13],[.18,.42,-.13],[0,.58,-.13],[0,.58,.13],[.6,.8,0],[[0,0],[1,0],[1,1],[0,1]]);M.face([-.18,.42,-.13],[-.18,.42,.13],[0,.58,.13],[0,.58,-.13],[-.6,.8,0],[[0,0],[1,0],[1,1],[0,1]]);M.box(-.12,.05,.11,.12,.36,.128,'b');const q=signs.word('fire');if(q){M.use(MAT.sign,0xc8c8c8);M.sheet(-.10,.20,.10,.20+.20/q.ratio,.130,q.uv)}M.use(MAT.enamel,0xd8d4c8);M.tube([[0,.16,.13],[0,.10,.145]],[.018,.012],8);M.use(MAT.enamel,0x7a120e);M.tube([[0,1.55,0],[0,2.35,0]],.026,8,{world:true});M.use(MAT.lamp,0xff5a18,0,46);M.turn(0,2.35,0,[[0,.03],[.03,.07],[.09,.085],[.15,.06],[.19,.01]],12);return M.build();
}
// The square of earth a tree gets, with a hoop of iron to keep dogs out.
export function pit(){
  const M=new Mason(1024);M.home(0,0,0,1,0);M.use(MAT.brown,0x5a4a40,3);M.face([-.56,.006,.56],[.56,.006,.56],[.56,.006,-.56],[-.56,.006,-.56],[0,1,0],[[0,0],[.5,0],[.5,.5],[0,.5]],[.4,.4,.4,.4]);M.use(MAT.granite,0x9a9a98,4);for(const [a,b,c,d] of [[-.64,-.64,.64,-.55],[-.64,.55,.64,.64],[-.64,-.55,-.55,.55],[.55,-.55,.64,.55]])M.box(a,0,b,c,.022,d,'u');M.use(MAT.enamel,0x20282a,3);for(const [x0,z0,x1,z1] of [[-.6,-.6,.6,-.6],[.6,-.6,.6,.6],[.6,.6,-.6,.6],[-.6,.6,-.6,-.6]])for(let k=0;k<3;k++){const a=k/3,b=(k+1)/3,p=t=>[x0+(x1-x0)*t,z0+(z1-z0)*t],h=[];for(let i=0;i<=8;i++){const [x,z]=p(a+(b-a)*(.04+.92*i/8));h.push([x,.02+.34*sin(i/8*PI)**.45,z])}M.tube(h,.011,5,{world:true})}
  // What the plane tree let go of in October.
  const r=dice(9);for(let i=0;i<16;i++){const a=r()*TAU,x=(r()-.5)*1.0,z=(r()-.5)*1.0,s=.05+.03*r();M.use(MAT.leaf,[0x4a2c14,0x5a3a1a,0x3a2410,0x6a4a20][i%4]);leaf(M,x,.014+.004*r(),z,a,s,.3*r())}return M.build();
}
// Five points, curled.
export function leaf(M,x,y,z,a,s,curl=.2){const c=M.vert([x,y,z],[0,1,0],0,0),f=M.n,R=[1,.42,.85,.36,.62,.25,.30,.25,.62,.36,.85,.42];R.forEach((r,i)=>{const t=a+i/12*TAU;M.vert([x+cos(t)*r*s,y+curl*s*r*r*.5,z+sin(t)*r*s],[-cos(t)*curl,1,-sin(t)*curl],0,0)});for(let i=0;i<12;i++)M.tri(c,f+(i+1)%12,f+i)}
export function tank(){
  // A barrel of rain on four legs. The Village has one on every tall roof.
  const M=new Mason(2048);M.use(MAT.iron,0x3a3c3e,3);for(const x of [-1,1])for(const z of [-1,1]){M.tube([[x*1.15,0,z*1.15],[x*1.0,2.6,z*1.0]],.06,4,{world:true})}for(const [a,b] of [[[-1.1,.2,-1.1],[1.05,2.4,-1.05]],[[1.1,.2,-1.1],[-1.05,2.4,-1.05]],[[-1.1,.2,1.1],[1.05,2.4,1.05]],[[1.1,.2,1.1],[-1.05,2.4,1.05]]])M.tube([a,b],.025,3,{world:true});
  M.home(0,2.6,0,1,0);M.box(-1.25,0,-1.25,1.25,.16,1.25,'');M.use(MAT.wood,0x9a9088,4,0,1);M.turn(0,2.76,0,[[0,1.35],[3.1,1.28]],22);M.use(MAT.iron,0x3a3c3e,3);M.tube([[1.42,0,.3],[1.42,5.9,.3]],.018,4,{world:true});M.tube([[1.42,0,-.05],[1.42,5.9,-.05]],.018,4,{world:true});for(let i=0;i<14;i++)M.tube([[1.42,.4+i*.4,.3],[1.42,.4+i*.4,-.05]],.012,3,{world:true});M.tube([[0,0,0],[0,2.7,0]],.09,6,{world:true});M.use(MAT.iron,0x3a3c3e);for(const y of [.25,.8,1.45,2.1,2.8])M.turn(0,2.76+y,0,[[0,1.36-.02*y],[.05,1.375-.02*y],[.1,1.36-.02*y]],18);M.use(MAT.roof,0x9a9a9a,4);M.turn(0,5.86,0,[[0,1.5],[.02,1.48],[1.25,.06],[1.3,.001]],18);return M.build();
}
// A London plane in December. Every limb is one piece from where it leaves the
// heart of another to its last twig, so nothing ever comes apart.
export function tree(seed,fine=true){
  const M=new Mason(1<<14),r=dice(seed),norm=v=>{const l=hypot(...v)||1;return v.map(k=>k/l)};M.use(MAT.bark,0xb5b5b5,seed);const balls=[];
  const limb=(p,d,len,rad,k)=>{
    const n=[11,7,4,2][k],path=[p],w=[rad*(k?1.25:1)];let q=p,e=d;const lift=[0,.075,.05,.02][k],wob=[.045,.13,.22,.34][k];
    for(let i=1;i<=n;i++){const t=i/n;e=norm([e[0]+(r()-.5)*wob*2,e[1]+(r()-.3)*wob+lift,e[2]+(r()-.5)*wob*2]);const s=len/n*(1.12-.24*t);q=[q[0]+e[0]*s,q[1]+e[1]*s,q[2]+e[2]*s];path.push(q);w.push(rad*(k?1:1)*mix_(1,k?.16:.30,t**.85))}
    if(k===0){w[0]=rad*1.05;w[1]=rad*.98}
    if(fine||k<3)M.tube(path,w,fine?[14,8,5,3][k]:[7,4,3,3][k],{world:true,ao:k?.95:1});if(k===3){if(r()<.10)balls.push(q);return}
    const c=[7,6,5][k],from=k?.22:.34;let turn=r()*TAU;
    for(let i=0;i<c;i++){const t=from+(1-from)*((i+.25+.6*r())/c),x=t*n,j=min(n-1,floor(x)),u=x-j,b=[0,1,2].map(m=>path[j][m]+(path[j+1][m]-path[j][m])*u),a=norm([0,1,2].map(m=>path[j+1][m]-path[j][m])),g=abs(a[1])>.9?[1,0,0]:[0,1,0],A=norm([g[1]*a[2]-g[2]*a[1],g[2]*a[0]-g[0]*a[2],g[0]*a[1]-g[1]*a[0]]),B=[a[1]*A[2]-a[2]*A[1],a[2]*A[0]-a[0]*A[2],a[0]*A[1]-a[1]*A[0]];turn+=2.4+(r()-.5)*.7;const o=k?.75+.4*r():.95+.30*r()-.45*t,s=sin(o),D=[0,1,2].map(m=>a[m]*cos(o)+(A[m]*cos(turn)+B[m]*sin(turn))*s);
      limb(b,norm(D),len*([.60,.56,.50][k])*(1.15-.55*t)*(.8+.4*r()),min(mix_(rad,rad*.3,t)*.72,rad*[.52,.55,.6][k]*(1.1-.5*t)),k+1)}
  };
  // The root flare, buried a hand deep.
  M.turn(0,-.08,0,[[0,.29],[.06,.245],[.14,.195],[.30,.165],[.55,.152]],fine?16:8);for(let i=0;i<5;i++){const a=i/5*TAU+r();M.tube([[cos(a)*.10,.30,sin(a)*.10],[cos(a)*.18,.08,sin(a)*.18],[cos(a)*.34,-.03,sin(a)*.34]],[.055,.062,.02],6,{world:true})}
  limb([0,0,0],norm([(r()-.5)*.07,1,(r()-.5)*.07]),8.2,.150,0);
  // The seeds hang on until spring, like the last guests.
  if(fine){M.use(MAT.brown,0x7a5a3a,3);for(const [x,y,z] of balls){M.turn(x,y-.13,z,[[0,.001],[.006,.012],[.018,.017],[.030,.012],[.035,.001]],6);M.tube([[x,y,z],[x+.005,y-.1,z]],.0018,3,{world:true})}}return M.build();
}
const mix_=(a,b,t)=>a+(b-a)*t;
