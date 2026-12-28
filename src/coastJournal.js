import {galaLetter,coastNames,coastGoal,coastSites,coastHint,arches} from './hours.js';
const views={
 boat:'M-2 .6h4l-.65.87h-2.7Z M0 .56V-2l1.57 2H0M-.4 0h-1.3l1.3-1.4Z',
 moment:'M-1.6-2.2h3.2v4.4h-3.2zM-1-.4q.6-.4 1 0t1 0M-1 .4q1 1 1 0q1 1 1 0',
 dial:'M0-2a2 2 0 1 1-.01 0M0-1.6V0l1 1',
 tea:'M-2-.9h3.5Q1 2-.4 1T-2-.9M1.5-.7Q3-1 1 .6M-1.7 1.4h3.4M-.7-1.4q.55-.25 0-.98',
 gate:'M-1.45-2h2.9v4h-2.9zM-1-1.45h2v3h-2Z'
};
export function coastMap(s){
 const q=s.hour,id=coastGoal(s),doors=id==='doors';
 const keys=['moment','dial','past','noon','future','tea','gate'];
 keys.push('boat');
 if(q.watch||q.letter)keys.push('watch');
 const active=key=>key===id||doors&&arches.some(a=>a.id===key);
 const pins=keys.map((key,i)=>{
   const [x,z]=coastSites[key],door=arches.find(a=>a.id===key);
   return `<g transform="translate(${x} ${z})" data-id="${key}">
   <title>${coastNames[key]}</title>
   <circle r="2.66" fill="${active(key)?'#933623':'#fff3d4'}" stroke="#674731" stroke-width=".15"/>
   <g fill="none" stroke="${active(key)?'#fff5cf':'#573423'}" stroke-width=".19" transform="scale(.82)">
   <path d="${door?'M-1.72 2v-2.85a1.72 1.72 0 0 1 3.44 0V2Z':views[key]||views.dial}"/></g>
   <text y=".89" text-anchor="middle" stroke="none" font-family="Georgia" font-size="1.8" fill="${active(key)?'#fff':'#671e15'}">${door?.numeral||''}</text>
   <text x="2.41" y="-2.21" font-family="Georgia" font-size="1.77" stroke="none" fill="#6d3925">${i+1}</text></g>`
 }).join('');
 const rows=keys.map((key,i)=>{
   const d=arches.findIndex(a=>a.id===key),used=d>=0&&q.doors&(1<<d);
   return `<button class="jb-row ${active(key)?'current':''}" data-id="${key}"${key===id?' aria-current="step"':d>=0?` aria-label="Valv ${arches[d].numeral}, ${coastNames[key]}${used?', leder till '+arches[(d+1)%3].title.toLowerCase():''}"`:''}><i>${i+1}</i>${coastNames[key]}${used?'<small>→ '+arches[(d+1)%3].title.toLowerCase()+'</small>':''}</button>`
 }).join('');
 return `<div class="jb-map jb-coast"><svg aria-label="Karta över viken" viewBox="-20 -18 40 35">
   <g fill="none" stroke="#734730" stroke-width=".17"><path fill="#66939951" d="M-20-18H20V-14Q10-13 6-14T-7-13Q-14-15-20-12Z"/>
   <path d="M-16-16q2-.3 4 0t4 0m3 .4h6m6-1.3h9M-14-12l.7 1 .5-2.6.1 3 .58-.71M10-6l1-2.9 1.5 2.2m-.3-.5 1-1.3 1.4 2"/>
   <path stroke-dasharray=".29 .49" d="M-14 3C-16 7-14 11-10 11Q10 10 14 2Q-2-3-14 1"/>
   <circle r="3.42" stroke="#9e6336"/><path d="M-6 3.5l.5-2-.3 1 1.45-.7M3.3 4q.5-1.2 2 0M-6.1 4.5l2.4-.25"/>
   ${pins}
   <g transform="translate(${s.x} ${s.z})" pointer-events="none"><circle r=".94" fill="#a72915" stroke="#fff9df" stroke-width=".29"/><circle r="1.36" stroke="#a72915"/></g>
   </g></svg><div class="jb-index"><h3>${doors?'Vilket valv?':'Viken'}</h3>
   <div class="jb-legend">${rows}</div><p class="jb-caption">${doors?coastHint(s):'Du är den röda punkten. Välj en plats för att gå dit.'}</p>
   </div></div>`
}
export function coastNotes(s){
 const q=s.hour;
 const notes=[
  'Någon har hängt en tavla ute i det fria. Bakom tavlan finns bara hav.',
  'Han väntade mig i går. På sin målning har han lagat en kopp som hon hellre ville ha trasig.',
  'Här varar en vecka i tre dygn. Skuggan föll från min hand och gick före mig.',
  'Det finns ingen stol vid bordet. Jag tyckte ändå att någon reste sig när jag kom.',
  'Det fanns ett helt hav i sprickan. Vem har signerat minuten?',
  'En minut för mig. Fyrtio år för honom. Teet har ännu inte kallnat.'
 ];
 const log=arches.map(({title},i)=>q.doors&(1<<i)?'<p class="jb-note">'+title+' → '+arches[(i+1)%3].title.toLowerCase()+'</p>':'').join('');
 return `<div class="spread"><div class="paper">
   <div class="small">Minnets envishet</div><h2>Den lånade minuten</h2>
   <p class="jb-hand">${notes[q.phase]}</p>
   <div class="jb-rule"></div><p id="jb-hint"></p>
   ${q.letter>=2?`<div class="jb-letter"><div class="small">Ur brevet från Gala</div><p class="jb-hand">${galaLetter.map(pair=>pair[1]).join(' ')}</p><p class="jb-note">${q.letter===3?'Det seglar över viken.':'Jag har kvar det. Det kan fortfarande segla.'}</p></div>`:q.letter===1?'<p class="jb-note">Kan fickuret få brevet under båten att ligga still?</p>':''}
   <div class="row"><button class="thin" data-tab="1">Visa valven</button><button class="thin" data-tab="2">Rita</button></div>
   </div><div class="paper"><div class="small">På andra sidan</div>
   <svg class="sketch" aria-hidden="true" viewBox="-55 -30 110 67" style="stroke:#613821;stroke-width:.7;width:100%">
   <path d="M-49 14Q-19 10-19 26T12 23Q13 15 46 12M-20 19V-5a20 20 0 0 1 40 0v19M-16 18V-5a16 16 0 0 1 32 0v19M-16 6Q-1 4 16 5M-15 9H15M3 0a6 6 0 1 0-.01 0M-2-4l-1 6 8 4M0 10Q-28 15-3 15T4 17L-8 22M-23 27Q4 14 25 25T-23 27"/>
   </svg>
   ${log||'<p class="jb-note">För varje dörr jag går igenom ska jag skriva upp var jag kommer ut.</p>'}
   ${q.watch?'<p class="jb-note">När jag stannar uret vid trädet börjar båten med det röda seglet röra sig.</p>':''}
   </div></div>`
}
