const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const el=id=>document.getElementById(id);
const colors=['#ffcb41','#fff1ac','#6bbdd8','#356fcd','#579363','#b46538'];
const names=['Solgult','Pärlemor','Isblått','Kobolt','Cypress','Bränd sienna'];
// The same normalized coordinates drive the demonstration, the strokes
// that survive a resize and the signed drawing placed in the painting.
const studies={
 light:{place:'Lyktan vid vägen',ink:0,colors:[0],prompt:'Måla en ögla i solgult',how:'Dra ett helt varv från pricken. Solgult är redan valt.',ok:'Öglan är sluten',give:'tända lyktan'},
 wind:{place:'Kyrkplatsen',ink:2,colors:[2,3],prompt:'Måla vinden med ett långt blått drag',how:'Dra i sidled över himlen utan att lyfta.',ok:'Du har fångat vinden',give:'släppa vinden fri'},
 star:{place:'Det upplysta fönstret',ink:1,colors:[0,1],prompt:'Korsa två ljusa streck',how:'Dra ett streck, lyft och måla tvärs över det.',ok:'Stjärnan är klar',give:'tända stjärnan'},
 free:{place:'Egen studie',ink:0,prompt:'Måla fritt i luften',how:'Prova en cirkel, en virvel eller en hög cypress.',ok:'Din skiss är klar',give:'väcka din målning'}
};
export function brushExample(tag,w,h){
 const example=(count,f)=>Array.from({length:count+1},(_,i)=>{
   const [x,y]=f(i/count);
   return [x/w,y/h,10,colors[studies[tag].ink],0]
 });
 const cx=w*.5,cy=h*.50,r=Math.min(118,w*.257,h*.337);
 if(tag==='light')return [example(92,t=>{
   const a=t*Math.PI*2;
   return [cx+r*.89*Math.sin(a)*(1-.16*Math.cos(a))+.09*r*Math.sin(2*a),
     cy-r*Math.cos(a)+.045*r*Math.sin(3*a)]
 })];
 if(tag==='wind')return [example(83,t=>[cx+(t-.5)*Math.min(520,w*.72),cy+r*(.26*Math.sin(t*6.28)-.71*(t-.5))])];
 if(tag==='star')return [example(46,t=>[cx+r*(t-.5)*1.4,cy+r*(t-.5)*1.87]),
   example(46,t=>[cx+r*(t-.5)*1.8,cy-r*(t-.5)*1.41])];
 return []
}
// An incomplete drawing may include other, unrelated brush marks. Check
// the actual paths, allowing a small gap where the edges of the paint meet.
function cross(a,b){
 const last=l=>l[l.length-1];
 const ux=(last(a)[0]-a[0][0])*innerWidth,uy=(last(a)[1]-a[0][1])*innerHeight;
 const vx=(last(b)[0]-b[0][0])*innerWidth,vy=(last(b)[1]-b[0][1])*innerHeight;
 if(Math.abs(ux*vy-uy*vx)<.19*Math.hypot(ux,uy)*Math.hypot(vx,vy))return false;
 const limit=64;
 // Cap the number of segments checked for very slow, detailed strokes.
 const da=Math.ceil((a.length-1)/limit),db=Math.ceil((b.length-1)/limit);
 for(let i=0;i<a.length-1;i+=da){
  const u=a[i],v=a[Math.min(i+da,a.length-1)];
  const dx=(v[0]-u[0])*innerWidth,dy=(v[1]-u[1])*innerHeight,len=Math.hypot(dx,dy);
  for(let j=0;j<b.length-1;j+=db){
   const p=b[j],q=b[Math.min(j+db,b.length-1)];
   const rx=(q[0]-p[0])*innerWidth,ry=(q[1]-p[1])*innerHeight;
   const det=dx*ry-dy*rx;
   if(Math.abs(det)<.01)continue;
   const wx=(p[0]-u[0])*innerWidth,wy=(p[1]-u[1])*innerHeight;
   const t=(wx*ry-wy*rx)/det,k=(wx*dy-wy*dx)/det;
   const err=clamp(((u[2]||9)+(p[2]||9))*.4,5,14);
   if(Math.max(0,-t,t-1)*len+Math.max(0,-k,k-1)*Math.hypot(rx,ry)<=err)return true
  }
 }
 return false
}
const instruments=['Pensel','Palettkniv','Finger'];
function drawLine(ctx,a,b,w,h,width,colour,tool){
 let ax=a[0]*w,ay=a[1]*h,bx=b[0]*w,by=b[1]*h,ang=Math.atan2(by-ay,bx-ax),sn=Math.sin(ang),cs=Math.cos(ang);
 function streak(shift,thick,c,alpha=1) {
  ctx.globalAlpha=alpha;ctx.strokeStyle=c;ctx.lineWidth=thick;ctx.beginPath();
  const dx=sn*shift,dy=-cs*shift;
  ctx.moveTo(ax+dx,ay+dy);ctx.lineTo(bx+dx,by+dy);ctx.stroke()
 }
 ctx.lineCap=tool===1?'square':'round';
 streak(-width*.065,width*1.1,'#573822',.32);
 streak(0,width,colour,tool===2?.62:.98);
 if(tool!==2){
  for(let i=0;i<8;i++){let offset=(i/8-.5)*width;
  streak(offset,Math.max(.4,width*.046),i%3===0?'#52331b':'#f8f4e3',i%4===0?.34:.19)}
  streak(.35*width,width*.09,'#fffae7',.56)
 }else streak(.21*width,width*.33,'#f9e4c4',.16);
 ctx.globalAlpha=1;
}
const extents=lines=>{
 const points=lines.flat(),xs=points.map(p=>p[0]*innerWidth),ys=points.map(p=>p[1]*innerHeight);
 return {w:Math.max(...xs)-Math.min(...xs),h:Math.max(...ys)-Math.min(...ys),n:points.length}
}
export function identify(lines,tag){
 const {w,h,n}=extents(lines);
 if(n<2||Math.max(w,h)<16)return {error:'Håll kvar och dra ett längre streck.'};
 const bright=[];let gold=0,blue=0,circles=0,span=0,heat=0;
 for(const l of lines){
  if(l.length<2)continue;
  const {w:a,h:b}=extents([l]); if(Math.max(a,b)<8)continue;
  const col=l[0][3], idx=colors.indexOf(col);
  let length=0;for(let i=1;i<l.length;i++)length+=Math.hypot((l[i][0]-l[i-1][0])*innerWidth,(l[i][1]-l[i-1][1])*innerHeight);
  const gap=Math.hypot((l[0][0]-l.at(-1)[0])*innerWidth,(l[0][1]-l.at(-1)[1])*innerHeight);
  const loop=Math.min(a,b)>13&&gap<Math.min(length*.24,Math.max(16,Math.min(a,b)*.51))&&length>Math.max(a,b)*1.84;
  if(loop)circles++;
  if(idx===0){gold++;if(loop)heat++}
  if(idx>=0&&idx<2)bright.push(l);
  if(idx===2||idx===3){blue++;span=Math.max(span,a)}
 }
 if(tag==='light'&&!heat&&gold>=3){
  // A closed outline may also be made out of separate straight strokes.
  const paths=lines.filter(l=>l.length>=2&&l[0][3]===colors[0]);
  const dist=(a,b)=>Math.hypot((a[0]-b[0])*innerWidth,(a[1]-b[1])*innerHeight);
  for(let i=0;i<paths.length-2&&!heat;i++){
    const run=paths.slice(i),{w,h}=extents(run),tol=Math.min(48,.45*Math.min(w,h));
    if(Math.min(w,h)>24&&run.every((l,j)=>dist(l.at(-1),run[(j+1)%run.length][0])<tol))heat++
  }
 }
 if(tag==='light'&&!heat)return {error:gold?'Måla en ny ögla som slutar där den började.':'Välj solgult längst till vänster och måla en ögla.'};
 if(tag==='wind'&&span<Math.min(innerWidth*.29,174))return {error:blue?'Låt det blå strecket nå längre i sidled.':'Välj en av de blå färgerna och dra från vänster till höger.'};
 if(tag==='star'){
  if(!bright.length)return {error:'Välj pärlemor eller solgult.'};
  if(bright.length===1)return {error:'Måla ett ljust streck tvärs över det första.',partial:true};
  if(!bright.some((l,i)=>bright.slice(0,i).some(p=>cross(l,p))))return {error:'Måla ett nytt streck som korsar ett av de andra.'}
 }
 const kind=tag==='wind'?'wind':tag!=='free'?'sun':circles?'sun':h>w*1.45?'cypress':w>h*1.4?'wind':'ink';
 return {kind,color:tag==='light'?colors[0]:tag==='wind'?colors[2]:tag==='star'?colors[1]:lines.filter(a=>a.length>1).at(-1)?.[0][3]||colors[0]}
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
#art #brushReplay svg{width:18px;height:18px}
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
`;
// Restrict the overlay to the free space left by the actual painted
// heading and palette, including when a line wraps on a narrow phone.
export function guideBounds(w,top,bottom){
 const h=Math.min(422,Math.max(0,bottom-top-8));
 return {width:Math.min(760,w-16),height:h,top:(top+bottom-h)*.5}
}
function demonstration(overlay){
 const g=overlay.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let frame;
 function hide(){cancelAnimationFrame(frame);frame=0;overlay.hidden=true}
 function show(tag){
  hide();if(tag==='free'||el('art').hidden)return;
  const b=guideBounds(innerWidth,el('paintHead').getBoundingClientRect().bottom,el('rack').getBoundingClientRect().top);
  const w=b.width,h=b.height,d=Math.min(devicePixelRatio,1.7);
  if(h<45)return;
  overlay.width=Math.round(w*d);overlay.height=Math.round(h*d);
  Object.assign(overlay.style,{width:w+'px',height:h+'px',top:b.top+'px'});
  g.setTransform(d,0,0,d,0,0);overlay.hidden=false;
  const paths=brushExample(tag,w,h),ink=colors[studies[tag].ink],started=performance.now();
  function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()}
  let previous=-Infinity;
  function paint(now){
   if(el('art').hidden||overlay.hidden||!el('signature').hidden){hide();return}
   const still=reduce.matches;
   if(!still&&now-previous<31){frame=requestAnimationFrame(paint);return}
   previous=now;
   const tick=still?1:((now-started)%3900)/3900;
   g.clearRect(0,0,w,h);
   const brushSize=clamp(h*.05,6,13);
   for(const [index,path] of paths.entries()){
    const progress=still?1:clamp((tick-.1-index*.38)* (paths.length===1?1.54:3.37));
    const first=path[0],x=first[0]*w,y=first[1]*h;
    // A soft field of blue behind the strokes keeps the guide visible
    // against moonlight and the warm windows of the village.
    if(index===0){
      g.save();g.translate(w*.5,h*.5);
      const rx=tag==='wind'?w*.49:Math.min(w*.49,h*.51);
      g.scale(rx,h*.5);
      const inkWash=g.createRadialGradient(0,0,.05,0,0,1);
      inkWash.addColorStop(0,'#06162b63');inkWash.addColorStop(.64,'#05132488');inkWash.addColorStop(1,'#0c182900');
      dot(0,0,1,inkWash);g.restore()
    }
    g.save();
    g.beginPath();g.lineCap='round';g.lineJoin='round';
    for(const p of path)g.lineTo(p[0]*w,p[1]*h);
    g.strokeStyle='#04142b82';g.lineWidth=brushSize+4;g.stroke();
    g.setLineDash([3,8]);g.lineWidth=2.3;g.strokeStyle='#fff4c9d6';g.stroke();g.restore();
    // Thin, broken filaments and a warm underpainting keep the guide
    // visually distinct from the visitor's opaque, persistent paint.
    const n=Math.floor((path.length-1)*progress);
    for(let i=1;i<=n;i++){
     const a=path[i-1],p=path[i];
     const weight=brushSize*(.66+.23*Math.sin(13*i/path.length)+.09*Math.sin(3.21*i));
     g.beginPath();g.moveTo(a[0]*w,a[1]*h);g.lineTo(p[0]*w,p[1]*h);
     g.lineCap='round';g.lineWidth=weight;g.strokeStyle=ink+'8c';g.stroke();
     g.beginPath();g.moveTo(a[0]*w,a[1]*h-2);g.lineTo(p[0]*w,p[1]*h-2);
     g.lineWidth=1.6;g.strokeStyle='#fff8cdaa';g.stroke()
    }
    const r=clamp(brushSize*.8,6,10);
    dot(x,y,r+3,'#08132bcc');dot(x,y,r+1,'#fff6d8');dot(x,y,r-1,'#1f283c');dot(x,y,r*.58,ink);
    if(progress>0&&progress<1){
      const p=path[n],sx=p[0]*w,sy=p[1]*h;
      const aura=g.createRadialGradient(sx,sy,1,sx,sy,23);
      aura.addColorStop(0,ink+'cc');aura.addColorStop(1,ink+'00');dot(sx,sy,23,aura);
      dot(sx,sy,r*.7,'#fff8df');
      // Tangential flicks of thick white paint break the leading edge.
      for(let j=0;j<3;j++){
       const prev=path[Math.max(0,n-j-2)],px=prev[0]*w,py=prev[1]*h;
       const a=Math.atan2(sy-py,sx-px),d=(j-1)*5;
       g.beginPath();g.strokeStyle=j?'#fff5cdcc':ink;g.lineWidth=j?1.5:2.8;
       g.moveTo(px+Math.sin(a)*d,py-Math.cos(a)*d);
       g.lineTo(sx+Math.sin(a)*d*.6,sy-Math.cos(a)*d*.6);g.stroke()
      }
    }
   }
   if(!still)frame=requestAnimationFrame(paint)
  }
  paint(started);
 }
 return {show,hide}
}
export function initPainting({state,onFinish,onCancel,bristle}){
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
 const legend=add(el('rack'),'div','brushLegend'),selected=add(legend,'div','brushColour');
 const replay=add(legend,'button','brushReplay');
 replay.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 10a8.6 8.6 0 1 1 1.6 7M4 4v6h6M10 8l6 4-6 4z"/></svg> Visa igen';
 const options=add(el('rack'),'div','brushOptions');options.append(palette,el('tools'));
 const caption=add(signature,'div','sigCaption');
 signature.prepend(caption);caption.appendChild(el('sigLabel'));
 const sigTitle=add(caption,'div','sigTitle'),sigHint=add(caption,'div','sigHint','brushHint');
 signature.setAttribute('role','dialog');signature.setAttribute('aria-modal','true');
 signature.setAttribute('aria-labelledby','sigTitle');signature.setAttribute('aria-describedby','sigHint');
 let tag,study,lines=[],mark=[],colour=0,tool=0,active=null,last=0,pointer=null,can=false;
 function refresh(){
  ctx.clearRect(0,0,innerWidth,innerHeight);
  for(const path of lines)for(let i=1;i<path.length;i++){
    const pt=path[i];drawLine(ctx,path[i-1],pt,innerWidth,innerHeight,pt[2],pt[3],pt[4])
  }
 }
 function assess(){
  const check=identify(lines,tag),valid=!!check.kind;
  const wrong=study.colors&&!study.colors.includes(colour);
  el('purpose').textContent=study.place;
  el('direction').textContent=valid?study.ok:study.prompt;
  if(valid)hint.textContent=tag==='free'?'Fortsätt måla eller välj Signera.':'Välj Signera för att '+study.give+'.';
  else if(wrong)hint.textContent=tag==='light'?'Välj solgult längst till vänster på paletten.':tag==='wind'?'Välj isblått eller kobolt på paletten.':'Välj solgult eller pärlemor på paletten.';
  else if(lines.length>=25)hint.textContent='Duken är full. Välj Ångra för att få plats.';
  else {
    const hasPigment=tag==='free'||lines.some(line=>study.colors.includes(colors.indexOf(line[0][3])));
    hint.textContent=lines.length&&hasPigment?check.error:study.how
  }
  el('finish').disabled=!valid;el('undo').disabled=!lines.length;
  replay.hidden=tag==='free'||valid;
  Array.from(palette.children).forEach((b,j)=>b.classList.toggle('suggest',!!wrong&&!valid&&j===study.ink));
  if(valid||wrong)demo.hide()
 }
 function opening(){
  pick(tag==='free'?colour:study.ink);
  if(!el('finish').disabled)return;
  hint.textContent=study.how;
  demo.show(tag)
 }
 function resize(){
  const d=Math.min(1.7,devicePixelRatio);screen.width=Math.round(innerWidth*d);screen.height=Math.round(innerHeight*d);ctx.setTransform(d,0,0,d,0,0);
  refresh();assess();
  if(signature.hidden&&study.colors?.includes(colour)&&(!lines.length||!overlay.hidden))demo.show(tag)
 }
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
 function pick(i){
  colour=i;
  selected.textContent=names[i];selected.style.setProperty('--inkColour',colors[i]);
  Array.from(palette.children).forEach((b,j)=>{b.classList.toggle('selected',i===j);b.setAttribute('aria-pressed',String(i===j))});
  assess()
 }
 colors.forEach((v,i)=>{
  const b=add(palette,'button','','swatch');b.style.setProperty('--color',v);b.setAttribute('aria-label',names[i]);b.title=names[i];
  b.onclick=()=>{
   if(pointer!==null)return;
   pick(i);
   if(!el('finish').disabled||tag==='free')return;
   if(!study.colors.includes(i))demo.hide();
   else if(!lines.length||!overlay.hidden)demo.show(tag)
  }
 });
 replay.onclick=()=>{if(pointer===null)opening()};
 el('implement').onclick=()=>{if(pointer!==null)return;tool=(tool+1)%3;el('implement').textContent=instruments[tool]};
 el('undo').onclick=()=>{
  if(pointer!==null)return;
  lines.pop();refresh();assess();
  if(!lines.length)opening()
 };
 function signing(open){
   signature.hidden=!open;
   for(const node of [el('rack'),el('cancel'),el('paintHead'),screen])node.inert=open;
   if(open){
    demo.hide();
    mark=state.mark?structuredClone(state.mark):[];
    el('sigLabel').textContent=study.place;
    sigTitle.textContent='';showMark()
   }
 }
 el('cancel').onclick=()=>{if(can){can=false;demo.hide();onCancel()}};
 const finite=n=>Math.round(n*10000)/10000;
 function connect(panel,sig){
  const pt=e=>{const r=panel.getBoundingClientRect();return [finite(clamp((e.clientX-r.left)/r.width)),finite(clamp((e.clientY-r.top)/r.height))]};
  panel.onpointerdown=e=>{
   if(pointer!==null||!can||art.hidden||sig===signature.hidden||e.button!==0)return;
   e.preventDefault();
   if(!sig&&lines.length>=25){
    hint.textContent=el('finish').disabled?'Duken är full. Välj Ångra för att få plats.':'Duken är full. Signera eller ångra ett drag.';return
   }
   panel.setPointerCapture(e.pointerId);pointer=e.pointerId;last=performance.now();demo.hide();
   if(sig){if(mark.length>=9)mark.shift();active=[pt(e)];mark.push(active)}
   else {
    active=[[...pt(e),12,colors[colour],tool]];lines.push(active);
    el('finish').disabled=el('undo').disabled=true;
    if(tag==='light'&&colour===0){
     hint.textContent='För penseln tillbaka till startpunkten.';
     // Leave a dab at the actual starting point as the guide dissolves.
     // A tap alone is erased and never counts as a completed stroke.
     ctx.beginPath();ctx.fillStyle=colors[0];ctx.arc(active[0][0]*innerWidth,active[0][1]*innerHeight,6,0,Math.PI*2);ctx.fill()
    }
    else if(study.colors?.includes(colour))hint.textContent=study.how
   }
  };
  panel.onpointermove=e=>{
   if(e.pointerId!==pointer||!active||!panel.hasPointerCapture(e.pointerId))return;
   const a=active.at(-1),q=pt(e),dist=Math.hypot((q[0]-a[0])*panel.clientWidth,(q[1]-a[1])*panel.clientHeight);
   if(dist<2)return;
   // Do not truncate a slow loop before the player reaches the starting
   // point. Retain the newest half at full resolution and thin the rest.
   if(active.length>=350)active.splice(0,174,...active.slice(0,174).filter((_,i)=>!(i%2)));
   if(sig){active.push(q);showMark(true);return}
   const now=performance.now(),velocity=dist/Math.max(3,now-last);last=now;
   const width=Math.round(clamp(16/(.84+.54*velocity),4,18)*[1,1.52,1.84][tool]);
   const b=[...q,width,colors[colour],tool];active.push(b);
   drawLine(ctx,a,b,innerWidth,innerHeight,width,b[3],tool);bristle(velocity,tool)
  };
  function end(e){
   if(pointer!==e.pointerId||!active)return;
   const tapped=active.length===1;
   if(tapped)(sig?mark:lines).pop();
   pointer=null;active=null;
   if(sig)showMark();
   else {
    if(tapped)refresh();
    assess();
    if(tapped&&!lines.length&&(!study.colors||study.colors.includes(colour))){hint.textContent='Håll kvar och dra med fingret eller musen.';demo.show(tag)}
   }
  }
  panel.onpointerup=e=>{panel.onpointermove(e);end(e)};
  panel.onlostpointercapture=panel.onpointercancel=end;
 }
 connect(screen,false);connect(sign,true);
 el('finish').onclick=()=>{
  if(pointer!==null||!can)return;
  if(identify(lines,tag).error){assess();return}
  signing(true)
 };
 el('clear').onclick=()=>{if(pointer===null){mark=[];showMark()}};
 el('back').onclick=()=>{pointer=null;active=null;signing(false);assess()};
 el('confirm').onclick=()=>{
  if(!can||pointer!==null||signature.hidden||!mark.some(l=>l.length>1))return;
  const check=identify(lines,tag);if(check.error){signing(false);assess();return}
  can=false;signing(false);demo.hide();
  const ratio=innerWidth/innerHeight;
  const knots=lines.filter(l=>l.length>1).map(l=>l.filter((p,i)=>i%Math.max(1,Math.floor(l.length/80))===0||i===l.length-1).map(p=>[finite(p[0]*ratio),p[1],p[2],p[3]]));
  onFinish({tag,...check,knots,mark})
 };
 window.addEventListener('resize',()=>{if(can&&!art.hidden)resize()});
 return mode=>{
  can=true;tag=mode;study=studies[mode];lines=[];tool=0;pointer=null;active=null;
  el('implement').textContent=instruments[0];
  signing(false);pick(study.ink);resize()
 }
}
