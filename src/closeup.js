// The view moves towards the coat on the same camera boom. The distance is
// dimensionless, so trackpads, mouse wheels and two fingers share the limits.
export function closeup(){
 const touches=new Map();
 let span=0,pinching=false,target=0,current=0;
 const set=value=>{target=Math.min(1,Math.max(0,value))};
 function separation(){
   const [a,b]=touches.values();
   return Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))
 }
 function point(e){return {x:e.clientX,y:e.clientY}}
 function clear(){touches.clear();pinching=false}
 return {
   get active(){return pinching},
   down(e){
    if(e.pointerType!=='touch')return false;
    touches.set(e.pointerId,point(e));
    if(touches.size===2){span=separation();pinching=true}
    return pinching
   },
   move(e){
    if(!touches.has(e.pointerId))return false;
    touches.set(e.pointerId,point(e));
    if(touches.size===2){
     const now=separation();set(target+Math.log(now/span)*1.12);span=now;
    }
    return pinching
   },
   up(e){
    const used=touches.delete(e.pointerId)&&pinching;
    if(!touches.size)clear();
    return used
   },
   clear,
   toggle(){set(target>.45?0:1)},
   wheel(e){set(target-e.deltaY*(e.deltaMode===0?.00265:e.deltaMode===1?.070:1))},
   reset(){clear();target=current=0},
   tick(dt,snap){
    current=snap?target:current+(target-current)*(1-Math.exp(-13*dt));
    if(Math.abs(target-current)<.001)current=target;
    return current
   }
 }
}
