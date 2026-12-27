// Wraparound painted sky for the sides and zenith outside the composition.
// Optional rebuild with @napi-rs/canvas. The generated JPEG ships with the game.
const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas');
const W=4096,H=1700,c=createCanvas(W,H),g=c.getContext('2d');
const PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max,hypot}=Math;
let seed=274177;
const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),noise=()=>(R()-.5);
const sat=x=>min(1,max(0,x));
const lap=x=>x>W/2?x-W:x< -W/2?x+W:x;
const stars=[
[58,1087,78],[440,823,119],[847,1052,56],[1030,676,88],[1298,942,58],[112,475,71],[860,347,59],
[1638,464,61],[2242,361,98],[2635,569,54],[2957,902,91],[3492,575,83],[3724,1011,53],[3987,687,43]];
const eddies=[[566,1160,258,1],[51,783,222,-.74],[1412,663,184,.86],[1934,180,244,-1],[2491,290,182,1],[2746,1188,198,-.74],[3291,1018,233,1],[3699,1267,132,-1],[3659,354,240,.85],[605,367,201,.95]];
const base=['#10183e','#142459','#1e3471','#2c4c89','#4265a7','#6286b3','#9daeb6','#c3cdbf','#dae1c6','#ffe996','#fbc444','#d58d28'].map(s=>[1,3,5].map(i=>parseInt(s.substring(i,i+2),16)));
function swatch(k,v){
 k=min(base.length-1.01,max(0,k));
 const l=base[Math.floor(k)],r=base[Math.ceil(k)],u=k%1;
 return 'rgb('+[0,1,2].map(j=>Math.round(min(255,max(0,l[j]*(1-u)+r[j]*u+v)))).join(',')+')'
}
g.fillStyle='#192e63';g.fillRect(0,0,W,H);
function current(x,y){
 let a=x*TAU/W,wind=y+87*sin(a*4+.67)+40*sin(a*9+y*.004)+38*sin(a*3+sin(y*.004));
 let k=2.69+1.1*cos(wind*.019)+.4*sin(wind*.055)+.51*sin(27*a+.01*y)+2.05*sat((y-840)/680);
 let h=.26*sin(4*a+y*.006)+.41*sin(a*9+y*.008)+.24*cos(7*a+.001*y);
 let dx=cos(h),dy=sin(h);
 for(const [u,v,r,s] of eddies){
  const px=lap(x-u),py=y-v,b=Math.sqrt(px*px+py*py),e=sat(1.43-b/r);
  if(e<=0)continue;
  const t=s*e*7/(b+8);
  dx+=(-py+px*.21)*t;dy+=(px+py*.21)*t;
  k+=e*(.78+1.59*sin(.052*b+Math.atan2(py,px)*s*2)+.32*sin(b*.13));
 }
 for(const [u,v,r] of stars){
  const px=lap(x-u),py=y-v,b=Math.sqrt(px*px+py*py),e=sat((1.63-b/r)*1.1);
  if(e<=0)continue;
  const t=e*9/(b+2);
  dx-=py*t;dy+=px*t;
  let f=b/r;
  k+=(5.94+1.33*sin(f*20)+.51*sin(f*46)-k)*e;
  if(f<.48)k=7.6+1.63*sin(f*19)+.65*cos(f*36);
  if(f<.245)k=10+noise();
 }
 return [Math.atan2(dy,dx),k];
}
function mark(x,y,ang,L,bow,t,k,coarse){
 g.setTransform(cos(ang),sin(ang),-sin(ang),cos(ang),x,y);
 const start=-L*.5,end=L*.5;
 function drag(off,w,col,f=0){
  g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(start+f,off);g.quadraticCurveTo(0,bow+off,end+noise()*L*.18,off+noise()*t*.23);g.stroke()
 }
 drag(1,t+1.15,swatch(k-1.39,-5));drag(0,t,swatch(k,0));
 if(coarse)return;
 for(let j=0;j<4;j++)drag(noise()*t,.6+R()*.94,swatch(k+noise()*.95,noise()*33),L*.14*R());
 drag(-t*.433,.87,swatch(k+.58,22));
}
g.lineCap='round';
for(let n=0;n<3;n++){
 const step=[18,9,6][n];
 for(let y=-step;y<H+step;y+=step)for(let x=0;x<W;x+=step){
  let X=x+noise()*step*2,Y=y+noise()*step*1.7;
  
  const [a,k]=current(X,Y),L=step*(2.95+R()*5.28),b=noise()*L*.25+sin(.019*X+.04*Y)*L*.16;
  const t=step*(.42+R()*.76),j=k+(R()-.47)*(n===2?2.8:1.75);
  const ang=a+.14*noise();
  mark(X,Y,ang,L,b,t,j,n<2);
  if(X<L||X>W-L)mark(X<W/2?X+W:X-W,Y,ang,L,b,t,j,n<2)
 }
}
g.setTransform(1,0,0,1,0,0);let image=g.getImageData(0,0,W,H);
for(let i=0;i<image.data.length;i+=4){
 const d=9*noise()+6*noise();for(let j=0;j<3;j++)image.data[i+j]+=d
}
g.putImageData(image,0,0);fs.writeFileSync('dist/assets/firmament.jpg',c.toBuffer('image/jpeg',84));
