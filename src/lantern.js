// Inputs are the unmodified yellow strokes, in normalized drawing coordinates.
// Cache the signed area and length of each stroke for both travel directions.
// Searching joins can then work on endpoints without resampling the brush.
export function traceLantern(lines,w,h,target){
 // Only the area enclosing the visible spark can light a lamp. Keep looking
 // after a valid loop elsewhere so an early attempt cannot block a later one.
 function encloses(path){
  if(!target)return true;
  const [x,y]=target;
  let inside=false;
  for(let i=0,j=path.length-1;i<path.length;j=i++){
   const [u,v]=path[j],[a,b]=path[i];
   if((v>y)!==(b>y)&&x<u+(a-u)*(y-v)/(b-v))inside=!inside
  }
  return inside
 }
 const ends=[],joins=[];
 const distance=(a,b)=>Math.hypot((b[0]-a[0])*w,(b[1]-a[1])*h);
 const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
 const strokes=lines.map(line=>{
  const first=line[0],last=line.at(-1);
  ends.push(first,last);joins.push([],[]);
  let left=first[0],right=left,top=first[1],bottom=top,length=0,area=0;
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i];
   left=Math.min(left,b[0]);right=Math.max(right,b[0]);
   top=Math.min(top,b[1]);bottom=Math.max(bottom,b[1]);
   length+=distance(a,b);area+=cross(a,b)
  }
  return {left,right,top,bottom,length,area}
 });
 // Endpoint 2i enters a stroke at its first sample, 2i+1 at its last.
 // A finger can land just beside the previous mark. Prefer closer joins.
 for(let i=0;i<ends.length;i++){
  for(let j=0;j<(i&~1);j++){
   const gap=distance(ends[i],ends[j]);
   if(gap>25)continue;
   joins[i].push({entry:j,gap});joins[j].push({entry:i,gap})
  }
 }
 for(const list of joins)list.sort((a,b)=>a.gap-b.gap);
 const route=[];
 function samples(order){
  const chain=[];
  for(const entry of order){
   const line=lines[entry>>1];
   if(entry&1)for(let i=line.length-1;i>=0;i--)chain.push(line[i]);
   else chain.push(...line)
  }
  return chain
 }
 let best=[],score=-Infinity,remaining,outside=false;
 function visit(entry,used,left=1,right=0,top=1,bottom=0,length=0,area=0,air=0){
  remaining--;
  const i=entry>>1,s=strokes[i],exit=entry^1;
  route.push(entry);
  used|=1<<i;
  left=Math.min(left,s.left);right=Math.max(right,s.right);
  top=Math.min(top,s.top);bottom=Math.max(bottom,s.bottom);
  length+=s.length;area+=entry&1?-s.area:s.area;
  const start=ends[route[0]],end=ends[exit],gap=distance(end,start);
  const x=(right-left)*w,y=(bottom-top)*h,small=Math.min(x,y);
  const surface=Math.abs(area+cross(end,start))*w*h; // twice the enclosed area
  // Prefer a broad arc to a long stray line or repeated passes over one spot.
  const extent=Math.hypot(x,y);
  const value=Math.min(length,extent*2.5)-gap*.77-air+surface/(extent||1);
  if(value>score){best=route.slice();score=value}
  if(small>=13&&gap<Math.max(16,small*.51)&&air+gap<length*.24&&
     surface>.43*x*y&&surface>.018*length*length){
   // Two parallel lines should not make a loop out of empty space.
   // Count the area swept by the unpainted links around the centre.
   const cx=(left+right)/2,cy=(top+bottom)/2;
   let missing=0,previous=end;
   for(const step of route){
    const p=ends[step];
    missing+=Math.abs((previous[0]-cx)*(p[1]-cy)-(previous[1]-cy)*(p[0]-cx));
    previous=ends[step^1]
   }
   if(missing*w*h<surface*.42){
    if(!target||encloses(samples(route)))return true;
    outside=true
   }
  }
  for(const {entry:next,gap:d} of joins[exit]){
   if(!remaining)break;
   if(used&(1<<(next>>1)))continue;
   if(visit(next,used,left,right,top,bottom,length,area+cross(end,ends[next]),air+d))return true
  }
  route.pop();
  return false
 }
 // The palette allows 25 strokes. Cap each start separately so that a
 // dense scribble cannot starve the next attempt or stall a drawing frame.
 for(let entry=0;entry<ends.length;entry++){
  remaining=48;
  if(visit(entry,0))return {shape:samples(route),chain:[]}
 }
 return {shape:null,chain:samples(best),...(outside?{outside:true}:{})}
}
