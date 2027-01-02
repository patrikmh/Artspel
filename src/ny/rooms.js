import * as T from 'three';
import {Mason,dice,built} from './mason.js';
import {makeBake} from './bake.js';
import {makeNear} from './near.js';
import {MAT,Lamps,makeStuff,makeSkins} from './stuff.js';
import {signs} from './signs.js';
import {makePaint,makeShade} from './paint.js';
import {upright,grand,doubleBass,drums,sticks,tenorSax,chair,stool,barrel,round,tumbler,bottle,candle,pendant,microphone,fence} from './gear.js';
import {write,measure,COLOURS} from './neon.js';
// Three cellars under three years. One goes down the stairs and is somewhere
// else: the room, the light and the music belong to whoever is playing there.
const {sin,cos,PI,min,max,abs,hypot,floor,atan2}=Math,TAU=2*PI;
const wallOf=(M,a,b)=>{const l=hypot(b[0]-a[0],b[1]-a[1]);M.home(a[0],0,a[1],(b[0]-a[0])/l,(b[1]-a[1])/l);return l};
function base(kit,box,cell=1.25){
  const pocket=Mason.pocket=!!(kit.phone||kit.lite),lamps=new Lamps(box,cell,256),bake=pocket?makeBake(lamps,{cell:.4,tall:10,top:3.3,soft:.2}):null,stuff=makeStuff(kit.surfaces,lamps,{signs:kit.signs,show:kit.show,lite:kit.lite,dry:true,bake}),near=pocket?makeNear(lamps,stuff.u):null,scene=new T.Scene();stuff.u.uFog.value=.012;
  const box_=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),six=new T.CubeCamera(.08,40,box_);six.layers.mask=2;
  const probe=(renderer,x,y,z)=>{if(kit.lite)return;const u=stuff.u,on=u.uMirrorOn.value,e=u.uEye.value.clone();u.uEnvOn.value=0;u.uEnv.value=null;u.uMirrorOn.value=0;six.position.set(x,y,z);six.updateMatrixWorld(true);if(six.coordinateSystem!==renderer.coordinateSystem){six.coordinateSystem=renderer.coordinateSystem;six.updateCoordinateSystem()}u.uEye.value.copy(six.position);const old=renderer.autoClear;renderer.autoClear=true;for(let i=0;i<6;i++){box_.texture.generateMipmaps=i===5;six.children[i].layers.mask=2;renderer.setRenderTarget(box_,i);renderer.render(scene,six.children[i])}renderer.setRenderTarget(null);renderer.autoClear=old;u.uEye.value.copy(e);u.uMirrorOn.value=on;u.uEnv.value=box_.texture;u.uEnvOn.value=1};
  return {near,probe,kindle:r=>bake?bake.bake(r):Promise.resolve(),drop:()=>{box_.dispose();bake?.dispose()},lamps,stuff,scene,skins:makeSkins(stuff,{lite:kit.lite}),paint:makePaint(stuff,{lite:kit.lite}),shade:makeShade(),put(M,mask=3,mat=stuff.city){const g=M.build?M.build():M,o=mat===stuff.city?built(g,stuff,mask):new T.Mesh(g,mat);o.layers.mask=mask;o.matrixAutoUpdate=false;for(const q of o.children)q.matrixAutoUpdate=false;scene.add(o);return o},set(o,x,y,z,yaw=0){o.position.set(x,y,z);o.rotation.y=yaw;scene.add(o);o.updateMatrixWorld(true);return o}};
}
const ceiling=(M,ring,y,tint,mat=MAT.plaster)=>{M.use(mat,tint,3);M.plate(ring,y,{flip:true,ao:.8})};
// Cloth that hangs in folds from a rail.
function curtain(M,a,b,y0,y1,colour,{fold=.055,per=.17,seed=1}={}){const l=wallOf(M,a,b),n=Math.ceil(l/per*8);M.use(MAT.cloth,colour,seed);const f=M.n;for(let i=0;i<=n;i++){const u=l*i/n,t=u/per*TAU,k=1+.35*sin(u*2.3+seed),w=.09+fold*k*sin(t),d=fold*k*cos(t)*TAU/per,L=hypot(1,d);for(const [y,s] of [[y0,1.15],[(y0+y1)*.5,1],[y1,.75]])M.vert(M.at(u,y,.09+(w-.09)*s),M.dir(-d/L,0,1/L),u*1.8,y,.45+.55*(.5+.5*sin(t)))}for(let i=0;i<n;i++)for(let j=0;j<2;j++){const p=f+i*3+j,q=p+3;M.I.push(p,q,q+1,p,q+1,p+1)}}
function frame(M,u,y,key,W,{tint=0xd0d0d0,wood=0x1c120c}={}){const s=signs.word(key);if(!s)return;const H=W/s.ratio;M.use(MAT.lacquer,wood,3,60);M.box(u-W/2-.03,y-.03,0,u+W/2+.03,y+H+.03,.018,'b');M.use(MAT.sign,tint);M.sheet(u-W/2,y,u+W/2,y+H,.022,s.uv)}
const mast=(M,x,z,y,r=.05)=>{M.home(x,0,z);M.use(MAT.iron,0x2a2624,4);M.tube([[x,0,z],[x,y,z]],r,10,{world:true})};
// ——— The Vanguard, 1943 ———
export function vanguard(kit){
  const R=base(kit,{x0:-7,x1:7,z0:-8,z1:8.5}),{lamps}=R,M=new Mason(1<<16),H=2.72,A=[-2.35,-6.6],B=[2.35,-6.6],C=[5.4,6.8],D=[-5.4,6.8],ring=[A,B,C,D];
  M.use(MAT.wood,0x7a5c44,2);M.home();M.plate(ring,0);ceiling(M,ring,H,0x2e2422);
  for(const [a,b] of [[A,B],[B,C],[C,D],[D,A]]){const l=wallOf(M,a,b);M.use(MAT.plaster,0x74292a,5);M.wall(0,1.02,l,H,0,.8,.5);M.use(MAT.wood,0x3c1a14,4);M.wall(0,.10,l,1.0,.02,.6,.9);M.use(MAT.lacquer,0x2a100c,2,120);M.moulding(0,l,[[.98,.0],[.99,.04],[1.02,.045],[1.04,.02],[1.04,0]],{ends:false});M.box(0,0,0,l,.11,.035,'b')}
  curtain(M,[-2.3,-6.42],[2.3,-6.42],.24,2.66,0x5a1012,{seed:4});M.home();
  // The stage: a hand and a half high, and worn round.
  M.use(MAT.wood,0x5a4234,7);const st=[[-2.5,-6.5],[2.5,-6.5],[3.0,-3.55],[-3.0,-3.55]];M.plate(st,.24);M.use(MAT.wood,0x241410,3);{const l=wallOf(M,[-3.0,-3.55],[3.0,-3.55]);M.wall(0,0,l,.24,0,.5,1)}
  // Benches along both walls, in oxblood.
  for(const [a,b] of [[[-3.45,-2.4],[-5.05,4.9]],[[3.45,-2.4],[5.05,4.9]]]){const s=a[0]<0?1:-1,p=s>0?[b,a]:[a,b],l=wallOf(M,p[0],p[1]);M.use(MAT.wood,0x22120e,2);M.box(.0,0,0,l,.36,.50,'b');M.use(MAT.gloss,0x4a1012,3);for(let i=0;i<floor(l/.62);i++){const u=.02+i*.62;M.moulding(u,u+.60,[[.36,.50],[.40,.535],[.45,.53],[.475,.47],[.47,.12],[.46,.06]],{});M.moulding(u,u+.60,[[.46,.10],[.55,.13],[.78,.11],[.88,.07],[.90,.0]],{})}}
  M.home();
  // Barrels for tables. It is all they could afford, and now it is famous.
  const r=dice(77),tables=[[-2.35,.65],[2.35,.65],[-3.4,2.5],[-1.1,3.1],[1.2,3.0],[3.45,2.4],[-2.2,4.9],[.2,5.1],[2.6,4.8]];
  tables.forEach(([x,z],i)=>{barrel(M,x,z);candle(M,x+.05,.757,z-.02);tumbler(M,x-.18,.757,z+.12,i);if(i%2)tumbler(M,x+.17,.757,z+.10,i+1);if(i%3===0)bottle(M,x+.10,.757,z-.18,0x2c3a1c);lamps.add(x+.05,.92,z-.02,0xffa050,1.5,2.4);const n=i<2?1:2+floor(r()*2);for(let k=0;k<n;k++){const a=(i<2?(x<0?PI*.75:PI*.25):PI*.15+k*PI*.62+r()*.4);chair(M,x+.66*cos(a),z+.66*sin(a),atan2(-cos(a),-sin(a))+r()*.3)}});
  // Pictures that others have left, a mast of iron, pipes, a bill.
  {let l=wallOf(M,B,C);frame(M,l*.30,1.35,'poster1',.62);frame(M,l*.46,1.42,'poster2',.5);frame(M,l*.62,1.35,'poster3',.62);l=wallOf(M,D,A);frame(M,l*.36,1.38,'poster2',.62);frame(M,l*.52,1.42,'poster3',.5);frame(M,l*.70,1.35,'poster1',.6)}M.home();
  mast(M,-1.35,1.75,H,.055);mast(M,1.9,3.95,H,.055);M.use(MAT.iron,0x3a2c28,3);M.tube([[-2.2,2.58,-6.3],[-4.9,2.58,6.6]],.045,8,{world:true});M.tube([[2.0,2.62,-6.3],[4.6,2.62,6.6]],.03,8,{world:true});for(let z=-5;z<6.5;z+=2.3){M.use(MAT.wood,0x2a1c18,z*3&31);M.box(-4.9,H-.16,z-.09,4.9,H,z+.09,'t')}
  // The way out: steps, and the cold light of the street on the last of them.
  M.home(-1.0,0,6.78,-1,0);M.use(MAT.flat,0x0a0808);M.home(1.55,0,6.76,-1,0);M.wall(0,0,1.5,2.3,.012);M.use(MAT.wood,0x4a342a,5);for(let i=0;i<7;i++)M.box(0,i*.19,-.05,1.5,.19+i*.19,.02-.0+(.0),'b');M.use(MAT.lacquer,0x3a1410,2,120);M.box(-.1,0,0,0,2.4,.06,'b');M.box(1.5,0,0,1.6,2.4,.06,'b');M.box(-.1,2.3,0,1.6,2.42,.06,'b');M.home();lamps.add(.8,1.9,6.2,0x9ab0e0,4,3.5);
  pendant(M,-2.4,2.02,1.2,{power:120});pendant(M,2.4,2.02,1.2,{power:120});pendant(M,0,2.02,4.0,{power:120});for(const [x,z] of [[-2.4,1.2],[2.4,1.2],[0,4.0]])lamps.add(x,1.96,z,0xffb070,7,4.2,{kind:1});
  // Light on the stage, from tins with a gel in front.
  for(const [x,c] of [[-1.5,0xffb070],[0,0xffd0a0],[1.5,0xff8a5a]]){M.use(MAT.iron,0x17171a);M.tube([[x,H-.02,-2.9],[x,H-.10,-2.95],[x,H-.26,-3.12]],[.02,.07,.085],10,{world:true,caps:true});M.use(MAT.lamp,c,0,200);M.tube([[x,H-.262,-3.122],[x,H-.27,-3.13]],[.075,.07],12,{world:true,caps:true})}
  lamps.add(-1.3,2.40,-3.5,0xffb678,17,6);lamps.add(1.3,2.40,-3.5,0xff9a64,15,6);lamps.add(0,2.35,-5.7,0xff4030,7,3.6);
  // The one lamp that hangs over the picture.
  pendant(M,0,2.10,-1.75,{colour:0x1c2a22,glow:0xffe4bc,power:210,r:.24});lamps.add(0,2.06,-1.30,0xffe6c4,5.5,4.6);
  R.put(M);
  const piano=upright(R.stuff,{colour:0x3c2214});R.set(piano.group,-1.55,.24,-5.15,.62);{const S=new Mason(512);stool(S,0,0,.47);const o=R.set(built(S.build(),R.stuff),...[-1.55+.68*sin(.62)],.24,-5.15+.68*cos(.62));o.layers.mask=3}
  const bass=doubleBass(R.stuff);R.set(bass.group,.30,.24,-5.05,-.05);bass.group.rotation.x=-.07;bass.group.rotation.z=-.085;const kitDrums=drums(R.stuff,{pearl:0x8a1a16});R.set(kitDrums.group,1.62,.24,-5.35,-.38);const pair=sticks(R.stuff);R.scene.add(...pair);
  Object.assign(R,{piano,bass,drums:kitDrums,sticks:pair,H,ring,
    stand:{ada:[-1.55+.38*sin(.62),.24,-5.15+.38*cos(.62),.62+PI],leroy:[.17,.24,-5.36,-.05],pinky:[1.62,.24,-5.37,-.38],hero:[-1.52,0,-1.35,PI-.95],piet:[1.52,0,-1.35,PI+.95]},
    easel:{x:0,y:.98,z:-1.75,tilt:-.62,W:2.30,H:1.12},sides:{piet:.42,hero:-.42,ada:1.42},talk:{piet:-PI/2+.15,hero:PI/2-.15},light:{ada:1.75,piet:1.05,hero:1},guests:[[-2.35-.52,.65+.4,.5],[2.35+.5,.65+.42,-.5],[-3.75,2.3,1.2],[1.2,3.62,PI],[-1.1,3.72,PI]],mid:[0,1.5,-2.2],sky:[.020,.012,.010],glow:[.050,.022,.016],haze:[.040,.020,.016],year:1943});
  return R;
}
// ——— Smalls, 1994 ———
export function smalls(kit){
  const R=base(kit,{x0:-4,x1:4,z0:-7.5,z1:7.5}),{lamps}=R,M=new Mason(1<<16),H=2.42,A=[-2.75,-6.2],B=[2.75,-6.2],C=[2.75,6.4],D=[-2.75,6.4],ring=[A,B,C,D];
  M.use(MAT.walk,0x7c7068,5);M.home();M.plate(ring,0);ceiling(M,ring,H,0x4a4038);
  for(const [a,b,k] of [[A,B,0],[B,C,1],[C,D,2],[D,A,3]]){const l=wallOf(M,a,b);M.use(k===1?MAT.white:MAT.brick,k===1?0x9a8e84:0xa08a80,k+3);M.wall(0,0,l,H,0,.75,.85);M.use(MAT.wood,0x2c1e16,3);M.box(0,0,0,l,.09,.02,'b')}
  M.home();for(let z=-5.2;z<6.2;z+=1.9){M.use(MAT.wood,0x3a2a20,z*5&31);M.box(-2.75,H-.20,z-.08,2.75,H,z+.08,'t')}M.use(MAT.iron,0x4a4038,3);M.tube([[-2.45,2.12,-6.1],[-2.45,2.12,6.2]],.06,10,{world:true});M.tube([[2.3,2.18,-6.1],[2.3,2.18,6.2]],.035,8,{world:true});M.tube([[2.3,2.18,1.0],[2.3,0,1.0]],.035,8,{world:true});
  // A carpet somebody's aunt no longer wanted.
  const rug=(x0,z0,x1,z1)=>{const y=.006;M.use(MAT.cloth,0x6e1c18,2);M.plate([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],y);const band=(d,w,c)=>{M.use(MAT.cloth,c,3);const a=[x0+d,z0+d,x1-d,z1-d];for(const q of [[a[0],a[1],a[2],a[1]+w],[a[0],a[3]-w,a[2],a[3]],[a[0],a[1]+w,a[0]+w,a[3]-w],[a[2]-w,a[1]+w,a[2],a[3]-w]])M.plate([[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]],y+.0015)};band(.05,.05,0xb09a6a);band(.14,.10,0x24345a);band(.27,.03,0xb09a6a);const r=dice(9);for(let i=0;i<34;i++){const x=x0+.42+r()*(x1-x0-.84),z=z0+.42+r()*(z1-z0-.84),s=.03+.05*r();M.use(MAT.cloth,[0x24345a,0xb09a6a,0x2c4a3a,0x9a4a2a][i%4],i);M.plate([[x-s,z],[x,z-s],[x+s,z],[x,z+s]],y+.003)}};rug(-1.75,-5.6,2.2,-2.4);
  // The mirror behind the band, older than the house, and a clock without hands.
  M.home(-.9,0,-6.18);M.use(MAT.lacquer,0x6a4a1c,4,120);M.box(-.08,.85,0,2.5,2.12,.05,'b');M.use(MAT.glass,0x3a2c18);M.use(MAT.chrome,0x9a9a98);M.box(.02,.95,.05,2.40,2.02,.054,'b');M.home();
  // Seats: a sofa, chairs that never met before tonight.
  {const sofa=(x,z,yaw,c)=>{M.home(x,0,z,cos(yaw),-sin(yaw));M.use(MAT.cloth,c,6);M.box(-.95,.16,-.42,.95,.42,.38,'');M.moulding(-.93,-.01,[[.42,.40],[.50,.41],[.545,.34],[.55,-.20],[.52,-.26]],{});M.moulding(.01,.93,[[.42,.40],[.50,.41],[.545,.34],[.55,-.20],[.52,-.26]],{});M.moulding(-.95,.95,[[.50,-.22],[.62,-.16],[.82,-.20],[.90,-.30],[.88,-.42]],{});for(const s of [-1,1])M.box(s*.95-.10,.16,-.42,s*.95+.10,.66,.38,'')};sofa(-2.22,1.0,PI/2,0x4a5a3a)}
  const r=dice(31);for(const [x,z,y] of [[.35,.3,PI],[1.15,.1,PI-.2],[1.95,.4,PI-.35],[-.55,.9,PI+.2],[.4,1.5,PI],[1.3,1.4,PI-.15],[2.1,1.7,PI-.3],[-.5,2.3,PI+.1],[.5,2.7,PI],[1.5,2.8,PI-.2],[-1.6,3.4,PI+.4],[.1,4.0,PI],[1.2,4.1,PI]])chair(M,x+(r()-.5)*.1,z+(r()-.5)*.1,y+(r()-.5)*.25,{colour:[0x3a2214,0x5a3a20,0x1c1a18,0x6a2c1c,0x2a3a34][floor(r()*5)]});
  round(M,-1.45,1.25,.26,{y:.46});tumbler(M,-1.5,.487,1.2,1);tumbler(M,-1.36,.487,1.32,2);bottle(M,-1.42,.487,1.10,0x6a4a18);round(M,.75,.95,.28);candle(M,.75,.747,.95);lamps.add(.75,.92,.95,0xffa860,1.0,2);
  // The bar is a door on two trestles. One brings one's own.
  M.home(2.32,0,3.9);M.use(MAT.wood,0x5a3c26,8);M.box(-.38,.86,-1.2,.38,.92,1.2,'');for(const w of [-1,1])for(const u of [-.3,.3])M.box(u-.03,0,w-.03,u+.03,.86,w+.03,'');for(let i=0;i<13;i++)bottle(M,2.12+r()*.42,.92,2.8+i*.17,[0x2a4a2a,0x6a3a14,0x8a9a98,0x24384a,0x7a1c1c][floor(r()*5)],.8+.35*r());
  // Notes from everybody who ever played here.
  {let l=wallOf(M,B,C);for(let i=0;i<9;i++)frame(M,l*(.10+i*.095),1.22+.28*(i%2),['poster1','poster2','poster3','paper'][i%4],.34,{wood:0x141416});l=wallOf(M,D,A);for(let i=0;i<6;i++)frame(M,l*(.16+i*.10),1.42+.20*(i%2),['poster3','paper','poster1'][i%3],.32,{wood:0x141416});M.home(-2.73,1.72,-1.5,0,-1);write(M,'Smalls',.0,0,.03,.30,0x86a8ff,{script:true,power:80,stand:false,r:.009});lamps.add(-2.4,1.85,-2.1,0x7a9cff,2.6,2.6)}M.home();
  // Bulbs on a wire, up and down the room.
  const cols=[0xffc080,0xffc080,0xff5a30,0xffc080,0xffd040,0xffc080,0x5a86ff];for(const [x0,x1,k] of [[-2.0,1.7,0],[1.7,-2.0,3]]){const p=[],n=34;for(let i=0;i<=n;i++){const u=i/n;p.push([x0+(x1-x0)*(.5-.5*cos(u*PI*3)),H-.24-.14*sin(((u*5)%1)*PI),-5.8+11.6*u])}M.use(MAT.iron,0x121212);M.tube(p,.004,4,{world:true});for(let i=1;i<n;i++){const q=p[i];M.use(MAT.lamp,cols[(i+k)%7],0,70);M.turn(q[0],q[1]-.075,q[2],[[0,.001],[.012,.018],[.035,.025],[.06,.016],[.072,.009]],8);if(i%4===2)lamps.add(q[0],q[1]-.12,q[2],i%8===2?0xffb070:0xffc890,2.6,3.6,{see:false})}}
  pendant(M,.35,1.92,-3.55,{colour:0x1a1a1c,glow:0xffd8a8,power:190});lamps.add(.35,1.86,-3.5,0xffd2a0,9,4.6);pendant(M,-1.5,1.86,-3.5,{colour:0x7a5a1a,glow:0xffd8a8,power:170,r:.14});lamps.add(-1.55,1.80,-3.45,0xffcc98,4.5,3.2);lamps.add(1.6,2.1,-5.2,0xff9058,8,3.6);lamps.add(-1.0,2.1,5.6,0xffc48a,5,4);
  R.put(M);
  const piano=upright(R.stuff,{colour:0x2a1a12});R.set(piano.group,-2.36,0,-3.75,PI/2);{const S=new Mason(512);stool(S,0,0,.49,0x1a1a1a);const o=R.set(built(S.build(),R.stuff),-2.36+.70,0,-3.75);o.layers.mask=3}
  const bass=doubleBass(R.stuff,{colour:0x7a3c18});R.set(bass.group,-.55,0,-5.05,.10);bass.group.rotation.x=-.07;bass.group.rotation.z=-.085;const kitDrums=drums(R.stuff,{pearl:0x1c1c20});R.set(kitDrums.group,1.62,0,-5.35,-.45);const pair=sticks(R.stuff);R.scene.add(...pair);const sax=tenorSax(R.stuff);
  Object.assign(R,{piano,bass,drums:kitDrums,sticks:pair,sax,H,ring,
    stand:{hero:[-2.36+.39,0,-3.75,-PI/2],june:[.12,0,-3.75,.10],grandson:[-.66,0,-5.36,.10],marcus:[1.62,0,-5.37,-.45],piet:[-1.72,0,-.55,2.7]},cat:[-2.42,1.285,-4.25],
    light:{june:.95,piet:.84,hero:.95},sides:{piet:.5,june:.35,hero:.9},guests:[[.35,.3,PI],[1.95,.4,PI-.35],[-.55,.9,PI+.2],[1.3,1.4,PI-.15],[.4,1.5,PI]],mid:[.2,1.4,-2.6],sky:[.022,.017,.013],glow:[.052,.034,.022],haze:[.036,.026,.018],year:1994});
  return R;
}
// ——— The Blue Note, 1981 ———
export function bluenote(kit){
  const R=base(kit,{x0:-9,x1:9,z0:-7,z1:7.5}),{lamps}=R,M=new Mason(1<<16),H=3.35,A=[-7.6,-5.4],B=[7.6,-5.4],C=[7.6,6.2],D=[-7.6,6.2],ring=[A,B,C,D],N=9,S=.46,half=N*S/2,fz=.55;
  // The floor: round the square a carpet, and the square itself polished.
  M.home();M.use(MAT.cloth,0x1c2440,4);const hole=[[-half-.12,fz-half-.12],[half+.12,fz-half-.12],[half+.12,fz+half+.12],[-half-.12,fz+half+.12]];
  for(const q of [[-7.6,-5.4,7.6,hole[0][1]],[-7.6,hole[2][1],7.6,6.2],[-7.6,hole[0][1],hole[0][0],hole[2][1]],[hole[1][0],hole[0][1],7.6,hole[2][1]]])M.plate([[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]],0);
  M.use(MAT.chrome,0xa89058);for(const q of [[hole[0][0],hole[0][1],hole[1][0],fz-half],[hole[0][0],fz+half,hole[1][0],hole[2][1]],[hole[0][0],fz-half,-half,fz+half],[half,fz-half,hole[1][0],fz+half]])M.plate([[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]],.004);
  ceiling(M,ring,H,0x1c1e2a);
  // Dark wood, and mirrors as tall as a man between it.
  for(const [a,b] of [[A,B],[B,C],[C,D],[D,A]]){const l=wallOf(M,a,b),n=floor(l/1.9),W=l/n;M.use(MAT.plaster,0x20263c,4);M.wall(0,2.62,l,H,0,.7,.6);for(let i=0;i<n;i++){const u=i*W;M.use(MAT.lacquer,0x2a1710,i+3,170);M.box(u,0,0,u+.22,2.62,.05,'b');M.box(u+.22,0,0,u+W,.42,.04,'b');M.use(MAT.chrome,0x5a6684);M.wall(u+.22,.42,u+W,2.62,.012,.9);M.use(MAT.chrome,0x9a8450);M.box(u+.22,.42,.012,u+.235,2.62,.03,'b');M.box(u+W-.015,.42,.012,u+W,2.62,.03,'b')}M.use(MAT.lacquer,0x2a1710,2,170);M.moulding(0,l,[[2.58,.0],[2.60,.09],[2.66,.10],[2.70,.05],[2.72,0]],{ends:false})}
  M.home();
  // The stage.
  M.use(MAT.lacquer,0x14100e,3,90);M.plate([[-4.4,-5.35],[4.4,-5.35],[4.4,-2.35],[-4.4,-2.35]],.32);{const l=wallOf(M,[-4.4,-2.35],[4.4,-2.35]);M.use(MAT.lacquer,0x1a1210,5,150);M.wall(0,0,l,.32,0,.6,1);M.use(MAT.neon,COLOURS.blue,5,60);M.tube([[0,.29,.02],[l,.29,.02]],.012,6)}for(const s of [-1,1]){const l=wallOf(M,...(s>0?[[4.4,-2.35],[4.4,-5.35]]:[[-4.4,-5.35],[-4.4,-2.35]]));M.use(MAT.lacquer,0x1a1210,5,150);M.wall(0,0,l,.32,0,.6,1)}
  curtain(M,[-4.3,-5.28],[4.3,-5.28],.32,3.2,0x16204a,{seed:7,per:.21,fold:.07});M.home(0,0,-5.08);{const t='BLUE NOTE',s=.52,w=measure(t,s);write(M,t,-w/2,2.18,.04,s,COLOURS.blue,{power:120,stand:false,seed:5})}M.home();
  // Tables with a small lamp each, close enough to hear one's neighbour breathe.
  const r=dice(81),tabs=[[-3.3,-.9],[3.3,-.9],[-3.5,1.0],[3.5,1.0],[-3.3,2.9],[3.3,2.9],[-5.3,.1],[5.3,.1],[-5.3,2.2],[5.3,2.2],[-1.6,4.2],[1.6,4.2],[0,5.2],[-3.9,4.7],[3.9,4.7]];
  tabs.forEach(([x,z],i)=>{round(M,x,z,.32,{cloth:0x20284c});M.use(MAT.chrome,0xb09050);M.turn(x,.722,z,[[0,.05],[.01,.05],[.02,.012],[.14,.010]],12);M.use(MAT.lamp,0xffb070,0,60);M.turn(x,.85,z,[[0,.085],[.10,.055],[.105,.001]],14);lamps.add(x,1.02,z,0xffb274,1.7,2.4);tumbler(M,x-.17,.726,z+.12,i+2);tumbler(M,x+.18,.726,z+.05,i);if(i%2)bottle(M,x+.05,.726,z-.19,0x1c3024);const n=2+(i%3===0?1:0);for(let k=0;k<n;k++){const a=PI*.1+k*PI*.8+r()*.5;chair(M,x+.62*cos(a),z+.62*sin(a),atan2(-cos(a),-sin(a)),{colour:0x1c1210})}});
  microphone(M,.35,-2.75,{h:1.5});
  // Blue from above, a little rose from the side.
  for(const [x,c] of [[-3.1,0x5a7cff],[-1.1,0x9ab4ff],[1.1,0x6a8cff],[3.1,0xff9ab0]]){M.use(MAT.iron,0x131316);M.tube([[x,H-.02,-1.9],[x,H-.14,-1.95],[x,H-.34,-2.18]],[.02,.08,.10],10,{world:true,caps:true});M.use(MAT.lamp,c,0,190);M.tube([[x,H-.342,-2.182],[x,H-.35,-2.19]],[.09,.085],12,{world:true,caps:true});lamps.add(x,H-.42,-2.7,c,30,7)}
  for(const [x,z,c] of [[-1.5,-.4,0xc8d4ff],[1.5,-.4,0xc8d4ff],[-1.5,1.7,0xb8c8ff],[1.5,1.7,0xffc8b0]]){M.use(MAT.iron,0x131316);M.tube([[x,H-.01,z],[x,H-.10,z]],[.07,.08],12,{world:true,caps:true});M.use(MAT.lamp,c,0,170);M.tube([[x,H-.101,z],[x,H-.108,z]],[.065,.06],12,{world:true,caps:true});lamps.add(x,H-.18,z,c,23,6,{kind:1})}
  lamps.add(0,2.3,-4.6,0x4a6aff,13,5);R.put(M);
  const cells=new T.DataTexture(new Float32Array(N*N*4),N,N,T.RGBAFormat,T.FloatType);cells.needsUpdate=true;const g=new T.PlaneGeometry(N*S,N*S);g.rotateX(-PI/2);const mat=R.paint.floor({cells,size:S,at:[-half,fz-half],tone:0x3a2418,gloss:.75});mat.uniforms.uLift.value=.9;const f=new T.Mesh(g,mat);f.position.set(0,.002,fz);f.layers.mask=1;R.scene.add(f);
  R.stuff.u.uMirrorOn.value=kit.lite?0:1;
  const piano=grand(R.stuff);R.set(piano.group,-1.95,.32,-3.62,PI/2+.0);{const Q=new Mason(512);stool(Q,0,0,.49,0x101010);const o=R.set(built(Q.build(),R.stuff),-1.95+.73,.32,-3.62);o.layers.mask=3}
  const bass=doubleBass(R.stuff,{colour:0x54240e});R.set(bass.group,1.15,.32,-3.75,-.12);bass.group.rotation.x=-.07;bass.group.rotation.z=-.085;const kitDrums=drums(R.stuff,{pearl:0x24345a});R.set(kitDrums.group,2.95,.32,-4.05,-.35);const pair=sticks(R.stuff);R.scene.add(...pair);
  Object.assign(R,{piano,bass,drums:kitDrums,sticks:pair,H,ring,cells,floor:{N,S,x0:-half,z0:fz-half,x:i=>-half+(i+.5)*S,z:j=>fz-half+(j+.5)*S},mirror:!kit.lite,
    stand:{ellis:[-1.95+.41,.32,-3.62,-PI/2],mika:[1.06,.32,-4.05,-.12],hale:[2.95,.32,-4.07,-.35]},
    light:{ellis:1.35,piet:.66,hero:.66},sides:{piet:.45,ellis:.75,hero:-.45},guests:[[-3.3+.60,-.9+.3,-1.0],[3.3-.6,-.9+.3,1.0],[-3.5+.6,1.0,-1.6],[3.5-.6,1.0,1.6],[-1.6,4.2-.6,PI]],mid:[0,1.7,-1.2],sky:[.024,.028,.054],glow:[.060,.052,.066],haze:[.022,.026,.048],year:1981});
  return R;
}
