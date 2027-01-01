import * as T from 'three';
import {story,tales,taleOrder,letter,shouts,quests,names,asides} from './script.js';
import {windows,makeCard,makeLook} from './card.js';
import {makeRibbon,makeGust,makeSnow} from './wind.js';
import {slowTune} from './tunes.js';
import {course,carrot,along} from './companion.js';
import {Mason} from './mason.js';
import {MAT} from './stuff.js';
import {KERB} from './houses.js';
import {doors,park,square,things,nearestFront} from './places.js';
import {PAINT} from './tape.js';
// What happens between the cellars. The three rooms give the city its colours;
// the walk between them is about the man who pushes the cart: the card with a
// window in it, a tree he will not look at, a sea that is a puddle, and the
// wind that takes the last strip. Beside it, seven stories that need somebody
// who walks from one New Yorker to the next.
const {min,max,abs,sin,cos,exp,PI,atan2,hypot,floor,random}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x)),wrap=a=>atan2(sin(a),cos(a));
// The one in the park, and the fork that catches the strip.
export const tree={x:-85.6,z:11.0,fork:[-85.45,4.02,10.62]};
// Which beat it is. Pure, so that a test can walk through the whole night.
export function beatOf(c){const n=c.n;
  if(c.stage===2)return !n.card?'card':!n.w_avenue?'avenue':null;
  if(c.stage===3)return !n.w_tree?'tree':!n.toldTree?'toldTree':!n.w_sea?'sea':!n.toldSea?'toldSea':null;
  if(c.stage===4)return !n.lost?'lost':!n.bench?'bench':!n.caught?'chase':!n.found?'found':null;return null}
export const hints={card:'Mondrian has something in his pocket for you.',avenue:'Hold the card up where the tape cross is, down the avenue.',tree:'The little park on Sheridan Square. He doesn’t want to go in.',toldTree:'Tell Mondrian what you saw.',sea:'Along West Fourth Street, to the big puddle.',toldSea:'Mondrian is looking at the puddle, too.',lost:'Stay with Mondrian.',bench:'He has sat down. Sit with him for a moment.',chase:'After the strip! It goes the way the wind goes.',found:'The strip is in the tree. Wait for Mondrian.'};
// The second halves: open when both have been helped and the night has come far enough.
export const taleStep=(c,id)=>c.t?.[id]||0;
export function taleOpen(c,id){const t=tales[id];return c.stage>=t.from&&c.stage<5&&taleStep(c,id)<t.steps.length&&t.who.every(w=>c.q[w]===3)}
export const taleAt=(c,who)=>taleOrder.find(id=>taleOpen(c,id)&&tales[id].steps[taleStep(c,id)].at===who);
export function makeBeats(X){
  const {c,ui,H,P,at,later,hear}=X,beat=()=>beatOf(c);c.t??={};
  const lay=(M)=>{const o=new T.Mesh(M.build(),X.stuff.city);o.layers.mask=3;X.scene.add(o);return o};
  // ——— What has to be made ———
  const ribbon=makeRibbon(X.paint),gust=makeGust(X.paint,X.phone?50:90),snow=makeSnow(X.stuff,{phone:X.phone});X.scene.add(ribbon.mesh,gust.mesh,snow.mesh);
  const card=makeCard(ui.root),cross=X.paint.make({rough:.4,lift:.30}),marks={};
  for(const [id,w] of Object.entries(windows)){const g=new T.Group(),[x,z]=w.at;for(const a of [PI/4,-PI/4]){const m=new T.Mesh(new T.PlaneGeometry(.46,.055),cross);m.rotation.set(-PI/2,0,a);m.position.y=.008+.002*(a>0);m.layers.mask=3;g.add(m)}g.position.set(x,X.height(x,z)+.012,z);g.rotation.y=-w.yaw;X.scene.add(g);marks[id]=g}
  {const y=new T.Color(PAINT.yellow);cross.defines.CROSS=1;cross.fragmentShader=cross.fragmentShader.replace('vec3 alb=vC;',`vec3 alb=vec3(${y.r.toFixed(4)},${y.g.toFixed(4)},${y.b.toFixed(4)});`)}
  // A bench outside the Blue Note, for somebody who has to sit down.
  const h=nearestFront(doors.bluenote.x,doors.bluenote.z).h,out=[h.n[0],h.n[1]],long=[h.t[0],h.t[1]],rest=[doors.bluenote.x+long[0]*5.4-out[0]*.55,doors.bluenote.z+long[1]*5.4-out[1]*.55,atan2(out[0],out[1])];
  {const M=new Mason(1<<11);M.home(rest[0],KERB,rest[1],cos(rest[2]),-sin(rest[2]));M.use(MAT.wood,0x4a5a44,4);for(let i=0;i<4;i++)M.box(-.85,.42,-.20+i*.125,.85,.45,-.10+i*.125,'');for(let i=0;i<3;i++)M.box(-.85,.58+i*.13,-.28-.02*i,.85,.67+i*.13,-.255-.02*i,'');M.use(MAT.iron,0x23262a);for(const u of [-.8,.8]){M.tube([[u,0,.24],[u,.42,.20]],.022,5);M.tube([[u,0,-.24],[u,.42,-.20],[u,.98,-.33]],.022,5);M.tube([[u,.42,-.2],[u,.42,.28]],.02,5)}lay(M);X.block([rest[0],rest[1],.42,-cos(rest[2]),sin(rest[2]),.95])}
  // Where the errands of the second half end: a mailbox, a car under the ward, a door on Tenth Street.
  const mail=X.herds.mail.all.map(e=>[e.x,e.z,hypot(e.x-at.harriet[0],e.z-at.harriet[1])]).sort((a,b)=>a[2]-b[2])[0],sm=doors.smalls,places={
    post:[mail[0],mail[1]],ward:[things.horn[0],things.horn[1]],milk:[sm.x+cos(sm.yaw)*1.35-sin(sm.yaw)*.75,sm.z-sin(sm.yaw)*1.35-cos(sm.yaw)*.75]};
  const radio=(()=>{const M=new Mason(1<<10);M.home(places.ward[0],1.06,places.ward[1],1,0);M.use(MAT.wood,0x5a2e18,5);M.box(-.17,0,-.10,.17,.20,.10,'');M.use(MAT.cloth,0xb08a4c,4);M.box(-.14,.04,.10,.03,.17,.108,'');M.use(MAT.lit,0xffc878,0,30);M.box(.05,.10,.10,.14,.16,.107,'');M.use(MAT.chrome,0xb08a3a);M.tube([[.07,.06,.10],[.07,.06,.125]],.013,8,{caps:true});M.tube([[.12,.06,.10],[.12,.06,.125]],.013,8,{caps:true});return lay(M)})();
  const bowl=(()=>{const M=new Mason(1<<10);M.home(places.milk[0],KERB,places.milk[1],1,0);M.use(MAT.lacquer,0xcfd4d8,3);const p=M.at(0,0,0);M.turn(p[0],p[1],p[2],[[0,.055],[.006,.06],[.045,.092],[.05,.09],[.018,.066],[.016,.001]],20);return lay(M)})(),milk=new T.Mesh(new T.CircleGeometry(.080,24),X.paint.make({rough:.12,lift:.10,own:0}));milk.rotation.x=-PI/2;milk.position.set(places.milk[0],KERB+.037,places.milk[1]);milk.layers.mask=3;X.scene.add(milk);
  // The window of the one who is not asleep, over Ruth's corner.
  const pane=(()=>{const f=nearestFront(at.ruth[0]-2,at.ruth[1]),q=f.h,cv=document.createElement('canvas');cv.width=96;cv.height=144;const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(.98,1.5),X.paint.make({map:t,rough:.5,lift:.9,own:0})),u=max(1.2,min(q.w-1.2,f.u));m.position.set(q.x+q.t[0]*u+q.n[0]*.10,KERB+6.3,q.z+q.t[1]*u+q.n[1]*.10);m.rotation.y=atan2(q.n[0],q.n[1]);m.layers.mask=3;m.visible=false;X.scene.add(m);
    const g=cv.getContext('2d');let last=-1;return {m,tick(time){const k=floor(time*9);if(!m.visible||k===last)return;last=k;const l=g.createLinearGradient(0,0,0,144);l.addColorStop(0,'#c98a3c');l.addColorStop(1,'#f0c070');g.fillStyle=l;g.fillRect(0,0,96,144);g.fillStyle='#4a2c18';g.fillRect(0,70,96,3);g.fillRect(46,0,3,144);g.fillStyle='#2a1a12';g.beginPath();g.ellipse(58,104,15,18,0,0,7);g.fill();g.beginPath();g.ellipse(58,150,30,28,0,0,7);g.fill();g.save();g.translate(30,138);g.rotate(-.35+.22*(floor(time*3.1)%2));g.fillRect(-4,-34,8,36);g.beginPath();g.ellipse(0,-38,6,8,0,0,7);g.fill();g.restore();t.needsUpdate=true}}})();
  // A sheet of paper on a stake, where the picture stood.
  const note=(()=>{const [x,z,a]=square.easel,M=new Mason(1<<9);M.home(x,KERB,z,cos(a),-sin(a));M.use(MAT.wood,0x7a5a3a,3);M.tube([[0,0,-.02],[0,1.34,-.02]],.016,6);M.box(-.16,1.02,-.012,.16,1.40,0,'');const o=lay(M),cv=document.createElement('canvas');cv.width=160;cv.height=200;const g=cv.getContext('2d');g.fillStyle='#f2ecdc';g.fillRect(0,0,160,200);g.strokeStyle='#2a221a';g.lineWidth=2;for(let i=0;i<7;i++){g.beginPath();g.moveTo(16,40+i*17);for(let k=0;k<12;k++)g.lineTo(16+k*(i===6?5:10.5),40+i*17+3*sin(k*2.3+i*4));g.stroke()}g.fillStyle='#efb71c';g.fillRect(8,10,144,11);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const p=new T.Mesh(new T.PlaneGeometry(.25,.31),X.paint.make({map:t,rough:.9,lift:.06}));p.position.set(x+sin(a)*.008,KERB+1.22,z+cos(a)*.008);p.rotation.y=a;p.layers.mask=3;X.scene.add(p);return on=>{o.visible=p.visible=on}})();note(false);
  // What a shoe leaves behind in the snow.
  const prints=(()=>{const n=X.phone?90:190,o=new T.InstancedMesh(new T.PlaneGeometry(.13,.33),X.shade,n),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(1,1,1);o.count=0;o.frustumCulled=false;o.layers.mask=1;X.scene.add(o);let i=0,left=1,x=H.x,z=H.z;return ()=>{if(X.stuff.u.uSnow.value<.55||hypot(H.x-x,H.z-z)<.68)return;const a=atan2(H.x-x,z-H.z);x=H.x;z=H.z;left=-left;const px=x+cos(a)*left*.10,pz=z+sin(a)*left*.10;Q.setFromEuler(E.set(-PI/2,0,-a,'YXZ'));E.set(-PI/2,-a,0,'YXZ');Q.setFromEuler(E);for(const s of [0,1]){o.setMatrixAt(i%n,M.compose(V.set(px,X.height(px,pz)+.012,pz),Q,S.set(1-.25*s,1-.25*s,1)));i++}o.count=min(n,i);o.instanceMatrix.needsUpdate=true}})();
  const step=id=>taleStep(c,id),over=id=>step(id)>=tales[id].steps.length;
  function dress(){radio.visible=c.stage<5&&step('awake')>2;bowl.visible=step('cat')>1;milk.visible=step('cat')>1&&!over('cat')&&c.stage<5;pane.m.visible=c.stage<5&&step('awake')>2;for(const [id,g] of Object.entries(marks))g.visible=!!c.n.card&&!c.n['w_'+id]&&(!windows[id].story||c.stage>=windows[id].story)&&c.stage<5}
  // ——— A wheel, and a hole in the road ———
  // Once on each of the two long walks the cart stops. He pulls, you push, and
  // it wants to be pushed when it is already on its way.
  let jam=null,rolled=0;const heave=()=>{const j=jam;if(!j||j.rest>0)return;const swing=sin(j.a),good=cos(j.a)>.1&&swing>-.55;j.rest=.42;j.push=1;j.v+=good?1:.35;j.amp=min(1.3,j.amp+(good?.34:.12));if(good)j.n++;hear().street(good?'crank':'door',0,{vel:good?.5:.3,rate:good?.8+.12*j.n:1});if(j.n>=4){jam=null;const g=X.cart.group;g.userData.hop={t:0,z:j.side};c.n['jam'+j.k]=1;X.keep();X.fresh();hear().street('chime',0,{vel:.4});hear().street('splash',0,{vel:.5});X.free();P.until=0;X.air.confetti(X.cart.at.x,.7,X.cart.at.z,5,.8);later(.5,()=>X.mutter(j.k===2?asides.machine:'Straight on.'))}};
  function stuck(dt){
    const g=X.cart.group,h=g.userData.hop;if(jam){const j=jam;j.t+=dt;j.rest=max(0,j.rest-dt);j.push*=exp(-dt*5);j.a+=dt*5.2;j.amp=max(.25,j.amp-dt*.12);const s=min(1,j.t*3);g.rotation.z=j.side*.085*s;g.rotation.x=.05*j.amp*sin(j.a)-.05*j.push;g.position.y=X.height(X.cart.at.x,X.cart.at.z)-.035*s+.02*j.amp*max(0,sin(j.a));if(hypot(H.x-X.cart.at.x,H.z-X.cart.at.z)>26&&j.t>8){jam=null;P.until=0;g.rotation.z=g.rotation.x=0}return}
    if(h){h.t+=dt;const u=sat(h.t/.7);g.rotation.z=h.z*.085*(1-smooth(u*1.6))*cos(u*9);g.rotation.x=-.06*sin(u*PI);g.position.y+=.09*sin(PI*min(1,u*1.5));if(u>=1){g.userData.hop=null;g.rotation.z=g.rotation.x=0}}
    const k=c.stage;if(k!==2&&k!==3||c.n['jam'+k]||P.mode!=='push')return;if(P.v>.7&&hypot(P.x-H.x,P.z-H.z)<9)rolled+=dt;if(rolled<(k===2?24:34)||!X.idle()||beat()==='card')return;rolled=0;
    jam={t:0,k,n:0,a:0,v:0,amp:.3,rest:.5,push:0,side:random()<.5?-1:1};P.until=1e9;P.v=0;hear().street('door',0,{vel:.7,rate:.6});hear().street('splash',0,{vel:.6});X.fresh();later(.5,()=>X.mutter(k===2?asides.stuck:asides.again));if(k===2)later(6,()=>jam&&ui.note('Push when it rocks forward.',4200))}
  // Both hands against the frame, and the weight behind them.
  function lean(dt,clock,reach){if(going)return approach(dt);const j=jam;if(!j||hypot(H.x-X.cart.at.x,H.z-X.cart.at.z)>1.9)return;const a=X.cart.at,V=new T.Vector3(),F=new T.Vector3(),dx=a.x-H.x,dz=a.z-H.z,l=hypot(dx,dz)||1,f=[dx/l,dz/l],w=.55+.45*j.push,rig=X.hero.rig;rig.spine.rotation.x+=.30*w;rig.root.updateMatrixWorld(true);for(let i=0;i<2;i++){const s=i?1:-1;V.set(H.x+f[0]*(.42+.14*j.push)+f[1]*s*.20,X.height(H.x,H.z)+.96,H.z+f[1]*(.42+.14*j.push)-f[0]*s*.20);F.set(f[0]*.3,.9,f[1]*.3);reach(rig,i,V,{pole:new T.Vector3(f[1]*s,-.8,-f[0]*s),fingers:F,palm:new T.Vector3(f[0],0,f[1]),weight:w});rig.arms[i].palm.tick(clock,dt,'flat',{life:.2,seed:i})}}
  // Those who have found each other stay together.
  function settle(){
    if(over('list')&&!X.near('abe',at.abeAtGus))X.move('abe',...at.abeAtGus);if(over('dance')&&!X.near('clarence',at.withLoretta))X.move('clarence',...at.withLoretta)}
  at.abeAtGus=[at.gus[0]+1.15,at.gus[1]+.55,-2.6];at.withLoretta=[at.loretta[0]+sin(at.loretta[2])*.82,at.loretta[1]+cos(at.loretta[2])*.82,at.loretta[2]+PI];
  // ——— The card ———
  let eye_=null;
  function raise(id){
    const w=windows[id];if(eye_)return;X.halt();const l=makeLook(id,{x:H.x,z:H.z,yaw:X.eye.yaw,pitch:X.eye.pitch});eye_=l;l.wait=0;card.open(id,w.title);document.body.classList.add('carding');hear().street('paper',0,{vel:.5});ui.note(ui.touch?'Look around until the street falls into place. The stick takes small steps.':'Drag to look. Small steps with the keys. Wait for the street to fall into place.',4600)}
  function lower(){if(!eye_)return;const id=eye_.id,done=eye_.phase==='found';X.eye.yaw=eye_.w.yaw;X.eye.pitch=done?.02:X.eye.pitch;H.face=eye_.w.yaw;eye_=null;card.close();document.body.classList.remove('carding');hear().street('paper',0,{vel:.3,rate:.9});X.cut();if(done)after(id)}
  let ticks_=0;
  function look(dt,x,y){
    const l=eye_;l.tick(dt,x,y);const n=floor(l.near*7);if(l.phase==='look'){if(n!==ticks_){if(n>ticks_)hear().street('press',0,{vel:.12+.05*n,rate:.8+.09*n});ticks_=n}}
    else if(!l.rung){l.rung=1;card.box.classList.add('found');hear().street('chime',0,{vel:.5});later(.5,()=>hear().street('chime2',0,{vel:.35}));c.n['w_'+l.id]=1;X.keep()}
    const f=l.phase==='found'?sat(l.found/3.4):0;card.draw(l.near,l.phase==='found'?max(.02,f):0,X.clock(),dt);if(l.phase==='found'&&l.found>5.6)lower();
  }
  const view=()=>{const l=eye_,w=l.w;return {x:w.at[0]+l.ox,z:w.at[1]+l.oz,yaw:l.yaw,pitch:l.pitch,fov:card.fov,shift:card.shift}};
  function after(id){dress();X.fresh();
    if(id==='avenue')later(.7,()=>X.mutter(story.avenue));else if(id==='sea'||id==='tree')ui.note(hints[id==='tree'?'toldTree':'toldSea'],3800);
    else{const n=Object.keys(windows).filter(k=>c.n['w_'+k]).length;ui.note(windows[id].title+'. '+n+' of '+Object.keys(windows).length+' in the sketchbook.',4200)}}
  // ——— The wind ———
  // The eye goes with it, unless somebody has a will of their own.
  let follow=0;const watch=dt=>{if(follow<=0||!ribbon.mesh.visible||!X.idle()||eye_)return;follow-=dt;if(X.steering()){follow=0;return}const s=ribbon.state,a=atan2(s.x-H.x,H.z-s.z);X.eye.yaw+=wrap(a-X.eye.yaw)*(1-exp(-dt*2.1));X.eye.pitch+=((s.y>2.4&&hypot(s.x-H.x,s.z-H.z)<16?.10:.02)-X.eye.pitch)*(1-exp(-dt*1.5))};
  const perches=[];let rest_=null,leaf=0,way=[0,0];
  const blow=(n=6)=>{const d=hypot(...way)||1;gust.blow(H.x-way[0]/d*3,1,H.z-way[1]/d*3,way[0]/d,way[1]/d,n)};
  function plan(){
    perches.length=0;const l=course(ribbon.state.x,ribbon.state.z,{at:[tree.x+2.5,tree.z-3],open:true}),m=along(l.slice(1)),n=max(2,Math.round(m/44));for(let i=1;i<n;i++){const q=carrot(l,m*i/n),a=q[2]??0,s=i%2?1:-1,k=[2.4,1.5,3.0,1.9][i%4];let x=q[0]-cos(a)*s*k,z=q[1]+sin(a)*s*k;if(X.gap(x,z)<1.2){x=q[0];z=q[1]}perches.push([x,[1.35,2.3,1.0,1.8][i%4],z])}
    perches.push([...tree.fork])}
  function windTakes(){
    c.n.lost=1;X.keep();const a=X.cart.at;way=[-long[0],-long[1]];ribbon.put(a.x,1.75,a.z,P.yaw);ribbon.state.wild=1;follow=4;blow(14);hear().street('wings',0,{vel:.9,rate:.7});hear().street('paper',0,{vel:.8});snow.much=.34;
    later(.5,()=>{blow(12);const l=course(a.x,a.z,{at:[tree.x,tree.z]}),q=carrot(l,17);way=[q[0]-a.x,q[1]-a.z];ribbon.go([q[0],2.9,q[1]],{s:3.4,high:3.4,side:2.4})});later(.9,()=>X.mutter(story.lost));
    later(4.2,()=>{const near=hypot(P.x-rest[0],P.z-rest[1])<34;rest_={sit:near};P.rest=true;P.to=near?[rest[0]-long[0]*.42+out[0]*.30,rest[1]-long[1]*.42+out[1]*.30]:[P.x,P.z];P.mode='aside'});
  }
  function sat_(){if(!rest_||rest_.done)return;if(!rest_.sit){if(P.mode!=='set')P.mode='set';rest_.done=true;return}if(hypot(P.x-P.to[0],P.z-P.to[1])<.10||rest_.turn){
      // First round, then down.
      P.mode='set';P.v=0;rest_.turn??=X.clock();const off=atan2(sin(rest[2]-P.yaw),cos(rest[2]-P.yaw)),e=min(.1,X.clock()-(rest_.last??X.clock()));rest_.last=X.clock();P.yaw+=Math.sign(off)*min(abs(off),e*3.0);if(abs(off)>.04&&X.clock()-rest_.turn<2.4||X.clock()-rest_.turn<.35)return;rest_.done=true;P.mode='set';P.v=0;const x=rest[0]-long[0]*.42,z=rest[1]-long[1]*.42;P.x=x;P.z=z;P.yaw=rest[2];Object.assign(X.piet.puppet,{sit:1,ground:true,low:.44,reach:[.36,.40]});X.fresh()}}
  const stand=p=>{delete p.puppet.sit;delete p.puppet.ground;delete p.puppet.low;delete p.puppet.reach};
  // You walk the last steps to the bench, turn round, and sit down next to him.
  let going=null;
  function approach(dt){
    const g=going;if(!g)return;g.t+=dt;const dx=g.x-H.x,dz=g.z-H.z,d=hypot(dx,dz);if(d>.06&&g.t<4){const v=min(1.35,.35+d*1.8),m=min(d,v*dt);H.x+=dx/d*m;H.z+=dz/d*m;if(d>.2){const to=atan2(dx,-dz);H.face+=atan2(sin(to-H.face),cos(to-H.face))*(1-exp(-dt*7))}H.speed=v;Object.assign(X.hero.puppet,{x:H.x,z:H.z,yaw:PI-H.face,speed:v});return}
    H.speed=0;going=null;down_(true)}
  function sit(){if(going)return;if(rest_?.sit&&rest_.done){X.halt();going={x:rest[0]+long[0]*.42+out[0]*.34,z:rest[1]+long[1]*.42+out[1]*.34,t:0};return}down_(false)}
  function down_(near){
    if(near){H.x=rest[0]+long[0]*.42;H.z=rest[1]+long[1]*.42;H.face=PI-rest[2];Object.assign(X.hero.puppet,{x:H.x,z:H.z,yaw:rest[2],speed:0,sit:1,ground:true,low:.44,reach:[.38,.34]})}
    X.frame('piet',!near);ui.lines(story.bench(),()=>{X.free();if(near){stand(X.hero);H.x+=out[0]*.55;H.z+=out[1]*.55}c.n.bench=1;X.keep();X.fresh();if(!ribbon.mesh.visible){const l=course(H.x,H.z,{at:[tree.x,tree.z]}),q=carrot(l,17);ribbon.put(q[0],2.4,q[1])}plan();ui.note('After it!',2200);follow=4;blow(10)},'After it')}
  function chase(dt){
    const s=ribbon.state,d=hypot(s.x-H.x,s.z-H.z);if(!ribbon.mesh.visible){const l=course(H.x,H.z,{at:[tree.x,tree.z],open:true}),q=carrot(l,min(14,along(l.slice(1))*.5));ribbon.put(q[0],1.6,q[1])}if(!perches.length)plan();
    if((leaf-=dt)<0&&(ribbon.flying||d<16)){leaf=ribbon.flying?.35:1.3;blow(ribbon.flying?4:2)}
    if(ribbon.flying||d>4.4)return;const to=perches.shift();if(!to)return;const last=!perches.length;follow=2.2;way=[to[0]-s.x,to[2]-s.z];hear().street('wings',0,{vel:.55,rate:.8});hear().street('paper',0,{vel:.35});
    ribbon.go(to,{s:max(2.2,hypot(...way)/8.6),high:last?2.2:1.4+1.6*random(),side:last?.6:1.8,then(){if(!last)return;const q=ribbon.state;q.hold=true;q.droop=.10;c.n.caught=1;X.keep();X.fresh();hear().street('chime3',0,{vel:.4});ui.note('It is up in the tree.',4200);fetch()}});
    for(const [id,text] of Object.entries(shouts)){if(c.q[id]!==3||c.n['shout_'+id])continue;const e=min(hypot(at[id][0]-to[0],at[id][1]-to[2]),hypot(at[id][0]-H.x,at[id][1]-H.z));if(e<30){c.n['shout_'+id]=1;later(.7,()=>{X.call(id,text)});break}}
  }
  // He has got up after all, and comes along the street with the cart.
  let sought=0;function fetch(){P.rest=false;stand(X.piet);rest_=null;const l=course(tree.x+4,tree.z-4,{at:[doors.bluenote.x,doors.bluenote.z]});for(const m of [24,34,46]){const q=carrot(l,m);if(X.seen(q[0],q[1])&&m<46)continue;X.mate.put(q[0],q[1],(q[2]??0)+PI);break}sought=0}
  let gaze=0;
  function found(){
    X.frame('piet');gaze=1;ribbon.state.hold=true;ui.lines(story.found(),()=>{gaze=2;ui.cinema(true);X.busy(true);way=[P.x-tree.x,P.z-tree.z];blow(5);hear().street('wings',0,{vel:.3,rate:.7});ribbon.state.hold=false;ribbon.go([(P.x+H.x)/2,1.22,(P.z+H.z)/2],{s:3.6,high:.5,side:.7,then(){ribbon.state.hold=true;ribbon.state.droop=0}});
      later(4.1,()=>{hear().street('press',0,{vel:.6});ribbon.hide();ui.cinema(false);X.busy(false);gaze=0;X.frame('piet');ui.lines(story.let(),()=>{X.free();c.n.found=1;P.rest=false;X.keep();X.fresh();X.mutter(story.way3);snow.much=.5;later(9,()=>X.aside('snow'))},'Come')})},'Look up')}
  // Where the eye is while something hangs in a tree.
  function shot(E,A,line){if(jam&&X.idle()&&hypot(H.x-X.cart.at.x,H.z-X.cart.at.z)<2.3){const a=X.cart.at,s=((H.x-a.x)*cos(a.yaw)-(H.z-a.z)*sin(a.yaw))>0?1:-1,b=a.yaw+s*1.15,x=(H.x+P.x+a.x)/3,z=(H.z+P.z+a.z)/3;let r=3.7;for(;r>2.2;r-=.3)if(X.gap(x+sin(b)*r,z+cos(b)*r)>.4)break;E.set(x+sin(b)*r,KERB+1.35,z+cos(b)*r);A.set(x,KERB+1.0,z);return ['jam',46,r]}if(!gaze)return null;if(gaze===2){const q=ribbon.state,a=atan2(H.x-P.x,H.z-P.z)+PI/2;E.set((P.x+H.x)/2+sin(a)*3.0,KERB+1.45,(P.z+H.z)/2+cos(a)*3.0);A.set(mix((P.x+H.x)/2,q.x,.35),mix(1.5,q.y,.5),mix((P.z+H.z)/2,q.z,.35));return ['fall',42,3]}
    if(line&&line.text===story.found()[1][1]||line&&line.text===story.found()[2][1]){const f=tree.fork,dx=P.x-f[0],dz=P.z-f[2],l=hypot(dx,dz)||1,near=line.text===story.found()[2][1]?1.9:3.1;E.set(f[0]+dx/l*near,near<2?3.35:2.0,f[2]+dz/l*near);A.set(f[0],f[1]+.02,f[2]);return ['strip'+near,near<2?34:44,near+.4]}return null}
  // ——— The second halves ———
  const say=(id,l)=>l.map(t=>[names[id],t,'']);
  function onward(id,quietly){
    c.t[id]=step(id)+1;const t=tales[id],k=step(id);dress();X.fresh();X.keep();if(k>=t.steps.length){hear().street('chime',0,{vel:.5});later(.6,()=>hear().street('chime2',0,{vel:.4}));later(.3,()=>ui.note(t.end,5600));return}
    if(!quietly)ui.note(t.steps[k-1].goal,4600)}
  function tell(id){
    const t=tales[id],S=t.steps[step(id)],pages=say(S.at,S.say),last=pages.length-1;if(S.lead&&S.clap&&!close_())return ui.note('Mr. Webb is still on his way.',3600);
    if(S.clap)return waltz(()=>X.talk(S.at,pages,()=>{onward(id);settle()}));
    if(S.answers)pages[last][3]=S.answers.map((text,i)=>({text,pages:[],pick(){c.n['cat']=i+1}}));
    if(S.read)pages.push(['You','Eleven names. A Daniels. A Danforth. No Danny of his.','']);
    if(S.write){const typed=[];const ask=k=>letter[k].map((text,i)=>({text,pages:()=>k<2?[['Dear Mother',text,'',ask(k+1)]]:[['Dear Mother',text+' Your Willem.','']],pick(){typed[k]=i;c.n.letter=typed.slice();for(let j=0;j<9+random()*5;j++)hear().street('key',hear().time+.05+j*.10+random()*.04,{vel:.45});later(1.3,()=>hear().street('return',0,{vel:.4}))}}));pages[last][3]=ask(0)}
    X.talk(S.at,pages,()=>onward(id))}
  function put(id){const S=tales[id].steps[step(id)];if(id==='letter'){hear().street('paper',0,{vel:.5});later(.35,()=>hear().street('door',0,{vel:.35,rate:1.7}))}
    if(id==='awake'){hear().street('press',0,{vel:.6});later(.8,()=>X.play('waller',{at:9}));later(3.4,()=>{if(X.idle()&&hypot(H.x-at.ruth[0],H.z-at.ruth[1])<24&&taleAt(c,'ruth')==='awake')tell('awake')})}
    if(id==='cat'){hear().street('shaker',0,{vel:.3});later(2.2,()=>hear().street('purr',0,{vel:.35}))}void S;onward(id)}
  // He walks with you, no faster than his knee allows.
  const webb={x:0,z:0,yaw:0,v:0,on:false},close_=()=>hypot(webb.x-at.loretta[0],webb.z-at.loretta[1])<7;
  function lead(dt){
    if(!(taleOpen(c,'dance')&&step('dance')===3)||dance)return;const p=X.person('clarence');if(!webb.on){webb.on=true;webb.x=at.clarence[0];webb.z=at.clarence[1];webb.yaw=at.clarence[2];p.puppet={x:webb.x,z:webb.z,yaw:webb.yaw,speed:0}}
    const d=hypot(H.x-webb.x,H.z-webb.z);let to=null;const tr=X.trail;if(d>2.3){let best=min(tr.length-1,5);for(let i=5;i<tr.length;i++){if(hypot(tr[i].x-webb.x,tr[i].z-webb.z)<1.4){best=max(4,i-2);break}best=i}to=tr[min(best,tr.length-1)]||H}
    const want=to?min(1.55,.5+(d-2.0)*.35):0;webb.v+=(want-webb.v)*(1-exp(-dt*3));if(to){const a=atan2(to.x-webb.x,to.z-webb.z);webb.yaw+=wrap(a-webb.yaw)*(1-exp(-dt*4));const q=X.push(webb.x+sin(webb.yaw)*webb.v*dt,webb.z+cos(webb.yaw)*webb.v*dt,.3);webb.x=q[0];webb.z=q[1]}else if(d<4)webb.yaw+=wrap(atan2(H.x-webb.x,H.z-webb.z)-webb.yaw)*(1-exp(-dt*2));
    if(d>38&&!X.seen(webb.x,webb.z)&&tr[30]&&!X.seen(tr[30].x,tr[30].z)){webb.x=tr[30].x;webb.z=tr[30].z}
    at.clarence[0]=webb.x;at.clarence[1]=webb.z;at.clarence[2]=webb.yaw;Object.assign(p.puppet,{x:webb.x,z:webb.z,yaw:webb.yaw,speed:webb.v>.06?webb.v:0})}
  // Clap on two and four, and they forget the time.
  let dance=null;
  function waltz(then){
    X.halt();dance={t:0,n:0,hits:0,warm:0,then,last:-1,beat:0};const [x,z,a]=at.loretta;dance.x=x+sin(a)*.42;dance.z=z+cos(a)*.42;dance.a=a;dance.y=X.height(dance.x,dance.z);for(const id of ['loretta','clarence']){const p=X.person(id);p.puppet??={x:p.x,z:p.z,yaw:p.yaw,speed:0};p.puppet.act=undefined}
    ui.cinema(true);later(1.2,()=>{if(!dance)return;const e=hear();for(const n of ['upright','bass','kit'])X.load(n);dance.tune=slowTune();e.start(dance.tune,{bpm:76,swing:.6});dance.go=X.clock();ui.cinema(false);ui.still(true);ui.prompt('Clap');ui.note('Clap on two, and on four.',3600)})}
  function clap(){const d=dance;if(!d?.go)return;const b=hear().now()??(X.clock()-d.go)*76/60,k=Math.round(b),off=abs(b-k),good=k%2===1&&off<.27&&k!==d.last;hear().street('clap',0,{vel:good?.8:.35});if(good){d.last=k;d.hits++;d.warm=min(1,d.warm+.16);X.air.confetti(d.x,3.4,d.z,3+floor(d.warm*7),1.8)}else d.warm=max(0,d.warm-.06)}
  function dancing(dt){
    const d=dance;if(!d)return;d.t+=dt;d.turn=(d.turn||0)+dt*(d.go?.22+.55*d.warm:0);const b=d.go?hear().now()??(X.clock()-d.go)*76/60:0,sway=.10*sin(b*PI/2),r=mix(.60,.36,smooth(d.t/3)),a=d.a+d.turn+.10*sin(b*PI/2);if(d.tune)d.tune.hot=d.warm;
    [['loretta',1],['clarence',-1]].forEach(([id,s])=>{const p=X.person(id),x=d.x-sin(a)*r*s+cos(a)*sway,z=d.z-cos(a)*r*s-sin(a)*sway,g=p.puppet,m=smooth(d.t/1.6);g.x=mix(g.x,x,d.go?1:min(1,dt*3*m));g.z=mix(g.z,z,d.go?1:min(1,dt*3*m));g.yaw=a+(s>0?0:PI);g.speed=0;g.by={still:true,quick:.34};g.look=0});
    if(d.go&&(d.hits>=14||X.clock()-d.go>42)&&!d.end){d.end=1;ui.prompt('');hear().stop(2.6);later(1.4,()=>{ui.still(false);const f=d.then;for(const id of ['loretta','clarence']){const p=X.person(id);p.puppet.by=null;X.move(id,p.puppet.x,p.puppet.z,p.puppet.yaw)}dance=null;webb.on=false;f()})}}
  // Two hands meet, the other two rest where they may.
  function hold(dt,clock,reach){const d=dance;if(!d||!d.go)return;const L=X.person('loretta'),C=X.person('clarence'),V=new T.Vector3(),F=new T.Vector3(),N=new T.Vector3(0,-.4,0),K=new T.Vector3();
    for(const [p,o,s] of [[L,C,1],[C,L,-1]]){p.rig.root.updateMatrixWorld(true);const yaw=p.puppet.yaw,r=[cos(yaw),-sin(yaw)],f=[sin(yaw),cos(yaw)],mx=(L.puppet.x+C.puppet.x)/2,mz=(L.puppet.z+C.puppet.z)/2,side=s>0?-1:1;
      V.set(mx+r[0]*side*.44,d.y+1.24+.02*sin(clock*2),mz+r[1]*side*.44);F.set(r[0]*side*.5+f[0]*.4,.5,r[1]*side*.5+f[1]*.4);K.set(r[0]*side,-.8,r[1]*side);reach(p.rig,side>0?1:0,V,{pole:K,fingers:F,palm:N.set(-f[0]*s,0,-f[1]*s)});p.rig.arms[side>0?1:0].palm.tick(clock,dt,'soft',{life:.3,seed:s});
      const other=-side,k=s>0?1.42:1.16;V.set(o.puppet.x-f[0]*.02+r[0]*other*.17,d.y+k,o.puppet.z-f[1]*.02+r[1]*other*.17);F.set(f[0]-r[0]*other*.4,.1,f[1]-r[1]*other*.4);K.set(r[0]*other,-1,r[1]*other);reach(p.rig,other>0?1:0,V,{pole:K,fingers:F,palm:N.set(-r[0]*other,-.3,-r[1]*other)});p.rig.arms[other>0?1:0].palm.tick(clock+2,dt,'soft',{life:.2,seed:s+3})}}
  function danceShot(E,A,tall){const d=dance;if(!d)return null;const a=d.a+.5+.10*sin(X.clock()*.23)+.012*d.t,r=tall?3.3:2.8;E.set(d.x+sin(a)*r,d.y+1.42,d.z+cos(a)*r);A.set(d.x,d.y+1.10,d.z);return ['waltz',tall?48:40,r]}
  // ——— Dawn ———
  const day={k:0,to:0},base=['uSky','uGlow','uHaze'].map(k=>X.stuff.u[k].value.clone()),light=[new T.Color(.235,.262,.325),new T.Color(.34,.275,.235),new T.Color(.235,.225,.235)];
  function morning(k){day.k=k;['uSky','uGlow','uHaze'].forEach((n,i)=>X.stuff.u[n].value.copy(base[i]).lerp(light[i],k));X.stuff.u.uDim.value=mix(1,.40,k);X.stuff.u.uFog.value=mix(.0052,.0072,k);snow.u.uLight.value=mix(1,1.5,k)}
  function dawn(now){day.to=1;for(const id of ['tomasz','ferrante'])X.move(id,...at[id]);if(now)morning(1);snow.now(.10);X.stuff.u.uSnow.value=1;for(const p of X.people())if(p.def.id!=='hero')p.hidden_=!['tomasz','ferrante'].includes(p.def.id);X.cart.group.visible=false;for(const o of [radio,milk,pane.m])o.visible=false;note(true);X.quiet()}
  // Snow lies thicker the longer it falls.
  function weather(dt){
    if(c.stage===4&&c.n.lost&&!snow.much)snow.much=c.n.found?.5:.34;if(c.stage===4&&c.n.lost){const w=c.n.found?.34:.16,u=X.stuff.u.uSnow;u.value+=(w-u.value)*(1-exp(-dt*.02))}
    if(c.dawn&&abs(day.to-day.k)>.002)morning(day.k+(day.to-day.k)*(1-exp(-dt*.45)))}
  if(c.stage>4)c.dawn=1;if(c.stage===4&&c.n.lost)X.stuff.u.uSnow.value=c.n.found?.30:.12;if(c.dawn)dawn(true);dress();settle();
  if(c.stage===4&&c.n.caught&&!c.n.found){ribbon.put(...tree.fork,.4);ribbon.state.hold=true;ribbon.state.droop=.10}
  const api={lean,get jam(){return jam},ribbon,snow,gust,card,tree,rest,beat,get up(){return eye_},get dancing(){return dance},get going(){return going},view,look,lower,tell,clap,hold,shot,danceShot,dawn,morning,dress,places,webb,
    target(){const b=beat();if(!b)return null;if(['card','toldTree','toldSea','lost','bench','found'].includes(b))return {id:'piet',at:[P.x,P.z]};if(b==='chase')return {id:'strip',at:[ribbon.state.x,ribbon.state.z],open:true};return {id:'w_'+b,at:windows[b].at,open:true}},
    // Where he is going with his cart meanwhile.
    goal(){const b=beat();if(!b)return undefined;if(b==='avenue')return {id:b,at:[-62.8,-158.4]};if(b==='tree')return {id:b,at:park.gate};if(b==='sea')return {id:b,at:[3.4,174.3]};if(b==='found')return {id:b,at:park.gate};return null},
    hint:()=>hints[beat()],
    things(){return [
      ...Object.entries(windows).map(([id,w])=>({at:w.at,r:1.9,first:true,label:'Hold up the card',when:()=>marks[id].visible,act:()=>raise(id)})),
      {at:()=>[X.cart.at.x,X.cart.at.z],r:2.1,first:true,label:'Push',when:()=>!!jam,act(){const a=X.cart.at;H.face=atan2(a.x-H.x,H.z-a.z);heave()}},
      {at:()=>[P.x,P.z],r:2.7,first:true,label:'Sit with him',when:()=>beat()==='bench'&&!!rest_?.done||beat()==='bench'&&!rest_,act:sit},
      ...taleOrder.flatMap(id=>tales[id].steps.map((S,k)=>S.place?{at:places[S.place],r:2.2,first:true,label:S.label,when:()=>taleOpen(c,id)&&step(id)===k,act:()=>put(id)}:null).filter(Boolean)),
      {at:square.easel,r:2.4,first:true,label:'Read the note',when:()=>!!c.dawn,act(){hear().street('paper',0,{vel:.5});c.n.note=1;ui.lines([['You',story.label,'']],()=>{X.keep();later(.5,()=>ui.ending())},'Fold it up')}}]},
    // What Mondrian can be asked and shown, beside the way.
    topics(){const l=[];if(taleOpen(c,'scraps')&&step('scraps')===1)l.push({text:'This one is by Hania. She’s seven.',pages:say('piet',tales.scraps.steps[1].say),pick(){onward('scraps')}});for(const [k,text] of [['lessons','Who taught you to dance?'],['three','Why only three colours?'],['fear','Are you afraid of midnight?']])if(!c.seen[k]&&c.stage>1){l.push({text,pages:say('piet',[asides[k]]),pick(){c.seen[k]=1}});break}return l},
    near_:id=>id==='abe'&&X.near('abe',at.abeAtGus),taleAt:who=>taleAt(c,who),errands(){return taleOrder.filter(id=>taleOpen(c,id)&&step(id)>0).map(id=>({id:'t_'+id,name:tales[id].title,text:tales[id].steps[step(id)-1].goal}))},
    offers:()=>taleOrder.filter(id=>taleOpen(c,id)&&step(id)===0).map(id=>tales[id].who[0]),
    purpose(id){const t=id.slice(2),S=tales[t]?.steps[step(t)];if(!S)return null;if(S.place)return [...places[S.place],1.6];if(S.at==='piet')return [P.x,P.z,2];return [at[S.at][0],at[S.at][1],1.5]},
    radioAt:()=>c.stage<5&&step('awake')>2?places.ward:null,
    // What begins by itself, when the two of you are close enough.
    notice(dt,quiet_){const b=beat(),q=hypot(P.x-H.x,P.z-H.z);if(!b)return;if(b==='lost'){if(quiet_&&q<9&&X.since()>9)windTakes();return}sat_();if(b==='chase')return chase(dt);if(!quiet_||q>4.6)return;
      if(b==='card'&&X.since()>8){X.frame('piet');ui.lines(story.card(),()=>{X.free();c.n.card=1;dress();X.fresh();X.keep();ui.note('A card with a hole in it. Look for the crosses of tape on the ground.',5200)},'Take the card')}
      else if(b==='toldTree'||b==='toldSea'){X.frame('piet');ui.lines(b==='toldTree'?story.tree():story.sea(),()=>{X.free();c.n[b]=1;X.fresh();X.keep();ui.note(X.hint(),4600)},'Walk on')}
      else if(b==='found'&&hypot(H.x-tree.x,H.z-tree.z)<17&&(sought+=dt)>.8)found()},
    tick(dt){ribbon.lit(hypot(ribbon.state.x-X.cam.position.x,ribbon.state.z-X.cam.position.z));ribbon.tick(dt);watch(dt);gust.tick(dt);snow.tick(dt,X.cam);pane.tick(X.clock());lead(dt);stuck(dt);dancing(dt);weather(dt);if(c.dawn)prints()}};
  return api;
}
