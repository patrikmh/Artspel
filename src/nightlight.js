import * as T from 'three';
const {PI,cos,sin,hypot,min,max,exp}=Math;

// The dry edge breaks and starts again as each stroke turns. The centre
// stays transparent, leaving the casement and the little figures legible.
function aureole(){
 const c=document.createElement('canvas');c.width=c.height=384;
 const g=c.getContext('2d');g.translate(192,192);
 let seed=414038;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const colors=['#ffc03a','#ffde62','#d48b29','#ef9435','#fff58b','#fff7a4','#d2d79c','#ffb82c'];
 function stroke(a,len,r,dr,w,col,alpha,phase){
   g.beginPath();
   for(let j=0;j<=9;j++){
     const along=j/9,t=a+len*along,q=r*(1+.064*sin(3*t+phase))+(along-.5)*dr;
     const x=q*cos(t),y=q*sin(t)*.96;
     if(!j)g.moveTo(x,y);else g.lineTo(x,y)
   }
   g.strokeStyle=col;g.globalAlpha=alpha;g.lineWidth=w;g.stroke()
 }
 for(let i=0;i<226;i++){
   const k=rand(),r=42+118*k,a=rand()*2*PI,w=1.6+rand()*9;
   const dr=3+rand()*25,len=.05+rand()*.78,phase=rand()*.9;
   const col=colors[Math.floor(rand()*colors.length)],alpha=.39*(1-k)**1.4;
   stroke(a,len,r,dr,w,col,alpha,phase);
   stroke(a+.025,len*.8,r-w*.38,dr,1.3,'#fff7ad',alpha*1.21,phase);
   stroke(a-.023,len*.54,r+w*.5,dr,.93,'#fdb731',alpha,phase);
 }
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 return texture
}

// Keep one batch of translucent, depth-tested paint for the whole village,
// including cases where one lamp used several points to light its glass.
export function makeNightLight(scene,lamps,terrain){
 const pools=[];
 for(let i=0;i<lamps.length;i+=3){
  const [x,y,z]=lamps.slice(i,i+3);
  const old=pools[pools.length-1];
  if(old&&hypot(old.x-x,old.z-z,old.y-y)<.59){
    const n=++old.count;
    old.x+=(x-old.x)/n;old.z+=(z-old.z)/n;
  }else pools.push({x,y,z,count:1})
 }
 const lantern={x:2,y:terrain(2,-4)+2.93,z:-4,count:2};
 const home={x:5.62,y:terrain(9.2,-5)+1.4,z:-6.5,count:1};
 pools.push(lantern,home);
 const geo=new T.BufferGeometry(),corners=[],indices=[],values=[];
 for(let i=0;i<pools.length;i++){
   const a=i*4,side=i%3?0:1;
   corners.push(side,1,1-side,1,1-side,0,side,0);
   indices.push(a,a+2,a+1,a,a+3,a+2);
   for(let j=0;j<4;j++)values.push(1,1,1)
 }
 const pos=new T.Float32BufferAttribute(new Float32Array(pools.length*12),3);
 const color=new T.Float32BufferAttribute(values,3);
 geo.setAttribute('position',pos);geo.setAttribute('uv',new T.Float32BufferAttribute(corners,2));geo.setAttribute('color',color);geo.setIndex(indices);
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:aureole(),transparent:true,side:T.DoubleSide,
   opacity:.58,vertexColors:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));
 mesh.name='Kring ljusen';mesh.renderOrder=3;mesh.material.forceSinglePass=true;mesh.frustumCulled=false;scene.add(mesh);
 // Two stable light slots catch the moving sleeves and hair. Switching off
 // a distant light never changes the number of shader lights.
 const warm=Array.from({length:2},()=>{const l=new T.PointLight(0xffbb4a,0,4.7,1.6);scene.add(l);return l});
 const view=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3();
 let lit,previous;
 const update=(t,s,cam)=>{
   if(!cam||!s)return;
   const dt=previous===undefined?1:min(.15,max(0,t-previous));previous=t;
   const dusk=1-.94*(scene.userData.day||0);mesh.material.opacity=.58*dusk;
   lit??=Number(!!s.light);lit+=((s.light?1:0)-lit)*(1-exp(-2.5*dt));
   const c=cam.position;
   view.setFromMatrixColumn(cam.matrixWorld,2);right.setFromMatrixColumn(cam.matrixWorld,0);up.setFromMatrixColumn(cam.matrixWorld,1);
   const shoulder=terrain(s.x,s.z)+1.32;
   let first=null,next=null;
   for(let i=0;i<pools.length;i++){
     const p=pools[i],x=p.x,y=p.y,z=p.z;
     const special=p===lantern||p===home,lamp=p.count>1;
     const range=(x-s.x)**2+(z-s.z)**2+(y-shoulder)**2;
     if(p!==lantern&&range<21&&(!special||lit>.01)){
       p.distance=range;
       if(!first||range<first.distance){next=first;first=p}
       else if(!next||range<next.distance)next=p
     }
     const dx=c.x-x,dy=c.y-y,dz=c.z-z;
     const depth=dx*view.x+dy*view.y+dz*view.z;

     // Keep the vertex order stable for the software renderer. Off-camera
     // quads collapse to a point instead of rewriting their index buffer.
     const dist2=dx*dx+dy*dy+dz*dz;
     if((special&&lit<.001)||depth<.36||dist2>47*47||depth*depth<dist2*.17){
       if(!p.hidden)for(let k=i*4;k<i*4+4;k++)pos.setXYZ(k,x,y,z);
       p.hidden=true;continue
     }
     p.hidden=false;
     const radius=(p===lantern?1.54:lamp?(p.count===2?1.18:.63):1.41)*(1+.035*sin(t*.71+i*4.38));
     const intensity=(special?lit:1)*(lamp?.91:.47)*(1-dist2/2209);
     const phase=i*2.875+.16*sin(.54*t+2.42*i);
     const r=cos(phase)*radius,b=sin(phase)*radius;
     // Avoid a detached glare when the viewpoint looks through a lamp.
     const lift=lamp?min(.38,depth*.34):.026;
     for(let j=0;j<4;j++){
       const u=(j===0||j===3)?-1:1,v=j<2?1:-1,k=i*4+j;
       const a=r*u-b*v,d=b*u+r*v;
       pos.setXYZ(k,x+a*right.x+d*up.x+lift*view.x,y+a*right.y+d*up.y+lift*view.y,z+a*right.z+d*up.z+lift*view.z);
       color.setXYZ(k,intensity,intensity,.76*intensity)
     }
   }
   pos.needsUpdate=color.needsUpdate=true;
   for(let i=0;i<2;i++){
    const p=i?next:first,l=warm[i];
    if(!p){l.intensity=0;continue}
    const distance=Math.sqrt(p.distance);
    l.position.set(p.x,p.y,p.z);
    const fade=min(1,max(0,(4.3-distance)/2.2));
    l.intensity=(p===home?lit:1)*(p.count>1?4.8:2.84)*fade*(.96+.04*cos(t*2.7+i))
   }
 };
 update.pools=pools;update.special=p=>p===lantern||p===home;return update;
}
