import * as T from 'three';
import {route} from './route.js';
import {street} from './plan.js';
import {reach} from './reach.js';
// Mondrian beside you. He walks where there is room, half a step ahead when he
// knows the way, and never faster than is dignified. When you stop, he stops
// near you; when you stay, he goes a few steps on and looks round. Under his
// left arm he has a small study of the picture, and he does not put it down.
const {min,max,abs,sin,cos,exp,atan2,hypot,PI}=Math,sat=x=>min(1,max(0,x)),smooth=x=>(x=sat(x),x*x*(3-2*x)),wrap=a=>atan2(sin(a),cos(a)),mix=(a,b,t)=>a+(b-a)*t;
export const along=l=>{let s=0;for(let i=1;i<l.length;i++)s+=hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]);return s};
// From here to there along the streets: in the roadway, outside the cars at the
// kerb, unless the place is open.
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
export const FAST=2.55,BESIDE=1.06;
export function makeCompanion({P,H,art,piet,push,free,gap,height,goal,playing,trail,eye,cam}){
  const lead={t:0,path:null,rest:0,ahead:0,g:null},V=new T.Vector3(),F=new T.Vector3(),N=new T.Vector3(),K=new T.Vector3();Object.assign(P,{mode:'walk',until:0,side:1,vx:0,vz:0,hold:1,grip:0,beside:0,fore:0});let time=0,wx=0,wz=-1,still=0,spot=null,look_=0,on=0;
  const local=(x,z)=>{const a=art.at;return [a.x+x*cos(a.yaw)+z*sin(a.yaw),a.z-x*sin(a.yaw)+z*cos(a.yaw)]};
  // Can he be seen from where the eye is? Not behind it, and not through a house.
  function seen(x,z){const X=cam.position.x,Z=cam.position.z,d=hypot(x-X,z-Z);if(d>1&&abs(wrap(atan2(x-X,Z-z)-eye.yaw))>.85)return false;for(let s=3;s<d-1;s+=3)if(gap(X+(x-X)*s/d,Z+(z-Z)*s/d)<-.4)return false;return true}
  function think(){const g=goal();lead.g=g;if(!g){lead.path=null;return}const mine=course(P.x,P.z,g);lead.path=mine;lead.rest=along(mine.slice(1));lead.ahead=along(course(H.x,H.z,g).slice(1))-lead.rest}
  // Is there room to walk on that side of you, now and a few steps on?
  const room=s=>{for(const k of [.1,1.3,2.6]){const x=H.x+wx*k+wz*s*BESIDE,z=H.z+wz*k-wx*s*BESIDE;if(!free(x,z,.30))return false}return true};
  function walk(dt){
    if((lead.t-=dt)<0){lead.t=.3;think()}
    const a=PI-H.face,fx=sin(a),fz=cos(a),go=H.speed>.12;if(go){const k=1-exp(-dt*(3.2+H.speed));wx+=(fx-wx)*k;wz+=(fz-wz)*k;const l=hypot(wx,wz)||1;wx/=l;wz/=l}
    const dx=P.x-H.x,dz=P.z-H.z,far=hypot(dx,dz);P.fore=-(dx*sin(P.yaw)+dz*cos(P.yaw));still=go?0:still+dt;
    // Which side: the one he is on, as long as there is room for him there.
    if((P.look=(P.look||0)-dt)<0){P.look=.25;const here=Math.sign(dx*wz-dz*wx)||P.side;if(far<4&&!P.file)P.side=here;const mine=room(P.side);if(mine){P.file=0;P.shut=0}else if((P.shut=(P.shut||0)+.25)>.45){if(room(-P.side)){P.side=-P.side;P.file=0}else P.file=1;P.shut=0}}
    let tx,tz,lim=FAST,ux=0,uz=0;const l=lead.path,q=l&&lead.rest>.8?carrot(l,min(3.4,lead.rest)):null,right=q?wx*(q[0]-P.x)+wz*(q[1]-P.z):0;
    if(go||still<.35){
      // Half a step ahead on the right way. On a wrong one he comes along, a little behind.
      spot=null;on=0;const fore=P.file?1.30:q&&right>.6?.34:-.10,late=sat((-(dx*wx+dz*wz)-.2)/.9),lat=P.file?.15:BESIDE+.10*sat(H.speed-2)+.55*late;tx=H.x+wz*P.side*lat+wx*fore;tz=H.z-wx*P.side*lat+wz*fore;ux=wx*H.speed;uz=wz*H.speed;
    }else{
      if(!spot){const d=max(1.15,min(1.75,far)),b=far>.3&&far<4.5?atan2(dx,dz):atan2(wz*P.side,-wx*P.side);for(const t of [0,.5,-.5,1,-1,1.6,-1.6]){const x=H.x+sin(b+t)*d,z=H.z+cos(b+t)*d;if(free(x,z,.3)||t===-1.6){spot=[x,z];break}}}
      [tx,tz]=spot;
      // You stay. He goes on a little, and waits where you can see him.
      if(q&&playing()&&still>8&&time>P.until){const n=still>17?2:1;if(n!==on&&far<4.5){on=n;const r=carrot(l,min(lead.rest,7)),b=atan2(r[0]-P.x,r[1]-P.z);for(const t of [0,.4,-.4,.9,-.9]){const x=P.x+sin(b+t)*2.3,z=P.z+cos(b+t)*2.3;if(free(x,z,.32)){spot=[x,z];[tx,tz]=spot;break}}}}
      lim=1.25}
    if(!playing()||time<P.until){tx=P.x;tz=P.z;ux=uz=0}
    // There, but like somebody with legs: a speed that grows and dies away, and a turn that takes its time.
    const ex=tx-P.x,ez=tz-P.z,e=hypot(ex,ez),near=e<.10&&!go;let gx=ux+ex*1.35,gz=uz+ez*1.35,g=hypot(gx,gz);if(far>7)lim=min(3,lim+.35);if(near||g<.16&&!go){gx=gz=g=0}if(g>lim){gx*=lim/g;gz*=lim/g;g=lim}
    const ax=gx-P.vx,az=gz-P.vz,A=hypot(ax,az),most=(g>P.v?2.5:3.6)*dt,k=A>most?most/A:1;P.vx+=ax*k;P.vz+=az*k;let v=hypot(P.vx,P.vz);if(!g&&v<.05)P.vx=P.vz=v=0;
    let face=P.yaw;if(v>.22)face=atan2(P.vx,P.vz);else if(still>.5){const me=atan2(H.x-P.x,H.z-P.z),there=q?atan2(q[0]-P.x,q[1]-P.z):atan2(wx,wz);face=on?me:me+wrap(there-me)*.52}
    const turn=wrap(face-P.yaw);look_+=(max(-2.6,min(2.6,turn*(v>.22?4.2:2.4)))-look_)*(1-exp(-dt*9));P.yaw+=look_*dt;
    // Nobody walks sideways: what he does not face yet, he does not walk towards either.
    const c=v>.22?max(.25,cos(wrap(face-P.yaw))):1;if(v>0){let x=P.x+P.vx*c*dt,z=P.z+P.vz*c*dt;{const d=hypot(x-H.x,z-H.z);if(d<.72&&d>.01){x=H.x+(x-H.x)/d*.72;z=H.z+(z-H.z)/d*.72}}if(!(P.ghost>0)){const a=push(x,z,.31);x=a[0];z=a[1]}
      const m=hypot(x-P.x,z-P.z);P.still=g>.5&&m<v*dt*.3?(P.still||0)+dt:0;if(P.still>1.3){P.still=0;P.ghost=1.6}P.ghost=max(0,(P.ghost||0)-dt);P.v=dt?min(v,m/dt*1.02):v;P.x=x;P.z=z}else P.v=0;
    P.beside+=((far<2.1&&P.v>.3?1:0)-P.beside)*(1-exp(-dt*2));P.wait=far>9;
    // Lost out of sight behind you: then he has found a shorter way.
    if(far>30&&H.speed>.6&&trail.length>26&&!seen(P.x,P.z)){const t=trail[24];if(!seen(t.x,t.z))put(t.x,t.z,atan2(H.x-t.x,H.z-t.z))}
  }
  // To a certain spot, and then round to whoever he talks with.
  function onFoot(dt){
    const t=P.to,dx=t[0]-P.x,dz=t[1]-P.z,d=hypot(dx,dz),want=d>.05?min(1.3,.30+d*1.7):0;let face=P.turn??atan2(H.x-P.x,H.z-P.z);if(d>.30)face=atan2(dx,dz);
    P.yaw+=max(-3*dt,min(3*dt,wrap(face-P.yaw)*(1-exp(-dt*6))));P.v+=(want-P.v)*(1-exp(-dt*5));if(!want)P.v=0;if(d>.001){const m=min(d,P.v*dt);P.x+=dx/d*m;P.z+=dz/d*m}P.vx=P.vz=0}
  function put(x,z,yaw,mode='walk'){Object.assign(P,{x,z,yaw,v:0,vx:0,vz:0,mode,wait:false,still:0,ghost:0,file:0,turn:undefined});lead.t=0;spot=null;still=0;on=0;look_=0;wx=sin(PI-H.face);wz=cos(PI-H.face);piet.x=x;piet.z=z;piet.yaw=yaw;Object.assign(piet.puppet,{x,z,yaw,speed:0});piet.feet.forEach((f,i)=>{const s=(i*2-1)*.1*piet.def.build.h;f.x=x+cos(yaw)*s;f.z=z-sin(yaw)*s;f.a=yaw;f.go=-1})}
  // The study hangs between his arm and his ribs, its lower edge in his hand.
  const J=piet.rig.me.T,low=J[7][1]-hypot(J[8][0]-J[7][0],J[8][1]-J[7][1],J[8][2]-J[7][2])-hypot(J[9][0]-J[8][0],J[9][1]-J[8][1],J[9][2]-J[8][2])-.052,S=art.study;piet.rig.spine.add(S);S.position.set(.222-J[1][0],low+art.side/2-J[1][1],J[7][2]-J[1][2]+.018);S.rotation.set(0,PI/2,0,'YXZ');S.rotation.z=.06;
  return {lead,put,local,seen,
    // For a talk he stops where he is, if that is a good place to stop.
    aside(){if(P.mode==='set'||P.mode==='aside')return;const a=atan2(P.x-H.x,P.z-H.z),d=max(1.25,min(1.6,hypot(P.x-H.x,P.z-H.z)));P.to=[P.x,P.z];for(const t of [0,.4,-.4,.8,-.8,1.3,-1.3]){const x=H.x+sin(a+t)*d,z=H.z+cos(a+t)*d;if(free(x,z,.3)){P.to=[x,z];break}}P.turn=undefined;P.mode='aside'},
    take(){if(P.mode==='aside'){P.mode='walk';spot=null;still=0;lead.t=0}},
    // Stand still for a moment. There is something to look at.
    stay(s){P.until=time+s},get staying(){return time<P.until},
    tick(dt){
      time+=dt;if(P.mode==='set'){P.v*=exp(-dt*8);if(P.v<.03)P.v=0;P.vx=P.vz=0}else if(P.mode==='walk')walk(dt);else onFoot(dt);
      // Now and then he looks round to see if you are coming.
      const d=hypot(H.x-P.x,H.z-P.z),q=wrap(atan2(H.x-P.x,H.z-P.z)-P.yaw),k=d<14&&(P.v<.2||sin(time*.62)>.88)?1:0;Object.assign(piet.puppet,{x:P.x,z:P.z,yaw:P.yaw,speed:P.v,free:P.hold<.5,look:P.mode==='walk'?k*max(-1.15,min(1.15,q)):0});
    },
    // The left arm has the study. On the bench it leans against his knee.
    hands(dt,clock){
      const want=piet.puppet.sit||P.down?0:1;P.hold+=(want-P.hold)*(1-exp(-dt*4));S.visible=!P.down&&piet.rig.root.visible;const w=smooth(P.hold);if(!S.visible||hypot(cam.position.x-P.x,cam.position.z-P.z)>30)return;
      const sit=1-w;S.position.set(mix(.30,.222,w)-J[1][0],mix(J[1][1]-.10,low+art.side/2,w)-J[1][1],J[7][2]-J[1][2]+mix(.10,.018,w));S.rotation.z=.06;S.updateWorldMatrix(true,false);if(w<.02){void sit;return}
      V.set(0,-art.side/2+.066,.030).applyMatrix4(S.matrixWorld);N.set(0,0,-1).transformDirection(S.matrixWorld);F.set(-.10,-1,0).transformDirection(S.matrixWorld);K.set(.25,-.1,-1).transformDirection(piet.rig.root.matrixWorld);reach(piet.rig,1,V,{pole:K,fingers:F,palm:N,weight:w});if(w>.5)piet.rig.arms[1].palm.tick(clock+1,dt,'hook',{life:.15,seed:1})
    }};
}
