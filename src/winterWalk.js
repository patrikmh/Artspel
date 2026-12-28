import {Vector3} from 'three';
import {readWinter,firstSnow,winterSites,winterGoal,winterTitles,winterHint,chip,meet,lift,skateStep} from './december.js';

const ice=[[23.87,3.54,4.61],[23.87,4.19,6.12],[23.87,3.54,7.63]];
const viewpoints={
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
 if(cam.aspect<.82&&['supper','horse','child','hunters','hearth'].includes(id)){
   const k=Math.max(1,.58/cam.aspect);
   work=work.map((a,i)=>i<3?a+(a-work[i+3])*(k-1):a);
 }
 const [x,y,z,u,v,a]=work;
 const base=['wheel','sluice','skate'].includes(id)?0:height(...winterSites[id]);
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
export function winterWalk({s,lines,panel,show,back,save,note,sound,teleport,restore,near,cam}){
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
    ['Pojken','You never stand still when I get to the hands.','Du står aldrig still när jag kommer till händerna.'],
    p('How long have you been drawing me?','Hur länge har du ritat av mig?'),
    ['Pojken','Every day.','Varje dag.'],
    n('På höjden står pallen tom. För första gången faller det snö över papperet.'));
   else speak(who,
    ['Värdinnan','He used to cut the crust for me. My teeth, you see.','Han brukade skära av skorpan åt mig. Det är tänderna, förstår du.'],
    n('Pieter bryter brödet. Han lägger den mjuka halvan vid hennes skål.'),
    p('What was his name?','Vad hette han?'),
    ['Värdinnan','Jan. I was beginning to think no one would ask.','Jan. Jag började tro att ingen skulle fråga.']);
 }
 function painter(w){
   if(w.end)return speak(w.end,n(w.end==='child'?'I kanten av teckningen har Pieter skrivit pojkens namn.':'Ett namn har skrivits dit bredvid den tomma pallen. Jan.'));
   if(!w.met){
     w.met=true;persist();
     speak('pieter',
       p(w.day>1?'The dogs have found the very same tracks again.':'Three hunters. Eight dogs. A spot of red on the ice.',w.day>1?'Hundarna har hittat precis samma spår igen.':'Tre jägare. Åtta hundar. En röd fläck på isen.'),
       p('I know where everyone belongs. I cannot tell you a single name.','Jag vet var varenda människa hör hemma. Jag kan inte säga ett enda namn.'),
       n('Nere på isen korsar en röd kappa sitt eget spår. Bakom värdshuset sitter en pojke. Västerut dukar någon ett bord.'));
     return;
   }
   if(!w.coal&&!w.bread)return speak('pieter',p('The little one behind the inn keeps looking up here. And I count two bowls at the house to the west.','Den lille bakom värdshuset tittar hela tiden hit upp. Och jag räknar två skålar vid huset i väster.'));
   const choices=[];
   if(w.coal)choices.push(['Visa honom pojkens teckning',()=>ending(w,'child'),'gold']);
   if(w.bread)choices.push(['Följ honom till bordet',()=>ending(w,'supper'),'gold']);
   choices.push(['Stanna kvar i dalen',back]);
   panel('Vem ska Pieter möta?','<p>Du kan visa honom en människa innan dagen tar slut. Kyrkklockan kan väcka samma morgon igen.</p>',choices);
 }
 function interact(id){
   const w=s.winter;
   if(w.skating){stopSkating();return}
   if(!id){note(winterHint(s));return}
   w.seen[id]=true;
   switch(id){
    case 'pieter':painter(w);break;
    case 'hearth':
     if(!w.charcoal){w.charcoal=true;sound.rustle();speak(id,n('En kall kolbit lossnar ur askan. På baksidan av huset hörs ett envist skrapande.'))}
     else speak(id,n('Kvinnan håller båda händerna över elden. Det luktar vått ylle.'));
     break;
    case 'child':
     if(!w.end)w.branch='child';
     if(w.end==='child')speak(id,n('Pojken håller kvar blicken på Pieter medan handen letar sig fram över träet.'));
     else if(!w.charcoal)speak(id,['Pojken','I wore the last piece down to my nail. They burn so much good wood on the other side.','Den sista biten tog slut vid nageln. De bränner så mycket fint trä på andra sidan.']);
     else{
       w.coal=true;
       speak(id,['Pojken','I can draw the whole village from memory. It is the man on the hill I need to see.','Jag kan rita hela byn ur minnet. Det är mannen på höjden jag måste se.'],
        n(w.end?'Pojken tecknar vidare. Kyrkklockan kan ge oss en ny morgon.':'Kolstrecken följer vägen tillbaka till mannen ovanför värdshuset.'));
     }
     break;
    case 'supper':
     if(!w.end)w.branch='supper';
     if(w.end==='supper')speak(id,n('Ljuset har brunnit ner. De har ännu inte slutat prata.'));
     else if(!w.mill)speak(id,['Värdinnan','Two bowls, no bread. I used to hear the wheel from here.','Två skålar, inget bröd. Förr kunde jag höra hjulet ända hit.'],n('Bortom dammen ligger en vattenkvarn. Bäcken rinner men kvarnen är tyst.'));
     else{
       w.bread=true;
       speak(id,['Värdinnan','I have not sat down to eat with anyone since he died.','Jag har inte suttit till bords med någon sedan han dog.'],
        n(w.end?'Hon lägger undan en bit bröd till i morgon.':'Hon delar det nybakade brödet i två delar och ser upp mot höjden.'));
     }
     break;
    case 'moment':
     w.track=0;w.skating=true;restore();
     note('Följ den röda kappans åtta. Åk genom de ljusa ringarna med spaken, tangenterna eller tryck på isen.',4200);
     break;
    case 'wheel':
     if(w.mill)speak(id,n('Vattnet faller från skovel till skovel. På andra sidan dalen bryts ett bröd.'));
     else if(w.cracks===7)speak(id,n('Hjulet är fritt. Luckan vid stenbron håller ännu kvar vattnet.'));
     else{
       w.branch='supper';focus=id;show('frost');
       sheet.hidden=false;caption.textContent='Knacka loss isen från hjulet. Tryck på istapparna eller använd 1, 2 och 3.';
     }
     break;
    case 'sluice':
     if(lift(w)){
       sound.portal();w.branch='supper';
       speak(id,n('Luckan ger efter. Axeln knakar. Mjölnaren vinkar åt en pojke som väntat med en säck.'),n('Vid bordet i väster finns två skålar. Nu kan det också finnas bröd.'));
     }else if(w.mill)speak(id,n('Hjulets jämna slag hörs över båda dammarna.'));
     else{w.branch='supper';speak(id,n('Handtaget fjädrar tillbaka. Mellan skovlarna sitter tre klungor av is.'))}
     break;
    case 'hunters':speak(id,['Jägaren','When I reach the door the dogs always wag their tails. That is the hardest part.','När jag kommer till dörren viftar hundarna alltid på svansen. Det är det svåraste.']);break;
    case 'stock':speak(id,n('En isstock slår mot en annan. Den första blir stående. Den andra glider vidare i dess ställe.'));break;
    case 'horse':speak(id,n('Rimfrosten smälter under hästens näsborrar. Två medar har skurit vägen ända från byn.'));break;
    case 'mill':speak(id,n('Här uppe är vinden hård. Nere vid bäcken syns det andra hjulet vid stenbron.'));break;
    case 'church':
     panel('Samma vintermorgon?','<p>När klockan slår börjar dagen om. Bara du och Pieter minns det som hände. Spåren, kolet och brödet försvinner.</p>',[
       ['Låt klockan slå',()=>{
        s.winter=readWinter({day:w.day+1});restore();teleport(...firstSnow);sound.toll();back();persist();
        note('Samma tre jägare. Samma åtta hundar. Dag '+s.winter.day+'.');
       },'gold'],['Låt dagen fortsätta',back]]);
     break;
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
       note('Åttan ligger kvar i isen. Pojken bakom värdshuset försöker rita av den.',4900);
     }
   }else if(Math.hypot((s.x-4)/8.71,(s.z+7.5)/5.91)>1.05){
     stopSkating();note('Du lämnade isen. Börja ett nytt åk mitt på dammen.');
   }
 }
 const sheet=document.createElement('div'),caption=document.createElement('span'),leave=document.createElement('button');
 Object.assign(sheet.style,{position:'fixed',inset:'0',zIndex:'22',touchAction:'none',cursor:'crosshair',
  background:'linear-gradient(180deg,#17211ba6,transparent 19%,transparent 80%,#17181688)',textAlign:'center',color:'#fff6db',padding:'var(--t) 16px',font:'500 clamp(17px,2.6vw,23px)/1.2 Ink, Georgia, serif'});
 leave.textContent='Gå tillbaka';leave.className='thin';
 Object.assign(leave.style,{position:'absolute',bottom:'var(--b)',left:'50%',transform:'translateX(-50%)',minWidth:'150px'});
 sheet.hidden=true;sheet.append(caption,leave);document.body.appendChild(sheet);
 function close(){sheet.hidden=true;back()}
 function knock(i){
   if(!chip(s.winter,i)){caption.textContent='Följ de ljusa strimmorna av is ovanför axeln.';return}
   sound.crack();persist();
   if(s.winter.cracks===7){close();note('Hjulet är fritt. Lyft det röda handtaget vid stenbron.',4500)}
   else caption.textContent=s.winter.cracks===1||s.winter.cracks===2||s.winter.cracks===4?'Två isfästen kvar.':'Ett sista isfäste.';
 }
 leave.onclick=close;
 sheet.onpointerdown=e=>{
   if(e.target!==leave)knock(iceTarget(cam,2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight,s.winter.cracks))
 };
 function key(e){
   if(e.repeat)return;
   if(e.code==='Escape')close();
   else if(/^(Digit|Numpad)[1-3]$/.test(e.code))knock(+e.code.slice(-1)-1);
 }
 function guide(walk,pathButton,visible){
   const id=walk||winterGoal(s),w=s.winter;
   const hidden=!visible||!!w.skating||(!walk&&(near(s)===id||s.noGuide||id==='gate'));
   if(pathButton.hidden!==hidden)pathButton.hidden=hidden;
   if(hidden)return;
   const action=walk?'Stanna':'Gå dit',title=winterTitles[id];
   const label=(id,value)=>{
     const node=document.getElementById(id);
     if(node.textContent!==value)node.textContent=value;
   };
   label('pathTitle',title);
   label('pathAction',action);
   pathButton.classList.toggle('walking',!!walk);
   const caption=walk?action:'Gå till '+title;
   if(pathButton.getAttribute('aria-label')!==caption)pathButton.setAttribute('aria-label',caption);
   const [x,z]=winterSites[id];
   label('pathRange',Math.ceil(Math.hypot(x-s.x,z-s.z))+' m');
 }
 return {interact,key,guide,move,stopSkating,get focus(){return focus}};
}
