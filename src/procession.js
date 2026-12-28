import * as T from 'three';

// A few of the marks on the copper lid have found a staircase made of air.
// One indexed mesh carries the whole column, including the alternating feet.
export function makeProcession(scene,copper){
 const {sin,cos}=Math,V=(...a)=>new T.Vector3(...a);
 const edge=r=>V(-.91*r,.415*r,.095).applyQuaternion(copper.quaternion);
 const path=new T.CatmullRomCurve3([
   edge(.33),edge(.54),V(-.52,.29,-.46),V(-.6,.47,-.28),
   V(-.44,.68,-.08),V(-.19,.87,-.22),V(-.28,1.08,-.51),
   V(-.58,1.29,-.54),V(-.77,1.48,-.38),V(-.87,1.73,-.69),
   V(-1.04,1.96,-1.13)
 ]);
 const points=[],indices=[],colors=[];
 function vertex(x,y,z,c,stride=0){
   points.push({x,y,z,stride});
   colors.push(c.r,c.g,c.b)
 }
 // Abdomen, thorax and head. A stroke of copper at the edge keeps the
 // lacquered bodies visible even against the ochre shadow of the tree.
 const shell=new T.SphereGeometry(1,8,5),p=shell.attributes.position;
 const umber=new T.Color(0x1c1015),bronze=new T.Color(0xcf7334),sun=new T.Color(0xffdf8d);
 for(const [x,length,radius] of [[-.037,.031,.019],[.005,.017,.013],[.035,.017,.016]]){
   const start=points.length;
   for(let j=0;j<p.count;j++){
     const a=p.getX(j),b=p.getY(j),c=p.getZ(j);
     const rim=Math.max(0,.77*c-.61*b+.18*a);
     const tint=umber.clone().lerp(bronze,.61*rim**9).lerp(sun,Math.max(0,.71*c+.71*b)**36*.58);
     vertex(x+a*length,b*radius,c*radius,tint)
   }
   for(const i of shell.index.array)indices.push(start+i)
 }
 // The front and rear feet lift with the opposite middle foot.
 for(const side of [-1,1])for(let pair=-1;pair<=2;pair++){
   const feeler=pair===2,k=points.length;
   const ends=feeler?[[.04,.008,.004],[.061,.012,.017],[.075,.03,.021]]:
     [[.003+.009*pair,.006,0],[.005+.026*pair,.029,.008],[.006+.046*pair,.043,-.021]];
   for(const [i,[x,y,z]] of ends.entries()){
     const r=(feeler?.0019:.0031)*(i===2?.41:1);
     const step=(feeler?.32:1)*i*.5*side*(pair===0?-1:1);
     vertex(x-r,y*side,z-r,umber,step);
     vertex(x+r,y*side,z+r,i===1&&side===-1?bronze:umber,step)
   }
   indices.push(k,k+1,k+3,k,k+3,k+2,k+2,k+3,k+5,k+2,k+5,k+4)
 }
 const offsets=[0,.066,.148,.22,.33,.41,.474,.574,.653,.745,.82,.898];
 const geometry=new T.BufferGeometry(),n=points.length;
 const xyz=new T.BufferAttribute(new Float32Array(3*n*offsets.length),3).setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('position',xyz);
 geometry.setAttribute('color',new T.Float32BufferAttribute(offsets.flatMap(()=>colors),3));
 geometry.setIndex(offsets.flatMap((_,k)=>indices.map(i=>i+n*k)));
 geometry.boundingSphere=new T.Sphere(V(-.5,1,-.53),1.55);
 const ants=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
 ants.name='Minuter på väg mot solen';ants.position.copy(copper.position);scene.add(ants);
 const normal=V(0,0,1).applyQuaternion(copper.quaternion),sky=V(0,.1,1);
 const pos=V(),forward=V(),right=V(),up=V();
 let previous;
 function update(time){
   if(time===previous)return;
   previous=time;
   for(let k=0;k<offsets.length;k++){
     const u=(time*.094+offsets[k])%1,phase=time*23+k*5;
     const fade=T.MathUtils.smoothstep(u,0,.065)*(1-T.MathUtils.smoothstep(u,.58,1));
     const scale=fade*(.96+.12*sin(k*2.7));
     path.getPointAt(u,pos);path.getTangentAt(u,forward);
     up.lerpVectors(normal,sky,T.MathUtils.smoothstep(u,.02,.22));
     right.crossVectors(up,forward).normalize();up.crossVectors(forward,right);
     const step=.01*sin(phase),lift=.009*cos(phase);
     for(let i=0;i<n;i++){
       const q=points[i],x=q.x+step*q.stride,y=q.y,z=q.z+Math.max(0,lift*q.stride);
       xyz.setXYZ(k*n+i,pos.x+scale*(forward.x*x+right.x*y+up.x*z),
         pos.y+scale*(forward.y*x+right.y*y+up.y*z),
         pos.z+scale*(forward.z*x+right.z*y+up.z*z))
     }
   }
   xyz.needsUpdate=true
 }
 update(0);
 return update
}
