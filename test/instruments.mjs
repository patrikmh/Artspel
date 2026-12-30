import assert from 'node:assert/strict';
import {BOOGIE_BPM,makeBoogieAudio,makeTimbre} from '../src/boogieAudio.js';
import {makeSound} from '../src/audio.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} vs ${b}`);
const param=()=>({
  value:1, targets:[],
  setTargetAtTime(value,at,decay){this.value=value;this.targets.push({value,at,decay})},
  setValueAtTime(value){this.value=value}
});
const players=[];
const ctx={
 currentTime:50,state:'running',
 createBuffer(channels,length,sampleRate){
   const data=new Float32Array(length);
   return {duration:length/sampleRate,sampleRate,getChannelData:()=>data};
 },
 createGain(){return {gain:param(),connect(){},disconnect(){}}},
 createBufferSource(){
   const voice={
     playbackRate:param(),
     connect(level){this.level=level},
     start(at,offset){Object.assign(this,{at,offset});players.push(this)},
     stop(t){this.until=t},
   };
   return voice;
 },
 async decodeAudioData(){return {duration:35.6}}
};

// Check sound, not only method calls. Zero-crossing density should separate
// the bass strings, piano and wire brushes even in a mono downmix.
const crossings=[];
for(const hue of [1,2,3]){
  const buf=makeTimbre(ctx,hue),a=buf.getChannelData(0);
  assert.ok(a.every(Number.isFinite));
  assert.ok(a.every(v=>Math.abs(v)<1));
  assert.ok(a.some(v=>Math.abs(v)>.2));
  assert.ok(Math.abs(a.at(-1))<.001);
  const mid=a.slice(.05*buf.sampleRate,.14*buf.sampleRate);
  crossings.push(mid.filter((v,i)=>v>0&&mid[i-1]<=0).length);
}
assert.ok(crossings[0]<crossings[1]&&crossings[1]<crossings[2]);

// No AudioContext must not block a silent playthrough.
const silent=makeBoogieAudio();
silent.boogieTime(40);
close(silent.boogieTime(40.5),.5);
silent.tempo(.75);
close(silent.boogieTime(41.5),1.25);
silent.boogiePause(true);
close(silent.boogieTime(50),1.25);
silent.boogiePause(false);
close(silent.boogieTime(60),1.25);
close(silent.boogieTime(61),2);
silent.playBlock(2);
silent.previewBlock(2);
silent.cancelBlocks();
silent.stopPreview();

const music=makeBoogieAudio();
const originalFetch=globalThis.fetch;
try{
  globalThis.fetch=async()=>({arrayBuffer:()=>new ArrayBuffer(16)});
  music.connect(ctx,{});
  await new Promise(resolve=>setImmediate(resolve));
}finally{ globalThis.fetch=originalFetch }
assert.equal(players.length,0);
close(music.boogieTime(0),0);
const trio=players.at(-1);
assert.ok(trio.loop);
close(trio.loopEnd,64*60/BOOGIE_BPM);
const backing=trio.level.gain;
const street=backing.value;
for(let i=0;i<180;i++)music.update(4,0);
assert.equal(backing.targets.length,1);
music.boogieFocus(true);
const station=backing.value;
assert.ok(station>0&&station<street);
for(let i=0;i<180;i++){
  music.boogieFocus(true);
  music.update(4,1e-8);
}
assert.equal(backing.targets.length,2);
music.update(4,1);
const attenuated=backing.value;
assert.ok(attenuated>0&&attenuated<station);
music.boogieFocus(false);
close(backing.value,.18);
assert.ok(backing.value>attenuated);
music.update(4,1e-8);
close(backing.value,street);
assert.ok(backing.targets.every(t=>t.decay>0));
ctx.currentTime+=trio.loopEnd+.1;
close(music.boogieTime(1),trio.loopEnd+.1);
music.playBlock(0);assert.equal(players.length,1);
music.playBlock(1,0,.5);const first=players.at(-1);
close(first.at,ctx.currentTime+.5);
music.tempo(1.25);
assert.equal(first.until,ctx.currentTime);
close(players.at(-1).at,ctx.currentTime+.4);
close(trio.playbackRate.value,1.25);
ctx.currentTime+=.5;
const expected=trio.loopEnd+.1+.625;
close(music.boogieTime(2),expected);
music.boogiePause(true);
assert.ok(trio.until<=ctx.currentTime+.05);
ctx.currentTime+=90;
music.boogiePause(false);
close(music.boogieTime(3),expected);
close(players.at(-1).offset,expected%trio.loopEnd);
music.mute(true);
const before=players.length;
music.playBlock(2);
assert.equal(players.length,before);
close(music.boogieTime(4),expected+1.25);
music.mute(false);
close(players.at(-1).offset,(expected+1.25)%trio.loopEnd);
music.playBlock(3,3,1);
const queued=players.at(-1);
music.update(1,0);
assert.ok(queued.until<queued.at);
close(music.boogieTime(0),0);
close(players.at(-1).playbackRate.value,1);
ctx.state='suspended';
close(music.boogieTime(.5),.5);
const interrupted=players.length;
music.playBlock(2);
assert.equal(players.length,interrupted);
ctx.state='running';
close(music.boogieTime(.51),.5);
close(players.at(-1).offset,.5);
music.hide(true);
ctx.currentTime+=30;
music.hide(false);
close(music.boogieTime(30.51),.5);

// Replaying a phrase silences future notes only. A tempo switch must not
// resurrect a cancelled note or retune an independent sketchbook preview.
const currentTrio=players.at(-1);
music.playBlock(1);
const live=players.at(-1);
music.playBlock(2,1,.04);
const pending=players.at(-1);
music.previewBlock(3,0,.75);
const excerpt=players.at(-1);
const count=players.length;
music.cancelBlocks();
music.tempo(1.25);
assert.equal(players.length,count);
close(pending.until,ctx.currentTime);
assert.equal(excerpt.until,undefined);
close(excerpt.playbackRate.value,.75);
music.stopPreview();
assert.ok(excerpt.until>ctx.currentTime&&excerpt.until<ctx.currentTime+.05);
assert.equal(live.until,undefined);
assert.equal(currentTrio.until,undefined);

music.boogieFocus(true);
music.boogiePause(true);
music.previewBlock(1);
const pausedClip=players.at(-1);
assert.equal(pausedClip.at,ctx.currentTime);
assert.ok(!pausedClip.loop);
ctx.currentTime+=30;
music.stopPreview();
music.boogiePause(false);
close(music.boogieTime(60.51),.5);
close(players.at(-1).level.gain.value,station);
music.resetBoogie();
music.boogieTime(0);
close(players.at(-1).level.gain.value,street);
music.resetBoogie();

// Opening the sketchbook in another room never starts the trio. Muting or
// backgrounding the tab must suppress current and subsequent preview notes.
for(const flag of ['mute','hide']){
  const before=players.length;
  music.previewBlock(2,0,1.25);
  music.update(0,0);
  assert.equal(players.length,before+1);
  const clip=players.at(-1);
  assert.equal(clip.until,undefined);
  close(clip.playbackRate.value,1.25);
  music[flag](true);
  assert.ok(clip.until>ctx.currentTime);
  music.previewBlock(1);
  assert.equal(players.length,before+1);
  music[flag](false);
  assert.equal(players.length,before+1);
}

// Check the public sound object and the shared wind and insect gain nodes.
const gains=[];
const liveContext={
  ...ctx,sampleRate:24000,
  createGain(){const level=ctx.createGain();gains.push(level.gain);return level},
  createBiquadFilter(){return {frequency:param(),connect(){}}},
  createMediaElementSource(){return {connect(){}}},
  async resume(){}
};
try{
  globalThis.Audio=class {async play(){} pause(){}};
  globalThis.window={AudioContext:class {constructor(){return liveContext}}};
  globalThis.fetch=async()=>({arrayBuffer:()=>new ArrayBuffer(16)});
  const sound=makeSound();
  sound.start();
  await new Promise(resolve=>setImmediate(resolve));
  sound.previewBlock(3);
  const clip=players.at(-1);
  assert.ok(!clip.loop&&clip.buffer.duration<1);
  sound.stopPreview();
  assert.ok(clip.until>liveContext.currentTime);
  sound.boogieTime(0);
  sound.boogieFocus(true);
  sound.cancelBlocks();
  sound.update(1/60,4,0,0,0);
  const count=()=>gains.reduce((n,gain)=>n+gain.targets.length,0);
  const settled=count();
  for(let i=0;i<240;i++){
    liveContext.currentTime+=1/60;
    sound.update(1/60,4,0,0,0);
  }
  assert.equal(count(),settled);
  sound.update(1/60,1,0,0,0);
  assert.ok(count()>settled);
}finally{
  globalThis.fetch=originalFetch;
  delete globalThis.window;
  delete globalThis.Audio;
}
console.log('Mondrian sound verified: timbres, loop, tempo, pause, mute, ducking, cue cancellation and isolated previews.');
