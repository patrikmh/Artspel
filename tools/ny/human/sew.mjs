// The last fittings, once and for all. Every body in dist/assets/folk goes
// through what src/ny/human.js does to one that comes straight from the
// workshop, and is saved as it stands afterwards, so that nobody has to wait
// for a tailor in the middle of a street.
//   node tools/ny/human/sew.mjs [name ...]      --from <commit> takes the unsewn ones from there
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {gzipSync,gunzipSync} from 'node:zlib';
import * as T from 'three';
const stub=()=>{const c=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{})});return {getContext:()=>c}};
globalThis.document={createElement:stub,createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const root=new URL('../../../',import.meta.url),dir=new URL('dist/assets/folk/',root),args=process.argv.slice(2),k=args.indexOf('--from'),from=k<0?null:args.splice(k,2)[1];
const index=JSON.parse(readFileSync(new URL('index.json',dir))),raw=new Map(),head=s=>{const b=gunzipSync(Buffer.from(JSON.parse(s),'base64'));return [b,JSON.parse(b.subarray(4,4+b.readUInt32LE(0)).toString())]};
const read=name=>{const here=readFileSync(new URL(name,dir),'utf8');if(!from||!name.endsWith('.json')||name==='muscles.json'||!head(here)[1].sewn)return here;return execFileSync('git',['show',from+':dist/assets/folk/'+name],{cwd:root,maxBuffer:1<<27}).toString()};
globalThis.fetch=async u=>{const name=String(u).split('folk/')[1].split('?')[0],s=read(name);return {ok:true,json:async()=>JSON.parse(s)}};
const {makeHumans}=await import('../../../src/ny/human.js'),{person}=await import('../../../src/ny/club.js'),flat=new T.MeshBasicMaterial(),human=makeHumans(index,{fine:()=>flat,near:()=>flat,plain:()=>flat,glass:()=>flat});
// Columns of differences, low bytes and high bytes apart: the same way in which the workshop packs.
const pack=(a,stride)=>{const rows=a.length/stride,wide=a.BYTES_PER_ELEMENT===2,out=Buffer.alloc(a.byteLength);let o=0;for(let c=0;c<stride;c++){let v=0;for(let i=0;i<rows;i++){const x=a[i*stride+c];if(wide){let d=(x-v)<<16>>16;d=(d<<1^d>>31)&65535;out[o+i]=d&255;out[o+rows+i]=d>>8;v=x}else{out[o+i]=(x-v)&255;v=x}}o+=wide?2*rows:rows}return out};
const list=args.length?args:Object.keys(index).filter(n=>existsSync(new URL(n+'.json',dir)));console.warn=()=>{};
for(const name of list){
  const before=readFileSync(new URL(name+'.json',dir)).length,rig=human(0,person(index,name,{})),t=performance.now();await rig.fetch();const ms=performance.now()-t,b=rig.body;if(!b){console.log(name,'did not come');continue}
  const n=b.k.length,lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<n*3;i++){lo[i%3]=Math.min(lo[i%3],b.P0[i]);hi[i%3]=Math.max(hi[i%3],b.P0[i])}const mid=lo.map((v,i)=>(v+hi[i])/2),ext=Math.max(...lo.map((v,i)=>(hi[i]-v)/2));
  const p=new Int16Array(n*3),q=new Int8Array(n*3);for(let i=0;i<n*3;i++){p[i]=Math.round((b.P0[i]-mid[i%3])/ext*32767);q[i]=Math.max(-127,Math.min(127,Math.round(b.N0[i]*127)))}
  const arrays=[['p',p,3],['n',q,3],['m',b.A.mark.array,4],['u',b.u,2],['c',b.c,4],['j',b.j,4],['w',b.w,4],['k',b.k,1],['i',b.i,3],['fi',b.fi,4],['fw',b.fw,3]],parts=arrays.map(([,a,s])=>pack(a,s)),h={verts:n,ext,mid,sets:b.head.sets,...(b.head.lens?{lens:b.head.lens}:{}),sewn:1,...(rig.tail?{tail:1}:{}),arrays:arrays.map(([k,a,s],i)=>[k,a.constructor.name,a.length,s,parts[i].length])};
  const j=Buffer.from(JSON.stringify(h)),z=Buffer.alloc(4);z.writeUInt32LE(j.length);const text=JSON.stringify(gzipSync(Buffer.concat([z,j,...parts]),{level:9}).toString('base64'));writeFileSync(new URL(name+'.json',dir),text);
  console.log(name.padEnd(9),n,'corners',b.head.sets.map(s=>s/3|0).join(' '),'·',ms.toFixed(0)+' ms before ·',(before/1024|0)+' → '+(text.length/1024|0)+' kB');
}
