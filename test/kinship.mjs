import assert from 'node:assert/strict';
import {scenes,asides,memories,spoken,drawings} from '../src/kinship.js';
import {levels} from '../src/leap.js';
import {script} from '../src/phrases.js';
import {lines} from '../src/soundbank.js';
import {cast} from '../src/cast.js';
// Every line has a recording, every question three answers, every aside a place.
for(const id of ['vincent','boy','hero']){const all=script(id);assert.equal(new Set(all).size,all.length,id+' says something twice');assert.equal(lines[id].length,all.length,id);for(const l of spoken(id))assert.ok(all.includes(l),id+': '+l)}
const voiced=new Set(['vincent','boy','hero'].flatMap(id=>script(id)));let asked=0;
const walk=pages=>{for(const [who,text,,answers] of pages){assert.ok(text.length<=130,'too long: '+text);assert.ok(voiced.has(text),'not recorded: '+text);if(answers){asked++;assert.equal(answers.length,3);for(const a of answers){assert.ok(a.text.length<=42,a.text);assert.ok(voiced.has(a.text),a.text);walk(a.pages)}}}};
Object.values(scenes).forEach(walk);assert.ok(asked>=8);
const heard=Object.values(levels).flatMap(l=>[...l.says.flatMap(s=>s.lines),...(l.mirror?[l.mirror.says,l.mirror.hint,...l.mirror.last]:[])]).concat('sky8','sky9');
assert.deepEqual([...heard].sort(),Object.keys(asides).sort());for(const [,t] of Object.values(asides))assert.ok(voiced.has(t),t);
assert.deepEqual(Object.keys(memories),Object.keys(levels));
assert.deepEqual(Object.values(levels).flatMap(l=>l.finds.map(f=>f[0])).sort(),Object.keys(drawings).sort());for(const [name,fact] of Object.values(drawings))assert.ok(name.length<=40&&fact.length<=130,name);
assert.ok(cast.length);
console.log(Object.keys(scenes).length+' scenes, '+asked+' questions and '+heard.length+' asides, all of them recorded.');
