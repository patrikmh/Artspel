import {boat,oil,underpaint} from './quay.js';

const lip=.475;
// paint.js shares a geometry snapshot across animation frames until
// the next input sample. Reuse its section graph on those idle frames.
const spans=new WeakMap();
function example(){
 return [0,1].map(layer=>Array.from({length:41},(_,j)=>{
  const t=(layer?40-j:j)/40;
  return [.21+.58*t,lip-(1.14-layer*.105)*t*(1-t),5,9,0]
 }))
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
 const complete=!!best,solid=complete&&best.score>=13;
 for(let i=sections.length-1;i>=0;i--){
  const s=sections[i];
  s.paint=best??s.hits.at(-1);
  best=best?.from
 }
 const missing=sections.filter(s=>!s.paint).sort((a,b)=>Math.abs(a.x-.5)-Math.abs(b.x-.5));
 const low=missing.find(s=>s.low!=null),steep=missing.find(s=>s.steep!=null);
 return {sections,complete,solid,low,steep}
}
const side=x=>x<.415?'till vänster':x>.585?'till höger':'i mitten';
function check(paths){
 const {sections,complete,solid,low,steep}=span(paths);
 if(solid)return {kind:'ink'};
 if(complete){
  const thin=sections.filter(s=>!s.paint.strong);
  const where=thin.length>9?'bågen':'bågen '+side(thin[Math.floor(thin.length/2)].x);
  return {partial:true,error:'Färgen droppar. Förstärk '+where+' med ett lager till.'}
 }
 if(low)return {error:'Lyktan tar i. Lyft bort draget och höj bågen '+side(low.x)+'.'};
 if(steep)return {error:'För brant. Sänk bågen '+side(steep.x)+'.'};
 if(sections.some(s=>s.paint)){
  const gap=sections.find(s=>!s.hits.some(p=>Number.isFinite(p.score)));
  return {partial:true,error:'Fyll glipan '+side(gap.x)+'. Låt dragen överlappa.'}
 }
 return {error:'Dra en båge i bränd sienna mellan de gula fästena.'}
}

const river=underpaint(g=>{
 const {rand:r,pick,dab,line,glow}=oil(g,719);
 const dark='#091733',gold='#ffd344',cream='#fff9ab',water=419;
 const sky=g.createLinearGradient(0,0,0,600);
 for(const [t,c] of [[0,'#0c2760'],[.47,'#4681a7'],[.69,'#3f7798'],[.7,'#123761'],[1,'#0c1c49']])sky.addColorStop(t,c);
 g.fillStyle=sky;g.fillRect(0,0,1000,600);
 for(let i=0;i<5100;i++){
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
 // The far shore and its broken reflection.
 for(let x=0;x<1000;x+=8){
  const y=310+23*Math.sin(x*.019)+9*Math.cos(.047*x);
  line(x,y,x,421,14,pick(['#17386b','#1d4176','#204a7f']));
 }
 for(let x=0;x<1000;x+=43){
   const h=349+15*Math.sin(x*.019)+r(-17,22);
   g.fillStyle=pick(['#16284b','#1d3252','#14264a']);
   g.fillRect(x-21,h,43,419-h);
   g.beginPath();g.moveTo(x-21,h);g.lineTo(x,h-23);g.lineTo(x+21,h);g.fill();
   line(x-21,h,x,h-23,7,dark);line(x,h-23,x+21,h,7,dark);
   dab(x-21,h-1,x,h-24,3,'#937042');
   for(let j=0;j<3;j++){
    const u=x+r(-15,15);dab(u,h+9,u+1,h+21,7,'#f1ab46');
    for(let k=0;k<8;k++){
     const v=r(424,838-h);
     dab(u-12,v,u+r(1,17),v+r(-3,4),r(2,5),'#ffbc545b')
    }
   }
 }
 for(const sign of [-1,1]){
  g.save();if(sign<0){g.translate(1000,0);g.scale(-1,1)}
  for(let i=0;i<620;i++){
   const x=r(0,181),y=r(55+1.1*x,306);
   dab(x,y,x+r(-23,23),y-r(10,83),r(6,23),pick([dark,'#10273a','#0d3345','#254a48','#275354']))
  }
  for(let j=0;j<6;j++)for(let k=-1;k<5;k++){
   const x=k*53+j%2*22,y=276+j*31;
   if(x>171)continue;
   line(x,y,x+50,y+2,35,dark);line(x,y,x+49,y+1,27,pick(['#745232','#a45a31','#694635','#986336']));
   dab(x-5,y-7,x+51,y-8,6,'#efaa56')
  }
  for(let i=0;i<330;i++){
   const x=r(-12,176),y=r(450,607);
   dab(x,y,x+r(8,68),y+r(-5,5),r(2,11),pick(['#7946298d','#173b53','#31243395','#cb893878']))
  }
  line(-20,276,214,285,23,dark,-15);line(-20,276,214,285,15,'#cb7439',-15);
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

function draw(g,paths,night,frame){
 g.save();river(g);
 const state=spans.get(paths)??span(paths),{sections,solid}=state,{dab,glow,line}=oil(g,1);
 if(frame&&!frame.painting)spans.set(paths,state);
 const time=!frame||frame.reduced?0:frame.time;
 // Broken reflections of the arch undulate below the hull.
 for(const {x,paint} of sections){
  if(!paint)continue;
  const u=x*1000,y=596-paint.y*163;
  for(let i=0;i<4;i++){
   const v=y+4*i+5*Math.sin(17*x+time*2+i);
   dab(u-26,v,u+29,v+3,6,solid?'#ffd4779c':'#df7a4359')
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
   const thick=solid||paint.strong&&next.paint.strong;
   line(u,y+5,b,z+5,thick?27:13,'#301e31');
   line(u,y,b,z,thick?26:12,thick?'#b8622d':'#7f422e');
   if(thick){
    dab(u-3,y-11,b+3,z-11,7,'#ffe289',-4);
    dab(u-3,y+10,b+3,z+10,5,'#df843f',2)
   }
  }
  if(solid||paint.strong)glow(u,y,49,'#ffb33e7b');
  else if(j%2||next?.paint?.strong){
   const fall=(time*.76+.31*j)%1,v=y+10+fall*fall*65;
   line(u,y,u+1,y+17,5,'#d08241');
   dab(u,v,u+2,v+16,8,'#ffbe57')
  }
 }
 g.restore()
}
export const puzzle={
 place:'Stenbron · I spegelbilden',prompt:'Måla ett valv åt båten',ink:5,colors:[5],
 how:'Dra en båge mellan de gula fästena. Måla långsamt för tjockare färg.',
 ok:'Bron bär och båten ryms',give:'låta båten passera',example,check,draw
};
