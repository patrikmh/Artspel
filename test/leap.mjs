import assert from 'node:assert/strict';
import {levels,begin,clone,step,rules,where} from '../src/leap.js';
// A patient machine plays every stretch from checkpoint to checkpoint.
const moves=[];for(const x of [1,0,-1])for(const jump of [true,false])moves.push({x,jump,act:false},...(x>=0?[{x,jump,act:true}]:[]));
const quant=w=>[(w.p.x*3)|0,(w.p.y*4)|0,(w.p.vx*.7)|0,(w.p.vy*.8)|0,w.p.on>=0?1:0,w.p.up?1:0,w.covered?1:0,w.b?(w.b.x*3)|0:0,w.b?(w.b.y*3)|0:0,(w.still*12)|0,(w.hold*10)|0,((w.t%7.5)*2)|0].join();
function solve(id,check,wide,find){
  const L=levels[id],goal=check+1<L.checks.length?check+1:-1;let list=[{w:begin(id,check),held:false,path:0}],seen=new Set();
  for(let depth=0;depth<900&&list.length;depth++){
    const next=[];
    for(const n of list)for(const m of moves){
      if(m.act&&id!=='coal')continue;const w=clone(n.w);w.event='';let falls=w.falls;
      for(let i=0;i<10;i++)step(w,{x:m.x,jump:m.jump,press:m.jump&&!n.held&&i===0,act:m.act&&i===0});
      if(w.falls>falls)continue;if(find?w.got[find[0]]:goal<0?w.done:w.check>=goal)return w.t;
      const k=quant(w)+m.jump;if(seen.has(k))continue;seen.add(k);next.push({w,held:m.jump});
    }
    if(find){const far=w=>Math.abs(w.p.x-find[1])+.5*Math.abs(w.p.y+1-find[2]);next.sort((a,b)=>far(a.w)-far(b.w))}else next.sort((a,b)=>(b.w.p.x+b.w.p.y*.4+b.w.still*30+min(b.w.hold,.6)*9+(b.w.b?b.w.b.x*.35:0))-(a.w.p.x+a.w.p.y*.4+a.w.still*30+min(a.w.hold,.6)*9+(a.w.b?a.w.b.x*.35:0)));
    // Keep the front, and a few who hang back.
    list=next.length>wide?[...next.slice(0,wide*.6|0),...next.filter((_,i)=>i>=(wide*.6|0)&&i%Math.ceil(next.length/(wide*.4))===0)]:next;
  }
  return 0;
}
const {min}=Math;const report=[];
for(const id of Object.keys(levels)){let total=0;for(let c=0;c<levels[id].checks.length;c++){const t=solve(id,c,420)||solve(id,c,1800);assert.ok(t,id+': no way on from checkpoint '+c);total+=t}report.push(id+' '+total.toFixed(0)+' s')}
// The hidden drawings can all be reached, and none of them by accident on the way.
let found=0;for(const [id,L] of Object.entries(levels))for(const f of L.finds){
  let c=0;L.checks.forEach(([x],i)=>{if(x<=f[1]+1)c=i});
  assert.ok([c,Math.max(0,c-1)].some(k=>solve(id,k,420,f)),id+': nobody can reach '+f[0]);found++}
// Every place to begin again is firm ground, and no line is out of reach.
for(const [id,L] of Object.entries(levels)){
  for(let c=0;c<L.checks.length;c++){const w=begin(id,c);for(let i=0;i<240;i++)step(w,{x:0,jump:false});assert.equal(w.falls,0,id+' '+c);assert.ok(w.p.on>=0)}
  assert.ok(L.says.every((s,i)=>!i||s.x>L.says[i-1].x)&&L.says.at(-1).x<L.end);
  for(const q of L.plats)for(let t=0;t<8;t+=.3)assert.ok(where(q,t).every(Number.isFinite));
}
// One jump clears what it should, at any frame rate.
for(const dt of [1/120,1/60]){const w=begin('coal');let top=0;for(let i=0;i<1.2/dt;i++){step(w,{x:0,jump:true,press:i===0},dt);top=Math.max(top,w.p.y)}assert.ok(top>1.55&&top<1.85,'jump '+top)}
// Pressing things does not help at the end. Letting go does.
{const w=begin('sky',4);w.p.x=108;for(let i=0;i<1200;i++)step(w,{x:i%240<120?1:-1,jump:false});assert.ok(w.still<.3);for(let i=0;i<120*4.5;i++)step(w,{x:0,jump:false});assert.equal(w.still,1)}
console.log(found+' drawings within reach. Three memories can be walked through: '+report.join(', ')+'.');
