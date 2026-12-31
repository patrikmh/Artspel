import {winterSites,winterGoal,winterHint,winterTitles,notch} from './december.js';
import {dayState,clock,nextBell,night,runs,chapters,names,trades,clues,breadTime,toyTime,ready} from './winterDay.js';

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

const flags={gold:['yellow','#e9a335'],blue:['blue','#326992']};
function pennants(w){
 if(!w.seen?.stock&&!w.field)return '';
 // The numbered pond is between the pennants. Fold the cloth outwards
 // so it can't cover the destination when it catches the wind.
 return Object.entries(flags).map(([id,[label,dye]])=>`<g pointer-events="none" transform="translate(${id==='gold'?1.96:8.04} -22.85) scale(${id==='gold'?-1:1} 1)" stroke="${coal}" stroke-width=".2">
   <title>${label} pennant${w.field===id?' · my ice stock':''}</title>
   <path d="M0 0L.1-3.68M-1 0L1-.1"/><path d="M.12-3.5q1.6-.4 3.53.92L.08-1.7Z" fill="${dye}"/>
   ${w.field===id?`<circle r=".69" fill="${dye}"/>`:''}</g>`).join('')
}

export function winterMap(state){
 const w=state.winter||{},next=winterGoal(state);
 const px=Number(state.x)||0,pz=Number(state.z)||0;
 // At a destination the ring should leave its number legible.
 const near=pins.some(({a,b})=>Math.hypot(a-px,b-pz)<2.78);
 const rows=pins.map(({id},i)=>`<button class="jb-row${next===id?' current':''}" data-id="${id}"${next===id?' aria-current="step"':''}><i>${i+1}</i>${winterTitles[id]}${w.seen?.[id]?'<small aria-label="Visited">✓</small>':''}</button>`).join('');
 const dots=pins.map(({id,x,z,a,b},i)=>`<g data-id="${id}" stroke-width=".26" stroke="${coal}">
   <title>${winterTitles[id]}</title>
   ${a===x&&b===z?'':`<path d="M${x} ${z}L${a} ${b}"/><circle cx="${x}" cy="${z}" r=".37" fill="${coal}"/>`}
   <circle cx="${a}" cy="${b}" r="2.64" fill="${id===next?red:paper}"/>
   <text x="${a}" y="${b+1.09}" fill="${id===next?paper:coal}" text-anchor="middle" stroke="none" style="font:bold 3.23px Georgia,serif">${i+1}</text>
  </g>`).join('');
 return `<div class="jb-map"><svg aria-label="The winter village and the two ponds" viewBox="-39 -41 78 72">
  ${atlas}${pennants(w)}${dots}<g transform="translate(${px} ${pz})" pointer-events="none">
   <circle stroke="#fff9e1" stroke-width=".61" r="1.77" opacity=".8"/><circle r="1.77" stroke="${red}" stroke-width=".33"/>
   ${near?'':`<circle r="1.12" stroke="none" fill="${red}"/>`}
  </g>
  </svg><div class="jb-index"><h3 style="font-size:22px">The winter village · ${clock(dayState(w).minute)}</h3><div class="jb-legend">${rows}</div>
  <p class="jb-caption">The red ring shows where you are. Choose a name or a number to walk there. Steer yourself to cancel.</p></div></div>`
}

// A graphite double line, with the second impression slightly off register.
function drawing(strokes,accent=''){
 return `<svg class="sketch" aria-hidden="true" viewBox="-58 -30 116 60" style="stroke:${coal};stroke-width:.73;width:100%;flex:none;margin:0 auto">
  <path d="${strokes}"/><path d="${strokes}" opacity=".36" transform="translate(-.48 .85) skewX(1.7)" stroke-width=".4"/>${accent}
 </svg>`
}
const portrait='M-53 20Q-11 13 3 19T54 16M-43 21l.8-14 -6-2 8-7 6 6 5-2 -6-5 -6 1M-35 4v13M28 17l-1-16 5-6 7 6v18M31-4v-6l1-11 2 15M25 14l16-3M-15-13L11-15M-13-14L-9-21 0-22 8-19 9-14M-10-19L-16-26 -13-27 -9-22M-9-13l3 9 2 2 7 3 4-9 2-.8 -3-2 -1-4M-5-8l7 3 3-2M0-11l4-1M-7-5l-7 7 -3 13 20-1 -1-9 9 5 4-3 -8-9M-9 3l5 8 15-7 -4-3 -9 5M-9 14l-2 8 6 1M0 15l4 7 6-1M-12 3l-2 8m5-4-1 5m4-3-1 4M-5-20l-4 4m7-5-6 6m10-6-4 4';
const table='M-32 19l1-15 58-1 1 17M-31 6l58-.9M-29 11l53 1M-31 2l4-8h50l4 9M-21-3q4 2 11 .3l-2 4h-7zM11-2q3 1 10-1l-2 4h-6zM-25 1l8 1M13 2l11-2M-1-2l.6-10 2 .3L2-2ZM0-13q-2-2 1-7 2 5-1 7M-33 9l-13 1 -1 9m2-8 9 2 -1 7M32 10l14 .4 1 8m-2-6-9 1 1 6M-49 21l29-1m27 1 46-.4M-45 8l-1-9 4-7 -1-6 -4-1 4-5h7l3 6 -4 5 4 5 1 9M-41-8l10 8M-30 4l3 4m1-3 3 3m-1-3 3 3';
const cup='M31 9l-1-12 5-5 -1-6 -4-1 17-1 -4-5h-7l-4 5M43-15l-1 7 4 7 -2 9M37-7l-6 8 -10-1M30 3l7 2 5-4';
const landscape='M-55-1Q-35-9-3-4L18-6 25-11 28-8 38-18 40-12 42-16 50-7 55-4M37-16l-3 7 4-2 1 5M-55 14C-29 7-14 3 22 5T54 1M-48 18Q-39 13-34 15T3 20M-24 23l30-1M13 23l21-1M41 19l11-2M3 2v-7l1-11 1 11 4 3v4zM-1-2h10M-20 1v-3l3-3 5 4v2h-8M-22-1l5-5 5 5M-30 5l-1-20 -4-8M-31-9l-6-8 -8-1M-37-17l-3-5M-30-13l7-7 3-6M-24-19l7-2M-48 8l2-19 -3-9M-46-7l7-5M-8-16q2-1 4 1 3-3 5-2';
// A keepsake for each encounter. Only the small wash of pigment survives
// the transfer to pencil, as in the skater's red coat below.
const pony='M-53 22Q-29 18 2 21T54 19M-16 20L-18 4Q-24-9-9-8L8-7 12-17 11-25 16-21 22-24 21-19 31-11 27-6 18-9 16 1 11 8 14 19 9 20 5 8 -6 8 -12 20ZM-9 7l-6-4M-16 17l-5 2 2-13 1-4M8 8l-1 10 -5 1 1-11M-17-6Q-27-8-28 1L-34 7Q-24 9-22-1L-18 0M-13 4l4 4m0-3 3 3m2-3 3 3m1-3 3 3M19-16l1 .1M24-8l3-6M12-19l-5 7 3-1M-29 3l4-3M-34 19l-10 1 2-2m73 1 6-1-2-2-1 2M42 20l5-3-7-1';
const bank='M-55 16Q-24 12-10 16T55 15M-36 19l21-1M-7 22l24-1m6-2 17-.8M-30 3l-2-18 -6-10M-33-17l-6-4 -5 1M-31-9l7-10 1-6M-27-15l6-3M-36 11l1-17 -3-8M-49 10Q-31 6-14 8M23 6L53-2M27 6l12-1 -4-3M37 3l4-8 7 4M-14 14l4-10 -1-8 4-5 -3-5 6-5 5 5 -2 6 3 6 -4 15ZM-10-12l10-1M-6 3l1 7M-10 4l-2 7M3 15l4-12 -3-5 2-7 2-1 -3-5 -2-1 4-5 7 1 5 4 -14 1M14-15l-1 5 5 4 2 10 -6 1 -1 10 -3-.2 -1-10 -3 10ZM4-6l-4 5 -4-4M11-7l-4 6 -6 1M23-10L22 15M22-9l-7 7M0 17l16-.6';
const glove='M-53 20Q-20 17-2 20T53 18M-6 18l1-42 2 3v40M-17-17l29-4 1 2 -29 4ZM0-16l15-2 .4 5 -15 2ZM2-11Q-2 5 5 8Q16 10 14-2Q23 3 20-5L15-13M13-7l3 5M1-9L14-11M-5-7l1-3m-1 9 1-3m-1 11 1-4M-12 17l-21 1 -9-8 5-4 11 3 4-1 -2-4 3-3 6 5 -2 3 5 5M-31 10l5 8m-11-8 4 7m3-8-13-5 -5-5M-24 16l2-4m0 4 4-5M24 13l8-6 9 6v5M25 14l10-11 8 9M30 17v-4h3v4M37 10l-1-7h2v5';
function vignette(w){
 if(w.end==='child')return drawing(portrait);
 if(w.end==='toy')return drawing(pony,'<path stroke="#985323" fill="#b57532aa" d="M-9-8l12 1-1 9q-5 2-10-1Z"/><path stroke="#a73b24" d="M25-10Q5 6 12-16"/>');
 if(w.end==='pair')return drawing(bank,'<path stroke="#32567a" fill="#326992a3" d="M-8-10L0-9 -1-6 -6-7Q-13 1-23-4Q-13-3-8-10Z"/>');
 if((w.branch==='hunt'&&w.seen?.ford||w.end==='hunt'&&w.catchAt)&&(!w.end||w.end==='hunt')){
   const fish='M-10 0Q-5-7 6-1L11-4 10 4 6 1Q-5 6-10 0ZM-4-3Q0 0-5 3M-7 0l.6-.4.4.4-.5.4Z M0-2l-1 4M2-2l-1 4';
   return drawing('M-28 7L28 5M-26 8l2-19M27 8l-1-18M-26-10L26-9M-21-9l5 8 4-8M-5-9l5 8 4-8M11-9l4 8 5-8',w.dials.map((v,i)=>'<path fill="#ad441e99" stroke="#573d26" transform="translate('+((i-1)*16)+' 1) rotate('+(90*v+90)+') scale(.67)" d="'+fish+'"/>').join(''));
 }
 if(w.end==='hunt')return drawing(glove,'<path stroke="#832719" fill="#b93627aa" d="M2-11Q-2 5 5 8Q16 10 14-2Q23 3 20-5L15-13Z"/>');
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


const dialMarks=Array.from({length:12},(_,i)=>`<path d="M0-15v${i%3?2:4}" transform="rotate(${i*30})"/>`).join('');
function watch(w){
 const time=Math.floor(w.minute),next=nextBell(w);
 let line=next===night?'The evening bell rings '+clock(night):'Next bell '+clock(next)+' · evening '+clock(night);
 if(time>=night)line='The church has rung for evening.';
 if(w.end)line='Pieter has put away his sketch pad.';
 return `<div style="display:flex;gap:12px;align-items:center">
  <svg aria-hidden="true" viewBox="-20 -20 40 40" style="width:44px;height:44px;stroke:${coal};fill:none;stroke-width:1.04;flex:none">
   <circle r="18"/><ellipse rx="17.4" ry="17" cx=".1" cy=".2"/>${dialMarks}
   <path d="M0 2V-9" stroke-width="2.1" transform="rotate(${time/2})"/>
   <path d="M0 3V-13" stroke="${red}" stroke-width="1.5" transform="rotate(${time*6})"/>
   <circle r="1.8" fill="${red}"/>
  </svg>
  <div><div class="small">Day ${Math.max(1,w.day|0)} · ${clock(time)}</div>
   <em>${line}</em>
  </div></div>`
}

// Show only times learnt at the sled or at the game. A selected load can
// change until departure, and the same pennant can outlast the first game.
function ledger(w){
 const rows=[];
 const entry=(m,line)=>rows.push([m,line]);
 const sled=w.seen?.horse||w.loads.some(Boolean);
 const game=w.seen?.stock||w.field;
 const side=key=>flags[key]?`<svg aria-hidden="true" viewBox="0 0 16 15" style="display:inline-block;width:16px;height:15px;vertical-align:-2px;stroke:${coal};stroke-width:.8"><path d="M2 14L3 1"/><path fill="${flags[key][1]}" d="M3 1Q7 0 15 6L2.5 9Z"/></svg> ${flags[key][0]} pennant`:'no throw';
 for(const [i,m] of runs.entries()){
   if(sled){
     const load=w.loads[i]==='wood'?'split wood':w.loads[i]==='lime'?'whole lime branch':'';
     entry(m,w.minute>=m?(load?(w.loads[i]==='wood'?'To the oven · ':'To Willem · ')+load:'The sledge drove past'):(load?'Next load · '+load:'The sledge · nothing chosen'));
     if(w.loads[i]==='wood')entry(m+45,w.minute>=m+45?'The wood is at the oven':'At the oven');
   }
   if(game){
     const done=w.minute>=m+120;
     entry(m+120,(done?'The game · ':'Right now · ')+side(done?w.played[i]:w.field));
   }
 }
 const net=w.seen?.ford||w.heard.includes('fisher');
 if(net){
   for(const t of [570,915])entry(t,'Pieterkin · '+(w.minute<t?'the footbridge':w.catchAt===t?'a catch':'no catch'));
   rows.sort((a,b)=>a[0]-b[0]);
 }
 if(!rows.length)return '';
 return `<div class="jb-note"><div class="small" style="margin-bottom:5px">${net?'By the stream and the ice':sled&&game?'The sledge and the ice':sled?'The wood sledge':'The lower pond'}</div>
  ${rows.map(([t,label])=>`<p style="display:flex;gap:10px;align-items:baseline;line-height:1.4"><b style="color:${t>w.minute?red:ice};font-variant-numeric:tabular-nums">${clock(t)}</b><span>${label}</span></p>`).join('')}</div>`
}

function voices(w){
 const ids=w.heard;
 if(!ids.length)return '';
 return `<div class="jb-note"><div class="small">Voices in the village</div>
  ${ids.map((id,i)=>`<details${i===0?' open':''}>
   <summary style="cursor:pointer;color:${red};padding:6px 0">${names[id]} · ${trades[id]}</summary>
   <p style="font-style:italic;line-height:1.35;padding:0 0 5px 13px">”${clues[id]}”</p>
  </details>`).join('')}</div>`
}

const recollections={
 child:'I knew the feather in the hat first. Pieter bent so close that his beard almost touched the wood.',
 supper:'The bread lay between the bowls. Her husband’s name was Jan.',
 hunt:'Pieter wiped his boots. Behind the door somebody pulled out a chair.',
 pair:'The bell rang. They stood there until their shadows had grown together.',
 toy:'Lise put the horse in her pocket. That left her a hand free for her father.'
};
function memories(w){
 if(!w.memories.length)return '';
 return `<div class="jb-note"><div class="small">What Pieter and I remember</div>
  ${w.memories.map(id=>`<details${id===w.end?' open':''}><summary style="cursor:pointer;color:${red};padding:6px 0">${chapters[id]}</summary>
   <p style="font-style:italic;line-height:1.35">${recollections[id]}</p></details>`).join('')}</div>`
}

function observations(w){
 const seen=w.seen||{},notes=[];
 if(w.skating)notes.push('I follow the marks of the red coat. '+(Number(w.track)||0)+' of 8 are in my sketch.');
 else if(w.track===8)notes.push('Twice I crossed my own track. I know the red coat now.');
 if(w.coal)notes.push('The charcoal lines lead to the man on the hill.');
 else if(w.charcoal)notes.push('A little piece of charcoal. It crumbles in your hand.');
 else if(seen.child)notes.push(w.figureEight?'The boy rubs a black fingernail on the wood.':'The boy draws two loops in the air and points at the ice.');
 if(w.mill){
   const arrival=breadTime(w);
   if(w.minute>=arrival-120)notes.push(clock(arrival-120)+' · Katelijne received the flour by the fire.');
   else if(w.minute>=arrival-150)notes.push(clock(arrival-150)+' · Maarten set off with the flour.');
   else notes.push('The wheel has been turning since '+clock(w.groundAt)+'. The miller leaves with his sack half an hour after the sledge.');
 }
 else if(w.cracks===7)notes.push('The wheel is free. The hatch by the stone bridge still holds the water back.');
 else if(seen.wheel||seen.sluice)notes.push(w.tries?'The ice fell back. Which lump weighs most on the wheel?':'Ice grips the mill wheel. You can still hear the water under the bridge.');
 if(seen.mill&&!w.mill)notes.push('Three lines in the rail. Then two. Last, a single line.');
 if(w.flag||seen.hunters)notes.push(w.flag?'The red mitten can be seen all the way from the oven.':'The post by the hunters’ path stands bare.');
 if(w.bread&&!w.end)notes.push('The bread lies between the bowls. Who will sit on the empty stool?');
 else if(w.loaf==='supper'&&!w.bread)notes.push(w.minute>=breadTime(w)?'There is a loaf on the table in the west.':'The baker walks west with her basket.');
 else if(w.loaf==='hunt')notes.push(w.hunt?'Joos carries a warm loaf home in his game bag.':'The baker has turned off towards the hunters’ path.');
 else if(seen.supper&&!w.bread)notes.push('Two bowls, two spoons. Only one pair of hands.');
 if(w.toy)notes.push('Lise was given a little wooden horse by her father at the yellow pennant.');
 else if(w.minute>=toyTime(w)-60)notes.push(clock(toyTime(w)-60)+' · Willem took a little horse down to the ice.');
 if(w.pair)notes.push('Anneke and the fisherman met at the blue pennant.');
 if(w.repairedAt!=null)notes.push(clock(w.repairedAt)+' · Three floats rose out of the ice by the footbridge.');
 else if(seen.ford||w.heard.includes('fisher'))notes.push('Brass loops on three winches. Pieterkin is there at 09.30 and 15.15.');
 if(w.catchAt)notes.push(clock(w.catchAt)+' · '+(w.catchAt===570?'Pieterkin took the way towards the grove.':'Two fish in his hand. Pieterkin hurried to the inn.'));
 if(w.catchAt&&w.hunt)notes.push((w.catchAt===570?'10.40':'16.35')+' · Two perch changed hands. Now Joos can go home.');
 if(w.catchAt===915&&w.played[1]==='blue'&&w.minute>=990)notes.push('16.30 · Anneke stood alone at the blue pennant. Would he have made it with an earlier catch?');
 if(!notes.length)notes.push(w.day>1?'The snow lay untouched over my tracks. I remembered where they led.':'A spot of red moves across the nearest ice. For a moment I lose it among all the others.');
 return notes.reverse().map(n=>'<p class="jb-note">'+n+'</p>').join('')
}

export function winterNotes(state){
 const old=state.winter||{},w={...old,...dayState(old)};
 // The newest observation is unfolded first. Restrict the names to the
 // village register even when loading an older, incomplete book.
 w.heard.sort((a,b)=>old.heard.indexOf(b)-old.heard.indexOf(a));
 let lead=w.met?'Pieter can see both ponds from here. Can he see who is on the way home?':'From this far away a person is only a brushstroke.';
 if(w.end==='child')lead='While Pieter painted the village, somebody down there was drawing him.';
 if(w.end==='supper')lead='Today I got to see Pieter from another side of the table.';
 if(w.end==='toy')lead='Willem thought the ears had come out too long. Lise knew why they were needed.';
 if(w.end==='pair')lead='She wanted to give the scarf back. It was meant for her.';
 if(w.end==='hunt')lead='Joos waited for Pieter before he touched the door.';
 const offers=w.met&&!w.end?Object.keys(chapters).filter(key=>ready(w,key)):[];
 return `<div class="spread"><div class="paper" style="gap:12px">
   <div class="small">Pieter Bruegel · The winter village</div>
   <h2>The Hunters in the Snow</h2>${vignette(w)}
   <p class="jb-hand">${lead}</p>
   <div class="jb-rule"></div>
   ${offers.length?`<div><div class="small">Att visa Pieter</div><p>${offers.map(id=>chapters[id]).join(' · ')}</p></div>`:''}
   <p id="jb-hint">${winterHint({...state,winter:w})}</p>
   <div class="row"><button class="thin" data-tab="1">Show the map</button><button class="thin" data-tab="2">Draw</button></div>
  </div><div class="paper" style="gap:12px">
   ${watch(w)}
   <p class="jb-caption">Close the book and tap the clock (T) to follow a villager${w.end||w.minute>=night?' or start again from the morning':' or wait for the next bell'}.</p>
   ${w.end?memories(w):''}${ledger(w)}${voices(w)}${!w.end?memories(w):''}
   <div class="small">Tracks in the snow</div>${observations(w)}
   ${!w.end&&w.seen?.supper&&!w.bread?drawing(table):''}
  </div></div>`
}
