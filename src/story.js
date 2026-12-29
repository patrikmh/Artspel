import {hallEnd} from './enfilade.js';
import {margins,marginSites} from './margins.js';
import {gardenGoal} from './giverny.js';
import {winterGoal} from './december.js';
import {coastGoal} from './hours.js';
import {cityGoal} from './score.js';
import {works,slots,slotWorld,miniMap,miniHint} from './works.js';
export const museumPlaces={
 gate:[0,-11,'Stjärnenatt',4.9],
 mirror:[0,hallEnd,'Betrakta spegeln',4.2],
 left:[-12,-1,'Näckrosor',3.95],right:[12,-1,'Jägarna i snön',3.95],
 square:[-12,5,'Broadway Boogie Woogie',3.95],hour:[12,5,'Minnets envishet',3.95]
}
export const places={
 vincent:[-3,15,'Vincent',4.45],
 light:[2,-4,'Lyktan',4.55],
 woman:[-4.2,-11,'Kvinnan vid brunnen',4.0],
 wind:[5,-18,'Kyrkplatsen',5.2],
 boy:[-20,-22.6,'Pojken',5.1],
 grove:[-36,-5,'Lyssna i lunden',6.2],
 bridge:[26,-13,'Vid bäcken',5.8],
 mill:[49,-106,'Väderkvarnen',6.9],
 letter:[-68,91,'Postbacken',5.5],
 ...marginSites,
 pond:[31,-27,'Kvarndammen',6.5],
 crows:[-79,-16,'Väck kråkorna',6.5],
 orbit:[-28,-79,'Sätt himlen i rörelse',6.5],
 quay:[78,-41,'Tänd hamnens ljus',6.5],
 almond:[62,49,'Låt mandelträden blomma',6.5],
 gate:[0,27,'Tillbaka till museet',3.3]
}
export function here(s){
 if(s.world>1)return miniMap(s);
 if(s.world)return places;
 const rooms={...museumPlaces};
 for(const id of slots){
   const a=rooms[id].slice();a[2]=works[slotWorld(id,s)].title;rooms[id]=a
 }
 return rooms
}
export function near(s){
 let key=null,dist=1000;
 for(let [k,[x,z,,r]] of Object.entries(here(s))){let d=Math.hypot(s.x-x,s.z-z);if(d<r&&d<dist){dist=d;key=k}}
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
 if(s.world===4)return cityGoal(s);
 if(s.world>1)return s.discoveries?.[s.world]?'gate':'moment';
 if(!s.world)return 'gate';
 return nightStep(s).site
}

// Each entry describes one journey. A visit is different from a signed work.
// The two routes to the mill and the two studies after the well can be
// explored in either order. The first unfinished thread drives guidance.
export const night=[
 ['vincent','vincent','Tala med Vincent','På höjden står en man med en pensel i handen.'],
 ['light','light','Ge lyktan ljus','Under backen står en släckt lykta. Prova vad penseln kan göra med gnistan.'],
 ['woman','woman','Vem ropar vid brunnen?','Följ rösten till brunnen, till vänster om lyktan.'],
 ['bridge','bridge','En väg över vattnet','Vägen österut försvinner i bäcken. Fästena finns kvar på båda stränderna.'],
 ['quay','quay','Segelduk från hamnen','Vid kajen väntar en båt på tre ljus. Hur ser de ut under vattenlinjen?'],
 ['wind','wind','Läs vinden vid kyrkan','Två vimplar väntar på samma pust över kyrktaket.'],
 ['crows','crows','Var flyger flocken?','I väster sliter ovädret isär en flock. En av kråkorna bär på en tråd.'],
 ['mill','mill','Fånga vinden i seglen','På åsen i nordost står väderkvarnen stilla. Betrakta den enda hela vingen.'],
 ['well','woman','Hjälp till vid brunnen','Nu finns det rep. Hur ska det ligga för att bära en full hink?'],
 ['almond','almond','Vattna mandelträdet','Kvinnan gav dig en kruka vatten. Sök de torra grenarna i sydost.'],
 ['grove','grove','Vad syns mellan träden?','En tom skål, eller två människor? Titta i glipan mellan cypresserna.'],
 ['letter','letter','Ett brev till Theo','Det blå postskåpet står på backen i sydväst. På brevet finns frimärken från hela dalen.'],
 ['orbit','orbit','Följ morgonstjärnan','En cirkel av mässing högt över byn. Kan ljuset leta sig ut?'],
 ['chart','orbit','Elva ljus över dalen','Stanna vid observatoriet. Tre små skisser i locket visar hur stjärnorna hör ihop.'],
 ['star','boy','En hand i fönstret','Väster om kyrkan sitter en pojke vaken. Fyra små ljus darrar på hans ark.'],
 ['returned','vincent','Visa Vincent skissen','Ta pojkens teckning till Vincent på höjden. Vem känner igen solen?'],
 ['linked','book','Två teckningar','I skissboken finns en sol och ett staffli. Kan ett enda streck röra vid båda?'],
 ['pond','pond','Vem styr handen?','Se ner i kvarndammen. Vad är det som binder ihop de två händerna?'],
 ['dawn','boy','Måla med unge Vincent','Ta med skissen till fönstret igen. Hur ser en stjärna ut i dagsljus?']
].map(([key,site,title,clue])=>({key,site,title,clue}));
const home={key:'gate',site:'gate',title:'Gryning i dalen',clue:'Ramen på höjden leder till museet. I dalen finns också fyra små minnen att hitta.'};
const farewell={key:'farewell',site:'boy',title:'Tala med unge Vincent',clue:'Bilden är signerad. Pojken vid fönstret vill fråga dig en sista sak.'};
const flags=['vincent','woman','light','wind','star','returned','linked'];
export function complete(s,key){
 return flags.includes(key)?!!s[key]:hasStudy(s,key)
}
export function nightStep(s){
 if(s.finished&&hasStudy(s,'dawn'))return home;
 return night.find(({key})=>!complete(s,key))??farewell
}
const requires={
 light:[],bridge:['woman'],quay:['bridge'],wind:['woman'],crows:['wind'],
 mill:['quay','crows'],well:['mill'],almond:['well'],grove:['well'],
 letter:['almond','grove'],orbit:['letter'],chart:['orbit'],star:['chart'],pond:['star','linked'],dawn:['pond']
};
export function missing(s,key){
 if(!s.vincent)return night[0];
 // Revisit previous saves without losing works or treating a visit as a solve.
 if(s.finished&&key!=='dawn')return null;
 const n=night.findIndex(it=>it.key===key);
 if(key==='dawn'||key==='pond')return night.slice(0,n).find(it=>!complete(s,it.key));
 const need=requires[key]??[];
 return night.find(it=>need.includes(it.key)&&!complete(s,it.key))
}
export function hint(s){
 if(s.world>1)return miniHint(s);
 if(!s.world)return s.finished?'Min signatur finns kvar i dalen. Ramen är fortfarande öppen.':'Gå rakt in i en av salens fem tavlor. Stjärnenatt hänger längst fram.';
 return nightStep(s).clue
}
export function story({s,lines,paint,enter,book,ending,save,change}){
 const speak=(who,...list)=>list.map(([en,sv])=>[who,en,sv]);
 const note=(...texts)=>texts.map(t=>['',t,'']);
 const voice=(...list)=>speak('Vincent',...list);
 const boy=(...list)=>speak('Pojken',...list);
 const woman=(...list)=>speak('Kvinnan vid brunnen',...list);
 function set(key){s[key]=true;save()}
 function finale(){
   const flower=s.art.find(work=>work.tag==='dawn')?.vision==='flower';
   lines(boy(['I waited for his hand to move. It didn’t.','Jag väntade på att hans hand skulle röra sig. Den låg still.'],
    flower?['I gave the sun a stem. It can grow outside my window now.','Jag gav solen en stjälk. Nu kan den växa utanför mitt fönster.']:
     ['I put the sun in the water. Now we have two mornings.','Jag satte solen i vattnet. Nu har vi två morgnar.'],
    ['Can I keep the brush until tomorrow?','Får jag behålla penseln till i morgon?']),()=>{set('finished');ending()},'Lämna penseln på fönsterbrädan')
 }
 return id=>{
  if(id==='gate'){enter();return}
  if(!s.world){
   if(id==='mirror'){
    set('mirror');change();
    lines(note('Du ser samma vinröda halsduk. Men gestalten i spegeln håller en bok som du själv har lagt undan.','När du blundar hör du sten skava mot sten. Prova att hålla ögonen stängda en stund.'));return
   }
   if(slots.includes(id))enter(slotWorld(id,s));
   return
  }
  if(margins[id]){
   const m=margins[id];s.finds??={};s.finds[id]=true;save();
   lines([...note(m.clue),[m.date,m.fact,'Ur konsthistorien · Sparat i skissboken']]);return
  }
  if(id==='vincent'){
   if(!s.vincent){
    lines(voice(
     ['Quiet, a moment. Do you hear that scratching?','Tyst ett ögonblick. Hör du hur det skrapar?'],
     ['A boy down there is drawing. Every time I move my hand, his pencil follows.','En pojke där nere sitter och ritar. Varje gång jag rör handen följer hans penna efter.'],
     ['Suppose somebody else held my brush for a while.','Om någon annan höll i min pensel en stund, då?'],
     ['Here. There’s a spark left in the lamp. See if you can keep it warm.','Här. Det finns en gnista kvar i lyktan. Se om du kan hålla den varm.']),
     ()=>set('vincent'),'Ta emot penseln');return
   }
   if(s.star&&!s.returned&&!s.finished){
    lines(voice(['That little sun. I drew it on the wall under the stairs.','Den där lilla solen. Jag ritade den på väggen under trappan.'],
     ['My mother put a chair in front of it. I used to crawl underneath to see the sunrise.','Mor ställde en stol framför den. Jag kröp in under stolen för att se solen gå upp.'],
     ['I thought I was teaching him. I’ve been holding his hand too tightly.','Jag trodde att jag lärde honom. Jag har hållit för hårt i hans hand.']),
     ()=>{set('returned');book(2)},'Öppna skisserna');return
   }
   lines(voice(s.finished?['He left the window open. I can hear him drawing.','Han lät fönstret stå öppet. Jag hör honom rita.']:
    s.returned?['Look at the two of us in the water. Which hand starts moving first?','Se på oss i vattnet. Vilken hand rör sig först?']:
    s.boy?['When I was his age I drew on the walls. Under the stairs, where nobody looked.','I hans ålder ritade jag på väggarna. Under trappan, där ingen tittade.']:
    ['Can you see the village? From my other window, there’s only wheat.','Ser du byn? Från mitt andra fönster ser jag bara vete.']));return
  }
  if(id==='boy'){
   if(s.finished&&hasStudy(s,'dawn')){lines(boy(['I kept the paper. Tomorrow I might draw a pear.','Jag sparade pappret. I morgon kanske jag ritar ett päron.']));return}
   if(hasStudy(s,'dawn')&&!missing(s,'dawn'))return finale();
   if(!missing(s,'dawn')){
    lines(boy(['You got the knot out! I can move my fingers.','Du fick upp knuten! Jag kan röra på fingrarna.'],
      ['Will you paint the sky while I draw the morning? Leave me a little room.','Målar du himlen medan jag ritar morgonen? Lämna lite plats åt mig.']),
      ()=>paint('dawn'),'Måla tillsammans');return
   }
   if(!s.boy)set('boy');
   if(s.star&&nightStep(s).key!=='pond'){lines(note(hint(s)));return}
   if(s.star){lines(boy(['His hand is still here. Look at the water.','Hans hand är kvar här. Titta i vattnet.']),null,'Stäng');return}
   if(missing(s,'star')){
    lines([...boy(['I’m trying to draw the morning. All I get is his night.','Jag försöker rita morgonen. Det blir bara hans natt.']),...note(hint(s))]);return
   }
   lines(boy(['My name is Vincent too. Watch his hand when I do this.','Jag heter också Vincent. Titta på hans hand när jag gör så här.'],
    ['See? Even when he shuts his eyes. Can you draw between the lights?','Ser du? Till och med när han blundar. Kan du rita mellan ljusen?']),
    ()=>paint('star'),'Måla på arket');return
  }
  if(id==='woman'){
   if(!s.light){lines(woman(['I can hear my bucket. I can’t see the rope. Could you light the lamp?','Jag hör min hink. Men jag ser inte repet. Kan du tända lyktan?']));return}
   if(!s.woman){
    lines(woman(['There’s your trouble. The rope has frayed right through.','Där har vi det. Repet har nötts av.'],
     ['The mill twists new rope, but the sails are bare. The boatman has spare canvas.','Kvarnen tvinnar nytt rep, men vingarna är kala. Skepparen har segelduk över.'],
     ['And the wind? Try the church. The crows always know where it goes.','Och vinden? Pröva vid kyrkan. Kråkorna vet alltid vart den tar vägen.']),
     ()=>set('woman'),'Se dig om');return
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
    light:'Gnistan brinner ännu. Det doftar varmt järn.',
    wind:'Båda vimplarna lyfter. Långt västerut svarar en kråka.',
    bridge:'En båt glider under bron. Din färg har stelnat till sten.',
    mill:'Det nya repet löper genom dina händer. Kvinnan väntar vid brunnen.',
    grove:'Det doftar av kåda. I ateljén kan du pröva den andra bilden.',
    letter:'Den minsta stjärnan har fastnat under frimärket.',
    pond:'Den pärlvita linjen gör en liten avstickare på egen hand.'
   })[id]));return
  }
  const need=missing(s,id);
  if(need){
   const why=({quay:'Skepparen väntar på en fri passage vid bäcken.',crows:'Inte en vindpust når hit från kyrktornet.',
    mill:need.key==='quay'?'Duken har blåst av vingarna. Skepparen kan ha mer.':'Seglet hänger slappt. Vart tog vinden vägen?',
    almond:'Grenarna är torra. I byn finns vatten.',letter:'En del av brevet är ännu oläsligt.',
    orbit:'I mässingen finns en fördjupning efter ett sigill.',pond:'Två händer rör sig i takt.'})[id];
   lines(note(...[why,need.clue].filter(Boolean)));return
  }
  if(requires[id])paint(id)
 }
}
const glimpses={
   crows:['Vingarna river upp svarta streck ur vetet. En enda fågel flyger tillbaka mot vinden.','När jag blundar ser jag fortfarande vägen hem, gul mellan alla de svarta vingarna.'],
   orbit:['En stjärna lossnar ur sin bana. De andra gör plats för den.','Ringen rör sig i samma takt som handen när jag tecknar.'],
   quay:['Ett efter ett tänds ljusen vid kajen. I vattnet fortsätter en lykta att gunga långt efter att båten stannat.','En båt ligger kvar och väntar. Jag kan nästan minnas den som brukade ro.'],
   almond:['De första kronbladen faller. I ett ögonblick luktar det som i rummet där jag lärde mig skriva mitt namn.','Jag håller handen stilla. Ett kronblad landar mitt i handflatan.']
  };
export const trips=Object.keys(glimpses);
// In older saves a place could be visited without painting there. Preserve
// those effects, but let the visitor try all four studies and the finale.
export const hasStudy=(s,id)=>s.art?.some(a=>a.tag===id)??false;
export function hang(s,work){
 const tag=work.tag;
 if(trips.includes(tag)||tag==='grove')work.wasAwake=!!s[tag];
 work.wasFinished=!!s.finished;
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
  return [['',gold?'Du känner igen skålen. Ett tummärke i glasyren, precis där du brukar hålla den.':'Två ansikten vänder sig mot varandra. Bara det ena blinkar när du blundar.',''],
   ['','För ett ögonblick känner du en varm hand mot din kind. När du försöker minnas vems den var börjar det dofta kåda.','Öva igen i ateljén om du vill se lundens andra bild.']]
 }
 if(trips.includes(tag)){
  const result=[['',glimpses[tag][0],({
   quay:'Skepparen lämnar en rulle segelduk på kajen.',
   crows:'En röd tråd i näbben pekar mot väderkvarnen på åsen.',
   almond:'Ett vitt kronblad faller mellan sidorna i ett brev.',
   orbit:'Locket öppnas med ett klick. Tre teckningar ligger kvar i mässingen. Titta i kikaren igen.'
  })[tag]]];
  if(trips.every(k=>hasStudy(s,k)))result.push(['','Fyra färger har fastnat på skissbokens rygg. Över dalen svarar himlen med ett nytt penseldrag.',hasStudy(s,'grove')?'':'Eldflugor samlas vid cypresserna väster om byn.']);
  return result
 }
 if(tag==='chart')return [['','Elva ljus. I fönstret väster om kyrkan svarar fyra till.','En liten hand håller upp ett ark mot glaset.']];
 if(tag==='bridge')return [['','Färgen hårdnar under fötterna. Båten glider under din bro.','På andra stranden fortsätter vägen till hamnen.']];
 if(tag==='mill')return [['','Duken spänns. På andra sidan väggen snor sig tre trådar till ett rep.','Ta repet till kvinnan vid brunnen.']];
 if(tag==='well')return [['Kvinnan vid brunnen','Hold it there. See the moon in my jug? Take it to the almond tree.','Håll kvar. Ser du månen i min kruka? Ta den till mandelträdet.']];
 if(tag==='letter')return [['','I det vikta pappret hittar du ett runt sigill av mässing.','Det passar i stjärnkikaren på berget.']];
 if(tag==='pond')return [['','I vattnet viker det pärlvita strecket av.','För första gången rör sig händerna åt olika håll.'],['','En penna knackar mot glas.','Pojken väntar på dig i fönstret.']];
 if(tag==='light')return [['','Lyktan tar färg från din ögla. Någon öppnar en fönsterlucka.','Vid brunnen står en kvinna med en kruka.']];
 if(tag==='wind')return [['','De båda vimplarna lyfter. Vinden tar tag i gräset och en virvel rullar över kyrktaket.','Över vetet försöker en kråka flyga ikapp de andra.']];
 if(tag==='star')return [['Pojken','You made a star. I tried to draw the sun.','Du målade en stjärna. Jag försökte rita solen.'],['','Över det lilla arket löper två identiska streck, ända upp till höjden.','Gå tillbaka till Vincents staffli.']];
 return null
}
