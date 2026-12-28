import {aligned,changeStudy,completed,focusEye,fragments,legend,nextStudy,prizeText,studies,studyNames} from './mirages.js';

// A walking stop and a studio view use the same scene and puzzle state.
// Reframe along the line of sight on a phone, keeping aligned objects aligned.
export function studyView(cam,id,q){
 const aspect=cam.aspect,extra=Math.max(0,1.52/aspect-1);
 const look=(from,to,pull=0)=>{
   const [x,y,z]=to;
   cam.position.set(...from.map((v,i)=>v+(v-to[i])*pull));
   cam.lookAt(x,y,z);cam.updateMatrixWorld()
 };
 if(id==='lake')look([-34,6.6,17],[-34,.4,3.8],extra*.88);
 if(id==='obelisk')look([31,2,26],[31,8.35,4]);
 if(id==='palace')look(q.palace?[-4,3,21]:[1,4,27],q.palace?[6,8.8,41]:[6.9,5.45,38],Math.min(1.4,extra*.5));
 if(id==='iris'){
   const shift=1.58*(3-q.gaze);
   const p=[-30+shift,1.6+1.65*q.level,30],v=[-30,4.7,44];
   // Pull back along exactly the same line on narrow screens.
   look(p,v,q.awakened?.23+extra*.25:Math.min(.52,extra*.24))
 }
}
const clues={
 lake:['Väck en fågel och grannen hör dig. Varje hals har tre lägen.','De yttre fåglarna ska titta inåt medan den i mitten sover.'],
 obelisk:['Höj benen för att vrida solen åt höger. Lås himlen när solen står i rätt led.','Solen ska stå i mitten. Spetsen når den på den näst högsta nivån.'],
 palace:['Varje låda vilar på handtaget närmast under. Ingen annan låda längre ned får vara öppen.','Öppna solen och månen. Stäng solen innan du öppnar stjärnan. Gör sedan vägen tillbaka nedifrån.'],
 iris:['Förflytta dig åt sidan tills ringarna står rakt över varandra. Växla sedan höjd.','Sök mitten i sidled och höjd. Låt ögat vila utan att trycka.']
};
export function makeSight({s,save,show,back,sound,point,wake}){
 const root=document.createElement('section');root.hidden=true;root.id='sight';
 root.innerHTML=`<header><div class="small"></div><h2></h2></header>
   <button class="exit icon" aria-label="Tillbaka till stranden">×</button>
   <footer><p aria-live="polite"></p><div class="moves"></div>
   <div class="tools"><button class="undo">Ångra</button><button class="tip">Ledtråd</button><button class="leave">Gå vidare</button></div></footer>`;
 document.body.appendChild(root);
 const el=k=>root.querySelector(k);
 let id='',history=[],tips=0,dwell=0;
 function label(q){
  if(id==='lake')return q.necks.map((v,i)=>['Vänster','Mitten','Höger'][i]+' '+['↶','◡','↷'][v]);
  if(id==='obelisk')return ['Sänk','Höj',q.fixed?'Släpp solen':'Lås solen'];
  if(id==='palace')return ['☀ Sol','☾ Måne','✧ Stjärna'].map((v,i)=>v+(q.drawers&(1<<i)?' −':' +'));
  return ['← Vänster','Höger →',['Res dig','Stå på tå','Sätt dig'][q.level]]
 }
 function paint(message=''){
  wake(message?6:4.7);
  const q=s.hour,done=completed(q,id),locked=id==='iris'&&fragments(q)<3;
  el('h2').textContent=studyNames[id];
  el('.small').textContent=['I','II','III','IV'][studies.indexOf(id)]+'   ·   '+(done?'I skissboken':'Bortom viken');
  const prompt=locked?'Tre syner behövs för att öppna ögat. Du har '+fragments(q)+' av 3.':done?prizeText[id]:id==='iris'&&aligned(q)?'Stilla. Låt bilden komma till dig.':legend[id];
  el('p').textContent=message||prompt;
  el('.undo').hidden=locked||done;el('.undo').disabled=!history.length;
  el('.tip').hidden=done||locked;
  el('.leave').textContent=done||locked?'Till stranden':'Lämna';
  el('.moves').replaceChildren();
  const next=nextStudy(q);
  if(done||locked){
    const target=next==='gate'?'moment':next;
    const b=document.createElement('button');b.textContent='Gå till '+(target==='moment'?'Dalí':studyNames[target]);
    b.onclick=()=>{leave();point(target)};el('.moves').append(b)
  }else label(q).forEach((text,i)=>{
    const b=document.createElement('button');
    b.dataset.step=i;b.textContent=text;b.setAttribute('aria-keyshortcuts',String(i+1));
    if(id==='palace'||id==='obelisk'&&i===2)b.setAttribute('aria-pressed',String(id==='palace'?!!(q.drawers&(1<<i)):q.fixed));
    b.onclick=()=>step(i);el('.moves').append(b)
  });
 }
 function step(i){
   const q=s.hour;
   if(completed(q,id)||id==='iris'&&fragments(q)<3)return;
   const before={...q};
   if(!changeStudy(q,id,i)){
     sound.minute('tick');
     paint(id==='palace'?(i===1?'Månen behöver solens handtag under sig.':'Månen ska vara ute och solen inne.'):'Här tar det stopp. Prova andra hållet.');
     return
   }
   dwell=0;history.push(before);if(history.length>60)history.shift();
   if(completed(q,id))sound.portal();
   else if(id==='palace')sound.rustle();
   else sound.minute('dial');
   save();paint()
 }
 function undo(){
   if(!history.length||completed(s.hour,id))return;
   Object.assign(s.hour,history.pop());dwell=0;sound.rustle();save();paint()
 }
 function leave(){
   if(!id)return;
   id='';root.hidden=true;back()
 }
 function tick(dt){
   const q=s.hour;
   if(id!=='iris'||!aligned(q)||q.awakened||fragments(q)<3)return;
   dwell+=Math.min(.16,dt);
   if(dwell>2&&focusEye(q)){sound.portal();save();paint()}
 }
 function keyboard(e){
   if(e.code==='Escape'){leave();return}
   if(e.repeat)return;
   if(e.code==='KeyZ'){undo();return}
   if(e.code==='KeyH'){el('.tip').click();return}
   if(/^(Digit|Numpad)[1-3]$/.test(e.code))step(+e.code.slice(-1)-1)
 }
 function open(key){
   id=key;dwell=tips=0;history=[];
   show('study');root.hidden=false;paint();sound.rustle()
 }
 function tap(pick){
   if(!id||completed(s.hour,id))return;
   if(pick?.id===id&&Number.isInteger(pick.step))step(pick.step)
 }
 el('.tip').onclick=()=>{if(!el('.tip').hidden)paint(clues[id][tips++%2])};
 el('.undo').onclick=undo;
 el('.exit').onclick=el('.leave').onclick=leave;
 return {open,keyboard,tick,tap,fade(value){
    root.style.opacity=String(1-value);root.inert=value===1
  },get id(){return id},frame:cam=>studyView(cam,id,s.hour)}
}
