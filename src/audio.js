import {makeBoogieAudio} from './boogieAudio.js';
// Walk sounds are procedural. The piano trio plays only inside the abstract work.
export function makeSound(){
 let enabled=true, ctx,master,noise,stream,wind,steps=0,brush=0,beat=0,grind=0;
 let insectLevel=0,windLevel=.05;
 const blocks=makeBoogieAudio();
 const insects=new Audio('assets/night.mp3');insects.loop=true;insects.volume=0;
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
 const rustle=()=>{noisePulse(1340,.105,.38);noisePulse(720,.09,.19,.08)};
 function bristle(v,k){
   if(!ctx||ctx.currentTime<brush)return;
   brush=ctx.currentTime+.057;noisePulse([3200,1750,700][k],clamp(.05+.02*v,.05,.16),.14,0,.7);if(enabled&&navigator.vibrate&&k===1&&v<.35)navigator.vibrate(4)
 }
 function update(dt,world,near,speed,eyes,water=0){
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
   steps+=world===4?0:speed*dt;
   if(steps>1.16){steps=0;thud(103,.09);noisePulse([850,1400,2400,3300,0,610][world],world===3?.154:.087,world===2?.43:.225);
    if(!world){noisePulse(510,.045,.58,.06);thud(135,.035,.28,.13)}}
   if(eyes>.2&&t>beat){beat=t+.98-eyes*.25;thud(87,.17,.22);thud(75,.12,.19,.18)}
   if(eyes>.1&&t>grind){grind=t+2;noisePulse(480,.12,1.3,0,1.5,-.4);noisePulse(110,.28,2.4,.33,1.3,.77);noisePulse(1820,.028,1.8,.78,.8,-.4)}
 }
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const {boogieTime,boogiePause,playBlock,tempo,resetBoogie,cancelBlocks,boogieFocus,previewBlock,stopPreview}=blocks;
 return {clock:boogieTime,boogieTime,boogiePause,playBlock,tempo,resetBoogie,cancelBlocks,boogieFocus,previewBlock,stopPreview,
  start,update,bristle,rustle,portal:()=>{noisePulse(810,.21,1.74);noisePulse(287,.42,2,.56);noisePulse(2200,.10,1.8,.86)},
  toggle(){enabled=!enabled;blocks.mute(!enabled);if(master)master.gain.setTargetAtTime(enabled?.65:0,ctx.currentTime,.009);if(enabled)start();else{insects.pause()}return enabled},
  get enabled(){return enabled},
  sleep(h){blocks.hide(h);if(!ctx)return;if(h){insects.pause();ctx.suspend().catch(()=>{})}else if(enabled)start()}
 }
}
