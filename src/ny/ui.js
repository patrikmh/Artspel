import {blocks,edges,nodes} from './plan.js';
import {order,spirit,signs} from './script.js';
import {PARK,SQUARE} from './lots.js';
// What lies on top of the picture in the city: a line of speech, a card about
// a record, six pads, a dial, a question to Mondrian, and the map.
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const hue=['#efb71c','#c8281a','#2450a8','#efb71c','#c8281a','#2450a8'];
export function makeOverlay({touch=false,pad,leave,answer}){
  let root=document.getElementById('ny');if(!root){root=document.createElement('div');root.id='ny';document.body.append(root)}
  root.innerHTML=`<div id="nySay" role="status"><b></b><span></span></div><div id="nyCard" role="status"><i></i><p><small></small><strong></strong><em></em></p></div><div id="nyHint" role="status"></div>
   <div id="nyPads" hidden>${[1,2,3,4,5,6].map((n,i)=>`<button type="button" aria-label="Note ${n}" style="--c:${hue[i]}"><kbd>${n}</kbd></button>`).join('')}</div>
   <button id="nyLeave" type="button" class="thin" hidden>Leave it like this</button>
   <div id="nyDial" hidden><label for="nyTune">AM</label><input id="nyTune" type="range" min="0" max="1000" step="1" aria-label="Radio dial"><span></span></div>
   <form id="nyAsk" hidden><div class="small">Ask Piet Mondrian</div><p id="nyReply" aria-live="polite"></p><div class="nyRow"><input id="nyText" maxlength="180" autocomplete="off" enterkeyhint="send" placeholder="Write your question"><button type="submit" class="gold">Ask</button></div><div class="nyFoot"><small>His answers here are written by Claude while you play. The spoken lines are not.</small><button type="button" class="thin" id="nyDone">Walk on</button></div></form>`;
  const $=id=>root.querySelector('#'+id),pads=[...root.querySelectorAll('#nyPads button')];let sayT=0,cardT=0,dialled=null,sampler,talk=[],busy=null;
  pads.forEach((b,i)=>{b.onpointerdown=e=>{e.preventDefault();pad(i)}});$('nyLeave').onclick=()=>leave();const tune=$('nyTune');tune.oninput=()=>dialled?.(tune.value/1000);
  (async()=>{try{sampler=await globalThis.claude?.use?.('sample')}catch{sampler=null}})();
  const ask=$('nyAsk'),reply=$('nyReply'),text=$('nyText');
  ask.onsubmit=async e=>{
    e.preventDefault();const q=text.value.trim();if(!q||busy||!sampler)return;text.value='';talk.push({role:'user',content:q});talk=talk.slice(-9);if(talk[0].role!=='user')talk.shift();const stop=new AbortController();busy=stop;reply.textContent='…';ask.classList.add('thinking');answer('…',true);
    const [first,...rest]=talk;try{const r=await sampler([{role:'user',content:spirit+'\n\nThe player says: '+first.content},...rest],{cache:false,modelTier:'default',signal:stop.signal,onText:({text:t})=>{if(busy===stop&&!/^Thinking/.test(t))reply.textContent=t}});const said=(r.text||'').trim().slice(0,420);reply.textContent=said||'He looks at the picture instead of answering.';if(said)talk.push({role:'assistant',content:said});else talk.pop();answer(said)}
    catch(err){talk.pop();if(stop.signal.aborted)return;reply.textContent=err?.code==='not_granted'?'You have not allowed questions here. The spoken conversation is still his.':err?.code==='rate_limited'?'He is out of breath. Ask again in a minute.':'The wind took the question. Try once more.';if(err?.code==='not_granted')sampler=null;answer('')}finally{if(busy===stop)busy=null;ask.classList.remove('thinking')}
  };
  const api={root,get canAsk(){return !!sampler},get asking(){return !ask.hidden},
    say(name,t,s=0){const b=$('nySay');if(!name){b.classList.remove('on');return}b.children[0].textContent=name;b.children[1].textContent=t;b.classList.add('on');clearTimeout(sayT);if(s)sayT=setTimeout(()=>b.classList.remove('on'),s*1000)},
    card(by,title,year){const c=$('nyCard');c.querySelector('small').textContent=by;c.querySelector('strong').textContent=title;c.querySelector('em').textContent=year;c.classList.add('on');clearTimeout(cardT);cardT=setTimeout(()=>c.classList.remove('on'),7000)},
    club(id){root.dataset.club=id||'';$('nyPads').hidden=true;$('nyHint').textContent='';$('nyHint').classList.remove('on');if(id!=='vanguard')$('nyLeave').hidden=true},
    game(u){const h=u.count?String(u.count):u.hint||'',n=$('nyHint');if(n.textContent!==h&&h)n.textContent=h;n.classList.toggle('on',!!h);n.classList.toggle('big',!!u.count);n.classList.toggle('mine',u.turn==='you');$('nyPads').hidden=!u.pads;if(u.pads){u.pads.forEach((v,i)=>pads[i].style.setProperty('--k',v.toFixed(2)));$('nyPads').classList.toggle('open',u.turn==='you')}if(u.kind==='vanguard')$('nyLeave').hidden=!u.leave},
    leave(on){const b=$('nyLeave');b.hidden=!on;b.textContent=on?'Go up again':'Leave it like this'},
    dial(v,cb){const d=$('nyDial');if(v===null){d.hidden=true;dialled=null;return}d.hidden=false;if(cb)dialled=cb;tune.value=Math.round(v*1000);d.querySelector('span').textContent=(540+Math.round(v*106)*10)+' kc'},
    ask(first,close){ask.hidden=false;reply.textContent=first;text.value='';$('nyDone').onclick=()=>{busy?.abort();busy=null;ask.hidden=true;close()};if(!touch)setTimeout(()=>text.focus(),60)},
    hide(){for(const k of ['nyPads','nyLeave','nyDial','nyAsk'])$(k).hidden=true;busy?.abort();$('nyHint').classList.remove('on');$('nySay').classList.remove('on');$('nyCard').classList.remove('on')},
    remove(){clearTimeout(sayT);clearTimeout(cardT);busy?.abort();root.remove()}};return api;
}
// ——— The sketchbook ———
// The district is twice as long as it is wide. A phone held upright gets it
// with north at the top. On a wide screen it lies down, north to the left.
export function cityMap(city,clubs,flat=typeof innerWidth!=='undefined'&&innerWidth>innerHeight*1.12){
  const Q=flat?(x,z)=>[z,-x]:(x,z)=>[x,z],P=p=>{const q=Q(p[0],p[1]);return q[0].toFixed(1)+' '+q[1].toFixed(1)};
  const c=city.state,h=city.hero,box=flat?[-334,-154,740,350]:[-208,-332,362,738],t=city.target(),way=city.ready?city.route():[],col={vanguard:'#e3ae17',smalls:'#b8281c',bluenote:'#24509c'},title={vanguard:'Village Vanguard',smalls:'Smalls',bluenote:'Blue Note'};
  const land=blocks.filter(b=>!b.outer).map(b=>`<path d="M${b.kerb.map(P).join('L')}Z" fill="${b.id===PARK?'#c9cfae':b.id===SQUARE?'#eadfbd':'#fffdf5'}" stroke="#8a7a5c" stroke-width=".9"/>`).join(''),done=c.stage>4;
  const pin=(x,z,fill,n,active)=>{const q=Q(x,z);return `<g transform="translate(${q[0].toFixed(1)} ${q[1].toFixed(1)})"><rect x="-12" y="-12" width="24" height="24" fill="${fill}" stroke="#2a221a" stroke-width="${active?2.8:1}"/><text text-anchor="middle" y="6.4" fill="${fill==='#e3ae17'?'#1b1a16':'#fffdf5'}" stroke="none" style="font:700 18px Georgia,serif">${n}</text></g>`};
  const pins=clubs.map((id,i)=>pin(city.doors[id].x,city.doors[id].z,col[id],i+1,t?.id===id)).join('')+pin(city.square.x,city.square.z,'#2a221a','★',t?.id==='square');
  const calling=city.offers?.()||[];const folk=order.map(id=>{const p=Q(...city.at[id]),q=c.q[id]||0;return q===3&&!calling.includes(id)?`<circle cx="${p[0]}" cy="${p[1]}" r="4.6" fill="#2a221a"/>`:`<circle cx="${p[0]}" cy="${p[1]}" r="6.8" fill="${q===3?'#fffdf5':q?'#e8b21c':'#fffdf5'}" stroke="#2a221a" stroke-width="1.6"/>`}).join('');
  const label=(x,z,s,a='start')=>{const q=Q(x,z);return `<text x="${q[0]}" y="${q[1]}" text-anchor="${a}" fill="#3d3426" stroke="none" style="font:italic 16px Georgia,serif">${s}</text>`};
  const names=flat?label(23,-278,'Seventh Avenue')+label(-190,-64,'West 10th','middle')+label(-6,146,'West 4th','middle')+label(100,252,'Sixth Avenue'):label(4,-262,'Seventh Avenue')+label(-199,-64,'West 10th')+label(-2,118,'West 4th')+label(52,236,'Sixth Avenue');
  const n=flat?[-312,178]:[-186,374],north=`<g transform="translate(${n[0]} ${n[1]}) rotate(${flat?-90:0})"><path d="M0-15L6 5 0 1-6 5Z" fill="#3d3426" stroke="none"/></g><text x="${n[0]+(flat?14:0)}" y="${n[1]+(flat?6:22)}" text-anchor="${flat?'start':'middle'}" fill="#3d3426" stroke="none" style="font:700 14px Georgia,serif">N</text>`;
  const rows=clubs.map((id,i)=>`<button data-id="${id}" class="jb-row ${t?.id===id?'current':''}"><i>${i+1}</i>${title[id]}<small>${c.stage>i+1?'✓':t?.id===id?'Next':''}</small></button>`).join('')+`<button data-id="square" class="jb-row ${t?.id==='square'?'current':''}"><i>★</i>Sheridan Square<small>${done?'✓':t?.id==='square'?'Midnight':''}</small></button>`;
  const errands=city.errands().map(e=>`<button data-id="${e.id}" class="jb-row"><i>•</i>${esc(e.text)}</button>`).join('');
  const me=Q(h.x,h.z);
  return `<div class="jb-map jb-city ny-map"><svg aria-label="Map of Greenwich Village" viewBox="${box.join(' ')}">${land}${way.length?`<path d="M${way.map(P).join('L')}" fill="none" stroke="#b8281c" stroke-width="3.6" stroke-dasharray="2 7" stroke-linecap="round"/>`:''}${names}${north}${folk}${pins}<g transform="translate(${me[0].toFixed(1)} ${me[1].toFixed(1)}) rotate(${(h.face*180/Math.PI-(flat?90:0)).toFixed(0)})"><path d="M0-12L8 9 0 4-8 9Z" fill="#fffdf5" stroke="#8b2018" stroke-width="2.4"/></g></svg><div class="jb-index">${rows}${errands?`<div class="ny-list"><b>Promised tonight</b>${errands}</div>`:''}<p class="jb-caption">Choose a place to walk there. Steer yourself to stop.${errands?'':' The rings are people who are out tonight. Some of them could use a hand.'}</p></div></div>`;
}
export {signs};
