// The same colour / silhouette is used by the street, score and sketchbook.
export const instruments=[null,
 {name:'Double bass',short:'Bass',hex:'#1749a4'},
 {name:'Piano',short:'Piano',hex:'#ffce12'},
 {name:'Drums',short:'Drums',hex:'#d63324'}
];
export const cityBounds={x:48,top:-46,bottom:43};
export const stationList=[
 {id:'moment',title:'The Yellow Square',x:0,z:-5,phrase:[2,1,2],pitch:[2,0,4],
  line:['I made the streets straight. Can you hear them?','Jag drog gatorna raka. Hör du dem?'],
  task:'Play the same three notes from the left. Tap one of Piet’s squares to hear it again.'},
 {id:'bass',title:'The Blue Blocks',x:-28,z:-23,phrase:[1,2,1,3],pitch:[0,3,2,5],
  line:['The bass used to hold this street together.','Förr höll basen ihop den här gatan.'],
  task:'Drag one square to another in your row, or tap two squares. Make your row sound like Piet’s.'},
 {id:'drums',title:'The Red Quay',x:29,z:-24,phrase:[3,3,2,1],pitch:[4,0,5,1],
  line:['I remember the river only by its reflection.','Av floden minns jag bara spegelbilden.'],
  task:'Mirror the phrase. Start at the far right of Piet’s row and play it backwards.'},
 {id:'duet',title:'The last bar',x:0,z:26,phrase:[],pitch:[0,4,2,5],
  line:['What did the river look like? You lead.','Hur såg floden ut? Du får börja.'],
  task:'Choose four notes of your own. Piet answers the first three and leaves the last one to you.'}
];
export const rates=[1,1.25,.75];
export const validHue=n=>Number.isInteger(n)&&n>=1&&n<=3;
export const currentPhase=s=>s.score?.progress??(s.discoveries?.[4]?4:0);
export const cityGoal=s=>stationList[currentPhase(s)]?.id??'gate';
export const cityMap=Object.fromEntries([
 ...stationList.map(({id,x,z,title})=>[id,[x,z,title,2.55]]),
 ['gate',[0,4,'Back to the museum',1.68]]
]);
export function cityHint(s){
 const station=stationList[currentPhase(s)];
 return station?'Go to '+station.title+' and play with Piet. '+station.task:
 'Your duet is in the sketchbook. Keep playing in the streets, or go to the frame at the Yellow Square.'
}
export const initialRow=i=>i===1?[2,3,1,1]:[];
// In the last movement Piet leaves the last space to the player.
export const response=notes=>notes.map((n,j)=>j===3?0:1+(n+(j%2))%3);
// Both the live score and the saved print play this exact arrangement.
export function notePitch(station,row,j){
 const slot=station===2&&row===1?3-j:j;
 return (stationList[station].pitch[slot]+(station===3&&row===0?2:0))%7
}
export const swing=.56;
export function duetNotes(notes){
 const reply=response(notes);
 return notes.flatMap((h,j)=>[
   {r:1,j,h,at:j,pitch:notePitch(3,1,j)},
   {r:0,j,h:reply[j],at:j+swing,pitch:notePitch(3,0,j)}
 ])
}
export const targetRow=i=>i===2?stationList[i].phrase.slice().reverse():stationList[i].phrase;
const matches=(a,b)=>a.length===b.length&&a.every((n,j)=>n===b[j]);
const complete=(i,row)=>i===3?row.length===4&&row.every(validHue):matches(row,targetRow(i));
const validTrail=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)&&validHue(p[2])&&
 Math.abs(p[0])<=cityBounds.x&&p[1]>=cityBounds.top&&p[1]<=cityBounds.bottom;

// A pre-chapter single click discovery is not a played duet. Keep other
// chapters and signatures intact and offer the four encounters from the start.
export function readScore(data){
 const score={progress:0,answers:[[],initialRow(1),[],[]],trail:[],rate:1};
 if(!data||!Number.isInteger(data.progress)||data.progress<0||data.progress>4)return score;
 if(rates.includes(data.rate))score.rate=data.rate;
 if(Array.isArray(data.trail))score.trail=data.trail.filter(validTrail).slice(-512);
 for(let i=0;i<4;i++){
   const row=data.answers?.[i];
   if(!Array.isArray(row)||!row.every(validHue))break;
   if(complete(i,row)&&data.progress>i){
     score.answers[i]=row.slice();score.progress++;
     continue
   }
   if(i===1?matches([...row].sort(),initialRow(i).sort()):i===3?row.length<=4:
     row.length<targetRow(i).length&&matches(row,targetRow(i).slice(0,row.length)))score.answers[i]=row.slice();
   break
 }
 return score
}

export function recordStep(score,x,z,hue){
 if(score.progress===4)return; // Freeze the print at the time of the duet.
 const path=score.trail;
 if(path.length>=512)score.trail=path.filter((_,i)=>i%2===0);
 score.trail.push([Math.round(x*10)/10,Math.round(z*10)/10,hue])
}
export function playNote(score,hue){
 const i=score.progress,row=score.answers[i];
 if(!validHue(hue)||i===1||!row||row.length>=4)return false;
 if(i!==3&&targetRow(i)[row.length]!==hue)return false;
 row.push(hue);
 if(i!==3&&complete(i,row))score.progress++;
 return true
}
export function swap(score,a,b){
 const row=score.answers[1];
 if(score.progress!==1||!Number.isInteger(a)||!Number.isInteger(b)||!row[a]||!row[b])return;
 [row[a],row[b]]=[row[b],row[a]];
 if(complete(1,row))score.progress++
}
export function finish(score){
 if(score.progress===3&&complete(3,score.answers[3]))score.progress=4
}
