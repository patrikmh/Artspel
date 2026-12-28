// The same garden is painted again at different hours. The order of visits
// is free and the light studies remain available on a return to the painting.
export const gardenBounds={x:30.5,top:-66.5,bottom:22.5};
export const lightNames=['Förmiddag','Gryningsdis','Middagsljus','Kvällsglöd'];
// Keep the saved game IDs while presenting the four studies in solar order.
export const hours=[1,0,2,3];
export function nextLight(hour=0,direction=1){
 return hours[(hours.indexOf(hour)+direction+4)%4];
}
export const stops={
 moment:'Trollsländan',pont:'Japanska bron',roses:'Grande Allée',
 salon:'Rosa huset',west:'Västra rabatten',east:'Östra rabatten',table:'Ateljébordet',heron:'Hägern',gate:'Museet'
};
export const studies=['moment','pont','roses','table'];
export const studyNames={moment:'Vingarna',pont:'Den som går först',roses:'Fjärilens minne',table:'Den andra stranden'};
// Separate a place being visited from a puzzle being solved. Saves from
// the earlier walk retain their locations, opened lily and collected notes.
// The original painting stays intact. The optional new visit is a separate
// garden, with its own colour, drafts, outcomes and signature.
export function beginVisit(s){
 if(s.firstGarden||!s.giverny?.studies)return false;
 s.firstGarden=s.giverny;s.giverny={light:s.firstGarden.light??0};
 s.discoveries[2]=false;return true
}
export function swapVisits(s){
 if(!s.firstGarden)return;
 [s.giverny,s.firstGarden]=[s.firstGarden,s.giverny];
 s.discoveries[2]=!!s.giverny.studies?.moment
}
// A completed study from an earlier release carries both pigments.
export const beds={east:{hour:0,ink:'korall',x:17.45},west:{hour:3,ink:'blå',x:-17.45}};
export function pollen(a={}){
 if(a.pollen?.length===2||!a.studies?.roses)return a.pollen||[];
 return a.studies.roses.first==='korall'?['korall','blå']:['blå','korall']
}
export function approachBloom(a,id){
 const bed=beds[id];
 if(!bed)return;
 if(pollen(a).includes(bed.ink))return 'known';
 if((a.light??0)!==bed.hour)return 'bud';
 a.pollen=[...pollen(a),bed.ink];a[id]=true;
 return 'bloom'
}
export function missingBloom(a){
 const seen=pollen(a);
 if(seen.length>=2)return;
 if(seen.length)return seen[0]==='korall'?'west':'east';
 return a?.light===3?'west':'east'
}
export function missingStudy(s){
 return studies.slice(0,3).find(id=>!s.giverny?.studies?.[id]);
}
export function recordStudy(s,id,result,hour){
 const a=s.giverny??={},book=a.studies??={};
 if(!studies.includes(id)||id==='table'&&missingStudy(s)||id==='roses'&&missingBloom(a))return false;
 book[id]={...result,light:hour,edition:2};a.light=hour;
 if(id==='moment'){s.discoveries??={};s.discoveries[2]=true}
 else a[id]=true;
 if(id==='roses'){a.breeze=(a.breeze||0)+1;a.pollen=pollen(a)}
 if(id==='pont')a.trace=result.trace;
 return true
}
export const impressions={
 pont:'När jag vände om tog min spegelbild ett steg till. Vi hade var sin väg.',
 roses:'Ett enda kronblad lyfte. Sedan följde resten av allén efter.',
 salon:'När jag stod vid huset fick jag syn på morgonen igen, mitt i solnedgången.',
 west:'Även i den mörkaste skuggan hittade jag violett och blått.',
 east:'Ett gult penseldrag var en fjäril. Jag såg det först när den lyfte.',
 table:'På ateljébordet hittade jag bron igen. Färgen var våt där jag hade stått.'
};
export function bedViewpoint(id){
 if(id==='heron')return [7.94,6.14,'',.68];
 if(!beds[id])return;
 return [Math.sign(beds[id].x)*16.25,-47.25,'',.87]
}
export function gardenMap(s){
 const a=s.giverny||{};
 return {
  pont:[0,-6,a.studies?.pont?(Math.abs(s.z+6)<1.17?'Kliv ned mot allén':'Stig in i speglingen'):'Möt din spegelbild',3.65],
  roses:[0,-41,a.studies?.roses?'Måla rosorna igen':'Hjälp fjärilen',4],
  salon:[0,-64.7,a.salon?'Byt ljus över trädgården':'Fånga kvällsljuset',3.65],
  west:[-17,-48,pollen(a).includes('blå')?'Betrakta rosen':'Rör vid rosen',3.6],
  east:[17,-48,pollen(a).includes('korall')?'Betrakta rosen':'Rör vid rosen',3.6],
  table:[-14,-65.8,a.studies?.table?'Återvänd till tavlan':missingStudy(s)?'Undersök tavlan':'Fullborda tavlan',4.65],
  heron:[6.3,4.25,a.flight?.liberated?'Betrakta hägern':'Följ speglingen',3.84]
 }
}
export function gardenGoal(s){
 const next=studies.find(id=>!s.giverny?.studies?.[id]);
 if(next==='roses')return missingBloom(s.giverny)||next;
 return next||(s.giverny?.flight?.liberated?'gate':'heron');
}
export function gardenHint(s){
 return {
  moment:'En trollslända sjunker mot dammen. I vattnet darrar ett andra par vingar.',
  pont:'Under bron rör sig din spegelbild före dig. Vem följer vem?',
  east:'I öster söker en fjäril efter den första solstrimman över rabatten.',
  west:'I väster ligger en blå knopp i skugga nästan hela dagen.',
  roses:'Två färger på vingarna. Två droppar på bladen. Rosen är ännu vit.',
  table:'Regnet har lämnat en spegel framför ateljébordet. Tre minnen darrar i den.',
  heron:'Öster om näckrosen syns en häger i vattnet. Ovanför den finns bara luft.',
  gate:'Din målning står kvar vid huset. Stanna här en stund eller gå tillbaka genom ramen.'
 }[gardenGoal(s)]
}
export function visit(s,id){
 const a=s.giverny??={};
 const seen=a[id];a[id]=true;
 if(id==='pont')a.light=1;
 if(id==='roses'){a.light=2;a.breeze=(a.breeze||0)+1}
 if(id==='salon')a.light=seen?nextLight(a.light):3;
 return impressions[id]
}
