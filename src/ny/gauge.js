import {walk,jog} from '../allures.js';
import {curves,moment} from '../curves.js';
// How recorded people walk and jog, for the two who walk all night. For a speed:
// how often a foot comes down and how long it stays. For a moment in the stride:
// where a foot is, seen from the hips, and what the hips and shoulders do.
// Lengths are those of a person of height one, and forward is towards +z.
const {min,max,sqrt,sin,cos,exp,abs}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x)),clamp=(x,a,b)=>min(b,max(a,x));
const LEG=.82;
// Nobody lowers a shoe by a tenth of a degree. Flat is flat.
const flat=a=>{const q=sqrt(a*a+.0036)-.06;return a<0?-q:q};
export function makeGauge({SOLE,over}){
  const W=curves(walk),J=curves(jog),wave=new Float64Array(30),o=[0,0,0],low=walk.range[0];
  let beat_=0;const g={rate:1,stance:.6,reach:.3,run:0,size:1,short:1,k:0,body:{}},spot={x:0,z:0,up:0,q:0};
  const both=(k,size=g.size)=>(g.run<1?(1-g.run)*W.read(k,wave,0,size):0)+(g.run>0?g.run*J.read(k,wave,0,size):0);
  // Above two metres a second walking costs more than it gives. Nobody changes
  // back and forth on the edge, and nobody is half way for long.
  let trot=false,x_=0,v_=0;
  g.trot=(v,edge,dt)=>{trot=v>(trot?edge-.2:edge);const far=x_-trot,pull=(v_+15*far)*dt,fade=exp(-15*dt);x_=+trot+(far+pull)*fade;v_=(v_-15*pull)*fade;return clamp(x_,0,1)};
  // v in metres a second, h the height, gain how quickly it is changing.
  g.set=(v,h,run,gain,short,going,dt,late=0)=>{
    const leg=LEG*h,unit=sqrt(9.81*leg),beat=sqrt(leg/9.81),plan=v+.2*max(0,min(3,gain)),u=plan/unit;W.at(u);J.at(u);g.run=run;g.short=short;
    const walked=walk.period[0]*max(u,.15)**walk.period[1]*beat,jogged=(jog.period[0]+jog.period[1]*clamp(u,...jog.range))*beat;
    // Slower than any recorded stroll: the same walk with shorter steps.
    g.size=u<low?sat(u*max(u,.15)**walk.period[1]/low**(1+walk.period[1])):1;
    // Whoever brakes takes shorter steps, not slower ones, and is soon down on both feet.
    g.rate=beat_=max(mix(1/walked,1/jogged,run)/short,beat_*exp(-dt*(gain<-.5&&going?.4:9)));g.stance=mix(clamp(walk.duty[0]+walk.duty[1]*u,.53,.645),clamp((.60+.07*(plan-2.2))/(max(plan,1.6)*jogged),.25,.33),run);
    // A shoe that is being left behind hurries the next step along.
    g.rate*=1+1.6*smooth((late-.05)/.27);
    g.reach=max(.12,v/h*g.stance/(2*g.rate));g.k+=((going?smooth((v+.12)/.5):0)-g.k)*(1-exp(-dt*(going?11:7)));return g;
  };
  // The place a shoe belongs to on the ground, how far above it is, and how it leans.
  g.foot=phase=>{
    moment(wave,phase);const q=-flat(both('pitch',mix(.55,1,g.size))),mean=both('ff',0);over(q,o);
    spot.q=q;spot.z=(mean+(both('ff')-mean)*g.short+mix(.012,.014,g.run))*LEG-o[0];spot.x=.55*LEG*(both('fx')-mix(.055,.06,g.run));
    spot.up=max(0,SOLE+both('fy',1)*LEG-o[1])*mix(.35,1,g.size);return spot;
  };
  g.pose=phase=>{
    moment(wave,phase);const b=g.body,calm=mix(.5,1,g.size);
    // The hips first. They hang two hundredths above the joints of the legs.
    b.x=both('px',1)*LEG*mix(.75,1,g.run);b.z=both('pz',1)*LEG;b.hip=SOLE+(both('py',calm*mix(.9,1,g.run))+mix(.0188,.010,g.run))*LEG+.02;
    b.yaw=-1.1*both('pyaw',calm);b.list=both('plist',calm);b.tip=-both('pelX',1);
    // The shoulders go against them, and the head stays with the street.
    const turn=-1.1*both('syaw',calm),roll=1.2*both('sroll',calm);b.twist=turn-b.yaw;b.tilt=roll-b.list;b.bend=both('lean',1)-b.tip;b.face=-.9*turn;b.level=-.8*roll;return b;
  };
  return g;
}
