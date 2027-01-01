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
// Montmartre by night: a dark timber mill on a bald hill, a fence, a stair,
// and a pond that keeps what the wind has taken.
const hubAt=[500,188],shoreAt=398,sinkBy=.52;
const arm=(i,r,w,down=false)=>{const a=-.98+i*PI/2,x=hubAt[0]+r*cos(a)-w*sin(a),y=hubAt[1]+r*sin(a)+w*cos(a);return down?[x,shoreAt+(shoreAt-y)*sinkBy]:[x,y]};
const dyed=[['#fff4cf','#e9d9a4','#cdbf93','#fffbe8'],['#f6a23a','#e37a1f','#ffc766','#c95f1a'],['#5fae55','#3c8242','#a6cf6a','#2c6641'],['#8f63c2','#68409a','#b79be0','#4d3186']];
const mud=['#5b4a3c','#4a3d36','#6d5a44','#3b332f'],thin={0:['#ffd65a','#f3b62a','#fff0a0'],3:['#3b72cc','#2a55a8','#7aa7e6'],6:['#d8492f','#b43525','#f08a5c']};
function millBody(g,down){
 const {rand:r,dab,pick,line}=oil(g,761),Y=y=>down?shoreAt+(shoreAt-y)*sinkBy:y,k=down?.62:1;
 const wood=['#1a2148','#2b2f57','#4a3a4a','#6a4a3a','#8a6038'],lit=['#c9974e','#e2b765','#9a6a3a','#f0cf86'];
 for(let i=0;i<(down?520:1250);i++){const y=r(196,396),e=48+(y-196)*.16,x=r(-1,1);dab(500+x*e,Y(y),500+x*e+r(-4,5),Y(y+r(16,40)),r(5,13)*k,pick(x<-.15?wood:x<.45?[...wood,'#8a6038','#b98745']:lit),r(-3,3))}
 for(let i=-66;i<68;i+=3)dab(500+i*.18,Y(118),500+i,Y(204),r(6,12)*k,pick(i<-6?['#141a3c','#2a2f5c','#3b2c4a']:['#8a3f34','#c05f3a','#e08a4a']),0);
 line(408,Y(352),592,Y(352),9*k,'#2a2038');line(408,Y(348),592,Y(348),4*k,'#c58a45');
 for(let x=414;x<592;x+=22)line(x,Y(350),x,Y(326),4*k,'#4a3540');line(408,Y(326),592,Y(326),4*k,'#d9a253');
 g.fillStyle='#f9b438';g.fillRect(488,Math.min(Y(300),Y(270)),24,30*k);line(500,Y(302),500,Y(268),3,'#412330');
}
// Cloth on a lattice: short strokes across, thick, in the dye's own family.
function cloth(g,i,t,inks,k=1,down=false,seed=300){
 const {dab,rand:r,pick}=oil(g,seed+i);
 for(let j=0;j<46*k;j++){const d=44+122*j/46/k,b=7*sin(PI*(d-44)/122)*(1+.5*sin(t*2+i));dab(...arm(i,d,-27-b,down),...arm(i,d+5,29+b,down),r(5,9),pick(inks),r(-3,3))}
}
const lattice=(g,i,down)=>{const c=down?'#4a5a86':'#96704b';for(let j=0;j<8;j++)oil(g,0).line(...arm(i,46+17*j,-27,down),...arm(i,46+17*j,28,down),3,c,0);for(const w of [-27,28])oil(g,0).line(...arm(i,42,w,down),...arm(i,168,w,down),3,c,0)};
const spar=(g,i,down)=>timber(g,...arm(i,0,0,down),...arm(i,174,0,down),down?5:9,down?slate:linen);
const millBase=underpaint(g=>{
 const {rand:r,dab,pick,line}=oil(g,771);
 const ground=g.createLinearGradient(0,0,0,600);ground.addColorStop(0,'#16306e');ground.addColorStop(.6,'#3d78ae');ground.addColorStop(1,'#0c1a42');g.fillStyle=ground;g.fillRect(0,0,1000,600);
 // Sky in thick slabs that turn round the sails.
 for(const pass of [0,1])for(let i=0;i<(pass?760:1250);i++){
  const x=r(-50,1040),y=r(-30,350),dx=x-500,dy=y-188,d=Math.hypot(dx,dy)||1,w=max(0,1-Math.abs(d-250)/190),l=r(40,104);
  const a=Math.atan2(.25*sin(x*.009+1)*(1-w)+w*dx/d,(1-w)-w*dy/d);
  dab(x,y,x+l*cos(a),y+l*sin(a),pass?r(5,11):r(13,24),pick(pass?['#7fb6d6','#3d7fa9','#a9d3dd','#2d529a','#e9dc9a']:['#1a3671','#2d529a','#406fb3','#234a92','#3d7fa9']),l*.14*w)
 }
 for(const [x,y,s] of [[112,92,28],[236,46,12],[846,70,40],[905,214,13],[168,262,10]])sun(g,x,y,s);
 // The bald hill, ochre and green, each stroke down the slope.
 const crest=x=>330+((x-500)/500)**2*52+9*sin(x/63);
 for(let i=0;i<2100;i++){const x=r(-50,1040),y=crest(x)+r(-4,96),s=(x-500)/500;dab(x,y,x+r(20,54)*(s<0?-1:1),y+r(6,20),r(6,17),pick(y<crest(x)+14?['#e2b447','#f0cf6a','#b59c42']:['#476333','#758146','#8a6a34','#b59c42','#2f4f45','#c98a3a']),r(-5,5))}
 for(let x=40;x<1000;x+=46){if(x>380&&x<620)continue;const y=crest(x)+34;line(x,y,x+3,y-32,6,'#2a2038');line(x+2,y-1,x+5,y-31,2.5,'#c9974e');line(x,y-22,x+46,crest(x+46)+12,4,'#5a4038',3)}
 millBody(g,false);
 // The pond. Everything in it is laid sideways, as still water is painted.
 g.fillStyle='#10265c';g.fillRect(0,shoreAt+4,1000,210);
 for(let i=0;i<900;i++){const x=r(-60,1030),y=r(shoreAt+2,612);dab(x,y,x+r(40,120),y+r(-2,3),r(5,13),pick(['#14306e','#1d4488','#2a62a0','#0e1f50','#3f86b8']),0)}
 for(const [x,s] of [[112,20],[846,30]])for(let i=0;i<26;i++)dab(x-r(0,s*1.6),shoreAt+40+i*5,x+r(0,s*1.6),shoreAt+40+i*5,r(3,6),pick(gold),0);
 millBody(g,true);
 for(let i=0;i<4;i++){spar(g,i,true);cloth(g,i,0,dyed[i],.8,true)}
 // Ripples break the picture without hiding it.
 for(let i=0;i<150;i++){const x=r(300,690),y=r(shoreAt+20,606);dab(x,y,x+r(24,74),y+r(-1,2),r(1.6,4),pick(['#2a62a0','#8fc6dc','#14306e']),0)}
 for(let i=0;i<240;i++){const x=r(-10,1010),y=shoreAt+r(-8,9);dab(x,y,x+r(-7,9),y-r(8,30),r(3,7),pick(['#243f3d','#476333','#b59c42','#7f9a3a']),-4)}
});
export function millScene(g,state,frame){
 millBase(g);
 const t=frame&&!frame.reduced?frame.time:0,won=!!state.kind;
 for(let i=0;i<4;i++){
  lattice(g,i,false);
  const m=state.mixed[i];
  // One pigment stains the lattice. Two become cloth, right or wrong.
  if(!i)cloth(g,i,t,dyed[0]);
  else if(state.right[i])cloth(g,i,t,dyed[i]);
  else if(m.length>2)cloth(g,i,t,mud);
  else if(m.length===2)cloth(g,i,t,dyed[m.includes(0)?m.includes(3)?2:1:3]);
  else if(m.length===1)cloth(g,i,t,thin[m[0]],.45);
  spar(g,i,false);
  if(i&&state.right[i])oil(g,0).glow(...arm(i,110,0),74,dyed[i][2]+'66');
 }
 disc(g,...hubAt,19,'#171f34');sun(g,...hubAt,12);
 const {dab}=oil(g,606);
 for(let i=0;i<19;i++){const a=i/19*tau+t*(won?1.3:.17),d=196+i%3*9;dab(500+cos(a)*d,188+sin(a)*d,500+cos(a+.23)*d,188+sin(a+.23)*d,5,won?'#fff4c9':'#c3dff486',-2)}
 // The water never quite holds still.
 for(let i=0;i<16;i++){const u=(t*.16+i*.618)%1,x=330+(i*97)%330,y=shoreAt+24+(i*53)%178;g.globalAlpha=.5*sin(PI*u);dab(x+30*u,y,x+30*u+46,y,2.6,'#cfeaf0',0)}
 g.globalAlpha=1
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
