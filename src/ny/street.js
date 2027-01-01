import * as T from 'three';
import {built,Mason,dice} from './mason.js';
import {MAT} from './stuff.js';
import {KERB} from './houses.js';
import {write,measure,COLOURS} from './neon.js';
import {compose,diamond,PAINT} from './tape.js';
import {signs} from './signs.js';
// The things on the street that are not houses: his picture, a pigeon, five front
// pages, three bits of tape, a letter that will not light.
const {sin,cos,PI,min,max,abs,hypot,atan2,exp,random,floor}=Math,TAU=2*PI,sat=x=>min(1,max(0,x)),smooth=x=>(x=sat(x),x*x*(3-2*x));
const lay=(M,stuff,mask=3)=>built(M.build(),stuff,mask);
// The picture itself stands on its corner on Sheridan Square, under a cloth,
// and waits for midnight. Under his arm he carries a small study of it, and
// whatever happens tonight is seen in both.
export function makePicture(stuff,paint){
  const g=new T.Group(),M=new Mason(1<<12);M.use(MAT.wood,0x6a4c34,3);
  for(const s of [-1,1]){M.tube([[s*.56,0,.16],[s*.12,2.02,-.15]],.021,7,{caps:true});M.tube([[s*.15,.54,.155],[s*.55,.94,.135]],.014,6)}M.tube([[0,0,-.86],[0,1.84,-.14]],.019,7,{caps:true});M.use(MAT.wood,0x7a5a3e,5);M.box(-.46,.485,.0,.46,.525,.165,'');M.box(-.46,.525,.145,.46,.545,.165,'');M.box(-.30,1.18,-.07,.30,1.225,-.035,'');M.use(MAT.iron,0x2a2c2e);M.tube([[-.05,1.20,-.10],[.05,1.20,-.10]],.012,6,{caps:true});
  g.add(lay(M,stuff));const canvas=document.createElement('canvas');canvas.width=canvas.height=768;const pic=new T.CanvasTexture(canvas);pic.colorSpace=T.SRGBColorSpace;pic.anisotropy=8;
  // Linen on a stretcher, standing on one of its corners: as large as it is, and as large as a book.
  const board=(side,thick,into)=>{const {g:shape,d}=diamond(side),face=new T.Mesh(shape,paint.make({map:pic,rough:.8,lift:.03}));face.position.set(0,d,thick*.55);face.layers.mask=3;const back=new T.Mesh(shape,paint.make({rough:.9,own:0}));back.position.set(0,d,-thick*.4);back.rotation.y=PI;back.layers.mask=3;const rim=new Mason(256);rim.use(MAT.wood,0xd8d0bc,2);for(let i=0;i<4;i++){const a=i*PI/2,b=a+PI/2,p=q=>[(d+.002)*sin(q),d-(d+.002)*cos(q)],A=p(a),B=p(b);rim.tube([[A[0],A[1],0],[B[0],B[1],0]],thick*.5,4,{world:true})}into.add(face,back,lay(rim,stuff));return {face,d}};
  const lean=new T.Group();lean.position.set(0,.545,.06);lean.rotation.x=-.13;g.add(lean);const {face,d}=board(1.27,.033,lean);
  // A sheet over it, from a bed on Fifty-ninth Street.
  const C=new Mason(1<<11);C.use(MAT.cloth,0xa8a298,6);{const n=44,m=9,f=C.n;for(let j=0;j<=m;j++){const t=j/m,y=2.40-1.78*t,w=min(.93,.05+1.78*t*1.02)*(1-.06*t),deep=.055+.085*smooth(t*2);for(let i=0;i<=n;i++){const a=i/n*2*PI,c=cos(a),s=sin(a),k=1+.085*t*sin(a*9+1.3*sin(a*2)+t*1.5)+.04*t*sin(a*17+2),x=w*Math.sign(c)*abs(c)**.55*k,z=deep*Math.sign(s)*abs(s)**.7*(1+1.5*t*(k-1)*6)-.13*(y-.545)*.98+.06,h=.03*t*sin(a*5+.8);C.vert([x,y+h*(j===m?1:.3),z],[c*.45+.5*(k-1)*9,.18,s],a*.9,y,.55+.45*(k-.86)*3.2)}}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const p=f+j*(n+1)+i,q=p+n+1;C.I.push(p,p+1,q+1,p,q+1,q)}}
  const cloth=new T.Mesh(C.build(),stuff.thin);cloth.layers.mask=3;g.add(cloth);
  // The small one lies with its edges level, the way one carries it: across, up, and out of the picture.
  const study=new T.Group(),turn=new T.Group(),flat=new T.Group();study.add(turn);turn.add(flat);turn.rotation.z=PI/4;const small=board(.40,.020,flat);flat.position.set(0,-small.d,0);
  let seen='';const at={x:0,z:0,yaw:0};return {group:g,lean,face,d,pic,canvas,at,study,side:.40,
    cover(on){cloth.visible=on},
    draw(made,stage,last=false){const k=JSON.stringify([made.tape,made.trade?.length,made.dance?.length,stage,last]);if(k===seen)return;seen=k;compose(canvas.getContext('2d'),768,{...made,stage,last});pic.needsUpdate=true},
    place(x,y,z,yaw){Object.assign(at,{x,z,yaw});g.position.set(x,y,z);g.rotation.y=yaw}};
}
// ——— The Duchess ———
export function makePigeon(stuff,{tone=null}={}){
  const w0=tone??0xe8e6e0,w1=tone??0xf0eee8,w2=tone??0xf4f2ec,w3=tone?((tone>>1)&0x7f7f7f)+0x202020:0xe4e2dc;
  const g=new T.Group(),skin=(M)=>{const o=lay(M,stuff);return o},B=new Mason(4096),oval=(M,cx,cy,cz,rx,ry,rz,c,n=12)=>{M.use(MAT.gloss,c,3);const f=M.n;for(let i=0;i<=n;i++){const a=i/n*PI;for(let j=0;j<=n;j++){const b=j/n*TAU,N=[sin(a)*cos(b),cos(a),sin(a)*sin(b)];M.vert([cx+N[0]*rx,cy+N[1]*ry,cz+N[2]*rz],[N[0]/rx,N[1]/ry,N[2]/rz],0,0,.7+.3*N[1])}}for(let i=0;i<n;i++)for(let j=0;j<n;j++){const p=f+i*(n+1)+j,q=p+n+1;M.I.push(p,p+1,q+1,p,q+1,q)}};
  oval(B,0,.115,0,.062,.066,.105,w0);oval(B,0,.165,.060,.034,.062,.040,w1);B.use(MAT.gloss,w0);B.tube([[0,.12,-.08],[0,.10,-.17],[0,.095,-.21]],[.045,.032,.026],8,{world:true,caps:true});B.use(MAT.gloss,0xb0402c);for(const s of [-1,1]){B.tube([[s*.022,.06,.0],[s*.022,.004,.008]],.005,5,{world:true});for(const a of [-.4,0,.4])B.tube([[s*.022,.005,.008],[s*.022+.02*sin(a),.003,.008+.026*cos(a)]],.0032,4,{world:true})}g.add(skin(B));
  const H=new Mason(1024);oval(H,0,.012,.004,.026,.027,.032,w2);H.use(MAT.gloss,0x8a7a6a);H.tube([[0,.010,.032],[0,.004,.054]],[.007,.002],6,{world:true});H.use(MAT.gloss,0xd86a1c);for(const s of [-1,1])H.tube([[s*.0235,.018,.012],[s*.0265,.018,.012]],[.0062,.005],8,{world:true,caps:true});H.use(MAT.gloss,0x080808);for(const s of [-1,1])H.tube([[s*.026,.018,.012],[s*.0272,.018,.012]],[.0032,.003],7,{world:true,caps:true});const head=new T.Group();head.position.set(0,.222,.066);head.add(skin(H));g.add(head);
  const wings=[-1,1].map(s=>{const w=new T.Group(),W=new Mason(512);W.use(MAT.cloth,w3,4);const f=W.n,n=8;for(let i=0;i<=n;i++){const u=i/n,x=s*(.26*u),c=.085*(1-u*.35)*Math.sqrt(1-u*u*.72);for(const k of [0,1])W.vert([x,.012*sin(u*PI),.03+.02*u-(k?c*1.7:0)],[0,1,0],u,k)}for(let i=0;i<n;i++)s>0?W.I.push(f+i*2,f+i*2+2,f+i*2+1,f+i*2+1,f+i*2+2,f+i*2+3):W.I.push(f+i*2,f+i*2+1,f+i*2+2,f+i*2+1,f+i*2+3,f+i*2+2);const o=new T.Mesh(W.build(),stuff.thin);o.layers.mask=3;w.add(o);w.position.set(s*.045,.145,0);g.add(w);return w});
  const st={x:0,y:0,z:0,yaw:0,fly:null,t:random()*9};
  return {group:g,state:st,put(x,y,z,yaw=0){Object.assign(st,{x,y,z,yaw,fly:null})},go(x,y,z,then,high=2.5){const d=hypot(x-st.x,y-st.y,z-st.z);st.fly={a:[st.x,st.y,st.z],b:[x,y,z],t:0,s:max(1.1,d/7.5),high,then}},
    tick(dt){st.t+=dt;let flap=0;if(st.fly){const f=st.fly;f.t+=dt/f.s;const u=min(1,f.t),e=u*u*(3-2*u),h=f.high*4*u*(1-u);const px=st.x,pz=st.z;st.x=f.a[0]+(f.b[0]-f.a[0])*e;st.y=f.a[1]+(f.b[1]-f.a[1])*e+h;st.z=f.a[2]+(f.b[2]-f.a[2])*e;if(hypot(st.x-px,st.z-pz)>1e-4)st.yaw=atan2(st.x-px,st.z-pz);flap=1;if(u>=1){st.fly=null;f.then?.()}}
      g.position.set(st.x,st.y,st.z);g.rotation.y=st.yaw;const w=st.t*30;wings.forEach((q,i)=>{const s=i?1:-1;if(flap){q.visible=true;q.rotation.set(0,0,s*(.25+.95*sin(w)));q.scale.setScalar(1)}else{q.rotation.set(0,-s*1.28,-s*.95);q.scale.set(.62,1,1)}});
      // She looks at you with one eye, and then with the other.
      const j=floor(st.t*1.3),k=sin(j*12.9)*43758%1;head.rotation.set(.10*sin(st.t*2.1),flap?0:k*1.2,0);head.position.z=.066+(flap?0:.010*max(0,sin(st.t*5)))}};
}
// ——— Minton ———
// He has been missing since 1943, and has not missed anybody. He sleeps in a
// ring, and opens one eye at a time.
export function makeCat(stuff,{coat=0x1b1a1f,white=0xd8d4cc}={}){
  const g=new T.Group(),oval=(M,m,c,cx,cy,cz,rx,ry,rz,n=14)=>{M.use(m,c,4);const f=M.n;for(let i=0;i<=n;i++){const a=i/n*PI;for(let j=0;j<=n;j++){const b=j/n*TAU,N=[sin(a)*cos(b),cos(a),sin(a)*sin(b)],l=hypot(N[0]/rx,N[1]/ry,N[2]/rz);M.vert([cx+N[0]*rx,cy+N[1]*ry,cz+N[2]*rz],[N[0]/rx/l,N[1]/ry/l,N[2]/rz/l],j/n*.3,i/n*.2,.55+.45*sat(.6+.6*N[1]))}}for(let i=0;i<n;i++)for(let j=0;j<n;j++){const p=f+i*(n+1)+j,q=p+n+1;M.I.push(p,p+1,q+1,p,q+1,q)}};
  // From the rump round the back to the shoulders.
  const ring=(a,r=1)=>[.098*cos(a)*r,.0,.088*sin(a)*r],B=new Mason(1<<12),path=[],rad=[];for(let i=0;i<=16;i++){const u=i/16,a=-2.55+u*3.75,p=ring(a);path.push([p[0],.064+.012*sin(u*PI),p[2]]);rad.push(.030+.050*Math.pow(sin((.12+u*.80)*PI),.6))}B.use(MAT.cloth,coat,4);B.tube(path,rad,16,{world:true,caps:true});oval(B,MAT.cloth,coat,path[2][0],.058,path[2][2],.074,.060,.070);oval(B,MAT.cloth,coat,path[13][0],.058,path[13][2],.064,.058,.062);
  oval(B,MAT.cloth,white,.012,.020,.112,.021,.017,.036,10);oval(B,MAT.cloth,white,-.034,.018,.106,.020,.016,.034,10);const body=lay(B,stuff);g.add(body);
  const K=new Mason(1<<11),k=[];for(let i=0;i<=12;i++){const u=i/12,p=ring(-2.5-u*2.35,1.62-.42*u);k.push([p[0],.020+.004*sin(u*9),p[2]])}K.use(MAT.cloth,coat,4);K.tube(k,k.map((_,i)=>.018-.0065*i/12),10,{world:true,caps:true});const tail=lay(K,stuff);g.add(tail);
  // The head has its own joint, so that he can lift it when he must.
  const H=new Mason(1<<12);oval(H,MAT.cloth,coat,0,0,0,.047,.040,.045);oval(H,MAT.cloth,coat,0,-.012,.034,.024,.019,.022,10);oval(H,MAT.cloth,white,0,-.022,.036,.016,.011,.018,8);H.use(MAT.gloss,0x6a4a48);H.tube([[-.005,-.004,.0545],[.005,-.004,.0545]],.0035,6,{world:true,caps:true});
  for(const s of [-1,1]){H.use(MAT.cloth,coat,4);H.tube([[s*.026,.026,.000],[s*.033,.052,-.004],[s*.036,.068,-.006]],[.017,.010,.0015],7,{world:true,caps:true});H.use(MAT.cloth,0x6a4a4c,4);H.tube([[s*.0275,.030,.010],[s*.0335,.052,.004]],[.009,.002],5,{world:true});H.use(MAT.flat,0xb8b4ac);for(let i=-1;i<2;i++)H.tube([[s*.018,-.012,.046],[s*.062,-.010+i*.011,.036]],.0006,3,{world:true})}
  const head=new T.Group(),eyes=new T.Group(),Y=new Mason(512);head.add(lay(H,stuff));for(const s of [-1,1]){oval(Y,MAT.gloss,0xe8b41c,s*.0195,.006,.0385,.0085,.0072,.0050,10);oval(Y,MAT.gloss,0x050505,s*.0200,.006,.0425,.0020,.0062,.0024,8)}eyes.add(lay(Y,stuff));eyes.position.y=.006;eyes.children[0].position.y=-.006;head.add(eyes);g.add(head);
  let up=0,want=0,left=0,t=random()*20,twitch=3;const at=ring(1.42,1.02);
  return {group:g,head,get awake(){return want>0},wake(s=6){want=1;left=s},
    tick(_,dt){t+=dt;if(left>0&&(left-=dt)<=0)want=0;up+=(want-up)*(1-exp(-dt*(want?4:1.4)));if((twitch-=dt)<0)twitch=2.5+random()*5;const f=twitch<.22?sin(twitch/.22*PI):0,b=sin(t*1.55);
      body.scale.set(1+.008*b,1+.030*b,1+.008*b);head.position.set(at[0]-.018,.062+.050*up+.0016*b,at[2]+.010+.012*up);head.rotation.set(.34-.42*up+.02*sin(t*.7),-.5+.62*up+.10*sin(t*.4)*up,.30*(1-up)-.06*f,'YXZ');
      const lid=up<.25?0:sat((up-.25)/.4)*(t%4.3<.16?.1:1);eyes.scale.y=max(.02,lid);eyes.visible=lid>.05;tail.rotation.y=.05*sin(t*1.1)*(.3+up)+.10*f*up;tail.position.y=0}};
}
// ——— Paper, tape, bread ———
export function makePages(paint,list){
  const s=signs.word('paper'),c=document.createElement('canvas');c.width=256;c.height=340;const q=c.getContext('2d');q.fillStyle='#e6e0cf';q.fillRect(0,0,256,340);q.fillStyle='#17161a';q.font='bold 27px Georgia,serif';q.textAlign='center';q.fillText('THE NEW YORK DAY',128,34);q.fillRect(12,44,232,2);q.font='bold 86px Georgia,serif';q.fillText('1944',128,124);q.fillRect(12,140,232,2);for(let k=0;k<3;k++)for(let i=0;i<22;i++)q.fillRect(14+k*78,152+i*8,k===1&&i<10?0:64+((i*7+k*5)%9)-6,3);q.fillStyle='#6f6b64';q.fillRect(92,152,70,76);void s;
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=paint.make({map:t,rough:.9,own:0,lift:.05}),g=new T.PlaneGeometry(.38,.50,8,10);
  return list.map(([x,z,y],i)=>{const o=new T.Mesh(g.clone(),m),p=o.geometry.attributes.position;o.layers.mask=3;o.position.set(x,y+.03,z);o.userData={i,seed:i*3.3,p0:p.array.slice(),y,taken:0};return o});
}
export function flutter(o,t,dt,wind=1){const u=o.userData,p=o.geometry.attributes.position,a=p.array;if(u.taken){u.taken=min(1,u.taken+dt/.55);o.position.y=u.y+.03+1.1*u.taken;o.scale.setScalar(1-u.taken*.96);o.rotation.set(-PI/2+u.taken*2,0,u.seed+u.taken*4);if(u.taken>=1)o.visible=false;return}const gust=.5+.5*sin(t*.7+u.seed);for(let i=0;i<a.length;i+=3){const x=u.p0[i],y=u.p0[i+1];a[i+2]=(.012+.03*gust)*wind*sin(x*9+t*6+u.seed)*(.4+abs(y)*2.2)+.05*gust*max(0,y)*2}p.needsUpdate=true;o.geometry.computeVertexNormals();o.rotation.set(-PI/2,0,u.seed+.10*sin(t*.9+u.seed))}
export function makeBits(paint,list){
  return list.map(([x,z,y],i)=>{const g=new T.PlaneGeometry(.30,.055,10,1),p=g.attributes.position;for(let k=0;k<p.count;k++){const u=p.getX(k)/.15;p.setZ(k,.018*u*u+.006*sin(u*5+i))}g.computeVertexNormals();const o=new T.Mesh(g,paint.make({rough:.35,lift:.5}));o.material.uniforms.uOwn.value=1;const c=new T.Color([PAINT.yellow,PAINT.red,PAINT.blue][i]);const col=new Float32Array(p.count*3);for(let k=0;k<p.count;k++)c.toArray(col,k*3);g.setAttribute('color',new T.BufferAttribute(col,3));o.material.vertexColors=true;o.layers.mask=3;o.position.set(x,y+.012,z);o.rotation.set(-PI/2,0,i*1.9+.4);o.userData={i,taken:0,y};return o});
}
// The letter that will not light, and does.
export function makeLetter(stuff,sign){
  const make=power=>{const M=new Mason(1024);M.home(sign.x,KERB,sign.z,sign.t[0],sign.t[1]);write(M,'A',sign.u,sign.y,.30,sign.s,power>10?COLOURS.orange:0x3a2a24,{power,seed:4});const o=lay(M,stuff);o.matrixAutoUpdate=false;return o},off=make(1),on=make(150);on.visible=false;return {off,on,set(k){on.visible=k>.5;off.visible=!on.visible}};
}
// Sparks, confetti, whatever is in the air for a moment.
export function makeAir(paint,most=420){
  const o=new T.InstancedMesh(new T.PlaneGeometry(1,1),paint.make({rough:.6,lift:.35}),most);o.frustumCulled=false;o.layers.mask=1;o.count=0;o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(most*3).fill(1),3);const list=[],X=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P=new T.Vector3(),K=new T.Vector3(),C=new T.Color();
  const tint=[PAINT.yellow,PAINT.red,PAINT.blue,PAINT.white].map(h=>new T.Color(h));
  return {mesh:o,spark(x,y,z,n=10){for(let i=0;i<n&&list.length<most;i++)list.push({x,y,z,vx:(random()-.5)*2.4,vy:1+random()*2,vz:(random()-.5)*2.4,g:-7,t:0,life:.35+random()*.4,s:.012,c:[9,5,1.6],spin:0,seed:0})},
    confetti(x,y,z,n=20,wide=4){for(let i=0;i<n&&list.length<most;i++)list.push({x:x+(random()-.5)*wide,y:y+random()*1.5,z:z+(random()-.5)*wide,vx:(random()-.5)*.6,vy:-.5-random()*.4,vz:(random()-.5)*.6,g:0,t:0,life:8+random()*4,s:.030+.02*random(),c:tint[floor(random()*4)].toArray(),spin:2+random()*4,seed:random()*9})},
    tick(dt){let n=0;for(let i=list.length-1;i>=0;i--){const q=list[i];q.t+=dt;q.vy+=q.g*dt;const sway=q.spin?.5*sin(q.t*2.3+q.seed):0;q.x+=(q.vx+sway)*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.spin&&q.y<KERB+.01){q.y=KERB+.01;q.vx=q.vz=q.vy=0;q.spin=0}if(q.t>q.life)list.splice(i,1)}
      for(const q of list){Q.setFromEuler(E.set(q.spin?q.t*q.spin:-PI/2*(q.g?0:1),q.seed+q.t*q.spin*.7,0));const s=q.s*(q.g?1-q.t/q.life:min(1,(q.life-q.t)));o.setMatrixAt(n,X.compose(P.set(q.x,q.y,q.z),Q,K.set(s,s*(q.g?1:.7),1)));o.setColorAt(n++,C.fromArray(q.c))}o.count=n;o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}};
}
