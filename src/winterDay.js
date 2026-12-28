// Village time is measured in minutes after midnight. An entry records the
// instant a decision was made. Never infer yesterday's cart from today's load.
export const dawn=450,night=1140;
export const runs=[600,840];
export const names={miller:'Maarten',baker:'Katelijne',hunter:'Joos',daughter:'Lise',carver:'Willem',weaver:'Anneke',fisher:'Pieterkin'};
export const trades={miller:'mjölnaren',baker:'bagerskan',hunter:'jägaren',daughter:'flickan i gult',carver:'träsnidaren',weaver:'väverskan',fisher:'fiskaren'};
export const chapters={child:'Pojkens teckning',supper:'Den tomma stolen',toy:'Trähästen',pair:'Den blå halsduken',hunt:'Jägarens hemkomst'};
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
 return {minute,loads,played,field,groundAt:old.mill?(safeTime(old.groundAt,minute)??dawn):null,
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
export const bellTimes=[540,600,630,660,690,720,750,780,840,870,900,930,960,990,1020,1080,1140];
export const nextBell=w=>bellTimes.find(m=>m>w.minute)??night;
// Evaluate every boundary in order, even during a long wait or a slow frame.
export function passTime(w,until){
 const before=w.minute,news=[];
 if(w.end||!Number.isFinite(until)||until<=before||before>=night)return news;
 w.minute=Math.min(until,night);
 const crossed=m=>before<m&&w.minute>=m;
 for(const [i,m] of runs.entries()){
   const load=w.loads[i];
   if(crossed(m))news.push(load==='lime'?'Willem har fått en hel lindgren.':load==='wood'?'Katelijne har fått torr ved till ugnen.':'Kusken körde förbi utan att lasta av.');
   if(crossed(m+30)&&w.groundAt!=null&&w.groundAt<=m+30&&breadRun(w)===i)news.push('Maarten går från hjulet med en säck mjöl.');
   if(crossed(m+60)&&i===breadRun(w))news.push('Katelijne tar emot mjölet vid elden.');
   if(crossed(m+90)&&w.loads.indexOf('lime')===i)news.push('En liten häst har fått fyra ben. Willem är på väg till isen.');
   if(crossed(m+120))w.played[i]=w.field||'none';
   if(crossed(m+120)&&i===breadRun(w)&&!w.loaf){
     w.loaf=w.flag?'hunt':'supper';
     news.push(w.flag?'Bagerskan ser den röda vanten och tar vägen till jägarna.':'En korg med bröd är på väg västerut.');
   }
   if(crossed(m+150)&&w.loads.slice(0,i+1).includes('lime')&&w.played[i]==='gold'&&!w.toy){
     w.toy=true;news.push('Lise har fått trähästen av sin far vid den gula vimpeln.');
   }
   if(i===1&&crossed(m+150)&&w.played[i]==='blue'){
     w.pair=true;news.push('Anneke stannar hos fiskaren. För första gången kom de till samma strand.');
   }
   if(crossed(m+180)&&i===breadRun(w)){
     if(w.loaf==='hunt'){w.hunt=true;news.push('Joos har fått ett varmt bröd. Nu vågar han gå hem.')}
     else news.push('En limpa ligger på bordet i väster.');
   }
 }
 if(crossed(night))news.push('Det är kväll. I klockan kan du välja en ny morgon.');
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
 miller:'Jag far med mjölet en halvtimme efter vedsläden. Finns inget mjöl då får jag vänta till nästa tur.',
 baker:'Elden behöver kluven ved. Jag gräddar en enda limpa. Hänger vanten kvar vid jägarna tar jag den dit.',
 hunter:'Den röda vanten är vårt tecken till bagerskan. Jag är rädd för att gå hem tomhänt.',
 daughter:'Jag räknar hästar vid den gula vimpeln. Men bara om de spelar på den sidan.',
 carver:'Lind måste vara hel. Två och en halv timme efter att jag fått grenen är jag nere vid den gula vimpeln.',
 weaver:'Vid halv fem följer jag spelet på isen. Han är alltid på andra sidan.',
 fisher:'Jag tar upp nätet vid den blå vimpeln halv fem. Jag ser hennes schal tvärs över isen.'
};
export function testimony(w,id){
 if(w.toy&&id==='daughter')return 'Han höll tömmarna. Jag höll handen som höll dem.';
 if(w.toy&&id==='carver')return 'Hon frågade om jag kunde göra en till. En som fick stanna hos mig.';
 if(w.pair&&(id==='weaver'||id==='fisher'))return 'Vi bor bara tre hus från varandra. Ändå var vi tvungna att gå ända hit.';
 if(id==='hunter'&&w.hunt)return 'Jag lät hundarna springa hem i förväg i dag.';
 if(id==='baker'&&w.loaf)return w.loaf==='hunt'?'Jag såg vanten. Den gamla kvinnan får vänta.':'Det står en extra skål framme. Det gör det varje kväll.';
 return clues[id];
}
