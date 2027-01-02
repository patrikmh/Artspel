import * as T from 'three';
// Hands that have to be somewhere exactly: on keys, on strings, on a handle.
// The arm is solved after the body has moved, so whoever plays still breathes.
const S=new T.Vector3(),E=new T.Vector3(),D=new T.Vector3(),F=new T.Vector3(),N=new T.Vector3(),U=new T.Vector3(),W=new T.Vector3(),a_=new T.Vector3(),b_=new T.Vector3(),c_=new T.Vector3(),M=new T.Matrix4(),P=new T.Quaternion(),Q=new T.Quaternion(),R=new T.Quaternion(),K=new T.Quaternion(),Z=new T.Vector3(0,0,1);
const basis=(x,z,q)=>{a_.copy(x).normalize();c_.copy(z).addScaledVector(a_,-z.dot(a_));if(c_.lengthSq()<1e-8)c_.set(a_.y,-a_.x,0);c_.normalize();b_.crossVectors(c_,a_);return q.setFromRotationMatrix(M.makeBasis(a_,b_,c_))};
const rest=rig=>rig.reach_??=[0,1].map(i=>{const k=i?'L':'R',J=rig.me.T,at=n=>new T.Vector3(...J[n]),wr=i?9:6,mid=18+i*15+6;const up=new T.Vector3(...rig.limb[0]),low=new T.Vector3(...rig.limb[1]);if(i){up.x*=-1;low.x*=-1}
  const finger=at(mid).sub(at(wr)),palm=new T.Vector3(...rig.me.palm[k]);return {l1:up.length(),l2:low.length(),up:basis(up,Z,new T.Quaternion()).invert(),low:basis(low,Z,new T.Quaternion()).invert(),hand:basis(finger,palm,new T.Quaternion()).invert()}});
// i: 0 right, 1 left. target: where the wrist goes. pole: which way the elbow
// points. fingers and palm: where they look, in the world.
// A weight below one means on the way there: the wrist travels through the air in
// between, and the arm only has to turn about its own length to fit.
const S0=new T.Vector3(),E0=new T.Vector3(),W0=new T.Vector3(),T0=new T.Vector3(),N0=new T.Vector3(),q0=new T.Quaternion(),q1=new T.Quaternion(),q2=new T.Quaternion(),qh=new T.Quaternion();
export function reach(rig,i,target,{pole,fingers,palm,weight=1}={}){
  const {shoulder,elbow,wrist}=rig.arms[i],r=rest(rig)[i],w=Math.min(1,Math.max(0,weight)),part=w<1;if(w<=0)return;shoulder.updateWorldMatrix(true,false);shoulder.getWorldPosition(S);const k=rig.root.scale.x,l1=r.l1*k,l2=r.l2*k;
  T0.copy(target);if(pole)N0.copy(pole).normalize();else N0.set(i?.6:-.6,-1,-.4).normalize();
  if(part){elbow.updateWorldMatrix(false,false);wrist.updateWorldMatrix(false,false);E0.setFromMatrixPosition(elbow.matrixWorld);W0.setFromMatrixPosition(wrist.matrixWorld);shoulder.getWorldQuaternion(q0);elbow.getWorldQuaternion(q1);qh.copy(wrist.quaternion);
    // Round the shoulder, not straight through the ribs.
    D.subVectors(T0,S);S0.subVectors(W0,S);const a=D.length(),b=S0.length(),l=b+(a-b)*w;D.divideScalar(a||1);S0.divideScalar(b||1);q2.setFromUnitVectors(S0,D);Q.identity().slerp(q2,w);T0.copy(S0).applyQuaternion(Q).multiplyScalar(l).add(S);
    N.subVectors(E0,S);N.addScaledVector(S0,-N.dot(S0));if(N.lengthSq()<1e-7)N.copy(N0);N.normalize();N.applyQuaternion(Q);
    // The elbow goes round the arm to its new side. Straight across it would snap over halfway.
    D.subVectors(T0,S).normalize();N.addScaledVector(D,-N.dot(D)).normalize();N0.addScaledVector(D,-N0.dot(D));if(N0.lengthSq()<1e-6)N0.copy(N);else{N0.normalize();const turn=Math.atan2(F.crossVectors(N,N0).dot(D),N.dot(N0));N0.copy(N).applyQuaternion(q2.setFromAxisAngle(D,turn*w))}
    E0.sub(S).normalize();W0.sub(S).addScaledVector(E0,-l1).normalize()}
  D.subVectors(T0,S);const far=Math.min(D.length(),(l1+l2)*.998),d=D.normalize();const c=Math.max(-1,Math.min(1,(l1*l1+far*far-l2*l2)/(2*l1*far))),s=Math.sqrt(1-c*c);
  F.copy(N0).addScaledVector(d,-N0.dot(d)).normalize();
  E.copy(S).addScaledVector(d,l1*c).addScaledVector(F,l1*s);U.subVectors(E,S).normalize();W.copy(S).addScaledVector(d,far).sub(E).normalize();
  // The way the forearm turns away from the upper arm is where the elbow bends.
  D.copy(W).addScaledVector(U,-W.dot(U));if(D.lengthSq()<1e-6)D.copy(F).negate();
  shoulder.parent.getWorldQuaternion(P);basis(U,D,Q).multiply(r.up);if(part)Q.copy(q2.setFromUnitVectors(E0,U).multiply(q0).slerp(Q,w));shoulder.quaternion.copy(P).invert().multiply(Q);
  N.crossVectors(D,U).normalize();D.crossVectors(W,N);basis(W,D,R).multiply(r.low);if(part)R.copy(q2.setFromUnitVectors(W0,W).multiply(q1).slerp(R,w));elbow.quaternion.copy(Q).invert().multiply(R);
  if(fingers){basis(fingers,palm||N.set(0,-1,0),Q).multiply(r.hand);if(part)Q.copy(q2.copy(R).multiply(qh).slerp(Q,w));wrist.quaternion.copy(R).invert().multiply(Q)}
}
