import assert from 'node:assert/strict';
import {puzzle as quay} from '../src/quay.js';
import {puzzle as almond} from '../src/almond.js';

function solves(board,paths){
 const result=board.check(paths);
 assert.equal(result.kind,'ink',result.error);
 assert.equal(result.error,undefined);
}
function fails(board,paths){
 const result=board.check(paths);
 assert.ok(result.error&&!result.kind);
 return result;
}
const reversed=line=>[...line].reverse();
const recolour=(line,index)=>line.map(([x,y])=>[x,y,index]);
for(const board of [quay,almond]){
 const strokes=board.example();
 solves(board,strokes);
 solves(board,strokes.map(reversed).reverse());
 solves(board,strokes.map(line=>line.map(([x,y,i],j)=>[x+.015*Math.sin(j),y+.015*Math.cos(j),i])));
 // Endpoints and bends alone, as in a heavily coalesced drag.
 solves(board,strokes.map(line=>[line[0],line.at(-1)]));
 fails(board,[]);
 fails(board,strokes.map(line=>recolour(line,3)));
 fails(board,strokes.map(line=>[line[0]]));
 for(let k=0;k<strokes.length;k++)fails(board,strokes.filter((_,i)=>i!==k));
}

const [left,centre,right]=quay.example();
assert.match(fails(quay,[left,recolour(centre,0),right]).error,/ice blue/);
assert.match(fails(quay,[left,centre,[[.79,.52,0],[.79,.94,0]]]).error,/shorter/);
assert.ok(fails(quay,[left,centre.slice(0,12),right]).partial);
fails(quay,[left,centre.slice(0,5),centre.slice(-5),right]);
fails(quay,[left,centre.map(([x,y,c])=>[x+.16,y,c]),right]);
fails(quay,[left,centre,[[.79,.22,0],[.79,.7,0]]]);
solves(quay,[left,centre.slice(0,12),centre.slice(13,23),reversed(centre.slice(23)),right]);
solves(quay,[left,recolour(centre,0),right,centre]);

const [trunk,a,b,c]=almond.example();
solves(almond,[trunk,a,b,c].map(line=>recolour(line,4)));
// A different topology: a new limb can connect at a midpoint or an
// intersection. Tree growth should be independent of drawing order.
const across=[[.205,.371,4],[.79,.402,4]];
const vertical=[[.415,.763,5],[.51,.181,5]];
solves(almond,[across,vertical]);
solves(almond,[vertical,across]);
solves(almond,[[trunk[0],a.at(-1),b.at(-1),c.at(-1)]]);
fails(almond,[a,b,c]);
fails(almond,[trunk,a,recolour(b,0),c]);
assert.ok(fails(almond,[vertical]).partial);
assert.ok(fails(almond,[vertical,[[.205,.371,4],[.36,.40,4]]]).partial);
console.log('Harbour lights and almond branches verified, including alternative solutions.');
