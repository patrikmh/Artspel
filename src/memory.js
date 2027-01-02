import * as T from 'three';
import {makeStudio,Strokes,linen} from './daubs.js';
import {levels,begin,step,where,solid,open,tip,rules} from './leap.js';
import {makeTownsfolk} from './townsfolk.js';
import {makeSitters} from './sitters.js';
import {studies} from './villagers.js';
import {voices} from './cast.js';
import {sketchTo} from './drawings.js';
// The three memories as places. leap.js knows what holds; this file paints it.
const {sin,cos,PI,floor,min,max,abs,hypot,exp,sign,sqrt}=Math,TAU=2*PI,sat=x=>min(1,max(0,x)),soft=x=>(x=sat(x),x*x*(3-2*x)),mix=(a,b,k)=>a+(b-a)*k;
const boyDef={id:'boy',name:'The boy',short:'The boy',fixed:true,yaw:0,build:{h:.76,w:.97,age:0,skin:0xffc894,hair:0xc4622a,hat:'none',coat:0xfff3d6,trim:0x4f8fd8,trousers:0x35528f},
  walk:{speed:2.6,stride:.34,bounce:.05,sway:.03,lean:.14,swing:.85,hunch:0},voice:voices['The boy'],plan:[[0,0,'idle',9]],talk:[],hum:[]};
const WOOD=[0xb07a34,0xc8913e,0x8a5a2a,0xd9a650],COAL=[0x1b2234,0x252c40,0x2f3547,0x161a28,0x3a3a48],SNOW=[0xdfe6ee,0xc4d2e4,0xf2efe2,0xa9bcd8];
const TILE=[0xc65a34,0xd87440,0xa8452f,0xe08e4c],YELLOW=[0xf0c040,0xe6ae30,0xf7d266,0xd99a2a],COBALT=[0x1c3f86,0x2a56a6,0x163070,0x3b6fbe],GRASS=[0x3f7f74,0x2c6478,0x5c9a68,0x234f74],STRAW=[0xe8c04c,0xd6a236,0xf5db78,0xb98a34];
const NIGHT=[0x1a3a7c,0x24509a,0x16306a,0x3468b2,0x4d86c4],DAWN=[0xf4c65a,0xf0a85a,0xf6dc92,0xe88a62,0x9fc4c0];
const cA=new T.Color(),cB=new T.Color(),blend=(a,b,k)=>cA.setHex(a).lerp(cB.setHex(b),sat(k)).getHex();

// A fleck of paint: blunt where it was cut off, pointed where it dried.
function fleck(w,h){const g=new T.BufferGeometry(),p=[[-.5,.1],[-.34,.46],[.05,.5],[.5,.06],[.12,-.42],[-.3,-.5]];g.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(([x,y])=>[x*w,y*h,0]),3));g.setIndex([0,2,1,0,3,2,0,4,3,0,5,4]);return g}

export function makeMemory(id,{hero,shine,shadow,people=null,check=0,reduced=false,quality=1,ready=()=>{}}){
  const L=levels[id],scene=new T.Scene();scene.name='Memory';scene.userData.steady=true;const {shared,paint,wash}=makeStudio();
  const swings=[],walkers=[];const base=paint(),heaven=paint(0,true),breath=paint(.05),drift=paint(.16,true),live=[],turning=[],lifts=[],lamps=[],oil=studies();let w=begin(id,check),t=0,left=0,pressing=false,acting=false;
  const add=(S,m=base,parent=scene)=>{const g=S.mesh(m);parent.add(g);return g};
  const slab=(w0,h,x,y,z,color)=>{const m=new T.Mesh(new T.PlaneGeometry(w0,h),wash(color));m.position.set(x,y,z);scene.add(m);return m};
  // Colour under the colour, so that no gap is ever a hole.
  const under0=(g,x0,x1,y0,y1,z,cols)=>{const n=cols.length-1,q=new T.PlaneGeometry(x1-x0,y1-y0,1,n),c=[];for(let i=0;i<=n;i++){cA.setHex(cols[n-i]);c.push(...cA.toArray(),...cA.toArray())}q.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Mesh(q,wash());m.position.set((x0+x1)/2,(y0+y1)/2,z);g.add(m);return m};
  // ——— pieces used in all three
  const layers=[];// far things that travel along, a little slower than we do
  function far(k,build){const g=new T.Group();scene.add(g);layers.push([g,k]);build(g);return g}
  // A block of ground: a top that can be walked on, a front that runs down
  // into the dark, and a torn lower edge.
  function block(S,x0,x1,y,{top,front,depth=4,tuft,edge,island}){
    const r=S.r,W=x1-x0;
    for(let z=-1.5;z<1.05;z+=.34)for(let x=x0-.1+r()*.5;x<x1-.1;x+=.62+r()*.3){const l=min(.95,x1-x+.12);S.add([[x,y+.004*r(),z],[x+l*.5,y+.012,z+.05*(r()-.5)],[x+l,y+.004,z]],.42,top[floor(r()*top.length)],{lay:true,vary:.12})}
    // the lip that catches the light
    for(let x=x0-.08;x<x1;x+=.5+r()*.35){const l=min(.85,x1-x+.1);S.add([[x,y-.05,1.06],[x+l*.5,y-.03+.03*r(),1.08],[x+l,y-.055,1.06]],.17,(edge||top)[floor(r()*(edge||top).length)],{vary:.1})}
    S.fill({x0:x0+.05,x1:x1-.05,y0:y-depth,y1:y-.12,z:1,step:.46,len:.95,w:.3,color:(X,Y,q)=>{const k0=island?max(.12,sqrt(max(0,1-(2*(X-(x0+x1)/2)/W)**2))):1,d=(y-Y)/(depth*k0);if(d>1.05)return null;if(q()<(d-.62)*2.2)return null;return front[min(front.length-1,floor((d*.9+q()*.35)*front.length))]},angle:(X,Y)=>island?-.75*(X-(x0+x1)/2)/W*(y-Y):.12*sin(X*.8)+(Y<y-depth*.55?PI/2*.8:0)});
    if(!island)for(const e of [x0+.02,x1-.02])for(let q=0;q<depth*.8;q+=.42)S.dab(e,y-.25-q,1.0-r()*.2,.62,.24,PI/2+(r()-.5)*.4,front[min(front.length-1,floor(q/depth*front.length))]);
    tuft?.(S,x0,x1,y);
  }
  const backing=(x0,x1,y,depth,color)=>slab(x1-x0-.12,depth*.72,(x0+x1)/2,y-depth*.36-.04,.9,color);
  function plank(S,W,cols,{h=.22,rope=false}={}){
    const r=S.r;for(let z=-.95;z<.95;z+=.27)S.add([[-W/2+.03*r(),0,z],[0,.012,z+.02],[W/2-.03*r(),0,z]],.33,cols[floor(r()*cols.length)],{lay:true,vary:.16});
    for(let y=0;y<h;y+=.085)S.add([[-W/2,-.035-y,.96],[-W/6,-.03-y,.98],[W/6,-.04-y,.98],[W/2,-.035-y,.96]],.13,cols[floor((y/h*.8+r()*.2)*cols.length)],{vary:.14});
    if(rope)for(const s of [-1,1])S.add([[s*W*.42,0,.2],[s*W*.36,1.2,.1],[s*W*.12,2.5,0]],.07,0x8b6a3a);
  }
  // Somebody small, in ten strokes. bent: at work with a pick.
  function man(S,x,y,z,f,k,B,bent=0,lamp=0){
    if(bent){const A=new Strokes(40+x|0,999),o={vary:.12,taper:.25},Q=(a,b)=>[f*(a-.2)*k,(b-1.22)*k,S.r()*.03];A.add([Q(.2,1.24),Q(.5,1.2),Q(.74,1.52)],.12*k,B[1],o).add([Q(.18,1.2),Q(.46,1.04),Q(.8,1.42)],.11*k,B[0],o).line(Q(.58,1.2),Q(1,1.86),.06*k,0x9a7644).add([Q(.74,2),Q(1.02,1.88),Q(1.18,1.6)],.07*k,0x9fb0cc);const g=add(A);g.position.set(x+f*.2*k,y+1.22*k,z+.06);swings.push([g,f,x])}const P=(a,b)=>[x+f*a*k,y+b*k,z+S.r()*.03],o={vary:.12,taper:.25};
    S.add([P(-.24,0),P(-.2,.4),P(-.12,.78)],.17*k,B[2],o).add([P(.2,0),P(.17,.42),P(-.02,.78)],.17*k,B[1],o);
    for(const q of [-.09,0,.09])S.add([P(-.1+q,.7),P(-.04+q+bent*.06,1.05),P(q+bent*.24,1.36-bent*.04)],.19*k,B[q>0?1:q<0?2:0],o);
    S.dab(x+f*(.02+bent*.34)*k,y+(1.52-bent*.05)*k,z+.05,.24*k,.22*k,.4,0xc99a74).dab(x+f*(bent*.34)*k,y+(1.64-bent*.05)*k,z+.07,.32*k,.11*k,f*-.2,0x3a3450);
    if(!bent)S.add([P(.02,1.26),P(.12,1),P(.26,.84)],.11*k,B[1],o);
    if(lamp)S.dab(x+f*.3*k,y+.68*k,z+.1,.13,.12,0,0xffe08a,{glow:2.6})}
  // ——— things that move, appear and fade
  function item(i,draw){const S=new Strokes(31+i*7,999),m=paint();draw(S);const g=new T.Group(),mesh=S.mesh(m);g.add(mesh);scene.add(g);const q=L.plats[i];const [x,y]=where(q,0);g.position.set(x,y,0);m.uniforms.span.value.set(-q.w/2,q.w);const o={i,q,g,m,k:solid(w,i)?1:0,dip:0};live.push(o);return o}
  const say=new Map(),api0={};
  let boy=null,folk=null,him=null,hands=null;
  if(L.twin||L.boy){const own=studies();api0.lit=own;folk=makeTownsfolk(scene,{colliders:[],height:()=>boyY},own,{only:[boyDef],lazy:false});boy=folk.people[0];boy.puppet={x:2,z:-.1,yaw:PI/2,speed:0}}
  let boyY=0;
  // Figures are lit, the paint is not: warm from the lamp, cool from the sky.
  const airy=new T.HemisphereLight(0xffefd7,0x8996be,1.7),key=new T.DirectionalLight(0xffdfae,2.1),back0=new T.DirectionalLight(0xbcd8ff,1.7),glow0=new T.PointLight(0xffb04a,0,7,1.5);key.position.set(9,9,14);back0.position.set(-8,10,-9);scene.add(airy,key,back0,glow0);
  // Things that hang, stand and grow, and notice when somebody runs past.
  const loose=[],q0=(a,b)=>{const x=sin(floor(a*1.1)*12.9+floor(b*.9)*78.2)*43758.5;return x-floor(x)};let candle=null;
  function sway(x,y,z,build,{give=1,hang=false,stiff=38}={}){const S=new Strokes(700+loose.length,999);build(S);const g=add(S);g.position.set(x,y,z);loose.push({g,x,y:hang?y-3.4:y,give,hang,stiff,a:0,v:0});return g}
  ({coal,chairs,sky})[id]();
  // It begins as linen. How far the paint has come is counted from whoever stands in it.
  const backdrop=scene.background,flat=[];let born=reduced?99:0,veil=reduced?1:0;if(!reduced){scene.background=new T.Color(linen);shared.birth.value.set(w.p.x,w.p.y+1,.6)}
  // Somewhere to begin again: a light that somebody has to get to first.
  const beacons=L.checks.slice(1).map(([x,y],n)=>{
    const g=new T.Group(),S=new Strokes(400+n,999),F=new Strokes(440+n,999),m=paint(),C=id==='coal'?[0x4a3224,0x7c5630,0xa87a3c]:id==='chairs'?[0x1c2f62,0x33508e,0x5a7ab4]:[0x2f6a74,0x5c9a68,0x8abf8a],out=id==='coal'&&x>80;
    if(id==='sky'){for(let k=0;k<3;k++)S.add([[k*.03,0,0],[.10+k*.03,.7,0],[-.02+k*.02,1.45,0]],.07,C[k],{taper:.6});F.star(0,1.62,.04,.42,[0xfff6cc,0xffdc6a,0xf6b840],{glow:1.5,density:1.1})}
    else{for(let k=0;k<3;k++)S.line([k*.05,-.05,0],[k*.05+.03,1.95,0],.09,C[k],{n:6,wobble:.03});for(let k=0;k<2;k++)S.line([.02,1.9-k*.05,.03],[.52,1.82-k*.05,.03],.075,C[k+1],{n:4});S.line([.46,1.8,.04],[.46,1.62,.04],.03,C[2]);
      for(const s of [-1,1])S.line([.46+s*.13,1.60,.05],[.46+s*.10,1.24,.05],.045,C[0]);S.add([[.31,1.6,.06],[.46,1.70,.06],[.61,1.6,.06]],.075,C[1]);S.line([.34,1.23,.06],[.58,1.23,.06],.065,C[2]);
      for(let k=0;k<6;k++)F.dab(.46+(F.r()-.5)*.05,1.33+k*.045,.07,.17,.10,PI/2+(F.r()-.5)*.5,[0xfff0b0,0xffd25a,0xffa92e][k%3],{glow:2.2})}
    g.add(S.mesh(base),F.mesh(m));g.position.set(x-(id==='sky'?0:.55),y,out?-1.15:-1.2);scene.add(g);const h=shine(g,id==='sky'?0:.46,id==='sky'?1.62:1.42,.12,2.6,id==='sky'?0xffe48a:0xffbe4c);return {i:n+1,x,m,h,k:0}});
  // Firedamp: cold wisps out of the rock. They light up when a flame comes near.
  const damp=(L.gas||[]).map((q,n)=>{const wide=q.x1-q.x0,wisps=[],puffs=[];
    for(let i=0;i<7;i++){const S=new Strokes(500+n*20+i,999),m=paint(.03),x=q.x0+.25+(i+.3*S.r())/7*(wide-.3),h=1.5+1.1*S.r(),d=i%2?1:-1;S.add(Array.from({length:12},(_,j)=>{const v=j/11;return [d*.24*v*sin(v*7.5+i),v*h,0]}),.085+.05*S.r(),[0x5fa8b4,0x6f9fc8,0x86bfae][i%3],{glow:.35,taper:.95});const g=S.mesh(m);g.position.set(x,q.y0+.66,-.95+1.8*S.r());scene.add(g);m.uniforms.heat={value:0};wisps.push({g,m,x,at:i*.61})}
    for(let i=0;i<6;i++){const g=shine(scene,q.x0+(i+.5)/6*wide,q.y0+1.1+.5*(i%3),-.4+.5*(i%2),1.9,0x6fb8d8);g.material.opacity=0;puffs.push(g)}
    return {q,wisps,puffs}});

  // ═══ The black country: a gallery in the coal, a cage, and snow at the top.
  function coal(){
    scene.background=new T.Color(0x0b0f1b);shared.mist.value.set(0x0d1322);shared.warm.value.set(1,.60,.20);
    const wallEnd=79,floorAt=x=>x<20?0:x<50?(x-20)*.1:x<68?3+(x-50)*.09:4.6,W=new Strokes(3,13);
    // The seam behind everything: layers of coal between layers of stone.
    W.fill({x0:-16,x1:wallEnd,y0:-5,y1:14,z:-2.6,step:.72,len:1.35,w:.42,depth:.35,color:(x,y,r)=>{if(x>wallEnd-3+2.2*sin(y*1.7)+r())return null;const s=sin(y*1.35+.45*sin(x*.19)+x*.045);return s>.55?[0x6b4a30,0x7d5836,0x59402e][floor(r()*3)]:s>.25?0x46485a:COAL[floor(r()*5)]},angle:(x,y)=>.10*sin(x*.19)+.045+.5*sin(x*.6+y*.8)*.3});
    // Splinters that answer the lamp.
    for(let i=0;i<90;i++)W.dab(-10+W.r()*86,-2+W.r()*13,-2.2,.3+.3*W.r(),.05,.1+.3*W.r(),[0x7f9cc0,0x8aa4c8,0xa89468][i%3]);
    // Roof and rubble.
    for(let x=-12;x<wallEnd-3;x+=.8){const y=floorAt(x)+5.6+.5*sin(x*.7);for(let k=0;k<4;k++)W.dab(x+W.r()*.6,y+k*.42+W.r()*.3,-1.9+k*.7,1.3,.5,-.1+.4*(W.r()-.5),COAL[k%5])}
    // Props: two posts and a lintel, never quite straight.
    for(let x=-5;x<wallEnd-6;x+=7.6){const y=floorAt(x),h=5.1,b=.12*sin(x);for(const s of [-1.25,1.25])for(let k=0;k<5;k++)W.line([x+s+b+(k-2)*.08,y-.6,-1.75+.02*k],[x+s*.9+(k-2)*.075,y+h,-1.75+.02*k],.125,[0x3e2a22,0x6e4a2a,0x9c6e34,0x7c5630,0x4a3228][k],{n:7,wobble:.09});for(let k=0;k<4;k++)W.line([x-1.7,y+h+k*.1,-1.7],[x+1.7,y+h+.12+k*.1,-1.7],.14,[0x4a3224,0x7c5630,0xa87a3c,0x6e4a2a][k],{n:7,wobble:.08})}
    // Men at work further in, no more than a bent back and a flame.
    for(const [x,f] of [[16,1],[31,-1],[56,1],[71.5,-1]]){const y=floorAt(x),B=[0x6a7cac,0x8494c0,0x4c5c8c];man(W,x,y,-2.05,f,1.12,B,1);W.dab(x+f*.42,y+1.66,-1.95,.13,.11,0,0xffe7a0,{glow:3});const g=shine(scene,x+f*.42,y+1.66,-1.8,1.5,0xffb84a);g.material.opacity=.42;lamps.push([g,.42,x])}
    add(W);slab(wallEnd+11,26,(wallEnd-25)/2,4,-3.1,0x10141f);
    // Up above: winter, first light, the heaps and the towns people.
    far(.86,g=>{const S=new Strokes(5,60);S.fill({x0:-60,x1:95,y0:-26,y1:52,z:0,step:2.5,len:4.6,w:1.45,depth:.6,color:(x,y,r)=>{const h=(y+6+3*sin(x*.05))/40;return h<.02?0xf2b45c:h<.13?[0xf6c56c,0xee9f58,0xf3d692][floor(r()*3)]:h<.3?[0xe2a878,0xc99a94,0xdcc3a0][floor(r()*3)]:h<.55?[0x9a9cb8,0x7f92ba,0xb3aebc][floor(r()*3)]:[0x5c78ac,0x47659c,0x6f8abc][floor(r()*3)]},angle:(x,y)=>.35*sin(x*.07+y*.09)+.2*sin(y*.21)});
      S.whirl(16,20,.8,11,[0x8b9cc4,0xc8c2c8,0x6a86b8,0xe8c79c],{turns:2,density:.55});S.whirl(-20,26,.8,8,[0x7f98c4,0xd6cdc4,0x5b78ac],{turns:2,dir:-1,density:.55});S.star(27,7,.9,8,[0xfff6c8,0xffd870,0xf8b450,0xf0985a],{glow:.7});under0(g,-75,110,-30,58,-.6,[0xd99a5c,0xe0a868,0xb8949a,0x8790b4,0x4f6ca4,0x3f5c98]);g.add(S.mesh(heaven));g.position.set(0,3,-62)});
    far(.5,g=>{const S=new Strokes(6,60);// slag heaps and chimneys
      for(const [x,h,b,c] of [[12,13,15,0x5d6088],[38,17,19,0x4c5380],[64,11,14,0x666a94],[88,15,18,0x505884],[-14,12,15,0x5a6090]])S.fill({x0:x-b,x1:x+b,y0:-6,y1:h,step:1,len:1.9,w:.62,inside:(X,Y)=>Y<h*(1-abs(X-x)/b),color:(X,Y,r)=>X>x+1?(r()<.4?0xb48f98:0x8d86a4):r()<.25&&Y>h*.55?0xc9cfe0:c,angle:X=>X<x?.85:-.85});
      for(const [x,h] of [[25,12],[29,9.5],[73,13]]){for(let k=0;k<5;k++)S.line([x+k*.24,-3,1],[x+.1+k*.2,h,1],.3,[0x6a3a34,0x8a4a3a,0x532f36][k%3],{n:5});for(let k=0;k<16;k++)S.dab(x+.4+k*.8+sin(k)*.4,h+.8+k*.42,1,1.5+k*.11,.5+k*.03,.5+.6*sin(k*1.3),[0xb9b4c6,0xe2c9b4,0x8f94b4][k%3],{bow:.6})}
      g.add(S.mesh(base));g.position.set(36,-2,-26)});
    far(.12,g=>{const S=new Strokes(8,40),up=x=>1.2+min(3.6,max(0,(x-88)*.085));// a row of cottages, one lit window each
      S.fill({x0:76,x1:168,y0:-9,y1:10,z:-.6,step:.95,len:1.7,w:.5,color:(x,y,r)=>y>4.6+up(x)+.6*sin(x*.3)?null:SNOW[floor(r()*4)],angle:x=>.1*sin(x*.4)});
      for(let i=0;i<9;i++){const x=84+i*8.6+sin(i*3)*1.4,y=5+up(x)+.5*sin(i*2),W0=4.4,h=2.5;S.fill({x0:x,x1:x+W0,y0:y-.4,y1:y+h,z:.1,step:.5,len:.85,w:.34,color:[0x7c5a5c,0x94685c,0x6a5064]});S.fill({x0:x-.4,x1:x+W0+.4,y0:y+h,y1:y+h+1.6,z:.2,step:.5,len:1,w:.36,inside:(X,Y)=>Y-y-h<1.6*(1-abs(X-x-W0/2)/(W0/2+.45)),color:SNOW,angle:X=>X<x+W0/2?.6:-.6});for(let k=0;k<4;k++)S.dab(x+1.1,y+.95+k*.16,.3,.62,.2,0,0xffd36a,{glow:1.1});S.line([x+3.2,y-.3,.3],[x+3.2,y+1.4,.3],.55,0x3c3450)}
      // people on their way down, in the snow, each with a lamp
      for(let i=0;i<13;i++){const x=88+i*4.1+sin(i*5)*.8,y=5.9+up(x)+.2*sin(i),B=[0x2f3a62,0x46405c,0x274a66][i%3];const M=new Strokes(200+i,999);man(M,0,0,1.2,1,1.02,[B,0x5a6090,0x2a2f52],0,1);const q=M.mesh(base);q.position.set(x,y,0);g.add(q);walkers.push([q,x,i,x=>5.05+up(x)+.35*sin(x*.3)])}
      g.add(S.mesh(base));g.position.set(0,0,-10)});
    // Where one walks.
    const S=new Strokes(11,13);L.plats.forEach((q,i)=>{const x0=q.x-q.w/2,x1=q.x+q.w/2,out=q.x>80;
      if(q.kind==='solid'){block(S,x0,x1,q.y,out?{top:SNOW,front:[0x8794b8,0x55608c,0x3c456c,0x2c3354],edge:[0xf6f2e6,0xdfe8f2],depth:5}:{top:[0x54505a,0x6a5a50,0x44485c,0x7a6248],front:[0x3a3d50,0x2b3044,0x1d2233,0x141825],edge:[0x9a7a50,0x7c6a5c,0xb08a54],depth:5});backing(x0,x1,q.y,5,out?0x353e60:0x151a28);
        if(!out)for(let x=x0+.2;x<x1-.6;x+=.75)S.add([[x,q.y+.02,-.9],[x+.04,q.y+.03,.2],[x,q.y+.02,.75]],.1,0x6d4a2c,{lay:false})}
      else item(i,Q=>{if(q.kind==='lit')plank(Q,q.w,[0xf2b23c,0xffd467,0xd98a24,0xb8681c]);else if(q.kind==='dim')plank(Q,q.w,[0x5f9be0,0x86bdf0,0x3a6fc0,0x284f98]);else{plank(Q,q.w,WOOD,{h:.3});if(q.ay)for(const s of [-1,1]){Q.line([s*q.w*.46,0,-.9],[s*q.w*.46,2.6,-.9],.09,0x6f7488);Q.line([s*q.w*.46,2.6,-.9],[0,3.1,-.9],.09,0x6f7488);Q.line([0,3.1,-.9],[0,16,-.9],.05,0x9a9cae,{n:6})}else{for(const s of [-1,1]){for(let a=0;a<10;a++){const b=a/10*TAU;Q.dab(s*q.w*.28+.26*cos(b),-.42+.26*sin(b),1.02,.2,.09,b+PI/2,0x565c78)}Q.line([s*q.w*.4,.2,-.5],[s*q.w*.12,2.9,-.5],.06,0x8a8ea4)}}}})});
    add(S);
    // The wire of the coal cart, the headframe over the shaft.
    const F=new Strokes(12,30);F.line([82,11.4,-.5],[101,11.4,-.5],.06,0x4a5272,{n:9,wobble:.12});for(const [a,b] of [[[76.2,6,-2.2],[79.6,19,-2.2]],[[84.8,7,-2.2],[81.2,19,-2.2]],[[77.6,11,-2.2],[83.3,11,-2.2]],[[78.4,14.5,-2.2],[82.4,14.5,-2.2]],[[77.6,11,-2.2],[82.4,14.5,-2.2]],[[83.3,11,-2.2],[78.4,14.5,-2.2]]])for(let k=0;k<3;k++)F.line([a[0]+k*.12,a[1],a[2]+k*.02],[b[0]+k*.12,b[1],b[2]+k*.02],.16,[0x5a3f4a,0x7a5548,0x443650][k],{n:6});
    add(F);const Wh=new Strokes(13,99);for(let a=0;a<26;a++){const b=a/26*TAU;Wh.dab(1.35*cos(b),1.35*sin(b),0,.42,.14,b+PI/2,[0x7a5548,0x443650][a%2])}for(let a=0;a<6;a++)Wh.line([0,0,0],[1.3*cos(a*TAU/6),1.3*sin(a*TAU/6),0],.08,0x5a3f4a);const wheel=add(Wh);wheel.position.set(80.4,19.4,-2.1);turning.push([wheel,.55]);
    // Chains from the roof, with what somebody hung there and forgot.
    for(const [x,kind] of [[10.2,0],[25.4,1],[41,0],[48.4,2],[63.6,1]])sway(x,floorAt(x)+5.15,-1.15,S=>{const l=1.5+.25*sin(x);for(let k=0;k<9;k++)S.dab(.02*(k%2),-k*l/9-.08,0,.15,.075,k%2?PI/2:PI/2+.35,k%2?0x6a7088:0x3f465e);
      if(kind===0){S.add([[0,-l,0],[.10,-l-.18,0],[-.02,-l-.30,0],[-.12,-l-.17,0]],.06,0x8a90a8)}
      else if(kind===1){for(let k=0;k<5;k++)S.line([-.19+.02*k,-l-.18-.075*k,.03],[.19-.02*k,-l-.18-.075*k,.03],.10,[0x8a5a2e,0x5c3f2c,0xa8733a][k%3],{n:3});S.add([[-.18,-l-.16,.02],[0,-l+.02,.02],[.18,-l-.16,.02]],.035,0x9aa0b4)}
      else{S.line([-.36,-l-.05,0],[.36,-l-.12,0],.07,0x9a7644);S.add([[.20,-l-.02,.02],[.38,-l-.12,.02],[.33,-l-.36,.02]],.07,0x9fb0cc)}},{hang:true,stiff:13,give:.8});
    // Things that stood closer than one noticed.
    const N=new Strokes(14,20);for(const x of [6,22.5,38,57,74])for(let k=0;k<16;k++)N.dab(x+(N.r()-.5)*3.2,floorAt(x)-2.7+N.r()*1.1,2.2+N.r()*.6,.8,.42,N.r()*1.2-.6,COAL[k%5]);
    for(const x of [104,122,141])for(let k=0;k<26;k++)N.dab(x+(N.r()-.5)*4,(x>120?9:6)-.6+N.r()*.9,2.2+N.r()*.5,.9,.36,(N.r()-.5)*.5,SNOW[k%4]);add(N);
  }

  // ═══ The yellow house: a street at night, and somebody small on the roofs.
  function chairs(){
    scene.background=new T.Color(0x142a5e);shared.mist.value.set(0x1f4488);
    far(.88,g=>{const S=new Strokes(5,60);S.fill({x0:-62,x1:86,y0:-20,y1:56,step:2.4,len:4.4,w:1.4,depth:.6,color:(x,y,r)=>y<2+2*sin(x*.1)?[0x3f78b4,0x5b93bd,0x3a6aa8][floor(r()*3)]:COBALT[floor(r()*4)],angle:(x,y)=>.5*sin(x*.06+y*.05)+.5*sin(y*.13)});
      for(const [x,y,R] of [[-40,26,4],[-26,38,3],[-12,22,3.4],[2,34,4.6],[16,24,3],[30,38,3.8],[42,20,4.2],[54,33,3],[68,25,4],[-52,40,3]])S.star(x,y,1,R,[0xfff3b8,0xf8d866,0xb7d2b0,0x6fa4cc],{glow:.75});under0(g,-75,100,-26,62,-.6,[0x2f6098,0x2a5aa0,0x1f468c,0x1a3a7a]);g.add(S.mesh(heaven));g.position.set(0,0,-60)});
    const Wt=new Strokes(19,16);Wt.fill({x0:-14,x1:134,y0:-7,y1:-.9,z:-2.2,step:.62,len:1.5,w:.27,depth:.3,color:(x,y,r)=>{const g=[11.5,25.4,45,56.5,75,92,107.5].some(a=>abs(x-a-.4*sin(y*3))<.55+.12*(-y));return g&&r()<.6?[0xf0b840,0xffd970,0xc98a3c][floor(r()*3)]:[0x1c3f86,0x2a5aa4,0x173268,0x3f78b4][floor(r()*4)]},angle:x=>.08*sin(x)});add(Wt,breath);slab(170,8,55,-4.6,-2.6,0x173064);
    far(.55,g=>{const S=new Strokes(6,60);for(let i=0;i<15;i++){const x=-34+i*8.4,h=9+3.5*sin(i*2.4),b=6.4;S.fill({x0:x,x1:x+b,y0:-6,y1:h,step:1.05,len:1.7,w:.6,color:[0x3c5a94,0x4a6a9c,0x31508a,0x5a7a9c],angle:()=>PI/2});S.fill({x0:x-.5,x1:x+b+.5,y0:h,y1:h+2.4,z:.2,step:.9,len:1.7,w:.55,inside:(X,Y)=>Y-h<2.4*(1-abs(X-x-b/2)/(b/2+.6)),color:[0x6a4a78,0x85526e,0x54427a],angle:X=>X<x+b/2?.55:-.55});for(let k=0;k<4;k++){const X=x+1.2+(k%2)*2.8,Y=h-2.4-floor(k/2)*2.8;if(sin(i*7+k*3)>-.1)for(let j=0;j<4;j++)S.dab(X,Y+j*.24,.4,.85,.28,0,0xf6cf62,{glow:.8})}}
      for(let k=0;k<26;k++)S.dab(33+(k%4)*.55,2+k*.66,.5,1.3,.55,PI/2,[0x4a5a94,0x65709c][k%2]);g.add(S.mesh(base));g.position.set(14,-1,-24)});
    const H=new Strokes(9,12),r=H.r,posts=[[11.5,0],[25.4,0],[45,0],[56.5,0],[75,2.9],[108.1,2.6]],U=new Strokes(10,12),K=new Strokes(18,12),lit=(x,y)=>{let k=0;for(const [a,b] of posts)k=max(k,exp(-((x-a)**2+(y-b-3.1)**2*1.3)/13));return k};
    // Façades hold up the lane on the roofs.
    L.plats.filter(q=>q.lane==='b').forEach((q,n)=>{let x0=q.x-q.w/2,x1=q.x+q.w/2;const y=q.y;
      block(U,x0,x1,y,{top:TILE,front:[0xa8452f,0x8a3a34],edge:[0xf0a060,0xd87440],depth:.55});
      for(let X=x0+.1;X<x1;X+=.42)U.dab(X,y-.18,1.1,.34,.3,-PI/2+.1*(r()-.5),TILE[floor(r()*4)]);
      const g0=x=>x>66?2.9:0;let a=x0+.25;for(let n0=0;a<x1-1.2;n0++){const b=min(x1-.25,a+5.4+1.8*sin(a)),c0=(a+b)/2,Y=c0>98?2.6:c0>84?-1.1:g0(c0),pink=floor(a*.31)%4===3,cols=pink?[0xd98a78,0xe8a488,0xc87468]:floor(a*.31)%4===1?[0xe9d9a4,0xdcc688,0xf4e8c0]:YELLOW;
        H.fill({x0:a,x1:b,y0:Y-.2,y1:y-.35,z:-1.75,step:.55,len:1,w:.4,color:(X,Y2,q)=>blend(blend(cols[floor(q()*cols.length)],q()<(X>98?.8:.45)?0x3f4a94:0x8a7444,X>98?.74:.58),cols[floor(q()*cols.length)],lit(X,Y2)*1.15),angle:()=>PI/2+.1*sin(a),vary:.12});slab(b-a,y-Y,(a+b)/2,(y+Y)/2-.1,-1.95,pink?0x6a4a62:0x6a5a4c);
        const W0=b-a,door=a+W0*.24,win=a+W0*.68,dh=min(2.25,(y-Y)*.72,c0>84&&c0<98?1.9:9);
        // door
        for(let k=0;k<6;k++)H.line([door-.5+k*.2,Y,-1.55],[door-.5+k*.2,Y+dh,-1.55],.24,[0x2f7a5e,0x3f936c,0x23624e][k%3]);for(const s of [-.66,.66])H.line([door+s,Y,-1.5],[door+s,Y+dh+.1,-1.5],.12,0xf4e2ae);H.line([door-.7,Y+dh+.1,-1.5],[door+.7,Y+dh+.1,-1.5],.14,0xf4e2ae);
        // window with its lamp, two shutters
        const wy=Y+(y-Y)*.36,wh=min(1.4,(y-Y)*.36);for(let k=0;k<6;k++)H.line([win-.42,wy+k*wh/6+.08,-1.55],[win+.42,wy+k*wh/6+.08,-1.55],wh/5,[0xffe08a,0xffc94e,0xfff0b8][k%3],{glow:.55});H.line([win,wy,-1.5],[win,wy+wh,-1.5],.07,0x6a4a2a);H.line([win-.45,wy+wh*.55,-1.5],[win+.45,wy+wh*.55,-1.5],.06,0x6a4a2a);
        for(const s of [-1,1])for(let k=0;k<6;k++)H.line([win+s*.52,wy+k*wh/6+.1,-1.48],[win+s*.98,wy+k*wh/6+.1+s*.02,-1.46],wh/6,[0x2f8a6a,0x48a57c,0x256c58][k%3]);
        for(let k=0;k<12;k++){H.dab(win-.55+k*.1,wy-.06+.12*r(),-1.38,.24,.12,r()*3,k%3?0x3f8a4a:0xe85a3a)}
        a=b+.12}
      // chimneys, pots and a cat's walk behind him
      for(let X=x0+2.4;X<x1-1.5;X+=6.7+r()*2){for(let k=0;k<5;k++)U.line([X+k*.17,y,-1.3],[X+k*.17,y+1.35,-1.3],.2,TILE[k%4]);for(let k=0;k<16;k++)K.dab(X+.35+.12*k+.01*k*k,y+1.6+k*.3,-1.4,.5+.07*k,.2+.02*k,.8+.7*sin(k),[0x8fb0d8,0xc8d4de,0x6a90c4][k%3],{bow:.7})}
    });
    L.plats.filter(q=>q.lane==='a'&&q.kind==='solid'&&!q.chair).forEach(q=>{const x0=q.x-q.w/2,x1=q.x+q.w/2;block(H,x0,x1,q.y,{top:[0xb9925c,0x9a86a0,0xd0a866,0x7a78a8],front:[0x6a6498,0x4a5288,0x2f4078,0x1f3266],edge:[0xe6c070,0xcaa0a0],depth:4.6});backing(x0,x1,q.y,4.6,0x25386e)});
    // Sunflowers along the walls.
    const flower=(S,x,y,z,h,R)=>{S.add([[x,y,z],[x+.1*sin(x*3),y+h*.5,z],[x+.05,y+h,z]],.08*R*4,0x4f8a3a);for(const s of [-1,1])S.add([[x,y+h*.45,z],[x+s*.2,y+h*.58,z+.02],[x+s*.42,y+h*.5,z]],.18,0x6aa348);const n=15;for(let k=0;k<n;k++){const a=k/n*TAU;S.dab(x+.05+R*.78*cos(a),y+h+R*.78*sin(a),z+.05,R*.8,R*.34,a,[0xf6c02c,0xffdc58,0xe89a1c][k%3],{glow:.12})}for(let k=0;k<8;k++)S.dab(x+.05+(S.r()-.5)*R*.6,y+h+(S.r()-.5)*R*.6,z+.09,R*.4,R*.22,S.r()*3,[0x7a4a1c,0x5a3414,0x9a6a24][k%3])};
    for(const [x,g] of [[4.2,0],[5,0],[20.3,0],[21,0],[33.4,0],[51.5,0],[52.4,0],[53.1,0],[59.6,0],[60.3,0],[70.4,2.9],[71.1,2.9],[100.4,2.6],[112.4,2.6],[113,2.6]]){sway(x,g+.35,-1.05,S=>flower(S,0,0,0,1.1+.3*sin(x*5),.27),{give:.8});for(let k=0;k<5;k++)H.line([x-.22+.02*k,g+.04+k*.09,-1],[x+.26-.02*k,g+.04+k*.09,-1],.12,TILE[k%4])}
    // Lamps with a sky of their own.
    for(const [x,g] of posts){H.line([x,g,-.9],[x+.04,g+3.1,-.9],.1,0x24386a,{n:6});H.star(x+.04,g+3.35,-.85,.95,[0xffe9a0,0xffd35a,0xf0a63a,0xc89a5a],{glow:.8,density:.8,core:0xffe28a});const q=shine(scene,x+.04,g+3.35,-.7,4.6,0xffc24a);lamps.push([q,x>100?.26:.36,x])}
    // Tables outside the café.
    for(const x of [18.6,22.8]){for(let k=0;k<4;k++)H.add([[x-.55,.78,-.75+k*.12],[x,.8,-.75+k*.12],[x+.55,.78,-.75+k*.12]],.16,0xf2ead2,{lay:true});for(const q of [-.3,0,.3])H.line([x+q*.4,.76,-.5],[x+q,.02,-.5],.09,0x5a3f34)}
    // chairs you could climb: his, and mine, and his, and mine
    L.plats.forEach((q,i)=>{if(q.chair){const mine=i%2===0,C=mine?STRAW:[0x9a4a34,0xb8603c,0x7a3a34,0xc97a48],x=q.x,y=q.y,b=-3.2;
        for(let z=-.9;z<.9;z+=.2)H.add([[x-.82,y,z],[x,y+.015,z],[x+.82,y,z]],.24,mine?[0xd9b45a,0xc49a44,0xecd084][floor(r()*3)]:[0x6a8a5a,0x88a468,0x54744c][floor(r()*3)],{lay:true});
        for(const s of [-1,1])for(const z of [.86,-.9])for(let k=0;k<3;k++)H.line([x+s*.74+k*.055,b,z],[x+s*.74+k*.055,y+(z<0?1.75:.0),z],.09,C[k],{n:7,wobble:.04});
        for(let k=0;k<3;k++){H.line([x-.8,y-.08-k*.07,.9],[x+.8,y-.07-k*.07,.9],.09,C[k]);H.line([x-.74,y+.62+k*.42,-.92],[x+.8,y+.66+k*.42,-.92],mine?.13:.17,C[(k+1)%4]);H.line([x-.74,y-1.2-k*1.3,.88],[x+.8,y-1.17-k*1.3,.88],.08,C[k])}
        if(!mine){H.line([x+.45,y,-.7],[x+.45,y+.42,-.7],.1,0xf4ecd0);H.dab(x+.45,y+.55,-.68,.22,.11,PI/2,0xffe9a0,{glow:2.4});const g=shine(scene,x+.45,y+.55,-.6,1.7,0xffc24a);lamps.push([g,.5,x])}}
      else if(q.kind==='bounce')item(i,Q=>{const R=q.w*.62;for(let k=0;k<30;k++){const a=k/30*TAU;Q.add([[R*.42*cos(a),.02,R*.38*sin(a)],[R*.78*cos(a),.09,R*.62*sin(a)],[R*1.08*cos(a),.02,R*.86*sin(a)]],.3,[0xf6c02c,0xffdc58,0xe89a1c][k%3],{lay:abs(sin(a))<.75,glow:.2})}for(let k=0;k<26;k++){const a=Q.r()*TAU,d=sqrt(Q.r())*R*.5;Q.add([[d*cos(a)-.12,.05,d*sin(a)*.8],[d*cos(a),.08,d*sin(a)*.8],[d*cos(a)+.12,.05,d*sin(a)*.8]],.16,[0x7a4a1c,0x5a3414,0xa87428][k%3],{lay:true})}for(let k=0;k<5;k++)Q.line([(k-2)*.07,-5,0],[(k-2)*.09,-.05,0],.13,[0x4f8a3a,0x6aa348,0x3a6e34][k%3],{n:7,wobble:.1});for(const s of [-1,1])for(let k=0;k<4;k++)Q.add([[0,-1.5,.1],[s*.5,-1.1-k*.07,.15],[s*1.05,-1.45-k*.05,.1]],.2,[0x5c9a44,0x457e3a][k%2])})});
    // Doors that belong to plates, and the thread between them.
    for(const g of L.walls){const S=new Strokes(77,99),h=g.y1-g.y0,m=paint(),W0=.42;for(let k=0;k<4;k++)S.line([-W0+k*.28,0,.7],[-W0+k*.28,h,.7],.3,[0x2f8a6a,0x48a57c,0x256c58][k%3],{n:6});for(let z=-1.4;z<.8;z+=.3)S.line([-W0-.1,h,z],[W0+.1,h,z],.2,0x5cb88c);for(let k=0;k<3;k++)S.line([-W0-.05,h*(.18+.32*k),.78],[W0,h*(.2+.32*k),.78],.15,0xf2d58a);const n=S.mesh(m),o=new T.Group();o.add(n);o.position.set(g.x,g.y0,g.lane==='b'?-1.35:0);scene.add(o);lifts.push({g,o,k:0,h})}
    for(const q of L.plates){const g=L.walls.find(k=>k.by===q.id),S=new Strokes(55,99),m=paint(),W0=min(3.2,q.x1-q.x0),x=q.x0+W0/2,C=[0x5cc0e8,0x9ae0f4,0x3a94d0];for(let z=-.8;z<.8;z+=.24)S.add([[-W0/2,.09,z],[0,.12,z],[W0/2,.09,z]],.28,C[floor(S.r()*3)],{lay:true,glow:.25});for(let k=0;k<2;k++)S.line([-W0/2,.05-k*.04,.86],[W0/2,.05-k*.04,.86],.1,C[k]);for(let a=0;a<8;a++)S.add([[.12*cos(a*TAU/8),.14,.12*sin(a*TAU/8)],[.3*cos(a*TAU/8),.15,.3*sin(a*TAU/8)],[.45*cos(a*TAU/8),.14,.45*sin(a*TAU/8)]],.1,0xfff0b0,{lay:true,glow:.7});
      const o=new T.Group();o.add(S.mesh(m));o.position.set(x,q.y,q.lane==='b'?-1.35:0);scene.add(o);const R=new Strokes(56,99),m2=paint(),A=[x,q.y-.3],B=[g.x,g.y0+(g.y1-g.y0)*.6];for(let k=0;k<26;k++){const v=k/26,v2=(k+.8)/26,P=v=>[A[0]+(B[0]-A[0])*v,A[1]+(B[1]-A[1])*v-1.1*sin(PI*v)+.12*sin(v*19),1.16];R.add([P(v),P((v+v2)/2),P(v2)],.15,0x7fd4f0,{glow:.35})}add(R,m2);lifts.push({plate:q,o,k:0,m,m2})}
    // At the end of the street: two chairs, a candle and a pipe, nobody there.
    for(const [x,mine] of L.mirror.seats.map((x,i)=>[x,!i])){const y=2.6,C=mine?STRAW:[0x9a4a34,0xb8603c,0x7a3a34,0xc97a48];for(let z=-1.1;z<-.35;z+=.16)H.add([[x-.38,y+.62,z],[x,y+.635,z],[x+.38,y+.62,z]],.18,mine?0xe4c46a:0x7a9a60,{lay:true});for(const s of [-1,1])for(const z of [-.38,-1.1])for(let k=0;k<2;k++)H.line([x+s*.34+k*.05,y,z],[x+s*.34+k*.05,y+(z<-1?1.4:.62),z],.075,C[k]);for(let k=0;k<3;k++)H.line([x-.36,y+.85+k*.2,-1.1],[x+.4,y+.87+k*.2,-1.1],.085,C[k]);if(mine){H.add([[x-.34,y+.68,-.5],[x-.24,y+.67,-.5],[x-.17,y+.72,-.5]],.05,0x6a3a1c)}else{const S=new Strokes(78,999);S.line([0,0,0],[0,.26,0],.07,0xf4ecd0);S.dab(0,.35,.02,.16,.08,PI/2,0xffeaa0,{glow:2.6});candle=add(S);candle.position.set(x,y+.64,-.7);const g=shine(candle,0,.35,.2,1.8,0xffc24a);lamps.push([g,.55,x])}}
    // The street ends in the gable of a yellow house. It can be leaned on.
    {const X=L.mirror.wall+.55,y=2.6,G2=new Strokes(79,30);G2.fill({x0:X+.1,x1:X+13,y0:-4,y1:y+7.4,z:1,step:.46,len:.95,w:.34,color:(a,b,q)=>b<y?[0x6a6498,0x4a5288,0x2f4078][floor(q()*3)]:blend(YELLOW[floor(q()*4)],q()<.6?0x4a5290:0x8a7444,.42+.34*q()),angle:(a,b)=>b<y?.1:PI/2*(q0(a,b)>.4?0:1)});for(let b=y;b<y+7.4;b+=.33)G2.add([[X,b,-1.6],[X+.02,b+.03,-.3],[X,b,1]],.36,[0xa87a4a,0xc08a42,0x8a6a5a][floor(G2.r()*3)],{lay:true});for(let b=y+.2;b<y+7.2;b+=.45)G2.line([X+.03,b,1.03],[X+.05,b+.5,1.03],.16,0xe0bc78,{n:3});slab(13,12,X+6.6,y+1.6,.92,0x7a6448);add(G2)}
    // Where they have to stand: the same blue as every other place in this street that wants a foot on it.
    for(const X of L.mirror.seats){const Q=new Strokes(90+floor(X),999),m=paint();for(let a=0;a<3;a++)for(let k=0;k<9+a*4;k++){const b=k/(9+a*4)*TAU,r1=.18+a*.2;Q.add([0,1,2].map(j=>[r1*1.25*cos(b+j*.22),.06,r1*.9*sin(b+j*.22)]),.17,[0xfff0b0,0x9ae0f4,0x3a94d0][a],{lay:true,glow:a?.3:.7})}m.uniforms.heat={value:0};const o=new T.Group();o.add(Q.mesh(m));o.position.set(X,L.mirror.y,.12);scene.add(o);lifts.push({seat:X,o,m,k:0})}
    add(H);add(U).position.z=-1.35;add(K,drift).position.z=-1.35;
    const N=new Strokes(15,22);for(const x of [-1,14.6,31,47.2,69,85,103]){const g=x>84?1.2:x>66?2:-.7;for(let k=0;k<5;k++)flower(N,x+k*.62,g-1.9+.2*sin(k*2),2.5+.1*k,1.2+.4*sin(k*3+x),.34)}add(N);
  }

  // ═══ Two names: up through the unfinished sky, to a small stone.
  function sky(){
    scene.background=new T.Color(0x16306a);shared.mist.value.set(0x24509a);shared.deep.value.set(26,110);
    far(.9,g=>{const S=new Strokes(5,60);S.fill({x0:-66,x1:92,y0:-34,y1:62,step:2.5,len:4.8,w:1.5,depth:.6,color:(x,y,r)=>y<-8?[0x3a6fa0,0x5c94a8,0x2f6090][floor(r()*3)]:NIGHT[floor(r()*5)],angle:(x,y)=>.75*sin(x*.055+1.2*sin(y*.05))+.35*sin(y*.12)});under0(g,-80,106,-44,74,-.6,[0x2f6596,0x24508f,0x1c3f82,0x16306a,0x142a5e]);g.add(S.mesh(heaven));g.position.set(0,6,-66)});
    // The sky turns by itself, slowly, the way he said it did.
    far(.72,g=>{let n=20;for(const [x,y,R,d,c] of [[0,16,11,1,[0xe8e2b0,0x8fbad8,0x4a86c8,0x2c5cac]],[19,22,7.5,-1,[0xf0e6b4,0x9cc4d8,0x3f78c0]],[42,30,12,1,[0xf4e4a0,0x86b4d8,0x3a72bc,0x2450a0]],[-20,27,7,-1,[0xcfe0d4,0x6fa4d0,0x3466b0]],[62,16,8,-1,[0xe8e4bc,0x7fb0d4,0x3468b4]],[78,34,9,1,[0xf4e8b4,0x7cb0d4,0x2c5cac]]]){const S=new Strokes(n++,999);S.whirl(0,0,0,R,c,{turns:2.4,dir:d,flat:1,density:1.5,glow:.12});S.star(0,0,.05,R*.2,[0xfff2c0,0xf6e08c,0xc8d8c0],{glow:.3});const m=S.mesh(base);m.position.set(x,y,0);g.add(m);turning.push([m,.05*d])}
      const S=new Strokes(33,40);for(const [x,y,R] of [[-32,12,3.2],[-12,36,3.6],[10,6,2.6],[29,12,3.2],[30,40,3],[54,40,3.4],[52,4,2.8],[72,24,2.6],[88,20,3.4],[-6,4,2.4],[90,42,3]])S.star(x,y,.6,R,[0xfff6cc,0xfadf74,0xd9d890,0x8fbfcf],{glow:.9});for(let a=0;a<46;a++){const b=-1.1+a/46*3.6,q=3.1-.5*abs(sin(b));S.dab(84+q*cos(b),50+q*sin(b),.7,1.7,.7,b+PI/2,[0xf8c84a,0xffe488,0xf0a83a][a%3],{glow:.7})}g.add(S.mesh(base));g.position.set(6,0,-40)});
    // Below: the hills, the village, the steeple from another country.
    far(.35,g=>{const S=new Strokes(6,60);S.fill({x0:-50,x1:90,y0:-26,y1:3,step:1.6,len:3,w:.85,color:(x,y,r)=>y>-2+3*sin(x*.11)+1.6*sin(x*.27)?null:[0x2a5c94,0x3f7a9c,0x1f4a80,0x5a94a0][floor(r()*4)],angle:x=>.5*cos(x*.11)});g.add(S.mesh(base));g.position.set(10,-3,-26)});
    far(.2,g=>{const S=new Strokes(7,60);S.fill({x0:-30,x1:62,y0:-22,y1:-6,z:-.4,step:1.1,len:2,w:.6,color:(x,y,r)=>y>-7+.8*sin(x*.2)?null:GRASS[floor(r()*4)],angle:x=>.25*sin(x*.2)});
      for(let i=0;i<14;i++){const x=6+i*2.9+sin(i*4),y=-7.4+.6*sin(i*1.7),b=1.9,h=1.1;S.fill({x0:x,x1:x+b,y0:y,y1:y+h,z:.2,step:.42,len:.7,w:.28,color:[0x3a5a86,0x4d7090,0x2f4c7c]});S.fill({x0:x-.25,x1:x+b+.25,y0:y+h,y1:y+h+1,z:.3,step:.36,len:.75,w:.25,inside:(X,Y)=>Y-y-h<1-abs(X-x-b/2)/(b/2+.3),color:[0x6a4660,0x2f4470,0x8a5a5c],angle:X=>X<x+b/2?.7:-.7});for(let k=0;k<3;k++)S.dab(x+.6+(i%2)*.6,y+.35+k*.14,.4,.42,.16,0,0xffd05a,{glow:1.2})}
      for(let k=0;k<5;k++)S.add([[21.4+k*.2,-6.5,.5],[21.5+k*.16,-3.4,.52],[21.85,.6,.54]],.2,[0x2c4a78,0x4a6c94,0x1f3866][k%3],{taper:.8});S.fill({x0:20.4,x1:24.6,y0:-7,y1:-5,z:.45,step:.4,len:.7,w:.28,color:[0x4a6c94,0x38588a]});g.add(S.mesh(base));g.position.set(-4,0,-14)});
    // The cypress. It is always closer than one thinks.
    const C=new Strokes(8,99);for(let k=0;k<760;k++){const v=(k/760)**1.15,h=v*17.5-3.4,b=(1-v)**.7*1.9*(1+.2*sin(h*1.3)),x=(C.r()*2-1)*b,g=.3*sin(h*1.7+x*3);C.add([[x*1.06,h-.5,-2.7+.0009*k],[x+g*.5,h+.1,-2.7+.0009*k],[x*.84+g,h+.7,-2.7+.0009*k],[x*.6+g*.3,h+1.35,-2.7+.0009*k]],.2+.1*C.r(),[0x16383c,0x1f4a44,0x0f2a38,0x2f5e48,0x4a5a34][k%5],{vary:.2,taper:.85})}add(C,breath).position.set(12.6,0,0);
    const S=new Strokes(11,13),r=S.r,tuft=(Q,x0,x1,y)=>{for(let x=x0;x<x1;x+=.34)Q.add([[x,y-.04,.98+.1*r()],[x+.05,y+.16,1],[x+.16*(r()-.3),y+.3+.16*r(),1.02]],.1,GRASS[floor(r()*4)],{taper:.8});for(let x=x0;x<x1;x+=.5)Q.add([[x,y,-1.45],[x+.05,y+.25,-1.45],[x+.12,y+.5+.2*r(),-1.45]],.13,GRASS[floor(r()*4)],{taper:.8})};
    L.plats.forEach((q,i)=>{const x0=q.x-q.w/2,x1=q.x+q.w/2,end=q.x>130;
      if(q.kind==='solid'){const d=i===0?7:end?6:2.4;block(S,x0,x1,q.y,end||i===0?{top:end?[0xd9b454,0xb8a850,0x8aa860,0xe8cc74]:GRASS,front:end?[0x8a9a58,0x5a8468,0x3a6a74,0x2a5478]:[0x2f6a74,0x265878,0x1c4270,0x16346a],edge:end?[0xf6e08a,0xd9c060]:[0x8abf8a,0x5fa08c],depth:d,tuft}:{top:[0x6fa4d0,0x9cc4d8,0x4a86c8],front:[0x3f78c0,0x2c5cac,0x244f9c],edge:[0xe8e6c0,0xb8d4dc],depth:min(3.6,1.6+q.w*.16),island:true});if(i===0||end)backing(x0,x1,q.y,d,end?0x47705c:0x1f4c70);else S.whirl(q.x,q.y-1.1,.7,min(2.1,q.w*.3),[0xc8dcdc,0x7fb0d8,0x3f78c0],{flat:.5,density:1.3,glow:.1})}
      else item(i,Q=>{
        if(q.kind==='star'){plank(Q,q.w,[0xffe27a,0xfff2b4,0xf6c23c,0xe8a030],{h:.16});Q.star(0,-.2,.6,1.05,[0xfff4c0,0xffe07a,0xe8d88a,0x9cc4c8],{glow:.8})}
        else if(q.kind==='wheel'){plank(Q,q.w,[0xd8e6dc,0xa8cce0,0xf0ecc4,0x7ab0d8],{h:.18});Q.whirl(0,-.42,.8,.72,[0xf0ecc4,0x8fc0dc],{flat:.55,density:2.4,glow:.15})}
        else{const C=q.kind==='last'?[0xffd84a,0xfff0a0,0xf6b030]:[0xf2ecd0,0xfffbe4,0xd8d4b8];for(let z=-.9;z<.9;z+=.22)for(let k=0;k<2;k++)Q.add([[-q.w/2+k*q.w*.45,.0,z],[-q.w/4+k*q.w*.45,.03,z+.03],[q.w*.08+k*q.w*.45,.0,z]],.3,C[floor(Q.r()*3)],{lay:true,glow:q.kind==='last'?.35:.12});Q.add([[-q.w/2,-.04,.95],[-q.w/5,.02,.97],[q.w/4,-.06,.97],[q.w/2,-.02,.95]],.2,C[1],{glow:.2});Q.add([[-q.w*.42,-.2,.95],[0,-.17,.97],[q.w*.38,-.22,.95]],.13,C[2])}})});
    add(S);
    // Long grass at the edge of the picture. It lets one through.
    for(const [x,y] of [[2.6,0],[5.4,0],[8.3,0],[11.2,0],[16.6,0],[19.6,0],[128.2,23.6],[129.7,23.6],[131.1,23.6],[132.3,23.6],[138.6,23.6],[140.2,23.6]])sway(x,y,1.12,S=>{for(let k=0;k<7;k++){const a=(k-3)*.075,h=.42+.34*S.r();S.add([[a,-.05,0],[a+.02,h*.5,.01],[a*1.9+.05,h,.02]],.085,y?[0x9aa84c,0xd9b454,0x6f9a58][k%3]:GRASS[k%4],{taper:.85})}if(floor(x)%2)for(let k=0;k<5;k++){const b=k/5*TAU;S.dab(.12+.085*cos(b),.80+.085*sin(b),.05,.13,.075,b,y?0xe8604a:0xe8e2c0,{glow:.15})}},{give:1.5,stiff:30});
    // The updraft: long curls that keep climbing.
    for(const d of L.drafts)for(let k=0;k<6;k++){const Q=new Strokes(60+k,999);for(let j=0;j<34;j++){const v=j/34;if(Q.r()<.22)continue;const y=v*(d.y1-d.y0)+.5*(Q.r()-.5),a=v*8.4+k*1.05+.7*sin(j*2.1+k*1.7),R=mix(.55,1.75,v**.7)*(1+.16*sin(j*3.7+k));Q.add([0,1,2,3].map(n=>{const b=a+n*.30;return [R*cos(b),y+n*(.20+.08*Q.r()),-.6+.8*sin(b)]}),.075+.10*Q.r()*Q.r(),[0xc4d8dc,0x86b8dc,0xe8dc9c,0x5a94cc,0x9cc8d8][floor(Q.r()*5)],{glow:.07,taper:.7})}const m=paint(),g=new T.Group();g.add(Q.mesh(m));g.position.set((d.x0+d.x1)/2,d.y0,0);scene.add(g);lifts.push({draft:d,o:g,k,m})}
    // Morning. It is painted while nobody helps.
    const M=new Strokes(70,999),dm=paint();M.fill({x0:-70,x1:88,y0:-30,y1:66,step:2.9,len:5.2,w:1.7,depth:.7,color:(x,y,q)=>{const h=(y+10)/60+.05*sin(x*.08);return h<.12?[0xf8c856,0xf4a452,0xfae08a][floor(q()*3)]:h<.38?DAWN[floor(q()*5)]:h<.66?[0xf0d8a8,0xa8ccd0,0xe8b48c][floor(q()*3)]:[0x86b4d4,0xa8cce0,0x6a9ccc][floor(q()*3)]},angle:(x,y)=>.6*sin(x*.06+y*.04)});M.star(30,14,1.5,19,[0xfffbe0,0xfff0a0,0xffdc64,0xffc64a,0xf8ac4c],{glow:.6,density:.62});
    dm.uniforms.span.value.set(-70,158);dm.uniforms.reveal.value=0;const day=far(.84,g=>{g.add(M.mesh(dm));g.position.set(18,14,-38)});day.visible=false;lifts.push({day,m:dm});
    // The stone, the wall, a church no taller than a thumb.
    const E=new Strokes(80,999),y=23.6;for(let k=0;k<9;k++)E.line([134.9+k*.1,y-.05,-.75],[134.95+k*.095,y+.95+.22*sin(k/8*PI),-.75],.17,[0xc8c4b4,0xe4dfc8,0xa8a8a4][k%3],{n:4});for(let k=0;k<18;k++)E.dab(134.7+E.r()*1.3,y+.04+E.r()*.16,-.55,.3,.12,E.r()*3,[0x7aa858,0xf0e8d8,0xe8b84a][k%3]);
    for(let x=128.5;x<146;x+=.5)for(let k=0;k<2;k++)E.dab(x+.2*E.r(),y+.2+k*.24,-2.3,.55,.27,.06*(E.r()-.5),[0xb89a7a,0x9a8a88,0xccb08c][floor(E.r()*3)]);
    E.fill({x0:138,x1:141,y0:y,y1:y+2,z:-3.6,step:.4,len:.7,w:.3,color:[0xd8b88a,0xc49a78,0xe8d0a0]});E.fill({x0:137.7,x1:141.3,y0:y+2,y1:y+3.3,z:-3.5,step:.36,len:.8,w:.28,inside:(X,Y)=>Y-y-2<1.3*(1-abs(X-139.5)/1.85),color:TILE,angle:X=>X<139.5?.7:-.7});for(let k=0;k<4;k++)E.add([[137.6+k*.16,y+2,-3.4],[137.7+k*.12,y+4,-3.4],[137.92,y+6.4,-3.4]],.19,[0x8a6a7a,0x6a5a84][k%2],{taper:.8});add(E);
    const c=document.createElement('canvas');c.width=256;c.height=160;const g=c.getContext('2d');g.fillStyle='#d6d1bc';g.fillRect(0,0,256,160);for(let i=0;i<90;i++){g.strokeStyle=['#c4bfab','#e4dfc9','#b4b0a2'][i%3];g.lineWidth=5;g.beginPath();const X=(i*53)%256,Y=(i*31)%160;g.moveTo(X,Y);g.lineTo(X+22,Y+5*sin(i));g.stroke()}g.fillStyle='#4a4250';g.textAlign='center';g.font='600 40px Georgia,serif';g.fillText('VINCENT',128,70);g.font='500 32px Georgia,serif';g.fillText('1852',128,116);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const n=new T.Mesh(new T.PlaneGeometry(.84,.54),new T.MeshBasicMaterial({map:tx}));n.position.set(135.33,y+.62,-.62);scene.add(n);
    // He is waiting there already.
    hands={mouth:{}};const at=(x,z,rot=0)=>{const q=new T.Group();q.position.set(x,y,z);q.rotation.y=rot;scene.add(q);return q};
    him=makeSitters({at,oil,land:{height:()=>y,colliders:[],people},shadow,shine,memory:[137.1,-.55,-.38]},hands);
  }

  // A breath of light behind each of them, so nobody is lost against the paint.
  const halo=shine(scene,0,0,-1.2,3,id==='coal'?0xffb45a:0xbcd4f0),halo2=boy&&shine(scene,0,0,-1.2,2.7,id==='sky'?0xffe9a8:0xffd77a);halo.material.opacity=id==='coal'?.2:.42;if(halo2)halo2.material.opacity=.42;
  // ——— small paint in the air
  const drops=[],bits=new T.InstancedMesh(fleck(.2,.085),new T.MeshBasicMaterial({side:T.DoubleSide}),110),dummy=new T.Object3D(),tone=new T.Color();bits.frustumCulled=false;scene.add(bits);for(let i=0;i<110;i++){drops.push({life:0});dummy.scale.setScalar(0);dummy.updateMatrix();bits.setMatrixAt(i,dummy.matrix);bits.setColorAt(i,tone.setHex(0xffffff))}
  let turn=0;const splash=(x,y,n,cols,f=2,up=1.6,z=.3)=>{for(let k=0;k<n;k++){const i=turn++%110,a=(k+Math.random())/n*TAU;Object.assign(drops[i],{x:x+.2*cos(a),y:y+.05,z:z+.4*sin(a),vx:f*cos(a)*(.5+Math.random()*.6),vy:up*(.4+Math.random()),vz:.8*sin(a),life:1,fade:1.4+Math.random(),a:Math.random()*6,s:.6+Math.random()*.9});bits.setColorAt(i,tone.setHex(cols[k%cols.length]))}bits.instanceColor.needsUpdate=true};
  const dust={coal:w=>w.p.x>80?SNOW:[0x8a6a48,0x5a5a6c,0xc89a58],chairs:()=>[0xe6c070,0x9a86a0,0xf6c02c],sky:()=>[0xfff2b4,0x9cc4d8,0xffd84a]};
  const under=(x,y)=>{let best=-99;for(let i=0;i<L.plats.length;i++){const q=L.plats[i];if(q.lane==='b'||!solid(w,i))continue;const [X,Y]=where(q,w.t);if(abs(x-X)<q.w/2+.15&&Y<=y+.12&&Y>best)best=Y}return best};
  const blob=shadow(scene,0,0,0,1.15,.8),blob2=folk?null:null;
  // Three drawings that somebody left behind.
  const sheets=L.finds.map(([k,x,y],i)=>{const S=new Strokes(300+i,999),r=S.r;for(let a=0;a<4;a++){const v=a%2,l=v?.33:.42;for(let j=0;j<3;j++)S.line(v?[(a-2)*.42+(a>2?0:.02)-(a===1?0:0),-l,j*.02]:[-l,(a-1)*.34,j*.02],v?[(a-2)*.42,l,j*.02]:[l,(a-1)*.34,j*.02],.1-.02*j,[0xb8791e,0xe9b23a,0xffe08a][j],{n:5,wobble:.02,glow:.25})}
    // The sheet itself, small, but it is the real one.
    const c=document.createElement('canvas');c.width=280;c.height=196;const map=new T.CanvasTexture(sketchTo(c,k));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;const page=new T.Mesh(new T.PlaneGeometry(.78,.56),new T.MeshBasicMaterial({map,side:T.DoubleSide}));page.position.z=-.012;
    const g=new T.Group();g.add(S.mesh(paint()),page);const h=shine(g,0,0,-.15,1.9,0xffd873);h.material.opacity=.5;g.position.set(x,y,.15);scene.add(g);return {k,g,x,y,h,page,out:0}});
  // Weather: dust in the mine, snow above it, moths round the lamps, loose paint in the sky.
  const N0=reduced?0:130,specks=new T.InstancedMesh(fleck(.12,.05),new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.92}),max(1,N0)),fly=[];specks.frustumCulled=false;scene.add(specks);for(let i=0;i<N0;i++)fly.push([Math.random(),Math.random(),Math.random(),Math.random()*TAU,.5+Math.random()]);
  function weather(dt){const out=id==='coal'?soft((eye.x-74)/8):0,day=w.still,X=eye.z*1.5,Y=eye.z*.95;
    for(let i=0;i<N0;i++){const f=fly[i],a=t*f[4];
      if(id==='coal'){f[0]+=dt*(-.004-.022*out)*f[4];f[1]+=dt*(out?-.075*f[4]*out:.006*sin(a))}else if(id==='chairs'){f[0]+=dt*.006*f[4];f[1]+=dt*-.018*f[4]}else{f[0]+=dt*.02*f[4];f[1]+=dt*(.012*sin(a*.7+f[3])+.012)}
      const u=((f[0]-eye.x/X)%1+1)%1-.5,v=((f[1]-eye.y/Y)%1+1)%1-.5,z=-2.2+f[2]*(ended?1.6:4.2);dummy.position.set(eye.x+u*X+.18*sin(a+f[3]),eye.y+v*Y+.14*cos(a*1.3),z);dummy.rotation.set(0,0,f[3]+a*(id==='coal'?.4:1));
      let q=f[4]*(id==='coal'?mix(.35,1.05,out):id==='chairs'?.55:.8);if(id==='coal'&&out<.5){const d=hypot(dummy.position.x-w.p.x,dummy.position.y-w.p.y-1);q*=max(0,1.25-d/4.6)*(1-.7*dim)}q*=sat((.5-abs(u))*9)*sat((.5-abs(v))*9);dummy.scale.setScalar(max(.0001,q*veil*min(1,eye.z/11)));dummy.updateMatrix();specks.setMatrixAt(i,dummy.matrix);
      if(!f[5]||(i+floor(t*60))%130===0){f[5]=1;specks.setColorAt(i,tone.setHex(id==='coal'?out>.5?[0xf6f4ea,0xdfe8f4][i%2]:[0xffcf7a,0xc99a5a][i%2]:id==='chairs'?[0xf6cf62,0xfff0b8,0xe8a040][i%3]:day>.5?[0xfff8e0,0xffffff,0xf8b8a0][i%3]:[0xf6eaa8,0x9ccbe4,0xffffff][i%3]));specks.instanceColor.needsUpdate=true}}
    specks.instanceMatrix.needsUpdate=true}
  // The lamp in his hand.
  const lantern=new T.Group();let swing=0,swingV=0,dim=0;
  if(id==='coal'){const S=new Strokes(90,999);for(let k=0;k<7;k++){const a=k/7*TAU;S.line([.085*cos(a),-.3,.085*sin(a)],[.085*cos(a),-.04,.085*sin(a)],.03,0x6a5238)}for(let k=0;k<5;k++){S.line([-.1,-.32+.012*k,.04],[.1,-.32+.012*k,.04],.05,0xb98a3e);S.line([-.1,-.03+.02*k,.03],[.1,-.03+.02*k,.03],.05,0xd9a650)}S.add([[-.09,.04,0],[0,.17,0],[.09,.04,0]],.025,0x8a6a3a);for(let k=0;k<5;k++)S.dab(0,-.2+.03*k,.0,.12,.07,PI/2,0xffeeb0,{glow:2.6});const m=paint();lantern.add(S.mesh(m));const g=shine(lantern,0,-.17,.1,2.2,0xffbe4c);lantern.userData={m,g};scene.add(lantern)}
  // ——— the camera
  const eye={x:w.p.x+2,y:w.p.y+2,z:12,lx:0,first:true,zoom:0};
  let bodies=[];const tint=k=>{if(!bodies.length)hero.root.traverse(o=>{const m=o.material;if(m?.color&&!bodies.some(b=>b[0]===m))bodies.push([m,m.color.clone()])});for(const [m,c] of bodies)m.color.copy(c).multiplyScalar(k)};
  // Where the boy waits, and what has to happen before he goes on.
  const spots=[[7,0,-9],[13.5,0,3.5],[20.8,0,10],[25.2,1.2,19.5],[29.4,2.3,24.2],[33.7,3.4,28.4],[37.8,4.5,32.6],[45.4,5.4,37],[70.6,14.4,59.8],[87.6,17.4,76],[111.4,19.9,97],[115.9,20.9,113.6],[119.9,22,117.6],[123.9,23.1,121.6],[133.4,23.6,125.6]];
  const lead={i:0,k:1,from:[4.5,0],x:4.5,y:0,yaw:PI/2,v:0};
  if(id==='sky'){while(lead.i<spots.length-1&&spots[lead.i+1][2]<w.p.x)lead.i++;[lead.x,lead.y]=spots[lead.i];lead.from=[lead.x,lead.y]}
  let squash=0,squashV=0,gait=0,yaw=PI/2+.3,was=w.p.x,vanish=0,air=0,grin=0,ended=0,endT=0,idle=0,flash=0,shake=0,sit=0,puzzled=0,told=false,tread=0;const hear=(events,name,x,volume=.5,o={})=>events.push(['hear',name,x-w.p.x,volume,o]);
  const api={scene,level:L,get state(){return w},get tip(){return ended?'':tip(w)},get found(){return Object.keys(w.got)},know(l){for(const k of l){w.got[k]=1;const o=sheets.find(q=>q.k===k);if(o){o.out=1;o.g.visible=false}}},get boy(){return boy},hands,
    talkTo:null,mouth:{},line:null,
    // Three falls and one may be carried over.
    skip(){const c=min(L.checks.length-1,w.check+1),last=w.check===L.checks.length-1;const kept=w.got;w=begin(id,c);w.got=kept;if(last&&L.mirror){const M=L.mirror;w.mirror=1;w.p.x=M.seats[0]-.75;w.p.y=M.y+.02;Object.assign(w.b,{x:M.seats[1]+.75,y:M.y+.02,vy:0,on:-1,face:-1})}else if(last){w.p.x=L.end-3;w.p.y=L.plats.at(-1).y+.02;w.still=1;if(w.b)w.b.x=w.p.x}else if(L.quiet&&c>4)w.still=0;w.covered=false;eye.first=true;hero.root.position.x+=9;return w.check},
    tick(dt,input,cam,elapsed){
      t+=dt;pressing||=input.press;acting||=input.act;const events=[];
      if(born<99){
        if(!born)hear(events,'strokes',w.p.x,.6);born+=dt;const r=.9+.95*born+1.25*born**2.25;shared.birth.value.set(w.p.x,w.p.y+1,r);veil=soft((r-2.4)/10);scene.background.setHex(linen).lerp(backdrop,soft((r-11)/16));
        if(r>64){born=99;veil=1;shared.birth.value.z=1e4;scene.background=backdrop}
      }
      if(ended)input={x:0,jump:false};
      if(vanish>0){vanish-=dt;if(vanish<=0)splash(w.p.x,w.p.y+.9,26,[0xf6ecd0,0xa03a3a,0x4a6ab0,0xffd84a],1.6,2.4,.1)}
      left=min(.1,left+dt);const H=1/120;while(left>=H){left-=H;w.event='';step(w,{x:vanish>0?0:input.x,jump:vanish>0?false:input.jump,press:pressing&&vanish<=0,act:acting&&vanish<=0},H);pressing=acting=false;
        for(const e of w.event){events.push(e);if(e==='x'){flash=reduced?.3:1;shake=reduced?0:1;splash(hero.root.position.x,hero.root.position.y+1,46,[0xffd467,0xf07a24,0xfff0b0,0x6fc4ff],4.2,4.4)}if(e==='m'&&!told){told=true;events.push(['now',L.mirror.says])}if(e==='f'){vanish=flash?.95:.42;splash(hero.root.position.x,max(hero.root.position.y,eye.y-4),24,[0xf6ecd0,0xa03a3a,0x4a6ab0],2.4,3)}if(e==='l'){squashV+=3+13*w.p.land}if(e==='j')squashV-=5;if(e==='l'&&w.p.land>.35)splash(w.p.x,w.p.y,floor(5+9*w.p.land),dust[id](w),1.3,1);if(e==='l'&&w.p.land>.5)for(const o of loose)if(abs(o.x-w.p.x)<2.2&&abs(o.y-w.p.y)<3)o.v+=(o.x>w.p.x?1:-1)*1.6*w.p.land;if(e==='j')splash(w.p.x,w.p.y,5,dust[id](w),.8,.6);if(e==='b')splash(w.p.x,w.p.y,20,[0xf6c02c,0xffdc58,0xe89a1c],2.4,2.6);if(e==='k')splash(w.p.x,w.p.y+.2,16,[0xffe27a,0xfff2b4],1.1,2.8);if(e==='c')splash(w.p.x+.3*w.p.face,w.p.y+1,9,w.covered?[0x5f9be0,0x86bdf0]:[0xffd467,0xf2b23c],1.2,1)}}
      const p=w.p,run=abs(p.vx),onGround=p.on>=0;air+=((onGround?0:1)-air)*(1-exp(-dt*18));
      for(const s of L.says)if(!say.has(s)&&p.x>=s.x&&onGround){say.set(s,1);if(w.t>.3||s===L.says[0]&&!w.check)events.push(['say',...s.lines])}
      // ——— hero
      // In small steps: on a slow machine a stiff spring would fold her in half.
      for(let n=max(1,Math.ceil(dt*120)),i=0;i<n;i++){squashV+=(-squash*260-squashV*22)*dt/n;squash+=squashV*dt/n}
      if(ended&&L.mirror)sit=min(1,sit+dt/1.15);const settle=soft(sit*1.5),M=L.mirror;const aim=ended&&api.talkTo?api.talkTo:sit>.12?2.72:p.face>0?PI/2+.3:-PI/2-.3;let d=Math.atan2(sin(aim-yaw),cos(aim-yaw));yaw+=d*(1-exp(-dt*13));idle=run<.1&&onGround?idle+dt:0;
      hero.root.position.set(M?mix(p.x,M.seats[0],settle):p.x,p.y,-.30*settle);hero.root.rotation.y=-yaw;hero.root.visible=vanish<=0;
      hero.tick(elapsed,dt,onGround?run*.96:run*.18,1,ended?'listen':run>.22?'walk':'idle',{ground:()=>onGround?p.y:p.y-.02,heading:-yaw,reduced,air:onGround?null:{vy:p.vy},squash:reduced?0:squash,carry:id==='coal'?.95:0,sit:soft((sit-.42)/.58),brush:id!=='coal'});
      const gy=under(p.x,p.y);blob.position.set(p.x,gy+.05,0);blob.visible=gy>-50&&vanish<=0;blob.scale.setScalar(max(.35,1-.16*(p.y-gy)));blob.material.opacity=.8*max(.15,1-.3*(p.y-gy));
      halo.position.set(hero.root.position.x,p.y+.95,-1.1-.3*settle);halo.visible=vanish<=0;if(halo2)halo2.position.set(boy.x,boyY+.7,boy.z-1.1);halo.scale.set(2.3,3.3,1);if(id!=='coal'){const day=id==='sky'?w.still:0;halo.material.opacity=.42*(1-.8*day)*veil;if(halo2)halo2.material.opacity=.42*(1-.7*day)*veil;tint(1.06);airy.intensity=mix(1.75,2.2,day);key.intensity=mix(1.9,2.5,day)};
      for(const o of sheets){const got=!!w.got[o.k];if(got&&!o.out){o.out=.001;splash(o.x,o.y,22,[0xffe08a,0xfff8e4,0xe9b23a],1.7,2.6);events.push(['found',o.k])}if(o.out)o.out=min(1,o.out+dt*2.4);o.g.visible=o.out<1;o.g.position.y=o.y+.09*sin(t*1.8+o.x)+o.out*1.1;o.g.rotation.y=reduced?0:.5*sin(t*.9+o.x)+o.out*7;o.g.scale.setScalar(1-o.out*.75);o.h.material.opacity=(.45+.1*sin(t*3))*(1-o.out)*veil;o.page.visible=born>=99||hypot(o.x-p.x,o.y-p.y-1)<shared.birth.value.z-.6}
      for(const [g,f,x] of swings){const c=(t*.62+x*.37)%1,a=c<.55?-.35+.95*soft(c/.55):.6-1.35*soft((c-.55)/.13)+.4*soft((c-.72)/.28);g.rotation.z=reduced?0:f*a;if(!reduced&&c>.67&&g.userData.c<=.67&&abs(x-p.x)<9)splash(x+f*1.35,g.position.y+.35,5,[0xffe08a,0xffb84a],.9,.9,-1.8);g.userData.c=c}
      for(const [g,x,i,h] of walkers){const X=x+((t*(.34+.02*(i%3))+i)%9)-4.5;g.position.x=X;g.position.y=h(X)+.045*abs(sin(t*2.6+i*1.7));g.rotation.z=.035*sin(t*2.6+i*1.7);g.scale.setScalar(sat((4.5-abs(X-x))*2)*.999+.001)}
      weather(dt);
      // Far away he needs all the light there is; close by he has enough.
      if(api0.lit?.color){const k=sat((eye.z-4)/9);api0.lit.color.setRGB(mix(1.55,2.25,k),mix(1.52,2.2,k),mix(1.45,2.05,k))}
      // ——— platforms
      for(const o of live){const {q,i,g,m}=o,on=solid(w,i),[x,y]=where(q,w.t),stood=p.on===i||(w.b&&w.b.on===i);o.dip+=((stood?1:0)-o.dip)*(1-exp(-dt*9));const kick=q.kind==='bounce'&&p.on<0&&p.vy>8&&abs(p.x-q.x)<1.6?1:0;o.kick=(o.kick||0)+(kick-(o.kick||0))*(1-exp(-dt*(kick?30:5)));
        g.position.set(x,y-.07*o.dip-.3*o.kick+(q.kind==='star'&&stood?.02*sin(t*40)*sat((w.gone[i]||0)-.5):0),0);
        o.k+=((on?1:0)-o.k)*(1-exp(-dt*(on?14:10)));
        if(q.kind==='drawn'||q.kind==='last'){m.uniforms.reveal.value=o.k<.999?o.k:1;g.visible=o.k>.01}
        else{m.uniforms.ghost.value=1-o.k;if(q.kind==='star')m.uniforms.heat.value=0}}
      for(const o of lifts){
        if(o.g){const free=open(w,o.g);if(free!==o.on){if(o.on!==undefined&&abs(o.g.x-p.x)<16)hear(events,'shutter',o.g.x,.42,{rate:free?1.05:.86});o.on=free}o.k+=((free?1:0)-o.k)*(1-exp(-dt*7));o.o.scale.y=max(.04,1-.96*o.k);o.o.position.y=o.g.y0+o.h*.96*o.k}
        else if(o.plate){const a=o.plate.lane==='b'?w.b:w.p,on=a&&a.x>o.plate.x0&&a.x<o.plate.x1&&abs(a.y-o.plate.y)<1.2;if(on&&!o.on)hear(events,'plate',a.x,.55);o.on=on;o.k+=((on?1:0)-o.k)*(1-exp(-dt*9));o.o.position.y=o.plate.y-.07*o.k;o.m2.uniforms.ghost.value=.62*(1-o.k)}
        else if(o.seat){const a=o.seat===L.mirror.seats[0]?w.p:w.b,on=w.mirror>=1&&abs(a.x-o.seat)<.62&&a.on>=0;if(on&&!o.on)hear(events,'plate',o.seat,.5,{rate:1.15});o.on=on;o.k+=((on?1:0)-o.k)*(1-exp(-dt*9));o.o.position.y=L.mirror.y-.05*o.k;o.m.uniforms.heat.value=1.6*o.k;o.m.uniforms.ghost.value=w.mirror?0:.7;o.o.visible=!ended||endT<.6}
        else if(o.draft){o.o.rotation.y=-t*1.6+o.k*1.05;o.o.position.y=o.draft.y0+((t*2.2+o.k*2.3)%2.3)-1.15}
        else if(o.day){const v=w.still;o.day.visible=v>.001;o.v=(o.v||0)+(v-(o.v||0))*(1-exp(-dt*5));o.m.uniforms.reveal.value=o.v*1.0;shared.mist.value.setHex(0x24509a).lerp(tone.setHex(0xe8c088),o.v*.75);shared.heat.value=.42*o.v}}
      for(const [m,v] of turning)m.rotation.z+=v*dt*(reduced?.3:1);
      for(const [g,a,x] of lamps)g.material.opacity=a*veil*(1+.10*sin(t*7.3+x)+.06*sin(t*11.9+x*2));
      for(const o of beacons){const on=w.check>=o.i;o.k+=((on?1:0)-o.k)*(1-exp(-dt*5));o.m.uniforms.ghost.value=.96*(1-o.k);o.h.material.opacity=(.04+.52*o.k)*veil*(1+.09*sin(t*7.7+o.x)+.05*sin(t*12.3+o.x))}
      // Whatever hangs or grows by the way: a push in passing, a breath of wind, and back.
      for(const o of loose){const d=o.x-p.x,close=max(0,1-abs(d)/1.15)*max(0,1-abs(p.y+.8-o.y)/2.6),wind=.035*sin(t*1.15+o.x*.7)+.02*sin(t*2.3+o.x);
        o.v+=dt*(-(o.a-wind)*o.stiff-o.v*3.1+close*p.vx*(o.hang?-2.3:3.4)*o.give);o.a=max(-.62,min(.62,o.a+o.v*dt));o.g.rotation.z=reduced?0:-o.a}
      // The gas: hardly there until the flame is close, and then very much so.
      let fear=0;for(const o of damp){const near0=sat(1.6-abs(p.x-(o.q.x0+o.q.x1)/2)/((o.q.x1-o.q.x0)/2+.2)),f=near0*(w.covered?.35:1)*(p.y>o.q.y0-1.6&&p.y<o.q.y1+1?1:0);fear=max(fear,f);const hot=sat(w.fume*3)*(near0>0?1:0);
        o.wisps.forEach((c,i)=>{const v=(t*.17+c.at)%1;c.g.position.x=c.x+.10*sin(t*.8+i);c.g.position.y=o.q.y0+.55+v*.75;c.g.scale.set(1+.25*sin(t*.9+i*2),1,1);c.m.uniforms.heat.value=.9*hot;c.g.visible=veil>.5;c.g.traverse(q=>{if(q.isMesh)q.scale.x=sat(v*5)*sat((1-v)*2.6)*(.55+.45*f)+.0001})});
        o.puffs.forEach((g,i)=>{g.position.x+=.10*dt*sin(t*.5+i*1.7);g.material.opacity=veil*(.085+.03*sin(t*1.1+i*2)+.13*f+.42*hot);g.scale.setScalar(1.9+.4*sin(t*.6+i)+1.2*hot);g.material.color.setHex(0x6fb8d8).lerp(tone.setHex(0xbfe4ff),hot)})}
      flash=max(0,flash-dt*2.1);shake=max(0,shake-dt*1.6);
      // ——— the lamp
      if(id==='coal'){const blue=w.covered?0:max(sat(w.fume*3.2),fear*.55);const out=soft((p.x-70)/16);dim+=((w.covered?1:0)-dim)*(1-exp(-dt*11));const acc=-p.vx*.5-swing*42-swingV*3.4;swingV+=acc*dt;swing+=swingV*dt;const f=p.face;
        lantern.position.set(p.x+.36*f*.8,p.y+.86+.03*sin(t*9)*sat(run/3),.34);lantern.rotation.z=swing*.5;lantern.visible=vanish<=0;lantern.userData.g.material.opacity=.52*(1-.88*dim)*veil*(1-.8*out);lantern.userData.g.material.color.setHex(0xffbe4c).lerp(tone.setHex(0x5fb6ff),blue);lantern.userData.g.scale.setScalar(2.2*(1+.5*blue+.35*sat(w.fume*3)*sin(t*41)));lantern.userData.m.uniforms.ghost.value=.0;
        shared.lamp.value.set(p.x+.36*f,p.y+.9,.6);shared.lampPower.value=mix(mix(1.15,.34,dim),.35*(1-dim*.6),out);shared.lampReach.value=mix(mix(6.4,3.4,dim),5,out);shared.night.value=mix(.085+.05*dim,.92,out);shared.warm.value.setRGB(mix(mix(1,.35,dim),.30,blue),mix(mix(.60,.58,dim),.62,blue),mix(mix(.20,1,dim),1,blue)).multiplyScalar(mix(1,.45,out));if(flash){shared.lampPower.value+=4.2*flash*flash;shared.lampReach.value+=9*flash;shared.warm.value.lerp(tone.setHex(0xffa040),flash)}shared.heat.value=1.5*flash*flash;shared.mist.value.setHex(0x0d1322).lerp(tone.setHex(0xb0a8b8),out);halo.material.opacity=(.22*(1-dim)*(1-.6*out)+.05)*veil;tint(1);airy.intensity=mix(mix(.95,.62,dim),1.9,out);key.intensity=mix(mix(.55,.2,dim),2.2,out);back0.intensity=mix(.9,1.5,out);glow0.position.set(p.x+.62*f,p.y+1.12,1.05);glow0.intensity=mix(1.7*(1-.8*dim),.35,out)}
      // She stands in the light of this place, not in that of the village.
      if(hero.own){const far_=soft((p.x-70)/16);hero.own.lit(id==='coal'?{x:p.x+.62*p.face,y:p.y+1.0,z:1.15,power:mix(mix(1.25,.34,dim),.55,far_)+2.2*flash*flash,moon:mix(.10+.10*dim,.92,far_)}:{x:p.x-1.5,y:p.y+2.5,z:3,power:id==='chairs'?.8:.55,moon:.75})}
      // ——— the boy
      if(boy){const q=boy.puppet;if(w.b){const down=w.mirror>=1?1:sat((w.mirror-.74)/.26);boyY=w.b.y+.13*soft((sit-.42)/.58);q.x=mix(w.b.x,L.mirror.seats[1],settle);q.z=mix(-1.45,-.22,soft(down))-.20*settle;q.y=w.b.y;q.sit=soft((sit-.42)/.58);q.speed=w.b.on>=0?abs(w.b.vx):0;q.yaw=w.b.face*(PI/2-.3);q.air=w.b.on<0;q.act=w.b.on<0?'dance':'';q.habit=idle>2.2&&!w.mirror?'chin':'';if(w.mirror&&w.mirror<1)q.speed=down?0:4.4;if(sit>.12){q.yaw=-.38;q.speed=0;q.act='';q.habit=''}
          // His feet on the tiles, up there.
          if(w.b.on>=0&&!w.mirror){tread+=abs(w.b.vx)*dt;if(tread>.62){tread=0;hear(events,'tile',w.b.x,.17,{rate:1.12})}}
          if(w.mirror>=1&&!ended&&w.seat===0){puzzled+=dt;if(puzzled>12&&puzzled<90){puzzled=99;events.push(['say',L.mirror.hint])}}
          if(candle)candle.position.set(mix(L.mirror.seats[1],L.mirror.seats[1]+.02,settle),L.mirror.y+mix(.64,.05,settle)+.30*sin(PI*settle),mix(-.7,.16,settle));if(candle)candle.position.x+=.62*settle}
        else{while(lead.k>=1&&lead.i<spots.length-1&&p.x>spots[lead.i+1][2]&&(spots[lead.i+1][0]<113||w.still>=1||w.still>(spots[lead.i+1][0]-100)/28)){lead.i++;lead.from=[lead.x,lead.y];lead.k=0}
          const [tx,ty]=spots[lead.i],dx=tx-lead.from[0],dy=ty-lead.from[1],len=hypot(dx,dy);if(lead.k<1){lead.k=min(1,lead.k+dt/max(.45,len/(dy?6.4:4.4)));const e=lead.k;lead.x=lead.from[0]+dx*e;lead.y=lead.from[1]+dy*e+(dy?1.1+.12*len:0)*4*e*(1-e)*.55;q.air=!!dy;q.speed=dy?0:4;q.yaw=PI/2-.25;q.act=dy?'dance':'';q.habit=''}else{q.air=false;q.speed=0;q.act='';q.yaw=p.x<lead.x?-PI/2+.55:PI/2-.55;q.habit=ended||lead.t<3?'':['akimbo','chin'][lead.i%2]}
          lead.t=lead.k<1?0:(lead.t||0)+dt;if(w.still>0&&w.still<1){q.yaw=PI*.92;q.habit='';q.act='point'}boyY=lead.y;q.x=lead.x;if(ended){q.yaw=.35;q.habit='';q.act=''}}
        q.level=api.mouth['The boy']||0;q.talking=!!api.line&&api.line.who==='The boy';
        folk.tick(t,{x:p.x,z:0,speed:0,talk:api.line&&api.line.who!=='Vincent'?api.line:null},null,reduced)}
      if(him){hands.mouth.Vincent=api.mouth.Vincent;if(p.x>112)him(elapsed,{x:p.x,z:0,world:1},cam,ended&&api.line&&api.line.who!=='The boy'?{site:'memory',line:0,last:false,...api.line,voice:'Vincent'}:null,reduced)}
      // ——— drops
      for(let i=0;i<drops.length;i++){const o=drops[i];if(o.life<=0)continue;o.life-=dt*o.fade;o.vy-=6*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.vx*=1-1.8*dt;dummy.position.set(o.x,o.y,o.z);dummy.rotation.z=o.a+=dt*2;dummy.scale.setScalar(max(0,o.s*soft(o.life*1.6)));dummy.updateMatrix();bits.setMatrixAt(i,dummy.matrix)}bits.instanceMatrix.needsUpdate=true;
      if(L.mirror)shared.heat.value=.42*soft(sit);// Somebody is home.
      if(w.done&&!ended){ended=1;events.push('end');if(L.mirror){events.push(['say',...L.mirror.last]);hear(events,'seat',p.x,.7);hear(events,'seat',p.x+1.6,.5,{rate:1.15,delay:.35})}}
      frame(cam,dt,input);shared.clock.value=reduced?0:t;scene.userData.clock=elapsed;was=p.x;return events;
    },
    dispose(){hero.own?.lit(null);hands?.body?.dispose();tint(1);for(const [m,c] of bodies)m.color.copy(c);scene.remove(hero.root);const seen=new Set();scene.traverse(o=>{for(const q of [o.geometry,o.material])if(q&&!q.userData?.shared&&!seen.has(q)){seen.add(q);if(q!==o.material||q.isShaderMaterial||q.isMeshBasicMaterial&&!q.map)q.dispose()}});for(const o of sheets){o.page.material.map.dispose();o.page.material.dispose()}}
  };
  function frame(cam,dt,input){
    const p=w.p,tall=cam.aspect<.9,fov=tall?40:34,tan=Math.tan(fov*PI/360);let high=L.twin?10.4:id==='sky'?9.2:8.2,wide=tall?7.6:12.5;
    if(w.still>0&&w.still<1){high+=3.2*w.still}
    let dist=max(high/(2*tan),wide/(2*tan*cam.aspect)),tx=p.x+(tall?.9:1.7)*p.face+.26*p.vx,ty=p.y+(L.twin?2.95:1.75)+(tall?1:0),pitch=1.5;
    if(L.twin&&w.b&&!w.mirror)tx=mix(tx,(w.p.x+w.b.x)/2,min(.5,abs(w.b.x-w.p.x)*.05));
    // At the end of the street both of them have to be in the picture.
    if(w.mirror){const k0=soft(w.mirror*1.6),gap=abs(w.b.x-w.p.x);high=mix(high,tall?high:7.7,k0);dist=max(high/(2*tan),wide/(2*tan*cam.aspect));tx=mix(tx,(w.p.x+w.b.x)/2,k0);ty=mix(ty,L.mirror.y+(tall?3.4:1.85),k0);dist=max(dist,(gap+(tall?2.6:3.6))/(2*tan*cam.aspect)*k0)}
    // The last picture of each memory gets a moment to itself.
    if(ended&&!api.close){endT+=dt;high*=1+.24*soft(endT/2.6);dist=max(high/(2*tan),wide/(2*tan*cam.aspect));tx=p.x+1.5;ty+=.5;if(L.mirror){high=mix(10.4,tall?6.2:4.9,soft(endT/2.8));dist=max(high/(2*tan),mix(wide,tall?3.5:5,soft(endT/2.8))/(2*tan*cam.aspect));tx=(L.mirror.seats[0]+L.mirror.seats[1])/2+(tall?0:.35);ty=L.mirror.y+(tall?1.5:1.25);pitch=.5}}
    if(ended&&api.close){const [cx,cy,cd]=api.close;tx=cx;ty=cy;dist=tall?cd*1.75:cd;pitch=.25;ty-=dist*(tall?.17:.135)}
    const k=1-exp(-dt*(ended?1.7:3.6)),ky=1-exp(-dt*(ended?1.7:p.on>=0?3.2:p.vy<-7?6:1.5));
    if(eye.first){eye.x=tx;eye.y=ty;eye.z=dist*1.35;eye.p=pitch;eye.first=false}
    eye.x+=(tx-eye.x)*k;eye.y+=(ty-eye.y)*ky;eye.z+=(dist-eye.z)*(1-exp(-dt*1.6));eye.p+=(pitch-eye.p)*k;
    eye.y=max(p.y-high*.12,min(p.y+high*.5+(tall?3:1),eye.y));
    cam.fov=fov;cam.zoom=1;cam.updateProjectionMatrix();const jolt=.34*shake*shake;cam.position.set(eye.x-.35*sin(t*.11)*(reduced?0:1)+jolt*sin(t*71),eye.y+eye.p+jolt*sin(t*83+1),eye.z);cam.lookAt(eye.x+.25+jolt*.6*sin(t*71),eye.y+jolt*.6*sin(t*83+1),0);cam.updateMatrixWorld();cam.userData.focus=eye.z;
    shared.deep.value.set(eye.z+(id==='sky'?14:7),eye.z+(id==='sky'?90:62));
    for(const [g,f] of layers){g.position.x=(g.userData.x??=g.position.x)+eye.x*f;g.position.y=(g.userData.y??=g.position.y)+eye.y*f*.55}
  }
  scene.add(hero.root);
  return api;
}
