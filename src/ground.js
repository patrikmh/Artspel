import * as T from 'three';

// Paint direction is encoded as a doubled angle, so two lanes drawn in
// opposite directions still have parallel bristles where they join.
function field(paths,x0,z0,size){
  const n=544,step=size/n,pixels=new Uint8Array(n*n*4),d=2;
  const {min,max,sin,cos,hypot,floor,atan2}=Math;
  const put=(i,j,a,m)=>{
    if(i<0||j<0||i>=n||j>=n)return;
    const k=(i+j*n)*4,weight=Math.round(m*255);
    if(pixels[k+2]>weight)return;
    pixels[k]=Math.round(127+127*cos(a*d));
    pixels[k+1]=Math.round(127+127*sin(a*d));
    pixels[k+2]=weight;pixels[k+3]=255;
  };
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=x0+(i+.5)*step,z=z0+(j+.5)*step;
    const a=sin(z*.42+x*.14)*.46+cos(x*.23)*.32+.18*sin(x*.69+z*.37);
    put(i,j,a,0)
  }
  for(const [lane,w] of paths){
    for(let k=1;k<lane.length;k++){
      const [x,z]=lane[k],[u,v]=lane[k-1],a=atan2(z-v,x-u);
      const ix=floor((x-x0)/step),iz=floor((z-z0)/step);
      for(let j=iz-7;j<=iz+7;j++)for(let i=ix-7;i<=ix+7;i++){
        const dx=(i+.5)*step+x0-x,dz=(j+.5)*step+z0-z;
        const t=hypot(dx,dz)/w;
        if(t<.88)put(i,j,a+.18*sin(z*1.1+x*.41),1-(t/.88)**2);
      }
    }
  }
  for(const [x,z,r,ratio=1] of [[-6,-12,4.7],[4,-16,5.25],[-20,-22,2.9],[-2.8,15,2.8],[-36,-5,2.7],[.14,21.6,4.15,.71],[2,-4,2.25]]){
    const ix=floor((x-x0)/step),iz=floor((z-z0)/step);
    for(let j=iz-12;j<=iz+12;j++)for(let i=ix-12;i<=ix+12;i++){
      const u=(i+.5)*step+x0-x,v=((j+.5)*step+z0-z)/ratio,dist=hypot(u,v);
      if(dist>r)continue;
      const a=atan2(ratio*u,-v)+.16*sin(2.8*dist)+.17;
      const k=(i+j*n)*4,f=max(0,min(1,(r-dist)*.72));
      pixels[k]=pixels[k]*(1-f)+f*(127+127*cos(a*d));
      pixels[k+1]=pixels[k+1]*(1-f)+f*(127+127*sin(a*d));
      pixels[k+2]=pixels[k+2]*(1-f)+f*219;
    }
  }
  const tex=new T.DataTexture(pixels,n,n);
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
  return tex
}

// A cut through one loaded flat brush. R stores how much blue or ochre
// pigment is left, G catches light on ridges, B marks furrows between hairs.
function pigment(){
  const n=768,canvas=document.createElement('canvas');canvas.width=canvas.height=n;
  const ctx=canvas.getContext('2d',{alpha:false});
  let seed=444229;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  ctx.fillStyle='#750510';ctx.fillRect(0,0,n,n);ctx.lineCap='round';
  for(let i=0;i<1270;i++){
    const x=rand()*n,y=rand()*n,len=32+rand()*138,w=6+rand()*19;
    const tilt=(rand()-.5)*.24*len,bend=(rand()-.5)*w*2;
    const c=58+Math.floor(rand()*167),glint=118+Math.floor(rand()*126);
    function line(offset,width,r,g,b,a=0,t=1){
      const p=a=>y+offset+tilt*a+2*bend*a*(1-a);
      const m=(a+t)*.5;
      ctx.beginPath();ctx.moveTo(x+a*len,p(a));
      ctx.quadraticCurveTo(x+m*len,2*p(m)-.5*(p(t)+p(a)),x+t*len,p(t));
      ctx.lineWidth=width;ctx.strokeStyle='rgb('+r+','+g+','+b+')';ctx.stroke()
    }
    const start=seed;
    for(let j=0;j<(y<65||y>n-65?2:1);j++)for(let k=0;k<(x+len>n-21||x<20?2:1);k++){
      ctx.save();ctx.translate(k?(x<20?n:-n):0,j?(y<65?n:-n):0);seed=start;
      line(.11*w,w*1.09,36,0,211);
      line(0,w,c,5,8);
      line(.17*w,w*.51,Math.round(c*.8),2,52,.21*rand(),.89+rand()*.1);
      line(-.32*w,w*.19,c,Math.round(glint*.51),2,.15*rand(),.89+rand()*.1);
      line(-.44*w,1.42,c,glint,2,.15*rand(),.61+rand()*.37);
      for(let t=0;t<6;t++){
        const y=w*(rand()-.5)*.95;
        line(y,.51+rand()*.96,c,t%2?109:2,t%2?0:167,.31*rand(),.59+rand()*.42);
      }
      ctx.restore()
    }
  }
  const tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.anisotropy=4;return tex
}
export function paintSoil(material,path,x0,z0,size){
  const light={value:0},direction=field(path,x0,z0,size),loaded=pigment();
  const dawn={value:0};
  material.onBeforeRender=(_,scene)=>{dawn.value=scene.userData.firstLight||0};
  material.onBeforeCompile=shader=>{
    shader.uniforms.firstLight=dawn;
    shader.uniforms.guideField={value:direction};shader.uniforms.loads={value:loaded};shader.uniforms.litWick=light;
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
    uniform sampler2D guideField,loads;
    uniform float litWick,firstLight;
    // Adjacent pixels can select different brush directions. Use derivatives
    // of the undisturbed coordinates so a change of brush does not blur the seam.
    vec3 grooves(vec2 p,float a){
      float c=cos(a),s=sin(a);
      mat2 brush=mat2(c,-s,s,c);
      vec2 b=brush*p;
      b.y+=.044*sin(b.x*3.1+sin(b.y*2.7))+.017*sin(b.y*1.7+b.x*6.28);
      b.y+=.003*sin(33.*b.x+12.*b.y+sin(19.*b.y));
      vec2 grain=vec2(.216,.247);
      return textureGrad(loads,b*grain,(brush*dFdx(p))*grain,(brush*dFdy(p))*grain).rgb;
    }`).replace('#include <map_fragment>',`#include <map_fragment>
      vec2 uv=vec2(vMapUv.x,1.-vMapUv.y);
      vec2 p=uv*${size}.+vec2(${x0}.,${z0}.);
      vec3 flow=texture2D(guideField,uv).rgb;
      float a=atan(flow.y-.499,flow.x-.499)*.63661977;
      float k=floor(a),t=fract(a);
      float b=(k+1.>=2.?-2.:k+1.);
      vec2 warp=p+.046*sin(p.yx*2.1+p*1.34)+.109*sin(p*1.32-p.yx*.43);
      vec3 h=mix(grooves(warp,k*.785398),grooves(warp,b*.785398),smoothstep(.05,.95,t));
      // A few hairs of the loaded brush split at pressure points, leaving
      // fine deposits across the larger strokes and dark undercut edges.
      vec3 hairs=grooves(warp*vec2(2.42,2.38)+vec2(7.21,6.52),floor(a+.5)*.785398);
      float nearPaint=1.-smoothstep(3.,11.,gl_FragCoord.z/gl_FragCoord.w);
      h.r+=nearPaint*(hairs.r-.51)*.24;
      float crest=clamp(h.g*1.72-h.b*.14,0.,1.);
      vec3 base=diffuseColor.rgb;
      float fire=litWick*(1.-smoothstep(.4,3.8,length(p-vec2(2.,-4.))));
      // A broken pool of the same colour escapes the opening shutter.
      vec2 sill=(p-vec2(4.93,-6.5))*vec2(.48,.79);
      fire+=litWick*.68*(1.-smoothstep(.17,1.,length(sill)))*smoothstep(.08,.98,h.r+h.g);
      float warm=smoothstep(.00,.24,base.r-base.b+fire*.53);
      float contrast=.28+.72*smoothstep(.01,.12,dot(base,vec3(.31,.44,.25)));
      vec3 sky=mix(vec3(.191,.341,.56),vec3(.58,.607,.339),smoothstep(.71,.91,h.r));
      vec3 lip=mix(sky,vec3(.99,.623,.137),warm);
      float darkEdge=h.b*(.59+.24*hairs.r);
      vec3 c=base*(.44+.88*h.r-darkEdge+.22*nearPaint*(hairs.r-.44-hairs.b));
      c+=nearPaint*lip*(.13*crest+.60*hairs.g)*(.34+.68*h.r)*(.37+.63*contrast);
      c+=vec3(.022,.038,.061)*(1.-contrast)*smoothstep(.31,.85,h.r);
      c+=vec3(.08,.091,.064)*smoothstep(.4,.91,crest)*nearPaint;
      c*=1.-nearPaint*.19*smoothstep(.04,.77,hairs.b);
      c+=lip*(.068*h.r+1.23*h.g)*contrast;
      c+=fire*vec3(.82,.34,.031)*(.07+.17*h.r+h.g*.47);
      // The moist lip catches a different light as the camera moves.
      // Compare the doubled direction of the ridges with the half-vector
      // between the eye and the light. The sign of a stroke is immaterial.
      vec2 eye=cameraPosition.xz-p;
      vec2 beam=mix(vec2(.61,-.77),vec2(.21,-1.),firstLight);
      vec2 halfLight=eye*inversesqrt(dot(eye,eye)+.71)+beam;
      vec2 doubled=vec2(halfLight.x*halfLight.x-halfLight.y*halfLight.y,2.*halfLight.x*halfLight.y);
      float across=dot(doubled,flow.xy*2.-1.)/(.19+dot(halfLight,halfLight));
      float flash=smoothstep(-.44,.95,-across)*(.34+.66*flow.z);
      float wet=nearPaint*flash*(.5*crest+.73*hairs.g);
      vec3 reflection=mix(vec3(.41,.61,.89),vec3(1.,.68,.22),max(warm,firstLight));
      c+=reflection*wet*.32;
      c+=firstLight*vec3(.143,.065,.016)*(.077+crest+.5*h.g);
      c*=1.-.24*nearPaint*h.b*flash;
      float distanceToCamera=gl_FragCoord.z/gl_FragCoord.w;
      float hills=smoothstep(42.,60.,-p.y)*smoothstep(13.,42.,distanceToCamera);
      vec3 rock=grooves(warp*.26,k*.785398);
      if(hills>0.){
        float edge=rock.r+rock.g-rock.b*.92;
        vec3 veins=base*(.39+edge)+vec3(.11,.19,.41)*rock.g;
        base=mix(base,veins,.87*hills);
      }
      diffuseColor.rgb=mix(base,c,1.-smoothstep(12.,38.,distanceToCamera));`).replace('#include <fog_fragment>',`
      #ifdef USE_FOG
        float depth=vFogDepth*(1.-.32*hills);
        float haze=1.-exp(-fogDensity*fogDensity*depth*depth);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,haze);
      #endif`);
  };
  return light;
}
