import * as T from 'three';
import {ROWS,COLS} from './tunes.js';
// A canvas with tape on it. One draws a line and it lies there; where two
// lines cross there is a square, and the square is a note.
const {min,max,abs,floor,round,sin,cos,PI,exp,random}=Math,sat=x=>min(1,max(0,x));
export const PAINT={yellow:0xf0b400,red:0xc0180f,blue:0x12409c,white:0xe6e1d4,grey:0xb0afa8,ink:0x17171a};
const lin=h=>new T.Color(h);
function primed(W,H){
  const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;g.fillStyle='#e9e4d7';g.fillRect(0,0,1024,512);
  for(let i=0;i<2600;i++){const x=r()*1024,y=r()*512,l=20+r()*90;g.strokeStyle=`rgba(${r()<.5?'255,252,244':'196,188,172'},${.05+.07*r()})`;g.lineWidth=2+r()*7;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()<.5?l:3),y+(r()<.5?3:l*.5));g.stroke()}
  // Where tape has been, and where he measured with a bit of charcoal.
  for(let i=0;i<9;i++){const v=r()<.5;g.fillStyle=`rgba(${r()<.5?'214,190,120':'180,176,168'},.20)`;v?g.fillRect(40+r()*940,0,22,512):g.fillRect(0,30+r()*440,1024,22)}
  g.strokeStyle='rgba(60,58,56,.17)';g.lineWidth=1.2;for(let i=0;i<ROWS;i++){const y=512-(i+.5)*(512-44)/ROWS-22;g.beginPath();g.moveTo(0,y+r()*2);g.lineTo(1024,y+r()*2);g.stroke()}for(let i=0;i<COLS;i++){const x=28+(i+.5)*(1024-56)/COLS;g.beginPath();g.moveTo(x+r()*2,0);g.lineTo(x+r()*2,512);g.stroke()}
  for(let y=0;y<512;y+=2){g.fillStyle=`rgba(90,84,74,${.018+.02*r()})`;g.fillRect(0,y,1024,1)}for(let x=0;x<1024;x+=2){g.fillStyle=`rgba(255,255,250,${.02*r()})`;g.fillRect(x,0,1,512)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
export function makeEasel(paint,{W=2.30,H=1.12,x=0,y=1,z=0,tilt=-.6}={}){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.x=tilt;const face=new T.Mesh(new T.PlaneGeometry(W,H),paint.make({map:primed(W,H),rough:.85}));face.layers.mask=3;g.add(face);
  const side=paint.make({rough:.8}),bar=new T.InstancedMesh(new T.BoxGeometry(1,1,1),side,8);bar.layers.mask=3;const X=new T.Matrix4(),q=new T.Quaternion(),P=new T.Vector3(),K=new T.Vector3();let nb=0;const beam=(px,py,pz,a,b,c,col)=>{bar.setMatrixAt(nb,X.compose(P.set(px,py,pz),q.identity(),K.set(a,b,c)));bar.setColorAt(nb++,lin(col))};
  for(const s of [-1,1]){beam(0,s*(H/2+.004),-.016,W+.016,.010,.034,0xd9d2c2);beam(s*(W/2+.004),0,-.016,.010,H+.016,.034,0xd9d2c2)}beam(0,-H/2-.022,.012,W*.86,.022,.09,0x5a3a22);beam(0,0,-.045,W*.9,.06,.022,0x6a4a2c);beam(-W*.36,-.06,-.075,.05,H*1.05,.035,0x5a3a22);beam(W*.36,-.06,-.075,.05,H*1.05,.035,0x5a3a22);g.add(bar);
  const colX=c=>-W/2+W*28/1024+(c+.5)*W*(1024-56)/1024/COLS,rowY=r=>-H/2+H*22/512+(r+.5)*H*(512-44)/512/ROWS,tw=.050;
  const strips=new T.InstancedMesh(new T.BoxGeometry(1,1,1,1,1,1),paint.make({rough:.42,lift:.035}),64),squares=new T.InstancedMesh(new T.BoxGeometry(1,1,1),paint.make({rough:.42,lift:.05}),180);for(const o of [strips,squares]){o.frustumCulled=false;o.layers.mask=3;o.count=0;o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(o.instanceMatrix.count*3).fill(1),3);g.add(o)}
  const state={h:[],v:[],hue:{}},lines=new Map(),spots=new Map(),flash=new Float32Array(COLS);let runner={c:0,t:-9},ghost=null,time=0;const tone={yellow:lin(PAINT.yellow),red:lin(PAINT.red),blue:lin(PAINT.blue),white:lin(PAINT.white),grey:lin(PAINT.grey)},C=new T.Color();
  const next={red:'blue',blue:'white',white:'red'};
  const api={group:g,state,W,H,colX,rowY,lines,
    has:(k,i)=>state[k].includes(i),
    lay(k,i,from=0,instant=false){if(state[k].includes(i))return false;state[k].push(i);state[k].sort((a,b)=>a-b);lines.set(k+i,{k,i,t:instant?1:from,dir:1,seed:random()*9,out:false});return true},
    peel(k,i){const n=state[k].indexOf(i);if(n<0)return false;state[k].splice(n,1);const l=lines.get(k+i);if(l)l.out=true;return true},
    turn(r,c){const id=r+','+c;if(!state.h.includes(r)||!state.v.includes(c))return null;const to=next[state.hue[id]||'red'];state.hue[id]=to;const s=spots.get(id);if(s)s.pop=1;return to},
    // What lies under a finger: the nearest row, the nearest column.
    find(p){const c=round((p.x+W/2-W*28/1024)/(W*(1024-56)/1024/COLS)-.5),r=round((p.y+H/2-H*22/512)/(H*(512-44)/512/ROWS)-.5);return {r:max(0,min(ROWS-1,r)),c:max(0,min(COLS-1,c)),on:abs(p.x)<W/2+.12&&abs(p.y)<H/2+.12}},
    ray(rc,out=new T.Vector3()){g.updateWorldMatrix(true,false);const m=new T.Matrix4().copy(g.matrixWorld).invert(),o=rc.ray.origin.clone().applyMatrix4(m),d=rc.ray.direction.clone().transformDirection(m);if(abs(d.z)<1e-4)return null;const t=-o.z/d.z;return t>0?out.copy(o).addScaledVector(d,t):null},
    show(k,i,a,b){ghost=k?{k,i,a,b}:null},
    world:(px,py,pz=.004,out=new T.Vector3())=>out.set(px,py,pz).applyMatrix4(g.matrixWorld),
    event(e){if(e.step!==undefined){runner={c:e.step,t:e.at};flash[e.step]=1}if(e.hue){const s=spots.get(e.r+','+e.c);if(s)s.hit=1}},
    // now: the band's clock.
    tick(dt){
      time+=dt;let n=0,m=0;const strip=(k,i,a,b,seed,lift,col,wide=1)=>{const L=k==='h'?W:H,mid=(a+b)/2*L-L/2,len=max(.002,(b-a)*L+.012),w=tw*wide;q.setFromAxisAngle(P.set(0,0,1),.0028*sin(seed*7));P.set(k==='h'?mid:colX(i)+.002*sin(seed*3),k==='h'?rowY(i)+.002*sin(seed*5):mid,.002+lift+(k==='v'?.0012:0));K.set(k==='h'?len:w,k==='h'?w:len,.0016);strips.setMatrixAt(n,X.compose(P,q,K));strips.setColorAt(n++,col)};
      for(const [id,l] of lines){l.t+=((l.out?-.02:1.02)-l.t)*(1-exp(-dt*(l.out?11:9)));if(l.out&&l.t<.02){lines.delete(id);continue}const t=sat(l.t);strip(l.k,l.i,l.out?1-t:0,l.out?1:t,l.seed,l.out?.05*(1-t):.03*(1-t)*(1-t),C.copy(tone.yellow).multiplyScalar(.94+.08*sin(l.seed*11)))}
      if(ghost)strip(ghost.k,ghost.i,min(ghost.a,ghost.b),max(ghost.a,ghost.b),1,.008,C.copy(tone.yellow).multiplyScalar(1.06));
      const square=(px,py,s,lift,col)=>{q.setFromAxisAngle(P.set(0,0,1),.02*sin(px*31+py*17));squares.setMatrixAt(m,X.compose(P.set(px,py,.0045+lift),q,K.set(s,s,.0022)));squares.setColorAt(m++,col)};
      for(const r of state.h)for(const c of state.v){const id=r+','+c;if(!spots.has(id))spots.set(id,{s:0,hit:0,pop:1,hue:'red'})}
      for(const [id,s] of spots){const [r,c]=id.split(',').map(Number),on=state.h.includes(r)&&state.v.includes(c);if(on)s.last=(s.last||0)+dt;s.s+=((on&&(lines.get('h'+r)?.t>.9&&lines.get('v'+c)?.t>.9)?1:0)-s.s)*(1-exp(-dt*12));s.hit*=exp(-dt*7);s.pop*=exp(-dt*9);if(!on&&s.s<.02){spots.delete(id);continue}if(s.s>.02)square(colX(c),rowY(r),.066*s.s*(1+.42*s.hit+.25*s.pop),.012*s.hit,C.copy(tone[state.hue[id]||'red']).multiplyScalar(1+1.5*s.hit))}
      // Traffic: a small square runs along every line that lies down.
      for(let i=0;i<COLS;i++)flash[i]*=exp(-dt*6);for(const r of state.h)for(let c=0;c<COLS;c++){if(flash[c]<.05||state.v.includes(c)||lines.get('h'+r)?.t<.9)continue;square(colX(c),rowY(r),.036*flash[c]**.5,.001,C.copy([tone.red,tone.white,tone.blue,tone.grey][(c+r*3)%4]).multiplyScalar(1+.8*flash[c]))}
      strips.count=n;squares.count=m;for(const o of [strips,squares]){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
    },
    load(s){if(!s)return;for(const i of s.h)api.lay('h',i,1,true);for(const i of s.v)api.lay('v',i,1,true);Object.assign(state.hue,s.hue)}};
  return api;
}
// ——— The picture that stands on its corner ———
// A square with its lines straight and itself askew. It fills up with what is
// played tonight: his own lines first, then ours.
export function compose(g,S,{tape,trade,dance,stage=0,last=false}={}){
  const css=h=>'#'+h.toString(16).padStart(6,'0');let s=1944;const r=()=>(s=s*16807%2147483647)/2147483647,box=(x,y,w,h,c)=>{g.fillStyle=css(c);g.fillRect(x*S,y*S,w*S,h*S)};
  g.fillStyle='#e8e3d6';g.fillRect(0,0,S,S);
  // Planes: whites that are not the same white, and greys.
  for(let i=0;i<46;i++){const x=floor(r()*12)/12,y=floor(r()*12)/12,k=r();box(x,y,(1+floor(r()*2))/12,(1+floor(r()*2))/12,k<.62?[0xece8dd,0xe2dccd,0xf1eee6][i%3]:[0xc9c7c0,0xb4b3ad,0xd4d2ca][i%3])}
  const rows=[.16,.27,.38,.5,.61,.72,.84],cols=[.14,.24,.33,.43,.5,.58,.66,.75,.85],w=.022;const mine=tape&&stage>0;
  const H=stage>0?rows.filter((_,i)=>mine?tape.h.includes(ROWS-1-i)||i===3||i===1:i%2):[rows[3]],V=stage>0?cols.filter((_,i)=>mine?tape.v.some(c=>floor(c/COLS*9)===i)||i===2||i===6:i%2):[cols[2],cols[6]];
  // Loose tape in the dull colours it came in, before anything was decided.
  if(stage<1){for(const y of rows)box(0,y-w/2,1,w,r()<.5?0x8d8a80:0xcfc8b4);for(const x of cols)if(r()<.6)box(x-w/2,0,w,1,r()<.5?0x5c5a55:0xc2bca9)}
  for(const y of H)box(0,y-w/2,1,w,PAINT.yellow);for(const x of V)box(x-w/2,0,w,1,PAINT.yellow);
  const blocks=(n,c)=>{for(let i=0;i<n;i++){const h=r()<.5,l=h?H[floor(r()*H.length)]:V[floor(r()*V.length)],t=floor(r()*44)/44,k=(1+floor(r()*2))*w;if(l===undefined)continue;h?box(t,l-w/2,k,w,c):box(l-w/2,t,w,k,c)}},plane=(n,c)=>{for(let i=0;i<n;i++){const x=cols[floor(r()*8)]+w/2,y=rows[floor(r()*6)]+w/2,a=.05+.05*r();box(x+.012,y+.012,a,.04+.05*r(),c);if(r()<.5)box(x+.030,y+.028,a*.4,.02,PAINT.white)}};
  if(stage>0)blocks(20,PAINT.grey);if(stage>1){blocks(24+(trade||[]).flat().length,PAINT.red);plane(5,PAINT.red)}if(stage>2){blocks(26,PAINT.blue);plane(5,PAINT.blue);blocks(12,PAINT.white);plane(4,PAINT.yellow)}
  if(last)box(.0,.5-.018,1,.036,PAINT.yellow);
  // Edges of tape: a hair of shadow on one side.
  g.fillStyle='rgba(40,34,20,.16)';for(const y of H)g.fillRect(0,(y+w/2)*S,S,max(1,S*.0016));for(const x of V)g.fillRect((x+w/2)*S,0,max(1,S*.0016),S);
  for(let i=0;i<S*3;i++){g.fillStyle=`rgba(${r()<.5?'255,255,250':'70,64,54'},.035)`;g.fillRect(r()*S,r()*S,2+r()*16,1)}
}
// The square is cut so that it stands on a corner: 1.27 metres along the side.
export function diamond(side=1.27){const d=side/Math.SQRT2,g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,-d,0,d,0,0,0,d,0,-d,0,0],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setAttribute('uv',new T.Float32BufferAttribute([.5,0,1,.5,.5,1,0,.5],2));g.setIndex([0,1,2,0,2,3]);g.computeBoundingSphere();return {g,d}}
