// The village has its own pigments and brushwork. Bake ridges of paint into
// one colour map so the same relief also reads in the software renderer.
// Run from project root, with the optional @napi-rs/canvas dependency.
const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs');
const N=768,canvas=createCanvas(3*N,3*N),g=canvas.getContext('2d');
const {sin,cos,hypot,floor,max,min,exp,abs,sqrt,PI,atan2}=Math;
let seed=1890;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const range=(a,b)=>a+(b-a)*rnd(),sat=x=>min(1,max(0,x)),mix=(a,b,q)=>a+(b-a)*q;
const rgb=s=>s.split(' ').map(str=>[0,2,4].map(i=>parseInt(str.slice(i,i+2),16)));
const pick=a=>a[floor(a.length*rnd())],tint=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const plaster=rgb('799ecb 6c88b7 729cc1 6681b3 455f9d 556fb1 436fac 6e999c 6584ad 8cb1c7 60688c 496396 80a7be');
const azure=rgb('536eb2 496799 385798 6288c1 688fb7 52769d 325f96 38447c 4d73b6 4f77aa 6d91af 3b66b2');
const shade=rgb('24305a 47558a 2c3976 33386a 41457a 2c376a 414d73 192449 394276');
const warm=rgb('f0d477 f9da82 f5a349 f2b859 f9db7a d89846 ecc478 fedf97 e6a24e');
const reflection=rgb('7a8698 aba684 aca181 ca9857 908966 8c8578 c59359 6e7885 9e966a');
function makeTile(id){
 const cells=N*N,B=new Float32Array(3*cells),Z=new Float32Array(cells),img=g.createImageData(N,N);
 const roof=id===7,glass=id===8,grain=id===6,lit=id===1||id===2||id===5,door=id===4;
 const W=id===5?.301:door?.224:.213,H=door?.462:.271,C=door?.55:.421;
 const bg=grain?[195,187,172]:roof?[48,57,86]:[70,93,144];
 for(let i=0;i<cells;i++)B.set(bg,3*i);
 // A loaded brush: sample the local frame of its curving centreline and
 // deposit pigment across its width. A stiff bristle trails a deep furrow.
 function drag(x,y,a,curve,L,w,col,load){
   const f=range(3.2,6.1),f2=range(9,16),k=range(0,6),k2=range(0,6),arc=range(-.16,.16);
   const taper=range(.16,.63),end=range(.18,.68),hue=range(-.18,.27),stiff=range(.2,1.2);
   const tone=pick(rnd()<.6?plaster:warm),ridge=range(.61,1.3);
   const dx=cos(a),dy=sin(a),pad=w+abs(curve)*L*.15;
   const lo=max(0,floor(min(x,x+L*dx)-pad)),hi=min(N,max(x,x+L*dx)+pad);
   const top=max(0,floor(min(y,y+L*dy)-pad)),bot=min(N,max(y,y+L*dy)+pad);
   for(let j=top;j<bot;j++)for(let i=lo;i<hi;i++){
     const t=((i-x)*dx+(j-y)*dy)/L;
     if(t<-.08||t>1.08)continue;
     const b=t*(1-t),u=(-(i-x)*dy+(j-y)*dx-curve*b*L*.48)/w;
     if(abs(u)>.71)continue;
     const d=u+arc*sin(t*5+k)*.28+.023*sin(t*13+k2)+.012*sin(t*28+k);
     const o=d/(.45-.34*max(0,t-.65)+.076*sin(5*t+k2)+.03*sin(14*t+k));
     if(abs(o)>1.08)continue;
     const line=o+.048*sin(8*t+k)+.02*sin(17*t+k2);
     const hair=cos(f*line*PI+k),fine=sin(f2*line*PI+k2),tear=hair*.5+fine*.5;
     const a0=t-.07*o-.04*(o*o-.46)+tear*.041;
     const a1=1-t+.036*o-o*o*.058+.066*tear;
     if(a0<=0||a1<=0)continue;
     const e=sat(min(a0*12/taper,a1*5/end,(1-abs(o)+tear*.066)*10));
     if(!e)continue;
     const q=i+N*j,buildup=load*e*(.47+.24*sqrt(sat(1-o*o))+.14*hair+.061*fine+.024*sin(o*101+k)-.26*t+.1*sin(t*5+k2));
     const opacity=sat(e*(.92-.28*t+.23*tear))*.95,gloss=sat(.036+stiff*.12*sin(o*7+k2)+.04*fine);
     Z[q]=Z[q]*(1-opacity*.72)+buildup*ridge;
     const hueShift=1+hue*t+.067*hair+.032*fine+.022*(rnd()-.5);
     for(let p=0;p<3;p++){
       const m=3*q+p;
       B[m]=mix(B[m],mix(col[p],tone[p],gloss)*hueShift,opacity)
     }
   }
 }
 const field=(x,y)=>{
   if(roof)return PI*.5+.18*sin(5*x+3*y)+.069*sin(10*y+8*x);
   if(grain)return .03*sin(5*x+8*y)+.01*cos(y*60);
   if(glass)return -1.5+.22*sin(6*x+2*y)+.11*sin(10*y);
   if(!id)return .21*sin(7*x+3*y)+.09*cos(12*y-5*x);
   const X=x-.5,Y=y-C;
   const k=atan2((X/W)**3,(-Y/H)**3);
   return k+.093*sin(8*x+7*y)+.073*cos(10*y-8*x);
 };
 const count=glass?2370:grain?2220:1660;
 for(let j=0;j<count;j++){
   const x=range(-.05,1.05),y=range(-.05,1.05),q=j/count;
   const dist=((abs((x-.5)/W)**4+abs((y-C)/H)**4)**.25-1)*W;
   const a=field(x,y)+range(-.078,.078),len=range(.087,.268)*(1.3-.6*q)*(grain?1.54:1);
   const bend=sin(field(x+.46*len*cos(a),y+.46*len*sin(a))-field(x-.46*len*cos(a),y-.46*len*sin(a)));
   let color=pick(q<.15?shade:plaster);
   if(roof)color=tint(pick(shade),pick(azure),rnd());
   else if(grain)color=tint([190,185,173],rnd()<.7?[233,234,217]:[96,105,144],rnd()*.85);
   else if(glass)color=rnd()<.77?pick(warm):pick(rgb('fbec92 fffec4 fff192 fed642'));
   else if(id){
     const halo=sat(1.09-dist*4.42);
     if(lit){
       color=tint(color,pick(reflection),sat(halo*1.6));
       color=tint(color,pick(warm),sat(1.03-dist*7.9)*(.5+.5*rnd()));
       if(id===5)color=tint(color,pick(reflection),.33);
     }else color=tint(color,pick(shade),sat(halo*.83));
   }
   if(!glass&&!grain&&rnd()<.074)color=tint(color,pick(rnd()<.52?reflection:shade),.78);
   const L=N*len,w=range(.017,.065)*N*(1.22-q*.8)*(grain?.52:1);
   drag(x*N-L*.5*cos(a),y*N-L*.5*sin(a),a,-bend+range(-.37,.37),L,w,color,range(1.1,3.8));
 }
 // Light catches the raised flank. Along the outer joins the base colour
 // returns to a common blue. Individual hairlines remain continuous inside.
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const p=y*N+x,l=Z[p-(x?1:0)],r=Z[p+(x<N-1?1:0)],t=Z[p-(y?N:0)],b=Z[p+(y<N-1?N:0)];
   const d=(b-t)*.41+(r-l)*.33;
   const edge=sat(min(x,y,N-x,N-y)/45),body=glass||grain||roof?1:.19+.81*edge;
   const crest=(glass?12:42)*sat(d*1.21)**2,light=(1+.46*Math.tanh(d*.91))*(.965+.054*Z[p]);
   const tooth=(rnd()-.5)*8+1.25*sin(y*1.5)+1.2*sin(x*1.54);
   for(let c=0;c<3;c++)img.data[4*p+c]=mix([83,106,149][c],B[3*p+c]*light+crest,body)+tooth;
   img.data[4*p+3]=255;
 }
 g.putImageData(img,id%3*N,floor(id/3)*N);
}
for(let i=0;i<9;i++)makeTile(i);
fs.writeFileSync('dist/assets/maison.jpg',canvas.toBuffer('image/jpeg',89));
