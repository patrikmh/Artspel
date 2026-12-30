// The nine sheets that lie hidden in the memories, drawn with a reed pen the
// way he drew for Theo: lines for what stands, strokes for what grows, dots
// for what shimmers. 100 wide and 70 high, whatever they are shown on.
const {sin,cos,PI,hypot,abs,min,max,floor}=Math,TAU=2*PI;
const INK=['#2b2136','#3a2a30','#4a3527'];
function pen(g,W,H,seed){
  let s=seed*7919+13;const r=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296),k=W/100;
  g.lineCap='round';g.lineJoin='round';
  const at=(x,y)=>[x*W/100,y*H/70];
  // A reed holds little ink: every stroke swells, thins out and is dipped again.
  function line(points,w=.6,{loose=.35,tone}={}){
    const p=[];for(let i=1;i<points.length;i++){const [a,b]=points[i-1],[c,d]=points[i],n=max(2,floor(hypot(c-a,d-b)/3.2));for(let j=i>1?1:0;j<=n;j++)p.push([a+(c-a)*j/n+(j&&j<n?(r()-.5)*loose:0),b+(d-b)*j/n+(j&&j<n?(r()-.5)*loose:0)])}
    g.strokeStyle=tone||INK[floor(r()*3)];const dip=r();
    for(let i=1;i<p.length;i++){const u=i/p.length;g.globalAlpha=.78+.22*r();g.lineWidth=max(.5,k*w*(.62+.55*abs(sin(u*5+dip*6))+.25*r())*(1-.45*u*dip));g.beginPath();g.moveTo(...at(...p[i-1]));g.lineTo(...at(...p[i]));g.stroke()}
    g.globalAlpha=1;return api;
  }
  const curve=(x,y,rx,ry,a0,a1,w,o)=>line(Array.from({length:9},(_,i)=>{const a=a0+(a1-a0)*i/8;return [x+rx*cos(a),y+ry*sin(a)]}),w,{loose:.2,...o});
  const dash=(x,y,len,a,w=.55,o)=>line([[x-len/2*cos(a),y-len/2*sin(a)],[x+len/2*cos(a),y+len/2*sin(a)]],w,{loose:.12,...o});
  function hatch(x0,y0,x1,y1,a,step,len,w=.45,inside){for(let y=y0;y<y1;y+=step)for(let x=x0+r()*step;x<x1;x+=step*1.15){const X=x+(r()-.5)*step*.7,Y=y+(r()-.5)*step*.7;if(!inside||inside(X,Y))dash(X,Y,len*(.6+.7*r()),(typeof a==='function'?a(X,Y):a)+(r()-.5)*.25,w)}return api}
  function dots(x0,y0,x1,y1,n,w=.7,inside){for(let i=0;i<n;i++){const x=x0+(x1-x0)*r(),y=y0+(y1-y0)*r();if(!inside||inside(x,y))dash(x,y,.35,r()*3,w*(.6+.8*r()))}return api}
  // A star is a dot, a ring that is not quite closed, and what it throws off.
  function star(x,y,R){curve(x,y,R*.20,R*.20,0,TAU,.6);const n=floor(6+R*1.6),t=r();curve(x,y,R*.48,R*.48,t*6,t*6+5.2,.42);for(let i=0;i<n;i++){const a=(i+r()*.4)/n*TAU,q=R*(.88+.3*r());line([[x+cos(a)*R*.66,y+sin(a)*R*.66],[x+cos(a)*q,y+sin(a)*q]],.45,{loose:.1})}return api}
  const box=(x,y,w,h,q=.6)=>line([[x,y],[x+w,y+.3*(r()-.5)],[x+w,y+h],[x,y+h],[x,y]],q);
  // Somebody seen from far away: a coat, a head and the way they walk.
  function walker(x,y,h,lean=.1,load=0){line([[x-.10*h,y],[x-.02*h+lean*h*.4,y-.42*h]],.8).line([[x+.13*h,y],[x+lean*h*.4,y-.42*h]],.8);for(let i=-2;i<=2;i++)line([[x+i*.045*h+lean*h*.35,y-.36*h],[x+i*.035*h+lean*h,y-.80*h]],.95);curve(x+lean*h*1.15,y-.90*h,.075*h,.085*h,0,TAU,.8);curve(x+lean*h*1.12,y-.95*h,.10*h,.05*h,PI,TAU,.8);if(load)for(let i=0;i<4;i++)curve(x-.10*h+lean*h*.8,y-.70*h,(.06+.03*i)*h,(.05+.035*i)*h,1,5.6,.6);return api}
  const api={line,curve,dash,hatch,dots,star,box,walker,r};return api;
}
export const sheets={
 miners(p){
  // Out of the snow, one after the other, along the thorn hedge.
  p.line([[0,43],[22,41],[50,42],[78,39],[100,40]],.5);
  for(let x=1;x<100;x+=2.3)p.line([[x,45+2*sin(x*.2)],[x+1.2*(p.r()-.5),33+2.5*sin(x*.31)+3*p.r()]],.6).dash(x+.6,36+3*p.r(),3,-1+2*p.r(),.4).dash(x,40,2.6,.8*(p.r()-.5)-1.4,.35);
  p.box(63,17,15,15).line([[62,17],[70,11],[79,17]],.6).line([[82,32],[83,9]],.9).line([[84.6,32],[84.4,9]],.7).line([[83.5,8],[87,5],[92,6],[97,3]],.6).hatch(64,18,77,31,PI/2,2.6,2,.4);
  p.line([[8,32],[21,19],[31,32]],.5).hatch(10,21,30,32,.9,2.6,3,.35,(x,y)=>y>32-13*(1-abs(x-21)/12));
  [[10,60,17,1],[20,61.5,18,0],[31,60,17,1],[41,62.5,19,0],[52,61,18,1],[64,63,20,0],[77,61.5,19,1],[90,63.5,21,1]].forEach(([x,y,h,l])=>p.walker(x,y,h,.11,l));
  for(let i=0;i<16;i++)p.dash(4+i*6,65+2*sin(i),4,.03,.35);
 },
 eaters(p){
  // One lamp, five faces, and a dish that steams.
  p.hatch(0,0,100,46,(x,y)=>.6*sin(x*.05)+.8,3.1,4.4,.55,(x,y)=>hypot(x-50,(y-20)*1.15)>17&&!(x>6&&x<24&&y>8&&y<27));
  p.box(6,8,18,19).line([[15,8],[15,27]],.6).line([[6,17],[24,17]],.6);
  p.line([[50,0],[50,9]],.6).line([[43,14],[50,9],[57,14],[43,14]],.9).curve(50,17,2.4,3.2,0,TAU,.7);for(let i=0;i<13;i++){const a=.15+i/12*2.85;p.line([[50+7*cos(a),17+6*sin(a)],[50+14*cos(a),17+12*sin(a)]],.35)}
  const face=(x,y,f,cap)=>{p.curve(x,y,4.4,5.6,0,TAU,.8);for(let i=0;i<4;i++)p.curve(x,y-3.4,5.2-.3*i,3.4-.7*i,PI*1.03,TAU*.985,.7);if(cap)p.line([[x-5.2,y-2.6],[x-6.6,y+4]],.8).line([[x+5.2,y-2.6],[x+6.4,y+4]],.8);p.dash(x+f*1.2,y-.6,1.4,.1,.8).dash(x+f*3,y-.6,1,.1,.8).line([[x+f*2.4,y],[x+f*3.6,y+1.9],[x+f*2,y+2.3]],.55).dash(x+f*1.8,y+3.7,2.2,.1,.7);p.hatch(x-8.5,y+6,x+8.5,y+18,1.2+.3*f,2,3.4,.75)};
  face(20,31,1,0);face(36,29,1,1);face(50,33,-1,0);face(66,28,-1,1);face(82,32,-1,1);
  p.line([[10,51],[88,50],[96,69]],1).line([[10,51],[3,69]],1);p.curve(49,55,12,3.6,0,TAU,.8);for(let i=0;i<11;i++)p.curve(42+i*1.5,53.4+.9*sin(i*2),1.5,1.1,0,TAU,.55);for(const x of [43,49,55])p.line([[x,50],[x+1.4,46.5],[x-.4,43.5],[x+1.2,40.5]],.35);for(const x of [24,74])p.curve(x,58,3.6,1.6,0,TAU,.7).curve(x,57,3.2,1.3,0,PI,.5);p.hatch(12,60,90,69,.02,2.3,5,.4);
 },
 books(p){
  // A shelf is a landscape as well, if one has to dust it.
  for(const y of [21,42,62])p.line([[2,y],[98,y+.6]],1).line([[2,y+1.5],[98,y+2.1]],.6);
  for(const [y,h] of [[21,16],[42,17],[62,16]]){let x=4;while(x<95){const w=1.7+2.6*p.r(),t=h*(.68+.32*p.r()),tilt=p.r()<.12?2.4:0;if(p.r()<.07){x+=4;continue}p.line([[x+tilt,y-t],[x+w+tilt,y-t+.2],[x+w,y],[x,y],[x+tilt,y-t]],.55);if(p.r()<.55)p.dash(x+w/2+tilt*.6,y-t*.62,t*.36,PI/2,.45+.3*p.r());if(p.r()<.4)p.dash(x+w/2+tilt*.8,y-t*.86,w*.62,0,.5);if(p.r()<.3)p.hatch(x+.5,y-t+1,x+w-.4,y-.8,PI/2,1.3,2,.35);x+=w+.35}}
  p.line([[57,62],[67,54.5],[77,62]],1).line([[56,61],[67,52.6]],.6).line([[67,52.6],[78,61]],.6);for(let i=0;i<4;i++)p.line([[59+i*1.8,60.4-i*1.4],[64.6+i*.6,56.6-i*.6]],.3).line([[70-i*.5,56.4-i*.4],[75.5-i*1.7,60.4-i*1.3]],.3);
  p.hatch(0,64,100,70,.03,2,5,.45);
 },
 terrace(p){
  // The awning, the light under it, and the sky it cannot reach.
  p.line([[0,14],[47,29],[45,33],[0,24]],.9);for(let i=0;i<12;i++)p.line([[i*3.8,15.2+i*1.22],[i*3.7,24.4+i*.72]],.4);
  p.line([[0,3],[36,22]],.6).line([[39,31],[39,49]],.8).line([[24,29],[24,54]],.8).box(28,32,8,17).box(6,29,13,23);
  p.line([[62,49],[62,10],[74,6],[74,52]],.7).line([[74,14],[88,9],[88,55]],.6).line([[88,12],[100,8]],.6);for(const [x,y] of [[65,17],[70,16],[65,28],[70,27],[78,22],[83,21],[78,34],[83,33],[92,20],[92,34]])p.box(x,y,2.8,5,.5).hatch(x+.4,y+.5,x+2.6,y+4.7,PI/2,1,1.6,.5);
  p.hatch(63,11,100,50,PI/2,3.4,3,.3);
  for(const [x,y,R] of [[45,8,3.4],[54,17,3],[52,4,2.4],[60,6,2.6],[40,15,2.2],[80,3,2.4]])p.star(x,y,R);
  for(const [x,y,R] of [[12,56,5.4],[25,59,5.6],[36,54,3.8],[18,64,6],[42,58,3.4]]){p.curve(x,y,R,R*.34,0,TAU,.7).line([[x,y],[x,y+R*.85]],.6);p.line([[x+R*1.1,y-R*.5],[x+R*1.15,y+R*.7]],.6).line([[x+R*1.1,y+R*.15],[x+R*1.8,y+R*.2],[x+R*1.8,y+R*.8]],.5)}
  p.walker(56,51,11,.03).walker(50,49,8,.05).walker(67,55,12,-.04);
  for(let y=52;y<70;y+=2.1)for(let x=44+(y-52)*.2;x<100;x+=3.4+(y-52)*.12)p.curve(x+p.r(),y+p.r()*.5,1.1+(y-52)*.03,.6,PI,TAU,.4);
 },
 bedroom(p){
  // Everything in it is a pair, except the man.
  p.line([[16,46],[16,3],[84,3],[84,40]],.7).line([[16,46],[0,69]],.8).line([[84,40],[100,56]],.7).line([[16,46],[62,43]],.6);
  for(let i=0;i<9;i++)p.line([[18+i*5.4,45.7-i*.35],[4+i*11,70]],.35);for(let i=0;i<12;i++)p.dash(14+i*5.5,54+7*p.r(),4,.02,.3);
  p.box(38,8,17,23).line([[46.5,8],[46.5,31]],.7).line([[35,6],[35,32],[38,31]],.6).line([[58,6],[58,31],[55,31]],.6);for(const x of [40,42.4,49,52])p.line([[x,10],[x,29]],.3);
  p.line([[62,69],[62,38],[66,33],[72,33],[76,38],[76,46]],1).line([[62,45],[84,40]],.8).line([[62,60],[100,52]],1).line([[84,40],[100,47]],.8).curve(78,42,6,3,2.6,6.6,.7).curve(87,45,6,3,2.6,6.6,.7);p.hatch(65,49,100,61,-.2,2.8,5,.5).hatch(63,40,75,58,PI/2,2.4,4,.4);
  const chair=(x,y,k)=>p.line([[x,y],[x,y-15*k]],.8).line([[x+7*k,y-1],[x+7*k,y-16*k]],.8).line([[x,y-13*k],[x+7*k,y-14*k]],.6).line([[x,y-10*k],[x+7*k,y-11*k]],.6).line([[x,y-6*k],[x+7*k,y-7*k],[x+13*k,y-4*k],[x+5*k,y-3*k],[x,y-6*k]],.8).line([[x+5*k,y-3*k],[x+5*k,y+4*k]],.7).line([[x+13*k,y-4*k],[x+13*k,y+3*k]],.7);chair(24,62,1.15);chair(5,58,1);
  p.line([[17,36],[33,35],[35,41],[17,42],[17,36]],.8).line([[33,41],[33,49]],.7).line([[19,42],[19,51]],.7).curve(24,33,2.6,3,.2,6,.7).curve(29,34.6,3.4,1.2,0,TAU,.6);p.box(20,12,8,10).curve(24,17,2,2.8,0,TAU,.5);
  p.box(66,9,7,9).box(75,8,7,9).curve(69.5,13,1.7,2.3,0,TAU,.5).curve(78.5,12.2,1.7,2.3,0,TAU,.5).box(65,21,9,6,.45).box(76,20,7,6,.45);
 },
 house(p){
  // Two windows up, a green door down, and the railway behind.
  p.line([[0,52],[34,49],[70,49],[100,53]],.7);
  p.line([[34,49],[34,23],[45,15],[57,23],[57,49]],.9).line([[57,23],[72,24],[72,49]],.8).line([[33,23.4],[45,14.4],[58,23.4]],.6);p.line([[16,50],[16,27],[34,26]],.7).line([[72,28],[90,29],[90,51]],.7).line([[72,27],[80,22],[91,28]],.6).line([[14,27],[24,21],[34,25]],.6);
  for(const [x,y] of [[37.5,27],[49.5,27],[60,28],[66,28],[20,31],[27,31],[76,33],[83,33]]){p.box(x,y,3.6,6.4,.55).line([[x+1.8,y],[x+1.8,y+6.4]],.35);p.hatch(x-1.7,y+.3,x-.2,y+6.2,0,1.1,1.3,.5).hatch(x+3.9,y+.3,x+5.4,y+6.2,0,1.1,1.3,.5)}
  p.box(43.4,38,5,11,.8).hatch(43.8,38.5,48,48.6,PI/2,1.2,3,.5);p.line([[57,39],[73,40],[74,42.5],[57,42]],.7);for(let x=58;x<73;x+=1.8)p.line([[x,40],[x+.3,42.3]],.35);p.box(36.5,40,4,6,.5).box(60,43,9,6,.5);
  p.line([[0,38],[15,37]],.7).line([[0,41],[15,40.6]],.5);for(const x of [2,7,12])p.curve(x,46,2.1,4.4,PI,TAU,.6);p.line([[1,36],[10,35]],1.2).line([[8,34],[8,31]],.8).curve(6,28,3,2,1,6,.45).curve(1,25,4,2.4,.6,5.4,.4);
  p.line([[0,60],[38,55],[100,62]],.5);p.hatch(0,55,100,70,(x,y)=>.10*sin(x*.1),2.6,5,.4);p.line([[6,61],[20,58.6],[36,59],[34,62],[10,64],[6,61]],.6).hatch(8,59.6,34,63,.5,1.8,2.4,.45);p.walker(52,57,9,.05).walker(78,60,10,-.05).walker(83,60.6,9.4,-.02);
  p.hatch(0,0,100,17,(x,y)=>.25*sin(x*.08+y*.2),3.6,5,.38,(x,y)=>y<15-3*sin(x*.1)&&!(x>30&&x<60&&y>11));
 },
 rhone(p){
  // The Great Bear, and the gas lamps trying to answer.
  for(const [x,y] of [[24,20],[33,15],[42,16],[50,19],[53,26],[64,25],[62,17]])p.star(x,y,2.9);for(const [x,y] of [[10,8],[78,9],[90,18],[70,5],[15,27],[84,28]])p.star(x,y,1.6);
  p.hatch(0,0,100,33,(x,y)=>.12*sin(x*.07)+.04,3.3,4.6,.32);
  p.line([[0,36],[18,34.5],[40,35.5],[63,34],[100,37]],.8);for(let x=2;x<98;x+=3.4)p.line([[x,36],[x+.5,33.6-1.6*p.r()],[x+2.6,33.8-1.4*p.r()],[x+2.8,36]],.4);
  for(const x of [7,16,24,33,47,58,69,80,91]){p.curve(x,33.4,.9,.9,0,TAU,.9);for(let y=38;y<58-abs(x-45)*.10;y+=1.7)p.dash(x+.8*sin(y*1.7+x),y,3.4-(y-38)*.07,.02,.75)}
  p.hatch(0,38,100,58,.03,2.9,3.4,.3);p.line([[0,60],[30,57],[62,60],[100,65]],.7);p.hatch(0,60,100,70,(x,y)=>-.3+.2*sin(x*.2),2.5,3.6,.45);
  for(const [x,y] of [[30,59],[44,61]])p.line([[x-7,y-1.6],[x-5,y+.8],[x+5,y+.6],[x+8,y-2.2],[x-7,y-1.6]],.8).line([[x,y-1],[x+.5,y-9]],.6);
  p.walker(74,67,13,.05).walker(80,67.4,12.4,-.02);
 },
 cypress(p){
  // It is a flame that has decided to stay.
  const half=y=>y<4?0:min(12.5,(y-4)**.72*1.05)*(1-.35*max(0,(y-52)/18));
  for(let i=0;i<270;i++){const y=5+62*p.r(),b=half(y),x=39+b*(2*p.r()-1)*.96+1.6*sin(y*.16);const q=2+2.6*p.r(),s=x>39?1:-1;p.line([[x-s*.5,y+q],[x+s*(.7+p.r()),y+q*.35],[x+s*.2,y-q*.4],[x-s*.5,y-q]],.8+.4*p.r(),{loose:.2})}
  for(let i=0;i<90;i++){const y=26+40*p.r(),b=(y-24)*.17,x=58+b*(2*p.r()-1)+sin(y*.2);p.line([[x,y+3],[x+1.2,y+.6],[x,y-2.4]],.8,{loose:.2})}
  p.curve(83,13,5,5.4,-1.3,2.3,.9).curve(81,11.6,4.6,4.6,-1,2,.6);for(let q=8;q<19;q+=2.6)for(let a=0;a<TAU;a+=.62)p.curve(82,13,q,q*.93,a,a+.36,.4);
  for(let y=8;y<40;y+=4.2)for(let x=2;x<98;x+=8)if(abs(x-39)>half(y)+3&&hypot(x-82,y-13)>20)p.curve(x+2*p.r(),y,4,1.7,PI*(p.r()<.5?1:0)+.3,PI*(p.r()<.5?2:1)+.1,.4);
  p.line([[0,47],[12,43],[24,46]],.6).line([[66,45],[80,40],[100,44]],.6).hatch(0,46,26,52,.4,2.6,3,.4).hatch(68,44,100,51,-.4,2.6,3,.4);
  for(let i=0;i<190;i++){const x=100*p.r(),y=54+16*p.r();p.line([[x,y+3],[x+.5+sin(x*.3),y],[x+1.6+1.5*sin(x*.3),y-2.2]],.55,{loose:.15})}
 },
 blossom(p){
  // For somebody who was only a few weeks old.
  const limb=(pts,w)=>{p.line(pts,w).line(pts.map(([x,y])=>[x+.9,y+.9]),w*.55)};
  limb([[0,64],[16,52],[30,47],[46,36],[60,31],[78,18],[100,10]],1.7);limb([[30,47],[37,33],[36,20],[43,6]],1.2);limb([[46,36],[58,44],[72,46],[92,56]],1.2);limb([[60,31],[64,18],[72,6]],.9);limb([[16,52],[13,38],[4,26]],1);limb([[72,46],[80,37],[97,33]],.8);limb([[37,33],[25,26],[16,14]],.8);limb([[58,44],[55,56],[60,67]],.7);
  const flower=(x,y,R,a0)=>{for(let i=0;i<5;i++){const a=a0+i/5*TAU,cx=x+R*.62*cos(a),cy=y+R*.62*sin(a);p.curve(cx,cy,R*.52,R*.44,a-2.2,a+2.2,.5)}for(let i=0;i<5;i++)p.dash(x+R*.3*cos(a0+.6+i*1.25),y+R*.3*sin(a0+.6+i*1.25),R*.3,a0+.6+i*1.25,.5)};
  [[14,50,4.4],[24,45,3.8],[36,42,4.6],[45,34,4],[55,30,4.4],[67,24,4.6],[80,16,4.2],[91,10,3.6],[38,26,4],[41,11,4],[64,45,4.2],[78,48,3.8],[90,55,4.2],[69,10,3.8],[10,34,3.8],[5,24,3.2],[86,35,3.8],[22,21,3.6],[56,57,3.8],[17,12,3],[96,32,3],[51,40,3.2],[29,53,3.2]].forEach(([x,y,R],i)=>flower(x,y,R,i*1.3));
  for(let i=0;i<34;i++){const x=100*p.r(),y=70*p.r();p.curve(x,y,.9,1.2,0,TAU,.45)}
 }
};
// On cream paper, or straight onto whatever is already there.
export function sketchTo(canvas,id,{paper='#f4e8c8',frame=true}={}){
  const g=canvas.getContext('2d'),W=canvas.width,H=canvas.height;g.setTransform(1,0,0,1,0,0);
  if(paper){g.fillStyle=paper;g.fillRect(0,0,W,H);g.globalAlpha=.05;for(let i=0;i<W;i+=3){g.fillStyle=i%2?'#a07a3a':'#ffffff';g.fillRect(i,0,1,H)}g.globalAlpha=1}
  const m=frame?.05:0;g.save();g.translate(W*m,H*m);g.beginPath();g.rect(0,0,W*(1-2*m),H*(1-2*m));g.clip();sheets[id]?.(pen(g,W*(1-2*m),H*(1-2*m),id.length*31+id.charCodeAt(1)));g.restore();return canvas;
}
