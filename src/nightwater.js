import * as T from 'three';
// Water at night, after the picture he made of the Rhône with the gas lamps in
// it: short touches laid across the current, each one a small mirror. Every
// touch has its own slant and shows its own piece of the sky, a star, the moon
// or one of the lamps, so a light on the shore falls apart into a ladder.
const {max,min,floor,hypot}=Math;
const vertex=`
attribute vec3 course;attribute vec2 stream;
varying vec3 vCourse,vWorld;varying vec2 vStream;varying float vDeep;
void main(){vCourse=course;vStream=stream;vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;vec4 e=viewMatrix*w;vDeep=-e.z;gl_Position=projectionMatrix*e;}`;
const fragment=lamps=>`
uniform sampler2D sheet,heavens;uniform vec4 lamps[${lamps}];uniform vec3 moon,fogColor;uniform vec2 dabSize;uniform float clock,wick,fogDensity,calm,speed,reach,aside,tight;
varying vec3 vCourse,vWorld;varying vec2 vStream;varying float vDeep;
float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
vec3 skyAt(vec3 r){return texture2D(heavens,vec2(atan(r.x,-r.z)*.15915494+.5,asin(clamp(r.y,0.,1.))*.63661977)).rgb;}
// What a small slanting mirror shows from here.
vec3 mirror(vec3 at,vec4 h,float how){
 vec3 E=cameraPosition-at;float far=length(E);E/=far;vec2 to=normalize(E.xz+1e-4),beside=vec2(-to.y,to.x);
 float roll=sin(clock*(.7+.6*h.w)+h.z*6.283);
 vec2 lean=(to*((h.x-.5)*.40+.045*roll)+beside*((h.y-.5)*.11+.018*roll)*aside)*how*calm;
 vec3 n=normalize(vec3(lean.x,1.,lean.y)),R=reflect(-E,n);R.y=abs(R.y)+.015;R=normalize(R);
 float face=1.-max(E.y,0.),take=.16+.84*face*face*sqrt(face);
 vec3 deep=mix(vec3(.0075,.020,.070),vec3(.012,.060,.115),h.z);
 vec3 c=mix(deep,skyAt(R)*vec3(.70,.84,1.04),take*.86);
 for(int i=0;i<${lamps};i++){
  vec3 L=lamps[i].xyz-at;float q=dot(L,L);if(lamps[i].w<.01||q>reach*3.)continue;
  float s=pow(max(0.,dot(R,L*inversesqrt(q))),tight);
  c=mix(c,vec3(1.,.66,.13),clamp(lamps[i].w*wick*s*(.55+.9*h.w)*1.25/(1.+q/reach),0.,1.));
 }
 return c;
}
// One layer of touches. They drift with the water, neighbours not alike.
vec4 laid(vec2 p,vec2 size,float layer){
 float row=floor(p.y/size.y),a=hash(vec2(row,layer*7.+1.));p.x+=a*37.-clock*speed*(.55+.9*a);
 float col=floor(p.x/size.x);vec2 id=vec2(col,row+layer*511.);vec4 h=vec4(hash(id),hash(id+17.3),hash(id+41.9),hash(id+73.1));
 float v=p.x/size.x-col,u=(p.y/size.y-row)*2.-1.;
 u=(u+(h.w-.5)*.36+(v-.5)*(h.y-.5)*.7)/(.74+.42*h.x);if(h.w>.5)v=1.-v;
 if(abs(u)>1.)return vec4(0.);
 float k=h.z*15.999,line=floor(k*.5),half_=floor(mod(k,2.));
 vec4 s=texture2D(sheet,vec2((half_+.012+.976*v)*.5,(line+.5+.47*u)*.125));
 if(s.a<.42)return vec4(0.);
 vec2 across=vec2(-vStream.y,vStream.x);
 vec3 at=vWorld;at.xz+=vStream*((h.w>.5?v-.5:.5-v)*size.x)+across*((row+.5)*size.y-p.y);
 vec3 c=mirror(at,h,1.);
 float rake=(s.b-.5)*2.*-dot(vec3(across.x,0.,across.y),moon);
 c*=.74+.46*s.r;c*=1.+clamp(rake*1.1,-.35,.45);c+=vec3(.10,.16,.24)*max(0.,rake)*s.r*.5;
 return vec4(c,1.);
}
void main(){
 vec2 p=vCourse.xy;float edge=vCourse.z;
 vec4 none=vec4(.5,.5,.25,.5);
 vec3 c=mirror(vWorld,none,.6)*vec3(.56,.62,.80);
 float near=1.-smoothstep(26.,64.,vDeep);
 if(near>.01){
  vec4 a=laid(p,dabSize,0.),b=laid(p+vec2(3.7,dabSize.y*.47),dabSize*vec2(.72,.80),1.),d=laid(p+vec2(9.1,dabSize.y*.21),dabSize*vec2(.55,.52),2.);
  vec3 t=c;t=mix(t,a.rgb,a.a);t=mix(t,b.rgb,b.a);if(hash(floor(p/dabSize*vec2(1.,2.)))>.45)t=mix(t,d.rgb,d.a);
  c=mix(c,t,near);
 }
 // The bank stands in the water, dark, and the last touches lie against it.
 float shore=smoothstep(1.15,.10,edge);
 c=mix(c,c*vec3(.34,.42,.46)+vec3(.003,.010,.012),shore*.80);
 c=mix(c,fogColor,1.-exp(-fogDensity*fogDensity*vDeep*vDeep));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
export function waterMaterial(night,{size=[1.35,.25],calm=1,speed=.22,lamps=night.shared.lamps,reach=400,aside=1,tight=128}={}){
  const s=night.shared;s.heavens??={value:null};
  return new T.ShaderMaterial({uniforms:{sheet:s.sheet,heavens:s.heavens,lamps,moon:s.moon,fogColor:s.fogColor,fogDensity:s.fogDensity,clock:s.clock,wick:s.wick,dabSize:{value:new T.Vector2(...size)},calm:{value:calm},speed:{value:speed},reach:{value:reach},aside:{value:aside},tight:{value:tight}},vertexShader:vertex,fragmentShader:fragment(lamps.value.length),side:T.DoubleSide});
}
// A stream: where its middle is, how wide it is, and how far it goes.
export function streamGeometry({middle,width,from,to,step=.75,across=8,level=.027}){
  const p=[],c=[],d=[],ix=[];let along=0,last=null;const rows=floor((to-from)/step);
  for(let j=0;j<=rows;j++){
    const z=from+j*step,x=middle(z),w=width(z),tx=middle(z+.2)-middle(z-.2),l=hypot(tx,.4),T_=[tx/l,.4/l];if(last)along+=hypot(x-last[0],z-last[1]);last=[x,z];
    for(let i=0;i<=across;i++){const o=(i/across*2-1)*w;p.push(x+o,level,z);c.push(along,-o*T_[1],w-Math.abs(o));d.push(T_[0],T_[1]);if(i&&j){const k=j*(across+1)+i;ix.push(k-across-2,k-1,k-across-1,k-across-1,k-1,k)}}
  }
  return pack(p,c,d,ix);
}
export function lakeGeometry({x0,x1,z0,z1,shore,step=4,level=.027}){
  const p=[],c=[],d=[],ix=[],n=floor((x1-x0)/step),m=floor((z1-z0)/step);
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*j/m;p.push(x,level,z);c.push(z,-x,x-shore(z));d.push(0,1);if(i&&j){const k=j*(n+1)+i;ix.push(k-n-2,k-1,k-n-1,k-n-1,k-1,k)}}
  return pack(p,c,d,ix);
}
function pack(p,c,d,ix){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('course',new T.Float32BufferAttribute(c,3));g.setAttribute('stream',new T.Float32BufferAttribute(d,2));g.setIndex(ix);g.computeBoundingSphere();return g}
// The sky folded out flat, small, for the water to look in.
export function foldOut(image,where){
  const w=1024,h=425,o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d');g.drawImage(image,0,0,w,h);const src=g.getImageData?.(0,0,w,h)?.data;if(!src)return null;
  const W=512,H=128,out=new Uint8Array(W*H*4);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const [u,v]=where(((i+.5)/W-.5)*Math.PI*2,(j+.5)/H*Math.PI/2),x=min(w-1,max(0,floor(u*w))),y=min(h-1,max(0,floor((1-v)*h))),a=(x+y*w)*4,b=(i+j*W)*4;for(let k=0;k<3;k++)out[b+k]=src[a+k];out[b+3]=255}
  const t=new T.DataTexture(out,W,H,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
