import {sampler} from './pigment.js';
import {beds} from './giverny.js';
const {sin,cos,hypot,min,max,abs,PI}=Math,tau=2*PI;
const unit=x=>min(1,max(0,x)),ease=x=>x*x*(3-2*x);
const coral=['#9c3860','#bd395c','#e3455c','#ff7872','#ffbd97','#fff1d2'];
const bleu=['#413d90','#5558a9','#416dd0','#7eacff','#bde3ff','#fffff7'];
const creme=['#99729d','#bd8b9b','#eeb6a8','#ffd6bb','#fff2c8','#fffff5'];
const mauve=['#472d75','#70368c','#9a57c2','#d28adc','#ffbbdc','#fff1ce'];
const lilas=['#473580','#6540a0','#826ad1','#b9acff','#e4caff','#fff7cc'];
const vert=['#374675','#3e6074','#508678','#7ca04e','#b6c576','#f3e99b'];
const ambre=['#442443','#8a4533','#e78b2c','#ffd842','#ffef72','#fffbd3'];
const flowers=[coral,creme,bleu];
// Looking towards the house, the west bed is on the left. Keep the
// wings, droplets, reflected halves and full sun tied to those plants.
const sides=[beds.west,beds.east];
const pigment=sides.map(side=>side.ink==='korall'?0:2);

// An oblong loaded with paint, then pulled to a loose dry point.
function mark(g,x,y,dx,dy,w,c,bend=.05){
 const len=hypot(dx,dy)||1,a=dy*w/len,b=-dx*w/len;
 g.fillStyle=c;g.beginPath();g.moveTo(x,y);
 g.quadraticCurveTo(x-.39*a+.23*dx,y-.39*b+.23*dy,x-.87*a+.41*dx,y-.87*b+.41*dy);
 g.quadraticCurveTo(x+dy*bend+.76*dx-.74*a,y-dx*bend+.76*dy-.74*b,x+dx,y+dy);
 g.quadraticCurveTo(x+dy*bend+.37*dx+a,y-dx*bend+.37*dy+b,x,y);
 g.fill();
}
function speck(g,x,y,r,c){mark(g,x-r,y+.75*r,2*r,-1.5*r,1.56*r,c)}
function halo(g,x,y,r,c){
 const wash=g.createRadialGradient(x,y,0,x,y,r);
 wash.addColorStop(0,c);wash.addColorStop(.58,c+'74');wash.addColorStop(1,c+'00');
 g.fillStyle=wash;g.fillRect(x-r,y-r,2*r,2*r);
}
function rosette(g,pal,seed){
 const [r]=sampler(seed);
 // Build each petal from the outside in. White touches run along the rim.
 for(let ring=0;ring<4;ring++){
   const n=[12,10,7,5][ring],distance=1-.212*ring;
   for(let i=0;i<n;i++){
     const a=(i+r(-.08,.08))*tau/n+1.66*ring,d=r(.83,1.04)*distance;
     const far=sin(a)<0, light=far?1:0;
     g.save();g.rotate(a);g.scale(d,d);
     const width=ring<2?.37:.48;
     mark(g,.22,-.23,.6,.35,width*1.41,pal[0],.4);
     for(let j=0;j<20;j++){
       const z=r(-1,1),y=width*z,lip=.94-.16*z*z;
       const start=r(.05,.4),len=lip-start+r(-.04,.04);
       mark(g,start,y*.48,len,y*.53,r(.08,.2),pal[1+light+(j%2)],r(-.31,-.02));
       mark(g,lip*.6,y*.73,len*.45,.18*y-.04,r(.073,.123),pal[2+light+(j%2)],-.17);
     }
     mark(g,.8,-width*.88,.04,width*1.91,.083,pal[3+light],.33);
     for(let j=0;j<13;j++){
       const x=r(.71,.875),y=r(-width*.73,width*.76);
       mark(g,x,y,.095+r(-.022,.114),.09*y-.09,r(.012,.036),pal[3+j%3]);
     }
     g.restore();
   }
 }
 for(let j=0;j<85;j++){
   const d=r(0,.176),a=j*2.35;
   speck(g,d*cos(a),d*sin(a),r(.013,.05),ambre[j%6]);
 }
}
function leaf(g,x,y,angle,d,r){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(d,d);
 mark(g,0,0,1,-.14,.47,vert[0]);
 for(let j=0;j<13;j++){
   const z=j/13,depth=r(.22,.37)*sin(z*PI);
   for(let s of [-1,1]){
     const v=-.08*sin(z*1.9);
     mark(g,z*.68,v,.31,depth*s,r(.058,.17),vert[s===-1?j%3+2:j%3],.09*s);
   }
 }
 mark(g,.02,0,.89,-.11,.037,vert[4]);
 g.restore();
}
function twig(g,id){
 const [r]=sampler(93+id),s=id===0?-1:1;
 // The middle rose hangs from the arch, the others lean over the beds.
 const at=t=>id===1?[.38*sin(4*t),-t*1.98]:
   [s*(2.18*t+.22*sin(t*5)),5.4*t];
 let old=at(0);
 for(let j=1;j<=25;j++){
    const [x,y]=at(j/25),dx=x-old[0],dy=y-old[1];
    mark(g,old[0]-dx*.31,old[1]-dy*.31,dx*1.6,dy*1.6,.096,vert[0]);
    mark(g,old[0]+.015,old[1],dx,dy,.059,vert[j%3+1]);
    if(j%2&&j<23&&(id!==1||j%4===1))leaf(g,x,y,(j%4<2?0:PI)+r(-1,1),r(.42,.93),r);
    old=[x,y];
 }
}
function bud(g,id){
 const p=flowers[id],[r]=sampler(81+id);
 g.save();g.rotate(id===0?.37:id===2?-.31:.08);
 for(let i=0;i<38;i++){
    const a=r(-1,1),x=.37*a;
    mark(g,.42*x,.41,x,-.92+.19*a*a,r(.11,.2),p[i%4],-.34*a);
 }
 for(let i=0;i<26;i++){
   const a=r(-1,1),x=.37*a;
   mark(g,x,-.14+r(-.18,.08),.035,-.49+.18*a*a,.08,p[2+i%4],-.22*a);
 }
 for(let i=0;i<26;i++){
    const side=i%2?-1:1;
    mark(g,r(-.14,.14),.54,r(.36,.79)*side,r(-.68,-.46),r(.045,.15),vert[i%5],.41*side);
 }
 g.restore();
}
function wing(g,p){
 const [r]=sampler(915);
 for(let i=0;i<2;i++){
   for(let j=0;j<70;j++){
     const t=j/70,angle=i?-.99+t*1.23:.155+t*1.19;
     const d=(i?1.12:.72)*(.65+.4*sin(PI*t)+.18*t+r(-.03,.03));
     const x=d*cos(angle),y=d*sin(angle);
     mark(g,0,0,x,y,.15,ambre[j%2]);
   }
   for(let j=0;j<68;j++){
     const t=j/68,angle=i?-.99+t*1.23:.155+t*1.19;
     const d=(i?1.12:.72)*(.65+.4*sin(PI*t)+.18*t+r(-.06,.02));
     const x=d*cos(angle),y=d*sin(angle);
     mark(g,0,0,.865*x,.865*y,.115,p[2+j%3]);
     if(j%9===1)mark(g,0,0,.82*x,.82*y,.033,p[1]);
     if(j%5===1)speck(g,x*.916,y*.91,.051,ambre[j%2?5:3]);
   }
 }
}
// Dry edges catch flecks of neighbouring paint. Restrict the work to the
// stamps, leaving the full-resolution study behind the player untouched.
function bristles(g,n){
 const frame=g.getImageData(0,0,n,n),d=frame?.data;
 if(!d)return;
 const from=d.slice(),[r]=sampler(212);
 for(let y=5;y<n-5;y++){
   let x0=0,shift=0,lip=0;
   for(let x=5;x<n-5;x++){
     const k=4*(y*n+x);
     if(!from[k+3])continue;
     if(x>=x0){
       shift=4*(n*Math.round(r(-3,3))+Math.round(r(-4,4)));
       x0=x+r(2,7);lip=r(-16,18);
     }
     const v=k+shift,dx=from[v+3] ? .39 : 0,ink=lip+r(-9,9);
     for(let q=0;q<3;q++)d[k+q]=from[k+q]+(from[v+q]-from[k+q])*dx+ink;
     d[k+3]=.92*(.63*from[k+3]+.37*from[v+3]);
   }
 }
 g.putImageData(frame,0,0);
}
let cached;
function makeMarks(){
 if(cached)return cached;
 // Cache the individual stamps, not a screen-sized composition. The brush
 // ridges survive rotation and drag on phone and pen displays.
 function stamp(draw,d=1.38,density=92){
   if(typeof document==='undefined')return draw;
   const c=document.createElement('canvas'),radius=Math.ceil(d*density);
   c.width=c.height=2*radius;
   const g=c.getContext('2d');g.translate(radius,radius);g.scale(density,density);draw(g);
   if(g.getImageData)bristles(g,c.width);
   return g=>g.drawImage(c,-d,-d,2*d,2*d);
 }
 const marks={
   buds:flowers.map((p,i)=>stamp(g=>bud(g,i))),
   stems:flowers.map((p,i)=>stamp(g=>twig(g,i),5.68,42)),
   lens:stamp(lens,1.12,126),leaf:stamp(leafBlade,1.08,169),
   roses:[coral,creme,bleu,mauve,lilas].map((p,i)=>stamp(g=>rosette(g,p,201+45*i))),
   wings:[coral,ambre,bleu].map(p=>stamp(g=>wing(g,p)))
 };
 if(typeof document!=='undefined')cached=marks;
 return marks;
}

function butterfly(g,marks,x,y,size,t,tilt,reduced){
 g.save();g.translate(x,y);g.scale(size,size);
 g.rotate(.25*sin(t*2)+tilt);
 halo(g,0,0,1.55,'#fff688');
 const spread=reduced?.83:.44+.5*abs(cos(t*9.5));
 for(let side of [-1,1]){
   g.save();g.scale(spread*side,1);
   marks.wings[1](g);
   g.scale(.86,.86);marks.wings[pigment[side<0?0:1]](g);
   g.restore();
   mark(g,0,-.16,.19*side,-.41,.03,vert[0],.21*side);
   speck(g,side*.19,-.57,.039,ambre[5]);
 }
 mark(g,0,-.32,.02,.94,.13,vert[0]);mark(g,0,-.29,.02,.54,.037,ambre[4]);
 g.restore();
}

function leafBlade(g){
 const [r]=sampler(413);
 leaf(g,0,0,0,1,r);
 for(let i=0;i<78;i++){
   const x=r(.08,.9),s=i%2?1:-1,z=sin(PI*x),k=r(0,.177)*z;
   mark(g,x,-.11*x+s*k,.126*z,.065*z*s,r(.009,.027),vert[(s<0?2:1)+i%3]);
 }
 for(let i=0;i<7;i++){
   const x=.06+i*.098;
   mark(g,x,-.112*x,.203,-.19*sin(PI*x),.009,vert[4],.17);
 }
 mark(g,.01,.002,.96,-.113,.016,vert[5],.019);
}

// The garden in the drop is upside down. Single loaded strokes suggest
// the house, the trellis and their reflection in the lower meniscus.
function lens(g){
 const [r]=sampler(491);
 g.save();g.beginPath();g.arc(0,0,1,0,tau);g.clip();
 const water=g.createRadialGradient(.26,.64,.04,0,0,1.02);
 for(const [t,c] of [[0,'#ffffcd'],[.27,'#c7f7ff'],[.56,'#86cce3'],
   [.77,'#4368a6'],[.87,'#374f87'],[.93,'#625f93'],[1,'#b3fbf9']])water.addColorStop(t,c);
 g.fillStyle=water;g.fillRect(-1,-1,2,2);
 for(let j=0;j<390;j++){
   const x=r(-.86,.86),y=r(-.86,.9);
   if(x*x+y*y>.8)continue;
   const house=abs(x)<.54&&y<.045&&y>-.28;
   const lawn=y<.075, p=house?coral:lawn?vert:bleu;
   mark(g,x,y,r(.03,.18),r(-.08,.06),r(.013,.08),p[lawn?j%5:3+j%3]);
 }
 for(let i=0;i<6;i++)mark(g,-.42+i*.165,-.195,.017,.19,.076,vert[1]);
 for(let j=0;j<144;j++){
   const a=j*.0219,d=r(.47,.65);
   mark(g,d*cos(a),d*sin(a)-.04,r(-.06,.04),r(-.025,.11),.079,(j%4?vert:coral)[1+j%5]);
 }
 for(let i=0;i<118;i++){
   const a=r(-.26,2.1),d=r(.79,.98);
   mark(g,d*cos(a),d*sin(a),-.17*sin(a),.16*cos(a),r(.008,.045),bleu[3+i%3]);
 }
 g.restore();
}
const sign=i=>i===0?-1:1;
const palette=i=>flowers[pigment[i]];
const wrap=a=>Math.atan2(sin(a),cos(a));

function dew(g,stamps,i,t,drop,focused,hour){
 const s=sign(i),pal=palette(i);
 const a=PI/4+drop.angle,dx=s*cos(a),dy=sin(a);
 g.save();
 halo(g,0,.19,1.38,vert[0]);
 if(focused)halo(g,0,0,1.48,'#ffe996');
 g.save();
 g.globalAlpha=.96;
 g.rotate(.12*dx+.018*sin(t*1.5));
 stamps.lens(g);g.restore();
 // The same mottled lens takes on a different sky at each hour.
 g.save();g.beginPath();g.arc(0,0,.98,0,tau);g.clip();
 g.globalAlpha=.42;
 halo(g,[.72,0,0,-.72][hour],.64,1.13,['#ffd899','#9ce5ff','#fffac2','#ffa369'][hour]);
 g.globalAlpha=drop.painted?.32:.12;
 halo(g,-.34*dx,-.34*dy,.94,pal[3]);
 g.restore();
 // Keep the player's stroke, including all its bends. A new stroke
 // stirs the old one into the water and takes over the focus.
 g.save();g.beginPath();g.arc(0,0,.99,0,tau);g.clip();
 for(let j=0;j<drop.path.length;j++){
   const [x,y]=drop.path[j],[px,py]=drop.path[j-1]??[0,0];
   g.globalAlpha=.45+.55*j/drop.path.length;
   mark(g,px,py,x-px,y-py,.205,pal[1]);
   mark(g,px,py-.025,x-px,y-py,.149,pal[3]);
   speck(g,x,y,.095,pal[2]);speck(g,x-.024,y-.045,.044,pal[4]);
 }
 g.restore();
 g.save();g.globalAlpha=drop.painted?.94:.66;
 halo(g,dx*.58,dy*.58,.56,pal[2]);
 for(let j=0;j<34;j++){
   const r=.161*sin(j*3.69+t*.69),u=.018*j;
   mark(g,dx*u-dy*r,dy*u+dx*r,dx*.36,dy*.36,.051,pal[1+j%4],.15*sin(j));
 }
 g.restore();
 const x=.72*dx,y=.72*dy;
 speck(g,x,y,.171,pal[1]);speck(g,x,y-.02,.13,pal[3]);speck(g,x-.033,y-.063,.062,pal[5]);
 mark(g,-.81,-.29,.49,-.48,.126,'#dbffff',.34);
 mark(g,-.76,-.38,.29,-.29,.092,'#fffffc',.17);
 speck(g,-.53,-.57,.087,'#fffff8');speck(g,-.33,-.74,.049,'#fff6b8');
 mark(g,.66,.55,-.58,.32,.067,'#ffffed',.29);
 for(let j=0;j<(focused?29:9);j++){
   const a=1.86*j+t*.27,d=1.012+.053*cos(j*1.6+t);
   speck(g,d*cos(a),d*sin(a),.029+.015*sin(j+t*2.7),pal[4+j%2]);
 }
 g.restore();
}

function ray(g,i,beam,t,r){
 const p=palette(i),d=beam.length;
 g.save();g.rotate(beam.angle);
 g.globalAlpha=beam.strength;
 mark(g,0,0,d,0,.43*r,p[3]+'68',.005);
 for(let j=0;j<29;j++){
   const x=.83*j/28,y=sin(j*3.12+j*j)*r*.138;
   mark(g,d*x,y,d*(.16+.13*cos(j*2.77)),r*.043*sin(j+t*2)-.58*y,r*(.044+.022*sin(j)),p[2+j%4],.046*sin(j));
 }
 for(let j=0;j<52;j++){
   const f=j/52,a=t*2.43+f*10,y=(sin(a)+.85*cos(j*8.717))*r*.063;
   mark(g,d*f,y,d*(.053-.03*f),.052*r*cos(j*3+t),r*(.036+.013*cos(a)),p[3+j%3],.179*sin(j*1.75));
 }
 for(let j=0;j<38;j++){
   const x=((j*.31+t*.294)%1),y=sin(j*7.41+t*1.53)*r*.249;
   speck(g,d*x,y,r*(.024+.035*x),p[3+j%3]);
 }
 halo(g,d,0,r*.43,p[4]);speck(g,d,0,.092*r,p[5]);
 g.restore();
}

function rose(g,stamps,t,lit,warmth,coralFirst){
 g.save();g.rotate(.038*sin(t));
 stamps.stems[1](g);
 const open=.69+.19*(lit[0]+lit[1])+.28*warmth;
 halo(g,0,0,1.59*open,'#fff5b4');
 g.scale(open,.949*open);stamps.roses[1](g);
 for(let i=0;i<2;i++)if(lit[i]>.01){
   // Irregular edges let the two colours bleed into one another.
   g.save();g.beginPath();const edge=sign(i)*1.32;
   g.moveTo(edge,-1.32);
   for(let j=0;j<=32;j++){
     const v=j/16-1;
     g.lineTo(.1*sin(v*6)+.06*cos(v*22)+.04*sin(v*97)-edge*.02,v*1.32);
   }
   g.lineTo(edge,1.32);g.closePath();g.clip();g.globalAlpha=lit[i];
   stamps.roses[pigment[i]](g);g.restore();
 }
 if(warmth>0){
   g.save();g.scale(warmth,warmth);
   stamps.roses[coralFirst?3:4](g);g.restore();
 }
 g.restore();
}

// Each wing has already collected its pigment in the garden. The last
// loaded bristle in each drop steers the light, not the length of the
// stroke. The focal plane is expressed relative to the flower so that a
// phone rotation can't lose a carefully aligned beam.
export function roseJeu(ctx){
 const stamps=makeMarks();
 let drops,drag,selected,done,arrival,x,y;
 function layout(){
   const {w,h}=ctx;
   const r=min(.161*w,.115*h),spread=min(.264*w,.44*h);
   return {r,spread,top:h*.326,bottom:h*.617,mid:w/2};
 }
 function reset(){
   drops=[-.63,.84].map(angle=>({angle,path:[],painted:false,lit:0}));
   drag=null;selected=-1;done=false;arrival=0;x=ctx.w*.5;y=ctx.h*.613;
   if(ctx.draft)delete ctx.draft.drops;
 }
 function optics(i){
   const {r,spread,bottom,top}=layout(),d=hypot(spread,bottom-top);
   const full=ctx.light===2||ctx.light===sides[i].hour;
   const shift=full?0:ctx.light===1?.37:(i===0?-.29:.29);
   const a=drops[i].angle;
   const offset=wrap(a-.085*sin(2*a)+shift);
   // Settle the beam near the centre with a generous touch tolerance.
   const hit=full&&drops[i].painted&&abs(offset)<.224;
   const angle=Math.atan2(top-bottom,-sign(i)*spread)+sign(i)*(hit?0:offset);
   // Shorten the glancing beams near the edge of a narrow screen.
   const distant=ctx.light===1?.56:.71;
   const dx=cos(angle),dy=sin(angle),x=ctx.w*.5+spread*sign(i);
   const edge=min((dx<0?x:ctx.w-x)/abs(dx),(dy<0?bottom:ctx.h-bottom)/abs(dy))-.22*r;
   return {hit,angle,length:hit?d:min(edge,full?d+r*.22:d*distant),
     strength:full?(drops[i].painted?1:.81):.55};
 }
 function preserve(){
   if(ctx.draft)ctx.draft.drops=drops.map(({angle,painted,path})=>({
     angle,painted,path:path.map(p=>p.map(v=>Math.round(v*1000)/1000))
   }));
 }
 function commit(){
   if(done||drag)return;
   if(optics(0).hit&&optics(1).hit){
     done=true;arrival=ctx.t;
     ctx.finish({flower:'violett',first:ctx.pollen[0]});
   }
 }
 function hint(level=1){
   if(level===1)return 'In the dew the garden is upside down. How does the light fall?';
   if(level===2)return 'Paint in the dew. When the sun is high both rays reach the rose.';
   if(selected>=0&&drops[selected].keys)return 'In midday light: pick a drop with ← →, turn the ray with ↑ ↓.';
   return 'Midday light: drag from inside the drops. Left ↙, right ↘.';
 }
 function down(px,py){
   if(done||drag)return;
   drag={i:-1,px,py};
   move(px,py);
 }
 function move(px,py){
   if(!drag)return;
   const {r,bottom,mid,spread}=layout();
   drag.px=px;drag.py=py;
   // A gesture can start directly in the dew or carry the butterfly
   // over from the path. Stay with the first drop until release.
   if(drag.i<0){
     const n=px<mid?0:1;
     const nearWing=hypot(px-x,py-y)<.75*r;
     if(hypot(px-mid-spread*sign(n),py-bottom)>r*(nearWing?1.02:1.26))return;
     selected=n;
     drag.i=n;drag.prior=drops[n];
     drops[n]={...drops[n],keys:false,path:[]};
   }
   const {i}=drag,drop=drops[i];
   const dx=(px-mid-spread*sign(i))/r,dy=(py-bottom)/r,l=hypot(dx,dy);
   const point=[dx/max(1,l/.87),dy/max(1,l/.87)],last=drop.path[drop.path.length-1];
   if(last&&hypot(point[0]-last[0],point[1]-last[1])<.026)return;
   if(drop.path.length>=112)drop.path.shift();
   drop.path.push(point);
   if(l<.13)return;
   // The image and beam invert together. Let the player sweep beyond
   // the rim on a narrow phone, keeping just the paint in the drop.
   const a=Math.atan2(dy,dx*sign(i))-PI/4;
   drop.angle=wrap(a);drag.changed=true;
   drop.painted=true;
   ctx.brush?.(i);
 }
 function up(px,py){
   if(!drag)return;
   move(px,py);
   if(!drag.changed)return cancel();
   const {i}=drag;drag=null;
   ctx.tone(optics(i).hit?7:2+i);
   preserve();commit();
 }
 function cancel(){if(drag&&drag.i>=0)drops[drag.i]=drag.prior;drag=null}
 function key(code){
   if(done)return;
   const dir={ArrowUp:1,ArrowDown:-1,KeyW:1,KeyS:-1,Space:1,Enter:1}[code];
   if(!dir&&!['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(code))return;
   cancel();
   if(code==='ArrowLeft'||code==='KeyA')selected=0;
   else if(code==='ArrowRight'||code==='KeyD')selected=1;
   else if(selected<0)selected=0;
   const drop=drops[selected];
   drop.keys=true;
   if(!dir)return;
   drop.angle=wrap(drop.angle+dir*.21);
   const a=drop.angle+PI/4;
   drop.painted=true;
   drop.path=[[0,0],[.75*sign(selected)*cos(a),.75*sin(a)]];
   ctx.tone(optics(selected).hit?7:2+selected);
   preserve();commit();
 }
 function draw(){
   const {g,t,dt,reduced}=ctx;
   commit();
   const {r,mid,top,bottom,spread}=layout(),phase=reduced?0:t;
   const warmth=done?(reduced?1:ease(unit((t-arrival)*1.48))):0;
   g.save();
   for(let i=0;i<2;i++){
     const sx=mid+sign(i)*spread,beam=optics(i),drop=drops[i];
     drop.lit+=(+beam.hit-drop.lit)*(reduced?1:1-Math.exp(-dt*9));
     g.save();g.translate(sx,bottom);
     if(warmth<1){
       beam.strength*=1-warmth;
       ray(g,i,beam,phase,r);
     }
     g.scale(r,r);
     // A leaf and unopened bud cup each drop.
     g.save();g.translate(.24*sign(i),.87);stamps.stems[2*i](g);
     g.scale(-sign(i),1);
     g.save();g.translate(-.58,.17);g.rotate(-.15);g.scale(2.14,1.83);stamps.leaf(g);g.restore();
     g.save();g.translate(.16,.21);g.rotate(-2.87);g.scale(1.51,1.34);stamps.leaf(g);g.restore();
     g.translate(-.88,-.24);g.rotate(-.59);g.scale(.79,.79);stamps.buds[pigment[i]](g);g.restore();
     dew(g,stamps,i,phase,drop,!done&&selected===i,ctx.light);
     g.restore();
   }
   g.save();g.translate(mid,top);g.scale(r,r);
   rose(g,stamps,phase,drops.map(d=>d.lit),warmth,ctx.pollen[0]==='korall');
   g.restore();
   if(done&&!reduced&&t-arrival<1.53){
     // The first petal to catch the light starts a shower over the path.
     const life=unit((t-arrival)/1.52);
     g.save();g.globalAlpha=sin(life*PI);
     for(let j=0;j<57;j++){
       const q=j*2.39,a=life*(.65+.35*sin(q*3.4)),p=flowers[j%2?0:2];
       const u=mid+r*(1.6+5.4*a)*cos(q+.88*a),v=top+r*((.9+a)*sin(q)+a*a*5.2);
       const length=r*(.18+.09*cos(j*2.7));
       const dx=length*cos(q+6.9*a),dy=length*sin(q+6.9*a);
       mark(g,u,v,dx,dy,length*.47,p[2+j%4],.25);
       mark(g,u,v,dx*.85,dy*.85,length*.11,p[4+j%2],.44);
     }
     g.restore();
   }
   let tx=mid,ty=bottom;
   if(done){tx-=r*1.52;ty=top+.95*r}
   else if(drag){tx=drag.px;ty=drag.py-r*.48}
   else if(selected>=0){tx+=sign(selected)*(spread-r*1.72);ty+=r*.34}
   if(!drag&&!reduced){tx+=r*.12*sin(phase*1.5);ty+=r*.16*sin(phase*3.1)}
   const u=reduced?1:1-Math.exp(-dt*(drag?28:8));
   const vx=(tx-x)*u,vy=(ty-y)*u;
   if(!reduced&&hypot(vx,vy)>r*.049){
     const pal=palette(selected===0?0:1);
     for(let j=0;j<26;j++){
       const f=j/26,roll=sin(j*3.3+phase);
       mark(g,x+vx*f+roll*r*.14,y+vy*f+r*cos(j*2.7)*.13,vx*.069,vy*.069,r*.046,pal[3+j%3]);
     }
   }
   x+=vx;y+=vy;
   butterfly(g,stamps,x,y,(drag?.44:.64)*r,phase,min(.36,max(-.36,(tx-x)/r)),reduced);
   g.restore();
 }
 const saved=ctx.draft?.drops;
 reset();
 if(Array.isArray(saved)&&saved.length===2&&saved.every(d=>Number.isFinite(d?.angle))){
   drops=saved.map(d=>({
     angle:wrap(d.angle),painted:!!d.painted,lit:0,
     path:Array.isArray(d.path)?d.path.slice(-112).filter(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&abs(v)<=1)):[]
   }));
   preserve();
 }
 return {draw,down,move,up,key,hint,reset,cancel};
}
