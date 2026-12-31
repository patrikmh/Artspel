import {assetURL} from './assets.js';
import {onIce} from './december.js';
import {makeBoogieAudio} from './boogieAudio.js';
import {syllables} from './townsfolk.js';
import {makeSoundscape,isRecorded} from './soundscape.js';
// Everything that is heard passes here: recordings first, and a small synthetic
// stand-in for the seconds before they have arrived.
export function makeSound(){
 let enabled=true, ctx,master,noise,wind,brush=0,beat=0,grind=0;
 let windLevel=.05;const LOUD=.82;
 const blocks=makeBoogieAudio(),scape=makeSoundscape();
 // An iPhone set to silent mutes everything a page synthesises, but not a page
 // that is playing a track. This one is four seconds of almost nothing.
 let hush=null,away=false;
 const carry=on=>{
   try{
     if(on&&!hush&&globalThis.Audio){hush=new Audio(assetURL('hush.mp3'));hush.loop=true;hush.preload='auto';hush.setAttribute?.('playsinline','')}
     if(on)hush?.play()?.catch?.(()=>{});else hush?.pause();
   }catch{}
 };
 // Only a lifted finger, a click or a key counts as leave to make sound, and
 // the first one can be refused. Ask again at every touch until it is granted.
 const wake=()=>{if(!ctx||!enabled||away)return;if(ctx.state!=='running')ctx.resume().catch(()=>{});if(hush?.paused)carry(true)};
 const start=()=>{
   carry(true);
   if(!ctx)try{
     // A phone on silent still plays the game, like a film.
     try{if(globalThis.navigator?.audioSession)navigator.audioSession.type='playback'}catch{}
     ctx=new (window.AudioContext||window.webkitAudioContext)();
     master=ctx.createGain();master.gain.value=enabled?LOUD:0;
     // A hand on the last fader. It rests until many sounds meet, and then
     // nothing breaks up in a small loudspeaker.
     if(ctx.createDynamicsCompressor){
       const guard=ctx.createDynamicsCompressor(),trim=ctx.createGain();
       guard.threshold.value=-8;guard.knee.value=6;guard.ratio.value=14;guard.attack.value=.002;guard.release.value=.16;
       trim.gain.value=.78;master.connect(guard);guard.connect(trim);trim.connect(ctx.destination);
     }else master.connect(ctx.destination);
     noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
     const buf=noise.getChannelData(0);for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1;
     const flow=ctx.createBufferSource(), lo=ctx.createBiquadFilter();flow.buffer=noise;flow.loop=true;lo.type='lowpass';lo.frequency.value=300;
     wind=ctx.createGain();wind.gain.value=.05;flow.connect(lo);lo.connect(wind);wind.connect(master);flow.start();
     // One part that fails must not take the others with it.
     for(const part of [scape,blocks])try{part.connect(ctx,master)}catch(e){console.warn('Sound part',e)}
     for(const type of ['pointerup','touchend','click','keydown'])globalThis.document?.addEventListener?.(type,wake,{passive:true,capture:true});
   }catch(e){console.warn('Sound',e)}
   if(ctx)ctx.resume().catch(()=>{})
 };
 function noisePulse(f,vol,duration,delay=0,q=.51,pan=0){
   if(!ctx||!enabled)return;const t=ctx.currentTime+delay;
   const src=ctx.createBufferSource(),fil=ctx.createBiquadFilter(),amp=ctx.createGain();
   src.buffer=noise;src.loop=true;fil.type='bandpass';fil.frequency.value=f;fil.Q.value=q;
   src.connect(fil);fil.connect(amp);if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();amp.connect(p);p.pan.value=pan;p.connect(master)}else amp.connect(master);
   amp.gain.setValueAtTime(.00001,t);amp.gain.exponentialRampToValueAtTime(vol,t+Math.min(.2,duration*.15));amp.gain.exponentialRampToValueAtTime(.00001,t+duration);
   src.start(t,.8*Math.random());src.stop(t+duration+.01);
 }
 function thud(f,vol,duration=.17,delay=0){
   if(!ctx||!enabled)return;
   const s=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime+delay;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(f*.47,t+duration);
   s.connect(a);a.connect(master);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(vol,t+.025);a.gain.exponentialRampToValueAtTime(.0001,t+duration);s.start(t);s.stop(t+duration)
 }
 // Giverny steps come from actual heel contacts. All the layers of a step
 // share its position and force, including the little sounds after the heel.
 function footfall(surface,intensity=1,pan=0,delay=0){
   if(!enabled||!ctx||!master||!noise||ctx.state==='suspended'||!(intensity>0))return;
   if(surface!=='water'&&surface!=='bridge'&&surface!=='gravel')return;
   if(scape.footstep({surface:{water:'wade',bridge:'wood',gravel:'gravel'}[surface],force:.55+.5*clamp(intensity,0,1),pan,delay}))return;
   const between=(a,b)=>a+(b-a)*Math.random();
   const force=clamp(intensity,0,1),pitch=between(.91,1.08),now=ctx.currentTime+.004+delay;
   const bus=ctx.createGain();bus.gain.value=Math.sqrt(force)*between(.88,1.02);
   if(pan&&ctx.createStereoPanner){
     const stereo=ctx.createStereoPanner();
     stereo.pan.value=clamp(pan,-1,1);bus.connect(stereo);stereo.connect(master);
   }else bus.connect(master);
   // A narrow resonant sweep gives a bubble or a plank its body. A wider
   // band of the shared noise buffer makes the swishes and granular contacts.
   function layer(from,to,peak,length,delay,attack,width){
     const t=now+delay,end=t+length;
     const src=width?ctx.createBufferSource():ctx.createOscillator();
     const tone=width?ctx.createBiquadFilter():src,env=ctx.createGain();
     if(width){
       src.buffer=noise;tone.type='bandpass';tone.Q.value=width;src.connect(tone);
     }
     tone.frequency.setValueAtTime(from*pitch,t);
     tone.frequency.exponentialRampToValueAtTime(to*pitch,t+length*(width?.82:.48));
     tone.connect(env);env.connect(bus);
     env.gain.setValueAtTime(0,t);
     env.gain.linearRampToValueAtTime(peak,t+attack);
     env.gain.exponentialRampToValueAtTime(.00001,end-.002);
     env.gain.linearRampToValueAtTime(0,end);
     if(width)src.start(t,between(0,2.4));else src.start(t);
     src.stop(end+.004);
   }
   if(surface==='water'){
     // Palm-soft entry, water drawing back, then rising air bubbles.
     layer(410,168,.131,.23,0,.014,.76);
     layer(760,2070,.083,.24,.004,.033,.85);
     layer(2170,540,.058,.33,.041,.046,1.24);
     for(let i=0;i<2+Math.floor(force*2);i++){
       const t=between(.023,.055)+i*between(.023,.049),f=between(355,890);
       layer(f*3,f*1.6,.035,.044,t,.003,1.3);
       layer(f,f*between(1.38,1.81),between(.011,.026),between(.039,.08),t+.004,.003);
     }
   }else if(surface==='bridge'){
     // Low heel strike and the short, uneven resonances of a wooden deck.
     layer(134,94,.086,.2,0,.009);
     layer(238,213,.034,.127,.002,.006);
     layer(427,408,.017,.089,.001,.004);
     layer(1150,348,.096,.119,0,.005,1.12);
     layer(620,311,.054,.15,between(.04,.067),.013,.84);
   }else{
     // Stones settling under the heel, with individual grains at toe-off.
     layer(243,143,.108,.166,0,.012,.7);
     layer(1150,580,.083,.187,.013,.019,.78);
     for(let i=0;i<5+Math.floor(force*5);i++){
       const f=between(1060,4130);
       layer(f,f*between(.54,1.14),between(.031,.084),between(.018,.054),between(0,.134),.0025,between(.88,2.8));
     }
   }
 }
 // Clockwork travels across the stereo field as the traveller crosses the beach.
 function minute(what,x=0){
   if(!ctx||!enabled)return;
   if(scape.hit(what==='tick'||what==='tock'?'tick':what,what==='cup'?{volume:.6}:what==='dial'?{volume:.75}:{volume:.5,pan:clamp(-x*.066,-.85,.85),rate:what==='tock'?.86:1,vary:.01}))return;
   if(what==='cup'){
     for(const [hz,vol,duration] of [[1695,.036,.86],[3818,.012,.51],[758,.024,.32]]){
       const osc=ctx.createOscillator(),level=ctx.createGain(),t=ctx.currentTime;
       osc.frequency.value=hz;osc.connect(level);level.connect(master);
       level.gain.setValueAtTime(vol,t);level.gain.exponentialRampToValueAtTime(.00001,t+duration);
       osc.start(t);osc.stop(t+duration+.01)
     }
   }else if(what==='dial'){
     noisePulse(1260,.28,.45,0,2.4,-.54);noisePulse(710,.26,.56,.14,4.3,.57);thud(77,.16,.51,.22)
   }else{
     const high=what==='tick',pan=clamp(-x*.066,-.85,.85);
     noisePulse(high?3580:2110,.084,.061,0,3.8,pan);
     noisePulse(high?1250:1030,.068,.039,.018,2,pan)
   }
 }
 // Invented speech. A buzzing source passes through three moving resonances,
 // shaped by the vowels of the actual line, so every person has a throat,
 // a tempo and a melody without a single recorded word.
 const formants={a:[760,1250,2550],e:[480,1950,2600],i:[310,2250,3000],o:[450,860,2450],u:[340,780,2300],y:[300,1950,2400],å:[500,900,2450],ä:[640,1700,2500],ö:[480,1450,2350]};
 let voicesOpen=0;
 function speak(v,text,volume=1,pan=0){
   const line=syllables(text,v.rate);
   // A recorded voice, with the mouth stretched to the length of the take.
   if(isRecorded(v)){
     const length=scape.say(v,text,enabled&&ctx?.state==='running'?volume:0,pan);
     if(length&&line.length){const end=line[line.length-1],k=(length-.15)/(end.at+end.len);for(const q of line){q.at*=k;q.len*=k}}
     return line;
   }
   if(!ctx||!enabled||ctx.state!=='running'||!line.length||voicesOpen>4||volume<.03)return line;
   const t0=ctx.currentTime+.02,end=line[line.length-1].at+line[line.length-1].len+.12;
   const osc=ctx.createOscillator(),low=ctx.createOscillator(),env=ctx.createGain(),out=ctx.createGain(),body=ctx.createGain();
   osc.type='sawtooth';low.type='triangle';env.gain.value=0;out.gain.value=.34*volume;body.gain.value=.5;
   const rough=ctx.createOscillator(),depth=ctx.createGain();rough.frequency.value=27+v.pitch*.09;depth.gain.value=v.pitch*.05*v.rough;rough.connect(depth);depth.connect(osc.frequency);
   const bands=[0,1,2].map(i=>{const f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='bandpass';f.Q.value=[7,10,11][i];g.gain.value=[1,.62,.26][i];osc.connect(f);f.connect(g);g.connect(env);return f});
   low.connect(body);body.connect(env);env.connect(out);out.connect(master);
   line.forEach((q,i)=>{
     const t=t0+q.at,u=i/Math.max(1,line.length-1),asks=line.slice(i).find(a=>a.end)?.end==='?';
     // Falls through a statement, climbs at a question, leaps on a stressed word.
     const tune=1+v.lilt*(.55*Math.sin(i*2.1+v.pitch)+.35*Math.sin(i*.9))-(asks?-.32*u:.16*u)+(q.end==='!'?.18:0);
     const f=v.pitch*Math.max(.6,tune);
     for(const [o,m] of [[osc,1],[low,1]]){o.frequency.setTargetAtTime(f*m,t,.022);o.frequency.setTargetAtTime(f*m*(q.end?.86:.96),t+q.len*.6,.04)}
     (formants[q.vowel==='é'||q.vowel==='è'?'e':q.vowel==='á'?'a':q.vowel]||formants.a).forEach((hz,k)=>bands[k].frequency.setTargetAtTime(hz*v.tract,t,.028));
     const peak=(.72+.28*q.open)*(q.end==='!'?1.2:1);
     env.gain.setTargetAtTime(peak,t+(q.hard?.022:0),.016);env.gain.setTargetAtTime(q.hard?.03:.3,t+q.len*.72,.022);if(q.end)env.gain.setTargetAtTime(0,t+q.len,.03);
     if(q.hiss)noisePulse(4600*v.tract,.045*volume,.075,q.at,1.2);else if(q.hard)noisePulse(1900*v.tract,.04*volume,.035,q.at,.9);
   });
   env.gain.setTargetAtTime(0,t0+end-.1,.03);voicesOpen++;
   for(const o of [osc,low,rough]){o.start(t0);o.stop(t0+end+.15)}
   osc.onended=()=>{voicesOpen--;out.disconnect()};
   return line;
 }
 // Suction, a wet pop, and the drip afterwards.
 function squelch(force=1,pop=false){
   if(!ctx||!enabled)return;
   if(scape.ready){if(pop)scape.hit('pop',{volume:.95});else scape.hit('goo',{volume:.45+.4*force});return}
   for(let i=0;i<3;i++){const f=170+90*Math.random();noisePulse(f*(1+i*.7),.16*force,.13+.05*i,i*.045,3.4)}
   thud(92,.09*force,.16);if(pop){thud(430,.16,.09,.02);thud(210,.12,.14,.035);noisePulse(900,.12,.11,.03,2)}
 }
 function meow(startled){
   if(!ctx||!enabled)return;if(scape.ready){scape.hit('meow',{volume:startled?.7:.5,rate:startled?1.18:1});return}const t=ctx.currentTime,o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain(),d=startled?.34:.62;
   o.type='sawtooth';f.type='bandpass';f.Q.value=4;o.connect(f);f.connect(g);g.connect(master);
   o.frequency.setValueAtTime(startled?720:520,t);o.frequency.exponentialRampToValueAtTime(startled?980:760,t+d*.35);o.frequency.exponentialRampToValueAtTime(startled?540:430,t+d);
   f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(2300,t+d*.4);f.frequency.exponentialRampToValueAtTime(800,t+d);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.13,t+.06);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.02);
 }
 function purr(){if(scape.ready){scape.hit('purr',{volume:.6});return}for(let i=0;i<22;i++)noisePulse(120+10*(i%2),.075*Math.sin((i+1)/23*Math.PI),.05,i*.043,1.6)}
 // Sylvain's waltz. It is in the time of the big whirl, whatever the church says.
 const waltz=[[0,2],[3,1],[7,2],[5,1],[3,1],[2,1],[3,1],[0,3],[-2,2],[2,1],[5,2],[3,1],[2,1],[0,1],[-2,1],[-5,3],[0,2],[3,1],[7,2],[10,1],[8,1],[7,1],[5,1],[7,3],[8,1],[7,1],[5,1],[3,2],[2,1],[0,3],[0,3]];
 let noteAt=0,noteIndex=0,fiddling=0;
 function fiddle(level){
   fiddling=level;if(scape.ready||!ctx||!enabled||level<.02||ctx.state!=='running')return;const now=ctx.currentTime;
   if(noteAt<now-.5)noteAt=now+.06;
   while(noteAt<now+.25){
     const [n,beats]=waltz[noteIndex++%waltz.length],d=beats*.31,t=noteAt,o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain(),vib=ctx.createOscillator(),vd=ctx.createGain();
     o.type='sawtooth';o.frequency.value=440*2**(n/12);vib.frequency.value=5.6;vd.gain.setValueAtTime(0,t);vd.gain.linearRampToValueAtTime(o.frequency.value*.007,t+.2);vib.connect(vd);vd.connect(o.frequency);
     f.type='lowpass';f.frequency.value=2100;f.Q.value=1.1;o.connect(f);f.connect(g);g.connect(master);
     g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.055*level,t+.05);g.gain.setValueAtTime(.05*level,t+d*.8);g.gain.linearRampToValueAtTime(.0001,t+d+.05);
     o.start(t);vib.start(t);o.stop(t+d+.07);vib.stop(t+d+.07);noteAt+=d;
   }
 }
 const rustle=()=>{if(enabled&&scape.ready){scape.hit('page',{volume:.55});return}noisePulse(1340,.105,.38);noisePulse(720,.09,.19,.08)};
 function bristle(v,k){
   if(!ctx||!enabled)return;if(scape.stroke(v,k))return;
   if(ctx.currentTime<brush)return;
   brush=ctx.currentTime+.057;noisePulse([3200,1750,700][k],clamp(.05+.02*v,.05,.16),.14,0,.7);if(enabled&&navigator.vibrate&&k===1&&v<.35)navigator.vibrate(4)
 }
 let lastCreak=-1,fireAt=0,bladeAt=0,side=1;
 // A single cast bell. Its inharmonic partials fade independently.
 function toll(){
   if(!ctx||!enabled)return;if(scape.hit('bell',{volume:.42,rate:1.26,vary:.004,pan:-.2}))return;
   noisePulse(1450,.078,.082,0,1.9);
   for(const [hz,vol,life] of [[169,.061,4.7],[336,.083,3.8],[405,.037,2.4],[515,.022,2.1],[672,.041,1.6],[919,.014,.84],[1317,.006,.56]]){
     const t=ctx.currentTime,osc=ctx.createOscillator(),level=ctx.createGain();
     osc.frequency.value=hz;
     level.gain.setValueAtTime(.00001,t);
     level.gain.exponentialRampToValueAtTime(vol,t+.009);
     level.gain.exponentialRampToValueAtTime(.00001,t+life);
     osc.connect(level);level.connect(master);osc.start(t);osc.stop(t+life)
   }
 }
 let lastClack=-1;
 function crack(){
   if(!enabled||scape.hit('crack',{volume:.85}))return;
   noisePulse(4100,.24,.086,0,1.4);noisePulse(1650,.17,.19,.042,2.1);thud(316,.1,.17)
 }
 function update(dt,world,near,speed,eyes,water=0,s,footprints=[],s0=null){
   if(ctx&&world===3&&s){
     const t=ctx.currentTime;
     const fire=Math.max(0,1-Math.hypot(s.x+6,s.z-9.2)/9);
     const wheel=Math.max(0,1-Math.hypot(s.x-24,s.z-6)/14);
     // Match the two impacts to the painted ice, including after a still view.
     const impact=Math.floor(((s.time??0)-1.6)/5);
     if(impact!==lastClack){
       const pond=Math.max(0,1-Math.hypot(s.x-5,s.z+24.65)/14);
       if(pond&&impact>=0&&lastClack===impact-1){
         if(!enabled||scape.hit('knock',{volume:.6*pond,pan:.3}));else{thud(473,.12*pond,.103);noisePulse(1840,.15*pond,.066,0,2.7)}
       }
       lastClack=impact;
     }
     if(!scape.has('s-lands')&&fire&&t>fireAt){
       fireAt=t+.041+.25*Math.random();
       noisePulse(1200+2600*Math.random(),fire*(.04+Math.random()*.13),.086);
       noisePulse(350,.101*fire,.55)
     }
     if(!scape.has('s-lands')&&s.winter.mill&&wheel&&t>lastCreak){
       lastCreak=t+.65;thud(179,.067*wheel,.37);noisePulse(663,.11*wheel,.61,.04,1.6);noisePulse(1177,.058*wheel,.29,.12,4)
     }
     if(speed>.2&&onIce(s.x,s.z)){
       if(t>bladeAt){
         side=-side;const long=scape.hit('glide',{volume:.5,pan:.3*side,vary:.1});bladeAt=t+(long?.46+.3*Math.random():.39);if(!long){noisePulse(4100,.111,.48,0,1.83);noisePulse(2300,.068,.37,.036,2.6)}
       }
       speed=0;
     }
   }
   blocks.update(world,eyes);
   if(!ctx)return;
   if(s0&&enabled)scape.tick(dt,{...s0,fiddle:fiddling,eyes,speed});
   const t=ctx.currentTime;
   // Let Web Audio smooth changes. Tiny differences in eye position or the
   // breeze needn't create an automation event on every animation frame.
   const breeze=world===4?.012:scape.ready?.01+.008*Math.sin(t*.84):(world?.057:.018)+.08*water+.014*Math.sin(t*.84);
   const windAt=Math.round(500*(breeze+.19*eyes))/500;
   if(wind&&windAt!==windLevel){
     windLevel=windAt;
     wind.gain.setTargetAtTime(windLevel,t,.11)
   }
   // Giverny owns its surface sounds. Silent intervals on a fast run
   // are the flight phase, and the blades replace boots on the ice.
   if(world!==2&&world!==4&&speed>.18)for(const step of footprints){
     // Space out contacts from a single slow software frame.
     const delay=(step.time-footprints[0].time)*Math.min(1,.17/dt);
     const force=clamp(.53+.10*speed,.55,1.12),pan=step.side?.14:-.14;
     const surface=s0?.surface;if(enabled&&surface&&scape.footstep({surface,force,pan,delay,run:clamp((speed-1.8)/2.5,0,1)}))continue;
     thud(step.side?100:106,.09*force,.17,delay);
     noisePulse([850,1400,0,3300,0,610][world],(world===3?.154:.087)*force,.225,delay,.51,pan);
     if(!world){noisePulse(510,.045*force,.58,delay+.06);thud(135,.035*force,.28,delay+.13)}
   }
   if(eyes>.2&&t>beat){beat=t+.98-eyes*.25;thud(87,.17,.22);thud(75,.12,.19,.18)}
   if(eyes>.1&&t>grind){grind=t+2;noisePulse(480,.12,1.3,0,1.5,-.4);noisePulse(110,.28,2.4,.33,1.3,.77);noisePulse(1820,.028,1.8,.78,.8,-.4)}
 }
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const {boogieTime,boogiePause,playBlock,tempo,resetBoogie,cancelBlocks,boogieFocus,previewBlock,stopPreview}=blocks;
 function drop(step=0){
   if(!ctx||!enabled||!noise)return;
   // The recorded drops are tuned like the small notes they replaced.
   const f=step>80?step:480*2**(step/12);if(scape.hit('plip',{volume:.75,rate:clamp(f/760,.6,1.9),vary:.02}))return;
   thud(f,.088,.26);thud(1.96*f,.025,.123,.021);
   noisePulse(1950,.055,.26,0,1.3);
 }
 const knock=(volume=.6,pan=0)=>{if(enabled&&scape.hit('knock',{volume,pan}))return;rustle()},glide=()=>{if(enabled&&scape.hit('glide',{volume:.55,take:4}))return;rustle()};
 return {scape,knock,glide,speak,squelch,meow,purr,fiddle,footfall,drop,clock:boogieTime,boogieTime,boogiePause,playBlock,tempo,resetBoogie,cancelBlocks,boogieFocus,previewBlock,stopPreview,
  start,update,crack,toll,bristle,rustle,minute,portal:()=>{if(enabled&&scape.ready){scape.hit('portal',{volume:.9,vary:.03});return}noisePulse(810,.21,1.74);noisePulse(287,.42,2,.56);noisePulse(2200,.10,1.8,.86)},
  toggle(){enabled=!enabled;blocks.mute(!enabled);if(master)master.gain.setTargetAtTime(enabled?LOUD:0,ctx.currentTime,.009);if(enabled)start();else carry(false);return enabled},
  get enabled(){return enabled},
  // Whether anything can be heard at all: allowed by the browser and not muted.
  get audible(){return !!ctx&&ctx.state==='running'},
  // For whoever brings a band of their own: where to plug in.
  graph:()=>ctx?{ctx,master,...(scape.knobs?.()||{})}:null,
  sleep(h){away=h;blocks.hide(h);if(!ctx)return;if(h){carry(false);ctx.suspend().catch(()=>{})}else if(enabled)start()}
 }
}
