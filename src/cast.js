// Who lives in the village at night. Every person has a build, a way of
// walking, an errand and an opinion about the sky. [English, Swedish] lines.
export const cast=[
{id:'anselm',name:'Anselm, the lamplighter',short:'Anselm',build:{h:1.1,w:.88,age:.7,skin:0xe8a868,hair:0xb9b6a8,beard:'long',hat:'tall',coat:0x263a63,trim:0xd9a441,trousers:0x1c2742},
 walk:{speed:1.05,stride:.30,bounce:.018,sway:.025,lean:.10,swing:.35,hunch:.16},prop:'pole',voice:{pitch:98,tract:.88,rate:5.1,rough:.3,lilt:.16},
 plan:[[2.9,-2.6,'lamp',9,2,-4],[-1.5,-14.4,'gaze',8],[8.6,-15.6,'lamp',9],[14.2,2.6,'gaze',8]],
 talk:[[['I light them. Someone else paints them brighter.','Jag tänder dem. Någon annan målar dem ljusare.'],['Forty years, and the flame has never once flickered. It swirls.','Fyrtio år, och lågan har aldrig fladdrat. Den virvlar.']],
  [['The dark isn’t black, you know. Look closely. It’s blue, all the way down.','Mörkret är inte svart, vet du. Titta noga. Det är blått, ända ner.'],['I told my wife that once. She married me for it.','Det sa jag till min fru en gång. Hon gifte sig med mig för det.']],
  [['One lamp is always missing. I count them every night.','Det fattas alltid en lykta. Jag räknar dem varje natt.'],['Perhaps it stands just outside the frame.','Den kanske står alldeles utanför ramen.']]],hum:['Så. En till.','Brinn lugnt nu.','Blått, blått, blått …']},
{id:'odile',name:'Odile, the baker',short:'Odile',build:{h:.93,w:1.28,age:.4,skin:0xf0b078,hair:0x7a3d22,hat:'cap',coat:0xb5483a,trim:0xffe9b8,skirt:0x8a3b33,apron:true},
 walk:{speed:1.35,stride:.27,bounce:.03,sway:.07,lean:.03,swing:.45,hunch:0},prop:'basket',voice:{pitch:212,tract:1.05,rate:6.4,rough:.05,lilt:.3},
 plan:[[-3.6,-4.4,'offer',9],[-12.7,-9,'offer',7],[0,-16.6,'idle',5],[-3.6,-6.4,'home',14,-6.4,-6.4]],
 talk:[[['Warm bread! Well. Warm in colour.','Varmt bröd! Nåja. Varmt i färgen.'],['Smell it. Linseed oil and rosemary. I can never get rid of the linseed.','Lukta. Linolja och rosmarin. Linoljan blir jag aldrig av med.']],
  [['You’re thin as a pencil line, dear. Eat something.','Du är smal som ett blyertsstreck, kära du. Ät något.'],['Take two. One for the boy in the window.','Ta två. En till pojken i fönstret.']],
  [['Gaspard says my rolls look like the moon. That’s the nicest thing he’s ever said.','Gaspard säger att mina bullar ser ut som månen. Det är det finaste han har sagt.'],['And he was holding one upside down.','Och då höll han den upp och ner.']]],hum:['Färska månar!','Bröd! Nästan torrt!','Oj, oj, oj, vad de jäser.']},
{id:'baptiste',name:'Baptiste',short:'Baptiste',group:'couple',build:{h:1,w:1.02,age:.9,skin:0xe39f62,hair:0xd9d6cc,beard:'moustache',hat:'beret',coat:0x5d4a35,trim:0xc98d3d,trousers:0x2c3350},
 walk:{speed:.72,stride:.19,bounce:.012,sway:.035,lean:.14,swing:.2,hunch:.24,limp:.35},prop:'cane',voice:{pitch:112,tract:.92,rate:5.6,rough:.45,lilt:.22},
 plan:[[31,-22.9,'argue',30,32.3,-22.9],[34.8,-21.3,'argue',24,36,-21]],
 talk:[[['Fifty-one years I’ve been right.','I femtioett år har jag haft rätt.'],['She has the same number, oddly enough.','Hon har samma siffra, märkligt nog.']],
  [['I said it would rain. She said it wouldn’t. And look, wet everywhere!','Jag sa att det skulle regna. Hon sa nej. Och titta, vått överallt!'],['It’s paint? Don’t tell her.','Är det färg? Säg inget till henne.']],
  [['See that star? I named it Margot.','Ser du stjärnan där? Jag döpte den till Margot.'],['She doesn’t know. She thinks I’m looking at the weather.','Hon vet inte om det. Hon tror att jag kollar vädret.']]]},
{id:'margot',name:'Margot',short:'Margot',group:'couple',build:{h:.9,w:1.08,age:.9,skin:0xeeae7c,hair:0xc9c4bc,hat:'shawl',coat:0x3f6f73,trim:0xffcf6b,skirt:0x2a4a6b},
 walk:{speed:.78,stride:.18,bounce:.014,sway:.05,lean:.10,swing:.25,hunch:.18},voice:{pitch:196,tract:1.02,rate:6.9,rough:.32,lilt:.34},
 plan:[[32.3,-22.9,'argue',30,31,-22.9],[36,-21,'argue',24,34.8,-21.3]],
 talk:[[['Did he tell you he’s always right? He forgot his trousers on Tuesday.','Sa han att han alltid har rätt? I tisdags glömde han byxorna.'],['He walked all the way to church. Very dignified.','Han gick hela vägen till kyrkan. Mycket värdigt.']],
  [['He thinks I don’t know about the star.','Han tror att jag inte vet om stjärnan.'],['I let him think so. It has shone better since.','Jag låter honom tro det. Den lyser bättre sedan dess.']],
  [['We don’t quarrel. We keep warm.','Vi grälar inte. Vi håller värmen.']]]},
{id:'luc',name:'Luc',short:'Luc',group:'kids',build:{h:.66,w:.95,age:0,skin:0xf6b884,hair:0xc06a2a,hat:'none',coat:0x2f8a86,trim:0xffd56e,trousers:0x3a3050},
 walk:{speed:2.9,stride:.34,bounce:.055,sway:.03,lean:.16,swing:.9,hunch:0},voice:{pitch:318,tract:1.28,rate:7.6,rough:0,lilt:.4},
 plan:[[-77,-12.5,'dance',4],[-73.5,-16,'point',4],[-83,-16,'dance',3],[-79,-20,'idle',3],[-84.5,-11.6,'dance',4],[-72.5,-19.8,'point',3]],
 talk:[[['I’m faster than the wind! The wind is only painted.','Jag är snabbare än vinden! Vinden är bara målad.']],
  [['There’s a cat made of six lines. I counted!','Det finns en katt som är gjord av sex streck. Jag räknade!'],['If you stand completely still it comes to you.','Om du står alldeles stilla kommer den till dig.']],
  [['I jumped in the yellow. Now my shoes are the sun.','Jag hoppade i det gula. Nu är mina skor solen.'],['Mum is going to be so angry.','Mamma kommer att bli så arg.']]],hum:['Du tar mig aldrig!','Fortare!','Jag är en komet!']},
{id:'colette',name:'Colette',short:'Colette',group:'kids',build:{h:.7,w:.92,age:0,skin:0xf4c08e,hair:0x5a2c1e,hat:'ribbon',coat:0xd9853b,trim:0xfff0c0,skirt:0xc2574a},
 walk:{speed:2.75,stride:.32,bounce:.05,sway:.05,lean:.12,swing:.8,hunch:0},voice:{pitch:342,tract:1.3,rate:7.2,rough:0,lilt:.42},
 plan:[[-75.5,-14,'idle',3],[-81,-19.5,'dance',4],[-82.5,-14,'point',3],[-76.3,-20.8,'dance',3],[-79,-11,'idle',3],[-85.5,-16,'dance',3]],
 talk:[[['Luc cheats. He runs where the brush went thin.','Luc fuskar. Han springer där penseln var tunn.']],
  [['Do you know what’s behind the houses? I looked. There’s only canvas.','Vet du vad som finns bakom husen? Jag tittade. Där är bara duk.'],['It’s all right. It’s a nice canvas.','Det gör inget. Det är en fin duk.']],
  [['When I grow up I’m going to be purple.','När jag blir stor ska jag bli lila.']]],hum:['Vänta på mig!','Fusk!','Jag ser dig!']},
{id:'sylvain',name:'Sylvain, the fiddler',short:'Sylvain',build:{h:1.04,w:.86,age:.3,skin:0xdf9a5e,hair:0x2b1c1c,hat:'felt',coat:0x6c2f52,trim:0xf2b544,trousers:0x27304f,beard:'goatee'},
 walk:{speed:1.15,stride:.31,bounce:.035,sway:.06,lean:0,swing:.6,hunch:0},prop:'fiddle',voice:{pitch:142,tract:.98,rate:5.8,rough:.08,lilt:.42},
 plan:[[52.5,-103,'fiddle',46],[45.3,-101,'fiddle',38]],
 talk:[[['I play what the sky does. It never plays the same bar twice.','Jag spelar det himlen gör. Den tar aldrig om samma takt.']],
  [['Listen. That big whirl up there is in three-four time.','Lyssna. Den stora virveln däruppe går i tretakt.'],['The church is in four-four. That’s why they don’t get along.','Kyrkan går i fyrtakt. Det är därför de inte kommer överens.']],
  [['I had a string break last night. It landed over the hills as a road.','I natt gick en sträng av. Den landade borta vid kullarna som en väg.']]]},
{id:'matthieu',name:'Brother Matthieu',short:'Matthieu',build:{h:.98,w:1.16,age:.6,skin:0xe7a970,hair:0x8a5a34,hat:'hood',coat:0x6a4a2c,trim:0xcfa35a,skirt:0x5c3f27},
 walk:{speed:.85,stride:.21,bounce:.01,sway:.03,lean:.09,swing:.12,hunch:.2},prop:'book',voice:{pitch:118,tract:.9,rate:4.6,rough:.1,lilt:.12},
 plan:[[1.2,-18.6,'read',30],[9,-18,'read',22],[7.8,-13.4,'gaze',10]],
 talk:[[['It says here: Let there be light. In the margin somebody has written: more yellow.','Här står det: Varde ljus. I marginalen har någon skrivit: mer gult.']],
  [['I have a question I dare not ask in church.','Jag har en fråga som jag inte vågar ställa i kyrkan.'],['Why does heaven have brush hairs in it?','Varför sitter det penselhår i himlen?']],
  [['If we are painted, then someone looked at us for a long time.','Om vi är målade har någon tittat på oss länge.'],['I find that a comfort.','Det tycker jag är en tröst.']]],hum:['Hm. Hm hm.','… och det blev gult.']},
{id:'hortense',name:'Hortense, the laundress',short:'Hortense',build:{h:1.02,w:1.12,age:.45,skin:0xf0a86c,hair:0x92512a,hat:'kerchief',coat:0x4b7fb0,trim:0xf7f0d8,skirt:0x36588f,apron:true},
 walk:{speed:1.25,stride:.3,bounce:.022,sway:.06,lean:.02,swing:.6,hunch:0},voice:{pitch:188,tract:.98,rate:6.2,rough:.2,lilt:.26},
 plan:[[22.3,-9.4,'hang',28],[21.2,-15.7,'scold',7],[23.6,-7.6,'idle',6]],
 talk:[[['Nothing dries here. Nothing! I hung this sheet out in 1889.','Ingenting torkar här. Ingenting! Det här lakanet hängde jag ut 1889.']],
  [['You’ve got colour on you, love. That won’t come out with soap.','Du har färg på dig, vännen. Den går inte bort med tvål.'],['Turpentine. And a good cry.','Terpentin. Och en rejäl gråt.']],
  [['White isn’t white. Look at the sheet. Green, violet, a bit of butter.','Vitt är inte vitt. Titta på lakanet. Grönt, violett, lite smör.'],['Thirty years of laundry and nobody told me.','Trettio år med tvätt och ingen har sagt något.']]],hum:['Fortfarande vått.','Vem har kladdat här?','Suck.']},
{id:'gaspard',name:'Gaspard',short:'Gaspard',build:{h:1.03,w:1.18,age:.5,skin:0xe88e5c,hair:0x40251d,beard:'full',hat:'straw',coat:0x59713c,trim:0xffc94a,trousers:0x47352b,nose:1.6},
 walk:{speed:.8,stride:.23,bounce:.02,sway:.13,lean:-.02,swing:.55,hunch:.05,drunk:1},prop:'mug',voice:{pitch:104,tract:.86,rate:4.4,rough:.5,lilt:.5},
 plan:[[-33.7,-3.4,'drink',14],[-38.4,-1.6,'point',7],[-36,.6,'drink',12],[-32.5,-7,'drink',10]],
 talk:[[['Everybody says I’m drunk because the sky’s spinning.','Alla säger att jag är full för att himlen snurrar.'],['Look up! It is spinning! I’m the only sober man in the village!','Titta upp! Den snurrar ju! Jag är den enda nyktra i byn!']],
  [['I walked west once. Straight west. You know what I hit?','Jag gick västerut en gång. Rakt västerut. Vet du vad jag gick in i?'],['Gold. Carved. This wide. I came straight home.','Guld. Snidat. Så här brett. Jag gick raka vägen hem.']],
  [['Don’t lean on the cypress. It isn’t finished.','Luta dig inte mot cypressen. Den är inte färdig.']]],hum:['Skål för virveln!','Hick.','Stå still, månen!']},
{id:'elise',name:'Élise',short:'Élise',build:{h:1,w:.84,age:.15,skin:0xf7c394,hair:0xd08a3c,hat:'none',long:true,coat:0x7b6bb5,trim:0xffe7a6,skirt:0x55519c},
 walk:{speed:.95,stride:.28,bounce:.016,sway:.045,lean:-.02,swing:.4,hunch:0},voice:{pitch:232,tract:1.1,rate:4.9,rough:0,lilt:.24},
 plan:[[74.6,-39,'gaze',26],[80,-37.4,'gaze',20],[76,-44.4,'heart',12]],
 talk:[[['I’m waiting for someone. I don’t think he was ever drawn.','Jag väntar på någon. Jag tror aldrig att han blev ritad.'],['But there’s a space for him beside me. Do you see?','Men det finns en plats för honom bredvid mig. Ser du?']],
  [['Eleven stars. I give one away every night, and in the morning it’s back.','Elva stjärnor. Jag ger bort en varje natt, och på morgonen är den tillbaka.']],
  [['Do you ever feel that somebody is looking at you from very far away?','Känner du någon gång att någon ser på dig från väldigt långt håll?'],['It isn’t unpleasant. It’s like being remembered.','Det är inte obehagligt. Det är som att bli ihågkommen.']]],hum:['Elva …','God natt, du där.']},
{id:'corbin',name:'Corbin, the night watchman',short:'Corbin',build:{h:1.08,w:1.12,age:.4,skin:0xd9935a,hair:0x241a1a,beard:'moustache',hat:'bicorne',coat:0x1f2f55,trim:0xe8b23f,trousers:0x15203b},
 walk:{speed:1.45,stride:.36,bounce:.03,sway:.015,lean:-.04,swing:.85,hunch:-.05,march:1},prop:'lantern',voice:{pitch:108,tract:.84,rate:6.6,rough:.2,lilt:.14},
 plan:[[-65,93.4,'inspect',6],[-70.8,95,'inspect',5],[-72,88.4,'salute',5],[-65.4,87.4,'inspect',5]],
 talk:[[['Halt! State your medium.','Halt! Uppge teknik.'],['Oil on canvas? Carry on.','Olja på duk? Passera.']],
  [['The horizon is leaning two degrees. I have reported it.','Horisonten lutar två grader. Jag har anmält det.'],['The answer was: It’s meant to.','Svaret blev: Det är meningen.']],
  [['There have been reports of a cat without outlines.','Det har kommit in rapporter om en katt utan konturer.'],['I chased it. I got ochre on my nose.','Jag jagade den. Jag fick ockra på näsan.']]],hum:['Allt är lugnt. Och snurrigt.','Klockan är ingenting särskilt!','Vem där?']},
{id:'fantine',name:'Fantine',short:'Fantine',build:{h:.94,w:1.02,age:.8,skin:0xefb286,hair:0xe3ddd0,hat:'none',bun:true,glasses:true,coat:0x8c4a6e,trim:0xf5d489,skirt:0x5e3558},
 walk:{speed:.7,stride:.18,bounce:.01,sway:.04,lean:.1,swing:.15,hunch:.2},prop:'knitting',voice:{pitch:204,tract:1.04,rate:5.3,rough:.25,lilt:.2},
 plan:[[59.8,46,'knit',34],[65.8,51.4,'knit',26]],
 talk:[[['It’s a scarf. It was meant to be a scarf. That was a while ago.','Det är en halsduk. Det skulle bli en halsduk. Det var ett tag sedan.']],
  [['Yours is red. A proper red. Who knitted it?','Din är röd. Riktigt röd. Vem har stickat den?'],['You don’t remember? Then it was someone who loved you.','Minns du inte? Då var det någon som tyckte om dig.']],
  [['I drop a stitch every time he changes the sky.','Jag tappar en maska varje gång han ändrar himlen.'],['Look at this row. That was the evening of the big whirl.','Titta på det här varvet. Det var kvällen med den stora virveln.']]],hum:['Två räta, en virvel …','Tappade en maska.']},
{id:'theodule',name:'Théodule, the star counter',short:'Théodule',build:{h:1.06,w:.9,age:.65,skin:0xeab07a,hair:0xa9a39a,beard:'goatee',hat:'tall',glasses:true,coat:0x30566b,trim:0xf0d070,trousers:0x223047},
 walk:{speed:1.2,stride:.3,bounce:.02,sway:.04,lean:.08,swing:.3,hunch:.12},prop:'spyglass',voice:{pitch:134,tract:1,rate:7.1,rough:.12,lilt:.3},
 plan:[[-25.2,-75.2,'spy',26],[-31.6,-76.6,'spy',20],[-24.4,-82,'spy',18]],
 talk:[[['Eleven. And the moon, which refuses to be a crescent or a sun.','Elva. Och månen, som vägrar bestämma sig för att vara skära eller sol.']],
  [['By my calculations we are ninety-two centimetres wide.','Enligt mina beräkningar är vi nittiotvå centimeter breda.'],['I checked twice. I’d rather not discuss it.','Jag har kontrollerat två gånger. Jag vill helst inte tala om det.']],
  [['The brightest one there is Venus. Everything else is feelings.','Den ljusaste där är Venus. Allt det andra är känslor.']]],hum:['Tio … elva … attans.','Den rörde sig!','Intressant. Mycket blått.']}
];
// Overheard in the square. The two speak in turn while they stand together.
export const chatter={
 couple:[['Det där är ett moln.','Det är en virvel.','Ett virvelmoln.','Nu gav du dig.'],['Har du släckt spisen?','Vilken spis?','Den gula.','Allt är gult, Margot, säger du alltid.'],
  ['Du ser ung ut i kväll.','Det är ljuset.','Nej. Det är du.','Hm. Fjant.'],['Månen är större än i går.','Han hade mer färg kvar.','Vem?','Glöm det, gubbe.']],
 kids:[['Kull!','Jag stod på målat!','Allt är målat!']]
};
export const greetings=['God kväll!','Hej där, röda halsduken!','Vilken himmel, va?','Akta färgen!','Fint att se dig.','Åh, en besökare.','Torr om fötterna?','Hallå!'];
// The traveller, surprised by her own boots.
export const stuckLines=['Oj! Här har det inte torkat riktigt än.','Slurp … Stöveln sitter fast!','Någon har målat här alldeles nyss.','Usch. Eller … åh. Vilken fin gul.','Vått igen! Hur länge sedan var 1889?'];
export const voices={Vincent:{pitch:116,tract:.93,rate:4.9,rough:.34,lilt:.24},'The boy':{pitch:290,tract:1.24,rate:6.2,rough:0,lilt:.3},'The woman by the well':{pitch:206,tract:1.04,rate:5.4,rough:.06,lilt:.24},hero:{pitch:246,tract:1.14,rate:6.6,rough:.02,lilt:.3}};

// She has waited by the well since the paint was wet. She never leaves it.
export const wellkeeper={id:'woman',name:'The woman by the well',short:'The woman by the well',fixed:true,yaw:.38,build:{h:.96,w:1.02,age:.3,skin:0xf0b27c,hair:0x6d2c1a,hat:'none',bun:true,coat:0xc9592c,trim:0xf3c65a,skirt:0x2f5c9e,apron:true},
 walk:{speed:.8,stride:.22,bounce:.012,sway:.03,lean:.04,swing:.3,hunch:.04},prop:'jug',voice:voices['The woman by the well'],
 plan:[[-4.2,-11,'bucket',7],[-4.2,-11,'rub',5],[-4.2,-11,'hark',6],[-4.2,-11,'idle',8],[-4.2,-11,'call',5],[-4.2,-11,'gaze',8],[-4.2,-11,'heart',5]],talk:[],hum:[]};

// The orange picker and the girl by the lamp. They have one orange between
// them and all night to play with it.
export const pickers=[
 {id:'picker',name:'The orange picker',short:'The orange picker',fixed:true,duet:'him',yaw:.975,build:{h:1.02,w:1.08,age:.45,skin:0xe09a5e,hair:0x4a2a1a,beard:'moustache',hat:'straw',coat:0x3f7f8f,trim:0xf0b84a,trousers:0x5a4630,crate:true},
  walk:{speed:.9,stride:.25,bounce:.02,sway:.04,lean:.03,swing:.4,hunch:.03},voice:voices.Vincent,plan:[[-10.75,-15.58,'play',9]],talk:[],hum:[]},
 {id:'sunflower',name:'The sunflower',short:'The sunflower',fixed:true,duet:'her',yaw:-2.166,build:{h:.68,w:.94,age:0,skin:0xf5bd88,hair:0x9a5a24,hat:'ribbon',coat:0xe9b23a,trim:0xfff0c0,skirt:0xd98a2c,apron:true,flower:true},
  walk:{speed:1.6,stride:.25,bounce:.04,sway:.05,lean:.03,swing:.6,hunch:0},voice:voices['The boy'],plan:[[-9.57,-14.78,'play',9]],talk:[],hum:[]}
];
