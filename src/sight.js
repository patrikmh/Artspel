import {flock,flying,wingHint} from './crossing.js';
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
 if(id==='sails'){
   const distance=Math.max(24.4,9.3+8.75/(aspect*Math.tan(cam.fov*Math.PI/360)));
   const high=q.reveal??Number(!!q.sailed);
   look([38-distance*Math.sin(.64),2.27,39-distance*Math.cos(.64)],[38,6.45+1.6*high,39])
 }
 if(id==='lake')look([-34,6.6,17],[-34,.4,3.8],extra*.88);
 if(id==='obelisk')look([31,2,26],[31,8.35,4]);
 if(id==='palace'){
   const t=q.reveal??Number(!!q.palace);
   look([1-5*t,4-t,27-6*t],[6.9-.9*t,5.45+3.35*t,38+3*t],Math.min(1.4,extra*.5))
 }
 if(id==='iris'){
   const shift=1.58*(3-q.gaze);
   const p=[-30+shift,1.6+1.65*q.level,30],v=[-30,4.7,44];
   // Pull back along exactly the same line on narrow screens.
   look(p,v,Math.min(.52,extra*.24)+(q.reveal??Number(!!q.awakened))*(.23+extra*.25-Math.min(.52,extra*.24)))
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
 let id='',history=[],tips=0,dwell=0,hand=null,blocked=-1,delay=0,advice=-1;
 let gaze=0,level=0,reveal=0;
 function label(q){
  if(id==='sails')return ['Blå →','← Guld'];
  if(id==='lake')return q.necks.map((v,i)=>['Vänster','Mitten','Höger'][i]+' '+['↶','◡','↷'][v]);
  if(id==='obelisk')return ['Sänk','Höj',q.fixed?'Släpp solen':'Lås solen'];
  if(id==='palace')return ['☀ Sol','☾ Måne','✧ Stjärna'].map((v,i)=>v+(q.drawers&(1<<i)?' −':' +'));
  return ['← Vänster','Höger →',['Res dig','Stå på tå','Sätt dig'][q.level]]
 }
 function paint(message=''){
  wake(message?6:4.7);
  const q=s.hour,done=completed(q,id),locked=id==='iris'&&fragments(q)<3;
  el('h2').textContent=studyNames[id];
  root.className='view-'+id;
  el('.small').textContent=(id==='sails'?'Mellanspel':['I','II','III','IV'][studies.indexOf(id)])+'   ·   '+(done?'I skissboken':'Bortom viken');
  const prompt=locked?'Tre syner behövs för att öppna ögat. Du har '+fragments(q)+' av 3.':done?prizeText[id]:id==='iris'&&aligned(q)?'Stilla. Låt bilden komma till dig.':legend[id];
  const trapped=id==='sails'&&!done&&[true,false].every(b=>flying(q.wire,b)===undefined);
  el('p').textContent=message||(trapped?'Ingen kommer vidare. Ångra drag eller be om en ledtråd.':prompt);
  el('.undo').hidden=locked||done;el('.undo').disabled=id==='sails'?!q.track:!history.length;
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
    if(id==='sails')b.disabled=flying(q.wire,i===0)===undefined;
    if(id==='palace'||id==='obelisk'&&i===2)b.setAttribute('aria-pressed',String(id==='palace'?!!(q.drawers&(1<<i)):q.fixed));
    b.onclick=()=>step(i);el('.moves').append(b)
  });
 }
 function step(i,lift=0){
   const q=s.hour;
   if(completed(q,id)||id==='iris'&&fragments(q)<3)return;
   const before={...q};
   advice=blocked=-1;
   if(!changeStudy(q,id,i,lift)){
     if(id==='sails'){paint('Välj en fjäril som kan nå den lediga ringen.');return}
     if(id==='palace'){blocked=i;delay=.75}
     sound.minute('tick');
     paint(id==='palace'?(i===1?'Månen behöver solens handtag under sig.':'Månen ska vara ute och solen inne.'):'Här tar det stopp. Prova andra hållet.');
     return
   }
   dwell=0;if(id!=='sails')history.push(before);if(history.length>60)history.shift();
   if(completed(q,id))sound.portal();
   else if(id==='palace')sound.rustle();
   else sound.minute('dial');
   save();paint()
 }
 function undo(){
   if(completed(s.hour,id))return;
   if(id==='sails'&&s.hour.track)Object.assign(s.hour,flock(s.hour.track.slice(0,-1)));
   else if(history.length)Object.assign(s.hour,history.pop());
   else return;
   blocked=advice=-1;dwell=0;sound.rustle();save();paint()
 }
 function leave(){
   if(!id)return;
   id='';blocked=advice=-1;hand=null;root.hidden=true;back()
 }
 function tick(dt){
   const q=s.hour;
   if(delay>0&&(delay-=dt)<=0)blocked=-1;
   if(id!=='iris'||hand||!aligned(q)||q.awakened||fragments(q)<3)return;
   dwell+=Math.min(.16,dt);
   if(dwell>2&&focusEye(q)){sound.portal();save();paint()}
 }
 function keyboard(e){
   if(e.code==='Escape'){leave();return}
   if(e.repeat)return;
   if(e.code==='KeyZ'){undo();return}
   if(e.code==='KeyH'){el('.tip').click();return}
   if(id==='iris'||id==='obelisk'){
     const arrow={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3}[e.code];
     if(arrow!==undefined){
       e.preventDefault?.();
       if(id==='iris')step(Math.min(arrow,2),arrow===2?1:-1);
       else if(arrow>=2)step(3-arrow);
       return
     }
   }
   if(e.code==='Space'&&id==='obelisk'&&e.target?.nodeName!=='BUTTON'){e.preventDefault?.();step(2);return}
   if(/^(Digit|Numpad)[1-3]$/.test(e.code)){
     const i=+e.code.slice(-1)-1;
     if(id!=='sails'||i<2)step(i)
   }
 }
 function open(key){
   id=key;dwell=tips=0;history=[];hand=null;blocked=advice=-1;
   gaze=s.hour.gaze;level=s.hour.level;reveal=Number(completed(s.hour,id));
   show('study');root.hidden=false;paint();sound.rustle()
 }
 function tap(pick){
   if(!id||completed(s.hour,id))return;
   if(pick?.id!==id||!Number.isInteger(pick.step))return;
   if(id==='sails'&&pick.perch!==undefined&&flying(s.hour.wire,pick.step===0)!==pick.perch){
     paint('Den fjärilen når inte den lediga ringen.');return
   }
   step(pick.step)
 }
 function hint(){
   if(el('.tip').hidden)return;
   if(id!=='sails'){paint(clues[id][tips++%2]);return}
   const q=s.hour;
   let path=q.track;
   while(path&&wingHint(flock(path).wire)<0)path=path.slice(0,-1);
   const count=q.track.length-path.length;
   if(count){paint('Ångra '+count+' drag så att fjärilarna kan passera igen.');return}
   advice=wingHint(q.wire);
   paint('Se efter vilken fjäril som fått en ljuskrans. Låt den flyga.')
 }
 // A tap uses the object originally touched, even when the object
 // sways underneath the finger. A drag must never also count as a tap.
 function begin(e,pick){
   if(!id||hand||e.button>0)return false;
   hand={pointer:e.pointerId,x:e.clientX,y:e.clientY,pick,moved:false};
   return true
 }
 function drag(e){
   if(!hand||e.pointerId!==hand.pointer)return;
   const dx=e.clientX-hand.x,dy=e.clientY-hand.y;
   const stride=Math.max(34,Math.min(innerWidth,innerHeight)*.102);
   if(Math.hypot(dx,dy)>10)hand.moved=true;
   if(id!=='iris'&&id!=='obelisk')return;
   const horizontal=id==='iris'&&Math.abs(dx)>Math.abs(dy);
   const delta=horizontal?dx:dy,n=Math.min(6,Math.floor(Math.abs(delta)/stride));
   for(let j=0;j<n;j++){
     if(horizontal)step(dx>0?1:0);
     else if(id==='iris')step(2,dy<0?1:-1);
     else step(dy<0?1:0)
   }
   if(n){
     hand.x=horizontal?hand.x+Math.sign(dx)*stride*n:e.clientX;
     hand.y=horizontal?e.clientY:hand.y+Math.sign(dy)*stride*n
   }
 }
 function end(e,restoring){
   if(!hand||hand.pointer!==e.pointerId)return;
   const tapOnly=!hand.moved&&Math.hypot(e.clientX-hand.x,e.clientY-hand.y)<=10;
   const pick=hand.pick;hand=null;
   if(tapOnly&&!restoring)tap(pick)
 }
 function frame(cam,dt,reduced){
   const q=s.hour,k=reduced?1:1-Math.exp(-dt*12);
   gaze+=(q.gaze-gaze)*k;level+=(q.level-level)*k;
   const aim=Number(completed(q,id));
   reveal=reduced?aim:Math.min(aim,reveal+dt*.72);
   studyView(cam,id,{...q,gaze,level,reveal:reveal*reveal*(3-2*reveal)})
 }
 el('.tip').onclick=hint;
 el('.undo').onclick=undo;
 el('.exit').onclick=el('.leave').onclick=leave;
 return {open,keyboard,tick,tap,begin,drag,end,frame,
   cancel(e){if(hand?.pointer===e.pointerId)hand=null},
   get dragging(){return !!hand},
   get effects(){return {blockedDrawer:blocked,wingHint:advice,focus:Math.min(1,dwell/2)}},
   fade(value){root.style.opacity=String(1-value);root.inert=value===1},
   get id(){return id}}
}
