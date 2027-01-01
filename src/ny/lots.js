import {blocks,area,open} from './plan.js';
import {dice} from './mason.js';
// Who stands where. Every house line is cut into lots the way the Village was
// cut: narrow brick houses with stoops in the side streets, tenements over
// shops where people come to buy, and along Seventh Avenue South, which was
// ploughed through the middle of it all in 1914, one-storey shops, gas pumps
// and the bare flanks of houses that lost their neighbour.
const {max,min,abs,hypot,floor,round}=Math;
const quiet=['Perry Street','Charles Street','West 11th Street','Waverly Place','Gay Street','Barrow Street','Washington Place','Minetta Lane','Minetta Street','West 10th Street','Grove Street'];
const busy=['West 4th Street','Christopher Street','West 3rd Street','MacDougal Street','Jones Street','Cornelia Street','Greenwich Avenue'];
export const PARK=9,SQUARE=14,ISLANDS=[3,10];
// The houses the story needs: [id, block, street, how far along the front 0–1, width, what].
export const landmarks=[
  {id:'vanguard',block:1,street:'7th Avenue South',u:.50,w:11,kind:'club',floors:3,brick:0,tint:0x9a8f88},
  {id:'smalls',block:6,street:'West 10th Street',u:.46,w:8.2,kind:'club',floors:5,brick:1,tint:0xb5a79c},
  {id:'bluenote',block:16,street:'West 3rd Street',u:.46,w:12,kind:'club',floors:3,brick:4,tint:0x8f98a8},
  {id:'cafe',block:15,street:'Barrow Street',u:.5,w:12,kind:'club',floors:5,brick:0,tint:0xa99a8c},
  {id:'cigars',block:0,street:'Christopher Street',at:[-128,14],w:9,kind:'taxpayer',shop:7,name:'CIGARS'},
  {id:'theatre',block:0,street:'6th Avenue',at:[-22,268],w:24,kind:'theatre',name:'WAVERLY'},
  {id:'loew',block:0,street:'7th Avenue',at:[29,-372],w:34,kind:'theatre',name:'SHERIDAN'},
  {id:'hospital',block:0,street:'7th Avenue',at:[73,-372],w:60,kind:'loft',floors:10,brick:0,tint:0xb09a88},
  {id:'garage',block:4,street:'7th Avenue South',u:.42,w:19,kind:'gas'},
  {id:'garage2',block:11,street:'7th Avenue South',u:.72,w:17,kind:'gas'}
];
// Shops: [cell in the window atlas, what it is, sign].
export const trades=['grocer','bakery','bar','books','hats','drugs','records','closed','deli','shoes','dresses','laundry','pawn','florist','lunch','barber','paints','toys','butcher','liquor'];
const usual=[0,1,2,3,4,5,8,9,10,11,14,15,18,19,7,2,0,11];

function kindOf(street,r,block){
  const q=r();
  if(street==='7th Avenue South')return q<.42?'taxpayer':q<.80?'tenement':q<.90?'loft':'flank';
  if(street==='6th Avenue')return q<.22?'taxpayer':q<.72?'tenement':'loft';
  if(street==='7th Avenue')return q<.3?'taxpayer':q<.6?'tenement':'loft';
  if(busy.includes(street))return q<.60?'tenement':q<.90?'shophouse':'taxpayer';
  return q<.72?'row':q<.92?'tenement':'shophouse';
}
const bricks=[0,1,0,2,1,0,2,1,3],tints=[0xb9b2a8,0xd2a88e,0x8c8683,0xc6beb2,0xb49a72,0xdcccaa,0x8f9a98,0xbf8a78,0xa6a6b2,0xe0c49a,0x9c8c7e],coats=[0xd6cebb,0xa6aea2,0xc6a878,0x9c6252,0x8896a6,0xdedac8,0xb8a48a];
export function describe(kind,street,r,width){
  const seed=floor(r()*255),b=floor(r()*bricks.length);
  const q={kind,street,seed,brick:bricks[b],tint:tints[floor(r()*tints.length)],trim:[0x9c948a,0x4f5a52,0x8a8378,0x5a4a40,0xb0a898,0x3f4a4c][floor(r()*6)],lintel:floor(r()*3),cornice:floor(r()*3),fh:3.05+.25*r(),muntins:r()<.35};
  if(q.brick===2)q.tint=coats[seed%7];
  if(kind==='row'){q.floors=r()<.62?3:4;q.ground=1.35+.35*r();q.stoop=r()<.5?-1:1;q.bays=width<6.2?2:3;q.fh=3.1;if(r()<.22)q.brick=3;q.dormer=r()<.25}
  else if(kind==='shophouse'){q.floors=r()<.6?3:4;q.ground=3.5;q.bays=max(2,round(width/2.35));q.shop=usual[floor(r()*usual.length)]}
  else if(kind==='tenement'){q.floors=r()<.55?5:6;q.ground=busy.includes(street)||street.includes('Avenue')||r()<.3?3.7:3.3;q.bays=max(3,round(width/2.15));q.shop=q.ground>3.5?usual[floor(r()*usual.length)]:-1;q.escape=r()<.82}
  else if(kind==='taxpayer'){q.floors=r()<.65?1:2;q.ground=3.9;q.bays=max(2,round(width/3));q.shop=usual[floor(r()*usual.length)];q.board=r()<.4}
  else if(kind==='loft'){q.floors=6+floor(r()*4);q.ground=4.3;q.fh=3.6;q.bays=max(2,round(width/3.6));q.shop=usual[floor(r()*usual.length)];q.wide=true}
  else if(kind==='tower'){q.floors=13+floor(r()*4);q.ground=4.4;q.fh=3.0;q.bays=max(4,round(width/2.6));q.shop=r()<.5?usual[floor(r()*usual.length)]:-1;q.brick=r()<.5?1:0;q.tint=0xc9b7a0}
  else if(kind==='flank'){q.floors=5;q.ground=3.4;q.bays=1;q.shop=-1}
  else if(kind==='theatre'){q.floors=3;q.ground=4.6;q.fh=4;q.bays=1;q.shop=-1;q.brick=4;q.tint=0xcfc6b4}
  else if(kind==='gas'){q.floors=1;q.ground=3.4;q.bays=2;q.shop=-1}
  else if(kind==='club'){q.ground=3.7;q.bays=max(3,round(width/2.6));q.shop=-1}
  q.height=()=>q.ground+q.floors*q.fh-(q.shop===undefined&&kind!=='row'?0:0);
  return q;
}
// Height of the wall, up to the cornice.
export const tall=h=>h.kind==='row'?h.ground+h.floors*h.fh:h.ground+(h.floors-1)*h.fh+(h.kind==='taxpayer'?.9:.5);

export const houses=[];
const sideInfo=(b,s)=>{const l=s.len,t=[(s.b[0]-s.a[0])/l,(s.b[1]-s.a[1])/l];return {t,n:[-t[1],t[0]]}};
for(const b of blocks){
  if(b.id===PARK||b.id===SQUARE||ISLANDS.includes(b.id))continue;
  const n=b.sides.length,r=dice(b.id*97+13),info=b.sides.map(s=>sideInfo(b,s));
  // Which corners stick out into the street, and what stands on them.
  const corner=b.sides.map((s,i)=>{const q=b.sides[(i+1)%n],A=info[i].t,B=info[(i+1)%n].t,turn=A[0]*B[1]-A[1]*B[0];return s.edge&&q.edge&&turn<-.17});
  const spec=corner.map((c,i)=>{
    if(!c)return null;const s=b.sides[i],q=b.sides[(i+1)%n],street=s.edge.w>q.edge.w?s.edge.name:q.edge.name;
    let kind=kindOf(street,r,b.id);if(kind==='row'||kind==='flank')kind=r()<.5?'tenement':'shophouse';
    if(b.id===7&&s.edge.name==='Christopher Street'&&q.edge.name==='Waverly Place'||b.id===13&&s.edge.name==='Washington Place'&&q.edge.name==='Grove Street'||b.id===13&&q.edge.name==='Washington Place'&&s.edge.name==='Grove Street')kind='tower';
    const h=describe(kind,street,r,9);h.corner=true;if(b.id===12){Object.assign(h,{kind:'dispensary',floors:3,ground:3.6,fh:3.3,brick:0,tint:0xb09c90,shop:-1,bays:4,escape:false})}return h;
  });
  for(let i=0;i<n;i++){
    const s=b.sides[i];if(!s.edge||s.len<2.5)continue;const {t,n:out}=info[i],prev=(i+n-1)%n,left=corner[prev]?spec[prev]:null,right=corner[i]?spec[i]:null;
    // What the story needs gets its place first, the rest fills up around it.
    const L=landmarks.filter(q=>q.block===b.id&&q.street===s.edge.name&&!q.placed&&(q.at?hypot(...[0,1].map(k=>s.a[k]+t[k]*max(0,min(s.len,(q.at[0]-s.a[0])*t[0]+(q.at[1]-s.a[1])*t[1]))-q.at[k]))<22:true));
    const room=L.reduce((q,k)=>q+min(k.w,s.len*.6),0);
    const reach=h=>h.kind==='tower'?22:h.kind==='loft'?15:9.5;let wl=left?min(reach(left),(s.len-room)*.5):0,wr=right?min(reach(right),(s.len-room)*.5):0;if(wl&&wr&&!room&&s.len-wl-wr<5.5){const k=s.len/(wl+wr);wl*=k;wr*=k}
    const put=(u0,u1,h,extra={})=>{const g={...h,block:b.id,side:i,u0,u1,w:u1-u0,x:s.a[0]+t[0]*u0,z:s.a[1]+t[1]*u0,t,n:out,ends:[false,false],...extra};g.bays=max(1,h.bays&&!h.corner?h.bays:round(g.w/(h.wide?3.6:h.kind==='tower'?2.6:2.25)));g.H=tall(g);houses.push(g);return g};
    if(wl)put(0,wl,left,{ends:[true,false],half:0});if(wr)put(s.len-wr,s.len,right,{ends:[false,true],half:1});
    const taken=L.map(q=>{q.placed=true;const c=q.at?(q.at[0]-s.a[0])*t[0]+(q.at[1]-s.a[1])*t[1]:q.u*s.len,w=min(q.w,s.len-wl-wr);const u0=max(wl,min(s.len-wr-w,c-w/2));const h={...describe(q.kind,s.edge.name,r,w),...Object.fromEntries(Object.entries(q).filter(([k])=>['floors','brick','tint','shop','name'].includes(k))),id:q.id};put(u0,u0+w,h,{id:q.id});return [u0,u0+w]}).sort((p,q)=>p[0]-q[0]);
    let u=wl;const stops=[...taken,[s.len-wr,s.len]];
    for(const [a,e] of stops){
      while(a-u>.6){
        let kind=kindOf(s.edge.name,r,b.id);const want={row:6.2+1.4*r(),shophouse:6.4+1.6*r(),tenement:7.6+2.2*r(),taxpayer:8+6*r(),loft:14+6*r(),flank:7+3*r()}[kind];let w=min(want,a-u);if(a-u-w<4.6)w=a-u;
        if(w<5){kind='shophouse'}else if(w<7.4&&kind!=='row')kind='shophouse';if(kind==='loft'&&w<11)kind='tenement';
        put(u,u+w,describe(kind,s.edge.name,r,w));u+=w;
      }
      u=max(u,e);
    }
  }
}
// How deep a house goes before it meets the one behind it.
for(const h of houses){const b=blocks[h.block];h.deep=b.outer?13:min(13,b.area/b.sides.reduce((q,s)=>q+s.len,0)*1.25);h.deep=max(3,h.deep);
  // On a corner that is not square the back of a house must not stand in the other street.
  h.back=[0,h.w].map((u,s)=>{if(!h.ends[s])return h.deep;for(let w=.4;w<=h.deep;w+=.4)if(open(h.x+h.t[0]*u-h.n[0]*w,h.z+h.t[1]*u-h.n[1]*w)>.12)return w-.4;return h.deep})}
// Who has a lower neighbour, and on which side a bare wall can be seen.
for(let i=0;i<houses.length;i++){const h=houses[i],p=houses[i-1],n=houses[i+1],by=q=>q&&q.block===h.block&&q.side===h.side?q.H:null,l=[p,n].map(q=>by(q));h.beside=[l[0]===null||abs(p.u1-h.u0)>.3?null:l[0],l[1]===null||abs(n.u0-h.u1)>.3?null:l[1]]}
export const find=id=>houses.find(h=>h.id===id);
