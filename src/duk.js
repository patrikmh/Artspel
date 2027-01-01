// Canvas and paint. Every menu, every spoken line and the book itself are
// made of the same things: raw linen, and strokes from a broad, dry brush.
// The shapes never change. Each painting brings its own colours.
function dry(seed,rows=24){
 // One pull of a hog-hair brush: every bristle starts and stops on its own.
 const r=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
 let d='';
 for(let i=0;i<rows;i++){
  const mid=1-Math.abs(i/(rows-1)-.5)*2,y=3+i*(74/(rows-1)),a=1+(5+9*r())*(1-mid)**2+7*r()**3,b=399-(8+16*r())*(1-mid)-26*r()**3,w=1.4*(r()-.5);
  d+=`M${a.toFixed(1)} ${(y+w).toFixed(1)}Q200 ${(y-w*1.5).toFixed(1)} ${b.toFixed(1)} ${(y+w*.6).toFixed(1)}`
 }
 return svg(400,80,`<path d="${d}" stroke="#000" stroke-width="4.6" stroke-linecap="round" fill="none"/>`)
}
const svg=(w,h,body)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${body}</svg>`)}")`;
function cut(seed,sides='trbl'){
 // Where the scissors went: nearly straight, with a thread here and there.
 const r=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296,p=[],n=60;
 const off=(side,k)=>sides.includes(side)?k*(r()**3*7+.8*r()):0;
 for(let i=0;i<n;i++)p.push([1000*i/n,off('t',1)]);
 for(let i=0;i<n;i++)p.push([1000-off('r',.6),600*i/n]);
 for(let i=0;i<n;i++)p.push([1000-1000*i/n,600-off('b',1)]);
 for(let i=0;i<n;i++)p.push([off('l',.6),600-600*i/n]);
 return svg(1000,600,`<path d="M${p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}Z"/>`)
}
function weave(){
 // A tile of linen, thread over thread.
 const c=document.createElement('canvas'),n=c.width=c.height=192,g=c.getContext('2d');let seed=811;
 const r=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
 g.fillStyle='#efe3c6';g.fillRect(0,0,n,n);
 for(const across of [0,1])for(let i=0;i<n;i+=3){
  const v=r(),w=1.1+r()*1.1;g.fillStyle=v>.5?`rgba(255,251,235,${.06+.12*r()})`:`rgba(122,94,56,${.025+.05*r()})`;
  if(across)g.fillRect(0,i,n,w);else g.fillRect(i,0,w,n);
  for(let k=0;k<n;k+=6)if((i/3+k/6)%2<1){g.fillStyle='rgba(110,82,48,.055)';across?g.fillRect(k,i,3,2):g.fillRect(i,k,2,3)}
 }
 for(let i=0;i<26;i++){g.fillStyle=`rgba(120,92,58,${.06+.06*r()})`;g.fillRect(r()*n,r()*n,4+r()*9,1.4)}
 return `url(${c.toDataURL('image/png')})`
}
export const style=`
:root{--p1:#1f4fa3;--p2:#f4bb3a;--onp1:#fffaf0;--deep:#1c2747;--read:1;--body:Georgia,"Noto Serif","Times New Roman",serif}
body[data-world="0"]{--p1:#7c2f2c;--p2:#dba63f;--deep:#33201f}
body[data-world="2"]{--p1:#23564e;--p2:#eaa0b4;--deep:#1f3a3c}
body[data-world="3"]{--p1:#8a3a28;--p2:#a9c0c4;--deep:#2c2a24}
body[data-world="4"]{--p1:#a51a12;--p2:#f2c71c;--deep:#1b2350}
body[data-world="5"]{--p1:#784012;--p2:#7fb2cf;--deep:#33231c}
/* A brushstroke to press on. */
.gold,.thin,#dialogue #next,#answers button,body #act,.tab.chosen{position:relative;isolation:isolate;border:0;border-radius:0;background:none!important;box-shadow:none;outline-offset:4px;font-family:var(--body);font-weight:600;letter-spacing:0;text-shadow:none}
.gold::before,.thin::before,#dialogue #next::before,#answers button::before,body #act::before,.tab.chosen::before{content:'';position:absolute;inset:-2px -7px;z-index:-1;
 background:repeating-linear-gradient(178.6deg,#fff0 0 3px,#ffffff26 4px 5px,#0000 6px 8px,#0000001a 9px 10px),var(--dab,var(--p2));-webkit-mask:var(--strokeA) 0 0/100% 100% no-repeat;mask:var(--strokeA) 0 0/100% 100% no-repeat;transition:transform .18s ease-out,filter .18s}
.gold{--dab:var(--p2);color:#171c2e;min-height:50px;font-size:calc(19px*var(--read));padding:9px 26px 10px}
.thin{--dab:color-mix(in srgb,var(--p1) 20%,#f6ecd4);color:var(--deep);min-height:46px;font-size:calc(16px*var(--read));padding:8px 18px}
.thin::before{-webkit-mask-image:var(--strokeB);mask-image:var(--strokeB)}
#art .thin{--dab:#24375a;color:#fff6df}
@media(hover:hover){:is(.gold,.thin,#answers button,#dialogue #next,#act):hover::before{filter:saturate(1.25) brightness(1.07);transform:scaleX(1.03)}}
:is(.gold,.thin,#answers button,#dialogue #next,#act):active::before{transform:scale(.97)}
button:disabled::before{filter:saturate(.3)}

/* A sheet of linen, cut by hand. */
.veil{background:#070c18b3;backdrop-filter:blur(7px)}
#panel{filter:none}
#sheet{width:min(94%,620px);max-height:94%;border:0;color:var(--deep);background:var(--linen);box-shadow:none;-webkit-mask:var(--cut) 0 0/100% 100% no-repeat;mask:var(--cut) 0 0/100% 100% no-repeat;scrollbar-color:var(--p1) transparent}
#page{padding:clamp(18px,3.4vw,34px) clamp(22px,4vw,42px);gap:14px}
#page h2{position:relative;isolation:isolate;color:var(--onp1);font-size:calc(clamp(30px,4.6vw,42px)*(.6 + .4*var(--read)));padding:3px 34px 10px;letter-spacing:-.02em}
#page h2::before{content:'';position:absolute;inset:-1px -12px;z-index:-1;background:repeating-linear-gradient(178.8deg,#0000 0 4px,#ffffff1f 5px 6px,#0000 7px 10px,#00000024 11px 12px),var(--p1);-webkit-mask:var(--strokeC) 0 0/100% 100% no-repeat;mask:var(--strokeC) 0 0/100% 100% no-repeat}
#page>.small{display:none}
#page p{color:var(--deep);font:500 calc(17px*var(--read))/1.45 var(--body);text-wrap:pretty;max-width:34em}
#page .small{color:var(--p1);font-weight:700}
#leave{color:var(--deep);background:none;backdrop-filter:none;position:sticky;float:right;top:8px;right:0;margin:8px 10px -54px 0}
#leave:hover{background:#0000000f}
#sheet:has(.rest),#sheet:has(.prefs){width:min(96%,880px)}
.rest{width:100%;display:grid;grid-template-columns:1fr;gap:18px}
.rest .aim{display:flex;flex-direction:column;align-items:flex-start;gap:9px;text-align:left}
.rest .aim h2{font-size:calc(clamp(27px,3.6vw,38px)*(.6 + .4*var(--read)));margin-left:8px;padding-inline:14px 22px;text-wrap:balance}
.rest .aim .gold{min-width:180px;margin:6px 0 0 8px;font-size:calc(21px*var(--read))}
.rest .ways{padding-right:26px;display:grid;grid-template-columns:1fr 1fr;gap:14px 22px;align-content:center}
#page .rest .ways button:last-child:nth-child(odd){grid-column:1/-1}
#journal #shut{background:none!important;backdrop-filter:none}
@media(max-width:619px){.rest .ways{padding-right:0}.rest .aim{padding-top:34px}}
#page .rest .ways button{white-space:nowrap;padding-inline:13px;display:flex;align-items:center;gap:12px;min-width:0;min-height:54px;text-align:left;font-size:calc(17px*var(--read))}
.rest .ways svg{flex:none;width:26px;height:26px;color:var(--p1)}
.rest .more{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px 22px;justify-content:center;border-top:2px solid color-mix(in srgb,var(--p1) 30%,transparent);padding-top:8px}
.rest .more button{font:600 calc(15px*var(--read))/1.2 var(--body);color:var(--p1);text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px;padding:0 4px}
@media(min-width:620px){.rest{grid-template-columns:1.05fr 1fr;gap:12px 34px;align-items:center}}
.prefs{width:100%;display:grid;grid-template-columns:minmax(0,1fr);gap:6px 40px;text-align:left}
@media(min-width:620px){.prefs{grid-template-columns:repeat(2,minmax(0,1fr))}}
.prefs h3{grid-column:1/-1;font-size:calc(23px*(.6 + .4*var(--read)));color:var(--p1);margin-top:8px;border-bottom:2px solid color-mix(in srgb,var(--p1) 28%,transparent);padding-bottom:3px}
.prefs .line{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:50px;font:500 calc(16px*var(--read))/1.25 var(--body)}
.prefs .line>span{flex:1}
.prefs input[type=range]{-webkit-appearance:none;appearance:none;width:min(46%,190px);height:40px;background:none;cursor:pointer}
.prefs input[type=range]::-webkit-slider-runnable-track{height:13px;background:linear-gradient(90deg,var(--p1) var(--fill,50%),color-mix(in srgb,var(--p1) 22%,#f6ecd4) 0);-webkit-mask:var(--strokeB) 0 0/100% 100%}
.prefs input[type=range]::-moz-range-track{height:10px;background:linear-gradient(90deg,var(--p1) var(--fill,50%),color-mix(in srgb,var(--p1) 22%,#f6ecd4) 0)}
.prefs input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-7px;border-radius:52% 48% 55% 45%;background:radial-gradient(circle at 34% 30%,#fff9,#0000 45%),var(--p2);border:2px solid var(--deep)}
.prefs input[type=range]::-moz-range-thumb{width:23px;height:23px;border-radius:52% 48% 55% 45%;background:var(--p2);border:2px solid var(--deep)}
.prefs .pick{display:flex;gap:9px}
#page .prefs .pick button{min-width:0;min-height:44px;padding:4px 10px;font-size:15px}
.prefs .pick [aria-pressed=true]{--dab:var(--p1);color:var(--onp1)}
.prefs .foot{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:12px 20px;justify-content:center;margin-top:12px}

/* What people say. The face keeps the picture, the words keep to the hem. */
#dialogue{background:linear-gradient(transparent 62%,#050a16a8)!important;align-items:flex-end!important;justify-content:center!important;cursor:pointer}
#dialogue #lines{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;align-content:center;gap:0 clamp(12px,2vw,24px);width:100%!important;max-width:none;max-height:72%!important;margin:0!important;overflow-y:auto;touch-action:pan-y;border:0!important;border-radius:0!important;
 padding:clamp(13px,2.6vh,22px) max(var(--r),calc(50vw - 520px)) max(12px,env(safe-area-inset-bottom)) max(var(--l),calc(50vw - 520px))!important;text-align:left;background:var(--linen)!important;text-shadow:none;-webkit-mask:var(--cutTop) 0 0/100% 100% no-repeat;mask:var(--cutTop) 0 0/100% 100% no-repeat}
#dialogue #likeness{width:clamp(78px,21vh,124px);height:clamp(78px,21vh,124px);margin-block:-2px;grid-row:1/span 2;align-self:center;-webkit-mask:var(--blot) 0 0/100% 100%;mask:var(--blot) 0 0/100% 100%}
#dialogue #quote:nth-child(n){grid-row:1/span 2}#dialogue.nameless #quote:nth-child(n){grid-row:2}
#dialogue #speaker{grid-column:2;color:var(--p1);background:none!important;font:700 calc(14px*var(--read))/1.2 var(--body);letter-spacing:.02em;text-transform:none;padding:0;margin:0;width:auto}
#dialogue:not(.nameless) #speaker{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#dialogue #quote{grid-column:2;margin:0!important;max-width:38em;color:var(--deep)!important;font:500 calc(clamp(18px,min(2.3vw,4.6vh),25px)*var(--read))/1.32 var(--body)!important;text-shadow:none;text-wrap:pretty}
#dialogue #translation{grid-column:2;color:var(--deep)!important;font:500 calc(clamp(18px,min(2.3vw,4.6vh),25px)*var(--read))/1.32 var(--body)!important;text-wrap:pretty}
#dialogue #translation:empty{display:none}
#dialogue #next{grid-column:3;grid-row:1/span 2;align-self:center;min-width:46px;min-height:46px;margin:0;padding:6px 12px;color:#171c2e;font:700 calc(17px*var(--read))/1.15 var(--body);--dab:var(--p2);max-width:min(250px,30vw)}
#dialogue #next.more{font-size:0;padding:0;--dab:color-mix(in srgb,var(--p1) 22%,#f6ecd4)}
#dialogue #next.more::after{content:'';width:0;height:0;border:8px solid transparent;border-left:12px solid var(--p1);margin-left:9px;display:inline-block;vertical-align:middle}
#dialogue #keepLetter{grid-column:1/-1;justify-self:center;margin:10px 0 0}
#dialogue.mine #lines{grid-template-columns:auto minmax(0,1fr) auto}
#dialogue.mine #quote{font-style:italic!important}
#answers{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 24px;margin-top:12px;padding:0 6px}
#answers[data-count="2"]{grid-template-columns:repeat(2,minmax(0,1fr))}#answers[data-count="4"]{grid-template-columns:repeat(4,minmax(0,1fr))}
#answers button{--dab:var(--p1);display:block;min-height:52px;padding:8px 14px 9px;text-align:center;color:var(--onp1);font:600 calc(clamp(15.5px,2.2vh,19px)*var(--read))/1.22 var(--body)}
#answers button:nth-child(2)::before{-webkit-mask-image:var(--strokeB);mask-image:var(--strokeB)}#answers button:nth-child(3)::before{-webkit-mask-image:var(--strokeC);mask-image:var(--strokeC)}
#answers button i{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#answers button.leave{--dab:color-mix(in srgb,var(--p1) 26%,#f6ecd4);color:var(--deep)}
@media(max-aspect-ratio:1/1){#answers,#answers[data-count="2"],#answers[data-count="4"]{grid-template-columns:1fr;gap:11px}#dialogue #next:not(.more){grid-column:1/-1;grid-row:auto;justify-self:center;margin-top:12px;max-width:none}}

/* On the picture while walking: the goal and the brush. */
#act{--dab:var(--p2);color:#171c2e!important;font:700 calc(19px*var(--read))/1.2 var(--body)!important;padding:9px 24px 11px;min-height:50px;filter:drop-shadow(0 3px 9px #02071599)}
#act kbd{color:#171c2e;border-color:#171c2e88}
#book,#collection,#mapButton{display:none!important}
#pathButton{isolation:isolate;background:none!important;color:var(--deep);text-shadow:none;padding:7px 26px 9px!important;filter:drop-shadow(0 2px 8px #02071580)}
#pathButton::before{content:'';position:absolute;inset:-1px -4px;z-index:-1;background:var(--linen);-webkit-mask:var(--strokeC) 0 0/100% 100% no-repeat;mask:var(--strokeC) 0 0/100% 100% no-repeat}
#pathTitle{font-size:calc(clamp(19px,2vw,24px)*(.6 + .4*var(--read)))!important;font-weight:600!important;font-style:normal!important}
.pathDetails{color:var(--p1);font:600 calc(14px*var(--read))/1.35 var(--body)}.pathDetails svg{filter:none}#pathRange{color:var(--deep);font-weight:500}
#pathCargo{color:var(--deep);font:500 calc(13.5px*var(--read))/1.3 var(--body)}
#corner,#pathButton,#eyes,.top{transition:opacity .6s}
.strolling :is(#corner,#pathButton,#eyes){opacity:0;pointer-events:none!important}.strolling .top{opacity:.4}
body:not(.pausing) #eyes{opacity:0;pointer-events:none!important}
body.remember #eyes{opacity:.3;pointer-events:auto!important}
/* One place for every small word: a thought, a piece of advice, a name. */
body #note,body #caption,body #location{display:block!important;position:absolute;left:50%;right:auto;top:calc(var(--t) + 76px)!important;bottom:auto!important;transform:translateX(-50%);width:max-content;max-width:min(560px,74vw);padding:8px 22px 9px;isolation:isolate;border:0;border-radius:0;box-shadow:none;background:none!important;color:var(--deep);text-align:center;text-shadow:none;letter-spacing:0;text-transform:none;white-space:normal;
 font:500 calc(clamp(16px,2.1vw,20px)*var(--read))/1.3 var(--body);filter:drop-shadow(0 2px 7px #02071580)}
body #note::before,body #caption::before,body #location::before{content:'';position:absolute;inset:0 -6px;z-index:-1;background:linear-gradient(90deg,var(--mark,var(--p2)) 0 9px,#0000 9px),var(--linen);-webkit-mask:var(--strokeA) 0 0/100% 100% no-repeat;mask:var(--strokeA) 0 0/100% 100% no-repeat}
body #caption{--mark:#b3262c;font-style:italic;z-index:4;text-wrap:balance}body #location{--mark:var(--p1);font-weight:700}
body #note:empty,body #caption:empty,body #location:empty{visibility:hidden}
body.saying #note,body.saying #location,body.noting #location{opacity:0!important}
body.strolling :is(#note,#caption,#location){top:calc(var(--t) + 6px)!important}
@media(max-width:665px){body #note,body #caption,body #location{top:calc(var(--t) + 136px)!important;max-width:88vw}body.strolling :is(#note,#caption,#location){top:calc(var(--t) + 56px)!important}}
body:is(.still,.remember) :is(#note,#location){visibility:hidden}
/* Thumbs the other way round. */
.lefthand #joystick{left:auto;right:var(--r)}.lefthand #eyes{right:auto;left:var(--l)}.lefthand #loupe{right:auto;left:var(--l)}
@media (pointer:coarse),(max-width:780px){.lefthand #go{padding-left:0;padding-right:56px}}
.calm *{animation:none!important;transition:none!important}

#art .brushHint,#art #brushLegend,#art #lift,#art #brushReplay{font-family:var(--body)!important}
/* The first page: a name and a way in. */
#cover #begin{color:#171c2e;outline:0;min-width:210px;font-size:24px}
#cover .edge{justify-content:flex-end}
`;
export function stretchCanvas(){
 const r=document.documentElement.style;
 r.setProperty('--strokeA',dry(3));r.setProperty('--strokeB',dry(77,21));r.setProperty('--strokeC',dry(5021,27));
 r.setProperty('--cut',cut(19));r.setProperty('--cutTop',cut(7,'t'));
 r.setProperty('--blot',svg(100,100,'<path d="M8 14Q22 3 47 6T91 9Q99 30 95 52T93 92Q70 99 50 95T7 92Q1 70 5 48T8 14Z"/>'));
 r.setProperty('--linen',weave());
 const css=document.createElement('style');css.textContent=style;document.head.append(css)
}
