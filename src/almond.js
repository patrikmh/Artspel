import {oil,underpaint} from './quay.js';
import {painting,route,study} from './crows.js';

const knot=[.415,.763];
const buds=[[.205,.371],[.51,.181],[.79,.402]];
const wood=ink=>ink===5||ink===4;
function example(){
 const fork=[.49,.47];
 const twig=(a,b,c,ink=5)=>Array.from({length:25},(_,i)=>{
  const t=i/24,u=1-t;
  return [0,1].map(k=>a[k]*u*u+2*b[k]*t*u+c[k]*t*t).concat(ink)
 });
 return [twig(knot,[.536,.612],fork),twig(fork,[.314,.50],buds[0]),
  twig(fork,[.438,.267],buds[1]),twig(fork,[.65,.32],buds[2]),
  twig(buds[0],[.32,.104],buds[1],0),twig(buds[1],[.716,.148],buds[2],0)]
}

// Strokes can meet anywhere, including in the middle of a previous
// stroke. Resolve connected components on coarse paper cells, independent
// of touch event rate, gesture direction, branching order or screen size.
const cell=(x,y)=>53+Math.floor(x*49.99)+52*Math.floor(y*29.99);
function network(paths,tips,accept){
 const contacts=tips.map(()=>new Set());
 const cells=new Array(52*32),links=new Int16Array(cells.length),order=[];
 const limbs=[],grafts=[];
 function dab(x,y){
  const id=cell(x,y);
  if(!cells[id])cells[id]=[x*1000,y*600];
  tips.forEach(([u,v],k)=>{
   if(Math.hypot((u-x)*1000,(v-y)*600)<56)contacts[k].add(id)
  })
 }
 for(const path of paths){
  if(path.length<2||!accept(path[0][2]))continue;
  const points=path.map(([x,y])=>[x*1000,y*600]);
  limbs.push(points);
  for(let i=1;i<path.length;i++){
   const [x,y]=path[i-1],[u,v]=path[i];
   const n=Math.max(1,Math.ceil(Math.hypot((u-x)*1000,(v-y)*600)/9));
   for(let j=0;j<=n;j++)dab(x+(u-x)*j/n,y+(v-y)*j/n)
  }
 }
 // Trace the sap outwards from the trunk, preserving a predecessor for
 // animation. A single network decides both growth and puzzle success.
 function visit(id,parent){
  if(cells[id]&&!links[id]){links[id]=parent;order.push(id)}
 }
 // Only join an isolated twig after all continuous growth stops.
 // A lifted thumb can land a little beside a previous branch.
 function graft(){
  for(const id of order){
   const [x,y]=cells[id];
   for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
    const k=id+dx+dy*52;
    if(!cells[k]||links[k])continue;
    const [u,v]=cells[k];
    if(Math.hypot(x-u,y-v)>46)continue;
    visit(k,id);grafts.push([x,y,u,v]);return
   }
  }
 }
 for(const id of contacts[0])visit(id,-1);
 const roots=Array(tips.length-1).fill(0);
 for(let i=0;i<order.length;i++){
  const id=order[i];
  for(let dy=-52;dy<=52;dy+=52)for(let dx=-1;dx<=1;dx++)visit(id+dx+dy,id);
  roots.forEach((root,k)=>{
   const cluster=contacts[k+1];
   if(!root&&cluster.has(id)){
    roots[k]=id;
    for(const next of cluster)visit(next,id)
   }
  })
  if(i===order.length-1&&accept===wood&&limbs.length>1)graft()
 }
 const branches=limbs.filter(([[x,y]])=>links[cell(x/1000,y/600)])
  .map(points=>({points,path:route(points)}));
 return {rooted:!!order.length,touched:limbs.length,grown:roots.map(Boolean),branches,grafts,roots,cells,links,order}
}
const branches=study(paths=>network(paths,[knot,...buds],wood));
const tree=study(paths=>{
 const trunk=branches(paths.filter(l=>wood(l[0]?.[2])));
 // Dust only travels between open flowers. Recompute the first bloom
 // after an undo, including a branch lifted out of the middle of the tree.
 if(trunk.grown.every(Boolean)){
  const last=paths.findLastIndex(l=>wood(l[0]?.[2]));
  const first=paths.findIndex((l,i)=>l[0]?.[2]===0&&(i>last||network(paths.slice(0,i),[knot,...buds],wood).grown.every(Boolean)));
  const pollen=network(first<0?[]:paths.slice(first),buds,c=>c===0);
  return {...trunk,pollen}
 }
 return trunk
});
function check(paths){
 const {rooted,touched,grown,pollen}=tree(paths);
 const count=grown.filter(Boolean).length;
 if(pollen){
  if(pollen.grown.every(Boolean))return {kind:'ink'};
  const waiting=pollen.grown[0]?'till höger':'högst upp';
  return {error:!pollen.touched?'Nu doftar det mandel. Humlan har guld på benen.':
   !pollen.rooted?'Pollen finns bara där humlan sitter. Din gula färg når inte dit.':
   'Blomman '+waiting+' har ännu inget pollen. Var tar det gula spåret slut?',partial:true,ink:0}
 }
 if(!touched)return {error:'Bara trä leder sav. Titta på färgerna i barken.',ink:5};
 if(!rooted)return {error:'Kvistarna är torra. Sav finns kvar där stammen gick av.'};
 return {error:count?count+' av 3 blommar. Där guldet tar slut finns ett glapp.':
  'Sav i grenen! Ingen knopp har fått del av den än.',partial:true}
}

function flower(g,x,y,r,angle){
 const {rand,pick,dab,line}=oil(g,Math.round(11*x+73*y));
 g.save();g.translate(x,y);g.rotate(angle);g.scale(r/32,r/32);
 for(let i=0;i<5;i++){
  const h=rand(27,36),w=rand(9,15);
  g.rotate(1.2566);
  g.beginPath();g.moveTo(-2,1);
  g.bezierCurveTo(-w,-6,-w*1.35,-h-4,-1,-h);
  g.bezierCurveTo(w,-h-7,w*1.26,-10,1,1);
  g.fillStyle=pick(['#fff9de','#fffdf4','#fde4cb','#d6e8df']);g.fill();
  g.lineWidth=1.6;g.strokeStyle='#284440';g.stroke();
  dab(0,0,-w*.5,-h*.83,w,'#ffa589ad',-3);
  dab(0,-6,w*.34,-h*.82,w*.61,'#fffbea',1);
  line(-1,-6,-w*.49,-h*.55,.99,'#df9f78')
 }
 for(let i=0;i<16;i++){
  g.rotate(.69);
  line(0,0,1,-9,1.3,'#c37741');line(1,-10,1,-11,2.1,'#f1bd42')
 }
 line(-1,-1,1,1,4,'#814638');
 g.restore()
}
const grove=underpaint(g=>{
 const {rand:r,pick,dab,line,glow}=oil(g,842);
 const wash=g.createLinearGradient(0,0,660,600);
 wash.addColorStop(0,'#2b7286');wash.addColorStop(.58,'#4298a2');wash.addColorStop(1,'#196080');
 g.fillStyle=wash;g.fillRect(0,0,1000,600);
 for(let i=0;i<4900;i++){
  const x=r(-90,1000),y=r(-40,640),a=Math.sin(x*.017+y*.014)*.48-.46;
  const n=r(18,76),u=x+n*Math.cos(a),v=y+n*Math.sin(a);
  dab(x,y,u,v,r(3,29),pick(['#66bdb948','#25588f39','#094d7e32','#499aad6a','#8cad8b39','#53babc46']),r(-9,9));
  if(i%2===0)dab(x,y,u,v,1.67,'#b3d6c135',r(-7,7))
 }
 // Curved limbs, lichen and split ochre ridges.
 function branch(points){
  for(let i=1;i<points.length;i++){
   const [x,y,w]=points[i-1],[u,v,h]=points[i];
   const a=Math.atan2(v-y,u-x),dx=Math.sin(a)*.5,dy=-Math.cos(a)*.5;
   line(x,y,u,v,h+4,'#102737');dab(x,y,u+(u-x)*.24,v+(v-y)*.24,w*1.3,'#102737');
   if(w>32){
    for(let j=0;j<57;j++){
     const a=r(0,6.28),h=r(.08,.51)*w;
     const px=x+h*Math.cos(a),py=y+h*Math.sin(a);
     dab(px,py,px+r(5,24),py+r(-10,1),r(2,7),pick(['#b27d37','#652f15','#564331','#6d773f','#201824']))
    }
   }
   for(let j=0;j<21;j++){
    const f=r(-.86,.86),ox=dx*f,oy=dy*f;
    const c=pick(['#23272a','#533d27','#362f24','#7b5938','#4d5837','#353634','#20242a']);
    dab(x+w*ox,y+w*oy,u+h*ox,v+h*oy,r(3,.28*w+3),c,r(-6,6))
   }
   for(let j=0;j<13;j++){
    const t=r(.06,.89),f=pick([.65,.87,-.37,.15]),k=(w*(1-t)+h*t)*f;
    const px=x+(u-x)*t+dx*k,py=y+(v-y)*t+dy*k,len=r(6,23);
    dab(px,py,px+len*Math.cos(a+.13),py+len*Math.sin(a+.13),r(1,5),pick(['#e3b559','#76845a','#3e9a80','#a4ae6e','#ab6b36']))
   }
  }
 }
 branch([[1021,472,47],[918,494,38],[862,572,26],[717,525,17],[635,532,8],[597,514,4]]);
 branch([[918,494,26],[934,369,19],[907,327,11],[947,236,4]]);
 branch([[934,377,14],[962,305,9],[1020,292,5]]);
 branch([[893,-21,25],[836,71,16],[763,77,11],[721,113,6],[653,96,3]]);
 branch([[835,69,14],[794,120,7],[823,151,3]]);
 branch([[-10,29,25],[81,75,14],[118,132,9],[190,127,4]]);
 branch([[80,75,12],[184,69,8],[228,29,5],[326,46,3]]);
 branch([[-32,592,114],[130,505,99],[194,507,72],[285,449,72],[352,472,69],[415,458,57]]);
 branch([[135,516,37],[98,412,27],[119,374,19],[86,293,11],[34,290,5]]);
 branch([[99,415,19],[71,385,10],[9,401,4]]);
 branch([[189,508,34],[269,533,21],[340,606,11]]);
 for(const [x,y,size] of [[953,327,31],[913,382,24],[932,231,32],[737,535,25],[666,519,18],[639,549,33],[599,513,22],[955,496,37],[828,76,35],[800,126,31],[818,161,22],[697,112,29],[657,90,17],[763,74,21],[106,116,29],[145,120,21],[183,128,26],[208,47,19],[236,39,26],[322,38,21],[296,53,24],[84,298,31],[50,290,21],[73,396,28],[98,425,20],[132,502,29],[258,543,32],[294,573,19]]){
  for(let j=0;j<3;j++){
   const a=r(0,6.28);
   dab(x,y,x+size*1.7*Math.cos(a),y+size*1.7*Math.sin(a),size*.55,'#1d5339',9)
  }
  flower(g,x,y,size,r(-1,1))
 }
 const [x,y]=[knot[0]*1000,knot[1]*600];
 glow(x,y,98,'#ffb326eb');
 for(let i=0;i<5;i++)line(x-1,y,x+1,y,[76,65,58,50,37][i],['#312527','#ffa332','#995330','#ffde73','#faaa26'][i]);
 for(let i=0;i<60;i++){
  const a=i*.23,h=i*.37;
  dab(x+h*Math.cos(a),y+h*Math.sin(a),x+h*Math.cos(a+.56),y+h*Math.sin(a+.56),4.6,'#ffe7a4')
 }
});
// Keep the age of each connected patch across brush lifts, additions
// and undo. New twigs grow from the places where they meet live wood.
const growth=new WeakMap();
function sap(g,network,frame){
 if(!frame||frame.reduced)return ()=>Infinity;
 const {time,painting,strokeAge}=frame;
 let previous=growth.get(g);
 if(previous?.time>time)previous=null;
 if(previous?.network!==network){
  const {order,cells,links}=network;
  const start=painting?time:time-(strokeAge??0);
  const arrivals=new Float64Array(cells.length).fill(Infinity);
  for(const id of order){
   const parent=links[id];
   const birth=parent<0?start:Math.max(start,arrivals[parent])+.019;
   arrivals[id]=Math.min(previous?.arrivals[id]??Infinity,birth)
  }
  previous={network,arrivals};growth.set(g,previous)
 }
 previous.time=time;
 return id=>time-previous.arrivals[id]
}
const ease=t=>1-(1-Math.max(0,Math.min(1,t)))**3;
function bark(g,branches,age){
 const {dab}=oil(g,9);
 g.lineCap='round';g.lineJoin='round';
 for(const [i,{points,path}] of branches.entries()){
  g.beginPath();g.moveTo(...points[0]);
  for(let j=1;j<points.length;j++)g.lineTo(...points[j]);
  g.lineWidth=24;g.strokeStyle='#202a29';g.stroke();
  g.lineWidth=19;g.strokeStyle='#745032';g.stroke();
  const step=Math.max(46,path.length/48);
  for(let d=0;d<path.length;d+=step){
   const [x,y]=path.at(d),[u,v]=path.at(d+step+7);
   const length=Math.hypot(u-x,v-y)||1;
   const dx=(u-x)/length,dy=(v-y)/length;
   const t=ease(age(cell(x/1000,y/600))/.26);
   dab(x+dy*6,y-dx*6,u+dy*7,v-dx*7,8,t?'#edc863':'#976435',4);
   if(!t||d===0||Math.round(d/step)%2)continue;
   const side=(Math.round(d/step/2)+i)%2?1:-1;
   const ax=(dx*.49-dy*side)*39*t,ay=(dy*.49+dx*side)*39*t;
   dab(x,y,x+ax,y+ay,19*t,'#153e37',16*side*t);
   dab(x,y,x+ax*.93,y+ay*.93,14*t,'#738e39',16*side*t);
   dab(x,y,x+ax*.86,y+ay*.86,3*t,'#dcd376',14*side*t)
  }
 }
}
const blossoms=[34,27,50].map((r,i)=>painting(g=>flower(g,68,68,r,i*.31),136,136));
function bloom(g,x,y,angle,t){
 for(const [i,[dx,dy]] of [[-33,-11],[34,-23],[1,-6]].entries()){
  const f=ease((t-.09*i)/.39);
  if(!f)continue;
  g.save();g.translate(x+dx*f,y+dy*f);g.rotate((i===1?-angle:angle)+.38*(1-f));
  g.scale(f,f);g.translate(-68,-68);blossoms[i](g);g.restore()
 }
}
function petal(g,x,y,angle,s){
 const {dab}=oil(g,2);
 g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);
 dab(-9,0,10,0,12,'#ffcbb8',4);dab(-9,0,9,0,8,'#fff8df',-1);
 g.restore()
}
function pollinate(g,pollen,time){
 const {line,dab,glow,rand}=oil(g,627);
 for(let n=0;n<pollen.order.length;n+=2){
  const [x,y]=pollen.cells[pollen.order[n]],v=rand(-23,23);
  dab(x,y+v,x+6,y+v-4,6,'#ffe984')
 }
 const reached=[true,...pollen.grown];
 for(const [i,[u,v]] of buds.entries()){
  const x=u*1000,y=v*600;
  if(!reached[i]){
   line(x-4,y,x+4,y-2,23,'#814432');
   dab(x-7,y+3,x+10,y-5,14,'#5b302c');
   continue
  }
  glow(x,y,62,'#ffc513cd');
  for(let j=0;j<24;j++){
   const a=j*2.39,r=Math.sqrt(j)*4.3;
   const dx=x+r*Math.cos(a),dy=y+r*Math.sin(a);
   dab(dx,dy+5,dx+3,dy-4,9,rand()>.45?'#ffe872':'#dc7622')
  }
 }
 const i=pollen.grown[1]?2:pollen.grown[0]?1:0;
 const x=buds[i][0]*1000-44+6*Math.sin(time*1.6),y=buds[i][1]*600-41+4*Math.sin(time*3);
 g.save();g.translate(x,y);g.rotate(.35);
 for(const d of [-1,1]){
  const lift=32+6*Math.sin(13*time);
  dab(-6,0,d*21,-lift,23,'#123b4f',-5);
  dab(-6,-1,d*20,-lift+2,20,'#d7f0e2',-5);
  line(-4,0,d*18,-lift+4,2,'#83adc5',-6)
 }
 line(-17,2,12,-2,32,'#222230');
 for(const k of [-21,-7,7]){
  line(k-2,-9,k+1,12,8,'#f3a212',-2);
  dab(k-4,-10,k,-3,6,'#ffe68a')
 }
 line(17,-2,22,-4,21,'#262631');
 line(22,-6,23,-7,4,'#ffffe4');
 for(const d of [-1,1]){
  line(8,9,13+d*14,22,4,'#181f2f',5);
  line(13+d*14,22,17+d*13,23,9,'#ffb41d')
 }
 g.restore()
}
function draw(g,paths,night,frame){
 g.save();grove(g);
 const trunk=tree(paths),{rooted,grown,branches,order,cells,roots}=trunk;
 const live=frame&&!frame.reduced,age=sap(g,trunk,frame);
 const {dab,glow,line}=oil(g,9);
 if(rooted)glow(knot[0]*1000,knot[1]*600,120,'#fff86bc6');
 for(const [x,y,u,v] of trunk.grafts){
  line(x,y,u,v,19,'#273332',2);
  line(x,y,u,v,13,'#805432',2);
  dab(x,y,u,v,6,'#efc260',-3)
 }
 bark(g,branches,age);
 if(live){
  for(const id of order){
   const t=age(id);
   if(t>=0&&t<.22)glow(...cells[id],42-72*t,'#ffe87c9b')
  }
  for(let i=0;i<5;i++){
   const t=(frame.time*(.07+i*.004)+i*.23)%1;
   petal(g,95+i*192+Math.sin(11*t+i)*38,638*t-19,9*t+i,.54+i*.085)
  }
 }
 buds.forEach(([u,v],k)=>{
  const x=u*1000,y=v*600,a=(k-1)*.86;
  const t=age(roots[k]);
  if(grown[k]&&t>.08){
   glow(x,y,103,'#ffefa885');
   bloom(g,x,y,a,t);
   // A few petals break away from this cluster only as it opens.
   if(t<2.8)for(let j=0;j<7;j++){
    const d=t-.34-.067*j;
    if(d<=0||d>=2)continue;
    const px=x+d*49+Math.sin(j*4.28+d*2.7)*69*Math.min(1,3*d);
    const py=y-d*86+d*d*105+Math.cos(j*2.2)*42*d;
    petal(g,px,py,4*d+j,.86*ease(d*5)*ease(2-d))
   }
   return
  }
  glow(x,y,91,'#ffc450ac');
  g.save();g.translate(x,y);g.rotate(a);
  for(const d of [-1,1]){
   dab(0,12,d*47,-11,22,'#0e4544',8);
   dab(1,7,d*44,-8,14,'#96ac58',6)
  }
  line(0,10,1,-16,48,'#342739');line(0,8,2,-17,40,'#dc5657');
  dab(-8,18,8,-40,30,'#ffc8b4',-9);dab(-9,9,-2,-37,17,'#fff0c8',-5);
  dab(2,12,22,-24,18,'#ff9b88');
  for(let j=0;j<12;j++){
   const h=Math.sin(j*2.31)*12;
   dab(h,13,h*.81+j*.9-4,-23+7*Math.cos(j*2.7),2,j%2?'#ffe9c873':'#c44c5ae1',-4)
  }
  line(-1,17,0,22,14,'#ffd64b');g.restore()
 });
 if(trunk.pollen)pollinate(g,trunk.pollen,live?frame.time:0);
 g.restore()
}
export const puzzle={
 place:'Mandellunden',prompt:'Ge tre knoppar liv',ink:5,colors:[5,4,0],
 observation:'Ett färskt brott i stammen och tre svävande knoppar. Var finns saven kvar?',
 exampleFrom:paths=>tree(paths).pollen?4:0,
 guidance(paths){
  if(tree(paths).pollen)return {
   prompt:'Hjälp humlan vidare',
   idea:'Titta på blommornas mitt. En har redan fått färg från humlans ben.',
   how:'Välj solgult och dra från den vänstra blomman via den översta till den högra.'
  }
 },
 exampleHere(paths){
  const {pollen}=tree(paths),marks=example();
  if(!pollen)return marks.slice(0,4);
  const flights=marks.slice(4);
  return flights.filter((_,i)=>!pollen.grown[i])
 },
 idea:'En gren kan ge liv åt flera kvistar. När trädet blommar får du besök från luften.',
 how:'Måla grenar i bränd sienna eller grönt. Förbind den gula spiralen med alla tre knopparna.',
 ok:'Humlan har besökt alla tre',give:'låta mandellunden blomma',example,check,draw
};
