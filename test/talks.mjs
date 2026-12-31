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
// Every painting brings its own colours to the same strokes and linen.
const {style}=await import('../src/duk.js'),lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]},ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05)};
const looks=[...style.matchAll(/(:root|body\[data-world="\d"\])\{--p1:(#\w{6});--p2:(#\w{6});(?:--onp1:#\w{6};)?--deep:(#\w{6})/g)];
assert.equal(looks.length,6);
for(const [,where,p1,p2,deep] of looks)for(const [fg,bg,least] of [['#fffaf0',p1,7],['#171c2e',p2,7],[deep,'#e6d9ba',7],[p1,'#e6d9ba',4.5]])assert.ok(ratio(fg,bg)>=least,where+' '+fg+' on '+bg+' '+ratio(fg,bg).toFixed(1));
console.log(Object.keys(talks).length+' longer conversations, '+(Object.keys(talks).reduce((n,id)=>n+theirs(id).length,0)+ours().length)+' new lines, every word readable.');
