// Final paint layer for browsers without WebGL. Each frame starts from the
// unmodified raster. The brush field is fixed so colour never swims at rest.
let paper,source;

// An embossed, tileable field of individual brush impressions. The cold
// pass builds it once, using a seed independent of the rest of the game.
function makePaper(){
 const values=new Int8Array(256*256);
 let seed=5117;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>24);
 for(let i=0;i<2600;i++){
   const x=r(),y=r(),length=5+(r()>>4),size=2+(r()>>6);
   const shift=(r()-128)*.002,curvature=(r()-128)*.019,dye=(r()-128)*.19;
   for(let j=0;j<length;j++){
     const u=j/length,v=u*(1-u)*4;
     const a=y+shift*j+curvature*v,half=size*(.28+v*.74);
     for(let k=Math.ceil(a-half);k<a+half;k++){
       const d=(a-k)/half;
       const t=k*256+((x+j)&255);
       const relief=d>.59?24:d<-.58?-19:d>.29?7:d<-.25?-5:2;
       values[t&65535]=(relief+dye+((r()-128)*.042))*(.36+.64*v)
     }
   }
 }
 return values
}

function oil(d,a,w,h,t){
 if(!paper)paper=makePaper();
 const length=w*h*4,row=w*4;
 for(let y=0,i=0;y<h;y++){
   const phase=7*Math.sin(y*.067)+2*Math.cos(y*.17);
   const iy=y-(y&1);
   let vx=0,vy=0,step=0,pressure=0;
   for(let x=0;x<w;x++,i+=4){
     // A shared direction across each tuft keeps single pixels of
     // pigment from turning into distracting high-frequency speckle.
     if((x&1)===0){
       const ix=iy*row+x*4;
       const u=x>=2?ix-8:ix,r=x+2<w?ix+8:ix;
       const b=ix+row*2<length?ix+row*2:ix,f=iy>=2?ix-row*2:ix;
       const dx=a[r+1]-a[u+1],dy=a[b+1]-a[f+1];
       const ax=Math.abs(dx),ay=Math.abs(dy);
       vx=ax>ay*2?0:1;
       vy=ay>ax*2?0:dx*dy<0?1:-1;
       step=vx*4+vy*row;
       pressure=1-.003*Math.min(180,ax+ay);
     }
     const u=x?i-4:i,f=y?i-row:i;
     const key=vx?((x+phase)&255)+(((y+x*(.19-vy))&255)<<8):((y+x*.08)&255)+((x&255)<<8);
     const off=x===0||x===w-1||y===0||y===h-1?0:step;
     const g=a[i+1],R=a[i],B=a[i+2];
     const blue=Math.max(0,Math.min(1,(B-R)*.014));
     const gold=Math.max(0,Math.min(1,(R-B)*.013));
     const plough=.18*(g-a[u+1])+.11*(g-a[f+1]);
     const tooth=paper[key]*pressure;
     const light=(plough*.39+tooth)*(.42+.004*Math.min(140,g))-.055*Math.max(0,125-g);
     const cloud=.27;
     d[i]=R+t*(light+(a[i-off]+a[i+off]-2*R)*cloud+gold*10-blue*6);
     d[i+1]=g+t*(light+(a[i-off+1]+a[i+off+1]-2*g)*cloud+gold*11+blue*1.6);
     d[i+2]=B+t*(.81*light+(a[i-off+2]+a[i+off+2]-2*B)*cloud+blue*5-gold*9);
   }
 }
}

function reflection(d,a,w,h,t){
 if(!paper)paper=makePaper();
 for(let y=0,i=0;y<h;y++){
   const phase=3*Math.sin(y*.12)+2*Math.cos(y*.29);
   for(let x=0;x<w;x++,i+=4){
     const k=((x+phase)&255)+(((y+.13*x)&255)<<8);
     const ripple=paper[k],wash=paper[((y-x*.12)&255)+(((x+y*.22)&255)<<8)];
     const dx=wash>>3,dy=ripple>>3;
     // Lay short horizontal touches over longer downward reflections.
     const sample=x>8&&x<w-9&&y>8&&y<h-9?i+4*(dx+w*dy):i;
     const j=x+3<w?i+12:i,l=x>2?i-12:i;
     const R=a[i],g=a[i+1],B=a[i+2];
     const light=Math.max(0,Math.min(1,(g-57)*.007));
     const layer=.54-Math.min(.32,Math.abs(a[sample+1]-g)*.0026);
     const violet=.61*wash+.09*ripple;
     const pale=light*17-11;
     const water=Math.max(0,Math.min(1,(B-R+7)*.017));
     // Overcast light softens the violets, with flecks of reflected
     // yellow in the last, horizontal strip of paint.
     const glint=Math.max(0,ripple-21)*.78;
     d[i]=R+t*((a[sample]-R)*layer+(a[j]+a[l]-2*R)*.076+pale+violet+3+glint);
     d[i+1]=g+t*((a[sample+1]-g)*layer+(a[j+1]+a[l+1]-2*g)*.076+pale+ripple*.49+4+water*4+glint);
     d[i+2]=B+t*((a[sample+2]-B)*layer+(a[j+2]+a[l+2]-2*B)*.076+pale*.63+.74*violet+.15*ripple+water*6);
   }
 }
}

function winter(d,a,w,h,t){
 if(!paper)paper=makePaper();
 const row=w*4;
 for(let y=0,i=0;y<h;y++){
   const grain=Math.imul(y,1685820689);
   for(let x=0;x<w;x++,i+=4){
     const R=a[i],g=a[i+1],B=a[i+2];
     const l=(2*R+5*g+B)*.125;
     const f=y?i-row:i,b=y+1<h?i+row:i,r=x+1<w?i+4:i,u=x?i-4:i;
     const edge=a[f+1]+a[b+1]+a[r+1]+a[u+1]-4*g;
     // Ink pools in the underside of branches and window frames.
     const ink=Math.min(19,Math.max(0,edge*.084));
     const snow=Math.max(0,Math.min(1,(l-142)*.013));
     const haze=Math.min(1,l*.01)*(1-snow);
     const hatch=paper[(x&255)+(((y+.14*x)&255)<<8)];
     const wood=((Math.imul(x,15118931)^grain)>>>24)*.025-3.2;
     const tooth=wood+hatch*.21;
     const ochre=Math.max(0,Math.min(1,(R-B)*.017))*(1-snow);
     const veil=tooth-ink*(1-snow)+.064*edge-(1-snow)*4;
     d[i]=R+t*(veil+2-8*haze+.079*(l-R)+11*ochre);
     d[i+1]=g+t*(veil+2+4*haze+.078*(l-g)-3*snow);
     d[i+2]=B+t*(veil+5*haze+2*snow+.117*(l-B)-10*ochre);
   }
 }
}

function enamel(d,a,w,h,t){
 const row=w*4;
 for(let y=0,i=0;y<h;y++){
   const warp=y%3===0?1.26:-.83;
   for(let x=0;x<w;x++,i+=4){
     const R=a[i],g=a[i+1],B=a[i+2];
     const thread=(x%4===0?-3.2:.69)+warp+((x+y)&1);
     // Glaze the primary blocks separately, leaving the unpainted linen
     // between them warm and the player's black outline undisturbed.
     const white=Math.max(0,Math.min(1,(Math.min(R,g,B)-112)*.01));
     const l=x?i-4:i,u=y?i-row:i;
     const relief=(a[l+1]+a[u+1]-2*g)*.038;
     const tone=thread-white*2+relief;
     const m=(R+g+B)/3;
     d[i]=R+t*(tone+.077*(R-m)+2*white);
     d[i+1]=g+t*(tone+.099*(g-m)-white);
     d[i+2]=B+t*(tone+.091*(B-m)-white*4);
   }
 }
}

function desert(d,a,w,h,t){
 const row=w*4;
 for(let y=0,i=0;y<h;y++){
   const dust=Math.imul(y,1010618411);
   for(let x=0;x<w;x++,i+=4){
     const R=a[i],g=a[i+1],B=a[i+2];
     const l=(R+g+g+B)*.25;
     const honey=Math.min(1,Math.max(0,(R-B+8)*.009));
     const sky=Math.min(1,Math.max(0,(B-R)*.008));
     const shade=Math.max(0,1-l*.011);
     const f=y?i-row:i,b=y+1<h?i+row:i,r=x+1<w?i+4:i,u=x?i-4:i;
     const ridge=a[f+1]+a[b+1]+a[r+1]+a[u+1]-4*g;
     const thin=.158-Math.min(.054,.00048*Math.abs(ridge));
     // The thin glaze stays sharp where sky meets rock.
     const tooth=(Math.imul(Math.imul(x,684533)^dust,775071593)>>>27)*.08-1.28;
     const distance=Math.max(0,1-Math.abs(y/h-.42)*6.7);
     const glaze=(255-l)*.043*distance;
     const dark=tooth-4.1*shade+glaze+.023*Math.min(45,Math.abs(ridge));
     d[i]=R+t*((a[r]+a[u]+a[b]+a[f]-4*R)*thin+dark+10*honey-10*sky);
     d[i+1]=g+t*(thin*ridge+dark+3*honey+4*sky);
     d[i+2]=B+t*((a[r+2]+a[u+2]+a[b+2]+a[f+2]-4*B)*thin+dark-8*honey+11*sky+9*shade+distance*4);
   }
 }
}

export function stillSoftware(screen,world,amount){
 if(!(amount>0)||!Number.isInteger(world)||world<1||world>5)return;
 const {data:d,width:w,height:h}=screen,t=Math.min(1,amount);
 if(!source||source.length!==d.length)source=new Uint8ClampedArray(d.length);
 source.set(d);
 if(world===1)oil(d,source,w,h,t);
 else if(world===2)reflection(d,source,w,h,t);
 else if(world===3)winter(d,source,w,h,t);
 else if(world===4)enamel(d,source,w,h,t);
 else desert(d,source,w,h,t);
}
