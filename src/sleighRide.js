import {CatmullRomCurve3,Vector3} from 'three';
import {runs} from './winterDay.js';
import {Paint} from './monet.js';

const {sin,cos,PI}=Math;
const clip=v=>Math.max(0,Math.min(1,v));
const hitch=[18.94,-22.6];
const outward=[hitch,[18.48,-22.58],[17.74,-21.6],[17.68,-18.48],[16,-14],
 [14.25,-8.5],[13.88,-5.15],[11.52,-3.85],[8.65,-.48],[6.68,1.96],
 [3.27,4.38],[.13,7.46],[-.82,9.24],[-.13,10.64],[1.84,10.91]];
const inward=[[4.94,9.44],[6.47,6.85],[6.65,3.8],[8.46,.04],[10.61,-2.62],
 [13.32,-4.41],[16.92,-7.07],[20.2,-11.56],[22.34,-16.74],[25.82,-19.59],
 [25.84,-21.78],[24.05,-22.64],[21.5,-22.6]];
const lane=new CatmullRomCurve3([...outward,...inward].map(([x,z])=>new Vector3(x,0,z)),true);
lane.arcLengthDivisions=lane.points.length*32;
const length=lane.getLength(),bakery=lane.getLengths()[(outward.length-1)*32];
const point=d=>lane.getPointAt(((d+length)%length)/length);

// A round trip is a function of village time. Jumping straight to a bell,
// reloading at noon or reversing the day gives exactly the same hoofprints.
export function sleighPose(minute){
  const run=minute>=runs[1]?1:0,age=minute-runs[run];
  const away=age>=0&&age<102;
  const returning=age>45;
  // Give Willem time to carry his branch across the road.
  const u=clip(returning?(age-51)/51:(age-7)/38);
  const a=.078,e=Math.min(u,1-u),v=e<a?e*e/(2*a):e-a/2;
  const f=u<.5?v/(1-a):1-v/(1-a);
  const d=!away?0:returning?bakery+(length-bakery)*f:bakery*f;
  const {x,z}=point(d),nose=point(d+.39),tail=point(d-.39);
  const yaw=d===0?0:Math.atan2(nose.z-tail.z,tail.x-nose.x);
  return {x,z,yaw,run,age,away,d,walk:clip(e/a)};
}

// The shafts pivot at the collar. Looking back along the track lets the
// runners cut the inside of a bend; their distance from the horse is fixed.
function sledAt(x,z,d){
  const rear=point(d-3.1),yaw=d===0?0:Math.atan2(z-rear.z,rear.x-x);
  return [x+3*cos(yaw),z-3*sin(yaw),yaw];
}
export function sleighTracks(line){
  const last=[];
  for(let i=0;i<=300;i++){
    const d=length*i/300,{x,z}=point(d);
    const [u,v,a]=sledAt(x,z,d);
    for(const s of [-1,1]){
      const w=s*(.437+.007*sin(i*1.89));
      const q=[u+w*sin(a),v+w*cos(a)];
      if(i){
        line(last[s],q,.111,'#91785639');
        line(last[s],q,.039,i%6?'#5c412c64':'#8c786747');
        if(i%4)line([last[s][0]+.042,last[s][1]], [q[0]+.042,q[1]],.038,'#fffada99');
      }
      last[s]=q;
    }
  }
}

export function drive(scene,height,horse,sled,tack,legs,breath){
  const pos=horse.geometry.attributes.position,rest=pos.array.slice();
  const harness=tack.geometry.attributes.position,ropes=harness.array.slice();
  const q=new Vector3(),r=new Vector3();
  // Thin, broken umber washes follow the slope underneath the team.
  const wash=new Paint();
  for(const [x,w,h] of [[-.23,1.33,.4],[0,.8,.33],[2.98,1.41,.57],[2.94,1.06,.43]]){
    const edge=i=>[x+w*cos(i*PI/9),0,h*sin(i*PI/9)+.11];
    for(let i=0;i<18;i++)wash.tri([x,0,.07],edge(i),edge(i+1),0x554539,0x897755);
  }
  const shade=wash.mesh(scene,'Tracks in the snow',{transparent:true,opacity:.43,depthWrite:false});
  shade.frustumCulled=tack.frustumCulled=false;
  const shadow=shade.geometry.attributes.position,base=shadow.array.slice();
  const place=(mesh,x,z,a,half)=>{
    const dx=half*cos(a),dz=-half*sin(a);
    const front=height(x-dx,z-dz),back=height(x+dx,z+dz);
    mesh.position.set(x,(front+back)*.5,z);
    mesh.rotation.set(0,a,Math.atan2(back-front,half*2),'YZX');
    mesh.updateMatrix();
  };
  let lastDistance;
  return (t,w,reduced)=>{
    const {x,z,yaw,d,walk}=sleighPose(w?.minute??630);
    const [u,v,a]=sledAt(x,z,d);
    place(horse,x,z,yaw,.63);
    place(sled,u,v,a,1.02);
    const phase=d/1.53,beat=phase*2*PI;
    const nod=reduced?0:.026*sin(t*2.7)+walk*.034*sin(beat*2);
    const swish=reduced?0:.112*sin(t*3.86)+.05*cos(beat);
    for(let k=0;k<rest.length;k+=3){
      const X=rest[k],Y=rest[k+1],Z=rest[k+2];
      pos.array[k+1]=Y+nod*clip(-X*1.8-1.08)*clip((Y-1)*3);
      if(X>.97)pos.array[k+2]=Z+swish*clip(1.34-Y);
    }
    // Four-beat walk. A hoof stays planted for just over half a stride,
    // then the knee folds and the toe lifts before touching fresh snow.
    for(const {start,end,rear,s,hoof,raised} of legs){
      const h=(phase+(s>0?.5:0)+(rear?0:.25))%1;
      const swing=clip((h-.56)/.44),lift=sin(PI*swing);
      const dx=walk*(h<.56?(h-.28)*1.53:.4284*cos(PI*swing));
      q.set(hoof[0]+dx,0,hoof[2]).applyMatrix4(horse.matrix);
      const dy=height(q.x,q.z)-q.y+walk*(.175*lift-raised);
      for(let k=start;k<end;k+=3){
        const y=rest[k+1],fall=clip((1.06-y)/.86);
        const fold=walk*lift*clip(1-Math.abs(y-.52)*3);
        pos.array[k]=rest[k]+dx*fall+fold*(rear?.084:-.142);
        pos.array[k+1]=y+dy*fall+.038*fold;
      }
    }
    pos.needsUpdate=true;
    for(let k=0;k<ropes.length;k+=3){
      const X=ropes[k],Y=ropes[k+1],Z=ropes[k+2],f=clip((X-.02)/1.82);
      q.set(X,Y+nod*clip(-X*1.8-1.08),Z).applyMatrix4(horse.matrix);
      r.set(X-3,Y,Z).applyMatrix4(sled.matrix);
      q.lerp(r,f).toArray(harness.array,k);
    }
    harness.needsUpdate=true;
    if(lastDistance!==d){
      for(let k=0;k<base.length;k+=3){
        const cart=k>=base.length/2;
        q.set(base[k]-(cart?3:0),0,base[k+2]).applyMatrix4(cart?sled.matrix:horse.matrix);
        shadow.setXYZ(k/3,q.x,height(q.x,q.z)+.037,q.z);
      }
      shadow.needsUpdate=true;
      lastDistance=d;
    }
    const puff=(t*.244+d*.074)%1;
    breath.position.set(-1.48-.816*puff,1.385+nod-.15*sin(puff*PI)+.17*puff,.05*puff);
    breath.material.opacity=reduced?0:.081*sin(PI*puff)**2;
    breath.scale.setScalar(.091+1.84*puff);
  };
}
