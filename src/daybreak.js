import * as T from 'three';
// The first morning in the valley. The night is not switched off, it is painted
// over: outwards from the sun, touch by touch. These passes come before the brush
// in lens.js, so that the light and the long blue shadows become strokes too.
export const sunAt={lon:.335,lat:.138};
const vertexShader=`
varying vec2 v;
void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const common=`
uniform sampler2D beauty,zMap,lightMap;
uniform vec2 pixel,shape;
uniform vec3 sunWay,rayWay,up;
uniform float day,breezeClock,portrait;
varying vec2 v;
float luma(vec3 x){return dot(x,vec3(.27,.65,.08));}
float noise(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(noise(i),noise(i+vec2(1.,0.)),f.x),mix(noise(i+vec2(0.,1.)),noise(i+vec2(1.,1.)),f.x),f.y);}
float eyeDistance(vec2 uv){return .05/(1.-texture2D(zMap,uv).r*.9999137931);}
vec3 place(vec2 uv,float z){return vec3((uv*2.-1.)*shape*z,-z);}
vec3 facet(vec3 p){
 vec2 dx=vec2(pixel.x,0.)*1.5,dy=vec2(0.,pixel.y)*1.5;
 vec3 L=place(v-dx,eyeDistance(v-dx)),R=place(v+dx,eyeDistance(v+dx)),D=place(v-dy,eyeDistance(v-dy)),U=place(v+dy,eyeDistance(v+dy));
 vec3 ex=abs(L.z-p.z)<abs(R.z-p.z)?p-L:R-p,ey=abs(D.z-p.z)<abs(U.z-p.z)?p-D:U-p,n=normalize(cross(ex,ey)+vec3(0.,0.,1e-7));
 return dot(n,p)>0.?-n:n;
}`;
// Follow the light back towards the sun and see who stands in the way.
const traceShader=common+`
void main(){
 float z=eyeDistance(v);if(z>300.){gl_FragColor=vec4(1.,.5,1.,1.);return;}
 vec3 p=place(v,z),n=facet(p);
 float shade=0.,t=.07+.012*z,jump=1.235+.05*noise(gl_FragCoord.xy);
 for(int i=0;i<24;i++){
  vec3 q=p+n*(.03+.002*z)+rayWay*t;if(q.z>-.07)break;
  vec2 uv=q.xy/(-q.z)/shape*.5+.5;if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)break;
  float gap=-q.z-eyeDistance(uv);
  if(gap>.04+.005*z&&gap<.42+.42*t+.012*z){shade=max(shade,1.-smoothstep(9.,24.,t));if(shade>.97)break;}
  t*=jump;
 }
 gl_FragColor=vec4(1.-shade,dot(n,rayWay)*.5+.5,dot(n,up)*.5+.5,1.);
}`;
const paintShader=common+`
// The sun as he saw it over the wall: a full disc with a warm edge, and round
// it one arc outside the other, longer and thinner until they are only sky.
vec3 sunDisc(float r,float a,out float cover){
 r+=.045*(soft(vec2(a*1.9+3.,r*3.))-.5);
 float core=1.-smoothstep(.405,.43,r),lay=soft(vec2(a*2.6+r*5.,r*21.));
 vec3 body=mix(vec3(1.,.77,.13),vec3(1.,.93,.44),lay)*(1.-.10*smoothstep(.25,.42,r));
 float rim=(r-.445)/.030,edge=exp(-rim*rim)*(.62+.38*noise(vec2(floor(a*5.),4.)));
 float q=(r-.49)/.142,ring=max(0.,floor(q)),n=floor(6.+ring*1.7),k=a/6.2831853*n+ring*.37+breezeClock*.010*(mod(ring,2.)*2.-1.),cell=mod(floor(k),n);
 float id=noise(vec2(ring*7.3+1.7,cell+3.1)),along=abs(fract(k)-.5+.10*(id-.5))*2.,across=abs(fract(q)-.5+.12*(id-.5))*2.;
 float bristle=soft(vec2(a*2.+id*9.,r*62.)),mark=smoothstep(1.,.80,along)*smoothstep(1.,.52,across+.30*(bristle-.5));
 float far=1.-smoothstep(.55,2.35,r);
 vec3 hue=mod(ring,2.)<.5?vec3(1.,.55,.06):vec3(1.,.80,.22);hue=mix(hue,vec3(1.,.70,.24),.35*id)*(.90+.18*bristle);
 float arc=q<0.?0.:mark*far*far*(.70+.30*id);
 vec3 hot=mix(hue,vec3(1.,.42,.02),edge);hot=mix(hot,body,core);
 cover=max(core,max(edge,arc*.92));return hot;
}
// Shadow and light were found at half size. Gather what belongs to this surface.
vec3 gather(float z){
 vec3 sum=vec3(0.);float total=.0001;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
  vec2 uv=v+vec2(float(i),float(j))*pixel*3.1;float w=1./(1.+40.*abs(eyeDistance(uv)-z)/z)*(i==0&&j==0?1.6:1.);
  sum+=w*texture2D(lightMap,uv).rgb;total+=w;
 }
 return sum/total;
}
void main(){
 vec3 c=texture2D(beauty,v).rgb;
 float z=eyeDistance(v);
 vec3 ray=normalize(vec3((v*2.-1.)*shape,-1.));
 float e=dot(ray,up),near=dot(ray,sunWay),off=acos(clamp(near,-1.,1.));
 bool air=z>470.;
 vec3 side=normalize(cross(sunWay,up)),over=cross(side,sunWay);
 vec2 rose=vec2(dot(ray,side),dot(ray,over));
 // Morning reaches every touch in its own moment.
 float grain=air?soft(rose*26.+4.):.6*soft(v/pixel/13.)+.4*soft(v/pixel*vec2(.21,.05));
 float spread=air?off*.62:.30+.42*off+.0016*min(z,160.);
 float come=smoothstep(0.,air?.16:.34,day*2.35-spread-.34*grain);
 if(come<=0.){gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  return;}
 vec3 morning;float l=luma(c),warm=c.r-c.b;
 if(air){
  // Every stroke of the night sky stays where it is and changes its mind
  // about the colour: gold at the hills, then rose, then green, then blue.
  float h=clamp(e+.018*(soft(rose*9.)-.5),-.1,1.),close=exp(-off*off*1.9);
  vec3 low=mix(vec3(.62,.26,.19),vec3(.98,.47,.07),close),rosy=mix(vec3(.38,.22,.40),vec3(.90,.42,.13),close);
  vec3 mid=mix(vec3(.13,.36,.58),vec3(.47,.66,.36),close*.95),high=vec3(.045,.23,.56);
  vec3 base=mix(low,rosy,smoothstep(.01,.15,h));base=mix(base,mid,smoothstep(.12,.33,h));base=mix(base,high,smoothstep(.34,.86,h));
  // The ridges of the old paint are still there, and catch the new light.
  vec2 q=pixel*5.;float around=.25*(luma(texture2D(beauty,v+vec2(q.x,q.y)).rgb)+luma(texture2D(beauty,v+vec2(-q.x,q.y)).rgb)+luma(texture2D(beauty,v+vec2(q.x,-q.y)).rgb)+luma(texture2D(beauty,v-q).rgb));
  float ridge=clamp((l-around)/(around+.035)*2.,-.27,.62),swirl=clamp((around-.10)*2.1,-.20,.30);
  // Between two loaded strokes the colour turns cooler, not darker.
  morning=base*(1.+swirl+ridge)+vec3(-.02,.01,.06)*clamp(-ridge*3.,0.,1.);
  // The stars go pale. Some of them can still be found, if one knows where.
  float star=smoothstep(.08,.40,warm);
  morning=mix(morning,mix(base,vec3(.95,.86,.55),.42)*(1.+ridge),star*.62);
  morning+=vec3(1.,.42,.06)*.16*exp(-off*3.4);
  float a=atan(rose.y,rose.x),cover,r=off/.190;
  if(r<2.4){vec3 hot=sunDisc(r,a,cover);morning=mix(morning,hot,cover);}
 }else{
  vec3 p=place(v,z),light=gather(z);
  float open=light.x,facing=light.y*2.-1.,flat0=smoothstep(.5,.95,light.z*2.-1.);
  float sun=mix(open*smoothstep(-.22,.55,facing),open*.86,flat0*.75);
  // Take the blue lamp of the night out of the colours, then light them again.
  float burn=smoothstep(.16,.62,warm)*smoothstep(.25,.7,c.r);
  // Close to a face the light is kinder: the features are worth more than the glare.
  float face=portrait*(1.-smoothstep(1.9,3.6,z));
  vec3 own=pow(max(c,vec3(0.)),vec3(.78+.17*face))*mix(vec3(1.20,1.08,.78),vec3(1.,.96,.88),clamp(warm*3.,0.,1.));
  own=max(vec3(0.),mix(vec3(luma(own)),own,1.18));
  vec3 cool=vec3(.86,1.02,1.40),gold=vec3(1.30,.88,.42)*1.36;
  morning=own*(cool*(1.-.10*face)+gold*sun*(1.-.34*face));
  // A window with a lamp in it is only a window now.
  morning=mix(morning,mix(c*vec3(.96,.93,.92),vec3(.86,.84,.74),.28),burn*.72);
  // Shadows are blue, not dark. He would insist.
  morning+=vec3(.008,.028,.095)*(1.-sun)*(1.-burn);
  morning+=vec3(.30,.17,.05)*pow(max(0.,1.-abs(light.z*2.-1.)),2.)*open*smoothstep(.2,.9,near)*.5;
  float mist=1.-exp(-max(0.,z-9.)*.0068);
  vec3 haze=mix(vec3(.33,.34,.60),vec3(.95,.50,.17),exp(-off*1.9));
  morning=mix(morning,haze*(.80+.9*l),mist*.60);
  morning+=vec3(1.,.50,.13)*.13*exp(-off*3.)*smoothstep(4.,70.,z);
  // Morning has real darks in it as well.
  float g=luma(morning);morning*=mix(.70,1.10,smoothstep(.012,.30,g));
  // What the sun hits full on keeps its colour. Paint has no brighter white.
  float full=max(morning.r,max(morning.g,morning.b));morning*=1./(1.+max(0.,full-.52)*.95);
 }
 morning=max(vec3(0.),mix(vec3(luma(morning)),morning,1.14));
 morning/=1.+max(0.,luma(morning)-.60)*.50;
 // The wet edge, where the new paint has just met the old.
 float lip=come*(1.-come)*4.;
 c=mix(c,morning,come)+vec3(.20,.13,.03)*lip*(air?1.:.45);
 gl_FragColor=vec4(max(c,vec3(0.)),1.);
 #include <colorspace_fragment>
}`;
const V=new T.Vector3();
export function makeDaybreak(shared){
  const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false,colorSpace:T.SRGBColorSpace}),half=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const uniforms={beauty:{value:null},lightMap:{value:half.texture},zMap:shared.zMap,pixel:shared.pixel,breezeClock:shared.breezeClock,day:shared.day,portrait:shared.portrait,
    shape:{value:new T.Vector2()},sunWay:{value:new T.Vector3()},rayWay:{value:new T.Vector3()},up:{value:new T.Vector3()}};
  const material=fragmentShader=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthWrite:false,depthTest:false}),trace=material(traceShader),paint=material(paintShader);
  const turn=(v,lon,la,cam)=>v.set(Math.sin(lon)*Math.cos(la),Math.sin(la),-Math.cos(lon)*Math.cos(la)).transformDirection(cam.matrixWorldInverse);
  // pass(renderTarget, material) is the lens's own way of drawing a full picture.
  return function(pass,beauty,cam,day,w,h){
    if(target.width!==w||target.height!==h){target.setSize(w,h);half.setSize(Math.ceil(w/2),Math.ceil(h/2))}
    // It rises out of the hills while it is being painted.
    const rise=Math.min(1,day*1.12),lat=sunAt.lat-.19*(1-rise)**2,tan=Math.tan((cam.fov||55)*Math.PI/360)/(cam.zoom||1);
    uniforms.shape.value.set(tan*cam.aspect,tan);uniforms.beauty.value=beauty;
    turn(uniforms.sunWay.value,sunAt.lon,lat,cam);
    // The shadows are drawn from a slightly higher sun, or they would never end.
    turn(uniforms.rayWay.value,sunAt.lon,.31,cam);
    uniforms.up.value.copy(V.set(0,1,0)).transformDirection(cam.matrixWorldInverse);
    uniforms.lightMap.value=null;pass(half,trace);uniforms.lightMap.value=half.texture;pass(target,paint);
    return target.texture;
  };
}
