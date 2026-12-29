import {gardenBounds} from './giverny.js';
import {winterBounds} from './december.js';
import {cityBounds} from './score.js';
import {LENGTH} from './enfilade.js';
// Cells are 50 cm wide. Share the expanded landscape with walking and the atlas.
export const extent={x:116,top:-122,bottom:105};
export function worldBounds(world){
 if(world===2)return gardenBounds;
 if(world===3)return winterBounds;
 if(world===4)return cityBounds;
 if(world===5)return {x:54,top:-16,bottom:55};
 if(world===1)return extent;
 return world?{x:16,top:-16,bottom:13}:{x:12.06,top:-10.44,bottom:14.94+LENGTH}
}
// The destination has a wide interaction area. At an intermediate turn
// the same radius would cut into the cypresses on the observatory slope.
export function waypointRadius(world,turning,outlook=false){
 if(outlook||world===3)return .15;
 if(turning&&world===1)return .10;
 if(turning&&world===2)return .16;
 return .44
}
const grids=new WeakMap();
function bake(world,obstacles){
 const bounds=worldBounds(world);
 const x1=world?bounds.x:12,x0=-x1,z0=world?bounds.top:-10,z1=world?bounds.bottom:14.5+LENGTH;
 const W=Math.round(2*(x1-x0))+1,H=Math.round(2*(z1-z0))+1,N=W*H;
 const blocked=new Uint8Array(N);
 // A walk to the southern hills must never accidentally enter the return frame.
 const boxes=world===1?[...obstacles,{x:0,z:27,w:2.66,d:.44}]:obstacles;
 for(const b of boxes){
  // Include half a grid cell and clearance for the next turn.
  const margin=world===3?.78:world===1?.7:.52;
  const reachX=b.w*.5+margin,reachZ=b.d*.5+margin;
  for(let i=Math.max(0,Math.ceil(2*(b.x-reachX-x0)));i<=2*(b.x+reachX-x0)&&i<W;i++)
   for(let j=Math.max(0,Math.ceil(2*(b.z-reachZ-z0)));j<=2*(b.z+reachZ-z0)&&j<H;j++)blocked[i+j*W]=1
 }
 const id=(x,z)=>Math.max(0,Math.min(W-1,Math.round((x-x0)*2)))+W*Math.max(0,Math.min(H-1,Math.round((z-z0)*2)));
 const point=i=>({x:x0+.5*(i%W),z:z0+.5*Math.floor(i/W)});
 return {W,N,blocked,id,point,world,size:obstacles.length,from:new Int32Array(N),dist:new Float64Array(N)}
}
export function makeRoute(world,obstacles,{x,z},[tx,tz,,range]){
 let grid=grids.get(obstacles);
 if(!grid||grid.world!==world||grid.size!==obstacles.length)grids.set(obstacles,grid=bake(world,obstacles));
 const {W,N,blocked,id,point,from,dist}=grid;
 const start=id(x,z),heap=[];
 let end=-1,best=Infinity;
 from.fill(-1);dist.fill(Infinity);from[start]=start;dist[start]=0;
 const heuristic=(x,z)=>{
  const a=Math.abs(tx-x),b=Math.abs(tz-z);
  return 2*(Math.max(a,b)+.41421356*Math.min(a,b))
 };
 function push(i,f){
   let j=heap.length;
   while(j>0){const parent=(j-1)>>1;if(heap[parent].f<=f)break;heap[j]=heap[parent];j=parent}
   heap[j]={id:i,f,g:dist[i]}
 }
 function pop(){
   const top=heap[0],last=heap.pop();let j=0;
   if(heap.length){
    while(2*j+1<heap.length){
      let k=2*j+1;if(k+1<heap.length&&heap[k+1].f<heap[k].f)k++;
      if(last.f<=heap[k].f)break;
      heap[j]=heap[k];j=k
    }
    heap[j]=last
   }
   return top
 }
 push(start,0);
 const steps=[1,-1,W,-W,W-1,W+1,1-W,-1-W];
 while(heap.length){
  const {id:a,g}=pop();if(g>dist[a])continue;
  const pt=point(a),d=Math.hypot(tx-pt.x,tz-pt.z);
  if(d<best){best=d;end=a}
  if(d<Math.min(2.45,range*.62))break;
  for(let j=0;j<8;j++){
    const b=a+steps[j];
    if(b<0||b>=N||Math.abs(a%W-b%W)>1||blocked[b])continue;
    if(j>=4&&(blocked[a+(b%W-a%W)]||blocked[b-(b%W-a%W)]))continue;
    const cost=g+(j>=4?Math.SQRT2:1);
    if(cost>=dist[b]-.000001)continue;
    dist[b]=cost;from[b]=a;
    const {x,z}=point(b);push(b,cost+heuristic(x,z))
  }
 }
 if(end===-1||best>range)return [];
 let pts=[];while(end!==start){pts.push(point(end));end=from[end]}pts.reverse();
 function clear(a,b){
  const n=Math.ceil(6*Math.hypot(b.x-a.x,b.z-a.z));
  for(let i=1;i<=n;i++)if(blocked[id(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)])return false;
  return true
 }
 const result=[];let p={x,z};
 for(let j=0;j<pts.length;j++){
  if(j===pts.length-1||!clear(p,pts[j+1])){p=pts[j];result.push(p)}
 }
 return result
}
