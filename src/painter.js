import * as T from 'three';
import {drift} from './performance.js';
import {makeSoul,score} from './acting.js';
import {speaks,shapes} from './hands.js';
import {brush as brushOf} from './villagers.js';
// Vincent at work. Every gesture is a place for the hand and a direction for
// the brush. The arms are solved to reach it, the trunk and the feet answer.
const {PI,sin,cos,abs,min,max,exp,acos,atan2,hypot,floor,sqrt}=Math;
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>sat(x)**2*(3-2*sat(x));
const quint=x=>(x=sat(x),x*x*x*(x*(6*x-15)+10));
const hash=n=>{const x=sin(n*91.7+17.3)*43758.5453;return x-floor(x)};
const upper=.319,lower=.301;

// Reach a point with the wrist. The elbow hangs down and slightly outward.
const S=new T.Vector3(),E=new T.Vector3(),W=new T.Vector3(),n=new T.Vector3(),pole=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),f=new T.Vector3();
const m=new T.Matrix4(),q=new T.Quaternion(),h=new T.Quaternion(),bent=new T.Quaternion(),X=new T.Vector3(1,0,0);
export function reach(arm,target,side,elbowOut=0){
  S.copy(arm.shoulder.position);W.fromArray(target).sub(S);
  const far=upper+lower-.006,d=min(far,max(.17,W.length()));W.setLength(d);
  n.copy(W).divideScalar(d);
  // With the hand above the shoulder the elbow goes out to the side instead.
  const over=smooth((n.y+.15)/.9);pole.set(side*(.5+elbowOut+1.1*over),-1+.85*over,-.42-.35*over).addScaledVector(n,-pole.dot(n)).normalize();
  const a=(d*d+upper*upper-lower*lower)/(2*d);
  E.copy(n).multiplyScalar(a).addScaledVector(pole,sqrt(max(0,upper*upper-a*a)));
  y.copy(E).normalize().negate();f.copy(W).sub(E).normalize();
  z.copy(f).addScaledVector(y,-f.dot(y));{
    // A straight arm has no elbow to say how it is turned. Then the upper arm
    // stays the way it was, instead of rolling over from one frame to the next.
    const was=arm.roll??=new T.Vector3(0,0,1),l=z.length(),sure=smooth(l/.42);if(l>1e-4)z.divideScalar(l);
    z.multiplyScalar(sure).addScaledVector(was,1-sure).addScaledVector(y,-z.dot(y));if(z.lengthSq()<1e-4)z.set(0,0,1).addScaledVector(y,-y.z);z.normalize();
    was.lerp(z,.35+.65*sure).normalize();
  }
  x.crossVectors(y,z);
  arm.shoulder.quaternion.setFromRotationMatrix(m.makeBasis(x,y,z));
  const bend=acos(min(1,max(-1,-f.dot(y))));
  arm.elbow.rotation.set(-bend,0,0);
  return f;
}
// The handle lies across the fingers, so the wrist only bends, never screws.
// It cannot point straight along the forearm either: near that line the wrist
// keeps the side it is on, and it has a little inertia of its own.
function aim(arm,direction,lean,dt){
  const a=arm.memory??={up:new T.Vector3(0,1,0),turn:new T.Quaternion(),known:false};
  y.fromArray(direction).normalize();
  const c=y.dot(f);x.copy(y).addScaledVector(f,-c);
  const side=x.length();if(side>.25)x.divideScalar(side);else x.addScaledVector(a.up,.4).addScaledVector(f,-x.dot(f)).normalize();
  a.up.copy(x);
  if(abs(c)>.8)y.copy(x).multiplyScalar(.6).addScaledVector(f,.8*Math.sign(c));
  z.copy(f).addScaledVector(y,-f.dot(y)).normalize();x.crossVectors(y,z);
  h.setFromRotationMatrix(m.makeBasis(x,y,z)).multiply(q.setFromAxisAngle(z.set(0,0,1),-lean));
  if(a.known&&dt){
    const want=min(12.5,a.turn.angleTo(h)*21);a.speed+=(want-a.speed)*(1-exp(-dt*(want>a.speed?26:60)));a.turn.rotateTowards(h,a.speed*dt);
  }else{a.turn.copy(h);a.speed=0}
  a.known=true;h.copy(a.turn);if(arm.drag)h.multiply(q.setFromAxisAngle(y.set(0,1,0),arm.drag[0])).multiply(q.setFromAxisAngle(y.set(1,0,0),arm.drag[1]));
  bent.setFromAxisAngle(X,arm.elbow.rotation.x).premultiply(arm.shoulder.quaternion).invert();
  arm.hand.quaternion.copy(bent).multiply(h);
}
const turned=new T.Euler(),q2=new T.Vector3(),q3=new T.Vector3();
function hold(arm,angles){
  h.setFromEuler(turned.set(angles[0],angles[1],angles[2]));
  bent.setFromAxisAngle(X,arm.elbow.rotation.x).premultiply(arm.shoulder.quaternion).invert();
  arm.hand.quaternion.copy(bent).multiply(h);
}

// Channels: hand 0-2, brush 3-5, palette hand 6-8 and its tilt 9-11, trunk
// 12-14, head yaw pitch roll 15-17, hips 18-20, shoulders 21-22, brow 23.
const N=24,rate=[13,13,13,17,17,17,8.5,8.5,8.5,9,9,9,6.2,5.4,5.6,9.5,9.5,6.5,4.4,5,4.4,8,8,11];
const damp=[.8,.8,.8,.62,.62,.62,.85,.85,.85,.7,.7,.7,.82,.78,.78,.84,.84,.75,.8,.85,.8,.6,.6,.8];
const rest=[-.132,.324,.328,.2,.95,.2,.198,.186,.35,.28,.07,.24];

// Lay a solved arm over one that is posed by angles. w is how much of it.
const kept=[0,1,2].map(()=>new T.Quaternion());
export function overlay(arm,target,direction,side,w,lean=0){
  if(w<=.001)return;kept[0].copy(arm.shoulder.quaternion);kept[1].copy(arm.elbow.quaternion);kept[2].copy(arm.hand.quaternion);
  reach(arm,target,side);aim(arm,direction,lean,0);
  arm.shoulder.quaternion.slerp(kept[0],1-w);arm.elbow.quaternion.slerp(kept[1],1-w);arm.hand.quaternion.slerp(kept[2],1-w);
}
// A hand made of bones has a seat in its palm for whatever it holds.
const grasp=arm=>arm.seat||arm.hand;
export function makePainter({rig,body,head,right,left,tool,legs,coat,free}){
  const G=new Float64Array(N),P=new Float64Array(N),V=new Float64Array(N);
  let act='paint',began=0,length=9,turn=0,clock=0,first=true,loud=0,quiet=2,armed=true,gesture=0,kick=0,wasTalking=false,winked=0,visible=1;
  const feet=[-1,1].map(()=>({x:0,z:0,fx:0,fz:0,tx:0,tz:0,go:1,lift:0}));
  const list={true:['paint','measure','hum','paint','ponder','sweep','pipe','back','wipe','curse','paint','brow','stars','village','sweep','hair','step','paint','ear','kiss','measure','laugh','paint','blow','moon','stretch','nap'],
    false:['beard','pipe','trace','gaze','hum','village','rub','hair','stars','ear','brow','moon','trace','laugh','blow','ponder','nap','stretch','kiss','back','step']};
  // In the morning there are no stars to point at, and nothing he has to finish.
  list.morning=['morning','beard','village','hum','morning','pipe','gaze','laugh','rub','morning','hair','stretch','kiss','village','trace'];
  let shuffle=0,shuffleAt=-9,shuffles=0;
  // What he feels about what he is doing.
  const feels={paint:'intent',measure:'intent',ponder:'doubt',sweep:'awe',back:'doubt',wipe:'weary',curse:'annoyed',brow:'weary',village:'tender',ear:'pain',laugh:'laugh',stretch:'yawn',pipe:'calm',hum:'joy',hair:'intent',stars:'awe',moon:'mischief',blow:'weary',nap:'weary',kiss:'proud',step:'intent',beard:'doubt',trace:'tender',gaze:'awe',rub:'weary'};
  // For these he needs his hand, so the brush goes under the thumb first.
  const loose=new Set(['morning','pipe','hum','hair','stars','moon','blow','nap','kiss','ear','village','laugh','beard','trace']);
  // Smoke as he would have done it: one stroke that rolls itself up.
  const curl=i=>{const p=[],ix=[],n=30;for(let k=0;k<=n;k++){const u=k/n,a=u*(8.2+i)+i*1.7,r=.004+.052*u,w=.0085*sin(PI*min(1,u*1.05+.06))+.0015;for(const e of [-1,1])p.push((r+e*w)*cos(a),(r+e*w)*sin(a)*.82,0);if(k){const j=k*2;ix.push(j-2,j-1,j,j-1,j+1,j)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);return g};
  // A clay pipe and four small clouds.
  const oilOf=free?.mesh.material,pipe=oilOf?(()=>{const k=brushOf(oilOf,false,.05);k.rope([[0,.205,0,.0042],[0,.13,.006,.0046],[0,.05,.010,.0055],[0,.012,.012,.0085]],0xe9dcc0,7);k.rope([[0,-.018,.014,.010],[0,-.008,.020,.0175],[0,.018,.030,.0195],[0,.040,.036,.0185],[0,.039,.036,.010]],0xd9c39a,10);k.rope([[0,.034,.035,.012],[0,.0395,.036,.0125],[0,.040,.036,.001]],0xe0641c,8);const q=k.finish();q.position.set(...(right.seat?[.016,.030,.040]:[.020,.030,.062]));q.visible=false;grasp(right).add(q);return q})():null;
  const clouds=pipe?[0,1,2,3].map(i=>{const q=new T.Mesh(curl(i),new T.MeshBasicMaterial({color:[0xcfd8d6,0xb9cbd4,0xe6e0c8,0xc4d0dc][i],transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));q.visible=false;q.userData.at=-9;rig.add(q);return q}):[];let puffed=0,lastPuff=-9;
  const smoke=t=>{if(!pipe)return;const q=clouds[puffed++%clouds.length];q.userData.at=t;q.userData.x=body.position.x+.03*sin(puffed*2.1)-.02;q.userData.seed=puffed};
  let tapping=0;
  const soul=makeSoul('vincent',7);let felt=soul.tick(0,0,{}),turned2=0;
  // While he talks the brush waits under the thumb that holds the palette, so
  // the hand he thinks with is free. It is changed over, never swapped.
  let holding=true,trade=0,tradeAt=-9,phrase=0,phraseAt=-9,wasAt=[0,0,0];const drag=[0,0],dragV=[0,0];
  function wants(it,t){
    if(it===holding){trade=0;return}
    if(!trade){trade=1;tradeAt=t}
    const u=t-tradeAt,d=hypot(P[0]-P[6]+.03,P[1]-P[7]-.05,P[2]-P[8]-.02);
    if(u>.26&&d<.10||u>.75){holding=it;trade=0;grasp(it?right:left).add(tool)}
  }
  const legMesh=legs?.geometry,legRest=legMesh?.attributes.position.array.slice();
  legMesh?.attributes.position.setUsage?.(T.DynamicDrawUsage);

  const hem=coat?.geometry,hemRest=hem?.attributes.position.array.slice(),tail={x:0,z:0,vx:0,vz:0};hem?.attributes.position.setUsage?.(T.DynamicDrawUsage);
  const put=(i,...v)=>{for(let k=0;k<v.length;k++)G[i+k]=v[k]};
  // Look at a point in front of him, shared between the neck and the trunk.
  function watch(px,py,pz,share=.72){
    const dx=px,dy=py-.72,dz=pz-.06;
    G[15]=max(-.95,min(.95,atan2(dx,dz)))*share;G[16]=max(-.62,min(.62,-atan2(dy,hypot(dx,dz))))*share;
  }
  function brushAt(px,py,pz,dx,dy,dz){
    const l=hypot(dx,dy,dz);dx/=l;dy/=l;dz/=l;
    put(0,px-.28*dx,py-.28*dy,pz-.28*dz-.02,dx,dy,dz);
  }
  function step(i,x,z){const a=feet[i];if(a.go<1||hypot(a.tx-x,a.tz-z)<.012)return;a.fx=a.x;a.fz=a.z;a.tx=x;a.tz=z;a.go=0}
  // Dip, turn the bristles in the colour, wipe off what is too much.
  function load(u){
    const down=smooth(u/.5)*smooth((2.1-u)/.35),a=u*7.5,r=.03*smooth((u-.45)*3);
    const pick=[[.03,.02],[-.05,-.03],[.06,-.05],[-.02,.05]][turn%4],drag=.07*smooth((u-1.5)*3);
    brushAt(.285+pick[0]+r*cos(a)-drag,.24+.13*(1-down)+.008*sin(2*a),.43+pick[1]+r*sin(a),.5,-.72,.32);
    put(6,.185,.2+.03*down,.335,.2-.1*down,.03,.2);
    watch(.2,.2,.42,.62);put(12,.085*down,.13,-.02);G[17]=.06;G[23]=-.25;
  }
  // One touch: draw back, commit, lift off. The next begins where it is needed.
  function touch(k,v){
    const c=[-.13,.8,.69],r=.15-.012*(k%6),a0=k*1.13+turn*.7,span=(.8+.55*hash(k+turn))*(k%3===2?-1:1);
    const at=a=>[c[0]+r*1.15*cos(a),c[1]+r*.8*sin(a)];
    const go=quint((v-.24)/.44),off=smooth((v-.7)/.3),next=at((k+1)*1.13+turn*.7),here=at(a0+span*go-.16*smooth(v/.2)*(1-smooth((v-.2)/.1)));
    const px=mix(here[0],next[0],off),py=mix(here[1],next[1],off)+.03*sin(PI*off);
    const press=smooth((v-.12)/.12)*(1-off),pz=c[2]-.075*(1-press);
    const along=span*sin(PI*sat((v-.2)/.5))*.42;
    brushAt(px,py,pz,.1-along*sin(a0),.55+along*cos(a0),.8);
    return [px,py,press];
  }
  let puffing=0,dozing=0,kept2=false;
  function perform(u,brush){
    puffing=dozing=tapping=0;if(pipe&&act!=='pipe')pipe.visible=false;
    const breathe=sin(clock*1.5);
    put(0,...(brush?rest:[-.275,-.115,.12,-.05,.75,.7]));put(6,.198,.186+.004*breathe,.35,.28,.07,.24);
    put(12,.014,0,0,0,0,0,0,0,0,0,0,0);
    G[15]=.22*drift(clock*.21,3);G[16]=-.06+.1*drift(clock*.24,4);{const w=max(-1,min(1,2.3*drift(clock*.13,7)));G[18]=.046*w;G[19]=-.011*w*w;G[14]=-.02*w}
    if(act==='paint'){
      if(u<2.1){load(u);return 9.6}
      let k=0,w=u-2.1-.35,d;
      if(w<0){brushAt(-.02,.68,.62,.1,.8,.6);watch(-.1,.9,.8);return 9.6}
      while(k<9&&w>(d=.62+.42*hash(k*3.1+turn))){w-=d;k++}
      if(k<8){
        const [px,py,press]=touch(k,w/d);
        watch(px+.05,py+.06,.8,.66);G[12]=-.03-.045*press;G[13]=-.1+.55*px;G[14]=-.12*(px+.13);G[17]=-.05+.4*(px+.13);
        G[18]=.035*(px+.13)*8;G[20]=.012+.02*press;G[21]=.02*press;G[23]=.35-.5*press;
        put(6,.21,.17,.33,.32,.1,.27);
        return 9.6;
      }
      // Weight on the back foot: is it right?
      const p=smooth(w/.6);put(0,mix(-.2,-.24,p),mix(.55,.3,p),mix(.45,.33,p),.1,.8,.55);
      watch(-.15,1.05,1,.75);G[12]=-.075*p;G[17]=.16*sin(clock*.8);G[20]=-.05*p;G[23]=.3;return 9.6;
    }
    if(act==='sweep'){
      // A long arc for the great whirl. It begins in the feet.
      const v=u<1?0:quint((u-1)/2.5)-quint((u-4.1)/2.1),a=mix(3.5,-.55,v),open=smooth(u/.9)*smooth((6.7-u)/.6);
      const tx=-.13+.29*cos(a)*open,ty=.78+.17*sin(a)*open;
      brushAt(tx,ty,.66,.12-.4*sin(a)*open,.6+.25*cos(a)*open,.72);
      watch(tx,ty+.08,.78,.75);G[12]=-.06-.04*sin(a);G[13]=mix(-.42,.34,v)*open;G[14]=mix(.07,-.08,v)*open;G[18]=mix(-.05,.055,v)*open;G[19]=-.018*sin(PI*v)*open;
      G[17]=mix(-.1,.12,v);G[21]=.03*open;G[23]=.45;put(6,.24-.05*v,.14+.05*v,.3,.3,.1,.34-.2*v);return 6.9;
    }
    if(act==='measure'){
      const k=smooth(u/.8)*smooth((4.6-u)/.7),slide=.055*smooth(sin(u*2.1)*2.2+.4);
      put(0,mix(-.132,-.09,k),mix(.33,.61+slide*.4,k),mix(.32,.6,k),.02,1,.05);
      watch(-.06,.86,.8,.8);G[12]=-.045*k;G[13]=.12*k;G[17]=-.17*k;G[18]=-.03*k;G[20]=-.03*k;G[23]=-.55*k;winked=k;put(6,.2,.12,.31,.36,.05,.3);return 4.9;
    }
    if(act==='ponder'){
      const k=smooth(u/.9)*smooth((6.2-u)/.8),tap=.012*max(0,sin(u*5.3))*smooth(sin(u*.9)*3);
      put(0,mix(rest[0],-.075,k),mix(rest[1],.49+tap,k),mix(rest[2],.235,k),mix(.2,-.72,k),mix(.95,.62,k),.3);
      G[15]=.3*sin(u*.7+.4)*k;G[16]=mix(-.05,-.26+.14*sin(u*.9),k);G[17]=.13*k;G[12]=-.03*k;G[14]=.05*k;G[18]=.05*k;G[20]=-.02*k;G[23]=.25*sin(u*1.1)*k;
      put(6,.2,mix(.186,.1,k),.29,.36,.05,.36);return 6.4;
    }
    if(act==='wipe'){
      const k=smooth(u/.6)*smooth((3.3-u)/.6),r=sin(u*10.5)*k*smooth((u-.4)*3);
      put(0,mix(rest[0],-.14,k),mix(rest[1],.17+.035*r,k),mix(rest[2],.26,k),mix(.2,.62,k),mix(.95,-.62+.12*r,k),mix(.2,.12,k));
      watch(.08,.1,.3,.5);G[12]=.075*k;G[13]=-.05*r;G[21]=.012*r;G[23]=-.2;return 3.6;
    }
    if(act==='brow'){
      const k=smooth(u/.8)*smooth((3.2-u)/.8),w=quint((u-1)/1.05);
      put(0,mix(rest[0],mix(.045,-.13,w),k),mix(rest[1],.765,k),mix(rest[2],.225,k),mix(.2,-.85,k),mix(.95,.4,k),.32);
      G[16]=.12*k;G[15]=mix(.1,-.14,w)*k;G[12]=.05*k;G[21]=.03*k;G[17]=-.08*k;G[23]=-.4*k;
      const sigh=smooth((u-2.3)/.5)*smooth((4.2-u)/1.1);G[12]+=.05*sigh;G[21]-=.022*sigh;G[22]-=.022*sigh;G[16]+=.1*sigh;return 4.4;
    }
    if(act==='back'){
      // Two steps away from the picture, and back again.
      const k=smooth((u-.3)/.9)*smooth((5.4-u)/.9);
      if(u>.25&&u<4.4)step(0,-.015,-.17);if(u>.75&&u<4.4)step(1,.02,-.11);if(u>4.5)step(1,0,0);if(u>5)step(0,0,0);
      G[20]=-.125*k;G[18]=-.03*k;put(0,-.23,mix(.32,.12,k),mix(.33,.27,k),-.1,mix(.95,.5,k),.6);
      G[15]=.36*sin((u-1.2)*1.2)*k;G[16]=-.3*k;G[17]=.15*sin(u*1.4)*k;G[12]=-.07*k;G[23]=.5*k;put(6,.21,.11,.3,.4,.05,.34);return 6.3;
    }
    if(act==='beard'){
      const k=smooth(u/.9)*smooth((5-u)/.8),s=sin(u*3.4)*.5+.5;
      put(0,mix(-.27,-.045,k),mix(-.06,.555-.045*s,k),mix(.17,.215+.012*s,k),mix(-.12,-.55,k),mix(.55,.7,k),mix(.8,.35,k));
      G[16]=-.08*k;G[15]=.25*sin(u*.6)*k;G[17]=.1*k;G[18]=.045*k;G[12]=.02*k;G[23]=.3*sin(u*.9);return 5.4;
    }
    if(act==='trace'){
      // The hand remembers. It paints with a finger where the brush was.
      const k=smooth(u/.9)*smooth((6.4-u)/.9),a=u*1.55+.5*sin(u*.8),r=.13*(1-.45*smooth((u-2)/3.5));
      put(0,mix(-.27,-.18+r*cos(a),k),mix(-.06,.55+r*.7*sin(a),k),mix(.17,.46,k),.05-.3*sin(a),.75,.5);
      watch(-.1+r*cos(a),.95+r*sin(a),.9,.75);G[13]=-.1*k+.35*r*cos(a)*k;G[18]=.18*r*cos(a)*k;G[12]=-.05*k;G[23]=.35;return 6.8;
    }
    if(act==='gaze'){
      const k=smooth(u/1.2)*smooth((6-u)/1);
      put(0,mix(-.27,-.235,k),mix(-.06,.005,k),mix(.17,.13,k),.5,.7,.4);G[15]=.45*sin(u*.62)*k;G[16]=-.36*k;G[12]=-.07*k;G[18]=-.05*k;G[23]=.6*k;return 6.5;
    }
    if(act==='morning'){
      // Nothing left to do with his hands. He shuts his eyes, lets the light
      // have his face, and looks again to see whether it is still there.
      const k=smooth(u/1.5)*(kept2?1:smooth((9.6-u)/1.2)),shut=smooth((u-3)/.6)*smooth((5.4-u)/.6);
      put(0,mix(-.27,-.262,k),mix(-.06,-.115,k),mix(.17,.115,k),.1,-.75,.5);
      G[15]=(.13*sin(u*.45)-.05)*k*(1-shut);G[16]=(-.13-.13*shut)*k;G[17]=.05*shut;G[12]=(-.045+.012*sin(u*1.05))*k;G[19]=.007*k*(1+shut);G[21]=G[22]=-.006*k;G[23]=.45*k*(1-shut);
      feels.morning=u<2.6?'awe':u<6.5?'tender':'joy';dozing=shut;return 9.9;
    }
    if(act==='rub'){
      // Paint in the lines of the thumb.
      const k=smooth(u/.8)*smooth((4.2-u)/.8),r=sin(u*7.6)*k;
      put(0,mix(-.27,-.09,k),mix(-.06,.2+.012*r,k),mix(.17,.36,k),.35,.55+.1*r,.7);watch(-.05,.2,.4,.6);G[12]=.055*k;G[23]=-.2;return 4.6;
    }
    if(act==='curse'){
      // That was the wrong blue. He flings a hand at it, and then has to smile.
      const fling=smooth((u-.35)/.22)*smooth((1.5-u)/.6),head=smooth((u-1.2)/.4)*smooth((3-u)/.5),back=smooth((u-3.1)/.5)*smooth((5.2-u)/.8);
      put(0,mix(rest[0],-.44,fling),mix(rest[1],.42,fling),mix(rest[2],.36,fling),mix(.2,-.9,fling),mix(.95,.35,fling),mix(.2,.4,fling));
      if(back>0){put(0,mix(rest[0],-.03,back),mix(rest[1],.62,back),mix(rest[2],.235,back),mix(.2,.75,back),mix(.95,.55,back),.3)}
      G[13]=-.24*fling;G[12]=-.05*fling+.05*head+.06*back;G[15]=.1+.3*sin(u*8)*head;G[16]=.12*head+.24*back;G[17]=.1*fling-.06*back;G[18]=-.05*fling;G[21]=.03*fling;feels.curse=u<2.9?'annoyed':u<4.6?'mischief':'intent';return 5.6;
    }
    if(act==='village'){
      // A hand over the eyes: is there still light down there?
      const k=smooth(u/.8)*smooth((5.9-u)/.8);
      put(0,mix(rest[0],-.085,k),mix(rest[1],.80,k),mix(rest[2],.2,k),mix(.2,.95,k),mix(.95,.18,k),.3);
      G[15]=mix(G[15],-.62+.28*sin(u*.75),k);G[16]=.05*k;G[13]=-.2*k;G[14]=.04*k;G[18]=-.055*k;G[19]=-.008*k;G[12]=.03*k;feels.village=u<3.4?'curious':'tender';return 6.3;
    }
    if(act==='ear'){
      // Cold air finds it. The hand goes up before he has thought about it.
      const k=smooth(u/.75)*smooth((4.6-u)/.9),flinch=smooth((u-.8)/.12)*exp(-max(0,u-.9)*2.6);
      put(0,mix(rest[0],right.seat?.128:.075,k),mix(rest[1],right.seat?.690:.695,k),mix(rest[2],right.seat?.120:.175,k),mix(.2,.35,k),mix(.95,.9,k),mix(.2,-.1,k));
      G[17]=(-.15-.1*flinch)*k;G[15]=-.24*k;G[16]=.10*k+.08*flinch;G[12]=.045*k+.05*flinch;G[14]=.05*k;G[21]=.03*flinch;G[22]=.024*k;G[18]=.04*k;feels.ear=u<1.9?'pain':u<3.6?'sad':'calm';return 5.2;
    }
    if(act==='laugh'){
      // Something somebody said, years ago.
      const k=smooth((u-.3)/.5)*smooth((3.6-u)/1),j=sin(clock*19)*k;
      put(0,mix(rest[0],-.2,k),mix(rest[1],.2,k),mix(rest[2],.34,k),mix(.2,-.2,k),mix(.95,.8,k),.5);
      G[12]=-.06*k+.012*j;G[16]=-.19*k+.02*j;G[17]=.12*k;G[21]=(.014+.006*j)*k;G[22]=(.014+.006*j)*k;G[15]=.2*k;feels.laugh=u<.35?'surprise':u<3?'laugh':'tender';return 4.4;
    }
    if(act==='pipe'){
      // Out of the pocket, two long draws, and a look at what the smoke does.
      const pocket=smooth(u/.8)*(1-smooth((u-1.1)/.6)),out=smooth((u-1.1)/.7)*(1-smooth((u-10.4)/.7)),draw=smooth((u-2.1)/.6)*(1-smooth((u-4.1)/.5))+smooth((u-6.6)/.6)*(1-smooth((u-8.4)/.5)),away=smooth((u-10.5)/.6)*(1-smooth((u-11.4)/.5));
      const at=[mix(-.235,-.17,out),mix(-.04,.30,out),mix(.12,.36,out)],mouthAt=[-.115,.475,.215];
      put(0,...[0,1,2].map(i=>mix(mix(rest[i],at[i],max(pocket,out,away)),mouthAt[i],draw)),mix(.1,.1,draw),.92,mix(.25,.35,draw));
      if(pipe)pipe.visible=u>1&&u<10.9;
      for(const s of [4.5,4.95,5.5,8.8,9.3])if(u>s&&lastPuff<s&&u<s+.3){lastPuff=s;smoke(clock)}if(u<1)lastPuff=-9;
      const blow=smooth((u-4.4)/.2)*(1-smooth((u-5.5)/.4))+smooth((u-8.7)/.2)*(1-smooth((u-9.5)/.4));puffing=blow;
      G[15]=mix(.1,-.28+.25*sin(u*.6),max(blow,out*.5));G[16]=mix(-.04,-.24,blow)+.08*draw;G[17]=.08*blow;G[12]=-.03*out-.05*blow;G[18]=.055*smooth((u-1.5)/1.5)*(1-smooth((u-10)/1.4));G[19]=-.009*sat(u-1.5)*(1-smooth((u-10)/1.4));G[14]=-.03*out;feels.pipe=blow>.4?'tender':draw>.4?'intent':'calm';return 12.2;
    }
    if(act==='hum'){
      // Something from Brabant, conducted with two fingers and one foot.
      const k=smooth(u/.8)*smooth((8.4-u)/.9),a=u*3.6;tapping=k;
      put(0,mix(rest[0],-.19+.09*sin(a),k),mix(rest[1],.44+.07*cos(a*2),k),mix(rest[2],.40,k),mix(.2,.3*cos(a),k),.9,.4);put(6,.198+.02*sin(a),.186+.018*cos(a),.35);
      G[15]=.16*sin(a*.5)*k;G[16]=-.07*k+.05*cos(a*2)*k;G[17]=.13*sin(a*.5+.6)*k;G[18]=.05*sin(a*.5)*k;G[19]=-.006*abs(sin(a*.5))*k;G[13]=.10*sin(a*.5+.4)*k;G[14]=-.045*sin(a*.5)*k;G[21]=.012*max(0,sin(a))*k;G[22]=.012*max(0,-sin(a))*k;puffing=.3*k*max(0,sin(a));feels.hum=u<6?'joy':'tender';return 9.2;
    }
    if(act==='hair'){
      const k=smooth(u/.6)*smooth((3.4-u)/.6),w=quint((u-.7)/1.1);
      put(0,mix(rest[0],mix(-.02,-.075,w),k),mix(rest[1],mix(.80,.83,w),k),mix(rest[2],mix(.20,-.02,w),k),mix(.2,.2,k),mix(.95,.6,k),mix(.2,-.5,k));
      G[16]=mix(.12,-.14,w)*k;G[17]=-.09*k;G[15]=.10*k;G[12]=mix(.04,-.05,w)*k;G[21]=.032*k;feels.hair=u<2?'intent':'proud';return 4.2;
    }
    if(act==='stars'){
      // One, two, three. He always loses count at the same place.
      const k=smooth(u/.8)*smooth((7.4-u)/.9),i=min(5,floor(max(0,u-.8)/.85)),v=sat((u-.8-i*.85)/.3),A=[[-.30,.86],[-.16,.95],[-.02,.90],[.05,.80],[-.24,.98],[-.36,.90]],p=A[max(0,i-1)],n=A[i],e=quint(v);
      put(0,mix(rest[0],mix(p[0],n[0],e),k),mix(rest[1],mix(p[1],n[1],e)+.03*sin(PI*v),k),mix(rest[2],.27,k),-.1,.9,.35);
      G[15]=(mix(p[0],n[0],e)*1.1+.1)*k;G[16]=(-.32-.25*(mix(p[1],n[1],e)-.8))*k+.05*sin(PI*v);G[12]=-.09*k;G[14]=.05*k;G[18]=-.05*k;G[19]=.006*k;G[21]=.02*k;const lost=smooth((u-5.7)/.4)*smooth((7.6-u)/.5);G[17]=.17*lost;G[15]+=.16*sin(u*7)*lost;feels.stars=u<5.7?'awe':'mischief';return 8.1;
    }
    if(act==='moon'){
      // A small bow to the moon. They have worked together for years.
      const k=smooth(u/.7)*smooth((5-u)/.7),d=smooth((u-1.5)/.6)*(1-smooth((u-2.7)/.7)),lift=smooth((u-3.2)/.4)*(1-smooth((u-4.3)/.5));
      put(0,mix(rest[0],mix(-.06,-.34,lift),k),mix(rest[1],mix(.34,.86,lift),k),mix(rest[2],mix(.22,.24,lift),k),mix(.2,mix(.6,-.2,lift),k),mix(.95,.8,k),.25);put(6,mix(.198,.33,d),mix(.186,.24,d),mix(.35,.16,d));
      G[12]=.34*d-.06*lift;G[16]=-.30*k+.40*d-.05*lift;G[15]=-.34*k;G[20]=-.09*d;G[17]=.08*lift;G[13]=-.10*k;feels.moon=d>.4?'tender':'mischief';return 5.7;
    }
    if(act==='blow'){
      const k=smooth(u/.6)*smooth((4.6-u)/.7),b=smooth((u-.8)/.3)*(1-smooth((u-1.8)/.3))+smooth((u-2.4)/.3)*(1-smooth((u-3.2)/.3));
      put(0,mix(rest[0],-.03,k),mix(rest[1],.565-.02*b,k),mix(rest[2],.235,k),.2,.8,.5);G[16]=.10*k+.05*b;G[12]=.06*k;G[21]=.034*k;G[22]=.030*k;G[14]=.012*sin(u*15)*k*(1-b);G[18]=.03*sin(u*2.4)*k;puffing=b;return 5.4;
    }
    if(act==='nap'){
      // Standing up, for four seconds. Nobody saw it.
      const f=smooth((u-.6)/2.2)*(1-smooth((u-4.05)/.13)),j=smooth((u-4.05)/.12)*exp(-max(0,u-4.2)*2.2),look=smooth((u-4.9)/.4)*(1-smooth((u-6.6)/.5));
      put(0,mix(rest[0],-.225,f),mix(rest[1],-.02,f),mix(rest[2],.15,f),-.1,.6,.6);put(6,.198,.186-.10*f+.07*j,.35-.04*f,.28+.22*f,.07,.24);
      G[16]=.42*f-.20*j;G[17]=.16*f;G[12]=.13*f-.09*j;G[18]=.05*f;G[19]=-.014*f+.012*j;G[21]=-.02*f+.036*j;G[22]=-.02*f+.036*j;G[15]=.75*sin((u-4.9)*3.2)*look;feels.nap=u<3.9?'weary':u<5?'surprise':'mischief';dozing=f;return 7.4;
    }
    if(act==='kiss'){
      // That yellow. He sends it a kiss from the fingertips.
      const k=smooth(u/.6)*smooth((3.6-u)/.7),go=smooth((u-1.15)/.22);
      put(0,mix(rest[0],mix(-.035,-.33,go),k),mix(rest[1],mix(.60,.66,go),k),mix(rest[2],mix(.215,.40,go),k),mix(.3,-.6,go),.8,.35);
      G[12]=mix(.03,-.10,go)*k;G[16]=mix(.05,-.22,go)*k;G[13]=-.16*go*k;G[17]=.10*k;G[21]=.02*k;G[19]=.008*go*k;puffing=(1-go)*k*.7;feels.kiss=u<1.2?'intent':'joy';return 4.4;
    }
    if(act==='step'){
      // Nose to the canvas, to see how that stroke was done.
      const k=smooth((u-.3)/.9)*smooth((5.6-u)/.9);if(u>.2&&u<4.6)step(1,.02,.17);if(u>.7&&u<4.6)step(0,0,.10);if(u>4.8)step(0,0,0);if(u>5.2)step(1,0,0);
      G[20]=.115*k;G[12]=.19*k;G[16]=-.12*k+.05*sin(u*1.9)*k;G[15]=(-.12+.16*sin(u*1.3))*k;G[17]=.15*sin(u*.9)*k;put(0,mix(rest[0],-.21,k),mix(rest[1],.20,k),mix(rest[2],.22,k),.1,.9,.3);put(6,.235,.12,.26);G[23]=-.3;feels.step=u<3.4?'intent':'proud';return 6.6;
    }
    if(act==='stretch'){
      const k=smooth(u/1.1)*smooth((4.4-u)/1);
      put(0,mix(rest[0],-.40,k),mix(rest[1],.62,k),mix(rest[2],-.02,k),mix(.2,-.7,k),mix(.95,.75,k),mix(.2,-.2,k));put(6,mix(.198,.38,k),mix(.186,.42,k),mix(.35,.12,k),.36,.05,.36);
      G[12]=-.13*k;G[16]=-.16*k;G[17]=.1*sin(u*1.3)*k;G[21]=.032*k;G[22]=.026*k;G[19]=.006*k;G[20]=.05*k;feels.stretch=u<3.4?'yawn':'calm';return 5;
    }
    return 5;
  }
  // The hand says what the word says. Each place is [hand, brush direction],
  // and some of them keep moving while they are held.
  function signal(kind,u,big){
    const w=clock;
    switch(kind){
      case 'self':return [-.055,.33+.006*sin(w*2),.205,.6,.78,.2];
      case 'you':return [-.21,.37,.44+.05*big,-.15,.42,.9];
      case 'sky':return [-.33,.80+.05*big,.24,-.18,1,.3];
      case 'down':return [-.30,.21,.42,-.45,-.35,.8];
      case 'far':return [-.44-.04*big,.42,.26,-.92,.36,.22];
      case 'small':return [.035,.29+.006*sin(w*5),.37,.55,.72,.35];
      case 'big':return [-.46,.46+.06*big,.28,-.85,.62,.2];
      case 'paint':return [-.17+.10*cos(w*4.4),.50+.075*sin(w*4.4),.45,.1-.3*sin(w*4.4),.6+.3*cos(w*4.4),.75];
      case 'hand':return [-.10,.43,.33,-.25+.35*sin(w*1.7),.95,.3];
      case 'listen':return [-.175,.70,.075,-.35,.9,.15];
      case 'light':return [.02,.35+.008*sin(w*3),.33,.35,.8,.5];
      case 'count':return [-.17,.47+.035*abs(sin(u*5.2))*exp(-u*.9),.33,-.05,1,.25];
      case 'wait':return [-.19,.50,.43,0,1,.12];
      case 'eyes':{const go=smooth((u-.32)/.35);return [mix(-.09,-.27,go),mix(.66,.44,go),mix(.24,.43,go),mix(-.1,-.5,go),mix(.9,.45,go),mix(.4,.8,go)]}
      case 'give':return [-.20,.30+.02*big,.46,-.45,.55,.75];
      case 'shrug':return [-.36,.20,.34,-.85,.35,.45];
      case 'no':return [-.23+.09*sin(u*9)*exp(-u*1.1),.33,.40,-.2,.9,.4];
    }
    return null;
  }
  // Speech. A stressed word starts the next gesture and nudges the head.
  let hand_='rest';
  const places=[[-.23,.27,.41,-.85,.45,.1],[-.09,.33,.31,-.25,.9,.25],[-.38,.29,.33,-.95,.25,.1],[-.25,.40,.42,-.35,.9,.15],[-.12,.42,.30,-.6,.75,.2],[-.30,.21,.40,-.95,.15,0]];
  const signs=[[-.19,.4,.41,.12,.9,.42],[-.075,.33,.245,.62,.76,.15],[-.33,.31,.4,-.42,.66,.62],[-.27,.47,.45,-.25,.5,.83],[-.09,.5,.255,-.66,.7,.26],[-.22,.27,.43,.1,.42,.9]];
  function converse(dt,level,brush,yaw,offer,speech,age){
    loud+=(level-loud)*(1-exp(-dt*(level>loud?20:7)));
    if(level<.2)armed=true;
    // A stressed word nudges the head and the hand that is already up.
    if(armed&&level>.42){armed=false;if(clock-kick>.5){kick=clock;V[16]+=.62*(.6+level);V[12]+=.14;V[1]-=.3*level}}
    const F=felt.frame,b=felt.gesture,big=F.size,beat=exp(-(clock-kick)*3.4);
    // Between the words that mean something the hand keeps time with the voice:
    // a new place for every few syllables, palm turning as the thought does.
    if(kick>phraseAt+.7||clock-phraseAt>1.7&&loud>.12){phraseAt=max(kick,clock-.01);phrase++;if(phrase%3===0){const w=hash(phrase*3.3)-.5,fwd=.05*F.lean*8+.05*(hash(phrase*7.1)-.4),i=w>0?1:0;step(i,.05*w,fwd);step(1-i,.03*w,fwd*.4)}}
    const talk=sat(loud*3.2)*(1-offer),idle=places[phrase%places.length],calm=[-.225,.115,.255,-.55,.80,.15],base=calm.map((v,i)=>mix(v,idle[i],talk*(.55+.4*sat(big))));
    let at=b&&signal(b.kind,b.u,sat(big));const k=(at?b.k:0)*(1-offer)*(.72+.28*sat(big));
    if(at){
      // Wind up the other way, strike, and let every stress push it further.
      const wind=sin(PI*sat(b.u/.24))*.055;at=[...at];at[1]-=wind;at[2]-=wind*.8;at[0]+=wind*.4;
      const out=b.kind==='sky'?[0,.05,.01]:b.kind==='far'?[-.05,.01,.01]:b.kind==='self'?[.01,-.015,-.02]:[-.012,-.035,.03];for(let i=0;i<3;i++)at[i]+=out[i]*beat;
    }
    // Fingers say half of it.
    if(free){const s=trade?'pinch':offer>.4?'open':at&&k>.25?speaks[b.kind]:talk>.3?['soft','open','pinch','soft','cup','open'][phrase%6]:'rest';
      hand_=b?.kind==='count'&&k>.25?(b.u<.5?'one':b.u<1?'two':'three'):s==='two'&&b.u>.75?'point':s}
    for(let i=0;i<6;i++)G[i]=at?mix(base[i],at[i],k):base[i];
    G[1]+=.025*loud*(1-k)-.05*beat*(1-k)*talk;G[2]+=.02*loud+.03*beat*(1-k)*talk;
    put(6,.198+.01*loud,.186+.02*beat*k,.35,.28,.07,.24);
    if(at&&(b.kind==='big'||b.kind==='shrug'))put(6,mix(.198,.36,k),mix(.186,.22,k),mix(.35,.3,k),.34,.07,.40);
    if(at&&(b.kind==='small'||b.kind==='light'))put(6,mix(.198,.17,k),mix(.186,.2,k),mix(.35,.34,k),.2,.02,.2);
    const face=yaw,up=at?k:0;
    // Every channel starts from nothing: the gestures below only add.
    for(let i=12;i<N;i++)G[i]=0;
    put(12,.012+.02*loud+.035*beat*talk,.17*face+.22*F.turn-.55*(P[0]+.2)*sat(k+talk)*(1-offer),-.3*F.tilt*.4+.10*(P[0]+.2)*sat(k+talk));
    G[15]=.74*face+.5*F.turn;G[16]=-.015-.02*loud;G[17]=.03*drift(clock*.6,21);
    // The eyes go where the hand sends them, the head follows and comes back.
    if(at){
      if(b.kind==='sky'){G[16]-=.30*up;G[15]-=.18*up;G[12]-=.05*up;G[19]+=.004*up}
      if(b.kind==='down'){G[16]+=.20*up;G[15]-=.16*up;G[12]+=.05*up}
      if(b.kind==='far'){const h=smooth(b.u/.3)*smooth((1.5-b.u)/.5);G[15]-=.62*h;G[13]-=.18*up;G[14]+=.04*up;G[18]-=.03*up}
      if(b.kind==='hand'){G[16]+=.24*up;G[15]-=.20*up}
      if(b.kind==='listen'){G[17]+=.20*up;G[15]-=.20*up;G[16]+=.03*up;G[12]+=.035*up;G[14]+=.05*up}
      if(b.kind==='small'||b.kind==='light'){G[16]+=.17*up;G[12]+=.04*up}
      if(b.kind==='big'){G[12]-=.04*up;G[16]-=.06*up}
      if(b.kind==='shrug'){G[21]+=.036*up;G[22]+=.036*up;G[17]+=.10*up;G[19]-=.004*up}
      if(b.kind==='you'||b.kind==='give'){G[12]+=.045*up;G[20]+=.025*up}
      if(b.kind==='self'){G[17]-=.05*up;G[16]+=.035*up}
      if(b.kind==='paint'){G[15]-=.12*up;G[13]+=.06*sin(clock*4.4)*up}
    }
    const hips=max(-1,min(1,2*drift(clock*.19,8)));
    {const sway=max(-1,min(1,1.5*hips+(phrase%2?-.55:.55)*talk));G[18]+=.048*sway;G[19]-=.009*sway*sway;G[14]-=.035*sway;G[17]+=.03*sway}G[20]+=.012*loud;G[21]+=.010*k;
    // Handing over: the brush lies across an open palm, held out and up.
    if(trade){const to=[P[6]-.035,P[7]+.055,P[8]+.03,.75,.62,.2];for(let i=0;i<6;i++)G[i]=to[i];G[16]+=.22;G[15]+=.18;put(6,.155,.20,.35)}
    const gift=[-.204,.505,.499,.32,.86,.4];for(let i=0;i<6;i++)G[i]=mix(G[i],gift[i],offer);
    G[12]+=.06*offer;G[16]-=.03*offer;G[20]+=.03*offer;
  }
  // The mood sits in the whole body, whatever the hands are doing.
  function carry(w){
    const F=felt.frame;G[12]+=w*(F.lean+.02*felt.laugh);G[16]+=w*(F.chin+felt.nod+.02*felt.laugh);G[17]+=w*F.tilt;G[15]+=w*felt.shake;G[21]+=w*(F.shoulders+.006*felt.laugh);G[22]+=w*(F.shoulders+.006*felt.laugh);G[19]+=w*F.rise*.5;
  }
  return {
    get holding(){return holding},get hand(){return hand_},
    get since(){return clock-began},
    get wink(){return winked},get brow(){return P[23]},get act(){return act},get feet(){return feet},get hip(){return [P[18],P[19],P[20]]},get felt(){return felt},
    tick(t,dt,{talking,level=0,brush,attend=0,yaw=0,offer=0,reduced,near=1,speech=null,age=0,listening=0,tone,heard=9,spin=0,morning=false,act:told=null,mood=null,told:heardLine=null}){
      clock=t;winked=0;
      const saying=typeof speech==='string'?score(speech.replace(/\s+$/,''),level?.seconds||0,'vincent'):speech;
      if(reduced){put(0,...(brush?rest:[-.275,-.115,.12,-.05,.75,.7]));put(6,...rest.slice(6),.014,0,0,yaw*.6,-.03,0,0,0,0,0,0,0);felt=soul.tick(t,0,{speech:saying,age,level,reduced:true});converse(0,0,brush,yaw,offer);if(!holding){holding=true;trade=0;grasp(right).add(tool)}P.set(G);V.fill(0)}
      else{
        if(talking){
          puffing=dozing=tapping=0;if(pipe)pipe.visible=false;
          if(!wasTalking){gesture=0;quiet=2;kick=t-1;for(const i of [0,1])step(i,0,0)}
          felt=soul.tick(t,dt,{speech:listening>.5?null:saying,age,level,listening,tone,heard,told:heardLine,toldAge:age});if(brush&&free)wants(offer>.02,t);converse(dt,level,brush,yaw,holding?offer:0);carry(1.8);if(trade)G[12]+=.03;began=t-99;
        }else{
          kept2=!!told;if(told&&act!==told){act=told;began=t;length=99}
          // Turning on the spot is done with the feet, one after the other.
          if(abs(spin)>.12&&t-shuffleAt>.30){shuffleAt=t;shuffle=1-shuffle;step(shuffle,shuffles%2?.018:-.018,.012+.03*(shuffles%3));shuffles++}
          else if(abs(spin)<=.12&&shuffles&&t-shuffleAt>.34){shuffleAt=t;shuffle=1-shuffle;step(shuffle,0,0);if(++shuffles%2)shuffles=0}
          if(!told&&(first||t-began>length)){const l=morning?list.morning:list[!!brush];if(!first){turn++;if(wasTalking)turn+=2}act=l[turn%l.length];began=t;length=99}
          if(free&&brush){const it=!loose.has(act);if(it!==holding){wants(it,t);began=t}}
          length=perform(t-began,brush);hand_=trade?'pinch':{trace:'point',beard:'cup',rub:'hook',gaze:'rest',morning:'rest',village:'flat',brow:'flat',ear:'soft',laugh:'soft',stretch:'open',ponder:'cup',back:'rest',pipe:'pinch',hum:'two',hair:'open',stars:'point',moon:t-began>3.3?'open':'flat',blow:'cup',nap:'rest',kiss:t-began<1.2?'pinch':'open',step:'rest'}[act]||'rest';
          if(trade){put(0,P[6]-.035,P[7]+.055,P[8]+.03,.75,.62,.2);put(6,.155,.20,.35);G[16]=.3;G[15]=.22}
          felt=soul.tick(t,dt,{doing:mood||(attend>.55?(turned2+=dt)<1.4?'surprise':'tender':(turned2=0,feels[act]||'calm')),level,strength:attend>.55?.62:.85});carry(attend>.55?.5:.35);
          // Somebody comes close: the work slows down and he turns to see who.
          if(attend>.01){
            const calm=brush?rest:[-.255,-.02,.2,-.2,.8,.4];
            for(let i=0;i<6;i++)G[i]=mix(G[i],calm[i],attend*.85);
            put(12,mix(G[12],.01,attend),mix(G[13],.2*yaw,attend),mix(G[14],0,attend),mix(G[15],.78*yaw,attend),mix(G[16],-.02,attend),mix(G[17],.05,attend));
            G[19]*=1-attend;winked*=1-attend;
          }
        }
        wasTalking=talking;
        // Hands travel in arcs, a little out from the body.
        const away=hypot(G[0]-P[0],G[1]-P[1],G[2]-P[2]);if(!first)G[2]+=min(.07,.22*away);
        G[12]+=.013*sin(t*1.5)+.008*drift(t*.4,1);G[14]+=.012*drift(t*.3,2);G[21]+=.004*sin(t*1.5-.3);G[22]+=.004*sin(t*1.5-.3);
        G[0]+=.004*drift(t*1.3,11);G[1]+=.004*drift(t*1.1,12);G[17]+=.02*drift(t*.35,5);
        if(first){P.set(G);V.fill(0)}
        const k=max(1,Math.ceil(dt*90)),e=dt/k;
        for(let j=0;j<k;j++)for(let i=0;i<N;i++){V[i]+=e*(rate[i]*rate[i]*(G[i]-P[i])-2*damp[i]*rate[i]*V[i]);P[i]+=e*V[i]}
      }
      first=false;
      // A hand that moves leaves its fingers behind, and they catch up.
      if(dt&&!reduced){for(let i=0;i<2;i++){const v=i?V[1]:V[0]*.7-V[2]*.3,goal=max(-.5,min(.5,(i?.22:-.20)*v));dragV[i]+=dt*(210*(goal-drag[i])-17*dragV[i]);drag[i]+=dt*dragV[i]}}else drag.fill(0);
      right.drag=free&&(!holding||!brush)?drag:null;
      if(free&&(!holding||!brush||right.seat))free.tick(t,reduced?0:dt,holding&&brush?'brush':hand_,{life:reduced?0:1,seed:3,squeeze:sat(loud)*exp(-(clock-kick)*4)*.8});
      if(pipe?.visible){
        // The stem looks for the mouth, whatever the hand is doing.
        rig.updateWorldMatrix(true,true);grasp(right).worldToLocal(head.lips?head.lips.getWorldPosition(q2):head.localToWorld(q2.set(.004,.046,.128))).sub(pipe.position).normalize();q.setFromUnitVectors(q3.set(0,1,0),q2);if(pipe.userData.on)pipe.quaternion.slerp(q,1-exp(-dt*16));else pipe.quaternion.copy(q);pipe.userData.on=true;
      }else if(pipe)pipe.userData.on=false;
      felt.puff=puffing;felt.doze=dozing;
      for(const q of clouds){const u=t-q.userData.at,on=u>=0&&u<4.2;q.visible=on&&near>.2;if(on){q.position.set(q.userData.x-.05*u+.05*sin(u*1.7+q.userData.seed),1.60+.13*u,.30+.10*u);q.scale.setScalar(.5+.75*u);q.material.opacity=.72*smooth(u/.35)*(1-smooth((u-1.4)/2.7));q.rotation.z=u*.5+q.userData.seed}}
      // Feet: planted, or in the air for a third of a second.
      let sink=0;const hipX=P[18],hipZ=P[20];
      for(const a of feet){
        a.go=min(1,a.go+dt/.42);const u=quint(a.go);a.x=mix(a.fx,a.tx,u);a.z=mix(a.fz,a.tz,u);a.lift=a.go<1?.045*(16*(a.go*(1-a.go))**2):a===feet[1]&&tapping?.022*tapping*max(0,sin(t*3.6*2)):0;
        const d2=(a.x-hipX)**2+(a.z-hipZ)**2;sink=max(sink,.775-sqrt(max(.2,.775*.775-d2)));
      }
      visible=near;
      const hx=hipX*near,hz=hipZ*near,hy=(P[19]-sink)*near;
      rig.rotation.z=0;rig.position.x=0;
      body.position.set(hx,.86+hy+.003*sin(t*1.5)*(reduced?0:1),hz);
      body.rotation.set(P[12],P[13],P[14]-hipX*.35);
      if(coat&&!reduced){const b=sin(t*1.5),big=1+.8*sat(loud*2);coat.scale.set(1+.008*b*big,1+.003*b,1+.021*b*big)}
      head.rotation.set(P[16]-P[12]*.45,P[15]-P[13]*.35,P[17]-P[14]*.4,'YXZ');
      right.shoulder.position.set(-.204,.443+P[21],0);left.shoulder.position.set(.204,.443+P[22],0);
      const lean=holding&&brush?.3:0;if(holding){tool.position.set(0,0,.031);tool.rotation.set(.07,0,lean)}else{tool.position.set(.03,-.030,.040);tool.rotation.set(.55,.2,-1.05)}
      // A hand on its way from the brow to the belt goes round, not through, the
      // hollow of the shoulder.
      const sx=P[0]+.204,sy=P[1]-.443-P[21],keep=sqrt(max(0,.10-sx*sx-sy*sy)),front=.5*(P[2]+keep+sqrt((P[2]-keep)**2+.0016));
      reach(right,[P[0],P[1],front],-1,.5*smooth((P[1]-.4)*3));
      // However near the shoulder it passes, an arm only turns so fast.
      {const a=right.pace??=new T.Quaternion().copy(right.shoulder.quaternion);if(dt&&!reduced)a.rotateTowards(right.shoulder.quaternion,min(a.angleTo(right.shoulder.quaternion)*26,14)*dt);else a.copy(right.shoulder.quaternion);right.shoulder.quaternion.copy(a)}
      aim(right,[P[3],P[4],P[5]],lean,reduced?0:dt);
      reach(left,[P[6],P[7],P[8]],1);hold(left,[P[9],P[10],P[11]]);
      // The skirts of the coat come after the hips, and swing past them once.
      if(hem&&coat.geometry===hem&&near>.001){
        const tx=hipX+.16*P[13],tz=hipZ-.1*P[12],k=max(1,Math.ceil(dt*90)),e=dt/k;
        for(let j=0;j<k;j++){tail.vx+=e*(62*(tx-tail.x)-5.2*tail.vx);tail.x+=e*tail.vx;tail.vz+=e*(62*(tz-tail.z)-5.2*tail.vz);tail.z+=e*tail.vz}
        if(reduced){tail.x=tx;tail.z=tz;tail.vx=tail.vz=0}
        const p=hem.attributes.position,b=p.array,dx=(tail.x-tx)*near,dz=(tail.z-tz)*near;
        for(let i=0;i<b.length;i+=3){const u=sat((1.14-hemRest[i+1])/.4),w=u*u*1.5;b[i]=hemRest[i]+dx*w;b[i+2]=hemRest[i+2]+dz*w}
        p.needsUpdate=true;
      }
      if(legMesh&&legs.geometry===legMesh&&near>.001){
        const p=legMesh.attributes.position,b=p.array;
        for(let i=0;i<b.length;i+=3){
          const X=legRest[i],Y=legRest[i+1],Z=legRest[i+2],a=feet[X<0?0:1],k=smooth((Y-.11)/.72);
          const short=max(0,-hy+a.lift*.8),knee=4*k*(1-k)*sqrt(short)*.42;
          b[i]=X+mix(a.x*near,hx,k);b[i+1]=Y+mix(a.lift*near,hy,k);b[i+2]=Z+mix(a.z*near,hz,k)+knee;
        }
        p.needsUpdate=true;
      }
    }
  };
}
