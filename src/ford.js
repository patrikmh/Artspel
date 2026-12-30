import {Vector3} from 'three';
import {Paint,glaze,sampler} from './monet.js';
import {sockets} from './cords.js';

const x=-14.28,z=-25.86,pitch=1.27;
const {sin,cos,PI}=Math,quarter=PI/2;
const axle=i=>x+(i-1)*pitch;
const y=height=>height(x,z)+.89;
export const crankPoint=(i,height)=>[axle(i),y(height)+.22,z];
export function fordCamera(cam,height){
 const d=Math.max(2.98,2.14/(cam.aspect*Math.tan(cam.fov*PI/360)));
 cam.position.set(x,y(height)+d,z+d*.44);
 cam.lookAt(x,y(height)+.17,z-.05);cam.updateMatrixWorld();return true;
}
export function crankAt(cam,u,v,height){
 let best=Infinity,index=-1;
 for(let i=0;i<3;i++){
   const p=new Vector3(...crankPoint(i,height)).project(cam);
   const r=new Vector3(axle(i)+.666,y(height)+.22,z).project(cam);
   const d=Math.hypot((u-p.x)*cam.aspect,v-p.y);
   if(d<best&&d<(r.x-p.x)*cam.aspect){index=i;best=d}
 }
 return index;
}
// A fish carved into each reel must reach the brass guide of its line.
// Leave both the notch and the pale tip visible from overhead.
export function makeFord(scene,height,tempera){
 const [rand,pick]=sampler(623),h=y(height),up=[0,1,0];
 const dark=0x291e17,bark=0x63432a,oak=0x936337,snow=0xfff4d2,brass=0xe7a941,rope=0xc68a40;
 const rack=new Paint(),lifted=new Paint(),wheels=[],knots=[];
 const pos=(u,v,t)=>[x+u,h+v,z+t];
 const ink=(p,name)=>glaze(p.mesh(scene,name),tempera,1.55,1.12);
 for(const side of [-1,1]){
   for(const a of [-1,1]){
     const u=side*1.72,t=a*.48;
     rack.pole(pos(u*1.04,-1.47,t*1.09),pos(u,.02,t),.088,bark,.07,6);
     rack.pole(pos(u*1.04,-.69,t),pos(u*.56,-.11,t),.059,dark,.061,5);
   }
   rack.pole(pos(-1.9,-.122,.49*side),pos(1.9,-.13,.49*side),.093,dark,.091);
 }
 for(let j=0;j<7;j++){
   const t=-.61+j*.183,a=-1.945+rand(-.048,.09),b=1.948+rand(-.076,.046);
   rack.quad(pos(a,0,t),pos(b,0,t),pos(b,0,t+.178),pos(a,0,t+.176),j%2?bark:0x795133,0x4d3021);
   rack.quad(pos(a,0,t+.178),pos(b,0,t+.178),pos(b,-.092,t+.178),pos(a,-.087,t+.178),dark,bark);
   for(let i=0;i<25;i++){
     const u=rand(a,b-.25),d=t+rand(.003,.166);
     rack.dash(pos(u,.008,d),pos(Math.min(b,u+rand(.13,.93)),.008,d+.006),rand(.004,.016),pick([0x886042,oak,dark,0x5b391e]),.001,bark,up);
   }
   for(const k of [a+.069,b-.076])rack.oval(...pos(k,.011,t+.066),.025,.022,.021,dark,5);
 }
 for(let i=0;i<36;i++){
   const a=rand(-1.95,1.95);
   rack.oval(...pos(a,.006,-.59),rand(.07,.24),rand(.016,.043),rand(.036,.105),i%4?snow:0xccbf99,6);
 }
 // The diamonds sag in the water. Three corks rise with the crossbar.
 for(let i=0;i<=23;i++){
   const net=(j,r)=>pos(-1.65+.14*j,-.23-.68*r-.16*sin(PI*j/23),-.71-r*.43);
   if(i<23){
     for(const side of [0,1])rack.pole(net(i,side),net(i+1,side),.018,bark,.022,4);
     for(let r=0;r<6;r++){
       rack.pole(net(i+(r%2),(r/6)),net(i+1-(r%2),(r+1)/6),.007,0x362719,.008,3);
       rack.pole(net(i+1-(r%2),r/6),net(i+r%2,(r+1)/6),.009,0xb1905c,.007,3);
     }
   }
   if(i%3===0)rack.oval(...net(i,0),.081,.065,.055,i%2?0xa9441f:0xf9cf71,6);
 }
 for(const a of [-1,0,1]){
   const u=a*pitch;
   rack.pole(pos(u,.12,-.29),pos(u,-.28,-.74),.026,rope);
   lifted.pole(pos(u,.06,-.53),pos(u,.13,-.97),.02,brass);
   lifted.oval(...pos(u,.15,-.97),.102,.088,.099,0xb93717);
   lifted.oval(...pos(u,.174,-.97),.104,.038,.102,snow);
 }
 const floats=ink(lifted,'Floats in the current');
 for(let i=0;i<3;i++){
   const c=(i-1)*pitch,dial=new Paint(),match=new Paint();
   const polar=(a,r,v)=>pos(c+r*sin(a),v,-r*cos(a));
   const local=(a,r,v)=>[r*sin(a),v,-r*cos(a)];
   const a=sockets[i]*quarter;
   for(let j=0;j<32;j++){
     const q=j*PI/16,b=q+PI/16;
     rack.tri(pos(c,.02,0),polar(q,.549,.021),polar(b,.549,.021),dark);
     dial.quad(local(q,.435,.047),local(b,.435,.047),local(b,.456,.129),local(q,.456,.129),0x241815,0x654222);
     dial.tri([0,.129,0],local(q,.457,.129),local(b,.457,.129),pick([0x89613d,0x754622,0x885734,0x755032]),0x47311e);
     dial.quad(local(q,.34,.139),local(b,.34,.139),local(b,.379,.139),local(q,.379,.139),0x231914,0x593616);
     dial.pole(local(q,.435,.15),local(b,.435,.15),.018,rope,.018,4);
     if(j%8===0)rack.oval(...polar(q,.519,.071),.046,.029,.045,0x947047,5);
     if(j%2===0)dial.dash(local(q,.202,.144),local(q,.303,.144),.007,0xb37f4a,.002,0xb37f4a,up);
   }
   // Gilded saddle and two cut edges bracket the nose of each fish.
   for(const side of [-1,1]){
     rack.pole(polar(a+side*.24,.477,.168),polar(a+side*.18,.59,.19),.04,brass,.036,7);
     rack.oval(...polar(a+side*.18,.59,.199),.04,.037,.04,snow,7);
   }
   rack.pole(polar(a-.18,.59,.18),polar(a+.18,.59,.18),.042,0xdb8d2c,.042);
   match.oval(...polar(a,.545,.222),.08,.069,.08,0xffcf43,8);
   match.oval(...polar(a-.048,.55,.262),.037,.028,.032,0xffffda,6);
   // Pigment over a black keyline, forked tail and a white glass eye.
   for(const outline of [true,false]){
     const c=outline?dark:0xce4220,Y=outline?.166:.18,f=outline?1.13:1;
     for(const side of [-1,1]){
       dial.tri([0,Y,-.466*f],[side*.151*f,Y,-.098],[0,Y,.263*f],c,outline?dark:0xe67834);
       dial.tri([0,Y,.123],[side*.17*f,Y,.336*f],[0,Y,.271*f],c);
     }
   }
   dial.tri([0,.19,-.48],[.108,.19,-.222],[-.108,.19,-.222],snow,0xe29d3c);
   dial.oval(-.031,.197,-.309,.032,.016,.03,dark,6);
   dial.dash([-.038,.2,-.214],[-.08,.2,.08],.023,0xffb345,.009,brass,up);
   dial.pole([0,.19,0],[0,.3,0],.066,dark,.064,8);
   dial.oval(0,.307,0,.065,.024,.065,0xeac690,8);
   for(let k=0;k<=i;k++)rack.oval(...pos(c+(k-i*.5)*.1,.035,.61),.025,.016,.054,snow,5);
   const reel=ink(dial,'Net winch '+(i+1));reel.position.set(axle(i),h,z);
   wheels.push(reel);knots.push(ink(match,'Brass lock '+(i+1)));
 }
 ink(rack,'Pieterkin · Net bench');
 let last=[0,0,0],from=[0,0,0],change=-1,day=0;
 return (t,w,reduced)=>{
   const d=w.dials;
   if(last.some((v,i)=>v!==d[i])){
     change=t;from=wheels.map(m=>m.rotation.y);last=d.slice();
   }
   if(day!==w.day)change=-1;
   day=w.day;
   const f=reduced||change<0?1:Math.min(1,Math.max(0,(t-change)*4.5));
   for(const [i,reel] of wheels.entries()){
     const a=-d[i]*quarter-from[i];
     reel.rotation.y=from[i]+Math.atan2(sin(a),cos(a))*f*f*(3-2*f);
     knots[i].visible=d[i]===sockets[i]&&f>.81;
   }
   floats.visible=w.repairedAt!=null;
   floats.position.y=reduced?0:.028*sin(3*t);
 };
}
