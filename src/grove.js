import {oil,underpaint} from './quay.js';
import {study} from './crows.js';

// An ambiguous image. Green wakes the two profiles independently. Gold
// can instead follow the inside of the chalice, from lip to lip. The same
// twelve horizontal slices drive both the clues and the pigment test.
const profile=[[0,244],[95,322],[132,370],[190,399],[211,398],[238,383],
 [259,391],[296,422],[307,424],[315,416],[320,397],[334,399],[342,410],
 [350,396],[357,406],[367,400],[378,390],[399,398],[417,393],[426,383],
 [431,357],[442,322],[462,303],[523,286],[600,252]];
function edge(y){
 const j=profile.findIndex(p=>p[0]>=y);
 if(j<=0)return profile[0][1];
 const [a,b]=profile[j-1],[u,v]=profile[j];
 return b+(v-b)*(y-a)/(u-a)
}
const mirror=(x,i)=>i?1000-x:x;
const rows=Array.from({length:12},(_,i)=>140+i*28);
const root=(y,i)=>mirror(edge(y)-86+10*Math.sin(y*.029+i*.6),i);
const cup=(y,i)=>mirror(365+96*Math.sin((y-140)/317*Math.PI*.72)+15*Math.sin((y-140)/317*Math.PI*2),i);
function example(ink=4){
 if(ink===0)return [0,1].map(side=>Array.from({length:48},(_,j)=>{
  const y=137+313*j/47;
  return [cup(y,side)/1000,y/600,0]
 }));
 return [0,1].map(side=>Array.from({length:52},(_,j)=>{
  const y=455-319*j/51;return [root(y,side)/1000,y/600,4]
 }))
}
const traces=study(paths=>{
 const tracks=[root,root,cup,cup].map((curve,k)=>rows.map(y=>({x:curve(y,k%2),y,hit:false})));
 let spill=false;
 for(const path of paths){
  const ink=path[0]?.[2];
  if(ink!==4&&ink!==0)continue;
  const left=ink===4?0:2;
  for(let i=1;i<path.length;i++){
   const x=path[i-1][0]*1000,y=path[i-1][1]*600;
   const dx=path[i][0]*1000-x,dy=path[i][1]*600-y;
   const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/13));
   for(let j=0;j<=n;j++){
    const u=x+dx*j/n,v=y+dy*j/n;
    if(v<92||v>505)continue;
    const inside=Math.min(u,1000-u)-edge(v);
    if(ink===4?inside>24:inside< -33){spill=true;continue}
    const k=left+Number(u>500);
    for(const p of tracks[k])if(Math.abs(p.y-v)<=31&&Math.abs(p.x-u)<(ink===4?70:51))p.hit=true
   }
  }
 }
 const counts=tracks.map(t=>t.filter(p=>p.hit).length);
 const done=counts.map(n=>n>=10);
 const faces=done[0]&&done[1],vessel=done[2]&&done[3];
 return {tracks,counts,done,spill,faces,vessel}
});
function check(paths){
 const {counts,done,spill,faces,vessel}=traces(paths);
 if(faces||vessel)return {kind:'ink',vision:faces?'faces':'cup',color:faces?'#579363':'#ffcb41'};
 const gold=counts[2]+counts[3]>counts[0]+counts[1];
 const k=gold?2:0,right=done[k]||!done[k+1]&&counts[k]>counts[k+1];
 const side=right?'right':'left',n=k+Number(right);
 let error=gold?'Follow the '+side+' inside in sun yellow.':'Draw cypress green between the fireflies in the '+side+' tree.';
 if(done[k]||done[k+1])error=(gold?'Half the bowl is glowing. ':'A gaze meets yours. ')+error;
 else if(spill)error='Let green stay in the trees and yellow in the opening between them.';
 else if(counts[n])error='Go on where it still glimmers. '+error;
 const partial=counts.some(Boolean);
 return {error,ink:partial?(gold?0:4):undefined,partial}
}

const trees=underpaint(g=>{
 const {rand:r,pick,dab,line,glow}=oil(g,404);
 const sky=g.createLinearGradient(0,0,0,600);
 for(const [t,c] of [[0,'#123071'],[.46,'#3f8bb6'],[.72,'#e1ba5e'],[1,'#213d54']])sky.addColorStop(t,c);
 g.fillStyle=sky;g.fillRect(0,0,1000,600);
 for(let i=0;i<3200;i++){
  const x=r(0,1000),y=r(-20,600);
  dab(x,y,x+r(8,63),y-13*Math.cos(x*.023+y*.013),r(2,8),
   pick(['#a1cfdf69','#2074a98a','#13457da4','#bce9d47a','#f7df9057']),r(-9,8))
 }
 for(const [x,y,size] of [[120,102,24],[479,55,14],[846,173,29],[95,302,9],[576,106,6],[272,46,8],[902,49,10]]){
  glow(x,y,4.7*size,'#ffe85acf');
  for(let j=0;j<175;j++){
   const a=r(0,6.28),d=r(2,size*2.7),v=d<size;
   dab(x+d*Math.cos(a),y+d*Math.sin(a),x+d*Math.cos(a+.54),y+d*Math.sin(a+.54),r(1,6),
    pick(v?['#ffe74e','#ffffc6','#ffe794']:['#fff198a1','#7ebde8bc','#fff8c777']),r(-5,5))
  }
  dab(x-size*.44,y,x+size*.66,y,size*.93,'#fffada',-3)
 }
 for(let layer=0;layer<4;layer++){
  const hill=x=>385+layer*54+30*Math.sin(x*.022+layer*3)+23*Math.cos(x*.011);
  for(let i=0;i<980;i++){
   const x=r(-40,1000),z=r(0,103);
   dab(x,hill(x)+z,x+44,hill(x+44)+z,r(3,10),pick(['#162953','#132f4d','#416c9d','#274c76','#57757a']),-7)
  }
 }
 // A village seen through the foot of the chalice.
 for(let i=0;i<26;i++){
  const x=r(291,683),y=476+i*3.4+r(-14,14),h=r(15,35),w=r(16,49);
  for(let j=0;j<w;j+=3)line(x+j,y,x+j+1,y+h,4,pick(['#7b9078','#a7aa83','#485d62','#28507c']));
  for(let j=0;j<10;j++)line(x-4,y-j,x+w+3,y-j,3,pick(['#472e2c','#a55b36','#142549']),-3);
  dab(x+4,y+h*.54,x+w*.52,y+h*.49,9,pick(['#ffcc42','#ffdf7b','#f2d470','#153460']))
 }
 for(const i of [0,1]){
  g.save();if(i){g.translate(1000,0);g.scale(-1,1)}
  g.beginPath();g.moveTo(-50,660);g.lineTo(-50,493);g.lineTo(119,363);g.lineTo(176,189);g.lineTo(255,-21);
  for(const [y,x] of profile)g.lineTo(x,y);
  g.closePath();g.fillStyle='#06162a';g.fill();g.clip();
  for(let j=0;j<4700;j++){
   const y=r(-50,680),x=r(0,edge(y)),h=r(12,75),dx=h*(.36*Math.sin(x*.039+y*.017+i)-.19);
   const c=pick(['#18374c','#07162d','#09152b','#163132','#335444','#10221f','#295166','#607337']);
   dab(x,y,x+dx,y-h,r(3,13),c,r(-6,18));
   if(j%4===0)line(x+1,y,x+dx,y-h,1.3,pick(['#849342','#669699','#070e20']),-4)
  }
  // A little light cuts across the direction of the foliage.
  for(let j=0;j<510;j++){
   const y=r(60,490),x=edge(y)-r(4,115);
   dab(x,y,x-17,y+r(-19,12),r(1,6),pick(['#ffb24165','#466044b8','#0b1c2a','#9cd38f87']))
  }
  g.restore()
 }
});
function draw(g,paths,night,frame){
 trees(g);
 const {tracks,counts,done,faces,vessel}=traces(paths);
 const still=!frame||frame.reduced,t=still?0:frame.time;
 const {glow,dab,rand:r,pick,line}=oil(g,113);
 const fade=still?1:Math.min(1,frame.age*1.35);
 for(const i of [0,1]){
  g.save();if(i){g.translate(1000,0);g.scale(-1,1)}
  const sight=done[i]?1:counts[i]/15;
  if(sight){
   g.globalAlpha=sight;
   for(let j=0;j<240;j++){
    const y=r(108,482),x=edge(y)-r(1,18);
    dab(x,y,x-17,y+r(-21,22),r(1.5,6),pick(['#e4ad55','#80a94c','#ccb756','#b1c886','#f6d46b']))
   }
   for(let j=0;j<36;j++){
    const a=r(-9,10);
    line(299,236+a,359,237+a*.29,2.4,pick(['#fdd678','#ebbd46','#a8823a']),r(-14,4))
   }
   glow(338,233,54,'#f9d55f9a');
   line(320,232,354,235,5,'#18262e',-9);
   line(338,228,340,235,8,'#10263a');
   dab(341,229,346,230,4,'#ffffb2');
   line(284,211,361,216,7,'#102132',-25);
   dab(337,350,399,350,7,'#b46839',-2);
   line(351,349,395,349,2,'#241e29',-4)
  }
  g.restore()
 }
 if(counts[2]+counts[3]){
  g.save();g.globalAlpha=Math.min(1,(counts[2]+counts[3])/19);
  g.beginPath();for(const [y,x] of profile)if(y>=132&&y<=462)g.lineTo(x,y);
  for(const [y,x] of [...profile].reverse())if(y>=132&&y<=462)g.lineTo(1000-x,y);
  g.closePath();g.clip();
  glow(500,340,240,'#ffb623ec');
  for(let j=0;j<450;j++){
   const y=r(130,467),x=r(310,650);
   dab(x,y,x+45,y+r(-5,8),r(2,7),pick(['#ffca4aa1','#fffaa6ba','#f491208a','#ffe173ab']),r(2,14))
  }
  g.restore();
  if(vessel){
   line(360,132,640,132,8,'#fff2a1',15);line(500,460,500,532,18,'#ffcf53');
   dab(401,542,599,542,19,'#fff096',-12)
  }
 }
 if(!faces&&!vessel){
  for(const [k,track] of tracks.entries()){
   if(done[k])continue;
   for(const [j,p] of track.entries()){
    if(!p.hit&&![0,4,8,11].includes(j)&&!track.some(p=>p.hit))continue;
    const c=k<2?'#b8ee88':'#ffdf67',a=t*2+j*.81+k*2;
    const x=p.x+(p.hit?0:5*Math.sin(a)),y=p.y+(p.hit?0:4*Math.cos(a));
    glow(x,y,p.hit?34:20+6*Math.cos(a),c+'88');
    dab(x-5,y+4,x+5,y-5,p.hit?9:5,c)
   }
  }
 }else{
  const x=500+(still?0:14*Math.sin(t)),y=373-164*fade;
  glow(x,y,101,'#ffd353bb');glow(x,y,35,'#fdeb79');
  for(let i=0;i<87;i++){
   const a=i*2.4+.62*t,d=2+i*.42;
   dab(x+Math.cos(a)*d,y+Math.sin(a)*d,x+Math.cos(a+.55)*d,y+Math.sin(a+.55)*d,5,pick(['#fff9cf','#ffe056','#ffe779']))
  }
 }
}
export const puzzle={
 place:'The cypresses · Afterimage',prompt:'What is hiding in the grove?',ink:4,colors:[4,0],
 how:'Follow the fireflies with green in both trees. Or paint both sides of the bowl in sun yellow.',
 ok:'A memory comes back',give:'keep the memory',draw,check,example
};
