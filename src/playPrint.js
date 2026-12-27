import {BOOGIE_BPM} from './boogieAudio.js';
import {duetNotes} from './score.js';

// Keep the museum and the painting's paused clock untouched. Every onset
// is measured from the first one so that timer delays do not accumulate.
export function playPrint(score,sound,onNote,onEnd,offset=0){
 const notes=duetNotes(score.answers[3]);
 if(score.progress!==4||!notes[offset]){
   onEnd();return ()=>{}
 }
 const beatMs=60000/(BOOGIE_BPM*score.rate);
 const epoch=performance.now()-beatMs*notes[offset].at;
 let timer,stopped=false;
 function play(i){
   if(stopped)return;
   const note=notes[i];
   if(!note){onEnd();return}
   if(note.h)sound.previewBlock(note.h,note.pitch,score.rate);
   onNote(note.r,note.j);
   const target=epoch+beatMs*(notes[i+1]?.at??4.4);
   timer=setTimeout(()=>play(i+1),Math.max(0,target-performance.now()))
 }
 play(offset);
 return ()=>{
   stopped=true;clearTimeout(timer);sound.stopPreview()
 }
}
