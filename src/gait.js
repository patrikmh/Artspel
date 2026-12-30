import * as T from 'three';
const {sin,cos,hypot,PI,min,max,abs,atan2}=Math;
const clamp=(a,b,c)=>min(c,max(b,a)),sat=a=>clamp(a,0,1);
const blend=(a,b,u)=>a+(b-a)*u;
const step=u=>sat(u)**2*(3-2*sat(u));
// Zero slope and curvature at both ends, higher in the first half.
const hump=(u,early)=>16*(u*(1-u))**2*(1+early*(.5-u));
// A minimum without a corner. The pelvis settles into a long step.
const soft=(a,b,k=.014)=>min(a,b)-k*Math.log(1+Math.exp(-abs(a-b)/k));
const legLength=.846,sole=.118;

// Target the soles first. A stance is locked in world coordinates, so
// the body may change speed and turn independently of a weighted boot.
export function makeGait(root,body,legs){
  const marks=legs.map(()=>({x:0,z:0,locked:false,wx:0,wz:0,wa:0,known:false,held:false,flex:0,up:0,toe:0,up0:0,toe0:0,fade:1,caught:false,vx:0,vz:0,kx:0,kz:0,was:[0,0,0,1],now:[0,0,0,1],swinging:false,ax:0,az:0,aa:0,go:-1,fx:0,fz:0,fa:0,rot:new T.Quaternion(),normal:new T.Vector3(0,1,0)}));
  const q=new T.Euler(),foot=new T.Quaternion(),centre=new T.Vector3();
  const state={feet:legs.map(()=>new T.Vector3()),plant:0,planted:0,
    water:0,deck:0,gust:0,watch:0,reach:0,grade:0,drive:0,bend:[0,0],calm:1,stance:.6,stride:0,poise:0,tempo:0,ahead:0,halt:0,tug:0,tugFoot:1};
  let vel=0,quiet=0,tick=0,seed=20261229;
  const chance=()=>{seed=Math.imul(seed,48271)>>>0;seed%=2147483647;return seed/2147483647*2-1};
  function reset(){
    for(const a of marks){a.locked=a.known=a.held=false;a.go=-1;a.normal.set(0,1,0)}
    state.water=state.deck=state.gust=state.watch=state.reach=state.grade=state.drive=state.poise=state.halt=0;
    state.calm=1;state.stance=.6;state.stride=vel=quiet=0;
  }
  // Solve in the skeleton's coordinates. The walker is shorter in the snow
  // and changes proportions continuously in the dream. Ignore discontinuities
  // such as the drop from the bridge to the garden pond.
  function sample(env,x,z){
    if(!env?.ground)return 0;
    const c=cos(root.rotation.y),s=sin(root.rotation.y),p=root.position;
    x*=body.scale.x;z*=body.scale.z;
    const h=(env.ground(p.x+c*x+s*z,p.z+c*z-s*x)-p.y)/body.scale.y;
    return abs(h)<.46?h:0;
  }
  function prepare(env,s,dt){
    tick=dt;
    // Braking hard or standing: the feet stop belonging to the stride. They
    // are given back to it gently once the traveller sets off again.
    state.halt=s<.18||(s<.8&&state.drive<-.22)?1:max(0,state.halt-dt*5.5);
    const ahead=env?.heading===undefined?0:env.heading-root.rotation.y;
    state.ahead=clamp(atan2(sin(ahead),cos(ahead)),-.95,.95);
    const follow=(a,b,k)=>blend(a,b,1-Math.exp(-dt*k));
    state.water=follow(state.water,+!!env?.wet,8);
    state.deck=follow(state.deck,+!!env?.bridge,7);
    state.gust=follow(state.gust,clamp(env?.wind||0,-1,1),6);
    state.calm=env?.reduced ? .26 : 1;
    state.reach=follow(state.reach,sat(env?.reach||0)*(1-step((s-.14)/1.3)),8);
    quiet=s<.20?quiet+dt:0;
    state.watch=follow(state.watch,state.water*step((quiet-.3)/1.4)*(1-state.reach),4);
    state.grade=follow(state.grade,clamp((sample(env,0,-.28)-sample(env,0,.28))/.56,-.44,.44),12);
    vel=follow(vel,s,6);
    state.drive=follow(state.drive,clamp((s-vel)*.56,-1,1),10);
    // One cycle = two steps. The time in support shortens with speed, leaving
    // room for a flight phase. Start and stop with a short gathering step.
    const pace=s/body.scale.z;
    const f=min(2.18,.735+.265*min(2.2,pace)+.134*max(pace-2.2,0)+.32*state.water+.11*state.deck);
    // No two strides are alike. The tempo breathes a little as well.
    const rate=f*(1+.022*state.calm*state.tempo)*sat((.75*s+.25*vel)/.83);
    const reach=clamp(.321+.005*min(5,pace)-.064*state.water-.033*state.deck-.19*abs(state.grade),.219,.367);
    const stance=clamp(2*f*reach/max(.02,pace),.145,.61);
    const stride=min(reach,.5*pace*stance/max(.34,rate));
    state.stance=follow(state.stance,stance,pace>.65?24:8);
    state.stride=follow(state.stride,stride,stride>state.stride?21:13);
    return rate;
  }
  function contact(phase,next,s){
    if(s>.18&&Math.floor(2*phase)!==Math.floor(2*next)){
      state.plant++;
      state.planted=Math.floor(2*next)%2;
      return true;
    }
  }
  // At rest each boot owns its place on the ground. When the body has turned
  // or come to a halt ahead of it, one foot at a time is picked up and set down.
  function standing(a,other,side,c,s,scale){
    // Place the foot for where the body is going to face, not where it is.
    // The leg without the weight goes a little forward, out, and turns its toes.
    const free=sat((-side*state.poise-.35)*2.2)*state.calm;state.free??=[0,0];const ix=side>0?1:0;
    if(abs(free-state.free[ix])>.55)state.free[ix]=free;
    const loose=state.free[ix],p=root.position,now=root.rotation.y,yaw=now+.62*state.ahead,x=side*(.106+.034*loose)*scale.x,z=(.037*side-.115*loose)*scale.z,out=-side*.26*loose;
    c=cos(yaw);s=sin(yaw);
    const rx=p.x+c*x+s*z,rz=p.z+c*z-s*x;
    if(!a.held){
      a.held=true;a.go=-1;
      if(a.known){
        a.ax=a.wx;a.az=a.wz;a.aa=a.wa;a.up0=a.up;a.toe0=a.toe;a.fade=0;a.kx=a.kz=0;
        // Caught in the air: finish that step from exactly where the boot is.
        if(a.up>.006){
          a.go=0;a.caught=true;a.pace=0;a.haste=.6;a.fx=a.ax;a.fz=a.az;a.fa=a.aa;
          const v=min(1,2.6/max(.01,hypot(a.vx,a.vz)));a.kx=a.vx*v*.24;a.kz=a.vz*v*.24;
        }
      }
      else{a.ax=rx;a.az=rz;a.aa=yaw+out}
    }
    const wrap=v=>atan2(sin(v),cos(v));
    if(a.go<0&&(other.go<0||other.go>.72)){
      const miss=hypot(a.ax-rx,a.az-rz)+.21*abs(wrap(yaw+out-a.aa));
      const next=other.held?hypot(other.ax-(p.x-c*x-s*z),other.az-(p.z-c*z+s*x))+.21*abs(wrap(yaw-other.aa)):0;
      if(miss>.05&&miss>=next){a.go=0;a.caught=false;a.pace=chance();a.haste=sat(miss*2.4-.25);a.kx=a.kz=0;a.fx=a.ax;a.fz=a.az;a.fa=a.aa}
    }
    a.fade=min(1,a.fade+tick/.26);
    const left=1-step(a.fade),caught=a.caught;
    let lift=a.up0*left,toe=a.toe0*left;
    if(a.go>=0){
      a.go=min(1,a.go+tick/(.3+.05*a.pace-.11*a.haste));
      const u=step(a.go);
      const carry=a.go*(1-a.go)**3;
      a.ax=blend(a.fx,rx,u)+a.kx*carry;a.az=blend(a.fz,rz,u)+a.kz*carry;a.aa=a.fa+wrap(yaw+out-a.fa)*u;
      const high=sat(hypot(a.fx-rx,a.fz-rz)*3.2+.5*abs(wrap(yaw-a.fa)));
      lift+=hump(a.go,.7)*(caught?.012:.024+.05*high);
      toe-=.62*hump(a.go,1.5)*(1-a.go)*(caught?0:.4+high);
      if(a.go===1)a.go=-1;
    }
    c=cos(now);s=sin(now);
    const dx=a.ax-p.x,dz=a.az-p.z;
    return {x:clamp((c*dx-s*dz)/scale.x,-.42,.42),z:clamp((c*dz+s*dx)/scale.z,-.5,.517),
      yaw:clamp(wrap(a.aa-now),-1.1,1.1),lift,toe};
  }
  function pose(env,phase,motion,run,gait){
    const {stance,stride,water,reach,watch}=state;
    const c=cos(root.rotation.y),s=sin(root.rotation.y),p=root.position;
    const scale=body.scale,hipY=.95-.033*motion-.03*run;
    let limit=Infinity;
    body.position.y-=.088*reach+.027*watch+.014*water*motion;
    for(let i=0;i<2;i++){
      const a=marks[i],side=i*2-1,ph=(phase+.5*i)%1;
      const down=ph<stance,u=down?ph/stance:(ph-stance)/(1-stance);
      const arc=down?0:hump(u,.8);
      // A new landing place, height and turnout are chosen as the foot leaves.
      if(!down&&!a.swinging){
        a.was=a.now;a.now=[.011*chance(),.017*chance(),.05*chance(),1+.13*chance()].map((v,k)=>k<3?v*state.calm:v);
      }
      a.swinging=!down;
      const own=k=>down?a.now[k]:blend(a.was[k],a.now[k],step(u));
      const tilt=(.174+.014*run)*(1-.59*water);
      const push=.48+.24*run-.18*water;
      // Let the heel rise before releasing the toes. The boot folds under
      // the thigh early in the swing and opens out before the next contact.
      // The rotation of push-off runs on into the air before it reverses.
      // End support with a finite angular velocity. Match that velocity
      // on lift-off, spreading heel recovery over the first part of swing.
      const speed=blend(1.55,1.38,run);
      const whip=push*speed*(1-stance)/(.54*stance),tail=max(4,whip*.95);
      const rollPhase=sat((u-.46)/.54);
      let toe=motion*(down?tilt*(1-step(u*2.85))-push*rollPhase**2*(3-speed+(speed-2)*rollPhase):
        blend(-push,tilt,step((u-.1)/.76))-whip*u*(1-u)**tail);
      let lift=motion*arc*own(3)*(.082+.2*run+.082*water);
      const width=.106-.037*run+.019*water+.021*arc*motion;
      let x=side*(width+own(0)*motion);
      // The short continuation at both ends matches the forward speed of
      // the moving body at take-off and just before heel strike.
      const follow=down?0:2*(1-stance)/stance*(u*(1-u)**10-(1-u)*u**10);
      // Running brings the landing closer under the hip. The same
      // adjustment on a descent avoids two abrupt dips at heel strike.
      const offset=clamp(.089*run-.31*state.grade,-.055,.128)*motion;
      let z=(down?2*u-1:cos(PI*u)+follow)*stride+offset+own(1)*motion+.037*(1-motion)*side;
      if(down&&motion>.48&&stride>.105){
        if(!a.locked){
          a.x=p.x+c*x*scale.x+s*z*scale.z;a.z=p.z+c*z*scale.z-s*x*scale.x;a.locked=true;
        }
        const dx=a.x-p.x,dz=a.z-p.z,weight=(1-step((u-.72)/.28))*step((motion-.48)/.25);
        // Release gracefully on a sudden reversal rather than crossing legs.
        x+=clamp((c*dx-s*dz)/scale.x-x,-.052,.052)*weight;
        z+=clamp((c*dz+s*dx)/scale.z-z,-.114,.114)*weight;
      }else a.locked=false;
      const rest=max(1-step((motion-.1)/.42),step(state.halt));
      let heading=-side*own(2)*motion;
      if(rest>0){
        const f=standing(a,marks[1-i],side,c,s,scale);
        x=blend(x,f.x,rest);z=blend(z,f.z,rest);heading=blend(heading,f.yaw,rest);
        lift=blend(lift,f.lift,rest);toe=blend(toe,f.toe,rest);
      }else{a.held=false;a.go=-1}
      if(state.tug&&i===state.tugFoot){toe-=.72*state.tug*rest;lift+=.03*state.tug*rest}
      // In the air one knee drives up and the other leg trails; on the way
      // down both feet reach for the ground.
      if(state.air>.002){const q=state.air,f=state.sink,lead=i===state.leap;
        x=blend(x,side*.085,q);z=blend(z,lead?blend(-.25,-.17,f):blend(.36,.13,f),q);lift=blend(lift,lead?blend(.43,.10,f):blend(.27,.05,f),q);toe=blend(toe,lead?blend(-.12,.12,f):blend(-.85,-.22,f),q);a.locked=false;a.held=false}
      // On a chair both soles are on the floor, in front of the knees’ own place.
      if(state.sit>.002){const q=state.sit;x=blend(x,side*.082,q);z=blend(z,-.27-.03*side,q);lift*=1-q;toe*=1-q;heading=blend(heading,-side*.1,q);a.locked=false;a.held=false}
      z=clamp(z,-.5,.517);
      const wx=p.x+c*x*scale.x+s*z*scale.z,wz=p.z+c*z*scale.z-s*x*scale.x;
      if(tick>0&&a.known){a.vx=(wx-a.wx)/tick;a.vz=(wz-a.wz)/tick}
      a.wx=wx;a.wz=wz;a.up=lift;a.toe=toe;
      a.wa=root.rotation.y+heading;a.known=true;
      const h=sample(env,x,z),hz=sample(env,x,z-.113)-sample(env,x,z+.113);
      const hx=sample(env,x+.063,z)-sample(env,x-.063,z);
      const pitch=clamp(Math.atan(hz/.226),-.43,.43),roll=clamp(Math.atan(hx/.126),-.43,.43);
      // The heel receives the load, then the boot rolls over the ball.
      // Keep that pivot on the tangent plane throughout the rotation.
      // Through push-off it folds at the ball: the toes stay on the ground
      // while the heel comes up, then the leather springs straight again.
      a.flex=blend(a.flex,toe<0?blend(1,down?1:1-step(u*2.6),1-rest):toe<.03?a.flex:0,1-Math.exp(-tick*34));
      state.bend[i]=max(0,-toe)*a.flex;
      const pivot=toe>0?.075:blend(-.193,-.128,a.flex);
      const liftY=sole*cos(toe)+pivot*sin(toe);
      const rollZ=sole*sin(toe)+pivot*(1-cos(toe));
      const hip=legs[i].hip;
      hip.position.z=-.028*motion*cos(2*PI*ph);
      hip.position.y=hipY+.012*motion*cos(2*PI*(ph-.5*stance))
        +.013*(1-motion)*side*state.poise;
      a.zLocal=z+rollZ*cos(pitch)+liftY*sin(pitch)-hip.position.z;
      a.xLocal=x-body.position.x-hip.position.x-liftY*sin(roll);
      a.yLocal=h+lift+liftY*cos(pitch)*cos(roll)-rollZ*sin(pitch);
      // Align to the full contact plane before boot turnout and toe lift.
      a.rot.setFromEuler(q.set(pitch,0,roll,'ZXY'));
      a.normal.set(0,1,0).applyQuaternion(a.rot).divide(scale).normalize().applyQuaternion(root.quaternion);
      a.rot.multiply(foot.setFromEuler(q.set(toe,-.069*side+heading,0,'YXZ')));
      // Relax the pelvis as a unit where a leg would otherwise overextend.
      limit=soft(limit===Infinity?9:limit,a.yLocal+Math.sqrt(max(0,(legLength-.0035)**2-a.zLocal**2-a.xLocal**2))-hip.position.y);
    }
    body.position.y=soft(body.position.y,limit);
    for(let i=0;i<2;i++){
      const a=marks[i],{hip,knee,ankle}=legs[i];
      const y=hip.position.y+body.position.y-a.yLocal,v=hypot(a.xLocal,y);
      const bend=Math.acos(sat(hypot(v,a.zLocal)/legLength));
      hip.rotation.set(atan2(-a.zLocal,v)+bend,0,atan2(a.xLocal,y),'ZXY');
      knee.rotation.x=-2*bend;
      foot.copy(hip.quaternion).multiply(knee.quaternion).invert();
      ankle.quaternion.copy(foot).multiply(a.rot);
      gait[i].kz=hip.position.z-.423*sin(hip.rotation.x);
      gait[i].ky=hip.position.y-.423*cos(hip.rotation.x)*cos(hip.rotation.z);
    }
    // A group's own scale affects its children, never its translation.
    body.position.multiply(scale);
  }
  function report(){
    for(let i=0;i<2;i++){
      const ankle=legs[i].ankle;
      // Use the lowest point on the elliptical tread. The reported contact
      // follows the actual boot joint, including parent transforms.
      ankle.updateWorldMatrix(true,false);
      const m=ankle.matrixWorld.elements,n=marks[i].normal;
      const dx=.06*(m[0]*n.x+m[1]*n.y+m[2]*n.z);
      const dz=.134*(m[8]*n.x+m[9]*n.y+m[10]*n.z),d=hypot(dx,dz);
      const k=d>.0004?1/d:0;
      state.feet[i].set(-.06*dx*k,-sole,max(blend(-.193,-.128,marks[i].flex),-.059-.134*dz*k)).applyMatrix4(ankle.matrixWorld);
    }
  }
  function impression(time){
    const side=state.planted;
    // The heel receives the load first, but the imprint is centred on
    // the whole tread. Capture it before the next simulation substep.
    centre.set(0,-sole,-.059).applyMatrix4(legs[side].ankle.matrixWorld);
    return {time,side,x:centre.x,z:centre.z,angle:root.rotation.y};
  }
  return {state,prepare,pose,reset,contact,report,impression};
}
