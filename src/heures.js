import * as T from 'three';
import {groundCanvas,sampler} from './pigment.js';
const {min,max,sin,cos,hypot}=Math,sat=a=>min(1,max(0,a));

// Projection of one metre of height onto the paths, from dawn to dusk.
export const castVector=[[ -.68,-.56 ],[-1.91,-.87],[-.19,-.28],[1.71,-.82]];
export const portions=s=>[max(0,1-s.x-s.y-s.z),s.x,s.y,s.z];

// Sunlight and reflected sky are independent pigments. The same geometry
// supplies the variation in incident light in the pond's reflection.
const light=[
  [1.32,1.26,.96, .54,.74,1.11, .018,.019,.052],
  [1.18,.85,.82, .56,.68,1.23, .065,.044,.103],
  [1.6,1.42,.84, .34,.57,1.03, .008,.015,.045],
  [2.4,1.09,.61, .38,.26,.76, .053,.017,.065]
];
const trees=/^(La canopée|Les saules|La berge|Les roseaux|Écorces|Peupliers|Frondaisons|Le pré|Les coteaux|Pommiers et abricotiers)/;
const metal=/^(Le pont japonais|Les ors du pont|Berceau|Berges du pont|Arceaux verts|Glycines|Roses grimpantes)/;
const flecks=/^(Iris|Fougères et fleurs|Les herbes d'eau|Nymphéas|Pétales$|Pollen|Capucines|Massifs du Clos Normand|Lierre des murs)/;

// One sky laid in with broken pearly scumbles. The actual horizon, wisps
// and gaps in the cloud are lit again for each sun direction.
export function gardenSky(scene){
 const [r,pick]=sampler(1876);
 const map=groundCanvas(768,(g,n)=>{
   g.fillStyle='#efeef4';g.fillRect(0,0,n,n);g.lineCap='round';
   const grey=['#afb0e4','#95abe6','#b0d1ef','#e1bcd9','#d2ddff'];
   for(let j=0;j<540;j++){
     const x=r(0,n),y=r(-24,407),w=r(16,87),u=r(-.18,.17);
     for(let i=0;i<24;i++){
       const a=r(-.6,.6),b=r(-1,1),p=x+a*w,q=y+b*12*(1-a*a)+u*a*w,l=r(1,w*.43);
       g.strokeStyle=i%3?pick(grey):'#fffad4';g.lineWidth=r(.4,4.1);g.globalAlpha=r(.09,.47);
       for(let dx of [0,p+l>=n?-n:n]){
         if(dx===n&&p>0)break;
         g.beginPath();g.moveTo(p+dx,q);g.quadraticCurveTo(p+.45*l+dx,q+u*l*.34-1,p+l+dx,q+u*l);g.stroke();
       }
     }
   }
 });
 const geo=new T.SphereGeometry(171,144,72);
 const s=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map,fog:false,depthWrite:false}));
 s.name='Luft';s.renderOrder=-20;s.frustumCulled=false;scene.add(s);
 // Give open water a real sky wherever there is a gap in the foliage.
 const reflected=new T.Mesh(geo,s.material);
 reflected.name='Reflet · Luft';reflected.layers.set(4);reflected.scale.y=-1;
 reflected.frustumCulled=false;reflected.renderOrder=-20;scene.add(reflected);
 const pos=geo.attributes.position,cols=new T.Float32BufferAttribute(new Float32Array(pos.count*3),3);
 geo.setAttribute('color',cols);
 // Horizon, high sky, cloud edge, light near the hidden source.
 const sets=[
   [0xffe6bd,0x538fd0,0xfef5e0,0xffefd7],
   [0xf8c1ac,0x897ebb,0xffd5cd,0xffe6b6],
   [0xbbe1f7,0x3371b6,0xfffddc,0xfff6b6],
   [0xff9864,0x654988,0xffb478,0xffcc79]
 ].map((set,hour)=>{
    const [ground,sky,high,sun]=set.map(c=>new T.Color(c)),field=new Float32Array(pos.count*3);
    const [cx,cz]=castVector[hour],d=hypot(cx,cz);
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i)/171,y=pos.getY(i)/171,z=pos.getZ(i)/171;
      const wind=.24*sin(z*11+x*8)+.22*cos(x*15-y*14);
      const bank=.45*sin(y*51+wind*3+sin(x*21+z*13))+.31*cos(19*z-13*x-y*38)+.22*sin(y*124+wind*8);
      const sameSide=sat(.5-.5*(x*cx+z*cz)/d);
      const light=sameSide**3*sat(1-1.6*y);
      const cloud=sat((bank+.07)*1.13);
      const k=hour===3?2.54:hour===1?2.11:1.72;
      const haze=sat(max(0,y+.016)*k+.07*wind);
      const tint=ground.clone().lerp(sky,haze).lerp(high,cloud*(hour===2?.86:.54)).lerp(sun,light*.87);
      tint.multiplyScalar(1.34+.1*wind+.12*cloud).toArray(field,i*3);
    }
    return field;
 });
 return weights=>{
    const a=cols.array;
    for(let i=0;i<a.length;i++)a[i]=sets[0][i]*weights[0]+sets[1][i]*weights[1]+sets[2][i]*weights[2]+sets[3][i]*weights[3];
    cols.needsUpdate=true;
 };
}

export function paintDay(scene,sun,sky){
 const runs=[],done=new Set();
 const normal=new T.Vector3(),v=new T.Vector3(),other=new T.Vector3();
 scene.traverse(m=>{
   if(!m.isMesh||m.layers.mask!==1||done.has(m.geometry))return;
   const crown=trees.test(m.name),rail=metal.test(m.name);
   if(!crown&&!rail&&!flecks.test(m.name))return;
   const g=m.geometry,{position:p,color}=g.attributes;
   if(!color)return;
   done.add(g);
   const from=color.array.slice(),angles=new Uint8Array(4*p.count);
   // Flat canopy facets are painted from the sunlit tips inwards. Along
   // the bark and rails follow the local planes instead of a screen mask.
   const faceted=rail||m.name.startsWith('Écorces');
   const dir=faceted?new Float32Array(p.count*3):null;
   if(dir&&g.index){
     const idx=g.index.array;
     for(let j=0;j<idx.length;j+=3){
       const a=idx[j],b=idx[j+1],c=idx[j+2];
       v.fromBufferAttribute(p,a);
       normal.fromBufferAttribute(p,b).sub(v);
       other.fromBufferAttribute(p,c).sub(v);
       normal.cross(other).normalize();
       for(let k=j;k<j+3;k++)normal.toArray(dir,idx[k]*3);
     }
   }
   for(let j=0;j<p.count;j++){
     const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
     const phase=sin(.96*x+cos(.54*z)+y*.54)+.63*cos(z*1.24-.24*y+.35*x);
     const broken=.095*sin(4.3*x+6.6*y+1.5*z)+.115*cos(8.82*y-z*4.86+1.9*x);
     const side=faceted?.61*dir[j*3]+.36*dir[j*3+2]:.46*phase;
     const height=crown?sat(y*.109):rail?sat(y*.21):.49;
     const ambient=.26+.53*height+broken;
     angles[4*j]=255*sat(ambient+.42*side+.1*cos(x*.61+z*.87));
     angles[4*j+1]=255*sat(ambient*.65+.24*side+.1*cos(x*.71+z*1.31));
     angles[4*j+2]=255*sat(ambient*1.14+.15*side-.14*cos(x*1.38-z*.54+y));
     angles[4*j+3]=255*sat(ambient-.58*side-.17+.17*sin(x*.93+z*1.7));
   }
   runs.push({from,angles,color});
 });
 let last=[-1,0,0,0];
 return weights=>{
   const hours=portions(weights);
   const fixed=hours.some(a=>a===1),diff=max(...hours.map((x,i)=>Math.abs(x-last[i])));
   if(diff===0||!fixed&&diff<.024)return;
   last=hours;
   let dx=0,dz=0;
   for(let j=0;j<4;j++){dx+=castVector[j][0]*hours[j];dz+=castVector[j][1]*hours[j]}
   sun.position.set(-dx*11,11,-dz*11);
   sky(hours);
   for(const {from,angles,color} of runs){
     const to=color.array;
     for(let i=0,k=0;i<to.length;i+=3,k+=4){
       let R=0,G=0,B=0;
       for(let h=0;h<4;h++)if(hours[h]>.0001){
         const q=angles[k+h]/255,w=hours[h],p=light[h];
         R+=w*(from[i]*(p[3]+(p[0]-p[3])*q)+p[6]*(1-q));
         G+=w*(from[i+1]*(p[4]+(p[1]-p[4])*q)+p[7]*(1-q));
         B+=w*(from[i+2]*(p[5]+(p[2]-p[5])*q)+p[8]*(1-q));
       }
       to[i]=R;to[i+1]=G;to[i+2]=B;
     }
     color.needsUpdate=true;
   }
 };
}
