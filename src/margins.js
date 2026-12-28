// Keepsakes never enter the critical path. Text in the indigo margin is
// historical, unlike dialogue. Each source is listed in docs/Stjarnenatt.md.
export const margins={
 ear:{x:-31,z:10,title:'Ett öra av lera',date:'Arles · december 1888',
   clue:'En krukmakare har format ett öra i blå glasyr. På baksidan sitter en bit vitt tyg.',
   fact:'Under en svår kris i Arles skar Vincent av sig sitt vänstra öra. Han vårdades på sjukhus i staden. Efteråt målade han sig själv med bandage.'},
 window:{x:-18,z:-61,title:'Fönstret utan by',date:'Saint-Rémy · juni 1889',
   clue:'Du håller upp den lilla fönsterkarmen mot himlen. Mellan spjälorna försvinner hela byn.',
   fact:'Från maj 1889 till maj 1890 vårdades Vincent på Saint-Paul-de-Mausole i Saint-Rémy. Utsikten inspirerade till Stjärnenatt. Byn gick inte att se från hans fönster.'},
 birth:{x:52,z:55,title:'En vagga i ett nötskal',date:'Saint-Rémy · 1890',
   clue:'I ett mandelskal ligger en hopvikt filt. Namnet Vincent är broderat med blå tråd.',
   fact:'När Theo och Jo fick sonen Vincent Willem målade Vincent Mandelblom åt familjen. Den lille bar sin farbrors namn.'},
 venus:{x:68,z:-39,title:'En enda morgonstjärna',date:'Saint-Rémy · 1889',
   clue:'En mässingsskiva lämnar plats för ett enda ljus. Det lyser också när du vänder skivan mot gryningen.',
   fact:'Det starka ljuset till vänster om mitten i Stjärnenatt är planeten Venus. Vincent målade natthimlen i flera omgångar under dagen.'}
};
export const marginSites=Object.fromEntries(Object.entries(margins).map(([id,m])=>[id,[m.x,m.z,m.title,3.2]]));
