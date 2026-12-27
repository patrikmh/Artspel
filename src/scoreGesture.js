// The tiles keep normal button activation for keyboard and single taps.
// Only a real drag gets pointer capture and suppresses its follow-up click.
export function bindSwap(tile,row,index,swap){
 let drag=null,skipClick=false;
 function reset(){
   if(!drag)return;
   drag.target?.classList.remove('landing');
   tile.classList.remove('lifted');
   tile.style.transform='';
   drag=null
 }
 tile.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return;
   skipClick=false;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY};
   tile.setPointerCapture(e.pointerId)
 };
 tile.onpointermove=e=>{
   if(e.pointerId!==drag?.id)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.moved&&Math.hypot(dx,dy)<8)return;
   drag.moved=skipClick=true;
   tile.classList.add('lifted');
   tile.style.transform='translate('+dx+'px,'+dy+'px)';
   drag.target?.classList.remove('landing');
   drag.target=[...row.children].find(other=>{
     if(other===tile)return false;
     const r=other.getBoundingClientRect();
     return e.clientX>=r.left-3&&e.clientX<=r.right+3&&e.clientY>=r.top-8&&e.clientY<=r.bottom+8
   });
   drag.target?.classList.add('landing')
 };
 tile.onpointerup=e=>{
   if(e.pointerId!==drag?.id)return;
   if(drag.moved)tile.onpointermove(e);
   const target=drag.target;
   reset();
   if(target)swap(index,[...row.children].indexOf(target))
 };
 tile.onpointercancel=tile.onlostpointercapture=reset;
 tile.onclick=e=>{
   if(!skipClick||!e?.detail)swap(index);
   skipClick=false
 }
}
