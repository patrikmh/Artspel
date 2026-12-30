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
     const value=.054+.74*v+.16*sin(a)+.13*cos(a*4)-t*t*.32+.19*cos(2*t+3*a);
     const ruby=color(0x33081e).lerp(color(0xc30919),max(.008,value*value));
     return ruby.lerp(color(0xff9556),(.27+.22*sin(a)+.19*cos(3*a+t))*v**7)
   };
   for(let i=0;i<9;i++)for(let j=0;j<18;j++)petals.face(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),c(i,j),c(i+1,j+1),c(i+1,j))
 }
 petals.finish(head,'The rose without a stem');return head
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
 const bezel=group(corona,0,0,0);
 mesh(bezel,new T.TorusGeometry(4.34,.057,8,90),0xffefa0);
 const chain=batch();
 for(let i=0;i<60;i++){
   const point=(j,r)=>[r*cos(j*TAU/60),r*sin(j*TAU/60),0];
   const r=i%5?4.71:5.48;
   chain.face(point(i-.35,4.41),point(i+.35,4.41),point(i,r),point(i,r),0xffeca1,0xe68c24)
 }
 chain.finish(bezel,'Les heures du soleil');
 const pin=group(bezel,0,0,.2);
 mesh(pin,new T.TorusGeometry(5.43,.107,7,92),0x6a291c);
 for(let i=0;i<4;i++){
   const [x,y]=[5.46*cos(PI*i/2),5.46*sin(PI*i/2)];
   mesh(pin,new T.SphereGeometry(.55,10,8),gold,x,y)
 }
 // Do not raycast the glow or the long rays outside the clock.
 const dialHit=mesh(corona,new T.SphereGeometry(5.71,18,14),0xffffff);
 dialHit.visible=false;dialHit.name='Solens grepp';

 const root=group(scene,-30,0,44);
 // Three parts occupy distinct planes. The rims line up from the
 // point (-30,3.25,30). From the sides the drawing comes apart.
 const y=d=>3.25+(d+14)*1.45/14;
 const shell=group(root,0,y(-4),-4);
 const calcium=mapped(768,512,(g,w,h)=>{
   let seed=547;
   const rand=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296);
   g.fillStyle='#fffbf6';g.fillRect(0,0,w,h);
   for(let i=0;i<8000;i++){
     g.fillStyle=i%2?'#59211d24':'#54271913';
     g.fillRect(rand()*w,rand()*h,rand()*2.2,rand()*2.7);
   }
   for(let i=0;i<135;i++){
     const x=rand()*w,y=rand()*h,u=rand();
     g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+31,y-13*u,x+82*u,y+5);
     g.strokeStyle=i%3?'#5e28110b':'#63245010';g.lineWidth=.25+rand()*2;g.stroke()
   }
 });
 const slivers=[-1,1].map(side=>{
   const arm=group(shell,0,0,0),stone=batch(),rim=[];
   const point=(j,k)=>{
     const t=j/72*PI,a=k/32*TAU,w=sin(t),q=(1-cos(a))/2;
     const chip=.13*sin(j*1.92)+.062*sin(j*.7)+.031*sin(j*2.7);
     const h=w*(1.025+.16*w+chip*(1-q)**5);
     return [3.16*cos(t)*(.96+.12*q),side*(h+w**.65*q*(side>0?2.81:2.31)),sin(a)*w*1.34]
   };
   const c=(j,k)=>{
     const t=j/72*PI,a=k/32*TAU;
     const l=max(0,min(1,.43-.31*side*cos(a)+.41*cos(t)+.25*sin(a-1.42)+.056*sin(3*a+t)+.008*sin(35*t+.2*k)));
     const flank=abs(cos(t))**7;
     return color(0x321732).lerp(color(0xc4763c),l**1.58).lerp(color(0xfff2d3),l**2.21).lerp(color(0xfaa140),flank*.35)
   };
   for(let i=0;i<72;i++){
     if(i%3===0)rim.push(point(i,0));
     for(let j=0;j<32;j++)stone.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),c(i,j),c(i+1,j+1),c(i,j+1))
   }
   rim.push(point(72,0));
   const egg=stone.finish(arm,'The shell'),uv=[];
   for(let i=0;i<72;i++)for(let j=0;j<32;j++)
     uv.push(i/72,j/32,(i+1)/72,j/32,(i+1)/72,(j+1)/32,i/72,(j+1)/32);
   egg.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   egg.material.map=calcium;
   const calligraphy=batch();
   const trace=(p,q,r,s,c)=>{
     const [a,b,z]=p,[x,y,t]=q;
     const m=Math.hypot(x-a,y-b)||1,u=(y-b)/m,v=(a-x)/m;
     calligraphy.face([a-u*r,b-v*r,z-.029],[a+u*r,b+v*r,z-.029],[x+u*s,y+v*s,t-.029],[x-u*s,y-v*s,t-.029],c)
   };
   // A hairline fracture with a filament of leaf gold on its lit side.
   for(const base of side>0?[16,44,58]:[11,29,53,64]){
     let j=base,k=32;
     for(let i=0;i<10;i++){
       const p=point(j,k);
       j+=1.17*sin(i*1.83+base*2)+.18*(base<40?1:-1);
       k-=(.33+.14*(i%3))*(.84+.52*cos(base)+.32*sin(base));
       const e=point(j,k),s=.017-.0015*i;
       trace(p,e,s,s*.8,0x431d25);
       trace([p[0]-.022,p[1],p[2]], [e[0]-.022,e[1],e[2]],s*.5,s*.4,0xffc15b);
       if(i===4)trace(p,point(j+1.81,k-.44),.012,.003,0x431d25)
     }
   }
   for(let i=0;i<72;i++)trace(point(i,32),point(i+1,32),.041,.039,0x321222);
   if(side>0)for(let i=4;i<70;i+=2){
     const [x,y,z]=point(i,32),l=.19+.26*(1-sin(i*PI/72))+.17*cos(8.76*i)**2;
     const lash=t=>[x+l*(.05+x*.31)*t,y+l*t*t,z-.94*l*t];
     for(let j=0;j<6;j++)trace(lash(j/6),lash((j+1)/6),.028-j*.004,.024-j*.004,0x230f18)
   }
   calligraphy.finish(arm,'Pestañas de tinta');
   strip(arm,gold,rim,.022,90);
   return arm
 });
 const iris=group(root,0,y(0),0);
 const ring=new T.RingGeometry(.565,1.52,128);
 mesh(iris,ring,new T.MeshBasicMaterial({side:T.DoubleSide,map:mapped(768,768,irisMap)}));
 for(const [r,w] of [[1.52,.038],[.57,.026]])mesh(iris,new T.TorusGeometry(r,w,9,92),gold);
 const halo=group(iris,0,0,-.04),crown=batch();
 for(let i=0;i<72;i++){
   const p=(j,r)=>[r*cos(TAU*j/72),r*sin(TAU*j/72),0],a=i%6?1.67:1.88;
   crown.face(p(i-.43,1.52),p(i+.43,1.52),p(i,a),p(i,a),0xffefb8,0xe9a339)
 }
 crown.finish(halo,'The ring closes');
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
 // The table grows all the way down to a single foot on the sand.
 mesh(table,new T.CylinderGeometry(.061,.041,.65,10),wood,0,-.3,0);
 mesh(table,new T.CylinderGeometry(.144,.29,.097,32),gold,0,-.592,0);
 const shade=batch();
 for(const x of [-32.65,-27.35]){
   const stand=group(scene,x,0,40);
   mesh(stand,new T.CylinderGeometry(.042,.09,4,8),wood,0,1.97,0);
   for(const d of [-1,1])strip(stand,wood,[[0,3.17,0],[.27*d,3.61,.14*d],[.46*d,4.51,.19*d]],.064,9);
   shade.face([x-.05,.042,40],[x+.05,.042,40],[x+5.25,.04,43.35],[x+5.1,.04,43.35],0x33172a)
 }
 shade.finish(scene,'Thin shadows');
 colliders.push({x:-30,z:40,w:6.11,d:1.55});
 let opened=0,meridian;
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
   const target=(q.noon??0)-1;
   meridian=q.still||q.frozen||meridian===undefined?target:meridian+(target-meridian)*(1-Math.exp(-dt*8.15));
   const a=meridian;
   halo.visible=q.study==='iris'&&q.focus>0;
   halo.scale.setScalar(1+1.29*(1-(q.focus||0)));
   halo.rotation.z=(q.focus||0)*PI*.62;
   pin.visible=!!q.fixed;
   if(cam)bezel.lookAt(cam.position);
   if(!q.fixed)bezel.rotateZ(t*.22);
   corona.position.x=35.145+a*9.15;
   corona.position.y=42.83-abs(a)*2.21;
   pupil.visible=!!q.tall;sun.visible=!q.tall;
   if(cam)flame.lookAt(cam.position)
 }
 return {root,tick,dialHit}
}
