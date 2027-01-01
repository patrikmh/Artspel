import * as T from 'three';
import {reach} from './reach.js';
// Whoever plays, plays the notes one hears. The band says what is coming a
// fifth of a second ahead, and that is just about when a hand sets off.
const {min,max,abs,sin,cos,exp,PI}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
// Stands between a tune and the instruments, and remembers what it let pass.
export function listen(band,to){
  const b=Object.create(band),pass=name=>(m,when,o)=>{to(name,m,when,o||{});return band[name](m,when,o)};
  for(const n of ['upright','grand','bass','tenor'])b[n]=pass(n);b.drum=(tag,when,vel,o)=>{to('drum',tag,when,{vel});return band.drum(tag,when,vel,o)};
  return {...proxy(band),...pick(b,['upright','grand','bass','tenor','drum'])};
}
const pick=(o,k)=>Object.fromEntries(k.map(n=>[n,o[n]])),proxy=band=>({strike:band.strike,street:band.street,get time(){return band.time},stop:band.stop,level:band.level});
const V=new T.Vector3(),W=new T.Vector3(),X=new T.Vector3(),F=new T.Vector3(),Pm=new T.Vector3(),Pole=new T.Vector3();
class Hand{constructor(p){this.p=p.clone();this.v=new T.Vector3()}
  go(to,dt,k=20){const n=max(1,Math.ceil(dt*90)),e=min(.05,dt)/n;for(let i=0;i<n;i++){this.v.addScaledVector(X.subVectors(to,this.p),k*k*e).multiplyScalar(exp(-2*k*e*.92));this.p.addScaledVector(this.v,e)}return this.p}}
// ——— The piano. gear: what upright() or grand() returned ———
export function pianist(p,gear,{split=52,hum=1}={}){
  const g=gear.group,notes=[[],[]],hands=[1,-1].map(s=>new Hand(V.set(s*.22,.78,.2))),last=[.25,-.25];let nod=0,feet=0;
  p.puppet.sit=1;p.puppet.ground=true;p.puppet.low=.33;p.puppet.reach=[.20,.13];
  return {note(m,when,dur){gear.press(m,when,max(.09,dur*.9));const h=m>=split?0:1;notes[h].push({m,when,dur});if(notes[h].length>24)notes[h].shift()},
    tick(now,dt,beat){
      gear.tick(now,dt);nod+=(((beat??0)%1<.25?1:0)-nod)*(1-exp(-dt*12));feet=beat===null?0:max(0,.5-((beat*1)%1));p.puppet.tap=[.0,feet*.05];
      for(let i=0;i<2;i++){const l=notes[i];while(l.length>1&&l[1].when-.10<now&&l[0].when+.05<now)l.shift();
        // Chords: the hand lies over the middle of what sounds together.
        let x=0,n=0,near=9;for(const q of l)if(abs(q.when-(l[0]?.when??0))<.05){x+=gear.at(q.m,V).x;n++;near=q.when-now}if(n)last[i]=x/n;const at=last[i],hit=n&&near<.05&&now-l[0].when<max(.06,l[0].dur*.8)?1:0,up=n&&near>0&&near<.16?sin(near/.16*PI)*.035:hit?0:.018;
        gear.at(i?43:67,V);V.x=at-(i?-1:1)*.0;V.y+=.062+up+.006*sin(now*1.7+i);V.z+=.115;const t=hands[i].go(V,dt,24);
        g.updateWorldMatrix(true,false);W.copy(t).applyMatrix4(g.matrixWorld);F.set((i?1:-1)*.10-at*.25,-.24,-1).transformDirection(g.matrixWorld);Pm.set(0,-1,.18).transformDirection(g.matrixWorld);Pole.set((i?-1:1)*.75,-1,.45).transformDirection(g.matrixWorld);
        reach(p.rig,i,W,{pole:Pole,fingers:F,palm:Pm});p.rig.arms[i].palm.tick(now+i*3,dt,hit?[.42,.36,.38,.46,.55,.62]:[.30,.26,.28,.34,.5,.7],{life:.8,seed:i+4})}
      if(beat!==null){p.rig.spine.rotation.x+=.10+.025*nod*hum;p.rig.spine.rotation.y+=-(last[0]+last[1])*.22*hum;p.rig.head.rotation.x+=.10+.07*nod}else p.rig.spine.rotation.x+=.06;
    },rest(){notes[0].length=notes[1].length=0}};
}
// ——— Sticks ———
export function drummer(p,gear,sticks){
  const g=gear.group,q=[[],[]],hands=[-1,1].map(s=>new Hand(V.set(s*.3,.9,.2))),want=[new T.Vector3(-.36,.98,.28),new T.Vector3(.16,.86,.28)];const right=new Set(['ride','bell','flat','crash','low','hat','open','half']);let kick=0,pedal=0,nod=0;
  p.puppet.sit=1;p.puppet.ground=true;p.puppet.low=.25;p.puppet.reach=[.40,.42];p.puppet.wide=.22;
  return {note(tag,when,vel){if(tag==='kick'){kick=when;return}if(tag==='pedal'){pedal=when;return}const h=right.has(tag)?0:1;q[h].push({tag,when,vel});if(q[h].length>20)q[h].shift()},
    tick(now,dt,beat){
      gear.tick(dt);nod+=(((beat??0)%2<.3?1:0)-nod)*(1-exp(-dt*9));const lift=w=>{const d=w-now;return d>0&&d<.16?sin(d/.16*PI)*.05:0};p.puppet.tap=[lift(kick),lift(pedal)];
      for(let i=0;i<2;i++){const l=q[i];let c=l[0];
        while(c&&now>c.when){if(!c.done){c.done=true;gear.hit(c.tag,c.vel)}if(now>c.when+.07||l[1]&&l[1].when-now<.10){l.shift();c=l[0]}else break}
        const s=c&&c.when-now<.34?gear.spots[c.tag]||gear.spots.snare:null;if(s)want[i].set(...s);const d=c?c.when-now:1,up=s?d>0?.10*sat(d/.13)*(.6+.6*c.vel):.015:.13;
        // The stick meets the skin at its tip, so the hand stays behind it.
        W.copy(want[i]);W.y+=up;F.set((i?-.35:.35),-.22-.9*(up<.05?.25:0),1).normalize();V.copy(W).addScaledVector(F,-.31);V.y+=.02;const t=hands[i].go(V,dt,30);
        g.updateWorldMatrix(true,false);X.subVectors(W,t).normalize();F.copy(X).transformDirection(g.matrixWorld);W.copy(t).applyMatrix4(g.matrixWorld);Pm.set(0,-1,.15).transformDirection(g.matrixWorld);Pole.set((i?1:-1)*.9,-.9,-.5).transformDirection(g.matrixWorld);reach(p.rig,i,W,{pole:Pole,fingers:F,palm:Pm});
        p.rig.arms[i].palm.tick(now,dt,'hook',{life:.2,seed:i});const st=sticks?.[i];if(st){st.position.copy(W).addScaledVector(F,.055).addScaledVector(Pm,.018);st.quaternion.setFromUnitVectors(X.set(0,0,1),F);st.updateMatrix()}}
      p.rig.spine.rotation.x+=.08+.03*nod;p.rig.head.rotation.x+=.05+.08*nod;p.rig.head.rotation.y+=.12*sin(now*.7);
    },rest(){q[0].length=q[1].length=0}};
}
// ——— The bass. He stands behind it and holds it like somebody he knows ———
export function bassist(p,gear){
  const g=gear.group,notes=[],hands=[new Hand(V.set(-.05,1.02,.3)),new Hand(V.set(.05,1.5,.18))];let y=1.55,pull=9,nod=0;
  return {note(m,when){notes.push({m,when});if(notes.length>12)notes.shift()},
    tick(now,dt,beat){
      while(notes.length&&notes[0].when<now){pull=now;notes.shift()}const c=notes[0];if(c&&c.when-now<.2)y=mix(1.74,1.20,sat((c.m-28)/26));nod+=(((beat??0)%2<.3?1:0)-nod)*(1-exp(-dt*8));
      g.updateWorldMatrix(true,false);const d=now-pull,pl=d<.18?sin(min(1,d/.18)*PI)*.05:0,near=c?sat(1-(c.when-now)/.14):0;
      V.set(-.085-pl*.8+.03*near,1.03,.245+pl*.3);let t=hands[0].go(V,dt,26);W.copy(t).applyMatrix4(g.matrixWorld);F.set(.75,-.55,-.25).transformDirection(g.matrixWorld);Pm.set(.2,-.2,-1).transformDirection(g.matrixWorld);Pole.set(-1,.15,.1).transformDirection(g.matrixWorld);reach(p.rig,0,W,{pole:Pole,fingers:F,palm:Pm});p.rig.arms[0].palm.tick(now,dt,[.35+.4*near,.45,.7,.8,.3,.6],{life:.3,seed:2});
      const n=gear.neck(y);V.set(.055,n[1]-.02,n[2]-.035);t=hands[1].go(V,dt,15);W.copy(t).applyMatrix4(g.matrixWorld);F.set(-.55,.30,.78).transformDirection(g.matrixWorld);Pm.set(-.85,0,-.5).transformDirection(g.matrixWorld);Pole.set(.9,-.55,-.2).transformDirection(g.matrixWorld);reach(p.rig,1,W,{pole:Pole,fingers:F,palm:Pm});p.rig.arms[1].palm.tick(now,dt,[.55,.6,.62,.6,.15,.35],{life:.4,seed:5,squeeze:near});
      p.rig.spine.rotation.x+=.05+.02*nod;p.rig.head.rotation.x+=.06*nod;p.rig.head.rotation.z+=.05*sin(now*.9);
    },rest(){notes.length=0}};
}
// ——— The tenor. gear.group hangs in her spine ———
export function hornPlayer(p,gear){
  p.rig.spine.add(gear.group);const notes=[],home=gear.group.position.clone(),tilt=gear.group.rotation.x;let blow=0,bend=0,pitch=0,rest=0;// The strap is fast at both ends: one follows the horn, the other her neck.
  const at=gear.strap?.geometry.attributes.position,was=at?.array.slice(),A=new T.Matrix4(),B=new T.Matrix4();let hung=0;gear.group.updateMatrix();A.copy(gear.group.matrix);
  function hang(){if(!at||rest<.002&&!hung||abs(rest-hung)<.002&&rest>.002)return;hung=rest<.002?0:rest;gear.group.updateMatrix();B.copy(gear.group.matrix).invert().multiply(A);for(let i=0;i<at.count;i++){V.set(was[i*3],was[i*3+1],was[i*3+2]);const k=sat((.60-V.y)/.23);W.copy(V).applyMatrix4(B).lerp(V,k);at.setXYZ(i,W.x,W.y,W.z)}at.needsUpdate=true}
  return {note(m,when,dur){notes.push({m,when,dur});if(notes.length>30)notes.shift()},get blowing(){return blow},
    // Off: it hangs in its strap, out of the way of what she has to say.
    tick(now,dt,beat,off=false){
      rest+=((off?1:0)-rest)*(1-exp(-dt*4.5));gear.group.position.set(home.x,home.y-.175*rest,home.z+.035*rest);gear.group.rotation.x=tilt+.16*rest;hang();while(notes.length&&notes[0].when+notes[0].dur<now-.25)notes.shift();const c=notes.find(n=>n.when<=now&&now<n.when+n.dur),soon=notes.some(n=>n.when-now<.9&&n.when>now);blow+=(((c?1:soon?.35:0))-blow)*(1-exp(-dt*(c?26:6)));if(c)pitch+=(((c.m-70)/12)-pitch)*(1-exp(-dt*9));
      bend+=((blow>.2?.10+.12*pitch:0)-bend)*(1-exp(-dt*3));p.rig.spine.rotation.x+=-bend*.8+.03*sin(now*2.2)*blow;p.rig.spine.rotation.z+=.05*sin(now*1.1)*(.4+blow);p.rig.head.rotation.x+=.10*blow;
      p.rig.spine.updateWorldMatrix(true,true);const M=gear.group.matrixWorld;
      for(let i=0;i<2;i++){V.set(...gear.hands[i]);V.x+=i?.045:-.05;V.z+=.02;W.copy(V).applyMatrix4(M);F.set(i?-.6:.55,-.30,i?.45:.35).transformDirection(M);Pm.set(i?-.7:.7,0,-.65).transformDirection(M);Pole.set(i?.9:-.9,-1,-.15).transformDirection(M);reach(p.rig,i,W,{pole:Pole,fingers:F,palm:Pm});
        const k=c?Math.floor(c.m*7.3+c.when*3):0,s=[0,1,2,3].map(f=>.42+(k>>f+i*3&1?.22:0));p.rig.arms[i].palm.tick(now,dt,[...s,.2,.5],{life:.2,seed:i})}
      p.stage={...(p.stage||{})};p.blow=blow;
    },rest(){notes.length=0}};
}
// Somebody who only listens: a foot, a head, two hands round a glass.
export function listener(p,{table=.74,beat0=0}={}){let nod=0;return {tick(now,dt,beat){if(beat===null)return;nod+=(((beat+beat0)%2<.35?1:0)-nod)*(1-exp(-dt*7));p.rig.head.rotation.x+=.05*nod;p.rig.spine.rotation.x+=.012*nod;if(p.puppet?.ground)p.puppet.tap=[max(0,.4-((beat+beat0)%1))*.06,0];void table}}}
