import {coastHint,coastSites} from './hours.js';
import {cityHint,cityMap} from './score.js';
export const works=[
 {title:'Västra salen',by:'Museet'},
 {title:'Stjärnenatt',by:'Vincent van Gogh',year:'1889',src:'night',note:'Ge vinden riktning med färg.'},
 {title:'Näckrosor',by:'Claude Monet',year:'1916',src:'nymph',note:'Bär en trollslända genom speglingen.',
  target:[-2.7,3,'Lyft näckrosen',3.65],mark:'Trollsländan',lead:'Vingarna orkar snart inte mer.',
  hint:'En trollslända kretsar över ett blad till vänster, hitom bron.',done:'Bladet bar henne. Nu vilar hon i båda världarna.',undo:'Sänk blomman'},
 {title:'Jägarna i snön',by:'Pieter Bruegel d.ä.',year:'1565',src:'hunters',note:'Följ ett enskilt liv på isen.',
  target:[4,-7.5,'Följ ett par skridskor',4.3],mark:'Isen',lead:'Vem av alla dessa människor ser mig?',
  hint:'Gå nerför backen. Följ åkarna på isen till höger om mitten.',done:'En åtta i guld. Nu känner jag igen åkaren i rött.',undo:'Låt snön täcka spåren'},
 {title:'Broadway Boogie Woogie',by:'Piet Mondrian',year:'1942–43',src:'boogie',note:'Spela en duett med Piet i fyra kvarter.',
  target:cityMap.moment,mark:'Gula torget',done:'Piet lämnade den sista rutan vit. Vår duett finns i ateljén.'},
 {title:'Minnets envishet',by:'Salvador Dalí',year:'1931',src:'dream',note:'Träffa Dalí och lös fyra gåtor bortom viken.',
  target:coastSites.moment,mark:'Självporträttet',lead:'Hur länge har den här minuten varat?',
  done:'Bara en minut gick. På koppen syns sprickan som Dalí målade över.'}
];
export const slots=['left','right','square','hour'];
export const slotWorld=(id,s)=>id==='gate'?1:2+(slots.indexOf(id)+s.changes)%4;
export const slotFor=(w,s)=>w===1?'gate':slots[((w-2-s.changes)%4+4)%4];
export const miniMap=s=>s.world===5?coastSites:s.world===4?cityMap:({moment:works[s.world].target,gate:[0,12.75,'Tillbaka till museet',1.68]});
export const miniHint=s=>s.world===5?coastHint(s):s.world===4?cityHint(s):s.discoveries?.[s.world]?works[s.world].done:works[s.world].hint;
