import assert from 'node:assert/strict';
import {levels,begin,clone,step,rules,where} from '../src/leap.js';
// A patient machine plays every stretch from checkpoint to checkpoint.
const moves=[];for(const x of [1,0,-1])for(const jump of [true,false])moves.push({x,jump,act:false},...(x>=0?[{x,jump,act:true}]:[]));
const quant=w=>[(w.p.x*3)|0,(w.p.y*4)|0,(w.p.vx*.7)|0,(w.p.vy*.8)|0,w.p.on>=0?1:0,w.p.up?1:0,w.covered?1:0,w.b?(w.b.x*3)|0:0,w.b?(w.b.y*3)|0:0,(w.still*12)|0,(w.hold*10)|0,((w.t%7.5)*2)|0,(w.mirror*4)|0,(w.seat*12)|0,(w.fume*6)|0].join();
// How promising it looks: further on, and at the end of the street closer to two chairs.
const good=w=>{const M=levels[w.id].mirror;if(w.mirror>=1)return 1e3-4*Math.abs(w.p.x+w.b.x-M.seats[0]-M.seats[1])-Math.abs(w.p.x-M.seats[0])+w.seat*60;return w.p.x+w.p.y*.4+w.still*30+min(w.hold,.6)*9+(w.b?w.b.x*.35:0)+w.mirror*20};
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
    if(find){const far=w=>Math.abs(w.p.x-find[1])+.5*Math.abs(w.p.y+1-find[2]);next.sort((a,b)=>far(a.w)-far(b.w))}else{for(const n of next)n.s=good(n.w);next.sort((a,b)=>b.s-a.s)}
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
// Gas: a covered lamp may pass, an open one may not, and one gets a warning first.
const run=(w,s,o={})=>{w.event='';for(let i=0;i<120*s;i++)step(w,{x:0,jump:false,...o,press:!!o.press&&!i,act:!!o.act&&!i});return w};
for(const covered of [true,false]){const w=begin('coal',1),g=levels.coal.gas[0];Object.assign(w.p,{x:(g.x0+g.x1)/2,y:1.62,on:-1});w.covered=covered;run(w,rules.fume*.8);assert.equal(w.falls,0,'no warning');run(w,1);assert.equal(w.falls,covered?0:1);assert.equal(w.event.includes('x'),!covered);assert.ok(covered||!w.fume)}
for(const g of levels.coal.gas)assert.ok(levels.coal.plats.some(q=>q.x-q.w/2<g.x1&&q.x+q.w/2>g.x0&&q.y>g.y0-.9&&q.y<g.y1),'gas where nobody goes');
// The end of the street: he runs ahead, turns the world round, and only the wall helps.
{const M=levels.chairs.mirror,start=()=>{const w=begin('chairs',4);while(!w.mirror)step(w,{x:1,jump:false});let n=0;while(w.mirror<1){step(w,{x:1,jump:true});n++}assert.ok(n/120>1.5&&n/120<3,'how long he runs '+n/120);run(w,.4);assert.ok(w.p.x<104.5&&w.p.on>=0&&w.b.on>=0);return w};
 const w=start(),sum=w.p.x+w.b.x;run(w,.15,{x:-1});assert.ok(w.b.face>0&&w.p.face<0,'the opposite');
 // Walking straight to the chair leaves him on the wrong side of his.
 const a=start();while(a.p.x<M.x+.9)step(a,{x:1,jump:false});for(let i=0;i<400&&a.p.x<M.seats[0]-.1;i++)step(a,{x:1,jump:i<60,press:!i});run(a,1);assert.equal(a.done,false,'too easy');assert.ok(Math.abs(a.b.x-M.seats[1])>.62);
 // Pushed against the wall first, they arrive together.
 const b=start();while(b.p.x+b.b.x>M.seats[0]+M.seats[1]+.25)step(b,{x:-1,jump:false});while(b.p.x<M.x+.8)step(b,{x:1,jump:false});for(let i=0;i<400&&b.p.x<M.seats[0]-.15;i++)step(b,{x:1,jump:i<60,press:!i});run(b,1);assert.ok(b.done,'both seated '+[b.p.x,b.b.x]);assert.ok(sum>M.seats[0]+M.seats[1]+1.24)}
// Pressing things does not help at the end. Letting go does.
{const w=begin('sky',4);w.p.x=108;for(let i=0;i<1200;i++)step(w,{x:i%240<120?1:-1,jump:false});assert.ok(w.still<.3);for(let i=0;i<120*4.5;i++)step(w,{x:0,jump:false});assert.equal(w.still,1)}
console.log(found+' drawings within reach. Three memories can be walked through: '+report.join(', ')+'.');
