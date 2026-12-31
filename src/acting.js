import {drift} from './performance.js';
// What a line means, and when. A sentence has a mood, a word can ask for a
// gesture, and a listener has a face as well. Everything here is worked out
// from the text and its length, so hands and brows arrive with the word.
const {sin,cos,exp,min,max,abs,PI,floor}=Math;
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>sat(x)**2*(3-2*sat(x));
// What a mouth does for a sound: jaw, purse, stretch, press, tuck, tongue, and
// how much it insists. Lips that must meet do so, whatever the vowels want.
const sounds={A:[.95,0,.16,0,0,.1,1],O:[.60,.78,0,0,0,0,1],U:[.28,1,0,0,0,0,1],E:[.54,0,.48,0,0,.25,1],I:[.30,0,.78,0,0,.4,1],M:[0,.06,0,1,0,0,2.6],F:[.12,0,.12,0,1,0,2.2],
  T:[.20,0,.30,0,0,1,1.1],S:[.12,.06,.46,0,0,.5,1],J:[.18,.62,0,0,0,.3,1.1],L:[.36,0,.18,0,0,1,1],R:[.24,.46,0,0,0,.3,.9],K:[.26,0,.14,0,0,0,.6],_:[0,0,0,0,0,0,1.4]};
const spelling=[[/^th/i,'T'],[/^(sh|ch|tch)/i,'J'],[/^ph/i,'F'],[/^wh/i,'U'],[/^(oo|ew|ou)/i,'U'],[/^(ee|ea|ie)/i,'I'],[/^(ow|au)/i,'O'],[/^(ai|ay|ei)/i,'E'],[/^(kn|gh|ck)/i,'K'],
  [/^[mbp]/i,'M'],[/^[fv]/i,'F'],[/^[td]/i,'S'],[/^[szcxn]/i,'S'],[/^j/i,'J'],[/^l/i,'L'],[/^r/i,'R'],[/^[wq]/i,'U'],[/^[gkh]/i,'K'],[/^a/i,'A'],[/^o/i,'O'],[/^u/i,'U'],[/^e/i,'E'],[/^[iy]/i,'I'],[/^[.,;:!?…—]/,'_']];
export function mouthing(text,at){
  const out=[];for(let i=0;i<text.length;){const rest=text.slice(i,i+3),hit=spelling.find(([r])=>r.test(rest));if(!hit){i++;continue}
    const n=rest.match(hit[0])[0].length,silent=hit[1]==='E'&&/^e(?![a-z])/i.test(rest)&&/[a-z]{2}$/i.test(text.slice(0,i));
    if(!silent&&!(out.length&&out[out.length-1].k===hit[1]&&i&&!/[aeiouy]/i.test(rest[0])))out.push({t:(at[i]+at[i+n])/2,k:hit[1]});i+=n}
  return out;
}
// Sounds run into each other: the lips are already round before the o.
const blend=[0,0,0,0,0,0];
export function lips(list,age){
  blend.fill(0);let sum=1e-4;
  for(const {t,k} of list){const d=t-age;if(d<-.2)continue;if(d>.2)break;const q=sounds[k],w=exp(-((d/(q[6]>2?.045:.062))**2))*q[6];sum+=w;for(let i=0;i<6;i++)blend[i]+=w*q[i]}
  const full=sat(sum*1.6);for(let i=0;i<6;i++)blend[i]*=full/sum;return blend;
}
// Where the eyes go when the thought is elsewhere: sideways, up.
const wanders={sad:[.15,-.75],regret:[-.45,-.8],worry:[.25,-.15],doubt:[.62,.42],secret:[.7,.05],awe:[0,.6],weary:[.2,-.6],pain:[-.2,-.5],mischief:[.35,.1],intent:[0,-.12],proud:[0,.16],annoyed:[-.3,.1]};
const answers={joy:'joy',laugh:'laugh',tender:'tender',sad:'worry',regret:'tender',worry:'worry',curious:'curious',doubt:'curious',awe:'awe',annoyed:'surprise',secret:'curious',proud:'mischief'};
const hash=n=>{const x=sin(n*91.7+17.3)*43758.5453;return x-floor(x)};
// The muscles: brow (both up), inner (grief), knit, wide, squint, lids (heavy),
// smile, sad, purse, stretch, press, sneer, cheek, asym (one side only), jaw.
export const muscles=['brow','inner','knit','wide','squint','lids','smile','sad','purse','stretch','press','sneer','cheek','asym','jaw','tuck','tongue','flush','well','flare'],
  // Only faces with real lips have these: rolled out, raised, lowered, the chin.
  finer=['funnel','upper','lower','chinUp','part'];
// ...and the body that goes with them: lean, chin (up is negative), tilt, turn,
// shoulders, height and how large the gestures are.
export const moods={
  calm:{smile:.10,size:.7},
  joy:{smile:1,cheek:.9,squint:.42,brow:.35,lean:-.03,chin:-.06,tilt:.05,rise:.012,size:1.2},
  laugh:{smile:1,cheek:1,squint:.8,jaw:.42,brow:.3,lean:-.09,chin:-.2,shoulders:.022,shake:1,size:1.1},
  tender:{smile:.5,inner:.42,squint:.24,cheek:.3,lean:.03,tilt:.13,chin:.03,size:.65},
  sad:{inner:1,sad:.75,lids:.36,knit:.15,lean:.05,chin:.17,tilt:-.06,shoulders:-.018,rise:-.012,size:.45},
  regret:{inner:.8,knit:.62,sad:.5,lids:.28,press:.55,squint:.2,lean:.05,chin:.2,turn:-.2,shoulders:-.012,size:.5},
  worry:{inner:.9,knit:.5,wide:.3,sad:.35,lean:.05,shoulders:.012,tilt:-.05,size:.8},
  surprise:{brow:1,wide:1,jaw:.34,lean:-.06,chin:-.07,shoulders:.02,rise:.012,size:1.1},
  awe:{brow:.62,inner:.3,wide:.7,jaw:.12,chin:-.16,lean:-.02,size:.85},
  proud:{smile:.42,lids:.24,brow:.22,press:.25,chin:-.13,lean:-.05,rise:.012,shoulders:-.008,size:.9},
  doubt:{asym:.95,knit:.32,press:.5,tilt:.17,chin:.02,turn:.08,size:.7},
  curious:{brow:.62,asym:.35,wide:.32,smile:.14,lean:.06,tilt:.13,chin:-.03,size:.8},
  mischief:{asym:.72,smile:.62,squint:.36,cheek:.45,tilt:.1,lean:.04,chin:.05,size:.9},
  annoyed:{knit:1,squint:.42,press:.6,sneer:.55,sad:.25,chin:.05,lean:.03,shoulders:.012,size:1.05},
  intent:{knit:.55,squint:.42,purse:.3,lean:.05,chin:.04,size:.5},
  secret:{brow:.4,wide:.4,smile:.25,lean:.11,tilt:.09,chin:.05,turn:.1,size:.45},
  weary:{lids:.55,sad:.38,inner:.35,chin:.12,lean:.03,shoulders:-.018,rise:-.01,size:.4},
  pain:{squint:.85,knit:.75,inner:.5,stretch:.55,sneer:.4,lean:.05,tilt:-.13,shoulders:.022,size:.5},
  hope:{brow:.55,inner:.35,wide:.35,smile:.38,cheek:.2,lean:.03,chin:-.07,tilt:.03,rise:.008,size:.9},
  dry:{asym:.45,lids:.34,press:.30,smile:.16,squint:.15,chin:-.02,tilt:.06,size:.45},
  yawn:{jaw:1,squint:.95,brow:.6,lids:.5,chin:-.2,lean:-.05,shoulders:.018,size:.3}
};
// The lines of the story, sentence by sentence.
const directed={
  'You kept it burning. I was afraid you would be careful with it.':['joy','mischief'],
  'I have been a bad art dealer, a bad teacher and a worse preacher. Paint is the only thing that never sent me away.':['mischief','tender'],
  'That the light is for everybody. Then I went down a coal mine, and saw who was paying for it.':['proud','pain'],
  'There is a boy at a window, west of the church. Look in on him for me. I can’t.':['tender','worry','regret'],
  'I had a friend to stay, once. I rented a yellow house for him, and bought twelve chairs.':['tender','joy'],
  'Nine weeks happened. Two painters, one stove, and too much weather indoors.':['weary','mischief'],
  'Go and see the house. Take the boy with you. He does whatever you do. That is what worries me.':['intent','tender','doubt','worry'],
  'Two chairs, and nobody in them. I painted his with a candle, so he would find his way.':['sad','tender'],
  'I shouted at him to stay. One shouldn’t shout that.':['pain','regret'],
  'I was a house with every lamp lit. People walk past that. They think it’s a party.':['sad','weary','mischief'],
  'It frightens me. A name is a heavy thing to hang on somebody so small.':['worry','sad'],
  'There was a Vincent before me. He never took a breath. A year later, to the very day, they had me.':['secret','sad','doubt'],
  'His stone stood outside my father’s church. I walked past my own name every Sunday.':['sad','doubt'],
  'Leave the boy out of it!':['annoyed'],
  'Not so loud. He might hear you.':['worry','secret'],
  'He is eight. Nothing has happened to him yet. So I keep him here, in the one night I can’t finish.':['tender','worry','regret'],
  'He wants a morning, and I haven’t got one. Go up the mountain. Follow the star without me.':['pain','weary','sad'],
  'Perhaps they are just as big as he sees them.':['awe'],
  'It is our brother’s. He never got to be anybody. I have tried to paint enough for two.':['tender','sad','regret'],
  'Yes. He did ask.':['weary','regret'],
  'That is the trouble. I do know.':['pain','sad'],
  'It will be hard. You’ll be lonely, and ill, and people will laugh. Some nights you won’t see a single star.':['pain','sad','sad'],
  'And you will see yellow as nobody has seen it. You’ll stand in a field of wheat and forget to be sad.':['awe','joy'],
  'And long after, strangers will stop in front of your sky and feel less alone. One of them is standing right there.':['awe','tender'],
  'I held it so that nothing would happen to you. And nothing did. No morning, either.':['tender','regret','sad'],
  'There. Now it is yours.':['tender','joy'],
  'Morning. There goes my whole sky. But look how blue the shadows are!':['surprise','laugh','joy'],
  'I made an elephant once, out of clay. Everybody clapped, so I smashed it.':['proud','annoyed'],
  'He did that too. He never told anybody. So how come I know?':['secret','secret','doubt'],
  'Our hands let go. Mine is cold now.':['surprise','sad'],
  'There’s a stone at home, by the church. It has my name on it. I’ve never dared to ask.':['secret','worry','worry'],
  'It’s so small. I thought it would be bigger.':['surprise','doubt'],
  'And us? Does it go well for us?':['worry','worry'],
  'Then I want to. All of it. But you have to let go of my hand.':['proud','joy','tender'],
  'V… I… N… It looks different when I write it myself.':['intent','intent','intent','joy'],
  'Quiet, a moment. Do you hear that scratching?':['secret','curious'],
  'A boy down there is drawing. Every time I move my hand, his pencil follows.':['tender','awe'],
  'Suppose somebody else held my brush for a while.':['mischief'],
  'Here. There’s a spark left in the lamp. See if you can keep it warm.':['tender','awe','tender'],
  'That little sun. I drew it on the wall under the stairs.':['surprise','joy'],
  'My mother put a chair in front of it. I used to crawl underneath to see the sunrise.':['regret','joy'],
  'I thought I was teaching him. I’ve been holding his hand too tightly.':['doubt','regret'],
  'He left the window open. I can hear him drawing.':['surprise','joy'],
  'Look at the two of us in the water. Which hand starts moving first?':['awe','curious'],
  'When I was his age I drew on the walls. Under the stairs, where nobody looked.':['mischief','sad'],
  'Can you see the village? From my other window, there’s only wheat.':['proud','sad'],
  'No, no. Just be careful. Honour drips.':['annoyed','worry','mischief'],
  'What you see. Then what it does to you.':['intent','tender'],
  'I have ruined better evenings than this one. Go on.':['laugh','joy'],
  'You found the edge. Most people stop at the gold.':['surprise','mischief'],
  'This was the yellow house. I painted the walls quiet. I needed them to be.':['tender','weary','regret'],
  'Look at the pillows. Two of them. I was always expecting a friend.':['tender','sad','sad'],
  'When you go back, tell the other one I am sleeping better.':['tender'],
  'Less than the silence did. Thank you for asking.':['pain','tender'],
  'Because the man in the mirror was the only one who sat still.':['mischief'],
  'This is resting. You should see me work.':['proud','laugh'],
  'I waited for his hand to move. It didn’t.':['intent','sad'],
  'I gave the sun a stem. It can grow outside my window now.':['proud','joy'],
  'I put the sun in the water. Now we have two mornings.':['proud','laugh'],
  'Can I keep the brush until tomorrow?':['worry'],
  'I kept the paper. Tomorrow I might draw a pear.':['secret','mischief'],
  'You got the knot out! I can move my fingers.':['surprise','joy'],
  'Will you paint the sky while I draw the morning? Leave me a little room.':['curious','mischief'],
  'His hand is still here. Look at the water.':['worry','awe'],
  'I’m trying to draw the morning. All I get is his night.':['intent','annoyed'],
  'My name is Vincent too. Watch his hand when I do this.':['proud','secret'],
  'See? Even when he shuts his eyes. Can you draw between the lights?':['surprise','awe','curious'],
  'You made a star. I tried to draw the sun.':['awe','sad'],
  'It’s his. But thank you. I’ll tell my hand.':['sad','tender','mischief'],
  'Like a door with nobody standing in it.':['sad'],
  'That’s what he always says!':['laugh'],
  'I can hear my bucket. I can’t see the rope. Could you light the lamp?':['worry','annoyed','curious'],
  'There’s your trouble. The rope has frayed right through.':['proud','annoyed'],
  'The mill twists new rope, but the sails are bare. The boatman has spare canvas.':['doubt','curious'],
  'And the wind? Try the church. The crows always know where it goes.':['curious','calm','secret'],
  'One jug for me. One for the almond tree.':['joy','tender'],
  'The path to the harbour ends at the stream. There used to be a bridge.':['worry','sad'],
  'Watch the birds over the wheat. That’s where the wind is.':['awe','proud'],
  'Take the canvas up to the mill. I’ll wait.':['calm','tender'],
  'Hold it there. See the moon in my jug? Take it to the almond tree.':['surprise','joy','tender'],
  'Bless you. I’ll keep hold of what I can feel.':['joy','tender'],
  'Long enough to learn the stones by name.':['weary'],
  'I have tried. The bucket won.':['weary','laugh'],
  'He has cold hands. Is that not wonderful?':['tender','joy'],
  'I’m waiting for someone. I don’t think he was ever drawn.':['tender','sad'],
  'Lonely? No. Each one says good evening, in its own way.':['surprise','proud','tender'],
  'Everybody says I’m drunk because the sky’s spinning.':['annoyed'],
  'Look up! It is spinning! I’m the only sober man in the village!':['surprise','joy','proud']
};
const nature={anselm:'tender',odile:'joy',baptiste:'annoyed',margot:'mischief',luc:'joy',colette:'proud',sylvain:'tender',matthieu:'awe',hortense:'annoyed',gaspard:'mischief',elise:'sad',corbin:'proud',fantine:'tender',theodule:'intent',vincent:'tender',boy:'curious',woman:'tender'};
const hints=[
  [/\b(ha|haha|tag|trousers|slowpoke|cheater|drunk|museum|turpentine|hic)\b/i,'laugh'],
  [/\b(careful|don’t say|they hear|missing|frayed|dark|afraid|lost)\b/i,'worry'],
  [/\b(secret|shh|don’t tell|doesn’t know|between us|they say|nobody looked)\b/i,'secret'],
  [/\b(nobody|alone|lonely|cold|silence|waiting|never came|very long evening|unfinished|forget)\b/i,'sad'],
  [/\b(thank|kind|love|loved|warm|home|child|dear|friend|remember|together|comfort|peace|bless|lovely)\b/i,'tender'],
  [/\b(never|nothing|always right|wrong|forgot|cheats|who smeared|sigh|no\b)/i,'annoyed'],
  [/\b(star|stars|sky|moon|eleven|heaven|light|venus|sun|spinning|swirl|swirls)\b/i,'awe'],
  [/\b(perhaps|maybe|suppose|hm|well|question|dare not)\b/i,'doubt'],
  [/\b(right|counted|calculations|duty|halt|reported|finished|best|faster)\b/i,'proud']
];
export function moodOf(sentence,id){
  if(/\?\s*$/.test(sentence))return /\bwho|what|why|how|when|where|do you|can you|is it\b/i.test(sentence)?'curious':'doubt';
  for(const [rule,mood] of hints)if(rule.test(sentence))return mood;
  if(/!\s*$/.test(sentence))return 'joy';
  return nature[id]||'calm';
}
// Words that want a hand. The first that fits a word wins.
const words=[
  [/^(listen|hear|heard|scratching)$/,'listen'],[/^(quiet|hush|halt|wait|careful|moment|stand|still|stop)$/,'wait'],
  [/^(sky|stars?|moon|sun|heaven|up|sunrise|venus|clouds?|birds|crows?|above)$/,'sky'],
  [/^(see|look|watch|eyes?|looking)$/,'eyes'],
  [/^(down|under|underneath|beneath|ground|below|stones|water|feet|boots)$/,'down'],
  [/^(village|mill|church|harbour|window|road|west|hills?|street|wheat|there|outside|houses|path|stream|quay|bridge)$/,'far'],
  [/^(paint|painted|paints|brush|drew|draw|drawing|drawn|colou?rs?|canvas|stroke|yellow)$/,'paint'],
  [/^(hands?|fingers?|thumb)$/,'hand'],[/^(little|small|tiny|thin|pear|spark|stitch|line)$/,'small'],
  [/^(big|bigger|huge|long|longer|everything|everywhere|everybody|whole|all|cartwheel|wide)$/,'big'],
  [/^(one|two|three|eleven|twelve|forty|fifty-one|ten|count|counted|both)$/,'count'],
  [/^(lamp|lamps|light|flame|warm|keep|hold|jug)$/,'light'],[/^(take|here|give|gave|eat|bread|leave)$/,'give'],
  [/^(you|your|you’re|yours|you’ve)$/,'you'],[/^(i|my|me|mine|i’m|i’ve|i’ll|myself)$/,'self'],
  [/^(perhaps|maybe|who|why|how|suppose|nobody|well)$/,'shrug'],[/^(no|not|never|nothing|don’t|didn’t|can’t|isn’t|won’t)$/,'no']
];
// Another place can say how its own lines are meant, and which sound comes when.
export const direct=map=>Object.assign(directed,map);let ear=null;export const hearing=f=>{ear=f};
// Shapes of the mouth, one for each family of sounds.
const shapes={_:{jaw:.02},p:{press:.95,chinUp:.18},f:{press:.30,upper:.40,chinUp:.35,jaw:.05},t:{jaw:.17,part:.6,lower:.30},d:{jaw:.13,stretch:.24,lower:.36,part:.4},c:{funnel:.85,purse:.25,jaw:.14},r:{funnel:.42,purse:.34,jaw:.17},k:{jaw:.26,part:.4},w:{purse:.92,funnel:.25,jaw:.13},o:{purse:.48,funnel:.42,jaw:.50},a:{jaw:.88,lower:.38,part:.2},e:{jaw:.50,stretch:.42,lower:.46,upper:.16},i:{jaw:.22,stretch:.66,lower:.36,upper:.16}};
const firm={p:5,f:3,w:1.7,c:1.7,o:1.2,a:1.1,_:.8},spoken=['jaw','press','purse','stretch','funnel','upper','lower','chinUp','part'],now_={};
// Sounds lean on their neighbours: the lips are round before the o is heard.
function mouthAt(l,t){
  for(const k of spoken)now_[k]=0;let sum=0;
  for(const [c,a,b] of l){const d=max(0,a-t,t-b);if(d>.16){if(a>t)break;continue}const w=(firm[c]||1)*exp(-d/.030),s=shapes[c];sum+=w;for(const k in s)now_[k]+=w*s[k]}
  if(sum)for(const k of spoken)now_[k]/=sum;return now_;
}
const scores=new Map();
export function score(text,seconds=0,id=''){
  const key=id+'|'+text+'|'+seconds.toFixed(1);let s=scores.get(key);if(s)return s;
  // Time runs with the letters, and rests at the stops.
  const cost=c=>/[.!?…]/.test(c)?7:/[,;:—]/.test(c)?3.5:1,total=[...text].reduce((a,c)=>a+cost(c),0)-6||1,length=seconds||max(1.2,total*.062);
  const at=new Float64Array(text.length+1);for(let i=0,w=0;i<text.length;i++){at[i]=min(length,w/total*length);w+=cost(text[i])}at[text.length]=length;
  const sentences=[];for(const m of text.matchAll(/[^.!?…]+[.!?…]*\s*/g))sentences.push({t:at[m.index],text:m[0].trim()});
  const plan=directed[text];sentences.forEach((q,i)=>q.mood=plan?plan[min(i,plan.length-1)]:moodOf(q.text,id));
  const beats=[],head=[];let last=-9,used='';
  for(const m of text.matchAll(/[A-Za-z’\-]+/g)){
    const w=m[0].toLowerCase(),t=at[m.index],hit=words.find(([r])=>r.test(w));if(!hit)continue;const kind=hit[1];
    if(kind==='no'){if(!head.length||t-head[head.length-1].t>.7)head.push({t,kind:'no'});if(t-last>1.6){beats.push({t,kind:'no'});last=t;used='no'}continue}
    // Small words only move the hand when nothing better is on its way.
    const weak=['self','you','shrug','count','eyes'].includes(kind),next=[...text.slice(m.index+m[0].length,m.index+34).matchAll(/[A-Za-z’\-]+/g)].some(q=>words.some(([r,k])=>!['self','you','no','shrug','count','eyes'].includes(k)&&r.test(q[0].toLowerCase())));
    if(kind===used||t-last<(weak?1.25:.85)||weak&&next&&(t>.5||kind==='eyes'))continue;
    beats.push({t:max(0,t-.16),kind});last=t;used=kind;
  }
  sentences.forEach((q,i)=>{const end=i+1<sentences.length?sentences[i+1].t:length;head.push({t:max(q.t,end-.62),kind:/\?/.test(q.text)?'ask':/!/.test(q.text)?'yes!':'yes'})});
  head.sort((a,b)=>a.t-b.t);
  const mouth=[];for(const m of text.matchAll(/([mbp])?[^aeiouy.,!?\s]*([aeiouy]+)/gi))mouth.push({t:at[m.index],shut:!!m[1]||/[mbp]$/i.test(m[0].slice(0,-m[2].length)),vowel:/[ou]/i.test(m[2][0])?'o':/[eiy]/i.test(m[2][0])?'e':'a'});
  s={text,length,sentences,beats,head,mouth,lips:mouthing(text,at),heard:ear?.(id,text)||null};
  // Where it is known, a sentence begins when it is heard to begin.
  if(s.heard&&sentences.length>1){const rests=s.heard.filter(q=>q[0]==='_'&&q[2]-q[1]>.10&&q[1]>.2);for(const q of sentences.slice(1)){let best=null;for(const r of rests)if(abs(r[2]-q.t)<.75&&(!best||abs(r[2]-q.t)<abs(best[2]-q.t)))best=r;if(best){const old=q.t;q.t=best[2];for(const h of head)if(abs(h.t-(old-.62))<.02)h.t=max(0,best[1]-.5)}}}
  scores.set(key,s);if(scores.size>400)scores.delete(scores.keys().next().value);return s;
}
// Colour rises slowly and is slow to leave.
const blush={joy:.5,laugh:.95,tender:.5,proud:.4,mischief:.45,annoyed:.8,pain:.45,secret:.3,surprise:.3},tears={sad:.9,regret:.7,pain:.45},flares={annoyed:.9,pain:.7,surprise:.6,laugh:.5,intent:.2,yawn:.6};
const speeds={brow:15,inner:9,knit:12,wide:17,squint:10,lids:7,smile:9,sad:7,purse:17,stretch:17,press:14,sneer:12,cheek:9,asym:10,jaw:24,tuck:26,tongue:24,flush:1.6,well:1.1,flare:9};
const body=['lean','chin','tilt','turn','shoulders','rise','size'];
const lipped=new Set(['jaw','press','purse','stretch','flare']);
export function makeSoul(id,seed=1){
  const face=Object.fromEntries([...muscles,...finer].map(k=>[k,0])),frame=Object.fromEntries(body.map(k=>[k,0]));frame.size=.7;
  let blinkAt=1+2*hash(seed),blinks=0,mood='calm',since=0,twitch=0,twitchAt=2,side=1,shake=0,previous=null,age0=0,gesture=null,nod=0;
  let parted=0,nodTo=0,shakeTo=0,nodV=0,shakeV=0;const out={face,frame,gazeX:0,gazeY:0,voiced:false,blink:0,nod:0,shake:0,laugh:0,gesture:null,mood};
  function blinker(t){
    const u=t-blinkAt;if(u<0)return 0;if(u<.07)return smooth(u/.07);if(u<.11)return 1;if(u<.3)return 1-smooth((u-.11)/.19);
    blinks++;blinkAt=t+(hash(blinks+seed)>.83?.1:1.5+4*hash(blinks*1.7+seed));return 0;
  }
  // {score, age} while speaking; {tone, heard} while somebody answers them;
  // a mood of the work at hand otherwise.
  out.wink=t=>{if(blinkAt-t>.12)blinkAt=t};
  out.tick=(t,dt,{speech,age=0,level,listening=0,tone,heard=9,doing='calm',strength=1,reduced=false,told=null,toldAge=0})=>{
    let want=doing,amount=strength,vowel=null,shape=null,glanceX=0,glanceY=0;out.voiced=!!speech;gesture=null;nodTo=shakeTo=0;
    if(speech){
      if(previous!==speech||age<age0){previous=speech;blinkAt=min(blinkAt,t+.05)}age0=age;
      let i=0;while(i+1<speech.sentences.length&&age>speech.sentences[i+1].t-.12)i++;
      const q=speech.sentences[i];want=q.mood;amount=age<speech.length+.9?1:mix(1,.45,smooth((age-speech.length-.9)/2));
      if(i&&abs(age-q.t)<.05&&blinkAt-t>.3)blinkAt=t;
      for(const b of speech.beats)if(age>=b.t)gesture={kind:b.kind,u:age-b.t,next:9};
      if(gesture){const n=speech.beats.find(b=>b.t>age);gesture.next=n?n.t-age:speech.length+.35-age;gesture.k=smooth(gesture.u/.34)*smooth((gesture.next+.25)/.5)*(1-.85*smooth((gesture.u-1.05)/.55))}
      for(const h of speech.head){const u=age-h.t;if(u<0||u>1.1)continue;const e=smooth(u/.12)*exp(-u*2.6);
        if(h.kind==='no')shakeTo+=sin(u*13)*e*.27;else if(h.kind==='ask')nodTo-=.13*e;else nodTo+=sin(min(PI,u*8))*e*(h.kind==='yes!'?.24:.16)}
      const m=speech.mouth.findLast?speech.mouth.findLast(m=>m.t<=age+.03):[...speech.mouth].reverse().find(m=>m.t<=age+.03);if(m&&age<speech.length+.1){vowel=m.vowel}
      if(age<speech.length+.12)shape=lips(speech.lips,age+.045);
      // People look away to find the next sentence, and come back with it.
      {const u=age-q.t,k=smooth((u+.1)/.16)*(1-smooth((u-.55-.35*hash(i+seed))/.25)),w=wanders[q.mood]||[hash(i*3.1+seed)>.5?.5:-.5,.3];glanceX=w[0]*k*(hash(i+seed*2)>.5?1:-1);glanceY=w[1]*(k*.8+.2)}
    }else if(listening>.02){
      // Being spoken to: attention first, then what one makes of it.
      const early={warm:'curious',curious:'curious',bold:'surprise'}[tone]||'curious',late={warm:'tender',curious:'intent',bold:'mischief'}[tone]||'calm';
      want=heard<.8?early:late;amount=.85*listening;
      // What is being said to them shows, sentence by sentence, a little late.
      if(told){let i=0;while(i+1<told.sentences.length&&toldAge>told.sentences[i+1].t+.25)i++;const q=told.sentences[i],end=i+1<told.sentences.length?told.sentences[i+1].t:told.length;
        if(toldAge>q.t+.45)want=answers[q.mood]||late;const u=toldAge-end+.12;if(u>0&&u<1)nodTo+=.12*sin(min(PI,u*6.5))*exp(-u*1.6);
        // A breath through parted lips: now it is their turn.
        parted=smooth((toldAge-told.length+.45)/.3)}nodTo+=.07*max(0,sin(t*3.1+seed))**3*smooth(sin(t*.7+seed)*3-.6);
    }
    if(!(listening>.02))parted=0;if(want!==mood){mood=want;since=t}out.mood=mood;out.gesture=gesture;
    const M=moods[mood]||moods.calm,k=r=>reduced?1:1-exp(-dt*r);
    // A face is never quite at rest, and never quite the same on both sides.
    if(t>twitchAt){twitchAt=t+1.2+3.4*hash(blinks+twitchAt);twitch=hash(twitchAt*3)-.5;side=hash(twitchAt)>.3?side:-side}
    const swell=1+.14*sin((t-since)*2.1)*exp(-(t-since)*.5)+.35*exp(-(t-since)*3)*(1-exp(-(t-since)*14)),lift=level??0;
    const heardLips=speech?.heard&&age<speech.length+.25&&age>-.2?mouthAt(speech.heard,age+.045):null;
    for(const m of muscles){if(heardLips&&lipped.has(m))continue;let v=(M[m]||0)*amount*swell;
      if(m==='brow')v+=.22*lift+.10*drift(t*.43,seed+2);if(m==='asym')v+=.22*twitch;if(m==='knit')v+=.08*max(0,drift(t*.31,seed+3));if(m==='smile')v+=.06*drift(t*.23,seed+4);if(m==='lids')v+=.05*(1+drift(t*.2,seed+5));
      if(m==='flush')v=(blush[mood]||0)*amount;if(m==='well')v=(tears[mood]||0)*amount;if(m==='flare')v=(flares[mood]||0)*amount+.35*max(0,sin(t*1.9+seed))*(speech?0:.5);
      if(m==='jaw'){v*=M.shake?.6+.4*abs(sin(t*9.5)):speech?.25:1;v=shape?max(v*(1-shape[3])*(1-shape[4]),shape[0]*sat(lift*2.6)*(.50+.80*lift)):speech?v:max(v,lift*.8);v=max(v,.10*parted)}
      if(shape&&lift>.03){const on=sat(lift*3.2);if(m==='tuck')v=shape[4]*on;if(m==='tongue')v=shape[5];if(m==='purse')v=max(v*.4,shape[1]*.9*on);if(m==='stretch')v=max(v*.6,shape[2]*.62*on);if(m==='press')v=max(v*(1-on),shape[3]*.62*on);if(m==='smile')v*=1-.35*shape[1]*on;if(m==='squint'||m==='cheek')v*=1-.15*on}
      face[m]+=(v-face[m])*k(speeds[m])}
    // What was heard in the recording decides what the mouth does. The mood
    // shines through it: one can hear a smile because the lips are wider.
    for(const m of finer){const v=heardLips?heardLips[m]||0:m==='chinUp'?.42*(M.sad||0)*amount+.30*(M.press||0)*amount:m==='upper'?.25*(M.sneer||0)*amount:0;face[m]+=(v-face[m])*k(heardLips?36:7)}
    if(heardLips){const loud=.62+.62*sat(lift*1.5),q=k(36),glad=face.smile;for(const [m,v] of [['jaw',heardLips.jaw*loud+(M.shake?.12:0)],['press',heardLips.press],['purse',heardLips.purse*(1-.35*glad)],['stretch',max(heardLips.stretch*(1-.3*glad),0)]])face[m]+=(v-face[m])*q;face.flare+=(max(heardLips.flare||0,.5*face.sneer)-face.flare)*q;
      // Whoever speaks needs the lips for the words: the mood keeps to the rest of the face.
      face.sad+=((M.sad||0)*amount*.45-face.sad)*k(9);face.sneer+=((M.sneer||0)*amount*.40-face.sneer)*k(9)}
    // A head has weight: it neither starts nor stops at once.
    if(reduced||!dt)out.nod=out.shake=nodV=shakeV=0;else{const n=max(1,Math.ceil(dt*120)),e=dt/n;for(let i=0;i<n;i++){nodV+=e*(676*(nodTo-out.nod)-44*nodV);out.nod+=e*nodV;shakeV+=e*(784*(shakeTo-out.shake)-46*shakeV);out.shake+=e*shakeV}}
    out.side=side;const w=speech?null:wanders[mood];if(w&&!speech&&listening<.1){glanceX=.4*w[0];glanceY=.5*w[1]}out.gazeX+=(glanceX-out.gazeX)*k(16);out.gazeY+=(glanceY-out.gazeY)*k(14);
    for(const b of body){const v=(M[b]??(b==='size'?.8:0))*(b==='size'?1:amount);frame[b]+=(v-frame[b])*k(b==='size'?5:4.6)}
    shake+=((M.shake?amount:0)-shake)*k(5);out.laugh=shake*sin(t*19);
    out.blink=reduced?0:max(blinker(t),0);
    return out;
  };
  return out;
}
