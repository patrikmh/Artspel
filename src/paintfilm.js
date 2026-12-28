import {sampler,groundCanvas} from './pigment.js';
const {sin,cos,min,max,abs,PI,floor}=Math;
const sat=x=>min(1,max(0,x));

// Lay down small runs of thick, partially mixed pigment. A stamp has a dry
// tail, two shoulders of displaced paint and individual grooves in its wake.
// Two tiling scales: fine for the water, broad for the leaves and petals.
export function paintFilm(kind='relief'){
 const relief=kind==='relief',petal=kind==='petal';
 const [r]=sampler(relief?1919:petal?1915:1903);
 return groundCanvas(512,(g,n)=>{
   const pixels=g.createImageData(n,n);
   if(!pixels)return;
   const data=pixels.data,N=n*n,mask=n-1;
   const height=new Float32Array(N),tone=new Float32Array(N),hue=new Float32Array(N);
   function stroke(x,z,len,w,a,k,colour,bow){
     const u=cos(a),v=sin(a),side=r(-1,1);
     const width=abs(u)*len+abs(v)*w*1.52,depth=abs(v)*len+abs(u)*w*1.52;
     const hairs=new Float32Array(2*w+2);
     for(let i=0;i<hairs.length;i++)hairs[i]=r(.13,.96);
     for(let j=floor(z-depth);j<=z+depth;j++){
       const dz=j-z;
       for(let i=floor(x-width);i<=x+width;i++){
         const dx=i-x,t=(dx*u+dz*v)/len;
         if(t< -1||t>1)continue;
         const y=(dz*u-dx*v)/w+bow*(t*t-.33)+side*.115*t;
         if(abs(y)>=1)continue;
         const h=(y+1)*w,l=h|0,grain=hairs[l]+(h-l)*(hairs[l+1]-hairs[l]);
         const inner=abs(y)*(1+.22*t);
         const edge=sat(6*(1-inner-.09*t*t));
         const end=sat(8*(1-abs(t))-.57*y*y-(1+t)*.87*grain);
         const weight=edge*end;
         if(weight<=0)continue;
         const slot=(i&mask)+n*(j&mask);
         const rim=sat(1-abs(inner-.73)*5);
         const build=k*(.43+.75*grain+.39*rim-.31*t);
         const pickup=weight*(.57+.42*grain);
         height[slot]=height[slot]*(1-.52*pickup)+build*weight;
         tone[slot]+=(colour+.46*(grain-.49)+.13*rim-tone[slot])*pickup;
         hue[slot]+=(side+.22*grain-hue[slot])*pickup;
       }
     }
   }
   for(let i=0;i<1770;i++){
     const x=r(0,n),z=r(0,n),first=i<500,gain=first?1:.39;
     const angle=petal?r(-.13,.13):.23*sin(.025*z)+r(-.31,.31)+(i%5===0?1.32:0);
     stroke(x,z,r(8,41)*gain+3,r(2.5,10)*gain+1,angle,r(.27,1)*gain+.17,r(-.68,.78),r(-.42,.42));
   }
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     const id=i+n*j,h=height[id],p=4*id;
     const dx=height[n*j+((i-1)&mask)]-height[n*j+((i+1)&mask)];
     const dz=height[(id-n)&(N-1)]-height[(id+n)&(N-1)];
     const fibre=.018*sin(i*2.88+.67*sin(j*.8))+.015*sin(j*2.34+sin(i*.18));
     const mark=tone[id]+fibre+r(-.054,.054);
     if(relief){
       data[p]=128+147*dx;data[p+1]=128+147*dz;data[p+2]=128+148*mark;
     }else{
       const edge=dx*.55-dz*.88;
       const l=211+mark*66+edge*59+4*h;
       data[p]=l+19*hue[id]+(petal?11:-5);
       data[p+1]=l-9*hue[id];data[p+2]=l-24*hue[id]+6;
     }
     data[p+3]=255;
   }
   g.putImageData(pixels,0,0);
 });
}

// Long vertical trails belong to the reflections. Shorter horizontal strokes
// crossing them establish the surface. Keep their colour families in groups.
export function pondGlaze(art){
 const [r,pick]=sampler(1906);
 const sky=['#36729d','#77a9c5','#818bc5','#777eb3','#96a1c9','#658cb2','#a3acb9','#6e82b6'];
 const deep=['#283a85','#263366','#2f6692','#495898','#4b5b84','#387089','#32537e','#4d53a4'];
 const green=['#21595b','#46597f','#3a615c','#62865f','#5b817e','#495342','#255474','#759059'];
 const light=['#d9b691','#e9c0c6','#b9accc','#eff4d8','#a6caae','#afa1c9','#dad29c','#abd1da'];
 return groundCanvas(1536,(g,n)=>{
   g.drawImage(art.image,0,0,n,n);
   g.lineCap='round';
   function touch(x,y,angle,length,w,palette,opacity,small){
     const sx=cos(angle),sy=sin(angle),b=r(-.73,.73)*w,base=pick(palette);
     function path(colour,f,a,d,width,alpha){
       const left=f*w+b*a*a,right=f*w+b*d*d;
       g.globalAlpha=opacity*alpha;g.strokeStyle=colour;g.lineWidth=width;
       g.beginPath();g.moveTo(x+sx*a*length-sy*left,y+sy*a*length+sx*left);
       g.quadraticCurveTo(x+sx*(a+d)*length*.5-sy*(f*w+a*d*b),y+sy*(a+d)*length*.5+sx*(f*w+a*d*b),
         x+sx*d*length-sy*right,y+sy*d*length+sx*right);
       g.stroke();
     }
     path(base,0,-.467,.41,w,.86);
     path(base,-.15,-.551,.55,w*.44,.73);
     path(pick(palette),r(-.36,.33),r(-.68,-.32),r(.26,.64),w*r(.23,.57),.88);
     path(pick(iLight(palette)),r(-.56,-.27),r(-.53,-.18),r(.09,.57),.51+w*.09,.86);
     if(!small){
       path(pick(deep),.46,r(-.61,-.3),r(.18,.63),w*.14,.65);
       path(pick(palette),.26,r(-.66,-.32),.58,w*.25,.76);
     }
   }
   const iLight=family=>r(0,1)<.54?light:family;
   for(let j=0;j<3200;j++){
     const x=r(0,n),y=r(0,n);
     const bank=sin(x*.013+1.6*sin(y*.006))+.47*cos(y*.027+x*.024);
     const cloud=sin(y*.012-x*.018+sin(x*.019))+.43*cos(x*.011);
     const palette=bank>.41?green:cloud>.61?sky:deep;
     const horizontal=j>2040||j%9===1;
     const dir=horizontal?.113*sin(.019*y):PI*.5+.15*sin(x*.044+.4*sin(y*.022));
     const scale=horizontal?r(.24,.88):r(.48,1.29);
     const count=3+(j%4);
     for(let k=0;k<count;k++){
       const lift=horizontal?(k===2&&j%6===1?light:j%3===0?sky:palette):palette;
       touch(x+r(-21,21),y+r(-24,24),dir+r(-.17,.17),r(15,62)*scale,r(3.2,12)*scale,lift,r(.24,.67),horizontal);
     }
   }
   // The scattered lights form tiny rafts, leaving quiet channels between.
   for(let i=0;i<719;i++){
     const x=r(0,n),y=r(0,n),family=i%3===0?green:sky;
     const a=r(-.2,.19),bright=i%7===0;
     for(let j=0;j<5;j++){
       touch(x+r(-12,23),y+r(-5,5),a+r(-.15,.15),r(4,27),r(1,4),
         j===0&&bright?light:j===1?deep:family,r(.23,.71),true);
     }
   }
 });
}

// Each quad in a batch receives only one swipe of a loaded flat brush.
// Stagger the ends of the bristle groups. Gaps expose the previous layer.
export function loadedBrush(){
 const [r]=sampler(1897);
 return groundCanvas(256,(g,n)=>{
   for(let k=0;k<8;k++){
     const y=k*32;
     for(let j=0;j<46;j++){
       const u=r(-1,1),x=11+r(0,45)+22*u*u,end=245-r(0,42)-29*u*u;
       const t=y+16+u*12;
       g.lineWidth=r(.57,3.8);g.strokeStyle=j%4?'#fffef9':'#c3d0ed';
       g.globalAlpha=r(.28,.92);
       g.beginPath();g.moveTo(x,t);
       g.quadraticCurveTo(104,t+3*sin(k*2),end,t-u*r(1,7));g.stroke();
     }
   }
 });
}
