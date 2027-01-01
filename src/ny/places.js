import {Mason,dice,rgb} from './mason.js';
import {MAT} from './stuff.js';
import {find,houses,describe,tall,PARK,SQUARE} from './lots.js';
import {blocks,ends,nodes,open,onRoad,street} from './plan.js';
import {KERB,door,spot,rough,raise} from './houses.js';
import {write,measure,COLOURS} from './neon.js';
import {signs} from './signs.js';
// All that there is only one of: the four cellar doors, the little park, the
// square, a kiosk, a way down to the trains, a clock that can be seen over the
// roofs, and the ends of the world, where the police have put up trestles.
const {max,min,abs,sin,cos,PI,hypot,round,floor,atan2}=Math;
const black=0x14161a,iron=0x2a2c2e,brass=0xb98a3e,stone=0xb8b0a2;
// Which way something at (x,z) has to turn to face a direction.
export const place=(M,x,z,yaw,y=null)=>M.home(x,y??(onRoad(x,z)?0:KERB),z,cos(yaw),-sin(yaw));
const box=(M,u,y,w,W,H,D,skip='u')=>M.box(u-W/2,y,w-D/2,u+W/2,y+H,w+D/2,skip);
const post=(M,u,w,profile,n=12)=>{const p=M.at(u,0,w);M.turn(p[0],p[1],p[2],profile,n)};
// Where one stands to go in, and which way the door looks.
export const doors={};
export const gates=()=>{for(const [id,u,out] of [['vanguard',.5,1.5],['smalls',.32,1.3],['bluenote',.5,1.7],['cafe',.5,1.3]]){const h=find(id),p=spot(h,h.w*u,out),q=spot(h,h.w*u,0);doors[id]={x:p[0],z:p[1],hx:q[0],hz:q[1],yaw:atan2(h.n[0],h.n[1]),h}}return doors};
// A front of brick with holes in it: [u, width, sill, height].
function front(M,h,holes,{mat=h.brick,tint=h.tint,open=-1}={}){
  const G=h.ground;M.use(mat,tint,h.seed);let u=0;for(const [c,w,y,H] of holes){const through=open===c;const a=c-w/2,b=c+w/2;M.wall(u,0,a,G,0,.6,1);if(y>.02)M.wall(a,0,b,y,0,.55,.6);M.wall(a,y+H,b,G,0,.8,1);u=b;
    if(!through){M.use(MAT.flat,0x100d0c);M.wall(a,y,b,y+H,-.42,.7,.7)}M.use(mat,tint,h.seed);M.face([a,y,0],[a,y,-.42],[a,y+H,-.42],[a,y+H,0],[1,0,0],[[0,y],[.4,y],[.4,y+H],[0,y+H]],[.7,.3,.3,.5]);M.face([b,y,-.42],[b,y,0],[b,y+H,0],[b,y+H,-.42],[-1,0,0],[[0,y],[.4,y],[.4,y+H],[0,y+H]],[.3,.7,.5,.3]);M.face([a,y+H,-.42],[b,y+H,-.42],[b,y+H,0],[a,y+H,0],[0,-1,0],[[a,0],[b,0],[b,.4],[a,.4]],[.2,.2,.4,.4])}
  M.wall(u,0,h.w,G,0,.6,1);M.use(MAT.lime,stone,h.seed);M.box(-.01,G-.16,0,h.w+.01,G+.04,.08,'b');M.moulding(0,h.w,[[G+.04,.08],[G+.08,.18],[G+.14,.2],[G+.18,.0]]);
}
// Canvas on bent pipes, from the wall out to the kerb.
function canopy(M,u,w0,W,L,y,colour,{round:arch=true,trim=0xd8d0bc}={}){
  const n=arch?10:2,R=W/2,top=k=>{const a=PI*k/n;return arch?[u-R*cos(a),y+R*.52*sin(a)]:[u-R+W*k/n,y+.34*(1-k/n)*0+.30]},m=max(3,round(L/.55));
  for(let i=0;i<m;i++)for(let k=0;k<n;k++){const [a,ya]=top(k),[b,yb]=top(k+1),p=w0+L*i/m,q=w0+L*(i+1)/m,sag=(i%1)*0,nx=arch?-cos(PI*(k+.5)/n):0,ny=arch?sin(PI*(k+.5)/n):1;M.use(MAT.cloth,colour,5);M.face([a,ya,q],[b,yb,q],[b,yb,p],[a,ya,p],[nx,ny,0],[[a,q],[b,q],[b,p],[a,p]]);M.face([b,yb-.004,q],[a,ya-.004,q],[a,ya-.004,p],[b,yb-.004,p],[-nx,-ny,0],[[a,q],[b,q],[b,p],[a,p]],[.45,.45,.35,.35])}
  for(const s of [-1,1]){const e=u+s*R;M.use(MAT.cloth,colour,6);M.box(min(e,e+s*.02),y-.30,w0,max(e,e+s*.02),y,w0+L,'');M.use(MAT.cloth,trim,6);M.box(min(e,e+s*.026),y-.30,w0,max(e,e+s*.026),y-.26,w0+L,'');M.use(MAT.chrome,brass);for(const q of [w0+L-.12])M.tube([[e-s*.04,-.12,q],[e-s*.04,y,q]],.032,10)}
  // The front of it, like the end of a barrel.
  M.use(MAT.cloth,colour,5);const w=w0+L;if(arch)for(let k=0;k<n;k++){const [a,ya]=top(k),[b,yb]=top(k+1);M.face([a,y-.30,w],[b,y-.30,w],[b,yb,w],[a,ya,w],[0,0,1],[[a,0],[b,0],[b,yb-y],[a,ya-y]]);M.face([b,y-.30,w-.012],[a,y-.30,w-.012],[a,ya,w-.012],[b,yb,w-.012],[0,0,-1],[[b,0],[a,0],[a,ya-y],[b,yb-y]],[.5,.5,.35,.35])}else M.box(u-R,y-.30,w-.02,u+R,y+.30,w,'');M.use(MAT.cloth,trim);M.box(u-R,y-.30,w,u+R,y-.26,w+.012,'b');
}
// A glass case with a poster and a lamp in it.
function bill(M,u,y,key,W=.86){
  const s=signs.word(key),H=s?W/s.ratio:1.2;M.use(MAT.chrome,0x7a6038);M.box(u-W/2-.06,y-.06,0,u+W/2+.06,y+H+.06,.09,'b');M.use(MAT.flat,0x1a1614);M.box(u-W/2,y,.088,u+W/2,y+H,.092,'b');if(s){M.use(MAT.lit,0xd8d0c0,0,7);M.sheet(u-W/2+.01,y+.01,u+W/2-.01,y+H-.01,.094,s.uv)}M.use(MAT.lamp,0xffe6bc,0,26);M.box(u-W/2+.06,y+H+.02,.09,u+W/2-.06,y+H+.045,.13,'b');
}
const plaque=(M,u,y,w,key,W,mat=MAT.sign,power=0)=>{const s=signs.word(key);if(!s)return 0;M.use(mat,0xd0d0d0,0,power);M.sheet(u-W/2,y,u+W/2,y+W/s.ratio,w,s.uv);return W/s.ratio};
// A leaf hangs from its hinge: brass, a pane, a plate where feet have pushed.
export const leaves=[];
function hangLeaf(M,id,u,y,W,H,s,colour,{glass=.5,deep=.40,seed=3}={}){
  const L=new Mason(1024),p=M.at(u,y,-deep+.025),d=s;L.home(0,0,0,1,0);const x=(a,b)=>d>0?[a,b]:[-b,-a],b=(a0,y0,w0,a1,y1,w1,k='')=>{const [q0,q1]=x(a0,a1);L.box(q0,y0,w0,q1,y1,w1,k)};
  L.use(MAT.enamel,colour,seed);const g0=H*(1-glass),g1=H-.14;b(0,0,-.025,.12,H,.025);b(W-.12,0,-.025,W,H,.025);b(.12,0,-.025,W-.12,g0,.025);b(.12,g1,-.025,W-.12,H,.025);for(const f of [-1,1]){L.use(MAT.enamel,colour,seed);const w0=f>0?.025:-.032,w1=f>0?.032:-.025;if(g0>.75){b(.17,.32,w0,W-.17,g0-.10,w1)}L.use(MAT.chrome,brass);b(.06,.04,w0,W-.06,.24,w1);const q=W-.075;L.tube([[q*d,.92,f*.03],[q*d,.92,f*.085],[q*d,1.28,f*.085],[q*d,1.28,f*.03]],.0125,8,{world:true})}
  L.use(MAT.window,0x2a1c10,3,120,0);for(const f of [1,-1]){const [a,c]=x(.12,W-.12),P=f>0?[[a,g0],[c,g0],[c,g1],[a,g1]]:[[c,g0],[a,g0],[a,g1],[c,g1]],k=L.n;for(const [q,v] of P)L.vert([q,v,f*.004],[0,0,f],q,v,1);L.tri(k,k+1,k+2);L.tri(k,k+2,k+3)}
  L.use(MAT.chrome,brass);for(const v of [.25,H-.3])L.tube([[0,v-.06,.0],[0,v+.06,.0]],.015,8,{world:true,caps:true});
  leaves.push({id,x:p[0],y:p[1],z:p[2],yaw:atan2(-M.t[1],M.t[0]),s:d,geometry:L.build()});
}
const doublet=(M,id,u,y,W,H,colour,o={})=>{for(const s of [1,-1])hangLeaf(M,id,u-s*(W/2-.02),y,W/2-.025,H,s,colour,o)};
// Behind the door: a landing, and steps that go down under the street.
export const wells=[];
function well(M,lamps,id,u,W,H,{wall=0x74292a,light=0xffb070,rail=brass,steps=13}={}){
  const run=.27,rise=.185,w0=-.42,land=.62,a=u-W/2,b=u+W/2,L=steps*run,D=steps*rise,end=w0-land-L-1.2,q=(u0,w)=>w>w0-land?0:-min(D,Math.ceil((w0-land-w)/run)*rise),top=w=>H-max(0,min(D,(w0-land-.5-w)/run*rise));
  M.use(MAT.tile,0xb8a890,3);M.face([a,.02,w0],[b,.02,w0],[b,.02,w0-land],[a,.02,w0-land],[0,1,0],[[0,0],[W,0],[W,land],[0,land]],[.7,.7,.6,.6]);
  for(let i=0;i<steps;i++){const y=-i*rise+.02,w=w0-land-i*run;M.use(MAT.lime,0x8a7f72,4);M.face([a,y,w+.012],[b,y,w+.012],[b,y,w-.03],[a,y,w-.03],[0,1,0],[[0,0],[W,0],[W,.04],[0,.04]],[.9,.9,.9,.9]);M.use(MAT.wood,0x5a3a28,5);M.face([a,y-rise,w-.03],[b,y-rise,w-.03],[b,y-rise,w-run-.03],[a,y-rise,w-run-.03],[0,1,0],[[0,0],[0,W],[run,W],[run,0]],[.6,.6,.45,.45]);M.face([a,y-rise,w-.03],[b,y-rise,w-.03],[b,y,w-.03],[a,y,w-.03],[0,0,1],[[0,0],[W,0],[W,rise],[0,rise]],[.4,.4,.6,.6]);M.use(MAT.chrome,rail);M.box(a+.02,y-.012,w-.022,b-.02,y+.004,w+.014,'u')}
  M.use(MAT.wood,0x4a3022,5);M.face([a,-D+.02,w0-land-L],[b,-D+.02,w0-land-L],[b,-D+.02,end],[a,-D+.02,end],[0,1,0],[[0,0],[0,W],[1.2,W],[1.2,0]],[.5,.5,.4,.4]);
  // Two walls and a ceiling that follow the steps down.
  const cuts=[w0,w0-land,w0-land-L*.33,w0-land-L*.66,w0-land-L,end];for(let i=1;i<cuts.length;i++){const p=cuts[i-1],r=cuts[i],lo=w=>w>w0-land-.01?0:-min(D,(w0-land-w)/run*rise)-.3;for(const [x,n] of [[a,1],[b,-1]]){const dado=w=>lo(w)+1.25,F=(y0,y1,mat,c)=>{M.use(mat,c,6);const P=n>0?[[x,y0(p),p],[x,y0(r),r],[x,y1(r),r],[x,y1(p),p]]:[[x,y0(r),r],[x,y0(p),p],[x,y1(p),p],[x,y1(r),r]];M.face(...P,[n,0,0],P.map(v=>[v[2]*-1,v[1]]),[.6,.6,.8,.8])};F(lo,dado,MAT.wood,0x3a1c14);F(dado,w=>top(w)+.02,MAT.plaster,wall)}M.use(MAT.plaster,0x2e2422,3);M.face([b,top(p),p],[a,top(p),p],[a,top(r),r],[b,top(r),r],[0,-1,0],[[0,0],[W,0],[W,p-r],[0,p-r]],[.6,.6,.5,.5])}
  M.use(MAT.plaster,wall,6);M.face([a,-D,end],[b,-D,end],[b,H-D,end],[a,H-D,end],[0,0,1],[[0,0],[W,0],[W,H],[0,H]],[.6,.6,.7,.7]);M.use(MAT.enamel,0x2a1410,3);M.box(u-.42,-D+.02,end,u+.42,-D+2.05,end+.05,'b');M.use(MAT.lamp,light,0,3);M.box(u-.30,-D+1.1,end+.05,u+.30,-D+1.85,end+.056,'b');M.use(MAT.enamel,0x2a1410);M.box(u-.015,-D+1.1,end+.056,u+.015,-D+1.85,end+.07,'b');M.box(u-.30,-D+1.46,end+.056,u+.30,-D+1.49,end+.07,'b');
  for(const x of [a+.07,b-.07]){M.use(MAT.chrome,rail);M.tube([[x,.92,w0-.15],[x,.92,w0-land],[x,.92-D,w0-land-L],[x,.92-D,end+.1]],.022,8)}
  for(const [w,y] of [[w0-land-.7,H-.75],[w0-land-L*.72,H-.75-D*.72]]){M.use(MAT.chrome,rail);M.tube([[a,y,w],[a+.10,y-.02,w],[a+.10,y+.05,w]],.012,6);M.use(MAT.lamp,light,0,54);const p=M.at(a+.10,y+.05,w);M.turn(p[0],p[1],p[2],[[0,.03],[.04,.055],[.10,.05],[.14,.02]],10);const l=M.at(a+.35,y+.1,w);lamps.add(l[0],l[1],l[2],light,5.2,5.5,{kind:0,see:false})}
  for(const [w,k] of [[w0-land-1.2,'poster1'],[w0-land-L*.6,'poster2']]){const s=signs.word(k),y=1.05-max(0,(w0-land-w)/run*rise);if(!s)continue;M.use(MAT.sign,0xa8a49a,3);M.face([b-.012,y,w],[b-.012,y,w+.52],[b-.012,y+.76,w+.52],[b-.012,y+.76,w],[-1,0,0],[[s.uv[0],s.uv[1]],[s.uv[2],s.uv[1]],[s.uv[2],s.uv[3]],[s.uv[0],s.uv[3]]],[.9,.9,.9,.9])}
  const c=M.at(u,0,0),n=M.dir(0,0,1);wells.push({id,x:c[0],y:c[1],z:c[2],n:[n[0],n[2]],W,w0,land,run,rise,L,D,end,steps});
}
// How high one stands on the way down, w metres in from the wall.
export const stair=(q,w)=>w>q.w0-q.land?0:-min(q.D,(q.w0-q.land-w)/q.run*q.rise+.06);
function clubs(M,lamps){
  const lamp=(h,u,y,w,c,p,r,k=0)=>{const q=spot(h,u,w);lamps.add(q[0],KERB+y,q[1],c,p,r,{kind:k})};
  {// The Vanguard: a red door under a red canopy, and steps straight down.
    const h=find('vanguard'),W=h.w,u=W/2;M.home(h.x,KERB,h.z,h.t[0],h.t[1]);front(M,h,[[u-3.35,1.7,.9,1.75],[u,1.75,0,2.62],[u+3.35,1.7,.9,1.75]],{open:u});well(M,lamps,'vanguard',u,1.75,2.62,{wall:0x74292a,light:0xffa468});
    for(const s of [-1,1]){M.use(MAT.glass,0x3a1a18);for(const k of [-.43,.43])M.pane(u+s*3.35+k-.41,.94,u+s*3.35+k+.41,2.6,-.2,11+s,true);M.use(MAT.lime,stone);M.box(u+s*3.35-.95,.78,-.1,u+s*3.35+.95,.9,.08,'b')}
    doublet(M,'vanguard',u,0.02,1.72,2.28,0x8a1512,{glass:.42});M.use(MAT.enamel,0x8a1512,3);M.box(u-.875,2.31,-.42,u+.875,2.36,-.36,'');M.use(MAT.window,0x2a1c10,3,120,0);{const k=M.n;for(const [a,b] of [[-.84,2.36],[.84,2.36],[.84,2.61],[-.84,2.61]])M.vert(M.at(u+a,b,-.39),M.dir(0,0,1),a,b,1);M.tri(k,k+1,k+2);M.tri(k,k+2,k+3)}canopy(M,u,.02,2.3,2.5,2.62,0x8c1a18);bill(M,u-1.55,.85,'poster1');bill(M,u+1.55,.85,'poster2');
    const t='Village Vanguard',s=.62,w=measure(t,s,true);M.use(MAT.iron,iron);for(const y of [G_(h)+.62,G_(h)+1.18])M.tube([[u-w/2-.2,y,.3],[u+w/2+.2,y,.3]],.016,5);write(M,t,u-w/2,G_(h)+.55,.36,s,COLOURS.red,{script:true,power:150,seed:3});
    {const [x,y]=[u-measure('VANGUARD',.17)/2,2.37];M.home(...[spot(h,0,2.525)[0],KERB,spot(h,0,2.525)[1]],h.t[0],h.t[1]);write(M,'VANGUARD',x,y,.02,.17,COLOURS.white,{power:80,stand:false,r:.009});M.home(h.x,KERB,h.z,h.t[0],h.t[1])}
    lamp(h,u,G_(h)+.8,1.3,0xff3a20,16,11);lamp(h,u,2.45,1.3,0xffd0a0,9,6,1);lamp(h,u,1.7,-.2,0xff9a60,4,4)}
  {// Smalls: hardly a door at all. A lamp in a cage over a flight of steps.
    const h=find('smalls'),W=h.w,u=W*.32;M.home(h.x,KERB,h.z,h.t[0],h.t[1]);front(M,h,[[u,1.15,0,2.45],[W*.62,1.15,.85,1.75],[W*.86,1.15,.85,1.75]],{open:u});well(M,lamps,'smalls',u,1.15,2.45,{wall:0x3a3a3c,light:0xffc890,rail:0x5a5c5e});hangLeaf(M,'smalls',u-.565,.02,1.12,2.42,1,0x1c2624,{glass:.16,seed:4});
    for(const c of [W*.62,W*.86]){M.use(MAT.glass,0x2c3a34);M.pane(c-.56,.88,c+.56,2.58,-.2,(c*9)&63,true);M.use(MAT.lime,stone);M.box(c-.66,.74,-.1,c+.66,.86,.08,'b');M.use(MAT.iron,iron);for(let i=1;i<7;i++)M.tube([[c-.56+i*.16,.86,.02],[c-.56+i*.16,2.6,.02]],.009,4)}
    canopy(M,u,.02,1.35,1.15,2.58,0x17191d,{round:false,trim:0x7a7466});
    M.use(MAT.iron,iron);M.tube([[u-.95,2.35,.02],[u-.95,2.62,.10],[u-.95,2.70,.30],[u-.95,2.55,.42]],.014,6);const p=M.at(u-.95,2.32,.42);M.turn(p[0],p[1],p[2],[[0,.001],[.02,.07],[.10,.085],[.17,.06],[.20,.03]],10);M.use(MAT.lamp,0xffc890,0,120);M.turn(p[0],p[1]+.03,p[2],[[0,.02],[.05,.045],[.10,.03]],8);
    // Painted by hand on a board, crooked.
    M.use(MAT.wood,0x3a2a1e);M.box(u+.80,1.35,0,u+1.55,1.72,.04,'b');write(M,'Smalls',u+.86,1.45,.055,.20,0x9ab8ff,{script:true,power:85,stand:false,r:.008});bill(M,u-1.45,.8,'poster3',.7);lamp(h,u-.95,2.35,.42,0xffc890,9,7);lamp(h,u+.2,1.4,-.5,0xffa060,5,4);lamp(h,u+1.2,1.6,.3,0x7a9cff,1.6,3)}
  {// The Blue Note: polished stone, a blue canopy, mirrors in the reveal.
    const h=find('bluenote'),W=h.w,u=W/2;M.home(h.x,KERB,h.z,h.t[0],h.t[1]);front(M,h,[[u-3.7,2.3,.6,2.2],[u,2.1,0,2.7],[u+3.7,2.3,.6,2.2]],{mat:MAT.tile,tint:0x1c2230,open:u});well(M,lamps,'bluenote',u,2.1,2.7,{wall:0x1c2a5a,light:0xa8c0ff,rail:0xb0b0ac});
    for(const s of [-1,1]){M.use(MAT.glass,0x23304c);for(const k of [-.58,.58])M.pane(u+s*3.7+k-.55,.64,u+s*3.7+k+.55,2.78,-.16,40+s*3);M.use(MAT.neon,COLOURS.blue,5,70);const a=u+s*3.7;M.tube([[a-1.2,.56,.06],[a+1.2,.56,.06],[a+1.2,2.86,.06],[a-1.2,2.86,.06],[a-1.2,.56,.06]],.014,5)}
    doublet(M,'bluenote',u,.02,2.07,2.66,0x18213a,{glass:.72});canopy(M,u,.02,2.9,2.7,2.74,0x1d3a8c,{trim:0xc8d0e0});bill(M,u-1.75,.85,'poster3');bill(M,u+1.75,.85,'poster1');
    const t='BLUE NOTE',s=.66,w=measure(t,s),y=G_(h)+.55;M.use(MAT.iron,iron);for(const q of [y+.1,y+.52])M.tube([[u-w/2-.2,q,.3],[u+w/2+.9,q,.3]],.016,5);write(M,t,u-w/2-.35,y,.36,s,COLOURS.blue,{power:170,seed:5});
    // A quaver of our own, leaning the way he would have hated.
    {const x=u+w/2+.25;M.use(MAT.neon,COLOURS.white,7,120);M.tube([[x+.26,y+.10,.38],[x+.26,y+1.15,.38],[x+.62,y+.95,.38]],.02,6);const c=[];for(let i=0;i<=14;i++){const a=i/14*2*PI;c.push([x+.12+.15*cos(a),y+.08+.11*sin(a),.38])}M.tube(c,.02,6)}
    lamp(h,u,G_(h)+.8,1.4,0x3a64ff,26,12);lamp(h,u,2.6,1.4,0xbcd0ff,9,6,1);lamp(h,u,1.7,-.2,0x86a4ff,4,4)}
  {// Café Society. The wrong place for the right people.
    const h=find('cafe'),W=h.w,u=W/2;M.home(h.x,KERB,h.z,h.t[0],h.t[1]);front(M,h,[[u-3.6,1.5,.9,1.7],[u,1.4,0,2.55],[u+3.6,1.5,.9,1.7]]);
    for(const s of [-1,1]){M.use(MAT.glass,0x3a2c1c);M.pane(u+s*3.6-.73,.93,u+s*3.6+.73,2.57,-.2,60+s,true);M.use(MAT.lime,stone);M.box(u+s*3.6-.85,.78,-.1,u+s*3.6+.85,.9,.08,'b')}
    doublet(M,'cafe',u,0,1.36,2.52,0x23262a,{glass:.35});const t='Cafe Society',s=.44,w=measure(t,s,true);write(M,t,u-w/2,2.95,.12,s,COLOURS.yellow,{script:true,power:110,seed:9});{const x=u-w/2+measure('Cafe',s,true)-.10;M.use(MAT.neon,COLOURS.yellow,9,110);M.tube([[x,2.95+s*.62,.12],[x+.09,2.95+s*.80,.12]],.014,6)}plaque(M,u,2.62,.05,'cafe',1.5);bill(M,u-1.4,.85,'poster2',.8);lamp(h,u,3.1,1.2,0xffc040,9,8);lamp(h,u,2.3,.9,0xffd9a8,6,5,1)}
}
const G_=h=>h.ground;
// ——— Christopher Park: a fence, four benches, trees and a general ———
export const park={};
function greenery(M,lamps,herds,obstacles){
  const P=blocks[PARK].pts,cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length;park.x=cx;park.z=cz;
  const gate=[-77,7.2];park.gate=gate;let fences=[];
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=hypot(b[0]-a[0],b[1]-a[1]),n=max(1,round(L/1.9));for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(hypot(m[0]-gate[0],m[1]-gate[1])<1.7||hypot(m[0]+88,m[1]-2.2)<1.7)continue;fences.push([p,q])}}
  M.use(MAT.iron,0x24292a,4);for(const [p,q] of fences){const l=hypot(q[0]-p[0],q[1]-p[1]);M.home(p[0],KERB,p[1],(q[0]-p[0])/l,(q[1]-p[1])/l);M.box(0,.10,-.015,l,.14,.015,'');M.box(0,.98,-.02,l,1.02,.02,'');for(let i=0;i<=l/.14;i++)M.tube([[i*.14,.05,0],[i*.14,1.08,0],[i*.14,1.16,0],[i*.14,1.24,0]],[.009,.009,.02,.001],4);const c=M.at(0,0,0);M.turn(c[0],c[1],c[2],[[0,.06],[.06,.05],[1.25,.045],[1.3,.07],[1.38,.05],[1.42,.001]],8);const n=ceil_(l/.6);for(let i=0;i<=n;i++)obstacles.push([p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n,.12])}
  // Two benches and two benches, looking at each other.
  park.benches=[];for(const [x,z,yaw] of [[-83.5,6.6,PI*.12],[-79.2,3.0,PI*1.10],[-72.8,2.6,PI*.12],[-68.6,-.8,PI*1.10]]){bench(M,x,z,yaw);obstacles.push([x,z,.55]);park.benches.push([x,z,yaw])}
  // The general, who never knew what music they would play round him.
  const gx=-89.4,gz=8.8;park.general=[gx,gz];place(M,gx,gz,2.2);M.use(MAT.lime,0xa8a298,7);box(M,0,0,0,1.5,.28,1.5);box(M,0,.28,0,1.15,.95,1.15);M.moulding(-.6,.6,[[1.23,.57],[1.27,.66],[1.36,.68],[1.4,.0]]);box(M,0,1.23,0,1.3,.14,1.3);obstacles.push([gx,gz,.95]);bronze(M);
  for(const [x,z,k,s] of [[-92.6,11.4,0,.9],[-85.6,11.0,1,1.0],[-80.5,9.3,2,.85],[-66,.4,0,.95],[-61.5,-1.2,1,.8],[-86.8,5.2,2,.75]]){herds['tree'+k].add(x,KERB,z,x*3%6,s);obstacles.push([x,z,.22])}
  lamps.add(-81.6,KERB+3.4,4.9,0xffc890,46,13,{kind:1});lampion(M,-81.6,4.9);lamps.add(-70.4,KERB+3.4,1.0,0xffc890,46,13,{kind:1});lampion(M,-70.4,1.0);obstacles.push([-81.6,4.9,.14],[-70.4,1.0,.14]);
}
const ceil_=Math.ceil;
function lampion(M,x,z){place(M,x,z,0);M.use(MAT.iron,0x23292a,3);const p=M.at(0,0,0);M.turn(p[0],p[1],p[2],[[0,.13],[.2,.12],[.3,.06],[2.9,.045],[3.0,.09],[3.08,.05]],10);M.use(MAT.lamp,0xffcf94,0,150);M.turn(p[0],p[1]+3.08,p[2],[[0,.08],[.10,.17],[.26,.20],[.40,.15],[.48,.04]],14);M.use(MAT.iron,0x23292a);M.turn(p[0],p[1]+3.55,p[2],[[0,.10],[.05,.12],[.12,.04],[.2,.001]],10)}
export function bench(M,x,z,yaw){place(M,x,z,yaw);M.use(MAT.wood,0x4a5a44,4);for(let i=0;i<4;i++)M.box(-.85,.42,-.20+i*.125,.85,.45,-.10+i*.125,'');for(let i=0;i<3;i++)M.box(-.85,.58+i*.13,-.28-.02*i,.85,.67+i*.13,-.255-.02*i,'');M.use(MAT.iron,iron);for(const u of [-.8,0,.8]){M.tube([[u,0,.24],[u,.42,.20]],.022,5);M.tube([[u,0,-.24],[u,.42,-.20],[u,.98,-.33]],.022,5);M.tube([[u,.42,-.2],[u,.42,.28]],.02,5)}}
function bronze(M){
  // A man in a long coat, hands behind his back, turned on a lathe and then persuaded.
  const p=M.at(0,1.37,0),y=p[1];M.use(MAT.iron,0x4a5a48,9);const t=(o,prof,n=12,sq=.72)=>M.turn(p[0]+o[0],y+o[1],p[2]+o[2],prof,n,{squash:sq});
  t([0,0,0],[[0,.24],[.05,.25],[.55,.25],[.95,.21],[1.25,.24],[1.42,.23],[1.5,.10],[1.56,.075],[1.62,.075]],16,.66);t([0,1.60,.01],[[0,.05],[.06,.10],[.14,.115],[.22,.10],[.28,.04]],12,1);t([0,1.80,.01],[[0,.19],[.02,.19],[.03,.11],[.10,.10],[.12,.001]],14,1.05);
  for(const s of [-1,1])M.tube([[s*.25,2.75,0],[s*.33,2.42,-.05],[s*.24,2.14,-.17],[s*.05,2.10,-.22]],[.085,.075,.06,.05],8);M.tube([[.27,2.1,.03],[.36,1.5,-.25]],.018,6);
}
// ——— The way down to the trains, a kiosk and a telephone ———
export const spots={};
function corner(M,lamps,obstacles){
  {// Subway: stairs into the pavement, two globes, a sign.
    const x=-103.2,z=-14.2,yaw=.18;spots.subway=[x,z,yaw];place(M,x,z,yaw,KERB);M.use(MAT.flat,0x050506);M.face([-.75,.012,1.9],[.75,.012,1.9],[.75,.012,-1.9],[-.75,.012,-1.9],[0,1,0],[[0,0],[1,0],[1,1],[0,1]],[.2,.2,.2,.2]);for(let i=0;i<6;i++){M.use(MAT.walk,0x8a8a8a,2);M.box(-.72,-.001,1.86-i*.30,.72,.016,1.70-i*.30,'ulrb',.9-i*.14)}
    M.use(MAT.iron,0x1f3a2c,3);for(const s of [-1,1]){M.box(s*.82-.03,0,-1.95,s*.82+.03,.12,1.95,'');M.tube([[s*.82,.95,-1.95],[s*.82,.95,1.95]],.024,6);M.tube([[s*.82,.55,-1.95],[s*.82,.55,1.95]],.014,5);for(let i=0;i<=26;i++)M.tube([[s*.82,.1,-1.95+i*.15],[s*.82,.95,-1.95+i*.15]],.009,4);
      const p=M.at(s*.82,0,1.98);M.use(MAT.iron,0x1f3a2c);M.turn(p[0],p[1],p[2],[[0,.08],[.1,.07],[1.9,.05],[1.95,.09],[2.0,.05]],10);M.use(MAT.lamp,0xc4e6bc,0,60);M.turn(p[0],p[1]+2.0,p[2],[[0,.06],[.08,.15],[.2,.19],[.32,.15],[.4,.03]],14);for(let k=-6;k<=6;k++)obstacles.push([...M.at(s*.82,0,k*.32).filter((_,i)=>i!==1),.14])}
    M.box(-.82,.0,-1.98,.82,.95,-1.92,'');for(let k=-2;k<=2;k++)obstacles.push([...M.at(k*.36,0,-1.95).filter((_,i)=>i!==1),.14]);M.use(MAT.paint,0x14201a);M.box(-.78,2.12,1.94,.78,2.46,2.02,'');const t='SUBWAY',s=.19,w=measure(t,s);write(M,t,-w/2,2.19,2.035,s,0xf4ecd8,{power:60,stand:false,r:.010});const q=M.at(0,2.2,2.3);lamps.add(q[0],q[1],q[2],0xc0e8b8,3.2,6,{kind:0})}
  {// Abe's stand: green boards, a roof with a lip, papers on a slope.
    const x=-108.6,z=-9.6,yaw=.10;spots.stand=[x,z,yaw];place(M,x,z,yaw,KERB);M.use(MAT.wood,0x23382c,4);M.box(-1.3,0,-.8,1.3,2.15,-.72,'');for(const s of [-1,1])M.box(s*1.3-.04,0,-.8,s*1.3+.04,2.15,.35,'');M.box(-1.3,0,.30,1.3,.86,.36,'');M.use(MAT.roof,0x6a6a6a);M.box(-1.55,2.15,-1.0,1.55,2.24,1.05,'');M.use(MAT.wood,0x23382c);M.box(-1.55,2.0,1.0,1.55,2.24,1.06,'');
    M.use(MAT.wood,0x5a4632);M.box(-1.26,.86,-.1,1.26,.90,.62,'');const s=signs.word('paper');for(let i=0;i<6;i++){const u=-1.05+i*.42;for(let k=0;k<5+i%3;k++){M.use(MAT.flat,0xcfc8b4);M.box(u-.17,.90+k*.018,.10+(k%2)*.008,u+.17,.915+k*.018,.55+(k%2)*.008,'u')}if(s){const y=.918+(4+i%3)*.018+.002;M.use(MAT.sign,0xe0dccc);M.face([u-.17,y,.555],[u+.17,y,.555],[u+.17,y,.10],[u-.17,y,.10],[0,1,0],[[s.uv[0],s.uv[1]],[s.uv[2],s.uv[1]],[s.uv[2],s.uv[3]],[s.uv[0],s.uv[3]]])}}
    for(let i=0;i<9;i++){const u=-1.1+i*.275;M.use(MAT.sign,0xc8c4b8);const q=signs.word(['poster1','poster2','poster3','paper'][i%4]);if(q)M.sheet(u-.12,1.25+(i%2)*.36,u+.12,1.25+(i%2)*.36+.32,-.71,q.uv)}
    M.use(MAT.lamp,0xffd090,0,120);const p=M.at(0,1.88,.1);M.turn(p[0],p[1],p[2],[[0,.01],[.04,.04],[.10,.045],[.15,.02]],8);M.use(MAT.iron,iron);M.tube([[0,2.03,.1],[0,2.15,.1]],.008,4);lamps.add(p[0],p[1],p[2],0xffcf94,8.5,8,{kind:0});for(const [u,w] of [[-1.3,0],[1.3,0],[-.8,.2],[0,.2],[.8,.2],[0,-.7]])obstacles.push([...M.at(u,0,w).filter((_,i)=>i!==1),.42])}
  {// The telephone on the corner by the cigar store, with a fan of light in it.
    const p=[-93.2,-27.7],yaw=-1.966;spots.phone=[p[0],p[1],yaw];place(M,p[0],p[1],yaw,KERB);M.use(MAT.wood,0x5a3320,4);for(const [u,w] of [[-.43,-.43],[.43,-.43],[-.43,.43],[.43,.43]])M.box(u-.04,0,w-.04,u+.04,2.2,w+.04,'');M.box(-.47,2.2,-.47,.47,2.42,.47,'');M.box(-.47,0,-.47,-.40,.85,.47,'');M.box(.40,0,-.47,.47,.85,.47,'');M.box(-.47,0,-.47,.47,2.2,-.42,'');
    M.use(MAT.glass,0x5a3320);M.pane(-.39,.9,.39,2.15,.435,9);M.use(MAT.paint,0x101113);M.box(-.16,1.15,-.42,.16,1.65,-.26,'b');M.use(MAT.chrome,0xc8c4b8);const c=M.at(0,1.38,-.255);M.tube([[.0,1.30,-.25],[.0,1.46,-.25]],.045,10);M.use(MAT.paint,0x101113);M.tube([[-.22,1.28,-.30],[-.22,1.55,-.30]],[.035,.03],8);M.use(MAT.lamp,0xffe2b0,0,60);M.box(-.2,2.14,-.2,.2,2.19,.2,'t');M.use(MAT.lit,0xfff0d0,0,40);M.box(-.40,2.24,.47,.40,2.38,.475,'b');write(M,'TELEPHONE',-measure('TELEPHONE',.085)/2,2.268,.49,.085,0x2a58d8,{power:26,stand:false,r:.006});const q=M.at(0,2.0,.15);lamps.add(q[0],q[1],q[2],0xffe0b0,8,6,{kind:0});obstacles.push([p[0],p[1],.55]);void c}
}
// ——— The square, where it is going to end ———
export const square={};
function sheridan(M,lamps,obstacles){
  const P=blocks[SQUARE].pts;square.x=P.reduce((a,p)=>a+p[0],0)/4;square.z=P.reduce((a,p)=>a+p[1],0)/4;const X=square.x,Z=square.z;
  // Strings of bulbs between four poles. They are for tonight.
  const poles=[[-70.4,51.2],[-60.6,41.2],[-73.6,26.4],[-84.8,30.4]];square.poles=poles;M.use(MAT.iron,0x2a2e30,4);for(const [x,z] of poles){place(M,x,z,0,KERB);const p=M.at(0,0,0);M.turn(p[0],p[1],p[2],[[0,.12],[.1,.10],[.3,.055],[4.7,.04],[4.78,.07],[4.86,.001]],10);obstacles.push([x,z,.12])}
  const line=(a,b,sag,n,seed)=>{const l=hypot(b[0]-a[0],b[1]-a[1]),pts=[];place(M,0,0,0,KERB);for(let i=0;i<=n;i++){const u=i/n;pts.push([a[0]+(b[0]-a[0])*u,KERB+4.62-sag*4*u*(1-u),a[1]+(b[1]-a[1])*u])}M.use(MAT.iron,0x101214);M.tube(pts,.008,4,{world:true});const cols=[0xffc880,0xffc880,0xff4a2a,0xffc880,0xffd020,0xffc880,0x4a78ff];for(let i=1;i<n;i++){const p=pts[i];M.use(MAT.lamp,cols[(i+seed)%7],0,95);M.turn(p[0],p[1]-.13,p[2],[[0,.001],[.02,.03],[.06,.042],[.10,.03],[.125,.016]],8)}for(let i=2;i<n;i+=5){const p=pts[i];lamps.add(p[0],p[1]-.2,p[2],0xffc07a,5.5,7,{kind:1,see:false})}};
  for(let i=0;i<4;i++)line(poles[i],poles[(i+1)%4],.55,17,i*3);line(poles[0],poles[2],.8,24,1);line(poles[1],poles[3],.8,22,4);
  // A stage of crates and planks at the narrow end.
  square.stage=[-75.6,31.4,.62];place(M,-75.6,31.4,.62,KERB);M.use(MAT.wood,0x6a4e34,5);for(let i=0;i<14;i++)M.box(-2.6,.34,-1.3+i*.187,2.6,.40,-1.13+i*.187,'');M.use(MAT.wood,0x4a3626);M.box(-2.6,0,1.25,2.6,.34,1.31,'');for(const s of [-1,1])M.box(s*2.57-.03,0,-1.3,s*2.57+.03,.34,1.31,'');
  // An easel for something that stands on its corner.
  square.easel=[-66.8,42.6,-2.36+PI];{const [x,z,a]=square.easel;lamps.add(x+sin(a)*1.5,KERB+2.95,z+cos(a)*1.5,0xffd6a0,10,8,{kind:1,see:false})}
}
// ——— The ends of the world ———
function closed(M,lamps,obstacles){
  const r=dice(77);
  for(const e of ends){
    const a=[e.dx,e.dz],t=[-e.dz,e.dx],x=e.x-a[0]*7,z=e.z-a[1]*7,n=max(2,round(e.w/3.1));
    for(let i=0;i<n;i++){const s=-e.w/2+e.w*(i+.5)/n,p=[x+t[0]*s,z+t[1]*s],yaw=atan2(-a[0],-a[1])+(r()-.5)*.12;place(M,p[0],p[1],yaw);M.use(MAT.wood,0xb8b0a0,3);M.box(-1.2,.86,-.03,1.2,1.06,.03,'');M.use(MAT.wood,0x9a2a22);for(let k=0;k<6;k++)M.box(-1.15+k*.4,.858,-.032,-.95+k*.4,1.062,.032,'');M.use(MAT.wood,0x8a7f6c);for(const u of [-1,1])for(const w of [-1,1])M.tube([[u,0,w*.34],[u,.92,0]],.028,4);
      if(i%2===0){const c=M.at(.5,1.06,0);M.use(MAT.iron,iron);M.turn(c[0],c[1],c[2],[[0,.07],[.03,.075],[.05,.05]],8);M.use(MAT.lamp,0xff3a1c,0,110);M.turn(c[0],c[1]+.05,c[2],[[0,.05],[.06,.07],[.14,.05],[.17,.02]],10);lamps.add(c[0],c[1]+.12,c[2],0xff3018,3.4,7,{kind:0})}for(let k=-1;k<=1;k++)obstacles.push([...M.at(k*.8,0,0).filter((_,i)=>i!==1),.5])}
  }
}
// What can be seen past the trestles: the same city, going on.
export function beyond(M){
  const r=dice(191);
  for(const e of ends){const a=[e.dx,e.dz],t=[-e.dz,e.dx];
    for(const s of [-1,1]){let d=3;while(d<62){const w=7+r()*4,k=['tenement','tenement','loft','taxpayer'][floor(r()*4)],q=describe(k,'x',r,w),o=[e.x+t[0]*s*e.w/2+a[0]*(d+(s>0?w:0)),e.z+t[1]*s*e.w/2+a[1]*(d+(s>0?w:0))],dir=s>0?[-a[0],-a[1]]:a,h={...q,x:o[0],z:o[1],w,t:dir,n:[-dir[1],dir[0]],ends:[true,true],deep:9,bays:max(2,round(w/2.3))};h.H=tall(h);if(!inTown(h))rough(M,h);d+=w}}
    let u=-e.w/2-14;while(u<e.w/2+14){const w=8+r()*5,q=describe(r()<.6?'tenement':'loft','x',r,w),o=[e.x+a[0]*66+t[0]*(u+w)*-1,e.z+a[1]*66+t[1]*(u+w)*-1],dir=[t[0],t[1]],h={...q,x:o[0],z:o[1],w,t:dir,n:[-dir[1],dir[0]],ends:[true,true],deep:9,bays:max(2,round(w/2.3))};if(h.n[0]*-a[0]+h.n[1]*-a[1]<0){h.t=[-t[0],-t[1]];h.n=[-h.t[1],h.t[0]];h.x=e.x+a[0]*66+t[0]*u*-1;h.z=e.z+a[1]*66+t[1]*u*-1}h.H=tall(h);if(!inTown(h))rough(M,h);u+=w}
  }
}
const inTown=h=>{for(const u of [0,.5,1])for(const d of [.5,-h.deep]){const x=h.x+h.t[0]*h.w*u+h.n[0]*d,z=h.z+h.t[1]*h.w*u+h.n[1]*d;for(const q of houses){const a=(x-q.x)*q.t[0]+(z-q.z)*q.t[1],b=(x-q.x)*q.n[0]+(z-q.z)*q.n[1];if(a>-1&&a<q.w+1&&b<4&&b>-q.deep-1)return true}for(const e of ends)void e}return false};
// ——— The courthouse on Sixth Avenue, with its clock ———
export const tower={x:172,z:-108,hour:21.17};
function courthouse(M,lamps){
  const {x,z}=tower,B=0x9a4a36,S_=0xc8beac;M.home(x-4.2,0,z+4.2,1,0);
  const ring=(y0,y1,r,mat,tint)=>{M.use(mat,tint,9);for(let k=0;k<4;k++){const a=k*PI/2,c=cos(a),s=sin(a);M.home(x-c*r+s*r,0,z+s*r+c*r,c,-s);M.wall(0,y0,2*r,y1)}},band=(y,r,h=.35)=>ring(y,y+h,r+.12,MAT.lime,S_);
  ring(0,26,4.2,MAT.brick0??0,B);for(const y of [8,15,21,25.6])band(y,4.2);ring(26,33,3.9,0,B);band(32.7,4.1,.6);ring(33.3,40,3.6,0,0xa85440);band(39.6,3.8,.7);
  // Four gables, four faces, a steep roof and a finial.
  for(let k=0;k<4;k++){const a=k*PI/2,c=cos(a),s=sin(a),r=3.6;M.home(x-c*r+s*r,0,z+s*r+c*r,c,-s);M.use(MAT.lime,S_);const cx=r,cy=36.6,n=28;M.use(MAT.flat,0x1c1a18);disc(M,cx,cy,.10,2.15,n);M.use(MAT.lit,0xfff0cc,0,46);disc(M,cx,cy,.13,1.95,n);M.use(MAT.flat,0x14110f);for(let i=0;i<12;i++){const q=i/12*2*PI,L=i%3?.22:.4;M.tube([[cx+sin(q)*(1.8-L),cy+cos(q)*(1.8-L),.16],[cx+sin(q)*1.8,cy+cos(q)*1.8,.16]],.045,4)}
    M.use(0,0xa85440,9);M.face([0,40.3,0],[2*r,40.3,0],[r,44.5,0],[r,44.5,0],[0,0,1],[[0,0],[2*r,0],[r,4],[r,4]]);
    M.use(MAT.roof,0x6a7480);M.face([-.1,40.3,-.1],[2*r+.1,40.3,-.1],[r,56,-r],[r,56,-r],[0,.28,.96],[[0,0],[2*r,0],[r,15],[r,15]]);
    for(const u of [1.3,3.6,5.9]){M.use(MAT.glass,0x2a1a14);M.pane(u-.35,28,u+.35,31.4,.02,(k*37+u*9)&255)}}
  M.use(MAT.chrome,brass);M.home(x,0,z,1,0);M.tube([[0,55.4,0],[0,58.6,0]],[.10,.02],6);lamps.add(x,37,z+9,0xffe8c0,30,18,{kind:0,see:false});
}
function disc(M,u,y,w,r,n){const p=M.at(u,y,w),d=M.dir(0,0,1),c=M.vert(p,d,0,0);for(let i=0;i<=n;i++){const a=i/n*2*PI;M.vert(M.at(u+r*cos(a),y+r*sin(a),w),d,cos(a),sin(a))}for(let i=0;i<n;i++)M.tri(c,c+1+i,c+2+i)}
// ——— What the twelve of them have with them ———
export const things={};
function belongings(M,lamps,obstacles){
  {// Ferrante: a barrow of rolls under a cloth, still steaming.
    const [x,z,yaw]=things.barrow=[-72.8,-138,1.159];place(M,x,z,yaw,KERB);M.use(MAT.wood,0x6a4a30,3);M.box(-.7,.62,-.4,.7,.68,.4,'');for(const s of [-1,1]){M.box(-.7,.68,s*.4-.02,.7,.86,s*.4+.02,'');M.box(s*.7-.02,.68,-.4,s*.7+.02,.86,.4,'')}wheel(M,0,.31,-.46,.31);wheel(M,0,.31,.46,.31);M.use(MAT.wood,0x6a4a30);for(const s of [-1,1])M.tube([[.6,.66,s*.3],[1.35,.82,s*.3]],.022,6);M.tube([[.62,.62,.0],[.68,.0,.0]],.025,5);const r=dice(5);for(let i=0;i<26;i++){const p=M.at(-.55+(i%7)*.18+(r()-.5)*.05,.86+.05*floor(i/14),-.28+floor(i/7)%4*.18);M.use(MAT.brown,[0xc8874a,0xb8733a,0xd8a060][i%3],i);M.turn(p[0],p[1],p[2],[[0,.03],[.02,.08],[.05,.085],[.08,.05],[.09,.001]],9,{squash:.8})}obstacles.push([x,z,.75]);const q=M.at(0,1.9,.2);lamps.add(q[0],q[1],q[2],0xffc890,7,6)}
  {// Gus: a crate with wire in front, up on another crate.
    const [x,z,yaw]=things.crate=[-26.2,-191.5,-1.9];place(M,x,z,yaw);M.use(MAT.wood,0x7a6044,3);box(M,0,0,0,.95,.5,.6);for(const s of [-1,1])M.box(s*.48-.02,.5,-.3,s*.48+.02,1.1,.3,'');M.box(-.5,1.1,-.32,.5,1.14,.32,'');M.box(-.48,.5,-.3,.48,1.1,-.27,'');M.use(MAT.iron,0x9a9a94);for(let i=0;i<=12;i++)M.tube([[-.46+i*.077,.5,.29],[-.46+i*.077,1.1,.29]],.004,3);for(let i=0;i<=7;i++)M.tube([[-.46,.5+i*.085,.29],[.46,.5+i*.085,.29]],.004,3);obstacles.push([x,z,.6])}
  {// Mr. Webb: a chair on a box with brass footrests, a horn that sings.
    const [x,z,yaw]=things.chair=[-99.6,-76.4,.12];place(M,x,z,yaw,KERB);M.use(MAT.wood,0x4a2c1c,3);box(M,0,0,-.1,.9,.55,.9);M.use(MAT.chrome,brass);for(const s of [-1,1]){M.box(s*.17-.05,.55,.18,s*.17+.05,.60,.40,'');M.tube([[s*.17,.60,.29],[s*.17,.68,.29]],.02,6)}M.use(MAT.wood,0x5a3822);M.box(-.30,.98,-.42,.30,1.04,.10,'');for(const [u,w] of [[-.27,-.4],[.27,-.4],[-.27,.07],[.27,.07]])M.box(u-.022,.55,w-.022,u+.022,w<0?1.75:1.28,w+.022,'');for(const y of [1.35,1.52,1.69])M.box(-.27,y-.04,-.42,.27,y+.04,-.38,'');for(const s of [-1,1])M.box(s*.29-.025,1.26,-.40,s*.29+.025,1.30,.12,'');obstacles.push([x,z,.65]);
    const [gx,gz,g]=things.gramophone=[-98.1,-76.9,.35];place(M,gx,gz,g,KERB);M.use(MAT.wood,0x6a4a30);box(M,0,0,0,.5,.55,.45);M.use(MAT.wood,0x4a2416);box(M,0,.55,0,.42,.20,.42);M.use(MAT.flat,0x0c0c0e);const p=M.at(0,.76,0);M.turn(p[0],p[1],p[2],[[0,.16],[.008,.16],[.009,.02]],22);M.use(MAT.chrome,brass);M.tube([[.16,.76,-.16],[.16,.90,-.16],[.06,.86,-.02]],.012,6);M.tube([[.16,.88,-.16],[.17,1.05,-.22],[.10,1.18,-.12],[.02,1.24,.04],[-.04,1.27,.20]],[.018,.025,.05,.11,.24],16);obstacles.push([gx,gz,.35]);const q=M.at(-.6,2.1,.5);lamps.add(q[0],q[1],q[2],0xffc48a,9,7)}
  {// Dot: a stepladder under a sign with a dead letter.
    const [x,z,yaw]=things.ladder=[-42.6,-222.4,1.98];place(M,x,z,yaw,KERB);M.use(MAT.wood,0x9a7a50,3);for(const s of [-1,1]){M.tube([[s*.26,0,.38],[s*.19,2.2,.02]],.022,4);M.tube([[s*.24,0,-.46],[s*.19,2.2,-.02]],.018,4)}for(let i=1;i<8;i++)M.box(-.25+i*.007,i*.275-.012,.38-i*.045-.05,.25-i*.007,i*.275+.012,.38-i*.045+.05,'');obstacles.push([x,z,.4]);
    // B, nothing, R. The one in the middle is hung up later.
    const f=front_(x,z),h=f.h,s=.62,y=h.ground+.38,w0=measure('BAR',s),g=measure('B',s)+s*.16;M.home(h.x,KERB,h.z,h.t[0],h.t[1]);const u0=min(h.w-w0-.2,max(.2,f.u-w0/2));M.use(MAT.paint,0x15110f,4);M.box(u0-.22,y-.16,.04,u0+w0+.22,y+s+.18,.24,'');write(M,'B',u0,y,.30,s,COLOURS.orange,{power:120,seed:3});write(M,'R',u0+w0-measure('R',s),y,.30,s,COLOURS.orange,{power:120,seed:6});things.sign={h:h.id||0,x:h.x,z:h.z,t:h.t,n:h.n,u:u0+g,y,s,at:spot(h,u0+w0/2,.5)};const q=spot(h,u0+w0/2,1.5);lamps.add(q[0],KERB+y+.2,q[1],0xff7a28,8,8)}
  {// Harriet: a machine on a crate, and a stack of what she has already thrown away.
    const [x,z,yaw]=things.desk=[-50.4,93.2,-2.2];place(M,x,z,yaw,KERB);M.use(MAT.wood,0x6a4c32,6);M.box(-.30,0,-.20,.30,.74,.20,'');M.use(MAT.wood,0x3a2818);for(const y of [.10,.38,.62])M.box(-.31,y,-.21,.31,y+.07,.21,'');typewriter(M,0,.74,0);M.use(MAT.lime,0xe6e2d6);for(let i=0;i<5;i++)M.box(.36+.012*i,.0+i*.012,-.10+.02*(i%2),.60+.01*i,.010+i*.012,.18,'');obstacles.push([x,z,.42]);const q=M.at(.1,1.7,.5);lamps.add(q[0],q[1],q[2],0xffc890,5,5)}
  {// Three railings outside the cafe. One of them has swallowed a note.
    const h=find('cafe');things.rails=[[-1.6,.62],[h.w*.13,.62],[h.w*.88,.62]].map(([u,w])=>{const p=spot(h,u,w);place(M,p[0],p[1],atan2(h.n[0],h.n[1]),KERB);M.use(MAT.iron,0x23262a,4);for(let i=0;i<7;i++)M.tube([[-.45+i*.15,0,0],[-.45+i*.15,.98,0],[-.45+i*.15,1.06,0]],[.011,.011,.002],6);for(const y of [.12,.90])M.box(-.50,y,-.012,.50,y+.028,.012,'');obstacles.push([p[0],p[1],.38]);return p})}
  {// A yellow cab at the kerb, a few doors from the Blue Note.
    const h=find('bluenote'),e=street(...spot(h,h.w/2,6)),k=e.walk+1.12,p=spot(h,h.w/2-9.4,k);things.taxi=[p[0],p[1],atan2(h.t[0],h.t[1])]}
  {// Tomasz: a barrel on two wheels.
    const [x,z,yaw]=things.barrel=[-30.8,124.6,.5];place(M,x,z,yaw);M.use(MAT.iron,0x8a8d8a,3);const p=M.at(0,.14,0);M.turn(p[0],p[1],p[2],[[0,.24],[.02,.26],[.35,.275],[.72,.285],[.74,.30],[.76,.29]],16);M.use(MAT.flat,0x15120f);M.turn(p[0],p[1]+.70,p[2],[[0,.27],[.001,.001]],14);wheel(M,0,.24,-.36,.24);wheel(M,0,.24,.36,.24);M.use(MAT.iron,iron);M.tube([[-.1,.86,-.28],[-.62,1.02,-.24],[-.62,1.02,.24],[-.1,.86,.28]],.016,6);obstacles.push([x,z,.45])}
}
// The house whose front is nearest, and how far along it.
function front_(x,z){let best=null,d=99;for(const h of houses){const u=(x-h.x)*h.t[0]+(z-h.z)*h.t[1],w=(x-h.x)*h.n[0]+(z-h.z)*h.n[1];if(u<0||u>h.w||w<-.5||w>d)continue;d=w;best={h,u,w}}return best}
function typewriter(M,u,y,w){M.use(MAT.paint,0x101113,3);M.box(u-.15,y,w-.14,u+.15,y+.05,w+.15,'');M.face([u-.15,y+.05,w+.15],[u+.15,y+.05,w+.15],[u+.15,y+.14,w-.02],[u-.15,y+.14,w-.02],[0,.8,.5],[[0,0],[1,0],[1,1],[0,1]]);M.box(u-.15,y+.05,w-.14,u+.15,y+.14,w-.02,'');M.tube([[u-.19,y+.17,w-.08],[u+.19,y+.17,w-.08]],.022,10,{caps:true});M.use(MAT.lime,0xf0ece0);M.face([u-.10,y+.17,w-.05],[u+.10,y+.17,w-.05],[u+.10,y+.36,w-.11],[u-.10,y+.36,w-.11],[0,.2,1],[[0,0],[1,0],[1,1],[0,1]]);M.use(MAT.gloss,0xe0dccc);for(let r=0;r<4;r++)for(let i=0;i<10;i++){const a=u-.12+i*.026+r*.006,b=w+.135-r*.030,c=y+.062+r*.018;M.box(a-.008,c,b-.008,a+.008,c+.010,b+.008,'u')}M.use(MAT.chrome,0xb0b0ac);M.tube([[u-.19,y+.17,w-.08],[u-.23,y+.21,w-.02]],.004,4)}
function wheel(M,u,y,w,r){M.use(MAT.iron,0x2a2c2e,2);const c=[];for(let i=0;i<=20;i++){const a=i/20*2*PI;c.push([u+r*cos(a),y+r*sin(a),w])}M.tube(c,.018,5);M.use(MAT.wood,0x7a5a3c);for(let i=0;i<10;i++){const a=i/10*2*PI;M.tube([[u,y,w],[u+r*cos(a),y+r*sin(a),w]],.011,4)}M.tube([[u,y,w-.04],[u,y,w+.04]],.04,8)}
export function makePlaces(lamps,herds,obstacles){
  gates();leaves.length=wells.length=0;const M=new Mason(1<<15),far=new Mason(1<<14),parts=[];clubs(M,lamps);greenery(M,lamps,herds,obstacles);corner(M,lamps,obstacles);const Q=new Mason(1<<14);sheridan(Q,lamps,obstacles);belongings(Q,lamps,obstacles);const E=new Mason(1<<14);closed(E,lamps,obstacles);courthouse(far,lamps);beyond(far);
  return {near:[M,Q,E].flatMap(m=>m.chunks(32)),far:far.chunks(64)};
}
export {wheel,box,post,front_ as nearestFront};
