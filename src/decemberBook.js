import {winterSites,winterGoal,winterTitles,notch} from './december.js';

const red='#913320',coal='#513d30',paper='#f7eacb';
const wash='#5f858059',ice='#486460';
const elm='M0 0L.2-2.5 0-5.8M.1-1L-1.6-2.9 -2.3-3.1 M-1-2.2l-.2-1.6M.1-2.1Q1.5-2.9 1.8-4.9M1-3.1l1.2-.3M0-3.5L-1.4-5.3M-.5-4.2l-.1-1.8M0-4.6l.87-1.2';
const gable='M-1.9 1.3V-.5L-.42-2 1-.54V1.4ZM-2.2-.31L-.46-2.22 1.25-.38 2.45-.85 1-2.47-.43-2.22M1 1.4l1.2-.64V-.91M-.9 1.3V.2h.62v1M.06-.18h.42v.53H.06zM1.5-.46v1.2m.35-1.34v1.18M-1.93 1.4l-1.21.39 3.9-.18';
const houses=[[-24,-12],[-10,6.6],[-10,-8],[15,4],[28,6],[5,-35],[-1,-34],[21,-35],[-20,-34],[-24,-19],[-31,-24],[29,-29],[28,-14],[31,-6]];
const trees=[[-30,7],[-31,-14],[-15,-10],[-24,22],[-29,19],[-11,21],[32,24],[-3,8],[-1,3],[9,7],[13,-2],[-7,-3],[-13,-2],[-18,-9],[-19,10],[2,25],[12,24],[28,20]];
const cluster=(points,d,f)=>points.map(([x,z],i)=>`<path d="${d}" transform="translate(${x} ${z}) scale(${(f+.093*Math.sin(i)).toFixed(2)})"/>`).join('');
const atlas=`<g stroke-width=".17" stroke="${coal}" fill="none" stroke-opacity=".79">
  <path d="M-34-37H34V27H-34ZM-33.8-36.5H33.7V26.7H-33.6Z" opacity=".6"/>
  <path d="M-33-31l4-4 3 2 3-3 6 6M-29-35l.3 2 1-.6 2 3M-16-29l4-5 1 1 3-3 4 5M-12-34l-1 4M-8-36l2 5M23-29l3-6 2 2 2-3 3 5M30-36l-1 5"/>
  <g stroke="#826235" opacity=".56" stroke-width=".39">
   <path d="M-34-26Q-11-34 -2-27M-15-34Q-2-29 12-32L25-34M23-2Q23-9 19-17T17-33 M-9-16Q-13-24-9-31M-34-17Q-28-21-19-18T-10-19"/>
   <path d="M-29 24Q-34 11-27 4T-29-17M-32 7Q-19 4-12 11T7 17M-23 15Q-14 8-7 12T7 15M-1 6Q1 20 9 21L23 26M15 14L21 12M26 12L33 17"/>
  </g>
  <g fill="${wash}" stroke="${ice}">
   <path d="M-6.6-24Q-7-28 1-28.8C7-30 17-28.4 16.5-24.3S8-19.2 4-19.7Q-5-20-6.6-24Z"/>
   <path d="M-4.7-7.5Q-4.6-12.5 2-13.2T12.7-7.5Q12.4-2 4-1.6C0-1.7-5-3-4.7-7.5Z"/>
   <path d="M24 0Q21 5 23 9C24 12 19 14 24 20Q29 19 26 13T24 0"/>
   <path fill="none" d="M-4-25l8-.6M-2-26l7-.5M6-22l6-.7M9-21l3-.2M0-5l-3 .2M10-7h2M3-3h4"/>
  </g>
  <g stroke-width=".25" fill="#eedebd">${cluster(houses,gable,.91)}
   <path d="M10-32v-3l1-2 1 2v3L14-34l2 2v1h-6ZM11-37l.3-1.7M10.7-38.2h1M10.5-34h.45v1h-.45z"/>
   <path d="M5 22v-3.5l1.9-2 2 2V22ZM5 22l2-1 2 1M4 17l6 5M4 22l6-5M4 16l2.4 2 .66-.6M10 23L7.4 21l-.7.59"/>
   <path d="M20 11.6h8v1.6h-8zM21 12v.9m1-1v1m1-1v1m1-1v1m1-1v1m1-1v1"/>
  </g>
  <g stroke-width=".24">${cluster(trees,elm,.76)}</g>
  <path d="M-33-9l2-6m-1 6 2-6m-1 6 2-6m-1 6 2-6m-1 6 2-6M-31 16l11-5M-14 15L0 17M3 17l11-3M-17 14L-19-9M10 2l8-4" opacity=".69"/>
 </g>`;

// Pins keep their map coordinates. A short leader separates numbers at
// adjoining stops, including the sluice and the wheel on small displays.
function badges(){
 const points=[];
 for(const [id,[x,z]] of Object.entries(winterSites)){
   let a=x,b=z;
   for(let j=0;j<90;j++){
     if(Math.abs(a)<=34&&b>=-37&&b<=27&&points.every(p=>Math.hypot(p.a-a,p.b-b)>5.49))break;
     const r=1.36*Math.sqrt(j+1);
     a=x+r*Math.cos(j*2.4);b=z+r*Math.sin(j*2.4)
   }
   points.push({id,x,z,a:+a.toFixed(2),b:+b.toFixed(2)})
 }
 return points
}
const pins=badges();

export function winterMap(state){
 const w=state.winter||{},next=winterGoal(state);
 const px=Number(state.x)||0,pz=Number(state.z)||0;
 // At a destination the ring should leave its number legible.
 const near=pins.some(({a,b})=>Math.hypot(a-px,b-pz)<2.78);
 const rows=pins.map(({id},i)=>`<button class="jb-row${next===id?' current':''}" data-id="${id}"${next===id?' aria-current="step"':''}><i>${i+1}</i>${winterTitles[id]}${w.seen?.[id]?'<small aria-label="Besökt">✓</small>':''}</button>`).join('');
 const dots=pins.map(({id,x,z,a,b},i)=>`<g data-id="${id}" stroke-width=".26" stroke="${coal}">
   <title>${winterTitles[id]}</title>
   ${a===x&&b===z?'':`<path d="M${x} ${z}L${a} ${b}"/><circle cx="${x}" cy="${z}" r=".37" fill="${coal}"/>`}
   <circle cx="${a}" cy="${b}" r="2.64" fill="${id===next?red:paper}"/>
   <text x="${a}" y="${b+1.09}" fill="${id===next?paper:coal}" text-anchor="middle" stroke="none" style="font:bold 3.23px Georgia,serif">${i+1}</text>
  </g>`).join('');
 return `<div class="jb-map"><svg aria-label="Vinterbyn och de båda isarna" viewBox="-39 -41 78 72">
  ${atlas}${dots}<g transform="translate(${px} ${pz})" pointer-events="none">
   <circle stroke="#fff9e1" stroke-width=".61" r="1.77" opacity=".8"/><circle r="1.77" stroke="${red}" stroke-width=".33"/>
   ${near?'':`<circle r="1.12" stroke="none" fill="${red}"/>`}
  </g>
  </svg><div class="jb-index"><h3>Vinterbyn</h3><div class="jb-legend">${rows}</div>
  <p class="jb-caption">Den röda ringen visar var du är. Välj ett namn eller en siffra för att gå dit. Styr själv för att avbryta.</p></div></div>`
}

// A graphite double line, with the second impression slightly off register.
function drawing(strokes,accent=''){
 return `<svg class="sketch" aria-hidden="true" viewBox="-58 -30 116 60" style="stroke:${coal};stroke-width:.73;width:100%;flex:none">
  <path d="${strokes}"/><path d="${strokes}" opacity=".36" transform="translate(-.48 .85) skewX(1.7)" stroke-width=".4"/>${accent}
 </svg>`
}
const portrait='M-53 20Q-11 13 3 19T54 16M-43 21l.8-14 -6-2 8-7 6 6 5-2 -6-5 -6 1M-35 4v13M28 17l-1-16 5-6 7 6v18M31-4v-6l1-11 2 15M25 14l16-3M-15-13L11-15M-13-14L-9-21 0-22 8-19 9-14M-10-19L-16-26 -13-27 -9-22M-9-13l3 9 2 2 7 3 4-9 2-.8 -3-2 -1-4M-5-8l7 3 3-2M0-11l4-1M-7-5l-7 7 -3 13 20-1 -1-9 9 5 4-3 -8-9M-9 3l5 8 15-7 -4-3 -9 5M-9 14l-2 8 6 1M0 15l4 7 6-1M-12 3l-2 8m5-4-1 5m4-3-1 4M-5-20l-4 4m7-5-6 6m10-6-4 4';
const table='M-32 19l1-15 58-1 1 17M-31 6l58-.9M-29 11l53 1M-31 2l4-8h50l4 9M-21-3q4 2 11 .3l-2 4h-7zM11-2q3 1 10-1l-2 4h-6zM-25 1l8 1M13 2l11-2M-1-2l.6-10 2 .3L2-2ZM0-13q-2-2 1-7 2 5-1 7M-33 9l-13 1 -1 9m2-8 9 2 -1 7M32 10l14 .4 1 8m-2-6-9 1 1 6M-49 21l29-1m27 1 46-.4M-45 8l-1-9 4-7 -1-6 -4-1 4-5h7l3 6 -4 5 4 5 1 9M-41-8l10 8M-30 4l3 4m1-3 3 3m-1-3 3 3';
const cup='M31 9l-1-12 5-5 -1-6 -4-1 17-1 -4-5h-7l-4 5M43-15l-1 7 4 7 -2 9M37-7l-6 8 -10-1M30 3l7 2 5-4';
const landscape='M-55-1Q-35-9-3-4L18-6 25-11 28-8 38-18 40-12 42-16 50-7 55-4M37-16l-3 7 4-2 1 5M-55 14C-29 7-14 3 22 5T54 1M-48 18Q-39 13-34 15T3 20M-24 23l30-1M13 23l21-1M41 19l11-2M3 2v-7l1-11 1 11 4 3v4zM-1-2h10M-20 1v-3l3-3 5 4v2h-8M-22-1l5-5 5 5M-30 5l-1-20 -4-8M-31-9l-6-8 -8-1M-37-17l-3-5M-30-13l7-7 3-6M-24-19l7-2M-48 8l2-19 -3-9M-46-7l7-5M-8-16q2-1 4 1 3-3 5-2';
function vignette(w){
 if(w.end==='child')return drawing(portrait);
 if(w.end==='supper'||w.bread)return drawing(table+(w.end?' '+cup:''),'<path stroke="#984a22" fill="#ca8b413d" d="M-6 2Q-4-6 3-3L7 1Z"/>');
 // The red stroke in the sketch follows precisely the turns already made.
 const point=t=>{
   const [x,,z]=notch(t);
   return [(17+(x-4)*6.5).toFixed(2),(13+(z+7.5)*3.1).toFixed(2)]
 };
 const n=8*Math.max(0,Math.min(8,Number(w.track)||0));
 let d='M'+point(0);
 for(let i=1;i<=n;i++)d+='L'+point(i/8);
 const [x,y]=point(n/8);
 return drawing(landscape,`<g stroke="${red}" stroke-width=".93"><path d="${d}"/><path transform="translate(${x} ${y})" d="M-1-.3l1-4 1.53-2 -.2 4 -2 2 M0-4l-3-2 M1-5l3 1m-2-4 .4.1"/></g>`);
}

export function winterNotes(state){
 const w=state.winter||{},seen=w.seen||{},notes=[];
 let lead='På så långt håll är en människa bara ett penseldrag.';
 if(w.met)lead='Pieter ser båda dammarna härifrån. Kan han se vem som är på väg hem?';
 if(w.end==='child')lead='Medan Pieter målade byn stod någon där nere och ritade av honom.';
 if(w.end==='supper')lead='I dag fick jag se Pieter från en annan sida av bordet.';
 if(w.day>1)notes.push('Än en gång låg snön orörd över mina spår. Jag mindes vart de ledde.');
 if(seen.hunters)notes.push('Hundarna nosar i snön. En av jägarna går ett stycke bakom de andra.');
 if(seen.horse)notes.push('Jag kunde se hästens andedräkt över släden innan jag såg hästen.');
 if(seen.stock)notes.push('På den bortre isen står de tätt tillsammans. Alla följer samma lilla trästycke med blicken.');
 if(w.track===8)notes.push('Två gånger korsade jag mitt eget spår. Nu känner jag igen den röda kappan var som helst på isen.');
 else if(w.skating)notes.push('Jag följer skären efter den röda kappan. '+(Number(w.track)||0)+' av 8 finns i min skiss.');
 if(w.coal)notes.push('En mörk linje på ljust trä. Jag känner igen kyrkspiran och husen där nere.');
 else if(w.charcoal)notes.push('En liten kolbit. Den smular sig i handen.');
 else if(seen.child)notes.push('Pojken håller handen över brädan. Fingrarna rör sig som om han redan hade något att rita med.');
 if(w.mill)notes.push('Vattnet drar runt hjulet igen. Jag kände det genom skosulorna.');
 else if(seen.wheel)notes.push('Isen griper om kvarnhjulet. Vattnet hörs fortfarande under bron.');
 if(w.bread)notes.push(w.end==='supper'?'Brödet låg mellan skålarna. Jag tyckte att hon log.':'Brödet ligger mellan skålarna. Den ena pallen är tom. Vem ska sitta där?');
 else if(seen.supper)notes.push('Två skålar, två skedar. Bara ett par händer.');
 if(w.end==='child')notes.push('Jag kände igen fjädern i hatten först. Pieter böjde sig så nära att skägget nästan nuddade träet.');
 if(w.end==='supper')notes.push('Han lade undan teckningen. Ljuset mellan dem fladdrade när han satte sig.');
 if(!notes.length)notes.push('En fläck av rött rör sig över den närmaste isen. För ett ögonblick tappar jag bort den bland alla de andra.');
 return `<div class="spread"><div class="paper">
   <div class="small">Pieter Bruegel · Dag ${Math.max(1,Math.floor(Number(w.day)||1))}</div>
   <h2>Jägarna i snön</h2>${vignette(w)}
   <p class="jb-hand">${lead}</p>
   <div class="jb-rule"></div><p id="jb-hint"></p>
   <div class="row"><button class="thin" data-tab="1">Visa kartan</button><button class="thin" data-tab="2">Rita</button></div>
  </div><div class="paper"><div class="small">Det jag minns</div>
   ${notes.reverse().map(n=>'<p class="jb-note">'+n+'</p>').join('')}
   ${notes.length<3&&w.end!=='child'&&w.seen?.supper&&!w.bread?drawing(table):''}
  </div></div>`
}
