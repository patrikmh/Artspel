import * as T from 'three';
import {walk,jog} from './allures.js';
import {curves,moment} from './curves.js';
// How a person walks, from a slow stroll to a half run. The movements are not
// invented: allures.js holds the strides of some sixty recorded walks and jogs,
// written as smooth curves of the speed. Here they are given to somebody with
// boots, and the boots are given to the ground.
const {sin,cos,hypot,PI,min,max,abs,atan2,sqrt,acos,exp,log,pow,floor}=Math;
const clamp=(a,b,c)=>min(c,max(b,a)),sat=a=>clamp(a,0,1),mix=(a,b,u)=>a+(b-a)*u;
const smooth=u=>sat(u)**2*(3-2*sat(u)),wrap=a=>atan2(sin(a),cos(a));
// Two long bones of equal length and a boot: heel, ball and the toes in front.
const leg=.846,half=.091,sole=.118,heel=.075,ball=.128,toes=.065,supple=.5;
const unit=sqrt(9.81*leg),beat=sqrt(leg/9.81),straight=.9985*leg,stand=.959;
// A boot on its heel, flat, on the ball with the toes left behind, and last of
// all on the tip of the toes: how high the ankle is and how far it has moved
// from the place where it stood.
function roll(a,out){
  if(a>=0){out.y=sole*cos(a)+heel*sin(a);out.z=sole*sin(a)+heel*(1-cos(a));out.bend=0;return out}
  const e=-a,b=supple*(1-exp(-e/supple*1.25))/(1-exp(-1.25*2.3)),bend=min(e,min(supple,b)),t=e-bend;
  out.y=toes*sin(t)+ball*sin(e)+sole*cos(e);
  out.z=-ball-toes+toes*cos(t)+ball*cos(e)-sole*sin(e);
  out.bend=bend;return out;
}
// Nobody lowers a boot by a tenth of a degree. Flat is flat.
const rest=a=>{const q=sqrt(a*a+.0036)-.06;return a<0?-q:q};

// On the way to a goal without a jerk, even if the goal moves. most: the
// highest speed of the change.
function makeEase(){
  let x=0,v=0;
  const ease=(goal,k,dt,most=Infinity)=>{
    const far=x-goal,pull=(v+k*far)*dt,fade=exp(-k*dt),next=goal+(far+pull)*fade;
    v=(v-k*pull)*fade;if(abs(next-x)>most*dt){x+=clamp(next-x,-most*dt,most*dt);v=clamp(v,-most,most)}else x=next;
    return x;
  };
  ease.to=a=>{x=a;v=0};
  return ease;
}

// The walker is not equally tall in every painting. Everything is worked out in
// her own measure and given to the world in the measure of the body.
export function makeDemarche(root,body,legs){
  const size_=body.scale;
  const state={feet:legs.map(()=>new T.Vector3()),plant:0,planted:0,bend:[0,0],going:false,jog:0,stance:.6,
    water:0,deck:0,gust:0,watch:0,reach:0,grade:0,drive:0,calm:1,poise:0,tempo:0,ahead:0,tip:0,
    tug:0,tugFoot:1,mired:-1,air:0,sink:0,leap:0,sit:0};
  const W=curves(walk),J=curves(jog),wave=new Float64Array(20);
  const marks=legs.map(()=>({x:0,z:0,yaw:0,toe:0,up:0,bend:0,rise:0,known:false,down:false,
    gx:0,gz:0,ga:0,vx:0,vz:0,lx:0,lz:0,sx:0,sz:0,hx:0,hz:0,sets:false,ph:0,from:0,u:0,fold:0,extra:0,tuck:0,land:0,near:false,free:false,
    held:false,go:-1,ax:0,az:0,aa:0,fx:0,fz:0,fa:0,fade:1,up0:0,toe0:0,haste:0,pace:0,kx:0,kz:0,wx:0,wz:0,caught:false,
    was:[0,0,1],now:[0,0,1],px:0,py:0,pz:0,rot:new T.Quaternion(),normal:new T.Vector3(0,1,0)}));
  const q=new T.Euler(),turnout=new T.Quaternion(),tilt=new T.Quaternion(),m=new T.Matrix4();
  const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),D=new T.Vector3(),centre=new T.Vector3(),foot={y:0,z:0,bend:0};
  const carriage=()=>({pelvis:new T.Euler(0,0,0,'YXZ'),chest:new T.Euler(0,0,0,'YXZ'),shift:0,x:0,z:0,arms:[0,1].map(()=>({turn:new T.Quaternion(),bend:0}))});
  const figure={weight:0,fresh:true,first:-1,rate:1,speed:0,...carriage()},held=carriage();
  const hope=makeEase(),change=makeEase();let swift=0,seam=0,mode=null,jolt=0,drop=0,lastY=0,tick=0,going=false,trot=false,plan=0,size=1,reach=1,quiet=0,vel=0,turnFirst=1,seed=20270101;
  const chance=()=>{seed=Math.imul(seed,48271)>>>0;seed%=2147483647;return seed/2147483647*2-1};
  function reset(){
    for(const a of marks){a.known=a.down=a.held=a.free=a.near=false;a.go=-1;a.extra=a.up=a.toe=a.rise=a.tuck=0;a.normal.set(0,1,0)}
    going=trot=false;mode=null;plan=quiet=vel=jolt=drop=seam=swift=0;hope.to(0);change.to(0);figure.weight=0;
    state.jog=state.water=state.deck=state.gust=state.watch=state.reach=state.grade=state.drive=state.poise=state.tip=state.air=state.sit=state.tug=0;
    state.calm=1;state.stance=.6;
  }
  // Ignore discontinuities such as the drop from the bridge to the pond.
  function sample(env,x,z){
    if(!env?.ground)return 0;
    const c=cos(root.rotation.y),s=sin(root.rotation.y),p=root.position;x*=size_.x;z*=size_.z;
    const h=(env.ground(p.x+c*x+s*z,p.z+c*z-s*x)-p.y)/size_.y;
    return abs(h)<.46?h:0;
  }
  const both=(k,i,a=size)=>{const g=state.jog;return (g<1?(1-g)*W.read(k,wave,i,a):0)+(g>0?g*J.read(k,wave,i,a):0)};
  function prepare(env,s,dt){
    tick=dt;
    const ahead=env?.heading===undefined?0:env.heading-root.rotation.y;
    state.ahead=clamp(wrap(ahead),-.95,.95);
    const follow=(a,b,k)=>mix(a,b,1-exp(-dt*k));
    state.water=follow(state.water,+!!env?.wet,8);
    state.deck=follow(state.deck,+!!env?.bridge,7);
    state.gust=follow(state.gust,clamp(env?.wind||0,-1,1),6);
    state.calm=env?.reduced?.26:1;
    state.reach=follow(state.reach,sat(env?.reach||0)*(1-smooth((s-.14)/1.3)),8);
    quiet=s<.20?quiet+dt:0;
    state.watch=follow(state.watch,state.water*smooth((quiet-.3)/1.4)*(1-state.reach),4);
    state.grade=follow(state.grade,clamp((sample(env,0,-.28)-sample(env,0,.28))/.56,-.44,.44),12);
    vel=follow(vel,s,6);state.drive=follow(state.drive,clamp((s-vel)*.56,-1,1),10);
    // People plan their steps for the speed they are on their way to, but they
    // do not change their minds in the middle of one.
    const told=env?.pace!==undefined,wish=told?env.pace:s;
    swift=follow(swift,s,18);plan=max(0,swift+hope(.35*(wish-s),22,dt,7));
    if(!going)going=told?wish>.05||s>.7:s>.18;
    else if(told?wish<.05&&s<.36:s<.12)going=false;
    state.going=going;
    // Short legs have to hurry where long ones stroll.
    const felt=plan*sqrt(size_.y)/size_.z;
    // Above two metres a second walking costs more than it gives.
    trot=trot?felt>1.84:felt>2.06;
    state.jog=clamp(change(+trot,14,dt),0,1);if(abs(state.jog-trot)<.002)change.to(state.jog=+trot);
    const u=felt/unit,low=walk.range[0],long=sqrt(size_.y);W.at(u);J.at(u);
    const walkT=walk.period[0]*pow(max(u,.15),walk.period[1])*beat,jogT=(jog.period[0]+jog.period[1]*max(u,jog.range[0])+.49*max(0,u-jog.range[1]))*beat;
    // Faster than any recorded jog, the steps get longer rather than quicker.
    // Slower than any recorded stroll: the same walk with shorter steps.
    size=u<low?sat(u*pow(max(u,.15),walk.period[1])/(low*pow(low,walk.period[1]))):1;
    reach=1-.15*state.water-.05*state.deck-.5*max(0,-state.grade)-.75*max(0,state.grade);
    // Pulling up she still finishes her step in time.
    const f=max(mix(1/walkT,1/jogT,state.jog)/reach/long,wish<.05?.85:0);
    // A running foot stays down for about as long as the leg can follow it.
    state.stance=mix(clamp(walk.duty[0]+walk.duty[1]*u,.53,.645),clamp((.60+.07*(felt-2.2))/(max(felt,1.6)*jogT),.25,.33),state.jog);
    // A boot that is being left behind hurries the next step along.
    let behind=0;for(const a of marks)if(going&&a.down&&a.near)behind=max(behind,a.gz);
    const hurry=1+1.6*smooth((behind-.05)/.28);
    figure.weight=follow(figure.weight,going?smooth((s+.12)/.5):0,going?11:7);
    return going?f*hurry*(1+.02*state.calm*state.tempo):0;
  }
  // The foot that is furthest behind goes first. It is already on its way.
  function begin(phase){
    if(!going){figure.fresh=true;return phase}
    if(!figure.fresh)return phase;
    figure.fresh=false;
    const c=cos(root.rotation.y),s=sin(root.rotation.y),z=marks.map(a=>a.known?c*(a.z-root.position.z)+s*(a.x-root.position.x):0);
    let i=abs(z[0]-z[1])>.05?+(z[1]>z[0]):turnFirst;turnFirst=1-i;
    const ph=state.stance+.2*(1-state.stance);
    // Hardly stopped and off again: hips, shoulders and arms take the new beat
    // from where they are.
    seam=0;
    if(figure.weight>.02){
      seam=1;for(const k of ['pelvis','chest'])held[k].copy(figure[k]);for(const k of ['shift','x','z'])held[k]=figure[k];
      held.arms.forEach((a,i)=>{a.turn.copy(figure.arms[i].turn);a.bend=figure.arms[i].bend});
    }
    for(const [j,a] of marks.entries()){a.held=a.free=a.near=false;a.go=-1;a.ph=0;a.down=j!==i;a.extra=a.toe}
    figure.first=i;
    return (ph+.5*i)%1;
  }
  function contact(phase,next,s){
    if(going&&floor(2*phase)!==floor(2*next)){
      state.plant++;state.planted=floor(2*next)%2;return true;
    }
  }
  const beatAt=phase=>moment(wave,phase);
  // Where a boot is during the stride, seen from the walker.
  const N={x:0,z:0,yaw:0,toe:0,up:0};
  function nominal(i){
    const side=i*2-1,g=state.jog,toe=rest(both('pitch',i,mix(.55,1,size)));
    roll(toe,foot);
    const mean=both('ff',i,0);
    N.toe=toe;N.z=-(mean+(both('ff',i)-mean)*reach+mix(.012,.014,g))*leg-foot.z;
    N.x=side*(mix(.064,.048,g)+.55*leg*(both('fx',i)-mix(.055,.06,g))+.012*state.water);
    N.yaw=-side*mix(.085,.05,g);
    N.up=max(0,sole+both('fy',i,1)*leg-foot.y)*mix(.35,1,size);
    return N;
  }
  const local=(a,c,s,p)=>{const dx=a.x-p.x,dz=a.z-p.z;X.set((c*dx-s*dz)/size_.x,0,(c*dz+s*dx)/size_.z);return X};
  const put=(a,x,z,c,s,p)=>{x*=size_.x;z*=size_.z;a.x=p.x+c*x+s*z;a.z=p.z+c*z-s*x};
  // At rest each boot owns its place on the ground. When the body has turned
  // or come to a halt ahead of it, one foot at a time is picked up and set down.
  function standing(a,other,side,c,s){
    const free=sat((-side*state.poise-.35)*2.2)*state.calm;state.free??=[0,0];const ix=side>0?1:0;
    if(abs(free-state.free[ix])>.55)state.free[ix]=free;
    const loose=state.free[ix],p=root.position,now=root.rotation.y,yaw=now+.62*state.ahead,x=side*(.098+.034*loose)*size_.x,z=(.037*side-.115*loose)*size_.z,out=-side*(.10+.22*loose);
    c=cos(yaw);s=sin(yaw);
    const rx=p.x+c*x+s*z,rz=p.z+c*z-s*x;
    if(!a.held){
      a.held=true;a.go=-1;
      if(a.known){
        a.ax=a.x;a.az=a.z;a.aa=a.yaw;a.up0=a.up;a.toe0=a.toe;a.fade=0;a.kx=a.kz=0;
        // Caught in the air or already on its toes: finish that step from
        // exactly where the boot is.
        if(a.up>.006||a.toe<-.16){
          a.go=0;a.caught=a.up>.03;a.pace=0;a.haste=.5;a.fx=a.ax;a.fz=a.az;a.fa=a.aa;
          const v=min(1,2.6/max(.01,hypot(a.wx,a.wz)));a.kx=a.wx*v*.26;a.kz=a.wz*v*.26;
        }
      }
      else{a.ax=rx;a.az=rz;a.aa=yaw+out;a.up0=a.toe0=0;a.fade=1}
    }
    if(a.go<0&&ix!==state.mired&&(other.go<0||other.go>.72)){
      const miss=hypot(a.ax-rx,a.az-rz)+.21*abs(wrap(yaw+out-a.aa));
      const next=other.held?hypot(other.ax-(p.x-c*x-s*z),other.az-(p.z-c*z+s*x))+.21*abs(wrap(yaw-other.aa)):0;
      if(miss>.05&&miss>=next){a.go=0;a.caught=false;a.pace=chance();a.haste=sat(miss*2.4-.25);a.kx=a.kz=0;a.fx=a.ax;a.fz=a.az;a.fa=a.aa}
    }
    a.fade=min(1,a.fade+tick/.28);
    const left=1-smooth(a.fade);
    let up=a.up0*left,toe=a.toe0*left;
    if(a.go>=0){
      a.go=min(1,a.go+tick/(.36+.05*a.pace-.11*a.haste));
      const u=smooth(a.go),carry=a.go*(1-a.go)**3,arc=16*(a.go*(1-a.go))**2;
      a.ax=mix(a.fx,rx,u)+a.kx*carry;a.az=mix(a.fz,rz,u)+a.kz*carry;a.aa=a.fa+wrap(yaw+out-a.fa)*u;
      const high=sat(hypot(a.fx-rx,a.fz-rz)*3.2+.5*abs(wrap(yaw-a.fa)));
      up+=arc*(a.caught?.008:.018+.045*high);
      toe-=arc*(1-a.go)*(a.caught?0:.3+.75*high);
      if(a.go===1)a.go=-1;
    }
    a.x=a.ax;a.z=a.az;a.yaw=a.aa;a.toe=toe;a.up=up;a.tuck*=exp(-14*tick);
  }
  // In the air one knee drives up and the other leg trails; on the way down both
  // feet reach for the ground. On a chair both soles are on the floor, in front
  // of the knees' own place.
  function adrift(a,i,side,c,s,p){
    const set=(q,x,z,up,toe,yaw)=>{
      const l=local(a,c,s,p);put(a,mix(l.x,x,q),mix(l.z,z,q),c,s,p);a.up=mix(a.up,up,q);a.toe=mix(a.toe,toe,q);
      a.yaw=root.rotation.y+mix(wrap(a.yaw-root.rotation.y),yaw,q);a.held=false;a.extra=a.tuck=a.rise=0;
    };
    const f=state.sink,lead=i===state.leap;
    if(state.air>.002){set(state.air,side*.085,lead?mix(-.25,-.17,f):mix(.36,.13,f),lead?mix(.43,.10,f):mix(.27,.05,f),lead?mix(-.12,.12,f):mix(-.85,-.22,f),-side*.05);a.gx=a.gz=a.ga=a.vx=a.vz=0}
    if(state.sit>.002)set(state.sit,side*.082,-.27-.03*side,0,0,-side*.1);
  }
  function pose(env,phase){
    const c=cos(root.rotation.y),s=sin(root.rotation.y),p=root.position,g=state.jog,w=figure.weight,f=state.stance;
    beatAt(phase);
    // The pelvis first. It rolls and turns over the standing leg.
    const calm=mix(.5,1,size),pelvis=figure.pelvis;
    pelvis.set(w*both('pelX',1),w*mix(1.25,1.1,g)*both('pyaw',1,calm),w*mix(1.35,1.1,g)*both('plist',1,calm)+(1-w)*.11*state.poise+.8*(state.tip||0));
    figure.x=w*both('px',1)*leg;figure.z=-w*both('pz',1)*leg;
    seam=max(0,seam-tick/.26);const old=smooth(seam);
    if(old){pelvis.set(mix(pelvis.x,held.pelvis.x,old),mix(pelvis.y,held.pelvis.y,old),mix(pelvis.z,held.pelvis.z,old));for(const k of ['x','z'])figure[k]=mix(figure[k],held[k],old)}
    const height=sole+(both('py',1,calm*mix(.84,1,g))+mix(.0188,.010,g))*leg-.03*state.water*(1-g)-.010*abs(state.grade);
    body.position.x+=figure.x;body.position.z+=figure.z;
    body.position.y+=w*(height-stand)-.088*state.reach-.027*state.watch;
    turnout.setFromEuler(pelvis);
    for(let i=0;i<2;i++){const hip=legs[i].hip;hip.position.set((i*2-1)*half,0,0).applyQuaternion(turnout);hip.position.y+=stand}
    let limit=Infinity;
    for(let i=0;i<2;i++){
      const a=marks[i],side=i*2-1,ph=(phase+.5*i)%1,ox=a.x,oz=a.z,was=a.known;
      // A boot that has left the ground is on its way until its next step begins.
      if(ph<a.ph-.5)a.free=false;if(ph>=f)a.free=true;a.ph=ph;const down=!a.free;
      if(!going)standing(a,marks[1-i],side,c,s);
      else{
        beatAt(-.5*i);const land=nominal(i).z;beatAt(phase);
        const n=nominal(i);a.land=land;
        if(down){
          if(!a.down||!was){
            // The moment of contact lies a little back in time.
            a.down=true;a.up=0;
            const back=was?min(ph,.2)/max(.3,figure.rate||1)*figure.speed:0;
            beatAt(-.5*i);const e=nominal(i),x=e.x+.011*state.calm*a.now[0],z=e.z+.016*state.calm*a.now[1]+back;
            put(a,x,z,c,s,p);a.yaw=root.rotation.y+e.yaw;
            beatAt(phase);nominal(i);
          }
          a.tuck=0;a.extra*=exp(-9*tick);a.up*=exp(-22*tick);a.toe=n.toe+a.extra;
          local(a,c,s,p);
          const gx=X.x-n.x,gz=X.z-n.z;
          if(tick>0&&a.near){a.vx=clamp((gx-a.gx)/tick,-1.6,1.6);a.vz=clamp((gz-a.gz)/tick,-1.6,1.6)}
          if(tick>0&&a.near){a.sx=(X.x-a.lx)/tick;a.sz=(X.z-a.lz)/tick}
          a.near=true;a.lx=X.x;a.lz=X.z;a.gx=gx;a.gz=gz;a.ga=wrap(a.yaw-root.rotation.y-n.yaw);
          // The boot turns on its ball rather than twist the knee.
          const twist=wrap(a.yaw-root.rotation.y);
          if(abs(twist)>.7){
            const yaw=root.rotation.y+clamp(twist,-.7,.7);
            a.x+=ball*size_.z*(sin(yaw)-sin(a.yaw));a.z+=ball*size_.z*(cos(yaw)-cos(a.yaw));a.yaw=yaw;
          }
        }else{
          const sets=figure.first===i,leaves=a.down||!was;
          if(leaves){a.down=a.sets=false;a.sill=-Infinity;a.from=ph;a.was=a.now;a.now=[chance(),chance(),1+.12*state.calm*chance()]}
          if(sets){a.from=ph;a.sets=true;figure.first=-1;local(a,c,s,p);a.hx=X.x;a.hz=X.z}
          const rate=max(.3,figure.rate),u=a.u=sat((ph-a.from)/(1-a.from)),h=(1-u)**2*(1+2*u),left=(1-a.from)/rate,k=u*(1-u)**2*left;
          // Whoever lets go too soon, or slows down while the foot is in the air,
          // still has the whole of the swing to do.
          const early=a.from<f;if(early){beatAt(mix(f,1,u)-.5*i);nominal(i);beatAt(phase)}
          if(sets||leaves&&early){
            // What has to be made up for is all of it.
            local(a,c,s,p);a.gx=X.x-n.x;a.gz=X.z-n.z;a.vx=a.vz=0;a.ga=wrap(a.yaw-root.rotation.y-n.yaw);a.extra=a.toe-n.toe;
            if(!sets&&a.near){
              const x=n.x,z=n.z;beatAt(mix(f,1,.02)-.5*i);nominal(i);const t=.02*left;
              a.vx=clamp(a.sx-(n.x-x)/t,-3,3);a.vz=clamp(a.sz-(n.z-z)/t,-6,6);beatAt(mix(f,1,u)-.5*i);nominal(i);beatAt(phase);
            }
          }
          // The very first step grows out of the place where the foot stood, however
          // quickly the stride gets longer.
          if(a.sets){a.gx=a.hx-n.x;a.gz=a.hz-n.z}
          if(leaves)a.near=false;
          const x=n.x+a.gx*h+a.vx*k+.011*state.calm*a.now[0]*smooth(u);
          let z=n.z+a.gz*h+a.vz*k+.016*state.calm*a.now[1]*smooth(u);
          // The print that waits ahead. The boot slows down before it gets there.
          const spot=a.land+.016*state.calm*a.now[1]-figure.speed*left*(1-u),far=z-spot;
          const slow=mix(.3,.08,state.jog);if(far>0&&far<slow)z=mix(z,spot+far*pow(far/slow,.45),smooth((u-.35)/.3));
          put(a,x,z,c,s,p);a.yaw=root.rotation.y+n.yaw+a.ga*h+.25*state.ahead*smooth(u)*(1-smooth((u-.8)/.2));
          a.extra*=exp(-7*tick);a.toe=n.toe+a.extra;
          // A heel comes down at a slant. It does not skim the ground.
          const least=mix(.024,.05,state.jog),lift=.5*(n.up+least+sqrt((n.up-least)**2+.0003)),near=1-sat((1-u)/.3);
          a.up=(lift*a.now[2]+(.055*state.water+.02*state.deck)*sin(PI*u))*smooth(u/.09)*(1-near*near);
          // See the step before the boot meets it.
          const under=sample(env,x,z),ahead=sample(env,x,min(z,spot));
          // A leg that was left behind in a turn is drawn in, not dragged along.
          a.tuck=.085*sin(PI*u)**2*smooth(hypot(a.gx,a.gz)/.16);
          if(!(a.sill>-1e9)){a.sill=p.y+under;a.way=max(.05,z-spot)}
          const line=mix(a.sill-p.y,ahead,sat(1-(z-spot)/a.way));
          a.up+=min(max(0,ahead-under),max(0,1.8*(line-under)-.03));
        }
      }
      if(state.tug&&i===state.tugFoot&&!going){a.toe-=.72*state.tug;a.up+=.03*state.tug}
      if(state.air>.002||state.sit>.002)adrift(a,i,side,c,s,p);
      if(tick>0&&was){a.wx=(a.x-ox)/tick;a.wz=(a.z-oz)/tick}
      a.known=true;
      place(env,a,i,c,s,p,down&&going&&state.air<.5,ph/f);
      const hip=legs[i].hip,y=a.py-hip.position.y,r=hypot(a.px-hip.position.x-body.position.x,a.pz-hip.position.z-body.position.z);
      const most=y+sqrt(max(0,straight*straight-r*r));
      // Towards the end of a step the heel gives way, not the whole body. The
      // foot on its way down begins to draw the hips with it before it lands.
      limit=min(limit,most+(!going?a.go<0?0:.3*(1-smooth((a.go-.5)/.5)):down?.3*smooth((ph/f-.55)/.3):.3*(1-smooth((a.u-.55)/.45))));
    }
    // Relax the pelvis as a unit where a leg would otherwise overextend.
    limit=max(limit,body.position.y-(going?.075+.35*abs(state.grade):.24));
    const over=body.position.y-limit,high=body.position.y;if(over>-.02)body.position.y=limit-.0032*log(1+exp(-over/.0032));
    // They sink at once and rise again in their own time.
    drop=max(high-body.position.y,drop*exp(-tick*16));body.position.y=high-drop;
    // Out of reach is out of reach: then the boot lets go before its time.
    for(let i=0;i<2;i++){
      const a=marks[i],h=legs[i].hip.position,b=body.position;
      if(going&&a.down&&(phase+.5*i)%1>.12&&hypot(a.px-h.x-b.x,a.py-h.y-b.y,a.pz-h.z-b.z)>straight+.018)a.free=true;
    }
    // Between walking and standing the hips take a moment to agree.
    if(mode!==going){jolt=mode===null||abs(lastY-body.position.y)>.4?0:lastY-body.position.y;mode=going}
    jolt*=exp(-tick*11);body.position.y+=jolt;lastY=body.position.y;
    for(let i=0;i<2;i++)bendLeg(marks[i],legs[i],i);
    // A group's own scale affects its children, never its translation.
    body.position.multiply(size_);
    trunk();
  }
  // From the print on the ground to the ankle above it.
  function place(env,a,i,c,s,p,down,u){
    local(a,c,s,p);const x=X.x,z=X.z,yaw=wrap(a.yaw-root.rotation.y),hip=legs[i].hip;
    const fore=sample(env,x,z-.113),aft=sample(env,x,z+.113),hx=sample(env,x+.063,z)-sample(env,x-.063,z);
    // Half on a step is on the step. Only a slope tilts the sole.
    const edge=abs(fore-aft)>.125,h=edge?max(fore,aft,sample(env,x,z)):sample(env,x,z);
    const pitch=edge?0:Math.atan((fore-aft)/.226),bank=clamp(Math.atan(hx/.126),-.43,.43);
    a.rot.setFromEuler(q.set(pitch,0,bank,'ZXY'));
    a.normal.set(0,1,0).applyQuaternion(a.rot);
    tilt.setFromEuler(q.set(0,yaw,0,'YXZ'));a.rot.multiply(tilt);
    const set=toe=>{roll(toe,foot);D.set(0,foot.y,foot.z).applyQuaternion(a.rot);a.px=x+D.x;a.py=h+a.up+a.rise+D.y;a.pz=z+D.z;a.bend=foot.bend};
    const short=()=>hypot(a.px-hip.position.x-body.position.x,a.py-hip.position.y-body.position.y,a.pz-hip.position.z-body.position.z)-straight;
    set(a.toe);
    // Late in the step the heel leaves the ground before the knee is pulled straight.
    const far=down&&u>.35&&a.toe<.02?short():-1;
    if(far>-.0012){
      // As quickly as a calf can do it, and only where it is of any help.
      let lo=a.toe,hi=max(-1.15,a.toe-min(.5,11*tick));set(hi);
      if(short()<far-.0004){
        for(let k=0;k<9;k++){const mid=.5*(lo+hi);set(mid);if(short()>-.0012)lo=mid;else hi=mid}
        const t=mix(a.toe,hi,smooth((u-.35)/.12));a.extra+=t-a.toe;a.toe=t;
      }
      set(a.toe);
    }
    // Where the ground breaks, a heel or a tip of the toes finds its own height.
    let rise=0;
    if(down&&!edge&&abs(a.toe)>.02){D.set(0,0,a.toe>0?heel:-ball-toes*sat((-a.toe-a.bend)/.02)).applyQuaternion(a.rot);rise=clamp(sample(env,x+D.x,z+D.z)-h-D.y,-.05,.05)*sat(abs(a.toe)/.12)}
    a.rise+=(rise-a.rise)*(1-exp(-tick*32));
    a.rot.multiply(tilt.setFromEuler(q.set(a.toe,0,0,'YXZ')));state.bend[i]=a.bend;
  }
  function bendLeg(a,{hip,knee,ankle},i){
    D.set(a.px-hip.position.x-body.position.x,a.py-hip.position.y-body.position.y,a.pz-hip.position.z-body.position.z);
    // A free leg stretches softly and never snaps straight.
    const d=D.length(),far=straight-a.tuck,full=a.down&&going||!going&&a.tuck<.001?min(d,straight):d<far-.05?d:far-.007*log(1+exp((far-d)/.007));let bend=acos(full/leg);D.multiplyScalar(1/d);
    // There is a limit to how fast a knee can fold, but the ground comes first.
    if(going&&!a.down||a.go>=0){const most=8.5*tick+1-smooth((a.up-.01)/.04);bend=clamp(bend,a.fold-most,a.fold+most)}
    a.fold=bend;
    // The knee points between the toes and the way the hips are turned.
    const yaw=.55*wrap(a.yaw-root.rotation.y)+.4*figure.pelvis.y-(i*2-1)*.03;
    X.set(-sin(yaw),0,-cos(yaw));X.crossVectors(D,X).normalize();
    Y.copy(D).applyAxisAngle(X,bend).negate();Z.crossVectors(X,Y);
    hip.quaternion.setFromRotationMatrix(m.makeBasis(X,Y,Z));
    knee.rotation.set(-2*bend,0,0);
    ankle.quaternion.copy(hip.quaternion).multiply(knee.quaternion).invert().multiply(a.rot);
  }
  // Shoulders against hips, and arms that are left to swing.
  function trunk(){
    const g=state.jog,w=figure.weight,calm=mix(.55,1,size),u=plan;
    figure.chest.set(-w*(mix(.014+.022*sat((u-.6)/1.2),.155+.01*(u-3),g)+both('lean',1)),w*mix(1.3,1.05,g)*both('syaw',1,calm),w*mix(1.5,1.15,g)*both('sroll',1,calm)+(state.tip||0));
    figure.shift=w*.44*Math.tan(both('side',1,calm));
    for(let i=0;i<2;i++){
      const side=i*2-1,sw=both('aswing',i,calm),ab=both('aabd',i,calm)+mix(.085,.06,g)+(i?.20:.05)*.5*(-sw+sqrt(sw*sw+.03)),fs=both('fswing',i,calm),fa=both('fabd',i,calm)+mix(.05,.10,g);
      Y.set(-side*sin(ab),cos(ab)*cos(sw),cos(ab)*sin(sw));
      Z.set(side*sin(fa),-cos(fa)*cos(fs),-cos(fa)*sin(fs));
      const arm=figure.arms[i];arm.bend=acos(clamp(-Y.dot(Z),-1,1));
      X.crossVectors(Y,Z).negate();
      // Almost straight there is no telling which way an elbow points.
      const k=smooth((arm.bend-.06)/.2);X.normalize().multiplyScalar(k);X.x+=1-k;X.addScaledVector(Y,-X.dot(Y)).normalize();
      D.crossVectors(X,Y);arm.turn.setFromRotationMatrix(m.makeBasis(X,Y,D));
    }
    const old=smooth(seam),{chest}=figure;
    if(old){
      chest.set(mix(chest.x,held.chest.x,old),mix(chest.y,held.chest.y,old),mix(chest.z,held.chest.z,old));figure.shift=mix(figure.shift,held.shift,old);
      figure.arms.forEach((a,i)=>{a.turn.slerp(held.arms[i].turn,old);a.bend=mix(a.bend,held.arms[i].bend,old)});
    }
  }
  function report(){
    for(let i=0;i<2;i++){
      const a=marks[i],ankle=legs[i].ankle,b=a.bend,t=max(0,-a.toe-b);
      ankle.updateWorldMatrix(true,false);
      // The heel, the ball or the tip: whichever carries the weight.
      let y=-sole,z=-.059;
      if(a.toe>0)z=mix(z,heel,sat(a.toe/.02));
      else{z=mix(z,-ball,sat(-a.toe/.02));const k=sat(t/.02);y+=k*toes*sin(b);z-=k*toes*cos(b)}
      state.feet[i].set(0,y,z).applyMatrix4(ankle.matrixWorld);
    }
  }
  function impression(time){
    const i=state.planted;
    centre.set(0,-sole,-.059).applyMatrix4(legs[i].ankle.matrixWorld);
    return {time,side:i,x:centre.x,z:centre.z,angle:root.rotation.y};
  }
  return {state,prepare,begin,pose,reset,contact,report,impression,figure,marks,pacing(rate,speed){figure.rate=rate;figure.speed=speed/size_.z}};
}
