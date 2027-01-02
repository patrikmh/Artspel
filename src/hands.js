import * as T from 'three';
import {brush} from './villagers.js';
import {outward} from './pastose.js';
import {drift} from './performance.js';
// A hand that can say something. Four fingers of three joints and a thumb, one
// skin over all of it. Fingers never arrive together: the little one leads
// when a hand closes, the first one when it opens.
const {sin,cos,abs,min,max,exp,PI}=Math,mix=(a,b,t)=>a+(b-a)*t,sat=x=>min(1,max(0,x));
// Curl of the four fingers, spread, thumb (0 across the palm, 1 stretched out).
export const shapes={
  rest:[.30,.40,.48,.56,.15,.5],open:[.02,.05,.09,.13,.9,1],soft:[.16,.24,.33,.42,.45,.8],point:[.0,.86,.94,.98,.0,.15],fist:[.95,1,1,1,0,0],
  pinch:[.56,.42,.30,.20,.5,.30],cup:[.34,.33,.34,.38,.2,.62],flat:[.0,.02,.03,.05,.12,.75],hook:[.55,.62,.7,.76,.1,.5],
  one:[.02,.95,1,1,.0,.05],two:[.02,.03,1,1,.8,.05],three:[.02,.03,.06,1,.9,.05],brush:[.64,.72,.84,.92,.10,.06],board:[.02,.03,.05,.10,.35,.62]
};
export const speaks={self:'soft',you:'soft',sky:'point',down:'point',far:'point',small:'pinch',big:'open',paint:'pinch',hand:'open',listen:'cup',light:'cup',count:'one',wait:'flat',eyes:'two',give:'open',shrug:'open',no:'one'};
const bases=[[.034,.0125,.93],[.0125,.0125,1.04],[-.009,.0118,.98],[-.0295,.0102,.80]],steps=[0,.018,.036,.049,.060,.071,.080,.0855],girth=[1.12,1.0,1.06,.92,.95,.84,.74,.18];
const thumbs=[
  [[0,.012,-.034],[-.020,.030,-.006],[-.030,.030,.018],[-.030,.024,.038],[-.026,.016,.052],[-.024,.012,.057]],
  [[0,.012,-.034],[-.010,.040,-.010],[-.015,.061,.010],[-.016,.079,.026],[-.017,.092,.036],[-.017,.097,.040]]
],fat=[.020,.0185,.0145,.0125,.0105,.002];
// side: -1 right, 1 left. hang: fingers point down the arm (-y) instead of along z.
export function makeHand(material,side,{skin=0xffc887,pale=0xffdda7,hang=false,scale=1,stains=false}={}){
  const lit=!!material.userData?.lit,plain=lit?material:material.clone();plain.map=null;const k=brush(plain,false,.041),chart=[];let from=0;
  const note=(kind,rows,sides,extra)=>{chart.push({kind,from,rows,sides,...extra});from=k.count()};
  // The palm: heel, ball of the thumb and four knuckles.
  k.dab(side*.004,.002,-.006,.0185,.046,.050,skin,0,12);k.dab(-side*.007,.020,-.018,.016,.022,.030,skin,0,9);k.dab(side*.003,-.018,-.016,.017,.022,.032,skin,0,9);
  for(const [y] of bases)k.dab(side*.0125,y,.021,.0075,.0095,.013,pale,0,7);from=k.count();
  bases.forEach(([y,r,l],f)=>{k.rope(steps.map((z,i)=>[side*.003,y,.022+z*l,r*girth[i],i===2||i===4?pale:i>6?0xe0a070:skin]),skin,8);note('finger',steps.length,8,{f,y,l});});
  k.rope(thumbs[1].map(([x,y,z],i)=>[side*x,y,z,fat[i],i===3?pale:skin]),skin,9);note('thumb',6,9,{});
  if(stains){k.dab(side*.0165,.030,.010,.004,.008,.010,0xffc442,0,6);k.dab(side*.0155,-.010,.004,.003,.007,.008,0x2d87c4,0,6)}
  const mesh=k.finish(),at=mesh.geometry.attributes.position,q=at.array,home=q.slice();at.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
  // Drawn as he draws hands: umber where two fingers meet, blue under the edge,
  // a warm knuckle, a pale nail and one light stroke along the back.
  {const c=mesh.geometry.attributes.color,K=new T.Color(),M=new T.Color(),tone=(v,hex,k)=>{K.fromBufferAttribute(c,v).lerp(M.setHex(hex),k);c.setXYZ(v,K.r,K.g,K.b)};
    for(const p of chart)for(let i=0;i<p.rows;i++)for(let j=0;j<=p.sides;j++){const v=p.from+i*(p.sides+1)+j,o=v*3,b=p.kind==='finger'?[side*.003,p.y]:[side*thumbs[1][i][0],thumbs[1][i][1]],x=(home[o]-b[0])*side,y=home[o+1]-b[1],l=Math.hypot(x,y)||1,up=x/l,edge=abs(y/l),q=(i*7+j*3+(p.f||0)*5)%4;
      if(edge>.80)tone(v,q%2?0x7a3322:0x274a78,.58);else if(up<-.3)tone(v,q%2?0x9a5a3c:0x4f8a72,.30);else tone(v,q===0?0xfff0bf:q===1?0xf0a068:0xffd08a,.30);
      if(up>.2&&(i===2||i===4))tone(v,0xc8583c,.42);if(up>.45&&i===p.rows-2)tone(v,0xffe6cf,.65)}
    let v=0;const base=chart.length?chart[0].from:0;for(;v<base;v++){const x=home[v*3]*side,z=home[v*3+2],q=(v*5+(v>>2))%7;if(x>.006)tone(v,q<2?0xfff0bf:q<4?0xe08a5c:0xffcf90,.28);else tone(v,q<2?0x9a4a34:q<4?0x5f8f78:0xe8a070,.30);if(z<-.05)tone(v,0x7a3a28,.35)}c.needsUpdate=true}
  // Offsets from the bone, so that the bone can bend.
  for(const c of chart){c.off=new Float32Array(c.rows*(c.sides+1)*3);for(let i=0;i<c.rows;i++)for(let j=0;j<=c.sides;j++){const v=c.from+i*(c.sides+1)+j,o=(i*(c.sides+1)+j)*3,b=c.kind==='finger'?[side*.003,c.y,.022+steps[i]*c.l]:[side*thumbs[1][i][0],thumbs[1][i][1],thumbs[1][i][2]];for(let a=0;a<3;a++)c.off[o+a]=home[v*3+a]-b[a]}}
  const now=[...shapes.rest],vel=[0,0,0,0,0,0];
  const put=(v,x,y,z)=>{if(hang){q[v*3]=x*scale;q[v*3+1]=-z*scale;q[v*3+2]=y*scale}else{q[v*3]=x*scale;q[v*3+1]=y*scale;q[v*3+2]=z*scale}};
  if(lit){outward(mesh.geometry,k);if(hang){const n=mesh.geometry.attributes.normal.array;for(let i=0;i<n.length;i+=3){const y=n[i+1];n[i+1]=-n[i+2];n[i+2]=y}}}
  if(hang||scale!==1)for(let i=0;i<home.length/3;i++)put(i,home[i*3],home[i*3+1],home[i*3+2]);
  function lay(p){
    for(const c of chart){
      if(c.kind==='finger'){
        const curl=p[c.f],a1=1.35*curl,a2=1.55*max(0,curl)**.85+.05,a3=1.0*curl+.03,fan=(1.5-c.f)*.12*p[4]*(1-.8*curl);let x=side*.003,y=c.y,z=.022,last=0;
        for(let i=0;i<c.rows;i++){
          const s=steps[i],w=(e,b)=>sat((s-e+b)/(2*b)),bend=a1*w(.004,.008)+a2*w(.036,.009)+a3*w(.060,.008),d=(s-last)*c.l;last=s;
          const cb=cos(bend),sb=sin(bend);x-=side*sb*d;z+=cb*d;y+=fan*d*cb;
          for(let j=0;j<=c.sides;j++){const o=(i*(c.sides+1)+j)*3,ox=c.off[o],oy=c.off[o+1],oz=c.off[o+2];put(c.from+i*(c.sides+1)+j,x+ox*cb-side*oz*sb,y+oy,z+oz*cb+side*ox*sb)}
        }
      }else for(let i=0;i<c.rows;i++){const A=thumbs[0][i],B=thumbs[1][i],t=p[5];const x=side*mix(A[0],B[0],t),y=mix(A[1],B[1],t),z=mix(A[2],B[2],t)-.010*sin(PI*sat(t))*sin(i/5*PI)*0;
        for(let j=0;j<=c.sides;j++){const o=(i*(c.sides+1)+j)*3;put(c.from+i*(c.sides+1)+j,x+c.off[o],y+c.off[o+1],z+c.off[o+2])}}
    }
    at.needsUpdate=true;
  }
  lay(now);
  const lead=[17,15.5,14,12.5,13,15];let seen='';
  return {mesh,now,
    // shape: a name or six numbers. life: how much the fingers fidget.
    tick(t,dt,shape,{life=1,seed=0,quick=1,squeeze=0}={}){
      const want=Array.isArray(shape)?shape:shapes[shape]||shapes.rest,n=max(1,Math.ceil(dt*90)),e=dt/n;
      for(let i=0;i<6;i++){
        const goal=want[i]+life*(i<4?.07*drift(t*.55+i*.21,seed+i*.35)+.035*drift(t*1.7+i*.16,seed+40):.05*drift(t*.4,seed+9+i))+(i<4?squeeze*(.10+.03*i):0);
        if(!dt){now[i]=goal;continue}const r=lead[i]*quick;for(let j=0;j<n;j++){vel[i]+=e*(r*r*(goal-now[i])-1.45*r*vel[i]);now[i]+=e*vel[i]}now[i]=max(-.12,min(1.08,now[i]));
      }
      const key=now.map(v=>(v*150)|0).join();if(key!==seen){seen=key;lay(now)}
    }};
}
