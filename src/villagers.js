import {portraits} from './portraits.js';
import * as T from 'three';
import {drift} from './performance.js';

const {PI,sin,cos,abs}=Math,turn=PI*2;
const night=0x182446, ochre=0xffcb54, skin=0xffb665, linen=0xffecb0;

// One study in flesh and another in wool. The portrait covers the entire
// head, with its seam at the nape, the folds are combed up each garment.
export function studies(){
 const sheet=document.createElement('canvas');
 sheet.width=sheet.height=1024;
 const g=sheet.getContext('2d');
 let seed=814;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function arc(x,y,u,v,X,Y,w,hue){
  g.strokeStyle=hue;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(u,v,X,Y);g.stroke()
 }
 function paint(x,y,u,v,X,Y,w,hue){
  arc(x,y,u,v,X,Y,w,hue);
  const a=Math.atan2(Y-y,X-x);
  for(let i=0;i<5;i++){
   const k=(i===0?-.44:i===1?.37:r()-.5)*w;
   const h=-sin(a)*k,b=cos(a)*k;
   arc(x+h,y+b,u+h*1.1,v+b,X+h*.6,Y+b*.6,.5+.13*w*r(),i===1?'#39275066':'#fff4bf51')
  }
 }
 portraits(g,r);
 // The canvas below the head provides a separate weave, from long,
 // dark grooves to highly loaded strokes with a split tip.
 g.fillStyle='#ded9d2';g.fillRect(0,512,1024,512);
 for(let i=0;i<2200;i++){
  const x=r()*1040-9,y=517+r()*606,n=19+117*r(),k=10*sin(.019*x+1.6*cos(y*.014));
  const hue=['#f0ddba','#fdfbe0','#a0c6f3','#96a1bf','#797b9b','#e2f0fd','#fcf5e1','#d5cff9'][i%8];
  g.lineCap=i%2?'square':'round';
  arc(x,y,x+k*2,y-n*.46,x+k,Math.max(520,y-n),13,'#19235598');
  paint(x+3,y,x+k*2+2,y-n*.46,x+k+3,Math.max(521,y-n),6+10*r(),hue)
 }
 const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshBasicMaterial({map,side:T.DoubleSide,vertexColors:true})
}

// Swept sections carry their own lit and shadow edges, even in software.
// Each group of brush marks stays in the same indexed batch as its sitter.
export function brush(material,far,swatch=1){
 const v=[],colors=[],uv=[],ids=[];
 function sweep(n,m,color,point,face=false){
  if(far)n=Math.max(3,Math.floor(n/3));
  const first=v.length/3,ink=new T.Color();
  for(let i=0;i<=m;i++){
   for(let j=0;j<=n;j++){
    const u=j/n,t=i/m,a=(u-.5)*turn;
    const [x,y,z,shade=1,tone=color,U=u,V=t,soft=false]=point(a,t,i,j);
    const q=.69+.28*cos(a-.78)+.14*cos(9*a+3*t)+.06*sin(15*a-8*t);
    v.push(x,y,z);
    const light=face?.81+.23*cos(a-.56):soft||swatch<.08?.75+.3*cos(a-.78):q;
    ink.setHex(tone).multiplyScalar(shade*light);
    colors.push(ink.r,ink.g,ink.b);
    if(face)uv.push(U,V);
    else if(swatch===1)uv.push(.012+U*.97,.031+V*.419);
    else{
      // Finer dabs need only a small patch of linen. Vary the patch and
      // the bias of its threads, or each knuckle looks like the same cut.
      const offset=.5+.46*sin(first*1.383);
      const sampleU=swatch*(U+.096*sin(4*V+offset*9));
      uv.push(.053+.88*(offset*(1-swatch)+sampleU),.045+.37*(V*swatch+(1-swatch)*(1-offset)))
    }
    if(i&&j){
     const k=first+i*(n+1)+j;
     ids.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
    }
   }
  }
 }
 function profile(color,sections,folds=0,n=28){
  sweep(n,sections.length-1,color,(a,t,i)=>{
   const [y,w,d,z=0,c=color,k=1,x=0]=sections[i];
   const q=folds*sin(13*a+t*3.1)+.022*cos(a*3+4*t);
   return [x+w*sin(a)*(1+q),y,z+d*cos(a)*(1+q),k*(1+2.17*q),c]
  })
 }
 function dab(x,y,z,w,h,d,c,lean=0,n=10){
  sweep(n,far||n<6?3:6,c,(a,t)=>{
   const b=PI*(t-.5);
   return [x+w*sin(a)*cos(b)+lean*sin(b),y+h*sin(b),z+d*cos(a)*cos(b),.85+.22*sin(b),c,t*.39,.82-t*.52+cos(a)*.09]
  })
 }
 function rope(line,c,n=10){
  const points=line.map(([x,y,z])=>new T.Vector3(x,y,z));
  const tangents=points.map((v,i)=>points[Math.min(points.length-1,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize());
  let x=new T.Vector3(1,0,0);
  if(abs(x.dot(tangents[0]))>.88)x.set(0,1,0);
  const frames=tangents.map(t=>{
   const y=t.clone().cross(x).normalize();x=y.clone().cross(t).normalize();return [x,y]
  });
  sweep(n,line.length-1,c,(a,t,i)=>{
   const [x,y,z,r,color=c]=line[i],[u,b]=frames[i];
   const X=r*sin(a),B=r*cos(a);
   return [x+u.x*X+b.x*B,y+u.y*X+b.y*B,z+u.z*X+b.z*B,1,color]
  })
 }
 function finish(){
  const g=new T.BufferGeometry();
  for(const [name,data,size] of [['position',v,3],['uv',uv,2],['color',colors,3]])
   g.setAttribute(name,new T.Float32BufferAttribute(data,size));
  g.setIndex(ids);
  return new T.Mesh(g,material)
 }
 return {sweep,profile,dab,rope,finish,count:()=>v.length/3}
}

function face(material,kind,far){
 const {sweep,profile,dab,rope,finish}=brush(material,far);
 const man=kind===1,young=kind===2;
 const hair=man?0x733727:young?0x9d4623:0x402737;
 // Chin, lip, nostril, bridge, temple and crown. Map the cheeks across
 // half the turn, carrying each shade behind the hairline on the other half.
 const profileAt=[
  [509,.009,.009,.049],[486,.031,.045,.045],[454,.049,.071,.036],
  [428,.062,.084,.024],[403,.069,.096,.018],[387,.073,.097,.015],
  [362,.077,.101,.009],[345,.08,.105,.004],[335,.081,.109,.002],
  [309,.084,.111,.001],[280,.087,.109,0],[253,.087,.105,0],
  [238,.086,.108,-.001],[216,.088,.113,-.002],[186,.091,.116,-.005],
  [151,.096,.118,-.009],[110,.096,.117,-.014],[69,.085,.097,-.017],
  [32,.062,.068,-.017],[11,.034,.039,-.021],[4,.001,.001,-.017]
 ];
 sweep(60,profileAt.length-1,0xffffff,(a,t,i)=>{
  const [y,w,d,z]=profileAt[i];
  const ridge=[0,0,.001,0,.003,.001,.003,.018,.026,.021,.014,.009,.006,.003][i]||0;
  const cheek=Math.exp(-((abs(a)-.58)**2)*14);
  const orbit=Math.exp(-((abs(a)-.33)**2)*29);
  const relief=ridge*Math.exp(-a*a*72)*(young?.55:1)+cheek*(i>6&&i<11?.005:0)-orbit*(i===11?.006:0);
  const hue=man?0xffedc9:young?0xf9eac5:0xfff4ec;
  const jaw=1-(young?.20:man?-.11:0)*Math.max(0,1-i/7);
  const x=w*sin(a)*(man?1.06:young?1.07:1)*jaw;
  const chin=(man?.013:young?-.004:.006)*Math.exp(-a*a*11-((i-2)**2)/3);
  const shade=i===0?.37:i===1?.6:i===2?.77:i===11?.93:1;
  return [x+.002*Math.sin(i*.27),.271*(1-y/512)*(young?.95:1),z+d*cos(a)+relief+chin,shade,hue,
    (170+kind*342+Math.max(-164,Math.min(164,a*103)))/1024,1-y/1024]
 },true);
 for(const s of [-1,1]){
  dab(s*.084,.122,-.003,.016,.034,.019,skin,.004*s);
  dab(s*.092,.122,.009,.009,.021,.009,0xb05d43);
  if(!man){
   dab(s*.093,.091,.007,.007,.009,.007,ochre);
   if(!young)dab(s*.092,.076,.008,.006,.011,.006,linen);
  }
  if(!far){
   // Small ridges of paint follow the light around each orbit,
   // jaw and ear instead of tracing an unbroken ink outline.
   const warm=s>0,edge=warm?0xffe087:0x9ba5a2;
   const eye=young?.124:man?.141:.137;
   rope([[s*.018,eye+.013,.105,.0002],[s*.036,eye+.014,.102,.0017],[s*.05,eye+.009,.092,.002],[s*.058,eye+.004,.079,.0002]],edge,5);
   rope([[s*.086,.141,.017,.001],[s*.098,.145,.005,.003],[s*.1,.125,.009,.002],[s*.096,.108,.011,.0003]],edge,5);
   rope([[s*.014,.024,.094,.0001],[s*.026,.022,.091,.002],[s*.043,.037,.081,.003],[s*.051,.048,.077,.0001]],warm?0xec965d:0x9a5841,5);
   rope([[s*.04,.043,.094,.001],[s*.063,.061,.071,.002],[s*.075,.078,.033,.0001]],0xbd6732,5);
   rope([[s*.043,.115,.102,.0001],[s*.055,.124,.091,.0018],[s*.065,.127,.078,.0003]],s<0?0xc5854e:0xfaca71,5);
  }
 }
 // Full mass of hair, then individual strands combed around the temples.
 dab(0,.162,-.056,.109,.119,.099,hair);
 const locks=far?13:27;
 for(let i=0;i<locks;i++){
  const a=i/locks*turn,s=sin(a),z=cos(a),end=.085+.10*z+.014*abs(z);
  if(z>.56)continue;
  const c=[hair,man?0xab5b31:young?0xdd7438:0x784034,hair,0x793f2f][i%4];
  rope([[.009,.249,0,.037],[s*.071,.249,z*.074,.034],[s*.091,.22,z*.09,.031],[s*.099,.146+.032*z,z*.115,.019],[s*.09,end,z*.101,.001]],c,7)
 }
 for(const s of [-1,1]){
  for(let i=0;i<(far?2:6);i++){
   const off=i*.003;
   rope([[-.019,.237,.09,.005],[s*.041,.218+off,.108-off,.009],[s*(.071+off),.193+off,.091-off,.012],[s*(.086+off),.16+off,.051,.01],[s*.088,.125+off,.042,.002]],i%2?hair:man?0xdc7636:young?0xef9946:0x743c26,6)
  }
 }
 if(man){
  for(let i=-12;i<=12;i+=far?2:1){
   const k=i/12,a=k*1.52;
   const tint=[hair,0xa65730,0x69302c,0xcc6c34][Math.abs(i)%4];
   rope([[.088*sin(a),.045+.08*k*k,.122*cos(a)+.002,.008],[.088*sin(a),.025+.047*k*k,.121*cos(a),.015],[.075*sin(a),-.009+.024*k*k,.112*cos(a),.009],[.066*sin(a),-.027+.023*k*k+.005*cos(i),.106*cos(a),.001]],tint,6)
  }
  for(const s of [-1,1])rope([[0,.072,.118,.008],[s*.025,.067,.117,.011],[s*.041,.053,.105,.012],[s*.058,.045,.094,.001]],hair);
  if(!far){
   // Cut the brim with sun-facing golden ridges and short cane stitches.
   for(let j=0;j<35;j++){
    const a=turn*j/35,k=.006*sin(13*a);
    rope([[.137*sin(a),.219,.14*cos(a),.001],[.17*sin(a),.22,.175*cos(a),.006],[.201*sin(a)+k,.215,.213*cos(a),.002]],j%3?0xffdf79:0xb8732f,4);
    rope([[.081*sin(a),.039,.111*cos(a),.001],[.082*sin(a),.025,.124*cos(a),.005],[.069*sin(a),-.013+k,.115*cos(a),.001]],j%2?0x9c5339:0xe88e36,4)
   }
  }
  profile(ochre,[[.202,.113,.132,0,night],[.207,.207,.218,0,0x99512f],[.216,.205,.211,0,ochre],[.221,.133,.141,0,0x683733],[.248,.129,.143,0,0x395c78],[.254,.127,.14],[.315,.114,.127],[.328,.088,.096],[.317,.001,.001]],.025)
 }else{
  const c=young?0xcd4531:0x296477;
  // A tilted kerchief tied above the nape, finished with a broken selvedge.
  sweep(40,8,c,(a,t,i)=>{
   const w=[.115,.121,.122,.126,.118,.097,.075,.04,.001][i];
   const q=.003*sin(a*8+t*4)*(1-t);
   const y=[.156,.16,.17,.188,.225,.261,.28,.291,.294][i];
   const k=1+.22*sin(8*a+t*3)+.09*sin(19*a-t);
   const hue=[night,young?ochre:0xc2b590,c,c,c,c,young?0xea6444:0x538c99,c,c][i];
   return [(w+q)*sin(a)-.018*t,y+(.052*cos(a)+.013*sin(a)+.009*cos(3*a))*(1-t),-.012+(1.25*w+q)*cos(a)-.049*t,k,hue]
  });
  dab(-.025,.146,-.137,.087,.087,.075,c);
  for(const s of [-1,1]){
   const h=s>0?.02:-.064;
   rope([[-.012,.108,-.165,.028],[s*.046,.091,-.185,.033],[s*.063,.045,-.153,.024],[s*.107,h,-.119,.002]],c);
  }
  if(young)for(const side of [-1,1]){
   rope([[side*.082,.118,-.041,.024],[side*.106,.087,-.029,.025],[side*.092,.045,.009,.019],[side*.082,.014,.027,.014],[side*.10,-.009,.044,.008]],hair,7);
   dab(side*.094,.005,.036,.012,.014,.015,ochre);
  }
  if(!far)for(let i=0;i<14;i++){
   const a=turn*i/14,z=cos(a),x=sin(a);
   rope([[.126*x,.194+.042*z,.156*z-.027,.001],[.114*x-.009,.246+.026*z,.143*z-.046,.005],[.05*x-.011,.281+.012*z,.078*z-.052,.001]],i%4?young?0xe45a31:0x4d899b:0xdea24e,4)
  }
  if(!far)for(let i=0;i<18;i++){
   const a=i*turn/18;
   dab(.123*sin(a),.177+.046*cos(a)+.01*sin(a)+.007*cos(3*a),.155*cos(a)-.016,.005,.006,.005,i%2?linen:ochre,.005,5)
  }
 }
 return finish()
}
// Three neighbours. A traveller with a load of fruit pauses to offer
// an orange to a girl. At the well, the potter looks up from her jug.
function dress(material,kind,far){
 const {profile,dab,rope,sweep,finish,count}=brush(material,far);
 const man=kind===1,young=kind===2;
 const coat=young?0x86afa9:man?0x274477:0x385984;
 const stitch=young?0xad3f37:man?0x458357:0xbb4529;
 for(const s of [-1,1]){
  const toe=man?-.18*s:0;
  dab(.116*s,.076,.057+toe,.086,.068,.168,0x743c26,.012*s);
  dab(.116*s,.043,.061+toe,.089,.036,.172,night);
  if(man){
   // Take the load on the forward knee. The other foot braces against
   // the slope, directly below the basket.
   const knee=s<0?.231:-.031;
   rope([[.116*s,.063,toe,.069],[.116*s,.16,toe,.086],[.129*s,.417,knee,.096],
     [.124*s,.501,knee+.025,.111],[.123*s,.552,knee,.102],[.11*s,.733,knee*.52,.122],
     [.09*s,.904,0,.131],[.09*s,.961,0,.115]],0x303e64,16);
   for(let j=0;j<(far?1:5);j++){
    const y=.061+j*.009,x=.13*s;
    rope([[x,.108,.073+toe,.002],[x+.048*s,y+.026,.148+toe,.005],[x+.026*s,y+.009,.205+toe,.001]],0xa66338,4)
   }
   for(let i=0;i<5;i++){
    const y=.44+.029*i;
    rope([[.21*s,y-.029,knee,.002],[.17*s,y,knee+.106,.013],[.12*s,y+.007,knee+.139,.003]],i%2?0x527699:night,5)
   }
  }
 }
 if(!man){
  profile(young?0x317981:0x2d529a,[[.068,.339,.30,0,night],[.093,.361,.32],[.123,.352,.317,0,ochre],[.143,.35,.313],[.32,.339,.29],[.56,.306,.24],[.79,.265,.213],[.98,.202,.16],[1.04,.18,.13]],.074,44);
  sweep(24,7,linen,(a,t,i)=>{
   a=a*.273-.026;
   const q=.022*sin(14*a+.5+t*2);
   return [(q+.36-.15*t)*sin(a),.21+.811*t+.014*sin(a*7),(q+.323-.141*t)*cos(a)+.019,.88+q*7,[0x70442d,ochre,linen,linen,linen,linen,linen,0xd3874a][i]]
  })
 }
 profile(coat,[[.89,.232,.176],[.924,.239,.181],[.972,.22,.165],[1.08,.211,.157],[1.19,.213,.163],[1.299,.214,.127],[1.33,.205,.117],[1.375,.146,.094],[1.42,.075,.061]],.043);
 profile(stitch,[[.953,.236,.182,0,night],[.977,.234,.182],[1.003,.23,.181],[1.015,.227,.177,0,ochre]],.04);
 sweep(22,5,0xe69651,(a,t,i)=>{
  const w=[.087,.071,.060,.055,.056,.062][i];
  return [w*sin(a),1.389+.151*t,w*cos(a)+.002,[.49,.62,.75,.66,.54,.42][i],0xdf8857,.41+.012*sin(a),.067+.06*t,true]
 });
 if(kind){
  // The thumb lies along the knuckle of the pointing finger. The four
  // fingertips fan out slightly above the palm toward the orange.
  function openHand(x,y,z,side,pitch){
   const hues=young?[0xffda81,0xd78d56]:[0xf5ab58,0xb0693a];
   const p=(u,v,w,r)=>[x+u*side,y+v+w*pitch,z+w-v*pitch,r];
   rope([p(0,0,-.076,.038),p(.003,.005,-.014,.054),p(0,.01,.025,.048),p(0,.016,.051,.023)],hues[1]);
   for(let i=0;i<4;i++){
    const u=(i-1.5)*.021,l=[.102,.122,.114,.091][i],v=i===3?.016:0;
    rope([p(u*.8,.012,.008,.015),p(u,.009+v,.065,.016),p(u*1.17,.027+v,l,.011),p(u*1.2,.044+v,l+.004,.004)],hues[+(i===3)],6)
   }
   rope([p(-.016,0,-.031,.02),p(-.049,.021,.005,.021),p(-.064,.051,.036,.014),p(-.06,.062,.047,.005)],hues[0],6)
  }
  if(man){
   if(!far){
    for(let i=0;i<8;i++){
     const a=i/8*turn,x=sin(a),z=cos(a);
     rope([[-.213+.079*x,1.241+.05*z,.068+.059*z,.001],[-.231+.089*x,1.113+.062*z,.198+.062*z,.006],
     [-.258+.066*x,1.044+.069*z,.332+.031*z,.009],[-.215+.071*x,1.022+.071*z,.421,.005],[-.145+.056*x,1.025+.059*z,.513,.001]],i%3===0?0x699ec4:0x2d5891,5)
    }
   }
   rope([[-.17,1.31,0,.073],[-.213,1.224,.064,.082],[-.234,1.113,.198,.087],
    [-.25,1.041,.318,.074],[-.223,1.027,.393,.077],[-.156,1.003,.536,.062],
    [-.118,1.022,.64,.057,linen],[-.11,1.022,.666,.05,linen]],coat,15);
   openHand(-.1,1.027,.708,-1,.064);
   // Warm core with a sharp daub of chrome and a little green stem.
   sweep(26,12,0xffce65,(a,t)=>{
    const b=PI*(t-.5),r=.079*cos(b)*(1+.036*sin(9*a+3*t)+.014*cos(14*a));
    const dx=r*sin(a),dz=r*cos(a),dy=.077*sin(b);
    const lit=1.63+.37*sin(b)+.16*dx/.079;
    return [-.10+dx,1.124+dy,.759+dz,lit,t<.31?0xde5912:t<.77?0xff810d:0xffb820,.395+.021*cos(a),.245+.043*t+.012*sin(a),true]
   });
   if(!far)for(let i=0;i<28;i++){
    const a=turn*i/28,A=a+.115*sin(i*7.38);
    const pt=(b,r)=>[-.10+.079*sin(A+b*.23)*cos(b),1.124+.077*sin(b),.759+.079*cos(A+b*.23)*cos(b),r];
    const b=(i%5)*.198-.23;
    rope([pt(b-.37,.0002),pt(b,.002),pt(b+.45,.0017),pt(b+.64,.0004)],i%5===1?0xe46715:i%3===0?0xfffd71:0xffbf21,4)
   }
   dab(-.128,1.177,.802,.012,.007,.012,linen,.005);
   rope([[-.1,1.191,.758,.008],[-.093,1.213,.766,.007],[-.04,1.24,.748,.023],[.013,1.254,.739,.001]],0x859e38,7);
   // The other arm hooks the wicker handle over an elbow.
   rope([[.156,1.301,0,.08],[.239,1.233,.027,.077],[.274,1.129,.097,.083],[.278,1.029,.13,.074],
    [.311,.968,.193,.079],[.379,1.001,.241,.064],[.42,1.044,.266,.055,linen],[.448,1.05,.269,.048,linen]],coat,14);
   dab(.488,1.07,.276,.058,.061,.042,skin,.041);
   for(let i=0;i<4;i++)dab(.52,.997+i*.017,.295,.042,.016,.037,0xe88943,.006,7);
  }else{
   rope([[.184,1.31,0,.073],[.238,1.227,.092,.081],[.247,1.217,.226,.083],
    [.283,1.227,.346,.084],[.264,1.301,.472,.082],[.201,1.414,.624,.071],
    [.178,1.447,.705,.061,linen],[.173,1.463,.743,.058,linen]],coat,14);
   openHand(.156,1.495,.798,1,.56);
   rope([[-.168,1.293,0,.076],[-.245,1.193,.067,.078],[-.308,1.084,.082,.08],[-.353,1.005,.147,.079],
    [-.333,1.026,.247,.077],[-.301,1.073,.315,.057,linen],[-.283,1.097,.347,.052,linen]],coat,14);
   dab(-.268,1.14,.381,.057,.068,.057,skin,.019);
   for(let f=0;f<4;f++){
    const y=1.106+f*.02;
    rope([[-.288,y,.402,.012],[-.26,y,.427,.015],[-.219,y+.008,.415,.012],[-.22,y+.013,.392,.005]],0xffbd66,6)
   }
   dab(-.248,1.19,.401,.015,.037,.018,skin,-.02)
  }
 }else for(const s of [-1,1]){
  rope([[s*.162,1.305,0,.069],[s*.209,1.259,.016,.073],[s*.248,1.155,.076,.079],[s*.259,1.089,.125,.079],[s*.259,1.04,.211,.082],[s*.223,1.048,.292,.064],[s*.196,1.051,.332,.062,linen],[s*.18,1.034,.353,.054,linen]],coat,13);
  sweep(14,6,0xdb8d42,(a,t)=>{
   const b=PI*(t-.5);
   return [s*(.164-.016*sin(b))+.049*sin(a)*cos(b),1.01+.059*sin(b),.375+.052*cos(a)*cos(b),.81+.35*sin(b),0xda9654,.52+a*.019,.16+.061*t]
  });
  if(!far)for(let f=0;f<4;f++){
   const y=.985+.017*f;
   rope([[s*.181,y,.379,.012],[s*.164,y+.004,.422,.013],[s*(.126-.003*f),y+.008,.456,.009],[s*(.111-.003*f),y+.005,.461,.002]],f===3?0xffbf6a:0xdf9548,6)
  }
  dab(s*.136,1.048,.393,.015,.037,.018,skin,-s*.014);
 }
 // A knotted neckcloth for the picker. The child has a small scalloped
 // cape, the potter a larger striped shawl falling to one side.
 const hem=(a,t)=>{
  const b=a+(young?.01:.17),drop=(young?.128:.204)*Math.max(0,cos(b))**5;
  const back=.128*Math.max(0,-cos(b))**6;
  return 1.217+t*.199-(drop+back+.042*sin(a+.45))*(1-t)+.014*sin(a+.45)*t
 };
 const fold=(a,t,k=1)=>{
  const p=1+.026*sin(a*12+3*t)+.014*cos(a*7-t);
  const x=.322-.229*t**2.8,z=.232-.137*t**2.67;
  return [k*p*x*sin(a),hem(a,t),k*p*z*cos(a)]
 };
 const woven=young?[0x632133,linen,stitch,stitch,0xdb7562,stitch,0xb02f38,linen]:
   [night,ochre,stitch,stitch,stitch,stitch,0x762928,linen];
 if(man){
  profile(0x244551,[[1.36,.117,.094,0,night],[1.388,.11,.099],[1.405,.112,.103,0,0x2d8077],[1.444,.089,.092,0,0x3f9186],[1.451,.087,.085,0,0xa9d0b4],[1.446,.054,.058,0,night]],.043);
  for(const s of [-1,1]){
   rope([[s*.149,1.377,.046,.017],[s*.19,1.334,.099,.022],[s*.093,1.226,.169,.018],[s*.006,1.065,.169,.002]],0x557396,8);
   rope([[s*.15,1.374,.041,.018],[s*.142,1.314,.117,.026],[s*.099,1.24,.157,.021],[s*.011,1.098,.177,.002]],0x192f4e,9)
  }
  dab(.015,1.372,.095,.044,.035,.038,0x216f68);
  rope([[.015,1.367,.093,.028],[-.016,1.30,.135,.033],[.005,1.24,.158,.024],[.021,1.19,.176,.007]],stitch)
 }else{
  sweep(56,7,stitch,(a,t,i)=>[...fold(a,t),1,woven[i]]);
  if(!far)for(let i=0;i<36;i++){
   const path=[];
   for(let j=0;j<7;j++){
    const t=.14+j*.13,a=i/36*turn+.032*cos(3*t+i);
    path.push([...fold(a,t,1.005),.0004+.0038*sin(PI*j/6)])
   }
   rope(path,i%5===0?ochre:i%3===0?night:stitch,4)
  }
  if(!far)for(let i=0;i<42;i++){
   const a=i/42*turn;
   dab(...fold(a,.15),.006,.009,.006,i%2?ochre:linen,.004,5)
  }
  profile(linen,[[1.369,.102,.105,0,night],[1.4,.109,.102,0,0x9ca7a9],[1.418,.102,.094,0,linen],[1.444,.078,.073,.008,0xe6c484],[1.45,.06,.062,.007,0x956346]],.051);
  for(const s of [-1,1]){
   const line=[];
   for(let j=0;j<=8;j++)line.push([...fold(s*(.012+j*.131),.60+.026*j,1.025),.003]);
   rope(line,ochre,5)
  }
  const [x,y,z]=fold(-.02,.58,1.042);
  dab(x,y,z,.021,.029,.017,ochre);
  dab(x,y,z+.012,.014,.017,.013,0x427e7d)
 }
 const vesselStart=count();
 if(!kind){
  const z=.365;
  profile(0xf27a24,[[.772,.086,.084,z,night],[.78,.09,.088,z,ochre],[.806,.104,.104,z],[.876,.156,.154,z],[.927,.163,.161,z,0x8c4127],[.938,.168,.168,z,linen],[.95,.166,.167,z,0x244178],[.974,.165,.167,z,0x457a8c],[.986,.164,.165,z,linen],[1.004,.16,.16,z],[1.067,.109,.11,z],[1.119,.092,.093,z],[1.139,.103,.105,z,ochre],[1.154,.113,.113,z,ochre],[1.156,.09,.09,z,0x882c1e],[1.116,.081,.082,z,night],[1.11,0,0,z,night]],.019);
  rope([[.069,1.12,z,.013],[.173,1.13,z,.022],[.224,1.086,z,.019],[.231,1.023,z,.019],[.175,.959,z,.021],[.129,.945,z,.012]],0xe58432)
 }else if(man){
  const cx=.471,z=.288;
  profile(0xb0612e,[[.558,.112,.102,z,night,1,cx],[.596,.149,.129,z,ochre,1,cx],[.67,.184,.146,z,0x985437,1,cx],[.801,.22,.186,z,0xbc6835,1,cx],[.812,.219,.193,z,ochre,1,cx],[.82,.198,.167,z,0x6a2a27,1,cx],[.774,.147,.109,z,night,1,cx],[.77,.001,.001,z,night,1,cx]],.054);
  const handle=[];
  for(let i=0;i<=18;i++){
   const a=PI*i/18;
   handle.push([cx+.018*sin(a),.8+.272*sin(a),z+.177*cos(a),.017])
  }
  rope(handle,0xc88440,7);
  for(let i=0;i<(far?9:24);i++){
   const a=i*turn/(far?9:24);
   rope([[cx+.147*sin(a),.59,z+.127*cos(a),.004],[cx+.197*sin(a+.18),.69,z+.158*cos(a+.18),.009],[cx+.228*sin(a+.34),.798,z+.202*cos(a+.34),.004]],i%3?0xffbe56:0x59293b,4)
  }
  for(let i=0;i<7;i++){
   const x=cx+.121*sin(i*2.39),y=.805+.018*(i%4),d=z+.083*cos(i*2.39);
   dab(x,y,d,.065,.059,.064,[0xf98a21,0xffbb33,0xea761b][i%3]);
   if(!far)rope([[x,y+.054,d,.006],[x-.027,y+.064,d+.006,.009],[x-.048,y+.062,d+.02,.001]],0x487a47,5)
  }
 }else{
  rope([[-.207,.826,.455,.008],[-.266,1.123,.386,.011],[-.33,1.34,.414,.009],[-.412,1.603,.489,.013]],0x739039);
  for(const s of [-1,1])
   rope([[-.331,1.323,.423,.008],[-.33+.101*s,1.396,.435,.048],[-.354+.184*s,1.369,.452,.002]],s<0?0x749e51:0xa0b34f,7);
  for(let i=0;i<(far?15:31);i++){
   const a=turn*i/19,k=.14+.029*sin(i*5.45);
   rope([[-.41,1.61,.483,.015],[-.41+.056*sin(a),1.61+.102*cos(a),.486+.102*sin(a),.025],
    [-.41+.088*sin(a+.11),1.61+k*1.33*cos(a+.11),.484+.89*k*sin(a),.003]],
    [ochre,0xf69526,0xffed81,0xd56c20][i%4],5)
  }
  dab(-.429,1.61,.514,.064,.083,.061,0x6d3619);
  for(let i=0;i<(far?0:19);i++){
   const a=2.4*i,r=.012*Math.sqrt(i);
   dab(-.468+r*sin(a)*.67,1.61+r*cos(a),.552+r*sin(a)*.77,.009,.012,.008,i%3?0xbe7229:0xe9a434,0,5)
  }
 }
 const model=finish();
 if(!kind)model.userData.vesselStart=vesselStart;
 return model
}
// Lean and sway from planted soles: a shear, so the shoes never slide.
const skew=new T.Matrix4();
function sway(body,x,z){
 body.matrixAutoUpdate=false;body.updateMatrix();
 skew.set(1,x,0,0, 0,1,0,0, 0,z,1,0, 0,0,0,1);body.matrix.multiply(skew);body.matrixWorldNeedsUpdate=true;
}
const between=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
export function neighbours(at,land,shadow,oil=studies(),mouths={}){
 function neighbour(kind,name,x,z,orientation,scale){
  const root=at(x,z,orientation);root.name=name;
  const body=dress(oil,kind,false),head=face(oil,kind,false);
  const study=[body,head].map((mesh,i)=>[mesh,mesh.geometry,(i?face:dress)(oil,kind,true).geometry]);
  // Shift the centre of gravity toward the loaded hip and counterbalance
  // with the shoulders, including the model used outside the square.
  const lean=kind===1?.046:kind===2?.022:-.033;
  const width=kind===2?.84:kind===1?1.03:.963;
  for(const geometry of study[0].slice(1)){
   const p=geometry.attributes.position;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const weight=sin(Math.min(1,y/1.49)*PI);
    const lift=y<.55?.012*sin(7*x+1.23)*sin(y*PI/.55):0;
    const reach=kind===1?Math.max(0,y-.88)*.281:0;
    // The palms approach one another in different local coordinate systems.
    const give=kind===1&&z>.29?Math.min(1,(z-.29)*3):0;
    p.setXYZ(i,x*width+weight*lean*(1-give),y+lift+.064*x*weight-.013*reach,z+reach*(1-give)+.044*(y-1)+x*lean*1.21)
   }
  }
  let distant=false;
  body.add(head);root.add(body);body.scale.setScalar(scale);head.position.set(0,1.465,kind===1?.204:.04);
  if(kind===2)head.scale.setScalar(1.11);
  shadow(root,0,.023,0,1.43*scale,1.28*scale);
  // The iron lamp stands at the corner of the square, so the two
  // shadows diverge. Keep the end of each dab pinned to the cobbles.
  const phi=Math.atan2(x+8.67,z+15.06),dx=sin(phi),dz=cos(phi);
  const len=scale*(kind===1?2.77:1.55);
  const mark=shadow(root,0,0,0,1,1);
  mark.material.color.setHex(0x121334);mark.material.opacity=.85;
  mark.rotation.set(0,0,0);mark.position.set(0,0,0);
  mark.geometry.dispose();
  const patch=new T.PlaneGeometry(1,1,7,12),points=patch.attributes.position;
  for(let i=0;i<points.count;i++){
   const a=points.getX(i),b=points.getY(i),k=(b+.265)*len*1.72;
   const w=a*scale*(1.4+.22*cos(b*15));
   const u=dx*k+dz*w,v=dz*k-dx*w;
   points.setXYZ(i,u*cos(orientation)-v*sin(orientation),land.height(x+u,z+v)-root.position.y+.031,v*cos(orientation)+u*sin(orientation))
  }
  mark.geometry=patch;
  // Only the detailed model is used within arm's reach.
  const gestureGeometry=body.geometry;
  const gesturePoints=gestureGeometry.attributes.position;
  const rest=[];
  {
    const p=gesturePoints;
    for(let i=0;i<p.count;i++){
     const x=p.getX(i),z=p.getZ(i);
     // Animate the gift and the forearm as one, with a soft pivot in
     // each elbow. The flower in her other hand stays still.
     // All clay and water move together, only the elbow is flexible.
     const reach=kind?Math.min(1,(z-.23)*2.7):
      i>=body.userData.vesselStart?1:Math.min(1,(z-.219)*8)*Math.max(0,Math.min(1,(p.getY(i)-.79)*8));
     if(reach>0&&(!kind||(kind===1?x<.042:x>0)))rest.push(3*i,p.getY(i),z,reach);
    }
    if(rest.length){
      p.setUsage(T.DynamicDrawUsage);
      // Include the end of the reach in the culling sphere even if the
      // bound was first computed with the arm drawn back.
      gestureGeometry.computeBoundingSphere();
      gestureGeometry.boundingSphere.radius+=kind?.06:.18;
    }
  }
  // Lips and lids move in the painted skin itself.
  const mask=[];
  {
    const p=head.geometry.attributes.position,eye=kind===2?.124:kind===1?.141:.137;p.setUsage(T.DynamicDrawUsage);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(z<.06)continue;
      const jaw=between(-y,-.041,-.034)*between(y,-.012,.02)*between(.056-abs(x),0,.03);
      const lid=between(.027-abs(abs(x)-.036),0,.011)*between(.017-abs(y-eye),0,.01);
      const brow=between(.024-abs(abs(x)-.036),0,.012)*Math.exp(-(((y-eye-.017)/.008)**2));
      if(jaw+lid+brow>.01)mask.push([i,y,z,jaw,lid*(eye-y),brow,lid])
    }
  }
  let said=0,brows=0,leanX=0,leanZ=0,nodding=0,armed=true,beat=-9;
  function speakFace(level,blink,lift){
    const p=head.geometry.attributes.position;if(head.geometry!==study[1][1])return;
    for(const [i,y,z,jaw,lid,brow,k] of mask){p.setY(i,y-.0065*jaw*level+lid*blink+.004*brow*lift);p.setZ(i,z-.0018*jaw*level+.002*k*blink)}
    p.needsUpdate=true;
  }
  // The moon the potter speaks of is in the water itself. Keep both
  // reflections on the same weighted vertices as the rim of her jug.
  let pool,moon,held=0,previous;
  if(!kind){
    pool=new T.Mesh(new T.CircleGeometry(.075,25),new T.MeshBasicMaterial({color:0x549ace}));
    moon=new T.Mesh(new T.CircleGeometry(.031,19),new T.MeshBasicMaterial({color:0xffec94}));
    pool.rotation.x=-PI/2;moon.position.set(.007,-.01,.003);pool.add(moon);body.add(pool)
  }
  land.colliders.push({x,z,w:.55*scale,d:.57*scale,low:true});
  return (t,s,cam,conversation,reduced)=>{
   const speaking=kind===0&&conversation?.site==='woman'&&cam;
   const dt=Math.max(0,Math.min(.5,t-(previous??t)));
   previous=t;
   held+=(Number(!!s.well)-held)*(reduced?1:1-Math.exp(-2.01*dt));
   if(reduced)t=0;
   const d=cam?cam.position.distanceToSquared(root.position):0;
   root.visible=d<64*64;
   if(!root.visible)return;
   // At street scale let the embroidery and the earrings merge into the
   // painted silhouette. Hysteresis keeps the boundary still at rest.
   if(distant?d<16*16:d>18*18){
    distant=!distant;
    for(const [mesh,near,far] of study)mesh.geometry=distant?far:near;
   }
   const breath=sin(t*1.76+kind);
   const up=.5+.5*sin(.91*t+kind+1.3*drift(.31*t,kind+60));
   body.scale.y=scale*(1+.0035*breath);
   const level=kind||reduced?0:Math.max(0,mouths['The woman by the well']||0),calm=reduced?0:1;
   said+=(level-said)*(1-Math.exp(-dt*22));
   // A stressed syllable dips the chin, once, and the head finds its way back.
   if(level<.2)armed=true;if(armed&&level>.42&&t-beat>.5){armed=false;beat=t}
   nodding=calm*sin(Math.min(PI,(t-beat)*8.5))*Math.exp(-(t-beat)*2.2);
   const clock=(t+.21*kind)%4.27,blink=calm*Math.max(0,1-abs(clock-2.1-.9*drift(Math.floor(t/4.27),kind+70))*11);
   brows+=((speaking?.35+.6*said:0)+.35*drift(.4*t,kind+80)-brows)*(1-Math.exp(-dt*6));
   if(d<9*9&&!distant)speakFace(said,blink,brows*calm);
   // Shared rhythm: she looks at the fruit, then up at the man.
   // He follows a moment later. At the well the potter turns toward
   // nearby footsteps before letting her eyes return to the belfry.
   const glance=cos(.895*t+(kind===1?0:.74));
   if(pool)pool.visible=d<9*9&&held>.35;
   if(d<9*9){
    const p=gesturePoints;
    const gesture=kind?cos(1.16*t+.33*kind):up;
    const rise=kind===0?.122*held-.018*gesture:kind===1?gesture*.017:.037*gesture;
    const forward=kind===0?.041*held+.009*gesture:kind===1?-.039*gesture:.029*gesture;
    if(pool){
      pool.position.set(-.022,1.15+rise,.372+forward);
      moon.position.x=.015*sin(t*2.35)
    }
    for(let j=0;j<rest.length;j+=4){
     const n=rest[j],k=rest[j+3];
     p.array[n+1]=rest[j+1]+rise*k;
     p.array[n+2]=rest[j+2]+forward*k
    }
    p.needsUpdate=true
   }
   const viewer=speaking?cam.position:s;
   const dx=viewer.x-x,dz=viewer.z-z;
   const near=speaking?1:Math.max(0,Math.min(1,(3.89-Math.hypot(dx,dz))*.66));
   const look=Math.atan2(dx*cos(orientation)-dz*sin(orientation),dx*sin(orientation)+dz*cos(orientation));
   // The weight goes over to the other hip every few seconds and rests there.
   const hip=calm*Math.max(-1,Math.min(1,2.6*drift(.16*t+kind*3,kind+50)));
   leanX+=((.016*hip)-leanX)*(1-Math.exp(-dt*2.4));leanZ+=(calm*(.008*drift(.27*t,kind+55)+(speaking?.014+.012*said:0))-leanZ)*(1-Math.exp(-dt*3));
   const turn=near*Math.max(0,Math.min(1,2.38-abs(look)));
   if(kind===0){
     const nod=speaking?.085*nodding+.02*said:0,wander=drift(t*.33,61);
     body.rotation.y=turn*look*.31+.03*hip*(1-turn);sway(body,leanX,leanZ);
     head.rotation.set(.201*held*(1-.45*said)+.15*(1-turn)*wander+nod,
       (-.238+.3*drift(t*.21,62))*(1-turn)+turn*look*.67+(speaking?.05*drift(t*.9,63):0),-.049-leanX*2.2+.06*drift(t*.37,64)+(speaking?.04*drift(t*.7,65):0));
     return
   }
   sway(body,leanX*(kind===2?1.5:1),leanZ);body.rotation.y=calm*.05*drift(t*.24,kind+66);
   head.rotation.y=(kind===1?-.06:.04)+.081*glance+calm*.14*drift(t*.33,kind+67);
   head.rotation.x=(kind===1?.43+.131*glance:-.213+.222*glance)+.011*breath+calm*.05*drift(t*.6,kind+68);
   head.rotation.z=calm*.09*drift(t*.42,kind+69)-leanX*2
  }
 }
 const potter=neighbour(0,'The woman by the well',-4.2,-11,.38,.95);
 const farmer=neighbour(1,'The orange picker',-10.75,-15.58,.98,1);
 const girl=neighbour(2,'The sunflower',-9.57,-14.78,-2.16,.687);
 return (...args)=>{potter(...args);farmer(...args);girl(...args)}
}
