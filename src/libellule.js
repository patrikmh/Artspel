import * as T from 'three';
import {Paint,add,sampler,tint} from './pigment.js';
const {sin,cos,PI}=Math;

// The hind pair is broader, and beats slightly behind the leading pair.
// Separate the veins from the translucent wash to keep them crisp in sunlight.
export function makeDragonfly(scene){
 const [r,pick]=sampler(1902);
 const body=new T.Group();scene.add(body);
 const p=new Paint(),film=new Paint(),up=[0,1,0];
 const dark=0x203965,cyan=0x42c8bd,amber=0xf6be61;
 p.oval(0,0,-.015,.082,.08,.134,0x06657c,11);
 p.oval(0,.01,-.159,.088,.062,.066,0x336175,9);
 for(let i=0;i<10;i++){
   const z=.072+i*.049,h=.009*sin(i*.36),w=.034-.00147*i;
   p.pole([0,h,z],[0,h+.003,z+.047],w,i%3?0x076079:0x283451,w*.88,8);
   p.pole([0,h+.001,z+.041],[0,h+.002,z+.051],w*.94,i%3?cyan:amber,w*.87,8);
   p.dash([-.36*w,h+w,z],[.1*w,h+w,z+.043],w*.42,pick([0x50c5d5,0xa0e3c9,0x92b5e3]),.005,0xe3f6b6,up);
 }
 for(let side of [-1,1]){
   const x=.058*side;
   p.oval(x,.03,-.176,.059,.055,.052,0x159eac,12);
   p.oval(x,.062,-.201,.039,.023,.021,0x7ae1d2,9);
   p.oval(x-.012,.079,-.211,.014,.013,.012,0xffedb5);
   for(let j=0;j<20;j++){
     const a=r(-1.3,1.3),b=r(.2,1.3);
     p.oval(x+side*.056*cos(a)*sin(b),.03+.055*cos(b),-.176+.05*sin(a)*sin(b),.006,.005,.006,pick([0xfce6ae,0x188fb8,0x82c4d2,0x2d6193]),4);
   }
   for(let j=0;j<3;j++){
     const z=-.093+j*.057;
     const a=[.044*side,-.027,z],b=[side*(.097+.02*j),-.079,z-.02+j*.028],c=[.075*side,-.145,z+.019];
     p.pole(a,b,.009,dark,.007,4);p.pole(b,c,.008,0x504460,.004,4);
     p.pole([x,.049,z],[.075*side,.02,z+.034],.008,j%2?amber:cyan,.012,5);
   }
 }
 for(let j=0;j<64;j++){
   const a=r(-1.24,1.24),b=r(-1.18,1.09);
   const pt=(t,s)=>[.084*sin(t)*cos(s),.082*cos(t)*cos(s),-.015+.136*sin(s)];
   p.dash(pt(a,b),pt(a+.09,b+r(.073,.4)),r(.001,.008),pick([0x3ec7c9,0x0d6083,0x54968a,0x53bcb0]),.001,pick([0xeab360,0xbcede1,0x3599c9]),up);
 }
 p.mesh(body,'Libellule');
 const wings=[];
 for(const side of [-1,1])for(const front of [-1,1]){
   const joint=new T.Group();joint.position.set(.033*side,.047,front*.032-.02);body.add(joint);
   const length=front===1?.519:.545;
   const pt=(t,q,k=0)=>{
     const width=(front===1?.092:.063)*sin(t*PI)**.63;
     return [side*(length*t+.014*q*t),.013*sin(t*PI)+q*q*.011*sin(t*PI)+k,
       front*(t*(front===1?.244:.159)-.042*sin(PI*t))+q*width*(1-.23*t)];
   };
   for(let i=0;i<15;i++){
     const a=i/15,b=(i+1)/15;
     for(let j=0;j<4;j++){
       const q=j*.5-1,shade=pick([0x8dd6d7,0xb6c1ee,0xb5ddd9,0xc1f3ea,0x86b9c9]);
       film.quad(pt(a,q),pt(b,q),pt(b,q+.5),pt(a,q+.5),shade,tint(shade,0xffefb5,.31));
       p.dash(pt(a,q,.003),pt(b,q,.003),j?.0014:.0037,j?0x78a9ad:0x388196,.002,j?0xf9df9e:cyan,up);
       const u=(i+.45+.23*(j%2))/15;
       if(i>1)p.dash(pt(a,q,.003),pt(u,q+.5,.003),.0014,0x93afba,.0013,0xe6eac9,up);
     }
     p.dash(pt(a,1,.002),pt(b,1,.002),.0025,0x72b5c3,.0021,0xffefbf,up);
     if(i===12)p.dash(pt(a,-.88,.006),pt(b,-.88,.006),.008,0xf6c776,.006,0xa34b47,up);
     if(i%3===0)p.dash(pt(a,-.9,.004),pt(b,-.88,.004),.0042,0xffffbf,.003,0xffffff,up);
   }
   const transparent=film.mesh(joint,'Irisations',{transparent:true,opacity:.43,depthWrite:false});
   transparent.renderOrder=4;transparent.material.forceSinglePass=true;
   p.mesh(joint,'Nervures');
   wings.push({joint,side,front});
 }
 const mirror=body.clone();
 mirror.traverse(o=>{if(o.isMesh){o.layers.set(4);o.material=o.material.clone();o.material.color.multiplyScalar(.75)}});
 scene.add(mirror);mirror.scale.y=-1;
 return (t,open,y,study=false,sun=false)=>{
   const k=1-open,beat=Math.max(0,Math.min(1,(k-.045)*2.65));
   body.position.set(-2.7+k*(.74*sin(t*1.32)+.097*sin(4.5*t)),
    .755+y+.52*k+.19*k*sin(t*3.1)+.374*sin(PI*open),3+k*.68*cos(t*.91));
   body.rotation.set(.075*k*cos(2*t)-.078,.74*sin(t*1.37)*k+1.23*open,.13*k*sin(1.7*t));
   // Heat restores flight. In the other solution she stays on the petals.
   // Return to the centre between excursions, with a pause on each landing.
   const glide=sun?open*(study?1:Math.max(0,Math.min(1,.17+.94*sin(t*.71)))):0;
   if(glide){
     body.position.x+=1.17*glide*sin(t*1.52);
     body.position.y+=glide*(.53+.22*sin(t*2.7));
     body.position.z+=glide*.63*sin(t*2.41);
     body.rotation.y+=glide*(1.15*cos(t*1.52)-.8);
     body.rotation.z+=.23*glide*sin(t*1.52)
   }
   if(study){
     // Hold a single pose over the centre of the pad while the player paints.
     body.position.set(-2.70-.19*glide,.985-.23*open+y+.54*glide,3);
     body.rotation.set(-.08,1.08-.72*glide,-.09-.13*glide);
   }
   mirror.position.copy(body.position);mirror.position.y*=-1;
   mirror.rotation.set(-body.rotation.x,body.rotation.y,-body.rotation.z);
   wings.forEach(({joint,side,front},i)=>{
     const lift=glide*(study?.31:.28+.62*sin(t*39+.57*front));
     joint.rotation.z=side*(.13+beat*.76*sin(t*39+.57*front)+.021*sin(t*2.2+front)+lift);
     joint.rotation.x=front*.05*beat*cos(t*39);
     mirror.children[i+1].rotation.copy(joint.rotation);
   });
 };
}
