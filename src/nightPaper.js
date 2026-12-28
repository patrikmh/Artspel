import {oil,underpaint} from './quay.js';
const {sin,cos,PI,min,max}=Math;
const tau=2*PI;
const sky=['#0f265b','#2d529a','#1a3671','#406fb3','#3d7fa9','#6193bb'];
const slate=['#102353','#142542','#172e6b','#294775','#365087'];
const gold=['#ac5427','#ffaf23','#ffc935','#ffdf6e','#ffef9f'];
const linen=['#89978c','#dfd8b2','#d7bb79','#fff8c4','#9ab0bb'];
function disc(g,x,y,r,c){
 g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()
}
function oval(g,x,y,rx,ry,c){
 g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);g.fillStyle=c;g.fill()
}
// Broken tangential ridges, kept out of the flat colour at the core.
function sun(g,x,y,r,c=gold){
 const {rand,pick,glow,dab}=oil(g,802);
 glow(x,y,r*3.1,c[3]+'94');
 for(let i=0;i<164;i++){
  const a=rand(0,tau),s=r*rand(.31,1.63);
  dab(x+s*cos(a),y+s*sin(a),x+s*cos(a+.6),y+s*sin(a+.6),rand(.035,.21)*r,pick(c),4)
 }
 disc(g,x,y,r*.54,c[4]);disc(g,x-2,y,r*.39,'#fff7c0')
}
function stud(g,p,t,lit=false,c='#ffd363'){
 const [x,y]=p;
 oil(g,0).glow(x,y,(lit?52:39)+4*sin(t*3+x),c+'ba');
 disc(g,x,y,13,'#311e30');disc(g,x,y-2,11,c);disc(g,x-2,y-5,6,lit?'#fffbd9':'#fff1c7')
}
function hillside(g,day=false){
 const {rand:r,pick,dab}=oil(g,870);
 const gradient=g.createLinearGradient(0,0,0,600);
 gradient.addColorStop(0,'#102656');gradient.addColorStop(.58,day?'#f7bc63':'#569ace');gradient.addColorStop(1,'#0e214e');
 g.fillStyle=gradient;g.fillRect(0,0,1000,600);
 for(let i=0;i<2680;i++){
  const x=r(-90,1050),y=r(-35,460),d=r(24,125),k=sin(.009*x+.002*y)*.31;
  dab(x,y,x+d,y+k*d,r(4,23),pick(day&&y>195?linen:sky)+'82',r(-13,10))
 }
 for(const [x,y,s] of [[109,87,27],[235,137,13],[633,54,10],[902,165,44]])sun(g,x,y,s);
 for(let i=0;i<3;i++){
  const crest=x=>(day?280:364)+63*i+32*cos(.013*x+i)+10*sin(.042*x);
  for(let k=0;k<1310;k++){
   const x=r(-80,1010),w=r(12,75),y=r(-3,160);
   dab(x,crest(x)+y,x+w,crest(x+w)+y,r(7,22),pick(i===0?sky:slate),r(-8,9))
  }
 }
}
function timber(g,x,y,X,Y,w,hues=gold){
 const {rand:r,pick,line,dab}=oil(g,Math.round(x+Y)*33);
 const len=Math.hypot(X-x,Y-y),u=(y-Y)/len,v=(X-x)/len;
 line(x,y,X,Y,w+5,'#100f2a');line(x,y,X,Y,w,'#5d352c');
 for(let j=0;j<w*1.6;j++){
  const t=r(-.06,.9),a=t+r(.19,.62),q=r(-.45,.45)*w;
  dab(x+(X-x)*t+q*u,y+(Y-y)*t+q*v,x+(X-x)*min(1.02,a)+q*u,y+(Y-y)*min(1.02,a)+q*v,r(1,4.2),pick(hues),r(-4,4))
 }
}
const millBase=underpaint(g=>{
 hillside(g);
 const {rand:r,dab,pick,line}=oil(g,761);
 for(let i=0;i<1720;i++){
  const y=r(238,625),extent=82+(y-238)*.19,x=r(-1,1);
  dab(500+x*extent,y,500+x*extent+r(12,37),y-6,r(6,23),pick(x<-.52?sky:x<.43?slate:linen),r(-5,5))
 }
 for(let i=-132;i<139;i+=3)dab(500,110,500+i,232+8*cos(i*.05),r(8,19),pick(i<20?slate:['#612e39','#a74e34','#dc8039']),r(-9,9));
 for(let j=0;j<7;j++)line(366,235+j*3,633,235+j*3,4,j%2?'#56342b':'#a37544',8);
 g.fillStyle='#161930';g.fillRect(465,486,70,94);
 g.fillStyle='#f9b438';g.fillRect(473,494,55,78);g.fillStyle='#fff2a1';g.fillRect(477,499,47,56);
 line(500,490,500,569,6,'#412330');line(469,533,532,533,6,'#412330');
 for(let i=0;i<800;i++){
  const x=r(0,1010),y=r(515,630);
  if(x>335&&x<672)continue;
  dab(x,y,x+r(8,45),y-r(18,73),r(3,14),pick(['#243f3d','#476333','#758146','#b59c42','#e2b447']),-9)
 }
});
export function millScene(g,state,frame,P){
 millBase(g);
 const t=frame&&!frame.reduced?frame.time:0,{cloth}=state;
 const {dab,rand:r,pick}=oil(g,606);
 for(let i=0;i<4;i++){
  const at=(d,w)=>P(i,d,w);
  timber(g,...at(0,0),...at(278,0),13,linen);
  timber(g,...at(257,0),...at(272,78),7);
  for(let j=0;j<8;j++){
   const d=63+26*j,w=13+j*9;
   oil(g,0).line(...at(d,0),...at(d,w),3,'#96704b',-2)
  }
  if(cloth[i]){
   for(let j=0;j<95;j++){
    const f=j/95,d=57+214*f,w=11+68*f+(22+4*sin(2*t))*sin(PI*f);
    dab(...at(d,1),...at(d+4,w),r(6,11),pick(j%12===0?slate:linen),r(-4,3))
   }
  }
  stud(g,at(271,78),t,cloth[i]);stud(g,at(54,8),t,cloth[i])
 }
 disc(g,500,296,39,'#171f34');sun(g,500,296,23);
 for(let i=0;i<19;i++){
  const a=i/19*tau+t*(state.kind?1.12:.17),d=311+i%3*9;
  dab(500+cos(a)*d,296+sin(a)*d,500+cos(a+.23)*d,296+sin(a+.23)*d,5,state.kind?'#fff4c9':'#c3dff486',-2)
 }
}
const wellBase=underpaint(g=>{
 hillside(g);
 const {rand:r,dab,pick,line}=oil(g,838);
 for(let i=0;i<1170;i++){
  const x=r(-25,1050),y=r(441,635);
  dab(x,y,x+r(14,86),y+r(-27,4),r(6,16),pick(slate),-3)
 }
 timber(g,169,15,169,532,58);timber(g,552,157,552,489,48);
 timber(g,102,152,574,152,41);
 for(let i=0;i<5;i++){
  const d=107-i*12;
  disc(g,455,154,d,i%2?'#b47648':'#212341')
 }
 sun(g,455,154,26);
 for(let i=0;i<10;i++){
  const a=i/10*tau;
  line(455+34*cos(a),154+34*sin(a),455+68*cos(a),154+68*sin(a),7,'#b48443')
 }
 oval(g,289,530,278,54,'#0d1533');
 for(let i=0;i<145;i++){
  const a=r(0,tau);
  dab(289+275*cos(a),529+60*sin(a),289+275*cos(a+.3),529+60*sin(a+.3),r(8,27),pick(slate),5)
 }
 for(let j=0;j<175;j++){
  const v=r(0,1),w=38+55*sin(PI*v);
  dab(791-w,420+v*160,791+w,420+v*160,r(6,17),pick(['#753729','#a34a2c','#d77027','#f8942e','#da682e']),17)
 }
 oval(g,792,418,63,18,'#ffb545');oval(g,792,418,51,13,'#331f37');
 line(850,451,873,527,19,'#ea933d',-60);
});
export function wellScene(g,state,frame){
 wellBase(g);
 const t=frame&&!frame.reduced?frame.time:0;
 const {line,dab,rand:r,pick}=oil(g,82);
 const y=state.lifted?284:525;
 for(let j=0;j<17;j++){
  const x=223+j*8;
  dab(x,y,x+12-j*1.6,y+70,15,pick(['#6e3d25','#965530','#cf954d','#a86233']),4)
 }
 for(const q of [4,50])line(226,y+q,350,y+q,10,'#4d6897',19);
 oval(g,287,y,67,13,'#d7c58d');oval(g,287,y,59,11,'#4684c9');
 line(224,y,350,y,6,'#dfba64',-89);
 stud(g,[287,y-44],t,state.lifted,'#de7932');
 const z=state.lifted?449:308;
 if(state.lifted)line(624,303,624,z,9,'#c68644');
 else line(624,254,624,z,5,'#c68644');
 for(let i=0;i<18;i++)dab(604+i*2,z+9,593+i*3.6,z+83,7,pick(slate));
 for(let j=0;j<3;j++)line(598,z+49+j*8,650,z+49+j*8,5,j===1?'#e7b560':'#8a693b',6);
 stud(g,[624,z],t,state.lifted,'#de7932');
 if(state.lifted){
  stud(g,[351,296],t,true,'#8bdcff');stud(g,[792,418],t,true,'#8bdcff');
  for(let i=0;i<14;i++){
   const u=(i/14+t*.61)%1;
   if(!state.poured&&u>.15)continue;
   const a=351+441*u,b=296+122*u-135*sin(PI*u);
   dab(a,b,a+12,b+r(-7,8),5,'#d0f9ff')
  }
 }
 if(state.poured){oval(g,792,418,51,12,'#60aada');sun(g,792,414,16)}
}
const envelope=underpaint(g=>{
 hillside(g);
 const {pick,rand:r,dab,line}=oil(g,820);
 // An unbroken linen sheet under the dry scumble and the torn edges.
 for(const [off,c] of [[15,'#152041b0'],[0,'#deb67b']]){
  g.fillStyle=c;g.beginPath();g.moveTo(143,216+off);g.lineTo(500,34+off);
  g.lineTo(857,216+off);g.lineTo(857,529+off);g.lineTo(143,529+off);g.closePath();g.fill()
 }
 for(let j=0;j<2300;j++){
  const y=r(46,540),x=r(120,819);
  if(y<197&&Math.abs(x-469)>1.95*(y-25))continue;
  dab(x,y,x+r(41,76),y+r(-4,10),r(10,26),pick(['#c28f5b','#c4a774','#f2d896','#e0bc79','#d5a974','#d4b989']),r(-6,6))
 }
 for(let j=0;j<155;j++){
  const y=r(248,523),x=r(164,788);
  dab(x,y,x+r(27,63),y+r(-5,4),r(1,3),'#fff3c599',4)
 }
 for(let j=0;j<9;j++){
  const x=470+r(-28,7),y=276+j*14;
  line(x,y,x+r(77,118),y-9,1.7,'#6a452d79',r(-14,9))
 }
 g.fillStyle='#543725';g.font='italic 49px Ink, Georgia, serif';g.fillText('Theo',448,199);
});
export function letterScene(g,state,frame,seals,folds){
 envelope(g);
 const t=frame&&!frame.reduced?frame.time:0;
 const {line,dab,glow}=oil(g,38);
 for(const [i,[a,b]] of folds.entries()){
  const [x,y]=seals[a],[u,v]=seals[b];
  line(x,y+5,u,v+5,9,'#fcedbb96');
  line(x,y,u,v,8,state.used.has(i)?'#fff5a2':'#58342c');
  for(let j=0;j<21;j++){
   const k=j/21;
   dab(x+k*(u-x),y+k*(v-y),x+(k+.03)*(u-x),y+(k+.03)*(v-y),4,state.used.has(i)?'#fff8d5':'#3e2d38',3)
  }
 }
 seals.forEach(([x,y],j)=>{
  disc(g,x,y,33,'#68352e');sun(g,x,y,20);
  if(j===state.last||state.kind)glow(x,y,68+7*sin(t*4),'#ffffc7')
 });
 if(state.kind)sun(g,500,352,43)
}
const morning=underpaint(g=>{
 hillside(g,true);
 const {rand:r,pick,dab,line}=oil(g,553);
 for(let i=0;i<1470;i++){
  const x=r(-49,1000),y=r(305,608);
  dab(x,y,x+r(24,83),y+r(-14,5),r(5,24),pick(x<490?['#162c33','#234c41','#3c5a36','#77904c','#a49a41']:sky),r(-8,7))
 }
 for(let j=0;j<3;j++)line(87,302+j*3,909,302+j*3,4,j%2?'#fcdd9f':'#e99338',4);
 for(const side of [-1,1]){
  const X=500+417*side;
  timber(g,X,-30,X,609,51,slate);
  for(let i=0;i<19;i++)timber(g,X+side*50,i*38,X+side*102,i*38+6,21,sky)
 }
 timber(g,35,584,970,584,31);
});
export function dawnScene(g,state,frame){
 morning(g);
 const t=frame&&!frame.reduced?frame.time:0;
 const {dab,pick,rand:r,glow}=oil(g,148);
 for(const x of [350,650])stud(g,[x,302],t,state.sun);
 if(!state.sun){glow(500,303,145+3*sin(t),'#ffbc426b');return}
 glow(500,288,198,'#ffdd698c');
 for(let j=0;j<64;j++){
  const a=PI*j/64;
  dab(500,302,500+136*cos(a),302-137*sin(a),r(6,28),pick(gold),r(-14,11))
 }
 if(!state.vision){
  stud(g,[500,309],t,false,'#97c578');stud(g,[500,512],t,false,'#97c578');
  for(let j=0;j<6;j++)dab(477+j*3,445+j*6,527-j*4,445+j*6,4,'#a8e7ff',2);
  return
 }
 const amount=!frame||frame.reduced?1:min(1,frame.age*.67);
 if(state.vision==='flower'){
  for(let i=0;i<56*amount;i++){
   const a=i*tau/56,L=r(137,189);
   dab(500+72*cos(a),302+71*sin(a),500+L*cos(a),302+L*sin(a),r(25,41),pick(gold),r(-36,29))
  }
  sun(g,500,302,66,['#6d3116','#92421a','#7f3015','#ac551f','#f3ab1c']);
  for(let i=0;i<100;i++){
   const a=i*2.4,d=6*Math.sqrt(i);disc(g,500+d*cos(a),302+d*sin(a),4,i%2?'#662c1c':'#301c2c')
  }
  for(const d of [-1,1])dab(527,471,527+d*131,442,44,'#86a04a',51);
 }else{
  for(let i=0;i<170*amount;i++){
   const y=r(322,521),x=r(-1,1)*145*(1-(y-322)/250);
   dab(500+x+4*sin(t*3+y),y,500+x+r(11,63),y,6,pick(gold),r(-3,7))
  }
 }
}
