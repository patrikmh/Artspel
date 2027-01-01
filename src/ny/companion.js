import * as T from 'three';
import {route} from './route.js';
import {street} from './plan.js';
import {reach} from './reach.js';
// Mondrian and his handcart. He goes in front, because he wants to look at his
// picture, and for the same reason he cannot see the road. When you fall behind
// he waits. When you run ahead he comes after, never faster than is dignified.
const {min,max,abs,sin,cos,exp,atan2,hypot}=Math,sat=x=>min(1,max(0,x)),smooth=x=>(x=sat(x),x*x*(3-2*x)),wrap=a=>atan2(sin(a),cos(a)),mix=(a,b,t)=>a+(b-a)*t;
const BY=1.34; // from his chest to the middle of the cart
export const along=l=>{let s=0;for(let i=1;i<l.length;i++)s+=hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);return s};
// From here to there along the streets. A cart stays in the roadway, outside the
// cars at the kerb, unless the place is open.
export function course(x,z,g){
  const l=route(x,z,g.at[0],g.at[1]),n=l.length-1,b=l[n-1],d=l[n];let end=d;
  if(!g.open){const e=street(d[0],d[1]),dx=b[0]-d[0],dz=b[1]-d[1],q=hypot(dx,dz)||1,k=min(q,(e?e.walk:4)+1.9);end=[d[0]+dx/q*k,d[1]+dz/q*k]}
  return n===3?[[x,z],[x,z],end]:[...l.slice(0,g.open?n:n-1),end];
}
// The point so many steps ahead, and which way the road goes there.
export function carrot(l,s){
  for(let i=2;i<l.length;i++){const dx=l[i][0]-l[i-1][0],dz=l[i][1]-l[i-1][1],q=hypot(dx,dz);if(q<.01)continue;if(s<=q||i===l.length-1){const u=min(1,s/q);return [l[i-1][0]+dx*u,l[i-1][1]+dz*u,atan2(dx,dz)]}s-=q}
  const e=l[l.length-1];return [e[0],e[1],null];
}
// How fast you walk when you walk next to him: a little slower in front, a little faster behind.
export const sideBySide=(want,yaw,P)=>want>1.9&&P.beside>.3&&abs(wrap(yaw-P.yaw))<.7?mix(want,max(1.7,min(2.9,2.38+(1.25-P.fore)*.55)),smooth((P.beside-.3)/.5)):want;
export function makeCompanion({P,H,cart,piet,push,free,gap,height,goal,playing,trail,eye,cam}){
  const lead={t:0,path:null,rest:0,ahead:0,lane:0,g:null},V=new T.Vector3(),F=new T.Vector3(),N=new T.Vector3(),K=new T.Vector3();P.grip=0;P.mode='push';P.until=0;let time=0;
  const local=(x,z)=>{const a=cart.at;return [a.x+x*cos(a.yaw)+z*sin(a.yaw),a.z-x*sin(a.yaw)+z*cos(a.yaw)]};
  const inCart=(x,z)=>{const a=cart.at,dx=x-a.x,dz=z-a.z;return [dx*cos(a.yaw)-dz*sin(a.yaw),dx*sin(a.yaw)+dz*cos(a.yaw)]};
  // Can he be seen from where the eye is? Not behind it, and not through a house.
  function seen(x,z){const X=cam.position.x,Z=cam.position.z,d=hypot(x-X,z-Z);if(d>1&&abs(wrap(atan2(x-X,Z-z)-eye.yaw))>.85)return false;for(let s=3;s<d-1;s+=3)if(gap(X+(x-X)*s/d,Z+(z-Z)*s/d)<-.4)return false;return true}
  function think(){const g=goal();lead.g=g;if(!g){lead.path=null;return}const mine=course(P.x,P.z,g);lead.path=mine;lead.rest=along(mine.slice(1));lead.ahead=along(course(H.x,H.z,g).slice(1))-lead.rest}
  function ahead(dt){
    if((lead.t-=dt)<0){lead.t=.3;think()}
    let want=0,turn=0;const l=lead.path,hx=H.x-P.x,hz=H.z-P.z,far=hypot(hx,hz);
    // He goes first, because he knows the way. But whoever catches up with him has him by his side.
    const fore=P.fore=hx*sin(P.yaw)+hz*cos(P.yaw),next=far<3.9&&H.speed>.45&&fore>(P.beside?-1.9:-.7)&&fore<3.4;P.beside=next?min(1,(P.beside||0)+dt*1.2):max(0,(P.beside||0)-dt*(far>5?2:.7));
    if(l){
      if(lead.ahead>8.5)P.wait=true;else if(lead.ahead<4.2)P.wait=false;
      const q=carrot(l,max(1.4,min(3.2,lead.rest)));let x=q[0],z=q[1];
      if(q[2]!==null){
        const r=[-cos(q[2]),sin(q[2])],e=street(P.x,P.z),room=e?max(.9,e.w/2-e.walk-2.7):2,you=(H.x-q[0])*r[0]+(H.z-q[1])*r[1],f=hx*sin(q[2])+hz*cos(q[2]);
        // Where you walk decides where he walks: a little to the side, towards the middle of the street.
        let lane=0;if(l.length>3){const s=lead.lane===you?1:Math.sign(lead.lane-you),off=mix(f>-2&&f<10?2.5:1.9,1.34,smooth(P.beside));lane=you+s*off;if(abs(lane)>room&&abs(you-s*off)<abs(lane))lane=you-s*off}else if(f>-1.4&&f<11&&abs(you)<2.5)lane=you>0?you-2.5:you+2.5;lane=max(-room,min(room,lane));
        lead.lane+=(lane-lead.lane)*(1-exp(-dt*1.3));const k=smooth((lead.rest-1.5)/5);x+=r[0]*lead.lane*k;z+=r[1]*lead.lane*k;
      }
      const e=wrap(atan2(x-P.x,z-P.z)-P.yaw);
      if(playing()&&!P.wait&&lead.rest>.7&&time>P.until){
        want=min(2.45,H.speed+mix((3.6-lead.ahead)*.55,(fore-1.25)*.70,smooth(P.beside)));want=want<.3?0:want*(abs(e)>.9?.2:1)*min(1,.35+lead.rest*.3);turn=max(-1.25,min(1.25,e*2.4));
        const f=hx*sin(P.yaw)+hz*cos(P.yaw),s=abs(hx*cos(P.yaw)-hz*sin(P.yaw));if(f>.2&&f<3.1&&s<.95)want=0;
      }
    }
    // A longer wait, and he lets go of the shafts. He takes hold again before he walks.
    P.idle=want||P.v>0?0:(P.idle||0)+dt;if(P.idle>2.4&&P.until<1e8)P.loose=true;else if(want||P.until>1e8)P.loose=false;if(want&&P.grip<.93){want=0;turn=0}
    P.v+=(want-P.v)*(1-exp(-dt*(want>P.v?2.4:5)));if(P.v<.03&&!want)P.v=0;P.yaw+=turn*dt;
    if(P.v>0){
      let x=P.x+sin(P.yaw)*P.v*dt,z=P.z+cos(P.yaw)*P.v*dt;
      if(!(P.ghost>0)){const a=push(x,z,.34);x=a[0];z=a[1];const cx=x+sin(P.yaw)*BY,cz=z+cos(P.yaw)*BY,b=push(cx,cz,.66);x+=b[0]-cx;z+=b[1]-cz}
      const m=hypot(x-P.x,z-P.z);P.still=want&&m<P.v*dt*.3?(P.still||0)+dt:0;if(P.still>1.6){P.still=0;P.ghost=1.8}P.ghost=max(0,(P.ghost||0)-dt);P.x=x;P.z=z;
    }
    // Lost out of sight behind you: then he has found a shorter way.
    if(far>44&&H.speed>.6&&lead.ahead<-24&&trail.length>26&&!seen(P.x,P.z)){const t=trail[24];if(!seen(t.x,t.z))put(t.x,t.z,atan2(H.x-t.x,H.z-t.z))}
  }
  // Without the cart: beside it for a talk, or back to the handles.
  function onFoot(dt){
    const a=cart.at;let t=P.to,face=atan2(H.x-P.x,H.z-P.z),grips=false;
    if(P.mode==='take'){const [x,z]=inCart(P.x,P.z);grips=z<-1.15||abs(x)<.3;t=grips?local(0,-BY):local(x<0?-.95:.95,-1.62);face=a.yaw}
    const dx=t[0]-P.x,dz=t[1]-P.z,d=hypot(dx,dz),want=d>.05?min(1.45,.35+d*1.9):0;if(d>.24)face=atan2(dx,dz);
    P.yaw+=wrap(face-P.yaw)*(1-exp(-dt*6));P.v+=(want-P.v)*(1-exp(-dt*7));if(!want)P.v=0;if(d>.001){const m=min(d,P.v*dt);P.x+=dx/d*m;P.z+=dz/d*m}
    if(P.mode==='take'&&grips&&d<.07&&abs(wrap(a.yaw-P.yaw))<.07){P.mode='push';P.v=0;lead.t=0}
  }
  const roll=()=>{const x=P.x+sin(P.yaw)*BY,z=P.z+cos(P.yaw)*BY;return [x,z]};
  function put(x,z,yaw,mode='push'){P.x=x;P.z=z;P.yaw=yaw;P.v=0;P.mode=mode;P.wait=P.loose=false;P.still=P.ghost=P.idle=0;P.grip=mode==='push'?1:0;lead.t=0;lead.lane=0;if(mode==='push'){const c=roll();cart.place(c[0],height(c[0],c[1]),c[1],yaw)}piet.x=x;piet.z=z;piet.yaw=yaw;Object.assign(piet.puppet,{x,z,yaw,speed:0});piet.feet.forEach((f,i)=>{const s=(i*2-1)*.1*piet.def.build.h;f.x=x+cos(yaw)*s;f.z=z-sin(yaw)*s;f.a=yaw;f.go=-1})}
  return {lead,put,local,seen,
    // For a talk he lets go, and stands next to it.
    aside(){if(P.mode==='set'||P.mode==='aside')return;const [x,z]=inCart(H.x,H.z);let s=x<0?-1:1;const k=z>.4?.6:-.65,at=s=>local(s*1.5,k);if(!free(...at(s),.3)&&free(...at(-s),.3))s=-s;P.to=at(s);P.mode='aside'},
    take(){if(P.mode==='aside')P.mode='take'},
    // Stand still for a moment. There is something to look at.
    stay(s){P.until=time+s},get staying(){return time<P.until},
    tick(dt){
      time+=dt;if(P.mode==='set'){P.v*=exp(-dt*8);if(P.v<.03)P.v=0}else if(P.mode==='push'){ahead(dt);const [x,z]=roll(),y=cart.group.position.y;cart.place(x,y+(height(x,z)-y)*(1-exp(-dt*11)),z,P.yaw)}else onFoot(dt);
      P.grip+=((P.mode==='push'&&!P.loose?1:0)-P.grip)*(1-exp(-dt*(P.loose?3.4:6)));
      // Now and then he looks round to see if you are coming.
      const d=hypot(H.x-P.x,H.z-P.z),q=wrap(atan2(H.x-P.x,H.z-P.z)-P.yaw),k=d<14&&(P.v<.2||sin(time*.62)>.88)?1:0;Object.assign(piet.puppet,{x:P.x,z:P.z,yaw:P.yaw,speed:P.v,free:P.grip<.15,look:P.mode==='push'?k*max(-1.15,min(1.15,q)):0});
    },
    // Both hands on the shafts.
    hands(dt,clock){
      const w=P.grip;if(w<.02||hypot(cam.position.x-P.x,cam.position.z-P.z)>30)return;piet.rig.root.updateMatrixWorld(true);cart.group.updateMatrixWorld(true);piet.rig.spine.rotation.x+=(.10+.05*min(1,P.v))*w;
      for(let i=0;i<2;i++){const s=i?1:-1,a=P.yaw;V.set(...cart.handles[i?1:0]).applyMatrix4(cart.group.matrixWorld);V.x-=sin(a)*.055;V.z-=cos(a)*.055;V.y+=.02;F.set(sin(a),-.25,cos(a));N.set(0,-1,0);K.set(s*cos(a)*.6-sin(a)*.6,-1,-s*sin(a)*.6-cos(a)*.6);reach(piet.rig,i,V,{pole:K,fingers:F,palm:N,weight:w});if(w>.5)piet.rig.arms[i].palm.tick(clock+i,dt,'hook',{life:.2,seed:i})}
    }};
}
