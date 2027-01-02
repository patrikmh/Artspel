import * as T from 'three';
import {PAINT} from './tape.js';
import {KERB} from './houses.js';
import {course,carrot,along} from './companion.js';
import {edges} from './plan.js';
import {lane} from './strollers.js';
import {walkTune} from './tunes.js';
import {makePigeon} from './street.js';
import {nearestFront} from './places.js';
import {Mason,built} from './mason.js';
import {MAT} from './stuff.js';
// The walk between the cellars. The streets are a map of his picture, he says,
// and so they play: squares of colour go ahead of you along the way, straight
// on, and corner. Whoever steps on them plays them. The band comes in a little
// at a time, the windows begin to blink on the beat, and every square flies
// into the picture under his arm. Beside that there are the things a street has:
// a can to kick, pigeons, lampposts that ring, and somebody's chalk.
const {min,max,abs,sin,cos,exp,PI,atan2,hypot,floor,random}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x)),wrap=a=>atan2(sin(a),cos(a));
export const STEP=1.12;
// One square after the other. from: {x,z,a,run,turn,lane}; returns the next one.
export function follow(from,goal,free,rnd=random){
  const l=course(from.x,from.z,{at:goal,open:true});if(along(l.slice(1))<2.5)return null;const q=carrot(l,2.4),street=q[2]??from.a??0;let {run=5,side=0}=from,a=street,kind='yellow';
  if(side){a=street+side*PI/2;kind='red';side=from.left>1?side:0}else if(run<=0){side=from.off>1.2?-1:from.off<-1.2?1:rnd()<.5?-1:1;a=street+side*PI/2;kind='red';run=5+floor(rnd()*4);from={...from,left:2};}
  const left=(from.left||0)-(kind==='red'?1:0);if(left<=0)side=0;
  // How far from the middle of the street it lies, seen the way one walks.
  const c=[l[1][0],l[1][1]],off=(from.x-c[0])*cos(street)-(from.z-c[1])*sin(street);let x=from.x+sin(a)*STEP,z=from.z+cos(a)*STEP;
  if(kind==='yellow'){run--;const pull=max(-.28,min(.28,(abs(off)>3.2?-(off-Math.sign(off)*2.6):0)*.3));x+=cos(street)*pull;z-=sin(street)*pull;if(run===2&&rnd()<.55)kind='blue';else if(rnd()<.10)kind='white'}
  if(!free(x,z)){let ok=false;for(const d of [.8,-.8,1.5,-1.5,2.3,-2.3]){const X=x+cos(street)*d,Z=z-sin(street)*d;if(free(X,Z)){x=X;z=Z;ok=true;break}}if(!ok)return {...from,x:from.x+sin(street)*STEP,z:from.z+cos(street)*STEP,a:street,run,side:0,left:0,off,skip:true}}
  return {x,z,a:street,run,side,left,off,kind};
}
// Where there is room for eight squares of chalk on the pavement.
export function chalkAt(free,wanted){
  const out=[];for(const [X,Z] of wanted){let best=null,d=34;for(const e of edges){if(e.kind==='lane')continue;const t=[(e.b[0]-e.a[0])/e.len,(e.b[1]-e.a[1])/e.len];for(const s of [1,-1])for(let u=6;u<e.len-9;u+=1.5){const x=e.a[0]+t[0]*u-t[1]*lane(e)*s,z=e.a[1]+t[1]*u+t[0]*lane(e)*s,q=hypot(x-X,z-Z);if(q>=d)continue;let ok=true;for(let k=-.3;k<4.2&&ok;k+=.5)for(const w of [-.45,0,.45])if(!free(x+t[0]*k-t[1]*w,z+t[1]*k+t[0]*w,.12)){ok=false;break}if(ok){d=q;best={x,z,a:atan2(t[0],t[1])}}}}if(best)out.push(best)}return out}
const cells=[[0,0],[0,1],[-.5,2],[.5,2],[0,3],[-.5,4],[.5,4],[0,5]],CELL=.62;
export function makePavement(X){
  const {c,H,ui,hear,free,gap}=X,most=64,geo=new T.BoxGeometry(.40,.009,.40),mat=X.paint.make({rough:.30,lift:.62}),o=new T.InstancedMesh(geo,mat,most);o.frustumCulled=false;o.layers.mask=3;o.count=0;o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(most*3).fill(1),3);X.scene.add(o);
  const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(),C=new T.Color(),tint={yellow:new T.Color(PAINT.yellow),red:new T.Color(PAINT.red),blue:new T.Color(0x2f63d8),white:new T.Color(0xe9e4d6)};
  const list=[],st={on:false,level:0,combo:0,best:c.walk||0,count:c.steps||0,idle:9,calm:0,wait:1.5,tune:null,dance:0};let last=null,lay=0,clock=0;
  const drop=()=>{for(const q of list)if(q.s==='lie'){q.s='gone';q.t=0}last=null};
  function end(quiet){if(st.tune){if(!quiet)hear().stop(1.7);st.tune=null}st.level=0;st.combo=0}
  function hit(q){
    q.s='fly';q.t=0;{const r=.9+.28*H.speed;q.f=[sin(H.face)*r,-cos(H.face)*r]}st.idle=0;st.combo++;c.steps=++st.count;const lv=min(4,floor(st.combo/9));if(!st.tune){const b=hear();for(const n of ['upright','bass','kit'])X.load(n);st.tune=walkTune();b.start(st.tune,{bpm:126,from:.02})}
    if(lv>st.level){hear().street('chime',0,{vel:.18+.05*lv});if(lv===4&&!c.n.inTune){c.n.inTune=1;ui.note('The whole street is in tune.',3600)}}st.level=st.tune.level=max(st.level,lv);c.walk=max(c.walk||0,st.combo);
    const b=hear(),k=b.clock;let when=b.time;if(k)for(let n=max(0,k.step-3);n<k.step+3;n++){const t=k.t0+(floor(n/2)+(n%2?k.swing:0))*k.beat;if(t>=when-.01&&t-when<.16){when=t;break}}st.tune.touch(b,when,q.kind);if(q.kind==='red')X.steer(0);if(st.count%16===0)X.draw()}
  // ——— Things that lie about ———
  const toys={};const can=(()=>{const K=new Mason(512);K.use(MAT.chrome,0x9a9c98,3);K.turn(0,-.055,0,[[0,.034],[.004,.036],[.106,.036],[.11,.034]],16);K.use(MAT.paint,0xb8321e,5);K.turn(0,-.055,0,[[.018,.0368],[.092,.0368]],16);const m=built(K.build(),X.stuff,3);X.scene.add(m);return {m,x:0,z:900,y:.036,vx:0,vz:0,vy:0,r:0,a:0,far:c.can||0,rest:9}})();
  function putCan(){const t=X.target();if(!t?.at)return;const l=course(H.x,H.z,{...t,open:true}),q=carrot(l,min(13,along(l.slice(1))*.5));for(const d of [1.2,-1.2,2.4,-2.4,.3]){const a=q[2]??0,x=q[0]+cos(a)*d,z=q[1]-sin(a)*d;if(free(x,z,.2)&&!X.seen(x,z)||free(x,z,.2)&&hypot(x-H.x,z-H.z)>11){Object.assign(can,{x,z,y:X.height(x,z)+.036,vx:0,vy:0,vz:0});return}}}
  function rollCan(dt){
    const d=hypot(can.x-H.x,can.z-H.z);if(d>30){if((can.rest-=dt)<0){can.rest=2;putCan()}}
    if(d<.42&&H.speed>.5&&can.y<X.height(can.x,can.z)+.2){const a=H.face+(random()-.5)*.35,v=2.6+H.speed*1.5+random()*1.2;can.vx=sin(a)*v;can.vz=-cos(a)*v;can.vy=.9+random()*1.3;hear().street('anvil',0,{vel:.20,rate:2.3+random()*.5});can.kick=1}
    const v=hypot(can.vx,can.vz);if(v<.05&&can.vy===0){return}
    can.vy-=9.8*dt;can.y+=can.vy*dt;const g=X.height(can.x,can.z)+.036;if(can.y<g){can.y=g;if(can.vy<-.7){hear().street('anvil',0,{vel:min(.14,.05*-can.vy),rate:2.6+random()*.8});can.vy*=-.42}else can.vy=0;const f=exp(-dt*(can.vy?.4:.95));can.vx*=f;can.vz*=f;if(v<.18&&!can.vy)can.vx=can.vz=0}
    const nx=can.x+can.vx*dt,nz=can.z+can.vz*dt,q=X.push(nx,nz,.05),ex=q[0]-nx,ez=q[1]-nz,l=hypot(ex,ez);if(l>1e-4){const k=(can.vx*ex+can.vz*ez)/(l*l);if(k<0){can.vx-=1.5*k*ex;can.vz-=1.5*k*ez;hear().street('anvil',0,{vel:min(.16,.03*v),rate:2.2+random()})}}can.far+=hypot(q[0]-can.x,q[1]-can.z);can.x=q[0];can.z=q[1];can.r+=v*dt/.036;can.a=atan2(can.vx,can.vz);
    if(can.far>60&&!c.n.can){c.n.can=1;ui.note('That can has come a long way for a can.',3800)}c.can=can.far}
  const flock=Array.from({length:X.phone?4:6},(_,i)=>{const p=makePigeon(X.stuff,{tone:[0x7c8088,0x8a8478,0x6a6e76,0x9a948a,0x74706c,0x80868c][i]});X.scene.add(p.group);p.put(0,-9,900);return {p,i,off:random()}});let perch=0,up=0;
  // They settle a little way ahead, and leave together.
  function land(){const t=X.target();if(!t?.at)return;const l=course(H.x,H.z,{...t,open:true}),m=along(l.slice(1));if(m<44)return;const q=carrot(l,30+random()*8),a=q[2]??0,s=random()<.5?-1:1;const x=q[0]+cos(a)*s*2.6,z=q[1]-sin(a)*s*2.6;if(!free(x,z,.6))return;perch={x,z};up=0;for(const f of flock){const r=.4+random()*1.3,b=random()*6.3,X2=x+cos(b)*r,Z2=z+sin(b)*r,y=X.height(X2,Z2);const st_=f.p.state;if(st_.y<-5||hypot(st_.x-H.x,st_.z-H.z)>60)f.p.put(X2+6+random()*4,9+random()*3,Z2+6);f.p.go(X2,y,Z2,()=>{f.p.state.yaw=random()*6.3},1.2)}}
  function birds(dt){if(perch&&!up){const d=hypot(perch.x-H.x,perch.z-H.z);if(d<3.4&&H.speed>.4||d>60){up=9+random()*8;const a=atan2(perch.x-H.x,perch.z-H.z);if(d<9){hear().street('wings',0,{vel:.75});hear().street('wings',hear().time+.12,{vel:.5,rate:1.15})}for(const f of flock){const b=a+(random()-.5)*1.5,r=14+random()*14;setTimeout(()=>f.p.go(H.x+sin(b)*r,9+random()*6,H.z+cos(b)*r,()=>f.p.put(f.p.state.x,-9,f.p.state.z),2),f.off*260)}}}
    else if((up-=dt)<0&&X.idle()&&H.speed>.5)land();for(const f of flock)f.p.tick(dt)}
  // ——— Somebody's chalk ———
  // Drawn with a lump of plaster by somebody who was seven: every line gone over
  // twice, broken by the grain of the stone, and rained on since.
  const digits=[[[.0,-.5],[.0,.5]],[[-.28,-.28],[0,-.5],[.28,-.26],[-.3,.5],[.32,.5]],[[-.28,-.42],[.24,-.44],[-.02,-.06],[.28,.2],[0,.5],[-.3,.36]],[[.16,.5],[.16,-.5],[-.3,.16],[.34,.16]],[[.28,-.48],[-.22,-.48],[-.24,-.06],[.14,-.1],[.28,.2],[.04,.48],[-.28,.4]],[[.2,-.5],[-.2,0],[-.22,.34],[.04,.5],[.26,.3],[.1,.02],[-.2,.1]],[[-.3,-.48],[.3,-.48],[-.06,.5]],[[.04,-.02],[-.22,-.24],[.02,-.5],[.24,-.26],[-.24,.26],[.02,.5],[.26,.24],[.04,-.02]]];
  const fineness=X.phone?1:2,chalk=chalkAt(free,[[-44,-196],[-104,-30],[-46,108],[24,232]]).map((p,n)=>{const W=160*fineness,HT=512*fineness,sheet=()=>{const c=document.createElement('canvas');c.width=W;c.height=HT;return c},cv=sheet(),lines=sheet(),k=HT/(6*CELL+.2),t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.premultiplyAlpha=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;let s=n*77+5;const r=()=>(s=s*16807%2147483647)/2147483647,at_=([u,v])=>[W/2+u*CELL*k,HT-(v+.5)*CELL*k-.1*k],q=CELL*k*.455;
    const line=(g,pts,w,thick=.011*k)=>{for(let pass=0;pass<2;pass++){let ox=(r()-.5)*w,oy=(r()-.5)*w;for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[d,e]=pts[i],l=hypot(d-a,e-b),m=max(2,l/(.62*fineness)|0),nx=(e-b)/(l||1),ny=-(d-a)/(l||1),bend=(r()-.5)*.05*l;for(let j=0;j<m;j++){const f=j/m,worn=.5+.5*sin(f*9+i*3+pass*2+n);if(r()<.10+.30*worn*worn)continue;const o=(r()+r()+r()-1.5)*thick+bend*sin(f*PI),x=a+(d-a)*f+nx*o+ox,y=b+(e-b)*f+ny*o+oy,z=(.5+1.15*r())*fineness;g.globalAlpha=.28+.5*r();g.fillRect(x,y,z,z)}}}};
    {const g=lines.getContext('2d');g.fillStyle='#ded8ca';cells.forEach((c,i)=>{const [x,y]=at_(c);line(g,[[x-q,y-q],[x+q,y-q]],3);line(g,[[x+q,y-q],[x+q,y+q]],3);line(g,[[x+q,y+q],[x-q,y+q]],3);line(g,[[x-q,y+q],[x-q,y-q]],3);const d=digits[i],z=q*.78;line(g,d.map(([a,b])=>[x+a*z,y+b*z]),2,.013*k)});g.globalCompositeOperation='destination-out';for(let j=0;j<26;j++){const x=r()*W,y=r()*HT,R=(14+r()*40)*fineness,w=g.createRadialGradient(x,y,0,x,y,R);w.addColorStop(0,'rgba(0,0,0,'+(.20+.45*r())+')');w.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=1;g.fillStyle=w;g.fillRect(x-R,y-R,R*2,R*2)}}
    const fills=cells.map((c,i)=>{const o=document.createElement('canvas'),z=Math.ceil(q*2);o.width=o.height=z;const g=o.getContext('2d');g.fillStyle=['#e8b52a','#cf4a33','#5a7fdd'][i%3];for(let a=-z;a<z;a+=.030*k)line(g,[[max(2,a),max(2,-a)],[min(z-2,a+z),min(z-2,z-a)]],2,.012*k);return o});
    const paint=on=>{const g=cv.getContext('2d');g.clearRect(0,0,W,HT);cells.forEach((c,i)=>{if(on[i]){const [x,y]=at_(c);g.drawImage(fills[i],x-q,y-q)}});g.drawImage(lines,0,0);t.needsUpdate=true};
    const m=new T.Mesh(new T.PlaneGeometry(W/k,HT/k),X.paint.make({map:t,rough:.95,lift:.05,own:0,offset:4,soft:true})),L=HT/k/2;m.rotation.set(-PI/2,p.a,0,'YXZ');m.rotation.set(-PI/2,0,p.a+PI);m.position.set(p.x+sin(p.a)*(L-CELL*.6),X.height(p.x,p.z)+.012,p.z+cos(p.a)*(L-CELL*.6));m.layers.mask=1;X.scene.add(m);const o={...p,m,on:cells.map(()=>false),paint,rest:0};paint(o.on);return o});
  function hop(dt){for(const q of chalk){q.rest=max(0,q.rest-dt);const dx=H.x-q.x,dz=H.z-q.z,v=(dx*sin(q.a)+dz*cos(q.a))/CELL,u=(dx*cos(q.a)-dz*sin(q.a))/CELL;if(abs(u)>1.1||v<-.6||v>5.6){if(q.on.some(Boolean)&&(q.away=(q.away||0)+dt)>5){q.on.fill(false);q.paint(q.on);q.away=0}continue}q.away=0;if(q.rest)continue;
      cells.forEach(([a,b],i)=>{if(q.on[i]||abs(v-b)>.42||abs(u-a)>(a?.6:.5))return;q.on[i]=true;q.paint(q.on);const n=[0,4,7,9,12,16,19,24][i];hear().street('ding',0,{vel:.20,rate:2**(n/12-1)});hear().upright(60+n,hear().time+.01,{vel:.5,dur:.5});
        if(q.on.filter(Boolean).length===8){q.rest=14;X.air.confetti(H.x,2.6,H.z,26,1.6);hear().street('chime2',0,{vel:.4});c.n.hops=(c.n.hops||0)+1;ui.note(c.n.hops<2?'Eight squares. Your feet still know how.':'Eight squares, in the right order.',3200);X.later(6,()=>{q.on.fill(false);q.paint(q.on)})}})}}
  // ——— What a hand finds on its way ———
  let feel=null;const rung=new Map(),posts=[...X.herds.lamp.all.map(e=>[e.x,e.z,1.18,'lamp',.17]),...X.herds.hydrant.all.map(e=>[e.x,e.z,.70,'hydrant',.15]),...X.herds.can.all.map(e=>[e.x,e.z,.76,'can',.24]),...X.herds.mail.all.map(e=>[e.x,e.z,1.16,'mail',.27]),...X.herds.signal.all.map(e=>[e.x,e.z,1.12,'lamp',.12])];
  const notes=[0,3,5,7,10,12];
  function touch(dt){if(feel&&(feel.t+=dt)>feel.s)feel=null;if(feel||H.speed<.7||!X.idle())return;for(let i=0;i<posts.length;i++){const p=posts[i],dx=p[0]-H.x,dz=p[1]-H.z,d=dx*dx+dz*dz;if(d>1.1)continue;if((rung.get(i)||0)>clock)continue;const ahead=dx*sin(H.face)-dz*cos(H.face);if(ahead<-.15||ahead>.6)continue;rung.set(i,clock+7);const right=dx*cos(H.face)+dz*sin(H.face)>0;feel={i:right?0:1,x:p[0]-dx/Math.sqrt(d)*p[4],z:p[1]-dz/Math.sqrt(d)*p[4],y:X.height(p[0],p[1])+p[2],t:0,s:.62};
      const k=2**(notes[i*7%6]/12);X.later(.20,()=>{const e=hear();if(p[3]==='lamp')e.street('anvil',0,{vel:.17,rate:1.05*k});else if(p[3]==='hydrant')e.street('anvil',0,{vel:.16,rate:.55*k});else if(p[3]==='can'){e.street('anvil',0,{vel:.24,rate:.8*k});e.street('anvil',e.time+.11,{vel:.12,rate:.86*k})}else e.street('door',0,{vel:.22,rate:1.7})});break}}
  // A party on the third floor leans out and shares what it has.
  let walked=0,next_=46;function party(dt){walked+=H.speed*dt;if(walked<next_||!X.idle())return;next_=walked+70+random()*50;const px=H.x+sin(H.face)*7,pz=H.z-cos(H.face)*7,f=nearestFront(px,pz);if(!f?.h||hypot(f.h.x-px,f.h.z-pz)>60)return;const n=f.h.n,t=f.h.t,x=f.h.x+t[0]*f.u+n[0]*1.6,z=f.h.z+t[1]*f.u+n[1]*1.6;if(hypot(x-H.x,z-H.z)>17)return;hear().street('cork',0,{vel:.4});X.later(.35,()=>hear().street('tamb',0,{vel:.3}));for(let i=0;i<5;i++)X.later(.15+i*.35,()=>X.air.confetti(x+n[0]*i*.5,KERB+6.4,z+n[1]*i*.5,9,2.4))}
  // The next one to step on: the first that lies in front of the feet.
  const next=()=>{for(const q of list){if(q.s!=='lie')continue;const dx=q.x-H.x,dz=q.z-H.z,d=hypot(dx,dz);if(d<4.2&&(dx*sin(H.face)-dz*cos(H.face)>-.1||d<.8))return q}return null};
  const api={next,st,list,chalk,can,flock,end,get playing(){return !!st.tune},feel:()=>feel,
    hands(reach,rig,dt){const f=feel;if(!f)return;const w=sin(PI*sat(f.t/f.s));V.set(f.x,f.y,f.z);reach(rig,f.i,V,{pole:S.set(cos(H.face)*(f.i?-1:1)*.5,-1,sin(H.face)*(f.i?-1:1)*.5),weight:.92*smooth(w*1.6)});rig.arms[f.i].palm.tick(clock,dt,'soft',{life:.2,seed:2})},
    // How the painting on the street behaves from one frame to the next.
    tick(dt,on){
      clock+=dt;rollCan(dt);birds(dt);hop(dt);touch(dt);party(dt);const t=on?X.target():null,b=hear().now?.()??clock*2.1,pulse_=1-sat((b%1)*2.4);
      const far=t?.at?hypot(t.at[0]-H.x,t.at[1]-H.z):0,open=!!t?.at&&!['piet','strip'].includes(t.id)&&far>(X.door(t.id)?21:9);st.idle+=dt;
      if(open&&H.speed>.7){const l=course(H.x,H.z,{at:t.at,open:true}),q=carrot(l,3),a=q[2]??0,ok=abs(wrap(a-(PI-H.face)))<1.15;st.calm=ok?st.calm+dt:max(0,st.calm-dt*2);if(!last&&st.calm>st.wait&&ok&&along(l.slice(1))>10){last={x:H.x+sin(a)*3.2,z:H.z+cos(a)*3.2,a,run:5+floor(random()*3),off:0};lay=0}}
      const ahead=list.reduce((n,q)=>n+(q.s==='lie'),0);if(last&&open&&(lay-=dt)<0&&ahead<(X.phone?9:12)&&hypot(last.x-H.x,last.z-H.z)<15&&list.length<most-6){lay=st.tune?.07:.12;const q=follow(last,t.at,(x,z)=>free(x,z,.34)&&gap(x,z)>.7);if(!q)last=null;else{last=q;if(!q.skip)list.push({x:q.x,z:q.z,y:X.height(q.x,q.z)+.014,a:q.a,kind:q.kind,s:'lie',t:0,age:0});if(!c.n.squares&&list.length===4){c.n.squares=1;ui.note('Step on the colours. The street will play.',4200)}}}
      if(!open&&last)drop();
      let nearest=99;for(let i=list.length-1;i>=0;i--){const q=list[i];q.t+=dt;q.age+=dt;if(q.s==='lie'){const dx=q.x-H.x,dz=q.z-H.z,d=hypot(dx,dz);nearest=min(nearest,d);if(d<.60){hit(q);continue}const back=dx*sin(H.face)-dz*cos(H.face);if(d>1.4&&back<-1.6&&q.age>.6){q.s='gone';q.t=0;st.combo=max(0,st.combo-2)}else if(q.age>26||d>24){q.s='gone';q.t=0}}else if(q.t>(q.s==='fly'?.85:.35))list.splice(i,1)}
      if(last&&(nearest>8&&ahead>0||hypot(last.x-H.x,last.z-H.z)>19)){drop();st.calm=0;st.wait=2.5}
      if(st.tune){const lv=min(4,floor(st.combo/9));if(lv<st.level)st.level=lv;st.tune.level=st.level;if(st.idle>4.6)end()}
      st.dance+=((st.tune?st.level/4:0)-st.dance)*(1-exp(-dt*(st.tune?1.2:.7)));const u=X.stuff.u.uDance.value;u.set(st.dance,floor(b)%97,pulse_);
      const to=X.to,cart={x:to.x+.22*cos(to.yaw),z:to.z-.22*sin(to.yaw)},near=hypot(to.x-H.x,to.z-H.z)<34;let n=0;for(const q of list){let s=1,x=q.x,y=q.y,z=q.z,k=1.05+.55*pulse_*(.3+.7*st.dance);if(q.s==='lie'){const p=smooth(q.age/.28);s=p*(1+.35*sin(PI*sat(q.age/.36)))*(1+.10*pulse_);E.set(0,q.a,0)}else if(q.s==='gone'){s=1-smooth(q.t/.35);E.set(0,q.a,0)}else{const e=smooth(q.t/.85),h=sin(PI*sat(q.t/.85));x=mix(q.x,near?cart.x:q.x,e);z=mix(q.z,near?cart.z:q.z,e);{const o=sin(PI*sat(q.t/.85)**.62);x+=q.f[0]*o;z+=q.f[1]*o} // round in front of you, never through your coat
        y=mix(q.y,near?1.45:2.6,e)+1.1*h;s=mix(1.1,near?.35:.1,e);k=1.7;E.set(q.t*7,q.a+q.t*5,0)}
        if(n>=most)break;o.setMatrixAt(n,M.compose(V.set(x,y,z),Q.setFromEuler(E),S.set(s,s,s)));o.setColorAt(n++,C.copy(tint[q.kind]).multiplyScalar(k))}o.count=n;o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;
      can.m.position.set(can.x,can.y,can.z);can.m.rotation.set(PI/2,0,0);E.set(can.r,can.a,PI/2,'YXZ');can.m.quaternion.setFromEuler(E)}};
  can.rest=.5;return api;
}
