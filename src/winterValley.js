import * as T from 'three';
import {Paint,glaze,sampler,tint,mul,add} from './monet.js';
const {sin,cos,hypot,abs,min,max}=Math;
const up=[0,1,0];

// Small strokes set behind the playable village. Keep entire fields of
// snow open between the settlements, especially below the jagged Alps.
export function winterValley(scene,height,tempera){
  const p=new Paint(), [R,pick]=sampler(156512), [detail]=sampler(156513);
  const frost=0xeee9d9, air=0xabb9af;
  function shadow(x,z,width,length){
    // Tempera on the snow, following the slope below each tree and eave.
    const at=(u,v)=>{
      const a=x+width*u+length*v*.58,b=z+length*v;
      return [a,height(a,b)+.047,b];
    };
    for(let i=0;i<3;i++){
      const v=i/3,t=(i+1)/3,w=1-.71*v,d=1-.71*t;
      p.quad(at(-w,v),at(w,v),at(d,t),at(-d,t),tint(0x9ca395,frost,.86*v),tint(0x9ca395,frost,.86*t));
    }
  }
  function fir(x,z,y,h,mist){
    if(z>-49)shadow(x,z,h*.092,h*.61);
    const len=hypot(x,z),dx=-z/len,dz=x/len;
    const at=(u,v,r=0)=>[x+h*(dx*u-r*dz),y+v*h,z+h*(dz*u+r*dx)];
    const ink=tint(pick([0x39362b,0x35433b,0x232820,0x615744]),air,mist*.71);
    const snow=tint(ink,frost,R(.36,.8));
    const bend=R(-.078,.078);
    p.dash(at(0,-.17),at(bend,1.08),.018*h,ink,.003*h,ink,[dz,0,-dx]);
    for(let i=0;i<4;i++){
      const u=.18+.17*i, w=R(.13,.25)*(1-i*.196);
      const a=at(u*bend-w,u),b=at(u*bend+1.1*w,u+.045);
      if(z>-49){
        // Heavy boughs droop under little shelves of snow. Fray the
        // silhouette irregularly against the pale limestone behind it.
        p.tri(at(u*bend-w*.62,u),at(u*bend+w*.65,u+.01),at((u+.42)*bend,u+.39),ink,mul(ink,1.48));
        for(const side of [-1,1]){
          const tip=u+detail(-.103,.039),x=u*bend+w*side*detail(.72,1.28);
          const fold=at(u*bend,u+.17,.01),end=at(x,tip,.008);
          p.tri(end,at(u*bend,u-.026),fold,ink,mul(ink,.55));
          p.tri(at(x*.94,tip+.02,.024),at(x*.46,u+.037,.026),at(u*bend,u+.185,.023),snow,ink);
          const y=detail(.002,.106);
          p.tri(at(x*.91,u+y,.014),at(u*bend,u+.245,.01),at(x*.43,u+y,.012),ink,snow);
        }
        continue;
      }
      p.tri(a,b,at((u+.42)*bend,u+.39),ink,mul(ink,1.38));
      p.tri(a,at(u*bend+w*.65,u+.077,.011),at(bend*u,u+R(.102,.25),.018),snow,ink);
    }
  }

  // Gables in burnt umber; a dark lip under the snow and a broken
  // chimney cast a small shadow even at the scale of a distant roof.
  function farm(x,y,z,scale,a,mist,tower=false){
    const s=sin(a)*scale,c=cos(a)*scale;
    const at=(u,v,r)=>[x+c*u+s*r,y+v*scale,z+c*r-s*u];
    const near=z>-49;
    const clay=tint(pick([0x805034,0x896441,0x634831,0x94613c]),air,mist);
    const ink=tint(0x30291f,air,near ? .018 : mist*.71);
    const chalk=tint(frost,air,mist*.73);
    const w=R(.86,1.22),d=R(.98,1.7),h=R(1.05,1.53),k=h+R(.82,1.49);
    for(const i of [-1,1]){
      const f=(u,v,r=d)=>at(u,v,i*r);
      p.quad(f(-w,-1),f(w,-1),f(w,h),f(-w,h),mul(clay,.69),clay);
      p.tri(f(-w,h),f(w,h),f(0,k),clay,mul(clay,.74));
      p.quad(f(i*w,-1),f(i*w,-1,-d),f(i*w,h,-d),f(i*w,h),ink,mul(clay,.76));
      const l=i*(w+.15),b=d+.17;
      p.quad(f(l,h-.1,b),f(l,h-.1,-b),f(0,k+.09,-b),f(0,k+.09,b),i===1?mul(chalk,.78):chalk,chalk);
      p.quad(f(l,h-.1,b),f(l,h-.1,-b),f(l,h-.19,-b),f(l,h-.19,b),ink);
      for(const end of [-b,b])p.dash(f(l,h-.12,end),f(0,k+.07,end),.047*scale,ink,.05*scale,ink,[sin(a),0,cos(a)]);
      for(const u of [-.47,.38]){
        p.quad(f(u-.11,.47,d+.025),f(u+.1,.47,d+.025),f(u+.1,.89,d+.025),f(u-.11,.89,d+.025),ink);
      }
    }
    if(near){
      shadow(x,z,1.34*scale,2.77*scale);
      for(const i of [-1,1]){
        const face=(u,v,offset=0)=>at(u,v,i*(d+.034+offset));
        const side=(u,v)=>at(i*(w+.034),v,u);
        p.quad(face(-.22,-.46),face(.18,-.46),face(.18,1.02),face(-.22,1.02),ink);
        p.quad(face(-.18,-.46,.01),face(.141,-.46,.01),face(.141,.97,.01),face(-.18,.97,.01),mul(clay,.53));
        p.quad(face(-w,h),face(w,h),face(w,h-.084),face(-w,h-.084),ink);
        p.quad(face(-.122,h+.17),face(.122,h+.17),face(.122,h+.49),face(-.122,h+.49),ink);
        p.quad(side(-d,h),side(d,h),side(d,h-.106),side(-d,h-.106),ink);
        for(const u of [-.54,0,.54]){
          p.quad(side(u-.102,.45),side(u+.102,.45),side(u+.102,.92),side(u-.102,.92),ink);
          p.quad(side(u-.121,.45),side(u+.121,.45),side(u+.121,.398),side(u-.121,.398),chalk);
        }
      }
      p.dash(at(0,k+.106,d+.17),at(0,k+.106,-d-.17),scale*.058,chalk,.08*scale,frost);
    }
    const flue=at(.33,k+.32,-.44);
    p.pole(at(.33,h,-.44),flue,.124*scale,ink,.138*scale,4);
    if(!tower)return;
    const wall=tint(0x6a5842,air,mist),slate=tint(0x302d28,air,mist*.74);
    const u=d+.48,top=at(0,4.62,u);
    if(near)shadow(top[0],top[2],.87*scale,4.2*scale);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2,r=cos(a),t=sin(a);
      const b=at(r,4.6,u+t),c=at(-t,4.6,u+r),tip=at(0,7.88,u);
      const face=(m,v,e=.91)=>at(e*((1-m)*r-m*t),v,u+e*((1-m)*t+m*r));
      p.quad(face(0,-1,1),face(1,-1,1),face(1,4.6),face(0,4.6),mul(wall,i<2 ? .83 : .63),mul(wall,i<2?1.18:.91));
      p.quad(face(0,4.28,.96),face(1,4.28,.96),c,b,ink);
      p.tri(b,c,tip,i<2?slate:mul(slate,1.8),slate);
      p.tri(add(b,.023*r,.047,.023*t),at(.59*r-.41*t,4.66,u+.59*t+.41*r),add(tip,0,.04,0),chalk,slate);
      for(const m of [.36,.63]){
        const v=face(m,3.55,.965);
        p.dash(v,add(v,0,.49*scale,0),scale*.084,ink,.067*scale,ink,[r-t,0,r+t]);
      }
    }
    p.pole(at(0,7.7,u),at(0,8.48,u),.049*scale,ink,.025*scale,4);
    p.dash(at(-.23,8.22,u),at(.23,8.22,u),.037*scale,ink);
  }

  // The river valley narrows beyond the last row of elms.
  const bank=(x,z)=>1.4+max(0,min(1,(-z-48)/19))*
      (5.8+1.8*sin(x*.13)+.84*cos(x*.21-.1*z)+.27*sin(x*.57));
  const field=(x,z)=>[x,bank(x,z),z];
  for(let x=-61;x<50;x+=3){
    for(let z=-49;z>=-70;z-=3){
      const k=tint(air,frost,R(.46,.79));
      p.quad(field(x,z),field(x+3,z),field(x+3,z-3),field(x,z-3),k,tint(k,air,.08));
      if(z===-49)p.quad(field(x,z),field(x+3,z),[x+3,-2,z],[x,-2,z],k);
      if(z===-70)p.quad(field(x,z-3),field(x+3,z-3),[x+3,-2,z-3],[x,-2,z-3],k);
      if(R(0,1)>.55){
        const u=x+R(0,2.4),v=z-R(0,2);
        p.dash(add(field(u,v),0,.085,0),add(field(u+2,v-.6),0,.09,0),R(.06,.32),air,.022,k,up);
      }
    }
  }
  for(const [x,z,n,spire] of [[-43,-61,7,0],[-26,-65,11,1],[-12,-59,5,0],[6,-61,6,0],[21,-67,7,1],[32,-63,4,0]]){
    for(let i=0;i<n;i++){
      const u=x+(i%2?1:-1)*Math.ceil(i*.5)*1.98,v=z+R(-2.56,2.33);
      farm(u,bank(u,v),v,R(.64,.9),R(-.98,.97),R(.37,.55),spire&&!i);
    }
    for(let i=0;i<n*3;i++){
      const u=x+R(-14,14),v=z+R(-3.7,4.6);
      fir(u,v,bank(u,v),R(1.04,3.62),R(.35,.68));
    }
  }
  for(const [x,z,a] of [[-43,-27,1.25],[43,-8,-1.26],[42,19,-1.93],[-42,12,1.9],[-18,48,3.66],[20,48,3.3]]){
    for(const j of [0,-1,1,2,-2]){
      const u=x+j*3.4*cos(a)+R(-.92,.92),v=z-j*3.4*sin(a)+R(-.67,.67);
      farm(u,height(u,v),v,R(.89,1.23),a+R(-.65,.84),.21,!j&&z!==19&&z!==12&&x!==20);
    }
  }
  for(const [x,z,a] of [[-43,-18,1.61],[42,-20,-1.33],[43,2,-1.63],[39,28,-1.97],[-43,-2,1.83],[-41,26,2.4],[-28,46,3],[7,47,3.21],[27,42,3.58]]){
    for(let j=0;j<20;j++){
      const q=R(-9,9),u=x+q*cos(a)+R(-1.6,1.4),v=z-q*sin(a)+R(-1.76,1.7);
      fir(u,v,height(u,v),R(1.88,5.64),R(.12,.36));
    }
  }
  glaze(p.mesh(scene,'Hameaux sous la neige'),tempera,3.2,1.12).renderOrder=-3;
  return rookery(scene);
}

// A loose file of rooks. The wing tips trail the wrist on the downbeat,
// then fan out on the glide. All six silhouettes share one dynamic mesh.
function rookery(scene){
  const marks=new Paint(),ink=0x171811,fleck=0x39403c;
  marks.oval(0,0,.03,.095,.089,.235,ink,6);
  marks.oval(0,.044,.208,.072,.076,.084,ink,5);
  for(const s of [-1,1]){
    marks.tri([0,.058,.387],[0,.008,.23],[s*.062,.078,.21],0x232520);
    marks.quad([0,0,-.074],[s*.049,0,-.093],[s*.095,.014,-.34],[0,.014,-.368],ink);
    const root=[0,.036,.14],joint=[s*.39,.062,.197],edge=[s*.36,.02,-.08];
    marks.quad(root,joint,edge,[0,.02,-.16],fleck,ink);
    marks.tri(joint,edge,[s*.6,.066,.148],ink,fleck);
    for(let i=0;i<7;i++){
      const v=i/6,r=.755-.28*v*v;
      marks.dash([s*.344,.04,.16-.187*v],[s*r,.08-.053*v,.173-.32*v],.058,ink,.014,fleck,up);
    }
  }
  const stride=marks.v.length, count=6;
  const one=marks.v.slice(),colours=marks.rgb.slice(),indices=marks.ids.slice();
  for(let i=1;i<count;i++){
    marks.v.push(...one);marks.rgb.push(...colours);
    marks.ids.push(...indices.map(j=>j+stride*i/3));
  }
  const flock=marks.mesh(scene,'Freux en vol');
  flock.frustumCulled=false;
  const positions=flock.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
  const a=positions.array;
  let still=false;
  return function tick(t,w,reduced){
    if(reduced&&still)return;
    still=reduced;
    if(reduced)t=3;
    // The rooks make a wider, higher circuit in daylight.
    const noon=max(0,cos(((w.minute??770)-770)*.0042));
    for(let i=0;i<count;i++){
      const u=.274*t-2.09-.13*i+.031*sin(4*i+t*.61);
      const rx=21+3.1*noon+3*sin(i*1.72),rz=17+1.93*noon+2.7*sin(i*2.7);
      const x=-rx*cos(u),z=-10+rz*sin(u);
      const y=15.81+1.48*noon+1.76*cos(2*u-.33)+1.16*min(0,sin(u))+1.08*sin(i*4.3)+.46*cos(1.31*t+i);
      const dx=rx*sin(u),dz=rz*cos(u),len=hypot(dx,dz),c=dz/len,s=dx/len;
      const beat=t*(20+.28*i)+i*4.51, force=min(1,max(0,1.66*sin(t*1.48+i*.65)));
      const bank=.23+.17*sin(t*.94+1.83*i),size=.89+.093*cos(i*2.48);
      const elbow=.086+.69*force*sin(beat),wrist=.12+.91*force*sin(beat-.74);
      const ex=cos(elbow),ey=sin(elbow),wx=cos(wrist),wy=sin(wrist);
      const bc=cos(bank),bs=sin(bank);
      for(let j=0;j<stride;j+=3){
        const d=one[j],f=one[j+2]*size;
        const upper=min(.32,max(0,abs(d)-.08)),lower=max(0,abs(d)-.4);
        const spread=(d+Math.sign(d)*(upper*(ex-1)+lower*(wx-1)))*size;
        const v=(one[j+1]+upper*ey+lower*wy)*size;
        const r=spread*bc-v*bs;
        const k=i*stride+j;
        a[k]=x+r*c+f*s;a[k+1]=y+spread*bs+v*bc;a[k+2]=z+f*c-r*s;
      }
    }
    positions.needsUpdate=true;
  };
}
