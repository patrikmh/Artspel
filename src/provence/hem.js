import * as T from 'three';
// A skirt goes round the shoes and the knees, not through them. Every person
// with a skirt brings along how far out it hangs, in eight directions and at
// four heights (index.json, wall). Here it is pushed out where a leg needs room.
const {sin,cos,atan,min,max,abs,PI,floor,hypot}=Math,mix=(a,b,t)=>a+(b-a)*t,ROWS=[.10,.30,.50,.70],HIP=.9;
const at=(row,y)=>{if(y<=ROWS[0])return row[0];for(let i=1;i<4;i++)if(y<ROWS[i])return mix(row[i-1],row[i],(y-ROWS[i-1])/.2);return row[3]};
// How far out the cloth is right now, in a direction and at a height.
export function reachOf({coat,me},a,y){
  const q=((a/(2*PI)*8)%8+8)%8,i=floor(q),j=(i+1)%8,f=q-i,R=mix(at(me.wall[i],y),at(me.wall[j],y),f),A=coat[i].rotation,B=coat[j].rotation,d=max(0,HIP-y),s=sin(a),c=cos(a);
  return hypot(s*R+d*mix(A.z,B.z,f),c*R-d*mix(A.x,B.x,f));
}
export function hem(rig,me){
  const low=me.hem,points=Array.from({length:14},()=>({v:new T.Vector3(),r:0})),K=new T.Vector3(),A=new T.Vector3(),Q=new T.Quaternion(),B=new T.Quaternion();
  return dt=>{
    let n=0;B.copy(rig.hips.quaternion).invert();
    const put=(v,r)=>{const p=points[n++];p.v.copy(v).sub(rig.hips.position).applyQuaternion(B);p.r=r};
    for(const {hip,knee,ankle} of rig.legs){
      K.copy(knee.position).applyQuaternion(hip.quaternion).add(hip.position);Q.copy(hip.quaternion).multiply(knee.quaternion);A.copy(ankle.position).applyQuaternion(Q).add(K);Q.multiply(ankle.quaternion);
      const P=points[13].v;put(K,.074);for(const [u,r] of [[.35,.070],[.70,.062]])put(P.lerpVectors(K,A,u),r);put(A,.056);
      put(P.set(0,-.030,-.065).applyQuaternion(Q).add(A),.040);put(P.set(0,-.040,.130).applyQuaternion(Q).add(A),.046);
    }
    for(let i=0;i<8;i++){
      const c=rig.coat[i],u=c.userData,s=sin(u.a),k=cos(u.a);let need=-9;
      for(let j=0;j<n;j++){
        const {v,r}=points[j],d=-v.y,t=v.x*k-v.z*s,o=v.x*s+v.z*k;if(d<.08||HIP-d<low-.07||o<.02||abs(t)>.20)continue;
        const w=1-(t/.20)**2,y=min(d,HIP-low),a=atan((o+r-at(me.wall[i],HIP-y))/y);need=max(need,w>.5?a:a-(.5-w)*.5);
      }
      const now=-u.x*k+u.z*s;if(need>now){const g=need-now;u.x-=g*k;u.z+=g*s;if(dt>0){const v=min(3,g/dt*.2);u.vx-=v*k;u.vz+=v*s}c.rotation.set(u.x,0,u.z)}
    }
  };
}
