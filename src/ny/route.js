import {nodes,edges} from './plan.js';
// The way there, along the streets, for the map.
const {hypot,abs}=Math;
export function route(x,z,tx,tz){
  const near=(x,z)=>{let best=null,d=1e9;for(const e of edges){const l=e.len,u=Math.max(0,Math.min(1,((x-e.a[0])*(e.b[0]-e.a[0])+(z-e.a[1])*(e.b[1]-e.a[1]))/(l*l))),p=[e.a[0]+(e.b[0]-e.a[0])*u,e.a[1]+(e.b[1]-e.a[1])*u],q=hypot(p[0]-x,p[1]-z);if(q<d){d=q;best={e,u,p}}}return best},a=near(x,z),b=near(tx,tz);
  if(a.e===b.e)return [[x,z],a.p,b.p,[tx,tz]];
  const D={},from={},open=new Set(Object.keys(nodes));for(const id of open)D[id]=1e9;D[a.e.from]=a.u*a.e.len;D[a.e.to]=(1-a.u)*a.e.len;
  while(open.size){let id=null,d=1e9;for(const k of open)if(D[k]<d){d=D[k];id=k}if(id===null)break;open.delete(id);for(const e of edges){const o=e.from===id?e.to:e.to===id?e.from:null;if(o&&d+e.len<D[o]){D[o]=d+e.len;from[o]=id}}}
  const end=D[b.e.from]+b.u*b.e.len<D[b.e.to]+(1-b.u)*b.e.len?b.e.from:b.e.to,list=[];for(let k=end;k;k=from[k])list.unshift(nodes[k]);return [[x,z],a.p,...list,b.p,[tx,tz]];
}
