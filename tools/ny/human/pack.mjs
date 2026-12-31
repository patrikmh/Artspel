// Three levels of detail that share their corners, squeezed into one small file.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {MeshoptSimplifier as S} from './node/node_modules/meshoptimizer/meshopt_simplifier.js';
import {MeshoptEncoder as E} from './node/node_modules/meshoptimizer/meshopt_encoder.js';
await S.ready;await E.ready;
const dir=process.argv[2],out=process.argv[3],m=JSON.parse(readFileSync(dir+'/meta.json')),rd=(n,T)=>{const b=readFileSync(dir+'/'+n+'.bin');return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
let p=rd('p',Float32Array),n=rd('n',Float32Array),uv=rd('uv',Float32Array),c=rd('c',Float32Array),k=rd('k',Uint8Array),j=rd('j',Uint8Array),w=rd('w',Uint8Array),f=rd('f',Uint32Array),face=rd('face',Int32Array),N=p.length/3;
const attr=new Float32Array(N*9);for(let i=0;i<N;i++){attr.set([n[i*3],n[i*3+1],n[i*3+2],uv[i*2]*4,uv[i*2+1]*4,c[i*4],c[i*4+1],c[i*4+2],c[i*4+3]],i*9)}
const keep=new Uint8Array(N);for(let i=0;i<face.length;i+=7)if(k[face[i]]===0)keep[face[i]]=1;
const A=[.012,.012,.012,.10,.10,.02,.02,.02,.01];
// Every part keeps what it needs: the face all of it, the shoes less.
const thin=(from,count,ratio,err,opts=[])=>{const src=f.subarray(from*3,(from+count)*3);if(ratio>=1)return src.slice();const [r]=S.simplifyWithAttributes(src.slice(),p,3,attr,9,A,keep,Math.max(3,Math.floor(count*ratio)*3),err,opts);return r};
const L0=[],L1=[],L2=[],H0=[],H1=[],H2=[];const none=new Uint8Array(N);
const far=(from,count,ratio,err,opts=[])=>{const src=f.subarray(from*3,(from+count)*3);const [r]=S.simplifyWithAttributes(src.slice(),p,3,attr,9,A,none,Math.max(3,Math.floor(count*ratio)*3),err,opts);return r};
const how={teeth:[.16,.02,0,0],gum:[.35,.01,0,0],lash:[1,1,0,0],brow:[1,1,.6,0],hand:[.72,.004,.22,.06],body:[.6,.004,.25,.06],shoes:[.42,.006,.14,.04],eyes:[.62,.002,.2,0],head:[1,0,.34,.075],hair:[1,0,.55,.28],hat:[1,0,.4,.12],frame:[1,0,.5,0],temple:[1,0,.5,0],bridge:[1,0,.5,0]};
for(const [name,,,from,count] of m.names){const key=Object.keys(how).find(q=>name.startsWith(q))||'cloth',q=how[key]||[1,0,.26,.055],hair=k[f[from*3]]===2,opt=['Prune'];
  (hair?H0:L0).push(thin(from,count,q[0],q[1]||.01));if(q[2])(hair?H1:L1).push(far(from,count,q[2],.03,opt));if(q[3])(hair?H2:L2).push(far(from,count,q[3],.12,opt))}
const cat=l=>{const o=new Uint32Array(l.reduce((s,a)=>s+a.length,0));let i=0;for(const a of l){o.set(a,i);i+=a.length}return o};
let sets=[L0,H0,L1,H1,L2,H2].map(cat);
// Only the corners that anybody still uses, in the order they are met.
const all=cat(sets),[remap,used]=E.reorderMesh(all.slice(),true,true);const order=new Int32Array(used);for(let i=0;i<N;i++)if(remap[i]!==0xffffffff)order[remap[i]]=i;
sets=sets.map(s=>s.map(i=>remap[i]));let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const i of order)for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],p[i*3+a]);hi[a]=Math.max(hi[a],p[i*3+a])}
const mid=lo.map((v,a)=>(v+hi[a])/2),ext=Math.max(...hi.map((v,a)=>v-mid[a])),q=(v,s)=>Math.max(-32767,Math.min(32767,Math.round(v*s)));
const V=used,P=new Int16Array(V*3),NN=new Int8Array(V*3),U=new Uint16Array(V*2),C=new Uint8Array(V*4),K=new Uint8Array(V),J=new Uint8Array(V*4),W=new Uint8Array(V*4);
order.forEach((i,o)=>{for(let a=0;a<3;a++){P[o*3+a]=q((p[i*3+a]-mid[a])/ext,32767);NN[o*3+a]=Math.round(n[i*3+a]*127)}U[o*2]=Math.round(uv[i*2]*65535);U[o*2+1]=Math.round(uv[i*2+1]*65535);for(let a=0;a<4;a++){C[o*4+a]=Math.round(c[i*4+a]*255);J[o*4+a]=j[i*4+a];W[o*4+a]=w[i*4+a]}K[o]=k[i]});
const FF=[];for(let i=0;i<face.length;i+=7){const o=remap[face[i]];if(o!==0xffffffff)FF.push([o,...face.slice(i+1,i+7)])}FF.sort((a,b)=>a[0]-b[0]);const fi=new Uint16Array(FF.length*4),fw=new Uint8Array(FF.length*3);FF.forEach((r,i)=>{fi.set([r[0],r[1],r[2],r[3]],i*4);fw.set([r[4],r[5],r[6]],i*3)});
// Differences instead of values, high bytes and low bytes apart: they pack to half.
const planes=(a,s)=>{const u16=a.BYTES_PER_ELEMENT===2,n=a.length/s,o=new Uint8Array(a.length*(u16?2:1));let at=0;for(let c=0;c<s;c++){let last=0;const d=new Uint16Array(n);for(let i=0;i<n;i++){const v=a[i*s+c]&(u16?65535:255);d[i]=(v-last)&(u16?65535:255);if(u16){d[i]=((d[i]<<1)^((d[i]&32768)?65535:0))&65535}last=v}if(u16){for(let i=0;i<n;i++)o[at+i]=d[i]&255;for(let i=0;i<n;i++)o[at+n+i]=d[i]>>8;at+=2*n}else{o.set(Uint8Array.from(d),at);at+=n}}return o};
const idx=cat(sets);if(V>65535)throw 'too many corners';const I=Uint16Array.from(idx);
const parts=[['p',P,3],['n',NN,3],['u',U,2],['c',C,4],['k',K,1],['j',J,4],['w',W,4],['i',I,3],['fi',fi,4],['fw',fw,3]],head={id:m.id,verts:V,mid,ext,sets:sets.map(s=>s.length),T:m.T,curl:m.curl,palm:m.palm,limb:m.limb,lens:m.lens,top:hi[1],arrays:[]};
const bufs=parts.map(([n,a,s])=>{const b=planes(a,s);head.arrays.push([n,a.constructor.name,a.length,s,b.length]);return b});
const h=Buffer.from(JSON.stringify(head)),len=Buffer.alloc(4);len.writeUInt32LE(h.length);const z=gzipSync(Buffer.concat([len,h,...bufs]),{level:9});writeFileSync(out,z);console.log(m.id,'corners',V,'triangles',sets.map(s=>s.length/3).join(' '),(z.length/1024|0)+' kB');
