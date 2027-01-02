// What catches the traveller's eye. A glance is chosen, held for a moment and
// let go again; nobody stares, and nobody walks through a village unmoved.
const {sin,atan2,hypot,min,max,floor}=Math;
const chance=n=>{const x=sin(n*78.233+4.1)*43758.5453;return x-floor(x)};
export function makeNotice(){
  let target=null,until=0,count=0,rest=0;
  const seen=new Map(),out=[0,0,0,0];
  // Things: {id,x,z,y,pull,reach,live}. Live ones are followed as they move.
  return function(t,me,things){
    if(target){
      const q=things.find(a=>a.id===target.id);
      if(!q||t>until||!inView(me,q,2.1)||hypot(q.x-me.x,q.z-me.z)>q.reach*1.25){target=null;rest=t+.5+2.6*chance(++count)}
      else target=q;
    }
    if(!target&&t>rest){
      let best=.12;
      for(const q of things){
        const d=hypot(q.x-me.x,q.z-me.z);if(d>q.reach||d<.35||!inView(me,q,1.7))continue;
        // The new and the near win, what was just looked at waits its turn.
        const stale=min(1,(t-(seen.get(q.id)??-99))/(q.live?7:14)),score=q.pull*(1-.6*d/q.reach)*stale*(.6+.8*chance(count+q.x*.37+q.z));
        if(score>best){best=score;target=q}
      }
      if(target){seen.set(target.id,t);until=t+1.1+2.3*chance(++count)*(target.live?1.3:1)}else rest=t+.35;
    }
    if(!target)return null;
    out[0]=target.x;out[1]=target.z;out[2]=target.y;out[3]=1;out.id=target.id;return out;
  };
}
function inView(me,q,half){
  const a=atan2(q.x-me.x,-(q.z-me.z))-me.facing;return Math.abs(atan2(sin(a),Math.cos(a)))<half;
}
