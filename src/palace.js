import * as T from 'three';
import {canSlide} from './mirages.js';

// The archivist has three recollections. A cabinet from one side, a
// sleeper from the other, a narrow limestone island from a distance.
export function makePalace(scene,height,colliders,kit){
 const {mesh,group,strip,mapped,batch,contact,glow,grad,gold,metal}=kit;
 const {PI,cos,sin,abs,min,max,exp}=Math,tau=2*PI;
 const X=6,Z=41,Y=height(X,Z);
 const root=group(scene,X,Y,Z);
 root.name='Minnets skåp';
 colliders.push({x:X+.2,z:Z,w:7.45,d:5.86});
 const floor=(x,z)=>height(x+X,z+Z)-Y;
 let seed=18789;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const lerp=(a,b,t)=>a+(b-a)*t,sat=t=>min(1,max(0,t)),g=(a,b)=>exp(-a*a-b*b);
 const C=c=>new T.Color(c);
 // Elevation, face, back, breadth. Tight contours around the nostril
 // and mouth keep the profile legible even when the player walks past.
 const profile=[
  [-1,-4.5,4.2,3.55],[.13,-3.44,3.81,3.12],[.41,-2.61,3.52,2.77],
  [1.01,-1.62,3.24,2.18],[1.84,-1.13,3.12,2.08],[2.98,-1.05,3.18,2.09],
  [3.71,-1.37,3.29,2.27],[4.16,-2.08,3.48,2.39],[4.32,-3,3.61,2.43],
  [4.58,-3.39,3.76,2.56],[4.93,-3.57,3.93,2.62],[5.23,-3.51,4.02,2.67],
  [5.59,-3.24,4.11,2.7],[5.81,-3.37,4.17,2.72],[6.02,-3.67,4.21,2.74],
  [6.18,-3.74,4.24,2.74],[6.29,-3.49,4.27,2.75],[6.4,-3.89,4.29,2.76],
  [6.52,-3.82,4.31,2.76],[6.71,-3.59,4.32,2.77],[7.08,-3.53,4.34,2.78],
  [7.23,-3.81,4.36,2.79],[7.44,-4.72,4.37,2.79],[7.66,-4.86,4.37,2.81],
  [7.93,-4.71,4.38,2.83],[8.65,-4,4.36,2.84],[9.21,-3.64,4.29,2.84],
  [9.42,-3.62,4.26,2.81],[9.65,-3.87,4.22,2.79],[9.86,-3.9,4.17,2.76],
  [10.26,-3.74,4.08,2.7],[11.03,-3.49,3.84,2.58],[11.74,-3.12,3.51,2.32],
  [12.42,-2.59,2.93,1.97],[12.9,-1.87,2.27,1.55],[13.2,-1.1,1.48,1.14],
  [13.35,-.61,1.04,.74],[13.43,-.23,.7,.41],[13.47,.11,.29,.08],[13.48,.2,.2,0]
 ];
 function section(i,k){
   const t=i%1,a=i|0;
   const val=j=>profile[max(0,min(profile.length-1,a+j))][k];
   const p=val(-1),q=val(0),b=val(1),c=val(2);
   return q+.5*t*(b-p+t*(2*p-5*q+4*b-c+t*(3*(q-b)+c-p)));
 }
 function point(i,a){
   const y=section(i,0),left=section(i,1),right=section(i,2),radius=section(i,3);
   const v=(1-cos(a))/2,m=abs(sin(a)),w=sat(radius*2);
   const hollow=sat((y-5.01)*1.6)*sat((10.18-y)*1.9);
   const lip=g((y-6.27-.18*v)/.19,v*8);
   const rough=(.032*sin(a*13+.8*y)+.043*cos(a*8+y*.22)+.015*sin(25*a-y*.47)+.023*sin(y*5+a*9))*
     (.08+.7*sat(v*2)+sat((4-y)*.51)+sat((y-10)*.34))*w;
   const contour=lerp(left,-3.23-.13*(y-5.3),hollow*(1-exp(-m*m*15)));
   const x=lerp(contour,right,v)+rough;
   const orbit=g((x+2.36)/1.04,(y-9.16)/.51);
   const cheek=g((x+2.08)/1.5,(y-8.28)/.56);
   const brow=g((x+2.59)/1.44,(y-9.75)/.36);
   const z=radius+rough-orbit*.42+cheek*.23+brow*.23-lip*.15;
   return [x,y,z*sin(a)]
 }
 // Fine lines of calcite follow the folds of the surface.
 const patina=mapped(1024,768,(c,w,h)=>{
   c.fillStyle='#fffbef';c.fillRect(0,0,w,h);
   for(let j=0;j<320;j++){
     const x=r()*w,y=r()*h,dy=r()*130,l=r()*68,b=r()*32;
     c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+b,y+dy*.2,x+l*.4-b,y+dy*.6,x+l,y+dy);
     c.strokeStyle=j%2?'#96523014':'#4733320d';c.lineWidth=.2+r()*13;c.stroke()
   }
   for(let i=0;i<101;i++){
     let x=r()*w,y=r()*h;
     c.beginPath();c.moveTo(x,y);
     for(let j=0;j<15;j++){x+=r()*9-4;y+=.2+r()*5;c.lineTo(x,y)}
     c.strokeStyle='#76432650';c.lineWidth=.15+r()*.74;c.stroke();
   }
   for(let i=0;i<17000;i++){
     c.fillStyle=i%4?'#a16a3835':'#3e2f3330';c.fillRect(w*r(),h*r(),r()*1.7,r()*1.5)
   }
 });
 const steps=2,rows=(profile.length-1)*steps,segments=80;
 const stone=new T.PlaneGeometry(1,1,segments,rows),p=stone.attributes.position;
 const colors=[],v=new T.Vector3(),a1=new T.Vector3(),a2=new T.Vector3();
 const dark=C(0x36243b),honey=C(0xd48749),chalk=C(0xffe6a1);
 for(let j=0;j<=rows;j++)for(let k=0;k<=segments;k++){
   const i=j/steps,a=tau*k/segments,n=j*(segments+1)+k;
   const [x,y,z]=point(i,a);
   p.setXYZ(n,x,y,z);stone.attributes.uv.setXY(n,k/segments,(y+1)/14.5);
   a1.fromArray(point(i,a+.008)).sub(v.fromArray(point(i,a-.008)));
   a2.fromArray(point(min(i+.05,rows/steps),a)).sub(v.fromArray(point(max(i-.05,0),a)));
   const normal=a1.cross(a2).normalize(),light=-.74*normal.x+.49*normal.y-.45*normal.z;
   const shade=sat(.32+.64*light+.044*sin(a*6+y*.51)+.029*cos(a*33-y*.6)+.012*sin(y*17+a*29));
   const col=shade<.54?dark.clone().lerp(honey,shade/.54):honey.clone().lerp(chalk,(shade-.54)/.46);
   const lip=g((y-6.36)/.39,max(0,x+3.19)/.47);
   const crease=g((y-6.29)/.105,max(0,x+3.08)/.41);
   const shadow=g((y-7.4)/.15,(x+3.64)/.44)+g((y-9.16)/.5,(x+2.71)/1);
   const under=g((y-3.89)/.7,(x+1.6)/1.08);
   col.lerp(C(0x982e17),.84*lip).lerp(dark,sat(crease+.61*shadow+.86*under));
   const aperture=z<0?max(...[2.6,5.3,8].map(t=>g((x-.9)/2.12,(y-t+.39)/.86))):0;
   if(z>0)col.lerp(C(0x986039),.35*g((x-.57)/1.68,(y-7)/2.62));
   col.multiplyScalar((.54+.46*sat(y*.27))*(1-.76*aperture));
   colors.push(col.r,col.g,col.b)
 }
 stone.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const head=mesh(root,stone,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map:patina}));
 head.name='Den sovande förvaltaren';
 const lashes=batch();
 // The lids and brows sit against the stone on both sides of the head.
 for(const side of [-1,1]){
   const arc=(u,e=0)=>{
     const [x,y,z]=point(26.4-.97*sin(PI*u)+.2*u+e,side*(.42+.75*u));
     return [x-.05,y,z+side*.096]
   };
   const lid=Array.from({length:24},(_,j)=>arc(j/23));
   strip(root,0x401727,lid,.066,31);
   strip(root,0xffd988,lid.map(([x,y,z])=>[x-.02,y+.087,z+side*.018]),.031);
   strip(root,0x6a2f28,lid.map((_,j)=>arc(j/23,1.61+2*sin(j*PI/23))),.035);
   for(let j=4;j<=23;j+=2){
     const [x,y,z]=lid[j],l=.23+.37*j/23;
     const edge=(u,s)=>[x+l*(.44*u+.28*u*u)+.033*s*(1-u),y-l*(.86*u-.13*u*u)+.026*s*(1-u),z+side*l*u];
     for(let k=0;k<4;k++){
       const a=k/4,b=(k+1)/4;
       lashes.face(edge(a,-1),edge(a,1),edge(b,1),edge(b,-1),0x321727)
     }
   }
   const lips=Array.from({length:13},(_,j)=>{
     const [x,y,z]=point(16+.69*sin(PI*j/12)+.24*j/12,side*.043*j);
     return [x-.049,y,z+side*.041]
   });
   strip(root,0x521925,lips,.022,16);
   const nose=mesh(root,new T.SphereGeometry(1,18,8),0x6a2921,-3.94,7.36,.41*side);
   nose.scale.set(.225,.075,.132);nose.rotation.z=-.29
 }
 lashes.finish(root,'Ögonfransar');
 // Burr walnut, brass inlay and three different celestial seals.
 const seal=(index)=>mapped(768,288,(c,w,h)=>{
   c.fillStyle=grad(c,0,0,0,h,[[0,'#2c121c'],[.11,'#88502a'],[.26,'#92421d'],[.68,'#491810'],[1,'#2f1420']]);c.fillRect(0,0,w,h);
   for(let i=0;i<580;i++){
     const y=r()*h,l=r()*w,dy=5-r()*10;
     c.strokeStyle=i%3?'#1f0e162a':'#fed79440';c.lineWidth=.25+r()*1.7;
     c.beginPath();c.moveTo(l-270,y);
     c.bezierCurveTo(l-112,y+dy,l+21,y-dy,l+406,y+dy);c.stroke()
   }
   const brass=grad(c,0,0,0,h,[[0,'#ffecb4'],[.15,'#c38b37'],[.46,'#fff0aa'],[.66,'#cc8c40'],[.88,'#f3c779'],[1,'#6e380f']]);
   c.strokeStyle=brass;
   for(const [d,b] of [[6,6],[14,2],[36,1.8],[45,3]]){
     c.lineWidth=b;c.strokeRect(d,d,w-2*d,h-2*d)
   }
   for(let x=28;x<w-23;x+=14)for(const y of [26,h-26]){
     c.save();c.translate(x,y);c.rotate(PI/4);c.fillStyle=brass;c.fillRect(-3,-3,6,6);c.restore()
   }
   c.translate(w*.5,h*.5);
   for(const s of [-1,1])for(const t of [-1,1]){
     c.save();c.scale(s,t);c.lineWidth=2;
     c.beginPath();c.moveTo(98,0);c.bezierCurveTo(133,52,216,-24,243,40);
     c.bezierCurveTo(259,74,196,85,211,51);c.bezierCurveTo(222,28,241,61,225,60);c.stroke();
     c.beginPath();c.moveTo(130,58);c.bezierCurveTo(179,86,285,68,310,4);c.lineTo(310,73);c.lineTo(267,73);c.stroke();
     c.beginPath();c.moveTo(136,58);c.quadraticCurveTo(106,54,112,25);c.quadraticCurveTo(142,33,136,58);c.fillStyle=brass;c.fill();
     c.restore()
   }
   const disk=rad=>{c.beginPath();c.arc(0,0,rad,0,tau)};
   c.strokeStyle=brass;
   for(const [d,b] of [[109,2],[102,7],[92,2]]){
     disk(d);c.fillStyle='#192137';c.fill();c.lineWidth=b;c.stroke()
   }
   c.fillStyle=brass;
   if(!index){
     disk(42);c.fill();disk(49);c.stroke();
     for(let i=0;i<24;i++){
       c.rotate(PI/12);c.beginPath();c.moveTo(-5,54);c.lineTo(0,i%2?70:85);c.lineTo(5,54);c.fill()
     }
   }else if(index===1){
     c.beginPath();c.moveTo(33,-64);c.bezierCurveTo(-92,-48,-37,83,56,38);
     c.bezierCurveTo(-29,138,-133,-57,33,-64);c.fill()
   }else{
     c.beginPath();
     for(let j=0;j<10;j++){const a=j*tau/10,l=j%2?33:81;c.lineTo(sin(a)*l,-cos(a)*l)}
     c.closePath();c.fill();
   }
   for(let i=0;i<4400;i++){c.fillStyle=i%2?'#fff5b409':'#26192417';c.fillRect(r()*w-w*.5,r()*h-h*.5,1.3,1)}
 });
 const drawers=[],pearls=[],pins=[],joints=batch(),positions=[2.6,5.3,8];
 const lit=new T.MeshBasicMaterial({color:0xfff8cf});
 const pearlMap=mapped(128,128,c=>glow(c,64,64,64,64,'#ffd978e9'));
 const corona=new T.MeshBasicMaterial({map:pearlMap,blending:T.AdditiveBlending,side:T.DoubleSide,transparent:true,depthWrite:false});
 for(const [j,y] of positions.entries()){
   const drawer=group(root,.9,y,-2.8);
   drawers.push(drawer);
   drawer.name=['Solens låda','Månens låda','Stjärnans låda'][j];
   const chest=batch();
   const panel=mesh(drawer,new T.PlaneGeometry(3.21,1.204),new T.MeshBasicMaterial({map:seal(j)}),0,0,-.139);
   panel.rotation.y=PI;
   joints.block(.9,y-.75,-2.14,3.54,1.47,1.45,0x552015);
   for(const d of [-1,1]){
     chest.block(d*1.572,-.55,1.03,.099,1.04,1.99,0xb5682e);
     chest.block(d*1.572,.486,1.03,.127,.039,2,0xedc07c);
     for(const yy of [-.29,.34])chest.block(d*1.572,yy,1.04,.135,.023,2,0xe9a551);
     for(const zz of [.12,1.82])chest.block(d*1.572,-.45,zz,.143,.92,.058,0x6a2a19);
     for(let k=0;k<8;k++)chest.block(d*1.572,-.004,.289+k*.195,.136,.045,.045,0xffcb65);
     chest.block(0,d*.614-.026,-.036,3.31,.062,.197,0xecae4b);
     joints.block(.9+1.732*d,y-.706,-2.314,.12,1.37,1.196,0xa65a28);
     joints.block(.9,y+d*.708-.055,-2.3,3.66,.124,1.123,0xd78b3f);
     for(const t of [-1,1])chest.block(d*1.611,t*.483-.129,-.14,.085,.255,.035,0xf5c071);
     const rosette=mesh(drawer,new T.SphereGeometry(.094,12,8),gold,d*1.19,0,-.152);
     rosette.scale.z=.69;
     if(d<0){
       const glint=mesh(drawer,new T.PlaneGeometry(.72,.72),corona,-1.19,0,-.268);
       glint.name='Den fria sprinten';
       glint.raycast=()=>{};
       pins.push({rosette,glint})
     }
     mesh(drawer,new T.TorusGeometry(.124,.026,7,24),metal,d*1.19,-.12,-.22)
   }
   chest.block(0,-.571,.99,3.19,.137,2.13,0x551b22);
   chest.block(0,-.55,-.024,3.26,1.13,.221,0x924226);
   chest.finish(drawer,'Valnöt och mässing');
   const pearl=group(drawer,0,.4,.72);
   const orb=mesh(pearl,new T.SphereGeometry(.293,16,12),new T.MeshPhongMaterial({
     color:[0xffcb74,0x9fcee1,0xffbd83][j],specular:0xffffff,emissive:0x704219,shininess:54
   }));
   if(j===2)orb.scale.y=1.28;
   const glowMesh=mesh(pearl,new T.PlaneGeometry(2.26,2.26),corona,0,0,-.018);
   glowMesh.raycast=()=>{};
   pearls.push(pearl)
 }
 joints.finish(root,'Kornischerna');
 // On the shaded side, an entire coast fits through a single balcony.
 // The vanishing point belongs to the tiny room, not to the outer sky.
 const balcony=batch(),ax=.57,ay=7,az=2.85;
 const inlet=mapped(448,704,(c,w,h)=>{
   c.fillStyle=grad(c,0,0,0,h,[[0,'#0e3054'],[.27,'#397e92'],[.48,'#fed683'],[.56,'#ffa559'],[.561,'#8e6661'],[.66,'#4d615d'],[1,'#192340']]);
   c.fillRect(0,0,w,h);
   glow(c,160,343,236,202,'#ffeeb1');
   c.fillStyle='#fffdcd';c.beginPath();c.arc(160,343,38,0,tau);c.fill();
   for(let j=0;j<320;j++){
     const x=r()*w,y=396+r()*130;
     c.fillStyle=abs(x-160)<13+(y-396)*r()*.6?'#ffde81b8':'#ffc77d50';c.fillRect(x,y,r()*19+3,.7+r()*2)
   }
   for(let j=0;j<4;j++){
     const high=390+j*12;
     c.fillStyle=['#a45e40','#6d3942','#442537','#1d1b32'][j];
     c.beginPath();c.moveTo(w,high+9);
     for(let i=0;i<97;i++){
       const u=i/96;
       c.lineTo(224+36*j+240*u,high-u*(80-j*13)-sin(7*u)*11+sin(28*u)*9-r()*10)
     }
     c.closePath();c.fill()
   }
   c.fillStyle=grad(c,0,520,0,h,[[0,'#ae6530'],[1,'#46213b']]);c.fillRect(0,520,w,201);
   c.fillStyle='#261c2e';
   for(let i=0;i<7;i++){
     const x=-21+i*21,y=112+i*46;
     c.fillRect(x,y,13,545-y);
     c.fillRect(x-9,y,31,9)
   }
   c.beginPath();c.moveTo(187,485);c.lineTo(159,555);c.lineTo(204,553);c.fill();
   c.beginPath();c.arc(187,482,8,0,tau);c.fill();
   c.beginPath();c.moveTo(169,553);c.lineTo(202,549);c.lineTo(325,582);c.fill();
   for(let j=0;j<4;j++){
     const x=r()*128+170,y=185+r()*103;
     c.beginPath();c.moveTo(x-15,y);c.quadraticCurveTo(x,y-5,x,y+7);
     c.quadraticCurveTo(x+7,y-3,x+15,y-4);c.strokeStyle='#533746';c.lineWidth=1.6;c.stroke()
   }
 });
 const door=new T.Shape();
 door.moveTo(-1,-1.62);door.lineTo(1,-1.62);door.lineTo(1,.62);
 door.absarc(0,.62,1,0,PI,false);door.closePath();
 const portal=new T.ShapeGeometry(door,32),u=portal.attributes;
 for(let j=0;j<u.position.count;j++)u.uv.setXY(j,.5+.5*u.position.getX(j),.5+u.position.getY(j)/3.24);
 mesh(root,portal,new T.MeshBasicMaterial({map:inlet}),ax,ay,az+.038);
 for(let i=0;i<34;i++){
   const pt=(j,w,z)=>[ax+cos(PI*j/34)*w,ay+.62+sin(PI*j/34)*w,az+z];
   const tint=i===16||i===17?0xffde8a:i%3===0?0xc47830:0xa25627;
   for(const [w,W,h] of [[.98,1.04,.159],[1.04,1.21,.097],[1.21,1.26,.162]]){
     balcony.face(pt(i,w,h),pt(i+1,w,h),pt(i+1,W,h),pt(i,W,h),w===1.04?tint:0xe59746,0xffdb96);
     balcony.face(pt(i,W,h),pt(i+1,W,h),pt(i+1,W,-.54),pt(i,W,-.54),0x6a3434);
     balcony.face(pt(i,w,h),pt(i+1,w,h),pt(i+1,w,-.54),pt(i,w,-.54),0x442236);
   }
 }
 for(const d of [-1,1]){
   const x=ax+d*1.11;
   balcony.block(x,ay-1.62,az-.22,.24,2.24,.68,0x8c4332);
   balcony.block(x,ay-1.62,az+.105,.086,2.24,.084,0xd78f4e);
   for(const y of [ay-1.59,ay+.58])balcony.block(x,y,az-.198,.365,.127,.79,0xd58034);
   balcony.block(ax+d*1.29,ay-1.84,az+.27,.227,.28,1.18,0x8e482f)
 }
 for(const [y,w,d,c] of [[5.09,2.68,.17,0x793329],[5.23,3.13,.14,0xd68b36],[5.37,3.02,.04,0xffdb7a],[6,3,.064,0xc86e2d]]){
   balcony.block(ax,y,az+(y===6?.95:.33),w,d,y===6?.136:1.41,c)
 }
 for(let i=-6;i<=6;i++){
   const x=ax+.231*i;
   balcony.block(x,5.41,az+.96,.052,.59,.056,0xe29d49);
   balcony.block(x,5.58,az+.96,.091,.143,.092,0x80403b);
   balcony.block(x,5.9,az+.96,.081,.085,.081,0x552533)
 }
 balcony.finish(root,'Det öppna rummet');
 const swing=group(root,ax,5.11,az+.77);
 mesh(swing,new T.CylinderGeometry(.026,.026,2.41,7),metal,0,-1.2,0);
 mesh(swing,new T.TorusGeometry(.68,.057,7,40),metal,0,-3.04,0);
 const weight=mesh(swing,new T.SphereGeometry(.397,20,16),gold,0,-3.03,0);
 weight.scale.y=1.32;
 // Forked props and long slivers of shade. The lowest fork has split.
 const rods=batch(),shadows=batch();
 function shaft(a,b,l,h,color){
   const f=new T.Vector3(...a),d=new T.Vector3(...b).sub(f).normalize();
   const u=new T.Vector3(0,0,1).cross(d).normalize(),v=d.clone().cross(u);
   const pt=(p,r,j)=>p.map((x,k)=>x+r*(cos(j*PI/6)*u.getComponent(k)+sin(j*PI/6)*v.getComponent(k)));
   for(let j=0;j<12;j++){
     const c=C(color).multiplyScalar(.53+.45*cos((j-1)*PI/6));
     rods.face(pt(a,l,j),pt(a,l,j+1),pt(b,h,j+1),pt(b,h,j),c,c.clone().multiplyScalar(1.37))
   }
 }
 function shadow(x,z,dx,dz,w,w2,color){
   const l=Math.hypot(dx,dz),n=Math.ceil(l/.65);
   function at(i,s){
     const u=i/n,k=lerp(w,w2,u)*s/l,X=x+dx*u-dz*k,Z=z+dz*u+dx*k;
     return [X,floor(X,Z)+.048,Z]
   }
   for(let i=0;i<n;i++)shadows.face(at(i,-1),at(i,1),at(i+1,1),at(i+1,-1),color)
 }
 const projected=(j,s)=>{
   const i=j/2,y=section(i,0),lo=section(i,1),hi=section(i,2),radius=section(i,3);
   const cross=-.258*(lo+hi)+s*Math.hypot((hi-lo)*.268,radius*.842);
   const x=y*1.63-.538*cross,z=y*1.04+.843*cross;
   return [x,floor(x,z)+.041,z]
 };
 for(let i=2;i<(profile.length-1)*2;i++)for(let j=-5;j<5;j++){
   const a=j/5,b=(j+1)/5;
   shadows.face(projected(i,a),projected(i,b),projected(i+1,b),projected(i+1,a),0x291832)
 }
 for(const [x,z,h,top,z2] of [[-5.73,-.84,4.52,-3.22,.05],[6.68,-2.36,9.52,4,-.13],[-5.65,1.7,7.44,-4.41,.4],[2.7,-4.44,1.91,2.09,-2.61]]){
   const joint=[lerp(x,top,.81),h*.81,lerp(z,z2,.81)],y=floor(x,z);
   shaft([x,y-.16,z],joint,.124,.069,0x8c4c28);
   shaft([x,y-.065,z],[lerp(x,top,.058),h*.058+y,lerp(z,z2,.058)],.151,.134,0xcc8238);
   for(const s of [-1,1]){
     const tip=[top+s*.29,h+s*.19,z2+s*.28];
     shaft(joint,tip,.091,.046,0xac6031);
     shaft(tip,[tip[0],tip[1]+.077,tip[2]],.084,.093,0xe9b052)
   }
   shadow(x,z,top-x+h*1.63,z2-z+h*1.04,.127,.042,0x241527);
   contact(X+x,Y+y+.045,Z+z,.89,.54);
   colliders.push({x:X+x,z:Z+z,w:.23,d:.23})
 }
 shadows.finish(root,'Skuggan av ett minne').raycast=()=>{};
 rods.finish(root,'Kryckor av olivträ');
 // The pearl breaks free of a fractured egg at the crown.
 const crown=group(root,.21,13.3,.12);
 crown.name='Det fjärde minnet';
 const shell=batch();
 function edge(i,j,s){
   const a=tau*i/64,q=lerp((PI/2+.18*sin(16*a)+.08*cos(28*a)),s*PI/2+PI/2,j/8);
   const h=-cos(q),r=sin(q)*(1-.16*h);
   return [cos(a)*r,h*1.34+s*.69,sin(a)*r]
 }
 for(const s of [-1,1])for(let i=0;i<64;i++)for(let j=0;j<8;j++){
   const l=.47+.43*cos(tau*i/64+2.32)+.1*sin(tau*i/64*5);
   const c=C(0x782c17).lerp(C(0xffdb82),sat(l+j*.014));
   shell.face(edge(i,j,s),edge(i+1,j,s),edge(i+1,j+1,s),edge(i,j+1,s),j===0?0xfff6bb:c,c)
 }
 shell.finish(crown,'Två skal');
 mesh(crown,new T.SphereGeometry(.344,18,12),0xfff7ce);
 const gleam=mesh(crown,new T.PlaneGeometry(6.6,6.6),corona);
 gleam.raycast=()=>{};
 mesh(crown,new T.TorusGeometry(2.28,.018,5,72),gold);
 const progress=[0,0,0];
 let last,life=0,lift=0;
 function tick(time,state){
   const snap=state.still||last===undefined;
   const step=snap?1:min(.15,abs(time-last));
   if(!snap&&!state.frozen)life+=step;
   const approach=(x,q,speed)=>x+Math.sign(q-x)*min(abs(q-x),speed*step);
   last=time;
   swing.rotation.z=.27*sin(life*.89);
   for(let j=0;j<3;j++){
     const {rosette,glint}=pins[j];
     glint.visible=!state.palace&&canSlide(state.drawers??0,j);
     rosette.material=glint.visible?lit:metal;
     progress[j]=approach(progress[j],+!!(state.drawers&(1<<j)),1.92);
     const k=progress[j],open=k*k*(3-2*k);
     drawers[j].position.z=-2.8-1.9*open;
     pearls[j].visible=k>.04;
     pearls[j].scale.setScalar(open);
     pearls[j].position.y=.17+open*(1.01+.063*sin(life*1.45+j))
   }
   lift=approach(lift,+!!state.palace,1.02);
   crown.visible=lift>.002;
   crown.position.y=13.42+lift*(2.61+.114*sin(life));
   crown.scale.setScalar(lift);
   crown.rotation.y=.27*sin(.33*life)
 }
 return {root,drawers,tick}
}
