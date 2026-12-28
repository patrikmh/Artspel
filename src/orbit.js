import {glow,painting,pull,trails} from './crows.js';

const {sin,cos,hypot,min,max,abs,atan2,PI}=Math,tau=2*PI;
const sun=[500,300],ring=230,inks=[0,1];
const how='Börja på stjärnan. Måla ett varv ut till ringen i gult eller pärlemor.';
const fromSun=([x,y])=>[x-sun[0],y-sun[1]];
const radius=p=>hypot(...fromSun(p));
// Accumulate actual angle around the star, in either direction. A shaky
// retraced arc cancels itself out. Ignore the noisy start in the bright core.
function spiral(paths){
 let best={error:how,progress:0};
 for(const run of trails(paths,inks,sun)){
  if(radius(run[0])>84){
   if(!best.tip)best.error='Börja mitt i den stora stjärnan.';
   continue
  }
  best={error:how,progress:0};
  let sum=0,inner=Infinity,angle;
  for(let i=1;i<run.length;i++){
   const p=run[i],r=radius(p);
   if(r<42){
    sum=0;inner=Infinity;angle=undefined;best={error:how,progress:0};continue
   }
   const [x,y]=fromSun(p);
   const a=atan2(y,x);
   if(angle!==undefined){
    const delta=atan2(sin(a-angle),cos(a-angle));
    // Crossing the middle by one long segment is not a half turn.
    if(abs(delta)>2.48){sum=0;inner=Infinity}
    else if(r<ring+65&&radius(run[i-1])<ring+65)sum+=delta
   }
   angle=a;
   if(abs(sum)<3.15)inner=min(inner,r);
   const progress=min(1,abs(sum)/(tau*.71));
   const grew=r>=ring-38&&r-inner>=68;
   if(progress===1&&grew)return {kind:'ink',progress,tip:p,sum};
   const error=progress===1?'Öka svängen utåt tills penseln når ringen.':
      progress>.16?'Fortsätt runt åt samma håll. Låt spiralen växa.':
      'Ta ut svängen runt stjärnan. Börja tätt intill den.';
   best={error,progress,tip:p,sum}
  }
 }
 return best
}
const bronze=['#ad6427','#da8e2a','#e8b245','#be7831','#bd7827'];
const gold=['#ee992b','#f4be27','#fff5a8','#ffe265','#ffcc31'];
const wave=['#3c74aa','#4175a6','#366297','#266897','#549db2','#79b8c2'];
const night=['#061937','#111b3c','#173463','#173770','#1a4385','#2a4279'];
function curve(g,x,y,d,a,s,w,c,spiral=0){
 const tx=(d+spiral)*cos(a+s),ty=(d+spiral)*sin(a+s);
 const dx=d*cos(a),dy=d*sin(a);
 pull(g,x+dx,y+dy,tx-dx,ty-dy,w,c,-d*s*s*.25)
}
const firmament=painting((g,r,pick)=>{
 g.fillStyle='#132954';g.fillRect(0,0,1000,600);
 for(let i=0;i<2260;i++){
  const x=r()*1110-94,y=r()*740-55;
  const a=.72*cos(x/115-y/178)+.26*sin(x/86+y/34),k=37+69*r();
  pull(g,x,y,cos(a)*k,sin(a)*k,2+14*r(),pick(sin(x/47-y/58+r())>.39?wave:night),27*r()-14)
 }
 function star(x,y,s){
  glow(g,x,y,s*2.7,'#ffec89b8');
  for(let i=0;i<s*2+37;i++){
   const t=i/(s*2+37),d=s*(1.27-t*1.25);
   curve(g,x,y,d,r()*tau,.46+.83*r(),(4+r()*9)*min(1,s/21),pick(t<.23?wave:gold),-d*.22)
  }
  glow(g,x,y,s*.95,'#fff78b');
  for(let i=0;i<10;i++){
   const a=tau*i/10,k=s*(.24+.15*r());
   pull(g,x,y,k*sin(a),k*cos(a),.18*s,'#fffbc1',3)
  }
 }
 for(const [x,y,s] of [[152,148,37],[795,76,15],[63,395,17],[904,231,28],[235,44,12],[928,470,11],[815,365,19]])star(x,y,s);
 // The brass armillary, held in a U-shaped yoke above the hills.
 for(let i=0;i<90;i++){
  const a=.06+i*.034;
  curve(g,...sun,282+4*r(),a,.13,21,'#101735');
  curve(g,...sun,279+r()*8,a,.12,12,pick(bronze));
  curve(g,...sun,287+r()*4,a,.12,3,pick(gold))
 }
 for(const side of [-1,1]){
  const x=500+278*side;
  for(let j=0;j<90;j++){
   const y=302+r()*22-11;
   pull(g,x+12*r()*side,y,-62*side,r()*6,3+r()*6,pick(j%5?bronze:gold))
  }
  star(x,304,16)
 }
 // Darken the open space swept by the player's bright spiral.
 g.fillStyle='#0b224c';g.beginPath();g.arc(...sun,ring+12,0,tau);g.fill();
 for(let j=0;j<1750;j++){
  const a=r()*tau,d=38+r()*181;
  const c=pick(sin(d/18+a*.8)>.76&&j%3===0?wave:night);
  curve(g,...sun,d,a,.15+r()*.48,4+10*r(),c,20*r()-5)
 }
 for(let i=0;i<178;i++){
  const a=tau*i/178;
  curve(g,...sun,ring+3*r(),a,.1,18,'#07183a');
  curve(g,...sun,ring+3*r(),a,.08,8,pick(wave));
  curve(g,...sun,ring-3+2*r(),a,.06,2,'#b1ecea')
 }
 for(let j=0;j<72;j++){
  const a=tau*j/72,len=j%6?11:21;
  pull(g,500+237*cos(a),300+237*sin(a),len*cos(a),len*sin(a),j%6?3:7,j%6?'#88b7c8':'#fbda88');
  if(j%6===0)star(500+250*cos(a),300+250*sin(a),6)
 }
 star(...sun,62);
 for(let i=0;i<3;i++){
  const shades=i===0?wave:i===1?night:['#0d1d2b','#16283d','#131936','#164342'];
  for(let x=-70;x<=1060;x+=3){
   const y=460+58*i+87*cos((x-486)/172)+10*sin(x/53+i)+12*r();
   g.fillStyle=shades[0];g.fillRect(x,y,5,600-y);
  }
  for(let x=-70;x<=1060;x+=3){
   const y=460+58*i+87*cos((x-486)/172)+10*sin(x/53+i)+12*r();
   for(let j=0;j<4;j++)pull(g,x,y-6+r()*76,48+38*r(),-16*sin((x-486)/172)+10*cos(x/53+i),4+10*r(),pick(shades),r()*23-13)
  }
 }
});
function draw(g,paths){
 firmament(g);
 const {tip,progress,sum,kind}=spiral(paths);
 if(!tip)return;
 g.save();
 const sign=sum<0?-1:1;
 const [x,y]=fromSun(tip),a=atan2(y,x);
 for(let i=0;i<108*progress;i++){
  const pos=a-sign*i*tau/108;
  curve(g,...sun,ring+sin(7*pos)*2,pos,.095,14,gold[i%5]);
  curve(g,...sun,ring-6,pos,.08,4,'#fffaca')
 }
 glow(g,...tip,kind?104:54,'#fff2aaa6');
 if(kind){
  glow(g,...sun,151,'#ffeb79bd');
  for(let j=0;j<12;j++){
   const a=tau*j/12;
   glow(g,500+ring*cos(a),300+ring*sin(a),45,'#ffef9f')
  }
 }
 g.restore()
}
export const puzzle={
 place:'Observatoriet',prompt:'Sätt himlen i rörelse',how,ink:0,colors:inks,
 ok:'Stjärnan är fri',give:'låta himlen snurra',
 example:()=>[Array.from({length:101},(_,i)=>{
  const t=i/100,a=-1.87+t*7.85,d=13+t*224;
  return [.5+d*cos(a)/1000,.5+d*sin(a)/600,0]
 })],
 check(paths){
  const {kind,error,tip}=spiral(paths);
  return kind?{kind}:{error,partial:!!tip}
 },draw
};
