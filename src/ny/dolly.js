import * as T from 'three';
// One lens for the whole evening. When it is wanted somewhere else it goes
// there: it leaves slowly, swings a little to the side so as not to walk
// through anybody, and settles. It is only cut when the light is out.
const {min,max,sin,cos,PI,abs}=Math,sat=x=>min(1,max(0,x)),ease=x=>(x=sat(x),x*x*x*(x*(x*6-15)+10)),late=x=>ease((x-.12)/.88);
// calm(): somebody has asked for less motion. Then it is cut, and held still.
export function makeDolly(cam,calm=()=>false){
  const V=()=>new T.Vector3(),from={e:V(),a:V(),f:44,d:3},now={e:V(),a:V(),f:44,d:3},side=V(),up=new T.Vector3(0,1,0),D=V();let name=null,t=1,s=1,arc=0,clock=0,shake=1;
  return {
    get name(){return name},get moving(){return t<1},get u(){return t},now,
    cut(){name=null},
    // Where from, at what, how wide, and how far away it is sharp.
    take(n,E,A,fov,focus,dt,{secs=1.1,swing=0,cut=false,still=0}={}){
      clock+=dt;const first=name===null||cut;if(first){t=1;name=n}else if(n!==name){from.e.copy(now.e);from.a.copy(now.a);from.f=now.f;from.d=now.d;t=0;s=calm()?.02:secs;arc=swing;name=n;side.subVectors(E,now.e).cross(up);if(side.lengthSq()<1e-5)side.set(1,0,0);side.normalize();if(arc<0)arc=-arc,side.negate()}
      t=min(1,t+dt/max(.05,s));const k=ease(t);
      if(t>=1){now.e.copy(E);now.a.copy(A);now.f=fov;now.d=focus}
      else{now.e.lerpVectors(from.e,E,k).addScaledVector(side,arc*sin(PI*k));
        // The gaze turns, it does not slide: distance and direction each on their own.
        const l0=from.a.distanceTo(from.e),l1=A.distanceTo(E),l=l0+(l1-l0)*k;now.a.subVectors(from.a,from.e).normalize();D.subVectors(A,E).normalize();if(now.a.dot(D)<-.95)now.a.addScaledVector(side,.2);now.a.lerp(D,k).normalize().multiplyScalar(l).add(now.e);
        now.f=from.f+(fov-from.f)*k;now.d=from.d+(focus-from.d)*late(t)}
      // Somebody is holding it.
      shake+=((still?0:1)-shake)*(1-Math.exp(-dt*2));const q=calm()?0:.0042*shake;cam.position.copy(now.e);cam.position.x+=q*(sin(clock*.83)+.5*sin(clock*2.1+1));cam.position.y+=q*(sin(clock*1.07+2)+.4*sin(clock*2.7));cam.up.set(q*.29*sin(clock*.61),1,0);cam.lookAt(now.a);
      if(abs(cam.fov-now.f)>.005){cam.fov=now.f;cam.updateProjectionMatrix()}cam.updateMatrixWorld();return now.d;
    }
  };
}
