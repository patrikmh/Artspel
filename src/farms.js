import {Paint,glaze,sampler} from './monet.js';

// Watery blue-grey glazes between the nearest folds of terrain. Every
// roof, track and hedgerow in the middle distance has parallax.
export function farms({scene,height,g,smudge,road,hit,cottage,elm,tempera}){
 const [rand,choose]=sampler(85391);
 const chalk=0xefe8d2,umber=0x382921,ink=0x221f1c;
 const p=new Paint();
 for(const [x,z,height] of [[-30,7,6.5],[-31,-14,8],[-15,-10,7],[-24,22,6],[-29,19,5],[2,25,6],[-11,21,6],[12,24,7],[32,24,6]]){
   elm(x,z,height,.024*height,true);
 }
 // The small southern fields below the ridge are still visible when
 // walking back over the hill to the museum.
 for(let i=0;i<19;i++){
   const x=-43+i*4.74,z=rand(35,47);
   cottage(x,z,rand(2,3.8),rand(2.4,4.2),rand(1.7,3.2),rand(-.65,.65),false,i===6);
 }
 for(let i=0;i<45;i++){
   const x=rand(-45,45),z=rand(32,44);
   elm(x,z,rand(3,8),rand(.056,.2),false);
 }
 road(t=>[-32+39*t,7-3*Math.sin(t*5.2)+10*t],.41);
 road(t=>[-29-2.7*Math.sin(t*7.12),22-t*39],.51);
 // Long pollarded willows against the pale fields and haystacks under
 // rounded caps of snow. Broken rings of ochre retain their direction.
 for(const [x,z,r] of [[-28,3,1.3],[-25.8,2.1,1.07],[-31.5,-4,1.22],[-13,17,1.41],[13.2,22,1.32],[15.4,24,1.13],[-33,8,1.75]]){
   const y=height(x,z);
   hit(x,z,1.42*r,1.42*r);
   smudge(x-.69*r,z+.29*r,2.4*r,.69*r,'#433426b5',-.34);
   p.oval(x,y+.52*r,z,.96*r,r,.94*r,0xa37942,13);
   p.pole([x,y+.16,z],[x+.035,y+2.22*r,z],.05,ink,.034,5);
   for(let j=0;j<131;j++){
     const a=j*2.3999,t=rand(.07,.88),u=Math.cos(a)*r,v=Math.sin(a)*r;
     const c=choose([0x624321,0x936537,0xb98d51,0xd3a45d,0x66442b]);
     p.dash([x+.69*u,y+1.39*r,z+.7*v],[x+u,y+.39*r-t*t*r,z+v],.046,c,.012,umber,[u,0,v]);
   }
   for(let j=0;j<32;j++){
     const a=j*.19635,b=(j+1)*.19635;
     const pt=(a,f,y0)=>[x+r*f*Math.cos(a),y+r*y0,z+r*f*Math.sin(a)];
     p.tri(pt(a,.917,1.09),pt(b,.917,1.09),[x,y+1.94*r,z],j<10?0xd4cab0:0xe9e0ca,chalk);
     p.quad(pt(a,.917,1.09),pt(b,.917,1.09),pt(b,.945,.92),pt(a,.96,rand(.73,.96)),chalk,0xb9b8a5);
   }
 }
 // An ordered series of narrow cultivated strips leaves a pale corridor
 // between the sparse western farms.
 for(let i=0;i<41;i++){
   const t=i/41;
   const stroke=(x,z,a,b)=>{
     g.strokeStyle=choose(['#523c2647','#98764552','#736b54a3','#9681695e']);g.lineWidth=rand(.033,.15);
     g.beginPath();g.moveTo(x,z);g.quadraticCurveTo((x+a)/2+.24,(z+b)/2,a,b);g.stroke();
   };
   stroke(-36.5+9*t,-14.5+2*t,-37+9*t,-7.2+1.6*t);
   stroke(12+14*t,28,8+14*t,35);
 }
 // Split-rail enclosures, staggered as the ground curves away.
 for(const [x,z,a,b] of [[-31,1,-22,-1],[-28,-7,-32,-9],[-30,16,-20,11],[9,24,18,19],[-31,27,-16,28],[-37,-31,-37,1],[29,24,35,19]]){
   const n=Math.ceil(Math.hypot(a-x,b-z)/1.27);
   let last;
   for(let j=0;j<=n;j++){
     const t=j/n,X=x+t*(a-x),Z=z+t*(b-z),y=height(X,Z);
     const post=[X+.087*Math.sin(j),y+rand(.72,1.23),Z];
     p.pole([X,y-.34,Z],post,.061,umber,.048,5);
     p.oval(...post,.062,.047,.061,chalk,5);
     if(last){
       p.pole(last,post,.04,ink,.038,4);
       p.dash(last,post,.032,chalk,.017,chalk,[0,0,1]);
     }
     last=post;
     smudge(X-.31,Z+.15,.89,.091,'#3a382e98',-.34);
   }
 }
 glaze(p.mesh(scene,'The winter farm'),tempera,3.4,1.17);
}
