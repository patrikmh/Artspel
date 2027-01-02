import * as T from 'three';
// The film for a camera that fits in a pocket. The canvas is always sharp and
// never changes its size; only the plate that the light falls on is used a
// little less of when the card cannot keep up, in steps too small to see.
//   light → plate → half a plate with the discs → glow → haze → print → canvas
const vertex=`out vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
const head=`precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;`;
const lens=`uniform highp sampler2D zed;uniform vec2 clip,part;uniform vec3 focus;
float dist(vec2 u){float z=texture(zed,u*part).r*2.-1.;return 2.*clip.x*clip.y/(clip.y+clip.x-z*(clip.y-clip.x));}
float circle(float d){return clamp((1.-focus.x/max(d,.05))*focus.y,-focus.z,focus.z);}`;
// Long soft streaks on wet asphalt: what stands over it, drawn out downwards.
const streak=head+`uniform sampler2D a;void main(){vec3 c=vec3(0.);float s=0.;for(int i=0;i<13;i++){float u=float(i)/12.-.30,w=exp(-u*u*5.5);c+=min(textureLod(a,vec2(v.x,clamp(v.y+u*.20,.002,.998)),2.2+2.4*abs(u)).rgb,vec3(14.))*w;s+=w;}o=vec4(c/s,1.);}`;
const prep=head+lens+`uniform sampler2D a;uniform vec2 px;
void main(){vec3 c=vec3(0.);float w=0.,k=0.;for(int i=0;i<4;i++){vec2 d=(vec2(float(i&1),float(i>>1))-.5)*px,u=clamp(v+d,vec2(0.),vec2(1.)-px);vec3 q=texture(a,u*part).rgb;if(any(isnan(q))||any(isinf(q)))q=vec3(0.);q=min(q,vec3(60.));float z=circle(dist(u)),m=1./(1.+max(q.r,max(q.g,q.b))*.25);c+=q*m;w+=m;k=abs(z)>abs(k)?z:k;}o=vec4(c/w,k*.5);}`;
const disc=head+`uniform sampler2D a;uniform vec2 px;uniform float size;uniform int taps;
void main(){vec4 c=texture(a,v);vec3 s=c.rgb;float w=1.,own=abs(c.a),big=own,r0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;
 for(int i=1;i<taps;i++){float f=sqrt(float(i)/float(taps)),t=float(i)*2.39996+r0;vec4 q=texture(a,v+vec2(cos(t),sin(t))*f*size*px);float l=f*size,k=q.a>c.a?min(abs(q.a),own*2.):abs(q.a);k=q.a<0.?abs(q.a):k;float m=smoothstep(l-1.2,l+1.2,k);s+=q.rgb*m;w+=m;big=max(big,q.a<0.?abs(q.a)*m:0.);}
 o=vec4(s/w,c.a<0.||big>own?-max(big,own):c.a);}`;
const down=head+`uniform sampler2D a;uniform vec2 px;uniform float first;
vec3 q(vec2 d){vec3 c=texture(a,v+d*px).rgb;return first>.5?c/(1.+max(c.r,max(c.g,c.b))):c;}
void main(){vec3 c=q(vec2(0.))*.2;c+=(q(vec2(-1.,-1.))+q(vec2(1.,-1.))+q(vec2(-1.,1.))+q(vec2(1.,1.)))*.125;c+=(q(vec2(-2.,0.))+q(vec2(2.,0.))+q(vec2(0.,-2.))+q(vec2(0.,2.)))*.075;
 if(first>.5){c=c/max(1.-max(c.r,max(c.g,c.b)),.02);float l=max(c.r,max(c.g,c.b));c*=smoothstep(.35,1.6,l);}o=vec4(c,1.);}`;
const up=head+`uniform sampler2D a,b;uniform vec2 px;uniform float mixing;
void main(){vec3 c=texture(a,v).rgb*.25;c+=(texture(a,v+vec2(px.x,0.)).rgb+texture(a,v-vec2(px.x,0.)).rgb+texture(a,v+vec2(0.,px.y)).rgb+texture(a,v-vec2(0.,px.y)).rgb)*.125;c+=(texture(a,v+px).rgb+texture(a,v-px).rgb+texture(a,v+vec2(px.x,-px.y)).rgb+texture(a,v+vec2(-px.x,px.y)).rgb)*.0625;o=vec4(mix(texture(b,v).rgb,c,mixing),1.);}`;
// The damp air between here and there shines where the lamps reach it.
const haze=head+lens+`precision highp sampler3D;uniform sampler3D uFr,uFg,uFb;uniform vec4 uFbox;uniform float uFtop,uDim;uniform vec3 eye;uniform mat4 back;uniform float damp,reach;
void main(){vec4 q=back*vec4(v*2.-1.,1.,1.);vec3 d=q.xyz/q.w-eye;float l=length(d);d/=l;vec4 f=back*vec4(0.,0.,1.,1.);float far=min(dist(v)/max(dot(d,normalize(f.xyz/f.w-eye)),.2),reach),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 c=vec3(0.);float was=0.;
 for(int i=0;i<10;i++){float t=(float(i)+j)/10.;t=t*t*far;vec3 p=eye+d*t;if(p.y<0.)break;vec3 u=vec3((p.xz-uFbox.xy)*uFbox.zw,sqrt(clamp(p.y/uFtop,0.,1.)));vec3 q=vec3(texture(uFr,u).r,texture(uFg,u).r,texture(uFb,u).r);c+=q*smoothstep(.15,2.2,q.r)*min(1.,26./max(q.r,1e-3))*(t-was)*exp(-t*.018)*exp(-p.y*.045);was=t;}
 o=vec4(c*damp*uDim,1.);}`;
const settle=head+`uniform sampler2D a;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int y=0;y<4;y++)for(int x=0;x<4;x++)c+=texture(a,v+(vec2(float(x),float(y))-1.5)*px).rgb;o=vec4(c*.0625,1.);}`;
// ——— The print: exposure, the colours that are awake, the curve of the film ———
const print_=head+lens+`uniform sampler2D a,glow,soft,mist;uniform float blur,blurFrom;uniform mat4 was,back;uniform vec2 px;uniform vec4 wakeY,wakeR,wakeB,wakeG;uniform float expo,bloom,silver,flat_,fade,own_,waking;uniform vec3 fadeTo;
vec3 film(vec3 x){x=max(vec3(0.),x);x*=.82;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){float d=dist(v),k=circle(d);vec2 lim=vec2(1.)-px;vec4 A=texture(a,min(v,lim)*part);vec3 c=min(A.rgb,vec3(200.));if(any(isnan(c))||any(isinf(c)))c=vec3(0.);vec4 S=texture(soft,v);
 if(blur>.001&&d>blurFrom){vec4 w0=back*vec4(v*2.-1.,texture(zed,v*part).r*2.-1.,1.),q=was*vec4(w0.xyz/w0.w,1.);if(q.w>0.){vec2 e=(v-(q.xy/q.w*.5+.5))*blur;float l=length(e);e*=min(1.,.045/max(l,1e-5));if(l>px.x){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 m=c;float w=1.;for(int i=0;i<6;i++){vec2 u=clamp(v+e*((float(i)+j)/6.-.5),vec2(0.),lim);float g=dist(u)>blurFrom?1.:0.;vec3 s=min(texture(a,u*part).rgb,vec3(8.));m+=s*g;w+=g;}c=m/w;}}}
 float m=max(smoothstep(.9,2.2,abs(k)),S.a<0.?smoothstep(.9,2.4,-S.a*2.):0.);c=mix(c,S.rgb,m);
 c+=texture(mist,v).rgb;c+=texture(glow,v).rgb*bloom;c*=expo;
 vec4 on=clamp(vec4(wakeY.z,wakeR.z,wakeB.z,wakeG.z)/9.,0.,1.);
 if(waking>.5){vec4 f=back*vec4(v*2.-1.,texture(zed,v*part).r*2.-1.,1.);vec3 far=f.xyz/f.w;vec4 r=vec4(distance(far.xz,wakeY.xy),distance(far.xz,wakeR.xy),distance(far.xz,wakeB.xy),distance(far.xz,wakeG.xy)),z=vec4(wakeY.z,wakeR.z,wakeB.z,wakeG.z)-r;on=smoothstep(vec4(0.),vec4(9.),z);vec4 edge=exp(-z*z*.0256)*vec4(wakeY.w,wakeR.w,wakeB.w,wakeG.w);c*=1.+dot(edge,vec4(1.1));}
 float L=dot(c,vec3(.10,.73,.17)),mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),q=mx-mn+1e-5,hue=mx==c.r?(c.g-c.b)/q:mx==c.g?2.+(c.b-c.r)/q:4.+(c.r-c.g)/q;hue=mod(hue,6.);
 float wr=smoothstep(.34,.22,hue)+smoothstep(5.30,5.72,hue),wy=smoothstep(.22,.34,hue)*smoothstep(1.42,1.12,hue),wg=smoothstep(1.12,1.42,hue)*smoothstep(3.05,2.7,hue),wb=smoothstep(2.7,3.05,hue)*smoothstep(5.72,5.30,hue),keep=clamp(wy*on.x+wr*on.y+wb*on.z+wg*on.w,0.,1.);
 float own=smoothstep(.62,.92,A.a),flesh=clamp(1.-abs(A.a-.5)*3.5,0.,1.);keep=max(max(keep,flesh*max(on.x*.94,on.y)*mix(1.-smoothstep(3.7,4.3,hue)*smoothstep(5.9,5.6,hue),1.,on.z)),own);c=mix(c,c*vec3(.68,1.,1.80),own*own_);keep=mix(1.,keep,silver);
 vec3 grey=vec3(L*1.16)*mix(vec3(1.02,.985,.93),vec3(1.,.97,.90),smoothstep(0.,.6,L));c=film(mix(grey,mix(vec3(L),c,1.10),keep));
 float l=dot(c,vec3(.2627,.678,.0593));c=mix(c,c*c*(3.-2.*c),.16);c+=vec3(-.004,.000,.007)*(1.-l)*keep;vec2 e=(v-.5)*vec2(1.,.86);c*=1.-dot(e,e)*.62*(1.-flat_);c=pow(max(c,vec3(0.)),vec3(1./2.2));c=mix(c,fadeTo,fade);
 o=vec4(c,dot(c,vec3(.299,.587,.114)));}`;
// ——— On the canvas: edges smoothed along themselves, and the detail brought back ———
const show=head+`uniform sampler2D a;uniform vec2 px,part;uniform float time,grain,crisp;
vec4 at(vec2 u){return texture(a,clamp(u,vec2(.5)*px,vec2(1.)-px*.5)*part);}
void main(){vec4 M=at(v),n=at(v+vec2(0.,px.y)),s=at(v-vec2(0.,px.y)),e=at(v+vec2(px.x,0.)),w=at(v-vec2(px.x,0.));float lo=min(M.a,min(min(n.a,s.a),min(e.a,w.a))),hi=max(M.a,max(max(n.a,s.a),max(e.a,w.a))),r=hi-lo;vec3 c=M.rgb;
 if(r>max(.045,hi*.12)){vec4 ne=at(v+px),sw=at(v-px),nw=at(v+vec2(-px.x,px.y)),se=at(v+vec2(px.x,-px.y));vec2 g=vec2(-((nw.a+ne.a)-(sw.a+se.a)),((nw.a+sw.a)-(ne.a+se.a)));float red=max((nw.a+ne.a+sw.a+se.a)*.03125,.0078),k=1./(min(abs(g.x),abs(g.y))+red);g=clamp(g*k,vec2(-6.),vec2(6.))*px;vec3 A=.5*(at(v+g*(1./3.-.5)).rgb+at(v+g*(2./3.-.5)).rgb),B=A*.5+.25*(at(v-g*.5).rgb+at(v+g*.5).rgb);float b=dot(B,vec3(.299,.587,.114));c=b<lo||b>hi?A:B;}
 else{vec3 m=(n.rgb+s.rgb+e.rgb+w.rgb)*.25;c=clamp(c+(c-m)*crisp,vec3(0.),vec3(1.));}
 float h=fract(52.9829189*fract(dot(gl_FragCoord.xy+mod(time*60.,61.)*5.588,vec2(.06711056,.00583715))))-.5;o=vec4(c+h*grain,1.);}`;
export function makeReel(renderer){
  const half={type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false},aim_=(o={})=>new T.WebGLRenderTarget(4,4,{...half,...o});
  const main=aim_({depthBuffer:true,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)}),mirror=aim_({depthBuffer:true,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),long=aim_(),near=[0,1,2].map(()=>aim_()),steps=[0,1,2,3,4].map(()=>aim_()),ups=[0,1,2,3].map(()=>aim_()),air=aim_(),calm_=aim_(),ldr=aim_({type:T.UnsignedByteType}),all=[main,mirror,long,...near,...steps,...ups,air,calm_,ldr];
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const mat=(fragmentShader,uniforms)=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vertex,fragmentShader,uniforms,depthTest:false,depthWrite:false}),V=x=>({value:x});
  const clip=V(new T.Vector2(.05,580)),focus=V(new T.Vector3(5,6,9)),part=V(new T.Vector2(1,1)),zed=V(main.depthTexture),back=V(new T.Matrix4()),eye=V(new T.Vector3()),inner=V(new T.Vector2());
  const none=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);none.needsUpdate=true;const P={a:V(main.texture),px:inner,zed,clip,part,focus},D={a:V(null),px:V(new T.Vector2()),size:V(8),taps:V(14)},U={a:V(null),b:V(null),px:V(new T.Vector2()),first:V(0),mixing:V(.6)},X={a:V(mirror.texture)},Z={a:V(air.texture),px:V(new T.Vector2())};
  const H={zed,clip,part,focus,eye,back,damp:V(.00042),reach:V(46),uFr:V(null),uFg:V(null),uFb:V(null),uFbox:V(new T.Vector4()),uFtop:V(26),uDim:V(1)};
  const wake=()=>V(new T.Vector4(0,0,-20,0)),F={a:V(main.texture),glow:V(null),soft:V(near[2].texture),mist:V(air.texture),px:inner,zed,clip,part,focus,back,was:V(new T.Matrix4()),wakeY:wake(),wakeR:wake(),wakeB:wake(),wakeG:wake(),expo:V(1),time:V(0),bloom:V(.085),silver:V(1),flat_:V(0),own_:V(0),fade:V(0),fadeTo:V(new T.Vector3()),blur:V(0),blurFrom:V(0),waking:V(0),ao_:V(0),eye};
  const S={a:V(ldr.texture),px:inner,part,time:F.time,grain:V(.022),crisp:V(.28)};
  const mStreak=mat(streak,X),mPrep=mat(prep,P),mDisc=mat(disc,D),mDown=mat(down,U),mUp=mat(up,U),mHaze=mat(haze,H),mSettle=mat(settle,Z),mPrint=mat(print_,F),mShow=mat(show,S);
  const quad=new T.Mesh(g,mDown),stage=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;stage.add(quad);const pass=(m,to)=>{quad.material=m;renderer.setRenderTarget(to);renderer.render(stage,flat)};
  const size=new T.Vector2(),under=new T.PerspectiveCamera(),dir=new T.Vector3(),pos=new T.Vector3(),upv=new T.Vector3(),M=new T.Matrix4(),VP=new T.Matrix4();under.layers.mask=2;let W=0,Hh=0,w=0,h=0,before_=false,share=.84;
  // The plate holds 1.62 grains to every point of the screen, if the canvas has as many.
  function fit(cw,ch){
    if(cw===W&&ch===Hh)return;W=cw;Hh=ch;const k=Math.min(1,1.62/renderer.getPixelRatio()),x=Math.ceil(cw*k),y=Math.ceil(ch*k);main.setSize(x,y);ldr.setSize(x,y);mirror.setSize(Math.ceil(x*.36),Math.ceil(y*.36));long.setSize(Math.ceil(x*.18),Math.ceil(y*.18));let a=x>>1,b=y>>1;for(const n of near)n.setSize(a,b);air.setSize(x>>2,y>>2);calm_.setSize(x>>2,y>>2);for(let i=0;i<5;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);steps[i].setSize(a,b);if(i<4)ups[i].setSize(a,b)}
  }
  function shoot(scene,cam,stuff,{mirrored=true,before}={}){
    renderer.getDrawingBufferSize(size);fit(size.x,size.y);const old=renderer.autoClear;renderer.autoClear=true;w=Math.max(8,Math.round(main.width*share));h=Math.max(8,Math.round(main.height*share));part.value.set(w/main.width,h/main.height);inner.value.set(1/w,1/h);for(const t of [main,ldr]){t.viewport.set(0,0,w,h);t.scissor.set(0,0,w,h);t.scissorTest=true}
    clip.value.set(cam.near,cam.far);cam.updateMatrixWorld();cam.getWorldPosition(pos);stuff.u.uEye.value.copy(pos);
    if(mirrored&&stuff.u.uMirrorOn.value>.5){
      under.fov=cam.fov;under.aspect=cam.aspect;under.near=cam.near;under.far=Math.min(cam.far,220);{const v=cam.view;if(v?.enabled)under.setViewOffset(v.fullWidth,v.fullHeight,-v.offsetX,v.offsetY,v.width,v.height);else if(under.view?.enabled)under.clearViewOffset()}under.updateProjectionMatrix();cam.getWorldDirection(dir);upv.set(0,1,0).applyQuaternion(cam.quaternion);
      under.position.set(pos.x,-pos.y,pos.z);under.up.set(upv.x,-upv.y,upv.z);under.lookAt(pos.x+dir.x,-(pos.y+dir.y),pos.z+dir.z);under.updateMatrixWorld();
      stuff.u.uScreen.value.set(mirror.width,mirror.height);stuff.u.uEye.value.copy(under.position);before?.(true);renderer.setRenderTarget(mirror);renderer.render(scene,under);before?.(false);stuff.u.uEye.value.copy(pos);stuff.u.uMirror.value=mirror.texture;if(stuff.u.uStreak){pass(mStreak,long);stuff.u.uStreak.value=long.texture}
    }
    stuff.u.uScreen.value.set(w,h);renderer.setRenderTarget(main);renderer.render(scene,cam);
    back.value.copy(cam.matrixWorld).multiply(M.copy(cam.projectionMatrix).invert());eye.value.copy(pos);
    pass(mPrep,near[0]);const s=focus.value.z;D.px.value.set(1/near[0].width,1/near[0].height);D.a.value=near[0].texture;D.size.value=s*.5;D.taps.value=14;pass(mDisc,near[1]);D.a.value=near[1].texture;D.size.value=s*.16;D.taps.value=6;pass(mDisc,near[2]);
    let src=near[0];for(let i=0;i<5;i++){U.a.value=src.texture;U.px.value.set(1/src.width,1/src.height);U.first.value=i?0:1;pass(mDown,steps[i]);src=steps[i]}
    let low=steps[4];for(let i=3;i>=0;i--){U.a.value=low.texture;U.b.value=steps[i].texture;U.px.value.set(1/low.width,1/low.height);U.mixing.value=[.70,.64,.58,.52][i];pass(mUp,ups[i]);low=ups[i]}F.glow.value=ups[0].texture;
    const u=stuff.u;if(u.uFr&&F.flat_.value<.99){for(const k of ['uFr','uFg','uFb','uFtop','uDim'])H[k].value=u[k].value;H.uFbox.value.copy(u.uFbox.value);H.damp.value=u.uDry.value>.5?.00050:.00042;pass(mHaze,air);Z.px.value.set(1/air.width,1/air.height);pass(mSettle,calm_);F.mist.value=calm_.texture}else F.mist.value=none
    {let on=0;for(const k of ['wakeY','wakeR','wakeB','wakeG']){const q=F[k].value;if(q.z>-1&&q.z<2400)on=1}F.waking.value=on}
    VP.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse.copy(cam.matrixWorld).invert());if(!before_){F.was.value.copy(VP);before_=true}pass(mPrint,ldr);pass(mShow,null);F.was.value.copy(VP);renderer.autoClear=old;
  }
  // Everything is drawn once, very small and where nobody sees it, while the
  // picture on the wall hangs still: after that nothing is new to the card.
  function warm(scene,cam,stuff,before){
    renderer.getDrawingBufferSize(size);fit(size.x,size.y);const was=[],old=renderer.autoClear;scene.traverse(o=>{if(o.isMesh||o.isPoints||o.isGroup){was.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false}});renderer.autoClear=true;
    for(const [t,c] of [[mirror,2],[main,1]]){const m=cam.layers.mask;t.viewport.set(0,0,24,24);t.scissor.set(0,0,24,24);t.scissorTest=true;cam.layers.mask=c;if(c===2)before?.(true);renderer.setRenderTarget(t);renderer.render(scene,cam);if(c===2)before?.(false);cam.layers.mask=m}
    mirror.viewport.set(0,0,mirror.width,mirror.height);mirror.scissorTest=false;for(const [o,v,f] of was){o.visible=v;o.frustumCulled=f}renderer.setRenderTarget(null);renderer.autoClear=old;
  }
  // ——— Keeping up ———
  // Looks at how long the pictures take, and uses a little less of the plate, or
  // a little more. A step that did not help is taken back: then something else
  // is slow, and a coarser picture would only be a coarser picture.
  let n=0,sum=0,calm=0,top=1,last=null,beat=1/60,idle=0;
  function pace(raw){
    if(raw>.3||raw<=0)return;if(idle>0){idle--;return}n++;sum+=raw;if(n<24)return;const f=sum/n;n=0;sum=0;
    if(last){const gain=(last.f-f)/last.f;if(f>beat*1.18&&gain<.35*(1-last.to/last.from)){if(++last.miss>2){share=Math.max(share,Math.min(top,.84));beat=Math.max(1/60,Math.min(1/28,f*.97));last=null;calm=0;return}}else last=null}
    if(f>beat*1.16&&share>.50){const to=Math.max(.50,share*Math.max(.86,Math.min(.95,beat/f*1.05)));last={f,from:share,to,miss:(last?.miss||0)};top=Math.max(.55,share*.985);share=to;calm=0;idle=4}
    else if(f<beat*1.06){if(++calm>7&&share<top){share=Math.min(top,share*1.035);calm=3}if(calm>90){top=Math.min(1,top*1.05);calm=8}if(beat>1/59&&f<1/50)beat=1/60}else calm=0;
  }
  return {shoot,warm,main,mirror,look:F,focus:focus.value,pace,own:true,get share(){return share},set share(k){share=k},
    aim(d,open=6,limit=9){focus.value.set(d,open*main.height/1000,Math.max(2,limit*main.height/1000))},dispose(){for(const t of all)t.dispose();for(const m of [mStreak,mPrep,mDisc,mDown,mUp,mHaze,mSettle,mPrint,mShow])m.dispose()}};
}
