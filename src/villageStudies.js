import {oil} from './quay.js';
// The same coordinates describe the painted scene, the optional hint, and
// the puzzle. A mark is in local paper coordinates, even after rotation.
const spring=[.5,.315], vanes=[[.128,.54],[.864,.46]];
const tips=[[[.298,.29],[.702,.71]],[[.29,.705],[.71,.295]]];
const seeds=[[.235,.285],[.235,.715]], ends=[[.79,.205],[.745,.785]];
const near=([x,y],[u,v])=>Math.hypot(x-u,.68*(y-v))<.094;
const link=(l,a,b)=>near(l[0],a)&&near(l.at(-1),b);
const path=(a,b,c,curve=0)=>Array.from({length:51},(_,j)=>{
 const t=j/50;return [a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t+curve*Math.sin(Math.PI*t),c]
});
const blue=l=>[2,3].includes(l[0]?.[2]);
const light=l=>[0,1].includes(l[0]?.[2]);
const fail=(error,partial=false,ink)=>({error,partial,ink});
const win=kind=>({kind});
function vaneState(lines){
 return vanes.map(v=>lines.some(l=>blue(l)&&link(l,spring,v)&&l.every(p=>p[1]<.76)));
}
function starState(lines){
 const paths=lines.filter(light);
 const pairs=tips.map(([a,b])=>paths.filter(l=>link(l,a,b)||link(l,b,a)));
 // A crossing near the hole in the paper. Curved lines count as well.
 for(const a of pairs[0])for(const b of pairs[1]){
  for(let i=1;i<a.length;i++){
   const [x,y]=a[i-1],dx=a[i][0]-x,dy=a[i][1]-y;
   for(let j=1;j<b.length;j++){
    const [u,v]=b[j-1],du=b[j][0]-u,dv=b[j][1]-v,den=dx*dv-dy*du;
    if(Math.abs(den)<1e-8)continue;
    const t=((u-x)*dv-(v-y)*du)/den,k=((u-x)*dy-(v-y)*dx)/den;
    if(t>=0&&t<=1&&k>=0&&k<=1&&near([x+t*dx,y+t*dy],[.5,.5]))return [true,true,true]
   }
  }
 }
 return [!!pairs[0].length,!!pairs[1].length,false]
}
function cuts(l){
 if(!blue(l)||Math.abs(l.at(-1)[0]-l[0][0])<.19||!l.every(p=>Math.abs(p[1]-.5)<.136))return false;
 return l.some(([x],i)=>i&&(x-seeds[0][0])*(l[i-1][0]-seeds[0][0])<=0);
}
function echoes(lines){
 const split=lines.findIndex(cuts);
 const done=seeds.map((p,i)=>split>=0&&lines.slice(split+1).some(l=>
  l[0][2]===i&&(link(l,p,ends[i])||link(l,ends[i],p))&&l.every(q=>i?q[1]>.47:q[1]<.53)));
 return {split,done}
}
export const wind={
 place:'Kyrkplatsen',ink:2,colors:[2,3],prompt:'Få båda vimplarna att fladdra',
 how:'Vinden föds i virveln. Blås ut mot varje vimpel med blått.',
 ok:'Två vindar från samma himmel',give:'släppa vinden fri',
 example:()=>vanes.map(v=>path(spring,v,2,-.12)),
 check(lines){
  const done=vaneState(lines);
  if(done.every(Boolean))return win('wind');
  if(done.some(Boolean))return fail('Börja i virveln igen. Nå vimpeln till '+(done[0]?'höger.':'vänster.'),true);
  if(lines.some(l=>blue(l)&&near(l.at(-1),spring)))return fail('Vänd på draget. Vinden ska ut från virveln.');
  return fail('Dra från virvelns mitt till en av vimplarna med blått.')
 },
 draw(g,lines,night){
  background(g,night,'wind');
  const done=vaneState(lines);
  const {rand,dab}=oil(g,912);
  swirl(g,spring,87,'#a5eaff',true);
  for(const [i,p] of vanes.entries()){
   const x=p[0]*1000,y=p[1]*600,d=i?1:-1;
   stroke(g,'#0c1830',8,[x,y+340],[x,y-26]);
   stroke(g,'#e1c392',2,[x-2,y+340],[x-2,y-26]);
   for(let j=0;j<15;j++){
    const py=y+rand(-19,294);
    dab(x-1,py,x+rand(-4,3),py+rand(8,21),4,'#eab65cb0')
   }
   const vx=done[i]?d*117:d*41,vy=done[i]?-21:69;
   glow(g,x,y,done[i]?110:58,done[i]?'#ffcd68':'#9bd8ee');
   for(let k=0;k<8;k++){
    stroke(g,['#391833','#81311e','#ea651f','#f38a29','#ffbf41','#ffee98','#ffcd57','#fffabb'][k],8,
     [x,y+32-5*k],[x+vx*.49,y+vy*.38+21-4*k],[x+vx,y+vy])
   }
   for(let j=0;j<38;j++){
    const t=rand(0,.71),u=rand(t+.15,1),v=rand(-6,33);
    const fold=t=>t*vy+v*(1-t)+Math.sin(7*t)*(done[i]?5:2);
    dab(x+vx*t,y+fold(t),x+vx*u,y+fold(u),rand(2,7),['#ce3422','#fff28c','#ff9f15','#ffcf55'][j%4],rand(-8,8))
   }
   dot(g,x,y-14,6,'#ffeabd')
  }
 }
};
export const star={
 place:'Pojkens teckning',ink:1,colors:[0,1],prompt:'Låt strålarna mötas',
 how:'Förbind fyra ljuspunkter med två ljusa drag som korsas i mitten.',
 ok:'Nu ser han sin stjärna',give:'tända stjärnan',
 example:()=>tips.map(([a,b])=>path(a,b,1)),
 check(lines){
  const [a,b,c]=starState(lines);
  if(c)return win('sun');
  if(a&&b)return fail('Korsningen behöver hamna i den lilla ringen.',true);
  if(a||b)return fail('Dra tvärs över det första strecket mellan de två andra ljusen.',true);
  return fail('Dra från ett ljus till det som ligger snett mitt emot.')
 },
 draw(g,lines,night){
  background(g,night,'star');
  const state=starState(lines);
  for(const [i,pair] of tips.entries())for(const p of pair)swirl(g,p,state[i]?48:33,'#ffde72',state[i]);
  if(state[2])swirl(g,[.5,.5],121,'#fff78c',true);
  else{
   g.beginPath();g.ellipse(500,300,58,61,-.3,0,Math.PI*2);g.strokeStyle='#ffedaaba';g.lineWidth=4;g.stroke()
  }
 }
};
export const pond={
 place:'Kvarndammen  ·  Två händer',ink:2,colors:[0,1,2,3],prompt:'Bryt speglingen',
 how:'En guldtråd binder ihop ljusen. Bryt den med en blå krusning.',
 ok:'Var sin rörelse',give:'låta pojken välja',
 example:()=>[path([.07,.515],[.47,.5],2,-.036),path(seeds[0],ends[0],0,.077),path(seeds[1],ends[1],1,-.078)],
 check(lines){
  const {split,done:[a,b]}=echoes(lines);
  if(a&&b)return win('ink');
  if(split<0)return fail('Dra blått i sidled genom guldtråden vid vattenytan.',false,2);
  if(!a)return fail('Led det övre ljuset till stjärnan med solgult.',true,0);
  return fail('Led det nedre ljuset till näckrosen med pärlemor.',true,1)
 },
 draw(g,lines,night){
  background(g,night,'pond');
  const {split,done}=echoes(lines);
  if(split<0){
   for(let j=0;j<3;j++)stroke(g,['#522d27','#b96c2d','#ffe786'][j],11-4*j,[235,170],[236,298],[235,430]);
   // Until the binding is cut, an unseen second hand echoes the first.
   for(const l of lines)if(l.length>1){
    g.beginPath();for(const [x,y] of l)g.lineTo(x*1000,(1-y)*600);
    g.strokeStyle='#ffebb7a6';g.lineWidth=9;g.stroke()
   }
  }else for(let i=0;i<5;i++){
   g.beginPath();g.ellipse(235,300,48+i*57,6+i*7,0,0,Math.PI*2);g.lineWidth=4;g.strokeStyle='#a2d4d691';g.stroke()
  }
  seeds.forEach((p,i)=>swirl(g,p,done[i]?52:38,i?'#fff1c8':'#ffb819',true));
  swirl(g,ends[0],done[0]?92:57,'#ffcf39',true);
  const x=745,y=471,k=done[1]?1:.64;
  glow(g,x,y,done[1]?140:77,'#fff1db');
  const {rand,dab,pick}=oil(g,312);
  for(let i=0;i<38;i++){
   const h=rand(0,29),a=rand(4,77);
   dab(x-a*1.35,y+19+h,x+rand(19,111),y+17+h,rand(6,19),pick(['#18484d','#32664d','#489888','#4e875f','#758958']),rand(-6,13))
  }
  for(let ring=0;ring<2;ring++)for(let j=-5;j<=5;j++){
   const a=j*(ring?.32:.235)+rand(-.08,.08);
   const ex=x+k*(ring?94:83)*Math.sin(a),ey=y+21-k*(ring?56:101)*Math.cos(a);
   const px=x+Math.sin(a)*24,py=y+23;
   dab(px,py,ex,ey,38*k,'#93466c',4);
   dab(px,py-4,ex,ey,30*k,pick(['#ffd9cf','#ffecda','#ffcbd0']),2);
   dab(px,py-6,ex,ey,12*k,'#fff8dd',-3)
  }
  for(let j=0;j<47;j++){
   const u=rand(-18,20);
   dab(x+u,y+20,x+u*1.28,y+rand(1,20),rand(3,10),pick(['#ffe766','#ffeacd','#ffac38','#db8124']))
  }
 }
};
// The sky and the village come from the same texture as the museum frame.
// Cache the latest study only. The sky's bristles stay aligned while
// light from the brush ripples through the water above them.
let backgroundCache;
function background(g,night,scene){
 if(!night){g.fillStyle='#153868';g.fillRect(0,0,1000,600);return}
 if(backgroundCache?.scene!==scene||backgroundCache.night!==night){
  const sheet=document.createElement('canvas');
  sheet.width=1300;sheet.height=780;
  const c=sheet.getContext('2d');c.scale(1.3,1.3);
  paintSky(c,night,scene);
  backgroundCache={scene,night,sheet}
 }
 g.drawImage(backgroundCache.sheet,0,0,1000,600)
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
function swirl(g,[u,v],r,c,lit){
 const x=u*1000,y=v*600;
 glow(g,x,y,r*1.73,c);
 const {rand,dab,pick}=oil(g,Math.round(x+y*37));
 const tones=[c,c+'ee','#fff5a9','#fff8d5','#ddb0559a',c+'a4'];
 if(c==='#a5eaff')tones[4]='#3c89d6';
 for(let i=0;i<108;i++){
  const t=(i+1)/108,a=t*22+u,b=a+rand(.3,.96),s=r*(.14+.88*t)*rand(.91,1.08);
  const x1=x+Math.cos(a)*s,y1=y+Math.sin(a)*s*.92;
  const x2=x+Math.cos(b)*s,y2=y+Math.sin(b)*s*.93;
  const w=r*rand(.046,.18),bow=s*.11*Math.sin((a+b)*.5);
  dab(x1,y1+2,x2,y2+1,w+1,'#132f597e',bow);
  dab(x1,y1,x2,y2,w,pick(tones),bow)
 }
 dot(g,x,y,r*.2,lit?'#fffacd':'#edb444')
}
