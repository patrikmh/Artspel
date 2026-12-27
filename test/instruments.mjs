import assert from 'node:assert/strict';
import {BOOGIE_BPM,makeBoogieAudio,makeTimbre} from '../src/boogieAudio.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} vs ${b}`);
const param=()=>({
  value:1,
  setTargetAtTime(value){this.value=value},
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
     connect(){},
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
console.log('Mondrian sound verified: three timbres, 64-beat loop, tempo, re-entry, pause, interruptions and mute.');
