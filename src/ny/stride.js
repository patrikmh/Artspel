import * as T from 'three';
// How a person gets from one place to another: a shoe is put down and stays
// where it is, the body goes over it, the heel comes up, the toes bend, and the
// other shoe is already on its way. Nothing here ever slides.
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,sqrt,acos}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x)),wrap=a=>atan2(sin(a),cos(a)),arch=u=>64*(u*(1-u))**3,hump=u=>16*(u*(1-u))**2;
// From the ankle: down to the pavement, forward to where the toes bend, back to
// the edge of the heel. All in the length of a person of height one.
export const SOLE=.0835,BALL=.118,HEEL=.050,BONE=.41;
// Where the ankle is when a shoe leans by q on its ball or, backwards, on its heel.
const over=(q,o)=>{const s=sin(q),c=cos(q);if(q>=0){o[0]=BALL+SOLE*s-BALL*c;o[1]=SOLE*c+BALL*s}else{o[0]=-HEEL+SOLE*s+HEEL*c;o[1]=SOLE*c-HEEL*s}return o};
const t_=[0,0],D=new T.Vector3(),F=new T.Vector3(),K=new T.Vector3(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),M=new T.Matrix4(),Q=new T.Quaternion(),R=new T.Quaternion(),S=new T.Quaternion(),E=new T.Euler();
export function makeStride(rig){
  let moving=false,px=0,pz=0,pyaw=0,turn=0,known=false,dip=0,dipV=0,wasV=0,acc=0,ux=0,uz=1,vx=0,vz=0;const foot=[0,1].map(()=>({q:0,qv:0,bend:0,gy:0,tx:0,tz:0}));
  // First where the shoes are. Afterwards the hips find a height that suits both.
  function place(p,o){
    const {dt,h,A,stance,run,y,height,by}=o,c=cos(p.yaw),sn=sin(p.yaw),rate=p.v/h*stance/(2*A),hop=hypot(p.x-px,p.z-pz);
    if(dt>0){turn+=(wrap(p.yaw-pyaw)/dt-turn)*(1-exp(-dt*9));acc+=((p.v-wasV)/dt-acc)*(1-exp(-dt*9));wasV=p.v}
    if(!known||hop>max(.45,p.v*dt*4+.25)){known=true;turn=acc=vx=vz=0;ux=sn;uz=c;p.feet.forEach((f,i)=>{const s=i*2-1;f.x=p.x+c*s*.095*h;f.z=p.z-sn*s*.095*h;f.a=p.yaw+s*.1;f.go=-1;foot[i].gy=height(f.x,f.z)})}
    else if(dt>0){const k=1-exp(-dt*13);vx+=((p.x-px)/dt-vx)*k;vz+=((p.z-pz)/dt-vz)*k}
    // The way he goes is not always the way he looks: a dancer goes sideways, and back.
    {const l=hypot(vx,vz);if(l>.12){ux=vx/l;uz=vz/l}else{ux=sn;uz=c}}const fore_=max(0,ux*sn+uz*c);
    px=p.x;pz=p.z;pyaw=p.yaw;const was=moving;moving=!by?.still&&p.v>(moving?acc<-.5?.62:.09:acc<-.5?.8:.15);const X0=by?.at?by.at[0]:p.x,Z0=by?.at?by.at[1]:p.z;
    const at=i=>{const f=p.feet[i];return ((f.x-p.x)*ux+(f.z-p.z)*uz)/h};
    // Off with the foot that is furthest behind, or the one that carries nothing.
    if(moving&&!was&&p.motion<.35&&p.feet.every(f=>f.go<0)){const d=at(0)-at(1),i=abs(d)>.05?d<0?0:1:(p.stand||0)>0?0:1;p.phase=(stance+.002-i*.5+1)%1}
    for(let i=0;i<2;i++){
      const side=i*2-1,f=p.feet[i],g=foot[i],other=p.feet[1-i],ph=(p.phase+i*.5)%1,swing=moving&&ph>=stance,az=at(i);if(!swing)g.done=false;
      const off=max(0,-side*(p.stand??0)),wide=side*(.092+.035*off)*p.def.build.w,fore=.02+.085*off*(p.def.build.age>.75?.5:1),sx=wide+(by?.spots?.[i][0]||0),sz=fore+(by?.spots?.[i][1]||0),rx=X0+(c*sx+sn*sz)*h,rz=Z0+(c*sz-sn*sx)*h,ra=p.yaw+side*(.1+.3*off)+(by?.spots?.[i][2]||0);
      if(f.go<0){
        const stretched=az<-1.5*A-.06||az>.40||hypot(f.x-p.x-side*c*.07*h,f.z-p.z+side*sn*.07*h)>(.40+.10*run)*h;g.far=stretched&&f.go<0;
        if(moving?(swing&&!g.done||stretched&&other.go<0):other.go<0&&(hypot(f.x-rx,f.z-rz)/h+.2*abs(wrap(f.a-ra))>.075)){f.go=0;g.y0=g.gy;g.walk=moving;g.tx=NaN}
      }
      if(f.go>=0){
        const left=swing?(1-ph)/max(.05,rate):(1-f.go)*.24,step=swing?min(1,rate*dt/max(1e-4,1-ph+rate*dt)):0,was_=f.go;
        f.go=min(1,foot[1-i].far?max(f.go+(1-f.go)*step,f.go+dt/.17):swing?f.go+(1-f.go)*step:f.go+dt/(moving?.24:by?.quick||mix(.30,.42,sat(hypot(f.x-rx,f.z-rz)))));
        // Where the body will be when this shoe comes down, and a stride beyond.
        let tx=rx,tz=rz,ta=ra;if(moving){const v=max(0,p.v+.5*max(-3,min(3,acc))*left),bend=max(-1.2,min(1.2,turn*left)),yaw=p.yaw+bend,cb=cos(bend),sb=sin(bend),ch=cos(bend*.5),sh=sin(bend*.5),b=side*mix(mix(.085,.064,fore_),.045,run)*p.def.build.w,r=A*mix(.80,.66,run),ex=ux*cb+uz*sb,ez=uz*cb-ux*sb,mx=ux*ch+uz*sh,mz=uz*ch-ux*sh;tx=p.x+mx*v*left+(cos(yaw)*b+ex*r)*h;tz=p.z+mz*v*left+(ez*r-sin(yaw)*b)*h;ta=yaw+side*.07}
        // Close to the ground a shoe no longer changes its mind.
        if(g.tx===g.tx&&f.go>.45){const ax=tx-g.tx,az_=tz-g.tz,l=hypot(ax,az_),top=(1.1+p.v)*dt*(1.45-f.go);if(l>top){tx=g.tx+ax/l*top;tz=g.tz+az_/l*top}}g.tx=tx;g.tz=tz;
        const e0=smooth(was_),e1=smooth(f.go),k=e0>=1?1:(e1-e0)/(1-e0);f.x+=(tx-f.x)*k;f.z+=(tz-f.z)*k;f.a+=wrap(ta-f.a)*k;
        const ty=height(tx,tz);g.gy+=(ty-g.gy)*k;g.step=max(g.step||0,abs(ty-g.y0));
        if(f.go>=1){f.go=-1;g.gy=height(f.x,f.z);g.step=0;if(swing)g.done=true;if(by?.still)dipV-=.13;else if(p.v>.3)dipV-=min(.34,.10+.07*p.v);g.hit=1}
      }
      const air=f.go>=0,u=air?f.go:0,long=air?mix(.045,.062+.20*run,sat(p.v/.9))*(g.walk?1:.8)+.75*(g.step||0):0;
      g.lift=air?(run>.3?arch(u):hump(min(1,u*1.0)))*long:0;
      // The shoe leans: on the toes behind the body, on the heel in front of it.
      const push=.50+.16*run,strike=mix(.30,.06,run)*sat(p.v/.9)*fore_,back=smooth((-at(i)-.16*A)/(1.02*A))*sat(p.v/.45+(moving?.35:0))*fore_,goal=air?g.walk?mix(push*mix(.35,1.08,fore_),-strike,smooth(u*1.35-.12)):.16*hump(u):push*back,r=air?31:goal<g.q?40:30;
      for(let j=0,n=max(1,Math.ceil(dt*120)),e=dt/n;j<n;j++){g.qv+=e*(r*r*(goal-g.q)-1.8*r*g.qv);g.q+=e*g.qv}g.bend+=((air?max(0,g.q)*(1-smooth(u*3)):max(0,g.q))-g.bend)*(1-exp(-dt*(air?16:60)));
    }
    for(let i=0,n=max(1,Math.ceil(dt*90)),e=dt/n;i<n;i++){dipV+=e*(-210*dip-19*dipV);dip+=e*dipV}
    const q=p.feet;for(let i=0;i<2;i++){const f=q[i],g=foot[i],a=f.a,lean=g.q+(o.toe?.[i]||0);over(lean,t_);const wx=f.x+sin(a)*t_[0]*h-p.x,wz=f.z+cos(a)*t_[0]*h-p.z;
      f.X=(wx*c-wz*sn)/h;f.Z=(wx*sn+wz*c)/h;f.toe=-lean;f.fy=(g.gy-y)/h+t_[1]+g.lift+(o.lift?.[i]||0);f.hx=(i*2-1)*(rig.hip??.1)+rig.hips.position.x*.8;
      // Nobody has longer legs than they have.
      const s=.45+.09*run,dx=f.X-f.hx,dz_=f.Z-p.seat,l=hypot(dx,dz_);if(l>s){f.X=f.hx+dx/l*s;f.Z=p.seat+dz_/l*s;f.fy+=.35*(l-s);if(f.go<0){const wx2=(c*f.X+sn*f.Z)*h+p.x,wz2=(c*f.Z-sn*f.X)*h+p.z;f.x+=(wx2-f.x-sin(a)*t_[0]*h);f.z+=(wz2-f.z-cos(a)*t_[0]*h)}}}
    return dip;
  }
  // Then the legs, each in its own plane, with the knee over the toes.
  function legs(p,pelvis){
    const hy=pelvis-.02,len=BONE*2*.9985;
    for(let i=0;i<2;i++){const f=p.feet[i],{hip,knee,ankle}=rig.legs[i],a=max(-.95,min(.95,wrap(f.a-p.yaw))),side=i*2-1;
      hip.position.set(f.hx,hy,p.seat);D.set(f.X-f.hx,f.fy-hy,f.Z-p.seat);const d=min(len,D.length());D.normalize();
      const k=a*.55+side*.03;F.set(sin(k),0,cos(k));F.addScaledVector(D,-F.dot(D)).normalize();const u=acos(sat(d/(2*BONE)));
      K.copy(D).multiplyScalar(cos(u)).addScaledVector(F,sin(u));X.crossVectors(F,D).normalize();
      // Thigh: its own down is the way to the knee, its own side is the axle.
      Y.copy(K).negate();Z.crossVectors(X,Y).normalize();M.makeBasis(X,Y,Z);Q.setFromRotationMatrix(M);hip.quaternion.copy(Q);knee.rotation.set(2*u,0,0);
      R.copy(Q).multiply(knee.quaternion).invert();S.setFromEuler(E.set(-f.toe,a,0,'YXZ'));ankle.quaternion.copy(R).multiply(S);
      f.ky=hy+K.y*BONE;f.kz=p.seat+K.z*BONE}
    const toe=rig.own?.uToe?.value;if(toe)toe.set(foot[0].bend,foot[1].bend)}
  return {place,legs,foot,get turn(){return turn},get drive(){return acc},rest(p,height){px=p.x;pz=p.z;pyaw=p.yaw;known=true;moving=false;turn=acc=dip=dipV=vx=vz=wasV=0;for(let i=0;i<2;i++){const g=foot[i];g.q=g.qv=g.bend=0;g.lift=0;p.feet[i].go=-1;g.gy=height(p.feet[i].x,p.feet[i].z)}rig.own?.uToe?.value.set(0,0)},forget(){known=false}};
}
