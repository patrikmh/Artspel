import {rigging} from './rigging.js';
import * as T from 'three';

// A ship caught between the chrysalis and the open sea. The two pairs
// of wings are lofted from separate contours and share one set of spars.
export function makeButterfly(scene,height,colliders,kit){
 const {mesh,group,mapped,batch,contact,grad}=kit;
 const {PI,abs,sin,cos,min,max,hypot}=Math,tau=PI*2;
 const X=38,Z=39,angle=.64,ca=cos(angle),sa=sin(angle);
 const root=group(scene,X,0,Z);
 root.rotation.y=angle;root.name='Den sista överfarten';
 const world=([x,y,z])=>[X+ca*x+sa*z,y,Z+ca*z-sa*x];
 const mix=(x,y,k)=>x+(y-x)*k,ink=c=>new T.Color(c);
 const geometry=batch(),shade=batch(),silk=[];
 let seed=512617;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function pole(a,b,w,h,c,n=8){
   const u=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
   const v=new T.Vector3(0,0,1).cross(u);
   if(v.length()<.05)v.set(1,0,0);
   v.normalize();
   const q=u.clone().cross(v);
   const p=(a,m,j)=>a.map((x,k)=>x+m*(v.getComponent(k)*cos(tau*j/n)+q.getComponent(k)*sin(tau*j/n)));
   for(let j=0;j<n;j++){
     const tint=ink(c).multiplyScalar(.56+.41*cos(tau*j/n+.7));
     geometry.face(p(a,w,j),p(a,w,j+1),p(b,h,j+1),p(b,h,j),tint,tint.clone().multiplyScalar(1.31))
   }
 }
 function shadow(a,b,s,t){
   const [x,y,z]=world(a),[U,V,W]=world(b);
   const u=x+y*1.04,v=z+y*.67,A=U+V*1.04-u,B=W+V*.67-v,L=hypot(A,B)||1;
   const node=(i,j)=>{
     const k=mix(s,t,i)*j/L,X=u+A*i-k*B,Z=v+B*i+k*A;
     return [X,height(X,Z)+.047,Z]
   };
   const rows=Math.ceil(L*2),cols=Math.ceil(max(s,t)*3);
   for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
     const a=i/rows,b=(i+1)/rows,c=2*j/cols-1,d=2*(j+1)/cols-1;
     shade.face(node(a,c),node(b,c),node(b,d),node(a,d),0x24172d)
   }
 }
 // Copper sheathing gives way to walnut planks at the waterline.
 function hull(u,v,d){
   const x=u*(5.34+1.63*v);
   const beam=(1-u*u)*1.46*(.094+1.04*sin(v*1.89));
   return [x,5.48+v*1.92+1.51*u**4+.27*u**3,d*beam]
 }
 const boards=[0x5c1915,0x732f1a,0x9d4827,0xb46023,0xcb7839,0x6a2c20,0x452224,0x481825,0x632429,0x8e3721,0x512129,0x3f1c1e];
 for(let i=0;i<52;i++){
   const a=i/26-1,b=(i+1)/26-1;
   for(const d of [-1,1]){
     const lit=(d===-1?.79:.27)-.2*a;
     for(let j=0;j<12;j++){
       const v=j/12,t=(j+1)/12;
       const col=ink(boards[j]).multiplyScalar(lit*(.46+.76*v)*(.81+.25*r()));
       geometry.face(hull(a,v,d),hull(b,v,d),hull(b,t,d),hull(a,t,d),col,col.clone().multiplyScalar(1.53))
     }
     for(const [v,w,col] of [[.33,.044,0xf6b954],[.58,.033,0xefa950],[.91,.039,0xf6ca70],[1,.062,0xffd675],[1.24,.026,0xd18d32]]){
       const rail=u=>{
         const [x,y,z]=hull(u,min(1,v),d);
         return [x,y+max(0,v-1)*1.8,z+.027*d]
       };
       pole(rail(a),rail(b),w,w,col,4)
     }
     const [x,y,z]=hull(a,1,d);
     if(!(i%2))pole([x,y,z],[x,y+.43,z],.033,.026,0xd29642,5);
     if(!(i%3)&&abs(a)<.89){
       const rim=(u,j)=>{
         const [x,y,z]=hull(a+cos(j*PI/6)*u*.02,.754+sin(j*PI/6)*u*.063,d);
         return [x,y,z+d*.056]
       };
       for(let j=0;j<12;j++){
         geometry.face(rim(1,j),rim(1,j+1),rim(1.28,j+1),rim(1.28,j),0xc47a2c,0xffd675);
         geometry.face(rim(1,j),rim(1,j+1),rim(0,j),rim(0,j),i%4?0xfeaa3c:0x1d1521,i%4?0xffefb4:0x361b29)
       }
     }
   }
   for(const [v,c] of [[0,0x271328],[1,0x965129]])
     geometry.face(hull(a,v,-1),hull(b,v,-1),hull(b,v,1),hull(a,v,1),c)
 }
 pole([-4.83,7.99,0],[-9.35,9.98,0],.106,.037,0xf4b75c);
 pole([-9.33,9.98,0],[-5.34,6.69,0],.017,.017,0x43222d,4);
 // The stern gallery.
 for(const d of [-1,1])for(let i=0;i<7;i++){
   const x=4.34+.31*i,z=d*(.87-i*.076),y=8.14+i*.11;
   geometry.block(x,y-.72,0,.323,1.31,abs(z)*1.99,0x52211c);
   geometry.block(x,y+.61,0,.342,.071,abs(z)*2+.14,0xc26c25);
   geometry.block(x,y,z,.297,.57,.047,0x5b271b);
   geometry.block(x,y+.079,z+.033*d,.217,.34,.036,0xffbf57);
   geometry.block(x,y+.2,z+.061*d,.22,.022,.03,0x671f1d);
   geometry.block(x,y+.52,z,.341,.074,.11,0xf4b856)
 }
 // Chain and a crescent anchor trail the steep bow.
 for(let i=0;i<13;i++){
   const k=i*.193,p=[-5.67-.21*sin(k),8.03-k,-.81-.037*k];
   pole(p,[p[0]-.028,p[1]-.12,p[2]],.035,.035,0x2a1325,5);
   pole([p[0]-.028,p[1]-.12,p[2]],[-5.67-.21*sin(k+.193),7.83-k,p[2]],.028,.028,0xbb6a29,4)
 }
 pole([-5.76,5.65,-.9],[-5.21,4.36,-.9],.046,.046,0x341e2a,6);
 pole([-5.98,5.39,-.9],[-5.21,5.77,-.9],.042,.042,0x45201f,6);
 for(let i=0;i<15;i++){
   const p=j=>[-5.47+.61*cos(2.93-j*.163),4.97-.66*sin(2.93-j*.163),-.9];
   pole(p(i),p(i+1),.065,.065,0x54322b,6)
 }
 for(const d of [-1,1]){
   const x=-5.47+d*.547,y=4.97-(d<0?.146:.278);
   pole([x,y,-.9],[x+d*.081,y+.182,-.9],.112,.008,0x432637,6)
 }
 // Three thin, forked stilts. Spill their shadows over the relief.
 for(const [x,z,u,v] of [[-5.31,-1.23,-3.91,.65],[4.32,-1.36,3.54,.48],[1.51,2.24,1.0,.22]]){
   const [a,,b]=world([x,0,z]),y=height(a,b),foot=[x,y-.08,z];
   colliders.push({x:a,z:b,w:.18,d:.18});
   const knee=[mix(x,u,.73),4.09,z*.36];
   pole(foot,knee,.133,.066,0xa65726);shadow(foot,knee,.118,.074);
   pole(foot,[mix(x,u,.043),y+.24,z*.96],.161,.145,0xe29b4d);
   for(const side of [-1,1]){
     const p=[u+side*.66,5.98+v+.11*side,z*.15+side*.117];
     pole(knee,p,.077,.052,0xf0af56);shadow(knee,p,.07,.036)
   }
   contact(a,y+.047,b,.94,.52)
 }
 shadow([-6.3,7.2,0],[.12,6.6,0],.2,1.99);
 shadow([.12,6.6,0],[6.68,8.05,0],1.99,.23);
 // UV coordinates run around the scalloped outline and out from the
 // root. This keeps painted veins on the actual folds of each wing.
 function scales(fore){
   return mapped(768,512,(c,w,h)=>{
     c.fillStyle=grad(c,0,0,0,h,[[0,'#1c1524'],[.11,'#211625'],[.14,'#61312b'],
       [.22,fore?'#fff092':'#ffd76c'],[.37,'#ffb132'],[.67,'#e95214'],[.85,'#a62416'],[1,'#291729']]);
     c.fillRect(0,0,w,h);
     c.fillStyle=grad(c,0,0,w,0,[[0,'#241423'],[.064,'#5e191459'],[.38,'#f8aa2d26'],[.83,'#d52f143e'],[1,'#241420']]);
     c.fillRect(0,0,w,h);
     c.lineCap='round';
     const N=fore?12:10;
     for(let i=0;i<N;i++){
       const p=(i+.5)*w/N,l=w/N;
       c.beginPath();c.moveTo(p-l*.62,146);
       c.bezierCurveTo(p-l*.34,44,p+l*.36,42,p+l*.62,146);
       c.lineWidth=28;c.strokeStyle='#291523';c.stroke();
       c.beginPath();c.moveTo(p-l*.5,-12);
       c.bezierCurveTo(p-l*.41,135,p-l*.66,251,p-l*.4+31*sin(i*.68),h+26);
       c.strokeStyle='#7b2c1698';c.lineWidth=18;c.stroke();c.strokeStyle='#291721';c.lineWidth=6;c.stroke();
       c.fillStyle='#ffefb1';
       for(let k=0;k<2;k++){
         c.beginPath();c.ellipse(p+(k?10:-12),17+r()*14,k?4:6,k?5:9,.3,0,tau);c.fill()
       }
       if(fore&&i>1&&i<6){
         c.beginPath();c.ellipse(p,70,10,19,.44,0,tau);c.fill()
       }
     }
     c.beginPath();c.moveTo(6,318);
     c.bezierCurveTo(226,245,230,282,312,252);
     c.bezierCurveTo(498,146,449,312,578,280);
     c.quadraticCurveTo(623,295,752,387);
     c.strokeStyle='#371922';c.lineWidth=6;c.stroke();
     for(let i=0;i<12800;i++){
       c.fillStyle=i%3?'#3b17242f':'#fff9c448';
       c.fillRect(r()*w,r()*h,.39+r()*2,r()*3.1)
     }
   })
 }
 const wings=[];
 for(const upper of [false,true]){
   const contour=upper?
     [[.1,1.1],[.55,2.55],[1.65,3.82],[3.3,4.65],[4.84,5.07],[5.27,4.67],[5.05,3.37],[4.71,2.25],[4.36,1.24],[3.67,.54],[2.43,.22],[1.38,.05],[.45,-.08]]:
     [[1.03,.33],[2.11,.38],[3.71,.31],[4.11,-.48],[3.8,-1.57],[3.12,-2.36],[2.07,-2.7],[1.17,-2.58],[.52,-2.23],[.16,-1.81],[.08,-1.07]];
   const curve=new T.CatmullRomCurve3(contour.map(([x,y])=>new T.Vector3(x,y,0)));
   const N=60,M=8,geo=new T.PlaneGeometry(1,1,N,M),attr=geo.attributes,colors=[];
   for(let i=0;i<=N;i++){
     const u=i/N,k=u*(contour.length-1),edge=curve.getPoint(u);
     for(let j=0;j<=M;j++){
       const v=j/M,q=1-(sin(PI*k)**2)*.025*v*v;
       const x=edge.x*v*q,y=edge.y*v*q;
       const z=.086*sin(k*PI*2)*v+.49*sin(x*.93)*sin(2.4*v)+.06*y*y-.177*x+(upper?.057:-.057);
       attr.position.setXYZ(j*(N+1)+i,x,y,z);
       attr.uv.setXY(j*(N+1)+i,u,v);
       colors[j*(N+1)+i]=.81+.12*cos(tau*k-.54)+.06*sin(PI*3*v)
     }
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors.flatMap(x=>[x,x,x]),3));
   const mat=new T.MeshBasicMaterial({map:scales(upper),vertexColors:true,side:T.DoubleSide});
   wings.push({geo,mat})
 }
 for(const [x,y,scale,turn] of [[0,11.57,1,.1],[-5.48,10.31,.479,.69],[5.28,10.96,.554,-.85]]){
   const mast=group(root,x,y,0);
   shadow([x,6.64,0],[x,y+.8,0],.093,.055);
   mast.rotation.y=turn;
   pole([x,7.37,0],[x,y+1.7*scale,0],.098,.041,0xe2a447);
   if(x){
     const peak=[x,y+1.27*scale,0];
     pole(peak,[0,12.67,0],.023,.022,0x3e1b21,4);
     for(const d of [-1,1]){
       pole(peak,[x*.69,7.46,d*.97],.022,.03,0x421c25,4)
     }
   }
   for(const side of [-1,1]){
     const wing=group(mast,0,0,0);
     wing.scale.set(side*scale,scale,scale);
     for(const {geo,mat} of wings)mesh(wing,geo,mat);
     silk.push({wing,side,x});
     pole([x,y+1.48*scale,0],hull(x*.16,1,side),.016,.016,0x381a20,4);
     const length=scale*2.13;
     for(let j=0;j<10;j++){
       const point=i=>[x+side*length*(i/10)**1.62*.46,y+length*(.6+i*.087),-.07*i*scale];
       pole(point(j),point(j+1),.027,.023,0x43231a,5)
     }
   }
   pole([x,y-1.6*scale,0],[x,y+.32*scale,0],.048,.174*scale,0x201323);
   pole([x,y+.31*scale,0],[x,y+1.5*scale,0],.16*scale,.11*scale,0x27172a)
 }
 geometry.finish(root,'Skeppet med vingar av eld');
 shadow([-4.9,10.1,0],[4.9,11.3,0],.71,.68);
 for(const d of [-1,1]){
   shadow([0,11.1,0],[4.98*d,15.8,-.4],.69,1.26);
   shadow([0,11.1,0],[3.16*d,9.48,-.4],1.44,.75)
 }
 shade.finish(scene,'Ett kölvatten i sanden').raycast=()=>{};
 let last,life=0;
 const line=rigging(root,kit,wings);
 function tick(time,state){
   line.tick(time,state);
   if(last!==undefined&&!state.still&&!state.frozen)life+=min(.14,max(0,time-last));
   last=time;
   for(const {wing,side,x} of silk){
     wing.rotation.y=side*(.35+.126*sin(.68*life+x)+.043*sin(1.56*life+side));
     wing.rotation.x=.054*cos(life*.57+x)
   }
 }
 return {tick,root,crew:line.crew}
}
