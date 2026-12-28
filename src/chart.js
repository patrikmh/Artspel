import {stars} from './starMap.js';
import {study,route,glow,pull} from './crows.js';

// Keep the vertical offset inside the painted rebate. The very top stars
// need enough room for a finger to land without leaving the canvas.
const points=stars.map(([x,y])=>[20+x*.5,32+y*.5]);
const patterns=[
 {ink:2,turn:0,colour:'#6bbdd8',nodes:[3,4,6,3]},
 {ink:0,turn:1,colour:'#ffcb41',nodes:[0,5,1,2]},
 {ink:4,turn:2,colour:'#79bd80',nodes:[8,9,7,10]}
];
const {hypot,min,max,cos,sin,PI}=Math;
const length=([x,y],[u,v])=>hypot(x-u,y-v);
const edges=patterns.flatMap(({ink,nodes})=>nodes.slice(1).map((b,i)=>({a:nodes[i],b,ink})));
const connects=(e,i,j)=>e.a===i&&e.b===j||e.a===j&&e.b===i;
function nearest(p){
 let found=-1,best=44;
 for(const [i,q] of points.entries()){
  const d=length(p,q);
  if(d<best){best=d;found=i}
 }
 return found
}
// A constellation can be made from one stroke, individual edges in any
// order or separate swipes joined partway along an edge. A turn at a
// different star or a large detour breaks the current segment only.
const recognise=study(lines=>{
 const used=new Set();
 let start=-1,tail,ink,travel=0,between=[],wrong=false;
 for(const l of lines){
  const stroke=route(l.map(([x,y])=>[1000*x,600*y]));
  if(ink!==l[0][2]||!tail||length(tail,stroke.at(0))>48)start=-1;
  ink=l[0][2];tail=stroke.at(stroke.length);wrong=false;
  const n=min(1500,Math.ceil(stroke.length/8));
  for(let i=0;i<=n;i++){
   const p=stroke.at(stroke.length*i/(n||1)),j=nearest(p);
   if(j===-1){
    if(start>=0){between.push(p);travel+=stroke.length/n}
    continue
   }
   if(start!==-1&&j!==start){
    const edge=edges.find(e=>connects(e,start,j));
    if(edge){
     const [x,y]=points[start],[u,v]=points[j],d=hypot(u-x,v-y);
     const steady=travel<1.6*d&&between.every(([a,b])=>Math.abs((a-x)*(v-y)-(b-y)*(u-x))<d*56);
     if(steady&&edge.ink===ink){used.add(edge);wrong=false}
     else if(steady)wrong=true
    }
   }
   start=j;between=[];travel=0
  }
 }
 const next=edges.find(e=>!used.has(e));
 return {used,kind:next?undefined:'ink',ink:next?.ink,partial:used.size>0,
  error:wrong?'Stjärnorna hör ihop. Se efter vilken färg skissen har.':
   used.size?used.size+' av 9 förbindelser lyser. Du får lyfta penseln vid varje stjärna.':
    'Se på kompasspilarna. Hur skulle bilden se ut om alla pekade mot norr?'}
});
function example(){
 return patterns.map(({ink,nodes})=>nodes.slice(1).flatMap((id,k)=>{
  const [x,y]=points[nodes[k]],[u,v]=points[id];
  return Array.from({length:17},(_,i)=>[(x+(u-x)*i/16)/1000,(y+(v-y)*i/16)/600,ink])
 }))
}
function dot(g,x,y,r,c){
 g.beginPath();g.arc(x,y,r,0,2*PI);g.fillStyle=c;g.fill()
}
// The three brass slides sit at different angles. A tiny compass on
// each one (including the upright example) gives a visual unit of rotation.
function compass(g,x,y,turn){
 dot(g,x,y,22,'#bb8749');dot(g,x,y,19,'#122440');
 const a=(turn-1)*PI/2,u=cos(a),v=sin(a);
 g.beginPath();g.moveTo(x+18*u,y+18*v);
 g.lineTo(x-9*u-10*v,y-9*v+10*u);g.lineTo(x-4*u,y-4*v);
 g.lineTo(x-9*u+10*v,y-9*v-10*u);g.closePath();g.fillStyle='#ffdf84';g.fill()
}
function swatch(g,{nodes,colour,turn},x,used){
 const rot=turn*PI/2;
 const coords=nodes.map(i=>{
  const [u,v]=points[i];
  return [u*cos(rot)-v*sin(rot),u*sin(rot)+v*cos(rot)]
 });
 const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]);
 const w=max(...xs)-min(...xs),h=max(...ys)-min(...ys);
 const k=min(124/w,99/h);
 compass(g,x,413,turn);
 const map=([a,b])=>[x+(a-min(...xs)-w/2)*k,501+(b-min(...ys)-h/2)*k];
 for(let i=1;i<nodes.length;i++){
  const [a,b]=map(coords[i-1]),[u,v]=map(coords[i]);
  const lit=[...used].some(e=>connects(e,nodes[i-1],nodes[i]));
  pull(g,a,b,u-a,v-b,lit?15:10,lit?'#fffbd9':colour,2)
 }
 for(const p of coords){
  const [a,b]=map(p);dot(g,a,b,12,colour);dot(g,a-1,b-2,5,'#fffadb')
 }
}
function draw(g,paths,night,frame){
 const {used,kind}=recognise(paths);
 const t=frame&&!frame.reduced?frame.time:0;
 g.fillStyle='#122647';g.fillRect(0,0,1000,600);
 if(night)g.drawImage(night,0,0,night.width,night.height*552/760,20,32,960,552);
 g.strokeStyle='#c79152';g.lineWidth=2;g.strokeRect(13,25,974,565);
 const touched=new Set();
 for(const {a,b} of used){touched.add(a);touched.add(b)}
 for(const [i,[x,y]] of points.entries()){
  const active=touched.has(i),r=(active?21:10)+2*cos(t*2+i);
  glow(g,x,y,2*r,'#fff4bfaa');
  if(active)for(let k=0;k<8;k++){
   const a=k*PI/4+t*.16;
   pull(g,x,y,1.56*r*cos(a),1.56*r*sin(a),6,'#ffe49c',1)
  }
  dot(g,x,y,r*.54,'#fffbd6')
 }
 g.save();
 g.translate(0,kind?6:0);
 for(let i=0;i<88;i++){
  const y=357+2.48*i;
  pull(g,420+7*sin(i*3),y,547+10*cos(i),3*sin(2*i),11,'#081b35',1)
 }
 g.fillStyle='#0a1e38';g.fillRect(434,369,513,194);
 g.strokeStyle='#dca660';g.lineWidth=2;g.strokeRect(441,374,499,182);
 for(const x of [607,773])pull(g,x,387,0,158,3,'#93794d');
 for(const [i,pattern] of patterns.entries())swatch(g,pattern,524+166*i,used);
 g.restore()
}
export const chart={
 place:'Observatoriet · Elva ljus',prompt:'Hitta tre bilder bland stjärnorna',
 ink:2,colors:[0,2,4],give:'skicka ljuset till fönstret',ok:'Alla elva lyser',
 observation:'Tre små skisser i locket. Bara den första ligger rättvänd.',
 idea:'Pilarna visar norr. Vänd skisserna i tanken så att alla pilar pekar uppåt.',
 how:'Följ skissernas färger. Blått ligger till vänster om månen. Vrid gult ett kvarts varv åt vänster och grönt ett halvt varv.',
 exampleHere(lines){
  const {used}=recognise(lines);
  // Only uncover the next unfinished drawing. Match either stroke order.
  for(const [i,line] of example().entries()){
   const strokes=[0,1,2].filter(j=>!used.has(edges[i*3+j])).map(j=>line.slice(j*17,(j+1)*17));
   if(strokes.length)return strokes
  }
  return []
 },
 example,draw,check:lines=>{
  const {kind,error,ink,partial}=recognise(lines);
  return kind?{kind}:{error,ink,partial}
 }
};
