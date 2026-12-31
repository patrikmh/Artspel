// The files behind the mixer: every spoken line can be cut out and unpacked by
// itself, sounds start when they should, and each painting has a room to ring in.
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {hits,echoes,lands,loops,music,lines} from '../src/soundbank.js';
import {chooseCue,chooseRoom,makeSoundscape,recorded} from '../src/soundscape.js';
import {voices} from '../src/cast.js';
const file=n=>new URL('../dist/assets/'+n+'.mp3',import.meta.url);
let n=0,total=0;
for(const [id,reel] of Object.entries(lines)){
  const b=readFileSync(file('v-'+id));let next=0;
  for(const [at,seconds,size] of reel){
    // The slices lie end to end, and each begins with a complete MPEG frame.
    assert.equal(at,next,id);next=at+size;assert.ok(b[at]===0xff&&(b[at+1]&0xe0)===0xe0,id+' '+at);
    assert.ok(seconds>.3&&seconds<12&&size>seconds*6500&&size<seconds*8000+2200,id+' '+seconds+' '+size);n++;
  }
  assert.equal(next,b.length,id);total+=b.length;
}
// A phone in the grass has to fetch this.
assert.ok(total<21e6,'voices weigh '+total);
for(const [name,set] of [['s-foley',hits],['s-memories',echoes],['s-lands',lands]]){
  let end=0;for(const v of Object.values(set))for(const [at,length] of v){assert.ok(at>=end-1e-3,name);end=at+length;assert.ok(length>.04)}
  assert.ok(statSync(file(name)).size>end*11000,name+' is shorter than its table');
}
// Steps never sound like a machine: at least seven takes for every ground.
for(const k of ['marble','carpet','grass','cobble','wood','goo'])assert.ok(hits[k].length>=7,k);
for(const k of ['gravel','wade','sand'])assert.ok(lands[k].length>=7,k);
for(const k of ['snow','tile'])assert.ok(echoes[k].length>=7,k);
for(const k in loops)assert.ok(statSync(file('s-'+k)).size>(loops[k]+.5)*11500,k+' is shorter than its loop');
for(const k in music)assert.ok(statSync(file('m-'+k)).size>music[k]*13500,k);
assert.ok(statSync(file('s-band')).size>25000);
// The track that keeps a silenced iPhone talking, and its leave to do so.
{
  const kept={window:globalThis.window,Audio:globalThis.Audio,document:globalThis.document,fetch:globalThis.fetch},heard={},log=[];
  const node=()=>new Proxy(function(){},{get:(t,k)=>k==='gain'||k==='frequency'||k==='Q'||k==='pan'?{value:0,setTargetAtTime(){},setValueAtTime(){},exponentialRampToValueAtTime(){}}:k==='getChannelData'?()=>new Float32Array(8):t[k]??(()=>node()),set:(t,k,v)=>(t[k]=v,true)});
  const ctx={state:'suspended',currentTime:0,sampleRate:8000,destination:{},resume(){log.push('resume');return Promise.resolve()},suspend(){return Promise.resolve()},createGain:node,createBuffer:node,createBufferSource:node,createBiquadFilter:node,decodeAudioData:()=>new Promise(()=>{})};
  globalThis.window={AudioContext:function(){return ctx}};globalThis.document={addEventListener:(k,f)=>{heard[k]=f}};globalThis.fetch=()=>new Promise(()=>{});
  globalThis.Audio=class{constructor(u){this.src=u;this.paused=true}play(){this.paused=false;log.push('play');return Promise.resolve()}pause(){this.paused=true;log.push('pause')}};
  const {makeSound}=await import('../src/audio.js'),sound=makeSound();sound.start();
  assert.deepEqual(log,['play','resume']);assert.equal(sound.audible,false);
  for(const k of ['pointerup','touchend','click','keydown']){log.length=0;heard[k]();assert.deepEqual(log,['resume'],k)}
  ctx.state='running';log.length=0;heard.click();assert.deepEqual(log,[]);assert.equal(sound.audible,true);
  sound.sleep(true);assert.ok(log.includes('pause'));log.length=0;heard.click();assert.deepEqual(log,[],'silent in the background');sound.sleep(false);assert.ok(log.includes('play'));
  log.length=0;sound.toggle();assert.ok(log.includes('pause'));Object.assign(globalThis,kept);
}
assert.ok(statSync(file('hush')).size>4000);
// All five paintings and the museum.
assert.deepEqual([0,2,3,4,5].map(world=>chooseCue({world})[0]),['museum','garden','winter',null,'coast']);
for(const w of [2,3,5])assert.ok(existsSync(file('m-'+chooseCue({world:w})[0])));
assert.deepEqual([0,2,3,5].map(world=>chooseRoom({world})),['hall','open','snow','shore']);
assert.equal(chooseRoom({world:1,x:0,z:-8}),'street');assert.equal(chooseRoom({world:1,x:60,z:60}),'open');assert.equal(chooseRoom({world:1,x:0,z:0,indoors:true}),'house');
assert.equal(chooseRoom({world:1,x:300,z:300,mode:'memory',study:'coal'}),'mine');assert.equal(chooseRoom({world:1,x:300,z:300,mode:'dialogue',study:'chairs'}),'house');
// The faders remember, clamp and ignore nonsense, also before there is any sound.
const s=makeSoundscape();assert.deepEqual(s.mix(),{voices:1,sounds:1,music:1});s.mix('music',.4);s.mix('voices',7);s.mix('sounds','x');s.mix('hiss',0);assert.deepEqual(s.mix(),{voices:1,sounds:1,music:.4});
const r=recorded(voices.Vincent,'No. Bluer than that.');assert.ok(r.size>0&&r.length>1);
console.log(n+' lines cut and measured, '+Object.values({...hits,...echoes,...lands}).flat().length+' takes, six rooms and three faders verified.');
