import * as T from 'three';
const {sin,cos,hypot,PI,min,max,abs,atan2}=Math;
const clamp=(a,b,c)=>min(c,max(b,a)),sat=a=>clamp(a,0,1);
const blend=(a,b,u)=>a+(b-a)*u;
const step=u=>sat(u)**2*(3-2*sat(u));
const legLength=.846,sole=.118;

// Target the soles first. A stance is locked in world coordinates, so
// the body may change speed and turn independently of a weighted boot.
export function makeGait(root,body,legs){
  const marks=legs.map(()=>({x:0,z:0,locked:false,rot:new T.Quaternion(),normal:new T.Vector3(0,1,0)}));
  const q=new T.Euler(),foot=new T.Quaternion();
  const state={feet:legs.map(()=>new T.Vector3()),plant:0,planted:0,
    water:0,deck:0,gust:0,watch:0,reach:0,grade:0,drive:0,calm:1};
  let vel=0,quiet=0;
  function reset(){
    for(const a of marks){a.locked=false;a.normal.set(0,1,0)}
    state.water=state.deck=state.gust=state.watch=state.reach=state.grade=state.drive=0;
    state.calm=1;vel=quiet=0;
  }
  // Slope is measured in the walker's coordinate system. Never stretch a
  // leg down to the pond when turning beside a bridge railing.
  function sample(env,x,z){
    const c=cos(root.rotation.y),s=sin(root.rotation.y),p=root.position;
    if(!env?.ground)return 0;
    const h=env.ground(p.x+c*x+s*z,p.z+c*z-s*x)-p.y;
    return abs(h)<.46?h:0;
  }
  function prepare(env,s,dt){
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
    // Frequency counts a full left-right cycle. Short wading steps need
    // longer support and a little more clearance when leaving the water.
    const f=min(2.28,.62+.34*min(3,s)+.146*max(s-3,0)+.235*state.water+.095*state.deck);
    const reach=clamp(.238+.026*s-.014*state.water-(.017+.093*abs(state.grade))*state.deck,.2,.365);
    const stance=clamp(2*f*reach/max(.02,s),.16,.60);
    state.stance=stance;
    state.stride=min(.372,.5*s*stance/f);
    return f*sat(s/.82);
  }
  function contact(phase,next,s){
    // Crossing half-integer cycle boundaries is frame-rate independent.
    if(s>.18&&Math.floor(2*phase)!==Math.floor(2*next)){
      state.plant++;
      state.planted=Math.floor(2*next)%2;
    }
  }
  function pose(env,phase,motion,run,settle,gait){
    const {stance,stride,water,reach,watch}=state;
    const c=cos(root.rotation.y),s=sin(root.rotation.y),p=root.position;
    let limit=Infinity;
    body.position.y-=.088*reach+.027*watch+.014*water*motion;
    for(let i=0;i<2;i++){
      const a=marks[i],side=i*2-1,ph=(phase+.5*i)%1;
      const down=ph<stance,u=down?ph/stance:(ph-stance)/(1-stance);
      const arc=down?0:sin(PI*u);
      const tilt=(.124+.075*run)*(1-.59*water);
      const push=.226+.21*run-.085*water;
      const toe=motion*(down?tilt*(1-step(u*3.4))-push*step((u-.61)/.39):
        blend(-push,tilt,step((u-.21)/.71))-.216*arc);
      const lift=motion*arc*(.096+.148*run+.082*water)*(.87+.26*cos(u*PI));
      const width=.111-.028*run+.016*water+.014*reach;
      let x=side*width;
      let z=(down?2*u-1:cos(PI*u))*stride+.044*settle*side+.058*reach*side;
      if(down&&motion>.48&&stride>.105){
        if(!a.locked){
          a.x=p.x+c*x+s*z;a.z=p.z+c*z-s*x;a.locked=true;
        }
        const dx=a.x-p.x,dz=a.z-p.z,weight=(1-step((u-.72)/.28))*step((motion-.48)/.25);
        // Release gracefully on a sudden reversal rather than crossing legs.
        x+=clamp(c*dx-s*dz-x,-.076,.076)*weight;
        z+=clamp(c*dz+s*dx-z,-.114,.114)*weight;
      }else a.locked=false;
      z=clamp(z,-.391,.391);
      const h=sample(env,x,z),hz=sample(env,x,z-.113)-sample(env,x,z+.113);
      const hx=sample(env,x+.063,z)-sample(env,x-.063,z);
      const pitch=clamp(Math.atan(hz/.226),-.43,.43),roll=clamp(Math.atan(hx/.126),-.43,.43);
      // The heel receives the load, then the boot rolls over the ball.
      // Keep that pivot on the tangent plane throughout the rotation.
      const pivot=toe>0?.079:-.199;
      const liftY=sole*cos(toe)+pivot*sin(toe);
      const rollZ=sole*sin(toe)+pivot*(1-cos(toe));
      a.zLocal=z+rollZ*cos(pitch)+liftY*sin(pitch);
      a.xLocal=x-body.position.x-legs[i].hip.position.x-liftY*sin(roll);
      a.yLocal=h+lift+liftY*cos(pitch)*cos(roll)-rollZ*sin(pitch);
      // Align to the full contact plane before boot turnout and toe lift.
      a.rot.setFromEuler(q.set(pitch,0,roll,'ZXY'));
      a.normal.set(0,1,0).applyQuaternion(a.rot).applyQuaternion(root.quaternion);
      a.rot.multiply(foot.setFromEuler(q.set(toe,-.069*side,0,'YXZ')));
      // Relax the pelvis as a unit where a leg would otherwise overextend.
      limit=min(limit,a.yLocal+Math.sqrt(max(0,(legLength-.003)**2-a.zLocal**2-a.xLocal**2)));
    }
    const hipY=.95-.038*motion;
    body.position.y=min(body.position.y,limit-hipY);
    for(let i=0;i<2;i++){
      const a=marks[i],{hip,knee,ankle}=legs[i];
      hip.position.y=hipY;
      const y=hipY+body.position.y-a.yLocal,v=hypot(a.xLocal,y);
      const bend=Math.acos(sat(hypot(v,a.zLocal)/legLength));
      hip.rotation.set(atan2(-a.zLocal,v)+bend,0,atan2(a.xLocal,y),'ZXY');
      knee.rotation.x=-2*bend;
      foot.copy(hip.quaternion).multiply(knee.quaternion).invert();
      ankle.quaternion.copy(foot).multiply(a.rot);
      gait[i].kz=-.423*sin(hip.rotation.x);
      gait[i].ky=hipY-.423*cos(hip.rotation.x)*cos(hip.rotation.z);
    }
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
      state.feet[i].set(-.06*dx*k,-sole,-.059-.134*dz*k).applyMatrix4(ankle.matrixWorld);
    }
  }
  return {state,prepare,pose,reset,contact,report};
}
