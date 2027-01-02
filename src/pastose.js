import * as T from 'three';
// Paint with a body. What stands near enough for the brush to be seen is built
// from single loaded touches. Each has a ridge of paint pushed out along its
// edges, furrows after the bristles, two pigments that never quite mixed and
// an end where the brush ran dry. They lie on the form, follow it, and take
// their light from the moon and from the nearest lamp.
const {sin,cos,min,max,abs,floor,round,hypot,PI,exp}=Math,TAU=2*PI;
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>{x=sat(x);return x*x*(3-2*x)};
export const LAMPS=10;
// A telephone has a smaller screen and less room: fewer touches, a little wider.
export const sparing=()=>!!globalThis.matchMedia?.('(pointer:coarse)')?.matches;
export const dice=(seed=1)=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

// Sixteen touches on one sheet, two and two. Red is the height of the paint,
// green which of the two pigments, blue how steeply it falls to the side and
// alpha where there is any paint at all.
let sheet=null;
export function strokeSheet(){
  if(sheet||typeof document==='undefined')return sheet;
  const cw=256,ch=64,W=2*cw,H=8*ch,data=new Uint8Array(W*H*4);
  const table=new Float32Array(4096),r=dice(1888);for(let i=0;i<4096;i++)table[i]=r();
  const at=(i,j)=>table[(i*73+j*179&4095)],noise=(x,y)=>{const i=floor(x),j=floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return mix(mix(at(i,j),at(i+1,j),f),mix(at(i,j+1),at(i+1,j+1),f),g)};
  const h=new Float32Array(cw*ch),a=new Float32Array(cw*ch),two=new Float32Array(cw*ch);
  for(let k=0;k<16;k++){
    const S=k*17.31+5,full=k%4===3?.16:.06,split=.40+.16*at(k,9);
    for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){
      const v=(i+.5)/cw,u=(j+.5)/ch*2-1,o=i+j*cw,warp=.10*sin(v*5+S)+.05*sin(v*11+S*2);
      const lane=noise((u+warp)*4.2+S,v*1.1+S),hair=noise((u+warp)*13+S*3,v*2.2+S*2),fine=noise((u+warp)*31+S*5,v*4+S);
      // It comes down round, holds its width and lifts off hair by hair.
      const start=.030+.085*u*u+.035*lane,end=.76+full+.20*(lane-.35)+.07*(hair-.5)-.07*u*u,half=.80+.13*(noise(v*5+S,k+.5)-.5)+.05*(noise(v*17+S,k+7.5)-.5)-.10*smooth((v-.7)/.3);
      const dry=smooth((v-.42)/.5),worn=smooth((.62*hair+.38*lane+.30-dry*(.50-.6*full))/.12);
      const cover=min(smooth((v-start)/.022+.5),smooth((end-v)/.035+.5),smooth((half-abs(u))/.055+.5),worn);
      const lip=exp(-(((abs(u)-half+.13)/.085)**2)),lift=exp(-(((v-end+.055)/.035)**2)),dent=exp(-(((v-start-.05)/.05)**2));
      a[o]=cover;two[o]=smooth(((noise((u+warp)*2.3+S*7,v*1.3+S*3)*.75+.25*hair)-split)/.13);
      h[o]=cover*sat(.40+.42*(hair-.5)+.24*(fine-.5)+.34*lip*(1-.45*dry)+.24*lift-.12*dent-.10*dry);
    }
    const ox=(k&1)*cw,oy=(k>>1)*ch;
    for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){
      const o=i+j*cw,q=((oy+j)*W+ox+i)*4,fall=j&&j<ch-1?(h[o+cw]-h[o-cw])*1.9:0;
      data[q]=255*h[o];data[q+1]=255*two[o];data[q+2]=255*sat(.5+.5*fall);data[q+3]=255*a[o];
    }
  }
  sheet=new T.DataTexture(data,W,H,T.RGBAFormat);sheet.generateMipmaps=true;sheet.minFilter=T.LinearMipmapLinearFilter;sheet.magFilter=T.LinearFilter;sheet.anisotropy=4;sheet.needsUpdate=true;sheet.userData={shared:true};return sheet;
}

// The light over a place at night. One moon, and whichever lamps are nearest.
export function makeNight({moon=[.47,.56,-.68],fog=0x38528a,thick=.0071}={}){
  const all=[],lamps=Array.from({length:LAMPS},()=>new T.Vector4(0,-999,0,0)),spot=new T.Vector3(),ahead=new T.Vector3();
  const shared={clock:{value:0},lamps:{value:lamps},moon:{value:new T.Vector3(...moon).normalize()},shine:{value:1},wick:{value:1},grain:{value:.0012},gale:{value:0},alive:{value:1},tread:{value:Array.from({length:6},()=>new T.Vector4(1e4,1e4,0,0))},fogColor:{value:new T.Color(fog)},fogDensity:{value:thick},key:{value:new T.Vector4(0,-999,0,0)},sheet:{value:null}};
  return {shared,all,
    lamp(x,y,z,power=1,own=null){const q={x,y,z,power,own};all.push(q);return q},
    // Lamps do not jump in and out of the list: each one swells and fades by
    // its distance, so the ones that change places are already dark.
    tick(t,cam,{day=0,state=null,height=720}={}){
      shared.clock.value=t;shared.sheet.value??=strokeSheet();shared.wick.value=1-.94*day;
      if(!cam)return;
      const face=cam.userData?.portrait||0,e=cam.matrixWorld.elements,k=shared.key.value;k.set(cam.position.x-e[0]*1.1+e[4]*.75,cam.position.y-e[1]*1.1+e[5]*.75,cam.position.z-e[2]*1.1+e[6]*.75,.47*face*(1-.6*day));
      cam.getWorldDirection(ahead);spot.copy(cam.position).addScaledVector(ahead,7);
      shared.grain.value=2*Math.tan((cam.fov||55)*PI/360)/(cam.zoom||1)/height;
      for(const q of all)q.d=(q.x-spot.x)**2+(q.y-spot.y)**2+(q.z-spot.z)**2;
      const near=all.length>LAMPS?all.filter(q=>q.d<40*40).sort((a,b)=>a.d-b.d):all,edge=near.length>=LAMPS?near[LAMPS-1].d:1e9;
      for(let i=0;i<LAMPS;i++){const q=near[i];if(!q){lamps[i].set(0,-999,0,0);continue}const own=q.own?q.own(state):1;lamps[i].set(q.x,q.y,q.z,q.power*own*(edge<1e8?sat((edge-q.d)/(edge*.3+1)):1))}
    }};
}

export const light=`
uniform vec4 lamps[${LAMPS}];uniform vec4 key;uniform vec3 moon;uniform float wick,shine;
// Warm light reaches round a form a little, the way it does in fog.
float lampLight(vec3 w,vec3 n,inout vec3 way){
 float sum=0.;
 for(int i=0;i<${LAMPS};i++){
  vec3 d=lamps[i].xyz-w;float q=dot(d,d),k=lamps[i].w*wick*exp(-q*.095);
  if(k<.004)continue;
  d*=inversesqrt(q+.0001);float f=max(0.,dot(n,d)*.62+.38);k*=f*f;sum+=k;way+=d*k;
 }
 if(key.w>.001){vec3 d=key.xyz-w;float q=dot(d,d);d*=inversesqrt(q+.0001);float f=max(0.,dot(n,d)*.66+.34),k=key.w*f*f/(1.+q*.10);sum+=k;way+=d*k;}
 return sum;
}
float moonLight(vec3 n){return shine*smoothstep(-.30,.92,dot(n,moon));}
// Shadows turn towards ultramarine, not towards black.
vec3 toned(vec3 c,float m,float l,float up){
 vec3 shade=c*vec3(.33,.38,.55)+vec3(.0025,.0065,.022),open=c*vec3(.86,.97,1.13)+vec3(.006,.013,.026);
 vec3 o=mix(shade,open,min(1.,.27+.20*up+.60*m));
 return o+(c*vec3(1.42,.92,.36)+vec3(.046,.023,.002))*l;
}`;
const vertex=`
attribute vec3 color;attribute vec4 along,mark;
uniform vec3 diffuse;uniform float clock,grain,fringe,lod,how;uniform vec2 reach;
#ifdef STEMS
 attribute float tag;uniform float gale;uniform vec4 tread[6];
#endif
#ifdef CANOPY
 attribute float tag;uniform float gale;
#endif
#ifdef SWINGING
 uniform vec4 sway;
#endif
#ifdef LIVING
 uniform float alive;
#endif
#ifdef DRAPED
 // Cloth lies outside the legs: a knee pushes the hem, and it swings back late.
 attribute float tag;uniform vec4 leg0,leg1,swell,hem;uniform vec2 fold;
 float soft01(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
 vec2 pushed(vec3 r,vec4 g,vec2 s){
  float t=clamp(-r.y/.42,0.,1.),leg=t<1.?mix(0.,max(g.x,s.x),t):mix(g.x,mix(g.y,s.y,.5),clamp((-r.y-.42)/.4,0.,1.));
  float near=1.-soft01((abs(r.x-mix(g.z,g.w,clamp(-r.y/.82,0.,1.)))-.07)/(.13*fold.y+.05));
  return near*vec2(max(0.,leg+.135+tag-max(r.z,0.)),max(0.,.13-leg+min(r.z,0.)));
 }
 vec3 drape(vec3 r){
  float depth=clamp(-r.y/.8,0.,1.),d2=depth*depth;vec2 p=max(pushed(r,leg0,swell.xy),pushed(r,leg1,swell.zw));
  float f=.012*sin(9.*atan(r.x,r.z)+fold.x*12.566)*d2*(.4+hem.w),twist=hem.z*d2;
  return vec3(r.x+hem.x*d2+r.z*twist+r.x*f*2.,r.y,r.z+(r.z>=0.?p.x:-p.y)*soft01(depth*5.)+hem.y*d2-r.x*twist+r.z*f*2.);
 }
#endif
varying vec3 vTone,vOther,vRake;varying vec4 vMark;varying vec2 vCloth;varying vec3 vSurf;varying float vRim,vDeep;
#include <skinning_pars_vertex>
${light}
float h1(float n){return fract(sin(n*91.345)*47453.5453);}
void main(){
 vec3 p=position;float touch=step(.0001,mark.w);
 #ifdef DRAPED
  p=drape(p);
 #endif
 #ifdef SWINGING
  {float d=clamp((.215-p.y)*3.6,0.,1.35);d*=d;p.x+=sway.x*d+p.z*sway.z*d;p.z+=sway.y*d-p.x*sway.z*d;
   // A beard hangs on the jaw.
   p.y-=sway.w*.026*smoothstep(.062,.035,p.y)*smoothstep(.035,.085,p.z);}
 #endif
 #ifdef LIVING
  // Wet paint is never quite still: every touch creeps along its own track.
  p+=along.xyz*touch*alive*.0030*sin(clock*1.15+mark.z*241.);
 #endif
 #ifdef USE_SKINNING
  // Whoever has bones is moved by them.
  mat4 limb=bindMatrixInverse*(skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w))*bindMatrix;
  vec4 w=modelMatrix*(limb*vec4(p,1.));mat3 turn=mat3(modelMatrix)*mat3(limb);
 #else
  vec4 w=modelMatrix*vec4(p,1.);mat3 turn=mat3(modelMatrix);
 #endif
 vec3 N=turn*normal;N*=inversesqrt(max(dot(N,N),1e-8));
 #ifdef STEMS
  // Rooted in the ground: bends as a whole, and out of the way of a boot.
  float high=max(0.,tag),bent=min(high,1.),gust=.5+.5*sin(clock*.9+w.x*.31+w.z*.22);
  w.x+=high*(.009*sin(clock*1.6+w.x*.5+w.z*.4)+gale*(.030+.028*gust));w.z+=high*.007*cos(clock*1.2+w.x*.3);
  vec2 off=vec2(0.);for(int i=0;i<6;i++){vec2 d=w.xz-tread[i].xy;float l=length(d);if(l<1.15)off+=d/max(l,.08)*.62*(1.-smoothstep(.12,1.15,l))*tread[i].z;}
  float m_=length(off);off*=min(1.,.8/max(m_,.001));w.xz+=off*bent*.55;w.y-=dot(off,off)*bent*.22;
 #endif
 #ifdef CANOPY
  // The flames of a tree move as the tree does.
  float sweep=sin(clock*1.52+position.x*.41+position.z*.35+position.y*.06);
  w.x+=tag*(.004*sweep+gale*(.029+.021*sweep));w.z+=.003*tag*cos(clock+position.x*.2);
 #endif
 vec3 E=cameraPosition-w.xyz;float far=length(E);E/=far;
 #ifdef STEMS
  if(dot(N,E)<0.)N=-N;N=normalize(N+vec3(0.,.55,0.));
 #endif
 vec3 way=vec3(0.),side=vec3(0.);float s=mark.z,facing=dot(N,E);
 // Neighbouring touches catch the light a little differently.
 vec3 tilt=normalize(N+touch*.34*(vec3(h1(s),h1(s+3.1),h1(s+5.7))-.5));
 float l=lampLight(w.xyz,tilt,way),m=moonLight(tilt),up=.5+.5*tilt.y,lit=clamp(.62*m+1.15*l,0.,1.);
 float half_=mark.w*.5;
 #ifdef LIVING
  half_*=1.+alive*.13*sin(clock*.9+mark.z*377.);
 #endif
 if(touch>.5){
  vec3 A=normalize(turn*along.xyz),flat_=normalize(cross(N,A)+1e-5),face=normalize(cross(E,A)+1e-5);
  if(dot(flat_,face)<0.)face=-face;
  // Where the form turns away, the touch turns to the eye and breaks the outline.
  side=normalize(mix(flat_,face,smoothstep(.62,.10,abs(facing))*fringe));
  // The light touches are only laid where there is light, the dark ones where it ends.
  half_*=along.w>.02?mix(1.,smoothstep(.10,.55,lit),along.w):along.w<-.02?mix(1.,1.-.75*smoothstep(.35,.9,lit),-along.w):1.;
  float least=far*grain*.78;half_=half_>.0004?max(half_,least):0.;
  // The further off, the fewer: each goes out by itself, long before it is left out.
  float away=mix(reach.y,reach.x,uv.x);half_*=1.-smoothstep(away*.80,away*.97,far);
  w.xyz+=side*mark.x*half_;
 }
 vec3 c=color*color*diffuse;
 l=l/(1.+.42*l);
 vTone=mix(c,toned(c,m,l,up),how);
 vec3 kin=c*mix(vec3(1.30,1.10,.74),vec3(.72,.98,1.36),step(.5,h1(s+11.3)));
 vOther=mix(kin,toned(kin,m,l,up),how);
 vec3 L=normalize(moon*shine*.55+way*1.6+vec3(0.,.12,0.));
 vRake=vec3(-dot(side,L),max(0.,dot(tilt,normalize(L+E))),lit);
 vRim=1.-abs(facing);vMark=vec4(mark.xyz,touch);vCloth=uv;vSurf=N;
 vec4 e=viewMatrix*w;vDeep=-e.z;gl_Position=projectionMatrix*e;
}`;
const fragment=`
uniform sampler2D sheet;uniform vec3 fogColor;uniform float fogDensity,lod,gloss;
#ifdef WOVEN
uniform sampler2D weave;
#endif
varying vec3 vTone,vOther,vRake;varying vec4 vMark;varying vec2 vCloth;varying vec3 vSurf;varying float vRim,vDeep;
void main(){
 vec3 c=vTone;
 if(vMark.w>.5){
  float k=vMark.z*16.,row=floor(k*.5),col=floor(mod(k,2.));
  vec4 s=texture2D(sheet,vec2((col+.012+.976*vMark.y)*.5,(row+.5+.47*vMark.x)*.125));
  if(s.a<.44)discard;
  float fall=(s.b-.5)*2.;
  c=mix(c,vOther,.74*s.g);
  c*=.60+.82*s.r;
  // The ridge shades one side of the touch and shines on the other.
  float rake=fall*vRake.x;
  c*=1.+clamp(rake*1.35,-.42,.55);
  c+=(vec3(.55,.66,.78)*.09+c*.55)*max(0.,rake)*(.35+.65*vRake.z)*smoothstep(.1,.6,s.r);
  c+=vec3(.95,.97,.90)*pow(vRake.y,24.)*s.r*gloss*vRake.z;
 }else{
  #ifdef WOVEN
   vec3 q=texture2D(weave,vCloth).rgb;c*=.34+1.05*q*q;
  #endif
  // The first thin layer is darker than what goes on top of it, and he draws
  // round things in Prussian blue.
  float under=1.-smoothstep(lod*.72,lod,vDeep);
  c=mix(c,c*vec3(.55,.58,.70),.72*under);
  c=mix(c,vec3(.006,.011,.034),smoothstep(.60,.93,vRim)*.80);
 }
 c=mix(c,fogColor,1.-exp(-fogDensity*fogDensity*vDeep*vDeep));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
export function pasteMaterial(night,{weave=null,stems=false,canopy=false,draped=false,swinging=false,living=false,color=null,near=6.5,lod=20,fringe=.85,how=1,gloss=.085}={}){
  const uniforms={...night.shared,diffuse:{value:color||new T.Color(1,1,1)},lod:{value:lod},fringe:{value:fringe},how:{value:how},gloss:{value:gloss},reach:{value:new T.Vector2(near,lod)},weave:{value:weave}},defines={};
  if(weave)defines.WOVEN='';if(stems)defines.STEMS='';if(canopy)defines.CANOPY='';if(living||swinging||draped)defines.LIVING='';if(swinging){defines.SWINGING='';uniforms.sway={value:new T.Vector4()}}
  if(draped){defines.DRAPED='';for(const k of ['leg0','leg1','swell','hem'])uniforms[k]={value:new T.Vector4()};uniforms.fold={value:new T.Vector2(0,1)}}
  const m=new T.ShaderMaterial({uniforms,defines,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide});
  m.color=uniforms.diffuse.value;m.userData.paste=true;return m;
}
// Skin, hair and whatever else has its own painted colours stands in the same
// light as the coat below it. how: how much of it.
// grain: a weave to give smooth skin the tracks of a brush.
export function standInLight(material,night,how=1,grain=null){
  const own={value:how};material.userData.lit=own;
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{lamps:night.shared.lamps,key:night.shared.key,moon:night.shared.moon,wick:night.shared.wick,shine:night.shared.shine,howLit:own,tracks:{value:grain}});
    s.vertexShader='uniform float howLit;varying vec3 vNightA,vNightB;varying vec2 vTrack;\n'+light+'\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     vTrack=vec2(position.x+position.y*.45,position.z+position.y*.85)*6.5;
     {vec4 w_=modelMatrix*vec4(transformed,1.);vec3 n_=mat3(modelMatrix)*normal;float ll=dot(n_,n_);n_=ll>1e-8?n_*inversesqrt(ll):vec3(0.,1.,0.);
      vec3 way_=vec3(0.);float l_=lampLight(w_.xyz,n_,way_),m_=moonLight(n_);l_=l_/(1.+.42*l_);float up_=.5+.5*n_.y;
      vec3 none=toned(vec3(0.),m_,l_,up_);vNightB=mix(vec3(0.),none,howLit);vNightA=mix(vec3(1.),toned(vec3(1.),m_,l_,up_)-none,howLit);}`);
    s.fragmentShader='varying vec3 vNightA,vNightB;varying vec2 vTrack;uniform sampler2D tracks;\n'+s.fragmentShader.replace('#include <opaque_fragment>',(grain?'{vec3 q_=texture2D(tracks,vTrack).rgb;outgoingLight*=.60+.62*q_*q_+vec3(.05,.02,-.03)*(q_.g-.6);}\n':'')+'outgoingLight=outgoingLight*vNightA+vNightB;\n#include <opaque_fragment>');
  };
  material.customProgramCacheKey=()=>'in the light'+(grain?' with tracks':'');material.needsUpdate=true;return material;
}

// The widest a touch can be, from the middle to the edge, in metres.
const HALF=.5;
const C=new T.Color(),D=new T.Color(),hsl={h:0,s:0,l:0},ink=new T.Color(0x0c1433);
// One colour, as it comes off the palette: never the same twice.
export function wander(c,r,much=1,out=new T.Color()){
  out.copy(c).getHSL(hsl);const q=r();
  hsl.h+=(r()-.5)*.06*much;hsl.s=sat(hsl.s*(1+(r()-.5)*.5*much));hsl.l=min(.96,max(.012,hsl.l*(1+(r()-.5)*.58*much)));
  out.setHSL((hsl.h+1)%1,hsl.s,hsl.l);
  if(q<.04*much)out.lerp(D.setHex(q<.02?0xc98a3b:0x2f5fae),.28);return out;
}
// A pile of touches and the thin paint under them.
export class Paste{
  constructor(seed=7){this.r=dice(seed);this.p=[];this.n=[];this.c=[];this.a=[];this.m=[];this.uv=[];this.under=[];this.over=[];this.tag=[];this.laid=[]}
  get size(){return this.p.length/3}
  point(p,n,c,uv=[0,0],tag=0){this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.c.push(c.r,c.g,c.b);this.a.push(0,1,0,0);this.m.push(0,0,0,0);this.uv.push(uv[0],uv[1]);this.tag.push(tag);return this.p.length/3-1}
  face(...ids){this.under.push(...ids)}
  // path: points, normals: one for each (or one for all). half: metres.
  // temper: 1 a light, -1 a shadow, 0 the body of the colour. rise: how high
  // above its root each point is, for whatever grows.
  touch(path,normals,half,color,{temper=0,seed=this.r(),rise=null,tag=0,swell=.2}={}){
    const n=path.length,from=this.p.length/3,one=typeof normals[0]==='number',many=Array.isArray(color),thick=Array.isArray(half);
    for(let k=0;k<n;k++){
      const a=path[max(0,k-1)],b=path[min(n-1,k+1)],q=path[k],N=one?normals:normals[k],l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1,v=k/(n-1),h=thick?half[k]:half*(1-swell+swell*sin(PI*min(1,.12+v)));
      for(const u of [-1,1]){this.p.push(q[0],q[1],q[2]);this.n.push(N[0],N[1],N[2]);const c=many?color[k]:color;this.c.push(c.r,c.g,c.b);this.a.push((b[0]-a[0])/l,(b[1]-a[1])/l,(b[2]-a[2])/l,temper);this.m.push(u,v,seed*.9999,h);this.uv.push(0,v);this.tag.push(rise?rise[k]:tag)}
      if(k){const j=from+k*2;this.over.push(j-2,j-1,j,j-1,j+1,j)}
    }
    this.laid.push(from,n);return this;
  }
  // ranked: the first ones are seen from afar, the last only from close by.
  geometry({ranked=true,woven=false}={}){
    const g=new T.BufferGeometry(),N=this.p.length/3,ids=this.over,total=this.laid.length/2;
    if(ranked){
      const order=Uint32Array.from({length:total},(_,i)=>i),at=new Uint32Array(total);for(let i=total-1;i>0;i--){const j=floor(this.r()*(i+1)),k=order[i];order[i]=order[j];order[j]=k}
      for(let i=0,q=0;i<total;i++){at[i]=q;q+=(this.laid[i*2+1]-1)*6}
      const old=ids.slice();let q=0;order.forEach((k,rank)=>{const n=(this.laid[k*2+1]-1)*6,v=this.laid[k*2];for(let i=0;i<n;i++)ids[q++]=old[at[k]+i];for(let i=0;i<this.laid[k*2+1]*2;i++)this.uv[(v+i)*2]=rank/total});
    }
    const b=(a,k)=>{const o=new Int8Array(N*4);for(let i=0;i<N;i++)for(let j=0;j<k;j++)o[i*4+j]=max(-127,min(127,round(a[i*k+j]*127)));return new T.BufferAttribute(o,4,true)};
    // Colours are kept as square roots, so eight bits are enough in the dark.
    const c=new Uint8Array(N*4),m=new Int16Array(N*4),fine=!this.under.length||!woven,w=fine?new Uint16Array(N*2):new Float32Array(this.uv);if(fine)for(let i=0;i<N*2;i++)w[i]=65535*sat(this.uv[i]);for(let i=0;i<N;i++){for(let j=0;j<3;j++)c[i*4+j]=round(255*Math.sqrt(sat(this.c[i*3+j])));const o=i*4;m[o]=32767*this.m[o];m[o+1]=32767*this.m[o+1];m[o+2]=32767*this.m[o+2];m[o+3]=32767*min(1,this.m[o+3]/HALF)}
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',b(this.n,3));g.setAttribute('along',b(this.a,4));g.setAttribute('color',new T.BufferAttribute(c,4,true));g.setAttribute('mark',new T.BufferAttribute(m,4,true));if(this.tag.some(v=>v))g.setAttribute('tag',new T.Float32BufferAttribute(this.tag,1));g.setAttribute('uv',new T.BufferAttribute(w,2,fine));
    g.setIndex(this.under.concat(ids));g.userData.base=this.under.length;g.userData.full=this.under.length+ids.length;return g;
  }
}
// A swept surface with its own directions: round it, and along it.
export class Sleeve{
  constructor(v,colors,first,n,m){
    this.n=n;this.m=m;this.v=v;this.c=colors;this.first=first;const N=this.N=new Float32Array((m+1)*(n+1)*3),P=(i,j,k)=>v[(first+i*(n+1)+j)*3+k];
    this.girth=[];this.run=[0];
    for(let i=0;i<=m;i++){
      let g=0,l=0;const mid=[0,0,0];
      for(let j=0;j<=n;j++){for(let k=0;k<3;k++)mid[k]+=P(i,j,k)/(n+1);if(j)g+=hypot(P(i,j,0)-P(i,j-1,0),P(i,j,1)-P(i,j-1,1),P(i,j,2)-P(i,j-1,2));if(i)l+=hypot(P(i,j,0)-P(i-1,j,0),P(i,j,1)-P(i-1,j,1),P(i,j,2)-P(i-1,j,2))/(n+1)}
      this.girth.push(g);if(i)this.run.push(this.run[i-1]+l);
      for(let j=0;j<=n;j++){
        const a=j?j-1:n-1,b=j<n?j+1:1,c=max(0,i-1),d=min(m,i+1),U=[0,1,2].map(k=>P(i,b,k)-P(i,a,k)),V=[0,1,2].map(k=>P(d,j,k)-P(c,j,k));
        let x=U[1]*V[2]-U[2]*V[1],y=U[2]*V[0]-U[0]*V[2],z=U[0]*V[1]-U[1]*V[0];const s=x*(P(i,j,0)-mid[0])+y*(P(i,j,1)-mid[1])+z*(P(i,j,2)-mid[2])<0?-1:1,q=hypot(x,y,z)||1,o=(i*(n+1)+j)*3;N[o]=x*s/q;N[o+1]=y*s/q;N[o+2]=z*s/q;
      }
    }
    // A row that has shrunk to a point borrows the way its neighbour faces.
    for(const [i,k] of [[0,1],[m,m-1]])if(this.girth[i]<.02&&m>1)for(let j=0;j<=n;j++)for(let q=0;q<3;q++)N[(i*(n+1)+j)*3+q]=N[(k*(n+1)+j)*3+q];
    this.length=this.run[m];this.up=P(m,0,1)>P(0,0,1);
  }
  row(s){const R=this.run;let i=0;while(i<this.m-1&&s>R[i+1])i++;return [i,sat((s-R[i])/max(1e-6,R[i+1]-R[i]))]}
  round(s){const [i,f]=this.row(s);return mix(this.girth[i],this.girth[i+1],f)}
  // Where one is at u round and s along, and which way that place faces.
  at(u,s,lift=0){
    const {n,v,first,N}=this,[i,f]=this.row(s);u-=floor(u);const x=u*n,j=min(n-1,floor(x)),g=x-j,a=i*(n+1)+j,b=a+n+1,p=[0,0,0],q=[0,0,0];
    for(let k=0;k<3;k++){const V=o=>v[(first+o)*3+k],W=o=>N[o*3+k];p[k]=mix(mix(V(a),V(a+1),g),mix(V(b),V(b+1),g),f);q[k]=mix(mix(W(a),W(a+1),g),mix(W(b),W(b+1),g),f)}
    const l=hypot(...q)||1;for(let k=0;k<3;k++){q[k]/=l;p[k]+=q[k]*lift}return [p,q];
  }
  tint(u,s,out){const {n,c,first}=this,[i,f]=this.row(s);u-=floor(u);const o=(first+(f>.5?i+1:i)*(n+1)+min(n,round(u*n)))*3;return out.setRGB(c[o],c[o+1],c[o+2])}
}
// Cover a sleeve, a skirt or a hat with touches in the way the cloth falls.
// way: 'down' along the form, 'round' about it.
export function cover(out,S,{w=.028,len=.13,dense=1,way='down',wild=.2,flow=.30,lights=.22,lines=.09,much=1,lift=.0016,tag=0,points=4,skip=null}={}){
  if(sparing()){dense*=.80;w*=1.14}
  const r=out.r,down=way==='down',total=S.length,c=new T.Color(),d=new T.Color(),turn=r()*TAU,waves=1+floor(r()*2);if(total<.012)return out;
  // The cloth pulls the same way over a whole fold, and the next one answers.
  const pull=(u,s)=>flow*(sin(TAU*u*waves+turn+s*5.5)+.5*sin(TAU*u*(waves+2)-turn*2+s*11));
  // A hem, a cuff or a hatband is a band of its own: it is painted round.
  if(down)for(let i=0;i<S.m;){S.tint(0,S.run[i]+1e-4,c);let k=i+1;while(k<S.m){S.tint(0,S.run[k]+1e-4,d);if(abs(d.r-c.r)+abs(d.g-c.g)+abs(d.b-c.b)>.05)break;k++}
    const a=S.run[i],b=S.run[k],g=S.round((a+b)/2);if(b-a<len*.62&&b-a>w*.3&&g>.12&&(i>0||k<S.m)){const n=max(3,round(g/(len*.55))),rows=max(1,round((b-a)/(w*.7)));
      for(let y=0;y<rows;y++)for(let q=0;q<n;q++){const u0=(q+r())/n,s=mix(a,b,(y+.5+(r()-.5)*.4)/rows),L=len*(.6+.4*r()),P=[],Q=[];S.tint(u0,s,c);for(let e=0;e<points;e++){const [p,m]=S.at(u0+(e/(points-1)-.5)*L/g,sat((s+(r()-.5)*w*.2)/total)*total,lift*(1.5+2*r()));P.push(p);Q.push(m)}out.touch(P,Q,min(w*.5,(b-a)*.75/rows)*(.85+.3*r()),wander(c,r,much),{temper:0,tag})}}
    i=k}
  const step=(down?len*.50:w*.74)/dense;
  for(let s0=down?-len*.35:w*.3;s0<total;s0+=step){
    const mid=min(total*.999,max(0,s0+(down?len*.5:0))),girth=S.round(mid);if(girth<.03)continue;
    const count=max(3,round(girth/(down?w*.80:len*.52)*dense));
    for(let q=0;q<count;q++){
      const u0=(q+r()*.95)/count,a=r(),kind=a<lines?-1:a<lines+lights?1:0,L=len*(.62+.72*r())*(kind<0?1.35:kind?.8:1);
      let from=down?s0+r()*step:s0+(r()-.5)*step*.8,to=down?from+L:from;from=min(total,max(0,from));to=min(total,max(0,to));
      if(down&&to-from<L*.34)continue;
      const m=(from+to)/2,round_=max(.05,S.round(m));S.tint(u0,m,c);
      if(skip&&skip(u0,m/total,c))continue;
      // Not over a seam into another colour.
      if(down){for(const e of [from,to]){S.tint(u0,e,d);if(abs(d.r-c.r)+abs(d.g-c.g)+abs(d.b-c.b)>.16){const g=e===from?1:-1;if(e===from)from=mix(from,m,.8);else to=mix(to,m,.8)}}if(to-from<w*.9)continue}
      const lean=((r()-.5)*wild+pull(u0,m))*L/round_,bow=(r()-.5)*.36*L/round_,high=lift*(1+1.4*r())+(kind>0?.0024:kind<0?.0011:0),P=[],Q=[];
      for(let k=0;k<points;k++){
        const v=k/(points-1),e=S.up?1-v:v,s=down?mix(from,to,e):sat((from+(sin(PI*v)-.5)*wild*w)/total)*total,u=down?u0+lean*(v-.5)+bow*sin(PI*v):u0+(v-.5)*L/round_,[p,n]=S.at(u,s,high);P.push(p);Q.push(n);
      }
      const col=wander(c,r,much);if(kind<0)col.lerp(ink,.72);else if(kind>0){col.getHSL(hsl);col.setHSL(hsl.h,hsl.s*.92,min(.94,hsl.l*1.45+.06))}
      out.touch(P,Q,w*.5*(kind<0?.42:kind?.52:.82+.42*r()),col,{temper:kind*(kind<0?.7:1),tag});
    }
  }
  return out;
}
// A lock of hair: one or two touches from the root to the tip.
export function comb(out,S,{w=.012,count=2,much=.8,lift=.0008,tag=0,points=5}={}){
  const r=out.r,c=new T.Color();
  for(let k=0;k<count;k++){
    const u0=(k+r()*.8)/count+.13,P=[],Q=[],from=S.length*.12*r(),to=S.length*(.82+.2*r());S.tint(u0,S.length*.4,c);
    for(let i=0;i<points;i++){const [p,n]=S.at(u0+.10*sin(i*1.3+k),min(S.length,mix(from,to,i/(points-1))),lift*(1+2*r()));P.push(p);Q.push(n)}
    const kind=r()<.24?1:r()<.12?-1:0,col=wander(c,r,much);if(kind>0){col.getHSL(hsl);col.setHSL(hsl.h,hsl.s,min(.9,hsl.l*1.6+.04))}else if(kind<0)col.lerp(ink,.6);
    out.touch(P,Q,w*.5*(kind?.6:1),col,{temper:kind*.9,tag});
  }
  return out;
}
// Turn what villagers.brush() swept into painted cloth, hair or straw.
// loose: only the touches, with nothing under them.
export function paintOver(k,material,{kind='cloth',seed=1,scale=1,loose=false,...o}={}){
  const {v,colors,uv,ids,grids}=k.raw,out=new Paste(seed*7919+13);
  grids.forEach((g,at)=>{
    const S=g.sleeve=new Sleeve(v,colors,g.first,g.n,g.m);if(loose)return;const from=out.size,count=(g.n+1)*(g.m+1),tag=o.tag?o.tag(at,g):0;
    for(let i=0;i<count;i++){const q=g.first+i;C.setRGB(colors[q*3],colors[q*3+1],colors[q*3+2]);out.point([v[q*3],v[q*3+1],v[q*3+2]],[S.N[i*3],S.N[i*3+1],S.N[i*3+2]],C,[uv[q*2],uv[q*2+1]],tag)}
    if(from!==g.first)throw Error('Every sweep starts where the last one ended');
  });
  if(!loose)for(const i of ids)out.under.push(i);
  grids.forEach((g,at)=>{
    const S=g.sleeve,wide=max(...S.girth),tag=o.tag?o.tag(at,g):0,how=o.how?.(at,g,S)||{};if(how.none)return;
    if(kind==='hair'&&wide<.16)comb(out,S,{w:min(.02,wide*.30)*scale,tag,...how});
    else if(wide<.15)comb(out,S,{w:min(.022,wide*.34)*scale,count:S.length>.1?5:2,tag,...how});
    else cover(out,S,{w:.036*scale,len:.170*scale,tag,...(kind==='hair'?{w:.016*scale,len:.10*scale,lights:.2}:{}),...how});
  });
  const mesh=new T.Mesh(out.geometry({woven:true}),material);mesh.userData.touches=out.over.length/6;return mesh;
}
// Which way skin faces. With its sweeps at hand every one is asked; without
// them the whole shape is, and away from its middle is out.
export function outward(geometry,k=null){
  const at=geometry.attributes.position,N=new Float32Array(at.count*3);
  if(k)for(const g of k.raw.grids){const S=new Sleeve(k.raw.v,k.raw.colors,g.first,g.n,g.m);N.set(S.N,g.first*3)}
  else{geometry.computeVertexNormals();const n=geometry.attributes.normal.array,mid=[0,0,0];for(let i=0;i<at.count;i++){mid[0]+=at.getX(i)/at.count;mid[1]+=at.getY(i)/at.count;mid[2]+=at.getZ(i)/at.count}
    let s=0;for(let i=0;i<at.count;i++)s+=n[i*3]*(at.getX(i)-mid[0])+n[i*3+1]*(at.getY(i)-mid[1])+n[i*3+2]*(at.getZ(i)-mid[2]);for(let i=0;i<n.length;i++)N[i]=s<0?-n[i]:n[i]}
  geometry.setAttribute('normal',new T.BufferAttribute(N,3));return geometry;
}
// As many touches as can be seen from here, and always the paint underneath.
export function detail(mesh,far,near=6.5,lod=20){const g=mesh.geometry,{base,full}=g.userData;if(!full)return;const share=sat((lod-far)/(lod-near)),n=base+floor((full-base)*share/6)*6;if(g.drawRange.count!==n)g.setDrawRange(0,n)}
// Touches spread over a landscape. They are kept in squares, so that what is
// behind her back or too far away costs nothing.
export class Ground{
  constructor(material,{cell=16,near=9,lod=42,seed=5,name='Penseldrag'}={}){this.material=material;this.cell=cell;this.near=near;this.lod=lod;this.seed=seed;this.name=name;this.cells=new Map();this.meshes=[];material.uniforms.reach.value.set(near,lod)}
  at(x,z){const i=floor(x/this.cell),j=floor(z/this.cell),k=i*4096+j;let c=this.cells.get(k);if(!c)this.cells.set(k,c=new Paste(this.seed+k*31&0x7fffffff));return c}
  finish(scene){
    for(const c of this.cells.values()){const g=c.geometry();g.computeBoundingBox();g.boundingBox.expandByScalar(.6);g.computeBoundingSphere();const m=new T.Mesh(g,this.material);m.name=this.name;m.matrixAutoUpdate=false;m.frustumCulled=false;scene.add(m);this.meshes.push(m)}
    this.cells=null;return this;
  }
  tick(eye,frustum){
    for(const m of this.meshes){const box=m.geometry.boundingBox,d=box.distanceToPoint(eye);m.visible=d<this.lod&&(!frustum||frustum.intersectsBox(box));if(m.visible)detail(m,d,this.near,this.lod)}
  }
}
