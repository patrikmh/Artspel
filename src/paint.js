import {brushWidth,drawLine} from './oil.js';
import {puzzle as bridge} from './bridge.js';
import {wind,star,pond} from './villageStudies.js';
import {puzzle as quay} from './quay.js';
import {puzzle as almond} from './almond.js';
import {puzzle as crows} from './crows.js';
import {puzzle as grove} from './grove.js';
import {puzzle as orbit} from './orbit.js';

const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const el=id=>document.getElementById(id);
const colors=['#ffcb41','#fff1ac','#6bbdd8','#356fcd','#579363','#b46538'];
const names=['Solgult','Pärlemor','Isblått','Kobolt','Cypress','Bränd sienna'];
const instruments=['Pensel','Palettkniv','Finger'];
const studies={
 light:{place:'Lyktan vid vägen',ink:0,colors:[0],prompt:'Måla en ögla i solgult',how:'Dra ett helt varv från pricken. Solgult är redan valt.',ok:'Öglan är sluten',give:'tända lyktan'},
 free:{place:'Egen studie',ink:0,prompt:'Måla fritt i luften',how:'Måla långsamt för tjock färg. Snabba drag blir tunna.',ok:'Din skiss är klar',give:'väcka din målning'},
 wind,star,crows,orbit,quay,almond,bridge,pond,grove
};
// The first clue belongs to the scene. The next one names the gesture.
// A full demonstration is always a conscious choice.
const observations={
 wind:'Båda vimplarna hänger stilla. Var börjar vinden?',
 star:'Fyra små ljus. Pojken väntar på att ditt streck ska möta hans.',
 bridge:'Båtens lykta visar hur högt valvet behöver nå. Tunn färg bär dåligt.',
 crows:'Kråkan följer blå färg. Se hur hon väjer för virvlarna.',
 orbit:'Stjärnan drar med sig färgen. Kan du få den ur sin bana?',
 quay:'Vilka ljus saknas i vattnet? Lägg märke till hur högt de sitter.',
 almond:'Tre knoppar väntar på sav. En gren kan bära flera andra.',
 pond:'Två ljus sitter ihop. Varför målar vattnet samma drag som du?',
 grove:'Två träd. Ett minne. Vad ser du i mellanrummet?'
};
export function brushExample(tag,w,h,ink){
 if(studies[tag].example)return (tag==='grove'?grove.example(ink):studies[tag].example()).map(l=>l.map(([x,y,i])=>[x,y,10,colors[i],0]));
 if(tag!=='light')return [];
 const r=Math.min(118,w*.257,h*.337);
 return [Array.from({length:93},(_,i)=>{
  const a=i/92*Math.PI*2;
  return [.5+r*.89*Math.sin(a)/w,.5-r*Math.cos(a)/h,10,colors[0],0]
 })]
}

const geometry=lines=>lines.filter(l=>l.length>1).map(l=>{
 const index=colors.indexOf(l[0][3]);
 return l.map(([x,y,width,,tool])=>[x,y,index,width,tool])
});
function bounds(line){
 const xs=line.map(p=>p[0]*innerWidth),ys=line.map(p=>p[1]*innerHeight);
 return [Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)]
}
// Reject a back-and-forth stroke, even if its ends touch. A real loop has
// an inside. Users can also close the outline with several shorter marks.
function closed(l){
 const [w,h]=bounds(l),small=Math.min(w,h);
 if(small<13)return false;
 let length=0,area=0;
 for(let j=0;j<l.length;j++){
  const [x,y]=l[j],[u,v]=l[(j+1)%l.length];
  if(j<l.length-1)length+=Math.hypot((u-x)*innerWidth,(v-y)*innerHeight);
  area+=x*v-u*y
 }
 const gap=distance(l[0],l.at(-1));
 return gap<Math.min(length*.24,Math.max(16,small*.51))&&
  Math.abs(area)*innerWidth*innerHeight>.27*w*h
}
function distance(a,b){return Math.hypot((a[0]-b[0])*innerWidth,(a[1]-b[1])*innerHeight)}
function lantern(lines){
 const paths=lines.filter(l=>l.length>1&&l[0][3]===colors[0]);
 for(let i=0;i<paths.length;i++){
  const shape=paths[i].slice();
  if(closed(shape))return shape;
  for(let j=i+1;j<paths.length;j++){
   const l=paths[j],p=shape.at(-1);
   const gap=distance(p,l[0]),end=distance(p,l.at(-1));
   if(Math.min(gap,end)>25)continue;
   shape.push(...(gap<=end?l:l.slice().reverse()));
   if(closed(shape))return shape
  }
 }
 return false
}
export function identify(lines,tag){
 const study=studies[tag];
 if(study.check){
  const result=study.check(geometry(lines));
  if(!result.kind)return result;
  const pigment=lines.find(l=>l.length>1&&study.colors.includes(colors.indexOf(l[0][3])));
  return {color:pigment?.[0][3]||colors[study.ink],...result}
 }
 const pts=lines.flat();
 if(pts.length<2)return {error:'Håll kvar och dra ett längre streck.'};
 const [w,h]=bounds(pts);
 if(Math.max(w,h)<16)return {error:'Håll kvar och dra ett längre streck.'};
 if(tag==='light')return lantern(lines)?{kind:'sun',color:colors[0]}:
  {error:'Slut öglan vid startpunkten. Du kan fylla i glipan med ett nytt drag.'};
 const kind=lines.some(closed)?'sun':h>w*1.45?'cypress':w>h*1.4?'wind':'ink';
 return {kind,color:lines.at(-1)[0][3]}
}

const paintingCSS=`
#art{--ochre:#ffda8b;background:linear-gradient(180deg,#071325f2 0%,#071325cd 10%,#06163054 29%,#0510244f 69%,#060f24db 98%)}
#art #cancel{top:var(--t);right:var(--r)}
#art #paintHead{position:absolute;top:var(--t);left:50%;width:min(720px,calc(100% - 112px - var(--l) - var(--r)));text-shadow:0 1px 5px #020916,0 1px 14px #020916;transform:translateX(-50%)}
#art #direction,#art #sigTitle{font:500 clamp(23px,3vw,34px)/1.07 Ink,Georgia,serif;text-wrap:balance;color:#fff4d8}
#art #purpose,#art #sigLabel{font-size:14px;letter-spacing:.14em;text-align:center}
#art .brushHint{font:400 clamp(15px,1.35vw,17px)/1.33 system-ui,sans-serif;text-wrap:balance;text-align:center;color:#fff6e3;margin:7px auto 0}
#art #brushGuide{position:absolute;pointer-events:none;left:50%;transform:translateX(-50%)}
#art #rack{flex-direction:column;gap:6px;max-width:calc(100% - 14px);bottom:var(--b);padding:6px 14px 12px;border-color:#ffe8b568;border-radius:6px;background:linear-gradient(125deg,#152a3bee,#0b1425f7);box-shadow:0 1px 32px #05142866}
#art #brushOptions{display:flex;align-items:center;justify-content:center;gap:22px}
#art #brushLegend{display:flex;align-items:center;justify-content:space-between;align-self:stretch;gap:10px;width:100%;min-height:34px;color:#ffebbe;font-size:15px}
#art #brushColour{display:flex;align-items:center;gap:8px;white-space:nowrap;color:#fff5da}
#art #brushColour::before{content:'';display:block;width:17px;height:7px;transform:rotate(-12deg);border-radius:40% 15% 50% 20%;background:var(--inkColour);box-shadow:0 1px 0 #fff6 inset,0 -1px 0 #291b104d inset}
#art #brushReplay{display:flex;align-items:center;gap:7px;color:var(--ochre);min-height:36px;font:inherit;padding:0 3px}
#art.board #brushHint{min-height:2.66em}
#art #paints{gap:10px;padding:4px 3px}
#art .swatch{flex:none;width:34px;height:34px;border-radius:58% 47% 53% 44%;transform:rotate(-7deg);background:linear-gradient(161deg,#fff5 11%,transparent 34%,#20130014 75%,#21120657),var(--color);box-shadow:inset 0 2px 3px #fff5,0 2px 3px #0006;isolation:isolate;position:relative}
#art .swatch:nth-child(even){transform:rotate(11deg)}
#art .swatch.selected{outline:2px solid #fff3d4;outline-offset:3px}
#art .swatch.selected:after{content:'';position:absolute;left:32%;top:20%;width:17%;height:39%;border:solid #161e2d;border-width:0 3px 3px 0;transform:rotate(45deg);filter:drop-shadow(0 1px 1px #fff6)}
#art .swatch.suggest{outline:2px dashed #ffdd95;outline-offset:3px}
#art #tools>button{padding:7px 15px;min-height:43px;white-space:nowrap}
#art #finish:disabled{background:#152136;color:#d9d4c7;border-color:#877e68;opacity:.73}
#art #direction,#art #brushHint{pointer-events:none}
#art #brushReplay:focus-visible,#art #brushReplay:hover{color:#fff3c9}

#art #finish:not(:disabled),#art #confirm:not(:disabled){background:linear-gradient(120deg,#ffe6a5,#edc880);box-shadow:0 0 23px #ffbb452f;outline:1px solid #ffdd9561;outline-offset:3px}
#art #signature{padding:var(--t) var(--r) var(--b) var(--l);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#071225d9}
#art #sigTitle,#art #sigHint{margin:0;text-align:center}
#art #sign{width:min(84vw,440px,100vh);min-height:0;max-height:40vh;flex:0 1 auto;background:linear-gradient(112deg,#ead8b1,#fff5d8 49%,#f2dfb6);border-radius:3px;box-shadow:0 4px 24px #0004,0 0 0 3px #f4cb7830}
#art #sigs{gap:18px;flex-wrap:nowrap}
#art #sigCaption{display:flex;flex-direction:column;gap:6px;align-items:center}
@media (max-width:710px){
 #art #brushOptions{flex-direction:column;gap:9px}
 #art #rack{padding:5px 12px 10px}
 #art #tools{gap:8px;width:100%}
 #art #tools>button{padding:7px 12px;font-size:15px;flex:1}
 #art #tools .gold{font-size:20px;flex:1.28}
 #art #paintHead{left:var(--l);width:calc(100% - 55px - var(--l) - var(--r));transform:none;text-align:left}
 #art #paintHead>*{text-align:left;text-wrap:pretty}
 #art #purpose{letter-spacing:.086em}
}
@media(max-height:510px){
 #art #rack{padding:4px 9px 8px;gap:2px}
 #art #brushOptions{flex-direction:row;gap:10px}
 #art #brushLegend{min-height:29px}
 #art #brushReplay{min-height:30px}
 #art #paints{gap:10px}
 #art .swatch{width:29px;height:29px}
 #art #tools>button{min-height:38px;padding:6px 12px;font-size:15px}
 #art #tools .gold{font-size:20px}
 #art #direction{margin-top:2px;font-size:22px}
 #art .brushHint{margin-top:3px}
 #art #signature{gap:10px}
 #art #sigCaption{gap:3px}
 #art #sign{width:min(72vw,369px)}
}
@media(max-width:550px) and (max-height:510px){
 #art #brushOptions{flex-direction:column;gap:4px}
 #art #brushLegend{min-height:25px}
 #art #purpose{display:none}
 #art #direction{font-size:20px}
 #art #brushHint{font-size:14px}
}
@media(min-width:551px) and (max-width:640px) and (max-height:510px){
 #art #tools>button{padding-inline:7px}
 #art #tools{gap:6px}
 #art #paints{gap:9px}
}
@media(max-width:355px){
 #art #paints{gap:9px}
 #art .swatch{width:30px;height:30px}
 #art #tools>button{padding:5px 8px}
 #art #sigs{gap:12px}
 #art #confirm{padding:8px 14px}
 #art #purpose{font-size:13px;letter-spacing:.05em}
}
#art #groundStudy{position:absolute;pointer-events:none}
#art.board #groundStudy{background:#0d1d39;outline:1px solid #e1bc7282;outline-offset:3px;box-shadow:0 12px 55px #020813aa}
#art.board{background:linear-gradient(#050f1eef,#06142696 45%,#061023ee)}
#art.board #drawing{inset:auto;cursor:crosshair}
#art.board #purpose{color:#f4cd83}
#art #brushLegend{justify-content:flex-start}
#art #brushReplay{margin-left:auto}
#art #redo{min-height:32px;min-width:36px;font-size:23px;padding:0 5px}
#art #redo:disabled{opacity:.34}
#art #brushReplay[aria-pressed=true]{color:white}
#art #tools>button:disabled:not(.gold){opacity:.42}
#art .swatch.suggest{outline-color:#fff1b6}
#art #brushOptions{min-height:44px}
#art #implement{min-width:110px}
#art #brushGuide{z-index:1}
#art #paintHead,#art #rack{z-index:2}
#art #paintHead{pointer-events:none}
#art #lift{font:inherit;padding:0 6px;min-height:32px;color:#ffe1a3;border:1px solid #eac57952;border-radius:4px}
#art #lift:disabled{opacity:.42}
#art #lift[aria-pressed=true]{color:#102235;background:#ffdea0}
#art #tip{position:absolute;pointer-events:none;transform:translate(-50%,-50%);border:1px solid #fff9dbcb;box-shadow:0 0 0 1px #0f173699,0 0 5px #15163066;border-radius:50%}
#art #tip.blade{border-radius:1px;transform:translate(-50%,-50%) rotate(-32deg)}
#art.lifting #drawing{cursor:cell}
@media(max-width:415px){#art #brushLegend{font-size:14px}#art #brushColour{gap:4px}#art #brushReplay{font-size:13px}#art #redo{min-width:28px;padding:0}#art #lift{padding-inline:4px}#art #brushColour::before{display:none}}
@media(max-width:710px){#art #implement{min-width:0}#art #brushLegend{gap:4px}#art #brushReplay{font-size:14px}}
@media(max-height:510px){
 #art.board #purpose{display:none}
 #art.board #paintHead{width:calc(100% - var(--l) - var(--r) - 102px)}
 #art.board #brushHint{font-size:14px;line-height:1.15;min-height:2.3em}
 #art #implement{min-width:0}
 #art #brushOptions{min-height:38px}
 #art #rack{padding-block:1px 5px}
}

`;
// Restrict the overlay to the free space left by the actual painted
// heading and palette, including when a line wraps on a narrow phone.
export function guideBounds(w,top,bottom){
 const h=Math.min(422,Math.max(0,bottom-top-8));
 return {width:Math.min(760,w-16),height:h,top:(top+bottom-h)*.5}
}
// The animation illustrates a possible solution. It never writes pigment
// to the actual painting, including when a hint is requested mid-puzzle.
function demonstration(overlay){
 const g=overlay.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let frame;
 function hide(){cancelAnimationFrame(frame);frame=0;overlay.hidden=true}
 function show(tag,box,ink){
  hide();if(tag==='free'||el('art').hidden)return;
  const b=box||guideBounds(innerWidth,el('paintHead').getBoundingClientRect().bottom,el('rack').getBoundingClientRect().top);
  const w=b.width,h=b.height,d=Math.min(devicePixelRatio,1.7);
  if(h<45)return;
  overlay.width=Math.round(w*d);overlay.height=Math.round(h*d);
  Object.assign(overlay.style,{width:w+'px',height:h+'px',top:b.top+'px'});
  g.setTransform(d,0,0,d,0,0);overlay.hidden=false;
  const paths=brushExample(tag,w,h,ink),started=performance.now();
  function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()}
  let previous=-Infinity;
  function paint(now){
   if(el('art').hidden||overlay.hidden||!el('signature').hidden){hide();return}
   const still=reduce.matches;
   if(!still&&now-previous<31){frame=requestAnimationFrame(paint);return}
   previous=now;
   const duration=paths.length===1?2600:1550;
   const tick=still?paths.length:((now-started)%(duration*paths.length+1200))/duration;
   g.clearRect(0,0,w,h);
   const size=clamp(h*.035,5,11);
   for(const [index,path] of paths.entries()){
    const progress=clamp((tick-index)*1.13),first=path[0],ink=first[3];
    g.save();g.beginPath();g.lineCap='round';g.lineJoin='round';
    for(const p of path)g.lineTo(p[0]*w,p[1]*h);
    g.strokeStyle='#04142b88';g.lineWidth=size+3;g.stroke();
    g.setLineDash([2,8]);g.lineWidth=2;g.strokeStyle='#fff4c9d6';g.stroke();g.restore();
    const n=Math.floor((path.length-1)*progress);
    g.beginPath();
    for(let i=0;i<=n;i++)g.lineTo(path[i][0]*w,path[i][1]*h);
    g.lineCap='round';g.lineWidth=size;g.strokeStyle=ink+'c9';g.stroke();
    g.lineWidth=1.35;g.strokeStyle='#fff9ebbd';g.stroke();
    const x=first[0]*w,y=first[1]*h;
    dot(x,y,size+3,'#08132bcc');dot(x,y,size+1,'#fff6d8');dot(x,y,size-1,ink);
    if(progress>0){
     const [px,py]=path[n];dot(px*w,py*h,size*.65,'#fff8df');
     if(progress===1&&tag!=='light'){
      const [ax,ay]=path[Math.max(0,n-4)],a=Math.atan2((py-ay)*h,(px-ax)*w);
      g.beginPath();
      for(const d of [-.57,.57]){
       g.moveTo(px*w,py*h);g.lineTo(px*w-15*Math.cos(a+d),py*h-15*Math.sin(a+d))
      }
      g.strokeStyle='#fff9d8';g.lineWidth=3;g.stroke()
     }
    }
   }
   if(!still)frame=requestAnimationFrame(paint)
  }
  paint(started);
 }
 return {show,hide}
}
export function initPainting({state,onFinish,onCancel,bristle,night}){
 const screen=el('drawing'),ctx=screen.getContext('2d'),sign=el('sign'),pen=sign.getContext('2d');
 const art=el('art'),signature=el('signature'),palette=el('paints');
 function add(parent,type,id='',css=''){
  const node=document.createElement(type);
  if(id)node.id=id;
  if(css)node.className=css;
  parent.appendChild(node);
  return node
 }
 const css=add(document.head,'style');css.textContent=paintingCSS;
 const overlay=add(art,'canvas','brushGuide');overlay.setAttribute('aria-hidden','true');
 const demo=demonstration(overlay),hint=add(el('paintHead'),'div','brushHint','brushHint');
 el('paintHead').setAttribute('role','status');
 screen.setAttribute('aria-describedby','direction brushHint');
 sign.setAttribute('aria-label','Rita ditt märke i det ljusa fältet');
 const ground=add(art,'canvas','groundStudy'),g=ground.getContext('2d');
 art.prepend(ground);ground.setAttribute('aria-hidden','true');
 const legend=add(el('rack'),'div','brushLegend'),selected=add(legend,'div','brushColour');
 const redo=add(legend,'button','redo');
 redo.textContent='↷';redo.title='Gör om';redo.setAttribute('aria-label','Gör om senaste penseldraget');
 const lift=add(legend,'button','lift');
 lift.textContent='Lyft';lift.title='Lyft bort ett valfritt penseldrag';lift.setAttribute('aria-label',lift.title);
 const tip=add(art,'i','tip');tip.hidden=true;tip.setAttribute('aria-hidden','true');
 const replay=add(legend,'button','brushReplay');
 const options=add(el('rack'),'div','brushOptions');options.append(palette,el('tools'));
 const caption=add(signature,'div','sigCaption');
 signature.prepend(caption);caption.appendChild(el('sigLabel'));
 const sigTitle=add(caption,'div','sigTitle'),sigHint=add(caption,'div','sigHint','brushHint');
 signature.setAttribute('role','dialog');signature.setAttribute('aria-modal','true');
 signature.setAttribute('aria-labelledby','sigTitle');signature.setAttribute('aria-describedby','sigHint');
 let tag,study,lines=[],mark=[],colour=0,tool=0,active=null,last=0,pointer=null,can=false;
 let box,board,cacheFrame,history=[],future=[],returnToBook,help=0,lifting=false;
 const drafts=new Map(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let time,prev,completed,strokeTime,paths;
 function stop(){
  if(cacheFrame!=null)cancelAnimationFrame(cacheFrame);
  cacheFrame=null;prev=null;tip.hidden=true
 }
 function animate(now){
  cacheFrame=null;
  if(!can||art.hidden||!signature.hidden||document.hidden){prev=null;return}
  if(!board||prev===null||now-prev>=1000/25||reduce.matches)underlay(now);
  else schedule()
 }
 function schedule(){
  if(cacheFrame==null&&can&&signature.hidden&&!art.hidden)cacheFrame=requestAnimationFrame(animate)
 }
 function resume(){
  if(!can||!signature.hidden||art.hidden)return;
  stop();redraw();if(!overlay.hidden)guide(true)
 }
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden)stop();else resume()});
 reduce.addEventListener?.('change',resume);
 const finite=n=>Math.round(n*10000)/10000;
 // Only refresh the underpainting once per frame. The paint itself goes
 // straight onto its own surface, including high-rate pen samples.
 function underlay(now){
  if(!can||art.hidden||!signature.hidden||document.hidden)return;
  // The actual loop warms from the centre as its ends meet. It lives on
  // a separate surface so undo removes the light and pigment together.
  if(tag==='light'){
   g.setTransform(ground.width/box.width,0,0,ground.height/box.height,0,0);
   g.clearRect(0,0,box.width,box.height);
   const shape=lantern(lines);
   if(!shape){
    // Leave the two wet ends visible. A second touch can close the gap
    // even if the player lifted the brush at the far side of the loop.
    const wet=lines.findLast(l=>l.length>1&&l[0][3]===colors[0]);
    if(wet){
     g.save();
     for(const pt of [wet[0],wet.at(-1)]){
      const x=pt[0]*box.width,y=pt[1]*box.height;
      const light=g.createRadialGradient(x,y,0,x,y,27);
      light.addColorStop(0,'#ffec6dbd');light.addColorStop(1,'#ffba2600');
      g.fillStyle=light;g.fillRect(x-27,y-27,54,54);
      g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.strokeStyle='#ffecac';g.lineWidth=1.5;g.stroke()
     }
     g.restore()
    }
   }else{
    const xs=shape.map(p=>p[0]*box.width),ys=shape.map(p=>p[1]*box.height);
    const x=(Math.min(...xs)+Math.max(...xs))*.5,y=(Math.min(...ys)+Math.max(...ys))*.5;
    const r=Math.max(43,...shape.map(p=>Math.hypot(p[0]*box.width-x,p[1]*box.height-y)))*1.5;
    const light=g.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,'#fff6a4');light.addColorStop(.47,'#ffa426b3');light.addColorStop(1,'#ffb63100');
    g.fillStyle=light;g.fillRect(x-r,y-r,2*r,2*r);
    g.save();
    for(let i=0;i<34;i++){
     const a=i*2.4,inner=r*(.61+.07*Math.sin(a*8)),outer=inner+r*(.12+.09*Math.sin(i*8));
     g.beginPath();g.moveTo(x+inner*Math.cos(a),y+inner*Math.sin(a));
     g.lineTo(x+outer*Math.cos(a+.045),y+outer*Math.sin(a+.045));
     g.strokeStyle=i%2?'#ffde8299':'#fff5bdaa';g.lineCap='round';g.lineWidth=i%3+1;g.stroke()
    }
    g.restore()
   }
   return
  }
  if(!board)return;
  g.setTransform(ground.width/1000,0,0,ground.height/600,0,0);
  const dt=prev==null?0:clamp((now-prev)/1000,0,.1);
  time+=dt;prev=now;
  paths??=geometry(lines);
  g.save();
  study.draw(g,paths,night,{time,dt,age:completed==null?0:time-completed,
   solved:completed!=null,reduced:reduce.matches,painting:!!active,strokeAge:time-strokeTime});
  g.restore();
  if(!reduce.matches)schedule()
 }
 function redraw(){
  paths=null;
  if(board&&!active){
   if(study.check(paths=geometry(lines)).kind)completed??=time;
   else completed=null
  }
  underlay(performance.now())
 }
 function refresh(){
  ctx.clearRect(0,0,box.width,box.height);
  for(const path of lines)for(let i=1;i<path.length;i++){
    const pt=path[i];drawLine(ctx,path[i-1],pt,box.width,box.height,pt[2],pt[3],pt[4])
  }
  redraw()
 }
 function guide(visible){
  help=visible?2:0;
  if(visible)demo.show(tag,board?box:null,colour);else demo.hide();
  replay.textContent=board?(visible?'Dölj drag':'Ledtråd'):'Visa igen';
  replay.setAttribute('aria-pressed',String(visible))
 }
 function assess(){
  const check=identify(lines,tag),valid=!!check.kind;
  const wrong=study.colors&&!study.colors.includes(colour);
  el('purpose').textContent=(returnToBook?'Öva · ':'')+study.place;
  const title=check.vision==='faces'?'Två blickar möts':check.vision==='cup'?'En skål av ljus':study.ok;
  el('direction').textContent=valid?title:study.prompt;
  if(valid&&returnToBook)hint.textContent='Övningen är klar. Välj Klar när du vill gå tillbaka.';
  else if(valid)hint.textContent=tag==='free'?'Fortsätt måla eller välj Signera.':'Välj Signera för att '+study.give+'.';
  else if(lines.length>=25)hint.textContent='Duken är full. Lyft bort ett drag för att få plats.';
  else if(wrong)hint.textContent='Välj '+study.colors.map(i=>names[i].toLowerCase()).join(' eller ')+'.';
  else{
   const hasPigment=tag==='free'||lines.some(line=>study.colors.includes(colors.indexOf(line[0][3])));
   hint.textContent=lines.length&&hasPigment?check.error:help?study.how:observations[tag]||study.how
  }
  el('finish').disabled=!valid;el('undo').disabled=!history.length;redo.disabled=!future.length;
  lift.disabled=!lines.length;
  if(lifting)hint.textContent='Tryck på ett penseldrag för att lyfta bort det. Tryck på Lyft igen för att avbryta.';
  replay.hidden=tag==='free'||valid;
  const next=check.ink??study.ink;
  Array.from(palette.children).forEach((b,j)=>b.classList.toggle('suggest',!valid&&j!==colour&&
    (wrong&&study.colors.includes(j)||j===next&&check.ink!=null)));
  if(valid||wrong)guide(false)
 }
 function liftingMode(value){
  lifting=value;lift.setAttribute('aria-pressed',String(lifting));art.classList.toggle('lifting',lifting);tip.hidden=true
 }
 function pick(i){
  liftingMode(false);colour=i;
  selected.textContent=names[i];selected.style.setProperty('--inkColour',colors[i]);
  Array.from(palette.children).forEach((b,j)=>{b.classList.toggle('selected',i===j);b.setAttribute('aria-pressed',String(i===j))});
  assess();if(tag==='grove'&&help===2)guide(true)
 }
 function resize(){
  const d=Math.min(1.7,devicePixelRatio);
  const gap=innerHeight<=510?6:14,top=el('paintHead').getBoundingClientRect().bottom+gap;
  const bottom=el('rack').getBoundingClientRect().top-gap;
  const height=Math.max(50,Math.min(648,bottom-top,(innerWidth-24)/1.22));
  const width=Math.min(innerWidth-24,height*2.09,1080);
  box=board?{width,height,left:(innerWidth-width)/2,top:top+(bottom-top-height)*.5}:
    {width:innerWidth,height:innerHeight,left:0,top:0};
  for(const c of [screen,ground]){
   if(c===ground&&ground.hidden)continue;
   c.width=Math.round(box.width*d);c.height=Math.round(box.height*d);
   for(const [k,v] of Object.entries(box))c.style[k]=v+'px'
  }
  ctx.setTransform(screen.width/box.width,0,0,screen.height/box.height,0,0);
  refresh();assess();
  if(signature.hidden&&(!overlay.hidden||tag==='light'&&!lines.length))guide(true)
 }
 colors.forEach((v,i)=>{
  const b=add(palette,'button','','swatch');b.style.setProperty('--color',v);b.setAttribute('aria-label',names[i]);b.title=names[i];
  b.onclick=()=>{
   if(pointer!==null)return;
   pick(i);
   if(tag==='light'&&!lines.length&&i===0)guide(true)
  }
 });
 replay.onclick=()=>{
  if(pointer!==null)return;
  liftingMode(false);
  if(!board||!study.colors.includes(colour))pick(study.ink);
  if(board&&!help){help=1;hint.textContent=study.how;replay.textContent='Visa drag';return}
  guide(!board||help===1);assess()
 };
 el('implement').onclick=()=>{
  if(pointer!==null)return;
  liftingMode(false);tool=(tool+1)%3;el('implement').textContent=instruments[tool];assess()
 };
 // A lifted stroke keeps its old layer index. Undoing the lift restores
 // intersections (and the order of puzzle gestures) exactly.
 function remember(path,index,removed=false){
  history.push({path,index,removed});future=[];
  if(history.length>80)history.shift()
 }
 function changed(){
  liftingMode(false);guide(false);strokeTime=time;refresh();assess();
  if(!lines.length&&tag==='light'){pick(study.ink);guide(true)}
 }
 function revise(back){
  if(pointer!==null||!can||!signature.hidden)return;
  const from=back?history:future,to=back?future:history;
  if(!from.length)return;
  const op=from.pop();to.push(op);
  if(op.removed===back)lines.splice(op.index,0,op.path);
  else lines.splice(op.index,1);
  changed()
 }
 lift.onclick=()=>{
  if(pointer!==null||!lines.length)return;
  guide(false);liftingMode(!lifting);assess()
 };
 function liftAt([x,y],touch){
  let nearest=touch?15:8,index=-1;
  for(let i=lines.length-1;i>=0;i--){
   const line=lines[i];
   for(let j=1;j<line.length;j++){
    const a=line[j-1],b=line[j],dx=(b[0]-a[0])*box.width,dy=(b[1]-a[1])*box.height;
    const u=(x-a[0])*box.width,v=(y-a[1])*box.height,t=clamp((u*dx+v*dy)/(dx*dx+dy*dy||1));
    const gap=Math.max(0,Math.hypot(u-dx*t,v-dy*t)-.5*(a[2]+t*(b[2]-a[2])));
    if(gap<nearest){nearest=gap;index=i}
   }
  }
  if(index<0){hint.textContent='Tryck närmare färgen du vill lyfta bort.';return}
  remember(lines.splice(index,1)[0],index,true);changed()
 }
 el('undo').onclick=()=>revise(true);
 redo.onclick=()=>revise(false);
 window.addEventListener('keydown',e=>{
  if(!can||art.hidden||!signature.hidden||e.altKey||pointer!==null)return;
  const mod=e.ctrlKey||e.metaKey;
  if(mod&&(e.code==='KeyZ'||e.code==='KeyY')){
   e.preventDefault();revise(e.code==='KeyZ'&&!e.shiftKey)
  }else if(!mod&&/^Digit[1-6]$/.test(e.code))pick(Number(e.code.at(-1))-1)
 });
 function showMark(renderOnly=false){
  pen.clearRect(0,0,sign.width,sign.height);
  pen.lineWidth=5;pen.strokeStyle='#462a1c';pen.lineCap='round';pen.lineJoin='round';
  for(let line of mark){pen.beginPath();for(let p of line)pen.lineTo(p[0]*sign.width,p[1]*sign.height);pen.stroke()}
  // Keep the paper still beneath the pointer even if the feedback
  // would otherwise wrap into a different number of lines.
  if(renderOnly)return;
  const ready=mark.some(l=>l.length>1);
  el('confirm').disabled=!ready;el('clear').disabled=!mark.length;
  const title=ready?'Ditt märke':'Rita ett eget märke';
  if(sigTitle.textContent!==title){
    sigTitle.textContent=title;
    sigHint.textContent=ready?'Välj Ge liv för att '+study.give+'.':'Dra en liten symbol på det ljusa pappret.'
  }
 }
 function signing(open){
   signature.hidden=!open;
   for(const node of [el('rack'),el('cancel'),el('paintHead'),screen])node.inert=open;
   if(open){
    stop();demo.hide();
    mark=state.mark?structuredClone(state.mark):[];
    el('sigLabel').textContent=study.place;
    sigTitle.textContent='';showMark()
   }
 }
 function discard(){
  if(active)(signature.hidden?lines:mark).pop();
  active=null;pointer=null;
  if(signature.hidden){refresh();assess()}else showMark()
 }
 function draftKey(){return returnToBook?'study:'+tag:tag}
 function close(finished=false){
  if(!can)return;
  if(active)discard();
  if(!finished&&(lines.length||future.length))drafts.set(draftKey(),{lines,history,future,tool,colour});
  else drafts.delete(draftKey());
  stop();can=false;active=pointer=null;guide(false);
  if(returnToBook)returnToBook(finished?lines:null);else onCancel()
 }
 el('cancel').onclick=()=>close();
 function connect(panel,sig){
  let rect;
  const pt=e=>{
   const r=rect;
   return [finite(clamp((e.clientX-r.left)/r.width)),finite(clamp((e.clientY-r.top)/r.height))]
  };
  const pressure=e=>e.pointerType==='pen'&&e.pressure>0?e.pressure:null;
  panel.onpointerdown=e=>{
   if(pointer!==null||!can||art.hidden||sig===signature.hidden||e.button!==0)return;
   e.preventDefault();
   if(!sig&&lifting){rect=panel.getBoundingClientRect();liftAt(pt(e),e.pointerType==='touch');return}
   if(!sig&&lines.length>=25){
    hint.textContent=el('finish').disabled?'Duken är full. Välj Ångra för att få plats.':'Duken är full. Avsluta eller ångra ett drag.';return
   }
   rect=panel.getBoundingClientRect();panel.setPointerCapture(e.pointerId);pointer=e.pointerId;last=e.timeStamp??performance.now();guide(false);
   if(sig){active=[pt(e)];mark.push(active)}
   else{
    active=[[...pt(e),brushWidth(tool,.72,pressure(e)),colors[colour],tool]];lines.push(active);
    lift.disabled=el('finish').disabled=el('undo').disabled=redo.disabled=true;
    if(tag==='light'&&colour===0){
     hint.textContent='För penseln tillbaka till startpunkten.';
     ctx.beginPath();ctx.fillStyle=colors[0];ctx.arc(active[0][0]*box.width,active[0][1]*box.height,6,0,Math.PI*2);ctx.fill()
    }
   }
  };
  function sample(e){
   const a=active.at(-1),q=pt(e),dist=Math.hypot((q[0]-a[0])*rect.width,(q[1]-a[1])*rect.height);
   if(dist<1.6)return;
   if(active.length>=350)active.splice(0,174,...active.slice(0,174).filter((_,i)=>!(i%2)));
   if(sig){active.push(q);showMark(true);return}
   const now=e.timeStamp??performance.now(),velocity=dist/Math.max(1,now-last);last=now;
   const width=brushWidth(tool,velocity,pressure(e),a[2]);
   const b=[...q,width,colors[colour],tool];active.push(b);
   drawLine(ctx,a,b,box.width,box.height,width,b[3],tool);
   paths=null;
   if(board||tag==='light')schedule();
   bristle(velocity,tool)
  }
  if(!sig)panel.onpointerleave=()=>tip.hidden=true;
  panel.onpointermove=e=>{
   if(!sig&&can&&!lifting&&signature.hidden&&e.pointerType!=='touch'&&(pointer===null||e.pointerId===pointer)){
    const size=active?.at(-1)?.[2]||brushWidth(tool,.72,pressure(e));
    tip.hidden=false;tip.classList.toggle('blade',tool===1);
    Object.assign(tip.style,{left:e.clientX+'px',top:e.clientY+'px',width:size+'px',height:(tool===1?size*.42:size)+'px',background:active?'transparent':colors[colour]+'88'})
   }
   if(e.pointerId!==pointer||!active||!panel.hasPointerCapture(e.pointerId))return;
   for(const event of e.getCoalescedEvents?.()||[])sample(event);
   sample(e)
  };
  panel.onpointerup=e=>{
   if(pointer!==e.pointerId||!active)return;
   sample(e);
   const tapped=active.length===1;
   if(tapped)(sig?mark:lines).pop();
   pointer=null;active=null;
   if(sig){if(mark.length>9)mark.shift();showMark()}
   else{
    if(tapped)refresh();
    else{remember(lines.at(-1),lines.length-1);strokeTime=time;redraw()}
    assess();
    if(tapped&&!lines.length&&(!study.colors||study.colors.includes(colour))){
     hint.textContent='Håll kvar och dra med fingret eller musen.';
     if(tag==='light')guide(true)
    }
   }
  };
  panel.onlostpointercapture=panel.onpointercancel=e=>{if(pointer===e.pointerId)discard()}
 }
 connect(screen,false);connect(sign,true);
 el('finish').onclick=()=>{
  if(pointer!==null||!can)return;
  if(identify(lines,tag).error){assess();return}
  if(returnToBook){close(true);return}
  signing(true)
 };
 el('clear').onclick=()=>{if(pointer===null){mark=[];showMark()}};
 el('back').onclick=()=>{pointer=null;active=null;signing(false);assess();resume()};
 el('confirm').onclick=()=>{
  if(!can||pointer!==null||signature.hidden||!mark.some(l=>l.length>1))return;
  const check=identify(lines,tag);if(check.error){signing(false);assess();return}
  stop();can=false;signing(false);demo.hide();drafts.delete(tag);
  const ratio=board?5/3:innerWidth/innerHeight;
  const knots=lines.filter(l=>l.length>1).map(l=>l.filter((p,i)=>i%Math.max(1,Math.floor(l.length/80))===0||i===l.length-1)
   .map(p=>[finite(p[0]*ratio),p[1],p[2],p[3],p[4]]));
  onFinish({tag,...check,knots,mark})
 };
 window.addEventListener('resize',()=>{if(can&&!art.hidden){if(active)discard();resize()}});
 return (mode,practiceDone=null)=>{
  returnToBook=practiceDone;el('finish').textContent=returnToBook?'Klar':'Signera';
  stop();time=strokeTime=0;completed=null;paths=null;
  can=true;tag=mode;study=studies[mode];pointer=null;active=null;
  const draft=drafts.get(draftKey());
  art.classList.toggle('rehearsal',!!returnToBook);
  lines=draft?.lines||[];history=draft?.history||[];future=draft?.future||[];tool=draft?.tool||0;
  board=!!study.draw;ground.hidden=!board&&tag!=='light';art.classList.toggle('board',board);
  el('implement').textContent=instruments[tool];
  guide(false);signing(false);pick(draft?.colour??study.ink);resize();
  if(draft)el('purpose').textContent=study.place+' · Utkast'
 }
}

// Rebuild the small painting in the journal from the same saved points.
// No bitmap is stored in localStorage. Old freehand studies still fit.
export function miniature(canvas,item,night){
 const study=studies[item.tag];
 if(!study?.draw||!item.knots?.length||item.knots[0][0]?.length<5)return false;
 const g=canvas.getContext('2d'),lines=item.knots.map(l=>l.map(([x,...rest])=>[x*.6,...rest]));
 g.save();g.scale(canvas.width/1000,canvas.height/600);study.draw(g,geometry(lines),night);g.restore();
 for(const path of lines)for(let i=1;i<path.length;i++){
  const p=path[i],a=path[i-1];
  drawLine(g,[a[0],a[1],a[2]*.5],p,canvas.width,canvas.height,p[2]*.5,p[3],p[4])
 }
 return true
}

export function studyPreview(c,tag,night,lines=[]){
 const g=c.getContext('2d'),study=studies[tag];
 g.save();g.scale(c.width/1000,c.height/600);
 if(study.draw)study.draw(g,geometry(lines),night);
 else{
  g.drawImage(night,0,0,1000,600);
  g.fillStyle='#0614296a';g.fillRect(0,0,1000,600);
  const halo=g.createRadialGradient(500,267,0,500,267,264);
  halo.addColorStop(0,'#fff291');halo.addColorStop(1,'#ffb32600');
  g.fillStyle=halo;g.fillRect(0,0,1000,600);
  g.beginPath();g.ellipse(500,267,98,116,-.24,0,Math.PI*2);
  g.strokeStyle='#ffcb41';g.lineWidth=14;g.stroke()
 }
 g.restore();
 for(const path of lines)for(let i=1;i<path.length;i++){
  const p=path[i],a=path[i-1];
  drawLine(g,[a[0],a[1],a[2]*.4],p,c.width,c.height,p[2]*.4,p[3],p[4])
 }
}
