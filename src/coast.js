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
     lines([['','An eye shows in the crack. You take a step back. It is your own.',''],
      ['Salvador Dalí','Don’t move. There is still a little gold on your hand.','Stand still. You still have a little gold on your hand.']],
      ()=>note(coastHint(s),5100),'Turn back')
   }
 });
 let reading=false;
 const keep=$('keepLetter');
 function closeLetter(){
   reading=false;keep.hidden=true
 }
 function keepLetter(){
   if(!reading)return;
   closeLetter();sound.rustle();back();note('Gala has been given a page in the sketchbook. You can go back to the boat.',4200)
 }
 keep.onclick=keepLetter;
 function letter(q){
   const discovery=findLetter(q);save();
   if(discovery==='sealed'){
     lines([['','Under the boat lies a letter. Each time the clock ticks, it folds itself up again.',''],
      ['','An ant climbs up into the air. I can hear a pocket watch ticking by the olive tree.','']],
      ()=>note('A copper watch lies by the olive tree. It is on the map now.',5100),'Look for the watch');
     return
   }
   if(discovery==='sent'){
     lines([['','The boat is still sailing. When a bird turns I see her handwriting under its wing.','']]);
     return
   }
   sound.rustle();reading=true;
   lines(galaLetter.map(pair=>['Gala',...pair]),()=>{
     closeLetter();
     if(!sendLetter(q))return;
     sound.rustle();save();
     lines([['','In a windless bay the red sail fills. The waves follow.','']],
       ()=>note('The letter is kept in the sketchbook.',3400),'To the beach')
   },'Let the letter sail')
 }
 function page(last){
   keep.hidden=!(reading&&last)
 }
 let fold=null,lastGuide='',lastTick=0,parity=0;
 function restart(){
   panel('Start again by the sea?','<p>You return to the first minute. Your other paintings and sketches are kept.</p>',
    [['Keep my journey',pause,'gold'],['Replay the minute',()=>{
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
         lines([['','A thin gold thread comes loose from the frame. It falls like a clock hand towards the sand.',''],
           ...conversation(q)],()=>{
             if(q.awakened){q.farewell=true;save()}
             note(q.awakened?'You have been given back one minute.':coastHint(s),6200)
           },'Stay a while')
       }
     },last?'Hold out the knife':first?'Look for the shadow':'Continue');
     return
   }
   if(id==='watch'){
     q.watch=true;q.frozen=!q.frozen;
     sound.minute('dial');save();
     note(q.frozen&&q.letter<2?'The sea stops. Bird tracks in the sand lead to a red sail.':q.frozen?'A second in your pocket.':'You let the second go. The sea breathes again.',5000);return
   }
   if(id==='dial'){
     if(q.phase===1){
       borrowShadow(q);sound.minute('dial');save();
       if(q.phase===3){
         lines([['Salvador Dalí','How remarkable. Yesterday is already here.','How remarkable. Yesterday is already here.'],
          ['','At the table the tea rises out of the cup.','']],()=>note(coastHint(s),5300),'Continue');
         return
       }
       lines([['','The shadow comes loose. It now falls another way than the sun.',''],
        ['Salvador Dalí','Each door takes you one day forward. After tomorrow, the week starts again.','Each door leads one day forward. After tomorrow, the week starts again.'],
        ['','Yesterday. Today. Tomorrow. A week of three days. I have to come out yesterday.','']],
        ()=>note(coastHint(s),6900),'Continue')
     }else note(q.phase===0?'The shadow is caught in a signature. A face is watching you from the shore.':q.phase===5?'The time is one minute past yesterday.':coastHint(s),5400);
     return
   }
   if(id==='tea'){
     if(q.phase===3){
       lines([['','The tea finds its way back to the empty cup. A thin rim of gold catches the light.','']],
        ()=>{show('knife');knife.open()},'Take out the palette knife')
     }
     else if(q.phase>3)lines([['','The thin crack points to a place where a chair should have stood.','']]);
     else lines([['',['The tea is running upwards. Something is missing at the table.','Every single drop hangs perfectly still in the air.','The tea falls towards the cup, but the level never rises.'][q.sky]+
       (q.phase===2?' Yesterday it ran upwards.':' The table is laid for two.'),'']]);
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
     const line=arrived?'You step out into yesterday. The tea falls upwards.':s.hour.phase===2?'The shadow is waiting in yesterday. Try another arch.':'On the other side the light is a day older.';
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
   const title=walk?coastNames[walk]:q.phase===5&&id!=='gate'?'Beyond the bay · '+coastNames[id]:['A minute too early','A borrowed shadow','Find the way to yesterday','The tea table for two','The last signature','A minute later'][q.phase];
   const action=walk?'Stay':doors?'Choose an arch':here===id?coastLabel(s,id):'Go to '+(id==='moment'?'Dalí':coastNames[id]);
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
