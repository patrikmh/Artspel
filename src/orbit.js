import {glow,painting,pull,trails,route,study} from './crows.js';

const {sin,cos,hypot,min,max,abs,atan2,PI}=Math,tau=2*PI;
const sun=[500,300],ring=230,inks=[0,1];
const how='Start on the star. Paint one turn out to the ring in yellow or mother-of-pearl.';
const fromSun=([x,y])=>[x-sun[0],y-sun[1]];
const radius=p=>hypot(...fromSun(p));
// Accumulate actual angle around the star, in either direction. A shaky
// retraced arc cancels itself out. Ignore the noisy start in the bright core.
const spiral=study(paths=>{
 let best={error:how,progress:0};
 for(const run of trails(paths,inks,sun)){
  if(radius(run[0])>84){
   if(!best.tip)best.error='Start in the middle of the big star.';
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
   if(progress===1&&grew)return {kind:'ink',progress,tip:run.at(-1),sum,track:route(run)};
   const turn=sum<0?'moturs':'medurs';
   const error=progress===1?'Widen the curve until the brush reaches the ring.':
      progress>.16?'Continue '+turn+' round the star. Let the spiral grow.':
      'Swing wider round the star. Start close to it.';
   best={error,progress,tip:p,sum}
  }
  if(best.tip)best.track=route(run)
 }
 return best
});
const bronze=['#ad6427','#da8e2a','#e8b245','#be7831','#bd7827'];
const gold=['#ee992b','#f4be27','#fff5a8','#ffe265','#ffcc31'];
const wave=['#3c74aa','#4175a6','#366297','#266897','#549db2','#79b8c2'];
const night=['#061937','#111b3c','#173463','#173770','#1a4385','#2a4279'];
function curve(g,x,y,d,a,s,w,c,spiral=0){
 const tx=(d+spiral)*cos(a+s),ty=(d+spiral)*sin(a+s);
 const dx=d*cos(a),dy=d*sin(a);
 pull(g,x+dx,y+dy,tx-dx,ty-dy,w,c,-d*s*s*.25)
}
function star(g,r,pick,x,y,s){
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
const firmament=painting((g,r,pick)=>{
 g.fillStyle='#132954';g.fillRect(0,0,1000,600);
 for(let i=0;i<2260;i++){
  const x=r()*1110-94,y=r()*740-55;
  const a=.72*cos(x/115-y/178)+.26*sin(x/86+y/34),k=37+69*r();
  pull(g,x,y,cos(a)*k,sin(a)*k,2+14*r(),pick(sin(x/47-y/58+r())>.39?wave:night),27*r()-14)
 }
 for(const [x,y,s] of [[152,148,37],[795,76,15],[63,395,17],[904,231,28],[235,44,12],[928,470,11],[815,365,19]])star(g,r,pick,x,y,s);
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
  star(g,r,pick,x,304,16)
 }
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
// Keep the landscape and brass yoke still while turning a smaller painted
// disc inside the yoke, with enough margin to preserve the raised highlights.
const wheel=painting((g,r,pick)=>{
 g.translate(268-500,268-300);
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
  if(j%6===0)star(g,r,pick,500+250*cos(a),300+250*sin(a),6)
 }
 for(let j=0;j<7;j++){
  const a=j*2.39,d=91+j*19;
  star(g,r,pick,500+d*cos(a),300+d*sin(a),j%2?7:4)
 }
 star(g,r,pick,...sun,62)
},536,536);
const aureole=painting(g=>{
 g.translate(-248,-48);
 for(let i=0;i<108;i++){
  const a=i*tau/108;
  curve(g,...sun,ring+sin(7*a)*2,a,.095,14,gold[i%5]);
  curve(g,...sun,ring-6,a,.08,4,'#fffaca')
 }
},504,504);
const sparks=[5,8,12].map(s=>painting((g,r,pick)=>star(g,r,pick,34,34,s),68,68));
function spark(g,x,y,i){
 g.save();g.translate(x-34,y-34);sparks[i](g);g.restore()
}
// All twelve stars share the same angular speed once released. Bake
// their glazes into the rotating sky, leaving the brush trail independent.
const released=painting(g=>{
 g.save();g.translate(12,12);wheel(g);g.restore();
 g.save();g.translate(28,28);aureole(g);g.restore();
 glow(g,280,280,151,'#ffeb79bd');
 for(let j=0;j<12;j++){
  const a=tau*j/12,u=280+ring*cos(a),v=280+ring*sin(a);
  glow(g,u,v,45,'#ffef9f');
  spark(g,u,v,j%3===0?2:1)
 }
},560,560);
function draw(g,paths,nightTexture,frame){
 const live=frame&&!frame.reduced,time=live?frame.time:0;
 const {tip,progress,sum=0,kind,track}=spiral(paths);
 const sign=sum<0?-1:1,age=live&&kind&&frame.solved?frame.age:0;
 // The ring responds to the actual signed angle of the gesture. When the
 // brush lifts, the whole painted sky inside it carries on in that direction.
 const spin=live ? .092*sum+sign*.37*age*age/(age+.37) : 0;
 firmament(g);
 g.save();g.translate(...sun);g.rotate(spin);
 if(kind){g.translate(-280,-280);released(g)}
 else{g.translate(-268,-268);wheel(g)}
 g.restore();
 if(!tip){
  if(live)glow(g,...sun,105+sin(2.2*time)*13,'#fff8a365');
  return
 }
 if(!kind){
  const [x,y]=fromSun(tip),a=atan2(y,x);
  g.save();g.translate(...sun);
  if(progress<1){
   g.beginPath();g.moveTo(0,0);g.arc(0,0,254,a,a-sign*tau*progress,sign>0);g.closePath();g.clip()
  }
  g.rotate(spin);g.translate(-252,-252);aureole(g);g.restore()
 }
 // Points of light cling to the player's own spiral. The moving tip of
 // the train follows the path even if the player doubles back.
 // Sit just outside the paint so thick strokes do not bury the stars.
 function along(d,i){
  const [u,v]=track.at(d),[a,b]=track.at(d-13),[x,y]=track.at(d+13);
  const k=sign*19/(hypot(x-a,y-b)||1);
  spark(g,u+(y-b)*k,v-(x-a)*k,i)
 }
 const step=max(51,track.length/20);
 for(let d=step;d<track.length;d+=step)along(d,sin(d*.02-time*3)>.36?1:0);
 glow(g,...tip,kind?104:54,'#fff2aaa6');
 if(live&&track.length>0){
  const d=frame.painting?track.length:(frame.strokeAge??0)*218%track.length;
  for(let i=0;i<3;i++)if(d>=i*16)along(d-i*16,2-i)
 }
}
export const puzzle={
 place:'The observatory',prompt:'Let the star out of its circle',how,ink:0,colors:inks,
 ok:'The star is free',give:'make the sky turn',
 example:()=>[Array.from({length:101},(_,i)=>{
  const t=i/100,a=-1.87+t*7.85,d=13+t*224;
  return [.5+d*cos(a)/1000,.5+d*sin(a)/600,0]
 })],
 check(paths){
  const {kind,error,tip}=spiral(paths);
  return kind?{kind}:{error,partial:!!tip}
 },draw
};
