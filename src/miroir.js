const {min,max,sin,cos,hypot,PI,atan2,abs,round}=Math;
const tau=2*PI,sat=v=>max(0,min(1,v));

const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);

// A sketch belongs to the motif, not to the pixel size of a display.
// Keep endpoints and thin long strokes before the book is serialised.
export function inkLines(lines){
 return lines.filter(a=>a.length>1).slice(-16).map(path=>{
   const n=min(128,path.length);
   return Array.from({length:n},(_,i)=>path[round((path.length-1)*i/(n-1))].map(x=>round(1000*sat(x))/1000))
 })
}
function loop(g,x,y,w,h,ang,color){
 g.fillStyle=color;g.beginPath();g.ellipse(x,y,max(.1,w),max(.1,h),ang,0,tau);g.fill();
}
function mark(g,x,y,u,v,size,colours){
 const length=hypot(u-x,v-y);if(length<.1)return;
 g.save();g.translate(x,y);g.rotate(atan2(v-y,u-x));g.lineCap='round';
 for(let i=0;i<6;i++){
   const k=i===0?0:((i*3)%5-2)*size*.15;
   g.strokeStyle=colours[i%colours.length];g.lineWidth=size*(i===0?.73:i===1?.4:.126);
   g.beginPath();g.moveTo(-size*.24,k);g.quadraticCurveTo(length*.5,k+size*.1*sin(x+i),length+size*.18*cos(i),k*.86);g.stroke();
 }
 g.restore();
}
const gold=['#dc7935ba','#ffc74d','#fff3b7aa','#ffe4abbd','#ff9e42'];
const pear=['#71ac82','#b8d95f','#fff7a4','#7fada4c7','#f2f196dc'];
const silk=['#381551bb','#a1264b','#ffb686','#cf354a','#971838'];
const pearl=['#443568cc','#f5c46e','#fff6bf','#fff2c2','#f6d69d'];
function brush(g,points,width,pigments){
 for(let j=1;j<points.length;j++)mark(g,...points[j-1],...points[j],width*(.87+.16*cos(.69*j)),pigments)
}
function burst(c,x,y,u,k){
 const {g,t,reduced}=c;
 g.save();
 for(let i=0;i<53;i++){
   const a=i*2.399+sin(i)*.27,dist=u*(.52+.37*sin(i*14.15))*(.77+.2*k);
   const p=x+cos(a)*dist,q=y+sin(a)*dist*.6;
   g.globalAlpha=(.28+.47*k)*(reduced?.87:.78+.22*sin(t*3+i*8.46));
   loop(g,p,q,u*(.08+.088*(1+sin(i))),max(1,u*.029),sin(i)*.17,i%3===0?'#fff8dd':i%3===1?'#e69b4d':'#fff895')
 }
 g.restore()
}
// Test a continuous swept line, even on a touch screen that only sent
// its endpoints. Credit a sector once, never reward scrubbing one spot.
export function coverLeaf(mask,a,b){
 const n=min(140,Math.ceil(dist(a,b)*12)+1);
 for(let i=0;i<=n;i++){
   const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;
   const r=hypot(x,y);
   if(r<.52||r>1.55)continue;
   mask[Math.floor((atan2(y,x)+tau)/tau*16)%16]=1
 }
 return mask.reduce((u,v)=>u+v,0)
}

export function padSize(c){
 const {w,h}=c;
 // The camera is perpendicular to the long axis of the water lily.
 const scale=1/Math.tan(c.cam.fov*PI/360);
 return {x:w*.5,y:h*(.5+.035*scale),rx:h*.101*scale,ry:h*.052*scale,
   sun:[w*.5+min(w*.352,h*.43),h*(w<h?.37:.508)],head:[w*.5,h*(.50-.064*scale)]};
}
export function mirroredWings(c){
 const {x,y,rx,ry}=padSize(c);
 return [x-rx*.54,min(c.h*.788,y+ry*1.41)];
}

// A rim in raking light takes the colour of the brush. The same thin paint
// disappears in shade. The other route leads through the wings in the pond.
const blue=['#453568','#83cfcb','#dee6cd','#95b3fa','#b6ecff'];
const sideInk=[pear,gold];
const sideOf=i=>i<4||i>=12?1:2;
function rimLight(hour){return hour===0?1:hour===3?2:0}
function wash(c,x,y,r,t,warm){
 const {g}=c;
 g.save();g.translate(x,y);
 for(let i=0;i<4;i++){
   const u=(i*.25+t*.33)%1;
   g.globalAlpha=(1-u)*.74;
   for(let p=0;p<9;p++){
     g.beginPath();g.strokeStyle=warm?'#ffe9a1':p%3?'#dacfee':'#ade4e9';
     g.lineWidth=r*(.015+.009*cos(p*7));
     g.ellipse(0,0,r*(.5+u*1.2),r*(.15+.34*u),-.046,p*.71+t*.19,p*.71+t*.19+.35+.16*sin(p));
     g.stroke()
   }
 }
 g.restore()
}
function wingEcho(g,x,y,r,t,pigment){
 const opacity=g.globalAlpha;g.save();g.translate(x,y);g.rotate(-.08);
 for(const side of [-1,1])for(let n=0;n<2;n++){
   const k=n?1:-1;
   for(let j=1;j<14;j++){
     const a=j/14,h=sin(a*PI)**.7;
     const u=r*(side*a+.04*sin(t*2+j)),v=r*k*(a*.5+.03*sin(j));
     g.globalAlpha=opacity*(.42+.31*h);
     mark(g,u-r*.073,v-r*.09*h,u+r*.085,v+r*.11*h,r*.085,pigment);
   }
 }
 g.globalAlpha=.88*opacity;mark(g,0,-r*.36,-.13*r,.65*r,.126*r,pigment);g.restore()
}
export function eauJeu(c){
 const draft=c.draft??{};
 let leaves,ring,charged,held,line,source,level=0,last,tip,failed;
 const local=(u,v)=>{const a=padSize(c);return [(u-a.x)/a.rx,(v-a.y)/a.ry]};
 const scr=([u,v])=>{const a=padSize(c);return [a.x+u*a.rx,a.y+v*a.ry]};
 const size=()=>min(c.w,c.h);
 // Compress long gestures once at the end of the drag. Broken brushwork
 // follows the player's line instead of drawing a perfect ellipse.
 function retain(tip){
   if(!tip?.side)return;
   const line=[];
   for(const [u,v] of tip.points){
     const d=hypot(u,v);
     if((u>=0?1:2)!==tip.side||d<.51||d>1.55)continue;
     const a=(.61/d+.39),p=[a*u,a*v];
     if(!line.length||dist(p,line.at(-1))>.038)line.push(p)
   }
   if(line.length<2)return;
   const n=min(88,line.length);
   leaves.push({side:tip.side,points:Array.from({length:n},(_,i)=>line[round(i*(line.length-1)/(n-1))])});
   if(leaves.length>16)leaves.shift()
 }
 const save=()=>{
   draft.leaves=leaves.slice(-16).map(({side,points})=>({side,points:points.slice(-175)}));
   draft.ring=ring.slice();draft.charged=charged
 };
 const note=()=>c.progress(charged?'Below the surface a pair of wings is glowing.':ring.some(Boolean)?'The colour stays when the light wanders on.':'Two pairs of wings. Only one of them touches the water.');
 function reset(resume=false){
   held=null;source=null;line=[];level=0;last=tip=failed=null;
   ring=resume&&draft.ring?draft.ring.slice():Array(16).fill(0);
   leaves=resume&&draft.leaves?draft.leaves.slice():[];
   charged=!!(resume&&draft.charged);save();note()
 }
 reset(true);
 function finish(method){
   held=null;source=null;
   if(method==='leaf')retain(tip);
   const strokes=method==='sun'?[line.map(([x,y])=>[.5+x*.16,.58+y*.143])]:
     leaves.map(a=>a.points.map(([x,y])=>[.5+x*.34,.5+y*.35]));
   c.finish({method,strokes:inkLines(strokes)})
 }
 function paint(a,b){
   const side=rimLight(c.light),mask=Array(16).fill(0);
   coverLeaf(mask,a,b);
   let count=0,wet=0;
   for(let i=0;i<16;i++){
     if(mask[i]&&sideOf(i)===side&&!ring[i]){ring[i]=side;wet++}
     if(ring[i])count++
   }
   if(wet){
     c.brush?.(1);draft.ring=ring.slice();
     if(count===wet)note();
     if(count>=13&&ring.filter(u=>u===side).length>=5){save();finish('leaf')}
   }
 }
 const hit=(p,q,scale=.096)=>dist(p,q)<max(30,size()*scale);
 const warm=()=>c.light===2||c.light===3;
 function carry(q){
   const b=local(...q);if(line.length<220)line.push(b);else line[219]=b;
   if(source==='glow'&&hit(q,mirroredWings(c))){
     charged=true;source=null;held=null;line=[];c.tone(7);save();note();
   }else if(source==='echo'&&c.light===3&&hit(q,padSize(c).head,.121)){
     finish('sun')
   }else c.brush?.(0)
 }
 function down(x,y){
   const q=[x,y],p=padSize(c),echo=mirroredWings(c);
   if(charged&&hit(q,echo,.12)&&c.light===3){
     source='echo';line=[local(...echo)];held='sun';c.tone(8);return
   }
   if(hit(q,p.sun)&&warm()&&!charged){
     source='glow';line=[local(...p.sun)];held='sun';c.tone(6);return
   }
   if(source){held='sun';carry(q);return}
   source=null;held='leaf';last=local(...q);
   tip={side:rimLight(c.light),points:[last]};failed=null;
   paint(last,last)
 }
 function move(x,y){
   if(!held||c.won)return;
   if(held==='sun')return carry([x,y]);
   const b=local(x,y);if(dist(last,b)<.02)return;
   if(tip.points.length<420)tip.points.push(b);
   paint(last,b);last=b
 }
 function up(x,y){
   if(!held)return;
   move(x,y);
   if(held==='leaf'){
     retain(tip);
     failed={...tip,t:c.t};tip=null;save()
   }
   if(held==='sun'&&line.length>2){failed={side:2,points:line,t:c.t};line=[];source=null}
   held=null
 }
 function key(code){
   const p=padSize(c),echo=mirroredWings(c);
   if(['Space','Enter'].includes(code)){
     if(charged&&c.light===3){down(...echo);carry(p.head)}
     else if(warm()&&!charged){down(...p.sun);carry(echo)}
     else c.tone(1);
     return
   }
   const a=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(code);
   if(a<0)return;
   const point=j=>{const angle=a*PI*.5-1.42+2.84*j/18;return scr([cos(angle),sin(angle)])};
   down(...point(0));
   for(let j=1;j<=18&&!c.won;j++)move(...point(j));
   if(!c.won)up(...point(18))
 }
 let hour=c.light;
 function draw(){
   const {w,h,g,t}=c,p=padSize(c),s=size(),r=s*.066,time=c.reduced?0:t;
   if(hour!==c.light){hour=c.light;held=source=tip=null;line=[]}
   if(c.won){
     g.save();g.globalAlpha=max(.04,1-c.after*.49);
     burst(c,p.x,p.y-.72*p.ry,s*.19,1);g.restore();return
   }
   const [ex,ey]=mirroredWings(c);
   wash(c,ex,ey,r,time,charged);
   wingEcho(g,ex,ey,r*(charged?1.19:1),time,charged?gold:blue);
   const [u,v]=p.sun,active=warm()&&!charged;
   if(active){
     const glow=g.createRadialGradient(u,v,0,u,v,2.1*r);
     glow.addColorStop(0,'#ffb73cbc');glow.addColorStop(1,'#ffbd4900');
     g.fillStyle=glow;g.fillRect(u-2.1*r,v-2.1*r,r*4.2,r*4.2)
   }
   for(let i=-16;i<17;i++){
     const a=i/17,l=Math.sqrt(1-a*a)*r*(.73+.25*sin(2.6*i+time)),x=u+.13*r*cos(7*i+time);
     loop(g,x,v+a*r*.7,l,r*.061,.024*sin(i),active?(i%4?'#ffe87e':'#ffb451'):(i%4?'#e9ecff51':'#e9d8ffa4'))
   }
   if(active)burst(c,u,v,r*1.6,.89);
   // Broken highlights only appear along the edge actually facing the light.
   for(let i=0;i<96;i++){
     const k=(i+.3)*tau/96,l=k+.062+.049*cos(9.54*i),n=ring[Math.floor(i/6)],side=sideOf(Math.floor(i/6));
     const m=.993+.038*sin(5*k)+.035*cos(7.21*i)+.055*cos(2.5*k);
     const [a,b]=scr([m*cos(k),m*sin(k)]);
     if(n){
       const rad=m+.045*sin(i*8.15);
       g.globalAlpha=.56+.25*sin(2.1*i);
       mark(g,a,b,...scr([rad*cos(l),rad*sin(l)]),s*(.014+.008*sin(i*2.7)),sideInk[n-1])
     }
     else if(side===rimLight(c.light)&&i%4!==1){
       g.globalAlpha=.55+.4*sin(2*k-time*1.9)**2;
       loop(g,a,b,s*(.016+.011*sin(i)),s*(.004+.002*sin(i*7)),atan2(p.ry*cos(k),-p.rx*sin(k))+.28*sin(23*i),i%2?(side===1?'#deff7c':'#ffb164'):'#fff7dd')
     }else if(i%3===0){
       g.globalAlpha=.34;loop(g,a,b,s*.01,s*.003,0,'#655694')
     }
     g.globalAlpha=1;
   }
   for(const path of leaves){
     const col=sideInk[path.side-1];
     g.save();g.globalAlpha=.75;
     for(let j=1;j<path.points.length;j++){
       if(dist(path.points[j-1],path.points[j])>.57)continue;
       mark(g,...scr(path.points[j-1]),...scr(path.points[j]),s*(.017+.007*cos(.73*j)),col)
     }
     g.restore()
   }
   if(failed&&t-failed.t<.74){g.globalAlpha=.68*(1-(t-failed.t)/.74);brush(g,failed.points.map(scr),s*.018,blue);g.globalAlpha=1}
   if(tip&&held==='leaf')brush(g,tip.points.map(scr),s*.018,sideInk[tip.side-1]||blue);
   if(source&&line.length){brush(g,line.map(scr),s*.018,gold);burst(c,...scr(line.at(-1)),r,1)}
   if(charged&&c.light===3||source==='glow'||level>1&&active){
     const [a,b]=charged?p.head:[ex,ey],[x,y]=charged?[ex,ey]:[u,v];
     for(let i=0;i<18;i++){
       const q=(i/18+time*.27)%1;
       loop(g,x+q*(a-x),y+q*(b-y)-sin(q*PI)*r,2+q*3,1.9,-.22,i%2?'#ffcd70':'#fffad3')
     }
   }
 }
 return {draw,down,move,up,key,reset,cancel(){held=source=tip=null;line=[]},hint(n){
   level=n;
   if(charged)return n===1?'In the low light something moves below the surface.':n===2?'Wait for the evening’s gold. Where is the other pair of wings?':'Choose evening glow. Drag from the wings in the water up to the dragonfly, or press space.';
   return n===1?'See which edge of the pad is lit. What happens to it as the day passes?':n===2?'The colour holds where the light falls aslant. Or borrow sun for what is mirrored in the water.':'Paint the right edge of the pad in forenoon light and the left edge in evening glow. You can also use → and ←.'
 }}
}

export function studyRect({w,h}){
 const height=min(h*.62,w*.59);
 return {x:(w-height*1.56/1.032)*.5,y:(h-height)*.5,w:height*1.56/1.032,h:height};
}
export function positionStudy(cam,id){
 const portrait=cam.aspect<.87;
 const view={
 moment:[-2.7,2.7,6.6,-2.7,.44,3],pont:[0,1.58,8.52,0,0,-6],
 roses:[0,1.73,-42.7,0,2.6,-51],table:[-15.02,3.033,-67.12,-15.02,3.033,-68.988]
 }[id];
 const fov={
 moment:2*atan2(.415*max(1,.77/cam.aspect),1)*180/PI,
 pont:portrait?68:56,roses:portrait?68:55,
 table:2*atan2(1.032/(2*min(.62,.59*cam.aspect)),1.868)*180/PI
 }[id];
 cam.zoom=1;cam.fov=fov;cam.updateProjectionMatrix();cam.position.set(...view.slice(0,3));cam.lookAt(...view.slice(3));cam.updateMatrixWorld();
 cam.userData.focus=id==='moment'?4.25:id==='pont'?14:id==='table'?1.87:6;
}

// A signature is placed on either side of the waterline. The last choice
// stays visible on the real canvas in the garden and travels into the book.
function signature(c){
 let lines,current,level,stamped;
 function reset(resume=false){
   level=0;lines=resume&&c.draft?.ink?c.draft.ink.map(line=>line.slice()):[];
   current=null;stamped=false;
   if(!resume&&c.draft)delete c.draft.ink;
   c.confirm('');
   c.progress('Draw your mark in the painting. Do you want to stay on the bridge or follow the reflection?');
   if(lines.length)update()
 }
 reset(true);
 const xy=(x,y)=>{const a=studyRect(c);return [(x-a.x)/a.w,(y-a.y)/a.h]};
 function update(){
   const samples=lines.flat(),extent=samples.reduce((n,[x,y])=>n+dist([x,y],samples[0]),0);
   stamped=extent>.083&&samples.length>=3&&lines.some(line=>line.length>1);
   if(c.draft)c.draft.ink=inkLines(lines);
   c.confirm(stamped?'Sign':'');
   if(stamped)c.progress(under()?'Your mark belongs to the water.':'Your mark belongs to the bridge.');
 }
 function under(){
   const samples=lines.flat();
   return samples.reduce((n,p)=>n+p[1]-.5,0)>0;
 }
 function down(x,y){
   const p=xy(x,y);
   if(p.some(u=>u<-.04||u>1.04)){c.say('Paint on the small canvas on the easel.');return}
   current=p.map(sat);lines.push([current]);if(lines.length>16)lines.shift()
 }
 function move(x,y){
   if(!current)return;
   const q=xy(x,y).map(sat),l=dist(current,q);
   if(l<.004)return;
   if(lines.at(-1).length<440)lines.at(-1).push(q);
   current=q;c.brush?.(0)
 }
 function up(x,y){
   if(!current)return;
   move(x,y);current=null;update();
   if(!stamped)c.say('Make a small brushstroke on the canvas.')
 }
 function accept(){
   if(stamped)c.finish({strokes:inkLines(lines),water:under()});
   else c.say('Draw a mark in the painting, or choose one with ↑ or ↓.')
 }
 function key(code){
   if(code==='Backspace'||code==='Delete'){
     lines.pop();current=null;
     if(!lines.length)return reset();
     return update()
   }
   if(code==='Enter'||code==='Space')return accept();
   if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code))return;
   const top=code==='ArrowUp'||code==='ArrowLeft',mid=top?.23:.80;
   lines=[Array.from({length:44},(_,i)=>[.712+.154*i/43+.018*cos(i*.21),mid+.054*sin(i*.344)])];
   current=null;update();c.tone(7)
 }
 function draw(){
   const {g,reduced,t}=c,a=studyRect(c);
   if(c.won)return;
   const pixel=([x,y])=>[a.x+x*a.w,a.y+y*a.h];
   if(!lines.length||!stamped&&!current){
     for(const side of [.19,.822]){
       const [x,y]=pixel([.791,side]),k=a.w*.067;
       g.save();g.globalAlpha=(level?.97:.72)+.09*(reduced?0:cos(t*3));
       burst(c,x,y,k,.93);
       for(let j=0;j<7;j++){
         const q=(j-3)*k*.26;
         loop(g,x+q,y+.16*k*cos(j),k*.132,1.48,-.4,'#fff3b7')
       }
       g.restore()
     }
   }
   for(const aLine of lines){
     const pts=aLine.map(pixel),w=max(3.2,a.w*.008);
     brush(g,pts,w*1.72,silk);brush(g,pts,w,pearl)
   }
 }
 return {down,up,move,key,draw,reset,accept,cancel(){current=null;update()},hint(n){
   level=n;return n===1?'At the top is the bridge, at the bottom another sky. Choose where you want to remain.':'Make a brushstroke of your own on the canvas. Choose Sign when you are happy. ↑ or ↓ gives a ready-made mark.'
 }}
}

// The painting on the easel is the last puzzle. Each of the three echoes
// belongs to a different exposure. Brush the water sideways to shift one,
// leaving the other hours undisturbed. Return visits keep the wet strokes.
export function memories(book={}){
 const x=.481+.034*(book.pont?.trace??2.6);
 const wing=book.moment?.method==='sun';
 const first=book.roses?.first==='korall';
 return [
   {x:.186,y:.256,hour:wing?3:0,ink:wing?gold:pear,name:'vingarna',mark:'wing',start:.41},
   {x,y:.22,hour:1,ink:silk,name:'halsduken',mark:'scarf',start:.81},
   {x:.808,y:.35,hour:2,ink:first?['#762c5b','#fc7471','#ffcf77','#f8cae2']:blue,name:'the butterfly',mark:'rose',start:.61}
 ]
}
function souvenir(g,kind,x,y,r,t,ink){
 if(kind==='wing')return wingEcho(g,x,y,r,t,ink);
 if(kind==='scarf'){
   for(let i=0;i<11;i++){
     const a=i/11,b=(i+1)/11;
     const pt=f=>[x-r*(.97-f*1.23),y+.15*r*(cos(4*f+.32*t)-2*f)];
     mark(g,...pt(a),...pt(b),r*(.22+.12*a),ink)
   }
 }else{
   const opacity=g.globalAlpha;
   for(const side of [-1,1])for(const k of [-1,1]){
     for(let i=0;i<28;i++){
       const a=i*2.4,b=.47+.33*cos(a),v=(k<0?.45:.31)+.26*sin(a);
       const u=r*side*(b+(k<0?.15:0)),dy=r*k*(v+.32*(b-.4));
       g.globalAlpha=opacity*(.53+.29*sin(i));
       loop(g,x+u,y+dy,r*(.25+.07*cos(i*13)),r*(.09+.05*sin(i*4)),side*k*.62,ink[i%ink.length]);
       if(i%4===0)loop(g,x+u,y+dy,r*.16,r*.023,-.1,'#ffeeae')
     }
   }
   g.globalAlpha=opacity;mark(g,x,y-r*.34,x-r*.08,y+r*.31,.13*r,gold)
 }
}
export function tableJeu(c){
 const draft=c.draft??{},list=memories(c.book),pen=signature(c);
 let horizontal,locked,drag,wonAt;
 function current(){return list.findIndex((p,i)=>!locked[i]&&p.hour===c.light)}
 const complete=()=>locked.every(Boolean);
 function remember(){
   draft.x=horizontal.slice();draft.locked=locked.slice()
 }
 function initialise(resume=false){
   locked=list.map((p,i)=>!!(resume&&draft.locked?.[i]));
   horizontal=list.map((p,i)=>locked[i]?p.x:resume&&Number.isFinite(draft.x?.[i])?draft.x[i]:p.start);
   drag=null;wonAt=-10;
   if(!complete())c.progress('Three memories from the garden. In the water they lie apart.');
   remember()
 }
 initialise(true);
 function test(i){
   if(abs(horizontal[i]-list[i].x)>.042){remember();return}
   horizontal[i]=list[i].x;locked[i]=true;wonAt=c.t;c.tone(i+7);remember();
   if(complete())pen.reset();
   else c.progress(locked.filter(Boolean).length===1?'One reflection has grown still.':'Two reflections have grown still.')
 }
 function down(x,y){
   if(complete())return pen.down(x,y);
   const i=current(),a=studyRect(c);
   if(y<a.y+a.h*.42||y>a.y+a.h*1.21||x<a.x-.13*a.w||x>a.x+1.13*a.w)return;
   if(i<0){c.tone(0);return}
   drag={i,start:x,u:horizontal[i]}
 }
 function move(x,y){
   if(complete())return pen.move(x,y);
   if(!drag||current()!==drag.i)return;
   horizontal[drag.i]=min(.94,max(.06,drag.u+(x-drag.start)/studyRect(c).w));
   c.brush?.(0)
 }
 function up(x,y){
   if(complete())return pen.up(x,y);
   if(!drag)return;
   move(x,y);const i=drag.i;drag=null;
   if(current()===i)test(i)
 }
 function key(code){
   if(complete())return pen.key(code);
   const dx={ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1}[code],i=current();
   if(i===-1||!dx)return;
   horizontal[i]=min(.94,max(.06,horizontal[i]+dx*.059));test(i)
 }
 function draw(){
   if(c.won)return;
   if(complete())return pen.draw();
   const a=studyRect(c),{g}=c,t=c.reduced?0:c.t,r=a.w*.06;
   g.save();
   g.beginPath();g.rect(a.x,a.y,a.w,a.h);g.clip();
   for(const [i,p] of list.entries()){
     const active=current()===i,ink=p.ink;
     const x=a.x+a.w*p.x,y=a.y+a.h*p.y;
     const u=a.x+a.w*horizontal[i],v=a.y+a.h*(1-p.y);
     if(active){
       wash(c,u,v,r*1.54,t,true);
       for(let j=0;j<20;j++){
         const f=j/20;
         const shine=.12+.72*(1-min(1,abs(x-u)/(.19*a.w)));
         g.globalAlpha=shine*(.5+.49*cos(t*3-13*f));
         loop(g,x+r*.12*sin(j*3),y+(v-y)*f,r*.22,r*.033,-.18,'#fff9c3')
       }
     }
     g.globalAlpha=active||locked[i]?.97:.18;
     souvenir(g,p.mark,x,y,r,t,ink);
     g.save();g.translate(u,v);g.scale(1,-.82);
     souvenir(g,p.mark,0,0,r,t,ink);
     g.restore();
     if(!locked[i])for(let j=0;j<19;j++){
       const z=(j-9)*r*.108,k=u+.2*r*cos(t*3+j*5.2);
       g.globalAlpha=active?.66:.14;
       loop(g,k,v+z,r*(.62+.58*sin(j*3.84+t)),r*.034,.06,ink[j%ink.length])
     }
     g.globalAlpha=1;
     if(locked[i]&&c.t-wonAt<.96)wash(c,u,v,r,t,false)
   }
   g.restore();
 }
 return {draw,key,down,move,up,
   reset(){if(complete()&&draft.ink?.length)return pen.reset();pen.reset();initialise()},
   cancel(){drag=null;if(complete())pen.cancel()},
   accept(){if(complete())pen.accept()},
   hint(n){
     if(complete())return pen.hint(n);
     const i=current();
     if(n===1)return 'See what moves in the water when the hour changes.';
     if(n===2)return 'Each memory has its own hour. Stroke sideways in the water until the reflection lies under its motif.';
     if(i<0){
       const left=list.find((p,k)=>!locked[k]);
       return 'Choose '+['forenoon','gryningsdis','middagsljus','evening glow'][left.hour]+' and look for '+left.name+'.'
     }
     return 'Drag in the water to the '+(horizontal[i]>list[i].x?'left':'right')+' until the reflection lies straight under '+list[i].name+'. The arrow keys work too.'
   }
 }
}
