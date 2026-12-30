import {sleighPose} from './sleighRide.js';
import {Vector3} from 'three';
import {clearView} from './framing.js';
import {names,trades,clock,night,passTime,nextBell,testimony} from './winterDay.js';
import {itinerary,landmarks} from './villageWalks.js';

// The lens keeps its bearing along each road. If a wall intervenes, slide
// round to a clear side and let the next road inherit the new bearing.
export function followCamera(cam,stage,a,memory,dt){
 const h=stage.height(a.x,a.z),focus=a.id==='daughter'?.71:1.04;
 const arm=a.id==='coach'?(cam.aspect<.8?10.6:8.7):cam.aspect<.8?4.7:5.15,old=memory.yaw??(a.yaw+2.18);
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
const actions={warm:'is warming her hands',sketch:'is drawing in the snow',wait:'is waiting',give:'holds out a hand',rest:'vilar',work:'arbetar',talk:'stops'};
export function status(actor){
 if(actor.id==='coach')return actor.activity;
 if(actor.walking&&actor.parcel==='fish')return 'is carrying the catch to '+landmarks[actor.next];
 if(!actor.walking){
   const work={
    'fisher-jetty':'is checking the net by the footbridge','baker-oven':actor.task==='warm'?'is keeping the embers alive':'is kneading dough by the oven',
    'widow-sill':'is laying for two','widow-grave':actor.carry?'stands with the holly in hand':'lingers by Jan’s grave',
    'hunter-grove':actor.parcel==='fish'?'takes two perch':'is looking for tracks in the grove',
    'daughter-shore':'is drawing horses in the snow','weaver-yard':'is mending a blue shawl','hunter-post':'stops by the mitten post',
    'carver-pine':actor.carry?'is sanding the little hooves':'is carving by the wood stack','miller-wheel':'is tending the mill wheel'
   };
   const job=work[actor.id+'-'+actor.site];if(job)return job;
 }
 return actor.walking?'on the way to '+landmarks[actor.next]:actions[actor.task]+' by '+landmarks[actor.site];
}
// The observer can jump to an arrival or to a handoff without missing it.
const events={widow:[590,688,780,1020],fisher:[570,640,915,990,995],hunter:[640,680,780,995,1020],carver:[600,750,840,990],baker:[645,660,720,780,885,900,960,1020],weaver:[690,960,990],daughter:[720,750,960,990],miller:[630,660,870,900],coach:[600,609,625,645,660,702,840,849,865,885,900,942]};
export function nextActivity(w,id){
 const times=events[id].slice();
 if(id!=='coach')for(const leg of itinerary(id,w))times.push(leg.start);
 return Math.min(night,...times.filter(m=>m>w.minute));
}
export function coach(w){
 const {x,z,yaw,run,away,age}=sleighPose(w.minute);
 const outbound=age<=45;
 const activity=!away?'is waiting by the gate':age<7?'is harnessing the horse':!outbound&&age<=51?'stops by the oven':!outbound?'is driving back to the pond':w.loads[run]==='wood'?'is driving wood to the oven':'takes the way past the inn';
 return {id:'coach',activity,x:x+1.36*Math.cos(yaw),z:z-1.36*Math.sin(yaw),yaw:-yaw-Math.PI/2};
}
export function winterWatch({s,panel,show,back,note,save,sound,people,reset}){
 const el=document.getElementById('belfry'),bar=document.getElementById('witness');
 let following='',memory={},rate=1,observation='';
 const get=id=>id==='coach'?coach(s.winter):people().find(a=>a.id===id);
 const fasterButton=bar.querySelector('[data-rate]'),skipButton=bar.querySelector('[data-skip]');
 const quote=bar.querySelector('p'),heading=bar.querySelector('span');
 let announcementUntil=0;
 function tell(news){
   announcementUntil=news.length?s.winter.minute+8:0;
   const text=news.at(-1)||(following==='coach'?'“Two loads a day. A whole branch, or split wood.”':'”'+testimony(s.winter,following)+'”');
   if(quote.textContent!==text)quote.textContent=text;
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
       if(news.length||announcementUntil&&w.minute>=announcementUntil||!announcementUntil&&clock(w.minute)!==el.textContent)tell(news);
     }else if(news.length)note(news.at(-1),4400);
   }
   const stamp=clock(w.minute);
   if(el.textContent!==stamp)el.textContent=stamp;
   if(el.disabled!==w.skating)el.disabled=w.skating;
   if(!following)return;
   const paused=w.minute>=night||!!w.end;
   if(fasterButton.hidden!==paused)fasterButton.hidden=skipButton.hidden=paused;
   const a=get(following),text=(names[following]||'The sledge')+' · '+stamp+' · '+status(a);
   if(text!==observation){
     observation=text;heading.textContent=text;
     if(!paused)skipButton.textContent='To '+clock(nextActivity(w,following));
   }
 }
 function close(){
   following='';bar.hidden=true;rate=1;back()
 }
 function observe(id){
   const w=s.winter;
   if(id!=='coach'){w.heard=w.heard.filter(other=>other!==id);w.heard.push(id)}
   save();following=id;memory={};observation='';rate=1;
   show('observe');bar.hidden=false;
   fasterButton.textContent='Faster';
   announcementUntil=0;tick(0);tell([]);
 }
 function wait(to){
   const watching=!!following;
   if(!watching)back();
   const news=advance(to);sound.toll();save();
   if(watching){
     memory={};tick(0);
     tell(news);
   }else note(clock(s.winter.minute)+' · '+(news.at(-1)||'The church bell is heard across the whole valley.'));
 }
 function menu(){
   const w=s.winter;
   if(w.skating)return;
   const choices=[];
   if(!w.end&&w.minute<night){
     const next=nextBell(w);
     choices.push(['Wait until '+clock(next),()=>wait(next),'gold']);
     const later=[570,600,645,720,750,840,915,960,990,1020,1140].filter(m=>m>next);
     if(later.length)choices.push(['Choose a later time',()=>panel('Wait in the village','<p>People go on with their errands while you wait.</p>',later.map(m=>[clock(m),()=>wait(m)]),menu)]);
   }
   choices.push(['Follow a villager',roster],['Follow the sledge',()=>observe('coach')]);
   if(w.minute>=night||w.end)choices.push(['Let the morning start again',reset]);
   choices.push(['Walk on',back]);
   panel('Day '+w.day+' · '+clock(w.minute),'<p>'+(w.end?'Pieter has put away his sketch pad. This day is kept in the sketchbook.':w.minute>=night?'The windows are lit. You can still talk to Pieter, or call the morning back.':'Time stops when the view becomes a painting. Follow somebody to see where their day goes. The driver takes two loads, at 10.00 and 14.00.')+'</p>',choices);
 }
 function roster(){
   const buttons=people().map(a=>[names[a.id]+' · '+trades[a.id],()=>observe(a.id)]);
   panel('Who do you want to follow?','<p>You stay where you are. Your gaze can wander to somebody else.</p>',buttons,menu);
 }
 function quick(id){
   if(id&&names[id])observe(id);
 }
 const faster=()=>{
   rate=rate===1?4:1;fasterButton.textContent=rate===1?'Faster':'Normal time';
 };
 function skip(){
   if(s.winter.minute>=night||s.winter.end)return;
   wait(nextActivity(s.winter,following));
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
