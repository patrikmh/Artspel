import {dayState,ready,chapters,strike,night,slot,breadRun,breadTime} from './winterDay.js';
import {Paint} from './monet.js';

export const winterBounds={x:34,top:-37,bottom:27};
export const lowerIce=(x,z)=>Math.hypot((x-5)/11.6,(z+24.5)/4.7);
export const onIce=(x,z)=>Math.hypot((x-4)/8.71,(z+7.5)/5.91)<.99||lowerIce(x,z)<.99;
export const skatePoint=a=>[4+3.47*Math.cos(a),.03,-7.5+2.04*Math.sin(2*a)];
// The cutter crosses the centre twice. Only the next notch in the ice
// counts, so the two visits to the crossing cannot be confused.
export const notch=i=>skatePoint((i-2)*Math.PI/4);
export function ringCourse(scene){
  const marks=[];
  for(let i=0;i<8;i++){
    const [x,y,z]=notch(i+1),p=new Paint();
    for(let n=0;n<2;n++)for(let j=0;j<23;j++){
      const pt=k=>[x+(.51+.06*n)*Math.cos(.237*k),y+.009,z+(.51+.06*n)*Math.sin(.237*k)];
      p.dash(pt(j),pt(j+1),.018,0xffefb8,.006,0xfffbe6,[0,1,0]);
    }
    const cut=p.mesh(scene,'Next mark on the ice');
    const ink=new Paint();
    for(let j=0;j<16;j++){
      const q=t=>notch(i+t/16);
      ink.dash(q(j),q(j+1),.036,0xe5cc83,.023,0xfff0ae,[0,1,0]);
    }
    marks.push([cut,ink.mesh(scene,'The trail of the red coat')]);
  }
  return w=>{
    marks.forEach(([cut,ink],i)=>{
      cut.visible=!!w.skating&&w.track===i;
      ink.visible=!!w.skating&&w.track>i;
    });
  };
}

export const winterSites={
 moment:[4,-7.5,'Follow the red coat',3.24],
 pieter:[-7.7,14.4,'Talk to Pieter',2.48],
 hearth:[-5.8,9.21,'Search the ashes',2.24],
 child:[-15.6,4.2,'See what the boy is drawing',2.64],
 supper:[-23,-8,'Knock at the table',2.86],
 wheel:[24.42,6.12,'Examine the wheel',3.19],
 sluice:[22.1,9.12,'Lift the hatch',2.32],
 stock:[5,-24.5,'Watch the game',3.28],
 horse:[19,-22.6,'Listen by the sledge',2.95],
 church:[12,-30,'Listen by the church',2.39],
 hunters:[-2.65,5.69,'Stay with the hunters',2.21],
 mill:[6.9,21,'Look out from the mill',3.25],
 ford:[-14.28,-25.86,'Examine the net',2.62],
 gate:[0,12.75,'Back to the museum',1.72]
};
export const winterTitles={moment:'The upper pond',pieter:'Pieter on the hill',hearth:'The fire by the inn',child:'The boy’s drawing board',supper:'The empty place',wheel:'The water wheel',sluice:'The mill hatch',stock:'The lower pond',horse:'The wood sledge',church:'The church',hunters:'The hunters',mill:'The windmill',ford:'The footbridge',gate:'The museum'};
export function winterGoal(s){
 const w=s.winter;
 if(!w)return s.discoveries?.[3]?'gate':'moment';
 if(w.end)return 'gate';
 if(!w.met)return 'pieter';
 if(w.skating)return 'moment';
 if(Object.keys(chapters).some(id=>ready(w,id)))return 'pieter';
 if(w.branch==='hunt')return w.repairedAt==null?'ford':'church';
 if(w.minute>=night&&w.branch==='supper'&&!w.loaf)return 'church';
 if(w.branch==='toy'&&!w.loads.includes('lime'))return slot(w)>=0?'horse':'church';
 if(w.branch==='toy'||w.branch==='pair'){
   if(w.minute>=960)return 'church';
   if(!w.field||w.branch==='toy'&&w.field!=='gold')return 'stock';
   return 'church';
 }
 if(w.branch==='supper'&&w.mill){
   if(w.loaf)return w.minute<breadTime(w)?'hearth':'supper';
   if(breadRun(w)!==-1)return 'hearth';
   return slot(w)<0?'church':'horse';
 }
 if(w.branch==='child'&&!w.figureEight)return 'moment';
 if(w.branch==='child')return w.charcoal?'child':'hearth';
 if(w.mill)return 'horse';
 if(w.cracks===7)return 'sluice';
 if(w.branch==='supper')return 'wheel';
 if(w.charcoal)return w.figureEight?'child':'moment';
 return w.track===8?'child':'moment';
}
export const firstSnow=[-.45,9.42,.155];
export function readWinter(old,found=false){
 const end=Object.hasOwn(chapters,old?.end)?old.end:'';
 const village=dayState(old);
 if(end==='supper'&&village.groundAt==null){
   Object.assign(village,{loaf:'supper',groundAt:450,minute:Math.max(village.minute,780)});
   village.loads[0]='wood';
 }
 if(end==='toy'||end==='hunt'||end==='pair')village[end]=true;
 const coal=end==='child'||!!old?.coal,bread=end==='supper'||!!old?.bread,mill=bread||!!old?.mill;
 // Reload outside the skating camera. A practice run never costs a completed loop.
 const figureEight=old?!!old.figureEight||old.track===8:!!found;
 const track=figureEight?8:0;
 const seen={};
 for(const id of Object.keys(winterSites))if(old?.seen?.[id])seen[id]=true;
 return {...village,day:Math.max(1,old?.day|0),met:!!end||!!old?.met,seen,end,coal,bread,mill,
   branch:Object.hasOwn(chapters,old?.branch)?old.branch:'',
   charcoal:coal||!!old?.charcoal,cracks:mill?7:old?.cracks&7,track,figureEight,skating:false};
}
export function winterHint(s){
 const w=s.winter||{};
 if(w.skating)return 'Skate through the bright marks. Two loops share the same centre.';
 return ({
  ford:'By the footbridge west of the lower pond, a net is caught on three winches.',
  church:w.branch==='hunt'?(w.minute<915||w.catchAt?'Follow Pieterkin with the clock. Who gets his catch?':'The fisherman has left the footbridge for today. The church can wake the morning again.'):(w.branch==='pair'||w.branch==='toy')&&w.minute<990?'Follow a villager with the clock. Who comes to the shore half an hour after the last throw?':w.minute>=night?'At the church the same morning can begin again.':'The church bell moves people through the valley. Tap the clock to see who is where.',
  horse:'The driver stops at the sledge before ten and two. He carries both split wood and whole branches.',
  stock:'Which shore gathers the players? See who follows them, and who stays behind.',
  hunters:'The woman with the basket knew the red mitten by the hunters’ path.',
  pieter:w.met?'Go back to Pieter on the hill. Who do you want to show him?':'Look around on the hill behind the inn. A man is standing there, drawing the valley.',
  child:w.charcoal?'Follow the tracks round the inn with the piece of charcoal.':'Walk round the inn. A child is hiding a pale plank behind the house.',
  hearth:w.branch==='supper'?'Those who carry flour and wood meet at the fire. Tap the clock to let time pass.':'There are black bits of wood where the fire burned down, outside the inn.',
  moment:'One red coat moves differently from the rest. See where the marks lead on the upper pond.',
  wheel:'The mill stands still. See what is stuck between the paddles by the stream in the east.',
  sluice:'The wheel is free. Follow the stream towards the stone bridge and look for a red handle.',
  supper:'West of the inn somebody is waiting at a table laid for two.',
  gate:'The day has moved on. The frame on the hill leads to the museum. The church bell can call the morning back.'
 })[winterGoal(s)];
}
export function winterLabel(w,id){
 if(w.skating)return 'Stop skating';
 if(w.end&&id&&id!=='church'&&id!=='gate'&&id!=='pieter')return 'Stop here';
 if(id==='moment'&&w.track===8)return 'Skate the figure eight again';
 if(id==='pieter'&&w.end)return 'Read the loose page';
 if(id==='child'&&w.charcoal&&w.figureEight&&!w.coal)return 'Hold out the charcoal';
 if(id==='supper'&&w.loaf==='supper'&&w.minute>=breadTime(w)&&!w.bread)return 'Share the bread';
 if(id==='ford'&&w.repairedAt!=null)return 'Check the floats';
 if(id==='horse'&&slot(w)>=0)return 'Look at the load of wood';
 if(id==='stock')return w.minute<960?'Play ice stock':'Follow the tracks';
 if(id==='hunters')return 'Look at the red mitten';
 if(id==='wheel'&&w.cracks===7)return 'Look at the wheel';
 if(id==='sluice'&&w.mill)return 'Hear the water';
 return winterSites[id]?.[2]||'';
}
export function skateStep(w,x,z){
 if(!w.skating||w.track>=8)return false;
 const [u,,v]=notch(w.track+1);
 if(Math.hypot(x-u,z-v)>.88)return false;
 if(++w.track===8){w.skating=false;w.figureEight=true}
 return true;
}
export function chip(w,index){
 return ['free','break'].includes(strike(w,index));
}
export function lift(w){
 if(w.cracks!==7||w.mill)return false;
 w.mill=true;w.groundAt=w.minute;
 return true;
}
export function meet(w,who){
 if(w.end||!w.met||!ready(w,who))return false;
 w.end=who;
 if(!w.memories.includes(who))w.memories.push(who);
 return true;
}
