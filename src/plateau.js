import * as T from 'three';
import {studyPlaces} from './mirages.js';
const {pow,sin,cos,hypot,PI,abs,max,min}=Math;
const random=()=>{let seed=413;return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)};
const ease=t=>(t=max(0,min(1,t)),t*t*(3-2*t));
export const flatLake=(x,z)=>ease((hypot((x+34)/12,(z-3)/9)-1.17)*4);
export function interior(x,z,base){
 const far=ease((max(abs(x),z)-16)/9);
 const rise=.57*cos(.154*x+.074*z)+.61*cos(.23*z-.074*x)+.21*sin(.36*x+.09*z);
 const foothills=ease((max(abs(x)-38,z-42))/17);
 const floor=.08+.12*sin(x*.42)*cos(z*.26)+(.55+1.12*foothills)*rise+1.57*foothills;
 // The cupboard, the eye and the four feet of the procession share plinths.
 const shelf=min(...[[6,41],[-30,44],[32,4],[36,36]].map(([X,Z])=>ease((hypot(x-X,z-Z)-7.7)/5)));
 const low=floor*shelf+.17;
 const h=base+((low>=0?low:.28*Math.tanh(low/.28))-.17-base)*far;
 return .04+(h-.04)*flatLake(x,z)
}

export function paintPlain(g,glow,grad){
 const rand=random(),R=(a,b)=>a+rand()*(b-a);
 g.fillStyle=grad(g,0,-20,0,66,[[0,'#deb158'],[.21,'#c5883e'],[.42,'#e6b869'],[.53,'#bf8141'],[.66,'#f3c379'],[.82,'#a56737'],[1,'#69411e']]);
 g.fillRect(-72,-48,144,144);
 for(const [x,z,r,h,c] of [[-38,1,29,25,'#53716bbb'],[34,14,32,14,'#ffd77e'],[12,42,37,18,'#8a392c99'],[-39,44,22,22,'#bb512a'],[-20,31,34,11,'#ffd188'],[41,39,42,9,'#553033a1']])glow(g,x,z,r,h,c);
 const dune=(x,z,w,r,a,c)=>{
  g.save();g.translate(x,z);g.rotate(a);
  g.beginPath();g.moveTo(-w,0);g.bezierCurveTo(-w*.26,-r,w*.5,-r*.4,w,0);
  g.bezierCurveTo(.54*w,-.08*r,.31*w,.26*r,-w,.09*r);g.closePath();
  g.fillStyle=c;g.fill();g.restore()
 };
 for(let i=0;i<3200;i++){
   const x=R(-66,66),z=R(-20,63);
   dune(x,z,R(.22,12),R(.06,.68),.017*sin(z)+R(-.12,.12),i%3?'#3e252212':'#fff0bb20')
 }
 for(let i=0;i<68000;i++){
   const x=R(-61,61),z=R(-21,60),l=.04+rand()**7*2;
   g.fillStyle=i%3?'#552b231e':'#ffeba955';g.fillRect(x,z,l,.014+.044*rand());
 }
 for(let i=0;i<275;i++){
   const x=R(-55,55),z=R(-16,55),r=.085+rand()**3*.47;
   for(let j=0;j<7;j++){
     const a=x+R(-2.2,2.2),b=z+R(-1,1);
     dune(a+r*.55,b,r*.9,r*.33,.56,'#2816299c');
     dune(a,b,r*.55,r*.7,0,'#754328');
     dune(a-r*.15,b-r*.17,r*.38,r*.6,0,'#ffe5a0')
   }
 }
 // Suggest roads by two broken lines of light in the sand, avoiding dotted HUD trails.
 for(const [x0,z0,x1,z1,w] of [[-6,9,-34,12.6,1],[9,9,32,14,-1],[1,13,6,32,1],[6,32,-30,31,1],[-34,13,-30,31,1],[32,14,6,32,-1],[32,14,36,38,-1]]){
   const a=Math.atan2(z1-z0,x1-x0),d=hypot(z1-z0,x1-x0);
   g.save();g.translate(x0,z0);g.rotate(a);
   for(let k=0;k<115;k++){
     const y=R(-.85,.85),u=rand()*.84,v=u+rand()*(1-u);
     g.beginPath();
     for(let j=0;j<=30;j++){
       const t=u+(v-u)*j/30;
       g.lineTo(t*d,y+w*1.16*sin(t*PI*2)+.11*sin(t*PI*5+y))
     }
     g.strokeStyle=k%3?'#ffebaf1c':'#75332526';g.lineWidth=R(.028,.12);g.stroke()
   }
   g.restore()
 }
 // The sun hits the west side of every arch. Carry their shadow across the new route.
 for(let i=0,last;i<16;i++){
   const u=i/15,x=20-38*(1-(1-u)**1.39),z=21.4+sin(u*5.7)*1.3;
   const h=1.54+3.46*u+.79*cos(8*u)+1.62*Math.exp(-((u-.35)**2)*55);
   const p=[x+1.63*h,z+1.04*h];g.strokeStyle='#210d20ba';g.lineWidth=.31;
   g.beginPath();g.moveTo(x,z);g.lineTo(...p);
   if(last&&i!==5&&i!==11)g.quadraticCurveTo(p[0]+3.2,p[1]+2.9,...last);
   g.stroke();last=p
 }
}
export function outerCoast(scene,height,colliders,kit){
 const {mesh,group,batch,strip,mapped,contact,gold,metal}=kit;
 const rand=random(),R=(a,b)=>a+rand()*(b-a);
 const town=batch(),ink=new T.Color(0x54314a),salmon=new T.Color(0xf6aa57);
 const texture=mapped(1024,512,(g,w,h)=>{
   g.fillStyle='#fffbec';g.fillRect(0,0,w,h);
   for(let i=0;i<1220;i++){
     let x=R(-40,w),y=R(-84,h);
     const d=R(5,107),a=R(3,43);
     g.beginPath();g.moveTo(x,y);
     g.lineTo(x+a*.35,y+d*.28);g.lineTo(x+a*.66,y+.34*d);
     g.lineTo(x+a*.5,y+d*.57);g.lineTo(x+a*.81,y+.62*d);g.lineTo(x+a,y+d);
     g.lineWidth=R(.35,2.4);g.strokeStyle=i%4?'#6936318c':'#fcfffc9a';g.stroke();
     if(i%3===0){g.lineTo(x+a*.5,y+.81*d);g.lineTo(x+.23*a,y+d*.46);g.closePath();g.fillStyle='#5e385636';g.fill()}
   }
   for(let i=0;i<17000;i++){
     g.fillStyle=i%3?'#3b1a3c48':'#fffddabc';g.fillRect(R(0,w),R(0,h),R(.25,1.3),R(.7,4.2))
   }
 });
 texture.wrapS=T.RepeatWrapping;
 const stone=new T.MeshBasicMaterial({vertexColors:true,map:texture,side:T.DoubleSide});
 // Leave openings between capes. Stronger, deeper strata are interrupted
 // by discontinuous pale granite veins running towards the water.
 for(const [X,Z,r,L,H] of [[74,-14,9,12,8],[77,35,13,31,15],[-81,29,16,30,17],[34,82,31,14,9],[-46,78,22,11,13],[-75,-8,14,9,4]]){
   const N=171,M=14;
   const escarpment=new T.PlaneGeometry(1,1,N,M);
   const p=escarpment.attributes.position,uv=escarpment.attributes.uv,tint=[];
   for(let i=0;i<p.count;i++){
     const a=uv.getX(i)*2*PI,b=uv.getY(i),f=a+b*.047;
     const fault=.23*cos(3*a+.07*b)+.14*sin(7*f)+.047*sin(31*a);
     const ridge=.057*cos(62*f)+.13*sin(21*f)+.062*cos(46*f+.2)+.066*cos(8*f);
     const cap=b>.96;
     const y=cap?H*.41:-1.38+H*b*(.64+fault+.12*cos(9*a)+.038*sin(15*a)+.064*sin(53*f)+.33*ridge);
     const d=(cap?0:1-.44*pow(b,3))*(1+.08*cos(13*a+.21*b)+.12*cos(7*a)+.2*ridge);
     p.setXYZ(i,X+r*cos(a)*d,y,Z+L*sin(a)*d);
     const warm=ease(.53-.35*cos(a)-.26*sin(a)+.21*cos(a*14)+.13*sin(37*f)+ridge);
     const c=ink.clone().lerp(salmon,warm).multiplyScalar((.57+b*.68)*R(.79,1.2));
     c.lerp(new T.Color(0xffcb97),.13);
     tint.push(c.r,c.g,c.b);uv.setX(i,uv.getX(i)*5)
   }
   escarpment.setAttribute('color',new T.Float32BufferAttribute(tint,3));
   mesh(scene,escarpment,stone).name='Los cabos de la tarde'
 }
 for(const [X,Z] of [[-59,14],[18,63],[60,26]]){
   for(let i=0;i<42;i++){
     const x=X+R(-5,5),z=Z+R(-4,4);
     const y=height(x,z)-.35,h=R(.7,1.63),w=R(.64,1.18);
     town.block(x,y,z,w,h,.86,i%3?0xffefc9:0xe6bb95);
     town.block(x,y+h,z,w+.14,.12,.97,0xa4482c);
     town.block(x,y+h-.29,z-.44,.17,.23,.04,0x331633)
   }
   const y=height(X,Z);
   town.block(X,y,Z,1.1,3.8,1.12,0xffdb9c);
   town.block(X,y+3.41,Z,1.3,.14,1.34,0x9e573b);
   mesh(scene,new T.ConeGeometry(.92,1.9,4),metal,X,y+4.62,Z)
 }
 town.finish(scene,'Three villages that share a church');
 // Four compass roses. Their radial strokes echo the museum clocks.
 for(const [id,[x,z]] of Object.entries(studyPlaces)){
   const stone=batch(),y=height(x,z)+.034;
   for(let j=0;j<96;j++){
     const point=(k,r)=>{
       const a=k*2*PI/96,X=x+r*cos(a),Z=z+r*sin(a);
       return [X,height(X,Z)+.047,Z]
     };
     stone.face(point(j,.89),point(j+1,.89),point(j+1,.98),point(j,.98),0x6a371c,0xffe6a3);
     const r=j%12===0?.34:j%3===0?.67:.82;
     stone.face(point(j,.32),point(j+1,.32),[x,y+.013,z],[x,y+.013,z],0x773921,0xffbc41);
     stone.face(point(j,.89),point(j+.46,.89),point(j+.24,r),point(j+.24,r),0x402331,0xc37825)
   }
   const disk=stone.finish(scene,'Vindros · '+id);
   const rod=group(scene,x,y,z),k=z>20?-1:1;
   rod.userData.windrose=id;rod.position.x+=id==="obelisk"?.88:0;
   mesh(rod,new T.CylinderGeometry(.027,.051,1.23,9),metal,1.14,.55,.31*k);
   mesh(rod,new T.TorusGeometry(.22,.024,8,36),gold,1.14,1.34,.31*k);
   mesh(rod,new T.SphereGeometry(.084,12,10),0xde3617,1.14,1.34,.31*k);
   disk.userData.site=id
 }
}
