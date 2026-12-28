import {portraits} from './portraits.js';
import * as T from 'three';

const {PI,sin,cos,abs}=Math,turn=PI*2;
const night=0x182446, ochre=0xffcb54, skin=0xffb665, linen=0xffecb0;

// One study in flesh and another in wool. The portrait covers the entire
// head, with its seam at the nape, the folds are combed up each garment.
function studies(){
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
function brush(material,far){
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
    ink.setHex(tone).multiplyScalar(shade*(face?.81+.23*cos(a-.56):soft?.75+.3*cos(a-.78):q));
    colors.push(ink.r,ink.g,ink.b);
    if(face)uv.push(U,V);
    else uv.push(.012+U*.97,.031+V*.419);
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
 return {sweep,profile,dab,rope,finish}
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
  const hue=man?0xefd4b1:young?0xfff7f2:0xfff4ec;
  const x=w*sin(a)*(man?1.06:young?1.07:1);
  const shade=i===0?.37:i===1?.6:i===2?.77:i===11?.93:1;
  return [x+.002*Math.sin(i*.27),.271*(1-y/512)*(young?.95:1),z+d*cos(a)+relief,shade,hue,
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
  if(!far)for(let i=0;i<18;i++){
   const a=i*turn/18;
   dab(.123*sin(a),.177+.046*cos(a)+.01*sin(a)+.007*cos(3*a),.155*cos(a)-.016,.005,.006,.005,i%2?linen:ochre,.005,5)
  }
 }
 return finish()
}
// Three neighbours. The girl offers a sunflower to a man on his way
// back from the fields. At the well, the potter looks up from her jug.
function dress(material,kind,far){
 const {profile,dab,rope,sweep,finish}=brush(material,far);
 const man=kind===1,young=kind===2;
 const coat=young?0x86afa9:man?0x253961:0x385984;
 const stitch=young?0xad3f37:man?0x2d655c:0xbb4529;
 for(const s of [-1,1]){
  dab(.11*s,.07,.057,.086,.068,.168,0x522d23);
  dab(.11*s,.049,.061,.089,.036,.172,night);
  if(man)rope([[.11*s,.06,0,.065],[.11*s,.17,0,.087],[.114*s,.49,.032,.092],[.119*s,.58,.038,.113],[.114*s,.61,.03,.096],[.097*s,.92,0,.132],[.098*s,1,0,.115]],0x303752,14)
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
 for(const s of [-1,1]){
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
 if(!kind){
  const z=.365;
  profile(0xf27a24,[[.772,.086,.084,z,night],[.78,.09,.088,z,ochre],[.806,.104,.104,z],[.876,.156,.154,z],[.927,.163,.161,z,0x8c4127],[.938,.168,.168,z,linen],[.95,.166,.167,z,0x244178],[.974,.165,.167,z,0x457a8c],[.986,.164,.165,z,linen],[1.004,.16,.16,z],[1.067,.109,.11,z],[1.119,.092,.093,z],[1.139,.103,.105,z,ochre],[1.154,.113,.113,z,ochre],[1.156,.09,.09,z,0x882c1e],[1.116,.081,.082,z,night],[1.11,0,0,z,night]],.019);
  rope([[.069,1.12,z,.013],[.173,1.13,z,.022],[.224,1.086,z,.019],[.231,1.023,z,.019],[.175,.959,z,.021],[.129,.945,z,.012]],0xe58432)
 }else{
  profile(0xd49345,[[.82,.149,.12,.324,night],[.838,.154,.118,.324],[.917,.198,.145,.324],[1.03,.187,.134,.324],[1.041,.19,.139,.324,ochre],[1.038,.169,.123,.324,night],[1,.001,.001,.324,night]],.054);
  for(let i=0;i<7;i++){
   const x=.109*sin(i*2.39),y=1.031+.014*(i%4),z=.33+.066*cos(i*2.39);
   const color=(man?[0xf98a21,0xffbb33,0xea761b]:[0x759442,0x86a642,0xa1b85a])[i%3];
   sweep(11,6,color,(a,t)=>{
    const b=PI*(t-.5);
    return [x+.057*sin(a)*cos(b),y+.056*sin(b),z+.056*cos(a)*cos(b),.88+.67*sin(b),color,.54+.02*sin(a),.08+.11*t,true]
   });
   if(!far)rope([[x,y+.054,z,.006],[x-.027,y+.064,z+.006,.009],[x-.048,y+.062,z+.02,.001]],0x487a47,5)
  }
  if(young){
   rope([[0,1.04,.344,.012],[-.068,1.206,.356,.008],[-.209,1.412,.36,.011]],0x66943d);
   for(let i=0;i<17;i++){
    const a=turn*i/17;
    rope([[-.21,1.41,.36,.013],[-.21+.05*sin(a),1.41+.077*cos(a),.367+.058*sin(a),.022],[-.21+.094*sin(a+.11),1.41+.143*cos(a+.11),.359+.096*sin(a),.002]],i%2?ochre:0xf69526,5)
   }
   dab(-.231,1.41,.38,.044,.057,.044,0x673417)
  }
 }
 return finish()
}
export function neighbours(at,land,shadow){
 const oil=studies();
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
    p.setXYZ(i,x*width+weight*lean,y+lift+.064*x*weight,z*(kind===2?.92:1)+.052*(y-1)+x*lean*1.93)
   }
  }
  let distant=false;
  body.add(head);root.add(body);body.scale.setScalar(scale);head.position.set(0,1.478,.04);
  if(kind===2)head.scale.setScalar(1.11);
  shadow(root,0,.044,0,1.67*scale,1.47*scale);
  land.colliders.push({x,z,w:.55*scale,d:.57*scale,low:true});
  return (t,s,cam)=>{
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
   const up=.5+.5*cos(.91*t+kind);
   body.scale.y=scale*(1+.002*breath);
   head.rotation.y=(kind===0?-.238:-.10)+.114*sin(t*.71);
   head.rotation.x=(kind===1?.215:kind===2?-.21:.082-.20*up)+.011*breath;
   head.rotation.z=(kind===0?-.082:0)+.036*cos(t*1.13+kind)
  }
 }
 const potter=neighbour(0,'Kvinnan vid brunnen',-4.2,-11,.38,.95);
 const farmer=neighbour(1,'Apelsinplockaren',-10.75,-15.58,.98,1);
 const girl=neighbour(2,'Solrosen',-9.57,-14.78,-1.92,.687);
 return (t,s,cam)=>{potter(t,s,cam);farmer(t,s,cam);girl(t,s,cam)}
}
