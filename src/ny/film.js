import * as T from 'three';
// How the city gets onto the film. A real exposure with light above white, the
// wet street upside down in a second picture, a lens with a depth that lets
// far lamps grow into discs, and a print that starts out in silver and gains
// one colour at a time as the city wakes.
const vertex=`out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const head=`precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;`;
// First step of the glow: a wide filter that keeps single hot pixels quiet.
const down=head+`uniform sampler2D a;uniform vec2 px;uniform float first;
vec3 q(vec2 d){vec3 c=texture(a,v+d*px).rgb;if(any(isnan(c))||any(isinf(c)))c=vec3(0.);c=clamp(c,0.,60.);return first>.5?c/(1.+max(c.r,max(c.g,c.b))):c;}
void main(){vec3 c=q(vec2(0.))*.125;c+=(q(vec2(-1.,-1.))+q(vec2(1.,-1.))+q(vec2(-1.,1.))+q(vec2(1.,1.)))*.125;
 c+=(q(vec2(-2.,0.))+q(vec2(2.,0.))+q(vec2(0.,-2.))+q(vec2(0.,2.)))*.0625;c+=(q(vec2(-2.,-2.))+q(vec2(2.,-2.))+q(vec2(-2.,2.))+q(vec2(2.,2.)))*.03125;
 if(first>.5){c=c/max(1.-max(c.r,max(c.g,c.b)),.02);float l=max(c.r,max(c.g,c.b));c*=smoothstep(.35,1.6,l);}o=vec4(c,1.);}`;
const up=head+`uniform sampler2D a,b;uniform vec2 px;uniform float mixing;
void main(){vec3 c=texture(a,v).rgb*4.;c+=(texture(a,v+vec2(px.x,0.)).rgb+texture(a,v-vec2(px.x,0.)).rgb+texture(a,v+vec2(0.,px.y)).rgb+texture(a,v-vec2(0.,px.y)).rgb)*2.;
 c+=texture(a,v+px).rgb+texture(a,v-px).rgb+texture(a,v+vec2(px.x,-px.y)).rgb+texture(a,v+vec2(-px.x,px.y)).rgb;o=vec4(mix(texture(b,v).rgb,c/16.,mixing),1.);}`;
const lens=`uniform highp sampler2D zed;uniform vec2 clip;uniform vec3 focus;
float dist(vec2 u){float z=texture(zed,u).r*2.-1.;return 2.*clip.x*clip.y/(clip.y+clip.x-z*(clip.y-clip.x));}
float circle(float d){float c=(1.-focus.x/max(d,.05))*focus.y;return clamp(c,-focus.z,focus.z);}`;
// Half the size: colour, and how large the disc of that spot is.
const prep=head+lens+`uniform sampler2D a;uniform vec2 px;
void main(){vec3 c=vec3(0.);float w=0.,k=0.;for(int i=0;i<4;i++){vec2 d=vec2(float(i&1)-.5,float(i>>1)-.5)*px;vec3 q=texture(a,v+d).rgb;if(any(isnan(q))||any(isinf(q)))q=vec3(0.);float z=circle(dist(v+d)),m=1./(1.+max(q.r,max(q.g,q.b))*.25);c+=q*m;w+=m;k=abs(z)>abs(k)?z:k;}o=vec4(c/w,k*.5);}`;
const disc=head+`uniform sampler2D a;uniform vec2 px;uniform float size,turn;uniform int taps;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){vec4 c=texture(a,v);vec3 s=c.rgb;float w=1.,own=abs(c.a);float r0=h(gl_FragCoord.xy)*turn;float big=own;
 for(int i=1;i<taps;i++){float f=sqrt(float(i)/float(taps)),t=float(i)*2.39996+r0;vec2 d=vec2(cos(t),sin(t))*f*size;vec4 q=texture(a,v+d*px);float l=f*size;
  // A spot only spills over us if its disc reaches here and it is not behind.
  float k=q.a>c.a?min(abs(q.a),max(own,-0.)*2.+.0):abs(q.a);k=q.a<0.?abs(q.a):k;float m=smoothstep(l-1.2,l+1.2,k);s+=q.rgb*m;w+=m;big=max(big,q.a<0.?abs(q.a)*m:0.);}
 o=vec4(s/w,c.a<0.||big>own?-max(big,own):c.a);}`;
// Where things meet, less light finds its way in: under a car, behind a
// drainpipe, between a foot and the pavement. Read out of the distances alone.
const corners=head+lens+`uniform vec2 px,half_;
vec3 at(vec2 u){float z=dist(u);return vec3((u*2.-1.)*half_*z,-z);}
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){vec3 p=at(v);float z=-p.z;if(z>46.){o=vec4(1.,z,0.,1.);return;}
 vec3 r=at(v+vec2(px.x,0.))-p,l=p-at(v-vec2(px.x,0.)),t=at(v+vec2(0.,px.y))-p,b=p-at(v-vec2(0.,px.y));vec3 dx=abs(r.z)<abs(l.z)?r:l,dy=abs(t.z)<abs(b.z)?t:b,n=normalize(cross(dx,dy));
 float R=.62,size=min(R/(half_.y*z)*.5,.16),j=h(gl_FragCoord.xy)*6.283,s=0.;for(int i=0;i<11;i++){float f=(float(i)+.5)/11.,a=float(i)*2.39996+j;vec2 d=vec2(cos(a)*half_.y/half_.x,sin(a))*size*f;vec3 q=at(v+d)-p;float e=dot(q,q);s+=max(0.,dot(q,n)-.012-z*.0016)/(e+.018)*smoothstep(R*R,.0,e);}
 o=vec4(clamp(1.-s*.150,0.,1.),z,0.,1.);}`;
const calm=head+`uniform sampler2D a;uniform vec2 px;void main(){vec2 c=texture(a,v).rg;float s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 q=texture(a,v+(vec2(float(x),float(y))+.5)*px).rg;float k=1./(.02+abs(q.g-c.g)*3.);s+=q.r*k;w+=k;}o=vec4(s/w,c.g,0.,1.);}`;
const finish=head+lens+`uniform sampler2D ao;uniform float ao_,blur,blurFrom;uniform mat4 was;uniform sampler2D a,glow,soft;uniform vec2 px;uniform mat4 back;uniform vec3 eye;uniform vec4 wakeY,wakeR,wakeB,wakeG;uniform vec2 out_;uniform float expo,time,bloom,smooth_,silver,flat_,fade,own_;uniform vec3 fadeTo;
float lum(vec3 c){return dot(c,vec3(.2627,.678,.0593));}
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec3 film(vec3 x){x=max(vec3(0.),x);x*=.82;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec4 sharp(vec2 u){
 if(smooth_<.5)return texture(a,u);
 // No edges from the card itself: soften the steps that show the most.
 vec4 m=texture(a,u);float M=lum(film(m.rgb)),n=lum(film(texture(a,u+vec2(0.,px.y)).rgb)),s=lum(film(texture(a,u-vec2(0.,px.y)).rgb)),e=lum(film(texture(a,u+vec2(px.x,0.)).rgb)),w=lum(film(texture(a,u-vec2(px.x,0.)).rgb));
 float lo=min(M,min(min(n,s),min(e,w))),hi=max(M,max(max(n,s),max(e,w))),r=hi-lo;if(r<max(.035,hi*.11))return m;
 vec2 g=vec2(-((n+s)-2.*M)+(e-w)*0.,0.);float ho=abs(n+s-2.*M),ve=abs(e+w-2.*M);bool hz=ho>=ve;float p1=hz?n:e,p2=hz?s:w;float sg=abs(p1-M)>=abs(p2-M)?1.:-1.;float b=clamp(abs((n+s+e+w)*.25-M)/r,0.,1.);b=smoothstep(0.,1.,b);b=b*b*.75;
 return texture(a,u+(hz?vec2(0.,px.y):vec2(px.x,0.))*sg*b);}
void main(){
 float d=dist(v),k=circle(d);vec4 A=sharp(v);vec3 c=A.rgb;if(any(isnan(c))||any(isinf(c)))c=vec3(0.);vec4 S=texture(soft,v);
 // A moving lens smears what it passes, as long as the shutter is open.
 if(blur>.001&&d>blurFrom){vec4 w0=back*vec4(v*2.-1.,texture(zed,v).r*2.-1.,1.),q=was*vec4(w0.xyz/w0.w,1.);if(q.w>0.){vec2 e=(v-(q.xy/q.w*.5+.5))*blur;float l=length(e);e*=min(1.,.045/max(l,1e-5));if(l>px.x){float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);vec3 m=c;float w=1.;for(int i=0;i<7;i++){vec2 u=v+e*((float(i)+j)/7.-.5);float z=dist(u);float g=z>blurFrom?1.:0.;vec3 o=min(texture(a,u).rgb,vec3(8.));if(any(isnan(o)))g=0.,o=c;m+=o*g;w+=g;}c=m/w;}}}
 if(ao_>.0){float s=texture(ao,v).r;s=mix(1.,s,ao_*smoothstep(44.,24.,d)*smoothstep(2.2,.7,max(c.r,max(c.g,c.b))));c*=s;S.rgb*=s;}
 float m=max(smoothstep(.9,2.2,abs(k)),S.a<0.?smoothstep(.9,2.4,-S.a*2.):0.);c=mix(c,S.rgb,m);
 c+=texture(glow,v).rgb*bloom;c*=expo;
 // Silver first. Each colour arrives as a wave that runs down the streets.
 vec3 far=(back*vec4(v*2.-1.,texture(zed,v).r*2.-1.,1.)).xyz/(back*vec4(v*2.-1.,texture(zed,v).r*2.-1.,1.)).w;
 vec4 r=vec4(distance(far.xz,wakeY.xy),distance(far.xz,wakeR.xy),distance(far.xz,wakeB.xy),distance(far.xz,wakeG.xy));
 vec4 on=smoothstep(vec4(0.),vec4(9.),vec4(wakeY.z,wakeR.z,wakeB.z,wakeG.z)-r);
 float L=dot(c,vec3(.10,.73,.17)),mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),q=mx-mn+1e-5;float hue=mx==c.r?(c.g-c.b)/q:mx==c.g?2.+(c.b-c.r)/q:4.+(c.r-c.g)/q;hue=mod(hue,6.);
 float wr=smoothstep(.34,.22,hue)+smoothstep(5.30,5.72,hue),wy=smoothstep(.22,.34,hue)*smoothstep(1.42,1.12,hue),wg=smoothstep(1.12,1.42,hue)*smoothstep(3.05,2.7,hue),wb=smoothstep(2.7,3.05,hue)*smoothstep(5.72,5.30,hue);
 float keep=clamp(wy*on.x+wr*on.y+wb*on.z+wg*on.w,0.,1.);
 // Living skin comes back with the first colour. What is his own never left.
 float own=smoothstep(.62,.92,A.a),flesh=clamp(1.-abs(A.a-.5)*3.5,0.,1.);keep=max(max(keep,flesh*max(on.x*.94,on.y)*mix(1.-smoothstep(3.7,4.3,hue)*smoothstep(5.9,5.6,hue),1.,on.z)),own);c=mix(c,c*vec3(.68,1.,1.80),own*own_);keep=mix(1.,keep,silver);
 // The front of the wave is brighter than what it leaves behind.
 vec4 edge=exp(-pow((vec4(wakeY.z,wakeR.z,wakeB.z,wakeG.z)-r)*.16,vec4(2.)))*vec4(wakeY.w,wakeR.w,wakeB.w,wakeG.w);c*=1.+dot(edge,vec4(1.1));
 vec3 grey=vec3(L*1.16)*mix(vec3(1.02,.985,.93),vec3(1.,.97,.90),smoothstep(0.,.6,L));c=mix(grey,mix(vec3(L),c,1.10),keep);
 c=film(c);
 // Shadows lean to blue where there is colour, highlights stay warm.
 c=mix(c,c*c*(3.-2.*c),.16);c+=vec3(-.004,.000,.007)*(1.-lum(c))*keep;
 vec2 e=(v-.5)*vec2(1.,.86);c*=1.-dot(e,e)*.62*(1.-flat_);
 c=pow(max(c,vec3(0.)),vec3(1./2.2));float g=(h(gl_FragCoord.xy+fract(time*7.3)*91.)-.5);c+=g*mix(.030,.012,lum(c))*(1.-.6*flat_);
 o=vec4(mix(c,fadeTo,fade),1.);}`;
export function makeFilm(renderer){
  const half={type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false};
  const coarse=globalThis.matchMedia?.('(pointer:coarse)')?.matches,samples=renderer.capabilities.maxSamples>=4&&!coarse?4:0;
  const main=new T.WebGLRenderTarget(4,4,{...half,depthBuffer:true,samples,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)});
  const mirror=new T.WebGLRenderTarget(4,4,{...half,depthBuffer:true,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const steps=[0,1,2,3,4,5].map(()=>new T.WebGLRenderTarget(4,4,half)),ups=[0,1,2,3,4].map(()=>new T.WebGLRenderTarget(4,4,half)),near=[0,1,2].map(()=>new T.WebGLRenderTarget(4,4,half)),dim=[0,1].map(()=>new T.WebGLRenderTarget(4,4,half));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const mat=(fragmentShader,uniforms)=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vertex,fragmentShader,uniforms,depthTest:false,depthWrite:false});
  const V=x=>({value:x}),px=V(new T.Vector2()),clip=V(new T.Vector2(.05,580)),focus=V(new T.Vector3(5,6,9)),zed=V(main.depthTexture);
  const U={a:V(null),b:V(null),px,first:V(0),mixing:V(.6)},P={a:V(main.texture),px:V(new T.Vector2()),zed,clip,focus},D={a:V(null),px:V(new T.Vector2()),size:V(8),turn:V(0),taps:V(18)};
  const F={a:V(main.texture),glow:V(null),soft:V(null),px:V(new T.Vector2()),zed,clip,focus,back:V(new T.Matrix4()),eye:V(new T.Vector3()),wakeY:V(new T.Vector4(0,0,-20,0)),wakeR:V(new T.Vector4(0,0,-20,0)),wakeB:V(new T.Vector4(0,0,-20,0)),wakeG:V(new T.Vector4(0,0,-20,0)),out_:V(new T.Vector2()),expo:V(1),time:V(0),bloom:V(.085),smooth_:V(samples?0:1),silver:V(1),flat_:V(0),own_:V(0),fade:V(0),fadeTo:V(new T.Vector3()),ao:V(null),ao_:V(coarse?0:.85),blur:V(0),blurFrom:V(0),was:V(new T.Matrix4())},C={zed,clip,px:V(new T.Vector2()),half_:V(new T.Vector2())},Q={a:V(null),px:V(new T.Vector2())};
  const mDown=mat(down,U),mUp=mat(up,U),mPrep=mat(prep,P),mDisc=mat(disc,D),mEnd=mat(finish,F),mDim=mat(corners,C),mCalm=mat(calm,Q),VP=new T.Matrix4();let before_=false;
  const quad=new T.Mesh(g,mDown),stage=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;stage.add(quad);
  const pass=(m,to)=>{quad.material=m;renderer.setRenderTarget(to);renderer.render(stage,flat)};
  const size=new T.Vector2(),under=new T.PerspectiveCamera(),dir=new T.Vector3(),pos=new T.Vector3(),upv=new T.Vector3(),M=new T.Matrix4();under.layers.mask=2;let W=0,H=0,quality=1;
  function fit(w,h){
    if(w===W&&h===H)return;W=w;H=h;main.setSize(w,h);const k=coarse?.42:.5;mirror.setSize(Math.ceil(w*k),Math.ceil(h*k));let x=w,y=h;
    for(let i=0;i<6;i++){x=Math.max(2,x>>1);y=Math.max(2,y>>1);steps[i].setSize(x,y);if(i<5)ups[i].setSize(x,y)}for(const n of [...near,...dim])n.setSize(w>>1,h>>1);
  }
  // scene, camera; stuff holds the uniforms of the city material.
  function shoot(scene,cam,stuff,{mirrored=true,ground=null,before}={}){
    renderer.getDrawingBufferSize(size);fit(size.x,size.y);const old=renderer.autoClear;renderer.autoClear=true;
    clip.value.set(cam.near,cam.far);cam.updateMatrixWorld();cam.getWorldPosition(pos);stuff.u.uEye.value.copy(pos);
    if(mirrored&&stuff.u.uMirrorOn.value>.5){
      // The same eye, as far below the street as it is above it.
      under.fov=cam.fov;under.aspect=cam.aspect;under.near=cam.near;under.far=Math.min(cam.far,260);{const v=cam.view;if(v?.enabled)under.setViewOffset(v.fullWidth,v.fullHeight,-v.offsetX,v.offsetY,v.width,v.height);else if(under.view?.enabled)under.clearViewOffset()}under.updateProjectionMatrix();cam.getWorldDirection(dir);upv.set(0,1,0).applyQuaternion(cam.quaternion);
      under.position.set(pos.x,-pos.y,pos.z);under.up.set(upv.x,-upv.y,upv.z);under.lookAt(pos.x+dir.x,-(pos.y+dir.y),pos.z+dir.z);under.updateMatrixWorld();
      stuff.u.uEye.value.copy(under.position);before?.(true);renderer.setRenderTarget(mirror);renderer.render(scene,under);before?.(false);stuff.u.uEye.value.copy(pos);stuff.u.uMirror.value=mirror.texture;
    }
    stuff.u.uScreen.value.set(W,H);renderer.setRenderTarget(main);renderer.render(scene,cam);
    let src=main.texture,w=W,h=H;for(let i=0;i<6;i++){U.a.value=src;px.value.set(1/w,1/h);U.first.value=i?0:1;pass(mDown,steps[i]);src=steps[i].texture;w=steps[i].width;h=steps[i].height}
    let low=steps[5];for(let i=4;i>=0;i--){U.a.value=low.texture;U.b.value=steps[i].texture;px.value.set(1/low.width,1/low.height);U.mixing.value=[.72,.68,.62,.58,.52][i];pass(mUp,ups[i]);low=ups[i]}
    P.px.value.set(1/W,1/H);pass(mPrep,near[0]);const s=focus.value.z;D.px.value.set(2/W,2/H);
    D.a.value=near[0].texture;D.size.value=s*.5;D.taps.value=coarse?14:22;D.turn.value=6.283;pass(mDisc,near[1]);D.a.value=near[1].texture;D.size.value=s*.5*.32;D.taps.value=7;D.turn.value=6.283;pass(mDisc,near[2]);
    F.glow.value=ups[0].texture;F.soft.value=near[2].texture;F.px.value.set(1/W,1/H);F.back.value.copy(cam.matrixWorld).multiply(M.copy(cam.projectionMatrix).invert());F.eye.value.copy(pos);
    if(F.ao_.value>0){const t=Math.tan(cam.fov*Math.PI/360),v=cam.view;void v;C.half_.value.set(t*cam.aspect,t);C.px.value.set(2/W,2/H);pass(mDim,dim[0]);Q.a.value=dim[0].texture;Q.px.value.set(2/W,2/H);pass(mCalm,dim[1]);F.ao.value=dim[1].texture}
    VP.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse.copy(cam.matrixWorld).invert());if(!before_){F.was.value.copy(VP);before_=true}pass(mEnd,null);F.was.value.copy(VP);renderer.autoClear=old;
  }
  return {shoot,main,mirror,look:F,focus:focus.value,
    // Distance, and how large the discs may get in thousandths of the height.
    aim(d,open=6,limit=9){focus.value.set(d,open*H/1000,Math.max(2,limit*H/1000))},
    dispose(){for(const t of [main,mirror,...steps,...ups,...near,...dim])t.dispose()}};
}
