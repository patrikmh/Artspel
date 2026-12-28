// A final oil layer for the exact frame that came to rest. The brushes pick
// up colour from the fully lit scene, after reflection, fog and glazing.
// Store no stroke history: coming back to the same light gives the same print.
const {min,max,sqrt,sin,cos,abs,atan2,imul}=Math;
const sat=x=>min(1,max(0,x));
const pigment=[
 // reflected tint of the sky, complementary touch, difference in value
 [  6, 14,  1,  26, 13,-26, 1   ],
 [ 14,  0, 15,  30,  7,-16, .79 ],
 [ -9, 15, 14,  26, 14,-31, 1.13],
 [  5, -6, 14,  44, 13,-20, 1.08]
];
export function impression({data:d,width:w,height:h},hour=0){
 if(w<9||h<9)return;
 const pal=pigment[hour]||pigment[0],source=new Uint8ClampedArray(d);
 // Longer whispers of paint in morning mist, staccato flecks
 // in direct light and broader, loaded strokes before sunset.
 const mist=+(hour===1),sun=+(hour===2),evening=+(hour===3);
 const field=new Uint8Array(w*h),soft=new Uint8Array(w*h);
 const scale=max(.58,min(1.86,sqrt(w*h/690000)));
 let seed=127318;
 function r(){seed=(imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 // The orientation field is deliberately coarser than individual bristle
 // grooves. Small bright petals should not dictate the direction of a bank.
 for(let k=0,i=0;k<field.length;k++,i+=4)field[k]=(d[i]*3+d[i+1]*5+d[i+2]*2)*.1;
 for(let y=1;y<h-1;y++)for(let k=y*w+1;k<(y+1)*w-1;k++){
   soft[k]=(field[k]*4+field[k-1]+field[k+1]+field[k-w]+field[k+w])>>3;
 }
 // Transverse scanlines give an angled mark a wet lip, a scored body
 // and a dry fringe. Walk along the major axis so a dark stroke can't
 // have holes at 45 degrees. Coverage tests use the unpainted canvas.
 function touch(x,y,angle,len,width,curl,alpha,R,G,B,L,threshold){
   let a=cos(angle),b=sin(angle);
   const vert=abs(b)>abs(a);
   if(vert){const temp=a;a=b;b=temp}
   const side=vert?y:x,base=vert?x:y,along=vert?w:1,across=vert?1:w;
   const limit=vert?w:h,end=vert?h:w;
   const length=len*abs(a),slope=b/a,rad=width/abs(a);
   const tilt=r()-.5,hair=r()*1.7-.85,cut=r()*.68-.34;
   const left=max(-side,Math.ceil(-length)),right=min(end-side-1,length);
   for(let j=left;j<=right;j++){
     const u=j/length,v=1-u*u;
     const at=base+j*slope+curl*(v-1);
     const breadth=rad*(.45+.53*v+.31*tilt*u)+.25;
     const start=max(0,Math.ceil(at-breadth)),stop=min(limit-1,at+breadth);
     for(let q=start,k=(side+j)*along+start*across;q<=stop;q++,k+=across){
       const f=(q-at)/breadth;
       let press=min(1,(1-abs(f))*2.6+.12,v*4+.08+f*cut);
       if(press<=0)continue;
       const seam=max(0,1-abs(f-hair+.14*u)*6);
       press*=1-.56*seam;
       const gap=abs(field[k]-L);
       const mix=alpha*press*max(.094,1-gap*threshold);
       const lip=f<-.42?9:f>.55?-8:seam*9-1;
       const i=4*k;
       d[i]+=mix*(R+lip-d[i]);d[i+1]+=mix*(G+lip-d[i+1]);d[i+2]+=mix*(B+lip*.81-d[i+2]);
     }
   }
 }
 // Scumble, broken colour, then short touches of the loaded tip. Sampling
 // several gradients on either side keeps the bridge, scarf and irises intact.
 for(let layer=0;layer<3;layer++){
   const loose=layer===0,tip=layer===2;
   const step=max(1,Math.round(scale*(loose?6:tip?2.54:3.64)));
   const dxy=max(1,Math.round((loose?3.9:tip?1.32:2.37)*scale)),dy=w*dxy;
   const border=2*dxy+1;
   for(let yi=0;yi<h;yi+=step)for(let xi=0;xi<w;xi+=step){
     const x=min(w-1,xi+(r()*step|0)),y=min(h-1,yi+(r()*step|0)),k=y*w+x,i=k*4;
     const L=field[k],R=source[i],G=source[i+1],B=source[i+2];
     const sparkle=L>157&&L-soft[k]>6;
     if(tip&&!sparkle&&r()<.61)continue;
     let diff=0,cross=0,norm=0;
     if(x>=border&&x<w-border&&y>=border&&y<h-border){
       for(let j=-1;j<2;j++)for(let m=-1;m<2;m++){
         const q=k+j*dy+m*dxy;
         const gx=soft[q+dxy]-soft[q-dxy],gy=soft[q+dy]-soft[q-dy];
         diff+=gx*gx-gy*gy;cross+=2*gx*gy;norm+=gx*gx+gy*gy;
       }
     }
     const coherence=sqrt(diff*diff+cross*cross)/(norm+235);
     const wet=sat((B-R+15)*.024)*sat((y/h-.32)*3.7);
     // A loose fan of directions in the trees; broken horizontal strokes
     // interrupt the longer reflections. Where the edge is clear, follow it.
     const eddy=sin(.022*x/scale+.73*sin(.026*y/scale))+cos(.048*y/scale-.54*sin(.015*x/scale));
     let angle=atan2(-cross,-diff)*.5;
     if(r()>.26+coherence*.95)angle=r()<wet*.85?0:.91*eddy+.2;
     angle+=(r()-.5)*(.87-.64*coherence);
     const width=scale*(loose?4.16:tip?1.34:2.44)*(1+.078*mist-.12*sun+.063*evening)*(.65+.81*r());
     const len=width*(1.46+2.69*r()+wet*(.75+mist*.82+.64*evening));
     const glaze=(r()-.48)*(tip?1.44:1.04),tint=(r()-.5)*1.32;
     const value=((r()+r()-1)*(loose?18:tip?37:30)+(sparkle?17:0))*pal[6];
     const body=loose?.79:tip?.53-.083*mist+.05*sun:.78;
     const edge=tip?.005:loose?.012:.0085;
     touch(x,y,angle,len,width,(r()-.5)*width*1.52,body,
       R+value+glaze*pal[3]+tint*pal[0],G+value+glaze*pal[4]+tint*pal[1],
       B+value*.85+glaze*pal[5]+tint*pal[2],L,edge);
   }
 }
 // Thread barely shows through a thin wash. Restore fine value detail
 // from the original painted geometry without imposing hard outlines.
 for(let k=0,i=0;k<field.length;k++,i+=4){
   const fleck=(r()-.5)*7,relief=k>w&&k<field.length-w&&k%w>0?.14*(d[i+1]-d[i+1-4*w-4]):0;
   const tooth=fleck+relief;
   for(let j=i;j<i+3;j++)d[j]+=(source[j]-d[j])*.09+tooth;
 }
}
