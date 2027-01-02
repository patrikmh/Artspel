import * as T from 'three';
// The ten lamps that matter most where you stand. What was worked out
// beforehand knows how bright it is, but not where a highlight lies; these
// lamps are told to the card one by one. A lamp that loses its place fades out
// before another one gets it, so nobody ever sees them change.
export const NEAR=10;
const {hypot,max,min,ceil}=Math;
export function makeNear(lamps,u,clear=null){
  const A=Array.from({length:NEAR},()=>new T.Vector4(0,-99,0,1)),B=Array.from({length:NEAR},()=>new T.Vector4()),slot=Array.from({length:NEAR},()=>({i:-1,k:0,to:0})),best=[];let wait=0,fresh=true,px=1e9,pz=0;
  u.uNearA={value:A};u.uNearB={value:B};u.uNearAt={value:new T.Vector4(0,0,26,0)};
  const sees=(x,z,l)=>{if(!clear||!l.see)return true;const d=hypot(l.x-x,l.z-z),n=ceil(d/1.3);let b=0;for(let k=1;k<n-1;k++)if(!clear(x+(l.x-x)*k/n,z+(l.z-z)*k/n)&&++b>1)return false;return true};
  // x z: where the eye rests. fx fz: which way it looks.
  function pick(x,z,fx,fz){
    best.length=0;const list=lamps.list;let low=0;
    for(let i=0;i<list.length;i++){const l=list[i];if(l.on<=0||l.kind===2)continue;const dx=l.x-x,dz=l.z-z,d2=dx*dx+dz*dz;if(d2>1800)continue;const d=Math.sqrt(d2),e=(l.r+l.g+l.b)*max(0,1-(max(0,d-6)/(l.radius+14))**2)/(d2*.55+l.y*l.y*.5+5)*(d>5&&(dx*fx+dz*fz)/d<-.35?.35:1);if(e<.02||best.length>=18&&e<=low)continue;best.push([i,e]);if(best.length>18){best.sort((a,b)=>b[1]-a[1]);best.length=18}low=best.length>=18?best[best.length-1][1]:0}
    best.sort((a,b)=>b[1]-a[1]);const out=[];for(const q of best){if(out.length>=NEAR-2)break;if(sees(x,z,list[q[0]]))out.push(q[0])}return out;
  }
  function tick(x,z,fx,fz,dt){
    u.uNearAt.value.set(x,z,26,0);const jump=fresh||hypot(x-px,z-pz)>7;if((wait-=dt)<=0||jump){wait=.16;px=x;pz=z;const want=pick(x,z,fx,fz);for(const s of slot)s.to=want.includes(s.i)?1:0;if(jump)for(const s of slot)if(!s.to){s.i=-1;s.k=0}
      for(const i of want)if(!slot.some(s=>s.i===i)){const s=slot.find(s=>s.k<=0&&!s.to);if(!s)break;s.i=i;s.to=1;s.k=jump?1:0}}
    if(jump)for(const s of slot)if(s.to)s.k=1;fresh=false;const k=min(1,dt*2.2);
    slot.forEach((s,n)=>{s.k=max(0,min(1,s.k+(s.to?k:-k)));const l=lamps.list[s.i];if(!l||s.k<=0){if(!s.to)s.i=-1;B[n].set(0,0,0,0);return}const e=s.k*s.k*(3-2*s.k)*l.on;A[n].set(l.x,l.y,l.z,l.radius);B[n].set(l.r*e,l.g*e,l.b*e,l.kind)});
  }
  return {tick,slot,reset(){fresh=true}};
}
