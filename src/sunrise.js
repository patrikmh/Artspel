import {sunrise} from './mornings.js';
// The first morning, once, as a film in four pictures: the hill from behind,
// his face, the window in the west, and then the whole valley. Everything is a
// function of the second, so the film can be tested without being shown.
const {sin,cos,min,max,PI}=Math,sat=x=>min(1,max(0,x)),ease=x=>(x=sat(x),x*x*(3-2*x)),mix=(a,b,k)=>a+(b-a)*k;
export const length=27;
// Where the traveller stands: beside him, far enough away to leave him alone.
export const spot=[-.75,16.9,.12];
// second, who, what
export const cues=[[2.7,'Vincent',sunrise[0]],[13.3,'Vincent',sunrise[1]]];
export const card={at:20.2,title:'Morning',text:'He painted the view from his window at least twenty-one times. This one is yours.'};
export const cuts=[0,9.6,15.4,20];
export const shotAt=t=>{let i=0;while(i<cuts.length-1&&t>=cuts[i+1])i++;return i};
// How much of the morning has been painted.
export const light=t=>t<1.1?0:t<cuts[1]?.60*ease((t-1.1)/9.2):.60+.40*ease((t-cuts[1])/4.6);
// What he does with his body, and what it feels like.
export const himself=t=>({turn:ease((t-.2)/3.2),act:t<6.5?'village':'morning',mood:t<1.6?'worry':t<6.4?'awe':t<12.4?'tender':'joy'});
// The boy cannot stand still when it comes.
export const glee=t=>ease((t-cuts[2]-.6)/.8);
export function camera(t,tall,height){
  const i=shotAt(t),u=t-cuts[i],ground=(x,z)=>height(x,z);
  if(i===0){
    // On a narrow screen both of them and the sun have to share a hand’s breadth.
    const k=ease(u/10.5),x=tall?mix(-2.05,-2.2,k):mix(-1.75,-1.9,k),z=mix(tall?25.2:21.6,tall?24:20.2,k);
    return {eye:[x,ground(x,z)+mix(2.15,1.95,k),z],look:[tall?.15:mix(1.2,2.6,k),ground(-1,14)+mix(2.5,3.7,k),0],hero:true};
  }
  if(i===1){
    const k=ease(u/6),a=2.81-.60+.10*k,d=mix(tall?1.75:1.36,tall?1.5:1.12,k),x=-3+d*sin(a),z=15+d*cos(a),y=ground(-3,15);
    return {eye:[x,y+1.56,z],look:[-3+(tall?0:.13),y+1.50,15+(tall?0:.05)],hero:false};
  }
  if(i===2){
    const k=ease(u/5),y=ground(-20,-23.9),d=mix(tall?2.0:1.9,tall?1.5:1.36,k);
    return {eye:[-20.42+.22*k,y+1.40,-23.9+d],look:[-20,y+1.27,-23.9],hero:false};
  }
  const k=ease(u/7.5),x=tall?mix(-2.2,-1.9,k):mix(-1.6,-1.1,k),z=mix(tall?25:23.4,tall?27.2:25.8,k);
  return {eye:[x,ground(-1,20)+mix(2.5,5.2,k),z],look:[tall?mix(.3,.7,k):mix(3,2.4,k),ground(-1,14)+mix(3.1,2.2,k),0],hero:true};
}
