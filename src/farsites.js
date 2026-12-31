import {dice} from './pastose.js';
import {makeDoorsteps} from './doorsteps.js';
// The places outside the village, with the same hand as the village itself:
// stone that takes the moon, straw that takes the lamp, and something to show
// that people were here this afternoon.
const {sin,cos,PI,hypot,atan2,max,abs}=Math,TAU=2*PI;
const oak=0x8a5a30,honey=0xb98243,dark=0x3d2a33,iron=0x27335a,rust=0x8a3b22,lime=0xc7c3ae;
const rocks=[0x5e7183,0x566a80,0x7f8f96,0x7b705a,0x8f8262,0x6d6a86,0x95907c];
export const bases={mill:[49,-106],orbit:[-28,-79],letter:[-68,91],quay:[78,-41]};
export function dressFarSites(hands,turf,{height,hit,shade,onLane,wet=()=>false}){
  const d=dice(40961),r=(a,b)=>a+(b-a)*d(),pick=a=>a[Math.floor(d()*a.length)],taken=[];
  const tools=makeDoorsteps(hands,turf,{height,hit:(x,z,w,e)=>{taken.push([x,z,.5*max(w,e)]);hit(x,z,w,e)},shade});
  const up=[0,1,0],near=(p,[x,z])=>[p[0]+x,p[1]+z];
  // A pole between any two points: rails, ropes, handles.
  function pole(a,b,w,c,light=true){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz)||1,flat=hypot(dx,dz);
    const side=flat<.12*l?[1,0,0]:[-dz/flat,0,dx/flat],T=[dx/l,dy/l,dz/l],top=[side[1]*T[2]-side[2]*T[1],side[2]*T[0]-side[0]*T[2],side[0]*T[1]-side[1]*T[0]];
    if(top[1]<0)for(let i=0;i<3;i++)top[i]*=-1;
    const out=hands.beds.at((a[0]+b[0])/2,(a[2]+b[2])/2),n=max(1,Math.ceil(l/.8));
    for(const [N,k] of [[side,.62],[side.map(q=>-q),.5],[top,1],[top.map(q=>-q),.3]])for(let i=0;i<n;i++){
      const at=u=>a.map((q,j)=>q+(b[j]-q)*(i+u)/n+N[j]*w*.7);
      out.touch([at(-.04),at(.33),at(.68),at(1.05)],N,w,hands.tone(c).clone().multiplyScalar(k*r(.85,1.15)),{swell:.08})
    }
    if(light){const at=u=>a.map((q,j)=>q+(b[j]-q)*u+top[j]*w*1.05);out.touch([at(.05),at(.35),at(.65),at(.95)],top,w*.28,hands.tone(0xf0cf8a),{temper:.6})}
  }
  function fence(points,rails=2){
    for(let i=0;i<points.length;i++){
      const [x,z]=points[i],y=height(x,z),lean=r(-.05,.05);
      pole([x,y-.15,z],[x+lean,y+.98,z+lean],.052,oak);
      if(i){const [u,v]=points[i-1],Y=height(u,v);for(let k=0;k<rails;k++){const h=.42+.36*k;pole([u,Y+h+r(-.05,.05),v],[x,y+h+r(-.05,.05),z],.034,k?honey:oak)}
        hit((x+u)/2,(z+v)/2,max(.3,abs(x-u)),max(.3,abs(z-v)))}
    }
  }
  // Grass and flowers in a ring, thickest against whatever stands there.
  function grow(x,z,from,to,n,kinds,h=1){
    for(let i=0;i<n;i++){
      const a=i*2.39996+r(-.3,.3),q=from+(to-from)*d()**1.35,X=x+q*sin(a),Z=z+q*cos(a);
      if(onLane(X,Z)||wet(X,Z)||taken.some(([u,v,w])=>hypot(X-u,Z-v)<w*.8))continue;
      turf.clump(0,0,X,Z,d()<.44?pick(kinds):-1,h*r(.62,1.12))
    }
  }
  // Short grass, a few pulls of the brush at a time, leaning with the hill.
  function lawn(x,z,from,to,n){
    for(let i=0;i<n;i++){
      const a=i*2.39996,q=from+(to-from)*Math.sqrt(d()),X=x+q*sin(a),Z=z+q*cos(a);
      if(onLane(X,Z)||wet(X,Z)||taken.some(([u,v,w])=>hypot(X-u,Z-v)<w*.8))continue;
      const lean=.35*sin(X*.31+Z*.22),warm=sin(X*.42-Z*.27)>.35;
      for(let k=0;k<4;k++){const u=X+r(-.34,.34),v=Z+r(-.34,.34);turf.blade(0,u,height(u,v)-.05,v,r(.16,.42),.034,a+k*1.7,lean+r(-.16,.16),r(-.2,.2),warm?pick([0x6f8a3c,0x8f7a34,0x5c7a50]):pick([0x28738b,0x3a59a4,0x2f6b62,0x468a70]),warm?0xf0d47a:pick([0xa9d08a,0x89bfec,0xc2cb88]))}
    }
  }
  function rubble(x,z,n,spread){for(let i=0;i<n;i++){const X=x+r(-spread,spread),Z=z+r(-spread,spread);if(onLane(X,Z)||wet(X,Z))continue;hands.boulder(X,height(X,Z)-.04,Z,r(.16,.44),r(.11,.30),r(.18,.42),pick(rocks))}}
  // A stack of wheat, bound at the top, thatched against the dew.
  function stack(x,z,s=1){
    const y=height(x,z);shade(x+.3,z+.2,3.6*s,3.2*s);
    hands.turned(x,y-.1,z,[[0,1.20*s,0x6d4a22],[.25*s,1.30*s,0xb07a2c],[.95*s,1.36*s,0xd9a53c],[1.30*s,1.47*s,0xf0c654],[1.42*s,1.38*s,0xa8701f],[1.95*s,.86*s,0xe2b045],[2.50*s,.34*s,0xf4d470],[2.72*s,.12*s,0x9a6426],[2.92*s,.21*s,0xf0cb62],[2.98*s,.01,0xfbe59a]],{sides:18,w:.052,len:.52,wild:.42,wob:.025});
    // Loose ears along the eaves and round the foot.
    for(let i=0;i<34;i++){const a=i*2.4,eave=i%2,q=(eave?1.42:1.34)*s,X=x+q*sin(a),Z=z+q*cos(a);turf.leaf([[X,y+(eave?1.42:.02)*s,Z],[X+.12*sin(a),y+(eave?1.27:.16)*s,Z+.12*cos(a)],[X+.17*sin(a),y+(eave?1.06:.34)*s,Z+.17*cos(a)]],r(.012,.022),pick([0xf6dc84,0xd99a30,0xb8741f]),[cos(a),0,-sin(a)])}
    taken.push([x,z,1.5*s]);hit(x,z,2.3*s,2.3*s)
  }
  function coil(x,z,s=1){const y=height(x,z);for(let k=0;k<4;k++)hands.turned(x,y+.055*k*s,z,[[0,.27*s,0x7a5228],[.03*s,.32*s,k%2?0xd6a55c:0xb98240],[.06*s,.27*s,0xeac684],[.05*s,.16*s,dark]],{sides:12,w:.022,len:.12,way:'round'})}
  // Millstones, bollards: something round lying or standing on edge.
  function wheel(x,z,R,turn,c=0x8f959c){
    const y=height(x,z)+R*.93,X=[cos(turn),0,-sin(turn)],N=[sin(turn),.2,cos(turn)],out=hands.beds.at(x,z);shade(x,z,2*R,.9);
    for(let i=0;i<14;i++){const a=i/14*TAU,A=X.map((q,j)=>q*cos(a)+up[j]*sin(a)),B=X.map((q,j)=>-q*sin(a)+up[j]*cos(a));
      for(const s of [-1,1])hands.stone(out,[x+A[0]*R*.62+s*N[0]*.10,y+A[1]*R*.62+s*.02,z+A[2]*R*.62+s*N[2]*.10],B,A,N.map(q=>q*s),R*.36,R*.72,i%3?c:0xb4b19c,.02);
      hands.stone(out,[x+A[0]*R*.98,y+A[1]*R*.98,z+A[2]*R*.98],B,[N[0],0,N[2]],A,R*.46,.23,c,.02)}
    for(const s of [-1,1])out.touch([-1,-.3,.3,1].map(t=>[x+X[0]*t*R*.16+s*N[0]*.14,y+.01,z+X[2]*t*R*.16+s*N[2]*.14]),N.map(q=>q*s),R*.17,hands.tone(0x0d1538));
    taken.push([x,z,R]);hit(x,z,max(.4,1.7*R*abs(cos(turn))),max(.4,1.7*R*abs(sin(turn))))
  }
  function mill([x,z]){
    // Whitewash over rubble stone. The strokes climb and follow the round.
    const cz=z-4.4,y=height(x,z),w=h=>3.12-.089*h+.06;
    hands.turned(x,y,cz,[[-.6,w(-.6)+.10,0x34446e],[.0,w(0)+.10,0x5d6c8c],[1.55,w(1.55)+.07,0x8995a2],[1.62,w(1.62),0xaeb3ae],[3.2,w(3.2),0xbfbda9],[4.9,w(4.9),0xb5b8b2],[6.6,w(6.6),0xc9c4a8],[8.3,w(8.3),0x9da6b4],[8.6,w(8.6),0x4b5a80]],{sides:30,w:.088,len:.62,way:'down',wild:.75,flow:.5});
    // The foot is bare stone, laid in courses.
    for(let row=0;row<5;row++){const h=.12+row*.32,n=26,R=w(h)+.10;for(let i=0;i<n;i++){const a=(i+(row%2)*.5)/n*TAU;if(cos(a)>.93&&row<5)continue;const N=[sin(a),0,cos(a)];hands.stone(hands.beds.at(x+R*N[0],cz+R*N[2]),[x+R*N[0],y+h,cz+R*N[2]],[cos(a),0,-sin(a)],up,N,TAU*R/n*.98,.33,pick(rocks),.075)}}
    // Where the wash has fallen off.
    for(const [a,h] of [[.7,3.0],[-.95,2.7],[-.6,6.1],[1.5,4.1],[.42,6.7],[2.4,3.3]])for(let i=0;i<5;i++){const b=a+(i%3-1)*.13+(i>2?.06:0),H=h+(i>2?.27:0),R=w(H)+.01,N=[sin(b),.08,cos(b)];hands.stone(hands.beds.at(x+R*N[0],cz+R*N[2]),[x+R*N[0],y+H,cz+R*N[2]],[cos(b),0,-sin(b)],up,N,.36,.24,pick(rocks),.03)}
    // Two worn steps, the frame round the door, a lamp beside it.
    for(const [h,q,l] of [[.02,.98,2.6],[.16,.50,2.2]])tools.slab(x,y+h,z-1.15+q,l,.18,.52,0x8d949a,0,.03);
    for(let i=0;i<9;i++){const s=i<4?-1:i<8?1:0,h=i<8?.35+(i%4)*.56:2.62;hands.stone(hands.beds.at(x,z),[x+s*1.17,y+h,z-1.18-.02*h],[1,0,0],up,[0,0,1],s?.40:1.5,s?.54:.36,i%2?0x9aa0a0:0xb3a888,.06)}
    hands.lantern(x-2.35,height(x-2.35,z-.75),z-.75,.2);hit(x-2.35,z-.75,.2,.2);
    // Flour, the old stone, a cart waiting for the morning.
    tools.sack(x+1.75,z-.62);tools.sack(x+2.22,z-.82);tools.sack(x+1.98,z-.28);wheel(x-3.55,z-1.7,.72,.55);
    cart(x+6.6,z+.7,.35);tools.logs(x-5.1,z-4.6,1.45,6);
    fence([[x-9.5,z-1],[x-8.7,z-3.4],[x-8.4,z-6],[x-7.4,z-8.4],[x-5,z-10],[x-2,z-10.6]]);
    fence([[x+9.6,z-3],[x+8.7,z-5.6],[x+7,z-8],[x+4.6,z-9.8]]);
    rubble(x-6,z-7,5,2);rubble(x+5,z-6.5,5,1.8);
    grow(x,cz,3.4,5.2,60,[1,2,2],.72);grow(x,z,5,15,170,[2,0,1,2],.86);lawn(x,z,3,21,760)
  }
  function cart(x,z,turn){
    const c=cos(turn),s=sin(turn),y=height(x,z),P=(u,h,v)=>[x+u*c+v*s,y+h,z-u*s+v*c];shade(x,z,3,2.2);
    for(let i=0;i<5;i++)pole(P(-1.15,.86,-.52+.26*i),P(1.15,.86,-.52+.26*i),.105,i%2?honey:oak,i===4);
    for(const v of [-.68,.68]){
      for(const h of [1.08,1.30])pole(P(-1.2,h,v),P(1.2,h+.03,v),.055,0x3f6da8);
      for(const u of [-1.1,-.4,.4,1.1])pole(P(u,.8,v),P(u*1.03,1.40,v*1.05),.036,0x2f4f7d);
      // Spokes and rim.
      const V=v*1.32;for(let i=0;i<8;i++){const a=i/8*TAU+.2;pole(P(-.1,.62,V),P(-.1+.56*cos(a),.62+.56*sin(a),V),.03,0xc06a35,false)}
      for(let i=0;i<14;i++){const a=i/14*TAU,b=(i+1.08)/14*TAU;pole(P(-.1+.6*cos(a),.62+.6*sin(a),V),P(-.1+.6*cos(b),.62+.6*sin(b),V),.045,i%2?0x9a4d28:0xb86332,false)}
      pole(P(1.15,.84,v*.75),P(2.55,.12,v*.6),.05,oak)
    }
    pole(P(-.1,.62,-.95),P(-.1,.62,.95),.06,iron,false);
    // Half a load of straw.
    for(let i=0;i<150;i++){const u=r(-1.05,1.0),v=r(-.56,.56),h=.95+.42*(1-(u/1.2)**2)*(1-(v/.75)**2),q=r(-.5,.5);const [X,Y,Z]=P(u,h,v);turf.leaf([[X-.16*c,Y-.03,Z+.16*s],[X,Y+.05,Z],[X+.19*cos(turn+q),Y-.02,Z-.19*sin(turn+q)]],r(.014,.028),pick([0xf4d470,0xd99a30,0xb8741f,0xfbe9a4]),[s,.3,c])}
    taken.push([x,z,1.7]);hit(x,z,2.3*abs(c)+1.6*abs(s),2.3*abs(s)+1.6*abs(c))
  }
  function star([x,z]){
    // A low wall in a half-circle, open to the south and to the lane.
    let last=null;
    for(let i=0;i<=11;i++){const a=PI*.62+i/11*PI*.76,X=x+9.4*sin(a),Z=z-1+9.4*cos(a);if(last&&!onLane((X+last[0])/2,(Z+last[1])/2)&&!onLane(X,Z)&&!onLane(...last)){hands.wall(...last,X,Z,.56);hit((X+last[0])/2,(Z+last[1])/2,max(.5,abs(X-last[0])),max(.5,abs(Z-last[1])))}last=[X,Z]}
    // Kerb round the dial: one stone for each hour, the quarters lighter.
    for(let i=0;i<24;i++){const a=i/24*TAU,R=3.74,X=x+R*sin(a),Z=z+R*cos(a),N=[sin(a),0,cos(a)],S=[cos(a),0,-sin(a)],c=i%6?pick(rocks):0xc9b88a,o=hands.beds.at(X,Z),y=height(X,Z);hands.stone(o,[X,y+.065,Z],S,N,up,.95,.40,c,.03);hands.stone(o,[X+.19*N[0],y-.01,Z+.19*N[2]],S,up,N,.95,.16,c,.02)}
    // Somebody has been reckoning: a table, charts, an ink pot, a stool.
    const tx=x+5.3,tz=z-2.6,y=height(tx,tz);shade(tx,tz,2.1,1.6);
    tools.slab(tx,y+.80,tz,1.55,.07,.86,honey,.4);for(const [u,v] of [[-.62,-.3],[.62,-.3],[-.62,.3],[.62,.3]])pole([tx+u*cos(.4)+v*sin(.4),y,tz-u*sin(.4)+v*cos(.4)],[tx+u*cos(.4)+v*sin(.4),y+.78,tz-u*sin(.4)+v*cos(.4)],.045,oak,false);
    const o=hands.beds.at(tx,tz),S=[cos(.4),0,-sin(.4)],F=[-sin(.4),0,-cos(.4)];
    hands.stone(o,[tx-.12,y+.85,tz],S,F,up,.86,.60,0xf0e3bd,.008);hands.stone(o,[tx+.42,y+.86,tz+.1],[cos(.7),0,-sin(.7)],[-sin(.7),0,-cos(.7)],up,.42,.34,0x2f4f9d,.008);
    for(let i=0;i<7;i++){const a=i*2.4,q=.07+.03*i;hands.mark([0,.5,1].map(t=>[tx-.12+q*cos(a)+.05*t,y+.875,tz+q*sin(a)*.8+.02*t]),up,.014,hands.tone(0xffc93a))}
    for(const [u,c] of [[-.3,0xe8d6a8],[-.2,0xd9c08a]])pole([tx-.55,y+.89,tz+u],[tx+.05,y+.89,tz+u-.25],.036,c);
    hands.turned(tx+.62,y+.83,tz-.2,[[0,.05,iron],[.05,.055,0x3a5ba0],[.09,.03,iron],[.10,.004,dark]],{sides:8,w:.018,len:.07});
    hands.turned(tx+.5,height(tx+.5,tz+1.1),tz+1.1,[[0,.17,dark],[.36,.13,oak],[.40,.22,honey],[.46,.21,0xe0b06a],[.465,.004,0xe0b06a]],{sides:10,w:.03,len:.18});
    taken.push([tx,tz,1]);hit(tx,tz,1.6,1.1);
    tools.crate(x-5.9,z-3.2,.5,0xe9ddb8);tools.bench(x-6.4,z+1.6,1.35);
    rubble(x-7,z-7,6,2.4);rubble(x+7.5,z-6,6,2.4);
    grow(x,z-5.8,3.4,5.5,50,[0,3],.62);grow(x,z,5,15.5,200,[0,0,3,1],.88);lawn(x,z,4.2,17,520)
  }
  function letter([x,z]){
    stack(x-7.2,z-6.4,1.05);stack(x-10.6,z-3.1,.88);stack(x+7.6,z-8.2,1.12);stack(x+11.4,z-5,.92);stack(x-3.8,z-12.5,.95);stack(x+3.6,z-14.5,1);
    fence([[x-6.2,z-4.6],[x-4.3,z-5.6],[x-2.3,z-6.1]]);fence([[x+1.9,z-6.1],[x+3.9,z-5.7],[x+5.6,z-5.1]]);
    // The slope is stubble: the reaper has been here, and missed a few.
    for(let i=0;i<620;i++){const a=i*2.39996,q=3.2+13.5*Math.sqrt(d()),X=x+q*sin(a),Z=z-3+q*cos(a);if(onLane(X,Z)||taken.some(([u,v,w])=>hypot(X-u,Z-v)<w))continue;
      const y=height(X,Z)-.05,n=d()<.16;for(let k=0;k<3;k++){const top=turf.blade(0,X+r(-.12,.12),y,Z+r(-.1,.1),n?r(.55,.9):r(.12,.34),.03,a+k*2,r(-.15,.3),r(-.2,.1),pick([0xb98a34,0xd9a53c,0x8f7a34]),0xf8dd86,n?4:3,false);if(n&&k===1)turf.ear(0,top,a,.3,0xe2b045)}}
    hands.turned(x+1.45,height(x+1.45,z-2.0)-.02,z-2.0,[[0,.20,0x39476a],[.32,.18,0x8b97a0],[.52,.15,0xb4b8ac],[.60,.09,0xd3cfb2],[.62,.004,0xd3cfb2]],{sides:9,w:.045,len:.2,squash:.7});
    grow(x,z-2.6,1,3.2,46,[2,2,1],.72);grow(x,z,4,14,90,[2,1,2,0],.85)
  }
  function wharf([x,z]){
    boat(x-5.4,z-6.2,.9);boat(x-8.9,z-7.6,1.25);
    tools.cask(x+1.9,z-2.55,1.05);tools.cask(x+2.65,z-2.8,.95,false);tools.cask(x+2.2,z-3.35,1);
    tools.crate(x+.3,z+6.2,.2,0x9fb6c9);tools.crate(x+1.15,z+6.5,-.25,0xd98a4a);tools.pail(x-.5,z+6.1);
    coil(x+2.5,z+1.95,1.1);coil(x-.4,z-2.9,.9);tools.bench(x-3.2,z+3.3,PI);
    // Nets hung out to dry between three poles.
    const n=[[x-2.6,z-5.0],[x-.5,z-5.7],[x+1.7,z-5.6]].map(([u,v])=>[u,height(u,v),v]);
    n.forEach(([u,y,v],i)=>{pole([u,y-.2,v],[u+.04*i,y+2.05,v],.055,oak);hit(u,v,.2,.2);taken.push([u,v,.2]);
      if(!i)return;const [a,A,b]=n[i-1],sag=t=>.34*sin(PI*t),top=t=>[a+(u-a)*t,A+(y-A)*t+1.95-sag(t),b+(v-b)*t];
      pole(top(0),top(.5),.014,0xd6a55c,false);pole(top(.5),top(1),.014,0xd6a55c,false);
      const N=[-(v-b),0,u-a].map(q=>q/hypot(v-b,u-a)),out=hands.beds.at((a+u)/2,(b+v)/2);
      for(let k=0;k<30;k++)for(const s of [-1,1]){const t=k/30,l=1.25+.2*sin(k*.7),e=t+s*.17;const p=[0,.33,.66,1].map(q=>{const T=Math.min(1,max(0,t+(e-t)*q)),P=top(T);P[1]-=l*q;P[0]+=N[0]*.05*sin(q*3+k);P[2]+=N[2]*.05*sin(q*3+k);return P});out.touch(p,N,.0085,hands.tone(k%5?0x6f8f8a:0xb8a46a))}
      for(let k=0;k<7;k++){const P=top((k+.5)/7);hands.turned(P[0],P[1]-.06,P[2],[[0,.03,rust],[.05,.05,0xd98a4a],[.10,.03,rust]],{sides:6,w:.02,len:.05})}});
    // An anchor nobody has moved for years.
    const ax=x-1.8,az=z+4.6,y=height(ax,az);pole([ax,y+.05,az],[ax+.95,y+.55,az-.2],.045,iron);pole([ax+.75,y+.32,az-.62],[ax+.92,y+.62,az+.28],.035,oak);for(const s of [-1,1])pole([ax,y+.05,az],[ax+.32,y+.06,az+s*.52],.045,0x3b4c78);
    rubble(x+1,z-8,7,2.5);rubble(x+1.5,z+7,7,2.4);
    grow(x-4,z,3,13,150,[3,1,0],.74);lawn(x-4,z,2.5,14,400)
  }
  // Drawn up on land, painted in the colours of the south.
  function boat(x,z,turn){
    const c=cos(turn),s=sin(turn),y=height(x,z),n=9,L=3.7,half=t=>.66*sin(PI*Math.min(.985,max(.015,.06+.9*t)))**.62,tip=t=>.22*(2*t-1)**2;shade(x,z,3.6,3.6);
    const P=(t,q,h)=>{const u=(t-.5)*L,v=half(t)*q;return [x+u*c+v*s,y+h+tip(t)*1.4,z-u*s+v*c]},out=hands.beds.at(x,z);
    const strakes=[[.30,.62,.05,.26,0x24406f],[.62,.88,.26,.46,0x2f6f8f],[.88,1.0,.46,.62,0xc23c26],[1.0,1.05,.62,.72,0xf0d9a0]];
    for(const side of [-1,1])for(const [a,b,h0,h1,col] of strakes)for(let i=0;i<n;i++){
      const t=(i+.5)/n,A=P(t-.055,side*(a+b)/2,(h0+h1)/2),B=P(t+.055,side*(a+b)/2,(h0+h1)/2),l=hypot(...B.map((q,j)=>q-A[j])),S=B.map((q,j)=>(q-A[j])/l),lo=P(t,side*a,h0),hi=P(t,side*b,h1),U=hi.map((q,j)=>q-lo[j]),ul=hypot(...U)||1;for(let j=0;j<3;j++)U[j]/=ul;
      const N=[S[1]*U[2]-S[2]*U[1],S[2]*U[0]-S[0]*U[2],S[0]*U[1]-S[1]*U[0]],out_=N[0]*s*side+N[2]*c*side;if(out_<0)for(let j=0;j<3;j++)N[j]*=-1;
      const mid=lo.map((q,j)=>(q+hi[j])/2);hands.stone(out,mid,S,U,N,L/n*1.12,ul*1.12,col,.018);hands.stone(out,mid.map((q,j)=>q-N[j]*.05),S,U,N.map(q=>-q),L/n*1.12,ul*1.12,0x6a4630,.012)
    }
    for(let i=0;i<n;i++){const t=(i+.5)/n;hands.stone(out,P(t,0,.20),[c,0,-s],[s,0,c],up,L/n*1.1,half(t)*1.5,i%2?0x7a5236:0x5d4136,.01)}
    for(const t of [.28,.52,.74])pole(P(t,-.98,.56),P(t,.98,.56),.085,honey);
    pole(P(.5,0,.30),P(.62,1,.70),.028,0xe0b06a);pole(P(.95,.15,.66),P(.22,-.35,.66),.03,oak);
    // Kept from rolling by two blocks.
    for(const q of [-1,1])hands.boulder(x+q*.62*s,y-.03,z+q*.62*c,.34,.24,.3,pick(rocks));
    taken.push([x,z,1.9]);hit(x,z,3.4*abs(c)+1.3*abs(s),3.4*abs(s)+1.3*abs(c))
  }
  mill(bases.mill);star(bases.orbit);letter(bases.letter);wharf(bases.quay)
}
