// From a thumb on the stick to a body on its way. A light push is a stroll, all
// the way out a half run. She gathers speed, brakes before she turns back and
// follows her own nose, because nobody walks sideways into a garden.
const {min,max,abs,hypot,sin,cos,atan2,exp,sqrt}=Math;
const clamp=(a,b,c)=>min(c,max(b,a)),sat=a=>clamp(a,0,1),mix=(a,b,u)=>a+(b-a)*u,wrap=a=>atan2(sin(a),cos(a));
export const tempo={stroll:.45,walk:1.55,jog:3.25,run:4};
// Push against speed. The step from walking to jogging is steep on purpose:
// between two and two and a half metres a second nobody is comfortable.
const knots=[[.07,.45],[.34,.95],[.64,1.55],[.79,2.45],[1,3.25]];
export function paceFor(push){
  const p=sat(push);if(p<knots[0][0])return 0;
  let i=0;while(i<knots.length-2&&p>knots[i+1][0])i++;
  const [a,x]=knots[i],[b,y]=knots[i+1],u=sat((p-a)/(b-a));
  return mix(x,y,u);
}
export function makeTempo(){
  let v=0,heading=0,turning=0;
  const state={x:0,z:0,pace:0,get speed(){return v},get heading(){return heading}};
  // wish: where to (not normalised), pace: how fast, free: the ground in the way.
  state.step=(dx,dz,pace,dt,{agile=1}={})=>{
    const any=hypot(dx,dz)>1e-4&&pace>0;
    let goal=any?pace:0;
    if(any){
      const miss=wrap(atan2(dx,-dz)-heading),brisk=sat((v-.8)/2.4);
      // Slow feet turn on a coin, quick ones need a curve.
      const most=mix(9.5,4.6,brisk)*agile,want=clamp(miss*mix(11,7.5,brisk)*agile,-most,most);
      turning+=(want-turning)*(1-exp(-dt*(16+10*agile)));
      const turn=abs(turning*dt)>abs(miss)?miss:turning*dt;heading=wrap(heading+turn);
      // First the turn, then the speed.
      goal*=clamp(mix(.16,1.06,sat((cos(miss)+.35)/1.25)),0,1);
    }else turning*=exp(-14*dt);
    const change=(goal-v)*(1-exp(-dt*(goal>v?6.5:6.8))),up=mix(5.2,3.4,sat(v/2.5))*agile,down=6*agile;
    v+=clamp(change,-down*dt,up*dt);if(goal===0&&v<.03)v=0;
    state.x=sin(heading)*v;state.z=-cos(heading)*v;state.pace=goal;
    return state;
  };
  // Something stands in the way: no more speed than there was ground.
  state.bump=actual=>{if(actual<v)v=max(actual,v*.6)};
  state.reset=(h=heading)=>{v=turning=0;heading=wrap(h);state.x=state.z=state.pace=0};
  state.face=h=>{heading=wrap(h)};
  // How fast a corner or an arrival that far ahead allows.
  state.before=(distance,after)=>sqrt(after*after+2*2.6*max(0,distance));
  return state;
}
// Led along a route she jogs the straights, slows down for the corners and
// walks the last bit. dx, dz is the way that is left to the next point, top the
// speed for a long way.
export function paceAlong(will,point,dx,dz,top=tempo.jog){
  const d=hypot(dx,dz),tail=point.tail||[],next=tail[0];let after=.5,left=d,a=point;
  if(next){const x=next.x-point.x,z=next.z-point.z;after=mix(.75,max(tempo.jog,.84*top),sat(((dx*x+dz*z)/max(.01,d*hypot(x,z))+.05)/1.05)**2)}
  for(let i=0;i<tail.length&&left<9;i++){const b=tail[i];left+=hypot(b.x-a.x,b.z-a.z);a=b}
  return min(top,will.before(left-1.7,tempo.walk),will.before(d-(next?.15:.44),after));
}
// The open landscapes are wide. Whoever keeps at it there breaks into a run, and
// drops out of it again as soon as the thumb does.
export function makeSecondWind(){
  let t=0;
  return (pace,dt,run)=>{
    const full=sat((pace/tempo.jog-.88)/.1),u=sat((t-1.4)/2);t=clamp(t+(full>.9?dt:-4*dt),0,4);
    return mix(pace,max(pace,run),full*u*u*(3-2*u));
  };
}
