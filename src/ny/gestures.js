import * as T from 'three';
import {drift} from '../performance.js';
// Hands that talk. Every gesture is a place in front of the body, a way for the
// fingers to point and a way for the palm to face, all measured on the person
// who makes it. The arm finds its own way there and takes its time.
const {sin,cos,max,min,abs,exp,PI}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x));
// [out to the side, up, forwards, elbow], fingers and palm with the side as x
const G={
  open:[[.13,.225,.265,.20],[-.20,.22,.95],[-.45,.80,.10]],
  self:[[-.035,.355,.150,.34],[-.94,.28,.10],[0,.05,-1]],
  you:[[.055,.300,.385,.12],[-.05,.12,1],[-.35,.85,0]],
  sky:[[.200,.690,.235,.55],[.10,.96,.24],[-.45,.05,.85]],
  down:[[.135,.075,.310,.16],[-.10,-.45,.88],[-.10,-.92,-.35]],
  far:[[.330,.400,.300,.45],[.62,.20,.75],[-.55,.55,.35]],
  small:[[.048,.300,.275,.22],[-.25,.30,.92],[-1,.05,.10],1],
  big:[[.300,.330,.245,.55],[.05,.45,.88],[-.96,.05,.25],1],
  shrug:[[.265,.235,.215,.50],[.55,.12,.80],[-.05,1,.10],1],
  wait:[[.110,.415,.320,.30],[-.08,.98,.12],[0,-.12,1]],
  listen:[[.105,.665,.075,1.0],[-.25,.92,.10],[-.55,0,.80]],
  count:[[.070,.385,.265,.30],[-.12,.98,-.05],[-.15,.05,-.98]],
  paint:[[.150,.420,.330,.40],[-.10,.35,.93],[-.75,-.55,.10]],
  hand:[[.085,.345,.265,.26],[-.30,.85,.40],[-.10,.20,-.97]],
  light:[[.085,.235,.285,.18],[-.25,.05,.96],[-.10,.98,-.10]],
  eyes:[[.055,.640,.195,.62],[-.35,.86,-.20],[-.20,.05,-.97]],
  give:[[.100,.250,.395,.14],[-.05,.02,1],[-.15,.98,0]],
  no:[[.170,.320,.300,.32],[-.15,.55,.82],[-.10,-.45,.88]]
};
// Where the hands are when nothing is being said with them.
const rests=[
  [[[.020,.085,.200,.30],[-.88,-.20,.40],[.05,.15,-.98],1],[[.012,.100,.215,.30],[-.88,-.20,.40],[.05,.15,-.98],1]],
  [[[.215,.015,.045,.85],[-.55,-.80,.15],[.55,-.10,-.80],1],null],
  [[[.150,.010,.105,.45],[-.10,-.95,.28],[-.95,0,-.25],1],null],
  [null,[[.060,.150,.215,.26],[-.70,.05,.70],[-.30,.60,-.72],1]]
];
const beats=[[.0,.0,.0],[-.035,.045,.022],[.075,-.018,-.030],[-.015,-.035,.030],[.045,.030,.010]];
const A_=new T.Vector3(),B_=new T.Vector3(),C_=new T.Vector3(),M_=new T.Matrix4(),Q_=new T.Quaternion();
// Fingers and palm as one turn of the hand, so that it never folds through itself.
const facing=(f,n,q)=>{A_.set(...f).normalize();C_.set(...n).addScaledVector(A_,-A_.dot(C_.set(...n))).normalize();B_.crossVectors(C_,A_);return q.setFromRotationMatrix(M_.makeBasis(A_,B_,C_))};
export function makeGestures(rig,seed){
  const arm=()=>({k:0,p:[0,0,0,.2],v:[0,0,0,0],f:[0,0,1],n:[0,1,0],q:new T.Quaternion(),live:false}),A=[arm(),arm()],aim=[0,0,0,0,0,null,null];let lead=seed%2,beat=0,next=0,last=0,rest=seed*7%4,shift=0,t=0,was=null;
  return {A,get lead(){return lead},tick(p,dt,{speaking,gesture,level=0,size=.8,away=99,leave=false}){
    t+=dt;if(away>26){for(const a of A)a.k=0;return}
    // A new thought, a new place for the hand. It comes down on the loud syllable.
    const loud=level-last;last+=(level-last)*(1-exp(-dt*9));if(speaking&&t>next&&loud>.10){beat++;next=t+.75+.9*abs(sin(beat*12.9+seed));if(beat%4===0&&!gesture)lead=1-lead}
    if(gesture&&gesture.kind!==was)was=gesture.kind;if(!gesture)was=null;if(!speaking&&t>shift){shift=t+9+7*abs(sin(t+seed));rest=(rest+1)%4}
    const big=.72+.38*size;
    for(let i=0;i<2;i++){
      const a=A[i],s=i?1:-1,mine=i===lead;let g=null,k=0,quick=7.5;
      const q=gesture&&gesture.k>.12?G[gesture.kind]:null;
      if(q&&(mine||q[3])){g=q;k=gesture.k;quick=11}
      else if(speaking&&(mine||beat%3===1)){g=G.open;k=mine?.92:.55;quick=8.5}
      else if(!leave){const r=rests[rest][mine?0:1];if(r){g=r;k=.94;quick=4.2}}
      if(g){
        const b=g===G.open?beats[(beat*2+i*3+seed)%5]:beats[0],u=gesture?.u||0,w=g===G.open||q?1:.25,to=[g[0][0]*(q?big:1)+b[0],g[0][1]+b[1],g[0][2]*(q?mix(1,big,.5):1)+b[2],g[0][3]];
        // The stroke: down with the voice, a little life of its own the rest of the time.
        to[1]-=w*(mine?.055:.03)*sat(loud*3.2)*size;to[0]+=.010*w*drift(t*.55,seed*5+i);to[1]+=.010*w*drift(t*.47,seed*5+i+9);to[2]+=.008*w*drift(t*.51,seed*5+i+4);
        if(q){if(gesture.kind==='no')to[0]+=.075*sin(u*8.5)*exp(-u*1.1);if(gesture.kind==='paint'){to[0]+=.045*sin(u*5);to[1]+=.035*cos(u*4.1)}if(gesture.kind==='count')to[1]+=.028*abs(sin(u*5.2))*exp(-u*.8);if(gesture.kind==='wait')to[1]-=.03*abs(sin(u*4))*exp(-u);if(gesture.kind==='shrug')to[1]+=.03*smooth(u*4)*(1-smooth((u-.7)*3))}
        if(!a.live){a.live=true;for(let j=0;j<4;j++){a.p[j]=to[j]*(j===1?.4:1);a.v[j]=0}facing(g[1],g[2],a.q)}
        const m=max(1,Math.ceil(dt*70)),e=dt/m;for(let j=0;j<4;j++)for(let c=0;c<m;c++){a.v[j]+=e*(quick*quick*(to[j]-a.p[j])-1.55*quick*a.v[j]);a.p[j]+=e*a.v[j]}
        // The wrist arrives after the arm.
        const l=1-exp(-dt*quick*.8);a.q.slerp(facing(g[1],g[2],Q_),l);A_.set(1,0,0).applyQuaternion(a.q).toArray(a.f);A_.set(0,0,1).applyQuaternion(a.q).toArray(a.n)
      }
      a.k+=(k-a.k)*(1-exp(-dt*(k>a.k?5.5:3.6)));if(a.k<.01){a.live=false;continue}
      const drag=a.v;aim[0]=s*a.p[0];aim[1]=a.p[1];aim[2]=a.p[2];aim[3]=a.p[3];aim[5]=[s*(a.f[0]-.10*drag[0]),a.f[1]-.16*drag[1],a.f[2]-.05*drag[2]];aim[6]=[s*a.n[0],a.n[1],a.n[2]];
      rig.hold(i,aim,smooth(a.k*1.04));
    }
  }};
}
