import * as T from 'three';
import {makeTown,makeKit} from './town.js';
import {makeFilm} from './film.js';
import {makeReel} from './reel.js';
import {makeHumans} from './human.js';
import {makeSkins} from './stuff.js';
import {makePaint,makeShade} from './paint.js';
import {makeTownsfolk} from '../townsfolk.js';
import {doors,things,spots,park,square,stair} from './places.js';
import {makeDolly} from './dolly.js';
import {makeRide} from './traffic.js';
import {onRoad,inside,blocks,edges,toSegment,nodes} from './plan.js';
import {PARK,SQUARE} from './lots.js';
import {KERB} from './houses.js';
import {makeBand} from './band.js';
import {finalTune,parts,pulse,doorTune} from './tunes.js';
import {makeClub,voiceOf,person,quiet,sounds,company} from './club.js';
import {makePicture,makePigeon,makePages,flutter,makeBits,makeLetter,makeAir} from './street.js';
import {makeBoard} from './board.js';
import {reach} from './reach.js';
import {makeCompanion,course,carrot,along} from './companion.js';
import {makeFollow} from './follow.js';
import {makeDances,pulse as makePulse,spans} from './dances.js';
import {makeBreath} from './breath.js';
import {makeTogether} from './together.js';
import {PAINT} from './tape.js';
import {story,asides,quests,order,signs as read,phone,names,crowd,count,cheer} from './script.js';
import {makeBeats,taleAt} from './beats.js';
import {makeStrollers} from './strollers.js';
import {makePavement} from './pavement.js';
import {assetURL} from '../assets.js';
import './speech.js';
import {route} from './route.js';
// The last night of 1943, from Seventh Avenue South to Sheridan Square. This
// is the conductor: it knows where you are, who is waiting, what has been
// played, and which colours the city has got back.
const {min,max,abs,sin,cos,exp,PI,atan2,hypot,floor,random,sqrt}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x)),wrap=a=>atan2(sin(a),cos(a));
export const clubs=['vanguard','smalls','bluenote'];
const titles={vanguard:'Village Vanguard · 1943',smalls:'Smalls · 1994',bluenote:'Blue Note · 1981'};
export const fresh=()=>({v:1,stage:0,q:{},n:{},seen:{},tape:null,trade:[],dance:[],helped:[],t:{}});
// What is playing behind which window tonight, and what the card says.
export const records={
  shout:['James P. Johnson','Carolina Shout','1921'],waller:['Fats Waller','Muscle Shoals Blues','1922'],chimes:['King Oliver’s Creole Jazz Band, with Louis Armstrong','Chimes Blues','1923'],snake:['King Oliver’s Creole Jazz Band, with Louis Armstrong','Snake Rag','1923'],jelly:['Jelly Roll Morton','Jelly Roll Blues','1924'],blythe:['Jimmy Blythe','Chicago Stomp','1924'],bix:['Bix Beiderbecke','Davenport Blues','1925'],bessie:['Bessie Smith','Dixie Flyer Blues','1925'],muskrat:['Louis Armstrong and his Hot Five','Muskrat Ramble','1926']};
const windows=[['chimes',-47,-233,17],['jelly',-66,-172,17],['blythe',-88,-94,14],['bix',-24,60,15],['bessie',-43,49,13],['snake',34,212,20],['muskrat',-106,-46,15]];
// How far it is to the nearest house. The park and the square are open.
const walls=blocks.filter(b=>b.id!==PARK&&b.id!==SQUARE);
export function gap(x,z){let d=1e9,solid=false;for(const b of walls){const inn=inside(b.pts,x,z);if(b.outer?!inn:inn)solid=true;for(const s of b.sides){const q=toSegment(x,z,s.a,s.b)[0];if(q<d)d=q}}return solid?-d:d}
export function makeCity({renderer,sound,s,save,ui,phone:pocket=false,lite=false,reduced=()=>false,progress=()=>{}}){
  const c=s.city??=fresh();for(const k of ['q','n','seen','t'])c[k]??={};c.helped??=[];
  const film=pocket||lite?makeReel(renderer):makeFilm(renderer),cam=new T.PerspectiveCamera(44,1,.05,580),dolly=makeDolly(cam,()=>reduced()),pause=()=>new Promise(r=>setTimeout(r,0));let ended=false;
  // ——— First the painting, flat. The rest is fetched meanwhile ———
  const front=new T.Scene(),board=makeBoard();front.add(board.group);const look=film.look;let town=null,kit=null,folk=null,human=null,art=null,time=0,clock=0,mode='flat',flat=0,club=null,rise=0,booked=null;
  const band=makeBand(sound);let ear=null;const hear=()=>{const live=band.connect()&&band.ctx?.state==='running';if(!ear||live&&ear!==band)ear=live?band:quiet();return ear};hear();
  const scape=sound.scape,level=v=>scape.level(v),seconds=(v,t)=>scape.seconds(v,t),speak=(id,text,vol=1,pan=0)=>{sound.speak(voiceOf(id),text,vol,pan);return seconds(voiceOf(id),text)||1.2+text.length*.062};
  // ——— Who is out tonight ———
  const at={
    ruth:[-26.6,-259.4,-2.2],dot:[-41.2,-221.0,1.9],gus:[-27.9,-193.0,-2.2],ferrante:[-74.6,-138.8,1.2],clarence:[-101.0,-76.7,.2],eddie:[-95.0,-26.2,-2.2],abe:[-108.62,-9.86,.10],willem:[-83.4,6.95,.377],loretta:[-59.2,55.9,-2.5],harriet:[-51.4,92.1,-1.6],tomasz:[-32.4,123.2,-2.0],sal:[0,0,0]};
  const acts={ruth:['rub','idle','gaze'],dot:['gaze','idle'],gus:['gaze','idle','inspect'],ferrante:['rub','offer','idle'],clarence:['sway','idle','heart'],eddie:['idle','rub'],abe:['call','idle'],willem:['idle'],loretta:['sway','heart','idle'],harriet:['idle','gaze'],tomasz:['idle','rub'],sal:['idle','sway','rub']};const foot=makePulse();
  let hero,piet,mate;const H={x:0,z:0,yaw:0,speed:0,face:0,steps:0},P={x:0,z:0,yaw:0,v:0,mode:'walk'},trail=[],eye={yaw:0,pitch:.02,arm:3,idle:0,fov:44,swing:0},input={x:0,y:0,run:false};
  const buckets=new Map(),key=(x,z)=>floor(x/6)*4096+floor(z/6);const near=[];
  const block=o=>{const r=(o.length===3?o[2]:hypot(o[2],o[5]))+.6;for(let x=floor((o[0]-r)/6);x<=floor((o[0]+r)/6);x++)for(let z=floor((o[1]-r)/6);z<=floor((o[1]+r)/6);z++){const k=x*4096+z;(buckets.get(k)||buckets.set(k,[]).get(k)).push(o)}};
  // Out of walls and things, by the shortest way.
  const V2=[0,0];
  function push(x,z,r){
    for(let n=0;n<3;n++){const d=gap(x,z);if(d<r){const e=.06,gx=gap(x+e,z)-gap(x-e,z),gz=gap(x,z+e)-gap(x,z-e),l=hypot(gx,gz)||1;x+=gx/l*(r-d);z+=gz/l*(r-d)}
      for(const o of buckets.get(key(x,z))||[]){const dx=x-o[0],dz=z-o[1];if(o.length===3){const q=hypot(dx,dz),k=o[2]+r;if(q<k){const m=(k-q)/max(q,.01);x+=dx*m;z+=dz*m}}
        else{const u=dx*o[3]+dz*o[4],w=-dx*o[4]+dz*o[3],a=o[5]+r-abs(u),b=o[2]+r-abs(w);if(a>0&&b>0){if(b<a){const m=b*(w<0?-1:1);x-=o[4]*m;z+=o[3]*m}else{const m=a*(u<0?-1:1);x+=o[3]*m;z+=o[4]*m}}}}}
    V2[0]=x;V2[1]=z;return V2;
  }
  const free=(x,z,r=.3)=>{if(gap(x,z)<r)return false;for(const o of buckets.get(key(x,z))||[]){const dx=x-o[0],dz=z-o[1];if(o.length===3?hypot(dx,dz)<o[2]+r:abs(dx*o[3]+dz*o[4])<o[5]+r&&abs(-dx*o[4]+dz*o[3])<o[2]+r)return false}return true};
  const height=(x,z)=>{if(well){const q=well,w=(x-q.x)*q.n[0]+(z-q.z)*q.n[1];if(w<.2)return KERB+stair(q,w)}if(things.stageAt&&hypot(x-square.stage[0],z-square.stage[1])<1.5)return KERB+.40;return onRoad(x,z)?0:KERB};
  let well=null,stage_=null;
  let heard=0,pair=null,paint,letter,duchess,pages,bits,air,breath=null,shade,ready=false,strip=null,beats=null,since_=0,walkers=null,paved=null;const passers=(pocket||lite?['leroy','mika']:['leroy','mika','pinky','ellis','marcus']);
  async function load(){
    kit=await makeKit({lite,phone:pocket});if(ended)return;progress(.25);await pause();town=await makeTown({lite,phone:pocket,kit,pause:async u=>{progress(.25+.4*u);await pause()}});if(ended)return;await pause();for(const o of town.obstacles)block(o);
    const t=things.taxi;at.sal=[t[0]+cos(t[2])*1.75-0*sin(t[2]),t[1]-sin(t[2])*1.75,t[2]+PI/2];if(gap(at.sal[0],at.sal[1])>gap(t[0]-cos(t[2])*1.75,t[1]+sin(t[2])*1.75)){at.sal=[t[0]-cos(t[2])*1.75,t[1]+sin(t[2])*1.75,t[2]-PI/2]}
    paint=makePaint(town.stuff,{lite});shade=makeShade();const skins=makeSkins(town.stuff,{lite});human=makeHumans(kit.index,skins,{phone:pocket,upload:pocket?t=>renderer.initTexture(t):null});
    const defs=order.map(id=>person(kit.index,id,{name:names[id],plan:acts[id].map((a,i)=>[at[id][0],at[id][1],a,7+3*i,at[id][0]+3*sin(at[id][2]),at[id][1]+3*cos(at[id][2])]),yaw:at[id][2]}));
    defs.push(person(kit.index,'hero',{name:'You',walk:'hero',plan:[[0,0,'idle',1e6]],yaw:0}),person(kit.index,'piet',{name:names.piet,walk:'piet',plan:[[0,0,'idle',1e6]],yaw:0}));
    passers.forEach((k,i)=>defs.push(person(kit.index,'w'+i,{body:k,name:'',plan:[[0,900+i*4,'idle',1e6]],yaw:0})));
    folk=makeTownsfolk(town.scene,{height,colliders:[]},new T.MeshBasicMaterial({vertexColors:true}),{only:defs,person:human,lazy:true,phrases:{},acts:makeDances({beat:()=>foot.beat,near:()=>heard}),shade,free:(x,z,r)=>true,route:()=>[],level,seconds,voice:(v,text,vol)=>{sound.speak(v,text,vol);return null}});
    hero=folk.place('hero');piet=folk.place('piet');for(const p of folk.people)p.shade.layers.mask=1;hero.puppet={x:0,z:0,yaw:0,speed:0};piet.puppet={x:0,z:0,yaw:0,speed:0};hero.rig.own.uOwn.value=1;const w=folk.place('willem');w.puppet={x:at.willem[0],z:at.willem[1],yaw:at.willem[2],speed:0,sit:1,ground:true,low:.40,reach:[.34,.42]};
    art=makePicture(town.stuff,paint);town.scene.add(art.group);{const [x,z,a]=square.easel;art.place(x,KERB,z,a);block([x,z,.66])}art.cover(c.stage<5);draw();pair=makeTogether({H,P,hero,piet});mate=makeCompanion({P,H,art,piet,push,free,gap,height,trail,eye,cam,playing:()=>ui.mode()==='play'&&mode==='street',goal(){if(c.stage<1||c.stage>4)return null;const g=beats?.goal();if(g!==undefined)return g;if(c.q.willem===1)return {id:'willem',at:at.willem};const t=target();return t.id==='square'?{...t,open:true}:t}});
    // ——— What has been lost ———
    const h=(x,z)=>height(x,z);letter=makeLetter(town.stuff,things.sign);town.scene.add(letter.off,letter.on);letter.set(done('dot')?1:0);
    duchess=makePigeon(town.stuff);town.scene.add(duchess.group);done('gus')||solved('gus')?duchess.put(things.crate[0],KERB+1.16,things.crate[1],things.crate[2]):duchess.put(park.general[0],KERB+3.30,park.general[1],.6);
    const spread=(l,k)=>l.map(([x,z])=>{const q=push(x,z,.35);return [q[0],q[1],h(q[0],q[1])+(k||0)]});pages=makePages(paint,spread([[-103.4,-4.2],[-95.2,-2.0],[-82.6,4.4],[-74.0,3.6],[-88.4,15.6]]));bits=makeBits(paint,spread([[-37.6,131.0],[-25.6,134.4],[-19.4,152.8]]));for(const o of [...pages,...bits])town.scene.add(o);
    pages.forEach((o,i)=>{if(c.n['page'+i]||done('abe'))o.visible=false});bits.forEach((o,i)=>{if(c.n['bit'+i]||done('tomasz'))o.visible=false});air=makeAir(paint);town.scene.add(air.mesh);breath=makeBreath(town.stuff,town.lamps,{most:pocket?40:72});town.scene.add(breath.mesh);
    {const g=new T.BoxGeometry(1.80,.046,.0025);strip=new T.Mesh(g,paint.make({rough:.4,lift:.10}));strip.material.vertexColors=true;const n=g.attributes.position.count,q=new Float32Array(n*3),k=new T.Color(PAINT.yellow);for(let i=0;i<n;i++)k.toArray(q,i*3);g.setAttribute('color',new T.BufferAttribute(q,3));strip.visible=false;strip.layers.mask=3;town.scene.add(strip)}
    // The horn that is stuck sits in the car nearest to Ruth's corner.
    {let d=99;for(const o of town.obstacles)if(o.length===6){const q=hypot(o[0]+31.5,o[1]+247);if(q<d){d=q;things.horn=[o[0],o[1],o[3],o[4]]}}}
    beats=makeBeats({c,ui,H,P,at,later,hear,stuff:town.stuff,scene:town.scene,paint,phone:pocket,herds:town.herds,height,block,gap,push,trail,cam,eye,art,hero,piet,mate,air,keep,play,talk,
      near:(id,q)=>hypot(at[id][0]-q[0],at[id][1]-q[1])<.3,move:shift,halt(){tour=gone=null;H.speed=0},cut(){cut=true;dolly.cut()},fresh(){places=null},mutter(t){queue.push(t)},clock:()=>clock,frame(id,turn=true){const f=H.face;frameOn(id,P.mode!=='set');if(!turn){H.face=f;eye.yaw=f}},free(){talkTo=null},
      seen:(x,z)=>mate.seen(x,z),busy(on){hushed_=on},aside:k=>aside(k),call(id,t){const l=speak(id,t,1);if(ui.captions())ui.say(names[id],t,l+.8);const q=folk.place(id);if(!q.puppet){q.puppet={x:q.x,z:q.z,yaw:q.yaw,speed:0,act:'point'};later(l+1.6,()=>{if(q.puppet?.act==='point')q.puppet=null})}},
      idle:()=>ui.mode()==='play'&&mode==='street',person:id=>folk.place(id),people:()=>folk.people,load:n=>band.load(n).catch(()=>{}),shade,quiet(){town.traffic.set(false)},steering:()=>hypot(input.x,input.y)>.1,since:()=>clock-since_,hint});
    paved=makePavement({c,H,ui,hear,free,gap,push,height,paint,stuff:town.stuff,scene:town.scene,herds:town.herds,air,art,to:P,phone:pocket,later,draw,target:()=>target(),door:id=>clubs.includes(id),seen:(x,z)=>mate.seen(x,z),idle:()=>ui.mode()==='play'&&mode==='street',load:n=>band.load(n).catch(()=>{}),steer(){}});
    walkers=makeStrollers({people:passers.map((_,i)=>folk.place('w'+i)),H,height,gap,push,seen:(x,z)=>mate.seen(x,z)});
    town.sort();progress(.9);await pause();await town.light(renderer,pause);if(ended)return;if(town.pocket)town.probe(renderer,-28,2.4,-214,true);await pause();
    for(const [k,on] of [['wakeY',c.stage>1],['wakeR',c.stage>2],['wakeB',c.stage>3],['wakeG',c.stage>4]])look[k].value.set(0,0,on?3000:-20,0);town.stuff.u.uParty.value=party();
    for(const n of ['street','air'])band.load(n).catch(()=>{});
    const begin=c.stage===0||c.x===undefined?[-7.6,-262.6,-.20]:[c.x,c.z,c.yaw||0];stand(...begin);if(town.pocket)await unpack();if(ended)return;ready=true;progress(1);
  }
  // On a phone everything that will be needed is made, sent to the card and
  // drawn once before anybody steps out of the picture. What is done behind a
  // painting is not noticed; what is done in the middle of a step is.
  async function unpack(){
    const c2=new T.PerspectiveCamera(cam.aspect<.9?56:44,cam.aspect,.05,580),y=height(H.x,H.z);c2.position.set(H.x-sin(eye.yaw)*3.3,y+1.6,H.z+cos(eye.yaw)*3.3);c2.lookAt(H.x+sin(eye.yaw)*4,y+1.4,H.z-cos(eye.yaw)*4);c2.updateMatrixWorld();
    const first=[hero,piet,...folk.people.filter(p=>p!==hero&&p!==piet&&hypot(p.x-H.x,p.z-H.z)<60).sort((a,b)=>hypot(a.x-H.x,a.z-H.z)-hypot(b.x-H.x,b.z-H.z)).slice(0,4)];for(const p of first)p.rig.fetch();
    await town.settle(c2,NEAR_,pause);const t0=performance.now();while(!ended&&performance.now()-t0<12000&&!first.slice(0,2).every(p=>p.rig.ready&&p.rig.own.uMap.value.image?.width>2))await new Promise(r=>setTimeout(r,40));if(ended)return;
    progress(.95);await renderer.compileAsync(town.scene,c2).catch(()=>{});await pause();if(ended)return;film.warm?.(town.scene,c2,town.stuff,town.under);await pause();
  }
  const NEAR_=38;
  const party=()=>[0,.0,.25,.5,.75,1][min(5,c.stage)];
  function stand(x,z,yaw){const q=push(x,z,.34);H.x=q[0];H.z=q[1];H.yaw=H.face=yaw;eye.yaw=yaw;H.speed=0;trail.length=0;const f=hero.puppet;Object.assign(f,{x:H.x,z:H.z,yaw:PI-yaw,speed:0});hero.x=H.x;hero.z=H.z;hero.yaw=PI-yaw;
    // He is always somewhere near.
    trail.push({x:H.x,z:H.z});plant(hero);
    if(c.stage===0){mate.put(-11.1,-270.4,.35,'aside');P.to=[P.x,P.z];P.turn=.35}
    else if(c.stage>4){P.down=true;mate.put(...mate.local(1.45,.62),square.easel[2],'set')}
    else for(const [u,f] of [[1.1,.4],[-1.1,.4],[1.0,1.1],[-1.0,1.1],[0,1.7],[0,-1.4]]){const x=H.x+sin(yaw)*f+cos(yaw)*u,z=H.z-cos(yaw)*f+sin(yaw)*u;if(free(x,z,.32)||f<0){mate.put(x,z,PI-yaw);break}}}
  // Both feet under whoever has just been moved.
  // Somebody has gone to stand somewhere else.
  function shift(id,x,z,yaw){at[id][0]=x;at[id][1]=z;at[id][2]=yaw;const p=folk.place(id);p.puppet={...(p.puppet||{}),x,z,yaw,speed:0,act:undefined};p.x=x;p.z=z;p.yaw=yaw;plant(p);places=null}
  let hushed_=false;
  const plant=p=>p.feet.forEach((f,i)=>{const s=(i*2-1)*.1*p.def.build.h;f.x=p.x+cos(p.yaw)*s;f.z=p.z-sin(p.yaw)*s;f.a=p.yaw;f.go=-1});
  const draw=()=>art.draw({tape:c.tape,trade:c.trade,dance:c.dance},min(3,max(0,c.stage-1)),c.stage>4);
  const done=id=>c.q[id]===3,solved=id=>c.q[id]===2,asked=id=>c.q[id]>0;
  function keep(){c.x=H.x;c.z=H.z;c.yaw=eye.yaw;save()}
  // ——— What can be said and done, and where ———
  const say=(...l)=>l.map(q=>[names[q[0]],q[1],'']);
  function helped(id,quietly){c.q[id]=3;if(!c.helped.includes(id))c.helped.push(id);if(!quietly){hear().street('chime',0,{vel:.5});ui.note(quests[id].gives+' for tonight.',4200);const p=parts[id];if(p&&p[0]!=='hum')later(.5,()=>{for(let i=0;i<3;i++)hear().street(p[0],hear().time+.02+i*60/pulse,{vel:p[2]*1.2})})}if(c.helped.length===3)aside('help');keep()}
  const due=[],later=(t,f)=>due.push([clock+t,f]);
  let talking=null;
  function talk(id,pages,then,end='Continue'){tour=gone=null;talking=id;shot=null;folk.talk(id,H.x,H.z);{const p=folk.place(id);if(p.habit?.name==='hail')p.habit=null}turnTo(at[id][0],at[id][1]);eye.yaw=H.face;ui.lines(pages,()=>{folk.release();then?.()},end)}
  const turnTo=(x,z)=>{H.face=atan2(x-H.x,H.z-z)};
  // The first time they ask, then they wait, then they thank you.
  function meet(id){
    const q=quests[id],st=c.q[id]||0,then=t=>()=>{t?.();keep()};
    const more=taleAt(c,id);if(more)return beats.tell(more);
    if(id==='sal'&&st===3&&c.stage===4&&c.n.found)return talk('sal',say(['sal',q.ride]),ride,'Get in');
    if(id==='loretta'&&c.q.clarence===1&&!c.n.needles)return talk('loretta',say(['loretta',q.needle]),then(()=>{c.n.needles=1;ui.note('A tin of needles, for Mr. Webb.')}));
    if(st===2)return talk(id,say([id,q.done]),()=>helped(id));
    if(st===3)return talk(id,say([id,q.done]),keep);
    if(id==='clarence'&&st===1&&c.n.needles)return talk('clarence',say(['clarence','…']).slice(0,0).concat(say(['clarence',q.wait])),then(()=>{crank()}));
    if(id==='harriet'&&!st||id==='eddie'&&!st){const pages=say([id,q.ask]);pages[0][3]=q.answers.map((text,i)=>({text,pages:id==='harriet'?say([id,q.done]):[],pick(){c.n[id]=i+1}}));return talk(id,pages,()=>{if(id==='harriet'){helped('harriet');for(let i=0;i<14;i++)hear().street('key',hear().time+.1+i*.11+random()*.04,{vel:.5});later(1.8,()=>hear().street('return',0,{vel:.6}))}else{c.q.eddie=1;dialling()}})}
    if(id==='willem'&&st===1){if(hypot(P.x-at.willem[0],P.z-at.willem[1])<13)return talk('willem',[...q.meet(),...say(['willem',q.done])],()=>helped('willem'));return talk('willem',say(['willem',q.wait]))}
    if(!st)return talk(id,say([id,q.ask]),then(()=>{c.q[id]=1;if(id==='ferrante'&&!c.n.rolls)c.n.rolls=1;if(id==='willem'&&hypot(P.x-at.willem[0],P.z-at.willem[1])<13)return meet('willem');ui.note(q.goal,4600)}));
    return talk(id,say([id,q.wait]));
  }
  function crank(){hear().street('crank',0,{vel:.8});c.q.clarence=2;later(1.9,()=>{play('shout');later(3.2,()=>thanks('clarence','Mr. Webb has the record going. He is waiting to tell you something.'))})}
  // Whoever has walked on is not called back in the middle of a step.
  function thanks(id,note){if(hypot(H.x-at[id][0],H.z-at[id][1])<8&&ui.mode()==='play'&&mode==='street')talk(id,say([id,quests[id].done]),()=>helped(id));else{keep();if(ui.mode()==='play')ui.note(note,4200)}}
  function dialling(){hear().street('coin',0,{vel:.6});later(.7,()=>hear().street('dial',0,{vel:.7}));later(2.6,()=>hear().street('ring',0,{vel:.35}));later(5.2,()=>{c.q.eddie=2;thanks('eddie','Eddie has hung up. He looks as if he could fly.')})}
  // Holding, turning, knocking.
  let hold=null,dial=null,rung=null;
  // Dot goes up the ladder, does what she does all day, and comes down again.
  function climb(dt){
    const r=rung,d=folk.place('dot'),[x,z,a]=things.ladder,foot=[x+sin(a)*.44,z+cos(a)*.44],home=at.dot;r.t+=dt;r.from??=[d.x,d.z];d.puppet??={x:d.x,z:d.z,yaw:d.yaw,speed:0};const q=d.puppet,go=(p,b,then)=>{const l=hypot(b[0]-p[0],b[1]-p[1]),u=min(1,r.t*1.3/max(.01,l));q.x=mix(p[0],b[0],u);q.z=mix(p[1],b[1],u);q.speed=u<1?1.3:0;q.act=undefined;if(u<1)q.yaw=atan2(b[0]-p[0],b[1]-p[1]);else{r.phase=then;r.t=0}};
    if(r.phase==='go')go(r.from,foot,'up');else if(r.phase==='back')go(foot,home,'end');else if(r.phase==='end'){d.puppet=null;rung=null;r.done();return}else{q.x=foot[0];q.z=foot[1];q.yaw=a+PI;q.speed=0;q.act='hang';if(r.phase==='up')r.y=1.10*smooth(r.t/1.4);if(r.phase==='look'&&r.t>1.1){r.phase='down';r.t=0}if(r.phase==='down'){r.y=1.10*(1-smooth(r.t/1.1));if(r.t>1.15){r.y=0;r.phase='back';r.t=0}}}
  }const stations=[['static',.0],['static',.22],['talk',.41],['static',.6],['waller',.78],['static',1]];
  function radio(){dial={v:.12,at:0};ui.dial(.12,v=>{dial.v=v});play('waller',{at:9});}
  function knock(i){const r=things.rails[i];turnTo(...r);hear().street('anvil',0,{vel:.45,rate:[1.35,1.9,.62][i]});ui.note(read.railings[i],2400);if(i===2){later(1.2,()=>{c.q.loretta=2;talk('loretta',say(['loretta',quests.loretta.done]),()=>helped('loretta'))})}}
  const roll=id=>({at:at[id],r:2.2,first:true,label:'Give '+names[id].replace('Mr. ','')+' a hot roll',when:()=>c.q.ferrante===1&&!c.n['roll-'+id],act(){c.n['roll-'+id]=1;hear().street('shaker',0,{vel:.4});const left=quests.ferrante.thanks.filter(q=>!c.n['roll-'+q]).length;if(!left){c.q.ferrante=2;ui.note('Three warm people. Mr. Ferrante will know.')}else ui.note(left===1?'One roll left. Still warm.':'Two rolls left. Still hot.');keep()}});
  const act=(o)=>o;const things_=()=>[
    ...order.filter(id=>id!=='abe'||true).map(id=>({id,at:id==='abe'&&!at.abe.moved?()=>beats.near_('abe')?at.abe:[at.abe[0]+.05,at.abe[1]+1.35]:at[id],r:id==='abe'?1.5:1.95,label:'Talk with '+names[id],mark:!done(id)||!!taleAt(c,id),when:()=>!folk.place(id)?.hidden_,act:()=>meet(id)})),
    roll('gus'),roll('abe'),roll('willem'),
    {at:things.horn,r:3.1,first:true,label:'Free the horn',when:()=>c.q.ruth===1,act(){hear().street('press',0,{vel:.8});c.q.ruth=2;c.n.horn=1;ui.note(read.stuck,3200);later(1.6,()=>{if(hypot(H.x-at.ruth[0],H.z-at.ruth[1])<22)talk('ruth',say(['ruth',quests.ruth.done]),()=>helped('ruth'))});keep()}},
    {at:[things.ladder[0],things.ladder[1]],r:1.9,first:true,label:'Hold the wire',when:()=>c.q.dot===1,act(){turnTo(things.ladder[0],things.ladder[1]);rung={t:0,y:0,phase:'go',from:null,done(){talk('dot',say(['dot',quests.dot.done]),()=>helped('dot'))}};hold={t:0,need:5.2,quiet:2.7,at:things.sign.at,done(){letter.set(1);hear().street('neon',0,{vel:.8});c.q.dot=2;rung.phase='look';rung.t=0}};ui.note('Hold on.',2600)}},
    {at:park.general,r:3.4,first:true,label:'Call the Duchess',when:()=>c.q.gus===1,act(){turnTo(...park.general);hear().street('coo',0,{vel:.7});duchess.go(H.x+.25*sin(H.face)+.2,height(H.x,H.z)+1.52,H.z,()=>{ui.note(read.duchess,3400);later(2.6,()=>{hear().street('wings',0,{vel:.8});duchess.go(things.crate[0],KERB+1.16,things.crate[1],null,26);c.q.gus=2;later(1.5,()=>{helped('gus')});})},.6);hear().street('wings',0,{vel:.6})}},
    ...things.rails.map((r,i)=>({at:r,r:1.7,first:true,label:'Knock on the railing',when:()=>c.q.loretta===1,act:()=>knock(i)})),
    ...pages.map((o,i)=>({at:[o.position.x,o.position.z],r:1.6,first:true,label:'Pick up the front page',when:()=>c.q.abe===1&&!c.n['page'+i],act(){c.n['page'+i]=1;o.userData.taken=.01;hear().street('paper',0,{vel:.7});const n=pages.filter((_,k)=>c.n['page'+k]).length;ui.note(read.page[n-1],1900);if(n===5){c.q.abe=2;ui.note('Five. Back to Abe.')}keep()}})),
    ...bits.map((o,i)=>({at:[o.position.x,o.position.z],r:1.6,first:true,label:'Pick up the tape',when:()=>c.q.tomasz===1&&!c.n['bit'+i],act(){c.n['bit'+i]=1;o.visible=false;hear().street('press',0,{vel:.6,rate:1.3});ui.note(read.strip[i],1900);const n=bits.filter((_,k)=>c.n['bit'+k]).length;if(n===3){c.q.tomasz=2;later(2,()=>ui.note('All three. Back to Tomasz.'))}keep()}})),
    {at:things.taxi,r:3.8,first:true,label:'Turn the dial',when:()=>c.q.sal===1,act:radio},
    {at:[things.gramophone[0],things.gramophone[1]],r:1.5,label:'Wind the gramophone',when:()=>done('clarence')&&!band.machines.has('shout'),act(){hear().street('crank',0,{vel:.7});later(1.6,()=>play('shout'))}},
    {at:spots.phone,r:1.5,label:'Answer the telephone',when:()=>done('eddie')&&!c.seen.phone&&c.n.rings,act(){c.seen.phone=1;hear().street('coin',0,{vel:.4});later(.6,()=>sound.speak(ui.vincent,phone,1));ui.say('Vincent',phone,4);keep()}},
    {at:[doors.cafe.x,doors.cafe.z],r:1.5,label:'Try the door',act:()=>{hear().street('door',0,{vel:.4});ui.note(c.stage>4?'Now it is open. Now it is full.':read.cafe,4600)}},
    {at:spots.subway,r:2.1,label:'Listen down the stairs',act(){hear().street('train',0,{vel:.7});ui.note(read.subway,3600)}},
    {at:park.general,r:2.6,label:'Look at the general',when:()=>c.q.gus!==1,act:()=>ui.note(read.general,3600)},
    ...clubs.map((id,i)=>({at:[doors[id].x,doors[id].z],r:2.3,club:id,label:c.stage>i+1?'Go down again':'Go down the stairs',when:()=>c.stage>i||c.stage===i+1,act:()=>down(id)})),
    ...beats.things(),
    {at:()=>[P.x,P.z],when:()=>c.stage<5&&(!c.stage||clock-(H.moved||0)>1.1&&P.v<.1),r:c.stage===0?3.2:1.9,id:'piet',label:'Talk with Mondrian',act:chat},
    {at:()=>square.easel,r:3.4,label:'Finish it',mark:true,when:()=>c.stage===4&&!!c.n.found&&hypot(P.x-square.easel[0],P.z-square.easel[1])<16,act:()=>midnight()}
  ];
  let places=null,hot=null;
  function nearest(){places??=things_();let best=null,d=9;for(const p of places){const a=typeof p.at==='function'?p.at():p.at;if(!a||p.when&&!p.when())continue;const q=hypot(a[0]-H.x,a[1]-H.z)-(p.mark===undefined&&p.id?-.3:0);const w=q-(p.first||p.label==='Finish it'?3:0);if(q<p.r&&w<d){d=w;best=p}}return best}
  // ——— Mondrian between the songs ———
  const way=()=>beats.beat()==='avenue'?story.card()[0][1]:beats.beat()==='tree'?asides.trees:c.stage<=1?story.again()[0][1]:c.stage===2?story.way1:c.stage===3?story.way2:c.stage===4?story.way3:asides.night;
  function chat(){
    if(c.stage===0)return first();const pages=say(['piet',way()]);const list=beats.topics();if(ui.canAsk())list.push({text:'Ask him something',pages:[],pick(){booked=()=>{frameOn('piet');ui.ask(()=>{talkTo=null})}}});
    const extra=['enormous','night','fourth'].find(k=>!c.seen[k]);if(extra)list.push({text:extra==='enormous'?'What was your first night here like?':extra==='night'?'Do you like the night?':'What is wrong with this corner?',pages:()=>say(['piet',asides[extra]]),pick(){c.seen[extra]=1}});
    list.push({text:'Let’s go on.',leave:true,pages:[]});if(list.length>1)pages[0][3]=list;frameOn('piet');ui.lines(pages,()=>{talkTo=null;const b=booked;booked=null;b?.()},'Go on')}
  function first(){frameOn('piet');ui.lines(story.meet(),()=>{talkTo=null;c.stage=1;places=null;keep();ui.note(ui.touch?'The Vanguard is up the avenue, under the red canopy.':'M · Map. The Vanguard is up the avenue, under the red canopy.',5600)},'Take the tape')}
  let talkTo=null;const frameOn=(id,step=true)=>{talkTo=id;if(step)mate.aside();const to=P.mode==='aside'?P.to:[P.x,P.z];turnTo(...to);eye.yaw=H.face};
  let line=null;
  // Every line on the screen comes past here, so that somebody says it.
  function spoken(name,text){
    if(!text){line=null;return}const id=Object.keys(names).find(k=>names[k]===name);if(!id&&name!=='You'){line={who:null,text,seconds:2.2,age:0,mine:true};return}if(club){const w=id==='piet'||club.who[id]?id:null;line={who:w,text,seconds:seconds(voiceOf(id),text)||2,age:0};if(name==='You'){line={...line,who:'hero',seconds:.4+text.length/16,mine:true,you:true};club.speaker='hero'}else{club.speaker=w||club.speaker;speak(id,text)}return}
    if(name==='You'){line={who:null,text,seconds:.4+text.length/16,age:0,mine:true,you:true};return}line={who:id,text,seconds:seconds(voiceOf(id),text)||1.4,age:0,mine:false,site:id};if(id==='piet'){speak('piet',text);if(folk.talking)talkTo='piet'}else{talkTo=null;folk.line(text)}
  }
  // Said in passing, over the shoulder.
  let passing=null;const queue=[];const where=new Map(),aside=(k,text=asides[k],at=null)=>{if(c.seen[k])return;c.seen[k]=1;if(at)where.set(text,at);queue.push(text)};
  function murmurs(dt){
    if(passing&&(passing.t-=dt)<0){passing=null;ui.say('')}
    if(!passing&&queue.length&&ui.mode()==='play'&&hypot(P.x-H.x,P.z-H.z)<11){const text=queue.shift(),l=speak('piet',text,1);passing={text,t:l+.5,seconds:l,age:0};if(where.has(text))pair?.point(...where.get(text),max(2.6,min(4.6,l)));if(ui.captions())ui.say(names.piet,text)}if(passing)passing.age+=dt;
  }
  // ——— Down the stairs ———
  let dark=0,darker=0,step=null,pace_=5.5;const blind=(to,then,speed=5.5)=>{darker=to;step=then;pace_=speed};
  // A little play on the threshold: who walks where, and what the doors do.
  // Everything is a place in the doorway: across, and metres out from the wall.
  const sill=(q,u,w)=>[q.x+q.n[0]*w+q.n[1]*u,q.z+q.n[1]*w-q.n[0]*u];
  function perform(dt){
    const s=stage_;if(!s)return;s.t+=dt;const q=s.well;town.swing(s.id,smooth((s.t-s.open)/.75)*(1-smooth((s.t-s.shut)/.8)));
    for(const a of s.actors){const t=s.t-a.at,p=a.p,g=p.puppet;if(t<0)continue;a.d=(a.d??0)+dt*a.v*smooth(min(t*2.6,1))*(a.len-(a.d??0)<.5?max(.12,(a.len-(a.d??0))/.5):1);let d=min(a.len,a.d),i=1;while(i<a.path.length-1&&d>a.seg[i]){d-=a.seg[i];i++}const A=a.path[i-1],B=a.path[i],u=sat(d/max(.01,a.seg[i])),x=mix(A[0],B[0],u),z=mix(A[1],B[1],u),on=a.d<a.len-.03;if(on){a.yaw=atan2(B[0]-A[0],B[1]-A[1])}g.x=x;g.z=z;if(a.yaw!==undefined)g.yaw=p.yaw+wrap(a.yaw-p.yaw);g.speed=on?a.v*smooth(min(t*2.6,1)):0;if(a.me){H.x=x;H.z=z;H.face=PI-g.yaw;H.speed=g.speed}if(!on&&a.face!==undefined)g.yaw=a.face}
    if(s.t>s.len){const f=s.then;stage_=null;f?.()}
  }
  const actor=(p,pts,{at=0,v=1.25,me=false,face}={})=>{const seg=pts.map((b,i)=>i?hypot(b[0]-pts[i-1][0],b[1]-pts[i-1][1]):0);return {p,path:pts,seg,len:seg.reduce((a,b)=>a+b,0),at,v,me,face}};
  function down(id){
    if(mode!=='street')return;mode='stairs';ui.cinema(true);ui.prompt('');queue.length=0;passing=null;ui.say('');gone=tour=null;hear().street('door',hear().time+.35,{vel:.8});for(let i=0;i<9;i++)hear().street('step',hear().time+1.55+i*.27,{vel:.30-.02*i});for(const q of [...band.machines.values()])q.stop(1.6);
    ui.heading(titles[id]);for(const n of sounds[id])band.load(n).catch(()=>{});
    well=town.wells.find(q=>q.id===id);const q=well,u0=max(-q.W*.5+.45,min(q.W*.5-.45,(H.x-q.x)*q.n[1]-(H.z-q.z)*q.n[0]));
    stage_={id,well:q,t:0,open:.30,shut:99,len:3.9,actors:[actor(hero,[[H.x,H.z],sill(q,u0*.5,.75),sill(q,0,-.5),sill(q,0,q.end+.4)],{at:.10,v:1.85,me:true})],then(){}};
    shot_={kind:'down',q};later(2.55,()=>blind(1,()=>inside_(id),3.4));
  }
  async function inside_(id){
      const guests=c.helped.filter(q=>q!=='sal').slice(-4);if(pocket)for(const p of folk.people)p.rig.dispose();club=makeClub(id,kit,{band,made:c,guests:clubs.indexOf(id)+1<c.stage?[]:guests,level,seconds,say:(w,t)=>{const l=speak(w,t);ui.say(names[w],t,l+.6);club.line_={who:w,text:t,seconds:l,age:0}},note:ui.note,save:keep,reduced,touch:ui.touch,feet:(k,corner)=>{if(k==='dance'){hear().street('step',0,{vel:corner?.5:.32})}}});
      club.room.lamps.sort();await club.room.kindle(renderer);if(film.own)await renderer.compileAsync(club.scene,cam).catch(()=>{});const t0=performance.now();while(!ended&&performance.now()-t0<9000&&!club.folk.people.every(p=>p.rig.ready&&p.rig.own.uMap.value.image?.width>2))await new Promise(r=>setTimeout(r,60));await Promise.race([Promise.all(sounds[id].map(n=>band.load(n))).catch(()=>{}),new Promise(r=>setTimeout(r,5000))]);if(ended)return;
      film.warm?.(club.scene,cam,club.stuff);stage_=null;shot_=null;well=null;town.swing(id,0);mode='club';ui.club(id);if(porch){const q=hear();band.door(1,20000,.3);later(.9,()=>q.stop(1.8));porch=null}club.arrive();club.tick(.016,cam);club.probe(renderer);band.space(id==='bluenote'?1.15:id==='smalls'?.55:.7,id==='bluenote'?.2:.14);band.breathe(0);blind(0,null,2.2);
      // First the room, from the last step. Then whoever is waiting in it.
      const k=clubs.indexOf(id),again=c.stage>k+1;later(again?1.6:2.5,()=>{ui.cinema(false);club.greeted_=true;if(again){club.begin();ui.leave(true);return}
      club.greeted_=true;ui.lines([story.down1,story.down2,story.down3][k](),()=>{line=null;club.begin();ui.lines_=0},['Lay the first line','Count me in','Dance'][k])});
  }
  function finished(){
    hero.rig.fetch();piet.rig.fetch();const k=clubs.indexOf(club.id),again=c.stage>k+1;ui.club(null);ui.leave(false);if(again)return up();
    club.view='talk';ui.lines([story.up1,story.up2,story.up3][k](),()=>{line=null;c.stage=k+2;keep();up(k)},'Up the stairs');
  }
  function up(k){
    mode='stairs';ui.cinema(true);const id=club.id;for(let i=0;i<8;i++)hear().street('step',hear().time+.1+i*.25,{vel:.14+.02*i});
    blind(1,async()=>{club.dispose();club=null;const d=doors[id],q=town.wells.find(w=>w.id===id);stand(d.x+sin(d.yaw)*1.3,d.z+cos(d.yaw)*1.3,PI-d.yaw);if(k!==undefined||c.stage<5){const l=course(d.x,d.z,{at:[d.x,d.z]}),e=l[l.length-1],a=atan2(e[0]-d.x,e[1]-d.z),g=target();c.stage<5&&mate.put(e[0]-cos(a)*.6,e[1]+sin(a)*.6,g&&g.at?a+wrap(atan2(g.at[0]-e[0],g.at[1]-e[1])-a)*.55:a)}draw();hero.rig.fetch();piet.rig.fetch();const t0=performance.now();while(!ended&&performance.now()-t0<5000&&!(hero.rig.ready&&piet.rig.ready))await new Promise(r=>setTimeout(r,60));
      // Up out of the ground, into the cold.
      well=q;const from=sill(q,-.05,-2.6),to=sill(q,0,2.0);H.x=from[0];H.z=from[1];H.y=undefined;H.face=PI-d.yaw;Object.assign(hero.puppet,{x:H.x,z:H.z,yaw:d.yaw,speed:0});hero.x=H.x;hero.z=H.z;hero.yaw=d.yaw;plant(hero);eye.yaw=PI-d.yaw;eye.pitch=.02;dolly.cut();shot_={kind:'up',q};town.swing(id,0);hear().street('door',hear().time+.5,{vel:.6});places=null;ui.prompt('');
      stage_={id,well:q,t:0,open:.45,shut:3.5,len:4.3,actors:[actor(hero,[from,sill(q,-.03,-.4),to],{at:.1,v:1.5,me:true})],then(){well=null;shot_=null;mode='street';ui.cinema(false);H.speed=0}};blind(0,null,3);
      if(k!==undefined)mate.stay(16);since_=clock+4;if(k!==undefined)later(3.9,()=>{wave(['wakeY','wakeR','wakeB'][k],d.x,d.z);crane={t:0,s:5.2,a:wide(d),x:d.x+sin(d.yaw)*7.5,z:d.z+cos(d.yaw)*7.5};hear().street('chime2',0,{vel:.6});later(2.6,()=>{queue.push([story.yellow,story.red,story.blue][k]);if(k===1)queue.push(story.way2)})})},3.6);
  }
  // The music comes up the stairs to meet you, and grows clearer on every step.
  let porch=null;const warmed=new Set(),tempo={vanguard:138,smalls:132,bluenote:126};
  function threshold_(dt){
    if(!ready||c.stage>4||c.dawn)return;let id=null,d=99;clubs.forEach((k,i)=>{if(c.stage>i){const q=hypot(doors[k].x-H.x,doors[k].z-H.z);if(q<d){d=q;id=k}}});
    if(d<46&&!warmed.has(id)){warmed.add(id);for(const n of sounds[id])band.load(n).catch(()=>{});for(const k of company(id)){const f=kit.index[k]?.file||k;for(const e of ['.json',pocket?'-s.webp':'.webp','-n.webp'])fetch(assetURL('folk/'+f+e)).catch(()=>{})}}
    if(beats?.dancing||dial){porch=null;return}
    if(!porch&&d<17&&mode==='street'&&!(paved?.playing&&d>13)&&ear===band&&band.ready(...sounds[id])){paved?.end(true);porch={id};band.door(0,300,.01);band.start(doorTune(id),{bpm:tempo[id]})}
    heard+=((porch&&mode==='street'?sat(1.15-d/15):0)-heard)*.06;if(!porch)return;if(porch.id!==id||d>20){band.stop(1.2);porch=null;later(1.3,()=>{if(!porch)band.door()});return}
    const k=mode==='stairs'&&stage_?sat(stage_.t/2.7):0,near=sat(1-d/17)**1.4;band.door(mix(.05+.30*near,.85,k),mix(260+520*near,7000,k*k),.12)}
  // The way in which one sees furthest from here.
  const wide=d=>{let best=0,q=-1;for(let i=0;i<24;i++){const a=i/24*2*PI;let r=2;for(;r<120;r+=3)if(gap(d.x+sin(d.yaw)*3+sin(a)*r,d.z+cos(d.yaw)*3+cos(a)*r)<1.5)break;if(r>q){q=r;best=a}}return best};
  let shot_=null,crane=null;
  // A colour goes out into the city from where the music was.
  const waves=[];function wave(k,x,z){look[k].value.set(x,z,0,1);waves.push({k,t:0})}
  function ripple(dt){for(let i=waves.length-1;i>=0;i--){const w=waves[i],v=look[w.k].value;w.t+=dt;v.z=6*w.t+2.4*w.t**2.35;v.w=exp(-w.t*.22);if(v.z>1400){v.z=3000;v.w=0;waves.splice(i,1)}}const u=town.stuff.u.uParty;u.value+=(party()-u.value)*(1-exp(-dt*.5))}
  // ——— Machines that play ———
  const present=r=>ui.mode()==='play'&&mode==='street'?ui.card(r[0],r[1],r[2]):later(1.5,()=>present(r));
  function play(name,o={}){const q=band.record(name,{horn:name==='shout',vol:0,...o});if(q&&records[name]&&!c.seen['rec-'+name]){c.seen['rec-'+name]=1;later(1.2,()=>present(records[name]))}return q}
  function sources(){
    const place=(name,x,z,reach_,vol)=>{const q=band.machines.get(name);if(!q)return;if(hushed)vol*=.42;const d=hypot(x-H.x,z-H.z),a=atan2(x-H.x,H.z-z)-eye.yaw;q.place(vol*sat(1-d/reach_)**1.5,.7*sin(a),mix(900,4200,sat(1-d/reach_)))};
    if(clock>sources.next){sources.next=clock+.5;let near_=null,d=99;if(!dial&&c.stage>0&&!c.dawn&&!paved?.playing)for(const w of windows){const q=hypot(w[1]-H.x,w[2]-H.z);if(q<w[3]&&q<d){d=q;near_=w}}for(const w of windows)if(band.machines.has(w[0])&&w!==near_&&hypot(w[1]-H.x,w[2]-H.z)>w[3]+4)band.machines.get(w[0]).stop(1.5);if(near_&&!band.machines.has(near_[0])&&band.connect())play(near_[0],{at:(clock*1)%60})}
    for(const w of windows)place(w[0],w[1],w[2],w[3],.34);place('shout',things.gramophone[0],things.gramophone[1],26,.62);const t=things.taxi;const q=band.machines.get('waller');if(q){if(dial){const k=exp(-(((dial.v-.78)/.035)**2));q.place(.6*k,0,3000);dial.at=k>.8?dial.at+1/60:0}else {const w=beats?.radioAt();w?place('waller',w[0],w[1],22,.42):place('waller',t[0],t[1],24,.5)}}
  }
  sources.next=0;
  // Something can always be heard: a horn, the river, a lid that lets go of steam.
  let calls=6,stuck=0;
  function city(dt){
    band.breathe(.34);const loud=(x,z,r)=>{const d=hypot(x-H.x,z-H.z);return [sat(1-d/r)**1.6,.75*sin(atan2(x-H.x,H.z-z)-eye.yaw)]};
    if(c.q.ruth!==3&&c.q.ruth!==2&&things.horn){stuck-=dt;if(stuck<0){stuck=2.05;const [v,p]=loud(things.horn[0],things.horn[1],46);if(v>.01)hear().street('horn',0,{vel:.55*v,pan:p,rate:.985+.02*random(),tone:mix(500,6000,v)})}}
    if((calls-=dt)<0){calls=9+random()*13;const k=c.dawn?.3:random();hear().street(k<.24?'honk':k<.42?'ship':k<.62?'car':k<.74?'steam':k<.86?'train':'door',0,{vel:.10+.12*random(),pan:random()*1.6-.8,rate:.9+.2*random(),tone:1400})}
    if(done('eddie')&&!c.seen.phone&&clock>ring){ring=clock+3.2;if(c.n.rings===undefined&&hypot(H.x-spots.phone[0],H.z-spots.phone[1])>14)c.n.rings=1;if(c.n.rings){const [v,p]=loud(spots.phone[0],spots.phone[1],32);if(v>.01)hear().street('ring',0,{vel:.5*v,pan:p})}}
  }
  let ring=0;
  // ——— On foot ———
  let gone=null,tour=null,splash=0;
  // Chosen on the map: the feet know the way. Any step of your own ends it.
  function guided(dt){
    const t=tour;if((t.think-=dt)<0){t.think=.3;t.way=course(H.x,H.z,t);t.rest=along(t.way.slice(1))}const d=hypot(t.at[0]-H.x,t.at[1]-H.z);if(d<t.r||(t.stuck||0)>4){tour=null;return 0}
    const near=d<9&&t.way.length===3,sq=!near&&paved?.next(),q=near?[t.at[0],t.at[1]]:sq?[sq.x,sq.z]:carrot(t.way,min(5,max(2,t.rest))),side=(t.stuck||0)>.7?(t.turn??=random()<.5?1:-1)*1.15:(t.turn=undefined,0),a=atan2(q[0]-H.x,H.z-q[1])+side;eye.yaw+=wrap((sq?atan2(carrot(t.way,6)[0]-H.x,H.z-carrot(t.way,6)[1]):a-side)-eye.yaw)*(1-exp(-dt*1.15));return [a,min(1.66,.8+d*.5)];
  }
  // A calm walk, as fast as the thumb is out. Whoever pulls further runs.
  const WALK=1.42,RUN=3.15;let veer=0;
  function walk(dt){
    let x=input.x,y=input.y,l=hypot(x,y);if(l>1){x/=l;y/=l;l=1}if(hold||rung){l=0;gone=null}
    if(l>.05)gone=tour=null;let want=0,dir=H.face;
    if(gone){const dx=gone.x-H.x,dz=gone.z-H.z,d=hypot(dx,dz);if(d<.35||(gone.t+=dt)>22||gone.still>.7){const g=gone;gone=null;if(g.act&&hot)doAct()}else{want=min(input.run?RUN:d>12?1.7:WALK,.5+d*.8);dir=atan2(dx,-dz)}}
    else if(tour){const g=guided(dt);if(g){dir=g[0];want=input.run?RUN:g[1]}}
    else if(l>.08){dir=eye.yaw+atan2(x,y);want=input.run?RUN:mix(.62,WALK,smooth((l-.08)/.80));
      // The eye comes round by itself, slowly, when he goes on walking to one side.
      const off=wrap(dir-eye.yaw);if(y>-.55)eye.yaw+=off*(1-exp(-dt*(abs(off)<.25?.9:.62)))*min(1,l)*(eye.idle>.6?1:.15)}
    // The feet know where the next square lies. They lean that way, no more.
    if(l>.08&&!gone&&!tour){const q=paved?.next();if(q){const e=wrap(atan2(q.x-H.x,H.z-q.z)-dir);if(abs(e)<.85)dir+=max(-.42,min(.42,e))*.62}}
    // To turn right round one brakes, puts a foot down and goes round it. A turn begins and ends softly.
    const off=want?wrap(dir-H.face):0,quick=mix(3.4,2.5,sat((H.speed-1.5)/1.5)),spin=want?max(-quick,min(quick,off*mix(6.5,4.6,sat(H.speed/3)))):0;veer+=(spin-veer)*(1-exp(-dt*(want?11:9)));if(!want&&abs(veer)<.02)veer=0;H.face+=veer*dt;
    const to=want*max(.16,cos(min(1.45,abs(off))));H.speed+=max(-4.4*dt,min((want>2?3.2:2.3)*dt,(to-H.speed)*(1-exp(-dt*9))));if(!want&&H.speed<.05)H.speed=0;
    if(H.speed>.15)H.moved=clock;const px=H.x,pz=H.z,n=max(1,Math.ceil(H.speed*dt/.12));for(let i=0;i<n;i++){const q=push(H.x+sin(H.face)*H.speed*dt/n,H.z-cos(H.face)*H.speed*dt/n,.31);H.x=q[0];H.z=q[1]}
    // Nobody walks through anybody.
    for(const p of folk.people)if(p!==hero&&!p.hidden){const dx=H.x-p.x,dz=H.z-p.z,d=hypot(dx,dz);if(d<.52&&d>.001){H.x+=dx/d*(.52-d);H.z+=dz/d*(.52-d)}}{const q=town.traffic.push(H.x,H.z,.32);H.x=q[0];H.z=q[1]}
    const m=hypot(H.x-px,H.z-pz),real=dt?m/dt:0;if(gone&&want>.5)gone.still=(gone.still||0)+(real<want*.2?dt:-dt);if(tour&&want>.5)tour.stuck=max(0,(tour.stuck||0)+(real<want*.25?dt:-dt*.6));if(want&&real<H.speed*.6)H.speed=mix(H.speed,real,1-exp(-dt*6));
    Object.assign(hero.puppet,{x:H.x,z:H.z,yaw:PI-H.face,speed:real>.05?H.speed:0});const last=trail[0];if(!last||hypot(last.x-H.x,last.z-H.z)>.45){trail.unshift({x:H.x,z:H.z});if(trail.length>160)trail.pop()}
  }
  // Every shoe that comes down is heard where it comes down, and the water knows it too.
  function tread(){
    for(const p of [hero,piet]){const foot=p.rig.stride?.foot;if(!foot||!p.rig.ready)continue;for(let i=0;i<2;i++){if(!foot[i].hit)continue;foot[i].hit=0;const f=p.feet[i],v=p.v||0;if(v<.25||mode!=='street')continue;const me=p===hero,far=me?0:hypot(p.x-H.x,p.z-H.z);if(far>9)continue;
      const wet=town.wet(f.x,f.z),vel=(me?min(.34,.10+.075*v):.07)*(1-far/9),pan=me?(i?-.12:.12):.6*sin(atan2(p.x-H.x,H.z-p.z)-eye.yaw);H.steps++;hear().street('step',0,{vel:vel*(1-.5*wet),rate:(me?.96:.86)+.08*random(),pan});if(wet>.12){hear().street('splash',0,{vel:vel*(.25+.9*wet),pan,rate:.9+.3*random()});town.ring(f.x,f.z,(.35+.65*wet)*min(1,.45+v*.3))}else if(random()<.25)town.ring(f.x,f.z,.18)}}
  }
  const V=new T.Vector3(),W=new T.Vector3(),F=new T.Vector3(),N=new T.Vector3(),K=new T.Vector3();
  // ——— The eye ———
  const E=new T.Vector3(),A=new T.Vector3(),eyeAt=new T.Vector3(),aimAt=new T.Vector3(),behind=makeFollow({gap});let cut=true,focus=3;
  function camera(dt){
    const tall=cam.aspect<.9,y=height(H.x,H.z);H.y=H.y===undefined?y:H.y+(y-H.y)*(1-exp(-dt*9));const fov=tall?56:44;eye.idle+=dt;
    if(shot_)return threshold(dt,tall);
    if(beats?.up){const v=beats.view();E.set(v.x,height(v.x,v.z)+1.62,v.z);A.set(E.x+sin(v.yaw)*cos(v.pitch)*10,E.y+sin(v.pitch)*10,E.z-cos(v.yaw)*cos(v.pitch)*10);eyeAt.copy(E);aimAt.copy(A);cut=true;focus=dolly.take('card',E,A,v.fov,14,dt,{secs:.8,still:1});return}
    if(beats?.dancing){const v=beats.danceShot(E,A,tall);eyeAt.copy(E);aimAt.copy(A);cut=true;focus=dolly.take(v[0],E,A,v[1],v[2],dt,{secs:1.6,still:1});return}
    {const v=beats?.shot(E,A,ui.mode()==='dialogue'?line:null);if(v){eyeAt.copy(E);aimAt.copy(A);cut=true;focus=dolly.take(v[0],E,A,v[1],v[2],dt,{secs:1.7,swing:.2,still:1});return}}
    // You have a face too. When you answer, one sees you do it, from the same side of the two of you.
    {const you=yours();if(you!==answering){answering=you;dolly.cut()}if(you){if(line.hand===undefined)line.hand=-side_;portrait(hero,hero.yaw+.36*line.hand,tall,dt);cut=true;return}}
    if(ui.mode()==='dialogue'&&folk.talking&&talkTo!=='piet'){const p=folk.place(line?.site&&at[line.site]?line.site:talking);if(p){if(shot!==p){const room=s=>min(.9,...[.5,.95,1.35].map(r=>gap(p.x+sin(p.yaw+.3*s)*r,p.z+cos(p.yaw+.3*s)*r)));side_=room(1)+.12<room(-1)?-1:1}portrait(p,p.yaw+.30*side_,tall,dt);cut=true;return}}
    if(ui.mode()==='dialogue'&&talkTo==='piet'){if(dolly.name!=='piet'&&!line?.you){const room=s=>min(.9,...[.6,1.0,1.45].map(r=>gap(P.x+sin(P.yaw-.26*s)*r,P.z+cos(P.yaw-.26*s)*r)));side_=room(1)+.1<room(-1)?-1:1}const s=side_,a=P.yaw-(.22+.05*sin(clock*.11))*s,r=(tall?1.50:1.42)-.10*sat((line?.age||0)/9),low=piet.puppet.sit?.46:0,q=r+(low?.35:0),mx=low?(hero.puppet.sit?mix(P.x,H.x,tall?.18:.34):P.x):P.x,mz=low&&hero.puppet.sit?mix(P.z,H.z,tall?.18:.34):P.z,h=height(P.x,P.z)-low;E.set(mx+sin(a)*q,h+1.62,mz+cos(a)*q);A.set(mx,h+(tall?1.38:1.48),mz);if(settle_.x===undefined||dolly.name!=='piet')settle_.copy(E);else settle_.lerp(E,1-exp(-dt*4));aimAt.copy(A);eyeAt.copy(settle_);focus=dolly.take('piet',settle_,A,tall?46:38,r,dt,{secs:1.25,swing:.45*s,still:1});cut=true;return}
    shot=null;
    const pal=c.stage>0&&c.stage<5&&P.mode==='walk'?sat((3.4-hypot(P.x-H.x,P.z-H.z))/1.2)*max(-1,min(1,((P.x-H.x)*cos(eye.yaw)+(P.z-H.z)*sin(eye.yaw))/.75)):0,arm=behind.tick({x:H.x,y,z:H.z,yaw:eye.yaw,pitch:eye.pitch},{tall,hand:eye.idle<.25,cut,pal},dt,eyeAt,aimAt);cut=false;eye.arm=arm;eye.fov=fov;focus=arm+.1;
    // When a colour goes out over the city the eye goes up to see it off.
    if(crane){crane.t+=dt;if(hypot(input.x,input.y)>.1||gone||tour||crane.t>crane.s)crane=null}
    if(crane){const a=crane.a,u=crane.t/crane.s,b=tall?6.4:5.6,h=3.1+1.1*smooth(u);let q=b;for(;q>1;q-=.3)if(gap(crane.x-sin(a)*q,crane.z-cos(a)*q)>.4)break;E.set(crane.x-sin(a)*q,H.y+h,crane.z-cos(a)*q);A.set(crane.x+sin(a)*24,H.y+3.0,crane.z+cos(a)*24);focus=dolly.take('crane',E,A,tall?60:50,14,dt,{secs:2.3});eye.yaw+=wrap(PI-a-eye.yaw)*(1-exp(-dt*2));return}
    focus=dolly.take('walk',eyeAt,aimAt,eye.fov,focus,dt,{secs:dolly.name==='crane'?1.9:dolly.name==='up'?1.7:1.15,swing:dolly.name==='crane'?0:.3*(side_||1),still:1});
  }
  const settle_=new T.Vector3();settle_.x=undefined;
  // In at the door, and out of it again.
  function threshold(dt,tall){
    const {q,kind}=shot_,d=(x,z)=>(x-q.x)*q.n[0]+(z-q.z)*q.n[1],w=d(H.x,H.z),k=tall?1.25:1;
    if(kind==='down'){const back=mix(2.35,1.55,smooth((1.2-w)/2.2))*k,p=sill(q,.12,min(2.9,w+back)),y=KERB+(w>-.9?1.62:1.62+stair(q,w+back*.75)*.8),a=sill(q,0,w-1.7);E.set(p[0],y,p[1]);A.set(a[0],KERB+1.25+stair(q,w-1.0)*1.05,a[1]);if(settle_.x===undefined||dolly.name!=='down')settle_.copy(E);else settle_.lerp(E,1-exp(-dt*6));focus=dolly.take('down',settle_,A,tall?58:48,back,dt,{secs:1.3,swing:.25})}
    else{const t=stage_?.t??9,p=sill(q,(tall?.2:.42)-.3*smooth(t/4),tall?5.4:4.3+.5*smooth(t/4.2)),a=sill(q,.1,min(1.2,w*.6));E.set(p[0],KERB+1.28+.18*smooth(t/4),p[1]);A.set(a[0],KERB+1.22,a[1]);focus=dolly.take('up',E,A,tall?52:42,max(2.2,(tall?5.4:4.5)-w),dt,{secs:.01})}
    eyeAt.copy(dolly.now.e);aimAt.copy(dolly.now.a);cut=true;
  }
  // Nobody stands in front of the lens, and nobody nose to nose.
  function room_(dt){if(hero.puppet.sit)return;const to=talkTo==='piet'?P.mode==='aside'?P.to:[P.x,P.z]:folk.talking&&line?.site&&at[line.site]?at[line.site]:null;if(!to)return;const dx=H.x-to[0],dz=H.z-to[1],d=hypot(dx,dz)||1;if(d<1.7){const m=min(1.7-d,dt*1.2);const q=push(H.x+dx/d*m,H.z+dz/d*m,.31);H.x=q[0];H.z=q[1];Object.assign(hero.puppet,{x:H.x,z:H.z,speed:.6})}}
  // A face, a little to the side of the middle and above the words, whether
  // it sits, stands or bends down. The longer somebody speaks, the closer one listens.
  const face=new T.Vector3();
  function portrait(p,a,tall,dt){
    p.rig.head.updateWorldMatrix(true,false);p.rig.head.getWorldPosition(V);V.y+=.06;if(shot!==p){shot=p;face.copy(V);portrait.near=0}else face.lerp(V,1-exp(-dt*3));portrait.near+=(sat((line?.age||0)/8)-portrait.near)*(1-exp(-dt*.9));a+=.055*sin(clock*.13);const low=innerHeight<520,h=p.def.build.h;let r=(tall?1.40:1.20)*(.55+.45*h)-.20*portrait.near;for(;r>.88;r-=.12)if(gap(face.x+sin(a)*r,face.z+cos(a)*r)>.18)break;portrait.r=portrait.r===undefined||dolly.name!=='face:'+p.def.id?r:portrait.r+(r-portrait.r)*(1-exp(-dt*3));r=portrait.r;
    E.set(face.x+sin(a)*r,face.y+.03,face.z+cos(a)*r);A.set(face.x,face.y-(tall?.30:low?.27:.19),face.z);eyeAt.copy(E);aimAt.copy(A);const s=Math.sign((E.x-dolly.now.e.x)*cos(H.face)+(E.z-dolly.now.e.z)*sin(H.face))||1;focus=dolly.take('face:'+p.def.id,E,A,tall?44:38,r,dt,{secs:dolly.name?.startsWith('face')||dolly.name==='piet'?.85:1.2,swing:.42*s,still:1});
  }
  let shot=null,side_=1,speaking_=false,answering=false;
  const yours=()=>ui.mode()==='dialogue'&&mode==='street'&&!club&&!night&&!!line?.you&&!hero.puppet.sit&&!beats?.dancing&&hero.rig.ready;
  // The words lie on a sheet over the lower part of the picture. The lens is
  // shifted, as on a view camera, until the face is in the middle of the rest.
  let tilt_=0,slide_=0,risen=null;
  function above(p,dt){
    const f=p?ui.sheet?.()??0:0;let want=0,aside_=0;
    if(f>.02){p.rig.head.updateWorldMatrix(true,false);p.rig.head.getWorldPosition(V);V.y+=.075*(p.def.build.h||1);V.applyMatrix4(K4.copy(cam.matrixWorld).invert());if(V.z<-.2){const y=.5-.5*V.y/(-V.z*Math.tan(cam.fov*PI/360));want=max(-.08,min(.36,y-(1-f)*.49));const x=.5+.5*V.x/(-V.z*Math.tan(cam.fov*PI/360)*cam.aspect);const m=cam.aspect<.9?.44:.36;aside_=max(-.3,min(.3,x-max(m,min(1-m,x))))}}
    if(p!==risen&&!dolly.moving&&dt===0){tilt_=want;slide_=aside_}risen=p;{const k=1-exp(-dt*(dolly.moving?3.4:5.5));tilt_+=(want-tilt_)*k;slide_+=(aside_-slide_)*k}
    if(abs(tilt_)+abs(slide_)>.002){renderer.getSize(W2);cam.setViewOffset(W2.x,W2.y,slide_*W2.x,tilt_*W2.y,W2.x,W2.y)}else if(cam.view)cam.clearViewOffset();
  }
  const K4=new T.Matrix4(),W2=new T.Vector2();
  // How much light falls on a face from the lamps of the city, and what a
  // photographer would add from the side.
  const fall=(x,y,z,nx,nz)=>{let e=0;for(const {l,e:q} of town.lamps.at(x,y,z,10)){const dx=l.x-x,dy=l.y-y,dz=l.z-z,d=hypot(dx,dy,dz)||1;e+=q/3*max(0,((dx*nx+dz*nz)/d+.15)/1.2)}return e};
  let key_=0;
  function light(dt){
    const you=yours(),who=you?hero:ui.mode()==='dialogue'&&!night&&!club&&mode==='street'?talkTo==='piet'?piet:folk.talking?folk.place(line?.site&&at[line.site]?line.site:talking):null:null,k=town.stuff.u.uKey.value;let want=0;
    if(who){const a=who.yaw,x=who.x,z=who.z,y=height(x,z)+1.55*who.def.build.h,b=a+.12,e=fall(x,y,z,sin(b),cos(b));light.e=e;want=max(0,light.t-e);const s=a-.62*(you?-(line.hand||1):talkTo==='piet'?1:side_);k.x=x+sin(s)*1.3;k.y=y+(who.def.build.hat_||who.def.body==='willem'||who.def.id==='willem'?.10:.34);k.z=z+cos(s)*1.3;light.gain=e>light.t*1.8?Math.pow(light.t*1.8/e,.55):1}else light.gain=1;
    key_+=(want-key_)*(1-exp(-dt*5));k.w=key_*1.9;light.g=(light.g??1)+((light.gain??1)-(light.g??1))*(1-exp(-dt*3));
  }
  light.t=1.55;
  const lens=(fov,dt)=>{eye.fov+=(fov-eye.fov)*(cut?1:1-exp(-dt*5));if(abs(cam.fov-eye.fov)>.01){cam.fov=eye.fov;cam.updateProjectionMatrix()}};
  // ——— Out of the picture, and into it again ———
  const top=[-70,-60];let flight=null;
  function fly(dt){
    const f=flight;f.t+=dt;const u=sat(f.t/f.s),b=board.u;clock+=0;const from=f.down;
    // Going down: first the lines bend, then the houses grow, then we land.
    // Going up: the houses sink, the paint comes in over the streets, and last of all the lines straighten.
    const v=from?u:1-u,bend=smooth(from?(v-.06)/.36:(v-.02)/.18),wash=from?mix(-60,760,smooth((v-.30)/.58)**1.4):mix(760,-60,smooth((u-.50)/.36)),grow=from?smooth((v-.34)/.50):min(1,max(0,(wash-70)/680));f.cover=v<(from?.29:.165);
    b.uBend.value=bend;b.uFrom.value.set(H.x,H.z);b.uWash.value=wash;b.uShow.value=1;b.uGo.value.set(0,0,0);b.uGlowing.value=0;b.uNear.value=smooth((v-.05)/.2);b.uLamp.value.set(1,1,1);b.uEye.value.copy(cam.position);town.stuff.u.uRise.value=grow;town.stuff.u.uFrom.value.set(H.x,H.z);town.stuff.u.uFog.value=mix(.0003,.0052,smooth((v-.4)/.55));
    dolly.cut();camera(0);E.copy(cam.position);A.copy(aimAt);const high=cam.aspect<.9?760:600,h=exp(mix(Math.log(high),Math.log(max(1.4,E.y)),smooth(v*1.02)**.9)),w=smooth((v-.16)/.44),tilt=smooth((v-.50)/.48);
    V.set(mix(top[0],E.x,w),h,mix(top[1],E.z,w));W.set(mix(top[0],A.x,w),mix(0,A.y,tilt),mix(top[1]-.01,A.z,w));K.set(0,0,-1).lerp(N.set(0,1,0),tilt).normalize();
    // Never straight down and level at once: aim a little further up the street.
    F.subVectors(W,V).normalize();if(tilt<1){const d=h*.001+tilt*.4;W.x+=sin(eye.yaw)*d*h*.6;W.z-=cos(eye.yaw)*d*h*.6}
    cam.position.copy(V);cam.up.copy(K);cam.lookAt(W);cam.near=max(.05,h*.015);cam.far=max(580,h*3);cam.fov=mix(40,eye.fov,tilt);cam.updateProjectionMatrix();cam.updateMatrixWorld();look.flat_.value=1-smooth((v-.2)/.5);focus=9;f.v=v;
    if(u>=1){flight=null;if(from){cam.near=.05;cam.far=580;cam.updateProjectionMatrix();board.group.visible=false;b.uShow.value=0;look.flat_.value=0;town.stuff.u.uRise.value=1;cut=true;dolly.cut()}f.then?.()}
  }
  // ——— From the wall of the museum, down into the paint, and along it ———
  // One single shot. The lens hangs straight above a crossing of yellow lines.
  // They bend until they lie exactly along the streets, the houses get up from
  // the linen, and then the picture lets go: the white first, the lines one by
  // one. What is left is the city at night, seen by a bird, and it dives.
  const start_=c.stage===0,away=[];let hang=0;
  const over_=(E,A,t)=>{
    const lean=smooth(t/9)*.20,r=(cam.aspect<.9?1.3:1)*(236+56*exp(-t*.42)),k=board.u.uBend.value,m=start_?board.at('perry',k):board.at(near_(),k);
    A.set(m[0],.5,m[1]);E.set(A.x+r*.10*sin(lean),A.y+r*cos(lean),A.z+r*sin(lean));return r;
  };
  let near__=null;const near_=()=>{if(near__)return near__;let d=1e9;for(const [id,p] of Object.entries(nodes)){const q=hypot(p[0]-(c.x??0),p[1]-(c.z??0));if(q<d){d=q;near__=id}}return near__};
  const E1=new T.Vector3(),A1=new T.Vector3(),flat_up=new T.Vector3();
  // A soft line through the middle of the avenue, ending where he stands.
  function along_(d,out){
    if(!away.length){const pts=start_?[nodes.sev10,nodes.sevC,[-26,-229],[-16,-245],[-6.4,-256.8],[-7.6,-262.6]]:[[H.x-sin(eye.yaw)*95,H.z+cos(eye.yaw)*95],[H.x-sin(eye.yaw)*48,H.z+cos(eye.yaw)*48],[H.x,H.z]];const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],0,p[1])),false,'centripetal');away.push(curve,curve.getLength())}
    return away[0].getPointAt(max(0,min(1,1-d/away[1])),out);
  }
  function come(dt){
    const f=flight;f.t+=dt;const v=sat(f.t/f.s),b=board.u;hang+=dt*(1-smooth(v*3));
    b.uBend.value=smooth((v-.01)/.17);b.uGo.value.set(sat((v-.13)/.15),sat((v-.25)/.29),sat((v-.34)/.26));b.uGlowing.value=1.9/look.expo.value;b.uFrom.value.set(-H.x*0+f.at[0],f.at[1]);b.uNear.value=1;b.uShow.value=1;
    b.uWash.value=-9999;f.cover=v<.035;f.v=v;
    const u=town.stuff.u;u.uRise.value=smooth((v-.05)/.27)*(v>=1?1:.995);u.uFrom.value.set(f.at[0],f.at[1]);u.uFog.value=mix(.0004,.0052,smooth((v-.42)/.40));
    // He comes walking the last few steps, and stops.
    if(start_&&!f.skip){const w=1-(1-sat((v-.52)/.42))**2.0,back=5.2*(1-w),px=H.x,pz=H.z;H.x=f.at[0]-sin(H.face)*back;H.z=f.at[1]+cos(H.face)*back;const s=dt?hypot(H.x-px,H.z-pz)/dt:0;H.speed=s<4?s:0;Object.assign(hero.puppet,{x:H.x,z:H.z,yaw:PI-H.face,speed:H.speed>.05?H.speed:0});H.steps+=s<4?s*dt:0;if(H.steps>.74&&v>.55){H.steps%=.74;hear().street('step',0,{vel:.16,rate:.96+.08*random()})}}
    dolly.cut();cut=true;camera(0);E1.copy(eyeAt);A1.copy(aimAt);const fov1=eye.fov,r0=over_(V,W,hang);
    // Down the avenue: fast over the paint, slower and slower over the stone.
    const k=1-(1-sat((v-.375)/.60))**2.0,d=(away[1]||(along_(0,F),away[1]))*(1-k),high=(start_?64:82)*(1-k)**1.5,settle=smooth((v-.70)/.30);
    along_(d+2.9,F);E.set(F.x,E1.y+high,F.z);along_(max(0,d-34-high*.3),N);A.set(N.x,mix(1.2,A1.y,k),N.z);
    if(d<34){const q=34-d;A.x+=sin(H.face)*q;A.z-=cos(H.face)*q}
    E.lerp(E1,settle);A.lerp(A1,settle);const on=smooth((v-.375)/.29);V.lerp(E,on);W.lerp(A,on);
    flat_up.set(0,0,-1).lerp(N.set(0,1,0),smooth((V.distanceTo(W)>.1?1-abs(F.subVectors(W,V).normalize().y):1)*2.2));cam.position.copy(V);cam.up.copy(flat_up.normalize());cam.lookAt(W);
    // It leans a little into the curve of the street.
    if(!reduced())cam.rotateZ(-.075*sin(PI*sat((v-.42)/.44)));
    cam.near=max(.05,V.y*.012);cam.far=max(580,V.y*6);const tall=cam.aspect<.9;cam.fov=mix(mix(40,tall?66:58,smooth((v-.42)/.2)),fov1,smooth((v-.68)/.30));cam.updateProjectionMatrix();cam.updateMatrixWorld();b.uEye.value.copy(V);
    look.flat_.value=1-smooth((v-.16)/.3);focus=mix(r0,start_?mix(26,eye.arm,settle):eye.arm,on);
    const beat=v<.40?floor(b.uGo.value.y*9):floor(d/21);if(beat!==f.beat&&v<.7&&v>.24){f.beat=beat;hear().street('press',0,{vel:.22+.25*random(),rate:.9+.4*random(),pan:random()-.5})}
    if(v>=1){flight=null;cam.near=.05;cam.far=580;cam.updateProjectionMatrix();board.group.visible=false;b.uShow.value=0;b.uNear.value=0;look.flat_.value=0;u.uRise.value=1;H.x=f.at[0];H.z=f.at[1];trail.length=0;trail.push({x:H.x,z:H.z});cut=true;dolly.cut();f.then?.()}
  }
  // And out again: the paint comes back along the streets to where you stand.
  function depart(){
    if(mode!=='street'||club||night||!town||reduced())return 0;ui.prompt('');ui.cinema(true);mode='rise';town.scene.add(board.group);board.group.visible=true;board.u.uBend.value=1;flight={t:0,s:2.5,down:false,out:true,at:[H.x,H.z],e:cam.position.clone(),a:aimAt.clone(),fov:cam.fov};hear().street('chime3',0,{vel:.3});return 2.35;
  }
  function go_(dt){
    const f=flight;f.t+=dt;const v=sat(f.t/f.s),b=board.u,k=v*v*(1.6-.6*v);b.uShow.value=1;b.uNear.value=1;b.uFrom.value.set(...f.at);b.uWash.value=-9999;
    // The way in, backwards: the lines catch along their streets, the squares come out of the traffic, the white is woven in between.
    b.uGo.value.set(1-sat((v-.42)/.42),1-sat((v-.03)/.62),1-sat((v-.18)/.55));b.uGlowing.value=1.9/look.expo.value;f.v=1-.72*smooth(v);f.cover=false;
    town.stuff.u.uFrom.value.set(...f.at);town.stuff.u.uRise.value=1-smooth((v-.22)/.76);b.uLamp.value.set(1.06,1,.90);
    const l=smooth((v-.05)/.85);V.copy(f.e);V.y+=52*k;V.x-=sin(eye.yaw)*9*k;V.z+=cos(eye.yaw)*9*k;W.copy(f.a);W.x=mix(W.x,f.at[0]+sin(eye.yaw)*6,l);W.z=mix(W.z,f.at[1]-cos(eye.yaw)*6,l);W.y=mix(W.y,.5,l);
    cam.position.copy(V);cam.up.set(0,1,0);cam.lookAt(W);cam.near=max(.05,V.y*.012);cam.fov=mix(f.fov,44,l);cam.updateProjectionMatrix();cam.updateMatrixWorld();b.uEye.value.copy(V);look.flat_.value=smooth((v-.4)/.6);focus=V.distanceTo(W);dolly.cut();
  }
  function arrive(){
    if(mode!=='flat')return;town.scene.add(board.group);board.group.visible=true;mode='rise';cut=true;ui.cinema(true);flight={t:0,s:reduced()?1.2:c.stage===0?13.5:9.5,down:true,in_:true,at:[H.x,H.z],then(){mode='street';ui.cinema(false);ui.heading(c.stage===0?'New York · 31 December 1943':'New York');if(c.stage===0)later(1.6,()=>ui.note('An elderly gentleman with a picture under his arm. Walk up to him.',5200));else ui.note(hint(),4600)}};hear().street('chime3',0,{vel:.5})
  }
  // ——— Midnight ———
  let night=null;ui.cinema(true);
  // Two wings of people, and room for the eye to walk backwards between them.
  const ringOf=n=>Array.from({length:n},(_,i)=>{const s=i%2?1:-1,k=i>>1;return [s*(.40+.21*k),3.25+.62*(k%2)+.12*(i%3)]});
  const waits={ruth:['rub','idle','gaze'],dot:['idle','rub','gaze'],gus:['gaze','idle'],ferrante:['rub','idle','offer'],clarence:['heart','idle'],eddie:['rub','idle','salute'],abe:['idle','gaze','rub'],willem:['idle','heart'],loretta:['heart','idle','gaze'],harriet:['idle','heart','rub'],tomasz:['rub','idle'],sal:['idle','rub','inspect']};
  // Everybody has their own way of being glad.
  const joys={ruth:['clap','boogie','cheer','boogie'],gus:['cheer','sway','clap'],dot:['charleston','cheer','boogie'],sal:['clap','boogie','cheer'],harriet:['clap','sway','cheer','boogie'],clarence:['sway','clap','boogie'],loretta:['boogie','sway','clap'],eddie:['cheer','charleston','salute','charleston'],abe:['clap','sway','clap'],willem:['sway','cheer','heart','clap'],tomasz:['cheer','boogie','clap'],ferrante:['clap','cheer','boogie']};
  function midnight(){if(mode!=='street')return;mode='stairs';ui.prompt('');queue.length=0;ui.cinema(true);hear().street('chime3',0,{vel:.4});for(const id of order)if(done(id))folk.place(id).rig.fetch();lift_={t:0,e:eyeAt.clone(),a:aimAt.clone()}}
  // The eye looks up at the lights over the square, and when it comes down again they have all come.
  let lift_=null;function lift(dt){const l=lift_;l.t+=dt;const u=smooth(l.t/2.3);E.copy(l.e);E.y+=.5*u;A.copy(l.a).sub(l.e);const d=hypot(A.x,A.z)||1;A.set(l.e.x+A.x/d*mix(6,2.2,u),l.e.y+mix((l.a.y-l.e.y)*6/d,7.5,u),l.e.z+A.z/d*mix(6,2.2,u));dolly.cut();focus=dolly.take('lift',E,A,cam.aspect<.9?54:44,9,dt,{secs:.01});if(l.t>2.45&&(l.t>6||order.every(id=>!done(id)||folk.place(id).rig.ready))){lift_=null;ui.cinema(false);assemble();night.fall=0}}
  function assemble(){walkers.clear();
    ui.prompt('');ui.still(true);mode='midnight';town.traffic.set(false);dolly.cut();for(const q of [...band.machines.values()])q.stop(1.2);const [x,z,yaw]=square.easel,cx=x,cz=z,front=yaw;P.mode='set';P.down=true;art.cover(false);
    const left=k=>[cos(front)*k,-sin(front)*k];const a=left(-1.18),b=left(1.18),f=[sin(front),cos(front)];H.x=cx+b[0]*-1+f[0]*.42;H.z=cz+b[1]*-1+f[1]*.42;P.x=cx+b[0]+f[0]*.42;P.z=cz+b[1]+f[1]*.42;void a;
    H.speed=0;hero.puppet=Object.assign(hero.puppet,{x:H.x,z:H.z,yaw:front+PI*.72,speed:0});P.yaw=front-PI*.72;Object.assign(piet.puppet,{x:P.x,z:P.z,yaw:P.yaw,speed:0});
    const who=order.filter(id=>done(id)),list=ringOf(who.length);who.forEach((id,i)=>{const p=folk.place(id),[w,r]=list[i],a=front+w,q=[cx+sin(a)*r,cz+cos(a)*r];p.puppet={x:q[0],z:q[1],yaw:a+PI,speed:0};p.x=q[0];p.z=q[1];p.yaw=a+PI;plant(p);p.rig.fetch()});for(const [p,q] of [[hero,H],[piet,P]]){p.x=q.x;p.z=q.z;p.yaw=p.puppet.yaw;plant(p)}
    strip.visible=true;night={t:0,phase:'talk',front,cx,cz,who,drop:0,wait:0};cut=true;const pages=story.square();ui.lines(who.length>2?pages:pages.slice(1),()=>{line=null;night.phase='count';night.t=0;counting()},'Take the other end');
  }
  function counting(){const l=night.who.filter(id=>crowd.includes(id)&&crowd.indexOf(id)<7);l.forEach((id,i)=>later(.26,()=>speak(id,count,.55+.2*random(),(i%5-2)*.3)));for(let i=0;i<5;i++)later(.3+i*.92,()=>hear().street('anvil',0,{vel:.14,rate:.5}));later(4.9,()=>{speak('piet',story.now);ui.say(names.piet,story.now,1.2);night.phase='press';ui.prompt('Press')})}
  function press(){
    if(night?.phase!=='press')return;night.phase='party';night.t=0;ui.prompt('');hear().street('press',0,{vel:1});c.stage=5;s.discoveries[4]=true;later(.18,()=>{draw();wave('wakeG',night.cx,night.cz);wave('wakeY',night.cx,night.cz);wave('wakeR',night.cx,night.cz);wave('wakeB',night.cx,night.cz);strip.visible=false});for(let i=0;i<12;i++)later(.4+i*1.35,()=>hear().street(['chime','chime2','chime3'][i%3],0,{vel:.30}));
    night.who.filter(id=>crowd.includes(id)).forEach((id,i)=>later(.5+i*.07+random()*.1,()=>speak(id,cheer,.6,(i%5-2)*.3)));for(const [t,k,v] of [[.9,'honk',.3],[1.4,'ship',.4],[1.7,'honk',.25],[2.6,'cork',.6],[3.1,'cork',.4],[3.4,'honk',.2]])later(t,()=>hear().street(k,0,{vel:v,pan:random()-.5}));
    for(let i=0;i<14;i++)later(.4+i*.7,()=>air.confetti(night.cx+2*sin(night.front),6.5,night.cz+2*cos(night.front),18,8));later(4.4,()=>{const e=hear();for(const n of ['upright','bass','kit','tenor','grand'])band.load(n).catch(()=>{});const tune=night.tune=finalTune({tape:c.tape,trade:c.trade,dance:c.dance},night.who.length?night.who:order.slice(0,3),{play:()=>speak('loretta',quests.loretta.hum,.6)});e.start(tune,{bpm:pulse});for(let i=1;i<5;i++)later(i*8.6,()=>{tune.stage=i})});
    later(7.2,()=>{const l=story.done();ui.say(names.piet,l[0][1],speak('piet',l[0][1])+.6)});later(13.5,()=>{const l=story.done();ui.say(names.piet,l[1][1],speak('piet',l[1][1])+.6)});keep();
    later(28,()=>{night.phase='rise';ui.cinema(true);flight={t:0,s:26,down:false,then(){night.phase='over';night.t=0;ui.heading('Victory');later(6.5,()=>api.descend())}};town.scene.add(board.group);board.group.visible=true});
  }
  function vigil(dt){
    const n=night;n.t+=dt;n.drop+=((n.phase==='party'||n.phase==='rise'||n.phase==='over'?1:n.phase==='press'?.55:0)-n.drop)*(1-exp(-dt*(n.phase==='party'?16:3)));for(const p of [hero,piet])p.rig.root.updateMatrixWorld(true);art.group.updateMatrixWorld(true);
    // The strip hangs between four hands until it lies where it belongs.
    const inFace=K.set(0,art.d,.035).applyMatrix4(art.lean.matrixWorld),out=[sin(n.front),cos(n.front)],y=mix(KERB+1.10,inFace.y,n.drop),o=mix(.36,.0,n.drop);strip.position.set(inFace.x+out[0]*o,y+.008*sin(clock*2),inFace.z+out[1]*o);strip.rotation.set(-.13*n.drop,n.front,.010*sin(clock*1.7)*(1-n.drop),'YXZ');
    if(n.phase!=='rise'&&n.phase!=='over')for(const [p,s] of [[hero,-1],[piet,1]]){const free_=n.phase==='party'&&n.t>1.3;if(free_)break;V.set(s*.86,0,.02).applyEuler(strip.rotation).add(strip.position);for(let i=0;i<2;i++){const inner=(s<0)===(i===1);W.copy(V);W.x-=cos(n.front)*s*(inner?.16:.0);W.z+=sin(n.front)*s*(inner?.16:.0);W.y-=.02;F.set(-cos(n.front)*s,.1,sin(n.front)*s);N.set(-out[0],-.3,-out[1]);K.set(cos(n.front)*s*.5+out[0]*.5,-1,-sin(n.front)*s*.5+out[1]*.5);reach(p.rig,i,W,{pole:K,fingers:F,palm:N});p.rig.arms[i].palm.tick(clock+i,dt,'pinch',{life:.2,seed:i})}}
    // Until then nobody stands quite still: cold hands, a look at the clock, a word to a neighbour.
    if(n.phase!=='party'&&n.phase!=='rise'&&n.phase!=='over')n.who.forEach((id,i)=>{const p=folk.place(id),k=floor((clock+i*2.3)/(4.2+i%3));p.puppet.act=(waits[id]||['idle'])[k%(waits[id]||['idle']).length];p.puppet.look=.5*sin(clock*.55+i*1.9)});
    if(n.phase==='party'||n.phase==='rise')n.who.forEach((id,i)=>{folk.place(id).puppet.act=n.t>.6+.13*(i*5%7)?(joys[id]||['clap'])[floor((n.t+i*1.7)/(6+i%3))%(joys[id]||['clap']).length]:'idle'});if(n.phase==='party'&&n.t>5){hero.puppet.act=['boogie','charleston','clap'][floor(n.t/9)%3];piet.puppet.act=n.t%24<17?'ruler':'heart'}
    if(n.tune)while(n.tune.events.length&&n.tune.events[0].at<=hear().time){const e=n.tune.events.shift();if(e.id)board.u.uBeat.value=1}board.u.uBeat.value*=exp(-dt*6);
    const tall=cam.aspect<.9;if(!flight&&n.phase!=='over'){const see=n.phase==='talk'&&line?.text===story.square()[0][1],a=n.front+(n.phase==='party'?.13*sin(n.t*.17):.06*sin(clock*.2)),r=n.phase==='party'?mix(tall?4.2:3.4,tall?7.4:6.6,smooth(n.t/9)):tall?3.9:2.9;E.set(n.cx+sin(a)*r,KERB+(n.phase==='party'?mix(1.5,2.6,smooth(n.t/9)):1.45),n.cz+cos(a)*r);A.set(n.cx,KERB+1.34,n.cz);
      // They have come from every corner. First one looks at them.
      if(see){n.look=(n.look||0)+dt;// An upright screen sees only a few at a time: along one wing, quickly over the gap, along the other.
      const u=n.look/7.2,far=min(1.02,.44+.105*max(0,n.who.length-2)),w=n.front+(tall?u<.45?mix(far,.46,smooth(u/.45)):u<.57?mix(.46,-.46,smooth((u-.45)/.12)):mix(-.46,-far,smooth((u-.57)/.43)):mix(.62,-.62,smooth(n.look/6.5)));E.set(n.cx+sin(n.front)*.55,KERB+1.62,n.cz+cos(n.front)*.55);A.set(n.cx+sin(w)*3.6,KERB+1.36,n.cz+cos(w)*3.6)}if(n.fall!==undefined&&n.fall<1){n.fall=min(1,n.fall+dt/1.9);const f=1-smooth(n.fall);A.y+=9*f;E.y+=.3*f}if(see!==n.saw){n.saw=see;cut=true}const k=cut?1:1-exp(-dt*(see?5:2.2));eyeAt.lerp(E,k);aimAt.lerp(A,k);cut=false;focus=dolly.take(see?'faces':'easel',eyeAt,aimAt,tall?56:44,see?3.3:r,dt,{secs:1.9,swing:.5})}
  }
  // Sal's shortcut: the longest way round, says Mondrian, was the shortest.
  let trip=null;
  function ride(){
    mode='ride';ui.prompt('');ui.cinema(true);gone=tour=null;queue.length=0;passing=null;ui.say('');hear().street('door',0,{vel:.6});later(.7,()=>hear().street('car',0,{vel:.8}));later(1.1,()=>ui.heading('Down Third, up Fourth, and hold on'));
    blind(1,()=>{const t=things.taxi;trip=makeRide(town.herds.taxi,[t[0],t[1],t[2]],[['mac3','six3','six4','fourCo','fourJ'],['four_B','fourG','chr7']]);town.traffic.lend(trip);for(const p of [hero,piet,folk.place('sal')])p.hidden_=true;dolly.cut();blind(0,null,3);later(6.2,()=>blind(1,()=>{trip.next();dolly.cut();ui.heading('Sheridan Square');blind(0,null,4)},5));later(11.6,()=>blind(1,()=>{trip.end();trip=null;town.traffic.lend(null);for(const p of [hero,piet,folk.place('sal')])p.hidden_=false;stand(square.x+7,square.z+12,-.5);places=null;mode='street';ui.cinema(false);dolly.cut();cut=true;blind(0,null,3);hear().street('door',0,{vel:.5});keep()},3))},4);
  }
  // ——— One picture after the other ———
  let rate=1,frames=0,sum=0,sparkle=0,hushed=false,flat_=false;
  // Music steps back when somebody says something.
  function hush(){const h=!!(line&&line.age<line.seconds+.2||passing||club?.line_);if(h!==hushed){hushed=h;hear().level?.(h?.44:1,h?.10:.45)}}
  function frame(dt,raw){
    clock+=dt;for(let i=0;i<due.length;i++)if(due[i][0]<=clock){const [f]=due.splice(i--,1);f[1]()}
    renderer.getSize(V);const aspect=V.x/V.y;if(abs(cam.aspect-aspect)>.001){cam.aspect=aspect;cam.updateProjectionMatrix()}dark+=(darker-dark)*(1-exp(-dt*pace_));if(step&&abs(dark-darker)<.03){dark=darker;const f=step;step=null;f?.()}look.fade.value=smooth(dark);look.time.value=clock;if(line)line.age+=dt;hush();hear().plan();
    if(mode==='flat'){flat+=dt;if(!ready&&flat>6.5&&!flat_){flat_=true;ui.note('New York is going up, house by house.',5200)}board.u.uTime.value=clock;board.u.uBeat.value=max(0,1-((clock*1.87)%1)*3);look.flat_.value=1;look.own_.value=0;look.silver.value=1;look.expo.value=mix(1.22,.98,1-smooth(hang/4));look.bloom.value=.03;hang+=min(dt,.05);const r=over_(E,A,hang);cam.position.copy(E);cam.up.set(0,0,-1);cam.lookAt(A);cam.near=1;cam.far=2400;cam.fov=40;cam.updateProjectionMatrix();cam.updateMatrixWorld();{const u=board.u,l=1-smooth(hang/5);u.uNear.value=1;u.uShow.value=1;u.uWash.value=-60;u.uBend.value=0;u.uEye.value.copy(E);u.uLum.value=.80;u.uLamp.value.set(mix(1.02,1.10,l),mix(1,.95,l),mix(.95,.74,l))}board.base.material.depthWrite=true;film.aim(r,9,11);film.shoot(front,cam,bare,{mirrored:false});if(ready&&hang>(start_?2.4:1.4)&&['play','transit'].includes(ui.mode()))arrive();return}
    if(club){
      if(mode==='club'){if(!ui.lines_&&club.phase==='play'){club.game.stick?.(input.x,input.y)}const t=line||club.line_;if(club.line_&&(club.line_.age+=dt)>club.line_.seconds+.4)club.line_=null;club.tick(dt,cam,t&&t.who?t:null);ui.game(club.phase==='play'&&ui.mode()==='play'?club.ui:{kind:club.id,hint:''});if(club.done&&!club.over&&club.phase==='play'){club.over=true;later(club.id==='vanguard'?.9:1.6,finished)}}
      club.camera(cam,dt);above(ui.mode()==='dialogue'&&club.view==='talk'?club.who[club.speaker]||club.who.piet:null,dt);film.aim(club.focus,club.view==='talk'?9:4.5,11);look.silver.value=1;club.expo_=mix(club.expo_??2.4,2.4*(club.view==='talk'?club.room.light?.[club.speaker]??1:1),1-exp(-dt*3));look.expo.value=club.expo_;look.own_.value=.2;look.bloom.value=.085;const w=[c.stage>1,c.stage>2,c.stage>3,c.stage>4];['wakeY','wakeR','wakeB','wakeG'].forEach((k,i)=>{club.kept??={};club.kept[k]??=look[k].value.clone();look[k].value.set(0,0,club.lit||w[i]||i===clubs.indexOf(club.id)&&club.phase==='play'?900:-20,0)});film.shoot(club.scene,cam,club.stuff,{mirrored:!!club.room.mirror});for(const k in club.kept)look[k].value.copy(club.kept[k]);club.kept=null;pace(raw);return}
    if(!town){film.shoot(front,cam,bare,{mirrored:false});return}
    if(night)vigil(dt);
    if((ui.mode()==='dialogue')!==speaking_){speaking_=!speaking_;document.body.classList.toggle('speaking',speaking_)}
    const playing=ui.mode()==='play'&&mode==='street';if(playing&&beats.up)beats.look(dt,input.x,input.y);else if(playing&&!hushed_&&!beats.dancing&&!beats.going)walk(dt);else H.speed*=exp(-dt*8);threshold_(dt);if(mode==='street'||mode==='stairs'){if(!playing){hero.puppet.speed=0;if(ui.mode()==='dialogue'){hero.puppet.yaw=PI-H.face;room_(dt)}}else if(P.mode==='aside'&&c.stage>0&&!P.rest&&!hushed_)mate.take();mate.tick(dt)}
    perform(dt);if(trip)trip.tick(dt);if(rung)climb(dt);if(hold){hold.t+=dt;if(hold.t>hold.quiet&&(sparkle-=dt)<0){sparkle=.09+random()*.12;air.spark(hold.at[0],KERB+things.sign.y+.3*random(),hold.at[1],5);hear().street('spark',0,{vel:.35+.3*random()})}if(hold.t>hold.quiet)letter.set(random()<(hold.t-hold.quiet)/(hold.need-hold.quiet)?1:0);if(hold.t>hold.need){const q=hold;hold=null;q.done()}}
    if(dial&&dial.at>1.1){dial=null;ui.dial(null);c.q.sal=2;later(.6,()=>talk('sal',say(['sal',quests.sal.done]),()=>helped('sal')))}
    if(folk.talking&&line&&!line.mine)line.waiting=false;{const q=hero.puppet,on=yours(),a=line?.age||0;if(on||q.talking){q.talking=q.free=on;q.level=on&&a>.12&&a<line.seconds?max(.06,.34+.26*sin(a*19)+.20*sin(a*8.3+1)):0;hero.stage=on?line:{}}}const q=piet.puppet,on=line&&line.who==='piet'||passing;q.talking=!!on;q.level=level(voiceOf('piet'))||0;piet.stage=on?(passing&&!(line&&line.who==='piet')?{text:passing.text,seconds:passing.seconds,age:passing.age}:line):{};for(const id of order){const p=folk.place(id);if(p?.puppet){p.puppet.talking=line?.who===id||!!level(voiceOf(id));p.puppet.level=level(voiceOf(id))||0;p.stage=line?.who===id?line:{}}}
    waiting(dt);const pair_={calm:ui.mode()==='play'&&mode==='street'&&!flight&&!night&&!trip&&!beats.up&&!beats.dancing&&!beats.going&&!hold&&!rung&&!dial&&!hero.puppet.sit&&!c.dawn&&c.stage>0&&c.stage<5,talks:!!on,free:!paved.feel()};pair?.before(dt,pair_);foot.tick(dt,(ear||band).now(),night?pulse/60:2.1);folk.tick(clock,{x:H.x,z:H.z,speed:H.speed,facing:H.face,talk:line||undefined},cam,reduced());breath?.tick(dt,folk.people);if(rung?.y)folk.place('dot').rig.root.position.y+=rung.y;if(mode==='street'||mode==='stairs'||flight?.down){mate.hands(dt,clock);pair?.after(dt,clock,pair_);tread()}beats.hold(dt,clock,reach);beats.lean(dt,clock,reach);if(mode==='street')paved.hands(reach,hero.rig,dt);if(night)vigil(0);
    if(flight)flight.in_?come(dt):flight.out?go_(dt):fly(dt);else if(trip){const [n,f]=trip.shot(E,A,cam.aspect<.9);focus=dolly.take('ride'+n,E,A,f,5,dt,{secs:1})}else if(lift_)lift(dt);else if(!night)camera(dt);above(yours()?hero:ui.mode()==='dialogue'&&!night&&!flight?talkTo==='piet'?piet:folk.talking?folk.place(line?.site&&at[line.site]?line.site:talking):null:null,dt);if(beats?.up&&!dolly.moving){const q=beats.view().shift;renderer.getSize(W2);cam.setViewOffset(W2.x,W2.y,-q[0]*W2.x,-q[1]*W2.y,W2.x,W2.y)}light(dt);
    for(const o of pages)if(o.visible)flutter(o,clock,dt);duchess.tick(dt);air.tick(dt);beats.tick(dt);paved.tick(dt,ui.mode()==='play'&&mode==='street'&&!beats.up&&!beats.dancing&&!porch&&!hold&&!rung&&!dial&&!c.dawn);walkers.tick(dt,mode==='street'&&!c.dawn&&!trip);if(c.q.tomasz===1)bits.forEach((o,i)=>{o.material.uniforms.uLift.value=.7+.5*sin(clock*3+i)});ripple(dt);if(mode==='street'){sources();city(dt);notice(dt);murmurs(dt);beats.notice(dt,ui.mode()==='play'&&!passing&&!queue.length&&!beats.up&&!beats.dancing&&!hushed_)}
    if(playing&&beats.up){hot=null;ui.prompt(beats.up.phase==='look'?'Lower the card':'')}else if(playing&&!beats.dancing){const h=beats.up||beats.dancing||hushed_||hold||rung||dial||flight?null:nearest();if(h!==hot||h&&h.label!==hot?.shown){hot=h;if(h)h.shown=h.label;ui.prompt(h?h.label:'')}}
    if(flight?.in_)flight.lum=mix(1,.62,smooth((flight.v-.08)/.20));const over=!flight&&night?.phase==='over',cold=flight?flight.v:over?0:1,tallness=cam.position.y,only=over||!!flight?.cover;look.silver.value=1;look.own_.value=mix(.85,.22,sat((c.stage-1)/2.5))*smooth((cold-.3)/.5);const bright=flight&&!flight.down?smooth((cold-.16)/.10):smooth((cold-.28)/.30);look.expo.value=(light.g||1)*mix(1.5,2.5+.75*(1-sat(c.stage/4))+(flight&&!flight.down?1.1*smooth((.8-cold)/.3):0),bright);if(flight?.in_&&c.stage===0)look.silver.value=smooth((flight.v-.36)/.27);if(flight?.in_){const v=flight.v,night_=2.5+.75*(1-sat(c.stage/4));look.expo.value=(light.g||1)*mix(1.22,night_*(1+1.25*(1-smooth((v-.42)/.24))),smooth(v/.07))}board.u.uLum.value=(flight?.in_?1.22*flight.lum:flight?.out?mix(.5,1.2,smooth(flight.t/flight.s)):1.5)*.80/look.expo.value;board.base.material.depthWrite=!!flight?.in_&&!!flight.cover;look.bloom.value=mix(.02,.085,smooth((cold-.3)/.5));board.u.uTime.value=clock;
    for(const p of folk.people)p.hidden=tallness>70||!!p.hidden_;if(ui.mode()==='dialogue'&&!night&&hypot(H.x-cam.position.x,H.z-cam.position.z)<.72)hero.hidden=true;if(beats.up){hero.hidden=true;piet.hidden=true}art.group.visible=tallness<70&&!c.dawn;
    // As long as only the painting can be seen, only the painting is drawn.
    if(only!==(board.group.parent===front))(only?front:town.scene).add(board.group);if(only){film.aim(flight?.in_?focus:tallness,flight?.in_?9:0,flight?.in_?11:2);film.shoot(front,cam,bare,{mirrored:false});pace(raw);return}
    {const w=heed;w.length=0;w.push([H.x,H.z,.35],[P.x,P.z,.35]);for(const p of folk.people)if(p!==hero&&p!==piet&&onRoad(p.x,p.z))w.push([p.x,p.z,.35]);town.traffic.tick(dt,w,cam.position,q=>{const d=hypot(q.x-H.x,q.z-H.z);if(d<60&&mode==='street')hear().street('honk',0,{vel:.34*sat(1-d/60)**1.4,pan:.7*sin(atan2(q.x-H.x,H.z-q.z)-eye.yaw)})});if(mode==='street')for(const q of town.traffic.list){const d=hypot(q.x-H.x,q.z-H.z);if(d<15&&q.v>2.5&&!(q.seen>clock)){q.seen=clock+9;hear().street('car',0,{vel:.30,pan:.7*sin(atan2(q.x-H.x,H.z-q.z)-eye.yaw),tone:2600});hear().street('splash',hear().time+.35,{vel:.16})}}}
    town.tick(clock,cam,{near:pocket?NEAR_:tallness>60?0:64,budget:pocket?2:5,keep:pocket&&!!flight});if(!flight&&tallness<9)town.probe(renderer,cam.position.x,max(1.7,cam.position.y),cam.position.z);{const soft=reduced()?0:trip?.55:flight?flight.in_?.6*smooth((flight.v-.46)/.10)*(1-smooth((flight.v-.78)/.14)):0:dolly.moving&&!night?.6*sin(PI*dolly.u):0;look.blur.value+=(soft-look.blur.value)*(1-exp(-dt*12));look.blurFrom.value=trip?5.4:0}film.aim(focus,flight?flight.in_&&flight.v>.8?3.4*smooth((flight.v-.8)/.2):0:ui.mode()==='dialogue'||night?7:3.4,flight?2:9);film.shoot(town.scene,cam,town.stuff,{mirrored:tallness<40,before:town.under});pace(raw);
    if((frame.swept=(frame.swept||0)+dt)>1.5){frame.swept=0;for(const p of folk.people)if(p!==hero&&p!==piet&&p.rig.ready&&hypot(p.x-H.x,p.z-H.z)>(pocket?105:130))p.rig.dispose()}
  }
  const heed=[];
  const bare={u:{uEye:{value:new T.Vector3()},uMirrorOn:{value:0},uScreen:{value:new T.Vector2(1,1)},uMirror:{value:null}}};
  // Smooth first: a slower machine gets a slightly coarser grain.
  function pace(raw){if(film.own){if(ui.mode()!=='transit')film.pace(raw);return}if(raw>.4)return;frames++;sum+=raw;if(frames>=45){const f=sum/frames;if(f>.026&&rate>.5){rate=max(.5,rate*.88);ui.density(rate)}else if(f<.0125&&rate<1){rate=min(1,rate*1.06);ui.density(rate)}frames=sum=0}}
  // Nobody stands like a post on a night like this. First you, then him.
  const idle={you:{t:0,next:2.6,act:null,was:''},him:{t:0,next:5,act:null,was:''}};
  function wait(w,p,still,pool,dt){
    if(!still){if(w.act&&p.puppet.act===w.act)p.puppet.act=undefined;w.act=null;w.t=0;w.next=2.2+2*random();return}
    w.t+=dt;if(w.t<w.next)return;if(w.act){if(p.puppet.act===w.act)p.puppet.act=undefined;w.act=null;w.t=0;w.next=1.6+3.2*random();return}
    if(p.puppet.act)return;const l=pool.filter(a=>a!==w.was),a=l[floor(random()*l.length)];w.act=w.was=a;p.puppet.act=a;w.t=0;w.next=spans[a][0]+random()*(spans[a][1]-spans[a][0]);
  }
  function waiting(dt){
    const calm=ui.mode()==='play'&&mode==='street'&&!beats.up&&!beats.dancing&&!beats.going&&!hold&&!rung&&!dial&&!night&&!trip;
    wait(idle.you,hero,calm&&H.speed<.06&&!hero.puppet.sit&&!paved.feel(),['pockets','pockets','scarf','blow'],dt);
    wait(idle.him,piet,calm&&P.v<.05&&!piet.puppet.sit&&!passing,['glasses','measure'],dt);
  }
  // Things he cannot pass without a remark.
  let strolled=0,parted=0,together_=0,walked_=0;
  function notice(dt){
    const d=(x,z)=>hypot(H.x-x,H.z-z),q=d(P.x,P.z);if(P.mode==='walk'&&P.v>.6&&q<5)strolled+=dt;if(q>40)parted+=dt;
    if(!c.seen.run){if(input.run&&H.speed>2)c.seen.run=1;else if(H.speed>1.1&&(walked_+=dt)>16){c.seen.run=1;ui.note(ui.touch?'In a hurry? Push the stick past its edge and you run.':'In a hurry? Hold Shift and you run.',4600)}}
    if(c.stage<1||passing||queue.length)return;if(c.stage<5&&strolled>7&&!mate.staying)aside('road');if(q<9){if(parted>25&&c.stage<5)aside('back');parted=0}if(c.stage===1&&d(-24,-232)<16)aside('enormous');if(d(park.x,park.z)<13)aside('trees',undefined,[park.x,5,park.z]);if(d(-133.3,-72.4)<13)aside('fourth',undefined,[-133.3,3,-72.4]);if(d(doors.cafe.x,doors.cafe.z)<9&&c.stage>2)aside('cafe',undefined,[doors.cafe.x,2.2,doors.cafe.z]);if(H.x>18&&H.z<-60)aside('tower',undefined,[172,36,-108]);if(c.stage>1&&c.q.ruth&&d(-60,-130)<12)aside('puddle');if(c.stage>2&&c.seen.fourth&&d(-72.6,66.8)<13)aside('again');if(c.stage>1&&(together_=H.speed>.9&&P.beside>.6?together_+dt:max(0,together_-dt*3))>45)aside('machine');if(c.stage>3&&d(20,205)<16)aside('night');
  }
  function doAct(){if(night)return press();if(club){if(club.phase==='play')club.game.key?.('Space',true);return}if(mode==='rise'&&flight){flight.t=max(flight.t,flight.s*.9);return}if(mode==='flat'){if(ready)arrive();return}if(mode==='street'&&beats?.dancing)return beats.clap();if(mode==='street'&&beats?.up){if(beats.up.phase==='look')beats.lower();return}if(mode!=='street'||hold||rung||dial||hushed_)return;const h=nearest();if(h){gone=null;h.act()}else ui.note(hint(),4200)}
  // ——— Where to, and a map of it ———
  const target=()=>{if(c.stage===0)return {id:'piet',at:[P.x,P.z]};const b=beats?.target();if(b)return b;if(c.stage<4){const id=clubs[c.stage-1];return {id,at:[doors[id].x,doors[id].z]}}if(c.stage===4)return {id:'square',at:square.easel};return null};
  function hint(){if(c.dawn)return c.n.note?'It is morning. Walk as long as you like.':'A note is pinned where the picture stood.';const b=beats?.hint();if(b)return b;return c.stage===0?'An elderly gentleman with a picture under his arm is waiting on the corner.':c.stage===1?'The red canopy on Seventh Avenue. Down the stairs.':c.stage===2?'South along the avenue, to a narrow door on Tenth Street.':c.stage===3?'Past the square, down West Fourth, over Sixth Avenue. Follow the blue light.':c.stage===4?'Sheridan Square. It is almost midnight.':'Everything is awake. Walk as long as you like.'}
  // Where a promise is kept.
  const purpose=id=>{if(id.startsWith?.('t_'))return beats.purpose(id);const close=(l,r)=>{const q=l.slice().sort((a,b)=>hypot(a[0]-H.x,a[1]-H.z)-hypot(b[0]-H.x,b[1]-H.z))[0];return q&&[q[0],q[1],r]},own=at[id]&&[at[id][0],at[id][1],1.5],left=(l,k)=>l.filter((_,i)=>!c.n[k+i]).map(o=>[o.position.x,o.position.z]);if(c.q[id]!==1)return own;
    return {ruth:()=>close([things.horn],2.7),gus:()=>close([park.general],2.8),dot:()=>close([things.ladder],1.3),sal:()=>close([things.taxi],2.9),loretta:()=>close(things.rails,1.1),clarence:()=>c.n.needles?own:[at.loretta[0],at.loretta[1],1.5],abe:()=>close(left(pages,'page'),.9),tomasz:()=>close(left(bits,'bit'),.9),ferrante:()=>close(quests.ferrante.thanks.filter(q=>!c.n['roll-'+q]).map(q=>at[q]),1.5)}[id]?.()||own};
  const errands=()=>order.filter(id=>c.q[id]===1||c.q[id]===2).map(id=>({id,name:names[id],text:c.q[id]===2?'Back to '+names[id]:quests[id].goal})).concat(beats?.errands()||[]);
  const api={state:c,cam,film,get mode(){return mode},get club(){return club},get ready(){return ready},get band(){return ear},clubs,hero:H,piet:P,get mate(){return mate},get pair(){return pair},get town(){return town},get folk(){return folk},lit:light,dolly,get trip(){return trip},ride,up,closest(){const h=nearest();return h?h.label:null},frame,act:doAct,hint,errands,target,
    get at(){return at},doors,park,square,done,what:things,lost:id=>(id==='abe'?pages:bits).map(o=>[o.position.x,o.position.z]),near(){const a=at.willem;mate.put(a[0]+4,a[1]+7,0)},
    // What the fingers do.
    input(x,y,run){input.x=x;input.y=y;input.run=run},
    drag(dx,dy,w,h){if(club||night||flight)return;if(beats?.up){const k=1.05/min(w,h);beats.up.turn(-dx*k,dy*k);return}eye.idle=0;eye.yaw+=dx*3.1/min(w*1.35,920);eye.pitch=max(-.42,min(.62,eye.pitch+dy*1.7/h))},
    ray(nx,ny){const r=new T.Raycaster();r.setFromCamera({x:nx,y:ny},cam);return r},
    pointer(type,nx,ny){if(!club||club.phase!=='play'||mode!=='club')return false;const r=api.ray(nx,ny);if(type==='down')return !!club.game.down(r);if(type==='move'){club.game.move(r);return true}club.game.up(r);return true},
    tap(nx,ny){if(mode==='rise'||night||mode==='flat')return doAct();if(mode==='street'&&beats?.dancing)return beats.clap();if(mode!=='street'||hold||beats?.up||hushed_)return;const r=api.ray(nx,ny),{origin:o,direction:d}=r.ray;
      // On somebody, or on the ground where one wants to go.
      let best=null,q=.13;places??=things_();for(const p of places){const a=typeof p.at==='function'?p.at():p.at;if(!a||p.when&&!p.when())continue;V.set(a[0],1.15,a[1]).project(cam);if(V.z>1)continue;const e=hypot((V.x-nx)*cam.aspect,V.y-ny);if(e<q&&hypot(a[0]-H.x,a[1]-H.z)<24){q=e;best=a}}if(hot&&best&&hypot(best[0]-H.x,best[1]-H.z)<hot.r+.4)return doAct();
      if(best){const dx=best[0]-H.x,dz=best[1]-H.z,l=hypot(dx,dz);gone={x:best[0]-dx/l*1.25,z:best[1]-dz/l*1.25,t:0,act:true};return}if(d.y<-.01){const t=(o.y-.08)/-d.y;if(t<60)gone={x:o.x+d.x*t,z:o.z+d.z*t,t:0}}},
    key(k,on){if(club){if(club.phase!=='play'||mode!=='club')return false;return !!club.game.key?.(k,on)}if(dial&&on&&(k==='ArrowLeft'||k==='ArrowRight'||k==='KeyA'||k==='KeyD')){dial.v=sat(dial.v+(k==='ArrowLeft'||k==='KeyA'?-.012:.012));ui.dial(dial.v);return true}if(night&&on&&(k==='Space'||k==='Enter'||k==='KeyF')){press();return true}return false},
    pad(i){club?.game.pad?.(i)},leave(){if(!club||club.done)return;if(club.game.leave&&club.phase==='play'&&c.stage===1&&club.game.step<4)return;club.done=true;club.ear.stop(.8)},
    line:spoken,quiet(){line=null},release(){folk?.release?.();talkTo=null},look(yaw){eye.yaw=yaw},
    // Look down the street that leads there.
    ahead(m=9,t=target()){if(!t)return null;const l=t.id==='piet'?[[H.x,H.z],t.at,t.at]:course(H.x,H.z,{...t,open:true}),q=carrot(l,m);return atan2(q[0]-H.x,H.z-q[1])},get beats(){return beats},get paved(){return paved},offers:()=>beats?.offers()||[],follow(){const a=api.ahead();if(a!==null&&mode==='street'){gone=null;eye.yaw=a;ui.note(hint(),4200)}},
    // Chosen on the map: walk there.
    visit(id){if(mode!=='street'||hold||rung||dial)return;const p=id==='square'?[...square.easel.slice(0,2),2.2]:id.startsWith('w_')?[...target().at,.6]:id==='strip'?[...target().at,2]:id==='piet'?[P.x,P.z,2]:doors[id]?[doors[id].x,doors[id].z,1.2]:purpose(id);if(!p)return;tour={at:[p[0],p[1]],r:p[2],open:true,think:0,way:null,rest:0};gone=null;eye.yaw=api.ahead(6,{id,at:tour.at});ui.note(ui.touch?'Steer yourself to stop.':'Any key of your own stops the walk.',2600)},
    go(x,z,yaw=0){if(ready){stand(x,z,yaw);cut=true;dolly.cut();places=null}},route:()=>{const t=target();return t?route(H.x,H.z,t.at[0],t.at[1]):[]},wave,helped,meet,down,midnight,
    // Out of the picture and back to the square, on the first of January.
    depart,descend(){if(!night||flight?.down)return;mode='rise';c.dawn=1;P.mode='set';piet.hidden_=true;beats.dawn(true);keep();for(const p of folk.people)if(p.puppet)p.puppet.act=undefined;flight={t:0,s:9,down:true,then(){mode='street';ui.cinema(false);ui.still(false);night=null;places=null;town.traffic.set(false);P.x=H.x;P.z=H.z-60;trail.length=0;for(let i=0;i<9;i++)trail.push({x:mix(H.x,P.x,i/8),z:mix(H.z,P.z,i/8)});ui.heading('New York · 1 January 1944');later(5,()=>hear().stop(4));later(4,()=>ui.note(hint(),5200))}}},
    dispose(){ended=true;band.silence();club?.dispose();if(folk)for(const p of folk.people)p.rig.dispose();const drop=o=>{o.geometry?.dispose?.();for(const m of [o.material].flat())m?.dispose?.()};town?.scene.traverse(drop);front.traverse(drop);film.dispose();for(const t of [kit?.surfaces?.colour,kit?.surfaces?.relief,kit?.signs,...Object.values(kit?.show||{}),town?.lamps.tex,town?.lamps.grid])t?.dispose?.();board.dispose()}};
  api.loading=load();return api;
}
