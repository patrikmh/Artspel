import {birdTrail,tideRings} from './foreshore.js';
import * as T from 'three';
import {coastSites} from './hours.js';
import {makeLetterBoat} from './letterboat.js';

const {PI,sin,cos,min,max}=Math,tau=PI*2;
const unit=v=>max(0,min(1,v));
const ease=t=>(t=unit(t),t*t*(3-2*t));

// The tide pool seen from above is an eye. The pupil is an hour deep.
function eye(g,w,h){
 let seed=562;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 g.translate(w/2,h/2);g.scale(w/1024,h/512);
 g.beginPath();g.moveTo(-496,0);
 g.bezierCurveTo(-291,-224,-86,-319,207,-177);
 g.bezierCurveTo(348,-114,405,-74,496,0);
 g.bezierCurveTo(177,295,-227,309,-496,0);g.closePath();
 const white=g.createLinearGradient(0,-242,0,234);
 for(const [a,c] of [[0,'#1f2636'],[.17,'#386670'],[.47,'#d7e5cd'],[.6,'#ffe9b5'],[1,'#589286']])white.addColorStop(a,c);
 g.fillStyle=white;g.fill();g.strokeStyle='#552915';g.lineWidth=17;g.stroke();
 g.strokeStyle='#f8c369';g.lineWidth=5;g.stroke();g.clip();
 const iris=g.createRadialGradient(0,0,60,0,0,228);
 for(const [a,c] of [[0,'#412726'],[.027,'#ffd680'],[.29,'#479487'],[.68,'#124862'],[.955,'#0e273b'],[1,'#d7c68e']])iris.addColorStop(a,c);
 g.fillStyle=iris;g.beginPath();g.arc(0,0,228,0,tau);g.fill();
 g.lineCap='round';
 for(let i=0;i<980;i++){
   const a=random()*tau,r=70+random()*84,d=min(218,r+random()*106);
   g.lineWidth=.85+random()*2;
   g.strokeStyle=['#a2e8de45','#ffeab279','#e4974587','#153339ad'][i%4];
   g.beginPath();g.moveTo(cos(a)*r,sin(a)*r);
   g.quadraticCurveTo(cos(a+.04)*d*.89,sin(a+.04)*d*.89,cos(a)*d,sin(a)*d);g.stroke()
 }
 for(let i=0;i<60;i++){
   g.rotate(tau/60);
   g.fillStyle='#ffdc8a';g.fillRect(-1.6,200,3.2,i%5?7:17)
 }
 g.fillStyle='#0a1623';g.beginPath();g.arc(0,0,61,0,tau);g.fill();
 for(let i=0;i<640;i++){
   g.fillStyle=i%2?'#fffbd437':'#38617733';g.fillRect(random()*1024-512,random()*470-235,random()*48,.3+random()*2.2)
 }
 for(const [x,y,r] of [[-60,-62,21],[-88,-33,6],[129,65,4]]){
   g.fillStyle='#fff9d8';g.beginPath();g.arc(x,y,r,0,tau);g.fill()
 }
}

// A three-fold sheet: the hinges are in world space, along both creases.
// The pencil sketch depicts the conversation which the painting has lost.
function letter(g,w,h){
 let seed=4261;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const paper=g.createLinearGradient(0,0,w,h);
 for(const [t,col] of [[0,'#e1bd81'],[.19,'#fff0c8'],[.6,'#ffeac4'],[1,'#c79855']])paper.addColorStop(t,col);
 g.fillStyle=paper;g.fillRect(0,0,w,h);
 for(let i=0;i<18900;i++){
   g.fillStyle=i%2?'#77351213':'#ffffff5e';
   g.fillRect(random()*w,random()*h,.7+random()*4,random()*2)
 }
 for(const x of [w/3,2*w/3]){
   const fold=g.createLinearGradient(x-72,0,x+72,0);
   for(const [a,c] of [[0,'#aa642300'],[.48,'#60290627'],[.51,'#fff7dd9c'],[1,'#ecce8e00']])fold.addColorStop(a,c);
   g.fillStyle=fold;g.fillRect(x-72,0,144,h)
 }
 g.lineWidth=2;g.strokeStyle='#9d633c';g.strokeRect(17,17,w-34,h-34);
 g.strokeStyle='#b57638';g.strokeRect(23,23,w-46,h-46);
 g.save();g.translate(74,116);g.rotate(-.048);
 g.fillStyle='#433032';g.font='italic 73px Ink, Georgia, serif';g.fillText('Salvador,',0,0);
 g.font='italic 47px Ink, Georgia, serif';
 for(const [i,line] of ['You turned my cup. I turned it back.','We spent an hour like that.','It was my favourite conversation.'].entries()){
   g.fillText(line,40,112+73*i,w-192)
 }
 g.font='italic 82px Ink, Georgia, serif';g.fillText('Gala',w-353,482);
 g.restore();
 for(const x of [227,452]){
   g.save();g.translate(x,h-143);g.scale(x===227?.9:-.9,.9);
   for(let j=0;j<4;j++){
     g.lineWidth=1.6;g.strokeStyle='#2f3b49ae';g.translate(random()*2,random()*1.7);
     g.beginPath();g.ellipse(0,-1,82,12,0,0,tau);g.moveTo(-82,0);
     g.bezierCurveTo(-60,100,63,100,82,0);
     g.bezierCurveTo(133,-28,126,37,62,47);g.moveTo(-30,56);g.lineTo(-29,71);g.lineTo(27,71);g.lineTo(28,57);
     g.moveTo(-88,74);g.quadraticCurveTo(-18,83,98,72);g.stroke()
   }
   g.restore()
 }
 g.strokeStyle='#a7594380';g.lineWidth=3;
 g.beginPath();g.arc(w-116,102,62,0,tau);g.stroke();
 g.font='22px Georgia, serif';g.fillStyle='#99412e';g.textAlign='center';g.fillText('PORT',w-116,102);g.fillText('LLIGAT',w-116,132)
}

// The flock uses a single indexed surface. Each folded wing has its own
// crease and normal; a rising gust passes from the prow to the last bird.
function flock(scene){
 const count=21,xyz=[],rgb=[],idx=[];
 for(let i=0;i<count;i++){
   const n=xyz.length/3;
   for(const side of [-1,1]){
     const k=xyz.length/3;
     for(const c of [0xdf9a43,0xffefb4,0xb77848,i%5?0xfff4ce:0xbc3826,0xffdea6]){
       xyz.push(0,0,0);rgb.push(...new T.Color(c).toArray())
     }
     idx.push(k,k+1,k+2,k+1,k+2,k+3,k+2,k+3,k+4)
   }
   idx.push(n,n+2,n+7,n+7,n+5,n)
 }
 const geo=new T.BufferGeometry(),p=new T.Float32BufferAttribute(xyz,3);
 geo.setAttribute('position',p);geo.setIndex(idx);geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 const birds=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
 birds.name='Galas brevduvor';birds.frustumCulled=false;scene.add(birds);
 return (x,y,z,t,f)=>{
   birds.visible=f>0;
   if(!birds.visible)return;
   for(let i=0;i<count;i++){
     const v=ease(f*1.6-i*.029),u=i*2.39+t*.27;
     const X=x+v*(3.28*sin(u)+.31*i),Y=y+v*(1.59*cos(u)+.145*i),Z=z+v*(2.14*cos(u)-.306*i);
     const flap=sin(t*3.13+i*1.66)*.77;
     const size=v*(.153+.15*(.5+.5*sin(i*1.34)));
     const put=(j,a,b,c)=>p.setXYZ(i*10+j,X+size*(a*cos(u)+c*sin(u)),Y+size*b,Z+size*(c*cos(u)-a*sin(u)));
     for(const k of [0,5]){
       const d=k?-1:1;
       put(k,.89,.06,0);put(k+1,0,.052,d*.096);put(k+2,-.68,-.11,d*.04);
       put(k+3,.09,.16+flap,d*.81);put(k+4,-.54,.08+1.6*flap,d*1.38)
     }
   }
   p.needsUpdate=true
 }
}

export function makePost(scene,height,colliders,{mapped,mesh,group}){
 const [x,z]=coastSites.boat,y=height(x,z);
 const boat=makeLetterBoat(scene,x,z,y);
 const track=birdTrail(scene,height),ripples=tideRings(scene,y);
 const obstacle={x,z,w:2.2,d:.78,low:true};
 colliders.push(obstacle);
 const water=mesh(scene,new T.PlaneGeometry(5.2,2.6),new T.MeshBasicMaterial({
   map:mapped(1024,512,eye),transparent:true,depthWrite:false,alphaTest:.04
 }),x,y+.018,z);
 water.name='Ögat i sanden';water.rotation.x=-PI/2;
 const sheet=group(scene,x,y+1.54,z+.71);
 const page=mapped(1152,648,letter);
 const panels=[-1,0,1].map(side=>{
   const geo=new T.PlaneGeometry(.84,1.42,12,12);
   const {uv,position:p}=geo.attributes;
   for(let i=0;i<p.count;i++){
     const u=uv.getX(i),v=uv.getY(i);
     p.setXYZ(i,(u-.5+.5*side)*.84,p.getY(i)+.004*sin(21*u),.031*sin(v*PI)*sin(u*PI));
     uv.setX(i,(side+1+u)/3)
   }
   return mesh(sheet,geo,new T.MeshBasicMaterial({side:T.DoubleSide,map:page}),.42*side,0,0)
 });
 sheet.name='Galas brevpapper';
 const birds=flock(scene);
 let clock=0,lift=0,flight=0,opening=0,last;
 function tick(dt,state){
   track(dt,state);
   const sent=state.letter===3,up=state.frozen||state.letter===2||sent;
   const snap=state.still||last===undefined||(last===3&&!sent);
   if(!state.still)clock+=dt;
   const approach=(v,end,speed)=>snap?+end:v+Math.sign(+end-v)*min(Math.abs(+end-v),dt*speed);
   lift=approach(lift,up,.84);flight=approach(flight,sent,.245);
   opening=approach(opening,!!state.reading,1.27);
   const a=ease(lift),f=ease(flight),t=clock;
   const i=colliders.indexOf(obstacle);
   if(sent&&i>=0)colliders.splice(i,1);
   if(!sent&&i<0)colliders.push(obstacle);
   const X=x+f*(3.1+sin(.39*t)*2.65),Z=z-f*(9+1.53*cos(.41*t));
   const Y=y+a*(1.03+.108*sin(t*1.22))+f*4.2+1.32*sin(f*PI)+opening*.72;
   ripples(t);boat.tick(t,a,f);
   boat.root.position.set(X,Y,Z);boat.root.rotation.y=-.09+.35*f*sin(t*.4);
   boat.root.rotation.z=a*(.044*sin(t*1.27)+.14*sin(f*PI));
   birds(X,Y+1.17,Z,t,f);
   sheet.visible=opening>0;
   if(sheet.visible){
     const u=ease(opening);
     panels[0].rotation.y=2.98*(1-u);panels[2].rotation.y=-2.95*(1-u);
     sheet.rotation.set(-.03,.026*sin(t*.88),-.023);
     sheet.position.y=y+.21+1.28*u;sheet.scale.setScalar(.32+.68*u)
   }
   last=state.letter
 }
 return {tick,water,boat:boat.root}
}
