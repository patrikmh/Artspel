// Three ways to answer: kindly, with a question, or with some cheek. Every
// answer gets its own reply, and people remember which one you gave.
// [spoken answer, reply], in the order warm, curious, bold. Then what they say
// the next time to a kind visitor and to a cheeky one.
export const tones=['warm','curious','bold'];
export const replies={
 anselm:{ask:[['It must be lonely, all those lamps.','Lonely? No. Each one says good evening, in its own way.'],['Does the flame ever go out?','Once. The whole sky leaned in to look for it.'],['You could just buy a bigger lamp.','Ha! And what would the small dark places do then?']],
  again:['Ah, the one who asks about the lamps. Walk with me a little.','Still no bigger lamp, my friend.'],
  found:['You lit it. Now I count them all, and I sleep. Imagine that.'],
  room:['So this is where it went. A café, in Arles. No wonder it stayed.','Look. Not a drop of black in the whole night.','He sat over there with candles on his hat, they say. I do not believe it. I hope it.'],
  roomAsk:[['It was happier here.','Lamps go where people stay up late.'],['Who are all these people?','Nobody. That is why there is room for you.'],['Shall we take it back?','No. Leave it. One lamp should be allowed to go out in the evening.']]},
 odile:{ask:[['It smells like home.','Then sit, child. Home is warmest in the middle.'],['Can you really eat it?','Once. After that you dream in colour.'],['It smells like a paint shop.','And you smell like a museum. We are even.']],
  again:['I kept one warm for you.','Ah, the nose is back.']},
 baptiste:{ask:[['Fifty-one years is a long time to love someone.','Love? Who said love? Hm. Yes. Well. Don’t tell her.'],['What did you argue about today?','Whether it is today.'],['So you are both wrong.','Finally! Somebody agrees with me. Half.']],
  again:['You again. Good. She listens better when there is company.','Here comes the judge.']},
 margot:{ask:[['You two are lovely together.','Shh. He thinks he is difficult.'],['How did you meet?','He stepped on my shadow and apologised to it.'],['Why do you stay with him?','Who else would I be right with?']],
  again:['Sit with us next time, child.','I have thought about your question. I still stay.']},
 luc:{ask:[['I’ll help you look for it.','Really? Then you have to be quiet. Quieter than that!'],['Where did you see it?','Everywhere! It sits where nobody is running.'],['I bet I’m faster than you.','Are not! Nobody with a scarf is fast!']],
  again:['It’s you! I saw the cat again!','Slowpoke! Slowpoke with a scarf!']},
 colette:{ask:[['I’ll keep an eye on him.','Thank you. He is seven and knows no rules.'],['Where does the brush go thin?','By the last houses. You can see the threads there.'],['Maybe you’re just slow.','I am not slow. I am finished. He is still a sketch.']],
  again:['My friend from outside the frame!','Hmph. Still finished, thank you.']},
 sylvain:{ask:[['It’s beautiful.','It is only listening, with a bow.'],['Who are you playing for?','For whoever stops. Tonight that is you.'],['Do you know anything happier?','This is the happy one. You should hear the moon.']],
  again:['My audience is back. Now I must play well.','I found you a happier one. Almost.']},
 matthieu:{ask:[['Maybe He wrote it Himself.','Then He had paint on His sleeves. I like that.'],['Who would write in a Bible?','Someone who could not find a canvas in time.'],['More yellow is good advice.','It is the shortest sermon I know.']],
  again:['Peace, friend. I have more questions now. It is your fault.','More yellow to you.']},
 hortense:{ask:[['Let me help you hang it.','Careful hands. Good. Not many left in this town.'],['Why 1889?','Because that is when he got to the sheets.'],['Perhaps stop washing?','And what would I be then? A woman with a rope.']],
  again:['My helper. Hold this corner.','No. I still wash.']},
 gaspard:{ask:[['Let me walk you home.','Home? Home keeps moving. Walk me to the wall.'],['How do you know it’s spinning?','I lay down. It went on without me.'],['You are drunk, though.','That too! Both can be true!']],
  again:['My good friend! Which one of you is real?','Drunk, she said! And right! Both!'],
  found:['You found it! The gold! So I am not drunk. Well.']},
 elise:{ask:[['I can wait with you for a while.','That is kind. He would have liked your scarf, I think.'],['What would he look like?','Tall, perhaps. Or only the start of a line.'],['What if nobody comes?','Then I have had a very long evening, under eleven stars.']],
  again:['You came back. People so seldom do.','Still nobody. But the evening is not over.'],
  found:['He has cold hands. Is that not wonderful?'],
  room:['Oh. There he is. He was only one line away.','This is the river at Arles. The lamps write their names in the water.','We are very small here, down in the corner. I do not mind being small together.'],
  roomAsk:[['He looks kind.','He looks unfinished. So am I.'],['What did he say to you?','He asked if I had been waiting long. I said no.'],['Will you stay here?','Every night. And in the morning, back again.']]},
 corbin:{ask:[['Thank you for keeping watch.','It is… nobody has said that before. Carry on. Please.'],['What are you guarding?','The outlines, citizen. They wander at night.'],['Am I under arrest for being painted?','Not tonight. The cell is only a sketch.']],
  again:['Evening. All is calm. I made sure, for you.','You. Still painted, I see.']},
 fantine:{ask:[['It will be lovely when it’s done.','Done? Oh no, dear. Then I would have to go home.'],['Who is it for?','For the evening. It gets cold in the corners.'],['It’s longer than the street.','The street started it.']],
  again:['There you are. Let me see that scarf again.','It is longer than two streets now.']},
 theodule:{ask:[['I counted eleven too.','You did? Then one of us is not alone.'],['What if one is missing?','Don’t. Don’t say it out loud. They hear.'],['Stars can’t be counted.','Everything can be counted. It is the stopping that is hard.']],
  again:['My colleague! Quick, what number was I on?','The sceptic. Stand there. Do not breathe.'],
  found:['Eleven. Eleven! And one spare, in the ground. I shall need a longer list.'],
  room:['Do not count now. Just look. He is sowing them.','I thought the star had fallen. It was only planted.','That sun behind him is as big as a cartwheel. My instruments are of no use at all.'],
  roomAsk:[['What grows from a star?','Morning, usually. It takes one night.'],['Who is he?','A sower. Vincent paints him again and again. I think he envies him.'],['So your count was right.','My count was right! Would you put that in writing?']]},
 vincent:{ask:[['I’d be honoured.','No, no. Just be careful. Honour drips.'],['What should I paint?','What you see. Then what it does to you.'],['Aren’t you afraid I’ll ruin it?','I have ruined better evenings than this one. Go on.']],again:[],
  // The yellow house, half a year earlier.
  room:['You found the edge. Most people stop at the gold.','This was the yellow house. I painted the walls quiet. I needed them to be.','Look at the pillows. Two of them. I was always expecting a friend.','When you go back, tell the other one I am sleeping better.'],
  roomAsk:[['Does it hurt?','Less than the silence did. Thank you for asking.'],['Why paint yourself like this?','Because the man in the mirror was the only one who sat still.'],['You should be resting.','This is resting. You should see me work.']]},
 boy:{ask:[['Your night is beautiful.','It’s his. But thank you. I’ll tell my hand.'],['What does morning look like to you?','Like a door with nobody standing in it.'],['Just use more yellow.','That’s what he always says!']],again:[]},
 woman:{ask:[['I’ll do it right away.','Bless you. I’ll keep hold of what I can feel.'],['How long have you been standing here?','Long enough to learn the stones by name.'],['Can’t you do it in the dark?','I have tried. The bucket won.']],again:[]}
};
export const farewells=['Tell me more.','That’s beautiful.','I have to go.'];
// In recording order, after everything a person said before.
export const extra=id=>{const r=replies[id];return r?[...r.ask.map(a=>a[1]),...r.again,...(r.found||[]),...(r.room||[]),...(r.roomAsk||[]).map(a=>a[1])]:[]};
const lands=['anselm','elise','theodule'];
export const heroLines=()=>[...Object.entries(replies).flatMap(([id,r])=>[...r.ask,...(!lands.includes(id)&&r.roomAsk||[])].map(a=>a[0])),...farewells,...lands.flatMap(id=>replies[id].roomAsk.map(a=>a[0]))];
