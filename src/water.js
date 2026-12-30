import {surfaceLight} from './surfaceLight.js';
import {pondStudies} from './eaux.js';
import {paintFilm} from './paintfilm.js';
import * as T from 'three';
import {makeRipples,pondGrid} from './ripples.js';
import {breeze} from './breeze.js';
import {Paint,sampler} from './pigment.js';
const {min,max,sin,cos,hypot,exp}=Math;
export const waterVertex=`
  attribute vec3 slope;
  varying vec2 pigmentUV;
  varying vec3 grad,point;
  void main(){
    point=position;
    grad=slope;
    pigmentUV=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
export const waterFragment=`
  uniform sampler2D canvasPigment,reflection,fibres,pondStudies;
  uniform vec3 hour;
  uniform vec2 screenSize;
  uniform float clock,opacityPaint,macro;
  varying vec2 pigmentUV;
  varying vec3 grad,point;
  void main(){
    vec2 screen=gl_FragCoord.xy/screenSize;
    vec2 scale=vec2(screenSize.y/screenSize.x,1.);
    vec2 flow=(viewMatrix*vec4(grad.x,0.,grad.y,0.)).xz;
    float calm=hour.x,spark=hour.y,copper=hour.z;
    flow*=1.+(.26*spark-.78*calm+.12*copper)*(1.-grad.z);
    vec2 offset=clamp(flow,vec2(-.21),vec2(.21))*scale*vec2(.24,.30);
    vec3 eye=normalize(cameraPosition-point);
    float grazing=pow(1.-clamp(eye.y,0.,1.),3.);
    // A cross section of wet paint in its own coordinates. It follows
    // displacements in the painted water instead of sticking to the camera.
    vec3 grooves=texture2D(fibres,pigmentUV*vec2(10.,12.)).rgb*2.-1.;
    float near=1.-smoothstep(3.,16.,distance(point,cameraPosition));
    float loaded=(.58+.42*macro)*near;
    vec2 furrow=grooves.xy;
    vec3 pigment=texture2D(canvasPigment,pigmentUV+furrow*.00055*near).rgb;
    float facing=dot(furrow,vec2(.73,-.6));
    float shine=dot(furrow,normalize(eye.xz+vec2(-.37,.54)));
    float ridge=clamp(.24*facing+.36*grooves.z,-.46,.56);
    pigment*=1.+ridge*loaded;
    // Keep the banks in long vertical masses. Re-pick the reflected colour
    // either side of a short horizontal touch as the crest moves through it.
    float strand=sin(point.z*48.+2.*sin(point.x*3.1)+clock*1.14+
                        .67*sin(point.x*11.+point.z*6.)+grooves.z*.62);
    float split=smoothstep(.22,.96,strand);
    vec2 brush=vec2(.007+.011*split,.0023*strand)*scale*(1.-.7*calm+.2*copper);
    vec2 at=screen+offset+vec2(.0036*strand*(1.-.5*calm),0.)+.0032*scale*vec2(furrow.x,furrow.y*.6)*near;
    vec3 mirror=.62*texture2D(reflection,at).rgb+
       .23*texture2D(reflection,at+brush).rgb+.15*texture2D(reflection,at-brush).rgb;
    float paint=max(.08,opacityPaint-.043-.266*pow(grazing,.667)+.035*strand-.177*calm);
    vec3 c=mix(mirror,pigment,paint);
    // Each quadrant is a complete study. Interpolate the same colour
    // weights as the sky, but keep the silhouettes of the trees and bridge.
    vec2 tile=clamp(pigmentUV,.002,.998)*.5;
    vec3 ink=texture2D(pondStudies,tile+vec2(0.,.5)).rgb*(1.-calm-spark-copper)
       +texture2D(pondStudies,tile+vec2(.5,.5)).rgb*calm
       +texture2D(pondStudies,tile).rgb*spark
       +texture2D(pondStudies,tile+vec2(.5,0.)).rgb*copper;
    vec3 body=sqrt(max(c,vec3(0.)));
    float tone=.46+.22*calm+dot(body,vec3(.26,.61,.13))*(1.275-.459*calm);
    body=mix(body,ink*tone,.33+.09*calm+.095*spark+.14*copper);
    c=body*body;
    float sheen=smoothstep(.013,.029,flow.y+.38*flow.x);
    vec3 sun=vec3(1.,.96,.81)+spark*vec3(-.06,.04,.16)-copper*vec3(0.,.23,.54);
    float glitter=1.-.67*calm+.46*spark;
    c+=sun*mix(.103,.38,split)*grad.z*glitter;
    c+=sun*sheen*split*(.054*glitter+spark*.19*split*split);
    c+=loaded*sun*.167*smoothstep(.15,.83,shine)*(.42+.74*split+.23*sheen)*glitter;
    c=mix(c,c*vec3(1.+.27*ridge,1.+.3*ridge,1.+.21*ridge),loaded);
    c+=vec3(.041,.032,.011)*loaded*split*max(0.,grooves.z);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`;

// Reflection-only meshes are isolated from the main depth buffer. The figure
// uses the very same joint transforms and coat folds above and below the water.
function mirrorFigure(scene){
 const group=new T.Group(),cache=new WeakMap();
 group.name='Souvenir';group.scale.y=-1;scene.add(group);
 const ink=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,color:0xd9e1ff});
 return (root,split,t,signed)=>{
   group.visible=!!root?.visible;
   if(!group.visible)return;
   for(const proxy of group.children)proxy.visible=false;
   // After placing your mark in the water the other traveller walks
   // across the bridge in the opposite direction. Rejoin near the banks.
   const x=root.position.x;
   const opposite=split&&signed?.water;
   const apart=min(1,max(0,(14-Math.abs(x))*.16));
   const offset=opposite?2*x*(1-apart*apart*(3-2*apart)):0;
   group.position.set(offset,split?root.position.y:0,split?-10.7-root.position.z+.14*sin(t*.71):0);
   group.scale.x=opposite?-1:1;
   root.updateWorldMatrix(true,true);
   root.traverseVisible(obj=>{
     if(!obj.isMesh||!obj.geometry.attributes.color)return;
     let proxy=cache.get(obj);
     if(!proxy){
       proxy=new T.Mesh(obj.geometry,ink);proxy.matrixAutoUpdate=false;
       proxy.layers.set(4);proxy.userData.reflectedSource=obj;
       cache.set(obj,proxy);group.add(proxy);
     }
     proxy.visible=true;proxy.geometry=obj.geometry;
     proxy.matrix.copy(obj.matrixWorld);proxy.matrixWorldNeedsUpdate=true;
   });
 };
}

// Small pieces of opaque paint catch the light on the wake and in the spray.
// A limited pool keeps the number of draw calls independent of walking time.
function accents(scene,ripples,bankEdge){
 const paint=new Paint(),[rand,pick]=sampler(1872),marks=[],pool=7;
 for(let i=0;i<pool;i++){
   const dabs=[];
   for(let j=0;j<37;j++){
     const c=pick([0xffe6aa,0xe6eac9,0xc0ebe1,0x93bed2,0xf6daef,0x86b9c9]);
     paint.quad([0,0,0],[0,0,0],[0,0,0],[0,0,0],c,0xfff8d7);
     dabs.push({a:j*2.399+rand(-.4,.4),w:rand(.46,1),v:rand(1.1,2.38),drop:j<11});
   }
   marks.push({dabs,age:2});
 }
 const mesh=paint.mesh(scene,'Écume',{transparent:true,opacity:.83,depthWrite:false});
 mesh.frustumCulled=false;mesh.renderOrder=3.5;
 const attr=mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage),p=attr.array;
 let next=0;
 function add(x,z,strength,angle,age=0){
   const m=marks[next++%pool];Object.assign(m,{x,z,strength,angle,age});
 }
 function ageBy(dt){for(const m of marks)m.age+=dt}
 function tick(reduced){
   let active=false;
   for(let i=0;i<pool;i++){
     const m=marks[i];if(m.age>1.17)continue;
     let index=i*m.dabs.length*12;
     p.fill(0,index,index+m.dabs.length*12);
     if(reduced){m.age=2;continue}
     const t=m.age,f=m.strength;
     for(const d of m.dabs){
       const a=d.a+m.angle,s=sin(a),c=cos(a);
       const flight=d.v*f*t-4.905*t*t;
       const life=d.drop?flight*5:1-t/(.58+d.w*.56);
       if(life<=0){index+=12;continue}
       const r=d.drop?.08+t*d.v:.32+t*(2.45+.84*d.w);
       const x=m.x+r*c,z=m.z+r*s;
       if(bankEdge(x,z)>=0){index+=12;continue}
       const y=ripples.sample(x,z)+.023+(d.drop?flight:0);
       const width=d.w*f*min(1,life*1.85);
       const length=(d.drop?.041:.076+t*.21)*width;
       const dx=s*length,dz=-c*length,h=d.drop?.043*width:0;
       const u=(d.drop?.022:.038)*width*c,v=(d.drop?.022:.038)*width*s;
       p[index++]=x-dx-u;p[index++]=y-h;p[index++]=z-dz-v;
       p[index++]=x-dx+u;p[index++]=y-h;p[index++]=z-dz+v;
       p[index++]=x+dx+u*.44;p[index++]=y+h;p[index++]=z+dz+v*.44;
       p[index++]=x+dx-u*.44;p[index++]=y+h;p[index++]=z+dz-v*.44;
       active=true;
     }
   }
   mesh.visible=active;if(active)attr.needsUpdate=true;
 }
 return {add,ageBy,tick,clear(){for(const m of marks)m.age=2;p.fill(0)}};
}

export function makeWater(scene,bank,dyed,onPont){
 const {width:W,rows:H,x0,z0,spacing:d}=pondGrid;
 const ripples=makeRipples(bank),{fade,surface:h}=ripples,mirror=mirrorFigure(scene);
 const foam=accents(scene,ripples,bank),glaze=surfaceLight(scene,bank,ripples);
 const g=new T.BufferGeometry(),indices=[];
 function buffer(key,n){
   const a=new T.BufferAttribute(new Float32Array(W*H*n),n).setUsage(T.DynamicDrawUsage);
   g.setAttribute(key,a);return a.array;
 }
 const p=buffer('position',3),uv=buffer('uv',2),slope=buffer('slope',3);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const k=i+j*W;
   p[k*3]=x0+i*d;p[k*3+2]=z0+j*d;
   if(j<H-1&&i<W-1&&(fade[k]||fade[k+1]||fade[k+W]||fade[k+1+W]))
     indices.push(k,k+W,k+1,k+1,k+W,k+W+1);
 }
 g.setIndex(indices);
 const fibres=paintFilm();fibres.colorSpace=T.NoColorSpace;
 const uniforms={fibres:{value:fibres},pondStudies:{value:pondStudies()},hour:{value:new T.Vector3()},
     macro:{value:0},canvasPigment:{value:dyed},reflection:{value:null},screenSize:{value:new T.Vector2(1,1)},
     clock:{value:0},opacityPaint:{value:.586}};
 const mat=new T.ShaderMaterial({uniforms,vertexShader:waterVertex,fragmentShader:waterFragment,
   side:T.DoubleSide,transparent:true,depthWrite:true,forceSinglePass:true});
 mat.map=dyed;mat.userData.water=true;
 const surface=new T.Mesh(g,mat);
 surface.name='Giverny';surface.renderOrder=1;scene.add(surface);
 const pond=scene.userData.pond={uniforms,visible:true};
 const frustum=new T.Frustum(),matrix=new T.Matrix4();
 const bounds=new T.Box3(new T.Vector3(-19,-.4,-22),new T.Vector3(19,.4,18));
 function sculpt(){
   const reach=1-.64*uniforms.hour.value.x;
   for(let k=W;k<h.length-W;k++){
     const x=p[k*3],z=p[k*3+2],y=h[k];
     const dx=(h[k+1]-h[k-1])/(2*d),dz=(h[k+W]-h[k-W])/(2*d);
     p[k*3+1]=y;
     // Keep the entire painted motif inside the shore, with a small
     // safe edge for displaced UVs. Only the fine grain is repeated.
     uv[k*2]=.5+x/40+(dx*.046+y*.032)*reach;
     uv[k*2+1]=.5-(z+2)/44+dz*.048*reach;
     slope[k*3]=dx;slope[k*3+1]=dz;
     slope[k*3+2]=min(1,max(0,18*(4*y-h[k-1]-h[k+1]-h[k-W]-h[k+W])+.9*(dx+dz)-.064));
   }
   for(const a of Object.values(g.attributes))a.needsUpdate=true;
 }
 let last=-1,plant,awake,landing=false;
 function tick(time,s,camera,opened){
   const first=last<0||time<last,dt=first?0:min(.55,time-last);
   last=time;
   const {hero,x,z,reduced}=s,bridge=onPont(x,z),t=reduced?0:time;
   if(first){ripples.clear();foam.clear();plant=hero?.plant;awake=s.awake;landing=false}
   if(camera?.isCamera){
     frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
     pond.visible=frustum.intersectsBox(bounds);
   }
   surface.visible=pond.visible;
   uniforms.clock.value=t;
   if(scene.userData.giverny)uniforms.hour.value.copy(scene.userData.giverny);
   uniforms.macro.value=scene.userData.macro||0;

   foam.ageBy(dt);
   const wind=breeze(0,0,t);
   // Integrate up to each contact in sequence. Two quick steps can share
   // the same displayed frame without sharing the same ripple centre.
   let remaining=dt;
   const hits=s.landings||[];
   if(!s.landings&&hero&&plant!==hero.plant){
     const foot=hero.feet[hero.planted];
     hits.push({x:foot.x,z:foot.z,bridge,side:hero.planted,angle:hero.root.rotation.y,remain:0});
   }
   plant=hero?.plant;
   let count=0;
   for(const hit of hits){
     const until=min(remaining,hit.remain);
     ripples.tick(remaining-until,wind,reduced);remaining=until;
     const power=min(1,.27+.22*s.speed);
     const water=!hit.bridge&&bank(hit.x,hit.z)<0;
     s.footfall?.(hit.bridge?'bridge':water?'water':'gravel',power,hit.side?.21:-.21,count++*.093);
     if(water&&ripples.strike(hit.x,hit.z,power,hit.angle))
       foam.add(hit.x,hit.z,power,hit.angle,remaining);
   }
   if(s.awake!==awake){
     awake=s.awake;landing=awake;
     ripples.strike(-2.7,3,awake?.94:.42);foam.add(-2.7,3,awake?.88:.38,1);
   }
   if(landing&&opened>.935){ripples.strike(-2.7,3,.32);landing=false}
   ripples.tick(remaining,wind,reduced);
   const root=hero?.root??scene.children.find(o=>o.name==='The wanderer');
   const split=bridge&&s.garden?.pont;
   mirror(pond.visible&&(split||bank(x,z)<2.4)?root:null,split,t,s.garden?.studies?.table);
   foam.tick(reduced||!pond.visible);
   if(pond.visible)sculpt();
   glaze(t,camera,pond.visible);
 }
 return {ripples,surface,tick,pond};
}

// A lily is one floating raft, including its painted edge and all of its
// petals. Sample the water across its radius, then tilt about the centre.
export function floatingLeaves(meshes,leaves,ripples){
 const parts=meshes.map(m=>{
   const a=m.geometry.attributes.position.setUsage(T.DynamicDrawUsage);
   return {a,base:a.array.slice(),out:a.array};
 });
 return (t,s,dt,reset)=>{
   const response=reset||s.reduced?1:1-exp(-11*dt);
   for(const leaf of leaves){
     const {x,z,r,start,end}=leaf;
     const dx=x-s.x,dz=z-s.z,dist=hypot(dx,dz);
     const push=s.reduced||s.bridge||leaf.anchor?0:max(0,r+.52-dist)*.72/max(.13,dist);
     const gust=leaf.anchor?0:breeze(x,z,t);
     const driftX=.087*gust+dx*push,driftZ=.037*gust+dz*push;
     leaf.u+=response*(driftX-leaf.u);leaf.v+=response*(driftZ-leaf.v);
     const u=x+leaf.u,v=z+leaf.v;
     const wave=ripples.sample(u,v);
     const pitch=(ripples.sample(u+r,v)-ripples.sample(u-r,v))/(2*r);
     const roll=(ripples.sample(u,v+r)-ripples.sample(u,v-r))/(2*r);
     leaf.y+=response*(wave-leaf.y);
     leaf.pitch+=response*(pitch+.045*gust-leaf.pitch);
     leaf.roll+=response*(roll+.03*gust-leaf.roll);
     for(let k=0;k<parts.length;k++){
       const {base,out}=parts[k];
       for(let i=start[k];i<end[k];i+=3){
         const a=base[i]-x,b=base[i+2]-z,h=base[i+1];
         out[i]=base[i]+leaf.u-h*leaf.pitch;
         out[i+1]=h+leaf.y+a*leaf.pitch+b*leaf.roll;
         out[i+2]=base[i+2]+leaf.v-h*leaf.roll;
       }
     }
   }
   for(const part of parts)part.a.needsUpdate=true;
 };
}

// One pigment stroke stays intact as the crest underneath it changes.
export function floatingMarks(mesh,ripples){
 const a=mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage),out=a.array,base=out.slice();
 return t=>{
   for(let i=0;i<out.length;i+=12){
     const x=base[i]+mesh.position.x,z=base[i+2]*mesh.scale.z+mesh.position.z;
     const y=ripples.sample(x,z),dx=1.48*y+.044*(sin(x*.5+z*2.7-t*1.35)-sin(x*.5+z*2.7));
     const tip=ripples.sample(x+base[i+6]-base[i],z+base[i+8]-base[i+2]);
     const striation=t?.14*sin(x*2.7+z*3.2+t*1.77)+.12*sin(2*t+z):0;
     const stretch=min(.32,max(-.36,(tip-y)*4+striation));
     for(let k=i;k<i+12;k+=3){
       out[k]=base[k]+dx+stretch*(base[k]-(base[i]+base[i+6])*.5);
       out[k+1]=base[k+1]+(k>=i+6?tip:y);
       out[k+2]=base[k+2]+y*.54;
     }
   }
   a.needsUpdate=true;
 };
}
