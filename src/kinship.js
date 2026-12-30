// The other Vincent. The thread that runs through the night: four returns to
// the man on the hill, three memories, and a boy who wants a morning.
// What he says about his life is true; how he says it is ours.
const V='Vincent',B='The boy';
const v=(...l)=>l.map(t=>[V,t,'']),b=(...l)=>l.map(t=>[B,t,'']);
// The last page of a list may ask for an answer.
const ask=(pages,who,list)=>{const last=pages[pages.length-1];return [...pages.slice(0,-1),[...last.slice(0,3),list.map(([text,reply])=>({text,pages:[[who,reply,'']]}))]]};
export const scenes={
 confide:[...ask(v('You kept it burning. I was afraid you would be careful with it.','I have been a bad art dealer, a bad teacher and a worse preacher. Paint is the only thing that never sent me away.'),V,[
   ['What did you preach?','That the light is for everybody. Then I went down a coal mine, and saw who was paying for it.'],
   ['Who sent you away?','The church. I gave my bed to the miners and slept on straw. They said it was not dignified.'],
   ['You’re not bad at this.','You say that because it is dark. I have painted this view more than twenty times. It will not hold still.']]),
  ...v('Take the lamp and hold it close to my coat. There is a great deal of black in there.')],
 coaldust:[...v('You came back with coal on your hands. It doesn’t wash off, you know. It turns blue.'),
  ...ask(v('There is a boy at a window, west of the church. Look in on him for me. I can’t.'),V,[
   ['Why can’t you?','He looks at me as if I had promised him something.'],
   ['Who is he?','Somebody who draws at night. That will have to do for now.'],
   ['Go yourself.','Ha! You sound like my brother.']])],
 meet:b('I made an elephant once, out of clay. Everybody clapped, so I smashed it.','He did that too. He never told anybody. So how come I know?'),
 doubt:[...v('The well is singing again. I can hear it all the way up here.'),
  ...ask(v('I had a friend to stay, once. I rented a yellow house for him, and bought twelve chairs.'),V,[
   ['What happened?','Nine weeks happened. Two painters, one stove, and too much weather indoors.'],
   ['Was that Gauguin?','You know the name. Good. Ask him about me, and he will tell you all about himself.'],
   ['Does your ear hurt?','Not here. Here it is still whole. That is how I know this is a painting.']]),
  ...v('Go and see the house. Take the boy with you. He does whatever you do. That is what worries me.')],
 chairsleft:[...v('Two chairs, and nobody in them. I painted his with a candle, so he would find his way.'),
  ...ask(v('I shouted at him to stay. One shouldn’t shout that.'),V,[
   ['You were lonely.','I was a house with every lamp lit. People walk past that. They think it’s a party.'],
   ['Did you ever make up?','We wrote to each other. It is easier to be friends in ink.'],
   ['Twelve chairs is a lot.','Eleven too many, it turned out. Or one too few.']]),
  ...v('There is an almond tree in the south-east with dry branches. Water it for me. I want to see it flower.')],
 theo:[...v('You found the letter. I have written him more than six hundred. He kept them.'),
  ...ask(v('He sends me money, paint and patience. Mostly patience. Soon he will have a son, and call him Vincent.'),V,[
   ['Another Vincent?','There are always more of us. I was not the first one myself.'],
   ['That’s beautiful.','It frightens me. A name is a heavy thing to hang on somebody so small.'],
   ['What will you give him?','Almond branches, against the bluest sky I have. Something that dares to flower early.']]),
  ...v('There was a Vincent before me. He never took a breath. A year later, to the very day, they had me.'),
  ...ask(v('His stone stood outside my father’s church. I walked past my own name every Sunday.'),V,[
   ['And the boy at the window?','Leave the boy out of it!'],
   ['That must have been strange.','It was a stone. I only wondered which of us they were calling in for supper.'],
   ['He is you, isn’t he?','Not so loud. He might hear you.']]),
  ...v('He is eight. Nothing has happened to him yet. So I keep him here, in the one night I can’t finish.',
   'He wants a morning, and I haven’t got one. Go up the mountain. Follow the star without me.')],
 returned:v('I wrote to a friend that this picture was a failure. I had made the stars too big again.','Perhaps they are just as big as he sees them.'),
 stone:[...b('Our hands let go. Mine is cold now.'),
  ...ask(b('There’s a stone at home, by the church. It has my name on it. I’ve never dared to ask.'),B,[
   ['I’ll go with you.','Good. But I go first. I know the way up.'],
   ['What do you want to ask?','Which of us it means.'],
   ['Are you scared?','Yes. Let’s run. Then it doesn’t notice.']])],
 // Up there. Everything has been leading here.
 ending:[...b('It’s so small. I thought it would be bigger.'),
  ...v('It is our brother’s. He never got to be anybody. I have tried to paint enough for two.'),
  ...ask(b('And us? Does it go well for us?'),V,[
   ['Tell him the truth.','Yes. He did ask.'],
   ['Tell him about the pictures.','Nearly nine hundred, in ten years. You are in all of them, if you know where to look.'],
   ['You can say you don’t know.','That is the trouble. I do know.']]),
  ...v('It will be hard. You’ll be lonely, and ill, and people will laugh. Some nights you won’t see a single star.',
   'And you will see yellow as nobody has seen it. You’ll stand in a field of wheat and forget to be sad.',
   'And long after, strangers will stop in front of your sky and feel less alone. One of them is standing right there.'),
  ...b('Then I want to. All of it. But you have to let go of my hand.'),
  ...v('I held it so that nothing would happen to you. And nothing did. No morning, either.','There. Now it is yours.'),
  ...b('V… I… N… It looks different when I write it myself.')],
 epilogue:v('People ask why I only sign them Vincent. I say that abroad nobody can pronounce the rest.','That is true. Now you know the other reason.','Morning. There goes my whole sky. But look how blue the shadows are!')
};
// What is said along the way, in the memories themselves.
export const asides={
 coal1:[V,'This is the Borinage. Coal country. I came here to be a preacher. I was twenty-five.'],
 coal2:[V,'Cover the lamp. The dark has stairs of its own. The miners taught me that.'],
 coal3:[V,'I gave away my coat, and my bed. The gentlemen of the church said I had gone too far.'],
 coal4:[V,'I went all the way down once. Seven hundred metres. Everybody ought to, once.'],
 coal5:[V,'They sent me away. I had nothing left to give. So I found a pencil, and drew the people walking to work.'],
 coal6:[V,'That was the morning. Twenty-seven years old, and only just begun.'],
 chairs1:[B,'Wait for me! If you run, I run. If you jump, I jump.'],
 chairs2:[V,'Arles. I painted sunflowers for his room before he came. I hardly stopped to sleep.'],
 chairs3:[B,'I can stand on things for you. But you have to go where I need to be.'],
 chairs4:[V,'He said, paint from memory. I said, paint what is there. We could go on like that until the lamp ran dry.'],
 chairs5:[V,'His chair, my chair. I painted them both empty while he was still in the house.'],
 chairs6:[B,'Nobody’s sitting here. Can we stay a little, so they don’t have to be alone?'],
 sky1:[B,'This time I go first. You do what I do.'],
 sky2:[B,'It isn’t finished up here. I’ll draw, and you walk. Don’t look down, there’s only canvas.'],
 sky3:[V,'Careful with him.'],
 sky4:[B,'The stars don’t like to be stood on for long.'],
 sky5:[V,'I put him up here, where nothing falls. I thought that was kind.'],
 sky6:[B,'Is that why he never lets go of my hand?'],
 sky7:[B,'The rest isn’t drawn yet. Stand still. No, really still. Don’t help me.'],
 sky8:[V,'Look. I’m not holding anything.'],
 sky9:[B,'It’s dry enough! Come on!'],
 // Recorded later, so they stand last.
 coal1b:['You','It’s very dark.'],
 coal1c:[V,'Give it a minute. Your eyes have to believe in it first.'],
 coalgas:[V,'Firedamp. Keep the flame covered, or the whole gallery goes.'],
 coal4b:['You','What did you see?'],
 coal4c:[V,'Children, loading coal by lamplight. And old horses, who lived down there.'],
 coal4d:[V,'And when I looked up, the daylight. It was no bigger than a star.'],
 chairs1b:['You','Then I’d better look where I’m going.'],
 chairs7:[B,'Look! Now I do it backwards!'],
 chairs8:[B,'I’m too far away! Walk me into the wall.'],
 chairs6b:['You','We’ll stay as long as you like.'],
 sky2b:['You','I looked down.'],
 sky2c:[B,'Everybody does.'],
 sky6b:[V,'Yes.']
};
// What the hidden drawings are of. Printed, not spoken.
export const drawings={
 miners:['Miners in the Snow, 1880','He sent Theo a sketch of it that August: men and women walking to the pit on a path in the snow.'],
 eaters:['The Potato Eaters, 1885','He wanted you to see that they had dug the earth with the same hands they eat with.'],
 books:['The bookshop in Dordrecht','Before the mines an uncle found him a job selling books. He took it without much enthusiasm.'],
 terrace:['Café Terrace at Night, 1888','A night painting without black, he wrote. Only beautiful blue and violet and green.'],
 bedroom:['The Bedroom, 1888','There are three versions of this room. He made the smallest one as a present for his mother and sister.'],
 house:['The Yellow House, 1888','2 Place Lamartine, Arles. A bombing raid wrecked it in 1944, and it was pulled down. The picture is still there.'],
 rhone:['Starry Night over the Rhône, 1888','Painted nine months before The Starry Night, outdoors, by the river.'],
 cypress:['Cypresses, 1889','He was astonished that nobody had painted them the way he saw them.'],
 blossom:['Almond Blossom, 1890','A present for the new Vincent, his brother’s little son.']
};
export const memories={coal:{title:'The black country',place:'The Borinage, 1879',flag:'confide',then:'coaldust'},chairs:{title:'The yellow house',place:'Arles, 1888',flag:'doubt',then:'chairsleft'},sky:{title:'Two names',place:'Nowhere yet',flag:'stone'}};
// For the recording studio: each line once, in order.
export function spoken(id){
  const who={vincent:V,boy:B,hero:'You'}[id],out=[];
  const walk=pages=>{for(const p of pages){if(p[0]===who)out.push(p[1]);for(const a of p[3]||[]){if(id==='hero')out.push(a.text);walk(a.pages)}}};
  Object.values(scenes).forEach(walk);for(const [n,t] of Object.values(asides))if(n===who)out.push(t);
  return [...new Set(out)];
}
