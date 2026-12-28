// Both sky studies use a 1000 × 600 canvas. Store only the static paint,
// so dragging a brush never requires repainting thousands of bristles.
const {sin,cos,hypot,min,max,PI}=Math,tau=2*PI;
export function painting(paint,width=1000,height=600){
 let layer;
 function render(g){
  let seed=7623;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  paint(g,r,inks=>inks[Math.floor(r()*inks.length)])
 }
 return ctx=>{
  if(typeof document==='undefined'){ctx.save();render(ctx);ctx.restore();return}
  if(!layer){
   layer=document.createElement('canvas');
   layer.width=width*1.25;layer.height=height*1.25;
   const g=layer.getContext('2d');
   g.scale(1.25,1.25);
   render(g)
  }
  ctx.drawImage(layer,0,0,width,height)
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

// Keep only the latest analysis. The brush may append points in place
// or pass fresh arrays each frame, so compare paper coordinates and ink.
export function study(analyse){
 let saved,result;
 return paths=>{
  if(saved?.length!==paths.length||paths.some((line,i)=>line.length!==saved[i].length||
    line.some(([x,y,c],j)=>x!==saved[i][j][0]||y!==saved[i][j][1]||c!==saved[i][j][2]))){
   saved=paths.map(line=>line.map(([x,y,c])=>[x,y,c]));
   result=analyse(paths)
  }
  return result
 }
}

// Measure the brush in paper space. A fast flick with two pointer samples
// should travel just as smoothly as a slow stroke with a hundred samples.
export function route(points){
 const distances=[0];
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i-1],[u,v]=points[i];
  distances.push(distances[i-1]+hypot(u-x,v-y))
 }
 const length=distances.at(-1);
 function at(d){
  d=max(0,min(length,d));
  let a=0,b=points.length-1;
  while(b>a+1){
   const m=(a+b)>>1;
   if(d<distances[m])b=m;else a=m
  }
  const [x,y]=points[a],[u,v]=points[b];
  const t=(d-distances[a])/(distances[b]-distances[a]||1);
  return [x+(u-x)*t,y+(v-y)*t]
 }
 return {length,at}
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
const how='Måla blå vind från kråkan runt ovädren till flocken. Skär sedan av båda stråna med solgula drag under den röda tråden.';
const near=([x,y],[u,v],r)=>hypot(x-u,y-v)<=r;
// First intersection, including a fast flick all the way through a cell.
function entry([x,y],[u,v],[sx,sy],r){
 const dx=u-x,dy=v-y,a=dx*dx+dy*dy;
 const b=(sx-x)*dx+(sy-y)*dy,c=(sx-x)**2+(sy-y)**2-r*r;
 if(c<0)return 0;
 const disc=b*b-a*c;
 if(!a||disc<=0||b<=0)return Infinity;
 return (b-Math.sqrt(disc))/a
}
const stems=[273,673],knotY=414;
// Across the stalk, below the snag. One long sweep, two cuts or several
// short nicks all work. Test segments, including a fast two-point flick.
function harvest(lines,x){
 const ranges=[];
 for(const l of lines){
  if(l[0][2]!==0)continue;
  for(let i=1;i<l.length;i++){
   const [u,v]=l[i-1],[a,b]=l[i];
   const dx=(a-u)*1000,dy=(b-v)*600;
   if(Math.abs(dx)<Math.abs(dy)*.73||!dx)continue;
   const lo=min(u,a)*1000,hi=max(u,a)*1000;
   if(hi<x-77||lo>x+77)continue;
   const h=v*600+dy*max(0,min(1,(x-u*1000)/dx));
   if(h>knotY+24&&h<594)ranges.push([lo,hi])
  }
 }
 let reach=x-48;
 for(const [a,b] of ranges.sort((p,q)=>p[0]-q[0])){
  if(a<=reach+(reach===x-48?0:38))reach=max(reach,b);
  if(reach>=x+48)return true
 }
 return false
}
const flight=study(paths=>{
 let best={error:'Flocken ropar. Varifrån kommer svaret?',step:0};
 // A flight may have been joined from several gestures. Remember the
 // gesture that reached the flock, so earlier marks cannot cut the straw.
 const gestures=[];
 for(const [i,l] of paths.entries())if(blue.includes(l[0]?.[2]))
  for(let j=0;j<l.length;j++)gestures.push(i);
 let count=0;
 for(const run of trails(paths,blue,start)){
  const first=count;count+=run.length;
  if(!near(run[0],start,88)){
   if(!best.step)best.error='Den ensamma kråkan känner ingen vind under vingarna.';
   continue
  }
  let blocked;
  const path=[start,run[0]];
  for(let i=1;i<run.length;i++){
   const p=run[i-1],q=run[i];
   let hit=Infinity;
   for(const storm of storms){
    const t=entry(p,q,storm,storm[2]-12);
    if(t<hit&&t<=1){hit=t;blocked=storm}
   }
   // Honor the first contact, including a flick that overshoots the flock.
   let land=entry(p,q,finish,107);
   for(const bird of flock)land=min(land,entry(p,q,bird,46));
   const t=min(1,hit,land);
   path.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
   if(land<=1&&land<hit){
    path.push(finish);
    const strokes=paths.slice(gestures[first+i]+1);
    const cut=stems.map(x=>harvest(strokes,x));
    const kind=cut.every(Boolean)?'ink':undefined;
    const error=cut.some(Boolean)?'Ena änden är fri. Det andra strået håller fast tråden.':
     strokes.length?'Låt tråden vara hel. Det är de gyllene stråna som håller den kvar.':
      'Fåglarna är samlade. Två strån håller fast en röd tråd i kråkans näbb.';
    return {kind,step:3,cut,error,track:route(path)}
   }
   if(blocked)break
  }
  const track=route(path);
  if(!blocked)best={step:2,track,error:'Kråkan stannar där vinden tar slut. Flocken är ännu utom räckhåll.'};
  else{
   const side=blocked===storms[0]?'vänstra':'högra';
   best={step:1,blocked,track,error:'Den '+side+' virveln fångade kråkan. En fjäder ligger kvar där hon lyfte.'}
  }
 }
 return best
});
function crow(g,x,y,size,tilt,beat=0){
 g.save();g.translate(x,y);g.rotate(tilt);g.scale(size,size);
 g.fillStyle='#070d22';
 g.beginPath();g.moveTo(-44,7);g.lineTo(-38,1);g.lineTo(-26,2);
 g.bezierCurveTo(-15,0,-12,-6,6,-6);
 g.bezierCurveTo(13,-6,19,-19,32,-10);g.lineTo(42,-6);
 g.lineTo(31,-4);g.bezierCurveTo(17,9,7,10,-16,7);
 g.lineTo(-40,14);g.closePath();g.fill();
 for(const side of [1,-1]){
  const tx=-3+side*(35+beat*6),ty=(side===1?-33:-44)+beat*49;
  pull(g,-8,2,tx,ty,16,'#080e23',side*-13);
  for(let j=0;j<5;j++){
   const b=side*(11-j*3);
   pull(g,-8+tx*.52-b,ty*.63,side*(36+j*3),-18+j*4+beat*27,7,'#090d1c',side*6)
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
 glow(g,...start,110,'#ffdf86');glow(g,...finish,145,'#ffdf86')
});
// Turn the actual impasto, including its fine bronze rim, on a small
// transparent sheet per storm rather than repainting each bristle.
const cells=storms.map(([, ,radius])=>painting((g,r,pick)=>{
  const x=184,y=184;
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
 },368,368));

const journeys=new WeakMap();
// The red yarn snags on two oversized ears. As each comes loose the yarn
// lifts away and the cut ear bends under its own weight into the wheat.
function snag(g,cut,time,beak){
 const knots=[];
 for(const [i,x] of stems.entries()){
  const lean=(i?1:-1)*(.037+.023*sin(time*2+i));
  const h=cut[i]?98:0;
  const y=knotY+h;
  glow(g,x,knotY+76,133,'#49262c');
  g.save();g.translate(x,600);g.rotate(lean);
  for(let k=0;k<8;k++){
   const side=k%2?-1:1;
   pull(g,side*7,-31-k*11,side*(49+7*k),-27,19,k%3?'#5c441b':'#9a5520',-28)
  }
  const height=600-knotY-h;
  pull(g,0,15,0,-height-26,33,'#301d29',-11);
  pull(g,-2,8,2,-height-16,16,'#f8ae22',-8);
  pull(g,-5,2,4,-height-16,5,'#fff295',-7);
  g.translate(0,-height);g.rotate(cut[i]?(i?1:-1)*1.3:lean*2);
  for(let j=0;j<7;j++){
   const k=1-j*.081;
   for(const d of [-1,1]){
    const b=-7-j*12;
    pull(g,-d*3,b,d*34*k,-25,23,'#4e2c22',-5);
    pull(g,0,b-3,d*31*k,-23,16,j%2?'#ffcd45':'#ea8d16',-5);
    pull(g,d*4,b-4,d*25*k,-22,5,'#fff69c',-4);
    pull(g,d*26*k,b-20,d*11,-35,3,'#ffec70')
   }
  }
  g.restore();
  if(!cut[i]){
   knots.push([x,knotY]);
   glow(g,x,knotY,69+7*sin(time*3+i),'#e4521f');
   for(let j=-1;j<2;j++){
    pull(g,x-26,knotY+6*j-5,52,10,14,'#5a1324',4);
    pull(g,x-26,knotY+6*j-7,52,10,8,'#ff502b',4)
   }
  }
 }
 const [u,v]=knots[0]??beak;
 const tail=knots.length?[u-95,v+19]:[u-232,v-9];
 let a=tail;
 for(const b of [...knots,beak]){
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const sag=min(67,hypot(dx,dy)*.14);
  const point=t=>[a[0]+dx*t,a[1]+dy*t+(sag+6*sin(3*time+9*t))*sin(t*PI)];
  for(let j=0;j<20;j++){
   const [x,y]=point(j/20),[p,q]=point((j+1.6)/20);
   pull(g,x,y,p-x,q-y,14,'#491733');
   pull(g,x,y-1,p-x,q-y,9,'#ff4829');
   pull(g,x,y-4,p-x,q-y,3,'#ffd688')
  }
  a=b
 }
}
function distance(g,frame,track){
 if(!frame||frame.reduced)return track.length;
 const previous=journeys.get(g);
 // Drawing adds track in front of the crow. It never jumps back to the
 // starting point when the player lifts the brush or extends a route.
 const resume=previous&&frame.time>=previous.time&&previous.d<=track.length&&
  near(track.at(previous.d),previous.point,28);
 const speed=max(995,track.length/.84);
 const elapsed=frame.painting?0:frame.strokeAge??0;
 const d=min(track.length,max(elapsed*speed,(resume?previous.d:0)+(frame.dt??0)*speed));
 journeys.set(g,{time:frame.time,d,point:track.at(d)});
 return d
}
function draw(g,paths,night,frame){
 const live=frame&&!frame.reduced,time=live?frame.time:0;
 const {track,blocked,kind,cut}=flight(paths);
 const age=live&&kind&&frame.solved?frame.age:0;
 g.save();field(g);
 storms.forEach(([x,y],i)=>{
  g.save();g.translate(x,y);g.rotate(time*(i?-.34:.26));g.translate(-184,-184);cells[i](g);g.restore()
 });
 // On reunion the birds wheel upwards, the farthest birds leaving first.
 function fly(x,y,s,a,i){
  const t=max(0,age-.82-i*.064),d=t*t/(t+.53);
  const rise=live?sin(2.4*time+i*5)*3:0;
  crow(g,x+d*263,y+rise-d*132,s/(1+d*.3),a-min(.38,t*.6),live?.45-.55*cos(10*time+i*1.62):0)
 }
 flock.forEach(([x,y,s,a],i)=>fly(x,y,s,a,i));
 if(!track){
  journeys.delete(g);fly(...start,1.03,-.08,0);g.restore();return
 }
 const d=distance(g,frame,track),[x,y]=track.at(d);
 if(d>90){
  pull(g,105,308,46,-19,12,'#122440',-17);
  pull(g,98,311,54,-22,2,'#d7e7e9',-17)
 }
 // Wind follows the player's bends, ending exactly at the point of impact.
 for(let i=0;i<6;i++){
  const offset=d-i*18;
  if(offset<12)break;
  const [a,b]=track.at(offset-29),[u,v]=track.at(offset),h=sin(i*1.4-time*6)*12;
  pull(g,a,b+h,u-a,v-b,6-i*.65,'#d6f9eeab',h)
 }
 if(blocked&&d>=track.length){
  const [cx,cy,r]=blocked;
  glow(g,cx,cy,r,'#d94a23aa');
  glow(g,x,y,83+6*sin(4*time),'#ffb354');
  for(let j=-5;j<=5;j++){
   const a=Math.atan2(y-cy,x-cx)+j*.16;
   pull(g,cx+r*cos(a),cy+r*sin(a),-27*sin(a),27*cos(a),8,'#ffcb71',-3)
  }
 }else glow(g,x,y,kind?113:68,kind?'#fff696db':'#bde8edcf');
 const [u,v]=track.at(d-24);
 const tilt=max(-.44,min(.44,(y-v)*.023));
 if(cut&&d>=track.length){
  const t=max(0,age-.82-7*.064),advance=t*t/(t+.53);
  snag(g,cut,time,[x+28+advance*263,y-31-advance*132]);
  fly(x,y-20,.76,-.16,7)
 }
 else{
  // Bank into the turn without turning the silhouette upside down.
  g.save();g.translate(x,y+(y<45?23:-20));if(x<u)g.scale(-1,1);
  crow(g,0,0,.91,tilt,live?.46-.58*cos(13*time):0);g.restore()
 }
 g.restore()
}
export const puzzle={
 place:'Vetefältet',prompt:'Hjälp kråkan hem',how,
 observation:'Ett vingslag till vänster. Åtta svar till höger. Vad är det som drar i vetet?',
 idea:'Den blå vinden bär kråkan, men mörka virvlar fångar den. När flocken samlas, följ tråden dit den sitter fast.',
 ok:'Flocken lyfter med tråden',give:'släppa kråkorna fria',ink:2,colors:[...blue,0],
 example:()=>[Array.from({length:65},(_,i)=>{
  const t=i/64;
  return [.124+t*.744,.497-.134*t-.31*sin(t*PI),2]
 }),...stems.map(x=>Array.from({length:21},(_,j)=>[(x-105+j*10.5)/1000,.866+.019*sin(j*PI/20),0]))],
 exampleFrom:paths=>flight(paths).step===3?1:0,
 guidance(paths){
  if(flight(paths).cut)return {
   prompt:'Lossa den röda tråden',
   idea:'Om du skär i tråden blir den för kort. Vad brukar man skörda här?',
   how:'Skär med solgult tvärs över de två stora vetestråna, ett stycke nedanför de röda knutarna.'
  }
 },
 exampleHere(paths){
  const {cut}=flight(paths),all=puzzle.example();
  return cut?all.slice(1).filter((l,i)=>!cut[i]):all
 },
 check(paths){
  const {kind,error,step}=flight(paths);
  return kind?{kind}:{error,partial:step>=2,ink:step===3?0:2}
 },draw
};
