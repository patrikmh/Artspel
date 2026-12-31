import * as T from 'three';
import {assetURL} from '../assets.js';
// What the city is made of. One material draws all of it: brick, brownstone,
// iron, tar, glass with a room behind it, painted signs and neon. Hundreds of
// lamps are sorted into a grid over the streets, so every spot on every wall
// is lit by the twelve that matter there and by nothing else.
export const LAYER={brick:0,dark:1,white:2,brown:3,lime:4,iron:5,wood:6,roof:7,walk:8,asphalt:9,cobble:10,tile:11,cloth:12,plaster:13};
// Things that are not a surface scan.
export const MAT={...LAYER,glass:20,lamp:21,neon:22,sign:23,lit:24,shop:25,chrome:26,paint:27,flat:28,gloss:29,far:30,leaf:31,picture:32,lacquer:33};
export const LAYERS=14;
// Metres per tile, roughness, depth of the relief.
const scale=[1.7,1.7,1.7,2.4,2.4,1.6,1.6,3,3,2.6,2,1.4,.55,2.4],rough=[.86,.8,.72,.88,.82,.5,.6,.9,.72,.62,.42,.2,.95,.9],deep=[1.5,1.35,1.2,1.5,1.0,.7,.9,.9,.8,.75,2.1,.9,.8,.5];

function picture(name){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=assetURL(name)})}
// Two stacks of fourteen: colour, and normal with roughness and hollows.
export async function loadSurfaces(size=512){
  const [a,h]=await Promise.all([picture('ny-stone.webp'),picture('ny-relief.webp')]);
  const read=i=>{const c=document.createElement('canvas');c.width=size;c.height=size*LAYERS;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,size,size*LAYERS);return g.getImageData(0,0,size,size*LAYERS).data};
  const col=read(a),hgt=read(h),n=size*size,out=new Uint8Array(n*LAYERS*4),H=new Float32Array(n);
  for(let L=0;L<LAYERS;L++){
    const o=L*n*4,k=deep[L]*size/512*7,r=rough[L];for(let i=0;i<n;i++)H[i]=hgt[o+i*4]/255;
    for(let y=0;y<size;y++){
      const y0=((y+size-1)%size)*size,y1=((y+1)%size)*size,yc=y*size;
      for(let x=0;x<size;x++){
        const l=H[yc+(x+size-1)%size],q=H[yc+(x+1)%size],u=H[y0+x],d=H[y1+x],dx=(l-q)*k,dy=(d-u)*k,m=1/Math.sqrt(dx*dx+dy*dy+1),i=o+(yc+x)*4,c=H[yc+x];
        out[i]=(dx*m*.5+.5)*255;out[i+1]=(dy*m*.5+.5)*255;out[i+2]=Math.min(255,Math.max(0,(r+(.62-c)*.35)*255));out[i+3]=c*255;
      }
    }
    // The image has its first row on top, the texture has it at the bottom.
  }
  const make=(data,srgb)=>{const t=new T.DataArrayTexture(data,size,size,LAYERS);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=6;if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t};
  return {colour:make(new Uint8Array(col.buffer.slice(0)),true),relief:make(out,false)};
}

// ——— Light ———
// kind 0 shines all round, 1 hangs in a shade and shines down, 2 is a glow
// that only tints what is close.
export class Lamps{
  constructor(box,cell=5,most=2048){
    this.list=[];this.cell=cell;this.x0=box.x0;this.z0=box.z0;this.w=Math.ceil((box.x1-box.x0)/cell);this.h=Math.ceil((box.z1-box.z0)/cell);
    this.max=most;this.data=new Float32Array(this.max*2*4);this.tex=new T.DataTexture(this.data,512,this.max/256,T.RGBAFormat,T.FloatType);this.tex.needsUpdate=true;
    this.cells=new Uint16Array(this.w*this.h*12).fill(65535);
    this.grid=new T.DataTexture(this.cells,this.w*3,this.h,T.RGBAIntegerFormat,T.UnsignedShortType);this.grid.internalFormat='RGBA16UI';this.grid.needsUpdate=true;
    this.moving=[];
  }
  add(x,y,z,colour,power,radius,{kind=0,flicker=0,see=true}={}){
    const c=new T.Color(colour),i=this.list.length;if(i>=this.max)return -1;
    this.list.push({x,y,z,r:c.r*power,g:c.g*power,b:c.b*power,radius,kind,flicker,see,on:1});this.write(i);return i;
  }
  write(i){const l=this.list[i],o=(i>>8)*512*4+(i&255)*8,d=this.data;d[o]=l.x;d[o+1]=l.y;d[o+2]=l.z;d[o+3]=l.radius;d[o+4]=l.r*l.on;d[o+5]=l.g*l.on;d[o+6]=l.b*l.on;d[o+7]=l.kind}
  set(i,on){const l=this.list[i];if(!l||l.on===on)return;l.on=on;this.write(i);this.tex.needsUpdate=true}
  // Which lamps reach which cell. clear(x,z) tells whether a spot is in the
  // open, so that no lamp shines through a house into the next street.
  sort(clear=()=>true,only=null){
    const {cell,w,h,cells}=this,best=[];
    const from=only||[0,0,w-1,h-1];
    for(let j=Math.max(0,from[1]);j<=Math.min(h-1,from[3]);j++)for(let i=Math.max(0,from[0]);i<=Math.min(w-1,from[2]);i++){
      const X=this.x0+(i+.5)*cell,Z=this.z0+(j+.5)*cell;best.length=0;
      for(let n=0;n<this.list.length;n++){
        const l=this.list[n],dx=l.x-X,dz=l.z-Z,d=Math.hypot(dx,dz);if(d>l.radius+cell*.71)continue;
        if(l.see&&d>cell){let blocked=0;const s=Math.ceil(d/2);for(let q=1;q<s;q++)if(!clear(X+dx*q/s,Z+dz*q/s)){if(++blocked>2)break}if(blocked>2)continue}
        const q=Math.max(0,1-(Math.max(0,d-cell*.5)/l.radius)**4);best.push([n,(l.r+l.g+l.b)*q*q/(Math.max(0,d-cell*.5)**2+l.y*l.y*.25+1)]);
      }
      best.sort((a,b)=>b[1]-a[1]);const o=(j*w+i)*12;for(let k=0;k<12;k++)cells[o+k]=k<best.length?best[k][0]:65535;
    }
    this.grid.needsUpdate=true;
  }
  // The strongest few at one spot, for whoever is not made of city stuff.
  at(x,y,z,n=3){
    const i=Math.floor((x-this.x0)/this.cell),j=Math.floor((z-this.z0)/this.cell),out=[];if(i<0||j<0||i>=this.w||j>=this.h)return out;
    for(let k=0;k<12;k++){const q=this.cells[(j*this.w+i)*12+k];if(q===65535)break;const l=this.list[q],d2=(l.x-x)**2+(l.y-y)**2+(l.z-z)**2,f=Math.max(0,1-(Math.sqrt(d2)/l.radius)**4);out.push({l,e:(l.r+l.g+l.b)*l.on*f*f/(d2+.3)})}
    return out.sort((a,b)=>b.e-a.e).slice(0,n);
  }
}

// ——— The shader ———
const vertex=`
in vec4 tint;in vec4 kind;
#ifdef SPREAD
in vec3 spread;
#endif
out vec3 vP,vN;out vec2 vUv;out vec4 vCol;flat out vec4 vDat;out float vRise;
uniform float uRise;uniform vec2 uFrom;uniform float uFlip;uniform float uTime;
#ifdef SWAY
uniform vec3 uWind;
#endif
void main(){
  vUv=uv;vCol=vec4(tint.rgb*tint.rgb,tint.a);vDat=floor(kind*255.+.5);
  mat4 M=modelMatrix;vec3 p=position,n=normal;
#ifdef USE_INSTANCING
  M=M*instanceMatrix;
#ifdef USE_INSTANCING_COLOR
  if(vDat.w>.5)vCol.rgb*=instanceColor;
#endif
#endif
  vec4 w=M*vec4(p,1.);
#ifdef SWAY
  w.xyz+=uWind*sin(uTime*1.1+w.x*.7+w.z*.5+p.y)*max(0.,p.y-1.5)*max(0.,p.y-1.5)*.0016;
#endif
  vN=normalize(mat3(M)*n);
  // The night the streets rise out of the picture.
  float far=distance(w.xz,uFrom),up=clamp(uRise*1.6-far*.0022,0.,1.);up=1.-pow(1.-up,3.);vRise=up;w.y*=up;
  vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
}`;
export const lightGLSL=`
uniform sampler2D uLights;uniform highp usampler2D uGrid;uniform vec4 uBox;uniform ivec2 uCells;uniform float uDim;
void cityLight(vec3 P,vec3 N,vec3 V,float ro,float wrap,int many,inout vec3 D,inout vec3 S){
  ivec2 c=ivec2(floor((P.xz-uBox.xy)*uBox.z));
  if(c.x<0||c.y<0||c.x>=uCells.x||c.y>=uCells.y)return;
  float a=max(ro*ro,.0016),a2=a*a,nv=max(dot(N,V),.04);
  for(int k=0;k<many;k++){
    uvec4 q=texelFetch(uGrid,ivec2(c.x*3+k,c.y),0);
    for(int j=0;j<4;j++){
      uint i=q[j];if(i==65535u)return;
      ivec2 t=ivec2(int(i&255u)*2,int(i>>8));
      vec4 A=texelFetch(uLights,t,0),B=texelFetch(uLights,t+ivec2(1,0),0);
      vec3 L=A.xyz-P;float d2=dot(L,L),r2=d2/(A.w*A.w);if(r2>1.)continue;
      float d=sqrt(d2);L/=d;float win=1.-r2*r2;
      float e=win*win/(d2+.12);
      if(B.w>.5&&B.w<1.5)e*=.10+.90*smoothstep(-.25,.62,L.y);
      float nl=dot(N,L),lam=clamp((nl+wrap)/((1.+wrap)*(1.+wrap)),0.,1.);
      vec3 E=B.rgb*e*uDim;D+=E*lam;
      if(nl>0.&&B.w<1.5){vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),q2=nh*nh*(a2-1.)+1.;S+=E*nl*min(a2/(3.1416*q2*q2),900.)*.25/(max(dot(L,H),.1)*max(dot(L,H),.1)*(ro+.5));}
    }
  }
}`;
const fragment=`
precision highp float;precision highp int;precision highp sampler2DArray;
in vec3 vP,vN;in vec2 vUv;in vec4 vCol;flat in vec4 vDat;in float vRise;
out vec4 pc_fragColor;
uniform sampler2DArray uStone,uRelief;uniform sampler2D uSigns,uShow;uniform samplerCube uEnv;
uniform vec3 uEye,uSky,uGlow,uHaze;uniform float uTime,uFog,uEnvOn,uOwn,uParty,uDry;
${lightGLSL}
#ifdef GROUND
uniform sampler2D uMirror,uGutter;uniform vec4 uGut;uniform vec2 uScreen;uniform float uMirrorOn,uPuddle;
#endif
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float hash1(float n){return fract(sin(n*91.3458)*47453.5453);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
const float SC[14]=float[14](1.7,1.7,1.7,2.4,2.4,1.6,1.6,3.,3.,2.6,2.,1.4,.55,2.4);
vec3 env(vec3 r,float ro){
  // The street overhead: a lit haze, and the opposite windows as a warm band.
  vec3 c=mix(uGlow,uSky,smoothstep(-.05,.75,r.y));
  if(uEnvOn>.5)c=textureLod(uEnv,r,ro*5.5).rgb;
  else{float a=atan(r.z,r.x)*9.;float w=step(.62,hash(floor(vec2(a*1.4,r.y*11.))))*smoothstep(.62,.05,abs(r.y-.22));c+=w*vec3(1.,.72,.40)*.10*(1.-ro);}
  return c;
}
vec3 warm(float s){return mix(vec3(1.,.60,.26),vec3(1.,.80,.52),s);}
// A room seen through its window: walls, a lamp, furniture, sometimes a tree
// with lights on it, sometimes somebody who stands there and looks out.
vec3 roomBehind(vec2 q,vec2 size,vec3 d,float seed,float lit){
  float h1=hash1(seed+1.7),h2=hash1(seed+5.1),h3=hash1(seed+9.3),h4=hash1(seed+13.9);
  vec3 R=vec3(max(size.x*.5+.9,1.7),2.05,3.2+2.*h1);float down=-.95;
  vec3 o=vec3(q.x-size.x*.5,q.y,0.);vec3 i=1./(abs(d)+1e-4);
  float tx=(d.x>0.?R.x-o.x:o.x+R.x)*i.x,ty=(d.y>0.?R.y-o.y:o.y-down)*i.y,tz=R.z*i.z,t=min(tx,min(ty,tz));vec3 p=o+d*t;
  vec3 paper=mix(vec3(.55,.44,.32),h2<.33?vec3(.34,.42,.36):h2<.66?vec3(.52,.32,.28):vec3(.50,.50,.44),.8);
  vec3 lampAt=vec3((h3-.5)*1.4,1.35+.35*h4,R.z*(.35+.4*h1));vec3 c=paper;
  if(t==tz){c*=.86+.14*step(.5,fract(p.x*4.));vec2 f=abs(p.xy-vec2((h4-.5)*1.6,.95))-vec2(.28+.2*h1,.22+.16*h3);float fr=max(f.x,f.y);if(fr<0.)c=fr>-.05?vec3(.30,.19,.08):mix(vec3(.25,.3,.26),vec3(.5,.42,.28),vnoise(p.xy*7.+seed));}
  else if(t==ty)c=d.y>0.?vec3(.74,.70,.62):vec3(.24,.14,.08);
  vec3 D=lampAt-p;float e=1./(.45+dot(D,D));vec3 L=warm(h4);vec3 col=c*L*(e*2.1+.10)*lit+c*.012;
  vec3 toL=lampAt-o;float along=clamp(dot(toL,d),0.,t);float miss=length(o+d*along-lampAt);
  col+=L*lit*(smoothstep(.17,.12,miss)*2.6+.16*exp(-miss*3.2));
  // Things that stand between the wall and the window.
  float z1=.75+.9*h2;if(z1<t*d.z){vec3 s=o+d*(z1/max(d.z,1e-3));float m=0.;
    if(h3>.80){vec2 b=vec2(s.x-(h1-.5)*.9,s.y);b.x+=.012*sin(uTime*.7+seed);float head=length(b-vec2(0.,.74))-.115,body=max(abs(b.x)-.235+.12*smoothstep(.35,.62,b.y),b.y-.62);m=smoothstep(.012,-.012,min(head,body));}
    else if(h3>.62){float y=s.y+.5;vec2 b=vec2(s.x+.35*(h1-.5),y);float w=(1.62-b.y)*.36;m=smoothstep(.02,-.02,abs(b.x)-w*(.86+.14*sin(b.y*22.)))*step(b.y,1.62);
      vec2 g=floor(vec2(b.x*13.,b.y*11.));float on=step(.80,hash(g+seed));vec2 f=fract(vec2(b.x*13.,b.y*11.))-.5;float dot_=on*smoothstep(.26,.05,length(f))*m;float k=hash(g+3.1);
      vec3 bulb=k<.33?vec3(1.,.16,.08):k<.66?vec3(1.,.72,.12):vec3(.16,.40,1.);col=mix(col,vec3(.010,.020,.012),m)+bulb*dot_*2.2*(.6+.4*sin(uTime*1.3+k*40.));m=0.;}
    else if(h3>.44){vec2 b=s.xy-vec2((h1-.5),.02);m=smoothstep(.02,-.02,max(abs(b.x)-.42,b.y-.18+.10*b.x*b.x));}
    col=mix(col,col*.05+L*lit*.012,m);}
  return col;
}
void main(){
  vec3 N=normalize(vN),V=uEye-vP;float far=length(V);V/=far;
#ifdef DOUBLE
  if(!gl_FrontFacing)N=-N;
#endif
  float m=vDat.x,seed=vDat.y;vec3 T=abs(N.y)<.75?normalize(vec3(N.z,0.,-N.x)):vec3(1.,0.,0.),B=abs(N.y)<.75?cross(N,T):vec3(0.,0.,-1.);
  vec3 alb=vec3(.5),emit=vec3(0.),n=N;float ro=.8,f0=.04,ao=vCol.a,metal=0.,wrap=0.,wet=0.;vec2 uv=vUv;
  if(m<13.5){
    int L=int(m+.5);vec3 q=vec3(uv/SC[L],float(L));vec4 r=texture(uRelief,q);alb=texture(uStone,q).rgb;if(L==0)alb=mix(vec3(dot(alb,vec3(.3,.59,.11))),alb,.72);
    vec2 g=r.xy*2.-1.;
    // The same wall is never the same twice.
    float big=vnoise(uv*.23+seed*7.)*.6+vnoise(uv*.9+seed*3.)*.4;alb*=.72+.56*big;
#ifndef GROUND
    // Rain has run down it: darker and shinier below the ledges and near the ground.
    wet=smoothstep(.42,.8,vnoise(vec2(uv.x*1.7+seed,uv.y*.16)))*.55+smoothstep(1.7,.05,vP.y)*.6;if(N.y>.7)wet=1.;wet*=1.-uDry;
#endif
    n=normalize(N+T*g.x*1.25+B*g.y*1.25);ro=r.z;ao*=.45+.55*smoothstep(.18,.72,r.a);alb*=vCol.rgb*2.;
    if(L==5){metal=.0;f0=.05;}
    alb*=mix(1.,.62,wet);ro=mix(ro,ro*.45+.06,wet*.85);
  }else if(m<20.5){
    // Glass. uv is metres from the lower left corner, the size comes along.
    vec2 size=vDat.zw/40.;vec3 d=vec3(-dot(V,T),-V.y,dot(V,N));d=normalize(d);float id=seed+floor(vP.y*.31)*17.+floor(dot(vP,T)*.21)*5.;
    float h=hash1(id),hb=hash1(id+3.3),hc=hash1(id+7.7);float lit=step(.50,h)*(.55+.75*hc)+uParty*step(h,.50)*.8;
    vec3 room=far<70.?roomBehind(uv,size,d,id,lit):warm(hc)*lit*.24*(.7+.3*step(.4,fract(uv.y*.8)));
    // A roller blind, drawn as far as somebody left it. Lace, or slats.
    float drawn=size.y*(hb<.25?.0:hb<.8?.18+.5*hc:1.),blind=smoothstep(size.y-drawn-.01,size.y-drawn,uv.y);
    vec3 shade=warm(hc)*lit*(.34+.10*sin(uv.x*2.+id))*mix(vec3(1.,.93,.78),vec3(.72,.86,.62),step(.86,hash1(id+2.2)))+vec3(.030,.028,.024);
    shade*=1.-.55*smoothstep(.05,.0,uv.y-(size.y-drawn));room=mix(room,shade,blind*.96);
    float lace=smoothstep(.42,.20,min(uv.x,size.x-uv.x)/size.x*(1.+.35*sin(uv.y*3.+id)))*step(.45,hc);room=mix(room,(warm(hc)*lit*.22+.016)*vec3(1.,.96,.88)*(.7+.3*sin(uv.x*46.)),lace*.75*(1.-blind));
    // The sash: rails, stiles and a meeting rail.
    vec2 e=min(uv,size-uv);float mid=abs(uv.y-size.y*.52);float bars=min(min(e.x,e.y),mid+.012);if(vDat.y>127.){vec2 g=abs(fract(vec2(uv.x/size.x*3.,uv.y/size.y*4.)+.5)-.5)*vec2(size.x/3.,size.y/4.);bars=min(bars,min(g.x,g.y)+.034);}
    float frame=1.-smoothstep(.045,.050,bars);vec3 paintD=vec3(0.),paintS=vec3(0.);
    float fres=.045+.955*pow(1.-max(dot(N,V),0.),5.);vec3 gl=vec3(0.),gs=vec3(0.);
    cityLight(vP,N,V,.09,0.,LIT,gl,gs);cityLight(vP,N,V,.5,0.,1,paintD,paintS);
    vec3 refl=env(reflect(-V,N),.12)*fres+gs*fres*.7;
    vec3 col=mix(room*(1.-fres)+refl,vCol.rgb*(paintD*.32+uGlow*.5*ao)+vCol.rgb*warm(hc)*lit*.020,frame);
    pc_fragColor=vec4(mix(col,uHaze,1.-exp(-far*uFog)),uOwn);return;
  }else if(m<21.5){emit=vCol.rgb*vDat.z*.16*(.72+.5*max(dot(N,V),0.));alb=vec3(.7);ro=.2;}
  else if(m<22.5){
    // Neon: a hot thread in a tube, and one in twenty has a loose wire.
    float k=max(dot(N,V),0.),bad=step(.94,hash1(seed)),buzz=1.-bad*step(.93,hash(vec2(floor(uTime*17.),seed)))*.9;
    emit=mix(vCol.rgb,vec3(1.),.55*k*k*k)*vDat.z*.15*(.35+.95*k)*buzz*vCol.a;alb=vec3(.1);ro=.15;
  }else if(m<24.5){vec4 s=texture(uSigns,uv);if(s.a<.35)discard;alb=s.rgb*vCol.rgb*2.;ro=.55;wet=.3;float g=vnoise(vP.xz*3.+vP.y*4.);alb*=.7+.5*g;if(m>23.5){emit=s.rgb*vDat.z*.05;alb*=.3;}}
  else if(m<25.5){
    // A shop: what is on show stands two hands behind the glass.
    vec2 size=vDat.zw/40.;vec3 d=normalize(vec3(-dot(V,T),-V.y,dot(V,N)));float open=step(seed,199.5),id=mod(seed,20.);
    vec2 q=uv+d.xy/max(d.z,.12)*.55;vec3 back=vec3(0.);float on=mix(.10,1.,open);
    vec2 a=vec2(q.x/size.x,q.y/size.y);vec2 cell=vec2(mod(id,4.),floor(id/4.));
    if(a.x>0.&&a.x<1.&&a.y>0.&&a.y<1.){vec2 s=(cell+vec2(a.x,a.y))/vec2(4.,5.);s.y=1.-(cell.y+1.-a.y)/5.;back=texture(uShow,s).rgb;}
    else{float t=a.y<=0.?.30:.16;back=vec3(.32,.24,.16)*t;}
    vec3 room=back*on*(1.15+.5*smoothstep(0.,1.,a.y))*vec3(1.,.86,.64)*1.5;
    float fres=.045+.955*pow(1.-max(dot(N,V),0.),5.);vec3 gl=vec3(0.),gs=vec3(0.);cityLight(vP,N,V,.07,0.,LIT,gl,gs);
    vec3 col=room*(1.-fres)+env(reflect(-V,N),.08)*fres+gs*fres*.6;
    vec2 e=min(uv,size-uv);if(min(e.x,e.y)<.035)col=vCol.rgb*(gl*.3+uGlow*.4);
    pc_fragColor=vec4(mix(col,uHaze,1.-exp(-far*uFog)),uOwn);return;
  }else if(m<26.5){alb=vCol.rgb;metal=1.;f0=.46;ro=.13+.06*vnoise(uv*5.);alb*=.80+.20*vnoise(uv*3.+7.);}
  else if(m<27.5){
    // Coach paint, washed by the rain and full of drops.
    alb=vCol.rgb;ro=.13;f0=.045;wet=1.;vec2 g=vP.xz*46.+vP.y*31.;vec2 c=floor(g),f=fract(g)-.5;vec2 o=vec2(hash(c),hash(c+7.7))-.5;float r=.10+.22*hash(c+3.);vec2 e=f-o*.5;float dl=length(e);
    if(uDry<.5&&far<6.5&&hash(c+1.3)>.45&&dl<r&&N.y>-.2)n=normalize(N+(T*e.x+B*e.y)/r*1.2*smoothstep(6.5,2.2,far));
  }else if(m<28.5){alb=vCol.rgb;ro=.82;wrap=.1;
#ifdef GROUND
    if(vnoise(vP.xz*6.)*.55+vnoise(vP.xz*27.)*.45<.47)discard;alb*=.62;ro=.5;
#endif
  }
  else if(m<29.5){alb=vCol.rgb;ro=.30;}
  else if(m<30.5){
    // The same house from far away: brick, and windows as patches of light.
    int L=int(vDat.w);vec2 mt=vUv*vec2(2.2,3.2);alb=texture(uStone,vec3(mt/SC[L],float(L))).rgb*vCol.rgb*2.;vec2 c=floor(vUv),f=fract(vUv)-vec2(.5,.47);vec2 b=vec2(.24,.29);float w=smoothstep(.03,-.0,max(abs(f.x)-b.x,abs(f.y)-b.y));
    vec2 g=c+seed;float h=hash(g*1.31),hc=hash(g+9.1),lit=step(.50,h)*(.5+.7*hc)+uParty*step(h,.5)*.7;float shade=step(.5-1.*hash(g+4.),-(f.y)/b.y*.5);
    if(w>.01){float mid=smoothstep(.03,.05,abs(f.y))*smoothstep(.0,.03,b.x-abs(f.x));vec3 in_=warm(hc)*lit*mix(.32,.20,shade)*(.45+.55*mid);float fr=.05+.95*pow(1.-max(dot(N,V),0.),5.);emit=(in_+env(reflect(-V,N),.2)*fr)*w;alb*=1.-w;}
    float sill=smoothstep(.05,.03,abs(f.y+b.y+.035))*smoothstep(.31,.29,abs(f.x));alb=mix(alb,vec3(.33,.31,.28),sill*.7);
  }else if(m<31.5){alb=vCol.rgb;ro=.6;wrap=.4;}
  else if(m<32.5){vec4 s=texture(uSigns,uv);alb=s.rgb;ro=.5;}
  else{float g=vnoise(vec2(vUv.x*5.,vUv.y*64.)+seed)*.6+vnoise(vec2(vUv.x*13.,vUv.y*210.))*.4;alb=vCol.rgb*mix(1.,.40+1.2*g,vDat.z/255.);ro=.11;f0=.05;}
#ifdef GROUND
  // ——— The wet street ———
  // Water stands where the ground is low: along the kerb and in old ruts.
  float low=vnoise(vP.xz*.11+3.)*.55+vnoise(vP.xz*.37)*.30+vnoise(vP.xz*1.3)*.15;float road=m<8.5?0.:1.;float gutter=road*(1.-texture(uGutter,(vP.xz-uGut.xy)*uGut.zw).r);ao=1.;
  float pool=smoothstep(.445,.35,low-gutter*.17-uPuddle*.10);float film=clamp(.34+.55*smoothstep(.66,.40,low)+pool,0.,1.);
  int lay=m<13.5?int(m+.5):9;vec4 rel=texture(uRelief,vec3(vUv/SC[lay],float(lay)));float above=smoothstep(.0,.35,rel.a-pool*.95+.18);pool*=1.-above*.35;
  alb*=mix(.80,.42,film);ro=mix(ro*.62,.055,pool);
  // A drop falls from a cornice now and then, and the ring runs outwards.
  vec2 rp=vec2(0.);for(int i=0;i<2;i++){vec2 g=vP.xz*(i==0?.9:.63)+float(i)*4.7;vec2 c=floor(g),f=fract(g)-.5;float h=hash(c+float(i)*9.),t=fract(uTime*(.22+.2*h)+h*7.);vec2 o=(vec2(hash(c+2.),hash(c+5.))-.5)*.5;vec2 e=f-o;float r=length(e),w=sin((r-t*.42)*78.)*smoothstep(.05,.0,abs(r-t*.42))*(1.-t)*step(.72,h);rp+=e/max(r,.01)*w;}
  rp*=pool*smoothstep(26.,6.,far);
  n=normalize(mix(n,N,pool*.96));n=normalize(n+vec3(rp.x,0.,rp.y)*.16+vec3(vnoise(vP.xz*2.+uTime*.35)-.5,0.,vnoise(vP.xz*2.+7.-uTime*.3)-.5)*.012*pool);
#endif
  vec3 D=vec3(0.),S=vec3(0.);cityLight(vP,n,V,ro,wrap,LIT,D,S);
  vec3 amb=mix(uGlow*.55,uSky*.8+uGlow*.35,n.y*.5+.5)*ao;
  float nv=max(dot(n,V),0.),fr=f0+(1.-f0)*pow(1.-nv,5.)*(1.-ro*.85);
  vec3 col=alb*(1.-metal)*(D*.318*mix(.55,1.,ao)+amb)+emit;
  vec3 tintS=mix(vec3(1.),alb,metal);
#ifdef GROUND
  // What stands on the street stands upside down in it, drawn out by the
  // roughness: long soft streaks on asphalt, a clean picture in a puddle.
  if(uMirrorOn>.5&&N.y>.5){
    vec2 s=gl_FragCoord.xy/uScreen;s.x=1.-s.x;vec2 off=(n.xz-N.xz)*vec2(.10,.24)*mix(1.,.55,pool);s+=off;
    vec3 a=vec3(0.);float sum=0.,len=mix(.21,.004,pool)*(.55+.45*ro);float lod=mix(4.6,.5,pool);
    float jit=hash(gl_FragCoord.xy+fract(uTime)*61.)-.5;
    for(int i=0;i<7;i++){float u=(float(i)+jit)/6.-.32;float w=exp(-u*u*5.);vec2 q=s+vec2(jit*.004*(1.-pool),u*len);q=clamp(q,vec2(.002),vec2(.998));a+=min(textureLod(uMirror,q,lod+abs(u)*1.6*(1.-pool)).rgb,vec3(14.))*w;sum+=w;}
    float fg=.028+.972*pow(1.-max(dot(N,V),0.),4.2);col=col*(1.-fg*film)+a/sum*fg*mix(.70*film,1.,pool);col+=S*mix(.35,.10,pool)*fg*8.*.10;
  }else col+=S*fr+env(reflect(-V,n),ro)*fr*film;
#else
  vec3 rf=env(reflect(-V,n),ro);col+=(S*(metal>.5?1.:.55)+rf*(metal>.5?1.:mix(.30,1.,wet))*mix(1.-ro,1.,metal)*ao)*mix(vec3(fr),tintS*f0,metal);
#endif
  float h=1.-exp(-far*uFog*(1.+1.6*exp(-max(vP.y,0.)*.22)));
  pc_fragColor=vec4(mix(col,uHaze,h),uOwn);
}`;
// The sky over a city that has its lights back: low cloud lit from below, a
// torn place with a few stars, and Midtown standing in the haze.
const heaven=`
precision highp float;in vec3 vP;out vec4 pc_fragColor;uniform vec3 uSky,uGlow,uHaze;uniform float uTime,uStars;
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vnoise(p);p=p*2.03+7.1;a*=.5;}return s;}
float tower(float a,float at,float w){return step(abs(a-at),w);}
void main(){
  vec3 d=normalize(vP);float az=atan(d.x,-d.z)*57.2958,el=asin(d.y)*57.2958;
  vec2 q=d.xz/max(d.y+.16,.05);float c=fbm(q*1.1+uTime*.006),c2=fbm(q*2.7-uTime*.004+3.),open=smoothstep(.50,.30,c)*smoothstep(12.,40.,el);
  vec3 col=mix(uGlow*1.25,uSky*1.1,smoothstep(0.,38.,el));col+=vec3(.052,.043,.036)*smoothstep(.36,.78,c*.65+c2*.35)*(.35+.65*exp(-el*.035));
  col=mix(col,uSky*.55,open*.8);vec2 g=d.xz/(d.y+.25)*95.;float st=hash(floor(g)),sl=length(fract(g)-.5);col+=vec3(.8,.86,1.)*step(.985,st)*smoothstep(.30,.0,sl)*open*(.4+.6*uStars)*(.6+.4*sin(uTime*2.+st*90.))*.6;
  // Three rows of far houses, and the tall ones everybody knows by outline.
  for(int k=0;k<3;k++){float f=float(k),w=2.6-.6*f,i=floor((az+f*3.7)/w),h=hash(vec2(i,f*7.+2.)),north=smoothstep(75.,18.,abs(az-32.)),south=smoothstep(40.,8.,abs(abs(az)-176.));
    float top=(1.2+2.4*h*h)*(1.+f*.10)+north*(3.0+5.5*h*h)*(k==1?1.:.55)+south*(2.+3.*h)*.7;
    if(k==0){float e=max(tower(az,43.,.95)*step(el,7.6),max(tower(az,43.,.62)*step(el,9.2),max(tower(az,43.,.28)*step(el,10.6),tower(az,43.,.07)*step(el,12.6))));if(e>.5)top=99.;float y=max(tower(az,54.,.50)*step(el,6.6),tower(az,54.,.5*(1.-(el-6.6)/2.2))*step(el,8.8));if(y>.5)top=99.;if(top<99.)top*=.7;}
    if(el<top){float x=fract((az+f*3.7)/w);vec2 u=vec2((az+f*3.7)*3.6,el*3.4);float lit=step(.80-.10*north,hash(floor(u)+f*31.))*step(.28,fract(u.x))*step(.38,fract(u.y));vec3 b=mix(uHaze*.8,uGlow*1.05,.45+.18*f);col=b*(.55+.15*h)+vec3(1.,.70,.38)*lit*.050*(1.+north*.8);break;}}
  col=mix(col,uHaze*1.15,smoothstep(3.2,-.5,el)*.75);pc_fragColor=vec4(col,0.);
}`;
export function makeSky(stuff){
  const m=new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.BackSide,depthWrite:false,uniforms:{uSky:stuff.u.uSky,uGlow:stuff.u.uGlow,uHaze:stuff.u.uHaze,uTime:stuff.u.uTime,uStars:{value:1}},vertexShader:'out vec3 vP;void main(){vP=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:heaven});
  const o=new T.Mesh(new T.SphereGeometry(1,24,16),m);o.frustumCulled=false;o.renderOrder=-10;o.layers.mask=3;return o;
}
// The damp air shines around every lamp.
export function makeHalos(stuff,list){
  const n=list.length,p=new Float32Array(n*3),c=new Float32Array(n*4);list.forEach((l,i)=>{p.set([l.x,l.y,l.z],i*3);c.set([...l.c,l.size],i*4)});const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('glow',new T.BufferAttribute(c,4));
  const m=new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{uScreen:stuff.u.uScreen,uFog:stuff.u.uFog,uRise:stuff.u.uRise},
    vertexShader:'in vec4 glow;out vec3 vC;uniform vec2 uScreen;uniform float uFog,uRise;void main(){vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;float d=length(v.xyz);gl_PointSize=min(uScreen.y*.7,glow.w*projectionMatrix[1][1]*uScreen.y/max(-v.z,.1));vC=glow.rgb*exp(-d*uFog*.8)*smoothstep(.6,3.,d)*smoothstep(.55,.98,uRise);}',
    fragmentShader:'precision highp float;in vec3 vC;out vec4 pc_fragColor;void main(){float r=length(gl_PointCoord-.5)*2.;float a=exp(-r*r*7.)*.6+exp(-r*3.2)*.4;a*=smoothstep(1.,.6,r);pc_fragColor=vec4(vC*a,0.);}'});
  const o=new T.Points(g,m);o.frustumCulled=false;o.renderOrder=20;return o;
}
// Everything that all of the city shares, once.
export function makeStuff(surfaces,lamps,{signs=null,show=null,lite=false,dry=false}={}){
  const u={
    uStone:{value:surfaces.colour},uRelief:{value:surfaces.relief},uSigns:{value:signs},uShow:{value:show},uEnv:{value:null},uEnvOn:{value:0},
    uLights:{value:lamps.tex},uGrid:{value:lamps.grid},uBox:{value:new T.Vector4(lamps.x0,lamps.z0,1/lamps.cell,0)},uCells:{value:new T.Vector2(lamps.w,lamps.h)},uDim:{value:1},
    uEye:{value:new T.Vector3()},uSky:{value:new T.Color(.020,.025,.038)},uGlow:{value:new T.Color(.060,.050,.042)},uHaze:{value:new T.Color(.034,.033,.037)},uTime:{value:0},uFog:{value:.0052},uOwn:{value:0},uParty:{value:0},uDry:{value:dry?1:0},
    uKey:{value:new T.Vector4(0,0,0,0)},uKeyC:{value:new T.Color(1,.84,.66)},uRise:{value:1},uFrom:{value:new T.Vector2()},uFlip:{value:0},uWind:{value:new T.Vector3(.6,0,.4)},
    uMirror:{value:null},uGutter:{value:null},uGut:{value:new T.Vector4()},uMirrorOn:{value:0},uScreen:{value:new T.Vector2(1,1)},uPuddle:{value:0}
  };
  const make=(defines={},own=null,opts={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vertex,fragmentShader:fragment,uniforms:own?{...u,...own}:u,defines:{LIT:lite?1:3,...defines},...opts});
  return {u,lamps,city:make(),ground:make({GROUND:1}),thin:make({DOUBLE:1},null,{side:T.DoubleSide}),tree:make({SWAY:1}),own:(defines,own,opts)=>make(defines,own,opts),
    // Cheaper light for the picture upside down.
    mirrored:make({LIT:1},{uOwn:{value:0}}),mirroredThin:make({LIT:1,DOUBLE:1},null,{side:T.DoubleSide})};
}

// ——— People ———
// Wool, skin, hair, leather and brass, under the same lamps as the houses.
const bodyVertex=`in vec3 color;out vec3 vP,vN,vC;out vec2 vUv;void main(){vUv=uv;vC=color;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const bodyFragment=`
precision highp float;precision highp int;precision highp sampler2DArray;
in vec3 vP,vN,vC;in vec2 vUv;out vec4 pc_fragColor;
uniform sampler2DArray uStone,uRelief;uniform sampler2D uSkin,uForm;uniform samplerCube uEnv;uniform mat4 modelMatrix;
uniform vec3 uEye,uSky,uGlow,uHaze,uShade;uniform float uTime,uFog,uEnvOn,uOwn,uWhat,uWeave,uDamp;
${lightGLSL}
vec3 env(vec3 r,float ro){return uEnvOn>.5?textureLod(uEnv,r,ro*5.5).rgb:mix(uGlow,uSky,smoothstep(-.05,.75,r.y));}
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
float strand(float u){float w=fwidth(u),s=0.;for(int i=0;i<3;i++){float f=i==0?150.:i==1?420.:1100.,x=u*f,k=smoothstep(.9,.25,w*f);s+=(mix(h1(floor(x)),h1(floor(x)+1.),smoothstep(0.,1.,fract(x)))-.5)*k;}return s;}
void main(){
  vec3 N=normalize(vN),V=uEye-vP;float far=length(V);V/=far;if(!gl_FrontFacing)N=-N;
  vec3 n=N,alb=vC*uShade;float ro=.86,wrap=.22,f0=.04,nap=0.,gloss=.5,metal=0.,ao=1.;
  vec3 a=dFdx(vP),b=dFdy(vP);vec2 c=dFdx(vUv),d=dFdy(vUv);vec3 p=cross(b,N),q=cross(N,a),T=p*c.x+q*d.x,B=p*c.y+q*d.y;float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));
  if(uWhat<.5){vec4 r=texture(uRelief,vec3(vUv*uWeave,12.));float w=texture(uStone,vec3(vUv*uWeave,12.)).g;vec2 g=(r.xy*2.-1.)*smoothstep(9.,2.,far)*.55;vec2 u=vUv*vec2(9.,11.);float q1=u.y*2.1+sin(u.x*1.7+u.y*.6)*1.9,q2=u.x*2.6+sin(u.y*1.9+2.)*1.5;g+=vec2(cos(q2)*.12+cos(q1)*cos(u.x*1.7+u.y*.6)*.13,cos(q1)*.17+cos(q2)*cos(u.y*1.9+2.)*.10);n=normalize(N+(T*g.x+B*g.y)*iv);alb*=.55+1.15*w;alb=mix(vec3(dot(alb,vec3(.3,.55,.15))),alb,.80);nap=.55;gloss=.18;}
  else if(uWhat<1.5){vec4 s=texture(uSkin,vUv),f=texture(uForm,vUv);alb=s.rgb*uShade;n=normalize(mat3(modelMatrix)*(f.xyz*2.-1.));ao=f.a;ro=mix(.60,.34,s.a);wrap=.16;gloss=.85;f0=.030;}
  else if(uWhat<2.5){float g=strand(vUv.x+.004*sin(vUv.y*23.));n=normalize(N+T*iv*g*.75);alb*=.95+.75*g;ro=.46;gloss=.42;}
  else if(uWhat<3.5){ro=.24;gloss=1.;f0=.05;}
  else if(uWhat<4.5){metal=1.;ro=.20;f0=.8;}
  else if(uWhat<5.5){wrap=.34;ro=.5;gloss=.7;}
  vec3 D=vec3(0.),S=vec3(0.);cityLight(vP,n,V,ro,wrap,LIT,D,S);
#if LIT>1
  // Red goes further in under the skin than blue does, so it turns the corner.
  if(uWhat>.5&&uWhat<1.5&&far<9.){vec3 E=vec3(0.),Z=vec3(0.);cityLight(vP,normalize(mix(n,N,.65)),V,ro,.42,LIT,E,Z);D=vec3(mix(D.r,E.r,.85),mix(D.g,E.g,.38),mix(D.b,E.b,.22));}
#endif
  D*=mix(.45,1.,ao);S*=ao;
  float up=n.y*.5+.5,nv=max(dot(n,V),0.),rim=pow(1.-nv,3.);
  // Light that goes in at the ear comes out red.
  if(uWhat>.5&&uWhat<1.5||uWhat>4.5){float l=dot(D,vec3(.33));D=mix(vec3(l),D,.78)*vec3(1.02,.99,.97);}
  vec3 amb=mix(uGlow*.75,uSky*.9+uGlow*.5,up)*ao;float fr=f0+(1.-f0)*pow(1.-nv,5.)*(1.-ro*.8);
  vec3 col=alb*(1.-metal)*(D*.318+amb)+(S*.6+env(reflect(-V,n),ro)*(1.-ro*.7)*ao)*mix(vec3(fr*gloss),alb*f0,metal);
  col+=nap*rim*(D*.09+amb*.8)*(.25+alb);
  // A film of drizzle on the shoulders.
  col+=uDamp*smoothstep(.55,.95,n.y)*(S*.05+amb*.35);
  pc_fragColor=vec4(mix(col,uHaze,1.-exp(-far*uFog)),uOwn);
}`;
export const FABRIC=0,SKIN=1,HAIR=2,LEATHER=3,BRASS=4,HAND=5;
export function makeBodies(stuff,{lite=false}={}){
  const cache=new Map(),shared=stuff.u,own={value:0};
  return (what,{skin=null,weave=9,shade=null,keep=own,key=''}={})=>{
    const id=what+'|'+weave+'|'+key+(skin?skin.uuid:'')+(shade?shade.getHexString():'');if(cache.has(id))return cache.get(id);
    const m=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:bodyVertex,fragmentShader:bodyFragment,side:T.DoubleSide,defines:{LIT:lite?1:2},uniforms:{...shared,uSkin:{value:skin},uForm:{value:skin?.userData?.form||null},uWhat:{value:what},uWeave:{value:weave},uShade:{value:shade||new T.Color(1,1,1)},uOwn:keep,uDamp:{value:.5}}});m.userData.lit=true;cache.set(id,m);return m;
  };
}

// ——— Real people ———
// Everything a person is made of in one go, told apart by a mark on every
// corner: 0 skin, 1 cloth, 2 hair, 3 leather, 4 metal, 5 eye, 6 mouth.
const fleshVertex=`
in vec4 tint,mark;out vec3 vP,vN,vR,vO;out vec4 vC;out vec2 vUv;flat out float vK;
#include <skinning_pars_vertex>
void main(){vUv=uv;vC=tint;vK=mark.x;vR=position;vO=normal;mat4 m=skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w);
  vec4 w=m*vec4(position,1.);w/=max(w.w,1e-4);vP=w.xyz;vN=normalize(mat3(m)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const fleshFragment=`
precision highp float;precision highp int;precision highp sampler2DArray;
in vec3 vP,vN,vR,vO;in vec4 vC;in vec2 vUv;flat in float vK;out vec4 pc_fragColor;
uniform sampler2DArray uStone,uRelief;uniform sampler2D uMap,uForm;uniform samplerCube uEnv;
uniform vec3 uEye,uSky,uGlow,uHaze,uKeyC;uniform vec4 uKey,uHair;uniform float uTime,uFog,uEnvOn,uOwn,uWet;
${lightGLSL}
vec3 env(vec3 r,float ro){return uEnvOn>.5?textureLod(uEnv,r,ro*5.5).rgb:mix(uGlow,uSky,smoothstep(-.05,.75,r.y));}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
// A frame of reference on the cloth, from how the picture runs over it.
mat2x3 along(vec3 N,vec2 uv){vec3 a=dFdx(vP),b=dFdy(vP);vec2 c=dFdx(uv),d=dFdy(uv);vec3 p=cross(b,N),q=cross(N,a),T=p*c.x+q*d.x,B=p*c.y+q*d.y;float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-14));return mat2x3(T*iv,B*iv);}
void main(){
  vec4 tex=texture(uMap,vUv);float K=floor(vK+.5);
#if HAIR==1
  if(K>1.5&&K<2.5&&tex.a<.52)discard;
#elif HAIR==2
  if(tex.a>.56||tex.a<.04)discard;
#endif
  vec3 N=normalize(vN),V=uEye-vP;float far=length(V);V/=far;bool back=!gl_FrontFacing;if(back)N=-N;
  vec3 alb=tex.rgb*vC.rgb*vC.rgb,n=N;float ao=vC.a,ro=.86,wrap=.20,f0=.04,gloss=.2,nap=0.,metal=0.;
  mat2x3 F=along(N,vUv);vec3 r=texture(uForm,vUv).xyz*2.-1.;r.y=-r.y;
  bool skin=K<.5;
  if(skin){n=normalize(N+(F[0]*r.x+F[1]*r.y)*1.15);float l=dot(alb,vec3(.33));ro=mix(.56,.40,smoothstep(.02,.35,l));ro+=.10*(h2(floor(vUv*2048.))-.5);wrap=.10;gloss=.95;f0=.030;}
  else if(K<1.5){
    n=normalize(N+(F[0]*r.x+F[1]*r.y)*1.25);
#ifdef FINE
    vec3 a=abs(vO);vec2 w=a.x>a.y&&a.x>a.z?vR.zy:a.z>a.y?vR.xy:vR.xz;float k=smoothstep(4.5,1.2,far);if(k>0.){w*=15.;vec4 q=texture(uRelief,vec3(w,12.));float th=texture(uStone,vec3(w,12.)).g;mat2x3 G=along(N,w);vec2 g=(q.xy*2.-1.)*k*.42;n=normalize(n+G[0]*g.x+G[1]*g.y);alb*=mix(1.,.62+.95*th,k*.75);}
#endif
    nap=.55;gloss=.16;
  }else if(K<2.5){n=normalize(N+(F[0]*r.x+F[1]*r.y)*1.7);ro=mix(.62,.44,uWet);gloss=mix(.10,.34,uWet)*uHair.w;wrap=.35;alb=min(alb,uHair.rgb);}
  else if(K<3.5){n=normalize(N+(F[0]*r.x+F[1]*r.y)*.8);ro=.40;gloss=.62;f0=.040;}
  else if(K<4.5){metal=1.;ro=.24;f0=.8;}
  else if(K<5.5){ro=.10;gloss=1.;f0=.035;wrap=.25;alb*=.86;}
  else{ro=.28;gloss=.7;wrap=.4;}
  vec3 D=vec3(0.),S=vec3(0.);cityLight(vP,n,V,ro,wrap,LIT,D,S);
#ifdef FINE
  // Under the skin red light travels further than blue: shadows get warm edges.
  if(skin&&far<9.){vec3 E=vec3(0.),Z=vec3(0.);cityLight(vP,normalize(mix(n,N,.75)),V,ro,.40,LIT,E,Z);D=vec3(mix(D.r,E.r,.82),mix(D.g,E.g,.34),mix(D.b,E.b,.18));}
#endif
  // Whoever is spoken to stands in a little light of their own.
  if(uKey.w>0.){vec3 L=uKey.xyz-vP;float d2=dot(L,L);if(d2<9.){L*=inversesqrt(d2);float e=uKey.w/(d2+.3)*smoothstep(9.,2.5,d2),nl=dot(n,L);D+=uKeyC*e*clamp((nl+wrap+.12)/1.25,0.,1.);if(nl>0.)S+=uKeyC*e*nl*1.5*pow(max(dot(n,normalize(L+V)),0.),30.);}}
  if(skin){float l=dot(D,vec3(.33));D=mix(vec3(l),D,.66);}else if(K<1.5)alb=mix(vec3(dot(alb,vec3(.3,.55,.15))),alb,.76);
  float open_=mix(.30,1.,ao),up=n.y*.5+.5,nv=max(dot(n,V),0.),rim=pow(1.-nv,3.);D*=open_;S*=open_*open_;
  vec3 amb=mix(uGlow*.75,uSky*.9+uGlow*.5,up)*ao;float fr=f0+(1.-f0)*pow(1.-nv,5.)*(1.-ro*.8);if(K>1.5&&K<2.5)fr=min(fr,.07);
  vec3 col=alb*(1.-metal)*(D*.318+amb)+(S*.6+min(env(reflect(-V,n),ro),vec3(metal>.5?20.:1.2))*(1.-ro*.7)*ao)*mix(vec3(fr*gloss),alb*f0,metal);
  col+=nap*rim*(D*.085+amb*.8)*(.20+alb);
  if(K>1.5&&K<2.5)col+=alb*rim*D*.10;
  // A fine drizzle has settled on the shoulders and in the hair.
  col+=uWet*.45*smoothstep(.55,.95,n.y)*(S*.05+amb*.35)*(skin?0.:1.);
  float a_=1.;
#if HAIR==2
  a_=smoothstep(.04,.56,tex.a);
#endif
  col=mix(col,uHaze,1.-exp(-far*uFog));
#if HAIR==2
  pc_fragColor=vec4(col*a_,a_);
#else
  pc_fragColor=vec4(col,skin||K>4.5?max(uOwn,.5):uOwn);
#endif
}`;
export function makeSkins(stuff,{lite=false}={}){
  const u=stuff.u,make=(own,mode,fine)=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:fleshVertex,fragmentShader:fleshFragment,side:T.DoubleSide,defines:{LIT:lite?1:fine?3:1,HAIR:mode,...(fine?{FINE:1}:{})},uniforms:{...u,...own},
    ...(mode===2?{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}:{})});
  let pane=null;
  return {fine:(own,mode)=>make(own,mode,true),plain:(own,mode)=>make(own,mode,false),
    // Two thin panes that catch the lamps and nothing else.
    glass:()=>pane??=new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,side:T.DoubleSide,defines:{LIT:lite?1:3},blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:u,
      vertexShader:'out vec3 vP,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:`precision highp float;precision highp int;in vec3 vP,vN;out vec4 pc_fragColor;uniform samplerCube uEnv;uniform vec3 uEye,uSky,uGlow;uniform float uEnvOn;${lightGLSL}void main(){vec3 V=normalize(uEye-vP),n=normalize(vN);if(dot(n,V)<0.)n=-n;vec3 D=vec3(0.),S=vec3(0.);cityLight(vP,n,V,.10,0.,LIT,D,S);float fr=.04+.96*pow(1.-max(dot(n,V),0.),5.);vec3 e=uEnvOn>.5?textureLod(uEnv,reflect(-V,n),.6).rgb:uSky;pc_fragColor=vec4((min(S,vec3(30.))*.5+e)*fr*.8,0.);}`})};
}
