import {winterGoal} from './december.js';
import {coastGoal} from './hours.js';
import {cityGoal} from './score.js';
import {works,slots,slotWorld,miniMap,miniHint} from './works.js';
export const museumPlaces={
 gate:[0,-11,'Stjärnenatt',4.9],
 mirror:[0,15.5,'Betrakta spegeln',4.2],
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
 bridge:[26,-13,'Se ned i bäcken',4.7],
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
 if(s.world===3)return winterGoal(s);
 if(s.world===5)return coastGoal(s);
 if(s.world===4)return cityGoal(s);
 if(s.world>1)return s.discoveries?.[s.world]?'gate':'moment';
 if(!s.world)return 'gate';
 if(!s.vincent)return 'vincent';
 if(!s.light)return 'light';
 if(!s.woman)return 'woman';
 if(!s.wind)return 'wind';
 if(!s.boy||!s.star)return 'boy';
 if(!s.returned)return 'vincent';
 if(!s.linked)return 'book';
 if(!s.finished)return 'pond';
 return 'gate'
}
export function hint(s){
 if(s.world>1)return miniHint(s);
 const k=goal(s);
 if(!s.world)return s.finished?'Min signatur finns kvar i dalen. Ramen är fortfarande öppen.':'Gå rakt in i en av salens fem tavlor. Stjärnenatt hänger längst fram.';
 return ({vincent:s.star?'Jag vill visa Vincent vad pojken ritade. Staffliet står på höjden vid guldramen.':'Följ de gula penseldragen till staffliet framför dig, lite till vänster. Prata med Vincent för att få penseln.',
 light:'Följ de gula penseldragen till lyktan. Välj Tänd lyktan och måla en sluten ögla i solgult. Signera och välj Ge liv.',
 woman:'Vid brunnen, till vänster om lyktan, fyller en kvinna sin kruka. Hon ser upp mot kyrkan.',
 wind:'Takens skuggor räcker ända till kyrkplatsen. Kan ett långt blått penseldrag ge vinden fart?',
 boy:s.boy?'Det ligger ett tomt ark på bordet. Pojken vill lära sig att måla en stjärna.':'Det varmaste fönstret ligger väster om kyrkan. Där står ett bord med en teckning av en pojke.',
 book:'Teckningarna på sidan Skisser hör ihop. Dra en linje mellan staffliet och den lilla solen.',
 pond:'Där vattenhjulet speglar sig i dammen, bortom stenbron i öster, kan jag kanske skilja de två händerna åt.',
 gate:'Där ramen står ensam på höjden går det att återvända. Jag kan också stanna här och måla vidare.'})[k]
}
export function story({s,lines,paint,enter,book,ending,save,change}){
 const vin='Vincent',kid='Pojken',her='Kvinnan vid brunnen';
 const speak=(who,...list)=>list.map(([en,sv])=>[who,en,sv]);
 const note=(...texts)=>texts.map(t=>['',t,'']);
 const voice=(...list)=>speak(vin,...list);
 const boy=(...list)=>speak(kid,...list);
 function set(key){s[key]=true;save()}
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
  if(id==='vincent'){
   if(!s.vincent){
    set('vincent');
    lines([...voice(
     ['Everyone asks me how to paint a star. Nobody asks what I see when I look at one.','Alla frågar hur man målar en stjärna. Ingen frågar vad jag ser när jag tittar på en.'],
     ['See that lamp at the foot of the hill? The last light we have left is on my palette.','Ser du lyktan nedanför backen? Det sista ljuset vi har kvar ligger på min palett.'],
     ['Take the yellow. Draw a loop. Slowly, so the colour has time to gather.','Ta det gula. Dra en ögla. Långsamt, så färgen hinner samlas.']),
     ...note('Du har fått Vincents pensel. Följ det gula spåret nedför backen. Vid lyktan väljer du ”Tänd lyktan” och målar en gul ögla.')]);return
   }
   if(s.star&&!s.returned){
    set('returned');
    lines([...voice(
     ['Where did you find this? I drew that sun once. Long before I learned how to paint the night.','Var hittade du den här? Den solen ritade jag en gång. Långt innan jag lärde mig måla natten.'],
     ['When he draws, my hand follows his. I try to stop. I only frighten him.','När han ritar följer min hand hans. Jag försöker sluta. Jag gör honom bara rädd.'],
     ['If I put down the brush, will anyone remember me? What will be left of him?','Om jag lägger ned penseln, kommer någon att minnas mig? Vad blir kvar av honom?']),
     ...note('Två motiv har fastnat på skissbladet. Ett staffli och en liten sol. Vad händer om jag förbinder dem?')],()=>book(2),'Öppna skisserna');return
   }
   lines(voice(s.finished?['I left him a clean sheet of paper. This time I won’t tell him where to begin.','Jag lämnade ett rent ark åt honom. Den här gången får han själv välja var han börjar.']:
    s.boy?['I can bear being forgotten. I cannot bear to put him through my life.','Jag kan stå ut med att bli glömd. Jag vill inte att han ska behöva gå igenom mitt liv.']:
    s.wind?['That window, west of the church. I used to know every scratch in the wood.','Fönstret väster om kyrkan. En gång kände jag till varje repa i träet.']:
    ['Look down there. How can anyone sleep with a sky like mine above them?','Titta där nere. Hur kan någon sova under en sådan himmel som min?']));return
  }
  if(id==='woman'){
   set('woman');
   lines(speak(her,['He thinks his sky frightens the children. You should hear them call for it on still nights.','Han tror att hans himmel skrämmer barnen. Du skulle höra hur de ropar efter den när natten är stilla.'],
    s.wind?['See the warm window west of the church? The boy there leaves a place for someone.','Ser du det varma fönstret väster om kyrkan? Pojken där håller en plats åt någon.']:
     ['We used to count the turns of the wind. Up by the church. One long blue stroke and away we went.','Vi brukade räkna vindens varv uppe vid kyrkan. Ett långt blått drag och så bar det av.']));return
  }
  const glimpses={
   crows:['Vingarna river upp svarta streck ur vetet. En enda fågel flyger tillbaka mot vinden.','När jag blundar ser jag fortfarande vägen hem, gul mellan alla de svarta vingarna.'],
   orbit:['En stjärna lossnar ur sin bana. De andra gör plats för den.','Ringen rör sig i samma takt som handen när jag tecknar.'],
   quay:['Ett efter ett tänds ljusen vid kajen. I vattnet fortsätter en lykta att gunga långt efter att båten stannat.','En båt ligger kvar och väntar. Jag kan nästan minnas den som brukade ro.'],
   almond:['De första kronbladen faller. I ett ögonblick luktar det som i rummet där jag lärde mig skriva mitt namn.','Jag håller handen stilla. Ett kronblad landar mitt i handflatan.']
  };
  if(glimpses[id]){
    const text=glimpses[id][+!!s[id]];set(id);
    const all=Object.keys(glimpses).every(k=>s[k]);
    if(all&&!s.afterglow){set('afterglow');lines(note(text,'Fyra färger har fastnat på skissbokens rygg. Över dalen svarar himlen med ett nytt penseldrag.'))}
    else lines(note(text));
    return
  }
  if(id==='grove'){set('grove');lines(note('Varje cypress lutar mot byn. Bara en av dem lutar åt andra hållet, mot staffliet.','Det doftar av kåda. Du minns en hand mot din kind och ett ansikte som nyss försvann.'));return}
  if(id==='bridge'){set('bridge');lines(note('Vattnet rinner under bron. Speglingen av den vinröda halsduken blir kvar ett ögonblick.','Uppströms går kvarnhjulet åt fel håll i spegelbilden.'));return}
  if(id==='pond'){
    set('pond');
    if(s.returned&&s.linked&&s.star&&s.wind&&s.light&&s.woman){
     lines([...note('Två händer ritar samma stjärna i vattnet. När du lägger skissboken på stranden glider linjen mellan dem isär.'),
      ...boy(['Look. For a moment I could choose.','Titta. För ett ögonblick fick jag välja själv.']),
      ...voice(['I remember that feeling.','Jag minns den känslan.']),
      ...note('Skuggan av en näckros sluter sig kring skissen. Ena handen är fri i ett enda ögonblick, sedan följs de åt igen.')],()=>{set('finished');ending()},'Lägg undan skissboken');return
    }
    lines(note(s.returned&&!s.linked?'Två händer syns i dammen. För att se sambandet måste jag binda ihop teckningarna i skissboken.':'En främmande blomma speglar sig i vattnet. En näckros. Här på stranden finns ingen.'));return
  }
  if(!s.vincent){lines(note('Det fattas något i väskan. Vid staffliet på höjden hänger en pensel.'));return}
  if(id==='light'){if(s.light)lines(note('Du håller händerna intill glaset. Värmen från ditt penseldrag dröjer kvar.'));else paint('light');return}
  if(id==='wind'){
    if(s.wind)lines(note('Vinden når ända in på torget. Bakom en fönsterlucka räknar någon andetag.'))
    else paint('wind');return
  }
  if(id==='boy'){
   if(!s.boy){
    set('boy');
    lines([...boy(['The man up there is me. I know because when I lift my pencil, he does too.','Mannen där uppe är jag. Jag vet det, för när jag lyfter min penna gör han också det.'],
     ['I don’t want to have his life. I just wanted to draw a star.','Jag vill inte ha hans liv. Jag ville ju bara rita en stjärna.']),
      ...(s.light&&s.wind&&s.woman?boy(['Will you show me?','Kan du visa mig?']):note('Pojken väntar på att lyktan ska tändas och vinden återvända. Kvinnan vid brunnen vet mer.'))],s.light&&s.wind&&s.woman?()=>paint('star'):null,s.light&&s.wind&&s.woman?'Måla tillsammans':'Stäng');return
   }
   if(s.star&&s.finished){lines(boy(['I kept the paper. Tomorrow I might draw a pear.','Jag sparade pappret. I morgon kanske jag ritar ett päron.']));return}
   if(s.star){lines(boy(['He always draws the same thing I do. Even with his eyes shut.','Han ritar alltid samma sak som jag. Till och med när han blundar.']));return}
   if(s.light&&s.wind&&s.woman)paint('star');
   else lines(note(hint(s)));return
  }
 }
}
export function signed(tag,kind){
 if(tag==='light')return [['','Lyktan tar färg från din ögla. Någon öppnar en fönsterlucka.','Vid brunnen står en kvinna med en kruka.']];
 if(tag==='wind')return [['','Den blå linjen lossnar. Vinden tar tag i gräset och en virvel rullar över kyrktaket.','I ett fönster väster om kyrkan lyser det ännu.']];
 if(tag==='star')return [['Pojken','You made a star. I tried to draw the sun.','Du målade en stjärna. Jag försökte rita solen.'],['','Över det lilla arket löper två identiska streck, ända upp till höjden.','Gå tillbaka till Vincents staffli.']];
 return null
}
