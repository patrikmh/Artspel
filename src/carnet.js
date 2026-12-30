import {drawHeron,plumePage} from './plumePage.js';
import {beds,pollen,stops,lightNames,impressions,gardenGoal,gardenHint,studyNames,studies as subjects} from './giverny.js';

// The open page is a single composition. The bridge, flowers and the little
// figure are first drawn in graphite, then washed in when their study is done.
export {subjects};
const numerals=['I','II','III','IV'];
const hourInks=[
 ['#7cbbca','#fff6c1','#6b9689','#bfc46f','#486492','#dda24b'],
 ['#c19cca','#ffd2b3','#678691','#a3ac94','#675f99','#ed9b7b'],
 ['#569ec6','#fffcce','#307b76','#d1d23c','#315294','#f7be35'],
 ['#be6c94','#ffc276','#4c476f','#c66950','#423473','#fa8b46']
];
const warm=s=>s?.method==='sun';
export function studied(s,id){
 if(id==='heron')return !!s.giverny?.flight?.liberated;
 if(beds[id])return pollen(s.giverny).includes(beds[id].ink);
 return !!(subjects.includes(id)?s.giverny?.studies?.[id]:s.giverny?.[id]);
}

// On a canvas of 300 × 152, layered short strokes let the paper show
// through. Keep every graphite line in place when pigment is added.
export function sketchGarden(canvas,subject,garden={}){
 const g=canvas.getContext('2d'),book=garden.studies||{},all=subject==='garden';
 const done=all?subjects.some(id=>book[id]):!!book[subject];
 const palette=hourInks[(all?book.table:book[subject])?.light??garden.light]||hourInks[0];
 const [blue,cream,leaf,lime,violet,gold]=palette;
 const umber='#523d30',graphite='#554c44',wine='#ad323e';
 let seed=381+subjects.indexOf(subject);
 const r=(low,high)=>{seed=1664525*seed+1013904223>>>0;return low+(high-low)*seed/4294967296};
 const sample=colours=>colours[Math.floor(r(0,colours.length))];
 g.setTransform(canvas.width/300,0,0,canvas.height/152,0,0);
 g.clearRect(0,0,300,152);g.lineCap='round';g.lineJoin='round';
 let wet=done;
 function stain(x,y,w,h,angle,c,opacity){
   g.beginPath();g.ellipse(x,y,w,h,angle,0,Math.PI*2);
   g.fillStyle=wet?c:graphite;g.globalAlpha=wet?opacity:opacity*.19;g.fill();
 }
 function draw(d,c,width,alpha){
   g.lineWidth=width;g.globalAlpha=alpha;g.strokeStyle=c;g.stroke(new Path2D(d));
 }
 function line(d,width=1,c=umber,alpha=.84){
   draw(d,wet?c:graphite,width,alpha);
   g.save();g.translate(.74,-.61);draw(d,wet?c:graphite,width*.57,alpha*.47);g.restore();
 }
 function glaze(d,c,alpha=.5){
   g.fillStyle=wet?c:graphite;g.globalAlpha=wet?alpha:.13*alpha;g.fill(new Path2D(d));
 }
 // Grain follows the brush instead of an overall screen texture.
 function cluster(x,y,w,h,palette,count=75,angle=0,l=10,thick=2.5){
   for(let j=0;j<count;j++){
     const a=r(0,6.284),q=Math.sqrt(r(0,1)),u=x+w*Math.sin(a)*q,v=y+h*Math.cos(a)*q;
     const b=angle+r(-.23,.23),d=r(.28,1.42)*l,k=r(.16,1.63)*thick,c=sample(palette);
     const alpha=r(.20,.68)*(1-.55*q*q);
     g.beginPath();
     g.moveTo(u-.5*d*Math.cos(b),v-.5*d*Math.sin(b));
     g.quadraticCurveTo(u,v-.7,u+.5*d*Math.cos(b),v+.5*d*Math.sin(b));
     g.strokeStyle=wet?c:graphite;g.globalAlpha=wet?alpha:alpha*.52;g.lineWidth=wet?k:.43;g.stroke();
   }
 }
 function autograph(paths,x,y,w,h,c){
   if(!Array.isArray(paths))return;
   const clamp=v=>Math.max(0,Math.min(1,v));
   g.strokeStyle=c;g.lineWidth=1.48;g.globalAlpha=.91;
   for(const path of paths){
     if(!Array.isArray(path))continue;
     g.beginPath();
     for(const pt of path)if(Number.isFinite(pt?.[0])&&Number.isFinite(pt[1]))g.lineTo(x+clamp(pt[0])*w,y+clamp(pt[1])*h);
     g.stroke();
   }
 }
 function water(y){
   stain(150,y,121,15,-.02,blue,.36);
   cluster(150,y,122,17,[blue,cream,violet,leaf],166,0,29,3.8);
   line('M19 '+y+'q17-3 32-1m27-1l26 1m93 9q20-4 44-1m-181 6q28-2 42-1m90-9l44-3m9 0l38-1',.76,violet,.68);
 }
 function lily(x,y,scale){
   g.save();g.translate(x,y);g.scale(scale,scale);
   const pad='M1 0L45 8C16 20-49 14-50 2S11-19 44-8Q51-6 55 0L1 0';
   glaze(pad,leaf,.8);line(pad,1.22,violet);
   cluster(-15,1,29,8,[lime,leaf,cream],34,-.03,9,2);
   for(let j=0;j<12;j++){
     const u=(j*7%12)/11-.5,dx=65*u,dy=-(1-u*u*3)*r(24,38);
     const d='M0 4 Q'+(dx*.45-14)+' '+(dy*.34)+' '+dx+' '+dy+' Q'+(dx*.79+8)+' '+(dy*.41)+' 0 4';
     glaze(d,sample(['#dd527e','#ffefd7','#ffb9bd','#fff2dd']),.94);
     line(d,.83,j%3?wine:violet,.66);
   }
   cluster(0,-5,9,5,[gold,cream,'#f78038'],29,-1.2,6,2.1);
   g.restore();
 }
 function insect(x,y,s){
   g.save();g.translate(x,y);g.rotate(-.27);g.scale(s,s);
   for(const sign of [-1,1]){
     g.save();g.scale(1,sign);
     const wing='M-14 3C-18 17-64 44-74 36Q-82 24-14 3M-13 3Q36 11 31 26C26 37-3 27-13 3';
     glaze(wing,cream,.74);line(wing,1.2,violet);
     line('M-14 4L-66 33M-14 3L24 25M-28 11l-25 7M-32 14l-11 12M-44 21l-13 2M0 13l8 13M4 13l15 2',.74,violet);
     g.restore();
   }
   line('M-18 0L24 1 61-1',5.6,violet);
   for(let i=0;i<9;i++)stain(3+i*6,.68-.15*i,1.6,2,0,i===7?gold:cream,.87);
   stain(-14,0,15,7,0,leaf,.99);
   for(const q of [-1,1]){
     stain(-28,q*4,5,4,0,violet,1);stain(-30,q*4,1.9,1,0,cream,.98);
   }
   g.restore();
 }
 function fly(x,y,s){
   g.save();g.translate(x,y);g.rotate(-.24);g.scale(s,s);
   for(const z of [-1,1]){
     g.save();g.scale(z,1);
     const wing='M0 0C11-48 61-51 26-2C42 5 17 42 1 11Z';
     glaze(wing,book.roses?.first?.startsWith('bl')?'#4177aa':book.roses?'#dc5c4c':gold,.87);line(wing,1.42,umber);
     line('M2-3L26-2M3-6L26-27M3 7l19 11M-1-8Q3-23 11-27',1);
     for(const [a,b] of [[15,-26],[24,-30],[30,-24],[27,-16],[27,8],[21,16]])stain(a,b,2.5,3,-.24,cream,1);
     g.restore();
   }
   line('M-.7-8Q3-4 .2 15',3,umber);g.restore();
 }
 function rose(x,y,s){
   stain(x,y,s,s*.8,r(-1,1),wine,.79);
   cluster(x,y,.8*s,.8*s,['#f5a298',wine,'#fff4d9'],12,-.67,s*.9,s*.4);
   g.save();g.translate(x,y);g.scale(s/10,s/10);
   line('M-1 0Q-5-3 0-5T6 2Q2 7-5 4Q-10 2-7-6M-9-3Q-14 5-4 8Q5 12 10 2',1.33,wine,.74);
   g.restore();
 }
 function traveller(x,y,s){
   g.save();g.translate(x,y);g.scale(s,s);
   const coat='M-4-29L3-30 9-7 0-5 -9-7Z';
   glaze(coat,violet,.8);line(coat,.85,violet);
   line('M-4-6L-5 1M3-6L6 0',2.4,umber);
   line('M-4-26Q-1-18 2-9M4-26L-4-10',.9,cream,.63);
   stain(0,-35,5,6,0,umber,1);stain(0,-39,9,2,0,gold,1);
   line('M-8-38L9-39M-4-39L-3-43 4-43 5-39',1.35,umber);
   line('M4-30Q-3-32-14-26L-25-24',3.3,wine);g.restore();
 }
 function bridge(archY,withEcho){
   g.save();g.translate(0,archY-83);
   const under='M34 93Q148 11 269 93L265 100Q147 24 36 99Z';
   glaze(under,leaf,.91);line(under,1.66,violet);
   line('M31 70Q148-13 271 70M31 76Q147-8 269 76M50 106V88M248 106V87',3.2,leaf);
   line('M33 68Q145-15 272 69M72 96Q154 26 230 96',1.14,violet);
   for(let j=0;j<=12;j++){
     const x=35+j*19,y=28+40*((x-150)/115)**2;
     line('M'+x+' '+(y-3)+' l-.5 26',3.1,leaf);
     line('M'+(x-1.6)+' '+(y-3)+' l-.5 26',.93,violet);
   }
   if(withEcho){
     const u=Math.max(-5,Math.min(5,Number(book.pont?.trace)||0));
     traveller(150+u*7,48+40*(u*7/115)**2,.88);
     g.save();g.translate(0,110);g.scale(1,-.54);
     traveller(119-u*6,2,.73);g.restore();
   }
   g.restore();
 }
 function landscape(){
   const solved=all?book.pont:done;
   stain(147,50,123,36,-.03,blue,.3);
   cluster(149,46,124,39,[cream,blue,'#fff3cc'],118,0,26,5);
   if(warm(book.moment)||!all)stain(191,29,14,14,0,gold,.91);
   for(const side of [-1,1]){
     const x=150+side*94;
     cluster(x,45,43,35,[leaf,lime,violet],142,-1,18,6);
     line('M'+x+' 90q'+(-side*13)+'-32 0-63 l'+(side*9)+'-14',2.6,umber);
     for(let i=0;i<9;i++){
       const u=x+r(-34,34),v=r(9,39);
       line('M'+u+' '+v+'q-9 12-4 '+r(23,51),r(.51,1.62),leaf,.78);
     }
   }
   water(105);wet=!!solved;bridge(83,true);
   if(all){
     wet=!!book.moment;lily(74,114,.73);
     wet=!!book.roses;fly(239,54,.59);
     if(book.table)autograph(book.table.strokes,208,109,66,27,wine);
   }else{
     line('M50 101Q106 125 217 115M83 116Q154 135 200 122',.95,violet,.62);
   }
 }
 if(all||subject==='pont')landscape();
 if(subject==='moment'){
   water(114);lily(129,113,1.31);insect(184,43,.93);
   if(warm(book.moment))stain(61,62,20,20,0,gold,.84);
   autograph(book.moment?.strokes,202,78,66,33,wine);
 }
 if(subject==='roses'){
   cluster(151,75,117,43,[blue,cream,lime],105,-.2,28,5);
   line('M59 128L61 81C59-5 236-15 234 88L236 128M72 128V76C73 9 222 12 221 82V126',2,leaf);
   for(let j=0;j<37;j++){
     const x=146+Math.cos(j*.092)*82,y=96-74*Math.sin(j*.092);
     cluster(x,y,16,14,[leaf,lime,violet],17,-.87,14,5);
     if(j%3===0)rose(x,y,r(6,13));
   }
   fly(139,80,1.14);
   line('M17 133L93 127M208 126l61 4M88 141l35-22m88 23l-35-23',1.18,leaf);
 }
 if(subject==='table'){
   line('M29 122L280 118M65 130l156 1M35 119l166-4',1.2,umber);
   cluster(142,121,122,8,[violet,gold,blue],61,0,24,3);
   const vase='M180 63L178 107Q210 118 226 106L226 62Z';
   glaze(vase,cream,.92);line(vase,1.76,violet);
   line('M182 72L223 73M183 96L222 97M190 99Q183 77 207 83Q228 87 213 96M178 108L180 117 225 116 226 106',1.2,violet);
   for(let j=0;j<19;j++){
     const x=r(162,244),y=r(13,57);
     line('M201 62L'+x+' '+y,1.33,leaf);
     rose(x,y,r(5,13));
   }
   for(let j=0;j<3;j++){
     const x=53+j*15;
     line('M74 113L'+x+' 51',2.6,umber);
     stain(x,47,3,11,-.1+j*.2,violet,.88);
   }
   glaze('M47 73H91L87 113H52Z',leaf,.8);line('M47 73H91L87 113H52ZM47 79H90',1.24,violet);
   line('M106 68l54-5 3 49-64 2Z',1.2,umber);
   autograph(book.table?.strokes,108,78,47,25,wine);
 }
 g.globalAlpha=1;
}

// A small wash at each stop doubles as a bookmark. The route and the
// annotation belong to the same sketch, even after a return from the museum.
export const gardenStyle=`
#folio .jb-garden{background:linear-gradient(90deg,transparent 42%,#9e7d5422 48%,#603a2436 49.9%,#fff5da77 50.2%,transparent 55%)}
#folio .jb-garden .paper{gap:12px;padding:clamp(16px,2.8vw,33px);min-width:0}
#folio .jb-garden .small{letter-spacing:.155em;font-size:12px}
#folio .jb-garden h2{color:#523d30;font-size:clamp(34px,4.6vw,43px)}
#folio .jb-garden canvas{width:100%;height:auto;pointer-events:none}
#folio .jb-garden .jb-landscape{align-self:center;max-width:424px;transform:rotate(-1.6deg);margin:3px 0}
#folio .jb-garden #jb-hint{color:#58352b;font:italic clamp(18px,2vw,22px)/1.25 Ink,Georgia,serif;text-wrap:pretty}
#folio .jb-garden .row{justify-content:flex-start;gap:7px}
#folio .jb-garden .thin{padding:7px 12px}
#folio .jb-garden .jb-head{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#folio .jb-garden .jb-head em{font:italic 16px Georgia,serif;color:#5a5945}
#folio .jb-garden .jb-plate{display:grid;grid-template-columns:37% 1fr;width:100%;align-items:center;gap:11px;min-height:91px;text-align:left;padding:9px 0;border-block-start:1px solid #73533645;touch-action:pan-y}
#folio .jb-garden .jb-plate:focus-visible{outline-offset:0}
#folio .jb-garden .jb-plate:hover{background:#8354240c}
#folio .jb-garden .jb-plate strong{font:500 clamp(18px,2vw,21px)/1.1 Ink,Georgia,serif;display:block;margin-bottom:5px}
#folio .jb-garden .jb-plate em{font:italic 15px/1.26 Ink,Georgia,serif;color:#604532;display:block}
#folio .jb-garden .jb-plate b{font:500 12px/1.3 Georgia,serif;color:#944226;vertical-align:1px}
#folio .jb-garden #jb-plume{grid-template-columns:clamp(72px,24%,96px) 1fr;min-height:74px;padding:5px 0;border-bottom:1px solid #73533645}
@media(min-width:681px){#folio .jb-garden #jb-return{display:none}}
#folio .jb-garden .jb-feather{max-width:362px;align-self:center;transform:rotate(-1.3deg)}
#folio .jb-garden .jb-thought{font:italic 20px/1.26 Ink,Georgia,serif;color:#653524;text-wrap:pretty}
#folio .jb-garden .jb-next strong{color:#8e2c22}
#folio .jb-garden details{width:100%;font-size:15px}
#folio .jb-garden .jb-blooms{display:flex;flex-wrap:wrap;gap:.3em}
#folio .jb-garden .jb-blooms button{font-size:16px;padding:4px 8px}
#folio .jb-garden details summary{cursor:pointer;line-height:1.55;color:#77402a}
#folio .jb-garden details p{font:italic 17px/1.34 Georgia,serif;margin:.5em 0}
@media(max-width:680px){
 #folio .jb-garden{background:none}
 #folio .jb-garden .paper{padding:17px 19px;gap:8px}
 #folio .jb-garden .paper+.paper{box-shadow:inset 0 15px 20px -20px #4c321873;border-top:1px solid #7649243b}
 #folio .jb-garden .jb-landscape{max-width:282px}
}
@media(max-height:500px){
 #folio .jb-garden .paper{padding:12px 17px;gap:6px}
 #folio .jb-garden .jb-landscape{max-width:224px}
 #folio .jb-garden .jb-plate{min-height:76px}
}
`;

export function gardenPage(host,state,target,show){
 const a=state.giverny||{},book=a.studies||{},next=gardenGoal(state);
 const count=subjects.filter(id=>book[id]).length;
 const visits=['salon','west','east'].filter(id=>a[id]);
 const traces={
   moment:warm(book.moment)?'The sun in the water warmed her wings.':'The pad held her. Her wings grew still.',
   pont:'I stood still. And yet I walked on.',
   roses:book.roses?.first?.startsWith('bl')?'The butterfly carried the blue away.':'A splash of coral followed the butterfly.',
   table:'I recognise my own mark.'
 };
 const clue={
   moment:'She is looking for a place to rest. Or only a little warmth. What could a sun in the water do?',
   pont:'Look at the scarf in the water before you take the first step. The reeds can hold one of you back.',
   east:'The first rose turns to the east. I saw it open once the mist had lifted.',
   west:'The last light stays on the blue bud in the west.',
   roses:'In the dew, east and west change places. The butterfly remembers the first colour.',
   table:'In the puddle I saw the bridge again. Three memories in three different lights.'
 }[next];
 const hour=book.table?.light??a.light;
 const light=lightNames[hour]||lightNames[0];
 const cards=subjects.map((id,j)=>{
   const here=id===next;
   const note=book[id]?traces[id]:here?'Next · '+stops[id]+' ›':stops[id]+' ›';
   return `<button class="jb-plate${here?' jb-next':''}" data-id="${id}" "aria-label="Go to ${stops[id]}${book[id]?', done':here?', next study':''}">
     <canvas aria-hidden="true" width="360" height="182"></canvas>
     <span><strong><b>${numerals[j]}</b>  ${studyNames[id]}${book[id]?' ✓':''}</strong><em>${note}</em></span>
   </button>`;
 }).join('');
 const place=next==='gate'?'ramen':next==='roses'?stops[next]:stops[next].toLowerCase();
 host.innerHTML=`<div class="spread jb-garden">
   <div class="paper">
    <div class="jb-head"><span class="small">Water Lilies</span><em>${light}</em></div><h2>Giverny</h2>
    <canvas class="jb-landscape" width="840" height="426" aria-label="Bron i min skissbok${book.table?', signed':''}"></canvas>
    <div class="jb-rule"></div>
    <p id="jb-hint"></p>
    <button id="jb-plume" class="jb-plate${next==='heron'?' jb-next':''}" aria-label="Open the note about the heron">
      <canvas width="340" height="276" aria-hidden="true"></canvas>
      <span><strong>The heron${a.flight?.liberated?' ✓':''} ›</strong><em>A loose page in the sketchbook</em></span>
    </button>
    <div class="jb-blooms">${['east','west'].map(id=>{
      const done=pollen(a).includes(beds[id].ink);
      return '<button class="thin" data-bed="'+id+'"><span style="color:'+(done?(id==='east'?'#b73f35':'#32579f'):'#76644b')+'">'+(done?'❀':'◌')+'</span> '+stops[id]+(done?' ✓':'')+'</button>';
    }).join('')}</div>
    <div class="row"><button id="jb-lead" class="thin">Go to ${place}</button><button class="thin" data-tab="1">Map</button></div>
    ${clue?'<details><summary>A clue</summary><p>'+clue+'</p></details>':''}
    ${visits.length?'<details><summary>In the margin</summary>'+visits.map(id=>'<p>'+impressions[id]+'</p>').join('')+'</details>':''}
   </div>
   <div class="paper">
    <div class="jb-head"><span class="small">Mina studier</span><em>${count} of 4</em></div>
    <div style="width:100%">${cards}</div>
    <p class="jb-caption">Tap a sketch to walk there. When the colour comes back, the study is done.</p>
   </div>
 </div>`;
 for(const b of host.querySelectorAll('[data-bed]'))b.onclick=()=>target(b.dataset.bed);
 host.querySelector('#jb-hint').textContent=gardenHint(state);
 host.querySelector('#jb-lead').onclick=()=>target(next);
 host.querySelector('[data-tab]').onclick=()=>show(1);
 sketchGarden(host.querySelector('.jb-landscape'),'garden',a);
 const insert=host.querySelector('#jb-plume');
 drawHeron(insert.querySelector('canvas'),a.flight);
 insert.onclick=()=>plumePage(host,state,target,show,lightNames[a.light??0]);
 for(const b of host.querySelectorAll('.jb-plate[data-id]')){
   sketchGarden(b.querySelector('canvas'),b.dataset.id,a);
   b.onclick=()=>target(b.dataset.id);
 }
}
