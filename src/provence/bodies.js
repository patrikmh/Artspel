import * as T from 'three';
import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js';
import {assetURL} from '../assets.js';
import {album,sitting} from './faces.js';
import {hem} from './hem.js';
import {shapes} from '../hands.js';
import {drift} from '../performance.js';
import {pasteMaterial,detail,sparing} from '../pastose.js';
import {reach} from '../ny/reach.js';
import {makeGestures} from '../ny/gestures.js';
import {Coat,toLinear} from './strokes.js';
import {makePots} from './paint.js';
import {equip} from './things.js';
import {loosen} from './loose.js';
import index from './index.json';
// The people of Saint-Rémy. Under the paint there is a skeleton, fingers and
// the muscles of a face (tools/provence), over it a few thousand touches that
// follow every one of them. The rest of the game moves the joints.
const {max,min,abs,sin,cos,exp,PI,hypot,floor}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x));
const joints=['hips','spine','neck','head','shR','elR','wrR','shL','elL','wrL','hiR','knR','anR','hiL','knL','anL','eyR','eyL',...['R','L'].flatMap(s=>[1,2,3,4,5].flatMap(f=>[1,2,3].map(k=>s+f+k))),...Array.from({length:8},(_,i)=>'c'+i),'ribs'];
const at=Object.fromEntries(joints.map((n,i)=>[n,i])),RIBS=at.ribs;
export const known=id=>!!index[id];
// Whoever has hair that hangs.
const flowing={elise:{hair:7,free:1.0},colette:{hair:5,free:.72,long:.20},sunflower:{hair:5,free:.72,long:.20}};
// Bodies travel as text: some hosts keep unknown binary files for the owner.
const bytes=async name=>{const r=await fetch(assetURL(name));if(!r.ok&&r.status)throw Error(name+' '+r.status);const s=atob(await r.json()),b=new Uint8Array(s.length);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i);return b};
async function unzip(b){
  if(b[0]!==0x1f)return b;
  if(typeof DecompressionStream!=='undefined')try{return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}catch{}
  return gunzipSync(b);
}
const kinds={Int16Array,Int8Array,Uint16Array,Uint8Array};
function open(b){
  const n=new DataView(b.buffer,b.byteOffset).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),out={head};let o=4+n;
  for(const [name,type,length,stride,size] of head.arrays){
    const a=new kinds[type](length),wide=a.BYTES_PER_ELEMENT===2,rows=length/stride;let p=o;
    for(let c=0;c<stride;c++){let v=0;if(wide){for(let i=0;i<rows;i++){let d=b[p+i]|b[p+rows+i]<<8;d=d>>1^-(d&1);v=v+d&65535;a[i*stride+c]=v}p+=2*rows}else{for(let i=0;i<rows;i++){v=v+b[p+i]&255;a[i*stride+c]=v}p+=rows}}
    out[name]=a;o+=size;
  }
  return out;
}
let muscles=null;
async function loadMuscles(){
  const b=await unzip(await bytes('night/muscles.json')),n=new DataView(b.buffer,b.byteOffset).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n)));let o=4+n;const C=head.channels.length,set=[];
  head.sets.slice(0,C).forEach(k=>{const d=new DataView(b.buffer,b.byteOffset+o),idx=new Uint16Array(k),move=new Float32Array(k*3),tilt=new Float32Array(k*3);let v=0;for(let j=0;j<k;j++){v+=d.getUint16(j*2,true);idx[j]=v}for(let c=0;c<3;c++)for(let j=0;j<k;j++){move[j*3+c]=d.getInt16(k*2+(c*k+j)*2,true)*2e-6;tilt[j*3+c]=d.getInt8(k*8+c*k+j)/90}o+=k*11;set.push({idx,move,tilt})});
  return {set,far:new Float32Array(19158*3),lean:new Float32Array(19158*3)};
}
// The first layer is never one colour.
const cell=(x,y,z)=>{const v=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return v-floor(v)};
function blotch(x,y,z){const X=floor(x),Y=floor(y),Z=floor(z),u=smooth(x-X),v=smooth(y-Y),w=smooth(z-Z),q=(a,b)=>mix(mix(cell(X,Y+a,Z+b),cell(X+1,Y+a,Z+b),u),0,0);return mix(mix(q(0,0),q(1,0),v),mix(q(0,1),q(1,1),v),w)}
// Painting somebody takes a moment. One at a time, whoever is nearest first, a
// few touches in each frame. Before the doors open there is no frame to lose,
// and it goes faster.
const line=[];let busy=false,hurry=false;
function queue(far,job){line.push({far,job});if(!busy){busy=true;let now=null;const next=()=>{if(!now&&line.length){let k=0;line.forEach((q,i)=>{if(q.far()<line[k].far())k=i});now=line.splice(k,1)[0].job()}if(!now){if(!line.length){busy=false;return}}else if(hurry){while(!now.next().done);now=null}else if(now.next().done)now=null;setTimeout(next,hurry?0:now?14:36)};setTimeout(next,0)}}

export function makePeople(night){
  const phone=sparing(),loader=new T.TextureLoader(),load=(name,srgb)=>{const t=loader.load(assetURL(name));t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=phone?2:8;return t},pots=makePots(night,load),live=new Set(),all=new Set(),V=new T.Vector3();
  const coats=pasteMaterial(night,{living:true,near:7,lod:24,fringe:.75,gloss:.10}),wake=muscles??=loadMuscles();let M=null;wake.then(m=>M=m,()=>{});
  function person(oil,def){
    const id=def.body||def.id,me=index[id],hangs=def.loose||flowing[id],loose=hangs?loosen(me,hangs):null,J=[...me.T,[0,1.22,.02],...(loose?loose.list.map(q=>q.at):[])],b=def.build;Object.assign(b,{real:true,h:me.h||b.h});
    const group=(p,n,base)=>{const g=new T.Object3D(),t=J[at[n]],o=base?J[at[base]]:[0,0,0];g.position.set(t[0]-o[0],t[1]-o[1],t[2]-o[2]);p.add(g);return g};
    const root=new T.Group(),frame=new T.Group();root.add(frame);root.name=def.name;root.scale.setScalar(b.h);
    const hips=group(frame,'hips'),spine=group(hips,'spine','hips'),ribs=group(spine,'ribs','spine'),neck=group(spine,'neck','spine'),head=group(neck,'head','neck'),bones=Array(joints.length);
    const arms=['R','L'].map(k=>{const shoulder=group(spine,'sh'+k,'spine'),elbow=group(shoulder,'el'+k,'sh'+k),wrist=group(elbow,'wr'+k,'el'+k);
      const fingers=[1,2,3,4,5].map(f=>{let p=wrist,o='wr'+k;return [1,2,3].map(s=>{const n=k+f+s,g=group(p,n,o);bones[at[n]]=g;p=g;o=n;return g})}),palm=hand(me,k,fingers);{const w=J[at['wr'+k]],m=J[at[k+'31']];palm.mesh.position.set(...[0,1,2].map(q=>(m[q]-w[q])*.9+me.palm[k][q]*.030))}wrist.add(palm.mesh);bones[at['sh'+k]]=shoulder;bones[at['el'+k]]=elbow;bones[at['wr'+k]]=wrist;return {shoulder,elbow,wrist,palm}});
    const legs=['R','L'].map(k=>{const hip=group(frame,'hi'+k),knee=group(hip,'kn'+k,'hi'+k),ankle=group(knee,'an'+k,'kn'+k);bones[at['hi'+k]]=hip;bones[at['kn'+k]]=knee;bones[at['an'+k]]=ankle;return {hip,knee,ankle}});
    const eyes=['R','L'].map(k=>{const g=group(head,'ey'+k,'head');bones[at['ey'+k]]=g;return g}),coat=Array.from({length:8},(_,i)=>{const g=group(hips,'c'+i,'hips');bones[at['c'+i]]=g;g.userData={a:i/8*2*PI,x:0,z:0,vx:0,vz:0};return g});
    Object.assign(bones,{0:hips,1:spine,2:neck,3:head,[RIBS]:ribs});loose?.list.forEach((q,i)=>{const g=new T.Object3D(),o=J[q.parent];g.position.set(...q.at.map((v,k)=>v-o[k]));bones[q.parent].add(g);bones[RIBS+1+i]=g});const skeleton=new T.Skeleton(bones,J.map(t=>new T.Matrix4().makeTranslation(-t[0],-t[1],-t[2])));
    const soft=b.skirt&&b.hat!=='hood'||b.age===0,young=b.age===0?1:soft?mix(.75,.25,sat(((b.age??.4)-.15)/.5)):sat((.45-(b.age??.4))/.5)*.4,skin=pots.skin({skin:b.skin,soft,own:def.ladder,fresh:young,seed:([...id].reduce((q,c)=>q*31+c.charCodeAt(0)>>>0,7)%97)/97}),eye=pots.eye({iris:def.iris??[0x3f8f9c,0x6f8a3c,0x7a5226,0x4a6fa8,0x548a70][[...id].reduce((a,c)=>a+c.charCodeAt(0),0)%5]}),aged=sat(((b.age??.4)-.28)/.55);
    const rig={root,frame,hips,spine,ribs,neck,head,arms,legs,eyes,coat,bones,skirt:null,props:{},painted:[],burden:def.prop==='basket'?[1,.12]:def.prop==='lantern'?[1,.3]:def.prop==='pole'?[.15,1]:def.prop==='cane'?[.22,1]:def.prop==='book'||def.prop==='knitting'?[.35,.35]:[1,1],crown:me.top-J[at.head][1]+.035,collar:J[at.shR][1]-J[at.spine][1],hip:abs(J[at.hiR][0]),limb:[J[at.elR].map((v,i)=>v-J[at.shR][i]),J[at.wrR].map((v,i)=>v-J[at.elR][i])],me,skin,eye,loose:loose?.wake(bones),get ready(){return state==='here'},get absent(){return state!=='here'},get waiting(){return state==='coming'}};all.add(rig);
    let body=null,state='away',level=-1,parts=[],geo=null,away=0;
    async function fetch_(){
      if(state!=='away')return;state='coming';
      try{const d=open(await unzip(await bytes(`night/${id}.json`)));if(state==='coming')queue(()=>away,function*(){for(const _ of dress(d)){if(state!=='coming')return;yield}if(state!=='coming')return;state='here';live.add(rig);load_()})}catch(e){state='lost';console.warn(e)}
    }
    function load_(){const t=loader.load(assetURL(`night/${id}.webp`),p=>{
      // How this complexion differs from the average of itself.
      const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.drawImage(p.image,p.image.width*.25,p.image.height*.30,p.image.width*.5,p.image.height*.35,0,0,32,32);const q=g.getImageData(0,0,32,32).data;let r=0,k=0,s=0;for(let i=0;i<q.length;i+=4){r+=toLinear(q[i]);k+=toLinear(q[i+1]);s+=toLinear(q[i+2])}const n=q.length/4;skin.uniforms.mean.value.setRGB(r/n,k/n,s/n,T.LinearSRGBColorSpace);skin.uniforms.own.value=t});t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=phone?2:4}
    function* dress(d){
      const h=d.head,n=h.verts,P=new Float32Array(n*3),N=new Float32Array(n*3),D=new Float32Array(n*3);for(let i=0;i<n*3;i++){P[i]=d.p[i]/32767*h.ext+h.mid[i%3];N[i]=d.n[i]/127;D[i]=d.d[i]/127}
      let SP=null;if(h.strands){const k=h.strands;SP=new Float32Array(k*15);for(let i=0;i<k*15;i++)SP[i]=d.sp[i]/32767*h.ext+h.mid[i%3]}
      if(loose){loose.rebone(P,d.j,d.w,n,i=>d.k[i]===4&&[0,1,2,3].some(q=>d.j[i*4+q]===3&&d.w[i*4+q]));if(SP)loose.rebone(SP,d.sj,d.sw,h.strands*5,i=>{if(d.sg[i*3]+d.sg[i*3+1]+d.sg[i*3+2])return false;for(let q=0;q<4;q++)if(d.sj[i*4+q]===3&&d.sw[i*4+q]>9)return true;return false},true)}
      // The chest opens by itself when somebody breathes.
      if(!loose?.back)for(let i=0;i<n;i++)for(let q=0;q<4;q++)if(d.j[i*4+q]===1){const y=P[i*3+1],k=smooth((y-.98)/.16)*smooth((1.46-y)/.12)*.85;let z=-1;for(let e=0;e<4;e++)if(!d.w[i*4+e])z=e;if(k>.02&&z>=0){const w=d.w[i*4+q],g=Math.round(w*k);d.w[i*4+q]=w-g;d.w[i*4+z]=g;d.j[i*4+z]=RIBS}break}
      yield;const sets=[];let o=0;for(const k of h.sets){sets.push(d.i.subarray(o,o+k));o+=k}
      const surface={P,N,D,C:d.c,J:d.j,W:d.w};
      const A={position:new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage),normal:new T.BufferAttribute(N,3).setUsage(T.DynamicDrawUsage),uv:new T.BufferAttribute(Float32Array.from(d.u,(v,i)=>v/65535*(i&1?1:2)),2),tint:new T.BufferAttribute(tinted(d.c),4,true),kind:new T.BufferAttribute(Uint8Array.from(d.k,v=>v===6?2:v===7?1:0),1),skinIndex:new T.BufferAttribute(d.j,4),skinWeight:new T.BufferAttribute(d.w,4,true)};
      const with_=(attrs,ix)=>{const g=new T.BufferGeometry();for(const q in attrs)g.setAttribute(q,attrs[q]);g.setIndex(ix);return g},flesh=[0,2,4].map(i=>with_(A,new T.BufferAttribute(sets[i],1)));
      // Cloth, straw and hair: a dark first layer, and the touches over it.
      const seed=[...id].reduce((q,c)=>q*33+c.charCodeAt(0)>>>0,5)%99991,pile=new Coat(seed),seat=new Int32Array(n).fill(-1),c=new T.Color(),use=s=>Array.from(s,v=>{if(seat[v]<0){const a=mix(.50,1,d.c[v*4+3]/255)*(.74+.52*blotch(P[v*3]*26,P[v*3+1]*17,P[v*3+2]*26+seed%50));c.setRGB(toLinear(d.c[v*4])*a,toLinear(d.c[v*4+1])*a,toLinear(d.c[v*4+2])*a,T.LinearSRGBColorSpace);seat[v]=pile.point([P[v*3],P[v*3+1],P[v*3+2]],[N[v*3],N[v*3+1],N[v*3+2]],c);pile.bone([d.j[v*4],d.j[v*4+1],d.j[v*4+2],d.j[v*4+3]],[d.w[v*4]/255,d.w[v*4+1]/255,d.w[v*4+2]/255,d.w[v*4+3]/255],1)}return seat[v]});
      const near=use(sets[1]),mid=use(sets[3]),far=use(sets[5]);pile.face(...[]);for(const v of near)pile.under.push(v);
      yield;yield* pile.covering(surface,sets[1],{scale:b.h<.85?.86:1,...def.brush});yield;pile.outline(surface,sets[1],{scale:b.h<.85?.8:1});yield;
      if(SP){pile.comb({n:h.strands,P:SP,N:d.sn,C:d.sc,T:d.st,J:d.sj,W:d.sw,R:d.sr,G:d.sg},{scale:b.h<.85?.95:1,keep:phone?(def.loose?.85:.62):1});yield}
      const g=pile.finish(),base=g.userData.base,over=g.index.array.subarray(base),attrs=g.attributes,cloth=[g,...[[mid,.42],[far,.10]].map(([ix,part])=>{const k=floor(over.length*part/6)*6,a=new Uint32Array(ix.length+k);a.set(ix);a.set(over.subarray(0,k),ix.length);const q=with_(attrs,new T.BufferAttribute(a,1));q.userData={base:ix.length,full:a.length};return q})];
      const ball=new T.Sphere(new T.Vector3(0,.86,0),1.35),add=(g,m)=>{const s=new T.SkinnedMesh(g,m);s.bind(skeleton,new T.Matrix4());s.boundingSphere=ball;s.visible=false;root.add(s);return s};
      parts=[add(flesh[0],skin),add(cloth[0],coats),add(eyeballs(h.eyes),eye)];geo={flesh,cloth};
      body={fi:d.fi,fw:d.fw,A,P0:P.slice(),N0:N.slice(),live:pile.live,S:g.attributes.position,S0:g.attributes.position.array.slice()};level=-1;last.fill(9);
    }
    // Two globes with an iris each, turned by their own small bones.
    function eyeballs(E){
      const P=[],N=[],B=[],I=[],J_=[],W_=[],n=22,m=12;E.forEach(([x,y,z,r],e)=>{const o=P.length/3;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const t=(j/m)**1.25*PI*.78,a=i/n*2*PI,X=sin(t)*cos(a),Y=sin(t)*sin(a),Z=cos(t),bulge=1+.055*smooth((.50-sin(t))/.16)*(Z>0?1:0);P.push(x+X*r*bulge,y+Y*r*bulge,z+Z*r*bulge);N.push(X,Y,Z);B.push(X,Y,Z);J_.push(at.eyR+e,0,0,0);W_.push(255,0,0,0);if(i&&j){const k=o+j*(n+1)+i;I.push(k-n-2,k-1,k,k-n-2,k,k-n-1)}}});
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('ball',new T.Float32BufferAttribute(B,3));g.setAttribute('skinIndex',new T.BufferAttribute(Uint8Array.from(J_),4));g.setAttribute('skinWeight',new T.BufferAttribute(Uint8Array.from(W_),4,true));g.setIndex(I);return g;
    }
    rig.show=far=>{
      away=far;if(far<60)fetch_();if(!body)return;const l=far<(level===0?9.4:8.4)?0:far<(level===1?23:21)?1:2;
      if(l!==level){level=l;parts[0].geometry=geo.flesh[l];parts[1].geometry=geo.cloth[l];parts[0].visible=parts[1].visible=true;parts[2].visible=l<2}
      if(l===0)detail(parts[1],far,6.5,24);
    };
    // ——— The face ———
    const w=new Float32Array(20),last=new Float32Array(20).fill(9);
    rig.face={head:root,eyes:new T.Group(),coat:null,paint(){},surface:null,
      act({blink=0,open=0,brow=0,smile=0,lookX=0,lookY=0,frown=0,inner=0,knit=0,wide=0,squint=0,lids=0,sad=0,purse=0,stretch=0,press=0,sneer=0,cheek=0,asym=0,side=1,funnel=0,upper=0,lower=0,chinUp=0,flare=0,part=0,tuck=0,flush=0,well=0}){
        knit=max(knit,frown);const m=me.mood||{},heavy=min(1,blink+(1-blink)*((m.lids??.03)+max(0,lids*.42-wide*.24)+.12*squint+max(0,-lookY)*.20)),gx=lookX*.46,gy=-lookY*.30;
        eyes.forEach((e,i)=>e.rotation.set(gy-(m.gaze||0),gx+(i?-.032:.032),0,'YXZ'));
        const u=skin.uniforms,laugh=max(0,smile);{const y=1-.80*young;u.fold.value.set(min(1,max(0,brow)*.95+.55*inner)*(.55+.45*aged)*y,min(1,knit*1.05+.25*inner+(m.knit||0)*.8)*y,min(1,laugh*(.95-.25*open)+.35*cheek+.45*sneer+.30*stretch)*y,min(1,.12+aged*.80+.18*sad)*(1-young)**1.5)}u.heat.value.set(.16+.85*flush+.25*(m.heat||0),well);
        eye.uniforms.lid.value=1-heavy;eye.uniforms.wet.value=1+1.6*well;eye.uniforms.pupil.value=.205+.035*wide-.02*squint+.006*sin((rig.clock||0)*1.3);
        if(!M||!body||level>1)return;const s=x=>x*x*(3-2*x),talk=open*(.72-.20*open);
        const v=[s(heavy)*1.04,talk*(1-.35*purse),max(0,brow)*1.25+(m.brow||0),laugh*(.98-.18*open)+.28*cheek+(m.smile||0),wide*.55*(1-heavy)+(m.wide||0),min(1,squint*.90+.34*laugh)*(1-heavy*.7),inner*1.35+(m.inner||0),max(0,knit*1.28-max(0,brow)*.3)+max(0,-brow)*.4+(m.knit||0),max(0,sad)*.95+max(0,-smile)*.5,purse*.95,stretch*.58,press*.85*(1-talk)+.45*tuck,sneer*.85,max(0,brow)*.35*max(0,asym),talk*.18+.55*part+(m.part||0),funnel*.85,upper*.42,lower*.36,chinUp*.9,flare+.35*max(0,sneer)];
        let moved=0;for(let i=0;i<20;i++)moved=max(moved,abs(v[i]-last[i]));if(moved<.010)return;last.set(v);
        const S=M.set,F=M.far,L=M.lean,G=me.g;F.fill(0);L.fill(0);
        for(let c=0;c<20;c++){const k=v[c];if(abs(k)<.004||!S[c])continue;const {idx,move,tilt}=S[c],n=idx.length,fx=c===2||c===3||c===13||c===5||c===12?asym*side:0;for(let j=0;j<n;j++){const o=idx[j]*3,q=fx?k*(1+(move[j*3]>0?fx:-fx)*.6):k,p=q*G;F[o]+=move[j*3]*p;F[o+1]+=move[j*3+1]*p;F[o+2]+=move[j*3+2]*p;L[o]+=tilt[j*3]*q;L[o+1]+=tilt[j*3+1]*q;L[o+2]+=tilt[j*3+2]*q}}
        const {fi,fw,P0,N0,A,live:hairs,S:at_,S0}=body,P=A.position.array,N=A.normal.array;
        for(let i=0,k=fi.length/4;i<k;i++){const o=fi[i*4]*3;for(let c=0;c<3;c++){let d=0,t=0;for(let q=0;q<3;q++){const g=fw[i*3+q];if(!g)continue;const r=fi[i*4+1+q]*3+c;d+=F[r]*g;t+=L[r]*g}P[o+c]=P0[o+c]+d/255;N[o+c]=N0[o+c]+t/255}}
        A.position.needsUpdate=A.normal.needsUpdate=true;
        const p=at_.array;for(const [o,r0,r1,r2,g0,g1,g2] of hairs)for(let c=0;c<3;c++){const d=F[r0*3+c]*g0+F[r1*3+c]*g1+F[r2*3+c]*g2;p[o*3+c]=S0[o*3+c]+d;p[o*3+3+c]=S0[o*3+3+c]+d}at_.needsUpdate=true;
      }};
    // ——— A hand on its way somewhere: the chin, the hat, the small of the back ———
    // The habits were laid out for bodies with a taller head. Here they are
    // moved to the same spot on this one, and what touches the face follows it.
    const sp=J[at.spine],eyeY=J[at.eyR][1]-sp[1],marks=[[-.3,-.3],[0,0],[.44,J[at.shR][1]-sp[1]],[.56,eyeY-.085],[.74,eyeY+.025],[.88,eyeY+.11],[1.1,eyeY+.32]],skull=J[at.head].map((v,i)=>v-sp[i]),deep=(J[at.eyR][2]+.012)/.137;
    const upto=y=>{let i=1;while(i<marks.length-1&&marks[i][0]<y)i++;const [a,b]=marks[i-1],[c,d]=marks[i];return b+(d-b)*(y-a)/(c-a)},goal=new T.Vector3(),stuck=new T.Vector3(),face_=new T.Vector3(),pole=new T.Vector3();
    rig.upto=upto;
    const fist=[0,1].map(i=>{const k=i?'L':'R',w=J[i?9:6],m=J[18+i*15+6];return [new T.Vector3(m[0]-w[0],m[1]-w[1],m[2]-w[2]).normalize(),new T.Vector3(...me.palm[k])]}),from=new T.Vector3(),now_=new T.Vector3(),then=new T.Vector3(),side=new T.Vector3(),F0=new T.Vector3(),N0=new T.Vector3(),F1=new T.Vector3(),N1=new T.Vector3(),E0=new T.Vector3(),q0=new T.Quaternion(),q1=new T.Quaternion(),q2_=new T.Matrix4();
    // Somebody asks for a hand to be somewhere. It is moved once a frame, when
    // everybody has asked (see after).
    const hand_=[0,1].map(()=>({k:0,v:0,want:0,asked:false,spot:[0,0,0,0,0,null,null],to:[0,0,0,0,0,null,null],path:.5}));
    rig.hold=(i,spot,k)=>{const h=hand_[i];if(k<.002||h.asked&&k<h.want)return;h.asked=true;h.want=min(1,k);for(let c=0;c<5;c++)h.to[c]=spot[c]||0;h.to[5]=spot[5]||null;h.to[6]=spot[6]||null};
    // It goes there the way a hand goes: round the body and out in front of it,
    // from wherever it is, and the elbow comes along. However suddenly somebody
    // changes their mind, a hand has weight.
    function carry(dt){
      for(let i=0;i<2;i++){
        const h=hand_[i],g=h.spot,t=h.to,most=dt*3.4/max(.22,h.path);
        if(h.asked){
          if(h.k<.02||!dt){for(let c=0;c<5;c++)g[c]=t[c];g[5]=t[5]&&[...t[5]];g[6]=t[6]&&[...t[6]];h.v=0}
          else{
            const dx=t[0]-g[0],dy=(t[1]-g[1])*.8,dz=t[2]-g[2],d=hypot(dx,dy,dz),v=min(h.v+24*dt,3.4,Math.sqrt(48*d)+.15),u=d<1e-5?1:min(1,v*dt/d);h.v=min(v,d/dt);
            for(let c=0;c<5;c++)g[c]+=(t[c]-g[c])*u;const r=u>=1?1:1-exp(-dt*13);for(const c of [5,6]){if(!t[c]){if(u>=1)g[c]=null;continue}g[c]??=[...t[c]];for(let q=0;q<3;q++)g[c][q]+=(t[c][q]-g[c][q])*r}
          }
        }
        const goal_=h.asked?h.want:0;h.k=dt?h.k+max(-most,min(most,goal_-h.k)):goal_;h.asked=false;h.want=0;h.dt=dt;if(h.k>.002)place(i,g,h.k,h);else h.bent=null;
      }
    }
    function place(i,[x,y,z,splay,palm,fingers,facing],k,h){
      const s=i?1:-1,Y=upto(y),q=smooth((y-.49)/.07)*(1-smooth((y-.92)/.05)),up=smooth((y-.78)/.12),{shoulder,elbow,wrist}=rig.arms[i];
      wrist.updateWorldMatrix(true,false);goal.set(x*.92,Y,q?z*mix(1,deep,q):z);
      if(q){head.updateWorldMatrix(true,false);stuck.set(goal.x-skull[0],Y-skull[1],goal.z-skull[2]);head.localToWorld(stuck)}
      spine.localToWorld(goal);if(q)goal.lerp(stuck,q);
      const behind=smooth((-.02-z)/.06),high=smooth((y-.25)/.25);pole.set(s*mix(.30+splay*.9,mix(.75,1,high),behind),mix(mix(-1,-.15,up),mix(-.25,.25,high),behind),mix(mix(-.38,-.1,up),mix(-1,.40,high),behind));pole.transformDirection(spine.matrixWorld);
      const turned=fingers||palm;if(fingers){F1.set(...fingers);N1.set(...facing)}else if(palm){F1.set(-palm*.10,1,.45);N1.set(-palm,0,0)}if(turned){F1.transformDirection(spine.matrixWorld);N1.transformDirection(spine.matrixWorld)}
      shoulder.getWorldPosition(from);wrist.getWorldPosition(now_).sub(from);then.copy(goal).sub(from);const size=root.scale.x,near=.18*size;let b=then.length();
      // A hand cannot rest on its own shoulder.
      if(b<near){side.set(s*.85,0,.52).transformDirection(spine.matrixWorld);then.addScaledVector(side,(near-b)*1.1);if(then.length()<near*.9)then.setLength(near*.9);goal.copy(from).add(then);b=then.length()}
      const a=now_.length(),dot=max(-1,min(1,now_.dot(then)/(a*b||1)));h.path=(a+b)*.5*Math.acos(dot)+abs(a-b);
      // An elbow that would point along the arm has no side to go to: then it goes out and back.
      {const along=pole.dot(then)/((pole.length()*b)||1),w=smooth((along-.62)/.30);if(w>0){side.set(s*.60,0,-.75).transformDirection(spine.matrixWorld);pole.normalize().addScaledVector(side,1.1*w)}}
      if(k<.999){
        const far=(1-dot)*.5,arc=4*k*(1-k)*far;
        elbow.getWorldPosition(E0).sub(from).normalize();side.set(s*.42,-.05,.80).transformDirection(spine.matrixWorld);
        now_.multiplyScalar((1-k)/a).addScaledVector(then,k/b).addScaledVector(side,.75*arc).normalize();goal.copy(from).addScaledVector(now_,mix(a,b,k)-.05*arc*b);pole.lerpVectors(E0,pole,k).addScaledVector(side,-.3*arc);
        if(turned){wrist.getWorldQuaternion(q0);F0.copy(fist[i][0]).applyQuaternion(q0);N0.copy(fist[i][1]).applyQuaternion(q0);F0.lerp(F1,k).addScaledVector(side,.35*arc);N0.lerp(N1,k);if(F0.lengthSq()>.02&&N0.lengthSq()>.02){F1.copy(F0).normalize();N1.copy(N0).normalize()}}
      }
      // And an elbow swings round, it does not jump.
      then.copy(goal).sub(from).normalize();pole.addScaledVector(then,-pole.dot(then));if(pole.lengthSq()<1e-6)pole.set(s,-.3,-.4).transformDirection(spine.matrixWorld).addScaledVector(then,-pole.dot(then));pole.normalize();
      if(h.bent){side.copy(h.bent).transformDirection(spine.matrixWorld).addScaledVector(then,-side.dot(then));if(side.lengthSq()>.03){side.normalize();const turn=Math.acos(max(-1,min(1,side.dot(pole)))),most=10*h.dt;if(turn>most&&h.dt){q0.setFromUnitVectors(side,pole);pole.copy(side).applyQuaternion(q1.identity().slerp(q0,most/turn))}}}
      (h.bent??=new T.Vector3()).copy(pole).transformDirection(q2_.copy(spine.matrixWorld).invert());
      reach(rig,i,goal,turned?{pole,weight:min(1,k*6),fingers:F1,palm:N1}:{pole,weight:min(1,k*6)});
    }
    // Whoever carries something speaks with the other hand. The jug is not there
    // every night, and a bow is carried like a baton, not at one's own throat.
    const full=i=>def.busy?def.busy[i]:def.prop==='jug'?i&&rig.jug?.visible:def.prop&&i===(['pole','cane','mug','spyglass'].includes(def.prop)?0:1),baton=def.prop==='fiddle',B=new T.Vector3(),Nb=new T.Vector3(),Fb=new T.Vector3();
    const say=(i,a,k)=>{
      // Two fingers point at the eyes from below. They do not cover them.
      if(said.word==='eyes'&&a[1]>.5){a=[...a];a[0]*=1.9;a[1]-=.085;a[2]+=.055}
      if(baton&&!i){B.set(-.38,.80,.46).addScaledVector(Fb.set(...a[5]),.30).normalize();Nb.set(1,.2,.15).addScaledVector(B,-Nb.dot(B)).normalize();Fb.crossVectors(Nb,B);a[5]=Fb.toArray();a[6]=Nb.toArray()}
      rig.hold(i,a,k);
    },said=makeGestures({hold(i,a,k){
      const l=said.lead;if(!full(l)){if(!full(i))say(i,a,k);return}
      if(i===l&&!full(1-i))say(1-i,[-a[0],a[1],a[2],a[3],a[4],[-a[5][0],a[5][1],a[5][2]],[-a[6][0],a[6][1],a[6][2]]],k);
    }},[...id].reduce((a,c)=>a+c.charCodeAt(0),3));
    rig.speech={tick(p,dt,o){said.word=o.gesture?.kind;said.tick(p,dt,o)},get lead(){return full(said.lead)?1-said.lead:said.lead}};
    // ——— What hangs round the legs, and the breath ———
    const long=me.hem&&me.hem<.3?1:0,room=me.wall&&id!=='hero'?hem(rig,me):null;
    rig.after=(p,dt,far)=>{
      rig.show(far);if(far>32)return;carry(dt);if(rig.work&&p.act!==undefined)rig.work(p,dt);rig.clock=p.clock||0;
      const n=max(1,min(6,Math.ceil(dt*60))),e=min(.05,dt/n),spin=p.spin||0,run=p.v||0,f=legs.map(l=>-l.hip.rotation.x),shin=legs.map((l,i)=>f[i]-l.knee.rotation.x*.55),sd=legs.map(l=>l.hip.rotation.z),tilt=hips.rotation.x;
      for(const c of coat){const u=c.userData,s=sin(u.a),k=cos(u.a),wl=.5+.5*s,wr=1-wl,F=long?[0,1].map(i=>k>0?max(f[i],shin[i]):min(f[i],shin[i])):f,mean=F[0]*wr+F[1]*wl,lead=k>0?max(F[0]*(wr*.55+.45),F[1]*(wl*.55+.45),mean):min(F[0]*(wr*.55+.45),F[1]*(wl*.55+.45),mean);
        const sit=smooth((min(f[0],f[1])-.7)/.5),hold=long?.86:1,fx=mix(mix(mean*.84,lead*(k>0?1:.66),abs(k)),k>-.2?mean*.96:mean*.30,sit)*hold-tilt*.5-.05*run*(1-.4*k),out=.035*abs(spin)*.5+.010*run,wind=.012*drift((p.clock||0)*.9+u.a,3),tx=-(fx+k*(out+wind)),tz=(sd[0]*wr+sd[1]*wl)*.8+s*(out+wind),q=long?[104,10.5]:[150,15];
        for(let j=0;j<n;j++){u.vx+=e*(q[0]*(tx-u.x)-q[1]*u.vx);u.x+=e*u.vx;u.vz+=e*(q[0]*(tz-u.z)-q[1]*u.vz);u.z+=e*u.vz}c.rotation.set(u.x,0,u.z)}
      if(room&&far<18)room(dt);
      if(hangs&&!def.loose&&far<16)rig.loose.tick(dt,{clock:p.clock||0});
    };
    rig.dispose=()=>{live.delete(rig);all.delete(rig);for(const p of parts)p.removeFromParent();for(const g of geo?[...geo.flesh,...geo.cloth]:[])g.dispose();parts=[];geo=body=null;state='away';level=-1};
    rig.fetch=fetch_;equip(rig,def,night,oil);if(def.tools)def.tools(rig);return rig;
  }
  // Nobody should appear out of thin air: wait for these, but not for ever.
  async function gather(rigs,limit=6000,others=true){hurry=true;const end=performance.now()+limit;let hung=false;album().then(()=>hung=true);for(const r of rigs)r.fetch();while(performance.now()<end&&(!hung||(others?[...all]:rigs).some(r=>r.waiting)))await new Promise(k=>setTimeout(k,40));hurry=false}
  // A room or a memory has a light of its own. Nobody in the valley is seen meanwhile.
  let fog=null;const lit=l=>{const S=night.shared;fog??=S.fogDensity.value;if(!l){S.fogDensity.value=fog;S.shine.value=1;return}S.fogDensity.value=0;S.wick.value=0;S.shine.value=l.moon;S.key.value.set(l.x,l.y,l.z,l.power)};
  return Object.assign(person,{live,coats,has:known,night,gather,album,sitting,lit});
}
// Colours as square roots of light, which is how the shader wants them.
function tinted(c){const o=new Uint8Array(c.length);for(let i=0;i<c.length;i++)o[i]=i%4===3?c[i]:Math.round(255*toLinear(c[i])**.5)**1;return o}
// Four fingers of three joints and a thumb that can cross the palm.
function hand(me,k,fingers){
  const curl=[1,2,3,4,5].map(f=>new T.Vector3(...me.curl[k+f])),n=new T.Vector3(...me.palm[k]),now=[...shapes.rest],vel=[0,0,0,0,0,0],lead=[17,15.5,14,12.5,13,15],q=new T.Quaternion();let seen='';
  const lay=p=>{
    for(let f=0;f<4;f++){const c=p[f],a=[1.25*c-.04,1.45*max(0,c)**.85+.02,.85*c],g=fingers[f+1],fan=(1.5-f)*.11*(p[4]-.35)*(1-.8*c)*(k==='R'?-1:1);g[0].quaternion.setFromAxisAngle(curl[f+1],a[0]).multiply(q.setFromAxisAngle(n,fan));g[1].quaternion.setFromAxisAngle(curl[f+1],a[1]);g[2].quaternion.setFromAxisAngle(curl[f+1],a[2])}
    const t=1-p[5],g=fingers[0];g[0].quaternion.setFromAxisAngle(curl[0],.62*t-.12);g[1].quaternion.setFromAxisAngle(curl[0],.55*t);g[2].quaternion.setFromAxisAngle(curl[0],.70*t);
  };
  lay(now);return {mesh:new T.Object3D(),now,tick(t,dt,shape,{life=1,seed=0,quick=1,squeeze=0}={}){
    const want=Array.isArray(shape)?shape:shapes[shape]||shapes.rest,m=max(1,Math.ceil(dt*90)),e=dt/m;
    for(let i=0;i<6;i++){const goal=want[i]+life*(i<4?.07*drift(t*.55+i*.21,seed+i*.35)+.035*drift(t*1.7+i*.16,seed+40):.05*drift(t*.4,seed+9+i))+(i<4?squeeze*(.10+.03*i):0);if(!dt){now[i]=goal;continue}const r=lead[i]*quick;for(let j=0;j<m;j++){vel[i]+=e*(r*r*(goal-now[i])-1.45*r*vel[i]);now[i]+=e*vel[i]}now[i]=max(-.12,min(1.08,now[i]))}
    const key=now.map(v=>(v*150)|0).join();if(key!==seen){seen=key;lay(now)}
  }};
}
