// Everybody has sat for a small portrait in their own paint. It is shown beside
// their words. tools/provence/sitting.js is where the sheet comes from.
import {assetURL} from '../assets.js';
import {cast,wellkeeper,pickers} from '../cast.js';
export const sat=['vincent','boy','hero','woman','anselm','odile','baptiste','margot','luc','colette','sylvain','matthieu','hortense','gaspard','elise','corbin','fantine','theodule','picker','sunflower','winter'];
export const SIDE=240,ACROSS=5;
const own={Vincent:'vincent','The boy':'boy',You:'hero',winter:'winter'};
let sheet=null,coming=null;
// Resolves when the sheet is here, and also if it never comes: then the older
// hand in visages.js paints them instead.
export const album=()=>coming||=new Promise(done=>{const i=new Image();i.onload=()=>{sheet=i;done()};i.onerror=()=>done();i.src=assetURL('night/faces.webp')});
export const idOf=name=>own[name]||[...cast,wellkeeper,...pickers].find(c=>c.short===name||c.id===name)?.id;
export function sitting(name){
 const i=sat.indexOf(idOf(name));if(i<0||!sheet)return null;
 return g=>g.drawImage(sheet,i%ACROSS*SIDE,Math.floor(i/ACROSS)*SIDE,SIDE,SIDE,0,0,200,200)
}
