import {printWorkerURL} from './assets.js';
import {impression} from './toile.js';

// Pick up the completed frame before WebGL releases the back buffer.
// A later turn of the head or change of light invalidates the entire print.
export function makePrint(view){
 let worker=null,request=0,live=false,busy=false,pending,disabled=false;
 const panel=document.createElement('canvas'),plate=document.createElement('canvas');
 panel.id='impression';panel.setAttribute('aria-hidden','true');
 const g=plate.getContext('2d',{alpha:false,willReadFrequently:true});
 const ctx=panel.getContext('2d',{alpha:false});
 let dissolve;
 view.appendChild(panel);
 function reveal({id,frame}){
   if(id!==request||!live)return;
   // Keep the old paint in place while the next hour is being made,
   // then let it dissolve over the new one without showing an empty frame.
   if(panel.classList.contains('finished')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     dissolve?.remove();
     const old=dissolve=document.createElement('canvas');
     old.width=panel.width;old.height=panel.height;
     old.getContext('2d').drawImage(panel,0,0);
     old.className='dissolve';view.appendChild(old);
     const fade=old.animate([{opacity:1},{opacity:0}],{duration:480,easing:'ease-in-out'});
     fade.onfinish=()=>{old.remove();if(dissolve===old)dissolve=null};
   }
   panel.width=frame.width;panel.height=frame.height;
   ctx.putImageData(frame,0,0);
   panel.classList.add('finished');
 }
 function paint(job){
   if(!worker&&!disabled){
     try{
       worker=new Worker(printWorkerURL());
       worker.onmessage=({data})=>{
         busy=false;reveal(data);
         if(pending){const job=pending;pending=null;paint(job)}
       };
       worker.onerror=e=>{
         e.preventDefault();worker.terminate();worker=null;disabled=true;busy=false;
         // When workers are disallowed, use a fresh copy from the plate.
         if(live){
           const job=pending||{id:request,hour:plate.hour,frame:g.getImageData(0,0,plate.width,plate.height)};
           pending=null;paint(job);
         }
       }
     }catch{disabled=true}
   }
   if(!worker){impression(job.frame,job.hour);reveal(job);return}
   if(busy){pending=job;return}
   busy=true;worker.postMessage(job,[job.frame.data.buffer]);
 }
 return {
   clear(){
     if(!live)return;
     live=false;pending=null;request++;dissolve?.remove();panel.classList.remove('finished');
   },
   finish(canvas,hour){
     const scale=Math.min(1,Math.sqrt(1500000/(canvas.width*canvas.height)));
     const w=plate.width=Math.max(1,Math.round(canvas.width*scale));
     const h=plate.height=Math.max(1,Math.round(canvas.height*scale));
     plate.hour=hour;live=true;
     g.drawImage(canvas,0,0,w,h);
     paint({id:++request,frame:g.getImageData(0,0,w,h),hour});
   }
 }
}
