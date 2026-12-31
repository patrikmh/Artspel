// How one page gives way to the next. What leaves is allowed to leave: a copy
// of it, with the same ink on it, goes on for a quarter of a second while the
// next one is already there. Words are written, not switched on.
export const css=`
:is(#dialogue,#panel,#journal,#art):not([hidden]){animation:come .34s ease-out both}
#dialogue:not([hidden]) #lines{animation:rise .52s cubic-bezier(.16,.84,.3,1) both}
#panel:not([hidden]) #sheet{animation:lay .46s cubic-bezier(.16,.84,.3,1) both}
#journal:not([hidden]) .notebook{animation:open .58s cubic-bezier(.16,.84,.3,1) both;transform-origin:50% 100%}
#hud:not([hidden]){animation:come .6s ease-out both}
#act:not([hidden]){animation:offer .38s cubic-bezier(.2,.9,.3,1.25) both}
.parting{pointer-events:none!important;animation:go .30s ease-in both!important}
.parting #lines{animation:sink .30s cubic-bezier(.5,0,.9,.5) both!important}
.parting #sheet{animation:lift .28s ease-in both!important}
.parting .notebook{animation:shut .32s ease-in both!important;transform-origin:50% 100%}
#quote .w{display:inline-block;white-space:pre;animation:ink .42s cubic-bezier(.2,.7,.3,1) both;animation-delay:calc(var(--i)*1ms)}
#speaker.anew{animation:said .40s ease-out both}
#answers button{animation:reply .44s cubic-bezier(.16,.84,.3,1) both;animation-delay:calc(var(--k,0)*70ms + 160ms)}
#folio>*{animation:leaf .36s ease-out both}
@keyframes come{from{opacity:0}}@keyframes go{to{opacity:0}}
@keyframes rise{from{opacity:0;translate:0 46px}}@keyframes sink{to{opacity:0;translate:0 34px}}
@keyframes lay{from{opacity:0;translate:0 22px;rotate:.5deg;scale:.985}}@keyframes lift{to{opacity:0;translate:0 -14px;scale:.99}}
@keyframes open{from{opacity:0;translate:0 60px;scale:.96;rotate:-.7deg}}@keyframes shut{to{opacity:0;translate:0 44px;scale:.975;rotate:.4deg}}
@keyframes offer{from{opacity:0;translate:0 12px;scale:.94}}@keyframes ink{from{opacity:0;translate:0 .26em;filter:blur(2px)}}
@keyframes said{from{opacity:0;translate:-12px 0}}@keyframes reply{from{opacity:0;translate:0 16px}}@keyframes leaf{from{opacity:0;translate:14px 0}}
@media(prefers-reduced-motion:reduce){#quote .w{animation:none!important}}
`;
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export function dressScreens(){const s=document.createElement('style');s.textContent=css;document.head.append(s)}
// A copy that goes on for a moment. Pictures on canvas are copied too.
export function part(el){
  if(!el||el.hidden||still()||document.hidden||!el.getBoundingClientRect().height)return;for(const o of document.querySelectorAll('.parting'))o.remove();
  const g=el.cloneNode(true),a=el.querySelectorAll('canvas'),b=g.querySelectorAll('canvas');a.forEach((c,i)=>{try{if(c.width*c.height<4e6)b[i].getContext('2d')?.drawImage(c,0,0)}catch{}});g.classList.add('parting');g.inert=true;g.setAttribute('aria-hidden','true');for(const q of g.querySelectorAll('audio,video,iframe'))q.remove();
  const from=[...el.querySelectorAll('*')],to=[...g.querySelectorAll('*')];document.body.append(g);from.forEach((q,i)=>{if(q.scrollTop&&to[i])to[i].scrollTop=q.scrollTop});g.addEventListener('animationend',e=>{if(e.target===g)g.remove()});setTimeout(()=>g.remove(),480);
}
// Word after word, quick enough that nobody has to wait for them.
export function write(el,text){
  el.replaceChildren();if(!text)return;if(still()){el.textContent=text;return}const w=text.split(/(\s+)/),n=w.length/2,pace=Math.min(34,620/Math.max(1,n));let i=0;
  for(const t of w){if(!t)continue;if(/^\s+$/.test(t)){el.append(t);continue}const s=document.createElement('span');s.className='w';s.style.setProperty('--i',Math.round(i++*pace));s.textContent=t;el.append(s)}
}
export function anew(el){el.classList.remove('anew');void el.offsetWidth;el.classList.add('anew')}
