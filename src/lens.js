import {otherStudies} from './studies.js';
import {impasto} from './impasto.js';
import {strokeSheet} from './pastose.js';
import * as T from 'three';
import {makeDaybreak} from './daybreak.js';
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
uniform sampler2D beauty,field,zMap,sheet,soft;
uniform vec2 pixel;
uniform float painting,focus,still,plain,day;
uniform vec3 winterAir;
uniform vec3 study;
uniform float breezeClock,nearGlaze,arrive;
uniform vec2 pan;
uniform float travel,portrait;
uniform mat4 before;
uniform vec4 figure;
uniform float shutter;
varying vec2 v;
float luma(vec3 x){return dot(x,vec3(.27,.65,.08));}
float noise(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float eyeDistance(vec2 uv){return .05/(1.-texture2D(zMap,uv).r*.9999137931);}
vec3 at(vec2 m){return texture2D(beauty,m).rgb;}
// The traveller moves with the camera and never blurs. One where she stands.
float herself(vec2 uv,float z){
 vec2 q=(uv-figure.xy)/vec2(figure.z*pixel.x/pixel.y*.62,figure.z);
 return (1.-smoothstep(.8,1.15,dot(q,q)))*(1.-smoothstep(.75,1.25,abs(z-figure.w)));
}
// Wet strokes run together along the way they pass the eye. What stands
// still, far off or in the middle of the view, keeps every bristle.
vec4 passing(vec2 uv,float z){
 vec4 old=before*vec4(uv*2.-1.,texture2D(zMap,uv).r*2.-1.,1.);
 vec2 way=(uv-(old.xy/old.w*.5+.5))*shutter;
 float longest=.034,l=length(way*vec2(pixel.y/pixel.x,1.));
 way*=min(1.,longest/max(l,.00001));l=min(l,longest);
 float grain=noise(floor(gl_FragCoord.xy*.5))-.5;
 vec3 sum=at(uv);float total=1.;
 vec2 across=vec2(-way.y,way.x)*vec2(pixel.x/pixel.y,pixel.y/pixel.x)*.10;
 for(int i=0;i<10;i++){
  float k=(float(i)+.5+grain*.8)/10.-.5;
  vec2 q=clamp(uv+way*k+across*(mod(float(i),2.)*2.-1.),vec2(.001),vec2(.999));
  float w=1.-herself(q,eyeDistance(q));sum+=w*at(q);total+=w;
 }
 return vec4(sum/total,smoothstep(.0012,.009,l));
}
// Whole touches of the brush. Each cell takes one colour from the scene and
// drags it along the contour there, so forms are built from separate marks.
// The grid follows the turning head, the marks stay on what they describe.
// They are the same sixteen touches the figures are painted with: a ridge
// along the edge, two pigments side by side, an end where the brush ran dry.
vec4 daubs(vec2 px,float S,float z,out vec2 body){
 vec2 g=(px+pan)/S,base=floor(g-.5);
 vec3 sum=vec3(0.);float total=.00001,high=0.,fall=0.,bare=1.;
 for(int i=0;i<4;i++){
  vec2 cell=base+vec2(float(i&1),float(i>>1)),key=mod(cell,vec2(977.,983.));
  // On the way in every touch is painted again, eight times a second. One by
  // one they make up their minds and stay.
  if(arrive>.004&&noise(key+71.3)<arrive*1.15)key+=17.*mod(floor(breezeClock*8.),59.);
  float r=noise(key+3.7),q=noise(key*1.31+41.2),k=noise(key*.77+12.9);
  vec2 centre=(cell+.5+(vec2(r,q)-.5)*.34+.03*vec2(sin(breezeClock*.42+r*6.28),cos(breezeClock*.35+q*6.28)))*S-pan,uv=centre*pixel;
  vec3 a=at(uv);
  vec2 e=pixel*S*.46;
  vec2 slope=vec2(luma(at(uv+vec2(e.x,0.))-a),luma(at(uv+vec2(0.,e.y))-a));
  float turn=2.2*sin(uv.x*5.1+uv.y*3.3)+1.1*r+.5*sin(breezeClock*.17+uv.x*4.);
  vec2 t=vec2(-slope.y,slope.x)+.035*vec2(cos(turn*.45),sin(turn*.45));
  t/=max(length(t),.0001);if(k>.5)t=-t;
  vec2 d=px-centre,n=vec2(-t.y,t.x);
  float along=dot(d,t)/(S*.86),side=(dot(d,n)/S+.07*sin(along*2.6+r*6.))/(.23+.10*k);
  if(abs(along)>1.||abs(side)>1.)continue;
  float cut=k*15.99,row=floor(cut*.5),col=floor(mod(cut,2.));
  vec4 s=texture2D(sheet,vec2((col+.012+.976*(.5+.5*along))*.5,(row+.5+.47*side)*.125));
  float mask=smoothstep(.28,.66,s.a);
  // A touch behind the traveller must not borrow the traveller's red.
  mask*=smoothstep(.5,.72,eyeDistance(uv)/z);
  // The one that was laid last lies on top.
  float w=mask*exp(13.*q);
  vec3 two=at(uv+n*pixel*S*.31);
  sum+=w*mix(a,two,.62*s.g)*(.93+.14*r);total+=w;
  high+=w*s.r;fall+=w*(s.b*2.-1.)*dot(n,vec2(-.62,.78));bare*=1.-mask;
 }
 body=vec2(high,fall)/total;
 return vec4(sum/total,1.-bare);
}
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
  // While she walks the paint is calmer: long soft marks, few edges.
  float hush=0.;vec3 calm=c;
  if(travel>.01){vec4 q=passing(v,z);calm=q.rgb;hush=travel*q.a*(1.-herself(v,z));}
  dab*=1.-.85*hush;
  float land=1.-smoothstep(105.,250.,z);
  // Preserve the irregular lips of actual pigment up close. At the
  // horizon the direction filter can gather into broader strokes.
  float nearPaint=1.-smoothstep(4.,16.,z);
  vec3 oil=mix(c,bristles,.28*land+.195-.16*nearPaint);
  oil+=.22*(c-m);
  oil=mix(oil,calm,.92*hush);
  float ink=clamp(max(0.,luma(m)-luma(c))*2.2,0.,.56);
  oil*=1.-ink*land*(1.-.8*hush);
  oil+=vec3(.108,.105,.068)*clamp(dab*2.83,0.,1.);
  // Broad marks at a distance, finer ones close by, and none across a face.
  // The village stays readable: full marks belong to the hills and the sky.
  float reach=smoothstep(8.5+8.*travel,27.+20.*travel,z)*mix(1.,.56,smoothstep(120.,220.,z))*(1.-.7*hush);
  // Bare linen and pencil stay as thin as he left them.
  reach*=1.-.93*smoothstep(.27,.40,m.b)*smoothstep(.03,.09,m.r-m.b)*smoothstep(.13,.07,m.r-m.g);
  // A place that is built from strokes needs no second painter.
  reach*=1.-.9*plain;
  reach=max(reach,.80*smoothstep(0.,.7,arrive)*(1.-herself(v,z)));
  if(reach>.01){
   float S=clamp(min(1./pixel.y,1.25/pixel.x)/28.,12.,46.)*mix(.50,1.,smoothstep(9.,70.,z));
   vec2 body;vec4 mark=daubs(p,S,z,body);
   // A second, smaller brush over the first, where there was something to say:
   // a window, a ridge, the edge of a roof.
   vec2 fine;vec4 over=daubs(p+vec2(S*.37,S*.71),S*.50,z,fine);
   float top=over.a*smoothstep(.035,.13,length(mark.rgb-m)+.35*edge);mark.rgb=mix(mark.rgb,over.rgb,top);body=mix(body,fine,top);mark.a=max(mark.a,top);
   vec3 laid=mark.rgb+.2*(mark.rgb-m)*(1.-edge);laid=mix(vec3(luma(laid)),laid,1.08);
   // Furrows between the hairs, a shadow on one side of the ridge and a
   // gleam on the other: paint that has a thickness.
   laid*=.84+.32*body.x;
   laid*=1.+clamp(body.y*.85,-.30,.36);
   laid+=vec3(.070,.078,.074)*max(0.,body.y)*(.25+luma(laid)*2.2);
   float hold=reach*mark.a*(1.-.55*edge);
   oil=mix(oil,laid,.80*hold);
  }
  // A glancing beam along each curl of paint, with occlusion on the reverse.
  float bevel=clamp(luma(at(v+pixel*vec2(-1.3,1.15))-at(v+pixel*vec2(1.3,-1.15)))*2.1,-.78,.78);
  bevel*=1.-.85*hush;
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
  oil+=glow*vec3(.27,.20,.086)*(1.-.8*day);
  vec2 paper=p/width;
  // The weave of the canvas, wide enough never to beat against the screen.
  float grain=sin(1.27*paper.x+1.3*sin(paper.y*.19))+sin(1.19*paper.y+1.2*sin(.17*paper.x));
  c=oil*(1.+(grain*.011+rand*.036)*(1.-.7*travel)*(1.-.75*smoothstep(.25,.8,luma(oil))));
  // Somebody is speaking. Everything behind them turns into wet colour.
  if(portrait>.004){
   float coc=smoothstep(focus+.35,focus+2.6,z)*portrait;
   if(coc>.01){
    vec3 wash=vec3(0.);float total=.0001,R=.021*coc/pixel.y;vec2 axis=vec2(.55,.835);
    // Each sample is already a small average, with nothing of the speaker in it.
    float spin=6.283*rand*.35;axis=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*axis;
    for(int i=0;i<26;i++){
     vec4 q=texture2D(soft,v+pixel*axis*R*sqrt((float(i)+.5)/26.));vec3 e=q.rgb/max(q.a,.02);
     float w=q.a*(1.+3.*smoothstep(.3,.9,luma(e)));
     wash+=w*e;total+=w;axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
    }
    wash/=total;wash=mix(vec3(luma(wash)),wash,1.12)*(1.-.16*coc);
    c=mix(c,wash+glow*vec3(.2,.15,.06)*(1.-.8*day),smoothstep(0.,.22,coc)*step(.001,total));
   }
  }
  }else if(painting<2.5){
   // Broken colour. Long strokes follow the local edge, shorter touches
   // of a second hue sit just to one side. Keep the traveler's outline.
   float size=clamp(1./(pixel.y*655.),.82,2.4);
   vec2 paper=p/size;
   vec2 cell=floor((paper+vec2(.31*paper.y,2.6*sin(.087*paper.x)))/vec2(5.,3.));
   float n=noise(cell);
   vec2 edgeDir=normalize(vec2(-dy,dx)+vec2(.0001,.0002));
   vec2 dir=normalize(mix(normalize(vec2(1.,.51*sin(paper.x*.094)+1.4*n-.2)),
      edgeDir*sign(edgeDir.x+.00001),.81*edge));
   // The grain stays on the canvas. Only the ends of painted touches
   // turn, in loose families, and very little along a hard silhouette.
   float phase=dot(cell,vec2(.132,.082))+.72*sin(.204*cell.y)-breezeClock*1.14;
   float flick=(.17*sin(phase)+.074*cos(phase*2.7+n))*(1.-edge);
   dir+=flick*vec2(-dir.y,dir.x);
   vec2 bristle=pixel*size*dir*(1.9+2.71*n+.67*flick);
   vec3 dab=.34*at(v+bristle)+.34*at(v-bristle)+.32*at(v+bristle*.41);
   vec2 skip=(vec2(n,noise(cell+5.23))-.5)*vec2(5.2,6.8);
   vec3 fleck=at(v+pixel*size*skip);
   float focusPaint=nearGlaze*(1.-smoothstep(2.4,11.,z));
   c=mix(c,dab,.39-.105*edge-.157*focusPaint);
   c=mix(c,fleck,(.33-.2*edge)*(1.-.56*focusPaint));
   // Leave the coloured body of a mark in place. Its raised leading lip
   // reflects pale light while a small cool shadow forms on the far edge.
   vec2 tilt=vec2(-.76,.63)*pixel*clamp(size,.88,1.67);
   vec3 stroke=at(v+tilt)-at(v-tilt);
   float lip=clamp(luma(stroke)*1.45,-.33,.33);
   float ridge=(.38+.62*focusPaint)*(1.-.45*edge);
   c+=ridge*(vec3(.17,.143,.12)*max(0.,lip)+min(0.,lip)*c*.54);
   c+=focusPaint*.085*(c-m);
   float lum=luma(c),high=smoothstep(.15,.81,lum);
   float warp=.024*sin(paper.x*2.7+.6*sin(paper.y*.24))+.015*sin(paper.y*2.8);
   c*=1.+.048*rand+.059*(n-.5)+warp*(1.-.43*focusPaint);
   c=mix(vec3(lum),c,1.08)+glow*vec3(.17,.158,.147);
   c+=vec3(.013,.01,.03)*(1.-lum)+vec3(.051,.034,.009)*high;
   // Pigment shifts in highlights differ from those in the shadows.
   float fog=smoothstep(7.,60.,z);
   float sky=smoothstep(118.,165.,z);
   float cool=(1.-high)*(1.-high);
   vec3 opal=mix(vec3(.77,.59,.88),vec3(1.,.72,.59),smoothstep(.06,.63,lum));
   vec3 dawn=mix(c*vec3(.923,.97,.966)+vec3(.045,.033,.052)+high*vec3(.135,.035,-.054),opal,.065+.54*fog);
   vec3 noon=c*vec3(1.23,1.21,.99)+high*vec3(.07,.04,-.11)+glow*.103+vec3(-.026,-.012,.013)*cool;
   vec3 dusk=c*vec3(1.18,.74,.66)+vec3(.32,.048,-.041)*high+vec3(-.012,-.007,.054)*cool;
   dusk+=vec3(.103,.023,.043)*fog+vec3(.32,.107,.005)*glow;
   c+=(dawn-c)*study.x+(noon-c)*study.y+(dusk-c)*study.z;
   c=mix(c,vec3(.62,.67,.71),.097*fog*(1.-sky)*(1.-study.x-.73*study.y-.62*study.z));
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
   vec3 painted=painting<1.5?wetOil(c,z):painting<2.5?c:finishStudy(c,z);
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
// Paint that has been put down stays where it is. The last frame is carried
// along with the ground it lay on and only slowly painted over.
const settleShader=`
uniform sampler2D fresh,past,zMap;
uniform vec2 pixel;
uniform mat4 before;
uniform vec4 figure;
uniform float keep;
varying vec2 v;
float eyeDistance(vec2 uv){return .05/(1.-texture2D(zMap,uv).r*.9999137931);}
void main(){
 vec3 c=texture2D(fresh,v).rgb;
 vec4 old=before*vec4(v*2.-1.,texture2D(zMap,v).r*2.-1.,1.);
 vec2 uv=old.xy/old.w*.5+.5;
 float w=keep*step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);
 vec2 q=(v-figure.xy)/vec2(figure.z*pixel.x/pixel.y*.62,figure.z);
 w*=1.-(1.-smoothstep(.8,1.2,dot(q,q)))*(1.-smoothstep(.75,1.25,abs(eyeDistance(v)-figure.w)));
 if(w>.01){
  // Whatever was there before has to be something that could be here now.
  vec3 sum=c,sq=c*c;
  for(int i=0;i<8;i++){float a=float(i)*.785398;vec3 s=texture2D(fresh,v+pixel*vec2(cos(a),sin(a))*(i%2==0?1.5:3.6)).rgb;sum+=s;sq+=s*s;}
  vec3 m=sum/9.,d=sqrt(max(sq/9.-m*m,vec3(0.)))*1.7+.012;
  w*=mix(.42,1.,smoothstep(3.5,11.,eyeDistance(v)));
  c=mix(c,clamp(texture2D(past,uv).rgb,m-d,m+d),w);
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
// A quarter of the size, and only what lies behind the one in focus.
const softShader=`
uniform sampler2D beauty,zMap;uniform vec2 pixel;uniform float focus;varying vec2 v;
float eyeDistance(vec2 uv){return .05/(1.-texture2D(zMap,uv).r*.9999137931);}
void main(){
 vec4 c=vec4(0.);
 for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec2 uv=v+(vec2(float(i),float(j))-1.5)*pixel*1.35;float w=smoothstep(focus+.2,focus+.75,eyeDistance(uv));c+=vec4(texture2D(beauty,uv).rgb*w,w);}
 gl_FragColor=c/16.;
}`;
const showShader=`
uniform sampler2D fresh;varying vec2 v;
void main(){gl_FragColor=vec4(texture2D(fresh,v).rgb,1.);
 #include <colorspace_fragment>
}`;
export function makeLens(renderer){
 const screen=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const reflect=visitorReflection(renderer);
 const lake=new T.WebGLRenderTarget(1,1,{colorSpace:T.SRGBColorSpace});
 const oldColour=new T.Color();
 const samples=renderer.capabilities?.maxSamples>=4&&!globalThis.matchMedia?.('(pointer:coarse)')?.matches?4:0;
 const target=new T.WebGLRenderTarget(1,1,{samples,colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
 const A=new T.WebGLRenderTarget(1,1,{depthBuffer:false}),B=A.clone(),far=new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:T.HalfFloatType});
 const u={winterAir:{value:new T.Vector3(1,1,1)},beauty:{value:target.texture},zMap:{value:target.depthTexture},field:{value:A.texture},
   arrive:{value:0},sheet:{value:null},soft:{value:far.texture},plain:{value:0},day:{value:0},keep:{value:0},fresh:{value:null},past:{value:null},travel:{value:0},portrait:{value:0},shutter:{value:0},before:{value:new T.Matrix4()},figure:{value:new T.Vector4(.5,.5,.3,5)},breezeClock:{value:0},pan:{value:new T.Vector2()},nearGlaze:{value:0},study:{value:new T.Vector3()},painting:{value:0},still:{value:0},pixel:{value:new T.Vector2()},strideUV:{value:new T.Vector2()},focus:{value:5}};
 const mat=fragmentShader=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:u,depthWrite:false,depthTest:false});
 const collect=mat(lightShader),blur=mat(blurShader),finish=mat(finishShader),settle=mat(settleShader),showing=mat(showShader),softening=mat(softShader);
 const dawn=makeDaybreak(u);
 const roll=[0,1,2].map(()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,colorSpace:T.SRGBColorSpace}));let turnOf=0,rolled=false;
 const quad=new T.Mesh(geometry,collect);quad.frustumCulled=false;screen.add(quad);
 const size=new T.Vector2();
 const pass=(to,m)=>{quad.material=m;renderer.setRenderTarget(to);renderer.render(screen,eye)};
 const past={clock:-1,view:new T.Matrix4(),pos:new T.Vector3(),dir:new T.Vector3()},V=new T.Vector3(),W=new T.Vector3(),M=new T.Matrix4(),back=new T.Matrix4();let hero;
 // How the eye travelled since the last frame, whatever the frame rate.
 function follow(scene,cam){
   const now=scene.userData.clock||0,dt=now-past.clock;
   if(hero?.parent!==scene)hero=scene.children.find(o=>o.name==='The wanderer');
   M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse.copy(cam.matrixWorld).invert());
   cam.getWorldDirection(W);
   const jump=V.setFromMatrixPosition(cam.matrixWorld).distanceTo(past.pos);
   if(dt>0&&dt<.4&&jump<3){
     u.before.value.copy(past.view).multiply(back.copy(M).invert());
     // Always the smear of one long glance: a fifteenth of a second.
     u.shutter.value=.066/dt;
     const pace=Math.min(1,jump/dt/3.1+past.dir.angleTo(W)/dt*.9);
     u.travel.value+=(pace-u.travel.value)*(1-Math.exp(-dt*(pace>u.travel.value?5.5:1.5)));
   }else if(dt!==0){u.travel.value=0;u.before.value.identity();u.shutter.value=0}
   if(dt!==0){past.clock=now;past.view.copy(M);past.pos.setFromMatrixPosition(cam.matrixWorld);past.dir.copy(W)}
   if(hero?.visible){
     V.copy(hero.position);V.y+=.92;const far=V.distanceTo(past.pos);
     W.copy(V).project(cam);V.y+=.98;V.project(cam);
     u.figure.value.set(W.x*.5+.5,W.y*.5+.5,Math.abs(V.y-W.y)*.5+.02,far);
   }else u.figure.value.set(-9,-9,.1,-9);
 }
 return function(scene,cam,world,close){
   renderer.getDrawingBufferSize(size);
   const {x:w,y:h}=size;
   if(w!==target.width||h!==target.height){
     const x=Math.ceil(w/5),y=Math.ceil(h/5);
     target.setSize(w,h);A.setSize(x,y);B.setSize(x,y);far.setSize(Math.ceil(w/4),Math.ceil(h/4));
     u.pixel.value.set(1/w,1/h)
   }
   if(!world&&renderer.isWebGLRenderer){
     const grand=scene.userData.grand?(scene.userData.refined??=scene.userData.grand()):null;
     if(grand){grand.clock.value=scene.userData.clock||0;cam.updateMatrixWorld();grand.before(renderer,cam,w,h)}
     if(!grand||scene.userData.frugal)reflect(scene,cam,w,h);
   }
   if(world===2&&scene.userData.giverny){
     u.study.value.copy(scene.userData.giverny);
     const pond=scene.userData.pond;
     u.nearGlaze.value=scene.userData.macro||0;
     u.breezeClock.value=pond?.uniforms.clock.value||0;
     if(pond?.visible&&renderer.isWebGLRenderer){
       // The pigment pass softens the mirror. It needs no MSAA or depth texture.
       lake.setSize(Math.ceil(w*.68),Math.ceil(h*.68));
       const alpha=renderer.getClearAlpha(),mask=cam.layers.mask;
       renderer.getClearColor(oldColour);
       try{
         cam.layers.set(4);
         renderer.setClearColor(0x536e9f,1);
         renderer.setRenderTarget(lake);renderer.render(scene,cam);
         pond.uniforms.screenSize.value.copy(size);
         pond.uniforms.reflection.value=lake.texture;
       }finally{
         cam.layers.mask=mask;
         renderer.setClearColor(oldColour,alpha);
       }
     }
   }
   if(world===3&&scene.userData.winterAir)u.winterAir.value.copy(scene.userData.winterAir);
   u.still.value=world?(cam.userData.still??0):0;u.painting.value=world;u.focus.value=close&&world!==1?3.3:cam.userData.focus??4.25;
   if(world===1){
     u.breezeClock.value=scene.userData.clock||0;u.portrait.value=cam.userData.portrait||0;follow(scene,cam);if(u.portrait.value>.01)u.travel.value*=1-u.portrait.value;if(cam.userData.tripod)u.travel.value*=1-.92*cam.userData.tripod;u.plain.value=scene.userData.steady?1:0;if(scene.userData.steady)u.travel.value=0;
     const e=cam.matrixWorld?.elements,f=h*.5/Math.tan((cam.fov||55)*Math.PI/360)*(cam.zoom||1);
     if(e)u.pan.value.set(-Math.atan2(e[8],e[10])*f,-Math.asin(Math.max(-1,Math.min(1,e[9])))*f);
   }
   renderer.setRenderTarget(target);renderer.render(scene,cam);
   // After the ending the picture is painted over, before the brush gets it.
   u.day.value=world===1&&renderer.isWebGLRenderer&&!scene.userData.steady?cam.userData.day||0:0;u.beauty.value=target.texture;
   if(u.day.value>.001)u.beauty.value=dawn(pass,target.texture,cam,u.day.value,w,h);
   if(world===1){u.sheet.value??=strokeSheet();if(u.portrait.value>.004){u.soft.value=null;pass(far,softening)}u.soft.value=far.texture}
   pass(A,collect);
   u.strideUV.value.set(.82/A.width,0);u.field.value=A.texture;pass(B,blur);
   u.strideUV.value.set(0,.82/A.height);u.field.value=B.texture;pass(A,blur);
   u.field.value=A.texture;
   u.arrive.value=world===1?cam.userData.arrive||0:0;
   if(world!==1||!renderer.isWebGLRenderer||cam.userData.still===1){rolled=false;pass(null,finish);return}
   for(const r of roll)if(r.width!==w||r.height!==h){r.setSize(w,h);rolled=false}
   const next=roll[turnOf],last=roll[1-turnOf];turnOf=1-turnOf;
   u.keep.value=rolled&&!scene.userData.steady&&u.shutter.value>0?Math.exp(-(.066/u.shutter.value)/.45)*(1-Math.min(1,u.arrive.value*1.6))*(1-.4*u.portrait.value)*(1-.75*(cam.userData.tripod||0)):0;
   u.fresh.value=null;u.past.value=null;pass(roll[2],finish);
   u.fresh.value=roll[2].texture;u.past.value=last.texture;pass(next,settle);
   u.past.value=null;u.fresh.value=next.texture;pass(null,showing);u.fresh.value=null;rolled=true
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
    for(const obj of scene.children)if(obj.name==='The wanderer')hero=obj;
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
