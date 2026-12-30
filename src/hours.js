import {studyPlaces,studyNames,readMirages,nextStudy,completed,legend} from './mirages.js';
// The exits are a directed cycle. All three are usable before meeting
// the painter, so the player can learn the rule by walking through them.
export const arches=[
 {id:'past',title:'Yesterday',x:-15.41,z:1.56,w:4.53,h:7.44,a:1.42,exit:[-8.23,-.52],numeral:'I'},
 {id:'noon',title:'Today',x:-13.68,z:9.43,w:3.54,h:5.25,a:2.05,exit:[-7.12,9.61],numeral:'II'},
 {id:'future',title:'Tomorrow',x:15.51,z:1.18,w:4.21,h:6.25,a:-1.38,exit:[8.26,-.46],numeral:'III'}
];
// Shared by the actual colliders and the manual crossing trigger.
export function archBounds({x,z,w,a,id}){
 return {x,z,w:w*.95,d:1.04+Math.abs(Math.sin(a))*w*.65,door:id}
}
export function approachDoor(hit,x,z,dx,dz){
 if(!hit?.door)return null;
 const u=hit.x-x,v=hit.z-z;
 return u*dx+v*dz>.71*Math.hypot(u,v)*Math.hypot(dx,dz)?hit.door:null
}
export const coastSites={
 moment:[-2.66,-6.42,'Talk to Dalí',3.24],
 dial:[0,0,'Free the shadow',3.42],
 ...Object.fromEntries(arches.map(({id,x,z,title})=>[id,[x,z,'Step in · '+title,3.8]])),
 tea:[4.8,-8.8,'Examine the cup',3.12],
 boat:[-10.64,-12.23,'Examine the sail',2.94],
 watch:[-4.73,7.77,'Stop the second',1.72],
 gate:[0,12.75,'Back to the museum',1.68],...studyPlaces
};
export const coastNames={moment:'Salvador Dalí',dial:'The sundial',tea:'The table for two',boat:'The red sail',watch:'The pocket watch',gate:'The museum',...studyNames,
 ...Object.fromEntries(arches.map(a=>[a.id,a.title]))};
export const phaseOf=s=>s.hour?.phase??(s.discoveries?.[5]?5:0);
export const coastGoal=s=>phaseOf(s)===5?
  (s.hour?.awakened&&!s.hour.farewell?'moment':nextStudy(s.hour||{})):
  ['moment','dial','doors','tea','moment'][phaseOf(s)];
export function readHour(data,old=false){
 const phase=Number.isInteger(data?.phase)&&data.phase>=0&&data.phase<=5?data.phase:0;
 // A save from the old sundial study has no conversation yet.
 const sky=[0,1,2].includes(data?.sky)?data.sky:phase===3?0:1;
 const margins=readMirages(data);
 return {...margins,farewell:phase===5&&margins.awakened&&data.farewell===true,phase:phase===3&&sky!==0?2:phase,sky,
   letter:[1,2,3].includes(data?.letter)?data.letter:0,
   doors:(data?.doors|0)&7,watch:!!data?.watch,frozen:!!data?.frozen,
   released:phase>=2||!!data?.released||(!data&&old)}
}
// The optional letter is independent of the three-day puzzle.
export const galaLetter=[
 ['You turned my cup. I turned it back.', 'Du vred på min kopp. Jag vred tillbaka den.'],
 ['We spent an hour like that. It was my favourite conversation.', 'Så höll vi på i en timme. Det var mitt älsklingssamtal.']
];
export function findLetter(q){
 if(q.letter===3)return 'sent';
 if(q.letter===2||q.frozen){q.letter=2;return 'read'}
 q.letter=1;return 'sealed'
}
export function sendLetter(q){
 if(q.letter!==2)return false;
 q.letter=3;q.frozen=false;return true
}
export function coastHint(s){
 const q=s.hour;
 if(q?.phase===5){
   const id=coastGoal(s);
   if(id==='moment')return 'The fourth eye is open. Somebody is watching you from the portrait.';
   if(legend[id])return studyNames[id]+' · '+legend[id]+' Choose the place on the map.'
 }
 return [
   'A portrait is waiting beyond the olive tree, to the left of the sundial.',
   'Free the shadow of the sundial. Only that can carry yesterday.',
   q?.doors&4?'You have already been to yesterday. The sketchbook says which arch you took.':q?.doors&3?'Each arch leads one day forward. After tomorrow it all begins again.':'Carry the shadow to yesterday. Each arch leads one day forward. Which one do you choose?',
   'At the table beyond the sundial the tea runs upwards. Scrape the gold off the cup.',
   'The crack is back. Return to Dalí. Only he can remove his signature.',
   'One single minute has passed. You can stay by the sea, or go through the frame to the museum.'
 ][phaseOf(s)]
}
export function coastLabel(s,id){
 const q=s.hour;
 if(studyPlaces[id]&&completed(q,id))return 'See the painting again';
 if(id==='boat')return q.letter===3?'Look out over the sea':q.letter===2?'Read the letter again':q.frozen?'Break the seal':'Examine the sail';
 if(id==='watch'&&q.frozen)return 'Let the second go';
 if(id==='dial'&&q.released&&q.phase!==1)return 'Read the sundial';
 if(id==='tea'&&q.phase===3)return 'Examine the gold';
 if(id==='tea'&&q.phase>3)return 'Look at the crack';
 return coastSites[id][2]
}
export function borrowShadow(q){
 if(q.phase!==1)return;
 q.released=true;
 q.phase=q.sky===0?3:2
}
export function crossHour(q,id){
 const i=arches.findIndex(a=>a.id===id);
 if(i===-1)return null;
 q.doors|=1<<i;
 q.sky=(i+1)%3;
 const arrived=q.phase===2&&q.sky===0;
 if(q.phase===2||q.phase===3)q.phase=q.sky===0?3:2;
 const {title,exit:[x,z]}=arches[q.sky];
 const [tx,tz]=coastSites[q.phase===3?'tea':q.phase===0||q.phase===4?'moment':'dial'];
 return {x,z,yaw:Math.atan2(tx-x,z-tz),title,arrived}
}
// These exchanges are fictional. The silent traveller answers by acting.
const voice=(...pairs)=>pairs.map(([en,sv])=>['Salvador Dalí',en,sv]);
const after=voice(
 ['How long were you gone?','Hur länge var du borta?'],
 ['My tea is still warm.','Mitt te är fortfarande varmt.']
);
export function conversation(q){
 switch(q.phase){
 case 0:return voice(
  [q.doors?'Ah. You found the long way back.':'You are early. I expected you yesterday.',q.doors?'Aha. Du hittade den långa vägen tillbaka.':'Du är tidig. Jag väntade dig i går.'],
  ['Gala always turned the crack in her cup towards me. She knew it annoyed me.','Gala vände alltid sprickan i sin kopp mot mig. Hon visste hur det retade mig.'],
  ['I painted it out. Since then she has been lifting the same spoon for forty years.','Jag målade över den. Sedan dess har hon lyft samma sked i fyrtio år.'],
  ['Borrow the shadow of my sundial. Take it to yesterday.','Låna skuggan från mitt solur. Ta med den till i går.']);
 case 1:return voice(['My sundial has a shadow to spare. Take it.','Mitt solur har en skugga över. Ta den.']);
 case 2:return voice(['Yesterday, today, tomorrow. Then yesterday again. Enter the day before the one you want.','I går, i dag, i morgon. Sedan i går igen. Gå in i dagen före den du söker.']);
 case 3:return voice(['Under the gold on her cup. A very small catastrophe. Use the knife.','Under guldet på hennes kopp. En mycket liten katastrof. Använd kniven.']);
 case 4:return voice(
  ['Oh. There it is.','Åh. Där är den ju.'],
  ['She turned it towards me so I would drink from the other side.','Hon vände sprickan mot mig för att jag skulle dricka från andra sidan.'],
  ...(q.letter>=2?[[q.letter===3?'I saw her letter sail past the moon.':'You carry a whole hour in your pocket.',q.letter===3?'Jag såg hennes brev segla förbi månen.':'Du bär en hel timme i fickan.']]:[]),
  ['One more blemish. My name.','En skönhetsfläck till. Mitt namn.'],
  ['No, leave the knife here. This part is mine.','Nej, lämna kniven här. Det här får jag göra själv.']);
 default:return q.awakened?voice(
  ['She always sat to my left.','Hon satt alltid till vänster om mig.'],
  ['From here I see I was sitting to her right.','Härifrån ser jag att jag satt till höger om henne.'],
  ...(q.sailed?[['She used to say a ship ought to be able to leave its shadow behind.','Hon brukade säga att ett skepp borde kunna lämna sin skugga kvar.']]:[]),
  ['I never painted the view from her chair.','Jag målade aldrig det hon såg från sin stol.']):q.letter>=2?voice(
  ['She always had the last turn.','Hon fick alltid vrida koppen sist.'],
  ['I shall leave it that way.','Så får den stå.']):after
 }
}
