import * as T from 'three';
// Hands that have to be somewhere exactly: on keys, on strings, on a handle.
// The arm is solved after the body has moved, so whoever plays still breathes.
const S=new T.Vector3(),E=new T.Vector3(),D=new T.Vector3(),F=new T.Vector3(),N=new T.Vector3(),U=new T.Vector3(),W=new T.Vector3(),a_=new T.Vector3(),b_=new T.Vector3(),c_=new T.Vector3(),M=new T.Matrix4(),P=new T.Quaternion(),Q=new T.Quaternion(),R=new T.Quaternion(),K=new T.Quaternion(),Z=new T.Vector3(0,0,1);
const basis=(x,z,q)=>{a_.copy(x).normalize();c_.copy(z).addScaledVector(a_,-z.dot(a_));if(c_.lengthSq()<1e-8)c_.set(a_.y,-a_.x,0);c_.normalize();b_.crossVectors(c_,a_);return q.setFromRotationMatrix(M.makeBasis(a_,b_,c_))};
const rest=rig=>rig.reach_??=[0,1].map(i=>{const k=i?'L':'R',J=rig.me.T,at=n=>new T.Vector3(...J[n]),wr=i?9:6,mid=18+i*15+6;const up=new T.Vector3(...rig.limb[0]),low=new T.Vector3(...rig.limb[1]);if(i){up.x*=-1;low.x*=-1}
  const finger=at(mid).sub(at(wr)),palm=new T.Vector3(...rig.me.palm[k]);return {l1:up.length(),l2:low.length(),up:basis(up,Z,new T.Quaternion()).invert(),low:basis(low,Z,new T.Quaternion()).invert(),hand:basis(finger,palm,new T.Quaternion()).invert()}});
// i: 0 right, 1 left. target: where the wrist goes. pole: which way the elbow
// points. fingers and palm: where they look, in the world.
export function reach(rig,i,target,{pole,fingers,palm,weight=1}={}){
  const {shoulder,elbow,wrist}=rig.arms[i],r=rest(rig)[i];shoulder.updateWorldMatrix(true,false);shoulder.getWorldPosition(S);const k=rig.root.scale.x,l1=r.l1*k,l2=r.l2*k;
  D.subVectors(target,S);const far=Math.min(D.length(),(l1+l2)*.998),d=D.normalize();const c=Math.max(-1,Math.min(1,(l1*l1+far*far-l2*l2)/(2*l1*far))),s=Math.sqrt(1-c*c);
  if(pole)N.copy(pole);else N.set(i?.6:-.6,-1,-.4);F.copy(N).addScaledVector(d,-N.dot(d)).normalize();
  E.copy(S).addScaledVector(d,l1*c).addScaledVector(F,l1*s);U.subVectors(E,S).normalize();W.copy(S).addScaledVector(d,far).sub(E).normalize();
  // The way the forearm turns away from the upper arm is where the elbow bends.
  D.copy(W).addScaledVector(U,-W.dot(U));if(D.lengthSq()<1e-6)D.copy(F).negate();
  shoulder.parent.getWorldQuaternion(P);basis(U,D,Q).multiply(r.up);K.copy(P).invert().multiply(Q);weight<1?shoulder.quaternion.slerp(K,weight):shoulder.quaternion.copy(K);
  N.crossVectors(D,U).normalize();D.crossVectors(W,N);basis(W,D,R).multiply(r.low);K.copy(Q).invert().multiply(R);weight<1?elbow.quaternion.slerp(K,weight):elbow.quaternion.copy(K);
  if(fingers){basis(fingers,palm||N.set(0,-1,0),Q).multiply(r.hand);K.copy(R).invert().multiply(Q);weight<1?wrist.quaternion.slerp(K,weight):wrist.quaternion.copy(K)}
}
