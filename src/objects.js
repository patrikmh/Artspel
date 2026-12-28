import {sketch,nightReader} from './portraits.js';
import * as T from 'three';
import {neighbours} from './villagers.js';
const TAU=Math.PI*2;
export const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
export function canvas(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d');draw?.(ctx,w,h);return c
}
export function texture(c){
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
}
export {starrySky} from './sky.js';
const bright=c=>new T.MeshBasicMaterial({color:c}),mat=c=>new T.MeshLambertMaterial({color:c});
function mesh(parent,geo,material,x,y,z){const obj=new T.Mesh(geo,material);obj.position.set(x,y,z);parent.add(obj);return obj}
function cube(p,x,y,z,w,h,d,m){return mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z)}
function flat(p,x,y,z,w,h,map){
 return mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,alphaTest:.02}),x,y,z)
}
const blur=texture(canvas(128,128,c=>{let b=c.createRadialGradient(64,64,0,64,64,64);b.addColorStop(0,'#fff');b.addColorStop(.24,'#ffffff8a');b.addColorStop(.62,'#ffffff19');b.addColorStop(1,'#ffffff00');c.fillStyle=b;c.fillRect(0,0,128,128)}));
export function shine(g,x,y,z,w,color=0xffc241){
 const s=new T.Sprite(new T.SpriteMaterial({map:blur,color,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending}));s.position.set(x,y,z);g.add(s);s.scale.set(w,w,1);return s
}
export function shadow(p,x,y,z,w=2,d=1.6){
 const f=flat(p,x,y+.02,z,w,d,blur);f.rotation.x=-Math.PI*.5;f.material.color.setHex(0x000008); f.material.opacity=.89;f.material.depthWrite=false;return f
}
const wood=mat(0x9d5940),light=mat(0xf5bd5a),bronze=mat(0x836044),black=mat(0x302b56),ivory=mat(0xffebad);
// Cut a piece out of the oil study in the same orientation as the wood
// grain. The unwrapped coordinates work both in Three.js and in software.
function daub(geo,cell,x=0,y=0,w=1,h=1,across=false){
 const uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++){
   const a=uv.getX(i),b=uv.getY(i);
   const u=x+w*(across?b:a),v=y+h*(across?a:b);
   uv.setXY(i,(cell%3+.009+.982*u)/3,(2-Math.floor(cell/3)+.009+.982*v)/3);
 }
 return geo
}
export function details(scene,land,portrait){
 function at(x,z,rot=0){let root=new T.Group();root.position.set(x,land.height(x,z),z);root.rotation.y=rot;scene.add(root);return root}
 for(const material of [wood,light,bronze,black,ivory])material.map=land.pigment;
 const field=land.masonry||land.pigment;
 const plank=(parent,x,y,z,w,h,d,m,i=0)=>mesh(parent,daub(new T.BoxGeometry(w,h,d),6,.01,.16*(i%4),.96,.29,h>w),m,x,y,z);
 const oil=c=>new T.MeshBasicMaterial({map:field,color:c});
 const cool=oil(0x637dc5),edging=oil(0x182446),copper=oil(0xeda64d),grain=oil(0xc28852);
 const easel=at(-3,15,.36);
 for(const dir of [-1,1])plank(easel,.37*dir,1.06,-.13,.088,2.38,.1,grain,1+dir).rotation.z=dir*.22;
 cube(easel,0,1.2,-.28,.12,2.54,.12,wood).rotation.x=.14;
 cube(easel,0,1.48,0,1.25,1.5,.09,wood);
 // Preserve the full painted image on a shallow relief. The ridges of
 // the brow, locks and cheeks change its silhouette at a grazing angle.
 const panel=new T.PlaneGeometry(1.21,1.47,64,78),points=panel.attributes.position;
 const colors=[];
 for(let i=0;i<points.count;i++){
  const x=panel.attributes.uv.getX(i),y=1-panel.attributes.uv.getY(i);
  const mound=(u,v,w,h)=>Math.exp(-(((u-x)/w)**2+((v-y)/h)**2));
  const mask=mound(.526,.42,.19,.25);
  const ridge=.003*Math.sin(138*y+7*Math.sin(41*x+32*y))+.0015*Math.cos(299*x+63*y);
  const relief=.044*mask+.021*mound(.476,.45,.041,.067)+.038*mound(.421,.55,.031,.042)
    +.014*mound(.52,.414,.068,.018)+.012*mound(.491,.684,.098,.061)
    +.011*mound(.605,.535,.049,.048)+.009*mound(.539,.24,.14,.123);
  points.setZ(i,relief+ridge*mask);
  const light=1+ridge*(17+mask*14)+.13*mound(.516,.367,.085,.104)-.18*mound(.69,.55,.095,.15);
  colors.push(light,light,light)
 }
 panel.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const sitter=mesh(easel,panel,new T.MeshBasicMaterial({map:portrait,vertexColors:true,side:T.DoubleSide}),0,1.48,.051);
 sitter.name='Vincent på staffliet';
 const distant=new T.PlaneGeometry(1.21,1.47);
 distant.setAttribute('color',new T.Float32BufferAttribute(Array(12).fill(1),3));
 for(const side of [-1,1]){
  plank(easel,.614*side,1.48,.051,.021,1.5,.033,copper);
  plank(easel,0,1.48+.743*side,.051,1.25,.017,.031,copper,2+side)
 }
 plank(easel,0,.72,.05,1.54,.08,.28,copper);
 plank(easel,0,.69,.19,1.54,.025,.026,edging,3);
 cube(easel,0,2.245,.02,.4,.06,.17,bronze);
 for(let i=0;i<5;i++){
  const paint=mesh(easel,new T.SphereGeometry(.052,10,5),oil([0xffce48,0x418dab,0x314baf,0xffebad,0x58a263][i]),i*.15-.36,.772,.129);
  paint.scale.set(1+.26*Math.cos(i),.48,.67)
 }
 // Vincent offers this brush when the first conversation is over.
 const brush=new T.Group();brush.position.set(.447,.915,.131);
 brush.rotation.z=-.42;easel.add(brush);
 plank(brush,0,0,0,.026,.324,.026,copper);
 plank(brush,0,.145,0,.033,.06,.035,cool);
 mesh(brush,new T.ConeGeometry(.019,.065,7),oil(0xffdf6a),0,.198,0);
 shadow(easel,0,.01,0);
 const easelGlow=new T.PointLight(0xffc56a,3.8,5,2);easelGlow.position.set(-1.3,1,.91);easel.add(easelGlow);
 land.colliders.push({x:-3,z:15,w:1.26,d:.63});
 const villagers=neighbours(at,land,shadow);
 const post=at(2,-4);
 plank(post,0,1.28,0,.16,2.56,.16,edging);
 cube(post,0,2.54,0,.79,.07,.09,bronze);
 for(let i of [0,.16,.28,2.24,2.46,2.65])mesh(post,new T.CylinderGeometry(.13,.16,.08,6),bronze,0,i,0);
 const glass=oil(0x494871);
 const chimney=mesh(post,daub(new T.CylinderGeometry(.34,.235,.62,6),6,.03,.01,.94,.96,true),glass,0,2.93,0);
 const embers=daub(new T.CylinderGeometry(.34,.235,.62,6),8),unlit=chimney.geometry;
 for(let i=0;i<6;i++)cube(post,.286*Math.sin(i*TAU/6),2.93,.286*Math.cos(i*TAU/6),.028,.68,.028,black);
 mesh(post,new T.ConeGeometry(.5,.4,6),black,0,3.46,0);mesh(post,new T.SphereGeometry(.09),bronze,0,3.67,0);
 const lightRef=new T.PointLight(0xffb03f,0,10,1.6);lightRef.position.y=2.65;post.add(lightRef);const beam=shine(post,0,2.93,0,5);
 land.colliders.push({x:2,z:-4,w:.25,d:.25});
 const table=at(-20,-22.6,.1);
 plank(table,0,.87,0,2.36,.1,1,grain,3);
 plank(table,0,.906,.507,2.36,.031,.018,copper);
 plank(table,.01,.77,.395,2,.119,.074,grain,2);
 for(let a of [-1,1])for(let b of [-1,1])plank(table,a*.95,.41,b*.366,.1,.84,.12,grain,1+a);
 cube(table,-.41,.94,.06,1.04,.04,.69,ivory).rotation.y=.22;
 const paper=texture(canvas(512,600,sketch));
 const portraitBoy=flat(table,0,1.46,-.22,.91,1.07,paper);
 portraitBoy.name='Pojkens skiss';portraitBoy.rotation.x=-.14;
 cube(table,0,1.46,-.258,.968,1.122,.052,wood).rotation.x=-.14;
 mesh(table,new T.CylinderGeometry(.041,.062,.409,11),oil(0xffe4a3),.76,1.13,0);
 mesh(table,new T.CylinderGeometry(.139,.102,.049,14),bronze,.76,.949,0);
 mesh(table,new T.CylinderGeometry(.005,.007,.063,5),black,.76,1.35,0);
 const flame=mesh(table,new T.SphereGeometry(.036,10,7),bright(0xffdda0),.76,1.398,0);
 flame.scale.set(.73,1.92,.75);flame.rotation.z=-.16;
 shine(table,.76,1.43,0,.94);
 plank(table,.324,.952,.18,.029,.028,.467,edging).rotation.y=-.63;
 plank(table,.47,.953,-.024,.026,.025,.048,copper).rotation.y=-.63;
 const candle=new T.PointLight(0xffa646,3,4);candle.position.set(.66,1.56,.3);table.add(candle);land.colliders.push({x:-20,z:-22.6,w:2.4,d:1});
 const returnGate=at(0,27,Math.PI);
 for(const s of [-1,1]){
 cube(returnGate,1.27*s,1.97,0,.17,4.18,.19,light);cube(returnGate,1.17*s,1.97,.1,.027,4,.02,bright(0xffdd8d));cube(returnGate,0,1.96+1.98*s,0,2.73,.18,.19,light);
 }
 const dust=new T.BufferGeometry();const v=new Float32Array(600*3);
 for(let i=0;i<v.length;i+=3){v[i]=(Math.random()-.5)*95;v[i+2]=Math.random()*80-52;v[i+1]=land.height(v[i],v[i+2])+Math.random()*4+.54}
 dust.setAttribute('position',new T.BufferAttribute(v,3));
 const seeds=new T.Points(dust,new T.PointsMaterial({color:0xffe390,size:.11,map:blur,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));scene.add(seeds);
 // The far shutter of the house to the right swings open in response to the lamp.
 const shutters=at(5.888,-6.5,-Math.PI*.5);
 shutters.position.y=land.height(9.2,-5)+1.375;shutters.rotation.z=.026;
 const glow=oil(0xfff29c),oak=oil(0x324579),lapis=oil(0x415ea1);
 // The dark, bevelled inset masks the gap below the sill at glancing angles.
 plank(shutters,0,0,-.074,1.154,1.291,.204,edging);
 mesh(shutters,daub(new T.BoxGeometry(.91,1.04,.037),8),glow,0,0,.042);
 for(const side of [-1,1]){
  plank(shutters,side*.499,0,.049,.093,1.18,.148,oak);
  plank(shutters,side*.47,0,.126,.026,1.15,.011,copper);
 }
 plank(shutters,0,0,.092,.043,1.09,.046,grain,3);
 plank(shutters,0,.05,.083,.91,.041,.046,grain);
 plank(shutters,0,.622,.073,1.29,.125,.18,lapis,2);
 plank(shutters,0,-.644,.121,1.32,.132,.29,cool);
 plank(shutters,0,-.69,.258,1.33,.038,.042,edging);
 // Just in front of the glass, behind both strips of wood.
 const reader=flat(shutters,-.145,.048,.066,.637,1.16,texture(canvas(512,640,nightReader)));
 reader.name='Kvällsläsning';
 reader.material.depthWrite=false;
 reader.renderOrder=1;
 const doors=[-1,1].map(side=>{
  const hinge=new T.Group();hinge.position.set(side*.464,0,.18);shutters.add(hinge);
  plank(hinge,-side*.231,0,0,.465,1.12,.061,oak,2+side);
  for(let i=0;i<4;i++){
    const x=-side*(.064+.113*i);
    plank(hinge,x,0,.032,.105,1.088,.014,i%3===0?lapis:cool,i);
  }
  for(const height of [-.358,.345]){
    const batten=plank(hinge,-side*.229,height,.046,.446,.073,.023,edging,3);
    batten.rotation.z=.06*side;
    plank(hinge,-side*.099,height,.063,.17,.028,.021,copper);
  }
  return hinge
 });
 let open,previous;
 const haze=shine(shutters,0,0,.25,3.8);
 const glassWater=new T.Group();scene.add(glassWater);glassWater.position.set(29.4,.15,-30.75);
 const flower=new T.Group();glassWater.add(flower);flower.position.set(0,.01,-.45);
 for(let i=0;i<16;i++){
   const a=TAU*i/16,r=i%2?.17:.32,l=mesh(flower,new T.SphereGeometry(.18,8,6),bright(i%2?0xffdda8:0xfff0d7),r*Math.sin(a),.04+.06*(i%2),r*Math.cos(a));
   l.scale.set(.55,.41,1.54);l.rotation.order='YXZ';l.rotation.y=a;l.rotation.x=-(.13+.36*(i%2))
 }
 const glint=shine(flower,0,.18,0,2.4,0xffd5ab);
 // A little boat exists only on the water. Start at the arch and coast
 // upstream. When the game is restored the lantern waits at the mill.
 const skiff=new T.Group();
 scene.add(skiff);skiff.name='Lyktan på vattnet';
 const hull=[],rgb=[];
 const facet=(a,b,c,d,hex)=>{
  const ink=new T.Color(hex);
  for(const p of [a,b,c,c,d,a]){
   hull.push(...p);rgb.push(ink.r,ink.g,ink.b)
  }
 };
 for(let i=0;i<20;i++){
  const at=(k,side,j)=>{
   const t=k*.05,round=Math.sin(t*Math.PI);
   return [side*(.136+.024*j)*round**.73,.021+j*.046+.112*(1-round),t*1.52-.76]
  };
  for(const side of [-1,1])for(let j=0;j<5;j++){
   facet(at(i,side,j),at(i+1,side,j),at(i+1,side,j+1),at(i,side,j+1),
     [0x111231,0x6a2c25,0xbb5429,0x4c2639,0xffbf55][j]+(i%4)*0x030403)
  }
  facet(at(i,-1,4),at(i+1,-1,4),at(i+1,1,4),at(i,1,4),i%3?0x201636:0x302540)
 }
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute(hull,3));
 shape.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 mesh(skiff,shape,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0);
 plank(skiff,0,.33,-.26,.032,.5,.036,copper);
 plank(skiff,0,.59,-.34,.04,.035,.23,edging);
 mesh(skiff,new T.IcosahedronGeometry(.098,1),bright(0xffed9b),0,.46,-.42).scale.y=1.25;
 const lampGlow=shine(skiff,0,.46,-.42,1.52,0xffb837);
 const ripple=mesh(skiff,new T.CircleGeometry(.21,15),bright(0xffc258),0,.051,-.86);
 ripple.rotation.x=-Math.PI*.5;ripple.scale.y=.35;
 let departure,launched;
 function drift(t,s){
  const afloat=s.art.some(a=>a.tag==='bridge');
  if(afloat!==launched){departure=launched===undefined?t-14:t;launched=afloat}
  const age=t-departure;
  const z=-13.92-14.9*(1-(1-clamp(age/13))**1.42);
  skiff.visible=afloat&&Math.hypot(s.x-26,s.z-z)<46;
  if(!skiff.visible)return;
  skiff.position.set(land.riverX(z),.043+.015*Math.sin(t*2.7),z);
  skiff.rotation.y=Math.atan(land.riverX(z+.5)-land.riverX(z-.5))+.04*Math.sin(t*2);
  skiff.rotation.z=.091*Math.cos(t*2.56);
  lampGlow.material.opacity=.65+.11*Math.cos(t*5.7);
  ripple.scale.x=.54+.33*Math.sin(t*7)
 }
 let copies=[],prior=null;
 return function(t,s,waterPage=-1,cam){
  villagers(t,s,cam);drift(t,s);
  brush.visible=!s.vincent;
  if(cam)sitter.geometry=cam.position.distanceToSquared(easel.position)<18*18?panel:distant;
  // If the return frame sits directly between the traveller and camera, look past it.
  if(cam)returnGate.visible=(cam.position.z-27)*(s.z-27)>=0||Math.abs(cam.position.x)>2.6;

  const star=s.art.find(a=>a.tag==='star');
  if(star!==prior){
   for(const c of copies){glassWater.remove(c);c.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}
   copies=[];prior=star;
   if(star)for(const side of [-1,1]){
    const c=artObject({...star,xyz:[0,0,0],scale:1.36,yaw:0,mark:null});
    c.rotation.x=-1.24;c.scale.set(1,.95,.27);glassWater.add(c);copies.push(c)
   }
  }
  glassWater.visible=!!s.linked;flower.scale.setScalar(waterPage===3||s.finished?.86:.33);
  for(const [i,c] of copies.entries()){
   const separated=waterPage===1||waterPage===2;
   c.position.set((i?1:-1)*(separated?1.18:.56)+.1*Math.sin(t*1.41),.23+.045*Math.sin(t*2+i),.09*Math.sin(t+i));
   c.rotation.z=.12*Math.sin(t)+(i&&separated?.88:0);
  }
  glint.material.opacity=.57+.23*Math.sin(t*2);
  open??=Number(!!s.light);
  open+=(Number(!!s.light)-open)*(1-Math.exp(-3.1*clamp(t-(previous??t),0,.12)));
  previous=t;glow.color.setRGB(.052+1.41*open,.067+1.15*open,.17+.63*open);
  reader.visible=open>.014;
  reader.material.opacity=Math.min(1,open*1.12);
  reader.rotation.z=.027+.031*Math.cos(t*.69);
  reader.position.y=.048+.01*Math.sin(t*.69);
  haze.material.opacity=.42*open;
  chimney.geometry=s.light?embers:unlit;
  doors[0].rotation.y=-open*2.85;doors[1].rotation.y=open*2.85;haze.visible=!!s.light;
 
  glass.color.setHex(s.light?0xfffacc:0x5c76a9);beam.visible=!!s.light;lightRef.intensity=s.light?15+Math.sin(t*5):0;candle.intensity=2.9+Math.sin(t*10)*.45;
  seeds.position.set(Math.sin(t*.47)*(s.wind?2.4:.3),Math.cos(t*.56)*.27,Math.sin(t*.4)*.79);seeds.material.opacity=.77+.14*Math.cos(t);
 }
}
// Cross sections of loaded bristles, a chisel edge and a fingertip.
// Each row gives the sideways offset, height of the ridge and pigment
// mixed towards pale yellow (+) or a deep indigo shadow (-).
const relief=[
 [[-1,0,-.52],[-.78,.44,.60],[-.58,.22,-.23],[-.32,.37,.11],[-.05,.27,-.23],
  [.14,.39,.33],[.65,.24,-.08],[1,0,-.64],[.36,-.22,.13],[-.52,-.32,-.05]],
 [[-1,0,-.33],[-.91,.32,.72],[-.72,.10,-.23],[-.55,.14,.12],
  [.46,.08,-.07],[.83,.07,.07],[1,0,-.63],[.14,-.12,.10]],
 [[-1,0,-.42],[-.63,.19,-.12],[-.26,.24,.14],[.1,.24,.04],[.58,.17,-.15],
  [1,0,-.48],[.35,-.18,.05],[-.49,-.18,-.07]]
];
export function artObject(work){
 const g=new T.Group();g.position.set(...work.xyz);g.rotation.y=work.yaw;
 const {color,kind,knots,tag}=work;
 g.userData.base=g.position.y;g.userData.kind=kind;
 const points=knots.flat();
 if(!points.length)return g;
 const xmin=Math.min(...points.map(p=>p[0])),xmax=Math.max(...points.map(p=>p[0])),ymin=Math.min(...points.map(p=>p[1])),ymax=Math.max(...points.map(p=>p[1]));
 const scale=work.scale||2.45,unit=scale/Math.max(.12,xmax-xmin,ymax-ymin);
 const positions=[],pigments=[],index=[],pale=new T.Color(0xfff5c1),indigo=new T.Color(0x17142f);
 // Bake colour and directional relief into one mesh for the entire work,
 // including the signature. Both renderers use the same vertex colours.
 function stroke(pts,path,signature=false){
  if(pts.length<2)return;
  const tool=path[0][4]||0,blade=tool===1;
  const profile=relief[tool]||relief[0],count=profile.length;
  const pigment=new T.Color(signature?0xffecba:path[0][3]||color);
  const shades=profile.map(([,,tone])=>pigment.clone().lerp(tone>0?pale:indigo,Math.abs(tone)));
  const line=new T.CatmullRomCurve3(pts),steps=Math.min(signature?50:96,Math.max(4,pts.length));
  const samples=line.getPoints(steps);
  const start=positions.length/3;
  let ux=1,uy=0;
  for(let i=0;i<=steps;i++){
   const a=samples[Math.max(0,i-1)],b=samples[Math.min(steps,i+1)],p=samples[i];
   const dist=Math.hypot(b.x-a.x,b.y-a.y);
   if(dist>1e-6){ux=(b.x-a.x)/dist;uy=(b.y-a.y)/dist}
   const at=i/steps*(path.length-1),k=Math.min(path.length-2,Math.floor(at));
   const weight=(path[k][2]||10)*(1-at+k)+(path[k+1][2]||10)*(at-k);
   const r=signature ? .009 : Math.min(.21,weight*.0054);
   const end=i===0?-1:i===steps?1:0;
   for(let j=0;j<count;j++){
    const [side,lift]=profile[j],dab=tool===0&&!signature ? .082*Math.sin(i*.72+j*2.7) : 0;
    const width=r*(side+dab)*(end&&!blade ? .76 : 1);
    const along=r*(blade ? .52*side : end*(.54-.37*side*side));
    positions.push(p.x-uy*width+ux*along,p.y+ux*width+uy*along,p.z+r*(lift+dab));
    const c=shades[j],tint=1+dab*1.35;
    pigments.push(c.r*tint,c.g*tint,c.b*tint);
    if(i){
     const u=start+(i-1)*count+j,v=start+(i-1)*count+(j+1)%count;
     index.push(u,u+count,v,v,u+count,v+count)
    }
   }
  }
  for(const first of [start,start+steps*count]){
   for(let j=1;j<count-1;j++)index.push(first,first+j,first+j+1)
  }
 }
 for(const [i,path] of knots.entries()){
  stroke(path.map(([x,y])=>new T.Vector3((x-(xmin+xmax)/2)*unit,((ymin+ymax)/2-y)*unit,
    .034*Math.sin(5*x+3*y)+i*.014)),path)
 }
 for(const path of work.mark||[]){
  stroke(path.map(([x,y])=>new T.Vector3(.26*scale+.56*x,-.59*scale-.24*y,.12)),path,true)
 }
 // The motif awakened by the signature grows behind the original marks.
 // Give its corona or foliage the same layered paint as the visitor's hand.
 if(kind==='sun'||tag==='light'||tag==='star'){
  const spiral=Array.from({length:42},(_,i)=>{
   const a=i*.45,r=.0043*i;
   return [Math.sin(a)*r,Math.cos(a)*r,10-i*.12,color]
  });
  stroke(spiral.map(([x,y])=>new T.Vector3(x,y,-.066)),spiral);
  shine(g,0,0,.1,scale*1.6,color)
 }else if(kind==='cypress'){
  for(let i=-4;i<=4;i++){
   const lean=i*.085,layer=Math.abs(i);
   const leaf=new T.Color(color).lerp(indigo,.08+.41*Math.sin(1.7*i)**2);
   const tips=Array.from({length:12},(_,j)=>{
    const t=j/11;
    return [lean*(.64+.4*Math.sin(t*4))+.06*Math.sin(10*t+i*.6),
      -.84+.06*Math.sin(i)+t*(1.83-layer*.18-.05*Math.cos(3*i)),
      1.4+(1-t)*7+12*Math.sin(t*Math.PI),leaf]
   });
   stroke(tips.map(([x,y])=>new T.Vector3(x,y,-.084-layer*.019)),tips)
  }
 }
 if(index.length){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(pigments,3));
  geo.setIndex(index);
  const paint=mesh(g,geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0);
  paint.name='Färg i relief'
 }
 return g;
}
