import * as T from 'three';

const {sin,cos,PI,max,min,hypot,sqrt,abs}=Math,TAU=PI*2;
const X=-34,Z=3,Y=.064;
const clamp=t=>max(0,min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const blend=(a,b,t)=>a+(b-a)*t;
const V=(...a)=>new T.Vector3(...a);
const palette=c=>new T.Color(c);
const ell=(g,x,y,w,h,fill)=>{
 g.fillStyle=fill;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()
};

// One sheet for the short down, the long barbs of the primary feathers,
// and the softer striations along the neck. Small gutters protect the
// joins even at oblique angles with the software texture sampler.
function featherAtlas(mapped){
 return mapped(768,768,g=>{
   let seed=3416;
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   g.fillStyle='#fffcfb';g.fillRect(0,0,768,768);
   g.lineCap='round';
   function stroke(x,y,u,v,a,b,col,w){
     g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(u,v,a,b);
     g.strokeStyle=col;g.lineWidth=w;g.stroke()
   }
   for(let j=1;j<13;j++){
     for(let i=0;i<29;i++){
       const x=27*(i-.5*(j%2)),y=j*17+10+rand()*2.9;
       stroke(x-16,y-9,x-1,y+12,x+16,y-4,'#81422c23',3);
       stroke(x-10,y-4,x-2,y+7,x+12,y-3,'#57405748',1);
       for(let n=0;n<6;n++){
         const a=(rand()-.5)*27;
         stroke(x+a*1.6,y-19,x+a,y-8,x+a*.71,y+2-abs(a)*.38,'#af563e2a',rand()*1.7)
       }
     }
   }
   for(const x of [190,576]){
     for(let i=0;i<117;i++)for(const d of [-1,1]){
       const y=276+i*1.62,w=d*(114+rand()*83);
       stroke(x,y,x+w*.79,y+12,x+w,y+26+rand()*5,i%6?'#ad47372c':'#473f5e54',1+rand()*1.3)
     }
     stroke(x,273,x+15,343,x+1,489,'#ad5d415e',7);
     stroke(x-5,273,x+11,343,x-2,489,'white',4)
   }
   for(let j=0;j<870;j++){
     const x=rand()*768,y=539+rand()*196;
     stroke(x,y,x+12,y-1,x+42,y-7-rand()*6,j%3?'#ac62321f':'#47406224',.32+rand()*1.4)
   }
 })
}

// Loft each quill independently. All plumage is baked into one mesh, including
// the warm crest of light and the cool reflected blue on its underside.
function carving(plume=false){
 const pos=[],rgb=[],idx=[],uv=[];
 const lamp=V(-.77,.57,-.28).normalize();
 function patch(n,m,point,lit,layer=-1){
   const start=pos.length/3,geo=[];
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)geo.push(point(i/n,j/m));
   const pt=(i,j)=>geo[i+(n+1)*j];
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
     const a=pt(i,j),o=start+i+j*(n+1);
     if(i<n&&j<m)idx.push(o,o+n+1,o+1,o+1,o+n+1,o+n+2);
     const along=pt(i,min(j+1,m)).clone().sub(pt(i,max(j-1,0)));
     const cross=pt(min(i+1,n),j).clone().sub(pt(max(i-1,0),j));
     const norm=cross.cross(along).normalize();
     const c=lit(i/n,j/m,a,norm.dot(lamp),norm);
     if(plume)uv.push(layer<0?.02:.01+.98*i/n,layer<0?.66:1-(layer+.055+.88*j/m)/3);
     pos.push(a.x,a.y,a.z);rgb.push(c.r,c.g,c.b)
   }
 }
 const paint=(dark,half,gold)=>(u,t,p,q,n)=>{
   const tone=palette(dark).lerp(palette(half),ease(.49+.75*q+.25*n.y));
   return tone.lerp(palette(gold),ease((q-.11)*1.2)).multiplyScalar(.69+.31*ease(p.y/.71))
 };
 const white=(u,t,p,q,n)=>{
   const cool=palette(0x444464).lerp(palette(0xc69b86),ease(.45+.58*q+.19*n.y));
   const soft=cool.lerp(palette(0xffedc2),ease(.37+.64*q+.46*n.y));
   const rim=ease((abs(n.x)+n.y*.36-.62)*2.1);
   return soft.lerp(palette(0xfff8d7),rim*.62).multiplyScalar(.47+.56*ease(p.y/.88))
 };
 function egg(at,r,color=white,n=18,m=12,tilt=0){
   patch(n,m,(u,t)=>{
     const a=TAU*u,b=(.5-t)*3.14,x=r[0]*cos(a)*cos(b),y=r[1]*sin(b);
     return V(at[0]+x*cos(tilt)-y*sin(tilt),at[1]+y*cos(tilt)+x*sin(tilt),at[2]+r[2]*sin(a)*cos(b))
   },color,plume&&color===white?0:-1)
 }
 function tube(data,n,m,lit=white){
   const line=new T.CatmullRomCurve3(data.map(p=>V(...p)));
   const rows=[];
   for(let j=0;j<=m;j++){
     const t=j/m,pt=line.getPoint(t),tangent=line.getTangent(t);
     const x=tangent.clone().cross(V(0,0,1)).normalize(),z=tangent.clone().cross(x);
     const k=t*(data.length-1),i=min(data.length-2,Math.floor(k)),r=blend(data[i][3],data[i+1][3],k-i);
     rows.push({pt,x,z,r})
   }
   patch(n,m,(u,t)=>{
     const {pt,x,z,r}=rows[Math.round(t*m)];
     return pt.clone().addScaledVector(x,r*cos(TAU*u)).addScaledVector(z,r*sin(TAU*u))
   },lit,plume?(m>30?2:1):-1)
 }
 function finish(){
   const geo=new T.BufferGeometry();
   if(plume)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);return geo
 }
 return {egg,paint,tube,patch,finish,white}
}
function plumage(){
 const b=carving(true);
 b.egg([0,.52,-.12],[1.29,.757,1.6],b.white,32,22);
 for(let i=-5;i<=5;i++){
   const k=i*.15;
   b.tube([[k*.25,.62,-.52,.11],[k*.7,.73,-1.27,.214],[k,.82,-1.66,.182],[1.26*k,1.04-.48*k*k,-2.36+k*k,.01]],7,9)
 }
 b.egg([0,.66,.85],[.72,.69,.76],b.white,26,18);
 for(const side of [-1,1]){
   // Crescent-shaped lifted wing and overlapping primaries, secondaries and coverts.
   b.egg([side*.81,.82,-.23],[.68,.57,1.18],b.white,24,16,.34*side);
   for(let j=0;j<14;j++){
     const a=j/13,h=a**1.25;
     b.patch(8,10,(u,t)=>{
       const f=sin(PI*t*.997+.003)**.62*(1.12-.46*t);
       const x=blend(.36+.77*a,.69+1.01*a,t)+cos(u*TAU)*.138*f;
       const y=blend(.67,1.11+h*.91,t)+sin(u*TAU)*.21*f+.17*sin(t*PI);
       const z=blend(.96-.63*a,-1.89+.44*h,t)-.33*sin(t*PI);
       return V(side*x,y,z)
     },(u,t,p)=>palette(0x423e60).lerp(palette(0xffecb7),.12+.32*t+.54*(1+sin(u*TAU))*.5),1)
   }
   for(let tier=0;tier<3;tier++){
     const count=10-tier;
     for(let j=0;j<count;j++){
       const q=j/(count-1),base=.47+.12*tier,l=1-.19*tier;
       const tipX=1.81-.44*q+.15*sin(q*PI)-tier*.093;
       const tipY=.86+1.61*q+.16*sin(q*PI)-tier*.24;
       const tipZ=.52-2.09*q+.15*tier;
       const w=.208-.017*tier;
       b.patch(8,9,(u,t)=>{
         const a=u*TAU,f=sin(PI*t*.997+.003)**.63*(1.21-.48*t);
         const x=blend(base,tipX,t)+.27*sin(t*PI)*l+cos(a)*w*.45*f;
         const y=blend(.55+.16*q,tipY,t)+sin(a)*w*f-.16*sin(t*PI);
         const z=blend(1.13-q*.73,tipZ,t)+w*f*sin(a)+tier*.09*cos(t*PI*.5);
         return V(side*x,y,z)
       },(u,t,p)=>{
         const margin=.5-.5*cos(u*TAU),v=sin(PI*t*.96);
         const shade=palette(0x30294b).lerp(palette(0xcc9b65),.21+.53*margin);
         return shade.lerp(palette(0xfff9df),ease(.023+.61*v+.58*t)*(.28+.7*margin)).lerp(palette(0xffd17e),t**8*.67)
       },1)
     }
   }
 }
 return b.finish()
}
function neck(sleep){
 const b=carving(true);
 const p=sleep?[[0,.61,1.08,.27],[-.13,1.08,1.24,.34],[-.47,1.38,1.35,.248],[-.48,1.82,1.37,.199],[-.19,2.1,1.35,.18],[.22,2.08,1.31,.16],[.52,1.85,1.28,.19]]:
 [[0,.61,1.08,.27],[-.13,1.17,1.27,.345],[-.38,1.69,1.34,.235],[-.42,2.19,1.3,.197],[-.17,2.66,1.21,.167],[.21,3.06,1.14,.161],[.34,3.55,1.1,.16],[.2,3.94,1.05,.158],[-.1,4.14,1.02,.198]];
 b.tube(p,16,42);
 const [x,y,z]=p.at(-1),angle=sleep?-1.35:PI+.19;
 const at=(u,h,d=0)=>[x+cos(angle)*u-sin(angle)*h,y+sin(angle)*u+cos(angle)*h,z+d];
 const ink=b.paint(0x120f1c,0x21121a,0x553033),bill=b.paint(0x7d210c,0xe95511,0xfdaa26);
 b.egg(at(.035,0),[.362,.266,.245],b.white,22,14,angle);
 b.egg(at(.254,.016),[.154,.203,.208],ink,16,12,angle);
 // Tapered bill with the dark nail and the slit between the two jaws.
 b.patch(18,12,(u,t)=>{
   const w=.08+.093*sin(.65+PI*t*.75),r=.052+.076*(1-t),a=TAU*u;
   return V(...at(.284+.47*t,.019+.036*t*t+r*sin(a),w*cos(a)))
 },bill);
 b.egg(at(.732,.046),[.052,.059,.111],ink,12,8,angle);
 for(const d of [-1,1]){
   b.egg(at(.502,.083,.15*d),[.205,.013,.012],ink,12,6,angle+.05);
   b.egg(at(.431,-.018,.162*d),[.044,.018,.016],ink,10,6,angle);
   b.egg(at(.138,.013,.224*d),[.129,.077,.022],ink,12,8,angle);
   b.egg(at(.123,.018,.246*d),[.041,.039,.013],()=>palette(0xd78b3c),10,6);
   b.egg(at(.124,.016,.258*d),[.024,.027,.009],()=>palette(0x0d0a11),8,6);
   b.egg(at(.11,.009,.266*d),[.01,.01,.004],()=>palette(0xfff9d1),6,4)
 }
 return b.finish()
}

// A second painting, seen only through the water. In the closed pose the
// trunk curls back into the mouth. The two upright poses share a mirror.
function elephant(g,sleep,awake,grad){
 g.scale(.768,.768);g.translate(500,0);
 const fade=(a,b,c,d,from,to,mid)=>grad(g,a,b,c,d,mid?[[0,from],[.56,mid],[1,to]]:[[0,from],[1,to]]);
 function path(ink,pen,width,commands){
   g.beginPath();
   for(const a of commands){
     if(a.length===2)g.lineTo(...a);
     else if(a.length===4)g.quadraticCurveTo(...a);
     else g.bezierCurveTo(...a)
   }
   if(ink){g.fillStyle=ink;g.fill()}
   if(pen){g.strokeStyle=pen;g.lineWidth=width;g.stroke()}
 }
 const stroke=(c,s,...a)=>path(null,c,s,a);
 const shadow='#101e2b',cream='#f8c573';
 g.lineCap='round';g.lineJoin='round';
 for(const d of [-1,1]){
   g.save();g.scale(d,1);
   const ear=fade(145,410,391,123,'#162439',d<0?'#ab7663':'#827773','#304254');
   path(ear,shadow,4,[[71,125],[142,48,276,6,386,97],[471,154,442,338,433,409],[420,466,404,446,388,492],[379,510,338,497,331,536],[322,579,286,576,271,572],[210,563,203,390,118,374]]);
   stroke('#cda26e',4,[85,133],[216,33,425,-19,440,301]);
   stroke('#684338',11,[160,222],[181,159,329,75,393,172]);
   for(let i=0;i<32;i++){
     const a=i/31+.011*sin(i*3),tip=386-61*a+32*cos(i*8);
     stroke(i%2?'#0717275a':'#ffe6b742',2.4,[147,194+143*a],[374-181*a,69+357*a,tip,176+291*a+14*sin(i*4)])
   }
   for(let i=0;i<310;i++){
     const y=95+414*(.5+.5*cos(i*57)),x=184+239*(.5+.5*sin(i*37));
     if(hypot((x-298+.17*(y-139))/132,(y-275)/227)<1)
       ell(g,x,y,1.3+1.3*sin(i),1.7+.9*sin(i),i%3?'#46203253':'#ffb75859')
   }
   path(fade(97,427,168,454,'#966944','#f5e1b4','#fff3d4'),shadow,3,[[72,321],[132,370,102,557,284,596],[204,625,101,520,87,437],[72,431]]);
   stroke('#fff2c3',4,[122,413],[168,559,218,569,274,595]);
   stroke('#b96946',2,[110,428],[127,519,237,615,280,597]);
   g.restore()
 }
 path(fade(-79,86,105,327,'#957566','#152338','#536173'),shadow,5,[[-137,307],[-227,127,-114,2,-9,48],[99,14,205,98,152,304],[132,412,72,448,1,440],[-66,438,-114,408,-137,307]]);
 stroke('#f3c686',4,[-156,209],[-158,101,-83,27,-10,53]);
 for(let i=0;i<12;i++){
   const h=i*8;
   stroke(i%2?'#0912256e':'#aed4d536',2,[-87+h*.31,116+h],[8,159+h*.75,98-.37*h,115+h])
 }
 for(const s of [-1,1]){
   g.save();g.scale(s,1);
   for(let i=0;i<9;i++){
     const d=i*6;
     stroke('#cdb7993d',2,[49,249-d*.3],[116,234-d,150,287-d*.6])
   }
   stroke('#8e7867',7,[67,243],[123,209,155,264]);
   stroke('#293443',5,[80,300],[124,338,143,284]);
   stroke('#c4996a',3,[76,299],[134,324,148,280]);
   ell(g,109,275,37,29,shadow);
   if(awake){
     const glow=g.createRadialGradient(108,271,3,108,271,67);
     glow.addColorStop(0,'#fffa8a');glow.addColorStop(1,'#fb841300');
     ell(g,108,271,67,67,glow);
     ell(g,108,271,22,17,cream);ell(g,108,271,9,13,shadow);ell(g,103,265,4,4,'#fffada')
   }
   stroke('#e6c594',4,[72,266],[107,awake?232:305,146,265]);
   stroke('#081323',7,[73,260],[110,awake?227:290,146,261]);
   for(let j=0;j<7;j++){
     stroke('#0d1b32',3,[75+10*j,270+12*sin(j*.46)],[76+j*12,285+26*sin(j*.46)])
   }
   g.restore()
 }
 const joints=sleep?[[0,247,60],[-31,393,42],[-41,523,32],[17,605,27],[115,573,21],[128,496,18],[91,491,18]]:
 [[0,247,60],[-36,393,42],[-41,526,32],[-3,625,28],[62,691,24],[67,781,22],[37,834,20],[-5,855,16],[-68,841,15]];
 const spline=new T.CatmullRomCurve3(joints.map(p=>V(...p)));
 for(let j=144;j>=0;j--){
   const {x,y,z:r}=spline.getPoint(j/144);
   const radial=fade(x-r,y,x+r,y,'#2d3747','#142234',j%5===1?'#667684':'#947567');
   ell(g,x,y,r,r,radial);
   if(j%5===0)stroke('#102739b5',2.1,[x-r*.94,y],[x,y+13,x+r*.94,y]);
   if(j%5===2)stroke('#ffd39a7a',1.8,[x-r*.86,y],[x-r*.49,y+7,x+r*.1,y+7])
 }
 // Glaze the deepest forms in blue and cut the image with stray light.
 g.globalCompositeOperation='source-atop';
 g.fillStyle=fade(0,0,0,929,'#dca15b26','#0a354075','#206e8206');
 g.fillRect(-500,0,1000,1000);
 for(let i=0;i<76;i++){
   const y=i*11+23*sin(13*i);
   stroke(i%4?'#b8e3c728':'#eec9855e',1+2*cos(i)**8,[-470,y+2],[-135,y,100,y-3,462,y])
 }
 g.globalCompositeOperation='source-over';
 for(let i=0;i<95;i++){
   const y=100+i*8.15,x=sin(i*77)*430;
   g.fillStyle=i%6?'#bbdcd426':'#f6c68366';g.fillRect(x,y,6+sin(i*9)**4*94,i%2?1:2)
 }
}

// Motion is inferred from which poses changed. A neighbour is six units
// away. Send a gilded crest across the actual water and let the next bird
// answer when it arrives. The bevel and the glints share a single draw.
function echo(scene,mesh){
 const segments=96,edges=[-.099,-.063,-.021,0,.03,.075,.092];
 const light=[0x162136,0x552937,0xb76a26,0xffd675,0xfff9c9,0xffd26e,0x47312f];
 const colors=[],index=[],table=[];
 for(let i=0;i<=segments;i++){
   const a=i/segments*TAU;
   table.push([cos(a),sin(a),.75+.23*cos(3*a)+.14*sin(23*a),.043*sin(5*a)+.018*cos(13*a)]);
   for(let j=0;j<edges.length;j++){
     const c=palette(light[j]).multiplyScalar(.69+.19*cos(a*3)+.2*sin(29*a));
     colors.push(c.r,c.g,c.b);
     const k=i*edges.length+j,m=k+edges.length;
     if(i<segments&&j<edges.length-1)index.push(k,m,k+1,k+1,m,m+1)
   }
 }
 const geo=new T.BufferGeometry();
 const p=new T.BufferAttribute(new Float32Array(colors.length),3);
 geo.setAttribute('position',p);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(index);
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.9,depthWrite:false});
 const ring=mesh(scene,geo,mat);
 ring.frustumCulled=false;ring.name='Ringar av bladguld';ring.visible=false;ring.renderOrder=5;
 ring.raycast=()=>{};
 return (j,age,primary)=>{
   ring.visible=age>=0&&age<1;
   if(!ring.visible)return;
   const f=primary?age:1-(1-age)**2;
   const radius=1+(primary?6.7:2.81)*f;
   const width=(primary?1.39:1.04)*(1-.31*f);
   mat.opacity=.97*ease(age*9)*ease((1-age)*3.2);
   let k=0;
   for(const [u,v,w,jitter] of table){
     for(const edge of edges){
       const r=radius+jitter+w*width*edge;
       const x=6*(j-1)+u*r,z=v*r*.88;
       const clip=max(1,hypot(x/11.61,z/8.63));
       p.setXYZ(k++,X+x/clip,Y+.018+.023*(1-abs(edge)*10),Z+z/clip)
     }
   }
   p.needsUpdate=true
 }
}

function lakeMoves(scene,mesh){
 const rings=[0,1,2].map(()=>echo(scene,mesh)),after=echo(scene,mesh);
 const last=[-1,-1,-1],when=[-1,-1,-1];
 let source=-1,start=-1;
 return (t,state)=>{
   const snap=state.still||state.frozen;
   const initial=last[0]===-1;
   let changes=0;
   for(let i=0;i<3;i++){
     const pose=state.necks?.[i]??i;
     if(last[i]!==pose)changes|=1<<i;
     last[i]=pose
   }
   if(initial||snap||state.study!=='lake'||t<start){
     source=-1;when.fill(-1)
   }else if(changes){
     source=changes===3?0:changes===6?2:changes===7?1:-1;
     start=t;
     for(let i=0;i<3;i++)when[i]=source===-1||!(changes&(1<<i))?-1:t+(i===source?0:.42)
   }
   for(let i=0;i<3;i++)rings[i](i,when[i]<0?-1:(t-when[i])/(i===source?.78:.72),i===source);
   after(source,source<0?-1:(t-start-.115)/.73,true);
   return when
 }
}

function apparition(parent,textures,mesh,x){
 const geo=new T.PlaneGeometry(1,1,8,90);
 const mat=new T.MeshBasicMaterial({map:textures[0],side:T.DoubleSide,transparent:true,opacity:.91,depthWrite:false});
 const reflection=mesh(parent,geo,mat);
 reflection.renderOrder=3;reflection.frustumCulled=false;reflection.raycast=()=>{};
 const {position:p,uv}=geo.attributes;
 return (t,cam,pose,solved,pulse)=>{
   const a=cam?.position||{x:X,z:18,y:5};
   const dx=a.x-x,dz=a.z-Z,d=max(.01,hypot(dx,dz)),c=dz/d,s=dx/d,H=max(.28,a.y-Y);
   const fh=(pose===1?3.77:4.7)*(.68+.32*ease((H-1)/2.5));
   mat.map=textures[(solved?2:0)+(pose===1?1:0)];
   mat.opacity=.93*ease((d-.7)/3)*ease((24+2.35*H-d)/6);
   reflection.visible=mat.opacity>.005;
   if(!reflection.visible)return;
   // Project an image plane below the surface through the eye point. Large
   // distances are clipped at the curving shore, not the rectangular UVs.
   for(let k=0;k<p.count;k++){
     const v=1-uv.getY(k),u=uv.getX(k)-.5,h=v*fh;
     const q=H/(H+h),l=(pose===2?-1:1)*u*5.45*q;
     const wave=(sin(153*v+t*1.14)+.46*sin(311*v-t+u*4))*(.017+.054*pulse);
     const f=(1-q)*d+.42*q;
     const rx=(x-X)+s*f+c*(l+wave),rz=c*f-s*(l+wave);
     const r=hypot(rx/11.73,rz/8.78);
     const edge=r<.81?1:r/(1-.19*Math.exp((.81-r)/.19));
     p.setXYZ(k,X+rx/edge,Y+.009,Z+rz/edge)
   }
   p.needsUpdate=true
 }
}

// The pools have a scalloped lip but level water. Confine the deformation
// to the outermost ring so that the painted ripples remain concentric.
function waterline(){
 const points=[0,0,0],uv=[.5,.5],idx=[],n=192;
 for(let j=0;j<2;j++)for(let i=0;i<n;i++){
   const a=TAU*i/n,u=cos(a),v=sin(a);
   const r=j?1+.011*cos(8*a)+.01*sin(19*a+.2)+.005*cos(41*a):.9;
   points.push(u*r,0,v*r);uv.push(.5+.5*u*(j?1:.9),.5-.5*v*(j?1:.9));
   const p=i+1,q=(i+1)%n+1;
   if(!j)idx.push(0,q,p);
   else idx.push(p,q,q+n,p,q+n,p+n)
 }
 const bank=new T.BufferGeometry();
 bank.setAttribute('position',new T.Float32BufferAttribute(points,3));
 bank.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 bank.setIndex(idx);return bank
}

// The twisted olives cast a real silhouette on the ochre and a second,
// shortened one on the surface of the water.
function olives(scene,height,colliders,mesh,satin,rnd){
 const b=carving(),rays=carving();
 const bark=b.paint(0x1b111b,0x603329,0xe29b48),red=b.paint(0x551223,0xb72117,0xff8840);
 const shale=b.paint(0x37222a,0x9c5e40,0xffcf78),black=()=>palette(0x2a181e);
 for(const d of [-1,1]){
   const x=X+d*10.48,z=Z-5.22,base=height(x,z),scale=d===-1?1:.74;
   colliders.push({x,z,w:.68,d:.59});
   const olive=(rows,n=12)=>{
     const pts=rows.map(([u,h,v,r])=>[x+u*scale*d,base+h*scale,z+v*scale,r*scale]);
     b.tube(pts,n,rows.length*3,bark);
     const flat=pts.map(([u,h,v,r])=>{
       const a=u+1.63*h,c=v+1.04*h;
       const H=hypot((a-X)/12,(c-Z)/9)<1?Y+.004:height(a,c)+.016;
       return [a,H,c,r*.82]
     });
     for(let k=1;k<flat.length;k++){
       const [p,q]=[flat[k-1],flat[k]];
       rays.patch(1,1,(u,t)=>{
         const [x,y,z,r]=t?q:p;
         return V(x+r*(u-.5),y,z-r*(u-.5)*1.7)
       },black)
     }
   };
   olive([[0,-.17,0,.62],[.15,1.1,.07,.29],[.53,1.86,.24,.34],[.51,2.38,.35,.27],[-.16,3.8,.14,.245],[-.53,5.08,.29,.12],[-.39,6.83,.21,.019]]);
   olive([[.48,1.95,.28,.23],[1.44,2.47,.73,.147],[2.28,3.31,.84,.098],[3.77,3.84,.5,.049],[4.2,4.6,.43,.01]]);
   olive([[-.13,3.72,.14,.2],[-1.43,4.27,-.07,.15],[-2.08,4.47,.14,.115],[-3.4,4.42,.09,.067],[-4.67,4.92,.17,.011]]);
   olive([[-1.4,4.27,-.07,.127],[-2.2,5.36,-.28,.052],[-2.41,6.25,-.11,.013]]);
   olive([[-.45,5.12,.29,.115],[.15,6.19,-.13,.061],[.96,6.94,-.21,.042],[1.05,8.04,.28,.009]]);
   olive([[.9,6.86,-.2,.047],[1.67,7.05,-.27,.023],[2.89,7.95,-.49,.004]],7);
   olive([[2.19,3.23,.83,.089],[2.2,3.88,.96,.061],[1.94,4.17,1.07,.049],[2.13,5.54,.99,.008]],7);
   olive([[-3.02,4.41,.11,.053],[-3.59,5.13,.02,.025],[-3.91,5.28,.33,.007]],7);
   olive([[-3.88,4.57,.14,.019],[-3.88,3.31,.14,.012]],6);
   b.egg([x-3.88*scale*d,base+3.06*scale,z+.14*scale],[.28*scale,.36*scale,.28*scale],red,16,14);
 }
 for(let i=0;i<78;i++){
   const a=rnd()*PI*1.52-PI*1.26,d=1.008+rnd()*.068;
   const x=X+cos(a)*12*d,z=Z+sin(a)*9*d;
   const r=.03+.43*rnd()**3;
   b.egg([x,height(x,z),z],[r,r*.61,r*.89],shale,7,5,r*.95);
   if(i%3===0)for(let k=0;k<6;k++){
     const off=rnd()-.5,h=.26+.65*rnd();
     b.tube([[x,.03,z,.026],[x+.28*off,h*.68,z+.12*off,.019],[x+off,h,z-.14*off,.004]],4,4,shale)
   }
 }
 mesh(scene,b.finish(),satin).name='Träden som bär tyngdlösa äpplen';
 const shadow=mesh(scene,rays.finish(),new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.73,depthWrite:false}));
 shadow.name='Kvistar på ytan';shadow.renderOrder=1
}

// The two carvings use matching rings along the neck. Blend those rings
// for the bow, but turn about the base of the neck to look left or right.
// A mirrored mesh would collapse to a line midway through the turn.
function gesture(bird,head,sleep,mesh,satin){
 const geo=head.clone(),plume=mesh(bird,geo,satin);
 const {position:p,color:c}=geo.attributes;
 const up=head.attributes.position.array,down=sleep.attributes.position.array;
 const a=head.attributes.color.array,b=sleep.attributes.color.array;
 // The sphere encloses both poses, including the bill during a broad turn.
 geo.boundingSphere=new T.Sphere(V(0,2.4,1.1),2.72);
 let previous,fromYaw=0,fromBow=0,start=0,bow=0;
 return (t,pose,snap,when)=>{
   if(snap||previous===undefined||t<start&&when<0){
     start=t-1;fromYaw=pose===2?PI:0;fromBow=+(pose===1)
   }else if(previous!==pose){
     start=max(t,when);fromYaw=plume.rotation.y;fromBow=bow
   }
   previous=pose;
   const f=ease((t-start)/.52),yaw=blend(fromYaw,pose===2?PI:0,f);
   const target=blend(fromBow,+(pose===1),f);
   if(target!==bow){
     bow=target;
     for(let i=0;i<up.length;i++){
       p.array[i]=blend(up[i],down[i],bow);c.array[i]=blend(a[i],b[i],bow)
     }
     p.needsUpdate=c.needsUpdate=true
   }
   plume.rotation.y=yaw;
   plume.position.set(-1.09*sin(yaw),0,1.09*(1-cos(yaw)));
   // Change the trunk halfway through the gesture, under the crest.
   return bow>.5?1:yaw>PI*.5?2:0
 }
}

// A single scatter of slivers catches light on the moving water. The
// underlying wash remains a static texture even on the CPU renderer.
function glimmers(scene,mesh,rnd){
 const marks=[],indices=[];
 for(let i=0;i<174;i++){
   const z=(rnd()-.5)*16.42;
   const x=(rnd()-.5)*(i%4?1.9+rnd()*2.9:14)*sqrt(1-z*z/73);
   marks.push([x,z,.09+rnd()*.41,.013+rnd()*.043,rnd()*TAU]);
   const k=i*4;
   indices.push(k,k+1,k+3,k+1,k+2,k+3)
 }
 const geo=new T.BufferGeometry();
 const p=new T.BufferAttribute(new Float32Array(marks.length*12),3);
 geo.setAttribute('position',p);geo.setIndex(indices);
 geo.boundingSphere=new T.Sphere(V(0,0,0),9.2);
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.73,depthWrite:false});
 const flash=mesh(scene,geo,mat,X,Y+.011,Z);
 flash.raycast=()=>{};flash.renderOrder=2;flash.name='Ljus på vattnet';
 return (t,tint)=>{
   mat.color.copy(tint);
   let k=0;
   for(const [x,z,r,h,a] of marks){
     const u=x+.14*sin(t*.71+a),v=z+.043*sin(t*.51+z);
     const f=(.5+.5*cos(t*2.12+a))**3;
     p.setXYZ(k++,u-r*f,0,v);p.setXYZ(k++,u,0,v-h*f);
     p.setXYZ(k++,u+r*f,0,v);p.setXYZ(k++,u,0,v+h*f)
   }
   p.needsUpdate=true
 }
}

export function makeLake(scene,height,colliders,kit){
 const {mesh,group,mapped,grad,glow}=kit;
 let seed=49381;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const water=mapped(1536,1152,(g,w,h)=>{
   g.fillStyle=grad(g,0,0,55,h,[[0,'#462833'],[.14,'#dc9c65'],[.23,'#f3dbac'],[.36,'#92c4b5'],[.58,'#458998'],[.82,'#18677e'],[1,'#311e3c']]);g.fillRect(0,0,w,h);
   // Broken path of the low sun. The wet brush first catches the whole
   // horizon, then progressively narrower slivers of the sky.
   glow(g,371,444,458,731,'#ffe69a61');
   glow(g,763,297,321,353,'#ffe58ccc');
   glow(g,765,797,262,561,'#ffb25499');
   glow(g,765,974,68,421,'#ffedacc0');
   glow(g,1288,651,350,582,'#63336d7d');
   for(let j=0;j<390;j++){
     const y=120+rnd()*998,x=768+(rnd()-.5)*(45+219*rnd()**2+y*.068);
     const r=(.26+rnd()**3)*47,d=.7+rnd()**2*2.7;
     g.beginPath();g.moveTo(x-r,y);
     g.quadraticCurveTo(x,y-2*d,x+r,y+.5*d);
     g.quadraticCurveTo(x-.3*r,y+1.6*d,x-r,y);
     g.fillStyle=j%3?'#ffcd8292':'#fffbddca';g.fill()
   }
   // Ochre pillars and pink cloud shadows, pulled apart by the current.
   for(let i=0;i<75;i++){
     const x=65+rnd()*1406,y=256+rnd()*866,span=15+rnd()*143;
     if(abs(x-768)<163)continue;
     g.fillStyle=i%4?'#a1f0eb16':'#e5834d2b';
     for(let j=0;j<20;j++){
       const t=j/20;
       const r=(sin(t*PI)*.5+rnd()*.4)*span;
       const u=x-r*.5+sin(j*4.3)*23+j*1.4;
       g.fillRect(u,y+3*j,r,1+rnd()*1.7)
     }
   }
   g.save();g.translate(w*.5,h*.5);g.scale(w*.5,h*.5);
   const edge=g.createRadialGradient(0,0,.46,0,0,1);
   for(const [a,b] of [[0,'#02121b00'],[.78,'#0d213343'],[.93,'#061b36b7'],[.97,'#482b21cc'],[.99,'#d29649'],[1,'#fde8a0']])edge.addColorStop(a,b);
   g.fillStyle=edge;g.fillRect(-1,-1,2,2);g.restore();
   for(let i=0;i<4700;i++){
     const x=rnd()*w,y=rnd()*h;
     g.fillStyle=i%4?'#d9fbff1a':'#0d1b3c18';
     if(abs(x-749)<rnd()*125+10)g.fillStyle='#ffedb34d';
     g.fillRect(x,y,rnd()**2*96+.5,.6+rnd()*1.8)
   }
   for(const x of [384,768,1152]){
     glow(g,x,576,153,95,'#011023f0');
     for(let j=0;j<19;j++){
       const r=94+sqrt(rnd())*128,a=rnd()*TAU;
       g.beginPath();g.ellipse(x,576,r,r*.79,0,a,a+.12+rnd()*2.2);
       g.lineWidth=.7+rnd()*2.3;g.strokeStyle=j%3?'#07182c8e':'#ffedb6c4';g.stroke()
     }
   }
 });
 const plane=waterline();
 const surface=mesh(scene,plane,new T.MeshBasicMaterial({map:water,side:T.DoubleSide}),X,Y,Z);
 surface.scale.set(12,1,9);surface.name='Sjön som drömmer om elfenben';
 const faces=Array.from({length:4},(_,i)=>mapped(768,768,g=>elephant(g,i%2,i>=2,grad)));
 const body=plumage(),head=neck(false),sleep=neck(true);
 const satin=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 olives(scene,height,colliders,mesh,satin,rnd);
 const ivory=new T.MeshBasicMaterial({map:featherAtlas(mapped),side:T.DoubleSide,vertexColors:true});
 const reflect=[],necks=[];
 const birds=[-6,0,6].map((delta,j)=>{
   const x=X+delta,root=group(scene,x,Y,Z);
   root.name='Svan '+(j+1);
   colliders.push({x,z:Z,w:2.86,d:2.54});
   mesh(root,body,ivory);
   necks.push(gesture(root,head,sleep,mesh,ivory));
   reflect.push(apparition(scene,faces,mesh,x));
   return root
 });
 const move=lakeMoves(scene,mesh),gleam=glimmers(scene,mesh,rnd);
 const sky=[0xffcd9c,0xffffff,0x768ad9].map(palette);
 const light=[0xffdfbd,0xffffff,0x9cadf0].map(palette);
 function tick(time,state,camera){
   const when=move(time,state);
   const epoch=state.sky??1,fade=state.still||state.frozen?1:.11;
   surface.material.color.lerp(sky[epoch],fade);
   ivory.color.lerp(light[epoch],fade);
   gleam(time,ivory.color);
   birds.forEach((bird,j)=>{
     const pose=state.necks?.[j]??j;
     const age=when[j]<0?1:clamp((time-when[j])/.71),pulse=sin(PI*age)**2;
     bird.position.y=Y+.184*pulse+.021*sin(time*.78+j*1.3);
     bird.rotation.z=.048*pulse*sin(TAU*age)+.017*sin(.61*time+2.32*j);
     const shadow=necks[j](time,pose,state.still||state.frozen,when[j]);
     reflect[j](time,camera,shadow,state.pond,pulse)
   })
 }
 return {birds,tick}
}
