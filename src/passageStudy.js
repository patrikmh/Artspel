// Passage between two real views of the garden. Each cell records the
// instant a bristle reaches it. Work at the scale of the strokes; the
// two paintings retain their own resolution and are never read back.
const {sin,cos,sqrt,min,max,round}=Math;
// Reuse a single turn for the finer ridges. Hundreds of thousands of
// per-pixel trigonometric calls make the first tick hitch on older phones.
const ring=Float32Array.from({length:2048},(_,i)=>sin(i*Math.PI/1024));
const phase=1024/Math.PI;
const axes={moment:[.5,.57,-.083],pont:[.5,.36,.016],roses:[.5,.43,-.19],table:[.5,.5,.122]};
export function bristles(w,h,id,returning=false){
 const [cx,cy,angle]=axes[id],field=new Uint8Array(w*h);
 const a=cos(angle),b=sin(angle),dir=returning?-1:1;
 const ink=new Float32Array(w*h);
 let lo=2,hi=-1;
 const scale=1/min(w,h);
 // Wide sweeps across the pond, split into smaller bunches of hairs.
 // A small bend over the length of the stroke joins neighbouring marks.
 const bend=Float32Array.from({length:w},(_,x)=>.014*sin(x*scale*8)+.004*cos(x*scale*19));
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
   const u=x/w-cx,v=y/h-cy;
   const across=(u*a+v*b)*dir;
   const grain=((y-cy*h)*a-(x-cx*w)*b)*scale+bend[x];
   const band=grain*16*phase,slip=across*phase;
   const ridges=.066*ring[(band*4.6+.79*slip)&2047]+.035*ring[(band*9.4-2*slip+512)&2047]
     +.021*ring[(band*35+slip*6)&2047]+.012*ring[(band*81+512)&2047];
   const d=across*.91,e=(v-u*b)*1.23;
   const sweep=sqrt(d*d+e*e)+across*.12+ridges;
   ink[k]=sweep;lo=min(lo,sweep);hi=max(hi,sweep);
 }
 // Discard the sparsest bristles at the corners so the centre of the
 // motion gets most of the available time, without an idle tail.
 const start=lo+.036,span=max(.01,hi-start-.117);
 for(let i=0;i<ink.length;i++)field[i]=min(255,max(0,round((ink[i]-start)*255/span)));
 return field
}

function layer(src,fromPrint=false){
 if(!src.width||!src.height)return null;
 const scale=min(1,Math.sqrt(1280000/(src.width*src.height)));
 const sheet=document.createElement('canvas');
 sheet.width=max(1,round(src.width*scale));sheet.height=max(1,round(src.height*scale));
 const g=sheet.getContext('2d');
 if(!g)return null;
 g.drawImage(src,0,0,sheet.width,sheet.height);
 // Leaving in the middle of an hour change should preserve both hours
 // in the proportions that were visible when the player left.
 const old=fromPrint&&document.querySelector('#stage .dissolve');
 if(old){
   g.globalAlpha=Number(getComputedStyle(old).opacity);
   g.drawImage(old,0,0,sheet.width,sheet.height);
   g.globalAlpha=1
 }
 return sheet
}

// Remove just the new interval of the swath from a retained frame.
// The 256-value transfer curve replaces a full-size RGBA copy per tick.
export function lift(curve,previous,current){
 const feather=65;
 for(let i=0;i<256;i++){
   const old=min(feather,max(0,i+feather-previous));
   const wet=min(feather,max(0,i+feather-current));
   curve[i]=old?round(255*wet/old):0
 }
}

export function studyPassage(reduced,sheet){
 let previous,inside,rendered,timer=0,raf=0,active,waiting=false;
 const printed=()=>document.querySelector('#impression.finished');
 function stop(){
   if(timer)clearTimeout(timer);
   if(raf)cancelAnimationFrame(raf);
   timer=raf=0;waiting=false;
   active?.frame.remove();active=null
 }
 function prepare(frame,id,returning){
   if(!frame){stop();return}
   // A quick return can interrupt the first brush stroke. Keep the
   // remaining wet paint, so the interrupted frame doesn't flicker.
   if(active)frame.getContext('2d').drawImage(active.frame,0,0,frame.width,frame.height);
   stop();
   frame.setAttribute('aria-hidden','true');
   frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
   if(returning)document.getElementById('stage').appendChild(frame);
   else sheet.after(frame);
   active={frame,id,returning};
   waiting=true;
   // A hidden tab, a switch to the book or a lost context can otherwise
   // keep an outgoing frame around until the next visit to this world.
   timer=setTimeout(stop,1800)
 }
 function reveal(){
   if(!waiting)return;
   waiting=false;
   if(reduced.matches||document.hidden){stop();return}
   const {frame,id,returning}=active;
   const budget=globalThis.navigator?.hardwareConcurrency<=4?56000:105000;
   const scale=min(1,Math.sqrt(budget/(frame.width*frame.height)));
   const mask=document.createElement('canvas');
   const w=mask.width=max(1,round(frame.width*scale)),h=mask.height=max(1,round(frame.height*scale));
   const g=frame.getContext('2d'),m=mask.getContext('2d');
   if(!m){stop();return}
   const pixels=m.createImageData(w,h),field=bristles(w,h,id,returning);
   const curve=new Uint8Array(256),duration=returning?615:695;
   let start=performance.now(),last=0;
   g.globalCompositeOperation='destination-in';
   function step(now){
     const u=min(1,max(0,(now-start)/duration));
     if(u>=1||reduced.matches){stop();return}
     const end=320*u*(1.64-.64*u);
     lift(curve,last,end);last=end;
     for(let i=0;i<field.length;i++)pixels.data[4*i+3]=curve[field[i]];
     m.putImageData(pixels,0,0);g.drawImage(mask,0,0,frame.width,frame.height);
     raf=requestAnimationFrame(step);
   }
   raf=requestAnimationFrame(step)
 }
 // Touch, keyboard, and resizing always take precedence over a transition.
 function interrupt(e){if(active&&!e?.repeat)stop()}
 for(const name of ['keydown','pointerdown','resize','pagehide'])window.addEventListener(name,interrupt,{capture:true,passive:true});
 return {
   capture(id,canvas,refresh){
     previous=canvas;inside=null;rendered=false;
     if(reduced.matches){stop();return}
     const oil=printed();
     if(!oil)refresh();
     prepare(layer(oil||canvas,!!oil),id,false)
   },
   // The WebGL back buffer is ephemeral. Retain the last exposure only
   // while the print worker is processing it. Warm changes of hour use
   // the existing dissolve, so rapid changes don't stack extra overlays.
   rendered(){
     rendered=true;
     inside=previous&&!reduced.matches&&!printed()?layer(previous):null;
     reveal()
   },
   close(id){
     const oil=printed(),old=oil||inside;
     inside=previous=null;
     if(!rendered||!old||reduced.matches){stop();return}
     const frame=oil?layer(oil,true):old;
     if(!frame){stop();return}
     frame.getContext('2d').drawImage(sheet,0,0,frame.width,frame.height);
     prepare(frame,id,true)
   },
   reveal
 }
}
