// A small oil study at the quay. Positions are in paper space rather
// than CSS pixels, so a stroke still reaches its lantern after rotation.
const lights=[[.217,.224,0],[.487,.133,2],[.789,.299,0]];
const edge=.5;
// Slant is shared by the working lantern, the moving water, the player's
// three reflections and their visual response. Height still mirrors height.
const drift=(x,y)=>x+.56*Math.max(0,y-edge);
function example(){
 return lights.map(([x,y,ink])=>Array.from({length:33},(_,i)=>{
  const v=edge+.012+(edge-y-.012)*i/32;
  return [drift(x,v)+.009*Math.sin(.46*i),v,ink]
 }))
}

// A long pull or several short strokes can bridge the same two flecks.
// Merge overlapping intervals, keeping wrong-colour guesses harmless.
function reflect(paths){
 return lights.map(([x,y,ink])=>{
  const parts=[];
  let issue;
  const tip=1-y;
  for(const path of paths){
   if(path.length<2)continue;
   let lo=1,hi=0,start,miss=false;
   for(const [u,v] of path){
    if(Math.abs(drift(x,v)-u)>.081)miss=true;
    if(v<lo){lo=v;start=u}
    hi=Math.max(hi,v)
   }
   if(lo<edge-.064||hi-lo<.013)continue;
   if(miss){
    if(lo<=edge+.073&&Math.abs(start-x)<.081){
     issue=hi>tip+.087?'long':'across'
    }
    continue
   }
   if(path[0][2]!==ink){issue='wrong';continue}
   if(hi>tip+.087){issue='long';continue}
   issue=undefined;
   parts.push([lo,hi])
  }
  let end=edge,gap;
  for(const [a,b] of parts.sort((p,q)=>p[0]-q[0])){
   if(a<=end+.073)end=Math.max(end,b);
   else{gap=a;break}
  }
  return {x,y,ink,tip,issue,end,gap,lit:end>=tip-.064}
 })
}
function check(paths){
 const echoes=reflect(paths),missing=echoes.filter(e=>!e.lit);
 if(!missing.length)return {kind:'ink'};
 const next=missing.find(e=>e.gap||e.end>edge)??missing.find(e=>e.issue)??missing[0];
 const name=next.ink===2?'isblått':'solgult';
 const side=next.x<.3?'till vänster':next.x>.7?'till höger':'i mitten';
 let error='Ljuset '+side+' når bara till kajkanten. Hur faller det från den första lyktan?';
 if(next.gap)error='Glittret '+side+' bryts av en mörk lucka.';
 else if(next.issue==='long')error='Speglingen '+side+' behöver bli kortare. Jämför med stolpens höjd.';
 else if(next.issue==='across')error='Strömmen bär bort ljuset '+side+'. Se hur den första lyktans sken lutar.';
 else if(next.issue==='wrong')error='Lyktan '+side+' lyser i '+name+'. Vattnet har en annan färg.';
 else if(next.end>edge)error='Skenet '+side+' är kortare än stolpen ovanför.';
 if(missing.length<3)error=(3-missing.length)+' av 3 lyser. '+error;
 return {error,partial:missing.length<3||next.end>edge||!!next.gap,ink:next.ink}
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

// The same village from street level and upstream. Vary eaves, perspective
// and window blinds per house, then break its light across the water.
export function riverfront(g,bank,seed){
 const {rand:r,pick,dab,line,glow}=oil(g,seed);
 const dark='#091733',far=bank>300;
 const ridge=x=>bank-(far?58:64)+14*Math.sin(x*.019)+9*Math.cos(x*.043);
 // Windows cast narrow, discontinuous bands. Avoid the three paths
 // directly beneath the quay lamps so their glints remain distinct.
 function shutter(x,y,w){
  const lit=r()<.45,light=pick(['#eb9a3e','#ffcb63','#f9d984','#cc6b27']);
  dab(x-1,y-2,x+.35,y+w*1.55,w+2,lit?dark:'#0a1735ba');
  if(!lit)return;
  dab(x,y-2,x+r(-1,1),y+w*1.3,w,light);
  dab(x-2,y+2,x+1,y+w*1.2,1.3,'#72392699');
  if(w>6){
   glow(x,y+w*.5,13,light+'47');
   dab(x-1,y,x+w/2,y,1.4,'#fffac4')
  }
  if(!far&&lights.some(p=>Math.abs(p[0]*1000-x)<53))return;
  for(let i=0;i<5;i++){
   const u=x+r(-15,8),v=bank+(far?7:39)+r(0,bank-y);
   dab(u,v,u+r(8,34),v+r(-3,4),r(2,5),light+(far?'75':'47'),r(-3,3))
  }
 }
 // The steeple remains recognisable in the far silhouette of the town.
 const sx=far?341:333,base=ridge(sx),top=base-(far?58:77);
 for(let i=-13;i<=13;i+=4)line(sx+i,base+35,sx+i*.89,top,6,i<2?'#17233b':'#354663');
 line(sx-13,top+3,sx+14,top+1,6,dark);
 for(let i=-15;i<=15;i+=3)line(sx+i,top,sx-4,top-49,4,i<-9?'#8f7748':dark);
 line(sx-4,top-47,sx-5,top-65,2.4,dark);
 line(sx-10,top-58,sx+1,top-59,2,dark);
 glow(sx,top+13,18,'#d987277a');
 for(const dx of [-5,4])dab(sx+dx,top+9,sx+dx+1,top+20,5,'#ecc268');
 for(let x=-28;x<1000;){
  const w=r(33,71),y=ridge(x)+r(-17,21),h=r(15,35);
  const a=x+r(.22,.55)*w,b=Math.min(x+w-4,a+r(.06,.52)*w),slant=r(-6,6);
  const c=pick(['#163358','#224365','#34475c','#213966','#446076']);
  g.fillStyle=c;g.beginPath();g.moveTo(x,bank);g.lineTo(x-3,y);
  g.lineTo(a,y-h);g.lineTo(b,y-h+slant);g.lineTo(x+w,y+slant);g.lineTo(x+w,bank);g.fill();
  for(let j=0;j<13;j++){
   const u=x+r(2,w),v=r(y,bank-8);
   dab(u,v,u+r(-4,3),v+r(7,22),r(1,7),pick(['#82adb748','#0b183c73','#648e9a6e']))
  }
  // An angled plane of roof tiles, occasionally broken by a chimney.
  const right=x+w+3;
  for(let j=0;j<13;j++){
   const k=j/12;
   line(a+(b-a)*k,y-h+slant*k,x+w*.55+(right-x-w*.55)*k,y+slant*k,4,
    pick(['#101d44','#122641','#27385b','#4a4142']),r(-3,3))
  }
  if(r()<.37){
   line(a+6,y-h+8,a+5,y-h-8,6,dark);
   dab(a+1,y-h-8,a+10,y-h-10,3,'#937555')
  }
  line(x-4,y,a,y-h,5,dark);line(a,y-h,b,y-h+slant,4,dark);
  line(b,y-h+slant,right,y+slant,5,dark);line(x-1,y,x+1,bank,3,dark);
  dab(x-5,y-2,a,y-h-3,3,pick(['#e4ad55','#97734a','#7390a0']),-3);
  dab(x+w*.54,y-1,right,y+slant,4,dark);
  dab(a,y-h,b,y-h+slant,2,'#7596a4');
  const cols=w>49?3:2,rows=bank-y>68?3:2;
  for(let j=0;j<cols;j++){
   const u=x+w*(j+.5)/cols;
   for(let k=0;k<rows;k++){
    const v=y+slant*j/cols+9+k*(bank-y-11)/rows;
    if(v<bank-11)shutter(u+r(-2,2),v,r(4,8))
   }
  }
  if(w>57)dab(x+w*.49,bank-17,x+w*.5,bank+1,14,dark);
  x+=w
 }
 for(let i=0;i<58;i++){
  const x=r(-20,1000),v=bank+r(-3,4);
  dab(x,v,x+r(14,68),v+r(-3,3),r(2,9),pick([dark,'#1b3853','#3d5d71']))
 }
}

const harbour=underpaint(g=>{
 const {rand:r,pick,dab,line,glow}=oil(g,561);
 const ink='#071731';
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
 for(const [x,y] of [[95,79],[369,47],[676,107],[838,51],[957,103]]){
  glow(x,y,41,'#ffe2749f');
  for(let i=0;i<31;i++){
   const h=r(4,21),a=r(0,6.28);
   dab(x+h*Math.cos(a),y+h*Math.sin(a),x+h*Math.cos(a+.78),y+h*Math.sin(a+.78),r(2,5),pick(['#ecd558','#8db2b6','#f3f48c']))
  }
  line(x,y-1,x+1,y+1,11,'#fff5b4')
 }
 riverfront(g,268,491);
 for(let i=0;i<92;i++){
  const x=r(-30,1000),y=r(262,300);
  dab(x,y,x+r(30,132),y+r(-5,5),r(10,21),pick([ink,'#0d2135','#101833','#102b4b']))
 }
 line(0,298,1000,300,5,'#092344');
 for(let i=0;i<70;i++){
  const x=r(-20,1000),y=r(291,304);
  dab(x,y,x+r(10,42),y+r(-3,3),r(1,6),pick(['#699cae','#14609a','#db9243']))
 }
 // One small lamp is already whole. Its light scatters into descending
 // ribbons, worked across the current in little strokes of pearl.
 for(const [u,v,idx] of [[.055,.287,1],...lights]){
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
  glow(x,312,55,c+'b8');
  for(let j=0;j<39;j++){
   const dx=r(-32,20),dy=r(-16,17);
   dab(x+dx,312+dy,x+dx+r(8,33),312+dy+r(-4,4),r(2,8),c+'ae')
  }
  line(x-12,312,x+13,312,6,'#fffbd9',2);
  if(idx===1)for(let v=302;v<600-y;v+=2){
   const p=drift(u,v/600)*1000+6*Math.cos(.18*v);
   dab(p-r(3,36),v,p+r(8,31),v+r(-4,4),r(4,10),pick(['#f29431','#ffdf5a','#fff2bc']),-3);
   if(v%8===0)glow(p,v,40,'#ffc12545')
  }
 }
});

// Both studies follow the same little boat. Anchor its hull to the water,
// so raising the lantern never moves the reflection or the wake.
export function boat(g,{x,y,size,time,height=245,tilt=0,trailX=0,trailY=0,age=0}){
 const {rand,pick,dab,line,glow}=oil(g,1723);
 const dark='#091733',gold='#ffd344',cream='#fff9ab';
 const wake=Math.hypot(trailX,trailY);
 if(wake>1&&age<5){
  g.save();g.globalAlpha=Math.min(1,(5-age)/1.5);
  const {rand,pick,dab}=oil(g,542);
  for(const side of [-1,1])for(let i=0;i<45;i++){
   const k=(i/45+time*.38)%1;
   const u=x+trailX*k+side*(66*size+90*k)+rand(-18,18);
   const v=y+trailY*k-side*.09*k*trailX+rand(-6,6);
   const dx=Math.min(34,wake*.17)*(1-k*.78);
   dab(u-dx,v,u+dx,v+rand(-4,4),rand(2,8)*(1-k),pick(['#fdd26fac','#81dbecad','#fff9bdad','#206ca7ed']),3)
  }
  g.restore()
 }
 g.save();g.translate(x,y);g.scale(size,size);
 for(let i=0;i<62;i++){
  const u=rand(-128,85),v=rand(0,81),wave=8*Math.sin(time*2+v*.17);
  dab(u+wave,v,u+wave+rand(17,58),v+rand(-3,3),rand(2,7),pick(['#f19743a6','#141630b8','#25395a','#090b26be']))
 }
 for(let i=0;i<24;i++){
  const v=rand(3,110),u=rand(-11,11)+12*Math.sin(v*.12+time*3);
  dab(u-14,v,u+rand(7,28),v+3,rand(1,6),pick(['#fc9931','#fff589','#ffd941aa']),-3)
 }
 g.rotate(tilt);
 const top=-height;
 line(0,-29,0,top+9,10,dark);line(-3,-34,-3,top+10,2.4,'#e3a34c');
 line(1,top+45,96,-44,2,'#ffd57f');
 // Short, bowed bands of ochre curl away from the spar in the wind.
 for(let j=0;j<27;j++){
  const k=j/26,v=top+62+(-top-120)*k;
  const billow=Math.sin(time*2+k*3)*Math.sin(Math.PI*k);
  const end=-9-109*k-12*billow,curvature=13*k+7*billow;
  line(-7,v,end,v-6,9,dark,curvature);
  line(-7,v-2,end+3,v-8,6,k>.77?'#ac4225':pick(['#d57c36','#eda944','#f6bd5d']),curvature);
  const span=rand(.48,1);
  dab(-6,v-3,end*span,v-10+curvature*2*span*(1-span),rand(1,4),'#ffe59c',curvature*span*span)
 }
 glow(0,top+26,89+9*Math.sin(time*4),'#ffda45ba');
 line(-17,top+8,17,top+8,10,dark,-8);
 line(0,top+19,0,top+36,39,dark);line(0,top+17,0,top+36,28,gold);
 line(-1,top+21,0,top+30,17,cream);
 line(-123,-47,123,-46,35,dark,52);
 line(-129,-52,128,-52,14,'#92341e',46);
 line(-135,-60,134,-60,7,dark,50);
 line(-134,-61,134,-63,4,'#ffb74b',49);
 dab(-108,-39,119,-42,5,'#dc7332',41);
 dab(-103,-29,96,-25,4,'#376094',25);
 // The gunwale catches the lamp in broken streaks of cadmium.
 for(let i=0;i<19;i++){
  const u=rand(-122,84),v=rand(-35,-29),end=u+rand(12,40);
  dab(u,v-.00136*u*u,end,v-.00136*end*end,rand(1.6,4),
   pick(['#894736','#f8c963','#ea7827','#622d31']),2)
 }
 g.restore()
}

function draw(g,paths,night,frame){
 g.save();harbour(g);
 const echoes=reflect(paths);
 const still=!frame||frame.reduced,time=still?0:frame.time;
 const ready=echoes.every(e=>e.lit);
 const go=ready&&(still||frame.solved);
 const age=go?(still?1.33:frame.age):0;
 const run=Math.min(1,age/3.5);
 // Sail between the two painted reflections and out towards the viewer.
 // In a saved study keep the boat in frame.
 const distance=run*run*(2-run);
 const x=696+155*distance**2+7*Math.sin(time*1.6),y=394+550*distance+3*Math.sin(time*2);
 // Loose strokes of foam reveal the current without tracing the answer.
 const water=oil(g,683);
 for(let i=0;i<38;i++){
  const f=(i*.382+time*.076)%1;
  const p=drift(water.rand(-.3,1),.5+f*.5)*1000,v=300+f*300;
  water.dab(p-31,v,p+19,v-4,5,'#85c5e87d',-4);
  water.dab(p-14,v+4,p+8,v+4,3,'#b8e3f36b')
 }
 for(const {x:u,ink,tip,end,gap,lit,issue} of echoes){
  // Independent seeds keep the other reflections still as one grows.
  const {rand,pick,dab,glow}=oil(g,Math.round(u*1000));
  const blue=ink===2,swatches=blue?['#c0f8ff','#58c5fb','#9dd6e1']:['#ffc324','#ed8728','#fff095'];
  const X=u*1000,Y=(lit?tip:end)*600,at=v=>drift(u,v/600)*1000;
  const pulse=.5+.5*Math.sin(time*3+X),color=blue?'#9ae2ff':'#ffcb41';
  glow(X,600-tip*600,50+28*pulse,color+'6e');
  for(let j=0;j<7;j++){
   const a=rand(-34,13)+12*Math.cos(time*2+j),b=315+rand(-12,10);
   dab(X+a,b,X+a+rand(8,40),b-1,rand(2,6),'#fffeda',3)
  }
  if(!lit){
   if(gap||end>edge){
    const v=(gap??tip)*600;
    glow(at(v),v,35,color+'9c');
    dab(at(v)-16,v,at(v)+18,v,7,'#fff7b4',4)
   }
   if(issue){
    const v=issue==='long'?tip*600:315;
    glow(at(v),v,61+pulse*18,'#ff764fbe')
   }
  }
  if(end===edge)continue;
  for(let v=308;v<Y;v+=3){
   const wave=Math.sin(v*.137-time*3);
   const a=at(v)+rand(-44,2)+wave*10,b=a+rand(27,65);
   dab(a,v,b,v+rand(-3,4),rand(3,8),pick(swatches),rand(-6,6));
   if(wave>.65)dab(a-9,v,b+6,v+1,4,'#fffbd89d',2)
  }
  const toe=at(Y);
  glow(toe,Y,(lit?90:41)+pulse*17,color+'ba');
  if(lit){
   for(let j=0;j<23;j++){
    const v=Y+rand(-15,24)+3*Math.sin(time*1.8+j);
    dab(toe-rand(6,69),v,toe+rand(13,66),v+rand(-3,3),rand(1,5),pick(swatches))
   }
   // Reflected light travels over the water to the waiting hull.
   for(let j=0;j<19;j++){
    const k=(j/19+time*.33)%1,a=toe+(x-toe)*k,b=Y+(y-Y)*k+24*Math.sin(k*3.14)+rand(-4,4);
    const width=rand(2,5);
    if(k>distance)dab(a-11,b,a+11,b+1,width,color+'ac')
   }
  }
 }
 boat(g,{x,y,size:.59+.51*distance,time,age,tilt:.025*Math.sin(time*2),
  trailX:-155*distance**2,trailY:-550*distance});
 g.restore()
}
export const puzzle={
 place:'Hamnen',prompt:'Ge kajen tillbaka sitt ljus',ink:0,colors:[0,2],
 observation:'Fyra lyktor brinner. Bara en glittrar i vattnet.',
 idea:'Den yttersta lyktan till vänster visar hur strömmen drar i ljuset. Vad säger stolparnas höjd om speglingarna?',
 how:'Börja under varje stolpe. Dra snett ner åt höger lika långt ner som lyktan är hög. Använd solgult, isblått och solgult.',
 exampleHere(paths){
  const echoes=reflect(paths);
  return example().filter((l,i)=>!echoes[i].lit)
 },
 ok:'Tre ljus i vattnet',give:'leda båten ut ur hamnen',example,check,draw
};
