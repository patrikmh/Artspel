// How each player wants to see, hear and steer. Kept apart from the journey,
// so that starting over never changes how large the letters are.
const store='efterbild-prefs';
export const defaults={text:1,captions:true,look:1,left:false,quality:'auto',calm:false};
export const prefs={...defaults};
const valid={text:v=>[0,1,2].includes(v),captions:v=>typeof v==='boolean',look:v=>Number.isFinite(v)&&v>=.4&&v<=2,left:v=>typeof v==='boolean',
 quality:v=>['auto','high','light'].includes(v),calm:v=>typeof v==='boolean'};
export function readPrefs(raw){
 const out={...defaults};
 for(const k in valid)if(raw&&valid[k](raw[k]))out[k]=raw[k];
 return out
}
export function loadPrefs(){try{Object.assign(prefs,readPrefs(JSON.parse(localStorage.getItem(store))))}catch{}return prefs}
export function setPref(k,v){if(!valid[k]?.(v))return;prefs[k]=v;try{localStorage.setItem(store,JSON.stringify(prefs))}catch{}dress()}
export function dress(){
 const r=document.documentElement,b=document.body;
 r.style.setProperty('--read',[.9,1,1.22][prefs.text]);
 b.classList.toggle('lefthand',prefs.left);b.classList.toggle('calm',prefs.calm)
}

// The game asks the browser whether to hold still. Answer for the player too.
if(typeof window!=='undefined'&&window.matchMedia){
 const ask=window.matchMedia.bind(window);
 window.matchMedia=q=>{
  const real=ask(q);if(!/prefers-reduced-motion:\s*reduce/.test(q))return real;
  return new Proxy(real,{get(t,k){if(k==='matches')return t.matches||prefs.calm;const v=t[k];return typeof v==='function'?v.bind(t):v}})
 }
}
