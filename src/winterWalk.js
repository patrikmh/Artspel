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
    ['Pojken','You never stand still when I get to the hands.','Du står aldrig still när jag kommer till händerna.'],
    p('How long have you been drawing me?','Hur länge har du ritat av mig?'),
    ['Pojken','Every day.','Varje dag.'],
    n('På höjden står pallen tom. För första gången faller det snö över papperet.'));
   else if(who==='toy')speak(who,
    ['Willem','I made the ears too long.','Jag gjorde öronen för långa.'],
    ['Lise','He needs them. How else will he hear me call from home?','Han behöver dem. Hur ska han annars höra mig när jag ropar hemifrån?'],
    n('Hon lägger hästen i sin ficka och tar hans hand.'),
    p('I had always put them on opposite shores.','Jag har alltid satt dem på varsin strand.'));
   else if(who==='pair')speak(who,
    ['Anneke','I brought your scarf back.','Jag tog med din halsduk.'],
    ['Pieterkin','It was meant for you.','Den var till dig.'],
    n('Kyrkan slår. Båda står kvar. Pieter väntar tills deras skuggor har vuxit ihop.'));
   else if(who==='hunt')speak(who,
    ['Joos','Do you mind coming in with me?','Kan du följa med mig in?'],
    p('What shall I tell them about the hunt?','Vad ska jag säga till dem om jakten?'),
    w.catchAt?['Joos','The truth. Someone saw that my bag was empty.','Sanningen. Någon såg att väskan var tom.']:
    ['Joos','The truth. There is bread enough for you, too.','Sanningen. Det finns bröd så det räcker till dig också.'],
    n('Pieter torkar av sina stövlar på tröskeln. Inifrån hörs någon skjuta undan en stol.'));
   else speak(who,
    ['Värdinnan','He used to cut the crust for me. My teeth, you see.','Han brukade skära av skorpan åt mig. Det är tänderna, förstår du.'],
    n('Pieter bryter brödet. Han lägger den mjuka halvan vid hennes skål.'),
    p('What was his name?','Vad hette han?'),
    ['Värdinnan','Jan. I was beginning to think no one would ask.','Jan. Jag började tro att ingen skulle fråga.']);
 }
 function painter(w){
   if(w.end)return speak(w.end,n({
     child:'I kanten av teckningen har Pieter skrivit pojkens namn.',
     supper:'Ett namn har skrivits dit bredvid den tomma pallen. Jan.',
     pair:'I kanten står två klockslag. Det andra är överstruket.',
     hunt:'Pieter har ritat en dörr. Den står på glänt.',
     toy:'Lise har ritat dit en häst bredvid namnet Willem.'
   }[w.end]));
   if(!w.met){
     w.met=true;persist();
     speak('pieter',
       p(w.day>1?'The dogs have found the very same tracks again.':'Three hunters. Eight dogs. A spot of red on the ice.',w.day>1?'Hundarna har hittat precis samma spår igen.':'Tre jägare. Åtta hundar. En röd fläck på isen.'),
       p('I know where everyone belongs. I cannot tell you a single name.','Jag vet var varenda människa hör hemma. Jag kan inte säga ett enda namn.'),
       n('Nere på isen korsar en röd kappa sitt eget spår. Bakom värdshuset sitter en pojke. Västerut dukar någon ett bord.'),
       n('Tryck på klockan för att följa en av åtta bybor. I skissboken samlar du deras ord. Du kan också trycka direkt på någon som går förbi.'));
     return;
   }
   const offers=Object.keys(chapters).filter(key=>ready(w,key));
   if(!offers.length){
     speak('pieter',p('The little one behind the inn keeps looking up here. And I count two bowls at the house to the west.','Den lille bakom värdshuset tittar hela tiden hit upp. Och jag räknar två skålar vid huset i väster.'),n(winterHint(s)));
     return;
   }
   const invitations={child:'Visa honom pojkens teckning',supper:'Följ honom till bordet',toy:'Följ trähästen hem',pair:'Följ två spår över isen',hunt:'Gå hem med jägaren'};
   const choices=offers.map(key=>[invitations[key],()=>ending(w,key),'gold']);
   choices.push(['Stanna kvar i dalen',back]);
   panel('Vem ska Pieter möta?','<p>Du kan visa honom en människa innan dagen tar slut. Kyrkklockan kan väcka samma morgon igen.</p>',choices);
 }
 function reset(){
   const more=watch&&!s.winter.end&&s.winter.minute<night?[['Vänta eller följ en bybo',watch.menu]]:[];
   panel('Samma vintermorgon?','<p>Bara du och Pieter minns. Anteckningarna om byborna finns kvar i boken. Spåren, kolet och brödet försvinner.</p>',[
     ['Låt klockan slå',()=>{
       s.winter=readWinter(nextMorning(s.winter));restore();teleport(...firstSnow);sound.toll();back();persist();
       note('Samma tre jägare. Samma åtta hundar. Dag '+s.winter.day+'.');
     },'gold'],...more,['Låt dagen fortsätta',back]]);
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
   if(i<0)return speak('horse',n('De sista medarna har lämnat djupa spår i snön. Kusken kommer tillbaka i morgon.'));
   function choose(load){
     loadCart(w,load);
     w.branch=load==='lime'?'toy':'supper';
     persist();sound.rustle();
     speak('horse',n((load==='wood'?'Kluven ved till ugnen':'En hel lindgren till snidaren')+' · '+clock(runs[i])),n(load==='wood'?'Från släden ser man ända bort till hjulet. Kusken stannar till och lyssnar efter kvarnen.':'Willem måste hinna göra hästen färdig till spelet. Lise brukar stanna till vid någon av vimplarna.'));
   }
   const current={wood:'Vedträna ligger i en prydlig trave.',lime:'Lindgrenen ligger kvar med barken på.'};
   panel('Släden går '+clock(runs[i]),'<p>”Jag har bara plats för en gren. Ska jag klyva den åt bagerskan? Snidaren bad mig spara den hel.”</p><p>'+(sleighPose(w.minute).away?'Släden är ute på sin runda. Lägg nästa lass vid bommen. ':'')+(current[w.loads[i]]||'En yxa vilar mot bommen.')+'</p>',[
     ['Klyv till ved',()=>choose('wood')],['Spara lindgrenen',()=>choose('lime')],['Låt lasset vara',back]]);
 }
 function mitten(w){
   if(w.catchAt&&w.hunt)return speak('hunters',n(w.flag&&w.catchAt===570?'Med två abborrar i väskan är Joos på väg hit. Han behöver inte längre be om bröd.':'Hundarna nosar på ett blankt fiskfjäll. Joos har något att bära hem i kväll.'));
   if(w.loaf)return speak('hunters',n(w.loaf==='hunt'?'Bagerskan fick syn på vanten. Den gamla kvinnan väntar fortfarande på sitt bröd.':'Bagerskan har redan valt vägen västerut. Joos vänder på den tomma väskan.'));
   panel('En röd vante','<p>”När jag kommer till dörren viftar hundarna alltid på svansen. Det är det svåraste.”</p><p>Joos sneglar mot värdshuset. Från ugnen syns stolpen där vanten brukar hänga.</p>',[
     [w.flag?'Ta ner vanten':'Häng upp vanten',()=>{
       w.flag=!w.flag;w.branch='supper';persist();sound.rustle();
       speak('hunters',n(w.flag?'En röd fläck syns ända upp till ugnen.':'Stolpen står bar igen.'));
     }],['Följ Joos',()=>watch.quick('hunter')],['Se efter andra spår',()=>{w.branch='hunt';persist();speak('hunters',n('Ett par fiskfjäll har fastnat i en hunds päls. Hon drar mot spången väster om nedre dammen.'))}],['Gå vidare',back]]);
 }
 function game(w){
   if(w.minute>=960)return speak('stock',n('Spelet är slut. Spåren går fortfarande att följa från stranden.'));
   panel('Vem följer spelet?','<p>Vid tolv och fyra bestämmer det sista kastet var folk samlas. På isen står en gul vimpel och en blå.</p><p>'+(w.field==='gold'?'Spelet drar åt gult.':w.field==='blue'?'Spelet drar åt blått.':'Lise räknar hästar i snön. En kvinna håller en blå schal tätt intill sig.')+'</p>',[
     ['Kasta isstock',stock.startGame,'gold'],['Följ Lise',()=>watch.quick('daughter')],['Följ Anneke',()=>watch.quick('weaver')],['Gå vidare',back]]);
 }
 function interact(id){
   const w=s.winter;
   if(w.skating){stopSkating();return}
   if(!id){note(winterHint(s));return}
   if(w.end&&id!=='church'&&id!=='pieter'){
     const echoes={
       child:w.end==='child'?'Pojken håller kvar blicken på Pieter medan handen letar sig fram över träet.':'Ett kolstreck har fastnat på pojkens kind.',
       supper:w.end==='supper'?'Ljuset har brunnit ner. De har ännu inte slutat prata.':w.bread?'Brödet har kallnat på bordet.':'Hon lägger skeden till rätta en sista gång.',
       stock:w.pair?'Två spår går tätt intill varandra över isen.':'Bara en skåra återstår på isen.',
       hunters:w.hunt?'Hundarna har tagit vägen hem.':'Jägarens hund vilar nosen på hans stövel.',
       horse:'Ett korn rimfrost har fastnat i stoets ögonfransar.',
       hearth:'Glöden lyser genom askan.',
       ford:w.repairedAt!=null?'Tre flöten vaggar i strömmen.':'Linorna ligger kvar i en knut.',
       wheel:w.mill?'Hjulet går fortfarande.':'En droppe hänger under den sista istappen.',
       sluice:'Vattnet hörs genom isen.',
       mill:'Byn ryms i en handflata härifrån.',
       moment:'Den röda kappan försvinner bland de andra.'
     };
     return speak(id==='moment'?'skate':id,n(echoes[id]));
   }
   w.seen[id]=true;
   switch(id){
    case 'pieter':painter(w);break;
    case 'hearth':
     if(w.branch==='supper'&&w.mill&&breadRun(w)>=0&&!w.bread&&w.minute<breadTime(w)){
       const left=breadTime(w)-w.minute;
       speak(id,n(left>135?'Katelijne väntar på släden. Hon har lagt några torra kvistar till rätta i askan.':left>120?'Veden sprakar. En plats i snön har sopats ren för mjölsäcken.':left>60?'Mjölet har kommit. Bagerskan vänder sig mot jägarstigen och torkar av händerna.':w.loaf==='hunt'?'Korgen är borta. Ett ensamt spår viker av mot jägarstigen.':'Två smulor i snön. Spåren går västerut.'),
        n('Med klockan kan du följa Katelijne och se vart hon går.'));
       break;
     }
     if(!w.charcoal){w.charcoal=true;sound.rustle();speak(id,n('En kall kolbit lossnar ur askan. På baksidan av huset hörs ett envist skrapande.'))}
     else speak(id,n('Kvinnan håller båda händerna över elden. Det luktar vått ylle.'));
     break;
    case 'child':
     w.branch='child';
     if(!w.figureEight)speak(id,['Pojken','How did she cross her own tracks without stopping?','Hur korsade hon sina egna spår utan att stanna?'],n('Han snurrar fingret två varv i luften och pekar mot den röda kappan på övre dammen.'));
     else if(!w.charcoal)speak(id,['Pojken','I wore the last piece down to my nail. They burn so much good wood on the other side.','Den sista biten tog slut vid nageln. De bränner så mycket fint trä på andra sidan.']);
     else{
       w.coal=true;
       speak(id,['Pojken','I can draw the whole village from memory. It is the man on the hill I need to see.','Jag kan rita hela byn ur minnet. Det är mannen på höjden jag måste se.'],
        n('Kolstrecken följer vägen tillbaka till mannen ovanför värdshuset.'));
     }
     break;
    case 'supper':
     w.branch='supper';
     if((w.minute>475&&w.minute<686||w.minute>795&&w.minute<945&&!(w.loaf==='supper'&&breadTime(w)===780))&&!w.bread){
       speak(id,n(w.minute<686?'Båda stolarna står tomma. Ett spår går från bordet mot kyrkan. Med klockan kan jag följa Margriet.':'Margriets spår leder till ritbrädan. Hon har lagt en ren duk över skålarna.'),n(w.mill?'Kvarnhjulet går. Kommer Katelijne den här vägen i dag?':'En mjölsäck hänger upp och ned på tork. Vattnet hörs borta vid kvarnen, men hjulet är tyst.'));
     }else if(!w.mill)speak(id,['Värdinnan','Two bowls, no bread. I used to hear the wheel from here.','Två skålar, inget bröd. Förr kunde jag höra hjulet ända hit.'],n('Bortom dammen ligger en vattenkvarn. Bäcken rinner men kvarnen är tyst.'));
     else if(w.loaf==='hunt')speak(id,n('Bagerskan såg något rött vid stigen. Änkan rätar till en sked vid den tomma platsen.'));
     else if(w.loaf!=='supper'||w.minute<breadTime(w))speak(id,n(breadRun(w)>=0?'Änkan väntar. Följ Katelijne via klockan för att se vart hon tar vägen.':slot(w)<0?'Sista släden har gått. I morgon får vi pröva att få ved och mjöl till ugnen i tid.':'Hjulet går. Änkan pekar mot släden borta vid nedre dammen. ”Vad hjälper det med mjöl om ugnen är kall?”'));
     else{
       w.bread=true;
       speak(id,['Värdinnan','I have not sat down to eat with anyone since he died.','Jag har inte suttit till bords med någon sedan han dog.'],
        n('Hon delar det nybakade brödet i två delar och ser upp mot höjden.'));
     }
     break;
    case 'moment':
     w.track=0;w.skating=true;restore();
     note('Följ den röda kappans åtta. Åk genom de ljusa ringarna med spaken, tangenterna eller tryck på isen.',4200);
     break;
    case 'ford':
     w.branch='hunt';
     if(w.repairedAt==null){
       focus=id;show('frost');hints=0;
       sheet.hidden=false;tools.hidden=false;leave.hidden=true;
       caption.textContent='Vrid fiskarna mot byglarna av mässing. Tryck på vindorna eller använd 1, 2 och 3.';
     }else{
       const who=w.catchAt&&w.hunt?'hunter':'fisher';
       panel('Tre flöten','<p>'+(w.catchAt?(w.hunt?'Två abborrar ligger i Joos väska.':'Fotspåren viker av från vattnet.'):w.minute<915?'Pieterkin vittjar nätet 09.30 och 15.15.':'Han har redan gått hem för dagen.')+'</p>',[
         [who==='hunter'?'Följ Joos':'Följ Pieterkin',()=>watch.quick(who)],['Gå vidare',back]]);
     }
     break;
    case 'wheel':
     if(w.mill)speak(id,n('Vattnet faller från skovel till skovel. Från kvarnen går spår mot elden.'));
     else if(w.cracks===7)speak(id,n('Hjulet är fritt. Luckan vid stenbron håller ännu kvar vattnet.'));
     else{
       w.branch='supper';focus=id;show('frost');
       tools.hidden=true;leave.hidden=false;sheet.hidden=false;caption.textContent='Vilket fäste tynger hjulet mest? Slå på isen eller använd 1, 2 och 3.';
     }
     break;
    case 'sluice':
     if(lift(w)){
       sound.portal();w.branch='supper';
       speak(id,n('Luckan ger efter. Axeln knakar. Mjölnaren vinkar åt en pojke som väntat med en säck.'),n('En halvtimme efter släden går mjölnaren med sin säck. Vid ugnen behövs torr ved när han kommer fram.'));
     }else if(w.mill)speak(id,n('Hjulets jämna slag hörs över båda dammarna.'));
     else{w.branch='supper';speak(id,n('Handtaget fjädrar tillbaka. Mellan skovlarna sitter tre klungor av is.'))}
     break;
    case 'hunters':mitten(w);break;
    case 'stock':game(w);break;
    case 'horse':load(w);break;
    case 'mill':speak(id,n('Här uppe är vinden hård. Nere vid bäcken syns det andra hjulet vid stenbron.'),n('Mjölnaren har ristat tre streck i räcket. Sedan två. Sist ett ensamt streck.'));break;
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
 const tools=document.createElement('nav');
 Object.assign(tools.style,{position:'absolute',bottom:'var(--b)',left:'2%',width:'96%'});
 const options=[['Ångra','undo'],['Börja om','reset'],['Ledtråd','hint'],['Tillbaka','exit']];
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
       'Den vita nosen ska vila i den gyllene bygeln. Titta på grannhjulet när du vrider.',
       'De yttre drar mitten med sig. Mitten drar båda de yttre åt motsatt håll.',
       'Prova '+['vänster vinda','mittenvindan','höger vinda'][next[0]]+'. Som minst återstår '+next.length+' drag.'
     ][Math.min(2,hints++)];return;
   }
   if(!crank(w,i))return;
   persist();sound.rustle();
   if(w.repairedAt!=null){
     sound.portal();
     const time=catches.find(m=>m>w.minute);
     caption.textContent=time?'Flötena lyfter. Pieterkin kommer förbi '+clock(time)+'.':'Flötena lyfter. De båda turerna är redan över för i dag.';
     tools.hidden=true;leave.hidden=false;
   }else caption.textContent=i==='reset'?'Linorna är tillbaka där de började.':'Följ linorna. Vilka vindor dras med när du vrider på en annan?';
 }
 function knock(i){
   if(focus==='ford')return turn(i);
   const result=strike(s.winter,i);
   if(result==='empty'){caption.textContent='Följ de ljusa strimmorna av is ovanför axeln.';return}
   if(result==='slip'){
     sound.crack();persist();
     caption.textContent=s.winter.tries>1?'Räkna de långa istapparna. Börja med flest.':'Isen sätter sig igen. Var hänger de längsta istapparna tätast?';return
   }
   sound.crack();persist();
   if(s.winter.cracks===7){close();note('Hjulet är fritt. Lyft det röda handtaget vid stenbron.',4500)}
   else caption.textContent=s.winter.cracks===1||s.winter.cracks===2||s.winter.cracks===4?'Två isfästen kvar.':'Ett sista isfäste.';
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
 return {watch,stock,pick,interact,key,guide,move,stopSkating,get focus(){return focus}};
}
