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
 // Strokes can be reversed independently within each phase.
 const groups=board===almond?[strokes.slice(0,4),strokes.slice(4)]:[strokes];
 solves(board,groups.flatMap(group=>group.map(reversed).reverse()));
 solves(board,strokes.map(line=>line.map(([x,y,i],j)=>[x+.015*Math.sin(j),y+.015*Math.cos(j),i])));
 // Endpoints and bends alone, as in a heavily coalesced drag.
 solves(board,strokes.map(line=>[line[0],line.at(-1)]));
 fails(board,[]);
 fails(board,strokes.map(line=>recolour(line,3)));
 fails(board,strokes.map(line=>[line[0]]));
 for(let k=0;k<strokes.length;k++)fails(board,strokes.filter((_,i)=>i!==k));
}

const [left,centre,right]=quay.example();
assert.match(fails(quay,[left,recolour(centre,0),right]).error,/isblått/);
assert.match(fails(quay,[left,centre,[[.79,.52,0],[.79,.94,0]]]).error,/kortare/);
assert.ok(fails(quay,[left,centre.slice(0,12),right]).partial);
fails(quay,[left,centre.slice(0,5),centre.slice(-5),right]);
fails(quay,[left,centre.map(([x,y,c])=>[x+.16,y,c]),right]);
fails(quay,[left,centre,[[.79,.22,0],[.79,.7,0]]]);
solves(quay,[left,centre.slice(0,12),centre.slice(13,23),reversed(centre.slice(23)),right]);
solves(quay,[left,recolour(centre,0),right,centre]);
const upright=centre.map(([,y,c])=>[.487,y,c]);
assert.match(fails(quay,[left,upright,right]).error,/trömmen/);
solves(quay,[left,upright,right,centre]);
assert.deepEqual(quay.exampleHere([left,upright,right]),[centre]);
assert.match(fails(quay,[left,upright,right,centre.slice(0,12)]).error,/kortare/);
fails(quay,[left,centre,right.map(([x,y,c])=>[2*.789-x,y,c])]);
solves(quay,[[[.22,.49,0],[.35,.76,0]],[[.67,.88,2],[.52,.5,2]],[[.79,.52,0],[.88,.69,0]]]);

const [trunk,a,b,c,p,q]=almond.example();
const wood=[trunk,a,b,c];
// A lifted thumb lands a little beyond the first fork. A genuine
// break between two pieces of wood still interrupts the sap.
const shift=d=>trunk.map(([x,y,i])=>[x,y+d,i]);
solves(almond,[shift(.057),a,b,c,p,q]);
fails(almond,[shift(.122),a,b,c,p,q]);
solves(almond,[...wood.map(line=>recolour(line,4)),p,q]);
assert.equal(almond.exampleFrom(wood),4);
assert.equal(almond.exampleFrom(wood.slice(1)),0);
assert.equal(fails(almond,wood).ink,0);
fails(almond,[p,q,...wood]);
fails(almond,[...wood,p.slice(0,7),p.slice(19),q]);
solves(almond,[...wood,p.slice(0,12),q,p.slice(13)]);
solves(almond,[...wood,[p[0],p.at(-1),q.at(-1)]]);
// A different topology: a new limb can connect at a midpoint or an
// intersection. Tree growth should be independent of drawing order.
const across=[[.205,.371,4],[.79,.402,4]];
const vertical=[[.415,.763,5],[.51,.181,5]];
solves(almond,[across,vertical,p,q]);
solves(almond,[vertical,across,p,q]);
solves(almond,[[trunk[0],a.at(-1),b.at(-1),c.at(-1)],p,q]);
fails(almond,[a,b,c]);
fails(almond,[trunk,a,recolour(b,0),c]);
assert.ok(fails(almond,[vertical]).partial);
assert.ok(fails(almond,[vertical,[[.205,.371,4],[.36,.40,4]]]).partial);
console.log('Harbour lights and almond branches verified, including alternative solutions.');
