import * as T from 'three';
import {brush,studies} from './villagers.js';
import {weave,dress,paintFace} from './faces.js';
import {makeSitters,himself} from './sitters.js';
// Behind the gold, half a year earlier: the bedroom in Arles. Everything in it
// comes in pairs, the walls lean, and he is painting the man in the mirror.
const {sin,cos,PI,min,max}=Math,TAU=2*PI;
export function makeYellowHouse({shine,shadow,people=null}){
  const scene=new T.Scene();scene.name='Gula huset';scene.background=new T.Color(0x2b3d5c);
  const oil=studies(),cloth=oil.clone();cloth.map=weave('cloth');cloth.side=T.DoubleSide;const root=new T.Group();scene.add(root);
  const c=new T.Color();
  // A wall of touches: many small panes, each with a slightly other mind.
  function plane(w,h,nx,ny,color,place,vary=.12,u=1,v=1){
    const g=new T.PlaneGeometry(w,h,nx,ny),p=g.attributes.position,col=new Float32Array(p.count*3),uv=g.attributes.uv;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);c.setHex(typeof color==='function'?color(x,y):color).multiplyScalar(1+vary*(sin(x*3.1+y*2.3)+.6*sin(x*7.7-y*5.1))*.6).toArray(col,i*3);uv.setXY(i,x*u,y*v)}
    g.setAttribute('color',new T.BufferAttribute(col,3));const m=new T.Mesh(g,cloth);place(m);root.add(m);return m;
  }
  const wall=(x,y)=>[0x8fb0d6,0x9cbadb,0x84a6d0][((x*2+y*3|0)%3+3)%3];
  plane(5.2,3,26,16,wall,m=>{m.position.set(0,1.5,-2.6)},.05,1.35,1.2);
  plane(6.4,3,30,16,wall,m=>{m.rotation.y=PI/2-.13;m.position.set(-2.35,1.5,.3)},.05,1.35,1.2);
  plane(6.4,3,30,16,wall,m=>{m.rotation.y=-PI/2+.10;m.position.set(2.4,1.5,.3)},.05,1.35,1.2);
  plane(5.6,6.6,28,33,(x,y)=>[0xa8674a,0xb67d56,0x96694f,0x8f7a55][((x*4.2|0)*3+(y*1.3+(x*4.2|0)*.37|0)+90)%4],m=>{m.rotation.x=-PI/2;m.position.set(0,0,.4)},.14,.8,1.6);
  plane(5.4,6.6,10,12,0xcfd3c0,m=>{m.rotation.x=PI/2;m.position.set(0,3,.4)},.05);
  const make=(draw,x=0,y=0,z=0,ry=0,kind='cloth',sw=.3)=>{const k=brush(oil,false,sw);draw(k);const m=k.finish();if(kind)dress(m,kind,cloth);m.position.set(x,y,z);m.rotation.y=ry;root.add(m);return m};
  const pole=(k,a,b,r,col,edge=0x7a4a1c)=>{const mid=a.map((v,i)=>(v+b[i])/2);k.rope([[...a,r*.6],[...a.map((v,i)=>v+(b[i]-v)*.04),r],[...mid,r*1.04],[...b.map((v,i)=>v+(a[i]-v)*.04),r],[...b,r*.6]],col,7);k.rope([[a[0]+r*.9,a[1],a[2]+r*.6,r*.1],[mid[0]+r*.95,mid[1],mid[2]+r*.6,r*.2],[b[0]+r*.9,b[1],b[2]+r*.6,r*.1]],edge,4)};
  const board=(k,x,y,z,w,h,d,col)=>{const n=Math.max(2,Math.round(w/.1));for(let i=0;i<n;i++){const X=x-w/2+w*(i+.5)/n;k.rope([[X,y,z-d/2,h*.5],[X,y,z-d/2+.02,w/n*.56],[X,y+.004*sin(i*3),z,w/n*.6],[X,y,z+d/2-.02,w/n*.56],[X,y,z+d/2,h*.5]],col[i%col.length],5)}};
  // The bed, broad and yellow, red cover, two pillows.
  make(k=>{const Y=[0xe0a02c,0xf0b83e,0xcf8a24];
    for(const s of [-1,1]){pole(k,[s*.62,0,1.25],[s*.62,.98,1.25],.06,Y[0]);pole(k,[s*.62,0,-1.2],[s*.62,1.3,-1.2],.06,Y[0]);pole(k,[s*.62,.42,1.25],[s*.62,.42,-1.2],.07,Y[2])}
    for(let i=0;i<4;i++)pole(k,[-.6,.36+i*.17,1.25],[.6,.36+i*.17,1.25],.088,Y[i%3]);for(let i=0;i<5;i++)pole(k,[-.6,.5+i*.17,-1.2],[.6,.5+i*.17,-1.2],.088,Y[(i+1)%3]);
    for(let i=0;i<13;i++){const x=-.6+i*.1;k.rope([[x,.6,1.16,.03],[x,.74+.02*sin(i*2),.95,.075],[x,.78+.02*sin(i*1.7),.3,.078],[x,.76+.015*sin(i),-.45,.07],[x,.74,-.6,.02]],[0xc93a2a,0xd9482f,0xb42e28][i%3],6)}
    for(const s of [-1,1]){k.dab(s*.31,.86,-.88,.29,.12,.23,0xf1e8b4,s*.03,14);for(let i=0;i<5;i++)k.rope([[s*.31-.22+i*.11,.93,-.72,.004],[s*.31-.2+i*.11,.97,-.88,.012],[s*.31-.2+i*.1,.92,-1.05,.004]],i%2?0xd9e0a8:0xfff8d2,5)}
    k.rope([[-.6,.72,-.6,.02],[-.3,.79,-.62,.045],[.3,.79,-.62,.045],[.6,.72,-.6,.02]],0xf6efc6,6);
  },1.42,0,-1.05,-.04);
  // Two chairs with rush seats, the little table, the things for washing.
  const chair=(x,z,ry)=>make(k=>{const Y=[0xd99a2c,0xe9b040];for(const a of [-1,1]){pole(k,[a*.2,0,.19],[a*.2,.46,.19],.026,Y[0]);pole(k,[a*.2,0,-.19],[a*.21,1,-.24],.026,Y[1]);pole(k,[a*.2,.2,.19],[a*.2,.2,-.19],.016,Y[1])}for(let i=0;i<3;i++)pole(k,[-.2,.62+i*.14,-.215],[.2,.62+i*.14,-.215],.028,Y[i%2]);pole(k,[-.2,.17,.19],[.2,.17,.19],.016,Y[1]);board(k,0,.47,0,.44,.05,.42,[0xd9c04a,0xc2a83a,0xe6d468])},x,0,z,ry);
  chair(-1.5,-1.0,1.25);chair(.18,-1.95,.1);
  make(k=>{const Y=[0xc98a2e,0xdda03a];for(const a of [-1,1])for(const b of [-1,1])pole(k,[a*.33,0,b*.22],[a*.33,.7,b*.22],.03,Y[0]);board(k,0,.73,0,.8,.06,.56,Y);
    k.profile(0x7fa7cf,[[.75,.05,.05,0,0x2b4a7c],[.79,.13,.13],[.82,.15,.15,0,0xc9dcea],[.815,.12,.12,0,0x9fc0dc]],.02,18);k.dab(.24,.84,.05,.06,.075,.06,0x6f97c4,0,10);k.rope([[.24,.88,.05,.04],[.24,.95,.05,.034],[.24,.97,.05,.038]],0x8db2d6,8);k.dab(-.26,.79,.1,.03,.06,.03,0x4c7a4a,0,8);k.dab(-.31,.78,-.08,.03,.045,.03,0xc9803a,0,8)},-.95,0,-2.2,.02);
  // Window, green light, and the looking-glass.
  make(k=>{for(let i=0;i<14;i++)k.rope([[-.38+i*.058,1.0,0,.01],[-.38+i*.058,1.5,.006*sin(i),.036],[-.38+i*.058,2.1,0,.01]],[0xcfe0a0,0xe9efb8,0xa9cf9c,0xf5f0c0][i%4],5);
    for(const s of [-1,1]){pole(k,[s*.43,.96,.03],[s*.43,2.14,.03],.04,0x4d7a45,0x24452c);for(let i=0;i<5;i++)pole(k,[s*(.5+i*.07),.98+.02*i,.05+i*.045],[s*(.5+i*.07),2.12+.02*i,.05+i*.045],.038,[0x5b8a4a,0x6f9c52][i%2],0x24452c)}
    pole(k,[-.45,.96,.03],[.45,.96,.03],.04,0x4d7a45);pole(k,[-.45,2.14,.03],[.45,2.14,.03],.04,0x4d7a45);pole(k,[0,.98,.04],[0,2.12,.04],.022,0x4d7a45);pole(k,[-.42,1.55,.04],[.42,1.55,.04],.02,0x4d7a45)},.05,0,-2.56);
  make(k=>{for(let i=0;i<9;i++)k.rope([[-.16+i*.04,1.35,.0,.008],[-.16+i*.04,1.6,.0,.026],[-.16+i*.04,1.85,.0,.008]],[0xa9c4d8,0xd6e4e4,0x88a9c6][i%3],5);for(const s of [-1,1]){pole(k,[s*.21,1.3,.02],[s*.21,1.9,.02],.024,0x5a3a20);pole(k,[-.2,1.6+s*.3,.02],[.2,1.6+s*.3,.02],.024,0x5a3a20)}},-.95,0,-2.55);
  // Towel, hat and smock on their pegs, and the doors, blue as the walls.
  make(k=>{for(let i=0;i<6;i++)k.rope([[-.1+i*.04,1.72,.02,.01],[-.11+i*.045,1.4,.04,.028],[-.1+i*.045,1.0,.03,.006]],i%2?0xf3ecd0:0xdfe2cf,5)},-1.72,0,-2.5);
  make(k=>{for(let j=0;j<3;j++)for(let i=0;i<5;i++)k.rope([[(j-1)*.24-.08+i*.04,1.62,.02,.01],[(j-1)*.25-.09+i*.045,1.25,.05,.03],[(j-1)*.25-.09+i*.05,.85+.05*j,.03,.006]],[[0x3f6aa4,0x5c86bc],[0x4d7a4a,0x6f9c5e],[0x6d5a3c,0x8a744c]][j][i%2],5);k.dab(.02,1.76,.06,.16,.07,.12,0xe0b84a,0,12)},2.18,0,-1.2,-PI/2+.1);
  for(const [x,z,ry] of [[-2.36,1.0,PI/2-.13],[2.36,1.75,-PI/2+.1]])make(k=>{for(let i=0;i<8;i++)k.rope([[-.38+i*.108,0,0,.03],[-.38+i*.108,1.1,.008,.06],[-.38+i*.108,2.2,0,.03]],[0x4f78b2,0x5f8ac2,0x446aa4][i%3],5);k.dab(.3,1.05,.06,.03,.03,.03,0xe0a02c,0,8)},x,0,z,ry);
  // Pictures over the bed. He hung his friends there so as not to sleep alone.
  const hang=(canvas,w,h,x,y,z,ry,frame=0xd99a2c)=>{const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));m.position.set(x,y,z);m.rotation.y=ry;root.add(m);const f=make(k=>{for(const s of [-1,1]){pole(k,[s*w/2,-h/2,0],[s*w/2,h/2,0],.018,frame);pole(k,[-w/2,s*h/2,0],[w/2,s*h/2,0],.018,frame)}},x,y,z,ry);f.position.y=y;return m};
  const friend=(id,skin,hair,bg)=>{const n=300,o=document.createElement('canvas');o.width=o.height=n;const g=o.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,n,n);for(let i=0;i<260;i++){g.strokeStyle=i%2?'#ffffff22':'#10203a22';g.lineWidth=5;const x=i*73%n,y=i*41%n;g.beginPath();g.moveTo(x,y);g.lineTo(x+16,y+9);g.stroke()}
    g.fillStyle=hair;g.beginPath();g.ellipse(n/2,n*.4,n*.24,n*.29,0,0,TAU);g.fill();g.save();g.beginPath();g.ellipse(n/2,n*.47,n*.19,n*.27,0,0,TAU);g.clip();g.drawImage(paintFace({id,build:{skin,hair:0x6a3a20,age:.4,w:1,trousers:1}},384),384*.24,0,384*.52,384,n*.28,n*.18,n*.44,n*.58);g.restore();g.fillStyle='#2b4a7c';g.beginPath();g.ellipse(n/2,n*1.0,n*.38,n*.24,0,0,TAU);g.fill();return o};
  hang(friend('eugene',0xe0b070,'#5a3a24','#2d4f8a'),.36,.44,2.14,1.95,-1.7,-PI/2+.1);hang(friend('paul',0xd9a060,'#2a2430','#7da05a'),.36,.44,2.08,1.98,-1.1,-PI/2+.1);
  // The easel, and on it the picture the whole world knows.
  const portrait=document.createElement('canvas');portrait.width=420;portrait.height=520;{const g=portrait.getContext('2d'),W=420,H=520;g.fillStyle='#8fb39a';g.fillRect(0,0,W,H);
    for(let i=0;i<700;i++){const x=i*97%W,y=i*61%H;g.strokeStyle=['#a9c8a8','#7ba08c','#c9d6a6','#6c94a0'][i%4];g.lineWidth=6;g.beginPath();g.moveTo(x,y);g.lineTo(x+3,y+20);g.stroke()}
    g.fillStyle='#3f6a44';g.beginPath();g.moveTo(20,H);g.quadraticCurveTo(60,370,160,350);g.lineTo(270,350);g.quadraticCurveTo(370,375,405,H);g.fill();for(let i=0;i<220;i++){const x=40+i*37%350,y=375+i*23%145;g.strokeStyle=['#5c8a52','#2f5238','#87a862'][i%3];g.lineWidth=6;g.beginPath();g.moveTo(x,y);g.lineTo(x+4,y+24);g.stroke()}
    g.save();g.beginPath();g.ellipse(212,235,92,130,0,0,TAU);g.clip();g.drawImage(paintFace(himself,512),512*.23,0,512*.54,512,104,92,216,290);g.restore();
    // The eyes last, as he did: two short looks of green, and red at the rims.
    for(const e of [-1,1]){const x=212+e*36,y=222;g.fillStyle='#eadfbe';g.beginPath();g.ellipse(x,y,17,8,e*.06,0,TAU);g.fill();g.fillStyle='#4f8a72';g.beginPath();g.arc(x+3,y,7.5,0,TAU);g.fill();g.fillStyle='#14203a';g.beginPath();g.arc(x+3,y,3.6,0,TAU);g.fill();g.fillStyle='#fff6d8';g.fillRect(x+4,y-4,3,3);
      g.lineCap='round';g.strokeStyle='#7a3320';g.lineWidth=4;g.beginPath();g.moveTo(x-18,y+1);g.quadraticCurveTo(x,y-14,x+18,y+1);g.stroke();g.strokeStyle='#b8693f';g.lineWidth=2.5;g.beginPath();g.moveTo(x-14,y+7);g.quadraticCurveTo(x,y+13,x+14,y+6);g.stroke();g.strokeStyle='#8f4a1e';g.lineWidth=7;g.beginPath();g.moveTo(x-20,y-17+e*3);g.quadraticCurveTo(x,y-27,x+20,y-17-e*3);g.stroke()}
    for(let i=0;i<90;i++){const a=(i/90)*PI;g.strokeStyle=['#1d2440','#2c3560','#3f4a78'][i%3];g.lineWidth=11;g.beginPath();g.moveTo(212-100*cos(a),190-20*sin(a));g.lineTo(212-112*cos(a)+4*sin(i),165-82*sin(a));g.stroke()}
    for(let i=0;i<34;i++){g.strokeStyle=['#f6f0dc','#dfe2d4','#fffbe8'][i%3];g.lineWidth=9;g.beginPath();g.moveTo(288+i*.5,176+i*3);g.quadraticCurveTo(312,260+i*2,262-i,352);g.stroke()}}
  make(k=>{const W=[0x9a6a34,0xb8823e];pole(k,[-.34,0,.1],[-.06,1.85,0],.026,W[0]);pole(k,[.34,0,.1],[.06,1.85,0],.026,W[1]);pole(k,[0,0,-.55],[0,1.7,-.02],.024,W[0]);pole(k,[-.36,.86,.09],[.36,.86,.09],.028,W[1])},-1.42,0,-.3,.62);
  const work=hang(portrait,.52,.64,-1.375,1.24,-.235,.62,0xe9e0c4);
  const back=new T.Mesh(new T.BoxGeometry(.5,.62,.02),new T.MeshBasicMaterial({color:0xcbb98a}));back.position.copy(work.position);back.rotation.copy(work.rotation);back.translateZ(-.016);root.add(back);
  const glow=shine(root,.05,1.6,-2.3,1.9,0xe9f0b0);glow.material.opacity=.3;
  const at=(x,z,rot=0)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;root.add(g);return g},hands={mouth:{}};
  // He stands with his back to the wall and turns from the canvas to you.
  const spot=[-.62,-.62,.12],him=makeSitters({at,oil,land:{height:()=>0,colliders:[],people},shadow,shine,memory:spot},hands);
  const state={x:9,z:9,world:1};
  return {scene,hands,tick(t,cam,conversation,reduced){
      glow.material.opacity=.28+.05*sin(t*.7);people?.lit({x:.30,y:1.95,z:.58,power:1.45,moon:.80});him(t,state,cam,conversation,reduced);
    },
    // Arrive by the door, drift through the room, come to rest beside him.
    frame(cam,t,talking){
      const tall=cam.aspect<.9,q=min(1,t/7),e=q*q*(3-2*q),k=talking?1:0;
      const from=[.9,1.55,3.3],to=tall?[-.12,1.62,1.35]:[-.38,1.6,1.12],p=from.map((v,i)=>v+(to[i]-v)*e);
      cam.position.set(p[0]+.05*sin(t*.3),p[1]+.015*sin(t*.5),p[2]);
      const a=[.2,1.15,-1.6],b=tall?[-.9,1.22,-.6]:[-.93,1.3,-.6];cam.lookAt(...a.map((v,i)=>v+(b[i]-v)*e));cam.userData.focus=Math.hypot(p[0]+.62,p[2]+.62);cam.updateMatrixWorld();
    }};
}

// What Gaspard walked into: carved, gold, this wide. Standing where the canvas
// runs out, with a blue light behind it that belongs to another room.
export const edgeAt=[-43.2,20];
export function makeGoldenEdge(scene,land){
  const oil=studies(),gold=oil.clone();gold.map=weave('cloth');const root=new T.Group(),[X,Z]=edgeAt;root.position.set(X,land.height(X,Z)-.12,Z);root.rotation.y=PI/2;scene.add(root);root.name='Den gyllene kanten';
  const k=brush(oil,false,.3),G=[0xe8b23a,0xffd76a,0xa8701c,0xf4c550],W=1.32,H=3.1;
  const rail=(a,b)=>{const n=[b[1]-a[1],a[0]-b[0]],l=Math.hypot(...n),N=n.map(v=>v/l),steps=26;
    for(const [o,z,r,col] of [[-.17,.0,.055,G[2]],[-.1,.09,.07,G[0]],[0,.13,.085,G[1]],[.1,.08,.065,G[3]],[.17,.0,.05,G[2]]])k.rope(Array.from({length:7},(_,i)=>{const t=i/6;return [a[0]+(b[0]-a[0])*t+N[0]*o,a[1]+(b[1]-a[1])*t+N[1]*o,z,r*(1+.05*sin(i*2+o*30))]}),col,8);
    for(let i=1;i<steps;i++){const t=i/steps,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,q=i%2?1:-1;k.rope([[x-N[1]*.05,y+N[0]*.05,.2,.008],[x+N[0]*.07*q,y+N[1]*.07*q,.225,.028],[x+N[1]*.06,y-N[0]*.06,.2,.006]],G[i%4],6)}};
  rail([-W,0],[-W,H]);rail([W,H],[W,0]);rail([-W,H],[W,H]);rail([W,.06],[-W,.06]);
  for(const x of [-W,W])for(const y of [.06,H])for(let i=0;i<9;i++){const a=i/9*TAU;k.rope([[x,y,.2,.05],[x+.16*cos(a),y+.16*sin(a),.25,.045],[x+.27*cos(a+.35),y+.27*sin(a+.35),.2,.006]],G[i%4],6)}
  const frame=k.finish();dress(frame,'cloth',gold);root.add(frame);
  const sheet=new T.Mesh(new T.PlaneGeometry(2*W,H,1,1),new T.ShaderMaterial({side:T.DoubleSide,uniforms:{map:{value:weave('cloth')},clock:{value:0},near:{value:0}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D map;uniform float clock,near;varying vec2 v;
      void main(){vec2 q=v-.5;float d=length(q*vec2(.9,1.1)),a=atan(q.y,q.x)+(1.-d)*2.2+clock*.05;
        vec2 w=mix(v*vec2(1.6,2.),vec2(a*.95,d*2.6-clock*.03),smoothstep(.55,.1,d));
        float s=texture2D(map,w).g;vec3 wall=mix(vec3(.10,.19,.40),vec3(.42,.60,.86),s),lamp=mix(vec3(.62,.36,.05),vec3(1.,.86,.42),s);
        vec3 c=mix(wall,lamp,smoothstep(.34,.02,d)*(.45+.55*near));gl_FragColor=vec4(c*(.8+.35*near),1.);
        #include <colorspace_fragment>
      }`}));
  sheet.position.set(0,H/2,.02);root.add(sheet);
  land.colliders.push({x:X-.5,z:Z,w:.5,d:2.9});
  let shown=0,last;
  return {root,tick(t,s,open){
    const dt=last===undefined||t<last?0:min(.3,t-last);last=t;shown+=((open?1:0)-shown)*(1-Math.exp(-dt*1.5));if(open&&shown>.985)shown=1;root.visible=shown>.01;root.scale.setScalar(max(.01,shown));
    const d=Math.hypot(s.x-X,s.z-Z);sheet.material.uniforms.clock.value=t;sheet.material.uniforms.near.value=min(1,max(0,(7-d)/5));
  },near:s=>shown>.9&&Math.hypot(s.x-X,s.z-Z)<2.7};
}
