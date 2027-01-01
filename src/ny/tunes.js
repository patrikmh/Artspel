import {blues,leftHand,walk,ride,shuffle} from './band.js';
// Four pieces of music that are not finished until somebody plays them.
// Pure rules: they are told which eighth note it is and answer with notes.
const {floor,min,max,abs,random}=Math,pick=l=>l[floor(random()*l.length)];
export const ROWS=7,COLS=16;
// From the bottom of the picture to the top.
export const rowNote=[0,4,7,9,10,12,16];
const seen=(q,event)=>{q.events.push(event);if(q.events.length>80)q.events.shift()};
// ——— 1943. Lines of tape across the picture ———
// A line lying down is something the left hand repeats. A line standing up is
// a place where the whole band leans in. Where they cross there is a note.
export function tapeTune(state){
  const q={events:[],state,bar:0};
  q.play=(n,when,beat,b)=>{
    const bar=floor(n/8),e=n%16,root=36+blues[bar%12],next=36+blues[(bar+1)%12],{h,v,hue}=state,many=h.length,hit=v.includes(e);q.bar=bar;
    if(many){const kind=many>3?2:many>1?1:0;b.upright(leftHand(kind,n,root),when,{vel:.58+.10*(n%2===0),dur:beat*.42,pan:-.28})}
    if(n%2===0)b.bass(walk(root,next,floor(n/2)%4),when,{vel:many||v.length?.72:.55,dur:beat*.85});
    if(v.length)shuffle(b,n,when,beat,{vel:.42+.03*min(5,v.length)});else ride(b,n,when,beat,{vel:.36});
    if(hit){
      const strong=many>2?.8:.66;b.drum(e%4===0?'kick':'soft',when,strong);if(v.length>2&&e===v[v.length-1])b.drum('crash',when,.35);if(!many)b.drum('cross',when,.7);
      for(const r of h){const c=hue[r+','+e]||'red';if(c==='white')continue;const m=root+24+rowNote[r],long=v.includes((e+1)%16)?.42:.8;
        if(c==='blue')b.upright(m-12,when,{vel:.55,dur:beat*long*1.4,pan:.05});else{if(rowNote[r]===4)b.upright(m-1,when-.045,{vel:.45,dur:.06,pan:.08});b.upright(m,when,{vel:.80,dur:beat*long,pan:.08})}
        seen(q,{at:when,r,c:e,hue:c})}
    }
    seen(q,{at:when,step:e});
  };return q;
}
// ——— 1994. Two bars for her, two bars for you ———
export const padNote=[0,3,5,6,7,10];
// [eighth, length, steps above the root], two bars at a time. All our own.
export const licks=[
  [[0,1,7],[1,1,9],[2,1,10],[3,1,12],[4,2,15],[6,1,12],[7,1,10],[8,3,7],[12,1,3],[13,3,0]],
  [[1,1,0],[2,1,3],[3,1,4],[4,1,7],[5,1,9],[6,2,7],[9,1,10],[10,1,9],[11,1,7],[12,1,4],[13,3,0]],
  [[0,3,12],[3,1,10],[4,1,12],[5,2,7],[8,1,6],[9,1,5],[10,1,3],[11,2,0],[14,1,-2],[15,1,0]],
  [[2,1,10],[3,1,10],[4,2,12],[7,1,7],[8,1,10],[9,2,5],[11,1,3],[12,3,4]],
  [[0,1,0],[1,1,4],[2,1,7],[3,1,10],[4,1,14],[5,1,12],[6,1,10],[7,1,7],[8,2,9],[11,1,6],[12,1,5],[13,1,3],[14,2,0]],
  [[1,2,15],[3,1,12],[5,2,15],[7,1,12],[8,1,10],[9,1,7],[10,1,6],[11,1,5],[12,1,3],[13,3,0]]
];
// She heard you: the same rhythm, upside down, and home again.
export function answer(notes){
  if(!notes.length)return pick(licks);const flip=notes.map((n,i)=>({...n,k:i===notes.length-1?0:12-n.k+(n.k>6?0:3)}));return flip.map(n=>[n.e,max(1,n.l||1),n.k===12?12:n.k]);
}
export function tradeTune(state){
  // state: {round, yours:[[{e,l,k}]], who}
  const q={events:[],state,phase:'count',line:[],total:6};
  q.root=n=>41+blues[floor(n/8)%12];
  q.play=(n,when,beat,b)=>{
    const m=n-8,bar=floor(max(0,m)/8),e=((m%16)+16)%16;
    if(m<0){if(n%2===0)b.drum('cross',when,.8);seen(q,{at:when,count:floor(n/2)+1});return}
    const root=41+blues[bar%12],next=41+blues[(bar+1)%12],turn=floor(m/16);
    if(e===0){const was=q.phase;q.phase=turn>=q.total*3?'end':['call','you','answer'][turn%3];q.round=floor(turn/3);
      if(was==='you'&&state.yours[q.round-(turn%3===0?1:0)]===undefined&&turn%3!==1)state.yours[q.round]=state.yours[q.round]||[];
      q.line=q.phase==='call'?licks[(q.round*2+(state.seed||0))%licks.length]:q.phase==='answer'?answer(state.yours[q.round]||[]):[];seen(q,{at:when,phase:q.phase,round:q.round})}
    if(q.phase==='end'){if(e===0){b.tenor(root+24,when,{vel:.8,dur:beat*3});b.tenor(root+31,when+.02,{vel:.5,dur:beat*3});b.bass(root,when,{vel:.9,dur:beat*3});b.drum('crash',when,.8);b.drum('kick',when,.9);b.upright(root+24,when,{vel:.8,dur:beat*3});b.upright(root+28,when,{vel:.7,dur:beat*3});b.upright(root+34,when,{vel:.7,dur:beat*3})}if(e===2)q.done=true;return}
    if(n%2===0)b.bass(walk(root,next,floor(m/2)%4),when,{vel:.74,dur:beat*.86});
    ride(b,n,when,beat,{vel:q.phase==='you'?.42:.52});if(q.phase!=='you'&&random()<.10)b.drum('soft',when,.35);if(e===15)b.drum(pick(['snare','high','low']),when,.6);if(e===14&&q.phase==='call')b.drum('high',when,.5);
    // The piano leaves room.
    if(q.phase!=='you'&&(e===3||e===10)&&random()<.75)for(const k of [4,10,14])b.upright(root+12+k,when,{vel:.42,dur:beat*.35,pan:-.2});
    for(const [at,len,k] of q.line)if(at===e){b.tenor(root+24+k,when+(random()-.5)*.012,{vel:.66+.14*(at%2===0),dur:beat*(len*.5)*.94,scoop:len>1&&random()<.5});seen(q,{at:when,sax:k,len,end:when+beat*len*.5})}
  };return q;
}
// ——— 1981. The floor is a page of squares ———
export const scale=[0,2,3,4,7,9,12,14,15,16,19,21,24];
export function danceTune(state){
  const q={events:[],state,heat:0};
  q.play=(n,when,beat,b)=>{
    const bar=floor(n/8),e=n%8,root=32+12+blues[bar%12],next=44+blues[(bar+1)%12],h=min(1,state.steps/48);
    if(n%4===0||h>.35&&n%2===0)b.bass(walk(root-12+12*0,next-12+12*0,floor(n/2)%4)+(root<41?12:0),when,{vel:.68,dur:beat*(n%4===0&&h<=.35?1.7:.85)});
    b.drum('flat',when,(e%2?.30:.48)*(.8+.4*h));if(e===2||e===6)b.drum('pedal',when,.5);if(e===3&&h>.2)b.drum('cross',when,.45);if(e===6&&bar%2)b.drum('soft',when,.3+.2*h);
    if(e===0||e===5&&random()<.6){const v=[[4,10,14,19],[10,16,21],[4,9,14]][floor(bar/2)%3];v.forEach((k,i)=>b.grand(root+k,when+i*.006,{vel:.40+.12*h,dur:beat*(e?.5:1.3)}))}
    seen(q,{at:when,beat:n/2});
  };
  // One step on the floor: he reads it off your feet.
  q.step=(b,when,{idx,corner,beat=.55,n=0})=>{const root=44+blues[floor(n/8)%12],m=root+12+scale[max(0,min(scale.length-1,idx))];b.grand(m,when,{vel:corner?.86:.68,dur:beat*(corner?1.6:.9)});if(corner){b.grand(m-5,when+.012,{vel:.6,dur:beat*1.4});b.grand(m+12,when+.02,{vel:.55,dur:beat*1.4});b.drum(corner%3===0?'crash':'bell',when,.5)}else b.grand(m-12,when+.008,{vel:.42,dur:beat*.8})};return q;
}
// ——— The street itself ———
// Whoever has been helped keeps time with what they have in their hands.
export const parts={
  ruth:['triangle',[0,8,14],.42],gus:['coo',[4,12],.55],dot:['anvil',[2,6,10,14],.40],sal:['honk',[7,15],.30],harriet:['key',[0,1,3,4,6,8,9,11,12,14],.50],clarence:['clap',[4,12,13],.55],abe:['paper',[2,5,10],.60],eddie:['dial',[6],.55],willem:['ship',[0],.32],loretta:['hum',[8],.6],tomasz:['broom',[0,4,8,12],.55],ferrante:['shaker',[0,2,4,6,8,10,12,14],.42]
};
export const pulse=112;
// Everybody at once, at midnight, with what the three rooms have made.
export function finalTune(made,who,{play:sayHum}={}){
  const q={events:[],stage:0,at:0},tape=made.tape||{h:[0,2,5],v:[0,6,10],hue:{}},phrase=(made.trade||[]).find(l=>l.length>2)||[{e:0,l:2,k:7},{e:3,l:1,k:10},{e:4,l:2,k:12},{e:8,l:3,k:7}],steps=made.dance||[];
  q.play=(n,when,beat,b)=>{
    const bar=floor(n/8),e=n%16,root=36+blues[bar%12],next=36+blues[(bar+1)%12],s=q.stage;if(n===0)q.at=when;
    // First only the street. Then the bass, the picture, the horn, the dance.
    who.forEach((id,i)=>{const p=parts[id];if(!p||bar<floor(i/3)&&s<1)return;if(p[1].includes(e)){if(p[0]==='hum')sayHum?.(when);else b.street(p[0],when,{vel:p[2]*(s>3?.7:.9),pan:(i%5-2)*.3});seen(q,{at:when,id})}});
    if(s>=1&&n%2===0)b.bass(walk(root,next,floor(n/2)%4),when,{vel:.76,dur:beat*.85});
    if(s>=1)shuffle(b,n,when,beat,{vel:.36+.06*s});
    if(s>=2){b.upright(leftHand(s>3?2:1,n,root),when,{vel:.60,dur:beat*.42,pan:-.3});if(tape.v.includes(e))for(const r of tape.h){const c=tape.hue?.[r+','+e];if(c==='white')continue;b.upright(root+24+rowNote[r]-(c==='blue'?12:0),when,{vel:.76,dur:beat*.6,pan:.1})}}
    if(s>=3&&floor(bar/2)%2===0)for(const p of phrase)if(p.e===e)b.tenor(root+24+p.k+(root<41?0:-0),when,{vel:.76,dur:beat*max(1,p.l||1)*.48,scoop:p.l>1});
    if(s>=3&&floor(bar/2)%2===1&&n%2===0){const k=steps.length?steps[(floor(n/2))%steps.length]:null;if(k)b.grand(root+24+scale[max(0,min(12,k.idx))],when,{vel:.70,dur:beat*.8,pan:.2})}
    if(s>=4){if(e===0&&bar%4===0)b.drum('crash',when,.6);if(e%8===3)for(const k of [4,10,14])b.grand(root+12+k,when,{vel:.6,dur:beat*.4,pan:.25})}
    if(e===0)seen(q,{at:when,bar});
  };return q;
}
// ——— A dance that is seven years late. Slow, and nobody is in a hurry ———
export function slowTune(){
  const q={events:[],hot:0};
  q.play=(n,when,beat,b)=>{const bar=floor(n/8),e=n%8,root=36+[0,0,9,9,2,2,7,7][bar%8],next=36+[0,0,9,9,2,2,7,7][(bar+1)%8],minor=[9,2].includes([0,0,9,9,2,2,7,7][bar%8]);
    if(e===0||e===4)b.bass(e?root+7:root,when,{vel:.66,dur:beat*1.8});if(e===6&&next!==root)b.bass(next-1,when,{vel:.42,dur:beat*.8});
    if(e===2||e===6)for(const k of [minor?3:4,7,minor?10:9])b.upright(root+24+k,when+.004*k,{vel:.40,dur:beat*1.1,pan:-.15});
    if(e%4===0)b.drum('pedal',when,.0001+.22);if(e===4)b.drum('soft',when,.24);
    // The melody holds its breath as long as the two of them do.
    const tune=[[7,,,9,7,,4,],[2,,,4,,,,],[9,,,12,9,,7,],[4,,,,,,,],[5,,,9,12,,9,],[14,,12,,9,,,],[11,,,14,11,,7,],[7,,,,5,4,2,]][bar%8][e];if(tune!==undefined)b.upright(60+tune,when,{vel:.50+.12*q.hot,dur:beat*(e?1:1.7),pan:.12});
    seen(q,{at:when,e})};return q;
}
// ——— What one hears through a cellar door ———
export function doorTune(id){
  if(id==='vanguard')return tapeTune({h:[1,3,5],v:[2,6,11],hue:{'3,6':'white'}});if(id==='bluenote'){const t=danceTune({steps:40}),play=t.play;let k=6;t.play=(n,when,beat,b)=>{play(n,when,beat,b);if(n%2===0&&floor(n/8)%4!==3){k=max(0,min(12,k+pick([-1,-1,1,1,2,-2])));t.step(b,when,{idx:k,corner:0,beat,n})}};return t}
  const q={events:[]};let line=licks[0];q.play=(n,when,beat,b)=>{const bar=floor(n/8),e=n%16,root=36+blues[bar%12],next=36+blues[(bar+1)%12];if(n%2===0)b.bass(walk(root,next,floor(n/2)%4),when,{vel:.74,dur:beat*.86});ride(b,n,when,beat,{vel:.5});if(e===0)line=pick(licks);if(floor(bar/2)%3!==2)for(const [at,len,k] of line)if(at===e)b.tenor(root%12+48+k,when,{vel:.68,dur:beat*len*.47});if(e===3||e===10)for(const k of [4,10,14])b.upright(root+12+k,when,{vel:.42,dur:beat*.35,pan:-.2});seen(q,{at:when})};return q;
}
// ——— The street, played with the feet ———
// Every step lands on the next note of a line that knows its chords. level: how
// many of the others have heard it and come along.
export function walkTune(){
  const q={events:[],level:0,i:0,root:36,dir:1};
  q.play=(n,when,beat,b)=>{const bar=floor(n/8),e=n%8,root=q.root=36+blues[bar%12],next=36+blues[(bar+1)%12],s=q.level;
    if(n%2===0)b.bass(walk(root,next,floor(n/2)%4),when,{vel:s?.72:.60,dur:beat*.85});
    if(s>=1)shuffle(b,n,when,beat,{vel:.30+.05*s});else if(e===2||e===6)b.drum('pedal',when,.4);
    if(s>=2)b.upright(leftHand(s>3?2:1,n,root),when,{vel:.46+.04*s,dur:beat*.42,pan:-.3});
    if(s>=3&&(e===3||e===6))for(const k of [4,10,14])b.upright(root+12+k,when,{vel:.40,dur:beat*.35,pan:.25});
    if(s>=4&&e===0&&bar%4===0)b.drum('crash',when,.5);seen(q,{at:when,step:n})};
  const line=[0,3,4,7,9,10,12,15,16,19];
  q.touch=(b,when,kind)=>{const m=q.root+24;if(kind==='blue'){for(const k of [0,12])b.upright(m-12+k,when,{vel:.70,dur:.5});return}if(kind==='white'){b.upright(m+line[q.i]+12,when,{vel:.55,dur:.18});return}
    if(q.i>=line.length-1)q.dir=-1;else if(q.i<=0)q.dir=1;q.i=max(0,min(line.length-1,q.i+q.dir*(random()<.22?2:1)));b.upright(m+line[q.i],when,{vel:.80,dur:.26,pan:.08});if(kind==='red')for(const k of [4,10])b.upright(m+k,when+.004,{vel:.62,dur:.22,pan:.08});if(q.level>2)b.upright(m+line[q.i]+12,when+.003,{vel:.42,dur:.2,pan:.12})};
  return q;
}
