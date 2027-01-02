import * as T from 'three';
import {brush} from '../villagers.js';
import {pasteMaterial,paintOver} from '../pastose.js';
import {reach} from '../ny/reach.js';
import {knitting} from './knitting.js';
// What people carry. Made with the same brush as before, and put into hands
// that can close round them.
const {sin,cos,PI,floor,exp,max,min}=Math,linen=0xfff0c4,ink=0x182446,sat=x=>min(1,max(0,x)),smooth=x=>(x=sat(x),x*x*(3-2*x)),mix_=(a,b,t)=>a+(b-a)*t;
let stuff=null,of=null;
export function equip(rig,def,night,oil){
  if(of!==night){of=night;stuff=pasteMaterial(night,{living:true,near:8,lod:24})}
  const b=def.build,J=rig.me.T;let seed=[...def.id].reduce((q,c)=>q*37+c.charCodeAt(0)>>>0,9)%7919;
  const part=(parent,draw,how={})=>{const k=brush(oil,false,.1,true);draw(k);const m=k.finish();m.geometry.dispose();const o=paintOver(k,stuff,{kind:'cloth',seed:seed+=7,...how});rig.painted.push(o);parent.add(o);return o};
  // The middle of a closed fist.
  const grip=i=>{const k=i?'L':'R',w=J[i?9:6],m=J[18+i*15+6],g=new T.Group(),p=rig.me.palm[k];g.position.set(...[0,1,2].map(q=>(m[q]-w[q])*.86+p[q]*.030));rig.arms[i].wrist.add(g);return g};
  const tool=(name,i,draw,how)=>{const g=grip(i);part(g,draw,how);rig.props[name]=g;return g};
  if(def.prop==='pole')tool('pole',0,({rope,dab})=>{rope([[0,-.75,0,.011],[0,.4,0,.011],[0,1.05,0,.009]],0x9a6532,6);rope([[0,1.05,0,.014],[.03,1.13,0,.018],[0,1.24,.01,.002]],0xffb52e,6);dab(0,1.12,0,.03,.05,.03,0xfff2a0,0,7)},{scale:.6});
  if(def.prop==='basket')tool('basket',1,({profile,rope,dab})=>{profile(0xb4732f,[[-.3,.1,.08,.0,ink],[-.29,.13,.1,.0],[-.18,.17,.13,.0,0xd89a48],[-.165,.175,.135,.0,0x8a4f22],[-.17,.15,.11,.0]],.09,16);const h=[];for(let i=0;i<=10;i++){const a=PI*i/10;h.push([.15*cos(a),-.17+.17*sin(a),0,.010])}rope(h,0xc98a3e,5);for(let i=0;i<5;i++)dab(.08*sin(i*2.4),-.14+.015*(i%2),.06*cos(i*2.4),.055,.04,.045,i%2?0xf5b957:0xe0913a,0,7)},{scale:.7});
  if(def.prop==='cane')tool('cane',0,({rope})=>rope([[0,-.62,0,.010],[0,.03,0,.012],[0,.075,.03,.013],[0,.05,.075,.011]],0x7c4826,6),{scale:.5});
  if(def.prop==='fiddle'){
    tool('fiddle',1,({dab,rope})=>{dab(0,-.02,.1,.03,.11,.075,0xb5561f,0,11);dab(0,.12,.1,.028,.085,.06,0xcf7428,0,11);rope([[.02,-.05,.1,.012],[.028,-.28,.09,.012],[.02,-.34,.075,.016]],0x3a2118,5);for(let i=0;i<3;i++)rope([[.033,.1,.09+i*.01,.0015],[.037,-.26,.085+i*.004,.0015]],linen,3)},{scale:.45});
    // By its neck, when nobody plays it.
    {const g=rig.props.fiddle;g.position.x-=.027;g.position.y-=.30;g.position.z+=.082;g.rotation.x=PI}
    tool('bow',0,({rope})=>{rope([[0,0,-.06,.007],[0,-.02,.28,.006],[0,.0,.6,.004]],0x6a3a1e,5);rope([[0,-.025,-.03,.002],[0,-.03,.57,.002]],linen,3)},{scale:.4});
  }
  if(def.prop==='book')tool('book',1,({sweep,rope})=>{for(const s of [-1,1])sweep(4,3,s>0?0xfff2cf:0xe9dcae,(a,t)=>[s*(.004+.085*t),-.02+(a/PI)*.075,.05+.025*sin(t*2.4)+.01,1]);for(const s of [-1,1])rope([[s*.006,-.10,.050,.004],[s*.094,-.10,.060,.004],[s*.094,.060,.060,.004],[s*.006,.060,.050,.004]],0x6a2a20,4)},{scale:.5});
  if(def.prop==='mug')tool('mug',0,({profile,rope,dab})=>{profile(0xb9824a,[[-.07,.036,.036,.045,ink],[-.06,.04,.04,.045],[.02,.043,.043,.045,0xe0b070],[.025,.036,.036,.045]],.03,12);rope([[-.03,.0,.045,.007],[-.07,-.02,.045,.008],[-.035,-.05,.045,.007]],0xb9824a,5);dab(0,.024,.045,.036,.016,.036,0xfff6da,0,8)},{scale:.45});
  if(def.prop==='lantern')tool('lantern',1,({profile,rope,dab})=>{rope([[0,.0,0,.006],[0,-.06,0,.006]],ink,4);profile(ink,[[-.24,.05,.05],[-.225,.055,.055],[-.22,.04,.04,0,0xffc23a,1.5],[-.12,.042,.042,0,0xfff0a0,1.6],[-.11,.055,.055,0,ink],[-.06,.012,.012,0,ink]],0,8);dab(0,-.17,0,.05,.055,.05,0xffd65a,0,8)},{scale:.5});
  if(def.prop==='spyglass')tool('spyglass',0,({rope})=>{rope([[0,0,.0,.02],[0,.02,.14,.021],[0,.025,.15,.026,b.trim],[0,.04,.3,.027],[0,.045,.31,.033,b.trim]],0x8a5a2a,8)},{scale:.5});
  if(def.prop==='jug'){
    const g=new T.Group();g.position.set(-.10,-.06,.07);rig.arms[1].wrist.add(g);g.rotation.set(1.35,0,.25);part(g,({profile,rope})=>{profile(0xb5582c,[[-.17,.06,.06,0,0x6d2c1a],[-.15,.085,.085],[-.05,.115,.115,0,0xd9803e],[.04,.09,.09],[.09,.058,.058,0,0x8a3a1c],[.13,.066,.066,0,0xe9a050],[.128,.05,.05,0,0x24406c]],.06,16);rope([[.06,.1,0,.012],[.13,.07,0,.014],[.14,-.02,0,.013],[.1,-.07,0,.01]],0xc96a34,6)},{scale:.6});
    // The moon is in the water, where she says it is.
    const water=new T.Mesh(new T.CircleGeometry(.052,20),new T.MeshBasicMaterial({color:0x3f78b4,side:T.DoubleSide})),moon=new T.Mesh(new T.CircleGeometry(.021,16),new T.MeshBasicMaterial({color:0xffec94,side:T.DoubleSide}));water.rotation.x=-PI/2;water.position.y=.118;moon.position.set(.007,-.006,.002);water.add(moon);g.add(water);rig.jug=g;
  }
  if(def.prop==='knitting'){
    tool('knitting',1,({rope,dab})=>{for(const s of [-1,1])rope([[s*.0,.0,.03,.004],[-.12+s*.05,.03,.12,.003]],linen,4);for(let i=0;i<9;i++)dab(-.03-.012*i,.012+.004*sin(i*2),.055+.006*i,.016,.018,.014,[0xc83a3a,0xf0b13c,0x3d7fa8][i%3],0,6)},{scale:.4});
    const k=knitting(stuff);rig.yarn=k.mesh;rig.knit=k.lay;
  }
  if(b.crate)part(rig.root,({rope,dab})=>{for(let k=0;k<3;k++)for(const s of [-1,1]){rope([[-.62,.05+k*.075,s*.13+.02,.018],[-.24,.05+k*.075,s*.13+.02,.018]],k%2?0xa8723a:0x8a5a2c,4);rope([[-.43+s*.19,.05+k*.075,-.11,.018],[-.43+s*.19,.05+k*.075,.15,.018]],k%2?0x8a5a2c:0xb98346,4)}for(let i=0;i<13;i++)dab(-.43+.055*((i%4)-1.5)*1.9,.20+.045*(i>8?1:0),.02+.07*(floor(i/4)%3-1),.05,.05,.05,i%3?0xf08f26:0xffb347,0,7)});
  working(rig,def);
}
// ——— Hands that do what the thing wants ———
// The pose says roughly where the arms are. A violin, a spyglass and a mug have
// to be exactly somewhere: under a chin, before an eye, at a pair of lips.
const V=()=>new T.Vector3(),P=V(),F=V(),N=V(),O=V(),D=V(),U=V(),R=V(),A=V(),B=V(),C=V(),L=V(),M=new T.Matrix4(),M2=new T.Matrix4(),Q=new T.Quaternion(),Q2=new T.Quaternion(),X=V(),Y=V(),Z=V(),E=V();
function palmTo(rig,i,point,fingers,palm,pole,k){
  const h=rig.root.scale.x;reach(rig,i,P.copy(point).addScaledVector(fingers,-.082*h).addScaledVector(palm,-.020*h),{pole,fingers,palm,weight:k});
}
function working(rig,def){
  const {props,spine,head,me}=rig,sp=me.T[1],sk=me.T[3],prop=def.prop,at=(x,y,z,o)=>spine.localToWorld(o.set(x,y,z)),way=(x,y,z,o)=>o.set(x,y,z).normalize().transformDirection(spine.matrixWorld);
  const face=(p,o)=>head.localToWorld(o.set(p[0]-sk[0],p[1]-sk[1],p[2]-sk[2])),look=(x,y,z,o)=>o.set(x,y,z).normalize().transformDirection(head.matrixWorld);
  // Hold a thing still in the world, whatever the wrist under it is doing.
  const rest=new Map(Object.values(props).map(g=>[g,[g.position.clone(),g.quaternion.clone()]])),lock=(g,pos,x,y,k)=>{g.parent.updateWorldMatrix(true,false);const [p0,q0]=rest.get(g);M.copy(g.parent.matrixWorld).invert();Z.crossVectors(x,y).normalize();Q.setFromRotationMatrix(M2.makeBasis(x,y,Z));g.parent.getWorldQuaternion(Q2).invert();Q.premultiply(Q2);g.quaternion.copy(q0).slerp(Q,k);if(pos){E.copy(pos).applyMatrix4(M);g.position.lerpVectors(p0,E,k)}else g.position.copy(p0)};
  const chin=me.chin,lips=me.lips,eye=me.T[16],s0=me.T[7];let k=0;
  const step=(want,dt,q=6)=>{k+=((want?1:0)-k)*(1-exp(-dt*q));return k<.01?0:smooth(k)};
  if(prop==='fiddle')rig.work=(p,dt)=>{
    const e=step(p.act==='fiddle'&&p.motion<.5,dt,5);if(!e){for(const g of [props.fiddle,props.bow]){const [a,b]=rest.get(g);g.position.copy(a);if(g===props.fiddle)g.quaternion.copy(b)}return}
    rig.root.updateWorldMatrix(true,true);const n=p.clock,s=sin(n*5.4+.9*sin(n*1.3)),h=rig.root.scale.x;
    // D runs along the neck to the scroll, U out of the strings, R over to the bow.
    way(.66,-.10+.03*sin(n*.9),.74,D);way(-.30,.95,.10,U);U.addScaledVector(D,-U.dot(D)).normalize();R.crossVectors(D,U).normalize();
    at(s0[0]*.46,chin[1]-sp[1]-.062,chin[2]-sp[2]-.052,O);
    X.copy(U);Y.copy(D).negate();const local=(x,y,z,o)=>o.copy(O).addScaledVector(X,x*h).addScaledVector(Y,(y-.20)*h).addScaledVector(L.crossVectors(X,Y),(z-.10)*h);
    // The left hand comes from below, and the fingers arch over the strings.
    local(.004,-.215+.010*sin(n*1.9)+.0025*sin(n*33),.088,A);F.copy(U).multiplyScalar(.80).addScaledVector(R,.52).addScaledVector(D,.12).normalize();N.copy(R).multiplyScalar(.80).addScaledVector(U,-.34).normalize();B.copy(A).addScaledVector(R,-.034*h).addScaledVector(U,-.030*h);palmTo(rig,1,B,F,N,way(.35,-1,-.05,C),e);
    // The bow: always across, more hair down than up.
    local(.040,.045,.095,A);const tilt=.10*sin(n*2.7);D.copy(R).negate().addScaledVector(U,-.16+tilt).normalize();B.copy(A).addScaledVector(D,-(.33+.20*s)*h).addScaledVector(U,.020*h);U.addScaledVector(D,-U.dot(D)).normalize();R.crossVectors(U,D).normalize();
    F.copy(D).multiplyScalar(.62).addScaledVector(U,-.50).addScaledVector(R,-.35).normalize();N.copy(U).multiplyScalar(-.80).addScaledVector(D,-.30).normalize();C.copy(B).addScaledVector(U,.018*h);palmTo(rig,0,C,F,N,way(-.75,-.55,-.25,L),e);
    X.crossVectors(U,D).normalize();lock(props.bow,B,X,U.clone(),e);
    way(.66,-.10+.03*sin(n*.9),.74,D);way(-.30,.95,.10,U);U.addScaledVector(D,-U.dot(D)).normalize();X.copy(U);Y.copy(D).negate();L.crossVectors(X,Y);C.copy(O).addScaledVector(Y,-.20*h).addScaledVector(L,-.10*h);lock(props.fiddle,C,X.clone(),Y.clone(),e);
  };
  if(prop==='spyglass')rig.work=(p,dt)=>{
    const up=p.act==='spy'&&p.motion<.5?sat((-p.now[7]-.62)/.8):0,e=step(up>.45,dt,7);const g=props.spyglass;if(!e){const [a,b]=rest.get(g);g.position.copy(a);g.quaternion.copy(b);return}
    rig.root.updateWorldMatrix(true,true);const h=rig.root.scale.x;look(.02,.03,1,D);look(0,1,0,U);U.addScaledVector(D,-U.dot(D)).normalize();R.crossVectors(U,D).normalize();face([eye[0],eye[1]-.002,eye[2]+.026],O);
    // Right hand round the small end, left hand under the large one.
    C.copy(O).addScaledVector(D,.070*h).addScaledVector(U,-.002*h);F.copy(U).multiplyScalar(.62).addScaledVector(D,.42).addScaledVector(R,.50).normalize();N.copy(R).multiplyScalar(.80).addScaledVector(D,-.30).normalize();B.copy(C).addScaledVector(R,-.030*h);palmTo(rig,0,B,F,N,way(-.75,-.75,-.1,L),e);
    C.copy(O).addScaledVector(D,(.235+.01*sin(p.clock*1.1))*h).addScaledVector(U,-.036*h);F.copy(R).multiplyScalar(-.55).addScaledVector(D,.62).addScaledVector(U,.28).normalize();palmTo(rig,1,C,F,N.copy(U),way(.45,-1,-.05,L),e);
    lock(g,C.copy(O).addScaledVector(D,-.002*h),R.clone(),U.clone(),e);
  };
  // A book has three places: against the chest, before the eyes, and open in
  // one hand while the other one talks.
  if(prop==='book'){
    const g=props.book,chest=[.075,.335,.158,.10,.12,-1],open=[.035,.285,.268,0,.66,-.75],lap=[.105,.190,.232,-.10,.86,-.50],now=[...chest],tip=[.06,0];let lifted=0;
    rig.work=(p,dt)=>{
      const h=rig.root.scale.x,still=p.motion<.5,want=still&&p.act==='read'?open:still&&p.act==='talk'?lap:chest,e=step(want===open,dt,4);for(let c=0;c<6;c++)now[c]+=(want[c]-now[c])*(dt?1-exp(-dt*4.5):1);
      rig.root.updateWorldMatrix(true,true);at(now[0],now[1],now[2],O);way(now[3],now[4],now[5],R);way(0,1,0,U);U.addScaledVector(R,-U.dot(R)).normalize();X.crossVectors(U,R).normalize();
      // The left hand lies flat against the back of it.
      const ux=X.clone(),uy=U.clone();way(-1,0,0,D);D.addScaledVector(R,-D.dot(R)).normalize();F.copy(D).multiplyScalar(.74).addScaledVector(U,.66).normalize();palmTo(rig,1,A.copy(O).addScaledVector(R,-.010*h).addScaledVector(D,.006*h),F,R,way(.62,-1,-.22,L),1);
      lock(g,C.copy(O).addScaledVector(R,-.055*h).addScaledVector(uy,.020*h),ux,uy,1);
      // One finger follows the line, and now and then a page is turned.
      if(!e)return;const n=p.clock,turn=smooth(sin(n*.7)*8-7),line=(n*.42)%1,fast=dt?1-exp(-dt*(line<.08?9:16)):1;tip[0]+=(mix_(.070,-.068,line)*(1-turn)-.085*turn-tip[0])*fast;lifted+=(.050*sin(PI*turn)-lifted)*fast;
      F.copy(D).multiplyScalar(-.62).addScaledVector(U,.74).addScaledVector(R,-.26).normalize();N.copy(R).negate().addScaledVector(F,R.dot(F)).normalize();A.copy(O).addScaledVector(D,-tip[0]*h).addScaledVector(U,(.018-.05*((n*.06)%1))*h).addScaledVector(R,(.016+lifted)*h).addScaledVector(F,-.088*h);palmTo(rig,0,A,F,N,way(-.60,-1,-.20,L),e);
    };
  }
  // While she talks the needles rest at her waist, and so does a mug.
  if(prop==='knitting')rig.work=p=>{if(p.act==='talk'&&p.motion<.5)rig.hold(1,[.135,.150,.215,.35,0,[-.62,.05,.78],[-.55,.60,-.48]],.92)};
  if(prop==='mug')rig.work=(p,dt)=>{
    if(p.act==='talk'&&p.motion<.5)rig.hold(0,[-.165,.160,.225,.35,0,[.52,.05,.85],[.85,.10,-.52]],.92);
    const g=props.mug,h=rig.root.scale.x,up=p.act==='drink'&&p.motion<.5?sat((-p.now[7]-.42)/.5):0,e=step(up>.35,dt,6);rig.root.updateWorldMatrix(true,true);
    if(e){look(0,1,0,U);look(0,0,1,D);face([lips[0]-.004,lips[1]-.052,lips[2]+.052],O);way(1,0,0,R);F.copy(D).multiplyScalar(.62).addScaledVector(R,.74).normalize();N.copy(R).multiplyScalar(.70).addScaledVector(D,-.66).normalize();C.copy(O).addScaledVector(R,-.046*h).addScaledVector(D,.016*h);palmTo(rig,0,C,F,N,way(-.55,-1,-.05,L),e)}
    // Upright, unless somebody drinks from it.
    way(0,0,1,D);D.y=0;D.normalize();U.set(0,1,0).multiplyScalar(cos(.95*e)).addScaledVector(D,-sin(.95*e)).normalize();R.crossVectors(U,D).normalize();lock(g,null,R.clone(),U.clone(),1);g.position.addScaledVector(E.set(0,0,-.045).applyQuaternion(g.quaternion),1);
  };
}
