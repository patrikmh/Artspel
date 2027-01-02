import {makeSoul,score} from './acting.js';
import * as T from 'three';
import {makeHand,speaks} from './hands.js';
import {habits,makeHabits,perform,duet,orangeAt,suits} from './acts.js';
import {brush,studies} from './villagers.js';
import {makeFace,weave,dress} from './faces.js';
import {makeRoute} from './path.js';
import {drift} from './performance.js';
import {phrases,bilingual} from './phrases.js';
import {makeDirector,moments} from './director.js';
import {cast,chatter} from './cast.js';
import {nightly} from './mornings.js';
import {pasteMaterial,paintOver,standInLight,outward,detail} from './pastose.js';
// Fourteen neighbours with errands of their own. They walk on planted feet,
// carry their weight differently and notice each other and the traveller.
const {sin,cos,min,max,abs,hypot,atan2,acos,exp,floor,PI}=Math,TAU=2*PI;
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>sat(x)**2*(3-2*sat(x));
const wrap=a=>atan2(sin(a),cos(a)),hump=u=>16*(u*(1-u))**2;
const quint=x=>(x=sat(x),x*x*x*(x*(6*x-15)+10)),arch=u=>64*(u*(1-u))**3,soft=x=>.5*(x+Math.sqrt(x*x+.0025));
// From one value to another with given speeds at both ends and no jolt.
const glide=(a,b,v,w,u)=>{const d=b-a;return a+u*(v+u*u*((10*d-6*v-4*w)+u*((-15*d+8*v+7*w)+u*(6*d-3*v-3*w))))};
const Q=new T.Quaternion(),Q2=new T.Quaternion(),V=new T.Vector3(),V2=new T.Vector3(),EU=new T.Euler(),DOWN=new T.Vector3(0,-1,0);
const ink=0x182446,linen=0xfff0c4;
let seed=18890618;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[floor(rand()*a.length)];
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};

function person(oil,def,kit){
  const b=def.build,W=b.w,root=new T.Group(),kid=b.age===0;
  root.name=def.name;
  const frame=group(root),hips=group(frame,0,.9),spine=group(hips),neck=group(spine,0,.575,.005),head=group(neck,0,.045,0);
  // Skin without the dark grooves of the cloth study.
  const {flesh,fabric,locks,paste}=kit,painted=[],own=[...def.id].reduce((q,c)=>q*31+c.charCodeAt(0)>>>0,5)%9973;
  const hue=(c,k)=>{const q=[c>>16&255,c>>8&255,c&255].map(v=>Math.max(0,Math.min(255,v*k+(k>1?10*(k-1):0)))|0);return q[0]<<16|q[1]<<8|q[2]};
  const part=(parent,draw,swatch=.35,how={})=>{
    const skin=swatch<.08,kind=swatch===.31?'hair':'cloth',k=brush(oil,false,swatch,!!paste);draw(k);let m=k.finish();
    if(swatch>=.3)dress(m,kind,kind==='hair'?locks:fabric);else if(skin)m.material=flesh;
    if(paste){
      // The weave lies on the first layer. What is laid over it is its own.
      if(swatch>=.3){const u=m.geometry.attributes.uv.array,to=k.raw.uv;for(let i=0;i<u.length;i++)to[i]=u[i]}
      m.geometry.dispose();m=paintOver(k,how.material||paste[skin?'skin':swatch>=.3?kind:'thing'],{kind,seed:own+painted.length,...(skin?{scale:.42}:{}),...how});painted.push(m)}
    parent.add(m);return m};
  const mop=paste?.swinging();
  // Coat, with a waist, a collar and a row of loaded buttons.
  const coat=part(spine,({profile,dab,rope})=>{
    const w=.205*W,d=.145*W;
    profile(b.coat,[[-.1,w*1.14,d*1.2,0,ink],[-.06,w*1.12,d*1.18],[.03,w*(b.age>.35?1.02:.92),d*(b.w>1.1?1.2:.98)],[.16,w*.98,d*(b.w>1.1?1.16:1.02)],
      [.3,w*1.06,d*1.06],[.42,w*1.08,d*.95],[.49,w*.9,d*.78],[.535,w*.5,d*.6],[.55,w*.3,d*.45]],.05,18);
    profile(b.trim,[[.5,.082,.078,.004,ink],[.53,.088,.084,.004],[.575,.075,.072,.004],[.585,.05,.05,.004]],.05,14);
    for(let i=0;i<4;i++)dab(.012,.02+i*.115,d*(b.w>1.1&&i<3?1.22:1.06),.013,.014,.008,b.trim,0,6);
    for(const s of [-1,1]){rope([[s*.052,.535,d*.5,.012],[s*.068,.455,d*.93,.021],[s*.05,.36,d*1.06,.022],[s*.013,.245,d*1.1,.004]],b.trim,6);rope([[s*.04,.52,d*.62,.005],[s*.048,.44,d*1.0,.006],[s*.034,.35,d*1.12,.006],[s*.006,.25,d*1.13,.002]],ink,4)}
    if(b.apron)profile(linen,[[-.1,w*.8,d*1.27,.012,0xc9b98a],[.02,w*.72,d*1.16,.02],[.2,w*.62,d*1.16,.02],[.3,w*.5,d*1.05,.02]],.05,12);
    if(b.hat==='hood')profile(b.trim,[[-.03,w*1.1,d*1.2,0,0xe2c487],[.0,w*1.08,d*1.18]],.02,14);
  });
  const skirt=b.skirt?part(hips,({profile,rope})=>{
    const w=.23*W,d=.17*W;
    profile(b.skirt,[[-.83,w*1.62,d*1.75,0,ink],[-.8,w*1.66,d*1.8,0,b.trim],[-.76,w*1.6,d*1.75],[-.5,w*1.4,d*1.5],[-.25,w*1.2,d*1.3],[-.06,w*1.02,d*1.08],[.02,w*.92,d*.95]],.09,26);
    if(b.apron)for(let i=0;i<7;i++){const x=(i-3)*.05*W;rope([[x*.7,0,d*1.12,.02],[x,-.3,d*1.5-abs(x)*.4,.034],[x*1.1,-.62,d*1.78-abs(x)*.5,.026]],i%2?linen:0xe9dcae,5)}
  },.35,{tag:at=>at?.036:0,material:paste?.falling()}):part(hips,({profile})=>{
    const w=.22*W,d=.16*W;profile(b.coat,[[-.34,w*1.12,d*1.22,-.02,ink],[-.31,w*1.14,d*1.24,-.02],[-.12,w*1.04,d*1.12],[.0,w*.96,d]],.08,20);
  },.35,{material:paste?.falling()});
  // The head: a warm mask modelled by touches rather than a smooth ball.
  const old=b.age>.55,fem=!!b.skirt&&b.hat!=='hood',hw=kid?1.12:1;
  const face=makeFace(def,kit.night);head.add(face.head,face.eyes);
  part(head,({dab,rope})=>{
    for(const e of [-1,1]){
      const x=e*.0835*hw;dab(x,.118,-.006,.011,.027,.017,b.skin,e*.004,8);
      rope([[x+e*.004,.098,-.004,.003],[x+e*.012,.112,-.012,.004],[x+e*.013,.134,-.01,.0046],[x+e*.006,.146,-.001,.004],[x+e*.001,.138,.006,.002]],0xffd9a0,6);
      rope([[x+e*.005,.108,.003,.002],[x+e*.0085,.122,-.001,.003],[x+e*.005,.135,.002,.002]],0x9a4a34,5);
      if(b.glasses){const ring=[];for(let i=0;i<=16;i++){const a=i*TAU/16;ring.push([e*.0345*hw+.022*cos(a),.139+.02*sin(a),.1085-.004*abs(cos(a)),.0019])}rope(ring,b.trim,5);rope([[e*.056*hw,.142,.101,.0017],[e*.08*hw,.145,.05,.0017],[e*.087*hw,.14,-.004,.0015]],b.trim,4)}
    }
    if(b.glasses)rope([[-.0125*hw,.143,.111,.0016],[0,.1465,.118,.0019],[.0125*hw,.143,.111,.0016]],b.trim,4);
    // A neck, so the head belongs to somebody.
    rope([[0,-.075,-.02,.05],[0,-.02,-.014,.043],[0,.03,-.006,.044],[0,.05,0,.03]],b.skin,12);
  },.07);
  part(head,({profile,dab,rope})=>{
    const h=b.hair;
    if(b.hat!=='hood'){
      const bare=b.hat==='none'||b.hat==='ribbon',cover=bare?1:b.hat==='beret'||b.hat==='bicorne'?.2:.196;
      dab(0,bare?.178:.14,-.03,.09*hw,bare?.094:.066,.087,hue(h,.6),0,14);
      const n=38,wild=kid?.02:.008;
      for(let i=0;i<n;i++){
        const a=PI*.33+i/(n-1)*PI*1.34,x=sin(a),z=cos(a),end=(b.long?-.17:fem&&!b.bun?.015:b.bun?.12:.075)+.022*sin(i*4.1)+wild*sin(i*9.7),k=[.72,1,1.24,.88,1.08][i%5],o=.004*sin(i*2.3);
        rope([...(bare?[[x*.02,.272+o,z*.02-.004,.008],[x*.066*hw,.254+o,z*.07-.004,.0135]]:[[x*.07*hw,cover,z*.07-.004,.004]]),[x*.0985*hw,bare?.2:cover-.012,z*.106-.004,bare?.0145:.0115],[x*(.101+(b.long?.006:0))*hw+o,.135,z*.108-.008,.0125],[x*(b.long?.113:b.bun?.075:.094)*hw+o,mix(.135,end,.62),z*(b.bun?.12:.106)-.012,.01],[x*(b.long?.108:b.bun?.04:.088)*hw,end,z*(b.bun?.1:.1)-.014,.0015]],hue(h,k),6);
      }
      // The front is combed over, a strand at a time, and never quite obeys.
      const f=bare?18:0;
      for(let i=0;i<f;i++){const q=i/(f-1)*2-1,s=q<.18?-1:1,x=q*.07*hw,low=(kid?.186:.2)+.012*sin(i*3.7)+.012*(1-abs(q));
        rope([[.014+x*.18,.268,.012,.006],[.014+x*.62,.257,.062,.0115],[x*1.02+s*.006,.232,.092,.0115],[x*1.16+s*.014,low+.008,.1-.022*abs(q),.008],[x*1.2+s*.02,low-.008,.096-.03*abs(q),.001]],hue(h,[.78,1.05,1.28,.9][i%4]),6)}
      if(b.bun)dab(.01,.3,-.05,.05,.045,.05,h,0,9);
    }
    if(b.beard==='long')for(let i=0;i<30;i++){const x=(i-14.5)*.0052,q=abs(x)/.075;rope([[x*1.05,.052+.045*q*q*1.6,.093-q*.05,.006],[x*1.14,.0,.103-q*.045,.0105],[x*.95+.004*sin(i),-.07,.1-q*.03,.0095],[x*.6+.006*sin(i*2),-.15+.05*q+.012*sin(i*3),.088,.0012]],hue(h,[.8,1.04,1.16,.9][i%4]),6)}
    if(b.beard==='full')for(let i=0;i<32;i++){const x=(i-15.5)*.0052,q=abs(x)/.08;rope([[x*1.04,.05+.062*q*q*1.5,.095-q*.055,.006],[x*1.12,.012,.105-q*.048,.0105],[x*1.0,-.03,.1-q*.035,.009],[x*.8+.004*sin(i*2),-.062+.02*q+.008*sin(i*3),.09,.0012]],hue(h,[.8,1.1,1.35,.95][i%4]),6)}
    if(b.beard==='goatee')for(let i=0;i<11;i++){const x=(i-5)*.0042;rope([[x,.043,.101,.0045],[x*1.05,.01,.109,.0075],[x*.6,-.03,.108,.006],[x*.2,-.066+.008*sin(i*2),.1,.001]],hue(h,[.85,1.1,1.3][i%3]),6)}
    if(b.beard)for(const e of [-1,1])for(let i=0;i<8;i++){const q=i/7;rope([[e*.002,.0775-.007*q,.119,.0035],[e*(.012+.004*q),.0745-.007*q,.119,.0062],[e*(.027+.003*q),.069-.004*q,.107,.0055],[e*(.043+.006*q),(b.beard==='moustache'?.077:.056)+.006*sin(i*2),.091,.0009]],hue(h,[.8,1.1,1.3][i%3]),6)}
  },.31,{material:mop});
  // What he or she has on the head is woven the other way.
  if(!['none','ribbon'].includes(b.hat))part(head,({profile,dab,rope})=>{
    const h=b.hair,t=b.coat;
    if(b.hat==='tall')profile(ink,[[.196,.15,.155,0,ink],[.206,.155,.16],[.214,.1,.106,0,b.trim],[.24,.097,.102,0,b.trim],[.25,.095,.1,0,t],[.4,.1,.104,0,t],[.408,.09,.094,0,0x3b4f86],[.41,.001,.001]],.02,16);
    if(b.hat==='cap')profile(linen,[[.17,.108,.112,-.012,0xd9c48e],[.2,.118,.122,-.014],[.27,.13,.128,-.02],[.32,.09,.09,-.024],[.335,.001,.001,-.024]],.1,18);
    if(b.hat==='beret'){profile(t,[[.2,.1,.104,-.004,ink],[.218,.105,.108,-.004],[.25,.14,.135,-.012,0x2d4a86,1,.02],[.275,.1,.1,-.014,0x3e63a6,1,.025],[.283,.001,.001,-.014,0x3e63a6,1,.025]],.03,16);dab(.025,.29,-.014,.008,.014,.008,ink,0,5)}
    if(b.hat==='shawl'||b.hat==='kerchief'){
      const red=b.hat==='kerchief',c=red?0xd84f3a:b.trim,pale=red?0xf6d9a8:0xfff2c8;
      profile(c,[[.02,.09,.075,-.05],[.1,.108,.1,-.032],[.17,.112,.112,-.016,red?pale:c],[.183,.114,.114,-.016],[.235,.1,.108,-.01],[.283,.06,.066,-.012],[.297,.001,.001,-.014]],.05,22);
      if(red){dab(0,.10,-.142,.026,.022,.020,c,0,8);for(const e of [-1,1])rope([[e*.012,.10,-.145,.012],[e*.034,.075,-.162,.020],[e*.046,.02,-.166,.017],[e*.040,-.03,-.158,.002]],c,7)}
      else for(const e of [-1,1])rope([[e*.088,.06,.02,.018],[e*.076,.0,.055,.022],[e*.044,-.05,.082,.020],[e*.02,-.10,.10,.004]],c,7)}
    if(b.hat==='hood')profile(t,[[-.03,.13,.11,-.05],[.06,.118,.1,-.05],[.16,.12,.112,-.032],[.24,.108,.112,-.018],[.3,.06,.07,-.03],[.32,.001,.001,-.05]],.06,18);
    if(b.hat==='felt'){profile(t,[[.198,.17,.165,0,ink],[.21,.172,.168],[.216,.105,.11,0,b.trim],[.235,.1,.106,0,t],[.3,.082,.095],[.312,.001,.001]],.05,18);rope([[.09,.22,.02,.004],[.14,.3,-.03,.014],[.13,.39,-.1,.002]],b.trim,5)}
    if(b.hat==='straw'){profile(b.trim,[[.2,.2,.2,0,0x9a5a2a],[.208,.205,.205],[.216,.11,.115,0,0x9a3d2a],[.24,.105,.11,0,b.trim],[.3,.09,.095,0,0xffe08a],[.312,.001,.001]],.05,20)}
    if(b.hat==='bicorne')for(let i=0;i<5;i++)rope([[-.2,.19,.02-i*.01,.004],[-.1,.25+i*.018,.04-i*.02,.034],[0,.29+i*.02,.05-i*.022,.04],[.1,.25+i*.018,.04-i*.02,.034],[.2,.19,.02-i*.01,.004]],i===4?b.trim:ink,6);
  },.36,{how:(at,g,S)=>b.hat==='straw'?{way:'round',w:.013,len:.10,wild:.5,lights:.3}:b.hat==='tall'?{w:.018,len:.10}:b.hat==='kerchief'||b.hat==='shawl'?{way:at?'down':'round',w:.018,len:.075,wild:1.1}:{w:.020,len:.085,wild:.3}});
  if(b.hat==='ribbon')part(head,({dab,rope})=>{const h=b.hair;for(const e of [-1,1]){rope([[e*.08,.17,-.03,.02],[e*.13,.12,-.04,.022],[e*.125,.03,-.02,.004]],h,6);dab(e*.1,.175,-.03,.025,.02,.016,0xe2483a,0,6)}},.31,{material:mop});
  if(b.flower)part(head,({dab,rope})=>{for(let i=0;i<11;i++){const a=i*TAU/11;rope([[.118,.222,.03,.008],[.125,.222+.030*sin(a),.03+.030*cos(a),.0125],[.128,.222+.055*sin(a),.03+.055*cos(a),.002]],i%2?0xffc92e:0xf2a21e,5)}dab(.124,.222,.03,.012,.022,.022,0x6d3a1c,0,8)},.07);
  if(b.crate)part(root,({rope,dab})=>{for(let k=0;k<3;k++)for(const s of [-1,1]){rope([[-.62,.05+k*.075,s*.13+.02,.018],[-.24,.05+k*.075,s*.13+.02,.018]],k%2?0xa8723a:0x8a5a2c,4);rope([[-.43+s*.19,.05+k*.075,-.11,.018],[-.43+s*.19,.05+k*.075,.15,.018]],k%2?0x8a5a2c:0xb98346,4)}for(let i=0;i<13;i++)dab(-.43+.055*((i%4)-1.5)*1.9,.20+.045*(i>8?1:0),.02+.07*(floor(i/4)%3-1),.05,.05,.05,i%3?0xf08f26:0xffb347,0,7)},.07);
  // A child is all forehead and cheeks.
  if(kid)head.scale.set(1.36,1.19,1.32);else head.scale.setScalar(1.17);
  const arms=[-1,1].map(s=>{
    const shoulder=group(spine,s*.195*W,.44,0),elbow=group(shoulder,0,-.27,0),wrist=group(elbow,0,-.24,0);
    part(shoulder,({profile})=>profile(b.coat,[[-.3,.045,.048],[-.24,.056,.06],[-.1,.06,.064],[.0,.064*min(1.1,W),.072],[.034,.054*min(1.1,W),.060],[.056,.034,.039],[.066,.004,.005]],.06,14));
    part(elbow,({profile})=>profile(b.coat,[[-.232,.026,.028,0,ink],[-.243,.043,.045,0,b.trim],[-.238,.048,.050,0,b.trim],[-.213,.050,.052,0,b.trim],[-.2,.045,.048],[-.08,.054,.056],[.0,.05,.055],[.03,.02,.024]],.06,14));
const palm=makeHand(flesh,s,{skin:b.skin,pale:hue(b.skin,1.12),hang:true,scale:kid?.9:b.skirt?.80:.86*min(1.08,W)});palm.mesh.position.y=-.047;wrist.add(palm.mesh);
    return {shoulder,elbow,wrist,palm};
  });
  const legs=[-1,1].map(s=>{
    const hip=group(frame,s*.088*W,.88,0),knee=group(hip,0,-.41,0),ankle=group(knee,0,-.41,0),c=b.trousers||ink;
    part(hip,({profile})=>profile(c,[[-.44,.052,.058],[-.4,.06,.066],[-.2,.070,.075],[-.04,.070,.073],[.02,.058,.060],[.05,.02,.02]],.05,12));
    part(knee,({profile})=>profile(c,[[-.4,.046,.05,0,ink],[-.3,.052,.058],[-.14,.058,.066,-.008],[.0,.058,.062],[.03,.03,.034]],.05,12));
    part(ankle,({dab,profile})=>{profile(0x5a3324,[[-.05,.045,.05],[.05,.052,.056],[.1,.055,.058,0,0x8a5636]],.03,10);dab(0,-.045,.05,.052,.04,.125,0x6d3f29,0,10);dab(0,-.068,.05,.055,.014,.132,ink,0,10)},.2);
    return {hip,knee,ankle};
  });
  const props={};let jug;
  const tool=(name,arm,draw,sw=.1)=>{const g=group(arms[arm].wrist,0,-.075,.0);part(g,draw,sw);props[name]=g;return g};
  if(def.prop==='pole')tool('pole',0,({rope,dab})=>{rope([[0,-.75,0,.012],[0,.4,0,.012],[0,1.05,0,.01]],0x9a6532,6);rope([[0,1.05,0,.014],[.03,1.13,0,.018],[0,1.24,.01,.002]],0xffb52e,6);dab(0,1.12,0,.03,.05,.03,0xfff2a0,0,7)});
  if(def.prop==='basket')tool('basket',1,({profile,rope,dab})=>{profile(0xb4732f,[[-.3,.1,.08,.04,ink],[-.29,.13,.1,.04],[-.18,.17,.13,.04,0xd89a48],[-.165,.175,.135,.04,0x8a4f22],[-.17,.15,.11,.04]],.09,16);const h=[];for(let i=0;i<=10;i++){const a=PI*i/10;h.push([.15*cos(a),-.17+.17*sin(a),.04,.011])}rope(h,0xc98a3e,5);for(let i=0;i<5;i++)dab(.08*sin(i*2.4),-.14+.015*(i%2),.04+.06*cos(i*2.4),.055,.04,.045,i%2?0xf5b957:0xe0913a,0,7)});
  if(def.prop==='cane')tool('cane',0,({rope})=>rope([[0,-.62,0,.011],[0,.03,0,.013],[0,.075,.03,.014],[0,.05,.075,.012]],0x7c4826,6));
  if(def.prop==='fiddle'){
    tool('fiddle',1,({dab,rope})=>{dab(0,-.02,.1,.03,.11,.075,0xb5561f,0,9);dab(0,.12,.1,.028,.085,.06,0xcf7428,0,9);rope([[.02,-.05,.1,.012],[.028,-.28,.09,.012],[.02,-.34,.075,.016]],0x3a2118,5);for(let i=0;i<3;i++)rope([[.033,.1,.09+i*.01,.0015],[.037,-.26,.085+i*.004,.0015]],linen,3)});
    tool('bow',0,({rope})=>{rope([[0,0,-.06,.007],[0,-.02,.28,.006],[0,.0,.6,.004]],0x6a3a1e,5);rope([[0,-.025,-.03,.002],[0,-.03,.57,.002]],linen,3)});
  }
  if(def.prop==='book')tool('book',1,({sweep})=>{for(const s of [-1,1])sweep(4,3,s>0?0xfff2cf:0xe9dcae,(a,t)=>[s*(.004+.085*t),-.02+(a/PI)*.075,.05+.025*sin(t*2.4)+.01,1])});
  if(def.prop==='mug')tool('mug',0,({profile,rope,dab})=>{profile(0xb9824a,[[-.07,.036,.036,.045,ink],[-.06,.04,.04,.045],[.02,.043,.043,.045,0xe0b070],[.025,.036,.036,.045]],.03,12);rope([[-.03,.0,.045,.007],[-.07,-.02,.045,.008],[-.035,-.05,.045,.007]],0xb9824a,5);dab(0,.024,.045,.036,.016,.036,0xfff6da,0,8)});
  if(def.prop==='lantern')tool('lantern',1,({profile,rope,dab})=>{rope([[0,.0,0,.006],[0,-.06,0,.006]],ink,4);profile(ink,[[-.24,.05,.05],[-.225,.055,.055],[-.22,.04,.04,0,0xffc23a,1.5],[-.12,.042,.042,0,0xfff0a0,1.6],[-.11,.055,.055,0,ink],[-.06,.012,.012,0,ink]],0,8);dab(0,-.17,0,.05,.055,.05,0xffd65a,0,8)});
  if(def.prop==='jug'){
    const g=group(arms[1].wrist,-.10,-.06,.07);g.rotation.set(1.35,0,.25);part(g,({profile,rope})=>{profile(0xb5582c,[[-.17,.06,.06,0,0x6d2c1a],[-.15,.085,.085],[-.05,.115,.115,0,0xd9803e],[.04,.09,.09],[.09,.058,.058,0,0x8a3a1c],[.13,.066,.066,0,0xe9a050],[.128,.05,.05,0,0x24406c]],.06,16);rope([[.06,.1,0,.012],[.13,.07,0,.014],[.14,-.02,0,.013],[.1,-.07,0,.01]],0xc96a34,6)});
    // The moon is in the water, where she says it is.
    const water=new T.Mesh(new T.CircleGeometry(.052,20),new T.MeshBasicMaterial({color:0x3f78b4,side:T.DoubleSide})),moon=new T.Mesh(new T.CircleGeometry(.021,16),new T.MeshBasicMaterial({color:0xffec94,side:T.DoubleSide}));water.rotation.x=-PI/2;water.position.y=.118;moon.position.set(.007,-.006,.002);water.add(moon);g.add(water);jug=g;
  }
  let yarn;
  if(def.prop==='knitting'){
    tool('knitting',1,({rope})=>{for(const s of [-1,1])rope([[s*.0,.0,.03,.004],[-.12+s*.05,.03,.12,.003]],linen,4)});
    // The scarf runs down her skirt and trails after her along the street.
    const g=new T.PlaneGeometry(1,1,3,26),c=new Float32Array(g.attributes.position.count*3),k=new T.Color();
    for(let i=0;i<c.length/3;i++){k.setHex([0xc83a3a,0xf0b13c,0x3d7fa8,0xf3e3b8][floor(floor(i/4)/2.2)%4]);k.multiplyScalar(.8+.3*((i%4)/3));k.toArray(c,i*3)}
    g.setAttribute('color',new T.BufferAttribute(c,3));yarn=new T.Mesh(g,oil);yarn.frustumCulled=false;yarn.userData.trail=[];
  }
  if(def.prop==='spyglass')tool('spyglass',0,({rope})=>{rope([[0,0,.0,.02],[0,.02,.14,.021],[0,.025,.15,.026,b.trim],[0,.04,.3,.027],[0,.045,.31,.033,b.trim]],0x8a5a2a,8)});
  // Under a long skirt there is no thigh to see, only a shin when the hem flies.
  if(b.skirt)for(const {hip,knee} of legs){for(const o of hip.children)if(o.isMesh)o.visible=false;for(const o of knee.children)if(o.isMesh)o.scale.set(.72,1,.72)}
  root.scale.setScalar(b.h);
  const burden=def.prop==='basket'?[1,.12]:def.prop==='lantern'?[1,.3]:def.prop==='pole'?[.15,1]:def.prop==='cane'?[.22,1]:def.prop==='book'||def.prop==='knitting'?[.35,.35]:[1,1];
  if(paste){for(const m of [face.head.material,...face.eyes.children.map(e=>e.material)])standInLight(m,kit.night,.72);outward(face.head.geometry)}
  return {ribs:coat,hair:mop,jug,burden,root,frame,hips,spine,neck,head,arms,legs,skirt,props,yarn,face,painted};
}

// Poses are goals. Critically damped joints carry one into the next, so a
// person can be interrupted anywhere without a jump.
const feelings={argue:'annoyed',offer:'joy',lamp:'intent',gaze:'awe',heart:'tender',dance:'laugh',point:'surprise',fiddle:'tender',read:'intent',hang:'weary',scold:'annoyed',drink:'mischief',knit:'calm',inspect:'doubt',salute:'proud',spy:'awe',wave:'joy',bucket:'worry',hark:'curious',call:'worry',rub:'weary',jug:'tender'};
const hard=['argue','dance','scold'];
// What a hand does for a word, as angles: shoulder x y z, elbow x z, wrist.
// The last one says whether the other hand joins in.
const signs={self:[-.55,0,.06,-1.95,.42,0,0],you:[-1.12,0,-.1,-.5,0,-.3,0],sky:[-2.5,0,-.28,-.25,0,.1,0],down:[-.8,0,-.18,-.12,0,.35,0],far:[-1.35,0,-1.0,-.14,0,0,0],small:[-.72,0,.06,-1.32,.42,0,1],big:[-1.05,0,-.95,-.3,0,0,1],shrug:[-.5,0,-.5,-1.5,-.42,-.7,1],
 wait:[-1.35,0,-.08,-1.15,0,-.9,0],listen:[-1.75,0,-.62,-2.25,.35,0,0],count:[-1.0,0,-.04,-1.5,0,0,0],paint:[-1.35,0,-.12,-.85,0,.1,0],hand:[-.85,0,.02,-1.6,.18,.5,0],light:[-.7,0,.1,-1.5,.35,.3,1],eyes:[-1.45,0,-.02,-2.0,.22,0,0],give:[-.95,0,-.12,-.7,0,-.6,0],no:[-.95,0,-.16,-1.0,0,-.5,0]};
// The same words from somebody with a real pair of arms, seen from up close:
// the elbows stay bent and near the body.
const modest={you:[-.78,0,-.10,-1.0,.05,-.25,0],sky:[-2.1,0,-.24,-.6,0,.1,0],down:[-.6,0,-.16,-.5,0,.35,0],far:[-1.05,0,-.70,-.6,0,0,0],big:[-.66,0,-.42,-1.0,-.12,-.1,1],wait:[-1.05,0,-.08,-1.35,0,-.9,0]};
// How far the forearm is turned: 1 shows the palm to the sky, -1 to the other.
const turned={self:-.1,you:.75,sky:.1,down:-.7,far:.55,small:.15,big:.85,shrug:1.15,wait:-1.05,listen:-.35,count:-.95,paint:-.1,hand:-.95,light:.85,eyes:-.2,give:1.15,no:-1};
// What the hands look like when they are busy.
const busyHands={point:['point','rest'],wave:['open','rest'],salute:['flat','fist'],argue:['open','open'],scold:['one','fist'],offer:['open','fist'],heart:['flat','rest'],dance:['open','open'],knit:['pinch','pinch'],hang:['pinch','pinch'],read:['pinch','cup'],lamp:['fist','soft'],hark:['rest','cup'],call:['cup','cup'],rub:['flat','flat'],bucket:['hook','hook'],jug:['cup','cup'],inspect:['hook','fist'],gaze:['hook','hook']};
const holding={pole:[1,0],cane:[1,0],mug:[1,0],spyglass:[1,0],basket:[0,1],lantern:[0,1],book:[0,.6],fiddle:[1,.7],knitting:[.6,.6]};
const joints=26;
function pose(p,t,out){
  // out: spine x y z, head x y z, brow, armR(sx sy sz ex ez wx) armL(...), hipDrop, twist, sink, smile
  const n=p.beatClock??=p.clock,q=p.def.build,w=(f,s=0)=>drift(n*f,p.index*7+s);
  out.fill(0);
  const A=(i,sx,sy,sz,ex,ez,wx)=>{const o=7+i*6;out[o]=sx;out[o+1]=sy;out[o+2]=sz;out[o+3]=ex;out[o+4]=ez;out[o+5]=wx};
  const breath=sin(p.breath),hunch=p.def.walk.hunch;
  out[0]=hunch+.018*breath+.02*w(.3);out[1]=.05*w(.22,1);out[2]=.03*w(.25,2);
  out[3]=-hunch*.75+.05*w(.35,3);out[4]=.22*w(.27,4);out[5]=.05*w(.3,5);
  A(0,-.05+.04*w(.4,6),0,-.1-.02*breath,-.28+.05*w(.3,7),0,0);A(1,-.05+.04*w(.4,8),0,.1+.02*breath,-.28+.05*w(.33,9),0,0);
  // Standing still is a slow argument between two legs. The hip goes out over
  // one, the shoulders tip the other way and the arm on that side hangs closer.
  const calm=1-p.motion,side=max(-1,min(1,3.1*w(.13,10))),old=q.age>.75?.6:1;
  out[19]=.074*side*calm*old;out[24]=side*calm;out[2]+=.035*side*calm;out[5]-=.05*side*calm;out[1]+=.07*side*calm;
  out[9]+=.05*max(0,-side)*calm;out[15]+=.05*max(0,side)*calm;out[10]-=.16*max(0,side)*calm;out[16]-=.16*max(0,-side)*calm;
  const act=p.act,e=p.energy;
  if(act==='argue'||act==='offer'&&e>.05){
    const big=.5+.5*e,side=p.beat%2;
    A(side,-.75-.35*sin(n*3.1)*big,0,(side?1:-1)*(.28+.15*sin(n*2.3)),-1.2-.45*sin(n*3.7+1)*big,(side?1:-1)*-.3,.35*sin(n*5.2)*big);
    out[0]+=.08*sin(n*2.1)*big;out[3]+=.12*sin(n*4.3)*big;out[6]=.5*sin(n*1.7);
    if(e<.05){A(0,-.35,0,-.38,-1.7,.75,0);A(1,-.35,0,.38,-1.7,-.75,0);const no=smooth(sin(n*.9+p.index)*4-2.4),huff=smooth(sin(n*.37+2*p.index)*6-4);out[4]+=.25*sin(n*.6)+.2*sin(n*7)*no-.5*huff;out[1]-=.28*huff;out[3]-=.3*huff;out[21]=.012*huff;out[6]=-.7}
  }
  if(act==='offer'){A(1,-.5,0,.18,-1.05,0,.35);A(0,-.95-.12*sin(n*1.6),0,-.1,-.75+.1*sin(n*1.6),.1,-.4);const to=sin(n*.55),give=smooth(sin(n*1.1)*3-1);out[0]+=.06+.13*give;out[1]+=.34*to;out[4]+=.3*to;out[3]+=.08*give;out[5]+=.1*sin(n*1.7);out[7]-=.3*give;out[10]+=.4*give;out[23]=.7}
  if(act==='lamp'){A(0,-2.35+.06*sin(n*1.4),0,-.12,-.35,0,.25);A(1,-1.5,0,-.25,-1.1,-.3,0);const c=(n%6)/6,poke=smooth(c*5)*smooth((.62-c)*7);out[7]-=.22*poke;out[10]+=.2*poke;out[3]-=.5+.08*poke;out[0]-=.1+.05*poke;out[1]+=.12*sin(n*.7);out[21]=-.02+.035*poke;out[12]+=.12*sin(n*6)*poke}
  if(act==='gaze'){A(0,-.2,0,-.02,-1.15,.62,0);A(1,-.2,0,.02,-1.2,-.62,0);out[3]-=.42+.08*w(.2,12);out[4]+=.3*w(.13,13);const sigh=smooth(sin(n*.45+p.index)*5-3.6),tuck=smooth(sin(n*.31+1.7*p.index)*7-5.6);out[0]-=.08+.09*sigh;out[21]=.014*sigh-.01*(1-sigh);if(tuck>.01){out[7]=mix(out[7],-1.35,tuck);out[9]=mix(out[9],.1,tuck);out[10]=mix(out[10],-2.25+.1*sin(n*4),tuck);out[11]=mix(out[11],.35,tuck);out[5]+=.13*tuck;out[3]+=.2*tuck}out[1]+=.1*w(.2,14);out[6]=.6}
  if(act==='heart'){A(0,-.55,0,.05,-1.95,.45,0);A(1,-.1,0,.12,-.3,0,0);out[3]-=.3;out[4]-=.25;out[5]=.12+.08*sin(n*.8);out[1]+=.12*sin(n*.8);out[2]+=.05*sin(n*.8-.4);out[20]=.12*sin(n*.8+.5);out[23]=.6}
  if(act==='dance'){const k=sin(n*7);A(0,-2.4+.4*k,0,-.5,-.6,0,.3*k);A(1,-2.4-.4*k,0,.5,-.6,0,-.3*k);out[2]+=.18*k;out[5]-=.14*k;out[1]+=.3*sin(n*3.5);out[4]-=.2*sin(n*3.5);out[19]=.05*k;out[20]=.45*sin(n*3.5);out[21]=.075*abs(sin(n*7))-.035;out[23]=1}
  if(act==='point'){A(0,-2.1+.1*sin(n*4),0,-.25,-.15,0,0);out[3]-=.35;out[4]-=.2;out[6]=.8;out[23]=.6}
  if(act==='fiddle'){const s=sin(n*5.4+.9*sin(n*1.3));A(1,-1.25,.35,.42,-1.55,-.35,.1+.12*sin(n*11));A(0,-1.0+.12*s,.25,-.35+.1*s,-1.35+.42*s,.5,.25*s);out[3]=.12+.06*s;out[4]=.42;out[5]=-.32;out[2]+=.11*sin(n*2.7);out[20]=.14*sin(n*1.35);out[21]=.012*abs(sin(n*2.7));out[23]=.4}
  if(act==='read'){A(1,-.75,0,.05,-1.25,-.35,.2);const turn=smooth(sin(n*.7)*8-7);A(0,-.72-.12*turn,0,-.05,-1.2,.35+.25*turn,0);const up=smooth(sin(n*.31+1)*6-4.6);out[3]=mix(.42,-.4,up);out[4]*=up;out[6]=up*.8;p.mumbling=1-up;const line=(n*.42)%1;out[4]+=(1-up)*(.16-.32*line);out[0]+=.03*sin(n*1.05);out[20]=.08*sin(n*.35);out[2]+=.03*sin(n*.52)}
  if(act==='hang'){const c=(n%5)/5,up=smooth(c*4)*smooth((1-c)*4);A(0,mix(-.4,-2.55,up),0,-.16,mix(-.7,-.35,up),.1,.2*sin(n*8)*up);A(1,mix(-.4,-2.5,up),0,.16,mix(-.7,-.35,up),-.1,-.2*sin(n*8)*up);const over=.5*sin(floor(n/5)*2.4);out[0]+=mix(.62,-.12,up);out[1]+=mix(-.45,over,up);out[4]+=.25*over*up;out[2]+=.09*over*up;out[3]+=mix(-.1,-.45,up);out[21]=mix(-.12,.022,up);out[8]=.0}
  if(act==='scold'){A(1,-.35,0,.42,-1.75,-.8,0);A(0,-1.35,0,-.1,-.7+.25*sin(n*9),0,.35*sin(n*9));out[0]+=.08;out[6]=-1;out[5]=.06*sin(n*3)}
  if(act==='drink'){const c=(n%6.5)/6.5,up=smooth(c*7)*smooth((.42-c)*7);A(0,mix(-.35,-1.0,up),.1,-.14,mix(-1.2,-2.25,up),.3*up,mix(0,-.45,up));out[3]-=.38*up;out[0]-=.1*up;const hic=max(0,1-((n*.23)%1)*14);out[2]+=.13*sin(n*.9);out[0]+=.07*sin(n*.63)-.12*hic;out[3]-=.16*hic;out[21]=.02*hic;out[19]=.05*sin(n*.9);out[20]=.18*sin(n*.7);out[23]=.6}
  if(act==='knit'){const k=sin(n*9);A(0,-.42,0,-.02,-1.42+.07*k,.42+.05*k,.2*k);A(1,-.42,0,.02,-1.42-.07*k,-.42+.05*k,-.2*k);const look=smooth(sin(n*.5)*5-3.8),pull=smooth(sin(n*.8+1)*6-4.8);out[3]+=.34-.3*look;out[4]+=.35*look;out[7]-=.5*pull;out[10]+=.5*pull;out[0]+=.035*sin(n*1.3);out[2]+=.03*sin(n*.65)}
  if(act==='inspect'){A(1,-1.55,0,.12,-.35,0,1.6);A(0,-.05,0,-.1,-.2,0,0);out[1]+=.5*sin(n*.9);out[4]+=.6*sin(n*.9+.4);out[0]+=.08+.16*smooth(sin(n*.6)*5-3);out[2]+=.06*sin(n*.9);out[20]=.2*sin(n*.45);out[6]=-.4}
  if(act==='salute'){const c=(n%4.4)/4.4,up=smooth(c*16)*smooth((.62-c)*13);A(0,mix(-.05,-1.5,up),0,mix(-.1,-.75,up),mix(-.2,-2.2,up),.55*up,0);out[0]=-.02-.08*up;out[3]=-.06*up;out[4]=.2*(1-up)*sin(n*1.4);out[2]*=.2;out[19]*=.25;out[21]=.012*up}
  if(act==='spy'){const c=smooth(sin(n*.42)*5+3);A(0,mix(-.5,-1.55,c),0,mix(-.1,.02,c),mix(-.9,-1.35,c),.3*c,mix(0,.9,c));A(1,mix(-.6,-1.6,c),0,mix(.05,-.05,c),mix(-1.3,-1.0,c),-.35,0);out[3]-=.38*c;out[0]-=.06*c-.1*(1-c);out[1]+=.3*sin(n*.21);out[4]=.3*sin(n*.21)+.12*(1-c)*sin(n*2.3);out[3]+=.28*(1-c);out[20]=.15*sin(n*.21)}
  if(act==='wave'){A(0,-2.5,0,-.35,-.55+.35*sin(n*9),.3*sin(n*9),0);out[2]+=.07;out[1]-=.12;out[5]+=.08;out[21]=.012;out[23]=1;out[6]=.6}
  if(act==='talk'){
    // The hand that is free answers the word that is being said.
    const b=p.felt?.gesture,F=p.felt?.frame,busy=['pole','cane','mug','spyglass','fiddle'].includes(p.def.prop),two=!['basket','book','knitting','lantern'].includes(p.def.prop)&&!busy,arm=p.def.prop==='fiddle'?0:busy?1:p.def.prop?0:(p.beat+(b?.kind.length||0))%2,big=.6+.4*(F?.size||.8);
    const lay=p.def.build.real?()=>{}:(i,q,k,wx=0,wy=0,wz=0)=>{const o=7+i*6,m=i?-1:1;out[o]=mix(out[o],q[0]*big+wx,k);out[o+1]=mix(out[o+1],m*q[1],k);out[o+2]=mix(out[o+2],m*(q[2]*big+wy),k);out[o+3]=mix(out[o+3],q[3]+wz,k);out[o+4]=mix(out[o+4],m*q[4],k);out[o+5]=mix(out[o+5],q[5],k)};
    // Between words the hands rest where this person rests them.
    const rest=(p.index*5+1)%4;if(rest===1){lay(0,[-.42,0,.02,-1.45,.62,0],.9);if(two)lay(1,[-.42,0,.02,-1.4,.62,0],.9)}else if(rest===2)lay(arm,[.38,0,-.5,-1.35,1.0,0],.9);else if(rest===3)lay(arm,[-.3,0,-.05,-.85,.2,0],.9);
    // While the voice goes on, the hand keeps finding new places for it.
    {const v=[[-.72,0,-.12,-1.05,.1,-.2],[-.55,0,.04,-1.5,.35,0],[-.85,0,-.42,-.75,-.1,-.3],[-.95,0,-.05,-1.25,.15,.1],[-.6,0,-.3,-1.15,-.2,-.1]][(p.beat*2+p.index)%5],v2=[[-.5,0,-.2,-1.1,.1,-.1],[-.7,0,-.38,-.8,-.1,-.2],[-.4,0,.02,-1.4,.5,0]][(p.beat+p.index)%3];
      lay(arm,v,.85*e,0,0,-.22*(p.stress||0));if(two)lay(1-arm,v2,.6*e,0,0,-.12*(p.stress||0));out[1]+=(arm?-1:1)*.10*e;out[19]+=.045*(p.beat%2?1:-1)*e;out[2]+=.03*(p.beat%2?1:-1)*e;out[24]=p.beat%2?1:-1}
    p.arm=p.rig.speech?p.rig.speech.lead:arm;p.two=two;
    if(b){
      const q=p.def.build.real&&modest[b.kind]||signs[b.kind],k=b.k,u=b.u,c=p.clock,wob={paint:[.2*sin(c*5),.16*cos(c*5),0],count:[0,0,.28*abs(sin(u*5.2))*Math.exp(-u*.9)],no:[0,.24*sin(u*9)*Math.exp(-u),0],eyes:[.35*smooth((u-.35)/.3),-.12*smooth((u-.35)/.3),1.35*smooth((u-.35)/.3)],hand:[0,0,.12*sin(c*2)]}[b.kind]||[.03*sin(c*3),0,.05*sin(c*2.3)];
      // Back a little before it goes, and further on every stress.
      if(!p.def.build.real){const wind=sin(PI*sat(u/.26)),hit=p.stress||0;wob[0]+=.26*wind-.13*hit;wob[2]-=.34*wind-.16*hit}
      lay(arm,q,k,...wob);if(q[6]&&two)lay(1-arm,q,k*smooth((u+.02)/.14),...wob);
      const s1=arm?-1:1;
      if(b.kind==='sky'){out[3]-=.36*k;out[0]-=.07*k;out[4]-=.15*s1*k}if(b.kind==='down'||b.kind==='small'||b.kind==='hand'||b.kind==='light'){out[3]+=.22*k;out[0]+=.05*k}
      if(b.kind==='far'){out[4]-=.55*s1*k*smooth((1.5-u)*2);out[1]-=.18*s1*k}if(b.kind==='listen'){out[5]+=.2*s1*k;out[4]-=.25*s1*k;out[0]+=.06*k}
      if(b.kind==='shrug'){out[25]=k;out[5]+=.1*k;out[21]=.006*k}if(b.kind==='you'||b.kind==='give'){out[0]+=.07*k;out[1]+=.08*s1*k}if(b.kind==='big'){out[0]-=.06*k;out[21]=.01*k}if(b.kind==='self')out[5]-=.05*k;
    }
    out[0]+=.03*sin(n*1.1);out[3]+=.12*e*(p.stress||0);out[2]+=.02*sin(n*.7);out[20]=.12*sin(n*.4+p.index);
  }
  // By the well.
  if(act==='bucket'){const k=smooth(sin(n*.55+1)*4+1.6);A(0,-.75,0,-.12,-.5,0,.5);A(1,-.6,0,.16,-.7,0,.4);out[0]+=.42*k;out[3]+=.30*k;out[4]+=.25*sin(n*.7);out[5]+=.12*k;out[21]=-.03*k}
  if(act==='hark'){A(1,-1.75,0,.62,-2.25,-.35,0);A(0,-.3,0,-.02,-1.3,.6,0);out[0]+=.16;out[5]-=.26;out[4]+=.42+.1*sin(n*.6);out[2]-=.07;out[19]=.05}
  if(act==='rub'){const k=sin(n*8);A(0,-.62+.07*k,0,.05,-1.5-.1*k,.60,.2*k);A(1,-.62-.07*k,0,-.05,-1.5+.1*k,-.60,-.2*k);out[3]+=.24;out[0]+=.05;out[25]=.5;out[20]=.1*sin(n*1.2)}
  if(act==='call'){const k=smooth(sin(n*.9)*4-.4);A(0,mix(-.6,-1.6,k),0,mix(-.05,.12,k),mix(-1.4,-2.15,k),.5,0);A(1,mix(-.6,-1.6,k),0,mix(.05,-.12,k),mix(-1.4,-2.15,k),-.5,0);out[0]+=.14+.16*k;out[3]+=.12*k;out[4]+=.3;out[21]=.012*k}
  if(act==='jug'){const t=smooth(sin(n*.5)*5-2.4);A(1,-.95-.15*t,0,-.16,-1.35-.25*t,-.42,.35);A(0,-.95-.15*t,0,.16,-1.35-.25*t,.42,.35);out[0]-=.04;out[3]+=.26+.1*t;out[5]+=.09*sin(n*.6);out[2]+=.05*sin(n*.6);out[23]=.4}
  // Work this village has never heard of.
  p.by=null;const made=(p.acts?.[act]||p.acts?.none)?.({n,p,out,A,e,w,sin,cos,mix,smooth});
  // A habit of their own, laid over whatever they are doing.
  p.doing=made||null;
  if(p.def.duet)p.doing=duet(p.def.duet,p.duetClock||0,out,{width:q.w,small:q.age===0,seed:p.index});
  else if(p.habit&&p.habitK>.01){const H=holding[p.def.prop]||[0,0];p.doing=perform(p.habit.name,p.clock-p.habit.at,out,{side:p.habit.side,width:q.w,seed:p.index,strength:p.habitK,able:[H[0]<.5,H[1]<.5],small:q.age===0,real:!!q.real})}
  if(p.def.prop==='basket'&&act!=='offer')A(1,-.42,0,.16,-1.25,0,.25);
  // The fiddle hangs by its neck while its owner talks.
  if(p.def.prop==='fiddle'&&act==='talk')A(1,-.16,0,.15,-.42,-.10,.15);
  if(p.def.prop==='lantern'&&act!=='inspect')A(1,-.4,0,.12,-.75,0,1.1);
  if(p.def.prop==='cane'&&act!=='argue'&&act!=='talk')A(0,-.28,0,-.14,-.35,0,.55);
  if(p.def.prop==='pole'&&act!=='lamp')A(0,-.75,0,-.12,-1.35,.1,.58+hunch);
}

// The shoulder decides, the elbow follows, the hand arrives last and overshoots.
const pace=[.82,.78,.74,1.12,1.05,.8,1.35,1.04,1,1,.9,.88,.98,1.04,1,1,.9,.88,.98,.5,.7,1,1,.8,1,1];
const loose=[1.7,1.65,1.6,1.7,1.7,1.5,1.7,1.62,1.62,1.62,1.36,1.36,.98,1.62,1.62,1.62,1.36,1.36,.98,1.8,1.6,1.7,1.7,1.8,1.7,1.7];
export function makeTownsfolk(scene,land,oil=studies(),options={}){
  const people=[],colliders=land.colliders,night=options.night;
  // Everybody is dressed from the same few pots of paint.
  const kit={night,flesh:oil.clone(),fabric:oil.clone(),locks:oil.clone()};kit.flesh.map=null;kit.fabric.map=weave('cloth');kit.locks.map=weave('hair');
  if(night){standInLight(kit.flesh,night,.85,weave('hair'));const of=(map,o)=>pasteMaterial(night,{weave:map,color:oil.color,living:true,...o});kit.paste={cloth:of(kit.fabric.map),hair:of(kit.locks.map),thing:of(null),skin:of(null,{how:.8}),swinging:()=>of(kit.locks.map,{swinging:true}),falling:()=>of(kit.fabric.map,{draped:true})}}
  if(options.extras)for(const d of options.extras)colliders.push({x:d.plan[0][0],z:d.plan[0][1],w:.52,d:.54,low:true});
  const free=options.free||((x,z,r=.3)=>!colliders.some(b=>abs(b.x-x)<b.w/2+r&&abs(b.z-z)<b.d/2+r));
  const dot=new T.CircleGeometry(.5,18),dark=options.shade||new T.MeshBasicMaterial({color:0x0c1430,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  (options.only||[...cast,...(options.extras||[])]).forEach((def,index)=>{
    // Two steps a second, not four: longer strides and a little less hurry.
    const made=options.person&&options.knows?.(def.id)!==false;if((!made||options.knows)&&!def.walk.easy)def={...def,walk:{...def.walk,easy:true,speed:def.walk.speed*(def.walk.speed>2?.90:.88),stride:max(def.walk.stride,min(def.walk.speed>2?.40:.335,def.walk.stride*1.32))}};
    const rig=(made?options.person:person)(oil,def,kit),plan=def.plan,s0=index*37%plan.length,at=plan[s0];
    const shade=new T.Mesh(dot,dark);shade.rotation.x=-PI/2;shade.scale.set(.85*def.build.w,.62,1);shade.renderOrder=1;
    scene.add(rig.root,shade);if(rig.yarn)scene.add(rig.yarn);
    const p={def,rig,shade,index,x:at[0],z:at[1],yaw:def.yaw??rand()*TAU,soul:makeSoul(def.id,index+11),v:0,phase:rand(),motion:0,clock:rand()*40,breath:rand()*6,step:s0,mode:'act',left:3+rand()*at[3],act:at[2],
      path:[],energy:0,beat:0,goal:new Float32Array(joints),now:new Float32Array(joints),vel:new Float32Array(joints),feet:[0,1].map(()=>({x:0,z:0,go:-1,fx:0,fz:0,a:0,fa:0})),
      blink:1+rand()*3,greet:1,talked:0,lookX:0,lookY:0,hidden:false,inside:0,mouth:0,speak:null,say:'',acts:options.acts};
    pose(p,0,p.goal);p.now.set(p.goal);plant(p);people.push(p);
  });
  const byId=Object.fromEntries(people.map(p=>[p.def.id,p]));
  let conversation=null,last,hello=0;
  const H0=p=>{const h=holding[p.def.prop]||[0,0];return h[0]>.5?1:h[1]>.5?-1:rand()<.7?-1:1};
  function plant(p){const c=cos(p.yaw),s=sin(p.yaw),h=p.def.build.h;p.feet.forEach((f,i)=>{const x=(i*2-1)*.1*p.def.build.w*h;f.x=p.x+c*x;f.z=p.z-s*x;f.a=p.yaw;f.go=-1})}
  // A voice needs a mouth: both read the same list of syllables.
  function speak(p,text,volume=1){
    const line=options.voice?.(p.def.voice,text,volume)||syllables(text,p.def.voice.rate);
    p.speak={line,t:0};p.beat++;p.script=score(text,options.seconds?.(p.def.voice,text)||0,p.def.id);p.scriptAt=p.clock;return line.length?line[line.length-1].at+line[line.length-1].len:1.2;
  }
  function murmur(p,words,volume=.55){
    const [text,under]=bilingual(words),d=speak(p,text,volume);p.say=text;p.under=under;p.sayFor=max(2.1,d+.9);p.sayAt=0;
  }
  const director=options.director||makeDirector(rand);
  // Set from outside: it is light now, and people talk about other things.
  const api={morning:false};
  const loudness={greet:.8,act:.62,chat:.72,answer:.72};
  function prepare(p,line,kind){
    p.about={line,kind,loud:loudness[kind]??.7,wait:.42};p.breath=PI*1.5;
    return .42+max(1.2,options.seconds?.(p.def.voice,line[0])||syllables(line[0]).length*.19);
  }
  // Is there a house between the two of them?
  function hidden(p,s,check=true){
    if(!check)return false;
    for(let i=1;i<7;i++){const u=i/7;if(!free(mix(p.x,s.x,u),mix(p.z,s.z,u),-.12))return true}return false;
  }
  function next(p){
    const plan=p.def.plan;p.step=(p.step+1)%plan.length;
    const [x,z]=plan[p.step];
    p.path=options.route?options.route(p,x,z):makeRoute(1,colliders,{x:p.x,z:p.z},[x,z,'',.7]);
    if(hypot(x-p.x,z-p.z)>.5&&free(x,z))p.path.push({x,z});
    p.mode='go';p.act='walk';p.stuck=0;
  }
  function arrive(p){
    const [,,act,time,lx,lz]=p.def.plan[p.step];
    p.mode='act';p.act=act;p.left=time*(.8+.5*rand());
    p.face=lx===undefined?undefined:atan2(lx-p.x,lz-p.z);
    if(act==='home'){p.mode='home';p.inside=0}
    else if(p.face===undefined&&(act==='gaze'||act==='spy'||act==='point'))p.face=PI+rand()-.5;
  }
  function near(x,z,r=2.05){
    let best=null,d=r;for(const p of people){if(p.hidden||p.mode==='home'||p.def.fixed)continue;const q=hypot(p.x-x,p.z-z);if(q<d){d=q;best=p}}return best&&best.def.id;
  }
  function talk(id,x,z){
    const p=byId[id];if(!p||p.def.fixed)return null;
    conversation={p};director.hold(true);p.about=null;p.held=true;p.face=atan2(x-p.x,z-p.z);
    const set=p.def.talk[p.talked++%p.def.talk.length];return set.map(([en,sv])=>[p.def.name,en,sv]);
  }
  function line(text){if(conversation)speak(conversation.p,text)}
  // The traveller has the word: whoever was talking stops, lips and hands too.
  function hush(){for(const p of people){if(p===conversation?.p||p.def.fixed){p.speak=null;p.script=null;p.say=''}}}
  function release(){if(conversation){director.hold(false);conversation.p.held=false;conversation.p.left=max(conversation.p.left,1.5);conversation.p.energy=0;conversation=null}}
  // Somebody else decides where a puppet is. It still walks on its own feet.
  function lead(p,dt){
    const q=p.puppet;p.clock+=dt;p.beatClock=(p.beatClock??p.clock)+dt;p.breath+=dt*(1.7+1.6*p.motion);p.jug=0;p.talking=!!q.talking;
    if(p.rig.stride){
      // Down on a chair and up again: the shoes stay, the rest of the body travels.
      const want=q.sit?1:0;if(p.sitWant===undefined){p.sitWant=want;p.sitK=want}
      if(want!==p.sitWant){const dx=p.x-q.x,dz=p.z-q.z,near=hypot(dx,dz)<1.1,w=p.slip?1-smooth(p.slipT*1.15):0;p.sitWant=want;p.slip={dx:dx+(p.slip?.dx||0)*w,dz:dz+(p.slip?.dz||0)*w};p.slipT=0;if(!near){p.slip=null;p.sitK=want}}
      const round_=want&&p.sitK<.05&&abs(wrap(q.yaw-p.yaw))>.55?0:1;p.sitK=want?min(1,max(.002,p.sitK+round_*dt/1.15)):max(0,p.sitK-dt/.95);if(p.slip){if((p.slipT+=round_*dt/(want?1.15:.95))>=1)p.slip=null;else{const a=p.yaw,h=p.def.build.h;p.slip.x=(p.slip.dx*cos(a)-p.slip.dz*sin(a))/h;p.slip.z=(p.slip.dx*sin(a)+p.slip.dz*cos(a))/h}}if(q.sit)p.chair={low:q.low,reach:q.reach,wide:q.wide,ground:q.ground};
    }
    p.x=q.x;p.z=q.z;const turn=wrap(q.yaw-p.yaw);p.spin=(p.spin||0)+dt*(70*turn-16*(p.spin||0));p.yaw+=p.spin*dt;p.v+=(q.speed-p.v)*(1-exp(-dt*12));
    p.motion+=((p.v>.06?sat(p.v/(p.def.walk.speed*.6)):0)-p.motion)*(1-exp(-dt*9));p.act=q.act||(q.free&&q.talking&&p.motion<.2?'talk':p.motion>.4?'walk':'idle');p.habit=null;p.habitK=0;
    if(q.habit){p.habit={name:q.habit,at:q.habitAt??(q.habitAt=p.clock),side:-1};p.habitK=1;if(p.clock-q.habitAt>habits[q.habit].len){q.habitAt=p.clock}}else q.habitAt=undefined;
    p.mouth+=((q.level||0)-p.mouth)*(1-exp(-dt*26));p.energy+=((q.level>0?1:0)-p.energy)*(1-exp(-dt*5));p.stress=0;p.lookY+=((q.look||0)-p.lookY)*(1-exp(-dt*6));p.attend=0;return 1;
  }
  function step(p,dt,s,cam,reduced){
    if(p.puppet)return lead(p,dt);
    const w=p.def.walk,h=p.def.build.h;
    p.clock+=dt;
    // Nobody keeps time like a machine: the pulse runs ahead and hangs back.
    p.beatClock=(p.beatClock??p.clock)+dt*(1+.34*drift(p.clock*.55,p.index*5+90)+.16*drift(p.clock*1.9,p.index*5+91));
    p.breath+=dt*(1.7+1.6*p.motion);p.greet-=dt;
    const anchored=p.def.fixed,talking=conversation?.p===p||!!anchored&&s.talk?.site===p.def.id,eye=anchored&&talking&&cam?cam.position:s;
    const dx=eye.x-p.x,dz=eye.z-p.z,away=hypot(s.x-p.x,s.z-p.z);p.talking=talking;p.met??=0;p.jug=anchored?!!s.well:0;
    // Small habits, dealt out one at a time, and dropped as soon as something
    // more important turns up.
    if(!p.def.duet){
      const quiet=!talking&&!p.speak&&!p.about&&!(p.waving>0),stroll=p.motion>.5,A=p.act;
      const gap={idle:[.3,1.3],gaze:[2.4,5],heart:[4,5],argue:[3.5,6],drink:[4,6],inspect:[4,6],hang:[9,8],dance:[1.2,2.5],walk:[4.5,9],go:[4.5,9],hark:[6,6],spy:[8,8],offer:[7,8],salute:[8,8]}[A];
      p.deck??=makeHabits(p.index+3,p.def.build,2-Math.round((holding[p.def.prop]||[0,0]).reduce((a,b)=>a+(b>.5?1:0),0)));
      if(p.habit){
        const over=p.clock-p.habit.at>habits[p.habit.name].len,moved=stroll&&!habits[p.habit.name].stroll&&!(p.def.build.age===0&&p.habit.name==='plane');
        if(!quiet&&!habits[p.habit.name].meet||moved)p.habitK-=dt*3.4;else p.habitK=min(1,p.habitK+dt*4);
        if(over||p.habitK<=0){p.habit=null;p.habitK=0;p.habitAt=p.clock+(gap?gap[0]+gap[1]*rand():3)}
      }else if(gap&&quiet&&!reduced){
        p.habitAt??=p.clock+1+3*rand();
        if(p.clock>p.habitAt){const k=stroll&&p.def.build.age===0&&rand()<.4?'plane':p.deck.next(stroll);p.habitAt=p.clock+3;if(k){p.habit={name:k,at:p.clock,side:H0(p)};p.habitK=.02}}
      }
      // Neighbours who pass each other say so, with a hat or a hand.
      p.passed??={};
      if(quiet&&p.mode!=='home'&&!reduced)for(const o of people){
        if(o===p||o.hidden||o.def.duet||o.index<p.index||o.def.group&&o.def.group===p.def.group||o.speak||o.about)continue;
        const ax=o.x-p.x,az=o.z-p.z,far=hypot(ax,az);if(far>3.2||p.clock-(p.passed[o.index]??-99)<45)continue;
        const to=atan2(ax,az);if(abs(wrap(to-p.yaw))>1.5||abs(wrap(to+PI-o.yaw))>1.5)continue;
        p.passed[o.index]=p.clock;for(const [a,b,wait] of [[p,o,0],[o,p,.45]]){const k=a.deck?.meet(a.motion>.5);if(k){a.habit={name:k,at:a.clock+wait,side:H0(a)};a.habitK=1}a.regard={who:b,till:a.clock+2.6+wait}}
      }
    }
    // Errands.
    let goal=0,want=p.yaw;
    const others=people.find(o=>o!==p&&!o.hidden&&o.mode==='go'&&hypot(o.x-p.x,o.z-p.z)<.75&&(o.index<p.index));
    const facing=abs(wrap(atan2(dx,dz)-p.yaw))<1;
    const polite=away<1.25&&facing;
    if(talking){p.act='talk';if(anchored)p.face=atan2(dx,dz);want=p.face}
    else if(p.mode==='go'){
      const q=p.path[0];
      if(!q)arrive(p);
      else{
        const ax=q.x-p.x,az=q.z-p.z,d=hypot(ax,az);want=atan2(ax,az);
        if(d<(p.path.length>1?.28:.09)){p.path.shift();if(!p.path.length)arrive(p)}
        else goal=polite||others?0:w.speed*(1+.1*drift(p.clock*.35,p.index*5+73))*(p.path.length===1?min(1,.35+d*1.1):1);
        if(goal&&p.v<.05){p.stuck+=dt;if(p.stuck>4){p.path=[];p.stuck=0}}else p.stuck=0;
      }
    }else if(p.mode==='home'){
      const [,,,time,hx,hz]=p.def.plan[p.step];
      if(!p.hidden){want=atan2(hx-p.x,hz-p.z);goal=.7;if(hypot(hx-p.x,hz-p.z)<.25){p.hidden=true;p.inside=time}}
      else{p.inside-=dt;if(p.inside<0){p.hidden=false;const [x,z]=p.def.plan[p.step];p.mode='go';p.act='walk';p.step=(p.step+p.def.plan.length)%p.def.plan.length;p.path=[{x,z}];p.leaving=true;next(p);p.path.unshift({x,z})}}
    }else{
      p.act=p.def.plan[p.step][2];p.left-=dt;
      if(p.face!==undefined)want=p.face;
      const mate=p.def.group&&p.act==='argue'&&people.find(o=>o!==p&&o.def.group===p.def.group);
      if(mate&&hypot(mate.x-p.x,mate.z-p.z)<3)want=atan2(mate.x-p.x,mate.z-p.z);
      if(p.def.duet)want=p.def.yaw;else if(anchored){want=mix(p.def.yaw,p.def.yaw+max(-.9,min(.9,wrap(atan2(dx,dz)-p.def.yaw))),away<3.4?.75:0);if(s.well&&p.act!=='idle')p.act='jug';if(p.left<0){p.step=(p.step+1)%p.def.plan.length;p.left=p.def.plan[p.step][3]*(.8+.5*rand())}}
      else if(p.left<0)next(p);
    }
    // The traveller is noticed: first the eyes, then perhaps a word. A greeting
    // needs two people who see each other, and somebody who is not running by.
    const seen=away<4.2&&abs(wrap(atan2(dx,dz)-p.yaw))<1.9&&!hidden(p,s),pace=s.speed??1,towards=s.facing===undefined?0:abs(wrap(atan2(p.x-s.x,-(p.z-s.z))-s.facing));
    p.met=seen&&away<2.9&&pace<3.6&&towards<1.15?(p.met||0)+dt:max(0,(p.met||0)-dt*2);
    if(p.act!==p.was){p.was=p.act;p.since=0;p.told=false}p.since+=dt;
    if(!conversation&&!p.about&&!anchored&&(options.phrases||phrases)[p.def.id]){
      const L=(options.phrases||phrases)[p.def.id],say=(kind,key,every,reach,again,then)=>{const list=api.morning?every.filter(l=>!nightly.test(l[0])):every;if(!list.length)return;const line=director.draw(key+(api.morning?'*':''),list,again);
        if(line)director.propose({who:p.def.id,line,kind,key,d:away,reach,play:()=>{then?.();return prepare(p,line,kind)}})};
      if(p.met>.45&&p.greet<0){
        const stained=options.stained?.()&&L.stained;
        say('greet',p.def.id+(stained?'!':'?'),stained||L.greet,3.2,stained?120:150,()=>{p.greet=75;hello++;if(p.act!=='fiddle'&&p.act!=='hang'){const k=p.deck?.meet(p.motion>.5);if(k&&rand()<.7){p.habit={name:k,at:p.clock,side:H0(p)};p.habitK=1}else p.waving=1.9}});
      }
      const own=moments[p.def.id]?.[p.act];
      if(own&&!p.told&&p.since>own[1]&&!hidden(p,s,away>6)){
        // Children only shout at each other, and only in the same street.
        const mate=p.def.group==='kids'&&people.find(o=>o!==p&&o.def.group==='kids');
        if(p.since>own[1]+3)p.told=true;
        else if((!mate||hypot(mate.x-p.x,mate.z-p.z)<7)&&(p.act!=='walk'||p.motion>.8))say('act',p.def.id+p.act,own[0].map(i=>L.hum[i]),own[2],200,()=>{p.told=true;
          if(p.def.id==='luc'&&mate&&rand()<.6)mate.reply={line:phrases.colette.hum[1],at:mate.clock+2.4}});
      }
      if(p.reply&&p.clock>p.reply.at){const line=p.reply.line;p.reply=null;if(director.age(line[0])>90)director.propose({who:p.def.id,line,kind:'answer',d:away,reach:11,play:()=>prepare(p,line,'answer')})}
    }
    // A breath and a look come before the words.
    if(p.about&&(p.about.wait-=dt)<0){const q=p.about;p.about=null;if(!conversation&&!p.hidden&&away<=(q.kind==='greet'?4.4:q.reach||99))murmur(p,q.line,q.loud)}
    p.waving=max(0,(p.waving||0)-dt);if(p.waving>.25&&!talking&&p.motion<.4&&!['argue','fiddle','read','hang'].includes(p.act))p.act='wave';
    // Weight before speed. Drunkards and children steer less exactly.
    p.v+=(goal-p.v)*(1-exp(-dt*(goal>p.v?3.6:7)));if(goal===0&&p.v<.03)p.v=0;
    const wobble=w.drunk?.42*sin(p.clock*1.1)+.2*sin(p.clock*2.3):0,turn=wrap(want-p.yaw);
    p.spin=(p.spin||0)+dt*(38*turn-11.5*(p.spin||0));p.yaw+=p.spin*dt;
    const dir=p.yaw+wobble*p.motion,nx=p.x+sin(dir)*p.v*dt,nz=p.z+cos(dir)*p.v*dt;
    if(p.mode==='home'||p.leaving||free(nx,p.z,.18))p.x=nx;if(p.mode==='home'||p.leaving||free(p.x,nz,.18))p.z=nz;
    if(p.leaving&&free(p.x,p.z,.3))p.leaving=false;
    if(away<.52&&away>.01&&!talking&&!anchored){const k=(.52-away)*min(1,dt*9),x=p.x-dx/away*k,z=p.z-dz/away*k;if(free(x,z,.2)){p.x=x;p.z=z}}
    p.motion+=((p.v>.06?sat(p.v/(w.speed*.6)):0)-p.motion)*(1-exp(-dt*5.5));
    // Speech.
    let open=0;
    if(p.speak){
      p.speak.t+=dt;const l=p.speak.line,k=l.find(a=>p.speak.t<a.at+a.len);
      // The mouth opens as loud as the recording is at this very moment.
      const heard=options.level?.(p.def.voice);
      if(!k&&!(heard>0))p.speak=null;else if(heard!=null)open=heard;else if(k&&p.speak.t>k.at)open=k.open*sin(PI*sat((p.speak.t-k.at)/k.len))**.7;
    }else if(p.mumbling&&p.act==='read')open=.25*max(0,sin(p.clock*11)*sin(p.clock*2.3));
    p.mumbling=0;
    // A stressed syllable: one nod, and with luck a new gesture.
    if(open<.2)p.ready=true;if(p.ready&&open>.45&&p.clock-(p.hit??-9)>.42){p.ready=false;p.hit=p.clock;if(rand()<.55)p.beat++}
    p.stress=sin(min(PI,(p.clock-(p.hit??-9))*7.5))**2*exp(-(p.clock-(p.hit??-9))*2);
    // Whoever listens looks at whoever speaks, and nods now and then.
    const speaker=p.def.group&&!p.speak&&people.find(o=>o!==p&&o.def.group===p.def.group&&o.speak&&hypot(o.x-p.x,o.z-p.z)<3);
    if(anchored)open=max(0,s.mouth?.[p.def.name]||0);
    p.heed=(p.heed||0)+((speaker?1:0)-(p.heed||0))*(1-exp(-dt*5));
    p.mouth+=(open-p.mouth)*(1-exp(-dt*26));p.energy+=((p.speak?1:0)-p.energy)*(1-exp(-dt*5));
    if(p.say){p.sayAt+=dt;if(p.sayAt>p.sayFor)p.say=''}
    const attend=(talking||seen)&&p.act!=='fiddle'?1:0;
    const R=!talking&&p.regard&&p.clock<p.regard.till?p.regard.who:null;
    const lookTo=((R?max(-1.05,min(1.05,wrap(atan2(R.x-p.x,R.z-p.z)-p.yaw))):attend&&!p.def.duet?max(-1.05,min(1.05,wrap(atan2(dx,dz)-p.yaw))):0));
    // The head sets off gently, passes nothing and settles.
    {const n=max(1,Math.ceil(dt*90)),e=dt/n;for(let j=0;j<n;j++){p.lookV=(p.lookV||0)+e*(64*(lookTo-p.lookY)-15.5*(p.lookV||0));p.lookY+=e*p.lookV}}
    p.attend=(p.attend||0)+((R?.8:p.def.duet?.0:p.habit?attend*.45:attend)-(p.attend||0))*(1-exp(-dt*4));
    return away;
  }
  // Cloth lies outside the legs: a knee pushes the hem, and it swings back late.
  function drape(p,pelvis,dt){
    const {rig}=p,mesh=rig.skirt.isMesh?rig.skirt:rig.skirt.children[0],at=mesh.geometry.attributes.position,q=at.array,own=mesh.material.uniforms;
    p.swell??=new Float32Array(4);
    if(!p.cloth&&!own){p.cloth=q.slice();at.setUsage(T.DynamicDrawUsage);
      // The apron lies outside the skirt and has to stay there.
      const c=mesh.geometry.attributes.color;p.over=Float32Array.from({length:at.count},(_,i)=>p.def.build.apron&&q[i*3+2]>.08&&c.getX(i)>.38&&c.getY(i)>.32&&c.getZ(i)>.2?.036:0)}
    const r0=p.cloth,k=1-exp(-dt*16),S=p.swell,W=p.def.build.w;
    // The hem has its own weight: it is late when she turns and late when she stops.
    const H=p.hem??={x:0,z:0,t:0,vx:0,vz:0,vt:0,sp:0,lv:0};
    if(dt){const n=max(1,Math.ceil(dt*120)),e=dt/n,acc=max(-7,min(7,(p.v-H.lv)/dt)),roll=rig.hips.position.x;H.lv=p.v;
      const gx=max(-.09,min(.09,-roll*1.1)),gz=max(-.1,min(.1,-.012*acc-.028*p.v)),gt=max(-.45,min(.45,-.16*(p.spin||0)));
      for(let j=0;j<n;j++){H.vx+=e*(70*(gx-H.x)-5.2*H.vx);H.x+=e*H.vx;H.vz+=e*(62*(gz-H.z)-5*H.vz);H.z+=e*H.vz;H.vt+=e*(48*(gt-H.t)-4.2*H.vt);H.t+=e*H.vt}}
    for(let i=0;i<2;i++){const g=p.feet[i];S[i*2]+=(g.kz-S[i*2])*k;S[i*2+1]+=(g.Z-S[i*2+1])*k}
    if(own){for(let i=0;i<2;i++){const g=p.feet[i];own['leg'+i].value.set(g.kz,g.Z,g.hx,g.X)}own.swell.value.set(...S);own.hem.value.set(H.x,H.z,H.t,p.motion);own.fold.value.set(p.phase,W);return}
    for(let i=0;i<q.length;i+=3){
      const x=r0[i],Y=r0[i+1],z=r0[i+2],depth=sat(-Y/.8);let push=0,pull=0;
      for(let j=0;j<2;j++){
        const g=p.feet[j],t=sat(-Y/.42),leg=t<1?mix(0,max(g.kz,S[j*2]),t):mix(g.kz,mix(g.Z,S[j*2+1],.5),sat((-Y-.42)/.4)),near=1-smooth((abs(x-mix(g.hx,g.X,sat(-Y/.82)))-.07)/(.13*W+.05));
        push=max(push,near*max(0,leg+.135+p.over[i/3]-max(z,0)));pull=max(pull,near*max(0,.13-leg+min(z,0)));
      }
      const d2=depth*depth,fold=.012*sin(9*Math.atan2(x,z)+p.phase*TAU*2)*d2*(.4+p.motion),twist=H.t*d2;
      q[i]=x+H.x*d2+z*twist+x*fold*2;q[i+2]=z+(z>=0?push:-pull)*smooth(depth*5)+H.z*d2-x*twist+z*fold*2;
    }
    at.needsUpdate=true;
  }
  // Where a hand is, in the walker's own space, and how it is turned.
  function wristOf(p,i){
    const {rig}=p,{shoulder,elbow,wrist}=rig.arms[i];
    V.copy(rig.hips.position);Q.copy(rig.hips.quaternion).multiply(rig.spine.quaternion);
    V.add(V2.copy(shoulder.position).applyQuaternion(Q));Q.multiply(shoulder.quaternion);
    V.add((rig.limb?V2.fromArray(rig.limb[0]):V2.set(0,-.27,0)).applyQuaternion(Q));Q.multiply(elbow.quaternion);
    V.add((rig.limb?V2.fromArray(rig.limb[1]):V2.set(0,-.24,0)).applyQuaternion(Q));Q.multiply(wrist.quaternion);
    return V.add(V2.set(0,-.075,0).applyQuaternion(Q));
  }
  const f0=p=>p.felt.gazeX;
  // Long hair, plaits and beards come after the head, and sway back.
  function swing(p,dt){
    const own=p.rig.hair?.uniforms;if(!own?.sway)return;const {head,spine}=p.rig,s=p.sway??={x:0,z:0,t:0,vx:0,vz:0,vt:0,yaw:null};
    const yaw=p.yaw+spine.rotation.y+head.rotation.y,pitch=spine.rotation.x+head.rotation.x,roll=spine.rotation.z+head.rotation.z;
    if(s.yaw!==null&&dt){const wy=max(-6,min(6,wrap(yaw-s.yaw)/dt)),wx=max(-5,min(5,(pitch-s.pitch)/dt)),wz=max(-5,min(5,(roll-s.roll)/dt)),gx=-.010*wz-.07*roll+.012*p.motion*sin(TAU*p.phase),gz=.010*wx+.06*pitch-.016*p.v,gt=-.045*wy,n=max(1,Math.ceil(dt*120)),e=dt/n;
      for(let j=0;j<n;j++){s.vx+=e*(78*(gx-s.x)-6.5*s.vx);s.x+=e*s.vx;s.vz+=e*(70*(gz-s.z)-6*s.vz);s.z+=e*s.vz;s.vt+=e*(66*(gt-s.t)-5.6*s.vt);s.t+=e*s.vt}}
    s.yaw=yaw;s.pitch=pitch;s.roll=roll;own.sway.value.set(max(-.06,min(.06,s.x)),max(-.06,min(.06,s.z)),max(-.4,min(.4,s.t)),p.felt.face.jaw);
  }
  // Things have weight. What hangs, hangs; what leans on the ground, stays there.
  function carry(p,dt,m,a,y){
    const {props}=p.rig,h=p.def.build.h,hang=props.basket||props.lantern,n=max(1,Math.ceil(dt*120)),e=dt/n;
    if(hang){
      const v=wristOf(p,1),s=p.pend??={x:0,z:0,vx:0,vz:0,px:v.x,pz:v.z,py:v.y};
      if(dt){const lx=(v.x-s.px)/dt,lz=(v.z-s.pz)/dt+p.v/h,ax=max(-9,min(9,(lx-(s.lx??lx))/dt)),az=max(-9,min(9,(lz-(s.lz??lz))/dt));s.lx=lx;s.lz=lz;s.px=v.x;s.pz=v.z;
        for(let j=0;j<n;j++){s.vx+=e*(-46*s.x+1.7*az-3.4*s.vx);s.x+=e*s.vx;s.vz+=e*(-46*s.z-1.7*ax-(p.spin||0)*2-3.4*s.vz);s.z+=e*s.vz}}
      hang.quaternion.copy(Q).invert().multiply(Q2.setFromEuler(EU.set(max(-.6,min(.6,s.x)),0,max(-.5,min(.5,s.z)))));
    }
    if(props.pole){
      // Over the shoulder on the way, up into the lamp when he gets there.
      const up=p.act==='lamp'&&m<.4?1:0,s=p.pole??={k:up,v:0};
      for(let j=0;j<n;j++){s.v+=e*(26*(up-s.k)-8.6*s.v);s.k+=e*s.v}
      wristOf(p,0);props.pole.quaternion.copy(Q).invert().multiply(Q2.setFromEuler(EU.set(mix(-.2+.035*m*sin(2*a),.33+.03*sin(p.clock*2.1),s.k),0,mix(-.07,.05,s.k))));
    }
    // Nobody talks with a bow in his face: it lies back along the arm.
    if(props.bow){p.bowed=(p.bowed||0)+((p.act==='talk'?1:0)-(p.bowed||0))*(1-exp(-dt*7));props.bow.rotation.set(-1.38*p.bowed,0,.14*p.bowed)}
    if(props.cane){
      const v=wristOf(p,0),c=cos(p.yaw),sn=sin(p.yaw),s=p.cane??={x:0,z:0,known:false,air:1,fx:0,fz:0};
      const busy=p.act==='talk'||p.act==='argue'||p.act==='wave',ahead=.05+.26*m,X=p.x+(c*v.x*1.12+sn*(v.z+ahead))*h,Z=p.z+(c*(v.z+ahead)-sn*v.x*1.12)*h;
      if(!s.known){s.x=X;s.z=Z;s.known=true}
      const far=hypot(s.x-X,s.z-Z);
      if(s.air>=1&&far>(m>.3?.36:.16)*h){s.air=0;s.fx=s.x;s.fz=s.z}
      if(s.air<1){s.air=min(1,s.air+dt/(m>.3?.36:.5));const u=quint(s.air);s.x=mix(s.fx,X,u);s.z=mix(s.fz,Z,u)}
      const lx=((s.x-p.x)*c-(s.z-p.z)*sn)/h,lz=((s.x-p.x)*sn+(s.z-p.z)*c)/h,ty=max(-.2,min(.2,(land.height(s.x,s.z)-y)/h))+(s.air<1?.07*arch(s.air):0);
      p.lean=(p.lean||0)+((busy?0:1)-(p.lean||0))*(1-exp(-dt*6));
      V2.set(lx,ty,lz).sub(v);const len=V2.length();V2.divideScalar(len);
      Q2.setFromUnitVectors(DOWN,V2);props.cane.quaternion.copy(Q).invert().multiply(Q2).slerp(Q2.identity(),1-p.lean);
      props.cane.scale.y=mix(1,max(.86,min(1.16,len/.62)),p.lean);
    }
  }
  function draw(p,dt,away,reduced){
    const {rig}=p,w=p.def.walk,h=p.def.build.h,m=p.motion;let y=land.height(p.x,p.z);
    // A kerb is a step for the feet. The body takes it more gently.
    if(rig.stride){const was=p.floor;p.floor=was===undefined||abs(y-was)>.6||p.puppet?.sit&&p.sitK>=1?y:was+(y-was)*(1-exp(-dt*9));y=p.floor}
    rig.root.position.set(p.x,y,p.z);rig.root.rotation.y=p.yaw;
    p.shade.position.set(p.x,y+.035,p.z);if(p.puppet?.air)p.shade.position.y=-999;
    // What goes on inside, before anything of it shows.
    const T_=p.stage||{},own=p.puppet?(p.puppet.talking&&T_.text?score(T_.text,T_.seconds||0,p.def.id):null):p.def.fixed?p.talking&&T_.text&&!T_.mine?score(T_.text,T_.seconds||0,p.def.id):null:p.speak||p.talking&&p.script?p.script:null;
    p.felt=p.soul.tick(p.clock,dt,{speech:p.talking&&T_.mine?null:own,age:p.def.fixed||p.puppet?T_.age:p.clock-(p.scriptAt||0),level:p.mouth,listening:p.talking&&(T_.mine||T_.waiting)?1:0,tone:T_.tone,heard:T_.heard,told:p.talking&&T_.mine&&T_.text?score(T_.text,T_.long||0,'you'):null,toldAge:T_.age||0,
      doing:p.talking?'curious':(p.attend||0)>.6&&!hard.includes(p.act)?p.tone==='bold'?'mischief':'tender':p.def.id==='elise'&&p.act==='gaze'?'sad':p.doing&&(p.def.duet||p.habitK>.4||p.doing.own)?p.doing.mood:feelings[p.act]||'calm',strength:p.talking?1:.85,reduced});
    p.duetClock=(p.duetClock||0)+dt*(reduced?0:1);pose(p,p.clock,p.goal);
    const {goal,now,vel}=p,firm=p.def.duet?15:p.act==='dance'||p.by?15:p.act==='fiddle'?17:p.habit?11:9.5,k=p.firm=p.firm===undefined?firm:p.begun!==p.act&&p.begun?min(p.firm,7):p.firm+(firm-p.firm)*(1-exp(-dt*2.6)),n=max(1,Math.ceil(dt*60)),d=dt/n;
    p.begun=p.act;const aims=p.aims??=goal.slice(),haste=k>16?1:1-exp(-dt*(k>12?13+(k-12)*8:11));for(let i=0;i<joints;i++)aims[i]+=(goal[i]-aims[i])*haste;
    for(let i=0;i<joints;i++){let x=now[i],v=vel[i];const q=k*pace[i],c=k>12?1.75:loose[i];for(let j=0;j<n;j++){v+=d*(q*q*(aims[i]-x)-c*q*v);x+=d*v}now[i]=x;vel[i]=v}
    // Stride. In support the sole travels exactly as fast as the ground.
    // Some only walk, one only runs, and a few change from one to the other.
    const own_=rig.stride&&!p.puppet?.sit&&!(p.sitK>0),run=own_&&w.recorded?rig.stride.trot(p.v,w.run[0],dt):w.run?smooth((p.v-w.run[0])/(w.run[1]-w.run[0])):w.speed>2?1:0,M=own_&&w.recorded?rig.stride.gauge(p,h,run,dt,land.height):null,A=M?M.reach:mix(w.stride*(own_?min(1.22,.55+.45*p.v/w.speed):mix(.75,1,sat(p.v/w.speed))),w.run?w.run[2]:w.stride,w.run?run:0),walk_=own_?mix(.62,.565,sat((p.v-1)/.7)):.62,stance=M?M.stance:w.run?mix(walk_,.40,run):w.speed>2?.42:walk_;
    p.stand=Math.abs(now[24])>.45?Math.sign(now[24]):(p.stand??0)*(1-m);
    if(p.v>.02)p.phase=(p.phase+dt*(M?M.rate:p.v/h*stance/(2*A)))%1;
    // Two of them walk the way people were recorded walking: B is what their hips
    // and shoulders do just now, and rec how much of it there is.
    const a=TAU*p.phase,load=a-PI*stance,B=M?M.pose(p.phase):null,rec=M?M.k:0,as=(x,k)=>rec?mix(x,B[k],rec):x;
    const limp=w.limp?w.limp*max(0,sin(a+.4)):0;
    const bob=m*(w.bounce*-cos(2*load)*(1-2*run)*(1-rec)-limp*.05)+now[21];
    const sway=as(m*w.sway*-cos(load),'x'),list=as(m*(.05+w.sway*.6)*cos(load+.3),'list');
    rig.frame.position.y=0;
    // On a chair: the seat takes the weight, and short legs swing in the air.
    const chair=rig.stride&&p.chair||p.puppet,sits=rig.stride&&p.puppet?smooth(p.sitK||0):p.puppet?.sit||0,slip=p.slip?1-smooth(p.slipT*1.15):0,hipY=as((p.def.build.real?own_?.916:.8965+.021*(1-sits):.9)-(p.def.build.real?.006:.012)*m,'hip')+bob-.5*abs(now[19])*.3-(chair?.low??.17)*sits;
    // Bending down, the hips go back so that nobody falls on their nose.
    const seat=-.30*max(0,now[0]-.17)*(1-m)-.30*sits;p.seat0=(p.seat0||0)+(seat-(p.seat0||0))*(1-exp(-dt*12));p.seat=p.seat0+(p.slip?p.slip.z*slip:0)+(rec?rec*B.z:0);
    const aside=p.slip?p.slip.x*slip:0,bow=rig.stride&&p.sitK>0&&p.sitK<1?sin(PI*p.sitK)*.42:0;
    rig.hips.position.set(sway+now[19]+now[20]*.12+aside,hipY,p.seat);
    rig.hips.rotation.set(as(m*.03*cos(2*a+.5),'tip'),as(m*.15*sin(a)*(1-run*.3),'yaw')+now[20]*.25,list+now[19]*1.25);
    if(w.march)rig.hips.rotation.y*=.4;
    rig.spine.rotation.set(now[0]+m*w.lean+as(m*.02*cos(2*a),'bend'),now[1]+as(-m*(.27+.06*drift(p.clock*.3,p.index*5+70))*sin(a),'twist'),now[2]+as(-list*1.7,'tilt')-now[19]*2.1-m*(w.drunk?.12*sin(p.clock*1.4):0),'YXZ');
    const look=p.lookY*.72,at=p.attend||0;
    const F=p.felt.frame,J=p.felt.laugh;rig.spine.rotation.x+=F.lean+.012*J;if(own_){const q=p.tilt??={x:0,v:0},to=.055*sat((p.v-.8)/1.2)*m+max(-.10,min(.10,rig.stride.drive*.045)),n=max(1,Math.ceil(dt*60));for(let j=0;j<n;j++){q.v+=dt/n*(60*(to-q.x)-12*q.v);q.x+=dt/n*q.v}rig.spine.rotation.x+=q.x;rig.hips.rotation.x+=.5*q.x}rig.spine.rotation.y+=.4*F.turn;rig.spine.position.y=(rig.spine0??=rig.spine.position.y)+F.rise*.5+.004*J;
    rig.neck.rotation.set(0,look*.35,0);
    rig.head.rotation.set(mix(now[3],now[3]*.25-.04,at)-m*w.lean*.7+.05*p.mouth+.09*(p.stress||0)*(p.act==='talk'?0:1)+.11*(p.heed||0)*max(0,sin(p.clock*2.9))*smooth(sin(p.clock*.8+p.index)*3),mix(now[4],0,at*.8)+look*.65+as(m*.13*sin(a),'face')+m*.22*drift(p.clock*.33,p.index*5+71)*(1-at),now[5]+now[19]*.9+as(m*.03*cos(load),'level')+F.tilt+.03*at*sin(p.clock*1.3),'YXZ');
    rig.head.rotation.x+=F.chin+p.felt.nod+.03*J-(p.headY||0);rig.head.rotation.y+=p.felt.shake+.6*F.turn+(p.headX||0);for(const a of rig.arms){let up=0;if(rig.stride){const q=a.shoulder.quaternion,y=1-2*(q.x*q.x+q.z*q.z);up=a.up_=(a.up_||0)+(smooth((.35-y)/1.25)-(a.up_||0))*(1-exp(-dt*14))}a.shoulder.position.y=(rig.collar??.44)+F.shoulders*1.2+.05*max(0,now[25])+.005*J+.052*up;if(rig.stride){a.x0??=a.shoulder.position.x;a.shoulder.position.x=a.x0*(1-.13*up)}}
    // Ribs open, eyes go first, then the head, then the chest.
    if(bow){rig.spine.rotation.x+=bow;rig.head.rotation.x-=bow*.55}
    if(rig.ribs){const b=sin(p.breath),big=1+.9*m+.5*(p.speak?1:0);rig.ribs.scale.set(1+.009*b*big,1+.004*b,1+.022*b*big);p.follow=(p.follow||0)+(p.lookY*at-(p.follow||0))*(1-exp(-dt*2.6));rig.spine.rotation.y+=.20*p.follow*(1-m*.6);rig.head.rotation.y+=.10*f0(p)-.12*p.follow;rig.head.rotation.x-=.05*p.felt.gazeY}
    swing(p,dt);
    if(rig.jug)rig.jug.visible=!!p.jug;
    if(rig.skirt){rig.skirt.rotation.set(m*.07*sin(2*a+.6)-now[0]*.3,m*.05*sin(a-.8),m*.09*cos(a-.9)-list);rig.skirt.scale.set(1+.03*m*sin(2*a),1,1+m*.13+.04*sin(2*a+1)*m)}
    for(let i=0;i<2;i++){
      const s=i*2-1,o=7+i*6,{shoulder,elbow,wrist}=rig.arms[i],holds=mix(1,.22,quint((-.3-now[o])/.5))*(rig.burden[i]??1);
      const back=m*w.swing*(1.12+.16*s*drift(p.clock*.4,p.index*5+72))*cos(a+i*PI-.25)*holds;
      const free_=p.def.build.real?m*(1-(rig.burden[i]===0?1:0))*holds:0;
      shoulder.rotation.set(now[o]+(.62+.24*free_)*back+.24*free_,now[o+1],now[o+2]+s*((p.def.build.real?-.022:.03)+m*.05),'XYZ');
      elbow.rotation.set(now[o+3]-m*mix(p.def.build.real?.10+.16*sat((p.v-1)/.8):.18,.95,run)*holds-.26*soft(-m*w.swing*cos(a+i*PI-.62)*holds),0,now[o+4]);
      const H=p.hands??=[{t:.15,v:0},{t:.15,v:0}],g=p.talking||p.speak?p.felt.gesture:null,mine=p.act==='talk'&&(i===p.arm||p.two&&g&&signs[g.kind][6]),full=(p.jug&&p.def.fixed&&p.act==='jug')?1:holding[p.def.prop]?.[i]||0;
      const do_=p.doing&&p.doing.e>.25&&p.doing.fingers[i]?p.doing:null,turnTo=do_?do_.turns[i]:full?0:mine&&g?mix(.35,turned[g.kind],g.k):p.act==='talk'&&i===p.arm?.35+.5*sin(p.beat*2.4):({wave:-1,call:-.4,offer:1,dance:-.6,salute:-.9,argue:.7,rub:0}[p.act]??(p.def.build.real?-.24:.12))*(1-m*.6);
      H[i].v+=dt*(120*(turnTo-H[i].t)-15*H[i].v);H[i].t+=dt*H[i].v;
      wrist.rotation.set(now[o+5]-max(-.6,min(.6,vel[o]*.045+vel[o+3]*.03))*(1-.7*full)+.1*back,full?0:s*1.25*H[i].t,full?0:max(-.35,min(.35,-vel[o+2]*.05)),'YXZ');
      if(away<13)rig.arms[i].palm.tick(p.clock+i*7,dt,full>.9?'fist':do_?do_.fingers[i]:full?'hook':mine&&g&&g.k>.2?(g.kind==='count'?(g.u<.45?'one':g.u<.9?'two':'three'):speaks[g.kind]):p.act==='talk'&&p.energy>.3?['soft','open','pinch','soft','cup'][(p.beat+i*2)%5]:(busyHands[p.act]||['rest','rest'])[i],{seed:p.index*3+i,squeeze:p.stress*.7,life:full?.25:1});
    }
    // Legs reach for the ground through a two-bone solution.
    const c=cos(p.yaw),sn=sin(p.yaw);
    for(let i=0;i<2;i++){const l=(p.liftBy??=[0,0]);l[i]+=((p.doing?p.doing.feet[i]+p.doing.jump:0)-l[i])*(1-exp(-dt*24))}
    const dip=own_?rig.stride.place(p,{dt,h,A,stance,run,y,height:land.height,lift:p.liftBy,toe:p.tip,by:p.puppet?.by||p.by,G:M})*(1-rec):0;
    if(!own_)rig.stride?.rest(p,land.height);
    if(!own_)for(let i=0;i<2;i++){
      const side=i*2-1,ph=(p.phase+i*.5)%1,down=ph<stance,u=down?ph/stance:(ph-stance)/(1-stance),f=p.feet[i];
      const back=-2*(1-stance)/stance,push=.42+.14*run,strike=mix(.3,.12,run);
      const roll=quint((u-.5)/.5),leave=0;
      let z=(down?1-2*u:glide(-1,1,back,back,u))*A,x=side*(.095*p.def.build.w+(w.drunk?.05*sin(p.clock*1.9+i):0)),lift=down?0:arch(u)*(.075+.17*run+(w.march?.09:0)-(w.limp&&i?.04:0)),toe=down?strike*(1-quint(u*4.2))-push*roll:glide(-push,strike,leave,0,u);
      if(m<.985){
        // Standing: each shoe keeps its place until the body has turned away.
        const off=max(0,-side*(p.stand??0)),wide=side*(.1+.035*off+p.def.build.w*.0)*p.def.build.w,fore=.02+.085*off*(p.def.build.age>.75?.5:1);
        const rx=p.x+(c*wide+sn*fore)*h,rz=p.z+(c*fore-sn*wide)*h,other=p.feet[1-i],out=p.yaw+side*(.1+.3*off);
        if(m>.86){f.x=p.x+(c*x+sn*z)*h;f.z=p.z+(c*z-sn*x)*h;f.a=p.yaw;f.go=-1}
        else{
          if(f.go<0&&other.go<0&&!(rig.stride&&sits>0)&&hypot(f.x-rx,f.z-rz)+.2*abs(wrap(f.a-out))>.075){f.go=0;f.fx=f.x;f.fz=f.z;f.fa=f.a}
          if(f.go>=0){f.go=min(1,f.go+dt/.3);const q=smooth(f.go);f.x=mix(f.fx,rx,q);f.z=mix(f.fz,rz,q);f.a=f.fa+wrap(out-f.fa)*q}
          const r=1-quint((m-.06)/.8),ax=((f.x-p.x)*c-(f.z-p.z)*sn)/h,az=((f.x-p.x)*sn+(f.z-p.z)*c)/h,up=f.go>=0?hump(f.go)*.05:0;
          x=mix(x*1,ax,r);z=mix(z*m,az,r);lift=mix(lift*m,up,r)+(p.liftBy??=[0,0])[i];toe=mix(toe*m,0,r);
          if(f.go>=1)f.go=-1;
        }
        if(p.act==='dance')lift+=.06*max(0,sin(p.clock*7+i*PI));
      }
      if(sits&&chair.ground){const k=rig.stride&&!p.sitWant?0:sits;z=mix(z,chair.reach?.[i]??.15,k);x=mix(x,side*(chair.wide??.12),k);lift=mix(lift,p.puppet.tap?.[i]||0,k);toe=mix(toe,(p.puppet.tap?.[i]||0)*-3,k)}else if(sits){z=mix(z,.12+.10*sin(p.clock*3.1+i*2.6),sits);x=mix(x,side*.085,sits);lift+=sits*(.13+.05*max(0,sin(p.clock*3.1+i*2.6)));toe=mix(toe,-.25,sits)}
      z=max(-.5,min(.5,z));
      const gx=p.x+(c*x+sn*z)*h,gz=p.z+(c*z-sn*x)*h,ground=max(-.3,min(.3,(land.height(gx,gz)-y)/h));
      const g=p.feet[i];g.X=x;g.Z=z;g.toe=toe;if(rig.stride&&p.sitK>=1&&p.sitWant){g.x=gx;g.z=gz;g.a=p.yaw;g.go=-1}g.fy=ground+lift+(p.def.build.real?.0835:.085)+(toe<0?-toe*(p.def.build.real?.105:.09):toe*.05);
      g.hx=side*(rig.hip??.088*p.def.build.w)+rig.hips.position.x*.8;
    }
    // The pelvis sinks into a long step instead of snapping the knee straight.
    let room=9;
    const real=p.def.build.real,edge=real?.3:.4,ease=M?.006:real?.014:.024,far_=M?.8175:own_?.811:real?.8165:.803;for(let i=0;i<2;i++){const g=p.feet[i],top=g.fy+Math.sqrt(max(.2,far_*far_-(g.Z-p.seat)**2-(g.X-g.hx)**2))+(real?.018:.02)+(M&&g.go>=0?.3*(1-smooth((g.go-.55)/.45)):0);const d=abs(room-top);room=min(room,top)-(d<edge?ease*Math.log(1+exp(-d/ease)):0)}
    const low=min(hipY,room);p.sunk=p.sunk===undefined?hipY-low:p.sunk+((hipY-low)-p.sunk)*(1-exp(-dt*30));
    // They sink at once, and the two who walk all night rise again in their own time.
    const d0=hipY-room,deep=.5*(d0+Math.sqrt(d0*d0+.0004));p.drop=M?max(deep,min(p.drop??0,.3)-max(1.05,14*(p.drop??0))*dt*.9):0;const pelvis=hipY-max(M?p.drop:p.sunk,deep)+dip;rig.hips.position.y=pelvis;
    if(own_)rig.stride.legs(p,pelvis);else for(let i=0;i<2;i++){
      const side=i*2-1,g=p.feet[i],{hip,knee,ankle}=rig.legs[i],hx=g.hx,hy=pelvis-.02;
      hip.position.set(hx,hy,p.seat);
      const dy=hy-g.fy,D=hypot(dy,g.X-hx),dist=min(.8185,hypot(D,g.Z-p.seat)),bend=acos(sat(dist/.82));
      hip.rotation.set(-(atan2(g.Z-p.seat,D)+bend),0,atan2(g.X-hx,dy));knee.rotation.x=2*bend;
      ankle.rotation.x=-(hip.rotation.x+knee.rotation.x)-g.toe;
      const yaw=m<.86?max(-.7,min(.7,wrap(p.feet[i].a-p.yaw)))*(1-m):0;hip.rotation.y=.35*yaw;ankle.rotation.y=.65*yaw;
      g.ky=hy-.41*cos(hip.rotation.x);g.kz=p.seat+.41*sin(-hip.rotation.x);
    }
    // A shin shows when the hem flies, never through the cloth of someone standing.
    if(p.def.build.skirt&&!p.def.build.knee)for(const {knee} of rig.legs)for(const o of knee.children)if(o.isMesh)o.visible=m>.4;
    if(rig.skirt&&away<58)drape(p,pelvis,dt);
    carry(p,dt,m,a,y);
    // Whoever is made of more than this knows what to do with it.
    if(rig.speech&&!p.habit){const say_=p.act==='talk'||p.puppet?.free&&p.puppet.talking,g_=p.felt?.gesture;if(say_||p.wasTalking>0){p.wasTalking=say_?1.6:p.wasTalking-dt;rig.speech.tick(p,dt,{speaking:say_&&(p.mouth>.02||p.energy>.3),gesture:say_?g_:null,level:p.mouth,size:p.felt?.frame.size??.8,away:p.eyeFar??9,leave:!say_})}}
    if(rig.hold&&(p.habit||p.doing?.own)&&p.doing?.aim)for(let i=0;i<2;i++)if(p.doing.aim[i])rig.hold(i,p.doing.aim[i],p.doing.e);
    rig.after?.(p,dt,p.eyeFar??9);
    // From far off only the first thin layer can be seen.
    if(rig.painted.length){const far=p.eyeFar??9;for(const m of rig.painted)detail(m,far);if(rig.face.coat){rig.face.coat.visible=far<11;detail(rig.face.coat,far,3,11)}}
    // Face.
    if(away<16)rig.face.paint();
    if(away<11){
      // The eyes jump and rest, and they find you.
      // One looks into the left eye, then the right, then at the mouth. To find a
      // word one looks away, up for an idea and down for a sorrow, and comes back.
      const human=p.def.build.real,facing_=human&&(p.talking||p.puppet?.talking||p.puppet?.eyes||(p.attend||0)>.5);
      if(facing_){
        const g=p.gaze??={till:0,x:0,y:0,n:0,away:false,said:null},speaking=(p.mouth||0)>.03||own&&(T_.age??9)<(own.length||0),said=own?.text||null,fresh=said&&said!==g.said&&(T_.age??0)<.4;
        if(fresh)g.said=said;
        if(p.clock>g.till||fresh){
          const mood=p.felt.mood,low=/sad|regret|weary|pain|dry/.test(mood),high=/awe|doubt|curious|hope|joy/.test(mood),chance=fresh?.62:speaking?(g.away?0:.30):g.away?0:.10,was=g.away;
          g.away=rand()<chance;g.n++;
          if(g.away){const s=rand()<.5?-1:1;g.x=s*(.34+.34*rand());g.y=low?-.42-.25*rand():high?.40+.22*rand():(rand()-.5)*.5;g.till=p.clock+(fresh?.45:.35)+.75*rand()}
          else{const k=g.n%3;g.x=(k===0?-.050:k===1?.050:.0)+(rand()-.5)*.02;g.y=k===2&&!speaking?-.05:.075+(rand()-.5)*.02;g.till=p.clock+(speaking?.5:.8)+1.5*rand()}
          if((g.away!==was||fresh)&&rand()<.55)p.soul.wink?.(p.clock+.02);
        }
        // Between the leaps the eye is never quite still.
        p.dart=0;p.dartY=0;p.look_=(p.look_||0)+((g.away?1:0)-(p.look_||0))*(1-exp(-dt*6));
        p.headX=(p.headX||0)+((g.away?g.x*.34:0)-(p.headX||0))*(1-exp(-dt*4.2));p.headY=(p.headY||0)+((g.away?g.y*.22:0)-(p.headY||0))*(1-exp(-dt*4.2));
      }else{p.headX=(p.headX||0)*exp(-dt*4);p.headY=(p.headY||0)*exp(-dt*4);if(p.clock>(p.dartAt||0)){p.dartAt=p.clock+.4+1.9*rand();p.dart=rand()*2-1;p.dartY=rand()*2-1}}
      const at=p.attend||0,k=1-exp(-dt*34);
      p.eyeX=(p.eyeX||0)+(mix((p.dart||0)*.75,(p.lookX||0)+(p.dart||0)*.14,at)-(p.eyeX||0))*k;p.eyeY=(p.eyeY||0)+(mix((p.dartY||0)*.4,.12+(p.dartY||0)*.12,at)-(p.eyeY||0))*k;
      if(facing_){const g=p.gaze,q=1-exp(-dt*46),j=.010;p.eyeX+=((p.puppet?0:(p.lookX||0))+g.x-p.headX*1.6+j*drift(p.clock*3.1,p.index+41)-p.eyeX)*q;p.eyeY+=(g.y-p.headY*1.2+j*drift(p.clock*2.7,p.index+44)-p.eyeY)*q}
      const f=p.felt,v=f.face;
      rig.face.act({...v,blink:max(f.blink,p.act==='heart'&&!p.talking?.55:0),open:min(1,max(v.jaw,f.voiced||p.talking?0:p.mouth*.55,p.doing?.mouth||0)),smile:min(1,v.smile+.35*now[23]*(p.talking?.3:1)),side:f.side,lookX:max(-1,min(1,p.eyeX+(human?0:f.gazeX*.8))),lookY:max(-1,min(1,p.eyeY+(human?0:f.gazeY*.7)))});
    }
    if(rig.knit)rig.knit(p,rig,land,dt,p.eyeFar??9);
    else if(rig.yarn){
      const g=rig.yarn.geometry.attributes.position,tr=rig.yarn.userData.trail,hx=p.x+sn*.3*h,hz=p.z+c*.3*h;
      if(!tr.length||hypot(tr[0][0]-p.x+sn*.32,tr[0][1]-p.z+c*.32)>.09){tr.unshift([p.x-sn*.32,p.z-c*.32]);tr.length=min(tr.length,22)}
      for(let j=0;j<=26;j++){
        const q=j/6;let X,Y,Z,dx=c,dz=-sn;
        if(j<=6){X=mix(hx,p.x+c*.24,q);Z=mix(hz,p.z-sn*.24,q);Y=y+mix(.98*h,.2,q**1.5)}
        else{const o=tr[min(tr.length-1,j-7)],e=tr[min(tr.length-1,j-6)];X=o[0];Z=o[1];Y=land.height(X,Z)+.045+.012*sin(j*1.7);const l=hypot(o[0]-e[0],o[1]-e[1])||1;dx=(o[1]-e[1])/l||dx;dz=-(o[0]-e[0])/l||dz}
        for(let i=0;i<4;i++){const e=(i/3-.5)*.17;g.setXYZ(j*4+i,X+dx*e,Y+.01*sin(i*2+j),Z+dz*e)}
      }
      g.needsUpdate=true;
    }
  }
  const spot=new T.Vector3();
  function tick(t,s,cam,reduced=false){
    const dt=last===undefined||t<last?0:min(.25,t-last);last=t;
    // Pairs in the square share a line of thought.
    if(!options.only)for(const id of Object.keys(chatter)){
      const pair=people.filter(p=>p.def.group===id),st=pair.st||(chatter[id].st??={i:0,k:-1,wait:0}),lines=chatter[id][st.i%chatter[id].length];
      // Nobody goes on about the stars when they are gone.
      if(api.morning&&st.k<0&&lines.some(l=>nightly.test(bilingual(l)[0]))){st.i++;if(rand()<.5)continue}
      const [one,two]=pair,h=min(hypot(one.x-s.x,one.z-s.z),hypot(two.x-s.x,two.z-s.z));
      if(st.k<0){if(conversation||one.hidden||two.hidden||h>7.5||hypot(one.x-two.x,one.z-two.z)>2.6||pair.some(p=>p.speak||p.motion>.5||p.about)||director.age('pair '+id+st.i%chatter[id].length)<240)continue}
      else if(conversation||h>12){st.k=-1;st.i++;director.end();continue}
      if(pair.some(p=>p.speak||p.about))continue;
      st.wait-=dt;if(st.k>=0&&st.wait>0)continue;
      const who=pair[(st.k+1)%2],line=bilingual(lines[st.k+1]);
      director.propose({who:st.k<0?'pair '+id:who.def.id,line:st.k<0?['pair '+id+st.i%chatter[id].length]:line,kind:st.k<0?'chat':'answer',scene:id,d:h,reach:st.k<0?7.5:12,
        play:()=>{if(st.k<0)director.begin(id);st.k++;st.wait=.35+.5*rand();const d=prepare(who,line,'chat');who.beat++;if(st.k>=lines.length-1){st.k=-1;st.i++;director.end()}return d}});
    }
    director.tick(dt,sat((s.speed||0)/5));
    for(const p of people){
      p.stage=s.talk;const away=step(p,dt,s,cam,reduced);
      p.eyeFar=cam?cam.position.distanceTo(spot.set(p.x,cam.position.y,p.z)):9;const show=!p.hidden&&p.eyeFar<58;
      // A basket does not stand there waiting for whoever is to carry it.
      p.rig.root.visible=p.shade.visible=show&&!p.rig.absent;if(p.rig.yarn)p.rig.yarn.visible=show;
      if(show)draw(p,dt,away,reduced);
    }
    orange();
  }
  // The orange goes from hand to hand, and through the air in between.
  let fruit=null;
  function orange(){
    const him=people.find(p=>p.def.duet==='him'),her=people.find(p=>p.def.duet==='her');if(!him||!her)return;
    if(!fruit){fruit=new T.Mesh(new T.IcosahedronGeometry(.052,2),new T.MeshBasicMaterial({vertexColors:true}));const at=fruit.geometry.attributes.position,c=new Float32Array(at.count*3),k=new T.Color();for(let i=0;i<at.count;i++){const l=.5+.5*(at.getY(i)-.5*at.getX(i)+.6*at.getZ(i))/.075,n=sin(i*7.3)*.09;k.setHex(l+n>.78?0xffd070:l+n>.45?0xf59a2a:l+n>.2?0xd96a18:0x8f3a1c).toArray(c,i*3)}fruit.geometry.setAttribute('color',new T.BufferAttribute(c,3));fruit.name='The orange';scene.add(fruit)}
    fruit.visible=him.rig.root.visible;if(!fruit.visible)return;
    const spot=(who,v)=>{const p=who==='her'?her:him;p.rig.root.updateWorldMatrix(true,true);if(who==='hat')return p.rig.head.localToWorld(v.set(0,p.rig.crown??.36,0));const L=p.rig.arms[0].palm.mesh;return L.localToWorld(p.rig.crown?v.set(.034,-.022,.004):v.set(.052,-.050,.0))};
    const o=orangeAt(him.duetClock||0);if(o.who)spot(o.who,fruit.position);else{spot(o.from,V);spot(o.to,V2);const u=o.u;fruit.position.lerpVectors(V,V2,u);fruit.position.y+=4*o.arc*u*(1-u);fruit.rotation.x+=.16;fruit.rotation.z+=.09}
  }
  // Two thirds over the traveller's shoulder, at the height of the speaker's eyes.
  // hem: how much of the picture the words cover. The eyes stay in the middle
  // of what is left, whether there is one line or three answers.
  let covered=0,level=0;const crown=new T.Vector3();
  function frame(cam,hem=0){
    if(!conversation){covered=level=0;return false}
    covered=covered?covered+(hem-covered)*.12:hem;
    const p=conversation.p,h=p.def.build.h,y=land.height(p.x,p.z),a=p.yaw+.3,portrait=cam.aspect<.9,d=(portrait?1.62:1.04)*(.52+.48*h);
    let r=d;for(;r>.86;r-=.12)if(free(p.x+sin(a)*r,p.z+cos(a)*r,.12))break;
    const X=p.x+sin(a)*r,Z=p.z+cos(a)*r;
    cam.position.set(X,max(land.height(X,Z)+.5,y+h*1.55),Z);
    p.rig.head.getWorldPosition(crown);const now=crown.y+.11*h;level=level?level+(now-level)*.08:now;const eyes=level;cam.lookAt(p.x,eyes-r*Math.tan((cam.fov||55)*Math.PI/360)*(covered+.04),p.z);cam.userData.focus=r;cam.updateMatrixWorld();return true;
  }
  // Faces take a tenth of a second each. Do them one at a time, early, while
  // nobody is waiting, instead of when somebody walks up.
  if(typeof window!=='undefined'&&!options.lazy){let k=0;const one=()=>{if(k<people.length){people[k++].rig.face.paint();window.setTimeout(one,k<4?120:420)}};window.setTimeout(one,900)}
  Object.assign(api,{director,tick,near,talk,line,hush,release,frame,people,name:id=>byId[id]?.def.short,place:id=>byId[id]});
  Object.defineProperties(api,{hello:{get:()=>hello},talking:{get:()=>!!conversation}});return api;
}
// Text becomes sounds: one syllable per group of vowels, wide for a, round for o.
export function syllables(text,rate=5.6){
  const out=[],re=/([^aeiouyåäöéèáAEIOUYÅÄÖÉ.,!?…;:]*)([aeiouyåäöéèáAEIOUYÅÄÖÉ]+)|([.,!?…;:]+)/g;let at=.08,m;
  while((m=re.exec(text))){
    if(m[3]){at+=/[.!?…]/.test(m[3])?.3:.16;if(out.length)out[out.length-1].end=m[3][0];continue}
    const v=m[2][0].toLowerCase(),len=(1/rate)*(.78+.5*min(1,(m[1].length+m[2].length)/5));
    out.push({at,len,vowel:v,hard:/[ptkbdgsfc]/i.test(m[1]),hiss:/[sfzvc]/i.test(m[1]),open:'aåä'.includes(v)?1:'oö'.includes(v)?.72:'eé'.includes(v)?.6:.42});at+=len*1.02;
  }
  return out;
}
