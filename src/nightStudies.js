// Recognition takes place in the same 1000 × 600 paper space as the paint.
// Never count pointer events. A quick flick, a pencil and a slow finger
// should get the same answer, including when a stroke is done in pieces.
import {study,trails,route} from './crows.js';
import {driveScene,millScene,wellScene,letterScene,dawnScene} from './nightPaper.js';

const {sin,cos,hypot,PI,abs,min,max}=Math;
const distance=([x,y],[u,v])=>hypot(u-x,v-y);
const sample=(fn,colour,n=52)=>Array.from({length:n+1},(_,i)=>{
 const [x,y]=fn(i/n);
 return [x/1000,y/600,colour]
});
function report(state){
 if(state.kind)return {kind:state.kind,...(state.vision?{vision:state.vision}:{})};
 return {error:state.error,ink:state.ink,partial:!!state.partial}
}
// Follow the player's polyline, including between widely spaced samples.
// Compare with a *region* around the gesture, not a tracing stencil.
function through(paths,colours,from,to,allowed,reverse=true,radius=58){
 const directions=reverse?[paths,paths.slice().reverse().map(l=>l.slice().reverse())]:[paths];
 let tried=false;
 for(const set of directions){
  for(const path of trails(set,colours,from)){
   if(distance(path[0],from)>radius)continue;
   tried=true;
   const curve=route(path);
   if(curve.length>1820||distance(path.at(-1),to)>radius)continue;
   let ok=true;
   for(let d=0;d<curve.length;d+=8)if(!allowed(curve.at(d))){ok=false;break}
   if(ok&&allowed(path.at(-1)))return {done:true,tried}
  }
 }
 return {done:false,tried}
}

// A single intact sail sets the handedness of all four. Drag the free edge
// out past the spar, on the same side as the model, in any order.
const hub=[500,296];
function sailPoint(i,r,w){
 const a=-.98+i*PI/2;
 return [hub[0]+r*cos(a)-w*sin(a),hub[1]+r*sin(a)+w*cos(a)]
}
function sail(i,t){return sailPoint(i,56+t*216,9+69*t+22*sin(PI*t))}
const drums=[[240,299],[760,299]];
// External tangents would turn both wheels in the same direction. Bring
// the belt from the top of one pulley to the underside of the other.
const pins=[[301,186],[699,186],[301,412],[699,412]];
const tie=(a,b)=>sample(t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])],5);
const measureCloth=paths=>{
 const cloth=[true];
 let straight=false;
 for(let i=1;i<=3;i++){
  const [u,v]=sailPoint(i,1,0),x=u-hub[0],y=v-hub[1];
  const ok=through(paths,[1],sail(i,0),sail(i,1),([a,b])=>{
   const dx=a-hub[0],dy=b-hub[1],t=x*dx+y*dy,w=x*dy-y*dx;
   return t>=-12&&t<=343&&w>=-36&&w<=155&&(t<148||t>227||w>14)
  });
  cloth.push(ok.done);
  if(!ok.done&&ok.tried)straight=true
 }
 return {cloth,straight}
};
const readMill=study(paths=>{
 const clothPaths=[];
 let cloth=[true],straight=false,cut=-1;
 for(const [i,l] of paths.entries()){
  if(l[0][2]!==1)continue;
  clothPaths.push(l);
  ({cloth,straight}=measureCloth(clothPaths));
  if(cloth.every(Boolean)){cut=i;break}
 }
 const n=cloth.filter(Boolean).length;
 if(cut===-1){
  const error=straight?'Vingen är fortfarande bar. Titta på vilken sida om träet duken sitter.':
   n>1?n+' av 4 segel tar vind. Samma sida om varje vinge.':'Knapparna på den hela vingen håller ena kanten på plats.';
  return {cloth,error,partial:n>1,ink:1}
 }
 const inside=paths.slice(cut+1);
 const belt=[0,2].map(j=>through(inside,[5],pins[j],pins[3-j],([x,y])=>
   x>206&&x<794&&Math.abs(y-(pins[j][1]+(j?-1:1)*(x-301)*226/398))<89,true,69).done);
 const common={cloth,cut,belt,partial:true,ink:5};
 if(belt.every(Boolean))return {...common,kind:'ink'};
 const direct=[0,2].some(j=>through(inside,[5],pins[j],pins[j+1],()=>true,true,69).done);
 return {...common,error:direct?'Nu drar hjulen åt samma håll. Jämför de målade pilarna.':
  belt.some(Boolean)?'Ena sidan av remmen är spänd. Hur ska den gå tillbaka?':
   'Vingarna har fått vind. Inne i kvarnen står repslagarens hjul stilla. Se åt vilket håll pilarna pekar.'}
});
const sailLines=()=>[1,2,3].map(i=>sample(t=>sail(i,t),1));
const beltLines=()=>[tie(pins[0],pins[3]),tie(pins[2],pins[1])];
export const mill={
 place:'Väderkvarnen · Segelduken',prompt:'Få alla fyra vingar att bära',
 ink:1,colors:[1,5],give:'sätta kvarnen i rörelse',ok:'Hjulen tvinnar ett nytt rep',
 observation:'Tre vingar är bara. En vinge kan redan fånga vinden.',
 idea:'Titta på den hela vingen. Följ med blicken från navet och ut till kanten av duken.',
 how:'Måla med pärlemor mellan de två knapparna på varje bar vinge. Kanten kan vara rak eller välvd.',
 guidance(paths){
  if(readMill(paths).belt)return {
   prompt:'Låt hjulen dra åt var sitt håll',
   idea:'Följ en punkt på det vänstra hjulet. Vilken kant på det högra rör sig åt samma håll?',
   how:'Korsa drivremmen. Dra bränd sienna från övre vänstra fästet till nedre högra och mellan de andra två.'}
 },
 example:()=>[...sailLines(),...beltLines()],
 exampleHere(paths){
  const {cloth,belt}=readMill(paths);
  return belt?beltLines().filter((l,i)=>!belt[i]):sailLines().filter((l,i)=>!cloth[i+1])
 },
 check:paths=>report(readMill(paths)),
 // In the sketchbook, show the mill from outside with its original sails.
 // Old paintings predate the second stage and have no belt strokes.
 archive(g,paths){
  const state=readMill(paths);
  millScene(g,{...state,kind:'ink'},null,sailPoint);
  return state.belt?state.cut+1:paths.length
 },
 // Preserve the indices of hidden strokes for lift/undo/redo.
 project(lines,paths){
  const {cut,belt}=readMill(paths);
  return belt?lines.map((l,i)=>i<=cut?[]:l):lines
 },
 draw(g,paths,night,frame){
  const state=readMill(paths);
  if(state.belt&&!(frame?.painting&&state.cut===paths.length-1))driveScene(g,state,frame,drums,pins);
  else millScene(g,state,frame,sailPoint)
 }
};

// Thread the well rope over the spindle; the handle then rises. Pour from
// its *new* position. A blue stroke made earlier cannot carry the water.
const handle=[287,481],counter=[624,308],lip=[351,296],jug=[792,418];
const rope=t=>t<.42?[287,(1-t/.42)*481+t/.42*154]:t<.71?
 [455-168*cos(PI*(t-.42)/.29),154-78*sin(PI*(t-.42)/.29)]:[623,154+(t-.71)/.29*154];
const pour=t=>[351+441*t,296+122*t-135*sin(PI*t)];
const readWell=study(paths=>{
 const ropePaths=[];
 let lifted=-1,tried=false;
 for(const [i,l] of paths.entries()){
  if(l[0][2]!==5)continue;
  ropePaths.push(l);
  const a=through(ropePaths,[5],handle,counter,([x,y])=>{
   if(x<204||x>708||y<7)return false;
   // The rope has to stay on the upper side of the wheel, with
   // generous clearance around the rim at the player's fingertip.
   if(x<374)return true;
   if(x>536)return y<390;
   return y<154-Math.sqrt(Math.max(0,81**2-(x-455)**2))+38
  },true,67);
  tried||=a.tried;
  if(a.done){lifted=i;break}
 }
 if(lifted<0)return {error:tried?'Repet måste löpa över trissan, utan att skära genom träet.':'Ett ändfäste på hinken. Det andra på lodet.',ink:5};
 const stream=through(paths.slice(lifted+1),[2,3],lip,jug,([x,y])=>{
  const t=(x-lip[0])/(jug[0]-lip[0]);
  return t>-.17&&t<1.17&&y>49&&y<494&&(t<.37||t>.55||Math.abs(y-217)<70)
 },false,72);
 if(stream.done)return {kind:'ink',lifted:true,poured:true,ropeEnd:lifted};
 return {lifted:true,ropeEnd:lifted,partial:true,ink:2,error:stream.tried?'Månen hänger kvar i luften. Kan strålen fånga den på vägen ner?':'Hinken är uppe. Kvinnan vill ha månen i sin kruka.'}
});
export const well={
 place:'Brunnen · Krukan',prompt:'Hämta vatten åt kvinnan',
 ink:5,colors:[5,2,3],give:'fylla krukan',ok:'En hel himmel i en kruka',
 observation:'Hinken har ett fäste. Lodet har ett likadant. Träet på trissan är blankslitet.',
 idea:'När lodet sjunker ska hinken följa med upp. På vilken sida av hjulet bär repet?',
 how:'Dra bränd sienna från fästet på hinken, över trissans övre kant och ner till lodet.',
 guidance(paths){
  if(readWell(paths).lifted)return {prompt:'Fånga månen i krukan',
   idea:'Följ det blå vid hinkens kant. Vilken väg tar vattnet om det ska bära med sig ljuset?',
   how:'Måla från hinkens högra kant med blått. Låt strålen passera månskäran och landa i krukans öppning.'}
 },
 exampleHere:paths=>readWell(paths).lifted?[sample(pour,2)]:[sample(rope,5,92)],
 example:()=>[sample(rope,5,92),sample(pour,2)],
 check:paths=>report(readWell(paths)),
 // Reel the painted rope around the pulley without changing saved gestures.
 // Hit testing for the palette knife uses this exact same projection.
 project(lines,paths){
  const state=readWell(paths);
  if(!state.lifted)return lines;
  return lines.map((line,i)=>i>state.ropeEnd||paths[i]?.[0][2]!==5?line:line.map(([x,y,...rest])=>{
   const dx=x*1000,dy=y*600;
   if(dy<=154||dx>415)return [x,y,...rest];
   const k=min(1,(dy-154)/(handle[1]-154));
   return [(dx+(287-dx)*k)/1000,(154+(dy-154)*86/327)/600,...rest]
  }))
 },
 draw:(g,paths,night,frame)=>wellScene(g,readWell(paths),frame)
};

// The envelope is an Euler trail drawn in light. A fold accepts either
// direction, but no fold twice. The crossing is not a station. Stopping at
// a stud is allowed, and a fresh attempt elsewhere starts a new route.
const seals=[[231,478],[231,226],[500,76],[769,226],[769,478]];
const folds=[[0,1],[1,2],[2,3],[3,4],[4,0],[1,3],[0,3],[1,4]];
const edge=(a,b)=>folds.findIndex(([i,j])=>i===a&&j===b||i===b&&j===a);
const routeOrder=[0,1,2,3,1,4,0,3,4];
function foldLines(order){
 return order.slice(1).map((next,i)=>{
  const [x,y]=seals[order[i]],[u,v]=seals[next];
  return sample(t=>[x+t*(u-x),y+t*(v-y)],0,16)
 })
}
function letterExample(){return [foldLines(routeOrder).flat()]}
// Find a continuation from the visitor's last star without reusing a fold.
// Eight edges keep this small. Run the search on a request for help only.
function continuation(last,used){
 if(used.size===folds.length)return [last];
 for(const [i,pair] of folds.entries()){
  if(used.has(i)||!pair.includes(last))continue;
  const next=pair[0]===last?pair[1]:pair[0];
  const rest=continuation(next,new Set(used).add(i));
  if(rest)return [last,...rest]
 }
}
const readLetter=study(paths=>{
 let last=-1,used=new Set(),error='',track=[],firstLine=0;
 const reset=i=>{last=i;used=new Set();error='';track=[]};
 for(const [lineIndex,l] of paths.entries()){
  if(l[0][2]!==0)continue;
  const r=route(l.map(([x,y])=>[x*1000,y*600]));
  if(last>=0&&distance(r.at(0),seals[last])>64)reset(-1);
  const count=min(1600,Math.ceil(r.length/10));
  for(let i=0;i<=count;i++){
   const p=r.at(r.length*i/(count||1)),next=seals.findIndex(a=>distance(a,p)<53);
   if(next<0){track.push(p);continue}
   if(last<0){firstLine=lineIndex;reset(next);continue}
   if(next===last){track=[];continue}
   const k=edge(last,next);
   const [x,y]=seals[last],[u,v]=seals[next];
   const off=track.some(([a,b])=>abs((a-x)*(v-y)-(b-y)*(u-x))>72*hypot(u-x,v-y));
   if(k<0||off||used.has(k)){
    error=used.has(k)?'Samma veck två gånger. Ångra eller börja om vid en annan stjärna.':
      'Stanna på ett veck ända till nästa stjärna. Ingen knut finns där linjerna korsas.';
    break
   }
   used.add(k);last=next;track=[];error='';
   if(used.size===folds.length)return {kind:'ink',used,last,firstLine}
  }
  if(error)last=-1
 }
 const stranded=last>=0&&used.size&&!folds.some((pair,i)=>pair.includes(last)&&!used.has(i));
 if(stranded)error='Inga lediga veck här. Ångra det senaste draget eller välj en annan startstjärna.';
 return {last,used,error:error||(used.size?
  used.size+' av 8 veck. Fortsätt från den lysande stjärnan.':'Några stjärnor har fler vägar än andra. Var kan en resa börja och sluta?'),partial:!!used.size,firstLine,stranded}
});
export const letter={
 place:'Postbacken · Till Theo',prompt:'Följ varje veck precis en gång',
 ink:0,colors:[0],give:'öppna brevet',ok:'En väg genom hela brevet',
 observation:'Ett brev med åtta veck. Du kan vila vid en stjärna och fortsätta därifrån.',
 idea:'Varje besök kräver en väg in och en väg ut. Hur många veck möts vid ändarna av din resa?',
 project(lines,paths){
  const {firstLine}=readLetter(paths);
  return firstLine?lines.map((l,i)=>i<firstLine?[]:l):lines
 },
 how:'Börja i ett nedre hörn. Följ vecken med solgult utan att gå tillbaka över ett streck. Du får lyfta vid stjärnorna.',
 guidance(paths){
  const {used,last,kind}=readLetter(paths);
  if(!used.size||kind)return;
  if(last<0||!continuation(last,used))return {
   idea:'Den här vägen lämnar ett veck som du inte når. Går det att byta håll vid en tidigare stjärna?',
   how:'Ångra tills vägen är öppen igen. Du kan också börja om i ett annat nedre hörn och följa exemplet därifrån.'
  };
  return {
   idea:'Titta på de mörka vecken som återstår. Blir något av dem omöjligt att nå om du väljer fel väg nu?',
   how:'Fortsätt från den lysande stjärnan. Följ bara de mörka vecken. I korsningen mitt på brevet går du rakt fram.'
  }
 },
 exampleHere(paths){
  const {used,last,kind}=readLetter(paths);
  if(kind)return [];
  if(last>=0&&used.size){
   const order=continuation(last,used);
   if(order)return foldLines(order)
  }
  // Start far enough from a dead end for the new path to reset the old one.
  return foldLines(last===0?routeOrder.slice().reverse():routeOrder)
 },
 example:letterExample,check:paths=>report(readLetter(paths)),
 draw:(g,paths,night,frame)=>letterScene(g,readLetter(paths),frame,seals,folds)
};

// The child responds to the visitor's choice, then leaves one unfinished
// gesture in his drawing. Let the visitor choose freely until this point.
const arc=t=>[350+300*t,302-150*sin(t*PI)];
const stem=t=>[500+44*sin(t*PI),302+t*209];
const reflection=t=>[345+t*310,303+149*sin(t*PI)];
const leaf=t=>[535+210*t,466-58*t-32*sin(PI*t)];
const jib=t=>[253+132*t-17*sin(PI*t),265+164*t];
const readDawn=study(paths=>{
 const sky=[];
 let dawn=-1;
 for(const [i,l] of paths.entries()){
  if(l[0][2]!==0)continue;
  sky.push(l);
  if(through(sky,[0],arc(0),arc(1),([x,y])=>x>274&&x<726&&y>55&&y<368&&
   (x<449||x>551||y<235)).done){dawn=i;break}
 }
 if(dawn<0)return {ink:0,error:'Det är fortfarande mörkt mellan ljusen. Var höjer sig solen över horisonten?'};
 const rest=[];
 for(let i=dawn+1;i<paths.length;i++){
  const l=paths[i],c=l[0][2];rest.push(l);
  const flower=c===4&&through(rest,[4],stem(0),stem(1),([x,y])=>x>369&&x<631&&y>233).done;
  const water=(c===2||c===3)&&through(rest,[2,3],reflection(0),reflection(1),([x,y])=>x>267&&x<729&&y<561&&y>238&&
   (x<445||x>555||y>386)).done;
  if(!flower&&!water)continue;
  const body={vision:flower?'flower':'water',sun:true,partial:true,ink:flower?4:1},last=paths.slice(i+1);
  const brush=flower?leaf:jib;
  const tip=through(last,[body.ink],brush(0),brush(1),([x,y])=>flower?
    x>449&&x<848&&y>313&&y<554:x>161&&x<463&&y>=189&&y<498,true,78);
  if(tip.done)return {...body,kind:'ink'};
  return {...body,error:flower?'Han har ritat ett blad åt vänster. På höger sida vilar en daggdroppe i luften.':
    'Han ritar en båt och väntar på vind. Vad saknas mellan masten och fören?'}
 }
 return {sun:true,partial:true,error:'Pojken lägger fram grönt och blått. Han väntar på att se vad din sol ska bli.'}
});
function dawnLines(ink){
 const wet=ink===2||ink===3;
 return [sample(arc,0),wet?sample(reflection,ink):sample(stem,4),wet?sample(jib,1):sample(leaf,4)]
}
export const dawn={
 place:'Fönstret · Två händer',prompt:'Ge Vincent en morgon',ink:0,colors:[0,1,2,3,4],
 give:'lämna det sista draget åt Vincent',ok:'Pojken fortsätter på ditt streck',
 observation:'Vincent har lämnat en bit av himlen tom. Två små ljus vilar på horisonten.',
 idea:'Minns du valvet över bäcken? En liknande form kan bli något annat i gult.',
 how:'Måla en solgul båge ovanför horisonten, mellan de två ljusen.',
 guidance(paths){
  const {sun,vision}=readDawn(paths);
  if(vision==='flower')return {prompt:'Vincent ritar ett blad',idea:'Bladet på ena sidan tynger ner stjälken. Var skulle en droppe dagg kunna vila?',
   how:'Dra ut en grön bladnerv från stjälkens nedre del till droppen på höger sida.'};
  if(vision==='water')return {prompt:'Vincent sjösätter en båt',idea:'Minns du duken vid kvarnen? Här behöver den fånga vinden igen.',
   how:'Måla med pärlemor från mastens topp till ljuset på båtens högra spets.'};
  if(sun)return {prompt:'Vad kan solen bli?',idea:'Se på marken och vattnet. Du får välja vilken av dem som ska svara solen.',
   how:'Välj en grön stjälk från solens mitt ner till jorden eller spegla den gula bågen under horisonten i blått.'}
 },
 example:dawnLines,
 exampleHere(paths,ink){
  const {sun,vision}=readDawn(paths);
  if(vision)return [dawnLines(vision==='water'?2:4)[2]];
  return [dawnLines(ink)[sun?1:0]]
 },
 check:paths=>report(readDawn(paths)),
 archive(g,paths){
  dawnScene(g,{...readDawn(paths),kind:'ink'});
  return paths.length
 },
 draw:(g,paths,night,frame)=>dawnScene(g,readDawn(paths),frame)
};
