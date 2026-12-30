import {coastStudies as studies,completed,fragments,studyNames} from './mirages.js';
import {galaLetter,coastNames,coastGoal,coastSites,coastHint,arches} from './hours.js';
const views={
 sails:'M-2 0 Q0 3 2 0 H-2 M0 0V-2L1.5-.7H0M0-2L-1.6-.62H0',
 lake:'M-2 0 Q0 2 2 0 L1 0Q-1-3 -1.5-1.6 Q-2-1 -1.2-.68 M-2 1.7Q-1 1 0 1.6T2 1.7',
 obelisk:'M-.84 2L-.4-1L0-2L.4-1L.84 2Z M-1.65 2H1.65',
 palace:'M-1.25-2h2.5v4h-2.5Z M-1.25-.66h2.5M-1.25.66h2.5',
 iris:'M-2 0 Q0-3 2 0Q0 3-2 0ZM-.69 0a.69.69 0 1 1 1.38 0a.69.69 0 1 1-1.38 0',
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
 keys.push(...studies);
 const active=key=>key===id||doors&&arches.some(a=>a.id===key);
 const pins=keys.map((key,i)=>{
   const [x,z]=coastSites[key],door=arches.find(a=>a.id===key);
   return `<g transform="translate(${x} ${z}) scale(${studies.includes(key)?1.72:.96})" data-id="${key}">
   <title>${coastNames[key]}</title>
   <circle r="2.66" fill="${active(key)?'#933623':'#fff3d4'}" stroke="#674731" stroke-width=".15"/>
   <g fill="none" stroke="${active(key)?'#fff5cf':'#573423'}" stroke-width=".19" transform="scale(.82)">
   <path d="${door?'M-1.72 2v-2.85a1.72 1.72 0 0 1 3.44 0V2Z':views[key]||views.dial}"/></g>
   <text y=".89" text-anchor="middle" stroke="none" font-family="Georgia" font-size="1.8" fill="${active(key)?'#fff':'#671e15'}">${door?.numeral||''}</text>
   <text x="2.05" y="-1.85" font-family="Georgia" font-size="1.77" stroke="none" fill="#6d3925">${i+1}</text></g>`
 }).join('');
 const rows=keys.map((key,i)=>{
   const d=arches.findIndex(a=>a.id===key),used=d>=0&&q.doors&(1<<d);
   return `${key==="lake"?'<h3 class="jb-sights">Beyond the bay</h3>':""}<button class="jb-row ${active(key)?'current':''}" data-id="${key}"${key===id?' aria-current="step"':d>=0?` aria-label="Valv ${arches[d].numeral}, ${coastNames[key]}${used?', leads to '+arches[(d+1)%3].title.toLowerCase():''}"`:''}><i>${completed(q,key)?"✓":i+1}</i>${coastNames[key]}${used?'<small>→ '+arches[(d+1)%3].title.toLowerCase()+'</small>':''}</button>`
 }).join('');
 return `<div class="jb-map jb-coast"><svg aria-label="Map of the bay" viewBox="-58 -22 116 84">
   <g fill="none" stroke="#734730" stroke-width=".34">
   <path fill="#66939951" d="M-58-22H58V-15Q50-18 25-16T-7-15Q-14-18-27-16T-58-17Z"/>
   <path stroke-dasharray=".29 .49" d="M-54-16V55H54V-16"/>
   <path stroke="#b1744f" stroke-dasharray=".9 .66" d="M0 10Q-22 8-34 12.6Q-39 24-30 31Q-17 26 6 31Q21 27 32 14Q23 10 0 10L6 31M32 14L29.6 27.7"/>
   <circle r="3.42" stroke="#9e6336"/><path d="M-6 3.5l.5-2-.3 1 1.45-.7M3.3 4q.6-1.2 1.5 0"/>
   <ellipse cx="-34" cy="3" rx="12" ry="9" fill="#66939952"/>
   <path d="M-44 4l3-1 2 1m3-1h4m2 1 2-1 3 1 M29 10l2-7 1-12 1 12 2 7M27 1q-2 4-2-1q4-4 9-1l3 2-1 7 M-18 21q2-6 4 0t4 0t4 0t4 0t4 0t4 0t4 0t4 0t4 0"/>
   <path d="M2 45v-8h8v8ZM2 40h8m-8 2h8M-37 42q7-10 14 0q-7 10-14 0Z"/>
   <circle cx="-30" cy="42" r="2.7"/>
   <g stroke="none" fill="#633620" text-anchor="middle" font-family="Georgia" font-style="italic" font-size="3.6"><text x="-30" y="52">The Broken Egg</text><text x="6" y="51">The Palace of Memory</text><text x="-34" y="-10">Swan Lake</text><text x="33" y="-10">The Sun Bearer</text><text x="35" y="40">The Butterfly Ship</text></g>
   ${pins}
   <g transform="translate(${s.x} ${s.z})" pointer-events="none"><circle r=".94" fill="#a72915" stroke="#fff9df" stroke-width=".29"/><circle r="1.36" stroke="#a72915"/></g>
   </g></svg><div class="jb-index"><h3>${doors?'Which arch?':'The bay'}</h3>
   <div class="jb-legend">${rows}</div><p class="jb-caption">${doors?coastHint(s):'You are the red dot. Choose a place to walk there.'}</p>
   </div></div>`
}
export function coastNotes(s){
 const q=s.hour;
 const notes=[
  'Somebody has hung a painting in the open air. Behind it there is only sea.',
  'He was expecting me yesterday. In his painting he has mended a cup she would rather have had broken.',
  'A week here lasts three days. The shadow fell from my hand and walked ahead of me.',
  'There is no chair at the table. Still I thought somebody rose when I came.',
  'There was a whole sea inside the crack. Who signed the minute?',
  'One minute for me. Forty years for him. The tea has not gone cold yet.'
 ];
 const log=arches.map(({title},i)=>q.doors&(1<<i)?'<p class="jb-note">'+title+' → '+arches[(i+1)%3].title.toLowerCase()+'</p>':'').join('');
 return `<div class="spread"><div class="paper">
   <div class="small">The Persistence of Memory</div><h2>The borrowed minute</h2>
   <p class="jb-hand">${notes[q.phase]}</p>
   <div class="jb-rule"></div><p id="jb-hint"></p>
   ${q.letter>=2?`<div class="jb-letter"><div class="small">From Gala’s letter</div><p class="jb-hand">${galaLetter.map(pair=>pair[1]).join(' ')}</p><p class="jb-note">${q.letter===3?'It is sailing across the bay.':'I still have it. It can still sail.'}</p></div>`:q.letter===1?'<p class="jb-note">Can the pocket watch make the letter under the boat lie still?</p>':''}
   <div class="row"><button class="thin" data-tab="1">Show the map</button><button class="thin" data-tab="2">Draw</button></div>
   </div><div class="paper"><div class="small">On the other side</div>
   <svg class="sketch" aria-hidden="true" viewBox="-55 -30 110 67" style="stroke:#613821;stroke-width:.7;width:100%">
   <path d="M-49 14Q-19 10-19 26T12 23Q13 15 46 12M-20 19V-5a20 20 0 0 1 40 0v19M-16 18V-5a16 16 0 0 1 32 0v19M-16 6Q-1 4 16 5M-15 9H15M3 0a6 6 0 1 0-.01 0M-2-4l-1 6 8 4M0 10Q-28 15-3 15T4 17L-8 22M-23 27Q4 14 25 25T-23 27"/>
   </svg>
   <p class="jb-note">Beyond the bay · ${fragments(q)} of 3 visions</p>
   <div class="jb-study-list">${studies.map(id=>`<button class="thin" data-id="${id}">${completed(q,id)?'✓ ':''}${studyNames[id]}</button>`).join('')}</div>
   <p class="jb-note">${q.sailed?'I saw a ship sail away from its shadow.':'In the south-east six butterflies are trying to pass each other on a single line.'}</p>
   ${log||'<p class="jb-note">For every door I go through, I shall write down where I come out.</p>'}
   ${q.watch?'<p class="jb-note">When I stop the watch by the tree, the boat with the red sail starts to move.</p>':''}
   </div></div>`
}
