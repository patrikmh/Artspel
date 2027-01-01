import {dice,rgb} from './mason.js';
import {houses,tall} from './lots.js';
import {MAT} from './stuff.js';
import {signs} from './signs.js';
// The houses, twice over: once as they stand when you walk past them, with
// sills you could put a bottle on, and once as they look from three streets
// away, when all that is left is brick, a cornice and lit windows.
const {max,min,abs,round,floor,sin,cos,PI,hypot}=Math;
export const KERB=.15;
const stone=0xb8b0a2,limestone=0xc9c2b2,iron=0x23272a,black=0x14161a,wood=0x3a2a20;
const shade=(c,k)=>{const q=typeof c==='number'?rgb(c):c;return q.map(v=>max(0,min(255,v*k)))};
export const home=(M,h)=>M.home(h.x,KERB,h.z,h.t[0],h.t[1]);
export const spot=(h,u,w)=>[h.x+h.t[0]*u+h.n[0]*w,h.z+h.t[1]*u+h.n[1]*w];

// One window: the brick turns in, the sash sits deep, the sill sticks out.
function sash(M,h,uc,y,w,H,seed,{lintel=h.lintel,deep=.15,sill=true,frame=h.trim}={}){
  const u0=uc-w/2,u1=uc+w/2,y1=y+H;M.use(h.brick,h.tint,h.seed);
  M.face([u0,y,0],[u0,y,-deep],[u0,y1,-deep],[u0,y1,0],[1,0,0],[[0,y],[deep,y],[deep,y1],[0,y1]],[.75,.4,.35,.6]);
  M.face([u1,y,-deep],[u1,y,0],[u1,y1,0],[u1,y1,-deep],[-1,0,0],[[0,y],[deep,y],[deep,y1],[0,y1]],[.4,.75,.6,.35]);
  M.face([u0,y1,-deep],[u1,y1,-deep],[u1,y1,0],[u0,y1,0],[0,-1,0],[[u0,0],[u1,0],[u1,deep],[u0,deep]],[.2,.2,.35,.35]);
  M.use(MAT.glass,frame);M.pane(u0,y,u1,y1,-deep,seed,h.muntins);
  if(sill){M.use(MAT.lime,shade(h.brick===3?0x7a6052:stone,.92),h.seed);M.box(u0-.08,y-.12,-deep,u1+.08,y,.075,'b')}
  if(lintel===0){M.use(MAT.lime,h.brick===3?0x7a6052:stone,h.seed);M.box(u0-.13,y1,0,u1+.13,y1+.21,.045,'b')}
  else if(lintel===1){M.use(MAT.lime,h.brick===3?0x7a6052:limestone,h.seed);M.box(u0-.12,y1,0,u1+.12,y1+.2,.05,'bt');M.moulding(u0-.17,u1+.17,[[y1+.18,.05],[y1+.21,.13],[y1+.29,.16],[y1+.33,.0]])}
  else if(lintel===2){
    // A flat arch: bricks on end, and a keystone.
    M.use(h.brick,shade(h.tint,1.12),h.seed);M.face([u0-.1,y1,.012],[u1+.1,y1,.012],[u1+.16,y1+.23,.012],[u0-.16,y1+.23,.012],[0,0,1],[[0,0],[0,w+.2],[.23,w+.2],[.23,0]],[.8,.8,1,1]);
    M.use(MAT.lime,limestone,h.seed);M.box(uc-.07,y1-.02,0,uc+.07,y1+.27,.05,'b');
  }
}
// A floor of wall with its windows cut out of it.
function storey(M,h,y,fh,list,{ao=1,top=1}={}){
  let u=0;const W=h.w;M.use(h.brick,h.tint,h.seed);
  for(const q of list){const u0=q.u-q.w/2,u1=q.u+q.w/2;M.use(h.brick,h.tint,h.seed);M.wall(u,y,u0,y+fh,0,ao,top);M.wall(u0,y,u1,q.y,0,ao*.8,ao*.62);M.wall(u0,q.y+q.H,u1,y+fh,0,.75*top,top);u=u1}
  M.wall(u,y,W,y+fh,0,ao,top);
}
const cornices=[
  [[-.62,0],[-.60,.05],[-.46,.06],[-.44,.10],[-.16,.12],[-.12,.30],[-.02,.36],[.03,.44],[.13,.47],[.17,.40],[.19,0]],
  [[-.34,0],[-.32,.06],[-.18,.07],[-.14,.20],[-.04,.24],[.0,.30],[.09,.32],[.11,0]],
  [[-.9,0],[-.88,.07],[-.70,.09],[-.66,.16],[-.30,.18],[-.24,.42],[-.10,.48],[-.05,.58],[.08,.62],[.13,.55],[.16,0]]
];
function cornice(M,h,near=true){
  const p=cornices[h.cornice%3],H=h.H,over=max(...p.map(q=>q[1])),a=h.ends[0]?-over:-.04,b=h.w+(h.ends[1]?over:.04);
  M.use(near?MAT.iron:MAT.flat,near?h.trim:shade(h.trim,.55),h.seed);M.moulding(a,b,p.map(([y,w])=>[y+H,w]));
  if(near&&h.cornice!==1){const n=max(2,round(h.w/.62));for(let i=0;i<=n;i++){const u=.12+(h.w-.24)*i/n,big=h.cornice===2&&(i===0||i===n);M.box(u-(big?.09:.05),H-(big?.95:.42),.05,u+(big?.09:.05),H-.1,big?.44:.30,'bt')}}
  return over;
}
function roof(M,h,near){
  const d=h.deep,H=h.H;M.use(MAT.roof,near?0xb5b5b5:0xa0a0a0,h.seed);
  const [d0,d1]=h.back||[d,d],square=d0===d1;M.face([0,H,0],[h.w,H,0],[h.w,H,-d1],[0,H,-d0],[0,1,0],[[0,0],[h.w,0],[h.w,d1],[0,d0]]);
  M.use(near?h.brick:MAT.flat,near?shade(h.tint,.82):shade(h.brick===2||h.brick===4?0x5a554c:0x4a352c,.8),h.seed+9);
  if(!h.ends[0])M.face([0,0,-d],[0,0,0],[0,H,0],[0,H,-d],[-1,0,0],[[0,0],[d,0],[d,H],[0,H]]);
  if(!h.ends[1])M.face([h.w,0,0],[h.w,0,-d],[h.w,H,-d],[h.w,H,0],[1,0,0],[[0,0],[d,0],[d,H],[0,H]]);
  if(hypot(h.w,d0-d1)>.5)M.face([h.w,0,-d1],[0,0,-d0],[0,H,-d0],[h.w,H,-d1],[0,0,-1],[[0,0],[h.w,0],[h.w,H],[0,H]]);
  if(!square||h.ends[0]||h.ends[1])return;
  // A wall round the roof, a hut over the stairs, a pane of light over them.
  const q=dice(h.seed*7+1),wall=near?h.brick:MAT.flat,tint=near?shade(h.tint,.8):shade(h.brick===2||h.brick===4?0x5a554c:0x4a352c,.8),P=.42+.3*q();M.use(wall,tint,h.seed);M.box(0,H,-d,h.w,H+P,-d+.24,'u');M.box(0,H,-d+.24,.24,H+P,-.05,'uf');M.box(h.w-.24,H,-d+.24,h.w,H+P,-.05,'uf');if(near){M.use(MAT.lime,0x8a857a,h.seed);M.box(-.03,H+P,-d-.03,h.w+.03,H+P+.06,-d+.27,'u');M.box(-.03,H+P,-d+.27,.27,H+P+.06,-.05,'uf');M.box(h.w-.27,H+P,-d+.27,h.w+.03,H+P+.06,-.05,'uf')}
  if(h.w>4.5&&d>6&&h.kind!=='theatre'){const u=q()<.5?.8:h.w-2.6;M.use(wall,tint,h.seed+3);M.box(u,H,-d*.72,u+1.8,H+2.2,-d*.72+2.6,'u');M.use(MAT.roof,0x909090,h.seed);M.box(u-.1,H+2.2,-d*.72-.1,u+1.9,H+2.32,-d*.72+2.7,'');if(near){M.use(MAT.enamel,0x4a3a30,3);M.box(u+.45,H+.05,-d*.72+2.6,u+1.3,H+2.0,-d*.72+2.64,'b')}
    const v=u<h.w/2?h.w-2.0:.7;if(v>.4&&v+1.2<h.w){M.use(MAT.iron,0x3a3d40,h.seed);M.box(v,H,-d*.5,v+1.2,H+.35,-d*.5+1.6,'ut');M.use(MAT.lit,0,0,0);M.use(MAT.lamp,h.seed%3?0x4a3a22:0xffc880,0,h.seed%3?2:7);M.face([v,H+.35,-d*.5+1.6],[v+1.2,H+.35,-d*.5+1.6],[v+1.2,H+.62,-d*.5+.8],[v,H+.62,-d*.5+.8],[0,.95,.3],[[0,0],[1,0],[1,1],[0,1]]);M.face([v+1.2,H+.35,-d*.5],[v,H+.35,-d*.5],[v,H+.62,-d*.5+.8],[v+1.2,H+.62,-d*.5+.8],[0,.95,-.3],[[0,0],[1,0],[1,1],[0,1]])}}
  if(near){// Vents, a wireless aerial, and washing that has frozen stiff.
    M.use(MAT.iron,0x5a5d60,h.seed);for(let i=0;i<3;i++){const x=.6+q()*(h.w-1.2),w=-1.2-q()*(d-3),p=M.at(x,H,w);M.turn(p[0],p[1],p[2],[[0,.07],[.5+.4*q(),.07],[.52+.4*q(),.13],[.75,.13],[.85,.02]],8)}
    if(h.seed%3===0&&d>5){const a=M.at(.5,H,-2),b=M.at(h.w-.5,H,-d+1);M.tube([a,[a[0],a[1]+2.6,a[2]]],.02,4,{world:true});M.tube([b,[b[0],b[1]+2.6,b[2]]],.02,4,{world:true});M.tube([[a[0],a[1]+2.5,a[2]],[(a[0]+b[0])/2,a[1]+2.2,(a[2]+b[2])/2],[b[0],b[1]+2.5,b[2]]],.006,3,{world:true})}}
  flanks(M,h,near,q);
}
// Where the neighbour is lower: a flue, a window somebody has bricked up, and
// what was painted there before the first war.
function flanks(M,h,near,q){
  if(!h.beside)return;for(const s of [0,1]){const low=h.beside[s];if(low===null||h.H-low<3.2||h.deep<5)continue;const a=low+.5,b=h.H-.3,H=b-a,k=signs.word('ghost'+(h.seed+s)%3),o=M.o,t=M.t,p=M.at(s?h.w:0,0,0),n=M.dir(s?1:-1,0,0);
    // Stand in front of that wall: u runs along it.
    M.home(p[0]+(s?0:-1)*0+(s?0:M.w[0]*-h.deep),p[1],p[2]+(s?0:M.w[1]*-h.deep),...(s?[-M.w[0],-M.w[1]]:[M.w[0],M.w[1]]));const D=h.deep;void n;
    if(k&&(h.seed+s)%3!==1&&H>2.8){const W=min(D-1.4,H*1.02,6.5),y=b-W/k.ratio-.2;M.use(MAT.sign,0x74706a,h.seed);M.sheet((D-W)/2,y,(D+W)/2,y+W/k.ratio,.012,k.uv)}
    if(near){M.use(MAT.iron,0x6a6058,h.seed);const u=s?D-.5:.5;M.tube([[u,low+.4,.10],[u,h.H+1.0,.10]],.085,8);for(let y=low+1.4;y<h.H;y+=2.2)M.box(u-.12,y,0,u+.12,y+.04,.20,'b');M.use(h.brick===0?1:0,0x9a9088,h.seed+5);for(let i=0;i<2;i++){const c=D*(.30+.42*i),y=a+.4+(i?1.2:0);if(y+1.6<b&&((h.seed>>i)&1))M.box(c-.45,y,0,c+.45,y+1.6,.015,'b')}
      // Tar, where the taller roof next door used to be.
      if((h.seed>>2)&1){M.use(MAT.flat,0x0e0c0b);const y=min(b-.4,low+2.4);M.tube([[.3,y,.01],[D*.5,y+.9,.01],[D-.3,y,.01]],.05,4)}}
    M.o=o;M.t=t;M.w=[-t[1],t[0]]}
}
function chimneys(M,h,r){
  const n=h.kind==='tower'?0:1+(r()<.5);
  for(let i=0;i<n;i++){const u=i?h.w-.75:.12,w=-2-r()*3,t=.9+r()*1.1;if((h.back?.[i]??9)<6.5)continue;M.use(h.brick,shade(h.tint,.8),h.seed);M.box(u,h.H,w-1.1,u+.62,h.H+t,w,'u');M.use(MAT.flat,0x5a3a2c);for(let k=0;k<3;k++){const [x,z]=[u+.31,w-.25-k*.3],p=M.at(x,h.H+t,z);M.turn(p[0],p[1],p[2],[[0,.07],[.32,.085],[.33,.05]],6)}}
}
// Black iron down the front, a floor at a time.
function escape(M,h,near){
  const W=min(h.w-1.2,3.5),u0=(h.w-W)/2,u1=u0+W,d=.92,n=h.floors-1;M.use(near?MAT.iron:MAT.flat,near?0x2b2d30:0x0b0c0d,h.seed);
  for(let f=0;f<n;f++){
    const y=h.ground+f*h.fh+.12,R=.88;
    if(near){for(let i=0;i<6;i++){const w=.05+i*(d-.1)/5;M.box(u0,y-.03,w-.045,u1,y,w+.045,'lr')}M.box(u0,y-.09,d-.04,u1,y-.03,d,'lr');for(const u of [u0+.1,u1-.14])M.tube([[u,y-.7,.01],[u,y-.06,d-.1]],.014,4)}
    else M.box(u0,y-.05,.02,u1,y,d,'');
    M.box(u0,y+R-.03,d-.03,u1,y+R,d,'');for(const u of [u0,u1-.03])M.box(u,y+R-.03,0,u+.03,y+R,d,'');
    if(near){M.box(u0,y+.45,d-.02,u1,y+.47,d,'');const k=round(W/.15);for(let i=0;i<=k;i++){const u=u0+W*i/k;M.box(u-.007,y,d-.02,u+.007,y+R,d-.006,'tu')}for(let i=1;i<5;i++)for(const u of [u0+.007,u1-.007])M.box(u-.007,y,d*i/5-.007,u+.007,y+R,d*i/5+.007,'tu')}
    if(f<n-1){
      // The stair to the next one, always leaning the other way.
      const s=f%2?-1:1,a=s>0?u0+.35:u1-.35,b=s>0?u1-.75:u0+.75,y1=y+h.fh;
      for(const w of near?[.16,.56]:[.36])M.tube([[a,y,w],[b,y1,w]],near?.022:.045,4);
      if(near&&(h.seed+f)%3===0){const u=s>0?u1-.55:u0+.30,p=M.at(u,y,d-.28);M.use(MAT.brown,0xc08a6a,3);M.turn(p[0],p[1],p[2],[[0,.07],[.14,.10],[.16,.105],[.165,.09]],9);M.use(MAT.leaf,0x24361c);for(let i=0;i<9;i++){const a=i*2.4,l=.10+.03*(i%3);M.tube([[u+.03*cos(a),y+.15,d-.28+.03*sin(a)],[u+l*cos(a)*.7,y+.30,d-.28+l*sin(a)*.7],[u+l*cos(a),y+.24,d-.28+l*sin(a)]],[.008,.02,.004],4)}}
      if(near&&(h.seed+f)%4===1){M.use(MAT.cloth,[0x8a3a34,0x3a5a7a,0xb8a888][(h.seed+f)%3],5);const u=u0+W*.35;for(const [w,g] of [[d+.004,1],[d-.034,-1]])M.face(...(g>0?[[u,y+.22,w],[u+.8,y+.26,w],[u+.8,y+.91,w],[u,y+.91,w]]:[[u+.8,y+.40,w],[u,y+.36,w],[u,y+.91,w],[u+.8,y+.91,w]]),[0,0,g],[[0,0],[.8,0],[.8,.7],[0,.7]]);M.box(u,y+.895,d-.036,u+.8,y+.912,d+.006,'')}
      if(near)for(let i=1;i<11;i++){const t=i/11,u=a+(b-a)*t;M.box(u-.10,y+(y1-y)*t-.012,.16,u+.10,y+(y1-y)*t,.56,'tb')}
    }
  }
  if(near){const u=u1-.55,y=h.ground+.12;for(const k of [0,.36])M.tube([[u+k,y+1,.99],[u+k,y-2,.99]],.014,4);for(let i=0;i<9;i++)M.tube([[u,y-1.9+i*.32,.99],[u+.36,y-1.9+i*.32,.99]],.01,4)}
}
// A front door with a light over it.
export function door(M,uc,y,w,H,{colour=0x3a1e18,frame=0xd8d0c0,seed=7,deep=.28,transom=.42,lit=true,surround=true}={}){
  const u0=uc-w/2,u1=uc+w/2,y1=y+H;M.use(MAT.wood,frame,seed);
  M.face([u0,y,0],[u0,y,-deep],[u0,y1,-deep],[u0,y1,0],[1,0,0],[[0,y],[deep,y],[deep,y1],[0,y1]],[.8,.4,.4,.6]);M.face([u1,y,-deep],[u1,y,0],[u1,y1,0],[u1,y1,-deep],[-1,0,0],[[0,y],[deep,y],[deep,y1],[0,y1]],[.4,.8,.6,.4]);
  M.face([u0,y1,-deep],[u1,y1,-deep],[u1,y1,0],[u0,y1,0],[0,-1,0],[[u0,0],[u1,0],[u1,deep],[u0,deep]],[.2,.2,.4,.4]);
  const top=y1-transom;M.use(MAT.enamel,colour,seed);M.wall(u0,y,u1,top-.07,-deep,.6,.8);
  for(const [a,b] of [[.08,.40],[.48,.92]])for(const s of [0,1]){const p0=u0+w*(s?.54:.08),p1=u0+w*(s?.92:.46);M.box(p0,y+(top-y)*a,-deep,p1,y+(top-y)*b,-deep+.022,'b')}
  M.use(MAT.chrome,0xb98a3e,seed);M.box(uc-.13,y+.92,-deep+.02,uc+.13,y+.99,-deep+.032,'b');M.box(u0+.05,y+.03,-deep,u1-.05,y+.17,-deep+.012,'b');
  M.use(MAT.wood,frame,seed);M.box(u0,top-.07,-deep,u1,top,-deep+.05,'blr');
  M.use(MAT.glass,frame);M.pane(u0,top,u1,y1,-deep,lit?(seed*7+3)&255:seed,false);
  M.use(MAT.chrome,0xb98a3e,seed);const k=M.at(u1-.14,y+1.02,-deep+.05);M.turn(k[0],k[1]-.03,k[2],[[0,.01],[.02,.03],[.045,.03],[.06,.008]],8);
  if(surround){M.use(MAT.lime,frame,seed);for(const s of [-1,1])M.box(s<0?u0-.24:u1,y,0,s<0?u0:u1+.24,y1+.04,.07,'b');M.box(u0-.28,y1+.04,0,u1+.28,y1+.30,.10,'bt');M.moulding(u0-.36,u1+.36,[[y1+.30,.10],[y1+.33,.2],[y1+.42,.24],[y1+.47,.02]])}
}
// Stone steps with an iron rail that thousands of hands have polished.
function stoop(M,h,uc){
  const top=h.ground,n=max(5,round(top/.2)),run=.265,w=1.35,u0=uc-w/2,u1=uc+w/2,L=n*run;M.use(MAT.brown,h.brick===3?0xb5a498:0xc4b4a6,h.seed);
  for(let i=0;i<n;i++){const y=top*(n-i)/n,out=(i+1)*run;M.face([u0,y-top/n,out],[u1,y-top/n,out],[u1,y,out],[u0,y,out],[0,0,1],[[u0,y-.2],[u1,y-.2],[u1,y],[u0,y]],[.5,.5,.95,.95]);M.face([u0,y,out],[u1,y,out],[u1,y,out-run],[u0,y,out-run],[0,1,0],[[u0,0],[u1,0],[u1,run],[u0,run]],[1,1,.6,.6])}
  for(const s of [0,1]){const u=s?u1:u0-.2;for(let i=0;i<n;i++){const y=top*(n-i)/n+.03;M.box(u,0,i*run,u+.2,y,(i+1)*run+(i===n-1?.02:0),'bu')}}
  M.use(MAT.iron,0x3a3d40,h.seed);
  for(const u of [u0-.1,u1+.1]){
    const a=[u,top+.92,.05],b=[u,.98,L+.02];M.tube([a,b],.026,6);M.tube([[u,top+.14,.05],[u,.2,L+.02]],.014,5);
    for(let i=0;i<=n*2;i++){const t=i/(n*2);M.tube([[u,top*(1-t)+.1+.06*t,.05+t*(L-.03)],[u,(top+.92)*(1-t)+.98*t,.05+t*(L-.03)]],.0095,4)}
    const p=M.at(u,0,L+.03);M.turn(p[0],p[1],p[2],[[0,.075],[.08,.08],[.12,.05],[.95,.045],[1.0,.07],[1.06,.075],[1.13,.045],[1.18,.05],[1.24,.02],[1.27,.001]],10);
  }
}
function railing(M,u0,u1,w,H=.92){
  if(u1-u0<.3)return;M.use(MAT.iron,0x34373a,3);M.box(u0,H-.06,w-.02,u1,H-.03,w+.02,'');M.box(u0,.12,w-.015,u1,.145,w+.015,'');const n=max(2,round((u1-u0)/.135));
  for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;M.tube([[u,0,w],[u,H,w],[u,H+.06,w],[u,H+.115,w]],[.009,.009,.018,.001],4)}
}
// A shop: bulkhead, plate glass, transom, name, and a door set back between.
function shop(M,h,near,r){
  const W=h.w,G=h.ground,base=.52,glass=2.62,trans=3.02,paint=[0x1f3a30,0x5a1c1a,0x1d2a44,0x2a1c14,0x6a5a3a,0x23262a][h.seed%6],pil=.22,hall=h.kind==='tenement'&&W>6?1.35:0;
  M.use(MAT.enamel,paint,h.seed);
  const a=pil,b=W-pil-hall,dw=1.05,mid=h.seed%3===0?a+dw/2+.1:(a+b)/2,parts=[[a,mid-dw/2],[mid+dw/2,b]].filter(([p,q])=>q-p>.5),cell=(h.shop%20+20)%20,open=(h.seed%7)<5?0:200;
  if(!near){M.use(MAT.shop,paint);for(const [p,q] of parts)M.pane(p,base,q,glass,-.05,min(255,cell+open));M.use(MAT.flat,shade(paint,.6));M.wall(0,0,W,base);M.wall(0,glass,W,G);M.wall(0,base,a,glass);M.wall(b,base,W,glass);M.wall(mid-dw/2,base,mid+dw/2,glass);return}
  for(const u of [0,W-pil,...(hall?[b]:[])])M.box(u,0,-.1,u+pil,trans+.12,.08,'b');
  for(const [p,q] of parts){
    M.use(h.seed%2?MAT.tile:MAT.wood,h.seed%2?shade(paint,1.6):paint,h.seed);M.box(p,0,-.08,q,base,.02,'blr');M.use(MAT.lime,stone);M.box(p,base,-.1,q,base+.05,.06,'b');
    M.use(MAT.shop,paint);M.pane(p,base+.05,q,glass,-.03,min(255,cell+open));
    // Bronze bars between the big panes.
    M.use(MAT.chrome,0x8a7450);const n=max(1,round((q-p)/2.1));for(let i=0;i<=n;i++){const u=p+(q-p)*i/n;M.box(max(p,u-.02),base,-.04,min(q,u+.02),glass,.02,'b')}M.box(p,glass-.02,-.04,q,glass+.04,.03,'b');
  }
  M.use(MAT.glass,paint);{const n=max(2,round((b-a)/.9));for(let i=0;i<n;i++)M.pane(a+(b-a)*i/n+.03,glass+.05,a+(b-a)*(i+1)/n-.03,trans-.02,-.05,open?9:(h.seed*3+i)&255)}
  M.use(MAT.enamel,paint,h.seed);M.box(a,trans-.03,-.06,b,trans+.05,.05,'b');
  // The entrance: a tiled step back into the light.
  const D=.95,e0=mid-dw/2,e1=mid+dw/2;M.use(MAT.shop,paint);
  M.face([e0,.05,0],[e0+.12,.05,-D],[e0+.12,glass,-D],[e0,glass,0],[.99,0,.12],[[0,0],[.9,0],[.9,2],[0,2]]);for(let k=0;k<4;k++){const q=(M.n-4+k)*4;M.K[q+1]=min(255,cell+open);M.K[q+2]=38;M.K[q+3]=100}
  M.face([e1-.12,.05,-D],[e1,.05,0],[e1,glass,0],[e1-.12,glass,-D],[-.99,0,.12],[[0,0],[.9,0],[.9,2],[0,2]]);for(let k=0;k<4;k++){const q=(M.n-4+k)*4;M.K[q+1]=min(255,cell+open);M.K[q+2]=38;M.K[q+3]=100}
  M.use(MAT.enamel,paint,h.seed);M.box(e0+.12,0,-D-.03,e1-.12,.75,-D+.03,'blr');M.use(MAT.chrome,0xa08048);M.box(e0+.2,.06,-D+.03,e1-.2,.22,-D+.036,'b');M.tube([[e0+.28,.95,-D+.08],[e0+.28,1.25,-D+.08]],.013,7);M.use(MAT.enamel,paint,h.seed);for(const u of [e0+.12,e1-.2])M.box(u,.75,-D-.03,u+.08,glass-.3,-D+.03,'b');M.box(e0+.12,glass-.42,-D-.03,e1-.12,glass-.3,-D+.03,'b');
  M.use(MAT.shop,paint);M.pane(e0+.2,.75,e1-.2,glass-.42,-D,min(255,cell+open));M.use(MAT.glass,paint);M.pane(e0+.12,glass-.3,e1-.12,glass,-D,open?9:33);
  M.use(MAT.tile,0xd0ccc0,h.seed);M.face([e0,.02,0],[e1,.02,0],[e1-.12,.02,-D],[e0+.12,.02,-D],[0,1,0],[[0,0],[dw,0],[dw,D],[0,D]],[.9,.9,.5,.5]);
  M.use(MAT.flat,0x2a221c);M.face([e0,glass,-D],[e1,glass,-D],[e1,glass,0],[e0,glass,0],[0,-1,0],[[0,0],[1,0],[1,1],[0,1]],[.5,.5,.7,.7]);
  // Name board and a small cornice over it.
  M.use(MAT.enamel,shade(paint,.9),h.seed);M.box(0,trans+.05,-.02,W,G-.12,.09,'b');M.moulding(-.04,W+.04,[[G-.14,.09],[G-.10,.24],[G-.02,.28],[G+.05,.24],[G+.09,.0]]);
  const s=signs.board(h.shop,h.seed);if(s){const H=G-.12-(trans+.05)-.10,w=min(b-a-.3,H*s.ratio);M.use(MAT.sign,0xb5b5b5,h.seed);M.sheet((a+b)/2-w/2,trans+.10,(a+b)/2+w/2,trans+.10+H,.095,s.uv)}
  if(hall)door(M,b+pil+(hall-pil)*.5+.0,.02,.92,2.55,{colour:[0x2a1c16,0x1f2f2a,0x3a1614][h.seed%3],frame:h.trim,seed:h.seed,surround:false});
  if(hall){M.use(h.brick,h.tint,h.seed);const c=b+pil+(hall-pil)*.5;M.wall(b+pil,0,c-.46,trans+.05);M.wall(c+.46,0,W-pil,trans+.05);M.wall(c-.46,2.57,c+.46,trans+.05)}
  // An awning somebody forgot to roll up, still dripping.
  if(h.seed%5===1||h.seed%5===3){
    const y=trans+.02,out=1.25,dy=.62,n=max(6,round((b-a)/.32)),c=[[0xc9c0a8,0x6a1f1c],[0xc4bca4,0x274a3a],[0xbfb8a4,0x24386a],[0x8a7f6a,0x8a7f6a]][h.seed%4];
    // Canvas belly between the rafters, and a scalloped edge that drips.
    const rows=[0,.25,.5,.75,1],P=(t,k)=>[y-dy*t-.045*sin(t*PI)*k,.1+(out-.1)*t];
    for(let i=0;i<n;i++){const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n,belly=q=>.55+.45*sin(((q-a)/(b-a))*PI*max(2,round((b-a)/1.4)))**2;M.use(MAT.cloth,c[i%2],h.seed);
      for(let k=1;k<rows.length;k++){const p0=P(rows[k-1],belly(u)),p1=P(rows[k-1],belly(v)),q0=P(rows[k],belly(u)),q1=P(rows[k],belly(v)),l=hypot(q0[0]-p0[0],q0[1]-p0[1]),N=[0,(q0[1]-p0[1])/l,(p0[0]-q0[0])/l],t=rows[k-1]*1.4,e=rows[k]*1.4;M.face([u,...q0],[v,...q1],[v,...p1],[u,...p0],N,[[u,e],[v,e],[v,t],[u,t]],[.95,.95,.85,.85]);M.face([v,q1[0]-.004,q1[1]],[u,q0[0]-.004,q0[1]],[u,p0[0]-.004,p0[1]],[v,p1[0]-.004,p1[1]],N.map(q=>-q),[[v,e],[u,e],[u,t],[v,t]],[.5,.5,.35,.35])}
      const w=v-u,f=M.n,S=6;for(const g of [1,-1]){const f=M.n;for(let k=0;k<=S;k++){const x=u+w*k/S,d=.11+.085*sin(k/S*PI);M.vert(M.at(x,y-dy,out+(g<0?-.005:0)),M.dir(0,0,g),x,.2,g>0?.95:.45);M.vert(M.at(x,y-dy-d,out+(g<0?-.005:0)),M.dir(0,0,g),x,.2-d,g>0?.95:.45)}for(let k=0;k<S;k++){const p=f+k*2;g>0?(M.tri(p,p+1,p+3),M.tri(p,p+3,p+2)):(M.tri(p,p+3,p+1),M.tri(p,p+2,p+3))}}void f;
      if((i*7+h.seed)%4===0){M.use(MAT.gloss,0x8a9098);const p=M.at((u+v)/2,y-dy-.205,out);M.turn(p[0],p[1]-.012,p[2],[[0,.001],[.005,.0055],[.010,.004],[.020,.001]],5)}}
    M.use(MAT.enamel,0xb8b0a0,3);M.box(a-.02,y-.03,.02,b+.02,y+.05,.16,'b');M.use(MAT.iron,0x3a3d40);M.tube([[a,y-dy,out-.01],[b,y-dy,out-.01]],.013,6);
    M.use(MAT.iron,0x3a3d40);for(const u of [a+.05,b-.05])M.tube([[u,y-1.0,.08],[u,y-dy-.02,out-.02]],.014,5);
  }
}
const layout=(h,f)=>{
  const n=h.bays,b=h.w/n,w=h.wide?b*.72:h.kind==='tower'?min(1.15,b*.5):min(1.12,b*.47),out=[];
  for(let i=0;i<n;i++)out.push({u:b*(i+.5),w,i});return out;
};
// ——— Close by ———
export function raise(M,h){
  const r=dice(h.seed*131+7),first=h.kind==='row'?0:1;home(M,h);
  if(h.kind==='gas'||h.kind==='theatre')return special(M,h,r);
  let y=h.kind==='row'?h.ground:h.ground;const n=h.kind==='row'?h.floors:h.floors-1;
  if(h.kind==='row'){
    // The basement looks out through bars into its little yard.
    const db=h.stoop<0?0:h.bays-1,bw=h.w/h.bays,uc=bw*(db+.5);h.door=uc;
    M.use(MAT.brown,h.brick===3?h.tint:0xb4a294,h.seed);const lows=layout(h).filter(q=>q.i!==db);let u=0;for(const q of lows){const a=q.u-.5,b=q.u+.5;M.wall(u,0,a,h.ground,.03,.55,.9);M.wall(a,0,b,.28,.03,.5,.6);M.wall(a,h.ground-.18,b,h.ground,.03,.8,.9);u=b}M.wall(u,0,h.w,h.ground,.03,.55,.9);
    for(const q of lows){M.use(MAT.glass,h.trim);M.pane(q.u-.5,.28,q.u+.5,h.ground-.18,-.06,(h.seed+q.i*31+90)&255);M.use(MAT.iron,iron);for(let i=1;i<7;i++)M.box(q.u-.5+i/7-.008,.28,.0,q.u-.5+i/7+.008,h.ground-.18,.016,'btu')}
    M.use(MAT.lime,h.brick===3?0x7a6052:stone,h.seed);M.box(0,h.ground-.07,0,h.w,h.ground+.05,.07,'b');stoop(M,h,uc);
    const e=.98;railing(M,.05,uc-.95,e);railing(M,uc+.95,h.w-.05,e);
  }else if(h.shop>=0)shop(M,h,true,r);
  else if(h.kind!=='club')lobby(M,h,r);
  for(let f=0;f<n;f++){
    const last=f===n-1,parlour=h.kind==='row'&&f===0,H=parlour?2.25:h.wide?2.35:h.kind==='tower'?1.7:last&&h.kind==='row'?1.5:1.8,sill=parlour?.38:.82,db=h.kind==='row'&&f===0?(h.stoop<0?0:h.bays-1):-1;
    const list=layout(h,f).filter(q=>q.i!==db).map(q=>({...q,y:y+sill,H}));
    if(db>=0){const u=h.w/h.bays*(db+.5);list.push({u,w:1.12,y,H:2.75,door:true});list.sort((a,b)=>a.u-b.u)}
    storey(M,h,y,h.fh+(last?h.H-y-h.fh:0),list,{ao:1,top:last?.45:1});
    for(const q of list){if(q.door)door(M,q.u,y,1.12,2.75,{colour:[0x4a1512,0x14261f,0x1a2238,0x2b1a12,0x0f1012][h.seed%5],frame:h.brick===3?0x9a8272:0xd4ccba,seed:h.seed});else if(h.wide)big(M,h,q,(h.seed+f*37+q.i*11)&255);else sash(M,h,q.u,q.y,q.w,q.H,(h.seed+f*37+q.i*11)&255,{lintel:h.kind==='tower'?(f%4===0?0:3):h.lintel})}
    if((h.kind==='tower'||h.kind==='loft')&&f%4===3||h.kind==='tenement'&&f===0&&h.cornice===2){M.use(MAT.lime,stone,h.seed);M.box(-.01,y-.10,0,h.w+.01,y+.06,.07,'b')}
    y+=h.fh;
  }
  cornice(M,h);roof(M,h,true);chimneys(M,h,r);if(h.escape)escape(M,h,true);
  if(h.board)board(M,h,r);
}
function big(M,h,q,seed){
  const n=3,g=q.w/n;M.use(MAT.glass,0x3a3f3c);M.pane(q.u-q.w/2,q.y,q.u+q.w/2,q.y+q.H,-.12,seed,true);
  M.use(MAT.iron,0x4a4f4c,h.seed);for(let i=0;i<=n;i++){const u=q.u-q.w/2+g*i;M.box(max(q.u-q.w/2,u-.03),q.y,-.12,min(q.u+q.w/2,u+.03),q.y+q.H,-.03,'b')}
  M.use(MAT.lime,stone,h.seed);M.box(q.u-q.w/2-.08,q.y-.14,-.12,q.u+q.w/2+.08,q.y,.08,'b');M.box(q.u-q.w/2-.08,q.y+q.H,-.12,q.u+q.w/2+.08,q.y+q.H+.24,.05,'b');
}
// The way into a house without a shop: a door, two windows, a lamp.
function lobby(M,h,r){
  const W=h.w,G=h.ground,uc=W*.5,list=[];const dw=h.kind==='tower'?1.9:1.15,side=(W-dw-.6)/2;
  if(h.kind==='flank'){M.use(h.brick,h.tint,h.seed);M.wall(0,0,W,G,0,.6,1);return}
  if(side>1.4)for(const s of [-1,1]){const n=max(1,floor(side/2.1));for(let i=0;i<n;i++)list.push({u:uc+s*(dw/2+.3+side*(i+.5)/n),w:min(1.1,side/n*.6),y:.95,H:1.85})}
  list.push({u:uc,w:dw,y:.02,H:2.85,door:true});list.sort((a,b)=>a.u-b.u);storey(M,h,0,G,list,{ao:.62});
  for(const q of list)q.door?door(M,uc,.02,dw,2.85,{colour:h.kind==='tower'?0x14181a:0x3a1a14,frame:0xcfc6b2,seed:h.seed}):sash(M,h,q.u,q.y,q.w,q.H,(h.seed+q.u*40)&255);
  if(h.kind==='tower'){M.use(MAT.cloth,0x5a1a1c,h.seed);const a=uc-1.2,b=uc+1.2;M.box(a,2.95,.02,b,3.1,2.9,'b');M.use(MAT.chrome,0xa08a5a);for(const u of [a+.08,b-.08])M.tube([[u,0,2.8],[u,2.95,2.8]],.03,8)}
}
function board(M,h,r){
  const s=signs.advert(h.seed);if(!s)return;const W=min(h.w*.86,9),H=W/s.ratio,u=(h.w-W)/2,y=h.H+.7;M.use(MAT.iron,0x3a3d40,h.seed);
  for(let i=0;i<4;i++){const q=u+.3+(W-.6)*i/3;M.tube([[q,h.H-.1,-.5],[q,y+H,-.5]],.05,5);M.tube([[q,h.H-.1,-2.2],[q,y+H*.7,-.55]],.035,4)}M.box(u-.1,y-.12,-.52,u+W+.1,y,-.38,'');M.box(u-.1,y+H,-.52,u+W+.1,y+H+.1,-.38,'');
  M.use(MAT.sign,0xc0c0c0,h.seed);M.sheet(u,y,u+W,y+H,-.42,s.uv);h.advert=[u+W/2,y+H/2,W];
  M.use(MAT.iron,0x3a3d40);for(let i=0;i<3;i++){const q=u+W*(i+.5)/3;M.tube([[q,y-.1,-.4],[q,y-.35,.9]],.018,4);M.use(MAT.lamp,0xffe2b0,0,30);M.box(q-.16,y-.42,.8,q+.16,y-.30,.98,'');M.use(MAT.iron,0x3a3d40)}
}
function special(M,h,r){
  if(h.kind==='gas'){
    // A white box, two pumps under glass globes and a lot of open ground.
    const u0=h.w*.30,W=h.w*.46,D=5.5,back=-h.deep+D;M.use(MAT.tile,0xd6d2c6,h.seed);
    const m={...h,w:W};M.home(...[spot(h,u0,back)[0],KERB,spot(h,u0,back)[1]],h.t[0],h.t[1]);M.wall(0,0,W,.8);M.wall(0,2.5,W,3.5);M.wall(0,.8,.4,2.5);M.wall(W*.36,.8,W*.40,2.5);M.wall(W-.3,.8,W,2.5);M.wall(W*.40+1,.8,W*.40+1.2,2.5);
    M.use(MAT.shop,0x8a2a22);M.pane(.4,.8,W*.36,2.5,-.04,17);M.pane(W*.40+1.2,.8,W-.3,2.5,-.04,17);M.use(MAT.wood,0x7a1f1a,h.seed);M.wall(W*.40,0,W*.40+1,2.5,-.03);
    M.use(MAT.tile,0xc9c4b8,h.seed);M.face([0,0,-D],[0,0,0],[0,3.5,0],[0,3.5,-D],[-1,0,0],[[0,0],[D,0],[D,3.5],[0,3.5]]);M.face([W,0,0],[W,0,-D],[W,3.5,-D],[W,3.5,0],[1,0,0],[[0,0],[D,0],[D,3.5],[0,3.5]]);
    M.use(MAT.paint,0x8a1f1a);M.box(-.25,3.4,-D,W+.25,3.72,.45,'b');const s=signs.word('GASOLINE');if(s){M.use(MAT.lit,0xffffff,0,60);M.sheet(W/2-1.5,3.76,W/2+1.5,3.76+3/s.ratio,.3,s.uv)}
    home(M,h);M.use(MAT.walk,0xb0b0b0,h.seed);M.face([0,.012,0],[h.w,.012,0],[h.w,.012,-h.deep],[0,.012,-h.deep],[0,1,0],[[0,0],[h.w,0],[h.w,h.deep],[0,h.deep]]);
    for(const u of [h.w*.44,h.w*.62]){const p=M.at(u,0,-1.9);M.use(MAT.lime,0xc8c4ba);M.box(u-.5,.0,-2.25,u+.5,.16,-1.55,'u');M.use(MAT.paint,0x9a1d18);M.box(u-.24,.16,-2.08,u+.24,1.55,-1.72,'u');M.use(MAT.chrome,0xc8c8c4);M.box(u-.2,1.05,-1.72,u+.2,1.42,-1.70,'b');M.use(MAT.paint,0x9a1d18);M.turn(p[0],p[1]+1.55,p[2],[[0,.24],[.05,.2],[.1,.07],[.16,.07]],14);M.use(MAT.lamp,0xfff2d8,0,60);M.turn(p[0],p[1]+1.71,p[2],[[0,.08],[.05,.17],[.17,.22],[.29,.17],[.34,.05],[.345,.001]],16);M.use(MAT.iron,black);M.tube([[u+.24,1.2,-1.9],[u+.42,1.0,-1.8],[u+.44,.5,-1.8],[u+.36,.35,-1.85],[u+.28,.7,-1.86]],.02,6)}
    M.use(h.brick,shade(h.tint,.8),h.seed);M.wall(0,0,h.w,11,-h.deep,.6,1);const a=signs.advert(h.seed+3);if(a){const w=min(h.w*.8,11);M.use(MAT.sign,0x9a9a9a,h.seed);M.sheet(h.w/2-w/2,4.6,h.w/2+w/2,4.6+w/a.ratio,-h.deep+.02,a.uv)}
    return;
  }
  // The picture house: a white front, a blade of neon, a ceiling of bulbs.
  const W=h.w,H=h.H,out=3.3,m0=W*.14,m1=W*.86,y0=3.5,y1=4.75;M.use(MAT.lime,h.tint,h.seed);M.wall(0,0,W*.2,H,0,.7,1);M.wall(W*.8,0,W,H,0,.7,1);M.wall(W*.2,3.4,W*.8,H,0,.8,1);
  for(let i=0;i<5;i++){const u=W*.5+(i-2)*.75;M.box(u-.14,y1+.4,0,u+.14,H+.9-abs(i-2)*.45,.22+.05*(2-abs(i-2)),'b')}for(const s of [-1,1])for(let k=0;k<3;k++)M.box(W*.5+s*W*(.22+.07*k)-.1,y1+1.2,0,W*.5+s*W*(.22+.07*k)+.1,H-.4,.1,'b');
  M.moulding(-.05,W+.05,[[H-.4,0],[H-.36,.12],[H-.1,.16],[H,.26],[H+.12,.28],[H+.15,0]]);
  M.use(MAT.tile,0x5a1a1e,h.seed);M.wall(W*.2,0,W*.8,3.4,-2.2,.6,.8);M.face([W*.2,0,0],[W*.2,0,-2.2],[W*.2,3.4,-2.2],[W*.2,3.4,0],[1,0,0],[[0,0],[2.2,0],[2.2,3.4],[0,3.4]],[.8,.5,.5,.8]);M.face([W*.8,0,-2.2],[W*.8,0,0],[W*.8,3.4,0],[W*.8,3.4,-2.2],[-1,0,0],[[0,0],[2.2,0],[2.2,3.4],[0,3.4]],[.5,.8,.8,.5]);
  M.use(MAT.tile,0xcfc8b8,h.seed);M.face([W*.2,.02,0],[W*.8,.02,0],[W*.8,.02,-2.2],[W*.2,.02,-2.2],[0,1,0],[[0,0],[W*.6,0],[W*.6,2.2],[0,2.2]]);M.use(MAT.flat,0xd8c8a0);M.face([W*.2,3.4,-2.2],[W*.8,3.4,-2.2],[W*.8,3.4,0],[W*.2,3.4,0],[0,-1,0],[[0,0],[1,0],[1,1],[0,1]]);
  for(let i=0;i<6;i++){const u=W*.23+i*W*.092+.1;M.use(MAT.chrome,0xa58a52);M.box(u-.04,0,-2.2,u,2.5,-2.12,'b');M.use(MAT.shop,0x7a5a30);M.pane(u,.1,u+W*.092-.05,2.45,-2.16,14)}
  {const p=M.at(W*.5,0,-.7);M.use(MAT.chrome,0xb8995a);M.turn(p[0],p[1],p[2],[[0,.7],[1.0,.7],[1.02,.74],[1.06,.74]],16);M.use(MAT.lamp,0xffd9a0,0,12);M.turn(p[0],p[1]+1.06,p[2],[[0,.66],[1.1,.66]],16);M.use(MAT.paint,0x6a1a1c);M.turn(p[0],p[1]+2.16,p[2],[[0,.72],[.12,.76],[.24,.6],[.32,.2],[.34,.001]],16)}
  M.use(MAT.paint,0x2a1416,h.seed);M.box(m0,y0,0,m1,y1,out,'b');M.use(MAT.chrome,0xc0a060);for(const y of [y0-.04,y1-.04])M.box(m0-.04,y,0,m1+.04,y+.09,out+.04,'b');
  M.use(MAT.lit,0xffffff,0,34);const s=signs.word('marquee'+(h.id==='loew'?2:1));if(s)M.sheet(m0+.15,y0+.1,m1-.15,y1-.1,out+.03,s.uv);
  // The bulbs run round the edge and all over the underside.
  for(let i=0;i<=26;i++)for(let k=0;k<6;k++){const u=m0+.25+(m1-m0-.5)*i/26,w=.25+k*(out-.5)/5;M.use(MAT.lamp,0xffd48a,0,70);const p=M.at(u,y0-.06,w);M.turn(p[0],p[1]-.03,p[2],[[0,.001],[.02,.045],[.06,.045]],5)}
  const b=signs.word(h.name);if(b){const L=5.2;M.use(MAT.paint,0x1a1014);M.box(W*.5-.18,y1+.7,.3,W*.5+.18,y1+1.1+L,1.75,'');h.blade=[W*.5,y1+.9,L]}
}
// ——— Three streets away ———
export function rough(M,h){
  home(M,h);const n=h.kind==='row'?h.floors:h.floors-1,y=h.ground;
  if(h.kind==='gas'){M.use(MAT.flat,0x3a332c);M.wall(0,0,h.w,11,-h.deep);M.use(MAT.tile,0xb0aca0);M.box(h.w*.3,0,-h.deep,h.w*.76,3.6,-h.deep+5.5,'bu');M.use(MAT.walk,0xb0b0b0);M.face([0,.01,0],[h.w,.01,0],[h.w,.01,-h.deep],[0,.01,-h.deep],[0,1,0],[[0,0],[h.w,0],[h.w,h.deep],[0,h.deep]]);return}
  if(h.kind==='theatre'){M.use(MAT.lime,h.tint,h.seed);M.wall(0,0,h.w,h.H);M.use(MAT.lamp,0xffc878,0,16);M.box(h.w*.14,3.5,0,h.w*.86,4.75,3.3,'b');roof(M,h);return}
  if(h.kind==='row'){M.use(MAT.brown,0x9a8a7e,h.seed);M.wall(0,0,h.w,y);const uc=h.w/h.bays*((h.stoop<0?0:h.bays-1)+.5);M.box(uc-.8,0,0,uc+.8,y*.62,1.4,'bu')}
  else if(h.shop>=0)shop(M,h,false);else if(h.kind!=='club'){M.use(h.brick,shade(h.tint,.9),h.seed);M.wall(0,0,h.w,y,0,.6,1)}
  if(n>0){M.use(MAT.far,h.tint,h.seed,0,h.brick);M.face([0,y,0],[h.w,y,0],[h.w,y+n*h.fh,0],[0,y+n*h.fh,0],[0,0,1],[[0,0],[h.bays,0],[h.bays,n],[0,n]],[1,1,.6,.6])}
  const t=y+max(0,n)*h.fh;if(h.H-t>.02){M.use(h.brick,h.tint,h.seed);M.wall(0,t,h.w,h.H,0,.6,.6)}
  cornice(M,h,false);roof(M,h,false);if(h.escape)escape(M,h,false);if(h.board){const s=signs.advert(h.seed);if(s){const W=min(h.w*.86,9),H=W/s.ratio;M.use(MAT.sign,0xc0c0c0);M.sheet((h.w-W)/2,h.H+.7,(h.w+W)/2,h.H+.7+H,-.42,s.uv)}}
}
