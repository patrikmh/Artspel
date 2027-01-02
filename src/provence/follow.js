import * as T from 'three';
import {reach} from '../ny/reach.js';
// Vincent and the boy learned their gestures before they had bones: a place for
// each hand, a lean, a nod. Those stay as they were. This walks behind them with
// a skeleton: a pelvis that takes the weight, shoulders that rise with a reach,
// elbows that find their own way, and feet that stay where they were put.
const {max,min,abs,sin,cos,hypot,sqrt,atan2,acos,exp,log}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x));
const along=(list,y)=>{let i=1;while(i<list.length-1&&list[i][0]<y)i++;const [a,b]=list[i-1],[c,d]=list[i];return b+(d-b)*(y-a)/(c-a)};
// The palm, seen the way the old hands were built: fingers along z, the thumb up
// along y, and the middle of the fist in the middle.
export function palmSeat(rig,i,board=false){
  const k=i?'L':'R',J=rig.me.T,wr=new T.Vector3(...J[i?9:6]),f=new T.Vector3(...J[18+i*15+6]).sub(wr).normalize(),p=new T.Vector3(...rig.me.palm[k]).normalize(),x=new T.Vector3(),y=new T.Vector3(),g=new T.Group();
  p.addScaledVector(f,-p.dot(f)).normalize();if(board){y.copy(p);x.crossVectors(y,f)}else{x.copy(p).multiplyScalar(i?-1:1);y.crossVectors(f,x)}
  g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,f));g.position.copy(f).multiplyScalar(.080).addScaledVector(p,board?.024:.016);rig.arms[i].wrist.add(g);return g;
}
// Behind the ear: across, up from the waist, out, the elbow, then the fingers and the palm.
const EAR=[-.118,.685,.025,.62,0,[.20,.95,-.10],[.46,.02,.88]];
export function follow(rig,{body,head,right,left,board=false,table=null,broad=.204,height=null}){
  const J=rig.me.T,sp=J[1],to=p=>p.map((v,i)=>v-sp[i]),eye=to(J[16]),lips=to(rig.me.lips),chin=to(rig.me.chin),collar=to(J[4]),top=rig.me.top-sp[1],skull=to(J[3]);
  // Old heights and depths, and the same places on this body.
  const tall=[[-.6,-.52],[0,0],[.443,collar[1]],[.585,chin[1]],[.653,lips[1]],[.752,eye[1]],[.785,eye[1]+.034],[.94,top],[1.4,top+.42]],deep=[[-.5,-.44],[0,0],[.17,lips[2]-.004],[.30,lips[2]+.108],[.7,lips[2]+.48]],wide=abs(collar[0])/broad;
  const seats=[palmSeat(rig,0),palmSeat(rig,1,board)],mouth=new T.Object3D();mouth.position.set(lips[0]-skull[0],lips[1]-skull[1],lips[2]-skull[2]);rig.head.add(mouth);right.seat=seats[0];left.seat=seats[1];head.lips=mouth;
  const inv=new T.Matrix4(),M=new T.Matrix4(),P=new T.Vector3(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),E=new T.Vector3(),G=new T.Vector3(),S=new T.Vector3(),F=new T.Vector3(),N=new T.Vector3(),W=new T.Vector3(),none=new T.Quaternion(),q=new T.Quaternion(),c=new T.Vector3();
  const rest=rig.arms.map(a=>a.shoulder.position.clone()),feetAt=[-1,1].map(s=>({x:s*.112,z:s<0?.035:-.020,out:s*(s<0?.20:.30)}));let sunk=0;
  function arm(a,i){
    const s=i?1:-1,real=rig.arms[i];a.hand.updateWorldMatrix(true,false);M.multiplyMatrices(inv,a.hand.matrixWorld);P.setFromMatrixPosition(M);M.extractBasis(X,Y,Z);X.normalize();Y.normalize();Z.normalize();
    M.multiplyMatrices(inv,a.elbow.matrixWorld);E.setFromMatrixPosition(M).sub(a.shoulder.position).normalize();
    const y=P.y,ay=along(tall,y),az=along(deep,P.z),by=smooth((y-.52)/.08)*(1-smooth((abs(P.x)-.17)/.08))*(1-smooth((P.z-.31)/.08));
    // An arm begins at the collarbone: it lifts and goes along.
    const up=smooth((ay-collar[1]+.06)/.34),out=smooth((P.z-.25)/.35),over=smooth((-s*P.x+.02)/.20);
    real.shoulder.position.set(rest[i].x-s*.022*over-s*.010*up,rest[i].y+(a.shoulder.position.y-.443)*.92+.030*up,rest[i].z+.022*out+.016*over);
    G.set(P.x*wide,ay,az);
    if(by>.001){rig.head.updateWorldMatrix(true,false);S.set(G.x-skull[0],G.y-skull[1],G.z-skull[2]);rig.head.localToWorld(S)}
    rig.spine.localToWorld(G);if(by>.001)G.lerp(S,by);
    // On the table a hand lies where the table is.
    if(table){const t=1-smooth((y-.24)/.16);if(t>0){W.setFromMatrixPosition(a.hand.matrixWorld);W.y=max(W.y,table.y+.012);G.lerp(W,t)}}
    F.copy(Z);N.copy(board&&i?Y:X);if(i&&!board)N.negate();F.transformDirection(rig.spine.matrixWorld);N.transformDirection(rig.spine.matrixWorld);
    const k=rig.root.getWorldScale(c).x;G.addScaledVector(F,-.080*k).addScaledVector(N,(board&&i?-.024:-.016)*k);
    E.x+=s*.10;E.y-=.12;E.z-=.06;E.transformDirection(rig.spine.matrixWorld);reach(rig,i,G,{pole:E,fingers:F,palm:N});
  }
  function legs(feet,x,y,z,list,dt){
    const h=rig.root.scale.x,hip=rig.hip,at=feetAt.map((f,i)=>{const a=feet?.[i],X=f.x+(a?a.x/h:0),Z=f.z+(a?a.z/h:0);let g=0;if(height){c.set(X,0,Z);rig.root.localToWorld(c);g=max(-.12,min(.12,(height(c.x,c.z)-rig.root.getWorldPosition(S).y)/h))}return {X,Z,Y:.062+g+(a?a.lift/h:0)}});
    let room=9;for(const f of at){const t=f.Y+sqrt(max(.2,.8165*.8165-(f.Z-z)**2-(f.X-x-Math.sign(f.X)*hip)**2))+.018,d=abs(room-t);room=min(room,t)-(d<.3?.014*log(1+exp(-d/.014)):0)}
    const d=y-room;const pelvis=y-.5*(d+sqrt(d*d+.0004));sunk=pelvis;rig.hips.position.set(x,pelvis,z);
    at.forEach((f,i)=>{const s=i*2-1,{hip:H,knee,ankle}=rig.legs[i],hx=s*hip*cos(list)+x,hy=pelvis-.02+s*hip*sin(list)*.8,dy=hy-f.Y,D=hypot(dy,f.X-hx),dist=min(.8185,hypot(D,f.Z-z)),bend=acos(sat(dist/.82)),out=feetAt[i].out;
      H.position.set(hx,hy,z);H.rotation.set(-(atan2(f.Z-z,D)+bend),.45*out,atan2(f.X-hx,dy));knee.rotation.x=2*bend;ankle.rotation.set(-(H.rotation.x+knee.rotation.x)+(feet?.[i]?.lift||0)*1.6,.55*out,-H.rotation.z)});
  }
  const walk={clock:0,spin:0,v:0};let talked=0;
  // An empty hand speaks the way everybody else's does here. One that holds
  // something keeps the old gestures, except that it finds the ear.
  function converse({on=false,free=false,speaking=false,gesture=null,level=0,size=.8},t,dt,far){
    talked=on?1.6:max(0,talked-dt);
    if(free&&talked>0)rig.speech.tick({clock:t},dt,{speaking,gesture:on?gesture:null,level,size,away:far,leave:!on});
    else if(on&&gesture?.kind==='listen')rig.hold(0,EAR,smooth(gesture.k*1.04));
  }
  return {seats,mouth,tick({t,dt,far=9,feet=null,hip=[0,0,0],spin=0,breath=0,loud=0,speech=null}){
    const h=rig.root.scale.x,list=max(-.11,min(.11,hip[0]/h*1.5));
    legs(feet,hip[0]/h,.8965+hip[1]/h,hip[2]/h,list,dt);
    // The pelvis goes along a little with everything the back does.
    const e=body.rotation;rig.hips.rotation.set(.22*e.x,.34*e.y,list);q.copy(rig.hips.quaternion).invert();rig.spine.quaternion.copy(q).multiply(body.quaternion);
    rig.ribs.scale.set(1+.010*breath*(1+loud),1+.004*breath,1+.024*breath*(1+loud));
    // Seven small bones, or at least two: the neck takes its share of every nod.
    rig.neck.quaternion.slerpQuaternions(none,head.quaternion,.38);q.copy(rig.neck.quaternion).invert();rig.head.quaternion.copy(q).multiply(head.quaternion);
    rig.root.updateWorldMatrix(true,false);rig.spine.updateWorldMatrix(true,false);body.updateWorldMatrix(true,false);inv.copy(body.matrixWorld).invert();
    arm(right,0);arm(left,1);if(speech)converse(speech,t,dt,far);walk.clock=t;walk.spin=spin;rig.after(walk,dt,far);
  }};
}
