import * as T from 'three';
import {from,gusts,gustAt,musings,remark,scene,to} from './road.js';
import {Oil} from './landmarks.js';
// The long road from the wheat to the mill. The crows have found the wind, but
// it has lain down in the grass in three places, and nobody gets to the mill
// without waking it. Everything else along the road is there for the walker:
// sunflowers that take their colour as she passes, the cat a little ahead,
// Vincent's voice, and his road with a cypress and a star.
const {sin,cos,PI,min,max,hypot,atan2,exp,abs,floor}=Math,TAU=2*PI;
const hasStudy=(s,id)=>s.art?.some(a=>a.tag===id)??false;
const sat=x=>min(1,max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x)),mix=(a,b,t)=>a+(b-a)*t;
const road=[from,...gusts,to];
// A bristle: one tapering, slightly lifted pull of paint. Everything that the
// wind carries is made of these.
function bristle(){
 const p=[],c=[],ix=[],N=7;
 for(let i=0;i<=N;i++){const u=i/N,w=.5*sin(PI*(.08+.86*u))**.6,y=.10*sin(PI*u);for(const [v,l] of [[-1,.55],[0,1.18],[1,.82]]){p.push(u-.5,y+(v?0:.07),v*w);c.push(l,l,l)}if(i){const b=i*3;for(const k of [0,1])ix.push(b-3+k,b-2+k,b+k,b-2+k,b+1+k,b+k)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g
}
function sunflower(){
 const o=new Oil(null),g=new T.Group();
 o.pull([0,0,0],[.05,.5,.02],[0,1.02,.05],.032,0x3f7a3c,4,1,.7,0x8fae4a);
 for(const [y,a] of [[.34,.4],[.52,2.7],[.68,4.6]])o.pull([.02,y,0],[.16*cos(a),y+.14,.16*sin(a)],[.34*cos(a),y+.02,.34*sin(a)],.06,0x2f6a3a,3,.35,.1,0x9abf55);
 // The head looks outwards, towards whoever comes along the road.
 for(let k=0;k<2;k++)for(let i=0;i<13;i++){const a=(i+k*.5)/13*TAU,q=k?.23:.27;o.pull([.07*cos(a),1.06+.07*sin(a),.08+.02*k],[.17*cos(a),1.06+.17*sin(a),.13+.02*k],[q*cos(a+.08),1.06+q*sin(a+.08),.07+.03*k],.043,k?0xffd23c:0xe88a1e,2,.4,.15,k?0xffef9a:0xffc23a)}
 for(let i=0;i<22;i++){const a=i*2.4,d=.018*Math.sqrt(i*.9);o.pull([d*4*cos(a),1.06+d*4*sin(a),.125],[d*4*cos(a)+.02,1.06+d*4*sin(a)+.02,.15],[d*4*cos(a)+.03,1.06+d*4*sin(a)-.01,.13],.02,i%3?0x6a3a1c:0xa85a22,1,.8,.4)}
 const m=o.mesh(g,'sunflower');return m.geometry
}
// Moonlight on whatever stands out here at this hour.
const dusk=(m,c)=>{m.material.color.setHex(c);return m};
// His road with a cypress and a star: two flames of green, a cart, and two
// people with their tools over their shoulders.
function lane(group,height,[X,Z]){
 const o=new Oil(null);let n=7;const r=(a=0,b=1)=>a+(b-a)*((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
 const at=(x,z)=>[x,height(X+x,Z+z),z];
 for(const [cx,cz,h,w] of [[-3.4,-3.2,10.6,1.05],[-4.7,-2.3,8.2,.8]]){
  const [x,y,z]=at(cx,cz);o.bar([x,y-.2,z],[x,y+1.1,z],.16,0x4a3030);
  // Flames: every stroke starts inside and lets go outside and above.
  for(let i=0;i<1050;i++){const u=i/1050,a=r(0,TAU),q=w*sin(PI*min(1,.14+.86*u)**.66)*(.62+.38*r()),Y=y+.35+u*h*.95,l=r(.45,1.05)*(1+.5*u),t=.5*sin(u*8+a*2);
   o.pull([x+q*.74*sin(a),Y,z+q*.74*cos(a)],[x+q*1.04*sin(a+t*.4),Y+l*.45,z+q*1.04*cos(a+t*.4)],[x+q*(1.10-.5*u*u)*sin(a+t),Y+l,z+q*(1.10-.5*u*u)*cos(a+t)],r(.035,.075),[0x0c2a30,0x15453a,0x1f5a3c,0x0b1c40,0x3f5a2a,0x5a3524][floor(r(0,5.3))],3,.5,.05,[0x1f5a3c,0x6a8a3a,0x2f6a4a,0x1c3f72][floor(r(0,4))])}
 }
 // The cart stands on the verge with its shafts down.
 {const [x,y,z]=at(3.4,-2.4),p=(a,b,c)=>[x+a,y+b,z+c];
  for(const s of [-.62,.62])for(let i=0;i<14;i++){const a=i/14*TAU,b=(i+1)/14*TAU;o.bar(p(.52*cos(a),.55+.52*sin(a),s),p(.52*cos(b),.55+.52*sin(b),s),.045,0xb98243);if(i%2)o.bar(p(0,.55,s),p(.5*cos(a),.55+.5*sin(a),s),.026,0x8a5a30)}
  for(let i=0;i<7;i++)o.bar(p(-1,.84,-.5+i*.166),p(1.05,.84,-.5+i*.166),.07,i%2?0x7a4a2c:0xa06a38);
  for(const s of [-.55,.55]){o.bar(p(-1,1.2,s),p(1.05,1.2,s),.04,0x2f5aa0);o.bar(p(-1,1.0,s),p(1.05,1.0,s),.05,0x3f78c0);o.bar(p(1,.8,s),p(2.7,.18,s*.7),.045,0xb98243)}
  for(let i=0;i<46;i++)o.pull(p(r(-.9,.8),.92,r(-.45,.45)),p(r(-.9,.9),1.3,r(-.5,.5)),p(r(-1.1,1.1),1.2+r(0,.4),r(-.6,.6)),.035,[0xe2b045,0xf4d470,0xb8741f][i%3],2,.6,.2)}
 dusk(o.mesh(group,'Road with cypress'),0x8c9ac0);
 const pair=[];
 for(const [k,coat,trousers,hat] of [[0,0x3f78c0,0x27406e,0xe2b045],[1,0x7fae9a,0x5a4a3c,0xd99a45]]){
  const f=new T.Group(),b=new Oil(null),legs=[];
  for(let i=0;i<26;i++){const a=i/26*TAU;b.pull([.17*sin(a),.78,.12*cos(a)],[.185*sin(a),1.1,.13*cos(a)],[.15*sin(a),1.44,.10*cos(a)],.034,i%4?coat:0x1c2c5a,3,.5,.5,i%3?coat:0xa9c8e0)}
  for(let i=0;i<14;i++){const a=i/14*TAU;b.pull([.09*sin(a),1.46,.09*cos(a)],[.12*sin(a),1.58,.12*cos(a)],[.07*sin(a),1.70,.07*cos(a)],.04,0xd99a6a,2,.5,.5)}
  for(let i=0;i<16;i++){const a=i/16*TAU;b.pull([.07*sin(a),1.73,.07*cos(a)],[.18*sin(a),1.70,.18*cos(a)],[.25*sin(a),1.66,.25*cos(a)],.045,hat,2,.4,.5)}
  b.pull([0,1.72,0],[0,1.80,0],[0,1.84,0],.11,hat,2,1,.5);
  b.bar([.16,1.05,.28],[.20,1.72,-.62],.022,0x8a5a30);b.bar([.02,1.72,-.62],[.38,1.72,-.62],.028,0x9fb0c0);
  b.pull([.19,1.38,0],[.27,1.15,.14],[.16,1.08,.28],.05,coat,2);b.pull([-.19,1.38,0],[-.25,1.08,.02],[-.20,.84,.06],.05,coat,2);
  dusk(b.mesh(f,'walker'),0x7f8cb8);
  for(const s of [-1,1]){const l=new Oil(null);l.pull([0,0,0],[.01,-.4,.02],[0,-.78,0],.085,trousers,3,.9,.7);l.bar([0,-.78,-.03],[0,-.80,.15],.05,0x3a2a26);const L=new T.Group();L.position.set(.085*s,.80,0);dusk(l.mesh(L,'leg'),0x7f8cb8);f.add(L);legs.push(L)}
  group.add(f);pair.push({f,legs,k})
 }
 return pair
}
const ink=new T.Color(),grey=new T.Color(0x8b8f9c),white=new T.Color(1,1,1);
export function makeTrek(world,stage,{say=()=>0,sound}={}){
 const H=(x,z)=>stage.height(x,z),free=(x,z)=>!stage.colliders.some(b=>abs(b.x-x)<b.w/2+.6&&abs(b.z-z)<b.d/2+.6);
 // Where along the road, 0 to 1 per leg.
 const along=u=>{const k=min(road.length-2,floor(u)),f=u-k,[a,b]=road[k],[c,d]=road[k+1],bow=sin(f*PI)*sin(k*2.1+1)*2.2,l=hypot(c-a,d-b);return [a+(c-a)*f-(d-b)/l*bow,b+(d-b)*f+(c-a)/l*bow]};
 const soft=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const N=150,gale=new T.InstancedMesh(bristle(),soft,N);gale.name='The wind';gale.frustumCulled=false;gale.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const o=new T.Object3D();o.rotation.order='YXZ';
 const tints=[0xf4fbf3,0xa9d8dd,0x5fa6d6,0xffe9a0,0x3a74c6].map(c=>new T.Color(c));
 for(let i=0;i<N;i++)gale.setColorAt(i,tints[i%5]);
 world.add(gale);
 // Sunflowers, in pairs and threes, never on the trodden line itself.
 const beds=[];for(let i=0;i<78;i++){const u=.06+i/78*3.86,[x,z]=along(u),[X,Z]=along(u+.01),l=hypot(X-x,Z-z)||1,side=i%2?1:-1,off=side*(1.9+1.5*((i*.618)%1)),q=x-(Z-z)/l*off,v=z+(X-x)/l*off;if(free(q,v))beds.push({x:q,z:v,a:atan2(x-q,z-v)+.5*sin(i*3),h:.72+.5*((i*.377)%1),k:0,u})}
 const flowers=new T.InstancedMesh(sunflower(),new T.MeshBasicMaterial({color:0xc4c6d6,vertexColors:true,side:T.DoubleSide}),beds.length);flowers.name='Sunflowers along the road';flowers.frustumCulled=false;world.add(flowers);
 beds.forEach((b,i)=>flowers.setColorAt(i,grey));
 const crows=new T.InstancedMesh(bristle(),new T.MeshBasicMaterial({color:0x0b1230,side:T.DoubleSide}),12);crows.name='The flock ahead';crows.frustumCulled=false;world.add(crows);
 const place=new T.Group();place.name='Road with cypress and star';place.position.set(scene[0],0,scene[1]);world.add(place);let pair=null;
 stage.colliders.push({x:scene[0]-3.4,z:scene[1]-3.2,w:1.1,d:1.1,canopyRadius:.9},{x:scene[0]-4.7,z:scene[1]-2.3,w:1,d:1,canopyRadius:.8},{x:scene[0]+3.4,z:scene[1]-2.4,w:2.3,d:1.5,low:true});
 const trek={woke:-9,leg:-1,walk:0,lifted:0,flock:[...gusts[0]]};let last,musing=null,quiet=0;
 function tick(t,s,{reduced=false,still=false,play=true}={}){
  const dt=last===undefined?0:min(.1,max(0,t-last));last=t;quiet=max(0,quiet-dt);
  const on=s.world===1&&hasStudy(s,'crows')&&min(...road.map(([x,z])=>hypot(s.x-x,s.z-z)))<62;
  gale.visible=crows.visible=flowers.visible=on;
  const d=hypot(s.x-scene[0],s.z-scene[1]);place.visible=s.world===1&&d<74;
  if(place.visible){
   pair??=lane(place,H,scene);
   // They come down the road towards whoever is standing there, and stop to let her by.
   if(!reduced&&d<30&&d>3.4)trek.walk=min(13,trek.walk+dt*.62);
   const moving=!reduced&&d<30&&d>3.4&&trek.walk<13;
   for(const {f,legs,k} of pair){const u=trek.walk,x=7.6-u*.86+k*.55,z=-.4+u*.16+k*.75;f.position.set(x,H(scene[0]+x,scene[1]+z)+(moving?.025*abs(sin(t*4.4+k)):0),z);f.rotation.y=-PI/2+.2*sin(t*.3+k);legs.forEach((L,i)=>L.rotation.x=moving?.42*sin(t*4.4+k+i*PI):0)}
  }
  if(!on)return;
  const at=gustAt(s),since=t-trek.woke,i0=s.gust||0;
  // Near her the sleeping wind begins to stir.
  const near=at?hypot(s.x-at[0],s.z-at[1]):99;trek.lifted=mix(trek.lifted,at?smooth((13-near)/10):0,1-exp(-dt*2.4));
  const spin=reduced?1:t;
  for(let i=0;i<N;i++){
   const q=i/N,running=since>=0&&since<5.2&&trek.leg>=0&&i>=46;
   if(running){
    // Off along the road to the next place, over the grass and up again.
    const u=sat(since/4.6-q*.34),k=smooth(u*4)*smooth((1-u)*6),[x,z]=along(trek.leg+1+u*.96),[X,Z]=along(trek.leg+1+min(.999,u*.96+.01)),w=sin(i*2.4)*(1.2+1.6*q),a=atan2(X-x,Z-z);
    const px=x+cos(a)*w,pz=z-sin(a)*w;o.position.set(px,H(px,pz)+.35+1.7*((i*.618)%1)+.5*sin(u*16+i),pz);o.rotation.set(.18*sin(t*7+i),a-PI/2,.3*sin(t*5+i*2));o.scale.set(1.5*k+.001,.8*k+.001,.22*k+.001)
   }else if(at){
    const L=trek.lifted,ring=.35+2.1*((i*.618)%1),a=i*2.4+spin*(.25+1.5*L)*(2.6-ring*.7),h=.07+L*(.15+1.5*q*(1.15-.35*ring));
    const x=at[0]+ring*sin(a),z=at[1]+ring*cos(a);o.position.set(x,H(x,z)+h,z);o.rotation.set(-.1*L,a,.12*L*sin(t*3+i));o.scale.set(.62+.35*L,.5,.13)
   }else o.scale.setScalar(.0001);
   o.updateMatrix();gale.setMatrixAt(i,o.matrix)
  }
  gale.instanceMatrix.needsUpdate=true;
  // Flowers take colour from her, and from the wind when it runs past.
  let changed=false;const front=since>=0&&since<5.5&&trek.leg>=0?trek.leg+1+sat(since/4.6):-9;
  beds.forEach((b,i)=>{
   const before=b.k,want=b.k>0||hypot(s.x-b.x,s.z-b.z)<3.4||abs(b.u-front)<.05||b.u<i0&&b.k===0&&trek.leg<0&&i0>0;
   if(want&&b.k<1){b.k=min(1,b.k+dt*(reduced?9:1.25)+.0001);if(!before&&play&&!still&&hypot(s.x-b.x,s.z-b.z)<4)sound?.scape?.hit('pop',{volume:.16,rate:.8+.5*((i*.382)%1)})}
   if(before!==b.k||!b.set){b.set=changed=true;const e=smooth(b.k),spring=1+.28*sin(PI*sat(b.k*1.15))*(1-b.k);o.position.set(b.x,H(b.x,b.z)-.03,b.z);o.rotation.set(.34*(1-e),b.a,0);o.scale.setScalar(b.h*mix(.55,1,e)*spring);o.updateMatrix();flowers.setMatrixAt(i,o.matrix);flowers.setColorAt(i,ink.copy(grey).lerp(white,e))}
  });
  if(changed){flowers.instanceMatrix.needsUpdate=true;flowers.instanceColor.needsUpdate=true}
  // The crows are always over the next place, so there is something to steer by.
  const goal=at||(hasStudy(s,'mill')?to:to),ease=1-exp(-dt*.55);trek.flock[0]+=(goal[0]-trek.flock[0])*ease;trek.flock[1]+=(goal[1]-trek.flock[1])*ease;
  for(let i=0;i<6;i++){const a=spin*.5+i*1.05,R=2.6+1.1*(i%3),x=trek.flock[0]+R*sin(a),z=trek.flock[1]+R*cos(a),y=H(trek.flock[0],trek.flock[1])+6.4+i*.35+.5*sin(t+i),beat=reduced?.25:.25+.55*sin(t*7.5+i*1.7);
   for(const side of [0,1]){o.position.set(x,y,z);o.rotation.set(0,a+(side?.0:PI),0);o.rotation.z=(side?1:1)*beat;o.scale.set(1.5,.5,.34);o.updateMatrix();o.matrix.elements[12]+=.62*cos(a)*(side?1:-1);o.matrix.elements[13]+=.62*sin(beat);o.matrix.elements[14]-=.62*sin(a)*(side?1:-1);crows.setMatrixAt(i*2+side,o.matrix)}}
  crows.instanceMatrix.needsUpdate=true;
  // One thought at a time, never over somebody else's.
  if(play&&!quiet){const k=remark(s,s);if(k>=0){const text=musings[k],l=say(text);if(l!==false){s.mused=(s.mused||0)|1<<k;musing=text;quiet=(l||3)+1.6}}}
 }
 // She puts the brush to it. The same movement as a stroke on canvas.
 function wake(s){
  const at=gustAt(s);if(!at||hypot(s.x-at[0],s.z-at[1])>7)return false;
  trek.leg=s.gust||0;trek.woke=last??0;s.gust=trek.leg+1;trek.lifted=0;
  sound?.scape?.hit('flock',{volume:.5});sound?.scape?.hit('strokes',{volume:.7});return true
 }
 return {tick,wake,get musing(){return musing},guideTo:s=>gustAt(s)||(s.world===1&&hasStudy(s,'crows')&&!hasStudy(s,'mill')&&!s.finished?[to[0]-3.4,to[1]+3.2]:null),beds,place,trek}
}
