// node test/menus.mjs
// Settings that survive nonsense, a likeness for everyone who speaks, and a
// book that never tells what has not happened yet.
import assert from 'node:assert/strict';
import {readPrefs,defaults} from '../src/prefs.js';
import {chapters,written} from '../src/chapters.js';
import {night} from '../src/story.js';
import {sitter} from '../src/visages.js';
assert.deepEqual(readPrefs(null),defaults);
assert.deepEqual(readPrefs({text:9,captions:'yes',look:Infinity,left:1,quality:'ultra',calm:null}),defaults);
assert.equal(readPrefs({text:2,look:1.4,left:true}).look,1.4);
for(const who of [...new Set(chapters.map(c=>c.who)),'You','Pieter','Piet Mondrian','Salvador Dalí'])assert.ok(sitter(who),who);
assert.equal(sitter('Nobody'),null);
const keys=new Set(night.map(n=>n.key));
for(const c of chapters){assert.ok(c.steps.every(k=>keys.has(k)),c.id);assert.ok(c.what({}).length<=150&&c.why.length<=110,c.id+' is too long for a phone')}
assert.equal(written({world:1,art:[]}).length,0);
const s={world:1,art:[{tag:'light'}],light:true,vincent:true};
assert.deepEqual(written(s).map(c=>c.id),['lamp']);
s.art.push({tag:'grove',vision:'cup'});assert.match(chapters.find(c=>c.id==='grove').what(s),/bowl/);
console.log('Settings, likenesses and '+chapters.length+' chapters verified.');
