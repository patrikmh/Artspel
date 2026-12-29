// Eight minutes in the village with open ears: remarks have a reason, come one
// at a time, leave room for the night and are not heard again in a hurry.
import assert from 'node:assert/strict';
const noop=()=>{},gr=()=>({addColorStop:noop});
globalThis.document={createElement(){const c=new Proxy({createLinearGradient:gr,createRadialGradient:gr,getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??noop});return{getContext:()=>c}}};
const T=await import('three'),{makeTownsfolk}=await import('../src/townsfolk.js'),{cast,chatter}=await import('../src/cast.js');
const {recorded}=await import('../src/soundscape.js'),{phrases}=await import('../src/phrases.js'),{moments}=await import('../src/director.js');
const who=new Map(cast.map(c=>[c.voice,c.id])),log=[],me={x:0,z:10,facing:0,speed:0},length=(v,t)=>recorded(v,t)?.length||0;let t=0;
const F=makeTownsfolk(new T.Scene(),{height:()=>0,colliders:[]},undefined,{seconds:length,level:()=>null,bubbles:list=>{for(const b of list)assert.ok(typeof b.text==='string'&&b.text&&b.under,'bubble without both languages')},
  voice:(v,text)=>{const id=who.get(v),p=F.people.find(p=>p.def.id===id),len=length(v,text);assert.ok(len,'no recording: '+text);log.push({t,id,text,len,act:p.act,d:Math.hypot(p.x-me.x,p.z-me.z),motion:p.motion});return [{at:0,len,open:.5}]}});
const way=[[0,4],[-10,-3],[-12,-12],[0,-16],[10,-14],[13,-2],[3,2],[0,-8]];let i=0,wait=0,held=false;
while(t<480){
  t+=1/30;const [x,z]=way[i%way.length],d=Math.hypot(x-me.x,z-me.z);me.speed=0;
  if(wait>0)wait-=1/30;else if(d<.3){i++;wait=6}else{me.speed=i%3===2?5:2.4;me.x+=(x-me.x)/d*me.speed/30;me.z+=(z-me.z)/d*me.speed/30;me.facing=Math.atan2(x-me.x,-(z-me.z))}
  held=t>200&&t<230;F.director.hold(held);F.tick(t,me,null);
  if(t>201&&held)assert.ok(!log.some(l=>l.t>201&&l.t<230),'somebody talks into an open menu');
}
const texts=new Map();let gaps=[];
log.forEach((l,k)=>{
  if(k){const p=log[k-1];assert.ok(l.t>=p.t+p.len-.25,'two at once: '+p.text+' / '+l.text);gaps.push(l.t-p.t-p.len)}
  if(texts.has(l.text))assert.ok(l.t-texts.get(l.text)>150,'again so soon: '+l.text);texts.set(l.text,l.t);
  const p=phrases[l.id],hum=(p.hum||[]).findIndex(q=>q[0]===l.text);
  if(hum>=0&&!(l.id==='colette'&&hum===1))assert.ok(Object.values(moments[l.id]).some(m=>m[0].includes(hum)),l.text);
  if(p.greet?.some(q=>q[0]===l.text))assert.ok(l.d<4.5,'greets from afar');
});
gaps.sort((a,b)=>a-b);const loose=gaps.filter(g=>g>2);
assert.ok(log.length>18&&log.length<75,'remarks: '+log.length);assert.ok(loose[loose.length>>1]>6,'no silence');assert.ok(new Set(log.map(l=>l.id)).size>=8,'the same few talk');
console.log(log.length+' remarks in eight minutes, one at a time, '+new Set(log.map(l=>l.id)).size+' people, median pause '+loose[loose.length>>1].toFixed(1)+' s.');
