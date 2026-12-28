// Local playtest notes live in the regular save. Never store input events,
// wall-clock times or pointer paths. No puzzle depends on the clock.
const names={
 light:'Lyktan',bridge:'Bron',quay:'Hamnen',wind:'Kyrkplatsen',crows:'Vetefältet',
 mill:'Kvarnen',well:'Brunnen',almond:'Mandellunden',grove:'Cypresserna',
 letter:'Brevet',orbit:'Virveln',chart:'Elva ljus',star:'Pojkens teckning',
 linked:'Skissboken',pond:'Dammen',dawn:'Gryningen',walk:'I dalen'
};
const number=n=>Number.isFinite(n)&&n>=0?Math.floor(n):0;
function duration(ms){
 const seconds=Math.floor(ms/1000);
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
export function nightClock(s){
 const previous=s.nightTime,rows={};
 for(const id of Object.keys(names)){
  const r=previous?.rows?.[id];
  if(r)rows[id]={ms:number(r.ms),strokes:number(r.strokes),help:Math.min(3,number(r.help))}
 }
 const partial=previous?!!previous.partial:!!(s.vincent||s.art?.length||s.finished);
 const snapshot={partial,rows};
 let last=null,until=0;
 function row(id){
  if(s.nightTime!==snapshot)s.nightTime=snapshot;
  return rows[id]??={ms:0,strokes:0,help:0}
 }
 function activity(now){
  if(now>=until)last=null;
  until=now+60000
 }
 function tick(now,id){
  if(!id||now>=until||!Object.hasOwn(names,id)){last=null;return}
  // Drop intervals spanning a suspended page, startup or resume.
  if(last!=null&&now>last&&now-last<=1000)row(id).ms+=now-last;
  last=now
 }
 function onStroke(id){if(Object.hasOwn(names,id))row(id).strokes++}
 function onClue(id,n){
  if(!Object.hasOwn(names,id))return;
  const r=row(id);r.help=Math.max(r.help,Math.min(3,number(n)))
 }
 function report(){
  const total=Object.values(rows).reduce((a,r)=>a+r.ms,0);
  let body='';
  for(const [id,title] of Object.entries(names)){
   const r=rows[id];
   if(!r)continue;
   const help=['–','Tips','Råd','Exempel'][r.help];
   body+='<tr><th scope="row">'+title+'</th><td>'+duration(r.ms)+'</td><td>'+(id==='walk'?'–':r.strokes)+'</td><td>'+help+'</td></tr>'
  }
  return '<p>Stjärnenatt · '+duration(total)+' aktiv tid'+(partial?' sedan uppdateringen':'')+'</p>'+
   '<table class="nightTime"><thead><tr><th>Motiv</th><th>Min:sek</th><th>Drag</th><th>Hjälp</th></tr></thead><tbody>'+body+'</tbody></table>'+
   '<p>I dalen räknas vandring, samtal och läsning. Hjälp visar det tydligaste tips du öppnat. Pauser, övningar och tid efter en minut utan aktivitet räknas bort. Allt sparas lokalt.</p>'
 }
 return {activity,tick,onStroke,onClue,report}
}
