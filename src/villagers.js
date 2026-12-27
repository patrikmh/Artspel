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
 g.fillStyle='#be8055';g.fillRect(0,0,1024,516);
 g.lineCap='round';
 for(let i=0;i<2400;i++){
  const x=r()*1024,y=r()*512,f=x-512;
  const lit=['#d48448','#da7754','#e19943','#e9b879','#e2a35d','#f0b963','#b17640'];
  const cool=['#894337','#cb7144','#6c4638','#818065','#495450','#913e37','#b87032'];
  const a=.43*sin(y*.021+f*.02)-f*.006;
  const n=19+r()*39;
  paint(x,y,x+sin(a+.23)*n*.5,y+cos(a+.23)*n*.5,x+sin(a)*n,y+cos(a)*n,5+16*r(),
    (abs(f-31)<87+r()*92?lit:cool)[Math.floor(r()*7)])
 }
 for(const s of [-1,1]){
  const x=512+s*44,y=236+(s===1?2:0),k=s===1;
  for(let j=0;j<52;j++){
   const u=512+s*(26+74*r()),v=y+27+73*r();
   arc(u,v,u+s*13,v-2,u+s*22,v-15,4+10*r(),['#e74f2799','#a1392398','#ffb04eaa','#ffdb64bb','#97492498'][j%5])
  }
  paint(x-s*26,235,x,200,x+s*32,223,31,k?'#ac5126':'#955137');
  paint(x-s*27,211,x,179,x+s*40,209,12,'#552831');
  arc(x-s*23,200,x,171,x+s*32,198,5,'#743627');
  arc(x-s*27,190,x,164,x+s*34,191,7,k?'#fff295':'#d99b42');
  arc(x-s*25,y+7,x,y+34,x+s*27,y+4,11,'#944028');
  arc(x-s*24,y+3,x,y+21,x+s*24,y,9,k?'#ffe177':'#ffb554');
  arc(x-s*22,y+4,x,y-6,x+s*20,y,15,'#feecb1');
  const dot=(X,Y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(X,Y,r,0,turn);g.fill()};
  dot(x+3,y,12,'#392432');dot(x+4,y,8,'#2e665d');dot(x+4,y-2,5,'#18112d');
  arc(x-s*22,y+4,x,y-24,x+s*29,y-4,9,'#301633');
  dot(x+8,y-5,3.8,'#ffffdd');
  arc(x+s*30,y+14,x+s*38,y+12,x+s*41,y+3,4,'#74352d');
  paint(512+s*24,305,512+s*42,328,512+s*44,364,7,'#ad543c');
 }
 paint(502,232,505,266,493,297,11,'#a6462c');paint(519,222,518,278,522,293,10,'#ffe383');
 arc(495,305,507,317,526,306,9,'#782732');
 paint(480,350,502,330,543,348,15,'#bb4120');paint(489,354,513,370,536,350,11,'#eb7449');
 arc(480,345,514,355,544,345,6,'#67232d');arc(501,357,515,362,527,357,4,'#ffb465');
 arc(497,376,519,384,534,370,8,'#9b482b');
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
    const [x,y,z,shade=1,tone=color,U=u,V=t]=point(a,t,i,j);
    const q=.69+.28*cos(a-.78)+.14*cos(9*a+3*t)+.06*sin(15*a-8*t);
    v.push(x,y,z);
    ink.setHex(tone).multiplyScalar(shade*(face?.93+.19*cos(a-.86):q));
    colors.push(ink.r,ink.g,ink.b);
    if(face)uv.push(u,.501+.498*t);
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
 const hair=man?0x733727:young?0xe5913b:0x5c2d25;
 const size=[.041,.071,.089,.099,.111,.117,.121,.121,.119,.114,.104,.082,.007];
 sweep(52,12,0xffffff,(a,t,i)=>{
  const width=size[i]*(man?1.06:1),d=width*(young?1.03:1.10);
  const hue=man?0xe9ac85:young?0xffeed9:0xffffff;
  return [width*sin(a),.30*t,.069*(1-t)**3+d*cos(a),i===0?.36:i===1?.75:1,hue]
 },true);
 for(const s of [-1,1]){
  dab(s*.116,.138,-.001,.023,.046,.023,skin);
  dab(s*.12,.10,.01,.011,.018,.01,ochre)
 }
 profile(0xffc767,[[.104,.006,.003,.14,0x842d25],[.114,.021,.022,.139,0xe68c47],[.124,.016,.018,.148,0xffcf6d],[.163,.009,.009,.131],[.179,.004,.002,.122]],0,12);
 dab(.007,.128,.16,.005,.014,.006,0xffde85);
 // Hair arcs part to frame the brow and descend behind each ear.
 for(let i=0;i<21;i++){
  const a=i/21*turn,s=sin(a),z=cos(a),end=.092+.127*z+.023*abs(z);
  if(z>.61) continue;
  rope([[.009,.276,0,.048],[s*.071,.273,z*.078,.045],[s*.105,.241,z*.108,.037],[s*.126,.171+.041*z,z*.134,.023],[s*.13,end,z*.122,.002]],i%4?hair:0xbb6431,7)
 }
 if(man){
  for(let i=-13;i<=13;i++){
   const k=i/13,a=k*1.6;
   rope([[.108*sin(a),.066+.068*k*k,.122*cos(a)+.002,.013],[.111*sin(a),.029+.066*k*k,.132*cos(a),.018],[.101*sin(a),-.022+.031*k*k,.128*cos(a),.011],[.094*sin(a),-.048+.03*k*k,.117*cos(a),.001]],i%3?hair:0xdc813c,6)
  }
  for(const s of [-1,1])rope([[0,.094,.145,.013],[s*.03,.082,.141,.017],[s*.061,.065,.124,.012],[s*.075,.055,.101,.001]],hair);
  profile(ochre,[[.196,.13,.144,0,night],[.205,.218,.221,0,0x9f542d],[.213,.21,.216,0,ochre],[.221,.159,.174,0,0x683733],[.247,.158,.176,0,0x395c78],[.251,.155,.171],[.333,.129,.135],[.344,.097,.097],[.33,.001,.001]],.025)
 }else{
  const c=young?0xbc342c:0x287789;
  profile(c,[[.211,.147,.157,-.009,night],[.221,.149,.163,-.009,ochre],[.241,.154,.166,-.011],[.267,.153,.17,-.017],[.306,.127,.143,-.019],[.329,.078,.079,-.036],[.34,.001,.001,-.04]],.043);
  dab(0,.134,-.123,.111,.112,.075,c);
  for(const s of [-1,1])rope([[.002,.101,-.162,.041],[s*.054,.063,-.176,.044],[s*.087,-.044,-.136,.032],[s*.141,-.09,-.111,.004]],c);
  if(!far)for(let i=0;i<17;i++)dab(.148*sin(i*.36),.235,.158*cos(i*.36)-.01,.009,.012,.008,ochre,.007,5)
 }
 return finish()
}

// Three neighbours. The girl offers a sunflower to a man on his way
// back from the fields. At the well, the potter looks up from her jug.
function dress(material,kind,far){
 const {profile,dab,rope,sweep,finish}=brush(material,far);
 const man=kind===1,young=kind===2;
 const coat=young?0x86afa9:man?0x253961:0x355d9f;
 const stitch=young?0xad3f37:man?0x2d655c:0xc34823;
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
 profile(coat,[[.89,.232,.176],[.924,.239,.181],[.972,.22,.165],[1.08,.211,.157],[1.19,.218,.173],[1.3,.235,.174],[1.385,.24,.14],[1.432,.158,.104],[1.47,.083,.073]],.053);
 profile(stitch,[[.953,.236,.182,0,night],[.977,.234,.182],[1.003,.23,.181],[1.015,.227,.177,0,ochre]],.04);
 profile(0xc36839,[[1.39,.093,.076],[1.49,.067,.067,0,0xe78a46],[1.56,.079,.077,0,skin]]);
 for(const s of [-1,1]){
  rope([[s*.173,1.367,0,.072],[s*.232,1.315,.016,.079],[s*.268,1.155,.076,.079],[s*.277,1.089,.125,.089],[s*.259,1.04,.211,.082],[s*.223,1.048,.292,.064],[s*.196,1.051,.332,.062,linen],[s*.18,1.034,.353,.054,linen]],coat,13);
  dab(s*.16,1.014,.378,.051,.056,.054,skin);
  if(!far)for(let f=0;f<4;f++){
   const y=.991+.017*f;
   rope([[s*.176,y,.385,.012],[s*.154,y,.423,.013],[s*.117,y+.008,.456,.009],[s*.105,y+.002,.461,.002]],skin,6)
  }
  dab(s*.136,1.048,.393,.015,.037,.018,skin,-s*.014);
 }
 // The curved hem, collar, brooch and embroidery share one drape.
 const hem=(a,t)=>1.272+t*.20-(.189*cos(a)**6+.035*cos(a))*(1-t);
 sweep(56,7,stitch,(a,t,i)=>{
  const k=1+.033*sin(a*12+3*t);
  return [k*(.371-.266*t*t)*sin(a),hem(a,t),k*(.26-.151*t*t)*cos(a),1,[night,ochre,stitch,stitch,stitch,stitch,0x942d25,linen][i]]
 });
 if(!far)for(let i=0;i<37;i++){
  const path=[];
  for(let j=0;j<6;j++){
   const t=.23+j*.122, a=i/37*turn+.043*cos(3*t+i);
   const k=1.006+.033*sin(a*12+3*t);
   path.push([k*(.371-.266*t*t)*sin(a),hem(a,t),k*(.26-.151*t*t)*cos(a),.001+.004*sin(PI*j/5)])
  }
  rope(path,i%5===0?ochre:i%3===0?night:stitch,4)
 }
 if(!far)for(let i=0;i<39;i++){
  const a=i/39*turn,t=.174,k=1+.033*sin(a*12+3*t);
  dab(k*(.371-.266*t*t)*sin(a),hem(a,t),k*(.26-.151*t*t)*cos(a),.008,.013,.008,i%2?ochre:linen,.004,5)
 }
 dab(0,1.295,.228,.038,.043,.018,ochre);
 dab(0,1.295,.241,.021,.027,.014,0x427e7d);
 if(!kind){
  const z=.365;
  profile(0xf27a24,[[.772,.086,.084,z,night],[.78,.09,.088,z,ochre],[.806,.104,.104,z],[.876,.156,.154,z],[.927,.163,.161,z,0x8c4127],[.938,.168,.168,z,linen],[.95,.166,.167,z,0x244178],[.974,.165,.167,z,0x457a8c],[.986,.164,.165,z,linen],[1.004,.16,.16,z],[1.067,.109,.11,z],[1.119,.092,.093,z],[1.139,.103,.105,z,ochre],[1.154,.113,.113,z,ochre],[1.156,.09,.09,z,0x882c1e],[1.116,.081,.082,z,night],[1.11,0,0,z,night]],.019);
  rope([[.069,1.12,z,.013],[.173,1.13,z,.022],[.224,1.086,z,.019],[.231,1.023,z,.019],[.175,.959,z,.021],[.129,.945,z,.012]],0xe58432)
 }else{
  profile(0xd49345,[[.82,.149,.12,.324,night],[.838,.154,.118,.324],[.917,.198,.145,.324],[1.03,.187,.134,.324],[1.041,.19,.139,.324,ochre],[1.038,.169,.123,.324,night],[1,.001,.001,.324,night]],.054);
  for(let i=0;i<6;i++)dab(.117*sin(i*2.39),1.04+.015*i,.33+.072*cos(i*2.39),.057,.059,.055,man?0xf9a336:0x66852e);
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
  let distant=false;
  body.add(head);root.add(body);body.scale.setScalar(scale);head.position.set(0,1.494,.015);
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
   head.rotation.y=.087*sin(t*.71)-.09;
   head.rotation.x=(kind===1?.32:kind===2?-.32:.07-.23*up)+.011*breath;
   head.rotation.z=.034*cos(t*1.13+kind)
  }
 }
 const potter=neighbour(0,'Kvinnan vid brunnen',-4.2,-11,.38,.95);
 const farmer=neighbour(1,'Apelsinplockaren',-10.75,-15.58,.98,1);
 const girl=neighbour(2,'Solrosen',-9.57,-14.78,-1.92,.687);
 return (t,s,cam)=>{potter(t,s,cam);farmer(t,s,cam);girl(t,s,cam)}
}
