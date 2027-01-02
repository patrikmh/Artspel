import * as T from 'three';
import {assetURL} from '../assets.js';
import {lightGLSL} from './light.js';
import {noiseSheet} from './noise.js';
import * as pocket_ from './pocket.js';
export {lightGLSL};
// What the city is made of. One material draws all of it: brick, brownstone,
// iron, tar, glass with a room behind it, painted signs and neon. Hundreds of
// lamps are sorted into a grid over the streets, so every spot on every wall
// is lit by the twelve that matter there and by nothing else.
export const LAYER={brick:0,dark:1,white:2,brown:3,lime:4,iron:5,wood:6,roof:7,walk:8,asphalt:9,cobble:10,tile:11,cloth:12,plaster:13,bark:14,granite:15,plate:16,enamel:17};
// Things that are not a surface scan.
export const MAT={...LAYER,glass:20,lamp:21,neon:22,sign:23,lit:24,shop:25,chrome:26,paint:27,flat:28,gloss:29,far:30,leaf:31,picture:32,lacquer:33,window:34,lens:35};
export const LAYERS=18;
// Metres per tile, roughness, depth of the relief.
const scale=[1.7,1.7,1.7,2.4,2.4,1.6,1.6,3,3,2.6,2,1.4,.55,2.4,1.1,1.8,.9,1.2],rough=[.86,.8,.72,.88,.82,.5,.6,.9,.72,.62,.42,.2,.95,.9,.92,.66,.42,.34],deep=[1.15,1.05,1.0,1.3,.9,.6,.8,.9,.7,.75,1.9,.8,.8,.5,1.7,.7,1.2,.55];

function picture(name){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=assetURL(name)})}
// Two stacks of eighteen: colour, and normal with roughness and hollows.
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
    const {cell,w,h,cells}=this,best=[],all=[[0,0],[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]].map(([a,b])=>[a*cell,b*cell]);
    const from=only||[0,0,w-1,h-1];
    for(let j=Math.max(0,from[1]);j<=Math.min(h-1,from[3]);j++)for(let i=Math.max(0,from[0]);i<=Math.min(w-1,from[2]);i++){
      const X=this.x0+(i+.5)*cell,Z=this.z0+(j+.5)*cell,spots=all.filter(([a,b],k)=>!k||clear(X+a,Z+b));best.length=0;
      for(let n=0;n<this.list.length;n++){
        const l=this.list[n],dx=l.x-X,dz=l.z-Z,d=Math.hypot(dx,dz);if(d>l.radius+cell*.71)continue;
        // One corner of the cell that sees the lamp is enough: a shadow has to end at a house, not in the middle of a pavement.
        if(l.see&&d>cell&&!spots.some(([a,b])=>{const ex=dx-a,ez=dz-b;let blocked=0;const s=Math.ceil(d/2);for(let q=1;q<s;q++)if(!clear(X+a+ex*q/s,Z+b+ez*q/s)&&++blocked>2)return false;return true}))continue;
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
const fragment=`
precision highp float;precision highp int;precision highp sampler2DArray;
in vec3 vP,vN;in vec2 vUv;in vec4 vCol;flat in vec4 vDat;in float vRise;
out vec4 pc_fragColor;
uniform sampler2DArray uStone,uRelief;uniform sampler2D uSigns,uShow,uShowD,uHome,uHomeD;uniform samplerCube uEnv;
uniform vec3 uEye,uSky,uGlow,uHaze;uniform float uTime,uFog,uEnvOn,uOwn,uParty,uDry,uShut,uSnow;uniform vec3 uDance;
${lightGLSL}
#ifdef GROUND
uniform sampler2D uMirror,uGutter;uniform vec4 uGut,uWell[3],uWellN[3];uniform vec2 uScreen;uniform float uMirrorOn,uPuddle;
#endif
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float hash1(float n){return fract(sin(n*91.3458)*47453.5453);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
const float SC[18]=float[18](1.7,1.7,1.7,2.4,2.4,1.6,1.6,3.,3.,2.6,2.,1.4,.55,2.4,1.1,1.8,.9,1.2);
vec3 env(vec3 r,float ro){
  // The street overhead: a lit haze, and the opposite windows as a warm band.
  vec3 c=mix(uGlow,uSky,smoothstep(-.05,.75,r.y));
  if(uEnvOn>.5)c=textureLod(uEnv,r,ro*5.5).rgb;
  else{float a=atan(r.z,r.x)*9.;float w=step(.62,hash(floor(vec2(a*1.4,r.y*11.))))*smoothstep(.62,.05,abs(r.y-.22));c+=w*vec3(1.,.72,.40)*.10*(1.-ro);}
  return c;
}
vec3 warm(float s){return mix(vec3(1.,.60,.26),vec3(1.,.80,.52),s);}
// Behind the panes stand real rooms: photographs that know how far away every
// spot in them is (tools/ny/blend). The eye goes in along its own line until
// it meets something, so that a lamp moves past the wall behind it.
vec3 unfilm(vec3 t){return t/max(vec3(1.02)-t,vec3(.035));}
vec2 lensed(vec2 P,float z,vec2 eye,float dist,vec4 box){return ((eye+(P-eye)*(dist/(dist+z)))-box.xy)/(box.zw-box.xy);}
vec3 indoors(sampler2D C,sampler2D D,vec2 cell,vec2 grid,vec2 P,vec3 d,vec4 box,vec4 walls,vec2 eye,float dist,float deep,int steps,float flat_,float blend,vec2 gx,vec2 gy){
  // Nobody gets to look behind a hat: a photograph has nothing there but streaks.
  vec2 k=d.xy/max(d.z,.06);k=vec2(1.25*tanh(k.x/1.25),.42*tanh(k.y/.42));
  // Where the ray leaves the empty room.
  float zx=k.x>0.?(walls.z-P.x)/max(k.x,1e-4):(walls.x-P.x)/min(k.x,-1e-4),zy=k.y>0.?(walls.w-P.y)/max(k.y,1e-4):(walls.y-P.y)/min(k.y,-1e-4),end=clamp(min(zx,zy),.02,deep);
  // From across the street the picture is enough; close by one looks round things.
  float z0=0.,z1=end;
  if(steps>0){bool hit=false;for(int i=1;i<=steps;i++){float t=float(i)/float(steps),z=end*t*(.35+.65*t);vec2 a=clamp(lensed(P+k*z,z,eye,dist,box),.004,.996);a=vec2(cell.x+a.x,grid.y-1.-cell.y+a.y)/grid;float s=textureLod(D,a,0.).r;s*=s*deep;if(s<z){z1=z;hit=true;break;}z0=z;}
    if(hit){for(int i=0;i<5;i++){float z=(z0+z1)*.5;vec2 a=clamp(lensed(P+k*z,z,eye,dist,box),.004,.996);a=vec2(cell.x+a.x,grid.y-1.-cell.y+a.y)/grid;float s=textureLod(D,a,0.).r;s*=s*deep;if(s<z)z1=z;else z0=z;}}}
  z1=mix(z1,min(end,flat_),blend);
  vec2 u=lensed(P+k*z1,z1,eye,dist,box);float edge=smoothstep(-.02,.02,min(min(u.x,1.-u.x),min(u.y,1.-u.y))+.02);vec2 a=clamp(u,.006,.994);a=vec2(cell.x+a.x,grid.y-1.-cell.y+a.y)/grid;
  return unfilm(textureGrad(C,a,gx/grid,gy/grid).rgb)*mix(.25,1.,edge);
}
// Rain on a pane: beads that sit, and a few that have run.
vec2 beads(vec2 q,float near,out float m){
  m=0.;if(near<=0.)return vec2(0.);vec2 n=vec2(0.);
  for(int i=0;i<2;i++){float f=i==0?34.:15.;vec2 g=q*vec2(f,f*(i==0?1.:.62)),c=floor(g),e=fract(g)-.5;float h=hash(c+float(i)*17.),r=(.12+.22*h)*step(i==0?.62:.80,hash(c+4.1));vec2 o=(vec2(hash(c+2.),hash(c+9.))-.5)*.5;e-=o;float l=length(e);if(l<r){float k=l/max(r,1e-3);n+=e/max(r,1e-3)*k;m=max(m,1.-k*k*.6);}}
  float x=q.x*7.,c=floor(x),h=hash(vec2(c,3.)),w=abs(fract(x)-.5-.18*sin(q.y*5.+h*30.)-.08*sin(q.y*17.+h*9.));float t=step(.80,h)*smoothstep(.055,.0,w)*smoothstep(.0,.2,q.y-h*.7);n.x+=t*sign(fract(x)-.5)*.6;m=max(m,t*.7);return n*near;
}
void main(){
#ifdef GROUND
  for(int i=0;i<3;i++){vec2 q=vP.xz-uWell[i].xy;float w=dot(q,uWellN[i].xy);if(w<uWell[i].w&&w>uWellN[i].z&&abs(dot(q,vec2(uWellN[i].y,-uWellN[i].x)))<uWell[i].z)discard;}
#endif
  vec3 N=normalize(vN),V=uEye-vP;float far=length(V);V/=far;
#ifdef DOUBLE
  if(!gl_FrontFacing)N=-N;
#endif
  float m=vDat.x,seed=vDat.y;vec3 T=abs(N.y)<.75?normalize(vec3(N.z,0.,-N.x)):vec3(1.,0.,0.),B=abs(N.y)<.75?cross(N,T):vec3(0.,0.,-1.);
  vec3 alb=vec3(.5),emit=vec3(0.),n=N;float ro=.8,f0=.04,ao=vCol.a,metal=0.,wrap=0.,wet=0.;vec2 uv=vUv;
  if(m<17.5){
    int L=int(m+.5);vec3 q=vec3(uv/SC[L],float(L));vec4 r=texture(uRelief,q);alb=texture(uStone,q).rgb;if(L<2)alb=mix(vec3(dot(alb,vec3(.3,.59,.11))),alb,.84);
    vec2 g=r.xy*2.-1.;
#ifdef GROUND
    // The stones in the asphalt are no bigger than a fingernail: seen from where one stands, the same picture once more, much smaller.
    if(L==9){float by=smoothstep(13.,2.5,far);vec3 q2=vec3(uv/SC[9]*3.7+.37,9.),q3=vec3(vec2(uv.y,-uv.x)/SC[9]*6.1+.11,9.);vec4 r2=texture(uRelief,q2),r3=texture(uRelief,q3);g=g*mix(.80,.16,by)+(r2.xy*2.-1.)*.62+(r3.xy*2.-1.)*.30;alb=mix(alb,texture(uStone,q2).rgb*.62+texture(uStone,q3).rgb*.40,.72*by);r.a=mix(r.a,r2.a,by);}
#endif
    // The same wall is never the same twice.
    float big=vnoise(uv*.23+seed*7.)*.6+vnoise(uv*.9+seed*3.)*.4;alb*=.72+.56*big;
#ifndef GROUND
    // Rain has run down it: darker and shinier below the ledges and near the ground.
    if(N.y<.5&&L<5){float run=smoothstep(.50,.86,vnoise(vec2(uv.x*3.1+seed*3.,uv.y*.21+seed)))*vnoise(vec2(uv.x*13.,uv.y*.6)),soot=smoothstep(2.4,.1,vP.y)*.35+run*.42;alb*=1.-soot*(1.-uDry*.6);}
    wet=smoothstep(.42,.8,vnoise(vec2(uv.x*1.7+seed,uv.y*.16)))*.55+smoothstep(1.7,.05,vP.y)*.6;if(N.y>.7)wet=1.;wet*=1.-uDry;
#endif
    float soft=1.-.65*smoothstep(14.,60.,far);n=normalize(N+(T*g.x+B*g.y)*1.12*soft);ro=r.z;ao*=.45+.55*smoothstep(.18,.72,r.a);alb*=vCol.rgb*2.;
    if(L==5){metal=.0;f0=.05;}
    // Old paint comes off in flakes, and under them it is rust, not night.
    if(L==17){float ch=smoothstep(.645,.56,r.a);alb=mix(alb,vec3(.115,.052,.026)*(.6+.8*vnoise(uv*90.)),ch*.85);n=normalize(mix(n,N,ch*.6));ao=mix(ao,1.,ch);ro=mix(ro,.8,ch);}
    if(L==14)alb=mix(alb,vec3(.120,.112,.095)*(.6+.8*dot(alb,vec3(.33))*3.),.45);
    alb*=mix(1.,.62,wet);ro=mix(ro,ro*.45+.06,wet*.85);
  }else if(m<20.5){
    // Glass. uv is metres from the lower left corner, the size comes along.
    vec2 size=vec2(vDat.z,mod(vDat.w,128.))/40.;vec3 d=normalize(vec3(-dot(V,T),-V.y,dot(V,N)));float id=seed,wet_=0.;
    float h=hash1(id),hb=hash1(id+3.3),hc=hash1(id+7.7),he=hash1(id+12.1);float lit=(step(.54,h)*(.30+1.1*hc*hc)+uParty*step(h,.54)*(.25+.6*hc))*(1.-uShut);if(uDance.x>.01){float on=step(.60,hash1(id*1.7+uDance.y*3.31));lit=lit*(1.-.40*uDance.x)+uDance.x*on*(.45+1.15*uDance.z)*(1.-uShut);}
    vec2 drops=beads(uv+seed*.37,smoothstep(7.,2.5,far)*(1.-uDry),wet_);vec3 dd=normalize(d+vec3(drops*.55,0.));
    // One of sixteen homes, half of them the other way round.
    float side=he<.5?-1.:1.;vec2 P=vec2((uv.x-size.x*.5+(hash1(id+4.7)-.5)*max(0.,3.0-size.x)*.6)*side,uv.y+mix(.78,.42,step(2.2,size.y))),px=vec2(dFdx(uv.x)*side,dFdx(uv.y))/vec2(3.4,2.9),py=vec2(dFdy(uv.x)*side,dFdy(uv.y))/vec2(3.4,2.9);P=clamp(P,vec2(-1.66,.02),vec2(1.66,2.86));float k16=floor(hash1(id+21.3)*15.999);
    vec3 room=indoors(uHome,uHomeD,vec2(mod(k16,4.),floor(k16*.25)),vec2(4.),P,vec3(dd.x*side,dd.yz),vec4(-1.7,0.,1.7,2.9),vec4(-1.69,.01,1.69,2.89),vec2(0.,1.45),2.3,3.6,far<24.?ROOM:0,3.6,smoothstep(15.,23.,far),px*.8,py*.8)*(lit*1.15+.012);
    // Some have a tint of their own: a green shade, a red one for the party.
    room*=hc>.86?vec3(.80,1.05,.86):hc<.10?vec3(1.15,.80,.66):vec3(1.05,.98,.88);
    // A roller blind, drawn as far as somebody left it, with a cord and a hem.
    float drawn=size.y*(hb<.34?.0:hb<.86?.14+.46*hc:1.),edge_=uv.y-(size.y-drawn),blind=smoothstep(-.004,.004,edge_)*step(.01,drawn);
    vec3 cloth_=hash1(id+2.2)>.80?vec3(.34,.50,.30):hash1(id+2.2)<.2?vec3(.86,.70,.46):vec3(.96,.88,.70);float glow_=exp(-pow(length((uv-size*vec2(.35+.3*hc,.62))/size)*1.5,2.));
    vec3 shade=warm(hc)*lit*cloth_*(.10+.42*glow_)*(.90+.10*sin(uv.x*180.)*sin(uv.y*180.)*smoothstep(6.,2.,far))+vec3(.012,.011,.010);
    shade*=1.-.45*smoothstep(.030,.012,edge_)-.25*smoothstep(.02,.0,abs(edge_-.045));room=mix(room,shade,blind*.97);
    // Lace, gathered on a rod, seen against the lamp.
    float gather=.5+.5*sin(uv.x*52.+2.*sin(uv.x*17.+id)+.6*sin(uv.y*2.+id)),lx=min(uv.x,size.x-uv.x)/size.x,lace=smoothstep(.40,.24,lx+.03*sin(uv.y*2.6+id)-.05*uv.y/size.y)*step(.50,hc);
    room=mix(room,(warm(hc)*lit*.16+.010)*vec3(1.,.96,.88)*(.45+.65*gather),lace*(.55+.30*gather)*(1.-blind));
    // The breath of the house on the lower corners of the pane.
    float mist=smoothstep(.34,.0,min(uv.y,mod(uv.y+size.y*.48,size.y))+.25*lx+.10*vnoise(uv*9.+id))*step(.3,he);room=mix(room,warm(hc)*lit*.10+vec3(.012),mist*.55);
    // The sash: rails, stiles and a meeting rail, with a little of their own depth.
    vec2 e=min(uv,size-uv);float mid=abs(uv.y-size.y*.52);float bars=min(min(e.x,e.y),mid+.012);if(vDat.w>127.){vec2 g=abs(fract(vec2(uv.x/size.x*3.,uv.y/size.y*4.)+.5)-.5)*vec2(size.x/3.,size.y/4.);bars=min(bars,min(g.x,g.y)+.034);}
    float fw=max(fwidth(bars),.0008),frame=1.-smoothstep(.0465-fw*.6,.0465+fw*.6,bars);vec3 paintD=vec3(0.),paintS=vec3(0.);room*=mix(.45,1.,smoothstep(.045,.085,bars));
    float fres=.045+.955*pow(clamp(1.-dot(N,V),0.,1.),5.);vec3 gl=vec3(0.),gs=vec3(0.),gn=normalize(N+(T*drops.x+B*drops.y)*.7+(T*sin(uv.y*1.7+id)+B*sin(uv.x*2.1+id*2.))*.010);
    cityLight(vP,gn,V,.09,0.,LIT,gl,gs);cityLight(vP,N,V,.5,0.,1,paintD,paintS);
    vec3 refl=env(reflect(-V,gn),.06)*fres+gs*fres*(.7+wet_*2.);float line=smoothstep(.030,.040,bars)-smoothstep(.040,.0465,bars);
    vec3 col=mix(room*(1.-fres)+refl,vCol.rgb*(.80+.35*line)*(paintD*.32+uGlow*.5*ao)+vCol.rgb*warm(hc)*lit*.012+paintS*.02,frame);
    pc_fragColor=vec4(mix(col,uHaze,1.-exp(-far*uFog)),uOwn);return;
  }else if(m<21.5){emit=vCol.rgb*vDat.z*.16*(.72+.5*max(dot(N,V),0.));alb=vec3(.7);ro=.2;}
  else if(m<22.5){
    // Neon: a hot thread in a tube, and one in twenty has a loose wire.
    float k=max(dot(N,V),0.),bad=step(.94,hash1(seed)),buzz=1.-bad*step(.93,hash(vec2(floor(uTime*17.),seed)))*.9;
    emit=mix(vCol.rgb,vec3(1.),.55*k*k*k)*vDat.z*.15*(.35+.95*k)*buzz*vCol.a;alb=vec3(.1);ro=.15;
  }else if(m<24.5){vec4 s=texture(uSigns,uv);if(s.a<.35)discard;alb=s.rgb*vCol.rgb*2.;ro=.55;wet=.3;float g=vnoise(vP.xz*3.+vP.y*4.);alb*=.7+.5*g;if(m>23.5){emit=s.rgb*vDat.z*.05;alb*=.3;}}
  else if(m<25.5){
    // A shop. Twenty windows, dressed and lit (tools/ny/blend/shops.py).
    vec2 size=vDat.zw/40.;vec3 d=normalize(vec3(-dot(V,T),-V.y,dot(V,N)));float open=step(seed,199.5),id=mod(seed,20.);
    float parts=max(1.,floor(size.x/3.5+.5)),w=size.x/parts,lx=(fract(uv.x/w)-.5)*w,wet_=0.;vec2 drops=beads(uv+seed*.13,smoothstep(7.,2.5,far)*(1.-uDry),wet_);vec3 dd=normalize(d+vec3(drops*.5,0.));
    vec2 P=vec2(lx,uv.y*min(1.,2.4/size.y)),gx=vec2(dFdx(uv.x),dFdx(uv.y))/vec2(4.,2.7),gy=vec2(dFdy(uv.x),dFdy(uv.y))/vec2(4.,2.7);
    vec3 room=indoors(uShow,uShowD,vec2(mod(id,4.),floor(id*.25)),vec2(4.,5.),P,dd,vec4(-2.,-.18,2.,2.52),vec4(-2.05,-.1,2.05,2.5),vec2(0.,1.05),3.4,3.4,far<20.?SHOP:0,.62,smoothstep(12.,19.,far),gx*.8,gy*.8);
    room*=mix(.045,.66,open)*(1.-uShut*.94);
    float fres=.045+.955*pow(clamp(1.-dot(N,V),0.,1.),5.);vec3 gl=vec3(0.),gs=vec3(0.),gn=normalize(N+(T*drops.x+B*drops.y)*.7+(T*sin(uv.y*1.3)+B*sin(uv.x*1.1))*.006);cityLight(vP,gn,V,.07,0.,LIT,gl,gs);
    // Warm inside, cold outside: a rim of mist along the bottom.
    float mist=smoothstep(.30,.0,uv.y+.16*vnoise(uv*vec2(5.,2.)+seed))*open;room=mix(room,vec3(.20,.165,.115)*open,mist*.45);
    vec3 col=room*(1.-fres)+env(reflect(-V,gn),.04)*fres+gs*fres*(.6+wet_*2.);
    vec2 e=min(vec2(min(uv.x,size.x-uv.x),abs(lx)*-1.+w*.5+step(parts,1.5)),min(uv.y,size.y-uv.y));float b_=min(e.x,e.y),fw=max(fwidth(b_),.0008);float fr_=1.-smoothstep(.032-fw*.6,.032+fw*.6,b_);col=mix(col*mix(.55,1.,smoothstep(.03,.07,b_)),vCol.rgb*(gl*.3+uGlow*.4)+gs*.03,fr_);
    pc_fragColor=vec4(mix(col,uHaze,1.-exp(-far*uFog)),uOwn);return;
  }else if(m<26.5){alb=vCol.rgb;metal=1.;f0=.46;ro=.13+.06*vnoise(uv*5.);alb*=.80+.20*vnoise(uv*3.+7.);}
  else if(m<27.5){
    // Coach paint: colour under a clear coat, washed by the rain. The beads on
    // it are small lenses, so they are lit, not dark.
    alb=vCol.rgb*(.92+.16*vnoise(vP.xz*2.+vP.y*3.));ro=.115;f0=.045;wet=1.;float dust=smoothstep(.75,.25,vP.y)*.55;alb=mix(alb,vec3(.055,.050,.045),dust*(.5+.5*vnoise(vP.xz*7.+vP.y*9.)));ro=mix(ro,.42,dust);
    if(uDry<.5&&far<7.){float near=smoothstep(7.,2.6,far);for(int i=0;i<2;i++){vec3 g=vP*(i==0?62.:29.);vec2 w=N.y>.6?g.xz:vec2(dot(g,T),g.y*(i==0?.8:.55));vec2 c=floor(w),f=fract(w)-.5;float h=hash(c+float(i)*13.),r=.10+.26*h;vec2 e=f-(vec2(hash(c+7.7),hash(c+2.1))-.5)*.42;float dl=length(e);if(h>(i==0?.80:.88)&&dl<r&&N.y>-.25){float k=dl/r;n=normalize(n+(T*e.x+B*e.y)/r*.48*near);emit+=(uGlow*.35+uSky*.4)*(1.-k*k)*near*.35;break;}}}
  }else if(m<28.5){alb=vCol.rgb;ro=.82;wrap=.1;
#ifdef GROUND
    // Worn by wheels: in the hollows of the asphalt it holds, on the stones it is gone.
    vec3 q=vec3(vec2(vP.x,-vP.z)/SC[9],9.);vec4 r=texture(uRelief,q);vec3 road_=texture(uStone,q).rgb*(.72+.56*(vnoise(q.xy*2.6*.23+7.)*.6+vnoise(q.xy*2.6*.9+3.)*.4));vec2 sz=vDat.zw*vec2(.01,.1),e2=min(uv,sz-uv);float ed=min(e2.x,e2.y),fw=fwidth(ed)+.004;
    float wear=vnoise(vP.xz*5.)*.45+vnoise(vP.xz*21.)*.35+vnoise(vP.xz*.6)*.4+(r.a-.5)*.9,cover=smoothstep(0.,fw*1.6+.010,ed+.012*(vnoise(vP.xz*40.)-.5))*smoothstep(.40,.62,wear)*.86;
    alb=mix(road_,alb*(.50+.18*vnoise(vP.xz*3.)),cover);ro=mix(r.z,.42,cover);vec2 g=(r.xy*2.-1.)*mix(1.,.45,cover);n=normalize(N+T*g.x*.9+B*g.y*.9);
#endif
  }
  else if(m<29.5){alb=vCol.rgb;ro=.30;}
  else if(m<30.5){
    // The same house from far away: brick, and the same windows lit in it.
    int L=int(vDat.w);vec2 mt=vUv*vec2(2.2,3.2);alb=texture(uStone,vec3(mt/SC[L],float(L))).rgb*vCol.rgb*2.;alb*=.72+.56*(vnoise(mt*.23+seed*7.)*.6+vnoise(mt*.9+seed*3.)*.4);vec2 c=floor(vUv),f=fract(vUv)-vec2(.5,.53);vec2 b=vec2(.24,.29);float fw=max(fwidth(vUv.x),fwidth(vUv.y))*.7+.004,w=smoothstep(fw,-fw,max(abs(f.x)-b.x,abs(f.y)-b.y));
    float id=mod(seed+c.y*37.+c.x*11.,256.),h=hash1(id),hb=hash1(id+3.3),hc=hash1(id+7.7),lit=step(.54,h)*(.30+1.1*hc*hc)+uParty*step(h,.54)*(.25+.6*hc);if(uDance.x>.01){float on=step(.60,hash1(id*1.7+uDance.y*3.31));lit=lit*(1.-.40*uDance.x)+uDance.x*on*(.45+1.15*uDance.z);}
    if(w>.002){vec2 q=f/b*.5+.5;float drawn=hb<.34?0.:hb<.86?.14/1.8+.46*hc:1.,bl=smoothstep(-.02,.02,q.y-1.+drawn)*step(.01,drawn);vec2 t=(q-vec2(.35+.3*hc,.62))*1.5;float bright=exp(-dot(t,t));
      vec3 cl=hash1(id+2.2)>.80?vec3(.34,.50,.30):hash1(id+2.2)<.2?vec3(.86,.70,.46):vec3(.96,.88,.70),room=warm(hc)*(hc>.86?vec3(.80,1.05,.86):hc<.10?vec3(1.15,.80,.66):vec3(1.))*(.055+.30*exp(-dot(t,t)*2.2)*(.4+hash1(id+21.3)))*lit*1.15,in_=mix(room,warm(hc)*lit*cl*(.10+.42*bright),bl*.97);
      float bar=smoothstep(.05,.02,abs(q.y-.52));in_*=1.-.8*bar;float fr=.05+.95*pow(clamp(1.-dot(N,V),0.,1.),5.);emit=(in_+env(reflect(-V,N),.2)*fr)*w;alb*=1.-w;}
    float top_=smoothstep(.05,.03,abs(f.y-b.y-.035))*smoothstep(.31,.29,abs(f.x)),sill=smoothstep(.05,.03,abs(f.y+b.y+.035))*smoothstep(.31,.29,abs(f.x));alb=mix(alb,vec3(.33,.31,.28),max(sill*.7,top_*.45));ao*=1.-.35*smoothstep(-.12,-.02,-(abs(f.x)-b.x))*step(abs(f.x),b.x+.1)*(1.-w)*step(f.y,-b.y);
  }else if(m<31.5){alb=vCol.rgb;ro=.6;wrap=.4;}
  else if(m<32.5){vec4 s=texture(uSigns,uv);alb=s.rgb;ro=.5;}
  else if(m>33.5&&m<34.5){
    // The glass of a car: the backs of the seats, a wheel, and the street on
    // the far side, a little darker than it is.
    float g=floor(vDat.z/40.+.01),s=mod(vDat.z,40.)>5.?-1.:1.,wet_=0.;vec2 drops=beads(uv*1.4+seed,smoothstep(6.,2.,far)*(1.-uDry),wet_);vec3 d=normalize(vec3(-dot(V,T),-dot(V,B),max(dot(V,N),.04))+vec3(drops*.5,0.));vec2 k=d.xy/d.z;
    vec2 a=uv+k*.42,b=uv+k*.95,o=uv+k*(g<1.5?1.42:2.1);float dark=0.,edge=.03;
    if(g<1.5){for(int i=0;i<2;i++){vec2 q=i==0?a:b;q.x*=s;vec2 f=abs(q-vec2(-.24,1.02))-vec2(.07,.26),r=abs(q-vec2(-1.10,1.00))-vec2(.09,.27);dark=max(dark,smoothstep(edge,-edge*.3,max(f.x,f.y)-.02));dark=max(dark,smoothstep(edge,-edge*.3,max(r.x,r.y)-.02));}}
    else{vec2 q=g<2.5?uv+k*.95:uv+k*.55;float x=abs(q.x)-.33;dark=smoothstep(edge,-edge*.3,max(abs(x)-.27,q.y-1.27)-.02);if(g<2.5){vec2 w=uv+k*.36-vec2(.33,1.08);float l=abs(length(w*vec2(1.,1.15))-.185);dark=max(dark,smoothstep(.016,.006,l));}}
    float open_=smoothstep(1.06,1.13,o.y)*smoothstep(1.56,1.49,o.y)*(g<1.5?smoothstep(.62,.55,o.x*s)*smoothstep(-1.42,-1.34,o.x*s)*(.35+.65*smoothstep(.0,.05,abs(o.x*s+.28))):smoothstep(.60,.52,abs(o.x)));
    vec3 inn=vCol.rgb*(uGlow*.5+uSky*.3),col=mix(inn,env(-V,.30)*vec3(.62,.66,.62),open_*(1.-dark));col=mix(col,inn*.35,dark*.9);
    float fres=.05+.95*pow(clamp(1.-dot(N,V),0.,1.),5.);vec3 gl=vec3(0.),gs=vec3(0.),gn=normalize(N+(T*drops.x+B*drops.y)*.7);cityLight(vP,gn,V,.08,0.,LIT,gl,gs);col=col*(1.-fres)+env(reflect(-V,gn),.05)*fres+gs*fres*(.6+wet_*2.)+wet_*uGlow*.25;
    pc_fragColor=vec4(mix(col,uHaze,1.-exp(-far*uFog)),uOwn);return;
  }else if(m>34.5){
    // Pressed glass, with flutes that catch whatever passes.
    vec2 q=vUv;n=normalize(N+T*sin(q.x*190.)*.35+B*sin(q.y*60.)*.05);ro=.09;f0=.06;if(vDat.z>1.5){alb=vec3(.10);metal=.0;vec3 rf=env(reflect(-V,normalize(mix(n,-T*q.x*7.-B*q.y*7.+N,.5))),.18);emit=rf*.55+vec3(.9,.8,.6)*.018*smoothstep(.03,.0,length(q));}else{alb=vCol.rgb*.5;emit=vCol.rgb*.055;}wet=.5;
  }else{float g=vnoise(vec2(vUv.x*5.,vUv.y*64.)+seed)*.6+vnoise(vec2(vUv.x*13.,vUv.y*210.))*.4;alb=vCol.rgb*mix(1.,.40+1.2*g,vDat.z/255.);ro=.11;f0=.05;}
#ifdef GROUND
  if(m>8.5&&m<9.5||m>27.5&&m<28.5){
    // Where Consolidated Edison has been: cuts filled in later, darker, edged with tar.
    vec2 g=vec2(vP.x+.17*vP.z,vP.z-.17*vP.x),c=floor(g/7.),q=(g-c*7.);float h=hash(c+5.);vec2 a=vec2(1.2+2.*hash(c+1.),1.2+2.4*hash(c+2.)),b=a+vec2(.7+1.1*hash(c+3.),1.+2.6*hash(c+4.));vec2 e=min(q-a,b-q)+.03*(vnoise(vP.xz*9.)-.5);float inn=min(e.x,e.y),has=step(.60,h),fw=fwidth(inn)+.004;
    float cut_=smoothstep(-fw,fw,inn)*has,tar=(1.-smoothstep(.018,.034+fw,abs(inn)))*has;alb=mix(alb,alb*vec3(.60,.60,.63),cut_);alb=mix(alb,vec3(.012),tar*.8);ro=mix(ro,.30,tar*.7);
    float line_=abs(vnoise(vP.xz*.31+.25*vnoise(vP.xz*2.3)+40.)-.5),old=smoothstep(.48,.60,vnoise(vP.xz*.05+9.));tar=(1.-smoothstep(.003,.0075+fw*.2,line_))*old;alb=mix(alb,vec3(.013),tar*.75);ro=mix(ro,.32,tar*.6);
    float oil=smoothstep(.70,.84,vnoise(vP.xz*.83+31.))*smoothstep(.45,.7,vnoise(vP.xz*3.1));alb*=1.-.45*oil;ro=mix(ro,.34,oil*.6);n=normalize(mix(n,N,smoothstep(9.,42.,far)*.75));
  }else{alb*=1.-.30*smoothstep(.62,.80,vnoise(vP.xz*.9+11.))*vnoise(vP.xz*4.);n=normalize(mix(n,N,smoothstep(12.,50.,far)*.6));}
  // ——— The wet street ———
  // Water stands where the ground is low: along the kerb and in old ruts.
  float low=vnoise(vP.xz*.11+3.)*.55+vnoise(vP.xz*.37)*.30+vnoise(vP.xz*1.3)*.15;float road=m<8.5?0.:1.;float gutter=road*(1.-texture(uGutter,(vP.xz-uGut.xy)*uGut.zw).r);ao=1.;
  float rag=.022*(vnoise(vP.xz*2.9)-.5)+.012*(vnoise(vP.xz*9.)-.5);float pool=smoothstep(.470,.335,low+rag-gutter*.17-uPuddle*.10);float film=clamp(.34+.55*smoothstep(.66,.40,low)+pool,0.,1.);
  int lay=m<17.5?int(m+.5):9;vec4 rel=texture(uRelief,vec3(vUv/SC[lay],float(lay)));float above=smoothstep(.0,.35,rel.a-pool*.95+.18);pool*=1.-above*.35;
  alb*=mix(.80,.42,film);ro=mix(ro*.62,.055,pool);
  // A drop falls from a cornice now and then, and the ring runs outwards.
  vec2 rp=vec2(0.);for(int i=0;i<2;i++){vec2 g=vP.xz*(i==0?.9:.63)+float(i)*4.7;vec2 c=floor(g),f=fract(g)-.5;float h=hash(c+float(i)*9.),t=fract(uTime*(.22+.2*h)+h*7.);vec2 o=(vec2(hash(c+2.),hash(c+5.))-.5)*.5;vec2 e=f-o;float r=length(e),w=sin((r-t*.42)*78.)*smoothstep(.05,.0,abs(r-t*.42))*(1.-t)*step(.72,h);rp+=e/max(r,.01)*w;}
  rp*=pool*smoothstep(26.,6.,far);
  n=normalize(mix(n,N,pool*.96));n=normalize(n+vec3(rp.x,0.,rp.y)*.16+vec3(vnoise(vP.xz*2.+uTime*.35)-.5,0.,vnoise(vP.xz*2.+7.-uTime*.3)-.5)*.012*pool);
#endif
  // Snow lies first where nobody walks, and where it is a little colder.
  float white=0.;if(uSnow>.002&&uDry<.5){float g=vnoise(vP.xz*.55+4.)*.44+vnoise(vP.xz*3.1)*.30+vnoise(vP.xz*17.)*.26;float t=1.06-uSnow*1.16;
#ifdef GROUND
    t+=(road*.16+pool*.30)*(1.-uSnow*.6);
#endif
    white=smoothstep(.58,.90,N.y)*smoothstep(t,t+.16,g);float fine=vnoise(vP.xz*46.)*.6+vnoise(vP.xz*110.)*.4;alb=mix(alb,vec3(.66,.70,.77)*(.86+.22*fine),white);ro=mix(ro,.62,white);f0=mix(f0,.03,white);metal*=1.-white;emit*=1.-white*.9;n=normalize(mix(n,N+vec3(fine-.5,0.,vnoise(vP.zx*61.)-.5)*.30*smoothstep(16.,3.,far),white));wrap=mix(wrap,.35,white);
#ifdef GROUND
    film*=1.-white;pool*=1.-white;
#endif
  }
  // Where the surface turns faster than the picture can follow, a highlight is spread out, not sprinkled.
  {vec3 a=dFdx(n),b=dFdy(n);float q=ro*ro;ro=sqrt(sqrt(q*q+min(.16,.30*(dot(a,a)+dot(b,b)))));}
  vec3 D=vec3(0.),S=vec3(0.);cityLight(vP,n,V,ro,wrap,LIT,D,S);
  vec3 amb=mix(uGlow*.55,uSky*.8+uGlow*.35,n.y*.5+.5)*ao;
  float nv=max(dot(n,V),0.),fr=f0+(1.-f0)*pow(max(1.-nv,0.),5.)*(1.-ro*.85);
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
    float fg=.028+.972*pow(clamp(1.-dot(N,V),0.,1.),4.2);col=col*(1.-fg*film)+a/sum*fg*mix(.70*film,1.,pool);col+=S*mix(.35,.10,pool)*fg*8.*.10;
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
export function makeStuff(surfaces,lamps,{signs=null,show=null,lite=false,dry=false,bake=null}={}){
  const u={
    uStone:{value:surfaces.colour},uRelief:{value:surfaces.relief},uSigns:{value:signs},uShow:{value:show?.colour},uShowD:{value:show?.depth},uHome:{value:show?.home},uHomeD:{value:show?.homeDepth},uShut:{value:0},uEnv:{value:null},uEnvOn:{value:0},
    uLights:{value:lamps.tex},uGrid:{value:lamps.grid},uBox:{value:new T.Vector4(lamps.x0,lamps.z0,1/lamps.cell,0)},uCells:{value:new T.Vector2(lamps.w,lamps.h)},uDim:{value:1},uTick:{value:0},
    uEye:{value:new T.Vector3()},uSky:{value:new T.Color(.020,.025,.038)},uGlow:{value:new T.Color(.060,.050,.042)},uHaze:{value:new T.Color(.034,.033,.037)},uTime:{value:0},uFog:{value:.0052},uOwn:{value:0},uParty:{value:0},uSnow:{value:0},uDance:{value:new T.Vector3()},uDry:{value:dry?1:0},
    uKey:{value:new T.Vector4(0,0,0,0)},uKeyC:{value:new T.Color(1,.84,.66)},uRise:{value:1},uFrom:{value:new T.Vector2()},uFlip:{value:0},uWind:{value:new T.Vector3(.6,0,.4)},
    uWell:{value:[0,1,2].map(()=>new T.Vector4(1e5,1e5,0,0))},uWellN:{value:[0,1,2].map(()=>new T.Vector4(0,1,0,0))},uMirror:{value:null},uGutter:{value:null},uGut:{value:new T.Vector4()},uMirrorOn:{value:0},uScreen:{value:new T.Vector2(1,1)},uPuddle:{value:0}
  };
  // A phone gets light that was worked out beforehand, and one program for each kind of surface.
  if(bake){
    Object.assign(u,bake.u,{uNoise:{value:noiseSheet()},uStreak:{value:null},uRings:{value:Array.from({length:pocket_.RINGS},()=>new T.Vector4())}});
    const make=(defines={},own=null,opts={},frag=pocket_.walls)=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vertex,fragmentShader:frag,uniforms:own?{...u,...own}:u,defines:{FIELD:1,...defines},...opts}),city=make(),thin=make({DOUBLE:1},null,{side:T.DoubleSide});
    return {u,lamps,field:true,bake,city,thin,panes:make({},null,{},pocket_.panes),signs:make({SIGNS:1}),ground:make({},null,{},pocket_.ground),tree:make({SWAY:1}),own:({GROUND,...defines}={},own,opts)=>make(defines,own,opts,GROUND?pocket_.ground:pocket_.walls),mirrored:city,mirroredThin:thin};
  }
  const make=(defines={},own=null,opts={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vertex,fragmentShader:fragment,uniforms:own?{...u,...own}:u,defines:{LIT:lite?1:3,ROOM:lite?5:9,SHOP:lite?7:14,...defines},...opts});
  return {u,lamps,city:make(),ground:make({GROUND:1}),thin:make({DOUBLE:1},null,{side:T.DoubleSide}),tree:make({SWAY:1}),own:(defines,own,opts)=>make(defines,own,opts),
    // Cheaper light for the picture upside down.
    mirrored:make({LIT:1,ROOM:0,SHOP:0},{uOwn:{value:0}}),mirroredThin:make({LIT:1,DOUBLE:1},null,{side:T.DoubleSide})};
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
  float up=n.y*.5+.5,nv=max(dot(n,V),0.),rim=pow(max(1.-nv,0.),3.);
  // Light that goes in at the ear comes out red.
  if(uWhat>.5&&uWhat<1.5||uWhat>4.5){float l=dot(D,vec3(.33));D=mix(vec3(l),D,.78)*vec3(1.02,.99,.97);}
  vec3 amb=mix(uGlow*.75,uSky*.9+uGlow*.5,up)*ao;float fr=f0+(1.-f0)*pow(max(1.-nv,0.),5.)*(1.-ro*.8);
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
    const m=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:bodyVertex,fragmentShader:bodyFragment,side:T.DoubleSide,defines:{LIT:lite?1:2,...(stuff.field?{FIELD:1}:{})},uniforms:{...shared,uSkin:{value:skin},uForm:{value:skin?.userData?.form||null},uWhat:{value:what},uWeave:{value:weave},uShade:{value:shade||new T.Color(1,1,1)},uOwn:keep,uDamp:{value:.5}}});m.userData.lit=true;cache.set(id,m);return m;
  };
}

// Cloth is put on a body that moves. It gathers inside the elbow, pulls from
// the armpit, falls in flutes below the waist and stacks at the knee. The same
// sum moves the corners of the cloth and turns the light on it. x: height in
// metres, y: how much of it is missing, which is how deep it lies.
const drapeGLSL=`
uniform vec3 uArmA,uArmB,uArmC;uniform vec4 uFlex,uLegs;uniform float uHem,uTwist,uStiff;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
#if defined(FINE)||defined(FACE)
// Rounded tops with a crease between them, and here and there a pinched ridge.
float rid(vec3 p){float a=1.-abs(2.*n3(p)-1.),b=1.-abs(2.*n3(p*1.9+3.1)-1.);return .62*(1.-a*a*a)+.38*b*b;}
void lay(inout vec2 o,float amp,float k){o.x+=amp*k;o.y+=amp*(1.-k);}
vec2 drape(vec3 p){
  float sd=p.x<0.?0.:1.,s2=sd*17.;vec2 o=vec2(0.);vec3 q=vec3(abs(p.x),p.y,p.z),ab=uArmB-uArmA,bc=uArmC-uArmB;float lab=length(ab),lbc=length(bc),t1=clamp(dot(q-uArmA,ab)/(lab*lab),0.,1.),t2=clamp(dot(q-uArmB,bc)/(lbc*lbc),0.,1.25);
  vec3 r1=q-uArmA-ab*t1,r2=q-uArmB-bc*t2;bool low=dot(r2,r2)<dot(r1,r1);vec3 r=low?r2:r1;float d=length(r),s=low?t2*lbc:-(1.-t1)*lab,arm=smoothstep(.100,.072,d)*smoothstep(-.005,.040,q.x-uArmA.x+.055);
  float an=atan(r.z,r.x),bend=sd<.5?uFlex.x:uFlex.y,lift=sd<.5?uFlex.z:uFlex.w,top=smoothstep(uArmA.y+.05,uArmA.y-.045,q.y);
  // The sleeve: crosswise round the elbow, lengthwise and lazy elsewhere.
  float elbow=exp(-s*s/.0072),in_=.5+.5*cos(an-1.3),cuff=smoothstep(lbc*.45,lbc*.85,s);
  if(arm>.01){lay(o,arm*top*(.0028+.0105*bend*in_)*elbow,rid(vec3(s*23.+.8*sin(an+1.),an*.7+s2,2.)));
    lay(o,arm*top*.0060*(1.-elbow*.75),rid(vec3(s*5.0+an*.25,an*.95+s2+s*3.,7.)));
    lay(o,arm*.0048*cuff,rid(vec3(s*24.+.6*sin(an*2.),an*.6+s2,11.)));}
  // The chest and the back: from the armpit, and across when the body turns.
  float body=1.-arm,up=smoothstep(.94,1.10,q.y)*top;
  if(body*up>.01){vec2 c=vec2(uArmA.x-.012-q.x,q.y-uArmA.y+.095);float cr=length(c);
    lay(o,body*up*(.0036+.0085*lift)*exp(-cr*cr/.022)*smoothstep(.012,.055,cr),rid(vec3((c.y*.86-c.x*.5)*23.+2.*n3(vec3(q.xy*12.,2.)),(c.x*.86+c.y*.5)*4.5,4.+s2+sign(p.z))));
    lay(o,body*up*.0046*(1.+1.5*abs(uTwist)),rid(vec3(p.x*5.5+p.y*(6.+9.*uTwist),p.y*3.8-p.x*2.,p.z*4.+9.)));}
  float ta=atan(p.x,p.z),waist=exp(-pow((q.y-.985)/.055,2.));if(waist>.02)lay(o,body*waist*.0050,rid(vec3(ta*1.6,q.y*21.+sin(ta*3.)*.6,5.)));
  // Below the waist: a coat or a skirt hangs, trousers break.
  float coat=step(uHem+.001,q.y)*smoothstep(.97,.82,q.y);if(coat>.01)lay(o,body*coat*smoothstep(.99,uHem,q.y)*.0165,(.72*pow(.5+.5*sin(ta*9.+2.4*n3(vec3(ta*1.5,q.y*2.4,1.))+sin(ta*2.)*1.4),1.5)+.28)*(.45+.55*n3(vec3(ta*2.2,q.y*1.6,8.))));
  if(q.y<uHem){float k=sd<.5?uLegs.x:uLegs.y,hp=sd<.5?uLegs.z:uLegs.w,ky=q.y-.475,la=atan(p.z,q.x-.10),kn=exp(-ky*ky/.007);
    lay(o,(.0030+.0090*k*(.5-.5*sin(la)))*kn,rid(vec3(q.y*22.,la*.7+s2,3.)));lay(o,.0052,rid(vec3(q.y*4.0,la*1.0+s2,6.)));lay(o,.0090*smoothstep(.27,.09,q.y),rid(vec3(q.y*19.+sin(la+s2)*.8,la*.6+s2,12.)));lay(o,(.0022+.0090*hp)*smoothstep(.68,.86,q.y),rid(vec3(q.y*17.-q.x*15.,la*.7+s2,15.)));}
  return o*uStiff;
}
#endif
`;
// ——— Real people ———
// Everything a person is made of in one go, told apart by a mark on every
// corner: 0 skin, 1 cloth, 2 hair, 3 leather, 4 metal, 5 eye, 6 mouth.
const fleshVertex=`
in vec4 tint,mark;out vec3 vP,vN,vR,vO;out vec4 vC;out vec2 vUv;flat out float vK;out float vDeep;uniform vec2 uToe;uniform vec4 uTail;uniform float uNear,uTime;
${drapeGLSL}
#include <skinning_pars_vertex>
void main(){vUv=uv;vC=tint;vK=mark.x;vR=position;vO=normal;vDeep=0.;vec3 at=position,up=normal;
  // Leather bends where the toes do.
  if(mark.x>2.5&&mark.x<3.5&&position.y<.14){float b=(position.x<0.?uToe.x:uToe.y)*smoothstep(.092,.142,position.z),s=sin(-b),c=cos(-b);vec2 q=vec2(at.z-.118,at.y+.0235);at.z=.118+q.x*c+q.y*s;at.y=-.0235+q.y*c-q.x*s;up=vec3(normal.x,normal.y*c-normal.z*s,normal.z*c+normal.y*s);}
  if(mark.x>1.5&&mark.x<2.5){if(mark.y>0.)vK=2.25;else if(mark.z>0.){vK=1.62+.26*mark.z/255.;vDeep=mark.w/255.;}}
  if(mark.x>.5&&mark.x<1.5){
    // The ends of a scarf have a life of their own.
    if(mark.y>0.){vK=1.25;if(mark.z>0.){float w=mark.z/255.,l=mark.w/255.*.45;vec2 o=uTail.xy*w*w+vec2(.012,.016)*w*uTail.z*vec2(sin(uTime*5.3-l*16.),sin(uTime*6.7-l*19.+1.));at.xz+=o;at.y+=min(.06,dot(o,o)/max(.05,2.*l));up=normalize(up+vec3(-o.x*1.2,0.,-o.y*1.2)*step(0.,w));}}
#if defined(FINE)||defined(FACE)
    else if(uNear>.01&&position.y<uArmA.y+.05){
      vec2 o=drape(position);vec3 t1=normalize(abs(normal.y)<.9?cross(normal,vec3(0.,1.,0.)):cross(normal,vec3(1.,0.,0.))),t2=cross(normal,t1);const float e=.0055;
      float g1=(drape(position+t1*e).x-o.x)/e,g2=(drape(position+t2*e).x-o.x)/e;float calm=1.-mark.z/255.;up=normalize(normal-(t1*g1+t2*g2)*uNear*calm);at+=normal*((o.x-o.y)*.5*calm-.003*(1.-calm))*uNear;vDeep=clamp(o.y/.0125,0.,1.)*uNear;}
#endif
  }
  mat4 m=skinWeight.x*getBoneMatrix(skinIndex.x)+skinWeight.y*getBoneMatrix(skinIndex.y)+skinWeight.z*getBoneMatrix(skinIndex.z)+skinWeight.w*getBoneMatrix(skinIndex.w);
  vec4 w=m*vec4(at,1.);w/=max(w.w,1e-4);vP=w.xyz;vN=normalize(mat3(m)*up);gl_Position=projectionMatrix*viewMatrix*w;}`;
const fleshFragment=`
precision highp float;precision highp int;precision highp sampler2DArray;
in vec3 vP,vN,vR,vO;in vec4 vC;in vec2 vUv;flat in float vK;in float vDeep;out vec4 pc_fragColor;
uniform sampler2DArray uStone,uRelief;uniform sampler2D uMap,uForm;uniform samplerCube uEnv;
uniform vec3 uEye,uSky,uGlow,uHaze,uKeyC;uniform vec4 uKey,uHair;uniform float uTime,uFog,uEnvOn,uOwn,uWet,uTailor,uCape;uniform vec4 uFold,uFace;uniform vec3 uGaze,uLips;uniform float uLash;
${lightGLSL}
vec3 env(vec3 r,float ro){return uEnvOn>.5?textureLod(uEnv,r,ro*5.5).rgb:mix(uGlow,uSky,smoothstep(-.05,.75,r.y));}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
${drapeGLSL}
float furrow(float d,float w){return exp(-d*d/(w*w));}
#if HAIR==2
float strokes(vec2 p,float a,float w,float l,float s){vec2 d=vec2(cos(a),sin(a));float c=dot(p,vec2(-d.y,d.x))/w,id=floor(c),u=dot(p,d)/l+h2(vec2(id,s))*13.,n=floor(u),f=u-n,r=h2(vec2(id+n*7.,s+3.));float x=abs(c-id-.5+(r-.5)*.42+(f-.4)*(r-.5)*.9);return smoothstep(.40,.12,x)*smoothstep(0.,.10,f)*smoothstep(1.,.45,f)*step(.14,r);}
#endif
// Forehead, between the brows, round the eyes, from nose to mouth, under the
// eye. x: how deep, y: how much light it loses.
vec2 folds(vec3 p,float px){
  float ax=abs(p.x),y=p.y-uFace.x,old=smoothstep(.30,.95,uFace.w),d=0.,w=max(.00065,px*.8),wob=(n3(p*90.)-.5)*.0030+(n3(p*260.)-.5)*.0009;
  float f=y-.026+ax*ax*4.+wob,k=f/.0088,near=(fract(k)-.5)*.0088;d+=furrow(near,w*1.25)*smoothstep(-.0035,.001,f)*smoothstep(.034,.024,f)*smoothstep(.046,.026,ax)*(uFold.x*mix(.50,1.,old)+old*.42)*(.65+.35*sin(floor(k)*2.4+1.));
  d+=furrow(ax-.0068-.10*(y-.010)+wob*.4,w)*smoothstep(-.002,.004,y)*smoothstep(.026,.017,y)*(uFold.y*mix(.55,1.,old)+old*.30);
  vec2 c=vec2(ax-uFace.z-.0165,y+.0005);float r=length(c),a=atan(c.y,max(c.x,1e-5));float ray=(fract((a+.75)/.42)-.5)*.42*r;d+=step(0.,c.x)*furrow(ray+wob*.35,w*.9)*smoothstep(.0025,.006,r)*smoothstep(.020,.010,r)*smoothstep(1.0,.75,abs(a))*(uFold.w*mix(.16,.75,old)+old*.34);
  float nl=ax-(.0128+(-.0265-y)*.66)+wob*.5;d+=furrow(nl,w*1.9+.0011)*smoothstep(-.056,-.044,y)*smoothstep(-.0235,-.029,y)*(uFold.z*mix(.42,.80,old)+old*.42);
  vec2 e=vec2(ax-uFace.z,y+.0012);float bag=length(e*vec2(.62,1.))-.0122;d+=furrow(bag+wob*.3,w*1.3)*step(e.y,-.004)*smoothstep(.017,.008,abs(e.x))*(uFold.w*mix(.16,.42,old)+old*.50);
  return vec2(d,min(1.,d));
}
// A frame of reference on the cloth, from how the picture runs over it.
mat2x3 along(vec3 N,vec2 uv){vec3 a=dFdx(vP),b=dFdy(vP);vec2 c=dFdx(uv),d=dFdy(uv);vec3 p=cross(b,N),q=cross(N,a),T=p*c.x+q*d.x,B=p*c.y+q*d.y;float iv=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-14));return mat2x3(T*iv,B*iv);}
void main(){
  vec4 tex=texture(uMap,vUv);float K=floor(vK+.5);
#if HAIR>0
  bool brow=vK>2.1&&vK<2.4,tash=vK>1.6&&vK<1.9;
#endif
#if HAIR==1
#ifdef SOFT
  if(brow||tash)discard;
#endif
  if(K>1.5&&K<2.5&&tex.a<(brow?.34:.52))discard;
  if(!brow&&K>1.5&&K<2.5&&abs(vR.y-uFace.x)<.0105&&vR.z>uFace.y-.004&&abs(abs(vR.x)-uFace.z)<.022&&tex.a<mix(.84,.66,uLash))discard;
#elif HAIR==2
  float browA=0.;
  if(brow){
    // Hair by hair: nearly upright by the nose, lying down towards the temple.
    vec2 p=vec2(abs(vR.x),vR.y);float mask=textureLod(uMap,vUv,2.6).a,t=clamp((p.x-.009)/.042,0.,1.),px=length(fwidth(vR))*.7,k=0.;
    k=max(k,strokes(p,1.22,.00050,.0062,3.)*smoothstep(.40,.10,t));k=max(k,strokes(p,.72,.00046,.0074,11.)*smoothstep(.0,.16,t)*smoothstep(.74,.40,t));k=max(k,strokes(p,.30,.00046,.0080,23.)*smoothstep(.24,.48,t));k=max(k,strokes(p,.02,.00050,.0078,37.)*smoothstep(.46,.72,t));k=max(k,strokes(p+.0031,.52,.00062,.0066,51.)*.8);
    k=mix(k,.58,smoothstep(.00030,.00085,px));browA=clamp(smoothstep(.10,.62,mask)*(k*1.15+smoothstep(.45,.95,mask)*.34),0.,.94)*smoothstep(0.,.10,t+.03);if(browA<.02)discard;
  }else if(tash){
    // Six hairs to a ribbon, none of them as long as the next.
    float s=(vK-1.62)/.26,t=vC.a,k=0.,w=fwidth(vDeep);for(int i=0;i<6;i++){float r=h2(vec2(s*91.,float(i)*3.7)),c=(float(i)+.5)/6.+.08*(r-.5)+.05*sin(t*3.+r*9.),l=.55+.45*r;k=max(k,smoothstep(.090+w*.5,.035,abs(vDeep-c))*smoothstep(l,l-.35,t)*(.75+.25*r));}
    browA=mix(k,.62*smoothstep(1.,.5,t),smoothstep(.20,.55,w))*smoothstep(0.,.07,t+.02)*.96;if(browA<.02)discard;
  }else if(tex.a>.56||tex.a<.04)discard;
#endif
  // Shoulders and upper arms are under the cape, whatever the arms are doing.
  if(uCape>.5&&K>.5&&K<1.5&&(uCape>2.5?vR.x:uCape>1.5?-vR.x:abs(vR.x))>.105&&vR.y>1.088&&tex.g*vC.g*vC.g>tex.b*vC.b*vC.b*.7)discard;
  vec3 N=normalize(vN),V=uEye-vP;float far=length(V);V/=far;bool back=!gl_FrontFacing;if(back)N=-N;
  vec3 alb=tex.rgb*vC.rgb*vC.rgb,n=N;float ao=vC.a,ro=.86,wrap=.20,f0=.04,gloss=.2,nap=0.,metal=0.;
  mat2x3 F=along(N,vUv);vec3 r=texture(uForm,vUv).xyz*2.-1.;r.y=-r.y;
  bool skin=K<.5;
  if(skin){n=normalize(N+(F[0]*r.x+F[1]*r.y)*1.15);float l=dot(alb,vec3(.33));ro=mix(.56,.40,smoothstep(.02,.35,l));ro+=.10*(n3(vR*1150.)-.5);wrap=.10;gloss=.95;f0=.030;
    // Dark skin is brown, not red, and it is never one colour all over.
    float lk=dot(alb,vec3(.3,.55,.15));alb=mix(vec3(lk)*vec3(1.05,.98,.92),alb,mix(.72,.96,smoothstep(.02,.20,lk)));
#if defined(FINE)||defined(FACE)
    if(far<3.2&&vR.y>uFace.x-.085&&vO.z>-.15){
      float px=length(fwidth(vR))*.7,close=smoothstep(3.2,1.6,far),H=0.,front=smoothstep(.05,.35,vO.z);vec2 w=folds(vR,px)*close*front*smoothstep(.12,.42,dot(N,V));
      float pore=n3(vR*1500.)*.6+n3(vR*760.)*.4,fine=smoothstep(.00075,.00025,px)*close;H-=w.x*.00062;H-=smoothstep(.55,.85,pore)*.000036*fine;H+=(n3(vR*vec3(330.,420.,330.))-.5)*.000055*close*smoothstep(.0016,.0006,px);
      vec3 sx=dFdx(vP),sy=dFdy(vP),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);vec3 gr=sign(det)*(dFdx(H)*r1+dFdy(H)*r2);vec3 n1=abs(det)*n-gr*1.75;if(dot(n1,n1)>1e-24)n=normalize(n1);
      // It is the last night of December: noses, cheeks and ears know it.
      {vec3 q=vec3(abs(vR.x),vR.y-uFace.x,vR.z-uFace.y);float cold=.9*exp(-dot((q-vec3(.031,-.027,-.006))*vec3(44.,52.,30.),(q-vec3(.031,-.027,-.006))*vec3(44.,52.,30.)))+.8*exp(-dot((q-vec3(0.,-.024,.021))*vec3(75.,80.,60.),(q-vec3(0.,-.024,.021))*vec3(75.,80.,60.)));alb=mix(alb,alb*vec3(1.06,.74,.70),cold*.50*close*smoothstep(.10,.40,lk)*(.7+.6*n3(vR*70.)));}
      // Lips have blood in them.
      float lip=uLips.x>0.?smoothstep(1.15,.55,length(vec2(vR.x/.0165,(vR.y-uLips.x)/uLips.y)))*step(uFace.y-.02,vR.z)*close:0.;alb=mix(alb,alb*vec3(.98,.70,.66),lip*.62);ro-=.08*lip;
      float blotch=n3(vR*62.)*.6+n3(vR*150.)*.4;alb*=1.+(blotch-.5)*.16*close;alb.r*=1.+.10*(n3(vR*38.+7.)-.4)*close;alb*=1.-.30*w.y;ao*=1.-.34*w.y;ro+=.13*(pore-.5)*fine-.05*smoothstep(.55,.8,blotch)*close;
      // The nose and the forehead shine a little more, the cheeks a little less.
      ro-=.03*smoothstep(.016,.004,abs(vR.x))*close;ro=clamp(ro,.22,.8);
    }
#endif
  }
  else if(K<1.5){
    n=normalize(N+(F[0]*r.x+F[1]*r.y)*.95);wrap=.42; // wool lets the light round the corner
    alb*=mix(1.,.70,smoothstep(.42,.86,dot(alb,vec3(.3,.55,.15)))); // and the whitest shirt is not a lamp
#ifdef TAILOR
    vec3 a=abs(vO);vec2 w=a.x>a.y&&a.x>a.z?vR.zy:a.z>a.y?vR.xy:vR.xz;float k=smoothstep(4.5,1.2,far);if(k>0.){w*=15.;vec4 q=texture(uRelief,vec3(w,12.));float th=texture(uStone,vec3(w,12.)).g;mat2x3 G=along(N,w);vec2 g=(q.xy*2.-1.)*k*.42;n=normalize(n+G[0]*g.x+G[1]*g.y);alb*=mix(1.,.62+.95*th,k*.75);}
#endif
    nap=.55;gloss=.16;
    alb*=1.-.22*vDeep*vDeep;ao*=1.-.30*vDeep;
#ifdef TAILOR
    // The coat you came in: seams, a half belt with two horn buttons, a vent,
    // flaps over the pockets, and a scarf that somebody knitted.
    if(uTailor>.5&&far<9.){
      vec3 q=vR;float ax=abs(q.x),H=0.,dark=1.,px=length(fwidth(q))*.6+.0004,arm=smoothstep(.185,.20,ax+.20*max(0.,q.y-1.28));vec3 horn=vec3(0.);float hornK=0.;
      #define SEAM(d) (1.-smoothstep(.0012,.0034+px,abs(d)))
      if(alb.b>alb.r*1.05&&q.y>.56){
        float e=0.,st=0.;
        if(arm<.5){
          if(vO.z<-.05){e=max(e,SEAM(q.x)*step(q.y,1.375)*step(.80,q.y));e=max(e,SEAM(ax-.118-.020*sin((q.y-.60)*3.6)-.05*smoothstep(1.05,1.30,q.y))*step(q.y,1.27)*smoothstep(.72,.90,q.y));e=max(e,SEAM(q.y-1.300+.10*ax*ax*8.)*step(ax,.18));
            float v=smoothstep(.80,.79,q.y);H+=v*.0022*smoothstep(-.002,.003,q.x);dark*=1.-.55*v*(1.-smoothstep(.0,.010,abs(q.x-.002)));
            vec2 b=abs(vec2(q.x,q.y-.985))-vec2(.150,.0235);float d=max(b.x,b.y);H+=.0042*smoothstep(.0015+px,-.0025,d);dark*=1.-.50*smoothstep(.013,.0,d)*step(0.,d)*smoothstep(.01,-.02,q.y-.985);st=max(st,(1.-smoothstep(.0007,.0016+px,abs(d+.0048)))*step(.35,fract((ax+q.y)*170.)));
            float bt=length(vec2(ax-.134,q.y-.985));hornK=max(hornK,smoothstep(.0118+px,.0105,bt));H+=.0035*smoothstep(.012,.009,bt)-.0018*smoothstep(.007,.005,bt);horn=vec3(.050,.026,.014)*(1.+.8*smoothstep(.0085,.011,bt))*(1.-.9*smoothstep(.0014,.0008,abs(length(vec2(abs(ax-.134)-.0022,abs(q.y-.985)-.0022)))));}
          else{vec2 c=vec2(ax-.128,q.y-.815-.16*(ax-.128)),b=abs(c)-vec2(.058,.024);float d=max(b.x,b.y);H+=.0032*smoothstep(.0015+px,-.0025,d);dark*=1.-.55*smoothstep(.012,.0,d)*step(0.,d)*step(c.y,-.018);st=max(st,(1.-smoothstep(.0007,.0016+px,abs(d+.0045)))*step(.35,fract((ax+q.y)*170.)));e=max(e,SEAM(ax-.112-.03*(q.y-.85))*step(.845,q.y)*step(q.y,1.20)*.7);}
        }else{float cu=q.y-.905;e=max(e,SEAM(cu));H+=.0020*smoothstep(.002,-.003,cu);st=max(st,(1.-smoothstep(.0007,.0016+px,abs(cu+.006)))*step(.35,fract((q.x+q.z)*170.)));e=max(e,SEAM(q.z+.018)*step(q.y,1.30));vec2 b=vec2(q.z+.030,q.y-.880);float bt=min(length(b),length(b-vec2(0.,-.026)));if(vO.x*q.x>-.2){hornK=max(hornK,smoothstep(.0085+px,.0075,bt));H+=.003*smoothstep(.0085,.006,bt);horn=vec3(.05,.026,.014);}}
        H-=e*.0026;dark*=1.-.40*e;
        float zig=abs(fract(q.x*36.+q.z*36.)-.5)*2.,w=sin((q.y*520.+zig*7.));alb*=1.+.10*w*smoothstep(.0035,.0008,px);alb=mix(alb,alb*1.7,st*.55);
      }else if(alb.r>alb.b*1.8){
        // Two plain, two purl. Every stitch a little V.
        float a=atan(q.x,q.z+.02)*.085,u=(q.y<1.22?q.x:a)*118.,v=(q.y<1.22?q.y:q.y)*96.;if(q.y>=1.22){float t=u;u=v*1.15;v=t*.9;}float c=fract(u)-.5,k=cos(c*3.1416),leg=sin((v+abs(c)*1.1)*6.2832)*.5+.5,rib=smoothstep(.35,.65,abs(fract(u*.25)-.5)*2.);float fade=smoothstep(.0060,.0012,px);H+=(.0030*k*(.45+.55*leg)+.0022*rib)*fade;dark*=mix(1.,.52+.48*k*(.55+.45*leg),fade);nap=.9;
      }
      vec3 sx=dFdx(vP),sy=dFdy(vP),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);vec3 gr=sign(det)*(dFdx(H)*r1+dFdy(H)*r2);n=normalize(abs(det)*n-gr*1.35);alb=mix(alb*dark,horn,hornK);ro=mix(ro,.22,hornK);gloss=mix(gloss,.9,hornK);
    }
#endif
  }else if(K<2.5){n=normalize(N+(F[0]*r.x+F[1]*r.y)*1.7);ro=mix(.62,.44,uWet);gloss=mix(.10,.34,uWet)*uHair.w;wrap=.35;alb=min(alb,uHair.rgb);if(vK>1.6&&vK<1.9){ao=1.;gloss*=.30;ro=.75;}
    // Short curls gone grey: pepper and salt, but not pixels.
    if(uHair.w<.2&&vK>1.95&&vK<2.05){float g=n3(vR*420.);alb=mix(alb,vec3(.085,.080,.075)*(.55+.9*g),.82);n=normalize(mix(n,N,.5));}
#if HAIR==2
    // A brow is thin: the skin shines through it, and it never shines itself.
    if(brow){alb=alb*1.25+vec3(.010,.006,.004);ro=.8;gloss=.05;n=normalize(mix(n,N,.7));}
#endif
  }
  else if(K<3.5){n=normalize(N+(F[0]*r.x+F[1]*r.y)*.8);ro=.40;gloss=.62;f0=.040;}
  else if(K<4.5){metal=1.;ro=.24;f0=.8;}
  else if(K<5.5){ro=.075;gloss=1.;f0=.038;wrap=.40;alb*=.90;
    // The ball lies deep under the lid: dark above, rose in the corners.
    vec3 q=vec3(abs(vR.x)-uFace.z,vR.y-uFace.x,vR.z-uFace.y)/.0070;float up_=q.y-sin(uGaze.y)*.85,sd=abs(q.x+(vR.x<0.?-1.:1.)*sin(uGaze.x)*.85),wh=smoothstep(.25,.55,dot(alb,vec3(.33)));
    float lid=mix(1.,.42,smoothstep(.12,.72,up_))*mix(1.,.80,smoothstep(-.40,-.80,up_))*mix(1.,.58,smoothstep(.50,1.05,sd));alb*=lid;ao*=mix(1.,lid,.5);alb=mix(alb,alb*vec3(1.02,.84,.80),wh*smoothstep(.30,.95,sd));}
  else{ro=.24;gloss=.7;wrap=.4;if(vR.y>uFace.x-.10){float l=dot(alb,vec3(.33));float t=smoothstep(.20,.42,l)*step(alb.r,alb.b*2.1);alb=mix(alb*.74,vec3(.58,.56,.52),.72*t);ao*=mix(.70,.92,t);}}
  // The inside of a cheek, seen between the lips.
  if(skin&&back&&vR.y>uFace.x-.10){alb=vec3(.055,.012,.010);ro=.5;ao*=.25;}
  {vec3 a=dFdx(n),b=dFdy(n);float q=ro*ro;if(K<4.5)ro=sqrt(sqrt(q*q+min(.16,.30*(dot(a,a)+dot(b,b)))));}
  vec3 D=vec3(0.),S=vec3(0.);
#ifdef FIELD
  float lone=smoothstep(uNearAt.z,uNearAt.z*.55,distance(vP.xz,uNearAt.xy));{vec3 Sf=vec3(0.);cityLight(vP,n,V,ro,wrap,1,D,Sf);D*=mix(1.,.34,lone);S=Sf*(1.-lone);if(lone>0.){vec3 Dn=vec3(0.),Sn=vec3(0.);nearLight(vP,n,V,ro,wrap,Dn,Sn);D+=Dn*.78*lone;S+=Sn*lone;
#ifdef FACE
  if(skin&&far<9.){vec3 E=vec3(0.),Z=vec3(0.);nearLight(vP,normalize(mix(n,N,.75)),V,ro,.40,E,Z);D+=(E-Dn)*.78*lone*vec3(.82,.34,.18);}
#endif
  }}
#else
  cityLight(vP,n,V,ro,wrap,LIT,D,S);
#endif
#ifdef FINE
  // Under the skin red light travels further than blue: shadows get warm edges.
  if(skin&&far<9.){vec3 E=vec3(0.),Z=vec3(0.);cityLight(vP,normalize(mix(n,N,.75)),V,ro,.40,LIT,E,Z);D=vec3(mix(D.r,E.r,.82),mix(D.g,E.g,.34),mix(D.b,E.b,.18));}
#endif
  // Whoever is spoken to stands in a little light of their own.
  if(uKey.w>0.){vec3 L=uKey.xyz-vP;float d2=dot(L,L);if(d2<9.){L*=inversesqrt(d2);float e=uKey.w/(d2+.3)*smoothstep(9.,2.5,d2),nl=dot(n,L);D+=uKeyC*e*clamp((nl+wrap+.12)/1.25,0.,1.);if(nl>0.)S+=uKeyC*e*nl*(skin?.75*pow(max(dot(normalize(mix(n,N,.5)),normalize(L+V)),0.),16.):1.5*pow(max(dot(n,normalize(L+V)),0.),30.));
    // A spark in the eye, and a thin cold edge that lifts them off the night.
    if(K>4.5&&K<5.5)S+=uKeyC*(1.2+2.2*min(1.,uKey.w))*smoothstep(.9935,.9975,dot(N,normalize(L+V)));
    D+=vec3(.30,.42,.66)*min(1.,uKey.w*.7+.25)*pow(1.-max(dot(n,V),0.),2.6)*smoothstep(-.35,.6,n.y+.35*dot(n,normalize(cross(vec3(0.,1.,0.),V))))*(K<1.5?1.9:.8);}}
  if(skin){float l=dot(D,vec3(.33));D=mix(vec3(l),D,.66);if(l>1.5)D*=(1.5+1.5*(1.-exp((1.5-l)*.30)))/l;float sl=dot(S,vec3(.33));if(sl>.5)S*=(.5+(sl-.5)*.30)/sl;}else{float l=dot(D,vec3(.33));if(l>2.2)D*=(2.2+2.0*(1.-exp((2.2-l)*.20)))/l;if(K<1.5)alb=mix(vec3(dot(alb,vec3(.3,.55,.15))),alb,.76);}
  if(K>4.5&&K<5.5&&far<9.){vec3 side=normalize(cross(vec3(0.,1.,0.),V));float dotS=dot(N,normalize(V+side*.34+vec3(0.,.50,0.)));S+=(uGlow*9.+vec3(.25,.22,.18)+D*.35)*smoothstep(.9890,.9960,dotS)*smoothstep(9.,4.,far);}
  float open_=mix(.30,1.,ao),up=n.y*.5+.5,nv=max(dot(n,V),0.),rim=pow(max(1.-nv,0.),3.);D*=open_;S*=open_*open_;
  vec3 amb=mix(uGlow*.75,uSky*.9+uGlow*.5,up)*ao*(1.+1.2*uTailor);float fr=f0+(1.-f0)*pow(max(1.-nv,0.),5.)*(1.-ro*.8);if(K>1.5&&K<2.5)fr=min(fr,.07);
  vec3 col=alb*(1.-metal)*(D*.318+amb)+(S*.6+min(env(reflect(-V,n),ro),vec3(metal>.5?20.:1.2))*(1.-ro*.7)*ao)*mix(vec3(fr*gloss),alb*f0,metal);
  col+=nap*rim*(D*.085+amb*.8)*(.20+alb);
  if(K>1.5&&K<2.5)col+=alb*rim*D*.10;
  // A fine drizzle has settled on the shoulders and in the hair.
  col+=uWet*.45*smoothstep(.55,.95,n.y)*(S*.05+amb*.35)*(skin?0.:1.);
  float a_=1.;
#if HAIR==2
  a_=brow||tash?browA:smoothstep(.04,.56,tex.a);if(!brow&&!tash&&abs(vR.y-uFace.x)<.0105&&vR.z>uFace.y-.004&&abs(abs(vR.x)-uFace.z)<.022)a_*=uLash;
#endif
  col=mix(col,uHaze,1.-exp(-far*uFog));
#if HAIR==2
  pc_fragColor=vec4(col*a_,a_);
#else
  pc_fragColor=vec4(col,skin||K>4.5?max(uOwn,.5):uOwn);
#endif
}`;
export function makeSkins(stuff,{lite=false}={}){
  const u=stuff.u,make=(own,mode,fine,face=false,more={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:fleshVertex,fragmentShader:fleshFragment,side:T.DoubleSide,defines:{LIT:lite?1:fine?3:face?2:1,...(stuff.field?{FIELD:1}:{}),HAIR:mode,...(fine?{FINE:1,TAILOR:1}:face?{FACE:1}:{}),...more},uniforms:{...u,...(stuff.field?{uFoff:{value:.10}}:{}),...own},
    ...(mode===2?{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}:{})});
  let pane=null;
  return {u,fine:(own,mode)=>make(own,mode,true,false,{SOFT:1}),near:(own,mode,dear)=>make(own,mode,false,true,dear?{SOFT:1,TAILOR:1}:{SOFT:1}),plain:(own,mode)=>make(own,mode,false),
    // Two thin panes that catch the lamps and nothing else.
    glass:()=>pane??=new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,side:T.DoubleSide,defines:{LIT:lite?1:3,...(stuff.field?{FIELD:1}:{})},blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:u,
      vertexShader:'out vec3 vP,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:`precision highp float;precision highp int;in vec3 vP,vN;out vec4 pc_fragColor;uniform samplerCube uEnv;uniform vec3 uEye,uSky,uGlow;uniform float uEnvOn;${lightGLSL}void main(){vec3 V=normalize(uEye-vP),n=normalize(vN);if(dot(n,V)<0.)n=-n;vec3 D=vec3(0.),S=vec3(0.);cityLight(vP,n,V,.10,0.,LIT,D,S);float fr=.04+.96*pow(clamp(1.-dot(n,V),0.,1.),5.);vec3 e=uEnvOn>.5?textureLod(uEnv,reflect(-V,n),.6).rgb:uSky;pc_fragColor=vec4((min(S,vec3(30.))*.5+e)*fr*.8,0.);}`})};
}
