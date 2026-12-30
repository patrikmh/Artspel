import {castState,catches,handoffs} from './cords.js';
// Village time is measured in minutes after midnight. An entry records the
// instant a decision was made. Never infer yesterday's cart from today's load.
export const dawn=450,night=1140;
export const runs=[600,840];
export const names={miller:'Maarten',baker:'Katelijne',hunter:'Joos',daughter:'Lise',carver:'Willem',weaver:'Anneke',fisher:'Pieterkin',widow:'Margriet'};
export const trades={miller:'the miller',baker:'bagerskan',hunter:'the hunter',daughter:'the girl in yellow',carver:'the carver',weaver:'the weaver',fisher:'fiskaren',widow:'the widow'};
export const chapters={child:'The boy’s drawing',supper:'The empty chair',toy:'The wooden horse',pair:'The blue scarf',hunt:'The hunter’s homecoming'};
export const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+'.'+String(Math.floor(m%60)).padStart(2,'0');
export const slot=w=>runs.findIndex(m=>m>w.minute);
export const delivered=(w,load)=>runs.findIndex((m,i)=>w.loads[i]===load&&w.minute>=m);
export const breadRun=w=>runs.findIndex((m,i)=>w.loads[i]==='wood'&&w.groundAt!=null&&w.groundAt<=m+30);
export const breadTime=w=>{const i=breadRun(w);return i<0?Infinity:runs[i]+180};
export const toyTime=w=>{const i=w.loads.indexOf('lime');return i<0?Infinity:runs[i]+150};
const safeTime=(t,limit)=>Number.isFinite(t)?Math.max(dawn,Math.min(limit,t)):null;
export function dayState(old={}){
 old=old||{};
 const minute=safeTime(old.minute,night)??(old.bread?780:dawn);
 const legacy=old.minute==null&&old.bread;
 const loads=runs.map((m,i)=>['wood','lime'].includes(old.loads?.[i])?old.loads[i]:legacy?'wood':'');
 const played=runs.map((m,i)=>['gold','blue','none'].includes(old.played?.[i])?old.played[i]:'');
 const field=['gold','blue'].includes(old.field)?old.field:'';
 return {...castState(old,minute),minute,loads,played,field,groundAt:old.mill?(safeTime(old.groundAt,minute)??dawn):null,
   flag:!!old.flag,loaf:old.loaf==='hunt'?'hunt':old.loaf==='supper'||legacy?'supper':'',
   toy:!!old.toy,pair:!!old.pair,hunt:!!old.hunt,tries:Math.max(0,old.tries|0),
   memories:[...new Set([...(Array.isArray(old.memories)?old.memories:[]),old.end].filter(id=>Object.hasOwn(chapters,id)))],
   heard:[...new Set(Array.isArray(old.heard)?old.heard.filter(id=>Object.hasOwn(names,id)):[])]};
}
export function ready(w,key){
 return key==='child'?w.coal:key==='supper'?w.bread:!!w[key]&&['toy','pair','hunt'].includes(key);
}
export function nextMorning(w){
 return {day:w.day+1,memories:w.memories,heard:w.heard};
}
export const bellTimes=[540,570,600,630,640,645,660,680,690,720,750,780,840,870,900,915,930,960,990,995,1020,1080,1140];
export const nextBell=w=>bellTimes.find(m=>m>w.minute)??night;
// Evaluate every boundary in order, even during a long wait or a slow frame.
export function passTime(w,until){
 const before=w.minute,news=[];
 if(w.end||!Number.isFinite(until)||until<=before||before>=night)return news;
 w.minute=Math.min(until,night);
 const crossed=m=>before<m&&w.minute>=m;
 for(const [i,m] of runs.entries()){
   const load=w.loads[i];
   if(i===0&&crossed(catches[0])&&w.repairedAt!=null&&w.repairedAt<catches[0]){
     w.catchAt=catches[0];news.push('Pieterkin pulls up two perch. He is heading for the grove where Joos hunts.');
   }
   if(crossed(m))news.push(load==='lime'?'Willem has been given a whole lime branch.':load==='wood'?'The driver takes wood for the oven up the hill.':'The driver went past without unloading.');
   if(crossed(m+30)&&w.groundAt!=null&&w.groundAt<=m+30&&breadRun(w)===i)news.push('Maarten leaves the wheel with a sack of flour.');
   if(i===0&&crossed(handoffs[0])&&w.catchAt===catches[0]){
     w.hunt=true;news.push('Joos gets fish instead of game. He takes the way past the dogs.');
   }
   if(crossed(m+45)&&load==='wood')news.push('The driver unloads wood at the inn.');
   if(crossed(m+60)&&i===breadRun(w))news.push('Katelijne takes the flour by the fire.');
   if(i===0&&crossed(680)&&w.catchAt===catches[0]&&w.flag){
     w.flag=false;news.push('Joos takes down the mitten. From the oven only a bare post can be seen.');
   }
   if(i===1&&crossed(catches[1])&&w.repairedAt!=null&&w.repairedAt<catches[1]&&!w.hunt){
     w.catchAt=catches[1];news.push('A late catch. Pieterkin has to get the fish to the inn before Joos goes home.');
   }
   if(crossed(m+90)&&w.loads.indexOf('lime')===i)news.push('A little horse has been given four legs. Willem is on his way to the ice.');
   if(crossed(m+120))w.played[i]=w.field||'none';
   if(crossed(m+120)&&i===breadRun(w)&&!w.loaf){
     w.loaf=w.flag?'hunt':'supper';
     news.push(w.flag?'The baker sees the red mitten and turns towards the hunters.':'A basket of bread is on its way west.');
   }
   if(crossed(m+150)&&w.loads.slice(0,i+1).includes('lime')&&w.played[i]==='gold'&&!w.toy){
     w.toy=true;news.push('Lise has been given the wooden horse by her father at the yellow pennant.');
   }
   if(i===1&&crossed(m+150)&&w.played[i]==='blue'){
     if(w.catchAt===catches[1])news.push('Anneke finds only his boot prints. They lead up towards the inn.');
     else {w.pair=true;news.push('Anneke stops by the fisherman. For the first time they came to the same shore.')}
   }
   if(i===1&&crossed(handoffs[1])&&w.catchAt===catches[1]){
     w.hunt=true;news.push('Pieterkin catches up with Joos by the inn. The blue shore is far behind him.');
   }
   if(crossed(m+180)&&i===breadRun(w)){
     if(w.loaf==='hunt'){w.hunt=true;news.push('Joos has been given a warm loaf. Now he dares to go home.')}
     else news.push('There is a loaf on the table in the west.');
   }
 }
 if(crossed(night))news.push('It is evening. In the clock you can choose a new morning.');
 return news;
}
export function loadCart(w,load){
 const i=slot(w);
 if(w.end||i<0||!['wood','lime',''].includes(load))return false;
 w.loads[i]=load;return true;
}
export function setField(w,side){
 if(w.end||!['gold','blue'].includes(side))return false;
 w.field=side;return true;
}
// The long pendants mark the weight of each wedge. A heavy wedge left
// hanging above a lighter one jars it back into place.
export function strike(w,i){
 if(!Number.isInteger(i)||i<0||i>2||w.cracks===7||w.cracks&(1<<i))return 'empty';
 const heaviest=[2,1,0].find(k=>!(w.cracks&(1<<k)));
 if(i!==heaviest){w.tries++;w.cracks=0;return 'slip'}
 w.cracks|=1<<i;
 return w.cracks===7?'free':'break';
}
export const clues={
 miller:'I leave with the flour half an hour after the wood sledge. If there is no flour then, I have to wait for the next round.',
 baker:'The fire needs split wood. I bake one single loaf. If the mitten is still hanging by the hunters, I take it there.',
 hunter:'The red mitten is our sign to the baker. I am afraid of going home empty-handed.',
 daughter:'I count horses at the yellow pennant. But only if they are playing on that side.',
 carver:'Lime has to be whole. Two and a half hours after I get the branch, I am down at the yellow pennant.',
 weaver:'At half past four I follow the game on the ice. He is always on the other side.',
 widow:'I leave a green twig with Jan every morning. When I come home I have forgotten that I only need one bowl.',
 fisher:'I check the net by the footbridge at half past nine and a quarter past three. At half past four I usually see a blue shawl across the ice.'
};
export function testimony(w,id){
 if(id==='widow'){
   if(w.loaf==='supper'&&w.minute>=breadTime(w))return 'Katelijne bakes the bread so dark now. Jan used to take the crusts.';
   if(w.minute>=688&&w.minute<=730)return 'Anneke walks past the lake so slowly. She is waiting for somebody, I think.';
   if(w.loaf==='hunt'&&w.minute>=790)return 'I heard her walk past with the basket. Who needed it today?';
 }
 if(id==='fisher'&&w.catchAt===catches[1])return w.minute<handoffs[1]?'If I run, perhaps I can reach both Joos and her.':'Tomorrow I will go to the footbridge earlier.';
 if(id==='fisher'&&w.catchAt===catches[0]&&w.minute<690)return 'I know an empty game bag by the way it hangs.';
 if(id==='weaver'&&w.catchAt===catches[1]&&w.minute>=988)return 'His tracks go up the hill. I could have followed.';
 if(id==='hunter'&&w.catchAt&&w.hunt)return 'I was going to say I had caught them myself. Then I thought again.';
 if(w.toy&&id==='daughter')return 'He held the reins. I held the hand that held them.';
 if(w.toy&&id==='carver')return 'She asked if I could make one more. One that could stay with me.';
 if(w.pair&&(id==='weaver'||id==='fisher'))return 'We live only three houses apart. And still we had to come all the way here.';
 if(id==='hunter'&&w.hunt)return 'I let the dogs run home ahead of me today.';
 if(id==='baker'&&w.loaf)return w.loaf==='hunt'?'I saw the mitten. The old woman will have to wait.':'There is an extra bowl out. There is every evening.';
 return clues[id];
}
