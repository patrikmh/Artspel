import bank from './samples.js';
import {assetURL} from '../assets.js';
// A small jazz band made of real instruments, recorded one note at a time, and
// a conductor who knows what comes next. Everything is planned a fifth of a
// second ahead and lands where the beat is.
const {min,max,floor,round,abs,random,exp,PI,cos}=Math,sat=x=>min(1,max(0,x));
export const SWING=.63;
// Where eighth note n lies, counted in beats, when every pair of them limps.
export const eighth=(n,swing=SWING)=>floor(n/2)+(n%2?swing:0);
export const blues=[0,0,0,0,5,5,0,0,7,5,0,7],hz=m=>440*2**((m-69)/12);
export function makeBand(sound){
  let ctx=null,door_=null,through=null,bus=null,wet=null,hall=null,duck=null;const buffers=new Map(),shift=new Map(),playing=new Set(),voices={};
  function connect(){
    if(ctx)return true;const s=sound.graph?.();if(!s?.ctx)return false;ctx=s.ctx;bus=ctx.createGain();bus.gain.value=.9;duck=ctx.createGain();door_=ctx.createBiquadFilter();door_.type='lowpass';door_.frequency.value=20000;door_.Q.value=.4;through=ctx.createGain();bus.connect(door_);door_.connect(through);through.connect(duck);duck.connect(s.music||s.master);
    wet=ctx.createGain();wet.gain.value=.16;hall=ctx.createConvolver();hall.buffer=room(.75);wet.connect(hall);hall.connect(door_);return true;
  }
  function room(seconds,bright=5200){const rate=ctx.sampleRate,n=floor(seconds*rate),b=ctx.createBuffer(2,n,rate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let low=0;for(let i=0;i<n;i++){const t=i/rate,k=1-exp(-6.283*bright*(.2+.8*exp(-3*t/seconds))/rate);low+=k*(random()*2-1-low);d[i]=low*exp(-6.9*t/seconds)*min(1,t/.004)}for(const [t,a] of [[.0071,.5],[.0113,-.4],[.0191,.32],[.0277,-.25]])d[floor((t+c*.0013)*rate)]+=a*3}return b}
  const space=(seconds,amount=.16)=>{if(!connect())return;hall.buffer=null;try{hall.buffer=room(seconds)}catch{const h=ctx.createConvolver();h.buffer=room(seconds);wet.disconnect();hall.disconnect();hall=h;wet.connect(h);h.connect(door_)}wet.gain.value=amount};
  // The files carry a click at the start: it says how far the packing moved them.
  function load(name){
    if(!connect())return Promise.reject(Error('no sound yet'));if(!buffers.has(name)){const q=fetch(assetURL('ny-'+name+'.mp3')).then(r=>{if(!r.ok)throw Error(name);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{if(bank[name]){const d=b.getChannelData(0),n=min(d.length,floor(.2*b.sampleRate));let p=0,at=0;for(let i=0;i<n;i++)if(abs(d[i])>p){p=abs(d[i]);at=i}shift.set(name,p>.2?at/b.sampleRate-.0503:0)}q.ready=b;return b});q.catch(()=>buffers.delete(name));buffers.set(name,q)}return buffers.get(name);
  }
  const ready=(...names)=>names.every(n=>buffers.get(n)?.ready);
  function strike(name,clip,when,{vel=1,rate=1,pan=0,send=.5,dur=null,release=.08,tone=0,bend=0,attack=0}={}){
    const b=buffers.get(name)?.ready;if(!b||!clip)return null;const t=max(ctx.currentTime+.001,when),src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=b;src.playbackRate.value=rate;if(bend){src.playbackRate.setValueAtTime(rate*2**(bend/12),t);src.playbackRate.exponentialRampToValueAtTime(rate,t+.09)}
    if(attack){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vel,t+attack)}else g.gain.setValueAtTime(vel,t);let end=g;if(tone){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=tone;g.connect(f);end=f}if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;end.connect(p);end=p}
    src.connect(g);end.connect(name==='street'?duck:bus);if(send&&name!=='street'||send&&through.gain.value>.98){const s=ctx.createGain();s.gain.value=send;end.connect(s);s.connect(wet)}const L=clip[1]/rate,stop=dur?min(L,dur):L;if(dur&&dur<L){g.gain.setValueAtTime(vel,t+dur);g.gain.setTargetAtTime(0,t+dur,release/3)}
    src.start(t,max(0,clip[0]+(shift.get(name)||0)-.001),(stop+release*1.6)*rate);const q={src,g,t,name};playing.add(q);src.onended=()=>{playing.delete(q);g.disconnect()};return q;
  }
  // The nearest recorded note, pulled into tune.
  const pick=(name,midi,want)=>{let best=null,d=99;for(const c of bank[name]){if(want&&!want(c))continue;const e=abs(c[2]-midi)+random()*.2;if(e<d){d=e;best=c}}return best};
  const inst={
    upright(midi,when,{vel=.7,dur=.5,pan=-.12,...o}={}){const c=pick('upright',midi,c=>c[3]===(vel>.55?2:1));return strike('upright',c,when,{vel:(vel>.55?vel*.62:vel*1.5)*1.0,rate:2**((midi-c[2])/12),dur,pan,release:.14,...o})},
    grand(midi,when,{vel=.7,dur=.6,pan=.05,...o}={}){const c=pick('grand',midi,c=>c[3]===(vel>.6?2:1));return strike('grand',c,when,{vel:(vel>.6?vel*.62:vel*1.35),rate:2**((midi-c[2])/12),dur,pan,release:.22,send:.8,...o})},
    bass(midi,when,{vel=.8,dur=.42,...o}={}){const c=pick('bass',midi,c=>c[3]===(vel>.62?2:1));return strike('bass',c,when,{vel:(vel>.62?vel*.80:vel*1.25),rate:2**((midi-c[2])/12),dur,release:.07,send:.22,...o})},
    tenor(midi,when,{vel=.75,dur=.4,...o}={}){const kind=dur<.17?'st':dur>.85?'vb':'nv',c=pick('tenor',midi,c=>c[3]===kind&&(kind!=='nv'||c[4]===(vel>.62?3:2)))||pick('tenor',midi,c=>c[3]==='nv');return strike('tenor',c,when,{vel:vel*.62,rate:2**((midi-c[2])/12),dur,pan:.14,release:.06,send:.8,attack:.006,bend:o.scoop?-1:0,...o})},
  };
  const kitpan={ride:.35,bell:.35,flat:.3,hat:-.35,half:-.35,open:-.35,pedal:-.35,crash:.4,high:-.1,low:.3};
  function drum(tag,when,vel=.7,o={}){const set=bank.kit.filter(c=>c[2]===tag);if(!set.length)return null;const i=min(set.length-1,floor(sat(vel)*set.length*.999)),near=set.slice(max(0,i-1),i+1),c=near[floor(random()*near.length)];return strike('kit',c,when,{vel:.30+.62*vel,send:tag==='kick'?.12:.5,...o,pan:(o.pan??0)*1+(o.pan===undefined?(kitpan[tag]||0)*.0:0)})}
  function street(tag,when=0,{vel=.7,rate=1,pan=0,take,...o}={}){const set=bank.street.filter(c=>c[2]===tag);if(!set.length||!ready('street'))return null;return strike('street',set[take===undefined?floor(random()*set.length):take%set.length],when||ctx.currentTime,{vel,rate,pan,send:.3,...o})}
  // ——— The conductor ———
  let clock=null;
  // tune.play(step, when, length of a beat, api) is asked for every eighth.
  function start(tune,{bpm=126,swing=SWING,from=.25,step=0}={}){
    if(!connect())return null;stop(.05);const beat=60/bpm;clock={tune,beat,swing,t0:ctx.currentTime+from-eighth(step,swing)*beat,step,first:step,bpm};plan();return clock;
  }
  function plan(){
    if(!clock)return;const c=clock,now=ctx.currentTime;if(now-(c.t0+eighth(c.step,c.swing)*c.beat)>1.2){const lost=floor((now-c.t0)/c.beat)+1-floor(c.step/2);c.t0+=lost*c.beat}
    for(let i=0;i<8;i++){const when=c.t0+eighth(c.step,c.swing)*c.beat;if(when>now+.22)break;const n=c.step++;try{c.tune.play(n,when,c.beat,api)}catch(e){console.warn('Band',e)}if(c!==clock)return}
  }
  const stop=(fade=.25)=>{clock=null;if(!ctx)return;for(const q of playing){if(q.name==='street')continue;q.g.gain.cancelScheduledValues(ctx.currentTime);q.g.gain.setTargetAtTime(0,ctx.currentTime,fade/3);try{q.src.stop(max(q.t,ctx.currentTime)+fade*2)}catch{}}};
  // Which beat it is right now, with a fraction. Null when nobody plays.
  const now=()=>clock?max(0,(ctx.currentTime-clock.t0)/clock.beat):null;
  const level=(v,t=.3)=>{if(duck)duck.gain.setTargetAtTime(v,ctx.currentTime,t)};
  // Heard through a door: how much of it, and how muffled. The street's own noises go the same way, so it is only used for music.
  const door=(gain=1,tone=20000,t=.25)=>{if(!door_)return;door_.frequency.setTargetAtTime(tone,ctx.currentTime,t);through.gain.setTargetAtTime(gain,ctx.currentTime,t)};
  // ——— Records ———
  const machines=new Map();
  function record(name,{horn=true,vol=.5,pan=0,at=0,loop=false}={}){
    if(!connect())return null;const old=machines.get(name);if(old)return old;const q={name,gain:ctx.createGain(),panner:ctx.createStereoPanner?.(),on:true};q.gain.gain.value=0;const lo=ctx.createBiquadFilter(),hi=ctx.createBiquadFilter(),peak=ctx.createBiquadFilter();lo.type='highpass';lo.frequency.value=horn?230:160;hi.type='lowpass';hi.frequency.value=horn?3600:3000;peak.type='peaking';peak.frequency.value=horn?1150:900;peak.gain.value=horn?5:3;peak.Q.value=.8;
    lo.connect(hi);hi.connect(peak);peak.connect(q.gain);let end=q.gain;if(q.panner){q.gain.connect(q.panner);end=q.panner}end.connect(sound.graph().sounds||sound.graph().master);q.tone=hi;machines.set(name,q);q.vol=vol;q.pan=pan;
    load('rec-'+name).then(b=>{if(!q.on)return;q.src=ctx.createBufferSource();q.src.buffer=b;q.src.loop=loop;q.src.connect(lo);q.src.start(ctx.currentTime+.05,at%b.duration);q.began=ctx.currentTime-at;q.src.onended=()=>{machines.delete(name);buffers.delete('rec-'+name);q.on=false;q.ended?.()};q.gain.gain.setTargetAtTime(q.vol,ctx.currentTime,.15)}).catch(()=>{machines.delete(name);q.on=false});
    q.place=(v,p=0,tone=0)=>{q.vol=v;if(q.src)q.gain.gain.setTargetAtTime(v,ctx.currentTime,.18);q.panner?.pan.setTargetAtTime(max(-1,min(1,p)),ctx.currentTime,.15);if(tone)hi.frequency.setTargetAtTime(tone,ctx.currentTime,.2)};
    q.stop=(fade=.5)=>{q.on=false;machines.delete(name);q.gain.gain.setTargetAtTime(0,ctx.currentTime,fade/3);try{q.src?.stop(ctx.currentTime+fade*2)}catch{}};return q;
  }
  // The air of the city, in a loop with its seam hidden.
  let air=null;
  function breathe(v,tone=20000){if(!connect())return;if(!air){if(v<=0)return;air={g:ctx.createGain(),f:ctx.createBiquadFilter()};air.g.gain.value=0;air.f.type='lowpass';air.f.frequency.value=tone;air.f.connect(air.g);air.g.connect(sound.graph().sounds||sound.graph().master);load('air').then(b=>{if(!air)return;air.src=ctx.createBufferSource();air.src.buffer=b;air.src.loop=true;air.src.loopStart=.6;air.src.loopEnd=.6+28;air.src.connect(air.f);air.src.start(0,.6+random()*28)}).catch(()=>{air=null})}air.g.gain.setTargetAtTime(v,ctx.currentTime,.4);air.f.frequency.setTargetAtTime(tone,ctx.currentTime,.3)}
  const silence=()=>{stop(.3);for(const q of [...machines.values()])q.stop(.3);if(air){air.g.gain.setTargetAtTime(0,ctx.currentTime,.2);const a=air;air=null;try{a.src?.stop(ctx.currentTime+1.2)}catch{}}};
  const api={...inst,drum,street,strike,start,stop,plan,now,level,door,load,ready,record,machines,breathe,space,silence,voices,connect,get ctx(){return ctx},get clock(){return clock},get time(){return ctx?ctx.currentTime:0}};return api;
}
// ——— What a rhythm section does without being asked ———
const boogie=[[0,4,7,9,10,9,7,4],[0,12,4,12,7,12,9,12],[0,7,9,7,10,7,9,7],[0,0,4,4,7,7,9,9]];
export const leftHand=(kind,step,root)=>root+boogie[kind%4][step%8];
export function ride(b,step,when,beat,{vel=.5,density=1}={}){const e=step%8;if(e%2===0||e===3||e===7)b.drum('ride',when,vel*(e%4===2?1.05:e%2?.62:.88)*density);if(e===2||e===6)b.drum('pedal',when,.55*vel+.2)}
export function shuffle(b,step,when,beat,{vel=.5}={}){const e=step%8;b.drum('hat',when,vel*(e%2?.45:.8));if(e===2||e===6)b.drum('soft',when,vel*.9);if(e===0||e===4)b.drum('kick',when,vel*.55)}
// A bass that walks: it aims for the next root and arrives from next door.
export function walk(root,next,beat,rand=Math.random){const s=[0,rand()<.5?4:3,7,rand()<.5?9:10];if(beat===3)return next+(rand()<.5?-1:rand()<.6?1:-5);return root+(beat===0?0:beat===1?(rand()<.7?s[1]:5):(rand()<.7?s[2]:s[3]))}
export const comp={maj:[4,9,14],dom:[4,10,14],alt:[10,14,17]};
