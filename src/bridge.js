import {boat,oil,riverfront,underpaint} from './quay.js';

const lip=.475;
// paint.js shares a geometry snapshot across animation frames until
// the next input sample. Reuse its section graph on those idle frames.
const spans=new WeakMap();
const wedge=y=>Array.from({length:17},(_,j)=>[.5,Math.max(.024,y-.098)+.012*j,0]);
function example(){
 const ridges=[0,1].map(layer=>Array.from({length:41},(_,j)=>{
  const t=(layer?40-j:j)/40;
  return [.21+.58*t,lip-(1.14-layer*.105)*t*(1-t),5,9,0]
 }));
 return [...ridges,wedge(.208)]
}

// Sample the wet span at regular intervals, not once per pointer event.
// One path deposits at most one layer per section, even when drawn slowly.
function span(paths){
 const step=.58/16,reach=.043;
 const sections=Array.from({length:17},(_,j)=>({x:.21+step*j,hits:[]}));
 for(const path of paths){
  if(path.length<2||path[0][2]!==5)continue;
  const samples=[];
  // Dense pen samples usually touch only two or three sections.
  for(let j=1;j<path.length;j++){
   const [u,v,,w=9,tool=0]=path[j-1],[a,b,,r=9]=path[j];
   const first=Math.max(0,Math.ceil((Math.min(a,u)-reach-.21)/step));
   const last=Math.min(16,Math.floor((Math.max(a,u)+reach-.21)/step));
   for(let i=first;i<=last;i++){
    const x=sections[i].x;
    const t=a===u ? .5 : Math.min(1,Math.max(0,(x-u)/(a-u)));
    const d=Math.abs(u+(a-u)*t-x);
    if(d>=(samples[i]?.d??reach))continue;
    samples[i]={d,y:v+(b-v)*t,thick:tool===1||tool===0&&w+(r-w)*t>=13}
   }
  }
  for(const [j,p] of samples.entries()){
   if(!p)continue;
   const d=Math.abs(j-8)/8;
   if(p.y>.318+.27*d*d){sections[j].low=p.y;continue}
   if(p.y<.092+.245*d*d){sections[j].steep=p.y;continue}
   sections[j].hits.push(p)
  }
 }
 // Trace continuous alternatives between the stones. Extra attempts
 // are harmless, and overlapping layers only reinforce nearby paint.
 let previous=[];
 for(const [j,section] of sections.entries()){
  const {hits}=section;
  for(const p of hits){
   p.strong=p.thick||hits.some(q=>q!==p&&Math.abs(q.y-p.y)<.105);
   let score=j?-Infinity:0;
   for(const q of previous)if(Math.abs(p.y-q.y)<.135&&q.score>score){
    p.from=q;score=q.score
   }
   p.score=score+Number(p.strong)
  }
  previous=hits
 }
 // Draw the same connected span we checked. Stray strokes must never
 // move the bridge once the player has found a strong enough route.
 let best;
 for(const p of previous)if(p.score>(best?.score??-Infinity))best=p;
 const complete=!!best,bearing=complete&&best.score>=13;
 for(let i=sections.length-1;i>=0;i--){
  const s=sections[i];
  s.paint=best??s.hits.at(-1);
  best=best?.from
 }
 const missing=sections.filter(s=>!s.paint).sort((a,b)=>Math.abs(a.x-.5)-Math.abs(b.x-.5));
 const low=missing.find(s=>s.low!=null),steep=missing.find(s=>s.steep!=null);
 return {sections,complete,bearing,low,steep}
}
// A wedge seats across the crown, wherever the player's arch put it.
// Connect several little daubs just as for the long courses of stone.
function masonry(paths){
 const state=span(paths);
 if(!state.bearing)return state;
 const crown=state.sections[8].paint.y,parts=[];
 let ready=false;
 for(const [i,l] of paths.entries()){
  if(l.length<2||l[0][2]!==0)continue;
  const ys=l.map(p=>p[1]),a=Math.min(...ys),b=Math.max(...ys);
  if(!l.every(([x])=>Math.abs(x-.5)<.097)||a<crown-.31||b>crown+.31)continue;
  if(!ready)ready=span(paths.slice(0,i)).bearing;
  if(ready)parts.push([a,b])
 }
 let top,base;
 for(const [a,b] of parts.sort((p,q)=>p[0]-q[0])){
  if(base===undefined||a>base+.052){top=a;base=b}
  else base=Math.max(base,b);
  if(top<=crown-.025&&base>=crown+.025&&base-top>=.096){
   state.solid=true;break
  }
 }
 return state
}
const side=x=>x<.415?'till vänster':x>.585?'till höger':'i mitten';
function check(paths){
 const {sections,complete,solid,bearing,low,steep}=masonry(paths);
 if(solid)return {kind:'ink'};
 if(bearing)return {partial:true,ink:0,error:paths.at(-1)?.[0][2]===0?
  'Slutstenen sitter löst. Den behöver gripa om bågens båda kanter.':
  'Bågen bär. I mitten fattas en sten. Vilken färg har de två andra?'}
 if(complete){
  const thin=sections.filter(s=>!s.paint.strong);
  const where=thin.length>9?'bågen':'bågen '+side(thin[Math.floor(thin.length/2)].x);
  return {partial:true,ink:5,error:'Färgen droppar från '+where+'. En tunn yta håller inte för tyngden.'}
 }
 if(low)return {ink:5,error:'Lyktan tar i '+side(low.x)+'. Båten behöver mer rum.'};
 if(steep)return {ink:5,error:'Bågen är för brant '+side(steep.x)+'. Stenarna glider isär.'};
 if(sections.some(s=>s.paint)){
  const gap=sections.find(s=>!s.hits.some(p=>Number.isFinite(p.score)));
  return {partial:true,ink:5,error:'Stenarna når inte varandra '+side(gap.x)+'.'}
 }
 return {ink:5,error:'Än bär bara fästena. Se på teglets färg och hur högt lyktan når.'}
}

// Lay successive courses on the battered face of each pier. The thin
// gold seams taper into moss toward the water. Only painted once.
function pier(g,seed){
 const {rand:r,pick,dab,line}=oil(g,seed);
 const dark='#101c35';
 for(let i=0;i<362;i++){
  const x=r(-25,185),y=r(48+x*1.17,291);
  const a=x+r(-21,21)+12*Math.cos(y*.07),b=y-r(18,73);
  dab(x,y,a,b,r(9,24),pick(['#0b1936','#10273a','#0d3345','#254a48','#275354']),-13);
  dab(x+2,y,a+4,b,r(1,5),pick(['#7f9554a8','#244b50','#78908c96','#13233e']),3)
 }
 for(let row=0;row<6;row++){
  const edge=205-row*3+r(-3,6);
  const bed=x=>267+row*30+3*Math.sin(x*.027+row*.43);
  line(-20,bed(0)+14,edge-11,bed(edge)+14,35,dark,5*Math.cos(row));
  for(let x=edge;x>0;){
   const w=r(33,79),y=bed(x),h=r(21,27),z=bed(x-w)+r(-4,4);
   const clay=pick(['#764630','#774433','#9a5230','#865736','#733e32','#804e38']);
   g.fillStyle=clay;g.beginPath();g.moveTo(x-w+5,z+4);g.lineTo(x-3,y+3);
   g.lineTo(x+r(-6,0),y+h*.61);g.lineTo(x-5,y+h+1);
   g.lineTo(x-w+9,z+h);g.lineTo(x-w,z+h*.66);g.fill();
   for(let j=0;j<8;j++){
    const a=r(.15,.83),u=x-a*w,v=y+a*(z-y)+r(4,h);
    dab(u,v,u-r(7,28),v+r(-4,4),r(2,7),
     pick(['#ec933e8d','#46274288','#eb7b3366','#2c304775','#633231bd']),r(-4,4))
   }
   dab(x-1,y+h,x-w,z+h,7,'#251d30',2);
   dab(x-5,y+5,x-w+4,z+3,4,pick(['#e19040','#b48757','#d08a50']),r(-5,5));
   if(row>=4||r()<.32)for(let k=0;k<8;k++){
    const u=x-r(1,w),v=y+r(h-5,h+2);
    dab(u,v,u+r(-7,12),v+r(3,14),r(3,7),pick(['#23534ac9','#79873e77','#202c3ec1']))
   }
   x-=w
  }
 }
 line(-20,276,214,285,23,dark,-15);
 line(-20,276,214,285,15,'#cb7439',-15);
 for(let i=0;i<53;i++){
  const x=r(-30,192),v=270+x*x*.00043-x*.045+r(-5,5);
  dab(x,v,x+r(10,38),v+r(-3,6),r(2,5),pick(['#ffc45c','#8c462c','#e99d4a','#f7a545']),-2)
 }
}

const river=underpaint(g=>{
 const {rand:r,pick,dab,line,glow}=oil(g,719);
 const gold='#ffd344',cream='#fff9ab',water=419;
 const sky=g.createLinearGradient(0,0,0,600);
 for(const [t,c] of [[0,'#0c2760'],[.47,'#4681a7'],[.69,'#3f7798'],[.7,'#123761'],[1,'#0c1c49']])sky.addColorStop(t,c);
 g.fillStyle=sky;g.fillRect(0,0,1000,600);
 for(let i=0;i<4680;i++){
  const x=r(-60,1000),y=r(-19,600),d=r(16,71),k=y>water?0:Math.sin(.016*x+.02*y)*.38;
  dab(x,y,x+d,y+k*d+r(-3,4),r(2,15),pick(['#14297f79','#58aec660','#acd9d642','#103c847d','#131a574c']),r(-9,9))
 }
 for(const [x,y,size] of [[81,142,14],[283,63,18],[654,51,12],[866,116,29]]){
  glow(x,y,size*3.2,'#ffec7dba');
  for(let i=0;i<91;i++){
   const h=r(size*.7,size*2.7),a=r(0,6.28);
   dab(x+h*Math.cos(a),y+h*Math.sin(a),x+h*Math.cos(a+.52),y+h*Math.sin(a+.52),r(3,8),pick(['#ffdb588a','#f7ea9abe','#7baacda1']))
  }
  line(x,y,x+2,y,2*size,cream)
 }
 // The slope of each short mark follows the mountain ridge.
 const crest=x=>303+23*Math.sin(x*.019)+9*Math.cos(.047*x);
 for(let i=0;i<412;i++){
  const x=r(115,831),y=r(0,65),w=r(19,77);
  dab(x,crest(x)+y,x+w,crest(x+w)+y,r(5,15),pick(['#17386b','#1d4176','#204a7f','#35628b']),-6)
 }
 riverfront(g,water,872);
 for(const sign of [-1,1]){
  g.save();if(sign<0){g.translate(1000,0);g.scale(-1,1)}
  pier(g,sign<0?813:543);
  for(let i=0;i<263;i++){
   const x=r(-12,176),y=r(450,607);
   dab(x,y,x+r(8,68),y+r(-5,5),r(2,11),pick(['#7946298d','#173b53','#31243395','#cb893878']))
  }
  glow(210,285,73,'#ffd44de0');line(207,285,214,285,34,gold);line(209,285,213,284,17,cream);
  g.restore()
 }
});

// The light rises with the mast as the boat approaches. If paint is in
// its way the boat recoils at that actual height on the next swell.
function passage(g,{low,steep,solid},frame){
 const still=!frame||frame.reduced,time=still?0:frame.time;
 const go=solid&&(still||frame.solved),age=go?(still?2.45:frame.age):0;
 const t=time-age,rock=.5+.5*Math.cos(t*2.35);
 const contact=low&&Math.abs(low.x-.5)<.081;
 const limit=contact?Math.max(0,(333-14-low.low*600)/123):1;
 const attempt=contact?limit-.21*(1-rock):.72+.19*rock;
 const rise=Math.min(1,age/.8);
 const k=attempt+(1-attempt)*rise;
 const fade=Math.min(1,Math.max(0,(age-.8)/2.8));
 const away=fade*fade*(3-2*fade);
 const x=500+(contact?(low.x-.5)*1000:0)-21*(1-k)+210*away;
 const y=546-88*k+3*Math.sin(time*3)-36*away;
 const size=1.07-.12*k-.58*away;
 const tilt=.019*Math.sin(time*2.5)+(contact ? .04*rock**9 : 0);
 const height=(y-333+123*k)/(1.07-.12*k);
 boat(g,{x,y,size,time,age,height,tilt,trailX:-207*away,trailY:14+185*Math.min(1,away*4)});
 const guide=low??steep;
 if(!guide)return;
 const {glow,dab}=oil(g,435);
 const u=guide.x*1000,v=(guide.low??guide.steep)*600;
 const target=136+150*((guide.x-.5)/.29)**2;
 // Keep the lift marks outside the user's own brush width.
 const flash=still?1:rock**6;
 glow(u,v,52+37*flash,'#ff6335ce');
 for(let i=0;i<8;i++){
  const a=i*.785,d=16+23*flash;
  dab(u+Math.cos(a)*d,v+Math.sin(a)*d,u+Math.cos(a)*(d+19),v+Math.sin(a)*(d+15),7,'#ffde72')
 }
 for(let i=0;i<4;i++){
  const p=(i/4+time*.55)%1,w=v+(target-v)*p;
  dab(u-12,w,u+12,w-1,4+5*p,'#ffe79cd6',low?-10:10)
 }
 glow(u,target,52,'#ffcc42b2')
}

// Two weathered wedges show how far the keystone must sit across the rim.
// The lip and lower tooth remain visible on either side of the player's ink.
function wedges(g,{sections,solid},time){
 const {rand,dab,line,glow,pick}=oil(g,367);
 for(const j of [4,12,8]){
  const y=600*sections[j].paint.y,tall=j===8,filled=!tall||solid;
  const rise=600*(sections[j+1].paint.y-sections[j-1].paint.y);
  g.save();g.translate(sections[j].x*1000,y);g.rotate(tall?0:Math.atan2(rise,72.5));
  if(!tall)g.scale(.73,.7);
  if(filled)glow(0,0,tall?92:72,'#fdb435a1');
  else glow(0,-37,68+9*Math.sin(time*3),'#ffb74178');
  const face=filled?'#e7a12d':'#111d36',rim=filled?'#fff093':'#ad6437';
  for(let k=0;k<23;k++){
   const y=-52+k*4.6,w=39-k*.87;
   line(-w,y+6,w,y+4,11,'#211934');
   line(-w+2,y,w-2,y-2,7,face);
   const x=rand(-w,w*.45);
   dab(x,y,x+rand(5,w*.55),y+rand(-4,3),rand(2,7),
    filled?pick(['#ffdb3d','#cb691b','#ffe76c','#f0b736']):'#28324f')
  }
  for(const d of [-1,1]){
   line(d*39,-53,d*20,50,5,d<0?rim:'#8a4c26');
   dab(d*34,-45,d*21,19,4,filled?'#fff8b6':'#864622')
  }
  line(-39,-52,39,-54,7,rim,1);
  line(-18,50,19,48,5,rim,-2);
  if(filled)for(let k=0;k<3;k++)dab(-17+10*k,-41,-11+7*k,31,8,'#fff08dd4',-6);
  for(let k=0;k<32;k++){
   const x=rand(-23,19),y=rand(-49,40);
   dab(x,y,x+rand(-6,6),y+rand(4,12),rand(2,5),
    filled?pick(['#fff9a877','#e687277e','#99543c66']):'#74749a36')
  }
  g.restore()
 }
}
function draw(g,paths,night,frame){
 g.save();river(g);
 const state=spans.get(paths)??masonry(paths),{sections,bearing}=state,{dab,glow,line}=oil(g,1);
 if(frame&&!frame.painting)spans.set(paths,state);
 const time=!frame||frame.reduced?0:frame.time;
 // Broken reflections of the arch undulate below the hull.
 for(const {x,paint} of sections){
  if(!paint)continue;
  const u=x*1000,y=596-paint.y*163;
  for(let i=0;i<4;i++){
   const v=y+4*i+5*Math.sin(17*x+time*2+i);
   dab(u-26,v,u+29,v+3,6,bearing?'#ffd4779c':'#df7a4359')
  }
 }
 passage(g,state,frame);
 // Impasto catches light on the upper edge. Thin sections weep pigment
 // until the brush doubles back or a knife lays down a full ridge.
 for(const [j,{x,paint}] of sections.entries()){
  if(!paint)continue;
  const u=x*1000,y=paint.y*600;
  const next=sections[j+1];
  if(next?.paint&&Math.abs(next.paint.y-paint.y)<.135){
   const b=next.x*1000,z=next.paint.y*600;
   const thick=bearing||paint.strong&&next.paint.strong;
   line(u,y+5,b,z+5,thick?27:13,'#301e31');
   line(u,y,b,z,thick?26:12,thick?'#b8622d':'#7f422e');
   if(thick){
    dab(u-3,y-11,b+3,z-11,7,'#ffe289',-4);
    dab(u-3,y+10,b+3,z+10,5,'#df843f',2)
   }
  }
  if(bearing||paint.strong)glow(u,y,49,'#ffb33e7b');
  else if(j%2||next?.paint?.strong){
   const fall=(time*.76+.31*j)%1,v=y+10+fall*fall*65;
   line(u,y,u+1,y+17,5,'#d08241');
   dab(u,v,u+2,v+16,8,'#ffbe57')
  }
 }
 if(bearing)wedges(g,state,time);
 g.restore()
}
export const puzzle={
 place:'Bäcken · Två stränder',prompt:'Bygg en bro som båten ryms under',ink:5,colors:[5,0],
 observation:'Två murar slutar mitt i luften. På båten höjs en lykta.',
 idea:'Teglet visar färgen, lyktan visar höjden. Där färgen rinner saknas styrka.',
 how:'Måla två bågar i bränd sienna ovanpå varandra mellan fästena, eller en med palettkniven. Sätt en gul sten i mitten.',
 guidance(paths){
  if(span(paths).bearing)return {
   prompt:'Lås valvet med slutstenen',
   idea:'Två gyllene stenar griper om valvet. Jämför dem med den tomma platsen mellan dem.',
   how:'Dra ett kort solgult streck uppifrån och ner genom den mörka öppningen mitt på bågen.'
  }
 },
 exampleFrom:paths=>span(paths).bearing?2:0,
 exampleHere(paths){
  const {bearing,sections}=span(paths);
  return bearing?[wedge(sections[8].paint.y)]:example()
 },
 ok:'Bron bär och båten ryms',give:'bygga bron',example,check,draw
};
