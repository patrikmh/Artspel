// Greenwich Village, true to scale. Every corner stands where it stands in the
// world: the positions are read off the geocoded street photographs that Percy
// Sperr and others took here between 1920 and 1940. One unit is one metre, x
// runs east and z runs south. Nothing in this file knows about graphics.
const {sin,cos,abs,min,max,hypot,atan2,PI}=Math;
const LAT=40.7336,LON=-74.0014;
const at=(lat,lon)=>[(lon-LON)*84370,(LAT-lat)*111320];

// Corners. The names say which streets meet.
export const nodes={
  n12:at(40.73722,-74.00065),mulry:at(40.73655,-74.00113),gr12:at(40.73717,-74.00147),grS:at(40.73600,-74.00077),
  wav11:at(40.73642,-74.00197),four11:at(40.73619,-74.00354),west11:at(40.73608,-74.00420),
  perry:at(40.73570,-74.00168),fourP:at(40.73553,-74.00335),westP:at(40.73543,-74.00400),
  wavC:at(40.73513,-74.00158),sevC:at(40.73508,-74.00197),fourC:at(40.73489,-74.00317),westC:at(40.73479,-74.00382),
  sev10:at(40.73434,-74.00240),four10:at(40.73425,-74.00298),west10:at(40.73416,-74.00356),wav10:at(40.73448,-74.00140),east10:at(40.73456,-74.00086),
  chr7:at(40.73361,-74.00278),westX:at(40.73352,-74.00345),chrG:at(40.73379,-74.00143),chrW:at(40.73389,-74.00093),chrGay:at(40.73397,-74.00038),chrE:at(40.73403,-73.99996),
  wavS:at(40.73345,-74.00098),wavGay:at(40.73324,-74.00071),sixW:at(40.73295,-74.00012),
  sevG:at(40.73322,-74.00303),westG:at(40.73310,-74.00352),fourG:at(40.73338,-74.00258),
  washG:at(40.73348,-74.00224),four_B:at(40.73300,-74.00226),washB:at(40.73323,-74.00196),sixWP:at(40.73231,-74.00051),
  sevB:at(40.73234,-74.00353),south7:at(40.73190,-74.00379),
  fourJ:at(40.73231,-74.00167),jonesS:at(40.73212,-74.00222),fourCo:at(40.73180,-74.00118),cornS:at(40.73160,-74.00172),
  six4:at(40.73171,-74.00096),six8:at(40.73350,-73.99970),six3:at(40.73107,-74.00142),sixM:at(40.73058,-74.00172),sixS:at(40.73024,-74.00190),
  mac4:at(40.73104,-73.99960),macN:at(40.73150,-73.99924),mac3:at(40.73043,-74.00012),macM:at(40.72999,-74.00050),macS:at(40.72966,-74.00080),
  sul3:at(40.73005,-73.99938),east4:at(40.73078,-73.99908),minetta:at(40.73024,-74.00103),minS:at(40.73000,-74.00140)
};
// Width between the house fronts, and the width of each sidewalk.
const kinds={avenue:[30,5.7],wide:[20,4.2],street:[16.4,3.5],narrow:[14.4,3.1],lane:[9.8,2.1]};
// [name, kind, corners...]
export const streets=[
  ['7th Avenue','avenue','n12','mulry'],
  ['7th Avenue South','avenue','mulry','perry','sevC','sev10','chr7','sevG','sevB','south7'],
  ['Greenwich Avenue','wide','gr12','mulry','grS'],
  ['West 11th Street','street','west11','four11','wav11','mulry'],
  ['Waverly Place','narrow','wav11','perry','wavC','wav10','chrG'],
  ['Perry Street','street','westP','fourP','perry'],
  ['Charles Street','street','westC','fourC','sevC','wavC'],
  ['West 10th Street','street','west10','four10','sev10','wav10','east10'],
  ['West 4th Street','street','four11','fourP','fourC','four10','chr7','fourG','four_B','fourJ','fourCo','six4','mac4','east4'],
  ['Christopher Street','street','westX','chr7','chrG','chrW','chrGay','chrE'],
  ['Grove Street','street','westG','sevG','fourG','washG','chrG'],
  ['Waverly Place','narrow','chrG','wavS','wavGay','sixW'],
  ['Waverly Place','narrow','chrW','wavS'],
  ['Gay Street','lane','chrGay','wavGay'],
  ['Washington Place','street','washG','washB','sixWP'],
  ['Barrow Street','narrow','sevB','four_B','washB'],
  ['Jones Street','narrow','fourJ','jonesS'],
  ['Cornelia Street','narrow','fourCo','cornS'],
  ['6th Avenue','avenue','six8','sixW','sixWP','six4','six3','sixM','sixS'],
  ['West 3rd Street','street','six3','mac3','sul3'],
  ['MacDougal Street','street','macN','mac4','mac3','macM','macS'],
  ['Minetta Lane','lane','sixM','minetta','macM'],
  ['Minetta Street','lane','minetta','minS']
];
const wrap=a=>atan2(sin(a),cos(a));
export const area=p=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2};
export function inside(p,x,z){
  let q=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])q=!q}return q;
}
export function toSegment(x,z,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,u=l?max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/l)):0;
  return [hypot(x-a[0]-u*dx,z-a[1]-u*dz),u];
}
// The network as single stretches between two corners.
export const edges=[];
for(const [name,kind,...ids] of streets)for(let i=1;i<ids.length;i++){
  const [w,walk]=kinds[kind],a=nodes[ids[i-1]],b=nodes[ids[i]];
  edges.push({name,kind,from:ids[i-1],to:ids[i],a,b,w,walk,len:hypot(b[0]-a[0],b[1]-a[1])});
}
// Walk round every block with the houses on the left hand, and pull the line
// in from the middle of the street. inset(edge) says how far.
function rings(inset){
  const out=new Map();
  edges.forEach((e,i)=>{for(const [f,t,s] of [[e.from,e.to,0],[e.to,e.from,1]]){const a=nodes[f],b=nodes[t];(out.get(f)||out.set(f,[]).get(f)).push({e,i,s,f,t,ang:atan2(b[1]-a[1],b[0]-a[0])})}});
  for(const l of out.values())l.sort((p,q)=>p.ang-q.ang);
  const seen=new Set(),faces=[],id=h=>h.i*2+h.s;
  for(const list of out.values())for(const start of list){
    if(seen.has(id(start)))continue;const loop=[];let h=start;
    do{seen.add(id(h));loop.push(h);const l=out.get(h.t),back=l.findIndex(q=>q.i===h.i&&q.s!==h.s);h=l[(back+1)%l.length]}while(id(h)!==id(start));
    faces.push(loop);
  }
  return faces.map(loop=>{
    const n=loop.length,line=loop.map(h=>{
      const a=nodes[h.f],b=nodes[h.t],l=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,d=inset(h.e);
      // With this turning order the block lies on the left of the walk.
      return {h,ux,uz,x:a[0]+uz*d,z:a[1]-ux*d,x2:b[0]+uz*d,z2:b[1]-ux*d};
    });
    const pts=[],tag=[];
    for(let i=0;i<n;i++){
      const p=line[i],q=line[(i+1)%n],cross=p.ux*q.uz-p.uz*q.ux,dot=p.ux*q.ux+p.uz*q.uz;
      if(dot<-.995&&p.h.i===q.h.i){pts.push([p.x2,p.z2],[q.x,q.z]);tag.push([p.h,null],[null,q.h])}
      else if(abs(cross)<.09){pts.push([(p.x2+q.x)/2,(p.z2+q.z)/2]);tag.push([p.h,q.h])}
      else{const t=((q.x-p.x)*q.uz-(q.z-p.z)*q.ux)/cross;pts.push([p.x+p.ux*t,p.z+p.uz*t]);tag.push([p.h,q.h])}
    }
    // side i runs from point i-1 to point i and belongs to line i.
    const sides=pts.map((b,i)=>{const a=pts[(i+pts.length-1)%pts.length],h=tag[i][0];return {a,b,edge:h?h.e:null,len:hypot(b[0]-a[0],b[1]-a[1])}});
    return {loop,pts,sides,area:area(pts)};
  });
}
const lines=rings(e=>e.w/2),curbs=rings(e=>e.w/2-e.walk);
const outer=lines.reduce((m,f,i)=>abs(f.area)>abs(lines[m].area)?i:m,0);
// blocks: the house line. walks: the kerb of the same block.
export const blocks=lines.map((f,i)=>({id:i,pts:f.pts,sides:f.sides,kerb:curbs[i].pts,kerbSides:curbs[i].sides,outer:i===outer,area:abs(f.area)}));
export const bounds=(()=>{const v=Object.values(nodes),p=30;return {x0:min(...v.map(q=>q[0]))-p,x1:max(...v.map(q=>q[0]))+p,z0:min(...v.map(q=>q[1]))-p,z1:max(...v.map(q=>q[1]))+p}})();
// Streets that go on beyond the story are closed with a barrier here.
export const ends=Object.entries(nodes).filter(([id])=>edges.filter(e=>e.from===id||e.to===id).length===1).map(([id,p])=>{
  const e=edges.find(e=>e.from===id||e.to===id),q=e.from===id?e.b:e.a,l=e.len;return {id,x:p[0],z:p[1],dx:(p[0]-q[0])/l,dz:(p[1]-q[1])/l,w:e.w,edge:e};
});
// Is this spot in the open? Distance to the nearest house front, negative inside.
export function open(x,z){
  let d=1e9,solid=false;
  for(const b of blocks){
    const inn=inside(b.pts,x,z);if(b.outer?!inn:inn)solid=true;
    for(const s of b.sides){const q=toSegment(x,z,s.a,s.b)[0];if(q<d)d=q}
  }
  return solid?-d:d;
}
// On the road or on the pavement.
export function onRoad(x,z){
  for(const b of blocks){const inn=inside(b.kerb,x,z);if(b.outer?!inn:inn)return false}return true;
}
export const street=(x,z)=>{let best=null,d=1e9;for(const e of edges){const q=toSegment(x,z,e.a,e.b)[0]-e.w/2;if(q<d){d=q;best=e}}return best};
