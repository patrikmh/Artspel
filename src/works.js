export const works=[
 {title:'Västra salen',by:'Museet'},
 {title:'Stjärnenatt',by:'Vincent van Gogh',year:'1889',src:'night',note:'Ge vinden riktning med färg.'},
 {title:'Näckrosor',by:'Claude Monet',year:'1916',src:'nymph',note:'Bär en trollslända genom speglingen.',
  target:[-2.7,3,'Lyft näckrosen',3.65],mark:'Trollsländan',lead:'Vingarna orkar snart inte mer.',
  hint:'En trollslända kretsar över ett blad till vänster, hitom bron.',done:'Bladet bar henne. Nu vilar hon i båda världarna.',undo:'Sänk blomman'},
 {title:'Jägarna i snön',by:'Pieter Bruegel d.ä.',year:'1565',src:'hunters',note:'Följ ett enskilt liv på isen.',
  target:[4,-7.5,'Följ ett par skridskor',4.3],mark:'Isen',lead:'Vem av alla dessa människor ser mig?',
  hint:'Gå nerför backen. Följ åkarna på isen till höger om mitten.',done:'En åtta i guld. Nu känner jag igen åkaren i rött.',undo:'Låt snön täcka spåren'},
 {title:'Broadway Boogie Woogie',by:'Piet Mondrian',year:'1942–43',src:'boogie',note:'Bryt rutnätet med en kurva.',
  target:[0,-5,'Böj linjerna',2.45],mark:'Tre färger',lead:'Jag hör ett hörn som vill svänga.',
  hint:'Du är rektangeln i mitten. Följ den gula gatan uppåt mot de tre färgerna.',done:'En enda kurva räckte för att förändra en hel stad.',undo:'Räta ut linjerna'},
 {title:'Minnets envishet',by:'Salvador Dalí',year:'1931',src:'dream',note:'Lossa skuggan från ett solur.',
  target:[0,0,'Lossa skuggan',4.2],mark:'Soluret',lead:'Hur länge har den här minuten varat?',
  hint:'Gå fram till soluret i sanden. Skuggan står kvar trots att solen vandrar.',done:'Nu kan skuggan röra sig utan att vänta på solen.',undo:'Fäst skuggan vid uret'}
];
export const slots=['left','right','square','hour'];
export const slotWorld=(id,s)=>id==='gate'?1:2+(slots.indexOf(id)+s.changes)%4;
export const slotFor=(w,s)=>w===1?'gate':slots[((w-2-s.changes)%4+4)%4];
export const miniMap=s=>({moment:works[s.world].target,gate:[0,s.world===4?4:12.75,'Tillbaka till museet',1.68]});
export const miniHint=s=>s.discoveries?.[s.world]?works[s.world].done:works[s.world].hint;
