import * as T from 'three';
import {Paint,glaze,mul,add,tint} from './monet.js';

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
 widow:    [.91,0x33403e,0xb8a489,0xffefcd,0xc08560,0x776451,.89,.178],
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
 const selvedge=t=>{
   const r=1+.073*sin(5*t+.233);
   return [(flare+.006)*sin(t)*r,hem+.054+.026*sin(t),.027-(depth+.006)*cos(t)*r];
 };
 for(let i=0;i<16;i++){
   const a=pitch*i/16,x=sin(a),z=-cos(a),flute=1+.073*sin(5*a+.233);
   line(p,[flare*x*flute,hem+.062+.026*x,.028+depth*flute*z],[.216*width*x,.899,.177*z],
    .009,i%3?dark:lit,.002,[x,0,z]);
   line(p,selvedge(a),selvedge(a+pitch/16),.005,i%3?lit:wool,.004,[x,0,z]);
   line(p,add(selvedge(a),x*.002,.002,z*.002),add(selvedge(a+.026),x*.002,.014,z*.002),
    .003,i%3?dark:tint(wool,flax,.24),.001,[x,0,z]);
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
 if(id==='miller'||id==='fisher'||id==='hunter'||id==='daughter'){
   // A second piece of wool darned over the worn knee.
   const patch=tint(wool,lining,.55);
   const a=[-.159,hem+.135,-depth+.013],b=[-.054,hem+.123,-depth-.021];
   const c=[-.05,hem+.233,-depth+.009],d=[-.138,hem+.245,-depth+.038];
   p.quad(a,b,c,d,patch,mul(patch,1.3));
   line(p,a,b,.006,dark,.003);
   line(p,a,d,.004,dark,.002);
   for(let j=0;j<6;j++){
     const v=add(a,.017*j,-.002*j,-.0056*j-.002);
     line(p,add(v,0,-.004,0),add(v,.006,.014,.001),.002,flax,.001);
   }
 }
 if(id==='baker'||id==='widow'){
   const widow=id==='widow';
   const lo=[0,hem+.052,-depth-.039],hi=[0,.909,-.201];
   for(const s of sides){
     const u=[s*.119,.91,-.179],v=[s*.192,hem+.073,-depth+.005];
     const m=[s*.16,.569,-.273],b=[0,.567,-.301];
     p.quad(hi,u,m,b,widow?lining:flax,widow?0x998365:0xceba93);
     p.quad(b,m,v,lo,widow?0x998365:0xceba93,widow?0x736657:0xb99974);
     line(p,add(hi,.048*s,0,-.004),add(b,.078*s,0,-.002),.003,0x8e785b,.005);
     line(p,add(b,.078*s,0,-.002),add(lo,.081*s,0,-.004),.005,0x8e785b,.009);
     line(p,lo,v,.009,flax,.005);
     if(widow){
       const neck=[0,1.396,-.169],shoulder=[s*.205,1.323,-.159],tip=[0,1.092,-.214];
       const fold=[s*.126,1.248,-.211],chest=[0,1.278,-.232];
       p.quad(neck,shoulder,fold,chest,0xcdba9e,0xb6a17e);
       p.tri(chest,fold,tip,0xb6a17e,0x786f5c);
       line(p,shoulder,fold,.008,flax,.006);
       line(p,fold,tip,.006,flax,.004);
     }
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
// Carve each sitter in millimetres around the bridge of the nose.
// Cheek width, jaw, chin, projecting nose, nostril, lower lid, smile, beard.
const faces={
 miller:   [137,121,-149,181,31,5,  3,-175],
 baker:    [135,112,-137,168,26,6, 10,0],
 hunter:   [121, 97,-161,189,23,4, -5,-218],
 daughter: [134,104,-127,157,20,9,  9,0],
 carver:   [126,103,-147,177,24,7,  2,-169],
 weaver:   [123, 94,-146,171,21,6,  4,0],
 widow:    [125, 86,-143,183,24,4, -3,0],
 fisher:   [133,116,-152,184,30,5, -2,-157]
};
function portrait(p,id,eyes){
 const [,,,hat,skin,hair]=dress[id];
 const [wide,jaw,chin,nose,wing,lid,smile,beard]=faces[id];
 const girl=id==='daughter',widow=id==='widow',coif=id==='baker'||id==='weaver'||widow;
 const older=id==='miller'||id==='hunter'||widow;
 const blush=tint(skin,0xaa391d,.54),shade=tint(skin,0x52200f,.58),sun=tint(skin,flax,.39);
 const whisker=id==='miller'?0x947d61:id==='fisher'?0x73381f:hair;
 const rows=[
   [chin,43,59,-42,shade],[chin+9,68,85,-38,skin],
   [-102,jaw,113,-18,skin],[-70,jaw+10,123,-7,skin],
   [-39,wide,134,0,blush],[-23,wide,136,0,mul(skin,1.14)],
   [-4,wide-3,130,0,shade],[14,wide-4,134,0,skin],
   [33,wide-3,138,0,skin],[72,126,133,0,shade],[123,110,117,1,hair],[150,70,97,5,hair]
 ];
 rings(p,rows.map(([y,w,d,z,c])=>[y/1000,w/1000,d/1000,c,z/1000]),20);
 const point=(x,y,z)=>[x*.001,y*.001,-z*.001];
 // The paint follows the profile, including when seen in three-quarter view.
 function cheek(x,y,lift=3){
   let i=1;
   while(rows[i][0]<y)i++;
   const a=rows[i-1],b=rows[i],u=(y-a[0])/(b[0]-a[0]);
   const at=k=>a[k]+u*(b[k]-a[k]);
   return point(x,y,at(2)*sqrt(max(0,1-(x/at(1))**2))-at(3)+lift);
 }
 for(const s of sides){
   const f=(x,y,h)=>cheek(s*x,y,h);
   const dot=(x,y,d)=>point(s*x,y,d);
   const ear=wide*.001*s;
   if(!coif){
     p.oval(ear,-.021,-.004,.022,.041,.025,blush,6);
     line(p,[ear,.008,-.027],[ear+.011*s,-.033,-.026],.008,shade,.003);
     line(p,[ear+.012*s,.001,-.024],[ear+.014*s,-.022,-.021],.004,sun);
   }
   // Upper lid, dark iris and a single grain of reflected snow.
   const arch=girl?36:older?25:32,eye=girl?51:48;
   const near=f(23,0,6),peak=f(eye,lid,8),far=f(75,3+s,6),under=f(eye,-lid,8);
   const start=p.v.length;
   p.tri(near,peak,under,0xbd8b60,0xf3dbb1);
   p.tri(peak,far,under,0xab805c,0xf3dbb1);
   line(p,f(eye+1,lid,10),f(eye+1,-lid,10),girl?.009:.007,ink,.006);
   line(p,f(eye-3,3,12),f(eye-3,0,12),.002,flax,.001);
   line(p,near,peak,.001,ink,.003);
   line(p,peak,far,.003,ink,.001);
   eyes.push([start,p.v.length]);
   line(p,f(30,-lid-5),f(65,-lid-7),.002,shade);
   const brow=arch-4+s*2+(id==='hunter'||id==='miller'?9:0);
   line(p,f(17,brow,6),f(51,arch+2,6),older?.007:.004,hair,.005);
   line(p,f(51,arch+2,6),f(89,arch-(older?10:4),5),.005,hair);
   line(p,f(29,arch+4),f(62,arch+9),.003,sun);
   line(p,f(62,-20),f(94,-27,5),.005,sun);
   for(let j=0;j<4;j++)line(p,f(45+j*10,-39-j,6),f(66+j*11,-55+j*4,5),.004,blush);
   if(older){
     for(let j=0;j<3;j++)line(p,f(73,-3*j),f(99,7-j*10,5),.0015,shade);
     line(p,f(27,-60),f(51,-96,5),.003,shade);
     line(p,f(30,-60),f(58,-92,5),.003,sun);
   }
   if(widow){
     line(p,f(19,-12,5),f(53,-22,5),.0025,shade);
     line(p,f(53,-22,5),f(87,-14,5),.0025,shade);
     line(p,f(38,-92,6),f(56,-113,6),.0025,shade);
     line(p,f(4,44,5),f(75,41,5),.0015,shade);
     for(let j=0;j<4;j++)line(p,f(61+6*j,-47+8*sin(j+s),4),f(63+6*j,-49+8*sin(j+s),4),.002,shade);
   }
   const end=girl?-44:-56;
   const bridge=dot(5,15,139),ridge=dot(8,-29,nose-12),tip=dot(8,end+8,nose);
   const foot=dot(7,end-6,nose-20),corner=f(wing,end,9);
   const plane=s>0?skin:shade;
   p.quad(bridge,f(17,10),f(19,-28),ridge,plane,plane);
   p.quad(ridge,f(19,-28),corner,tip,plane,blush);
   p.tri(tip,corner,foot,blush,shade);
   p.quad(bridge,ridge,point(0,-29,nose-10),point(0,15,140),skin,sun);
   p.quad(ridge,tip,point(0,end+7,nose+1),point(0,-29,nose-10),sun,blush);
   p.quad(tip,foot,point(0,end-7,nose-19),point(0,end+7,nose+1),blush,shade);
   p.oval(s*wing*.0007,(end+2)*.001,-.143,.011,.008,.015,blush,5);
   line(p,dot(9,end-2,157),dot(wing-3,end-3,149),.003,0x703420,.002);
   const mouth=girl?-79:-91,edge=f(girl?34:40,mouth+smile+s,6);
   line(p,f(0,mouth,8),f(14,mouth+2,8),.005,0x8e3c2b,.006);
   line(p,f(14,mouth+2,8),edge,.006,0x8e3c2b);
   line(p,f(0,mouth-6,9),edge,.005,0xcc6c43);
   line(p,f(0,mouth-1,10),edge,.002,0x53261c);
   line(p,f(1,mouth-5,11),f(17,mouth-4,11),.002,sun);
   // Locks break over the ears and curl back towards the nape.
   for(let j=0;j<(coif?1:11);j++){
     const a=j*.19-.36,r=wide*.001-(coif?.025:0),base=[s*r*cos(a),.079,.136*sin(a)];
     const bend=[s*(r+.007)*cos(a),-.014+.015*cos(j*2.7),.145*sin(a)+.008];
     const tail=[s*(r-.022)*cos(a),-.107+.023*sin(j*2.1)+.047*(j===0),.142*sin(a)+.035];
     pole(p,base,bend,.024,mul(hair,1.24+.52*cos(j)),.023,4);
     pole(p,bend,tail,.023,hair,.004,4);
     line(p,add(base,.017*s*cos(a),-.008,.018*sin(a)),add(bend,.026*s*cos(a),0,.024*sin(a)),
       .004,mul(hair,2.1),.001,[s*cos(a),0,sin(a)]);
   }
   if(beard){
     const root=t=>f(.91*jaw*t,-111+63*t*t,8);
     const tuft=t=>dot(jaw*.8*t,beard+(chin-beard+48)*t*t+5*cos(31*t),125-60*t*t);
     for(let j=0;j<13;j++){
       const u=j/13,v=(j+1)/13;
       p.quad(root(u),root(v),tuft(v),tuft(u),mul(whisker,1+.31*sin(j*7)),hair);
       p.quad(tuft(u),tuft(v),add(tuft(v),-.018*s,.026,.057),add(tuft(u),-.018*s,.026,.057),hair,ink);
       line(p,add(root(u),0,-.005*cos(j),-.004),add(tuft(u),.004*s,-.007,-.009),.002,
         j%3?mul(whisker,1.32):mul(whisker,.59));
     }
     for(let j=0;j<6;j++){
       const start=dot(4+3*j,-68-j,147),mid=dot(34+j*2,-77+j,138);
       line(p,start,mid,.004,j%2?mul(whisker,1.61):hair,.006);
       line(p,mid,f(48+3*j,-104+2*j,10),.006,whisker);
     }
   }
   if(girl)for(let i=0;i<7;i++)p.oval(.122*s+.009*sin(i*2.5),-.054-.024*i,.032,.023,.024,.021,i%2?hair:0xad6d32,5);
 }
 bonnet(p,id,hat,coif);
}
function bonnet(p,id,hat,coif){
 const hunter=id==='hunter',flat=hunter||id==='carver',tall=id==='fisher'||id==='daughter';
 const tilt=id==='miller'?.032:hunter?-.016:coif?.009:-.013;
 const brim=hunter?.216:flat?.186:.155;
 const thread=mul(hat,1.61);
 rings(p,[[.064,.125,.129,ink],[.053,brim,brim,hat,-.014,0,tilt,.017],
  [.063,brim+.004,brim+.004,thread,-.014,0,tilt,.02],
  [flat?.07:.081,brim,brim,hat,-.014,0,tilt,.02],
  [.089,.151,.149,thread,0,0,tilt],[.108,.156,.154,hat,.001,0,tilt,.038],
  [flat?.148:.162,flat?.157:.145,.15,hat,.009,.021,tilt,.039],
  [tall?.213:flat?.152:.186,.099,.12,mul(hat,1.14),tall?.059:.018,.046,tilt],
  [tall?.226:flat?.155:.204,0,0,hat,tall?.122:.018,.046]],16);
 for(let j=0;j<28;j++){
   const a=j*pitch/28,x=sin(a),z=-cos(a),r=brim*(1+.02*sin(a*5+.233));
   line(p,[x*(r+.005),.063+tilt*x,z*(r+.005)-.014],[x*r+.009*z,.079+tilt*x,z*r-.014-.009*x],
     .003,j%4?thread:mul(hat,.61),.001,[x,0,z]);
 }
 if(hunter){
   pole(p,[.13,.089,0],[.212,.287,.156],.005,0xcdab75,.002,4);
   for(let i=0;i<11;i++){
     const b=[.151+.005*i,.141+.013*i,.041+.011*i];
     for(const s of sides)line(p,b,add(b,.028*s*(1-i*.061),.035,.023-.018*s),.007,
       i%3?0xab8957:0x715235,.003,[1,0,1]);
   }
 }
 if(coif){
   const cloth=id==='weaver'?0xbaa780:hat;
   p.oval(0,.077,.136,.101,.091,.092,cloth,8);
   for(const s of sides){
     const top=[s*.124,.074,-.105],back=[s*.117,.08,.113],ear=[s*.156,-.023,-.067];
     const fold=[s*.149,-.048,.095],bottom=[s*.171,id==='widow'?-.177:-.115,-.009],tip=[s*.131,-.139,.091];
     p.quad(top,back,fold,ear,cloth,mul(cloth,.72));
     p.quad(ear,fold,tip,bottom,cloth,mul(cloth,.81));
     p.tri(back,fold,tip,cloth,mul(cloth,.6));
     p.tri(back,[0,.06,.212],tip,cloth,mul(cloth,.6));
     line(p,top,ear,.007,flax,.006,[s,0,-1]);
     line(p,ear,bottom,.007,flax,.006,[s,0,-1]);
     line(p,add(ear,s*.003,0,.008),add(tip,s*.009,.007,0),.006,mul(cloth,.57),.002,[s,0,-1]);
   }
 }
}

// All tools have a common grip origin. The little horse keeps its size,
// tool marks and red bridle when it passes from adult to child.
function load(p,id){
 if(id==='widow'){
   // Short holly sprigs bound at the stem for the churchyard.
   for(let i=-1;i<=1;i++){
     const branch=t=>[t+.039*i*t,.62*t+.074*i*t+.039*sin(7*t),.17*i*t-.022];
     const tip=.307-.053*i*i;
     pole(p,branch(-.105),branch(.076),.009,oak,.006,4);
     pole(p,branch(.076),branch(tip),.006,oak,.002,4);
     for(let j=0;j<7;j++){
       const k=j%2?1:-1,start=branch(tip-.024*j);
       const end=add(start,.066,.059*k,.032*sin(j*4));
       const mid=add(start,.036,.034*k,.019*sin(j*4));
       const green=j%2?0x3e6136:0x27463b;
       p.tri(start,add(mid,-.017,.012*k,.012),end,green,0x839048);
       p.tri(start,add(mid,.014,-.017*k,-.004),end,0x193a2b,green);
       line(p,start,end,.002,0xb5ab65);
       if(j===2||j===3||j===5)p.oval(...add(start,-.006,.012,-.018),.015,.014,.014,red,5);
     }
   }
 }else if(id==='daughter'||id==='carver'){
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
 const [,wool,lining]=dress[id],q=upper?.11:.087;
 const cuff=id==='baker'?flax:id==='hunter'||id==='fisher'?shoe:lining;
 const crease=mul(wool,.57),lit=mul(wool,1.43);
 rings(p,upper?[
   [0,q,q,wool],[-.27,.105,.111,lit,0,0,.086*s,.047],[-.59,.094,.1,wool],
   [-.68,.083,.086,crease,0,0,-.065*s],[-.768,.096,.095,lit,0,0,-.063*s,.054],[-1,.077,.081,wool]
 ]:[
   [0,q,q,crease],[-.16,.093,.092,lit,0,0,.071*s,.05],[-.52,.08,.081,wool],
   [-.64,.073,.07,crease,0,0,.057*s],[-.734,.079,.077,lit,0,0,.03,.046],[-.826,.056,.055,wool]
 ],8);
 p.oval(0,0,0,q,.238,q,upper?wool:crease,6);
 line(p,[s*q,-.041,-.018],[s*q*.72,-.809,-.022],.012,lit,.002,[1,0,0]);
 if(!upper){
   pole(p,[0,-.805,0],[0,-1,0],.067,cuff,.058,8);
   pole(p,[0,-.821,0],[0,-.87,0],.069,mul(cuff,1.82),.068,8);
   line(p,[s*.066,-.849,-.014],[s*.057,-.975,-.021],.008,mul(cuff,1.45),.004,[s,0,-1]);
 }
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
// A pair of perch bound with rushes. The same catch changes hands.
function catchOfFish(p){
 for(const s of sides){
   const at=(x,y,z=0)=>[x*s,y+.047*s,z+.022*s];
   const silver=s>0?0xc1cab2:0xb8bca9,back=0x46584e,fin=0xb75c2f;
   const profile=[[-.184,.015],[-.098,.06],[.031,.066],[.136,.055],[.203,.009]];
   const c=j=>tint(silver,back,max(0,cos(j*pitch/8)));
   let last;
   for(const [x,r] of profile){
     const section=[];
     for(let i=0;i<8;i++){
       const a=i*pitch/8;
       section.push(at(x,r*cos(a),r*.76*sin(a)));
     }
     if(last)for(let i=0;i<8;i++){
       const k=(i+1)%8;
       p.quad(last[i],section[i],section[k],last[k],c(i),c(k));
     }
     last=section;
   }
   p.tri(at(-.074,.042),at(-.016,.103),at(.078,.056),back,0x808672);
   for(const k of sides){
     p.tri(at(-.172,.015),at(-.171,-.015),at(-.261,.059*k),back,fin);
     p.tri(at(.057,-.021,.032*k),at(-.028,-.076,.046*k),at(.034,-.037,.041*k),fin,0xe4944c);
     p.oval(...at(.146,.016,.034*k),.011,.011,.006,gold,4);
     p.oval(...at(.146,.016,.039*k),.006,.006,.003,ink,4);
     for(let j=0;j<5;j++){
       const x=.097-.046*j;
       line(p,at(x,.042,.041*k),at(x-.015,-.014,.051*k),.007,back);
     }
     line(p,at(.119,.038,.036*k),at(.109,-.036,.039*k),.004,back);
   }
 }
 for(const x of [-.018,.018]){
   for(let j=0;j<10;j++){
     const cord=a=>[x+.015*sin(a),.118*cos(a),.082*sin(a)+.022*cos(a)];
     pole(p,cord(j*pitch/10),cord((j+1)*pitch/10),.0045,0xd7b878,.0045,3);
   }
 }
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
 const eyes=[];
 const body=part(()=>coat(p,id)),head=part(()=>portrait(p,id,eyes));
 const tool=part(()=>load(p,id)),parcels={};
 if(id==='hunter'||id==='fisher')parcels.fish=part(()=>catchOfFish(p));
 if(id==='hunter')parcels.bread=part(()=>loaf(p));
 if(id==='weaver')parcels.scarf=part(()=>scarf(p));
 const cargo=Object.entries(parcels);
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
 const mesh=glaze(p.mesh(scene,'Winter people · '+id),tempera,1.74,1.16);
 mesh.visible=false;mesh.scale.setScalar(scale);
 mesh.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,1.16,0),1.85);
 const attr=mesh.geometry.attributes.position,rest=attr.array.slice();
 const lids=eyes.map(([start,end])=>({start,open:rest.slice(start,end)}));
 attr.setUsage(T.DynamicDrawUsage);
 const update=(lean,pace,blink)=>{
   // Lower the lids onto a fine ink line in the same baked head mesh.
   for(const {start,open} of lids)for(let j=1;j<open.length;j+=3)
     rest[start+j]=open[j]*(1-.83*blink)-.003*blink;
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
 return {mesh,body,head,tool,cargo,limbs,update,phase:0,x:0,z:0,last:-1};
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
 const {body,mesh,head,tool,cargo,limbs}=r,ease=r.last>=0&&t>r.last&&t-r.last<.5&&!reduced?t-r.last:0;if(!ease)r.known=false;
 const [scale,,,,,,width,hem]=dress[id],child=id==='daughter';
 const polearm=(id==='hunter'||id==='fisher')&&!state.parcel,catchInHand=state.parcel==='fish';
 const c=cos(yaw),s=sin(yaw),y=height(x,z);
 mesh.visible=true;mesh.position.set(x,y,z);mesh.rotation.y=-yaw;
 const dist=hypot(x-r.x,z-r.z);
 if(!walking||dist>1.3||t<r.last)r.phase=0;
 else if(r.last>=0)r.phase=(r.phase+dist/(scale*(id==='widow'?.82:1.08)))%1;
 r.last=t;r.x=x;r.z=z;
 const phase=r.phase,cycle=pitch*phase;
 const clock=reduced?0:t+id.charCodeAt(1)*.187;
 const sway=walking?sin(cycle):.16*sin(clock*1.87);
 const turn=walking?cos(cycle):.17*sin(clock*1.42);
 const working=task==='work',giving=task==='give',warm=task==='warm',talk=task==='talk',sketch=task==='sketch';
 // Nobody stands still in that cold. Every six or seven seconds, something.
 const beat=clock/6.4+id.length*.37,nth=Math.floor(beat),ub=(beat-nth)*6.4,h0=sin(nth*91.7+id.charCodeAt(0)*7.3)*43758.5453,h=h0-Math.floor(h0),soft=x=>{x=max(0,min(1,x));return x*x*(3-2*x)},mix=(p,q,w)=>p+(q-p)*w;
 const fidget=reduced||walking?0:soft((ub-.6)/.7)*soft((5-ub)/.8),stamp=!walking&&h>.85?fidget:0;
 const effort=sin(clock*(id==='carver'?5.2:id==='baker'?1.86:3.13));
 const bend=working?.17+.061*effort:warm||giving?.166:task==='rest'?.091:sketch?.126:.007;
 const weight=carry&&id==='miller';
 const stoop=id==='widow'?.134:id==='hunter'?.058:id==='carver'?.029:child?-.021:0;
 const S=r.slow??={bend,hip:0,look:0},kS=ease?1-Math.exp(-ease*5):1;S.bend+=(bend-S.bend)*kS;S.hip+=((walking||reduced?0:.034*Math.sign(sin(clock*.43+id.length)))-S.hip)*(ease?1-Math.exp(-ease*2.2):1);S.look+=((walking||reduced?0:.5*(h-.5)*fidget)-S.look)*kS;
 const lean=S.bend+(walking?.048:0)+(weight?.075:0)+stoop;
 const bob=walking?-.018*cos(cycle*2):.004*sin(clock*1.84);
 // Pivot about the belt, with a slight countertwist against the legs.
 body.position.set(.03*sway+S.hip,bob-.17*bend,.91*lean);
 body.rotation.set(-lean,-.114*turn+.35*S.look,.026*sway-S.hip*1.1);
 const attach=(v,u,h,d)=>v.set(u,h,d).applyQuaternion(body.quaternion).add(body.position);
 attach(head.position,0,1.539,-.068);
 const glance=sketch?-.39:working?-.16-.082*effort:talk?.077*sin(4*clock):warm?-.182:-.048;
 const gaze=child?(talk?.396:.13):id==='carver'&&giving?-.263:0;
 head.rotation.set(-lean*.48+gaze+glance,
   S.look*1.3-.07*turn+(talk||working?.092:.261)*sin(clock*1.14)+.073*cos(1.97*clock),
   S.hip*1.6+(talk?.087:.029)*sin(clock*1.4)+(sketch?.137:0));
 const support=(side,d)=>clamp((height(x+(side*c-d*s)*scale,z+(side*s+d*c)*scale)-y)/scale,-.45,.45);
 for(let i=0;i<2;i++){
   const k=sides[i],arm=limbs[i];
   const u=walking?(phase+.5*i)%1:0;
   const lift=walking&&u>.5?sin(pitch*(u-.5)):stamp*max(0,k*sin(clock*6.5))*.85;
   const side=k*(walking?.104:.139)*width;
   const d=walking?step(u)*(id==='widow'?.76:1):.078*k;
   const slope=clamp((support(side,d+.05)-support(side,d-.15))*5,-.74,.74);
   const ankle=support(side,d)+.091+.139*lift;
   const stepHeight=.826+bob-.17*bend-ankle;
   const knee=sqrt(max(.001,.379**2-.25*(stepHeight**2+d*d)));
   b.set(side,ankle,d);
   j.set(side,.5*(ankle+.826+bob-.17*bend)-.36*knee*d,.42*d-knee);
   a.set(k*.108+.02*sway+S.hip,.826+bob-.17*bend,0);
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
 for(const [name,item] of cargo){
   item.position.copy(tool.position);
   item.rotation.copy(tool.rotation);
   item.scale.setScalar(state.parcel===name?1:0);
 }
 const spread=catchInHand?.122:weight?.186:id==='baker'?.22:id==='weaver'?.16:id==='widow'?.049:child?.103:.078;
 const haste=!ease||r.reach===undefined?1:1-Math.exp(-ease*(walking?11:7.5));r.reach??=[new T.Vector3(),new T.Vector3()];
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
       b.set(k*spread,id==='baker'?-.047:weight?-.107:id==='widow'?.046*k:-.035,weight?.012:0).applyQuaternion(tool.quaternion).add(tool.position);
     }
   }else if(warm)b.set(k*.049,1.159+k*.038*effort+.032*sin(clock),-.464-.023*k*effort);
   else if(sketch)b.set(k>0?.068+.063*effort:-.112,1.11+(k>0?.063*cos(6*clock):.01),-.489-.014*sin(5*clock));
   else if(working||giving)b.set(k*.14,.981+.084*k*effort,-.451-towards+.05*k*effort);
   else if(talk&&k>0)b.set(k*(.199+.09*effort),1.032+.13*effort,-.412);
   else if(!walking&&fidget>.02&&h<.2){const m=sin(clock*9)*fidget;b.set(k*(.055+.02*m),mix(.975,1.16+.03*k*m,fidget),mix(-.251,-.33-.02*m*k,fidget))}   // rub them warm
   else if(!walking&&fidget>.02&&h<.4)b.set(k*mix(.064,.13,fidget),mix(.975,1.13+.05*k*sin(clock*7)*fidget,fidget),mix(-.251,-.225,fidget));   // beat them on the coat
   else if(!walking&&fidget>.02&&h<.55&&k>0)b.set(mix(.064,.045,fidget),mix(.975,1.47,fidget),mix(-.251,-.27,fidget));   // blow in the fist
   else if(!walking&&fidget>.02&&h<.72&&k>0)b.set(mix(.064,.19+.03*sin(clock*2),fidget),mix(.975,1.60,fidget),mix(-.251,-.30,fidget));   // shade the eyes
   else if(!walking&&fidget>.02&&h<.85)b.set(k*mix(.064,.27,fidget),mix(.975,.93,fidget),mix(-.251,-.06,fidget));   // hands on the hips
   else if(!walking&&task!=='rest')b.set(k*.064,.975+k*.02+.012*sin(clock*1.3+k),-.251);
   else if(task==='rest'&&k<0&&!walking)b.set(-.212,.924,-.078);
   else b.set(k*.326,bob+.728+.043*turn*turn,-.055+(walking?.192*k*turn:0));
   if(free){r.reach[i].lerp(b,r.known?haste:1);b.copy(r.reach[i])}else r.reach[i].copy(b);
   // Fold the elbow outwards and down as the hands draw in.
   const fold=sqrt(max(.002,.307**2-.25*a.distanceToSquared(b)));
   j.lerpVectors(a,b,.49);
   j.x+=k*(.042+.27*fold);j.y-=.68*fold;j.z+=.59*fold;
   bone(arm.upper,a,j);bone(arm.lower,j,b);
   arm.hand.position.copy(b);
   arm.hand.rotation.set(free&&!warm&&!talk&&!working&&!sketch?-.997:.12,
     (warm?.65:.21)*k,talk?.418*k*effort:.077*effort);
 }
 const blink=reduced?0:max(0,1-12*Math.abs(sin(clock*(child?1.27:.887))));
 r.known=true;
 r.update((hem<.39?1.43:1.04)*lean,(walking?.069+.091*Math.abs(sin(cycle)):0)+(hem<.39?.012:0),blink);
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
 const wash=shadows.mesh(scene,'The villagers’ shadows',{transparent:true,opacity:.32,depthWrite:false,forceSinglePass:true});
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
