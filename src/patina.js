// A detail of the painted cup. The seam is measured by arc length in the
// painting, so the repair stays registered with the porcelain during resize.
const {PI,sin,cos,min,max,hypot,floor}=Math;
const tau=PI*2,clamp=x=>max(0,min(1,x));
const fracture=[[82,-72],[60,-62],[51,-51],[58,-38],[21,-16],[11,-17],[-14,6],[5,30],[-5,35],[0,42],[-24,50],[-29,66],[-64,86],[-47,97],[-54,112],[-46,123],[-70,134]];
function sample(corners){
 const points=[corners[0]];
 for(let i=1;i<corners.length;i++){
   const [x,y]=corners[i-1],[u,v]=corners[i],n=Math.ceil(hypot(u-x,v-y)/4);
   for(let j=1;j<=n;j++)points.push([x+(u-x)*j/n,y+(v-y)*j/n])
 }
 return points
}
const seam=sample(fracture);
function studio(g){
 const stops=(grad,colors)=>{
   colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
   return grad
 };
 const linear=(a,b,c,d,...colors)=>stops(g.createLinearGradient(a,b,c,d),colors);
 const spot=(x,y,r,...colors)=>stops(g.createRadialGradient(x,y,0,x,y,r),colors);
 function ink(path,fill,edge,width=1){
   if(typeof path==='string')path=new Path2D(path);
   if(fill){g.fillStyle=fill;g.fill(path)}
   if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(path)}
 }
 function oval(x,y,w,h,fill,edge,width,tilt=0){
   const path=new Path2D();path.ellipse(x,y,w,h,tilt,0,tau);
   ink(path,fill,edge,width)
 }
 function glow(x,y,w,h,color,tilt=0){
   g.save();g.translate(x,y);g.rotate(tilt);g.scale(w,h);
   g.fillStyle=spot(0,0,1,color,color.slice(0,7)+'00');
   g.fillRect(-1,-1,2,2);g.restore()
 }
 return {linear,ink,oval,glow}
}

function paint(g,w,h){
 const {linear,ink,oval,glow}=studio(g);
 let seed=54733;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const sky=-95,navy='#072849';
 g.fillStyle=linear(0,-h,0,sky,'#09142b','#0e3548','#056d80','#9bc2b1','#ffd789');
 g.fillRect(-w,-h,2*w,h+sky+1);
 glow(-409,-121,490,140,'#ffecafaf');
 // The coast and the tea share a horizon. Only the reflection has a sun.
 for(let i=0;i<380;i++){
   const x=w*(2*r()-1),y=sky-110*r()**2;
   glow(x,y,3+r()*76,.4+r()*2,r()>.36?'#fff5cd23':'#1e2d4711')
 }
 g.fillStyle=linear(0,sky,0,27,'#fce5a4','#7bb0a0','#247379','#205468','#123241');
 g.fillRect(-w,sky,w*2,133);
 for(let i=0;i<1400;i++){
   const x=w*(r()*2-1),depth=r();
   g.fillStyle=(i%3?'#fff6b8':'#063142')+(depth>.67?'20':'45');
   g.fillRect(x,sky+depth**2*130,2+depth*r()*78,.24+r()*.9)
 }
 for(let side of [-1,1]){
   g.save();g.scale(side,1);g.translate(side<0?65:0,side<0?-5:0);
   const p=new Path2D('M310 -61Q347 -70 372 -81L388 -83 400 -101 431 -107 435 -114 447 -112 483 -150 503 -152 505 -160 535 -164 564 -156 584 -185 638 -203 696 -211 707 -240 752 -231 780 -218 802 -234 1110 -204 1299 -140 1300 -50Z');
   ink(p,linear(0,-184,0,-59,'#ac793b','#e3a44c','#af6234','#583436','#35404a'));
   g.clip(p);
   for(let i=0;i<400;i++){
     const x=310+r()*640,y=-225+r()*150,l=1+r()*13;
     g.beginPath();g.moveTo(x,y);g.lineTo(x-l*.9,y+l*.33);g.lineTo(x-l*2.7,y+l*4);g.lineTo(x+l*.23,y+l*.6);
     g.fillStyle=i%4?'#34203933':'#ffce7460';g.fill()
   }
   g.restore()
 }
 // A velvet shadow runs in the wrong direction to the knife.
 g.fillStyle=linear(0,0,0,h,'#ae6c32','#854525','#432527','#201b26','#0a111f');
 g.fillRect(-w,0,w*2,h+1);
 ink('M-1100 210L-214 0H1200L1100 400L-1100 237Z','#310f1a2c');
 for(let i=0;i<1100;i++){
   const x=w*(r()*2-1),y=h*r()**2;
   glow(x,y,r()*43,.4+r()*1.7,i%3?'#f7b75a1c':'#100f243c')
 }
 glow(-90,185,572,110,'#f2ac408e');
 ink('M-240 144L-133 121L1040 216L1114 403L31 289Z','#18131bf0');
 glow(0,233,452,80,'#00020cf9');
 glow(-28,247,385,38,'#00020df8');
 const metal=linear(-331,0,318,0,'#6f3618','#ffc648','#fff4b1','#9d531f','#ffc549','#ffe492','#794422','#321a1b','#a5793e','#66452d');
 const glaze=linear(-310,0,253,0,'#c29b64','#ffefbc','#fff5d5','#e7d4a9','#b8956a','#7f6a58','#484052','#2f3343','#614135');
 const cobalt=linear(-320,0,262,0,'#2d685c','#14619a','#123e64','#092c51','#06152a','#192036');
 // Saucer. A real hollow survives under the cup, edged in cobalt glaze.
 oval(-32,187,402,90,linear(0,178,0,277,'#353953','#141324','#382431','#6e5238'));
 oval(-34,177,408,91,linear(-370,118,200,246,'#ffffe2','#f9d993','#907d69','#686263','#cfa675','#44313b'),metal,5);
 oval(-34,177,397,87,null,cobalt,4);
 oval(-34,177,380,80,null,metal,2);
 oval(-34,174,303,61,linear(-297,129,160,184,'#571e1a','#955937','#e4bc6b','#422c30','#282032'),metal,2);
 oval(-34,176,276,51,linear(-176,90,148,195,'#584134','#ac6b45','#f4be69','#492c2a','#150f1a'));
 for(let i=0;i<84;i++){
   const a=tau*i/84,dx=358*cos(a),dy=74*sin(a);
   oval(-34+dx,177+dy,4.7,1.4,i%2?navy:'#fff1aa',null,0,Math.atan2(-74*cos(a),358*sin(a)))
 }
 glow(-29,182,214,44,'#170d13');
 oval(-34,183,140,26,'#1c111c');
 // A bone china handle with a raised gilt ridge.
 const handle='M194 -64C282 -113 352 -132 361 -66C368 -11 318 17 269 36Q194 62 134 76';
 for(const [a,b,c] of [[37,2,'#24151b'],[33,1,metal],[28,0,glaze],[15,-4,'#35294679'],[7,-9,'#ffda8663'],[1.7,-13,metal],[1,-10,'#fff2c987']]){
   g.save();g.translate(0,b);ink(handle,null,c,a);g.restore()
 }
 // Foot, belly and counter-light.
 ink('M-152 122Q-118 138 -166 168C-170 202 103 203 94 168Q52 146 83 124Z',glaze,metal,3);
 oval(-36,166,126,21,null,metal,4);
 oval(-36,161,120,21,null,cobalt,2);
 glow(-32,140,178,46,'#291825e9');
 const body=new Path2D('M-324 -146C-319 23 -217 106 -127 143Q-36 171 55 143C145 106 244 23 252 -146Z');
 ink(body,glaze,'#452420',1.8);
 g.save();g.clip(body);
 glow(-166,-41,181,216,'#fffddae0');
 glow(-274,-56,42,122,'#d0874149',-.54);
 glow(157,7,130,142,'#0b172a88');
 glow(238,-45,53,138,'#74aeac74',.37);
 glow(6,140,215,112,'#331a24d5');
 glow(-127,125,174,81,'#7f482b65');
 glow(-38,177,196,63,'#e68c4285');
 // Fine double banding and a hand-painted pattern of blue leaves.
 for(const [y,rx,ry,c,l] of [[-130,304,87,cobalt,5],[-129,304,93,metal,2],[-121,304,93,cobalt,1],[43,226,79,cobalt,3],[47,225,80,metal,2]]){
   const arc=new Path2D();arc.ellipse(-36,y,rx,ry,0,0,PI);
   ink(arc,null,c,l)
 }
 const vine='M-316 -40C-233 57 -150 -45 -103 32Q-75 87 -149 68C-191 42 -178 6 -133 23Q-105 36 -132 45Q-160 45 -146 31M266 -32C179 -49 214 27 120 33Q78 34 85 -1C94 -30 130 -15 124 6Q115 20 103 5M-212 104Q-161 81 -135 103M131 36Q87 76 147 91';
 ink(vine,null,cobalt,1.7);
 function leaf(x,y,angle,n){
   g.save();g.translate(x,y);g.rotate(angle);g.scale(n,n);
   ink('M0 0Q15 -15 38 -6Q24 6 0 0Z',cobalt);
   ink('M3 0L34 -5',null,'#f1deb177',.9);
   g.restore()
 }
 for(let j=0;j<15;j++){
   const a=j/14,x=-282+162*a,y=-9+23*sin(a*PI);
   leaf(x,y,(j%2?1.39:-1.6)+a,.51+.4*r());
   leaf(221-91*a,10+23*a,PI+(j%2?1.4:-1.29),.35+.32*r())
 }
 for(const [x,y,size] of [[-213,26,1],[-128,83,.52],[159,13,.85],[70,72,.72]]){
   for(let i=0;i<9;i++){
     const a=i/9*tau;
     oval(x+14*size*cos(a),y+14*size*sin(a),10*size,4*size,cobalt,null,1,a)
   }
   oval(x,y,5*size,5*size,metal)
 }
 glow(-237,-23,27,85,'#fff7ddcc',-.39);
 glow(-229,-16,7,54,'#ffffffdd',-.38);
 glow(-218,-17,2,37,'#ffffff9a',-.39);
 glow(206,-27,8,66,'#eed89251',.37);
 g.restore();
 oval(-36,-146,288,82,linear(0,-226,0,-76,'#170f18','#51303b','#5b392e','#ab8156','#e6b874'),metal,5);
 oval(-36,-146,281,78,null,'#fff5c36a',2);
 oval(-36,-146,270,71,null,'#321f25',4);
 // The entire seascape should fit inside the tea.
 const tea=new Path2D();tea.ellipse(-36,-132,267,65,0,0,tau);
 g.save();g.clip(tea);
 ink(tea,linear(0,-197,0,-67,'#101928','#115b72','#ffdc7f','#d4751f','#883110','#4f150b'));
 glow(-103,-151,108,58,'#ffbc42e6');
 oval(-103,-150,14,14,'#fff8cd');
 g.fillStyle=linear(0,-137,0,-66,'#722c0e','#d96513','#4c160c');
 g.fillRect(-322,-137,584,86);
 for(let i=0;i<320;i++){
   let x=-103+350*(r()-.5),y=-137+70*r();
   if(i%3===0)x=-103+56*(r()-.5);
   g.fillStyle=Math.abs(x+103)<20?'#ffed9fcd':i%3?'#ffb14d6e':'#ffdbc639';g.fillRect(x,y,r()*19,.3+r()*.71)
 }
 ink('M-306 -164Q-230 -147 -224 -158L-202 -141L-184 -143L-163 -134L-299 -129M-6 -133L25 -140L36 -152L44 -149L53 -153L61 -163L91 -157L118 -165L211 -169L256 -147V-128Z','#37212c');
 for(let i=0;i<120;i++){
   const a=r()*tau,q=1+r()*3;
   oval(-36+cos(a)*(263-r()*5),-132+sin(a)*(62-r()*4),q,.6*q,'#2e1110',i%3?'#ec9c40':'#fff4bf',.57)
 }
 g.restore();
 oval(-36,-132,267,65,null,'#39131475',1.4);
 oval(-36,-146,288,82,null,metal,5.1);
 oval(-36,-147,288,82,null,'#fff4be93',1.2);
 glow(-232,-86,43,3,'#ffffdfcd',.28);
 glow(127,-79,38,2,'#ffffdfaa',-.2);
 // A pool on the saucer waits for the breach to return its tea.
 oval(-110,213,94,12,'#71320d','#faaf58',.85,-.016);
 oval(-122,213,75,9,'#a04913');
 oval(-129,214,44,6,'#431615');
 oval(-154,217,27,1.6,'#ffbc5f');
 oval(-226,208,10,2.4,'#551e0f','#f4a44b',1.4);
 oval(-253,204,3,1,'#37170f','#ef9846',.4);
 // Ground pigments and barely visible linen under the glaze.
 for(let i=0;i<48000;i++){
   const x=w*(r()*2-1),y=h*(r()*2-1);
   g.fillStyle=i%3?'#1e152116':'#fff5ca19';
   g.fillRect(x,y,r()*2+.4,r()*1.7+.3)
 }
 for(let j=0;j<2;j++){
   const k=j?w:h;
   g.fillStyle='#ffecac0a';
   for(let i=-k;i<=k;i+=2.68)j?g.fillRect(i,-h,.5,2*h):g.fillRect(-w,i,2*w,.5)
 }
 g.fillStyle=linear(0,h*.53,0,h,'#03081500','#0a0c1a8a','#070c19ea');g.fillRect(-w,h*.53,2*w,h);
}

function knife(g,x,y,down,scale){
 const {linear,ink,oval}=studio(g);
 g.save();g.translate(x,y);g.scale(scale,scale);g.rotate(down?-.83:-.62);
 const blade='M0 0Q-7 1 -12 47L-13 62Q-12 69 0 81Q13 68 13 62L11 46Q7 0 0 0';
 g.save();g.translate(10,down?3:12);ink(blade,'#22142059');g.restore();
 ink('M0 64V85Q-1 88 8 94L15 100V118',null,'#523d2e',7);
 ink('M1 64V85Q0 88 9 94L16 100V118',null,'#ffd183',2);
 ink(blade,linear(-13,50,12,48,'#292e31','#a1b4b1','#fff9da','#959a96','#302632','#778885','#eee4bf'),'#2c2333',.9);
 ink('M0 1L0 76L-12 63Z','#fffbe348');
 ink('M-6 13L-3 6L0 1L0 15L-3 21L-5 17L-8 26Z','#d89621');
 ink('M14 109C-4 108 2 145 5 166Q15 261 26 166C28 142 30 110 16 109Z',
   linear(2,0,27,0,'#2b1516','#ad5532','#7c311d','#46191b','#140f1b'),'#1a1319');
 g.fillStyle=linear(5,0,25,0,'#492222','#f7a845','#ffffce','#f09d2d','#5f2d22');
 g.fillRect(6,106,18,18);oval(15,136,2,2,'#fcc15c');
 g.restore()
}

// Stroke only the sections that remain. Contact follows the swept edge,
// including the pixels between successive events on a low-frame-rate phone.
function score(g,removed,t,done,still){
 const {linear,ink,oval,glow}=studio(g);
 const dark='M'+fracture.join('L');
 g.lineCap='round';g.lineJoin='round';
 g.save();g.translate(0,1.8);
 ink(dark,null,'#ffeabd',4);g.restore();
 ink(dark,null,'#4e302a',6);
 ink(dark,null,'#160d1d',3);
 for(let i=0;i<seam.length;i++){
   const [x,y]=seam[i];
   if(removed[i]&&i%13===5){
     const u=i%2?1:-1;
     g.save();g.translate(x,y);g.scale(u,1);
     ink('M0 0L13 -1L19 4L42 2M19 4L20 9L34 16',null,'#2b1d1b',.85);
     g.restore()
   }
 }
 const gold=linear(30,-43,-46,107,'#ffb329','#e6780b','#fff5a8','#d47809','#ffe176','#b85008','#fff8b6','#ef9d15');
 let i=0;
 while(i<seam.length){
   if(removed[i]){i++;continue}
   const start=i++;
   while(i<seam.length&&!removed[i])i++;
   const p=seam.slice(start,i);
   if(p.length===1)p.push([p[0][0]+1,p[0][1]]);
   const line=new Path2D('M'+p.join('L'));
   ink(line,null,'#582115',14);
   ink(line,null,'#973f13',12);
   ink(line,null,gold,10);
   g.save();g.translate(-1.5,-2);
   ink(line,null,'#fffacdca',2);g.restore()
 }
 for(let j=0;j<seam.length;j++){
   if(removed[j])continue;
   const [x,y]=seam[j];
   oval(x+sin(j*3.4)*4,y+cos(j*5)*4,1.1+sin(j*.5),.9,j%2?'#a84416':'#fffad1',null,1,j);
   if(j%5===1)oval(x+sin(j)*9,y+cos(j)*10,.74,.98,'#ffc554')
 }
 if(!done){
   const first=seam.findIndex((_,j)=>!removed[j]);
   const j=still?first:(first+floor(t*19))%seam.length;
   glow(...seam[first],27,27,'#fff494b4');
   if(!removed[j]){
     const [x,y]=seam[j];
     glow(x,y,24,24,'#fff59fc0');
     glow(x,y,4,19,'#fffbe6ef');glow(x,y,21,3,'#fffbe6fa')
   }
 }
}
function returnTea(g,seconds,still){
 const {linear,ink,oval,glow}=studio(g),f=still?1:clamp(seconds*2.7),v=still?0:seconds;
 const stream='M-121 213C-121 186 -58 206 -70 134';
 g.save();g.beginPath();g.rect(-190,214-84*f,152,84*f);g.clip();
 ink(stream,null,'#3f1010',6);ink(stream,null,'#a43505',4);
 g.translate(-1,0);ink(stream,null,'#ffd072',1.22);g.restore();
 for(let j=0;j<4;j++){
   const u=(v*1.29+j*.25)%1;
   if(u>f)continue;
   const x=-121+51*u*u*(3-2*u)+36*u*u*(1-u),y=213-81*u+141*u*u-139*u**3;
   oval(x,y,2,4,linear(x-2,y,x+2,y,'#ffef9f','#ba4810','#612617'),null,1,1.21*sin(u*PI))
 }
 const j=(v*1.24)%1;
 oval(-121,213,4+36*j,.3+5*j,null,'#fff9a7a9',.64);
 glow(-70,134,18,14,'#ff942965');
 // Tea spreads against gravity, back up through the fissure.
 g.save();g.beginPath();g.rect(-96,137-222*clamp(still?1:seconds-.3),200,230);g.clip();
 ink('M'+fracture.join('L'),null,'#994216',2.4);g.restore()
}

export function makePatina({complete,leave,scrape}){
 const root=document.createElement('section');
 root.id='patina';root.hidden=true;
 root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
 root.setAttribute('aria-labelledby','knifeGoal');root.tabIndex=-1;
 root.innerHTML=`
 <canvas aria-hidden="true"></canvas>
 <canvas aria-label="A golden seam runs from the rim of the cup, slanting down to the left."></canvas>
 <header><div class="small">The palette knife</div><h2 id="knifeGoal">Scrape the gold away</h2></header>
 <footer><p role="status">Draw the knife along the golden seam.</p>
 <button class="assist" aria-label="Help me follow the crack"><span class="keys">Hold space for help</span><span class="touch">Hold here for help</span></button></footer>
 <button class="icon exit" aria-label="Put the palette knife away"><svg><use href="#i-close"/></svg></button>`;
 document.body.append(root);
 const [back,canvas]=root.querySelectorAll('canvas'),assist=root.querySelector('.assist');
 const exit=root.querySelector('.exit'),title=root.querySelector('h2'),status=root.querySelector('[role=status]');
 const g=canvas.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const removed=new Uint8Array(seam.length);
 let w,h,unit,count,flakes,cursor,drag,frame,last,clock,solved,held,nextChip,lastSound;
 function resize(){
   const width=innerWidth,height=innerHeight;
   const density=min(devicePixelRatio||1.0,2,Math.sqrt(2350000/(width*height)));
   unit=min(width/(width/height<.79?628:856),height/874);
   w=width/2/unit;h=height/2/unit;
   for(const c of [back,canvas]){
     c.width=Math.round(width*density);c.height=Math.round(height*density);
     const ctx=c.getContext('2d');
     ctx.setTransform(unit*density,0,0,unit*density,c.width/2,c.height/2)
   }
   paint(back.getContext('2d'),w,h);
   cursor=null;drag=null
 }
 function interrupt(){
   held=null;drag=null;cursor=null;
   assist.classList.remove('lead')
 }
 function chip(index){
   if(removed[index]||solved)return;
   count++;removed[index]=1;
   const [x,y]=seam[index];
   if(!still)for(let k=0;k<2;k++){
     flakes.push({x,y,vx:170*(Math.random()-.5),vy:-109*Math.random(),life:.35+Math.random()*.42})
   }
   if(clock-lastSound>.058){
     scrape(.45+.44*Math.random());lastSound=clock
   }
   if(count>=seam.length*.92){
     removed.fill(1);
     solved=clock||.001;interrupt();root.classList.add('done');
     title.textContent='The crack is back';
     status.textContent='The tea finds its way back to the cup.'
   }else if(count===Math.ceil(seam.length*.68))status.textContent='Follow the last of the glitter.'
 }
 function cut(a,b){
   const [x,y]=a,dx=b[0]-x,dy=b[1]-y,len=dx*dx+dy*dy;
   const radius=min(42,max(15,14/unit));
   for(let j=0;j<seam.length&&!solved;j++){
     const [u,v]=seam[j],t=len?clamp(((u-x)*dx+(v-y)*dy)/len):0;
     if(hypot(x+t*dx-u,y+t*dy-v)<radius)chip(j)
   }
 }
 function render(now){
   if(root.hidden)return;
   const dt=min(.075,max(0,(now-last)/1000));
   last=now;clock+=dt;
   if(held&&clock>=nextChip){
     const backwards=held==='ArrowUp'||held==='ArrowRight';
     const index=backwards?removed.lastIndexOf(0):removed.indexOf(0);
     if(index!==-1){
       cursor=seam[index];chip(index);
       if(held)nextChip+=.036
     }
   }
   if(solved&&clock-solved>1.92){close();complete();return}
   g.clearRect(-w-1,-h-1,2*w+2,2*h+2);
   score(g,removed,clock,solved,still);
   if(solved)returnTea(g,clock-solved,still);
   for(const p of flakes){
     p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*312;p.life-=dt;
     g.save();g.globalAlpha=clamp(p.life*4);
     g.translate(p.x,p.y);g.rotate(p.life*23);
     g.fillStyle=sin(p.life*40)>.1?'#fff0a3':'#d68418';g.fillRect(-2,-1,4,2);g.restore()
   }
   if(flakes.length)flakes=flakes.filter(p=>p.life>0);
   if(cursor&&!solved)knife(g,...cursor,drag!==null||held,min(1.37,max(.68,.96/unit)));
   frame=requestAnimationFrame(render)
 }
 const point=e=>[e.clientX/unit-w,e.clientY/unit-h];
 canvas.onpointerdown=e=>{
   if(solved||held||drag!==null||e.button!==0)return;
   canvas.setPointerCapture(e.pointerId);
   drag=e.pointerId;cursor=point(e);cut(cursor,cursor)
 };
 canvas.onpointermove=e=>{
   if(held||solved)return;
   const b=point(e);
   if(drag===e.pointerId)cut(cursor,b);
   else if(drag!==null||e.pointerType==='touch')return;
   cursor=b
 };
 canvas.onpointerleave=()=>{if(drag===null&&!held)cursor=null};
 canvas.onpointerup=e=>{
   if(drag!==e.pointerId)return;
   cut(cursor,point(e));drag=null;
   if(e.pointerType==='touch')cursor=null
 };
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(drag===e.pointerId)interrupt()};
 function start(key){
   if(solved||drag!==null||held)return;
   held=key;nextChip=clock+.19;
   assist.classList.add('lead')
 }
 assist.onpointerdown=e=>{
   if(e.button!==0||held)return;
   assist.setPointerCapture(e.pointerId);start('p'+e.pointerId)
 };
 assist.onpointercancel=assist.onpointerup=assist.onlostpointercapture=e=>{if(held==='p'+e.pointerId)interrupt()};
 // A synthetic click from switch access has no pointer or keydown.
 assist.onclick=e=>{if(!e.detail&&!solved)held==='access'?interrupt():start('access')};
 function key(e){
   if(e.altKey||e.ctrlKey||e.metaKey||!['Space','Enter','ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.code))return;
   if(e.target===exit&&['Enter','Space'].includes(e.code))return;
   e.stopPropagation();e.preventDefault();
   if(e.type==='keyup'){if(held===e.code)interrupt()}
   else if(!e.repeat)start(e.code)
 }
 function leaveCup(){
   if(root.hidden)return;
   const finished=!!solved;
   close();if(finished)complete();else leave()
 }
 exit.onclick=leaveCup;
 function open(){
   if(!root.hidden)return;
   root.hidden=false;root.classList.remove('done');root.focus({preventScroll:true});
   removed.fill(0);count=solved=clock=0;lastSound=-1;
   title.textContent='Scrape the gold away';status.textContent='Draw the knife along the golden seam.';
   flakes=[];interrupt();resize();
   window.addEventListener('keydown',key,true);window.addEventListener('keyup',key,true);
   window.addEventListener('blur',interrupt);window.addEventListener('resize',resize);
   last=performance.now();frame=requestAnimationFrame(render)
 }
 function close(){
   if(root.hidden)return;
   root.hidden=true;interrupt();window.cancelAnimationFrame(frame);
   window.removeEventListener('keydown',key,true);window.removeEventListener('keyup',key,true);
   window.removeEventListener('blur',interrupt);window.removeEventListener('resize',resize);
   back.width=canvas.width=1
 }
 return {open,close}
}
