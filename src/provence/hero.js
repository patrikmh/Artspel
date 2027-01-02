import * as T from 'three';
import {reach} from '../ny/reach.js';
import {makeWearer} from '../scarf.js';
import {makeSoul,score} from '../acting.js';
import {speaks} from '../hands.js';
import {drift} from '../performance.js';
import {palmSeat} from './follow.js';
import {painted} from './sitters.js';
// The one who walks through it all. Her steps, her habits and her balance were
// worked out long ago on a simpler figure (figure.js), with a hip, a knee, an
// ankle and a place for each hand. That figure still does the walking. Nobody
// sees it here: this is the woman who walks where it walks, with a pelvis that
// swings, a back that bends twice, fingers, hair, and a face that is her own.
const {max,min,abs,sin,cos,hypot,sqrt,asin,acos,exp,log,PI}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x));
const SIZE=painted.hero.build.h,DROP=.038,BONE=.41,half=new T.Quaternion(0,1,0,0);
// Her outline, for whatever falls on it: height, half width, half depth, middle. Backwards is positive.
const back=[[.95,.204,.146,-.005],[1.0,.193,.139,-.011],[1.06,.172,.120,-.026],[1.12,.142,.110,-.041],[1.18,.142,.116,-.043],[1.24,.152,.125,-.036],[1.30,.172,.132,-.028],[1.36,.178,.126,-.014],[1.41,.158,.124,-.004],[1.45,.146,.140,.008],[1.49,.130,.126,.014],[1.58,.118,.130,.0]];
const hem=[[.40,.287,.217,.002],[.50,.273,.205,.002],[.60,.258,.193,.002],[.70,.243,.177,-.001],[.80,.228,.163,-.003],[.88,.216,.154,-.004],[.95,.204,.146,-.005],[1.02,.190,.136,-.014]];
// Where a hand goes: across, up from the waist, out, how far the elbow opens;
// then where the fingers point and where the palm looks. Her left is positive.
const spots={
  scarf:[.082,.415,.168,.35,0,[-.78,.60,.05],[-.2,-.1,-1]],strap:[.060,.395,.150,.30,0,[-.58,.76,.25],[-.1,0,-1]],hair:[.106,.700,.020,.90,0,[-.10,.86,-.45],[-1,0,.1]],
  hands:[.026,.215,.215,.28,0,[-.62,.20,.76],[-.92,.1,-.35]],yawn:[.086,.545,.185,.55,0,[-.90,.40,-.05],[0,0,-1]],warm:[.040,.462,.205,.25,0,[-.26,.95,-.12],[-.75,0,-.65]],
  chin:[.034,.455,.185,.12,0,[-.28,.94,-.16],[-.35,.1,-1]],shade:[.120,.770,.178,.95,0,[-.95,.16,.16],[0,-1,.25]],hip:[.196,.085,.020,1,0,[-.15,-.50,.86],[-1,0,-.1]],
  neck:[.060,.575,-.095,1,0,[-.80,.50,-.25],[-.3,.1,1]],dust:[.075,-.030,.205,.25,0,[-.25,-.85,.42],[-.1,-.1,-1]]
};
const both=new Set(['hands','warm']),grips={scarf:'pinch',strap:'hook',hair:'soft',hands:'soft',yawn:'flat',warm:'cup',chin:[.25,.72,.86,.92,.0,.25],shade:'flat',hip:'cup',neck:'hook',dust:'flat'};
const feels={glance:'curious',scarf:'tender',shoulders:'weary',sky:'awe',hair:'tender',hands:'weary',strap:'calm',hip:'proud',stretch:'joy',ground:'intent',neck:'weary',yawn:'yawn',dust:'dry',tiptoe:'curious',warm:'tender',hum:'joy',chin:'doubt',shade:'intent',heel:'hope'};
export function embody(people,oil,f){
  const {root,body,upper,arms,legs,node,gaze,satchel,brush,kept}=f,h=SIZE;
  const rig=people(oil,painted.hero);
  rig.root.rotation.y=PI;rig.root.visible=false;root.add(rig.root);
  const J=rig.me.T,at=[0,1].map(()=>({H:new T.Vector3(),A:new T.Vector3(),F:new T.Quaternion()})),v=()=>new T.Vector3();
  const inv=new T.Matrix4(),M=new T.Matrix4(),turned=new T.Quaternion(),P=v(),H=v(),K=v(),D=v(),O=v(),X=v(),Y=v(),Z=v(),S=v(),E=v(),W=v(),G=v(),F=v(),N=v(),L=v();
  const Qp=new T.Quaternion(),C=new T.Quaternion(),Q=new T.Quaternion(),q=new T.Quaternion(),q2=new T.Quaternion(),B=new T.Quaternion(),none=new T.Quaternion(),e_=new T.Euler();
  const neck0=rig.neck.position.clone(),rest=rig.arms.map(a=>a.shoulder.position.clone()),mid=rig.ribs.position.clone(),long=[0,1].map(i=>new T.Vector3(...rig.limb[i]).length());
  const soul=makeSoul('hero',5),seat=palmSeat(rig,0),carried=brush&&{parent:brush.parent,p:brush.position.clone(),q:brush.quaternion.clone()};
  // ——— What is tied to her: the two ends of the scarf, and everything they can touch ———
  const proxy=(bone,n)=>{const g=new T.Object3D(),o=n===56?[0,1.22,.02]:J[n];g.rotation.y=PI;g.scale.setScalar(1/h);g.position.set(-o[0],-o[1],-o[2]);bone.add(g);return g};
  const chest=proxy(rig.ribs,56),waist=proxy(rig.hips,0),wearer=makeWearer({upper:chest,body:waist,arms:[1,0].map(i=>({arm:rig.arms[i].shoulder,elbow:rig.arms[i].elbow,wrist:rig.arms[i].wrist})),satchel,head:rig.head},{back,hem,crown:[0,.050,-.012],skull:.140,limbs:[.060,.052],thin:.45});
  const ends=[[-.070,1.468,.140,.030,.016],[-.020,1.460,.152,.026,.006]];
  function knot(short,top){const o=ends[+short];chest.updateWorldMatrix(true,false);for(let i=0;i<5;i++){const k=i/2-1;P.set(o[0]+o[3]*k,o[1]+.006*k,o[2]+o[4]*k-.012*k*k).applyMatrix4(chest.matrixWorld);top.push(P.x,P.y,P.z)}}
  // ——— The figure that leads is there, but not in the picture ———
  let old=null,shown=false;
  function hide(on){
    if(!old){old=[];const look=o=>{if(kept.includes(o)||o===rig.root)return;if(o.isMesh)old.push(o);for(const c of o.children)look(c)};look(body)}
    for(const m of old)on?m.layers.disable(0):m.layers.enable(0);
    if(brush){
      if(on){seat.add(brush);brush.quaternion.setFromUnitVectors(D.set(0,.51,-.86).normalize(),E.set(-.10,.93,.34).normalize());brush.position.set(.019,.105,-.005).applyQuaternion(brush.quaternion);brush.scale.setScalar(.86);brush.position.multiplyScalar(.86)}
      else{carried.parent.add(brush);brush.position.copy(carried.p);brush.quaternion.copy(carried.q);brush.scale.setScalar(1)}
    }
  }
  function on(world){
    const want=world===1&&rig.ready&&!self.plain;if(world===1)rig.fetch();
    if(want!==shown){shown=want;rig.root.visible=want;hide(want)}return shown;
  }
  // ——— Legs: both soles are where the other one put them ———
  function bone(from,to,fwd,out){Y.subVectors(from,to).normalize();Z.copy(fwd).addScaledVector(Y,-fwd.dot(Y)).normalize();X.crossVectors(Y,Z);return out.setFromRotationMatrix(M.makeBasis(X,Y,Z))}
  function stand(n){
    for(let i=0;i<2;i++){const g=legs[1-i],a=at[i];g.ankle.updateWorldMatrix(true,false);a.H.setFromMatrixPosition(g.hip.matrixWorld).applyMatrix4(inv);a.A.setFromMatrixPosition(g.ankle.matrixWorld).applyMatrix4(inv);
      q.setFromRotationMatrix(M.extractRotation(g.ankle.matrixWorld));a.F.copy(turned).multiply(q).multiply(half);a.A.add(P.set(0,-DROP/h,0).applyQuaternion(a.F))}
    const [R,V]=at,wide=.1766;let yaw=asin(max(-.5,min(.5,(R.H.z-V.H.z)/wide)))*.62,list=asin(max(-.4,min(.4,(V.H.y-R.H.y)/wide)))*.85;
    yaw+=.05*n.sway;C.set(-upper.quaternion.x,upper.quaternion.y,-upper.quaternion.z,upper.quaternion.w);
    Qp.setFromEuler(e_.set(C.x*.44+.04*n.run,yaw,list,'YXZ'));
    const px=(R.H.x+V.H.x)/2,pz=(R.H.z+V.H.z)/2;let py=(R.H.y+V.H.y)/2-DROP/h+.02,room=9;
    for(let i=0;i<2;i++){const s=i?1:-1;O.set(s*rig.hip,-.02,0).applyQuaternion(Qp);const a=at[i],t=a.A.y+sqrt(max(.16,.8172*.8172-(a.A.z-pz-O.z)**2-(a.A.x-px-O.x)**2))-O.y,d=abs(room-t);room=min(room,t)-(d<.3?.010*log(1+exp(-d/.010)):0)}
    {const d=py-room;py-=.5*(d+sqrt(d*d+.00012))}
    rig.hips.position.set(px,py,pz);rig.hips.quaternion.copy(Qp);
    for(let i=0;i<2;i++){
      const s=i?1:-1,a=at[i],{hip,knee,ankle}=rig.legs[i];H.set(s*rig.hip,-.02,0).applyQuaternion(Qp);H.x+=px;H.y+=py;H.z+=pz;
      D.subVectors(a.A,H);const far=min(D.length(),.8192);D.normalize();a.A.copy(H).addScaledVector(D,far);const c=far/(2*BONE),w=sqrt(max(0,1-c*c));
      // The knee looks where the other one's knee looks, and a little outwards. A
      // foot that kicks up behind her no longer says which way is forwards.
      N.setFromMatrixColumn(legs[1-i].hip.matrixWorld,0).normalize().applyQuaternion(turned);F.crossVectors(N,D).normalize();F.x+=s*.045;F.addScaledVector(D,-F.dot(D)).normalize();
      K.copy(H).addScaledVector(D,BONE*c).addScaledVector(F,BONE*w);hip.position.copy(H);bone(H,K,F,hip.quaternion);bone(K,a.A,F,Q);knee.quaternion.copy(hip.quaternion).invert().multiply(Q);ankle.quaternion.copy(Q).invert().multiply(a.F);
      const toe=rig.loose.toes[i];if(toe)toe.rotation.x=-.92*(f.movement.bend[1-i]||0);
    }
  }
  // ——— The back bends low and high, and the neck finishes what it began ———
  function lift(n,felt){
    const b=n.act.breath,F_=felt.frame;Q.slerpQuaternions(Qp,C,.48);rig.spine.quaternion.copy(Qp).invert().multiply(Q);
    B.copy(Q).invert().multiply(C).multiply(q.setFromEuler(e_.set(.5*F_.lean-.012*b,.3*F_.turn,0)));rig.ribs.quaternion.copy(B);rig.ribs.scale.set(1+.008*b,1+.003*b,1+.020*b);
    rig.neck.position.copy(neck0).sub(mid).applyQuaternion(B).add(mid);
    C.set(-node.quaternion.x,node.quaternion.y,-node.quaternion.z,node.quaternion.w).multiply(q.setFromEuler(e_.set(F_.chin*.7+felt.nod-.4*F_.lean,felt.shake+.4*F_.turn,F_.tilt*.8)));
    q2.slerpQuaternions(none,C,.40);rig.neck.quaternion.copy(B).multiply(q2);rig.head.quaternion.copy(q2).invert().multiply(C);
  }
  // ——— Arms that swing from the collarbone ———
  const hi=[.29,.95,.215,.55,0,[.1,1,.05],[-.10,.05,1]];
  function swing(n,i){
    const s=i?1:-1,g=arms[1-i],a=rig.arms[i],{act}=n;g.wrist.updateWorldMatrix(true,false);S.setFromMatrixPosition(g.arm.matrixWorld);E.setFromMatrixPosition(g.elbow.matrixWorld);W.setFromMatrixPosition(g.wrist.matrixWorld);
    const u=E.clone().sub(S).normalize(),w=W.clone().sub(E).normalize(),up=smooth((u.y+.40)/1.15),fore=-.5*(g.arm.position.z);
    L.copy(rest[i]);L.y+=(g.arm.position.y-1.375)*.9+.040*up;L.x-=s*.012*up;L.z+=fore+.018*up;a.shoulder.position.copy(L).sub(mid).applyQuaternion(B).add(mid);
    rig.spine.updateWorldMatrix(true,false);S.copy(a.shoulder.position);rig.spine.localToWorld(S);G.copy(S).addScaledVector(u,long[0]*h).addScaledVector(w,long[1]*h);
    // What hangs beside a coat hangs on the outside of it.
    O.copy(G);waist.worldToLocal(O);const low=1-smooth((O.y-1.0)/.16);if(low>0){const rx=.232,rz=.185,d=(O.x/rx)**2+(O.z/rz)**2;if(d<1){const k=mix(1,1/sqrt(d+1e-6),low);if(abs(O.x)>.05){O.x*=k;O.z*=k;waist.localToWorld(O);G.copy(O)}}}
    M.extractRotation(g.wrist.matrixWorld);F.set(0,-1,0).applyMatrix4(M);N.set(s*.84,0,.54).applyMatrix4(M);u.y-=.02;
    reach(rig,i,G,{pole:u,fingers:F,palm:N});
  }
  function gesture(n,i){
    const {act,t,env}=n,s=i?1:-1,name=act.habit,spot=spots[name],free=!(i===0&&n.holding>.3);
    if(spot&&act.act>.002&&(i||both.has(name)&&free)&&n.gift<.02){
      const busy=sat(act.last*2-1),a=sin(5.6*t+(i?PI:0))*busy,b=sin(2.7*t)*busy,o=[...spot];o[5]=[...spot[5]];o[6]=[...spot[6]];
      if(name==='hair'){o[1]=mix(.745,.630,.5+.5*b);o[2]=mix(.075,-.030,.5+.5*b)}else if(name==='hands'){o[2]+=.022*a;o[1]+=.008*a}else if(name==='warm'){o[2]+=.010*a}else if(name==='scarf'){o[1]+=.014*b;o[0]+=.008*a}else if(name==='strap')o[1]+=.020*b;else if(name==='neck'){o[0]+=.014*a}else if(name==='dust'){o[1]+=.050*a;o[0]+=.02*b}else if(name==='chin')o[1]+=.006*b;
      if(!i){o[0]*=-1;o[5][0]*=-1;o[6][0]*=-1}rig.hold(i,o,mix(act.act,act.late,.5));
    }
    // A raised hand: up from the elbow, and the palm towards whoever it is for.
    if(i&&n.wave>.002){const q=sin((n.since-.3)*11.5)*smooth((n.since-.28)/.2)*smooth((1.75-n.since)/.4);hi[0]=.335+.060*q;hi[1]=.750-.012*abs(q);hi[5][0]=.12+.52*q;rig.hold(i,hi,n.wave)}
  }
  function fingers(n,i,dt){
    const {act,t}=n,name=act.habit,word=n.felt.gesture,said=word&&word.k>.3&&(i===rig.speech.lead||['small','big','shrug'].includes(word.kind))?speaks[word.kind]:null,mine=spots[name]&&act.act>.25&&(i||both.has(name));let shape='rest',life=1;
    if(i&&n.wave>.3)shape='open';else if(said)shape=said;else if(mine)shape=grips[name];else if(!i&&(n.holding>.3||n.writing>.3)){shape='brush';life=.35}else if(i&&n.stoop>.4)shape='soft';else if(n.airborne>.3)shape='open';
    else if(n.run>.4)shape=[.62,.70,.76,.82,.12,.35];else if(n.tug>.2)shape='open';else if(n.reaching>.4&&!i)shape='soft';
    rig.arms[i].palm.tick(t,dt,shape,{seed:i?3:8,life:life*(1-.5*n.motion)});
  }
  // ——— The coat lies over a knee, and a heel that kicks up takes the hem with it ———
  const touched=[],coatAt=(s,k,d)=>{const u=sat(d/.47),rx=mix(.205,.268,u),rz=mix(.150,.208,u);return 1/hypot(s/rx,k/rz)};
  function drape(dt){
    const p=rig.hips.position;let n=0;
    for(let i=0;i<2;i++){const a=at[i],{hip}=rig.legs[i];K.set(0,-BONE,0).applyQuaternion(hip.quaternion).add(hip.position);
      for(const [u,r] of [[0,.078],[.38,.074],[.72,.064],[1,.060]]){const q=touched[n++]??=v();q.lerpVectors(K,a.A,u).sub(p);q.r=r}
      const q=touched[n++]??=v();q.copy(P.set(0,-.02,-.075).applyQuaternion(a.F)).add(a.A).sub(p);q.r=.030;
    }
    for(const c of rig.coat){
      const u=c.userData,s=sin(u.a),k=cos(u.a);let need=-9;
      for(const q of touched){const d=-q.y,t=q.x*k-q.z*s,r=q.x*s+q.z*k;if(d<.06||d>.56||r<.02||abs(t)>.17)continue;const w=1-(t/.17)**2,y=min(d,.47);need=max(need,Math.atan((r+q.r-coatAt(s,k,y))/y)*min(1,w*1.5)-(1-min(1,w*1.5))*.3)}
      const now=-u.x*k+u.z*s;if(need>now){const g=need-now;u.x-=g*k;u.z+=g*s;if(dt>0){u.vx-=min(4,g/dt*.25)*k;u.vz+=min(4,g/dt*.25)*s}c.rotation.set(u.x,0,u.z)}
    }
  }
  // ——— A face, for the moments when somebody can see it ———
  let mood='calm',moodAt=-9,eyeX=0,eyeY=0;
  // Without sound there is still a rhythm to what she says.
  const loudness=say=>!say||say.hears?0:say.level??(say.age<(say.seconds||say.text.length*.06)?.62*max(0,sin(say.age*27))*(.62+.38*sin(say.age*5.3)):0);
  function feel(n,dt){
    const {act,env,t}=n,say=env?.say;let want='calm',much=.85;
    if(say?.hears){want=say.tone==='bold'?'mischief':'curious'}else if(n.tug>.12){want=n.tug>.5?'surprise':'annoyed'}else if(n.stoop>.3)want='tender';else if(n.wave>.2)want='joy';
    else if(n.airborne>.3)want='surprise';else if(act.habit&&act.act>.3){want=feels[act.habit]||'calm'}else if(n.run>.5){want='hope';much=.6}else if(n.seen==='moon'||n.seen==='whirl')want='awe';else if(n.seen&&n.seen!=='lamp')want='curious';else if(n.motion>.5)want='hope',much=.45;
    if(want!==mood&&t-moodAt>(want==='surprise'||want==='joy'?0:.9)){mood=want;moodAt=t}
    const line=say?.text&&!say.hears?score(say.text,say.seconds||0,'you'):null;
    return soul.tick(t,dt,{speech:line,age:say?.age||0,level:loudness(say),listening:say?.hears?1:0,tone:say?.tone,heard:say?.heard,told:say?.hears&&say.text?score(say.text,say.seconds||0,say.who||''):null,toldAge:say?.age||0,doing:mood,strength:much,reduced:env?.reduced});
  }
  function look(n,felt,dt){
    const {act}=n,x=-gaze.position.x/.0034,y=(gaze.position.y-.136)/.0022,say=n.env?.say,k=1-exp(-dt*40);eyeX+=(max(-1,min(1,x*.62+.7*felt.gazeX))-eyeX)*k;eyeY+=(max(-1,min(1,y*.45+.6*felt.gazeY))-eyeY)*k;
    const F_=felt.face,puff=sat(act.effort*1.1)*(.5+.5*sin(n.t*(1.92+2.75*act.effort)));
    rig.face.act({...F_,blink:max(felt.blink,n.closed),jaw:undefined,open:min(1,max(F_.jaw,.30*puff)),flare:F_.flare+.4*puff,flush:max(F_.flush,.55*act.effort),smile:min(1,F_.smile+.05),side:felt.side,lookX:eyeX,lookY:eyeY});
  }
  // When she answers, the picture turns to her: from the same side of the two of
  // them, and as close as the other one stood.
  let level=0,covered=0,cutAt=-9,seen=0;
  function frame(cam,hem,t){
    const want=root.rotation.y+.85*(upper.rotation.y+node.rotation.y);if(t-cutAt>.25)seen=want;seen+=Math.atan2(sin(want-seen),cos(want-seen))*.05;
    const a=seen,fx=-sin(a),fz=-cos(a),tall=cam.aspect<.9,d=tall?1.18:1.0,turn=.36,c=cos(turn)*d,s=sin(turn)*d,p=root.position;rig.head.getWorldPosition(G);const eyes=G.y+.022*h;
    if(t-cutAt>.25){level=eyes;covered=hem}cutAt=t;level+=(eyes-level)*.08;covered+=(hem-covered)*.12;
    cam.position.set(p.x+fx*c-fz*s,level+.02,p.z+fz*c+fx*s);cam.lookAt(mix(p.x,G.x,.7),level-d*Math.tan(cam.fov*PI/360)*(covered+.03),mix(p.z,G.z,.7));cam.userData.focus=d-.08;cam.updateMatrixWorld();
  }
  let since=0;const walk={clock:0,spin:0,v:0},wind=[0,0,0];
  const self={rig,plain:false,on,knot,wearer,frame,get shown(){return shown},
    // The strap ends on her hip, and the bag hangs from it.
    hang(p,sign){return p.set(.128+.017*sign,1.022+.010*sign,.122)},
    prepare(){rig.fetch();people.album()},
    // In a memory there is no village and no haze, only what she carries.
    lit:people.lit,
    tick(n){
      const dt=n.env?.reduced?min(n.dt,.05):n.dt,far=n.env?.far??5;rig.root.updateWorldMatrix(true,false);inv.copy(rig.root.matrixWorld).invert();turned.setFromRotationMatrix(M.extractRotation(rig.root.matrixWorld)).invert();
      const felt=feel(n,dt);stand(n);lift(n,felt);rig.spine.updateWorldMatrix(true,false);n.felt=felt;for(let i=0;i<2;i++){swing(n,i);gesture(n,i)}
      // Words need hands, also when they are seen from behind.
      {const talks=!!n.env?.say?.text&&!n.env.say.hears;if(talks||since>0){since=talks?1.4:since-dt;if(!n.tug&&!n.stoop)rig.speech.tick({clock:n.t},dt,{speaking:talks&&n.motion<.5,gesture:talks?felt.gesture:null,level:loudness(n.env.say),size:felt.frame.size,away:far,leave:!talks})}}
      for(let i=0;i<2;i++)fingers(n,i,dt);
      walk.clock=n.t;walk.spin=3.2*n.act.whirl;walk.v=min(2.6,n.s);rig.after(walk,dt,far);drape(dt);
      const c=cos(root.rotation.y),s=sin(root.rotation.y);wind[0]=(-.62*c+.82*s)*2.2+1.6*(n.wind||0);wind[2]=(.62*s+.82*c)*2.2;rig.loose.tick(dt,{clock:n.t,wind,lively:n.env?.reduced?.2:1});
      if(n.face!==false)look(n,felt,dt);
    }};
  return self;
}
