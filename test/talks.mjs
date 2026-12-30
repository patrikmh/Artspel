import assert from 'node:assert/strict';
import fs from 'node:fs';
import {talks,theirs,ours,partings} from '../src/talks.js';
import {replies,heroLines,extra} from '../src/conversations.js';
// Everybody who can be answered has more to say, and room for it on a phone.
assert.deepEqual(Object.keys(talks).sort(),Object.keys(replies).sort());
for(const [id,t] of Object.entries(talks)){
  assert.match(t.then[0],/\?/,id+' asks nothing back');assert.equal(t.then[1].length,3);assert.ok(t.topics.length>=3,id);
  for(const [a,r] of [...t.then[1],...t.topics]){assert.ok(a.length<=42,'answer too long: '+a);assert.ok(r.length<=130,'reply too long: '+r)}
  assert.ok(theirs(id).every(l=>!extra(id).includes(l)),id+' repeats a line');
}
assert.equal(new Set(ours()).size,ours().length);assert.ok(partings.length>1);assert.ok(ours().every(l=>!heroLines().includes(l)));
// Words on the picture have to be readable: 7 to 1 or better.
const css=fs.readFileSync('dist/patina.css','utf8'),lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]},ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
const rule=k=>css.slice(css.indexOf(k+'{')).split('}')[0],hex=(r,p)=>r.match(new RegExp('(?:^|[;{])'+p+':(#[0-9a-f]{6})'))?.[1];
for(const k of ['#answers button','body[data-world="1"] #act','body[data-world="1"] #note','#caption','body[data-world="1"] #dialogue #speaker','body[data-world="1"] #dialogue #next']){const r=rule(k),bg=hex(r,'background')||'#ffc93c',fg=hex(r,'color');assert.ok(fg&&ratio(fg,bg)>=7,k+' '+(fg&&ratio(fg,bg).toFixed(1)))}
assert.ok(ratio('#fff6df','#0b1530')>=7&&ratio('#15203a','#d9e3f3')>=7);
console.log(Object.keys(talks).length+' longer conversations, '+(Object.keys(talks).reduce((n,id)=>n+theirs(id).length,0)+ours().length)+' new lines, every word readable.');
