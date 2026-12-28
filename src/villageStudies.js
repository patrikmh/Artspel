import {oil} from './quay.js';
// The same coordinates describe the painted scene, the optional hint, and
// the puzzle. A mark is in local paper coordinates, even after rotation.
const spring=[.5,.315], vanes=[[.128,.54],[.864,.46]];
const thistles=[[.314,.175],[.682,.624]];
const tips=[[[.298,.29],[.702,.71]],[[.29,.705],[.71,.295]]];
const seeds=[[.235,.285],[.235,.715]], ends=[[.79,.205],[.745,.785]];
const near=([x,y],[u,v],r=.094)=>Math.hypot(x-u,.68*(y-v))<r;
const path=(a,b,c,curve=0)=>Array.from({length:51},(_,j)=>{
 const t=j/50;return [a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t+curve*Math.sin(Math.PI*t),c]
});
const blue=l=>[2,3].includes(l[0]?.[2]);
const light=l=>[0,1].includes(l[0]?.[2]);
const fail=(error,partial=false,ink)=>({error,partial,ink});
const win=kind=>({kind});
// Connect dabs by their ends, even when the player lifted the brush or
// returned to the first half later. Only the wind cares about direction.
// Each oriented stroke is queued at most once, even in a knot of strokes.
function connections(paths,from,to,directed=false){
 const remaining=new Set(directed?paths:paths.flatMap(l=>[l,l.slice().reverse()]));
 const queue=[[]],complete=[];
 for(const chain of queue){
  for(const l of remaining){
   if(!near(l[0],chain.at(-1)??from,chain.length ? .065 : .094))continue;
   remaining.delete(l);
   const next=chain.concat(l);
   if(near(l.at(-1),to))complete.push(next);
   else queue.push(next)
  }
 }
 return complete
}
// A gust can pick up seed even between two far-apart touch events.
function liftsDown(l,[x,y]){
 for(let i=1;i<l.length;i++){
  const [u,v]=l[i-1],dx=l[i][0]-u,dy=(l[i][1]-v)*.6;
  const t=clamp(((x-u)*dx+(y-v)*.6*dy)/(dx*dx+dy*dy||1));
  if(Math.hypot(u-x+t*dx,(v-y)*.6+t*dy)<.094)return true
 }
 return false
}
function winds(lines){
 const sky=lines.filter(blue);
 const done=[],empty=[];
 for(const [i,v] of vanes.entries()){
  const routes=connections(sky,spring,v,true);
  done[i]=routes.find(l=>liftsDown(l,thistles[i]));
  empty[i]=routes.length&&!done[i]
 }
 return {done,empty}
}
function starState(lines){
 const pairs=tips.map(([a,b],ink)=>connections(lines.filter(l=>l[0]?.[2]===ink),a,b));
 // Only compare segments that could cross inside the ring. Include
 // sparse swipes which skip straight over it between pointer samples.
 const [left,right]=pairs.map(group=>group.flatMap(l=>{
  const inside=[];
  for(let i=1;i<l.length;i++){
   const [x,y]=l[i-1],[u,v]=l[i];
   if(Math.min(x,u)>.594||Math.max(x,u)<.406||Math.min(y,v)>.64||Math.max(y,v)<.36)continue;
   inside.push([x,y,u-x,v-y])
  }
  return inside
 }));
 for(const [x,y,dx,dy] of left)for(const [u,v,du,dv] of right){
  const den=dx*dv-dy*du;
  if(Math.abs(den)<1e-8)continue;
  const t=((u-x)*dv-(v-y)*du)/den,k=((u-x)*dy-(v-y)*dx)/den;
  if(t>=-1e-6&&t<=1.000001&&k>=-1e-6&&k<=1.000001&&near([x+t*dx,y+t*dy],[.5,.5]))return [true,true,true]
 }
 return [!!pairs[0].length,!!pairs[1].length,false]
}
// The first sweep across the thread counts, even when painted in pieces.
// Gold and pearl marks only gain independence after that instant.
function cutIndex(lines){
 const sweeps=[];
 return lines.findIndex(l=>{
  if(!blue(l)||!l.every(p=>Math.abs(p[1]-.5)<.136))return false;
  let a=1,b=0;
  for(const [x] of l){a=Math.min(a,x);b=Math.max(b,x)}
  if(b-a<.014)return false;
  for(let i=sweeps.length-1;i>=0;i--){
   const [left,right]=sweeps[i];
   if(right<a-.025||left>b+.025)continue;
   a=Math.min(a,left);b=Math.max(b,right);sweeps.splice(i,1)
  }
  sweeps.push([a,b]);
  return a<=seeds[0][0]&&b>=seeds[0][0]&&b-a>=.105
 })
}
function echoes(lines){
 const split=cutIndex(lines);
 const pairs=seeds.map((p,i)=>split<0?[]:connections(lines.slice(split+1).filter(l=>
  l[0]?.[2]===i&&l.every(q=>i?q[1]>.47:q[1]<.53)),p,ends[i]));
 // Compare the paths at three vertical cuts through the pond. Sample
 // between pointer events, not by time or by the number of points.
 const shapes=pairs.map(group=>group.map(line=>[.413,.495,.577].map(x=>{
  for(let i=1;i<line.length;i++){
   const [u,v]=line[i-1],[a,b]=line[i];
   if(u<=x&&x<a)return v+(x-u)/(a-u)*(b-v)
  }
 })));
 const done=pairs.map(group=>!!group.length);
 const independent=shapes[0].some(upper=>shapes[1].some(lower=>
  upper.filter((y,i)=>Math.abs(y+lower[i]-1)>.069).length>=2));
 return {split,done,mirror:done[0]&&done[1]&&!independent,echo:pairs[0].at(-1)}
}
const clamp=n=>Math.min(1,Math.max(0,n));
const ease=n=>1-(1-clamp(n))**3;
// Time the individual discoveries, not the last input. A stray stroke
// shouldn't restart the boy's drawing, and undo must rewind each reaction.
const responses=new WeakMap();
function reaction(g,frame,scene,flags){
 if(!frame||frame.reduced)return {time:0,ages:flags.map(f=>f?10:0)};
 const {time}=frame;
 let state=responses.get(g);
 if(!state||state.scene!==scene||time<state.time){
  state={scene,born:[]};responses.set(g,state)
 }
 state.time=time;
 const ages=flags.map((f,i)=>{
  if(!f){state.born[i]=null;return 0}
  state.born[i]??=time-(frame.solved?frame.age:0);
  return time-state.born[i]
 });
 return {time,ages}
}
export const wind={
 place:'Kyrkplatsen',ink:2,colors:[2,3],prompt:'För ett frö till varje vimpel',
 observation:'Två moln av frön svävar stilla. Bara en del av himlen rör sig.',
 idea:'Den blå virveln är vindens källa. Fröna till vänster svävar högre än de till höger. Vilket håll måste vinden blåsa åt?',
 how:'Börja båda blå dragen i virveln. Svep upp genom fröna till vänster vimpel. Svep ner genom de andra till höger vimpel.',
 ok:'Två vindar från samma himmel',give:'släppa vinden fri',
 example:()=>vanes.map((v,i)=>path(spring,v,2,i?.236:-.253)),
 exampleHere(lines){
  const {done}=winds(lines);
  return wind.example().filter((l,i)=>!done[i])
 },
 check(lines){
  const {done,empty}=winds(lines),last=lines.at(-1);
  if(done.every(Boolean))return win('wind');
  if(last&&blue(last)&&!near(last[0],spring)&&near(last.at(-1),spring))
   return fail('Vänd på draget. Virveln blåser utåt.',done.some(Boolean));
  const carrying=thistles.findIndex((p,i)=>!done[i]&&last&&blue(last)&&liftsDown(last,p));
  if(carrying>=0&&near(last[0],spring))
   return fail('Fröna följer med vinden. Än når de inte fram till tyget.',true);
  if(empty.some(Boolean))return fail('Vinden når tyget men fröna hänger kvar i luften.',true);
  if(done.some(Boolean))return fail(done[0]?'Vänster vimpel lyfter. Fröna till höger svävar lägre.':
   'Höger vimpel lyfter. Fröna till vänster svävar högre.',true);
  if(lines.some(l=>blue(l)&&near(l[0],spring)))return fail('Du har fått fart på luften. Fröna ligger utanför vinddraget.');
  return fail('Luften står still här. Var börjar vinden röra sig?')
 },
 draw(g,lines,night,frame){
  background(g,night,'wind');
  const {done,empty}=winds(lines),{time,ages}=reaction(g,frame,'wind',done);
  const {rand,dab}=oil(g,912);
  if(frame&&!frame.reduced){
   for(const l of done)if(l)gust(g,l,time);
   const last=lines.at(-1);
   if(last&&blue(last)&&near(last[0],spring)&&!done.some(l=>l?.at(-1)===last.at(-1))&&(frame.painting||frame.strokeAge<.8))gust(g,last,time)
  }
  swirl(g,spring,87,'#a5eaff',true,time*.48);
  for(const [i,p] of vanes.entries()){
   const x=p[0]*1000,y=p[1]*600,d=i?1:-1;
   stroke(g,'#0c1830',8,[x,y+340],[x,y-26]);
   stroke(g,'#e1c392',2,[x-2,y+340],[x-2,y-26]);
   for(let j=0;j<15;j++){
    const py=y+rand(-19,294);
    dab(x-1,py,x+rand(-4,3),py+rand(8,21),4,'#eab65cb0')
   }
   pennant(g,x,y,d,time,ages[i]);
   blowSeeds(g,i,time,ages[i],empty[i]);
   dot(g,x,y-14,6,'#ffeabd')
  }
 }
};
function blowSeeds(g,i,time,age,missed){
 const [u,v]=thistles[i],[a,b]=vanes[i],d=i?1:-1;
 const {rand,dab,line}=oil(g,996+i);
 const fraction=ease(age*.87);
 glow(g,1000*u,600*v,(missed?122:95)*(1-fraction)+1,'#ffb541');
 for(let j=0;j<13;j++){
  const t=j*2.4,r=Math.sqrt(j/13)*69;
  const f=ease((age-j*.021)*1.12);
  const sweep=j%4?ease((age-1-.025*j)*.68):0;
  const x=u*1000+(a*1000-u*1000+d*rand(5,80))*f+r*Math.cos(t)*(1-.66*f)+d*230*sweep;
  const y=v*600+(b-v)*600*f+r*Math.sin(t)*(1-.6*f)-38*Math.sin(f*Math.PI)+5*Math.sin(time*1.6+t)-68*sweep;
  if(x< -35||x>1035)continue;
  g.save();g.translate(x,y);g.rotate(d*(rand(.17,.95)+.24*Math.sin(t+time)));
  g.scale(1-.48*f,1-.48*f);
  line(-1,-5,1,16,5,'#162042');
  line(0,-6,2,14,2,'#fff6b4');
  dab(-1,20,1,9,10,'#7d3317');dab(-2,17,0,9,6,'#ffc72f');
  for(let k=-2;k<=2;k++){
   const w=k*8,h=-25+k*k*2;
   dab(1,-2,w,h,7,'#233c60',2);dab(0,-4,w,h-2,5,k%2?'#ffdf72':'#fffde4',2)
  }
  g.restore()
 }
}
// Move little ridges of paint alongside the actual curve. Resample by
// distance so a slow hand and a sparsely sampled swipe blow equally fast.
function gust(g,l,time){
 const distance=[0];
 for(let i=1;i<l.length;i++)distance.push(distance[i-1]+Math.hypot((l[i][0]-l[i-1][0])*1000,(l[i][1]-l[i-1][1])*600));
 const length=distance.at(-1);
 if(length<40)return;
 const {dab,rand,pick}=oil(g,878);
 let j=1;
 function at(s){
  while(j<l.length-1&&distance[j]<s)j++;
  const t=(s-distance[j-1])/(distance[j]-distance[j-1]||1);
  return [(l[j-1][0]*(1-t)+l[j][0]*t)*1000,(l[j-1][1]*(1-t)+l[j][1]*t)*600]
 }
 for(let i=0;i<36;i++){
  const t=(time*310/length+rand())%1;
  j=1;
  const [x,y]=at(length*t),[u,v]=at(Math.min(length,length*t+rand(12,48)));
  const k=(i%2?1:-1)*(rand(15,35)+6*Math.sin(t*9+i))/(Math.hypot(u-x,v-y)||1);
  const dx=(v-y)*k,dy=(x-u)*k;
  dab(x+dx,y+dy,u+dx,v+dy,rand(2,9)*Math.sin(t*Math.PI),pick(['#acebffdf','#fff2bc','#65afdbee','#e9fff7']),rand(-6,6))
 }
}
function pennant(g,x,y,d,time,age){
 const {rand,dab}=oil(g,194);
 const lift=ease(age*1.8),phase=time*3+age*6+d;
 const width=45+lift*68+4*Math.sin(phase);
 function fabric(t,v){
  const ripple=Math.sin(8*t-phase)*(3+lift*10);
  return [x+d*width*t,y+v*(1-t)+t*(77-98*lift+ripple)+Math.sin(Math.PI*t)*ripple]
 }
 glow(g,x,y,58+lift*52,lift>.5?'#ffcd68':'#9bd8ee');
 const ochre=['#38162c','#9e351b','#dc521a','#e9831a','#ffaf22','#ffdc56','#fff398','#fffcd1'];
 ochre.forEach((c,k)=>stroke(g,c,8,...Array.from({length:17},(_,j)=>fabric(j/16,36-6*k))));
 for(let j=0;j<52;j++){
  const t=rand(0,.84),u=rand(t+.09,Math.min(t+.35,1)),v=rand(-6,34);
  dab(...fabric(t,v),...fabric(u,v),rand(1,6),['#b13616','#fffcc9','#ffaa14','#ffdd67'][j%4],rand(-4,4))
 }
}
export const star={
 place:'Pojkens teckning',ink:0,colors:[0,1],prompt:'En sol av fyra ljus',
 observation:'Pojken har ritat fyra små tecken. Två hör dagen till och två hör natten till.',
 idea:'Samma tecken finns på två ställen. Mitt på arket har han lämnat en ring.',
 how:'Förena solarna med solgult och månarna med pärlemor. Låt strecken korsa varandra i ringen.',
 ok:'Nu ser han sin stjärna',give:'tända stjärnan',
 example:()=>tips.map(([a,b],i)=>path(a,b,i)),
 exampleHere(lines){
  const [a,b]=starState(lines),pair=star.example();
  if(a!==b){
   const missing=pair[a?1:0];
   if(starState([...lines,missing])[2])return [missing]
  }
  return pair
 },
 check(lines){
  const [a,b,c]=starState(lines);
  if(c)return win('sun');
  if(a&&b)return fail('Båda paren lyser, men ringen fångar ingen korsning.',true);
  if(a||b)return fail(a?'Halva solen lyser. De två månarna väntar tvärs över ringen.':'Månarna lyser. Två solar väntar tvärs över ringen.',true,a?1:0);
  if(lines.some(l=>light(l)&&near(l.at(-1),[.5,.5])))return fail('En stråle når mitten. Vilket tecken svarar på andra sidan?',true);
  return fail('Ringens ljus är svagt. Ser du skillnad på tecknen och deras färger?')
 },
 draw(g,lines,night,frame){
  background(g,night,'star');
  const state=starState(lines),{time,ages}=reaction(g,frame,'star',state);
  for(const [i,pair] of tips.entries())for(const p of pair)skySign(g,p,i,state[i],ages[i],time);
  if(state[0]||state[1])sun(g,ages,time);
  if(!state[2]){
   g.beginPath();g.ellipse(500,300,58,61,-.3,0,Math.PI*2);g.strokeStyle='#ffedaaba';g.lineWidth=4;g.stroke()
  }
 }
};
function skySign(g,p,moon,lit,age,time){
 const {dab}=oil(g,moon?228:151);
 const pulse=3*Math.sin(time*2.7+moon*Math.PI),r=30+12*ease(age*2)+pulse;
 const tone=moon?'#fff1c8':'#ffb819';
 swirl(g,p,r,tone,lit,time*.23);
 const x=p[0]*1000,y=p[1]*600;
 dot(g,x,y,29,'#142044');
 if(moon){
  dot(g,x,y,22,'#fff1ac');
  dot(g,x+10,y-7,20,'#142044');
  for(let i=0;i<13;i++){
   const a=1+i*.19;
   dab(x+17*Math.cos(a),y+17*Math.sin(a),x+19*Math.cos(a+.46),y+19*Math.sin(a+.46),5,i%2?'#fffde6':'#f6d582',-1)
  }
 }else{
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6,u=Math.cos(a),v=Math.sin(a);
   dab(x+u*12,y+v*12,x+u*28,y+v*28,6,'#ffb128',2)
  }
  dot(g,x,y,13,'#ffbf1f');dab(x-8,y+5,x+6,y-9,11,'#ffe97b',-4)
 }
}
function sun(g,ages,time){
 const {rand,dab,pick}=oil(g,501);
 const lit=ease(ages[2]),radius=99+lit*15+2*Math.sin(time*3);
 const colors=['#ffc62d','#ffe476','#ff9829','#ffeda4','#cef6ee'];
 const point=(a,r)=>[500+r*Math.cos(a),300+r*Math.sin(a)];
 // Each diagonal uncovers alternate rays. The boy draws them in pencil
 // order, with the point of his chalk briefly catching the light.
 for(let j=0;j<18;j++){
  const a=j*Math.PI/9,r=rand(160,218);
  const amount=ease((ages[j%2]-Math.floor(j/2)*.082)*4);
  for(let k=0;k<8;k++){
   const angle=a+rand(-.042,.042),length=(r+rand(-22,12)-radius)*amount;
   const tone=pick(colors),w=rand(2,8),bend=rand(-12,12);
   if(amount>0)dab(...point(angle,radius-6),...point(angle,radius+length),w*amount,tone,bend*amount)
  }
  if(amount>0&&amount<1)glow(g,...point(a,radius+(r-radius)*amount),20,'#fffce2')
 }
 for(let j=0;j<110;j++){
  const a=j*.114,r=radius+rand(-8,7);
  const w=rand(3,10),tone=pick(colors),bend=rand(-3,3);
  if(j%55<55*clamp(ages[Math.floor(j/55)]*1.6))dab(...point(a,r),...point(a+.3,r),w,tone,bend)
 }
 if(lit>0)swirl(g,[.5,.5],lit*radius,'#fff78c',true,-time*.19)
 if(ages[2]>.72)home(g,ages[2]-.72)
}
// When the player lifts the brush, the boy keeps drawing in the margin.
// The two figures share a hand, just like the two lights at the pond.
function home(g,age){
 const {rand,dab}=oil(g,440);
 let step=0;
 function chalk(...pts){
  for(let i=1;i<pts.length;i++){
   const [x,y]=pts[i-1],[u,v]=pts[i],t=clamp(age*16-step++);
   if(!t)continue;
   const a=x+t*(u-x),b=y+t*(v-y);
   dab(x,y,a,b,8,'#042351ac',2);
   dab(x,y,a,b,5,'#ffde81',2);
   dab(x+1,y-2,a+rand(-2,3),b-1,2,'#fff2c7',rand(-3,4));
   if(t<1)glow(g,a,b,13,'#fff6b8')
  }
 }
 chalk([27,551],[135,545],[287,554]);
 chalk([71,548],[68,492],[149,490],[151,546]);
 chalk([54,496],[106,453],[163,494]);
 chalk([114,545],[113,515],[135,516],[134,546]);
 if(age>.62)glow(g,92,514,26*ease((age-.62)*4),'#ffb838');
 chalk([84,521],[84,506],[99,506],[99,521],[84,521])
 for(const [x,y,h,d] of [[198,549,56,1],[241,551,37,-1]]){
  chalk([x-9,y],[x,y-h*.39],[x+10,y]);
  chalk([x,y-h*.39],[x-1,y-h]);
  chalk([x-9,y-h+2],[x-1,y-h-10],[x+8,y-h],[x,y-h+7],[x-9,y-h+2]);
  chalk([x-15*d,y-h*.45],[x,y-h*.7],[219,520])
 }
}
export const pond={
 place:'Kvarndammen  ·  Två händer',ink:2,colors:[0,1,2,3],prompt:'Bryt speglingen',
 observation:'Din pensel har fått en följeslagare i vattnet. Var sitter de två händerna ihop?',
 idea:'En våg kan lossa tråden. Sedan behöver ljusen hitta var sitt mål utan att härma varandras rörelser.',
 how:'Dra blått tvärs över tråden vid vattenytan. Måla solgult till stjärnan och pärlemor till näckrosen. Böj båda dragen nedåt.',
 guidance(lines){
  const {split,mirror}=echoes(lines);
  if(split>=0)return {
   prompt:mirror?'Ge händerna olika rörelser':'Två händer, två vägar',
   idea:'Jämför stjärnan med näckrosen. Skulle din spegelbild kunna måla ett annat motiv än du?',
   how:'Dra solgult från övre ljuset till stjärnan och pärlemor från det nedre till näckrosen. Böj båda nedåt.'
  }
 },
 exampleFrom:lines=>cutIndex(lines)<0?0:1,
 ok:'Var sin rörelse',give:'låta pojken välja',
 example:()=>[path([.07,.515],[.47,.5],2,-.036),path(seeds[0],ends[0],0,.095),path(seeds[1],ends[1],1,.127)],
 exampleHere(lines){
  const {split,done:[a,b]}=echoes(lines);
  if(split<0)return pond.example();
  const both=pond.example().slice(1);
  if(!a&&!b)return both;
  // A different first arc can make the usual example its mirror.
  // Show a single correction that works with the paint already in place.
  const i=a?1:0;
  for(const arc of [both[i],path(seeds[i],ends[i],i,-.134)]){
   if(pond.check([...lines,arc]).kind)return [arc]
  }
  return both
 },
 check(lines){
  const {split,done:[a,b],mirror}=echoes(lines);
  if(mirror)return fail('Båda ljusen når fram, men den nedre handen härmar fortfarande den övre. Ge den en egen båge.',true,1);
  if(a&&b)return win('ink');
  if(split<0)return fail('Guldtråden håller. Bara där blått vatten möter tråden kan den brista.',false,2);
  if(!a)return fail(b?'Näckrosen är fri. Vilket ljus hör hemma på himlen?':'Tråden brast. Vilka ljus har samma färg ovanför ytan?',true,0);
  return fail('Stjärnan lyser. Under ytan väntar ett pärlemorskimrande blomblad.',true,1)
 },
 draw(g,lines,night,frame){
  const {split,done,mirror,echo}=echoes(lines);
  const {time,ages}=reaction(g,frame,'pond',[split>=0,done[0],done[1]&&!mirror]);
  const [cut,gold,pearl]=ages,release=ease(cut*1.35);
  background(g,night,'pond',time,cut);
  if(release<1){
   for(let j=0;j<3;j++){
    const color=['#522d27','#b96c2d','#ffe786'][j];
    for(const d of [-1,1])stroke(g,color,11-4*j,
     [235,300+130*d],[236+release*12*d,300+123*release*d],[235+release*32*d,300+126*release*d])
   }
   // A plait at the waterline frays into two loose ends before it
   // disappears. Give the player a visible seam wider than the thread.
   g.save();g.globalAlpha=1-release;
   glow(g,235,300,65,'#ffc347');
   for(const side of [-1,1]){
    const {dab}=oil(g,483);
    for(let j=0;j<21;j++){
     const t=j*.36,y=248+j*5;
     const x=235+side*Math.sin(t)*(8+13*Math.sin(j*.15));
     const u=235+side*Math.sin(t+.36)*(8+13*Math.sin(j*.15));
     dab(x,y,u,y+8,11,'#602522',2);
     dab(x-1,y,u-1,y+7,7,j%2?'#ffcd3c':'#fff19b',2)
    }
    dab(235+side*25,300,235+side*99,298,12,'#103b65',6);
    dab(235+side*24,299,235+side*100,295,8,'#92dced',5)
   }
   g.restore()
  }
  if(split<0){
   // Until the binding is cut, an unseen second hand echoes the first.
   for(const l of lines)if(l.length>1){
    g.beginPath();for(const [x,y] of l)g.lineTo(x*1000,(1-y)*600);
    g.strokeStyle='#ffebb7a6';g.lineWidth=9;g.stroke()
   }
  }else ripples(g,235,300,cut,400);
  if(mirror){
   // The reflected hand still follows the first. A string of loose
   // glints shows the accidental match even with motion disabled.
   const {dab}=oil(g,94);
   for(let i=1;i<echo.length;i++){
    const [x,y]=echo[i-1],[u,v]=echo[i];
    const n=Math.max(1,Math.ceil(Math.abs(x-u)*35));
    for(let k=0;k<n;k++){
     const a=1000*(x+(u-x)*k/n),b=600*(1-y-(v-y)*k/n);
     const d=19+6*Math.sin(a*.025+time*3);
     dab(a-6,b+d,a+6,b+d-1,7,'#ffb34b',-5)
    }
   }
  }
  seeds.forEach((p,i)=>swirl(g,p,38+14*ease(ages[i+1]*1.8),i?'#fff1c8':'#ffb819',true,(i?-1:1)*time*.33));
  swirl(g,ends[0],57+35*ease(gold*1.3),'#ffcf39',true,time*.23);
  // The bud first lifts itself as the wave reaches the far bank. Pearl
  // paint lets it unfold all the way, petal by petal.
  const wake=ease((cut-.46)*.84),bloom=ease(pearl*.84);
  const x=745,y=480-9*wake+wake*3*Math.sin(time*2.35);
  if(wake>0)ripples(g,x,y+34,cut-.46,211);
  glow(g,x,y,54+23*wake+63*bloom,'#fff1db');
  const {rand,dab,pick}=oil(g,312);
  for(let i=0;i<38;i++){
   const h=rand(0,29),a=rand(4,77);
   dab(x-a*1.35,y+19+h,x+rand(19,111),y+17+h,rand(6,19),pick(['#18484d','#32664d','#489888','#4e875f','#758958']),rand(-6,13))
  }
  for(let ring=0;ring<2;ring++)for(let j=-5;j<=5;j++){
   const open=ease(pearl-rand(0,.35)),k=.49+.18*wake+.33*open;
   const a=j*(ring?.32:.235)*(.32+.28*wake+.4*open)+rand(-.08,.08);
   const ex=x+k*(ring?94:83)*Math.sin(a),ey=y+21-k*(ring?56:101)*Math.cos(a);
   const px=x+Math.sin(a)*24,py=y+23;
   dab(px,py,ex,ey,38*k,'#93466c',4);
   dab(px,py-4,ex,ey,30*k,pick(['#ffd9cf','#ffecda','#ffcbd0']),2);
   dab(px,py-6,ex,ey,12*k,'#fff8dd',-3)
  }
  for(let j=0;j<47;j++){
   const u=rand(-18,20);
   dab(x+u,y+20,x+u*1.28,y+20-rand(0,19)*(.32+.68*bloom),rand(3,10),pick(['#ffe766','#ffeacd','#ffac38','#db8124']))
  }
 }
};
function ripples(g,x,y,age,r){
 const {rand,dab,pick}=oil(g,802);
 for(let i=0;i<5;i++){
  const phase=age*.32-i*.2;
  if(phase<=0)continue;
  const t=phase%1,radius=t*r,h=radius*.16;
  for(let j=0;j<28;j++){
   const a=j*.224+rand(-.08,.08),b=a+rand(.08,.38);
   const w=Math.sin(Math.PI*t)*rand(1,7);
   dab(x+Math.cos(a)*radius,y+Math.sin(a)*h,x+Math.cos(b)*radius,y+Math.sin(b)*h,
    w,pick(['#e4faffb8','#fbd065cf','#87ebe6ac','#447ba6b7']),rand(-2,2))
  }
 }
}
// The sky and the village come from the same texture as the museum frame.
// Cache the latest study only. The sky's bristles stay aligned while
// light from the brush ripples through the water above them.
let backgroundCache;
function background(g,night,scene,time=0,cut=0){
 if(!night){g.fillStyle='#153868';g.fillRect(0,0,1000,600);return}
 if(backgroundCache?.scene!==scene||backgroundCache.night!==night){
  const sheet=document.createElement('canvas');
  sheet.width=1300;sheet.height=780;
  const c=sheet.getContext('2d');c.scale(1.3,1.3);
  paintSky(c,night,scene);
  backgroundCache={scene,night,sheet}
 }
 const {sheet}=backgroundCache;
 g.drawImage(sheet,0,0,1000,600);
 if(scene==='pond'&&time){
  // Refract narrow bands of the cached reflection as the thread snaps.
  for(let i=0;i<50;i++){
   const wave=Math.exp(-((i-cut*15)**2)/54)*ease(cut*3);
   const shift=(3+21*wave)*Math.sin(i*.62-time*4.2);
   g.drawImage(sheet,0,390+i*7.8,1300,7.8,shift-4,300+i*6,1008,6)
  }
 }
}
function paintSky(g,night,scene){
 const {rand,dab,pick}=oil(g,451);
 if(scene==='pond'){
  const bank=[.36*night.width,.42*night.height,.64*night.width,.44*night.height];
  g.drawImage(night,...bank,0,0,1000,300);
  g.save();g.translate(0,600);g.scale(1,-1);
  for(let i=0;i<60;i++)g.drawImage(night,bank[0],bank[1]+i/60*bank[3],bank[2],bank[3]/60,-15+12*Math.sin(i*1.76),i*5,1030,6);
  g.restore();g.fillStyle='#03234278';g.fillRect(0,300,1000,300);
  for(let i=0;i<1410;i++){
   const x=rand(-46,990),y=rand(296,601);
   dab(x,y,x+rand(13,97),y+rand(-5,5),rand(2,11),pick(['#579cd45a','#3c8b9374','#b9cecc5d','#0b215d87','#12278096']),rand(-6,7))
  }
  for(const x of [36,160,441,570,923,960]){
   for(let i=0;i<36;i++){
    const y=rand(304,405),a=x+rand(-22,12);
    dab(a,y,a+rand(2,21),y+rand(-2,3),rand(1,6),pick(['#fac341a6','#f9de8e9b','#e9923878']),rand(-3,4))
   }
  }
 }else if(scene==='wind')g.drawImage(night,night.width*.16,night.height*.29,night.width*.817,night.height*.71,0,0,1000,600);
 else g.drawImage(night,night.width*.26,0,night.width*.725,night.height*.55,0,0,1000,600);
 g.fillStyle=scene==='star'?'#02143787':'#0417354a';g.fillRect(0,0,1000,600);
 if(scene==='star'){
  // A boy's charcoal sun, barely visible underneath the fresh colour.
  for(let i=0;i<18;i++){
   const a=i/18*Math.PI*2;
   for(let j=0;j<5;j++){
    const t=a+rand(-.027,.027),r=rand(119,208);
    dab(500+Math.cos(t)*96,300+Math.sin(t)*96,500+r*Math.cos(t),300+r*Math.sin(t),rand(1,5),'#d7c78675',rand(-22,22))
   }
  }
 }
}
function stroke(g,c,w,...pts){
 g.beginPath();for(const p of pts)g.lineTo(...p);
 g.lineCap='round';g.lineJoin='round';g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function dot(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function glow(g,x,y,r,c){
 const wash=g.createRadialGradient(x,y,0,x,y,r);
 wash.addColorStop(0,c);wash.addColorStop(.4,c+'80');wash.addColorStop(1,c+'00');dot(g,x,y,r,wash)
}
const swirls=new Map();
function swirl(g,[u,v],r,c,lit,turn=0){
 const x=u*1000,y=v*600;
 const seed=Math.round(x+y*37);
 const key=seed+c+lit;
 if(typeof document==='undefined'){paintSwirl(g,x,y,r,c,lit,seed);return}
 if(!swirls.has(key)){
  const sheet=document.createElement('canvas');
  const size=c==='#ffde72'?240:500;
  sheet.width=sheet.height=size;
  paintSwirl(sheet.getContext('2d'),size/2,size/2,size/3.5,c,lit,seed);
  swirls.set(key,sheet)
 }
 g.save();g.translate(x,y);g.rotate(turn);
 g.drawImage(swirls.get(key),-r*1.75,-r*1.75,r*3.5,r*3.5);
 g.restore()
}
function paintSwirl(g,x,y,r,c,lit,seed){
 glow(g,x,y,r*1.73,c);
 const {rand,dab,pick}=oil(g,seed);
 const tones=[c,c+'ee','#fff5a9','#fff8d5','#ddb0559a',c+'a4'];
 if(c==='#a5eaff')tones[4]='#3c89d6';
 for(let i=0;i<108;i++){
  const t=(i+1)/108,a=t*22+seed%5,b=a+rand(.3,.96),s=r*(.14+.88*t)*rand(.91,1.08);
  const x1=x+Math.cos(a)*s,y1=y+Math.sin(a)*s*.92;
  const x2=x+Math.cos(b)*s,y2=y+Math.sin(b)*s*.93;
  const w=r*rand(.046,.18),bow=s*.11*Math.sin((a+b)*.5);
  dab(x1,y1+2,x2,y2+1,w+1,'#132f597e',bow);
  dab(x1,y1,x2,y2,w,pick(tones),bow)
 }
 dot(g,x,y,r*.2,lit?'#fffacd':'#edb444')
}
