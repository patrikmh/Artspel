// Both sky studies use a 1000 × 600 canvas. Store only the static paint,
// so dragging a brush never requires repainting thousands of bristles.
const {sin,cos,hypot,min,max,abs,PI}=Math,tau=2*PI;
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

const near=([x,y],[u,v],r)=>hypot(x-u,y-v)<=r;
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


// After Wheatfield with Crows, Auvers, July 1890. Every stroke in the sky
// is also the wind: the same function steers his brush, the loose dashes and
// the birds. Three crows hang in three currents and only the topmost one goes
// to the mill. A stroke of blue turns the wind where it lies. The brush holds
// too little to draw a whole road for anybody, so his strokes must do the rest.
export const lone=[[262,238],[640,168],[330,352]];
export const load=660;
const eye_=[640,240],reach=44,blue=[2,3];
const sat=v=>max(0,min(1,v)),soft=v=>sat(v)**2*(3-2*sat(v));
const how='Only the pale wind at the top reaches the mill. Lift each crow up into it with a short blue stroke. Leave the whirl the way it spins.';
// Unit wind at a place on the paper.
export function flow(x,y){
 const a=exp(-(((y-88)/56)**2)),b=exp(-(((y-236)/56)**2)),c=exp(-(((y-372)/62)**2)),n=a+b+c+1e-6;
 let u=(a-b+.9*c)/n,v=(a*(88-y)/150+b*.04+c*.46)/n;
 const dx=x-eye_[0],dy=y-eye_[1],d=hypot(dx,dy)||1,w=soft((138-d)/56);
 const pull_=(72-d)/46;
 u=u*(1-w)+w*(-dy/d+dx/d*pull_);v=v*(1-w)+w*(dx/d+dy/d*pull_);
 const k=1/(hypot(u,v)||1);return [u*k,v*k]
}
const exp=Math.exp;
// Blue paint in the order it was laid, until the brush is empty.
function gusts(paths){
 let left=load;const out=[];
 for(const path of paths){
  if(path.length<2||!blue.includes(path[0][2])||left<14)continue;
  const r=route(path.map(([x,y])=>[x*1000,y*600])),L=min(left,r.length),n=max(2,Math.ceil(L/11)),pts=[];
  if(L<14)continue;
  for(let i=0;i<=n;i++)pts.push(r.at(L*i/n));
  out.push(pts);left-=L
 }
 return {out,left}
}
// The last stroke laid wins, as wet paint does.
function wind(strokes,x,y){
 for(let s=strokes.length-1;s>=0;s--){
  const P=strokes[s];let best=reach*reach,at=-1,ox=0,oy=0;
  for(let i=1;i<P.length;i++){
   const [a,b]=P[i-1],[c,d]=P[i],ex=c-a,ey=d-b,t=sat(((x-a)*ex+(y-b)*ey)/(ex*ex+ey*ey||1)),qx=a+ex*t-x,qy=b+ey*t-y,q=qx*qx+qy*qy;
   // Past its end a stroke has let go.
   if(i===P.length-1&&t===1&&(x-c)*ex+(y-d)*ey>0)continue;
   if(q<best){best=q;at=i;ox=qx;oy=qy}
  }
  if(at>0){
   const [a,b]=P[at-1],[c,d]=P[at],l=hypot(c-a,d-b)||1,u=(c-a)/l+ox/reach*.5,v=(d-b)/l+oy/reach*.5,k=1/(hypot(u,v)||1);
   return [u*k,v*k]
  }
 }
 return flow(x,y)
}
const shelter=(x,y)=>x>928&&y<206;
function drift(strokes,from){
 let [x,y]=from;const pts=[[x,y]];let end='whirl';
 for(let i=0;i<430;i++){
  const [u,v]=wind(strokes,x,y);x+=u*6;y+=v*6;pts.push([x,y]);
  if(shelter(x,y)){end='home';break}
  if(y>446){end='wheat';break}
  if(x<14||y<8||x>992){end='out';break}
 }
 return {track:route(pts),end}
}
const said={
 wheat:'A crow sinks into the wheat. Look how the strokes lean down there.',
 out:'A crow is blown out of the picture. Which current takes it to the mill?',
 whirl:'A crow is still going round. Paint a way out in the direction it spins.'
};
const seeds=Array.from({length:58},(_,i)=>[30+(i*.618%1)*930,34+(i*.377%1)*372]);
const flight=study(paths=>{
 const {out:strokes,left}=gusts(paths),birds=lone.map(at=>drift(strokes,at));
 const home=birds.filter(b=>b.end==='home').length,lost=birds.find(b=>b.end!=='home');
 // Loose paint on the same wind, for the eye.
 const dashes=seeds.map(([x,y])=>{const p=[[x,y]];for(let i=0;i<20;i++){const [u,v]=wind(strokes,x,y);x+=u*8;y+=v*8;p.push([x,y])}return p});
 const state={birds,strokes,left,home,dashes};
 if(!lost)return {...state,kind:'ink'};
 const dry=left<14?'The brush is dry. Lift a stroke, and let his own strokes do more of the work.':'';
 return {...state,error:!strokes.length?how:dry||(home?home+' of 3 crows reach the mill. ':'')+said[lost.end]}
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

// The sky is laid in along the wind, so that reading the one is reading the other.
const field=painting((g,r,pick)=>{
 const sky=g.createLinearGradient(0,0,0,455);
 sky.addColorStop(0,'#3f7fb0');sky.addColorStop(.3,'#1d3f83');sky.addColorStop(.62,'#122456');sky.addColorStop(1,'#2a5d86');
 g.fillStyle=sky;g.fillRect(0,0,1000,600);
 const high=['#8fc9da','#cfe9e0','#6fb0d2','#f3e9b4','#4f95c4','#a9d8dd'],mid=['#0e1c4d','#16306e','#1f4488','#101a42','#27549a','#0a1438'],low=['#2f6f9a','#4689a8','#1f4f84','#67a5b3','#315f97','#173b72'];
 for(const pass of [0,1])for(let i=0;i<(pass?1150:1500);i++){
  const x=r()*1080-50,y=r()*462-18,[u,v]=flow(x,y),l=(pass?34:52)+r()*(pass?46:60);
  const band=y+22*(r()-.5),c=pick(band<160?high:band<300?mid:low);
  // Bent like the current it lies in.
  const [u2,v2]=flow(x+u*l*.5,y+v*l*.5),bend=(u*v2-v*u2)*l*.45;
  pull(g,x-u*l*.5,y-v*l*.5,u*l,v*l,(pass?5:11)+r()*(pass?8:12),c,-bend)
 }
 // The two clouds of the original, one on each side.
 for(const [cx,cy] of [[120,72],[885,92]])for(let i=0;i<150;i++){const a=tau*r(),d=62*Math.sqrt(r());pull(g,cx+d*1.5*cos(a),cy+d*.5*sin(a),28*cos(a+1.4)+20,13*sin(a+1.4),8+8*r(),pick(['#fff6d2','#e7efe0','#cfe3e6','#f6dfa0']),8)}
 const wheat=['#f1ae26','#f99e17','#f5d040','#cf7826','#f5c634','#d79219','#e9ca4c','#ffe879'],greens=['#2f5a34','#3f7a3c','#5d8a3a','#7f9a3a'],earth=['#713528','#b95222','#8f3f22','#d07927'];
 const crest=x=>432+10*sin(x/94)+8*sin(x/51+1);
 for(let x=-55;x<1040;x+=3){g.fillStyle='#b9781a';g.fillRect(x,crest(x),5,240)}
 // Three roads, as he painted them: two leave the picture, one just stops.
 const roads=[(t)=>[330-420*t,30+70*t],(t)=>[500+54*sin(t*2.6)*t,20+84*t],(t)=>[690+430*t,30+80*t]];
 for(let i=0;i<3300;i++){
  const x=r()*1100-50,t=r(),y=crest(x)+6+t*178,road=roads.find(f=>{const [m,w]=f(t);return abs(x-m)<w}),[m,w]=road?road(t):[0,0];
  if(road&&!(road===roads[1]&&t<.18)){pull(g,x,y,14+30*r(),9+22*r(),6+10*r(),pick(abs(x-m)>w*.72?greens:earth),6*r());continue}
  const lean=(16+22*r())*(x<500?-1:1)*(.3+r()),len=18+r()*40;
  pull(g,x,y+10,lean,-len,4+r()*10,pick(wheat),12*(r()-.5))
 }
 // The mill they are making for.
 g.fillStyle='#0c1434';g.beginPath();g.moveTo(950,428);g.lineTo(958,372);g.lineTo(978,372);g.lineTo(986,430);g.fill();
 for(let i=0;i<4;i++){const a=.5+i*PI/2;pull(g,968,372,38*cos(a),38*sin(a),5,'#0c1434')}
 glow(g,968,392,26,'#ffcf5a');
 // And the crows he had already let go.
 for(const [x,y,s] of [[470,404,.2],[512,416,.16],[558,402,.18],[820,408,.16],[95,402,.22],[140,414,.16]])crow(g,x,y,s,.1,.4*r())
});
const whirl=painting((g,r,pick)=>{
 for(let i=0;i<330;i++){
  const a=tau*r(),s=1-i/330,d=118*s+5,l=min(74,16+d*.62),ink=s>.62?pick(['#8fc9da','#f3c463','#4f95c4','#e99a34','#cfe9e0']):s>.3?pick(['#27549a','#e99a34','#16306e','#6fb0d2']):pick(['#0a1438','#101a42','#3a2560']);
  pull(g,150+d*cos(a),150+d*sin(a),-l*sin(a)-5*cos(a),l*cos(a)-5*sin(a),5+8*r(),ink,-l*.26)
 }
},300,300);
function draw(g,paths,night,frame){
 const live=frame&&!frame.reduced,time=live?frame.time:0,state=flight(paths),age=live&&state.kind&&frame.solved?frame.age:0;
 g.save();field(g);
 g.save();g.translate(...eye_);g.rotate(time*.9);g.globalAlpha=.94;g.translate(-150,-150);whirl(g);g.restore();
 glow(g,962,120,92,state.kind?'#fff6c2ee':'#fff0b0aa');
 if(live)state.dashes.forEach((p,i)=>{
  const u=(time*.42+i*.618)%1,k=min(p.length-4,Math.floor(u*(p.length-3))),[x,y]=p[k],[a,b]=p[k+3];
  g.globalAlpha=.75*sin(PI*u);pull(g,x,y,a-x,b-y,4.5,'#f4fbf3',0)
 });
 g.globalAlpha=1;
 const beat=i=>live?.45-.55*cos(10*time+i*1.62):0;
 // Those who are already on their way, circling until the others come.
 for(let i=0;i<4;i++){const a=time*.8+i*1.57,t=max(0,age-.5-i*.1);crow(g,952+26*cos(a)+t*150,118+13*sin(a)-t*88,.3+.05*(i%2),.1*cos(a),beat(i))}
 const since=live?frame.strokeAge??time:0;
 state.birds.forEach(({track,end},i)=>{
  if(!live){const [x,y]=frame&&paths.length?track.at(track.length):lone[i];crow(g,x,y-8,.8,-.08);return}
  const far=since*215,loop=track.length+230,d=end==='home'?min(track.length,far):far%loop,at=min(d,track.length),[x,y]=track.at(at),[u,v]=track.at(at-22);
  // A bird that is lost fades where it was lost, and is back where it began.
  const gone=end==='home'?0:sat((d-track.length)/110),back=end==='home'||far<loop?1:sat(d/90);
  const t=max(0,age-.35-i*.12),wait=end==='home'&&d>=track.length;
  g.globalAlpha=(1-gone)*back;glow(g,x+t*190,y-t*96,46,end==='home'?'#fff1a8cc':'#dff2f2aa');
  g.save();g.translate(x+t*190+(wait?8*sin(time*1.7+i):0),y-t*96+(wait?6*cos(time*1.3+i):0)-6);if(x<u-.5)g.scale(-1,1);crow(g,0,0,.8/(1+t*.3),max(-.5,min(.5,(y-v)*.03)),beat(i));g.restore();
  if(end==='wheat'&&gone>.1&&gone<1)for(let j=-3;j<=3;j++)pull(g,x+j*9,y+6,j*5,-22+abs(j)*3,4,'#ffd65a');
  g.globalAlpha=1
 });
 // What is left on the brush.
 if(frame){
  const k=state.left/load,w=150*k;pull(g,26,571,150,0,15,'#0a143099',3);
  if(w>6){pull(g,26,571,w,0,12,'#6bbdd8',3);pull(g,28,568,w*.9,0,4,'#d8f4f6',3)}
 }
 g.restore()
}
const leg=(a,c,b,n=18)=>Array.from({length:n+1},(_,i)=>{const t=i/n,h=1-t;return [(h*h*a[0]+2*h*t*c[0]+t*t*b[0])/1000,(h*h*a[1]+2*h*t*c[1]+t*t*b[1])/600,2]});
export const puzzle={
 place:'The wheat field',prompt:'Find the wind that goes to the mill',how,
 ok:'The flock has the wind',give:'set the crows free',ink:2,colors:[2],
 example:()=>[leg([262,262],[262,160],[312,92]),leg([322,372],[352,210],[408,92]),leg([596,172],[660,140],[736,84])],
 check(paths){const {kind,error,home}=flight(paths);return kind?{kind}:{error,partial:home>0}},draw
};
