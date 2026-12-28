import {DynamicDrawUsage} from 'three';

// One travelling field for Giverny. Coordinates are in world metres, time
// in seconds. Positive values push towards +x. At rest every mark returns
// exactly to its painted position, including in reduced-motion mode.
export function breeze(x,z,t){
  if(!t)return 0;
  const phase=x*.49+z*.22;
  const front=t*1.28-phase+.49*Math.sin(.63*t+.14*z-.11*x);
  const swell=.72+.28*Math.sin(.73*t-.18*x+.09*z);
  return Math.min(1,Math.abs(t)*1.7)*swell*(.62*Math.sin(front)+.24*Math.sin(2.07*front+.23*z)+.14*Math.sin(3.41*t-.69*x-.63*z));
}

// Sample an occupied two-metre grid, then interpolate inside each triangle
// of the wind field. Adjacent dabs move together, even across batches.
// Rest positions never change, so reversing or pausing costs no simulation.
export function bend(mesh,flex,zOffset=0){
  const g=mesh.geometry,a=g.attributes.position,p=a.array,rest=p.slice();
  const cells=new Map(),samples=[],indices=[],weights=[];
  function cell(x,z){
    const key=x+z*1024;
    if(!cells.has(key)){
      cells.set(key,samples.length/2);
      samples.push(x*2,z*2);
    }
    return cells.get(key);
  }
  let extent=0;
  for(let i=0;i<rest.length;i+=3){
    const x=rest[i],z=rest[i+2]+zOffset,h=flex(x,rest[i+1],z,i/3);
    if(!h)continue;
    extent=Math.max(extent,Math.abs(h));
    const u=Math.floor(.5*x),v=Math.floor(.5*z),fx=.5*x-u,fz=.5*z-v;
    indices.push(i,cell(u,v),fx>fz?cell(u+1,v):cell(u,v+1),cell(u+1,v+1));
    weights.push(h*(1-Math.max(fx,fz)),h*Math.abs(fx-fz),h*Math.min(fx,fz));
  }
  const ids=new Uint32Array(indices),k=new Float32Array(weights);
  const xFlow=new Float32Array(samples.length/2),zFlow=new Float32Array(xFlow.length);
  g.computeBoundingSphere();g.boundingSphere.radius+=extent*1.22;
  g.computeBoundingBox();g.boundingBox.expandByScalar(extent);
  const bounds=g.boundingBox.clone();
  bounds.min.z+=zOffset;bounds.max.z+=zOffset;
  a.setUsage(DynamicDrawUsage);
  let last=0;
  return (t,camera)=>{
    // Let distant flowers settle gradually before skipping the whole batch.
    // A mirror shares its source's geometry and therefore its motion.
    if(camera&&bounds.distanceToPoint(camera)>43)t=0;
    if(last===t)return;
    last=t;
    if(!t){
      p.set(rest);a.needsUpdate=true;
      return;
    }
    for(let i=0;i<xFlow.length;i++){
      const x=samples[i*2],z=samples[i*2+1];
      const d=camera?(x-camera.x)**2+(z-camera.z)**2:0;
      const gain=Math.max(0,Math.min(1,(1600-d)/975));
      xFlow[i]=gain?gain*breeze(x,z,t):0;
      zFlow[i]=gain?.45*gain*breeze(x+1.6,z-1,t):0;
    }
    for(let j=0,l=0;j<ids.length;j+=4,l+=3){
      const i=ids[j],u=ids[j+1],v=ids[j+2],w=ids[j+3];
      p[i]=rest[i]+k[l]*xFlow[u]+k[l+1]*xFlow[v]+k[l+2]*xFlow[w];
      p[i+2]=rest[i+2]+k[l]*zFlow[u]+k[l+1]*zFlow[v]+k[l+2]*zFlow[w];
    }
    a.needsUpdate=true;
  };
}
