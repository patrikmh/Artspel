// A small oil study at the quay. Positions are in paper space rather
// than CSS pixels, so a stroke still reaches its lantern after rotation.
const lights=[[.217,.224,0],[.487,.133,2],[.789,.299,0]];
const edge=.5;
function example(){
 return lights.map(([x,y,ink])=>Array.from({length:33},(_,i)=>
  [x+.009*Math.sin(.46*i),edge+.02+(edge-y-.02)*i/32,ink]))
}

// A long pull or several short strokes can bridge the same two flecks.
// Merge overlapping intervals, keeping wrong-colour guesses harmless.
function reflect(paths){
 return lights.map(([x,y,ink])=>{
  const parts=[];
  let wrong=false,long=false;
  const tip=1-y;
  for(const path of paths){
   if(path.length<2)continue;
   let lo=1,hi=0;
   for(const [u,v] of path){
    if(Math.abs(x-u)>.081){lo=0;break}
    lo=Math.min(lo,v);hi=Math.max(hi,v)
   }
   if(lo<edge-.064||hi-lo<.013)continue;
   if(path[0][2]!==ink){wrong=true;continue}
   if(hi>tip+.087){long=true;continue}
   parts.push([lo,hi])
  }
  let end=edge;
  for(const [a,b] of parts.sort((p,q)=>p[0]-q[0]))if(a<=end+.073)end=Math.max(end,b);
  return {x,y,ink,tip,wrong,long,end,lit:end>=tip-.064}
 })
}
function check(paths){
 const echoes=reflect(paths),missing=echoes.filter(e=>!e.lit);
 if(!missing.length)return {kind:'ink'};
 const next=missing.find(e=>e.wrong||e.long||e.end>edge)??missing[0];
 const name=next.ink===2?'isblått':'solgult';
 const side=next.x<.3?'till vänster':next.x>.7?'till höger':'i mitten';
 let error='Måla med '+name+' från kajen till glittret '+side+'.';
 if(next.wrong)error='Lyktan '+side+' vill ha '+name+'. Måla över det andra draget.';
 else if(next.long)error='Dra lite kortare '+side+'. Sluta vid glittret.';
 else if(next.end>edge)error='Fortsätt med '+name+' ned till glittret '+side+'.';
 return {error,partial:missing.length<3}
}

// Shared by the two plein-air boards. Paint the many fine, unmoving
// strokes only once. The reacting lights and flowers stay on top.
export function underpaint(scene){
 let sheet;
 return ctx=>{
  if(typeof document==='undefined'){scene(ctx);return}
  if(!sheet){
   sheet=document.createElement('canvas');
   sheet.width=1300;sheet.height=780;
   const g=sheet.getContext('2d');g.scale(1.3,1.3);scene(g)
  }
  ctx.drawImage(sheet,0,0,1000,600)
 }
}
export function oil(g,seed){
 const rand=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=list=>list[Math.floor(rand(0,list.length))];
 function line(x,y,u,v,r,c,bend=0){
  g.lineCap='round';g.lineWidth=r;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);
  g.quadraticCurveTo((x+u)*.5,(y+v)*.5+bend,u,v);g.stroke()
 }
 function dab(x,y,u,v,r,c,bend=0){
  const k=.5*r/(Math.hypot(u-x,v-y)||1),dx=k*(v-y),dy=k*(x-u);
  const a=(x+u)/2,b=(y+v)/2+bend;
  g.fillStyle=c;g.beginPath();g.moveTo(x+.58*dx,y+.58*dy);
  g.quadraticCurveTo(a+1.5*dx,b+1.5*dy,u,v);
  g.quadraticCurveTo(a-1.6*dx,b-1.6*dy,x-.75*dx,y-.75*dy);g.fill()
 }
 function glow(x,y,r,ink){
  const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,ink);gr.addColorStop(1,ink.slice(0,7)+'00');
  g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)
 }
 return {rand,pick,dab,line,glow}
}

const harbour=underpaint(g=>{
 const {rand:r,pick,dab,line,glow}=oil(g,561);
 const ink='#071731',ochre='#e9a43c';
 const sky=g.createLinearGradient(0,0,0,600);
 for(const [y,c] of [[0,'#0e3271'],[.27,'#356f9a'],[.49,'#276490'],[.5,'#0f395e'],[1,'#0e1e46']])sky.addColorStop(y,c);
 g.fillStyle=sky;g.fillRect(0,0,1000,600);
 // Swept clouds along the river and corrugated blue water.
 for(let i=0;i<5600;i++){
  const x=r(-70,1000),y=r(0,605),water=y>300,d=r(12,water?75:52);
  const dy=water?r(-4,4):d*(.25*Math.sin(.016*x+.009*y)+.19*Math.sin(.012*x-.02*y));
  const color=pick(water?['#308aad67','#080d3585','#427fbd78','#1f5a997a','#1a5599aa','#070a3233']:
   ['#11429399','#376ba57f','#6db0ba88','#94c4c052','#2f479696','#25488272']);
  dab(x,y,x+d,y+dy,r(3,14),color,r(-5,5));
  if(i%4===0)dab(x,y-2,x+d*.9,y-2+dy*.9,1.6,'#86d5ec45')
 }
 for(const [x,y] of [[95,79],[354,47],[676,107],[838,51],[957,103]]){
  glow(x,y,41,'#ffe2749f');
  for(let i=0;i<31;i++){
   const h=r(4,21),a=r(0,6.28);
   dab(x+h*Math.cos(a),y+h*Math.sin(a),x+h*Math.cos(a+.78),y+h*Math.sin(a+.78),r(2,5),pick(['#ecd558','#8db2b6','#f3f48c']))
  }
  line(x,y-1,x+1,y+1,11,'#fff5b4')
 }
 // Broken roofline on the far bank.
 for(let x=-15;x<1000;){
  const w=r(28,66),y=r(168,222),h=r(21,46),c=pick(['#172f4a','#233a60','#314968','#203766']);
  g.fillStyle=c;g.fillRect(x,y,w,268-y);
  g.beginPath();g.moveTo(x,y);g.lineTo(x+w*.58,y-h);g.lineTo(x+w,y);g.fill();
  line(x-1,y,x+w*.58,y-h,7,ink);line(x+w*.58,y-h,x+w,y,8,ink);
  line(x-1,y-3,x+w*.58,y-h-2,2,'#ac8053');
  line(x,y,x,264,4,ink);
  for(let j=0;j<20;j++){
   const u=x+r(2,w),v=r(y,257);dab(u,v,u+r(-3,4),v+r(6,23),r(1,6),'#60889942')
  }
  for(let u=x+9;u<x+w-4;u+=15)for(let v=y+11;v<259;v+=22){
   line(u,v,u+1,v+10,9,ink);
   if(r()<.59)dab(u,v,u+.4,v+9,7,pick(['#e89b31','#d16c26','#ffce74']))
  }
  x+=w
 }
 for(let i=0;i<92;i++){
  const x=r(-30,1000),y=r(262,300);
  dab(x,y,x+r(30,132),y+r(-5,5),r(10,21),pick([ink,'#0d2135','#101833','#102b4b']))
 }
 line(0,298,1000,300,5,'#092344');
 for(let i=0;i<70;i++){
  const x=r(-20,1000),y=r(291,304);
  dab(x,y,x+r(10,42),y+r(-3,3),r(1,6),pick(['#699cae','#14609a','#db9243']))
 }
 // A lateen sail in the lee of the right-hand lantern.
 line(655,382,665,264,5,ink);line(658,381,668,263,1.6,ochre);
 for(let i=0;i<21;i++){
  const u=i/21;
  line(662-8*u,276+u*77,660-67*u,277+u*77,6,i>16?'#b95125':pick(['#df9f53','#f8ca75','#d69041']),u*9)
 }
 line(666,277,710,368,2,'#e1aa72');
 line(574,365,717,364,18,ink,36);line(567,354,728,354,6,'#692d22',33);line(568,351,728,351,3,'#ec9036',31);
 for(let i=0;i<80;i++){
  const x=r(575,690),y=r(394,469);
  dab(x,y,x+r(3,31),y+r(-3,3),r(2,6),pick(['#eea95177','#ba5a3333','#04173388']))
 }
 for(const [u,v,idx] of lights){
  const x=u*1000,y=v*600,c=idx===2?'#68caff':'#ffc125';
  line(x,292,x+2,y,13,ink);line(x-4,288,x-3,y,2.4,c);
  line(x-10,292,x+10,292,11,ink);
  glow(x,y,110,c+'c9');
  for(let i=0;i<180;i++){
   const a=r(0,6.28),h=r(22,76),b=a+r(.15,.83);
   dab(x+h*Math.cos(a),y+h*Math.sin(a),x+h*Math.cos(b),y+h*Math.sin(b),r(2,9),c+(h<48?'95':'42'))
  }
  line(x,y-38,x,y+14,6,ink);line(x-25,y-24,x+25,y-24,7,ink,-15);
  g.fillStyle=c;g.fillRect(x-19,y-22,38,44);
  line(x,y-12,x+1,y+11,21,idx===2?'#dafeff':'#fff9af');
  for(const d of [-1,1])line(x+d*21,y-20,x+d*16,y+22,5,ink);
  line(x-16,y+22,x+18,y+22,7,ink);
  // Two separated flares bracket the missing reflection.
  for(const v of [315,600-y]){
   glow(x,v,55,c+'b8');
   for(let j=0;j<39;j++){
    const dx=r(-32,20),dy=r(-16,17);
    dab(x+dx,v+dy,x+dx+r(8,33),v+dy+r(-4,4),r(2,8),c+'ae')
   }
   line(x-12,v,x+13,v,6,'#fffbd9',2)
  }
 }
});

function draw(g,paths){
 g.save();harbour(g);
 const {rand,pick,dab,glow}=oil(g,2314);
 for(const {x,ink,tip,end,lit} of reflect(paths)){
  const blue=ink===2,swatches=blue?['#c0f8ff','#58c5fb','#9dd6e1']:['#ffc324','#ed8728','#fff095'];
  const X=x*1000,Y=(lit?tip:Math.min(tip,end))*600;
  if(end===edge)continue;
  for(let y=308;y<Y;y+=2){
   const u=X+rand(-43,7),v=u+rand(23,61);
   dab(u,y,v,y+rand(-3,4),rand(2,7),pick(swatches),rand(-7,7))
  }
  glow(X,Y,lit?92:39,blue?'#c3eeffb0':'#ffce37a8');
  if(lit)for(let j=0;j<29;j++){
   const y=Y+rand(-15,31);
   dab(X-rand(6,69),y,X+rand(13,66),y+rand(-3,3),rand(1,4),pick(swatches))
  }
 }
 g.restore()
}
export const puzzle={
 place:'Hamnen',prompt:'Spegla de tre lyktorna',ink:0,colors:[0,2],
 how:'Måla från kajen till glittret i vattnet. Låna färgen från varje lykta.',
 ok:'Tre ljus i vattnet',give:'leda båten ut ur hamnen',example,check,draw
};
