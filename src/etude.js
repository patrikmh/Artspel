import {Paint,sampler,tint} from './pigment.js';
const {sin,cos,min,max}=Math;

// Work in the painted study's own 576 x 384 coordinates. The figure rests
// on the arc of its little bridge. Only the echo in the water moves.
export function leaveTrace(garden,x){
 if(Math.abs(x)>11.4)return;
 garden.trace=Math.round(x*100)/100;
}

export function paintVisitor(canvas){
 const [r,pick]=sampler(1903);
 const coat=[0x495998,0x699eaf,0x93aeb9,0x8592c4,0x475e9b,0x477579,0xc0c1df];
 const wool=[0x8c1438,0xd73150,0xf26066,0xbb2041,0x802647];
 const visitor=new Paint(),echo=new Paint();
 function touch(x,y,dx,dy,w,c,light=c){
   visitor.dash([x,-y,0],[x+dx,-y-dy,0],w,c,w*r(.19,.97),light);
 }
 // Slippers, the long coat, a turned profile in the shade of a straw hat.
 for(let s of [-1,1]){
    touch(s*4,-24,-s*1,21,3.8,0x4c456a,0x302e4d);
    touch(s*4-4,-3,8,1,2.4,0x383357,0x644d53);
 }
 for(let i=0;i<48;i++){
    const u=r(-1,1);
    touch(u*7,-66+r(-1,3),u*9+r(-3,4),r(40,52),r(1,3.1),pick(coat),u<0?pick(coat):0xbcc7e2);
 }
 touch(-8,-63,-4,33,3.1,0x384781,0x86aecb);
 touch(7,-62,6,26,3.6,0xc0cce6,0x7794ad);
 touch(-10,-49,17,14,1.4,0x805153,0xdb9d65);
 touch(8,-38,0,9,5.2,0xa86652,0xc98759);
 touch(-1,-81,1,15,8.2,0x403551,0x774952);
 touch(6,-79,1,9,4.6,0xefaf7d,0xf2bc9e);
 for(let i=0;i<11;i++){
    const x=r(-9,3);
    touch(x,-82,r(-4,1),r(10,18),1.7,pick([0x4b2d49,0x443353,0x77403b,0x874746]));
 }
 touch(-2,-93,0,9,11,0xf6d68d,0xb78051);
 touch(-10,-87,20,1,2.4,0x365877);
 touch(-19,-87,39,7,3.5,0xfce58a,0xb58d4c);
 touch(-18,-89,38,7,.91,0xfcecb5);
 touch(8,-87,-2,-5,2.5,0xe88695);
 for(let i=0;i<9;i++){
    touch(-10,r(-68,-62),19,r(-4,3),1.87,pick(wool));
    touch(-6,-64,-27+r(-12,7),r(2,12),2.18,pick(wool),pick(wool));
 }
 // A rail runs across the coat, the scarf is just above it.
 for(let d of [-31,-60]){
   touch(-17,d,34,0,2.7,0x447975,0x6da091);
   touch(-16,d-2,33,-1,.88,0xbad18e,0x95c6b7);
 }
 const figure=visitor.mesh(canvas,'Sur le petit pont');
 const spot=[];
 for(let i=0;i<65;i++){
    const y=r(0,69),x=r(-14,8)-(y>46?r(0,12):0),w=r(3,19);
    const c=tint(0x515e9f,y>45&&y<55?pick(wool):pick(coat),.72);
    echo.dash([x,-y,0],[x+w,-y+r(-2,2),0],r(.68,2.81),c,.31,pick(coat));
    spot.push([y,r(0,6.28)]);
 }
 const shimmer=echo.mesh(canvas,'Reflets sous le petit pont');
 const uv=shimmer.geometry.attributes.position,rest=uv.array.slice();
 const sx=1.56/576,sy=1.032/384;
 for(const m of [figure,shimmer]){
    m.scale.set(sx,sy,1);m.visible=false;
    m.material.depthWrite=false;m.material.transparent=true;
    m.material.forceSinglePass=true;m.renderOrder=3;
 }
 shimmer.material.opacity=.67;
 return (t,garden)=>{
   const x=garden?.trace??(garden?.pont?0:undefined);
   const visible=Number.isFinite(x);
   shimmer.visible=figure.visible=visible;
   if(!visible)return;
   const u=277+min(209,max(-209,19.5*x)),y=142+51*((u-277)/280)**2;
   figure.position.set((u-288)*sx,(192-y)*sy,.003);
   shimmer.position.set((u-288)*sx,(192-419+y)*sy,.003);
   for(let j=0;j<spot.length;j++){
     const [a,k]=spot[j],shift=3.5*sin(t*1.72+a*.21)+1.62*cos(t*2.7+k);
     for(let i=12*j;i<12*j+12;i+=3)uv.array[i]=rest[i]+shift;
   }
   uv.needsUpdate=true;
 };
}

// Lift a few physical, coloured touches above the canvas. A single geometry
// is reused when signing again so the software renderer can recycle its buffers.
export function keepsakes(canvas){
 const p=new Paint();
 const n=2300;
 for(let i=0;i<n;i++)p.dash([0,0,0],[1,0,0],.1,0xfffcdd,.05,0xfffcdd);
 const drawing=p.mesh(canvas,'Le souvenir',{transparent:true,opacity:.99,depthWrite:false});
 drawing.frustumCulled=false;drawing.renderOrder=5;
 const {position,color}=drawing.geometry.attributes;
 let previous=[];
 return (book={},busy)=>{
   const current=[book.moment,book.pont,book.roses,busy?null:book.table];
   if(previous.length&&current.every((item,i)=>item===previous[i]))return;
   previous=current;drawing.visible=current.some(Boolean);
   if(!drawing.visible)return;
   const [water,echo,roses,sign]=current,q=new Paint(),[r,pick]=sampler(520);
   const from=(x,y)=>[1.56*(x-.5),1.032*(.5-y),.006];
   // Ripples from the original solution travel across the bottom of the study.
   if(water){
     const warm=water.method==='sun';
     for(let i=0;i<60;i++){
       const a=.16+r(-.06,.07),b=.74+r(-.088,.083),u=(b-.74)*6;
       const ink=warm?pick([0xffc653,0xffac41,0xffe083]):pick([0xa3ce7b,0x68ab82,0x9acf96]);
       q.dash(from(a,b),from(a+r(.012,.065)*(1-u*u),b-.005),r(.002,.006),ink,.002,i%2?0xffefb4:ink)
     }
   }
   if(roses)for(let i=0;i<43;i++){
     const x=.81+r(-.034,.022),y=.37+r(-.037,.034),z=x<.8;
     q.dash(from(.798,.364),from(x+(z?-.03:.037),y),r(.002,.008),z=== (roses.first==='korall')?0xf96851:0x6885ee,.0016,i%4?0xf6c0dc:0xffeb70)
   }
   if(echo){
     const x=.481-echo.trace*.034;
     for(let i=0;i<21;i++){
       const y=.69+r(-.072,.067),u=x+r(-.021,.009);
       q.dash(from(u,y),from(u+.024,y-.003),.003,i%3?0xcb747e:0xf9bd93,.002,0xb5deff)
     }
   }
   if(sign)for(const path of sign.strokes){
     for(let j=1;j<path.length;j++){
       const c=sign.water?0xfceaae:0xf9bab5;
       q.dash(from(...path[j-1]),from(...path[j]),.005,c,.0037,j%4?c:0xdb8144)
     }
   }
   position.array.fill(0);color.array.fill(0);
   position.array.set(q.v.slice(0,n*12));color.array.set(q.rgb.slice(0,n*12));
   position.needsUpdate=color.needsUpdate=true;
 };
}
