import * as T from 'three';
const {sin,cos,PI,pow,abs,min,max}=Math;
const TAU=2*PI;
const color=c=>new T.Color(c);

// A rose with individually cupped petals, rolled lips and a warm red
// vein through the centre. The core stays deep garnet in full sunlight.
function rose(parent,kit){
 const {batch,group}=kit,head=group(parent,0,0,0),petals=batch();
 for(let k=0;k<41;k++){
   const a=k*2.39996,u=(k/40)**.8,r=.066+.91*u;
   const point=(i,j)=>{
     const h=i/9,b=j/18*2-1;
     const w=a+b*(.24+.44*h+.27*(1-u))+.41*h;
     const furl=pow(h,5)*(.03+.134*u)*cos(b*1.65);
     const d=r*(.43+.58*h)-.16*b*b*r+furl+.026*sin(3*w+u);
     const z=.64+.29*(1-u)+.06*cos(a*3)-.61*u+.17*b-.26*b*b+.06*sin(b*6+a);
     return [d*cos(w),d*sin(w),-.24-h*z+furl]
   };
   const c=(i,j)=>{
     const v=i/9,t=j/18*2-1;
     const ruby=color(0x410a20).lerp(color(0xe0060b),max(.01,.17+.68*v+.15*sin(a)+.11*cos(a*4)-t*t*.31));
     return ruby.lerp(color(0xff9447),(.29+.27*sin(a))*v**6)
   };
   for(let i=0;i<9;i++)for(let j=0;j<18;j++)petals.face(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),c(i,j),c(i+1,j+1),c(i+1,j))
 }
 petals.finish(head,'Rosen utan stjälk');return head
}
function irisMap(g,w,h){
 let seed=73;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 g.translate(w/2,h/2);g.scale(w/2,h/2);
 const paint=g.createRadialGradient(0,0,0,0,0,1);
 for(const [u,c] of [[0,'#1c1425'],[.37,'#21152c'],[.46,'#ffb643'],[.51,'#87b6ad'],[.76,'#1c7893'],[.95,'#123b53'],[1,'#0e1223']])paint.addColorStop(u,c);
 g.fillStyle=paint;g.fillRect(-1,-1,2,2);
 for(let i=0;i<2200;i++){
   const a=r()*TAU,d=.39+r()*.29,s=r()*.22;
   g.save();g.rotate(a);
   g.beginPath();g.moveTo(d,0);g.bezierCurveTo(d+.13,.02*sin(7*a),.77,.028*cos(4*a),.97-s,.006);
   g.lineWidth=.001+r()*.007;g.strokeStyle=['#140d2177','#fba83758','#83ecee69','#12183678','#d6d3b075'][i%5];
   g.stroke();g.restore()
 }
}
export function makeIris(scene,height,colliders,kit){
 const {mesh,group,strip,metal,gold,batch,contact,mapped,glow}=kit;
 // The red sun and the tip are separated by 40 metres. They touch
 // visually only on the line from the eastern wind rose to the obelisk.
 const corona=group(scene,35.145,42.83,-40.525);
 const sun=mesh(corona,new T.SphereGeometry(3.47,54,30),0xffeda1);
 const pupil=mesh(corona,new T.SphereGeometry(3.34,48,32),0xaf200b);
 const ray=mapped(256,256,g=>glow(g,128,128,128,128,'#ff9212e6'));
 const flame=mesh(corona,new T.PlaneGeometry(32,32),new T.MeshBasicMaterial({map:ray,blending:T.AdditiveBlending,transparent:true,depthWrite:false}),0,0,.7);
 mesh(corona,new T.TorusGeometry(4.34,.04,8,90),0xffefa0);
 const root=group(scene,-30,0,44);
 // Three parts occupy distinct planes. The rims line up from the
 // point (-30,3.25,30). From the sides the drawing comes apart.
 const y=d=>3.25+(d+14)*1.45/14;
 const shell=group(root,0,y(-4),-4);
 const slivers=[-1,1].map(side=>{
   const arm=group(shell,0,0,0),stone=batch(),rim=[];
   const point=(j,k)=>{
     const t=j/72*PI,a=k/32*TAU,w=sin(t),q=(1-cos(a))/2;
     const h=.98*w+.075*sin(j*1.92)*w+.064*sin(j*.7)*w;
     return [3.16*cos(t)*(.96+.12*q),side*(h+w**.65*q*(side>0?2.94:2.55)),sin(a)*w*1.13]
   };
   const c=(j,k)=>{
     const t=j/72*PI,a=k/32*TAU;
     const l=max(0,min(1,.55+.23*side*cos(a+3.1)+.26*cos(t)+.21*sin(a-.73)+.023*sin(35*t+.2*k)+.019*sin(93*t)));
     return color(0x492442).lerp(color(0xe8a854),l**1.2).lerp(color(0xfff0c4),l**3)
   };
   for(let i=0;i<72;i++){
     if(i%3===0)rim.push(point(i,0));
     for(let j=0;j<32;j++)stone.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),c(i,j),c(i+1,j+1),c(i,j+1))
   }
   rim.push(point(72,0));stone.finish(arm,'Skalet');
   strip(arm,metal,rim,.033,82);
   return arm
 });
 const iris=group(root,0,y(0),0);
 const ring=new T.RingGeometry(.565,1.52,128);
 mesh(iris,ring,new T.MeshBasicMaterial({side:T.DoubleSide,map:mapped(768,768,irisMap)}));
 for(const [r,w] of [[1.52,.038],[.57,.026]])mesh(iris,new T.TorusGeometry(r,w,9,92),gold);
 const orb=group(root,0,y(7),7);
 mesh(orb,new T.SphereGeometry(.91,44,28),new T.MeshPhongMaterial({color:0x160f20,specular:0x876156,shininess:66}));
 mesh(orb,new T.SphereGeometry(.113,14,10),0xfffbd1,.4,.41,-.69);
 mesh(orb,new T.TorusGeometry(.96,.025,7,82),metal);
 for(const [z,r] of [[40,2.38],[44,1],[51,.7]])contact(-29,height(-29,z)+.035,z,r*2.46,r);
 const petals=rose(root,kit);petals.position.set(0,4.7,.1);
 // A vanishingly small table, seen only when the two halves part.
 const table=group(root,0,.59,-5.41);
 table.scale.setScalar(1.24);
 const wood=new T.MeshPhongMaterial({color:0x7d3522});
 const ivory=new T.MeshPhongMaterial({color:0xe9d2ac,side:T.DoubleSide});
 mesh(table,new T.CylinderGeometry(.91,.97,.072,52),wood,0,1.01,0);
 mesh(table,new T.CylinderGeometry(.049,.07,1.01,12),metal,0,.501,0);
 mesh(table,new T.CylinderGeometry(.16,.42,.14,28),wood,0,.08,0);
 for(const d of [-1,1]){
   const x=d*.41;
   mesh(table,new T.CylinderGeometry(.26,.205,.034,22),ivory,x,1.076,0);
   mesh(table,new T.CylinderGeometry(.159,.102,.2,25,1,true),ivory,x,1.183,0);
   mesh(table,new T.CylinderGeometry(.15,.16,.012,25),0x6f3114,x,1.263,0);
   mesh(table,new T.TorusGeometry(.074,.017,7,28),gold,x+d*.17,1.188,0)
 }
 const shade=batch();
 for(const x of [-32.65,-27.35]){
   const stand=group(scene,x,0,40);
   mesh(stand,new T.CylinderGeometry(.042,.09,4,8),wood,0,1.97,0);
   for(const d of [-1,1])strip(stand,wood,[[0,3.17,0],[.27*d,3.61,.14*d],[.46*d,4.51,.19*d]],.064,9);
   shade.face([x-.05,.042,40],[x+.05,.042,40],[x+5.25,.04,43.35],[x+5.1,.04,43.35],0x33172a)
 }
 shade.finish(scene,'Tunna skuggor');
 colliders.push({x:-30,z:40,w:6.11,d:1.55});
 let opened=0;
 function tick(t,q,cam,dt){
   const goal=q.awakened?1:0;
   opened=q.still?goal:opened+Math.sign(goal-opened)*min(abs(goal-opened),dt*.68);
   const v=opened*opened*(3-2*opened);
   slivers[0].position.y=-v*1.55;slivers[1].position.y=v*2.46;
   petals.scale.setScalar(v*2.09);petals.rotation.z=sin(t*.19)*.1;
   petals.visible=table.visible=v>.01;
   table.position.y=-1.24+2.01*v;
   iris.visible=q.pond&&!q.awakened;
   orb.visible=q.tall&&!q.awakened;
   shell.rotation.y=q.palace?0:.39;
   const a=(q.noon??0)-1;
   corona.position.x=35.145+a*9.15;
   corona.position.y=42.83-abs(a)*2.21;
   pupil.visible=!!q.tall;sun.visible=!q.tall;
   if(cam)flame.lookAt(cam.position)
 }
 return {root,tick}
}
