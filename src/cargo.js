import {hasStudy} from './story.js';
// What one errand gives, the next one needs. The traveller carries it where
// it can be seen, so the road between two paintings is never just a walk.
// Everything follows from the signed works. Nothing extra is saved.
const loads=[
 ['sailcloth',s=>hasStudy(s,'quay')&&!hasStudy(s,'mill'),'Sailcloth, for the mill'],
 ['rope',s=>hasStudy(s,'mill')&&!hasStudy(s,'well'),'Rope, for the well'],
 ['jug',s=>hasStudy(s,'well')&&!hasStudy(s,'almond'),'Water, for the almond tree'],
 ['seal',s=>hasStudy(s,'letter')&&!hasStudy(s,'orbit'),'Brass seal, for the telescope'],
 ['sketch',s=>!!s.star&&!s.returned&&!s.finished,'The boy’s drawing, for Vincent']
];
export function cargo(s){
 if(s.world!==1||!s.vincent||s.finished)return null;
 const found=loads.find(([,has])=>has(s));
 return found?{id:found[0],label:found[2]}:null
}
