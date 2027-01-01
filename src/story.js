import {hallEnd} from './enfilade.js';
import {margins,marginSites} from './margins.js';
import {gardenGoal} from './giverny.js';
import {winterGoal} from './december.js';
import {coastGoal} from './hours.js';
import {cityGoal} from './score.js';
import {plug} from './ny/plug.js';
import {scenes} from './kinship.js';
import {mornings,greeting,awake,everybody} from './mornings.js';
import {gustAt} from './road.js';
import {works,slots,slotWorld,miniMap,miniHint} from './works.js';
export const museumPlaces={
 gate:[0,-11,'The Starry Night',4.9],
 mirror:[0,hallEnd,'Look in the mirror',4.2],
 left:[-12,-1,'Water Lilies',3.95],right:[12,-1,'The Hunters in the Snow',3.95],
 square:[-12,5,'Broadway Boogie Woogie',3.95],hour:[12,5,'The Persistence of Memory',3.95]
}
export const places={
 vincent:[-3,15,'Vincent',4.45],
 light:[2,-4,'The lamp',4.55],
 woman:[-4.2,-11,'The woman by the well',4.0],
 wind:[5,-18,'The church square',5.2],
 boy:[-20,-22.6,'The boy',5.1],
 grove:[-36,-5,'Listen in the grove',6.2],
 bridge:[26,-13,'By the stream',5.8],
 mill:[49,-106,'The windmill',6.9],
 letter:[-68,91,'Letter Hill',5.5],
 ...marginSites,
 pond:[31,-27,'The mill pond',6.5],
 crows:[-79,-16,'Wake the crows',6.5],
 orbit:[-28,-79,'Set the sky in motion',6.5],
 quay:[78,-41,'Light the harbour',6.5],
 almond:[62,49,'Make the almond trees bloom',6.5],
 gate:[0,27,'Back to the museum',3.3]
}
// The wind has no address. It lies where it last lay down, so it is found by
// name but never listed with the places on the map.
Object.defineProperty(places,'gust',{value:[0,1e6,'Wake the wind',5.2],enumerable:false});
export function here(s){
 if(s.world>1)return miniMap(s);
 if(s.world){const at=gustAt(s);[places.gust[0],places.gust[1]]=at||[0,1e6];return places}
 const rooms={...museumPlaces};
 for(const id of slots){
   const a=rooms[id].slice();a[2]=works[slotWorld(id,s)].title;rooms[id]=a
 }
 return rooms
}
export function near(s){
 let key=null,dist=1000;
 for(let [k,[x,z,,r]] of Object.entries(here(s))){let d=Math.hypot(s.x-x,s.z-z);if(d<r&&d<dist){dist=d;key=k}}
 if(s.world===1&&Math.hypot(s.x-places.gust[0],s.z-places.gust[1])<Math.min(dist,places.gust[3]))return 'gust';
 if(!key&&s.world===5){
   // A traveller already beside a landmark can enter its study from there.
   for(const [id,x,z,r] of [['lake',-34,3,11],['obelisk',32,4,10],['palace',6,41,9],['iris',-30,44,12],['sails',38,39,12]]){
     if(Math.hypot(s.x-x,s.z-z)<r)return id
   }
 }
 return key
}
export function goal(s){
 if(s.world===2)return gardenGoal(s);
 if(s.world===3)return winterGoal(s);
 if(s.world===5)return coastGoal(s);
 if(s.world===4)return plug.live?'gate':cityGoal(s);
 if(s.world>1)return s.discoveries?.[s.world]?'gate':'moment';
 if(!s.world)return 'gate';
 return nightStep(s).site
}

// Each entry describes one journey. A visit is different from a signed work.
// The two routes to the mill and the two studies after the well can be
// explored in either order. The first unfinished thread drives guidance.
export const night=[
 ['vincent','vincent','Talk to Vincent','On the hill stands a man with a brush in his hand.'],
 ['light','light','Give the lamp light','Below the slope stands an unlit lamp. The woman at the well can’t see her rope without it. Try what the brush can do with the spark.'],
 ['confide','vincent','Bring Vincent the light','The lamp is burning. Go back up to Vincent. He will want to know what you did with his spark.'],
 ['woman','woman','Who is calling by the well?','Follow the voice to the well, left of the lamp. Now that there is light she can see what is wrong.'],
 ['boy','boy','Look in on the boy','West of the church a boy is awake, drawing. Vincent asked you to look in on him, but would not say who he is.'],
 ['bridge','bridge','A way across the water','The well needs rope, the mill needs sails, and the sailcloth is in the harbour. The road there disappears into the stream.'],
 ['quay','quay','Sailcloth from the harbour','The boatman has sailcloth to spare for the mill. First his boat needs three lights to steer by.'],
 ['wind','wind','Read the wind at the church','Sails are no use without wind. Two pennants above the church roof are waiting for the same gust.'],
 ['crows','crows','Where is the flock flying?','The wind has reached the wheat, but a storm is tearing the flock apart. The crows show the wind the way to the mill.'],
 ['gust','gust','Wake the wind','The crows know the way, but the wind has lain down in the grass. Wake it in three places and it will follow you to the mill.'],
 ['mill','mill','Catch the wind in the sails','You have the sailcloth and the wind. Dress the windmill on the ridge in the north-east, and it can twist a new rope.'],
 ['well','woman','Help at the well','Take the new rope to the woman by the well. How must it run to carry a full bucket?'],
 ['doubt','vincent','Twelve chairs','The well sings again. Up on the hill Vincent has stopped painting. Go and see him.'],
 ['almond','almond','Water the almond tree','Carry the jug of water to the dry branches in the south-east. Vincent wants to see something flower.'],
 ['grove','grove','What shows between the trees?','Vincent keeps saying he is alone in his night. Look into the gap between the cypresses west of the village.'],
 ['letter','letter','A letter to Theo','What Vincent can’t say about the boy, he may have written to his brother. The blue post box stands on the hill in the south-west.'],
 ['theo','vincent','Who was the first Vincent?','You have read the letter to Theo. Ask Vincent about the name he shares with the boy.'],
 ['orbit','orbit','Follow the morning star','The seal from the letter fits the telescope on the mountain. Vincent has kept one star still there. Let it go.'],
 ['chart','orbit','Eleven lights over the valley','Stay at the telescope. Three small sketches in the lid show how the stars belong together, and which way the morning lies.'],
 ['star','boy','A hand in the window','The last star points to the boy’s window. All he can draw is Vincent’s night. Help him draw something of his own.'],
 ['returned','vincent','Show Vincent the sketch','The boy drew a sun. Take it to Vincent on the hill, who once drew the same one.'],
 ['linked','book','Two drawings','The boy’s sun and Vincent’s easel are by the same hand. Join them with one line in the sketchbook.'],
 ['pond','pond','Who guides the hand?','The boy does whatever Vincent does. Look down into the mill pond, and free the one hand from the other.'],
 ['stone','boy','A name on a stone','The hands have let go. The boy wants to ask about the first Vincent, but not alone.'],
 ['dawn','boy','Paint with young Vincent','Now the boy can choose for himself. Go to his window and paint the morning Vincent never dared to finish.']
].map(([key,site,title,clue])=>({key,site,title,clue}));
const home={key:'gate',site:'gate',title:'Dawn in the valley',clue:'The frame on the hill leads to the museum. There are also four small memories to find in the valley.'};
// The first morning is something one goes round with.
const round=s=>({key:'gate',site:'gate',title:'The first morning',clue:awake(s)?awake(s)+' of '+everybody+' in the valley have had their good morning. The others are still rubbing their eyes.':'Nobody in the valley has ever seen a morning before. Go round and say good morning. The frame on the hill leads to the museum.'});
const farewell={key:'farewell',site:'boy',title:'Talk to young Vincent',clue:'The picture is signed. The boy at the window wants to ask you one last thing.'};
const flags=['vincent','woman','light','wind','star','returned','linked','confide','boy','doubt','theo','stone'];
// A night that was finished before Vincent told all of this stays finished,
// but he has more to say, and the way goes back to him until it is said.
const told=['confide','boy','doubt','theo','stone'];
export function complete(s,key){
 if(key==='gust')return !!(s.finished||s.known)||(s.gust||0)>2||hasStudy(s,'mill');
 if((s.finished||s.known)&&told.includes(key))return true;
 return flags.includes(key)?!!s[key]:hasStudy(s,key)
}
export function nightStep(s){
 if(s.finished&&hasStudy(s,'dawn'))return night.find(({key})=>told.includes(key)&&!s[key])??(morning(s)&&awake(s)<everybody?round(s):home);
 return night.find(({key})=>!complete(s,key))??farewell
}
const requires={
 light:[],bridge:['woman'],quay:['bridge'],wind:['woman'],crows:['wind'],
 gust:['crows'],mill:['quay','crows','gust'],well:['mill'],almond:['well','doubt'],grove:['well','doubt'],
 letter:['almond','grove'],orbit:['letter','theo'],chart:['orbit'],star:['chart'],pond:['star','linked'],stone:['pond'],dawn:['stone']
};
export function missing(s,key){
 if(!s.vincent)return night[0];
 // Revisit previous saves without losing works or treating a visit as a solve.
 if(s.finished&&key!=='dawn')return null;
 const n=night.findIndex(it=>it.key===key);
 if(key==='dawn'||key==='stone'||key==='pond')return night.slice(0,n).find(it=>!complete(s,it.key));
 const need=requires[key]??[];
 return night.find(it=>need.includes(it.key)&&!complete(s,it.key))
}
export function hint(s){
 if(s.world>1)return miniHint(s);
 if(!s.world)return s.finished?'My signature is still in the valley. The frame is still open.':'Walk straight into one of the five paintings in the gallery. The Starry Night hangs at the front.';
 return nightStep(s).clue
}
// Lines without a speaker say plainly what the two of them only circle:
// who the boy is, and why somebody has to paint him a morning.
const aside=(...texts)=>texts.map(t=>['',t,'']);
export const meeting=[
 ...aside('A boy of eight at a window. In the corner of his paper he has written his name.','Vincent. The man on the hill signs his pictures the same way.'),
 ...scenes.meet,
 ...aside('Every sheet on the windowsill shows the same night.','He will not grow a day older until somebody paints him a morning.')
];
export function story({s,lines,paint,enter,book,ending,save,change,memory=(id,then)=>then(),greeted=()=>{},dawn=()=>{}}){
 const speak=(who,...list)=>list.map(([en,sv])=>[who,en,sv]);
 const note=(...texts)=>texts.map(t=>['',t,'']);
 const voice=(...list)=>speak('Vincent',...list);
 const boy=(...list)=>speak('The boy',...list);
 const woman=(...list)=>speak('The woman by the well',...list);
 function set(key){s[key]=true;save()}
 // Whoever left a memory half-way does not have to hear all of it again.
 const from=(id,pages)=>s.recall?.[id]===undefined?pages:pages.slice(-1);
 // A good morning, once for each of them.
 const unmet=id=>!s.folk?.[id]?.morning;
 const hello=(id,name)=>{((s.folk??={})[id]??={n:0}).morning=true;save();lines([['You',greeting,''],...mornings[id].map(t=>[name,t,''])]);greeted(id)};
 function finale(){
   const flower=s.art.find(work=>work.tag==='dawn')?.vision==='flower';
   lines(boy(['I waited for his hand to move. It didn’t.','Jag väntade på att hans hand skulle röra sig. Den låg still.'],
    flower?['I gave the sun a stem. It can grow outside my window now.','Jag gav solen en stjälk. Nu kan den växa utanför mitt fönster.']:
     ['I put the sun in the water. Now we have two mornings.','Jag satte solen i vattnet. Nu har vi två morgnar.'],
    ['Can I keep the brush until tomorrow?','Får jag behålla penseln till i morgon?']),()=>{set('finished');ending()},'Leave the brush on the windowsill')
 }
 return id=>{
  if(id==='gate'){enter();return}
  if(!s.world){
   if(id==='mirror'){
    set('mirror');change();
    lines(note('You see the same wine-red scarf. But the figure in the mirror is holding a book you have put away yourself.','When you close your eyes you hear stone scraping on stone. Try keeping them closed for a while.'));return
   }
   if(slots.includes(id))enter(slotWorld(id,s));
   return
  }
  if(margins[id]){
   const m=margins[id];s.finds??={};s.finds[id]=true;save();
   lines([...note(m.clue),[m.date,m.fact,'From art history · Saved in the sketchbook']]);return
  }
  if(id==='vincent'){
   if(!s.vincent){
    lines(voice(
     ['Quiet, a moment. Do you hear that scratching?','Tyst ett ögonblick. Hör du hur det skrapar?'],
     ['A boy down there is drawing. Every time I move my hand, his pencil follows.','En pojke där nere sitter och ritar. Varje gång jag rör handen följer hans penna efter.'],
     ['Suppose somebody else held my brush for a while.','Om någon annan höll i min pensel en stund, då?'],
     ['Here. There’s a spark left in the lamp. See if you can keep it warm.','Här. Det finns en gnista kvar i lyktan. Se om du kan hålla den varm.']),
     ()=>set('vincent'),'Take the brush');return
   }
   // Four times he puts the brush down. Each time a little more comes out.
   const over=s.finished&&hasStudy(s,'dawn'),owes=k=>over?!s[k]:!complete(s,k);
   if((over||s.light)&&owes('confide')){lines(from('coal',scenes.confide),()=>memory('coal',()=>{set('confide');lines(scenes.coaldust,()=>{},'Down to the village')}),'Step into the dark');return}
   if((over||hasStudy(s,'well'))&&owes('doubt')){lines(from('chairs',scenes.doubt),()=>memory('chairs',()=>{set('doubt');lines(scenes.chairsleft,()=>{},'Look for the almond tree')}),'Knock on the yellow door');return}
   if((over||hasStudy(s,'letter'))&&owes('theo')){lines(scenes.theo,()=>set('theo'),'Leave him in peace');return}
   if(over&&!s.epilogue&&s.stone){
    // The last thing he tells comes once somebody has wished him a good morning.
    const [names,reason,shadows]=scenes.epilogue;
    lines([['You',greeting,''],shadows,names,reason],()=>{set('epilogue');greeted('vincent')},'Leave him to his morning');return
   }
   if(s.star&&!s.returned&&!s.finished){
    lines(voice(['That little sun. I drew it on the wall under the stairs.','Den där lilla solen. Jag ritade den på väggen under trappan.'],
     ['My mother put a chair in front of it. I used to crawl underneath to see the sunrise.','Mor ställde en stol framför den. Jag kröp in under stolen för att se solen gå upp.'],
     ['I thought I was teaching him. I’ve been holding his hand too tightly.','Jag trodde att jag lärde honom. Jag har hållit för hårt i hans hand.']).concat(scenes.returned),
     ()=>{set('returned');book(2)},'Open the sketches');return
   }
   lines(voice(s.finished?['He left the window open. I can hear him drawing.','Han lät fönstret stå öppet. Jag hör honom rita.']:
    s.returned?['Look at the two of us in the water. Which hand starts moving first?','Se på oss i vattnet. Vilken hand rör sig först?']:
    s.boy?['When I was his age I drew on the walls. Under the stairs, where nobody looked.','I hans ålder ritade jag på väggarna. Under trappan, där ingen tittade.']:
    ['Can you see the village? From my other window, there’s only wheat.','Ser du byn? Från mitt andra fönster ser jag bara vete.']));return
  }
  if(id==='boy'){
   if(s.finished&&hasStudy(s,'dawn')&&!s.stone&&nightStep(s).site==='boy'){
    if(!s.boy){lines(meeting,()=>set('boy'),'Back to Vincent');return}
    lines(from('sky',scenes.stone),()=>memory('sky',()=>{set('stone');dawn()}),'Climb into the sky');return
   }
   if(morning(s)&&unmet('boy')){hello('boy','The boy');return}
   if(s.finished&&hasStudy(s,'dawn')){lines(boy(['I kept the paper. Tomorrow I might draw a pear.','Jag sparade pappret. I morgon kanske jag ritar ett päron.']));return}
   if(hasStudy(s,'dawn')&&!missing(s,'dawn'))return finale();
   if(!complete(s,'stone')&&!missing(s,'stone')&&s.boy){lines(from('sky',scenes.stone),()=>memory('sky',()=>set('stone')),'Climb into the sky');return}
   if(!missing(s,'dawn')){
    lines(boy(['You got the knot out! I can move my fingers.','Du fick upp knuten! Jag kan röra på fingrarna.'],
      ['Will you paint the sky while I draw the morning? Leave me a little room.','Målar du himlen medan jag ritar morgonen? Lämna lite plats åt mig.']),
      ()=>paint('dawn'),'Paint together');return
   }
   const first=!s.boy&&complete(s,'woman');if(first||s.finished)set('boy');
   if(s.star&&nightStep(s).key!=='pond'){lines(note(hint(s)));return}
   if(s.star){lines(boy(['His hand is still here. Look at the water.','Hans hand är kvar här. Titta i vattnet.']),null,'Close');return}
   if(missing(s,'star')){
    lines([...(first?meeting:[]),...boy(['I’m trying to draw the morning. All I get is his night.','Jag försöker rita morgonen. Det blir bara hans natt.']),...note(hint(s))]);return
   }
   lines(boy(['My name is Vincent too. Watch his hand when I do this.','Jag heter också Vincent. Titta på hans hand när jag gör så här.'],
    ['See? Even when he shuts his eyes. Can you draw between the lights?','Ser du? Till och med när han blundar. Kan du rita mellan ljusen?']),
    ()=>paint('star'),'Paint on the sheet');return
  }
  if(id==='woman'){
   if(morning(s)&&unmet('woman')){hello('woman','The woman by the well');return}
   if(!s.light){lines(woman(['I can hear my bucket. I can’t see the rope. Could you light the lamp?','Jag hör min hink. Men jag ser inte repet. Kan du tända lyktan?']));return}
   if(!s.woman){
    lines(woman(['There’s your trouble. The rope has frayed right through.','Där har vi det. Repet har nötts av.'],
     ['The mill twists new rope, but the sails are bare. The boatman has spare canvas.','Kvarnen tvinnar nytt rep, men vingarna är kala. Skepparen har segelduk över.'],
     ['And the wind? Try the church. The crows always know where it goes.','Och vinden? Pröva vid kyrkan. Kråkorna vet alltid vart den tar vägen.']),
     ()=>set('woman'),'Look around');return
   }
   if(hasStudy(s,'well')){lines(woman(['One jug for me. One for the almond tree.','En kruka åt mig. En åt mandelträdet.']));return}
   if(!missing(s,'well')){paint('well');return}
   lines(woman(!hasStudy(s,'quay')?['The path to the harbour ends at the stream. There used to be a bridge.','Vägen till hamnen slutar vid bäcken. Där låg en bro en gång.']:
    !hasStudy(s,'crows')?['Watch the birds over the wheat. That’s where the wind is.','Se på fåglarna över vetet. Där är vinden.']:
    ['Take the canvas up to the mill. I’ll wait.','Ta segelduken till kvarnen. Jag väntar här.']));return
  }
  if(id==='grove'&&!s.grove)set('grove');
  if(id==='orbit'&&hasStudy(s,'orbit')&&!hasStudy(s,'chart')){paint('chart');return}
  const done=complete(s,id);
  if(done){
   lines(note(glimpses[id]?.[1]??({
    light:'The spark is still burning. It smells of warm iron.',
    wind:'Both pennants lift. Far to the west a crow answers.',
    bridge:'A boat glides under the bridge. Your paint has set to stone.',
    mill:'The new rope runs through your hands. The woman is waiting by the well.',
    grove:'It smells of resin. In the sketchbook you can try the other picture.',
    letter:'The smallest star is stuck under the stamp.',
    pond:'The pearl-white line takes a little detour on its own.'
   })[id]));return
  }
  const need=missing(s,id);
  if(need){
   const why=({quay:'The boatman is waiting for a clear passage at the stream.',crows:'Not a breath of wind reaches here from the church tower.',
    mill:need.key==='quay'?'The canvas has blown off the sails. The boatman may have more.':'The sail hangs slack. Where did the wind go?',
    almond:'The branches are dry. There is water in the village.',letter:'Part of the letter still can’t be read.',
    orbit:'There is a hollow in the brass, left by a seal.',pond:'Two hands move in time.'})[id];
   lines(note(...[why,need.clue].filter(Boolean)));return
  }
  if(requires[id])paint(id)
 }
}
const glimpses={
   crows:['The wings tear black strokes out of the wheat. One single bird flies back against the wind.','When I close my eyes I still see the road home, yellow between all the black wings.'],
   orbit:['A star comes loose from its orbit. The others make room for it.','The ring moves in time with my hand when I draw.'],
   quay:['One by one the lights on the quay are lit. In the water a lantern goes on rocking long after the boat has stopped.','A boat stays behind, waiting. I can almost remember who used to row it.'],
   almond:['The first petals fall. For a moment it smells like the room where I learned to write my name.','I hold my hand still. A petal lands in the middle of my palm.']
  };
export const trips=Object.keys(glimpses);
// In older saves a place could be visited without painting there. Preserve
// those effects, but let the visitor try all four studies and the finale.
export const hasStudy=(s,id)=>s.art?.some(a=>a.tag===id)??false;
// The night is over when the last picture is signed and the stone has been
// read, unless one would rather have the stars back for a while.
export const morning=s=>!!(s.finished&&s.stone&&!s.nightAgain);
export function hang(s,work){
 const tag=work.tag;
 if(trips.includes(tag)||tag==='grove')work.wasAwake=!!s[tag];
 work.wasFinished=!!s.finished;
 if(s.finished)s.known=!s.stone;
 if(tag==='dawn')s.finished=false;
 s.art.push(work);s.mark=work.mark;
 if(tag!=='free')s[tag]=true;
 if(trips.includes(tag))s.afterglow=trips.every(k=>s[k])
}
export function unhang(s){
 const work=s.art.pop();
 if(!work)return work;
 s.mark=s.art.at(-1)?.mark??work.mark;
 const tag=work.tag;
 if(tag==='free')return work;
 s[tag]=!!work.wasAwake;
 if(trips.includes(tag))s.afterglow=trips.every(k=>s[k]);
 if(!work.wasFinished&&tag==='star'){s.linked=false;s.returned=false}
 if(tag==='dawn'||tag==='pond'||tag==='bridge')s.finished=!!work.wasFinished;
 return work
}
export function signed(tag,s){
 if(tag==='grove'){
  const gold=s.art.find(a=>a.tag===tag)?.vision==='cup';
  return [['',gold?'You know the bowl. A thumbprint in the glaze, just where you used to hold it.':'Two faces turn towards each other. Only one of them blinks when you close your eyes.',''],
   ['','For a moment you feel a warm hand against your cheek. When you try to remember whose it was, there is a smell of resin.','Practise again in the studio if you want to see the grove’s other picture.']]
 }
 if(trips.includes(tag)){
  const result=[['',glimpses[tag][0],({
   quay:'The boatman leaves a roll of sailcloth on the quay.',
   crows:'A red thread in its beak points to the windmill on the ridge.',
   almond:'A white petal falls between the pages of a letter.',
   orbit:'The lid opens with a click. Three drawings are left in the brass. Look into the telescope again.'
  })[tag]]];
  if(trips.every(k=>hasStudy(s,k)))result.push(['','Four colours have stuck to the spine of the sketchbook. Over the valley the sky answers with a new brushstroke.',hasStudy(s,'grove')?'':'Fireflies gather by the cypresses west of the village.']);
  return result
 }
 if(tag==='chart')return [['','Eleven lights. In the window west of the church, four more answer.','A small hand holds a sheet of paper up to the glass.']];
 if(tag==='bridge')return [['','The paint hardens underfoot. The boat glides under your bridge.','On the other bank the road goes on to the harbour.']];
 if(tag==='mill')return [['','The canvas pulls tight. On the other side of the wall three threads twist into a rope.','Take the rope to the woman by the well.']];
 if(tag==='well')return [['The woman by the well','Hold it there. See the moon in my jug? Take it to the almond tree.','Håll kvar. Ser du månen i min kruka? Ta den till mandelträdet.']];
 if(tag==='letter')return [['','In the folded paper you find a round seal of brass.','It fits the telescope on the mountain.']];
 if(tag==='pond')return [['','In the water the pearl-white line turns away.','For the first time the hands move in different directions.'],['','A pencil taps on glass.','The boy is waiting for you at the window.']];
 if(tag==='light')return [['','The lamp takes its colour from your loop. Somebody opens a shutter.','By the well stands a woman with a jug.']];
 if(tag==='wind')return [['','The two pennants lift. The wind takes hold of the grass and a whirl rolls over the church roof.','Over the wheat a crow tries to catch up with the others.']];
 if(tag==='star')return [['The boy','You made a star. I tried to draw the sun.','Du målade en stjärna. Jag försökte rita solen.'],['','Two identical lines run across the little sheet, all the way up to the hill.','Go back to Vincent’s easel.']];
 return null
}
