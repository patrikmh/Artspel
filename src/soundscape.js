import {assetURL} from './assets.js';
import {hits,echoes,loops,music,lines} from './soundbank.js';
import {cast,voices} from './cast.js';
import {phrases,script} from './phrases.js';
// The recorded world: voices, foley, places that sound from where they stand,
// and a score that listens to what the traveller is doing. Everything loads in
// the background, and a missing file only means one thing less to hear.
const {min,max,hypot,sin,cos,exp,random,floor}=Math;
const sat=x=>min(1,max(0,x));
const PRE=.25;
// Which line of a person's reel holds a given text, English or Swedish.
const plain=t=>t.toLowerCase().replace(/[^a-zåäöéè0-9]+/g,'');
const reels=new Map(),who=new Map();
function register(id,voice,talk=[],from='talk'){
  const reel=new Map(),p=phrases[id]||{};
  script(id,talk).forEach((t,i)=>reel.set(plain(t),i));
  for(const [en,sv] of [...talk.flat(),...Object.values(p).flat()])if(reel.has(plain(en)))reel.set(plain(sv),reel.get(plain(en)));
  reels.set(id,reel);who.set(voice,id);
}
for(const c of cast)register(c.id,c.voice,c.talk);
register('vincent',voices.Vincent);register('boy',voices["The boy"]);register('woman',voices['The woman by the well']);register('hero',voices.hero);
export const recorded=(voice,text)=>{const id=who.get(voice),i=reels.get(id)?.get(plain(text));return id&&lines[id]?.[i]?{id,i,at:lines[id][i][0],length:lines[id][i][1]}:null};
export const isRecorded=voice=>who.has(voice);

// Which piece belongs to a moment. Pure, so the choices can be tested.
export function chooseCue({mode='play',started=true,world=0,x=0,z=0,speaker='',study='',s={},fiddle=0,eyes=0}){
  if(!started)return ['theme',.8];
  if(mode==='sunrise')return ['dawn',.95];
  if(mode==='memory')return study==='coal'?['tension',.5]:study==='chairs'?['tender',.6]:study==='sun'?['dawn',.85]:['night',.7];
  if(world===4)return [null,0];
  if(world>1)return [null,0];
  if(!world)return s.finished?['theme',.5]:['museum',.62];
  if(mode==='art')return study==='dawn'?['dawn',.8]:study==='crows'||study==='wind'||study==='orbit'?['tension',.62]:['tender',.55];
  if(mode==='dialogue'&&/^(Vincent|The boy)$/.test(speaker))return ['tender',.62];
  if(edge(x,z)>.35)return ['canvas',.75];
  if(s.finished&&!s.nightAgain)return ['dawn',.62];
  const storm=hypot(x+79,z+16)<34&&!s.crows,dry=hypot(x-49,z+106)<26&&!s.mill;
  if(storm||dry)return ['tension',.6];
  if(fiddle>.3)return ['village',.12];
  if(hypot(x-1,z+9)<20)return ['village',.5];
  return ['night',.6];
}
// How far out on the bare canvas somebody is standing, zero to one.
export const edge=(x,z)=>sat((9.4-hypot(x+40,z-20))/4);

export function makeSoundscape(){
  let ctx,out,sfx,talk,score,beds,world=-1;
  const buffers=new Map(),layers=new Map();
  function connect(context,master){
    ctx=context;
    const bus=v=>{const g=ctx.createGain();g.gain.value=v;g.connect(master);return g};
    sfx=bus(1);talk=bus(1.25);score=bus(.62);beds=bus(.9);out=master;
    load('s-foley');
  }
  function load(name){
    if(!ctx)return Promise.reject();
    let q=buffers.get(name);
    if(!q){
      q={ready:null,used:0};
      q.wait=packed(name).then(b=>ctx.decodeAudioData(b.slice(0))).then(b=>q.ready=b);
      // A failed file is forgotten, and asked for again a while later.
      q.wait.catch(()=>setTimeout(()=>{if(buffers.get(name)===q)buffers.delete(name)},5000));buffers.set(name,q);
      if(name.startsWith('v-'))q.wait.then(trim,()=>{});
    }
    q.used=ctx.currentTime;return q.wait;
  }
  // Voices are fetched together but unpacked only when somebody speaks: eighteen
  // open reels would weigh far more than a phone should carry.
  const files=new Map();
  function packed(name){
    let f=files.get(name);
    if(!f){
      f=fetch(assetURL(name+'.mp3')).then(r=>{if(!r.ok&&r.status)throw new Error(name);return r.arrayBuffer()});
      const forget=()=>{if(files.get(name)===f)files.delete(name)};
      if(name.startsWith('v-'))f.catch(forget);else f.then(forget,forget);
      files.set(name,f);
    }
    return f;
  }
  function trim(){
    const idle=[...buffers].filter(([k,q])=>k.startsWith('v-')&&q.ready&&!speaking.has(k.slice(2))).sort((a,b)=>b[1].used-a[1].used).slice(5);
    for(const [k] of idle)buffers.delete(k);
  }
  const have=name=>{const q=buffers.get(name);if(q)q.used=ctx.currentTime;return q?.ready};
  function chain(target,pan,volume,tone){
    const g=ctx.createGain();g.gain.value=volume;let end=g;
    if(tone){const f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=tone;g.connect(f);g.tone=f;end=f}
    if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=max(-1,min(1,pan||0));end.connect(p);p.connect(target);g.panner=p}else end.connect(target);
    return g;
  }
  // One take out of a family, never the same twice in a row. The sounds of the
  // memories have a file of their own, fetched the first time one is needed.
  const last={},family=name=>hits[name]?['s-foley',hits[name]]:['s-memories',echoes[name]];
  function hit(name,{volume=1,pan=0,rate=1,vary=.06,delay=0,take,tone}={}){
    const [file,set]=family(name),b=ctx&&set&&have(file);if(ctx&&set&&!b)load(file).catch(()=>{});if(!b||volume<.01)return 0;
    let i=take??floor(random()*set.length);if(take===undefined&&set.length>1&&i===last[name])i=(i+1)%set.length;last[name]=i;
    const [at,length]=set[i%set.length],src=ctx.createBufferSource(),r=rate*(1+(random()*2-1)*vary);
    src.buffer=b;src.playbackRate.value=r;src.connect(chain(sfx,pan,volume,tone));src.start(ctx.currentTime+delay,at,length);return length/r;
  }
  // A place that sounds. It fades in on approach and rests when far away.
  function bed(name,level,pan=0,tone){
    if(!ctx)return;let l=layers.get(name);
    if(!l){if(level<.012)return;layers.set(name,l={gain:null,level:0})}
    if(!l.src&&level>=.012){
      const b=have('s-'+name);if(!b){load('s-'+name).catch(()=>{});return}
      l.src=ctx.createBufferSource();l.src.buffer=b;l.src.loop=true;l.src.loopStart=PRE;l.src.loopEnd=PRE+loops[name];
      l.gain=chain(beds,pan,0,tone);l.src.connect(l.gain);l.src.start(0,PRE+random()*loops[name]*.8);l.level=0;
    }
    if(!l.src)return;
    if(Math.abs(level-l.level)>.008||level===0&&l.level){l.level=level;l.gain.gain.setTargetAtTime(level,ctx.currentTime,.35)}
    l.gain.panner?.pan.setTargetAtTime(max(-1,min(1,pan)),ctx.currentTime,.15);
    if(level<.012){l.quiet=(l.quiet||0)+1;if(l.quiet>400){l.src.stop();l.src=null;l.quiet=0}}else l.quiet=0;
  }
  // Speech. One mouth, one line: a new sentence ends the previous one.
  const speaking=new Map();
  function hush(id,fade=.06){
    const q=speaking.get(id);if(!q)return;speaking.delete(id);
    if(q.src){q.gain.gain.setTargetAtTime(0,ctx.currentTime,fade);q.src.stop(ctx.currentTime+fade*6)}q.cancelled=true;
  }
  function say(voice,text,volume=1,pan=0){
    const clip=recorded(voice,text);if(!clip)return 0;
    if(!ctx||volume<.02)return clip.length;
    hush(clip.id);const q={until:ctx.currentTime+clip.length+.1};speaking.set(clip.id,q);
    const start=()=>{
      const b=have('v-'+clip.id);if(!b||q.cancelled)return;
      q.src=ctx.createBufferSource();q.src.buffer=b;q.gain=chain(talk,pan,volume,20000);q.src.connect(q.gain);
      q.until=ctx.currentTime+clip.length;q.since=ctx.currentTime;q.at=clip.at;q.src.start(0,clip.at,clip.length);q.src.onended=()=>{if(speaking.get(clip.id)===q)speaking.delete(clip.id)};
    };
    if(have('v-'+clip.id))start();else{const asked=performance.now();load('v-'+clip.id).then(()=>{if(performance.now()-asked<(volume>=.95?5000:1400))start();else speaking.delete(clip.id)}).catch(()=>speaking.delete(clip.id))}
    return clip.length;
  }
  // A voice stays where its owner is: walk away in the middle of a sentence and
  // it falls behind you, turn your head and it moves to the other ear.
  function place(voice,volume,pan,tone=20000){
    const q=speaking.get(who.get(voice));if(!q?.src)return;const t=ctx.currentTime;
    q.gain.gain.setTargetAtTime(volume,t,.09);q.gain.panner?.pan.setTargetAtTime(max(-1,min(1,pan)),t,.08);q.gain.tone?.frequency.setTargetAtTime(tone,t,.12);
  }
  // Seconds of a recorded line.
  const seconds=(voice,text)=>recorded(voice,text)?.length||0;
  // How loud a voice is right now, zero to one. Null when nothing is playing.
  function level(voice){
    const id=who.get(voice),q=speaking.get(id);if(!q?.src||q.since===undefined)return null;
    const b=q.src.buffer,data=b.getChannelData(0),n=floor((q.at+ctx.currentTime-q.since)*b.sampleRate);let sum=0,k=0;
    for(let i=max(0,n-512);i<n+512&&i<data.length;i+=4){sum+=data[i]*data[i];k++}
    return k?sat((Math.sqrt(sum/k)-.018)/.2)**.8:0;
  }
  // The score. Two decks and a long crossfade, lower whenever anyone speaks.
  let deck=null,cue=null,duck=1,waiting=null;
  function play(name,level){
    if(!ctx)return;
    if(name===cue){if(deck&&Math.abs(deck.level-level)>.01){deck.level=level;deck.gain.gain.setTargetAtTime(level,ctx.currentTime,1.1)}return}
    if(name&&!have('m-'+name)){if(waiting!==name){waiting=name;load('m-'+name).catch(()=>{})}return}
    waiting=null;
    if(deck){const old=deck;old.gain.gain.setTargetAtTime(0,ctx.currentTime,1.15);old.src.stop(ctx.currentTime+7)}
    cue=name;deck=null;if(!name)return;
    const src=ctx.createBufferSource(),gain=ctx.createGain(),length=music[name];src.buffer=have('m-'+name);src.loop=true;src.loopStart=PRE;src.loopEnd=PRE+length;
    gain.gain.value=0;gain.gain.setTargetAtTime(level,ctx.currentTime+.25,1.4);src.connect(gain);gain.connect(score);src.start(ctx.currentTime,PRE);deck={src,gain,level};
    // Long pieces are large once decoded. Keep the two latest.
    const old=[...buffers].filter(([k,q])=>k.startsWith('m-')&&q.ready&&k!=='m-'+name).sort((a,b)=>b[1].used-a[1].used).slice(1);
    for(const [k,q] of old)if(ctx.currentTime-q.used>12)buffers.delete(k);
  }
  function sting(name,volume=.8){
    if(!ctx)return;const go=()=>{const b=have('m-'+name);if(!b)return;const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=b;g.gain.value=volume;src.connect(g);g.connect(score);src.start()};
    if(have('m-'+name))go();else load('m-'+name).then(go).catch(()=>{});
  }
  const near=(s,x,z,r,yaw=0)=>{
    const dx=x-s.x,dz=z-s.z,d=hypot(dx,dz),pan=d<.6?0:(dx*cos(yaw)+dz*sin(yaw))/d*min(1,d/5)*.75;
    return [sat(1-d/r)**1.7,pan];
  };
  const distant=['mine','snowfield','arles','heights','cage','updraft','gas'],silence=[0,0];
  let cawAt=8,cockAt=20,bellAt=24,creakAt=11,winded=0,stepCount=0,shut=false;
  function tick(dt,q){
    if(!ctx)return;const {s,mode,yaw=0,eyes=0,speed=0,effort=0,fiddle=0,flock=false}=q,t=ctx.currentTime;
    if(s.world!==world){world=s.world;for(const [k,l] of layers){bed(k,0);l.src?.stop(ctx.currentTime+2.5);layers.delete(k)}if(world===1)for(const id of reels.keys())packed('v-'+id).catch(()=>{})}
    const inside=q.started?1-.72*eyes:0;
    if(q.started&&!world){
      const [c,cp]=near(s,0,q.clockZ??-11,15,yaw);
      bed('hall',.75*inside);bed('clock',.05+.34*c*inside,cp);
      let lamp=0,lp=0;for(const [x,z] of q.lamps||[]){const [a,b]=near(s,x,z,5,yaw);if(a>lamp){lamp=a;lp=b}}
      bed('flame',.3*lamp*inside,lp);
    }
    if(q.started&&world===1){
      const river=26+exp(-((s.z+35)**2)/54)*5.5+1.85*sin((s.z+13)*.27)+1.2*sin((s.z+13)*.14),rd=max(0,Math.abs(s.x-river)-1.7);
      const side=(river-s.x)*cos(yaw)/(rd+2);
      bed('stream',sat(1-rd/21)**2*.95*inside,max(-.8,min(.8,side)),rd>9?2600:0);
      const [h,hp]=near(s,80,-43,30,yaw),[w,wp]=near(s,-79,-16,42,yaw),[m,mp]=near(s,49,-106,40,yaw),[f,fp]=near(s,2,-4,8,yaw),[l,lp]=near(s,14.4,-1.2,10,yaw),out=edge(s.x,s.z);
      bed('harbour',h*.9*inside,hp);bed('wheat',w*.9*inside,wp*.5);bed('mill',s.mill||hypot(s.x-49,s.z+106)<14?m*.85*inside:0,mp);
      bed('flame',s.light?f*.5*inside:0,fp);bed('linen',l*.5*inside,lp);
      // The night has its own air, the first morning has another.
      const morning=q.day||0,away=!!q.place;
      bed('night',away?0:(.5-.32*w-.3*out)*inside*(1-morning));bed('birds',away?q.place.birds?.[0]||0:(.62-.2*w-.35*out)*inside*morning,.35*sin(t*.045));bed('fiddle',fiddle*.8*inside,q.fiddlePan||0,fiddle<.45?2400:0);
      if(!away&&morning>.6&&mode==='play'){cockAt-=dt;if(cockAt<0){cockAt=55+60*random();const [k,kp]=near(s,-24,-16,80,yaw);hit('rooster',{volume:.05+.4*k,pan:kp,vary:.04,tone:k<.5?2600:0})}}
      if(!away&&(mode==='play'||mode==='dialogue')){
        cawAt-=dt;if(cawAt<0&&w>.05){cawAt=3.5+8*random()*(1.5-w);hit('caw',{volume:.18+.5*w,pan:max(-1,min(1,wp+random()*.9-.45)),vary:.1})}
        const [b,bp]=near(s,5,-18,95,yaw);bellAt-=dt;if(bellAt<0){bellAt=70+45*random();hit('bell',{volume:.12+.5*b,pan:bp,vary:.01,tone:b<.6?1900:0})}
        const [v,vp]=near(s,-4.2,-11,9,yaw);creakAt-=dt;if(creakAt<0){creakAt=16+17*random();if(v>.1)hit(s.well||!s.light?'bucket':'well',{volume:.4*v,pan:vp})}
      }
    }
    // Inside a memory only what belongs to it is heard.
    for(const name of distant){const [v,p]=q.place?.[name]||silence;bed(name,v,p)}
    // Out of breath after a run, once, close to the listener.
    if(speed>2.5)winded=max(winded,effort);else if(speed<.12&&winded>.5&&mode==='play'){hit('breath',{volume:.22*winded,vary:.02});winded=0}else winded=max(0,winded-dt*.12);
    // Eyes closed: the picture goes away, and so does nearly everything else.
    const dark=eyes>.5;if(dark!==shut){shut=dark;if(dark&&q.started&&world<2)sting('dread',.34)}
    const anybody=[...speaking.values()].some(a=>a.until>t),goal=(anybody?.5:1)*(1-.8*eyes);
    if(Math.abs(goal-duck)>.02){duck=goal;score.gain.setTargetAtTime(.62*duck,t,anybody?.18:.7);beds.gain.setTargetAtTime(.9*(anybody?.72:1),t,.3)}
    const [name,level]=chooseCue({...q,world:s.world,x:s.x,z:s.z,eyes});play(name,level);
  }
  // Heel, cloth and bag. The ground decides the family.
  function footstep({surface,force=1,pan=0,delay=0,run=0}){
    const [file,set]=family(surface);if(!ctx||!set)return false;if(!have(file)){load(file).catch(()=>{});return false}stepCount++;
    const base={marble:.5,carpet:.62,grass:.42,cobble:.55,wood:.6,goo:.6,canvas:.7,snow:.62,tile:.5}[surface]??.5;
    hit(surface,{volume:base*(.72+.3*force),pan,delay,rate:1+.05*run,vary:.07});
    if(stepCount%2===0)hit('bag',{volume:.055+.10*run,pan:.2,delay:delay+.05,vary:.1});
    if(stepCount%3===1)hit('cloth',{volume:.05+.08*run,pan:-pan,delay,vary:.12});
    return true;
  }
  const strokes=['brush','knife','finger'];let strokeUntil=0;
  function stroke(speed,tool){
    if(!ctx||!have('s-foley'))return false;const t=ctx.currentTime;
    if(t>strokeUntil){const v=min(1,.25+speed*.12);strokeUntil=t+hit(strokes[tool]||'brush',{volume:.35+.5*v,rate:.88+.22*v,vary:.1})*.72}
    return true;
  }
  return {connect,tick,hit,bed,say,level,place,seconds,hush,sting,footstep,stroke,load,
    quiet(){for(const id of [...speaking.keys()])hush(id)},get ready(){return !!(ctx&&have('s-foley'))}};
}
