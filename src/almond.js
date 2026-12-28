import {oil,underpaint} from './quay.js';

const knot=[.415,.763];
const buds=[[.205,.371],[.51,.181],[.79,.402]];
const wood=ink=>ink===5||ink===4;
function example(){
 const fork=[.49,.47];
 const twig=(a,b,c)=>Array.from({length:25},(_,i)=>{
  const t=i/24,u=1-t;
  return [0,1].map(k=>a[k]*u*u+2*b[k]*t*u+c[k]*t*t).concat(5)
 });
 return [twig(knot,[.536,.612],fork),twig(fork,[.314,.50],buds[0]),
  twig(fork,[.438,.267],buds[1]),twig(fork,[.65,.32],buds[2])]
}

// Strokes can meet anywhere, including in the middle of a previous
// stroke. Resolve connected components on coarse paper cells, independent
// of touch event rate, gesture direction, branching order or screen size.
function tree(paths){
 const parents=Array.from({length:paths.length+4},(_,i)=>i);
 const find=i=>parents[i]===i?i:(parents[i]=find(parents[i]));
 const join=(i,j)=>{parents[find(i)]=find(j)};
 const cells=new Int16Array(52*32);
 const tips=[knot,...buds];
 let rooted=false,touched=0;
 function dab(x,y,id){
  const cell=53+Math.floor(x*49.99)+52*Math.floor(y*29.99);
  if(cells[cell]===id)return;
  for(let dy=-52;dy<=52;dy+=52)for(let dx=-1;dx<=1;dx++){
   const neighbour=cells[cell+dx+dy];
   if(neighbour)join(neighbour,id)
  }
  cells[cell]=id;
  tips.forEach(([u,v],k)=>{
   if(Math.hypot((u-x)*1000,(v-y)*600)<56){
    if(k===0)rooted=true;
    join(id,k)
   }
  })
 }
 paths.forEach((path,index)=>{
  if(path.length<2||!wood(path[0][2]))return;
  touched++;
  for(let i=1;i<path.length;i++){
   const [x,y]=path[i-1],[u,v]=path[i];
   const n=Math.max(1,Math.ceil(Math.hypot((u-x)*1000,(v-y)*600)/9));
   for(let j=0;j<=n;j++)dab(x+(u-x)*j/n,y+(v-y)*j/n,index+4)
  }
 });
 const trunk=find(0),grown=buds.map((_,k)=>find(k+1)===trunk);
 return {rooted,touched,grown,attached:paths.map((_,i)=>find(i+4)===trunk)}
}
function check(paths){
 const {rooted,touched,grown}=tree(paths);
 const count=grown.filter(Boolean).length;
 if(count===3)return {kind:'ink'};
 if(!touched)return {error:'Välj bränd sienna eller cypress och måla en gren.'};
 if(!rooted)return {error:'Ge grenarna sav. Anslut dem till den gula spiralen på stammen.'};
 const target=['vänstra','översta','högra'][grown.indexOf(false)];
 return {error:count?count+' av 3 blommar. Låt en kvist nå den '+target+' knoppen.':
  'Sav i grenen! Fortsätt till en av de tre rosa knopparna.',partial:true}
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
function draw(g,paths){
 g.save();grove(g);
 const {rooted,grown,attached}=tree(paths);
 const {dab,glow,line}=oil(g,9);
 if(rooted)glow(knot[0]*1000,knot[1]*600,120,'#fff86bc6');
 // Bark spreads only along twigs connected to the living stump.
 paths.forEach((path,i)=>{
  if(!attached[i])return;
  let leaf=69,side=i%2?1:-1;
  for(let j=1;j<path.length;j++){
   const [x,y]=path[j-1],[u,v]=path[j];
   line(1000*x,600*y,1000*u,600*v,23,'#202a29');
   line(1000*x,600*y-5,1000*u,600*v-5,10,'#edc863');
   const dx=(u-x)*1000,dy=(v-y)*600,length=Math.hypot(dx,dy);
   while(leaf<=length&&length>0){
    const px=x*1000+dx*leaf/length,py=y*600+dy*leaf/length;
    const ax=(dx*.49-dy*side)*39/length,ay=(dy*.49+dx*side)*39/length;
    dab(px,py,px+ax,py+ay,19,'#153e37',16*side);
    dab(px,py,px+ax*.93,py+ay*.93,14,'#738e39',16*side);
    dab(px,py,px+ax*.86,py+ay*.86,3,'#dcd376',14*side);
    side=-side;leaf+=111
   }
   leaf-=length
  }
 });
 buds.forEach(([u,v],k)=>{
  const x=u*1000,y=v*600,a=(k-1)*.86;
  if(grown[k]){
   glow(x,y,103,'#ffefa885');
   flower(g,x-33,y-11,34,a);flower(g,x+34,y-23,27,-a);
   flower(g,x+1,y-6,50,a+.3);return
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
 g.restore()
}
export const puzzle={
 place:'Mandellunden',prompt:'Ge tre knoppar liv',ink:5,colors:[5,4],
 how:'Måla grenar från den gula spiralen till de tre rosa knopparna.',
 ok:'Alla tre knoppar slår ut',give:'låta mandellunden blomma',example,check,draw
};
