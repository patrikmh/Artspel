import {streetLayout,echoPoint} from './streets.js';
import {BOOGIE_BPM} from './boogieAudio.js';
import {bindSwap} from './scoreGesture.js';
import {instruments,cityMap,cityGoal,stationList,rates,playNote,recordStep,finish,swap,response,targetRow,notePitch,duetNotes,swing} from './score.js';

const $=id=>document.getElementById(id);
const ink='#151819',paper='#fffdf5';
const shape=['','M8 1h10v24H8Z','M2 3h6v20H2ZM10 3h6v20h-6ZM18 3h6v20h-6Z','M1 8h10v10H1ZM15 8h10v10H15Z'];
const paths=[];
function mark(g,h,x,y,d){
 paths[h]??=new Path2D(shape[h]);
 g.save();g.translate(x-d/2,y-d/2);g.scale(d/26,d/26);
 g.fillStyle=h===2?ink:paper;g.fill(paths[h]);g.restore()
}
const glyph=h=>'<svg aria-hidden="true" viewBox="0 0 26 26"><path d="'+shape[h]+'" fill="'+(h===2?ink:paper)+'"/></svg>';
const closing=[
 ['Your yellow lingers after my keys go quiet.','Ditt gula dröjer sig kvar när mina tangenter tystnar.'],
 ['There it is. I can feel it through the floor.','Där är den. Den känns genom golvet.'],
 ['My line came back a little less straight.','Min linje kom tillbaka lite krokigare.'],
 ['Leave that one white. I can still hear you.','Låt den sista vara vit. Jag hör dig ändå.']
];
const hints=[
 'Every step plays. Change instrument with the colours.',
 'Piet answers in your footsteps. Go up for higher notes.',
 'Try changing the tempo. The whole city follows.',
 'Now Piet is listening. Which colour do you want to play first?',
 'Piet plays on. Your painting is in the sketchbook.'
];
const beatLength=60/BOOGIE_BPM;
const name=h=>instruments[h]?.name||'Empty square';
const color=h=>instruments[h]?.hex||paper;
const keyOf=code=>Number(/^(?:Digit|Numpad)([1-3])$/.exec(code)?.[1]);
const wrap=n=>((n%7)+7)%7;

export function makeScoreView({s,sound,save,tint,clearInput,go,book,toggleSound,reduced}){
 const root=$('broadway'),board=$('scoreBoard'),pads=$('scorePads'),way=$('scoreWay');
 const cells=[$('pietRow'),$('myRow')];
 let changes=[],editing=-1;
 let station=-1,selected=-1,beat=0,step=-1,flashAt=-10,flashHue=2,sequence=[],playing=null;
 let oldWay='',oldBeat=-1,oldHue=-1,lastPulse=-1,street=[],echo=null,hintUntil=0;
 const score=()=>s.score,won=()=>station>=0&&station<score().progress;
 const answer=()=>score().answers[station];
 const active=()=>station>=0;
 const duet=()=>station===3;
 const buttons=[1,2,3].map(h=>{
   const b=document.createElement('button');
   b.dataset.hue=h;b.style.background=color(h);
   b.setAttribute('aria-label',h+' · '+name(h));
   b.innerHTML='<small>'+h+'</small>'+glyph(h)+'<span>'+instruments[h].short+'</span>';
   b.onclick=()=>input(h);
   pads.append(b);return b
 });
 function updateBar(){
   if(oldHue!==s.hue){
     buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j+1===s.hue));
     oldHue=s.hue
   }
   const bpm=Math.round(BOOGIE_BPM*score().rate);
   $('tempoBpm').textContent=bpm;
   $('scoreTempo').setAttribute('aria-label','Change tempo, now '+bpm+' beats per minute');
   $('scoreSound').classList.toggle('muted',!sound.enabled);
   $('scoreSound').setAttribute('aria-label',sound.enabled?'Turn sound off':'Turn sound on');
 }
 function tempo(){
   score().rate=rates[(rates.indexOf(score().rate)+1)%rates.length];
   sound.tempo(score().rate);updateBar();save()
 }
 $('scoreSound').onclick=()=>{toggleSound();updateBar()};
 $('scoreTempo').onclick=tempo;
 way.onclick=go;
 // Let the browser activate the focused button before game shortcuts can
 // submit the whole phrase. On the street Space still talks to Piet.
 root.onkeydown=e=>{
   if(e.target.nodeName==='BUTTON'&&(e.code==='Enter'||(active()&&e.code==='Space')))e.stopPropagation()
 };
 function change(h){
   if(s.hue!==h){s.hue=h;tint();updateBar()}
 }
 function pulse(h){
   flashAt=beat;flashHue=h;
   for(const b of buttons)b.classList.toggle('playing',Number(b.dataset.hue)===h)
 }
 function strike(h,pitch,volume=1){
   sound.playBlock(h,pitch,0,volume);pulse(h)
 }
 function enter(){
   sound.resetBoogie();
   if(s.world!==4){root.hidden=true;return}
   sound.tempo(score().rate);root.hidden=false;
   beat=0;step=oldBeat=-1;flashAt=-10;street=[];oldWay='';
   close();updateBar()
 }
 function close(){
   clearPlayback();sound.boogieFocus(false);
   station=selected=editing=-1;changes=[];
   root.classList.remove('perform','arrange');board.hidden=true;
   hintUntil=beat+14;echo=null;
   $('streetHint').textContent=hints[score().progress];
   document.body.classList.remove('playingScore');oldWay='';
   clearInput()
 }
 function showMessage(msg,hint=-1){
   $('scoreTask').textContent=msg;
   buttons.forEach((b,j)=>b.classList.toggle('suggest',j+1===hint))
 }
 function drawRows(){
   const piece=stationList[station],done=won();
   const [english,translation]=done?closing[station]:piece.line;
   $('scoreLine').textContent='“'+english+'”';
   $('scoreTranslation').textContent=english?'':translation;
   const call=duet()?response(answer()):piece.phrase;
   $('scoreDirection').textContent=done||duet()?'':station===2?'←':'→';
   $('scoreSteps').replaceChildren(...stationList.map((item,k)=>{
     const segment=document.createElement('i');
     segment.style.background=k<score().progress?color([2,1,3,2][k]):k===station?ink:'#dad9d3';
     return segment
   }));
   const n=duet()?4:call.length;
   for(const [r,row] of [call,answer()].entries()){
     const isSwap=r===1&&station===1&&!done;
     const focused=Array.from(cells[r].children).indexOf(document.activeElement);
     cells[r].replaceChildren();
     for(let j=0;j<n;j++){
       const h=row[j],canEdit=duet()&&!done&&r&&h;
       const tile=document.createElement(h?'button':'span');
       tile.className='beatCell';
       if(h){
         tile.style.backgroundColor=color(h);tile.innerHTML=glyph(h);
       }else{
         tile.classList.add('empty');
         tile.textContent=duet()&&!r&&j===3?'—':r&&j===row.length?'＋':'';
       }
       if(!h)tile.setAttribute('role','img');
       const rest=duet()&&!r&&j===3;
       const label=(r?'Your':'Piet’s')+' square '+(j+1)+' · '+(rest?'Rest':name(h));
       tile.setAttribute('aria-label',label);
       if(isSwap){
         tile.classList.add('movable');
         tile.dataset.key=j+1;
         tile.setAttribute('aria-pressed',selected===j);
         bindSwap(tile,cells[r],j,pick)
       }else if(h){
         tile.title=canEdit?'Change the note':'Listen to the note';
         if(canEdit)tile.setAttribute('aria-pressed',editing===j);
         tile.onclick=()=>audition(r,j,h,canEdit)
       }
       if(!r&&!done&&!duet()&&station!==1&&j===(station===2?3-answer().length:answer().length)){
         tile.classList.add('cue')
       }
       if(rest)tile.classList.add('rest');
       cells[r].append(tile)
     }
     if(focused>=0)cells[r].children[focused]?.focus({preventScroll:true})
   }
   $('scoreUndo').hidden=done||(!changes.length&&(station===1||!answer().length));
   $('scorePlay').hidden=duet()&&!answer().length;
   $('scorePlay').textContent=duet()||done?'Hear the duet':'Hear Piet';
   $('myPlay').hidden=station!==1||done;
   $('scoreNext').hidden=!done&&!(duet()&&answer().length===4&&editing<0);
   $('scoreNext').textContent=!done?'Save the duet':score().progress===4?'See our work':'Go to '+stationList[score().progress]?.title;
   root.classList.toggle('arrange',station===1||done);
   showMessage(done?(score().progress===4?'Your four notes and your steps have become a painting.':'You are playing together. The next block is open.'):
     editing>=0?'Change the note in square '+(editing+1)+' with an instrument. Tap the square again to cancel.':
     duet()&&answer().length===4?'Listen to your duet. Tap one of your squares to swap the note before you save.':piece.task)
 }
 // Notes are relative to the transport. Queue only the next fraction of a
 // beat so a changed tempo, interruption or replay cannot strand a long phrase.
 function enqueue(r,j,h,at){
   sequence.push({r,j,h,at,pitch:notePitch(station,r,j),scheduled:false})
 }
 function clearPlayback(){
   sound.cancelBlocks();
   sequence=[];playing=null;
   for(const row of cells)row.querySelector('.hit')?.classList.remove('hit')
 }
 function listen(who='piet'){
   clearPlayback();
   const start=Math.ceil(beat+.06);
   if(duet()){
     sequence=duetNotes(answer()).map(q=>({...q,at:start+q.at}));return
   }
   const phrase=stationList[station].phrase;
   for(let j=0;j<phrase.length;j++){
     const at=start+j;
     if(who!=='me')enqueue(0,j,phrase[j],at);
     if(won()||who==='me')enqueue(1,j,answer()[j],at+(won()?swing:0))
   }
 }
 function advance(){
   for(const q of sequence){
     if(q.at-beat>.16)break;
     if(!q.scheduled){
       if(q.h&&beat-q.at<.5)sound.playBlock(q.h,q.pitch,Math.max(0,q.at-beat)*beatLength/score().rate,1);
       q.scheduled=true
     }
   }
   if(playing&&beat-playing.at>.5){
     cells[playing.r].children[playing.j]?.classList.remove('hit');playing=null
   }
   while(sequence[0]?.at<=beat){
     const q=sequence.shift();
     if(beat-q.at>.5)continue;
     if(playing)cells[playing.r].children[playing.j]?.classList.remove('hit');
     cells[q.r].children[q.j]?.classList.add('hit');playing=q;if(q.h)pulse(q.h)
   }
 }
 function open(index){
   if(!stationList[index]||index>score().progress)return;
   clearInput();station=index;selected=editing=-1;changes=[];
   sound.boogieFocus(true);
   root.classList.add('perform');board.hidden=false;
   document.body.classList.add('playingScore');
   $('scoreTitle').textContent=stationList[index].title;
   $('scoreNumber').textContent='0'+(index+1)+' / 04';
   drawRows();listen();$('scoreTitle').focus({preventScroll:true})
 }
 function commit(){
   s.discoveries[4]=score().progress===4;
   save();drawRows();if(won())listen()
 }
 function markTile(r,j){
   cells[r].children[j]?.classList.add('hit');
   playing={r,j,at:beat}
 }
 function audition(r,j,h,canEdit){
   clearPlayback();strike(h,notePitch(station,r,j));
   if(canEdit){
     editing=editing===j?-1:j;drawRows()
   }
   markTile(r,j)
 }
 function remember(){
   if(changes.length>=32)changes.shift();
   changes.push(answer().slice())
 }
 function pick(j,drop){
   if(station!==1||won())return;
   clearPlayback();
   const from=drop===undefined?selected:j,to=drop??j;
   const h=answer()[j];change(h);
   if(from<0)selected=j;
   else{
     if(answer()[from]!==answer()[to]){
       remember();swap(score(),from,to)
     }
     selected=-1
   }
   commit();
   if(!won()){
     strike(answer()[to],notePitch(1,1,to));markTile(1,to);
     if(selected>=0)showMessage('Square '+(j+1)+' is chosen. Tap another square to change places.');
     else if(from!==to)enqueue(1,from,answer()[from],beat+swing)
   }
 }
 function input(h){
   if(!active()){
     change(h);strike(h,streetPitch());save();return
   }
   if(won()||station===1||(answer().length===4&&editing<0))return;
   // Keep unsounded off-beat replies when a quick player adds several notes.
   if(duet()&&sequence.every(q=>q.reply))playing=null;
   else clearPlayback();
   change(h);
   const j=editing<0?answer().length:editing;
   strike(h,notePitch(station,1,j));
   if(duet())remember();
   if(editing>=0){answer()[editing]=h;editing=-1}
   else if(!playNote(score(),h)){
     const next=targetRow(station)[j];
     showMessage('Listen to square '+(station===2?4-j:j+1)+' again. Try '+name(next).toLowerCase()+'.',next);
     enqueue(0,station===2?3-j:j,next,beat+.67);
     return
   }
   commit();
   markTile(1,j);
   if(duet()){
     const h=response(answer())[j];
     enqueue(0,j,h,Math.max(beat+swing,(sequence[sequence.length-1]?.at||0)+.46));
     sequence[sequence.length-1].reply=true
   }
 }
 function next(){
   if(!won()){
     if(!duet()||answer().length!==4||editing>=0)return;
     clearPlayback();finish(score());commit();return
   }
   const final=score().progress===4;close();
   if(final)book(3);else go()
 }
 function undo(){
   if(won()||(station===1&&!changes.length))return;
   clearPlayback();selected=editing=-1;
   if(changes.length)score().answers[station]=changes.pop();
   else answer().pop();
   commit()
 }
 $('scoreNext').onclick=next;$('scoreUndo').onclick=undo;
 $('scorePlay').onclick=()=>listen();$('myPlay').onclick=()=>listen('me');
 $('scoreClose').onclick=close;
 function key(k){
   if(k==='Tab')return false;
   if(k==='KeyT'){tempo();return true}
   if(k==='KeyC'){
     if(!active())input(s.hue%3+1);
     else change(s.hue%3+1);
     return true
   }
   if(active()){
     if(k==='Escape'){close();return true}
     if(k==='KeyL'){listen();return true}
     if(k==='Backspace'){undo();return true}
     if(['Enter','Space','KeyF'].includes(k)){
       if(won()||duet()&&answer().length===4&&editing<0)next();
       else if(station!==1)input(s.hue);
       return true
     }
     if(station===1&&!won()&&/^(Digit|Numpad)[1-4]$/.test(k)){pick(+k.slice(-1)-1);return true}
   }
   const h=keyOf(k);if(h){input(h);return true}
   return active()
 }
 function navigate(walk,near){
   const phase=score().progress,id=walk||cityGoal(s),[x,z]=cityMap[id];
   const dist=Math.ceil(Math.hypot(s.x-x,s.z-z));
   const title=stationList.find(a=>a.id===id)?.title||'The museum';
   const label=walk?'Stay':near===id?(phase===4?'To the museum':'Play with Piet'):'Go to '+title;
   const token=phase+id+label;
   if(oldWay!==token){
     oldWay=token;
     $('scoreNavTitle').textContent=label;
     $('scoreNavPhase').textContent=walk?'On the way to '+title:(phase===4?'The duet is finished':'Piet Mondrian  /  '+(phase+1)+' of 4');
     way.setAttribute('aria-label',label);
     way.classList.toggle('near',near===id&&!walk)
   }
   const text=near===id&&!walk?'↵':dist+' m';
   if($('scoreRange').textContent!==text)$('scoreRange').textContent=text;
   $('scoreArrow').style.transform='rotate('+Math.atan2(x-s.x,s.z-z)+'rad)';
   $('scoreArrow').style.display=near===id&&!walk?'none':'';
   $('streetHint').hidden=beat>hintUntil||!!near
 }
 function streetPitch(){return wrap(Math.floor((43-s.z)/2))}
 function tick(time,speed,walk,near,free){
   beat=time/beatLength;
   if(active())advance();
   else if(free){
     navigate(walk,near);
     // A step leaves its note on the street. After the first meeting Piet
     // plays an answer from the same footprint, two beats behind the player.
     const subdivision=Math.floor(beat*2);
     if(speed>.16&&subdivision!==step){
       step=subdivision;
       const h=s.hue;
       strike(h,streetPitch(),.68);
       recordStep(score(),s.x,s.z,h);
       street.push({x:s.x,z:s.z,h,at:beat,pitch:streetPitch(),step});
       if(street.length>30)street.shift()
     }
     if(score().progress){
       for(const n of street){
         if(n.answered||n.step%4!==0||beat<n.at+2)continue;
         n.answered=true;
         if(beat>n.at+2.35||Math.hypot(n.x-s.x,n.z-s.z)<1.45)continue;
         const j=Math.floor(n.step/4);
         const row=score().answers[j%score().progress];
         const h=row[j%row.length];
         echo={...n,at:beat,h};
         strike(h,wrap(n.pitch+2),.55)
       }
     }
   }
   if(Math.floor(beat)!==oldBeat){
     oldBeat=Math.floor(beat);updateBar();
     $('beatMeter').children[lastPulse]?.classList.remove('lit');
     lastPulse=oldBeat%4;$('beatMeter').children[lastPulse].classList.add('lit')
   }
   const flash=Math.max(0,1-(beat-flashAt)*2.5);
   if(!flash)pads.querySelector('.playing')?.classList.remove('playing');
   return {flash,hue:flash?flashHue:s.hue,progress:score().progress,awake:score().progress===4}
 }
 function draw(g,cam,destination){
   if(active())return;
   const {width:w,height:h}=g.canvas;
   const {u,d:tileSize,X,Z}=streetLayout(s,cam,w,h);
   const x0=w/2,z0=h/2,target=destination?.id||cityGoal(s);
   const rect=(x,z,a,b,c)=>{g.fillStyle=c;g.fillRect(x-a/2,z-b/2,a,b)};
   const pulse=reduced.matches?0:Math.pow(1-beat%1,3);
   g.save();
   if(destination&&!destination.id){
     const x=X(destination.x),y=Z(destination.z);
     const len=Math.hypot(x-x0,y-z0);
     if(len>34){
       g.beginPath();g.moveTo(x0,z0);g.lineTo(x,y);
       g.setLineDash([3,8]);g.lineWidth=4;g.strokeStyle=paper;g.stroke();
       g.lineWidth=2;g.strokeStyle=ink;g.stroke();g.setLineDash([]);
       rect(x,y,18,18,paper);rect(x,y,14,14,ink);rect(x,y,8,8,color(s.hue))
     }
   }
   // The final improvisation lets the player's straight steps flow into an ink line.
   if(score().progress===4&&street.length>1){
     const trace=street.filter(n=>beat-n.at<7);
     if(trace.length>1){
       g.beginPath();g.moveTo(X(trace[0].x),Z(trace[0].z));
       for(let j=1;j<trace.length;j++){
         const a=trace[j-1],b=trace[j];
         if(b.at-a.at>1.3)g.moveTo(X(b.x),Z(b.z));
         else g.quadraticCurveTo(X(a.x),Z(a.z),X((a.x+b.x)/2),Z((a.z+b.z)/2))
       }
       g.globalAlpha=Math.min(.75,7-(beat-trace[trace.length-1].at));
       g.strokeStyle=paper;g.lineWidth=4;g.stroke();g.lineWidth=1.6;g.strokeStyle=ink;g.stroke()
     }
   }
   for(const {x,z,h:c,at:t} of street){
     if(beat-t>10)continue;
     g.globalAlpha=.9*(1-(beat-t)/10);
     const d=Math.max(9,(.38+.12*pulse)*u);
     const a=c===1?d*.66:c===3?d*1.3:d,b=c===1?d*1.35:c===3?d*.68:d;
     rect(X(x),Z(z),a+3,b+3,paper);rect(X(x),Z(z),a,b,color(c));
     if(d>11)mark(g,c,X(x),Z(z),d*.68)
   }
   g.globalAlpha=1;
   if(echo&&beat-echo.at<1.6){
     const [x,z]=echoPoint(X(echo.x),Z(echo.z),w,h),d=Math.max(u*.6,21);
     if(Math.hypot(x-x0,z-z0)>d*1.6){
       g.globalAlpha=Math.min(1,(1.6-(beat-echo.at))*2);
       rect(x,z,d+7,d+7,paper);rect(x,z,d+3,d+3,ink);
       rect(x,z,d,d,color(echo.h));mark(g,echo.h,x,z,d*.68);
       rect(x,z-d/2-9,38,16,ink);g.fillStyle=paper;
       g.textAlign='center';g.textBaseline='middle';g.font='bold 10px Arial';
       g.fillText('PIET',x,z-d/2-9);g.globalAlpha=1
     }
   }
   stationList.forEach(({x,z,id,phrase},i)=>{
     const cx=X(x),cy=Z(z),d=tileSize;
     if(cx< -d*3||cx>w+3*d||cy< -d||cy>h+d)return;
     const done=i<score().progress,hot=id===target;
     const notes=done?score().answers[i]:i===3?[2,3,1,0]:phrase;
     g.globalAlpha=done||hot?1:.6;
     rect(cx,cy,d*(notes.length+1)+8,d+8,paper);
     const left=cx-notes.length*d/2;
     rect(left,cy,d,d,ink);
     g.textAlign='center';g.textBaseline='middle';g.fillStyle=paper;
     g.font='bold '+d*.47+'px Arial';if(done){
       g.strokeStyle=paper;g.lineWidth=d*.09;g.beginPath();g.moveTo(left-.21*d,cy);
       g.lineTo(left-.054*d,cy+.16*d);g.lineTo(left+.22*d,cy-.18*d);g.stroke()
     }else g.fillText(i+1,left,cy+1);
     notes.forEach((n,j)=>{
       const q=left+(j+1)*d;
       const accent=hot&&Math.floor(beat)%notes.length===j;
       rect(q,cy,d-3,d-3,color(n));
       if(n){
         const a=d*(accent?.54+pulse*.26:.43);
         mark(g,n,q,cy,a)
       }
       if(accent)rect(q,cy+d*.59,d-3,4,ink)
     })
   });
   g.globalAlpha=1;
   const [tx,tz]=cityMap[target],dx=tx-s.x,dz=tz-s.z;
   // A compact directional marker follows the player, even off the route.
   if((!destination||destination.id)&&Math.hypot(dx,dz)>cityMap[target][3]){
     g.save();g.translate(x0,z0);g.rotate(Math.atan2(dx,-dz));
     g.translate(0,-Math.max(41,u*(1.15+.09*pulse)));
     g.beginPath();g.moveTo(-9,6);g.lineTo(0,-6);g.lineTo(9,6);
     g.strokeStyle=paper;g.lineWidth=7;g.stroke();g.strokeStyle=ink;g.lineWidth=3.5;g.stroke();g.restore()
   }
   const a=Math.max(30,u*1.23),b=a*.6,jump=reduced.matches?0:Math.max(0,1-(beat-flashAt)*3);
   rect(x0,z0,a+9+jump*10,b+9+jump*10,paper);
   rect(x0,z0,a+5,b+5,ink);rect(x0,z0,a,b,color(s.hue));
   mark(g,s.hue,x0,z0,b*.7);g.restore()
 }
 return {key,open,enter,close,tick,draw,active}
}
