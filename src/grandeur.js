import * as T from 'three';
// The museum as a graphics card can show it: polished stone that really mirrors
// the hall, gold that carries the room on its surface, veins in the marble,
// nap on the velvet, and leaves and drapes that feel the draught. None of it is
// needed for the walk. Without a card the painted versions stay in place.
const {PI,sin,cos,abs,min,max}=Math;

// Seamless marble in three channels: cloud, dark vein, bright vein.
function veins(size=512){
  let seed=7219;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const lattice=n=>{const a=new Float32Array(n*n).map(r),s=x=>x*x*x*(x*(x*6-15)+10);return (u,v)=>{const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),f=s(x-i),g=s(y-j),at=(p,q)=>a[(q%n+n)%n*n+(p%n+n)%n];return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g}};
  const o=[3,6,12,24,48,96].map(lattice),fbm=(u,v,k=0)=>{let a=0,w=.5;for(let i=k;i<6;i++){a+=o[i](u,v)*w;w*=.5}return a*(k?2:1)};
  const d=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=x/size,v=y/size,a=fbm(u,v),b=fbm(u+.37,v+.61),c=fbm(u+a*.10,v+b*.10);
    // A vein is where two slow fields are equal, thin, broken and unevenly deep.
    const n1=abs(o[0](u+.12*b,v+.10*a)-o[1](u+.05*c,v)),n2=abs(o[1](u+.13*a,v+.07*b)-.5),fade=max(0,o[1](v,u)-.32)*1.5;
    const dark=max(0,1-n1*(16+30*o[2](u,v)))*min(1,fade+.15),fine=max(0,1-n2*46)*min(1,max(0,o[2](v+.2,u)-.35)*2.4),light=max(0,1-abs(o[0](v+.1*c,u+.1*a)-.47)*30)*o[2](u,v+.3);
    const i=4*(y*size+x);d[i]=255*min(1,max(0,.5+(c-.48)*1.7));d[i+1]=255*min(1,dark*.9+fine*.5);d[i+2]=255*min(1,light);d[i+3]=255;
  }
  const t=new T.DataTexture(d,size,size,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;
}

const head=`
uniform float clock,lit;uniform samplerCube room;uniform sampler2D stone;varying vec3 vAt;
vec3 worldly(vec3 n){return normalize((vec4(n,0.)*viewMatrix).xyz);}
// The hall is a box. Bend the reflected ray to its walls, so that a lamp seen in
// the gold is where the lamp is.
vec3 around(vec3 at,vec3 r,float blur){
  vec3 far=mix(vec3(-12.5,0.,-11.),vec3(12.5,11.8,at.z>14.?39.:15.),step(0.,r)),t=(far-at)/(r+sign(r)*1e-4+1e-5);
  vec3 hit=at+r*min(t.x,min(t.y,t.z));return textureLod(room,hit-vec3(0.,2.7,4.),blur).rgb;
}`;
const kinds={
  // Leaf over carved wood: soft where it is worn, almost a mirror on the ridges.
  metal:(tint,much,blur)=>({frag:`
{vec3 N=worldly(normal),E=normalize(vAt-cameraPosition),R=reflect(E,N);float k=1.-clamp(dot(N,-E),0.,1.),worn=texture2D(stone,vAt.xy*.9+vAt.zy*.7).r;
 vec3 seen=around(vAt,R,${blur}+1.6*worn),shade=clamp(vColor*1.5,0.,1.6);
 outgoingLight=mix(outgoingLight,outgoingLight*.46+seen*vec3(${tint})*(.55+.65*pow(k,4.))*(.35+.65*shade)*${much},lit);}`}),
  marble:(scale,polish,deep)=>({frag:`
{vec3 N=worldly(normal),a=abs(N);vec2 q=a.y>max(a.x,a.z)?vAt.xz:a.x>a.z?vAt.zy:vAt.xy;q+=floor(vAt.x*.17+vAt.z*.16)*vec2(.37,.61);
 vec3 m=texture2D(stone,q*${scale}).rgb,f=texture2D(stone,q*${scale}*3.7+.4).rgb;
 vec3 E=normalize(vAt-cameraPosition),R=reflect(E,N);float k=pow(1.-clamp(dot(N,-E),0.,1.),4.);
 outgoingLight*=mix(vec3(1.),(.62+.62*m.r+.16*f.r)*mix(vec3(1.),vec3(.40,.34,.36),min(1.,m.g*1.3)*${deep})+m.b*vec3(.30,.24,.18),lit);
 outgoingLight+=lit*around(vAt,R,2.+2.5*m.r)*(.035+.42*k)*${polish}*(1.-.5*m.g);}`}),
  glaze:much=>({frag:`
{vec3 N=worldly(normal),E=normalize(vAt-cameraPosition),R=reflect(E,N);float k=pow(1.-clamp(dot(N,-E),0.,1.),4.);outgoingLight=mix(outgoingLight,outgoingLight*.88+around(vAt,R,.6)*(.10+.75*k)*${much},lit);}`}),
  wood:much=>({frag:`
{vec3 N=worldly(normal),E=normalize(vAt-cameraPosition),R=reflect(E,N);float k=pow(1.-clamp(dot(N,-E),0.,1.),5.);outgoingLight+=lit*around(vAt,R,3.)*(.022+.36*k)*${much};}`}),
  // Pile stands up and lights at the edges. Silk damask turns with the eye.
  velvet:(edge,moves)=>({vert:moves?`
{float low=clamp((7.6-position.y)/6.,0.,1.);transformed.z+=lit*low*(.030*sin(clock*.61+position.x*2.1)+.014*sin(clock*1.37+position.x*5.+position.y*.8));transformed.x+=lit*low*.016*sin(clock*.47+position.y*.9);}`:'',frag:`
{vec3 N=worldly(normal)*(gl_FrontFacing?1.:-1.),E=normalize(cameraPosition-vAt);float k=1.-clamp(abs(dot(N,E)),0.,1.),pile=texture2D(stone,vAt.xy*3.1+vAt.zy*2.3).r;outgoingLight*=mix(1.,.80+.26*pile,lit);outgoingLight+=lit*vec3(${edge})*pow(k,2.6)*(.4+.6*pile)*clamp(vColor.g*2.,.2,1.4);}`}),
  damask:()=>({frag:`
{vec3 N=worldly(normal),E=normalize(vAt-cameraPosition),R=reflect(E,N);float silk=smoothstep(.10,.26,texture2D(map,vMapUv).g),k=pow(1.-clamp(dot(N,-E),0.,1.),2.);
 vec3 sheen=around(vAt,normalize(R+vec3(0.,.25,0.)),4.6);outgoingLight+=lit*silk*(sheen*vec3(.52,.27,.25)*(.30+1.1*k)+outgoingLight*.55);}`}),
  leaf:()=>({vert:`
{float up=max(0.,position.y-.8);transformed.x+=lit*up*up*(.020*sin(clock*.73+position.z*1.3+position.y)+.007*sin(clock*2.1+position.x*9.));transformed.z+=lit*up*up*(.016*cos(clock*.59+position.x*1.7+position.y*1.4));}`,frag:`
{vec3 N=worldly(normal)*(gl_FrontFacing?1.:-1.),E=normalize(vAt-cameraPosition),R=reflect(E,N);float k=pow(1.-clamp(dot(N,-E),0.,1.),4.);
 // Wax on the upper side, daylight through the blade from the windows.
 float through=clamp(-dot(N,normalize(vec3(-.75,.55,.2))),0.,1.);outgoingLight+=lit*(around(vAt,R,3.)*(.045+.30*k)+vColor*vec3(1.05,1.25,.35)*through*.55);}`}),
  // Oil under a picture lamp: brightest near the top, whites that stay paint.
  picture:(x,y,z,h)=>({frag:`
{float up=clamp((vAt.y-${(y-h/2).toFixed(2)})/${h.toFixed(2)},0.,1.),l=dot(outgoingLight,vec3(.3,.59,.11));vec3 c=outgoingLight*mix(1.,.86-.30*l*l,lit)*mix(vec3(1.),mix(vec3(.74,.76,.84),vec3(1.10,1.03,.90),smoothstep(0.,1.,up)),lit);
 vec3 N=worldly(normal),E=normalize(vAt-cameraPosition),R=reflect(E,N);float k=pow(1.-clamp(dot(N,-E),0.,1.),4.);outgoingLight=c+lit*around(vAt,R,2.2)*(.012+.34*k);}`}),
};
export function refine(scene,cloth,pictures){
  const clock={value:0},lit={value:0},room={value:null},stone={value:veins()},shared={clock,lit,room,stone};
  function coat(material,{vert='',frag}){
    if(!material||material.userData.grand)return;material.userData.grand=true;
    // Unlit pictures have no normal of their own to give.
    const basic=!!material.isMeshBasicMaterial;
    material.onBeforeCompile=s=>{
      Object.assign(s.uniforms,shared);
      s.vertexShader='uniform float clock,lit;varying vec3 vAt;'+(basic?'varying vec3 vFace;':'')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vert).replace('#include <project_vertex>','#include <project_vertex>\nvAt=(modelMatrix*vec4(transformed,1.)).xyz;'+(basic?'vFace=normalMatrix*normal;':''));
      s.fragmentShader=(basic?'varying vec3 vFace;\n':'')+s.fragmentShader.replace('#include <common>','#include <common>\n'+head+(material.vertexColors?'':'\n#define vColor vec3(.7)')).replace('#include <opaque_fragment>',(basic?'vec3 normal=normalize(vFace);\n':'')+frag+'\n#include <opaque_fragment>');
    };
    material.customProgramCacheKey=()=>'grand'+vert.length+':'+frag;material.needsUpdate=true;
  }
  // On turned stone the old drawn grain is pulled out like timber.
  for(const m of [cloth.pale,cloth.shell]){m.map=m.bumpMap=null;m.color.multiply(new T.Color(.86,.76,.66))}
  const {metal,marble,glaze,wood,velvet,damask,leaf,picture}=kinds;
  coat(cloth.gold,metal('1.25,.80,.33','1.55','1.4'));coat(cloth.gilt,metal('1.32,.98,.52','1.6','1.0'));coat(cloth.brass,metal('1.05,.62,.28','1.35','2.0'));
  coat(cloth.pale,marble('.47','1.','1.'));coat(cloth.shell,marble('.36','.9','1.'));coat(cloth.col,marble('.29','1.1','.9'));
  coat(cloth.ceramic,glaze('1.1'));coat(cloth.indigo,glaze('1.2'));
  for(const k of ['oak','black','inner','deep'])coat(cloth[k],wood(k==='inner'?'.7':'1.'));
  coat(cloth.velvet,velvet('.34,.13,.17',true));coat(cloth.seat,velvet('.40,.12,.10',false));coat(cloth.wall,damask());coat(cloth.leaves,leaf());
  for(const [m,y,h] of pictures)coat(m,picture(0,y,0,h));

  // ——— the polished floor
  const target=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter}),eye=new T.PerspectiveCamera(),bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),project=new T.Matrix4();
  const plane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4(),up=new T.Vector3(),look=new T.Vector3(),at=new T.Vector3();
  const floor=scene.children.find(m=>m.material?.uniforms?.visitor),below=[];let shot=0;
  const flat=()=>{below.length=0;for(const o of scene.children)if(o.visible&&(o===floor||o.isPoints||o.name==='Spegling i den nötta stenen'||o.name==='Mattan i mittgången'||o.userData.contact))below.push(o)};
  function mirror(renderer,cam,w,h){
    at.setFromMatrixPosition(cam.matrixWorld);if(at.y<.05)return;
    cam.getWorldDirection(look);up.set(0,1,0).transformDirection(cam.matrixWorld);
    // The same eye, as far below the stone as the real one is above it.
    eye.position.set(at.x,-at.y,at.z);eye.up.set(-up.x,up.y,-up.z);if(eye.up.lengthSq()<.01)eye.up.set(0,0,-1);
    eye.lookAt(at.x+look.x,-at.y-look.y,at.z+look.z);eye.up.set(0,1,0);eye.projectionMatrix.copy(cam.projectionMatrix);eye.updateMatrixWorld(true);eye.matrixWorldInverse.copy(eye.matrixWorld).invert();
    project.copy(bias).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
    // Cut at the surface, so that nothing from under the floor gets in the way.
    plane.set(up.set(0,1,0),-.004).applyMatrix4(eye.matrixWorldInverse);clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
    const p=eye.projectionMatrix.elements;q.set((Math.sign(clip.x)+p[8])/p[0],(Math.sign(clip.y)+p[9])/p[5],-1,(1+p[10])/p[14]);clip.multiplyScalar(2/clip.dot(q));p[2]=clip.x;p[6]=clip.y;p[10]=clip.z+1;p[14]=clip.w;
    const W=max(64,Math.ceil(w*.5)),H=max(64,Math.ceil(h*.5));if(target.width!==W||target.height!==H)target.setSize(W,H);
    flat();for(const o of below)o.visible=false;const old=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
    try{renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,eye)}finally{renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=auto;for(const o of below)o.visible=true}
    const u=floor.material.uniforms;u.hall.value=target.texture;u.hallMatrix.value.copy(project);u.stone.value=stone.value;u.real.value=1;
  }
  // One look around from the middle of the hall, kept for all the gold.
  function capture(renderer){
    const cube=new T.WebGLCubeRenderTarget(192,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),six=new T.CubeCamera(.1,70,cube);six.position.set(0,2.7,4);
    const hero=scene.children.filter(o=>o.name==='The wanderer'&&o.visible),old=renderer.getRenderTarget();for(const o of hero)o.visible=false;lit.value=0;
    try{six.update(renderer,scene)}finally{renderer.setRenderTarget(old);for(const o of hero)o.visible=true}
    room.value=cube.texture;lit.value=1;
  }
  return {clock,lit,
    before(renderer,cam,w,h){
      const frugal=scene.userData.frugal;
      if(++shot===2)capture(renderer);
      const fake=scene.children.filter(o=>o.name==='Spegling i den nötta stenen');
      if(shot>2&&!frugal){mirror(renderer,cam,w,h);for(const o of fake)o.visible=false}
      else floor.material.uniforms.real.value=0;
    }};
}
