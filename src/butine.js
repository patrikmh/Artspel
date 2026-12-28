import * as T from 'three';
import {Paint,add,sampler,tint} from './pigment.js';
import {breeze} from './breeze.js';
import {beds} from './giverny.js';
const {sin,cos,PI,max,min,hypot}=Math,turn=PI*2;
const up=[0,1,0],cream=0xfff8ba,honey=0xffb335,navy=0x2d305a;
const coral=[0x752354,0xba2846,0xf84348,0xff7663,0xffb18d,0xffe6bc];
const iris=[0x20246f,0x293daf,0x285afa,0x4398ff,0x8ddfff,0xd1ffff];
const sat=q=>min(1,max(0,q));

// Sweep each cane from its own bed into the clear space above the path.
// Pivot the spray at the root, so petals and leaf tips share the breeze.
function cane(plant,side){
 const p=new Paint(),[r,pick]=sampler(side>0?790:226);
 const pos=u=>[-side*(.98*u+.087*sin(6.283*u)),1.47*u+.082*sin(PI*u),.69*u*u];
 let last=pos(0);
 for(let i=1;i<=19;i++){
   const v=i/19,at=pos(v);
   p.pole(last,at,.036-v*.012,0x437044,.033-v*.011,6);
   p.dash(add(last,0,0,.033),add(at,0,0,.033),.009,0x9ca747,.003,0xe6e98f);
   if(i%2&&i>2&&i<19){
     const dir=side*(i%4===1?1:-1);
     const tip=add(at,dir*r(.27,.53),r(.09,.26),r(-.19,.24));
     p.pole(at,tip,.01,0x88aa53,.006,4);
     for(const small of [-1,0,1]){
       const q=at.map((a,j)=>a+(tip[j]-a)*(small?.56:.85));
       const rot=i*1.77+small*1.27,hue=pick([0x387875,0x438852,0x3e797d,0x699947]);
       const end=add(q,dir*(small?.19:.36),.07+small*.21,.19*cos(rot)+small*.11);
       const point=(u,w=0)=>{
         const v=sin(u*PI)*w*(small?.084:.113);
         return q.map((a,k)=>a+(end[k]-a)*u+[v*small,v*(.47+sin(rot)),v*.77][k]+(k===1?.069*sin(u*PI):0));
       };
       for(let j=0;j<6;j++){
         const a=j/6,b=(j+1)/6;
         for(const d of [-1,1]){
           p.quad(point(a),point(b),point(b,d),point(a,d),d<0?0x325965:hue,tint(hue,0xb6db66,r(.04,.31)));
           p.dash(add(point(a),0,0,.004),point(b,d),.007,hue,.0014,0xcede84);
         }
         p.dash(add(point(a),0,0,.006),add(point(b),0,0,.006),.008,0xb6cc87,.004,0xebeca6);
       }
     }
   }
   last=at;
 }
 p.mesh(plant,'Canne fleurie');
 const crown=new T.Group();crown.position.fromArray(pos(1));plant.add(crown);
 return crown;
}

// Two poses of the same rolled petals. On opening, the lower lip curls
// down and out before the tight spiral at the centre unwinds.
function petals(c,spread){
 const [r,pick]=sampler(7418),p=new Paint();
 for(let j=0;j<25;j++){
   const layer=j/24,rot=j*2.399+.17,span=r(.83,1.18),base=r(.95,1.08);
   const size=.57*base*(1-.71*layer);
   const depth=.1+.29*layer;
   const shade=pick([c[1],c[2],c[2],c[3]]),rim=pick([c[3],c[4],c[5]]);
   const pt=(u,v,lift=0)=>{
     const angle=rot+span*v*(.59+.41*u)+.36*(1-u)+.28*layer*v;
     const edge=1-.33*v*v+.036*sin(8*v+rot)+.039*sin(4*v+rot);
     const q=(1-.71*layer);
     const rad=spread?size*(.15+.91*u)*edge+.043*q*sin(PI*u):q*(.034+.21*sin(2.64*u))+.033*v*v;
     const z=spread?depth*(.18+.82*u)+.13*sin(PI*u)+.077*v*v+.029*sin(5*v-rot)*u:
       u*(.44+.096*layer)*(.98-.11*v*v);
     return [rad*cos(angle),rad*sin(angle),z+lift];
   };
   for(let b=0;b<8;b++){
     const a=b*.25-1,e=a+.25;
     const light=tint(shade,rim,r(.13,.74));
     for(let k=0;k<4;k++){
       const u=k*.25,v=u+.25;
       p.quad(pt(u,a),pt(u,e),pt(v,e),pt(v,a),
         tint(c[0],light,u),tint(c[1],light,v));
     }
     // Short parallel deposits of opaque pigment and a broken pale edge.
     p.dash(pt(.98,a,.003),pt(.98,e,.003),r(.005,.017),light,r(.004,.01),rim);
     for(let k=0;k<2;k++){
       const v=r(a,e),u=r(.19,.62);
       p.dash(pt(u,v,.004),pt(r(.73,.97),v+.026,.004),r(.003,.016),shade,.0018,rim);
     }
   }
 }
 for(let i=0;i<64;i++){
   const angle=i*2.399,radius=(spread?.106:.012)*Math.sqrt(i/64),tip=spread?r(.403,.47):.12;
   const x=radius*cos(angle),y=radius*sin(angle);
   p.dash([.58*x,.58*y,.32],[x,y,tip],.006,honey,.012,cream);
   p.oval(x,y,tip,.014,.017,.013,pick([cream,0xff990f,0xffff91,0xfdf6c0]),4);
 }
 // Pointed sepals fold back as the pink or blue bud opens.
 for(let i=0;i<7;i++){
   const a=turn*i/7,b=spread?.31:.20;
   const v=(ang,r,z)=>[cos(ang)*r,sin(ang)*r,z];
   const edge=v(a,b,spread?.04:.41);
   for(const d of [-1,1])p.tri(v(a,.022,-.042),v(a+.57*d,.22,.154),edge,0x346951,d>0?0x9ab958:0x538953);
 }
 return p;
}

export function bloom(parent,c){
 const closed=petals(c,false),mesh=closed.mesh(parent,'Rose du jardin');
 const attr=mesh.geometry.attributes.position,rest=attr.array.slice();
 const open=Float32Array.from(petals(c,true).v);
 attr.setUsage(T.DynamicDrawUsage);
 mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(),.81);
 let last=-1;
 return amount=>{
   if(amount===last)return;
   last=amount;
   for(let i=0;i<open.length;i++)attr.array[i]=rest[i]+amount*(open[i]-rest[i]);
   attr.needsUpdate=true;
 };
}

// Hindwing scallops, dark margins with paired eye spots and a hooked
// antenna are drawn at true depth, so the silhouette survives a turn.
export function butterfly(scene,left,right=left){
 const body=new T.Group(),p=new Paint();
 body.name='Papillon du pollen';scene.add(body);
 p.oval(0,0,.032,.019,.018,.104,navy,7);
 p.oval(0,.01,-.072,.026,.023,.027,0x654057,6);
 for(let i=0;i<4;i++)p.dash([-.011,.021,.015+i*.021],[.011,.021,.015+i*.021],.004,honey,.003,cream,up);
 for(const d of [-1,1]){
   const tip=[d*.062,.048,-.142];
   p.pole([d*.007,.017,-.082],tip,.0036,navy,.0021,4);
   p.oval(...tip,.005,.006,.007,cream,4);
 }
 p.mesh(body,'Corps du porte-couleur');
 const wings=[];
 for(const d of [-1,1]){
   const c=d<0?left:right;
   for(const fore of [false,true]){
     const root=[0,0,fore?-.05:.016];
     const pt=(q,u,h=0)=>{
       const w=.95+.047*cos(8*q),reach=fore?.235:.163;
       const dx=reach*w*(.63+.55*cos(q)),dz=(fore?-.065:.068)+w*(fore?.097:.084)*sin(q)-(fore?.14:-.27)*dx;
       return [d*u*dx,.016*u*sin(2*q)+h,u*dz+(1-u)*root[2]];
     };
     for(let j=0;j<24;j++){
       const a=j*PI/12,b=a+PI/12;
       p.tri(root,pt(a,.87),pt(b,.87),c[2],j%4?c[4]:cream);
       p.quad(pt(a,.82),pt(b,.82),pt(b,1),pt(a,1),c[1],navy);
       if(!(j%2))p.dash(root,pt(b,.86,.002),.004,navy,.002,c[0],up);
       if(cos(a)>-.05&&j%2===0)p.oval(...pt(a,.912,.004),.008,.006,.009,cream,4);
     }
   }
   wings.push(p.mesh(body,'Ailes de soie'));
 }
 return {body,wings};
}

function grains(parent,c){
 const p=new Paint(),[r,pick]=sampler(1748);
 for(let i=0;i<36;i++){
   const a=r(0,turn),d=r(.13,.49);
   const q=[cos(a)*d,.17+r(-.06,.56),sin(a)*d];
   p.dash(q,add(q,.006,.026,.004),.01,pick([c[4],cream,honey]),.004,cream);
 }
 const mesh=p.mesh(parent,'Poussière dorée',{transparent:true,opacity:.7,depthWrite:false,blending:T.AdditiveBlending});
 mesh.material.forceSinglePass=true;mesh.renderOrder=5;
 return mesh;
}

function makeBed(scene,side){
 const {ink:colour,hour,x:centreX}=beds[side===1?'east':'west'];
 const plant=new T.Group();
 plant.name=side===1?'Rosier corail':'Rosier bleu';
 plant.position.set(centreX+side*.98,.32,-49.73);scene.add(plant);
 const c=side===1?coral:iris;
 const neck=cane(plant,side),head=new T.Group();neck.add(head);
 head.rotation.order='YXZ';head.rotation.y=-.47*side;
 const open=bloom(head,c),pollen=grains(neck,c),{body,wings}=butterfly(scene,c);
 const orchard=scene.getObjectByName('Le Clos Normand')?.userData.orchard;
 const a=side===1?1.41:1.83;
 const [x,y]=orchard?.section(a)||[3.12*cos(a),2.65+3.12*sin(a)];
 // Follow the curved canes in lightstudy's memoryRose to the two side rosettes.
 const landing=new T.Vector3(x,y+.34-(side===1?1.23:1.36)+.09,(orchard?.hoops[2]??-45)+.29+9*.036+.23);
 for(let j=0;j<9;j++)landing.x+=.066*sin(j*.81+a);
 const centre=new T.Vector3(centreX,1.79,-49.04),destination=new T.Vector3();
 let opening=0,previous=-1,lastMode='';
 return (t,s,cam)=>{
   const {light=0,pollen:collected,studies}=s.garden||{};
   const target=+(light===hour),still=cam?.userData?.still===1;
   const step=max(0,min(.55,t-previous)),snap=previous<0||t<previous||s.reduced||still;
   previous=t;
   const now=s.reduced?0:t;
   const distance=cam?.isCamera?cam.position.distanceTo(centre):Infinity;
   const near=cam?.isCamera?sat((distance-.44)/.57):1;
   plant.visible=near>0&&(!cam?.isCamera||distance<39);
   const v=side+now;
   // If the player walks through the flower, bow towards the border, away
   // from the camera. The foot of the stem stays attached to the soil.
   const range=Number.isFinite(s.x)&&Number.isFinite(s.z)?hypot(s.x-centre.x,s.z-centre.z):Infinity;
   const pass=sat((.67-range)/.45);
   plant.rotation.x=.021*sin(v*.92)-.71*max(1-near,pass);
   plant.rotation.z=-.064*breeze(centre.x,centre.z,now);
   opening=snap?target:opening+(target-opening)*(1-Math.exp(-4.2*step));
   if(Math.abs(target-opening)<.002)opening=target;
   if(plant.visible){
     open(opening);
     head.rotation.x=-1.05+opening*(.71+.38*sat((1.98-range)/.88));
     pollen.visible=!s.study&&opening>.04&&distance>1;
     pollen.material.opacity=.79*opening;
     pollen.rotation.y=now*.46;
     pollen.position.set(-side*.087,.094*sin(v*1.65),.176);
   }

   const inHand=collected?.includes(colour);
   const mode=studies?.roses?'home':inHand?'follow':'seek';
   // The two pigments become one two-coloured butterfly in Grande Allée.
   const meeting=collected?.length===2&&(s.promenade==='roses'||hypot(s.x,s.z+41)<5.4);
   const flying=mode==='follow'&&s.z< -17&&!cam?.userData?.loupe&&!meeting;
   body.visible=!s.study&&(mode==='home'||flying||mode==='seek'&&plant.visible&&opening>.08);
   if(!body.visible){lastMode='';return}
   const beat=sin(now*17.3+side),u=1.63*now+side*2.7;
   const perch=mode==='home',traveller=s.hero?.root;
   if(perch)destination.copy(landing);
   else if(flying){
     const y=traveller?.position.y??.34,turn=traveller?.rotation.y||0;
     const offset=side*(.83+.14*sin(u)),back=.14*cos(u)-.095;
     destination.set(s.x+cos(turn)*offset+sin(turn)*back,y+1.55-.12*side+.16*cos(u*1.44),s.z-sin(turn)*offset+cos(turn)*back);
   }else{
     destination.copy(centre);
     const orbit=.46+.23*sin(.86*v);
     destination.x+=orbit*sin(u*.65)-.18*side;
     destination.y+=.62+.15*cos(u*.92);
     destination.z+=.34+.121*cos(u*.65);
   }
   if(snap||!lastMode||body.position.distanceToSquared(destination)>100)body.position.copy(destination);
   else if(step>0)body.position.lerp(destination,1-Math.exp(-step*(perch?2.54:flying?8.2:10)));
   lastMode=mode;
   const adjust=cam?.isCamera?sat((cam.position.distanceTo(body.position)-.46)/.64):1;
   body.visible=adjust>.02;
   body.scale.setScalar(adjust*(flying?.95:perch?.85:.64));
   body.rotation.order='YXZ';
   body.rotation.set(perch?1.03:.78+.24*cos(u),perch?side*.37:.53*sin(.77*u),.22*sin(u*1.04));
   const flap=perch?.28+.12*sin(v*2):.49+.44*beat;
   wings[0].rotation.z=-flap;wings[1].rotation.z=flap;
 };
}

export function makeNectar(scene){
 const east=makeBed(scene,1),west=makeBed(scene,-1);
 return (time,state,camera)=>{
   east(time,state,camera);west(time,state,camera);
 };
}
