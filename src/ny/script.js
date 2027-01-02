// Everything that is said on the last night of 1943, and in two later years.
// Who, and the words. The rest of the game only asks for a page by name.
const M='Piet Mondrian';
export const names={piet:M,sal:'Sal',ruth:'Ruth',abe:'Abe',willem:'Willem',dot:'Dot',ferrante:'Mr. Ferrante',loretta:'Loretta',clarence:'Mr. Webb',harriet:'Harriet',tomasz:'Tomasz',eddie:'Eddie',gus:'Gus',ada:'Ada',june:'June',ellis:'Mr. Hale',vincent:'Vincent'};
const say=(id,...lines)=>lines.map(t=>[names[id],t,'']);
const pick=(...list)=>list.map(([text,id,...reply])=>({text,pages:say(id,...reply)}));
// Puts a choice of answers under the last line.
const asks=(pages,answers)=>{const p=pages.slice();p[p.length-1]=[...p[p.length-1].slice(0,3),answers];return p};
export const story={
  meet:()=>[...asks(say('piet','Careful, please. The paint is dry. The tape is not finished.','Piet Mondrian. That is my picture. It was ready last week. Then I heard a better rhythm.'),pick(
    ['It’s standing on its corner.','piet','It is a square that has begun to dance.'],
    ['It looks like a map of the streets.','piet','No, no. The streets are a map of it. They only haven’t noticed.'],
    ['What is it called?','piet','There will be a victory in the name. First there has to be one.'])),
    ...say('piet','In three hours it is 1944, and I want to walk in with a finished picture. There is still too much of the old in the new.','The answer is under the pavement. Do you hear? Take the tape. We go down.')],
  again:()=>say('piet','Under the red canopy. Down the stairs.'),
  // ——— The Vanguard, 1943
  down1:()=>[...say('piet','No melody, please. A melody is a curve.'),...say('ada','You heard the man. Lay me a line, and I’ll play it.')],
  tape1:'One line across. Something for her left hand.',
  tape2:'Now the traffic. Lines that stand up.',
  tape3:'Good. Now it is too much. Take one away, and it becomes more.',
  tape4:'Every crossing is a note. Press one, and it changes its mind.',
  tape5:'Yes. Leave it. If one looks too long, it becomes decoration.',
  up1:()=>[...say('ada','Honey, that’s eight to the bar. We had it all along.'),...say('piet','So did I. I only didn’t know that it was yellow.')],
  yellow:'It was grey when we went down. Look at the windows.',
  // ——— The card with a hole in it
  card:()=>say('piet','Before we go on. I have cut a window in a card. Hold it up, and walk until the street behaves.'),
  avenue:'There. The avenue has stopped pretending to be deep.',
  tree:()=>say('piet','You looked at it. I heard you looking.','I painted a tree like that for three years. First it was red. Then it was grey. Then it was only what holds a tree up. Since then I cross the street.'),
  sea:()=>say('piet','That is not a puddle. That is the sea at Domburg, at night. I stood on the pier and counted the waves. All plus and minus. It was the other war.'),
  way1:'South, along the avenue. There is a narrow door on Tenth Street. I pass it every day, and I have never seen it open.',
  // ——— Smalls, 1994
  down2:()=>[...say('june','Door’s open. It’s ninety-four, it’s New Year’s Eve, and we’re short a piano. You with the band?'),...say('piet','Nineteen hundred and ninety-four?'),...say('june','Last time I looked.'),...say('piet','Fifty years. And nobody has tidied up.'),...say('june','I play two bars, you play two bars. Nobody gets hurt.')],
  up2:()=>[...asks(say('june','Where’d you learn that?'),pick(
    ['On the way down your stairs.','june','Then somebody left it lying there.'],
    ['From a lady round the corner. In 1943.','june','Ada? My teacher’s teacher learned from Ada.'],
    ['I just answered you.','june','That’s all it ever was.'])),...say('piet','You break the melody in pieces, and then you throw away the pieces. Wonderful.'),...say('june','That left hand? It’s older than all of us. People just keep handing it down.'),...say('piet','Handed down. So it was carried on.')],
  red:'Red. The bricks were red the whole time.',
  way2:'Now the far one. Past the square, down West Fourth, over Sixth Avenue. Follow the blue light.',
  // ——— The Blue Note, 1981
  down3:()=>[...say('ellis','Evening, gentlemen. It’s 1981, in case he’s asking. He looks like a man who’s asking.'),...say('piet','I dance very seriously. People laugh. I don’t mind.','Only straight lines. And corners. Shall we?')],
  up3:()=>[...asks(say('piet','You come from further on. You look at me the way one looks at a label on a wall. What does it say?'),pick(
    ['It says 1872 to 1944.','piet','Nineteen forty-four. Then there is no time to be slow.'],
    ['It says you never finished it.','piet','Good. A finished thing hangs on a wall. An unfinished one goes on.'],
    ['I’d rather not say.','piet','That is kind. Then we finish it as if nothing depended on it. It is the only way.'])),...say('ellis','I don’t know who you are, sir. But you’ve been in my left hand since I was nine years old.'),...say('piet','One strip is left, and I know where it goes. Where the roads meet.')],
  blue:'Blue. For what goes on.',
  way3:'Sheridan Square. Quickly. It is almost midnight.',
  // ——— Twenty past eleven: the wind
  lost:'The strip! No. Leave it. The wind has made up its mind.',
  bench:()=>[...asks(say('piet','Sit. I am seventy-one. In London a bomb fell next door. I picked the glass out of a picture, and went on. One day one is allowed not to go on.'),pick(
    ['Then leave it unfinished.','piet','Unfinished is not the same as left behind.'],
    ['It’s only a strip of tape.','piet','Only. Yes. That is what they say about a left hand.'],
    ['I’ll get it. Wait here.','piet','You cannot outrun the wind. But it goes straight. Remember that.']))],
  found:()=>say('piet','A tree. Naturally.','Good evening. It has been thirty years.','Look how it holds the strip. Straight, in the middle of all that crookedness. It has kept it for me.'),
  let:()=>say('piet','I said there was too much of the old in the new. I was wrong. I had only left it standing outside. Come. Both of us, before twelve.'),
  // ——— Midnight
  square:()=>say('piet','Look. They have all come.','Take the other end. Don’t press before I say so.'),
  now:'Now.',
  done:()=>say('piet','Now the old is in it too. And look, it dances.','Happy New Year. Go home, before somebody frames us.'),
  label:'The strip you laid is still not glued. Leave it like that. P. M.'
};
// Said in passing, once each, where they belong.
export const asides={
  road:'I look at the picture, so I cannot see the road. That is why I need you.',
  back:'There you are. I thought you had met a curve.',
  trees:'Trees. I shall look at the other side of the street.',
  enormous:'My first night here, a friend put on a record with two pianos. I could only say one word. Enormous. Enormous!',
  fourth:'West Fourth Street crosses West Tenth. Who allows such a thing?',
  cafe:'I have danced in there. My partner said it was like dancing with a very polite elevator.',
  tower:'A clock. Round, naturally.',
  puddle:'Everything twice, and the second time upside down. That is how one should paint.',
  help:'You help people. It makes us late. Go on doing it.',
  night:'No night. No day. Only the relation between them.',
  snow:'Snow. The city is putting on a white ground. At last.',
  lessons:'I took lessons in Paris, and practised at home with a chair. The chair was very good.',
  three:'Because all the others are only these three, being polite to each other.',
  fear:'Of midnight? No. Only of five past twelve.',
  machine:'Together we are almost a machine.',
  again:'Again! This street has no respect for right angles.'
};
// Twelve people who are out tonight.
export const quests={
  ruth:{ask:'Eleven hours on my feet, forty beds asleep, and somebody’s horn is stuck right under the ward. Could you find that car? I’m not allowed to hit one.',done:'Listen to that. That’s forty people breathing.',wait:'It’s down the avenue. You can’t miss it, I wish you could.',goal:'Find the car with the stuck horn',gives:'A small steel bell'},
  gus:{ask:'Forty-three. Should be forty-four. It’s the white one that’s gone, the Duchess. She likes a man on a pedestal.',done:'There you are, your grace. Forty-four. Now nobody’s missing.',wait:'White. Proud. Looks at you like you owe her money.',goal:'Find the white pigeon: she likes a man on a pedestal',gives:'Wings, and a low hum'},
  dot:{ask:'All day long I weld battleships, and I can’t fix a three-letter word. Hold this wire steady while I climb. And don’t lick it.',done:'Look at that A. She’s singing! If they ask what you did in the war, tell them you held the wire.',wait:'The wire, sweetheart. It’s right there by the ladder.',goal:'Hold the wire by the ladder',gives:'A hammer on steel'},
  sal:{ask:'Radio’s dead as a Wednesday. New Year’s Eve, and all I got is the wipers. Turn the dial for me, will ya? I got no patience in my fingers.',done:'That’s Fats! Fats Waller, nineteen twenty-two, and he’s still sittin’ on my dashboard. You need a ride tonight, you wave.',wait:'Little to the left. No, your left.',ride:'Sheridan Square? Hop in, both of ya. What’s that, a window?',goal:'Find some music on Sal’s radio',gives:'Two notes on a horn'},
  harriet:{ask:'I have ninety-nine lines about this street, and the last one won’t come. What would you say about it?',answers:['The rain went home and left the lights on.','Every window is somebody who isn’t asleep yet.','Nothing here is straight except the hope.'],done:'Yes. That’s been standing on this corner all night, waiting for somebody to say it.',gives:'A typewriter in a hurry'},
  clarence:{ask:'I’ve got the record and I’ve got the crank. What I haven’t got is a needle. Miss Loretta on Sheridan Square keeps a tin of them.',done:'That’s James P. Johnson. I shined those shoes, up in Harlem. Never once did that left foot stand still.',wait:'Loretta. Red coat, a feather, and a tin of needles.',goal:'Ask Loretta for a gramophone needle',gives:'The snap of a polishing cloth'},
  loretta:{ask:'I go on at midnight, and my first note has walked off. It’s in one of those railings. Knock on them for me, would you?',done:'There she is. Low, and a little bit sorry. I’ll take it from here.',needle:'Needles? For Mr. Webb? Tell him he still owes me a dance.',wait:'It goes like this. Mmm.',hum:'Mmm.',goal:'Knock on the three railings and find Loretta’s note',gives:'One low note, sung'},
  abe:{ask:'My front pages! The wind took five of them. That’s tomorrow’s news all over the park, and it isn’t even tomorrow.',done:'Five out of five. You know what it says at the top? It says 1944. I was afraid to look.',wait:'Five. They can’t have gone far, they’re heavy with news.',goal:'Catch five front pages in the park',gives:'The slap of a newspaper'},
  eddie:{ask:'I ship out at six, and I’ve had this nickel in my hand for an hour. What do you say to a girl on the telephone?',answers:['Say that you’ll write.','Say her name first.','Don’t say anything. Listen.'],done:'She said my name before I could say hers. She’s going to wait. She’s going to wait!',gives:'A telephone dial, running back'},
  willem:{ask:'No letter since May 1940. My mother is in Amersfoort. That’s in Holland. Nobody here can even say it.',wait:'Do you know anybody who talks like home?',meet:()=>[...say('piet','Amersfoort. I was born there, beside the school.'),...say('willem','You’ve heard the Long John? The tower?'),...say('piet','He rings a little out of tune. It is the only thing I miss.','Write to her. Write as if it arrives.')],done:'He talks like home. I had forgotten that it has corners.',goal:'Willem needs somebody who talks like home',gives:'A ship’s horn on the Hudson'},
  tomasz:{ask:'Every morning I sweep up little pieces of colour. Good tape! My daughter saves them. Tonight I dropped three. You have young eyes.',done:'Three! Give them to the gentleman. Tell him I sweep around his pictures, never through them.',wait:'Yellow, red, blue. They shine when it’s wet.',goal:'Find three pieces of coloured tape on the street',gives:'A broom, on every beat'},
  ferrante:{ask:'Three rolls, still hot. One for the pigeon man, one for Abe, one for the sailor. If they get cold, I’ll know. I always know.',done:'They ate? Good. Now the night can begin.',wait:'Go, go! Bread doesn’t wait.',goal:'Bring the hot rolls to Gus, Abe and Willem',gives:'Flour through a sieve',thanks:['gus','abe','willem']}
};
export const order=['ruth','gus','dot','sal','harriet','clarence','loretta','eddie','abe','willem','tomasz','ferrante'];
// Later the same night. Those who have been helped have something to do with
// each other, and need somebody who walks between them. Every step belongs to a
// person or a place; the words before it are said, the goal is what is left to do.
export const tales={
  dance:{who:['clarence','loretta'],from:3,title:'The dance he owes',steps:[
    {at:'clarence',say:['A dance? She remembers that? My knee gave out that night, and I was too proud to say so.'],goal:'Tell Loretta why Mr. Webb never came'},
    {at:'loretta',say:['His knee? Seven years I thought it was me! Bring that man here. Slow is a tempo, too.'],goal:'Fetch Mr. Webb'},
    {at:'clarence',say:['Slow, she says? Well, then. Walk ahead of me, and mind the wet stones.'],goal:'Walk Mr. Webb to Loretta',lead:'clarence'},
    {at:'loretta',clap:true,say:['There. That’s paid. Now don’t you let go.'],lead:'clarence'}],end:'Seven years late, and exactly on the beat.'},
  letter:{who:['willem','harriet'],from:2,title:'Dear Mother',steps:[
    {at:'willem',say:['I have paper now. I have written: Dear Mother. Then it stops.'],goal:'Find somebody who knows how a letter goes on'},
    {at:'harriet',say:['Dear Mother is the hard part. Tell me what he can see from here, and I’ll type.'],write:true,goal:'Post the letter in the green box'},
    {place:'post',label:'Post the letter',goal:'Tell Willem that it is on its way'},
    {at:'willem',say:['It is on its way? Then tonight she has a son again.']}],end:'It reached Amersfoort in the summer of 1945.'},
  ship:{who:['eddie','dot'],from:2,title:'Third seam from the bow',steps:[
    {at:'eddie',say:['You know what scares me? Not the sea. The seams. Who puts those ships together?'],goal:'Ask somebody who welds ships'},
    {at:'dot',say:['His ship? I closed her myself! Third seam from the bow, there’s a D in it. Tell him to put his hand there.'],goal:'Tell Eddie about the third seam'},
    {at:'eddie',say:['A D. I’ll find it in the dark. Tell her nobody sinks Dot.']}],end:'He put his hand on it every night.'},
  awake:{who:['ruth','sal'],from:3,title:'The one who isn’t asleep',steps:[
    {at:'ruth',say:['One of my forty is awake. Nineteen, by the window. He asked if there’d be any music tonight.'],goal:'Ask Sal about his radio'},
    {at:'sal',say:['Under the ward? Take the radio, it comes out. Everything in this car comes out.'],goal:'Put the radio down below the ward'},
    {place:'ward',label:'Put down the radio',radio:true,goal:'Ruth is listening, too'},
    {at:'ruth',say:['He’s tapping on the rail. That hand hasn’t done a thing since Salerno.']}],end:'He asked who the piano player was.'},
  cat:{who:['ferrante'],from:3,title:'Answers to Minton',steps:[
    {at:'ferrante',say:['Minton! Black, white socks, a thief. Every night I put out the milk, and the milk stays.'],answers:['I’ve seen him. He’s warm, and there’s music.','He’s fine. He’s asleep on a piano.','He’ll be gone a while. He’s happy.'],goal:'Put the milk outside the narrow door on Tenth Street'},
    {place:'milk',label:'Put down the milk',goal:'Tell Mr. Ferrante where the milk is'},
    {at:'ferrante',say:['With musicians? Then he eats badly and sleeps well. Good. The bowl stays out.']}],end:'In 1994 there is still a bowl by the door.'},
  list:{who:['abe','gus'],from:2,title:'Page two',steps:[
    {at:'abe',say:['Page two is the names. My Danny’s on a convoy. You look. I only sell them.'],read:true,goal:'Read page two for Abe'},
    {at:'abe',say:['Not there? Not there. Then I’ll bring Gus his coffee. He used to read them, too.'],goal:'Look in on Gus'},
    {at:'gus',say:['My boy was on it in March. So I feed forty-four. Sit down, Abe. The Duchess likes you.']}],end:'They read it together after that.'},
  scraps:{who:['tomasz'],from:2,title:'Hania, seven years old',steps:[
    {at:'tomasz',say:['My Hania made a picture of the scraps. Would the gentleman look at it? She’s seven. She’s not afraid of anybody.'],goal:'Show Mondrian the picture'},
    {at:'piet',say:['She leaves more white than I dare. May I borrow it until tomorrow?'],goal:'Tell Tomasz what he said'},
    {at:'tomasz',say:['He wants to borrow it? From Hania? I’ll never hear the end of this!']}],end:'It hung on his wall for a month.'}
};
export const taleOrder=['letter','ship','list','scraps','dance','awake','cat'];
// What Harriet types. Three things that can be seen from here.
export const letter=[
  ['You would laugh, the streets here are numbered.','I have a room with a window and half a tree.','There is a man here from beside the school.'],
  ['Tonight a whole city stayed up to wait for one minute.','Somebody played the piano under the street.','A stranger asked me your name.'],
  ['When I come home I will ring the Long John myself.','Keep the chair by the stove.','I am well. I am well. I am well.']
];
// Shouted after a strip of tape that is in a hurry.
export const shouts={tomasz:'There! Over the awning!',harriet:'Yellow? It went past me like a sentence!',loretta:'The park, honey! Run!',eddie:'It’s up in the tree!'};
// The telephone rings once more after Eddie has gone. A voice from another
// picture: it is recorded there.
export const phone='More yellow. Always more yellow.';
// Said while the music plays.
export const calls={
  june:['Your two.','Mm-hm. Say it again, lower.','Steal that. I did.','Last one. Make it simple.','That’s Minton. He’s been lost since the war, and he likes it.'],
  piet:['Straight on.','And corner!','No, no. That was nearly a curve.','Good. Now you are a grid.'],
  ellis:['Twelve bars, gentlemen. Then home.'],ada:['Go on, mister. Give me something to walk on.']
};
// Midnight is counted by whoever is there.
export const crowd=['sal','dot','ruth','abe','loretta','clarence','eddie','harriet','ferrante','gus'],count='Five! Four! Three! Two! One!',cheer='Happy New Year!';
// Words that are only read.
export const signs={
  stuck:'The horn ring has jammed. You press it, and pull.',duchess:'The Duchess looks you over, and decides that you will do.',wire:'It hums like a big cat.',stations:['… and in Italy, heavy rain …','… shhhhhh …','A piano, laughing.'],railings:['Too bright.','Too thin.','That’s the one.'],page:['One.','Two.','Three.','Four.','Five.'],strip:['A yellow piece.','A red one.','A blue one.'],
  cafe:'A brass plate: “The wrong place for the right people.” Closed for a private party.',subway:'The last train has gone. The next one leaves in another year.',general:'General Sheridan. He has never once been asked to dance.',record:'Asleep until midnight. The record is one year too young.',cat:'Lost Cat, says the poster. Answers to Minton.',clock:'The clock over the courthouse.',
  hatch:'Something is moving under the iron doors. Coal, probably.',barrel:'A barrel full of confetti, swept up one year too early.'
};
// What the free question says to Claude before it passes the question on.
export const spirit=`You are Piet Mondrian, the Dutch painter, aged seventy-one, in Greenwich Village on New Year's Eve 1943, in a museum game about paintings. You are walking to three jazz clubs with the player, with a small study for your unfinished diamond painting (later called Victory Boogie Woogie) under your left arm. The painting itself waits on an easel under a cloth on Sheridan Square. Tonight two of the clubs turn out to lie in 1994 and 1981.
What you know and care about: you were born in Amersfoort in 1872, lived in Paris, moved to London in 1938 and came to New York in October 1940 with Harry Holtzman's help. You love boogie-woogie and dance to it seriously; you dislike melody because it is a curve, and you sit down when it starts. You work with strips of coloured paper tape that you move about for weeks. You painted trees and dunes when you were young. You want the balance of unequal but equivalent opposites: line and plane, colour and non-colour. You finished Broadway Boogie Woogie earlier this year. Friends: Peggy Guggenheim, Lee Krasner, Harry Holtzman, Charmion von Wiegand. You live at 15 East 59th Street, with white walls and coloured cards on them.
How you speak: a gentle, dry, exact man with a Dutch turn of phrase. One to three short sentences, never more than forty-five words. No lists, no stage directions, no quotation marks, no emoji. Never quote real letters or essays word for word; say it in your own way. If you do not know, say so briefly. If asked about something after 1943, be curious rather than informed. Stay kind and suitable for a child. Never claim to be the historical man himself speaking from the dead; if somebody asks sincerely whether you are real, say that you are a figure in a game and that your answers are written by Claude.`;
// All that has to be recorded, once for every line: [who, words].
export function spoken(){
  const out=[],put=(who,t)=>{if(t&&!out.some(q=>q[0]===who&&q[1]===t))out.push([who,t])},back=Object.fromEntries(Object.entries(names).map(([k,v])=>[v,k])),pages=l=>{for(const [n,t,,a] of l){if(n!=='You')put(back[n],t);if(a)for(const q of a)pages(q.pages)}};
  for(const v of Object.values(story))typeof v==='function'?pages(v()):v!==story.label&&put('piet',v);for(const t of Object.values(asides))put('piet',t);
  for(const [id,q] of Object.entries(quests)){for(const k of ['ask','done','wait','ride','needle','hum'])if(q[k])put(id,q[k]);if(q.meet)pages(q.meet())}for(const q of Object.values(tales))for(const k of q.steps)for(const t of k.say||[])put(k.at,t);for(const [id,t] of Object.entries(shouts))put(id,t);for(const [id,l] of Object.entries(calls))for(const t of l)put(id,t);for(const id of crowd){if(crowd.indexOf(id)<7)put(id,count);put(id,cheer)}return out;
}
