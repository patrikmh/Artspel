import {sleighPose} from './sleighRide.js';
import {fordCamera,crankAt} from './ford.js';
import {crank,hintPath,catches} from './cords.js';
import {winterThrow} from './iceStock.js';
import {winterWatch} from './winterWatch.js';
import {breadTime,breadRun,chapters,clock,loadCart,nextMorning,ready,runs,slot,strike,night} from './winterDay.js';
import {clearView} from './framing.js';
import {Vector3} from 'three';
import {readWinter,firstSnow,winterSites,winterGoal,winterTitles,winterHint,meet,lift,skateStep} from './december.js';

const ice=[[23.87,3.54,4.61],[23.87,4.19,6.12],[23.87,3.54,7.63]];
const viewpoints={
 toy:[2.3,.46,-24.78,3,.04,-21.83],
 pair:[8.03,1.87,-24.58,8,.22,-21.85],
 hunt:[-14.4,2.1,15.77,-13.6,1.17,12.1],
 pieter:[-5.77,1.48,12.8,-7.7,1.16,14.4],
 child:[-15.4,1.68,6.83,-15.6,1.04,4.34],
 supper:[-22.5,1.81,-5.05,-23,1.2,-8],
 hearth:[-3.86,1.66,10.82,-6.08,.82,9.12],
 hunters:[.35,1.76,8.48,-3.04,1.13,5.87],
 horse:[18,1.97,-18.5,20,1,-22.6],
 stock:[4,3.7,-19.2,5,.6,-24.65],
 church:[12,3.8,-22,10,4.58,-36],
 mill:[3.5,2.65,11.45,6.53,4.54,20],
 sluice:[19.76,4.46,10.17,23.5,2,7]
};
export function winterCamera(cam,id,height){
 if(id==='ford')return fordCamera(cam,height);
 let work=viewpoints[id];
 if(id==='wheel'){
   const d=Math.max(3.95,2.24/(cam.aspect*Math.tan(cam.fov*Math.PI/360)));
   const x=23.9-Math.min(6.42,d);
   work=[x,3.31+(23.9-x)*.12,6.12,23.9,3.31,6.12];
 }else if(id==='skate'){
   const scale=Math.max(1,1.04/cam.aspect);
   work=[4,8.7*scale,-7.5+3.26*scale,4,0,-7.5];
 }
 if(!work)return false;
 if(cam.aspect<.82&&['toy','pair','hunt','supper','horse','child','hunters','hearth'].includes(id)){
   const k=Math.max(1,.58/cam.aspect);
   work=work.map((a,i)=>i<3?a+(a-work[i+3])*(k-1):a);
 }
 const [x,y,z,u,v,a]=work;
 const base=['wheel','sluice','skate','toy','pair'].includes(id)?0:id==='hunt'?height(-14,12):height(...winterSites[id]);
 cam.position.set(x,y+base,z);
 cam.lookAt(u,v+base,a);cam.updateMatrixWorld();return true;
}
export function iceTarget(cam,x,y,mask){
 let best=.235,index=-1;
 for(let i=0;i<ice.length;i++){
   if(mask&(1<<i))continue;
   const q=new Vector3(...ice[i]).project(cam);
   const d=Math.hypot((q.x-x)*cam.aspect,(q.y-y)*.77);
   if(d<best){index=i;best=d}
 }
 return index;
}

const p=(english,sv)=>['Pieter',english,sv];
const n=text=>['',text,''];
export function winterWalk({s,lines,panel,show,back,save,note,sound,teleport,restore,near,cam,people,height,obstacles}){
 let focus='';
 const speak=(id,...pages)=>{focus=id;lines(pages)};
 const persist=()=>{
   s.discoveries[3]=!!s.winter.end;
   save();
 };
 function ending(w,who){
   if(!meet(w,who))return;
   persist();back();
   if(who==='child')speak(who,
    ['The boy','You never stand still when I get to the hands.','Du står aldrig still när jag kommer till händerna.'],
    p('How long have you been drawing me?','Hur länge har du ritat av mig?'),
    ['The boy','Every day.','Varje dag.'],
    n('On the hill the stool stands empty. For the first time, snow falls on the paper.'));
   else if(who==='toy')speak(who,
    ['Willem','I made the ears too long.','Jag gjorde öronen för långa.'],
    ['Lise','He needs them. How else will he hear me call from home?','Han behöver dem. Hur ska han annars höra mig när jag ropar hemifrån?'],
    n('She puts the horse in her pocket and takes his hand.'),
    p('I had always put them on opposite shores.','Jag har alltid satt dem på varsin strand.'));
   else if(who==='pair')speak(who,
    ['Anneke','I brought your scarf back.','Jag tog med din halsduk.'],
    ['Pieterkin','It was meant for you.','Den var till dig.'],
    n('The church bell rings. They both stay. Pieter waits until their shadows have grown together.'));
   else if(who==='hunt')speak(who,
    ['Joos','Do you mind coming in with me?','Kan du följa med mig in?'],
    p('What shall I tell them about the hunt?','Vad ska jag säga till dem om jakten?'),
    w.catchAt?['Joos','The truth. Someone saw that my bag was empty.','Sanningen. Någon såg att väskan var tom.']:
    ['Joos','The truth. There is bread enough for you, too.','Sanningen. Det finns bröd så det räcker till dig också.'],
    n('Pieter wipes his boots on the threshold. Inside, somebody pushes back a chair.'));
   else speak(who,
    ['The innkeeper’s wife','He used to cut the crust for me. My teeth, you see.','Han brukade skära av skorpan åt mig. Det är tänderna, förstår du.'],
    n('Pieter breaks the bread. He puts the soft half by her bowl.'),
    p('What was his name?','Vad hette han?'),
    ['The innkeeper’s wife','Jan. I was beginning to think no one would ask.','Jan. Jag började tro att ingen skulle fråga.']);
 }
 function painter(w){
   if(w.end)return speak(w.end,n({
     child:'In the margin of the drawing Pieter has written the boy’s name.',
     supper:'A name has been written beside the empty stool. Jan.',
     pair:'In the margin are two times. The second is crossed out.',
     hunt:'Pieter has drawn a door. It stands ajar.',
     toy:'Lise has drawn a horse beside the name Willem.'
   }[w.end]));
   if(!w.met){
     w.met=true;persist();
     speak('pieter',
       p(w.day>1?'The dogs have found the very same tracks again.':'Three hunters. Eight dogs. A spot of red on the ice.',w.day>1?'Hundarna har hittat precis samma spår igen.':'Tre jägare. Åtta hundar. En röd fläck på isen.'),
       p('I know where everyone belongs. I cannot tell you a single name.','Jag vet var varenda människa hör hemma. Jag kan inte säga ett enda namn.'),
       n('Down on the ice a red coat crosses its own track. Behind the inn sits a boy. In the west somebody is laying a table.'),
       n('Tap the clock to follow one of eight villagers. The sketchbook collects their words. You can also tap anyone who walks past.'));
     return;
   }
   const offers=Object.keys(chapters).filter(key=>ready(w,key));
   if(!offers.length){
     speak('pieter',p('The little one behind the inn keeps looking up here. And I count two bowls at the house to the west.','Den lille bakom värdshuset tittar hela tiden hit upp. Och jag räknar två skålar vid huset i väster.'),n(winterHint(s)));
     return;
   }
   const invitations={child:'Show him the boy’s drawing',supper:'Follow him to the table',toy:'Follow the wooden horse home',pair:'Follow two tracks across the ice',hunt:'Walk home with the hunter'};
   const choices=offers.map(key=>[invitations[key],()=>ending(w,key),'gold']);
   choices.push(['Stay in the valley',back]);
   panel('Who should Pieter meet?','<p>You can show him one person before the day ends. The church bell can wake the same morning again.</p>',choices);
 }
 function reset(){
   const more=watch&&!s.winter.end&&s.winter.minute<night?[['Wait or follow a villager',watch.menu]]:[];
   panel('The same winter morning?','<p>Only you and Pieter remember. Your notes about the villagers stay in the book. The tracks, the charcoal and the bread disappear.</p>',[
     ['Let the bell ring',()=>{
       s.winter=readWinter(nextMorning(s.winter));restore();teleport(...firstSnow);sound.toll();back();persist();
       note('The same three hunters. The same eight dogs. Day '+s.winter.day+'.');
     },'gold'],...more,['Let the day go on',back]]);
 }
 const watch=people?winterWatch({s,panel,show,back,note,save,sound,people,reset}):null;
 const stock=height?winterThrow({s,cam,show,back,note,save,sound,height}):null;
 function pick(x,y){
   let id='',nearest=Infinity;
   for(const a of people()){
     const h=height(a.x,a.z),size=a.id==='daughter'?1.1:1.72;
     const q=new Vector3(a.x,h+size/2,a.z),dist=q.distanceTo(cam.position);
     if(dist>15||dist>=nearest)continue;
     q.project(cam);
     const r=.5/(dist*Math.tan(cam.fov*Math.PI/360));
     if(Math.abs(x-q.x)*cam.aspect<r*.8&&Math.abs(q.y-y)<r*size&&q.z<1&&q.z>-1){
       if(obstacles&&clearView(obstacles(),a.x,a.z,cam.position.x-a.x,cam.position.z-a.z,cam.position.y-h-size/2,3)<.96)continue;
       id=a.id;nearest=dist;
     }
   }
   if(id)watch.quick(id);
   return !!id;
 }
 function load(w){
   const i=slot(w);
   if(i<0)return speak('horse',n('The last runners have left deep tracks in the snow. The driver will be back tomorrow.'));
   function choose(load){
     loadCart(w,load);
     w.branch=load==='lime'?'toy':'supper';
     persist();sound.rustle();
     speak('horse',n((load==='wood'?'Split wood for the oven':'A whole lime branch for the carver')+' · '+clock(runs[i])),n(load==='wood'?'From the sledge you can see all the way to the wheel. The driver stops and listens for the mill.':'Willem has to finish the horse in time for the game. Lise usually stops at one of the pennants.'));
   }
   const current={wood:'The firewood lies in a neat stack.',lime:'The lime branch is still there with its bark on.'};
   panel('The sledge leaves '+clock(runs[i]),'<p>“I only have room for one branch. Shall I split it for the baker? The carver asked me to keep it whole.”</p><p>'+(sleighPose(w.minute).away?'The sledge is out on its round. Put the next load by the gate. ':'')+(current[w.loads[i]]||'An axe leans on the gate.')+'</p>',[
     ['Split it for firewood',()=>choose('wood')],['Keep the lime branch',()=>choose('lime')],['Leave the load alone',back]]);
 }
 function mitten(w){
   if(w.catchAt&&w.hunt)return speak('hunters',n(w.flag&&w.catchAt===570?'With two perch in the bag, Joos is on his way here. He no longer needs to ask for bread.':'The dogs sniff at a shiny fish scale. Joos has something to carry home tonight.'));
   if(w.loaf)return speak('hunters',n(w.loaf==='hunt'?'The baker caught sight of the mitten. The old woman is still waiting for her bread.':'The baker has already chosen the way west. Joos turns his empty bag inside out.'));
   panel('A red mitten','<p>“When I come to the door the dogs always wag their tails. That is the hardest part.”</p><p>Joos glances towards the inn. From the oven you can see the post where the mitten usually hangs.</p>',[
     [w.flag?'Take down the mitten':'Hang up the mitten',()=>{
       w.flag=!w.flag;w.branch='supper';persist();sound.rustle();
       speak('hunters',n(w.flag?'A spot of red shows all the way up to the oven.':'The post stands bare again.'));
     }],['Follow Joos',()=>watch.quick('hunter')],['Look for other tracks',()=>{w.branch='hunt';persist();speak('hunters',n('A few fish scales are caught in a dog’s coat. She pulls towards the footbridge west of the lower pond.'))}],['Move on',back]]);
 }
 function game(w){
   if(w.minute>=960)return speak('stock',n('The game is over. The tracks can still be followed from the shore.'));
   panel('Who is following the game?','<p>At twelve and four the last throw decides where people gather. A yellow pennant and a blue one stand on the ice.</p><p>'+(w.field==='gold'?'The game is drifting towards yellow.':w.field==='blue'?'The game is drifting towards blue.':'Lise counts horses in the snow. A woman holds a blue shawl close around her.')+'</p>',[
     ['Throw the ice stock',stock.startGame,'gold'],['Follow Lise',()=>watch.quick('daughter')],['Follow Anneke',()=>watch.quick('weaver')],['Move on',back]]);
 }
 function interact(id){
   const w=s.winter;
   if(w.skating){stopSkating();return}
   if(!id){note(winterHint(s));return}
   if(w.end&&id!=='church'&&id!=='pieter'){
     const echoes={
       child:w.end==='child'?'The boy keeps his eyes on Pieter while his hand feels its way across the wood.':'A line of charcoal has stuck to the boy’s cheek.',
       supper:w.end==='supper'?'The candle has burned down. They still haven’t finished talking.':w.bread?'The bread has gone cold on the table.':'She straightens the spoon one last time.',
       stock:w.pair?'Two tracks run close together across the ice.':'Only one groove is left on the ice.',
       hunters:w.hunt?'The dogs have gone home.':'The hunter’s dog rests its nose on his boot.',
       horse:'A grain of frost has caught in the mare’s eyelashes.',
       hearth:'The embers shine through the ash.',
       ford:w.repairedAt!=null?'Three floats rock in the current.':'The lines still lie in a knot.',
       wheel:w.mill?'The wheel is still turning.':'A drop hangs from the last icicle.',
       sluice:'The water can be heard through the ice.',
       mill:'From here the village fits in the palm of a hand.',
       moment:'The red coat disappears among the others.'
     };
     return speak(id==='moment'?'skate':id,n(echoes[id]));
   }
   w.seen[id]=true;
   switch(id){
    case 'pieter':painter(w);break;
    case 'hearth':
     if(w.branch==='supper'&&w.mill&&breadRun(w)>=0&&!w.bread&&w.minute<breadTime(w)){
       const left=breadTime(w)-w.minute;
       speak(id,n(left>135?'Katelijne is waiting for the sledge. She has laid a few dry twigs ready in the ash.':left>120?'The wood crackles. A space has been swept in the snow for the sack of flour.':left>60?'The flour has come. The baker turns to the hunters’ path and dries her hands.':w.loaf==='hunt'?'The basket is gone. A lone track turns off towards the hunters’ path.':'Two crumbs in the snow. The tracks go west.'),
        n('With the clock you can follow Katelijne and see where she goes.'));
       break;
     }
     if(!w.charcoal){w.charcoal=true;sound.rustle();speak(id,n('A cold piece of charcoal comes loose from the ash. Behind the house there is a stubborn scraping.'))}
     else speak(id,n('The woman holds both hands over the fire. It smells of wet wool.'));
     break;
    case 'child':
     w.branch='child';
     if(!w.figureEight)speak(id,['The boy','How did she cross her own tracks without stopping?','Hur korsade hon sina egna spår utan att stanna?'],n('He twirls his finger twice in the air and points to the red coat on the upper pond.'));
     else if(!w.charcoal)speak(id,['The boy','I wore the last piece down to my nail. They burn so much good wood on the other side.','Den sista biten tog slut vid nageln. De bränner så mycket fint trä på andra sidan.']);
     else{
       w.coal=true;
       speak(id,['The boy','I can draw the whole village from memory. It is the man on the hill I need to see.','Jag kan rita hela byn ur minnet. Det är mannen på höjden jag måste se.'],
        n('The charcoal lines follow the way back to the man above the inn.'));
     }
     break;
    case 'supper':
     w.branch='supper';
     if((w.minute>475&&w.minute<686||w.minute>795&&w.minute<945&&!(w.loaf==='supper'&&breadTime(w)===780))&&!w.bread){
       speak(id,n(w.minute<686?'Both chairs are empty. A track leads from the table to the church. With the clock I can follow Margriet.':'Margriet’s tracks lead to the drawing board. She has laid a clean cloth over the bowls.'),n(w.mill?'The mill wheel is turning. Will Katelijne come this way today?':'A flour sack hangs upside down to dry. You can hear the water over by the mill, but the wheel is silent.'));
     }else if(!w.mill)speak(id,['The innkeeper’s wife','Two bowls, no bread. I used to hear the wheel from here.','Two bowls, no bread. I used to hear the wheel all the way from here.'],n('Beyond the pond is a watermill. The stream is running but the mill is silent.'));
     else if(w.loaf==='hunt')speak(id,n('The baker saw something red by the path. The widow straightens a spoon at the empty place.'));
     else if(w.loaf!=='supper'||w.minute<breadTime(w))speak(id,n(breadRun(w)>=0?'The widow is waiting. Follow Katelijne from the clock to see where she goes.':slot(w)<0?'The last sledge has gone. Tomorrow we can try to get wood and flour to the oven in time.':'The wheel is turning. The widow points to the sledge by the lower pond. “What good is flour if the oven is cold?”'));
     else{
       w.bread=true;
       speak(id,['The innkeeper’s wife','I have not sat down to eat with anyone since he died.','I have not sat at a table with anyone since he died.'],
        n('She breaks the fresh bread in two and looks up at the hill.'));
     }
     break;
    case 'moment':
     w.track=0;w.skating=true;restore();
     note('Follow the red coat’s figure eight. Skate through the bright rings with the stick, the keys, or by tapping the ice.',4200);
     break;
    case 'ford':
     w.branch='hunt';
     if(w.repairedAt==null){
       focus=id;show('frost');hints=0;
       sheet.hidden=false;tools.hidden=false;leave.hidden=true;
       caption.textContent='Turn the fish towards the brass loops. Tap the winches or use 1, 2 and 3.';
     }else{
       const who=w.catchAt&&w.hunt?'hunter':'fisher';
       panel('Three floats','<p>'+(w.catchAt?(w.hunt?'Two perch are in Joos’s bag.':'The footprints turn away from the water.'):w.minute<915?'Pieterkin checks the net at 09.30 and 15.15.':'He has already gone home for the day.')+'</p>',[
         [who==='hunter'?'Follow Joos':'Follow Pieterkin',()=>watch.quick(who)],['Move on',back]]);
     }
     break;
    case 'wheel':
     if(w.mill)speak(id,n('The water falls from paddle to paddle. Tracks lead from the mill to the fire.'));
     else if(w.cracks===7)speak(id,n('The wheel is free. The hatch by the stone bridge still holds the water back.'));
     else{
       w.branch='supper';focus=id;show('frost');
       tools.hidden=true;leave.hidden=false;sheet.hidden=false;caption.textContent='Which lump weighs most on the wheel? Strike the ice or use 1, 2 and 3.';
     }
     break;
    case 'sluice':
     if(lift(w)){
       sound.portal();w.branch='supper';
       speak(id,n('The hatch gives. The axle creaks. The miller waves to a boy who has been waiting with a sack.'),n('Half an hour after the sledge the miller sets off with his sack. The oven needs dry wood when he gets there.'));
     }else if(w.mill)speak(id,n('The steady beat of the wheel is heard across both ponds.'));
     else{w.branch='supper';speak(id,n('The handle springs back. Three lumps of ice are stuck between the paddles.'))}
     break;
    case 'hunters':mitten(w);break;
    case 'stock':game(w);break;
    case 'horse':load(w);break;
    case 'mill':speak(id,n('The wind is hard up here. Down by the stream you can see the other wheel by the stone bridge.'),n('The miller has carved three lines in the rail. Then two. Last, a single line.'));break;
    case 'church':reset();break;
    default:return;
   }
   persist();
 }
 function stopSkating(){
   const w=s.winter;
   w.skating=false;w.track=w.figureEight?8:0;restore();persist();
 }
 function move(){
   const w=s.winter;
   if(!w.skating)return;
   if(skateStep(w,s.x,s.z)){
     sound.rustle();
     if(!w.skating){
       sound.portal();restore();persist();
       note('The figure eight is still in the ice. The boy behind the inn tries to copy it.',4900);
     }
   }else if(Math.hypot((s.x-4)/8.71,(s.z+7.5)/5.91)>1.05){
     stopSkating();note('You left the ice. Start again in the middle of the pond.');
   }
 }
 const sheet=document.createElement('div'),caption=document.createElement('span'),leave=document.createElement('button');
 Object.assign(sheet.style,{position:'fixed',inset:'0',zIndex:'22',touchAction:'none',cursor:'crosshair',
  background:'linear-gradient(180deg,#17211ba6,transparent 19%,transparent 80%,#17181688)',textAlign:'center',color:'#fff6db',padding:'var(--t) 16px',font:'500 clamp(17px,2.6vw,23px)/1.2 Ink, Georgia, serif'});
 leave.textContent='Go back';leave.className='thin';
 Object.assign(leave.style,{position:'absolute',bottom:'var(--b)',left:'50%',transform:'translateX(-50%)',minWidth:'150px'});
 const tools=document.createElement('nav');
 Object.assign(tools.style,{position:'absolute',bottom:'var(--b)',left:'2%',width:'96%'});
 const options=[['Undo','undo'],['Start over','reset'],['Clue','hint'],['Back','exit']];
 let hints=0;
 for(const [text,action] of options){
   const b=document.createElement('button');b.textContent=text;b.className='thin';
   Object.assign(b.style,{fontSize:'clamp(12px,3.6vw,16px)',padding:'0 2.1vw',margin:'2px',background:'#211c15cc',color:'#fff4d6',border:'1px solid #d5bd85a3',minWidth:'0'});
   b.onclick=()=>{b.blur?.();turn(action)};
   tools.append(b);
 }
 tools.hidden=true;
 sheet.hidden=true;sheet.append(caption,leave,tools);document.body.appendChild(sheet);
 function close(){sheet.hidden=true;back()}
 function turn(i){
   const w=s.winter;
   if(i==='exit')return close();
   if(i==='hint'){
     const next=hintPath(w.dials);
     caption.textContent=[
       'The white nose should rest in the golden loop. Watch the wheel beside it as you turn.',
       'The outer ones pull the middle with them. The middle pulls both outer ones the opposite way.',
       'Try '+['left winch','the middle winch','right winch'][next[0]]+'. At least '+next.length+' moves.'
     ][Math.min(2,hints++)];return;
   }
   if(!crank(w,i))return;
   persist();sound.rustle();
   if(w.repairedAt!=null){
     sound.portal();
     const time=catches.find(m=>m>w.minute);
     caption.textContent=time?'The floats rise. Pieterkin comes by '+clock(time)+'.':'The floats rise. Both rounds are already over for today.';
     tools.hidden=true;leave.hidden=false;
   }else caption.textContent=i==='reset'?'The lines are back where they started.':'Follow the lines. Which winches are pulled along when you turn another?';
 }
 function knock(i){
   if(focus==='ford')return turn(i);
   const result=strike(s.winter,i);
   if(result==='empty'){caption.textContent='Follow the bright streaks of ice above the axle.';return}
   if(result==='slip'){
     sound.crack();persist();
     caption.textContent=s.winter.tries>1?'Count the long icicles. Start with the most.':'The ice sets again. Where do the longest icicles hang closest?';return
   }
   sound.crack();persist();
   if(s.winter.cracks===7){close();note('The wheel is free. Lift the red handle by the stone bridge.',4500)}
   else caption.textContent=s.winter.cracks===1||s.winter.cracks===2||s.winter.cracks===4?'Two lumps of ice left.':'One last lump of ice.';
 }
 leave.onclick=close;
 sheet.onpointerdown=e=>{
   if(e.target===leave||e.target===tools||e.target?.closest?.('button'))return;
   const u=2*e.clientX/innerWidth-1,v=1-2*e.clientY/innerHeight;
   knock(focus==='ford'?crankAt(cam,u,v,height):iceTarget(cam,u,v,s.winter.cracks))
 };
 function key(e){
   if(e.repeat)return;
   if(e.code==='Escape')close();
   else if(focus==='ford'&&!tools.hidden&&['KeyH','KeyR','KeyU'].includes(e.code))turn(({KeyH:'hint',KeyR:'reset',KeyU:'undo'})[e.code]);
   else if(/^(Digit|Numpad)[1-3]$/.test(e.code))knock(+e.code.slice(-1)-1);
 }
 function guide(walk,pathButton,visible){
   const id=walk||winterGoal(s),w=s.winter;
   const hidden=!visible||!!w.skating||(!walk&&(near(s)===id||s.noGuide||id==='gate'));
   if(pathButton.hidden!==hidden)pathButton.hidden=hidden;
   if(hidden)return;
   const action=walk?'Stay':'Walk there',title=winterTitles[id];
   const label=(id,value)=>{
     const node=document.getElementById(id);
     if(node.textContent!==value)node.textContent=value;
   };
   label('pathTitle',title);
   label('pathAction',action);
   pathButton.classList.toggle('walking',!!walk);
   const caption=walk?action:'Go to '+title;
   if(pathButton.getAttribute('aria-label')!==caption)pathButton.setAttribute('aria-label',caption);
   const [x,z]=winterSites[id];
   label('pathRange',Math.ceil(Math.hypot(x-s.x,z-s.z))+' m');
 }
 return {watch,stock,pick,interact,key,guide,move,stopSkating,get focus(){return focus}};
}
