// Keepsakes never enter the critical path. Text in the indigo margin is
// historical, unlike dialogue. Each source is listed in docs/Stjarnenatt.md.
export const margins={
 ear:{x:-31,z:10,title:'An ear of clay',date:'Arles · December 1888',
   clue:'A potter has shaped an ear in blue glaze. On the back is a piece of white cloth.',
   fact:'During a severe crisis in Arles, Vincent cut off his left ear. He was cared for at the hospital in the town. Afterwards he painted himself with a bandage.'},
 window:{x:-18,z:-61,title:'The window without a village',date:'Saint-Rémy · June 1889',
   clue:'You hold the little window frame up to the sky. Between the bars the whole village disappears.',
   fact:'From May 1889 to May 1890 Vincent was cared for at Saint-Paul-de-Mausole in Saint-Rémy. The view inspired The Starry Night. The village could not be seen from his window.'},
 birth:{x:52,z:55,title:'A cradle in a nutshell',date:'Saint-Rémy · 1890',
   clue:'In an almond shell lies a folded blanket. The name Vincent is embroidered in blue thread.',
   fact:'When Theo and Jo had their son Vincent Willem, Vincent painted Almond Blossom for the family. The little boy bore his uncle’s name.'},
 venus:{x:68,z:-39,title:'One single morning star',date:'Saint-Rémy · 1889',
   clue:'A brass disc leaves room for a single light. It shines even when you turn the disc towards the dawn.',
   fact:'The bright light just left of centre in The Starry Night is the planet Venus. Vincent painted the night sky in several sessions during the day.'}
};
export const marginSites=Object.fromEntries(Object.entries(margins).map(([id,m])=>[id,[m.x,m.z,m.title,3.2]]));
