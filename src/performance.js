import {reachTo} from './reach.js';
// The acting layer above the gait: weight, breath, attention and small habits.
// Everything advances in simulation time and stays deterministic, so a slow
// software frame and a fast display arrive at the same pose.
const {sin,cos,exp,min,max,abs,PI,floor,ceil}=Math;
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=x=>sat(x)**2*(3-2*sat(x));
const noise=n=>{const x=sin(n*127.1+31.7)*43758.5453;return x-floor(x)};

// An underdamped spring. Unlike an ease it carries momentum past the goal
// and settles back, which is what reads as mass.
export function spring(frequency,damping){
  let x=0,v=0;
  return {
    get value(){return x},get velocity(){return v},
    reset(a=0){x=a;v=0},
    kick(a){v+=a},
    to(goal,dt){
      const n=max(1,ceil(dt*120)),h=dt/n;
      for(let i=0;i<n;i++){
        v+=h*(frequency*frequency*(goal-x)-2*damping*frequency*v);x+=h*v;
      }
      return x;
    }
  };
}

// Smooth noise: wanders like a person does, and never repeats on the beat.
export const drift=(x,seed=0)=>{
  const i=floor(x),f=x-i,u=f*f*f*(f*(6*f-15)+10);
  return mix(noise(i+seed*57.3),noise(i+1+seed*57.3),u)*2-1;
};
export const habits=['glance','scarf','shoulders','sky','hair','hands','strap','hip','stretch','ground','neck','yawn','dust','tiptoe','warm','hum','chin','shade','heel'];
// The same reach as in the village, for longer arms that point the other way.
function reach(x,y,z,splay,wx){const [a,b,c,d]=reachTo(-x+.196,y-1.375,z,1,-splay,.309,.255);return [-a,-b,c,-d,0,wx]}
// Left arm in a mirrored frame: shoulder x, y, z, elbow x, z and wrist x.
export const poses={
  scarf:[.704,-.731,-.23,2.371,0,.12],hair:[1.662,-.658,-.748,1.794,.005,.25],
  hands:[.295,-.677,-.321,2.034,.006,.2],strap:[-.158,-.767,-.382,2.17,.06,.1],
  yawn:reach(.015,1.555,.20,.55,.1),dust:reach(.175,1.0,.20,.2,.35),warm:reach(.045,1.50,.225,.25,-.1),chin:reach(.03,1.475,.205,.15,-.2),shade:reach(.055,1.725,.19,.95,-.25),
  hip:[-1.181,-.338,-.99,2.198,.002,-.5],neck:[2.349,-.706,-.99,2.347,.003,.1]
};

export function makePerformance(){
  const pitch=spring(9.5,.42),bank=spring(8,.5),dip=spring(13,.46),whirl=spring(7.2,.34);
  const poise=spring(3.1,.82),headLead=spring(15,.78),gazeX=spring(34,.9),gazeY=spring(34,.9);
  const drag=[0,1].map(()=>({last:0,wrist:spring(17,.4),elbow:spring(21,.55)}));
  const side=spring(5.2,.9);
  const all=[side,pitch,bank,dip,whirl,poise,headLead,gazeX,gazeY,...drag.flatMap(d=>[d.wrist,d.elbow])];
  const state={pitch:0,bank:0,dip:0,whirl:0,poise:0,head:0,breath:0,effort:0,closed:0,
    gazeX:0,gazeY:0,rest:0,swing:1,habit:'',act:0,late:0,last:0,flip:1,look:0,arm:[1,1],lag:[0,0],tempo:0};
  let air=0,blinkAt=2.4,blinks=0,look=0,lookAt=0,clock=0,previousLead=0;
  const fade=spring(11,1);let dropped=false,begin=1.6,length=3,recent=['',''],pick=0,going=0,lookOn=2.2,lookOff=0,lookTo=0;
  function reset(){
    for(const s of all)s.reset();
    for(const d of drag)d.last=0;
    Object.assign(state,{pitch:0,bank:0,dip:0,whirl:0,poise:0,head:0,effort:0,rest:0,habit:'',act:0});
  }
  // Closing takes a third of the time it takes the lid to open again.
  function lid(){
    const u=clock-blinkAt;
    if(u<0)return 0;
    if(u<.07)return smooth(u/.07);
    if(u<.11)return 1;
    if(u<.29)return 1-smooth((u-.11)/.18);
    blinks++;
    // An occasional double blink, otherwise two to six seconds apart.
    blinkAt=clock+(noise(blinks)>.84?.12:2+4.2*noise(blinks+.5));
    return 0;
  }
  function advance(dt,{speed,drive,turn,run,motion,calm,lead=0,free=0}){
    clock+=dt;
    state.pitch=pitch.to(-.125*drive*calm,dt);
    state.bank=bank.to(turn*sat(speed/3.4)*calm,dt);
    state.dip=dip.to((.034*max(0,-drive)+.011*max(0,drive))*calm,dt);
    state.whirl=whirl.to(turn,dt);
    state.head=headLead.to(lead,dt);
    // Running leaves the walker short of breath for a while after the stop.
    state.effort=mix(state.effort,sat(run*1.15),1-exp(-dt/(run>.35?4.5:6.5)));
    air+=dt*(1.92+2.75*state.effort);
    // The inhalation is shorter than the exhalation, with a rest at the end.
    state.breath=calm*sin(air+.42*cos(air))*(1+1.35*state.effort);
    state.swing=1+calm*.1*drift(clock*.42,1);
    for(let i=0;i<2;i++){
      state.arm[i]=1+calm*.2*drift(clock*.55,2+i);
      state.lag[i]=calm*.17*drift(clock*.48,5+i);
    }
    state.tempo=drift(clock*.5,8);
    // On the way somewhere the traveller looks about: a shop, a frame, the sky.
    going=motion>.6?going+dt:0;
    if(going===0){lookTo=0;lookOn=1.4+2.2*noise(look+4);lookOff=0}
    else if(!lookTo&&going>lookOn){
      lookTo=(noise(look+11)>.5?1:-1)*(.3+.36*noise(look+12));lookOff=going+.7+1.3*noise(look+13);
    }else if(lookTo&&going>lookOff){lookTo=0;lookOn=going+1.8+4.6*noise(look+14)}
    state.look=side.to(lookTo*calm*(1-.45*run)*(1-sat(abs(lead)*3)),dt);
    state.rest=motion<.12?state.rest+dt:0;
    // Put the weight on one leg and hold it there before changing over.
    const hold=floor(state.rest/4.7),leg=(hold%2?-1:1)*(.72+.28*noise(hold+3));
    state.poise=poise.to((1-motion)*leg,dt);
    // Do not catch the lids halfway down as the painting comes to rest.
    if(state.rest>1.35&&state.rest<3&&clock<blinkAt)blinkAt=max(blinkAt,clock+3.1-state.rest);
    // The lids also fall as the eyes jump to a new heading.
    if(abs(lead)>.55&&abs(previousLead)<=.55&&blinkAt-clock>.4)blinkAt=clock+.03;
    previousLead=lead;
    state.closed=lid();
    // Eyes jump and rest. They do not slide from side to side.
    if(clock>lookAt){look++;lookAt=clock+.45+1.9*noise(look+.2)}
    const wide=.35+.65*(1-motion);
    state.gazeX=gazeX.to(calm*wide*(noise(look)*2-1)*.0019-.0024*sat(abs(lead)*2)*Math.sign(lead),dt);
    state.gazeY=gazeY.to(calm*wide*(noise(look+.7)*2-1)*.0009,dt);
    // Small habits when nobody asks for anything.
    if(state.habit){
      // Setting off in the middle of a gesture lets the hand fall on the way.
      if(state.rest===0||free<.5)dropped=true;
      if(clock>begin+length*1.12||(dropped&&fade.value<.004)){
        state.habit='';begin=clock+1.1+3.4*noise(pick+.9);
      }
    }else if(state.rest===0)begin=clock+1.5+1.6*noise(floor(clock*3));
    else if(clock>begin&&calm===1&&free>.8){
      do{state.habit=habits[floor(noise(++pick*1.37+7)*habits.length)]}while(recent.includes(state.habit));
      recent=[recent[1],state.habit];length=2.5+1.9*noise(pick+.3);state.flip=noise(pick+.6)>.5?1:-1;
      begin=clock;dropped=false;fade.reset(1);
    }
    // The shoulder starts, the elbow follows and the hand arrives last.
    const q=(clock-begin)/length,kept=sat(fade.to(dropped?0:1,dt));
    const envelope=q=>state.habit?smooth(q/.3)*smooth((1-q)/.34)*kept:0;
    state.act=envelope(q);state.late=envelope(q-.045);state.last=envelope(q-.09);
    return state;
  }
  // The forearm and hand trail behind the upper arm and swing through late.
  function follow(i,angle,dt,amount){
    const d=drag[i],speed=dt>0?min(9,max(-9,(angle-d.last)/dt)):0;
    d.last=angle;
    return {elbow:d.elbow.to(-.021*speed*amount,dt),wrist:d.wrist.to(-.052*speed*amount,dt)};
  }
  return {state,advance,follow,reset};
}

// Turn with inertia. The rotation gathers speed and eases out, instead of
// starting at full rate the moment a new direction is given.
export function steer(root,delta,dt,rate=15){
  // A large turn on the spot takes a few steps and about a second.
  if(rate<12)rate=max(4.6,rate-1.6*abs(delta)-.5*abs(root.userData.veer||0));
  const n=max(1,ceil(dt*120)),h=dt/n;
  let v=root.userData.veer||0,left=delta,moved=0;
  if(abs(v)>14)v=0;
  for(let i=0;i<n;i++){v+=h*(rate*rate*left-2*rate*v);left-=h*v;moved+=h*v}
  root.userData.veer=v;root.rotation.y+=moved;
}
