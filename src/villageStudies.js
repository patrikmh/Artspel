import {oil} from './quay.js';
// The same coordinates describe the painted scene, the optional hint, and
// the puzzle. A mark is in local paper coordinates, even after rotation.
const spring=[.5,.315], vanes=[[.128,.54],[.864,.46]];
const tips=[[[.298,.29],[.702,.71]],[[.29,.705],[.71,.295]]];
const seeds=[[.235,.285],[.235,.715]], ends=[[.79,.205],[.745,.785]];
const near=([x,y],[u,v],r=.094)=>Math.hypot(x-u,.68*(y-v))<r;
const path=(a,b,c,curve=0)=>Array.from({length:51},(_,j)=>{
 const t=j/50;return [a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t+curve*Math.sin(Math.PI*t),c]
});
const blue=l=>[2,3].includes(l[0]?.[2]);
const light=l=>[0,1].includes(l[0]?.[2]);
const fail=(error,partial=false,ink)=>({error,partial,ink});
const win=kind=>({kind});
// Connect dabs by their ends, even when the player lifted the brush or
// returned to the first half later. Only the wind cares about direction.
// Each oriented stroke is queued at most once, even in a knot of strokes.
function connections(paths,from,to,directed=false){
 const remaining=new Set(directed?paths:paths.flatMap(l=>[l,l.slice().reverse()]));
 const queue=[[]],complete=[];
 for(const chain of queue){
  for(const l of remaining){
   if(!near(l[0],chain.at(-1)??from,chain.length ? .065 : .094))continue;
   remaining.delete(l);
   const next=chain.concat(l);
   if(near(l.at(-1),to))complete.push(next);
   else queue.push(next)
  }
 }
 return complete
}
function winds(lines){
 const sky=lines.filter(l=>blue(l)&&l.every(p=>p[1]<.76));
 return vanes.map(v=>connections(sky,spring,v,true)[0])
}
function starState(lines){
 const paths=lines.filter(light);
 const pairs=tips.map(([a,b])=>connections(paths,a,b));
 // Only compare segments that could cross inside the ring. Include
 // sparse swipes which skip straight over it between pointer samples.
 const [left,right]=pairs.map(group=>group.flatMap(l=>{
  const inside=[];
  for(let i=1;i<l.length;i++){
   const [x,y]=l[i-1],[u,v]=l[i];
   if(Math.min(x,u)>.594||Math.max(x,u)<.406||Math.min(y,v)>.64||Math.max(y,v)<.36)continue;
   inside.push([x,y,u-x,v-y])
  }
  return inside
 }));
 for(const [x,y,dx,dy] of left)for(const [u,v,du,dv] of right){
  const den=dx*dv-dy*du;
  if(Math.abs(den)<1e-8)continue;
  const t=((u-x)*dv-(v-y)*du)/den,k=((u-x)*dy-(v-y)*dx)/den;
  if(t>=-1e-6&&t<=1.000001&&k>=-1e-6&&k<=1.000001&&near([x+t*dx,y+t*dy],[.5,.5]))return [true,true,true]
 }
 return [!!pairs[0].length,!!pairs[1].length,false]
}
// The first sweep across the thread counts, even when painted in pieces.
// Gold and pearl marks only gain independence after that instant.
function cutIndex(lines){
 const sweeps=[];
 return lines.findIndex(l=>{
  if(!blue(l)||!l.every(p=>Math.abs(p[1]-.5)<.136))return false;
  let a=1,b=0;
  for(const [x] of l){a=Math.min(a,x);b=Math.max(b,x)}
  if(b-a<.014)return false;
  for(let i=sweeps.length-1;i>=0;i--){
   const [left,right]=sweeps[i];
   if(right<a-.025||left>b+.025)continue;
   a=Math.min(a,left);b=Math.max(b,right);sweeps.splice(i,1)
  }
  sweeps.push([a,b]);
  return a<=seeds[0][0]&&b>=seeds[0][0]&&b-a>=.105
 })
}
function echoes(lines){
 const split=cutIndex(lines);
 const done=seeds.map((p,i)=>split>=0&&connections(lines.slice(split+1).filter(l=>
  l[0][2]===i&&l.every(q=>i?q[1]>.47:q[1]<.53)),p,ends[i]).length>0);
 return {split,done}
}
const clamp=n=>Math.min(1,Math.max(0,n));
const ease=n=>1-(1-clamp(n))**3;
// Time the individual discoveries, not the last input. A stray stroke
// shouldn't restart the boy's drawing, and undo must rewind each reaction.
const responses=new WeakMap();
function reaction(g,frame,scene,flags){
 if(!frame||frame.reduced)return {time:0,ages:flags.map(f=>f?10:0)};
 const {time}=frame;
 let state=responses.get(g);
 if(!state||state.scene!==scene||time<state.time){
  state={scene,born:[]};responses.set(g,state)
 }
 state.time=time;
 const ages=flags.map((f,i)=>{
  if(!f){state.born[i]=null;return 0}
  state.born[i]??=time-(frame.solved?frame.age:0);
  return time-state.born[i]
 });
 return {time,ages}
}
export const wind={
 place:'The church square',ink:2,colors:[2,3],prompt:'Make both pennants fly',
 how:'Start in the whirl and paint blue wind to each pennant. Short strokes can be joined.',
 ok:'Two winds from the same sky',give:'set the wind free',
 example:()=>vanes.map(v=>path(spring,v,2,-.12)),
 check(lines){
  const done=winds(lines),last=lines.at(-1);
  if(done.every(Boolean))return win('wind');
  if(last&&blue(last)&&!near(last[0],spring)&&near(last.at(-1),spring))
   return fail('Turn the stroke round. The wind should come out of the whirl.',done.some(Boolean));
  if(done.some(Boolean)){
   const side=done[0]?'right.':'left.';
   if(blue(last)&&near(last[0],spring)&&!near(last.at(-1),vanes[done[0]?0:1]))
    return fail('Go on from where you stopped, to the pennant on the '+side,true);
   return fail('Start in the whirl again. Reach the pennant on the '+side,true)
  }
  if(lines.some(l=>blue(l)&&near(l[0],spring)))return fail('Go on where the blue stroke ended. Reach one of the pennants.');
  return fail('Draw from the middle of the whirl to one of the pennants in blue.')
 },
 draw(g,lines,night,frame){
  background(g,night,'wind');
  const done=winds(lines),{time,ages}=reaction(g,frame,'wind',done);
  const {rand,dab}=oil(g,912);
  if(frame&&!frame.reduced){
   for(const l of done)if(l)gust(g,l,time);
   const last=lines.at(-1);
   if(last&&blue(last)&&near(last[0],spring)&&!done.some(l=>l?.at(-1)===last.at(-1))&&(frame.painting||frame.strokeAge<.8))gust(g,last,time)
  }
  swirl(g,spring,87,'#a5eaff',true,time*.48);
  for(const [i,p] of vanes.entries()){
   const x=p[0]*1000,y=p[1]*600,d=i?1:-1;
   stroke(g,'#0c1830',8,[x,y+340],[x,y-26]);
   stroke(g,'#e1c392',2,[x-2,y+340],[x-2,y-26]);
   for(let j=0;j<15;j++){
    const py=y+rand(-19,294);
    dab(x-1,py,x+rand(-4,3),py+rand(8,21),4,'#eab65cb0')
   }
   pennant(g,x,y,d,time,ages[i]);
   dot(g,x,y-14,6,'#ffeabd')
  }
 }
};
// Move little ridges of paint alongside the actual curve. Resample by
// distance so a slow hand and a sparsely sampled swipe blow equally fast.
function gust(g,l,time){
 const distance=[0];
 for(let i=1;i<l.length;i++)distance.push(distance[i-1]+Math.hypot((l[i][0]-l[i-1][0])*1000,(l[i][1]-l[i-1][1])*600));
 const length=distance.at(-1);
 if(length<40)return;
 const {dab,rand,pick}=oil(g,878);
 let j=1;
 function at(s){
  while(j<l.length-1&&distance[j]<s)j++;
  const t=(s-distance[j-1])/(distance[j]-distance[j-1]||1);
  return [(l[j-1][0]*(1-t)+l[j][0]*t)*1000,(l[j-1][1]*(1-t)+l[j][1]*t)*600]
 }
 for(let i=0;i<36;i++){
  const t=(time*310/length+rand())%1;
  j=1;
  const [x,y]=at(length*t),[u,v]=at(Math.min(length,length*t+rand(12,48)));
  const k=(i%2?1:-1)*(rand(15,35)+6*Math.sin(t*9+i))/(Math.hypot(u-x,v-y)||1);
  const dx=(v-y)*k,dy=(x-u)*k;
  dab(x+dx,y+dy,u+dx,v+dy,rand(2,9)*Math.sin(t*Math.PI),pick(['#acebffdf','#fff2bc','#65afdbee','#e9fff7']),rand(-6,6))
 }
}
function pennant(g,x,y,d,time,age){
 const {rand,dab}=oil(g,194);
 const lift=ease(age*1.8),phase=time*3+age*6+d;
 const width=45+lift*68+4*Math.sin(phase);
 function fabric(t,v){
  const ripple=Math.sin(8*t-phase)*(3+lift*10);
  return [x+d*width*t,y+v*(1-t)+t*(77-98*lift+ripple)+Math.sin(Math.PI*t)*ripple]
 }
 glow(g,x,y,58+lift*52,lift>.5?'#ffcd68':'#9bd8ee');
 const ochre=['#38162c','#9e351b','#dc521a','#e9831a','#ffaf22','#ffdc56','#fff398','#fffcd1'];
 ochre.forEach((c,k)=>stroke(g,c,8,...Array.from({length:17},(_,j)=>fabric(j/16,36-6*k))));
 for(let j=0;j<52;j++){
  const t=rand(0,.84),u=rand(t+.09,Math.min(t+.35,1)),v=rand(-6,34);
  dab(...fabric(t,v),...fabric(u,v),rand(1,6),['#b13616','#fffcc9','#ffaa14','#ffdd67'][j%4],rand(-4,4))
 }
}
export const star={
 place:'The boy’s drawing',ink:1,colors:[0,1],prompt:'Help the boy draw his sun',
 how:'Paint a line from each light to the one straight across from it, through the ring. The boy adds the other rays.',
 ok:'Now he sees his star',give:'light the star',
 example:()=>tips.map(([a,b])=>path(a,b,1)),
 check(lines){
  const [a,b,c]=starState(lines);
  if(c)return win('sun');
  if(a&&b)return fail('The crossing needs to land inside the little ring.',true);
  if(a||b)return fail('Draw across the first line between the two other lights.',true);
  if(lines.some(l=>light(l)&&near(l.at(-1),[.5,.5])))return fail('Go on from the ring to the light diagonally opposite.');
  return fail('Draw from one light to the one diagonally opposite.')
 },
 draw(g,lines,night,frame){
  background(g,night,'star');
  const state=starState(lines),{time,ages}=reaction(g,frame,'star',state);
  for(const [i,pair] of tips.entries())for(const p of pair)swirl(g,p,33+15*ease(ages[i]*2),'#ffde72',state[i],time*.25);
  if(state[0]||state[1])sun(g,ages,time);
  for(const [i,pair] of tips.entries())if(!state[i])reaching(g,pair,time,i);
  if(!state[2]){
   g.beginPath();g.ellipse(500,300,58,61,-.3,0,Math.PI*2);g.strokeStyle='#ffedaaba';g.lineWidth=4;g.stroke()
  }
 }
};
function sun(g,ages,time){
 const {rand,dab,pick}=oil(g,501);
 const lit=ease(ages[2]),radius=99+lit*15+2*Math.sin(time*3);
 const colors=['#ffc62d','#ffe476','#ff9829','#ffeda4','#cef6ee'];
 const point=(a,r)=>[500+r*Math.cos(a),300+r*Math.sin(a)];
 // Each diagonal uncovers alternate rays. The boy draws them in pencil
 // order, with the point of his chalk briefly catching the light.
 for(let j=0;j<18;j++){
  const a=j*Math.PI/9,r=rand(160,218);
  const amount=ease((ages[j%2]-Math.floor(j/2)*.082)*4);
  for(let k=0;k<8;k++){
   const angle=a+rand(-.042,.042),length=(r+rand(-22,12)-radius)*amount;
   const tone=pick(colors),w=rand(2,8),bend=rand(-12,12);
   if(amount>0)dab(...point(angle,radius-6),...point(angle,radius+length),w*amount,tone,bend*amount)
  }
  if(amount>0&&amount<1)glow(g,...point(a,radius+(r-radius)*amount),20,'#fffce2')
 }
 for(let j=0;j<110;j++){
  const a=j*.114,r=radius+rand(-8,7);
  const w=rand(3,10),tone=pick(colors),bend=rand(-3,3);
  if(j%55<55*clamp(ages[Math.floor(j/55)]*1.6))dab(...point(a,r),...point(a+.3,r),w,tone,bend)
 }
 if(lit>0)swirl(g,[.5,.5],lit*radius,'#fff78c',true,-time*.19)
 if(ages[2]>.72)home(g,ages[2]-.72)
}
// When the player lifts the brush, the boy keeps drawing in the margin.
// The two figures share a hand, just like the two lights at the pond.
function home(g,age){
 const {rand,dab}=oil(g,440);
 let step=0;
 function chalk(...pts){
  for(let i=1;i<pts.length;i++){
   const [x,y]=pts[i-1],[u,v]=pts[i],t=clamp(age*16-step++);
   if(!t)continue;
   const a=x+t*(u-x),b=y+t*(v-y);
   dab(x,y,a,b,8,'#042351ac',2);
   dab(x,y,a,b,5,'#ffde81',2);
   dab(x+1,y-2,a+rand(-2,3),b-1,2,'#fff2c7',rand(-3,4));
   if(t<1)glow(g,a,b,13,'#fff6b8')
  }
 }
 chalk([27,551],[135,545],[287,554]);
 chalk([71,548],[68,492],[149,490],[151,546]);
 chalk([54,496],[106,453],[163,494]);
 chalk([114,545],[113,515],[135,516],[134,546]);
 if(age>.62)glow(g,92,514,26*ease((age-.62)*4),'#ffb838');
 chalk([84,521],[84,506],[99,506],[99,521],[84,521])
 for(const [x,y,h,d] of [[198,549,56,1],[241,551,37,-1]]){
  chalk([x-9,y],[x,y-h*.39],[x+10,y]);
  chalk([x,y-h*.39],[x-1,y-h]);
  chalk([x-9,y-h+2],[x-1,y-h-10],[x+8,y-h],[x,y-h+7],[x-9,y-h+2]);
  chalk([x-15*d,y-h*.45],[x,y-h*.7],[219,520])
 }
}
export const pond={
 place:'The mill pond  ·  Two hands',ink:2,colors:[0,1,2,3],prompt:'Untie the two hands',
 how:'Cut the gold thread with a blue stroke along the surface. Then lead each light to a goal of its own.',
 ok:'A movement each',give:'let the boy choose',
 example:()=>[path([.07,.515],[.47,.5],2,-.036),path(seeds[0],ends[0],0,.077),path(seeds[1],ends[1],1,-.078)],
 check(lines){
  const {split,done:[a,b]}=echoes(lines);
  if(a&&b)return win('ink');
  if(split<0)return fail('Draw blue sideways through the gold thread at the surface.',false,2);
  if(!a)return fail('Lead the upper light to the star in sun yellow.',true,0);
  return fail('Lead the lower light to the water lily in mother-of-pearl.',true,1)
 },
 draw(g,lines,night,frame){
  const {split,done}=echoes(lines);
  const {time,ages}=reaction(g,frame,'pond',[split>=0,...done]);
  const [cut,gold,pearl]=ages,release=ease(cut*1.35);
  background(g,night,'pond',time,cut);
  if(release<1){
   for(let j=0;j<3;j++){
    const color=['#522d27','#b96c2d','#ffe786'][j];
    for(const d of [-1,1])stroke(g,color,11-4*j,
     [235,300+130*d],[236+release*12*d,300+123*release*d],[235+release*32*d,300+126*release*d])
   }
  }
  if(split<0){
   // Until the binding is cut, an unseen second hand echoes the first.
   for(const l of lines)if(l.length>1){
    g.beginPath();for(const [x,y] of l)g.lineTo(x*1000,(1-y)*600);
    g.strokeStyle='#ffebb7a6';g.lineWidth=9;g.stroke()
   }
  }else ripples(g,235,300,cut,400);
  // The painter's hand above the water, the boy's below. Tied together they
  // move as one. Once the thread is cut they drift, each in its own time.
  const sway=[Math.sin(time*1.1),Math.sin(time*(split<0?1.1:.74)+(split<0?0:1.9))];
  seeds.forEach((p,i)=>{
   const d=i?1:-1,lift=release*9+ease(ages[i+1]*1.4)*13,y=p[1]*600+d*(lift-3*sway[i]);
   holding(g,p[0]*1000-2,y,!!i);
   // Move the sheet, not the cached whirl: its key is its place.
   g.save();g.translate(0,y-p[1]*600);swirl(g,p,30+14*ease(ages[i+1]*1.8),i?'#fff1c8':'#ffb819',true,(i?-1:1)*time*.33);g.restore()
  });
  swirl(g,ends[0],57+35*ease(gold*1.3),'#ffcf39',true,time*.23);
  // The bud first lifts itself as the wave reaches the far bank. Pearl
  // paint lets it unfold all the way, petal by petal.
  const wake=ease((cut-.46)*.84),bloom=ease(pearl*.84);
  const x=745,y=480-9*wake+wake*3*Math.sin(time*2.35);
  if(wake>0)ripples(g,x,y+34,cut-.46,211);
  glow(g,x,y,54+23*wake+63*bloom,'#fff1db');
  const {rand,dab,pick}=oil(g,312);
  for(let i=0;i<38;i++){
   const h=rand(0,29),a=rand(4,77);
   dab(x-a*1.35,y+19+h,x+rand(19,111),y+17+h,rand(6,19),pick(['#18484d','#32664d','#489888','#4e875f','#758958']),rand(-6,13))
  }
  for(let ring=0;ring<2;ring++)for(let j=-5;j<=5;j++){
   const open=ease(pearl-rand(0,.35)),k=.49+.18*wake+.33*open;
   const a=j*(ring?.32:.235)*(.32+.28*wake+.4*open)+rand(-.08,.08);
   const ex=x+k*(ring?94:83)*Math.sin(a),ey=y+21-k*(ring?56:101)*Math.cos(a);
   const px=x+Math.sin(a)*24,py=y+23;
   dab(px,py,ex,ey,38*k,'#93466c',4);
   dab(px,py-4,ex,ey,30*k,pick(['#ffd9cf','#ffecda','#ffcbd0']),2);
   dab(px,py-6,ex,ey,12*k,'#fff8dd',-3)
  }
  for(let j=0;j<47;j++){
   const u=rand(-18,20);
   dab(x+u,y+20,x+u*1.28,y+20-rand(0,19)*(.32+.68*bloom),rand(3,10),pick(['#ffe766','#ffeacd','#ffac38','#db8124']))
  }
 }
};
// The boy has started every ray and dared to finish none. The chalk creeps
// a little way towards the ring and slips back again.
function reaching(g,pair,time,i){
 const {rand,dab}=oil(g,611+i);
 for(const [u,v] of pair){
  const x=u*1000,y=v*600,l=Math.hypot(500-x,300-y),dx=(500-x)/l,dy=(300-y)/l,reach=62+15*Math.sin(time*1.6+i*1.3);
  for(let k=0;k<5;k++){
   const a=40+k*11,b=Math.min(a+17,40+reach);if(b<=a)break;
   dab(x+dx*a+rand(-2,2),y+dy*a+rand(-2,2),x+dx*b+rand(-2,2),y+dy*b+rand(-2,2),7-k,['#fff3c8','#ffe08a'][k%2],rand(-3,3))
  }
 }
}
// A hand with a brush, and under the surface a smaller one with a pencil.
function holding(g,x,y,boy){
 const {rand,dab,pick}=oil(g,boy?733:731),d=boy?-1:1,s=boy?.78:1;
 const P=(u,v)=>[x+u*s,y+d*v*s],put=(a,b,w,c,bend=0)=>dab(...P(...a),...P(...b),w*s,c,bend*d);
 // The tool, its tip exactly on the light.
 put([-112,-66],[-8,-3],12,'#1a1d38');put([-112,-68],[-6,-4],8,boy?'#c98a3c':'#8d4b26');put([-104,-66],[-20,-14],3,boy?'#f3cf83':'#e0a25c');
 put([-26,-17],[0,0],11,boy?'#2b2a3c':'#d9b25a');
 // Sleeve: a painter's heavy blue coat, a boy's rust-coloured shirt.
 const cloth=boy?['#7a3325','#a94c2c','#c96a38','#572738']:['#1c3f78','#2f62a6','#4d86c4','#142a56'];
 for(let i=0;i<34;i++){const u=rand(-222,-128),v=rand(-22,34)+(-u-128)*.22;put([u,v],[u+rand(26,52),v-rand(2,13)],rand(11,22),pick(cloth),rand(-6,6))}
 for(let i=0;i<7;i++)put([-128+rand(-4,4),-24+i*8],[-117+rand(-3,4),-17+i*8],10,boy?'#e6d3a2':'#c8d5d8',2);
 const skin=boy?['#f0b483','#ffd2a4','#d98f62']:['#d99a5e','#f0b878','#b87442'];
 // Back of the hand, thumb, then the four fingers curled round the wood.
 for(let i=0;i<24;i++){const u=rand(-118,-74),v=rand(-20,28);put([u,v],[u+rand(18,34),v+rand(-6,4)],rand(9,16),pick(skin),rand(-4,4))}
 put([-92,-20],[-44,-31],17,'#8a4a35');put([-92,-22],[-44,-32],13,skin[1],-5);
 [[-58,-14,-26,-17],[-60,-1,-31,-6],[-64,11,-38,6],[-70,22,-47,18]].forEach(([a,b,u,v],i)=>{
  put([a-14,b+2],[u,v+3],16-i,'#7a4036',-6);put([a-14,b],[u,v],13-i,skin[i%2?0:1],-6);put([a-8,b-3],[u-4,v-3],3,'#ffe3bb',-5)
 });
}
function ripples(g,x,y,age,r){
 const {rand,dab,pick}=oil(g,802);
 for(let i=0;i<5;i++){
  const phase=age*.32-i*.2;
  if(phase<=0)continue;
  const t=phase%1,radius=t*r,h=radius*.16;
  for(let j=0;j<28;j++){
   const a=j*.224+rand(-.08,.08),b=a+rand(.08,.38);
   const w=Math.sin(Math.PI*t)*rand(1,7);
   dab(x+Math.cos(a)*radius,y+Math.sin(a)*h,x+Math.cos(b)*radius,y+Math.sin(b)*h,
    w,pick(['#e4faffb8','#fbd065cf','#87ebe6ac','#447ba6b7']),rand(-2,2))
  }
 }
}
// The sky and the village come from the same texture as the museum frame.
// Cache the latest study only. The sky's bristles stay aligned while
// light from the brush ripples through the water above them.
let backgroundCache;
function background(g,night,scene,time=0,cut=0){
 if(!night){g.fillStyle='#153868';g.fillRect(0,0,1000,600);return}
 if(backgroundCache?.scene!==scene||backgroundCache.night!==night){
  const sheet=document.createElement('canvas');
  sheet.width=1300;sheet.height=780;
  const c=sheet.getContext('2d');c.scale(1.3,1.3);
  paintSky(c,night,scene);
  backgroundCache={scene,night,sheet}
 }
 const {sheet}=backgroundCache;
 g.drawImage(sheet,0,0,1000,600);
 if(scene==='pond'&&time){
  // Refract narrow bands of the cached reflection as the thread snaps.
  for(let i=0;i<50;i++){
   const wave=Math.exp(-((i-cut*15)**2)/54)*ease(cut*3);
   const shift=(3+21*wave)*Math.sin(i*.62-time*4.2);
   g.drawImage(sheet,0,390+i*7.8,1300,7.8,shift-4,300+i*6,1008,6)
  }
 }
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
 g.fillStyle=scene==='star'?'#02143752':scene==='wind'?'#0417351f':'#0417354a';g.fillRect(0,0,1000,600);
 if(scene==='star')onTheSill(g);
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
// The study is his sheet of paper, on the windowsill: torn edges, wood
// around it and the pencil he has just put down.
function onTheSill(g){
 const {rand,dab,pick}=oil(g,907);
 const edge=t=>{const q=(t%1+1)%1*4,k=Math.floor(q),f=q-k;return [[45+910*f,33],[955,33+534*f],[955-910*f,567],[45,567-534*f]][k]};
 for(let i=0;i<620;i++){
  const top=i%2,x=rand(-40,980),y=top?(i%4<2?rand(-6,30):rand(572,606)):rand(-10,610);
  if(top)dab(x,y,x+rand(50,140),y+rand(-3,3),rand(6,14),pick(['#7a4a2c','#a56a38','#5a3328','#c98f4d','#8b5a35']),rand(-3,3));
  else{const u=i%4<2?rand(-6,36):rand(964,1006);dab(u,y,u+rand(-3,3),y+rand(40,90),rand(6,14),pick(['#7a4a2c','#a56a38','#5a3328','#c98f4d']),0)}
 }
 for(let i=0;i<300;i++){
  const [x,y]=edge(i/300),[u,v]=edge(i/300+rand(.012,.026));
  dab(x+rand(-5,7),y+rand(-5,7)+3,u+rand(-4,6),v+rand(-4,6)+3,rand(9,17),'#1a1b3399',0);
  dab(x+rand(-5,5),y+rand(-5,5),u+rand(-4,4),v+rand(-4,4),rand(8,15),pick(['#f6e7bd','#fff5d6','#e3cd9b']),rand(-3,3))
 }
 dab(716,588,900,577,17,'#1b1a30',0);dab(716,585,892,574,13,'#d89a35',0);dab(722,582,888,572,4,'#ffdf94',0);dab(888,574,914,572,9,'#f1cf9c',0);dab(906,573,920,571,4,'#22243a',0)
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
const swirls=new Map();
function swirl(g,[u,v],r,c,lit,turn=0){
 const x=u*1000,y=v*600;
 const seed=Math.round(x+y*37);
 const key=seed+c+lit;
 if(typeof document==='undefined'){paintSwirl(g,x,y,r,c,lit,seed);return}
 if(!swirls.has(key)){
  const sheet=document.createElement('canvas');
  const size=c==='#ffde72'?240:500;
  sheet.width=sheet.height=size;
  paintSwirl(sheet.getContext('2d'),size/2,size/2,size/3.5,c,lit,seed);
  swirls.set(key,sheet)
 }
 g.save();g.translate(x,y);g.rotate(turn);
 g.drawImage(swirls.get(key),-r*1.75,-r*1.75,r*3.5,r*3.5);
 g.restore()
}
function paintSwirl(g,x,y,r,c,lit,seed){
 glow(g,x,y,r*1.73,c);
 const {rand,dab,pick}=oil(g,seed);
 const tones=[c,c+'ee','#fff5a9','#fff8d5','#ddb0559a',c+'a4'];
 if(c==='#a5eaff')tones[4]='#3c89d6';
 for(let i=0;i<108;i++){
  const t=(i+1)/108,a=t*22+seed%5,b=a+rand(.3,.96),s=r*(.14+.88*t)*rand(.91,1.08);
  const x1=x+Math.cos(a)*s,y1=y+Math.sin(a)*s*.92;
  const x2=x+Math.cos(b)*s,y2=y+Math.sin(b)*s*.93;
  const w=r*rand(.046,.18),bow=s*.11*Math.sin((a+b)*.5);
  dab(x1,y1+2,x2,y2+1,w+1,'#132f597e',bow);
  dab(x1,y1,x2,y2,w,pick(tones),bow)
 }
 dot(g,x,y,r*.2,lit?'#fffacd':'#edb444')
}
