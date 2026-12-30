// Recognition takes place in the same 1000 × 600 paper space as the paint.
// Never count pointer events. A quick flick, a pencil and a slow finger
// should get the same answer, including when a stroke is done in pieces.
import {study,trails,route} from './crows.js';
import {millScene,wellScene,letterScene,dawnScene} from './nightPaper.js';

const {sin,cos,hypot,PI,abs,min,max}=Math;
const distance=([x,y],[u,v])=>hypot(u-x,v-y);
const sample=(fn,colour,n=52)=>Array.from({length:n+1},(_,i)=>{
 const [x,y]=fn(i/n);
 return [x/1000,y/600,colour]
});
function report(state){
 if(state.kind)return {kind:state.kind,...(state.vision?{vision:state.vision}:{})};
 return {error:state.error,ink:state.ink,partial:!!state.partial}
}
// Follow the player's polyline, including between widely spaced samples.
// Compare with a *region* around the gesture, not a tracing stencil.
function through(paths,colours,from,to,allowed,reverse=true,radius=58){
 const directions=reverse?[paths,paths.slice().reverse().map(l=>l.slice().reverse())]:[paths];
 let tried=false;
 for(const set of directions){
  for(const path of trails(set,colours,from)){
   if(distance(path[0],from)>radius)continue;
   tried=true;
   const curve=route(path);
   if(curve.length>1820||distance(path.at(-1),to)>radius)continue;
   let ok=true;
   for(let d=0;d<curve.length;d+=8)if(!allowed(curve.at(d))){ok=false;break}
   if(ok&&allowed(path.at(-1)))return {done:true,tried}
  }
 }
 return {done:false,tried}
}

// A single intact sail sets the handedness of all four. Drag the free edge
// out past the spar, on the same side as the model, in any order.
const hub=[500,296];
function sailPoint(i,r,w){
 const a=-.98+i*PI/2;
 return [hub[0]+r*cos(a)-w*sin(a),hub[1]+r*sin(a)+w*cos(a)]
}
function sail(i,t){return sailPoint(i,56+t*216,9+69*t+22*sin(PI*t))}
const readMill=study(paths=>{
 const cloth=[true];
 let straight=false;
 for(let i=1;i<=3;i++){
  const [u,v]=sailPoint(i,1,0),x=u-hub[0],y=v-hub[1];
  const ok=through(paths,[1],sail(i,0),sail(i,1),([a,b])=>{
   const dx=a-hub[0],dy=b-hub[1],t=x*dx+y*dy,w=x*dy-y*dx;
   return t>=-12&&t<=343&&w>=-36&&w<=155&&(t<148||t>227||w>14)
  });
  cloth.push(ok.done);
  if(!ok.done&&ok.tried)straight=true
 }
 const n=cloth.filter(Boolean).length;
 if(n===4)return {kind:'ink',cloth};
 const error=straight?'Follow the edge of the canvas, a little to the side of the wood.':
  n>1?n+' of 4 sails catch the wind. The same side of every arm.':'Fix mother-of-pearl between the brass buttons. On which side of the wood is the whole sail?';
 return {cloth,error,partial:n>1,ink:1}
});
export const mill={
 place:'The windmill · The sailcloth',prompt:'Make all four arms carry',
 ink:1,colors:[1],give:'set the mill turning',ok:'The wind takes the sails',
 how:'Paint in mother-of-pearl between the two buttons on each bare arm. You can go straight, or let the edge curve as it does on the whole sail.',
 example:()=>[1,2,3].map(i=>sample(t=>sail(i,t),1)),
 check:paths=>report(readMill(paths)),
 draw:(g,paths,night,frame)=>millScene(g,readMill(paths),frame,sailPoint)
};

// Thread the well rope over the spindle; the handle then rises. Pour from
// its *new* position. A blue stroke made earlier cannot carry the water.
const handle=[287,481],counter=[624,308],lip=[351,296],jug=[792,418];
const rope=t=>t<.42?[287,(1-t/.42)*481+t/.42*154]:t<.71?
 [455-168*cos(PI*(t-.42)/.29),154-78*sin(PI*(t-.42)/.29)]:[623,154+(t-.71)/.29*154];
const pour=t=>[351+441*t,296+122*t-135*sin(PI*t)];
const readWell=study(paths=>{
 const ropePaths=[];
 let lifted=-1,tried=false;
 for(const [i,l] of paths.entries()){
  if(l[0][2]!==5)continue;
  ropePaths.push(l);
  const a=through(ropePaths,[5],handle,counter,([x,y])=>{
   if(x<204||x>708||y<7)return false;
   if(x<367)return true;
   if(x>547)return y<390;
   return y<138
  },true,67);
  tried||=a.tried;
  if(a.done){lifted=i;break}
 }
 if(lifted<0)return {error:tried?'The rope must run over the pulley without cutting through the wood.':'One end tied to the bucket. The other to the weight.',ink:5};
 const stream=through(paths.slice(lifted+1),[2,3],lip,jug,([x,y])=>{
  const t=(x-lip[0])/(jug[0]-lip[0]);
  return t>-.17&&t<1.17&&y>65&&y<494&&(t<.15||t>.69||y<278)
 },false,72);
 if(stream.done)return {kind:'ink',lifted:true,poured:true,ropeEnd:lifted};
 return {lifted:true,ropeEnd:lifted,partial:true,ink:2,error:stream.tried?'Lift the arc of water over the edge and end in the mouth of the jug.':'The bucket is up. How does the water reach the jug?'}
});
export const well={
 place:'The well · The jug',prompt:'Fetch water for the woman',
 ink:5,colors:[5,2,3],give:'fill the jug',ok:'A whole sky in a jug',
 how:'Draw burnt sienna from the bucket’s handle over the pulley to the weight. Then paint a blue arc from the lifted bucket to the jug.',
 example:()=>[sample(rope,5,92),sample(pour,2)],
 check:paths=>report(readWell(paths)),
 // Reel the painted rope around the pulley without changing saved gestures.
 // Hit testing for the palette knife uses this exact same projection.
 project(lines,paths){
  const state=readWell(paths);
  if(!state.lifted)return lines;
  return lines.map((line,i)=>i>state.ropeEnd||paths[i]?.[0][2]!==5?line:line.map(([x,y,...rest])=>{
   const dx=x*1000,dy=y*600;
   if(dy<=154||dx>415)return [x,y,...rest];
   const k=min(1,(dy-154)/(handle[1]-154));
   return [(dx+(287-dx)*k)/1000,(154+(dy-154)*86/327)/600,...rest]
  }))
 },
 draw:(g,paths,night,frame)=>wellScene(g,readWell(paths),frame)
};

// The envelope is an Euler trail drawn in light. A fold accepts either
// direction, but no fold twice. The crossing is not a station. Stopping at
// a stud is allowed, and a fresh attempt elsewhere starts a new route.
const seals=[[231,478],[231,226],[500,76],[769,226],[769,478]];
const folds=[[0,1],[1,2],[2,3],[3,4],[4,0],[1,3],[0,3],[1,4]];
const edge=(a,b)=>folds.findIndex(([i,j])=>i===a&&j===b||i===b&&j===a);
const routeOrder=[0,1,2,3,1,4,0,3,4];
function letterExample(){
 const a=[];
 for(let i=1;i<routeOrder.length;i++){
  const [x,y]=seals[routeOrder[i-1]],[u,v]=seals[routeOrder[i]];
  a.push(...sample(t=>[x+t*(u-x),y+t*(v-y)],0,16))
 }
 return [a]
}
const readLetter=study(paths=>{
 let last=-1,used=new Set(),error='',track=[];
 const reset=i=>{last=i;used=new Set();error='';track=[]};
 for(const l of paths){
  if(l[0][2]!==0)continue;
  const r=route(l.map(([x,y])=>[x*1000,y*600]));
  if(last>=0&&distance(r.at(0),seals[last])>64)reset(-1);
  const count=min(1600,Math.ceil(r.length/10));
  for(let i=0;i<=count;i++){
   const p=r.at(r.length*i/(count||1)),next=seals.findIndex(a=>distance(a,p)<53);
   if(next<0){track.push(p);continue}
   if(last<0){reset(next);continue}
   if(next===last){track=[];continue}
   const k=edge(last,next);
   const [x,y]=seals[last],[u,v]=seals[next];
   const off=track.some(([a,b])=>abs((a-x)*(v-y)-(b-y)*(u-x))>72*hypot(u-x,v-y));
   if(k<0||off||used.has(k)){
    error=used.has(k)?'The same fold twice. Undo, or start again at another star.':
      'Stay on one fold all the way to the next star. There is no knot where the lines cross.';
    break
   }
   used.add(k);last=next;track=[];error='';
   if(used.size===folds.length)return {kind:'ink',used,last}
  }
  if(error)last=-1
 }
 return {last,used,error:error||(used.size?
  used.size+' of 8 folds. Go on from the shining star.':'Only two stars have an odd number of folds. Where can a journey begin and end?'),partial:!!used.size}
});
export const letter={
 place:'Letter Hill · To Theo',prompt:'Follow every fold exactly once',
 ink:0,colors:[0],give:'open the letter',ok:'One way through the whole letter',
 how:'Start in a lower corner. Follow the folds in sun yellow without going back over a line. You may lift at the stars.',
 example:letterExample,check:paths=>report(readLetter(paths)),
 draw:(g,paths,night,frame)=>letterScene(g,readLetter(paths),frame,seals,folds)
};

// Vincent fills the negative space left by the second gesture. Keep both
// readings in the sketchbook, even when re-rendered without an animation.
const arc=t=>[350+300*t,302-150*sin(t*PI)];
const stem=t=>[500+44*sin(t*PI),302+t*209];
const reflection=t=>[345+t*310,303+149*sin(t*PI)];
const readDawn=study(paths=>{
 const sky=[];
 let dawn=-1;
 for(const [i,l] of paths.entries()){
  if(l[0][2]!==0)continue;
  sky.push(l);
  if(through(sky,[0],arc(0),arc(1),([x,y])=>x>274&&x<726&&y>55&&y<368&&
   (x<435||x>565||y<220)).done){dawn=i;break}
 }
 if(dawn<0)return {ink:0,error:'Where does the sun rise? Let the gold reach above the horizon between the two lights.'};
 const rest=paths.slice(dawn+1);
 if(through(rest,[4],stem(0),stem(1),([x,y])=>x>369&&x<631&&y>233).done)
   return {kind:'ink',sun:true,vision:'flower'};
 if(through(rest,[2,3],reflection(0),reflection(1),([x,y])=>x>267&&x<729&&y<561&&y>238&&
   (x<430||x>570||y>389)).done)return {kind:'ink',sun:true,vision:'water'};
 return {sun:true,partial:true,error:'The boy lays out green and blue. What can a sun become if it is allowed to grow? Or to be mirrored?'}
});
export const dawn={
 place:'The window · Two hands',prompt:'Give Vincent a morning',ink:0,colors:[0,2,3,4],
 give:'leave the last stroke to Vincent',ok:'The boy goes on from your line',
 how:'A yellow arc above the horizon. Then choose a green stem from the middle down to the earth, or a blue reflection of the arc.',
 example:(ink=4)=>[sample(arc,0),ink===2||ink===3?sample(reflection,ink):sample(stem,4)],
 check:paths=>report(readDawn(paths)),
 draw:(g,paths,night,frame)=>dawnScene(g,readDawn(paths),frame)
};
