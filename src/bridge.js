import {oil,underpaint} from './quay.js';

const lip=.475;
function example(){
 return [0,1].map(layer=>Array.from({length:41},(_,j)=>{
  const t=(layer?40-j:j)/40;
  return [.21+.58*t,lip-(1.14-layer*.105)*t*(1-t),5,9,0]
 }))
}

// Sample the wet span at regular intervals, not once per pointer event.
// One path deposits at most one layer per section, even when drawn slowly.
function span(paths){
 const sections=Array.from({length:17},(_,j)=>({x:.21+.58*j/16,hits:[]}));
 let low=false,steep=false;
 for(const path of paths){
  if(path.length<2||path[0][2]!==5)continue;
  const samples=[];
  for(const {x} of sections){
   let best=.043,sample;
   for(let j=1;j<path.length;j++){
    const [u,v,,w=9,tool=0]=path[j-1],[a,b,,r=9]=path[j];
    const t=a===u?.5:Math.min(1,Math.max(0,(x-u)/(a-u)));
    const d=Math.abs(u+(a-u)*t-x);
    if(d>=best)continue;
    best=d;
    sample={y:v+(b-v)*t,thick:tool===1||tool===0&&w+(r-w)*t>=13}
   }
   samples.push(sample)
  }
  for(const [j,p] of samples.entries()){
   if(!p)continue;
   const d=Math.abs(j-8)/8;
   if(p.y>.318+.27*d*d){low=true;continue}
   if(p.y<.092+.245*d*d){steep=true;continue}
   sections[j].hits.push(p)
  }
 }
 // Trace continuous alternatives between the stones. Extra attempts
 // are harmless, and overlapping layers only reinforce nearby paint.
 let previous=[];
 for(const [j,section] of sections.entries()){
  const {hits}=section;
  for(const p of hits){
   const strength=p.thick||hits.some(q=>q!==p&&Math.abs(q.y-p.y)<.105);
   const from=j?Math.max(-Infinity,...previous.filter(q=>Math.abs(p.y-q.y)<.135).map(q=>q.score)):0;
   p.score=from+Number(strength)
  }
  previous=hits
 }
 const complete=previous.some(p=>Number.isFinite(p.score));
 const solid=previous.some(p=>p.score>=13);
 return {sections,complete,solid,low,steep}
}
function check(paths){
 const {sections,complete,solid,low,steep}=span(paths);
 if(solid)return {kind:'ink'};
 if(complete)return {partial:true,error:'För tunt! Måla samma båge igen eller byt till palettkniv.'};
 if(low)return {error:'Lyktan tar i. Lyft bågen högre över båten.'};
 if(steep)return {error:'Bron blir för brant. Gör bågen lite flackare.'};
 if(sections.some(s=>s.hits.length))return {partial:true,error:'Bind ihop de två gyllene brofästena utan glipor.'};
 return {error:'Välj bränd sienna och måla en båge mellan brofästena.'}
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
 // Lantern high on the little mast, with a warm echo below the hull.
 line(499,417,500,219,10,dark);line(496,412,498,220,3,'#da9a43');
 for(let i=0;i<36;i++)line(490,300+i*3,487-i*2.2,300+i*3,5,pick(['#ca6631','#a64824','#e17d3d']),6);
 glow(500,245,86,'#ffda4595');line(500,232,500,253,42,dark);
 line(500,232,500,253,27,gold);line(499,236,499,250,14,cream);
 line(366,407,628,406,38,dark,82);line(354,389,643,387,10,'#b2542f',78);line(351,383,646,382,5,'#ffbf51',77);
 for(let i=0;i<179;i++){
  const x=r(338,603),y=r(463,557);
  dab(x,y,x+r(13,66),y+r(-6,5),r(2,9),pick(['#e391429f',dark,'#243559','#070e23a4']))
 }
});
function draw(g,paths){
 g.save();river(g);
 const {sections,complete,solid}=span(paths),{dab,glow,line}=oil(g,1);
 for(const {x,hits} of sections){
  if(!hits.length)continue;
  const y=hits.at(-1).y*600;
  dab(x*1000-31,572-y*.32,x*1000+33,573-y*.32,9,solid?'#ffd4779c':'#df7a4359');
  if(solid)glow(x*1000,y,61,'#ffb33e7b')
 }
 if(complete){
  glow(500,241,129,solid?'#ffeb7888':'#ffc72733');
  if(solid)line(498,236,499,245,23,'#fffaae')
 }
 g.restore()
}
export const puzzle={
 place:'Stenbron · I spegelbilden',prompt:'Måla ett valv åt båten',ink:5,colors:[5],
 how:'Måla bågen i två lager bränd sienna eller dra en gång med palettkniv.',
 ok:'Bron bär och båten ryms',give:'låta båten passera',example,check,draw
};
