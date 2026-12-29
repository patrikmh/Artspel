import * as T from 'three';
// The hall is built in bays of six metres. Cut it behind a pair of pillars and
// four more bays slide in: windows, then pictures, then windows, then the end.
export const BAY=6,EXTRA=4,LENGTH=BAY*EXTRA,CUT=13.7;
const A=CUT-BAY,B=A-BAY;
export const hallEnd=15.5+LENGTH;
export const moved=z=>z>CUT?z+LENGTH:z;
// Four shifted copies of anything that belongs to the last whole bay.
function placements(x,z){
  if(z>CUT)return [LENGTH];
  const wall=Math.abs(x)>10.2,out=[0];
  if(z>A)for(let k=1;k<=EXTRA;k++)if(!wall||k%2===0)out.push(k*BAY);
  if(wall&&z>B&&z<=A)for(let k=1;k<=EXTRA;k+=2)out.push((k+1)*BAY);
  // The settees come along to the new pictures.
  if(Math.abs(x)>7.4&&Math.abs(x)<10.2&&z>-3.2&&z<1.2)out.push(18,30);
  return out;
}
export function extendItem(g,{wrap=false}={}){
  g.computeBoundingBox();const {min,max}=g.boundingBox,length=max.z-min.z;
  if(min.z<CUT&&max.z>CUT&&length>10){
    const p=g.attributes.position,k=1+LENGTH/length;
    for(let i=0;i<p.count;i++)p.setZ(i,min.z+(p.getZ(i)-min.z)*k);
    if(wrap)for(let i=0,u=g.attributes.uv;i<u.count;i++)u.setX(i,u.getX(i)*k);
    return [g];
  }
  const at=placements((min.x+max.x)/2,(min.z+max.z)/2);
  return at.map((dz,i)=>i||dz?g.clone().translate(0,0,dz):g).map((q,i)=>{q.userData={...g.userData,bay:at[i]};return q});
}
export function extendColliders(list){
  const all=list.flatMap(b=>placements(b.x,b.z).map(dz=>({...b,z:b.z+dz})));
  list.length=0;list.push(...all);
}
// Loose triangles, such as the leaves of the palms, follow their own pots.
export function extendLeaves(g){
  const names=Object.keys(g.attributes),src=g.index?g.toNonIndexed():g,p=src.attributes.position,out=Object.fromEntries(names.map(n=>[n,[]]));
  for(let i=0;i<p.count;i+=3){
    const x=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,z=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
    for(const dz of placements(x,z))for(const n of names){const a=src.attributes[n],s=a.itemSize;for(let v=i;v<i+3;v++)for(let c=0;c<s;c++)out[n].push(a.array[v*s+c]+(n==='position'&&c===2?dz:0))}
  }
  const r=new T.BufferGeometry();for(const n of names)r.setAttribute(n,new T.Float32BufferAttribute(out[n],src.attributes[n].itemSize));return r;
}
// The same stone, laid on. The marble repeats every four diagonal slabs.
export const floorShift=`float laid(float z){
  if(z>${(CUT+LENGTH).toFixed(1)})return z-${LENGTH.toFixed(1)};
  if(z>${CUT.toFixed(1)})return ${CUT.toFixed(1)}-5.9397+mod((z-${CUT.toFixed(1)})*.98995,5.9397);
  return z;}`;
const rugs=[[-9.33,-1.91],[5.91,13.33]];
export const surface=(x,z)=>Math.abs(x)<1.72&&(z>13.5&&z<37.4||rugs.some(([a,b])=>z>a&&z<b))?'carpet':'marble';
