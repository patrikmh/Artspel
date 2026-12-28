import * as T from 'three';
import {Paint,add,tint,mul,sampler} from './pigment.js';

const {sin,cos,min,max,atan2,PI,abs}=Math,turn=2*PI;
const smooth=u=>{u=min(1,max(0,u));return u*u*(3-2*u)};
const up=[0,1,0];
const slate=[0x4a6687,0x6286ac,0x6485a6,0x8198bb,0x65749c,0x899ebd];
const plume=[0xedece0,0xfffbcf,0xb7d2d3,0xfff2d5,0xe3e0ef];
const indigo=[0x30345a,0x201c42,0x151d3f,0x333767,0x404c75];
const night=0x1e203e,ivory=0xfff6d2,marigold=0xf09c35;
const group=(root,x=0,y=0,z=0)=>{
 const b=new T.Group();b.position.set(x,y,z);root.add(b);return b
};

// Contour feathers lie in the plane of the flank. The rachis breaks
// the plumage into short blue, pearl and lilac glazes.
function feather(p,a,b,w,col,light,r){
 const v=b.map((n,i)=>n-a[i]),len=Math.hypot(v[0],v[1])||1;
 const at=(u,q)=>add(a,v[0]*u-v[1]*q/len,v[1]*u+v[0]*q/len,v[2]*u);
 const bend=r(-.39,.39)*w;
 const mid=at(.64,bend);
 p.quad(a,at(.39,w),at(.77,w*.68+bend),b,col,light);
 p.quad(a,at(.37,-w),at(.79,bend-w*.87),b,mul(col,.83),col);
 p.dash(a,mid,w*.115,col,w*.082,light);
 p.dash(mid,b,w*.09,light,.0001,ivory)
}

function face(p,parent,r,pick){
 const h=group(parent);
 p.oval(-.024,.007,0,.159,.108,.103,0xfff3d9,14);
 p.oval(-.139,-.004,0,.086,.051,.056,0xe4cc86,11);
 // A wedge, dark above and lucid at its cutting edge.
 const point=[-.582,-.046,0],tip=[-.568,-.053,0];
 for(const d of [-1,1]){
   const edge=[-.15,-.013,.051*d];
   p.tri(edge,[-.136,.044,0],point,0xc17b34,0xffb345);
   p.tri(edge,[-.146,-.057,0],tip,0xffb341,0xf5bd50);
   p.dash(edge,point,.005,0x653329,.0014,0x7d3726);
   p.dash([-.193,.014,.032*d],[-.494,-.035,.007*d],.0053,0xffec75,.001,ivory);
   p.dash([-.226,.006,.034*d],[-.267,.001,.031*d],.005,0x593a29,.0028,0x51251e);
   // The black eyebrow runs into the two fine occipital plumes.
   for(let j=0;j<20;j++){
     const v=j/20;
     const a=[-.103,.043+.031*v,.071*d],b=[.037,.028+.048*v,(.097-.015*v)*d],c=[.174,.062*v,.018*d];
     const k=pick(indigo);
     p.dash(a,b,.006,k,.009,night);p.dash(b,c,.009,night,.003,k)
   }
   for(let j=0;j<3;j++){
     const q=r(-.009,.013),k=pick(indigo);
     let a=[.051,.071+q,.06*d];
     for(let i=1;i<=7;i++){
       const u=i/7,b=[.051+u*(.29+q*6),.07-.09*u*u+q-.022*j*u,d*(.045+.02*u)];
       p.dash(a,b,.014*(1-u)+.002,k,.014*(1-u)+.0001,night);a=b
     }
   }
   for(let i=0;i<38;i++){
     const u=r(-.88,.97),v=r(-.58,.1),q=Math.sqrt(max(.05,1-u*u-v*v));
     const a=[-.024+.144*u,.095*v,.102*d*q];
     p.dash(a,add(a,.034,-.012,-u*.017*d),.006,pick(plume),.001,ivory)
   }
   p.oval(-.101,.022,.083*d,.034,.029,.012,0x39343b,9);
   p.oval(-.101,.023,.09*d,.025,.023,.009,0xffd954,11);
   p.oval(-.109,.021,.097*d,.012,.014,.006,0x11182f,9);
   p.oval(-.112,.028,.102*d,.004,.004,.003,0xffffff,5)
 }
 p.mesh(h,'Aigrette');
 return h
}

// The S-curve tucks into the shoulders for flight. Three skin bindings
// keep all the long cream and slate throat feathers riding the same curve.
function throat(p,trunk,r,pick){
 const poses=[
  [[-.151,.025],[-.289,.183],[-.404,.338],[-.372,.494],[-.249,.633],[-.237,.797],[-.344,.88]],
  [[-.151,.025],[-.271,.071],[-.433,.123],[-.479,.225],[-.351,.296],[-.329,.346],[-.46,.394]],
  [[-.151,.025],[-.36,.175],[-.513,.37],[-.392,.588],[-.183,.609],[-.04,.483],[-.018,.32]]
 ];
 const rays=poses.map(path=>new T.CatmullRomCurve3(path.map(([x,y])=>new T.Vector3(x,y,0))));
 const radii=[.152,.156,.118,.077,.068,.071,.085];
 const maps=[[],[],[]];
 const point=(u,phi,pad=0)=>{
   const j=min(5,Math.floor(u*6)),f=u*6-j;
   const width=radii[j]*(1-f)+radii[j+1]*f+pad;
   const points=rays.map(curve=>{
     const v=curve.getPoint(u),d=curve.getTangent(u);
     return [v.x-width*d.y*cos(phi),v.y+width*d.x*cos(phi),width*sin(phi)]
   });
   return points
 };
 const quad=(a,b,c,d,k,l)=>{
   for(let j=0;j<3;j++)maps[j].push(...a[j],...b[j],...c[j],...d[j]);
   p.quad(a[0],b[0],c[0],d[0],k,l)
 };
 for(let i=0;i<22;i++)for(let j=0;j<13;j++){
   const a=i/22,b=(i+1)/22,u=j*turn/13,v=(j+1)*turn/13;
   const k=tint(0x69799c,ivory,.49+.46*cos(u)+r(-.06,.06));
   quad(point(a,u),point(b,u),point(b,v),point(a,v),k,tint(k,0xffe6ce,.24))
 }
 for(let i=0;i<275;i++){
   const a=r(.04,.987),b=max(0,a-r(.021,.15)),phi=r(-PI,PI);
   const dark=abs(phi)<.73&&a<.83&&abs(sin(phi*6))>.81;
   const w=r(.022,.148),k=dark?pick(indigo):abs(phi)<1.86?pick(plume):pick(slate);
   const offset=r(.001,.012);
   quad(point(a,phi-w,offset),point(a,phi+w,offset),point(b,phi+w*.37,offset+.009),point(b,phi,offset+.009),k,tint(k,ivory,dark?.12:.41))
 }
 const mesh=p.mesh(trunk,'Gorge'),attribute=mesh.geometry.attributes.position;
 const [start,flight,preen]=maps.map(a=>new Float32Array(a));
 mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.45,0),1);
 const head=face(p,trunk,r,pick);
 let lastA=-1,lastB=-1;
 return (a,b,t)=>{
   if(a!==lastA||b!==lastB){
     for(let i=0;i<start.length;i++)attribute.array[i]=start[i]*(1-a-b)+flight[i]*a+preen[i]*b;
     attribute.needsUpdate=true;
     lastA=a;lastB=b;
   }
   const end=poses[0][6].map((q,i)=>q*(1-a-b)+poses[1][6][i]*a+poses[2][6][i]*b);
   head.position.set(end[0]-.028,end[1],0);
   head.rotation.set(.044*sin(2*t),.24*sin(t*.73)-b*2.83,.083+.059*sin(t*1.35)-a*.125+b*(.35+.187*sin(8*t)))
 }
}

function mantle(p,trunk,r,pick){
 p.oval(.017,0,0,.467,.219,.202,0x93a4bf,18);
 for(const d of [-1,1]){
   // Tail flights show beyond the folded coverts.
   for(let j=0;j<9;j++){
     const a=j/8;
     feather(p,[.119,.043,.15*a*d],[.678-.114*a,-.048+.073*a,.08*a*d],.065,pick(indigo),pick(slate),r)
   }
   for(let j=0;j<7;j++){
     const a=j/6;
     feather(p,[0,.02,.147*d],[.551+.081*a,-.119+.107*a,.095*d],.074,pick(indigo),pick(slate),r)
   }
   for(let j=0;j<8;j++){
     const lat=j/7*2.64-1.42,depth=.224*cos(lat),h=.208*sin(lat);
     for(let k=4;k>=0;k--){
       const x=-.37+.133*k+r(-.016,.016),u=x+.258+r(-.05,.062);
       const a=[x,h*.76+.027,d*(depth*.84+.014)];
       const b=[u,h-.035,d*(depth+.013-.082*max(0,k-2))];
       const ink=k===0?pick(indigo):pick(slate);
       feather(p,a,b,r(.034,.061),ink,tint(ink,pick(plume),r(.09,.69)),r)
     }
   }
   for(let i=0;i<64;i++){
      const u=r(0,.96),x=-.34+u*.36,y=.18-u*.073+r(-.03,.026);
      feather(p,[x,y,d*r(.1,.141)],[x+r(.167,.37),y-r(.018,.11),d*r(.168,.229)],r(.003,.013),pick(slate),pick(plume),r)
   }
   for(let i=0;i<31;i++){
     const a=r(.04,.157),x=r(-.349,-.195);
     feather(p,[x,.063,d*a],[x+r(.04,.17),r(-.29,-.105),d*(a+.06)],r(.006,.026),pick(plume),ivory,r)
   }
 }
 p.mesh(trunk,'Dos et scapulaires')
}

// Primary and secondary flight feathers twist at different moments.
// Their rounded trailing edges are kept distinct at full extension.
function wing(p,trunk,d,r,pick){
 const root=group(trunk,-.153,.108,d*.067);
 const wrist=group(root,-.1,.068,d*.692);
 function blade(part,x,z,dx,dz,w,layer,k,l){
   const dst=Math.hypot(dx,dz),a=dx/dst,b=dz/dst;
   const q=(t,v)=>{
     const width=w*v*(.1+.92*sin(PI*t)**.52);
     return [x+dx*t+b*width,layer+.039*sin(PI*t)-.079*t*t-.013*v*v+sin(z*15)*.01,d*(z+dz*t-a*width)]
   };
   for(let j=0;j<5;j++){
     const u=j/5,v=(j+1)/5;
     p.quad(q(u,-1),q(u,0),q(v,0),q(v,-1),k,l);
     p.quad(q(u,0),q(u,1),q(v,1),q(v,0),mul(k,.79),k);
     p.dash(add(q(u,.03),0,.004,0),add(q(v,.03),0,.005,0),w*.06,l,w*.021,0xd4e1ce,up)
   }
 }
 for(let i=0;i<13;i++){
   const u=i/12;
   blade(root,-.018-.133*u,.025+.675*u,.52-.03*u,.143,.117,.072*u,pick(indigo),pick(slate))
 }
 for(let i=0;i<27;i++){
   const u=i/26;
   blade(root,-.104-.065*u,.7*u,.261+r(-.044,.07),.133,.085,.043+.081*u,pick(slate),pick(plume))
 }
 p.mesh(root,'Rémiges secondaires');
 for(let i=0;i<12;i++){
   const a=i/11;
   blade(wrist,-.054+.069*a,.003,.698*a-.13,.817-.609*a*a+.066*sin(a*PI),.099,.028,pick(indigo),pick(slate))
 }
 for(let i=0;i<14;i++){
   const a=i/13;
   blade(wrist,-.11+.283*a,-.036,.214*a-.053,.369-.073*a,.071,.069,pick(slate),pick(plume))
 }
 p.mesh(wrist,'Rémiges primaires');
 return (flap,open)=>{
   root.visible=open>.014;
   if(!root.visible)return;
   root.scale.set(.9+.1*open,.65+.35*open,open);
   root.rotation.set(d*(-.19+.718*sin(flap)),d*.057,.14*cos(flap));
   wrist.rotation.set(d*(.52*sin(flap-.97)-.16),d*(.102+.13*cos(flap)),.085*sin(flap))
 }
}
function leg(p,parent,d){
 const thigh=group(parent,d*.071,-.056,d*.092);
 const heel=group(thigh,.095,-.383,0);
 const foot=group(heel,-.097,-.421,0);
 p.pole([0,0,0],[.095,-.383,0],.022,0x797645,.016,7);
 p.pole([-.012,0,.008*d],[.086,-.383,.009*d],.009,0xe6b55e,.005,5);
 p.oval(.095,-.383,0,.026,.032,.024,0x77633f,6);
 p.mesh(thigh,'Tibia');
 p.pole([0,0,0],[-.097,-.421,0],.016,0xb09d51,.011,7);
 p.dash([.006,0,.014*d],[-.088,-.411,.012*d],.004,0xffdf84,.002,0xb97237);
 p.mesh(heel,'Tarse');
 for(let j=-1;j<3;j++){
   const z=j===2?0:j*.049,x=j===2?.071:j===0?-.159:-.122;
   p.pole([0,0,0],[x*.75,-.009,z*.85],.013,0xbe8444,.006,5);
   p.pole([x*.75,-.009,z*.85],[x,-.007,z],.007,0x3c364a,.002,5)
 }
 p.mesh(foot,'Doigts');
 return (flight,step)=>{
   thigh.rotation.z=1.09*flight+d*step;heel.rotation.z=.29*flight-.123*step;foot.rotation.z=-1.24*flight
 }
}

// A few flecks of paint float exactly where rays to the reflected
// shoulder, neck and bill cross the water. Move the viewer and they
// separate in perspective, even in the software rendering path.
function waterLight(scene,r,pick){
 const p=new Paint(),v=new T.Vector3(),samples=[];
 const anchors=[[-.932,1.694],[-.51,1.75],[-.355,1.795],[-.26,1.64],[-.324,1.38],
   [-.424,1.18],[-.34,1.02],[-.25,.871],[.01,.835],[.27,.855],[.53,.825]];
 for(let i=0;i<226;i++){
   const j=i%(anchors.length-1),k=r(0,1);
   const x=anchors[j][0]*(1-k)+anchors[j+1][0]*k;
   const h=anchors[j][1]*(1-k)+anchors[j+1][1]*k;
   samples.push([x+r(-.06,.06),-h+r(-.094,.094),r(-.099,.099),r(.047,.16),r(.028,.062)]);
   const c=j<1?marigold:pick([0x303975,0x253672,ivory,0xeed6aa,0x543d83]);
   p.quad([0,0,0],[0,0,0],[0,0,0],[0,0,0],c,pick([c,c,ivory]))
 }
 // Separate fine, broken ochre marks tether the inverted bird to its feet.
 for(const d of [-1,1])for(let i=0;i<42;i++){
   const k=i/42,x=.071*d+.095*(1-abs(2*k-1)),h=.813*k;
   samples.push([x+r(-.017,.017),-h,.092*d,r(.018,.056),r(.007,.031)]);
   p.quad([0,0,0],[0,0,0],[0,0,0],[0,0,0],pick([0x77633f,0x927c66,0xe6b55e]),0xffdf84)
 }
 const brush=p.mesh(scene,'Les éclats du héron',{transparent:true,opacity:.46,depthWrite:false});
 brush.frustumCulled=false;brush.material.forceSinglePass=true;brush.renderOrder=6;
 const pos=brush.geometry.attributes.position;
 // When the two trails meet, separate the cool and warm touches
 // of the reflection until the walker makes room for them to register.
 const doubles=[0x4275ff,0xff7846].map((c,j)=>{
   const m=new T.Mesh(brush.geometry,new T.MeshBasicMaterial({color:c,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.64}));
   m.name=j?'Contre-jour · corail':'Contre-jour · bleu';m.renderOrder=5.8;m.frustumCulled=false;scene.add(m);return m
 });
 const lights=new Paint();
 for(let j=0;j<4;j++)for(let i=0;i<35;i++){
   const a=turn*i/35+r(-.02,.087),b=a+r(.035,.19),d=.39+j*.23+r(-.04,.04);
   lights.dash([d*cos(a),.024,d*sin(a)],[d*cos(b),.025,d*sin(b)],r(.007,.023),
     pick([0xa3d5cc,0xa7bbe9,0x7f9acb,0xffd393]),.002,ivory,up)
 }
 const ring=lights.mesh(scene,'Empreinte sur l’eau',{transparent:true,opacity:.65,depthWrite:false});
 ring.material.forceSinglePass=true;ring.renderOrder=5;ring.position.set(6.3,0,1.8);
 return (time,cam,bird,quiet,lit,landing,apart=0)=>{
   const eye=cam?.position;
   const show=!!eye&&eye.y>.05&&!quiet;
   brush.visible=show&&bird.visible===false;
   ring.visible=show&&(brush.visible||landing>0);
   for(let j=0;j<2;j++){
     const m=doubles[j];m.visible=brush.visible&&apart>.002;
     if(!m.visible)continue;
     m.position.set((j?1:-1)*apart*(.91+.064*sin(time*4)),.002*j,.06*sin(time*2.7+j*3)*apart);
     m.material.opacity=.67*min(1,apart*4)
   }
   if(!show)return;
   ring.material.opacity=(lit?.92:.72)*max(landing,brush.visible?.8:0);
   ring.material.color.setHex(lit?0xffdda2:0xb1deff);
   ring.rotation.y=.18*time;
   ring.scale.setScalar(.84+.13*sin(time*2.7)+.42*landing);
   if(!brush.visible)return;
   const rx=cam.matrixWorld.elements[0],rz=cam.matrixWorld.elements[2];
   brush.material.opacity=(lit?.94:.89)*(1-.68*apart);brush.material.color.setHex(lit?0xffdf96:0xe9f9ff);
   for(let i=0;i<samples.length;i++){
     const [a,b,c,width,thickness]=samples[i];
     v.set(a,b,c).applyMatrix4(bird.matrixWorld);
     const f=(eye.y-.022)/(eye.y-v.y),w=width*(.69+.38*cos(7.23*i+2*time)),h=thickness;
     const x=eye.x+(v.x-eye.x)*f+.045*sin(i*.88+2*time),z=eye.z+(v.z-eye.z)*f;
     pos.setXYZ(4*i,x-rx*w,.027,z-rz*w);
     pos.setXYZ(4*i+1,x-rz*h,.028,z+rx*h);
     pos.setXYZ(4*i+2,x+rx*w,.028,z+rz*w);
     pos.setXYZ(4*i+3,x+rz*h,.027,z-rx*h)
   }
   pos.needsUpdate=true
 }
}

export function makeHeron(scene){
 const [r,pick]=sampler(180747),p=new Paint();
 const bird=group(scene,6.3,0,1.8);bird.name='Le héron';bird.scale.setScalar(1.16);
 const trunk=group(bird,0,.861,0);
 mantle(p,trunk,r,pick);
 const neck=throat(p,trunk,r,pick);
 const wings=[wing(p,trunk,1,r,pick),wing(p,trunk,-1,r,pick)];
 const legs=[leg(p,trunk,1),leg(p,trunk,-1)];
 const reflection=group(scene);
 reflection.name='Reflet · Héron';reflection.scale.y=-1;
 const echoes=[];
 const ink=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false});
 bird.traverse(source=>{
   if(!source.isMesh)return;
   const mesh=new T.Mesh(source.geometry,ink);
   mesh.matrixAutoUpdate=false;mesh.layers.set(4);mesh.userData.reflectedSource=source;
   reflection.add(mesh);echoes.push([source,mesh])
 });
 const light=waterLight(scene,r,pick);
 const tones=[0xd9e9ff,0xd7bcd6,0xfff9d2,0xffb899].map(c=>new T.Color(c));
 let lifted=-Infinity,previous=false,first=true;
 return (t,s,cam)=>{
   const f=s.garden?.flight,free=!!f?.liberated,lit=f?.thread>0;
   const hidden=!!s.study;
   bird.visible=free&&!hidden;
   reflection.visible=!hidden&&scene.userData.pond?.visible!==false;
   if(hidden){light(0,cam,bird,true,false,0);return}
   if(!free)lifted=-Infinity;
   else if(!previous||t<lifted)lifted=first||s.reduced?t-11:t;
   first=false;previous=free;
   const clock=s.reduced?0:t;
   const elapsed=s.reduced||!free?10:(t-lifted)%35.7;
   const birth=free&&!s.reduced?1-smooth((t-lifted)/.86):0;
   const launch=smooth((elapsed-.54)/.76),land=smooth((elapsed-6.56)/1.07);
   const fly=launch-land,open=smooth((elapsed-.44)/.62)-smooth((elapsed-7.22)/.86);
   const phase=turn*smooth((elapsed-.51)/7.18),flap=clock*12.7;
   const preen=smooth((elapsed-11.05)/1.43)-smooth((elapsed-14.7)/1.68);
   const tilt=.066*sin(1.09*clock);
   const yaw=atan2(-2.51*sin(phase),3.46*cos(phase));
   bird.position.set(6.3-3.46*sin(phase),fly*(1.71-.58*cos(phase)+.066*cos(flap)),1.8+2.51*(cos(phase)-1));
   // Keep the virtual bird still under the surface as the real one rises.
   reflection.position.y=-1.945*birth;
   bird.position.y+=reflection.position.y;
   bird.rotation.y=yaw+(.11+tilt)*(1-fly);
   trunk.rotation.x=fly*(.14+.078*sin(phase));
   trunk.rotation.z=fly*(-.074*cos(phase)+.02*sin(flap));
   for(const fn of wings)fn(flap,open);
   for(const fn of legs)fn(fly,.063*sin(phase*3)*fly);
   neck(fly,preen,clock);
   bird.updateMatrixWorld(true);
   const colour=tones[s.garden?.light??0]||tones[0];
   ink.color.copy(colour).multiplyScalar(free?.94:lit?1.69:1.41);
   for(const [source,mesh] of echoes){
     source.material.color.copy(colour);
     mesh.visible=source.parent.visible&&(source.parent.parent===bird||source.parent.parent.visible);
     if(!mesh.visible)continue;
     mesh.matrix.copy(source.matrixWorld);mesh.matrixWorldNeedsUpdate=true
   }
   const space=smooth((Math.hypot((s.x??6.3)-6.3,(s.z??2.7)-2.7)-.8)/2.2);
   const still=1-smooth(((s.speed??0)-.1)/1.9);
   const dawn=scene.userData.giverny?.x??+(s.garden?.light===1);
   const apart=f?.thread===2&&!free?1-space*(.54+.46*dawn)*(.56+.44*still):0;
   light(clock,cam,bird,!reflection.visible,lit,min(1,max(0,open-.56*fly)),apart)
 }
}
