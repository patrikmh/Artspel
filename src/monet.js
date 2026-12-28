import * as T from 'three';
const {sin,cos,min,max,hypot,PI,abs}=Math, TAU=2*PI,clamp01=x=>min(1,max(0,x));
const pal=new Map();
export const hue=x=>{
  if(x.isColor)return x;
  if(!pal.has(x))pal.set(x,new T.Color(x));
  return pal.get(x);
};
export const tint=(a,b,t)=>hue(a).clone().lerp(hue(b),t);
export const mul=(a,t)=>hue(a).clone().multiplyScalar(t);
export const add=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z];
export function sampler(seed){
  const u=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  return [(a,b)=>a+(b-a)*u(),a=>a[Math.floor(u()*a.length)]];
}
// Shared geometry for individual, tapered marks, with per-vertex pigment.
export class Paint {
  v=[]; rgb=[]; ids=[];
  vtx(a,c){
    this.v.push(...a);const p=hue(c);this.rgb.push(p.r,p.g,p.b);
  }
  tri(a,b,c,k,l=k){
    let i=this.v.length/3;this.vtx(a,k);this.vtx(b,k);this.vtx(c,l);this.ids.push(i,i+1,i+2);
  }
  quad(a,b,c,d,k,l=k){
    let i=this.v.length/3;this.vtx(a,k);this.vtx(b,k);this.vtx(c,l);this.vtx(d,l);this.ids.push(i,i+1,i+2,i,i+2,i+3);
  }
  dash(a,b,r,k,e=r,l=k,axis=[0,0,1]){
    let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    let u=y*axis[2]-z*axis[1],v=z*axis[0]-x*axis[2],w=x*axis[1]-y*axis[0],d=hypot(u,v,w)||1;u/=d;v/=d;w/=d;
    this.quad(add(a,-r*u,-r*v,-r*w),add(a,r*u,r*v,r*w),add(b,e*u,e*v,e*w),add(b,-e*u,-e*v,-e*w),k,l);
  }
  pole(a,b,r,k,e=r,n=6){
    const t=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
    const u=new T.Vector3(0,abs(t.y)<.82?1:0,abs(t.y)<.82?0:1).cross(t).normalize(),v=t.clone().cross(u);
    function p(j,s,d){const a=TAU*j/n;return add(s,...['x','y','z'].map(b=>d*(u[b]*sin(a)+v[b]*cos(a))))}
    for(let i=0;i<n;i++)this.quad(p(i,a,r),p(i+1,a,r),p(i+1,b,e),p(i,b,e),mul(k,.81+.26*sin(i*TAU/n)),mul(k,1+.31*sin(i*TAU/n)));
  }
  oval(x,y,z,w,h,d,c,n=8){
    const p=(j,l)=>[x+w*cos(j*TAU/n)*cos(l),y+h*sin(l),z+d*sin(j*TAU/n)*cos(l)];
    for(let j=0;j<n;j++){
      const m=mul(c,.73+.25*cos(TAU*j/n));
      this.tri(p(j,0),p(j+1,0),[x,y-h,z],m,mul(c,.33));
      this.quad(p(j,0),p(j+1,0),p(j+1,.78),p(j,.78),m,c);
      this.tri(p(j,.78),p(j+1,.78),[x,y+h,z],c,mul(c,1.31));
    }
  }
  mesh(parent,name,props={}){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.v,3));g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3));g.setIndex(this.ids);
    const m=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false,...props}));
    m.name=name;parent.add(m);this.v=[];this.ids=[];this.rgb=[];return m;
  }
}
export function skyWash(scene,base,cloud,zenith){
  const [rand,choose]=sampler(1249);
  const c=document.createElement('canvas');c.width=1024;c.height=512;
  const g=c.getContext('2d'),grad=g.createLinearGradient(0,256,0,8);
  grad.addColorStop(0,base);grad.addColorStop(1,zenith);g.fillStyle=grad;g.fillRect(0,0,1024,512);g.lineCap='round';
  for(let i=0;i<4900;i++){
    let x=rand(-55,1024),y=rand(21,306),d=rand(3,68);
    g.strokeStyle=choose([cloud,cloud,zenith,base]);g.globalAlpha=rand(.04,.31);
    g.lineWidth=rand(.32,4);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+.66*d,y+rand(-2,3),x+d,y+rand(-2,2));g.stroke();
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const sky=new T.Mesh(new T.SphereGeometry(174,36,18),new T.MeshBasicMaterial({side:T.DoubleSide,map,depthWrite:false,fog:false}));
  sky.renderOrder=-20;sky.name='Luft';sky.frustumCulled=false;scene.add(sky);
}
// Each mark in a batch receives a continuous glaze in world coordinates.
// The plane of projection follows the dominant face, including along the
// roof slopes and across the water. Mirrored meshes share the same UVs.
export function glaze(mesh,map,span,lift=1){
  const g=mesh.geometry,points=g.attributes.position.array,uv=new Float32Array(points.length/3*2);
  const idx=g.index.array;
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*3,b=idx[i+1]*3,d=idx[i+2]*3;
    const x=points[b]-points[a],y=points[b+1]-points[a+1],z=points[b+2]-points[a+2];
    const u=points[d]-points[a],v=points[d+1]-points[a+1],w=points[d+2]-points[a+2];
    const X=abs(y*w-z*v),Y=abs(z*u-x*w),Z=abs(x*v-y*u);
    for(let n=i;n<i+3;n++){
      const j=idx[n];
      uv[j*2]=points[3*j+(X>Y&&X>Z?2:0)]/span;
      uv[j*2+1]=points[3*j+(Y>X&&Y>Z?2:1)]/span;
    }
  }
  g.setAttribute('uv',new T.BufferAttribute(uv,2));
  mesh.material.map=map;mesh.material.color.multiplyScalar(lift);return mesh;
}
export function groundCanvas(size,paint){
  const c=document.createElement('canvas');c.width=c.height=size;
  paint(c.getContext('2d'),size);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
}

function brokenColour(water,art){
  const [rand,choose]=sampler(water?562:111);
  return groundCanvas(water?1024:512,(ctx,n)=>{
    if(water)ctx.drawImage(art.image,0,0,n,n);
    else {ctx.fillStyle='#efe6fa';ctx.fillRect(0,0,n,n)}
    ctx.lineCap='round';
    const family=water?['#2b43a2','#6075cc','#3d549c','#3d6338','#7d9556','#434b28','#284475','#999aae','#a688a1','#9fc5ba']:
        ['#776da8','#ede996','#90abb9','#769485','#99b045','#e3ffff','#68886a','#b9acdf','#ffeecf','#ffffff'];
    const count=water?14000:5100;
    for(let i=0;i<count;i++){
      const x=rand(0,n),y=rand(0,n),vertical=water&&i<count*.88;
      const light=.5+.3*sin(.039*x+sin(.02*y))+.2*cos(.017*y);
      const size=rand(.2,1.3)*(i>count*.87?.52:1);
      let a=water?vertical?1.54:0:1.04+.56*cos(.062*x-.016*y);
      a+=rand(-.24,.23);
      const l=size*rand(6,water?31:21),w=size*rand(2,8),s=cos(a),t=sin(a);
      const k=water&&i<count*.75?Math.floor(rand(0,3))+(light>.58?3:0):Math.floor(rand(0,family.length));
      ctx.globalAlpha=rand(.15,.67)*(water?.55:1);
      function hair(offset,width,len,c){
        const u=x-t*offset,v=y+s*offset;
        ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();
        ctx.moveTo(u,v);ctx.quadraticCurveTo(u+s*len*.46+t*w*.24,v+t*len*.46-s*w*.24,u+s*len,v+t*len);ctx.stroke();
      }
      hair(0,w,l,family[k]);
      hair(w*.38,w*.22,l*rand(.66,1.4),choose(family));
      if(i%3===0)hair(-w*.24,.58,l*1.1,'#ffeece');
    }
  });
}
export function makeMonet(scene,art){
  const [R,pick]=sampler(1899);
  const green=0x456b5e,shade=0x203651,teal=0x609981,gold=0xf9da7a;
  const colliders=[],branches=[];
  const height=()=>.043;
  scene.add(new T.HemisphereLight(0xffefd7,0xa4a3e6,1.98));
  const sun=new T.DirectionalLight(0xffe6c1,1.7);sun.position.set(-6,13,-7);scene.add(sun);
  skyWash(scene,'#bdcdbc','#afd2cd','#7289cd');
  const leafy=brokenColour(false);
  // The far shore is a continuous woven mass of vertical willow marks.
  // Three different scales separate the reflected trees from the shore.
  const shore=groundCanvas(512,(ctx,n)=>{
    const [rnd,choose]=sampler(9270);
    ctx.fillStyle='#415966';ctx.fillRect(0,0,n,n);ctx.lineCap='round';
    const tones=['#466640','#568374','#868449','#acb58a','#788acc','#4c4678','#606da1','#295654','#659a8e','#c5c58b'];
    for(let i=0;i<9600;i++){
      const x=rnd(0,n),y=rnd(-80,n),h=rnd(13,86);
      ctx.globalAlpha=rnd(.14,.66);ctx.lineWidth=rnd(.46,6);ctx.strokeStyle=choose(tones);
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+rnd(-14,14),y+h*.6,x+rnd(-6,6),y+h);ctx.stroke();
    }
  });
  shore.repeat.x=12;
  const curtain=new T.Mesh(new T.CylinderGeometry(46,45,33,96,1,true),new T.MeshBasicMaterial({map:shore,side:T.DoubleSide,fog:false}));
  curtain.position.y=14;scene.add(curtain);
  // The actual pigments of Water Lilies form the underpainting below the moving glazes.
  const g=new T.PlaneGeometry(66,66,56,56);g.rotateX(-PI*.5);
  const uv=g.attributes.uv,base=uv.array.slice();
  // A diagonal break in the trees opens a warm path on the pond.
  // Leave indigo in the water beneath the bridge, with two pools of
  // violet on the far bank. These marks stay put as the viewer turns.
  const pools=[],square=x=>x*x;
  const sunlit=(x,z)=>Math.exp(-square((x+z*.37-3.86+1.5*sin(z*.52))/2.86));
  for(let i=0;i<uv.count;i++){
    const X=g.attributes.position.getX(i),Z=g.attributes.position.getZ(i);
    const bridge=Math.exp(-square((Z+6-.19*X)/2.24)-square(X/10.25));
    const violet=.5+.5*sin(.59*X+.32*Z+cos(.74*Z));
    const sun=sunlit(X,Z)*(1-.93*bridge),sky=.8+.24*violet-.28*bridge;
    pools.push(.84*sky+.96*sun,sky+.65*sun,sky*1.03+.23*sun+.13*bridge);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(pools,3));
  const dyed=brokenColour(true,art);
  const surface=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffffff,map:dyed,vertexColors:true,opacity:.67,transparent:true,side:T.DoubleSide,depthWrite:false,fog:false}));
  surface.name='Giverny';surface.renderOrder=1;scene.add(surface);
  const deep=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshBasicMaterial({color:0x355588,side:T.DoubleSide,fog:false}));
  deep.position.y=-13;deep.rotation.x=-PI/2;scene.add(deep);
  const trees=new Paint(),rail=new Paint(),pads=new Paint(),petals=new Paint(),spots=new Paint(),willow=new Paint(),wakes=new Paint();
  const water=[0x495e99,0x9392b7,0x567565,0x7584b1,0x92adba,0x365877,0x5169a1];
  const greens=[0x49705c,0x416f77,0x6a8458,0x607a77,0x576a78,0x7f925f,0x6773a0];
  const pale=[0xffffc1,0xbdd79c,0xf5c1c1,0xacc7c3,0x9aaabf,0xf3eeaa];
  const shadow=[0x24465f,0x2d514e,0x164248,0x485474,0x455b52];
  // The garden is seen through broken masses of colour. Hang curtains
  // in several planes with gaps in between, instead of closing the pond
  // with a ring of solid crowns. Keep the four corners open to the camera.
  const [rand,swatch]=sampler(1891);
  const mint=[0x679485,0xacc871,0x607a38,0xcac354,0x87a5a2,0x9ea641];
  const lilac=[0x5367a1,0x9888be,0x7471a0,0x8c85b9,0x474e7a];
  const blooms=[0xffb7cd,0xf5c794,0xe47592,0xffeee6,0xd78fa7];
  const stroke=(p,u,v,w,h,c,b,slant=0)=>{
    const [x,y,z]=p;
    trees.dash(p,[x+slant*v,y+h,z-slant*u],w,c,w*rand(.12,.77),b,[u,0,v]);
  };
  for(let i=0;i<64;i++){
    const a=TAU*i/64,u=sin(a),v=cos(a),edge=max(abs(u),abs(v));
    const r=(24.4+rand(.4,4.6))/edge,x=r*u,z=r*v;
    const h=7.6+2.6*sin(a*7)+rand(-2,3);
    const side=sin(a*5-.48),colour=side<-.36?lilac:mint;
    const point=(s,y,d)=>[x+v*s-u*d,y,z-u*s-v*d];
    const base=swatch(shadow),bark=tint(base,0x9c7961,.43);
    const branch=point(rand(-2,2),h,0);
    trees.pole([x,-.4,z],branch,rand(.13,.41),bark,.06,6);
    for(let j=0;j<5;j++){
      const s=rand(-2,2),l=rand(.2,1.1),f=rand(.06,.68);
      trees.pole(point(0,h*f,0),point(s,h*l+.85,1),.077,base,.012,4);
    }
    // Build the silhouette from a few wide strokes and scores of short,
    // tapering responses. Violet shadow remains between the leaves.
    for(let k=0;k<8;k++){
      const ox=rand(-2.2,2.2),oy=k<3?rand(.75,2.31):h*rand(.41,1.19);
      const W=rand(.84,2.62),H=rand(1.34,3),d=rand(1,2.8);
      const mass=tint(base,swatch(colour),rand(.17,.61));
      stroke(point(ox,oy-H,d),u,v,W,2*H,mass,swatch(colour),.67*side);
      for(let j=0;j<19;j++){
        const s=rand(-1,1),f=rand(-1,1)*(1-.48*s*s);
        const q=point(ox+W*s,oy+f*H,d+rand(.12,1)+.47*(1-s*s));
        const l=rand(.24,1.28),warm=swatch(f>.3?colour:greens);
        stroke(q,u,v,rand(.063,.38),l,tint(mass,warm,.53),f>.54&&j%3===0?swatch(pale):warm,l*(.4*side+rand(-.34,.34)));
      }
    }
    // Punctuate dark bends in the shore with reflected pink banks of
    // flowers. A repeating pale strand follows the waterline in each.
    const light=cos(7*a+.04);
    for(let j=0;j<48;j++){
      const y=rand(.02,1.1)*(1+.52*light);
      const q=point(rand(-2.3,2.3),y,rand(3.21,5.7));
      const c=light>.21&&j%4?swatch(blooms):swatch(colour);
      stroke(q,u,v,rand(.06,.22),rand(.08,.38),c,tint(c,swatch(pale),.38),rand(-.27,.26));
      if(j%4===0){
        const p=point(rand(-2,2),rand(.017,.041),rand(5.8,9));
        spots.dash(p,add(p,v*.68,.003,-u*.68),.086,c,.044,swatch(pale),[0,1,0])
      }
    }
  }
  // Strong diagonals of reflected colour lead across even the open coves.
  for(let i=0;i<30;i++){
    const a=i*TAU/30,u=sin(a),v=cos(a),r=rand(9,17),colour=i%4?greens:lilac;
    const c=swatch(colour);
    for(let j=0;j<39;j++){
      const x=u*r+rand(-2.43,2.43),z=v*r+rand(-1.3,1.3);
      if(hypot(x+2.7,z-3)<1.53)continue;
      const p=[x,.012,z];
      spots.dash(p,add(p,rand(.17,1.04),0,rand(-.23,.23)),rand(.03,.16),c,.032,swatch(j%4?colour:pale),[0,1,0]);
    }
  }
  // Japanese footbridge, painted from both banks with a small open pass under the crown.
  const deck=x=>2.79-.021*x*x;
  for(let i=-20;i<20;i++){
    let x=i*.57,k=x+.57,y=deck(x),w=deck(k);
    rail.quad([x,y,-7.15],[k,w,-7.15],[k,w,-4.85],[x,y,-4.85],pick([0x4a7569,0x779096,0x608779]));
    for(let z of [-7.17,-4.83]){
      rail.quad([x,y-.35,z],[k,w-.35,z],[k,w+.063,z],[x,y+.063,z],0x234440,0x649276);
      for(let a of [.28,.95]){
        rail.pole([x,y+a,z],[k,w+a,z],a>.5?.083:.053,teal,.076,5);
        rail.dash([x,y+a+.081,z],[k,w+a+.076,z],.021,0xc0c893,.013);
      }
      if(i%2===0){
        rail.pole([x,y-.19,z],[x+.033,y+1.07,z],.075,0x457764,.069,5);
        rail.oval(x+.03,y+1.12,z,.093,.083,.093,0x9dac80,5);
      }
      if(i%6===0&&abs(i)>=12){
        rail.pole([x,-.2,z],[x,y,z],.16,shade,.13,6);colliders.push({x,z,w:.26,d:.31});
      }
    }
  }
  for(const s of [-1,1])for(let i=0;i<12;i++){
    const x=s*R(8.7,14),z=R(-9.2,-4.25);
    rail.oval(x,.04,z,R(.48,1.6),R(.3,1.36),R(.55,1.3),pick(greens),7);
  }
  colliders.push({x:-10,z:-6,w:8.3,d:2.52},{x:10,z:-6,w:8.3,d:2.52});
  // Curtains of willow sweep over the sides while the centre of the composition stays open.
  for(const [x,z,r,h] of [[-11,1,1,8.35],[13,-1,1,9.3],[-13,-11,1.3,9.2],[11,-13,.8,8.2],[-16,11,1,9],[16,8,1,8],[-6,-15,.7,7.2],[7,-14,.6,7.9]]){
    const side=Math.sign(x),dx=-side*5;
    colliders.push({x,z,w:r,d:r,canopyRadius:r*.67+.38});
    branches.push({x:x+dx*.115,z,w:r,d:r,canopyRadius:r*.68+.27});
    trees.pole([x,-.24,z],[x+dx*.33,h*.78,z],r*.58,0x594e45,.21,7);
    trees.pole([x+dx*.33,h*.78,z],[x+dx,h,z+1],.26,0x3c5343,.049,7);
    for(let j=0;j<39;j++){
      const p=R(0,1),X=x+dx*p,Y=h+R(-1,1),Z=z+R(-2,2),a=R(0,TAU);
      const d=R(2.2,7-p*.95),sun=R(.13,1);
      let head=[X,Y,Z];
      for(let k=1;k<=8;k++){
        const next=[X+sin(a+.6*k)*.24+.03*k,Y-d*k/8,Z+cos(a+k*.39)*.3];
        const c=pick(greens);
        willow.dash(head,next,R(.048,.15),c,.038,tint(c,pick(pale),sun*.6));head=next;
      }
    }
  }
  // Arch and lower banks catch the short, horizontal strokes of the pond.
  const [brush,colour]=sampler(16991);
  for(let i=0;i<810;i++){
    const x=brush(-11.4,11.4),z=-4.79+brush(0,.044);
    const y=deck(x)+colour([0,0,-.17,.95,.28])+brush(-.081,.04);
    const l=brush(.03,.41);
    rail.dash([x,y,z],[x+l,y-.042*x*l+brush(-.06,.06),z],brush(.012,.065),colour([0x4e92a1,0x35467b,0x839469,0x648190,0xe5cc98,0x96a67d]),.012);
  }
  for(let i=0;i<980;i++){
    const a=brush(0,TAU),r=brush(13,17),x=r*sin(a),z=r*cos(a),h=brush(.07,1.19);
    const col=colour([0x364455,0x3e5580,0x23575f,0x475637,0x647d51,0x626796]);
    trees.dash([x,-.1,z],[x+brush(-.32,.37),h,z],.086,col,.012,tint(col,colour(pale),.42),[sin(a),0,cos(a)]);
  }
  // Chips of yellow ochre along both parapets, broken up over the
  // columns. The underside holds a cooler turquoise echo.
  for(const z of [-7.17,-4.83]){
    const edge=z<-6?-.091:.091;
    for(let n=0;n<340;n++){
      const x=brush(-11.15,11.06),k=x+brush(.026,.38),t=brush(.03,.13);
      const a=deck(x),b=deck(k);
      const fold=sin(x*.77+z*2.7),v=colour([-.23,-.33,0,.04,.975]);
      const ink=fold>.2?colour([0xedcb6c,0x97be8d,0xc0e0ab]):colour([0x3f4680,0x5084ae,0x6a96a4]);
      rail.dash([x,a+v,z+edge],[k,b+v+.018,z+edge],t*.41,ink,t*.17,tint(ink,0xeecf81,.36));
    }
  }
  const tm=glaze(trees.mesh(scene,'Les saules'),leafy,4.4,1.35),rm=glaze(rail.mesh(scene,'Le pont japonais'),leafy,3.8,1.43),wm=glaze(willow.mesh(scene,'Lumière brisée'),leafy,3.4,1.53);
  const reflections=[tm,rm,wm].map(m=>{
    const ref=new T.Mesh(m.geometry,m.material.clone());ref.material.map=null;ref.material.color.setHex(0x99add5);ref.scale.y=-1;ref.name='Reflet';scene.add(ref);return ref;
  });
  rm.material.transparent=true;rm.renderOrder=5;
  const up=[0,1,0];
  for(let j=0;j<2060;j++){
    const x=R(-18,18),z=R(-19,15),width=R(.06,1.21),c=pick(water);
    spots.dash([x,.009,z],[x+width,.009,z+R(-.12,.12)],R(.016,.14),c,R(.012,.06),tint(c,pick(pale),.31),up);
  }
  spots.mesh(scene,'Touches d’eau',{transparent:true,opacity:.27,depthWrite:false}).renderOrder=2;
  // A sun which exists only in the water.
  for(let j=0;j<126;j++){
    const y=R(-1,1),x=3.36+Math.sqrt(1-y*y)*R(-.82,.82),z=1.29+y*1.41;
    wakes.dash([x,.021,z],[x+R(.04,.48),.021,z+.024],R(.008,.047),pick([0xffdb94,0xfffcde,0xffefb7]),.018,gold,up);
  }
  const wake=wakes.mesh(scene,'Soleil',{transparent:true,opacity:.69,depthWrite:false});wake.renderOrder=3;
  // Sidelight on the film is drawn in overlapping, tapered strokes.
  // Bridge and willow reflections remain visible through the gaps.
  const lightFilm=new Paint(),[padRand,choose]=sampler(832826);
  for(let j=0;j<380;j++){
    const z=padRand(-13,15),x=3.86-z*.37-1.5*sin(z*.52)+padRand(-4,4);
    if(padRand(0,1.08)>sunlit(x,z)||abs(z+6)<1.9)continue;
    const c=choose([0xbec5b9,0x8292bf,0xffd692,0xefaf99,0xfffbc3,0xbae5d6]);
    for(let i=0;i<9;i++){
      const v=z+padRand(-.36,.42),u=x+padRand(-.83,.56),r=padRand(.093,.86);
      const n=[u,.018,v],m=[u+.39*r,.017,v+padRand(-.06,.023)],e=[u+r,.018,v+padRand(-.057,.05)];
      const w=padRand(.014,.073);
      lightFilm.dash(n,m,.008,choose(water),w,c,up);
      lightFilm.dash(m,e,w,c,.008,choose(pale),up);
      if(i%3===0)lightFilm.dash(add(m,0,.001,w*.5),add(e,-.017,.001,.031),.011,0xffefb5,.006,c,up);
    }
  }
  const lightStrokes=lightFilm.mesh(scene,'Éclaircie',{transparent:true,opacity:.49,depthWrite:false});
  lightStrokes.material.forceSinglePass=true;lightStrokes.renderOrder=2.1;
  const borders=new Paint();
  function pad(x,z,r){
    const c=pick([0x819064,0x749690,0x788c84,0x5d7979,0x7d80aa,0x737555]),a=R(0,TAU),y=R(.029,.095),k=R(.72,1.03);
    const pt=(j,s,t)=>[x+r*s*cos(a+5.88*j/10),y+t+.042*r*cos(j*.8),z+r*k*s*sin(a+5.88*j/10)];
    for(let j=0;j<10;j++){
      const m=j+1,light=tint(c,pick(pale),R(0,.41));
      pads.tri(pt(j,1,0),pt(m,1,0),[x,y+.06,z],c,light);
      pads.quad(pt(j,.88,.015),pt(m,.88,.015),pt(m,1.03,.004),pt(j,1.03,.004),light,j<6?pick(greens):pick(shadow));
      if(j%2)pads.dash(pt(j,.33,.063),pt(m,.92,.037),.013,light,.032,pick(pale),up);
      const edge=colour([0x334161,0x3e223c,0x385578,0x242c56]);
      borders.dash(pt(j,1,-.027),pt(m,1.05,-.03),.105*r,edge,.077*r,colour(shadow),up);
      const o=pt(j,brush(.23,.89),.079),q=colour([0xb4c5cb,0xdfcda7,0xab7a91,0x989bc1,0x677f43,0xe1b890]);
      pads.dash(o,add(o,r*brush(.12,.88),.003,brush(-.06,.06)),r*brush(.04,.17),q,.017,light,up);
    }
  }
  function flower(target,x,y,z,r,family){
    target.oval(x,y+.033,z,.51*r,.33*r,.5*r,gold,5);
    for(let j=0;j<14;j++){
      const a=j*2.39,b=j%2===0,reach=(b?.72:1.04)*r,h=(b?.94:.5)*r;
      const col=pick(family);
      const pt=(k,s,v)=>[x+k*reach*cos(a)+s*r*sin(a),y+v*h,z+k*reach*sin(a)-s*r*cos(a)];
      target.quad(pt(.08,-.13,0),pt(.08,.13,0),pt(.7,.29,.46),pt(.7,-.29,.46),0x571a40,col);
      const high=tint(col,0xfff0ce,.48+.41*sunlit(x,z));
      target.quad(pt(.7,-.29,.46),pt(.7,.29,.46),pt(1,.055,.92),pt(1,-.12,.88),col,high);
      target.tri(pt(1,-.12,.88),pt(1,.055,.92),pt(1.08,-.035,1),high,0xffefe0);
      target.quad(pt(.32,-.05,.21),pt(.38,.08,.28),pt(.81,.106,.76),pt(1,-.061,.96),col,0xffedb5);
      target.dash(pt(.09,.01,.46),pt(.38,.081,.84),.011,0xfb7023,.017,0xffed81,[cos(a),0,sin(a)]);
    }
  }
  for(const [x,z,n] of [[-5,3.8,27],[4,6,23],[6,-1.7,20],[-7,-1,22],[-2,-10,21],[9,-11,12],[-11,10,17],[12,11,21],[6,14,9],[-6,13,16],[-3.65,10.96,15],[3.6,10.3,18]]){
    for(let j=0;j<n;j++){
      const X=x+R(-2.43,2.54),Z=z+R(-1.75,1.67),r=R(.26,.64);
      if(hypot(X+2.7,Z-3)<1.07||hypot(X,Z-10)<1.4)continue;
      pad(X,Z,r);
      if(j%5===0)flower(petals,X,.117,Z,min(.37,r*.68),j%3?[0xfac281,0xb52550,0x8e1944]:[0x72224d,0xc43259,0x9b3b58]);
    }
  }
  pad(-2.7,3,.86);
  borders.mesh(scene,'Flaques de laque',{transparent:true,opacity:.78,depthWrite:false}).renderOrder=2.2;
  glaze(pads.mesh(scene,'Nymphéas'),leafy,3,1.25);petals.mesh(scene,'Pétales');
  flower(petals,0,0,0,.81,[0xfa7f84,0xffd5a4,0xffaeb9,0xffedb5]);
  const bloom=petals.mesh(scene,'La fleur');bloom.position.set(-2.7,.148,3);
  const fly=new T.Group();scene.add(fly);
  const insect=new Paint();
  insect.pole([0,0,-.17],[0,0,.52],.049,0x155c71,.014,7);
  insect.oval(0,0,-.18,.096,.073,.093,0x3ec7cc);
  for(let j=0;j<8;j++)insect.oval(0,.01,-.074+j*.071,.036,.033,.026,j%2?0x5bccc2:0xb48353,5);
  insect.mesh(fly,'Libellule');
  const wings=[];
  for(const dir of [-1,1]){
    for(const k of [-1,1]){
      const a=[0,.02,0],b=[dir*.46,.031,k*.23],m=[dir*.26,.08,k*.093];
      insect.quad(a,add(m,0,0,-.074),b,add(m,0,0,.061),0x6fb3b9,0xe4ffff);
      insect.dash(a,b,.012,0xfde683,.006,0xffe395,up);
    }
    const wing=insect.mesh(fly,'Ailes',{transparent:true,opacity:.88});wing.renderOrder=4;wings.push(wing);
  }
  const rings=[];
  for(let j=0;j<3;j++){
    const w=new Paint();
    for(let i=0;i<55;i++){
      const p=(u,r)=>[cos(u*TAU/55)*r,0,sin(u*TAU/55)*r];
      w.quad(p(i,.986),p(i+1,.986),p(i+1,1),p(i,1),0xbcdbed);
    }
    const m=w.mesh(scene,'Onde',{transparent:true,opacity:.5,depthWrite:false});m.renderOrder=4;rings.push(m);
  }
  // A tremor in the reflection travels outward from the awakened lily.
  const pulse=rings[0].clone();pulse.material=pulse.material.clone();
  pulse.material.color.setHex(0xffdf8d);pulse.position.set(-2.7,.117,3);scene.add(pulse);
  // The reflected traveller is deliberately painted with just a handful of marks.
  // It anticipates the next step, as if our wanderer were only the copy.
  const ghost=new T.Group();scene.add(ghost);ghost.scale.y=-1;
  const image=new Paint(),blue=0x284665;
  image.pole([0,.27,0],[0,1.42,0],.32,blue,.193,9);
  image.oval(0,1.68,0,.171,.218,.153,0x684524,7);
  image.oval(0,1.5,0,.213,.086,.211,0xb72046,7);
  image.oval(0,1.83,0,.293,.051,.281,0xddb878,7);
  image.oval(0,1.89,0,.202,.084,.173,0xdebe80,7);
  image.pole([0,1.52,.184],[.183,.45,.44],.088,0xb01e36,.064,5);
  image.mesh(ghost,'Souvenir');
  const legs=[-1,1].map(side=>{
    image.pole([0,0,0],[0,-.55,0],.09,0x26243d,.071,5);
    image.oval(0,-.517,-.043,.084,.057,.127,0x493729,4);
    const leg=image.mesh(ghost,'Pas');leg.position.set(side*.117,.56,0);
    image.pole([0,0,0],[.07*side,-.58,.017],.081,blue,.065,5);
    const arm=image.mesh(ghost,'Manche');arm.position.set(.19*side,1.42,0);
    return {leg,arm};
  });
  const flyReflection=fly.clone();
  for(let m of flyReflection.children){m.material=m.material.clone();m.material.transparent=false;m.renderOrder=0}
  scene.add(flyReflection);flyReflection.scale.y=-1;
  let opened=0,last=0;
  function tick(t,s={},camera){
    const dt=min(.32,max(0,t-last));last=t;
    opened+=((s.awake?1:0)-opened)*(1-Math.exp(-dt*2.7));
    const traveller=scene.children.find(o=>o.name==='Vandraren');
    if(traveller){
      ghost.visible=traveller.visible;
      ghost.position.set(traveller.position.x+.039*sin(4*t),-.036,traveller.position.z);
      ghost.rotation.y=traveller.rotation.y+.18*sin(1.3*t);
      for(let i=0;i<legs.length;i++){
        const swing=sin(t*9.3+.68)*(i?.51:-.51)*min(1,(s.speed??0)*.51);
        legs[i].leg.rotation.x=swing;legs[i].arm.rotation.x=-.8*swing;
      }
    }else ghost.visible=false;
    if(camera&&s.z!==undefined){
      const f=clamp01((-6-s.z)/((camera.position.z-s.z)||.00001));
      const d=abs(s.z+(camera.position.z-s.z)*f+6);
      const alpha=.15+.85*clamp01((d-1.11)*1.71);
      rm.material.depthWrite=alpha>.97;rm.material.opacity=alpha;
    }

    const k=1-opened;
    bloom.scale.set(.075+.925*opened,.56+.44*opened,.075+.925*opened);
    bloom.rotation.y=.51*opened;
    const cycle=t*.32%1;
    pulse.scale.setScalar(.7+cycle*3.1);pulse.material.opacity=.86*(1-cycle)*opened;
    pulse.visible=opened>.012;
    fly.position.set(-2.7+k*.74*sin(t*1.32),.86+.44*k+.19*k*sin(t*3.1),3+k*.68*cos(t*.91));
    fly.rotation.y=.74*sin(t*1.37);
    wings[0].rotation.z=.15+k*.71*sin(t*35);wings[1].rotation.z=-wings[0].rotation.z;
    flyReflection.position.copy(fly.position);flyReflection.position.y*=-1;
    flyReflection.rotation.y=fly.rotation.y;
    for(let j=1;j<=2;j++)flyReflection.children[j].rotation.z=wings[j-1].rotation.z;
    for(let i=0;i<3;i++){
      let u=(t*.43+i/3)%1;
      const m=rings[i];m.position.set(s.x??0,.07,s.z??10);m.scale.setScalar(.23+2*u);m.material.opacity=(1-u)*.74;
    }
    wm.position.x=.12*sin(t*.71);reflections[2].position.x=wm.position.x;
    reflections[1].position.x=.39*sin(t*.42);
    wake.position.x=.24*sin(t*.75);
    lightStrokes.position.x=.065*sin(t*.66);
    lightStrokes.material.opacity=.46+.034*cos(t*1.53)+.07*opened;
    for(let i=0;i<uv.count;i++){
      const u=base[i*2],v=base[i*2+1];
      const d=hypot((u-.5)*66+2.7,(v-.5)*66+3);
      const wave=opened*.013*sin(2.6*d-t*2.7)*clamp01(1-d/6.7);
      uv.setXY(i,.5+(u-.5)*2.12+.0046*sin(v*132+t*.92)+wave,.62+(v-.5)*1.79+.0032*sin(71*u+127*v+t*.71)-wave*.76);
    }
    uv.needsUpdate=true;
  }
  tick(0);
  return {colliders,height,tick,cameraObstacles:[...colliders,...branches]};
}
