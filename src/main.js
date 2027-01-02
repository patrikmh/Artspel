import {prefs,setPref,loadPrefs,dress} from './prefs.js';
import {dressScreens,part,write,anew} from './scenery.js';
import {stretchCanvas} from './duk.js';
import {portrait,sitter} from './visages.js';
import {frameSpeaker} from './nocturne.js';
import {cargo} from './cargo.js';
import {makeRelease} from './release.js';
import {margins} from './margins.js';
import {assetURL,roomy} from './assets.js';
import {inPool,pondPose,pondWalk} from './flight.js';
import {heronHint} from './plumePage.js';
import {makeCity,fresh as freshCity} from './ny/city.js';
import {makeOverlay,cityMap as streetMap} from './ny/ui.js';
import {cityNotes,bindNotes} from './ny/notes.js';
import {plug} from './ny/plug.js';
import {finishWalk,openSketches,readyToWalk,resetWalk} from './promenade.js';
import {makePrint} from './press.js';
import {leaveTrace} from './etude.js';
import {studyView,flowerView,frameGarden} from './loupe.js';
import {walkGarden,walkAbout} from './walk.js';
import {makeTempo,makeSecondWind,paceFor,paceAlong,tempo} from './tempo.js';
import {studies,studyNames,stops,impressions,visit,lightNames,hours,nextLight,missingStudy,missingBloom,beds,approachBloom,pollen,bedViewpoint,beginVisit,swapVisits} from './giverny.js';
import {throwCamera} from './iceStock.js';
import {makeSight} from './sight.js';
import {studyPlaces} from './mirages.js';
import {winterWalk,winterCamera} from './winterWalk.js';
import {readWinter,firstSnow,winterLabel,onIce} from './december.js';
import {makeCoast} from './coast.js';
import {readHour,coastLabel} from './hours.js';
import {hasPortrait,compose,coastLift,coastRoom} from './framing.js';
import {streetLayout} from './streets.js';
import {playPrint} from './playPrint.js';
import {crossing,threshold} from './passage.js';
import {works,slots,slotWorld,slotFor} from './works.js';
import {makeMonet} from './monet.js';
import {makeWinter} from './winter.js';
import {makeBoogie} from './boogie.js';
import {makeDream} from './dream.js';
import {makeTraces,makeDust} from './traces.js';
import {makeLens} from './lens.js';
import {makeGrounding} from './shade.js';
import {attachContemplation} from './contemplation.js';
import {closeup} from './closeup.js';
import {makeGuide,lesson,excursions} from './guide.js';
import {makeLandmarks} from './landmarks.js';
import {readScore,stationList,instruments,validHue} from './score.js';
import {makeScoreView} from './scoreView.js';
import {worldBounds,makeRoute,waypointRadius} from './path.js';
import * as T from 'three';
import {makeRaster} from './software.js';
import {makeMuseum} from './museum.js';
import {makeValley} from './valley.js';
import {makeFigure} from './figure.js';
import {makeNotice} from './notice.js';
import {bilingual,phrases} from './phrases.js';
import {makeUnfinished} from './unfinished.js';
import {hallEnd} from './enfilade.js';
import {edge} from './soundscape.js';
import {makeTownsfolk,syllables} from './townsfolk.js';
import {makePeople} from './provence/bodies.js';
import {embody} from './provence/hero.js';
import {makeWetPaint} from './wetpaint.js';
import {makeStrokeCat} from './strokecat.js';
import {voices,cast,wellkeeper,pickers} from './cast.js';
import {replies,farewells,tones} from './conversations.js';
import {talks,partings,askable} from './talks.js';
import {mornings,greeting,roofs,awake,everybody,nightly} from './mornings.js';
import * as film from './sunrise.js';
import {makeReverie,makeRelics,relics} from './reveries.js';
import {makeMemory} from './memory.js';
import {sketchTo} from './drawings.js';
import {asides,scenes,memories,drawings} from './kinship.js';
import {makeYellowHouse,makeGoldenEdge} from './yellowhouse.js';
import {makeSound} from './audio.js';
import {starrySky,shadow,shine,clamp,artObject,details,texture,canvas} from './objects.js';
import {studio} from './practice.js';
import {initPainting} from './paint.js';
import {initBook,openPaintings} from './journal.js';
import {goal,hint,story,near,signed,here,places,trips,hasStudy,hang,unhang,missing,complete,morning} from './story.js';
const $=id=>document.getElementById(id);
const {abs,min,max,sin,cos,hypot,PI,atan2,exp}=Math, TAU=2*PI;
const interactiveTouch=matchMedia('(pointer:coarse)').matches;
const noop=()=>{},key='efterbild-01-2026',base={x:0,z:6.4,yaw:0,world:0,changes:0,art:[]};
let lens,ground,landmarks,guide;
dressScreens();
const dust=makeDust(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let mode='cover',started=false,ready=false,haveSave=false,scene,stage,renderer,museum,valley,hero,echo,contact,sky,objTick,draw,showBook,act,hasEntries=false;
loadPrefs();stretchCanvas();dress();
const s=structuredClone(base);
try{const data=JSON.parse(localStorage.getItem(key));if(data&&Array.isArray(data.art)&&Number.isFinite(data.z)&&Number.isFinite(data.x)){Object.assign(s,data);haveSave=true}}catch{}
const studios=[],images=[];
s.discoveries??={};s.hue=validHue(s.hue)?s.hue:2;
s.hour=readHour(s.hour,s.discoveries[5]);s.discoveries[5]=s.hour.phase===5;
s.score=readScore(s.score);s.discoveries[4]=s.score.progress===4;
s.winter=readWinter(s.winter,s.discoveries[3]);
s.discoveries[3]=!!s.winter.end;
s.giverny??={};
if(!works[s.world])Object.assign(s,{world:0,x:0,z:6.4,yaw:0});
const sound=makeSound(),cam=new T.PerspectiveCamera(54,1,.05,580),museumScene=new T.Scene(),villageScene=new T.Scene(),gallery=[];
const detailView=closeup();
const keys=new Set(),stick={x:0,y:0,id:null},drag={id:null},view=$('stage'),veil=$('veil'),fx=veil.getContext('2d');
let oilPrint,relight=false,hourTimer;
function compare(e){
  if(outlook)return false;
  if(mode!=='play'||s.world!==2||cam.userData.still!==1)return false;
  if(e.type==='keydown')return !e.altKey&&!e.ctrlKey&&!e.metaKey&&/^(KeyL|Digit[1-4])$/.test(e.code);
  return e.type==='pointerdown'&&e.pointerType==='touch'&&view.contains(e.target)&&
     (e.clientX<innerWidth*.26||e.clientX>innerWidth*.74)&&drag.id===null;
}
const canvasRest=attachContemplation($('hud'),view,compare);
let reachStarted=-Infinity;
const mod=(a,b)=>a+atan2(sin(b-a),cos(b-a)),mix=(a,b,t)=>a+(b-a)*t,distance=(x,z)=>hypot(s.x-x,s.z-z);
let trying=false,town,wet,cat,unfinished,neighbour=null,heroSays=null,vincentSpeech=null,strolled=false,yaw=s.yaw||0,pitch=0,facing=yaw,speed=0,moveX=0,moveZ=0,stalled=0,eye=false,held=0,closed=0,travel=null,hot=null,walkTo=null,aim=null,prompt='',atStart=0,resolution=1,dialogueDone=null,dialog=[],dpos=0,elapsed=0,sceneTime=0,indicator=null,bookPage=0;
let pauseReturn='cover',press=null,noteTimer,locTimer,confirmReset=false,startedTime,coverFirst=true;
const sight=makeSight({s,save,show,back,sound,point,wake:delay=>canvasRest.wake(delay)});
const coast=makeCoast({s,show,lines,back,teleport,save,sound,note,near,reduced,panel,pause});
let portraitArt,capeArt,mirageArt;
const music=makeScoreView({s,sound,save,tint:tintPlayer,clearInput,go:follow,book,toggleSound,reduced});
for(let i=0;i<88;i++){
 const c=document.createElementNS('http://www.w3.org/2000/svg','circle');
 for(let [k,v] of Object.entries({cx:Math.random()*1600,cy:Math.random()*820,r:.5+Math.random()*1.8,fill:'#ffeab5'}))c.setAttribute(k,v);
 c.style.animationDelay=-Math.random()*7+'s';$('motes').appendChild(c)
}
const december=winterWalk({s,obstacles:()=>stage.cameraObstacles,people:()=>stage.peopleAt(s.winter),height:(x,z)=>stage.height(x,z),lines,panel,show,back,save,note,sound,teleport,near,cam,
 restore(){moveX=moveZ=0;walkTo=null;pitch=yaw=facing=0;detailView.reset();canvasRest.wake();stage.traces?.clear()}
});
const will=makeTempo(),secondWind=makeSecondWind();let halts=false;
const pondStep=pondWalk(),pondHours=$('pondHours');
let outlook=null,plumePointer=null,hintDepth=0,flightAt=-Infinity,penDown=false,glide=null;
const activeGarden=()=>openSketches(s.giverny);
const atDesk=()=>outlook==='table'&&stage.walks.table.ready(activeGarden(),s.x,s.z);
let deskWasClose=false;
function paletteHours(){
 for(const [i,el] of [...pondHours.children].entries())el.setAttribute('aria-pressed',String(hours[i]===(s.giverny.light??0)))
}
const lookIn=id=>id==='heron'?inPool(s.x,s.z):stage.walks[id]?.inside(s.x,s.z);
// Ease the real camera across the same garden. The animation can be
// interrupted by walking, opening a sketch or changing viewpoints.
function driftToward(){
 if(reduced.matches||mode!=='play'||s.world!==2){glide=null;return}
 glide={eye:cam.position.clone(),q:cam.quaternion.clone(),zoom:cam.zoom,time:0};
 canvasRest.wake(.67)
}
function finishDrift(dt){
 if(!glide)return;
 glide.time+=dt;
 const u=Math.min(1,glide.time/.63);
 if(u===1){glide=null;return}
 const f=(1-u)*(1-u)*(1+2*u);
 cam.position.lerp(glide.eye,f);cam.quaternion.slerp(glide.q,f);
 cam.zoom+=f*(glide.zoom-cam.zoom);
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function gardenFocus(id){
 driftToward();
 const from=outlook;deskWasClose=false;
 outlook=id||null;plumePointer=null;penDown=false;walkTo=null;hintDepth=0;flightAt=-Infinity;
 document.body.classList.toggle('wading',!!id);
 $('pondStrip').hidden=!id;$('daylight').hidden=!!id||s.world!==2;$('loupe').hidden=!!id||s.world!==2;
 $('pondHint').setAttribute('aria-label',id==='heron'?'Clue about the heron':'Clue');
 $('gardenTools').hidden=true;$('openTrail').hidden=true;
 canvasRest.wake();
 if(id){
   clearInput();setLoupe(false);detailView.reset();
   yaw=pitch=0;facing=id==='heron'?atan2(6.3-s.x,s.z-1.8):0;
   paletteHours();pathButton.hidden=true;
   if(!s.noGuide){
     const intro={moment:'A pair of wings just above the surface. Another below it.',pont:'Which of us took the first step?',roses:'The dewdrops mirror the flower beds.',table:'After the rain the pond lay in front of the house.',heron:'Point at the water to walk. Try the light.'};
     const a=activeGarden();
     if(!a.studies?.[id]&&!(id==='heron'&&a.flight?.liberated))note(atDesk()?'Paint your mark on the canvas.':intro[id],3400)
   }
 }else{
   setLoupe(false);note('');
   if(from==='pont')pitch=.07
 }
}
function beginWalk(id){
 if(!id||!stage.walks[id])return;
 if(!readyToWalk(s,id)){
   const next=id==='roses'?missingBloom(s.giverny):missingStudy(s);
   note(id==='roses'?'The butterfly is looking for colour in the beds east and west of the avenue.':
     ({moment:'A pair of wings is missing from the rainwater.',pont:'Nobody is on the mirrored bridge yet.',roses:'A butterfly without colour. I saw it on the avenue.'})[next],4000);
   return
 }
 gardenFocus(id)
}
function helpWalk(){
 if(mode!=='play'||!outlook)return;
 hintDepth=hintDepth%3+1;
 const hintFor=outlook==='heron'?heronHint:stage.walks[outlook].hint;
 note(hintFor(activeGarden(),hintDepth),hintDepth===3?7800:5100)
}
$('pondHint').onclick=helpWalk;
$('openTrail').onclick=()=>{gardenFocus(null);point(goal(s))};
[...pondHours.children].forEach((el,i)=>el.onclick=()=>daylight(hours[i]));
function drawOnEasel(what){
 if(!atDesk())return;
 const a=activeGarden(),table=stage.walks.table;
 if(what==='undo')a.openAir.table.ink.pop();
 else if(what==='clear')a.openAir.table.ink=[];
 else table.stamp(a,what==='water');
 sound.rustle();canvasRest.wake(1.65);save()
}
$('undoGarden').onclick=()=>drawOnEasel('undo');
$('inkWater').onclick=()=>drawOnEasel('water');
$('inkBridge').onclick=()=>drawOnEasel('bridge');
$('leaveDesk').onclick=()=>gardenFocus(null);
function penUp(){
 if(!penDown)return;
 penDown=false;
 const list=s.giverny.openAir?.table?.ink;
 if(list?.at(-1)?.length<2)list.pop();
 canvasRest.wake(1.4);save()
}
function wadeAt(e,start=false){
 const r=new T.Raycaster(),rect=view.getBoundingClientRect();
 r.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},cam);
 if(outlook!=='heron'){
   const walk=stage.walks[outlook],a=activeGarden();
   if(atDesk()){
     if(glide)return;
     if(!start&&!penDown)return;
     walkTo=null;
     if(walk.pen(a,r.ray,start)){
       penDown=true;sound.bristle(.43,0);canvasRest.wake(1.3)
     }
     return
   }
   const point=walk.point(r.ray,a);
   if(point)walkTo=point;
   return
 }
 const {origin,direction}=r.ray;
 if(direction.y>-.005)return;
 const p=r.ray.at(-origin.y/direction.y,new T.Vector3());
 if(hypot(p.x-6.3,p.z-3.08)<.95&&!s.giverny.flight?.liberated){p.x=6.3;p.z=2.7}
 walkTo={x:clamp(p.x,1.35,11.25),z:clamp(p.z,0,8.35)}
}
function waterStep(dt){
 const leaving=outlook&&!lookIn(outlook);
 if(leaving)gardenFocus(null);
 const event=pondStep(s.giverny,s.x,s.z,speed,dt,!walkTo?.id);
 if(!event)return;
 if(event!=='pale')hintDepth=0;
 if(event==='flight'){
    if(!outlook)gardenFocus('heron');
    note('');flightAt=reduced.matches?-Infinity:sceneTime;
    canvasRest.wake(reduced.matches?1.5:9.75);
    stage.ripples.strike(6.3,1.8,.87);sound.rustle();
 }else if(event!=='washed'){
   const tips={blue:'Blue follows me.',coral:'A streak of coral red.',pale:'The colour lingers here, but it does not hold.',fixed:'The first trace is still there.',wings:'Both colours are still there. The mirror trembles.'};
   if(!s.noGuide)note(tips[event],event==='wings'?3450:2450);
   if(event!=='pale'){stage.ripples.strike(s.x,s.z,.51);sound.drop(({blue:4,coral:7,fixed:9,wings:11})[event])}
 }else if(leaving&&!s.noGuide)note('The wet trace dissolved.',2100);
 save()
}
function walkEvent(id,event){
 if(!event)return;
 if(event.result){
   if(!finishWalk(s,id,event.result))return;
   sound.drop(10);canvasRest.wake(reduced.matches?1.8:4.2);
   if(id==='moment'){reachStarted=sceneTime;stage.ripples.strike(-2.7,3,.68)}
   if(id==='table'){sound.rustle();penDown=false}
 }else sound.drop(id==='pont'?5:id==='table'?6:7);
 hintDepth=0;
 if(event.note&&!s.noGuide)note(event.note,event.result?3950:2880);
 save()
}
function gardenStep(dt){
 waterStep(dt);
 // Pathfinding is a guide. Passing a motif on the way somewhere else
 // must never solve it. Walking and pointing both use these world steps.
 if(walkTo?.id||eye||penDown)return;
 const a=activeGarden();
 for(const id of studies){
   const walk=stage.walks[id];
   const event=walk.step(a,{x:s.x,z:s.z,speed,dt,active:outlook===id});
   if(event)walkEvent(id,event)
 }
}
function signHere(){
 const a=activeGarden(),result=stage.walks.table.sign(a);
 if(!result){note('Draw straight on the canvas, or choose a mark for the bridge or the water.');return}
 walkEvent('table',{result,note:result.water?'My mark is moving in the water.':'My mark stayed on the bridge.'})
}
function walkControls(){
 const desk=atDesk(),a=activeGarden(),done=outlook&&outlook!=='heron'&&a.studies?.[outlook];
 $('gardenTools').hidden=!desk;
 if(desk)$('undoGarden').disabled=!a.openAir.table.ink.length;
 const next=$('openTrail'),id=goal(s);
 next.hidden=!done||s.noGuide||id==='gate';
 if(!next.hidden&&next.dataset.place!==id){
   next.dataset.place=id;
   next.textContent='Go to '+(id==='roses'?'Grande Allée':stops[id].toLowerCase())
 }
}
function save(){
 if(!started||travel)return;
 s.yaw=yaw;
 try{localStorage.setItem(key,JSON.stringify(s))}catch{if(!s.saveWarned){s.saveWarned=1;note('Storage is full. This journey is kept in the open tab.')}}
}
function note(msg,d=3800){
 if(msg)canvasRest.wake(Math.max(0,d/1000-.82));
 clearTimeout(noteTimer);if(msg)$('note').innerText=msg;$('note').style.opacity=msg?1:0;document.body.classList.toggle('noting',!!msg);noteTimer=setTimeout(()=>{$('note').style.opacity=0;document.body.classList.remove('noting')},d)
}
function heading(t){
 canvasRest.wake(2.9);
 $('location').innerText=t;$('location').style.opacity=1;clearTimeout(locTimer);locTimer=setTimeout(()=>$('location').style.opacity=0,3700)
}
function clearInput(){
 penUp();plumePointer=null;keys.clear();detailView.clear();walkTo=null;aim=null;drag.id=null;stick.id=null;stick.x=stick.y=0;$('joystick').firstElementChild.style.transform='';eye=false;held=0;speed=moveX=moveZ=0
}
let mode_='';
function show(m){
 if(mode==='journal'&&m!==mode)showBook?.stopDuet?.();
 if(outlook&&m!=='play'){penUp();gardenFocus(null)}
 if(m!=='play')glide=null;
 canvasRest.wake();
 mode=m;artStill=false;
 if(m==='transit'||m==='art'||m==='dialogue'||m==='stock'||m==='observe'||m==='frost'){setLoupe(false);detailView.reset();cam.userData.closeView=0}
 document.body.classList.remove('remember');
 if(m!==mode_&&['dialogue','panel','journal'].includes(mode_)&&!(mode_==='panel'&&!started))part($(mode_));mode_=m;
 for(const n of ['cover','dialogue','art','panel','journal'])$(n).hidden=n!==m&&!(n==='cover'&&m==='panel'&&!started);
 $('cover').inert=m==='panel'&&!started;
 $('loupe').hidden=$('daylight').hidden=s.world!==2;
 $('memory').hidden=m!=='memory'&&m!=='sunrise';$('memory').classList.toggle('film',m==='sunrise');document.body.classList.toggle('recalling',!!recall);$('hud').hidden=m!=='play';$('paint').hidden=s.world!==1||!s.vincent;if(s.world===4&&!city)sound.boogiePause(m!=='play'&&m!=='transit');if(city&&m!=='dialogue')city.quiet();document.body.classList.toggle('asking',m==='ask');
 if(m!=='play'){clearInput();note('');if(m!=='transit'){closed=0;fx.clearRect(0,0,veil.width,veil.height)}}
 if(m!=='dialogue')sound.scape.quiet();
 prompt='';$('act').hidden=true
}
function back(){sound.scape.quiet();show(started?'play':'cover');if(started)save()}
function lines(pages,done=null,endText='Continue'){
 if(!pages.length)return;
 $('dialogue').classList.toggle('conversation',!!city||s.world===1&&(!!room||town?.talking||['vincent','boy','woman'].includes(near(s))));
 dialog=answerable(done||room?pages:lingering(pages));dpos=0;dialogueDone=done;show('dialogue');
 $('next').dataset.last=endText;
 renderLine()
}
// Lines in the story that ask for an answer, the first time they are heard.
const openings={'Suppose somebody else held my brush for a while.':'vincent','I’m trying to draw the morning. All I get is his night.':'boy','I can hear my bucket. I can’t see the rope. Could you light the lamp?':'woman'};
const folk=id=>(s.folk??={})[id]??={n:0};
function answerable(pages){
  return pages.map(p=>{const id=s.world===1&&!p[3]&&openings[p[1]];return id&&!folk(id).tone?[...p.slice(0,3),asked(id,replies[id].ask,p[0])]:p});
}
const asked=(id,list,name,on)=>list.map(([text,reply],i)=>({text,pages:()=>[[name,reply,''],askBack(id,name,on)],pick(){folk(id).tone=tones[i];save()}}));
// Then they want to know something about the traveller.
const askBack=(id,name,on)=>[name,talks[id].then[0],'',talks[id].then[1].map(([text,reply],i)=>({text,tone:tones[i],pages:()=>[[name,reply,'',on?.()]],pick(){folk(id).then=i+1;save()}}))];
// And then the traveller asks: two questions at a time, each of them once.
// more is what the villagers have on their own minds.
function ask(id,name,more){
  const m=folk(id),again=()=>ask(id,name,more),left=askable(id,s).filter(q=>!m.asked?.includes(q[2])).slice(0,2),story=more?.();
  if(!left.length&&!story)return undefined;
  const list=left.map(([text,reply,i])=>({text,tone:'curious',pages:()=>[[name,reply,'',again()]],pick(){(m.asked??=[]).push(i);save()}}));
  if(story)list.push({text:farewells[0],tone:'warm',pages(){const p=story();p[p.length-1][3]=again();return p}});
  list.push({text:[farewells[2],...partings][((m.asked?.length||0)+(m.n||0))%3],tone:'warm',leave:true,pages:[]});
  return list;
}
// Vincent, the boy and the woman have time between the steps of the story too.
const settled={Vincent:'vincent','The boy':'boy','The woman by the well':'woman'};
function lingering(pages){
  const end=pages[pages.length-1],id=s.world===1&&!town?.talking&&settled[end[0]],m=id&&folk(id);
  if(!id||end[3]||openings[end[1]]&&!m.tone)return pages;
  if(!m.then)return [...pages,askBack(id,end[0],()=>ask(id,end[0]))];
  const list=ask(id,end[0]);return list?[...pages.slice(0,-1),[...end.slice(0,3),list]]:pages;
}
let advance=0;
function renderLine(){
  const [name,english,translation,answers]=dialog[dpos],mine=name==='You',box=$('answers');clearTimeout(advance);lineAt=elapsed;
  {const w=mine?'You':name;if($('speaker').innerText!==w)anew($('speaker'));$('speaker').innerText=w}likeness(name);box.dataset.count=answers?.length||0;write($('quote'),english);$('translation').innerText=english?'':translation;
  $('dialogue').classList.toggle('mine',mine);sheetAge=0;
  $('lines').scrollTop=0;
  // One at a time. Whoever is answered in the middle of a sentence stops there:
  // the voice, the lips and the hands.
  if(s.world===1){sound.scape.quiet();town?.hush();if(vincentSpeech){objTick.mouth[vincentSpeech.who]=undefined;vincentSpeech=null}}
  if(s.world===1&&english){
    if(mine){sound.speak(voices.hero,english,1);advance=setTimeout(()=>mode==='dialogue'&&next(),1000*(sound.scape.seconds(voices.hero,english)||1.4)+260)}
    else if(town?.talking)town.line(english);else if(voices[name])vincentSpeech={who:name,t:0,line:sound.speak(voices[name],english)};
    else if(room){const who=cast.find(c=>c.short===name);if(who)sound.speak(who.voice,english)}
  }
  if(city&&english){city.line(name,english);if(mine)advance=setTimeout(()=>mode==='dialogue'&&next(),1000+english.length*30)}
  coast.page(dpos===dialog.length-1);
  box.replaceChildren();box.hidden=!answers;$('next').hidden=!!answers||mine;
  if(!english&&dialog[dpos][4]){$('next').hidden=true;advance=setTimeout(()=>mode==='dialogue'&&next(),dialog[dpos][4])}
  if(answers)for(const a of answers){const b=document.createElement('button');b.innerHTML='<i></i><span></span>';b.firstChild.textContent=answers.indexOf(a)+1;b.lastChild.textContent=a.text;b.style.setProperty('--k',answers.indexOf(a));if(a.leave)b.className='leave';b.onclick=e=>{e.stopPropagation();lastTone=a.tone||tones[answers.indexOf(a)];answeredAt=elapsed;reply(a)};box.append(b)}
  // Only the last page has something to press. Before that, anywhere will do.
  const end=dpos===dialog.length-1,plain=!end||$('next').dataset.last==='Continue';
  $('next').innerText=end?$('next').dataset.last:'Next';$('next').classList.toggle('more',plain);
}
// The face beside the words. The same painter, the same colours as out there.
let faced='';
function likeness(name){
 const sitting=s.world===1&&name&&valley?.people?.sitting(room&&name==='Vincent'?'winter':name),key=name+s.world+!!city+!!sitting+!!room,c=$('likeness');if(key===faced)return;faced=key;
 // In New York the face itself is there, as large as life.
 c.hidden=!name||!!city||!portrait(c,name,{sitting,back:[0x7c2f2c,0x1f4fa3,0x2f6d64,0x6d7f86,0x1b2350,0x96551c][s.world]});
 $('dialogue').classList.toggle('nameless',c.hidden&&!!name)
}
$('dialogue').addEventListener('click',e=>{
 if(e.target.closest('button')||!$('keepLetter').hidden||elapsed-lineAt<.12)return;
 // A drag through a long page is reading, not agreeing.
 if($('lines').scrollHeight>$('lines').clientHeight+4&&$('lines').contains(e.target)&&$('lines').scrollTop+$('lines').clientHeight<$('lines').scrollHeight-6)return;
 if(!$('next').hidden)next()
});
function reply(a){
  if(mode!=='dialogue'||!a)return;a.pick?.();
  dialog.splice(dpos+1,0,['You',a.text,''],...(typeof a.pages==='function'?a.pages():a.pages||[]));next(true);
}
addEventListener('keydown',e=>{const list=mode==='dialogue'&&dialog[dpos]?.[3];if(list&&/^[1-4]$/.test(e.key)&&list[e.key-1]){e.preventDefault();$('answers').children[e.key-1]?.click()}});
// How much of the morning has been painted. It comes once, after the last
// picture with the boy, and stays for as long as one wants it to.
let lightNow=null,reel=null,dawnWait=0;
function daylit(dt){
  // Whoever finished the night before there was a morning gets to see it come, once.
  const goal=morning(s)&&s.dawned?1:0;if(lightNow===null)lightNow=goal;
  if(morning(s)&&!s.dawned&&!reel&&mode==='play'&&!travel&&!room){dawnWait+=dt;if(dawnWait>2.4)firstMorning()}else dawnWait=0;
  if(reel)lightNow=max(lightNow,film.light(reel.t));else lightNow+=Math.sign(goal-lightNow)*min(abs(goal-lightNow),dt/(goal?9:5));
  return lightNow;
}
// The film of the first morning: see sunrise.js for what happens when.
function firstMorning(done){
  if(reel||s.world!==1){done?.();return}
  s.nightAgain=false;s.dawned=true;dawnWait=0;save();if(!lens){back();note(film.card.text,7000);done?.();return}
  const wash=$('wash');wash.classList.add('on');show('transit');clearInput();
  setTimeout(()=>{
    teleport(...film.spot);lightNow=0;reel={t:0,cue:0,done};lean.on=true;lean.u=1;
    $('memSay').hidden=$('memTip').hidden=$('memCard').hidden=$('memSkip').hidden=true;$('memSkip').textContent='Skip';
    show('sunrise');setTimeout(()=>wash.classList.remove('on'),160);
  },820);
}
function playReel(dt){
  const R=reel,q=objTick.mouth,him=film.himself(R.t+=dt);
  q.act=him.act;q.mood=him.mood;q.dawn=him.turn;q.glee=film.glee(R.t);
  const cue=film.cues[R.cue];
  if(cue&&R.t>=cue[0]){
    R.cue++;const [,who,text]=cue;vincentSpeech={who,t:0,line:sound.speak(voices[who],text,1)};
    R.until=R.t+max(2.6,(sound.scape.seconds(voices[who],text)||1+text.length*.06)+1.1);
    $('memSay').children[0].textContent=who;$('memSay').children[1].textContent=text;$('memSay').hidden=false;
  }
  if(R.until&&R.t>R.until){R.until=0;$('memSay').hidden=true}
  if(R.t>5.2&&!R.cock){R.cock=1;sound.scape.hit('rooster',{volume:.42,pan:-.45})}
  if(R.t>film.cuts[3]+3.6&&R.cock<2){R.cock=2;sound.scape.hit('rooster',{volume:.2,pan:.5,rate:1.08,tone:2600})}
  if(R.t>3)$('memSkip').hidden=false;
  if(R.t>film.card.at&&!R.card){R.card=true;const c=$('memCard').children;c[0].textContent=film.card.title;c[1].textContent=film.card.text;c[2].textContent='';$('memSketch').hidden=true;$('memCard').hidden=false}
  if(R.t>film.length)cutReel();
}
function cutReel(){
  if(!reel)return;const {done}=reel;reel=null;lightNow=1;const q=objTick.mouth;q.act=q.mood=undefined;q.glee=0;
  show('play');canvasRest.wake(4);save();done?.();
  setTimeout(()=>{if(mode==='play'&&s.world===1){heroSay(roofs);$('caption').classList.add('on')}},1500);
}
// The room behind the painting. It is built the first time somebody goes there.
// The picture boils while you walk into it and holds its breath when you reach
// the man who paints it. If you have met him already it settles by itself.
let arrival=null;
function settleIn(dt){
  if(!arrival||s.world!==1){cam.userData.arrive=0;return}
  arrival.t+=dt;const d=hypot(s.x+3,s.z-15),near=clamp((d-2.9)/(arrival.from-2.9)),left=Math.min(near,clamp(1-arrival.t/(arrival.first&&!s.vincent&&mode!=='dialogue'?9:4)));
  arrival.left=Math.min(arrival.left,left);cam.userData.arrive+=(arrival.left*arrival.left*(3-2*arrival.left)-(cam.userData.arrive||=0))*(1-Math.exp(-6*dt));if(arrival.left<=0&&cam.userData.arrive<.003)arrival=null;
}
let lineAt=0,lastTone,answeredAt=-99;
// Everything the person opposite needs in order to act.
function stageLine(site){
  if(mode!=='dialogue'||!dialog[dpos])return null;const [name,text,,answers]=dialog[dpos],mine=name==='You',who=voices[name]||cast.find(c=>c.short===name)?.voice,seconds=text&&who&&!mine?sound.scape.seconds(who,text)||0:0,age=elapsed-lineAt;
  return {site,line:dpos,last:dpos===dialog.length-1,voice:name,text,mine,seconds,long:mine&&text?sound.scape.seconds(voices.hero,text)||0:0,age,waiting:!!answers&&age>(seconds||2.5)+.3,tone:lastTone,heard:elapsed-answeredAt};
}
let house=null,room=null,golden=null,atEdge=false,lost=null,atLost=null;
function reverie(build,name,R,back){
  if(room)return;const wash=$('wash');wash.classList.add('on');sound.portal();sound.scape.sting('found',.7);clearInput();
  setTimeout(()=>{
    house=build();room={t:0};const V=R.room,tell=q=>[name,q,''],at=V.length>3?2:1;
    const pages=[['','','',null,5200],...V.map((q,i)=>i===at?[...tell(q),R.roomAsk.map(([text,reply])=>({text,pages:[tell(reply)]}))]:tell(q))];
    lines(pages,()=>{
      wash.classList.add('on');show('transit');
      setTimeout(()=>{room=null;valley?.people?.lit(null);if(house.passing)release(house.scene);house=null;show('play');lean.on=false;lean.u=1;back();save();wash.classList.remove('on')},800);
    },'Go back');
    // He is there before the curtain goes up.
    const him=house.hands?.body,there=him&&valley?.people?valley.people.gather([him],8000,false):null;setTimeout(()=>Promise.resolve(there).then(()=>wash.classList.remove('on')),120);
  },780);
}
// ——— The memories. A picture seen from the side, that has to be walked through.
let recall=null;const pads={id:null,x:0,x0:0,jump:false};
const memInput={x:0,jump:false,press:false,act:false};
const say4=touch=>({move:touch?'Slide your left thumb to run.':'Run with A and D, or the arrow keys.',jump:touch?'Hold Jump longer to jump higher.':'Jump with space. Hold it longer to jump higher.',
  gas:'Gas in the rock. Keep the lamp covered until you are through.',seats:'Now he does the opposite. Get both of you to a chair, then stand still.',
  cover:touch?'Blue stairs only show in the dark. Tap Lamp to cover the flame.':'Blue stairs only show in the dark. Press E to cover the lamp.',uncover:touch?'Yellow planks need light. Tap Lamp again.':'Yellow planks need light. Press E to uncover the lamp.',
  twin:'The boy copies every step you take.',plate:'A blue plate opens the door at the end of its thread. Doors stop him, but not you.',draft:'Step into the whirl. It carries you up.',still:'Let go of everything. Stand still.'});
function enterMemory(id,done,again=false){
  if(recall)return;$('wash').classList.add('on');show('transit');clearInput();sound.portal();sound.scape.sting('dread',.5);
  setTimeout(()=>{
    s.recall??={};if(!again)s.recall[id]??=0;const m=makeMemory(id,{hero,shine,shadow,people:valley?.people,check:again?0:s.recall[id]||0,reduced:reduced.matches});
    m.know(again?[]:s.drawings?.[id]||[]);
    recall={id,m,done,again,queue:[],line:null,t:0,since:0,at:m.state.check,rate:1,n:0,sum:0,out:0};
    cam.userData.still=cam.userData.portrait=cam.userData.arrive=0;detailView.reset();contact.visible=false;
    $('memTitle').children[0].textContent=memories[id].title;$('memTitle').children[1].textContent=memories[id].place;$('memTitle').classList.add('on');setTimeout(()=>$('memTitle').classList.remove('on'),3400);
    $('memAct').hidden=id!=='coal';$('memAct').textContent='Lamp';$('memSkip').hidden=true;$('memSkip').textContent='Skip this part';$('memSay').hidden=$('memTip').hidden=$('memCard').hidden=true;
    sound.scape.load('s-memories').catch(()=>{});show('memory');last=performance.now();setTimeout(()=>$('wash').classList.remove('on'),120);
  },780);
}
function wakeUp(done){
  if(!recall||recall.out)return;recall.out=1;$('wash').classList.add('on');show('transit');sound.portal();
  setTimeout(()=>{const {m}=recall;m.dispose();recall=null;scene.add(hero.root);hero.root.rotation.y=-facing;cam.userData.portrait=0;resize();show('play');lean.on=false;lean.u=1;save();$('wash').classList.remove('on');done?.()},820);
}
function memoryPause(){
  save();panel('Rest','<p>'+memories[recall.id].title+'. '+memories[recall.id].place+'.</p>',[['Continue',()=>show('memory'),'gold'],
    ['Skip this part',()=>{show('memory');skipPart()}],['Leave the memory',()=>wakeUp()]],()=>show('memory'));
}
function skipPart(){const m=recall.m;m.skip();recall.since=0;$('memSkip').hidden=true;keepPlace()}
function keepPlace(){recall.at=recall.m.state.check;recall.since=0;if(!recall.again){s.recall[recall.id]=recall.at;save()}}
$('memPause').onclick=memoryPause;$('memSkip').onclick=()=>reel?cutReel():skipPart();
const leap=on=>{pads.jump=on;if(on)memInput.press=true;$('memJump').classList.toggle('on',on)};
$('memJump').onpointerdown=e=>{e.preventDefault();$('memJump').setPointerCapture(e.pointerId);leap(true)};$('memJump').onlostpointercapture=()=>leap(false);
$('memAct').onpointerdown=e=>{e.preventDefault();memInput.act=true};
// The left thumb may land anywhere on its own half, and the right one too.
$('memory').onpointerdown=e=>{
  if(e.target.closest('button')||!recall)return;
  if(e.clientX<innerWidth*.5){pads.id=e.pointerId;pads.x0=e.clientX;pads.x=0;$('memory').setPointerCapture(e.pointerId)}
  else{leap(true);pads.right=e.pointerId;$('memory').setPointerCapture(e.pointerId)}
};
$('memory').onpointermove=e=>{if(e.pointerId!==pads.id)return;const d=e.clientX-pads.x0;pads.x=clamp(d/30,-1,1);if(abs(d)>46)pads.x0=e.clientX-Math.sign(d)*46;$('memPad').firstElementChild.style.transform='translateX('+pads.x*38+'px)'};
$('memory').onlostpointercapture=e=>{if(e.pointerId===pads.id){pads.id=null;pads.x=0;$('memPad').firstElementChild.style.transform=''}if(e.pointerId===pads.right){pads.right=null;leap(false)}};
function memoryKey(e){
  const k=e.code;if(e.target.nodeName==='BUTTON'&&(k==='Enter'||k==='Space')&&e.target.matches(':focus-visible'))return;
  if(k==='Space'||k.startsWith('Arrow'))e.preventDefault();if(e.repeat)return;
  if(k==='Escape')return memoryPause();
  if(['Space','ArrowUp','KeyW'].includes(k))memInput.press=true;
  if(['KeyE','KeyF','Enter','ShiftLeft','ArrowDown','KeyS'].includes(k))memInput.act=true;
  keys.add(k);
}
// The air of each place, and what gets louder as one comes nearer.
function around(R,w){
  const x=w.p.x,y=w.p.y,near=(X,r)=>clamp(1-abs(x-X)/r),pan=X=>clamp((X-x)/9,-.7,.7);
  if(R.id==='coal'){const out=clamp((x-73)/9),lift=max(near(78.5,7),near(91.4,6)),gas=R.m.level.gas.reduce((k,g)=>max(k,near((g.x0+g.x1)/2,6)),0);return {mine:[.85*(1-out),0],snowfield:[.8*out,0],cage:[.62*lift,pan(x<85?78.5:91.4)],gas:[.6*gas*(w.covered?.7:1),0]}}
  if(R.id==='chairs')return {arles:[.8,0]};
  const d=R.m.level.drafts[0];return {heights:[.75*(1-.8*w.still),0],updraft:[.85*near((d.x0+d.x1)/2,7)*clamp((y+2)/6),pan((d.x0+d.x1)/2)],birds:[.8*clamp((w.still-.35)*1.6),0]};
}
function memoryFrame(dt,raw){
  const R=recall,{m}=R,talking=mode==='dialogue';if(R.out&&mode!=='transit')return;
  elapsed+=dt;sceneTime+=dt;R.t+=dt;
  const down=(...l)=>l.some(k=>keys.has(k)),free=mode==='memory';
  memInput.x=free?clamp((down('KeyD','ArrowRight')?1:0)-(down('KeyA','ArrowLeft')?1:0)+(abs(pads.x)>.25?Math.sign(pads.x):0),-1,1):0;memInput.jump=free&&(pads.jump||down('Space','ArrowUp','KeyW'));
  if(!free)memInput.press=memInput.act=false;
  const w=m.state;m.mouth.Vincent=sound.scape.level(voices.Vincent)||0;m.mouth['The boy']=sound.scape.level(voices['The boy'])||0;
  if(talking){const [who,text]=dialog[dpos]||[];m.line={...stageLine('memory'),who:who==='You'?'':who,text};m.close=who==='The boy'?[133.5,24.62,3.4]:who==='Vincent'?[136.7,25.12,3.5]:[134.4,24.8,7.2]}
  const events=m.tick(dt,memInput,cam,elapsed);memInput.press=memInput.act=false;
  // ——— what is heard
  const hit=(n,o)=>sound.scape.hit(n,o),plat=R.plat=m.level.plats[w.p.on]||R.plat||{},floor=R.id==='coal'?plat.kind!=='solid'?'wood':w.p.x>80?'snow':'cobble':R.id==='chairs'?plat.chair?'wood':'cobble':plat.kind==='solid'?'grass':'canvas';
  for(const f of hero.footprints)if(w.p.on>=0&&abs(w.p.vx)>.3)sound.scape.footstep({surface:floor,force:.8,pan:f.side?.14:-.14,run:clamp((abs(w.p.vx)-1.8)/2.5)});
  for(const e of events){
    if(e==='j'){hit('cloth',{volume:.3});hit(floor,{volume:.3,rate:1.1})}
    else if(e==='l'){
      sound.scape.footstep({surface:floor,force:.6+1.1*w.p.land});
      // Every star has its own note, and they climb.
      if(plat.kind==='star'||plat.kind==='last'){const n=m.level.plats.indexOf(plat);hit('chime',{volume:.42,vary:0,rate:2**([0,2,4,7,9,12,14,16][n%8]/12)*.84});hit('crumble',{volume:.16,delay:.5})}
    }
    else if(e==='b')hit('spring',{volume:.55});else if(e==='c')hit(w.covered?'shade':'flare',{volume:.55});
    else if(e==='k'){hit('chime',{volume:.4,rate:.75,vary:0});if(R.id!=='sky')hit('flare',{volume:.35,delay:.06});keepPlace()}
    else if(e==='x')hit('firedamp',{volume:.95,vary:.03});
    else if(e==='f'){hit('splat',{volume:.5});R.since++;if(R.since>=3)$('memSkip').hidden=false}
    else if(e==='s'){sound.scape.sting('signed',.7);R.queue.push(...['sky8','sky9'].map(id=>({id,talk:-1,x:w.p.x,t:R.t})))}
    else if(e==='end')R.ending=R.t;
    else if(e[0]==='found'){const [name,fact]=drawings[e[1]],all=(s.drawings??={})[R.id]??=[];if(!all.includes(e[1]))all.push(e[1]);save();sound.scape.sting('found',.6);R.card={until:R.t+9.5};sketchTo($('memSketch'),e[1]);$('memSketch').hidden=false;$('memCard').children[0].textContent=name;$('memCard').children[1].textContent=fact;$('memCard').children[2].textContent=all.length+' of 3 drawings';$('memCard').hidden=false}
    else if(e[0]==='hear')hit(e[1],{volume:e[3]*clamp(1.15-abs(e[2])/15),pan:clamp(e[2]/11,-.8,.8),...e[4]});
    else if(Array.isArray(e)){R.talk=(R.talk||0)+1;
      // Some things cannot wait until somebody else has finished talking.
      if(e[0]==='now'){R.queue.length=0;if(R.line&&R.line.who!==asides[e[1]][0]){sound.scape.quiet();R.line.until=R.t}}
      R.queue.push(...e.slice(1).map(id=>({id,talk:R.talk,x:w.p.x,t:R.t})))}
  }
  if(m.state.check!==R.at)keepPlace();
  if(R.card&&(R.t>R.card.until||talking)){R.card=null;$('memCard').hidden=true}
  if(R.line)R.line.age+=dt;
  // One voice at a time, and nobody talks over the ending. Whoever runs on
  // leaves behind what was not said in time; a conversation once begun is kept.
  while(R.queue.length&&R.queue[0].talk!==R.said&&(abs(w.p.x-R.queue[0].x)>13&&R.t-R.queue[0].t>2.5||R.ending&&R.queue.some(q=>q.talk!==R.queue[0].talk)))R.queue.shift();
  if(!talking){
    if(R.line&&R.t>R.line.until){R.line=null;m.line=null;$('memSay').hidden=true}
    if(!R.line&&R.queue.length&&R.t>1.1){const next0=R.queue.shift(),[who,text]=asides[next0.id];R.said=next0.talk;const voice=who==='You'?voices.hero:voices[who];sound.speak(voice,text,1);const long=sound.scape.seconds(voice,text)||1+text.length*.062;R.line={who,text,seconds:long,age:0,until:R.t+long+.5};m.line=R.line;$('memSay').children[0].textContent=who;$('memSay').children[1].textContent=text;$('memSay').hidden=false}
  }
  const hintNow=free&&R.t>3.6&&!R.ending?say4(interactiveTouch)[m.tip]||'':'';if(hintNow!==R.tip){R.tip=hintNow;$('memTip').textContent=hintNow;$('memTip').hidden=!hintNow}
  if(R.ending&&!R.closed&&R.t>R.ending+(R.id==='sky'?1.2:3.4)&&!R.line&&!R.queue.length){
    R.closed=true;const finish=()=>wakeUp(()=>{if(!R.again)delete s.recall[R.id];if(!R.again)R.done();save()});
    if(R.id==='sky'){m.talkTo=1.8;lines(scenes.ending,finish,'Let the morning come')}else finish();
  }
  sound.update(dt,1,0,0,0,0,null,[],{...soundState(),s:{...s,x:300,z:300},mode:talking?'dialogue':'memory',study:R.id==='sky'&&w.still>.3?'sun':R.id,place:around(R,w)});
  // Smooth first. The paint can be a little coarser on a slow machine.
  if(!renderer.software&&raw<.4&&free){R.n++;R.sum+=raw;if(R.n>=50){const f=R.sum/R.n;if(f>.024&&R.rate>.6){R.rate=max(.6,R.rate*.86);renderer.setPixelRatio(pixelDensity()*R.rate)}R.n=R.sum=0}}
  cam.userData.portrait=talking?.35:0;cam.userData.still=0;
  if(lens)lens(m.scene,cam,1,false);else renderer.render(m.scene,cam);
}
// A visited picture gives its canvases back to the machine.
function release(world){world.traverse(o=>{o.geometry?.dispose();const m=o.material;if(m){m.map?.dispose();m.dispose()}})}
let bedroom=null;
const throughTheGold=()=>reverie(()=>bedroom??=makeYellowHouse({shine,shadow,people:valley?.people}),'Vincent',replies.vincent,()=>{folk('gaspard').found??=1;s.x=-40.6;s.z=20;facing=yaw=PI/2});
const findLost=id=>reverie(()=>Object.assign(makeReverie(id,{shine}),{passing:true}),cast.find(c=>c.id===id).short,replies[id],()=>{folk(id).found??=1;facing=yaw+=PI});
// A chat with a neighbour: something they have on their mind, three ways to
// answer it, and next time they know who is standing there.
// One more who has seen the light. When everybody has, the bell says so.
let countAt=null;
function greeted(){countAt=1}
function tellCount(){
  countAt=null;const n=awake(s);if(!morning(s))return;
  if(n<everybody){note(n+' of '+everybody+' good mornings',3200);return}
  if(s.allAwake)return;s.allAwake=true;save();sound.scape.sting('signed',.8);for(let i=0;i<5;i++)sound.scape.hit('bell',{volume:.5-.05*i,delay:.6+1.9*i,vary:.012});
  note('Everybody is awake. Brother Matthieu rings the bell for it.',7500);
}
function chat(id){
  town.talk(id,s.x,s.z);
  const who=cast.find(c=>c.id===id),m=folk(id),R=replies[id],set=n=>who.talk[n%who.talk.length].map(([en])=>[who.short,en,'']);
  const rest=()=>ask(id,who.short,()=>m.n<who.talk.length&&(()=>{const p=set(m.n++);save();return p}))||farewells.slice(1).map((text,i)=>({text,tone:'warm',leave:!!i,pages:[]}));
  const pages=[];
  // The first time in daylight they have something else to say.
  if(morning(s)&&!m.morning){m.morning=true;pages.push(['You',greeting,''],...mornings[id].map(t=>[who.short,t,'']));const more=rest();pages[pages.length-1][3]=more;greeted(id);save();lines(pages,()=>town.release(),'Goodbye');return}
  if(m.found===1){m.found=2;pages.push([who.short,R.found[0],''])}
  let clue='';const topic=m.n%who.talk.length;
  if(id==='gaspard'&&topic===1&&!m.gold){m.gold=true;clue='Gaspard walked straight west until he hit gold. Perhaps it is still there.'}
  if(relics[id]?.from===topic&&!m.quest&&!m.found){m.quest=true;clue=relics[id].clue}
  if(m.tone&&!m.known){m.known=true;pages.push([who.short,R.again[m.tone==='bold'?1:0],''])}
  pages.push(...set(m.n++));
  pages[pages.length-1][3]=!m.tone?asked(id,R.ask,who.short,rest):!m.then?undefined:rest();
  if(m.tone&&!m.then)pages.push(askBack(id,who.short,rest));
  save();lines(pages,()=>{town.release();if(clue)note(clue,6500)},'Goodbye');
}
function next(forced){
 if(mode!=='dialogue'||dialog[dpos]?.[3]&&forced!==true)return;
 if(++dpos<dialog.length){renderLine();return}
 back();const then=dialogueDone;dialogueDone=null;then?.();
 if(mode==='play'&&s.world===1)$('paint').hidden=!s.vincent
}
$('next').onclick=()=>next();
const hotkeys=interactiveTouch?'Drag with your left thumb to walk. Swipe with your right to look around. Tap a name to interact.':'Walk with WASD or the arrow keys. Drag to look around, or turn with Q and E. Go close and press space to interact.';
function panel(title,body,buttons,go=back){
 show('panel');$('page').innerHTML=(title?'<h2>'+title+'</h2>':'')+body;
 for(let [text,fn,style] of buttons){const b=document.createElement('button');b.textContent=text;b.className=style||'thin';b.onclick=fn;$('page').appendChild(b)}
 $('leave').onclick=go;$('sheet').scrollTop=0
}
const guides=[
 ['Walk up to a painting and straight into it. That is how you choose where to go.','Hold the eye to close your eyes in here. Something changes when you open them.'],
 ['Your left thumb walks, your right looks around. Tap the goal to be shown the way there.','When the brush lights up, there is something to paint. Your strokes become real once you have signed them.','Stand still, and the view turns into a painting. If a puzzle keeps you waiting, the game helps you along.'],
 ['Choose a place on the map and stop there to look. The four colours change the light.','Some things only show when you stand still. The question mark gives you one clue at a time.'],
 ['Tap the clock to wait, or to follow one of the eight villagers.','Out on the ice you can skate and play. Pieter would like to hear about the people you meet.'],
 ['Walk through Greenwich Village on the last night of 1943. The gentleman with the picture under his arm is Piet Mondrian, and his picture has to be ready at midnight.','Three cellars, three ways to make music with him. Each of them gives the city a colour back.','Twelve people could use a hand tonight. Whoever you help will play at midnight. Choose a place on the map to walk there.'],
 ['Choose a view or the Butterfly Ship on the map.','At every view, try the buttons and see what the shadows do. Undo and clues are always there.']
];
function instructions(){
 const keys=interactiveTouch?s.world===4?[]:['A light push on the stick is a stroll. Push it all the way to run.']:['WASD or the arrow keys walk, Shift runs, drag to look around, space acts. H follows the goal, P paints, B opens the book, M the map and Esc the menu.'];
 const flat=s.world===4&&!city?['Walk between Piet’s stations and play what he plays.','Tap the coloured squares in his rhythm. In the last block you answer him with notes of your own.']:null;
 panel('How to play',[...(flat||guides[s.world]),...keys].map(t=>'<p>'+t+'</p>').join(''),[['Back',started?pause:back,'gold']],started?pause:back)
}
function pause(){
 save();
 const repeat=[];
 const walked=Object.entries(memories).filter(([,m])=>s.world===1&&s[m.flag]);
 if(walked.length)repeat.push(['Walk through a memory again',()=>panel('Memories','<p>They stay where he left them.</p>',[...walked.map(([id,m])=>[m.title+' · '+(s.drawings?.[id]?.length||0)+' of 3 drawings',()=>enterMemory(id,()=>{},true)]),['Back',pause,'gold']],pause)]);
 if(s.world===2){
   const id=outlook||studies.find(k=>stage.walks[k].inside(s.x,s.z))||near(s);
   if(studies.includes(id)&&(s.giverny.studies?.[id]||s.giverny.openAir?.[id]||s.giverny.drafts?.[id])){
     repeat.push(['Start over · '+studyNames[id],()=>{resetWalk(s.giverny,id);point(id)}])
   }
 }
 if(s.world===2&&s.giverny.flight?.liberated)repeat.push(['Follow the heron again',()=>{delete s.giverny.flight;point('heron')}]);
 if(s.world===2&&s.giverny.studies&&!s.firstGarden)repeat.push(['New walk in Giverny',()=>{beginVisit(s);back();point('moment')}]);
 if(s.world===2&&s.firstGarden)repeat.push(['Switch to the other walk',()=>{swapVisits(s);back();note(hint(s),3800)}]);

 if(s.world===1&&s.finished&&s.stone){
   repeat.push([s.nightAgain?'Let it be morning':'Let it be night again',()=>{s.nightAgain=!s.nightAgain;back()}]);
   if(morning(s)&&lens)repeat.push(['See the sunrise again',()=>{back();firstMorning()}])
 }
 if(s.world===5)repeat.push(['Replay the minute',coast.restart]);
 if(s.world===4)repeat.push([city?'Begin the night again':'Replay Broadway',restartCity]);
 if(!s.world)repeat.push(['To the middle of the gallery',()=>{teleport(0,6.4,0);back()}]);
 const [title]=s.world===1?[lesson(s,goal(s))[0]]:[s.world?works[s.world].title:'The museum'],use=id=>'<svg viewBox="0 0 32 32" aria-hidden="true"><use href="#'+id+'"/></svg>';
 const ways=[['i-book','Sketchbook',()=>book()],['i-map','Map',()=>book(1)],['i-sound','Settings',settings],['i-pen','How to play',instructions],...(s.world?[['i-star','To the museum',()=>{back();enter()}]]:[])];
 panel('','<div class="rest"><div class="aim"><h2>'+title+'</h2><p>'+hint(s)+'</p></div><div class="ways">'+ways.map(([icon,name],i)=>'<button class="thin" data-way="'+i+'">'+use(icon)+name+'</button>').join('')+'</div>'+(repeat.length?'<div class="more">'+repeat.map(([name],i)=>'<button data-again="'+i+'">'+name+'</button>').join('')+'</div>':'')+'</div>',[]);
 const go=document.createElement('button');go.className='gold';go.textContent='Continue';go.onclick=back;document.querySelector('.rest .aim').append(go);
 for(const b of document.querySelectorAll('[data-way]'))b.onclick=ways[b.dataset.way][2];
 for(const b of document.querySelectorAll('[data-again]'))b.onclick=repeat[b.dataset.again][1];
}
// Everything one sets once. Sound first: a wet evening on the bus is not a
// dark room at home.
function settings(keep){
 const names={voices:'Voices',music:'Music',sounds:'Sounds'},now=sound.scape.mix(),top=keep?.top??0;
 const line=(label,control)=>'<div class="line"><span>'+label+'</span>'+control+'</div>';
 const range=(id,label,v,min,max,step)=>line(label,`<input id="${id}" aria-label="${label}" type="range" min="${min}" max="${max}" step="${step}" value="${v}">`);
 const pick=(key,label,list,value)=>line(label,'<div class="pick" role="group" aria-label="'+label+'">'+list.map(([v,t])=>`<button class="thin" data-set="${key}" data-value="${v}" aria-pressed="${String(v)===String(value)}">${t}</button>`).join('')+'</div>');
 const onoff=[[true,'On'],[false,'Off']];
 panel('Settings','<div class="prefs"><h3>Sound</h3>'+Object.entries(names).map(([k,t])=>range('mix-'+k,t,Math.round(now[k]*100),0,100,5)).join('')+pick('sound','All sound',onoff,sound.enabled)+
  '<h3>Reading</h3>'+pick('text','Text size',[[0,'Small'],[1,'Normal'],[2,'Large']],prefs.text)+pick('captions','Subtitles for passers-by',onoff,prefs.captions)+
  '<h3>Hands</h3>'+range('look','Look speed',prefs.look,.4,2,.1)+pick('left','Walk with',[[false,'Left thumb'],[true,'Right thumb']],prefs.left)+
  '<h3>Picture</h3>'+pick('quality','Detail',[['light','Light'],['auto','Auto'],['high','High']],prefs.quality)+pick('calm','Less movement',onoff,prefs.calm)+pick('stills','Painting when I stand still',onoff,!s.keepMoving)+
  (s.world===1||s.world===5?pick('guide','Show the way',onoff,s.world===5?!s.hideHours:!s.noGuide):'')+
  '<div class="foot"><button class="thin" id="about">About the work</button><button class="thin" id="again">Start over</button></div></div>',[['Back',started?pause:back,'gold']],started?pause:back);
 const fill=f=>f.style.setProperty('--fill',100*(f.value-f.min)/(f.max-f.min)+'%');
 for(const f of document.querySelectorAll('.prefs input'))fill(f);
 for(const k in names){const f=$('mix-'+k);f.oninput=()=>{fill(f);sound.scape.mix(k,f.value/100)};f.onchange=()=>{try{localStorage.setItem(key+'-mix',JSON.stringify(sound.scape.mix()))}catch{}if(k==='voices')sound.speak(voices.hero,'I trace.',1);else if(k==='sounds')sound.scape.hit('bell',{volume:.5})}}
 $('look').oninput=e=>{fill(e.target);setPref('look',+e.target.value)};
 for(const b of document.querySelectorAll('[data-set]'))b.onclick=()=>{
   const k=b.dataset.set,v=b.dataset.value,on=v==='true';
   if(k==='sound'){if(sound.enabled!==on)toggleSound()}
   else if(k==='stills')s.keepMoving=!on;
   else if(k==='guide'){if(s.world===5)s.hideHours=!on;else s.noGuide=!on}
   else setPref(k,k==='text'?+v:k==='quality'?v:on);
   if(k==='quality')resize();
   const at={top:$('sheet').scrollTop};settings(at);$('sheet').scrollTop=at.top;
   document.querySelector(`[data-set="${k}"][data-value="${v}"]`)?.focus({preventScroll:true})
 };
 $('about').onclick=credits;$('again').onclick=resetRequest;$('sheet').scrollTop=top
}
function credits(){panel('About the work','<p>Five paintings. Five playable worlds. The meetings with Vincent, the villagers, Pieter, Piet and Dalí are fictional. Every line was written for the game.</p><p>The Starry Night and Self-Portrait by Vincent van Gogh. Water Lilies by Claude Monet. The Hunters in the Snow by Pieter Bruegel the Elder. Broadway Boogie Woogie by Piet Mondrian. The Persistence of Memory by Salvador Dalí. Reproductions from Wikimedia Commons. Dalí’s motif is shown as a rendering from the game. The worlds are free interpretations.</p><p>Voices and sounds · ElevenLabs<br>Instruments · Versilian Studios, VSCO 2 and VCSL<br>The walk · mocap.cs.cmu.edu, funded by NSF EIA-0196217<br>Typography · Cormorant Garamond<br>3D · Three.js</p>',[['Back',settings,'gold']],settings)}
function restartCity(){
 if(city)return panel('Begin the night again?','<p>It becomes nine o’clock, and grey. What you helped people with tonight is forgotten.</p>',[['Keep my night',pause,'gold'],['Begin again',()=>{s.city=freshCity();s.discoveries[4]=false;back();switchScene()}]],pause);
 panel('Replay Broadway?','<p>You start again at the Yellow Square. Only your notes, steps and duet in the sketchbook are replaced.</p>',
 [['Keep my journey',pause,'gold'],['Replay Broadway',()=>{
   s.score=readScore();s.discoveries[4]=false;s.hue=2;teleport(0,0,0);
   tintPlayer();music.enter();sceneTime=0;back()
 }]],pause)
}
function resetRequest(){
 const go=settings;
 panel('Start over?','<p>Your sketches, paintings and progress in this browser will be erased.</p>',[['Keep my game',go,'gold'],['Erase and start over',()=>{
   started=false; // Prevent pagehide and visibilitychange from saving the old journey again.
   try{localStorage.removeItem(key)}catch{}
   location.reload()
 }]],go)
}
// No page to read at the end. It gets light.
function ending(){if(morning(s))firstMorning();else{back();note(hint(s),5200)}}
function toggleSound(){const on=sound.toggle();document.querySelectorAll('.sound').forEach(e=>{e.classList.toggle('off',!on);e.setAttribute('aria-label',on?'Turn sound off':'Turn sound on')})}
try{for(const [k,v] of Object.entries(JSON.parse(localStorage.getItem(key+'-mix'))||{}))sound.scape.mix(k,v)}catch{}
document.querySelector('.sound').onclick=toggleSound;$('menu').onclick=pause;
function book(page=0){
 if(!started||travel)return;
 sound.rustle();show('journal');bookPage=page;showBook(page)
}
$('book').onclick=()=>book();
function point(id){
 if(city){back();city.visit(id);return}
 if(s.world===3&&s.winter.skating)december.stopSkating();
 if(!here(s)[id])return;
 back();const [x,z,title]=here(s)[id];yaw=atan2(x-s.x,s.z-z);pitch=0;facing=yaw;
 if(s.world===5){
   if(near(s)===id)doAction();
   else walkTo=route(id,id!=='gate');
   return
 }
 if(s.world===1&&(excursions[id]||id==='grove')&&s.vincent){
  if(near(s)===id)doAction();
  else walkTo=route(id,true);
  return
 }
 if(s.world===3){
   if(near(s)===id)doAction();
   else walkTo=route(id,id!=='gate');
   return
 }
 if(s.world===2&&(id==='heron'||studies.includes(id))){
   if(lookIn(id))return id==='heron'?gardenFocus(id):beginWalk(id);
   walkTo=route(id,true);note(stops[id],1600);
   return
 }
 if(near(s)!==id)walkTo=route(id,false);
 if(s.world!==1)note(s.world===2?stops[id]:title,1600)
}
const pathButton=$('pathButton');
$('mapButton').onclick=()=>book(1);
function follow(){
 if(city){if(mode==='play'&&!travel)city.follow();return}
 if(outlook)return helpWalk();
 if(s.world===3&&mode==='play'&&!travel&&!eye){
   if(s.winter.skating)return;
   if(walkTo?.id){walkTo=null;moveX=moveZ=0;return}
   point(goal(s));return
 }
 if(mode!=='play'||(s.world!==1&&s.world!==2&&s.world!==4&&s.world!==5)||travel||eye)return;
 if(walkTo?.id){walkTo=null;moveX=moveZ=0;return}
 const key=goal(s);
 if(s.world===5&&key==='doors')return book(1);
 if(s.world===4||s.world===5){
   if(near(s)===key)return doAction();
   walkTo=route(key,key!=='gate');return
 }
 if(key==='book')return book(2);
 if(key==='gate')return book(1);
 if(s.world===2&&beds[near(s)]&&!pollen(s.giverny).includes(beds[near(s)].ink))return doAction();
 if(near(s)===key)return doAction();
 point(key)
}
pathButton.onclick=follow;
let lastTip='';
function gardenWay(){
   if(outlook){walkControls();pathButton.hidden=true;return}
   const walk=walkTo?.id,id=walk||goal(s);
   // Keep the focus on an unpicked bud when the hour changes.
   const byRose=beds[hot]&&!pollen(s.giverny).includes(beds[hot].ink);
   pathButton.hidden=mode!=='play'||s.noGuide||eye||cam.userData.loupe&&!walk||!walk&&(byRose||near(s)===id||id==='gate');
   if(pathButton.hidden)return;
   const text=stops[id],action=walk?'Stay':'Walk there';
   if(lastTip!==text+action){
     lastTip=text+action;
     $('pathTitle').textContent=text;$('pathAction').textContent=action;
     pathButton.classList.toggle('walking',!!walk);
     pathButton.setAttribute('aria-label',walk?'Stay':'Go to '+text);
   }
   $('pathRange').textContent=Math.ceil(distance(...here(s)[id]))+' m';
}
function daylight(hour=nextLight(s.giverny.light)){
 if(mode!=='play'||s.world!==2)return;
 s.giverny.light=hour;
 if(outlook){paletteHours();canvasRest.wake(1.05)}
 relight=true;
 if(cam.userData.still!==1)note(lightNames[hour],1350);
 sound.rustle();save()
}
$('daylight').onclick=()=>daylight();
function hourLabel(){
 const label=$('hour');
 clearTimeout(hourTimer);
 label.textContent=lightNames[s.giverny.light];
 label.classList.add('lit');
 hourTimer=setTimeout(()=>label.classList.remove('lit'),1150);
}
function setLoupe(active){
 const button=$('loupe');
 cam.userData.loupe=active;
 button.setAttribute('aria-pressed',String(active));
 const name=active?'Back to the wanderer':'Magnifying glass';
 button.setAttribute('aria-label',name);button.title=name+' (V)';
 if(!active&&cam.zoom!==1){cam.zoom=1;cam.updateProjectionMatrix()}
}
function frameFlower(){
 if(cam.userData.loupe){
   const flower=flowerView(s.x,s.z);yaw=flower.yaw;pitch=flower.pitch;
 }else{yaw-=.69;pitch=.12}
}
function aimAtDetail(id){
 const pose=frameGarden(s.x,s.z,id);
 if(!pose)return false;
 yaw=pose.yaw;pitch=pose.pitch;
 return true
}
function toggleLoupe(){
 if(s.world!==2||mode!=='play'||travel||eye)return;
 const active=!cam.userData.loupe;
 setLoupe(active);
 const flower=flowerView(s.x,s.z);
 if(flower.d<3.72&&flower.d>.32&&cos(yaw-flower.yaw)>.51){
   yaw=flower.yaw;frameFlower();
 }else if(active){if(!aimAtDetail(near(s)))pitch=clamp(pitch,-.42,.58)}
 else pitch=clamp(pitch,-.36,.71);
 if(active){walkTo=null;note('Drag to look around. Zoom in to follow the paint.',2600)}
 else note('');
}
$('loupe').onclick=toggleLoupe;
function studyAt(id){
 if(id==='woman')return 'well';
 if(id==='orbit'&&hasStudy(s,'orbit'))return 'chart';
 if(id==='boy')return s.star?'dawn':'star';
 return id
}
function updateWay(t){
 if(s.world!==1||mode!=='play'||s.noGuide||eye){
   pathButton.hidden=true;guide.reset();return
 }
 const id=goal(s),walk=walkTo?.id,close=near(s);
 const target=walk||id;
 const side=(excursions[close]||close==='grove')&&!hasStudy(s,close)&&!missing(s,close);
 const hereGoal=close===id;
 const auto=!!walk;
 const visible=auto||(!hereGoal&&!side&&id!=='gate');
 pathButton.hidden=!visible;
 const mark=auto?target:!visible||id==='gate'?null:id;
 guide.tick(s,mark,t,reduced.matches);
 if(!visible)return;
 const [title,action]=lesson(s,id);
 const text=auto?places[walk][2].replace(/^Wake the crows$/,'The wheat field').replace(/^Set the sky in motion$/,'The observatory').replace(/^Light the harbour$/,'The harbour').replace(/^Make the almond trees bloom$/,'The almond grove'):title;
 const caption=auto?'Stay':action;
 const token=text+caption;
 if(lastTip!==token){
   lastTip=token;$('pathTitle').textContent=text;$('pathAction').textContent=caption;
   pathButton.setAttribute('aria-label',caption);pathButton.classList.toggle('walking',auto);
 }
 const load=auto?null:cargo(s);
 if($('pathCargo').textContent!==(load?.label||'')){$('pathCargo').textContent=load?.label||'';$('pathCargo').hidden=!load}
 $('pathRange').textContent=places[target]?Math.ceil(distance(...places[target]))+' m':''
}
function updateEcho(){
 if(!echo)return;echo.root.visible=s.changes>0||s.mirror||s.world===1
}
function addArtwork(work){
 // These strokes become the moving sail, bucket, envelope or window paper.
 // They still occupy their slot in gallery so a journal undo stays aligned.
 const builtIn=['bridge','mill','well','letter','chart','dawn'].includes(work.tag);
 const object=builtIn?new T.Group():artObject(work);
 if(builtIn)object.userData.base=0;
 if(work.tag==='pond'||work.tag==='bridge')object.rotation.x=-1.42;
 gallery.push(object);villageScene.add(object)
}
function removeObject(object){object.removeFromParent();object.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})}
function undoArt(){
 const a=unhang(s);if(!a){back();return}
 removeObject(gallery.pop());
 if(a.tag==='bridge'){
   valley.crossing(false);
   if(s.world===1&&blocked(s.x,s.z))teleport(21,-13,PI/2)
 }
 back();note('The latest work has been removed.');save();
}
function paint(tag){
 if(s.world!==1||!s.vincent||travel)return;
 if(tag==='free'&&s.art.filter(k=>k.tag==='free').length>=16){note('The studio is full. Undo a work in the sketchbook.');return}
 if(tag==='grove')yaw=1.95;
 else if(excursions[tag]){yaw=excursions[tag][0]}
 else if(tag!=='free'){
   const [x,z]=places[tag==='star'||tag==='dawn'?'boy':tag==='well'?'woman':tag==='chart'?'orbit':tag];if(distance(x,z)>.45)yaw=atan2(x-s.x,s.z-z);
 }
 pitch=excursions[tag]?.[1]??(tag==='wind'?-.07:0);facing=yaw;show('art');paintingNow=tag;draw(tag)
}
function penAction(){
 if(s.world!==1)return;
 if(!s.vincent){if(near(s)==='vincent')doAction();else point('vincent');return}
 const id=near(s);
 if(id&&id!=='gate'&&id!=='vincent'&&!margins[id]&&!complete(s,studyAt(id))){doAction();return}
 if(!s.light&&!s.noGuide){
   panel('Light the lamp','<p>By the lamp in the village you can use the brush straight away. Look for a little spark.</p>',
     [['Go to the lamp',()=>point('light'),'gold'],['Paint freely here',()=>{back();paint('free')}],['Back',back]]);
   return
 }
 paint('free')
}
$('paint').onclick=penAction;
// The strokes fly from the canvas to the place in the world where the work
// belongs, and only then does anybody comment on it.
const paintFlight=makeRelease($('release')),flightEnd=new T.Vector3(),flightSide=new T.Vector3();
$('release').onpointerdown=()=>paintFlight.skip();
function landing(work,height){
 cam.updateMatrixWorld();
 // The bridge and the sails take the paint at their own size and place.
 const own={bridge:[26,1.1,-13,6.7],mill:[...work.xyz,11]}[work.tag]||[...work.xyz,work.scale];
 flightEnd.set(own[0],own[1],own[2]);flightSide.set(1,0,0).applyQuaternion(cam.quaternion).multiplyScalar(own[3]).add(flightEnd);
 flightEnd.project(cam);flightSide.project(cam);
 if(flightEnd.z>1||!Number.isFinite(flightEnd.x))return [innerWidth*.5,innerHeight*.46,.3];
 const size=abs(flightSide.x-flightEnd.x)*innerWidth*.5/max(1,height);
 return [clamp(flightEnd.x*.5+.5,.12,.88)*innerWidth,clamp(.5-flightEnd.y*.5,.14,.8)*innerHeight,clamp(size,.14,1.25)]
}
// Until the paint has landed the valley is told nothing about it.
let arriving=null;
const outside=()=>arriving?{...s,[arriving]:false,art:s.art.slice(0,-1)}:s;
function unveil(work,paths,then){
 if(reduced.matches||!paths?.length){then();return}
 const object=gallery.at(-1);object.visible=false;arriving=work.tag;show('reveal');
 paintFlight.play(paths,()=>landing(work,paths.height),()=>{
   object.visible=true;arriving=null;
   if(mode!=='reveal')return;
   sound.drop(9);back();then()
 })
}
function painted(work,paths){
 const {tag,kind}=work;
 let x=s.x+3.1*sin(yaw),z=s.z-3.1*cos(yaw),offset=kind==='cypress'?1:1.75;
 if(tag==='free'){
  for(let d=3;d>.33;d-=.15){
   const tx=s.x+d*sin(yaw),tz=s.z-d*cos(yaw);
   if(!blocked(tx,tz)){x=tx;z=tz;break}
  }
 }
 if(tag==='grove'){x=-36+3.1*sin(yaw);z=-5-3.1*cos(yaw);offset=2.2}
 if(tag==='light'){x=2;z=-4;offset=2.95}
 if(tag==='wind'){x=5;z=-18;offset=4.2}
 if(tag==='star'){x=-20;z=-22.6;offset=3.12}
 if(tag==='dawn'){x=-20;z=-23;offset=2.99}
 if(tag==='mill'){[x,z]=places.mill;offset=8.52}
 if(tag==='letter'){[x,z]=places.letter;z-=2;offset=2.08}
 if(tag==='well'){x=-4.2;z=-11;offset=2.72}
 if(excursions[tag]){
  [x,z]=places[tag];x+=3.2*sin(yaw);z-=3.2*cos(yaw);
  offset=tag==='orbit'?4.4:tag==='crows'?3.15:tag==='almond'?2.42:1.75
 }
 if(tag==='bridge'){x=24.2;z=-16.6;offset=.19-valley.height(x,z)}
 if(tag==='pond'){x=29.4;z=-30.75;offset=.36-valley.height(x,z)}
 work.xyz=[x,valley.height(x,z)+offset,z];work.yaw=tag==='pond'||tag==='bridge'?0:-yaw;
 work.scale=({well:.62,dawn:1.55,letter:.74,mill:1.02,wind:4.3,light:1.02,star:1.42,pond:2.2,bridge:2.8,orbit:2.7,crows:3.3,quay:2,almond:1.64})[tag]||2.24;
 hang(s,work);
 if(s.world===1){
   sound.scape.hit('sign',{volume:.7});sound.scape.sting('signed',.85);
   const after={light:'ignite',star:'star',chart:'star',orbit:'brass',crows:'flock',well:'well'}[tag];if(after)sound.scape.hit(after,{volume:.8,delay:reduced.matches?.9:1.6});
 }
 if(tag==='bridge'){
   valley.crossing(true);
   // A rail can appear where the visitor stood while signing.
   if(blocked(s.x,s.z))teleport(s.x<26?21:31,-13,s.x<26?PI/2:-PI/2)
 }
 addArtwork(work);if(s.world!==1)sound.portal();back();
 if(tag==='dawn'){act('boy');return}
 const msg=signed(tag,s);
 unveil(work,paths,()=>{if(msg)lines(msg);else note({sun:'A new sun over the valley',wind:'A breath of painted wind',cypress:'A cypress takes root in the paint',ink:'A new brushstroke'}[kind],2400)})
}
function teleport(x,z,a){
 s.x=x;s.z=z;facing=yaw=a;pitch=0;speed=moveX=moveZ=0;if(hero)hero.root.rotation.y=-facing
}
function tintPlayer(){
 hero.style(s.world,parseInt(instruments[s.hue].hex.slice(1),16))
}
// ——— The real streets ———
// World four is a city of its own, with its own eye and its own film. A machine
// without a graphics card gets the old board instead.
let city=null,overlay=null;
function openCity(){
 // How fine the grain is. The settings can ask for more, or for less.
 const grain=()=>{const q=prefs.quality,k=q==='high'?1.35:q==='light'?.68:1;return Math.min((interactiveTouch?2.1:1.6)*k,devicePixelRatio,Math.sqrt((interactiveTouch?1450000:2300000)*k*k/(innerWidth*innerHeight)))};
 overlay=makeOverlay({touch:interactiveTouch,pad:i=>city?.pad(i),leave:()=>city?.leave(),answer(){}});
 const askNow=done=>{show('ask');overlay.ask('What would you like to know?',()=>{back();done?.()})};
 city=makeCity({renderer,sound,s,save,phone:interactiveTouch,lite:interactiveTouch&&Math.min(innerWidth,innerHeight)<360,reduced:()=>reduced.matches,ui:{root:overlay.root,lines,note,heading,touch:interactiveTouch,vincent:voices.Vincent,mode:()=>mode==='ask'?'dialogue':travel?'transit':mode,
  prompt(label){if(label===prompt)return;prompt=label;$('act').hidden=!label;$('act').innerHTML='<kbd>␣</kbd>'+label},say:overlay.say,card:overlay.card,club(id){overlay.club(id);document.body.dataset.club=id||''},game:overlay.game,leave:overlay.leave,dial:overlay.dial,canAsk:()=>overlay.canAsk,ask:askNow,density(rate){regrain=rate},captions:()=>prefs.captions,sheet:()=>{if(--sheetAge<0){sheetAge=7;const n=mode==='dialogue'?$('lines'):mode==='ask'?$('nyAsk'):null;sheetOver=n?clamp(1-n.getBoundingClientRect().top/innerHeight,0,.72):0}return sheetOver},cinema(on){document.body.classList.toggle('cinema',on)},still(on){document.body.classList.toggle('still',on)},
  ending(){if(!city)return;show('panel');const c=city.state,n=Object.values(c.t||{}).filter(k=>k>2).length;panel('Victory','<p>He went on moving the strips in January. On the first of February 1944 he died, and the tape was still loose. It still is.</p><p>'+(c.helped.length?c.helped.length+' New Yorkers played along'+(n?', and '+n+(n>1?' stories':' story')+' found the other half':'')+'.':'')+'</p>',[['Back to the museum',()=>{back();enter(0)},'gold'],['Stay in the snow',back]],back)}}});
 plug.live={hint:()=>city.hint(),mapPage:()=>streetMap(city,city.clubs),notesPage:()=>cityNotes(city),bind:(host,to)=>bindNotes(host,city,to)};document.body.classList.add('ny');cityGrain=grain;resize();
}
// Time that flows evenly: a picture that came late is made up for over the next
// few, so that nobody's step is ever longer than it should be.
let owed=0,usual=1/60;
function even(raw){if(raw>.3){owed=0;return 1/40}owed=Math.min(.14,owed+raw);usual+=(raw-usual)*(raw>usual*1.5||raw<usual*.6?.05:.16);const step=Math.max(.002,Math.min(.045,usual+(owed-usual)*.22,owed));owed-=step;return step}
let cityGrain=null,regrain=null,sheetOver=0,sheetAge=0;
function closeCity(){if(!city)return;city.dispose();overlay.remove();city=overlay=plug.live=cityGrain=null;document.body.classList.remove('ny','asking','cinema','still','strolling');delete document.body.dataset.club;resize()}
const cityKeys={x:['KeyA','ArrowLeft','KeyD','ArrowRight'],y:['KeyS','ArrowDown','KeyW','ArrowUp']};
function cityFrame(dt,raw){
 elapsed+=dt;sceneTime+=dt;if(travel)tickTransition(dt);if(!city)return;const down=k=>+keys.has(k),K=cityKeys;let x=down(K.x[2])|down(K.x[3]),y=down(K.y[2])|down(K.y[3]);x-=down(K.x[0])|down(K.x[1]);y-=down(K.y[0])|down(K.y[1]);
 if(stick.id!==null){x=stick.x;y=stick.y}if(keys.has('KeyQ'))city.drag(-dt*300,0,900,innerHeight);if(keys.has('KeyE'))city.drag(dt*300,0,900,innerHeight);if(mode!=='play'||travel)x=y=0;
 // A new grain empties the canvas, so it is changed before the picture is made.
 if(regrain!==null){renderer.setPixelRatio(cityGrain()*(prefs.quality==='high'?1:regrain));regrain=null}
 city.input(x,y,keys.has('ShiftLeft')||keys.has('ShiftRight')||!!stick.run);city.frame(dt,raw);if(travel?.push)lastFrame();
 // The same rest for the eye as elsewhere: a few steps, and only the picture is left.
 const walks=mode==='play'&&!city.club&&city.hero.speed>.4;strolled4=walks?strolled4+dt:0;document.body.classList.toggle('strolling',walks&&strolled4>3.6);
 sound.update(dt,1,0,0,0,0,null,[],{...soundState(),mode:mode==='ask'?'dialogue':mode});if(elapsed-lastSaved>3){save();lastSaved=elapsed}
}
function cityPointer(type,e){
 const nx=e.clientX/innerWidth*2-1,ny=1-e.clientY/innerHeight*2;if(type==='down'){if(mode!=='play'||drag.id!==null)return;drag.id=e.pointerId;drag.x=e.clientX;drag.y=e.clientY;drag.d=0;drag.own=city.pointer('down',nx,ny);view.setPointerCapture(e.pointerId);return}
 if(e.pointerId!==drag.id)return;if(type==='move'){if(drag.own){city.pointer('move',nx,ny);return}const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.d+=abs(dx)+abs(dy);drag.x=e.clientX;drag.y=e.clientY;if(drag.d>6)city.drag(dx*prefs.look,dy*prefs.look,innerWidth,innerHeight);return}
 drag.id=null;if(drag.own){city.pointer('up',nx,ny);drag.own=false;return}if(type==='up'&&drag.d<=8&&mode==='play')city.tap(nx,ny);
}
// The last picture on this side, kept while the other side is being opened.
function lastFrame(){
 if(travel.swapped||travel.t<=travel.swap||travel.shot)return;const c=document.createElement('canvas');c.width=veil.width;c.height=veil.height;c.getContext('2d').drawImage(renderer.domElement,0,0,c.width,c.height);travel.shot=c;
}
function switchScene(){
 setLoupe(false);detailView.reset();cam.userData.closeView=0;
 if(s.world!==4)closeCity();else if(!renderer.software&&roomy){closeCity();s.city??=freshCity();if(!stage)[scene,stage]=studios[0];openCity();guide?.reset();pathButton.hidden=true;$('mapButton').hidden=false;lastTip='';$('vignette').style.opacity=0;document.body.dataset.world=4;cam.up.set(0,1,0);sceneTime=0;arrival=null;return}
 if(!studios[s.world]){
   const lab=new T.Scene();
   const build=[null,null,makeMonet,makeWinter,makeBoogie,makeDream][s.world];
   const created=s.world===5?build(lab,images[5],portraitArt,capeArt,mirageArt,s.hour):build(lab,images[s.world]);
   created.threshold=threshold(lab,created,s.world);
   studios[s.world]=[lab,created];
 }
 [scene,stage]=studios[s.world];scene.userData.world=s.world;
 if(lens&&(elevated||walkScale[1]<1||walkScale[2]<1)){elevated=false;renderer.setPixelRatio(pixelDensity()*motionScale())}
 reachStarted=-Infinity;
 if(!stage.traces&&!stage.ripples)stage.traces=makeTraces(scene,s.world,stage);
 stage.traces?.clear();guide?.reset();pathButton.hidden=true;$('mapButton').hidden=!s.world;music.enter();lastTip='';
 scene.add(hero.root,contact,ground.body);tintPlayer();updateEcho();
 $('vignette').style.opacity=[1,.94,'',.52,0,.54][s.world];
 document.body.dataset.world=s.world;
 const eyesTitle=s.world===5?'Hold to see the game’s motif':s.world?'Hold to see the original':'Hold to close your eyes';
 $('eyes').setAttribute('aria-label',eyesTitle);$('eyes').title=eyesTitle+' (R)';
 cam.up.set(0,1,0);sceneTime=0;arrival=s.world===1?{first:!s.vincent,left:1,t:0,from:Math.max(4.5,hypot(s.x+3,s.z-15))}:null;
}
function enter(to=s.world?0:1){
 if(s.world===3&&s.winter.skating)december.stopSkating();
 if(travel||!started)return;
 travel={t:0,swapped:false,from:s.world,to,swap:.94,end:2.05};show('transit');if(navigator.vibrate)navigator.vibrate(12);
 // To and from New York it is one single shot: up to the canvas, and through it.
 const real=!renderer.software&&roomy&&!reduced.matches&&!room&&!echo.root.visible;
 if(to===4&&!s.world&&real){const [x,z]=here(s)[slotFor(4,s)],k=Math.sign(x);travel.push={x:12.44*k,z,k,from:[s.x,s.z],turn:facing};travel.swap=3.1;travel.end=4.3;walkTo=null}
 else{sound.portal();if(s.world===4&&!to&&city){const up=city.depart();if(up){travel.push={x:0,z:0,k:0,back:true};travel.swap=up;travel.end=up+2.7}}}
}
function tickTransition(dt){
 const q=travel;q.t+=dt;
 if(q.push&&!q.push.back&&!q.swapped)approachCanvas(dt);
 if(q.t>q.swap&&!q.swapped&&(!q.push||q.shot)){
   q.swapped=true;s.world=q.to;q.at=q.t;
   if(s.world===1){teleport(0,22,.012);s.visited=true}
   else if(s.world===3)teleport(...firstSnow);
   else if(s.world>1)teleport(0,s.world===4?0:10,0);
   else if(q.from>1){
    const [x,z]=here(s)[slotFor(q.from,s)];
    teleport((z===5?7.43:7.85)*Math.sign(x),z,Math.sign(x)*PI/2);
   }else teleport(0,-7.2,PI);
   if(q.push?.back){const [x,z]=here(s)[slotFor(4,s)];Object.assign(q.push,{x:12.44*Math.sign(x),z,k:Math.sign(x)})}
   switchScene();
   // What was on the glass last keeps moving towards us while it gives way.
   if(q.shot){const big=q.push.back?.80:1.55;fx.drawImage(q.shot,0,0,veil.width,veil.height);q.film=[veil.animate([{transform:'scale(1)'},{transform:`scale(${big})`}],{duration:1150,easing:'cubic-bezier(.3,.2,.6,1)',fill:'forwards'})]}
 }
 if(q.swapped&&q.film&&!q.fading&&q.frames>1){q.fading=true;q.film.push(veil.animate([{opacity:1},{opacity:0}],{duration:q.push.back?620:780,easing:'ease-in-out',fill:'forwards'}))}
 if(q.swapped)q.frames=(q.frames||0)+1;
 if(q.t>q.end){
   q.film?.forEach(a=>a.cancel());travel=null;fx.clearRect(0,0,veil.width,veil.height);back();heading(works[s.world].title);
   if(s.world===1&&!s.vincent&&s.noGuide)note(hint(s),5500);
   if(s.world===5)note(interactiveTouch?'Choose a view or the Butterfly Ship on the map.':'M · Map of the bay and the Butterfly Ship',4500);
   else if(s.world===2&&!s.noGuide||s.world===3&&!s.discoveries[3])note(hint(s),5200)
 }
}
// The traveller walks up to the picture with a hand out, and we go with them.
function approachCanvas(dt){
 const q=travel.push,t=travel.t,u=smoothly((t-.05)/1.25),to=[q.x-q.k*1.55,q.z+(q.k<0?.38:-.38)],px=s.x,pz=s.z;
 s.x=mix(q.from[0],to[0],u);s.z=mix(q.from[1],to[1],u);const v=dt?hypot(s.x-px,s.z-pz)/dt:0;speed=v>.12?Math.min(v,3.2):0;
 const walk=Math.atan2(s.x-px,-(s.z-pz)),face=q.k*PI/2,aim=speed>.4&&u<.8?walk:face;facing+=(mod(facing,aim)-facing)*(1-exp(-dt*7));
 if(!q.rang&&t>1.45){q.rang=true;sound.portal()}
}
const smoothly=x=>(x=clamp(x),x*x*(3-2*x)),eased=x=>(x=clamp(x),x*x*x*(x*(x*6-15)+10));
const push_={P:new T.Vector3(),M:new T.Vector3(),Q:new T.Quaternion(),m:new T.Matrix4(),n:new T.Vector3(),up:new T.Vector3(0,1,0)};
// k: 0 is where the lens would be anyway, 1 is a hand's breadth from the paint.
function pushIn(k){
 const q=travel.push,p=push_;if(k<=0||!q.k)return;
 // A crossing of two yellow lines, a little above the middle of the canvas.
 const z=q.z+q.k*.24,y=3.18;p.P.set(q.x-q.k*mix(2.5,1.9,smoothly((k-.7)/.3)),y,z);p.M.set(s.x-q.k*.9,2.05,s.z+q.k*.95);
 const a=eased(k),b=1-a;p.n.copy(cam.position);cam.position.multiplyScalar(b*b).addScaledVector(p.M,2*a*b).addScaledVector(p.P,a*a);
 p.m.lookAt(p.P,p.n.set(q.x,y,z),p.up);p.Q.setFromRotationMatrix(p.m);cam.quaternion.slerp(p.Q,smoothly(k*1.25));
 cam.fov=mix(cam.fov,40,a);cam.updateProjectionMatrix();cam.updateMatrixWorld();cam.userData.focus=mix(cam.userData.focus||6,Math.abs(q.x-cam.position.x),smoothly(k*1.6));
 hero.root.visible=hypot(cam.position.x-s.x,cam.position.z-s.z)>.62;
}
function doAction(){
 if(mode==='dialogue'){next();return}
 if(city){if(mode==='play'&&!travel)city.act();return}
 if(mode!=='play'||eye||closed>.3)return;walkTo=null;
 if(atEdge){throughTheGold();return}
 if(atLost){findLost(atLost);return}
 if(neighbour&&!outlook){const id=neighbour;neighbour=null;chat(id);return}
 const id=near(s);
 if(!outlook&&s.world===2&&stage.walks.table.ready(activeGarden(),s.x,s.z))return gardenFocus('table');
 if(outlook)return atDesk()?signHere():gardenFocus(null);
 if(s.world===2&&id==='heron')return inPool(s.x,s.z)?gardenFocus('heron'):point('heron');
 if(s.world===3&&id!=='gate'){
   if(id&&!s.winter.skating){
     const [x,z]=here(s)[id];yaw=facing=atan2(x-s.x,s.z-z);pitch=0;
   }
   december.interact(id);return
 }
 if(s.world===5&&id!=='gate'){
   if(!id){note(hint(s));return}
   const [x,z]=here(s)[id];yaw=facing=atan2(x-s.x,s.z-z);pitch=0;
   if(studyPlaces[id]){
     yaw=facing=id==='sails'?PI-.64:studyPlaces[id][1]>20?PI:0;
     sight.open(id);return
   }
   coast.interact(id);
   if(id==='watch'&&s.hour.frozen&&s.hour.letter<2){
     yaw=facing=atan2(-8.31-s.x,s.z-5.25);pitch=.24
   }
   return
 }
 if(s.world===4&&id!=='gate'){
   const i=stationList.findIndex(a=>a.id===id);
   if(i<0||i>s.score.progress){follow();return}
   note('');music.open(i);return
 }
 if(s.world===2&&id&&id!=='gate'){
   const book=activeGarden().studies;
   if(beds[id]){
     const a=s.giverny,outcome=approachBloom(a,id);
     if(outcome==='bloom'){
       facing=yaw=atan2(beds[id].x-s.x,s.z+49.04);pitch=-.11;
       sound.drop(id==='east'?7:10);reachStarted=sceneTime;
       if(cam.userData.loupe)setLoupe(false);
       note(pollen(a).length===2?'Two colours follow me now.':'A splash of colour came with me.',2500);
       save()
     }else{
       sound.rustle();
       const pose=frameGarden(s.x,s.z,id);
       if(pose){setLoupe(true);yaw=pose.yaw;pitch=pose.pitch}
       note(outcome==='known'?impressions[id]:id==='east'?'On the east side of the bud is a streak of coral.':'A blue edge. The light moves away.',3100)
     }
     return
   }
   if(studies.includes(id)&&!(id==='pont'&&book?.pont))return lookIn(id)?beginWalk(id):point(id);
   if(id==='salon'&&s.giverny.salon){daylight();return}
   if(id==='pont'){
     const down=stage.onPont(s.x,s.z);
     teleport(0,down?-10.21:-6,0);if(!down)leaveTrace(s.giverny,0);
     if(cam.userData.loupe)aimAtDetail(id);
     save();sound.portal();
     note(down?'The rose arches show the way to the house.':book.table?.water?'Follow your reflection. Which of you turns first?':'Your reflection stayed behind. You can replay the meeting from the pause menu.',3900);return
   }
   visit(s,id);
   if(id==='salon'){facing=yaw=0;pitch=-.26}
   if(id==='east'||id==='west'){facing=yaw=id==='east'?-.82:.82;pitch=.12}
   if(cam.userData.loupe)aimAtDetail(id);
   save();sound.portal();
   note(id==='salon'?'Evening glow. See the colours mirrored in the windows.':impressions[id],4200);return
 }
 if(s.world===1&&excursions[id]){
   [yaw,pitch]=excursions[id];facing=yaw;act(id);return
 }
 if(id){if(id!=='gate'){const [x,z]=here(s)[id];facing=atan2(x-s.x,s.z-z)}act(id)}
 else if(goal(s)==='book')book(2);
 else note(hint(s))
}
$('act').onclick=doAction;
function beginEye(){if(city)return;if(mode==='play'&&!eye){walkTo=null;eye=true;held=0}}
function endEye(){
 if(held>.44&&!s.world){s.changes+=Math.min(3,Math.max(1,Math.floor(held/1.35)));museum.change(s.changes);updateEcho();save()}
 eye=false;held=0
}
$('eyes').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);beginEye()};$('eyes').onlostpointercapture=endEye;
let lastSaved=0;
function keyboard(e){
 if(mode==='ask'){if(e.code==='Escape'){e.preventDefault();overlay?.root.querySelector('#nyDone').click()}return}
 if(mode==='observe'){december.watch.key(e);return}
 if(mode==='stock'){december.stock.key(e);return}
 if(s.world===3&&mode==='play'&&e.code==='KeyT'&&!e.repeat&&!travel&&!e.ctrlKey&&!e.metaKey){december.watch.menu();return}
 if(mode==='frost'){december.key(e);return}
 if(s.world===3&&s.winter.skating&&mode==='play'&&e.code==='Escape'){december.stopSkating();return}
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.code;if(e.target.nodeName==='TEXTAREA'||e.target.nodeName==='INPUT')return;
 if(mode==='memory')return memoryKey(e);
 if(mode==='sunrise'){if(k==='Space'||k.startsWith('Arrow'))e.preventDefault();if(!e.repeat&&reel?.t>3&&['Escape','Space','Enter'].includes(k)&&e.target.nodeName!=='BUTTON')cutReel();return}
 if(mode==='study')return sight.keyboard(e);
 if(mode==='fold')return;
 if(coast.reading&&k==='Escape'){e.preventDefault();dialogueDone=null;coast.keepLetter();return}
 if(coast.reading&&e.target.nodeName==='BUTTON'&&(k==='Enter'||k==='Space'))return;
 if(mode==='knife'){
   if(k==='Escape'&&!e.repeat)coast.leaveKnife();
   return
 }
 // Let the browser activate the focused button, including the studio on the cover.
 if(e.target.nodeName==='BUTTON'&&(k==='Space'||k==='Enter')&&
    (mode==='cover'||mode==='art'||mode==='journal'||mode==='panel'||
     (s.world===2||s.world===5)&&mode==='play'&&e.target.matches(':focus-visible')))return;
 if(k==='Space'||k.startsWith('Arrow'))e.preventDefault();
 if(e.repeat)return;
 if(city&&mode==='play'&&!travel&&!['Escape','KeyM','KeyB','KeyG'].includes(k)&&city.key(k,true)){e.preventDefault();return}
 if(s.world===4&&!city&&mode==='play'&&!eye&&music.key(k)){e.preventDefault();return}
 if(k==='Escape'){
  if(outlook)return gardenFocus(null);
  if(mode==='panel')$('leave').click();
  else if(mode==='play'&&cam.userData.loupe)toggleLoupe();
  else if(mode==='play')pause();
  else if(mode==='journal')back();
  else if(mode==='art'){if(!$('signature').hidden)$('back').click();else $('cancel').click()}
  else if(mode==='dialogue')next();
  return
 }
 if(mode==='cover'&&(k==='Enter'||k==='Space')){$('begin').click();return}
 if(mode==='dialogue'&&['Enter','Space','KeyF','KeyE'].includes(k)){e.preventDefault();next();return}
 if((mode==='play'||mode==='journal')&&(k==='KeyB'||k==='KeyM')){if(mode==='journal')back();else book(k==='KeyM'?1:0);return}
 if(mode!=='play')return;
 if(k==='KeyH'){follow();return}
 if(city){if(k==='Space'||k==='KeyF'||k==='Enter'){e.preventDefault();doAction();return}keys.add(k);return}
 if(outlook&&(k==='KeyZ'||k==='KeyV'))return;
 if(outlook&&e.key==='?')return helpWalk();
 if(atDesk()){
   if(k==='Backspace'||k==='Delete'){e.preventDefault();return drawOnEasel('undo')}
   if(k==='Digit5'||k==='Digit6')return drawOnEasel(k==='Digit5'?'bridge':'water')
 }
 if(outlook&&outlook!=='heron'&&k==='KeyR'){
   if(atDesk()&&s.giverny.openAir.table.ink.length)return drawOnEasel('clear');
   resetWalk(s.giverny,outlook);hintDepth=0;note('Another try.');save();return
 }
 if(k==='KeyZ'&&hasPortrait(s.world)){detailView.toggle();return}
 if(k==='KeyV'){toggleLoupe();return}
 if(k==='KeyL'){daylight();return}
 if(s.world===2&&/^Digit[1-4]$/.test(k)){daylight(hours[Number(k[5])-1]);return}
 if(k==='KeyP'){penAction();return}
 if(k==='Space'||k==='KeyF'||k==='Enter'){e.preventDefault();doAction();return}
 if(k==='KeyR'){beginEye();return}
 keys.add(k);walkTo=null
}
window.addEventListener('keydown',keyboard);window.addEventListener('keyup',e=>{keys.delete(e.code);city?.key(e.code,false);if(e.code==='KeyR')endEye()});
window.addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{if(!started)return;clearInput();if(document.hidden)showBook?.stopDuet?.();save();sound.sleep(document.hidden)});
window.addEventListener('pagehide',save);
const joy=$('joystick');
function joystick(e){
 if(e.pointerId!==stick.id)return;
 const r=joy.getBoundingClientRect();const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2;
 const d=max(r.width*.35,hypot(dx,dy));
 {const far=hypot(dx,dy);stick.run=!!city&&far>r.width*(stick.run?.60:.72);joy.classList.toggle('run',stick.run)}
 stick.x=dx/d;stick.y=-dy/d;joy.firstElementChild.style.transform='translate('+stick.x*r.width*.33+'px,'+(-stick.y*r.width*.33)+'px)'
}
joy.onpointerdown=e=>{stick.id=e.pointerId;walkTo=null;joy.setPointerCapture(e.pointerId);joystick(e)};
joy.onpointermove=joystick;joy.onlostpointercapture=()=>{stick.id=null;stick.x=stick.y=0;stick.run=false;joy.classList.remove('run');joy.firstElementChild.style.transform=''};
view.addEventListener('wheel',e=>{
 if(outlook||mode!=='play'||!hasPortrait(s.world)||e.ctrlKey||e.metaKey)return;
 e.preventDefault();detailView.wheel(e)
},{passive:false});
function studyPick(e){
 const r=new T.Raycaster();
 r.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);
 return stage.pickStudy(r,sight.id)
}
view.onpointerdown=e=>{
 if(city)return cityPointer('down',e);
 if(mode==='study'){
   if(sight.begin(e,studyPick(e)))view.setPointerCapture(e.pointerId);
   return
 }
 if(mode!=='play'||music.active())return;
 if(outlook){
   // A thumb waking the hidden palette must not send the walker off
   // the feather. A tap on the pond still works on the very first touch.
   if(cam.userData.still===1&&e.clientY<$('pondStrip').getBoundingClientRect().bottom+10)return;
   if(plumePointer!==null)return;
   plumePointer=e.pointerId;view.setPointerCapture(plumePointer);wadeAt(e,true);return
 }
 if(!(s.world===3&&s.winter.skating)&&hasPortrait(s.world)&&detailView.down(e)){
  view.setPointerCapture(e.pointerId);drag.id=null;walkTo=null;return
 }
 if(drag.id!==null)return;
 drag.compare=compare(e);drag.id=e.pointerId;drag.x=e.clientX;drag.y=e.clientY;drag.d=0;view.setPointerCapture(e.pointerId);walkTo=null
};
view.onpointermove=e=>{
 if(city)return cityPointer('move',e);
 if(mode==='study'){sight.drag(e);return}
 if(outlook&&e.pointerId===plumePointer)return wadeAt(e);
 if(detailView.move(e))return;
 if(e.pointerId!==drag.id||mode!=='play')return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.d+=abs(dx)+abs(dy);drag.x=e.clientX;drag.y=e.clientY;
 if(drag.compare){
   if(drag.d<=8)return;
   drag.compare=false;canvasRest.wake();
 }
 if(s.world===4||s.world===3&&s.winter.skating)return;
 yaw+=prefs.look*dx*3.1/min(innerWidth*1.35,920);pitch=clamp(pitch+prefs.look*dy*1.7/innerHeight,cam.userData.loupe?-1.12:-.36,cam.userData.loupe?1:.71)
};
view.onpointerup=e=>{
 if(city)return cityPointer('up',e);
 const restoring=canvasRest.consume(e);
 if(mode==='study'){
   sight.end(e,restoring);return
 }
 if(outlook){if(e.pointerId===plumePointer){if(penDown)wadeAt(e);penUp();plumePointer=null}return}
 if(detailView.up(e))return;
 if(e.pointerId!==drag.id)return;
 drag.id=null;
 if(drag.compare&&drag.d<=8&&cam.userData.still===1){
   daylight(nextLight(s.giverny.light,e.clientX>innerWidth*.5?1:-1));return
 }
 if(restoring||drag.d>8||mode!=='play')return;
 if(s.world===4){
   const dest=streetLayout(s,cam,innerWidth,innerHeight).target(e.clientX,e.clientY);
   if(!dest.id)walkTo=dest;
   else if(near(s)===dest.id)doAction();
   else walkTo=route(dest.id,dest.id==='gate'||stationList.findIndex(a=>a.id===dest.id)<=s.score.progress);
   return
 }
 const nx=e.clientX/innerWidth*2-1,ny=1-e.clientY/innerHeight*2;
 const r=new T.Raycaster();r.setFromCamera({x:nx,y:ny},cam);
 if(s.world===3&&s.winter.skating){
   const {origin,direction}=r.ray;
   const dest=r.ray.at(-origin.y/direction.y,new T.Vector3());
   if(onIce(dest.x,dest.z))walkTo={x:dest.x,z:dest.z};
   return
 }
 if(s.world===3&&december.pick(nx,ny))return;
 let nearest=s.world===5?stage.pickSite(r):null,nd=nearest?0:.126;
 for(let [k,[x,z]] of Object.entries(here(s))){
   if(s.world===2&&beds[k]){
     const bloom=new T.Vector3(beds[k].x,1.79,-49.04).project(cam);
     const reach=Math.max(.148,Math.min(.46,.79/Math.max(1,distance(x,z))));
     if(bloom.z<1&&bloom.z>-1&&hypot((bloom.x-nx)*cam.aspect,bloom.y-ny)<reach){
       nearest=k;nd=0;break
     }
   }
   const p=new T.Vector3(x,stage.height(x,z)+(k==='gate'||(!s.world&&slots.includes(k))?2.4:k==='light'?2:1.2),s.world===1&&k==='boy'?-23.9:z).project(cam);
   const d=hypot((p.x-nx)*cam.aspect,p.y-ny);
   if(p.z<1&&d<nd){nearest=k;nd=d}
 }
 if(nearest){
  if(near(s)===nearest)doAction();
  else walkTo=route(nearest)
  return
 }
 for(let d=.55;d<=85;d+=.22){const pt=r.ray.at(d,new T.Vector3());if(pt.y<=stage.height(pt.x,pt.z)+.05){walkTo={x:pt.x,z:pt.z};break}}
};
view.onlostpointercapture=view.onpointercancel=e=>{
 if(city)return cityPointer('cancel',e);
 if(e.pointerId===plumePointer){penUp();plumePointer=null}
 sight.cancel(e);
 detailView.up(e);if(drag.id===e.pointerId)drag.id=null
};
function route(id,activate=true){
 const p=here(s)[id];
 // Stop facing the open side of the bush, clear of the arch and foliage.
 const arrival=s.world===2?(stage.walks[id]?.arrival||bedViewpoint(id)||p):p;
 let tail=makeRoute(s.world,stage.colliders,s,arrival);
 if(!tail.length&&arrival!==p)tail=makeRoute(s.world,stage.colliders,s,p);
 if(!tail.length)return null;
 return {...tail.shift(),tail,id,activate}
}
function blocked(x,z){
 for(const b of stage.colliders)if(abs(b.x-x)<b.w*.5+.32&&abs(b.z-z)<b.d*.5+.32)return b;
 return false
}
// She walks with weight. The stick decides between a stroll and a half run, the
// keys walk and Shift jogs. Led by the map she jogs the long stretches, slows
// down for the corners and walks the last bit.
function amble(dt,sx,sy,dx,dz){
 if(!moveX&&!moveZ&&will.speed>.3)will.reset(-hero.root.rotation.y);
 const w=s.world,far=walkTo?.id?distance(...here(s)[walkTo.id]):0,wide=w===1||w===3||w===5;
 // What the ground allows: water, planks, wet paint, ice, and the hours by the
 // sea, where yesterday is slow and tomorrow comes too soon.
 let top=9,pull=1,agile=walkTo?walkTo.id?1.5:1.6:1;
 if(w===2)top=stage.wet(s.x,s.z)?far>26?2.6:1.75:stage.onPont(s.x,s.z)?2.7:tempo.run;
 else if(w===1&&wet){pull=wet.state.grip;if(wet.state.stuck)agile=3}
 else if(w===3&&!walkTo&&onIce(s.x,s.z))agile=.45;
 else if(w===5){pull=s.x<-3&&!walkTo?.5:s.x>3?1.4:1;top=6}
 let pace=0;
 if(eye)pace=0;
 else if(far)pace=paceAlong(will,walkTo,dx,dz,w===2?far>26?tempo.run:tempo.jog:wide&&far>(w===5?13:26)?w===3?4.6:5.5:tempo.jog);
 else if(walkTo)pace=min(tempo.jog,will.before(hypot(dx,dz)-.44,.5));
 else if(sx||sy)pace=stick.id!==null?paceFor(hypot(sx,sy)):keys.has('ShiftLeft')||keys.has('ShiftRight')?tempo.jog:tempo.walk;
 if(!walkTo)pace=secondWind(pace,dt,wide?4.6:0);
 if(!will.speed&&!pace)will.face(-hero.root.rotation.y);
 // Along a hedge she turns and follows it.
 if(pace&&!walkTo){
   const d=.3/(hypot(dx,dz)||1),a=!!blocked(s.x+dx*d,s.z),b=!!blocked(s.x,s.z+dz*d);
   if(a&&!b)dx*=.12;else if(b&&!a)dz*=.12;
 }
 const go=will.step(dx,dz,min(pace*pull,top),dt,{agile});
 moveX=go.x;moveZ=go.z;halts=false;
 // At a run a turning point can lie between two frames. She stops at neither side of it.
 if(walkTo&&will.speed){const along=(dx*moveX+dz*moveZ)/will.speed,step=will.speed*dt;if(halts=along>0&&along<step){moveX*=along/step;moveZ*=along/step}}
}
function move(dt){
 if(music.active())return;
 const down=(...ks)=>+ks.some(k=>keys.has(k));
 let sx=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+stick.x,sy=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+stick.y;
 if(outlook||s.world===4||s.world===3&&s.winter.skating)yaw=pitch=0;
 else if(!eye){yaw+=(down('KeyE')-down('KeyQ'))*dt*1.77}
 let dx=sx*cos(yaw)+sy*sin(yaw),dz=sx*sin(yaw)-sy*cos(yaw);
 if(walkTo){
  dx=walkTo.x-s.x;dz=walkTo.z-s.z;
  if(hypot(dx,dz)<waypointRadius(s.world,walkTo.tail?.length,outlook)){
    if(walkTo.tail?.length){
     Object.assign(walkTo,walkTo.tail.shift());dx=walkTo.x-s.x;dz=walkTo.z-s.z;
    }else{
     const {id,activate}=walkTo;walkTo=null;dx=dz=0;moveX=moveZ=0;
     if(id){
       const [tx,tz]=here(s)[id];yaw=atan2(tx-s.x,s.z-tz);facing=yaw;
       if(s.world===2&&activate&&lookIn(id)){
         if(id==='heron')gardenFocus(id);else beginWalk(id);
         return
       }
       if(s.world===2&&beds[id]){
         const pose=frameGarden(s.x,s.z,id);
         if(cam.userData.loupe&&pose){yaw=pose.yaw;pitch=pose.pitch}
         else {yaw=facing=atan2(beds[id].x-s.x,s.z+49.04);pitch=-.11}
       }else if(s.world===2&&id==='moment')frameFlower();
       else if(s.world===2&&cam.userData.loupe)aimAtDetail(id);
       if(activate&&near(s)===id){doAction();return}
     }
    }
  }
  if(walkTo?.id&&s.world!==4){
    let look=atan2(dx,-dz);pitch=0;
    if(s.world===2&&!cam.userData.loupe&&walkTo.id==='moment'&&!walkTo.tail?.length&&!reduced.matches){
      const [tx,tz]=works[2].target,k=clamp((3.22-hypot(dx,dz))/2.54);
      look=mix(look,mod(look,atan2(tx-s.x,s.z-tz)-.69),k);pitch=.12*k;
    }
    yaw=mix(yaw,mod(yaw,look),1-exp(-5*dt));
  }

 }
 trying=!!(sx||sy||walkTo);
 // A coloured square on a map of streets, or somebody on skates: these glide.
 const glides=s.world===4||s.world===3&&s.winter.skating;
 if(glides){
   const maxSpeed=(s.world===4?walkTo?8.7:5.7:4.7)*(down('ShiftLeft','ShiftRight')?1.44:1);
   const factor=eye?0:maxSpeed/max(walkTo?.44:1,hypot(dx,dz)),ease=1-exp(-(walkTo?18:hypot(sx,sy)?9.5:12)*dt);
   const grip=s.world===3&&!walkTo&&onIce(s.x,s.z)?1-exp(-(sx||sy?6.7:4.7)*dt):ease;
   moveX=mix(moveX,dx*factor,grip);moveZ=mix(moveZ,dz*factor,grip)
 }else amble(dt,sx,sy,dx,dz);
 const x0=s.x,z0=s.z,{x:X,top:zMin,bottom:zMax}=worldBounds(s.world);
 const x=clamp(s.x+moveX*dt,-X,X),z=clamp(s.z+moveZ*dt,zMin,zMax);
 if(!blocked(x,s.z))s.x=x;
 if(!blocked(s.x,z))s.z=z;
 // A bush in the way of a guided walk: one step to the side, and on.
 if(!glides&&walkTo&&(s.x!==x)!==(s.z!==z)){
   const step=1.2*dt,beside=s.z!==z,X1=beside?s.x+clamp(walkTo.x-s.x,-step,step):s.x,Z1=beside?s.z:s.z+clamp(walkTo.z-s.z,-step,step);
   if(!blocked(X1,Z1)){s.x=X1;s.z=Z1}
 }
 speed=hypot(s.x-x0,s.z-z0)/Math.max(.0001,dt);
 if(!glides&&!halts&&speed<will.speed*.97)will.bump(speed);
 if(s.world===2)gardenStep(dt);
 if(s.world===2&&speed<.1&&stage.onPont(s.x,s.z))leaveTrace(s.giverny,s.x);
 // She may have to turn round before she gets anywhere.
 stalled=walkTo&&speed<.025?stalled+dt:0;
 if(stalled>(glides?0:.35)&&!(s.world===1&&wet?.state.grip<.9)){walkTo=null;note('The way is blocked. Try walking round.',2100)}
 // In the paintings a quiet moment comes first, then the finished picture.
 if(speed>.3)strolled=true;
 else if(strolled&&speed<.05){strolled=false;if(s.world===1||s.world===3||s.world===5)canvasRest.wake(6)}
 if(!glides){if(will.speed||will.pace)facing=will.heading}
 else if(speed>.14)facing=atan2(moveX,-moveZ);
 if(s.world===3)december.move();
 if(s.world===5&&!walkTo&&(sx||sy)&&coast.contact(blocked(x,z),x0,z0,dx,dz))return;
 const close=near(s);let label=close?here(s)[close][2]:'';
 if(!s.world&&abs(s.x)>11.86&&slots.includes(close)&&abs(s.z-here(s)[close][1])<1.98&&abs(s.x)>abs(x0)){enter(slotWorld(close,s));return}
 if(s.world===4){
   const index=stationList.findIndex(a=>a.id===close);
   if(index>=0)label=index<s.score.progress?'Hear the duet':index>s.score.progress?'First play at '+stationList[s.score.progress].title:'Play with Piet';
   if(close===goal(s))label='';
 }else if(s.world===5&&close)label=coastLabel(s,close);
 if(!s.world&&abs(s.x)<3.16&&s.z<=-10.23){enter();return}
 if(s.world===1&&(!walkTo?.id||walkTo.id==='gate')&&abs(s.x)<1.17&&abs(s.z-27)<.37&&s.z>z0){enter();return}
 if(s.world===1&&close==='vincent')label='Talk to Vincent';
 if(s.world===1&&close&&close!=='gate'&&close!=='vincent'&&!margins[close]){
   const tag=studyAt(close),canPaint=!complete(s,tag)&&!missing(s,tag);
   if(close==='boy')label=canPaint?'Paint with the boy':'Talk to the boy';
   else if(close==='woman'&&!canPaint)label='Talk to the woman';
   else if(canPaint)label=({wind:'Paint the wind',light:'Paint in the lamp',well:'Paint by the well',
     bridge:'Paint the bridge',pond:'Paint in the water',grove:'Paint in the gap',mill:'Paint the sails',letter:'Paint on the letter',
     crows:'Paint a way out',orbit:'Paint starlight',chart:'Paint constellations',almond:'Paint branches',quay:'Paint light'})[tag];
   else label=complete(s,tag)?'Remember the place':'Examine the place';
   $('paint').classList.toggle('ready',canPaint)
 }else $('paint').classList.remove('ready');
 if(!close&&goal(s)==='book')label='Join the sketches';
 if(s.world===3)label=winterLabel(s.winter,close);
 if(outlook)label=atDesk()?'Sign':'Keep walking';
 else if(s.world===2&&stage.walks.table.ready(activeGarden(),s.x,s.z))label='Take up the brush';
 else if(s.world===2&&studies.includes(close)&&close!=='pont')label=({moment:'Follow the dragonfly',table:'Look at the easel',roses:'Follow the butterfly'})[close];
 if(walkTo?.id)label='';
 const who=s.world===1&&town&&!wet.state.stuck?town.near(s.x,s.z):null;
 neighbour=who&&(!close||hypot(town.place(who).x-s.x,town.place(who).z-s.z)<(close===goal(s)?1.5:2.05))&&!walkTo?.id?who:null;
 atEdge=s.world===1&&!!golden?.near(s)&&mode==='play';if(atEdge){label='Touch the gold';$('paint').classList.remove('ready')}
 atLost=s.world===1&&mode==='play'&&!atEdge?lost?.near(s):null;if(atLost){label=relics[atLost].act;$('paint').classList.remove('ready')}
 if(neighbour&&!atEdge&&!atLost){label='Talk to '+town.name(neighbour);$('paint').classList.remove('ready')}
 if(label!==prompt){
  prompt=label;$('act').hidden=!label;
  $('act').innerHTML='<kbd>␣</kbd>'+label;
 }
 hot=close;
 if(elapsed-lastSaved>3){save();lastSaved=elapsed}
}
// Leaning in to listen. The eye glides from wherever it was to the face, the
// surroundings lose their edges on the way, and afterwards it glides back out.
// In a talk the lens leans in to the face, slowly, and leans back when there is
// something in the hands to see.
function leanIn(site){
  const now=elapsed,dt=min(.1,max(0,now-(lean.at??now))),end=dpos===dialog.length-1,hands=site==='vincent'&&!s.vincent&&end||site==='woman'&&s.well&&dpos===0||site==='boy'&&s.finished;
  if(mode!=='dialogue'||now-(lean.at??-9)>.5){lean.c=lean.cv=0;lean.hem=0}lean.at=now;const hem=min(.6,$('lines').clientHeight/innerHeight);lean.hem=lean.hem?lean.hem+(hem-lean.hem)*(1-exp(-dt*5)):hem;
  if(reduced.matches)return lean.c=hands?0:1;lean.cv+=dt*(5.5*((hands?0:1)-lean.c)-4.7*lean.cv);lean.c+=dt*lean.cv;return max(0,min(1,lean.c));
}
const lean={hem:0,c:0,cv:0,on:false,u:1,k:0,pos:new T.Vector3(),turn:new T.Quaternion(),was:new T.Vector3(),wasTurn:new T.Quaternion()};
function approach(dt){
  if(reel){lean.was.copy(cam.position);lean.wasTurn.copy(cam.quaternion);const n=film.shotAt(reel.t);cam.userData.portrait=n===1||n===2?.55:0;cam.userData.tripod=1;return}
  cam.userData.tripod=0;
  const on=s.world===1&&mode==='dialogue'&&(!!town?.talking||$('dialogue').classList.contains('conversation'));
  if(s.world!==1||reduced.matches){lean.on=on;lean.u=1;lean.k=on?1:0}
  else{
    if(on!==lean.on){lean.on=on;lean.u=0;lean.pos.copy(lean.was);lean.turn.copy(lean.wasTurn)}
    if(lean.u<1){
      lean.u=min(1,lean.u+dt/(on?1.15:.85));const e=lean.u**3*(lean.u*(6*lean.u-15)+10);
      cam.position.lerpVectors(lean.pos,cam.position,e);cam.quaternion.slerpQuaternions(lean.turn,cam.quaternion.clone(),e);
      cam.position.y=max(cam.position.y,valley.height(cam.position.x,cam.position.z)+.4);
      if(on)hero.root.visible=answering()||e<.22&&lean.pos.distanceTo(cam.position)<1.6;else hero.root.visible=e>.55;
      cam.updateMatrixWorld();
    }
    lean.k+=((on?1:0)-lean.k)*(1-exp(-dt*(on?2.6:4.5)));
  }
  lean.was.copy(cam.position);lean.wasTurn.copy(cam.quaternion);cam.userData.portrait=lean.k<.004?0:lean.k;
}
// On a wide phone 57 degrees of height is almost a hundred of width: walls
// beside the lens stretch and the traveller shrinks. In the valley the walk is
// seen through a longer lens. Conversations and studies keep the wide one.
const wideLens=()=>cam.aspect<.9?68:cam.aspect>2?57:55;
let walkLens=0;
function valleyLens(dt){
 const on=s.world===1&&cam.aspect>1.7&&mode==='play'&&!reel&&!room&&!recall?1:0;
 walkLens=reduced.matches?on:walkLens+(on-walkLens)*(1-exp(-dt*4.2));
 if(abs(on-walkLens)<.002)walkLens=on;
 return -(cam.aspect>2?10:6)*walkLens
}
function moveCam(dt,bob,nearGate){
 const lensShift=valleyLens(dt);
 if(reel){
   if(cam.fov!==wideLens()+lensShift){cam.fov=wideLens()+lensShift;cam.updateProjectionMatrix()}
   const {eye,look,hero:seen}=film.camera(reduced.matches?film.cuts[film.shotAt(reel.t)]+2.6:reel.t,cam.aspect<.87,valley.height);
   cam.position.set(...eye);cam.lookAt(...look);cam.userData.focus=cam.position.distanceTo(hero.root.position);hero.root.visible=seen;cam.updateMatrixWorld();return
 }
 if(s.world===3&&mode==='observe'){hero.root.visible=false;december.watch.camera(cam,stage,dt);return}
 if(s.world===3&&mode==='stock'){hero.root.visible=false;throwCamera(cam,stage.height);return}
 // Retain the framing for a fraction of a second as the traveller sets off.
 // The painting itself still wakes up on the very first pointer event.
 const rest=cam.userData.still||0;
 cam.userData.coastStill=s.world===5&&mode==='play'&&!reduced.matches?
   max(rest,(cam.userData.coastStill||0)*exp(-11*dt)):0;
 if(cam.userData.coastStill<.0005)cam.userData.coastStill=0;
 const room=s.world===5&&mode==='play'&&!reduced.matches?coastRoom(s,cam,yaw,pitch):0;
 const fov=wideLens()+7*room+lensShift;
 if(fov!==cam.fov){cam.fov=fov;cam.updateProjectionMatrix()}
 if(outlook){
   hero.root.visible=true;
   if(outlook==='heron'){
     pondPose(cam,sceneTime-flightAt);
     cam.userData.focus=hypot(cam.position.x-s.x,cam.position.y-.75,cam.position.z-s.z)
   }else{
     const close=atDesk();
     if(close!==deskWasClose){driftToward();deskWasClose=close}
     cam.userData.focus=outlook==='moment'?7.3:8.1;
     stage.walks[outlook].camera(cam,{...s,giverny:activeGarden()})
   }
   return
 }
 if(s.world===3){
   const skating=s.winter?.skating&&mode==='play';
   if((skating||mode==='dialogue'||mode==='frost')&&winterCamera(cam,skating?'skate':december.focus,stage.height)){
     hero.root.visible=!!skating;return
   }
 }
 const y=hero.root.position.y;
 if(s.world===2&&cam.userData.loupe&&mode==='play'){
   return studyView(cam,hero.root,s.x,y,s.z,yaw,pitch,bob);
 }
 if(s.world===4){
    yaw=pitch=0;cam.up.set(0,0,-1);
    cam.position.set(s.x,cam.aspect<.85?14.7:17.2,s.z);
    cam.lookAt(s.x,0,s.z);cam.updateMatrixWorld();hero.root.visible=true;return
 }
 if(mode==='study'){sight.frame(cam,dt,reduced.matches);hero.root.visible=false;return}
 if(mode==='fold'&&coast.threshold(cam,stage.height)){hero.root.visible=false;return}
 if(mode==='dialogue'&&s.world===5&&coast.closeup(cam,stage.height)){hero.root.visible=false;return}
 const long=cam.aspect<.87;
 // The angle on the ridge is composed around the moon, church and cypress.
 const ridge=s.world===1&&(mode==='play'||travel)?clamp((s.z-12.5)/8.5)*clamp((34-s.z)/8.5)*clamp((10-abs(s.x))/6)*clamp((cos(yaw)-.12)/.74):0;
 const close=hasPortrait(s.world)&&mode==='play'?(cam.userData.closeView||0):0;
 const vista=ridge*ridge*(3-2*ridge)*(1-close);
 const gestureTime=sceneTime-reachStarted;
 const closeUp=s.world===2&&!reduced.matches?sin(Math.PI*clamp(gestureTime/3.15))**2:0;
 const arm=1.38*room+mix((s.world===3?7.46:s.world===2?6.4-1.54*closeUp:long?5.52:s.world?5.12:4.23)*(mode==='art'?.83:1)+vista*.95,s.world===2?(long?2.63:2.43):s.world===3?(long?2.58:2.89):s.world===5?2.52:long?2.16:2.33,close);
 const inClos=s.world===2?clamp((-s.z-13)/16):0;
 const angle=pitch+[-.031,.152,.342,.209+.078*close,.152,.103][s.world]-vista*.077-inClos*.176;
 const aimY=y+(s.world?1.47:1.54)+bob+(s.world===5?.21*close:0)-.26*(close+closeUp*(1-close));
 // Frame the blossom to the right of the reaching hand. Let free look
 // take over as soon as the sight line moves away from the little cove.
 const lily=s.world===2?works[2].target:null;
 const cove=lily?clamp((4.7-hypot(lily[0]-s.x,lily[1]-s.z))/1.28)*
   clamp((cos(atan2(lily[0]-s.x,s.z-lily[1])-yaw-.69)-.66)/.33):0;
 const orbit=yaw-.23*closeUp+(long?cove*(.175+.137*closeUp+.088*close):0);
 let sinY=sin(orbit),cosY=cos(orbit);
 let back=arm*cos(angle),ox=-back*sinY,oz=back*cosY,oy=arm*sin(angle);
 let lim=1;const shoulder=(mode==='art'?-1.15:s.world?-.53-.76*vista+.108*close+1.12*cove+.19*closeUp:(long?-.84:-.96))*(long&&s.world?.46+.31*cove:1);
 let shift=shoulder,convergence=0;
 if(s.world&&mode==='play'){
   ({extent:lim,shift,convergence=0}=compose(s,cam,stage,sinY,cosY,arm,angle,shoulder,close,vista));
 }else{
   for(let i=2;i<=18;i++){
     const u=i/18,cx=s.x+u*(ox+cosY*shoulder),cz=s.z+u*(oz+sinY*shoulder);
     if(!s.world&&(abs(cx)>12.24||cz>hallEnd-.19||cz< -10.76)){lim=max(.15,u-.071);break}
     if(stage.colliders.some(b=>!b.low&&abs(cx-b.x)<b.w*.5+.15&&abs(cz-b.z)<b.d*.5+.15&&b.w+b.d>2.2)){lim=max(.20,u-.08);break}
   }
   shift*=lim;
 }
 const cx=s.x+ox*lim+cosY*shift,cz=s.z+oz*lim+sinY*shift;
 // Sample all the way from the boots to the camera. The ridge behind the
 // easel can be higher than either endpoint of this sight line.
 // Raise the horizon on the snowy shoulder, keeping the near figures
 // low in the frame. Fade back to the walking lens on the ponds.
 const overlook=s.world===3?clamp((y-1.6)/3.7)*clamp((cosY-.4)*2.1)*lim*(1-close):0;
 const groundAt=s.world===2?stage.cameraFloor:stage.height;
 let cy=max(groundAt(cx,cz)+.59,aimY+oy*lim+1.2*overlook);
 if(s.world){
   for(let i=2;i<=16;i++){
     const t=i/16,tx=mix(s.x,cx,t),tz=mix(s.z,cz,t);
     const required=groundAt(tx,tz)+.12+t*.66;
     cy=max(cy,y+.15+(required-y-.15)/t);
   }
 }
 // With a wall at her back the camera climbs over the shoulder instead of
 // hiding the traveller.
 const tight=s.world===1&&mode==='play'?clamp((.62-lim)/.42):0;
 cy+=1.15*tight;
 const lift=cy-(aimY+oy*lim+1.2*overlook);
 const adjust=s.world?lift*min(.78,2.7/(back*lim))*.92-.78*overlook:0;
 cam.position.set(cx,cy,cz);
 cam.userData.focus=hypot(cx-s.x,cy-y-1.22,cz-s.z);
 const reach=2.7-close*1.84,focusShift=shift-convergence;
 const liftView=s.world===5&&mode==='play'&&!reduced.matches?coastLift(s,cam,angle,sinY,cosY,back*lim,pitch)*(back*lim+reach):0;
 cam.lookAt(s.x+sinY*reach+cosY*focusShift,aimY+liftView-Math.tan(angle)*(1.51-.88*close)+vista*1.01+(s.world?0:.124)-adjust,s.z-cosY*reach+sinY*focusShift);
 // When the camera backs into a wall, look past the collar instead of clipping the head.
 hero.root.visible=lim*arm>(s.world===0?1.02:tight?.62:1.64);
 if(mode==='dialogue'&&s.world===2){
   hero.root.visible=false;
   cam.position.set(-14.84,3.05,long?-63.5:-66.3);
   cam.lookAt(-14.42,long?2.36:2.73,-68.93);
 }
 // Keep the remaining spark at the centre of the actual glass even when
 // the mobile palette takes up more space than the desktop one.
 const spark=mode==='art'&&s.world===1&&draw.lantern();
 if(spark){
   const h=stage.height(2,-4)+2.93;
   const d=long?1.64:1.55,offset=(.5-spark[1])*2*d*Math.tan(cam.fov*PI/360);
   hero.root.visible=false;cam.position.set(2,h-offset,-4+d);
   cam.lookAt(2,h-offset,-4);cam.userData.focus=d
 }
 if(answering()){hero.root.visible=true;hero.own.frame(cam,min(.6,$('lines').clientHeight/innerHeight),elapsed);return}
 if(mode==='dialogue'&&s.world===1&&town?.frame(cam,min(.6,$('lines').clientHeight/innerHeight))){hero.root.visible=false;return}
 // The last conversation is framed around two versions of the player's own drawing.
 if((mode==='dialogue'||mode==='reveal')&&s.world===1){
   const site=near(s);
   if(excursions[site]||site==='grove'&&hasStudy(s,'grove')){
     const [x,z]=places[site],H=stage.height(x,z),up=site==='orbit'?4.36:site==='almond'?2.78:2.05;
     cam.position.set(x-4.9*sinY,H+1.57,z+4.9*cosY);cam.lookAt(x+4*sinY,H+up,z-4*cosY);hero.root.visible=false;cam.updateMatrixWorld();return
   }
   const location=near(s);
   if(location==='bridge'){
    hero.root.visible=false;cam.position.set(22.7,cam.aspect<.87?5.8:3.9,cam.aspect<.87?-25:-21);cam.lookAt(26,-.1,-13)
   }else if(location==='pond'&&s.linked){
    hero.root.visible=false;cam.position.set(29.35,cam.aspect<.87?6:4, -26.15);cam.lookAt(29.4,-.78,-30.05);
   }else if(frameSpeaker(cam,stage,location,s,dpos,leanIn(location),lean.hem))hero.root.visible=false;
   else if(location==='mill'||location==='letter'||margins[location]){
    hero.root.visible=false;
    const [x,z]=places[location],y=stage.height(x,z);
    if(location==='mill'){
      cam.position.set(x-6,y+4.4,z+(cam.aspect<.87?19:14));cam.lookAt(x,y+5.9,z-2.8)
    }else if(location==='letter'){
      cam.position.set(x+1.6,y+1.81,z+.9);cam.lookAt(x,y+1.14,z-2.2)
    }else{
      cam.position.set(x+.77,y+1.85,z+1.65);cam.lookAt(x,y+.94,z)
    }
   }
 }
 cam.updateMatrixWorld()
}

// The same closed-eye gesture that rebuilds the gallery reveals the
// flat source in the paintings. The whole canvas always fits the viewport.
function remember(g,w,h,t){
 const id=s.world,img=images[id].image;
 const caption=id===5?'Game study after Salvador Dalí':works[id].by+'  ·  '+works[id].year;
 const fit=min((w-32)/img.width,(h-106)/img.height);
 if(fit<=0)return;
 const W=img.width*fit,H=img.height*fit,x=(w-W)*.5,y=(h-H)*.5-9;
 const a=clamp(closed*1.08);g.save();
 g.globalAlpha=a;g.fillStyle=['','#0c182b','#17272e','#202119','#171a25','#120f15'][id];
 g.fillRect(0,0,w,h);
 // Recede from the living scene into the still painting in the dark.
 const v=clamp((closed-.11)*1.25);
 const scale=1+(reduced.matches?0:.19)*(1-v)**2;
 g.translate(w/2,h/2);g.scale(scale,scale);g.translate(-w/2,-h/2);
 g.globalAlpha=v;
 g.shadowColor='#000b';g.shadowBlur=27;g.shadowOffsetY=9;
 g.drawImage(img,x,y,W,H);g.shadowColor='transparent';
 g.strokeStyle='#e2cc9c88';g.lineWidth=.85;g.strokeRect(x-.5,y-.5,W+1,H+1);
 g.globalAlpha=v*v;g.textAlign='center';g.fillStyle='#ffedcd';
 g.font='500 '+min(28,max(20,w*.041))+'px Ink, serif';
 g.fillText(works[id].title,w*.5,y+H+29,w-35);
 g.font='13px system-ui, sans-serif';g.fillStyle='#edd8b8cd';
 g.fillText(caption,w*.5,y+H+51,w-38);g.restore()
}

function effects(t){
 if(travel?.push&&travel.swapped)return;
 veil.style.opacity='';
 const w=veil.width,h=veil.height;fx.clearRect(0,0,w,h);
 if(travel?.push)return;
 if(travel){crossing(fx,w,h,travel,images);return}
 if(!s.world&&!reduced.matches)dust(fx,w,h,t,cam);
 document.body.classList.toggle('remember',s.world>0&&closed>.21&&!travel);
 if(closed<.008)return;
 if(s.world){remember(fx,w,h,t);return}
 fx.globalAlpha=closed;fx.fillStyle='#061425';fx.fillRect(0,0,w,h);
 fx.globalCompositeOperation='lighter';
 for(let i=0;i<26;i++){
  const R=w*.4,X=w*(sin(t*.19+i*2.51)*.59+.5),Y=h*(cos(t*.29+i*6.66)*.69+.5);
  const gr=fx.createRadialGradient(X,Y,0,X,Y,R);gr.addColorStop(0,['#ce853748','#218a9f66','#3d53a777','#aa27386c'][i%4]);gr.addColorStop(1,'#00000000');
  fx.fillStyle=gr;fx.fillRect(X-R,Y-R,2*R,2*R)
 }
 for(let i=0;i<86;i++){
  const a=i*6.69+t*.106,x=w*(.5+.36*cos(a)),y=h*(.5+.33*sin(a*1.12));
  fx.lineWidth=.5+(i%9)*.3;fx.strokeStyle=['#ffe2b533','#789dbb23','#f9a45730'][i%3];
  fx.beginPath();fx.moveTo(x,y);fx.bezierCurveTo(x+.24*w*cos(a),y+.48*h*sin(a),x+.25*w*cos(a+2),y+.3*h*sin(a+1.5),x+.28*w*cos(a+.5),y+.24*h*sin(a+1));fx.stroke()
 }
 fx.globalAlpha=1;fx.globalCompositeOperation='source-over'
}
let elevated=false;
const walkScale={1:1,2:1};
function motionScale(){return prefs.quality==='high'?1:min(walkScale[s.world]??1,resolution)}
function pixelDensity(){
 const {quality}=prefs;
 return Math.min(quality==='high'?2:1.7,devicePixelRatio,Math.sqrt((quality==='high'?3400000:quality==='light'?1150000:2350000)/(innerWidth*innerHeight)));
}
function resize(){
 if(!renderer)return;artStill=false;canvasRest.wake();
 if(city){renderer.setPixelRatio(cityGrain());renderer.setSize(innerWidth,innerHeight);veil.width=innerWidth;veil.height=innerHeight;return}
 cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.9?68:cam.aspect>2?57:55;cam.updateProjectionMatrix();
 elevated=false;renderer.setPixelRatio(pixelDensity()*motionScale());
 renderer.setSize(innerWidth,innerHeight);
 veil.width=innerWidth;veil.height=innerHeight;
}
window.addEventListener('resize',resize);
let last=0,frames=0,avg=0,artStill=false,landscapeLag=0;
function frame(now){
 requestAnimationFrame(frame);
 let raw=min(.65,(now-last)/1000);last=now;
 if(document.hidden||!ready||!started||['panel','journal','cover','knife'].includes(mode))return;
 if(mode==='art'&&artStill&&(renderer.software||$('art').classList.contains('board')))return;
 // Do not wait for sixty frames in a large landscape to identify a very slow GPU.
 // Keep the full resolution exposure for every finished painting.
 const landscapeMotion=(s.world===2||s.world===1)&&mode==='play'&&cam.userData.still!==1;
 landscapeLag=landscapeMotion&&raw>.11?landscapeLag+1:0;
 if(lens&&landscapeLag===6&&motionScale()>.64){
   walkScale[s.world]=.64;resize();frames=avg=0
 }
 const sluggish=landscapeMotion&&landscapeLag>=3;
 let dt=clamp(raw,.001,renderer.software?.55:sluggish?.24:.085);
 if(recall)return memoryFrame(min(dt,.085),raw);
 if(city)return cityFrame(even(raw),raw);
 if(mode==='play'){
   if(cam.userData.still!==1){frames++;avg+=raw}
   if(!renderer.software&&frames>=60){if(avg>2.42&&motionScale()>.64){
     const next=max(.64,motionScale()*.85);
     if(walkScale[s.world])walkScale[s.world]=next;else resolution=next;
     resize()
    }frames=avg=0}
   if(eye)held+=dt;
   closed=mix(closed,eye?1:0,1-exp(-5*dt));const reps=Math.ceil(dt/.05);for(let n=0;n<reps&&mode==='play';n++)move(dt/reps)
 }
 if(travel)tickTransition(dt);
 // The streets have just opened: they have an eye and a frame of their own.
 if(city)return;
 if(mode==='study')sight.tick(dt);
 // The playing field and the lens settle together. Keep the metronome
 // independent so a held note can ring out after the last visible step.
 const zoom=detailView.tick(dt,reduced.matches);
 const flying=outlook==='heron'&&sceneTime-flightAt<9.78;
 $('hud').classList.toggle('takingFlight',flying);
 const busy=flying||s.keepMoving||lightNow>0&&lightNow<1||mode!=='play'&&mode!=='study'||!!travel||eye||closed>.008||speed>.008||!!walkTo||stick.id!==null||
   (drag.id!==null&&!drag.compare)||sight.dragging||detailView.active||keys.size>0||abs(zoom-(cam.userData.closeView||0))>.0001||music.active();
 const still=canvasRest.tick(raw,s.world,busy,reduced.matches);
 const frozen=still===1 && cam.userData.still===1;
 cam.userData.still=still;
 cam.userData.closeView=zoom;
 if(mode==='study')sight.fade(still);
 if(frozen&&!relight){
   if(s.world===4)music.tick(sound.boogieTime(sceneTime),0,null,hot,true);
   return
 }
 if(!frozen)oilPrint.clear();
 if(frozen&&relight)hourLabel();
 relight=false;
 elapsed+=dt*(1-still);sceneTime+=dt*(1-still);
 if(s.world===3&&!travel){
   if(mode==='stock')december.stock.tick(dt);
   else if((mode==='play'||mode==='observe')&&!eye)december.watch.tick(dt*(1-still));
 }
 hudRest(dt);advise(dt);
 const nearGate=s.world?0:clamp((8-distance(0,-11))/7);
 const touching=!s.world&&slots.includes(hot)&&distance(...here(s)[hot])<2;
 const y=stage.height(s.x,s.z);contact.position.set(s.x,y+.044,s.z);
 const gradient=.3;contact.rotation.order=s.world===2?'ZXY':'YXZ';contact.rotation.x=-PI/2-Math.atan((stage.height(s.x,s.z+gradient)-stage.height(s.x,s.z-gradient))/(gradient*2));
 // The deck arches across X. Keep the contact shade flat against its planks.
 contact.rotation.z=s.world===2&&stage.onPont(s.x,s.z)?Math.atan((stage.height(s.x+gradient,s.z)-stage.height(s.x-gradient,s.z))/(gradient*2)):0;
 const phase=travel?mix(+!!travel.from,+!!travel.to,clamp((travel.t-.15)/1.52)):+!!s.world;
 const gesture=eye?'eyes':mode==='art'?'paint':travel?.push&&!travel.push.back&&travel.t<1.0?'walk':travel?.push?.back?'idle':travel||nearGate>.74||touching?'touch':mode==='dialogue'?'listen':speed>.22?'walk':hot&&!reel?'look':'idle';
 let landings;
 if(s.world===2){
   if(!frozen)landings=walkGarden(hero,stage,{x:s.x,z:s.z,facing,speed,phase,gesture,t:sceneTime,elapsed,dt,reachStarted,reduced:reduced.matches,pace:mode==='play'&&!travel?will.pace:0});
 }else{
   walkAbout(hero,stage,{x:s.x,z:s.z,facing,speed,phase,gesture,elapsed,dt,span:dt,
     pace:travel||s.world===3&&s.winter.skating?undefined:mode==='play'?will.pace:0,
     stuck:s.world===1&&wet?wet.state:null,reduced:reduced.matches,brush:s.world===1&&!!s.vincent&&!hasStudy(s,'dawn'),
     target:hot?here(s)[hot]:null,cargo:cargo(s)?.id,notice:reduced.matches?null:surroundings(),hail:s.world===1?town?.hello:undefined,
     pet:petting(),far:cam.position.distanceTo(hero.root.position),say:s.world===1?herLine():null
   });
 }
 if(!frozen){
   // A previous transitional zoom must not feed back into the destination.
   if(glide&&!outlook&&cam.zoom!==1){cam.zoom=1;cam.updateProjectionMatrix()}
   moveCam(dt,.013*sin(elapsed*1.6)*(1-still),nearGate);
   if(room){
     room.t+=dt;hero.root.visible=false;const talking=mode==='dialogue'&&dpos>0;house.frame(cam,room.t,talking);
     if(house.hands)house.hands.mouth.Vincent=sound.scape.level(voices.Vincent)??undefined;house.tick(elapsed,cam,talking?{...stageLine('memory'),last:false}:null,reduced.matches);
     house.scene.userData.clock=elapsed;cam.userData.portrait=house.hands?.55*clamp((room.t-5)/2):0;
   }else approach(dt);finishDrift(dt);
   if(travel?.push&&!s.world)pushIn(travel.push.back?travel.swapped?1-(travel.t-travel.at)/2.5:0:(travel.t-.35)/(travel.swap-.35));
 }
 if(s.world>1){
  if(s.world===3)december.guide(walkTo?.id,pathButton,mode==='play'&&!eye);
  stage.threshold(cam);
  const t=s.world===4?sound.boogieTime(sceneTime):sceneTime;
  const state=s.world===4?music.tick(t,speed,walkTo?.id,hot,mode==='play'&&!eye):{awake:!!s.discoveries[s.world]};
  if(s.world===5){
    Object.assign(state,s.hour,{still:reduced.matches,reading:coast.reading,study:sight.id,...sight.effects});
    coast.guide(walkTo?.id,t,mode==='play'&&!eye)
  }
  if(s.world===2)Object.assign(state,{garden:activeGarden(),promenade:outlook,hero,landings,footfall:sound.footfall,awake:!!activeGarden().studies?.moment});
  stage.tick(t,{...state,x:s.x,z:s.z,speed,eyes:closed,shot:december.stock.shot,winter:s.winter,reduced:reduced.matches},cam)
  if(s.world===2)gardenWay()
 }else if(s.world===1){
  const now=outside();
  sky(cam,elapsed,now.wind,s.afterglow,now);valley.tick(elapsed,now,cam,reduced.matches);landmarks(elapsed,now,cam,reduced.matches);updateWay(sceneTime);guide.strength(.95-.95*still);
  villageScene.userData.clock=reduced.matches?0:elapsed;
  if(town.talking&&mode!=='dialogue')town.release();
  if(vincentSpeech){vincentSpeech.t+=dt;const q=vincentSpeech.line.find(a=>vincentSpeech.t<a.at+a.len),heard=sound.scape.level(voices[vincentSpeech.who]);objTick.mouth[vincentSpeech.who]=heard??(q?vincentSpeech.t>q.at?q.open*sin(PI*(vincentSpeech.t-q.at)/q.len):0:0);if(!q&&!(heard>0)){objTick.mouth[vincentSpeech.who]=undefined;vincentSpeech=null}}
  // Now and then the painter mutters about his work to nobody in particular.
  const dv=hypot(s.x+3,s.z-15),work=objTick.mouth;
  if(mode==='play'&&!heroSays&&!vincentSpeech&&dv>2.6&&work.watching<.5&&work.work!==mutteredAt){
    const own=mutters[work.work];
    if(own&&work.since>own[1]&&work.since<own[1]+2.5){
      const own2=own[0].map(i=>phrases.vincent.hum[i]).filter(l=>!morning(s)||!nightly.test(l[0])),line=own2.length&&town.director.draw('vincent'+work.work,own2,160);
      if(line)town.director.propose({who:'vincent',line,kind:'act',key:'vincent'+work.work,d:dv,reach:10.5,play:()=>{
        mutteredAt=work.work;const [text]=line,length=sound.scape.seconds(voices.Vincent,text)||2.5;
        const at=hearing(-3,15);vincentSpeech={who:'Vincent',t:0,line:sound.speak(voices.Vincent,text,.8*at[0],at[1])};return length;
      }});
    }
  }
  if(work.work!==mutteredAt)mutteredAt='';
  // Everybody who is speaking is heard from where they stand.
  if(mode!=='dialogue'){
    if(vincentSpeech?.who==='Vincent'){const at=hearing(-3,15);sound.scape.place(voices.Vincent,.8*at[0],at[1],at[2])}
    for(const p of town.people)if(p.speak){const at=hearing(p.x,p.z);sound.scape.place(p.def.voice,(p.loud||.7)*at[0],at[1],at[2])}
  }
  if(!frozen){
   wet.tick(elapsed,{x:s.x,z:s.z,speed,trying},hero);cat.tick(elapsed,s,cam,speed);unfinished.tick(elapsed,{x:s.x,z:s.z,speed},reduced.matches);golden.tick(elapsed,s,!!s.folk?.gaspard?.gold);lost.tick(elapsed,s,cam);
   // The picture only comes to rest where nobody is left to move in it.
   const c=cat.cat,company=town.people.some(p=>!p.hidden&&hypot(p.x-s.x,p.z-s.z)<9)||hypot(s.x+3,s.z-15)<9||hypot(s.x+20,s.z+23.9)<8||hypot(s.x+4.2,s.z+11)<8||c.paint>.3&&hypot(c.x-s.x,c.z-s.z)<7;
   if(mode==='play'&&!eye&&!s.keepMoving&&company||c.mode==='come'||c.mode==='purr'||wet.state.stuck)canvasRest.wake(.4);
   if(heroSays){heroSays.age+=dt;Object.assign(heroSays,{x:s.x,y:hero.root.position.y+2.08,z:s.z});if(heroSays.age>heroSays.life)heroSays=null}
   saying();
   // The director keeps everybody quiet while a page, a menu or a study is open.
   town.director.hold(mode!=='play'||eye);
   town.tick(elapsed,Object.assign(me,{x:s.x,z:s.z,facing,speed,well:s.well,mouth:objTick.mouth,talk:stageLine(near(s))}),cam,reduced.matches);
   const player=town.place('sylvain');sound.fiddle(player.act==='fiddle'&&player.motion<.3?clamp(1.05-hypot(player.x-s.x,player.z-s.z)/17):0);
  }
  objTick(elapsed,now,mode==='dialogue'&&near(s)==='pond'?dpos:-1,cam,
   stageLine(near(s)),reduced.matches);
  for(let i=0;i<gallery.length;i++){const m=gallery[i];m.position.y=m.userData.base+.045*sin(i+elapsed*1.3);if(m.userData.kind==='wind')m.rotation.z=.07*sin(elapsed*1.08+i)}
 }else{
  museumScene.userData.clock=reduced.matches?0:elapsed;museumScene.userData.frugal=motionScale()<.72;
  museum.tick(elapsed,nearGate,cam);
  if(echo.root.visible){echo.tick(elapsed*.8,dt,0,.4,'paint');echo.root.position.x=sin(elapsed*.55)*.34}
  if(surface){surface.uniforms.clock.value=elapsed;surface.uniforms.gate.value=nearGate;surface.uniforms.shift.value=s.x/14}
 }
 sound.update(dt,s.world,nearGate,speed,closed,s.world===2?.7*clamp((8-stage.bank(s.x,s.z))/8):s.world===1?clamp((10-distance(26,-13))/10):0,s.world===3?{x:s.x,z:s.z,winter:s.winter,time:sceneTime}:null,hero.footprints,soundState());
 contact.visible=hero.root.visible&&s.world!==4&&!(s.world===2&&stage.wet(s.x,s.z));
 ground.update(s,stage,speed,dt,contact.visible,hero);
 stage.traces?.(sceneTime,s.x,s.z,hero.footprints,speed,wet?.state);
 // The adaptive walk resolution should never determine the detail of
 // a finished print. Keep the larger buffer through all four exposures.
 const highDetail=lens&&motionScale()<1&&(s.world===1||s.world===2)&&still===1;
 if(lens&&highDetail!==elevated){
   elevated=highDetail;
   renderer.setPixelRatio(pixelDensity()*(highDetail?1:motionScale()));
 }
 settleIn(dt);const stageNow=room?house.scene:scene;
 if(reel)playReel(dt);
 if(countAt&&mode==='play'&&!reel&&(countAt-=dt)<.2)tellCount();
 const today=s.world===1?daylit(dt):0;cam.userData.day=room?0:today;if(s.world===1){villageScene.userData.day=lens?today:0;town.morning=today>.5}if(!reel&&objTick)objTick.mouth.dawn=morning(s)&&s.dawned?1:0;
 if(lens)lens(stageNow,cam,s.world,mode==='dialogue');
 else renderer.render(stageNow,cam);
 if(s.world===2&&still===1)oilPrint.finish(renderer.domElement,scene.userData.hour);
 if(mode==='art')artStill=true;
 if(mode==='fold'){coast.crossing(dt,fx);return}
 if(s.world===4&&!travel&&closed<=.008){
   fx.clearRect(0,0,veil.width,veil.height);if(still<1){veil.style.opacity=String(1-still);music.draw(fx,cam,walkTo)}
   else veil.style.opacity='';
   atStart=0;
   document.body.classList.remove('remember')
 }else if(!s.world||closed>.008||travel||atStart){effects(elapsed);atStart=closed>.008||travel?1:0}
 if(travel?.push)lastFrame();
}
// The traveller's own attention: who is near, what hangs there, what purrs.
const notice=makeNotice(),nearby=[];
// Close enough to a cat that wants it: turn to it and go down on the heels.
function petting(){
  if(s.world!==1||!cat||cat.cat.mode!=='purr'||speed>.05||mode!=='play'||eye||walkTo)return false;
  facing=atan2(cat.cat.x-s.x,-(cat.cat.z-s.z));return true;
}
const theSun=[0,0,0,1];
function surroundings(){
  nearby.length=0;
  if(reel){theSun[0]=s.x+33;theSun[1]=s.z-95;theSun[2]=15;return theSun}
  if(mode!=='play'&&mode!=='observe'||eye||travel||cam.userData.still>.2)return null;
  if(s.world===1&&town){
    for(const p of town.people)if(!p.hidden)nearby.push({id:p.def.id,x:p.x,z:p.z,y:valley.height(p.x,p.z)+1.62*p.def.build.h,pull:p.speak?1:.62,reach:p.speak?7:5,live:true});
    const c=cat.cat;if(c.paint>.5)nearby.push({id:'cat',x:c.x,z:c.z,y:valley.height(c.x,c.z)+.3,pull:.95,reach:6,live:true});
    nearby.push({id:'vincent',x:-3,z:15,y:valley.height(-3,15)+1.6,pull:.9,reach:7.5,live:true},{id:'boy',x:-20,z:-23.9,y:valley.height(-20,-23.9)+1.5,pull:.85,reach:6,live:true},
      {id:'woman',x:-4.2,z:-11,y:valley.height(-4.2,-11)+1.5,pull:.7,reach:5,live:true},{id:'lamp',x:2,z:-4,y:valley.height(2,-4)+2.9,pull:s.light?.6:.2,reach:6},
      {id:'moon',x:s.x+16,z:s.z-30,y:26,pull:.34,reach:60},{id:'whirl',x:s.x-8,z:s.z-34,y:24,pull:.36,reach:60});
  }else if(!s.world){
    const places=here(s);for(const id of slots)if(places[id])nearby.push({id,x:places[id][0]*1.35,z:places[id][1]+(places[id][0]?0:-2),y:2.1,pull:.75,reach:8});
    for(const z of [19,25,31,37])for(const x of [-11.6,11.6])nearby.push({id:'bay'+x+z,x,z,y:2.2,pull:.5,reach:11});
  }
  return notice(elapsed,{x:s.x,z:s.z,facing},nearby);
}
// What Vincent mutters goes with what his hands are doing, and when.
const mutters={paint:[[0,5],3.4],measure:[[1,2],2.2],ponder:[[4,6],2.4],back:[[3],2],sweep:[[3],1.6],gaze:[[6,7],2.4],trace:[[1,6],2.6]};
let mutteredAt='';const me={};
// Distance, direction from the camera and the dullness of air: volume, pan, tone.
function hearing(x,z){
  const dx=x-s.x,dz=z-s.z,d=hypot(dx,dz),side=d<.4?0:(dx*cos(yaw)+dz*sin(yaw))/d;
  return [clamp(1.12-d/12.5)**1.25,.72*side*min(1,d/3.2),max(1500,16000/(1+(d/5.5)**2))];
}
// What the ears need to know: the ground underfoot, who speaks, what is near.
const surfaceAt=()=>{
  if(!s.world)return museum.surface?.(s.x,s.z)||'marble';
  if(s.world===3)return 'snow';if(s.world===5)return 'sand';
  if(wet?.state.stuck||wet?.state.grip<.8)return 'goo';
  if(edge(s.x,s.z)>.3)return 'canvas';
  if(hypot(s.x-78,s.z+41)<9||s.bridge&&hypot(s.x-26,s.z+13)<4.5)return 'wood';
  return abs(s.x)<17&&s.z>-21&&s.z<4?'cobble':'grass';
};
const soundState=()=>{
  const player=town?.place('sylvain');
  return {s,mode,started,yaw,day:s.world===1&&!room?lightNow||0:0,surface:surfaceAt(),indoors:!!room,speaker:mode==='dialogue'?dialog[dpos]?.[0]:'',study:paintingNow,effort:hero.acting?.effort||0,
    lamps:museum.lamps,fiddlePan:player?clamp(((player.x-s.x)*cos(yaw)+(player.z-s.z)*sin(yaw))/8,-.8,.8):0};
};
let paintingNow='';
let surface;
function portalShader(map){
 surface=new T.ShaderMaterial({uniforms:{art:{value:map},gate:{value:0},clock:{value:0},shift:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
 uniform sampler2D art;uniform float gate,clock,shift;varying vec2 v;
 void main(){
  vec2 q=v;
  float top=smoothstep(.25,.55,q.y);
  vec2 r=q-vec2(.55,.78);float l=length(r);
  q+=vec2(-r.y,r.x)*sin(20.*l-clock*.74)*(.022+gate*.18)*exp(-l*5.)*top;
  q.x+=sin(v.y*34.+clock)*.004*gate+shift*(.39-v.y)*gate*.38;
  q.y+=sin(q.x*24.+clock)*.006*gate;
  vec3 c=texture2D(art,clamp(q,0.,1.)).rgb;gl_FragColor=vec4(c*(1.+.14*gate),1.);
  #include <colorspace_fragment>
 }`});
 const screen=new T.Mesh(new T.PlaneGeometry(6.316,5),surface);screen.position.set(0,2.7,-10.984);museumScene.add(screen)
}
function awaken(){
 if(!ready||started)return;
 if(sound.enabled){sound.start();setTimeout(()=>{if(sound.enabled&&!sound.audible&&!document.hidden)note('Tap the screen once more to wake the sound.',6000)},2600)}started=true;switchScene();show('play');save();heading(works[s.world].title);
 if(s.world!==4&&(s.world!==1||s.noGuide))note(haveSave?hint(s):interactiveTouch?'Your left thumb walks. Swipe on the right to look around.':'Walk with WASD or the arrow keys. Drag to look around.',5000);
 last=performance.now();requestAnimationFrame(frame)
}
// Her own thoughts first, then whoever is talking nearby.
function saying(){
 let text=heroSays?.text||'',own=!!text;
 if(!text&&prefs.captions){
  let near=8.5;
  for(const p of town.people)if(p.say&&!p.hidden){const d=hypot(p.x-s.x,p.z-s.z);if(d<near){near=d;text=(p.def.short||'')+': '+p.say}}
 }
 const on=!!text&&mode==='play',c=$('caption');
 c.classList.toggle('on',on);if(on&&c.textContent!==text)c.textContent=text;c.style.setProperty('--mark',own?'#b3262c':'var(--p1)');
 document.body.classList.toggle('saying',on)
}
// Walk for a few seconds and the picture is all there is. Stop, or touch
// anything, and the goal and the brush are back.
let strolled4=0;
addEventListener('pointerdown',e=>{if(!$('joystick').contains(e.target))strolled4=0},true);
function hudRest(dt){
 const walking=mode==='play'&&speed>.25;strolled4=walking?strolled4+dt:0;
 document.body.classList.toggle('strolling',walking&&strolled4>3.6);
 document.body.classList.toggle('pausing',mode==='play'&&speed<.05)
}
// One piece of advice at a time, the first time it is of any use.
let adviceWait=0;
function advise(dt){
 if(mode!=='play'||s.world===4||s.noGuide||travel||eye||outlook||heroSays||(adviceWait-=dt)>0||Number($('note').style.opacity))return;
 const known=s.tips??={},touch=interactiveTouch;
 const pace=['pace',speed>.6&&!walkTo,touch?'A light push is a stroll. Push the stick all the way to run.':'Hold Shift to run.'];
 const list=s.world>1?[pace]:[
  ['frame',!s.world,'Walk straight into a painting to begin.'],
  ['goal',s.world===1&&!pathButton.hidden,touch?'Tap the goal to be led there.':'Press H to be led to the goal.'],
  pace,
  ['menu',s.world===1&&s.light,'The sketchbook and the map are in the menu, up to the right.'],
  ['carry',!!cargo(s),'You are carrying something. Somebody else needs it.'],
  ['still',s.world===1&&s.confide,'Stand still for a while, and the view becomes a painting.'],
  ['eye',s.world===1&&s.boy,touch?'Hold the eye to see the painting as it really hangs.':'Hold R to see the painting as it really hangs.']
 ];
 const next=list.find(([id,now])=>now&&!known[id]);if(!next){adviceWait=4;return}
 known[next[0]]=true;adviceWait=26;note(next[2],5200);save()
}
// Her own line in a conversation: then the picture belongs to her.
const answering=()=>mode==='dialogue'&&s.world===1&&!room&&!!hero.own?.shown&&dialog[dpos]?.[0]==='You'&&!!dialog[dpos][1];
// What she is saying, or what is being said to her. Her face follows it.
function herLine(){
 const level=sound.scape.level(voices.hero)??undefined;
 if(heroSays)return {text:heroSays.text,seconds:sound.scape.seconds(voices.hero,heroSays.text)||0,age:heroSays.age,level};
 const line=mode==='dialogue'?stageLine(near(s)):null;if(!line)return null;
 return line.mine?{text:line.text,seconds:line.long,age:line.age,level}:{hears:true,text:line.text,seconds:line.seconds,who:line.site,age:line.age,tone:line.tone,heard:line.heard};
}
function heroSay(line){const [text,under]=bilingual(line);heroSays={key:'hero',text,under,age:0,life:2.4+text.length*.045};if(town){sound.scape.quiet();town.director.claim(sound.scape.seconds(voices.hero,text)||2,7)}sound.speak(voices.hero,text,.9)}
async function init(){
 const loader=new T.TextureLoader();
 const [art,monet,hunt,portrait,boogie,dream,night,masonry,salvador,creus,mountains,mirage]=await Promise.all(['night','nymph','hunters','portrait','boogie','dream','firmament','maison','salvador','creus','alpilles','mirage'].map(async name=>{
   const tex=await loader.loadAsync(assetURL(name+'.jpg'));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
 }));
 portraitArt=salvador;capeArt=creus;mirageArt=mirage;
 const el=document.createElement('canvas'),context=el.getContext('webgl2',{antialias:false,powerPreference:'high-performance',alpha:false});
 renderer=context?new T.WebGLRenderer({canvas:el,context,antialias:false,alpha:false}):await makeRaster({printPixels:1350000,pixelRatio:Math.min(2,devicePixelRatio)});
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;renderer.setClearColor(0x1b2b48);
 view.appendChild(renderer.domElement);oilPrint=makePrint(view);cam.userData.deferOil=true;resize();
 if(!renderer.software)lens=makeLens(renderer);ground=makeGrounding();
 images.push(null,art,monet,hunt,boogie,dream);
 // A linen mount keeps the full artwork at its native aspect when frames
 // trade places behind the visitor's back.
 const mounted=images.slice(2).map(({image})=>texture(canvas(1024,887,(g,w,h)=>{
   const q=min((w-8)/image.width,(h-8)/image.height),W=image.width*q,H=image.height*q;
   // Raw linen on board, woven thread by thread, with a bevelled window and a
   // narrow gilt slip that throws its shadow on the picture.
   g.fillStyle='#a08c70';g.fillRect(0,0,w,h);let n=77;const r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
   for(let i=0;i<w;i+=2){g.fillStyle=`rgba(${r()<.5?'58,40,26':'255,240,212'},${.05+.13*r()})`;g.fillRect(i,0,1,h)}
   for(let i=0;i<h;i+=2){g.fillStyle=`rgba(${r()<.5?'58,40,26':'255,240,212'},${.05+.13*r()})`;g.fillRect(0,i,w,1)}
   for(let i=0;i<900;i++){g.fillStyle=r()<.5?'#5a422d55':'#fff0d455';if(r()<.5)g.fillRect(r()*w,r()*h,4+r()*26,1.6);else g.fillRect(r()*w,r()*h,1.6,4+r()*26)}
   const X=(w-W)/2,Y=(h-H)/2,rim=(d,c)=>{g.fillStyle=c;g.fillRect(X-d,Y-d,W+2*d,H+2*d)};
   g.save();g.shadowColor='#1c0f0acc';g.shadowBlur=16;g.shadowOffsetY=5;rim(11,'#efe2c6');g.restore();rim(11,'#f3e8d0');rim(8,'#c9b48f');rim(6,'#8a5a22');rim(5,'#e9b95e');rim(2,'#5b3512');
   g.drawImage(image,X,Y,W,H);
   const fall=g.createLinearGradient(0,Y,0,Y+14);fall.addColorStop(0,'#0008');fall.addColorStop(1,'#0000');g.fillStyle=fall;g.fillRect(X,Y,W,14)
 })));
 museum=makeMuseum(museumScene,art,mounted,(()=>{
   // Studies for the new bays: other corners of the same pictures.
   const part=(t,x,y,k)=>{const c=t.clone();c.repeat.set(k,k);c.offset.set(x,y);c.needsUpdate=true;return c};
   return [part(hunt,.05,.3,.5),part(art,.02,.42,.46),creus,part(monet,.2,.25,.55)];
 })());museum.height=()=>0;
 // An earlier save may be standing on the newly placed painter's case.
 if(!s.world&&abs(s.x+2.62)<1.1&&abs(s.z-6.65)<.78)s.x=-1.49;
 portalShader(art);museum.change(s.changes);
 echo=makeFigure({shade:true});echo.root.position.set(0,.35,hallEnd-.04);echo.root.scale.set(.98,1.13,.035);museumScene.add(echo.root);
 hero=makeFigure();hero.root.rotation.y=-facing;contact=shadow(museumScene,0,0,0,1.3,1.05);
 await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,10)));
 masonry.wrapS=masonry.wrapT=T.RepeatWrapping;
 valley=makeValley(villageScene,masonry,!!renderer.software,mountains);if(valley.night)valley.people=makePeople(valley.night);sky=starrySky(villageScene,art,night);valley.brushed=!renderer.software;objTick=details(villageScene,valley,portrait);
 if(valley.people)hero.embody(f=>embody(valley.people,objTick.oil,f));
 wet=makeWetPaint(villageScene,valley,{sound,say:heroSay});unfinished=makeUnfinished(villageScene,valley,{say:heroSay});golden=makeGoldenEdge(villageScene,valley);lost=makeRelics(villageScene,valley,{shine});cat=makeStrokeCat(villageScene,valley,{sound,say:heroSay});
 town=makeTownsfolk(villageScene,valley,objTick.oil,{night:valley.night,...(valley.people?{person:valley.people,knows:valley.people.has}:{}),extras:[wellkeeper,...pickers],stained:()=>wet.state.recent>0,voice:(v,text,volume)=>{
   const p=town?.people.find(p=>p.def.voice===v),d=0;if(p)p.loud=volume;if(town?.talking)return sound.speak(v,text,volume);const at=p?hearing(p.x,p.z):[1,0];return sound.speak(v,text,volume*at[0],at[1])},
   level:v=>sound.scape.level(v),seconds:(v,text)=>sound.scape.seconds(v,text)});
 valley.crossing(hasStudy(s,'bridge'));landmarks=makeLandmarks(villageScene,valley);guide=makeGuide(villageScene,valley);
 studios.push([museumScene,museum],[villageScene,valley]);
 s.art.forEach(addArtwork);
 showBook=initBook({state:s,night:art.image,save,
   puzzles:()=>$('studyLink').click(),practice:tag=>{show('art');paintingNow=tag;draw(tag,()=>{openPaintings();book()})},relive:id=>{back();enterMemory(id,()=>{},true)},close:back,target:point,step:()=>hint(s),undoArt,
   startDuet:(...args)=>playPrint(s.score,sound,...args)});
 draw=initPainting({state:s,night:art.image,onFinish:painted,onCancel:back,bristle:sound.bristle});
 $('studyLink').onclick=studio({draw,show,panel,back,night:art.image,sound});
 act=story({s,lines,paint,enter,book,ending,save,change:updateEcho,memory:enterMemory,greeted,dawn:firstMorning});
 switchScene();
 // Keep progress when a prop added in a later version covers a saved position.
 if(haveSave&&!city&&blocked(s.x,s.z)){
   if(s.world===3)teleport(...firstSnow);else teleport(0,[6.4,22,10,10,0,10][s.world],s.world===1?.012:0)
 }
 // Whoever stands close is painted before the doors open.
 if(valley.people){if(s.world===1)await valley.people.gather([hero.own.rig,...town.people.filter(p=>hypot(p.x-s.x,p.z-s.z)<18).map(p=>p.rig)]);else setTimeout(()=>hero.own.prepare(),2600)}
 updateEcho();ready=true;
 $('studyLink').disabled=false;$('begin').disabled=false;$('begin').textContent=haveSave?'Continue':'Step in';$('begin').onclick=awaken
}
init().catch(err=>{
 console.error(err);$('begin').innerText='Reload';$('begin').disabled=false;$('begin').onclick=()=>location.reload();
 $('topError').hidden=false;$('topError').textContent=String(err).includes('WebGL')?'Open the game in a browser with WebGL 2 enabled.':'The game could not be loaded. '+err.message
})
