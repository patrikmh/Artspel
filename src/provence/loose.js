import * as T from 'three';
// What a skeleton does not reach by itself: hair that hangs, toes that stay on
// the ground when the heel has left it, and a back that bends in two places.
const {max,min,abs,sin,cos,PI,hypot,exp,ceil}=Math,sat=x=>min(1,max(0,x)),smooth=x=>(x=sat(x),x*x*(3-2*x));
const SPINE=1,NECK=2,HEAD=3,ANKLE=[12,15],RIBS=56,FIRST=57,CHEST=[0,1.22,.02];
export function loosen(me,{hair=0,toes=false,back=false,free=.95,root=.055,long=.17,from=.01,soft=.11}={}){
  const J=me.T,list=[],locks=[],mid=[0,J[16][1]+from,(J[HEAD][2]+J[16][2])*.5-.030];
  // The pivots sit in a ring under the scalp, and leave the face alone.
  for(let i=0;i<hair;i++){const a=free+(2*PI-2*free)*i/(hair-1);locks.push({a,bone:FIRST+list.length});list.push({parent:HEAD,at:[mid[0]+sin(a)*root,mid[1],mid[2]+cos(a)*root]})}
  const tips=toes?ANKLE.map((n,i)=>{const o={bone:FIRST+list.length,ankle:n,z:0};list.push({parent:n,at:[J[n][0],.022,J[n][2]+.105]});return o}):[];
  // Two of the old bones, and up to two of the new.
  function share(j,w,o,take,add){
    const old=[];for(let q=0;q<4;q++)if(w[o+q]){const s=take(j[o+q]);if(w[o+q]*(1-s)>.5)old.push([j[o+q],w[o+q]*(1-s)])}
    const all=[...old,...add.filter(a=>a[1]>.5)].sort((a,b)=>b[1]-a[1]).slice(0,4);let sum=0;for(const a of all)sum+=a[1];if(!sum)return;
    let left=255;for(let q=0;q<4;q++){const a=all[q];if(!a){j[o+q]=0;w[o+q]=0;continue}const v=q===all.length-1?left:min(left,Math.round(a[1]/sum*255));j[o+q]=a[0];w[o+q]=v;left-=v}
  }
  const weight=(j,w,o,n)=>{let s=0;for(let q=0;q<4;q++)if(j[o+q]===n)s+=w[o+q];return s};
  return {list,back,
    // P: places, j and w: four bones each. hairy: which of them are hair. touches:
    // lines of the brush, which have no feet.
    rebone(P,j,w,n,hairy=null,touches=false){
      const low=J[NECK][1]-.01;if(!touches)for(const t of tips){let far=-9,near=9;for(let i=0;i<n;i++)if(weight(j,w,i*4,t.ankle)>200){far=max(far,P[i*3+2]);near=min(near,P[i*3+2])}t.z=far-(far-near)*.30}
      for(let i=0;i<n;i++){
        const o=i*4,x=P[i*3],y=P[i*3+1],z=P[i*3+2];
        if(hairy?.(i)){const s=smooth((mid[1]-y)/soft)*(.94-.62*smooth((low-y)/.12));if(s>.01&&hair){
          let a=Math.atan2(x-mid[0],z-mid[2]);if(a<0)a+=2*PI;const u=sat((a-free)/(2*PI-2*free))*(hair-1),k=min(hair-2,Math.floor(u)),f=u-k;
          share(j,w,o,()=>s,[[locks[k].bone,255*s*(1-f)],[locks[k+1].bone,255*s*f]])}
          continue}
        if(!touches)for(const t of tips){const v=weight(j,w,o,t.ankle);if(!v)continue;const s=smooth((z-t.z+.018)/.040);if(s>.01)share(j,w,o,b=>b===t.ankle?s:0,[[t.bone,v*s]])}
        if(back){const v=weight(j,w,o,SPINE);if(v){const s=smooth((y-1.0)/.24);if(s>.01)share(j,w,o,b=>b===SPINE?s:0,[[RIBS,v*s]])}}
      }
    },
    wake(bones){
      for(const t of tips){const g=bones[t.bone];t.g=g}
      const P=new T.Vector3(),R=new T.Vector3(),D=new T.Vector3(),W=new T.Vector3(),was=new T.Vector3(),V=new T.Vector3(),inv=new T.Matrix4(),Q=new T.Quaternion(),down=new T.Vector3(0,-1,0);
      for(const l of locks){const g=bones[l.bone];l.g=g;l.rest=new T.Vector3(sin(l.a)*.30,-1,cos(l.a)*.30).normalize();l.p=new T.Vector3();l.v=new T.Vector3();l.now=new T.Vector3();l.old=new T.Vector3();l.out=sin(l.a)*l.rest.x+cos(l.a)*l.rest.z}
      let known=false;
      return {toes:tips.map(t=>t.g),
        // Every lock is a small pendulum. It trails behind, swings past and
        // settles, and it never goes through a cheek.
        tick(dt,{clock=0,wind=[0,0,0],lively=1}={}){
          if(!locks.length)return;const head=locks[0].g.parent;head.updateWorldMatrix(true,false);const k=head.matrixWorld.getMaxScaleOnAxis(),L=long*k;inv.copy(head.matrixWorld).invert();
          for(const l of locks){
            P.copy(l.g.position).applyMatrix4(head.matrixWorld);R.copy(l.rest).transformDirection(head.matrixWorld);
            // Half of it grows the way it grows, the other half only hangs.
            R.lerp(down,.45).normalize();
            if(!known||P.distanceTo(l.now)>1.1){l.now.copy(P);l.p.copy(P).addScaledVector(R,L);l.v.set(0,0,0)}
            const n=max(1,min(8,ceil(dt*110))),e=dt/n;V.subVectors(P,l.now);if(dt>0)V.multiplyScalar(1/dt);V.clampLength(0,7);
            for(let i=1;i<=n&&dt>0;i++){
              was.lerpVectors(l.now,P,i/n);D.copy(was).addScaledVector(R,L).sub(l.p);const q=clock*2.3+l.a*1.9;
              // Spring to where it belongs, and air that it has to be pulled through.
              l.v.x+=e*(128*D.x-6.4*(l.v.x-.52*V.x)+lively*(wind[0]+.9*sin(q)));l.v.y+=e*(128*D.y-6.4*(l.v.y-.72*V.y));l.v.z+=e*(128*D.z-6.4*(l.v.z-.52*V.z)+lively*(wind[2]+.9*cos(q*.83)));
              l.p.addScaledVector(l.v,e);D.subVectors(l.p,was);const d=D.length()||1;D.multiplyScalar(L/d);W.copy(was).add(D).sub(l.p);l.p.add(W);l.v.addScaledVector(W,.5/e*min(1,e*60));
            }
            l.now.copy(P);D.subVectors(l.p,P).transformDirection(inv);
            const o=sin(l.a)*D.x+cos(l.a)*D.z,least=l.out*.42;if(o<least){D.x+=sin(l.a)*(least-o);D.z+=cos(l.a)*(least-o);D.normalize()}
            D.y=min(D.y,-.25);D.normalize();l.g.quaternion.copy(Q.setFromUnitVectors(l.rest,D));
          }
          known=true;
        }};
    }};
}
export {CHEST};
