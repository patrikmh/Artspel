import {Vector3} from 'three';
import {clearView} from './framing.js';
import {names,trades,clock,night,passTime,nextBell,testimony} from './winterDay.js';
import {landmarks} from './villageWalks.js';

// The lens keeps its bearing along each road. If a wall intervenes, slide
// round to a clear side and let the next road inherit the new bearing.
export function followCamera(cam,stage,a,memory,dt){
 const h=stage.height(a.x,a.z),focus=a.id==='daughter'?.71:1.04;
 const arm=cam.aspect<.8?4.7:5.15,old=memory.yaw??(a.yaw+2.18);
 let best=-Infinity,pose;
 for(const turn of [0,.62,-.62,1.3,-1.3,2,-2,Math.PI]){
   const yaw=old+turn,dx=-arm*Math.sin(yaw),dz=arm*Math.cos(yaw);
   const length=clearView(stage.cameraObstacles,a.x,a.z,dx,dz,1.53,3);
   const score=length-.097*Math.abs(turn);
   if(score>best){
     const x=a.x+dx*length,z=a.z+dz*length;
     let y=h+focus+1.53*length;
     for(let i=1;i<=6;i++){
       const t=i/6;
       y=Math.max(y,h+focus+(stage.height(a.x+dx*t*length,a.z+dz*t*length)+.5-h-focus)/t);
     }
     best=score;pose={x,y,z,yaw};
   }
   if(!turn&&length>.82)break;
 }
 memory.yaw=pose.yaw;
 const dest=new Vector3(pose.x,pose.y,pose.z);
 if(!memory.ready||cam.position.distanceTo(dest)>2.25)cam.position.copy(dest);
 else cam.position.lerp(dest,1-Math.exp(-11*dt));
 memory.ready=true;
 cam.lookAt(a.x,h+focus,a.z);cam.updateMatrixWorld();
}
const actions={warm:'värmer händerna',sketch:'ritar i snön',wait:'väntar',give:'räcker fram handen',rest:'vilar',work:'arbetar',talk:'stannar till'};
export function status(actor){
 return actor.walking?'på väg mot '+landmarks[actor.next]:actions[actor.task]+' vid '+landmarks[actor.site];
}
export function winterWatch({s,panel,show,back,note,save,sound,people,reset}){
 const el=document.getElementById('belfry'),bar=document.getElementById('witness');
 let following='',memory={},rate=1,observation='';
 const get=id=>people().find(a=>a.id===id);
 const fasterButton=bar.querySelector('[data-rate]'),skipButton=bar.querySelector('[data-skip]');
 const quote=bar.querySelector('p'),heading=bar.querySelector('span');
 let announcementUntil=0;
 function tell(news){
   announcementUntil=news.length?s.winter.minute+8:0;
   quote.textContent=news.at(-1)||'”'+testimony(s.winter,following)+'”';
 }
 function advance(to){
   const w=s.winter,news=passTime(w,to);
   if(news.length)save();
   return news;
 }
 function tick(dt){
   const w=s.winter;
   if(!w.skating&&!w.end){
     const news=advance(w.minute+dt*2*rate);
     if(following){
       if(news.length||announcementUntil&&w.minute>=announcementUntil)tell(news);
     }else if(news.length)note(news.at(-1),4400);
   }
   const stamp=clock(w.minute);
   if(el.textContent!==stamp)el.textContent=stamp;
   if(el.disabled!==w.skating)el.disabled=w.skating;
   if(!following)return;
   const paused=w.minute>=night||!!w.end;
   if(fasterButton.hidden!==paused)fasterButton.hidden=skipButton.hidden=paused;
   const a=get(following),text=names[following]+' · '+stamp+' · '+status(a);
   if(text!==observation){
     observation=text;heading.textContent=text;
   }
 }
 function close(){
   following='';bar.hidden=true;rate=1;back()
 }
 function observe(id){
   const w=s.winter;
   w.heard=w.heard.filter(other=>other!==id);w.heard.push(id);
   save();following=id;memory={};observation='';rate=1;
   show('observe');bar.hidden=false;
   fasterButton.textContent='Snabbare';
   announcementUntil=0;tick(0);tell([]);
 }
 function wait(to){
   const watching=!!following;
   if(!watching)back();
   const news=advance(to);sound.toll();save();
   if(watching){
     memory={};tick(0);
     tell(news);
   }else note(clock(s.winter.minute)+' · '+(news.at(-1)||'Kyrkklockan hörs över hela dalen.'));
 }
 function menu(){
   const w=s.winter;
   if(w.skating)return;
   const choices=[];
   if(!w.end&&w.minute<night){
     const next=nextBell(w);
     choices.push(['Vänta till '+clock(next),()=>wait(next),'gold']);
     const later=[600,720,750,840,960,990,1020,1140].filter(m=>m>next);
     if(later.length)choices.push(['Välj en senare tid',()=>panel('Vänta i byn','<p>Folk fortsätter sina sysslor medan du väntar.</p>',later.map(m=>[clock(m),()=>wait(m)]),menu)]);
   }
   choices.push(['Följ en bybo',roster]);
   if(w.minute>=night||w.end)choices.push(['Låt morgonen börja om',reset]);
   choices.push(['Fortsätt gå',back]);
   panel('Dag '+w.day+' · '+clock(w.minute),'<p>'+(w.end?'Pieter har lagt undan sitt block. Den här dagen finns kvar i skissboken.':w.minute>=night?'Fönstren lyser. Du kan ännu tala med Pieter eller kalla tillbaka morgonen.':'Tiden stannar när bilden blir en tavla. Följ någon för att se var deras dag tar vägen. Kusken kör två lass, 10.00 och 14.00.')+'</p>',choices);
 }
 function roster(){
   const buttons=people().map(a=>[names[a.id]+' · '+trades[a.id],()=>observe(a.id)]);
   panel('Vem vill du följa?','<p>Du stannar kvar där du är. Blicken kan vandra till någon annan.</p>',buttons,menu);
 }
 function quick(id){
   if(id&&names[id])observe(id);
 }
 const faster=()=>{
   rate=rate===1?4:1;fasterButton.textContent=rate===1?'Snabbare':'Normal tid';
 };
 function skip(){
   if(s.winter.minute>=night||s.winter.end)return;
   wait(nextBell(s.winter));
 }
 function key(e){
   if(e.repeat||e.code==='Enter'&&e.target?.nodeName==='BUTTON')return;
   if(e.code==='Escape'||e.code==='KeyT')close();
   if(e.code==='Space'){e.preventDefault();skip()}
   if(e.code==='KeyF'&&!fasterButton.hidden)faster();
   if(e.code==='KeyB'){close();roster()}
 }
 el.onclick=menu;
 bar.querySelector('[data-close]').onclick=close;
 fasterButton.onclick=faster;
 skipButton.onclick=skip;
 bar.querySelector('[data-switch]').onclick=()=>{close();roster()};
 return {menu,tick,key,quick,get id(){return following},camera(cam,stage,dt){
   followCamera(cam,stage,get(following),memory,dt)
 }};
}
