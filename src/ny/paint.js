import * as T from 'three';
import {lightGLSL} from './light.js';
// Things whose colour belongs to somebody: tape, canvas, paper, polished
// floors. They stand under the same lamps as the houses, and they keep their
// colour when the rest of the city is still silver.
const vertex=`out vec3 vP,vN,vC;out vec2 vUv;void main(){vUv=uv;vC=vec3(1.);mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=M*instanceMatrix;
#endif
#ifdef USE_INSTANCING_COLOR
vC=instanceColor;
#endif
#ifdef USE_COLOR
vC*=color;
#endif
vec4 w=M*vec4(position,1.);vP=w.xyz;vN=normalize(transpose(inverse(mat3(M)))*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const head=`precision highp float;precision highp int;precision highp usampler2D;in vec3 vP,vN,vC;in vec2 vUv;out vec4 pc_fragColor;uniform samplerCube uEnv;uniform vec3 uEye,uSky,uGlow,uHaze;uniform float uTime,uFog,uEnvOn,uOwn,uLift,uRough;uniform sampler2D uPic;
${lightGLSL}
vec3 env(vec3 r,float ro){return uEnvOn>.5?textureLod(uEnv,r,ro*5.5).rgb:mix(uGlow,uSky,smoothstep(-.05,.75,r.y));}`;
const fragment=head+`
void main(){vec3 N=normalize(vN),V=uEye-vP;float far=length(V);V/=far;if(!gl_FrontFacing)N=-N;vec3 alb=vC;float thin=1.;
#ifdef PICTURE
vec4 t=texture(uPic,vUv);alb*=t.rgb;
#ifdef SOFT
thin=t.a;if(thin<.02)discard;
#else
if(t.a<.5)discard;
#endif
#endif
vec3 D=vec3(0.),S=vec3(0.);cityLight(vP,N,V,uRough,.15,LIT,D,S);vec3 amb=mix(uGlow*.75,uSky*.9+uGlow*.5,N.y*.5+.5);float fr=.04+.96*pow(clamp(1.-dot(N,V),0.,1.),5.)*(1.-uRough);
vec3 c=alb*(D*.318+amb+uLift)+(S*.030+env(reflect(-V,N),uRough)*fr)*thin;c=mix(c,uHaze*thin,1.-exp(-far*uFog));
#ifdef SOFT
pc_fragColor=vec4(c,thin);
#else
pc_fragColor=vec4(c,uOwn);
#endif
}`;
export function makePaint(stuff,{lite=false}={}){
  const u=stuff.u,blank=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);blank.needsUpdate=true;
  const make=({map=null,own=1,lift=0,rough=.7,double=true,colours=false,offset=0,soft=false}={})=>{const m=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vertex,fragmentShader:fragment,side:double?T.DoubleSide:T.FrontSide,vertexColors:colours,defines:{LIT:lite?1:2,...(stuff.field?{FIELD:1}:{}),...(map?{PICTURE:1}:{}),...(soft?{SOFT:1}:{})},...(soft?{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}:{}),uniforms:{...u,uPic:{value:map||blank},uOwn:{value:own},uLift:{value:lift},uRough:{value:rough}}});if(offset){m.polygonOffset=true;m.polygonOffsetFactor=m.polygonOffsetUnits=-offset}return m};
  // A floor of squares that has been waxed. Each square has a colour of its
  // own in a small picture, and the room hangs upside down in the polish.
  const floor=({cells,size,at,tone=0x2a1d16,gap=.012,gloss=.34})=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vertex,defines:{LIT:lite?1:3,...(stuff.field?{FIELD:1}:{})},uniforms:{...u,uPic:{value:cells},uOwn:{value:0},uLift:{value:0},uRough:{value:.16},uTone:{value:new T.Color(tone)},uSize:{value:new T.Vector4(at[0],at[1],size,cells.image.width)},uGap:{value:gap},uGloss:{value:gloss}},
    fragmentShader:head+`uniform sampler2D uMirror;uniform vec2 uScreen;uniform float uMirrorOn,uGap,uGloss;uniform vec3 uTone;uniform vec4 uSize;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 N=vec3(0.,1.,0.),V=uEye-vP;float far=length(V);V/=far;vec2 q=(vP.xz-uSize.xy)/uSize.z,c=floor(q),f=(q-c)*uSize.z;float n=uSize.w;bool in_=c.x>=0.&&c.y>=0.&&c.x<n&&c.y<n;
vec4 k=in_?texelFetch(uPic,ivec2(c),0):vec4(0.);float g=min(min(f.x,f.y),min(uSize.z-f.x,uSize.z-f.y)),w=fwidth(q.x)*uSize.z+.001,seam=smoothstep(uGap*.5-w*.5,uGap*.5+w,g);
bool turn=mod(c.x+c.y,2.)>.5;vec2 b=turn?vP.zx:vP.xz;float grain=n2(b*vec2(3.,70.))*.5+n2(b*vec2(9.,260.))*.3+n2(c*7.+b*.8)*.4;vec3 alb=uTone*(.55+.75*grain)*(.82+.36*h2(c+3.));
float paint=k.a*smoothstep(.0,.02,g-.018);alb=mix(alb,k.rgb,paint);alb*=mix(.25,1.,seam);
vec3 D=vec3(0.),S=vec3(0.);float ro=.18+.10*grain;cityLight(vP,N,V,ro,.0,LIT,D,S);vec3 amb=uSky*.9+uGlow*.5;float fr=.05+.95*pow(1.-max(V.y,0.),5.);
vec3 m=env(reflect(-V,N),.2);if(uMirrorOn>.5){vec2 s=gl_FragCoord.xy/uScreen;s.y=1.-s.y;s+=(grain-.5)*.006;m=textureLod(uMirror,s,1.2+2.2*grain).rgb;}
vec3 o=alb*(D*.318+amb)+k.rgb*k.a*uLift*paint+S*.05+m*(fr*uGloss+.05);pc_fragColor=vec4(mix(o,uHaze,1.-exp(-far*uFog)),paint*.96);}`});
  return {make,floor};
}
// A soft dark spot where something meets the ground.
export function makeShade(){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(0,0,0,.8)');q.addColorStop(.5,'rgba(0,0,0,.4)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);
  return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});
}
