import * as T from 'three';
import {light} from '../pastose.js';
// Skin the way he painted it: six colours on a ladder from the blue-green of
// the shadow to the chrome of the light, and every touch of the brush climbs it
// by itself. When the light moves over a face, the touches change one by one.
const skinned=`
#include <skinning_pars_vertex>
mat4 limbs(){return bindMatrixInverse*(skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w))*bindMatrix;}`;
const skinVertex=`
attribute vec4 tint;attribute float kind;
varying vec3 vN,vWorld,vWay,vTint,vOwn;varying vec2 vPlace;varying float vL,vAo,vKind,vDeep;
${skinned}
${light}
void main(){
 mat4 limb=limbs();vec4 w=modelMatrix*(limb*vec4(position,1.));vN=normalize(mat3(modelMatrix)*mat3(limb)*normal);vOwn=normal;
 vec3 way=vec3(0.);vL=lampLight(w.xyz,vN,way);vWay=way;vWorld=w.xyz;vTint=tint.rgb;vAo=tint.a;vKind=kind;vPlace=uv;
 vec4 e=viewMatrix*w;vDeep=-e.z;gl_Position=projectionMatrix*e;
}`;
const skinFragment=`
uniform sampler2D touch,lines,own;uniform vec3 ladder[6],mean,cool,warm,mint,fogColor;uniform vec4 fold;uniform vec2 heat;uniform float seed,lod,fogDensity,rough,fresh;
varying vec3 vN,vWorld,vWay,vTint,vOwn;varying vec2 vPlace;varying float vL,vAo,vKind,vDeep;
${light}
vec3 rung(float t){float q=clamp(t,0.,.9999)*5.;int i=int(q);return mix(ladder[i],ladder[i+1],smoothstep(0.,1.,q-float(i)));}
void main(){
 vec3 N=normalize(vN),E=normalize(cameraPosition-vWorld);vec4 s=texture2D(touch,vPlace),k=vec4(texture2D(lines,vec2(vPlace.x,.5+.5*clamp(vPlace.y,.004,.996))).rgb,texture2D(lines,vec2(vPlace.x,.5*clamp(vPlace.y,.004,.996))).r);
 float near=1.-smoothstep(lod*.45,lod,vDeep);
 // The ridges of the paint turn the surface under the light.
 vec3 px=dFdx(vWorld),py=dFdy(vWorld);vec2 ux=dFdx(vPlace),uy=dFdy(vPlace);float det=ux.x*uy.y-ux.y*uy.x;
 vec3 A=(px*uy.y-py*ux.y),B=(py*ux.x-px*uy.x);float la=dot(A,A),lb=dot(B,B);vec3 M=N;
 if(la>1e-16&&lb>1e-16){float sg=det<0.?-1.:1.;float hx=texture2D(touch,vPlace+vec2(.00098,0.)).g-s.g,hy=texture2D(touch,vPlace+vec2(0.,.00098)).g-s.g;M=normalize(N-sg*(A*inversesqrt(la)*hx+B*inversesqrt(lb)*hy)*rough*near);}
 vec3 L=vWay*inversesqrt(dot(vWay,vWay)+1e-6);float was=dot(N,L)*.62+.38,now=max(0.,dot(M,L)*.62+.38),l=vL*clamp(now*now/(was*was+.03),0.,1.9);l=l/(1.+.42*l);
 float m=moonLight(M),up=.5+.5*M.y,one=fract(s.r+seed),two=fract(s.b+seed*1.7);
 // Half of the light is where it is tonight, half is how he would have placed it.
 float there=.20+.20*up+.46*m+.95*l,posed=clamp(.27+.66*dot(normalize(vOwn+(M-N)*.8),vec3(-.522,.482,.703)),0.,1.);there=there/(.84+.50*there);
 // A hand is never twice in the same light: there it is the night itself that decides.
 if(vKind>.5&&vKind<1.5)posed=clamp(.40+.34*N.y+.30*dot(N,E),0.,1.);
 // Sockets, nostrils and the hollow of a cheek are drawn, not only shaded.
 float lit=mix(there,posed,.60)*mix(.24,1.06,smoothstep(.10,.98,vAo))+(one-.5)*mix(.10,.36,near)*mix(1.,.62,fresh);
 vec3 c=rung(lit);
 c=mix(c,cool,(two<.17?mix(.46,.26,fresh):0.)*(1.-smoothstep(.34,.78,lit))*near);c=mix(c,warm,(two>.895?.40:0.)*near*(1.-.4*smoothstep(.7,1.,lit)));c=mix(c,mint,(two>.30&&two<.385?.42:0.)*smoothstep(.45,.75,lit)*near);
 vec3 mine=texture2D(own,vPlace).rgb/mean;if(vKind>.5)mine=vec3(1.);c*=pow(max(mine,vec3(.02)),vec3(mix(1.55,.90,fresh)));
 // Blood in the cheeks, and the lines that a feeling draws.
 vec2 o=vec2((abs(fract(vPlace.x)-.5)-.150)/.058,(vPlace.y-.452)/.055);vec2 tip=vec2((fract(vPlace.x)-.5)/.030,(vPlace.y-.452)/.032);float cheek=min(1.,exp(-dot(o,o))+.75*exp(-dot(tip,tip)));c=mix(c,c*vec3(1.30,.62,.52)+vec3(.05,0.,0.),clamp(cheek*heat.x,0.,.75)*(.55+.9*one));
 float f=clamp((k.r*fold.x+k.g*fold.y+k.b*fold.z+k.a*fold.w)*1.9,0.,1.)*mix(.55,1.,near);c=mix(c,c*vec3(.34,.20,.20)+vec3(.012,.0,.004),f*.90);
 c*=vTint*vTint;
 if(vKind>1.5)c=vTint*vTint*mix(.10,.95,vAo*vAo);
 else{c*=.84+.30*s.g*near+.15*(1.-near);}
 // The ladder already knows how light it is. From the lamps it only takes the hue.
 vec3 g=toned(vec3(.5),m,l,up)*2.;float e=dot(g,vec3(.30,.55,.15));c*=mix(vec3(1.),g/max(e,.001),.50)*mix(.40,1.03,1.-exp(-1.6*e));
 if(vKind<1.5){c+=(vec3(.95,.97,.90)*.05+c*.30)*pow(max(0.,dot(M,normalize(normalize(moon*shine*.55+vWay*1.6+vec3(0.,.12,0.))+E))),22.)*(.3+s.g)*near;
  c=mix(c,vec3(.010,.018,.050),smoothstep(.64,.97,1.-abs(dot(N,E)))*.62);}
 c=mix(c,fogColor,1.-exp(-fogDensity*fogDensity*vDeep*vDeep));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
const eyeVertex=`
attribute vec3 ball;varying vec3 vBall,vN,vWorld,vWay;varying float vL,vDeep;
${skinned}
${light}
void main(){mat4 limb=limbs();vec4 w=modelMatrix*(limb*vec4(position,1.));vN=normalize(mat3(modelMatrix)*mat3(limb)*normal);vec3 way=vec3(0.);vL=lampLight(w.xyz,vN,way);vWay=way;vWorld=w.xyz;vBall=ball;vec4 e=viewMatrix*w;vDeep=-e.z;gl_Position=projectionMatrix*e;}`;
const eyeFragment=`
uniform vec3 iris,fogColor;uniform float pupil,lid,wet,fogDensity;
varying vec3 vBall,vN,vWorld,vWay;varying float vL,vDeep;
${light}
float h(float n){return fract(sin(n*91.345)*47453.5453);}
void main(){
 vec3 N=normalize(vN),E=normalize(cameraPosition-vWorld);float r=length(vBall.xy),a=atan(vBall.y,vBall.x),front=step(0.,vBall.z);
 // The white is never white: butter in the middle, green and rose in the corners.
 vec3 white=mix(vec3(.80,.77,.60),vec3(.44,.47,.40),smoothstep(.50,.98,abs(vBall.x)));white=mix(white,vec3(.62,.30,.24),smoothstep(.86,1.,abs(vBall.x))*.6);
 float ray=floor((a+3.1416)*6.2),t=h(ray),u=h(ray+19.);vec3 ring=iris*(.55+.95*t);ring=mix(ring,vec3(.80,.72,.36)*iris*2.2+.05,smoothstep(.36,.20,r)*.55);ring=mix(ring,iris*.25,smoothstep(.37,.47,r+.03*u));ring*=.72+.55*smoothstep(-.35,.30,-vBall.y);
 float edge=.515;vec3 c=mix(ring,white,smoothstep(edge-.018,edge+.022,r)*front+(1.-front));c=mix(vec3(.006,.008,.016),c,smoothstep(pupil-.02,pupil+.025,r)*front+(1.-front));
 // The lid lays its shadow on the ball.
 float over=smoothstep(.02,.44+.16*(1.-lid),N.y);c*=1.-.62*over;
 float m=moonLight(N),l=vL/(1.+.42*vL),up=.5+.5*N.y;c=mix(c,toned(c,m,l,up),.60);
 // Two lights in every living eye: one from above, a small warm one from below.
 vec3 side=normalize(cross(vec3(0.,1.,0.),E)),top=cross(E,side);float g=dot(N,normalize(E+top*.34-side*.30)),g2=dot(N,normalize(E-top*.30+side*.34));
 c+=vec3(1.,.98,.90)*smoothstep(.9865,.9925,g)*(.55+.45*min(1.,m+l))*(1.-.7*over)+vec3(.95,.72,.40)*smoothstep(.9935,.9985,g2)*(.22+.5*min(1.,l))*wet;
 c=mix(c,fogColor,1.-exp(-fogDensity*fogDensity*vDeep*vDeep));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
const lin=h=>new T.Color(h),blend=(a,b,t)=>lin(a).lerp(lin(b),t);
// The ladder for a complexion: a man's shadows are green, a woman's and a child's violet.
export function ladderFor(skin,{soft=false,own=null}={}){
  if(own)return own.map(lin);
  const l=[blend(0x2c3b34,skin,.12),blend(0x5a6b45,skin,.24),blend(0x9a9358,skin,.42),blend(skin,0xd99a52,.35),blend(skin,0xf5cf8a,.45),blend(0xfff0bd,skin,.14)];
  if(soft){l[0]=blend(0x4a4470,skin,.24);l[1]=blend(0x94687c,skin,.40);l[2]=blend(0xc98a72,skin,.50)}return l;
}
export function makePots(night,load){
  const touch=load('night/touch.webp',false),lines=load('night/lines.webp',false);touch.wrapS=lines.wrapS=T.RepeatWrapping;
  return {
    skin({skin,soft,own,seed=0,fresh=0}){
      const u={...night.shared,touch:{value:touch},lines:{value:lines},own:{value:null},mean:{value:new T.Color(.6,.35,.22)},ladder:{value:ladderFor(skin,{soft,own})},cool:{value:lin(soft?0x6f78b4:0x3f7a70)},warm:{value:lin(0xd9603a)},mint:{value:lin(soft?0xe8c8d8:0xb9cfa0)},fold:{value:new T.Vector4()},heat:{value:new T.Vector2(.25,0)},seed:{value:seed},lod:{value:11},rough:{value:1.5},fresh:{value:fresh}};
      const m=new T.ShaderMaterial({uniforms:u,vertexShader:skinVertex,fragmentShader:skinFragment,side:T.DoubleSide});m.userData.paste=true;return m;
    },
    eye({iris}){const u={...night.shared,iris:{value:lin(iris)},pupil:{value:.21},lid:{value:.2},wet:{value:1}},m=new T.ShaderMaterial({uniforms:u,vertexShader:eyeVertex,fragmentShader:eyeFragment});m.userData.paste=true;return m}
  };
}
