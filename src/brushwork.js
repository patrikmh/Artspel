import * as T from 'three';
const {sin,cos,min,max,exp,PI,abs}=Math,tau=2*PI;
const unit=v=>max(0,min(1,v));
const sampler=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

// One small, seamless brush tile. A load of paint has a dark lower edge,
// a broken path of bristles, a thin sun-facing ridge, and a dry tail.
// Direction and spacing are changed locally by the cut of each garment.
export function filaments(ctx,rand){
  const palette=['#e9d8d1','#bfc4da','#fff2c9','#abcecf','#d2d3f0','#cdbbda','#eef1de','#ded5e0','#ced7e1'];
  ctx.fillStyle='#cecddc';ctx.fillRect(0,0,512,512);
  for(let i=0;i<1220;i++){
    const x=512*rand(),y=512*rand(),w=11+rand()**1.25*66,h=2.4+rand()**1.3*16;
    const dy=(rand()-.5)*8+9*sin(tau*x/512+cos(tau*y/512));
    const bow=3.1*sin(tau*y/512)+rand()*4-2;
    const tone=palette[Math.floor(rand()*palette.length)];
    const hairs=[[.09,0,1.08,'#41407cad',1],[0,0,.91,tone,.98],
      [-.34,.04,.113,'#ffffe0ec',.69],[.37,.15,.07,'#68599881',.97]];
    for(let k=0;k<5;k++){
      const a=rand()*.36;
      hairs.push([rand()-.5,a,.022+.096*rand(),k%2?'#55498467':'#fffeeaae',a+rand()*.59+.29]);
    }
    const tx=x<13?512:x+1.3*w+10>512?-512:0,ty=y<36?512:y>476?-512:0;
    for(const dx of tx?[0,tx]:[0])for(const dy0 of ty?[0,ty]:[0]){
      for(const [across,from,width,ink,to] of hairs){
        const px=t=>x+dx+w*t+across*4;
        const py=t=>y+dy0+t*dy+across*h*(1-.46*t)+bow*4*t*(1-t);
        ctx.strokeStyle=ink;ctx.lineWidth=max(.48,width*h);ctx.beginPath();
        ctx.moveTo(px(from),py(from));
        ctx.quadraticCurveTo(px((from+to)/2),py((from+to)/2)+bow*(to-from)**2,px(to),py(to));
        ctx.stroke();
      }
    }
  }
}

export function givernyPalette(g){
  const out=new T.BufferGeometry(),color=g.attributes.color.clone(),uv=g.attributes.uv.clone();
  const part=g.userData.pigment,xyz=g.attributes.position;
  const glaze=new Uint8Array(color.count);
  for(let i=0;i<color.count;i++){
    const x=xyz.getX(i),y=xyz.getY(i),z=xyz.getZ(i);
    const u=uv.getX(i),v=uv.getY(i),r=color.getX(i),a=color.getY(i),b=color.getZ(i);
    // Keep the eye lights, freckles and lip readable. Under the straw brim
    // the face cools to lilac, then turns through coral on the cheekbones.
    if(part==='eyes'){
      glaze[i]=254;color.setXYZ(i,r*1.12,a*1.07,b*1.08);
      uv.setXY(i,.143,.291);
    }else if(part==='hand'||part==='face'&&i<g.userData.brow){
      const skin=part==='face',blush=skin?exp(-(((abs(x)-.046)/.024)**2+((y-.104)/.018)**2)):0;
      const side=skin?unit((z+.079)*23):.09,shade=skin?unit((y-.14)*21)+.53*side:.04;
      const lip=skin&&z<-.094&&abs(x)<.027&&y<.072;
      const bright=skin?unit((-z-.09)*47)*unit((.14-y)*31):.27;
      uv.setXY(i,2.4*x+1.37*z,2.7*y+.5*abs(x)+.013*sin(81*x+27*y));
      glaze[i]=205;
      if(r<.18)color.setXYZ(i,r*.81+.016,a*.78+.01,b*.92+.037);
      else if(lip)color.setXYZ(i,.55*r+.103,.25*a+.015,.32*b+.047);
      else color.setXYZ(i,r*(1+.19*bright+.17*blush-.35*shade),a*(.9+.08*bright-.28*blush-.28*shade),
        b*.89+.051+.077*shade+.025*blush);
    }else if(part==='hair'||part==='face'){
      // Long brush turns follow the actual arclength of each curl.
      const gold=unit(r*1.04+.72*a),violet=.52+.35*cos(41*x+14*y)+.13*sin(71*v);
      const light=.84+.19*sin(46*x-24*y+11*z);
      color.setXYZ(i,(.018+.64*gold+.022*violet)*light,(.012+.281*gold+.017*violet)*light,
        (.05+.113*gold+.065*violet)*light);
      uv.setXY(i,1.12*v+.41*x+.36*z,1.32*u+.018*sin(26*v)+.4*y);
      glaze[i]=128;
    }else if(part==='wrap'||part==='scarf'){
      const fold=.43+.28*cos(24*u+5*v)+.25*sin(14*v+4*u);
      const sky=unit(.77-fold);
      color.setXYZ(i,r*(.77+.68*fold)+.016,a*(.8+.65*fold)+.012*sky,
        b*(1.12+.7*sky)+.023+.048*sky);
      // One set of strokes wraps the neck. The ends flow along the yarn.
      uv.setXY(i,.99*v+.008*cos(23*v+.33),u*1.23+.018*sin(13*v+7*u));
      glaze[i]=63;
    }else if(part==='bag'||r>a*1.13){
      const warm=unit(1.34*r+.55*a);
      uv.setXY(i,1.25*u+.023*sin(14*v+9*u),1.57*v+.031*cos(11*u+4*v));
      color.setXYZ(i,.021+warm*.78,.024+warm*.395,.071+warm*.183);
      if(r>.43&&a>.19)color.setXYZ(i,r*1.45,a*1.25,b+.061);
    }else{
      // The hem carries the cooler mirror of the garden. Sunlight on the
      // shoulders breaks into small groups of warm and cool half-tones.
      const yoke=part==='coat',light=unit(.07+4.73*b);
      const lake=.5+.3*cos(u*18-v*7)+.2*sin(13*u+v*18);
      const peach=unit(.26+.52*sin(9*u+3.3*sin(13*v))+.22*cos(29*u-15*v));
      const h=.71+.58*light+.16*cos(u*36+v*9);
      const shadow=part==='hem'?unit((.71-v)*2.1):.16;
      color.setXYZ(i,(.068+.146*lake+.235*peach+.094*light)*h,
        (.226+.194*(1-lake)+.054*peach+.107*light-.06*shadow)*h,
        (.291+.18*lake+.055*peach+.091*light)*h);
      const theta=.25*sin(6*u+2.6*cos(10*v))+.21*sin(7*u);
      uv.setXY(i,u+.053*sin(14*v+u*5),v*(yoke?1.26:1.04)+.034*sin(u*13+2*v)+theta*.096);
    }
  }
  for(const [key,attr] of Object.entries(g.attributes))out.setAttribute(key,key==='color'?color:key==='uv'?uv:attr);
  out.setAttribute('glazeWeight',new T.BufferAttribute(glaze,1,true));
  out.setIndex(g.index);return out;
}

// A narrow ridge of light borders a cooler half-stroke. Every sample is
// weighted against four garment vertices, so a mark folds into the cloth
// and travels with it even when the wind twists the scarf through a turn.
export function touches(s,points,n,h,count,first,fabric,collar){
  const rand=sampler(741+n*37+first*3+h*169),pick=a=>a[Math.floor(rand()*a.length)];
  const lake=[0x476596,0x297589,0x358e93,0x7294b6,0x50709b,0x508996,0x8284b5,0xa9d0c3];
  const shore=[0x91cebc,0xc0caca,0x758cb9,0xac9bbb,0xb7aec8,0x9284b8,0x6daaa5,0x80779e];
  const light=[0xf1baaa,0xc2cec1,0xedd7b0,0xade2d7,0xdac6d5,0xecc0bb];
  const silk=[0xc92244,0x911942,0xc22950,0x781f4e,0x962450,0x923355,0xd63645,0xf57254];
  const cloth=n===92,tail=fabric&&!collar;
  const span=cloth?1.66:tail?.17:collar?.98:n===15?.43:1.15;
  const rise=cloth?.645:tail?1.12:collar?.17:n===15?.29:first?.22:.48;
  function paint(u,v,dx,dy,w,ink,depth,shine){
    const len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
    const curl=(rand()-.5)*w*1.35,phase=rand()*6.28,off=rand();
    s.net(3,3,(q,t)=>{
      const f=sin(PI*t),r=(2*q-1)*w*(.18+.82*f)+curl*f;
      const along=t-.5+.067*sin(phase+q*7)*(1-f);
      let xx=u+(dx*along+r*nx)/span,yy=v+(dy*along+r*ny)/rise;
      if(!tail&&!cloth)xx-=Math.floor(xx);
      const x=unit(xx)*(n-.0001),y=unit(yy)*(h-.0001);
      const a=Math.floor(x),b=Math.floor(y),d=x-a,e=y-b;
      const lift=.0016+depth*(.16+.84*f)*(q<.25?.26:q<.59?.73:q<.81?1:.13);
      points.push([first+b*(n+1)+a,(1-d)*(1-e),d*(1-e),(1-d)*e,d*e,lift]);
      const k=q<.2?.55:q<.49?.94:q<.8?shine:.79;
      return [0,0,0,ink,off+t*len,v+q*w*1.78,k*(.97+.1*f)];
    });
  }
  let u,v,angle;
  for(let i=0;i<count;i++){
    if(i%3!==2){
      u=.03+.94*rand();v=.03+.94*rand();
      if(tail)angle=PI*.5+.14*sin(16*v)+.06*cos(4*u);
      else if(collar)angle=.075*sin(u*24);
      else if(n===15)angle=.79+.84*cos(12*u+2*v);
      else angle=cloth?.29*sin(13*u+5*v)+.27*cos(9*u+3*v)+.69*v*sin(18*u):.76*sin(14*u+4*v);
    }else{
      u+=.015*(rand()-.5);v+=(.012+rand()*.015)/rise;angle+=.17*(rand()-.5);
    }
    const l=(.024+.075*rand())*(tail?1.48:n===15?.72:1);
    const w=(.004+.012*rand()**1.3)*(fabric||n===15?.72:1);
    const sun=rand()<(.115+.14*v);
    const ink=fabric?pick(silk):pick(sun?light:cloth&&v<.66?lake:shore);
    paint(u,v,l*cos(angle),l*sin(angle),w,ink,.003+rand()*.0045,1.26+rand()*.5);
  }
  if(cloth){
    // Three clusters of flowering marks near the hem subtly repeat the
    // lilies on the water. Their broken reflections run into the folds.
    for(const [x,y,size] of [[.405,.39,1],[.58,.22,.71],[.837,.31,.89]]){
      for(let j=0;j<12;j++){
        const d=(rand()-.5)*.064*size;
        paint(x+d,y-.026-.081*rand(),.036+.071*rand(),.008*sin(j),.011*size,
          pick([0x317978,0x599d87,0x7dba99,0x94bb86,0x656fa3]),.009,1.55);
      }
      for(let j=0;j<10;j++){
        const angle=.07+.33*j,k=.043*size*(.6+.5*rand());
        paint(x+.49*k*cos(angle),y+.051*sin(angle)*size,k*cos(angle),k*sin(angle),.009*size,
          pick([0xfac7b2,0xf490a0,0xffcbac,0xe67493,0xf4c6cc]),.012+.004*rand(),1.77);
      }
      paint(x,y+.046*size,.021*size,.002,.006*size,0xffce65,.021,1.56);
    }
  }
}

// A narrow blue ribbon, three garden sprays and the glint where the brim
// turns up. Most touches follow a course of straw. A few cut across it.
export function bonnet(s){
  const rand=sampler(33962),pick=a=>a[Math.floor(rand()*a.length)];
  const rows=[
    [.24,.124,.138,0,0,0x92768c],[.242,.185,.199,0,0,0xbc9677],
    [.243,.212,.224,0,0,0xe5bd85],[.249,.216,.228,0,0,0xffdc9e],
    [.255,.206,.219,0,0,0xf5d58b],[.263,.178,.192,0,0,0xf8d9a0],
    [.274,.133,.141,0,0,0xc29372],[.317,.123,.13,0,0,0xeaba7c],
    [.343,.112,.12,0,0,0xf4cb8a],[.356,.087,.095,0,0,0xf7df9d],
    [.36,.051,.056,0,0,0xffe6ae],[.362,0,0,0,0,0xf5d99f]];
  const n=64;
  s.loft(rows,0xe9c98a,n,(a,u,j)=>{
    const ripple=.015*sin(2*a+1)*(1-u)+.008*sin(3*a)*sin(PI*u);
    return [.001*sin(15*a),ripple,.98+.11*sin(17*a+u)+.078*cos(a*3+4*u)];
  });
  const start=s.p.length/3;
  s.loft([[.268,.14,.151],[.274,.14,.151],[.299,.133,.143],[.308,.131,.139],[.31,.13,.138]],
    0x387278,n,(a,u)=>[.001*sin(7*a),.008*sin(2*a+1)+.004*sin(3*a),.92+.19*cos(a*11+u)]);
  for(let i=0;i<s.uv.length/2;i++){
    const j=Math.floor(i/(n+1)),k=i%(n+1);
    s.uv[2*i]=k/n+.02*sin(j*.7+tau*k/n);
    s.uv[2*i+1]=.093*j+.008*sin(11*tau*k/n);
  }
  // Sample the shaped straw by arcs instead of stamping straight dashes
  // on a flat disc. The underside is cooler in the reflected pond light.
  const at=(u,v,offset,channel)=>{
    const x=(u-Math.floor(u))*n,y=v,a=Math.floor(x),b=Math.floor(y),d=x-a,e=y-b;
    const i=3*(offset+b*(n+1)+a)+channel,k=i+3*(n+1);
    return (s.p[i]*(1-d)+s.p[i+3]*d)*(1-e)+(s.p[k]*(1-d)+s.p[k+3]*d)*e;
  };
  const amber=[0xf1ba6a,0xffda86,0xffebad,0xffefcf,0xbd8166,0xe39c6c,0xc9ae87];
  const cool=[0x747ca4,0xa995ae,0xad7e7c,0xd7bba4,0xe8c9a8,0xcfa88f];
  const band=[0x75b9ad,0x428391,0x245579,0x735b98,0x76afb4];
  for(let j=0;j<278;j++){
    const u=rand(),ribbon=j>=232,below=j<52,offset=ribbon?start:0;
    const v=ribbon?.29+rand()*3.48:below?.28+rand()*1.51:j<77?2.54+rand()*.63:3.37+rand()*6.97;
    const w=.08+.21*rand(),l=.02+rand()*.067;
    const tint=pick(ribbon?band:below?cool:amber);
    const slope=rand()-.5;
    s.net(3,2,(t,q)=>{
      const x=u+(t-.5)*l,y=v+slope*(t-.5)*.51+w*(2*q-1)*(.18+.82*sin(t*PI));
      const d=(q===.5?.0024:.0014);
      const radial=ribbon||v>6&&v<9||v>2&&v<3.36;
      const x0=at(x,y,offset,0),y0=at(x,y,offset,1),z0=at(x,y,offset,2);
      return [x0+(radial?d*sin(tau*x):0),y0+(below?-d:radial?0:d),z0+(radial?d*cos(tau*x):0),
        tint,x,y*.027,q<.3?.8:q>.6?1:1.26];
    });
  }
  const blossom=(a,y,size,tonal)=>{
    const cx=.143*sin(a),cz=.15*cos(a);
    function place(x,h,z){return [cx+x*cos(a)+z*sin(a),y+h,cz-x*sin(a)+z*cos(a)]}
    for(let i=0;i<5;i++){
      const tilt=i*2.39,leaf=pick([0x3e806c,0xa0ad5d,0x668884,0x539693]);
      s.net(2,3,(q,t)=>{
        const u=(2*q-1)*sin(PI*t)*.35,v=.5+t*1.52;
        return [...place(size*(v*cos(tilt)-u*sin(tilt)),size*(v*sin(tilt)+u*cos(tilt))*.76,.002*sin(PI*t)),
          leaf,t*.032,q*.017,q===.5?1.32:.8];
      });
    }
    for(let i=0;i<12;i++){
      const theta=i*2.4,r=size*(1-.042*i),tint=pick(tonal);
      s.net(2,3,(q,t)=>{
        const u=(2*q-1)*sin(t*2.82)*.46,v=.08+t;
        return [...place(r*(v*sin(theta)+u*cos(theta)),r*(v*cos(theta)-u*sin(theta)),.001*i+.008*t+.003*sin(PI*q)),
          tint,t*.041,q*.015,.69+.63*t+.25*sin(q*PI)];
      });
    }
    s.oval(...place(0,0,.017),size*.21,size*.23,size*.25,0xffb349,6);
    s.oval(...place(-.001,.002,.021),size*.13,size*.11,size*.12,0xffefd5,4);
  };
  const pink=[0xdb507b,0xffacac,0xe8758e,0xffc7b2,0xf393ab],cream=[0xffe2b9,0xfff2d5,0xf2bc9e,0xffcb9b];
  const lilac=[0x8c709f,0xaf99cf,0x917aad,0xe4cbe0,0xb19ed2];
  for(const [a,y,size,palette] of [[.7,.293,.036,pink],[1.04,.308,.024,cream],[1.22,.286,.018,lilac],
    [.43,.282,.018,cream],[-.65,.301,.029,cream],[-.42,.287,.022,pink],[-.91,.307,.017,lilac],
    [2.12,.299,.028,pink],[2.43,.284,.017,cream]])blossom(a,y,size,palette);
}
