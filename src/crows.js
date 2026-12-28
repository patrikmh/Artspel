// Both sky studies use a 1000 × 600 canvas. Store only the static paint,
// so dragging a brush never requires repainting thousands of bristles.
const {sin,cos,hypot,min,max,PI}=Math,tau=2*PI;
export function painting(paint){
 let layer;
 return ctx=>{
  if(!layer){
   layer=document.createElement('canvas');
   layer.width=1250;layer.height=750;
   const g=layer.getContext('2d');
   g.scale(1.25,1.25);
   let seed=7623;
   const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   paint(g,r,inks=>inks[Math.floor(r()*inks.length)])
  }
  ctx.drawImage(layer,0,0,1000,600)
 }
}
// A mark thins as the brush lifts. Its impasto catches light to one side.
export function pull(g,x,y,dx,dy,w,ink,bend=0){
 const k=1/(hypot(dx,dy)||1),nx=-dy*k,ny=dx*k;
 const cx=x+.46*dx+nx*bend,cy=y+.46*dy+ny*bend;
 g.beginPath();g.moveTo(x-.35*nx*w,y-.35*ny*w);
 g.quadraticCurveTo(cx-.93*nx*w,cy-.93*ny*w,x+dx,y+dy);
 g.quadraticCurveTo(cx+.74*nx*w,cy+.74*ny*w,x+.45*nx*w,y+.45*ny*w);
 g.closePath();g.fillStyle=ink;g.fill();
 if(w<4)return;
 g.beginPath();g.moveTo(x-.24*nx*w,y-.24*ny*w);
 g.quadraticCurveTo(cx-.42*nx*w,cy-.42*ny*w,x+dx,y+dy);
 g.lineWidth=w*.083;g.strokeStyle='#fffee343';g.stroke();
 if(w>7){
  g.beginPath();g.moveTo(x+.34*nx*w,y+.34*ny*w);
  g.quadraticCurveTo(cx+.64*nx*w,cy+.64*ny*w,x+dx*1.03,y+dy*1.03);
  g.lineWidth=w*.15;g.strokeStyle='#10133238';g.stroke()
 }
}
export function glow(g,x,y,r,ink){
 const a=g.createRadialGradient(x,y,0,x,y,r);
 a.addColorStop(0,ink);a.addColorStop(1,ink.slice(0,7)+'00');
 g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)
}

// Allow several shorter, overlapping strokes. Never interpolate a long gap.
export function trails(paths,colors,origin){
 const runs=[];
 for(const path of paths){
  if(!path.length||!colors.includes(path[0][2]))continue;
  const pts=path.map(([x,y])=>[x*1000,y*600]);
  const a=pts[0],last=runs.at(-1),b=last?.at(-1);
  if(b&&!near(a,origin,84)&&hypot(a[0]-b[0],a[1]-b[1])<54)last.push(...pts);
  else runs.push(pts)
 }
 return runs
}

const start=[124,298],finish=[868,217];
const flock=[[807,240,.42,.04],[866,179,.67,-.17],[911,264,.63,.1],[935,130,.39,-.08],[882,305,.27,.11],[778,162,.3,.11],[954,217,.3,-.03],[744,273,.29,.12]];
const storms=[[379,291,107],[612,218,87]];
const blue=[2,3];
const how='Måla blå vind från den ensamma kråkan till flocken. Runda ovädren.';
const near=([x,y],[u,v],r)=>hypot(x-u,y-v)<=r;
function flight(paths){
 let best={error:how,step:0};
 for(const run of trails(paths,blue,start)){
  if(!near(run[0],start,88)){
   if(!best.step)best.error='Börja på den ensamma kråkan till vänster.';
   continue
  }
  // Test the segments, not just pointer events. A quick flick must not
  // be able to carry a bird straight through the eye of a storm.
  let blocked=null;
  for(let i=1;i<run.length;i++){
   const [x,y]=run[i-1],[u,v]=run[i],dx=u-x,dy=v-y;
   for(const storm of storms){
    const [sx,sy,r]=storm;
    const t=max(0,min(1,((sx-x)*dx+(sy-y)*dy)/(dx*dx+dy*dy||1)));
    if(hypot(x+t*dx-sx,y+t*dy-sy)<r-12){blocked=storm;break}
   }
   if(blocked)break;
   if(near(run[i],finish,107)||flock.some(bird=>near(run[i],bird,46)))return {kind:'ink',step:3}
  }
  if(!blocked){
   best={step:2,tip:run.at(-1),error:'Fortsätt där du slutade, ända fram till flocken.'}
  }else best={step:1,blocked,error:'Vinden fastnade i en virvel. Prova att flyga över eller under.'}
 }
 return best
}
function crow(g,x,y,size,tilt){
 g.save();g.translate(x,y);g.rotate(tilt);g.scale(size,size);
 g.fillStyle='#070d22';
 g.beginPath();g.moveTo(-44,7);g.lineTo(-38,1);g.lineTo(-26,2);
 g.bezierCurveTo(-15,0,-12,-6,6,-6);
 g.bezierCurveTo(13,-6,19,-19,32,-10);g.lineTo(42,-6);
 g.lineTo(31,-4);g.bezierCurveTo(17,9,7,10,-16,7);
 g.lineTo(-40,14);g.closePath();g.fill();
 for(const side of [1,-1]){
  const tx=-3+side*35,ty=side===1?-33:-44;
  pull(g,-8,2,tx,ty,16,'#080e23',side*-13);
  for(let j=0;j<5;j++){
   const b=side*(11-j*3);
   pull(g,-8+tx*.52-b,ty*.63,side*(36+j*3),-18+j*4,7,'#090d1c',side*6)
  }
  pull(g,-8,-3,tx*.8,ty*.95,3,'#454267',side*-10)
 }
 pull(g,15,-9,16,-2,3,'#657294',-3);
 pull(g,18,-7,7,-1,2.4,'#ffec92');g.restore()
}
const field=painting((g,r,pick)=>{
 const sky=g.createLinearGradient(0,0,0,455);
 sky.addColorStop(0,'#0d1945');sky.addColorStop(.52,'#32668c');sky.addColorStop(1,'#73a4ac');
 g.fillStyle=sky;g.fillRect(0,0,1000,600);
 const skyInk=['#112450','#193e80','#235797','#34769d','#324d85','#37869c','#2e569d'];
 const light=['#87cfc7','#f9de84','#d0dcab','#72acc6','#3c8aad'];
 for(let i=0;i<1650;i++){
  const x=r()*1120-120,y=466*r(),a=.22*sin(x/122+y/80)+.28*cos(y/64-x/214);
  const c=y>315||hypot(x-797,y-234)<149||hypot(x-71,y-295)<109?pick(light):pick(skyInk);
  pull(g,x,y,26+96*r(),a*73,1+12*r(),c,19*(r()-.47))
 }
 const wheat=['#f1ae26','#f99e17','#f5d040','#cf7826','#f5c634','#d79219','#e9ca4c','#ffe879'];
 const greens=['#393c34','#2f4234','#697434','#92923a','#7f6d29'];
 const crest=x=>415+sin(x/94)*15+sin(x/116+1)*20;
 // Undulating farmland and a receding ochre road.
 for(let x=-55;x<1040;x+=3){
  const y=crest(x);
  pull(g,x,y+20,50,-23,10+30*r(),pick(greens),-23*r());
  g.fillStyle='#c38618';g.fillRect(x,y,5,220);
 }
 for(let i=0;i<2680;i++){
  const x=r()*1110-54,y=crest(x)+r()*243;
  const t=(y-412)/200,w=t*127+11,m=623-t*145+103*sin(t*4);
  const d=Math.abs(x-m);
  if(d<w){
   pull(g,x,y,7+34*r(),6+36*r(),4+11*r(),pick(['#713528','#b95222','#d07927','#ec992d']),r()*9);
  }else{
   const lean=12+29*r()+10*sin(x/90+y/24),length=9+r()*31;
   pull(g,x,y,lean,-length,3+r()*11,d<w+26?pick(greens):pick(wheat),r()*19)
  }
 }
 for(let i=0;i<145;i++){
  const x=r()*1100-68,y=535+120*r();
  if(Math.abs(x-418)<170)continue;
  const k=35+r()*76,dx=k*.52;
  pull(g,x,y,dx,-k,3+r()*3,pick(greens),-k*.18);
  pull(g,x+dx,y-k,34,-18,8+r()*4,pick(wheat),-9);
  for(let j=0;j<5;j++)pull(g,x+dx+5*j,y-k-3*j,12,-15,3,pick(wheat))
 }
 // Black cores and broken, bronze edges distinguish the two storm cells
 // from the light painted currents behind them.
 for(const [x,y,radius] of storms){
  glow(g,x,y,radius*1.52,'#09162d');
  for(let i=0;i<118;i++){
   const off=i%3*tau/3, t=i/118, a=off+2*t, d=(1.34-t*.42+.11*r())*radius;
   const k=r()*57+44;
   pull(g,x+d*cos(a),y+d*sin(a),-k*sin(a)-22*cos(a),k*cos(a)-22*sin(a),2+7*r(),pick(['#36274a','#172950','#a36949','#8b4639']),-14)
  }
  for(let i=0;i<570;i++){
   const a=tau*r(),s=1-i/570,d=radius*(s+.09*r()+.05*sin(3*a+2*s));
   const ink=s>.86?pick(['#cc742d','#e3ad52','#e88b26','#ffc973','#425184']):pick(['#080f2b','#15153f','#38224a','#102152','#32264d']);
   const len=min(43,14+d*.37);
   pull(g,x+d*cos(a),y+d*sin(a),-len*sin(a)-6*cos(a),len*cos(a)-6*sin(a),5+9*r(),ink,-9)
  }
  for(let j=0;j<3;j++){
   const a=j*tau/3-.5;
   pull(g,x+cos(a)*radius*.76,y+sin(a)*radius*.76,-sin(a)*67-49*cos(a),cos(a)*67-49*sin(a),7,'#c45b37',-26)
  }
 }
 glow(g,...start,110,'#ffdf86');glow(g,...finish,145,'#ffdf86');
 for(const [x,y,s,a] of flock)crow(g,x,y,s,a)
});
function draw(g,paths){
 g.save();field(g);
 const {tip,blocked,kind}=flight(paths);
 if(!tip&&!kind)crow(g,...start,1.03,-.08);
 if(blocked){
  const [x,y,r]=blocked;
  glow(g,x,y,r,'#d94a23aa');
  for(let j=0;j<18;j++){
   const a=j*tau/18;
   pull(g,x+r*cos(a),y+r*sin(a),-26*sin(a),26*cos(a),7,'#ff9861',-3)
  }
 }
 if(tip||kind){
  const [x,y]=kind?finish:tip;
  glow(g,x,y,kind?144:68,kind?'#fff696ed':'#bde8edcf');
  crow(g,x,y,kind?.76:.65,-.16);
  // A single feather marks the original take-off point after the bird leaves.
  if(kind||!near(tip,start,90)){
   pull(g,105,308,46,-19,12,'#122440',-17);
   pull(g,98,311,54,-22,2,'#d7e7e9',-17)
  }
 }
 g.restore()
}
export const puzzle={
 place:'Vetefältet',prompt:'För kråkan tillbaka till flocken',how,
 ok:'Flocken är samlad',give:'släppa kråkorna fria',ink:2,colors:blue,
 example:()=>[Array.from({length:65},(_,i)=>{
  const t=i/64;
  return [.124+t*.744,.497-.134*t+.365*sin(t*PI),2]
 })],
 check(paths){
  const {kind,error,step}=flight(paths);
  return kind?{kind}:{error,partial:step===2}
 },draw
};
