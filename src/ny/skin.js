import * as T from 'three';
import {row,across,back,vOf,yOf,eyeX,eyeY,lipY,sculpt} from '../faces.js';
import {sat,mix,smooth,bell} from './tailor.js';
// A face as a camera would have it: pores, blood under the skin, a shave from
// this morning, and every year that has gone into it.
const {sin,cos,abs,min,max,PI,hypot,floor,sqrt,exp,pow}=Math,TAU=2*PI;
const rgb=h=>[h>>16&255,h>>8&255,h&255],to=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=(c,o=1)=>`rgba(${c.map(v=>max(0,min(255,v))|0).join()},${o})`;
// The shape itself, finer than the mesh can carry it: which way every pore
// faces, and how much sky it sees. Lines are cut into it, not drawn on it.
function form(def,size,cuts){
  const P=sculpt(def.build),n=size,X=new Float32Array(n*n*3),H=new Float32Array(n*n),X_=def.wear||{},brim=['fedora','homburg','flat','cloche','garrison'].includes(X_.hat)?1:X_.hat==='watch'||X_.hat==='baker'||X_.hat==='turban'?.5:.18;
  for(let j=0;j<n;j++){const y=min(.2675,yOf(1-(j+.5)/n));for(let i=0;i<n;i++){const a=back((i+.5)/n),k=j*n+i,p=P(a,y);X[k*3]=p[0];X[k*3+1]=y;X[k*3+2]=p[2];H[k]=hypot(p[0],p[2]-.006)}}
  const blur=(A,r)=>{let B=A;for(let pass=0;pass<2;pass++)for(const [step,line] of [[1,n],[n,1]]){const C=new Float32Array(n*n);for(let l=0;l<n;l++){let q=0;const at=t=>B[l*line+min(n-1,max(0,t))*step];for(let t=-r;t<=r;t++)q+=at(t);for(let t=0;t<n;t++){C[l*line+t*step]=q/(2*r+1);q+=at(t+r+1)-at(t-r)}}B=C}return B};
  const near_=blur(H,max(2,n*.018|0)),wide=blur(H,max(4,n*.05|0)),out=new Uint8Array(n*n*4),g=(i,j)=>cuts?cuts[(min(n-1,max(0,j))*n+min(n-1,max(0,i)))]:0;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=j*n+i,l=(j*n+max(0,i-1))*3,r=(j*n+min(n-1,i+1))*3,u=(max(0,j-1)*n+i)*3,d=(min(n-1,j+1)*n+i)*3,ax=X[r]-X[l],ay=0,az=X[r+2]-X[l+2],bx=X[u]-X[d],by=X[u+1]-X[d+1],bz=X[u+2]-X[d+2];
    let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,q=hypot(x,y,z)||1;if(!(q>1e-14)){x=X[k*3];y=.3;z=X[k*3+2];q=hypot(x,y,z)||1}x/=q;y/=q;z/=q;
    const la=hypot(ax,az)||1,lb=hypot(bx,by,bz)||1,gu=(g(i+1,j)-g(i-1,j))/max(la,1e-4),gv=(g(i,j-1)-g(i,j+1))/max(lb,1e-4);x-=(ax/la)*gu+(bx/lb)*gv;y-=(by/lb)*gv;z-=(az/la)*gu+(bz/lb)*gv;q=hypot(x,y,z)||1;
    const Y=X[k*3+1],cave=1-sat((near_[k]-H[k])*95)*.55-sat((wide[k]-H[k])*42)*.45-sat(-g(i,j)*420)*.35,cap=1-brim*.55*smooth((Y-.150)/.045),chin=1-.35*smooth((.012-Y)/.03);
    out[k*4]=127.5+127.5*x/q;out[k*4+1]=127.5+127.5*y/q;out[k*4+2]=127.5+127.5*z/q;out[k*4+3]=255*sat(.12+.88*sat(cave)*cap*chin);
  }
  // Rows run from the top, as in the picture of the skin.
  const t=new T.DataTexture(out,n,n,T.RGBAFormat,T.UnsignedByteType);t.flipY=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=8;t.needsUpdate=true;return t;
}
// How far down the hair comes, all the way round.
export function hairline(def){const man=!def.woman,rec=def.wear?.receding||0;return a=>{const q=abs(a);return q<.62?mix(.210+.030*rec,.202+.030*rec,q/.62):q<1.12?mix(.202+.030*rec,.178,(q-.62)/.5):q<1.45?mix(.178,man?.104:.130,(q-1.12)/.33):q<1.72?mix(man?.104:.130,.138,(q-1.45)/.27):q<1.95?mix(.138,.070,(q-1.72)/.23):man?mix(.070,.030,smooth((q-1.95)/.9)):.018}}
export function paintSkin(def,size=1024){
  const b=def.build,F=def.face||{},c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d',{willReadFrequently:true}),S=size/1024;
  let sd=[...def.id].reduce((q,k)=>q*31+k.charCodeAt(0)>>>0,7);const R=()=>((sd=Math.imul(sd,1664525)+1013904223>>>0)/4294967296);
  const old=sat((b.age-.3)/.6),man=!def.woman,base=rgb(b.skin),dark=base[0]+base[1]+base[2]<390,N=new Float32Array(4096).map(()=>R());
  const noise=(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,h=(p,q)=>N[((p&63)+(q&63)*64)];return mix(mix(h(i,j),h(i+1,j),smooth(u)),mix(h(i,j+1),h(i+1,j+1),smooth(u)),smooth(v))};
  const red=to(base,dark?[112,48,38]:[200,92,76],dark?.24:.42),pale=to(base,dark?[190,140,110]:[250,226,196],.45),blue=to(base,dark?[40,34,48]:[112,104,124],.45),deep=to(base,dark?[26,12,10]:[120,62,46],.62);
  const img=g.createImageData(size,size),d=img.data,wide=b.age===0?1.09:1,hair=rgb(b.hair);
  for(let j=0;j<size;j++){
    const y=yOf(1-j/size),W=max(.003,row(min(.267,max(-.02,y)),1))*wide;
    for(let i=0;i<size;i++){
      const a=back(i/size),x=W*sin(a),X=abs(x),f=smooth((cos(a)+.2)/.5);let q=base;
      const cheek=bell(X-.048,.019)*bell(y-.105,.019),nose=bell(x,.012)*bell(y-.1,.013),chin=bell(x,.016)*bell(y-.014,.013),ear=bell(abs(abs(a)-PI/2),.22)*bell(y-.12,.04);
      const t1=noise(x*260+31,y*260),t2=noise(x*900+7,y*900+90),t3=noise(x*70+3,y*70+50);
      q=to(q,red,f*sat(.52*cheek*(F.blush??1)+.55*nose*(F.nose??1)+.22*chin+.4*ear+.10*t3));
      q=to(q,pale,f*sat(.34*bell(y-.2,.03)*bell(x,.05)+.30*bell(x,.005)*bell(y-.13,.03)+.18*bell(X-.05,.014)*bell(y-.125,.009)));
      const socket=bell(X-eyeX,.021)*bell(y-eyeY-.006,.015),under=bell(X-eyeX,.017)*bell(y-.1255,.006);
      q=to(q,deep,f*sat(.44*socket+.16*under*(1+old)));q=to(q,blue,f*sat(.30*under*(.6+old)+.16*socket));
      // Beard under the skin.
      if(man&&!F.smooth&&b.age>0){const zone=smooth((.078-y)/.02)*smooth((y+.02)/.012)*(1-smooth((.022-X)/.004)*smooth((.066-y)/.004)*smooth((y-.046)/.004))+bell(y-.077,.0085)*smooth((.026-X)/.006)+smooth((X-.062)/.012)*smooth((.115-y)/.02)*smooth((y-.02)/.03);q=to(q,to(blue,hair,.35),f*sat(zone)*(F.stubble??.30)*(.7+.6*t2))}
      const crease=f*(.55*bell(X-.0118*(b.nose||1)-.0055,.0026)*bell(y-.0955,.007)+.5*bell(y-lipY,.0012)*smooth((.024-X)/.005)+.30*bell(y-.0405,.0035)*bell(x,.015));q=to(q,deep,sat(crease));
      const k=(.90+.16*t1*.5+.10*t2*.5+.10*t3*.5)*(1-.16*smooth((abs(a)-1.6)/.8));const o=(j*size+i)*4;d[o]=q[0]*k;d[o+1]=q[1]*k;d[o+2]=q[2]*k;
      // The fourth number is how much the skin shines.
      d[o+3]=255*sat(.42+.40*f*(bell(x,.02)*smooth((y-.09)/.02)+bell(x,.014)*bell(y-.1,.012))+.2*t2-.2*old);
    }
  }
  // Alpha carries the shine, so everything below is drawn on a copy without it.
  const shine=new Uint8Array(size*size);for(let i=0;i<shine.length;i++){shine[i]=d[i*4+3];d[i*4+3]=255}g.putImageData(img,0,0);
  const px=(x,y)=>{const w=max(.01,row(y,1))*wide,a=Math.asin(max(-.98,min(.98,x/w)));return [across(a)*size,(1-vOf(y))*size]};
  const kc=document.createElement('canvas'),kn=size>=1024?640:384;kc.width=kc.height=kn;const kg=kc.getContext('2d',{willReadFrequently:true}),kS=kn/size;kg.fillStyle='#808080';kg.fillRect(0,0,kn,kn);kg.lineCap='round';
  const cut=(pts,w,o,up=false)=>{for(const [m,q] of [[3.2,.22],[1.9,.34],[1,.5]])for(let i=1;i<pts.length;i++){const u=(i-.5)/(pts.length-1),k=mix(.25,1,sin(u*PI)),A=px(...pts[i-1]),B=px(...pts[i]);kg.strokeStyle=up?`rgba(255,255,255,${o*q})`:`rgba(0,0,0,${o*q})`;kg.lineWidth=max(.7,w*S*k*m*kS);kg.beginPath();kg.moveTo(A[0]*kS,A[1]*kS);kg.lineTo(B[0]*kS,B[1]*kS);kg.stroke()}};
  const line=(pts,w,col,o,taper=.2)=>{for(let i=1;i<pts.length;i++){const u=(i-.5)/(pts.length-1),k=mix(taper,1,sin(u*PI));g.strokeStyle=css(col,o);g.lineWidth=max(.5,w*S*k);g.beginPath();g.moveTo(...px(...pts[i-1]));g.lineTo(...px(...pts[i]));g.stroke()}},curve=(f,n=14)=>Array.from({length:n+1},(_,i)=>f(i/n));g.lineCap='round';g.lineJoin='round';
  const groove=(f,w,o)=>{line(curve(f),w*2.0,deep,o*.22);line(curve(f),w*.8,to(deep,[20,8,6],.4),o*.42);cut(curve(f),w*1.5,min(1,o*1.5))};
  const L=(F.lines??1)*old;
  if(L>.05){
    for(let i=0;i<4;i++)groove(q=>[(2*q-1)*(.047-.004*i),.183+.0098*i+.0026*sin(q*6+i*2)-.004*(2*q-1)**2],2.2,.34*L);
    for(const s of [-1,1]){groove(q=>[s*(.0175+.0165*q+.0026*sin(q*PI)),.0985-.047*q],3.4,.62*L);groove(q=>[s*(.0265+.0028*q),lipY-.002-.021*q],2.6,.42*L);for(let i=0;i<5;i++)groove(q=>[s*(.0545+.017*q),.1435-.0036*i+(.0085-.0055*i)*q],1.6,.40*L);for(let i=0;i<3;i++)groove(q=>[s*(eyeX-.013+.028*q),.1285-.0036*i-.0032*sin(q*PI)],1.7,.40*L);
      groove(q=>[s*(.0045+.001*q),.157+.017*q],2,.36*L);groove(q=>[s*(.048+.010*q),.092-.045*q],2,.26*L)}
    groove(q=>[(2*q-1)*.03,-.002+.004*(2*q-1)**2],2.4,.3*L);
    for(let i=0;i<26*L;i++){const x=(R()-.5)*.13,y=.02+.22*R(),r=(.8+2.4*R())*S,[u,v]=px(x,y);g.fillStyle=css(to(base,[110,64,40],.6),.16+.2*R());g.beginPath();g.ellipse(u,v,r*1.3,r,R()*3,0,TAU);g.fill()}
  }
  // The hair does not begin along a line: it thins out over the skin.
  if(def.wear?.hair!=='bald'){const edge=hairline(def),n=man?1500:900;for(let i=0;i<n;i++){const a=(R()*2-1)*2.1,y0=edge(a)+.006*R(),l=.004+.010*R()*R(),lean=(R()-.5)*.10+(abs(a)>1.1?.0:.06*Math.sign(a)),w=max(.01,row(min(.26,y0),1))*wide,at=(q,y)=>[across(q)*size,(1-vOf(y))*size],p=at(a,y0),r=at(a+lean,y0-l);g.strokeStyle=css(to(hair,[0,0,0],.3*R()),.30+.30*R());g.lineWidth=max(.6,1.3*S);g.beginPath();g.moveTo(...p);g.lineTo(...r);g.stroke();void w}}
  if(F.freckles)for(let i=0;i<150;i++){const s=R()<.5?-1:1,x=s*(.008+.05*R()),y=.108+.03*(R()+R()-1),r=(.6+1.2*R())*S,[u,v]=px(x,y);g.fillStyle=css(to(base,[150,78,44],.7),.25+.3*R());g.beginPath();g.arc(u,v,r,0,TAU);g.fill()}
  // Eyes: wet white with a shadow from the lid, two lids, real lashes.
  for(const s of [-1,1]){
    const w=.0152*(man?1:1.05),h=(man?.0060:.0070)*(1-.16*old)*(F.eyes??1),E=eyeX,top=q=>[s*(E+w*(2*q-1)),eyeY+h*sin(q*PI)**.72*(1+.16*(q-.5))-.0011*(1-q)],low=q=>[s*(E+w*(2*q-1)),eyeY-h*.66*sin(q*PI)**.85-.0011*(1-q)];
    g.save();g.beginPath();curve(top).forEach((p,i)=>g[i?'lineTo':'moveTo'](...px(...p)));curve(low).reverse().forEach(p=>g.lineTo(...px(...p)));g.closePath();const [ex,ey]=px(s*E,eyeY),ew=px(s*E+w,eyeY)[0]-ex,G=g.createRadialGradient(ex,ey,1,ex,ey,abs(ew)*1.05);G.addColorStop(0,'#e9e3da');G.addColorStop(.6,'#d6cdc2');G.addColorStop(1,'#a88a80');g.fillStyle=G;g.fill();g.clip();
    for(let i=0;i<7;i++){const q=R(),x0=s*(E+w*(R()<.5?-1:1)*(.55+.4*R()));line([[x0,eyeY+(R()-.5)*h],[x0-s*.003*(q-.5),eyeY+(R()-.5)*h]],1,[176,72,60],.22+.2*old,.5)}
    g.strokeStyle=css([44,28,28],.45);g.lineWidth=7*S;g.beginPath();curve(top).forEach((p,i)=>g[i?'lineTo':'moveTo'](...px(p[0],p[1]-.0006)));g.stroke();g.restore();
    cut(curve(q=>{const p=top(q);return [p[0]+s*.0007,p[1]+.0046+.0014*sin(q*PI)-.0010*old]}),4.2,.9);cut(curve(q=>{const p=top(q);return [p[0],p[1]+.0010]}),3.4,.8,true);cut(curve(q=>{const p=low(q);return [p[0],p[1]-.0010]}),3.0,.7,true);cut(curve(q=>{const p=low(q);return [p[0]+s*.001,p[1]-.0062-.0012*sin(q*PI)]}),4.0,.30+.45*old);
    line(curve(low),3,to(red,[190,90,80],.4),.55,.4);line(curve(top),man?4.6:6.4,[26,16,14],.9,.45);line(curve(q=>{const p=top(q);return [p[0]+s*.0007,p[1]+.0044+.0014*sin(q*PI)-.0010*old]}),3.4,deep,.72);
    const [tx,ty]=px(s*(E-w*.96),eyeY-.0011);g.fillStyle=css([186,96,84],.9);g.beginPath();g.ellipse(tx,ty,4*S,3*S,0,0,TAU);g.fill();
    for(let i=0;i<(man?16:26);i++){const q=.08+.88*i/(man?16:26),p=top(q),l=(man?.0022:.0042)*(.6+.6*q);line([p,[p[0]+s*l*.35*(q-.2),p[1]+l*.7],[p[0]+s*l*(q-.1),p[1]+l]],1.5,[22,14,12],.85,.9)}
    if(F.shadow)line(curve(q=>{const p=top(q);return [p[0],p[1]+.0028]}),9,rgb(F.shadow),.3);
    // The brow, hair by hair.
    const B=rgb(b.brow||b.hair),n=(F.brows??1)*(man?120:70),thick=(man?.0062:.0034)*(F.brows??1);for(let i=0;i<n;i++){const q=R(),x0=s*(.0125+.043*q),arch=.1595+(F.arch??.0066)*sin(min(1,q*1.2)*PI*.66)-.006*q*q,y0=arch+(R()-.5)*thick*(1-.55*q),l=(.0062-.002*q)*(man?1.1:.8)*(1+.5*old*R());line([[x0,y0],[x0+s*l*(.35+.4*q),y0+l*(.55-.55*q)],[x0+s*l*(.85+.25*q),y0+l*(.62-.95*q)]],1.7,to(B,[0,0,0],.3*R()),.62,.8)}
  }
  const NN=b.nose||1;for(const s of [-1,1]){const [u,v]=px(s*.0070*NN,.0913);g.fillStyle=css([44,16,14],.72);g.beginPath();g.ellipse(u,v,7*S,3.4*S,s*-.25,0,TAU);g.fill()}
  // Lips with the fine grooves they have.
  const lip=rgb(F.lips||(man?dark?0x7a4038:0xa8604e:dark?0x9a3a38:0xb8483e)),half=.0212*(man?1.03:.98)*(F.mouth??1),um=man?.0034:.0046,lm=man?.0052:.0066,o=F.lips&&!man?.92:.62;
  const upper=q=>{const t=2*q-1;return [t*half,lipY+um*(1-abs(t)**2.2)*(1-.28*exp(-((t/.16)**2)))]},lower=q=>{const t=2*q-1;return [t*half*.96,lipY-lm*(1-abs(t)**2.4)]},seam=q=>[(2*q-1)*half,lipY+.0009*cos((2*q-1)*4.4)*(1-abs(2*q-1))-(F.sour??.0006)*abs(2*q-1)];
  for(const [f,k] of [[upper,.82],[lower,1.05]]){g.beginPath();curve(seam,24).forEach((p,i)=>g[i?'lineTo':'moveTo'](...px(...p)));curve(f,24).reverse().forEach(p=>g.lineTo(...px(...p)));g.closePath();g.fillStyle=css(lip.map(v=>v*k),o);g.fill()}
  for(let i=0;i<60;i++){const q=.06+.88*R(),p=lower(q),m=seam(q);line([[p[0],mix(p[1],m[1],.1)],[p[0],mix(p[1],m[1],.85)]],1.2,R()<.5?to(lip,[255,220,200],.3):to(lip,[40,10,10],.4),.16,.6)}
  cut(curve(seam,24),4.6,1);cut(curve(q=>{const p=upper(q);return [p[0],p[1]+.0002]},24),2.4,.7,true);cut(curve(q=>{const p=lower(q);return [p[0],p[1]-.0006]},24),2.6,.45);for(const s of [-1,1])cut(curve(q=>[s*(.0030+.0010*q),.0705+.0125*q]),2.6,.42,true);cut(curve(q=>[0,.0705+.0135*q]),3.4,.42);
  line(curve(q=>[(2*q-1)*half*.5,lipY-lm*.55]),5,to(lip,[255,214,196],.55),.18);line(curve(seam,24),3.4,[52,16,18],.92,.5);
  // Read the cuts back as depth, and add the grain of the skin.
  const kd=kg.getImageData(0,0,kn,kn).data,cuts=new Float32Array(kn*kn);for(let j=0;j<kn;j++){const y=yOf(1-j/kn);for(let i=0;i<kn;i++){const k=j*kn+i,a=back(i/kn),W=max(.003,row(min(.267,max(-.02,y)),1)),x=W*sin(a);cuts[k]=(kd[k*4]/128-1)*.0013+(noise(x*1500+5,y*1500)-.5)*.00016*(1+.8*old)+(noise(x*420+9,y*420)-.5)*.00017*(1+old)}}
  const e=g.getImageData(0,0,size,size),q=e.data;for(let i=0;i<shine.length;i++)q[i*4+3]=max(40,shine[i]);
  // Straight into the card, since a canvas would multiply the shine away.
  const t=new T.DataTexture(new Uint8Array(q.buffer),size,size,T.RGBAFormat,T.UnsignedByteType);t.flipY=true;t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=8;t.needsUpdate=true;t.userData={form:form(def,kn,cuts)};return t;
}
const irises=new Map();
export function iris(hex){
  if(irises.has(hex))return irises.get(hex);const n=128,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),C=rgb(hex),m=n/2;
  g.beginPath();g.arc(m,m,m*.9,0,TAU);g.clip();const q=g.createRadialGradient(m,m,4,m,m,m*.9);q.addColorStop(0,css(to(C,[150,110,60],.45)));q.addColorStop(.55,css(C));q.addColorStop(.86,css(C.map(v=>v*.55)));q.addColorStop(1,css([16,14,16]));g.fillStyle=q;g.fillRect(0,0,n,n);
  for(let i=0;i<110;i++){const a=i/110*TAU+.03*sin(i*7),r=m*(.34+.1*sin(i*3.1));g.strokeStyle=css(i%3?to(C,[235,225,200],.35):C.map(v=>v*.4),.4);g.lineWidth=1.3;g.beginPath();g.moveTo(m+cos(a)*r,m+sin(a)*r);g.lineTo(m+cos(a+.05)*m*.82,m+sin(a+.05)*m*.82);g.stroke()}
  g.fillStyle='#070608';g.beginPath();g.arc(m,m,m*.36,0,TAU);g.fill();const s=g.createLinearGradient(0,0,0,n*.5);s.addColorStop(0,'#0008');s.addColorStop(1,'#0000');g.fillStyle=s;g.fillRect(0,0,n,n*.5);
  g.fillStyle='#fffdf4';g.beginPath();g.ellipse(m*.72,m*.66,m*.13,m*.10,-.5,0,TAU);g.fill();g.fillStyle='#fffdf455';g.beginPath();g.ellipse(m*1.3,m*1.34,m*.10,m*.07,-.5,0,TAU);g.fill();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;irises.set(hex,t);return t;
}
