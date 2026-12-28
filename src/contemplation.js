// Simulation time slows to zero with the last brush stroke. Use wall time
// for the transition so it also completes on a low frame-rate device.
export function contemplation(){
 let at=0,hold=0,value=0,previous=0;
 function wake(delay=0){
   at=0;hold=Math.max(hold,delay);value=0;
 }
 return {
   get amount(){return value},
   get frozen(){return value===1},
   wake,
   tick(dt,world,busy,reduced=false){
     if(world!==previous){wake();previous=world}
     hold=Math.max(0,hold-dt);
     if(!world||busy||hold>0)wake();
     else{
       at+=dt;
       const t=Math.max(0,Math.min(1,(at-.82)/1.14));
       value=reduced?+(t>=.48):t*t*(3-2*t);
     }
     return value
   }
 }
}

// Keep a single interactive surface. While resting, a tap reveals the
// controls. A drag or a key can resume walking or turn the camera directly.
export function attachContemplation(hud,view,compare=()=>false){
 const rest=contemplation();
 let swallow=null,amount=-1;
 function present(q){
   if(q===amount)return;
   amount=q;
   hud.style.opacity=q?String(1-q):'';
   hud.inert=q===1;
   document.body.classList.toggle('still',q===1);
 }
 function wake(delay){
   rest.wake(delay);present(0)
 }
 window.addEventListener('pointerdown',e=>{
   swallow=amount>.66&&view.contains(e.target)?e.pointerId:null;
   if(amount!==1||!compare(e))wake()
 },true);
 window.addEventListener('pointercancel',()=>{swallow=null},true);
 window.addEventListener('pointermove',e=>{
   if(e.pointerType==='mouse'&&(e.movementX||e.movementY))wake()
 },true);
 for(const type of ['keydown','wheel','resize','focus','focusin'])
   window.addEventListener(type,e=>{if(amount!==1||!compare(e))wake()},true);
 return {
   wake,
   consume(e){
     if(swallow!==e.pointerId)return false;
     swallow=null;return true
   },
   tick(dt,world,busy,reduced){
     const q=rest.tick(dt,world,busy,reduced);
     present(q);return q
   }
 }
}
