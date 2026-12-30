// The same garden is painted again at different hours. The order of visits
// is free and the light studies remain available on a return to the painting.
export const gardenBounds={x:30.5,top:-66.5,bottom:22.5};
export const lightNames=['Forenoon','Dawn mist','Midday light','Evening glow'];
// Keep the saved game IDs while presenting the four studies in solar order.
export const hours=[1,0,2,3];
export function nextLight(hour=0,direction=1){
 return hours[(hours.indexOf(hour)+direction+4)%4];
}
export const stops={
 moment:'The dragonfly',pont:'The Japanese bridge',roses:'Grande Allée',
 salon:'The pink house',west:'The west bed',east:'The east bed',table:'The studio table',heron:'The heron',gate:'The museum'
};
export const studies=['moment','pont','roses','table'];
export const studyNames={moment:'The wings',pont:'The one who goes first',roses:'The butterfly’s memory',table:'The other shore'};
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
 pont:'When I turned round, my reflection took one more step. We each had our own way.',
 roses:'A single petal lifted. Then the rest of the avenue followed.',
 salon:'When I stood by the house I caught sight of the morning again, in the middle of the sunset.',
 west:'Even in the darkest shadow I found violet and blue.',
 east:'A yellow brushstroke was a butterfly. I only saw it when it lifted.',
 table:'On the studio table I found the bridge again. The paint was wet where I had stood.'
};
export function bedViewpoint(id){
 if(id==='heron')return [7.94,6.14,'',.68];
 if(!beds[id])return;
 return [Math.sign(beds[id].x)*16.25,-47.25,'',.87]
}
export function gardenMap(s){
 const a=s.giverny||{};
 return {
  pont:[0,-6,a.studies?.pont?(Math.abs(s.z+6)<1.17?'Step down to the avenue':'Step into the reflection'):'Meet your reflection',3.65],
  roses:[0,-41,a.studies?.roses?'Paint the roses again':'Help the butterfly',4],
  salon:[0,-64.7,a.salon?'Change the light over the garden':'Catch the evening light',3.65],
  west:[-17,-48,pollen(a).includes('blå')?'Look at the rose':'Touch the rose',3.6],
  east:[17,-48,pollen(a).includes('korall')?'Look at the rose':'Touch the rose',3.6],
  table:[-14,-65.8,a.studies?.table?'Return to the painting':missingStudy(s)?'Look at the painting':'Finish the painting',4.65],
  heron:[6.3,4.25,a.flight?.liberated?'Watch the heron':'Follow the reflection',3.84]
 }
}
export function gardenGoal(s){
 const next=studies.find(id=>!s.giverny?.studies?.[id]);
 if(next==='roses')return missingBloom(s.giverny)||next;
 return next||(s.giverny?.flight?.liberated?'gate':'heron');
}
export function gardenHint(s){
 return {
  moment:'A dragonfly sinks towards the pond. In the water another pair of wings trembles.',
  pont:'Under the bridge your reflection moves before you do. Who is following whom?',
  east:'In the east a butterfly is looking for the first streak of sun across the flower bed.',
  west:'In the west a blue bud lies in shade almost all day.',
  roses:'Two colours on the wings. Two drops on the leaves. The rose is still white.',
  table:'The rain has left a mirror in front of the studio table. Three memories tremble in it.',
  heron:'East of the water lily a heron shows in the water. Above it there is only air.',
  gate:'Your painting is still by the house. Stay here a while, or go back through the frame.'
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
