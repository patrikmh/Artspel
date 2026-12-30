// The longer conversations. After the first answer they ask something back,
// and after that the traveller may ask, one question at a time, until there is
// nothing left but goodbye. then: [their question, [answer, reply] × 3 in the
// order warm, curious, bold]. topics: [what the traveller asks, what they say].
export const talks={
 vincent:{then:['Tell me, what do you do with a picture that will not come right?',[
    ['I leave it alone until morning.','Wise. I never manage it. I go back at midnight with a candle and make it worse.'],
    ['What do you do with yours?','I paint over them. Under this sky there is a field. Under the field, a very bad horse.'],
    ['I blame the brush.','Ha! Good. The brush can take it. It has no feelings, and mine has been through a lot.']]],
  topics:[['Why does the sky swirl?','Because it does! Stand still long enough and look. Everything up there is moving. Only people think it is quiet.'],
   ['Who do you paint for?','For my brother, first. He is the only one who writes back. Then for somebody I have not met. You, perhaps.'],
   ['Are you ever afraid?','Yes. So I look at the stars. They make me dream, as simply as the black dots on a map make me dream of towns.'],
   ['What is your favourite colour?','Yellow. No, wait. Blue, next to yellow. Neither of them can sing alone.'],
   ['Will anyone remember this night?','I sold almost nothing, you know. But look at you. You came all this way to stand in it.']],
  // Unlocked as he lets more of it out: [question, answer, what has to have happened].
  later:[['How did you begin to draw?','I walked for a week to see a painter I admired. I saw his brick wall. I didn’t dare to knock. So I went home and drew.','confide'],
   ['Is that why you paint stars?','Down there the daylight was a star. Up here the stars are daylight. I have never quite got it sorted out.','confide'],
   ['Did Gauguin like your sunflowers?','He said they were better than Monet’s. He was wrong, of course. I have thought about it every day since.','doubt'],
   ['What did you live on?','Coffee and bread. Once for four days, and the coffee was on credit. But the pictures ate well.','doubt'],
   ['Did you ever sell a picture?','One, in Brussels. A red vineyard, four hundred francs. The buyer was a painter too, so she knew what she was doing.','theo'],
   ['What do you remember from home?','Every path in the garden. And in the churchyard a tall acacia, with a magpies’ nest right at the top.','theo'],
   ['How does it feel, letting go?','Like putting down a bucket I had forgotten I was carrying. My arm still thinks it is there.','stone'],
   ['What will you paint next?','There is a field outside my window, with a wall around it. In the morning the sun comes up right over it.','stone']]},
 boy:{then:['Do you draw things as they are, or as you want them?',[
    ['As I want them.','Me too! My mother says the dog has too many legs. He was running!'],
    ['Is there a difference?','Hm. I will have to ask the dog.'],
    ['I trace.','Tracing is cheating. Can you teach me?']]],
  topics:[['What do you want to be when you grow up?','He is what I grow up to be. I have seen his boots. I hope he eats more by then.'],
   ['Aren’t you tired?','I am waiting for the sun. If I sleep it comes without me, and then I have to believe the others.'],
   ['What is in your pocket?','A beetle, a nail and a bird’s egg. The egg is empty. I keep it because it is a room.'],
   ['Does he scare you?','Only when he is quiet. When he swears at the canvas I know everything is all right.']],
  later:[['Do you have brothers?','Theo. He’s four. He follows me everywhere, so I show him the nests. He’s not allowed to tell.','boy'],
   ['Do you ever dream?','Of a yellow carriage on a wet road. Mother and Father are in it, and I’m not. It hasn’t happened yet.','doubt'],
   ['What is it like in the churchyard?','There’s an acacia with a magpies’ nest on top. He remembers it too! So that one we can keep.','stone'],
   ['Will you remember me?','I’ll draw you. Then I don’t have to remember, I can just look.','finished']]},
 woman:{then:['You have kind hands. What do you carry in that bag?',[
    ['A book. It’s for you, if you like.','For me? I will hold it. You must read it, my hands are wet.'],
    ['Why do you ask?','Because you hold on to it when you are frightened. I do the same with the rope.'],
    ['Stolen brushes.','Then I saw nothing. It is very dark by this well.']]],
  topics:[['Why the almond tree?','It flowers before it dares to have leaves. Somebody ought to bring it water for that.'],
   ['Do you live alone?','There is the well. It answers everything I say. Sometimes it has the better arguments.'],
   ['What is down there?','Another sky, much smaller. I drop the bucket carefully, so I do not break it.'],
   ['Are you ever going home?','When I am painted there. So far I have only been given the well. It is a good well.']]},
 anselm:{then:['And you? Is there a lamp in a window for you somewhere?',[
    ['I think so. A small one.','Small is enough. I have found my way home by less.'],
    ['Why do you want to know?','Forty years, and I have never seen who walks home by my light. Only the backs of them.'],
    ['I walk in the dark.','Then you are the one! I have been hearing footsteps since April.']]],
  topics:[['Tell me about your wife.','She painted her nails with my lamp oil. Nobody ever shone like that at a funeral. It was her own.'],
   ['Aren’t you cold up there?','My fingers, yes. The rest of me is standing next to a small sun.'],
   ['What happens in the morning?','I put them out, one by one. That is the hard half of the work. Nobody ever writes about that.']]},
 odile:{then:['What did your kitchen smell of, when you were little?',[
    ['Cinnamon and wet dog.','Oh, that is a good house! Wait, I must write that down on a roll.'],
    ['I don’t remember. Is that bad?','No, dear. The nose keeps it for you. One day you pass a door, and there you are, six years old.'],
    ['Burnt soup.','Then somebody was telling you a story, and forgot the pot. I would not change that.']]],
  topics:[['When do you sleep?','Between the dough and the oven. I have slept eleven minutes at a time since I was married.'],
   ['Who gets the last loaf?','The one who does not ask for it. I watch their hands. Hungry people hide them.'],
   ['Have you ever burnt one?','One. In 1871. I still say sorry to the oven.']]},
 baptiste:{then:['You look sensible. Who is right, she or I?',[
    ['You both look happy.','Happy! At our age! Lower your voice, people will want to know how we do it.'],
    ['What does the winner get?','The good chair. She has had it since the wedding.'],
    ['She is.','Hm. I will tell her you said that. No. I will tell her you were a foreigner.']]],
  topics:[['How did you ask her to marry you?','I asked if she had plans for Thursday. She said, which Thursday? I said, all of them.'],
   ['What are you afraid of?','A quiet house. There. Now you know, and I will deny it.'],
   ['Has she ever been wrong?','Once. She said I would never learn to dance. I never did. So, no.']]},
 margot:{then:['Is there somebody you quarrel with, child?',[
    ['Yes. I miss it.','Then go and be wrong at somebody’s door. It opens faster than being right.'],
    ['Is it good for you?','Better than soup. Look at him! Seventy-eight, and his ears still turn red.'],
    ['Only with myself.','Oh, that one never lets you win. Come and quarrel with us.']]],
  topics:[['What is your secret?','I keep his glasses in my pocket. When he is sweet, he finds them.'],
   ['Did you ever want to leave?','Once. I got as far as the bridge. He came after me with my other shoe.'],
   ['Does he know that you know?','About the star? Of course not. Let an old man have one secret. He only has the one.']]},
 luc:{then:['Can you keep a secret? A real one?',[
    ['Cross my heart.','I am not faster than Colette. I just start before I say go.'],
    ['How big is it?','This big! No. Bigger. It does not fit in the street.'],
    ['Never. I tell everyone.','Then I will tell you a lie instead. I am a pirate.']]],
  topics:[['What do you do when it’s dark?','It is always dark! That is why we have the running.'],
   ['Why did the cat choose you?','Because I fell over and lay still. It thought I was somebody nice.'],
   ['What will your mother say?','She will say, Luc! Like that. And then she will laugh in the kitchen, where she thinks I cannot hear.']]},
 colette:{then:['If you were a colour, which one? Think carefully.',[
    ['Red, I suppose.','Good. Red gets seen first. Then you only have to be brave about it.'],
    ['Which one do you see?','You are the bit in between. Where two of them touch and nobody has decided.'],
    ['Invisible.','That is not a colour, that is Luc when there are dishes.']]],
  topics:[['Why purple?','Nobody orders purple. It just turns up one evening and everyone goes quiet.'],
   ['What is behind the canvas?','Wood. And a nail. And somebody had written a number. I think it was our address.'],
   ['Is Luc your best friend?','He is my only friend. But he would have been the best anyway. Do not tell him!']]},
 sylvain:{then:['If your life had a tune, would people dance to it?',[
    ['Slowly, perhaps.','Slowly is the hardest. For that you have to hold on to each other.'],
    ['Would you play it for me?','Walk a little. Yes. There it is. You drag the left foot. That is the whole melody.'],
    ['They would leave.','Then I would play it louder, outside their windows!']]],
  topics:[['Who taught you?','A fly in a bottle. I was five. We played together all summer. Then I let my teacher go.'],
   ['Why do you play out here?','In the village they ask for songs they know. The wheat never asks.'],
   ['What is the saddest thing you know?','A fiddle on a wall. It looks like somebody holding their breath.']]},
 matthieu:{then:['May I ask you what I ask myself? What are you grateful for tonight?',[
    ['This. All of it.','Then you have said the whole evening prayer. I use far too many words.'],
    ['What do you usually answer?','Warm socks. I begin with something I am sure of.'],
    ['Dry boots.','Amen! Do not laugh. Whole faiths have begun with less.']]],
  topics:[['Do you ever doubt?','Every day, before breakfast. Afterwards I believe again. I think it is the coffee.'],
   ['Why did you become a monk?','I wanted silence. They gave me a bell.'],
   ['Do you talk to Him about this?','I ask about the brush hairs. No answer. But the next evening there was one more star.']]},
 hortense:{then:['What stain have you never managed to get out?',[
    ['Something I said once.','Ah. That sort. Cold water, child. And go and say another thing on top.'],
    ['Do they ever all go?','No. After a while you call it a pattern.'],
    ['None. I wear black.','Clever! And what do you do with the white cat hair?']]],
  topics:[['Whose sheets are they?','The whole village’s. I know who sleeps badly. I know who has stopped sleeping alone. I say nothing!'],
   ['What do you dream of?','A dry wind from the south. And a man who folds his own shirts. The wind is more likely.'],
   ['Why do you sound so angry?','Angry? This is my singing voice.']]},
 gaspard:{then:['Now, between friends. How many moons do you see?',[
    ['One. But it’s a good one.','One! Keep it. I have had to share mine all evening.'],
    ['How many should there be?','That is what I asked the innkeeper! He asked me to go home. No science in that man.'],
    ['You need water, not wine.','Water? Fish live in it. Have you seen what they look like?']]],
  topics:[['Why do you drink?','I had a brother. He was the funny one. Somebody has to do his part now.'],
   ['What is in the mug?','Look. Do you see? A tiny moon. I drink it, and it comes back! You cannot get that anywhere else.'],
   ['Were you ever anything else?','A roofer. Best view in the village. Then I leaned back to look at the stars.']]},
 elise:{then:['When you wait for someone, how do you know when to stop?',[
    ['Maybe you don’t have to.','No. Perhaps it is only a way of keeping the light on.'],
    ['How long have you waited?','Since the river was wet. I have learned all the sounds that are not him.'],
    ['When your feet get cold.','You made me laugh. I had forgotten where I kept it.']]],
  topics:[['Which star did you give away tonight?','The small one, above the mill. It was yours before you came. I did not know your name, so I wrote scarf.'],
   ['What do you say to him?','I tell him about the day. That the water was green. That a stranger stopped and asked me.'],
   ['Do you like it here?','In the evening, yes. The colours come up to you then, like cats.']]},
 corbin:{then:['Routine question, citizen. Have you lost anything this evening?',[
    ['The time, I think.','Lost, one evening. Noted. I hope nobody hands it in.'],
    ['What do people usually lose?','Gloves. Patience. One gentleman lost his shadow. It was under him. They usually are.'],
    ['My respect for uniforms.','That was on the ground when I got here. Is this yours?']]],
  topics:[['Has there ever been a real crime?','Somebody stole the horizon, in 1888. It was fog. I arrested it at once.'],
   ['Who keeps watch over you?','Me? Nobody has… Well. There is a cat. I have asked it to stop.'],
   ['Do you like the night?','Officially I have no opinion. Unofficially, it is why I took the job.']]},
 fantine:{then:['Come here, love. Who keeps you warm?',[
    ['You do, just now.','Oh, now I have dropped three stitches. Look what you did.'],
    ['Who keeps you warm?','Everybody I ever knitted for. It works both ways, wool. They never tell you that in the shop.'],
    ['I manage on my own.','Of course you do. So does a sock. But look how it goes when you give it another.']]],
  topics:[['How long is it now?','It has been round the church once. The priest thinks it is a bell rope. I have let him ring it.'],
   ['Who taught you to knit?','My grandmother, in the dark. She said fingers should not have to wait for candles.'],
   ['What if you run out of wool?','I unravel the beginning. Nobody ever looks at the beginning. That is how you live for a long time.']]},
 theodule:{then:['Quick! Without looking. How many fingers do you have?',[
    ['Ten. I hope.','He hopes! There speaks a scientist. Never trust anyone who is sure of their fingers.'],
    ['Are thumbs included?','Finally! A serious question! I have written forty pages about the thumb.'],
    ['Enough.','Enough! That is not a number. That is what my wife said before she moved to Paris.']]],
  topics:[['What do you do when it’s cloudy?','I count the clouds. It is terrible. They will not keep to one.'],
   ['Is there anyone up there?','Somebody made a mistake in the corner, and mended it. Nature never mends. So, yes.'],
   ['Why do you do it?','My father could not sleep. I told him I would keep an eye on them. Nobody has said that I can stop.']]}
};
export const partings=['I should let you get on.','Goodnight. Take care.'];
// In recording order.
export const theirs=id=>{const t=talks[id];return t?[t.then[0],...t.then[1].map(a=>a[1]),...t.topics.map(a=>a[1])]:[]};
export const ours=()=>[...Object.values(talks).flatMap(t=>[...t.then[1].map(a=>a[0]),...t.topics.map(a=>a[0])]),...partings];
// Everything somebody can be asked right now, the newest first.
export const askable=(id,s)=>{const t=talks[id],all=[...t.topics.map((q,i)=>[...q.slice(0,2),i]),...(t.later||[]).map((q,i)=>[...q.slice(0,2),t.topics.length+i,q[2]])];return [...all.filter(q=>q[3]&&s[q[3]]).reverse(),...all.filter(q=>!q[3])]};
export const laterAnswers=id=>(talks[id]?.later||[]).map(q=>q[1]);
export const laterQuestions=()=>Object.values(talks).flatMap(t=>(t.later||[]).map(q=>q[0]));
