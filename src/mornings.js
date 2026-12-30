// The first morning anybody in the valley has seen. Each of them has been
// waiting for it without knowing, and says so once.
export const mornings={
 anselm:['There. One less. And one less. Strange work. For every one I put out, it gets lighter.','You are the first who ever stayed for this half of it.'],
 odile:['Nobody wants moons any more! Since when do people in this village eat breakfast?','So I baked one whole and round. The boy ate half of it before he said thank you.'],
 baptiste:['It is gone. My star. I looked for it the moment it got light.','Then I turned round, and there she stood in her nightcap. Don’t tell her I said that.'],
 margot:['He has been staring at me all morning. I think there is something wrong with his eyes.','So I put his glasses back where he can find them.'],
 luc:['My shoes match! Look! The whole sky matches my shoes!','Mum laughed. Not in the kitchen. Right at me!'],
 colette:['Did you see it? Just before the sun. The whole sky went purple, and everyone was quiet.','I told you so. I told everybody.'],
 sylvain:['I stood here with the bow in the air. I don’t know a single tune that ends with a morning.','So I played the fly’s. It had one in it all along.'],
 matthieu:['More yellow, it said in the margin. Well. There it is.','For thirty years I have rung that bell for a morning. Today it came.'],
 hortense:['It’s dry. Feel it. Feel it! It’s dry!','Since 1889! I don’t know whether to fold it or frame it.'],
 gaspard:['It has stopped. The sky. Everything is standing still, and I can see how far down the ground is.','Cheers, little brother. It’s only water. Don’t tell anyone.'],
 elise:['I have never seen my own shadow before. Look, there on the grass.','There are two.'],
 corbin:['All is calm. And… bright. There is no line for bright in the book.','My watch is over. It has never been over before. What do people do now?'],
 fantine:['I cast off this morning. The last stitch is yellow.','Here, feel how long it is. That is one whole night.'],
 theodule:['None. I have counted three times. None!','Father would be asleep by now. I think… I think I can stop.'],
 woman:['There’s a sun in my bucket. I pulled it up twice, to be sure.','And the almond tree is awake. I shall need a bigger jug.'],
 boy:['It came! And I was awake! I saw all of it!','He’s standing up there without his brush. Just looking. I didn’t know he could do that.']
};
export const greeting='Good morning!';
// What Vincent says while it happens, and what the traveller sees first.
export const sunrise=['I always stopped just before this.','Good morning, Vincent.'];
export const roofs='So that is what colour the roofs are.';
export const awake=s=>Object.keys(mornings).filter(id=>s.folk?.[id]?.morning).length+(s.epilogue?1:0);
// Where to look for them, for the page in the sketchbook.
export const whereabouts={vincent:['Vincent','on the hill'],woman:['The woman','by the well'],boy:['The boy','at his window'],anselm:['Anselm','among the lamps in the village'],odile:['Odile','in the square'],matthieu:['Matthieu','by the church'],hortense:['Hortense','where the washing hangs, by the bridge'],baptiste:['Baptiste','arguing by the mill pond'],margot:['Margot','winning, by the mill pond'],luc:['Luc','in the wheat field'],colette:['Colette','in the wheat field'],gaspard:['Gaspard','in the grove, looking at the ground'],elise:['Élise','in the harbour'],fantine:['Fantine','under the almond trees'],sylvain:['Sylvain','by the windmill'],theodule:['Théodule','at the observatory'],corbin:['Corbin','on Letter Hill']};
export const greetedBy=(s,id)=>id==='vincent'?!!s.epilogue:!!s.folk?.[id]?.morning;
export const everybody=Object.keys(mornings).length+1;
// Some things are only said at night.
export const nightly=/\b(evening|tonight|night|goodnight|moons?|stars?|dark|lamps?|eleven|ten|counting|swirl\w*|whirl|calm|wet|dry|burn)\b/i;
