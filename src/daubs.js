import * as T from 'three';
// Worlds built the way he built them: stroke by stroke. Every stroke is a
// ribbon with bristles in it, a ridge of paint along one edge and torn ends.
const {sin,cos,PI,floor,hypot,max,min,abs}=Math,TAU=2*PI;
export const rand=(seed=1)=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
// A picture is not there from the beginning. First bare linen, then a few lines
// of pencil, and then the paint, outwards from whoever is standing in it. The
// far things follow the near ones, because it all happens on one flat canvas.
const canvas=`
uniform vec3 birth;
float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
float ahead(vec3 w){
 vec2 p=mix(cameraPosition.xy,w.xy,cameraPosition.z/max(.5,cameraPosition.z-w.z));
 return length((p-birth.xy)*vec2(1.,1.15))+2.1*(noise(p*.55+3.)-.5)-birth.z;
}`;
const vertex=`
attribute vec3 tint;attribute vec4 mark;
uniform float clock,sway;
varying vec3 vTint,vWorld;varying vec4 vMark;varying vec2 vLocal;varying float vDeep;
void main(){
 vec3 p=position;
 p.xy+=sway*vec2(sin(clock*.7+mark.z*6.3+p.y*.35),cos(clock*.55+mark.z*5.1+p.x*.3));
 vTint=tint;vMark=mark;vLocal=position.xy;
 vec4 w=modelMatrix*vec4(p,1.);vWorld=w.xyz;vec4 e=viewMatrix*w;vDeep=-e.z;gl_Position=projectionMatrix*e;
}`;
const fragment=`
uniform float clock,ghost,reveal,lampPower,lampReach,night,heat;uniform vec3 lamp,mist,warm;uniform vec2 deep,span;
varying vec3 vTint,vWorld;varying vec4 vMark;varying vec2 vLocal;varying float vDeep;
${canvas}
void main(){
 float u=vMark.x,v=vMark.y,s=vMark.z,glow=vMark.w;
 float grain=noise(vec2(u*5.5+s*31.,v*3.2+s*17.)),fine=noise(vec2(u*17.+s*53.,v*5.+s*9.));
 // Torn where the brush came down and where it ran dry.
 float ends=min(v*9.,(1.-v)*(4.5+4.*s))-fine*.9;
 if(ends<0.||abs(u)>.80+.24*noise(vec2(v*7.+s*20.,sign(u)*3.+s*11.)))discard;
 if(v>.7&&fine<(v-.7)*1.5)discard;
 if(reveal<.999&&(vLocal.x-span.x)/max(.01,span.y)>reveal*1.25-.12*fine)discard;
 float wet=0.;
 if(birth.z<90.){
  float to=ahead(vWorld)+1.5*s+.5*(fine-.5),lead=2.6+.24*birth.z;
  if(to>lead)discard;
  if(to>0.){
   // One line for every stroke to come: along its edge, sometimes back again.
   float edge=abs(u-(.52+.16*sin(v*5.+s*9.))),back=abs(u+.50+.14*sin(v*6.+s*5.)),thin=.11+.05*s;
   float line=max(step(edge,thin),step(back,thin*.8)*step(.55,s));
   if(line<.5||fract(s*7.31)<to/lead||v<.06||v>.80+.15*s||fine<.14)discard;
   gl_FragColor=vec4(mix(vec3(.075,.070,.115),vec3(.24,.12,.07),step(.82,s))*(.8+.7*fine),1.);
   #include <colorspace_fragment>
   return;
  }
  wet=smoothstep(-1.3,0.,to);
 }
 // Not here yet: only the pencil that went before the paint.
 float sketch=0.;
 if(ghost>.001){sketch=smoothstep(.25,.95,ghost);float line=step(.52,abs(u))*step(abs(u),.86)*step(fract(v*3.+s*7.),.62)*step(.28,fine);if(hash(floor(gl_FragCoord.xy/2.)+s)<ghost*1.02&&line<.5)discard;}
 float ridge=smoothstep(.30,.72,u)*smoothstep(.98,.74,u),groove=smoothstep(-.35,-.8,u);
 float relief=.80+.30*grain+.20*(fine-.5)+.26*ridge-.24*groove;
 vec3 c=vTint*relief+ridge*.055*vec3(1.,.95,.82);
 float light=1.;
 if(lampPower>=0.){
  float d=length((vWorld-lamp)*vec3(1.,1.,.62));
  float g=exp(-d*d/(lampReach*lampReach))*lampPower;
  g*=1.+.05*sin(clock*9.+vWorld.x)+.04*sin(clock*13.7);
  // Facets that turn towards the lamp take the light first.
  g*=.72+.5*relief*(.6+.4*noise(vWorld.xy*1.3+s));
  light=night+g*1.25;c=c*light+vTint*vTint*warm*g*.9;
 }
 c+=vTint*glow*(1.1+.12*sin(clock*2.3+s*20.));
 c=mix(c,c*.35+vTint*.55+vec3(.10),sketch);
 c=mix(c,mist*(lampPower>=0.?max(.25,min(1.,night*2.2)):1.),smoothstep(deep.x,deep.y,vDeep)*.86);
 c+=heat*vec3(1.,.72,.30)*.22;
 c=mix(c,c*1.18+vec3(.05,.045,.035),wet*.7);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
// The thin first layer, under everything.
const washVertex=`
attribute vec3 color;uniform vec3 tone;varying vec3 vTone,vWorld;
void main(){vTone=mix(tone,color,step(tone.r,-.5));vec4 w=modelMatrix*vec4(position,1.);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const washFragment=`
varying vec3 vTone,vWorld;
${canvas}
void main(){
 if(birth.z<90.&&ahead(vWorld)+1.1*noise(vWorld.xy*2.7)>-.35)discard;
 gl_FragColor=vec4(vTone,1.);
 #include <colorspace_fragment>
}`;
export const linen=0xe6d8ba;
export function makeStudio(){
  const shared={clock:{value:0},lamp:{value:new T.Vector3()},lampPower:{value:-1},lampReach:{value:6},night:{value:.1},warm:{value:new T.Color(1,.62,.22)},mist:{value:new T.Color(0x23406e)},deep:{value:new T.Vector2(18,70)},heat:{value:0},birth:{value:new T.Vector3(0,0,1e4)}};
  // The sky is never lost in the haze.
  const paint=(sway=0,clear=false)=>new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,uniforms:{...shared,...(clear?{deep:{value:new T.Vector2(4000,5000)}}:{}),sway:{value:sway},ghost:{value:0},reveal:{value:1},span:{value:new T.Vector2(0,1)}}});
  // One colour, or the colours of the corners when none is given.
  const wash=color=>new T.ShaderMaterial({vertexShader:washVertex,fragmentShader:washFragment,uniforms:{birth:shared.birth,tone:{value:color===undefined?new T.Color(-1,0,0):new T.Color(color)}}});
  return {shared,paint,wash};
}
const C=new T.Color(),hsl={h:0,s:0,l:0};
export function palette(...list){return list}
// A pile of strokes that becomes one or a few meshes, cut into lengths so that
// what is out of sight costs nothing.
export class Strokes{
  constructor(seed=7,length=26){this.r=rand(seed);this.length=length;this.parts=new Map();this.count=0}
  // points: [x,y,z] … w: width in metres. Colour wanders a little by itself.
  add(points,w,color,{glow=0,vary=.10,taper=.35,lay=false}={}){
    const n=points.length,mid=points[n>>1],key=floor(mid[0]/this.length);let P=this.parts.get(key);if(!P)this.parts.set(key,P={p:[],t:[],m:[],i:[]});
    const r=this.r,seed=r(),from=P.p.length/3;C.setHex(color).getHSL(hsl);C.setHSL(hsl.h+(r()-.5)*vary*.16,min(1,max(0,hsl.s*(1+(r()-.5)*vary*2))),min(.97,max(.015,hsl.l*(1+(r()-.5)*vary*3.2))));
    for(let k=0;k<n;k++){
      const a=points[max(0,k-1)],b=points[min(n-1,k+1)],q=points[k],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,v=k/(n-1),h=w*.5*(1-taper+taper*sin(PI*min(1,.16+v*.9)));
      for(const u of [-1,0,1]){if(lay)P.p.push(q[0],q[1]+(u===0?w*.05:0),q[2]-h*u);else P.p.push(q[0]-dy/l*h*u,q[1]+dx/l*h*u,q[2]+(u===0?w*.10:0));P.t.push(C.r,C.g,C.b);P.m.push(u,v,seed,glow)}
      if(k){const j=from+k*3;P.i.push(j-3,j-2,j,j-2,j+1,j,j-2,j-1,j+1,j-1,j+2,j+1)}
    }
    this.count++;return this;
  }
  // One dab with a direction and a slight bow.
  dab(x,y,z,len,w,angle,color,o={}){const b=(o.bow??(this.r()-.5)*.35)*len,c=cos(angle),s=sin(angle),n=o.n||4,p=[];for(let k=0;k<n;k++){const v=k/(n-1)-.5,f=b*(1-4*v*v)*.5;p.push([x+c*len*v-s*f,y+s*len*v+c*f,z])}return this.add(p,w,color,o)}
  // Cover an area. colour and direction are asked for at every place.
  fill({x0,x1,y0,y1,z=0,step=.5,len=.9,w=.26,color,angle=()=>0,depth=.1,inside,glow=0,vary=.1}){
    const r=this.r;for(let y=y0;y<y1;y+=step*.62)for(let x=x0+(r()*step);x<x1;x+=step){const X=x+(r()-.5)*step,Y=y+(r()-.5)*step*.8;if(inside&&!inside(X,Y))continue;const c=typeof color==='function'?color(X,Y,r):color[floor(r()*color.length)];if(c==null)continue;this.dab(X,Y,z+r()*depth,len*(.6+.8*r()),w*(.7+.6*r()),angle(X,Y)+(r()-.5)*.35,c,{glow:typeof glow==='function'?glow(X,Y):glow,vary})}
    return this;
  }
  line(a,b,w,color,o={}){const n=o.n||4,j=o.wobble??.02;return this.add(Array.from({length:n},(_,k)=>{const v=k/(n-1);return a.map((q,i)=>q+(b[i]-q)*v+(k&&k<n-1&&i<2?(this.r()-.5)*j:0))}),w,color,o)}
  // Rings round a light: his stars.
  star(x,y,z,R,colors,{glow=.7,density=1,core=0xfff6d0}={}){
    const r=this.r;for(let k=0;k<9;k++)this.dab(x+(r()-.5)*R*.16,y+(r()-.5)*R*.16,z+.06+k*.004,R*.34,R*.13,r()*TAU,core,{glow:glow*1.4,vary:.05});
    for(let q=.24;q<1;q+=.115/density){const n=floor((7+q*17)*density),c=colors[min(colors.length-1,floor(q*colors.length))];for(let k=0;k<n;k++){const a=(k+r()*.6)/n*TAU,l=1.5/n*TAU*.5,p=[];for(let j=0;j<5;j++){const b=a+(j/4-.5)*l*1.5;p.push([x+cos(b)*R*q*(1+.03*r()),y+sin(b)*R*q,z+.04*(1-q)])}if(r()<1.15-q*.55)this.add(p,R*.105,c,{glow:glow*(1.05-q),vary:.12})}}
    return this;
  }
  // A whirl: strokes that follow each other into the middle.
  whirl(x,y,z,R,colors,{turns=2.3,dir=1,density=1,glow=0,flat=.86}={}){
    const r=this.r,n=floor(64*R*density/3);for(let k=0;k<n;k++){const q=(k+r())/n,rad=R*(1-q)**.72+.05*R,a=dir*(q*turns*TAU)+r()*TAU*.5*(k%2),l=(.38+.35*r())*dir,p=[];for(let j=0;j<6;j++){const b=a+l*(j/5),g=rad*(1-.09*j/5);p.push([x+cos(b)*g,y+sin(b)*g*flat,z+r()*.02])}this.add(p,R*.062*(1.35-.5*q),colors[floor((1-q)*.999*colors.length*(.55+.45*r()))%colors.length],{glow:glow*q,vary:.12})}
    return this;
  }
  mesh(material,{chunks=true}={}){
    const g=new T.Group();
    for(const P of this.parts.values()){const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(P.p,3));b.setAttribute('tint',new T.Float32BufferAttribute(P.t,3));b.setAttribute('mark',new T.Float32BufferAttribute(P.m,4));b.setIndex(P.i);b.computeBoundingSphere();const m=new T.Mesh(b,material);g.add(m)}
    return g;
  }
}
