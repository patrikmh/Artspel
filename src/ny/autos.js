import {Mason} from './mason.js';
import {MAT} from './stuff.js';
import {signs} from './signs.js';
// ——— What stood at the kerb in 1943 ———
// Nobody had been able to buy a new car for two years, so these are all from
// 1936 to 1942. A body is one skin, drawn from the bumper to the tail: every
// rib knows its sill, its belt, its roof, and the glass is part of the skin.
// Front is +z. Real glass: one sees the seats, and the street on the far side.
const {max,min,abs,sin,cos,PI,hypot,round,sign,atan2}=Math,TAU=2*PI,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
// Through a row of points [z, value, value …], softly.
const curve=rows=>z=>{let i=0;while(i<rows.length-2&&z<rows[i+1][0])i++;const [p0,p1,p2,p3]=[rows[max(0,i-1)],rows[i],rows[i+1],rows[min(rows.length-1,i+2)]],u=sat((z-p1[0])/(p2[0]-p1[0]));return p1.slice(1).map((v,k)=>{const a=p0[k+1],b=v,c=p2[k+1],d=p3[k+1],lo=min(b,c),hi=max(b,c),q=.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3);return max(lo-.02,min(hi+.02,q))})};
// [z, half width at the sill, at the belt, at the roof rail, sill, belt, rail, crown]
const shapes={
  sedan:[[2.36,.17,.19,.12,.56,.84,.92,.96],[2.28,.27,.31,.20,.50,.90,1.00,1.05],[2.05,.40,.41,.29,.46,.96,1.08,1.13],[1.6,.52,.51,.37,.44,1.00,1.12,1.18],[1.05,.66,.62,.44,.42,1.03,1.14,1.20],[.86,.72,.68,.50,.41,1.05,1.15,1.21],[.70,.76,.72,.53,.40,1.07,1.26,1.32],[.46,.80,.75,.56,.40,1.08,1.50,1.555],[.15,.83,.77,.575,.40,1.08,1.565,1.655],[-.35,.84,.78,.58,.40,1.08,1.575,1.675],[-.85,.83,.77,.57,.40,1.07,1.55,1.650],[-1.25,.80,.74,.53,.41,1.05,1.44,1.545],[-1.65,.75,.68,.46,.42,1.01,1.25,1.345],[-2.0,.66,.58,.38,.45,.94,1.05,1.135],[-2.28,.52,.44,.28,.49,.83,.89,.945],[-2.42,.34,.28,.18,.54,.72,.76,.79]],
  coupe:[[2.36,.17,.19,.12,.56,.84,.92,.96],[2.28,.27,.31,.20,.50,.90,1.00,1.05],[2.05,.40,.41,.29,.46,.96,1.08,1.13],[1.6,.52,.51,.37,.44,1.00,1.12,1.18],[1.0,.66,.62,.44,.42,1.03,1.14,1.20],[.78,.72,.68,.50,.41,1.05,1.15,1.21],[.62,.76,.72,.53,.40,1.07,1.26,1.32],[.38,.80,.75,.55,.40,1.08,1.48,1.535],[.05,.83,.77,.56,.40,1.08,1.53,1.615],[-.35,.83,.77,.55,.40,1.07,1.49,1.585],[-.70,.81,.75,.50,.41,1.05,1.36,1.455],[-1.05,.78,.72,.45,.41,1.02,1.18,1.265],[-1.5,.73,.66,.42,.42,.98,1.10,1.165],[-2.0,.63,.55,.36,.45,.91,1.01,1.065],[-2.28,.50,.42,.27,.49,.81,.88,.925],[-2.42,.33,.27,.17,.54,.71,.75,.78]]
};
export function car(kind='sedan',fine=true){
  if(kind==='van'||kind==='stake')return truck(kind,fine);
  const M=new Mason(1<<14),taxi=kind==='taxi',coupe=kind==='coupe',S=shapes[coupe?'coupe':'sedan'],at=curve(S),NZ=fine?56:20,body=(c=0xb5b5b5)=>M.use(MAT.paint,c,1,0,1);
  // Across: from the sill up the door, over the rail, to the ridge of the roof.
  const side=fine?[[0,0],[.10,.06],[.30,.045],[.55,.03],[.78,.018],[.93,.006],[1,0]]:[[0,0],[.4,.05],[1,0]],pane=fine?[.10,.30,.50,.70,.90]:[.5],top=fine?[.16,.34,.54,.76,1]:[.5,1];
  const rib=z=>{const [ws,wb,wr,y0,y1,y2,y3]=at(z),p=[];for(const [t,b] of side)p.push([mix(ws,wb,t)+b*(ws/.8),mix(y0,y1,t)]);for(const t of pane)p.push([mix(wb,wr,t)+.012*sin(t*PI),mix(y1,y2,t)]);p.push([wr,y2]);for(const t of top){const a=t*PI/2;p.push([wr*(1-t)**.62,y2+(y3-y2)*sin(a)])}return p};
  const zs=[],z0=S[0][0],z1=S[S.length-1][0];for(let i=0;i<=NZ;i++)zs.push(z0+(z1-z0)*i/NZ);const G=zs.map(rib),m=G[0].length,belt=side.length-1,rail=belt+pane.length+1;
  const doors=coupe?[[.44,-.42],[-.50,-.78]]:[[.42,-.24],[-.32,-.92],[-1.0,-1.32]],shield=coupe?[.80,.40]:[.86,.47],rear=coupe?[-.62,-.98]:[-1.24,-1.62];
  // Which skin is glass: [side window], [windscreen], [rear window].
  const glassAt=(z,j)=>{if(j>=belt&&j<rail&&doors.some(([a,b])=>z<a-.0&&z>b))return 1;if(j>=rail&&z<shield[0]-.05&&z>shield[1])return 2;if(j>=rail&&j<m-1&&z<rear[0]&&z>rear[1])return 3;return 0};
  const N=(i,j,s)=>{const a=G[max(0,i-1)][j],b=G[min(NZ,i+1)][j],l=G[i][max(0,j-1)],r=G[i][min(m-1,j+1)],dz=zs[min(NZ,i+1)]-zs[max(0,i-1)],u=[(b[0]-a[0]),b[1]-a[1],dz],v=[r[0]-l[0],r[1]-l[1],0];if(j===m-1)v[0]=-.2,v[1]=0;let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const q=hypot(...n)||1,k=n[0]*(j<rail?1:.2)+n[1]<0?-1:1;return [n[0]/q*k*s,n[1]/q*k,n[2]/q*k]};
  for(const s of [-1,1]){
    body();const f=M.n;for(let i=0;i<=NZ;i++)for(let j=0;j<m;j++){const [x,y]=G[i][j];M.vert([x*s,y,zs[i]],N(i,j,s),zs[i],y,sat(.30+.9*(y-.35)))}
    const quads=[];for(let i=1;i<=NZ;i++)for(let j=1;j<m;j++){const z=(zs[i]+zs[i-1])/2,g=glassAt(z,j-1);if(g){quads.push([i,j,g]);continue}const a=f+(i-1)*m+j-1,b=a+1,c=a+m,d=c+1;s>0?(M.tri(a,d,b),M.tri(a,c,d)):(M.tri(a,b,d),M.tri(a,d,c))}
    // Panes, a hair further in, that know how far along and how high they are.
    M.use(MAT.window,taxi?0xb08a1c:0x3a3026,3,0,0);for(const [i,j,g] of quads){const p=[[i-1,j-1],[i,j-1],[i,j],[i-1,j]].map(([a,b])=>{const [x,y]=G[a][b],n=N(a,b,s);return [[x*s-n[0]*.006,y-n[1]*.006,zs[a]],n,g===1?[zs[a]*-s,y]:[x*s*(g===2?1:-1),y]]}),k=M.n;M.extra=[g*40+(s>0?10:0),0];for(const [q,n,u] of p)M.vert(q,n,u[0],u[1],1);s>0?(M.tri(k,k+1,k+2),M.tri(k,k+2,k+3)):(M.tri(k,k+2,k+1),M.tri(k,k+3,k+2))}
    if(!fine)continue;
    // Rubber and chrome round every pane, door cuts, a line of chrome along the belt.
    const on=(z,t)=>{const p=rib(z),k=t*(p.length-1),i=min(p.length-2,k|0),u=k-i,q=[mix(p[i][0],p[i+1][0],u),mix(p[i][1],p[i+1][1],u)];return [q[0]*s,q[1],z]},J=j=>j/(m-1),line=(pts,r,out=.003)=>M.tube(pts.map(p=>[p[0]+s*out,p[1],p[2]]),r,5,{world:true}),run=(za,zb,j,n=8)=>Array.from({length:n+1},(_,i)=>on(za+(zb-za)*i/n,J(j)));
    const snap=z=>zs.reduce((a,b)=>abs(b-z)<abs(a-z)?b:a);M.use(MAT.chrome,0xa6a6a0,3);for(const [a,b] of doors){const A=snap(a),B=snap(b),up=n=>Array.from({length:6},(_,i)=>on(n,J(mix(belt,rail,i/5))));line([...run(A,B,belt),...up(B).slice(1),...run(B,A,rail).slice(1),...up(A).reverse().slice(1)],.0085)}
    line(run(2.0,-2.1,belt,26),.0075,.006);
    M.use(MAT.flat,0x020202);for(const z of coupe?[.62,-.50]:[.60,-.28,-1.06]){const c=[];for(let i=0;i<=9;i++)c.push(on(z,J(belt*(.06+.94*i/9))));line(c,.0035,.0015)}line(run(.62,coupe?-.5:-1.06,.5,10),.003,.0015);
    // Hood: the cut along the side, louvres, and where it meets the body.
    line(run(2.0,.95,belt-.6,10),.003,.0015);line(Array.from({length:10},(_,i)=>on(.95,J(belt-.6+(m-1-belt+.6)*i/9))),.003,.0015);M.use(MAT.chrome,0xb0b0aa,3);for(let k=0;k<3;k++)line([on(1.75,J(belt-1.6+k*.42)),on(1.15,J(belt-1.6+k*.42))],.006,.004);
    M.use(MAT.chrome,0xb8b8b2);for(const z of coupe?[-.36]:[-.16,-.96]){const p=on(z,J(belt-1));M.tube([[p[0],p[1],z],[p[0]+s*.030,p[1]+.004,z+.004],[p[0]+s*.032,p[1]+.004,z+.075],[p[0]+s*.026,p[1]+.003,z+.12]],[.012,.011,.010,.006],7,{world:true})}
    if(s<0){M.tube([[-.70,1.09,.62],[-.80,1.15,.66]],.008,5,{world:true});M.tube([[-.82,1.16,.665],[-.82,1.16,.690]],[.058,.050],14,{world:true,caps:true});M.tube([[-.60,1.10,.98],[-.62,1.62,.93]],.0028,4,{world:true})}
    M.use(MAT.gloss,0x0a0a0b);M.tube([[s*.20,1.235,.80],[s*.30,1.40,.665]],.006,4,{world:true});
  }
  finish(M,{fine,taxi,body,guards:taxi?0x18181a:null});
  // Seats and a wheel, so that there is somewhere to sit.
  if(taxi){M.home(0,0,0,1,0);M.use(MAT.paint,0x1a1a1c);M.box(-.40,1.655,-.36,.40,1.685,-.02,'u');M.use(MAT.lamp,0xffc64a,0,34);M.box(-.25,1.685,-.27,.25,1.83,-.11,'u');const q=signs.word('taxi');if(q&&fine){M.use(MAT.lit,0xffffff,0,30);M.sheet(-.20,1.70,.20,1.70+.40/q.ratio,-.108,q.uv);M.home(0,0,0,-1,0);M.sheet(-.20,1.70,.20,1.70+.40/q.ratio,.272,q.uv);M.home()}
    // A band of checkers under the belt.
    if(fine)for(const s of [-1,1])for(let k=0;k<30;k++)for(const r of [0,1]){if((k+r)%2)continue;const a=.42-k*.062,b=a-.062,P=z=>{const p=rib(z);return y=>{let i=0;while(i<belt&&p[i+1][1]<y)i++;const u=(y-p[i][1])/(p[i+1][1]-p[i][1]||1);return [(mix(p[i][0],p[i+1][0],u)+.004)*s,y,z]}},y0=.915+r*.034,q=[P(a)(y0),P(b)(y0),P(b)(y0+.034),P(a)(y0+.034)],k0=M.n;M.use(MAT.gloss,0x101010);for(const p of q)M.vert(p,[s,.12,0],0,0);s>0?(M.tri(k0,k0+1,k0+2),M.tri(k0,k0+2,k0+3)):(M.tri(k0,k0+2,k0+1),M.tri(k0,k0+3,k0+2))}}
  M.use(MAT.flat,0x040404);M.home(0,0,0,1,0);M.box(-.62,.24,-2.1,.62,.46,2.0,'');
  return M.build();
}
// Mudguards, wheels, lamps, bumpers: the same on everything that rolls.
function finish(M,{fine,taxi,body,guards,fz=1.50,bz=-1.52,truck=false,rearGuard=true}){
  const tint=()=>guards===null?body():M.use(MAT.paint,guards,1,0,0);
  // A mudguard is a drop of water that has stopped in the wind.
  const guard=(s,cz,front)=>{
    tint();const n=fine?22:9,k=fine?9:4,a0=front?-.30:-.45,a1=PI+(front?.55:.62),xo=front?.90:.92,xi=front?.44:.60,rows=[];
    for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,back=smooth(1.6,3.2,a),fore=smooth(1.4,-.2,a),g=front?.115+.05*sin(max(0,a))+.34*back*(1-.35*smooth(3.0,3.7,a))+.06*fore:.13+.05*sin(max(0,a))+.20*back+.02*fore,lip=.375+(front?.50:.10)*smooth(2.9,3.7,a),p=[];
      for(let j=0;j<=k;j++){const t=j/k*PI/2,x=xi+(xo-xi)*cos(t)**.55-(j===0?.012:0),r=lip+g*sin(t)**.62;p.push([x*s,max(.27-.05*j/k,.345+r*sin(a)*(front&&a>PI?.62:1)),cz+r*cos(a)])}rows.push(p)}
    const f=M.n;rows.forEach((p,i)=>p.forEach((q,j)=>{const a=rows[max(0,i-1)][j],b=rows[min(n,i+1)][j],l=p[max(0,j-1)],r=p[min(k,j+1)],u=[0,1,2].map(t=>b[t]-a[t]),v=[0,1,2].map(t=>r[t]-l[t]);let N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const o=[q[0]-s*.45,q[1]-.30,q[2]-cz],d=N[0]*o[0]+N[1]*o[1]+N[2]*o[2]<0?-1:1,L=hypot(...N)||1;M.vert(q,N.map(t=>t*d/L),q[2],q[1],sat(.35+.9*(q[1]-.2)))}));
    for(let i=1;i<=n;i++)for(let j=1;j<=k;j++){const a=f+(i-1)*(k+1)+j-1,b=a+1,c=a+k+1,d=c+1;s>0?(M.tri(a,d,b),M.tri(a,c,d)):(M.tri(a,b,d),M.tri(a,d,c))}
    // The rolled edge, and the dark behind it.
    if(fine){M.tube(rows.map(p=>p[0]),.011,5,{world:true})}M.use(MAT.flat,0x020202);const c=M.vert([s*(xi+.02),.36,cz],[s,0,0],0,0),e=M.n;for(let i=0;i<=16;i++){const a=i/16*TAU;M.vert([s*(xi+.02),.40+.34*sin(a),cz+.38*cos(a)],[s,0,0],0,0)}for(let i=0;i<16;i++)s>0?M.tri(c,e+i+1,e+i):M.tri(c,e+i,e+i+1)};
  const ring=(s,z,prof,n,sm=1)=>{const f=M.n,m=prof.length;for(let i=0;i<m;i++){const [r,x]=prof[i],a=prof[max(0,i-1)],b=prof[min(m-1,i+1)],dr=b[0]-a[0],dx=b[1]-a[1],l=hypot(dr,dx)||1;for(let j=0;j<=n;j++){const t=j/n*TAU;M.vert([s*x,.335+r*sin(t),z+r*cos(t)],[s*(-dr/l)*-1*-1,dx/l*sin(t),dx/l*cos(t)].map((v,k)=>k?v:s*(-dr/l)),r*3,t,1)}}for(let i=1;i<m;i++)for(let j=0;j<n;j++){const p=f+(i-1)*(n+1)+j,q=p+n+1;s>0?(M.tri(p,q+1,p+1),M.tri(p,q,q+1)):(M.tri(p,p+1,q+1),M.tri(p,q+1,q))}};
  for(const s of [-1,1]){
    guard(s,fz,true);if(rearGuard)guard(s,bz,false);
    for(const z of [fz,bz]){const n=fine?30:12;
      // Tyre: tread, shoulder, wall with a bead; then a painted wheel and its cap.
      M.use(MAT.gloss,0x0b0b0c);ring(s,z,fine?[[.300,.60],[.328,.62],[.335,.66],[.335,.77],[.329,.80],[.305,.822],[.265,.828],[.225,.815],[.214,.795]]:[[.33,.62],[.335,.78],[.30,.82],[.215,.80]],n);
      guards===null?body():M.use(MAT.paint,taxi?0xd89a10:0x4a1512,1,0,0);ring(s,z,fine?[[.218,.800],[.212,.806],[.205,.780],[.185,.772],[.150,.786],[.112,.792]]:[[.215,.80],[.11,.79]],n);
      M.use(MAT.chrome,0xb0b0aa);ring(s,z,fine?[[.118,.786],[.116,.800],[.095,.822],[.055,.838],[.018,.843],[.001,.843]]:[[.115,.80],[.001,.84]],n);
      if(fine){M.use(MAT.gloss,0x0b0b0c);for(let i=0;i<30;i++){const a=i/30*TAU;M.tube([[s*.665,.335+.336*sin(a),z+.336*cos(a)],[s*.765,.335+.336*sin(a+.05),z+.336*cos(a+.05)]],.0045,3,{world:true})}M.use(MAT.iron,0x9a9a96);M.tube([[s*.80,.335+.196*sin(1.1),z+.196*cos(1.1)],[s*.828,.335+.188*sin(1.1),z+.188*cos(1.1)]],.005,5,{world:true})}}
    // Running board, ribbed rubber with a chrome lip.
    M.use(MAT.gloss,0x121213);M.home(0,0,0,1,0);const x0=s>0?.60:-.92,x1=s>0?.92:-.60;M.box(x0,.285,bz+.42,x1,.325,fz-.58,'');if(fine){for(let i=0;i<7;i++)M.box(x0+.03+i*.04,.325,bz+.46,x0+.045+i*.04,.330,fz-.62,'u');M.use(MAT.chrome,0xa8a8a2);M.tube([[s*.922,.305,bz+.44],[s*.922,.305,fz-.60]],.011,6,{world:true})}
    // Lamps in pods that grow out of the guards.
    const hx=.64,hy=.80,hz=fz+.47;tint();M.tube([[s*(hx-.02),hy-.05,hz-.38],[s*hx,hy-.01,hz-.20],[s*hx,hy,hz-.04],[s*hx,hy,hz+.03]],[.05,.098,.118,.120],fine?16:8,{world:true});M.use(MAT.chrome,0xc4c4be);M.tube([[s*hx,hy,hz+.022],[s*hx,hy,hz+.042],[s*hx,hy,hz+.046]],[.126,.124,.108],fine?18:8,{world:true});
    M.use(MAT.lens,0xfff0d8,0,2);{const c=M.vert([s*hx,hy,hz+.072],[0,0,1],0,0),e=M.n,n=fine?18:8;for(const [r,z,nz] of [[.062,.064,.95],[.108,.040,.75]])for(let i=0;i<=n;i++){const a=i/n*TAU;M.vert([s*hx+r*cos(a),hy+r*sin(a),hz+z],[cos(a)*(1-nz),sin(a)*(1-nz),nz],r*cos(a),r*sin(a))}for(let i=0;i<n;i++){M.tri(c,e+i,e+i+1);const p=e+i,q=p+n+1;M.tri(p,q,q+1);M.tri(p,q+1,p+1)}}
    // Tail lamps: small, red and round, as if embarrassed.
    if(!truck){M.use(MAT.chrome,0xb0b0aa);M.tube([[s*.62,.80,bz-.52],[s*.62,.80,bz-.655]],[.030,.044],10,{world:true});M.use(MAT.lens,0xff2412,0,1);M.tube([[s*.62,.80,bz-.655],[s*.62,.80,bz-.672],[s*.62,.80,bz-.680]],[.040,.028,.004],12,{world:true})}
  }
  // The face: a grille that folds round the nose.
  if(!truck){M.home(0,0,0,1,0);M.use(MAT.flat,0x050505);M.box(-.21,.53,2.26,.21,.90,2.352,'b');M.use(MAT.chrome,0xbcbcb6);for(let i=0;i<(fine?11:5);i++){const y=.55+i*(fine?.034:.08),w=.30-.10*((i/(fine?10:4)))**2,p=[];for(let k=0;k<=8;k++){const t=k/4-1;p.push([t*w,y,2.395-.155*t*t-.004*i])}M.tube(p,fine?.0085:.014,fine?5:3,{world:true})}M.tube([[0,.53,2.412],[0,.93,2.38],[0,1.03,2.27],[0,1.12,2.05],[0,1.19,1.5],[0,1.212,.92]],[.013,.014,.014,.012,.010,.007],6,{world:true});if(fine)M.tube([[0,1.075,2.20],[0,1.115,2.16],[0,1.135,2.02],[0,1.13,1.92]],[.004,.017,.012,.002],8,{world:true})}
  const bump=(z,s,w=.86,y=.46)=>{M.use(MAT.chrome,0xbababa);const n=fine?16:8,prof=fine?[[-.055,-.012],[-.040,.012],[0,.020],[.040,.012],[.055,-.012]]:[[-.05,0],[.05,0]],f=M.n,m=prof.length;for(let i=0;i<=n;i++){const t=i/n*2-1,x=t*w,zz=z-s*.17*abs(t)**2.4;for(const [dy,dz] of prof)M.vert([x,y+dy,zz+s*dz],[t*abs(t)*.5*(s>0?1:1),dy*9,s],x,dy)}for(let i=1;i<=n;i++)for(let j=1;j<m;j++){const a=f+(i-1)*m+j-1,b=a+1,c=a+m,d=c+1;s>0?(M.tri(a,c,d),M.tri(a,d,b)):(M.tri(a,d,c),M.tri(a,b,d))}
    for(const x of [-.36,.36]){M.tube([[x,y-.10,z+s*.012],[x,y,z+s*.042],[x,y+.12,z+s*.016]],[.018,.030,.016],8,{world:true,caps:true});M.use(MAT.iron,0x2a2c2e);M.tube([[x,y-.01,z],[x,y-.03,z-s*.42]],.022,5,{world:true});M.use(MAT.chrome,0xbababa)}};
  bump(truck?2.52:2.60,1);if(!truck)bump(-2.60,-1);
  if(fine){const q=signs.word('plate'+(truck?1:taxi?3:0)),p=signs.word('plate2');for(const [s,z,u] of [[1,truck?2.55:2.635,q],[-1,truck?-2.80:-2.635,p]])if(u){M.home(0,0,0,s,0);M.use(MAT.sign,0xb0b0b0,3);M.sheet(-.155,.52,.155,.52+.31/u.ratio,s*z,u.uv);M.use(MAT.iron,0x3a3a3a);M.box(-.16,.515,s*z-.012,.16,.525+.31/u.ratio,s*z-.002,'')}M.home()}
}
// A panel van with somebody's name on it, and a stake truck with a load.
function truck(kind,fine){
  const M=new Mason(1<<14),van=kind==='van',body=()=>M.use(MAT.paint,0xb5b5b5,1,0,1);M.home(0,0,0,1,0);
  // The hood: shoulders, and a tall radiator.
  const at=curve([[2.30,.24,.27,.17,.52,.94,1.05,1.10],[2.18,.33,.35,.24,.50,1.02,1.13,1.19],[1.7,.42,.43,.30,.48,1.09,1.20,1.26],[1.02,.56,.55,.38,.46,1.13,1.25,1.31]]),n=fine?16:6,m=fine?12:6,G=[];
  for(let i=0;i<=n;i++){const z=2.30-1.28*i/n,[ws,wb,wr,y0,y1,y2,y3]=at(z),p=[];for(let j=0;j<=m;j++){const t=j/m;p.push(t<.5?[mix(ws,wb,t*2)+.02*sin(t*TAU),mix(y0,y1,t*2)]:t<.75?[mix(wb,wr,(t-.5)*4),mix(y1,y2,(t-.5)*4)]:[wr*(1-(t-.75)*4)**.6,y2+(y3-y2)*sin((t-.75)*TAU)])}G.push([z,p])}
  for(const s of [-1,1]){body();const f=M.n;G.forEach(([z,p],i)=>p.forEach((q,j)=>{const l=p[max(0,j-1)],r=p[min(m,j+1)],e=hypot(r[0]-l[0],r[1]-l[1])||1;M.vert([q[0]*s,q[1],z],[j===m?0:(r[1]-l[1])/e*s,j===m?1:-(r[0]-l[0])/e,i<2?.5:.06],z,q[1],sat(.35+.8*(q[1]-.4)))}));for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){const a=f+(i-1)*(m+1)+j-1,b=a+1,c=a+m+1,d=c+1;s>0?(M.tri(a,d,b),M.tri(a,c,d)):(M.tri(a,b,d),M.tri(a,d,c))}if(fine){M.use(MAT.flat,0x030303);for(let k=0;k<6;k++)M.tube([[s*.475,.78+.0*k,1.75-k*.10],[s*.500,.98,1.72-k*.10]],.006,4,{world:true})}}
  M.use(MAT.flat,0x050505);M.box(-.26,.56,2.20,.26,1.06,2.315,'b');M.use(MAT.chrome,0xb0b0aa);for(let i=0;i<(fine?9:5);i++){const x=-.22+.44*i/(fine?8:4);M.tube([[x,.56,2.335-.5*x*x],[x,1.05,2.325-.5*x*x]],.010,4,{world:true})}M.tube([[-.28,.55,2.28],[-.27,1.02,2.29],[-.16,1.12,2.28],[.16,1.12,2.28],[.27,1.02,2.29],[.28,.55,2.28]],.018,6,{world:true});
  // The cab, with a roof that has been rounded by hand.
  const cz0=van?-.18:-.22,Y=1.94;body();const cab=(z)=>{const k=smooth(1.02,.70,z);return [mix(.60,.86,smooth(1.05,.85,z)),mix(1.30,Y,k)]};const rows=[1.02,.92,.84,.78,.70,.62,.5,cz0+.12,cz0],ang=fine?14:7,R=[];
  for(const z of rows){const [w,h]=cab(z),e=smooth(cz0,cz0+.12,z),p=[];for(let j=0;j<=ang;j++){const t=j/ang*PI/2,c=cos(t),q=sin(t);p.push([w*c**.26*(.985+.015*e),mix(.50,h-(1-e)*.03,q**.30)])}R.push([z,p])}
  for(const s of [-1,1]){body();const f=M.n;R.forEach(([z,p],i)=>p.forEach((q,j)=>{const l=p[max(0,j-1)],r=p[min(ang,j+1)],e=hypot(r[0]-l[0],r[1]-l[1])||1,h0=R[max(0,i-1)][1][j][1],h1=R[min(R.length-1,i+1)][1][j][1],dz=R[max(0,i-1)][0]-R[min(R.length-1,i+1)][0];M.vert([q[0]*s,q[1],z],[(r[1]-l[1])/e*s,-(r[0]-l[0])/e,(h1-h0)/dz],z,q[1],sat(.35+.8*(q[1]-.4)))}));for(let i=1;i<R.length;i++)for(let j=1;j<=ang;j++){const a=f+(i-1)*(ang+1)+j-1,b=a+1,c=a+ang+1,d=c+1;s>0?(M.tri(a,d,b),M.tri(a,c,d)):(M.tri(a,b,d),M.tri(a,d,c))}
    // Door glass, two halves of a windscreen.
    const pane=(p,nn,g,uv)=>{M.use(MAT.window,0x3a3026,3,g*40+(s>0?10:0),0);const k=M.n;p.forEach((q,i)=>M.vert(q,nn,uv[i][0],uv[i][1],1));M.tri(k,k+1,k+2);M.tri(k,k+2,k+3);if(!fine)return;M.use(MAT.gloss,0x0c0c0d);M.tube([...p,p[0]],.011,5,{world:true})};
    const z=[.60,.02],X=s*.868,q=[[X,1.30,z[0]],[X,1.30,z[1]],[X-s*.02,1.72,z[1]],[X-s*.02,1.72,z[0]-.02]];pane(s>0?q:[q[1],q[0],q[3],q[2]],[s,.05,0],1,(s>0?q:[q[1],q[0],q[3],q[2]]).map(v=>[-v[2]*s,v[1]-.20]));
    const w=[[s*.04,1.36,.985],[s*.60,1.36,.955],[s*.58,1.72,.815],[s*.04,1.74,.845]],o=s>0?w:[w[1],w[0],w[3],w[2]];pane(o,[0,.36,.93],2,o.map(v=>[v[0],v[1]-.18]));
    if(fine){M.use(MAT.flat,0x030303);M.tube([[s*.873,.56,.68],[s*.873,1.24,.68]],.004,4,{world:true});M.tube([[s*.873,.56,-.06],[s*.866,1.78,-.06]],.004,4,{world:true});M.use(MAT.chrome,0xb0b0aa);M.tube([[s*.87,1.16,.10],[s*.905,1.16,.10],[s*.905,1.16,.0]],.010,6,{world:true})}}
  M.use(MAT.flat,0x040404);M.box(-.62,.30,-2.6,.62,.52,2.0,'');
  if(van){
    // Sheet steel on ash ribs, rounded over the top.
    const W=.96,z0=-.22,z1=-2.72,h=2.22,y=.58,n=fine?8:3,p=[];p.push([W,y],[W,h-.26]);for(let i=1;i<=n;i++){const a=i/n*PI/2;p.push([W-.26+.26*cos(a),h-.26+.26*sin(a)])}p.push([0,h+.03]);
    for(const s of [-1,1]){body();const f=M.n;for(const z of [z0,z1])p.forEach((q,j)=>{const l=p[max(0,j-1)],r=p[min(p.length-1,j+1)],e=hypot(r[0]-l[0],r[1]-l[1])||1;M.vert([q[0]*s,q[1],z],j<2?[s,0,0]:j===p.length-1?[0,1,0]:[(r[1]-l[1])/e*s,-(r[0]-l[0])/e,0],z,q[1],sat(.4+.6*(q[1]-.4)))});const k=p.length;for(let j=1;j<k;j++){const a=f+j-1,b=a+1,c=a+k,d=c+1;s>0?(M.tri(a,d,b),M.tri(a,c,d)):(M.tri(a,b,d),M.tri(a,d,c))}
      for(const [z,t] of [[z0,1],[z1,-1]]){const c=M.vert([0,1.2,z],[0,0,t],0,1.2),e=M.n;p.forEach(q=>M.vert([q[0]*s,q[1],z],[0,0,t],q[0],q[1]));for(let j=0;j<k-1;j++)(s*t>0)?M.tri(c,e+j,e+j+1):M.tri(c,e+j+1,e+j);const g=M.vert([0,y,z],[0,0,t],0,y);(s*t>0)?M.tri(c,g,e):M.tri(c,e,g)}
      if(!fine)continue;M.use(MAT.flat,0x030303);for(const z of [-.90,-1.60,-2.30])M.tube([[s*(W+.001),y,z],[s*(W+.001),h-.24,z]],.0045,4,{world:true});M.use(MAT.chrome,0x9a9a94);M.tube([[s*(W+.004),1.10,z0-.03],[s*(W+.004),1.10,z1+.03]],.011,5,{world:true})}
    // Doors at the back, and the name.
    M.home(0,0,0,-1,0);if(fine){M.use(MAT.flat,0x030303);M.tube([[0,.62,2.724],[0,2.10,2.724]],.006,4);M.tube([[-.82,.62,2.724],[-.82,2.02,2.724],[.82,2.02,2.724],[.82,.62,2.724]],.005,4);M.use(MAT.chrome,0xa8a8a2);M.tube([[.05,1.20,2.73],[.05,1.20,2.77],[.05,1.05,2.77]],.011,6);for(const x of [-.82,.82])for(const yy of [.85,1.75])M.tube([[x,yy-.05,2.735],[x,yy+.05,2.735]],.014,6)}
    for(const s of [-1,1]){M.use(MAT.window,0x3a3026,3,120,0);const k=M.n;for(const [u,v] of [[s*.42-.24,1.50],[s*.42+.24,1.50],[s*.42+.24,1.82],[s*.42-.24,1.82]])M.vert(M.at(u,v,2.724),M.dir(0,0,1),u,v-.3,1);M.tri(k,k+1,k+2);M.tri(k,k+2,k+3)}M.home();
    const name=signs.word('van0');if(name)for(const s of [-1,1]){M.home(s*.004,0,s>0?-.35:-2.60,0,-s);M.use(MAT.sign,0xc4c4c4,3,0,0);M.sheet(.06,1.22,2.19,1.22+2.13/name.ratio,.968,name.uv)}M.home();
  }else{
    // Boards, stakes, a chain, and ash cans and crates from the last delivery of the year.
    M.use(MAT.wood,0x6a5a44,4);M.box(-1.0,.80,-2.78,1.0,.88,-.30,'');M.use(MAT.wood,0x7a3a22,5);for(let k=0;k<3;k++){const y=1.0+k*.24;for(const s of [-1,1])M.box(s>0?.965:-.995,y,-2.74,s>0?.995:-.965,y+.13,-.34,'');M.box(-.97,y,-.37,.97,y+.13,-.34,'');if(k<1)M.box(-.97,y,-2.76,.97,y+.13,-2.73,'')}M.use(MAT.iron,0x2c2e30);for(const s of [-1,1])for(let i=0;i<5;i++)M.box(s>0?.94:-.975,.86,-.44-i*.56,s>0?.975:-.94,1.64,-.38-i*.56,'');
    const crate=(x,y,z,w,h,d,c)=>{M.use(MAT.wood,c,6);if(!fine){M.box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,'');return}for(let k=0;k<3;k++)for(const [a,b,e,f] of [[x-w/2,z+d/2-.015,x+w/2,z+d/2],[x-w/2,z-d/2,x+w/2,z-d/2+.015],[x-w/2,z-d/2,x-w/2+.015,z+d/2],[x+w/2-.015,z-d/2,x+w/2,z+d/2]])M.box(a,y+k*h/3+.01,b,e,y+(k+1)*h/3-.012,f,'');M.use(MAT.cloth,0x3a3a30,2);M.box(x-w/2+.02,y,z-d/2+.02,x+w/2-.02,y+h*.8,z+d/2-.02,'')};
    crate(-.55,.88,-.75,.70,.46,.60,0x9a7a50);crate(.40,.88,-.72,.80,.40,.56,0x8a6a44);crate(-.45,1.34,-.76,.56,.36,.50,0x7a5c3a);crate(.45,.88,-2.35,.72,.44,.6,0x9a7a50);M.use(MAT.iron,0x8a8d90,7);for(const [x,z] of [[-.55,-1.45],[.0,-1.40],[.56,-1.50],[-.50,-2.10]])M.turn(x,.88,z,[[0,.22],[.28,.235],[.60,.25],[.63,.265],[.66,.24],[.70,.05],[.71,.001]],fine?16:8);
    const name=signs.word('van3');if(name)for(const s of [-1,1]){M.home(0,0,s>0?.58:.04,0,-s);M.use(MAT.sign,0xc0c0c0,3);M.sheet(0,.86,.54,.86+.54/name.ratio,.880,name.uv)}M.home();
  }
  finish(M,{fine,taxi:false,body,guards:null,fz:1.55,bz:-1.75,truck:true,rearGuard:true});for(const s of [-1,1]){M.use(MAT.lens,0xff2412,0,1);M.tube([[s*.70,.72,-2.80],[s*.70,.72,-2.83]],[.045,.02],10,{world:true,caps:true})}
  return M.build();
}
export const kinds=['sedan','coupe','van','stake','taxi'];
