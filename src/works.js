import {gardenMap,gardenHint} from './giverny.js';
import {winterSites,winterHint} from './december.js';
import {coastHint,coastSites} from './hours.js';
import {cityHint,cityMap} from './score.js';
import {plug} from './ny/plug.js';
const elsewhere={gate:[9999,9999,'The museum',0]};
export const works=[
 {title:'West gallery',by:'The museum'},
 {title:'The Starry Night',by:'Vincent van Gogh',year:'1889',src:'night',note:'Borrow Vincent’s brush and give a boy his morning.'},
 {title:'Water Lilies',by:'Claude Monet',year:'1916',src:'nymph',note:'Paint on the water. Follow your reflection.',
  target:[-2.7,3,'Paint on the water',3.65],mark:'The dragonfly',lead:'Her wings can hardly carry her any more.',
  hint:'A dragonfly circles above a lily pad on the left, this side of the bridge.',done:'Her wings carry her again.',undo:'Try another solution'},
 {title:'The Hunters in the Snow',by:'Pieter Bruegel the Elder',year:'1565',src:'hunters',note:'A winter’s day. Eight villagers. Five possible meetings.',
  target:winterSites.moment,mark:'The upper pond',lead:'Which of all these people sees me?',
  hint:'On the hill behind the inn a man is standing, drawing.',done:'Pieter has left the hill to meet somebody in the valley.'},
 {title:'Broadway Boogie Woogie',by:'Piet Mondrian',year:'1942–43',src:'boogie',note:'Play a duet with Piet in four blocks.',
  target:cityMap.moment,mark:'The Yellow Square',done:'Piet left the last square white. Our duet is in the studio.'},
 {title:'The Persistence of Memory',by:'Salvador Dalí',year:'1931',src:'dream',note:'Meet Dalí and solve four riddles beyond the bay.',
  target:coastSites.moment,mark:'The self-portrait',lead:'How long has this minute been going on?',
  done:'Only one minute passed. On the cup you can see the crack Dalí painted over.'}
];
export const slots=['left','right','square','hour'];
export const slotWorld=(id,s)=>id==='gate'?1:2+(slots.indexOf(id)+s.changes)%4;
export const slotFor=(w,s)=>w===1?'gate':slots[((w-2-s.changes)%4+4)%4];
export const miniMap=s=>s.world===3?winterSites:s.world===5?coastSites:s.world===4?(plug.live?elsewhere:cityMap):({moment:works[s.world].target,...(s.world===2?gardenMap(s):{}),gate:[0,12.75,'Back to the museum',1.68]});
export const miniHint=s=>s.world===2?gardenHint(s):s.world===3?winterHint(s):s.world===5?coastHint(s):s.world===4?(plug.live?plug.live.hint():cityHint(s)):s.discoveries?.[s.world]?works[s.world].done:works[s.world].hint;
