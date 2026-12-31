import * as T from 'three';
import {Mason,dice} from './mason.js';
import {MAT} from './stuff.js';
// Instruments, chairs, glasses: what a cellar needs before the band comes.
// Every instrument knows where its keys, strings and skins are.
const {sin,cos,PI,min,max,abs,hypot,floor,sqrt,exp}=Math,TAU=2*PI,sat=x=>min(1,max(0,x));
const brass=0xb8924a,ivory=0xe4dcc6,ebony=0x0d0c0d,iron=0x2a2b2d;
const mesh=(g,stuff,mask=3)=>{const o=new T.Mesh(g,stuff.city);o.layers.mask=mask;return o};
// ——— Keys that go down ———
const black=m=>[1,3,6,8,10].includes(m%12);
const white=(()=>{const o={};let n=0;for(let m=21;m<=108;m++)if(!black(m))o[m]=n++;return o})();
const keyX=m=>(black(m)?(white[m-1]+.5+[,.06,,-.06,,,.08,,0,,-.08][m%12]||0)-.0:white[m])*.0235-25.5*.0235;
function keyboard(stuff,y,w){
  const box=(W,H,D,c)=>{const M=new Mason(64);M.use(MAT.gloss,c,2);M.box(-W/2,0,-D,W/2,H,0,'');return M.build()},list=[[],[]];for(let m=21;m<=108;m++)list[black(m)?1:0].push(m);
  const sets=[box(.0222,.022,.150,ivory),box(.0118,.024,.095,ebony)].map((g,i)=>{const o=new T.InstancedMesh(g,stuff.city,list[i].length);o.frustumCulled=false;o.layers.mask=3;return o}),down=new Map(),X=new T.Matrix4();
  const lay=(i,k,d)=>{const m=list[i][k];X.makeRotationX(-d*.055);X.setPosition(keyX(m),y+(i?.014:0)-d*.0085,w+(i?-.055:0));sets[i].setMatrixAt(k,X);sets[i].instanceMatrix.needsUpdate=true};
  list.forEach((l,i)=>l.forEach((m,k)=>lay(i,k,0)));
  return {sets,at:(m,out=new T.Vector3())=>out.set(keyX(m),y+(black(m)?.040:.024),w-(black(m)?.105:.055)),
    press(m,t,len=.2){if(m>=21&&m<=108)down.set(m,{t,off:t+len,d:down.get(m)?.d||0})},
    tick(now,dt){for(const [m,q] of down){const on=now>=q.t&&now<q.off,i=black(m)?1:0;q.d+=((on?1:0)-q.d)*(1-exp(-dt*(on?60:26)));lay(i,list[i].indexOf(m),q.d);if(now>q.off&&q.d<.01){lay(i,list[i].indexOf(m),0);down.delete(m)}}}};
}
// An old upright with rings from glasses on its lid. The player sits at +z.
export function upright(stuff,{colour=0x3a2014,open=true}={}){
  const M=new Mason(1<<13),W=.76,L=MAT.lacquer;M.use(L,colour,3,150);
  M.box(-W,.08,-.34,W,1.24,-.02,'');M.moulding(-W-.02,W+.02,[[1.24,-.36],[1.24,.01],[1.255,.02],[1.275,.02],[1.285,.0],[1.285,-.36]],{ends:true});M.use(L,colour,5,170);M.box(-W-.02,1.24,-.36,W+.02,1.285,.0,'');
  // Upper panel, with a frame and a piece of fretwork.
  for(const [a,b] of [[-W+.05,-.03],[.03,W-.05]]){M.use(L,colour,8,200);M.box(a,.90,-.02,b,1.20,-.005,'b');M.use(L,0x24140c,8,120);M.box(a+.05,.94,-.005,b-.05,1.16,.002,'b')}
  for(const s of [-1,1])for(let i=0;i<5;i++){const u=s*(.39)+(i-2)*.11;M.use(MAT.chrome,0x7a6032);M.tube([[u-.03,.98,.004],[u,1.10,.004],[u+.03,.98,.004]],.004,4)}
  M.use(L,colour,6,160);M.box(-W,.60,-.02,W,.665,.27,'');M.box(-W,.665,-.02,-W+.115,.79,.27,'');M.box(W-.115,.665,-.02,W,.79,.27,'');M.box(-W+.115,.665,.252,W-.115,.690,.27,'');
  M.use(L,colour,7,160);M.box(-W+.115,.745,.0,W-.115,.90,.035,'');// fallboard
  M.use(MAT.flat,0x4a0e10);M.box(-W+.115,.688,.092,W-.115,.694,.10,'');
  M.use(L,0x20120b,3,120);M.box(-W+.10,.12,-.02,W-.10,.56,-.012,'b');
  for(const s of [-1,1]){const p=[s*(W-.07),0,.21];M.use(L,colour,4,160);M.turn(p[0],0,p[2],[[0,.05],[.05,.052],[.07,.03],[.30,.040],[.50,.028],[.56,.045],[.60,.05]],12);M.box(s*(W-.07)-.05,0,-.34,s*(W-.07)+.05,.08,.28,'')}
  M.use(MAT.chrome,brass);for(const u of [-.10,.02,.14])M.box(u-.022,.045,-.02,u+.022,.058,.10,'');for(const s of [-1,1]){M.tube([[s*.52,1.02,.0],[s*.52,1.02,.07],[s*.44,1.03,.10]],.008,6);M.turn(s*.44,1.03,.10,[[0,.02],[.015,.022],[.02,.010],[.04,.010]],10);M.use(MAT.lime,0xe8e0cc);M.turn(s*.44,1.05,.10,[[0,.011],[.09,.011],[.095,.002]],8);M.use(MAT.lamp,0xffc060,0,200);M.turn(s*.44,1.147,.10,[[0,.003],[.012,.007],[.03,.004],[.042,.0005]],7);M.use(MAT.chrome,brass)}
  if(open){M.use(MAT.sign,0xe0d8c4);M.use(L,colour,6,160);M.box(-.36,.90,.0,.36,.915,.06,'')}
  const g=new T.Group(),k=keyboard(stuff,.694,.250);g.add(mesh(M.build(),stuff),...k.sets);return {group:g,...k,seat:[0,.50,.62],lid:1.285};
}
const smoothRing=(p,n=6)=>{const o=[];for(let i=0;i<p.length;i++){const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length],d=p[(i+2)%p.length];if(b[2]){o.push([b[0],b[1]]);if(c[2])continue}for(let k=b[2]?1:0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([q(0),q(1)])}}return o};
// A wall that follows a line on the floor, and what lies on top of it.
export function fence(M,ring,y0,y1,{closed=true,out=1}={}){const n=ring.length;let v=0;for(let i=0;i<(closed?n:n-1);i++){const a=ring[i],b=ring[(i+1)%n],pa=ring[(i+n-1)%n],nb=ring[(i+2)%n],nr=(p,q)=>{const l=hypot(q[0]-p[0],q[1]-p[1])||1;return [(q[1]-p[1])/l*out,0,-(q[0]-p[0])/l*out]},m=nr(a,b),na=nr(pa,a),nc=nr(b,nb),sm=(x,y)=>{const d=x[0]*y[0]+x[2]*y[2];return d>.6?[x[0]+y[0],0,x[2]+y[2]]:y},l=hypot(b[0]-a[0],b[1]-a[1]),k=M.n,A=sm(na,m),B=sm(nc,m);M.vert([a[0],y0,a[1]],A,v,y0,.6);M.vert([b[0],y0,b[1]],B,v+l,y0,.6);M.vert([b[0],y1,b[1]],B,v+l,y1,1);M.vert([a[0],y1,a[1]],A,v,y1,1);out>0?M.I.push(k,k+1,k+2,k,k+2,k+3):M.I.push(k,k+2,k+1,k,k+3,k+2);v+=l}}
export function grand(stuff,{colour=0x08080a}={}){
  const M=new Mason(1<<14),L=MAT.lacquer,W=.76;
  // Bass on the left of whoever plays; the lid opens to the other side.
  const ring=smoothRing([[W,.02,1],[W,-.42],[.62,-.72],[.30,-1.02],[.12,-1.38],[-.10,-1.80],[-.42,-1.96],[-.68,-1.80],[-W,-1.40,1],[-W,.02,1]],7);
  M.use(L,colour,2,0);fence(M,ring,.64,.97,{out:-1});const inner=ring.map(([x,z])=>[x*.955,z*.975-.012]);fence(M,inner,.80,.97,{out:1});
  {const n=ring.length;for(let i=0;i<n;i++){const a=ring[i],b=ring[(i+1)%n],c=inner[(i+1)%n],d=inner[i],k=M.n;for(const p of [a,b,c,d])M.vert([p[0],.97,p[1]],[0,1,0],p[0],p[1]);M.I.push(k,k+2,k+1,k,k+3,k+2,k,k+1,k+2,k,k+2,k+3)}}
  M.use(L,0x7a4c22,4,190);M.plate(inner,.81);M.plate(ring,.64,{flip:true});
  // The frame of iron, painted gold, and strings that cross.
  M.use(MAT.chrome,0xa8843c);for(const [a,b] of [[[-.66,-.34],[-.50,-1.70]],[[-.30,-.34],[-.24,-1.76]],[[.10,-.34],[.02,-1.50]],[[.48,-.34],[.34,-.96]]])M.tube([[a[0],.855,a[1]],[b[0],.855,b[1]]],.016,5,{world:true});M.box(-.71,.835,-.36,.71,.865,-.20,'b');
  for(let i=0;i<60;i++){const u=i/59,x=-.68+1.36*u,bass=i<18;M.use(MAT.chrome,bass?0x9a6a3a:0xc8c8c4);const len=bass?1.42-.2*u:1.40*(1-u)**1.25+.16,dx=bass?.42*(1-u*2):-.12*(1-u);M.tube([[x,.868+(bass?.012:0),-.30],[x+dx,.868+(bass?.012:0),-.30-len]],bass?.0024:.0011,3,{world:true})}
  // The lid, half of it folded back, held up by a stick.
  const a=.66,lid=ring.filter(p=>p[1]<-.40);lid.push([-W,-.40],[W*.99,-.40]);const turn=([x,z],d=0)=>[-W+(x+W)*cos(a)-d*sin(a),.985+(x+W)*sin(a)+d*cos(a),z];const hull=[...lid].sort((p,q)=>Math.atan2(p[1]+1,p[0])-Math.atan2(q[1]+1,q[0]));
  for(const [d,n,f] of [[0,[sin(a),-cos(a),0],0],[.022,[-sin(a),cos(a),0],1]]){M.use(L,colour,2,0);const t=T.ShapeUtils.triangulateShape(hull.map(p=>new T.Vector2(p[0],p[1])),[]),k=M.n;for(const p of hull)M.vert(turn(p,d),n,p[0],p[1]);for(const [x,y,z] of t)f?M.tri(k+x,k+z,k+y):M.tri(k+x,k+y,k+z),f?M.tri(k+x,k+y,k+z):M.tri(k+x,k+z,k+y)}
  M.use(L,colour,2,0);M.box(-W,.97,-.40,W,.99,.02,'');M.tube([[W-.05,.90,-.78],[.30,1.62,-.86]],.010,6,{world:true});
  // Keybed, cheeks, desk, legs, lyre.
  M.box(-W,.60,.0,W,.675,.30,'');for(const s of [-1,1])M.box(s*(W-.055)-.055,.675,.0,s*(W-.055)+.055,.90,.29,'');M.box(-W+.11,.675,.272,W-.11,.700,.30,'');M.box(-W+.11,.76,.02,W-.11,.93,.05,'');M.use(MAT.flat,0x5a1014);M.box(-W+.11,.700,.112,W-.11,.705,.12,'');
  M.use(L,colour,2,0);M.face([-.38,.99,-.10],[.38,.99,-.10],[.36,1.24,-.20],[-.36,1.24,-.20],[0,.4,1],[[0,0],[1,0],[1,1],[0,1]]);M.face([.38,.99,-.105],[-.38,.99,-.105],[-.36,1.24,-.205],[.36,1.24,-.205],[0,-.4,-1],[[0,0],[1,0],[1,1],[0,1]]);
  for(const [x,z] of [[-.62,-.02],[.62,-.02],[-.40,-1.58]]){M.turn(x,0,z,[[0,.03],[.05,.035],[.06,.045],[.08,.035],[.30,.05],[.56,.075],[.64,.08]],14);M.use(MAT.chrome,brass);M.turn(x,0,z,[[0,.02],[.045,.026],[.05,.01]],10);M.use(L,colour,2,0)}
  for(const s of [-1,1])M.tube([[s*.07,.62,-.20],[s*.06,.14,-.16]],.014,6);M.box(-.13,.09,-.24,.13,.14,-.10,'');M.use(MAT.chrome,brass);for(const u of [-.07,0,.07])M.box(u-.018,.09,-.10,u+.018,.102,.02,'');
  const g=new T.Group(),k=keyboard(stuff,.705,.268);g.add(mesh(M.build(),stuff),...k.sets);return {group:g,...k,seat:[0,.50,.66],lid:.99};
}
// ——— The bass: taller than whoever plays it ———
export function doubleBass(stuff,{colour=0x6a3014}={}){
  const M=new Mason(1<<13),L=MAT.lacquer,n=26,m=28,key=[[0,.17],[.03,.255],[.10,.318],[.19,.340],[.29,.322],[.40,.240],[.47,.195],[.55,.186],[.63,.205],[.72,.248],[.82,.262],[.91,.244],[.98,.185],[1.05,.10],[1.10,.035]];
  const w=y=>{for(let i=1;i<key.length;i++)if(y<=key[i][0]){const a=key[i-1],b=key[i],t=(y-a[0])/(b[0]-a[0]),s=t*t*(3-2*t);return a[1]+(b[1]-a[1])*s}return .03},H=1.10,y0=.13,deep=y=>.105-.030*sat((y-.80)/.30);
  M.use(L,colour,6,190);const first=M.n;for(let i=0;i<=n;i++){const y=H*i/n,W=w(y),D=deep(y);for(let j=0;j<=m;j++){const a=j/m*TAU,c=cos(a),s=sin(a),x=Math.sign(c)*abs(c)**.42*W,z=Math.sign(s)*abs(s)**.30*D*(1+.22*(1-abs(x)/max(W,.01))**.8*(s>0?1:.5));const dw=(w(min(H,y+.02))-w(max(0,y-.02)))/.04;M.vert([x,y0+y,z],[c*abs(c)**.3*1.2,-dw*abs(c)*.8,s*2.2*abs(s)],j/m*1.6,y*.8,.75+.25*max(0,s))}if(i)for(let j=0;j<m;j++){const p=first+(i-1)*(m+1)+j,q=p+m+1;M.I.push(p,q+1,p+1,p,q,q+1)}}
  for(const y of [0,H]){const W=w(y);M.box(-W*.9,y0+y-.01,-.09,W*.9,y0+y+.01,.09,'')}
  // f-holes, a line of purfling, the bridge and four strings.
  M.use(MAT.flat,0x060504);for(const s of [-1,1]){const p=[];for(let i=0;i<=14;i++){const t=i/14;p.push([s*(.135-.045*t+.028*sin(t*TAU)),y0+.34+.24*t,.140-.012*abs(t-.5)])}M.tube(p,[.008,.005,.005,.006,.006,.007,.007,.007,.007,.007,.006,.006,.005,.005,.008],5)}
  M.use(L,0xb98a50,3,160);M.box(-.075,y0+.44,.135,.075,y0+.455,.17,'');for(const s of [-1,1])M.box(s*.055-.014,y0+.455,.14,s*.055+.014,y0+.56,.165,'');M.box(-.075,y0+.55,.14,.075,y0+.60,.162,'');
  M.use(L,ebony,2,40);{const a=[[-.045,.92,.150],[.045,.92,.150],[.022,1.86,.075],[-.022,1.86,.075]];M.face(a[0],a[1],a[2],a[3],[0,.08,1],[[0,0],[.1,0],[.1,1],[0,1]]);M.face([-.045,.92,.125],[-.045,.92,.150],[-.022,1.86,.075],[-.022,1.86,.050],[-1,0,0],[[0,0],[.1,0],[.1,1],[0,1]]);M.face([.045,.92,.150],[.045,.92,.125],[.022,1.86,.050],[.022,1.86,.075],[1,0,0],[[0,0],[.1,0],[.1,1],[0,1]])}
  M.tube([[0,y0+.12,.115],[0,y0+.40,.150]],[.05,.026],8);M.use(L,colour,6,170);M.tube([[0,1.20,.055],[0,1.50,.040],[0,1.86,.030]],[.040,.030,.026],10);M.tube([[0,1.86,.030],[0,2.00,.0],[0,2.06,-.04],[0,2.03,-.085],[0,1.985,-.065],[0,2.0,-.035]],[.032,.028,.030,.032,.028,.018],10);
  M.use(MAT.chrome,brass);for(const [y,s] of [[1.90,1],[1.95,-1],[1.99,1],[2.03,-1]])M.tube([[0,y,0],[s*.09,y+.01,-.01]],[.007,.007],6);for(let i=0;i<4;i++){const u=(i-1.5);M.use(MAT.chrome,0x9a9a96);M.tube([[u*.012,y0+.36,.150],[u*.028,y0+.60,.170],[u*.010,1.87,.078]],.0016,4)}
  M.use(MAT.iron,iron);M.tube([[0,y0+.02,0],[0,0,.0]],.007,6);
  const g=new T.Group();g.add(mesh(M.build(),stuff));return {group:g,neck:y=>[0,y,.075-.05*(y-1.2)],pluck:[-.01,.98,.17],string:u=>[u,.98,.165]};
}
// ——— A drum kit, seen from the stool ———
const plateau=(r,h=.045)=>[[0,r],[.002,r],[h*.35,r*.55],[h*.5,r*.26],[h*.75,r*.22],[h*1.05,r*.12],[h*1.1,.004]];
export function drums(stuff,{pearl=0x9a1e1a,modern=false}={}){
  const M=new Mason(1<<14),g=new T.Group(),cym={};const shell=(x,y,z,r,h,tilt=0,c=pearl)=>{const O=[x,y,z],ct=cos(tilt),st=sin(tilt),put=(prof,mat,col,ex=0)=>{M.use(mat,col,3,ex);const f=M.n,k=26;let v=0;for(let i=0;i<prof.length;i++){const [yy,rr]=prof[i],a=prof[max(0,i-1)],b=prof[min(prof.length-1,i+1)],dy=b[0]-a[0],dr=b[1]-a[1],l=hypot(dy,dr)||1;if(i)v+=hypot(yy-prof[i-1][0],rr-prof[i-1][1]);for(let j=0;j<=k;j++){const q=j/k*TAU,n=[cos(q)*dy/l,-dr/l,sin(q)*dy/l],p=[cos(q)*rr,yy,sin(q)*rr];const R=([X,Y,Z])=>[X,Y*ct-Z*st,Y*st+Z*ct];const P=R(p);M.vert([O[0]+P[0],O[1]+P[1],O[2]+P[2]],R(n),q*rr,v)}if(i)for(let j=0;j<k;j++){const p=f+(i-1)*(k+1)+j,q=p+k+1;M.I.push(p,q+1,p+1,p,q,q+1)}}};
    put([[0,r*.985],[.0,r],[h,r],[h,r*.985]],MAT.lacquer,c,120);put([[h-.02,r*1.03],[h+.012,r*1.03],[h+.012,r*.985]],MAT.chrome,0xb8b8b4);put([[-.012,r*.985],[-.012,r*1.03],[.02,r*1.03]],MAT.chrome,0xb8b8b4);put([[h+.004,r*.99],[h+.0045,.001]],MAT.flat,0xd2cbb8);put([[-.004,.001],[-.004,r*.99]],MAT.flat,0xd2cbb8);
    M.use(MAT.chrome,0xb0b0ac);for(let i=0;i<8;i++){const q=(i+.5)/8*TAU,R=([X,Y,Z])=>[O[0]+X,O[1]+Y*ct-Z*st,O[2]+Y*st+Z*ct];M.tube([R([cos(q)*r*1.035,.02,sin(q)*r*1.035]),R([cos(q)*r*1.035,h-.01,sin(q)*r*1.035])],.004,4,{world:true})}};
  shell(0,.285,.62,.285,.36,PI/2);shell(.16,.56,.42,.178,.14,.10);shell(-.42,.30,.36,.20,.40,.06);shell(-.10,.66,.70,.15,.22,.42);
  M.use(MAT.chrome,0xa8a8a4);const stand=(x,z,y)=>{M.tube([[x,.22,z],[x,y,z]],.009,6,{world:true});for(let i=0;i<3;i++){const a=i/3*TAU+.5;M.tube([[x,.26,z],[x+.24*cos(a),.01,z+.24*sin(a)]],.007,5,{world:true})}};
  const put=(name,x,y,z,r,tx,tz)=>{const c=new Mason(1024);c.use(MAT.chrome,name==='hat'?0xb69a52:0xb08c40);c.turn(0,0,0,plateau(r),30);c.turn(0,-.001,0,[[.0,.004],[-.0005,r]],30);const q=new T.Group();q.position.set(x,y,z);const o=mesh(c.build(),stuff);q.add(o);q.rotation.set(tx,0,tz);g.add(q);cym[name]={q,o,tx,tz,a:0,v:0,b:0,w:0}};
  stand(-.60,.46,.96);put('ride',-.60,.96,.46,.255,.16,-.20);stand(.56,.76,1.14);put('crash',.56,1.14,.76,.205,.26,.16);stand(.44,.34,.82);put('hat',.44,.82,.34,.178,0,0);put('under',.44,.806,.34,.178,PI,0);
  M.use(MAT.iron,0x1a1a1c);M.turn(0,.46,-.02,[[0,.12],[.02,.17],[.07,.17],[.09,.15],[.095,.001]],18);M.use(MAT.chrome,0xa8a8a4);stand(0,-.02,.47);g.add(mesh(M.build(),stuff));void modern;
  return {group:g,cym,seat:[0,.55,-.02],spots:{ride:[-.50,.99,.32],bell:[-.58,1.01,.43],flat:[-.50,.99,.32],crash:[.48,1.18,.62],hat:[.36,.84,.25],half:[.36,.84,.25],open:[.36,.84,.25],snare:[.14,.72,.36],soft:[.14,.72,.36],cross:[.17,.72,.36],rim:[.14,.73,.32],buzz:[.14,.72,.36],flam:[.14,.72,.36],high:[-.08,.90,.60],low:[-.40,.72,.32]},
    hit(name,vel){const c=cym[name==='bell'||name==='flat'?'ride':name==='half'||name==='open'?'hat':name];if(c){c.v+=vel*(name==='crash'?6:2.6);c.w+=vel*1.5*(Math.random()-.5)}},
    tick(dt){for(const k in cym){const c=cym[k],e=min(dt,.04);c.v+=e*(-160*c.a-3.2*c.v);c.a+=e*c.v;c.w+=e*(-120*c.b-3*c.w);c.b+=e*c.w;c.q.rotation.x=c.tx+c.a*.16;c.q.rotation.z=c.tz+c.b*.16}}};
}
export function sticks(stuff){const M=new Mason(256);M.use(MAT.lacquer,0xc09458,2,120);M.tube([[0,0,-.10],[0,0,.28],[0,0,.31]],[.0075,.006,.002],7,{world:true});M.turn(0,0,0,[[0,.001]],3);return [0,1].map(()=>mesh(M.build(),stuff))}
// A tenor, bent the way the breath goes. It hangs from her shoulders.
export function tenorSax(stuff){
  const M=new Mason(1<<13);M.use(MAT.lacquer,0x0b0b0c,2,0);M.tube([[0,.590,.098],[0,.588,.138],[0,.590,.176]],[.006,.010,.011],9,{world:true});M.use(MAT.chrome,0xc49a44);
  const path=[[0,.590,.176],[0,.604,.222],[-.004,.610,.265],[-.012,.594,.300],[-.022,.548,.318],[-.045,.42,.318],[-.072,.24,.312],[-.095,.08,.306],[-.108,-.02,.306],[-.114,-.070,.325],[-.118,-.085,.360],[-.121,-.066,.398],[-.124,-.010,.418],[-.128,.09,.434],[-.133,.18,.456],[-.137,.235,.478],[-.139,.262,.492]],r=[.0085,.010,.0115,.013,.0145,.020,.027,.033,.036,.038,.0385,.040,.042,.046,.055,.070,.088];
  M.tube(path,r,20,{world:true});M.tube(path.slice(-5).reverse(),r.slice(-5).reverse().map(q=>q*.965),20,{world:true});
  // Rods, cups and pearls.
  const at=u=>{const i=min(path.length-2,floor(u)),f=u-i;return path[i].map((v,k)=>v+(path[i+1][k]-v)*f)};M.use(MAT.chrome,0xd2ab58);for(const s of [-1,1])M.tube([5.1,5.8,6.4,7,7.6].map(u=>{const p=at(u);return [p[0]+s*.030-.0,p[1],p[2]+.018]}),.0028,5,{world:true});
  for(let i=0;i<9;i++){const u=5.05+i*.32,p=at(u),q=[p[0]+(i%2?.026:-.026),p[1],p[2]+.026+.010*sat((u-5)/3)];M.use(MAT.chrome,0xd2ab58);const c=M.n;M.tube([q,[q[0],q[1],q[2]+.012]],[.013+.002*i/3,.012],10,{world:true,caps:true});void c;M.use(MAT.gloss,0xe8e4da);M.tube([[q[0]*.6+p[0]*.4,q[1]+.018,q[2]+.012],[q[0]*.6+p[0]*.4,q[1]+.018,q[2]+.016]],[.008,.007],8,{world:true,caps:true})}
  const L=new Mason(1024);L.use(MAT.flat,0x141210);L.tube([[-.05,.36,.30],[-.09,.44,.18],[-.075,.575,.02],[0,.60,-.07],[.075,.575,.02],[.02,.44,.18],[-.05,.36,.30]],.006,5,{world:true});
  const strap=mesh(L.build(),stuff),group=mesh(M.build(),stuff);strap.frustumCulled=false;group.add(strap);return {group,strap,hands:[[-.075,.15,.355],[-.028,.40,.365]],bell:[-.139,.27,.50]};
}
// ——— Furniture ———
export function chair(M,x,z,yaw,{colour=0x3a2214,y=0}={}){
  M.home(x,y,z,cos(yaw),-sin(yaw));M.use(MAT.lacquer,colour,floor(abs(x*7+z*3))&63,140);const p=M.at(0,.45,0);M.turn(p[0],p[1],p[2],[[0,.19],[.012,.205],[.026,.20],[.028,.18],[.022,.001]],18);M.turn(p[0],p[1]-.20,p[2],[[0,.150],[.014,.158],[.028,.150]],16);
  for(const s of [-1,1]){M.tube([[s*.15,.45,.13],[s*.18,0,.18]],[.014,.011],6);M.tube([[s*.17,0,-.20],[s*.155,.45,-.15],[s*.165,.70,-.20],[s*.13,.86,-.235],[0,.90,-.24]],.013,6)}M.tube([[-.10,.45,-.17],[-.10,.68,-.20],[0,.76,-.22],[.10,.68,-.20],[.10,.45,-.17]],.010,5);
}
export function stool(M,x,z,h=.50,colour=0x24140c){M.home(x,0,z);M.use(MAT.wood,0x5a1c18);M.turn(x,h-.05,z,[[0,.17],[.03,.185],[.05,.17],[.055,.001]],18);M.use(MAT.lacquer,colour,3,120);M.turn(x,0,z,[[0,.14],[.02,.13],[.06,.04],[h-.05,.03]],12)}
export function barrel(M,x,z,{colour=0x6a4a2a}={}){M.home(x,0,z);M.use(MAT.wood,colour,floor(abs(x*9))&31);M.turn(x,0,z,[[0,.25],[.10,.285],[.36,.315],[.62,.285],[.72,.25],[.725,.001]],20);M.use(MAT.iron,0x3a3a3a);for(const [y,r] of [[.05,.272],[.17,.302],[.55,.300],[.67,.272]])M.turn(x,y,z,[[0,r],[.0,r+.004],[.035,r+.004],[.035,r]],20);M.use(MAT.lacquer,0x4a2c18,9,150);M.turn(x,.725,z,[[0,.36],[.025,.37],[.03,.36],[.031,.001]],24)}
export function round(M,x,z,r=.34,{cloth=0,y=.72}={}){M.home(x,0,z);if(cloth){M.use(MAT.cloth,cloth,4);M.turn(x,y-.24,z,[[0,r*1.05],[.10,r*1.02],[.235,r+.01],[.245,r-.005],[.246,.001]],26)}else{M.use(MAT.lacquer,0x24140d,5,130);M.turn(x,y,z,[[0,r-.02],[.004,r],[.022,r],[.026,r-.01],[.027,.001]],26)}M.use(MAT.iron,0x1c1c1e);M.turn(x,0,z,[[0,.20],[.02,.19],[.05,.04],[y-.02,.03],[y,.09]],12)}
export function tumbler(M,x,y,z,k=0){M.use(MAT.gloss,[0x9a6a28,0xb8842c,0x7a1c18,0xc8b060][k%4],k);M.turn(x,y+.004,z,[[0,.024],[.045,.028],[.046,.001]],10);M.use(MAT.chrome,0x707880);M.turn(x,y,z,[[0,.026],[.092,.032],[.0925,.0305]],10)}
export function bottle(M,x,y,z,colour=0x2a4a2a,k=1){M.use(MAT.lacquer,colour,3,0);M.turn(x,y,z,[[0,.034*k],[.004,.038*k],[.17,.038*k],[.205,.018*k],[.275,.014*k],[.28,.016*k],[.295,.015*k],[.296,.001]],12);M.use(MAT.lime,0xc8b890);M.turn(x,y+.05,z,[[0,.0386*k],[.08,.0386*k]],12)}
export function candle(M,x,y,z,colour=0xffb050){M.use(MAT.gloss,0x8a1c14);M.turn(x,y,z,[[0,.030],[.05,.036],[.075,.030]],12);M.use(MAT.lamp,colour,0,170);M.turn(x,y+.02,z,[[0,.004],[.014,.012],[.04,.007],[.062,.001]],8)}
export function pendant(M,x,y,z,{colour=0x7a1a14,glow=0xffc080,power=140,top=2.7,r=.17}={}){M.home(x,0,z);M.use(MAT.iron,0x101012);M.tube([[x,y+.12,z],[x,top,z]],.004,4,{world:true});M.use(MAT.gloss,colour,2);M.turn(x,y,z,[[0,r],[.05,r*.86],[.10,r*.40],[.13,.02],[.14,.015]],18);M.use(MAT.lamp,glow,0,power);M.turn(x,y-.015,z,[[0,.004],[.02,.032],[.05,.036],[.08,.02]],10)}
export function microphone(M,x,z,{h=1.45,tilt=0}={}){M.home(x,0,z);M.use(MAT.chrome,0xb0b0ac);M.turn(x,0,z,[[0,.13],[.012,.13],[.03,.10],[.04,.02]],20);M.tube([[x,.03,z],[x,h-.10,z],[x,h-.02,z+tilt]],.008,6,{world:true});M.use(MAT.chrome,0xc8c8c4);M.turn(x,h-.04,z+tilt,[[0,.012],[.02,.030],[.08,.034],[.12,.028],[.135,.001]],14);M.use(MAT.flat,0x141416);for(let i=0;i<4;i++)M.turn(x,h-.01+i*.020,z+tilt,[[0,.0345],[.006,.0345]],14)}
