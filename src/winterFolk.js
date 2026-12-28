import * as T from 'three';
import {Paint,glaze,mul,add} from './monet.js';

const {PI,min,max,sin,cos,hypot,sqrt}=Math;
const clamp=(x,lo,hi)=>max(lo,min(hi,x));
const pitch=2*PI,ink=0x241d19,shoe=0x36271c,oak=0x815025,gold=0xd6a054,flax=0xf5dfb9,red=0xb43b1d;
const sides=[-1,1];
// Height, wool, lining, headpiece, skin, hair, width, length of hem.
const dress={
 miller:   [1.01,0x85745b,0x483d30,0x8c785a,0xc68959,0x5c4333,1.08,.46],
 baker:    [.91,0x79402b,0xcfb695,0xffefd0,0xe29d6f,0x633922,1.04,.22],
 hunter:   [1.04,0x453526,0x674832,0x352a1e,0xb7784d,0x35271c,.91,.54],
 daughter: [.65,0xd78b1c,0x863520,0xa8421d,0xe7a26f,0x895125,.88,.36],
 carver:   [.96,0x48372b,0xac2e16,0x4c3a2f,0xc98758,0x57321e,1,.41],
 weaver:   [.95,0x49453a,0x335369,0x2d4556,0xc38356,0x39271b,.92,.19],
 fisher:   [1,0x9d391c,0x553624,0x744125,0xc68155,0x4d3929,.99,.52]
};
const pole=(p,a,b,r,c,q=r,n=5)=>p.pole(a,b,r,c,q,n);
const line=(p,a,b,r,c,q=.001,normal=[0,0,-1])=>p.dash(a,b,r,c,q,c,normal);
// Each ring can lean, tilt or fold. Let a few lines of undercoat show
// through the lighter overlaps, as at the hem of a heavy wool coat.
function rings(p,rows,n=12){
 let prev,base;
 for(const [y,w,d,c,z=0,x=0,tilt=0,fold=0] of rows){
   const next=[];
   for(let j=0;j<n;j++){
     const a=pitch*j/n,r=1+fold*sin(5*a+.233);
     next.push([x+w*r*sin(a),y+tilt*sin(a),z-d*r*cos(a)]);
   }
   if(prev)for(let j=0;j<n;j++){
     const k=(j+1)%n,f=.83+.25*sin(pitch*(j+.5)/n+.61)+.088*cos(j*4.44);
     p.quad(prev[j],prev[k],next[k],next[j],mul(base,.81*f),mul(c,f));
   }
   prev=next;base=c;
 }
}
function coat(p,id){
 const [ ,wool,lining,,,,width,hem]=dress[id],skirt=hem<.39;
 const flare=(skirt?.355:.303)*width,depth=skirt?.337:.251;
 const dark=mul(wool,.52),lit=mul(wool,1.64);
 rings(p,[[hem,0,0,ink],[hem,flare,depth,ink,.028,0,.026,.067],
  [hem+.032,flare,depth,wool,.028,0,.026,.069],
  [hem+.092,flare*.967,depth*.962,wool,.018,0,.022,.065],[.818,.235*width,.181,wool,0,0,0,.058],
  [.902,.195*width,.163,dark],[.985,.194*width,.159,wool],
  [1.17,.239*width,.184,wool,-.018],[1.293,.251*width,.177,lit,-.027,0,.016,.034],
  [1.375,.183,.126,wool,-.04],[1.449,.081,.09,ink,-.051]],16);
 for(let i=0;i<16;i++){
   const a=pitch*i/16,x=sin(a),z=-cos(a),flute=1+.073*sin(5*a+.233);
   line(p,[flare*x*flute,hem+.062+.026*x,.028+depth*flute*z],[.216*width*x,.899,.177*z],
    .009,i%3?dark:lit,.002,[x,0,z]);
 }
 for(const s of sides){
   line(p,[s*.157,1.327,-.167],[s*.012,1.105,-.206],.022,dark,.004);
   line(p,[s*.139,1.33,-.177],[s*.027,1.163,-.213],.011,lit);
   line(p,[s*.149,1.29,.129],[s*.044,.978,.165],.012,dark);
   for(let k=0;k<4;k++){
     const x=.148+k*.021;
     line(p,[x*s,1.326-.01*k,-.102],[s*(x+.021),1.324-.012*k,-.024],.005,flax,.001,[0,1,0]);
   }
 }
 for(let i=0;i<5;i++)p.oval(.009,.98+i*.061,-.171-.012*min(i,3),.011,.012,.008,gold,4);
 rings(p,[[.876,.219*width,.182,ink],[.911,.212*width,.177,0x714523],[.921,.21*width,.173,0x492c1c]]);
 pole(p,[-.031,.904,-.18],[.034,.904,-.18],.016,gold,.013);
 if(id==='baker'){
   const lo=[0,hem+.052,-depth-.039],hi=[0,.909,-.201];
   for(const s of sides){
     const u=[s*.119,.91,-.179],v=[s*.192,hem+.073,-depth+.005];
     const m=[s*.16,.569,-.273],b=[0,.567,-.301];
     p.quad(hi,u,m,b,flax,0xceba93);
     p.quad(b,m,v,lo,0xceba93,0xb99974);
     line(p,add(hi,.048*s,0,-.004),add(b,.078*s,0,-.002),.003,0x8e785b,.005);
     line(p,add(b,.078*s,0,-.002),add(lo,.081*s,0,-.004),.005,0x8e785b,.009);
     line(p,lo,v,.009,flax,.005);
   }
 }else if(id==='weaver'||id==='carver'){
   const shawl=id==='weaver';
   rings(p,[[1.27,.211,.169,lining,-.04],[1.324,.24,.186,lining,-.046,0,.031,.069],
     [1.391,.177,.155,mul(lining,1.55),-.057,0,-.019],[1.441,.142,.118,lining,-.06]],14);
   if(shawl){
     for(const s of sides){
       p.tri([s*.284,1.294,.014],[0,1.4,.143],[.038,.947,.198],lining,0x223843);
       p.tri([s*.244,1.298,-.103],[0,1.346,-.231],[-.016,1.019,-.21],lining,0x1e374a);
       for(let j=0;j<5;j++){
         const u=.042*j*s;
         line(p,[u,1.333,-.242+.36*Math.abs(u)],[u*.32,1.048+.036*j,-.215],.006,0x688394);
       }
     }
   }else{
     p.quad([.061,1.361,-.23],[.151,1.358,-.20],[.179,1.046,-.183],[.074,1.043,-.196],red,0x89251a);
     for(let j=0;j<7;j++)line(p,[.078+.016*j,1.05,-.199],[.081+.016*j,1.02-.009*sin(j),-.211],.006,red);
   }
 }else{
   rings(p,[[1.303,.196,.167,lining,-.039],[1.361,.175,.146,mul(lining,1.45),-.048,0,.02],
     [1.425,.128,.113,lining,-.05]]);
   if(id!=='daughter'){
     for(const s of sides){
       const a=[.214,1.313,s*.12],b=[.081,1.192,s*.186-.02],c=[-.107,.962,s*.154];
       pole(p,a,b,.027,shoe,.024);pole(p,b,c,.026,shoe,.025);
       pole(p,c,[-.213,.854,.066*s],.026,shoe,.029);
     }
     p.oval(-.237,.812,.082,.107,.166,.113,shoe,6);
     pole(p,[-.297,.873,.158],[-.171,.871,.171],.049,oak,.044);
   }
 }
}
function portrait(p,id){
 const [,,,hat,skin,hair]=dress[id];
 const girl=id==='daughter',coif=id==='baker'||id==='weaver',beard=!girl&&!coif;
 const chin=id==='hunter'?-.212:id==='carver'?-.179:-.154;
 const jaw=girl?.109:id==='miller'?.119:.1;
 rings(p,[[-.148,.059,.069,skin,-.02],[-.09,jaw,.113,skin,-.018],
   [-.031,.13,.134,mul(skin,1.24)],[.051,.131,.136,skin],[.114,.112,.127,skin],[.159,.062,.09,hair]],16);
 const nose=girl?-.159:id==='fisher'?-.199:-.183;
 for(const s of sides){
   const brow=girl?.029:id==='hunter'?.015:.021;
   p.oval(.125*s,-.024,0,.024,.042,.022,mul(skin,.79),5);
   line(p,[.014*s,brow,-.137],[.095*s,girl?.021:.033,-.107],.007,hair,.004);
   p.tri([s*.016,.003,-.139],[s*.054,-.005,-.137],[s*.082,.01,-.116],0xfbe2b8);
   line(p,[s*.018,.006,-.14],[s*.08,.01,-.118],.004,ink,.003);
   p.oval(.045*s,.001,-.137,.006,girl?.009:.007,.004,ink,5);
   p.oval(.044*s,.004,-.142,.0024,.0024,.001,flax,4);
   line(p,[.031*s,-.034,-.132],[s*.112,-.052,-.079],.009,0xb95736,.016);
   line(p,[.035*s,-.02,-.135],[s*.086,-.035,-.115],.008,0xf3a267);
   p.tri([0,.034,-.139],[s*.027,-.058,-.134],[.004,-.061,nose],s>0?skin:0xac5c34,0xe69861);
   line(p,[.012*s,-.059,nose+.007],[s*.025,-.054,-.143],.004,0x763522);
   line(p,[0,-.094,-.138],[s*.044,(girl?-.081:-.09)-.011*(id==='hunter'),-.13],.004,0x601f11,.002);
   line(p,[0,-.099,-.137],[s*.032,-.096,-.13],.003,0xe28e57);
   for(let j=0;j<7;j++){
     const a=j*.27-.121;
     pole(p,[s*.113*cos(a),.089,.117*sin(a)],[s*.108*cos(a),-.104+.019*sin(j+1),.124*sin(a)+.012],
       .032,j%2?mul(hair,1.45):hair,.022,4);
   }
   if(beard){
     p.tri([s*.117,-.038,-.062],[0,-.112,-.149],[.007,chin,-.116],hair,ink);
     for(let j=0;j<8;j++){
       const u=j/8;
       line(p,[s*.116*u,-.109+.052*u,-.15+.073*u],[s*.058*u+.012,chin+.023*sin(j),-.131],.008,j%2?mul(hair,1.57):hair);
     }
     line(p,[s*.006,-.072,-.157],[s*.087,-.103,-.113],.009,hair,.007);
   }
   if(coif){
     const cloth=id==='baker'?hat:0x9e835c;
     p.tri([s*.14,.06,-.071],[s*.18,-.126,-.063],[s*.109,-.169,.119],cloth,mul(cloth,.61));
     p.tri([s*.14,.06,-.071],[s*.109,-.169,.119],[0,.124,.119],cloth);
     line(p,[s*.141,.061,-.074],[s*.181,-.126,-.066],.008,mul(cloth,1.31));
   }
   if(girl)for(let i=0;i<6;i++)p.oval(.112*s+.013*sin(i*3),-.077-.024*i,.047,.026,.026,.026,i%2?hair:0xad6d32,5);
 }
 const flat=id==='hunter'||id==='carver',tall=id==='fisher'||girl,tilt=id==='miller'?.039:-.019;
 const brim=flat?.208:.153;
 rings(p,[[.064,.125,.129,ink],[.059,brim,brim,hat,-.018,0,tilt],
  [.084,brim,brim,mul(hat,1.48),-.018,0,tilt],[.094,.151,.149,hat,0,0,tilt],
  [flat?.126:.163,.152,.152,hat,.009,.021,tilt],
  [tall?.242:flat?.132:.19,.08,.105,mul(hat,1.22),tall?.083:.018,.046,tilt],
  [tall?.249:flat?.137:.201,0,0,hat,tall?.104:.018,.046]],14);
 if(id==='hunter'){
   pole(p,[.13,.089,0],[.167,.294,.127],.006,0xcdab75,.002,4);
   p.tri([.141,.135,.027],[.209,.212,.024],[.167,.294,.127],0x72583b,gold);
 }
 if(id==='baker'){
   p.oval(0,.084,.144,.103,.106,.114,0xe6d4ad,8);
   p.tri([-.073,.118,.24],[-.066,-.104,.189],[.052,.126,.23],flax,0xd1b995);
 }
}

// All tools have a common grip origin. The little horse keeps its size,
// tool marks and red bridle when it passes from adult to child.
function load(p,id){
 if(id==='daughter'||id==='carver'){
   p.oval(0,.026,0,.123,.052,.044,0xb87a36,9);
   pole(p,[.076,.042,0],[.117,.149,0],.046,0xb97532,.033,6);
   pole(p,[.107,.145,0],[.183,.113,0],.033,0xd18d45,.021,7);
   pole(p,[-.108,.047,0],[-.186,-.014,.016],.023,shoe,.009);
   for(const s of sides){
     pole(p,[.098,.154,s*.019],[.091,.191,s*.023],.011,oak,.004);
     pole(p,[.135,.153,s*.031],[.122,.096,s*.028],.007,red);
     p.oval(.127,.143,s*.032,.005,.006,.003,ink,4);
     for(const k of sides)pole(p,[.071*k,.019,s*.026],[.09*k,-.057,s*.027],.014,oak,.01);
     line(p,[-.048,.052,s*.038],[.043,.056,s*.036],.01,red,.011);
     pole(p,[-.13,-.057,s*.027],[.133,-.057,s*.027],.01,0xd3a062,.012);
   }
 }else if(id==='baker'){
   rings(p,[[-.161,0,0,ink],[-.16,.183,.134,oak],[-.065,.247,.179,gold],[-.034,.251,.18,oak],
    [-.03,.236,.168,oak],[-.094,.202,.151,shoe],[-.096,0,0,shoe]],16);
   for(let i=0;i<18;i++){
     const a=i*pitch/18;
     pole(p,[.179*sin(a),-.158,.139*cos(a)],[.255*sin(a),-.035,.183*cos(a)],.006,i%2?oak:0xc68944,.008,4);
   }
   loaf(p);
   let prev;
   for(let i=0;i<=12;i++){
     const a=PI*i/12,v=[.235*cos(a),-.048+.215*sin(a),0];
     if(prev)pole(p,prev,v,.012,oak,.011);
     prev=v;
   }
 }else if(id==='miller'){
   rings(p,[[-.239,0,0,shoe],[-.228,.161,.16,0x897150,0,0,.012,.08],[-.126,.223,.181,0xb5996e,0,.011,.036,.054],
     [.065,.18,.154,0xd1ae7a],[.223,.049,.043,0xba9a72,.021,.022,.023,.24],
     [.284,.091,.092,0xb0905c,0,.039,.037,.13],[.274,0,0,0x785734]],14);
   pole(p,[.018,.187,.021],[.023,.21,.019],.072,0x805832,.061,9);
   for(const s of sides){
     line(p,[s*.157,-.179,-.123],[s*.011,.2,-.038],.017,0x927752,.003);
     line(p,[s*.154,-.181,-.126],[s*.119,-.097,-.177],.009,flax,.003);
     line(p,[s*.057,-.147,-.189],[.007,.043,-.168],.008,0x793823,.006);
   }
   line(p,[-.048,-.092,-.198],[.051,-.092,-.197],.005,0x793823,.005);
 }else if(id==='weaver'){
   for(let j=-1;j<=1;j++){
     const x=.123*j,y=j===0?.077:0,z=.036*j;
     p.oval(x,y,z,.095,.102,.107,0xe8cda3,8);
     for(let i=-4;i<=4;i++){
       const d=i*.019;
       line(p,[x+.062,y+d+.036,z-.073],[x-.072,y+d-.047,z-.067],.006,i%2?flax:0xb19673,.001);
     }
   }
   pole(p,[-.029,.132,0],[-.178,.269,-.036],.008,oak,.003);
   pole(p,[-.133,.096,.008],[.041,.281,.015],.007,oak,.003);
   for(let j=-1;j<=1;j++){
     pole(p,[.059*j,-.046,-.093],[.057*j-.041,-.189,-.081],.009,flax,.007,4);
     pole(p,[.057*j-.041,-.189,-.081],[.056*j-.023,-.247,-.058],.007,flax,.004,4);
   }
 }else if(id==='hunter'){
   pole(p,[0,-.619,.457],[0,1.359,-.963],.018,0x50381f,.013,6);
   pole(p,[0,1.341,-.949],[0,1.49,-1.074],.032,0x7d7a6a,.002,5);
   pole(p,[0,.063,-.043],[0,.184,-.129],.022,shoe);
 }else if(id==='fisher'){
   pole(p,[0,.638,.481],[0,-.448,-.333],.021,oak,.018,6);
   const at=a=>[.232*sin(a),-.451+.069*cos(a),-.536+.227*cos(a)];
   for(let i=0;i<16;i++){
     const a=i*pitch/16,top=at(a),bottom=[.019,-.754,-.569];
     pole(p,top,at(a+pitch/16),.011,0x5d452e,.011,4);
     pole(p,top,bottom,.003,0x463627,.002,3);
     for(const u of [.31,.59]){
       const knot=t=>at(t).map((v,i)=>v*(1-u)+u*bottom[i]);
       pole(p,knot(a),knot(a+pitch/16),.003,0x806344,.003,3);
     }
   }
 }
}
function sleeve(p,id,s,upper){
 const wool=dress[id][1],q=upper?.105:.084;
 pole(p,[0,0,0],[0,-1,0],q,wool,upper?.081:.051,8);
 p.oval(0,0,0,q,.238,q,upper?wool:mul(wool,.78),6);
 line(p,[s*q,-.041,-.018],[s*q*.67,-.921,-.022],.014,mul(wool,1.75),.002,[1,0,0]);
 for(let j=1;j<=4;j++){
   const h=-.19*j;
   line(p,[s*(q-.006*j),h,.026],[s*.012,h-.071,-q+.003*j],.007,mul(wool,j%2?.61:1.55),.001,[s,0,-1]);
 }
 if(!upper)pole(p,[0,-.825,0],[0,-1,0],.063,id==='baker'?flax:shoe,.058,7);
}
function boot(p){
 p.oval(0,-.005,0,.071,.074,.086,shoe,6);
 p.oval(0,-.03,-.061,.079,.062,.141,0x493222,8);
 p.oval(0,-.071,-.056,.081,.027,.154,ink,8);
 line(p,[-.046,.009,-.139],[.034,.016,-.102],.012,0x9e734a,.004,[0,1,0]);
}
function hand(p,id,s){
 const c=id==='hunter'||id==='fisher'?0x593522:dress[id][4];
 p.oval(0,0,0,.054,.056,.069,c,6);
 p.oval(-s*.044,.025,-.022,.021,.028,.041,mul(c,1.11),5);
 for(let i=0;i<3;i++)pole(p,[s*.021,.019-i*.019,-.032],[s*.01,-i*.017,-.079],.014,mul(c,1.1-.123*i),.01,4);
}

function loaf(p){
 p.oval(0,.01,0,.198,.096,.124,0xb96a25,12);
 p.oval(0,.042,-.006,.186,.079,.119,0xd18c3a,10);
 for(let i=-1;i<=1;i++)pole(p,[i*.074-.02,.11,.041],[i*.074+.015,.078,-.103],.011,0xffdb8b,.005);
}
function scarf(p){
 for(let i=0;i<13;i++){
   const q=(j,k)=>[(j-6)*.035+.013*k,.026*Math.cos(j*.9)-.014*j-.25*Math.max(0,(j-9)/4)**2,-.08*k+.014*Math.sin(j)];
   p.quad(q(i,-1),q(i,1),q(i+1,1),q(i+1,-1),i===11?0x9ca9a6:0x254872,0x36688b);
   for(const k of sides)pole(p,q(i,k),q(i+1,k),.008,0x79a3ae,.007,4);
 }
 for(let i=-3;i<=3;i++)pole(p,[.246,-.42,i*.024],[.27+.012*i,-.503+.014*sin(i),i*.027],.007,0x365782,.004,3);
}

const down=new T.Vector3(0,-1,0);
function paintFigure(scene,tempera,id){
 const [scale]=dress[id],child=id==='daughter',p=new Paint(),parts=[];
 // Bake one buffer per villager. Transform its named ranges together on
 // the CPU so the same animation is available to the software renderer.
 function part(draw){
   const start=p.v.length;
   draw();
   const local=new T.Object3D();
   parts.push({start,end:p.v.length,local});
   return local;
 }
 const body=part(()=>coat(p,id)),head=part(()=>portrait(p,id));
 const tool=part(()=>load(p,id));
 const parcel=id==='hunter'?part(()=>loaf(p)):id==='weaver'?part(()=>scarf(p)):null;
 const limbs=sides.map(s=>({
   thigh:part(()=>pole(p,[0,0,0],[0,-1,0],.113,0x433322,.079,6)),
   shin:part(()=>{
     pole(p,[0,0,0],[0,-1,0],.08,shoe,.056,6);
     pole(p,[0,-.062,0],[0,-.178,0],.089,id==='hunter'?0x674225:0x4c3a2d,.085,6);
     line(p,[s*.079,-.162,-.021],[s*.061,-.964,-.016],.007,0x795b3f,.002,[1,0,0]);
   }),
   boot:part(()=>boot(p)),upper:part(()=>sleeve(p,id,s,true)),lower:part(()=>sleeve(p,id,s,false)),
   hand:part(()=>hand(p,id,s))
 }));
 const mesh=glaze(p.mesh(scene,'Vinterfolk · '+id),tempera,1.74,1.16);
 mesh.visible=false;mesh.scale.setScalar(scale);
 mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,1.16,0),1.85);
 const attr=mesh.geometry.attributes.position,rest=attr.array.slice();
 attr.setUsage(T.DynamicDrawUsage);
 const update=(lean,pace)=>{
   for(const {start,end,local} of parts){
     local.updateMatrix();
     const m=local.matrix.elements;
     for(let j=start;j<end;j+=3){
       const x=rest[j],y=rest[j+1],z=rest[j+2];
       attr.array[j]=m[0]*x+m[4]*y+m[8]*z+m[12];
       attr.array[j+1]=m[1]*x+m[5]*y+m[9]*z+m[13];
       attr.array[j+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
       // Drape wool over the forward knee. The belt stays put and the
       // apron trails the turn of the upper body.
       if(local===body&&y<.866){
         const weight=min(1,(.866-y)*2.1);
         const front=clamp(.5-3.1*z,0,1);
         attr.array[j+2]-=weight*(lean*(.91-y)+front*(pace+.053));
         attr.array[j+1]+=weight*pace*front*.31;
       }
     }
   }
   attr.needsUpdate=true;
 };
 if(child)head.scale.setScalar(1.235);
 return {mesh,body,head,tool,parcel,limbs,update,phase:0,x:0,z:0,last:-1};
}

const axis=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),j=new T.Vector3();
function bone(m,from,to){
 m.position.copy(from);
 axis.subVectors(to,from);
 const length=axis.length();
 m.scale.y=length;
 if(length>.0001)m.quaternion.setFromUnitVectors(down,axis.multiplyScalar(1/length));
}
// Distance-parametrised steps. A planted sole travels backwards exactly
// as fast as the pelvis advances. The returning foot traces a short arch.
function step(fraction){
 const f=fraction%1;
 if(f<.5)return .27-1.08*f;
 const u=(f-.5)*2;
 return -.27-.54*u+1.08*u*u*(3-2*u);
}
function pose(r,state,t,height,reduced){
 const {id,x,z,yaw,walking,task,carry}=state;
 const {body,mesh,head,tool,parcel,limbs}=r;
 const [scale,,,,,,width,hem]=dress[id],child=id==='daughter',polearm=id==='hunter'&&!state.parcel||id==='fisher';
 const c=cos(yaw),s=sin(yaw),y=height(x,z);
 mesh.visible=true;mesh.position.set(x,y,z);mesh.rotation.y=-yaw;
 const dist=hypot(x-r.x,z-r.z);
 if(!walking||dist>1.3||t<r.last)r.phase=0;
 else if(r.last>=0)r.phase=(r.phase+dist/(scale*1.08))%1;
 r.last=t;r.x=x;r.z=z;
 const phase=r.phase,cycle=pitch*phase;
 const clock=reduced?0:t+id.charCodeAt(1)*.187;
 const sway=walking?sin(cycle):.16*sin(clock*1.87);
 const turn=walking?cos(cycle):.17*sin(clock*1.42);
 const working=task==='work',giving=task==='give',warm=task==='warm',talk=task==='talk',sketch=task==='sketch';
 const effort=sin(clock*(id==='carver'?5.2:id==='baker'?1.86:3.13));
 const bend=working?.17+.061*effort:warm||giving?.166:task==='rest'?.091:sketch?.126:.007;
 const weight=carry&&id==='miller';
 const lean=bend+(walking?.048:0)+(weight?.075:0);
 const bob=walking?-.018*cos(cycle*2):.004*sin(clock*1.84);
 // Pivot about the belt, with a slight countertwist against the legs.
 body.position.set(.03*sway,bob-.17*bend,.91*lean);
 body.rotation.set(-lean,-.114*turn,.026*sway);
 const attach=(v,u,h,d)=>v.set(u,h,d).applyQuaternion(body.quaternion).add(body.position);
 attach(head.position,0,1.539,-.068);
 head.rotation.set(-lean*.48+(child?.083:0)+(talk?.074*sin(4*clock):-.052)-.055*effort*(+working),
   -.07*turn+(talk?.123:.261)*sin(clock*1.14)+.073*cos(1.97*clock),.029*sin(clock*1.4));
 const support=(side,d)=>clamp((height(x+(side*c-d*s)*scale,z+(side*s+d*c)*scale)-y)/scale,-.45,.45);
 for(let i=0;i<2;i++){
   const k=sides[i],arm=limbs[i];
   const u=walking?(phase+.5*i)%1:0;
   const lift=walking&&u>.5?sin(pitch*(u-.5)):0;
   const side=k*(walking?.104:.139)*width;
   const d=walking?step(u):.078*k;
   const slope=clamp((support(side,d+.05)-support(side,d-.15))*5,-.74,.74);
   const ankle=support(side,d)+.091+.139*lift;
   const stepHeight=.826+bob-.17*bend-ankle;
   const knee=sqrt(max(.001,.379**2-.25*(stepHeight**2+d*d)));
   b.set(side,ankle,d);
   j.set(side,.5*(ankle+.826+bob-.17*bend)-.36*knee*d,.42*d-knee);
   a.set(k*.108+.02*sway,.826+bob-.17*bend,0);
   bone(arm.thigh,a,j);bone(arm.shin,j,b);
   arm.boot.position.copy(b);
   arm.boot.rotation.set(-Math.atan(slope)+lift*.18,-.086*k,0);
 }
 // Carry the parcel between two hands, except for the long tools, which
 // are braced against one palm. The transfer happens over the outstretched arm.
 const carryY=id==='baker'?1.026:child?1.194:1.101;
 const carrying=carry&&(!polearm||!warm);
 const towards=giving?.151+.036*effort:working?.057+.06*effort:0;
 const gripY=carryY+bob+(giving?.019:working?.048*cos(3.13*clock):child?.016*effort:0);
 const gripZ=-(weight?.459:.406)-towards-.36*lean;
 tool.position.set(.032*sway,gripY,gripZ);
 tool.rotation.set(.034*effort,.059*turn,.032*sway);
 tool.scale.setScalar(carrying&&!state.parcel?child?1/scale:1:0);
 if(parcel){
   parcel.position.copy(tool.position);
   parcel.rotation.copy(tool.rotation);
   parcel.scale.setScalar(state.parcel?1:0);
 }
 const spread=weight?.186:id==='baker'?.22:id==='weaver'?.16:child?.103:.078;
 for(let i=0;i<2;i++){
   const k=sides[i],arm=limbs[i];
   attach(a,k*.217*width,1.242,-.026);
   const free=!carrying||(polearm&&k<0);
   if(!free){
     if(polearm){
       b.set(.361,bob+.966+(working?.095*effort:0),-.223-.057*turn-towards);
       tool.position.copy(b);
       tool.rotation.x=working?.21*effort:.09*turn;
     }else{
       b.set(k*spread,id==='baker'?-.047:weight?-.107:-.035,weight?.012:0).applyQuaternion(tool.quaternion).add(tool.position);
     }
   }else if(warm)b.set(k*.088,1.118+k*.029+.042*effort,-.541-.029*k*effort);
   else if(sketch)b.set(k*.111,1.11+(k>0?.058*effort:.01),-.489-.042*sin(5*clock));
   else if(working||giving)b.set(k*.14,.981+.084*k*effort,-.451-towards+.05*k*effort);
   else if(talk&&k>0)b.set(k*(.199+.09*effort),1.032+.13*effort,-.412);
   else if(!walking&&task!=='rest')b.set(k*.076,.969+k*.017,-.236);
   else b.set(k*.326,bob+.728+.043*turn*turn,-.055+(walking?.192*k*turn:0));
   // Fold the elbow outwards and down as the hands draw in.
   const fold=sqrt(max(.002,.307**2-.25*a.distanceToSquared(b)));
   j.lerpVectors(a,b,.49);
   j.x+=k*(.042+.27*fold);j.y-=.68*fold;j.z+=.59*fold;
   bone(arm.upper,a,j);bone(arm.lower,j,b);
   arm.hand.position.copy(b);
   arm.hand.rotation.set(free&&!warm&&!talk&&!working?-.997:.12,.21*k,.077*effort);
 }
 r.update((hem<.39?1.43:1.04)*lean,(walking?.069+.091*Math.abs(sin(cycle)):0)+(hem<.39?.012:0));
}

export function winterFolk(scene,tempera,height){
 const shadows=new Paint();
 const people=Object.keys(dress).map(id=>{
   const fig=paintFigure(scene,tempera,id);
   // Boot contact patches followed by a broader oblique wash.
   fig.id=id;fig.start=shadows.v.length;
   for(const side of sides)shadows.dash([side*.12,0,.073],[side*.12-.36,0,.17],.094,0x211c16,.054,0x504533,[0,1,0]);
   shadows.dash([-.23,0,.054],[-.91,0,.28],.224,0x443c2e,.149,0x585440,[0,1,0]);
   shadows.dash([-.84,0,.263],[-1.056,0,.35],.113,0x474133,.07,0x554d3d,[0,1,0]);
   fig.end=shadows.v.length;
   return fig;
 });
 const wash=shadows.mesh(scene,'Bybornas skuggor',{transparent:true,opacity:.32,depthWrite:false,forceSinglePass:true});
 wash.frustumCulled=false;
 const attr=wash.geometry.attributes.position,rest=attr.array.slice();
 attr.setUsage(T.DynamicDrawUsage);
 return (t,actors=[],reduced=false)=>{
   wash.visible=!!actors.length;
   for(const r of people){
     const actor=actors.find(a=>a.id===r.id);
     if(!actor){
       r.mesh.visible=false;r.last=-1;
       attr.array.fill(0,r.start,r.end);
       continue;
     }
     pose(r,actor,t,height,reduced);
     const {x,z,yaw}=actor,scale=r.mesh.scale.x,c=cos(yaw),s=sin(yaw);
     for(let j=r.start;j<r.end;j+=3){
       let u=rest[j],v=rest[j+2];
       if(j<r.start+24){
         const i=j<r.start+12?0:1,foot=r.limbs[i].boot.position;
         u+=foot.x*c-foot.z*s-sides[i]*.12;
         v+=foot.z*c+foot.x*s-.073;
       }
       const X=x+u*scale,Z=z+v*scale;
       attr.setXYZ(j/3,X,height(X,Z)+.029,Z);
     }
   }
   attr.needsUpdate=true;
 };
}
