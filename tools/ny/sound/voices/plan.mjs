// Acting notes for every line, and which lines are recorded together.
import {spoken} from '/home/claude/artspel/src/ny/script.js';import fs from 'fs';
const all=spoken(),by={};for(const [w,t] of all)(by[w]??=[]).push(t);
const D='[Dutch accent] ',tone={
 piet:['gently warning','friendly, precise','quietly pleased','amused','thoughtful','determined','confiding','calm','firm, dry humour','focused, softly','brisk','delighted','curious, softly','content','amused','quietly amazed','practical, friendly','astonished','dry','laughing softly, delighted','moved','amazed','practical','serious, dignified','inviting','searching, quiet','quietly resolved','warm','tender','sure','softly','urgent','moved, softly','whispering, excited','firm','quietly happy','warm, dry humour','politely displeased','remembering, enthusiastic','mildly outraged','dignified','dry','musing','warm','musing, softly','surprised, warm','wistful','gentle','counting, playful','playful','amused, stern','pleased'],
 ada:['warm, teasing','chuckling, warm','playful'],june:['easygoing, friendly','shrugging','playful','impressed','amused','surprised, warm','smiling','thoughtful, warm','casual','approving','playful','encouraging'],
 ellis:['warm, slow, amused','moved, quiet','smiling'],ruth:['tired, wry','relieved, soft','wry','shouting, counting down, slowly','shouting, joyful'],
 gus:['worried, gruff','tender, relieved','proud, gruff','shouting, joyful'],dot:['brassy, cheerful, fast','triumphant','kind, brisk','shouting, counting down, slowly','shouting, joyful'],
 sal:['grumbling, Brooklyn accent','thrilled','impatient','cheerful','shouting, counting down, slowly','shouting, joyful'],harriet:['wry, thoughtful','quietly struck','shouting, joyful'],
 clarence:['gentle, amused','remembering, delighted','kindly','shouting, counting down, slowly','shouting, joyful'],loretta:['playful, warm','softly satisfied','humming','amused','shouting, counting down, slowly','shouting, joyful'],
 abe:['dismayed','relieved, quiet','brisk','shouting, counting down, slowly','shouting, joyful'],eddie:['nervous, young','overjoyed','shouting, counting down, slowly','shouting, joyful'],
 willem:['homesick, quiet','moved','hopeful','surprised, happy'],tomasz:['warm, humble','grateful, proud','helpful'],ferrante:['bossy, warm','satisfied','impatient','shouting, joyful']};
const accent={piet:'[Dutch accent]',willem:'[Dutch accent]',tomasz:'[Polish accent]',ferrante:'[Italian accent]'};
const out={};
for(const w in by){
  if(tone[w].length!==by[w].length)console.log('!!',w,tone[w].length,by[w].length);
  // Not more than about seven hundred characters in one breath.
  const parts=[[]];let n=0;by[w].forEach((t,i)=>{const s=`${accent[w]||''}[${tone[w][i]}] ${t}`;if(n+s.length>(w==="piet"?930:900)&&parts.at(-1).length){parts.push([]);n=0}parts.at(-1).push([i,s]);n+=s.length});
  parts.forEach((p,k)=>out[w+(k||'')]={who:w,lines:p.map(q=>q[0]),text:p.map(q=>q[1]).join('\n\n[long pause]\n\n')});
}
fs.writeFileSync('/tmp/claude-0/s/734925845647/scratchpad/nyv/prompts.json',JSON.stringify(out,null,1));fs.writeFileSync('/tmp/claude-0/s/734925845647/scratchpad/nyv/lines.json',JSON.stringify(by));
for(const k in out)console.log('=====',k,out[k].lines.length,out[k].text.length);
