import * as T from 'three';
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
// Music through a door gets into one foot first.
const listen=c=>{const k=c.walk?0:c.near;if(k<.1)return;c.heel(1,.20*k);c.out[3]+=.045*k*cos(2*PI*c.b);c.out[19]+=.010*k*cos(PI*c.b)};
// What hands do while nothing happens. t is the time since it began.
const waits={
  // Deep in the pockets, shoulders up, and now and then up on the toes.
  pockets(c){const {out,t}=c,w=c.walk,look=sin(t*.37+c.seed)*.6+.4*sin(t*.83+c.seed*2),rock=w||c.near>.2?0:max(0,sin(t*.52+c.seed))**6;listen(c);
    out[25]+=.32;out[3]+=.07;out[4]+=w?0:.42*look;out[1]+=w?0:.07*look;out[0]+=.025;out[21]+=.016*rock;if(rock>.02)c.heel(-1,0);c.both=.30*rock;
    for(let i=0;i<2;i++)c.hand(i,[.166,-.052+.006*sin(t*1.1+i),.072,.62],[[-.32,-.94,.10],[-.95,.28,.10]],'soft')},
  // The scarf is pulled up, and given a tug to see that it stays.
  scarf(c){const {out,t}=c,up=smooth(t*1.6)*(1-smooth((t-3.1)*1.5)),tug=max(0,sin((t-1.1)*5.2))*up*(t>1.1&&t<2.9?1:0);out[3]-=.16*up-.10*tug;out[0]-=.02*up;out[4]+=.10*sin(t*1.3)*up;out[25]+=.25*tug;
    for(let i=0;i<2;i++)c.hand(i,[mix(.17,.085,up),mix(.12,.415-.03*tug,up),mix(.16,.150,up),.55],[[-.55,.70,.42],[-.35,.10,-.93]],'pinch')},
  // Warm breath in two cold hands, and then they are rubbed.
  blow(c){const {out,t}=c,near=smooth(t*1.5)*(1-smooth((t-2.5)*1.8)),rub=smooth((t-2.6)*2)*(1-smooth((t-4.6)*2)),r=sin(t*19)*rub;out[3]+=.20*near+.05;out[0]+=.05*near;out[25]+=.30*near;c.mouth=.30*near*smooth((t-.9)*4);
    const y=mix(.30,.468,near),z=mix(.235,.205,near);for(let i=0;i<2;i++)c.hand(i,[.036,y+(i?1:-1)*.012*r,z+(i?-1:1)*.016*r,.50],[[-.28,.92,-.12],[-.86,-.10,-.45]],near>.5?'cup':'flat')},
  // He straightens his glasses. They were straight.
  glasses(c){const {out,t}=c,up=smooth(t*1.9)*(1-smooth((t-1.9)*1.7)),push=smooth((t-.7)*6)*(1-smooth((t-1.25)*4));out[3]+=.05*up-.07*push;out[4]-=.06*up;c.hand(0,[mix(.15,.038,up),mix(.10,.492+.008*push,up),mix(.18,.205-.012*push,up),.55],[[-.20,.95,-.22],[-.30,.15,-.94]],'one')},
  // One eye shut, a thumb at arm's length: the street is measured.
  measure(c){const {out,t}=c,up=smooth(t*1.5)*(1-smooth((t-4.2)*1.5)),step=Math.floor(max(0,t-1.1)/.9)%3;out[3]-=.05*up;out[5]+=.10*up;out[4]-=.05*up;out[1]-=.10*up;out[0]-=.03*up;c.hand(0,[mix(.18,.045+.045*(step-1),up),mix(.06,.515,up),mix(.16,.430,up),.30],[[-.55,.20,.60],[-.35,.35,-.70]],'fist')},
  // A hand where the song is.
  heart(c){const {out,t}=c,b=sin(t*1.3);out[3]+=.10+.03*b;out[5]+=.07;out[0]-=.01;out[20]+=.02*sin(t*.7);c.hand(0,[-.030,.285+.004*b,.150,.50],[[-.90,.42,.10],[-.05,.05,-1]],'flat')},
  // Hands on the back, a step back in the mind: how does it look from here?
  behind(c){const {out,t}=c,l=sin(t*.6+c.seed);listen(c);out[0]-=.03;out[3]-=.03;out[5]+=.12*l;out[4]+=.10*sin(t*.31);out[20]+=.04*l;const r=smooth((t-.58)*1.7)*(1-c.going);for(let i=0;i<2;i++)c.hand(i,[mix(.245,.030,r),mix(-.07,-.015+i*.03,r),mix(-.075,-.185,r),mix(.34,.60,r)],[[mix(-.10,-.75,r),mix(-.97,-.55,r),mix(.10,-.20,r)],[mix(-.95,.10,r),-.10,mix(.05,-1,r)]],'hook')}
};
export const spans={pockets:[9,15],scarf:[4.4,4.4],blow:[5.4,5.4],glasses:[3.0,3.0],measure:[5.6,5.6],heart:[6,10],behind:[8,13]};
export const steps=Object.keys(dances);
// The beat never jumps: when another tune begins, the dancers find it in a bar.
export function pulse(){let t=0;return {get beat(){return t},tick(dt,now,rate=2.1){t+=dt*rate;if(now==null)return;let d=now-t;d-=4*Math.round(d/4);t+=d*(1-exp(-dt*3))}}}
// Fingers along x and the palm along z.
const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),M=new T.Matrix4(),turn=(q,fx,fy,fz,nx,ny,nz)=>{X.set(fx,fy,fz).normalize();Z.set(nx,ny,nz).addScaledVector(X,-X.dot(Y.set(nx,ny,nz)));if(Z.lengthSq()<1e-6)Z.set(-X.y,X.x,0);Z.normalize();Y.crossVectors(Z,X);return q.setFromRotationMatrix(M.makeBasis(X,Y,Z))};
export function makeDances({beat,near=()=>0}){
  const list={};
  const begin=p=>p.dancing??={k:0,at:p.clock,b0:p.index*.37%1,hands:[0,1].map(()=>({a:null,f:null,n:null,fingers:'soft'})),heel:[0,0],side:p.index%2?1:-1,doing:null};
  // Something else had the arms for a while: then this begins from where they are.
  const pass=(p,s)=>{const d=p.clock-s.at;s.at=p.clock;if(d>.4){s.k=0;for(const h of s.hands)h.a=null;return 1/60}return min(.1,max(0,d))};
  for(const name of [...steps,...Object.keys(waits)])list[name]=({p,out})=>{
    const s=begin(p),dt=pass(p,s),quiet=waits[name];if(s.name!==name){s.name=name;s.since=0;s.going=0;for(const h of s.hands)h.w=6}s.since=(s.since||0)+dt;const old=p.def.build.age>.62,c={b:beat()-.045*(p.index%3),t:s.since,near:near(),going:s.going||0,walk:(p.motion||0)>.3,seed:p.index*1.7,out,big:old?.66:1,side:s.side,lift:[0,0],spots:null,quick:.19,tip:[0,0],mouth:0,both:0,fingers:[null,null],heel(i,a){if(i<0)return;const t=.5-.5*cos(2*PI*beat());this.tip[i]=a*(.35+.65*(1-t))},
      hand(i,a,[f,n],g){const h=s.hands[i],q=i?1:-1;turn(h.to??=new T.Quaternion(),q*f[0],f[1],f[2],q*n[0],n[1],n[2]);if(!h.a){h.a=[...a];h.v=[0,0,0,0];h.w=9;h.q=h.to.clone();h.p=h.to.clone()}h.w+=((this.stiff?25:quiet?10.5:18)-h.w)*(1-exp(-dt*2.2));const m=Math.ceil(dt*120)||1,e=dt/m;for(let j=0;j<4;j++)for(let q=0;q<m;q++){h.v[j]+=e*(h.w*h.w*(a[j]-h.a[j])-1.7*h.w*h.v[j]);h.a[j]+=e*h.v[j]}
        // The hand turns over a ball, never through its own wrist.
        const r=1-exp(-dt*h.w*1.15);h.p.slerp(h.to,r);h.q.slerp(h.p,r);this.fingers[i]=g}};
    (quiet||dances[name])(c);s.k=min(1,s.k+dt*(quiet?1.9:2.6));p.tip??=[0,0];for(let i=0;i<2;i++)p.tip[i]+=((c.tip[i]+c.both)*smooth(s.k)-p.tip[i])*(1-exp(-dt*18));
    p.by=quiet?null:{still:true,quick:c.quick,spots:c.spots};
    return s.doing={own:true,e:smooth(s.k),mood:quiet?name==='measure'||name==='behind'?'curious':'calm':name==='ruler'?'joy':c.mouth?'laugh':'joy',mouth:c.mouth,puff:0,jump:0,fingers:c.fingers,turns:[0,0],feet:c.lift,aim:s.hands.map(({a,q},i)=>a?[(i?1:-1)*a[0],a[1],a[2],a[3],0,X.set(1,0,0).applyQuaternion(q).toArray(),X.set(0,0,1).applyQuaternion(q).toArray()]:null),free:2};
  };
  // Whoever stops dancing lets the hands down first.
  list.none=({p,out})=>{const s=p.dancing;if(!s||!s.doing)return null;
    // From the back the hands come home the way they went, round the side.
    if(s.name==='behind'&&s.k>.2&&!(s.going>.98)&&p.clock-s.at<.4){s.going=min(1,(s.going||0)+2.4*min(.1,max(0,p.clock-s.at)));return list.behind({p,out})}
    const dt=pass(p,s);s.k=max(0,s.k-dt*2.4);for(let i=0;i<2;i++)p.tip[i]*=exp(-dt*10);if(s.k<=0){s.doing=null;for(const h of s.hands)h.a=null;return null}return {...s.doing,e:smooth(s.k),feet:[0,0],mouth:s.doing.mouth*s.k}};
  return list;
}
