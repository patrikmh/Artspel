import {quills} from './flight.js';

// The same clues are available in the garden and on the loose leaf.
// Reading a clue never changes the study or marks a feather as seen.
export function heronHint(a,n=1){
 const f=a?.flight||{};
 if(f.liberated)return 'The heron is free. My tracks are kept in the sketchbook.';
 const hints=f.thread===2?[
  'Two colours meet in the breast. What is it that still breaks the picture?',
  'In the first mist of the day the water wants to be a mirror. Give the heron a little room.',
  'Back away three metres from the breast, but stay in the pond. Choose dawn mist and stand still until the water is smooth as glass.'
 ]:f.carry?[
  'Look behind you as you walk. Where does the heron still lack colour?',
  'The pale feather on the breast catches the light when the sun is highest.',
  'Walk through the water to the pale feather on the breast. Stop there and choose midday light to fix the trace.'
 ]:[
  f.thread?'The other feather has its own hour. Look at the colours in the water.':'I see a bird in the pond. But then what is being mirrored?',
  f.thread?'Think of where the sun rises and where it sets.':'Two loose feathers, one on each side. They shine at different times of day.',
  f.blue?.length?'Choose forenoon and walk across the feather in the east. The coral sticks to your feet.':
  f.coral?.length?'Choose evening glow and walk across the feather in the west. Blue sticks to your feet.':
  'Walk across the feather in the west in evening glow, or the one in the east in the forenoon. See what sticks to your feet.'
 ];
 return hints[Math.max(0,Math.min(2,n-1))];
}
const ink='#4c4744',blue='#31568a',coral='#bd4938',paper='#fff2d6';

// Distinct seed per illustration, so pigment can change while the marks stay put.
function folioPen(canvas,seed){
 const c=canvas.getContext('2d');
 c.setTransform(canvas.width/340,0,0,canvas.width/340,0,0);
 c.clearRect(0,0,340,canvas.height*340/canvas.width);
 c.lineJoin=c.lineCap='round';
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function line(d,colour=ink,width=.85,opacity=.67,fill=false){
   const path=typeof d==='string'?new Path2D(d):d;
   c.save();c.globalAlpha*=opacity;
   if(fill){c.fillStyle=colour;c.fill(path)}
   else{
     c.strokeStyle=colour;c.lineWidth=width;c.stroke(path);
     if(opacity>.5&&width<2){
       c.translate(.7,-.6);c.globalAlpha*=.45;c.lineWidth=width*.6;c.stroke(path);
     }
   }
   c.restore();
 }
 function wash(d,colour,alpha=1){line(d,colour,0,alpha,true)}
 function water(y,h,colours,amount){
   for(let i=0;i<amount;i++){
     const x=15+290*random(),v=y+h*random(),w=2+27*random();
     line(`M${x} ${v}q${w/2} ${4*random()-2} ${w} ${random()*2-1}`,
       colours[i%colours.length],1+random()*4,random()*.29);
   }
 }
 return {c,line,wash,random,water};
}

export function drawHeron(canvas,f={}){
 const {c,line,wash,random,water}=folioPen(canvas,7853);
 const free=f.liberated,b=free||f.blue?.length,r=free||f.coral?.length;
 const wing=b?blue:ink,rose=r?coral:ink,leaf=free?'#4c7f64':ink;
 const level=free?218:55;
 const pool=c.createRadialGradient(170,level,24,170,level,161);
 pool.addColorStop(0,free?'#63999173':b?'#487daf55':r?'#ed9c8350':'#6657481e');
 pool.addColorStop(1,'#71634f00');
 c.fillStyle=pool;c.fillRect(0,0,340,276);
 water(level-18,free?64:204,[paper,wing,rose,leaf],285);
 // Iris leaves along the margin.
 for(const side of [0,1]){
   c.save();if(side){c.translate(341,0);c.scale(-1,1)}
   c.translate(0,free?208:side?141:164);
   for(let j=0;j<21;j++){
     const x=29+random()*35,y=random()*35,h=42+random()*94,d=random()*56-33;
     const blade=`M${x} ${y}q${d*.46} ${-h*.82} ${d} ${-h}q${-d*.7+11} ${h*.39} ${-d} ${h}`;
     wash(blade,j%3?leaf:wing,.15+random()*.24);line(blade,leaf,.48,.55);
   }
   for(let j=0;j<4;j++){
     c.save();c.translate(24+j*13,-54-38*random());c.rotate(.28*random()-.14);
     for(let i=-1;i<=1;i++){
       c.save();c.rotate(i*.88);
       const petal='M0 4Q-7-11-3-15Q3-21 4-9L0 4';
       wash(petal,i?wing:rose,.43);line(petal,ink,.55);c.restore();
     }
     c.restore();
   }
   c.restore();
 }
 function bird(){
   // Folded legs, black aigrettes, the long reverse curve of the neck.
   for(const d of ['M190 150L207 181 195 219 182 220M195 219L204 222','M175 148L168 183 168 219 153 221M168 219L179 222']){
     line(d,ink,3.8,.85);line(d,r?'#e09552':paper,1.3,.82);
   }
   const neck='M118 36 Q125 21 147 29 C166 35 186 52 179 78 C176 92 155 100 172 95 Q205 85 233 114 L269 146 Q250 146 228 154 Q191 169 159 154 L155 161 149 148 147 155 Q119 121 144 92 C163 72 176 50 135 45 Q123 45 118 36 Z';
   wash(neck,paper,.95);wash(neck,wing,b?.18:.08);line(neck,ink,1.55,.91);
   wash('M140 47C173 48 170 72 149 97Q126 134 153 149Q129 119 165 80Q180 56 140 47',rose,r?.83:.44);
   line('M146 38Q157 40 170 53M145 39Q161 47 171 62M151 44Q176 54 173 74M156 89Q137 111 148 139M151 102Q137 117 155 151',ink,.8,.69);
   for(let j=0;j<13;j++){
     const y=30+j*1.28;
     line(`M128 ${y} Q154 ${y-8} ${190+7*Math.sin(1.7*j)} ${57+j*.22+Math.sin(j)*4}`,wing,1.23,.72);
   }
   const beak='M124 32L59 42L124 41Q132 38 124 32Z';
   wash(beak,r?'#e78e41':'#bea988',.92);line(beak,ink,1.15);line('M61 42L128 37',ink,.85,.87);
   wash('M118 35Q138 23 156 35Q142 37 118 35',paper,.92);
   wash('M133 36a4.5 4.5 0 1 1 -9 0a4.5 4.5 0 1 1 9 0',r?'#d7842c':ink);
   wash('M131 36a2.3 2.3 0 1 1 -4.6 0a2.3 2.3 0 1 1 4.6 0','#2b2621');
   line('M128 35h.7',paper,1.2,1);
   const mantle='M163 120C165 78 219 84 247 119L279 151 246 145 256 154Q182 153 163 120Z';
   wash(mantle,wing,b?.86:.36);line(mantle,ink,1.2,.77);
   for(let j=0;j<27;j++){
     const x=171+j*1.52,y=119+Math.sin(j*.72)*5;
     line(`M${x} ${y}q11 17 ${34+Math.cos(j)*9} 24`,j%3?ink:paper,1,.43);
   }
   for(let j=0;j<37;j++){
     const u=j/36,x=165+u*44,y=117-22*Math.sin(u*2.7),d=91-28*u+random()*12;
     const barb=`M${x} ${y}q${d*.43} ${33*u-9} ${d} ${40-u*6+5*random()}`;
     line(barb,j%4?wing:paper,1+random()*3,.33+random()*.34);
     line(barb,j%3?paper:ink,.53,.8);
   }
   for(let j=0;j<19;j++){
     const x=150+random()*18,y=103+random()*22;
     line(`M${x} ${y}q-7 12 ${random()*14} ${17+random()*24}`,j%2?rose:paper,.64+random(),.66);
   }
   line('M141 110Q126 126 145 159M143 113Q133 130 153 170M147 121Q142 135 171 163M152 120Q147 145 184 167',ink,.82,.77);
 }
 c.save();
 if(!free){c.translate(0,274);c.scale(1,-1)}
 bird();c.restore();
 if(free){c.save();c.translate(0,438);c.scale(1,-1);c.globalAlpha=.38;bird();c.restore()}
 // Broken horizontal highlights across the reversed silhouette.
 water(level,free?52:190,[paper,paper,wing],140);
 for(let i=0;i<16;i++){
   const x=115+random()*67,y=level+random()*11-5,w=35+random()*38;
   line(`M${x} ${y} q${w/2} 3 ${w} 0`,i%3?ink:paper,random()*1.7,.52);
 }
 for(let i=0;i<14;i++){
   c.save();c.translate((i%2?270:37)+random()*42,free?216+random()*39:145+random()*89);c.scale(.7+random()*.6,.68+random()*.35);
   const pad='M2 0L-17 -2C-9-11 20-7 21 0Q20 9-9 5Q-16 5-18 1Z';
   wash(pad,paper);wash(pad,leaf,.3+random()*.4);line(pad,ink,.6,.7);
   if(i%3===0)for(let k=-2;k<=2;k++){
     c.save();c.rotate(k*.49);
     const petal='M0 0Q-7-7 0-14Q6-7 0 0';
     wash(petal,paper);wash(petal,rose,r?.44:.12);line(petal,rose,.67);c.restore();
   }
   c.restore();
 }
}

// A small plan of the water. Samples retain their bends and detours,
// even before a walk has set in the paint.
function tracePage(canvas,f,hour=0){
 const {c,water,random,line,wash}=folioPen(canvas,893);
 const x=v=>170+(v-quills.breast.x)*27.5, y=v=>19+v*17.6;
 water(10,162,[ink,paper,ink,paper],175);
 function plume({x:px,z:pz,hour:lit},tint,angle){
   c.save();c.translate(x(px),y(pz));
   // Only the feather catching the light has this broken glint.
   if(!f.liberated&&lit===hour){
     for(let j=0;j<20;j++){
       const w=17+15*Math.sin(j*.16),dy=j*2-12;
       line(`M${-w} ${dy}q${w} ${3*Math.cos(j)} ${w*2} 0`,j%3?paper:'#f7cb6c',1+j%4,.54);
     }
   }
   c.rotate(angle);
   const p='M0 15Q-10 8-7-4L-4-2Q-8-12 0-23Q9-11 5-7L8-10Q8 7 0 15';
   wash(p,paper,.96);wash(p,tint,.45);line(p,ink,.96);line('M1 22Q-3 6 0-20',ink,1.05);
   for(let j=0;j<12;j++){
     const a=10-j*1.95;
     line(`M-1 ${a}l${(j%2?-1:1)*(3+random()*4)} -6`,ink,.63,.64);
   }
   c.restore();
 }
 function trail(points,tint,fixed){
   if(!points?.length)return;
   const stroke=new Path2D();
   points.forEach(([px,pz],i)=>i?stroke.lineTo(x(px),y(pz)):stroke.moveTo(x(px),y(pz)));
   line(stroke,tint,10,.17);line(stroke,tint,5,.42);
   c.save();if(!fixed)c.setLineDash([3,5]);line(stroke,tint,2,.92);c.restore();
   for(const [px,pz] of points){
     const u=x(px),v=y(pz);
     line(`M${u-4} ${v+2}l${8+random()*6} -2`,tint,1.6,.6);
   }
 }
 trail(f.blue,blue,true);trail(f.coral,coral,true);
 if(f.carry)trail(f.trail,f.carry==='blue'?blue:coral,false);
 for(const {x:px,z:pz} of Object.values(quills)){
   for(let k=0;k<4;k++){
     const p=new Path2D();p.ellipse(x(px),y(pz)+11,14+9*k,3+2*k,.02,k*1.33,k*1.33+5.25);
     line(p,ink,.84,.57-k*.11);
   }
 }
 plume(quills.blue,f.blue?.length||f.carry==='blue'?blue:ink,-.85);
 plume(quills.coral,f.coral?.length||f.carry==='coral'?coral:ink,.85);
 plume(quills.breast,f.liberated?'#ecb649':paper,.18);
}

function fieldNote(f){
 if(f.liberated)return 'When she lifted, the other one lifted too. For a moment the sky lay between two pairs of wings.';
 if(f.thread===2)return 'Both colours breathe in the breast. But every step I take cuts the bird to pieces.';
 if(f.carry)return f.carry==='blue'?'The blue follows me. As if I walked barefoot across a palette.':'Under every step a streak of coral opens.';
 if(f.thread===1)return f.blue?.length?'The blue stayed behind. A flight feather, thin as a stroke of ink.':'The red stayed behind. I think I saw a heartbeat.';
 return 'Not a bird on the shore. And yet a heron stands on the other side of the surface.';
}

export function plumePage(host,state,target,show,light='A loose page'){
 const a=state.giverny||{},f=a.flight||{};
 const caption=f.liberated?'Two tracks in the water':f.carry?'The paint is still wet':f.thread?'The colour stays':'Three feathers on the water';
 host.innerHTML=`<div class="spread jb-garden">
  <div class="paper">
   <div class="jb-head"><button class="thin" data-garden>‹ Giverny</button><em>${light}</em></div>
   <h2>The heron</h2>
   <canvas class="jb-feather" width="1020" height="828" aria-label="${f.liberated?'The heron stands upright among irises':'An upside-down heron in the pond'}"></canvas>
   <p class="jb-thought">${fieldNote(f)}</p>
   <button id="jb-shore" class="thin">Go to hägern ›</button>
  </div>
  <div class="paper">
   <div class="jb-head"><span class="small">My tracks</span><em>${f.liberated?'Free':(f.thread||0)+' of 2'}</em></div>
   <canvas id="jb-trail" width="1020" height="558" aria-label="${caption}"></canvas>
   <p class="jb-thought">${caption}</p>
   <div class="jb-rule"></div>
   ${f.liberated?'':'<button class="thin" id="jb-clue" aria-controls="jb-whisper">A clue</button><p aria-live="polite" id="jb-whisper"></p>'}
   <div class="row"><button class="thin" data-garden id="jb-return">‹ Giverny</button><button class="thin" id="jb-plan">Map</button></div>
  </div>
 </div>`;
 host.scrollTop=0;
 drawHeron(host.querySelector('.jb-feather'),f);
 tracePage(host.querySelector('#jb-trail'),f,a.light);
 for(const b of host.querySelectorAll('[data-garden]'))b.onclick=()=>show(0);
 host.querySelector('#jb-plan').onclick=()=>show(1);
 host.querySelector('#jb-shore').onclick=()=>target('heron');
 const button=host.querySelector('#jb-clue');
 let level=0;
 if(button)button.onclick=()=>{
   level=(level+1)%4;
   const prompt=host.querySelector('#jb-whisper');
   prompt.textContent=level?heronHint(a,level):'';
   button.textContent=['A clue','Next clue · 2 of 3','Show the solution','Hide the clue'][level];
   if(level)prompt.scrollIntoView({block:'nearest'});
 };
}
