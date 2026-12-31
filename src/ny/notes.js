import {quests,order,names,tales,taleOrder,letter} from './script.js';
import {windows,windowIds,pictureOf} from './card.js';
import {taleStep} from './beats.js';
import {records} from './city.js';
import {ROWS,COLS} from './tunes.js';
import {PAINT,compose} from './tape.js';
// The sketchbook of the last night of 1943. A plate to the left and words to
// the right, like the book from the valley. The plates are what the player
// has made: the tape, the answers, the dance, and the picture on the cart.
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>';
export const told=[
  ['vanguard','1943','Eight to the bar','No melody, said Piet. A melody is a curve. We laid tape across a canvas until it walked by itself, and Ada played every crossing.','When we came up, everything yellow was yellow.','tape','Our tape, Village Vanguard'],
  ['smalls','1994','Two bars each','The door was open, and it was fifty years later. June played two bars and left two for me. In the end she asked where I had learned it.','The bricks turned out to be red.','trade','What I answered, Smalls'],
  ['bluenote','1981','Right angles only','Mr. Hale played, and we danced. Only straight lines, and corners. Every step was a note.','Now there is blue behind the windows, and one strip is left.','dance','Where we danced, Blue Note'],
  ['square','Midnight','The last strip','They had all come. We laid the last strip where the roads meet, and then the whole city joined in.','It isn’t glued. He asked me to leave it like that.','picture','Victory']
];
export const truths=[
  ['Enormous, enormous','1940','Piet Mondrian came to New York by ship in October 1940. On his first night a friend put on boogie-woogie records, and all he could say was: Enormous. Enormous!'],
  ['Tape','1941–1944','He laid his lines in coloured tape, so that he could move them. On Victory Boogie Woogie some of it is still loose. He was changing it in January 1944, and died on the first of February.'],
  ['Three cellars','1935, 1981, 1994','The Village Vanguard has played in its cellar since 1935. The Blue Note opened in 1981 and Smalls in 1994. In the game they stand where they stand in the city.'],
  ['The records','1921–1925','What you hear behind the windows are the real recordings, a hundred years old. The people you meet, and everything they say, are made up.']
];
export function cityNotes(city){
  const c=city.state,st=c.stage,got=order.filter(id=>c.q[id]===3),ask=city.errands(),heard=Object.keys(records).filter(k=>c.seen['rec-'+k]),t=city.target?.();
  const leaf=(name,left,right,cls='')=>`<div class="spread leaf ${cls}" data-leaf="${name}" hidden><div class="paper">${left}</div><div class="paper">${right}</div></div>`;
  const plate=(kind,text)=>`<figure class="plate"><canvas width="520" height="520" data-plate="${kind}" role="img" aria-label="${esc(text)}"></canvas><figcaption>${esc(text)}</figcaption></figure>`;
  const list=(a,f)=>`<ul class="ny-got">${a.map(f).join('')}</ul>`,done=told.slice(0,Math.max(0,st-1)),leaves=done.map(([id,year,title,what,why,kind,caption])=>leaf(id,plate(kind,caption),`<div class="number">${year}</div><h2>${title}</h2><p class="lead">${what}</p><p class="why">${why}</p>`));
  if(st<5)leaves.push(leaf('next',plate('picture','The picture on the cart, as it looks now'),`<div class="number">Next</div><h2>The last night of 1943</h2><p class="lead">${st===0?'New York, New Year’s Eve. Everything is grey, like an old photograph.':st===1?'A square that stands on its corner. Piet Mondrian says it needs a better rhythm, and that we shall find it under the pavement.':esc(city.hint())}</p>${t?`<button class="gold" data-walk="${t.id}">Walk there</button>`:''}`));
  leaves.push(leaf('people',`<h2>Out tonight</h2><p>${got.length?`${got.length} of 12 will play at midnight.`:'Twelve people could use a hand tonight. Whoever you help will play at midnight.'}</p>${got.length?list(got,id=>`<li><span><b>${esc(names[id])}</b>${esc(quests[id].gives)}</span></li>`):''}`,ask.length?`<div class="small">Promised</div>${list(ask,e=>`<li><span><b>${esc(e.name)}</b>${esc(c.q[e.id]===2?'It is done. Go back and tell the news.':e.text)}</span></li>`)}`:`<p>${got.length>11?'All of them. The street has never sounded like this.':'They are the rings on the map. Walk up to somebody, and listen.'}</p>`,'long'));
  const seen=windowIds.filter(id=>c.n['w_'+id]);if(c.n.card)leaves.push(leaf('windows',`<h2>Through the card</h2><p>${seen.length?`${seen.length} of ${windowIds.length} places where the street behaves.`:'A card with a hole in it. There are crosses of tape on the ground, where one should stand.'}</p><div class="ny-windows">${windowIds.map(id=>c.n['w_'+id]?`<figure class="plate"><canvas width="260" height="260" data-plate="window:${id}" role="img" aria-label="${esc(windows[id].title)}"></canvas><figcaption>${esc(windows[id].title)}</figcaption></figure>`:'').join('')}</div>`,c.n.found?`<h2>The strip</h2><p class="lead">The wind took the last one, and he sat down. I ran after it, and it was hanging in the one tree he would not look at.</p><p class="why">He had left the old outside, he said. Now it may come in.</p>`:seen.includes('tree')?'<p class="lead">First it was red, then grey, then only what holds a tree up. He crosses the street rather than meet one.</p>':'<p class="lead">Hold it up, and look until the street stops being a street.</p>','long'));
  const tell=taleOrder.filter(id=>taleStep(c,id)>0);if(tell.length)leaves.push(leaf('tales',`<h2>One to the next</h2>${list(tell,id=>{const t=tales[id],k=taleStep(c,id);return `<li><span><b>${esc(t.title)}</b>${esc(k>=t.steps.length?t.end:t.steps[k-1].goal)}</span></li>`})}`,c.n.letter?.length>2?`<div class="ny-letter"><p>Dear Mother,</p>${c.n.letter.map((i,k)=>`<p>${esc(letter[k][i])}</p>`).join('')}<p>Your Willem</p></div>`:'<p>Whoever has been helped turns out to have something to do with somebody else.</p>','long'));
  leaves.push(leaf('records',`<h2>Heard through windows</h2><p>${heard.length?`${heard.length} of ${Object.keys(records).length} records.`:'Somebody has a gramophone on. I should walk closer.'}</p>`,heard.length?list(heard,k=>`<li><i class="ny-disc"></i><span><b>${esc(records[k][1])}</b>${esc(records[k][0])}, ${records[k][2]}</span></li>`):'<p>A window with light in it, and a crackle in the air. Stand under it for a moment.</p>','long'));
  leaves.push(leaf('true',`<h2>What is true</h2><p>Everybody in the story has been invented, except for one. These things have not.</p>`,truths.map(([h,y,p])=>`<div class="jb-note"><h3>${h}</h3><p class="jb-caption">${y}</p><p>${p}</p></div>`).join(''),'long'));
  return `<div class="story ny-book">${leaves.join('')}<nav class="leaves"><button class="turn" id="jb-prev" aria-label="Previous page">${arrow}</button>${done.length?`<button data-to="${done.at(-1)[0]}">The story</button>`:''}${st<5?'<button data-to="next">Next</button>':''}<button data-to="people">People</button>${c.n.card?'<button data-to="windows">The card</button>':''}${tell.length?'<button data-to="tales">Stories</button>':''}<button data-to="records">Records</button><button data-to="true">What is true</button><button class="turn" id="jb-next" aria-label="Next page">${arrow}</button></nav></div>`;
}
let openAt=null;
export function bindNotes(host,city,{target}={}){
  const leaves=[...host.querySelectorAll('.leaf')],prev=host.querySelector('#jb-prev'),next=host.querySelector('#jb-next'),nav=[...host.querySelectorAll('[data-to]')],chapters=told.map(t=>t[0]);
  const first=openAt&&leaves.findIndex(l=>l.dataset.leaf===openAt);let at=first>=0&&openAt?first:Math.max(0,leaves.findIndex(l=>l.dataset.leaf===(city.state.stage>4?'square':'next')));
  function turn(i){
    at=Math.max(0,Math.min(leaves.length-1,i));openAt=leaves[at].dataset.leaf;if(openAt==='next')openAt=null;leaves.forEach((l,j)=>l.hidden=j!==at);prev.disabled=!at;next.disabled=at===leaves.length-1;host.scrollTop=0;
    for(const p of leaves[at].querySelectorAll('[data-plate]'))if(!p.dataset.drawn){p.dataset.drawn=1;drawPlate(p,p.dataset.plate,city.state)}
    const here=leaves[at].dataset.leaf;for(const b of nav)b.setAttribute('aria-current',String(chapters.includes(here)?chapters.includes(b.dataset.to):b.dataset.to===here));
  }
  prev.onclick=()=>turn(at-1);next.onclick=()=>turn(at+1);for(const b of nav)b.onclick=()=>turn(leaves.findIndex(l=>l.dataset.leaf===b.dataset.to));for(const b of host.querySelectorAll('[data-walk]'))b.onclick=()=>target?.(b.dataset.walk);
  let from=null;const book=host.querySelector('.story');book.onpointerdown=e=>{from=[e.clientX,e.clientY]};book.onpointerup=e=>{if(!from)return;const dx=e.clientX-from[0],dy=e.clientY-from[1];from=null;if(Math.abs(dx)>56&&Math.abs(dx)>1.8*Math.abs(dy))turn(at+(dx<0?1:-1))};
  turn(at);
}
// ——— The plates ———
const css=h=>'#'+h.toString(16).padStart(6,'0');
export function drawPlate(canvas,kind,c){
  const g=canvas.getContext('2d'),S=canvas.width;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,S,S);let s=1943;const r=()=>(s=s*16807%2147483647)/2147483647;
  const ground=(x,y,w,h)=>{g.save();g.shadowColor='#3a24108a';g.shadowBlur=14;g.shadowOffsetY=5;g.fillStyle='#ece7da';g.fillRect(x,y,w,h);g.restore();for(let i=0;i<260;i++){g.fillStyle=`rgba(${r()<.5?'255,252,244':'188,180,162'},${.05+.08*r()})`;const l=14+r()*60,a=r()<.5,X=x+r()*w,Y=y+r()*h;g.fillRect(X,Y,Math.min(a?l:2,x+w-X),Math.min(a?2:l,y+h-Y))}};
  // Tape: a flat colour, a paper edge, and a little shadow on one side.
  const tape=(x,y,w,h,col)=>{g.fillStyle='rgba(50,38,20,.25)';g.fillRect(x+1,y+1.6,w,h);g.fillStyle=css(col);g.fillRect(x,y,w,h);g.fillStyle='rgba(255,255,255,.13)';for(let i=0;i<w*h/520;i++)g.fillRect(x+r()*(w-2),y+r()*(h-1),Math.min(9,w)*r(),1)};
  if(kind.startsWith('window:')){
    const q=pictureOf(kind.slice(7)),m=8,R=S/2-m,C=S/2,at=p=>[C+p[0]*R,C-p[1]*R],way=()=>{g.beginPath();g.moveTo(C,m);g.lineTo(S-m,C);g.lineTo(C,S-m);g.lineTo(m,C);g.closePath()};g.save();g.shadowColor='#3a24108a';g.shadowBlur=9;g.shadowOffsetY=3;g.fillStyle=q.ground;way();g.fill();g.restore();g.save();way();g.clip();g.lineCap='butt';
    for(const [a,b,col,k] of q.lines){const A=at(a),B=at(b);g.strokeStyle='#0003';g.lineWidth=R*.088*k;g.beginPath();g.moveTo(A[0]+1,A[1]+1.4);g.lineTo(B[0]+1,B[1]+1.4);g.stroke();g.strokeStyle=col;g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke()}for(const [a,b] of q.small){g.strokeStyle='#1b1a18';g.lineWidth=R*.018;g.beginPath();g.moveTo(...at(a));g.lineTo(...at(b));g.stroke()}for(const [x,y,s,col] of q.planes){const p=at([x,y]);g.fillStyle=col;g.fillRect(p[0]-s*R/2,p[1]-s*R/2,s*R,s*R)}g.restore();return;
  }
  if(kind==='picture'){
    const o=document.createElement('canvas');o.width=o.height=S;compose(o.getContext('2d'),S,{tape:c.tape,trade:c.trade,dance:c.dance,stage:Math.min(3,Math.max(0,c.stage-1)),last:c.stage>4});
    const m=16,q=S-2*m,way=()=>{g.beginPath();g.moveTo(S/2,m);g.lineTo(S-m,S/2);g.lineTo(S/2,S-m);g.lineTo(m,S/2);g.closePath()};g.save();g.shadowColor='#3a24108a';g.shadowBlur=16;g.shadowOffsetY=6;g.fillStyle='#d9d2c2';way();g.fill();g.restore();g.save();way();g.clip();g.drawImage(o,m,m,q,q);g.restore();g.strokeStyle='#fffaf0b0';g.lineWidth=2;way();g.stroke();return;
  }
  if(kind==='tape'){
    const W=S-20,H=W*1.12/2.3,x=10,y=(S-H)/2,t=c.tape||{h:[],v:[],hue:{}},w=W*.0235,cx=i=>x+W*28/1024+(i+.5)*W*(1024-56)/1024/COLS,cy=i=>y+H-H*22/512-(i+.5)*H*(512-44)/512/ROWS;ground(x,y,W,H);
    for(const i of t.h)tape(x,cy(i)-w/2,W,w,PAINT.yellow);for(const i of t.v)tape(cx(i)-w/2,y,w,H,PAINT.yellow);for(const i of t.h)for(const j of t.v)tape(cx(j)-w*.72,cy(i)-w*.72,w*1.44,w*1.44,PAINT[t.hue?.[i+','+j]||'red']);return;
  }
  if(kind==='trade'){
    const rounds=(c.trade||[]).filter(l=>l?.length).slice(-3),W=S-20,H=W*.86,x=10,y=(S-H)/2;ground(x,y,W,H);const n=Math.max(1,rounds.length),h=H/n,hue=[PAINT.yellow,PAINT.red,PAINT.blue];
    for(let k=0;k<n;k++){const y0=y+k*h;for(let i=1;i<4;i++){g.fillStyle='rgba(60,52,40,.16)';g.fillRect(x+12,y0+h*i/4,W-24,1.4)}if(k)tape(x,y0-4,W,8,PAINT.yellow);tape(x+W/2-3,y0,6,h,PAINT.grey);for(const e of rounds[k]||[]){const u=(W-40)/16,v=Math.min(u,h/8);tape(x+20+e.e*u,y0+h*.86-h*.72*Math.max(0,Math.min(12,e.k))/12-v/2,Math.max(1,e.l||1)*u-5,v,hue[[0,3,5,6,7,10].indexOf(e.k)%3]??PAINT.red)}}return;
  }
  if(kind==='dance'){
    const N=9,W=S-44,x=22,y=22,u=W/N,p=(c.dance||[]).filter(q=>q.i!==undefined).slice(-120),X=i=>x+(i+.5)*u,Y=j=>y+(j+.5)*u;ground(x,y,W,W);g.fillStyle='rgba(60,52,40,.13)';for(let i=1;i<N;i++){g.fillRect(x+i*u,y,1.3,W);g.fillRect(x,y+i*u,W,1.3)}
    const w=u*.26;for(let k=1;k<p.length;k++){const a=p[k-1],b=p[k];if(Math.abs(a.i-b.i)+Math.abs(a.j-b.j)!==1)continue;tape(Math.min(X(a.i),X(b.i))-w/2,Math.min(Y(a.j),Y(b.j))-w/2,Math.abs(X(a.i)-X(b.i))+w,Math.abs(Y(a.j)-Y(b.j))+w,PAINT.yellow)}
    p.forEach((q,k)=>{if(q.corner||k===p.length-1)tape(X(q.i)-w*.8,Y(q.j)-w*.8,w*1.6,w*1.6,k===p.length-1?PAINT.blue:k%3?PAINT.red:PAINT.blue)});
  }
}
