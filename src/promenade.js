import {makeLilyWalk} from './lilyWalk.js';
import {makePontWalk} from './pontWalk.js';
import {makeRoseWalk} from './roseWalk.js';
import {makeTableWalk} from './tableWalk.js';
import {pollen,recordStudy,studies,missingBloom,missingStudy} from './giverny.js';
import {inkLines} from './miroir.js';

export function walkStudies(scene,ripples){
 return {moment:makeLilyWalk(scene,ripples),pont:makePontWalk(scene),roses:makeRoseWalk(scene),table:makeTableWalk(scene)}
}
// Only translate facts the player actually established in an earlier
// study. A finger position on a flat page isn't a position in the garden.
export function openSketches(a){
 if(!a.openAir){
   const old=a.drafts||{},out=a.openAir={};
   if(old.moment&&!a.studies?.moment){
     const d=old.moment;
     out.moment={ring:Array.from({length:16},(_,i)=>[1,2].includes(d.ring?.[i])?d.ring[i]:0),
       sun:d.charged?2:0,leaves:[],line:[]}
   }
   if(old.pont?.phase===1&&!a.studies?.pont)out.pont={phase:2};
   if(old.roses?.drops&&!a.studies?.roses)out.roses={count:Math.min(2,old.roses.drops.filter(d=>d.painted).length)};
   if(old.table&&!a.studies?.table){
     out.table={locked:[0,1,2].map(i=>!!old.table.locked?.[i]),ink:inkLines(old.table.ink||[])}
   }
 }
 if(a.studies?.roses&&a.pollen?.length!==2)a.pollen=pollen(a);
 const id=a.openAir.retake;
 if(!id)return a;
 // A replay never deletes a signed painting before its replacement
 // exists. Related studies and the other visit can still use the original.
 const book={...a.studies};delete book[id];
 return {...a,studies:book,[id]:false}
}
export function readyToWalk(s,id){
 return id==='roses'?!missingBloom(s.giverny):id==='table'?!missingStudy(s):true
}
export function resetWalk(a,id){
 if(!studies.includes(id))return;
 openSketches(a);
 if(a.drafts)delete a.drafts[id];
 delete a.openAir[id];
 if(a.studies?.[id])a.openAir.retake=id
}
export function finishWalk(s,id,result){
 const a=s.giverny;
 if(!recordStudy(s,id,result,a.light??0))return false;
 a.studies[id].edition=3;
 if(a.drafts)delete a.drafts[id];
 if(a.openAir){
   delete a.openAir[id];
   if(a.openAir.retake===id)delete a.openAir.retake
 }
 return true
}
