import {edges,nodes} from './plan.js';
// People on their way to a party, or home from one. They keep to the pavement,
// turn a corner when they get to it, step aside for whoever comes the other way,
// and are gone before anybody wonders where they went.
const {min,max,abs,sin,cos,exp,atan2,hypot,floor,random}=Math,wrap=a=>atan2(sin(a),cos(a)),sat=x=>min(1,max(0,x));
export const lane=e=>e.w/2-e.walk*.52;
const at=(e,s,side)=>{const u=s/e.len,tx=(e.b[0]-e.a[0])/e.len,tz=(e.b[1]-e.a[1])/e.len,k=lane(e)*side;return [e.a[0]+(e.b[0]-e.a[0])*u-tz*k,e.a[1]+(e.b[1]-e.a[1])*u+tx*k]};
// Where a walk along this side of the street goes on: round the nearest corner, without crossing the road.
export function onward(e,dir,side,rnd=random){
  const n=dir>0?e.to:e.from,here=at(e,dir>0?e.len:0,side);let best=null,d=1e9;for(const f of edges){if(f===e||f.kind==='lane'||f.from!==n&&f.to!==n)continue;for(const s of [1,-1]){const go=f.from===n?1:-1,back=min(f.len*.4,f.w*.9),p=at(f,go>0?back:f.len-back,s),q=hypot(p[0]-here[0],p[1]-here[1])*(1+.35*rnd());if(q<d){d=q;best={e:f,dir:go,side:s,s:go>0?back:f.len-back}}}}
  return best||{e,dir:-dir,side,s:dir>0?e.len-1:1}}
export function makeStrollers({people,H,height,gap,push,seen,lite=false}){
  const list=people.map((p,i)=>({p,i,x:0,z:900+i*4,yaw:0,v:0,pace:1.15+.32*random(),off:0,walk:null,pair:i%5===1}));
  for(const w of list){w.p.puppet={x:w.x,z:w.z,yaw:0,speed:0};w.p.hidden_=true}
  // Somewhere down the street, where nobody is looking just then.
  function enter(w){
    if(w.pair&&list[w.i-1].walk){const o=list[w.i-1];if(!w.p.hidden_)return;w.walk={...o.walk};w.pace=o.pace;w.x=o.x+cos(o.yaw)*.72;w.z=o.z-sin(o.yaw)*.72;if(seen(w.x,w.z)&&hypot(w.x-H.x,w.z-H.z)<48){w.walk=null;return}w.p.hidden_=false;return}
    for(let n=0;n<14;n++){const e=edges[floor(random()*edges.length)];if(e.kind==='lane'||e.len<24)continue;const s=6+random()*(e.len-12),side=random()<.5?-1:1,q=at(e,s,side),d=hypot(q[0]-H.x,q[1]-H.z);if(d<26||d>74||d<56&&seen(q[0],q[1])||gap(q[0],q[1])<.7)continue;
      const u=(e.b[0]-e.a[0])*(H.x-q[0])+(e.b[1]-e.a[1])*(H.z-q[1]);w.walk={e,s,side,dir:(u>0)===(random()<.72)?1:-1};w.x=q[0];w.z=q[1];w.yaw=atan2((e.b[0]-e.a[0])*w.walk.dir,(e.b[1]-e.a[1])*w.walk.dir);w.v=w.pace;w.off=0;w.p.hidden_=false;w.p.x=w.x;w.p.z=w.z;w.p.yaw=w.yaw;return}}
  let t=0;
  return {list,clear(){for(const w of list){w.walk=null;w.p.hidden_=true}},tick(dt,on=true){t+=dt;
    for(const w of list){const p=w.p;if(!on){if(w.walk&&!seen(w.x,w.z)){w.walk=null;p.hidden_=true}else if(!w.walk){p.hidden_=true;continue}}
      if(!w.walk){if(on&&(w.wait=(w.wait??w.i*1.7)-dt)<0){w.wait=2.5;enter(w)}continue}
      const k=w.walk,d=hypot(w.x-H.x,w.z-H.z);if(d>92||d>40&&!seen(w.x,w.z)&&d>60){w.walk=null;p.hidden_=true;w.wait=1+3*random();continue}
      // The carrot is a few steps ahead of them, along their side of the street.
      let to=at(k.e,k.s+k.dir*2.6,k.side);const over_=k.dir>0?k.s>k.e.len-k.e.w*.55:k.s<k.e.w*.55;if(over_){w.walk=onward(k.e,k.dir,k.side);to=at(w.walk.e,w.walk.s,w.walk.side);w.turning=4}
      if(w.turning>0){const q=at(w.walk.e,w.walk.s,w.walk.side);to=q;if(hypot(q[0]-w.x,q[1]-w.z)<1.6)w.turning=0;else w.turning-=dt*.2}
      // Aside for whoever comes, always to the same hand.
      const f=[sin(w.yaw),cos(w.yaw)],dx=H.x-w.x,dz=H.z-w.z,ahead=dx*f[0]+dz*f[1],across=dx*f[1]-dz*f[0],meet=ahead>-.4&&ahead<4.5&&abs(across)<.95?1:0;w.off+=(meet*(across>0?-.85:.85)-w.off)*(1-exp(-dt*2.2));
      const a=atan2(to[0]+f[1]*w.off-w.x,to[1]-f[0]*w.off-w.z);w.yaw+=wrap(a-w.yaw)*(1-exp(-dt*3));let want=w.pace*(d<1.15&&ahead>0?.15:1);if(w.pair){const o=list[w.i-1];if(o.walk){const lag=(o.x-w.x)*f[0]+(o.z-w.z)*f[1];want=max(.3,w.pace+lag*.6);const sx=o.x+cos(o.yaw)*.70,sz=o.z-sin(o.yaw)*.70,b=atan2(sx+sin(o.yaw)*2-w.x,sz+cos(o.yaw)*2-w.z);w.yaw+=wrap(b-w.yaw)*(1-exp(-dt*3))}}
      w.v+=(want-w.v)*(1-exp(-dt*3));const q=push(w.x+sin(w.yaw)*w.v*dt,w.z+cos(w.yaw)*w.v*dt,.28);const m=hypot(q[0]-w.x,q[1]-w.z);w.x=q[0];w.z=q[1];if(!w.turning){const e=w.walk.e,l=e.len;w.walk.s=((w.x-e.a[0])*(e.b[0]-e.a[0])+(w.z-e.a[1])*(e.b[1]-e.a[1]))/l}
      w.stuck=m<w.v*dt*.25?(w.stuck||0)+dt:0;if(w.stuck>3&&!seen(w.x,w.z)){w.walk=null;p.hidden_=true;w.stuck=0;continue}
      const g=p.puppet;g.act=w.i%5===0||w.i%5===3?'pockets':undefined;g.x=w.x;g.z=w.z;g.yaw=w.yaw;g.speed=dt?min(w.v,m/dt):0;g.look=d<6&&ahead>0?max(-.9,min(.9,wrap(atan2(dx,dz)-w.yaw)))*sat((6-d)/2):w.pair?-.35*sat(sin(t*.7+w.i)):0}}};
}
