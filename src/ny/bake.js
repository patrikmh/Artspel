import * as T from 'three';
// The lamps of this town never move, so what they do to the air can be worked
// out once. A block of air is filled, slice by slice, with how much light goes
// through every spot and where it comes from, in red, green and blue; and the
// street gets a sheet of its own, finer, with the shadows of everything that
// stands still already in it. Every house is asked whether it is in the way.
const splat=`in vec4 lampA,lampB;uniform vec4 uTo;flat out vec4 vA,vB;out vec2 vQ;
void main(){vec2 c=lampA.xz+position.xy*lampA.w;vQ=c;gl_Position=vec4((c-uTo.xy)*uTo.zw*2.-1.,0.,1.);vA=lampA;vB=lampB;}`;
const head=`precision highp float;precision highp int;flat in vec4 vA,vB;in vec2 vQ;uniform sampler2D uSolid;uniform vec4 uMask;uniform float uY,uSoft;
// How much of a lamp comes past the houses. A spot inside a wall counts as the
// front of that wall, so that the light runs on into it instead of stopping short.
float sees(vec2 p){
  if(vB.w>9.5||uMask.z<=0.)return 1.;vec2 d=vA.xz-p;float l=length(d);if(l<1.2)return 1.;d/=l;float e=l-.8;int n=int(clamp(e/.8,2.,24.));float s=e/float(n),own=0.,other=0.,open_=0.;
  for(int i=0;i<n;i++){float q=smoothstep(.45,.9,texture(uSolid,(p+d*(float(i)+.5)*s-uMask.xy)*uMask.zw).r);open_=max(open_,1.-q);if(open_<.5)own+=q*s;else other+=q*s;}
  return exp(-max(0.,own-1.6)*1.8)*exp(-other*1.9);
}
vec3 comes(vec3 P,out vec3 L){
  L=vA.xyz-P;float d2=dot(L,L),r2=d2/(vA.w*vA.w);if(r2>=1.)discard;L*=inversesqrt(max(d2,1e-6));float win=1.-r2*r2,e=win*win/(d2+uSoft),k=mod(vB.w,10.);if(k>.5&&k<1.5)e*=.10+.90*smoothstep(-.25,.62,L.y);
  if(e*max(vB.r,max(vB.g,vB.b))<2e-4)discard;return vB.rgb*e*sees(P.xz);
}`;
const air=head+`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;
void main(){vec3 L,E=comes(vec3(vQ.x,uY,vQ.y),L);o0=vec4(E.r,E.r*L);o1=vec4(E.g,E.g*L);o2=vec4(E.b,E.b*L);}`;
const floor_=head+`layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
void main(){vec3 L,E=comes(vec3(vQ.x,uY,vQ.y),L);o0=vec4(E*max(L.y,0.),0.);o1=vec4(L,1.)*dot(E,vec3(.3,.55,.15));}`;
// Under the walls it is darker, for lack of sky.
const foot=`precision highp float;in vec2 vQ;uniform sampler2D uSolid;uniform vec4 uMask;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
void main(){float s=0.;for(int i=0;i<16;i++){float a=float(i)*2.39996,r=.25+1.35*sqrt(float(i)/15.);s+=texture(uSolid,(vQ+vec2(cos(a),sin(a))*r-uMask.xy)*uMask.zw).r;}float k=.62*smoothstep(.04,.62,s/16.);o0=o1=vec4(0.,0.,0.,k);}`;
const shadow=`precision highp float;in float vA;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;void main(){o0=o1=vec4(0.,0.,0.,clamp(vA,0.,.92));}`;
export function makeBake(lamps,{cell=2.5,tall=12,top=26,soft=.9,fine=0}={}){
  const box=[lamps.x0,lamps.z0,lamps.w*lamps.cell,lamps.h*lamps.cell],w=Math.ceil(box[2]/cell),h=Math.ceil(box[3]/cell),half={type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,wrapS:T.ClampToEdgeWrapping,wrapT:T.ClampToEdgeWrapping,depthBuffer:false,generateMipmaps:false};
  const field=new T.WebGL3DRenderTarget(w,h,tall,{...half,count:3});field.textures=[0,1,2].map(()=>{const t=new T.Data3DTexture(null,w,h,tall);Object.assign(t,half);t.wrapR=T.ClampToEdgeWrapping;t.isRenderTargetTexture=true;t.renderTarget=field;return t});
  const street=fine?new T.WebGLRenderTarget(Math.ceil(box[2]/fine),Math.ceil(box[3]/fine),{...half,count:2}):null;
  const u={uFr:{value:field.textures[0]},uFg:{value:field.textures[1]},uFb:{value:field.textures[2]},uFbox:{value:new T.Vector4(box[0],box[1],1/(w*cell),1/(h*cell))},uFtop:{value:top},uFoff:{value:cell*.46}};
  if(street)Object.assign(u,{uGroundA:{value:street.textures[0]},uGroundB:{value:street.textures[1]},uGbox:{value:new T.Vector4(box[0],box[1],1/(street.width*fine),1/(street.height*fine))}});
  // How high the slices lie: close together by the ground, where people are.
  const level=i=>top*((i+.5)/tall)**2;
  async function bake(renderer,{solid=null,shade=null,height=.08,pause=()=>Promise.resolve()}={}){
    const list=lamps.list.filter(l=>l.on>0),n=list.length,A=new Float32Array(n*4),B=new Float32Array(n*4);list.forEach((l,i)=>{A.set([l.x,l.y,l.z,l.radius],i*4);B.set([l.r*l.on,l.g*l.on,l.b*l.on,l.kind+(l.see&&l.y<14?0:10)],i*4)});
    const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('lampA',new T.InstancedBufferAttribute(A,4));g.setAttribute('lampB',new T.InstancedBufferAttribute(B,4));g.instanceCount=n;
    let mask=null;if(solid){const d=new Uint8Array(solid.w*solid.h);for(let i=0;i<d.length;i++)d[i]=solid.solid[i]?255:0;mask=new T.DataTexture(d,solid.w,solid.h,T.RedFormat,T.UnsignedByteType);mask.minFilter=mask.magFilter=T.LinearFilter;mask.needsUpdate=true}
    const own={uSolid:{value:mask},uMask:{value:mask?new T.Vector4(lamps.x0,lamps.z0,1/(solid.w*solid.cell),1/(solid.h*solid.cell)):new T.Vector4()},uTo:{value:new T.Vector4()},uY:{value:0},uSoft:{value:soft}},more={glslVersion:T.GLSL3,depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide};
    const add={...more,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor},dark={...more,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor};
    const mAir=new T.ShaderMaterial({...add,uniforms:own,vertexShader:splat,fragmentShader:air}),mFloor=new T.ShaderMaterial({...add,uniforms:own,vertexShader:splat,fragmentShader:floor_}),o=new T.Mesh(g,mAir),scene=new T.Scene(),eye=new T.Camera();o.frustumCulled=false;scene.add(o);
    const was={auto:renderer.autoClear,a:renderer.getClearAlpha(),c:renderer.getClearColor(new T.Color())};renderer.autoClear=true;
    const done=()=>{renderer.setRenderTarget(null);renderer.autoClear=was.auto;renderer.setClearColor(was.c,was.a)};
    own.uTo.value.copy(u.uFbox.value);for(let i=0;i<tall;i++){own.uY.value=level(i);renderer.setClearColor(0,0);renderer.autoClear=true;renderer.setRenderTarget(field,i);renderer.render(scene,eye);if(i%3===2){done();await pause()}}
    if(street){
      own.uTo.value.copy(u.uGbox.value);own.uY.value=height;own.uSoft.value=.12;o.material=mFloor;renderer.setClearColor(0,1);renderer.autoClear=true;renderer.setRenderTarget(street);renderer.render(scene,eye);scene.remove(o);renderer.autoClear=false;
      const q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({...dark,uniforms:own,vertexShader:'uniform vec4 uTo;out vec2 vQ;void main(){vQ=(position.xy*.5+.5)/uTo.zw+uTo.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:foot}));q.frustumCulled=false;if(mask){scene.add(q);renderer.render(scene,eye);scene.remove(q)}
      if(shade){const s=new T.Mesh(shade,new T.ShaderMaterial({...dark,uniforms:own,vertexShader:'in float dark;uniform vec4 uTo;out float vA;void main(){vA=dark;gl_Position=vec4((position.xz-uTo.xy)*uTo.zw*2.-1.,0.,1.);}',fragmentShader:shadow}));s.frustumCulled=false;scene.add(s);renderer.render(scene,eye);scene.remove(s);s.material.dispose()}
      q.geometry.dispose();q.material.dispose();
    }
    done();g.dispose();mAir.dispose();mFloor.dispose();mask?.dispose();
  }
  return {u,bake,field,street,size:[w,h,tall],dispose(){field.dispose();street?.dispose()}};
}
