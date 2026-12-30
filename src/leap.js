// Three memories, seen from the side. The rules live here, without a picture,
// so that a machine can walk through every level and prove it can be done.
//   coal    a lamp: covered and uncovered it shows different ledges, and where
//           there is gas in the rock it has to stay covered.
//   chairs  a boy who does whatever you do, in a street of his own. At the end
//           he does it backwards, and both of them have to find a chair.
//   sky     the boy goes first and draws the steps. At the end: stand still.
const {min,max,abs,sin,cos,PI,sign,floor}=Math,TAU=2*PI,sat=x=>min(1,max(0,x));
export const rules={run:5.2,accel:46,air:30,brake:58,jump:8.7,fall:23,cut:46,limit:15,coyote:.11,buffer:.14,bounce:12.6,half:.2,still:3.4,fume:.5};
const G=(x0,x1,y,more={})=>({x:(x0+x1)/2,y,w:x1-x0,kind:'solid',...more});
const say=(x,...lines)=>({x,lines});
export const levels={
 coal:{title:'The black country',start:[1,0],end:134,floor:-7,
  plats:[G(-7,10,0),G(12,18,.6),G(20.2,23,1.7),G(25,31.5,.6),
   // The lamp, step by step: from firm ground, back again, then in the air.
   G(33.6,36.2,1.4,{kind:'dim'}),G(38.4,42,1.6),G(44,46.4,2.6,{kind:'lit'}),G(48.6,51.4,3.1),G(53.5,56,3.9,{kind:'lit'}),G(58,60.6,4.4,{kind:'dim'}),G(62.6,65.2,4.9,{kind:'lit'}),G(67.4,75,4.6),
   // The cage of the pit, and a coal cart on its wire.
   G(77.2,79.8,6.4,{kind:'move',ay:2.2,T:5.2}),G(82,86,8.4),G(91.4,94,8.4,{kind:'move',ax:3.1,T:6.2}),G(99.2,104,8.4),
   G(106.2,108.8,9.4,{kind:'dim'}),G(112.6,115.2,10.3,{kind:'move',ay:1.1,T:4.2}),G(117.4,119.9,11.2,{kind:'lit'}),G(122,142,11.4)],
  finds:[['miners',-4.6,1.2],['eaters',78.5,11.6],['books',113.9,13.1]],
  // Firedamp. x0, x1, y0, y1: a covered flame may pass.
  gas:[{x0:38.1,x1:40.4,y0:.9,y1:4.2},{x0:57.2,x1:60.2,y0:3.8,y1:7.4}],
  checks:[[1,0],[27.5,.6],[49.8,3.1],[70,4.6],[84,8.4],[101,8.4]],
  tips:[[26.5,33.2,'cover'],[36.4,40.6,'gas'],[40.6,47,'uncover'],[1.5,6,'move'],[6,12,'jump']],
  says:[say(3,'coal1'),say(7.5,'coal1b','coal1c'),say(27,'coal2'),say(33.7,'coalgas'),say(49,'coal3'),say(69.5,'coal4','coal4b','coal4c','coal4d'),say(100.5,'coal5'),say(126,'coal6')]},
 chairs:{title:'The yellow house',start:[1,0],twin:[1,5.2],end:117,floor:-6,lane:5.2,
  // Past x he runs ahead, comes down on the other side and does it all backwards.
  // There is a wall behind him, and between them two empty chairs.
  mirror:{x:103.2,to:114.4,wall:114.6,y:2.6,seats:[107.2,109],says:'chairs7',hint:'chairs8',last:['chairs6','chairs6b']},
  plats:[G(-7,14,0,{lane:'a'}),G(-7,6,5.2,{lane:'b'}),G(8.2,14,5.2,{lane:'b'}),G(16.4,46,0,{lane:'a'}),G(16.4,37.4,5.2,{lane:'b'}),
   G(48.5,62,0,{lane:'a'}),G(39.4,46,5.2,{lane:'b'}),G(48,71.6,5.2,{lane:'b'}),
   G(63.2,65.6,.1,{lane:'a',kind:'bounce'}),G(67,84,2.9,{lane:'a'}),G(73.8,128,5.2+.0,{lane:'b'}),
   G(86,87.6,3.3,{lane:'a',chair:true}),G(89.4,91,3.7,{lane:'a',chair:true}),G(92.8,94.4,3.3,{lane:'a',chair:true}),G(96.2,97.8,3.7,{lane:'a',chair:true}),G(99.6,104.9,2.6,{lane:'a'}),G(106.3,110.5,2.6,{lane:'a'}),G(111.8,128,2.6,{lane:'a'})],
  walls:[{id:'chest',x:30,y0:5.2,y1:8.2,lane:'b',by:'mine'},{id:'gate',x:36,y0:0,y1:4.4,lane:'a',by:'his'},{id:'door',x:80,y0:2.9,y1:5,lane:'a',by:'door'}],
  plates:[{id:'his',x0:27.2,x1:29.9,y:5.2,lane:'b'},{id:'mine',x0:40.6,x1:44.2,y:0,lane:'a'},{id:'door',x0:77.6,x1:128,y:5.2,lane:'b'}],
  finds:[['terrace',21.8,3.2],['bedroom',64.4,5.1],['house',90.2,6.7]],
  checks:[[1,0],[18,0],[56,0],[82,2.9],[100.9,2.6]],
  tips:[[2,7,'twin'],[33,37,'plate'],[99,113,'seats']],
  says:[say(3,'chairs1','chairs1b'),say(17.5,'chairs2'),say(50.5,'chairs3'),say(69,'chairs4'),say(85,'chairs5')]},
 sky:{title:'Two names',start:[1,0],end:131.6,floor:-8,boy:true,
  plats:[G(-7,22,0),G(24,26.4,1.2,{kind:'drawn',at:19.5}),G(28.2,30.6,2.3,{kind:'drawn',at:24.2}),G(32.4,34.8,3.4,{kind:'drawn',at:28.4}),G(36.6,39,4.5,{kind:'drawn',at:32.6}),G(41,47,5.4),
   G(49,51.2,6.4,{kind:'star'}),G(53.2,55.4,7.4,{kind:'star'}),G(57.4,59.6,8.2,{kind:'star'}),G(66,72,14.4),
   G(78.4,80.4,16.2,{kind:'wheel',r:2.6,T:7.5,p:0}),G(78.4,80.4,16.2,{kind:'wheel',r:2.6,T:7.5,p:1/3}),G(78.4,80.4,16.2,{kind:'wheel',r:2.6,T:7.5,p:2/3}),
   G(85.6,89,17.4),G(91,93.2,18.4,{kind:'star'}),G(95.2,97.4,19.3,{kind:'star'}),G(99.4,113,19.9),
   G(114.8,117,20.9,{kind:'last',n:.55}),G(118.8,121,22,{kind:'last',n:.75}),G(122.8,125,23.1,{kind:'last',n:.95}),G(126.8,146,23.6)],
  drafts:[{x0:60.4,x1:64.6,y0:5,y1:16.2}],
  quiet:{x0:104,x1:113},
  finds:[['rhone',-4.6,1.1],['cypress',62.5,17.4],['blossom',78.4,21.7]],
  checks:[[1,0],[43,5.4],[68,14.4],[87,17.4],[102,19.9]],
  tips:[[60,65,'draft'],[106,113,'still']],
  says:[say(2.5,'sky1'),say(9.5,'sky2','sky2b','sky2c'),say(14.5,'sky3'),say(42,'sky4'),say(45,'sky5'),say(68.5,'sky6','sky6b'),say(105,'sky7')]}
};
export function where(q,t){
  if(q.kind==='move')return [q.x+(q.ax||0)*sin(TAU*t/q.T),q.y+(q.ay||0)*sin(TAU*t/q.T)];
  if(q.kind==='wheel'){const a=TAU*(t/q.T+q.p);return [q.x+q.r*cos(a),q.y+q.r*sin(a)]}
  return [q.x,q.y];
}
const body=(x,y)=>({x,y,vx:0,vy:0,on:-1,co:0,buf:0,face:1,air:0,land:0});
export function begin(id,check=0){
  const L=levels[id],c=L.checks[check]||L.start;
  return {id,t:0,p:body(c[0],c[1]+.02),b:L.twin?body(c[0],L.lane+.02):null,covered:false,gone:{},check,falls:0,hold:0,still:0,got:{},done:false,said:0,event:'',fume:0,mirror:0,seat:0,from:null};
}
export const clone=w=>({...w,p:{...w.p},b:w.b&&{...w.b},gone:{...w.gone},got:{...w.got}});
export function solid(w,i){
  const q=levels[w.id].plats[i];
  switch(q.kind){case'lit':return !w.covered;case'dim':return w.covered;case'star':return !(w.gone[i]>1.15);case'drawn':return w.p.x>q.at||w.check>0;case'last':return w.still>=q.n;}
  return true;
}
const pressed=(L,w,id)=>{const q=L.plates?.find(k=>k.id===id);if(!q)return false;const a=q.lane==='b'?w.b:w.p;return !!a&&a.x>q.x0&&a.x<q.x1&&abs(a.y-q.y)<1.2};
export function open(w,g){const L=levels[w.id],a=g.lane==='b'?w.b:w.p;return pressed(L,w,g.by)||abs(a.x-g.x)<.56}
function act(w,a,lane,input,dt,silent=lane==='b'){
  const L=levels[w.id],R=rules,P=L.plats;a.land=0;
  // Whatever one stands on carries one along.
  if(a.on>=0){const q=P[a.on],[x0,y0]=where(q,w.t-dt),[x1,y1]=where(q,w.t);a.x+=x1-x0;a.y=y1;if(!solid(w,a.on)||abs(a.x-x1)>q.w/2+R.half)a.on=-1}
  const want=input.x*R.run,k=(a.on>=0?(want===0||sign(want)!==sign(a.vx)?R.brake:R.accel):R.air)*dt;a.vx+=max(-k,min(k,want-a.vx));if(input.x)a.face=sign(input.x);
  a.co=a.on>=0?R.coyote:max(0,a.co-dt);a.buf=input.press?R.buffer:max(0,a.buf-dt);
  if(a.buf>0&&a.co>0){a.vy=R.jump;a.on=-1;a.co=a.buf=0;a.air=0;a.up=1;w.event+=silent?'':'j'}
  if(!input.jump)a.up=0;
  let oldY=a.y;
  if(a.on<0){
    a.vy-=(a.vy>0&&!a.up?R.cut:R.fall)*dt;a.air+=dt;
    for(const d of L.drafts||[])if(a.x>d.x0&&a.x<d.x1&&a.y>d.y0-1&&a.y<d.y1)a.vy=min(5.4,a.vy+58*dt);
    a.vy=max(-R.limit,a.vy);a.y+=a.vy*dt;
  }
  let nx=a.x+a.vx*dt;
  for(const g of L.walls||[])if(g.lane===lane&&!open(w,g)&&a.y<g.y1&&a.y>g.y0-.6){const s0=sign(a.x-g.x);if(s0&&abs(nx-g.x)<.55&&sign(nx-a.x)===-s0){nx=g.x+s0*.55;a.vx=0}}
  a.x=max(-5.5,w.mirror>=1?min(L.mirror.wall,nx):nx);
  if(a.on<0&&a.vy<=0)for(let i=0;i<P.length;i++){
    const q=P[i];if(q.lane&&q.lane!==lane||!solid(w,i))continue;const [x,y]=where(q,w.t),[,y0]=where(q,w.t-dt);
    if(abs(a.x-x)<q.w/2+R.half*.8&&oldY>=y0-.06&&a.y<=y){
      a.y=y;a.land=min(1,-a.vy/12);
      if(q.kind==='bounce'){a.vy=R.bounce;a.air=0;a.up=1;a.up2=1;if(!silent)w.event+='b';break}
      a.vy=0;a.on=i;a.air=0;if(!silent)w.event+='l';break;
    }
  }
  if(a.up2){if(a.vy>0)a.up=1;else a.up2=0}
}
export function step(w,input,dt=1/120){
  const L=levels[w.id];if(w.done)return w;w.t+=dt;
  if(input.act&&w.id==='coal'){w.covered=!w.covered;w.event+='c'}
  const M=L.mirror;
  if(M&&!w.mirror&&w.p.x>=M.x&&w.p.on>=0&&abs(w.p.y-M.y)<.3){w.mirror=.0001;w.from=[w.b.x,w.b.y];w.event+='m'}
  if(w.mirror&&w.mirror<1){
    // He runs ahead, and there is nothing to do but watch him.
    act(w,w.p,'a',{x:0,jump:false},dt);w.mirror=min(1,w.mirror+dt/(w.falls?1.1:2.1));
    const k=w.mirror,v=min(1,k/.74),d=max(0,(k-.74)/.26),[x0]=w.from;w.b.vx=(k<.74?M.to-1.1-x0:1.1)/.74*.4;w.b.x=x0+(M.to-1.1-x0)*v+1.1*d;w.b.y=L.lane+(M.y-L.lane)*d*d+2.2*d*(1-d);w.b.on=d?-1:0;w.b.face=k<.99?1:-1;
    if(k>=1)w.b={...body(M.to,M.y+.02),face:-1};
  }else{act(w,w.p,'a',input,dt);if(w.b)act(w,w.b,w.mirror?'a':'b',w.mirror?{...input,x:-input.x}:input,dt,true)}
  if(w.mirror>=1){
    // Both in front of their chairs, and nobody going anywhere.
    const here=(a,x)=>a.on>=0&&abs(a.x-x)<.62&&abs(a.vx)<.4;
    w.seat=!input.x&&here(w.p,M.seats[0])&&here(w.b,M.seats[1])?w.seat+dt:0;if(w.seat>.3){w.done=true;w.event+='e';return w}
  }
  // An open flame in the gas. It shivers and turns blue for a moment first.
  if(L.gas){
    const p=w.p,near=L.gas.some(g=>p.x>g.x0&&p.x<g.x1&&p.y>g.y0-1&&p.y<g.y1);w.fume=near&&!w.covered?w.fume+dt:max(0,w.fume-dt*2);
    if(w.fume>rules.fume){w.event+='x';w.p.y=-99}
  }
  // Stars hold for a moment, and come back when nobody is looking.
  for(let i=0;i<L.plats.length;i++)if(L.plats[i].kind==='star'){const g=w.gone[i]||0;if(w.p.on===i||g>0)w.gone[i]=g+dt;if(w.gone[i]>3.4)w.gone[i]=0}
  for(let i=w.check+1;i<L.checks.length;i++)if(w.p.on>=0&&w.p.x>L.checks[i][0]-.6&&abs(w.p.y-L.checks[i][1])<1){w.check=i;w.event+='k'}
  // Three drawings lie a little beside the way.
  for(const [k,x,y] of L.finds)if(!w.got[k]&&abs(w.p.x-x)<.75&&y>w.p.y-.3&&y<w.p.y+2.05){w.got[k]=1;w.event+='g'}
  // The last lesson. Nothing you can press will help.
  if(L.quiet){const q=L.quiet,here=w.p.x>q.x0&&w.p.x<q.x1&&w.p.on>=0;
    if(w.still<1){if(here&&!input.x&&!input.jump&&abs(w.p.vx)<.05)w.hold+=dt;else w.hold=0;const go=w.hold>.5?dt/rules.still:-(input.x||input.jump?dt*.9:0);w.still=sat(w.still+go);if(w.still>=1)w.event+='s'}}
  if(w.p.y<L.floor+(L.checks[w.check][1])||w.b&&w.b.y<L.lane-6){
    const f=w.falls+1,c=L.checks[w.check];w.p=body(c[0],c[1]+.02);if(w.b)w.b=body(c[0]+(L.checkTwin?.[w.check]||0),L.lane+.02);w.covered=false;w.gone={};w.falls=f;w.fume=w.mirror=w.seat=0;w.event+='f';
  }
  if(!M&&w.p.x>=L.end&&w.p.on>=0){w.done=true;w.event+='e'}
  return w;
}
// Which hint belongs here.
export const tip=w=>levels[w.id].tips.find(([a,b,k])=>w.p.x>=a&&w.p.x<=b&&(k!=='cover'||!w.covered)&&(k!=='uncover'||w.covered)&&(k!=='still'||w.still<1)&&(k!=='seats'||w.mirror>=1))?.[2]||'';
