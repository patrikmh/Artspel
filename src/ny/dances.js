// What people do when a band plays at midnight. Everything follows the beat of
// whatever is playing: the weight goes from one shoe to the other, the knees
// give, and the arms do what arms did in 1943.
const {sin,cos,min,max,abs,PI,floor,exp}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x)),mod=(a,n)=>((a%n)+n)%n;
// Each dance writes the body into out and says where hands and shoes want to be.
// aim: [out, up, forward, elbow], fingers, palm with out as x.
const P={in_:[[-.25,.55,.80],[-1,.05,.0]],fore:[[-.15,.15,.98],[-.85,-.45,.0]],up:[[-.05,1,.10],[-.55,.0,.80]],flat:[[0,.05,1],[0,-1,.05]],wall:[[0,1,.03],[-1,0,0]]};
const dances={
  // Step, touch, step, touch. Everybody can do this one.
  boogie(c){const {b,out,big}=c,s=-cos(PI*(b-.08)),k=floor(b+.22),q=mod(k,4),d=cos(2*PI*b);
    out[19]+=.058*s*big;out[20]+=.10*s*big;out[21]-=(.030+.020*d)*big;out[0]+=.09+.02*d;out[1]-=.16*s*big;out[2]-=.05*s*big;out[3]+=.05*d-.04;out[4]+=.10*s;out[5]+=.07*s*big;out[23]=.9;
    c.spots=[[q<2?-.01:-.085,q===1?.10:0,0],[q<2?.085:.01,q===3?.10:0,0]];c.heel(q===1?0:q===3?1:-1,.30);
    c.hand(0,[.165,.135+.055*s*big,.235+.075*s*big,.34],P.fore,'hook');c.hand(1,[.165,.135-.055*s*big,.235-.075*s*big,.34],P.fore,'hook')},
  // Kick forward, kick back, and the arms the other way.
  charleston(c){const {b,out,big}=c,k=floor(b+.25),q=mod(k,4),f=mod(b+.25,1),s=cos(PI*b*.5),d=cos(2*PI*b),up=sin(PI*sat(f*1.15));
    out[21]-=.034+.024*d;out[0]+=.13+.07*sin(PI*b*.5);out[1]+=.22*s*big;out[20]-=.12*s;out[3]+=.06*d-.10;out[4]-=.14*s;out[2]+=.04*sin(PI*b);out[19]+=(q<2?.030:-.030)*big;out[23]=1;
    // One: the left goes ahead. Two: the right kicks. Three: it goes back. Four: the left taps behind.
    c.spots=[[0,q===1?.26:q===2?-.15:q===3?-.15:-.05,0],[0,q===0?.10:q===1?.08:q===2?.06:-.22,0]];
    c.lift[0]=q===1?.15*up*big:0;c.lift[1]=q===3?.07*up*big:0;c.heel(q===3?1:-1,.45);
    c.hand(0,[.17,.20-.05*s,.14+.20*s*big,.42],P.fore,'soft');c.hand(1,[.17,.20+.05*s,.14-.20*s*big,.42],P.fore,'soft')},
  // No curves. He practised this one alone, in front of the picture.
  ruler(c){const {b,out}=c,k=floor(b+.16),f=smooth(mod(b+.16,1)*4.2),q=mod(k,4),odd=mod(k,2),d=max(0,1-mod(b,1)*3);
    for(const i of [1,2,4,5,20])out[i]*=.15;out[0]=-.015;out[3]-=.09+.02*d;out[21]-=.006+.012*d;out[19]=(odd?-1:1)*.018*f+(odd?1:-1)*.018*(1-f);out[4]=(mod(floor(b/8),2)?-.5:.5)*smooth(mod(b,8)*3);out[23]=.45;
    const sq=[[0,0],[.13,0],[.13,.13],[0,.13]],n=sq[q],m=sq[mod(k-1,4)];c.spots=[odd?[m[0],m[1],0]:[n[0],n[1],0],odd?[n[0],n[1],0]:[m[0],m[1],0]];c.quick=.15;
    const hi=[.175,.500,.215,.20],lo=[.175,.165,.335,.20],t=(a,b_)=>a.map((v,i)=>mix(v,b_[i],f));
    c.stiff=true;c.hand(0,odd?t(lo,hi):t(hi,lo),odd===1?(f>.5?P.wall:P.flat):(f>.5?P.flat:P.wall),'flat');c.hand(1,odd?t(hi,lo):t(lo,hi),odd===1?(f>.5?P.flat:P.wall):(f>.5?P.wall:P.flat),'flat')},
  // For whoever has danced enough in his life, and still would not miss it.
  sway(c){const {b,out,big}=c,s=-cos(PI*(b-.05)/2),d=cos(PI*b),snap=max(0,1-mod(b+1,2)*4);
    out[19]+=.050*s*big;out[20]+=.06*s;out[2]-=.07*s*big;out[5]+=.09*s;out[1]+=.08*s;out[21]-=.014+.008*d;out[3]+=.05*max(0,-d)-.03;out[23]=.7;
    c.heel(s>0?0:1,.16*abs(s));const y=.10+.05*snap;
    c.hand(0,[.215,y+.10,.20,.45],P.in_,snap>.3?'one':'pinch');c.hand(1,[.215,y+.06,.19,.45],P.in_,snap>.3?'one':'pinch')},
  // Two and four.
  clap(c){const {b,out,big}=c,f=mod(b-1,2),near=max(exp(-f*7),smooth((f-1.55)/.45)),s=-cos(PI*(b-.05)),d=cos(2*PI*b);
    out[19]+=.036*s*big;out[21]-=.016+.012*d;out[0]+=.05;out[2]-=.03*s;out[3]+=.06*near-.05;out[5]+=.05*s;out[23]=1;const gap=mix(.14,.036,near),y=.335+.02*near;
    c.heel(s>0?0:1,.18*abs(s)*big);c.hand(0,[gap,y,.275,.40],P.in_,'flat');c.hand(1,[gap,y-.012,.285,.40],P.in_,'flat')},
  // A hand in the air for the new year.
  cheer(c){const {b,out,big,side}=c,d=cos(2*PI*b),p=sin(PI*mod(b,1)),s=-cos(PI*b),a=side>0?1:0;
    out[21]+=-.026*(1-p)+.016*p*big;out[0]-=.05;out[3]-=.24+.04*d;out[19]+=.03*s;out[5]+=.06*s;out[1]+=(a?-1:1)*.14;out[23]=1;c.mouth=.35+.30*p;
    c.heel(-1,0);c.both=.16*p*big;c.hand(a,[.145,.93+.07*p*big,.10,.55],P.up,'open');c.hand(1-a,[.20,.50+.05*p,.20,.55],P.up,'soft')}
};
export const steps=Object.keys(dances);
// The beat never jumps: when another tune begins, the dancers find it in a bar.
export function pulse(){let t=0;return {get beat(){return t},tick(dt,now,rate=2.1){t+=dt*rate;if(now==null)return;let d=now-t;d-=4*Math.round(d/4);t+=d*(1-exp(-dt*3))}}}
export function makeDances({beat}){
  const list={};
  const begin=p=>p.dancing??={k:0,at:p.clock,b0:p.index*.37%1,hands:[0,1].map(()=>({a:null,f:null,n:null,fingers:'soft'})),heel:[0,0],side:p.index%2?1:-1,doing:null};
  const pass=(p,s)=>{const dt=min(.1,max(0,p.clock-s.at));s.at=p.clock;return dt};
  for(const name of steps)list[name]=({p,out})=>{
    const s=begin(p),dt=pass(p,s);if(s.name!==name){s.name=name;for(const h of s.hands)h.w=6}const old=p.def.build.age>.62,c={b:beat()-.045*(p.index%3),out,big:old?.66:1,side:s.side,lift:[0,0],spots:null,quick:.19,tip:[0,0],mouth:0,both:0,fingers:[null,null],heel(i,a){if(i<0)return;const t=.5-.5*cos(2*PI*beat());this.tip[i]=a*(.35+.65*(1-t))},
      hand(i,a,[f,n],g){const h=s.hands[i],q=i?1:-1,F=[q*f[0],f[1],f[2]],N=[q*n[0],n[1],n[2]];if(!h.a){h.a=[...a,...F,...N];h.v=h.a.map(()=>0);h.w=9}h.w+=((this.stiff?25:18)-h.w)*(1-exp(-dt*2.2));const to=[...a,...F,...N],m=Math.ceil(dt*120)||1,e=dt/m;for(let j=0;j<10;j++)for(let q=0;q<m;q++){h.v[j]+=e*(h.w*h.w*(to[j]-h.a[j])-1.7*h.w*h.v[j]);h.a[j]+=e*h.v[j]}this.fingers[i]=g}};
    dances[name](c);s.k=min(1,s.k+dt*2.6);p.tip??=[0,0];for(let i=0;i<2;i++)p.tip[i]+=((c.tip[i]+c.both)*smooth(s.k)-p.tip[i])*(1-exp(-dt*18));
    p.by={still:true,quick:c.quick,spots:c.spots};
    return s.doing={own:true,e:smooth(s.k),mood:name==='ruler'?'joy':c.mouth?'laugh':'joy',mouth:c.mouth,puff:0,jump:0,fingers:c.fingers,turns:[0,0],feet:c.lift,aim:s.hands.map(({a},i)=>a?[(i?1:-1)*a[0],a[1],a[2],a[3],0,a.slice(4,7),a.slice(7)]:null),free:2};
  };
  // Whoever stops dancing lets the hands down first.
  list.none=({p})=>{const s=p.dancing;if(!s||!s.doing)return null;const dt=pass(p,s);s.k=max(0,s.k-dt*2.4);for(let i=0;i<2;i++)p.tip[i]*=exp(-dt*10);if(s.k<=0){s.doing=null;for(const h of s.hands)h.a=null;return null}return {...s.doing,e:smooth(s.k),feet:[0,0],mouth:s.doing.mouth*s.k}};
  return list;
}
