import {drift} from './performance.js';
import {reachTo} from './reach.js';
export {reachTo,wristAt} from './reach.js';
// What people do when nobody asks them to do anything. Every habit is a small
// scene with a beginning, a middle and an end: places for the hands, something
// for the back, the hips and the feet, and a feeling that goes with it.
const {sin,cos,min,max,abs,PI,exp,atan2,asin,acos,sqrt,hypot,floor}=Math;
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>sat(x)**2*(3-2*sat(x));
const span=(u,a,b,c,d)=>smooth((u-a)/(b-a))*(1-smooth((u-c)/(d-c)));
const man=b=>!b.skirt||b.hat==='hood',hatted=b=>['tall','beret','felt','straw','bicorne','cap'].includes(b.hat),kid=b=>b.age===0,old=b=>b.age>.6,grown=b=>b.age>0;
// len: seconds. who: whom it suits. free: how many hands it takes. stroll: can
// be done on the move. f gets a stage to act on.
export const habits={
  chin:{len:4.6,free:1,mood:'doubt',f:c=>{c.main([-.02,.545-.03*c.rub(3.2),.205],{splay:.25,turn:.2,wx:-.3});c.other([.02,.17,.20],{splay:.3,turn:-.2});c.head(-.04,.22*c.wander(.7),.12);c.hip(.05);c.main.f='cup';c.other.f='flat'}},
  arms:{len:6.5,free:2,mood:'proud',f:c=>{c.main([-.20,.245,.19],{splay:.2,turn:-.3});c.other([-.19,.205,.215],{splay:.2,turn:-.3});c.back(-.05);c.head(-.06,.4*c.wander(.5),.05);c.hip(.06*c.slow(.7));c.main.f='hook';c.other.f='hook';c.tap(1.9)}},
  akimbo:{len:5.4,free:2,mood:'proud',f:c=>{for(const h of [c.main,c.other]){h([.235,.005,.02],{splay:.95,turn:-.6,wx:.5});h.f='hook'}c.back(-.07);c.head(-.09,.5*c.wander(.55),0);c.hip(.07*c.slow(.9));c.lift(.008)}},
  behind:{len:7,free:2,mood:'curious',f:c=>{c.main([-.10,-.04,-.21],{splay:.25});c.other([-.10,-.02,-.23],{splay:.25});c.main.f=c.other.f='hook';const r=sin(c.u*2.3);c.back(.03+.05*r);c.lift(.013+.016*r);c.head(-.10,.45*c.wander(.5),.06*r)}},
  stretch:{len:5,free:2,mood:'yawn',f:c=>{const up=span(c.u,.5,1.7,2.9,4.1);c.main([mix(.12,.30,up),mix(.35,.88,up),mix(.18,-.05,up)],{splay:.5,turn:-.4});c.other([mix(.10,.24,up),mix(.36,.91,up),mix(.18,-.03,up)],{splay:.5,turn:-.4});c.main.f=c.other.f=c.u<1.2?'fist':'open';c.back(-.15*up,.06*sin(c.u*1.7)*up);c.head(-.28*up,0,.1*up);c.lift(.03*up);c.shrug(.5*up)}},
  scratch:{len:3.8,free:1,mood:'doubt',f:c=>{c.main([.05+.018*c.rub(11),.80+.018*c.rub(13),.055],{splay:.9,turn:-.2,wx:-.35});c.head(.13,-.18,.17);c.back(.03);c.hip(-.05);c.main.f='hook'}},
  brow:{len:3.9,free:1,mood:'weary',stroll:true,f:c=>{const w=smooth((c.u-.9)/.8),fl=span(c.u,2.1,2.3,2.5,2.9);c.main([mix(-.13,.12,w)+.18*fl,mix(.735,.75,w)-.26*fl,.20+.08*fl],{splay:.7,turn:-.5});c.head(.10,mix(.18,-.18,w),0);c.back(.04+.04*span(c.u,2.4,2.8,3.2,3.9));c.main.f=fl>.1?'open':'flat'}},
  sneeze:{len:4.6,free:1,mood:'intent',f:c=>{const inn=span(c.u,.4,1.5,1.62,1.75),out=smooth((c.u-1.62)/.09)*exp(-max(0,c.u-1.72)*2.6),wipe=span(c.u,2.3,2.7,3.5,4.1);c.mood=c.u<1.6?'pain':c.u<2.2?'surprise':'mischief';c.back(-.13*inn+.42*out);c.head(-.34*inn+.34*out,0,.1*wipe);c.shrug(.8*inn);c.lift(.02*inn-.05*out);c.main([-.05+.05*c.rub(9)*wipe,.66-.06*inn,.19+.02*out],{splay:.6,turn:.3});c.main.f=c.u<2?'cup':'one'}},
  shoe:{len:6.2,free:2,mood:'intent',who:b=>!old(b)&&man(b),f:c=>{const d=span(c.u,.1,1.3,4.6,6);c.back(.78*d);c.lift(-.30*d);c.head(.12*d,0,.1*sin(c.u*2)*d);const t=sin(c.u*7)*d;c.main([.03+.03*t,-.02-.06*d,.42],{splay:.15,turn:-.3});c.other([-.02+.03*t,-.02-.06*d,.42],{splay:.15,turn:-.3});c.main.f=c.other.f='pinch';c.full=true}},
  pebble:{len:7.4,free:1,mood:'curious',who:b=>!old(b),f:c=>{const d=span(c.u,.1,1.1,1.7,2.7),look=span(c.u,2.5,3.2,4.7,5.1),toss=span(c.u,5.2,5.45,5.7,6.2);c.back(.72*d-.05*toss,-.2*span(c.u,4.8,5.15,5.3,5.6)+.25*toss);c.lift(-.27*d);c.head(.05*d+.18*look-.12*toss,-.1*look,.1*look);if(d>look&&d>toss)c.main([.06,-.12,.42],{splay:.1});else if(c.u<5.05)c.main([-.05,.42+.012*sin(c.u*6),.29],{splay:.3,turn:.8+.6*sin(c.u*2.4)});else c.main([.20-.1*toss,mix(.52,.40,toss),mix(-.02,.42,toss)],{splay:.4});c.main.f=toss>.5?'open':'pinch';c.mood=c.u<2.5?'intent':c.u<5?'awe':'mischief'}},
  dust:{len:4.2,free:2,mood:'proud',f:c=>{const r=c.rub(7),q=c.u<2.1?0:1,A=q?c.other:c.main,B=q?c.main:c.other;A([-.16,.30+.075*r,.20],{splay:.3,turn:-.3});B([.03,.12,.21],{splay:.15,turn:-.2});A.f='flat';B.f='soft';c.head(.26,(q?-.3:.3)*c.s,0);c.back(.03,.12*(q?-1:1)*c.s)}},
  hat:{len:3.6,free:1,mood:'proud',stroll:true,who:hatted,f:c=>{const t=c.rub(6)*.012;c.main([.095,.865+t,.10],{splay:.8,turn:.1,wx:-.2});c.head(.07*sin(c.u*3),.05,-.07*sin(c.u*3));c.back(-.03);c.main.f='pinch'}},
  hair:{len:4,free:1,mood:'tender',stroll:true,who:b=>b.skirt&&b.hat!=='hood'&&b.hat!=='shawl',f:c=>{const w=smooth((c.u-.8)/1.4);c.main([mix(.02,.125,w),mix(.80,.715,w),mix(.17,.03,w)],{splay:.75,turn:.2,wx:-.2});c.head(.05,-.22,.17);c.hip(.07);c.main.f=c.u<1.4?'two':'soft'}},
  warm:{len:5.2,free:2,mood:'weary',stroll:true,f:c=>{const blow=span(c.u,.5,1,2,2.4),r=c.u>2.2?c.rub(11)*.022:0;for(const [h,q] of [[c.main,1],[c.other,-1]]){h([-.14,mix(.31+q*r,.585,blow),.25+q*r],{splay:mix(.1,.3,blow),turn:-.1,wx:-.3});h.f=blow>.5?'cup':'flat'}c.back(.07);c.shrug(.7);c.head(.12+.06*blow,0,0);c.puff=blow;c.lift(.006*sin(c.u*16))}},
  shiver:{len:3.4,free:2,mood:'pain',f:c=>{const j=sin(c.u*31)*.008*c.e;c.main([-.25,.33+j,.17],{splay:.12});c.other([-.24,.29-j,.19],{splay:.12});c.main.f=c.other.f='cup';c.shrug(1);c.back(.10+j);c.lift(-.012+j*.6);c.head(.1,j*3,0)}},
  sky:{len:5.6,free:1,mood:'awe',f:c=>{const a=c.u*1.5;c.main([.16+.08*cos(a),.80+.05*sin(a),.27],{splay:.5});c.head(-.42,.25*cos(a)*c.s,.08);c.back(-.09,.12*cos(a));c.main.f='point';c.lift(.012)}},
  shade:{len:5.4,free:1,mood:'curious',f:c=>{const a=sin(c.u*.95);c.main([-.045,.79,.19],{splay:.95,turn:-1,wx:-.2});c.head(-.02,.55*a,0);c.back(.09,.22*a);c.lift(.012);c.main.f='flat';c.other([.22,.03,.03],{splay:.8,turn:-.5});c.other.f='hook'}},
  neck:{len:4.4,free:1,mood:'pain',stroll:true,f:c=>{const r=sin(c.u*2.6);c.main([.015+.03*c.rub(5),.625,-.075],{splay:1.15,turn:-.3});c.head(.16*cos(c.u*2.6),.18*r,.20*r);c.back(.03);c.main.f='cup'}},
  mutter:{len:5,free:2,mood:'annoyed',who:grown,f:c=>{const a=smooth(sin(c.u*2.7)*3);c.main([.17+.10*a,.24+.06*a,.27],{splay:.35,turn:1});c.other([.17+.08*a,.23+.04*a,.27],{splay:.35,turn:1});c.main.f=c.other.f='open';c.shrug(a);c.head(-.02,.24*sin(c.u*5.2)*(1-a),.15*a);c.back(-.03*a);c.mouth=.35*abs(sin(c.u*9))*abs(sin(c.u*3.7))}},
  clap:{len:2.9,free:2,mood:'joy',f:c=>{const k=abs(sin(c.u*8.5))**1.4;c.main([-.165+.13*k,.35,.29],{splay:.12,wx:-.35});c.other([-.165+.13*k,.33,.29],{splay:.12,wx:-.35});c.main.f=c.other.f='flat';c.lift(.012*(1-k));c.head(-.06,.1*sin(c.u*4),.08*sin(c.u*4.2));c.back(.02)}},
  hum:{len:7,free:2,mood:'tender',f:c=>{const a=c.u*3.4;c.hip(.085*sin(a));c.back(-.02,.12*sin(a+.6),-.05*sin(a));c.head(-.08+.05*abs(sin(a)),.10*sin(a*.5),.13*sin(a+.5));c.main([.12+.05*sin(a),.10+.03*cos(a),.20],{splay:.3,turn:.3*sin(a)});c.other([.12-.05*sin(a),.10-.03*cos(a),.20],{splay:.3,turn:-.3*sin(a)});c.main.f=c.other.f='soft';c.tap(3.4/PI);c.mouth=.18*abs(sin(a))}},
  skirt:{len:5.2,free:2,mood:'mischief',who:b=>b.skirt&&b.hat!=='hood'&&!old(b),f:c=>{const a=c.u*3;for(const h of [c.main,c.other]){h([.20,-.08+.035*sin(a),.12],{splay:.7,turn:-.4});h.f='pinch'}c.back(.02,.34*sin(a),.05*sin(a));c.hip(.05*cos(a));c.twist(.55*sin(a));c.head(.04,-.16*sin(a),.1*sin(a));c.lift(.01*abs(sin(a)))}},
  watch:{len:5.2,free:1,mood:'intent',who:b=>man(b)&&grown(b)&&b.hat!=='hood',f:c=>{const o=span(c.u,.8,1.3,3.5,4.1);c.main([mix(.03,-.03,o),mix(.10,.36,o),mix(.19,.27,o)],{splay:.25,turn:1.1*o});c.head(.36*o,-.08*o,0);c.back(.05*o);c.main.f=o>.5?'cup':'pinch';c.mood=c.u<3?'intent':'surprise'}},
  ache:{len:5,free:1,mood:'pain',who:old,f:c=>{const b=span(c.u,.6,1.7,3.2,4.4);c.main([.10,.02+.03*c.rub(4),-.17],{splay:.85,turn:.4});c.back(-.20*b,.05);c.head(-.16*b,0,.05);c.lift(.01*b);c.main.f='flat';c.mood=c.u<3.4?'pain':'tender'}},
  pray:{len:7,free:2,mood:'tender',who:b=>b.hat==='hood'||old(b),f:c=>{for(const h of [c.main,c.other]){h([-.17,.335,.235],{splay:.10,wx:-.55});h.f='flat'}c.head(.33,0,0);c.back(.09);c.mouth=.14*abs(sin(c.u*6))}},
  ribbon:{len:3.4,free:2,mood:'intent',who:b=>b.hat==='ribbon',f:c=>{for(const h of [c.main,c.other]){h([.10,.80+.02*c.rub(6),-.01],{splay:1});h.f='pinch'}c.head(.12,0,.1*sin(c.u*3));c.back(-.03)}},
  hop:{len:3.4,free:2,mood:'laugh',who:kid,f:c=>{const v=(c.u*2.3)%1,j=max(0,sin(v*PI*1.35-.35))*c.e,land=(v>.85||v<.12)?1:0;c.lift(.13*j-.05*land*c.e);c.jump=.13*j;for(const h of [c.main,c.other]){h([.24+.06*j,.16+.34*j,.12],{splay:.9});h.f=j>.3?'open':'soft'}c.head(-.12*j+.08*land,0,0);c.back(.06*land-.04*j)}},
  plane:{len:5.4,free:2,mood:'joy',who:kid,f:c=>{const a=.42*sin(c.u*2);c.main([.68,.42-.35*a*c.s,.03],{splay:1.45,turn:-.9});c.other([.68,.42+.35*a*c.s,.03],{splay:1.45,turn:-.9});c.main.f=c.other.f='flat';c.back(.16,.3*a,-.42*a);c.head(-.12,.2*a,.15*a);c.hip(.10*a);c.mouth=.3}},
  crane:{len:5,free:2,mood:'intent',who:kid,f:c=>{const w=.05*sin(c.u*5.1)+.03*sin(c.u*8.3);c.hip(-.085*c.s+w*.4);c.raise(c.s>0?1:0,.27+.02*sin(c.u*4));for(const h of [c.main,c.other]){h([.64,.42+(h===c.main?1:-1)*w*2.6,.04],{splay:1.4,turn:-.9});h.f='flat'}c.back(.02,0,w*1.6);c.head(.05,0,-w);c.mood=c.u<3.6?'intent':'laugh'}},
  peek:{len:4.6,free:2,mood:'mischief',who:kid,f:c=>{const o=c.u%1.5>.85?1:0;c.main([-.07-.10*o*-1.6,.72,.21],{splay:.6,turn:-.2});c.other([-.07-.10*o*-1.6,.72,.21],{splay:.6,turn:-.2});c.main.f=c.other.f=o?'open':'flat';c.head(-.04,0,.12*(o?1:-1));c.lift(-.10+.05*o);c.back(.16-.1*o);c.mood=o?'laugh':'mischief'}},
  mimic:{len:4.4,free:1,mood:'mischief',who:kid,f:c=>{const a=c.u*4.5;c.main([.05+.12*cos(a),.56+.10*sin(a),.33],{splay:.4,turn:.1});c.main.f='pinch';c.head(-.05,.12*cos(a),.16);c.back(-.05,.1*cos(a));c.mood=c.u<3?'intent':'laugh'}},
  // Meetings.
  tip:{len:2.1,free:1,mood:'joy',stroll:true,meet:true,who:hatted,f:c=>{c.main([.10,.875,.10],{splay:.8});c.main.f='pinch';const n=span(c.u,.5,.9,1.2,1.7);c.head(.22*n,0,0);c.back(.12*n)}},
  curtsy:{len:2.6,free:2,mood:'joy',meet:true,who:b=>b.skirt&&b.hat!=='hood',f:c=>{const d=span(c.u,.4,1,1.4,2.2);for(const h of [c.main,c.other]){h([.24,-.05,.09],{splay:.8,turn:-.4});h.f='pinch'}c.lift(-.15*d);c.back(.10*d);c.head(.22*d,0,.08)}},
  bow:{len:2.6,free:1,mood:'tender',meet:true,who:grown,f:c=>{const d=span(c.u,.3,1,1.4,2.2);c.main([-.16,.34,.18],{splay:.3});c.main.f='flat';c.back(.36*d);c.head(.12*d,0,0)}},
  hail:{len:2.2,free:1,mood:'joy',stroll:true,meet:true,who:()=>true,f:c=>{const w=sin(c.u*12)*c.e;c.main([.19+.05*w,.80,.12],{splay:.7,turn:-1});c.main.f='open';c.head(-.06,.1,.09);c.back(-.03);c.lift(.008)}}
};
// What can be done under a cape without turning it inside out.
const under=['chin','arms','akimbo','behind','dust','hum','mutter','watch','bow','curtsy','shiver','ache'];
const names=Object.keys(habits),hash=n=>{const x=sin(n*127.1+31.7)*43758.5453;return x-floor(x)};
export function suits(name,build,hands=2,walking=false){const h=habits[name];return h.free<=hands&&!(build.cape&&!under.includes(name))&&(!h.who||h.who(build))&&(!walking||!!h.stroll)}
// A shuffled hand of cards: nothing comes back until the rest have been played.
export function makeHabits(seed,build,hands){
  const deck=[],recent=[];let n=0;
  return {recent,next(walking){
    let pool=names.filter(k=>!habits[k].meet&&suits(k,build,hands,walking));if(!pool.length)return null;
    const fresh=pool.filter(k=>!recent.includes(k));if(fresh.length)pool=fresh;
    const k=pool[floor(hash(++n*3.7+seed*13.1)*pool.length)%pool.length];recent.push(k);if(recent.length>Math.max(2,floor(names.filter(q=>!habits[q].meet&&suits(q,build,hands)).length*.7)))recent.shift();return k;
  },meet(walking){const pool=names.filter(k=>habits[k].meet&&suits(k,build,hands,walking));return pool.length?pool[floor(hash(++n*5.3+seed)*pool.length)%pool.length]:null}};
}
// Grown hands are longer than the villagers', and there is a chest in the way:
// how far across the middle they go, how much lower and how much further out.
const palms=['warm','pray','clap'];
const grownup={arms:[.95,.0,.045],shiver:[.80,.0,.05],chin:[1,-.075,.0],sneeze:[1,-.14,.0],neck:[1,-.02,.02],brow:[1,-.05,.03],shade:[1,.0,.03],hat:[1,-.03,.02],scratch:[1,-.04,.02],warm:[-.20,-.05,.03],pray:[-.17,-.05,.03],clap:[-.15,-.03,.03],dust:[.75,0,.03],bow:[.7,0,.04]};
// Play one habit into the villager's pose. Returns what the face and hands need.
export function perform(name,u,out,{side=1,width=1,seed=0,strength=1,able=[1,1],small=false,real=false}){
  const h=habits[name],e=smooth(u/.45)*smooth((h.len-u)/.6)*strength,a0=side>0?1:0,fingers=[null,null],turns=[0,0],feet=[0,0],aim=[null,null];
  const hand=(i,s)=>{const f=([x,y,z],{splay=.2,turn=0,wx=0}={})=>{if(!able[i])return;const o=7+i*6;if(real){const g=grownup[name]||[.6,0,.02];aim[i]=[s*(x<0?x*g[0]:x),y+g[1],z<0?z:z+g[2],splay,palms.includes(name)?s:0];out[o+5]=mix(out[o+5],wx,e);turns[i]=turn;return}const X=s*x-s*.195*width,q=reachTo(X,(y>.5&&small?y+.05:y)-.44,z*(width>1.1&&y<.4?1.22:1),s,splay);for(let j=0;j<4;j++)out[o+j]=mix(out[o+j],q[j],e);out[o+4]=mix(out[o+4],0,e);out[o+5]=mix(out[o+5],wx,e);turns[i]=turn};return f};
  const main=hand(a0,side),other=hand(1-a0,-side);
  const c={u,e,s:side,main,other,mood:h.mood,mouth:0,puff:0,jump:0,rub:f=>sin(u*f),slow:f=>sin(u*f+seed),wander:f=>drift(u*f,seed+3),
    head:(x,y,z)=>{out[3]=mix(out[3],x+.03*drift(u*1.3,seed),e);out[4]=mix(out[4],y,e*.9);out[5]=mix(out[5],z,e*.9)},
    back:(x,y=0,z=0)=>{out[0]+=x*e;out[1]+=y*e;out[2]+=z*e},hip:x=>{out[19]=mix(out[19],x,e)},lift:y=>{out[21]+=y*e},twist:y=>{out[20]+=y*e},shrug:k=>{out[25]=max(out[25],k*e)},
    tap:f=>{feet[a0]=max(0,sin(u*f*2*PI))*.035*e},raise:(i,y)=>{feet[i]=y*e}};
  h.f(c);fingers[a0]=main.f;fingers[1-a0]=other.f;
  return {e,mood:c.mood,mouth:c.mouth*e,puff:c.puff*e,jump:c.jump*e,fingers,turns,feet,aim,free:h.free};
}
// The orange picker and the girl: half a minute that comes round again, never
// quite in the same tempo. Who has the orange, and where it flies.
export const round=32;
export const flights=[[3.9,4.75,'him','her',.55],[8.1,8.95,'her','him',.5],[10.0,10.62,'him','him',.42],[10.9,11.5,'him','him',.46],[11.8,12.45,'him','him',.6],[13.2,13.9,'him','hat',.35],[18.2,18.75,'hat','him',.12],[21.9,22.45,'him','her',.16],[29.6,30.15,'her','him',.16]];
export function orangeAt(t){t%=round;let who='him';for(const [a,b,from,to,arc] of flights){if(t>=b)who=to;else if(t>=a)return {from,to,u:(t-a)/(b-a),arc}}return {who}}
export function duet(role,time,out,{width=1,small=false,seed=0}={}){
  const t=time%round,a=(x,y,w=.35)=>smooth((t-x)/w)*(1-smooth((t-y)/w));
  habits.__duet={len:1e9,free:2,mood:'joy',f:role==='him'?c=>{
    // Himself: big, pleased, and slightly afraid of dropping it.
    const show=a(.3,2.9),wind=a(3,3.75,.3),throws=a(3.82,4.6,.16),want=a(5.2,8.0),lunge=a(8.2,9.1,.25),jug=a(9.5,12.5),set=a(12.9,14,.3),bal=a(13.9,18.1,.35),drop=a(18.1,19,.18),kneel=a(19.4,23.6,.8),proud=a(24,28.6),take=a(28.8,30.6,.4);
    let m=[.02,.26+.01*sin(c.u*3),.33],o=[.16,.10,.18],mf='cup',of='soft',hx=.06,hy=.18,hz=0,b=.03,by=0,l=0;const put=(k,q,p)=>{m=m.map((v,i)=>mix(v,q[i],k));o=o.map((v,i)=>mix(v,p[i],k))};
    put(show,[-.02+.05*sin(t*2.4),.42+.05*sin(t*3.1),.36],[.20,.02,.03]);hx+=.18*show;hz+=.12*sin(t*2)*show;
    put(wind,[.12,.20,-.10],[-.02,.36,.36]);b-=.10*wind;by-=.38*wind;l-=.05*wind;
    put(throws,[.02,.66,.46],[.22,.12,-.05]);b+=.16*throws;by+=.30*throws;l+=.03*throws;if(throws>.4)mf='open';
    put(want,[-.06,.34+.02*sin(t*6),.40],[-.06,.32+.02*sin(t*6),.40]);if(want>.5)mf=of='open';hz-=.10*want;
    put(lunge,[-.02,.46,.47],[-.06,.36,.44]);b+=.14*lunge;l-=.09*lunge;c.hip(.07*sin(t*7)*lunge);
    if(jug>.01){const v=flights.slice(2,5).map(f=>[f[0],f[1]]),up=v.some(([x,y])=>t>x-.02&&t<y-.12),dip=v.reduce((q,[x])=>q+a(x-.28,x-.05,.08),0);put(jug,[.02,.34-.13*dip+(up?.05:0),.34],[-.02,.36,.33]);hx-=.36*(up?1:.15)*jug;l-=.03*dip;if(up)mf='open'}
    put(set,[.05,.94,.10],[.22,.2,.1]);hx-=.12*set;
    if(bal>.01){const w=.05*sin(t*3.3)+.03*sin(t*5.9);put(bal,[.66,.40+w*2.6,.03],[.66,.40-w*2.6,.03]);mf=of='flat';hx=mix(hx,-.02,bal);hy=mix(hy,.05,bal);hz=mix(hz,w*.8,bal);c.hip(w*.9);l-=.05*bal*(.5+.5*sin(t*1.6))}
    put(drop,[-.02,.36,.40],[-.04,.33,.40]);b+=.12*drop;l-=.08*drop;
    put(kneel,[-.04,.30,.44],[.10,-.02,.26]);b+=.26*kneel;l-=.27*kneel;hx-=.16*kneel;if(t>22.1&&t<29)mf='open';
    put(proud,[.235,.005,.02],[.235,.005,.02]);if(proud>.5)mf=of='hook';hx-=.06*proud;hz+=.10*proud;
    put(take,[-.06,.24,.45],[-.16,.33,.18]);b+=.24*take;hx+=.10*take;
    c.main(m,{splay:mix(.3,1.2,bal),turn:mix(1,-.8,bal)*(1-wind)});c.other(o,{splay:mix(.35,1.2,Math.max(bal,proud*.7)),turn:mix(.6,-.8,bal)});c.main.f=mf;c.other.f=of;
    c.head(hx,hy,hz);c.back(b,by,0);c.lift(l+.008*sin(t*2.2));c.mood=wind>.4?'intent':lunge>.4||drop>.3?'surprise':jug>.4?'proud':bal>.4?(t<16.4?'intent':'worry'):kneel>.4?'tender':'joy';if(proud>.3||t>14&&t<14.8)c.mood='laugh';
  }:c=>{
    // She: never still for a whole second.
    const wait=a(.2,3.2),ready=a(3.2,4.7,.25),got=a(4.75,6.9),wind=a(7.1,7.95,.3),thr=a(8.0,8.8,.15),clap=a(9.6,12.7),point=a(13.6,15.4),laugh=a(15.4,18.3),oh=a(18.1,19.2,.2),tip=a(19.8,22.6,.5),hold=a(22.4,25.3),moon=a(25.4,28.4),give=a(28.6,30.4,.4);
    let m=[.13,.14,.18],o=[.13,.14,.18],mf='soft',of='soft',hx=-.14,hy=-.12,hz=0,b=0,by=0,l=.008*Math.abs(sin(t*4));const put=(k,q,p)=>{m=m.map((v,i)=>mix(v,q[i],k));o=o.map((v,i)=>mix(v,p[i],k))};
    put(wait,[.03,-.02,-.17],[.03,0,-.17]);by+=.30*sin(t*3.1)*wait;c.hip(.04*sin(t*3.1)*wait);hz+=.14*sin(t*3.1)*wait;
    put(ready,[-.03,.46,.40],[-.05,.44,.40]);if(ready>.4)mf=of='open';l+=.05*Math.abs(sin(t*9))*ready;c.jump=.05*Math.abs(sin(t*9))*ready;hx-=.10*ready;
    put(got,[-.12,mix(.40,.58,a(5.4,6.5)),.23],[-.14,mix(.38,.56,a(5.4,6.5)),.23]);if(got>.4)mf=of='cup';hx+=.18*a(5.3,6.4)*got;hz+=.16*got;
    put(wind,[.10,.78,-.08],[-.02,.44,.34]);b-=.14*wind;by+=.35*wind;l-=.05*wind;
    put(thr,[-.04,.52,.46],[.2,.1,-.05]);b+=.24*thr;by-=.35*thr;l+=.04*thr;if(thr>.4)mf='open';
    if(clap>.01){const k=.5+.5*sin(t*17),j=Math.abs(sin(t*6.5));put(clap,[-.165+.12*k,.38,.29],[-.165+.12*k,.36,.29]);mf=of='flat';l+=.05*j*clap;c.jump=Math.max(c.jump,.05*j*clap);hx-=.10*clap;hz+=.10*sin(t*6.5)*clap}
    put(point,[-.02,.72,.42],[-.06,.62,.20]);if(point>.4){mf='point';of='cup'}hx-=.16*point;b-=.05*point;
    if(laugh>.01){const j=sin(t*15);put(laugh,[-.16,.14+.01*j,.19],[-.05,.02,.24]);mf=of='flat';b+=(.24+.03*j)*laugh;hx+=.05*laugh;hz+=.14*sin(t*3)*laugh}
    put(oh,[-.045,.68,.17],[-.045,.68,.17]);if(oh>.4)mf=of='flat';l+=.02*oh;
    put(tip,[-.10,.52,.42],[-.12,.50,.42]);if(tip>.4)mf=of='open';l+=.045*tip;b+=.08*tip;
    put(hold,[-.15,.40,.20],[-.16,.37,.20]);if(hold>.4)mf=of='cup';hx+=.26*hold;hz+=.18*sin(t*1.7)*hold;by+=.28*sin(t*2.2)*hold;
    put(moon,[-.04,.92,.22],[.12,.12,.12]);if(moon>.4)mf='cup';hx-=.34*moon;b-=.08*moon;l+=.03*moon;c.hip(.05*moon);
    put(give,[-.10,.50,.42],[-.12,.47,.42]);if(give>.4)mf=of='open';b+=.06*give;
    c.main(m,{splay:.45,turn:got+hold+give>.4?.8:.2});c.other(o,{splay:.45,turn:got+hold+give>.4?.8:.2});c.main.f=mf;c.other.f=of;c.head(hx,hy,hz);c.back(b,by,0);c.lift(l);
    c.mood=ready>.4?'surprise':clap>.3||laugh>.3?'laugh':point>.4?'mischief':oh>.4?'surprise':tip>.4?'awe':hold>.4?'tender':moon>.4?'awe':wind>.4?'intent':wait>.4?'mischief':'joy';
  }};
  const r=perform('__duet',1e3,out,{side:role==='him'?-1:-1,width,seed,small});delete habits.__duet;return r;
}
