import {assetURL} from './assets.js';
import {hits,echoes,lands,loops,music,lines} from './soundbank.js';
import {cast,voices} from './cast.js';
import {phrases,script} from './phrases.js';
import {takes} from './ny/voicebank.js';
// The recorded world: voices, foley, places that sound from where they stand,
// and a score that listens to what the traveller is doing. Everything loads in
// the background, and a missing file only means one thing less to hear.
const {min,max,hypot,sin,cos,exp,random,floor}=Math;
const sat=x=>min(1,max(0,x));
// The mix, measured in the game itself: somebody close by speaks at -19 LUFS,
// music and places lie eight to ten below that and step back when they do.
const PRE=.25,SCORE=1.45,BEDS=1.25;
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
// New York has a cast of its own, and every line is looked up by its words.
for(const id in takes)who.set('ny-'+id,'ny-'+id);
export const recorded=(voice,text)=>{const id=who.get(voice),own=typeof id==='string'&&id.startsWith('ny-')?takes[id.slice(3)]?.[text]:null;if(own)return {id,i:text,at:own[0],length:own[1],size:own[2]};const i=reels.get(id)?.get(plain(text));return id&&lines[id]?.[i]?{id,i,at:lines[id][i][0],length:lines[id][i][1],size:lines[id][i][2]}:null};
export const isRecorded=voice=>who.has(voice);

// Which piece belongs to a moment. Pure, so the choices can be tested.
export function chooseCue({mode='play',started=true,world=0,x=0,z=0,speaker='',study='',s={},fiddle=0,eyes=0}){
  if(!started)return ['theme',.8];
  if(mode==='sunrise')return ['dawn',.95];
  if(mode==='memory')return study==='coal'?['tension',.5]:study==='chairs'?['tender',.6]:study==='sun'?['dawn',.85]:['night',.7];
  // Broadway has a trio of its own. The other paintings have one piece each.
  if(world===4)return [null,0];
  if(world>1)return [['garden','winter',,'coast'][world-2],mode==='play'?.62:.5];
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

// Which room the steps and the voices ring in, and how much of it is heard:
// seconds of tail, how bright it is, first echoes, share for sounds, for voices.
const rooms={hall:[2.6,5200,[.019,.031,.047],.42,.26],street:[.9,4200,[.034,.061,.083],.2,.13],open:[1.7,2200,[.16,.27],.09,.06],mine:[2.7,2400,[.012,.023,.041],.6,.42],house:[.55,4600,[.006,.011,.017],.3,.22],snow:[.4,1500,[.12],.08,.05],sky:[3.4,2800,[.21],.3,.2],shore:[2.2,2000,[.3],.12,.08]};
export function chooseRoom({mode='play',started=true,world=0,x=0,z=0,study='',indoors=false}){
  if(!started)return 'hall';
  if(mode==='memory'||world===1&&x===300)return study==='coal'?'mine':study==='chairs'?'house':'sky';
  if(world===1)return indoors?'house':edge(x,z)>.35?'sky':hypot(x-1,z+9)<21?'street':'open';
  return ['hall',,'open','snow','street','shore'][world]||'open';
}
function tail(ctx,[seconds,bright,first]){
  const rate=ctx.sampleRate,n=floor(seconds*1.15*rate),b=ctx.createBuffer(2,n,rate);
  for(let c=0;c<2;c++){
    const d=b.getChannelData(c);let low=0,soft=0;
    for(let i=0;i<n;i++){
      // The treble is swallowed first, as it is by plaster, straw and grass.
      const t=i/rate,k=1-exp(-6.283*bright*(.25+.75*exp(-2.4*t/seconds))/rate);low+=k*(random()*2-1-low);soft+=k*(low-soft);
      d[i]=soft*exp(-6.9*t/seconds)*min(1,t/.02)*2.4;
    }
    first.forEach((t,j)=>{const at=floor((t+.0017*c*(j%2?-1:1))*rate);for(let i=0;i<40&&at+i<n;i++)d[at+i]+=(j%2?-1:1)*.5*.7**j*sin(3.14*i/40)});
  }
  return b;
}

export function makeSoundscape(){
  let ctx,sfx,talk,score,beds,echo,world=-1;
  // What the player has chosen in the menu, zero to one.
  const levels={voices:1,sounds:1,music:1},knobs={};
  const buffers=new Map(),layers=new Map();
  function connect(context,master){
    ctx=context;
    const knob=k=>{const g=ctx.createGain();g.gain.value=levels[k];g.connect(master);return knobs[k]=g},bus=(v,to)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g};
    const voices=knob('voices'),sounds=knob('sounds');
    sfx=bus(1.3,sounds);talk=bus(1.32,voices);score=bus(SCORE,knob('music'));beds=bus(BEDS,sounds);
    // One room at a time. Steps and voices share it, so they stand in the same place.
    if(ctx.createConvolver){const wet=bus(0,master),send=v=>{const g=ctx.createGain();g.gain.value=v;return g},a=send(.3),b=send(.2);sfx.connect(a);talk.connect(b);echo={hall:null,wet,a,b,name:'',next:'',turn:0,made:{}}}
    load('s-foley').catch(()=>{});
  }
  function mix(name,value){
    if(name in levels&&Number.isFinite(+value)){levels[name]=sat(+value);if(ctx)knobs[name].gain.setTargetAtTime(levels[name]**1.6,ctx.currentTime,.05)}
    return {...levels};
  }
  // Fade the old room out before the walls move.
  function enter(name){
    if(!echo||!rooms[name])return;const t=ctx.currentTime;
    if(name!==echo.next){echo.next=name;echo.turn=echo.name?t+.35:t;if(echo.name)echo.wet.gain.setTargetAtTime(0,t,.09)}
    if(echo.name!==echo.next&&t>=echo.turn){
      const r=rooms[echo.name=echo.next];
      // Every room is a convolver of its own. Some browsers let one be filled only once.
      let hall=echo.made[name];if(!hall){hall=echo.made[name]=ctx.createConvolver();hall.buffer=tail(ctx,r);hall.connect(echo.wet)}
      if(echo.hall!==hall){for(const g of [echo.a,echo.b]){if(echo.hall)g.disconnect(echo.hall);g.connect(hall)}echo.hall=hall}
      echo.a.gain.setTargetAtTime(r[3]*levels.sounds,t,.05);echo.b.gain.setTargetAtTime(r[4]*levels.voices,t,.05);echo.wet.gain.setTargetAtTime(1,t,.12);
    }
  }
  function load(name){
    if(!ctx)return Promise.reject();
    let q=buffers.get(name);
    if(!q){
      q={ready:null,used:0};
      q.wait=packed(name).then(b=>ctx.decodeAudioData(b.slice(0))).then(b=>q.ready=b);
      // A failed file is forgotten, and asked for again a while later.
      q.wait.catch(()=>setTimeout(()=>{if(buffers.get(name)===q)buffers.delete(name)},5000));buffers.set(name,q);
    }
    q.used=ctx.currentTime;return q.wait;
  }
  // The reels are fetched together, three at a time and the family first, but a
  // line is unpacked only when it is spoken. A whole reel would weigh a hundred
  // times more than the sentence, and make the first word late.
  const files=new Map(),wanted=[];let fetching=0;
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
  function gather(){while(fetching<3&&wanted.length){fetching++;const done=()=>{fetching--;gather()};packed(wanted.shift()).then(done,done)}}
  const spoken=new Map();
  function line(clip){
    const key=clip.id+clip.i;let b=spoken.get(key);
    if(b)spoken.delete(key);else b=packed('v-'+clip.id).then(f=>ctx.decodeAudioData(f.slice(clip.at,clip.at+clip.size))).then(a=>b.ready=a);
    b.catch(()=>spoken.delete(key));spoken.set(key,b);if(spoken.size>14)spoken.delete(spoken.keys().next().value);return b;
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
  const last={},family=name=>hits[name]?['s-foley',hits[name]]:lands[name]?['s-lands',lands[name]]:['s-memories',echoes[name]];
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
      l.gain=chain(beds,pan,0,tone);l.level=0;const start=random()*loops[name];
      // Water, wind and leaves play twice at once, half a lap and a shade of
      // pitch apart. The two never meet again, so the ear finds no loop.
      const twice=name!=='fiddle'&&name!=='clock';
      l.src=(twice?[[1,.78,0],[.937,.6,.5]]:[[1,1,0]]).map(([rate,volume,lap])=>{
        const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=b;src.loop=true;src.loopStart=PRE;src.loopEnd=PRE+loops[name];src.playbackRate.value=rate;g.gain.value=volume;src.connect(g);g.connect(l.gain);src.start(ctx.currentTime,PRE+(start+lap*loops[name])%loops[name]);return src;
      });
    }
    if(!l.src)return;
    if(Math.abs(level-l.level)>.008||level===0&&l.level){l.level=level;l.gain.gain.setTargetAtTime(level,ctx.currentTime,.35)}
    l.gain.panner?.pan.setTargetAtTime(max(-1,min(1,pan)),ctx.currentTime,.15);
    if(level<.012){l.quiet=(l.quiet||0)+1;if(l.quiet>400){l.src.forEach(a=>a.stop());l.src=null;l.quiet=0;buffers.delete('s-'+name)}}else l.quiet=0;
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
    const asked=performance.now(),late=volume>=.95?5000:1400;
    line(clip).then(b=>{
      if(q.cancelled)return;if(performance.now()-asked>late){speaking.delete(clip.id);return}
      q.src=ctx.createBufferSource();q.src.buffer=b;q.gain=chain(talk,pan,volume,20000);q.src.connect(q.gain);
      q.until=ctx.currentTime+clip.length;q.since=ctx.currentTime;q.src.start();q.src.onended=()=>{if(speaking.get(clip.id)===q)speaking.delete(clip.id)};
    }).catch(()=>{if(speaking.get(clip.id)===q)speaking.delete(clip.id)});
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
    const b=q.src.buffer,data=b.getChannelData(0),n=floor((ctx.currentTime-q.since)*b.sampleRate);let sum=0,k=0;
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
  const distant=['mine','arles','heights','cage','updraft','gas'],silence=[0,0];
  let knockAt=0,cawAt=8,cockAt=20,bellAt=24,creakAt=11,winded=0,stepCount=0,shut=false;
  function tick(dt,q){
    if(!ctx)return;const {s,mode,yaw=0,eyes=0,speed=0,effort=0,fiddle=0,flock=false}=q,t=ctx.currentTime;
    if(s.world!==world){world=s.world;if(world>1)load('s-lands').catch(()=>{});for(const [k,l] of layers){bed(k,0);l.src?.forEach(a=>a.stop(ctx.currentTime+2.5));layers.delete(k);buffers.delete('s-'+k)}if(world===1){wanted.length=0;wanted.push(...['vincent','boy','hero',...reels.keys()].filter((k,i,a)=>a.indexOf(k)===i).map(k=>'v-'+k));gather()}}
    const inside=q.started?1-.72*eyes:0;
    if(echo)try{enter(chooseRoom({...q,world:s.world,x:s.x,z:s.z}))}catch(e){console.warn('Room',e);echo=null}
    if(q.started&&!world){
      const [c,cp]=near(s,0,q.clockZ??-11,15,yaw);
      bed('hall',.75*inside);bed('clock',.05+.34*c*inside,cp);
      let lamp=0,lp=0;for(const [x,z] of q.lamps||[]){const [a,b]=near(s,x,z,5,yaw);if(a>lamp){lamp=a;lp=b}}
      bed('flame',.3*lamp*inside,lp);
    }
    if(q.started&&world===1){
      const river=26+exp(-((s.z+35)**2)/54)*5.5+1.85*sin((s.z+13)*.27)+1.2*sin((s.z+13)*.14),rd=max(0,Math.abs(s.x-river)-1.7);
      const side=(river-s.x)*cos(yaw)/(rd+2);
      bed('stream',sat(1-rd/21)**2*.8*inside,max(-.8,min(.8,side)),rd>9?2600:0);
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
    // The other paintings have a place of their own to stand in.
    if(q.started&&s.world===2)bed('pond',.62*inside);
    if(q.started&&s.world===3){
      const [f,fp]=near(s,-6,9.2,11,yaw),[w,wp]=near(s,24,6,16,yaw);bed('flame',.62*f*inside,fp);
      cawAt-=dt;if(cawAt<0){cawAt=11+16*random();hit('caw',{volume:.05+.08*random(),pan:random()*1.4-.7,tone:1800,vary:.1})}
      if(s.winter?.mill&&w>.02){knockAt-=dt;if(knockAt<0){knockAt=3.4+2.6*random();hit('groan',{volume:.5*w,pan:wp,vary:.08})}}
    }
    if(q.started&&s.world===5)bed('sea',.6*inside,.22*sin(t*.05));
    bed('snowfield',q.place?.snowfield?.[0]||(s.world===3?.6*inside:0));
    // Inside a memory only what belongs to it is heard.
    for(const name of distant){const [v,p]=q.place?.[name]||silence;bed(name,v,p)}
    // Out of breath after a run, once, close to the listener.
    if(speed>2.5)winded=max(winded,effort);else if(speed<.12&&winded>.5&&mode==='play'){hit('breath',{volume:.22*winded,vary:.02});winded=0}else winded=max(0,winded-dt*.12);
    // Eyes closed: the picture goes away, and so does nearly everything else.
    const dark=eyes>.5;if(dark!==shut){shut=dark;if(dark&&q.started&&world<2)sting('dread',.34)}
    const anybody=[...speaking.values()].some(a=>a.until>t),goal=(anybody?.5:1)*(1-.8*eyes);
    if(Math.abs(goal-duck)>.02){duck=goal;score.gain.setTargetAtTime(SCORE*duck,t,anybody?.14:.8);beds.gain.setTargetAtTime(BEDS*(anybody?.66:1),t,.3)}
    const [name,level]=chooseCue({...q,world:s.world,x:s.x,z:s.z,eyes});play(name,level);
  }
  // Heel, cloth and bag. The ground decides the family.
  function footstep({surface,force=1,pan=0,delay=0,run=0}){
    const [file,set]=family(surface);if(!ctx||!set)return false;if(!have(file)){load(file).catch(()=>{});return false}stepCount++;
    const base={marble:.46,carpet:.34,grass:.36,cobble:.46,wood:.5,goo:.55,canvas:.5,snow:.46,tile:.46,gravel:.42,wade:.5,sand:.44}[surface]??.45;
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
  return {connect,knobs:()=>({...knobs}),mix,tick,hit,bed,say,level,place,seconds,hush,sting,footstep,stroke,load,
    has:name=>!!(ctx&&have(name)),quiet(){for(const id of [...speaking.keys()])hush(id)},get ready(){return !!(ctx&&have('s-foley'))}};
}
