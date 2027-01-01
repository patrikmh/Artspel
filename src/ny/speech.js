import {takes} from './voicebank.js';
import {lips} from './lips.js';
import {direct,hearing} from '../acting.js';
import {story,quests,asides,calls,tales,shouts} from './script.js';
// How everybody in New York means what they say, sentence by sentence, and
// what their mouths do meanwhile: that was read out of the recordings.
const letters='0123456789abcdefghijklmnopqrstuvwxyz',book=new Map();
function read(who,text){
  const key=who+'|'+text;if(book.has(key))return book.get(key);
  let own=takes[who]?who:Object.keys(takes).find(k=>text in takes[k]),i=own?Object.keys(takes[own]).indexOf(text):-1;
  if(i<0&&own){own=Object.keys(takes).find(k=>text in takes[k]);i=own?Object.keys(takes[own]).indexOf(text):-1}
  const s=i<0?'':lips[own]?.[i]||'',out=[];let t=0;for(let k=0;k+1<s.length;k+=2){const d=letters.indexOf(s[k+1])*.02,last=out[out.length-1];if(last&&last[0]===s[k]&&(s[k]==='_'||letters.indexOf(s[k-1])===35))last[2]+=d;else out.push([s[k],t,t+d]);t+=d}
  book.set(key,out.length>1?out:null);return book.get(key);
}
hearing(read);
const m={};const act=(text,...moods)=>{m[text]=moods};
const q=quests;
// Mondrian: a dry man, exact, and happier tonight than he lets on.
const M=story;
act('Careful, please. The paint is dry. The tape is not finished.','worry','calm','dry');
act('Piet Mondrian. That is my picture on the cart. It was ready last week. Then I heard a better rhythm.','proud','calm','weary','mischief');
act('It is a square that has begun to dance.','tender');
act('No, no. The streets are a map of it. They only haven’t noticed.','annoyed','dry','mischief');
act('There will be a victory in the name. First there has to be one.','hope','intent');
act('In three hours it is 1944, and I want to walk in with a finished picture. There is still too much of the old in the new.','hope','doubt');
act('The answer is under the pavement. Do you hear? Take the tape. We go down.','secret','curious','intent','hope');
act('Under the red canopy. Down the stairs.','intent','calm');
act('No melody, please. A melody is a curve.','annoyed','dry');
act(M.tape1,'intent','curious');act(M.tape2,'intent','proud');act(M.tape3,'joy','doubt','secret');act(M.tape4,'secret','mischief');act(M.tape5,'awe','tender','dry');
act('So did I. I only didn’t know that it was yellow.','tender','awe');
act(M.yellow,'surprise','awe');act(M.way1,'intent','secret','curious');
act('Nineteen hundred and ninety-four?','surprise');act('Fifty years. And nobody has tidied up.','awe','dry');
act('You break the melody in pieces, and then you throw away the pieces. Wonderful.','awe','joy');
act('Handed down. So it was carried on.','tender','awe');act(M.red,'surprise','joy');act(M.way2,'intent','calm','curious','hope');
act('I dance very seriously. People laugh. I don’t mind.','proud','weary','dry');act('Only straight lines. And corners. Shall we?','intent','mischief','joy');
act('You come from further on. You look at me the way one looks at a label on a wall. What does it say?','doubt','tender','curious');
act('Nineteen forty-four. Then there is no time to be slow.','sad','dry');act('Good. A finished thing hangs on a wall. An unfinished one goes on.','joy','dry','hope');
act('That is kind. Then we finish it as if nothing depended on it. It is the only way.','tender','intent','tender');
act('One strip is left, and I know where it goes. Where the roads meet.','hope','awe');act(M.blue,'awe','tender');act(M.way3,'hope','intent','worry');
act('Look. They have all come.','surprise','tender');act('Take the other end. Don’t press before I say so.','intent','mischief');act(M.now,'joy');
act('There is no old in it any more. Not one bit.','awe','joy');act('Happy New Year. Go home, before somebody frames us.','joy','mischief');
act(asides.road,'dry','tender');act(asides.back,'surprise','mischief');act(asides.trees,'annoyed','dry');act(asides.enormous,'awe','tender','joy','laugh');act(asides.fourth,'doubt','annoyed');act(asides.cafe,'proud','mischief');act(asides.tower,'curious','dry');act(asides.puddle,'awe','intent');act(asides.help,'tender','dry','tender');act(asides.night,'calm','awe','intent');
act('Amersfoort. I was born there, beside the school.','surprise','tender');act('He rings a little out of tune. It is the only thing I miss.','mischief','sad');act('Write to her. Write as if it arrives.','tender','hope');
act('Straight on.','intent');act('And corner!','joy');act('No, no. That was nearly a curve.','annoyed','mischief');act('Good. Now you are a grid.','joy','dry');
// The musicians.
act('You heard the man. Lay me a line, and I’ll play it.','mischief','proud');act('Honey, that’s eight to the bar. We had it all along.','joy','tender');act('Go on, mister. Give me something to walk on.','mischief','joy');
act('Door’s open. It’s ninety-four, it’s New Year’s Eve, and we’re short a piano. You with the band?','calm','weary','curious');act('Last time I looked.','dry');act('I play two bars, you play two bars. Nobody gets hurt.','intent','mischief');
act('Where’d you learn that?','curious');act('Then somebody left it lying there.','mischief');act('Ada? My teacher’s teacher learned from Ada.','surprise','awe');act('That’s all it ever was.','tender');act('That left hand? It’s older than all of us. People just keep handing it down.','proud','tender','awe');
act('Your two.','intent');act('Mm-hm. Say it again, lower.','joy','intent');act('Steal that. I did.','mischief','laugh');act('Last one. Make it simple.','intent','tender');act('That’s Minton. He’s been lost since the war, and he likes it.','tender','mischief');
act('Evening, gentlemen. It’s 1981, in case he’s asking. He looks like a man who’s asking.','joy','mischief','dry');act('I don’t know who you are, sir. But you’ve been in my left hand since I was nine years old.','doubt','tender');act('Twelve bars, gentlemen. Then home.','proud','weary');
// The twelve.
act(q.ruth.ask,'weary','curious','dry');act(q.ruth.done,'awe','tender');act(q.ruth.wait,'weary','dry');
act(q.gus.ask,'worry','worry','sad','mischief');act(q.gus.done,'joy','proud','tender');act(q.gus.wait,'proud','proud','mischief');
act(q.dot.ask,'proud','annoyed','intent','mischief');act(q.dot.done,'surprise','joy','proud');act(q.dot.wait,'mischief','calm');
act(q.sal.ask,'annoyed','weary','hope','weary');act(q.sal.done,'surprise','joy','tender');act(q.sal.wait,'intent','annoyed');act(q.sal.ride,'curious','joy','doubt');
act(q.harriet.ask,'worry','curious');act(q.harriet.done,'awe','tender');
act(q.clarence.ask,'proud','sad','hope');act(q.clarence.done,'awe','proud','joy');act(q.clarence.wait,'tender','awe');
act(q.loretta.ask,'worry','secret','hope');act(q.loretta.done,'surprise','sad','proud');act(q.loretta.needle,'curious','surprise','mischief');act(q.loretta.wait,'intent','tender');act(q.loretta.hum,'tender');
act(q.abe.ask,'annoyed','worry','annoyed');act(q.abe.done,'joy','secret','awe','worry');act(q.abe.wait,'intent','dry');
act(q.eddie.ask,'worry','doubt');act(q.eddie.done,'awe','joy','laugh');
act(q.willem.ask,'sad','worry','sad','annoyed');act(q.willem.wait,'sad');act('You’ve heard the Long John? The tower?','surprise','hope');act(q.willem.done,'tender','awe');
act(q.tomasz.ask,'proud','joy','tender','worry','hope');act(q.tomasz.done,'joy','tender','proud');act(q.tomasz.wait,'curious','awe');
act(q.ferrante.ask,'proud','intent','worry','annoyed');act(q.ferrante.done,'curious','joy','tender');act(q.ferrante.wait,'annoyed','dry');
act('Five! Four! Three! Two! One!','joy','joy','joy','joy','laugh');act('Happy New Year!','laugh');
// Between the cellars, and after eleven.
act(story.card()[0][1],'intent','proud','mischief');act(story.avenue,'joy','dry');act(story.tree()[0][1],'annoyed','secret');act(story.tree()[1][1],'tender','tender','weary','awe','sad');act(story.sea()[0][1],'dry','awe','tender','intent','sad');
act(story.lost,'surprise','sad','weary','dry');act(story.bench()[0][1],'weary','weary','pain','intent','sad');act('Unfinished is not the same as left behind.','tender');act('Only. Yes. That is what they say about a left hand.','dry','dry','tender');act('You cannot outrun the wind. But it goes straight. Remember that.','tender','secret','hope');
act('A tree. Naturally.','surprise','dry');act('Good evening. It has been thirty years.','tender','sad');act(story.found()[2][1],'awe','awe','tender');act(story.let()[0][1],'doubt','regret','tender','hope','intent');
act(asides.stuck,'surprise','annoyed','dry');act(asides.machine,'joy','proud');act(asides.again,'annoyed','dry');act(asides.snow,'surprise','joy','tender');act(asides.lessons,'proud','mischief');act(asides.three,'dry');act(asides.fear,'calm','dry','secret');act('She leaves more white than I dare. May I borrow it until tomorrow?','awe','tender');
{const t=tales,l=(k,i)=>t[k].steps[i].say[0];
act(l('dance',0),'surprise','awe','regret');act(l('dance',1),'surprise','laugh','intent','tender');act(l('dance',2),'surprise','worry','mischief');act(l('dance',3),'tender','joy','tender');
act(l('letter',0),'worry','sad','sad');act(l('letter',1),'tender','intent');act(l('letter',3),'surprise','awe');act(l('ship',0),'worry','doubt','worry','curious');act(l('ship',1),'surprise','proud','proud','tender');act(l('ship',2),'awe','hope','joy');
act(l('awake',0),'weary','tender','tender');act(l('awake',1),'doubt','tender','mischief');act(l('awake',3),'awe','awe');act(l('cat',0),'annoyed','annoyed','sad');act(l('cat',2),'surprise','dry','joy','tender');
act(l('list',0),'worry','worry','intent','regret');act(l('list',1),'surprise','awe','tender','sad');act(l('list',2),'sad','dry','tender','mischief');act(l('scraps',0),'proud','doubt','proud','joy');act(l('scraps',2),'surprise','joy','laugh')}
for(const t of Object.values(shouts))act(t,'surprise','joy');
direct(m);void calls;
