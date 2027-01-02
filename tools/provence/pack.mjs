// Three levels of detail that share their corners, skin and cloth apart,
// strands of hair beside them, squeezed into one small file.
import {readFileSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {pathToFileURL} from 'node:url';
const at=(process.env.MESHOPT||process.cwd())+'/node_modules/meshoptimizer/';
const {MeshoptSimplifier:S}=await import(pathToFileURL(at+'meshopt_simplifier.js')),{MeshoptEncoder:E}=await import(pathToFileURL(at+'meshopt_encoder.js'));
await S.ready;await E.ready;
const dir=process.argv[2],out=process.argv[3],m=JSON.parse(readFileSync(dir+'/meta.json')),rd=(n,T)=>{const b=readFileSync(dir+'/'+n+'.bin');return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
const p=rd('p',Float32Array),n=rd('n',Float32Array),uv=rd('uv',Float32Array),c=rd('c',Float32Array),k=rd('k',Uint8Array),j=rd('j',Uint8Array),w=rd('w',Uint8Array),d=rd('d',Float32Array),f=rd('f',Uint32Array),face=rd('face',Int32Array),N=p.length/3;
const attr=new Float32Array(N*9);for(let i=0;i<N;i++)attr.set([n[i*3],n[i*3+1],n[i*3+2],uv[i*2]*4,uv[i*2+1]*4,c[i*4],c[i*4+1],c[i*4+2],c[i*4+3]],i*9);
const keep=new Uint8Array(N);for(let i=0;i<face.length;i+=7)if(k[face[i]]===0)keep[face[i]]=1;const none=new Uint8Array(N),A=[.012,.012,.012,.06,.06,.05,.05,.05,.01];
const thin=(from,count,ratio,err,lock,opt=[])=>{const src=f.slice(from*3,(from+count)*3);if(ratio>=1)return src;return S.simplifyWithAttributes(src,p,3,attr,9,A,lock,Math.max(3,Math.floor(count*ratio)*3),err,opt)[0]};
const how={teeth:[.14,.02,0,0],gum:[.30,.01,0,0],hand:[.62,.004,.20,.05],body:[.5,.004,.2,.05],shoes:[.30,.006,.10,.03],head:[1,0,.30,.07],hat:[1,0,.35,.12],skirt:[1,0,.30,.10],apron:[1,0,.35,.12],frame:[1,0,.4,0],temple:[1,0,.4,0],bridge:[1,0,.4,0],ball:[1,0,.4,0],outfit:[.50,.004,.13,.045],male:[.50,.004,.13,.045],female:[.6,.004,.16,.05],toigo:[.5,.004,.13,.045],mindfront:[.7,.004,.2,.05]};
const sets=[[],[],[],[],[],[]];
for(const [name,,,from,count] of m.names){const q=how[Object.keys(how).find(q=>name.startsWith(q))]||[1,0,.35,.12],kind=k[f[from*3]],s=kind===0||kind===6||kind===7?0:1;sets[s].push(thin(from,count,q[0],q[1]||.01,keep));if(q[2])sets[2+s].push(thin(from,count,q[2],.03,none,['Prune']));if(q[3])sets[4+s].push(thin(from,count,q[3],.12,none,['Prune']))}
const cat=l=>{const o=new Uint32Array(l.reduce((s,a)=>s+a.length,0));let i=0;for(const a of l){o.set(a,i);i+=a.length}return o};
let L=sets.map(cat);const all=cat(L),[remap,used]=E.reorderMesh(all.slice(),true,true),order=new Int32Array(used);for(let i=0;i<N;i++)if(remap[i]!==0xffffffff)order[remap[i]]=i;L=L.map(s=>s.map(i=>remap[i]));
const M=m.strands*5,sp=M?rd('sp',Float32Array):new Float32Array(0);let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];const see=(a,i)=>{for(let q=0;q<3;q++){lo[q]=Math.min(lo[q],a[i*3+q]);hi[q]=Math.max(hi[q],a[i*3+q])}};for(const i of order)see(p,i);for(let i=0;i<M;i++)see(sp,i);
const mid=lo.map((v,a)=>(v+hi[a])/2),ext=Math.max(...hi.map((v,a)=>v-mid[a])),q=(v,s)=>Math.max(-s,Math.min(s,Math.round(v*s))),V=used;if(V>65535)throw 'too many corners';
const P=new Int16Array(V*3),NN=new Int8Array(V*3),D=new Int8Array(V*3),U=new Uint16Array(V*2),C=new Uint8Array(V*4),K=new Uint8Array(V),J=new Uint8Array(V*4),W=new Uint8Array(V*4);
order.forEach((i,o)=>{for(let a=0;a<3;a++){P[o*3+a]=q((p[i*3+a]-mid[a])/ext,32767);NN[o*3+a]=q(n[i*3+a],127);D[o*3+a]=q(d[i*3+a],127)}U[o*2]=Math.round(uv[i*2]*65535);U[o*2+1]=Math.round(uv[i*2+1]*65535);for(let a=0;a<4;a++){C[o*4+a]=Math.round(c[i*4+a]*255);J[o*4+a]=j[i*4+a];W[o*4+a]=w[i*4+a]}K[o]=k[i]});
const FF=[];for(let i=0;i<face.length;i+=7){const o=remap[face[i]];if(o!==0xffffffff)FF.push([o,...face.slice(i+1,i+7)])}FF.sort((a,b)=>a[0]-b[0]);const fi=new Uint16Array(FF.length*4),fw=new Uint8Array(FF.length*3);FF.forEach((r,i)=>{fi.set([r[0],r[1],r[2],r[3]],i*4);fw.set([r[4],r[5],r[6]],i*3)});
// Differences instead of values, high bytes and low bytes apart: they pack to half.
const planes=(a,s)=>{const wide=a.BYTES_PER_ELEMENT===2,n=a.length/s,o=new Uint8Array(a.length*(wide?2:1));let at=0;for(let c=0;c<s;c++){let last=0;if(wide){for(let i=0;i<n;i++){const v=a[i*s+c]&65535;let d=(v-last)&65535;d=((d<<1)^((d&32768)?65535:0))&65535;o[at+i]=d&255;o[at+n+i]=d>>8;last=v}at+=2*n}else{for(let i=0;i<n;i++){const v=a[i*s+c]&255;o[at+i]=(v-last)&255;last=v}at+=n}}return o};
const parts=[['p',P,3],['n',NN,3],['d',D,3],['u',U,2],['c',C,4],['k',K,1],['j',J,4],['w',W,4],['i',Uint16Array.from(cat(L)),3],['fi',fi,4],['fw',fw,3]];
if(M){const sn=rd('sn',Float32Array),sc=rd('sc',Float32Array),b=(a,T,s)=>{const o=new T(a.length);for(let i=0;i<a.length;i++)o[i]=q(a[i],s);return o},Q=new Int16Array(M*3);for(let i=0;i<M;i++)for(let a=0;a<3;a++)Q[i*3+a]=q((sp[i*3+a]-mid[a])/ext,32767);parts.push(['sp',Q,3],['sn',b(sn,Int8Array,127),3],['sc',b(sc,Uint8Array,255),4],['st',rd('st',Int8Array),1],['sj',rd('sj',Uint8Array),4],['sw',rd('sw',Uint8Array),4],['sr',rd('sr',Uint16Array),3],['sg',rd('sg',Uint8Array),3])}
const head={id:m.id,verts:V,mid,ext,sets:L.map(s=>s.length),strands:m.strands,T:m.T,curl:m.curl,palm:m.palm,limb:m.limb,eyes:m.eyes,g:m.g,lens:m.lens,hem:m.hem,wall:m.wall||undefined,lips:m.lips,chin:m.chin,top:hi[1],arrays:[]},bufs=parts.map(([n,a,s])=>{const b=planes(a,s);head.arrays.push([n,a.constructor.name,a.length,s,b.length]);return b});
const h=Buffer.from(JSON.stringify(head)),len=Buffer.alloc(4);len.writeUInt32LE(h.length);const z=gzipSync(Buffer.concat([len,h,...bufs]),{level:9});writeFileSync(out,z);console.log(m.id,'corners',V,'triangles',L.map(s=>s.length/3).join(' '),'strands',m.strands,(z.length/1024|0)+' kB');
