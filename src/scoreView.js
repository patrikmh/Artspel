import {BOOGIE_BPM} from './boogieAudio.js';
import {instruments,cityMap,cityGoal,stationList,rates,playNote,recordStep,finish,swap,response,targetRow} from './score.js';

const $=id=>document.getElementById(id);
const ink='#151819',paper='#fffdf5';
const shape=['','M8 1h10v24H8Z','M2 3h6v20H2ZM10 3h6v20h-6ZM18 3h6v20h-6Z','M1 8h10v10H1ZM15 8h10v10H15Z'];
const glyph=h=>'<svg aria-hidden="true" viewBox="0 0 26 26"><path d="'+shape[h]+'" fill="'+(h===2?ink:paper)+'"/></svg>';
const closing=[
 ['Your yellow lingers after my keys go quiet.','Ditt gula dröjer sig kvar när mina tangenter tystnar.'],
 ['There it is. I can feel it through the floor.','Där är den. Den känns genom golvet.'],
 ['My line came back a little less straight.','Min linje kom tillbaka lite krokigare.'],
 ['Leave that one white. I can still hear you.','Låt den sista vara vit. Jag hör dig ändå.']
];
const hints=[
 'Varje steg spelar. Byt instrument med färgerna.',
 'Piet svarar i dina fotspår. Gå uppåt för ljusare toner.',
 'Prova att byta tempo. Hela staden följer med.',
 'Nu lyssnar Piet. Vilken färg vill du spela först?',
 'Piet spelar vidare. Er tavla finns i skissboken.'
];
const beatLength=60/BOOGIE_BPM;
const name=h=>instruments[h]?.name||'Tom ruta';
const color=h=>instruments[h]?.hex||paper;
const keyOf=code=>Number(/^(?:Digit|Numpad)([1-3])$/.exec(code)?.[1]);
const wrap=n=>((n%7)+7)%7;

export function makeScoreView({s,sound,save,tint,clearInput,go,book,toggleSound,reduced}){
 const root=$('broadway'),board=$('scoreBoard'),pads=$('scorePads'),way=$('scoreWay');
 const cells=[$('pietRow'),$('myRow')];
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
   $('tempoBpm').textContent=Math.round(BOOGIE_BPM*score().rate);
   $('scoreSound').classList.toggle('muted',!sound.enabled);
   $('scoreSound').setAttribute('aria-label',sound.enabled?'Stäng av ljudet':'Slå på ljudet');
 }
 function tempo(){
   score().rate=rates[(rates.indexOf(score().rate)+1)%rates.length];
   sound.tempo(score().rate);updateBar();save()
 }
 $('scoreSound').onclick=()=>{toggleSound();updateBar()};
 $('scoreTempo').onclick=tempo;
 way.onclick=go;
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
   station=selected=-1;playing=null;sequence=[];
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
   $('scoreTranslation').textContent=translation;
   const call=duet()?response(answer()):piece.phrase;
   const n=duet()?4:call.length;
   for(const [r,row] of [call,answer()].entries()){
     const isSwap=r===1&&station===1&&!done;
     cells[r].replaceChildren();
     for(let j=0;j<n;j++){
       const h=row[j],tile=document.createElement(isSwap?'button':'span');
       tile.className='beatCell';
       if(h){
         tile.style.backgroundColor=color(h);tile.innerHTML=glyph(h);
       }else{
         tile.classList.add('empty');
         tile.textContent=duet()&&!r&&j===3?'—':r&&j===row.length?'＋':'';
       }
       if(!isSwap)tile.setAttribute('role','img');
       tile.setAttribute('aria-label','Ruta '+(j+1)+' · '+name(h));
       if(isSwap){
         tile.setAttribute('aria-pressed',selected===j);
         tile.onclick=()=>pick(j)
       }
       cells[r].append(tile)
     }
   }
   $('scoreUndo').hidden=done||station===1||!answer().length;
   $('scorePlay').hidden=duet()&&!answer().length;
   $('scorePlay').textContent=duet()||done?'Hör duetten':'Hör Piet';
   $('myPlay').hidden=station!==1||done;
   $('scoreNext').hidden=!done&&!(duet()&&answer().length===4);
   $('scoreNext').textContent=!done?'Spela duetten':score().progress===4?'Se vårt verk':'Gå till '+stationList[score().progress]?.title;
   root.classList.toggle('arrange',station===1||done);
   showMessage(done?(score().progress===4?'Dina fyra toner och dina steg har blivit en målning.':'Ni spelar tillsammans. Nästa kvarter är öppet.'):
     duet()&&answer().length===4?'Lyssna, ångra eller spela klart för att spara ert verk.':piece.task)
 }
 // Notes are relative to the transport. Queue only the next fraction of a
 // beat so a changed tempo, interruption or replay cannot strand a long phrase.
 function enqueue(r,j,h,at){
   const pitches=stationList[station].pitch;
   const index=station===2&&r===1?3-j:j;
   sequence.push({r,j,h,at,pitch:wrap(pitches[index]+(duet()&&!r?2:0)),scheduled:false})
 }
 function clearPlayback(){
   sequence=[];playing=null;
   for(const row of cells)row.querySelector('.hit')?.classList.remove('hit')
 }
 function listen(who='piet'){
   clearPlayback();
   const start=Math.ceil(beat+.06);
   const phrase=duet()?response(answer()):stationList[station].phrase;
   for(let j=0;j<(duet()?answer().length:phrase.length);j++){
     const at=start+j;
     if(duet()){
       enqueue(1,j,answer()[j],at);
       if(phrase[j])enqueue(0,j,phrase[j],at+.56)
     }else{
       if(who!=='me')enqueue(0,j,phrase[j],at);
       if(won()||who==='me')enqueue(1,j,answer()[j],at+(won()?.55:0))
     }
   }
 }
 function advance(){
   for(const q of sequence){
     if(q.at-beat>.16)break;
     if(!q.scheduled){
       if(beat-q.at<.5)sound.playBlock(q.h,q.pitch,Math.max(0,q.at-beat)*beatLength/score().rate,1);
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
     cells[q.r].children[q.j]?.classList.add('hit');playing=q;pulse(q.h)
   }
 }
 function open(index){
   if(index<0||index>score().progress)return;
   clearInput();station=index;selected=-1;
   root.classList.add('perform');board.hidden=false;
   document.body.classList.add('playingScore');
   $('scoreTitle').textContent=stationList[index].title;
   $('scoreNumber').textContent='0'+(index+1)+' / 04';
   drawRows();listen()
 }
 function commit(){
   s.discoveries[4]=score().progress===4;
   save();drawRows();if(won())listen()
 }
 function pick(j){
   clearPlayback();
   const h=answer()[j];change(h);strike(h,stationList[station].pitch[j]);
   if(selected<0)selected=j;
   else{swap(score(),selected,j);selected=-1}
   commit();
   if(selected>=0)showMessage('Ruta '+(j+1)+' är vald. Tryck på en annan ruta för att byta plats.')
 }
 function input(h){
   if(!active()){
     change(h);strike(h,streetPitch());save();return
   }
   if(won()||station===1||answer().length===4)return;
   // Keep unsounded off-beat replies when a quick player adds several notes.
   if(duet()&&sequence.every(q=>q.reply))playing=null;
   else clearPlayback();
   change(h);
   const j=answer().length;
   strike(h,stationList[station].pitch[station===2?3-j:j]);
   if(!playNote(score(),h)){
     const next=targetRow(station)[j];
     showMessage('Lyssna på ruta '+(station===2?4-j:j+1)+' igen. Prova '+name(next).toLowerCase()+'.',next);
     enqueue(0,station===2?3-j:j,next,beat+.67);
     return
   }
   commit();
   if(duet()){
     const h=response(answer())[j];
     if(h){
       enqueue(0,j,h,Math.max(beat+.56,(sequence[sequence.length-1]?.at||0)+.46));
       sequence[sequence.length-1].reply=true
     }
   }
 }
 function next(){
   if(!won()){
     if(!duet()||answer().length!==4)return;
     clearPlayback();finish(score());commit();return
   }
   const final=score().progress===4;close();
   if(final)book(3);else go()
 }
 function undo(){
   if(won()||station===1)return;
   clearPlayback();answer().pop();commit()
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
       if(won()||duet()&&answer().length===4)next();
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
   const title=stationList.find(a=>a.id===id)?.title||'Museet';
   const label=walk?'Stanna':near===id?(phase===4?'Till museet':'Spela med Piet'):'Gå till '+title;
   const token=phase+label;
   if(oldWay!==token){
     oldWay=token;
     $('scoreNavTitle').textContent=label;
     $('scoreNavPhase').textContent=(phase===4?'Duetten är klar':'Piet Mondrian  /  '+(phase+1)+' av 4');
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
 function draw(g,cam,walk){
   if(active())return;
   const {width:w,height:h}=g.canvas;
   const u=h*cam.projectionMatrix.elements[5]/2/(cam.position.y-.12);
   const x0=w/2,z0=h/2;
   const X=x=>x0+(x-s.x)*u,Z=z=>z0+(z-s.z)*u;
   const target=walk||cityGoal(s);
   const rect=(x,z,a,b,c)=>{g.fillStyle=c;g.fillRect(x-a/2,z-b/2,a,b)};
   const pulse=reduced.matches?0:Math.pow(1-beat%1,3);
   g.save();
   for(const {x,z,h:c,at:t} of street){
     if(beat-t>10)continue;
     g.globalAlpha=.9*(1-(beat-t)/10);
     const d=(.38+.14*pulse)*u;
     rect(X(x),Z(z),d+3,d+3,paper);rect(X(x),Z(z),d,d,color(c))
   }
   g.globalAlpha=1;
   if(echo&&beat-echo.at<1.6){
     const x=X(echo.x),z=Z(echo.z),d=Math.max(u*.6,21);
     if(Math.hypot(x-x0,z-z0)>d*1.6){
       g.globalAlpha=Math.min(1,(1.6-(beat-echo.at))*2);
       rect(x,z,d+7,d+7,paper);rect(x,z,d+3,d+3,ink);
       rect(x,z,d,d,color(echo.h));rect(x,z,d*.45,d*.45,paper);
       rect(x,z-d/2-9,38,16,ink);g.fillStyle=paper;
       g.textAlign='center';g.textBaseline='middle';g.font='bold 10px Arial';
       g.fillText('PIET',x,z-d/2-9);g.globalAlpha=1
     }
   }
   stationList.forEach(({x,z,id,phrase},i)=>{
     const cx=X(x),cy=Z(z),d=Math.max(30,Math.min(64,u*1.14));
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
         g.save();g.translate(q-a/2,cy-a/2);g.scale(a/26,a/26);g.fillStyle=n===2?ink:paper;g.fill(new Path2D(shape[n]));g.restore()
       }
       if(accent)rect(q,cy+d*.59,d-3,4,ink)
     })
   });
   g.globalAlpha=1;
   const [tx,tz]=cityMap[target],dx=tx-s.x,dz=tz-s.z;
   // A compact directional marker follows the player, even off the route.
   if(Math.hypot(dx,dz)>2.5){
     g.save();g.translate(x0,z0);g.rotate(Math.atan2(dx,-dz));
     g.translate(0,-Math.max(41,u*(1.15+.09*pulse)));
     g.beginPath();g.moveTo(-9,6);g.lineTo(0,-6);g.lineTo(9,6);
     g.strokeStyle=paper;g.lineWidth=7;g.stroke();g.strokeStyle=ink;g.lineWidth=3.5;g.stroke();g.restore()
   }
   const a=Math.max(30,u*1.23),b=a*.6,jump=reduced.matches?0:Math.max(0,1-(beat-flashAt)*3);
   rect(x0,z0,a+9+jump*10,b+9+jump*10,paper);
   rect(x0,z0,a+5,b+5,ink);rect(x0,z0,a,b,color(s.hue));
   const d=b*.7;g.translate(x0-d/2,z0-d/2);g.scale(d/26,d/26);
   g.fillStyle=s.hue===2?ink:paper;g.fill(new Path2D(shape[s.hue]));g.restore()
 }
 return {key,open,enter,close,tick,draw,active}
}
