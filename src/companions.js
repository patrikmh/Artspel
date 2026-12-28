import * as T from 'three';

// Three encounters along the bay. Local +Z points towards the face, so
// the same profile, in reverse, is visible across the water. Geometry and
// the silhouettes on the sand come from the very same contours.
const {sin,cos,PI,max,min,pow,exp,hypot}=Math;
const tau=2*PI;
const sq=x=>x*x;
const clamp=t=>max(0,min(1,t));
const skin=[0x4e272a,0xd78b56,0xffe6aa],bone=[0x592f2b,0xf3bd74,0xffeac1],
 hair=[0x151527,0x542c26,0xdb8b47],velvet=[0x140f23,0x43304a,0xb5613a],
 satin=[0x2d1e34,0xa12a18,0xffbe51],ink=[0x100e19,0x35252a,0x815134],
 linen=[0x462938,0xe89c4c,0xffebad],lagoon=[0x17142c,0x236070,0xffd692];

export function makeCompanions(scene,height,colliders){
 const pos=[],rgb=[],idx=[],outlines=[];
 function sculpt(x,z,r,turn,role,reach){
   const base=height(x,z),c=cos(turn),s=sin(turn);
   const child=role==='child',lady=role==='veil',guide=role==='guide';
   const outline=[];
   outlines.push(outline);
   const put=([a,b,d],col)=>{
     const X=x+r*(c*a+s*d),Z=z+r*(c*d-s*a),Y=base+r*b;
     pos.push(X,Y,Z);rgb.push(col.r,col.g,col.b);
     const y=max(0,Y-height(X,Z));
     return [X+1.63*y,Z+1.04*y];
   };
   function rings(count,ns,form,palette,fold=0){
     const shade=new T.Color(palette[0]),body=new T.Color(palette[1]),light=new T.Color(palette[2]);
     const col=new T.Color();
     let prev;
     for(let i=0;i<=count;i++){
       const j0=pos.length/3,ring=[];
       for(let j=0;j<ns;j++){
         const a=j*tau/ns,ca=cos(a),sa=sin(a);
         const [p,up=0,gain=1]=form(i,a,sa,ca);
         const plane=-(.81*c-.53*s)*sa-(.81*s+.53*c)*ca;
         const k=clamp(.24+.54*plane+.41*up+fold*sin(8*a+i*.25));
         // Low lemon light on one rim, terracotta reflected into the
         // other. Tinted half-tones keep the small faces legible.
         col.copy(shade).lerp(body,k*k).lerp(light,pow(k,7)*.81);
         col.multiplyScalar(gain);
         ring.push(put(p,col));
         if(i){
           const u=j0+j,v=j0+(j+1)%ns;
           idx.push(u-ns,v-ns,u,u,v-ns,v);
         }
       }
       if(prev){
         const projected=prev.concat(ring);
         const hull=convex(projected);
         if(hull.length>=3)outline.push(hull);
       }
       prev=ring;
     }
   }
   function ball(x,y,z,w,h,d,pal,n=10){
     rings(6,n,(i,a,u,v)=>{
       const t=PI*i/6-PI/2;
       return [[x+w*cos(t)*u,y+h*sin(t),z+d*cos(t)*v],sin(t),.74+.26*cos(t)];
     },pal);
   }
   function thread(path,radii,pal,n=8){
     const pts=path.map(q=>new T.Vector3(...q)),axis=new T.Vector3(),side=new T.Vector3(),out=new T.Vector3();
     const along=pts.at(-1).clone().sub(pts[0]).normalize();
     const ref=Math.abs(along.z)<.83?new T.Vector3(0,0,1):new T.Vector3(1,0,0);
     rings(pts.length-1,n,(i,a,u,v)=>{
       if(a===0){
         axis.subVectors(pts[min(i+1,pts.length-1)],pts[max(0,i-1)]).normalize();
         side.crossVectors(axis,ref).normalize();
         out.crossVectors(side,axis);
       }
       const p=pts[i].clone().addScaledVector(side,u*radii[i]).addScaledVector(out,v*radii[i]);
       return [p.toArray(),u*side.y+v*out.y];
     },pal);
   }
   const cloth=child?linen:lady?satin:guide?velvet:lagoon;
   const step=guide?.182:child?.109:.071;
   for(const f of [-1,1]){
     const ankle=[.098*f,.083,step*f];
     thread([[.081*f,.98,.004],[.096*f,.73,.02],[.097*f,.49,.063*f+.033],[.09*f,.37,.09*f],ankle],
       [.072,.078,.051,.056,.032],child?skin:ink);
     ball(ankle[0],.052,ankle[2]+.051,.053,.051,.136,ink);
     thread([[.096*f,.19,step*f],[.098*f,.065,step*f]],[.042,.044],hair);
   }
   // The hem is lifted on the side facing the headland.
   const rows=[[lady?.105:child?.64:guide?.55:.35,.24,.21,-.105],[.72,.224,.165,-.044],[1,.162,.126,0],
     [1.14,.122,.092,.008],[1.37,.185,.126,.01],[1.475,.194,.104,0],[1.522,.12,.08,0],[1.54,.06,.05,0]];
   rings(rows.length-1,24,(i,a,u,v)=>{
     const [Y,W,D,Z]=rows[i],hem=(1-min(1,i*.45))*(lady?1:.36);
     const flute=.013*sin(8*a+i*.26)+.005*cos(13*a);
     return [[u*(W+flute)-.19*hem,Y+hem*(.07+.039*sin(5*a)),Z+v*(D+flute)-.29*hem*(1-v)],i>=5?.41:0,i===0?.67:1];
   },cloth,.14);
   thread([[0,1.47,0],[0,1.628,.019]],[.071,.052],skin);
   const head=child?1.18:1,lean=child?.087:guide?-.087:.014;
   const face=(X,Y,Z)=>[X*head,1.7+(Y-1.7)*head+lean*Z,.025+Z*head];
   const skull=[[1.58,.027,.063,.046],[1.599,.065,.09,.024],[1.64,.081,.099,.009],[1.698,.099,.109,0],
     [1.748,.097,.113,0],[1.794,.085,.097,-.008],[1.83,.036,.056,-.014],[1.841,0,0,0]];
   rings(skull.length-1,20,(i,a,u,v)=>{
     const [Y,W,D,Z]=skull[i];
     const nose=i===2?.046:i===3?.025:0;
     return [face(W*u,Y,Z+v*D+nose*exp(-sq(u*5))*max(0,v)),(i-3)*.14,i===3?.69:1];
   },skin);
   for(const f of [-1,1]){
     ball(...face(f*.096,1.666,-.011),.016,.031,.023,skin,7);
     thread([face(f*.018,1.696,.109),face(f*.045,1.7,.1),face(f*.071,1.696,.084)],[.002,.007,.002],hair,5);
     thread([face(f*.024,1.706,.109),face(f*.055,1.711,.095)],[.006,.003],bone,5);
   }
   thread([face(-.03,1.62,.109),face(0,1.618,.115),face(.026,1.624,.11)],[.001,.005,.001],satin,5);
   ball(...face(0,1.754,-.035),.112*head,.103*head,.123*head,child?linen:hair,16);
   if(lady){
     ball(0,1.69,-.156,.09,.11,.081,hair);
     rings(4,28,(i,a,u,v)=>{
       const R=[.06,.271,.264,.098,.031][i];
       return [[u*R,[1.78,1.798,1.815,1.83,1.934][i]+u*R*.13+.021*cos(a*3),R*v],i>1?.83:-.25];
     },bone);
   }else if(!child){
     ball(.005,1.813,.022,.148,.052,.155,ink,16);
     ball(0,1.86,-.011,.108,.099,.108,ink,14);
   }
   // One adult shelters a child with a hand, the other points towards
   // the sun. Near the western buoy a red veil is caught by the wind.
   for(const f of [-1,1]){
     const p=[.177*f,1.446,.01],elbow=[.229*f,1.156,.008];
     let hand=[.223*f,.934,.102];
     if(reach&&f===reach[0]){
       hand=reach.slice(1);
       elbow[0]=(p[0]+hand[0])*.51;elbow[1]=(p[1]+hand[1])*.5-.045;elbow[2]=(p[2]+hand[2])*.5;
     }else if(!child&&f===1){
       elbow[2]=.18;elbow[1]=lady?1.4:1.28;
       hand=lady?[.18,1.729,.147]:[.252,1.413,.43];
     }
     const cuff=hand.map((u,j)=>u*.78+.22*elbow[j]);
     thread([p.map((u,i)=>i===1?u+.031:u),p,elbow,cuff],[.047,.072,.054,.043],cloth,10);
     thread([cuff,hand],[.035,.023],bone);
     ball(...hand,.031,.057,.032,skin,8);
     if(!child&&f===1&&!lady)thread([hand,[hand[0],hand[1]+.045,hand[2]+.098]],[.019,.005],bone);
   }
   if(lady||child){
     const n=15;
     rings(n,10,(i,a,u,v)=>{
       const t=i/n,len=lady?1.61:.6;
       return [[.033-t*len*.44+.04*v,1.514-t*.21+.104*sin(t*7)+u*.073,-t*len+.046*v],.24*u,.85+.14*cos(t*11)];
     },lady?linen:satin,.08);
   }
   if(z<=13&&z>=-16&&Math.abs(x)<16)colliders.push({x,z,w:.26*r,d:.28*r});
 }
 // World-space meeting point of the two hands, transformed into each
 // figure's own frame so the two poses agree under different scales.
 const pair=(x,z,a,b,turn)=>{
   const p=[x+.45,z-.044],Y=height(x,z)+1.08*a;
   const pose=(X,Z,R,q,role)=>{
     const u=p[0]-X,v=p[1]-Z,k=(u*cos(q)-v*sin(q))/R;
     sculpt(X,Z,R,q,role,[Math.sign(k),k,(Y-height(X,Z))/R,(u*sin(q)+v*cos(q))/R]);
   };
   pose(x,z,a,turn,'guide');pose(x+.819,z+.021,b,turn+.32,'child');
 };
 pair(-8.37,18.55,1.12,.756,-.38);
 pair(8.92,-15.39,1.14,.793,2.86);
 sculpt(-16.58,-9.41,1.07,1.16,'veil');
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);
 const people=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false}));
 people.name='En hand som håller kvar en annan';scene.add(people);
 return ctx=>{
   ctx.fillStyle='#190f22db';
   for(const figure of outlines){
     ctx.beginPath();
     for(const points of figure){
       ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
       ctx.closePath();
     }
     ctx.fill();
   }
 };
}

// Projected cross sections may twist past one another. Keep a consistent
// winding so the nonzero fill paints the shadow only once at the joints.
function convex(points){
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const edge=arr=>{
   const out=[];
   for(const p of arr){
     while(out.length>=2&&cross(out.at(-2),out.at(-1),p)<=0)out.pop();
     out.push(p);
   }
   return out;
 };
 const lo=edge(points),hi=edge(points.reverse());
 return lo.slice(0,-1).concat(hi.slice(0,-1));
}
