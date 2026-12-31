import * as T from 'three';
import {Paste,pasteMaterial,dice,wander} from './pastose.js';
// Faces after his own: a modelled head, and over it a few thousand short
// touches that follow the form. Green in the shadows, pale chrome in the
// light, contours in red-brown and Prussian blue, and eyes that look at you.
const {sin,cos,abs,min,max,exp,PI,hypot,floor,sqrt,atan2}=Math,TAU=2*PI;
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>sat(x)**2*(3-2*sat(x));
const bell=(x,s)=>exp(-((x/s)**2));
// Height above the chin, half width, half depth, centre.
const rows=[[-.021,.004,.006,.045],[-.014,.026,.034,.036],[.004,.044,.06,.026],[.03,.063,.078,.016],[.062,.0755,.088,.01],[.1,.083,.094,.004],[.15,.0855,.098,0],[.2,.082,.095,-.004],[.236,.066,.079,-.008],[.258,.038,.046,-.01],[.268,.004,.006,-.01]];
function row(y,k){
  let i=1;while(i<rows.length-2&&y>rows[i+1][0])i++;
  const [a,b,c,d]=[rows[i-1],rows[i],rows[i+1],rows[min(rows.length-1,i+2)]],u=sat((y-b[0])/(c[0]-b[0]));
  const m0=(c[k]-a[k])/(c[0]-a[0])*(c[0]-b[0]),m1=(d[k]-b[k])/(d[0]-b[0])*(c[0]-b[0]);
  return b[k]*(2*u**3-3*u*u+1)+m0*(u**3-2*u*u+u)+c[k]*(3*u*u-2*u**3)+m1*(u**3-u*u);
}
const eyeX=.0335,eyeY=.1405,lipY=.0565;
// Vincent's own proportions, measured off the self-portrait of September 1889:
// a long nose, a mouth set low, eyes far apart, a high forehead, thin jaws.
const own=[[-.024,-.037],[0,-.011],[.0385,.0265],[.0565,.0445],[.0915,.0785],[.1,.0875],[.1405,.1405],[.1605,.1568],[.17,.1675],[.205,.211],[.24,.254],[.268,.287]];
function through(list,v,i,o){
  let k=0;while(k<list.length-2&&v>list[k+1][i])k++;
  const slope=j=>{const a=list[max(0,j-1)],b=list[min(list.length-1,j+1)];return (b[o]-a[o])/(b[i]-a[i])},a=list[k],b=list[k+1],h=b[i]-a[i],u=(v-a[i])/h;
  if(u<0||u>1)return (u<0?a:b)[o]+(v-(u<0?a:b)[i])*slope(u<0?k:k+1);
  return a[o]*(2*u**3-3*u*u+1)+h*slope(k)*(u**3-2*u*u+u)+b[o]*(3*u*u-2*u**3)+h*slope(k+1)*(u**3-u*u);
}
const spread=(X,y)=>(1+.10*smooth((.078-X)/.042))*(1-.085*smooth((.075-y)/.06)-.03*smooth((y-.17)/.05));
export const place=(b,x,y)=>b.own?[x*spread(abs(x),y),through(own,y,0,1)]:[x,y];
export function unplace(b,x,y){if(!b.own)return [x,y];const Y=through(own,y,1,0);let X=x;for(let i=0;i<6;i++)X=x/spread(abs(X),Y);return [X,Y]}
// Where his beard begins: from the ear down over the cheek to the corners of
// the mouth, with the lower lip left bare.
export const bearded=(X,y)=>smooth((mix(.060,.116,sat((X-.022)/.055)**1.25)-y)/.006)*(1-smooth((.0235-X)/.004)*smooth((y-.0405)/.003))+smooth((.036-X)/.005)*smooth((y-.0615)/.003)*smooth((.0865-.012*sat(X/.034)**2-y)/.004);
// One head. Age, build, nose and sex push the same landmarks around.
export {row,across,back,vOf,yOf,eyeX,eyeY,lipY};
export function sculpt(b){
  const old=smooth((b.age-.35)/.4),kid=b.age===0,plump=sat((b.w-1)*3.4),thin=sat((1-b.w)*5),man=!b.skirt||b.hat==='hood',N=(b.nose||1)*(kid?.62:1),wide=kid?1.09:1;
  return (a,y)=>{
    const W=max(.002,row(y,1))*wide*(1+plump*.1*bell(y-.05,.05)-thin*.05*bell(y-.06,.05)),D=max(.003,row(y,2)),zc=row(y,3);
    const x=W*sin(a),X=abs(x),front=smooth((cos(a)+.12)/.55);let r=0;
    const down=sat((.152-y)/.054),tip=.1-.004*old,wide_=mix(.0085,.0145,down**2);
    r+=N*bell(x,wide_)*(y>tip?mix(.0045,.0265,down**1.15)*smooth((.166-y)/.02):.0265*bell(y-tip,.0085));
    r+=.0085*N*bell(X-.0135,.006)*bell(y-.0955,.0065);
    r+=(man?.0062:.0035)*bell(y-.1635,.0075)*smooth((.066-X)/.025)*(1-.4*bell(x,.01));
    r-=.0105*bell(X-eyeX,.0185)*bell(y-eyeY,.0125);r+=.0062*bell(X-eyeX,.0115)*bell(y-eyeY,.0078);
    r+=(.0058+.004*plump+(kid?.004:0))*bell(X-.05,.02)*bell(y-(kid?.092:.112),.021);
    r-=(.0062*old*(1-plump)+.004*thin)*bell(X-.049,.016)*bell(y-.072,.02);
    r-=.0032*old*bell(X-mix(.036,.0205,sat((y-.055)/.036)),.0045)*smooth((y-.045)/.012)*smooth((.098-y)/.012);
    const mouth=smooth((.0305-X)/.012);r+=mouth*(.0058*bell(y-.0632,.0045)*(1-.3*bell(x,.004))+.0072*bell(y-.0495,.0055)-.0022*bell(y-lipY,.0022));
    r-=.003*bell(y-.0385,.006)*bell(x,.02);r+=(man?.0088:.0055)*bell(x,.019)*bell(y-.013,.014);
    r+=.0035*bell(y-.205,.03)*bell(x,.05);
    r-=.004*bell(X-.079,.012)*bell(y-.175,.02);
    if(b.own){
      r+=.0052*bell(y-.1605,.0068)*smooth((.064-X)/.02)-.0046*bell(X-.029,.016)*bell(y-.1455,.0095);
      r+=.0060*bell(X-.057,.013)*bell(y-.119,.011)-.0075*bell(X-.052,.015)*bell(y-.080,.018);
      r+=.0042*bell(x,.0075)*bell(y-.134,.011)+.0030*bell(x,.010)*bell(y-.110,.014);
      r+=.0040*bell(x,.042)*bell(y-.208,.028)-.0030*bell(x,.006)*bell(y-.1615,.005);
      const p=place(b,x,y);return [p[0],p[1],zc+D*cos(a)+r*front];
    }
    // Whoever needs a face of their own brings the difference along.
    if(b.mould)r+=b.mould(x,y,X);
    return [x,y,zc+D*cos(a)+r*front];
  };
}
const across=a=>.5+.5*Math.sign(a)*(abs(a)/PI)**.74,back=u=>{const q=2*u-1;return Math.sign(q)*abs(q)**(1/.74)*PI};
const yOf=v=>-.024+v*.296,vOf=y=>(y+.024)/.296;
const rgb=h=>[h>>16&255,h>>8&255,h&255],tint=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t),css=(c,o=1)=>`rgba(${c.map(q=>max(0,min(255,q))|0).join(',')},${o})`;

// Which way the brush goes: round the eyes, down the nose and the cheeks,
// slantwise over the forehead, along the jaw towards the chin.
function way(a,y){
  const x=row(y,1)*sin(a),X=abs(x),s=x<0?-1:1;let vx=.34*s+.25,vy=1;
  if(y>.17){vx=.55+.9*sin(a);vy=1.05}
  const dx=(X-eyeX)/.024,dy=(y-eyeY)/.017,e=exp(-(dx*dx+dy*dy)*.42);vx=mix(vx,-dy*s*1.2,e*1.15);vy=mix(vy,dx*1.1+.01,e*1.15);
  if(X<.013&&y>.092&&y<.155){vx=.1*s;vy=1}
  if(y<.09){const j=smooth((.09-y)/.06)*smooth((X-.018)/.03);vx=mix(vx,-1.05*s,j);vy=mix(vy,.75,j);const m=bell(x,.03)*bell(y-lipY,.02);vx=mix(vx,1.2,m);vy=mix(vy,-.35*s*X/.02,m)}
  return atan2(-vy,vx);
}
// The same face once more, in paint one could touch. The colours are read off
// the picture of it, the eyes, the brows and the mouth are left alone.
function relief(def,canvas,P,wide){
  const n=canvas.width,d=canvas.getContext('2d').getImageData?.(0,0,n,n)?.data;if(!d)return null;
  const r=dice([...def.id].reduce((q,c)=>q*37+c.charCodeAt(0)>>>0,11)),out=new Paste(r()*1e6|0),c=new T.Color(),own=!!def.build.own;out.r=r;
  const read=(a,y,out)=>{const i=min(n-3,max(2,across(a)*n|0)),j=min(n-3,max(2,(1-vOf(y))*n|0));let R=0,G=0,B=0;for(const [p,q] of [[0,0],[2,1],[-2,-1],[1,-2],[-1,2]]){const k=((j+q)*n+i+p)*4;R+=d[k];G+=d[k+1];B+=d[k+2]}return out.setRGB(R/1275,G/1275,B/1275,T.SRGBColorSpace)};
  const out_=(a,y)=>{const e=.03,f=.003,p=P(a,y),q=P(a+e,y),s=P(a,min(.266,y+f)),u=q.map((v,i)=>v-p[i]),w=s.map((v,i)=>v-p[i]),m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=hypot(...m)||1,z=m[0]*sin(a)+m[2]*cos(a)<0?-1:1;return m.map(v=>v*z/l)};
  const soft=def.build.age===0||def.build.skirt&&def.build.hat!=='hood';for(let i=0;i<920;i++){
    const a=(r()+r()-1)*2.0,y=-.012+.262*r(),W=row(y,1)*wide,X=abs(W*sin(a));if(cos(a)<-.35)continue;
    if(((X-eyeX)/.0255)**2+((y-eyeY-.0025)/.0165)**2<1||X<.030&&abs(y-lipY+.001)<.0135||own&&X>.006&&X<.062&&abs(y-.1625)<.0075||X<.021&&abs(y-.0935)<.0085)continue;
    const flat=way(a,y)+(r()-.5)*.5,bold=y>.172||X>.05||y<.03?1.32:1,L=(.022+.022*r())*bold,half=(.0033+.0030*r())*bold,p=[],q=[],bow=(r()-.5)*.5;
    for(let k=0;k<3;k++){const v=k/2-.5,D=flat+bow*v,A=a+cos(D)*L*v/max(.02,W),Y=min(.262,max(-.018,y-sin(D)*L*v)),m=out_(A,Y),s=P(A,Y),up=.0006+.0011*(i/1050);p.push(s.map((v,j)=>v+m[j]*up));q.push(m)}
    read(a,y,c);const q_=r(),kind=q_<.13?1:q_>.93?-1:0;wander(c,r,own?.62:soft?.5:.66,c);vivid(c,own?1.18:1.28);if(kind>0)c.lerp(new T.Color(1,.93,.72),.26);
    // A neighbour from across the wheel, laid in whole and not stirred.
    else if(kind<0)c.lerp(new T.Color(soft?0xe0705c:0x4f8a72),soft?.34:.42);out.touch(p,q,half*(kind>0?.6:1),c,{temper:kind>0?.8:0,seed:r()});
  }
  // He draws round what he loves: Prussian blue down the cheek and under the
  // jaw, umber beside the nose. Broken lines, never a wire.
  const edge=(f,n,half,hue,mix_)=>{for(let i=0;i<n;i++){const p=[],q=[],u0=(i+.12*r())/n,l=(.86+.25*r())/n;let A,Y;for(let k=0;k<4;k++){[A,Y]=f(u0+l*k/3);const m=out_(A,Y),s=P(A,Y);p.push(s.map((v,j)=>v+m[j]*.0019));q.push(m)}read(A,Y,c);c.lerp(new T.Color(hue),mix_);out.touch(p,q,half*(.75+.5*r()),c,{seed:r()})}};
  for(const s of [-1,1]){edge(u=>[s*(1.42-.10*u),.168-.118*u],5,.0030,s>0?0x2c4f8c:0x3f7f86,.62);if(!def.build.beard||def.build.beard==='moustache')edge(u=>[s*(1.30-1.12*u),.046-.050*u**.7],5,.0029,soft?0x7a4a6a:0x274a78,.55);
    edge(u=>[s*(.17+.055*u*u),.150-.046*u],3,.0020,s>0?0x9a4a34:0xf4c98a,.5)}
  return out.geometry();
}

// More of the colour that is already there.
const vividHSL={h:0,s:0,l:0};
const vivid=(c,k)=>{c.getHSL(vividHSL);return c.setHSL(vividHSL.h,min(1,vividHSL.s*k),vividHSL.l)};
// bare: without eyes, brows and lips, for a face that has those in relief.
export function paintFace(def,size=768,bare=false){
  const b=def.build,c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d'),P=sculpt(b);
  let seed=[...def.id].reduce((q,ch)=>q*31+ch.charCodeAt(0)>>>0,7);const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const old=smooth((b.age-.35)/.4),kid=b.age===0,man=!b.skirt||b.hat==='hood';
  const flesh=rgb(b.skin),px=(a,y)=>[across(a)*size,(1-vOf(y))*size];
  const angle=x=>{const w=row(eyeY,1);return Math.asin(max(-1,min(1,x/w)))};
  const spot=(x,y)=>px(Math.asin(max(-.98,min(.98,x/(max(.01,row(y,1))*(kid?1.09:1))))),y);
  // The ladder of colours, from the deepest shade to the light on the brow.
  const ladder=b.own?[0x2c3f2a,0x50643e,0x7d8450,0xa4945a,0xc2a868,0xdfcd96].map(rgb):[tint(rgb(0x2c3b34),flesh,.12),tint(rgb(0x5a6b45),flesh,.22),tint(rgb(0x9a9358),flesh,.4),tint(flesh,rgb(0xd99a52),.35),tint(flesh,rgb(0xf5cf8a),.45),tint(rgb(0xfff0bd),flesh,.12)];
  const soft=!b.own&&(kid||!man);if(soft){ladder[0]=tint(rgb(0x5a4a78),flesh,.30);ladder[1]=tint(rgb(0x9a6a7c),flesh,.42);ladder[2]=tint(rgb(0xc98a72),flesh,.52)}
  const tone=t=>{const q=sat(t)*(ladder.length-1),i=min(ladder.length-2,floor(q));return tint(ladder[i],ladder[i+1],q-i)};
  const L=[-.52,.5,.69];
  const light=(a,y)=>{
    const e=.02,f=.0022,p=P(a,y),q=P(a+e,y),r=P(a,min(.267,y+f)),u=q.map((v,i)=>v-p[i]),w=r.map((v,i)=>v-p[i]);
    const n=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]],l=hypot(...n)||1,s=n[2]*cos(a)+n[0]*sin(a)<0?-1:1;
    return sat(.31+.66*(n[0]*L[0]+n[1]*L[1]+n[2]*L[2])*s/l);
  };
  g.fillStyle=css(tone(.45));g.fillRect(0,0,size,size);g.lineCap='round';g.lineJoin='round';
  const S=size/768;
  function touch(x,y,dir,len,w,col,bend=0,load=1){
    const dx=cos(dir)*len/2,dy=sin(dir)*len/2,mx=x-sin(dir)*bend,my=y+cos(dir)*bend;
    const draw=(ox,oy,ww,cc,o)=>{g.strokeStyle=css(cc,o);g.lineWidth=ww;g.beginPath();g.moveTo(x-dx+ox,y-dy+oy);g.quadraticCurveTo(mx+ox,my+oy,x+dx+ox,y+dy+oy);g.stroke()};
    if(load)draw(.55*S,1.1*S,w,tint(col,[34,30,44],.42),.5);
    draw(0,0,w,col,.94);
    if(load){draw(-.22*w*sin(dir),-.22*w*abs(cos(dir))-.3*S,w*.28,tint(col,[255,248,214],.42),.62);draw(.24*w*sin(dir),.26*w*abs(cos(dir)),w*.16,tint(col,[60,44,40],.4),.45)}
  }
  for(const [n,len,w,wild] of [[1500,30,9.5,.16],[2300,21,5.4,.13],[1700,14,3.3,.1]])for(let i=0;i<n;i++){
    const u=.5+(rand()+rand()+rand()-1.5)*.62;if(u<0||u>1)continue;const a=back(u),y=-.018+rand()*.28,t=light(a,y);
    let col=tone(t+(rand()-.5)*wild*1.7);const x=row(y,1)*sin(a),X=abs(x),r=rand();
    // Broken colour: a neighbour from the other side of the wheel.
    if(t<.42&&r<.24)col=tint(col,rgb(soft?(r<.13?0x8f6fa8:0x5f86b0):r<.13?0x4f8c74:0x3f6f8f),soft?.34:.5);else if(r>(b.own?.955:.9))col=tint(col,rgb(t>.5?0xe8835a:0xa8452f),b.own?.28:.42);else if(t>.72&&r<.16)col=tint(col,[255,252,226],b.own?.3:.6);
    const blush=bell(X-.048,.02)*bell(y-(kid?.094:.104),.018)+.8*bell(x,.012)*bell(y-.1,.012)*(b.nose?1.6:.7);col=tint(col,rgb(b.nose?0xc84a35:0xd9694a),(b.own?.42:1)*min(.62,blush*(kid||!man?.52:.36)*(.6+.8*rand())));
    if(b.own){
      // Greens in every hollow, ochre on the bone, a pale fire on the brow.
      if(r>.55&&r<.74&&t<.72)col=tint(col,rgb(r<.65?0x7f9a68:0x9fb089),.5);if(bell(x+.022,.026)*bell(y-.205,.026)>.35&&r<.6)col=tint(col,rgb(0xf6e6b0),.55);
      const bare=bearded(X,y);if(bare>.25&&rand()<bare*1.2)col=tint(rgb([0x9a5a1e,0xb8691f,0x7d4a1c,0xc88430][floor(rand()*4)]),col,.16);
    }
    // Under the beard the colour of the beard already shows.
    if(b.beard&&!b.own&&y<.075&&X>.0&&y<.05+.6*X)col=tint(col,rgb(b.hair),.4);
    const [cx,cy]=px(a,y);touch(cx,cy,way(a,y)+(rand()-.5)*.38,len*S*(.65+.7*rand()),w*S*(.7+.6*rand()),col,(rand()-.5)*len*.3*S);
  }
  const line=(pts,w,col,o=.92,taper=.35)=>{for(let i=1;i<pts.length;i++){const u=(i-.5)/(pts.length-1),k=mix(taper,1,sin(u*PI));g.strokeStyle=css(col,o);g.lineWidth=w*S*k;g.beginPath();g.moveTo(...spot(...pts[i-1]));g.lineTo(...spot(...pts[i]));g.stroke()}};
  const curve=(f,n=12)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const umber=rgb(0x5b2a1f),prussian=rgb(0x1d2f4c),lash=man?tint(umber,prussian,.35):prussian;
  // Eyes. Greenish white, two heavy lids, a red thread at the inner corner.
  for(const s of [-1,1]){
    const w=.0152*(kid?1.12:1)*(man?1:1.06),h=(kid?.0088:man?.0062:.0071)*(1-.14*old)*(b.own?.98:1),E=eyeX,top=q=>[s*(E+w*(2*q-1)),eyeY+h*sin(q*PI)**.72*(1+.16*(q-.5))-.0011*(1-q)],low=q=>[s*(E+w*(2*q-1)),eyeY-h*.66*sin(q*PI)**.85-.0011*(1-q)];
    if(!bare){g.fillStyle=css(rgb(0xe9e7c6));g.beginPath();curve(top).forEach((p,i)=>g[i?'lineTo':'moveTo'](...spot(...p)));curve(low).reverse().forEach(p=>g.lineTo(...spot(...p)));g.closePath();g.fill();
    g.save();g.clip();for(let i=0;i<34;i++){const q=rand(),[x0,y0]=spot(s*(E+w*(2*q-1)),eyeY+(rand()-.5)*h*1.6);touch(x0,y0,(rand()-.5)*.8,9*S,2.6*S,tint(rgb(0xf4f0d2),rgb(q<.3?0x9fb8a0:0xb9c9c4),rand()*.75),0,0)}
    // The lid lays its shadow on the ball.
    g.strokeStyle=css(rgb(0x4e6a66),.5);g.lineWidth=5*S;g.beginPath();curve(top).forEach((p,i)=>g[i?'lineTo':'moveTo'](...spot(p[0],p[1]-.0012)));g.stroke();g.restore();
    line(curve(q=>low(q)),2.6,tint(umber,flesh,.25),.85);line(curve(q=>{const p=low(q);return [p[0],p[1]-.0026]}),2.4,tint(flesh,rgb(0xffe9b8),.55),.8);
    line(curve(q=>top(q)),5.2,lash,.96,.55);line(curve(q=>{const p=top(q);return [p[0]+s*.0006,p[1]+.0042+.0012*sin(q*PI)]}),2.7,umber,.8);line(curve(q=>{const p=top(q);return [p[0],p[1]+.0024]}),2.6,tint(flesh,rgb(0xf3d08c),.5),.8);
    if(!man||kid)for(let i=0;i<4;i++){const p=top(.72+i*.08);line([p,[p[0]+s*(.0022+.0006*i),p[1]+.0032-.0004*i]],2,prussian,.85,.8)}
    const [tx,ty]=spot(s*(E-w*.95),eyeY-.0012);touch(tx,ty,.2,6*S,3.4*S,rgb(0xc4523c),0,0)}
    // The hollow the ball lies in: a cool ring, warm towards the nose.
    else for(let i=0;i<46;i++){const a=rand()*TAU,R=.72+.5*rand(),[x0,y0]=spot(s*(E+.0205*R*cos(a)),eyeY+.002+.0145*R*sin(a));touch(x0,y0,-atan2(.0145*cos(a),-.0205*s*sin(a)),17*S,5*S,tint(rgb(soft?(sin(a)>0?0xb87a78:0xd99a86):sin(a)>0?0x6f7f5c:0x8f8a6a),flesh,.25+.45*rand()),0)}
    // Bags, crow's feet, and the green hollow by the nose.
    if(old>.2){for(let i=0;i<3;i++)line(curve(q=>[s*(E-w*.8+w*1.75*q),eyeY-h-.0036-.0024*i-.0035*sin(q*PI)],8),2.1,i%2?rgb(0x6d7a4e):umber,.5*old+.12);for(let i=0;i<4;i++)line([[s*(E+w*1.18),eyeY+.002-.0012*i],[s*(E+w*1.7+.001*i),eyeY+.0065-.0052*i]],1.9,umber,.6*old,.5)}
    for(let i=0;i<9;i++){const [x0,y0]=spot(s*(.0165+.004*rand()),.139+.018*rand());touch(x0,y0,-1.3*s+.2,12*S,3*S,tint(rgb(0x5f7a55),flesh,.3*rand()),0)}
    // The brow is a hedge of separate strokes.
    const H=rgb(b.age>.55?0xd9d3bf:b.brow||b.hair),n=b.own||bare?0:man?26:17;
    if(b.own){for(let i=0;i<46;i++){const q=rand(),x0=s*(.0105+.046*q),y0=.1575+.0085*sin(min(1,q*1.35)*PI*.55)-.0085*max(0,q-.62)/.38+(rand()-.5)*.0052,[cx,cy]=spot(x0,y0);touch(cx,cy,s>0?-.95+q*1.15:PI+.95-q*1.15,17*S*(1.1-.4*q),4*S,tint(rgb(0xb8742c),rgb(i%3?0x7a4a1c:0xe0a850),.6*rand()),0)}
      line(curve(q=>[s*(eyeX+.0165*(2*q-1)),eyeY+h+.0052+.0012*sin(q*PI)-.0022*q]),2.8,umber,.75);line([[s*.011,.150],[s*.0165,.1445],[s*.019,.1395]],3,rgb(0x4e6440),.7,.5)}
    for(let i=0;i<n;i++){const q=(i+.4*rand())/n,x0=s*(.0135+.041*q),y0=.1605+.0068*sin(q*2.5)-(man?.0052:.003)*q+(rand()-.5)*.003,[cx,cy]=spot(x0,y0);touch(cx,cy,s>0?-1.15+q*1.05:PI+1.15-q*1.05,(man?15:11)*S*(1.08-.45*q),(man?3.6:2.5)*S,tint(H,i%4===0?rgb(0xf0b45a):umber,i%4===0?.3:.34*rand()),0)}
  }
  // The nose is one long line on the dark side, and a hook under the tip.
  const N=(b.nose||1)*(kid?.7:1);
  line(curve(q=>[.0072+.0055*q**2.2*N,.158-.056*q]),3.2,tint(umber,rgb(0x5f7a55),.3),kid?.4:.72);
  for(const s of [-1,1]){line(curve(q=>[s*(.0165*N+.0022*sin(q*PI)-.003*q),.102-.0105*q],8),3,umber,.8);const [x0,y0]=spot(s*.0068*N,.0915);touch(x0,y0,s>0?.35:PI-.35,9*S,4*S,rgb(0x3f1a18),0,0)}
  line(curve(q=>[(2*q-1)*.0062*N,.0897-.0014*sin(q*PI)],6),2.4,umber,.6);
  for(let i=0;i<7;i++){const [x0,y0]=spot(-.0022+.002*rand(),.105+.045*i/7);touch(x0,y0,-PI/2+.1,17*S,4*S,tint(rgb(0xffefc0),flesh,.25*rand()),0)}
  // Lips: rose above, lighter below, and a dark seam that opens when they talk.
  const red=rgb(man?0xa8523d:kid?0xcb5f4b:0xc2473a),half=.0215*(kid?.82:1)*(man?1.04:1);
  if(!bare){for(let i=0;i<30;i++){const q=rand()*2-1,up=i%2,x0=q*half*.93,k=sqrt(max(0,1-q*q)),[cx,cy]=spot(x0,lipY+(up?.0018+.0042*k*rand():-.0018-.0058*k*rand()));touch(cx,cy,(up?-.22:.2)*q,12*S,(up?3.3:4)*S,tint(red,up?umber:rgb(0xf0a37a),up?.28*rand():.25+.4*rand()),0)}
  line(curve(q=>[(2*q-1)*half,lipY+.0011*cos((2*q-1)*4.4)*(1-abs(2*q-1))-.0009*abs(2*q-1)],16),4.2,rgb(0x2f1216),.97,.55)}
  line(curve(q=>[(2*q-1)*half*.62,.0412-.0014*sin(q*PI)],8),3,tint(rgb(0x5f7a55),umber,.5),.6);
  for(const s of [-1,1]){
    if(old>.15||b.w>1.1)line(curve(q=>[s*(.0195+.0155*q+.002*sin(q*PI)),.0965-.042*q]),3.1,umber,.28+.5*old);
    if(!bare)line(curve(q=>[s*(half+.0012+.0016*sin(q*PI)),lipY+.004-.0085*q],6),2.4,umber,.5+.3*old);
    // A blue edge where the cheek turns away, as he does on the coats.
    line(curve(q=>[s*row(.15-.13*q,1)*.965*(kid?1.09:1),.15-.13*q],18),3.4,tint(prussian,rgb(0x4f8c74),.35),.5);
  }
  if(old>.2)for(let i=0;i<4;i++)line(curve(q=>[(2*q-1)*(.045-.004*i),.181+.0095*i+.003*sin(q*7+i)-.004*(2*q-1)**2],14),2.3,i%2?rgb(0x7c8a52):umber,.42*old+.1);
  if(old>.2||man&&!kid)for(const s of [-1,1])line([[s*.0045,.158],[s*.006,.1645],[s*.0055,.172]],2.6,umber,.35+.35*old,.6);
  return c;
}

const iris=new Map();
function irisTexture(color){
  if(iris.has(color))return iris.get(color);
  const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d'),C=rgb(color);
  g.save();g.beginPath();g.ellipse(48,50,42,42,0,0,TAU);g.clip();g.fillStyle=css(tint(C,[20,34,44],.45));g.fillRect(0,0,96,96);
  for(let i=0;i<46;i++){const a=i/46*TAU,r=17+(i*7%11);g.strokeStyle=css(tint(C,i%3?[214,226,190]:[24,40,52],.25+.3*(i%4)/3));g.lineWidth=3.4;g.beginPath();g.moveTo(48+cos(a)*r,50+sin(a)*r);g.lineTo(48+cos(a+.12)*41,50+sin(a+.12)*41);g.stroke()}
  g.strokeStyle='rgba(18,30,46,.92)';g.lineWidth=6;g.beginPath();g.arc(48,50,40,0,TAU);g.stroke();
  g.fillStyle='#10131c';g.beginPath();g.arc(48,50,16,0,TAU);g.fill();
  g.fillStyle='rgba(20,34,40,.5)';g.fillRect(0,0,96,24);g.fillStyle='#fffbe6';g.beginPath();g.ellipse(31,30,8,6.5,-.5,0,TAU);g.fill();g.restore();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;iris.set(color,t);return t;
}

// Eyes, brows and lips are not on the skin but on top of it: ribbons of paint
// whose edges are worked out anew for every frame. A lid closes over a round
// eye, the lashes ride on it, and the lips can meet, purse, tuck and part.
const EK=14,MK=20;
function features(def,P){
  const b=def.build,kid=b.age===0,man=!b.skirt||b.hat==='hood',fem=!man&&!kid,old=smooth((b.age-.35)/.4),flesh=rgb(b.skin);
  let seed=[...def.id].reduce((q,ch)=>q*33+ch.charCodeAt(0)>>>0,3);const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // How far out the skin is at a place, read once on a grid.
  const chart=(x0,x1,y0,y1,n,m)=>{const v=new Float32Array((n+1)*(m+1));for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*j/m,w=row(y,1)*(kid?1.09:1);v[j*(n+1)+i]=P(Math.asin(max(-.98,min(.98,x/w))),y)[2]}
    return (x,y)=>{const a=min(n-.001,max(0,(x-x0)/(x1-x0)*n)),q=min(m-.001,max(0,(y-y0)/(y1-y0)*m)),i=floor(a),j=floor(q),f=a-i,g=q-j,o=j*(n+1)+i;return mix(mix(v[o],v[o+1],f),mix(v[o+n+1],v[o+n+2],f),g)}};
  const eyeAt=chart(.004,.072,.112,.186,16,16),lipAt=chart(-.036,.036,.022,.080,16,12);
  const pos=[],col=[],ids=[],put_=[];
  // rows of colours, bottom to top; every column wanders a little, as touches do.
  const ribbon=(k,rows,jitter=.12)=>{const from=pos.length/3;for(let i=0;i<=k;i++){const t=1+jitter*(rand()-.5)*2;rows.forEach((h,j)=>{const c=new T.Color(css(tint(rgb(h),[rand()*255,rand()*200,rand()*160],.035)).replace(/,1\)$/,')').replace('rgba','rgb'));pos.push(0,0,0);col.push(min(1,c.r*t),min(1,c.g*t),min(1,c.b*t));if(i&&j){const o=from+i*rows.length+j,n=rows.length;ids.push(o-n-1,o-1,o-n,o-1,o,o-n)}})}return {from,n:rows.length,k}};
  const hex=c=>(max(0,min(255,c[0]))|0)<<16|(max(0,min(255,c[1]))|0)<<8|(max(0,min(255,c[2]))|0);
  const umber=rgb(0x4a2018),prussian=rgb(0x162a4e),lash=hex(man&&!kid?tint(umber,prussian,.45):prussian),shade=kid||fem?0xa8687a:b.own?0x5f7048:0x7d6a50;
  const W=.0194*(kid?1.16:1)*(fem?1.07:1),HU=(kid?.0128:fem?.0114:.0104)*(1-.10*old),HL=(kid?.0062:.0052),R=(kid?.0112:fem?.0102:.0098);
  const E=[-1,1].map(s=>({s,white:ribbon(EK,[0xc9a08c,0xe0ddc4,0xcfd6c4,0x6f8a86],.05),lid:ribbon(EK,[hex(tint(flesh,umber,.35)),hex(tint(flesh,rgb(0xffdca0),.16)),hex(tint(flesh,rgb(shade),.34)),hex(tint(flesh,rgb(shade),.60))],.24),
    low:ribbon(EK,[hex(tint(flesh,umber,.5)),hex(tint(flesh,rgb(0xffd9b8),.5))],.1),lash:ribbon(EK+2,[lash,lash],.05),fold:ribbon(EK,[hex(tint(umber,flesh,.12)),hex(tint(umber,flesh,.4))],.1),
    hairs:fem||kid?[0,1,2,3].map(()=>ribbon(2,[lash,lash],0)):[]}));
  const H=rgb(b.age>.55?0xd9d3bf:b.brow||b.hair),nb=b.own?0:man?10:9;
  const brows=[-1,1].flatMap(s=>Array.from({length:nb},(_,i)=>({s,q:(i+.5)/nb,j:rand()-.5,a:rand(),r:ribbon(3,(c=>[hex(c),hex(tint(c,[255,226,150],.22))])(i%4===2?tint(H,rgb(0xf0b45a),.35):tint(H,b.age>.55?rgb(0x6a6a78):rgb(0x2a1a22),.34+.36*rand())),.08)})));
  const red=man&&!kid?0xb25a42:kid?0xd06a55:0xcf4a3c,L={
    inside:ribbon(MK,[0x1c090d,0x2a0f14],.02),tongue:ribbon(MK,[0x7a2c2c,0xc0564e],.05),teeth:ribbon(MK,[0xd8c8a0,0xf6edd2],.03),
    up:ribbon(MK,[0x4a1a1c,hex(tint(rgb(red),umber,.30)),red,hex(tint(rgb(red),flesh,.60))],.13),low:ribbon(MK,[hex(tint(rgb(red),rgb(shade),.62)),hex(tint(rgb(red),rgb(0xf0a37a),.25)),hex(tint(rgb(red),rgb(0xffc9a0),.62)),hex(tint(rgb(red),umber,.35))],.13)};
  const g=new T.BufferGeometry(),at=new T.BufferAttribute(new Float32Array(pos),3).setUsage(T.DynamicDrawUsage),p=at.array;g.setAttribute('position',at);g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ids);
  const paint=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));paint.frustumCulled=false;paint.name='Ögon och mun';
  // Two round irises, cut off by whatever the lids leave open.
  const IK=12,ip=new Float32Array(2*(IK+1)*4*3),iu=new Float32Array(2*(IK+1)*4*2),ii=[];for(let e=0;e<2;e++)for(let i=1;i<=IK;i++)for(let j=1;j<4;j++){const o=(e*(IK+1)+i)*4+j;ii.push(o-5,o-4,o-1,o-4,o,o-1)}
  const ig=new T.BufferGeometry(),ia=new T.BufferAttribute(ip,3).setUsage(T.DynamicDrawUsage),iw=new T.BufferAttribute(iu,2).setUsage(T.DynamicDrawUsage);ig.setAttribute('position',ia);ig.setAttribute('uv',iw);ig.setIndex(ii);
  const hue=b.own?0x2f9484:[0x2f86a0,0x6f8a2c,0x8a4f1e,0x2a63aa,0x4a8a6c][[...def.id].reduce((a,c)=>a+c.charCodeAt(0),0)%5],iris=new T.Mesh(ig,new T.MeshBasicMaterial({map:irisTexture(hue),side:T.DoubleSide}));iris.frustumCulled=false;iris.name='Iris';
  const set=(r,i,j,x,y,z)=>{const o=(r.from+i*r.n+j)*3,q=place(b,x,y);p[o]=q[0];p[o+1]=q[1];p[o+2]=z};
  function eyes(m){
    for(let e=0;e<2;e++){
      const {s,white,lid,low,lash,fold,hairs}=E[e],one=(s*m.side>0?m.asym:-.35*m.asym)||0,wink=m.blink;
      // The lid follows the eye up and down, and the lower one meets a laugh.
      const open=(1-min(1,wink+(1-wink)*max(0,m.lids*.52+.18*m.squint+.10*m.smile-.35*m.wide-.12*one)))*(1+.26*m.wide+.10*max(0,one)+.13*m.lookY),raise=min(.95,.62*m.squint+.30*m.smile+.16*m.puff-.22*m.wide+.25*wink),tilt=.0030*m.inner+.0016*m.sad-.0034*m.knit;
      const curve=u=>max(0,1-abs(u)**2.3),corner=u=>.0010*u,rest=u=>eyeY+corner(u)+HU*curve(u)**.74*(1+.10*u),bottom=u=>eyeY+corner(u)-HL*curve(u)**.85*(1-raise)+.0010*m.squint*curve(u);
      const top=u=>{const c=curve(u),b_=bottom(u);return max(b_,mix(b_,rest(u)+HU*.26*max(0,open-1)*c-tilt*u*c*1.0,min(1,open)))},X=u=>eyeX+W*u,z=(x,y,u)=>eyeAt(x,y)+.0024+.0042*curve(u)*(1-((y-eyeY)/.016)**2);
      const crease=u=>max(top(u)+.0010,rest(u)+.0046+.0016*curve(u)+.0036*m.brow*curve(u)-.0026*m.knit*max(0,-u)+.0026*m.inner*max(0,-u)-.0012*old);
      for(let i=0;i<=EK;i++){
        const u=2*i/EK-1,x=X(u),B=bottom(u),A=top(u),F=crease(u);
        [B,mix(B,A,.38),mix(B,A,.72),A].forEach((y,j)=>set(white,i,j,s*x,y,z(x,y,u)));
        [A,mix(A,F,.4),mix(A,F,.75),F].forEach((y,j)=>set(lid,i,j,s*x,y,z(x,y,u)+.0011-(j===3?.0012:0)));
        const taper=sin(PI*(i+.4)/(EK+.8));set(low,i,0,s*x,B-.0019*taper,z(x,B,u)-.0002);set(low,i,1,s*x,B+.0003,z(x,B,u)+.0004);
        set(fold,i,0,s*x,F-.0007*taper,z(x,F,u)+.0004);set(fold,i,1,s*x,F+.0008*taper,z(x,F,u)+.0002);
      }
      for(let i=0;i<=EK+2;i++){const u=min(1,2*i/EK-1),over=max(0,2*i/EK-2),x=X(u)+W*over*(fem?.9:.45),y=top(u)+over*W*(fem?.42:.04)*(1-1.5*wink),t=(.0012+(fem?.0015:kid?.0012:.0009)*sat(.5+u*.6))*sin(PI*min(1,(i+.6)/(EK+3)));set(lash,i,0,s*x,y-.0004,z(x,y,u)+.0012);set(lash,i,1,s*x,y+t,z(x,y+t,u)+.0011)}
      hairs.forEach((r,k)=>{const u=.30+.20*k,x=X(u),y=top(u);for(let i=0;i<=2;i++){const v=i/2,X_=x+W*(.10+.07*k)*v,Y=y+(.0036-.0003*k)*v*(1-1.9*wink)+.0008;set(r,i,0,s*X_,Y,z(X_,Y,u)+.0014+.0012*v);set(r,i,1,s*(X_+.0007*(1-v)),Y+.0004,z(X_,Y,u)+.0014+.0012*v)}});
      // Never quite parallel: both look at one point, not past it.
      const cx=eyeX+s*m.lookX*.0058-.0006,cy=eyeY+.0009+m.lookY*.0032;
      for(let i=0;i<=IK;i++){const v=2*i/IK-1,x=cx+R*v,h=R*Math.sqrt(max(0,1-v*v)),u=(x-eyeX)/W,inside=abs(u)<1;let hi=min(cy+h,inside?top(u)-.0001:eyeY),lo=max(cy-h,inside?bottom(u):eyeY);if(hi<lo)hi=lo;
        for(let j=0;j<4;j++){const y=mix(lo,hi,j/3),k=(e*(IK+1)+i)*4+j,q=place(b,s*min(x,X(1)),y);ip[k*3]=q[0];ip[k*3+1]=q[1];ip[k*3+2]=z(x,y,max(-1,min(1,u)))+.0008;iu[k*2]=.5+.435*v*s;iu[k*2+1]=.485+.435*(y-cy)/R}}
    }
    for(const {s,q,j,a,r} of brows){
      const one=(s*m.side>0?m.asym:-.35*m.asym)||0,in_=smooth(1-q*2.1),out=smooth(q*2.2-1.1),mid=1-in_*.6-out*.4;
      const x0=.0125+.0405*q-.0042*m.knit*in_,y0=.1625+(kid?.0045:fem?.0025:0)+.0070*sin(q*2.45)-.0050*q+j*.0022+mid*.0120*(m.brow+.95*one)+in_*(.0120*m.inner-.0100*m.knit)+out*(.0050*m.brow-.0075*m.inner+.0040*m.knit+.006*max(0,one));
      const slope=1.15-1.75*q-.55*m.knit*in_+.55*m.inner*(1-q),len=(man&&!kid?.0145:.0115)*(1.05-.38*q),fat=(man&&!kid?.0032:kid?.0022:.0023)*(1-.45*q)*(.85+.3*a);
      for(let i=0;i<=3;i++){const v=i/3-.35,t=fat*sin(PI*(i+.55)/3.9),A=slope-.5*v,x=x0+len*v*cos(A),y=y0+len*v*sin(A),Z=eyeAt(min(.072,x),min(.186,y))+.0046;set(r,i,0,s*(x+t*sin(A)),y-t*cos(A),Z);set(r,i,1,s*(x-t*sin(A)),y+t*cos(A),Z+.0004)}
    }
    at.needsUpdate=ia.needsUpdate=iw.needsUpdate=true;
  }
  const TU=(man&&!kid?.0048:kid?.0050:.0060)*(1-.22*old),TL=(man&&!kid?.0064:kid?.0062:.0076)*(1-.18*old),HM=.0222*(kid?.82:1)*(man&&!kid?1.05:1);
  function mouth(m){
    const grin=m.smile,half=HM*(1+.30*grin+.24*m.stretch-.44*m.purse-.09*m.open+.06*m.press),round=mix(2.5,1.8,sat(m.purse)),gape=max(0,.0290*m.open*(1-.25*m.purse));
    const thick=1+.42*m.purse-.62*m.press-.20*grin-.14*m.stretch,bare=sat(.30+.85*grin+.7*m.stretch+.8*m.sneer+1.2*m.tuck-.6*m.purse);
    for(let i=0;i<=MK;i++){
      const u=2*i/MK-1,a=abs(u),e=max(0,1-a**round)**.60,s=u<0?-1:1,one=(s*m.side>0?m.asym:-.35*m.asym)||0,x=half*u;
      const seam=lipY-.0010*grin+(.0112*grin-.0100*m.sad+.0046*one)*a**1.9+.0010*cos(u*4.4)*(1-a),up=seam+(.0036*m.open+.0032*m.sneer*(.5+.5*a))*e,down=up-(gape+.0009)*e-.0028*m.sad*0,tuck=.0046*m.tuck*e;
      const bow=1-.24*bell(u,.13)+.16*bell(a-.26,.14),tu=TU*thick*bow*max(0,1-a**2.6)**.62+.0004,tl=TL*thick*(1-.8*m.tuck)*max(0,1-a**2.2)**.60+.0004;
      const lo=down+tuck,Z=lipAt(x,lipY)+.0026+.0072*m.purse*(1-a*a)-.0012*a*a,back=.0036*m.open*e;
      set(L.up,i,0,x,up-.0002,Z+.0016);set(L.up,i,1,x,up+tu*.34,Z+.0030);set(L.up,i,2,x,up+tu*.70,Z+.0024);set(L.up,i,3,x,up+tu,Z+.0002);
      set(L.low,i,3,x,lo+.0002,Z+.0014-back*.5-.0010*m.tuck);set(L.low,i,2,x,lo-tl*.36,Z+.0036-back*.8);set(L.low,i,1,x,lo-tl*.74,Z+.0026-back);set(L.low,i,0,x,lo-tl,Z+.0002-back);
      set(L.inside,i,0,x,down,Z-.0002-back*.4);set(L.inside,i,1,x,up,Z-.0002);
      const bite=min(.0060,(up-down)*.62)*bare*sat((up-down)/.003),arc=1-.25*a*a;set(L.teeth,i,1,x*.94,up,Z+.0003);set(L.teeth,i,0,x*.94,up-bite*arc,Z+.0003);
      const lift=mix(.30,.92,m.tongue)*(up-down)*sat(m.open*5+m.tongue*2)*(1-a**3);set(L.tongue,i,0,x*.8,down,Z-back*.4);set(L.tongue,i,1,x*.8,down+lift,Z-back*.2);
    }
    at.needsUpdate=true;
  }
  const none=Object.fromEntries(['blink','open','brow','smile','lookX','lookY','inner','knit','wide','squint','lids','sad','purse','stretch','press','sneer','asym','tuck','tongue','puff'].map(k=>[k,0]));none.side=1;eyes(none);mouth(none);
  return {paint,iris,eyes,mouth};
}

// The head with its paint, its ears and two eyes that can move.
export function makeFace(def,night=null){
  const b=def.build,P=sculpt(b),kid=b.age===0,n=56,m=50,pos=[],uv=[],ids=[];
  for(let j=0;j<=m;j++){const v=j/m,y=-.021+.289*(v<.5?v*.96:1-(1-v)*1.04);for(let i=0;i<=n;i++){const u=i/n,q=2*u-1,a=Math.sign(q)*abs(q)**1.32*PI;pos.push(...P(a,min(.268,y)));uv.push(across(a),vOf(min(.268,y)));if(i&&j){const k=j*(n+1)+i;ids.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);
  const material=new T.MeshBasicMaterial({color:b.skin,side:T.DoubleSide}),head=new T.Mesh(g,material);head.name='Ansikte';
  const eyes=new T.Group(),live=features(def,P);eyes.add(live.paint,live.iris);
  // Which parts of the skin move, and how: lids, brows, jaw, corners, cheeks.
  const weigh=(x,y,hair)=>{
    const X=abs(x);
    const jaw=smooth((lipY-y)/.0016)*smooth((.052-X)/.03)*(hair?1:smooth((y+.022)/.02)),up=smooth((y-lipY)/.002)*bell(y-lipY,hair?.016:.009)*smooth((.026-X)/.012);
    const lid=0,low=0;
    const brow=bell(y-.163,hair?.012:.0085)*smooth((X-.004)/.01)*smooth((.066-X)/.02),corner=bell(X-.0245,.0105)*bell(y-lipY,hair?.015:.0115),cheek=bell(X-.045,.017)*bell(y-.094,.016);
    const inner=bell(y-.1635,hair?.012:.0085)*bell(X-.016,.011),outer=bell(y-.162,hair?.012:.0085)*bell(X-.05,.013),lips=bell(y-lipY,.0105)*smooth((.031-X)/.012),nose=hair?0:bell(X-.0135,.0075)*bell(y-.1,.0095),fold=bell(X-.03,.009)*bell(y-.082,.015);
    return jaw+up+lid+low+brow+corner+cheek+inner+outer+lips+nose+fold>.02?[jaw,up,lid,low,brow,corner,cheek,x<0?-1:1,inner,outer,lips,nose,fold]:null;
  };
  const skins=[];
  // Skin, beard and brows all hang on the same muscles.
  const attach=(geometry,hair=true)=>{const a=geometry.attributes.position;a.setUsage(T.DynamicDrawUsage);const v=a.array,list=[];
    for(let i=0;i<v.length;i+=3){if(v[i+2]<.03)continue;const [x,y]=unplace(b,v[i],v[i+1]),w=weigh(x,y,hair);if(w)list.push([i,v[i],v[i+1],v[i+2],...w,y])}skins.push([a,list,geometry])};
  attach(g,false);
  // Strokes that are only there while a muscle works: he draws a frown with
  // two lines and a laugh with six.
  const strokes=[],lp=[],lc=[],li=[];
  const crease=(muscle,pts,w=.0011,hue=0x6d3a24,gain=1)=>{const from=lp.length/3,n=pts.length,C=new T.Color(hue);pts.forEach(([x,y],i)=>{const a=pts[max(0,i-1)],c=pts[min(n-1,i+1)],dx=c[0]-a[0],dy=c[1]-a[1],l=Math.hypot(dx,dy)||1,t=w*sin(PI*(i+.6)/(n+.2));
    for(const e of [-1,1]){const X=x-dy/l*t*e,Y=y+dx/l*t*e,wd=row(Y,1)*(kid&&Y<.15?1.09:1),p=P(Math.asin(max(-.98,min(.98,X/wd))),Y);lp.push(p[0],p[1],p[2]+.0027);lc.push(C.r,C.g,C.b,0)}if(i){const k=from+i*2;li.push(k-2,k-1,k,k-1,k+1,k)}});strokes.push([muscle,from,n*2,gain])};
  const bend=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)));const aged=b.age>.35?1:kid?.35:.7;
  for(let i=0;i<3;i++)crease('brow',bend(9,q=>[(2*q-1)*(.043-.005*i),.180+.0085*i+.0035*sin(q*PI)]),.0011,0x7a4a2c,aged);
  for(let i=0;i<2;i++)crease('inner',bend(9,q=>[(2*q-1)*(.024-.005*i),.176+.0075*i+.0048*(1-abs(2*q-1))]),.0012,0x5f3a2c,1);
  for(const s of [-1,1]){
    crease('knit',bend(6,q=>[s*(.0052+.0016*sin(q*PI)),.156+.0195*q]),.0014,0x5a2c20,1.1);
    for(let i=0;i<3;i++)crease('squint',bend(5,q=>[s*(.056+.0135*q),.1435-.004*i+(.0055-.0055*i)*q]),.0010,0x6d3a24,aged);
    crease('smile',bend(8,q=>[s*(.0195+.0155*q**.8),.099-.036*q]),kid?.0009:.0014,kid?0xc0603c:0x7a3a24,kid?.45:1);crease('cheek',bend(6,q=>[s*(.040+.012*q),.112+.006*sin(q*PI)]),.0011,0xf6c08a,1);
    crease('sad',bend(6,q=>[s*(.0262+.0035*q),lipY-.003-.0165*q]),.0014,0x5a2c20,1);crease('lids',bend(7,q=>[s*(.022+.028*q),.1275-.004*sin(q*PI)]),.0012,0x6d7a4e,1);
    crease('sneer',bend(5,q=>[s*(.0085+.0045*q),.118-.010*q]),.0011,0x6d3a24,1);
  }
  // Colour that comes and goes: a rose cheek is five touches, a wet eye two.
  for(const s of [-1,1]){for(let i=0;i<5;i++)crease('flush',bend(5,q=>[s*(.036+.026*q+.003*(i%2)),.106-.0055*i+.006*q]),.0026,i%2?0xe0604c:0xee8a6a,b.own||b.age>.35?.55:.95);
    for(let i=0;i<2;i++)crease('well',bend(6,q=>[s*(.030+.009*i+.003*sin(q*4)),.1275-.030*q*(1-.35*i)]),.0012,i?0xe8f4ff:0x9cc8ee,1.3)}
  crease('press',bend(7,q=>[(2*q-1)*.013,.0425+.0022*sin(q*PI)]),.0013,0x5f3a2c,1);
  const lineGeo=new T.BufferGeometry(),tone=new T.BufferAttribute(new Float32Array(lc),4).setUsage(T.DynamicDrawUsage);lineGeo.setAttribute('position',new T.Float32BufferAttribute(lp,3));lineGeo.setAttribute('color',tone);lineGeo.setIndex(li);
  const lines=new T.Mesh(lineGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));lines.renderOrder=1;eyes.add(lines);
  let painted=false,shown='',coat=null;
  const paint=()=>{if(painted||typeof document==='undefined')return;painted=true;const t=new T.CanvasTexture(paintFace(def,globalThis.matchMedia?.('(pointer:coarse)')?.matches?512:768,true));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;material.map=t;material.color.setHex(0xffffff);material.needsUpdate=true;
    if(night){const g=relief(def,t.image,P,kid?1.09:1);if(g){coat=new T.Mesh(g,pasteMaterial(night,{living:true,fringe:.25,how:.72,near:3,lod:11}));coat.name='Färg';coat.scale.copy(head.scale);attach(g);eyes.parent?.add(coat);shown=''}}};
  // Each muscle pulls its own patch of skin. One side can go without the other.
  function act({blink=0,open=0,brow=0,smile=0,lookX=0,lookY=0,frown=0,inner=0,knit=0,wide=0,squint=0,lids=0,sad=0,purse=0,stretch=0,press=0,sneer=0,cheek:puff=0,asym=0,side=1,tuck=0,tongue=0,flush=0,well=0,flare=0}){
    const q_={blink,open,brow,smile,lookX,lookY,inner,knit,wide,squint,lids,sad,purse,stretch,press,sneer,asym,side,tuck,tongue,puff};
    knit=max(knit,frown);if(b.own){knit=min(1.1,knit+.30*(1-smile)*(1-wide));lids=max(lids,.26*(1-wide))}const heavy=0,shut=0;
    q_.knit=knit;q_.lids=lids;const key=[open,brow,smile,inner,knit,wide,squint,sad,purse,stretch,press,sneer,puff,asym*side,tuck,tongue,flush,well,flare].map(v=>v.toFixed(2)).join();
    live.eyes(q_);
    if(key===shown)return;shown=key;live.mouth(q_);const M=b.own?1.5:1.35;
    const L=[0,0];for(const k of [0,1])L[k]=(k?1:-1)*side>0?asym:-.35*asym;
    for(const [at,list,g_] of skins){if(coat&&g_===coat.geometry&&!coat.visible)continue;const q=at.array;for(const [i,x,Y0,z,jaw,up,lid,low,b_,corner,cheek,s,in_,out_,lips,nose,fold,y] of list){
      const one=L[s>0?1:0],lift=brow+.95*one,grin=smile*(1+.4*one)+.3*max(0,one);
      q[i]=x+M*(s*corner*(.0082*grin+.0072*stretch-.0030*open-.0100*purse-.0010*sad)-s*in_*(.0034*knit+.0008*inner)-x*lips*.22*purse+s*cheek*.0012*puff+s*fold*.0022*grin+s*nose*.0016*flare);
      q[i+1]=Y0-jaw*(open*.0255)+up*(open*.0036+.0026*sneer-.0014*press)-lid*heavy*(y-eyeY+.0038)*.96+lid*wide*.0034*(1-shut)+low*(shut*.0012+squint*.0052+smile*.0011-.0011*wide)
        +M*(b_*.0090*lift+in_*(.0118*inner-.0092*knit)+out_*(.0030*brow-.0060*inner+.0034*knit)+corner*(.0112*grin-.0098*sad+.0009*stretch)-lips*.0022*grin*(1-corner)+cheek*(.0038*max(puff,smile))+nose*(.0026*sneer+.0006*flare)+fold*.0018*grin)-lips*(y-lipY)*.45*press;
      q[i+2]=z-jaw*open*.0042+lid*heavy*.0026+cheek*max(puff,smile)*.0040+lips*.0058*purse-lips*.0018*press-corner*.0022*(grin+stretch)+in_*.0016*knit+low*.0012*squint;
    }
    at.needsUpdate=true}
    const now={brow:brow*.9,inner,knit:max(knit,.4*inner),squint:max(squint,.8*smile),smile,cheek:max(puff,.6*smile),sad,lids:max(lids,.5*sad),sneer,press:max(press,.6*sad),flush,well};
    for(const [m,from,n,gain] of strokes){const v=min(.66,max(0,now[m]*.95-.12)*gain);for(let i=0;i<n;i++)tone.array[(from+i)*4+3]=v}
    tone.needsUpdate=true;
  }
  return {head,eyes,paint,act,attach,get coat(){return coat},surface:P,width:y=>max(.002,row(y,1))*(kid?1.09:1)*(1-sat((1-b.w)*5)*.05*bell(y-.06,.05))};
}

// Cloth and hair of his own: grey touches that take the colour of the garment.
// Cloth in short curved strokes that lean with the fold, hair in long ones.
const sheets={};
export function weave(kind){
  if(sheets[kind])return sheets[kind];
  const n=512,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');let seed=kind==='hair'?77:4181;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const hair=kind==='hair';g.fillStyle=hair?'#a7a3a0':'#b4b3ae';g.fillRect(0,0,n,n);g.lineCap='round';
  for(let i=0;i<(hair?900:1500);i++){
    const x=rand()*n,y=rand()*n,q=rand(),l=hair?60+90*rand():20+26*rand(),w=hair?2.5+4*rand():4+6.5*rand(),lean=hair?.10*sin(x*.03)+.1*(rand()-.5):.42*sin(TAU*(x/n+.5*sin(TAU*y/n)/TAU*2))+.3*(rand()-.5),bow=(rand()-.5)*l*.35;
    const v=q<.2?88+30*rand():q<.72?150+45*rand():214+41*rand(),cool=q<.2?1.18:q>.72?.9:1.02,draw=(ox,oy,ww,col)=>{for(const X of [x,x-n,x+n])for(const Y of [y,y-n,y+n]){if(X<-90||X>n+90||Y<-160||Y>n+160)continue;g.strokeStyle=col;g.lineWidth=ww;g.beginPath();g.moveTo(X+ox,Y+oy);g.quadraticCurveTo(X+ox+sin(lean)*l*.5+bow*.4,Y+oy+cos(lean)*l*.5,X+ox+sin(lean)*l,Y+oy+cos(lean)*l);g.stroke()}};
    draw(1.3,1.1,w,'rgba(38,40,62,.42)');draw(0,0,w,`rgba(${v|0},${v*.985|0},${min(255,v*cool)|0},.93)`);draw(-w*.22,0,w*.24,'rgba(255,250,232,.5)');
  }
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return sheets[kind]=t;
}
// Lay that sheet over a finished piece, by where each point sits on the body.
export function dress(mesh,kind,material){
  const g=mesh.geometry,p=g.attributes.position,u=g.attributes.uv,k=kind==='hair'?[2,2.6]:[2,1.75];
  g.computeBoundingBox();const cx=(g.boundingBox.min.x+g.boundingBox.max.x)/2,cz=(g.boundingBox.min.z+g.boundingBox.max.z)/2;
  const ix=g.index?.array,raw=new Float32Array(p.count);for(let i=0;i<p.count;i++)raw[i]=atan2(p.getX(i)-cx,p.getZ(i)-cz)/TAU;
  // Around the back the angle jumps. Keep each strip on one side of the seam.
  if(ix)for(let r=0;r<2;r++)for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2];for(const q of [b,c])if(raw[q]-raw[a]>.5)raw[q]-=1;else if(raw[a]-raw[q]>.5)raw[q]+=1}
  for(let i=0;i<p.count;i++)u.setXY(i,raw[i]*k[0],p.getY(i)*k[1]);
  u.needsUpdate=true;mesh.material=material;return mesh;
}
