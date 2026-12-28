import {gardenMap,gardenHint} from './giverny.js';
import {winterSites,winterHint} from './december.js';
import {coastHint,coastSites} from './hours.js';
import {cityHint,cityMap} from './score.js';
export const works=[
 {title:'Västra salen',by:'Museet'},
 {title:'Stjärnenatt',by:'Vincent van Gogh',year:'1889',src:'night',note:'Låna Vincents pensel och ge en pojke hans morgon.'},
 {title:'Näckrosor',by:'Claude Monet',year:'1916',src:'nymph',note:'Måla på vattnet. Följ din spegelbild.',
  target:[-2.7,3,'Måla på vattnet',3.65],mark:'Trollsländan',lead:'Vingarna orkar snart inte mer.',
  hint:'En trollslända kretsar över ett blad till vänster, hitom bron.',done:'Hennes vingar bär igen.',undo:'Prova en annan lösning'},
 {title:'Jägarna i snön',by:'Pieter Bruegel d.ä.',year:'1565',src:'hunters',note:'En vinterdag. Åtta bybor. Fem möjliga möten.',
  target:winterSites.moment,mark:'Övre dammen',lead:'Vem av alla dessa människor ser mig?',
  hint:'På höjden bakom värdshuset står en man och tecknar.',done:'Pieter har lämnat höjden för att möta någon i dalen.'},
 {title:'Broadway Boogie Woogie',by:'Piet Mondrian',year:'1942–43',src:'boogie',note:'Spela en duett med Piet i fyra kvarter.',
  target:cityMap.moment,mark:'Gula torget',done:'Piet lämnade den sista rutan vit. Vår duett finns i ateljén.'},
 {title:'Minnets envishet',by:'Salvador Dalí',year:'1931',src:'dream',note:'Träffa Dalí och lös fyra gåtor bortom viken.',
  target:coastSites.moment,mark:'Självporträttet',lead:'Hur länge har den här minuten varat?',
  done:'Bara en minut gick. På koppen syns sprickan som Dalí målade över.'}
];
export const slots=['left','right','square','hour'];
export const slotWorld=(id,s)=>id==='gate'?1:2+(slots.indexOf(id)+s.changes)%4;
export const slotFor=(w,s)=>w===1?'gate':slots[((w-2-s.changes)%4+4)%4];
export const miniMap=s=>s.world===3?winterSites:s.world===5?coastSites:s.world===4?cityMap:({moment:works[s.world].target,...(s.world===2?gardenMap(s):{}),gate:[0,12.75,'Tillbaka till museet',1.68]});
export const miniHint=s=>s.world===2?gardenHint(s):s.world===3?winterHint(s):s.world===5?coastHint(s):s.world===4?cityHint(s):s.discoveries?.[s.world]?works[s.world].done:works[s.world].hint;
