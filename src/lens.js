import {otherStudies} from './studies.js';
import {impasto} from './impasto.js';
import * as T from 'three';
const vertexShader=`
varying vec2 v;
void main(){
 v=position.xy*.5+.5;
 gl_Position=vec4(position.xy,0.,1.);
}`;
// Filter the brightest light into a much lower resolution image for the halation
// on the brass, the high windows, the moon and the dots in the village.
const lightShader=`
uniform sampler2D beauty;
uniform vec2 pixel;
varying vec2 v;
void main(){
 vec2 d=pixel*1.35;
 vec3 c=.25*(texture2D(beauty,v+d).rgb+texture2D(beauty,v-d).rgb+
    texture2D(beauty,v+vec2(-d.x,d.y)).rgb+texture2D(beauty,v+vec2(d.x,-d.y)).rgb);
 float l=dot(c,vec3(.29,.64,.07));
 gl_FragColor=vec4(c*smoothstep(.19,.62,l),1.);
}`;
const blurShader=`
uniform sampler2D field;
uniform vec2 strideUV;
varying vec2 v;
void main(){
 vec3 c=.205*texture2D(field,v).rgb;
 for(int i=1;i<=4;i++){
  float u=float(i)*2.-.54;
  float weight=i==1?.182:i==2?.125:i==3?.066:.0245;
  c+=weight*(texture2D(field,v+u*strideUV).rgb+texture2D(field,v-u*strideUV).rgb);
 }
 gl_FragColor=vec4(c,1.);
}`;
const finishShader=`
uniform sampler2D beauty,field,zMap;
uniform vec2 pixel;
uniform float painting,focus,still;
uniform vec3 winterAir;
varying vec2 v;
float luma(vec3 x){return dot(x,vec3(.27,.65,.08));}
float noise(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float eyeDistance(vec2 uv){return .05/(1.-texture2D(zMap,uv).r*.9999137931);}
vec3 at(vec2 m){return texture2D(beauty,m).rgb;}
${otherStudies}
${impasto}
void main(){
 vec2 p=gl_FragCoord.xy;
 vec3 c=at(v),glow=texture2D(field,v).rgb;
 float z=eyeDistance(v);
 vec2 d=pixel;
 vec3 a=at(v-vec2(d.x,0.)),b=at(v+vec2(d.x,0.)),f=at(v-vec2(0.,d.y)),h=at(v+vec2(0.,d.y));
 float dx=luma(b-a),dy=luma(h-f);
 vec3 m=.25*(a+b+f+h);
 float edge=clamp(3.2*length(vec2(dx,dy)),0.,1.);
 float rand=noise(p)-.5;
 if(painting<.5){
  // Keep the character and the canvas legible. Defocus the closest architecture
  // and let the far sides fall slightly away from the focal plane.
  vec2 q=v-.5;
  float coc=smoothstep(.12,.87,abs(z-focus)/max(.28,z));
  float outer=smoothstep(.025,.25,dot(q,q));
  coc*=.35+.65*outer;
  c=mix(c,m,.095+.29*edge);
  // Golden-angle samples approximate a short macro lens. Do not scatter
  // dark foreground silhouettes onto a luminous surface behind them.
  float radius=clamp(1./(d.y*805.),.88,1.9)*(.26+3.21*coc);
  vec3 bokeh=c;
  float weight=1.;
  vec2 axis=vec2(.55,.835);
  if(coc>.065){
    for(int i=1;i<=9;i++){
      vec2 uv=v+d*radius*axis*sqrt(float(i)/9.);
      vec3 s=at(uv);
      float dist=eyeDistance(uv);
      float w=(1.+2.15*smoothstep(.35,.91,luma(s)))*smoothstep(.68,.96,dist/z);
      bokeh+=w*s;weight+=w;
      axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
    }
  }
  c=mix(c,bokeh/weight,coc*.89);
  // Very local contact darkening wherever two objects overlap in depth.
  float ao=0.;
  for(int i=0;i<4;i++){
   vec2 axis=i==0?vec2(3.1,-1.7):i==1?vec2(-3.1,1.7):i==2?vec2(1.7,3.1):vec2(-1.7,-3.1);
   float dd=(z-eyeDistance(v+axis*d))/max(z,.01);
   ao+=smoothstep(.004,.045,dd)*(1.-smoothstep(.05,.4,dd));
  }
  c*=1.-.092*ao;
  c+=glow*vec3(.337,.246,.14);
  c*=1.-outer*.127;
  float l=luma(c);
  c=mix(vec3(l),c,1.078);
  c=pow(max(vec3(0.),c),vec3(1.045,1.063,1.055));
  c+=vec3(.0021,.0045,.010)*max(0.,1.-l*4.);
  c*=vec3(1.086,1.033,.973);
  c=(c*(1.+c*.29))/(1.+c*.54);
  c+=.0065*rand*sqrt(max(c,vec3(.03)));
 }else if(painting<1.5){
  // Orient the oil along the local edges. The stroke width scales with resolution.
  vec2 n=normalize(vec2(dx,dy)+vec2(.0001,.0002));
  vec2 t=vec2(-n.y,n.x);
  float width=clamp(1./(pixel.y*670.),1.10,2.38);
  vec2 along=t*pixel*width,side=n*pixel*width;
  vec3 bristles=.29*(at(v+along)+at(v-along))+.21*(at(v+2.86*along)+at(v-2.86*along));
  vec3 low=at(v-side*1.4);
  float dab=luma(c-low);
  float land=1.-smoothstep(105.,250.,z);
  // Preserve the irregular lips of actual pigment up close. At the
  // horizon the direction filter can gather into broader strokes.
  float nearPaint=1.-smoothstep(4.,16.,z);
  vec3 oil=mix(c,bristles,.28*land+.195-.16*nearPaint);
  oil+=.22*(c-m);
  float ink=clamp(max(0.,luma(m)-luma(c))*2.2,0.,.56);
  oil*=1.-ink*land;
  oil+=vec3(.108,.105,.068)*clamp(dab*2.83,0.,1.);
  // A glancing beam along each curl of paint, with occlusion on the reverse.
  float bevel=clamp(luma(at(v+pixel*vec2(-1.3,1.15))-at(v+pixel*vec2(1.3,-1.15)))*2.1,-.78,.78);
  oil*=1.+bevel*.21;
  oil+=vec3(.087,.096,.083)*max(0.,bevel);
  oil+=vec3(.002,.007,.014)*smoothstep(.035,.22,oil.b-oil.r);
  // Keep blue in the shadows, and warm the tips of the more luminous marks.
  float l=luma(oil);
  oil=mix(vec3(l),oil,1.064);
  oil+=land*vec3(.001,.002,.013)*(1.-smoothstep(.01,.21,l));
  // Let reflected blue and cadmium strokes retain their own hue under
  // warm lamplight, with a deeper ultramarine line in the recesses.
  float blue=smoothstep(.018,.165,oil.b-oil.r);
  float ochre=smoothstep(.05,.46,oil.r-oil.b);
  oil+=land*blue*vec3(-.004,.008,.045)*smoothstep(.018,.26,l);
  oil+=land*ochre*vec3(.09,.046,-.016)*smoothstep(.05,.54,l);
  oil*=1.-nearPaint*.06*(1.-smoothstep(.008,.142,l));
  oil+=glow*vec3(.27,.20,.086);
  vec2 paper=p/width;
  float grain=sin(2.1*paper.x+.5*sin(paper.y*.27))+sin(2.348*paper.y+sin(.41*paper.x));
  c=oil*(1.+grain*.022+rand*.057);
  }else if(painting<2.5){
   // Floating islands of broken colour. Let violet shadows merge in sunlight.
   vec2 brush=pixel*vec2(4.5,2.3);
   vec2 offset=vec2(1.7*noise(floor(p/vec2(7.,4.)))-.85,.35*sin(p.x*.31))*brush;
   vec3 dab=.34*at(v+offset)+.33*at(v+vec2(brush.x,offset.y))+.33*at(v-vec2(brush.x*.87,offset.y));
   vec2 tick=vec2(5.,10.)*clamp(1./(pixel.y*800.),.7,1.7);
   vec2 brushTip=floor((p+vec2(.24*p.y,2.4*sin(p.x*.095)))/tick);
   vec2 diff=(vec2(noise(brushTip),noise(brushTip+13.))-.5)*tick;
   vec3 stroke=at(v+pixel*diff*vec2(.8,1.38));
   float detail=1.-smoothstep(4.,13.,z);
   c=mix(c,dab,.28-.18*detail);
   c=mix(c,stroke,.26-.10*edge-.14*detail)+glow*vec3(.16,.155,.171);
   c+=vec3(.021,.014,.038)*(1.-luma(c));
   c+=vec3(.052,.031,.006)*smoothstep(.16,.76,luma(c));
   c*=1.+.046*rand;
 }else if(painting<3.5){
   // The fine ink silhouettes and low-contrast ochres of a winter panel.
   c+=.20*(c-m);
   float dark=smoothstep(.036,.16,luma(m-c));
   c*=1.-.33*dark;
   c=mix(c,vec3(luma(c)),.082);
   c=c*vec3(1.,.989,.934)+vec3(.01,.008,.004);
   c*=1.+.034*rand+.009*sin(2.4*p.x+.02*p.y);
 }else if(painting<4.5){
   // Tactile enamel on a pale linen ground, no halo around the primary blocks.
   c=mix(c,m,.095);
   c*=1.+.008*sin(p.x*2.32+.042*p.y)*sin(p.y*2.6)+.012*rand;
 }else{
   // Hard penumbra, almost enamelled highlights and clear atmospheric distance.
   c=mix(c,m,.27*edge);
   c=c*(1.048-.048*luma(c))+glow*.056;
   vec3 amber=vec3(.017,.007,.001)*smoothstep(.29,.83,luma(c));
   vec3 blue=vec3(.001,.002,.006)*(1.-smoothstep(.03,.24,luma(c)));
   c+=amber+blue;
   c+=vec3(.004,.002,.003)*rand;
 }
 if(still>0. && painting>.5){
   vec3 painted=painting<1.5?wetOil(c,z):finishStudy(c,z);
   c=mix(c,silhouette(painted,z),still);
 }
 // Air between the dark figures on the ridge, the rinks and the pale
 // houses beyond them. Keep the sky and the mountain study transparent.
 if(painting>2.5&&painting<3.5&&z<105.){
   float farBank=smoothstep(9.,54.,z);
   vec3 shell=(.65*luma(c)+.155*winterAir)*vec3(.92,1.,.89);
   c=mix(c,shell,.48*farBank);
   c=mix(c,vec3(.503,.537,.448)*winterAir,.214*farBank);
   c*=vec3(.969,.986,.989);
 }
 gl_FragColor=vec4(max(c,vec3(0.)),1.);
 #include <colorspace_fragment>
}`;
export function makeLens(renderer){
 const screen=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const reflect=visitorReflection(renderer);
 const samples=renderer.capabilities?.maxSamples>=4&&!globalThis.matchMedia?.('(pointer:coarse)')?.matches?4:0;
 const target=new T.WebGLRenderTarget(1,1,{samples,colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
 const A=new T.WebGLRenderTarget(1,1,{depthBuffer:false}),B=A.clone();
 const u={winterAir:{value:new T.Vector3(1,1,1)},beauty:{value:target.texture},zMap:{value:target.depthTexture},field:{value:A.texture},
   painting:{value:0},still:{value:0},pixel:{value:new T.Vector2()},strideUV:{value:new T.Vector2()},focus:{value:5}};
 const mat=fragmentShader=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:u,depthWrite:false,depthTest:false});
 const collect=mat(lightShader),blur=mat(blurShader),finish=mat(finishShader);
 const quad=new T.Mesh(geometry,collect);quad.frustumCulled=false;screen.add(quad);
 const size=new T.Vector2();
 const pass=(to,m)=>{quad.material=m;renderer.setRenderTarget(to);renderer.render(screen,eye)};
 return function(scene,cam,world,close){
   renderer.getDrawingBufferSize(size);
   const {x:w,y:h}=size;
   if(w!==target.width||h!==target.height){
     const x=Math.ceil(w/5),y=Math.ceil(h/5);
     target.setSize(w,h);A.setSize(x,y);B.setSize(x,y);
     u.pixel.value.set(1/w,1/h)
   }
   if(!world&&renderer.isWebGLRenderer)reflect(scene,cam,w,h);
   if(world===3&&scene.userData.winterAir)u.winterAir.value.copy(scene.userData.winterAir);
   u.still.value=world?(cam.userData.still??0):0;u.painting.value=world;u.focus.value=close?3.3:cam.userData.focus??4.25;
   renderer.setRenderTarget(target);renderer.render(scene,cam);
   pass(A,collect);
   u.strideUV.value.set(.82/A.width,0);u.field.value=A.texture;pass(B,blur);
   u.strideUV.value.set(0,.82/A.height);u.field.value=B.texture;pass(A,blur);
   u.field.value=A.texture;pass(null,finish)
 }
}
export {vertexShader,lightShader,blurShader,finishShader};

// Render only the traveller, mirrored in the floor. Proxies share the animated
// buffers with the main scene and never change their source materials.
function visitorReflection(renderer){
 const mirror=new T.Scene(),flip=new T.Matrix4().makeScale(1,-1,1);
 const pigment=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const target=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace});
 const oldColor=new T.Color(),proxies=new WeakMap();
 let floor,hero;
 return (scene,cam,w,h)=>{
   if(!floor||hero?.parent!==scene){
    floor=scene.children.find(m=>m.material?.uniforms?.visitor);
    for(const obj of scene.children)if(obj.name==='Vandraren')hero=obj;
    if(!floor||!hero)return;
   }
   target.setSize(Math.ceil(w*.28),Math.ceil(h*.28));
   floor.material.uniforms.visitor.value=target.texture;
   for(const proxy of mirror.children)proxy.visible=false;
   hero.updateWorldMatrix(true,true);
   hero.traverseVisible(obj=>{
    if(!obj.isMesh||!obj.geometry.attributes.color)return;
    let proxy=proxies.get(obj);
    if(!proxy){
     proxy=new T.Mesh(obj.geometry,pigment);proxy.matrixAutoUpdate=false;
     proxy.frustumCulled=false;mirror.add(proxy);proxies.set(obj,proxy);
    }
    proxy.visible=true;
    proxy.matrix.multiplyMatrices(flip,obj.matrixWorld);proxy.matrixWorldNeedsUpdate=true
   });
   const alpha=renderer.getClearAlpha();renderer.getClearColor(oldColor);
   renderer.setClearColor(0,0);renderer.setRenderTarget(target);renderer.render(mirror,cam);
   renderer.setClearColor(oldColor,alpha)
 }
}
