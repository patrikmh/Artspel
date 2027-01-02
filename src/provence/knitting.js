import * as T from 'three';
import {Coat} from './strokes.js';
import {detail,sparing} from '../pastose.js';
import {reachOf} from './hem.js';
// What Fantine is knitting. It was meant to be a scarf. It grows out of her
// needles, falls over her skirt, lies down round her feet and follows her along
// the street: every stitch is painted, and they hang on a chain of bones.
const {sin,cos,PI,floor,min,max,hypot,atan2,exp}=Math,sat=x=>min(1,max(0,x)),smooth=x=>(x=sat(x),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t;
const LINKS=22,STEP=.140,LONG=LINKS*STEP,WIDE=.168,THICK=.006,wool=[0xc83a3a,0xf0b13c,0x3d7fa8,0xf3e3b8],V=()=>new T.Vector3();
function stitch(){
  const pile=new Coat(41776),r=pile.r,c=new T.Color(),d=new T.Color(),few=sparing();
  const tie=(y,times)=>{const q=min(LINKS-1e-4,max(0,y/STEP)),i=floor(q);pile.bone([i,i+1,0,0],[1-(q-i),q-i,0,0],times)};
  const dye=(y,k)=>{c.setHex(wool[floor(y/.172+.35*sin(y*9))%4&3]);if(r()<.07)c.lerp(d.setHex(wool[floor(r()*4)]),.6);return c.multiplyScalar(k)};
  // The dark between the stitches.
  const rows=LINKS*2,across=[-.5,-.25,0,.25,.5],ring=10;
  for(let j=0;j<=rows;j++){const y=j/rows*LONG;for(const side of [1,-1])for(const x of side>0?across:[...across].reverse()){const e=Math.abs(x)===.5?.7:0;pile.point([x*WIDE,y,side*THICK*(e?.3:1)],[Math.sign(x)*e,0,side*(1-e*.5)],dye(y,.34));tie(y,1)}}
  for(let j=0;j<rows;j++)for(let i=0;i<ring;i++){const a=j*ring+i,b=j*ring+(i+1)%ring;pile.face(a,b,a+ring,b,b+ring,a+ring)}
  // Two slanting loops to a stitch, the way a plain knit looks from in front.
  const high=.027,wide=WIDE/5.4;
  for(const side of [1,-1])for(let j=0;j*high<LONG-.02;j++)for(let i=0;i<5;i++)for(const s of [-1,1]){
    if(few&&(side<0?r()<.75:r()<.18))continue;
    const x=(i-2)*wide*1.03+(r()-.5)*.003,y=j*high+(r()-.5)*.004,P=[],z=side*(THICK+.0018+.0016*r()),n=[];
    for(let k=0;k<3;k++){const t=k/2;P.push([x+s*wide*mix(.47,.10,t**.8),y+high*1.18*t,z+side*.0022*sin(PI*t)]);n.push([s*.34*(1-t),-.1,side*.94])}
    const a=pile.size;pile.touch(P,n,few?.0098:.0086,dye(y,.74+.50*r()),{temper:(r()-.45)*.5,swell:.42});for(let k=a;k<pile.size;k++)tie(y+high*.6,1);
  }
  // The edges, and an end that was never cast off.
  for(const s of [-1,1])for(let j=0;j<LONG/.052;j++){const y=j*.052,P=[0,1,2].map(k=>[s*(WIDE*.5+.001),y+k*.031,(r()-.5)*.003]),a=pile.size;pile.touch(P,[s*.8,0,.6],.0065,dye(y,.66+.4*r()),{swell:.5});for(const q of P)tie(q[1],2)}
  for(let i=0;i<11;i++){const x=(i/10-.5)*WIDE*.96,l=.05+.05*r(),P=[0,1,2,3].map(k=>[x+.010*sin(k*1.7+i),LONG-.006+l*k/3,(r()-.5)*.004]);pile.touch(P,[0,0,1],.0042,dye(LONG-.02,.8+.4*r()),{swell:.5});for(let k=0;k<8;k++)tie(LONG,1)}
  return pile.finish();
}
let cloth=null;
export function knitting(stuff){
  const bones=Array.from({length:LINKS+1},()=>{const b=new T.Object3D();b.matrixAutoUpdate=b.matrixWorldAutoUpdate=false;return b}),mesh=new T.SkinnedMesh(cloth??=stitch(),stuff);
  mesh.bind(new T.Skeleton(bones,bones.map((_,i)=>new T.Matrix4().makeTranslation(0,-i*STEP,0))),new T.Matrix4());mesh.name='A very long scarf';mesh.boundingSphere=new T.Sphere(V(),LONG);
  const trail=mesh.userData.trail=[],joint=Array.from({length:LINKS+1},V),line=Array.from({length:64},V),A=V(),D0=V(),along=V(),out=V(),side=V(),goal=V(),up=new T.Vector3(0,1,0);let laid=false;
  // Where it runs tonight: down from the needles, round her, and back the way she came.
  function lay(p,rig,land,dt,far){
    const h=rig.root.scale.x,sn=sin(p.yaw),cs=cos(p.yaw),bx=p.x-sn*.36*h,bz=p.z-cs*.36*h;
    if(!trail.length)for(let j=0;j<44;j++)trail.push([bx-sn*j*.07+cs*.16*sin(j*.19),bz-cs*j*.07-sn*.16*sin(j*.19)]);
    const gone=hypot(trail[0][0]-bx,trail[0][1]-bz);if(gone>1.2){trail.length=0;laid=false;return lay(p,rig,land,dt,far)}if(gone>.07){trail.unshift([bx,bz]);trail.length=min(trail.length,52)}
    const g=rig.props.knitting;g.updateWorldMatrix(true,false);g.localToWorld(A.set(-.055,.004,.072));D0.set(-.12,.0,.09).transformDirection(g.matrixWorld);
    const ground=land.height(p.x,p.z),dx=A.x-p.x,dz=A.z-p.z,a0=max(-.6,atan2(dx*cs-dz*sn,dx*sn+dz*cs)),r0=hypot(dx,dz),top=A.y-ground;let n=0;
    const put=(a,r,y)=>{const q=line[n++],l=sin(a)*r,f=cos(a)*r;q.set(p.x+cs*l+sn*f,0,p.z-sn*l+cs*f);q.y=y===null?land.height(q.x,q.z)+.014:ground+y};
    const turn=.62;for(let i=0;i<=10;i++){const t=i/10,y=.016+(top-.016)*(1-t)**1.55,a=a0+turn*t**2.4;put(a,max(r0*(1-t),(reachOf(rig,a,y/h)+.022+.05*t**3)*h),y)}
    for(let a=a0+turn+.24;a<PI*.93;a+=.24)put(a,(reachOf(rig,a,0)+.07)*h,null);
    for(const [x,z] of trail){if(n>62)break;line[n++].set(x,land.height(x,z)+.014,z)}
    // Joints at even distances along it. The ones on the ground are slow to follow.
    let k=1,done=0,len=line[0].distanceTo(line[1]);const drag=laid&&dt?1:0;
    for(let i=0;i<=LINKS;i++){
      const s=i*STEP;while(k<n-1&&done+len<s){done+=len;k++;len=line[k-1].distanceTo(line[k])}goal.lerpVectors(line[k-1],line[k],(s-done)/(len||1));
      const low=joint[i].y<ground+.10?1:0;if(drag)joint[i].lerp(goal,1-exp(-dt*(i<2?60:low?9:16)));else joint[i].copy(goal);
    }
    laid=true;
    for(let i=0;i<=LINKS;i++){
      const q=joint[i];along.subVectors(joint[min(LINKS,i+1)],joint[max(0,i-1)]).normalize();const flat=smooth((ground+.30-q.y)/.24);
      out.set(q.x-p.x,0,q.z-p.z).normalize().multiplyScalar(1-flat).addScaledVector(up,flat+.02);out.addScaledVector(along,-out.dot(along)).normalize();side.crossVectors(along,out).normalize();
      if(i<3){side.lerp(D0,1-i/3);side.addScaledVector(along,-side.dot(along)).normalize();out.crossVectors(side,along).normalize()}
      // It was never quite flat.
      const b=bones[i].matrixWorld;b.makeBasis(side,along,out);b.setPosition(q.x,q.y+flat*.006*(1+sin(i*2.3)),q.z);
    }
    mesh.boundingSphere.center.set(p.x,ground+.5,p.z);detail(mesh,far,6,22);
  }
  return {mesh,lay};
}
