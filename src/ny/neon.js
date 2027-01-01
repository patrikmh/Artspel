import strokes from './strokes.js';
import {MAT} from './stuff.js';
import {houses} from './lots.js';
import {KERB,spot} from './houses.js';
import {Mason,dice} from './mason.js';
// Glass tubes bent into words. The letters are single strokes, softened the
// way a glassblower would have to, on black boards that hold them up.
const {max,min,abs,hypot,sin,cos,PI}=Math;
export const COLOURS={red:0xff2a14,orange:0xff6a18,yellow:0xffc21e,blue:0x2a5cff,white:0xffe8cc,rose:0xff3a5a};
const soft=p=>{if(p.length<3)return p;const o=[p[0]];for(let i=0;i<p.length-1;i++){const [a,b,c,d]=[p[max(0,i-1)],p[i],p[i+1],p[min(p.length-1,i+2)]];const turn=abs(Math.atan2(sin(Math.atan2(c[1]-b[1],c[0]-b[0])-Math.atan2(b[1]-a[1],b[0]-a[0])),1));const n=hypot(c[0]-b[0],c[1]-b[1])>.35||turn>.9?1:2;for(let k=1;k<=n;k++){const u=k/n;o.push([0,1].map(j=>n===1?b[j]+(c[j]-b[j])*u:.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u**3)))}}return o};
export function measure(text,h,script=false,gap=.16){let x=0;for(const ch of text){const g=(script&&strokes.script[ch])||strokes.plain[ch];x+=ch===' '?h*.42:(g?g[0]/100*h:0)+h*(script&&strokes.script[ch]?-.04:gap)}return x-h*gap}
// Writes a word on a wall: M already stands at the wall. Returns its width.
export function write(M,text,u,y,w,h,colour,{script=false,r=h*.034,power=92,seed=7,gap=.16,stand=true}={}){
  let x=u;for(const ch of text){
    if(ch===' '){x+=h*.42;continue}const own=script&&strokes.script[ch],g=own||strokes.plain[ch];if(!g){x+=h*.4;continue}
    for(const s of g[1]){const p=[];for(let i=0;i<s.length;i+=2)p.push([s[i]/100*h,s[i+1]/100*h]);const q=soft(p).map(([a,b])=>[x+a,y+b,w]);if(q.length<2)continue;M.use(MAT.neon,colour,seed,power);M.tube(q,r,6,{ao:1,caps:false});
      if(stand){M.use(MAT.gloss,0x101012);for(const e of [q[0],q[q.length-1]])M.tube([[e[0],e[1],w-.07],[e[0],e[1],w]],r*1.05,5,{ao:.8})}}
    x+=g[0]/100*h+h*(own?-.04:gap);
  }return x-u;
}
// A blade that sticks out over the pavement, the word reading downwards.
export function blade(M,h,text,u,y,{size=.5,colour=0xff2a14,edge=null,seed=3}={}){
  const n=text.length,H=n*size*1.32+.35,D=size*1.25+.3;
  M.home(h.x,KERB,h.z,h.t[0],h.t[1]);M.use(MAT.paint,0x14100f,seed);M.box(u-.09,y,.35,u+.09,y+H,.35+D,'');M.use(MAT.iron,0x2a2c2e);for(const q of [y+.3,y+H-.3])M.tube([[u,q,0],[u,q,.4]],.03,5);M.tube([[u,y+H+.5,.02],[u,y+H,.35+D*.8]],.012,4);
  for(const s of [-1,1]){const p=spot(h,u+s*.13,s>0?.35+D:.35);M.home(p[0],KERB,p[1],-h.n[0]*s,-h.n[1]*s);[...text].forEach((c,i)=>{const w=measure(c,size);write(M,c,D/2-w/2,y+H-.28-(i+1)*size*1.32+size*.25,0,size,colour,{seed:seed+i,stand:false})});
    if(edge!==null){M.use(MAT.neon,edge,seed+20,70);M.tube([[.06,y+.06,0],[D-.06,y+.06,0],[D-.06,y+H-.06,0],[.06,y+H-.06,0],[.06,y+.06,0]],.014,5)}}
  return {H,D};
}
const words=[['MARKET'],['BAKERY'],['BAR','BAR','GRILL'],['BOOKS'],['HATS'],['DRUGS','SODA'],['RECORDS'],['CIGARS'],['DELI'],['SHOES'],['GOWNS'],['LAUNDRY'],['LOANS'],['FLOWERS'],['LUNCH','COFFEE','EATS'],['BARBER'],['PAINTS'],['TOYS'],['MEATS'],['LIQUOR','WINES']];
const cols=['yellow','orange','red','blue','rose','blue','red','red','orange','blue','rose','blue','yellow','rose','orange','red','yellow','red','red','red'];
// Signs for the shops, sorted into parts of town so that only what is in
// sight is drawn, and a lamp of the same colour in front of each.
export function hang(lamps){
  const parts=new Map(),part=(x,z)=>{const k=Math.round(x/90)+','+Math.round(z/90);if(!parts.has(k))parts.set(k,new Mason(1<<12));return parts.get(k)};
  const glow=(...q)=>{const i=lamps.add(...q);if(i>=0)lamps.list[i].neon=true};
  for(const h of houses){
    const r=dice(h.seed*17+5);
    if(h.kind==='theatre'){const M=part(h.x,h.z),[u,y,L]=h.kind==='theatre'?[h.w*.5,5.85,5.2]:[];const n=h.name.length,size=L/n/1.32*.98;for(const s of [-1,1]){const p=spot(h,u+s*.21,s>0?1.75:.3);M.home(p[0],KERB,p[1],-h.n[0]*s,-h.n[1]*s);[...h.name].forEach((c,i)=>{const w=measure(c,size);write(M,c,.725-w/2,y+L-(i+1)*size*1.32+size*.2,0,size,COLOURS.yellow,{seed:3+i,stand:false})});M.use(MAT.neon,COLOURS.red,9,80);M.tube([[.06,y-.05,0],[1.39,y-.05,0],[1.39,y+L+.12,0],[.06,y+L+.12,0],[.06,y-.05,0]],.02,5)}
      const q=spot(h,u,2.6);lamps.add(q[0],KERB+7.5,q[1],0xffa040,30,15,{kind:0});M.home(h.x,KERB,h.z,h.t[0],h.t[1]);for(const y of [3.58,4.66]){M.use(MAT.neon,COLOURS.red,4,70);M.tube([[h.w*.14-.05,y,.1],[h.w*.14-.05,y,3.36],[h.w*.86+.05,y,3.36],[h.w*.86+.05,y,.1]],.02,5)}continue}
    if(!(h.shop>=0)||h.shop===7&&r()<.5||(h.seed%7)>=5&&r()<.7)continue;const q=r();if(q>.62)continue;
    const list=words[h.shop],text=list[Math.floor(r()*list.length)],colour=COLOURS[cols[h.shop]],M=part(h.x,h.z);
    if(q<.24&&h.H>7){const size=.42+.16*r(),u=h.w*(r()<.5?.12:.88),y=h.ground+.5,d=blade(M,h,text,u,y,{size,colour,edge:r()<.5?COLOURS[['yellow','blue','red'][Math.floor(r()*3)]]:null,seed:h.seed});const p=spot(h,u,1.5);glow(p[0],KERB+y+d.H*.4,p[1],colour,8,10)}
    else if(q<.42){// In the window, on a frame of its own.
      const s=.30+.08*r(),script=r()<.35,t=script?text[0]+text.slice(1).toLowerCase():text,w=measure(t,s,script);M.home(h.x,KERB,h.z,h.t[0],h.t[1]);const u=min(h.w-w-.4,max(.4,h.w*.26-w/2));write(M,t,u,1.72,-.10,s,colour,{script,seed:h.seed,stand:false,power:70});const p=spot(h,u+w/2,.8);glow(p[0],KERB+1.6,p[1],colour,3.4,6)}
    else{// Standing on the cornice of the shop.
      const s=.52+.14*r(),script=r()<.3,t=script?text[0]+text.slice(1).toLowerCase():text,w=measure(t,s,script),u=(h.w-w)/2;if(w>h.w-.6)continue;M.home(h.x,KERB,h.z,h.t[0],h.t[1]);write(M,t,u,h.ground+.28,.24,s,colour,{script,seed:h.seed});M.use(MAT.iron,0x2a2c2e);for(const y of [.36,.36+s*.7])M.tube([[u-.1,h.ground+y,.16],[u+w+.1,h.ground+y,.16]],.014,4);const p=spot(h,h.w/2,1.6);glow(p[0],KERB+h.ground+.5,p[1],colour,7,10)}
  }
  return [...parts.values()].filter(M=>M.n).flatMap(M=>M.chunks(40));
}
