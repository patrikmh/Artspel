import {catches,handoffs} from './cords.js';
import {makeRoute} from './path.js';
import {names,runs,breadRun} from './winterDay.js';

// Each row is an arrival, a departure, and a place. A load travels with
// its owner until the next arrival. Only the road network is cached.
const places={
 sill:[-22.5,-6,1.52],grave:[9,-30,-.08],willow:[-8,-22,-1.7],hearthside:[-16.5,5,1.3],
 jetty:[-13.5,-24,-.34],birch:[-13.5,1.5,-1.62],steps:[-2,11,-1.56],
 wheel:[21.5,6.5,1.8],door:[20,8.5,1.6],mill:[9.5,20.5,-1.7],fire:[-4.5,10,-1.3],
 oven:[-5,11,-.5],table:[-21,-6,-.85],ridge:[-6,13,-1.4],inn:[-3,11,-1.8],
 trail:[-1,4,2.4],grove:[-14.5,1.5,1.54],yard:[-15.5,6,0],cart:[17,-21,1],
 pine:[20.5,-20.5,.4],church:[13,-29,-.15],well:[11,-29,.2],ford:[-9,-22,2.5],
 porch:[-16,9,1.3],windows:[16.5,1,-1.7],reeds:[-.55,-21,1],view:[6.05,-21.1,.76],edge:[4,-18,0],east:[15,-19,-1],pier:[12,-22,-1.3],nets:[-4,-23,1.3],
 bench:[3.5,-21.5,-.4],gold:[2.5,-22,1.5],blue:[7.5,-22,1.5],
 shore:[5.5,-21.5,0],bank:[1,-20.5,1.1],ramp:[16,10,-1.7],
 spool:[8.5,-22,-1.5],shavings:[3.5,-22,-1.5],hut:[14,-1,2.2],
 post:[-3,6.5,1.14],lane:[-4,9.5,1.5],dogs:[-3,5,2.4],home:[-14,12,2.38],gate:[7,-29,.8]
};
export const landmarks={post:'vantstolpen',sill:'the two bowls',grave:'Jan’s grave',willow:'pilen',hearthside:'the drawing board',jetty:'the footbridge',birch:'lunden',steps:'the inn',wheel:'hjulet',door:'kvarnporten',mill:'the windmill',fire:'elden',oven:'ugnen',table:'bordet',ridge:'the hill',inn:'the inn',trail:'the hunters’ path',grove:'lunden',yard:'the drawing board',cart:'the sledge',pine:'vedlassen',church:'kyrkan',well:'brunnen',ford:'the footbridge',porch:'the carver’s yard',windows:'kvarnstugan',reeds:'vassen',view:'the blue pennant',edge:'strandkanten',east:'the east slope',pier:'bryggan',nets:'the nets',bench:'the bench',gold:'the yellow pennant',blue:'the blue pennant',shore:'the lake shore',bank:'the west shore',ramp:'stenbron',spool:'the blue pennant',shavings:'the yellow pennant',hut:'bagarstugan',lane:'the inn',dogs:'hundarna',home:'hemmet',gate:'the church road'};
const leg=(start,end,site,task='wait',carry=false)=>({start,end,site,task,carry});
export function itinerary(id,w){
 const b=breadRun(w),f=w.loads.indexOf('lime'),end=1140;
 const plan=[];
 const stop=(...args)=>plan.push(leg(...args));
 switch(id){
 case 'miller':
  stop(450,480,'mill','work');stop(540,570,'ramp','rest');
  for(let i=0;i<2;i++){
    const m=runs[i];
    stop(m,m+30,'wheel','work',i===b&&w.minute>=m+30);
    if(i===b)stop(m+60,m+80,'fire','give');
    else stop(m+60,m+80,'door','rest');
    stop(m+135,m+162,'mill','work');
  }
  stop(1050,end,'windows','rest');break;
 case 'baker':
  stop(450,480,'hut','work');stop(532,555,'ridge','talk');
  for(let i=0;i<2;i++){
    const m=runs[i];
    stop(m,m+120,'oven',i===b?'work':'warm',i===b&&w.minute>=m+98);
    if(i===b)stop(m+180,m+191,w.loaf==='hunt'?'lane':'table','give');
    else stop(m+163,m+188,'yard','talk');
  }
  stop(1100,end,'hut','rest');break;
 case 'hunter':
  stop(450,491,'dogs','wait',true);stop(555,648,'grove','work',true);
  if(w.catchAt===catches[0]){
    stop(680,685,'post','give',true);stop(725,820,'home','rest',true);
    stop(855,920,'porch','talk');stop(955,end,'home','warm');break;
  }
  stop(715,753,'trail','rest',true);stop(773,808,'inn','warm',true);
  if(w.loaf==='hunt'&&b===0){
    stop(842,end,'home','rest');
  }else{
    stop(842,930,'ridge','talk',true);stop(987,1030,'inn','warm',true);
    stop(1085,end,'home','rest');
  }break;
 case 'carver':
  stop(450,505,'yard','work');stop(580,600,'cart','talk');
  for(let i=0;i<2;i++){
    const m=runs[i];
    if(i===1)stop(822,840,'cart','rest',w.loads[0]==='lime'&&!w.toy);
    const carry=f>=0&&i>=f&&!w.toy;
    stop(m+18,m+90,'pine','work',carry&&(i>f||w.minute>=m+76));
    stop(m+132,m+176,'shavings',w.toy?'give':'wait',carry);
  }
  stop(1090,end,'yard','rest',f>=0&&!w.toy);break;
 case 'daughter':
  stop(450,495,'home','sketch');stop(540,614,'inn','warm');
  for(let i=0;i<2;i++){
    const m=runs[i],bank=w.played[i]||w.field;
    stop(m+76,m+120,'shore','sketch',w.toy);
    stop(m+142,m+174,bank==='gold'?'gold':bank==='blue'?'view':'bank',w.toy?'give':'wait',w.toy);
    if(i===0)stop(807,862,'church','talk',w.toy);
  }
  stop(1095,end,'porch','rest',w.toy);break;
 case 'weaver':
  stop(450,514,'well','work',true);stop(568,620,'ford','talk',true);
  stop(688,768,'table','give',true);stop(829,890,'yard','work',true);
  stop(948,960,'edge','wait',true);
  stop(988,1040,(w.played[1]||w.field)==='blue'?'spool':'reeds','talk',true);
  stop(1096,end,'church','rest');break;
 case 'widow':
  stop(450,475,'sill','work',true);stop(575,603,'grave','rest',w.minute<590);
  stop(650,662,'willow','wait');stop(686,725,'sill','talk');
  stop(726,795,'sill','work');
  if(b===0&&w.loaf==='supper'){
    stop(796,end,'sill','rest');
  }else{
    stop(836,900,'hearthside','talk');stop(945,end,'sill',w.minute<1020?'work':'rest');
  }
  break;
 case 'fisher':
  stop(450,490,'pier','work',true);stop(538,catches[0],'jetty','work',true);
  if(w.catchAt===catches[0])stop(631,648,'birch','give',true);
  else stop(627,695,'well','talk',true);
  stop(743,804,'pier','work',true);
  stop(868,catches[1],'jetty','work',true);
  if(w.catchAt===catches[1])stop(987,1008,'steps','give',true);
  else stop(985,1040,'blue',w.pair?'talk':'work',!w.pair);
  stop(1090,end,'gate','rest');break;
 }
 return plan;
}
export function villageWalks(colliders){
 const roads=new Map(),stops={};
 const isFree=(x,z)=>!colliders.some(p=>Math.abs(p.x-x)<p.w/2+.781&&Math.abs(p.z-z)<p.d/2+.781);
 // Pick the nearest free half-metre tile just outside each building.
 for(const [id,[x,z,yaw]] of Object.entries(places)){
   let closest=Infinity;
   for(let dx=-3;dx<=3;dx+=.5)for(let dz=-3;dz<=3;dz+=.5){
     const d=dx*dx+dz*dz;
     if(d<closest&&isFree(x+dx,z+dz)){stops[id]={x:x+dx,z:z+dz,yaw};closest=d}
   }
 }
 function road(from,to){
   const key=from+' '+to;
   if(roads.has(key))return roads.get(key);
   const a=stops[from],b=stops[to];
   const steps=makeRoute(3,colliders,a,[b.x,b.z,'',.3]);
   if(!steps.length&&from!==to)throw Error('Missing village road '+key);
   let length=0,last=a;
   for(const p of steps){
     p.len=Math.hypot(p.x-last.x,p.z-last.z);
     p.start=length;length+=p.len;
     p.yaw=Math.atan2(p.x-last.x,last.z-p.z);last=p;
   }
   const path={length,steps};
   roads.set(key,path);return path;
 }
 const meeting={toy:{carver:'shavings',daughter:'gold'},pair:{weaver:'spool',fisher:'blue'},hunt:{hunter:'home'}};
 function position(id,w){
   if(id==='widow'&&w.end==='supper')return {id,x:-24.03,z:-8,yaw:1.42,site:'sill',task:'talk',seated:true};
   const site=meeting[w.end]?.[id];
   if(site)return {id,...stops[site],walking:false,task:'talk',site,carry:id==='daughter'||id==='weaver'||id==='hunter'};
   const plan=itinerary(id,w);
   const i=Math.max(0,plan.findLastIndex(p=>p.start<=w.minute));
   const a=plan[i],b=plan[i+1];
   const p={id,...stops[a.site],walking:false,...a,next:b?.site};
   if(b&&a.site!==b.site&&w.minute>a.end){
     const {length,steps}=road(a.site,b.site);
     const d=length*(w.minute-a.end)/(b.start-a.end);
     const j=Math.max(0,steps.findLastIndex(s=>s.start<=d)),k=steps[j];
     if(k){
       const prev=steps[j-1]||p,f=(d-k.start)/k.len;
       p.x=prev.x+(k.x-prev.x)*f;p.z=prev.z+(k.z-prev.z)*f;
       const next=steps[j+1],u=Math.max(0,1-(k.len-d+k.start)/.7);
       const turn=(next?.yaw??k.yaw)-k.yaw;
       p.yaw=k.yaw+Math.atan2(Math.sin(turn),Math.cos(turn))*u*u;
       p.walking=true;p.task='walk';
     }
   }
   if(id==='hunter'&&w.hunt)p.carry=true;
   return p;
 }
 let last='',actors=[];
 return w=>{
   const stamp=[w.end,w.minute,w.field,w.flag,w.catchAt,w.groundAt,w.loaf,w.hunt,w.toy,w.pair,...w.loads,...w.played].join('/');
   if(last===stamp)return actors;
   actors=Object.keys(names).map(id=>{
     const actor=position(id,w);
     const given=handoffs[catches.indexOf(w.catchAt)];
     if(id==='hunter'&&w.hunt){
       actor.parcel=w.catchAt?'fish':'bread';
       if(actor.site==='grove'&&!actor.walking)actor.task='talk';
       if(actor.site==='porch'||actor.site==='home'&&w.minute>820&&!w.end){
         actor.carry=false;delete actor.parcel;
       }
     }
     if(id==='fisher'&&w.catchAt&&w.minute<given){
       actor.parcel='fish';actor.carry=true;
     }
     if(id==='fisher'&&w.minute>=given&&['birch','steps'].includes(actor.site))actor.carry=false;
     if(id==='weaver'&&w.pair&&actor.site==='spool')actor.parcel='scarf';
     return actor;
   });
   last=stamp;
   return actors;
 };
}
