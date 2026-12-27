import * as T from 'three';
const {sin,cos,PI,max,min,exp,abs}=Math;
const span=PI*2,sat=t=>min(1,max(0,t));
// The three crests have independent silhouettes, distances and light. The
// easterly peaks climb to meet the crescent. A trough frames the church.
function skyline(a,k){
 const u=sin(a),v=cos(a);
 const shoulder=exp(-((u-.224)**2)/.0039)+.85*exp(-((u-.598)**2)/.0068);
 const gap=exp(-((u-.101)**2)/.007)+.71*exp(-((u+.254)**2)/.012);
 const long=2.9*sin(a*7+k*7.7)+1.85*sin(a*4+k*3.1)+1.9*sin(a*13+k*2)+.55*cos(a*24+1.8*k);
 const crest=2.52*sin(a*3)*sin(a*8)+.24*sin(63*a+1.7)+.19*cos(123*a+k)+.137*sin(151*a-2*k);
 const hills=2.93*sin(22*a+k-.54)*sin(7*a+.43*k);
 return [6.8,11.3,17.4][k]+long+crest+max(0,u)*[8,20,23][k]+5.5*max(0,-v)
   +max(0,v)*([3,5.1,5.4][k]*shoulder-[1.4,1.1,3.8][k]*gap+hills);
}
export function alpilles(scene,study){
 const material=new T.MeshBasicMaterial({map:study||null,vertexColors:true,side:T.DoubleSide,fog:false});
 const steps=512,rows=[0,.67,2.1,4,7,11,16,24,36,52,81];
 const colors=[0x3e5198,0x263571,0x475c9c];
 for(let k=2;k>=0;k--){
   const geo=new T.BufferGeometry(),points=[],colorsRGB=[],uv=[],index=[];
   const tone=new T.Color(study?0xffffff:colors[k]);
   for(let i=0;i<=steps;i++){
     const a=span*i/steps,top=skyline(a,k),radius=192+33*k+top*.47;
     const q=(radius+28)/(112+k*30+top*.55);
     for(const depth of rows){
       const w=depth/(12+depth),fold=sin(21*a-.028*depth+k)+.75*sin(10*a+k+depth*.113);
       // Pin all the contour lines to the same crest, then fan them out
       // as the brush turns down towards the valley floor.
       const drop=depth*(1+(.34*fold+.21*sin(12*a+k))*(1-w));
       const d=radius-.43*depth+w*4*fold;
       points.push(d*sin(a),12+(top-12-drop)*q,-d*cos(a));
       const s=.94+.13*sin(21*a+k)+.1*cos(39*a-k*4)+.097*sin(13*a+.4*depth+k);
       const edge=sat(1-depth*.55);
       const p=(s-.32*edge)*(1-.24*sat((depth-10)/14));
       colorsRGB.push(tone.r*p,tone.g*p,tone.b*(p+.047));
       uv.push(.0004+.9992*i/steps,1-(k*384+4+373*(1-exp(-depth/17)))/1152);
     }
     if(i)for(let j=0;j<rows.length-1;j++){
        const a=(i-1)*rows.length+j,b=a+rows.length;
        index.push(a,b,a+1,b,b+1,a+1);
     }
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setAttribute('color',new T.Float32BufferAttribute(colorsRGB,3));
   geo.setIndex(index);
   const land=new T.Mesh(geo,material);
   land.name='Les Alpilles';land.renderOrder=-12-k;scene.add(land);
 }
}

// A second, smaller brush on the *walkable* hills. Follow the local
// contour across the foothills, then turn down the slope on broken rock.
export function foothills(ctx,soil,drag){
 let seed=36512;
 const range=(a,b)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const blue=['#121930','#1b2355','#233472','#264185','#344eac','#5269a3','#7c8ec2','#909ab7'];
 ctx.save();ctx.lineCap='butt';
 for(let i=0;i<14800;i++){
   const x=range(-127,126),z=range(-134,-44);
   if(x>81&&z> -91)continue;
   const h=soil(x,z),dx=soil(x+1,z)-h,dz=soil(x,z+1)-h;
   const contour=Math.atan2(dx,-dz);
   const v=h*.9+.39*sin(x*.41+z*.13)+.29*sin(x*1.1-z*.26);
   const light=3.4+sin(v*2)+1.2*sin(x*.39-z*.2+v*.45)+.48*cos(v*5)+1.39*dx+.39*dz;
   const angle=contour+range(-.17,.23)+(i%11===0?.97:0);
   const length=i<3900?range(2.2,6):range(.57,3.8);
   const X=x+cos(angle)*length,Z=z+sin(angle)*length;
   const w=i<3900?range(.4,1.08):range(.17,.55);
   const bend=.26*sin(v*.43-x*.32)+.37*cos(z*.14);
   const hue=blue[min(7,max(0,Math.floor(light+range(-1.32,1.95))))];
   drag(ctx,x,z,X,Z,(x+X)*.5-sin(angle)*bend,(z+Z)*.5+cos(angle)*bend,w,hue,sat((-z-44)/9))
 }
 ctx.restore()
}
