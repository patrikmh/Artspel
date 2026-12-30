import {flock,flying} from './crossing.js';
// The three studies can be played in any order, even before the first
// conversation. Their rewards are three depths of one last picture.
export const studies=['lake','obelisk','palace','iris'];
export const coastStudies=[...studies,'sails'];
export const studyPlaces={
 sails:[29.6,27.7,'Follow the butterflies',3.65],
 lake:[-34,12.6,'Watch the swans',3.65],
 obelisk:[32,14,'Catch the sun',3.75],
 palace:[6,31.8,'Try the drawers',3.66],
 iris:[-30,31,'Look through the egg',3.66]
};
export const studyNames={sails:'The Butterfly Ship',lake:'Swan Lake',obelisk:'The Sun Bearer',palace:'The Palace of Memory',iris:'The Broken Egg'};
export const prizes=['pond','tall','palace','awakened'];
const n=(v,last,def=0)=>Number.isInteger(v)&&v>=0&&v<=last?v:def;
export const fragments=q=>Number(!!q.pond)+Number(!!q.tall)+Number(!!q.palace);
export const completed=(q,id)=>id==='sails'?!!q.sailed:!!q[prizes[studies.indexOf(id)]];
export function horizon(q){
 return q.necks[0]===2&&q.necks[1]===1&&q.necks[2]===0
}
export function readMirages(q={}){
 const r={...flock(q?.track),
  necks:[0,1,2].map(i=>n(q?.necks?.[i],2,2)),
  stride:n(q?.stride,3),noon:n(q?.noon,2),fixed:q?.fixed===true,drawers:n(q?.drawers,7),
  gaze:n(q?.gaze,6,1),level:n(q?.level,2)
 };
 r.pond=horizon(r);r.tall=r.stride===2&&r.noon===1;
 r.palace=r.drawers===4;
 r.awakened=q?.awakened===true&&fragments(r)===3&&aligned(r);
 return r
}
export function aligned(q){return q.gaze===3&&q.level===1}
export const canSlide=(mask,i)=>(mask&((1<<i)-1))===((1<<i)>>1);
export function changeStudy(q,id,i,lift=0){
 if(completed(q,id)||!Number.isInteger(i)||i<0||i>2)return false;
 if(id==='sails'){
   if(i===2||flying(q.wire,i===0)===undefined)return false;
   Object.assign(q,flock(q.track+(i===0?'b':'g')))
 }else if(id==='lake'){
   // The eddy reaches the neighbours, never across the whole lake.
   q.necks=q.necks.map((v,j)=>Math.abs(i-j)<=1?(v+1)%3:v);
   q.pond=horizon(q)
 }else if(id==='obelisk'){
   if(i===2)q.fixed=!q.fixed;
   else{
     const d=i===0?-1:1;
     const height=q.stride+d;
     if(height<0||height>3)return false;
     q.stride=height;
     if(!q.fixed)q.noon=(q.noon+d+3)%3
   }
   q.tall=q.stride===2&&q.noon===1;
 }else if(id==='palace'){
   // The catch above the lowest drawer can only engage if it rests
   // directly on the next handle. This is the Chinese rings rule.
   const bit=1<<i;
   if(!canSlide(q.drawers,i))return false;
   q.drawers^=bit;q.palace=q.drawers===4
 }else if(id==='iris'&&fragments(q)===3){
   if(i===2){
     const y=lift?q.level+lift:(q.level+1)%3;
     if(y<0||y>2||!Number.isInteger(y))return false;
     q.level=y
   }
   else{
     const x=q.gaze+(i?1:-1);
     if(x<0||x>6)return false;
     q.gaze=x
   }
 }else return false;
 return true
}
export function focusEye(q){
 if(fragments(q)===3&&aligned(q)&&!q.awakened){q.awakened=true;return true}
 return false
}
export function nextStudy(q){return studies.find(id=>!completed(q,id))||'gate'}
export const legend={
 sails:'Change sides. Fly one step forward, or over a butterfly of the opposite colour.',
 lake:'One swan must sleep. The other two must watch over it.',
 obelisk:'Let the spire pierce the sun. Drag the elephant up or down. Touch the sun to stop it.',
 palace:'Only the star’s drawer should be open. The locks are always further down.',
 iris:'Swipe sideways and up or down until the eye is whole. Stop there.'
};
export const prizeText={
 sails:'The ship lifts. In the sand its shadow stays behind as an anchor.',
 lake:'Three elephants wake in the water. You have found the eye’s reflection.',
 obelisk:'A hole in the sun. Now there is light for a pupil.',
 palace:'A memory comes loose from the stone. The eye has been given an eyelid.',
 iris:'Two cups. One single shadow. Go back to the portrait.'
};
