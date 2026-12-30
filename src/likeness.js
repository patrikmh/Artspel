import * as T from 'three';
import {surface,rows} from './visage.js';
// The traveller as she stands in the museum, before any painter has seen her.
// A finely divided portrait: modelled sockets and lips, wet eyes and hair laid
// in three layers of flat, waving locks. Colour carries the soft occlusion so
// that the software renderer keeps the same likeness.
const {sin,cos,abs,min,max,exp,sqrt,PI,hypot}=Math,TAU=2*PI;
const sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
const patch=(x,y)=>exp(-x*x-y*y);
const wave=n=>{const x=sin(n*91.7+13.1)*9631.317;return x-Math.floor(x)};
const EYE=.0342,OPEN=.0136,WIDE=.0186;

// Catmull-Rom through the rows removes the horizontal facets of the jaw.
function row(t){
  const n=rows.length-1,i=min(n-1,Math.floor(t*n)),u=t*n-i;
  const [a,b,c,d]=[rows[max(0,i-1)],rows[i],rows[i+1],rows[min(n,i+2)]];
  return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u**3));
}
// A light blur along the profile hides the spacing of the hand-set rows.
const profile=(()=>{
  let q=Array.from({length:73},(_,i)=>row(i/72));
  for(let n=0;n<5;n++)q=q.map((p,i)=>i<2||i>66?p:p.map((x,k)=>.25*q[i-1][k]+.5*x+.25*q[i+1][k]));
  return q;
})();
function lid(side,u,v){
  // A higher inner arch and a slightly raised outer corner.
  const x=(EYE+WIDE*u)*side;
  const y=.1362+.0011*u+(v-.42)*OPEN*(1-abs(u)**2.3)*(1+.1*(v>.5?-u:u));
  return [x,y,surface(x,y)-.0021-.0031*(1-u*u)];
}
export function eyes(Surface){
  const s=new Surface(),glaze=[];
  const fill=a=>{while(glaze.length<s.p.length/3)glaze.push(a)};
  for(const side of [-1,1]){
    const X=EYE*side,Y=.1372,R=.0082;
    s.net(44,22,(u,v)=>{
      const [x,y,z]=lid(side,2*u-1,v),d=hypot(x-X,y-Y)/R,a=Math.atan2(y-Y,x-X);
      const fibre=.84+.2*sin(a*23+2*sin(a*7))+.12*sin(a*41);
      const iris=d<1.04,c=d<.42?0x0d0b10:d<.62?0x8a6a3a:d<.9?0x3f7a78:iris?0x14262e:0xdccdc2;
      const l=d<.42?1:iris?fibre*(1.02-.55*(y-Y)/R):(.93-.3*abs(2*u-1)**3)*(1-.42*sat((v-.72)*4));
      return [x,y,z-(iris?.0006*(1-d*d*.9):0),c,u*.04,v*.02,l];
    });
    s.oval(X-.0026,Y+.0032,surface(X,Y)-.0066,.0019,.0018,.0007,0xffffff,9);
    s.oval(X+.0027,Y-.0029,surface(X,Y)-.0062,.001,.0009,.0005,0xb9d3e0,7);
    // The caruncle, then a dark upper lash line that thickens outwards.
    const [cx,cy,cz]=lid(side,-.93,.5);s.oval(cx,cy,cz-.0004,.0019,.0016,.0012,0xc9786a,7);
    fill(128);
    for(const edge of [0,1]){
      const w=[],line=Array.from({length:23},(_,j)=>{
        const u=j/11-1,[x,y,z]=lid(side,u,edge);
        w.push((edge?.0021:.0007)*(.22+.78*sqrt(max(0,1-u*u)))*(1+(edge?.35:.1)*u));
        return [x,y+(edge?.0003:0),z-.0009];
      });
      s.tube(line,w,edge?0x1d1210:0xa8604c,6);
    }
    for(let i=0;i<9;i++){
      const u=-.35+i*.155,[x,y,z]=lid(side,min(.98,u),1),k=.0034+.003*sat(u+.3);
      s.tube([[x,y,z-.001],[x+side*k*.35*(.3+u),y+k*.45,z-.0036],[x+side*k*.8*(.3+u),y+k,z-.0042]],[.0006,.0004,.00005],0x1d1210,4);
    }
    fill(110);
  }
  for(let i=1;i<s.p.length;i+=3)s.p[i]-=.136;
  return finish(s,glaze,'eyes');
}
function finish(s,glaze,part){
  const g=s.geometry();
  g.setAttribute('glazeWeight',new T.BufferAttribute(Uint8Array.from(glaze),1,true));
  g.userData.pigment=part;g.userData.sitter=true;
  return g;
}

export function face(Surface,rgb){
  const s=new Surface(),glaze=[];
  const fill=a=>{while(glaze.length<s.p.length/3)glaze.push(a)};
  const base=rgb(0xe2b199),deep=rgb(0xa8583f),light=rgb(0xffd9b8),rose=rgb(0xd9695a),cool=rgb(0x9c7c86);
  s.net(96,72,(u,v,j)=>{
    const [y,w,d]=profile[j],a=(u*2-1)*PI,x=-sin(a)*max(0,w);
    const ax=abs(x);
    // Fuller cheeks and a rounder chin than in the paintings.
    const near=sat(3*cos(a)),round=1+.035*patch((ax-.06)/.03,(y-.095)/.03);
    let z=-cos(a)*max(0,d);
    let k=0;
    k-=.0034*patch((ax-.05)/.026,(y-.1)/.02);
    k+=.0022*patch((ax-.026)/.005,(y-.0685)/.006);
    k-=.0026*patch(x/.0045,(y-.0745)/.0035)*-.6;
    z+=(surface(x,y,true)+k)*near;
    const slim=1-.075*sat((.098-y)*16)*sat((y-.02)*40);
    return [x*round*slim,y,z,0xe9b392,x*1.4,y*1.4,1];
  });
  for(let j=0;j<s.p.length;j+=3){
    const x=s.p[j],y=s.p[j+1],z=s.p[j+2],a=abs(x);
    const cheek=patch((a-.05)/.022,(y-.103)/.015),tip=patch(x/.012,(y-.103)/.009);
    const ear=patch((a-.09)/.012,(y-.112)/.03);
    const socket=patch((a-.034)/.025,(y-.147)/.011),under=patch((a-.034)/.02,(y-.124)/.005);
    const wing=patch((a-.0135)/.004,(y-.097)/.007),philtrum=patch(x/.0035,(y-.083)/.006);
    const corner=patch((a-.0245)/.004,(y-.0685)/.004),lipShade=patch(x/.015,(y-.0565)/.0035);
    const neck=sat((.05-y)*30)*sat((z+.1)*20+.4),hairline=sat((y-.185)*22),side=sat((a-.066)*30);
    const occlusion=sat(.5*socket+.2*under+.5*wing+.16*philtrum+.4*corner+.3*lipShade+.85*neck+.62*hairline+.2*side);
    const heat=sat(.5*cheek+.42*tip+.3*ear),lit=sat(.42*patch(x/.0055,(y-.122)/.022)+.24*patch((a-.045)/.012,(y-.118)/.005)
      +.2*patch(x/.03,(y-.176)/.012)+.2*patch(x/.012,(y-.047)/.007));
    const mottled=1+.018*sin(430*x+13*sin(190*y))*sin(390*y);
    for(const [k,q] of ['r','g','b'].entries()){
      let c=mix(base[q],rose[q],heat*.62);c=mix(c,deep[q],occlusion*.72);
      c=mix(c,cool[q],.16*under);c=mix(c,light[q],lit*.55);s.c[j+k]=c*mottled;
    }
  }
  fill(0);
  const on=(points,w,c,n=6,lift=.001)=>s.curve(points.map(([x,y,d=lift])=>[x,y,surface(x,y)-d]),w,c,n,3);
  s.loft([[-.08,.062,.064,0,.012,0x9a5542],[-.02,.05,.054,0,.012,0xb06a52],[.04,.049,.052,0,.012,0xb8745a],[.12,.056,.06,0,.017,0x8b4b3a]],0xb8745a,24);
  for(const e of [-1,1]){
    const m=p=>p.map(([x,...r])=>[x*e,...r]);
    // Ear with a rolled helix, shaded concha and a soft lobe.
    s.oval(.0865*e,.113,.006,.0085,.024,.0145,0xe0a183,16).oval(.0915*e,.114,.003,.0045,.0145,.0082,0x9d5040,12)
     .oval(.0885*e,.094,.002,.0062,.0075,.0068,0xe5a184,10);
    s.curve(m([[.087,.096,.013],[.0935,.106,.0175],[.096,.123,.0165],[.0945,.1345,.007],[.092,.135,-.004],[.0905,.123,-.008],[.0895,.113,-.005]]),
      [.0015,.003,.0034,.0036,.0032,.0024,.0008],0xefb898,7,3);
    // Lid crease and the thin lit rim beneath the eye.
    on(m([[.017,.1405],[.024,.1462],[.034,.1487],[.045,.1468],[.0545,.1405]]),[.0002,.0008,.0011,.0009,.0001],0xa65f49);
    on(m([[.0185,.1335,.0016],[.027,.1294,.0018],[.037,.1288,.0018],[.047,.1318,.0016],[.053,.1362,.001]]),[.0002,.0009,.001,.0007,.0001],0xf3c1a2);
    // Nostrils.
    on(m([[.0045,.0938,.0012],[.0078,.0952,.0014],[.0112,.0945,.0012]]),[.0003,.0014,.0002],0x7a3427,6);
    // Each brow is a fan of fine hairs over a soft tone.
    const arch=u=>.1585+.0075*sin(min(1,u*1.25)*PI*.62)-.0055*u*u+(e>0?.0009:0);
    on(m(Array.from({length:8},(_,j)=>[.013+.047*j/7,arch(j/7)])),[.0008,.002,.0024,.0024,.0021,.0016,.001,.0001],0x4a2a1f,6,.0004);
    for(let i=0;i<22;i++){
      const u=i/21,x=.0125+.045*u,y=arch(u)-.002+.0014*wave(i),l=.0062-.002*u;
      on(m([[x,y,.0016],[x+l*(.35+.4*u),y+l*(.55-.5*u),.0026],[x+l*(.8+.35*u),y+l*(.72-.95*u),.0022]]),[.0004,.00055,.00005],i%3?0x3a1f18:0x6d412a,4);
    }
    // Freckles gather over the cheekbone, irregular in size and strength.
    for(let i=0;i<17;i++){
      const x=.016+.046*wave(i+e*7),y=.1135-.021*wave(i*1.7+3+e)-.06*(x-.03)**2,r=.0005+.0007*wave(i+.4);
      s.oval(x*e,y,surface(x*e,y)-.0001,r,r*.85,.0005,wave(i+9)>.5?0xbd7453:0xcd8662,6);
    }
  }
  // Cupid's bow, fuller lower lip and a dark parting between them.
  on([[-.0238,.0702],[-.013,.0726],[-.0048,.0752],[0,.0739],[.0048,.0752],[.013,.0727],[.0238,.0706]],[.0002,.0019,.0026,.0024,.0026,.0019,.0002],0xb9584c,7,.0009);
  on([[-.0195,.0668],[-.0095,.0643],[0,.0634],[.0095,.0643],[.0195,.0671]],[.0002,.003,.0036,.003,.0002],0xd07465,8,.0004);
  on([[-.0248,.0706,.0018],[-.012,.0692,.0042],[0,.0684,.0052],[.012,.0693,.0042],[.0249,.0711,.0018]],[.0002,.0008,.0009,.0008,.0002],0x6b2a25,5);
  on([[-.007,.0632,.0042],[0,.0626,.0044],[.007,.0633,.0042]],[.0002,.0006,.0002],0xf0a797,5);
  fill(0);
  const first=s.p.length,flow=hair(s);fill(255);
  const g=finish(s,glaze,'face'),strand=new Float32Array(s.p.length);
  strand.set(flow,first);g.setAttribute('strand',new T.BufferAttribute(strand,3));
  const sway=new Float32Array(strand.length/3);sway.set(flow.sway,first/3);g.setAttribute('sway',new T.BufferAttribute(sway,1));
  return g;
}

const tints=[0x4f2d21,0x38211b,0x5f3827,0x6d4029,0x43271e,0x573224,0x7a4a2e];
// Over the crown first, then straight down. Measured along the lock itself,
// so a short fringe is just as round on top as the long hair at the back.
function skull(u,top,end){
  const centre=.212,over=.15,drop=max(.004,centre-end),k=over/(over+drop);
  if(u<k){const a=u/k*PI/2;return [sin(a),centre+(top-centre)*cos(a)]}
  return [1,centre-(u-k)/(1-k)*drop];
}
function hair(s){
  const flow=[];flow.sway=[];
  // The dark scalp closes every gap between the locks.
  s.net(40,16,(u,v)=>{
    const a=TAU*u,k=cos(a),front=sat((-k-.25)*1.6),end=mix(.035,.2,front);
    const [rad,y]=skull(v,.302,end),low=1-.3*sat((.12-y)*12);
    return [sin(a)*rad*.099*low,y,cos(a)*rad*.104*low+.012+.004*k,0x3b2118,u*3,v*.4,.8];
  });
  for(let i=0;i<41*17;i++){flow.push(0,-1,0);flow.sway.push(0)}
  const lock=(path,w,flat,tint,seed)=>{
    // An oval section turned to the skull, so locks overlap like tiles.
    const n=path.length,sides=9,axes=path.map((p,j)=>{
      const a=path[max(0,j-1)],b=path[min(n-1,j+1)];
      const t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=1/hypot(...t);for(let i=0;i<3;i++)t[i]*=l;
      const o=[p[0],(p[1]-.17)*.75,p[2]-.012],d=o[0]*t[0]+o[1]*t[1]+o[2]*t[2];
      for(let i=0;i<3;i++)o[i]-=d*t[i];
      const m=1/max(1e-5,hypot(...o));for(let i=0;i<3;i++)o[i]*=m;
      return [o,[t[1]*o[2]-t[2]*o[1],t[2]*o[0]-t[0]*o[2],t[0]*o[1]-t[1]*o[0]],t];
    });
    s.net(sides,n-1,(u,v,j)=>{
      const [o,x]=axes[j],a=TAU*u,c=cos(a)*w[j],h=sin(a)*w[j]*flat,p=path[j];
      const strand=1+.13*sin(a*5+seed*3)+.07*sin(a*9+v*7);
      const crest=exp(-(((v-.36-.05*sin(seed*2))/.13)**2)),tip=sat((v-.7)*3);
      const l=(.42+.5*sat(v*3)+.3*crest*(.35+.65*max(0,sin(a)))+.26*tip)*(sin(a)<-.2?.55:1)*strand;
      return [p[0]+x[0]*c+o[0]*h,p[1]+x[1]*c+o[1]*h,p[2]+x[2]*c+o[2]*h,tint,u+seed,v*.35,l];
    });
    for(const [j,[,,t]] of axes.entries())for(let i=0;i<=sides;i++){flow.push(...t);flow.sway.push(sat((.3-path[j][1])*2.6)*(j/(n-1))**1.7)}
  };
  // [count, lift from the scalp, length, breadth, wave]
  // Broad tresses first, then finer ones between them, then single wisps on top.
  const layers=[[38,.003,1.0,.0215,.45],[36,.009,.97,.0150,.62],[34,.015,.86,.0105,.75],[26,.021,.72,.0070,.9],[22,.026,.93,.0030,1.0]];
  let seed=0;
  for(const [count,lift,length,breadth,curl] of layers)for(let i=0;i<count;i++){
    seed++;
    const r1=wave(seed),r2=wave(seed+.37),r3=wave(seed+.71);
    const a=TAU*(i+.35*r1+(lift?.5:0))/count,k=cos(a),front=sat((-k-.32)*1.9),temple=sat((.34-k)*1.3);
    const end=mix(.302,mix(.012+.026*r2,.106+.02*r2,temple*(1-front)),length)*(1-front)+front*(.166+.026*r2+.012*lift/.017);
    const part=-.024,sweep=front*(.62+.5*r1)*(sin(a)<-.18?-1:1),phase=TAU*r3;
    const path=[],w=[];
    for(let j=0;j<=22;j++){
      const u=j/22,[rad,level]=skull(u,.311+lift*.9,end),y=level+.004*sin(9*u+phase)*u;
      // Hair falls in company: neighbours share a wave and only the tips part.
      const wavy=curl*u*(.075*sin(u*6.4+2.2*sin(a*1.5)+.35*phase)+.030*u*sin(u*11+phase*2));
      const dir=a+wavy+sweep*u*u*.62+.16*sin(phase)*u;
      const puff=1+.030*sin(1.7*a+5*u)*curl+.055*sin(PI*min(1,u*1.05))*(.4+max(0,k))-.03*u*u-(front?.02:0)-.13*u**5*(1-front);
      const R=rad*puff+lift*7*rad;
      path.push([part*(1-rad)+sin(dir)*R*.108,y,.006+cos(dir)*R*.115+.012*k*u+.004]);
      w.push(breadth*(.42+.72*sin(min(1,u*1.18+.16)*PI*.82))*(1-.985*u**(2.6+1.6*r3))*(.80+.40*r2));
    }
    lock(path,w,breadth<.004?.8:.30,tints[Math.floor(r3*tints.length)],seed);
  }
  // Curls that turn out over the collar at the nape and in front of the ears.
  for(let i=0;i<30;i++){
    seed++;const r=wave(seed),a=(i/29*2-1)*1.90+.05*(r-.5),d=sin(a),z=cos(a),path=[],w=[];
    for(let j=0;j<=18;j++){
      const u=j/18,coil=.012*u*u;
      path.push([d*(.103+.017*sin(u*PI*.9)+.008*u)+coil*sin(9*u+r*6),.205-(.135+.055*r)*u+.012*u**4*4*(r>.4?1:.2),
        .01+z*(.112+.018*sin(u*PI)+.012*u)+coil*cos(9*u+r*6)]);
      w.push((.0020+.0066*sin(min(1,u*1.1+.12)*PI*.8))*(.7+.6*r)*(1-.98*u**2.4));
    }
    lock(path,w,.36,tints[(i*3)%tints.length],seed);
  }
  return flow;
}
