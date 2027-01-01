import * as T from 'three';
import {reach} from './reach.js';
// Two people who walk the same way. They fall into step without agreeing on it,
// they look at each other when one of them says something, a hand goes out to
// the picture when it sways, and what is worth a remark is worth an arm.
const {sin,cos,PI,min,max,abs,hypot,atan2,exp,random}=Math,sat=x=>min(1,max(0,x)),smooth=x=>(x=sat(x),x*x*(3-2*x)),wrap=a=>atan2(sin(a),cos(a)),clamp=(x,a,b)=>min(b,max(a,x));
export function makeTogether({H,P,hero,piet,cart}){
  const V=new T.Vector3(),C=new T.Vector3(),E=new T.Vector3(),F=new T.Vector3(),N=new T.Vector3(),K=new T.Vector3(),S=new T.Vector3(),hand={i:0,w:0,t:.6,k:0},show={t:9,s:0,w:0,at:[0,2,0],i:0,lag:0},eyes={you:0,him:0,t:0,next:6,who:0};
  // Which way is that from where somebody stands?
  const from=(p,x,z)=>wrap(atan2(x-p.x,z-p.z)-p.yaw);
  return {
    get hand_(){return hand},get holding(){return hand.k>.25},get showing(){return show.w>.05},
    // Look at that.
    point(x,y,z,s=3.4){show.t=0;show.s=s;show.at=[x,y,z];show.i=from(P,x,z)<0?0:1},
    stop(){show.s=min(show.s,show.t+.3);hand.off=true},
    // Before anybody is posed: heads, and feet.
    before(dt,{calm,talks}){
      const d=hypot(H.x-P.x,H.z-P.z),near=d<6.5,you=from(hero,P.x,P.z),him=from(piet,H.x,H.z);show.t+=dt;
      const on=calm&&show.t<show.s&&near;
      // Every now and then one of them looks whether the other is still there.
      if((eyes.t+=dt)>eyes.next){eyes.t=0;eyes.who=eyes.who?0:1+Math.floor(random()*3);eyes.next=eyes.who?.9+1.1*random():4+8*random()}
      let a=0,b=null;if(calm&&near){if(talks||eyes.who&1)a=abs(you)<2.1?clamp(you,-1.2,1.2):0;if(P.v>.4&&eyes.who&2)b=abs(him)<2?clamp(him,-1.1,1.1):0}
      if(on){const q=from(hero,show.at[0],show.at[2]),r=from(piet,show.at[0],show.at[2]);if(show.t>.55&&abs(q)<2.2)a=clamp(q,-1.25,1.25);b=show.t<show.s*.62?clamp(r,-1.25,1.25):clamp(him,-1.1,1.1)}
      if(calm)hero.puppet.look=a;else if(hero.puppet.look)hero.puppet.look=0;if(b!==null)piet.puppet.look=b;
      // In step: the long legs and the short ones each give a little.
      if(calm&&d<4.2&&H.speed>.8&&P.v>.8&&abs(wrap(hero.yaw-piet.yaw))<.55){const e=((hero.phase-piet.phase+.5)%1+1)%1-.5;piet.phase+=clamp(e*2.2,-.13,.13)*dt;hero.phase-=clamp(e*2.2,-.10,.10)*dt}
      hero.beside=near;
    },
    // After everybody is posed: what the hands do.
    after(dt,clock,{calm,free}){
      // The picture stands on its corner, and whoever walks beside it lays a hand on the edge.
      const f=cart.face,a=cart.at,dx=H.x-a.x,dz=H.z-a.z,lx=dx*cos(a.yaw)-dz*sin(a.yaw),lz=dx*sin(a.yaw)+dz*cos(a.yaw),side=abs(lx),q=wrap(hero.yaw-a.yaw),there=calm&&free&&!hand.off&&side>.85&&side<1.52&&lz>-.55&&lz<.50&&abs(q)<.75&&H.speed<2.75&&(P.v>.35||H.speed<.3);hand.off=false;
      const i=-lx*cos(q)*1>0?1:0,want=there&&(hand.w<.02||hand.i===i)&&(hand.far??0)<(hand.w>.1?.72:.63)?1:0;if(hand.w<.02)hand.i=i;hand.w+=(want-hand.w)*(1-exp(-dt*(want?3.2:5)));
      if(hand.w<=.01&&!want){hand.k=0;hand.far=there?.5:9}else{
        f.updateWorldMatrix(true,false);hero.rig.root.updateMatrixWorld(true);const d=cart.d,arm=hero.rig.arms[hand.i];arm.shoulder.getWorldPosition(S);hand.t+=(clamp((side-.46)/d,.45,.84)-hand.t)*(1-exp(-dt*4));
        // Either lower edge, whichever is on this side.
        let best=9;for(const s of [-1,1]){C.set(s*hand.t*d,-d+hand.t*d,-.012).applyMatrix4(f.matrixWorld);const e=C.distanceTo(S);if(e<best){best=e;V.copy(C);N.set(-s,1,0).transformDirection(f.matrixWorld)}}
        F.set(sin(a.yaw),.28,cos(a.yaw)).normalize();V.addScaledVector(N,-.036).addScaledVector(F,-.082);hand.far=V.distanceTo(S);const w=hand.k=smooth(hand.w);
        if(w>.01){const out=hand.i?1:-1;K.set(cos(hero.yaw)*out*.55-sin(hero.yaw)*.5,-1,-sin(hero.yaw)*out*.55-cos(hero.yaw)*.5);reach(hero.rig,hand.i,V,{pole:K,fingers:F,palm:N,weight:w});if(w>.4)arm.palm.tick(clock,dt,'hook',{life:.3,seed:5})}
      }
      // An arm for what is worth a remark. The other one keeps the cart.
      const on=show.t<show.s;show.w=on?min(smooth(show.t*2.4),1-smooth((show.t-show.s+.55)*1.9)):0;
      if(show.w>.01&&piet.rig.root.visible){
        piet.rig.root.updateMatrixWorld(true);const s=show.i,arm=piet.rig.arms[s],turn=clamp(from(piet,show.at[0],show.at[2]),-1.3,1.3);piet.rig.spine.rotation.y+=.34*turn*show.w;piet.rig.spine.updateMatrixWorld(true);arm.shoulder.getWorldPosition(S);
        E.set(show.at[0],show.at[1],show.at[2]).sub(S).normalize();const k=piet.rig.root.scale.x,l=hypot(...piet.rig.limb[0])+hypot(...piet.rig.limb[1]),small=.012*sin(clock*5.2);
        V.copy(S).addScaledVector(E,l*k*(.972+.008*sin(clock*3)));V.y+=small;N.set(0,-1,0);K.set((s?1:-1)*cos(piet.yaw)*.5,-1,-(s?1:-1)*sin(piet.yaw)*.5);reach(piet.rig,s,V,{pole:K,fingers:E,palm:N,weight:show.w});if(show.w>.3)arm.palm.tick(clock+2,dt,'one',{life:.3,seed:3})
      }
    }
  };
}
