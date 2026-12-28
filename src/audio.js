import {assetURL} from './assets.js';
import {onIce} from './december.js';
import {makeBoogieAudio} from './boogieAudio.js';
// Walk sounds are procedural. The piano trio plays only inside the abstract work.
export function makeSound(){
 let enabled=true, ctx,master,noise,stream,wind,brush=0,beat=0,grind=0;
 let insectLevel=0,windLevel=.05;
 const blocks=makeBoogieAudio();
 const insects=new Audio(assetURL('night.mp3'));insects.loop=true;insects.volume=0;
 const start=()=>{
   if(!ctx)try{
     ctx=new (window.AudioContext||window.webkitAudioContext)();
     master=ctx.createGain();master.gain.value=.65;master.connect(ctx.destination);
     noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
     const buf=noise.getChannelData(0);for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1;
     const flow=ctx.createBufferSource(), lo=ctx.createBiquadFilter();flow.buffer=noise;flow.loop=true;lo.type='lowpass';lo.frequency.value=300;
     wind=ctx.createGain();wind.gain.value=.05;flow.connect(lo);lo.connect(wind);wind.connect(master);flow.start();
     blocks.connect(ctx,master);
     stream=ctx.createMediaElementSource(insects);insects.volume=1;const g=ctx.createGain();g.gain.value=0;stream.connect(g);g.connect(master);stream=g;
   }catch{}
   if(ctx)ctx.resume().catch(()=>{});insects.play().catch(()=>{})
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
 const rustle=()=>{noisePulse(1340,.105,.38);noisePulse(720,.09,.19,.08)};
 function bristle(v,k){
   if(!ctx||ctx.currentTime<brush)return;
   brush=ctx.currentTime+.057;noisePulse([3200,1750,700][k],clamp(.05+.02*v,.05,.16),.14,0,.7);if(enabled&&navigator.vibrate&&k===1&&v<.35)navigator.vibrate(4)
 }
 let lastCreak=-1,fireAt=0,bladeAt=0;
 // A single cast bell. Its inharmonic partials fade independently.
 function toll(){
   if(!ctx||!enabled)return;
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
   noisePulse(4100,.24,.086,0,1.4);noisePulse(1650,.17,.19,.042,2.1);thud(316,.1,.17)
 }
 function update(dt,world,near,speed,eyes,water=0,s,footprints=[]){
   if(ctx&&world===3&&s){
     const t=ctx.currentTime;
     const fire=Math.max(0,1-Math.hypot(s.x+6,s.z-9.2)/9);
     const wheel=Math.max(0,1-Math.hypot(s.x-24,s.z-6)/14);
     // Match the two impacts to the painted ice, including after a still view.
     const impact=Math.floor(((s.time??0)-1.6)/5);
     if(impact!==lastClack){
       const pond=Math.max(0,1-Math.hypot(s.x-5,s.z+24.65)/14);
       if(pond&&impact>=0&&lastClack===impact-1){
         thud(473,.12*pond,.103);noisePulse(1840,.15*pond,.066,0,2.7);
       }
       lastClack=impact;
     }
     if(fire&&t>fireAt){
       fireAt=t+.041+.25*Math.random();
       noisePulse(1200+2600*Math.random(),fire*(.04+Math.random()*.13),.086);
       noisePulse(350,.101*fire,.55)
     }
     if(s.winter.mill&&wheel&&t>lastCreak){
       lastCreak=t+.65;thud(179,.067*wheel,.37);noisePulse(663,.11*wheel,.61,.04,1.6);noisePulse(1177,.058*wheel,.29,.12,4)
     }
     if(speed>.2&&onIce(s.x,s.z)){
       if(t>bladeAt){
         bladeAt=t+.39;noisePulse(4100,.111,.48,0,1.83);noisePulse(2300,.068,.37,.036,2.6);
       }
       speed=0;
     }
   }
   blocks.update(world,eyes);
   if(!ctx)return;
   const t=ctx.currentTime;
   // Let Web Audio smooth changes. Tiny differences in eye position or the
   // breeze needn't create an automation event on every animation frame.
   const insectsAt=Math.round(500*(world===1?1:world===2?.33:world?0:near*.7)*(.58-.48*eyes))/500;
   const breeze=world===4?.012:(world?.057:.018)+.08*water+.014*Math.sin(t*.84);
   const windAt=Math.round(500*(breeze+.19*eyes))/500;
   if(stream?.gain&&insectsAt!==insectLevel){
     insectLevel=insectsAt;
     stream.gain.setTargetAtTime(insectLevel,t,world===4?.13:.5)
   }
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
   const f=step>80?step:480*2**(step/12);
   thud(f,.088,.26);thud(1.96*f,.025,.123,.021);
   noisePulse(1950,.055,.26,0,1.3);
 }
 return {footfall,drop,clock:boogieTime,boogieTime,boogiePause,playBlock,tempo,resetBoogie,cancelBlocks,boogieFocus,previewBlock,stopPreview,
  start,update,crack,toll,bristle,rustle,minute,portal:()=>{noisePulse(810,.21,1.74);noisePulse(287,.42,2,.56);noisePulse(2200,.10,1.8,.86)},
  toggle(){enabled=!enabled;blocks.mute(!enabled);if(master)master.gain.setTargetAtTime(enabled?.65:0,ctx.currentTime,.009);if(enabled)start();else{insects.pause()}return enabled},
  get enabled(){return enabled},
  sleep(h){blocks.hide(h);if(!ctx)return;if(h){insects.pause();ctx.suspend().catch(()=>{})}else if(enabled)start()}
 }
}
