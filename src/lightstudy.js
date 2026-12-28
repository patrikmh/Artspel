import {breeze} from './breeze.js';
import * as T from 'three';
import {Paint, add, sampler} from './pigment.js';
const {sin,cos,min,max,PI}=Math;

// The first pollen left in the dew decides the colour that grows back.
// Anchor the canes to the same section and rail as the visible trellis.
function memoryRose(scene,wings){
 const arch=scene.getObjectByName('Le Clos Normand');
 if(!arch)return ()=>{};
 const {section,hoops}=arch.userData.orchard,z=hoops[2];
 const [r,pick]=sampler(4138),cane=new Paint(),paint=new Paint();
 for(const [angle,drop,radius] of [[1.63,1.81,.386],[1.41,1.23,.269],[1.83,1.36,.239],[1.50,.93,.158],[1.93,.77,.162]]){
   const [x,y]=section(angle);
   let p=[x,.34+y,z+.29];
   for(let j=1;j<=9;j++){
     const q=add(p,.066*sin(j*.81+angle),-drop/9,.036);
     cane.pole(p,q,.017,0x366260,.012,4);
     const side=j%2?1:-1,l=r(.14,.37);
     const tip=add(q,side*l,r(-.19,.13),.04);
     cane.dash(p,tip,.084,pick([0x324674,0x427269,0x689456]),.003,0xaec481);
     cane.dash(q,tip,.014,0x90ae68,.003,0xeff4b6);
     p=q;
   }
   // The bowl tips towards the walker. Raised edges catch a pale glaze.
   const lip=(a,d,v)=>add(p,radius*d*cos(a),radius*(.86*d*sin(a)-.5*v),radius*(.5*d*sin(a)+.86*v));
   for(let j=0;j<21;j++){
     const a=2.4*j+angle,d=1-j*.038,h=.12+j*.027;
     const c=pick([0x9b79e0,0xd193fa,0xb7a3ff,0xd2c7ff]);
     let prev=lip(a-.82,.63*d,h);
     for(let k=1;k<=5;k++){
       const q=lip(a+(k-3)*.41,d*(1.06-.078*(k-3)**2),h+r(.04,.18));
       paint.tri(prev,q,p,c,0x4c376d);
       paint.dash(prev,q,radius*.057,c,radius*.039,k%3?0xffe6fe:0xfffdb9);
       prev=q;
     }
   }
   for(let j=0;j<10;j++)paint.dash(lip(j,.03,.69),lip(j,.135,.84),.015,0xff9837,.018,0xffffad);
 }
 const leaves=cane.mesh(arch,'Feuillage de la mémoire');
 const roses=paint.mesh(arch,'Roses grimpantes · la mémoire du papillon');
 leaves.visible=roses.visible=false;
 const tips=wings.map(m=>m.geometry.attributes.color.array.slice());
 let previous;
 return (study,active)=>{
   const colour=study&&active!=='roses'?study.first:'';
   if(colour===previous)return;
   previous=colour;leaves.visible=roses.visible=!!colour;
   const warm=colour==='korall';
   roses.material.color.setRGB(warm?1.31:.64,warm?.72:.90,warm?.86:1.28);
   for(const [idx,wing] of wings.entries()){
     const attr=wing.geometry.attributes.color,base=tips[idx];
     attr.array.set(base);
     if(colour)for(let i=0;i<base.length;i+=3){
       const light=base[i+1];
       if(light<.23||light>.88)continue;
       attr.array[i]=base[i]*(warm?.97:.60);
       attr.array[i+1]=light*.76;
       attr.array[i+2]=.44+.48*light;
     }
     attr.needsUpdate=true;
   }
 };
}

// Pigments for the same view at four times of day, mixed continuously.
// x scatters lilac light in the distance, y warms the sunlit petals and
// z sends apricot reflections into cool blue shadows.
export function lightStudy(scene){
 const weights=scene.userData.giverny=new T.Vector3(),target=new T.Vector3();
 const [rand,choose]=sampler(71235);
 const p=new Paint();
 const flocks=[];
 const up=[0,1,0];
 for(const [x,z,n] of [[0,-40,6],[17,-48,9],[-17,-48,3],[-1,-23,4],[-14,-64,2]]){
   for(let j=0;j<n;j++){
     const body=new T.Group(),wings=[];
     const c=choose([0xffae51,0xfffcab,0xfffadc,0xfff2d4,0xed9f5d]);
     p.pole([0,0,-.045],[0,0,.068],.011,0x423243,.005,5);
     p.oval(0,0,-.048,.013,.012,.014,0x744e46,5);
     for(const side of [-1,1])p.dash([0,0,-.05],[side*.025,.024,-.089],.002,0x403350,.001,0x60423c,[0,1,0]);
     p.mesh(body,'Corps du papillon');
     // The forewing ends in a warm dark scallop with a dab of light.
     for(const side of [-1,1]){
       for(let half=0;half<2;half++){
         const rim=angle=>[side*(half?.064:.083)*(1+cos(angle)),.012*(1+cos(angle)),
           (half?.034:-.021)+(.054+.009*cos(angle*5))*sin(angle)-(half?-.021:.036)*cos(angle)];
         const root=[0,0,half?.028:-.009];
         for(let j=0;j<12;j++){
            const a=j*PI/6,b=a+PI/6;
            const left=rim(a),right=rim(b);
            p.tri(root,left,right,half?0xe17944:0xed963a,j%3===0?0xffea95:c);
            if(j<3||j>8)p.dash(left,right,j%2?.003:.005,0x783c46,.003,0x9b5736,up);
            if(j===0||j===10)p.oval(left[0]*.85,left[1]+.002,left[2]*.8,.008,.003,.006,0xfff6d5,4);
         }
       }
       wings.push(p.mesh(body,'Papillon'));
     }
     body.scale.setScalar(rand(.72,1.35));scene.add(body);
     flocks.push({x,z,body,wings,i:rand(0,39)});
   }
 }
 // The rose arch releases a spiral of paint on each visit.
 const showers=[];
 for(let j=0;j<7;j++){
   for(let i=0;i<31;i++){
     const a=rand(0,2*PI),h=rand(-1.3,1.3),r=rand(.77,3.8),w=rand(.03,.081),d=rand(.039,.145);
     const o=[cos(a)*r,h,sin(a)*r];
     p.quad(add(o,-w,0,0),add(o,.03,d,.05),add(o,w,.02,0),add(o,0,-.04,.04),
       choose([0xd73765,0xee818d,0xffca80,0xa45088]),0xffecc8);
   }
   showers.push(p.mesh(scene,'Pétales de la grande allée'));
 }
 const remember=memoryRose(scene,flocks[0].wings);
 let started=-20,seen=-1;
 return (t,s,dt,cam)=>{
   const a=s.garden||{},light=a.light||0;
   remember(a.studies?.roses,s.study);
   target.set(+(light===1),+(light===2),+(light===3));
   scene.userData.hour=light;
   if(s.reduced||seen<0||cam?.userData?.still===1||target.distanceToSquared(weights)<1e-6)weights.copy(target);
   else weights.lerp(target,1-Math.exp(-dt*2.7));
   if(a.roses&&seen>=0&&seen!==(a.breeze||0))started=t;
   seen=a.breeze||0;
   const now=s.reduced?0:t;
   for(let {x,z,body,wings,i} of flocks){
     const u=now*.69+i,excited=(x===17&&a.east)||(x===0&&a.roses);
     body.visible=Math.hypot(s.x-x,s.z-z)<25;
     if(!body.visible)continue;
     body.position.set(x+.42*breeze(x,z,now)+sin(u*1.07)*2.78,1.33+sin(u*1.47)*.34+.23*cos(i*2+now*2)+(excited?.77+.56*sin(u):0),z+cos(u*.85)*3.25);
     // Let an insect bank upwards before it can clip the lens, even
     // after a free camera turn with the magnifier open.
     if(cam?.isCamera){
       const d=cam.position.distanceTo(body.position);
       const q=min(1,max(0,(1.47-d)/1.07));
       body.position.y+=1.17*q*q*(3-2*q);
       if(cam.position.distanceTo(body.position)<.44)body.visible=false;
     }
     body.rotation.y=1.57+u;wings[0].rotation.z=-.66-.72*sin(24*now+i);wings[1].rotation.z=-wings[0].rotation.z;
   }
   for(let j=0;j<showers.length;j++){
     const m=showers[j],u=(t-started-.28*j)/6;
     m.visible=!s.reduced&&u>=0&&u<1;
     if(!m.visible)continue;
     m.position.set(sin(u*6)+1.2*u*breeze(0,-41-u*8,now),.61+2.35*sin(PI*u),-41-u*8);
     m.rotation.set(sin(t+j)*.31,1.3*j+u*5,.26*cos(t+j));
     m.scale.setScalar(min(1,u*7,(1-u)*7));
   }
 }
}
