import * as T from 'three';
import {gunzipSync} from 'three/examples/jsm/libs/fflate.module.js';
import {assetURL} from '../assets.js';
import {shapes} from '../hands.js';
import {drift} from '../performance.js';
import {reach} from './reach.js';
import {makeGestures} from './gestures.js';
import {makeStride} from './stride.js';
// People made of real anatomy. Their bodies were built, dressed and lit
// beforehand (tools/ny/human); here they get joints that the rest of the game
// already knows how to move, fingers, facial muscles and coats that swing.
const {max,min,abs,sin,cos,PI,hypot,atan2,floor}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x));
export const joints=['hips','spine','neck','head','shR','elR','wrR','shL','elL','wrL','hiR','knR','anR','hiL','knL','anL','eyR','eyL',...['R','L'].flatMap(s=>[1,2,3,4,5].flatMap(f=>[1,2,3].map(k=>s+f+k))),...Array.from({length:8},(_,i)=>'c'+i)];
const at=Object.fromEntries(joints.map((n,i)=>[n,i]));
// How much closer the lens brings everybody.
export const view={near:1};
// The bodies travel as text: some hosts serve pictures, sound and text to
// everybody, but keep unknown binary files for the owner.
const bytes=async name=>{const r=await fetch(assetURL(name));if(!r.ok)throw Error(name+' '+r.status);const s=atob(await r.json()),b=new Uint8Array(s.length);for(let i=0;i<b.length;i++)b[i]=s.charCodeAt(i);return b};
async function unzip(b){
  if(b[0]!==0x1f)return b;
  if(typeof DecompressionStream!=='undefined')try{return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}catch{}
  return gunzipSync(b);
}
const kinds={Int16Array,Int8Array,Uint16Array,Uint8Array};
function open(b){
  const n=new DataView(b.buffer,b.byteOffset).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n))),out={};let o=4+n;
  for(const [name,type,length,stride,size] of head.arrays){
    const a=new kinds[type](length),wide=a.BYTES_PER_ELEMENT===2,rows=length/stride;let p=o;
    for(let c=0;c<stride;c++){let v=0;if(wide){for(let i=0;i<rows;i++){let d=b[p+i]|b[p+rows+i]<<8;d=d>>1^-(d&1);v=v+d&65535;a[i*stride+c]=v}p+=2*rows}else{for(let i=0;i<rows;i++){v=v+b[p+i]&255;a[i*stride+c]=v}p+=rows}}
    out[name]=a;o+=size;
  }
  return {head,...out};
}
let muscles=null;
async function loadMuscles(){
  const b=await unzip(await bytes('folk/muscles.json')),n=new DataView(b.buffer,b.byteOffset).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n)));let o=4+n;const C=head.channels.length,sets=[[],[]];
  head.sets.forEach((k,i)=>{const d=new DataView(b.buffer,b.byteOffset+o),idx=new Uint16Array(k),move=new Float32Array(k*3),tilt=new Float32Array(k*3);let v=0;for(let j=0;j<k;j++){v+=d.getUint16(j*2,true);idx[j]=v}for(let c=0;c<3;c++)for(let j=0;j<k;j++){move[j*3+c]=d.getInt16(k*2+(c*k+j)*2,true)*2e-6;tilt[j*3+c]=d.getInt8(k*8+c*k+j)/90}o+=k*11;sets[i/C|0].push({idx,move,tilt})});
  return {names:head.channels,sets,far:new Float32Array(19158*3),lean:new Float32Array(19158*3)};
}
// ——— One person ———
export function makeHumans(index,skins,{phone=false}={}){
  const wake=muscles??=loadMuscles(),black=new T.DataTexture(new Uint8Array([90,84,78,255]),1,1),flat=new T.DataTexture(new Uint8Array([128,128,205,255]),1,1);black.colorSpace=T.SRGBColorSpace;black.needsUpdate=flat.needsUpdate=true;
  let M=null;wake.then(m=>M=m,()=>{});const loader=new T.TextureLoader(),live=new Set(),V=new T.Vector3(),X=new T.Vector3();
  const picture=async(name,srgb)=>{const t=await loader.loadAsync(assetURL(name));t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=phone?2:8;return t};
  function human(_,def){
    const me=index[def.body||def.id],J=me.T,b=def.build,group=(p,n,base)=>{const g=new T.Object3D(),t=J[at[n]],o=base?J[at[base]]:[0,0,0];g.position.set(t[0]-o[0],t[1]-o[1],t[2]-o[2]);p.add(g);return g};
    const root=new T.Group(),frame=new T.Group();root.add(frame);root.name=def.name;root.scale.setScalar(b.h);
    const hips=group(frame,'hips'),spine=group(hips,'spine','hips'),neck=group(spine,'neck','spine'),head=group(neck,'head','neck'),bones=Array(joints.length);
    const arms=['R','L'].map((k,i)=>{const shoulder=group(spine,'sh'+k,'spine'),elbow=group(shoulder,'el'+k,'sh'+k),wrist=group(elbow,'wr'+k,'el'+k);
      const fingers=[1,2,3,4,5].map(f=>{let p=wrist,o='wr'+k;return [1,2,3].map(s=>{const n=k+f+s,g=group(p,n,o);bones[at[n]]=g;p=g;o=n;return g})}),palm=hand(me,k,fingers);palm.mesh.position.set(0,-.045,0);wrist.add(palm.mesh);bones[at['sh'+k]]=shoulder;bones[at['el'+k]]=elbow;bones[at['wr'+k]]=wrist;return {shoulder,elbow,wrist,palm}});
    const legs=['R','L'].map(k=>{const hip=group(frame,'hi'+k),knee=group(hip,'kn'+k,'hi'+k),ankle=group(knee,'an'+k,'kn'+k);bones[at['hi'+k]]=hip;bones[at['kn'+k]]=knee;bones[at['an'+k]]=ankle;return {hip,knee,ankle}});
    const eyes=['R','L'].map(k=>{const g=group(head,'ey'+k,'head');bones[at['ey'+k]]=g;return g}),coat=Array.from({length:8},(_,i)=>{const g=group(hips,'c'+i,'hips');bones[at['c'+i]]=g;g.userData={a:i/8*2*PI,x:0,z:0,vx:0,vz:0};return g});
    Object.assign(bones,{0:hips,1:spine,2:neck,3:head});const skeleton=new T.Skeleton(bones,J.map(t=>new T.Matrix4().makeTranslation(-t[0],-t[1],-t[2])));
    const own={uMap:{value:black},uForm:{value:flat},uOwn:{value:0},uWet:{value:def.dry||(def.body||def.id)==='clarence'?0:1},uTailor:{value:(def.body||def.id)==='hero'?1:0},uCape:{value:b.cape?1:0},uToe:{value:new T.Vector2()},uFold:{value:new T.Vector4()},uLash:{value:['ruth','dot','harriet','loretta','ada','june','mika'].includes(def.body||def.id)?.60:.30},uGaze:{value:new T.Vector3()},uLips:{value:new T.Vector3()},uFace:{value:new T.Vector4(J[at.eyR][1],J[at.eyR][2],abs(J[at.eyR][0]),me.age??b.age??.4)},uHair:{value:(def.body||def.id)==='june'?new T.Vector4(.016,.0125,.0105,.25):(def.body||def.id)==='hero'?new T.Vector4(.030,.021,.017,.8):new T.Vector4(1,1,1,(def.body||def.id)==='clarence'?.25:1)}},parts=[];let body=null,state='away',level=-1,shown=true;
    const rig={root,frame,hips,spine,neck,head,arms,legs,eyes,coat,bones,skirt:null,props:{},painted:[],burden:[1,1],collar:J[at.shR][1]-J[at.spine][1],hip:abs(J[at.hiR][0]),limb:[J[at.elR].map((v,i)=>v-J[at.shR][i]),J[at.wrR].map((v,i)=>v-J[at.elR][i])],me,own,get ready(){return state==='here'},get body(){return body}};
    // ——— Coming closer: first the shape, then the picture of it ———
    async function fetch_(){
      if(state!=='away')return;state='coming';
      try{const d=open(await unzip(await bytes(`folk/${me.file||def.body||def.id}.json`)));if(state!=='coming')return;dress(d);state='here';live.add(rig);paint()}catch(e){state='lost';console.warn(e)}
    }
    let painting=false;
    async function paint(){if(painting)return;painting=true;const f=me.file||def.body||def.id;try{const [a,n]=await Promise.all([picture(`folk/${f}${phone?'-s':''}.webp`,true),picture(`folk/${f}-n.webp`,false)]);own.uMap.value=a;own.uForm.value=n;for(const p of parts)p.visible_=true;refresh()}catch(e){console.warn(e)}}
    // Every lock keeps away from the rim of its own picture, because the next
    // picture begins there and shines through as a pale line.
    function trim(d,n){
      const up=new Uint32Array(n).map((_,i)=>i),find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},box=new Map();let o=0;
      d.head.sets.forEach((k,s)=>{if(s&1)for(let j=o;j<o+k;j+=3){const a=find(d.i[j]);up[find(d.i[j+1])]=a;up[find(d.i[j+2])]=a}o+=k});
      for(let i=0;i<n;i++)if(d.k[i]===2){const r=find(i),u=d.u[i*2],v=d.u[i*2+1],q=box.get(r);if(!q)box.set(r,[u,u,v,v]);else{q[0]=min(q[0],u);q[1]=max(q[1],u);q[2]=min(q[2],v);q[3]=max(q[3],v)}}
      const keep=(x,a,b)=>{const e=min(260,(b-a)*.3);return max(a+e,min(b-e,x))};for(let i=0;i<n;i++)if(d.k[i]===2){const q=box.get(find(i));d.u[i*2]=keep(d.u[i*2],q[0],q[1]);d.u[i*2+1]=keep(d.u[i*2+1],q[2],q[3])}
    }
    // The tailor left the skirt an inch too short: the hem is let down until it
    // covers the knees, straight all the way round.
    function lengthen(d,P,n){
      const spot=new Map(),id=new Int32Array(n).fill(-1);let low=9;
      for(let i=0;i<n;i++)if(d.k[i]===1&&P[i*3+1]<.64&&d.c[i*4]>250&&d.c[i*4+1]>250&&d.c[i*4+2]>250){const key=[0,1,2].map(c=>Math.round(P[i*3+c]*4000)).join();if(!spot.has(key))spot.set(key,spot.size);id[i]=spot.get(key);low=min(low,P[i*3+1])}
      if(low<b.hem||low>.62)return;const edge=new Map(),rim=new Set();
      for(let j=0,e=d.head.sets[0];j<e;j+=3)for(let q=0;q<3;q++){const u=id[d.i[j+q]],v=id[d.i[j+(q+1)%3]];if(u<0||v<0||u===v)continue;const k=min(u,v)*65536+max(u,v);edge.set(k,(edge.get(k)||0)+1)}
      for(const [k,c] of edge)if(c===1){rim.add(floor(k/65536));rim.add(k%65536)}
      for(let i=0;i<n;i++)if(id[i]>=0){const y=P[i*3+1];P[i*3+1]=rim.has(id[i])&&y<low+.055?b.hem:mix(b.hem+.012,.64,(y-low)/(.64-low));const f=smooth((.66-P[i*3+1])/.21);P[i*3]*=1+.07*f;P[i*3+2]+=P[i*3+2]>0?.030*f:-.014*f;
        // Down there the cloth goes with the knees.
        if(f>.02){const g=.62*f*255,r=smooth((.07-P[i*3])/.14),o=[0,1,2,3].sort((p,q)=>d.w[i*4+q]-d.w[i*4+p]),a=d.w[i*4+o[0]],c=d.w[i*4+o[1]],ja=d.j[i*4+o[0]],jc=d.j[i*4+o[1]],s=(255-g)/max(1,a+c),wa=Math.round(a*s),wc=Math.round(c*s),wr=Math.round(g*r);d.j.set([ja,jc,at.hiR,at.hiL],i*4);d.w.set([wa,wc,wr,max(0,255-wa-wc-wr)],i*4)}}
    }
    // The hatter was generous with these caps. They are steamed down again.
    function press_(d,P,n){const lo=J[at.eyR][1]+.03;let base=9;for(let i=0;i<n;i++)if(d.k[i]===1&&P[i*3+1]>lo)base=min(base,P[i*3+1]);base+=.010;for(let i=0;i<n;i++)if(d.k[i]===1&&P[i*3+1]>lo){const y=P[i*3+1],k=smooth((y-base)/.02);if(y>base)P[i*3+1]=base+(y-base)*mix(1,b.cap,k);P[i*3]*=mix(1,.95,k);P[i*3+2]=.045+(P[i*3+2]-.045)*mix(1,.95,k)}
      // The crown is sewn to the band and falls forward over the peak.
      let light=0,low=9,high=0,zm=0,m=0;const on=i=>d.k[i]===1&&P[i*3+1]>lo-.02;for(let i=0;i<n;i++)if(on(i))light=max(light,d.c[i*4]);const crown=i=>on(i)&&d.c[i*4]>light*.955;
      for(let i=0;i<n;i++)if(crown(i)){low=min(low,P[i*3+1]);high=max(high,P[i*3+1]);zm+=P[i*3+2];m++}zm/=m||1;
      for(let i=0;i<n;i++)if(crown(i)){const t=(P[i*3+1]-low)/(high-low),x=P[i*3],z=P[i*3+2]-zm,c=z/(hypot(x,z)+1e-6),f=max(0,c),g=max(0,-c),s=1-(.13+.09*g)*(1-smooth(t/.34));P[i*3]=x*s;P[i*3+2]=zm+z*s+.017*f*f*(1-smooth(t/.8));P[i*3+1]-=(.013*f*f+.012*g+.004)*(1-smooth(t/.75))}}
    // Hair does not grow through a hat.
    const shorn=(d,P)=>{const top=J[at.eyR][1]+b.hat_;for(let j=0;j<d.i.length;j+=3){const v=d.i[j];if(d.k[v]===2&&min(P[v*3+1],P[d.i[j+1]*3+1],P[d.i[j+2]*3+1])>top)d.i[j+1]=d.i[j+2]=v}};
    // Dots that were sewn on as beads came loose from the cloth. They go.
    const pluck=(d,P)=>{for(let j=0;j<d.i.length;j+=3){const v=d.i[j];if(d.k[v]===1&&P[v*3+1]>1.5&&d.c[v*4]>215&&d.c[v*4+1]>205&&d.c[v*4+2]>185&&d.c[v*4+2]<212)d.i[j+1]=d.i[j+2]=v}};
    // Under a long coat the thighs are never seen, except when they come through it.
    function tuck(d,P){for(let j=0;j<d.i.length;j+=3){let under=true;for(let q=0;q<3&&under;q++){const v=d.i[j+q];let o=0;for(let c=1;c<4;c++)if(d.w[v*4+c]>d.w[v*4+o])o=c;const n=d.j[v*4+o];under=d.k[v]===1&&P[v*3+1]>b.coat&&(n===at.hiR||n===at.hiL)}if(under)d.i[j+1]=d.i[j+2]=d.i[j]}}
    // Stockings that go all the way down into the shoe, and that stay inside the
    // skirt at the top however she stands.
    function pull(d,P,n){
      const mine=new Uint8Array(n);let low=9;for(let i=0;i<n;i++)if(d.k[i]===1&&P[i*3+1]<.535&&abs(P[i*3])<.20&&d.c[i*4+1]<250){mine[i]=1;low=min(low,P[i*3+1])}
      if(low<.12||low>.15)return;const hem=b.hem||.40;
      for(let i=0;i<n;i++)if(mine[i]){const s=P[i*3]<0?'R':'L',y=P[i*3+1],an=J[at['an'+s]],kn=J[at['kn'+s]],t=smooth((y-hem+.03)/.06)*.36;
        if(y<.20){const k=sat((.20-y)/(.166-low)),q=mix(1,.90,k);P[i*3+1]=mix(.20,.062,k);P[i*3]=an[0]+(P[i*3]-an[0])*q;P[i*3+2]=an[2]+(P[i*3+2]-an[2])*q+.004*k}
        else if(t>0){P[i*3]=kn[0]+(P[i*3]-kn[0])*(1-t);P[i*3+2]=kn[2]+(P[i*3+2]-kn[2])*(1-t)}}
    }
    // A moustache is combed again, hair by hair, on the lip and not on the nose.
    function groom(d,P,N,n){
      const e=J[at.eyR],top=e[1]-.030,up=new Map(),hairs=new Map(),find=i=>{while(up.get(i)!==i)i=up.get(i);return i};
      for(let i=0;i<n;i++)if(d.k[i]===2&&d.u[i*2]>64000&&P[i*3+1]<top&&P[i*3+2]>.1)up.set(i,i);if(up.size<800)return;
      for(let j=0;j<d.i.length;j+=3)if(up.has(d.i[j]))for(let q=1;q<3;q++)if(up.has(d.i[j+q]))up.set(find(d.i[j+q]),find(d.i[j]));
      for(const i of up.keys()){const r=find(i);if(!hairs.has(r))hairs.set(r,[]);hairs.get(r).push(i)}
      const tri=[],skin=[];for(let j=0;j<d.head.sets[0];j+=3){const a=d.i[j];if(d.k[a]===0&&abs(P[a*3])<.055&&P[a*3+1]>e[1]-.085&&P[a*3+1]<e[1]-.015&&P[a*3+2]>.09)tri.push([a,d.i[j+1],d.i[j+2]])}
      const known=new Map();for(let i=0;i<d.fi.length/4;i++)known.set(d.fi[i*4],i);for(const t of tri)for(const v of t)if(known.has(v))skin.push(v);
      const front=(x,y)=>{let z=-9;for(const [a,b,c] of tri){const ax=P[a*3],ay=P[a*3+1],bx=P[b*3]-ax,by=P[b*3+1]-ay,cx=P[c*3]-ax,cy=P[c*3+1]-ay,D=bx*cy-by*cx;if(abs(D)<1e-12)continue;const u=((x-ax)*cy-(y-ay)*cx)/D,v=(bx*(y-ay)-by*(x-ax))/D;if(u<-.001||v<-.001||u+v>1.002)continue;z=max(z,P[a*3+2]+(P[b*3+2]-P[a*3+2])*u+(P[c*3+2]-P[a*3+2])*v)}return z};
      // Where the lip ends and the nose begins, across; and where the mouth is.
      const wide=.031,cols=17,roof=[],lip=e[1]-.0545;for(let c=0;c<cols;c++){const x=(c/(cols-1)*2-1)*wide,z0=front(x,lip+.004);let y=lip+.004;while(y<lip+.0225&&front(x,y+.001)<z0+.0045)y+=.001;roof.push(y)}
      const under=x=>{const c=sat((x/wide+1)/2)*(cols-1),i=min(cols-2,floor(c));return mix(roof[i],roof[i+1],c-i)};const tone=[0,0,0];for(const i of up.keys())for(let c=0;c<3;c++)tone[c]+=d.c[i*4+c]/up.size;let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
      for(const H of hairs.values()){
        H.sort((p,q)=>P[p*3+1]-P[q*3+1]);const s=r()<.5?-1:1,q=r()**.75,x=s*(.0004+(wide-.007)*q),u=under(x)-.0006,tall=max(.001,u-lip-.0055)*mix(1,.50,q),y=u-.0045*q*q-r()*tall-.0020*q,L=mix(.0062,.0105,q)*(.75+.5*r()),dx=s*mix(.12,1.15,q)+(r()-.5)*.24,l=hypot(dx,1),ax=dx/l,ay=-1/l,m=H.length/2,near=skin.reduce((a,v)=>{const g=hypot(P[v*3]-x,P[v*3+1]-y);return g<a[0]?[g,v]:a},[9,0])[1],from=known.get(near);
        for(let k=0;k<H.length;k++){const i=H[H.length-1-k],t=floor(k/2)/max(1,m-1),w=(k&1?1:-1)*.00074*(1-.78*t),bx=x+ax*L*t,by=y+ay*L*t-.0022*q*t*t;P[i*3]=bx-ay*w;P[i*3+1]=by+ax*w;P[i*3+2]=max(front(bx,by),front(x,y)-.004)+.0005+.0019*sin(PI*sat(t*.85+.08));N[i*3]=ax*.25+(k&1?.2:-.2);N[i*3+1]=.30;N[i*3+2]=.9;
          for(let c=0;c<3;c++)d.c[i*4+c]=min(215,mix(d.c[i*4+c],tone[c],.6)*(tone[0]<100?1.16:tone[0]<160?.84:1));const mine=known.get(i);if(mine!==undefined&&from!==undefined){for(let c=0;c<3;c++){d.fi[mine*4+1+c]=d.fi[from*4+1+c];d.fw[mine*3+c]=d.fw[from*3+c]}}}
      }
    }
    function dress(d){
      const h=d.head,n=h.verts,P=new Float32Array(n*3),N=new Float32Array(n*3),mark=new Uint8Array(n*4);for(let i=0;i<n;i++){for(let c=0;c<3;c++){P[i*3+c]=d.p[i*3+c]/32767*h.ext+h.mid[c];N[i*3+c]=d.n[i*3+c]/127}mark[i*4]=d.k[i]}trim(d,n);if(b.hem)lengthen(d,P,n);if(b.coat)tuck(d,P);if(b.cap)press_(d,P,n);if((def.body||def.id)==='dot')pluck(d,P);if(b.hat_)shorn(d,P);if(['ruth','harriet','loretta','ada'].includes(def.body||def.id))pull(d,P,n);groom(d,P,N,n);
      // The back of a waistcoat is cut in one line: what shows below it is dyed like it.
      if((def.body||def.id)==='clarence'){let c=null;for(let i=0;i<n&&!c;i++)if(d.k[i]===1&&d.u[i*2]>64000&&abs(P[i*3])<.06&&P[i*3+1]>1.2&&P[i*3+1]<1.38&&P[i*3+2]<-.05)c=[d.c[i*4],d.c[i*4+1],d.c[i*4+2]];if(c)for(let i=0;i<n;i++)if(d.k[i]===1&&d.u[i*2]<=64000&&abs(P[i*3])<.10&&P[i*3+2]<-.02&&P[i*3+1]>1.33&&P[i*3+1]<1.409+1.2*P[i*3]**2)for(let q=0;q<3;q++)d.c[i*4+q]=min(255,c[q]*1.62)}
      const A={position:new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage),normal:new T.BufferAttribute(N,3).setUsage(T.DynamicDrawUsage),uv:new T.BufferAttribute(d.u,2,true),tint:new T.BufferAttribute(d.c,4,true),mark:new T.BufferAttribute(mark,4),skinIndex:new T.BufferAttribute(d.j,4),skinWeight:new T.BufferAttribute(d.w,4,true)},fine=phone?skins.near:skins.fine;
      let o=0;h.sets.forEach((k,i)=>{if(!k){return}const g=new T.BufferGeometry();for(const q in A)g.setAttribute(q,A[q]);g.setIndex(new T.BufferAttribute(d.i.subarray(o,o+k),1));o+=k;const lod=i>>1,hair=i&1,add=(m,l,order=0)=>{const s=new T.SkinnedMesh(g,m);s.bind(skeleton,new T.Matrix4());s.frustumCulled=false;s.layers.mask=l;s.renderOrder=order;s.visible=false;s.lod=lod;root.add(s);parts.push(s);return s};
        const mask=lod===0?1:lod===1?3:3;add((lod?skins.plain:fine)(own,hair?1:0),mask);if(hair&&!lod&&!phone)add(fine(own,2),1,6)});
      if(h.lens&&!phone){const g=lenses(h.lens),s=new T.Mesh(g,skins.glass());s.position.set(-J[at.head][0],-J[at.head][1],-J[at.head][2]);s.layers.mask=1;s.renderOrder=8;s.lod=0;head.add(s);parts.push(s)}
      body={...d,P0:P.slice(),N0:N.slice(),A};level=-1;
    }
    function refresh(){for(const p of parts)p.visible=shown&&(p.lod===level||p.lod===1&&level===0&&p.reflect)}
    // Which of the three bodies is out just now. The puddles see the second one.
    rig.show=(far,reflects=true)=>{
      shown=true;if(far<75)fetch_();const l=far<(level===0?8.4:7.6)?0:far<(level===1?30:27)?1:2;if(l===level||!body)return;level=l;
      for(const p of parts){const main=p.lod===l,mirror=reflects&&l===0&&p.lod===1;p.visible=main||mirror;if(p.lod===1)p.layers.mask=l===0?2:3}
    };
    // Where the lips are, found from the muscle that presses them together.
    function lipsOf({idx,move}){
      const {fi,fw,P0}=body,big=new Map();let top=0;for(let j=0;j<idx.length;j++){const l=hypot(move[j*3],move[j*3+1],move[j*3+2]);big.set(idx[j],l);top=max(top,l)}
      let y=0,z=0,n=0,lo=9,hi=-9;for(let i=0,k=fi.length/4;i<k;i++){let l=0;for(let q=0;q<3;q++)l+=(big.get(fi[i*4+1+q])||0)*fw[i*3+q]/255;const o=fi[i*4]*3;if(l<top*.55||abs(P0[o])>.008)continue;y+=P0[o+1]*l;z+=P0[o+2]*l;n+=l;lo=min(lo,P0[o+1]);hi=max(hi,P0[o+1])}
      n?own.uLips.value.set(y/n,min(.0068,max(.0040,(hi-lo)*.5)),1):own.uLips.value.set(0,0,1);
    }
    // ——— The face ———
    const w=new Float32Array(20),last=new Float32Array(20).fill(9);let kind=me.kin?1:0;
    const face={head:root,eyes:new T.Group(),paint(){},surface:null,lamp(){},
      act({blink=0,open=0,brow=0,smile=0,lookX=0,lookY=0,frown=0,inner=0,knit=0,wide=0,squint=0,lids=0,sad=0,purse=0,stretch=0,press=0,sneer=0,cheek=0,asym=0,side=1,funnel=0,upper=0,lower=0,chinUp=0,flare=0,part=0}){
        knit=max(knit,frown);const heavy=min(1,blink+(1-blink)*(.085+max(0,lids*.42-wide*.2)+.10*squint+max(0,-lookY)*.20)),m=me.mood||{};
        eyes.forEach((e,i)=>{e.rotation.set(-lookY*.30-(m.gaze||0),lookX*.46+(i?-.035:.035),0,'YXZ')});
        // Skin that is pushed together folds. The folds are drawn, not modelled.
        own.uFold.value.set(max(0,brow)+.5*inner,min(1.2,knit),max(0,smile)*(1-.35*open)+.3*cheek+.5*sneer,min(1.2,squint+.45*max(0,smile)));own.uGaze.value.set(lookX*.46,-lookY*.30-(m.gaze||0),heavy);
        if(!M||!body||level>0)return;const s=x=>x*x*(3-2*x),jawed=open,talk=open*(.70-.22*open);
        const v=[s(heavy)*1.04,talk*(1-.35*purse),max(0,brow)*1.18+(m.brow||0),max(0,smile)*(.96-.18*max(0,jawed))+.30*cheek+(m.smile||0),wide*.46*(1-heavy)+(m.wide||0),min(1,squint*.85+.30*max(0,smile))*(1-heavy*.7),inner*1.25+(m.inner||0),max(0,knit*1.22-max(0,brow)*.3)+max(0,-brow)*.4+(m.knit||0),max(0,sad)*.85+max(0,-smile)*.5,purse*.95,stretch*.55,press*.85*(1-talk),sneer*.8,max(0,brow)*.35*max(0,asym),talk*.18+.55*part+(m.part||0),funnel*.85,upper*.40,lower*.34,chinUp*.9,flare+.35*max(0,sneer)];
        let moved=0;for(let i=0;i<20;i++)moved=max(moved,abs(v[i]-last[i]));if(moved<.012)return;last.set(v);
        const S=M.sets[kind],F=M.far,L=M.lean;if(!own.uLips.value.z)lipsOf(S[11]);F.fill(0);L.fill(0);let top=0;
        for(let c=0;c<20;c++){const k=v[c];if(abs(k)<.004||!S[c])continue;const {idx,move,tilt}=S[c],n=idx.length,fx=c===2||c===3||c===13||c===5||c===12?asym*side:0;for(let j=0;j<n;j++){const o=idx[j]*3,q=fx?k*(1+(move[j*3]>0?fx:-fx)*.5):k;F[o]+=move[j*3]*q;F[o+1]+=move[j*3+1]*q;F[o+2]+=move[j*3+2]*q;L[o]+=tilt[j*3]*q;L[o+1]+=tilt[j*3+1]*q;L[o+2]+=tilt[j*3+2]*q}if(n)top=max(top,idx[n-1])}
        const {fi,fw,P0,N0,A}=body,P=A.position.array,N=A.normal.array;
        for(let i=0,k=fi.length/4;i<k;i++){const o=fi[i*4]*3;for(let c=0;c<3;c++){let d=0,t=0;for(let q=0;q<3;q++){const g=fw[i*3+q];if(!g)continue;const r=fi[i*4+1+q]*3+c;d+=F[r]*g;t+=L[r]*g}P[o+c]=P0[o+c]+d/255;N[o+c]=N0[o+c]+t/255}}
        A.position.needsUpdate=A.normal.needsUpdate=true;
      }};
    rig.face=face;
    // ——— A hand on its way somewhere: the chin, the hat, the small of the back ———
    // The places were laid out for bodies with a taller head. Here they are
    // moved to the same spot on this one, and what touches the face follows it.
    const sp=J[at.spine],eye=J[at.eyR][1]-sp[1],marks=[[-.3,-.3],[0,0],[.44,J[at.shR][1]-sp[1]],[.56,eye-.075],[.74,eye+.025],[.88,eye+.10],[1.1,eye+.30]],skull=J[at.head].map((v,i)=>v-sp[i]),deep=(J[at.eyR][2]+.012)/.137;
    const upto=y=>{let i=1;while(i<marks.length-1&&marks[i][0]<y)i++;const [a,b]=marks[i-1],[c,d]=marks[i];return b+(d-b)*(y-a)/(c-a)},goal=new T.Vector3(),stuck=new T.Vector3(),face_=new T.Vector3(),pole=new T.Vector3(),low=new T.Vector3();
    rig.hold=(i,[x,y,z,splay,palm=0,fingers=null,facing=null],k)=>{
      if(k<.004)return;const s=i?1:-1,Y=upto(y),q=smooth((y-.49)/.07)*(1-smooth((y-.92)/.05)),up=smooth((y-.78)/.12);
      spine.updateWorldMatrix(true,false);goal.set(x*.92,Y,q?z*mix(1,deep,q):z);
      if(q){head.updateWorldMatrix(true,false);stuck.set(goal.x-skull[0],Y-skull[1],goal.z-skull[2]);head.localToWorld(stuck)}
      z<-.05?pole.set(s*.75,-.25,-1):pole.set(s*(.30+splay*.9),mix(-1,-.15,up),mix(-.38,-.1,up));
      // A hand that hangs straight down has its elbow behind it, not under it.
      {const dx=goal.x-J[at.shR][0]*(i?-1:1),dy=sp[1]+goal.y-J[at.shR][1],dz=goal.z-(J[at.shR][2]-sp[2]),k=smooth((-dy/hypot(dx,dy,dz)-.62)/.33);low.set(s*.42,-.15,-.9);pole.normalize().lerp(low,k)}
      spine.localToWorld(goal);if(q)goal.lerp(stuck,q);pole.transformDirection(spine.matrixWorld);
      if(fingers)reach(rig,i,goal,{pole,weight:min(1,k),fingers:stuck.set(...fingers).transformDirection(spine.matrixWorld),palm:face_.set(...facing).transformDirection(spine.matrixWorld)});
      else palm?reach(rig,i,goal,{pole,weight:min(1,k),fingers:stuck.set(-palm*.10,1,.45).transformDirection(spine.matrixWorld),palm:face_.set(-palm,0,0).transformDirection(spine.matrixWorld)}):reach(rig,i,goal,{pole,weight:min(1,k)});
    };
    rig.stride=makeStride(rig);
    rig.speech=makeGestures(rig,Object.keys(index).indexOf(def.body||def.id)+3);
    // ——— What hangs round the legs ———
    rig.after=(p,dt,far)=>{
      rig.show(far*view.near);if(far>30)return;
      // An arm that is lifted comes out of the cape, shoulder and all.
      if(b.cape){const low=arms.map((a,i)=>{V.fromArray(rig.limb[0]);if(i)V.x*=-1;return V.applyQuaternion(a.shoulder.quaternion).normalize().y<-.15});own.uCape.value=low[0]&&low[1]?1:low[0]?2:low[1]?3:0}
      const n=max(1,min(6,Math.ceil(dt*60))),e=min(.05,dt/n),spin=p.spin||0,run=p.v||0;const f=legs.map(l=>-l.hip.rotation.x),sd=legs.map(l=>l.hip.rotation.z),tilt=hips.rotation.x;
      for(const c of coat){const u=c.userData,s=sin(u.a),k=cos(u.a),wl=.5+.5*s,wr=1-wl,mean=(f[0]*wr+f[1]*wl),lead=k>0?max(f[0]*(wr*.55+.45),f[1]*(wl*.55+.45),mean):min(f[0]*(wr*.55+.45),f[1]*(wl*.55+.45),mean);
        const sit=smooth((min(f[0],f[1])-.7)/.5),fx=mix(mix(mean*.84,lead*(k>0?1:.66),abs(k)),k>-.2?mean*.96:mean*.30,sit)-tilt*.5-.05*run*(1-.4*k),out=.035*abs(spin)*.5+.010*run,wind=.012*drift((p.clock||0)*.9+u.a,3),tx=-(fx+k*(out+wind)),tz=(sd[0]*wr+sd[1]*wl)*.8+s*(out+wind);
        for(let j=0;j<n;j++){u.vx+=e*(150*(tx-u.x)-15*u.vx);u.x+=e*u.vx;u.vz+=e*(150*(tz-u.z)-15*u.vz);u.z+=e*u.vz}
        // Cloth may hang back behind a leg, but a leg never goes through it.
        if(k>.3&&sit<.5){const push=-(max(f[0]*min(1,wr*1.5),f[1]*min(1,wl*1.5))*1.04+.03)*smooth((k-.3)/.4)-tilt*.0;if(u.x>push&&push<-.05){u.x=push;u.vx=min(0,u.vx)}}c.rotation.set(u.x,0,u.z)}
    };
    rig.dispose=()=>{live.delete(rig);for(const p of parts){p.removeFromParent();p.geometry.dispose()}parts.length=0;own.uMap.value!==black&&own.uMap.value.dispose();own.uForm.value!==flat&&own.uForm.value.dispose();own.uMap.value=black;own.uForm.value=flat;body=null;painting=false;state='away';level=-1};
    rig.fetch=fetch_;if(def.tools)def.tools({arms,spine,hips,head,legs,root,rig,props:rig.props});return rig;
  }
  return Object.assign(human,{live});
}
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
function lenses(l){const P=[],N=[],I=[];for(const [x,y,z,rx,ry] of l){const o=P.length/3,n=24;P.push(x,y,z+.0018);N.push(0,0,1);for(let i=0;i<n;i++){const a=i/n*2*PI;P.push(x+rx*cos(a),y+ry*sin(a),z);N.push(cos(a)*.28,sin(a)*.28,.95);I.push(o,o+1+i,o+1+(i+1)%n)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g}
