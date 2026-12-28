import {findLetter,sendLetter,galaLetter,borrowShadow,approachDoor,arches,coastNames,coastGoal,coastHint,coastSites,coastLabel,conversation,crossHour,readHour} from './hours.js';
import {makePatina} from './patina.js';

// The ordinary game clock keeps running for input, even during a frozen second.
export function makeCoast({s,show,lines,back,teleport,save,sound,note,near,reduced,panel,pause}){
 const $=id=>document.getElementById(id);
 const knife=makePatina({
   leave:back,scrape:v=>sound.bristle(5*v,1),
   complete(){
     s.hour.phase=4;
     sound.minute('cup');back();
     lines([['','I sprickan syns ett öga. Du backar ett steg. Det är ditt eget.',''],
      ['Salvador Dalí','Don’t move. There is still a little gold on your hand.','Stå still. Du har fortfarande lite guld på handen.']],
      ()=>note(coastHint(s),5100),'Vänd tillbaka')
   }
 });
 let reading=false;
 const keep=$('keepLetter');
 function closeLetter(){
   reading=false;keep.hidden=true
 }
 function keepLetter(){
   if(!reading)return;
   closeLetter();sound.rustle();back();note('Gala har fått en sida i skissboken. Du kan återvända till båten.',4200)
 }
 keep.onclick=keepLetter;
 function letter(q){
   const discovery=findLetter(q);save();
   if(discovery==='sealed'){
     lines([['','Under båten ligger ett brev. Varje gång klockan tickar viker det ihop sig igen.',''],
      ['','En myra klättrar upp i luften. Jag hör ett fickur ticka vid olivträdet.','']],
      ()=>note('Ett kopparur ligger vid olivträdet. Det finns nu på kartan.',5100),'Leta efter uret');
     return
   }
   if(discovery==='sent'){
     lines([['','Båten seglar ännu. När en fågel vänder ser jag hennes handstil under vingen.','']]);
     return
   }
   sound.rustle();reading=true;
   lines(galaLetter.map(pair=>['Gala',...pair]),()=>{
     closeLetter();
     if(!sendLetter(q))return;
     sound.rustle();save();
     lines([['','I en vindstilla vik tar det röda seglet vind. Vågorna följer efter.','']],
       ()=>note('Brevet finns kvar i skissboken.',3400),'Till stranden')
   },'Låt brevet segla')
 }
 function page(last){
   keep.hidden=!(reading&&last)
 }
 let fold=null,lastGuide='',lastTick=0,parity=0;
 function restart(){
   panel('Börja om vid havet?','<p>Du återvänder till den första minuten. Dina andra målningar och skisser finns kvar.</p>',
    [['Behåll min resa',pause,'gold'],['Spela om minuten',()=>{
      s.hour=readHour();s.discoveries[5]=false;teleport(0,10,0);back();note(coastHint(s))
    }]],pause)
 }
 function interact(id){
   const q=s.hour;
   if(id==='boat')return letter(q);
   if(id==='moment'){
     const first=q.phase===0,last=q.phase===4;
     lines(conversation(q),()=>{
       if(q.phase===5&&q.awakened){q.farewell=true;save()}
       if(first){q.phase=1;save();note(coastHint(s),5300)}
       if(last){
         q.phase=5;q.sky=1;q.frozen=false;s.discoveries[5]=true;
         save();sound.bristle(.34,1);sound.minute('cup');
         lines([['','En tunn guldtråd lossnar från ramen. Den faller som en visare mot sanden.',''],
           ...conversation(q)],()=>{
             if(q.awakened){q.farewell=true;save()}
             note(q.awakened?'Du har fått tillbaka en minut.':coastHint(s),6200)
           },'Stanna en stund')
       }
     },last?'Räck fram kniven':first?'Leta efter skuggan':'Fortsätt');
     return
   }
   if(id==='watch'){
     q.watch=true;q.frozen=!q.frozen;
     sound.minute('dial');save();
     note(q.frozen&&q.letter<2?'Havet stannar. Fågelspår i sanden leder mot ett rött segel.':q.frozen?'En sekund i fickan.':'Du släpper ut sekunden. Havet andas igen.',5000);return
   }
   if(id==='dial'){
     if(q.phase===1){
       borrowShadow(q);sound.minute('dial');save();
       if(q.phase===3){
         lines([['Salvador Dalí','How remarkable. Yesterday is already here.','Så märkligt. Gårdagen är redan här.'],
          ['','Vid bordet lyfter sig teet ur koppen.','']],()=>note(coastHint(s),5300),'Fortsätt');
         return
       }
       lines([['','Skuggan lossnar. Den faller nu åt ett annat håll än solen.',''],
        ['Salvador Dalí','Each door takes you one day forward. After tomorrow, the week starts again.','Varje dörr leder en dag framåt. Efter i morgon börjar veckan om.'],
        ['','I går. I dag. I morgon. En vecka på tre dagar. Jag måste komma ut i går.','']],
        ()=>note(coastHint(s),6900),'Fortsätt')
     }else note(q.phase===0?'Skuggan sitter fast i en signatur. Ett ansikte ser på dig från stranden.':q.phase===5?'Klockan är en minut över i går.':coastHint(s),5400);
     return
   }
   if(id==='tea'){
     if(q.phase===3){
       lines([['','Teet letar sig tillbaka till den tomma koppen. En tunn rand av guld fångar ljuset.','']],
        ()=>{show('knife');knife.open()},'Ta fram palettkniven')
     }
     else if(q.phase>3)lines([['','Den tunna sprickan pekar mot en plats där en stol borde ha stått.','']]);
     else lines([['',['Teet rinner uppåt. Något fattas vid bordet.','Varenda droppe står alldeles stilla i luften.','Teet faller mot koppen men nivån stiger aldrig.'][q.sky]+
       (q.phase===2?' I går rann det uppåt.':' Bordet är dukat för två.'),'']]);
     return
   }
   if(arches.some(a=>a.id===id)){
     fold={id,t:0,arrival:null};show('fold');sound.portal()
   }
 }
 // The iris hides the instant at which the entry and exit swap their places.
 function crossing(dt,g){
   const f=fold,{width:w,height:h}=g.canvas;
   f.t+=dt/(reduced.matches?.24:1.32);
   if(f.t>=.5&&!f.arrival){
     const out=f.arrival=crossHour(s.hour,f.id);
     teleport(out.x,out.z,out.yaw);save();sound.minute('dial')
   }
   const k=Math.min(1,f.t),amount=Math.sin(k*Math.PI);
   g.clearRect(0,0,w,h);
   if(k===1){
     const {arrived,title}=f.arrival;
     fold=null;back();
     const line=arrived?'Du kliver ut i går. Teet faller uppåt.':s.hour.phase===2?'Skuggan väntar i går. Prova ett annat valv.':'På andra sidan är ljuset ett dygn äldre.';
     note(coastNames[f.id]+' → '+title+'\n'+line,5200);
     return
   }
   g.save();
   if(reduced.matches){
     g.globalAlpha=amount;g.fillStyle='#19242d';g.fillRect(0,0,w,h)
   }else{
     const radius=Math.max(0,.57-amount*.63)*Math.hypot(w,h);
     g.translate(.5*w,.5*h);
     g.fillStyle='#141722';g.beginPath();g.rect(-w,-h,2*w,2*h);
     g.arc(0,0,radius,0,Math.PI*2,true);g.fill('evenodd');
     g.rotate(-k*Math.PI/2);g.globalAlpha=amount;
     for(let i=0;i<60;i++){
       g.fillStyle=i%5?'#996141':'#ffdd8f';g.fillRect(0,radius+4,i%5?1:2,i%5?9:25);
       g.rotate(Math.PI/30)
     }
   }
   g.restore()
 }
 function contact(hit,x,z,dx,dz){
   const door=approachDoor(hit,x,z,dx,dz);
   if(!door)return false;
   interact(door);return true
 }
 function guide(walk,t,visible){
   const b=$('pathButton'),q=s.hour,id=coastGoal(s),doors=id==='doors',here=near(s);
   const target=walk||id;
   const distance=target==='doors'?null:Math.ceil(Math.hypot(s.x-coastSites[target][0],s.z-coastSites[target][1]));
   if(visible&&!q.frozen&&t>lastTick){
     // The ticks get further apart towards the west, closer towards the east.
     lastTick=t+Math.max(.32,Math.min(1.58,.87-.065*s.x));
     sound.minute(parity++%2?'tick':'tock',s.x)
   }
   if(t<lastTick-2)lastTick=t;
   b.hidden=!visible||!!(s.hideHours&&!walk);
   if(b.hidden)return;
   const title=walk?coastNames[walk]:q.phase===5&&id!=='gate'?'Bortom viken · '+coastNames[id]:['En minut för tidig','En lånad skugga','Hitta vägen till i går','Tebordet för två','Den sista signaturen','En minut senare'][q.phase];
   const action=walk?'Stanna':doors?'Välj ett valv':here===id?coastLabel(s,id):'Gå till '+(id==='moment'?'Dalí':coastNames[id]);
   if(lastGuide!==title+action||$('pathTitle').textContent!==title){
     lastGuide=title+action;
     $('pathTitle').textContent=title;$('pathAction').textContent=action;
     b.setAttribute('aria-label',action);b.classList.toggle('walking',!!walk);
   }
   const range=distance&&here!==target?distance+' m':'';
   if($('pathRange').textContent!==range)$('pathRange').textContent=range
 }
 // Rush through the smaller painted door at the end of the winding road.
 function threshold(cam,height){
   if(!fold||fold.arrival||reduced.matches)return false;
   const a=arches.find(a=>a.id===fold.id);
   const v=Math.min(1,fold.t*2.35),p=v*v*(3-2*v);
   const r=(a.h*.98+.3)*(1-p)+.46*p;
   const y=height(a.x,a.z),h=a.h*(.45-.16*p);
   cam.position.set(a.x+r*Math.sin(a.a),y+h,a.z+r*Math.cos(a.a));
   cam.lookAt(a.x,y+h,a.z);cam.updateMatrixWorld();return true
 }
 function closeup(cam,height){
   const id=near(s),[x,z]=coastSites[id]||[];
   if(!id)return;
   const y=height(x,z),portrait=cam.aspect<.87;
   if(id==='boat'){
     const side=innerHeight<=510&&cam.aspect>1;
     const released=s.hour.letter===3;
     const r=reading?Math.max(3.84,.71+2.34/cam.aspect):released?7.1:Math.max(5.5,2.8/cam.aspect);
     const shift=side?.44*r*cam.aspect*Math.tan(cam.fov*Math.PI/360):0;
     const X=x+shift+(released?1.49:0);
     const aim=reading?(side?1.4:.75):released?(side?3.5:2.22):side?1.12:.64;
     cam.position.set(X,y+(reading?1.62:released?1.55:2.74),z+r);
     cam.lookAt(X,y+aim,z)
   }else if(id==='moment'){
     // The camera is perpendicular to the painted self-portrait.
     const wide=innerHeight<=510&&cam.aspect>1;
     const r=wide?4.58:portrait?Math.max(4.99,2.24/cam.aspect):6.08;
     const dx=wide?.49*r*cam.aspect*Math.tan(cam.fov*Math.PI/360):0;
     const X=x+dx*.925,Z=z-dx*.38;
     cam.position.set(X+.38*r,y+(wide?2.45:2.05),Z+.925*r);
     cam.lookAt(X,y+(wide?2.45:portrait?1.36:1.59),Z)
   }else if(id==='dial'){
     cam.position.set(1.43,y+5.25,4.19);cam.lookAt(0,y+.24,.86)
   }else if(id==='tea'){
     const side=innerHeight<=510&&cam.aspect>1;
     const r=portrait?Math.max(4.35,2.18/cam.aspect):side?4.08:5.11;
     const dx=side?.48*r*cam.aspect*Math.tan(cam.fov*Math.PI/360):0;
     const level=s.hour.phase>3?1.06:1.55;
     cam.position.set(x+dx-.44,y+2.58,z+r);
     cam.lookAt(x+dx,y+(side?level+.64:level),z)
   }else return false;
   cam.updateMatrixWorld();return true
 }
 return {interact,page,keepLetter,get reading(){return reading},crossing,restart,threshold,closeup,guide,contact,leaveKnife:()=>document.querySelector('#patina .exit')?.click()}
}
