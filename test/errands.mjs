// node test/errands.mjs
// The thread between the paintings: what is carried, why each one matters,
// how the paint travels, and a camera that keeps the traveller in the frame.
import assert from 'node:assert/strict';
import {cargo} from '../src/cargo.js';
import {carry} from '../src/release.js';
import {reasons,patience} from '../src/paint.js';
import {elbowRoom,compose} from '../src/framing.js';
import {night,meeting} from '../src/story.js';

const s={world:1,vincent:true,art:[]},sign=t=>{s.art.push({tag:t});s[t]=true;return cargo(s)?.id??null};
assert.equal(cargo({...s,vincent:false}),null);
assert.equal(sign('bridge'),null);assert.equal(sign('quay'),'sailcloth');assert.equal(sign('crows'),'sailcloth');
assert.equal(sign('mill'),'rope');assert.equal(sign('well'),'jug');assert.equal(sign('almond'),null);
assert.equal(sign('letter'),'seal');assert.equal(sign('orbit'),null);assert.equal(sign('star'),'sketch');
s.returned=true;assert.equal(cargo(s),null);
// Undoing the mill puts the sailcloth back in her hands.
assert.equal(cargo({world:1,vincent:true,art:[{tag:'quay'}]}).id,'sailcloth');
assert.equal(cargo({...s,returned:false,world:2}),null);

for(const tag of ['light','bridge','quay','wind','crows','mill','well','almond','grove','letter','orbit','chart','star','pond','dawn'])
 assert.ok(reasons[tag]?.length>20&&reasons[tag].length<96,tag);
assert.ok(patience.say>=8&&patience.show>=8);
assert.ok(night.every(n=>n.clue.length<150),'clues fit a phone');
assert.ok(meeting.filter(p=>!p[0]).length===4&&meeting.every(p=>p[1].length<=130));

// A stroke starts where it was painted and lands where the work belongs.
const from=[300,200],to=[620,140];
assert.deepEqual(carry([350,180],from,to,.4,0,[60,-50]).map(Math.round),[350,180]);
assert.deepEqual(carry([350,180],from,to,.4,1,[60,-50]).map(Math.round),[640,132]);
assert.deepEqual(carry(from,from,to,.4,2,[60,-50]).map(Math.round),to);

const house={x:0,z:0,w:6,d:6};
assert.ok(elbowRoom([house],4,0,1,0)>.8);assert.ok(elbowRoom([house],-4,0,1,0)<-.8);
assert.equal(elbowRoom([house],6.1,0,1,0),0);assert.equal(elbowRoom([{...house,low:true}],4,0,1,0),0);
let last=null;
for(let x=3.4;x<8;x+=.02){
 const {shift,extent}=compose({world:1,x,z:-2},{aspect:2.16},{colliders:[house]},0,1,5.12,.15,-.53,0,0);
 assert.ok(Math.abs(shift)<=2.2001&&extent>0);
 if(last!==null)assert.ok(Math.abs(shift-last)<.12,'the view jumps at '+x);last=shift
}
console.log('Errands, reasons, the flight of the paint and room beside walls verified.');
