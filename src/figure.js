import {makeTailor} from './tailor.js';
import {portrait,comb} from './visage.js';
import {face,eyes as sitterEyes} from './likeness.js';
import * as T from 'three';
import {filaments,givernyPalette,touches,bonnet} from './brushwork.js';
import {makeGait} from './gait.js';
import {makeDemarche} from './demarche.js';
import {strokeSheet} from './pastose.js';
import {Strip,weave,makeWearer} from './scarf.js';
import {Robe} from './robe.js';
import {makePerformance,spring,drift,poses} from './performance.js';
const smoothstep=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const {sin,cos,min,max,abs,sqrt,PI,exp}=Math, TAU=2*PI;
const v = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const mix=(a,b,t)=>a+(b-a)*t, sat=x=>min(1,max(0,x));
const V=0x2d3b51, W=0x52667c, N=0x111824, gold=0xe6a24d, leather=0xb56735;
const skin=0xeab28c, shadow=0xb86950, hair=0x39211e, highlight=0xb36a37;
const clrs=new Map();
function rgb(x){if(!clrs.has(x))clrs.set(x,new T.Color(x));return clrs.get(x)}

// The same locally woven coordinates are carried from the museum to the valley.
// Only the pigments change. No camera-space texture slides over the moving cloth.
const swatches=new Map();
// A pair of overlapping loops per stitch. Yarn lives in garment UV
// coordinates so the v's stretch with the scarf on a windy turn.
function knit(g,rand){
  g.fillStyle='#b8b2bc';g.fillRect(0,0,512,512);
  for(let j=29;j>=-1;j--)for(let i=-1;i<=16;i++){
    const x=i*32,y=j*18.28571;
    for(let k of [-1,1]){
      const lay=(bias,w,c)=>{
        g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x+k*(4+bias),y+9);
        g.bezierCurveTo(x+k*(4+bias),y+6,x+k*(12+bias),y,x+k*(11+bias),y-8);
        g.stroke();
      };
      lay(1.5,14,'#745666');lay(0,11,'#b09da9');lay(-1.3,8.5,'#ead9d8');
      lay(-2.2,2.4,'#fffaee');lay(1,1.1,'#ada3aa');lay(2.4,1,'#fef5d6');
      g.strokeStyle='#fff4d05a';g.lineWidth=.74;
      g.beginPath();g.moveTo(x+k*7,y+6);g.lineTo(x+k*(12+rand()*5),y-6-rand()*8);g.stroke();
    }
  }
}
function swatch(painted){
  if(typeof document==='undefined')return null;
  if(swatches.has(painted))return swatches.get(painted);
  const c=document.createElement('canvas'),size=512;
  c.width=c.height=size;const g=c.getContext('2d');
  let s=413807;
  const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  g.fillStyle=painted?'#c3c6d0':'#eef0ee';g.fillRect(0,0,size,size);
  g.lineCap='round';
  if(painted===6)knit(g,rand);
  else if(!painted){
    for(let i=0;i<128;i++){
      const n=i*4;
      for(let j=0;j<2;j++){
        g.strokeStyle=j?'rgba(246,236,215,.6)':'rgba(59,38,43,.12)';
        g.lineWidth=j?1.5:2;
        g.beginPath();g.moveTo(n+j,0);g.lineTo(n+j,512);
        g.moveTo(0,n+j);g.lineTo(512,n+j);g.stroke();
      }
    }
    // Offset successive ribs of the twill by one weft. Larger patches
    // of uneven, raised nap read in lower mip levels of the woven cloth.
    for(let i=0;i<64;i++){
      const n=i*8;
      for(let j=0;j<2;j++){
        g.strokeStyle=j?'#fff5d85c':'#26253437';g.lineWidth=j?1.5:2.1;
        g.beginPath();g.moveTo(n+j*2,0);g.lineTo(n-512+j*2,512);
        g.moveTo(n+512+j*2,0);g.lineTo(n+j*2,512);g.stroke();
      }
    }
    for(let i=0;i<4700;i++){
      const x=rand()*512,y=rand()*512;
      g.strokeStyle=i%3?'#1e213411':'#fff9e385';g.lineWidth=.2+.65*rand();
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+2,y-2,x+rand()*12-4,y+1+rand()*9);g.stroke()
    }
  }else if(painted===2||painted==='portrait'){
    filaments(g,rand);
    g.fillStyle=painted==='portrait'?'#fff6e8ac':'#f0ecd531';g.fillRect(0,0,size,size);
  }else{
    // Wet paint leaves a local shadow, a slab of pigment, and a broken edge
    // of raised filaments. Let a few stray hairs run past the end of the dab.
    // The amber/blue split also carries the pigment loading into the shader.
    const ivory=['#adbeee','#f5e489','#b1eff3','#6d94d3','#bbc8ee','#e8dabe','#cdcbe7','#f4e3ba'];
    for(let i=0;i<1390;i++){
      const x=rand()*512,y=rand()*512,w=4+rand()**2*14,h=12+rand()**1.5*78;
      const arc=9*sin(2*TAU*x/512+1.6*sin(TAU*y/512))+4*rand()-2;
      const curl=11*cos(TAU*x/512-1.6*sin(TAU*y/512));
      const ink=ivory[Math.floor(rand()*ivory.length)];
      const marks=[[-.09,0,1.18,'#142555bd',1],[0,0,.96,ink,.96]];
      for(let j=0;j<9;j++){
        const side=rand()-.5,k=rand(),t=.26*rand();
        const c=j===0?'#344577cc':j===1?'#fffbd9f2':k>.78?'#ffe87d90':k>.42?'#222b6980':'#ffffffe0';
        marks.push([j===0?-.41:j===1?.36:side,t,(j<2?.1:.016+rand()*.096),c,min(1.09,t+.25+rand()*.78)])
      }
      for(const dx of x<32?[0,512]:x>480?[0,-512]:[0])for(const dy of y+h*1.1>506?[0,-512]:[0]){
        const stroke=(k,t,thick,color,end)=>{
          g.beginPath();g.strokeStyle=color;g.lineWidth=max(.46,w*thick);
          for(let j=0;j<=5;j++){
            const f=t+(end-t)*j/5;
            const X=x+dx+curl*f+sin(PI*f)*arc+(.3*sin(13*f+4*k)+w*k)*(.71+.31*sin(3*f));
            const Y=y+dy+h*f+3*k;
            if(!j)g.moveTo(X,Y);else g.lineTo(X,Y)
          }
          g.stroke()
        };
        for(const m of marks)stroke(...m)
      }
    }
  }
  const m=new T.CanvasTexture(c);m.wrapS=m.wrapT=T.RepeatWrapping;
  m.anisotropy=4;m.repeat.set(painted?1.5:1.9,painted?1.5:1.9);
  if(painted===6)m.repeat.set(3.36,1.56);
  // A scalar modulation of the garment's linear base colour.
  swatches.set(painted,m);return m
}
// Three layers of touches in the coordinates of the garment.
const touchesOnCloth=`
float tHash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float clothTouches(vec2 uv,out float body,out float fall,out float split,out float own){
 body=.35;fall=0.;split=0.;own=.35;float held=0.;
 vec2 gx=dFdx(uv),gy=dFdy(uv);
 for(int i=0;i<3;i++){
  float n=float(i);vec2 size=i==0?vec2(.052,.150):i==1?vec2(.044,.120):vec2(.030,.095);
  vec2 p=uv+vec2(.017*sin(uv.y*21.+n*2.),.0)+vec2(n*.0231,n*.0613);
  float col=floor(p.x/size.x),shift=tHash(vec2(col,n+3.))*size.y;float row=floor((p.y+shift)/size.y);
  vec4 h=vec4(tHash(vec2(col,row+n*31.)),tHash(vec2(col+17.,row+n*53.)),tHash(vec2(col+41.,row+n*11.)),tHash(vec2(col+73.,row+n*7.)));
  if(i==2&&h.w>.62)continue;
  float v=(p.y+shift)/size.y-row,u=(p.x/size.x-col)*2.-1.;u=(u+(h.x-.5)*.3+(v-.5)*(h.y-.5)*.8)/(.90+.25*h.z);
  if(abs(u)>1.)continue;
  float k=h.z*15.999;vec2 q=vec2((floor(mod(k,2.))+.012+.976*(1.-v))*.5,(floor(k*.5)+.5+.47*u)*.125),e=vec2(.5/size.y,.12/size.x);
  vec4 s=textureGrad(uSheet,q,gx.yx*e,gy.yx*e);
  if(s.a<.42)continue;
  held=1.;body=s.r;fall=s.b*2.-1.;split=s.g;own=h.w*(i==2?1.6:1.);if(i==2)own=.72+.45*h.w;
 }
 return held;
}
`;
function oil(value=0){
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:swatch(value>.49)});
  m.userData.oil={value};
  m.userData.artist={value:0};
  m.userData.skin={value:0};
  m.userData.sway={value:new T.Vector4()};
  m.onBeforeCompile=shader=>{
    shader.uniforms.uFresco=m.userData.oil;
    shader.uniforms.uArtist=m.userData.artist;
    shader.uniforms.uBare=m.userData.skin;
    shader.uniforms.uSway=m.userData.sway;shader.uniforms.uSheet={value:strokeSheet()};
    shader.vertexShader='uniform vec4 uSway; attribute float sway; attribute vec3 strand; varying vec3 vStrand; attribute float glazeWeight; varying float underpaint; varying vec2 clothUV;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvStrand=normalMatrix*strand; clothUV=uv; underpaint=glazeWeight;').replace('#include <begin_vertex>',`#include <begin_vertex>
      // Tips travel further than roots and neighbouring locks part company.
      if(sway>0.){
        float own=sin(uv.x*3.7+position.x*31.);
        float beat=sin(uSway.w-position.y*13.+own*1.4);
        transformed+=uSway.xyz*sway*(1.+.38*own)+vec3(.0042,.0016,.0034)*beat*sway;
      }`);
    shader.fragmentShader=`
      float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        vec4 h=fract(sin(vec4(dot(i,vec2(41.3,289.1)),dot(i+vec2(1,0),vec2(41.3,289.1)),dot(i+vec2(0,1),vec2(41.3,289.1)),dot(i+1.,vec2(41.3,289.1))))*4758.547);
        return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
      `+'varying vec3 vStrand; varying float underpaint; varying vec2 clothUV; uniform float uFresco, uArtist, uBare; uniform sampler2D uSheet;\n'+touchesOnCloth+shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      // Creases, twill and pores tilt the surface before the lights are read.
      if(uArtist<.5){
        float hairy=uBare*step(.75,underpaint),flat0=uBare*step(.3,underpaint)*(1.-hairy);
        float near=1.-smoothstep(.002,.011,max(fwidth(clothUV.x),fwidth(clothUV.y)));
        vec2 w=vec2(clothUV.x*13.+clothUV.y*5.,clothUV.y*21.-clothUV.x*4.);
        float cloth=.0052*grain(w)+.0021*grain(w*2.7+9.)+near*.00006*sin((clothUV.x+clothUV.y)*980.);
        float skinny=near*(.00022*grain(clothUV*620.)+.0002*grain(clothUV*1300.));
        float strands=(1.-smoothstep(.02,.11,fwidth(clothUV.x)))*.0006*grain(vec2(clothUV.x*46.,clothUV.y*9.))+(1.-smoothstep(.01,.04,fwidth(clothUV.x)))*.00025*grain(vec2(clothUV.x*120.,clothUV.y*14.));
        float h=mix(mix(cloth,skinny,uBare),strands,hairy)*(1.-flat0);
        vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),rx=cross(py,normal),ry=cross(normal,px);
        float det=dot(px,rx);
        vec3 bent=abs(det)*normal-sign(det)*(dFdx(h)*rx+dFdy(h)*ry);
        if(dot(bent,bent)>1e-16)normal=normalize(bent);
      }`).replace('#include <opaque_fragment>',`
      vec3 paint=diffuseColor.rgb;
      vec3 eye=normalize(vViewPosition);
      float rim=clamp(1.0-abs(dot(normal,eye)),0.,1.);
      float edge=rim*rim;
      vec3 windowDir=normalize(mat3(viewMatrix)*vec3(-.79,.65,-.43));
      float sunEdge=clamp(dot(normal,windowDir),0.,1.);
      float warm=smoothstep(.02,.18,paint.r-paint.b);
      float indigo=smoothstep(.002,.045,paint.b-paint.r);
      float wool=warm*(1.-smoothstep(.015,.056,paint.g));
      float silk=warm*(1.-wool);
      // A yarn-scale glint on scarf loops, brushed wool nap, a waxed leather shine.
      vec2 loom=clothUV*vec2(105.,148.);
      float antialias=1.-smoothstep(.19,.62,max(fwidth(loom.x),fwidth(loom.y)));
      float fleck=sin(6.283*loom.y+4.*abs(fract(loom.x)-.5))*cos(6.283*loom.x);
      float weave=antialias*mix(fleck*.096,fleck*.19,wool);
      // The soft silhouette of light grazing the short fibres of the coat.
      float nap=pow(rim,2.85)*(.15+.85*sunEdge);
      float shoulder=smoothstep(.22,.96,sunEdge);
      float gloss=pow(max(0.,dot(normal,normalize(eye+vec3(-.56,.69,.19)))),15.);
      // Single hairs inside every lock: darker furrows and a few bleached ones.
      if(uBare>.5&&underpaint>.75){
        float fine=1.-smoothstep(.02,.16,fwidth(clothUV.x)*4.),run=clothUV.y*5.;
        float hairs=mix(.5,.62*grain(vec2(clothUV.x*34.,run))+.38*grain(vec2(clothUV.x*88.+7.,run*1.7)),fine);
        float k=.62+.76*hairs;paint*=k;outgoingLight*=k*mix(vec3(1.),vec3(1.10,1.0,.88),smoothstep(.62,.85,hairs));
      }
      vec3 bounce=vec3(.144,.108,.094)*paint+vec3(.004,.006,.011);
      vec3 natural=(outgoingLight+bounce)*(1.+weave*(1.-uBare));
      natural+=vec3(.523,.32,.14)*nap+vec3(.042,.025,.013)*shoulder;
      natural+=vec3(.077,.037,.018)*wool*pow(.5+.5*rim,4.);
      natural+=vec3(.96,.61,.29)*gloss*(.012+.085*silk);
      natural+=edge*vec3(.022,.031,.048);
      natural+=vec3(.65,.34,.115)*sunEdge*(.63*edge+.37*rim);
      natural+=vec3(.038,.017,.007)*sunEdge*sunEdge;
      // The soft second lobe on dyed yarn catches the cold skylight
      // opposite the narrow golden band of window light.
      vec3 skyDir=normalize(mat3(viewMatrix)*vec3(.68,.53,-.42));
      float loft=max(0.,dot(normal,skyDir));
      float lint=smoothstep(.35,.8,fleck)*antialias;
      natural+=vec3(.23,.36,.48)*loft*loft*(.31*edge+.031*indigo);
      natural+=vec3(.55,.28,.085)*lint*sunEdge*(.09+.35*rim)*(1.-uBare);
      // Variegate the specular response at the spacing of the actual
      // underlying yarn, avoiding subpixel highlights in distant views.
      float rib=sin(301.*clothUV.x+2.7*sin(67.*clothUV.y));
      float napMask=1.-smoothstep(.003,.011,fwidth(clothUV.x));
      natural+=sunEdge*wool*(1.+rib*napMask)*vec3(.028,.004,.002)*(1.-uBare);
      natural+=uBare*sunEdge*rim*vec3(.122,.048,.027);

      // Flow is tied to the local length of the fibres, even at a folded hem.
      vec2 b=clothUV*vec2(39.,8.);
      float bend=b.x+.81*sin(1.77*b.y+sin(.39*b.x))+.37*sin(2.24*b.y+.7*b.x);
      float fibre=sin(3.21*bend);
      float ridge=sin(1.1*bend+cos(b.y*4.))*sin(b.y*3.1+sin(b.x));
      float detail=1.-smoothstep(.22,.96,fwidth(bend));
      float dabs=.29*fibre+.33*ridge+.13*sin(9.*bend+1.2*fibre)*detail;
      vec3 accent=mix(vec3(.84,.47,.12),vec3(.29,.64,.76),indigo);
      accent=mix(accent,vec3(.92,.17,.13),wool);
      vec3 thick=(outgoingLight+.32*paint)*max(.31,1.03+dabs);
      // Low-angle highlights on the crests of individual filaments.
      float lip=detail*smoothstep(.35,.85,cos(6.42*bend))*smoothstep(-.3,.5,ridge+fibre*.5);
      thick+=accent*(.11*sunEdge+.32*smoothstep(.32,.68,dabs));
      thick+=mix(vec3(.39,.46,.34),vec3(.44,.16,.07),wool)*lip*(.37+.42*sunEdge);
      thick=mix(thick,vec3(.009,.021,.063),.79*smoothstep(.51,.91,rim));
      thick+=vec3(.66,.62,.27)*sunEdge*max(0.,rim-.63)*1.3;
      // Bristles have their own colour. Zinc whites catch the skylight
      // between the ultramarine grooves. Read the same tile at a different
      // scale to scumble small broken dashes over the larger sculpted ridges.
      #ifdef USE_MAP
      if(uArtist==1.){
        vec3 dab=sampledDiffuseColor.rgb;
        vec3 over=texture2D(map,vMapUv*vec2(2.2,2.7)+vec2(.65,.39)).rgb;
        float loaded=smoothstep(.15,.55,abs(dab.r-dab.b));
        vec3 cool=mix(vec3(.135,.23,.49),vec3(.039,.21,.56),indigo);
        cool=mix(cool,vec3(.22,.015,.098),wool);
        vec3 ochre=mix(vec3(.98,.48,.12),vec3(.76,.82,.47),indigo);
        ochre=mix(ochre,vec3(.94,.104,.032),wool);
        vec3 pigment=mix(cool,ochre,smoothstep(-.19,.25,dab.r-dab.b));
        thick=mix(thick,pigment,loaded*(.15+.16*sunEdge));
        float pressure=dot(over,vec3(.42,.51,.07));
        thick*=clamp(.19+pressure*1.03,.39,1.28);
        float scrape=smoothstep(.87,.99,pressure);
        thick+=mix(vec3(.97,.76,.39),vec3(.76,.91,.98),indigo)*scrape*(.046+.08*sunEdge);
        // Use the vertex underpainting more directly on eyelids, cheekbones,
        // hands and hardware. Keep a few short touches of the loaded brush.
        vec3 base=vColor.rgb*(.82+.13*sunEdge+.17*loft);
        vec3 under=base*(.68+.37*pressure)+.068*pigment*(.38+loaded);
        under+=vec3(.011,.005,.033)*(.95-sunEdge)+.025*scrape;
        // The same loaded touches as everybody else is painted with, laid
        // along the cloth: a body of paint, two pigments, a ridge that shines.
        float body=0.,fall=0.,split=0.,own=.5;
        float held=clothTouches(clothUV,body,fall,split,own);
        vec3 dye=vColor.rgb,cloth=dye*(.34+.62*sunEdge+.42*loft)+outgoingLight*.55;
        vec3 kin=mix(vec3(1.34,1.12,.70),vec3(.66,.98,1.42),step(.5,fract(own*7.3)));
        vec3 mark=cloth*mix(.66,1.42,own)*mix(vec3(1.),kin,.62*split);
        if(own>.90)mark=mix(mark,ochre*.62,.42*(1.-underpaint));
        mark*=.62+.80*body;mark*=1.+clamp(fall*1.05,-.40,.50);
        mark+=(vec3(.05,.06,.075)+mark*.5)*max(0.,fall)*(.4+.6*sunEdge);
        mark=mix(cloth*.40,mark,held);
        thick=mix(mark,thick,.16);
        thick=mix(thick,under,underpaint*.72);
        thick=mix(thick,vec3(.004,.011,.050),smoothstep(.66,.92,rim)*.42);
      }
      #endif
      if(uArtist<.5){
        // Wool scatters light in its nap. Hold back the lacquered rim that
        // made the coat look moulded and let the creases do the modelling.
        natural-=(1.-uBare)*(vec3(.65,.34,.115)*sunEdge*(.63*edge+.37*rim)*.62+vec3(.523,.32,.14)*nap*.45);
        natural*=1.-(1.-uBare)*.16*(1.-grain(vec2(clothUV.x*7.+clothUV.y*3.,clothUV.y*11.)));
        natural*=1.-.2*wool*(1.-uBare);
        // Dyed wool: deep in the folds, a clear blue where the skylight falls.
        float dye=indigo*(1.-uBare);
        float grey=dot(natural,vec3(.3,.5,.2));
        natural=mix(natural,max(vec3(0),mix(vec3(grey),natural,1.16))*vec3(.66,.74,.88),dye*.8);
        natural+=dye*(vec3(.05,.1,.2)*loft*loft*.55+vec3(.5,.27,.1)*pow(rim,4.)*sunEdge*.42);
        natural*=mix(1.,.62+.5*smoothstep(-.7,.75,dot(normal,normalize(mat3(viewMatrix)*vec3(0,1,0)))),dye*.75);
        if(uBare>.5){
          float hairy=step(.75,underpaint),wet=step(.3,underpaint)*(1.-hairy);
          float ndl=dot(normal,windowDir);
          vec3 halfway=normalize(eye+windowDir);
          float nh=max(0.,dot(normal,halfway));
          // Blood warms the turn from light to shade, oil gives a soft bloom.
          vec3 flesh=outgoingLight*.66+paint*vec3(.13,.13,.15);
          flesh+=paint*vec3(.24,.055,.03)*smoothstep(-.5,.05,ndl)*(1.-smoothstep(.05,.62,ndl));
          flesh+=vec3(1.,.8,.62)*(.055*pow(nh,14.)+.075*pow(nh,58.)*(.6+.8*grain(clothUV*760.)));
          flesh+=vec3(.95,.52,.3)*pow(rim,3.4)*(.03+.24*sunEdge)+vec3(.3,.42,.55)*loft*loft*edge*.3;
          // Two highlights slide along each strand: the pale reflection from
          // the cuticle and a copper one that has passed through the fibre.
          vec3 along=dot(vStrand,vStrand)>1e-6?normalize(vStrand):vec3(0,1,0);
          float jitter=grain(vec2(clothUV.x*62.,clothUV.y*6.))-.5;
          float th=dot(normalize(along+normal*(.13*jitter-.04)),halfway),th2=dot(normalize(along+normal*(.22*jitter+.14)),halfway);
          float s1=pow(sqrt(max(0.,1.-th*th)),130.),s2=pow(sqrt(max(0.,1.-th2*th2)),34.);
          float facing=smoothstep(-.25,.45,ndl);
          vec3 lock=outgoingLight*(.8+.34*jitter)+paint*.12;
          lock+=facing*(vec3(1.,.82,.58)*s1*.075*(.4+1.2*(jitter+.5))+paint*vec3(3.1,2.2,1.5)*s2*.2);
          lock+=vec3(.95,.5,.2)*pow(rim,3.)*sunEdge*.34+vec3(.25,.36,.5)*loft*loft*edge*.24;
          vec3 globe=paint*(.46+.4*smoothstep(-.4,.8,ndl)+.12*loft)+vec3(1.,.95,.86)*pow(nh,120.)*.5;
          natural=mix(mix(flesh,globe,wet),lock,hairy);
        }
      }
      outgoingLight=mix(natural,thick,uFresco);
      if(uArtist==2.){
        // The same relief used by the software renderer, with a second
        // reflected colour along the raised edge of a loaded brush.
        vec3 layer=paint;
        float bristle=0.,press=0.;
        #ifdef USE_MAP
          vec3 tone=sampledDiffuseColor.rgb;
          vec3 top=texture2D(map,vMapUv*vec2(1.63,2.38)+vec2(.17,.49)).rgb;
          float wet=dot(tone,vec3(.29,.57,.14));
          press=smoothstep(.72,.97,wet);
          bristle=press*smoothstep(.88,.985,top.r);
          vec3 reflection=mix(vec3(.33,.31,.73),vec3(.46,.79,.64),smoothstep(-.075,.088,tone.g-tone.b));
          reflection=mix(reflection,vec3(1.,.51,.31),smoothstep(.05,.21,tone.r-tone.b));
          reflection=mix(reflection,vec3(.91,.18,.28),wool*.72);
          layer*=clamp(.24+.87*top,.49,1.1);
          layer+=reflection*(.03+.086*sunEdge)*(1.-underpaint);
        #endif
        vec3 water=outgoingLight*.37+layer*(.62+.23*sunEdge+.14*loft);
        vec3 sky=mix(vec3(.53,.43,.75),vec3(.97,.84,.57),sunEdge);
        float glint=bristle*(.042+.14*sunEdge+.27*gloss)+.044*press*loft;
        water+=sky*(.16*rim+.061*gloss+glint)*(1.-.84*underpaint);
        water+=vec3(.11,.23,.33)*edge*(1.-underpaint);
        vec3 delicate=vColor.rgb*(.73+.19*sunEdge+.08*loft);
        delicate+=sky*(.019*gloss+.022*bristle);
        outgoingLight=mix(water,delicate,underpaint*.79);
      }else if(uArtist==3.){
        vec3 dusk=outgoingLight*.66+paint*.31;
        outgoingLight=mix(dusk,vec3(.006,.009,.012),smoothstep(.59,.93,rim)*.91)
                     +sunEdge*vec3(.031,.017,.007);
      }else if(uArtist==5.){
        // A violet cool side and a narrow honey-coloured light. Let the
        // folds turn in open shade and reserve the glint for hardware.
        float cloth=smoothstep(.03,.13,paint.r-paint.b)*smoothstep(.04,.16,paint.r-2.7*paint.g);
        float diffuse=.57+.55*sunEdge+.14*loft;
        vec3 ground=paint*(diffuse+.064*gloss);
        vec3 shadow=vec3(.01,.012,.055)*(1.-sunEdge)*(.71+.26*loft);
        vec3 halation=vec3(.38,.51,.51)*(.014+.07*edge)*loft;
        float enamel=1.-.66*cloth;
        float shine=smoothstep(.65,.94,gloss);
        vec3 hot=vec3(.97,.62,.29)*(.39*edge+.061*pow(sunEdge,4.)+.095*gloss+.075*shine);
        float threadRipple=sin(543.*clothUV.x+2.7*sin(clothUV.y*77.));
        ground*=1.+threadRipple*napMask*(.038+.026*cloth);
        outgoingLight=ground+shadow+halation+hot*(.17+.83*sunEdge)*enamel;
      }
      // Tiny reflected pigments instead of metallic highlights on skin and hair.
      if(uArtist==3.||uArtist==5.) {
        float portrait=smoothstep(.55,.72,underpaint);
        float planes=smoothstep(.83,.94,underpaint);
        vec3 pigment=vColor.rgb*(.82+.14*loft+.21*sunEdge);
        pigment+=vec3(.014,.007,.007)*(1.-planes)*sunEdge;
        if(uArtist==3.)pigment=mix(pigment,vec3(.031,.01,.004),.49*smoothstep(.64,.99,rim));
        else pigment+=vec3(.04,.043,.063)*rim*(.45+.55*loft);
        outgoingLight=mix(outgoingLight,pigment,portrait*.97);
      }
      #include <opaque_fragment>`);
  };
  return m;
}

// The software renderer reads positions, texture and vertex colour directly.
// Palette variants reuse animated position and normal buffers.
function pigmentVariant(g){
  const out=new T.BufferGeometry(),a=g.attributes.color.clone(),uv=g.attributes.uv.clone();
  const part=g.userData.pigment,xyz=g.attributes.position;
  const glaze=new Uint8Array(a.count);
  for(let i=0;i<a.count;i++){
    const r=a.getX(i),green=a.getY(i),b=a.getZ(i);
    const u=uv.getX(i),t=uv.getY(i);
    const dab=sin(84*u+3.1*sin(19*t+u*5)+.6*sin(67*t))+sin(174*u+15*t);
    const light=1+.18*dab;
    const x=xyz.getX(i),y=xyz.getY(i),z=xyz.getZ(i);
    if(part==='brush'&&z<-.172){
      glaze[i]=188;
      a.setXYZ(i,1.55,1.04,.21);
      continue
    }
    if(part==='face'&&i<g.userData.brow){
      glaze[i]=210;
      if(r<.19){a.setXYZ(i,r*.65,green*.62,b+.02);continue}
      // Change the direction of the brush at the cheekbone. Violet half
      // tones turn to pale peach beneath the eyes and on the nasal bridge.
      const blush=exp(-(((abs(x)-.045)/.027)**2+((y-.104)/.023)**2));
      const core=sat((.14-y)*32)*sat((.075-abs(x))*50);
      const side=sat((.095+z)*27), lip=y<.073&&abs(x)<.024&&z<-.094;
      // More angular direction changes at the jaw, stiller paint at the eyes.
      uv.setXY(i,4.41*(y+abs(x)*(.23+.52*core)+.016*sin(67*x)),x*5.25);
      glaze[i]=139;
      const crease=sat((.166-y)*68)*sat((y-.13)*68)*sat((abs(x)-.011)*54)*(1-.59*side);
      a.setXYZ(i,lip?.37:r*(.73+.21*core+.14*blush-.41*side-.36*crease),
        lip?.037:green*(.82+.24*core-.09*blush-.23*side-.42*crease),
        lip?.032:b*.61+.09*side+.022*crease);
      continue
    }
    if(part==='bag'&&z>.015){
      // Around the clasp the painter curved the marks in short half rings.
      if(i<g.userData.clasp){
        uv.setXY(i,1.67*(y-.031*cos(19*x)+.011*sin(37*y+12*x)),x*1.59+z);
      }else{
        glaze[i]=121;
        if(r>.37){a.setXYZ(i,1.48*r,green+.17,.89*b+.061);continue}
      }
    }else if(part==='hair'||part==='face')uv.setXY(i,u*2.7+sin(53*t)*.009,t*1.73+.55*x);
    else if(part==='eyes'){glaze[i]=227;a.setXYZ(i,r*.77,green*.78,b*.88);continue}
    else if(part==='hand'){glaze[i]=91;uv.setXY(i,u*2.7,.67*t);continue}
    else if(part==='coat')uv.setXY(i,u+sin(13*t+u*5)*.032+sin(7*u)*.022,t*.73+.04*cos(9*u));
    else if(part==='wrap')uv.setXY(i,y*1.3+.04*sin(t*4)+x*.19,t*1.07);
    else if(part==='scarf')uv.setXY(i,u*1.26+sin(7*t+u*4)*.023,t*.93);
    if(b>r*1.19){
      const k=sat((b-.009)*5.3),edge=max(0,dab-.92);
      a.setXYZ(i,(.007+k*.047+edge*.066)*light,(.024+k*.145+edge*.085)*light,(.105+k*.38+edge*.15)*light);
    }else if(r>green*4&&b>green*1.6){
      a.setXYZ(i,r*light,green*light,b*light)
    }else if(r>green*1.2){
      const k=sat(.91*r+.53*green);
      const amber=part==='bag'||part==='face'||part==='hair';
      a.setXYZ(i,(.017+k*(amber?1.13:.835))*light,(.014+k*(amber?.39:.468))*light,(.039+k*(amber?.056:.145))*light)
    }
  }
  for(const [name,att] of Object.entries(g.attributes))out.setAttribute(name,name==='color'?a:name==='uv'?uv:att);
  out.setAttribute('glazeWeight',new T.BufferAttribute(glaze,1,true));
  out.setIndex(g.index);return out
}

// The high collar in the dream catches the very ends of the swept locks.
// Ease them upward without flattening their individual tapers.
function settleTips(positions){
  for(let i=1;i<positions.length;i+=3){
    const y=positions[i];
    if(y<.02)positions[i]=.02+.038*(exp((y-.02)/.038)-1)
  }
}
// Map the same articulated surface to the painting's palette. Each variant keeps
// the joint, UV and position buffers of the original rig while owning its colours.
function variant(g,mode){
  if(g.userData.sitter){
    const painted=portrait(g,mode,Surface,rgb);
    if(mode===5&&g.userData.pigment==='face'){
      settleTips(painted.attributes.position.array);
      painted.computeVertexNormals()
    }
    return painted
  }
  if(mode===1)return pigmentVariant(g);
  if(mode===2)return givernyPalette(g);
  const out=new T.BufferGeometry(),a=g.attributes.color.clone(),uv=g.attributes.uv;
  for(let i=0;i<a.count;i++){
    const r=a.getX(i),green=a.getY(i),b=a.getZ(i),u=uv.getX(i),t=uv.getY(i);
    const blue=b>r*1.16,red=r>green*4 && b>green*1.5;
    const k=sat((b-.009)*6),l=sat(.94*r+.31*green);
    let col;
    if(red)col=[r*.93,green,b];
    else if(mode===3){
      const h=.67+.072*sin(u*37+5*t)+.06*cos(22*t+5*u);
      col=blue?[(.043+.127*k)*h,(.017+.054*k)*h,(.009+.027*k)*h]:
        [.012+.49*l,.007+.21*l,.006+.082*l];
    }else{
      // Honey-coloured lights, petrol shadows, a pearly enamel running down the skirt.
      const k2=sat(1.47*k+.16*cos(u*11+4*t));
      const glaze=sat((.87-t)*2.34+.1*cos(11*u+4*t));
      col=blue?[.013+k2*(.49-.462*glaze),.027+k2*(.36-.146*glaze),.036+k2*(.18+.072*glaze)]:
       [.023+.87*l,.015+.52*l,.009+.23*l];
    }
    a.setXYZ(i,...col);
  }
  for(const [name,att] of Object.entries(g.attributes))out.setAttribute(name,name==='color'?a:att);
  out.setIndex(g.index);return out
}
const flesh=new WeakMap();
function setStyle(root,mat,style,world=0){
  const mode=world>=2?world:+(style>.49);
  mat.userData.oil.value=world>=2?0:style;
  mat.userData.artist.value=mode;
  if(mat.userData.mode===mode)return;
  mat.userData.mode=mode;mat.map=mode===5?null:swatch(mode===2?2:mode===1);
  // A nullable texture changes the active GLSL macros, so reselect the shader.
  mat.needsUpdate=true;
  if(mode===2&&!flesh.has(mat)){
    const portrait=oil();portrait.map=swatch('portrait');
    portrait.userData.artist.value=2;flesh.set(mat,portrait);
  }
  const portrait=flesh.get(mat);
  root.traverse(o=>{
    if(portrait&&o.material===portrait)o.material=mat;
    if(o.userData.natural){
      o.material=mode===0?o.userData.natural:mat;
      if(mode===0&&o.userData.variants)o.geometry=o.userData.variants[0];
    }
    if(o.material!==mat)return;
    if(o.userData.impasto){
      o.visible=o.userData.artist===mode;
      return
    }
    const variants=o.userData.variants??=[o.geometry];
    o.geometry=variants[mode]??=variant(variants[0],mode);
    if(mode===2&&['face','eyes','hand'].includes(variants[0].userData.pigment))o.material=portrait;
  })
}
function group(parent,x=0,y=0,z=0){
  const g=new T.Group(); if(parent) parent.add(g);g.position.set(x,y,z);return g;
}
// One indexed surface per moving part, rather than one draw call per detail.
class Surface{
  p=[];c=[];uv=[];i=[];seams=[];
  net(nx,ny,fn){
    const base=this.p.length/3, s=nx+1;
    for(let j=0;j<=ny;j++)for(let k=0;k<=nx;k++){
      const [x,y,z,color,u,v,l=1]=fn(k/nx,j/ny,j,k);
      const col=rgb(color);
      this.p.push(x,y,z);this.c.push(col.r*l,col.g*l,col.b*l);this.uv.push(u,v);
      if(k<nx&&j<ny){const a=base+j*s+k;this.i.push(a,a+1,a+s,a+1,a+1+s,a+s);}
    }
    for(let i=base;i<this.p.length/3;i+=s){
      const a=i*3,b=(i+nx)*3;
      if(abs(this.p[a]-this.p[b])+abs(this.p[a+1]-this.p[b+1])+abs(this.p[a+2]-this.p[b+2])<1e-6)this.seams.push([i,i+nx])
    }return this;
  }
  // [elevation, width radius, depth radius, centre x, centre z, colour, light]
  loft(rows,color,n=18,fold,from=-PI,to=PI){
    return this.net(n,rows.length-1,(u,p,j)=>{
      const [y,w,d,x=0,z=0,c=color,l=1]=rows[j], a=mix(from,to,u);
      const [dr=0,dy=0,t=1]=fold?fold(a,p,j):[];
      return [x+sin(a)*(w+dr),y+dy,z+cos(a)*(d+dr),c,u*(to-from)*rows[rows.length>>1][1],y,l*t];
    });
  }
  oval(x,y,z,rx,ry,rz,c,n=10){
    const rows=[], m=Math.ceil(n*.65);
    for(let j=0;j<=m;j++){
      const a=PI*(j/m-.5);rows.push([y+sin(a)*ry,rx*cos(a),rz*cos(a),x,z,c,1+.12*sin(a)]);
    }
    return this.loft(rows,c,n);
  }
  tube(points,r,c,n=7){
    const path=points.map(a=>v(...a)), radii=Array.isArray(r)?r:points.map(()=>r);
    const axes=[],acc=[];let len=0, rgt;
    for(let j=0;j<points.length;j++){
      const dir=path[min(j+1,path.length-1)].clone().sub(path[max(j-1,0)]).normalize();
      if(!rgt||abs(rgt.dot(dir))>.98)rgt=abs(dir.x)<.9?v(1):v(0,0,1);
      rgt=rgt.clone().addScaledVector(dir,-rgt.dot(dir)).normalize();axes.push([rgt,rgt.clone().cross(dir)]);
      if(j)len+=path[j].distanceTo(path[j-1]);acc.push(len)
    }
    return this.net(n,path.length-1,(u,p,j)=>{
      const [a,b]=axes[j],s=radii[j],h=path[j].clone().addScaledVector(a,s*sin(u*TAU)).addScaledVector(b,s*cos(u*TAU));
      return [h.x,h.y,h.z,c,u*TAU*radii[1],acc[j],1+.2*cos(u*TAU)];
    });
  }
  // A tube through a Catmull-Rom curve, for hair, fingers and drawn lines.
  curve(points,r,c,n=7,sub=3){
    const path=[],radii=[],last=points.length-1,R=j=>Array.isArray(r)?r[j]:r;
    for(let j=0;j<last;j++)for(let k=0;k<sub;k++){
      const u=k/sub,[a,b,d,e]=[points[max(0,j-1)],points[j],points[j+1],points[min(last,j+2)]];
      path.push(b.map((_,q)=>.5*(2*b[q]+(d[q]-a[q])*u+(2*a[q]-5*b[q]+4*d[q]-e[q])*u*u+(3*b[q]-a[q]-3*d[q]+e[q])*u**3)));
      radii.push(mix(R(j),R(j+1),u));
    }
    path.push(points[last]);radii.push(R(last));
    return this.tube(path,radii,c,n);
  }
  panel(rows,c){
    return this.net(1,rows.length-1,(u,p,j)=>{
      const [a,b]=rows[j];const [x,y,z]=u===0?a:b;
      return [x,y,z,rows[j][2]??c,u*.045,p*.6]
    });
  }
  geometry(){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
    g.setIndex(this.i);g.computeVertexNormals();
    // In a closed loft the seam has two UVs, but its normal stays smooth.
    const n=g.attributes.normal;
    for(const [a,b] of this.seams){
      const x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b);
      const r=1/max(.0001,Math.hypot(x,y,z));
      n.setXYZ(a,x*r,y*r,z*r);n.setXYZ(b,x*r,y*r,z*r)
    }
    return g;
  }
  mesh(parent,mat){
    const m=new T.Mesh(this.geometry(),mat);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m
  }
}
function head(parent,mat,villager=false){
  const node=group(parent,0,1.52,0),s=new Surface(), eyes=new Surface();
  const complexion=villager?0xe6a069:skin;
  // Skip the overcoat weave on skin and hair. Their colour variation
  // is painted into the vertices under the brow, locks and cheeks.
  const satin=villager?mat:oil();
  if(!villager){satin.map=null;satin.userData.skin.value=1}
  s.loft([[-.08,.068,.07,0,.01,shadow],[.054,.05,.058],[.15,.058,.06]],complexion)
   .loft([[.024,.013,.022,0,-.055,shadow],[.035,.04,.055,0,-.04],
    [.059,.067,.078,0,-.022],[.093,.079,.095,0,-.008],[.125,.086,.099],
    [.145,.083,.101,0,.003],[.183,.089,.101],[.225,.087,.094],[.258,.068,.076],[.272,0,0]],complexion,34,(a,t)=>[0,0,.81+.19*sin(PI*t)+.06*cos(a)])
   .loft([[.091,.011,.007,0,-.104,shadow],[.098,.013,.015,0,-.106],
     [.104,.011,.016,0,-.107],[.135,.007,.008,0,-.099],[.16,.009,.006,0,-.095]],complexion,9);
  for(const a of [-1,1]){
    s.oval(.084*a,.112,.006,.014,.026,.014,complexion)
     .oval(.093*a,.112,.002,.006,.016,.009,shadow,8)
     .tube([[.013*a,.162,-.101],[.027*a,.166,-.099],[.042*a,.166,-.094],[.06*a,.159,-.08]],[.0034,.0042,.0038,.0006],hair);
    // Seat each iris inside the curved face. Drift of the eyes is
    // limited to the opening defined by the stationary upper lashes.
    const start=eyes.p.length;
    eyes.oval(.034*a,0,-.092,.017,.0096,.0059,0xffedd8,14)
        .oval(.034*a,0,-.0964,.0084,.0088,.0032,0x425969,14)
        .oval(.034*a,0,-.0986,.0059,.0063,.0019,0x251920,12)
        .oval(.031*a,.0025,-.1002,.0023,.0021,.0017,0xfffbe6,8);
    for(let i=start;i<eyes.p.length;i+=3)eyes.p[i+2]+=.49*(a*eyes.p[i]-.034);
    s.oval(.035*a,.139,-.0868,.0189,.0135,.009,complexion,12);
    s.tube([[.018*a,.137,-.101],[.026*a,.144,-.102],[.035*a,.146,-.098],
      [.044*a,.144,-.093],[.052*a,.139,-.088],[.055*a,.14,-.085]],
      [.0007,.0017,.0021,.0019,.0013,.0002],hair,6);
  }
  s.tube([[-.021,.067,-.097],[-.008,.067,-.101],[0,.066,-.102],[.008,.067,-.101],[.021,.069,-.097]],[.0006,.0023,.0019,.0023,.0006],0x893f35)
   .tube([[-.014,.064,-.098],[0,.062,-.101],[.014,.064,-.098]],[.0004,.0025,.0004],0xe98870);
  for(const a of [-1,1]){
    s.tube([[.004*a,.094,-.112],[.009*a,.095,-.112],[.012*a,.094,-.109]],[.0002,.0014,.0002],0x994836,5);
    for(let i=0;i<8;i++){
      const x=(.024+.027*(.5+.5*sin(i*1.6)))*a,y=.103+.009*cos(i*4.76);
      const z=-(.101-x*x*7.85+.0016);
      s.oval(x,y,z,.00125,.00123,.0016,0xbf7651,5);
    }
  }
  const brow=s.p.length/3;
  // Swept copper-brown locks are built as separate curls, with a loose part
  // on the left. The arcs taper at the temples and gather behind the nape.
  s.loft([[.045,.052,.04,0,.064],[.122,.096,.082,0,.038],[.19,.102,.107,0,.013],
    [.226,.104,.116,0,.006],[.266,.087,.103],[.299,.054,.06],[.311,0,0]],hair,26);
  const wisps=new Surface(), stray=new Surface();
  const goldBrown=[0x734533,0x4c2b21,0x744126,0x68351f,0x472719,0x4d291b];
  for(let i=0;i<30;i++){
    const a=TAU*(i+.22)/30,k=cos(a),temple=sat((.38-k)*1.25),forehead=sat((-k-.47)*1.88);
    const end=.018+.166*temple+.033*sin(137*i)+.018*forehead;
    const cc=goldBrown[(i*5)%goldBrown.length];
    const path=[],glint=[],line=[],width=[],spec=[],fine=[];
    for(let j=0;j<=10;j++){
      const u=j/10,across=sin(a),side=sin(a+1.6);
      const drift=.32*sin(u*4.9-1.6)+.08*sin(11*u+4*i)-.2*u*u*cos(a*3+1.6);
      const dir=a+drift;
      const fall=sin(min(1,u*2.15)*1.571);
      const puff=1+.092*sin(2.35*i)+.055*sin(14*u+.62*i)+.04*k;
      const r=fall*puff*(1-.238*u*u*u);
      const x=sin(dir)*r*(.109+.015*u)-.029*(1-fall)-.017*u*u*k;
      const y=.311-(.311-end)*(1-cos(u*2.14))/(1-cos(2.14))+.008*across+.006*sin(5*u+i);
      const z=cos(dir)*r*(.116+.018*u)+.009+.01*k*u;
      const w=(.011+.014*sin(u*3.06))*(1+.07*side)*(1-.985*u**6);
      path.push([x,y,z]);width.push(w);
      glint.push([x+sin(dir+.22)*w,y+.0025,z+cos(dir+.22)*w]);
      line.push([x+sin(dir-.25)*w,y+.001,z+cos(dir-.25)*w]);
      spec.push(w*.138*(.62+.38*sin(4*u+.5*i)));fine.push(w*.097)
    }
    // A broad lock has a warm upper arc and a dark root. Lighter
    // filaments cross the lock rather than outlining every curl in gold.
    const start=s.c.length;
    const smooth=(path,j)=>{
      const a=path[max(0,j-1)],b=path[j],c=path[j+1],d=path[min(10,j+2)];
      return b.map((x,k)=>(9*(x+c[k])-a[k]-d[k])/16)
    };
    const contour=[],radii=[];
    for(let j=0;j<=10;j++){
      contour.push(path[j]);radii.push(width[j]);
      if(!villager&&j<10){contour.push(smooth(path,j));radii.push((width[j]+width[j+1])*.5)}
    }
    s.tube(contour,radii,cc,6);
    for(let row=0;row<contour.length;row++){
      const j=villager?row:row*.5;
      const light=.56+.57*sin(.31*j)+.42*exp(-((j-3.8-.64*sin(a*4))**2)/1.46);
      for(let k=0;k<21;k++)s.c[start+row*21+k]*=light;
    }
    if(!villager&&k>-.42){
      // Copper flyaways cross the outline. Their lighter outer fibres hold
      // the backlight even when seen from a distance.
      for(let f=0;f<1+(i%3===0);f++){
        let path=glint.map(([x,y,z],j)=>{
          const phi=4.71*i+j*.72+f*2.7;
          return [x*(1.045+f*.020)+.0022*cos(phi),y-.004+.002*sin(phi)+.003*f-.010*j/10,z*1.055+.0024*cos(phi+1.2)]
        });
        const lit=sin(a)<-.32;
        stray.curve(path,width.map((w,j)=>w*(.026+.010*sin(j*.64+.7*f))),
          f!==1?cc:lit?0xa8683a:0x7a4a2c,4);
      }
    }
    if(!villager&&i%3!==2){
      const offset=glint.map(([x,y,z],j)=>[x*1.044,y+.006*sin(j*.91+1),z*1.034]);
      wisps.tube(offset,width.map((w,j)=>w*(.2+.22*sin(PI*j/10))),
        [0x205487,0xa67a42,0x596d72,0x2a4664,0xe6b651,0xceb359,0xdea659][i%7],5)
    }
    if(i%2===0)s.tube(glint,spec,i%3===0?0xce803e:0x8d573a,4);
    if(i%3!==0)s.tube(line,fine,0x291e21,4);
  }
  if(!villager){
    s.loft([[.013,.071,.032,0,.054],[.053,.091,.058,0,.049],[.112,.101,.075,0,.036],[.137,.095,.075,0,.039]],0x321f1d);
    // A small cowlick breaks up the crown, with loose wisps around the ears.
    for(let j=0;j<4;j++){
      const h=j*.005;
      stray.curve([[-.05+h,.285,.012+h],[-.046+h,.312,.02+h],[-.022,.329+h,.036+h],
        [.006,.333+h,.046+h],[.034,.326+h,.057+h],[.052+h,.31+h,.07+h]],
        [.0008,.0014,.0012,.0009,.0005,.0001],[hair,0x7a4a2c,0x744426,hair][j],5)
    }
    for(const dir of [-1,1])for(let i=0;i<3;i++){
      const z=.042+i*.017,l=.005*i;
      s.tube([[.097*dir,.181,z],[.108*dir,.133,z+.006],[.115*dir,.112+l,z-.013],[.111*dir,.097+l,z-.037],
       [.105*dir,.076+l,z-.043],[.114*dir,.058+l,z-.038],[.121*dir,.052+l,z-.026]],
       [.006,.009,.008,.006,.003,.002,.0002],goldBrown[(i*2)%6],6)
    }
  }
  if(!villager){
    // Short, wind-lifted S locks gather at the nape, crossing the part.
    for(let i=0;i<10;i++){
      const a=i/9*2.21-1.105,d=sin(a),z=cos(a),end=.044+.027*sin(i*3.78);
      const points=[[.062*d,.29,.097*z],[.103*d,.226,.139*z],[.141*d-.016,.156,.148*z],
       [.127*d-.031,.115,.134*z+.005],[.12*d-.029,.068,.124*z+.01],
       [.128*d-.035,end,.115*z+.01],[.125*d-.015,end+.007,.115*z+.02]];
      const tint=goldBrown[(2*i+1)%6];
      s.tube(points,[.003,.016,.018,.016,.013,.008,.0003],tint,6);
      stray.curve(points.map(([x,y,u],j)=>[x+d*.008+.003*sin(j+i),y+.004,u+.010*z]),
        [.0003,.0006,.0007,.0006,.0005,.0003,.0001],i%3?0x6f4226:0x9a6238,4);
    }
    // A soft lower lid and catchlight keep the face legible at a distance.
    for(const dir of [-1,1]){
      s.tube([[.017*dir,.135,-.099],[.032*dir,.128,-.099],[.045*dir,.131,-.095],[.052*dir,.136,-.09]],
        [.0004,.0016,.001,.0004],0xba7052,5);
      s.oval(.029*dir,.102,-.095,.0015,.0013,.0009,0xb37458,6);

    }
  }
  if(villager){
    s.loft([[.052,.074,.047,0,.07],[.15,.107,.101,0,.041],[.225,.123,.117,0,.019],[.268,.109,.114,0,.004],
      [.307,.083,.085],[.323,.043,.04],[.325,0,0]],0xb05a3b,20);
    s.oval(0,.122,.128,.071,.061,.041,0xc96b44);
    for(const a of [-1,1])s.tube([[0,.299,-.078],[a*.072,.266,-.088],[a*.105,.195,-.046],[a*.096,.113,.051]],.012,0xf0af6c)
  }
  // Flush in the cheeks, laid below each eye.
  for(let j=0;j<s.p.length;j+=3){
    const x=abs(s.p[j]),y=s.p[j+1],z=s.p[j+2];
    if(z>-.056||x>.088||s.c[j]<.36)continue;
    const temple=1-.33*sat((y-.134)*14)-.13*sat((x-.043)*27)-.13*sat((.075-y)*26);
    for(let k=0;k<3;k++)s.c[j+k]*=temple;
    if(y>.142||y<.059)continue;
    const k=exp(-(((x-.047)/.021)**2+((y-.098)/.016)**2));
    s.c[j]*=1+.1*k;s.c[j+1]*=1-.36*k;s.c[j+2]*=1-.19*k;
  }
  if(!villager){
    node.scale.set(1.21,1.145,1.2);
    // Continue each ochre flick along the lock rather than carrying
    // the same broad band of metal-like gold over every strand.
    for(let i=0;i<wisps.uv.length;i+=2){
      const offset=wisps.p[i*1.5],d=wisps.uv[i+1];
      wisps.uv[i]=.74*offset+3.1*wisps.uv[i]+.014*sin(46*d);
      wisps.uv[i+1]=d*1.95+offset*2.1;
    }
    for(let i=0;i<wisps.p.length;i+=3)comb(wisps.p,i,wisps.p[i],wisps.p[i+1],wisps.p[i+2],1);
    const glints=wisps.mesh(node,mat);
    glints.geometry.setAttribute('glazeWeight',new T.BufferAttribute(new Uint8Array(wisps.p.length/3),1,true));
    glints.visible=false;glints.userData.impasto=true;glints.userData.artist=1;
  }
  const crown=s.mesh(node,mat),gaze=eyes.mesh(node,mat);gaze.position.y=.136;
  crown.geometry.userData.brow=brow;crown.geometry.userData.pigment='face';gaze.geometry.userData.pigment='eyes';
  if(!villager){
    crown.geometry=face(Surface,rgb);gaze.geometry=sitterEyes(Surface);
    crown.userData.natural=gaze.userData.natural=satin;
    crown.geometry.userData.sitter=gaze.geometry.userData.sitter=true;
  }
  // Loose fibres lag behind the animated head, their anchored roots
  // stay attached to the scalp without skinning the entire hair volume.
  let breeze;
  if(!villager){
    const curls=stray.mesh(node,mat),p=curls.geometry.attributes.position,rest=p.array.slice();
    curls.geometry.userData.pigment='hair';curls.userData.natural=satin;
    const weights=new Float32Array(p.count),painted=rest.slice();
    let brushed=-1;
    for(let i=0;i<p.count;i++){
      const y=p.getY(i);
      weights[i]=.018*(sat((.205-y)*5.5)+sat((y-.308)*21));
    }
    breeze=(t,motion,turn)=>{
      if(brushed!==mat.userData.mode){
        brushed=mat.userData.mode;
        if(!brushed)painted.set(rest);
        else for(let j=0;j<rest.length;j+=3)comb(painted,j,rest[j],rest[j+1],rest[j+2],brushed);
        if(brushed===5)settleTips(painted);
        p.array.set(painted);
      }
      const sway=-.41-.25*motion+.82*turn+.27*sin(t*3.2);
      for(let i=0;i<p.count;i++){
        const w=weights[i]*(brushed?.44:1);if(!w)continue;
        const x=painted[i*3],y=painted[i*3+1],z=painted[i*3+2],a=4.4*t+y*21+x*17;
        p.setXYZ(i,x+w*(sway+.36*sin(a)),y+w*.38*sin(a+1.2),z+w*(.26*cos(a)+motion*.37))
      }
      p.needsUpdate=true
    }
  }
  return {node,gaze,breeze,crown}
}
function belt(s){
  const path=[[-.163,1.426,-.084],[-.161,1.453,-.014],[-.157,1.438,.074],[-.14,1.398,.108],[-.099,1.331,.142],[-.067,1.272,.156],[-.023,1.207,.155],[.028,1.13,.14],[.086,1.056,.127],[.138,.996,.133],[.193,.916,.147]];
  for(const [list,back] of [[path,1],[[[-.163,1.426,-.081],[-.145,1.364,-.135],[-.104,1.31,-.156],[-.074,1.25,-.158],[.012,1.125,-.15],[.086,1.04,-.114],[.152,.973,-.097],[.201,.904,.022]],-1]]){
    const ribbon=(x,y,z,w)=>[x+w,y+w*.39,z+(.009+.029*sat((y-1.153)*13)*sat((1.45-y)*11))*back];
    s.panel(list.map(p=>[ribbon(...p,-.021),ribbon(...p,.021)]),0x6a371d);
    for(const w of [-.018,.018])s.tube(list.map(p=>ribbon(...p,w)),.0025,0xcf8440,4)
  }
  s.tube([[-.108,1.297,.19],[-.054,1.32,.195]],.0048,gold,6);
  s.tube([[-.099,1.277,.19],[-.044,1.303,.196]],.0048,gold,6)
}
function bag(parent,mat){
  const b=group(parent,.177,.956,.184);b.rotation.order='YXZ';
  const s=new Surface();
  // rounded gusset, saddle stitching, belt closures and a quiver of brushes
  s.loft([[-.221,.105,.044],[-.211,.136,.056],[-.174,.143,.06],[-.037,.137,.064],[-.01,.128,.05],[-.008,0,0]],0x793919,22);
  s.loft([[-.115,.122,.018,0,.053],[-.104,.137,.025,0,.054],[-.021,.142,.03,0,.051],[.005,.13,.057,0,.01],[.012,0,0]],leather,20);
  const clasp=s.p.length/3;
  s.tube([[-.121,-.104,.058],[-.087,-.112,.073],[.003,-.117,.076],[.083,-.112,.073],[.121,-.104,.058]],.004,0xf4b261);
  for(const a of [-1,1]){
    const x=.078*a;
    s.panel([[ [x-.014,-.174,.053],[x+.014,-.174,.053] ],[[x-.014,-.113,.079],[x+.014,-.113,.079]],[[x-.014,-.01,.083],[x+.014,-.01,.083]]],0x492417);
    s.tube([[x-.018,-.133,.075],[x-.018,-.106,.084],[x+.018,-.106,.084],[x+.018,-.133,.075],[x-.018,-.133,.075]],.0036,gold);
    s.oval(x,-.027,.085,.006,.006,.003,gold,6);
    s.oval(x,-.156,.065,.005,.005,.003,gold,6)
  }
  for(let i=0;i<3;i++){
    const z=.008-i*.015, x=.112+i*.012, ex=x+i*.013-.015, y=.106+.045*((i+1)%3);
    s.tube([[x,-.03,z],[ex,y,z]],.006,[0xebb97b,0x542a20,0xce833c][i]);
    s.tube([[ex,y-.018,z],[ex,y+.011,z]],.008,0xcca267);
    s.tube([[ex,y+.011,z],[ex+.004,y+.034,z],[ex+.006,y+.057,z]],[.008,.011,.001],[0xb0693a,0xd99029,0x39588b][i]);
  }
  // Rounded leather piping and a clasp with a stamped brass sun.
  for(let i=0;i<19;i++){
    const u=i/19,x=(u-.5)*.224;
    const height=-.103+.009*(2*u-1)**2,z=.082-.009*(2*u-1)**2;
    s.tube([[x,height,z],[x+.0079,height+.0006,z]],.00155,0xebbf8d,4)
  }
  s.tube([[-.125,-.124,.033],[-.123,-.193,.035],[-.104,-.205,.045],[0,-.209,.057],[.1,-.203,.048],[.126,-.193,.035],[.127,-.122,.034]],.0033,0xcb7f48);
  s.oval(0,-.066,.084,.025,.025,.005,0x6c351d,10).oval(0,-.064,.088,.021,.021,.006,gold,12)
   .oval(0,-.064,.093,.011,.011,.004,0x69391e,10);
  for(let i=0;i<8;i++){
    const a=TAU*i/8,r=i%2?.014:.022;
    s.tube([[0,-.064,.097],[r*sin(a),-.064+r*cos(a),.096]],.00184,0xfad394,4);
  }
  // Scuffed leather edge, dark gusset, corner rivets and double seams.
  // Metallic silhouettes taper at the light-facing edge of the flap.
  for(let sign of [-1,1]){
    s.tube([[.118*sign,-.015,.057],[.126*sign,-.043,.061],[.125*sign,-.088,.055],[.112*sign,-.109,.061]],
      [.003,.004,.004,.003],0xe9a456,5);
    s.tube([[.122*sign,-.13,.033],[.115*sign,-.186,.038],[.099*sign,-.202,.042],[.054*sign,-.211,.053]],
      [.004,.005,.006,.003],0xdd8a49,5);
    for(let i=0;i<6;i++)s.tube([[sign*.126,-.026-.012*i,.065-i*.001],
      [sign*.126,-.033-.012*i,.064-i*.001]],.00155,0xebbf8d,4);
    s.oval(.104*sign,-.187,.046,.006,.006,.004,gold,7);
    s.tube([[sign*.133,-.144,-.02],[sign*.143,-.138,.004],[sign*.141,-.122,.017],[sign*.139,-.04,.019]],
      [.002,.004,.007,.004],0x592619,5)
  }
  for(let i=0;i<s.p.length;i+=3){
    const y=s.p[i+1],x=s.p[i];
    let shadow=.72+.27*sat((y+.22)*5)-.27*sat((abs(x)-.096)*16);
    if(y<-.108)shadow-=.26*sat(1-(-.108-y)*24);
    for(let j=0;j<3;j++)s.c[i+j]*=max(.32,shadow)
  }
  // An ivory-edged notebook sits just inside the flap.
  for(let i=0;i<5;i++){
    const z=-.022+i*.0047;
    s.tube([[-.104,.009,z],[-.082,.022,z],[.079,.017,z],[.092,.007,z]],.0033,i===0||i===4?0x974737:0xf9cf91,4);
  }
  b.scale.set(1.155,1.155,1.155);Object.assign(s.mesh(b,mat).geometry.userData,{pigment:'bag',clasp});return b
}
function torso(node,mat,yarn){
  const c=new Surface();
  c.loft([[.88,.187,.134],[.962,.18,.13],[1.025,.165,.112],[1.061,.165,.111],[1.13,.164,.124],
    [1.223,.188,.14],[1.311,.202,.139],[1.392,.23,.11],[1.433,.198,.087],[1.47,.072,.062]],V,32,
    (a,p)=>[.003*sin(14*a+p),0,.87+.08*sin(13*a+p)+.08*cos(4*a)]);
  c.loft([[1.23,.188,.148],[1.254,.202,.153],[1.331,.223,.142],[1.412,.228,.11],[1.443,.193,.085],[1.475,.081,.075]],
    0x30404f,32,(a,p)=>[.003*sin(10*a+p),.018*sin(a)**2*(1-p),1-.1*cos(7*a)],-1.6,1.6);
  c.tube([[0,.908,.146],[0,1.07,.119],[0,1.18,.143],[0,1.23,.148]],.0025,W,5)
   .loft([[.949,.197,.143],[.959,.196,.143],[1.005,.183,.134],[1.014,.18,.13]],0x313d4a,28);
  for(const a of [-1,1]){
    c.panel([[[0,1.154,-.146],[.044*a,1.201,-.16]],[[.05*a,1.293,-.158],[.15*a,1.319,-.111]],
     [[.078*a,1.379,-.138],[.126*a,1.354,-.116]],[[.09*a,1.459,-.078],[.159*a,1.42,-.082]]],W);
    c.panel([[[.107*a,1.456,.029],[.162*a,1.39,-.06]],[[.079*a,1.506,.04],[.124*a,1.42,-.12]]],N);
    for(const y of [.98,1.094,1.209])c.oval(.034*a,y,y<1.17?-.135:-.149,.009,.009,.004,0xa1804d,7);
    c.oval(.09*a,.98,.126,.008,.008,.005,0xb88955,7)
  }
  c.panel([[[-.12,.956,.117],[.12,.956,.117]],[[-.13,.97,.123],[.13,.97,.123]],[[-.12,.998,.124],[.12,.998,.124]]],0x2c3545);
  for(let side of [-1,1]){
    const sign=side;
    c.tube([[sign*.108,1.396,.097],[sign*.145,1.35,.124],[sign*.126,1.292,.135],[sign*.136,1.251,.128]],.0033,0x384551,5);
    c.tube([[sign*.19,1.26,.055],[sign*.16,1.24,.098],[sign*.085,1.23,.14],[0,1.225,.154]],.0029,0x495160,5);
    c.oval(sign*.079,.976,.14,.012,.012,.006,0xd3984b,10);
    c.oval(sign*.079,.976,.146,.006,.006,.002,0x744727,8)
  }
  // Tailored storm yoke with turned edges. The lowered crescent
  // softens the transition from the shoulders to the leather strap.
  for(const a of [-1,1]){
    // The sleeve is set in with a corded seam.
    c.tube([[.150*a,1.462,.062],[.176*a,1.458,.030],[.186*a,1.457,-.004],[.176*a,1.452,-.040],[.150*a,1.440,-.074]],.0036,0x24344a,5);
  }
  const arc=t=>[.251*sin(t),1.221+.081*(1-cos(t)),.157*cos(t)+.01];
  c.net(42,4,(u,t)=>{
    const a=3.56*u-1.78;
    const d=arc(a),x=mix(d[0],.125*sin(a),t),z=mix(d[2],.1*cos(a),t);
    const y=mix(d[1],1.471,t)+.024*sin(t*PI)*sin(a)**2;
    const puff=sin(PI*t)*.042+.003*cos(15*a);
    return [x+sin(a)*puff,y,z+cos(a)*puff,0x40576b,u*.786,t*.2,
      (.59+.24*cos(a*3)+.125*sin(5*a+2*t)+.18*(1-t))*(1-.5*t*t)]
  });
  const border=Array.from({length:34},(_,i)=>arc(3.42*i/33-1.71));
  c.tube(border,.005,0x152033,4);
  c.tube(border.map(([x,y,z])=>[x*1.013,y+.009,z*1.021]),.0026,0x9b895f,4);
  for(let side of [-1,1]){
    const p=(u,y,z)=>[u*side,y,z];
    c.tube([p(.043,1.194,-.161),p(.104,1.305,-.142),p(.14,1.328,-.121),p(.098,1.341,-.139),p(.16,1.42,-.084)],
     [.0024,.0032,.004,.003,.0015],0x6a716b,5);
    for(let i=0;i<3;i++){
      const h=1.008+i*.084,z=-.137-.011*i;
      c.oval(.048*side,h,z,.013,.013,.004,0x121e2c,8)
       .oval(.048*side,h+.003,z-.004,.009,.009,.005,0xdda966,8)
    }
  }
  // Diffuse ambient occlusion in the folds under the collar, armpit
  // and at the edge of the yoke is part of the cloth in both renderers.
  for(let i=0;i<c.p.length;i+=3){
    const x=c.p[i],y=c.p[i+1],z=c.p[i+2];
    let shadow=1-.46*sat((y-1.29)*5.7)-.38*sat((abs(x)-.098)*10)*sat((1.377-y)*10);
    if(z>0&&y<1.225)shadow*=1-.56*sat((y-1.154)*14);
    for(let j=0;j<3;j++)c.c[i+j]*=max(.26,shadow)
  }
  belt(c);
  const body=c.mesh(node,mat);
  body.geometry.userData.pigment='coat';
  const paint=[relief(body,32,9,mat,false,85),relief(body,32,5,mat,false,50,330)];for(const f of paint)f();
  // The back is not a board: below the ribs it follows the hips.
  const {position,normal}=body.geometry.attributes,at0=position.array.slice(),out0=normal.array.slice();let straightened=true;
  const soft=[],share=[];for(let i=0;i<position.count;i++){const w=1-spine(at0[3*i+1]);if(w>.002){soft.push(3*i);share.push(w)}}
  const supple=hips=>{
    if(!hips&&straightened)return;straightened=!hips;
    const P=position.array,N=normal.array,e=hips?.elements;
    if(!hips){P.set(at0);N.set(out0)}
    else for(let k=0;k<soft.length;k++){
      const i=soft[k],w=share[k],v=1-w,x=at0[i],y=at0[i+1],z=at0[i+2],a=out0[i],b=out0[i+1],c=out0[i+2];
      P[i]=v*x+w*(e[0]*x+e[4]*y+e[8]*z+e[12]);P[i+1]=v*y+w*(e[1]*x+e[5]*y+e[9]*z+e[13]);P[i+2]=v*z+w*(e[2]*x+e[6]*y+e[10]*z+e[14]);
      N[i]=v*a+w*(e[0]*a+e[4]*b+e[8]*c);N[i+1]=v*b+w*(e[1]*a+e[5]*b+e[9]*c);N[i+2]=v*c+w*(e[2]*a+e[6]*b+e[10]*c);
    }
    position.needsUpdate=normal.needsUpdate=true;for(const f of paint)f();
  };
  // Rounded coils of the scarf overlap with a lifted, folded edge.
  const neck=new Surface();
  neck.loft([[1.407,.091,.092],[1.419,.154,.126],[1.437,.166,.146],[1.467,.177,.153],[1.481,.166,.139],
      [1.50,.162,.148],[1.52,.157,.15],[1.539,.144,.139],[1.558,.143,.126],[1.57,.14,.126],[1.583,.088,.08]],
    0xb71a39,48,(a,p)=>[.004*sin(a*8),.026*sin(a)*(1-p)+.017*sin(2*a+p*2.4),
      .82+.21*cos(9*a+p)+.26*sin(p*PI*5.2)]);
  for(let i=0;i<3;i++){
    const pts=[];for(let j=0;j<=32;j++){
      const a=j/32*TAU,r=.162-.012*i+.004*sin(a*8);
      pts.push([r*sin(a),1.437+i*.051+.018*sin(a+1.2*i)+.018*cos(2*a),r*cos(a)*.92])
    }
    neck.tube(pts,.012,[0x961327,0xbe2340,0xcc2647][i],7)
  }
  // The end is passed once over the collar and drawn tight. The loop is a band
  // of the same knitting, gathered in the middle, with the fold beneath it.
  for(const [cx,cy,cz,wide,ry,rz,from,to,ink,tilt] of [[-.092,1.484,.141,.108,.036,.036,-1.9,1.75,0xc4213f,.10],[-.088,1.451,.139,.094,.020,.030,-1.5,1.3,0x9c1a35,-.12]]){
    const yaw=-.52,cs=cos(yaw),sn=sin(yaw);
    neck.net(14,12,(u,t)=>{
      const q=2*u-1,a=mix(from,to,t),pinch=1-.30*cos(a)*(1-abs(q)*.4),pleat=.0042*sin(q*11+2*t)+.0025*sin(q*23-t*3);
      const x=wide*.5*q*pinch,out=(rz+pleat)*cos(a)-.010*q*q,up=(ry+pleat)*sin(a)+tilt*x;
      return [cx+x*cs+out*sn,cy+up,cz-x*sn+out*cs,ink,u*.8,t*.42,.60+.42*cos(a)**2+.16*sin(q*11+2*t)-.22*q*q]
    })
  }
  // Knit rows of the collar follow the wrapped direction.
  for(let i=0;i<49*11;i++){
    const u=neck.uv[2*i],v=neck.uv[2*i+1];
    neck.uv[2*i]=v*1.35;
    neck.uv[2*i+1]=u*1.43;
  }
  const knot=neck.mesh(node,mat);knot.userData.natural=yarn;knot.userData.collar=true;
  knot.geometry.userData.pigment='wrap';
  relief(knot,48,10,mat,true,32)();
  return supple
}
// How much of the chest's movement a height on the back takes part in.
const spine=y=>smoothstep((y-.94)/.33);
function makeArm(parent,mat,a,withBrush=false,satin=mat){
  const arm=group(parent,.196*a,1.375,0),elbow=group(arm,0,-.309,0),wrist=group(elbow,0,-.255,0);
  const folds=(q,p)=>[.006*sin(5*q+3*p)+.003*cos(q*3+p*18),.012*sin(q+8*p),
    (.9+.11*cos(q*6+p)+.08*cos(4*q-18*p))*(1-.52*sat(-a*sin(q)))];
  const top=new Surface().loft([[-.345,.05,.056],[-.316,.064,.071],[-.29,.068,.075],[-.266,.064,.071],
    [-.24,.068,.071],[-.19,.065,.072],[-.145,.073,.079],[-.082,.08,.092],[-.012,.076,.085],[.036,.06,.072],[.062,.016,.021]],0x2a3642,15,folds).mesh(arm,mat);
  const topDetail=relief(top,15,10,mat,false,39);topDetail();
  const c=new Surface();
  c.loft([[-.264,.046,.048],[-.253,.055,.057],[-.209,.057,.063],[-.174,.065,.068],[-.151,.062,.063],
    [-.108,.069,.075],[-.041,.067,.072],[-.014,.065,.071],[.012,.062,.069],[.034,.046,.052]],V,15,folds)
   .loft([[-.26,.058,.06],[-.249,.061,.061],[-.209,.062,.066],[-.2,.056,.06]],W,15);
  for(let j=0;j<2;j++)c.oval(a*.062,-.241+.019*j,0,.005,.006,.006,gold,6);
  c.tube([[.032*a,-.255,.049],[.058*a,-.254,.021],[.063*a,-.244,-.012],[.056*a,-.227,-.038]],
      [.0025,.004,.006,.003],0xb98043,5);
  c.tube([[0,-.209,.067],[.043*a,-.21,.055],[.063*a,-.208,.009],[.034*a,-.208,-.055]],.0033,0x5d727d,5);
  const forearm=c.mesh(elbow,mat);const lowDetail=relief(forearm,15,9,mat,false,33);lowDetail();
  const palm=new Surface();
  palm.loft([[-.095,.015,.029],[-.078,.019,.036],[-.043,.02,.038],[-.016,.021,.028],[.021,.026,.029]],skin,18);
  // Both halves of the sleeve share a ring at the elbow, turned half way.
  // The cloth folds inside the joint and stretches over the point of it.
  const upperRest=top.geometry.attributes.position.array.slice(),lowerRest=forearm.geometry.attributes.position.array.slice();
  const half=new T.Quaternion(),unit=new T.Quaternion(),turned=new T.Quaternion(),spot=new T.Vector3();
  const smooth=x=>sat(x)**2*(3-2*sat(x));
  function sleeve(){
    turned.copy(elbow.quaternion);
    for(const [mesh,rest,at,first] of [[top,upperRest,-.309,true],[forearm,lowerRest,0,false]]){
      const p=mesh.geometry.attributes.position,q=first?turned:half.copy(turned).invert(),bent=abs(turned.x);
      for(let i=0;i<p.count;i++){
        const x=rest[3*i],y=rest[3*i+1]-at,z=rest[3*i+2];
        const w=first?.5*smooth(1+y/.135):.5*smooth(1-abs(min(0,y))/.135);
        const k=first?.5*smooth(1-max(0,y)/.135):w;
        if(k<=0){p.setXYZ(i,x,y+at,z);continue}
        unit.identity().slerp(q,k);
        // Keep volume on the outside, press the inner fold together.
        const fold=1+k*bent*(z>0?.13:-.2),along=1-k*bent*.16*sat(-z*12);
        spot.set(x*(1+.07*k*bent),y*along,z*fold).applyQuaternion(unit);
        p.setXYZ(i,spot.x,spot.y+at,spot.z);
      }
      p.needsUpdate=true;mesh.geometry.computeVertexNormals();
    }
    if(mat.userData.mode){topDetail();lowDetail()}
  }
  // Two sets of knuckles with matching topology. Bend each fingertip
  // towards the shaft as the hand closes, also in the software renderer.
  const start=palm.p.length,closed=new Surface();
  for(let j=0;j<4;j++){
    const z=(j-1.5)*.017, l=[.145,.152,.147,.13][j],level=-.113-.6*z;
    palm.curve([[0,-.079,z],[a*.002,-.107,z],[-.009*a,-l+.008,z],[-.017*a,-l,z]],[.0092,.0088,.0078,.0035],skin,9);
    closed.curve([[0,-.079,z],[-.003*a,level-.005,z],[-.028*a,level-.005,z],[-.034*a,level+.015,z]],
      [.0092,.0088,.0078,.004],skin,9);
  }
  palm.curve([[0,-.041,-.021],[-.006*a,-.072,-.046],[-.017*a,-.091,-.046],[-.019*a,-.092,-.041]],[.015,.013,.01,.004],skin);
  closed.curve([[0,-.041,-.021],[-.023*a,-.063,-.042],[-.033*a,-.086,-.031],[-.037*a,-.094,-.018]],[.015,.013,.01,.005],skin);
  const hand=palm.mesh(wrist,mat);hand.geometry.userData.pigment='hand';if(satin!==mat)hand.userData.natural=satin;
  const position=hand.geometry.attributes.position;
  let curled=0;
  function grip(amount){
    if(abs(amount-curled)<.002)return;
    for(let i=0;i<closed.p.length;i++)position.array[start+i]=mix(palm.p[start+i],closed.p[i],amount);
    position.needsUpdate=true;hand.geometry.computeVertexNormals();curled=amount
  }
  let brush;
  if(withBrush){
    brush=new Surface().tube([[-.019,-.181,.119],[-.019,-.032,-.137]],[.004,.008],leather)
      .tube([[-.019,-.032,-.137],[-.019,-.011,-.173]],.009,gold)
      .tube([[-.019,-.011,-.173],[-.019,.005,-.199],[-.019,.019,-.218]],[.009,.012,.001],0xffda4b).mesh(wrist,mat);
    brush.name='Vincent’s brush';brush.geometry.userData.pigment='brush'
  }
  return {arm,elbow,wrist,brush,grip,sleeve}
}
function makeLeg(parent,mat,a){
  const hip=group(parent,a*.091,.911,0),knee=group(hip,0,-.423,0),ankle=group(knee,0,-.423,0);
  const wrinkles=(q,p)=>[.003*cos(q*6+5*p),.008*sin(q+5*p),.96+.12*cos(5*q+p)];
  new Surface().loft([[-.47,.022,.03],[-.433,.064,.076],[-.40,.065,.07],[-.35,.067,.079],[-.07,.085,.092],[.028,.084,.093]],N,12,wrinkles).mesh(hip,mat);
  const shin=new Surface();
  shin.loft([[-.4,.039,.037],[-.38,.054,.052],[-.346,.058,.059],[-.32,.052,.054],[-.29,.057,.062],
    [-.25,.056,.067,0,.01],[-.146,.064,.079,0,.017],[-.095,.061,.078,0,.012],[-.059,.064,.068],[-.027,.058,.065],[0,.057,.072],[.024,.048,.062]],0x253043,14,wrinkles);
  shin.loft([[-.432,.048,.045],[-.415,.055,.057],[-.363,.062,.064],[-.338,.065,.068]],0x43281f,14);
  shin.mesh(knee,mat);
  const foot=new Surface();
  foot.loft([[-.117,.002,.001,0,-.059],[-.115,.063,.14,0,-.059],[-.097,.064,.14,0,-.059]],0x170e0e,16)
    .loft([[-.096,.061,.135,0,-.059],[-.071,.063,.138,0,-.061],[-.049,.06,.122,0,-.049],
      [-.035,.051,.081,0,-.018],[.012,.052,.06],[.045,.048,.049]],0x57372a,16)
    .tube([[-.04,-.083,.042],[0,-.082,.07],[.04,-.083,.042]],.004,0x74472b);
  for(let i=0;i<3;i++)foot.tube([[-.035,-.028-.009*i,-.063-.021*i],[.035,-.023-.009*i,-.063-.021*i]],.003,0x96693f,5);
  foot.loft([[-.118,.06,.134,0,-.059],[-.11,.066,.148,0,-.059],[-.103,.066,.148,0,-.059],
    [-.099,.067,.145,0,-.059,0xb0753f],[-.096,.066,.142,0,-.059,0x67391c]],0x25191b,25);
  foot.loft([[.008,.058,.067],[.023,.061,.071],[.041,.059,.068],[.053,.052,.056]],0x4d3025,19)
      .tube([[-.03,-.05,.061],[-.022,.025,.067],[0,.045,.073],[.022,.025,.067],[.03,-.05,.061]],.0037,0x965931);
  for(let side of [-1,1]){
    foot.tube([[side*.054,-.082,.026],[side*.053,-.042,.016],[side*.055,-.014,.005],[side*.05,.03,.008]],.0026,0xc48749,4)
  }
  const boot=foot.mesh(ankle,mat),at=boot.geometry.attributes.position,flat=at.array.slice();
  let was=0;
  function flex(angle){
    if(abs(angle-was)<.003)return;was=angle;
    for(let i=0;i<at.count;i++){
      const y=flat[3*i+1]+.118,z=flat[3*i+2]+.128;
      const a=angle*sat(.5-z/.05),c=cos(a),s=sin(a);
      if(a<=0){at.setXYZ(i,flat[3*i],flat[3*i+1],flat[3*i+2]);continue}
      // The vamp wrinkles above the ball where the leather is compressed.
      const crease=.006*angle*sat(y*18)*sin(z*230)*exp(-((z/.03)**2));
      at.setXYZ(i,flat[3*i],-.118+y*c-z*s+crease,-.128+z*c+y*s);
    }
    at.needsUpdate=true;boot.geometry.computeVertexNormals();
  }
  return {hip,knee,ankle,flex}
}

// Raised, hand-laid brush marks follow animated mesh patches with bilinear
// coordinates. Their support is the actual moving surface, including hems.

// Short horizontal touches ripple along the same folds as the impasto layer.
// Each mark is attached to four vertices of a garment rather than the screen.
function relief(base,n,h,material,fabric,count,first=0){
  const wet=paintLayer(base,n,h,material,fabric,count,first,false);
  const broken=paintLayer(base,n,h,material,fabric,Math.round(count*.88),first,true);
  return ()=>{wet();broken()}
}
function paintLayer(base,n,h,material,fabric,count,first,monet){
  const reverse=fabric&&!base.userData.collar;
  const scroll=n===92&&!monet, wrapped=!!base.userData.collar;
  const marks=[],s=new Surface(), ink=fabric?
   [0xea5a48,0xb43850,0x651439,0x74132d,0xc5293c,0x9c1837,0xf07450]:
   [0x7dbbe5,0x4777b9,0x76b8b2,0x1b2b6b,0x21428b,0x111e4e,0x3a57a6,0x7faebb,0xd7b661,0x3d66a6,0x265188];
  let seed=58293+n*7+first;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  if(monet)touches(s,marks,n,h,count,first,fabric,base.userData.collar);
  else for(let i=0;i<count;i++){
    const u=fabric?.07+.86*rand():rand(),v=rand()*.85;
    const arc=fabric?(rand()-.5)*.117:.038*sin(u*15+v*5);
    const length=fabric?.042+.16*rand():.091+.232*rand();
    const w=fabric?.035+.056*rand():(.006+.012*rand())*34/min(38,n);
    const pigment=ink[Math.floor(rand()*ink.length)];
    const phase=rand()*6.28,travel=(fabric?.31:1.75/min(n,38))*(.36+.77*rand());
    const height=.008+.006*rand();
    // Reserve room on the lower back for the crest of a spiral. On
    // either flank the large vertical marks turn inward as if in a gust.
    if(scroll&&Math.hypot((u-.477)*7,(v-.357)*2.8)<.65)continue;
    s.net(3,5,(q,t)=>{
      const f=sin(t*PI),half=f**.55;
      const wake=scroll?.049*sin(PI*t)*sin((u-.471)*16)*sat(2.2-5*abs(u-.48)-2*v):0;
      // Follow each coil of the neck wrap across the shoulders. The
      // trailing scarf ends keep their longer strokes along the warp.
      const along=wrapped?.114+.064*sin(phase):travel;
      const x=(wrapped?sat(u+(t-.5)*along):sat(u+wake+arc*sin(t*PI+phase)+(2*q-1)*w*(.04+half)))*(n-.0001);
      const y=(wrapped?sat(v+(1-2*q)*w*(.14+.86*half)+.035*sin(t*4+phase)):
        sat(v+t*length))*(h-.0001);
      const a=Math.floor(x),b=Math.floor(y),p=b*(n+1)+a;
      const d=x-a,e=y-b;
      const lift=.003+height*(.27+.73*f)*(q>.2&&q<.8?1:.14);
      marks.push([p+first,(1-d)*(1-e),d*(1-e),(1-d)*e,d*e,lift]);
      return [0,0,0,pigment,u+(.055+.025*cos(phase))*q,v+t*length*1.38,q<.1?.43:q<.5?.96:q<.86?1.39:.76];
    })
  }
  if(scroll){
    // A reduced echo of the sky winds around the pleats. These are
    // separate tapered ridges of paint with their own cast shadows.
    const blues=[0x1f3166,0x3169b6,0x92c4dd,0x48559b,0x112877,0x6a9ec2,0xc0dfc8];
    const lights=[0xb09d46,0xf5c553,0xf9df82,0xfaeea7,0xa6955f];
    for(let i=0;i<53;i++){
      const centre=i>=42, radius=centre?.043*rand():.032+.127*(i/42)**.71;
      const angle=i*2.39,travel=1.48+rand()*.84;
      const pigment=centre?lights[i%5]:blues[(3*i)%7];
      const width=centre?.009+.006*rand():.006+.014*rand();
      const depth=.012+.001*(i%9)+.008*centre;
      s.net(3,8,(q,t)=>{
        const arc=angle+travel*(t-.5),f=sin(PI*t)**.54;
        const r=max(0,radius*(.73+.54*t)+width*(2*q-1)*f);
        const dx=r*cos(arc),dy=r*sin(arc);
        const row=3.85+dy*8.46+.33*sin(8*dx);
        const x=n*(.47+dx*.735+.013*sin(23*dy)),y=row;
        const a=Math.floor(x),b=Math.floor(y),p=b*(n+1)+a;
        const d=x-a,e=y-b;
        const lift=depth+f*(q===0||q===1?.001:.012);
        marks.push([p,(1-d)*(1-e),d*(1-e),(1-d)*e,d*e,lift]);
        return [0,0,0,pigment,i*.029+.068*q,angle*.11+.219*t, q===0?.37:q<.55?.92:q<.93?1.41:.76]
      })
    }
  }
  const m=s.mesh(base,material);m.frustumCulled=false;
  m.userData.impasto=true;m.userData.artist=monet?2:1;
  if(monet){
    const glaze=new Uint8Array(m.geometry.attributes.position.count);
    m.geometry.setAttribute('glazeWeight',new T.BufferAttribute(glaze,1,true));
  }else{
    const col=m.geometry.attributes.color,glaze=new Uint8Array(col.count);
    for(let i=0;i<col.count;i++){
      if(scroll&&col.getX(i)>.23&&col.getX(i)>col.getZ(i)*1.3){
        glaze[i]=87;col.setXYZ(i,col.getX(i)*1.57,col.getY(i)*1.38,col.getZ(i)*1.31)
      }else glaze[i]=fabric?53:29;
    }
    m.geometry.setAttribute('glazeWeight',new T.BufferAttribute(glaze,1,true));
  }
  // Animated brush weights are immutable. Pack them once to avoid
  // chasing a separate JS array for each bristle on each frame.
  const weights=new Float32Array(marks.length*6);
  for(let i=0;i<marks.length;i++)weights.set(marks[i],i*6);
  marks.length=0;
  const dest=m.geometry.attributes.position,normal=m.geometry.attributes.normal;
  return ()=>{
    m.visible=material.userData.mode===m.userData.artist;
    if(!m.visible&&m.userData.ready)return;
    m.userData.ready=true;
    const src=base.geometry.attributes.position.array,norm=base.geometry.attributes.normal.array;
    const delta=3*(n+1);
    for(let j=0,i=0;i<weights.length;j++,i+=6){
      const p=weights[i],k0=weights[i+1],k1=weights[i+2],k2=weights[i+3],k3=weights[i+4],lift=weights[i+5];
      for(let d=0;d<3;d++){
        const a=p*3+d,b=a+delta;
        const axis=k0*norm[a]+k1*norm[a+3]+k2*norm[b]+k3*norm[b+3];
        normal.array[3*j+d]=reverse?-axis:axis;
        dest.array[3*j+d]=k0*src[a]+k1*src[a+3]+k2*src[b]+k3*src[b+3]+normal.array[3*j+d]*lift;
      }
    }
    // The silhouette uses the actual ridge geometry, but a smoothly
    // interpolated normal keeps the oil glint stable as folds flex.
    dest.needsUpdate=normal.needsUpdate=true
  }
}
// Exact response of a damped mass to a new target for one timestep.
// Each centreline tangent is a mass on a torsional spring. Integration
// in material space keeps the wool inextensible even at low frame rates.
function lag(axis,i,want,frequency,dt){
  if(dt===0){axis[i]=want;axis[i+1]=0;return want}
  const offset=axis[i]-want,vel=axis[i+1],d=exp(-frequency*dt),k=vel+frequency*offset;
  axis[i+1]=(vel-k*dt*frequency)*d;
  return axis[i]=want+(offset+k*dt)*d
}
function tails(parent,mat,yarn,wears){
  const meshes=[];
  for(const short of [false,true]){
    const s=new Surface(), n=22,h=38;
    // The scarf is a pleated ribbon. Its two tails separate in the wind.
    s.net(n,h,(u,f,j,i)=>{
      const band=j===h-3||j===h-6;
      const sprig=abs(j-h+4)+abs(i-n/2)===2;
      const stripe=j===h-1||j===h-7;
      const c=sprig?0xffbf83:stripe?0xe66547:band?0x640f27:i===0||i===n?0x531027:i===1||i===n-1?0xd54748:short?0x941435:0xb9173c;
      return [u,f,0,c,(short?.18:.23)*u,(short?.86:1.55)*f,
        (1+.163*sin(15*u+3*f)+.064*cos(i*PI))*(.61+.44*min(1,10*f))]
    });
    const tufts=[];
    for(let i=1;i<n;i+=2){
      const offset=s.p.length/3,thread=.046+.013*sin(11*i);
      tufts.push({offset,i,thread});
      s.net(4,4,(q,t)=>[q,t,0,i%3?0x821634:0xaf2842,.014*q,.051*t,1+.31*sin(TAU*q)]);
    }
    const m=s.mesh(parent,mat);m.frustumCulled=false;m.userData.natural=yarn;
    m.geometry.userData.pigment='scarf';
    meshes.push({m,n,h,short,tufts,
      detail:relief(m,n,h,mat,true,short?23:43)})
  }
  // Few threads carry the many: the solver moves a coarse net and the knitted
  // surface is drawn through it.
  const strips=meshes.map(({short,n,h},k)=>{
    const strip=new Strip({rows:short?16:26,cols:5,length:short?.68:1.12,width:short?.125:.172});
    return {strip,net:weave(strip.rows,5,h,n),drift:new Float64Array(6*meshes[k].tufts.length)};
  });
  const wearer=makeWearer(wears),here=new T.Matrix4(),inverse=new T.Matrix4(),before=new T.Matrix4(),jump=new T.Matrix4();
  const a=v(),b=v(),c=v(),blow=v(),nets=meshes.map(({n,h})=>new Float32Array(3*(n+1)*(h+1)));let placed=false;
  // Where the ends leave the knot, and which way their edges point.
  const knots=[{x:-.126,y:1.462,z:.158,ax:.030,az:.018},{x:-.062,y:1.456,z:.178,ax:.026,az:.010}];
  return (t,{wind=0,calm=1,speed=0,frame=.016,world=0,ground=-1e9,robe=null})=>{
    wearer.read();wearer.robe=robe;here.copy(parent.matrixWorld);inverse.copy(here).invert();
    // Put somewhere else in one frame: take the folds along.
    a.setFromMatrixPosition(here);b.setFromMatrixPosition(before);
    if(placed&&a.distanceTo(b)>.7+abs(speed)*frame*1.6){jump.copy(before).invert().premultiply(here);for(const {strip} of strips)if(strip.ready){strip.carry(jump);const q=new T.Vector3();for(let k=0;k<strip.top.length;k+=3){q.fromArray(strip.top,k).applyMatrix4(jump).toArray(strip.top,k)}}}
    before.copy(here);placed=true;
    // Indoors the air stands almost still. Out in the paintings it always has
    // somewhere to go: mostly past her shoulder, partly where the picture wants.
    const [strength,rise,gravity]=[[.10,0,9.8],[1.75,.16,9.8],[1.05,.2,8.2],[.85,.06,9.8],[1.4,.1,9.8],[1.05,.62,4.6]][world]||[1,.1,9.8];
    blow.set(-.62,rise,.82).transformDirection(here).multiplyScalar(strength);blow.y=rise*strength;blow.x+=1.5*wind+(world?.45*strength:0);
    const swell=1+calm*(.34*sin(.83*t)+.24*sin(1.93*t+1.1)+.13*sin(4.1*t)),lively=calm*(.05+.52*strength);
    const air=(x,y,z,f,w)=>{
      // Gusts wander through the room, so the wave travels down the cloth.
      const q=3.1*t-4.6*y+1.7*x+2.3*z,e=lively*(.35+.65*f);
      w[0]=blow.x*swell+e*(sin(q)+.5*sin(2.3*q+1.4*t));w[1]=blow.y*swell+.45*e*sin(1.31*q+2.);w[2]=blow.z*swell+e*(cos(.87*q+.6*t)+.4*sin(2.9*q));
    };
    for(let k=0;k<meshes.length;k++){
      const {m,n,h,tufts,detail,short}=meshes[k],{strip,net,drift}=strips[k],o=knots[+short],top=[];
      for(let i=0;i<5;i++){const q=i/2-1;a.set(o.x+o.ax*q,o.y+.006*q,o.z+o.az*q-.012*q*q).applyMatrix4(here);top.push(a.x,a.y,a.z)}
      // The short end lies closest to the coat, the long one on top of it.
      wearer.gap=short?.027:.040;
      strip.advance(frame,top,{gravity,wind:air,push:wearer.push,floor:ground+.012});
      const p=m.geometry.attributes.position,s=strip.p,g=nets[k],e=inverse.elements,row=3*(n+1);
      for(let i=0;i<net.length;i++){
        const w=net[i];let x=0,y=0,z=0;for(let j=0;j<w.length;j+=2){const d=w[j],u=w[j+1];x+=s[d]*u;y+=s[d+1]*u;z+=s[d+2]*u}
        g[3*i]=e[0]*x+e[4]*y+e[8]*z+e[12];g[3*i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];g[3*i+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
      }
      for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
        const f=j/h,q=i/n*2-1,at=3*(j*(n+1)+i),d=j<h?at+row:at,u=j?at-row:at,r=i<n?at+3:at,l=i?at-3:at;
        a.set(g[d]-g[u],g[d+1]-g[u+1],g[d+2]-g[u+2]);b.set(g[r]-g[l],g[r+1]-g[l+1],g[r+2]-g[l+2]);c.crossVectors(a,b).normalize();a.normalize();
        // Deep pleats where the wool leaves the knot. Further down only the
        // heavy, slightly rolled edge and the ribs of the knitting are left.
        const ridge=.013*exp(-7*f)*sin(q*9.4+.6)+.0032*cos(q*7+3*f)*sat(9*f)-.008*q**8,tassel=j===h?.007*abs(sin(i*1.8)):0;
        p.setXYZ(j*(n+1)+i,g[at]+c.x*ridge+a.x*tassel,g[at+1]+c.y*ridge+a.y*tassel,g[at+2]+c.z*ridge+a.z*tassel);
      }
      // Every tassel is a small pendulum of its own.
      const last=3*h*(n+1),step=min(.034,frame);
      for(const [w,{offset,i,thread}] of tufts.entries()){
        const at=last+3*i,d=6*w,cc=3*(strip.rows*5+min(4,Math.round(i/n*4)));
        a.set(g[at]-g[at-row],g[at+1]-g[at-row+1],g[at+2]-g[at-row+2]).normalize();
        b.set(0,-1,0).transformDirection(inverse);c.set(s[cc]-strip.q[cc],s[cc+1]-strip.q[cc+1],s[cc+2]-strip.q[cc+2]).multiplyScalar(-88).add(blow).transformDirection(inverse);
        const pace=min(1,.16*c.set(s[cc]-strip.q[cc],s[cc+1]-strip.q[cc+1],s[cc+2]-strip.q[cc+2]).multiplyScalar(-88).add(blow).length());c.transformDirection(inverse);
        a.multiplyScalar(.8).addScaledVector(b,.75).addScaledVector(c,.9*pace).normalize();
        const kk=[a.x+.10*calm*sin(2.3*t+1.7*i),a.y,a.z+.10*calm*cos(1.9*t+2.1*i)];
        for(let x=0;x<3;x++){if(!drift[d]&&!drift[d+1]&&!drift[d+2])drift.set(kk,d);drift[d+3+x]+=((kk[x]-drift[d+x])*170-drift[d+3+x]*7.5)*step;drift[d+x]+=drift[d+3+x]*step}
        const idx=h*(n+1)+i,x0=p.getX(idx),y0=p.getY(idx),z0=p.getZ(idx);
        c.fromArray(drift,d);const ll=c.length()||1;c.multiplyScalar(1/ll);
        for(let j=0;j<5;j++)for(let q=0;q<5;q++){
          const f=j/4,w0=(1-.7*f)*.0046,u=q*TAU/4+f*4,l=thread*f;
          // The root follows the cloth, the tip follows the air.
          p.setXYZ(offset+j*5+q,x0+(a.x*(1-f)+c.x*f)*l+w0*sin(u),y0+(a.y*(1-f)+c.y*f)*l+.3*w0*cos(u),z0+(a.z*(1-f)+c.z*f)*l+w0*cos(u));
        }
      }
      p.needsUpdate=true;m.geometry.computeVertexNormals();detail();
    }
  }
}
function coat(parent,mat,chest){
  const s=new Surface();
  // A finer hem keeps the dripping silhouette rounded even as it flows.
  const sides=92;
  const folds=(a,k)=>{
    const pleat=cos(11*a+.77*sin(3*a+1.7*k)+.49*k);
    const roll=sin(5*a-2*k);
    return [(1-k)*(.018*pleat+.007*roll+.005*cos(21*a-2*k)),
      (1-k)*(.017*sin(4*a)+.019*sin(2*a-1.2)-.026*cos(a)),
      (.84+.235*pleat+.107*roll+.065*cos(23*a-k))*(1-.42*sat((k-.56)*2.1))]
  };
  s.loft([[.36,.293,.245,0,.033,N],[.374,.302,.249,0,.036,0x364653],
    [.39,.3,.246,0,.036],[.46,.275,.229,0,.029],[.55,.257,.206,0,.02],[.68,.227,.177,0,.013],
    [.82,.212,.158,0,.003],[.89,.2,.145],[.972,.184,.128],[1.004,.178,.114]],V,sides,folds,-PI+.018,PI-.018);
  // Darts, folded welts and hand-stitched hem share the coat simulation.
  const shell=(i,j,extra=0)=>{
    const at=(Math.round(i*sides/38)+j*(sides+1))*3,x=s.p[at],y=s.p[at+1],z=s.p[at+2],k=1+extra/Math.max(.09,Math.hypot(x,z));
    return [x*k,y,z*k]
  };
  for(let j of [1,2]){
    s.tube(Array.from({length:39},(_,i)=>shell(i,j,.004)),.0027,j===1?0x121f29:0x5b5f5e,4)
  }
  for(const side of [-1,1]){
    const p=(u,v)=>shell(19+u*side,v,.005);
    s.tube([p(4,1),p(4,2),p(4,3),p(4,4),p(4,5),p(4,6),p(4,7),p(4,8)],.0024,0x1e2334,4);
    s.tube([p(9,5),p(10,6),p(11,7)],[.005,.014,.006],0x112036,7);
    s.tube([p(9,5),p(10,6),p(11,7)],.0072,0x344752,5)
  }
  s.tube([shell(19,1,.005),shell(19,2,.005),shell(19,3,.005),shell(19,4,.005),shell(19,5,.005),shell(19,6,.005),shell(19,7,.005),shell(19,8,.005)],.0028,0x3c4653,5);
  // Quilted edging and a hand-stitched wheat stalk on the left hem.
  // These vertices follow the same wind simulation as the main overcoat.
  for(let k=0;k<36;k++){
    const a=18+(k-18)*.47,b=a+.29;
    s.tube([shell(a,2,.008),shell(b,2,.008)],.0024,0xb89767,4);
  }
  for(const dir of [-1,1]){
    const p=(x,y)=>shell(19+dir*x,y,.009);
    s.tube([p(4,2),p(4.5,3),p(5,4),p(4.5,5)],[.0024,.0036,.0032,.0002],0x92815f,4);
    for(let j=2;j<5;j++){
      const n=4+.47*(j-2),a=p(n,j),b=p(n+.57,j+1),c=p(n-.52,j+1);
      const mid=q=>a.map((v,i)=>.5*(v+q[i])+(i===2?.003:0));
      for(const q of [b,c])s.tube([a,mid(q),q],[.001,.008,.001],j===2?0xa38c61:0x827659,5);
    }
  }
  // Dark facings show beneath the front opening when the knees part.
  const seam=(i,j)=>{
    const a=((sides+1)*j+i)*3;return s.p.slice(a,a+3)
  };
  s.net(5,8,(u,t,j)=>{
    const a=seam(0,j),b=seam(sides,j);
    return [mix(a[0],b[0],u)+(u-.5)*.11,a[1]+.005,mix(a[2],b[2],u)+.013+.09*(u-.5)**2,N,u*.15,t*.61]
  });
  // Carry the museum's celestial arc into the lining of the coat.
  const outline=(f,k)=>shell(19+f,2,.011).map((n,i)=>n+(i===1?k:0));
  for(let j=0;j<16;j++){
    const a=(j-8)*.5,b=a+.5;
    s.tube([outline(a,.031+.023*cos(a*.8)),outline(b,.031+.023*cos(b*.8))],.0024,0xb48f53,4);
    if(j%2===0&&abs(a)<3.1)s.oval(...outline(a,.033+.023*cos(a*.8)),.006,.006,.005,0xebbc79,5)
  }
  const m=s.mesh(parent,mat), p=m.geometry.attributes.position, base=p.array.slice();
  m.geometry.userData.pigment='hem';
  m.frustumCulled=false;
  const detail=relief(m,sides,9,mat,false,294);
  const trail=new Float32Array(6),bend=v();
  // The cut of the bell without its pleats, for the cloth in the garden.
  const cut=[[.36,.293,.245,.033],[.374,.302,.249,.036],[.39,.3,.246,.036],[.46,.275,.229,.029],[.55,.257,.206,.02],[.68,.227,.177,.013],[.82,.212,.158,.003],[.89,.2,.145,0],[.972,.184,.128,0],[1.004,.178,.114,0]];
  const bell=y=>{let i=0;while(i<cut.length-2&&y>cut[i+1][0])i++;const a=cut[i],b=cut[i+1],f=sat((y-a[0])/(b[0]-a[0]));return [1,2,3].map(k=>mix(a[k],b[k],f))};
  let robe,was=new T.Matrix4(),inverse=new T.Matrix4(),moved=new T.Matrix4(),balls=new Float64Array(64);
  const joints=[v(),v(),v()];
  const swing=(t,dt,skin,legs,{wind=0,calm=1,speed=0,stride=0})=>{
    robe??=(swing.robe=new Robe(bell).fit(base));
    const world=parent.matrixWorld,g=robe.goal,s=robe.rest,n=robe.plain,open=.3+.7*stride;
    for(let i=0;i<s.length;i+=3){bend.set(mix(n[i],s[i],open),s[i+1],mix(n[i+2],s[i+2],open));skin(bend).applyMatrix4(world).toArray(g,i)}
    // Put somewhere else in one frame: take the folds along.
    if(robe.ready&&Math.hypot(was.elements[12]-world.elements[12],was.elements[14]-world.elements[14])>.5+speed*dt*1.6){moved.copy(was).invert().premultiply(world);robe.carry(moved)}
    was.copy(world);
    let k=0;const ball=(a,b,u,r)=>{bend.lerpVectors(a,b,u);balls[k++]=bend.x;balls[k++]=bend.y;balls[k++]=bend.z;balls[k++]=r};
    for(const {hip,knee,ankle} of legs){
      joints[0].setFromMatrixPosition(hip.matrixWorld);joints[1].setFromMatrixPosition(knee.matrixWorld);joints[2].setFromMatrixPosition(ankle.matrixWorld);
      for(const [u,r] of [[.3,.122],[.55,.118],[.8,.112],[1,.106]])ball(joints[0],joints[1],u,r);
      for(const [u,r] of [[.22,.102],[.45,.100],[.7,.088]])ball(joints[1],joints[2],u,r);
    }
    robe.advance(dt,balls.subarray(0,k),(x,y,z,low,w)=>{
      const q=2.3*t-3.7*y+1.3*x+1.9*z,e=calm*low*(.25+.35*abs(wind));
      w[0]=calm*(.9*wind+.3)+e*sin(q);w[1]=.3*e*sin(1.31*q+2);w[2]=.25*calm+e*cos(.87*q+.6*t);
    });
    robe.drape(inverse.copy(world).invert(),p.array);
    p.needsUpdate=true;m.geometry.computeVertexNormals();detail();
  };
  return Object.assign((t,stride,run,legs,turn,dt,wind=0,lap=0)=>{
    chest.updateMatrix();const l=legs[0].kz,r=legs[1].kz;
    const curl=lag(trail,0,-.153*turn+.079*wind+.019*stride*sin(5*t),10,dt);
    const rear=lag(trail,2,.095*stride+.091*run+.048*abs(wind),13,dt);
    const ripple=lag(trail,4,l-r,16,dt);
    const k=min(l,r),front=min(0,k+.052)*.95;
    const kneeHeight=max(.2,.951-legs[l<r?0:1].ky);
    for(let i=0;i<p.count;i++){
      const x=base[3*i],y=base[3*i+1],z=base[3*i+2],f=sat((.914-y)*1.84);
      const side=sat(.5+x*4.8),blend=sat(.5-z*8);
      const light=sin(6*t+8*z+9*x-6*y);
      const flare=rear*sat(z*4.1)*f*f;
      const twist=.39*ripple*f;
      // Drape from the waist around the forward knee. The tension
      // spreads into the adjacent panel before relaxing into the hem.
      const weight=sat((.981-y)/kneeHeight);
      const arch=weight*(2-weight)*(.93+.07*sin(f*PI));
      const fabric=sat(abs(z)*7.5),toward=mix(1,.74,sat(6*x*(l<r?1:-1)));
      const lower=mix(1,.62,sat((f-.59)*2.1)*run);
      const sweep=mix(max(0,max(l,r)-.117)*f*.63,front*arch*toward*lower,blend)*fabric;
      const drop=mat.userData.mode===5?f*f*(.045+.146*(.5+.5*sin(Math.atan2(x,z)*7+1.6*sin(.83*t)+2*y))**3):0;
      p.setXYZ(i,x+.06*drop*sin(t*3)+f*(.005*sin(2*t)+stride*(.017*light+.1*x))
          +f*f*(curl+.077*ripple+.014*wind*light)+.25*flare*x+z*twist,
        y-drop+lap*(.30*f*f+.05*f)+stride*f*(.016*light+.038*run)+.37*flare+curl*x*f*.72+.15*twist*(side-.5),
        z+f*(.007*light+stride*mix(.025,-.009,blend))+sweep*(.94+.13*run)-(.017*stride+.009*run)*weight*blend*fabric+drop*.15+flare
          +.097*f*ripple*(side-.5)-x*twist);
      // The waistband is sewn to the bodice. It leans, turns and stretches with
      // the chest, and hands the movement on to the pleats below.
      if(y>.72){const w=smoothstep((y-.72)/.21);bend.set(p.getX(i),p.getY(i),p.getZ(i));const X=bend.x,Y=bend.y,Z=bend.z;bend.applyMatrix4(chest.matrix);// Never further in than the hips are.
        const depth=mix(Z,bend.z,w);p.setXYZ(i,mix(X,bend.x,w),mix(Y,bend.y,w),y>.985?depth:Z<0?min(Z,depth):max(Z,depth))}
    }
    p.needsUpdate=true;m.geometry.computeVertexNormals();detail()
  },{swing})
}

// Attachments use the existing neck and shoulder joints, so head turns,
// footfall and gestures are retained in every three-dimensional painting.
function wardrobes(root,body,upper,head,satchel,arms){
  const hat=group(head),ruff=group(upper),garden=group(head),tide=group(upper),sand=group(upper);
  const gold=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0xf5c772,shininess:71});
  const fur=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const pastel=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const flat=new T.Mesh(new T.PlaneGeometry(1.23,.74).rotateX(-PI/2),
    new T.MeshBasicMaterial({color:0x8c1732,side:T.DoubleSide,fog:false}));
  flat.position.y=.16;root.add(flat);
  // A small counter-colour inside the moving field repeats its
  // instrument even after the HUD has faded into the canvas.
  function pianoKey(count){
    const signs=[],ink=[],indices=[];
    function field(x,z,w,d,y,c){
      const i=signs.length/3,colour=new T.Color(c);
      signs.push(x,y,z,x+w,y,z,x+w,y,z+d,x,y,z+d);
      for(let n=0;n<4;n++)ink.push(colour.r,colour.g,colour.b);
      indices.push(i,i+1,i+2,i,i+2,i+3);
    }
    field(-.67,-.427,1.34,.854,-.013,0xfffcf4);
    if(count===1)field(-.113,-.26,.226,.52,.011,0xf6d335);
    if(count===2)for(const x of [-.144,.144])field(x-.103,-.103,.206,.206,.011,0xfbf7ea);
    if(count===3)for(const x of [-.208,0,.208])field(x-.07,-.19,.14,.38,.011,0x354996);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(signs,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(ink,3));
    geo.setIndex(indices);return geo
  }
  const keyShapes=[1,2,3].map(pianoKey);
  const marker=new T.Mesh(keyShapes[0],new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false}));
  marker.name='Färgens motstämma';flat.add(marker);
  let seed=873212;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

  // A low felt cap with a bent crown, ermine mantle and stitched leather ties.
  const felt=new Surface(),pelts=new Surface();
  felt.loft([[.219,.132,.137],[.247,.157,.157],[.269,.153,.151],[.313,.132,.132,-.013,.003],[.349,.118,.116,-.042,.022],
     [.362,.085,.081,-.067,.035],[.355,.043,.045,-.081,.059],[.346,.005,.005,-.089,.061]],0x362319,32,
     (a,f)=>[.009*cos(7*a+4*f),.009*sin(a+1.6)+.002*cos(11*a),.8+.16*cos(7*a)]);
  felt.loft([[.212,.139,.149],[.221,.155,.16],[.24,.162,.169],[.264,.156,.159],[.272,.14,.145]],0x5c4230,38,
     (a,f)=>[.003*sin(14*a),.013*sin(a+1.6),.83+.14*sin(16*a)]);
  felt.oval(.143,.24,.059,.012,.018,.014,0xc7944c);
  felt.tube([[.143,.24,.06],[.165,.269,.093],[.196,.293,.154],[.213,.303,.174]],[.004,.012,.008,.001],0x9b5430);
  // Scumbled dots of snow catch in the seams of the felt.
  for(let i=0;i<32;i++){
    const a=TAU*(i+.22)/32,r=.161+.003*sin(14*a);
    const y=.244+.013*sin(a+1.6)+.002*cos(12*a);
    const hem=t=>[(r+.002)*sin(t),y,(r+.008)*cos(t)];
    felt.tube([hem(a-.056),hem(a),hem(a+.061)],[.0003,.00163,.0003],
      i%3?0x866044:0xb09567,4);
    if(i%3===1)felt.oval(.132*sin(a)-.013,.318+.003*sin(3*a),.132*cos(a)+.002,
      .0034,.0025,.0048,0xc3ac8c,5)
  }
  felt.mesh(hat,fur);hat.scale.set(1.075,1.05,1.11);
  pelts.loft([[1.28,.245,.155],[1.3,.275,.175],[1.36,.282,.18],[1.42,.235,.159],[1.466,.145,.12]],
    0x614835,40,(a,f)=>[.004*sin(a*22),.032*sin(a-1)+.013*sin(9*a)*(1-f),.79+.18*cos(a*14)]);
  for(let i=0;i<113;i++){
    const a=TAU*i/113,w=.01+.018*rand(),x=.257*sin(a),z=.167*cos(a),y=1.327+.026*sin(a-1);
    const tint=[0x4c3021,0x76513a,0x806346,0x3e2c1f,0x584232][i%5];
    pelts.tube([[x*.91,y+.083,z*.91],[x*1.04,y+.042,z*1.03],[x*1.061,y-.013,z*1.06],[x,y-.025-rand()*.052,z]],
      [.008,w,w*.71,.0004],tint,5)
  }
  for(const a of [-1,1]){
    pelts.tube([[a*.088,1.396,-.169],[a*.038,1.364,-.196],[0,1.362,-.196],[a*.026,1.26,-.176]],.0048,0xae7746);
    pelts.oval(a*.079,1.386,-.168,.012,.012,.008,0xb08348)
  }
  pelts.mesh(ruff,fur);

  // A light water-garden bonnet woven from translucent-looking glazes,
  // with a small cluster of shell pink flowers. Bright horizontal dabs
  // detach from the coat hem like reflections breaking on a current.
  const straw=new Surface();bonnet(straw);
  const wicker=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map:swatch(2),fog:false});
  straw.mesh(garden,wicker);garden.scale.set(1.25,1.08,1.28);
  const spray=new Surface(),glaze=[0x63afae,0xadced9,0xa7cca7,0x9775a8,0xf2cebe,0x70c3c4];
  for(let i=0;i<56;i++){
    const a=rand()*TAU,r=.32+.145*rand(),y=.36+.31*rand(),length=.077+.19*rand();
    const cx=sin(a)*r,cz=cos(a)*r,dx=cos(a)*length,dz=-sin(a)*length;
    spray.tube([[cx-dx*.4,y,cz-dz*.4],[cx,y+.009,cz],[cx+.6*dx,y-.009,cz+.6*dz]],[.0003,.007+.007*rand(),.001],glaze[i%6],4)
  }
  const current=spray.mesh(tide,pastel);
  const pollen=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false});
  const gardenDabs=new Surface();
  for(let i=0;i<42;i++){
    const a=2.398*i,r=.352+.068*cos(53*i),y=.37+.23*(1+sin(11.6*i));
    const x=r*sin(a),z=r*cos(a),sun=[0xffebad,0xd78bad,0xfcf1cf,0xbdabd7,0xf1ad99];
    gardenDabs.tube([[x,y,z],[x+.04*cos(a),y+.036,z-.05*sin(a)],[x+.054*cos(a),y+.124,z-.066*sin(a)]],
      [.004,.018,.002],sun[i%5],4);
  }
  const petalsOnCoat=gardenDabs.mesh(tide,pollen);

  // A fluid porcelain overcoat, with glints suspended like droplets.
  // Brass orbit lines tilt independently around a pearl at the shoulder.
  const orbits=[],droplets=[],pin=new Surface();
  const axis=group(sand,.344,1.665,.086);
  pin.oval(0,0,0,.033,.036,.034,0xffdb94,19).mesh(axis,gold);
  for(let j=0;j<3;j++){
    const r=.092+.027*j,ring=new Surface(),band=[];
    for(let i=0;i<=48;i++)band.push([r*cos(i*TAU/48),r*sin(i*TAU/48),0]);
    ring.tube(band,.0037,[0xefae4e,0x794329,0xf3cb83][j],6);
    ring.oval(r,0,0,.012,.012,.012,j===1?0x365364:0xf9d48c,10);
    const hoop=ring.mesh(axis,gold);orbits.push(hoop)
  }
  let tailored;
  for(let i=0;i<7;i++){
    const s=new Surface(),r=.009+.01*rand();
    s.loft([[-r,r*.14,r*.14],[-r*.67,r*.76,r*.76],[0,r,r],[r,r*.55,r*.55],[r*2.7,.0002,.0002]],0xefc175,10);
    droplets.push(s.mesh(sand,gold))
  }
  function change(world,color){
    body.visible=world!==4;flat.visible=!body.visible;
    if(world===4){
      flat.material.color.set(color??0x8c1732);
      const tint=flat.material.color;
      marker.geometry=keyShapes[tint.b>tint.r?0:tint.g>.34?2:1];
      flat.rotation.y=-root.rotation.y
    }
    hat.visible=ruff.visible=world===3;
    garden.visible=tide.visible=world===2;
    sand.visible=world===5;
    if(sand.visible)tailored??=makeTailor(sand,satchel,Surface);
    if(tailored)tailored.watch.visible=sand.visible;
    body.scale.set(1,1,1);
    head.position.y=world===3?1.54:world?1.551:1.52;
    head.scale.set(1.21,1.145,1.2);
    if(world===0){
      body.scale.set(1.07,.962,1.065);
      head.scale.set(1.365,1.31,1.325);
    }
    if(world===3){
      body.scale.set(.91,.815,.9);
      head.scale.set(1.16,1.10,1.16);
    }
    if(world===5){
      head.scale.set(1.12,1.18,1.17);
      body.scale.set(.91,1.12,.91);
    }
  }
  function move(t,world){
    if(world===4)flat.rotation.y=-root.rotation.y;
    if(world===2){
      const field=sat((-root.position.z-19)/11);
      current.visible=field<.98;current.scale.setScalar(1-.12*field);
      petalsOnCoat.visible=field>.014;petalsOnCoat.scale.setScalar(.81+.19*field);
      tide.position.y=.034*sin(t*1.4);
      tide.rotation.y=.27*sin(t*.71);
      garden.rotation.z=.044+.041*sin(t*.91)
    }
    if(world===5){
      upper.rotation.z+=.063*sin(.72*t);
      head.rotation.z+=.093*sin(.93*t);
      tailored.tick(t,arms);
      axis.position.y=1.665+.027*sin(1.17*t);
      for(const [j,obj] of orbits.entries()){
        obj.rotation.set(.37*j+.42*t,j*1.44+.67*t,.74*t+j)
      }
      for(const [i,obj] of droplets.entries()){
        const a=i*TAU/7,u=(i*.462+.39*t)%1;
        obj.position.set(sin(a)*.326,.72-.64*u,cos(a)*.32);obj.scale.setScalar(.3+.81*sin(PI*u))
      }
    }
  }
  change(0);
  return {change,move}
}

// What an errand has put in her hands: hung at the left hip or rolled across
// the back, where the camera behind her can see it.
function makeLoad(parent,mat){
  const load=group(parent,-.285,1.02,.15),make={
    // Ochre canvas from the harbour, rolled and tied twice, over the shoulders.
    sailcloth(s){
      const a=[-.02,.13,.125],b=[.60,.42,.125],at=t=>a.map((q,i)=>mix(q,b[i],t));
      s.tube([at(0),at(.03),at(.5),at(.97),at(1)],[.045,.068,.074,.068,.045],0xe0b35c,12);
      for(const [o,c] of [[.05,0xf6dc98],[-.035,0xa9742f]])s.tube([.04,.35,.7,.96].map(t=>{const p=at(t);return [p[0],p[1]+o,p[2]+.045]}),.012,c,5);
      for(const t of [0,1])for(const r of [.018,.036])s.oval(...at(t),r,r,.012+.02*(.04-r),r<.02?0x8a5a28:0xf0cf85,8);
      for(const t of [.24,.76]){const p=at(t);s.tube(Array.from({length:9},(_,i)=>{const q=i/8*TAU;return [p[0]+.03*sin(q)*-.4,p[1]+.081*sin(q),p[2]+.081*cos(q)]}),.009,0x7a3423,5)}
    },
    // Three strands from the mill, coiled and hung from the belt.
    rope(s){
      for(let k=0;k<4;k++)s.tube(Array.from({length:19},(_,i)=>{const q=i/18*TAU+k*.4;return [(.105+.008*k)*sin(q),-.10+(.128+.006*k)*cos(q),.018*k-.02+.008*sin(q*3+k)]}),.0135,[0xc98f45,0xe8bd72,0xa96f34,0xdca85c][k],6);
      s.tube([[-.02,.02,.05],[.0,.05,.055],[.02,.01,.05],[.0,-.03,.045],[-.02,.02,.05]],.014,0x8d5529,6);
      s.tube([[.02,-.21,.04],[.045,-.28,.045],[.035,-.34,.04]],[.013,.012,.016],0xe8bd72,6)
    },
    // The jug from the well, with the moon still in it.
    jug(s){
      s.loft([[-.235,0,0],[-.232,.058,.058],[-.19,.088,.088],[-.12,.099,.099],[-.055,.074,.074],[-.018,.045,.045],[.012,.049,.049],[.02,.041,.041]],0xc9622d,16);
      s.loft([[-.135,.1005,.1005],[-.122,.1015,.1015]],0xf0b45a,16);s.loft([[-.088,.092,.092],[-.079,.089,.089]],0x3e6fae,16);
      s.oval(0,.008,0,.040,.005,.040,0xa9dcf0,10);
      s.tube([[-.045,-.002,0],[-.098,-.01,.01],[-.112,-.065,.012],[-.088,-.115,.01]],[.011,.012,.012,.010],0xe07a3a,7);
      s.tube([[0,.02,-.045],[-.01,.07,-.02],[0,.02,.045]],.007,0x7a4a26,5)
    },
    // The seal out of the letter: brass, on a blue thread.
    seal(s){
      s.tube([[-.012,.04,.0],[-.01,-.05,.02],[0,-.09,.03]],.005,0x79b4e0,5);s.tube([[.022,.04,.0],[.014,-.05,.02],[0,-.09,.03]],.005,0x4b86c4,5);
      s.oval(0,-.145,.034,.062,.062,.011,0xd99a2b,16);s.oval(0,-.145,.043,.046,.046,.008,0xffd76a,14);
      for(let i=0;i<8;i++){const q=i/8*TAU;s.tube([[.012*sin(q),-.145+.012*cos(q),.053],[.038*sin(q),-.145+.038*cos(q),.051]],.0042,0x8c5716,4)}
    },
    // The boy's sun, rolled so that a corner shows.
    sketch(s){
      s.tube([[-.03,-.2,.02],[-.02,-.05,.025],[.0,.11,.03]],[.030,.031,.030],0xf3e6c2,10);
      s.panel([[[.0,-.17,.045],[.085,-.15,.052]],[[.008,-.06,.05],[.1,-.04,.06]],[[.02,.07,.055],[.105,.075,.05]]],0xfff6da);
      s.oval(.058,-.03,.066,.021,.021,.004,0xf4b52d,10);
      for(let i=0;i<8;i++){const q=i/8*TAU;s.tube([[.058+.026*sin(q),-.03+.026*cos(q),.066],[.058+.037*sin(q),-.03+.037*cos(q),.066]],.0026,0xe08f1f,4)}
      s.tube([[-.055,-.04,.02],[-.02,-.045,.06],[.012,-.035,.035]],.006,0xb23a32,5)
    }
  },kept={};
  let now=null;
  return {root:load,show(id){
    if(id===now)return;now=id;load.scale.setScalar(id==='sailcloth'?1:id==='seal'?1.3:1.38);
    if(id&&!kept[id]){const s=new Surface();make[id](s);kept[id]=s.mesh(load,mat);kept[id].name='Carried: '+id}
    for(const k in kept)kept[k].visible=k===id
  }}
}
export function makeFigure(){
  const root=group(), mat=oil(),body=group(root), upper=group(body);
  const legs=[makeLeg(body,mat,-1),makeLeg(body,mat,1)];
  const satin=oil();satin.map=null;satin.userData.skin.value=1;
  const arms=[makeArm(upper,mat,-1,false,satin),makeArm(upper,mat,1,true,satin)];
  const skirt=coat(body,mat,upper);
  const yarn=oil();yarn.map=swatch(6);
  const supple=torso(upper,mat,yarn);
  // From the hips and the ribs to any point of the trunk between them.
  const hipFrame=new T.Matrix4(),ribFrame=new T.Matrix4(),lower=new T.Matrix4(),lifted=new T.Matrix4(),from=v();
  const skin=p=>{const w=spine(p.y);if(w<=0)return p.applyMatrix4(hipFrame);from.copy(p).applyMatrix4(hipFrame);return p.applyMatrix4(ribFrame).lerp(from,1-w)};
  const {node,gaze,breeze,crown}=head(upper,mat), satchel=bag(upper,mat), flutter=tails(upper,mat,yarn,{upper,body,arms,satchel,head:node});
  let phase=0, motion=0, run=0, writing=0, reaching=0, eyes=0, looking=0, listen=0, yaw=0,turn=0;
  // Leather strap runs into the top gusset even at the high point of a stride.
  const link=new Surface().panel([[[0,0,0],[1,0,0]],[[0,1,0],[1,1,0]]],0x773421).mesh(upper,mat);
  link.frustumCulled=false;
  const yank=spring(11,.33),pace=spring(17,1),stir=spring(10,1),veer=spring(11,1),plus=x=>.5*(x+sqrt(x*x+.045));
  let airborne=0,falling=0,gazeDown=0,firstFoot=false,resting=true;
  const heed=spring(7.4,.88),heedUp=spring(6.2,.95),kneel=spring(4.6,.86);
  let hail,hailAt=-9,stoop=0,seated=0,noticing=0;
  const ring=v(), shoulder=v(), waist=v(0,1.008,0), gait=[{},{}];
  const errand=makeLoad(upper,mat);
  const bagLag=new Float32Array(8);
  const heft=spring(25,.34),sweepX=spring(10.5,.3),sweepY=spring(15,.36),sweepZ=spring(9,.36);
  let lastBob=0,lastHead=0,lastLook=0;
  let world=0,attention=0,holding=0,initialized=false;
  const previous=v(),footprints=[];
  const silhouette={boots:legs.map(({ankle})=>ankle),head:node};
  let hadBrush=false,giftTime=-Infinity;
  const looks=wardrobes(root,body,upper,node,satchel,arms);
  // Giverny has the strides of real people. The other paintings keep their own.
  const gaitSteps=makeGait(root,body,legs),movement=gaitSteps.state,stroll=makeDemarche(root,body,legs,movement),acting=makePerformance();
  let steps=gaitSteps;const carried=new T.Quaternion(),bent=new T.Euler();
  function style(worldNumber,hex){
    if(world!==worldNumber){
      steps=worldNumber===2?stroll:gaitSteps;
      gaitSteps.reset();stroll.reset();acting.reset();pace.reset();stir.reset();veer.reset();
      phase=motion=run=attention=holding=turn=0;
      initialized=false;giftTime=-Infinity;
      writing=reaching=eyes=looking=listen=0;
    }
    world=worldNumber;
    looks.change(world,hex);
    if(world!==4)setStyle(body,mat,+(world!==0),world)
  }
  function tick(t,dt,speed=0,style=0,gesture='idle',env){
    footprints.length=0;
    dt=min(.55,max(0,dt));
    if(world===4){looks.move(t,world);return}
    setStyle(body,mat,sat(style),world);
    // Movement advances in short intervals even on a slow software frame.
    // Sample all contacts while updating the heavy fabric meshes only once.
    const p=root.position,x=p.x,y=p.y,z=p.z,end=root.rotation.y;
    if(initialized&&env?.brush&&!hadBrush)giftTime=t;
    hadBrush=!!env?.brush;
    if(!initialized||previous.distanceTo(p)>abs(speed)*dt+.42){
      previous.copy(p);yaw=end;turn=0;veer.reset();steps.reset();acting.reset();initialized=true;
    }
    const start=yaw,angle=Math.atan2(sin(end-start),cos(end-start));
    const n=max(1,Math.ceil(dt/.05));
    for(let j=1;j<=n;j++){
      const u=j/n;
      if(j===n){p.set(x,y,z);root.rotation.y=end}
      else{
        const px=mix(previous.x,x,u),pz=mix(previous.z,z,u);
        p.set(px,env?.ground?env.ground(px,pz):mix(previous.y,y,u),pz);
        root.rotation.y=start+angle*u;
      }
      advance(t-dt*(1-u),dt/n,abs(speed),style,gesture,env,j<n||env?.intermediate,env?.span??dt);
    }
    previous.copy(p);
  }
  function advance(t,dt,s,style,gesture,env,intermediate,frame){
    if(world===5){
      const warp=sin(.86*t);
      body.scale.set(.91+.041*warp,1.126-.07*warp,.91);
    }
    const step=1-exp(-11*dt),ease=(x,y)=>mix(x,y,step);
    const diff=root.rotation.y-yaw;yaw=root.rotation.y;
    turn=veer.to(T.MathUtils.clamp(Math.atan2(sin(diff),cos(diff))/max(.01,dt)*.24,-1,1),dt);
    const garden=world===2,frequency=steps.prepare(env,s,dt);
    const {water,deck,reach:offer,watch,grade,drive,calm,stance}=movement;
    const wind=movement.gust*calm;
    // Set off with the free leg already passing the other. That is the only
    // moment of the cycle that looks like standing, so nothing has to jump.
    if(garden){phase=stroll.begin(phase);stroll.pacing(frequency,s);motion=stroll.figure.weight;run=movement.jog}
    else{
      if(s<=.18)resting=motion<.05;
      else if(resting){resting=false;phase=(.5*stance+(firstFoot?.5:0))%1;firstFoot=!firstFoot}
      motion=sat(pace.to(sat(s*.91),dt));run=sat(stir.to(sat((s-1.85)*.414)*(1-.67*water-.24*deck),dt));
    }
    const quiet=1-motion;
    writing=ease(writing,+(gesture==='paint'));reaching=ease(reaching,+(gesture==='touch'));eyes=ease(eyes,+(gesture==='eyes'));
    looking=ease(looking,+(gesture==='look'));listen=ease(listen,+(gesture==='listen'));
    holding=ease(holding,+!!env?.brush);
    // Down on her heels for whoever is small enough to need it.
    stoop=sat(kneel.to(env?.pet&&s<.1?1:0,dt));seated=sat(env?.sit||0);
    const free=quiet*(1-writing)*(1-reaching)*(1-listen)*(1-looking)*(1-eyes)*(1-water)*(1-stoop)*(1-seated);
    // The eyes and head choose the new heading before the feet get there.
    const ahead=env?.heading===undefined?0:env.heading-root.rotation.y;
    const lead0=T.MathUtils.clamp(Math.atan2(sin(ahead),cos(ahead)),-1,1)*sat(s*1.4);
    const act=acting.advance(dt,{speed:s,drive,turn,run,motion,calm,lead:lead0,free});
    const {breath}=act,settle=act.poise;movement.poise=settle;
    const strut=motion*(.79+.33*run)*act.swing;
    // In the garden the measured strides carry the trunk and the arms.
    const old=garden?0:1,sway=motion*old,dash=run*old,swagger=strut*old;
    const next=phase+dt*frequency;
    const landed=steps.contact(phase,next,s);
    phase=next%1;
    const swing=TAU*phase,load=swing-PI*stance;
    // At a walk the hip rises over the planted sole. At a run the knee
    // compresses on landing and the highest point is in the flight phase.
    const weightShift=-cos(load)*sway,pulse=-cos(2*load);
    body.position.x=(.040-.018*run+.018*water)*weightShift+.033*offer
      +.074*settle+.009*calm*drift(.55*t,20)*quiet-(garden?.105:.034)*act.bank;movement.tip=garden?.10*act.bank:0;
    body.position.y=sway*(.004+pulse*mix(-.024,.050,run))-.007*writing;
    body.position.y*=mix(.67,1,calm)*(1-.38*water-.17*deck);
    body.position.y-=act.dip+.335*stoop+.27*seated;body.position.z=.075*stoop+.20*seated;movement.sit=seated;
    // Humming moves the hips, the cold bends the knees. Before the feet are set.
    {const k=world===4?0:act.act,h=act.habit;if(h==='hum'){body.position.x+=.028*k*sin(3.1*t);body.position.y-=.008*k*abs(sin(3.1*t))}else if(h==='warm')body.position.y-=.016*k;else if(h==='heel')body.position.y-=.010*k*(1-sin(2.4*t));else if(h==='dust')body.position.y-=.022*k}
    // Caught in wet paint: heave, lose balance, find it again.
    const tug=yank.to(env?.stuck?.pull||0,dt),held=env?.stuck?.stuck>0?1:0,heel=env?.stuck?.foot??1,lean=heel*2-1;
    // Off the ground: arms out for balance, a tuck on the way up.
    airborne=ease(airborne,+!!env?.air);falling=ease(falling,env?.air?T.MathUtils.clamp(-env.air.vy/9,-1,1):0);
    if(env?.air&&movement.air<.05)movement.leap=1-(movement.leap||0);movement.air=airborne>.01?airborne:0;movement.sink=sat(.5+.75*falling);
    // Knees take the landing, and gather before the next jump.
    if(env?.squash)body.position.y-=.2*T.MathUtils.clamp(env.squash,-.25,1);
    movement.tug=max(0,tug);movement.tugFoot=heel;gazeDown=ease(gazeDown,held);
    body.position.x-=.05*lean*tug;body.position.y+=.02*tug;
    steps.pose(env,phase,motion,run,gait);
    steps.report();
    if(landed&&!garden)footprints.push(steps.impression(t));
    if(intermediate)return;

    // Turn the shoulders against the pelvis. The eyes pick up nearby
    // subjects first, then the chin follows, even as the feet come to rest.
    let desired=0;
    if(env?.target&&(looking+listen)>.01){
      const dx=env.target[0]-root.position.x,dz=env.target[1]-root.position.z;
      const a=Math.atan2(-dx,-dz)-yaw;
      const relative=Math.atan2(sin(a),cos(a));
      desired=T.MathUtils.clamp(relative,-.83,.83)*sat((2.44-abs(relative))*1.6)*(looking+listen);
    }
    attention=mix(attention,desired,1-exp(-6.3*frame));
    // Somebody passes, a lamp is lit, a picture hangs there: the eyes go first,
    // the head comes after and the shoulders only if it was worth it.
    let aim=0,raise=0;const n=env?.notice;
    if(n&&looking+listen<.3&&writing<.1&&eyes<.1){
      const dx=n[0]-root.position.x,dz=n[1]-root.position.z,a=Math.atan2(-dx,-dz)-yaw,b=Math.atan2(sin(a),cos(a));
      if(abs(b)<2.2){aim=T.MathUtils.clamp(b,-1.02,1.02)*(1-.45*run)*n[3];raise=T.MathUtils.clamp(Math.atan2(n[2]-root.position.y-1.5,max(.6,Math.hypot(dx,dz))),-.62,.42)*n[3]}
      noticing=mix(noticing,1,1-exp(-6*frame));
    }else noticing=mix(noticing,0,1-exp(-4*frame));
    const seenX=heed.to(aim,frame),seenY=heedUp.to(raise,frame);
    if(env?.hail!==hail){if(hail!==undefined&&env?.hail!==undefined)hailAt=t;hail=env?.hail}
    const since=t-hailAt,wave=since<2.2?smoothstep(since/.42)*smoothstep((2.05-since)/.6)*(1-writing)*(1-reaching)*(1-stoop):0;
    // Examine the new brush once. Loading a saved walk or crossing
    // through the museum must not play the handover again.
    const gift=hadBrush&&t<giftTime+1.82?
      sin(PI*sat((t-giftTime)/1.82))**2*quiet*(1-writing)*(1-reaching)*calm:0;
    const still=world?quiet*(1-writing)*(1-reaching)*(1-listen)*(1-looking):0;
    const lead=still*(world===1?.26:world===2?-.21:world===3?.19:-.24);
    const nod=listen*calm*(.058*sin(3.83*t)*sat(sin(1.37*t)+.18)+.017*breath);
    const chest=(.232+.06*run)*swagger*cos(swing+.09+.5*act.lag[0]),{pelvis,chest:trunk}=stroll.figure;
    const look=act.look*(1-gift)*(1-.85*noticing);
    upper.rotation.set(-.215*dash-.052*sway-.05*(writing+reaching)-.043*listen+.016*sway*pulse
        -.33*offer-.124*watch+act.pitch-.03*act.effort*quiet-.16*motion*grade-.044*water*motion-.008*breath,
      chest+.094*writing-.091*turn+.21*offer+.053*watch*sin(.73*t)-.59*lead+.23*attention,
      -.066*weightShift+.07*turn+.115*act.bank+.016*calm*drift(.47*t,21)*(.4+.6*quiet)-.125*settle+.039*offer+.013*wind+.147*lead);
    upper.rotation.y+=.24*seenX-.05*wave;upper.rotation.z+=.035*wave;upper.rotation.x-=.40*stoop+.02*wave+.05*seated;
    upper.rotation.x-=airborne*(.20-.17*falling)+.30*max(0,env?.squash||0);node.rotation.x+=airborne*(.10-.26*max(0,falling));
    upper.rotation.x-=.30*tug;upper.rotation.z+=.13*lean*tug;upper.rotation.y+=.16*lean*tug;
    if(garden){upper.rotation.x+=trunk.x;upper.rotation.y+=trunk.y*act.swing;upper.rotation.z+=trunk.z}
    upper.position.copy(waist).applyEuler(upper.rotation).negate().add(waist);
    if(garden)upper.position.x+=stroll.figure.shift;
    upper.position.y+=.005*breath;
    const habit=name=>act.habit===name?act.act*(world===4?0:1):0;
    const flip=act.flip,glance=habit('glance')*flip,ground=habit('ground'),stretch=habit('stretch'),hip=habit('hip'),hands=habit('hands'),
      brow=habit('hair'),strap=habit('strap'),neck=habit('neck'),tidy=habit('scarf')*(1-gift),roll=habit('shoulders'),sky=habit('sky'),
      yawning=habit('yawn'),dust=habit('dust'),tiptoe=habit('tiptoe'),warm=habit('warm'),hum=habit('hum'),chin=habit('chin'),shade=habit('shade'),rocks=habit('heel');
    const tune=sin(3.1*t),lookout=sin(1.25*t);
    upper.rotation.y+=.17*glance+.17*look+.08*flip*ground+.1*hip*flip;
    upper.rotation.x+=.05*sky+.03*roll+.13*stretch-.05*hands-.06*ground+.014*calm*drift(.36*t,22)*quiet;
    upper.rotation.z+=.05*hip-.04*neck+.05*hum*tune;upper.rotation.x+=.10*yawning-.11*dust+.04*tiptoe-.08*warm+.03*shade+.05*rocks*sin(2.4*t);upper.rotation.y+=.10*hum*sin(1.55*t)+.17*shade*lookout-.12*dust+.10*tiptoe*lookout;
    node.rotation.set(.03*calm*drift(.62*t,23)*(.45+.55*quiet)+.14*looking-.128*writing-.074*eyes+.205*dash+.034*sway
        -.053*listen-.018*sway*pulse-.167*offer-.29*watch-.066*water*motion+.092*grade
        -.18*looking*max(offer,watch)+still*(world===1?.035:world===3?-.081:-.044)+nod
        -.62*act.pitch+.24*sky-.13*tidy-.05*roll-.27*hands-.36*ground-.13*strap-.2*neck-.1*brow+.13*stretch-.05*abs(look)+.012*act.effort*breath,
      -.81*chest+.31*turn+.52*act.head-.17*writing+.44*glance-.27*sky*flip+.83*look+.2*flip*ground+.24*hip*flip+.12*brow+.17*drift(.41*t,24)*quiet*(1-listen)*calm
        -.23*offer-.09*watch*cos(.69*t)-.079*drive*turn+1.55*lead+.77*attention,
      -.074*listen+.035*calm*drift(.53*t,25)+.048*weightShift+.054*watch+.047*offer
        +still*(world===2?.067:world===3?-.054:.039)-.054*turn-.07*act.bank+.10*settle+.09*tidy+.13*neck+.07*brow-.09*look);
    node.rotation.x+=.26*yawning-.30*dust+.10*tiptoe-.10*warm+.07*hum*abs(tune)-.02*chin+.10*rocks;node.rotation.y+=.10*yawning+.20*dust+.42*tiptoe*lookout+.16*hum*sin(1.55*t)+.24*chin*sin(.9*t)+.46*shade*lookout+.40*rocks*sin(.7*t);node.rotation.z+=.11*yawning+.13*hum*sin(1.55*t+.5)+.12*chin+.04*warm;
    // The chin follows a turn in a shallow arc and dips as it passes the middle.
    node.rotation.y+=.76*seenX;node.rotation.x+=.86*seenY-.10*abs(aim-seenX)-.12*stoop;node.rotation.z+=-.10*seenX+.07*stoop*sin(1.1*t)-.06*wave;
    node.rotation.x-=.5*gazeDown-.2*tug;node.rotation.y-=.16*lean*gazeDown;
    node.rotation.y=mix(node.rotation.y,-.73,gift);
    node.rotation.x=mix(node.rotation.x,-.32,gift);
    // The gaze stays on the way ahead while everything below it is moving.
    if(garden){node.rotation.x-=trunk.x+motion*calm*mix(.010,.028,run)*cos(2*(swing-.82));node.rotation.y-=.94*trunk.y;node.rotation.z-=.92*trunk.z}
    const closed=max(eyes,act.closed,.95*smoothstep((yawning-.45)*3));
    gaze.scale.y=max(.02,1-closed);
    gaze.position.x=T.MathUtils.clamp(act.gazeX*(1-.7*noticing)-.003*(desired-attention)-.0052*(aim-seenX)-.0016*glance-.0022*T.MathUtils.clamp(3*(act.look?look-lastLook:0)/max(.01,frame),-1,1),-.0034,.0034);
    gaze.position.y=.136+.0022*T.MathUtils.clamp(raise-seenY,-.5,.5)+act.gazeY+.0011*sky-.0011*tidy;
    breeze(t,motion,act.whirl+.32*wind*cos(root.rotation.y));
    // Hair has its own time. It drags on a start, rises after a landing
    // and swings on through when the head has already stopped.
    const hairY=(body.position.y-lastBob)/max(.004,frame);lastBob=body.position.y;
    crown.material.userData.sway.value.set(
      sweepX.to(.034*turn+.012*strut*cos(swing+.2)-.02*(node.rotation.y+upper.rotation.y-lastHead)/max(.02,frame)*.12+.014*wind*cos(root.rotation.y),frame),
      sweepY.to(T.MathUtils.clamp(-.019*hairY,-.02,.024)*calm+.006*run,frame),
      sweepZ.to(.012*motion+.02*run+.016*T.MathUtils.clamp(drive,-1,1),frame),1.9*t+swing*motion);
    lastHead=node.rotation.y+upper.rotation.y;lastLook=look;
    legs[0].flex(movement.bend[0]);legs[1].flex(movement.bend[1]);
    if(garden){
      // One frame for the hips, one for the ribs, and everything between follows both.
      upper.updateMatrix();ribFrame.copy(upper.matrix);
      hipFrame.makeRotationFromEuler(pelvis).multiply(lifted.makeTranslation(0,-.959,0)).premultiply(lifted.makeTranslation(0,.959,0));
      lower.copy(ribFrame).invert().multiply(hipFrame);
    }
    satchel.rotation.set(lag(bagLag,0,-.077-.145*strut*sin(swing)-.058*writing-.19*act.whirl,17,frame),
      .46+lag(bagLag,2,.132*strut*sin(swing-.94)+.133*act.whirl,14,frame),
      -.109+lag(bagLag,4,.083*strut*sin(swing-1.16)+.154*act.whirl,15,frame));
    satchel.position.y=.95+lag(bagLag,6,swagger*(.018-.036*pulse)-.6*act.dip,23,frame);
    satchel.position.x=.177-.023*motion;
    errand.show(env?.cargo??null);
    errand.root.rotation.set(-.5*satchel.rotation.x,0,.09*strut*sin(swing-.7));
    satchel.position.z=.181+.007*motion+.018*quiet*abs(settle);
    if(garden){
      // The bag rests on the hip. Its weight arrives a little after every step.
      satchel.position.y+=T.MathUtils.clamp(heft.to(body.position.y,frame)-body.position.y,-.034,.034)*calm;
      satchel.position.applyMatrix4(lower);satchel.quaternion.premultiply(carried.setFromRotationMatrix(lower));
    }
    for(let i=0;i<2;i++){
      const sign=i?1:-1;
      ring.set(-.04+sign*.021,-.021,.001).applyEuler(satchel.rotation).add(satchel.position);
      shoulder.set(.103+.021*sign,1.055+.009*sign,.14);
      if(garden)shoulder.lerp(from.copy(shoulder).applyMatrix4(lower),1-spine(shoulder.y));
      const positions=link.geometry.attributes.position;
      positions.setXYZ(i,ring.x,ring.y,ring.z);positions.setXYZ(i+2,shoulder.x,shoulder.y,shoulder.z);
      positions.needsUpdate=true
    }
    link.geometry.computeVertexNormals();
    for(let i=0;i<2;i++){
      const side=i*2-1,a=swing+i*PI+act.lag[i]*motion,reach=i?max(reaching,writing):0;
      const {arm,elbow,wrist,brush,grip}=arms[i];
      // The winter pose draws both hands closer to the coat. Elsewhere
      // let the arm opposite the bag reach slightly towards the light.
      const bendArm=still*(i?(world===3?.36:0):(world===3?.44:world===5?.57:.28));
      // The trailing arm opens while the leading arm folds. Bring the
      // brush around the satchel and let the wrist follow the elbow.
      const carry=i?holding*(1-reach):0;
      const back=cos(a-.19)*swagger*act.arm[i];
      const elbowOut=(i?.167:.052)*plus(back);
      arm.rotation.set(mix(-.157-.48*bendArm-(.60+.09*run)*back-.081*dash-.032*listen+.05*calm*drift(.51*t,30+i)*(.4+.6*quiet)
            +.065*carry+.052*drive,1.16+.135*writing*sin(3.2*t),reach),
        -.072*side+.13*reach+.063*turn,side*(.142-.034*quiet*(side*settle>0?1:.35)*(1-reach)+.074*sway+.144*reach+.013*breath+.063*still+elbowOut+.076*carry));
      elbow.rotation.set(mix(.34+.17*quiet*max(0,-side*settle)+.09*drift(.38*t,33+i)*calm+1.48*bendArm+.98*dash+.10*sway*(1-run)-(.285+.17*run)*sway*cos(a-.52)+.22*carry,.40+.23*writing*cos(2*t),reach),
        -.084*side*sway,-side*(.08+.54*bendArm+.27*plus(-back)));
      wrist.rotation.set(.084*motion*sin(a-.33)-.37*reach+.12*writing*sin(4*t)+.12*carry,
        .072*side-.17*writing-.52*carry,side*(.057+.04*motion*sin(a-.57)));
      // The shoulder blade glides with the arm and lifts with the breath.
      arm.position.set(side*(.196+.004*roll),1.375+.006*breath+.007*back+.5*act.dip
          +.026*roll*sin(4.1*t)+.012*tidy*(1-i),.017*back+.022*roll*cos(4.1*t)-.012*reach);
      if(garden&&motion>.001){
        // The arm belongs to the walk, not to the chest it hangs from.
        const {turn:hang,bend}=stroll.figure.arms[i],w=motion*(1-reach);
        bent.setFromQuaternion(carried.copy(upper.quaternion).invert().multiply(hang),'XYZ');
        arm.rotation.set(mix(arm.rotation.x,bent.x,w),mix(arm.rotation.y,bent.y,w),mix(arm.rotation.z,bent.z,w));
        elbow.rotation.set(mix(elbow.rotation.x,bend,w),mix(elbow.rotation.y,0,w),mix(elbow.rotation.z,0,w));
      }
      const late=acting.follow(i,arm.rotation.x,frame,calm*(1-.8*reach)*(1-.65*carry)*(1-gift));
      elbow.rotation.x=max(.05,elbow.rotation.x+.2*Math.tanh(late.elbow/.2)*(1-.8*motion*(1-old)));
      wrist.rotation.x+=.4*Math.tanh(late.wrist/.4);
      // At speed the elbows lead and the hands cross slightly in front.
      elbow.rotation.z-=side*.11*dash*plus(-back);
      const pose=poses[act.habit];
      if(pose&&(!i||((act.habit==='hands'||act.habit==='warm')&&!holding))&&act.act>0){
        // Work, not a held pose: the hand tugs, strokes or rubs while there.
        const busy=sat(act.last*2-1),m=i?-1:1,k=act.habit;
        const stroke=sin(5.6*t+(i?PI:0))*busy,slow=sin(2.7*t)*busy;
        const [ax,ay,az,ex,ez,wx]=pose,u=act.act*(1-gift),e=act.late*(1-gift),w=act.last*(1-gift);
        arm.rotation.set(mix(arm.rotation.x,ax+(k==='hair'?.09*slow:k==='hands'?.02*stroke:.03*stroke),u),
          mix(arm.rotation.y,m*(ay+(k==='hair'?.16*slow:.02*slow)),u),mix(arm.rotation.z,m*az,u));
        elbow.rotation.x=mix(elbow.rotation.x,ex+(k==='hands'||k==='warm'?.07*stroke:k==='hair'?.1*slow:-.04*stroke),e);
        elbow.rotation.z=mix(elbow.rotation.z,m*ez,e);
        wrist.rotation.x=mix(wrist.rotation.x,wx+(k==='neck'?.14*stroke:.05*slow),w);
      }
      arm.rotation.x-=.42*stretch;arm.rotation.z+=side*.26*stretch;elbow.rotation.x=mix(elbow.rotation.x,.12,stretch);
      grip(max(!i?.72*max(tidy,strap):0,.3*stretch,brush?max(holding,writing):0,.16+.09*drift(.6*t,36+i)*calm+(garden?.52:.2)*run+.17*listen+.22*still*(world===3)));
      if(brush&&gift>0){
        arm.rotation.x=mix(arm.rotation.x,.71,gift);
        arm.rotation.y=mix(arm.rotation.y,-.54,gift);
        arm.rotation.z=mix(arm.rotation.z,.38,gift);
        elbow.rotation.x=mix(elbow.rotation.x,1.51,gift);
        elbow.rotation.z=mix(elbow.rotation.z,-.08,gift);
        wrist.rotation.x=mix(wrist.rotation.x,-.87,gift);
        wrist.rotation.y=mix(wrist.rotation.y,-.31+.52*sin((t-giftTime)*4),gift);
      }
      if(garden){
        // Balance over uncertain footing, then turn the palm up to offer
        // the dragonfly a quiet perch. The free arm counterbalances.
        const spread=water*(.095+.121*motion)+.048*deck*motion;
        arm.rotation.z+=side*(spread+.034*wind*side+.02*watch);
        arm.rotation.x+=.043*drive-.054*water*motion*cos(a+.58);
        elbow.rotation.x+=.105*water*motion+.044*watch;
        if(i){
          arm.rotation.x=mix(arm.rotation.x,1.072+.019*breath,offer);
          arm.rotation.y=mix(arm.rotation.y,.168,offer);
          arm.rotation.z=mix(arm.rotation.z,.124,offer);
          elbow.rotation.x=mix(elbow.rotation.x,.568+.019*sin(2.4*t),offer);
          wrist.rotation.x=mix(wrist.rotation.x,.14,offer);
          wrist.rotation.y=mix(wrist.rotation.y,-1.22,offer);
        }else{
          arm.rotation.x-=.23*offer;arm.rotation.z-=.21*offer;
          elbow.rotation.x+=.16*offer;
        }
      }
      // A raised hand: up from the elbow, two or three swings from the wrist.
      const hello=!i?wave:0;
      if(hello>0){
        const w=sin((since-.3)*11.5)*smoothstep((since-.28)/.2)*smoothstep((1.75-since)/.4);
        arm.rotation.set(mix(arm.rotation.x,1.2+.03*w,hello),mix(arm.rotation.y,.2,hello),mix(arm.rotation.z,-1.16-.05*w,hello));
        elbow.rotation.x=mix(elbow.rotation.x,1.62,hello);elbow.rotation.z=mix(elbow.rotation.z,-.05+.34*w,hello);
        wrist.rotation.set(mix(wrist.rotation.x,-.1,hello),mix(wrist.rotation.y,.9,hello),mix(wrist.rotation.z,.3*sin((since-.36)*11.5),hello));
      }
      if(stoop>.002){
        // The free hand strokes along the back, the other rests on the knee.
        const q=.5+.5*sin(2.1*t+.5*sin(1.3*t)),down=stoop*stoop;
        if(!i){
          arm.rotation.set(mix(arm.rotation.x,.92+.17*q,down),mix(arm.rotation.y,-.12+.1*q,down),mix(arm.rotation.z,-.08,down));
          elbow.rotation.x=mix(elbow.rotation.x,.42-.16*q,down);elbow.rotation.z=mix(elbow.rotation.z,0,down);wrist.rotation.x=mix(wrist.rotation.x,.42-.5*q,down);
        }else{
          arm.rotation.set(mix(arm.rotation.x,.62,down),mix(arm.rotation.y,-.1,down),mix(arm.rotation.z,.2,down));
          elbow.rotation.x=mix(elbow.rotation.x,1.12,down);elbow.rotation.z=mix(elbow.rotation.z,-.45,down);
        }
      }
      if(airborne>.01||env?.squash>.02){const f=sat(.5+.7*falling),u=airborne*.92,ahead=i!==movement.leap;
        // Opposite arm to the driving knee. Falling, both open and rise.
        arm.rotation.x=mix(arm.rotation.x,ahead?mix(1.55,2.15,f):mix(-.95,1.05,f),u);arm.rotation.z=mix(arm.rotation.z,side*mix(.22,.72,f),u);
        elbow.rotation.x=mix(elbow.rotation.x,ahead?mix(.95,.35,f):mix(.55,.5,f),u);const q=max(0,env?.squash||0);arm.rotation.x-=.75*q;arm.rotation.z+=side*.35*q}
      if(env?.carry&&i){const u=env.carry;arm.rotation.set(mix(arm.rotation.x,.5+.12*airborne,u),mix(arm.rotation.y,0,u),mix(arm.rotation.z,.12,u));elbow.rotation.x=mix(elbow.rotation.x,.52+.2*airborne,u);elbow.rotation.z=mix(elbow.rotation.z,0,u);grip(.95)}
      if(tug){arm.rotation.z+=side*(.62*tug+.2*gazeDown);arm.rotation.x-=.28*tug;elbow.rotation.x+=.35*max(0,tug)}
      arms[i].sleeve();
      if(brush)brush.visible=writing>.3||!!env?.brush;
    }
    if(garden){
      supple(lower);
      skirt.swing(t,frame,skin,legs,{wind,calm,speed:s,stride:motion});
    }else{supple(null);skirt(t,motion,run,gait,act.whirl,frame,wind,seated)}
    flutter(t,{wind,calm,speed:s,frame,world,ground:root.position.y,robe:garden?skirt.swing.robe:null});
    looks.move(t,world);
  }
  tick(0,0);root.name='The wanderer';
  return {root,tick,style,feet:movement.feet,silhouette,footprints,acting:acting.state,
    get plant(){return movement.plant},get planted(){return movement.planted}}
}
export function makeVillager(){
  const root=group(), p=group(root), mat=oil(.92), c=new Surface();
  root.name='The woman by the well';p.rotation.y=PI;p.scale.set(.98,.923,.98);
  const folds=(a,k)=>[.018*(1-k)*cos(14*a+k),.012*(1-k)*sin(a*7),.97+.16*cos(14*a+1.6*k)];
  // Indigo skirts and a gathered linen apron.
  for(const a of [-1,1]) c.oval(.106*a,.06,-.071,.078,.062,.123,0x211920);
  c.loft([[.06,.349,.304,0,.03,0x15243e],[.081,.362,.312,0,.03,0x3f6284],[.093,.361,.313,0,.03,0x91a6b0],
    [.104,.356,.309,0,.03],[.265,.33,.298,0,.015],[.53,.302,.232],[.785,.274,.204],[.93,.222,.169],
    [.99,.188,.145],[1.046,.17,.126]],0x28528b,42,folds);
  c.loft([[.218,.355,.318,0,.015,0xba9d76],[.239,.351,.32,0,.015,0xffefd8],[.275,.347,.313,0,.015],
    [.526,.333,.261],[.79,.301,.223],[.918,.25,.185],[1.024,.193,.151]],0xe4c89e,24,folds,PI-.83,PI+.83);
  c.loft([[.988,.197,.159],[1.069,.183,.141],[1.165,.201,.154],[1.296,.229,.173],[1.394,.227,.119],
      [1.435,.18,.09],[1.476,.09,.08]],0x2a4668,22);
  c.loft([[.997,.21,.169],[1.07,.197,.16]],0x9d542c,24);
  c.loft([[1.22,.282,.214,0,.0,0xe9b063],[1.239,.284,.221],[1.26,.277,.224],
    [1.366,.299,.205],[1.425,.236,.141],[1.481,.145,.116],[1.498,.081,.069]],0x964938,32,
    (a,k)=>[.007*sin(9*a),(.068-.179*cos(a)**6)*(1-k),.98+.09*sin(11*a)]);
  for(const a of [-1,1]){
    c.tube([[.179*a,1.383,0],[.239*a,1.316,-.015],[.266*a,1.22,-.012],[.253*a,1.096,-.066],[.201*a,1.083,-.138],
      [.151*a,1.103,-.164],[.096*a,1.118,-.179],[.089*a,1.12,-.187]],[.05,.08,.079,.077,.075,.058,.052,.044],0x3e5a89,13)
      .tube([[.123*a,1.113,-.184],[.082*a,1.116,-.198]],[.053,.052],0xe8c198,13)
      .tube([[.092*a,1.119,-.196],[.035*a,1.126,-.229],[0,1.104,-.245]],[.036,.039,.025],skin,12);
    for(let i=0;i<4;i++) c.oval(.011*a+.013*a*i,1.103,-.26,.009,.027,.01,skin,6)
  }
  c.mesh(p,mat);head(p,mat,true).node.rotation.x=.066;setStyle(root,mat,.92);
  return root
}
