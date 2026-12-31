import {alpilles,foothills} from './alpilles.js';
import {makeFleurs} from './fleurs.js';
import {treePaint} from './arbres.js';
import {makeNightLight} from './nightlight.js';
import {makeNight} from './pastose.js';
import {makeTurf} from './turf.js';
import {waterMaterial,streamGeometry,lakeGeometry} from './nightwater.js';
import {makeStonework} from './stonework.js';
import {makeDoorsteps,dressVillage} from './doorsteps.js';
import {dressFarSites} from './farsites.js';
import {makeFoliage} from './foliage.js';
import * as T from 'three';
import {paintSoil} from './ground.js';

// Saint-Rémy, remembered in fragments. Drawing and collision use the same local metres.
export function makeValley(scene,masonry,software=false,mountains=null) {
  let seed = 620314;
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223>>>0) / 4294967296);
  const R=(a,b)=>a+(b-a)*rand(), pick=a=>a[Math.floor(rand()*a.length)];
  const {sin,cos,abs,min,max,hypot,exp,pow,PI} = Math, TAU=2*PI;
  const clamp=t=>min(1,max(0,t)), ease=t=>(t=clamp(t),t*t*(3-2*t));
  const mix=(a,b,r)=>a+(b-a)*r;
  // A separate stream lets us add oil strokes without changing any tree footprint.
  let fleck=19180330;
  const variation=()=>((fleck=Math.imul(fleck,22695477)+1>>>0) /4294967296);
  const smear=(a,b)=>a+(b-a)*variation();
  const dab=colors=>colors[Math.floor(variation()*colors.length)];
  const colliders=[], hit=(x,z,w,d)=>colliders.push({x,z,w,d});
  // The light everything near is painted in. Its lamps are lit further down.
  const night=software?null:makeNight(),turf=night&&makeTurf(night);
  const riverZ=z=>exp(-((z+35)**2)/54);
  const riverX=z=>26+riverZ(z)*5.5+1.85*sin((z+13)*.27)+1.2*sin((z+13)*.14);
  const riverW=z=>1.73+.33*cos(z*.31)+4.35*riverZ(z);
  const bank=(x,z)=>abs(x-riverX(z))-riverW(z);
  // Four clearings anchor the walk: wheat, high sky, harbour and orchard.
  // Local tangents flatten out at each destination so doors and paths meet.
  const places=[[-79,-16,2.8],[-28,-79,15.4],[78,-41,.44],[62,49,4.2],[49,-106,13],[-68,91,7.2]];
  const abroad=(x,z)=>max(abs(x)-43,-z-43,z-25);
  const shore=z=>84+ease((abs(z+41)-7)/19)*(3.1+1.93*sin(max(-88,z)*.305)+1.2*cos(max(-88,z)*.16));
  const lake=(x,z)=>max(shore(z)-x,x-126,-z-88,z+6);
  const grain=(x,z)=>x< -54&&((x+78)**2/925+(z+16)**2/760)<1;
  let terrainSeed=75342;
  const wild=(a,b)=>a+(b-a)*((terrainSeed=Math.imul(terrainSeed,1664525)+1013904223>>>0)/4294967296);
  const sample=a=>a[Math.floor(wild(0,a.length))];
  function soil(x,z){
    const incline=10.4*ease((z+.55)/21.7)*(1-ease((x-8)/14.7));
    // A small level outcrop keeps Vincent visible from the entrance.
    const hill=mix(10.27,incline,ease((hypot(x+3,z-15)-1.52)/5.01));
    const wheat=ease((-x-23)/12);
    const plain=hill+.32+.044*sin(x*.42+z*.09)*cos(z*.6)
      +.15*ease((z-3)/10)*cos(.6*x+z*.3)
      +wheat*(.9+.68*sin(x*.25+z*.26)+.52*cos(z*.44))
      +ease((x-36)/11)*(.5+.4*cos(z*.35))
      +ease((-z-41)/29)*(3+1.9*sin(x*.22)+.73*sin(z*.51));
    const old=mix(-.22,plain,ease((bank(x,z)+1.1)/2.8));
    const distance=abroad(x,z);
    if(distance<=0)return old;
    const wind=sin(x*.108+z*.064)+.88*cos(z*.157-x*.043)+.38*sin(x*.31)*sin(z*.22);
    const summit=ease((-z-43)/47);
    const ridge=ease((z-25)/35);
    const field=1.92+1.03*wind+.9*cos(z*.16)+.4*sin(x*.29+z*.13);
    const southern=6.9+3.46*sin(x*.067+z*.062)+1.07*wind;
    const high=7.6+4.74*cos(.071*x+z*.061)+2.73*wind;
    let elevated=mix(mix(field,southern,ridge),high,summit);
    elevated=max(.34,elevated+.12*sin(x*.56-z*.46));
    const terrace=exp(-((x+28)**2+(z+79)**2)/701);
    elevated=mix(elevated,15.4,terrace);
    for(const [tx,tz,level] of places){
      const d=(tx-x)**2+(tz-z)**2;
      const inner=tx===-28||tx===49?11:7.35;
      if(d<625)elevated=mix(level,elevated,ease((Math.sqrt(d)-inner)/(25-inner)));
    }
    // A flat shelf runs along the far bank for the waterfront buildings.
    if(x>53&&z<18&&z>-119){
      const side=lake(x,z);
      const sand=.36+.065*sin(x*.25+z*.6);
      const damp=5+20*ease((-z-54)/35)+4*ease((z+22)/18);
      const mixShore=ease((side-1.08)/damp);
      elevated=mix(mix(-.27,sand,ease((side+.88)/1.9)),elevated,mixShore);
      if(x<83&&abs(z+41)<6)elevated=mix(.44,elevated,max(ease((abs(z+41)-4)/2),ease((79-x)/6)));
    }
    // Do not allow the old river cut to run through a dry hillside.
    const blend=ease(distance/26);
    const rolling=mix(old,elevated,max(blend,ease((x-64)/6)));

    const orchard=(x-62)**2+(z-49)**2;
    return orchard<256?mix(4.2,rolling,ease((Math.sqrt(orchard)-8)/8)):rolling;
  }
  // The stones along the shore stop a walker without obstructing the pier.
  // Narrow low barriers are ignored by the camera.
  for(let z=-88;z< -6;z+=2){
    const edge=z===-42?89.5:min(shore(z),shore(z+1),shore(z+2))-.094;
    colliders.push({x:(edge+116)*.5,z:z+1,w:116-edge,d:2,low:true});
  }
  let built=false;
  function bridge(x){return .505+.80*(1-cos((x-20)*PI/6))*.5}
  function height(x,z){
    if(x>=81.7&&x<=89.5&&abs(z+41)<=1)return .52;
    return (built&&abs(z+13)<2.06 && x>=20 && x<=32)?bridge(x):soil(x,z);
  }
  function canvas(n) {
    const c=document.createElement('canvas'); c.width=c.height=n;return c.getContext('2d',{alpha:false});
  }
  function texture(ctx,repeat=false){
    const t=new T.CanvasTexture(ctx.canvas);
    t.colorSpace=T.SRGBColorSpace;
    if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
    t.anisotropy=4; return t;
  }
  // Directions of the broken marks in the plaster differ from those in the ground.
  function bristles(ripple=false){
    // Carry a shadowed edge and ridges of drying oil along each brush stroke.
    const k=canvas(512); k.lineCap='round';
    k.fillStyle=ripple?'#204f91':'#d5d9de';k.fillRect(0,0,512,512);
    for(let i=0;i<1230;i++){
      const x=R(-58,256)*2, y=R(-18,269)*2, w=R(5,57)*2, dy=R(-.19,.2)*w;
      const colour=ripple?pick(['#161f66','#368eaa','#60a6b0','#7299b3','#244687','#6b825d','#142968','#75acc7']):pick(['#faf8df','#8e91ab','#87869b','#717ba2','#fffde8','#dbeef2','#ffffff']);
      const r=R(.42,6)*2, strength=R(.15,.55)+.15, curve=R(-4,4)*2;
      function stripe(t,ww,c,alpha){
        k.strokeStyle=c;k.lineWidth=ww;k.globalAlpha=alpha;
        k.beginPath(); k.moveTo(x,y+t); k.quadraticCurveTo(x+w*.6,y+curve+dy+t,x+w,y+dy+t); k.stroke();
      }
      stripe(.19*r,r,'#0d1747',.36);
      stripe(0,r,colour,strength);
      stripe(-.32*r,.9,ripple?'#d8db86':'#fffde8',ripple?.47:.78);
      stripe(-.12*r,.55,'#ffffff',.42);
      stripe(.09*r,.86,'#131d45',.26);
    }
    return texture(k,true);
  }
  const pigment=bristles(), current=bristles(true);
  scene.fog=new T.FogExp2(0x38528a,.0071);
  scene.add(new T.HemisphereLight(0xffefd7,0x8996be,1.66));
  const moon=new T.DirectionalLight(0xc9e3ff,1.82);moon.position.set(13,27,-14);scene.add(moon);
  const west=new T.DirectionalLight(0xffc284,.74);west.position.set(-23,12,25);scene.add(west);

  // A small library of loaded-brush swatches. The highlights follow the
  // same trajectory as their parent dab, even where it curls in on itself.
  // Keep the seed local so editing a swatch cannot move anything in town.
  let impasto=18353;
  const oilRand=(a,b)=>a+(b-a)*((impasto=Math.imul(impasto,1664525)+1013904223>>>0)/4294967296);
  const oilPick=a=>a[Math.floor(oilRand(0,a.length))];
  function dragBrush(ctx,x,y,X,Y,u,v,d,color,k=1){
    const len=hypot(X-x,Y-y)||1,nx=d*(Y-y)/len,ny=-d*(X-x)/len;
    function trace(h,w,c,alpha){
      ctx.beginPath();ctx.moveTo(x+nx*h,y+ny*h);
      ctx.quadraticCurveTo(u+nx*h,v+ny*h,X+nx*h*.86,Y+ny*h*.86);
      ctx.strokeStyle=c;ctx.globalAlpha=k*alpha;ctx.lineWidth=w*d;ctx.stroke()
    }
    trace(-.14,1.08,'#05071c',.76);trace(0,1,color,.96);
    trace(.32,.13,'#fff6bb',.27);trace(.04,.068,'#ced4da',.21);
    trace(-.28,.071,'#040c24',.48);
  }
  function swatch(needle=false){
    const c=canvas(512);
    c.fillStyle=needle?'#0c1419':'#0a1a31';c.fillRect(0,0,512,512);
    c.lineCap='round';
    const hues=needle?['#1b281d','#191917','#493627','#263033','#123329','#132529','#35423a','#232124','#12151f']:
      ['#1a356c','#0c192a','#234282','#5976ab','#283454','#31516d','#233362','#545d3c','#365683','#3f6063','#425876'];
    for(let i=0;i<910;i++){
      const x=oilRand(-9,522),y=oilRand(0,630),a=2*Math.PI*x/256;
      const len=oilRand(21,needle?173:114),d=oilRand(5,needle?17:24);
      const dx=needle?12*sin(a+y*.032):16*sin(a*.5+y*.021)-28;
      const bend=needle?14*sin(a+y*.025):sin(y*.018+x*.008)*13+27;
      const tone=oilPick(hues);
      dragBrush(c,x,y,x+dx,y-len,x+bend,y-len*.39,d,tone);
      if(x<85||x>427){
        let X=x<85?x+512:x-512;
        dragBrush(c,X,y,X+dx,y-len,X+bend,y-len*.39,d,tone)
      }
    }
    return texture(c,true);
  }
  // The valley is a handful of indexed batches. No per-house or per-leaf draw calls.
  const colours=new Map();
  function tone(c){
    if(c.isColor)return c;
    let v=colours.get(c);if(!v){v=new T.Color(c);colours.set(c,v)}return v;
  }
  const scale=(c,k)=>tone(c).clone().multiplyScalar(k);
  const tint=(a,b,k)=>tone(a).clone().lerp(tone(b),k);
  class Batch {
    constructor(map=null,options={}){
      this.map=map; this.opt=options; this.v=[]; this.rgb=[]; this.uv=[]; this.ids=[];
    }
    pt(p,color,u,v){
      this.v.push(p[0],p[1],p[2]);
      let c=tone(color); this.rgb.push(c.r,c.g,c.b);if(this.map)this.uv.push(u,v);
    }
    quad(a,b,c,d,colour,u=1,v=1,top=colour,off=0){
      const o=this.v.length/3;
      this.pt(a,colour,off,0);this.pt(b,colour,u+off,0);this.pt(c,top,u+off,v);this.pt(d,top,off,v);
      this.ids.push(o,o+1,o+2,o,o+2,o+3);
    }
    tri(a,b,c,colour,top=colour){
      let o=this.v.length/3;this.pt(a,colour,0,0);this.pt(b,colour,1,0);this.pt(c,top,.5,1);this.ids.push(o,o+1,o+2);
    }
    tail(){
      const start=this.v.length/3,first=this.ids.length;
      return name=>{
        const out=new Batch(this.map,this.opt);
        out.v=this.v.splice(3*start);out.rgb=this.rgb.splice(3*start);
        out.uv=this.uv.splice(2*start);out.ids=this.ids.splice(first).map(i=>i-start);
        return out.finish(name)
      }
    }
    finish(name){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(this.v,3));g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3));
      if(this.map)g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
      g.setIndex(this.ids);
      let obj=new T.Mesh(g,new T.MeshBasicMaterial({map:this.map,vertexColors:true,side:T.DoubleSide,...this.opt}));
      obj.name=name;scene.add(obj);
      this.ids=this.v=this.uv=this.rgb=null;return obj;
    }
  }
  const paint=new Batch(pigment), ink=new Batch(), water=new Batch(current);
  // Split the largest batches into spatial tiles once. Both the WebGL and
  // WebAssembly renderers can then omit whole streets outside the camera.
  const tilesInScene=[],frustum=new T.Frustum(),clip=new T.Matrix4();
  function tile(mesh,cell,reach=Infinity){
    const geometry=mesh.geometry,attrs=geometry.attributes,pos=attrs.position.array;
    const ids=geometry.index.array,tiles=new Map();
    for(let i=0;i<ids.length;){
      const first=ids[i],x=Math.floor(pos[first*3]/cell+.5),z=Math.floor(pos[first*3+2]/cell+.5);
      const key=x*1024+z;
      let part=tiles.get(key);
      if(!part){part={size:0,faces:[]};tiles.set(key,part)}
      // Batch.tri and Batch.quad own their vertices, so cuts never split a face.
      const count=ids[i+3]===first?4:3;
      part.faces.push(first,count);part.size+=count;i+=count===4?6:3;
    }
    for(const {faces,size} of tiles.values()){
      const g=new T.BufferGeometry(),indices=[];
      for(const [name,attr] of Object.entries(attrs)){
        const d=attr.itemSize,packed=new Float32Array(size*d),a=attr.array;
        for(let i=0,p=0;i<faces.length;i+=2){
          const first=faces[i]*d,n=faces[i+1]*d;
          for(let k=0;k<n;k++)packed[p++]=a[first+k];
        }
        g.setAttribute(name,new T.BufferAttribute(packed,d));
      }
      for(let j=1,k=0;j<faces.length;j+=2){
        indices.push(k,k+1,k+2);
        if(faces[j]===4)indices.push(k,k+2,k+3);
        k+=faces[j];
      }
      g.setIndex(indices);g.computeBoundingBox();
      if(attrs.canopy)g.boundingBox.expandByScalar(1.3);
      const part=new T.Mesh(g,mesh.material);
      part.name=mesh.name;part.matrixAutoUpdate=false;part.frustumCulled=false;
      part.userData.reach=reach;scene.add(part);tilesInScene.push(part);
    }
    scene.remove(mesh);
    geometry.dispose();
  }
  const plus=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
  function rect(x,y,z,w,h,d,c,turn=0,B=paint){
    const dx=.5*w*cos(turn),dz=-.5*w*sin(turn),ex=.5*d*sin(turn),ez=.5*d*cos(turn);
    const b=[[x-dx+ex,y,z-dz+ez],[x+dx+ex,y,z+dz+ez],[x+dx-ex,y,z+dz-ez],[x-dx-ex,y,z-dz-ez]];
    const a=b.map(p=>plus(p,0,h,0));
    const k=[1,.72,.56,.82];
    for(let i=0;i<4;i++){let j=(i+1)%4; B.quad(b[i],b[j],a[j],a[i],scale(c,k[i]),max(.14,(i%2?d:w)*.45),max(.2,h*.54))}
    B.quad(a[0],a[1],a[2],a[3],scale(c,1.39),w*.52,d*.5);
  }
  function stick(a,b,r,c,view=[0,0,1],end=r,B=ink){
    let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    let u=y*view[2]-z*view[1],v=z*view[0]-x*view[2],w=x*view[1]-y*view[0];
    const d=hypot(u,v,w)||1; u/=d;v/=d;w/=d;
    B.quad(plus(a,-r*u,-r*v,-r*w),plus(a,r*u,r*v,r*w),plus(b,end*u,end*v,end*w),plus(b,-end*u,-end*v,-end*w),c);
  }

  // A single painted ground atlas. Every path, wall shadow, furrow and pool of lamplight shares this projection.
  const C=canvas(2816), X0=-136, Z0=-146, size=272, s=C.canvas.width/size;
  C.setTransform(s,0,0,s,-s*X0,-s*Z0); C.fillStyle='#1a3457';C.fillRect(X0,Z0,size,size);
  C.lineCap='round';C.lineJoin='round';
  function stroke(x,z,dx,dz,w,c){
    const bend=.18*sin(x+z*.8)+.09;
    C.strokeStyle=c;C.lineWidth=w;C.beginPath();C.moveTo(x,z);C.quadraticCurveTo(x+dx*.5-dz*bend,z+dz*.5+dx*bend,x+dx,z+dz);C.stroke();
    if(w>.13&&abs(x)<54&&z<30&&z>-54) {
      let h=w*.26/hypot(dx,dz);
      C.beginPath();C.moveTo(x+dz*h,z-dx*h);C.quadraticCurveTo(x+dx*.5+dz*(h-bend),z+dz*.5-dx*(h-bend),x+dx+dz*h,z+dz-dx*h);
      C.strokeStyle=variation()<.34?'#f7ec9177':'#9cb9d475';C.lineWidth=.066;C.stroke();
    }
  }
  function patch(x,z,w,d,c,edge){
    C.save();C.translate(x,z);C.scale(w,d);
    let g=C.createRadialGradient(0,0,.03,0,0,1);g.addColorStop(0,c);g.addColorStop(1,edge);C.fillStyle=g;C.fillRect(-1,-1,2,2);C.restore();
  }
  const shade=(x,z,w,d)=>patch(x,z,w,d,'rgba(4,11,30,.94)','rgba(4,11,29,0)');
  const light=(x,z,w,d)=>patch(x,z,w,d,'rgba(255,182,40,.77)','rgba(211,137,18,0)');
  for(let i=0;i<20500;i++){
    let x=R(-71,71),z=R(-75,65),len=R(.18,3.8);
    let phi=sin(z*.54+x*.17)*.44+cos(x*.23)*.32;
    stroke(x,z,len*cos(phi),len*sin(phi),R(.06,.68),pick(['#244793','#294b7c','#2e446d','#142448','#213957','#52624d','#62755f','#254982','#121841']));
  }
  const inField=(x,z)=>(x<-26+.13*z && z>-19 && z<14+sin(x)*1.3)||(x>34&&z>-7&&z<20);
  for(let i=0;i<15400;i++){
    const x=rand()<.72?R(-60,-23):R(33,59),z=R(-19,22);if(!inField(x,z))continue;
    let t=.5+.4*sin(z*1.25+x*.36)+.18*sin(x*1.33-z*.6)+R(-.4,.4);
    let len=R(.4,2.1);
    stroke(x,z,len,-.29*len+sin(x*.5)*.24,R(.08,.57),t>.72?pick(['#b6a646','#c2ad58','#abb65f']):t>.4?pick(['#8f8540','#929741','#779453']):pick(['#535f42','#7c8245','#646b2c']));
  }
  // In the outer hills, whole fields are drawn with a broad flat brush.
  // Each ribbon follows the local contour instead of a repeating tile.
  const belts=[
    ['#122448','#163371','#283b85','#374490','#32547c','#405d79','#243c55','#5c6154'],
    ['#35454d','#283957','#3f5c53','#51705d','#7a7a4e','#274f63','#657558','#224473'],
    ['#674d2d','#ba8f31','#e3b94c','#d4be5c','#938442','#917038','#d3ac4e','#edcb65'],
    ['#1a2450','#193466','#182852','#2f4979','#344783','#405b99','#25406f','#625b88'],
    ['#133154','#385d62','#305186','#3f7685','#719291','#92b3a5','#3e5b7f','#5b7c8b']
  ];
  for(let i=0;i<29800;i++){
    const x=wild(-141,136),z=wild(-144,124);
    if(abroad(x,z)<7)continue;
    const belt=grain(x,z)?2:z< -60?3:x>61&&z<3?4:z>32?1:0;
    const col=sin(z*.74+x*.24)+.77*sin(x*.29-z*.38)+.42*cos(x*.49+z*.38);
    const phase=sin(z*.29+x*.11)*.4+cos(x*.19)*.29+.21*sin(x*.43+z*.36);
    const len=wild(.64,5.82),a=belt===2?phase*.42-.27:phase;
    const dx=len*cos(a),dz=len*sin(a);
    const c=belts[belt][max(0,min(7,Math.floor(3.9+col*1.35+wild(-1.75,1.75))))];
    C.globalAlpha=ease((abroad(x,z)-7)/10);
    C.strokeStyle=c;C.lineWidth=wild(.27,1.72);
    const um=x+.55*dx,vm=z+dz*.6+.32*sin(x*.77+z*.39);
    C.beginPath();C.moveTo(x,z);C.quadraticCurveTo(um,vm,x+dx,z+dz);C.stroke();
    // Two strands of darker pigment follow the bristles, with reflected
    // moonlight collecting on the upper edge even on a far hill.
    if(i%2&&len>1.17){
      const offset=C.lineWidth*.37,hx=-sin(a)*offset,hz=cos(a)*offset;
      C.beginPath();C.moveTo(x+hx,z+hz);C.quadraticCurveTo(um+hx,vm+hz,x+dx+hx*.76,z+dz+hz*.76);
      C.moveTo(x+.06*dx,z+.06*dz);C.quadraticCurveTo(um,vm,x+dx,z+dz);
      C.lineWidth=.117;C.strokeStyle=belt===2?'#59221c68':'#0e144d70';C.stroke();
      C.beginPath();C.moveTo(x-hx,z-hz);C.quadraticCurveTo(um-hx,vm-hz,x+dx-hx*.67,z+dz-hz*.67);
      C.lineWidth=.136;C.strokeStyle=belt===2?'#f7cf667a':belt===1?'#afcf9277':'#83aae36e';C.stroke();
    }
  }
  C.globalAlpha=1;
  foothills(C,soil,dragBrush);
  // Spline paths form readable loops through village and orchards.
  const path=[];
  function lane(points,width){
    let a=[];
    for(let i=0;i<points.length-1;i++){
      let m=points[max(0,i-1)],p=points[i],q=points[i+1],n=points[min(points.length-1,i+2)];
      let sub=Math.ceil(hypot(q[0]-p[0],q[1]-p[1])*3);
      for(let j=0;j<sub;j++){
        const t=j/sub;
        a.push([0,1].map(k=>p[k]+.5*t*(q[k]-m[k]+t*((2*m[k]-5*p[k]+4*q[k]-n[k])+t*(3*p[k]-3*q[k]+n[k]-m[k])))));
      }
    }
    a.push(points[points.length-1]);path.push([a,width]);
  }
  lane([[0,39],[0,22],[.1,16],[2.5,10],[-.1,5],[-.7,-3],[0,-9],[3,-13],[5,-17],[5,-21.6]],3.75);
  lane([[-55,-12],[-42,-11],[-33,-12],[-24,-13.1],[-13,-11.5],[-5,-10],[3,-13],[15,-14],[24,-13],[32,-13],[39,-12],[54,-16]],3.2);
  lane([[-20,-25],[-20,-20],[-18,-14],[-20,-12]],2.3);
  lane([[-20,-21],[-12,-20],[0,-17],[7,-17.5],[18,-14]],2.26);
  lane([[1,17],[-3,15],[-7,13],[-15,7],[-24,4],[-31,-2],[-36,-5],[-36,-11],[-37,-27],[-33,-38],[-21,-36],[-6,-35],[0,-40],[13,-41],[19,-33],[19,-14]],1.89);
  lane([[-32,-11],[-31,-18],[-25,-22],[-25,-35]],1.7);
  lane([[-6,-9],[-5,-18],[-3,-24],[-3,-35]],1.81);
  lane([[15,-14],[17,-3],[13,3],[5,4],[0,6]],1.87);
  lane([[36,-12],[31,-19],[31,-26],[35,-29],[39,-29]],1.9);
  lane([[-13,-12],[-12,-4],[-7,1],[0,2]],1.84);
  const oldPaths=path.length;
  lane([[-53,-12],[-59,-12],[-66,-17],[-73,-15],[-79,-16],[-87,-21],[-97,-18],[-101,-11]],2.95);
  lane([[-36,-5],[-45,3],[-56,7],[-70,3],[-78,-4],[-79,-16]],2.15);
  lane([[-79,-16],[-76,-31],[-69,-45],[-71,-54],[-60,-63],[-50,-73],[-37,-74],[-28,-79]],2.25);
  lane([[-25,-35],[-24,-43],[-19,-51],[-20,-63],[-27,-70],[-28,-79],[-22,-89],[-8,-95]],2.52);
  lane([[-28,-79],[-18,-76],[-4,-78],[10,-71],[17,-64],[34,-68],[45,-61],[60,-63],[74,-55],[78,-41]],2.35);
  lane([[39,-29],[51,-30],[57,-37],[69,-39],[78,-41],[83,-41]],2.38);
  lane([[51,-15],[61,-19],[72,-19],[79,-27],[78,-41]],2.62);
  lane([[72,-19],[77,-6],[72,4],[73,18],[64,29],[62,40],[62,49],[54,55],[39,52],[29,57],[16,52],[4,47],[0,38]],2.58);
  lane([[17,-3],[17,9],[15,21],[14,34],[24,43],[33,41],[43,36],[56,41],[62,49]],2.35);
  lane([[0,37],[-15,45],[-34,41],[-47,48],[-68,44],[-89,31],[-96,19],[-100,7],[-101,-11]],2.25);
  lane([[-36,-4],[-32,11],[-26,22],[-28,35],[-34,41]],2.19);
  lane([[62,49],[75,55],[89,50],[95,36],[103,22],[94,11],[81,8],[72,4]],1.78);
  lane([[45,-61],[51,-73],[44,-81],[39,-95],[49,-106],[61,-104],[70,-91],[74,-55]],2.33);
  lane([[-8,-95],[6,-100],[29,-94],[39,-95]],1.78);
  lane([[-68,44],[-82,62],[-79,76],[-68,91],[-49,87],[-34,63],[-34,41]],2.4);
  lane([[-49,87],[-16,88],[4,81],[29,57]],1.69);
  const pathcells=new Set();
  for(let [a,w] of path){
    C.beginPath();for(let [x,z] of a){C.lineTo(x,z);pathcells.add(Math.floor(x*.5)+','+Math.floor(z*.5))}
    for(let [f,c] of [[1.45,'#1d334f'],[1.21,'#5a642c'],[1.1,'#141a37'],[1,'#868467'],[.93,'#484e6d']]){
      C.lineWidth=w*f;C.strokeStyle=c;C.stroke();
    }
  }
  const stone=['#1b2449','#6e7aa5','#64728b','#303982','#587e9f','#96935c','#283a6d','#ada870'];
  for(const [a,w] of path.slice(oldPaths))for(let i=1;i<a.length;i++){
    const [x,z]=a[i],t=Math.atan2(z-a[i-1][1],x-a[i-1][0]);
    for(let j=0;j<4;j++){
      const d=wild(-.59,.59)*w,l=wild(.32,1.29),k=x+sin(t)*d,h=z-cos(t)*d;
      const paint=abs(d)>.5*w?sample(['#7d7a4d','#0d1632','#234069']):sample(stone);
      C.beginPath();C.moveTo(k,h);C.strokeStyle=paint;C.lineWidth=wild(.15,.43);
      C.quadraticCurveTo(k+.52*l*cos(t+.13),h+.52*l*sin(t-.13),k+l*cos(t),h+l*sin(t));C.stroke()
    }
  }
  for(const [a,w] of path.slice(0,oldPaths))for(let i=1;i<a.length;i++){
    let [x,z]=a[i],dx=x-a[i-1][0],dz=z-a[i-1][1];
    let ang=Math.atan2(dz,dx);
    for(let j=0;j<9;j++){
      let off=R(-.62,.62)*w, len=R(.18,1.33);
      let k=x+off*sin(ang),l=z-off*cos(ang);
      stroke(k,l,len*cos(ang),len*sin(ang),R(.08,.27),pick(stone));
    }
  }
  for(const [x,z,r] of [[-5,-12,4.2],[4,-16,5.25],[-20,-22,2.9],[0,17,4.55],[-36,-5,2.7]]){
    C.fillStyle='#202e55';C.beginPath();C.arc(x,z,r,0,TAU);C.fill();
    for(let d=.21;d<r;d+=.3)for(let t=R(0,.35);t<TAU;){
      const end=t+R(.27,.65)/d;
      C.lineWidth=R(.18,.28);C.strokeStyle=pick(stone);C.beginPath();C.arc(x,z,d,t,end-.035/d);C.stroke();t=end;
    }
  }
  // A directional family of shorter square-ended dabs over the earlier underpainting.
  C.lineCap='butt';
  for(let i=0;i<8800;i++){
    const x=smear(-51,50),z=smear(-49,31);
    const field=inField(x,z);
    if(pathcells.has(Math.floor(x*.5)+','+Math.floor(z*.5)))continue;
    let a=sin(.2*x+.35*z)*.6+.17*cos(.6*x+z*.13)+.18*sin(z*.94);
    const len=smear(.18,2.52),dx=len*cos(a),dz=len*sin(a);
    const c=field?dab(['#1a2a3a','#536039','#839040','#d4bf69','#d2c671']):dab(['#101c41','#1e3076','#1f325b','#566a3e','#879048','#7c92a8','#386277']);
    stroke(x,z,dx,dz,smear(.06,.23),c);
  }
  C.lineCap='round';
  alpilles(scene,mountains);
  // Preserve the v0.6 layout of homes, lights, roads and colliders. Their
  // random streams previously continued from the last stroke of the hills.
  seed=2381666647;fleck=1843072570;
  // Light bleeds and drifting chimney curls share low-resolution radial sprites.
  const blob=document.createElement('canvas');blob.width=blob.height=64;
  {
    const k=blob.getContext('2d'),g=k.createRadialGradient(32,32,1,32,32,32);
    g.addColorStop(0,'rgba(255,255,255,.92)');g.addColorStop(.24,'rgba(255,255,255,.41)');g.addColorStop(.57,'rgba(255,255,255,.1)');g.addColorStop(1,'rgba(255,255,255,0)');
    k.fillStyle=g;k.fillRect(0,0,64,64);
  }
  const glowTex=new T.CanvasTexture(blob);
  // Whatever glows at night, and how much. In the morning it hardly does.
  const glows=[];
  function motes(coords,color,size,opacity,add=true){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    const o=new T.Points(g,new T.PointsMaterial({color,map:glowTex,transparent:true,opacity,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,size,sizeAttenuation:true}));
    o.frustumCulled=false;scene.add(o);if(add)glows.push([o.material,opacity]);return g.attributes.position;
  }
  const golden=[],smokepipes=[],residents=new Batch(),gestures=[];
  // Broad strokes over a small, breath-like arc. The moving piece is cut to
  // fit the painted pane. A passer-by bows over a table, then looks up.
  function resident(F,u,v,w,h){
    const first=residents.v.length;
    const leans=oilRand(-.081,.11),left=oilRand(0,1)<.45?-1:1;
    const centre=[u+leans*w,v+.01],phase=oilRand(0,TAU);
    const size=oilRand(.79,1.22),shoulders=oilRand(.72,1.14);
    const p=(a,b,depth=.071)=>F(centre[0]+left*a*w*shoulders,centre[1]+b*h*size,depth);
    const c=oilPick([0x52321f,0x3e2732,0x592c16,0x39404a]);
    residents.quad(p(-.213,0),p(.251,0),p(.214,.209),p(-.208,.24),c);
    residents.quad(p(-.208,.233),p(.214,.205),p(.072,.317),p(-.084,.311),c);
    residents.quad(p(-.063,.28),p(.066,.28),p(.069,.361),p(-.067,.36),c);
    residents.quad(p(-.102,.337),p(.021,.321),p(.095,.41),p(-.114,.43),c);
    residents.quad(p(-.114,.429),p(.095,.408),p(.077,.498),p(-.081,.51),c);
    residents.quad(p(-.081,.509),p(.077,.497),p(.027,.536),p(-.04,.537),c);
    residents.tri(p(.064,.418),p(.129,.396),p(.06,.388),c);
    residents.quad(p(-.206,.207),p(-.125,.24),p(-.057,.011),p(-.163,.006),scale(c,1.52));
    // Small profiles built of slivers of light between the dark shape
    // and the glazing bars. Keep the warm rim against the window.
    const kind=Math.floor(phase*5)%4,cap=[0x7d4234,0x2a364d,0x805739,0x8e3231][kind];
    const scarf=[0x516575,0x92371b,0x3e5243,0x704055][kind];
    const col=[0xca6544,0xd99050,0x9c5b41,0xf5a752][kind];
    function line(x,y,a,b,w,hue,off=.0007){
      const k=w/(hypot(a-x,b-y)||1),dx=(y-b)*k,dy=(a-x)*k;
      const pt=(s,t)=>p(s,t,.071+off);
      residents.quad(pt(x-dx,y-dy),pt(x+dx,y+dy),pt(a+.32*dx,b+.32*dy),pt(a-.32*dx,b-.32*dy),hue,1,1,scale(hue,1.52))
    }
    for(let i=0;i<8;i++){
      const z=(i-4)*.044;
      line(z*.42,.277,z,.014,.026,i%3?scarf:scale(c,.64));
      line(z*.48,.241,z*1.14,.085,.0073,i%2?0xc87436:0x978660,.0012);
    }
    line(-.091,.284,.078,.256,.025,cap,.0016);
    line(-.082,.302,.109,.254,.008,0xffc460,.0019);
    line(.092,.309,.225,.153,.009,0xffce65,.0023);
    line(.033,.331,.089,.419,.042,col,.0018);
    line(.091,.394,.033,.357,.019,0x713421,.002);
    line(.058,.413,.116,.398,.018,0xffb255,.0024);
    line(.018,.403,.081,.423,.013,0x141935,.0027);
    line(.067,.397,.077,.397,.006,0xffcf6e,.0028);
    line(-.094,.471,.061,.41,.057,cap,.0019);
    for(let i=0;i<5;i++){
      const y=.42+i*.021;
      line(-.11+.007*i,y,.078,y-.024,.008,i%2?0xb36436:0x3b242d,.0023);
    }
    if(kind===1||kind===2){
      line(-.157,.454,.186,.466,.024,0xc5813b,.0028);
      line(-.128,.48,.166,.478,.009,0xffcc66,.0032);
    }else{
      line(-.106,.478,-.13,.321,.042,cap,.0028);
      line(-.119,.451,-.16,.366,.015,0xdb7d37,.0031);
    }
    // A hand, the dog-eared leaves of a book, a steaming cup or the
    // last flower of the day. Keep each small gesture behind the glass.
    const hand=residents.v.length;
    const edge=0xffd26f;
    if(kind===0){
      line(-.126,.223,-.041,.083,.061,cap,.003);
      line(-.047,.096,.163,.164,.045,scarf,.0032);
      line(.10,.147,.165,.161,.021,col,.0036);
      line(.062,.202,.176,.172,.037,0x743121,.0037);
      line(.163,.17,.262,.212,.031,0x763529,.0037);
      line(.059,.214,.167,.179,.017,edge,.0039);
      line(.174,.182,.249,.215,.012,edge,.0039);
    }else if(kind===1){
      line(.122,.196,.169,.251,.061,cap,.003);
      line(.173,.252,.148,.313,.033,col,.0033);
      line(.09,.351,.173,.35,.037,0x314155,.0036);
      line(.098,.365,.184,.366,.009,edge,.0037);
      line(.119,.349,.163,.324,.026,0x284463,.0038);
      line(.171,.389,.15,.451,.007,0xffe6a3,.0036);
    }else if(kind===2){
      line(.165,.173,.233,.097,.046,scarf,.0031);
      line(.225,.101,.224,.251,.027,cap,.0033);
      line(.227,.23,.177,.339,.022,col,.0034);
      line(.168,.313,.127,.37,.017,col,.0037);
      line(.203,.284,.162,.369,.007,edge,.0039);
    }else{
      line(.161,.134,.224,.272,.042,cap,.003);
      line(.229,.179,.21,.376,.01,0x535535,.0031);
      line(.21,.341,.144,.358,.022,0x70783e,.0032);
      line(.159,.233,.227,.268,.033,col,.0034);
      for(let j=0;j<7;j++){
        const a=TAU*j/7;
        line(.21,.4,.21+.053*sin(a),.40+.066*cos(a),.023,j%2?edge:0xe2621f,.0035)
      }
      line(.21,.41,.209,.381,.021,0x74321a,.0038);
    }
    const a=F(u,v,.07),b=F(u+w*.119*left,v-.09,.07);
    const wrist=F(u+.014*w*left,v+.031*h,.07);
    gestures.push({first,hand,last:residents.v.length,phase,dir:b.map((e,i)=>e-a[i]),lift:wrist.map((e,i)=>e-a[i])});
  }
  function evening(){
    const homes=residents.finish('Those awake'),pos=homes.geometry.attributes.position,rest=pos.array.slice();
    homes.frustumCulled=false;
    // A transform in the house plane keeps the silhouettes behind the muntins.
    const ms=gestures.map(g=>{
      const y=rest[g.first+1];
      let height=.01;
      for(let i=g.first+1;i<g.last;i+=3)height=max(height,rest[i]-y);
      return {...g,y,height}
    });
    return t=>{
      for(const {first,hand,last,phase,dir,lift,y,height} of ms){
        const q=.43*sin(phase+t*.73)+.21*cos(t*.91+phase*2)+.35;
        const carry=.64*sin(t*.99+phase*2)-.24*q;
        for(let i=first;i<last;i+=3){
          const rise=i<hand?0:carry;
          const s=q*clamp((rest[i+1]-y)/height);
          pos.array[i]=rest[i]+s*dir[0]+rise*lift[0];
          pos.array[i+1]=rest[i+1]+s*dir[1]+rise*lift[1];
          pos.array[i+2]=rest[i+2]+s*dir[2]+rise*lift[2];
        }
      }
      pos.needsUpdate=true
    }
  }
  // A single painted atlas. Each cell has its own direction field, curving
  // around a light, descending a roof or following the lintel of a door.
  // Place the strokes in the plane of the architecture, before the final
  // shear. Batch everything together, including the thin ridges of paint.
  const oils=new Batch(masonry||pigment),crests=new Batch(oils.map);
  let brickSeed=1901;
  const jitter=(a,b)=>a+(b-a)*((brickSeed=Math.imul(brickSeed,1664525)+1013904223>>>0)/4294967296);
  function oilQuad(id,a,b,c,d,lo,hi=lo,x=0,y=0,X=1,Y=1,flip=false,batch=oils){
    const first=batch.v.length/3,ux=id%3,vy=2-Math.floor(id/3);
    const u=q=>(ux+.007+.986*(flip?1-q:q))/3,v=q=>(vy+.007+.986*q)/3;
    batch.pt(a,lo,u(x),v(y));batch.pt(b,lo,u(X),v(y));
    batch.pt(c,hi,u(X),v(Y));batch.pt(d,hi,u(x),v(Y));
    batch.ids.push(first,first+1,first+2,first,first+2,first+3)
  }
  // With a graphics card every one of these marks is a real touch, that takes
  // the light of the lamp outside. warp: how the house it belongs to leans.
  const hands=night&&makeStonework(night,{height:soil,turf});let warp=null;
  const facing=(F,u,v,l)=>{const a=F(u,v,l),b=F(u,v,l+.1),n=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=hypot(...n)||1;return n.map(e=>e/q)};
  function loaded(F,u,v,du,dv,r,l,c,bend=0,steps=4){
    const k=r/(hypot(du,dv)||1),dx=-dv*k,dy=du*k;
    const P=(f,b,t)=>F(u+du*f+dx*b,v+dv*f+dy*b,l+t);
    const X=jitter(0,.35),Y=jitter(.08,.81),W=jitter(.17,.61),H=min(.11,r*.86);
    if(hands){
      for(let i=0;i<=steps;i++)jitter(0,1);
      const n=min(6,max(4,steps+1)),path=Array.from({length:n},(_,i)=>{const f=i/(n-1),p=P(f,4*f*(1-f)*bend,-l*.45);return warp?warp(p):p});
      hands.mark(path,facing(F,u+du*.5,v+dv*.5,l),r*.56,scale(c,1.26));return;
    }
    const depth=min(r*.18,.015);
    // Simplify narrow strokes and software meshes to a single face.
    // The relief still follows the same path and consumes the same seed.
    let a,b,d;
    for(let i=0;i<=steps;i++){
      const f=i/steps,z=.42*sin(PI*f)+.33+jitter(-.11,.12),q=4*f*(1-f)*bend;
      const A=P(f,q-.65*z,0),B=P(f,q+.21*z,depth*z),D=P(f,q+.50*z,.001);
      if(i){
        const off=X+W*(f-1/steps);
        const ridge=r>.085&&!software;
        oilQuad(6,a,A,ridge?B:D,ridge?b:d,scale(c,.73),scale(c,1.66),off,Y,X+W*f,Y+H,false,crests);
        if(ridge)oilQuad(6,b,B,D,d,scale(c,2.38),c,off,Y+H,X+W*f,Y+H*1.35,false,crests);
      }
      a=A;b=B;d=D;
    }
  }
  function bay(F,u,v,width,h,style,clay,side){
    const lit=style===1||style===2||style===5;
    const shade=[1,.72,.69,.95][side];
    const left=u-width/2,foot=v||-.25;
    const high=min(h,v+2.28+(v+2.94>h?.55:0)),height=high-foot;
    // Warp the middle of the stroke around each pane and anchor the
    // corners, so adjacent patches still fit after the wall is tilted.
    const warp=jitter(-.12,.13),phase=jitter(-.18,.18),flip=jitter(0,1)<.47;
    const P=(s,t)=>F(left+width*s+warp*sin(PI*s)*sin(TAU*t),foot+height*t+phase*sin(s*TAU)*sin(t*PI),.009);
    // Ochre buildings retain their warm limewash, even in the blue shadow.
    const earth=clay===0xbb935c||clay===0x83684f;
    const pigment=tint(0xffffff,clay,.54).multiplyScalar(shade*(lit?1:1.13));
    if(earth)pigment.multiply(new T.Color().setRGB(1.71,1.08,.61));
    else if(clay===0x54818c)pigment.multiply(new T.Color().setRGB(.76,1.23,.94));
    else if(clay===0x6b71a3)pigment.multiply(new T.Color().setRGB(1.17,.82,1.19));
    const ny=5,nx=3;
    const factors=[.43,.66,.97,1.06,1.03,.86];
    for(let j=0;j<ny;j++){
      const y=j/ny,Y=(j+1)/ny;
      const lo=scale(pigment,v&&j<2?.92:factors[j]),hi=scale(pigment,v&&!j?.98:factors[j+1]);
      for(let i=0;i<nx;i++){
        const x=i/nx,X=(i+1)/nx;
        oilQuad(style,P(x,y),P(X,y),P(X,Y),P(x,Y),lo,hi,x,y,X,Y,flip)
      }
    }
    const strokes=lit?[0xae7635,0xf2da90,0xf6c244,0x5987be,0xac9f66]:[0x8496b9,0x31416b,0x1b2b65,0x628dc5,0x73684e];
    for(let i=0;i<6;i++){
      const top=(i&1)?v+jitter(2.07,2.29):v+jitter(.33,.56);
      const n=jitter(-.43,.18)*width,dist=min(width*.46-n,jitter(.38,1.17));
      if(style!==4||abs(n)>.57)loaded(F,u+n,top,dist,jitter(-.105,.135),jitter(.057,.12),.024+i*.0016,strokes[Math.floor(jitter(0,5))],jitter(-.95,.94),3);
    }
  }
  const panes=[0xf1df51,0xffd347,0xcba522,0xffef89,0xe79923,0xcfb339];
  const shutters=[0x213241,0x325269,0x384556,0x163a43,0x334a4c,0x165555];
  const tiles=[0x293d81,0x50464d,0x733727,0x374b7a,0x69634d,0x141d3c];
  const plaster=[0x5e759e,0x7183ae,0x83684f,0x6b71a3,0x54818c,0x3e5393,0x7d848a,0x939698];
  const dark=0x0d1327;
  // Little changes of pitch keep the gables aligned with their windows, even
  // where tall houses lean in towards the street. Paint is stored in world space.
  function crooked(x,y,z,lean,height,slant){
    const first=paint.v.length,oilStart=oils.v.length,crestStart=crests.v.length,second=ink.v.length,blobs=golden.length,shadows=residents.v.length,flues=smokepipes.length;
    warp=p=>{const dx=p[0]-x,dy=p[1]-y,dz=p[2]-z;return [p[0]+dy*lean,y+dy*height+slant*dx+dz*lean*.32,p[2]-dy*lean*.35]};
    return ()=>{
      warp=null;
      for(let i=flues;i<smokepipes.length;i++){
        const p=smokepipes[i],dx=p[0]-x,dy=p[1]-y,dz=p[2]-z;
        p[0]+=dy*lean;
        p[1]=y+dy*height+slant*dx+dz*lean*.32;
        p[2]-=dy*lean*.35;
      }
      for(const [a,i] of [[paint.v,first],[oils.v,oilStart],[crests.v,crestStart],[ink.v,second],[golden,blobs],[residents.v,shadows]]){
        for(let j=i;j<a.length;j+=3){
          let dx=a[j]-x,dy=a[j+1]-y,dz=a[j+2]-z;
          a[j]+=dy*lean;
          a[j+1]=y+dy*height+slant*dx+dz*lean*.32;
          a[j+2]-=dy*lean*.35;
        }
      }
    };
  }
  // Flat-ended broken marks with two bristle tracks on the raised edge.
  function sweep(F,u,v,du,dv,r,l,c,normal){
    const n=hypot(du,dv)||1,ox=-dv/n,oy=du/n;
    const P=(f,w,t=0)=>F(u+f*du+r*ox*w,v+f*dv+r*oy*w,l+t);
    if(hands){const path=[0,.33,.67,1].map((f,i)=>{const p=P(f,[-.10,.04,.05,-.02][i],-l*.35);return warp?warp(p):p});hands.mark(path,facing(F,u+du*.5,v+dv*.5,l),r*.50,scale(c,.95));return}
    ink.quad(P(0,.3),P(.96,.5),P(1,-.13),P(.1,-.56),c,1,1,scale(c,.83));
    ink.quad(P(.05,.4,.004),P(.69,.46,.004),P(.96,.39,.004),P(.18,.22,.004),scale(c,1.81));
  }
  // Four local elevations, each turned outwards. A blush of orange on the masonry fades into the blue light.
  function wall(x,y,z,axis){
    const sx=[1,0,-1,0][axis],sz=[0,-1,0,1][axis];
    return (u,v,t=0)=>[x+sx*u-sz*t,y+v,z+sz*u+sx*t];
  }
  function panel(F,u,v,w,h,l,c,B=ink,ct=c){
    B.quad(F(u-w/2,v,l),F(u+w/2,v,l),F(u+w/2,v+h,l),F(u-w/2,v+h,l),c,.6,.79,ct);
    // Bars and boards have been painted by hand as well.
    if(hands&&max(w,h)>.35&&min(w,h)<.13){const up=h>w,N=facing(F,u,v,l),path=[0,1,2,3].map(k=>{const p=up?F(u,v+h*k/3,l+.004):F(u-w/2+w*k/3,v+h/2,l+.004);return warp?warp(p):p});hands.mark(path,N,min(w,h)*.62,scale(c,1.5))}
  }
  // Oil caught in the grooves of the mortar, built from short lines
  // placed along the direction of the reflected pool of lamplight.
  function spill(x,z,nx,nz,width,reach,bright=false){
    for(let i=0;i<42;i++){
      const d=oilRand(.04,.96),off=oilRand(-.53,.53)*(d*.58+.46);
      const shade=bright?['#f5cb4e','#ffde76','#e99836','#fffaaf']:['#eca234','#d4993f','#ffd75b','#c37c39'];
      const a=x+nx*d*reach+nz*off*width,b=z+nz*d*reach-nx*off*width;
      const len=oilRand(.11,.7),stroke=oilRand(.047,.16);
      dragBrush(C,a,b,a+nx*len,b+nz*len,a+nx*len*.58+nz*.09,b+nz*len*.58-nx*.09,stroke,oilPick(shade),(.79-d*.61)*(.87-abs(off)));
    }
    C.globalAlpha=1;
  }
  function windowAt(F,u,v,w,h,sh,lamp,special,hinged){
    // One opening carries its own moving shutters in objects.js. Consume
    // the same layout decisions but omit static glazing and its light.
    const streams=hinged?[golden,gestures,...[paint,ink,oils,crests,residents].flatMap(b=>[b.v,b.uv,b.rgb,b.ids])]:null;
    const cut=streams?.map(a=>a.length);
    const gold=special?0xffffa4:pick(panes);
    if(!special){
      const f=F,s=smear(-.07,.07),d=smear(-.09,.09);
      F=(x,y,t)=>f(x+(y-v)*s,y+(x-u)*d,t);
      v+=smear(-.09,.09);
      h*=smear(.86,1.075);
    }
    panel(F,u,v-.105,w+.29,h+.21,.022,lamp?0x928048:0x151b38);
    for(let i of [-1,1]){
      const X=u+i*(w*.5+.047);
      ink.quad(F(X,v-.07,.023),F(X,v-.07,.119),F(X,v+h+.044,.119),F(X,v+h+.044,.023),lamp?0xb5723b:0x31416a);
      sweep(F,X,v-.055,oilRand(-.018,.021),h+.104,.062,.119,lamp?0x563732:dark);
    }
    ink.quad(F(u-w*.65,v-.055,.051),F(u+w*.65,v-.055,.051),F(u+w*.65,v-.055,.16),F(u-w*.65,v-.055,.16),lamp?0xf9cb72:0x576398);
    panel(F,u,v-.066,w+.18,h+.16,.036,0x0c1124);
    const x0=u-w/2,x1=u+w/2;
    oilQuad(lamp?8:7,F(x0,v,.047),F(x1,v,.047),F(x1,v+h,.047),F(x0,v+h,.047),
       lamp?tint(0xffba57,gold,.42):0x6d76a2,lamp?scale(tint(gold,0xffffff,.48),1.55):0xbcc9da);
    for(let i of [-1,1]){
      const side=u+i*(w*.72+.07);
      panel(F,side,v-.016,w*.36,h+.05,.06,dark);
      const a=side-w*.16,b=side+w*.16;
      oilQuad(7,F(a,v,.074),F(b,v,.074),F(b,v+h,.074),F(a,v+h,.074),tint(sh,0xffffff,.37),tint(sh,0xffffff,.74),.16,.19,.57,.99);
      for(let j=1;j<=3;j++)loaded(F,a,v+j*h/4,w*.29,jitter(-.02,.022),.055,.082,scale(sh,1.94),jitter(-.32,.24),1);
      loaded(F,side-w*i*.14,v+.03,.02*i,h-.02,.055,.10,lamp?0xb88646:0x6786ab,.74*i);
      loaded(F,side+w*i*.13,v+.024,.017*i,h,.072,.10,0x101b43,-.54*i);
      loaded(F,side,v+.03,.015*i,h*.67,.061,.10,lamp?0x8c7555:0x42608a,.34*i,2);
    }
    const bar=lamp?0x603c2b:0x151f2c;
    panel(F,u,v,.052,h,.076,bar);
    panel(F,u,v+h*.55,w,.045,.089,bar);
    panel(F,u,v-.13,w+.35,.09,.16,lamp?0xd39b57:0x8190a3);
    if(lamp)golden.push(...F(u,v+h*.55,.21));
    // Tiny, distinct patches of chrome yellow rather than uniformly lit glass.
    const streak=lamp?[0xf8d042,0xffdb63,0xe49727,0xffff91,0xf6e77b]:[0x1d2864,0x48507c,0x182043];
    for(let i=0;i<5;i++){
      const sh=u+w*smear(-.43,.44);
      sweep(F,sh,v+smear(.015,.17)*h,smear(-.074,.042),h*smear(.51,.89),smear(.045,.127),.054+i*.003,dab(streak));
    }
    sweep(F,u-w*.61,v+h+.07,w*1.27,smear(-.07,.055),.105,.117,0x15172f);
    sweep(F,u-w*.62,v-.06,w*1.29,smear(-.024,.05),.088,.18,lamp?0xe5b14c:0x566493);
    if(!special&&lamp){
      if(oilRand(0,1)<.45)resident(F,u,v,w,h);
      const side=oilRand(0,1)>.5?1:-1;
      const p=u+w*.5*side,cream=oilRand(0,1)>.4?0xffdc72:0xf5c15d;
      ink.tri(F(p,v+h,.076),F(p-.23*side,v+h,.076),F(p,v+.13,.076),cream,0xe68c34);
      sweep(F,p-.202*side,v+h,.19*side,-.67*h,.038,.077,0xae5d32);
      sweep(F,p-.04*side,v+.018,-.003,.14,.026,.076,0xfff9cd);
      // A broken frame of warm paint from the glass into the masonry.
      for(let j=0;j<4;j++){
        const d=oilRand(-.11,.16);
        sweep(F,u-w*(.62+d),v-.163-j*.061,oilRand(.26,.65),.058,.061,.029,
          tint(0xe1aa57,0x753323,j*.22));
      }
    }
    loaded(F,u-.61*w,v+h+.061,w*1.31,-.02,.119,.133,lamp?0xb97f42:0x3e5b97,.77,5);
    loaded(F,u-w*.62,v-.071,w*1.28,-.022,.114,.185,lamp?0xffda73:0x7d99cb,-.55,5);
    for(let i of [-1,1]){
      const x=u+w*.5*i;
      loaded(F,x,v-.01,-.021*i,h+.046,.05,.106,lamp?0xeabc62:0x455994,-.22*i);
      loaded(F,x+.052*i,v-.05,.01*i,h+.063,.084,.144,lamp?0x613530:0x111c39,-.32*i);
    }
    if(hinged)streams.forEach((a,i)=>a.length=cut[i]);
    if(special){
      // A folded linen curtain, warm candle & night-blue pot with a yellow stem.
      for(let i of [-1,1]){
        const s=u+w*.5*i;
        paint.tri(F(s,v+h,.083),F(s-.32*i,v+h,.083),F(s,v+.07,.083),0xffe6a3,0xfea450);
      }
      panel(F,u+.22,v-.055,.085,.29,.12,0xffe59a);
      ink.tri(F(u+.17,v+.27,.12),F(u+.26,v+.26,.12),F(u+.19,v+.45,.12),0xfffcd3,0xffb835);
      panel(F,u-.36,v-.068,.26,.23,.124,0x314467);
      for(let j=0;j<4;j++)stick(F(u-.36,v+.14,.12),F(u-.39+R(-.19,.18),v+R(.27,.58),.12),.022,0x879037);
    }
  }
  function entrance(F,u,v,w,h,sh){
    panel(F,u,v-.2,w+.35,h+.34,.049,0x374460);
    panel(F,u,v-.18,w+.13,h+.22,.06,dark);
    const l=u-w/2,r=u+w/2;
    oilQuad(7,F(l,v-.15,.071),F(r,v-.15,.071),F(r,v+h,.071),F(l,v+h,.071),0x6a8098,0xb7dacb);
    for(let i of [-1,1]){
      loaded(F,u+i*w*.57,v-.11,-.019*i,h+.18,.155,.091,0x132543,-.44*i,6);
      loaded(F,u+i*w*.48,v,.019*i,h+.02,.078,.099,0x8097aa,-.39*i,5);
    }
    loaded(F,l-.19,v+h+.055,w+.28,-.029,.21,.115,0x263967,.62,6);
    loaded(F,l-.08,v+h+.12,w+.31,-.04,.086,.121,0x829bb6,1.13,5);
    for(let i=0;i<8;i++){
      const u0=l+jitter(.06,w-.12),k=jitter(.11,.83);
      loaded(F,u0,v+k,.027,jitter(.34,1.47-k),.075,.079,i%4?0x35548b:0x596a70,jitter(-.82,.81),4);
    }
    for(let j=1;j<6;j++)panel(F,u+w*(j/6-.5),v-.2,.018,h+.21,.086,dark);
    oilQuad(8,F(l+.06,v+h-.42,.09),F(r-.06,v+h-.42,.09),F(r-.06,v+h-.09,.09),F(l+.06,v+h-.09,.09),0xb07439,0xffdc85,.16,.22,.85,.61);
    loaded(F,l,v+h-.43,w,-.01,.066,.105,0xfbc252,-.42);
    loaded(F,u+.29*w,v+.665,.01,.18,.117,.103,0x0b1635,-.31);
    for(let j=1;j<4;j++)panel(F,u+w*(j/4-.5),v+h-.45,.045,.36,.096,dark);
    panel(F,u+w*.31,v+.73,.099,.085,.097,0xd5a95b);
  }
  function ridge(x,y,z,w,d,r,roof,flip=false,layoutWidth=w){
    const sag=w>4?.163*sin(x*.37+z*2.9):.032;
    const P=(u,v,t)=>{
      const Y=y+v+sag*(1-(u/W)**2)+.026*sin(2.84*u+z);
      return flip?[x+t,Y,z+u]:[x+u,Y,z+t]
    };
    const off=R(-.2,.2),W=w*.5+.32,D=d*.5+.31;
    for(let i of [-1,1]){
      for(const sign of [-1,1]){
        let e=i*W;
        ink.quad(P(e,-.185,sign*D),P(e,r-.18,off),P(e,r+.046,off),P(e,.04,sign*D),0x101020);
        ink.quad(P(e,.042,sign*D),P(e,r+.047,off),P(e,r+.107,off),P(e,.11,sign*D),i<0?0x506285:0x85867d);
        if(hands)for(const [v,q,c] of [[-.10,.075,0x1a2556],[-.02,.05,0x2c4480],[.06,.036,i<0?0x6f8cc4:0xa5a58c]]){const path=[0,1,2,3].map(k=>{const f=k/3,p=P(e+i*.012,mix(v,r+v-.02,f),mix(sign*D,off,f));return warp?warp(p):p});hands.mark(path,flip?[0,0,i]:[i,0,0],q,tone(c))}
      }
      const c=scale(roof,i>0?1.09:.74);
      for(let m=0;m<9;m++){
        const a=W*(m*2/9-1),b=W*((m+1)*2/9-1);
        const tile=tint(c,0xffffff,.63);
        oilQuad(7,P(a,0,D*i),P(b,0,D*i),P(b,r,off),P(a,r,off),scale(tile,.85),scale(tile,1.79),m/9,0,(m+1)/9,1);
      }
      // A ragged blue-black arc closes the ridge even where the eaves sag.
      if(i===1)for(let m=0;m<7;m++){
        const a=W*(m*2/7-1),b=W*((m+1)*2/7-1);
        ink.quad(P(a,r-.01,off),P(b,r-.01,off),P(b,r+.146,off),P(a,r+.116,off),0x11192e);
        ink.quad(P(a,r+.11,off),P(b,r+.122,off),P(b,r+.17,off),P(a,r+.134,off),0x96a6a6)
      }
      // Cinnabar, old ochre and blue-black tiles lean down the pitched planes.
      const brushSet=roof===0x795044||roof===0x733727?
        [0x9b4428,0x8e552b,0x8d7559,0x293560,0x141629,0x508095]:
        [0x1d2355,0x3f53a0,0x6e81a2,0x121936,0x0b162a,0x956741,0x6b7355];
      const face=(u,v,t)=>P(u,v*r+t,mix(D*i,off,v));
      const tilt=smear(-.59,.53);
      for(let j=-W+.12;j<W-.08;){
        const e=smear(.081,.32),lift=smear(.016,.095),end=smear(.68,1.03);
        const slant=max(-W+.06,min(j+tilt+smear(-.09,.09),W-.1));
        const color=tint(c,dab(brushSet),smear(.3,.96));
        loaded(face,j,lift,slant-j,end-lift,e*1.25,.069,scale(color,1.38),jitter(-.58,.54),3);
        const f=oilRand(.12,.81),a=mix(j,slant,f);
        ink.quad(face(a,f,.079),face(a+.056,f,.079),face(a+.05+tilt*.113,f+.13,.079),face(a+tilt*.095,f+.145,.079),tint(color,0xf5edce,.15));
        ink.quad(face(j-.03,lift,.048),face(j+.043,lift,.048),face(slant+.03,end,.048),face(slant,end,.048),variation()<.67?0x101627:scale(color,1.7));
        j+=e+smear(.045,.13);
      }
      const n=7;
      for(let j=0;j<n;j++){
        let f=j/n,h=f*r,a=mix(D*i,off,f);
        let edge=scale(c,j===0?.37:R(.51,.81));
        // Roof steps drawn as irregular horizontal dabs.
        const ratio=W/(layoutWidth*.5+.32);
        for(let q=-W/ratio;q<W/ratio;){
          const l=q*ratio;
          q=min(W/ratio,q+R(.55,2.1));
          const b=q*ratio;
          const s=R(.045,.1);
          ink.quad(P(l,h+.008,a),P(b,h+.008,a),P(b,h+s*.64,a),P(l,h+.046,a),edge);
          if(rand()<.43)ink.quad(P(l,h+.056,a),P(b,h+.06,a),P(b,h+.071,a),P(l,h+.086,a),scale(c,1.84));

        }
      }
      for(let j=0;j<9;j++){
        const l=W*(2*j/9-1),q=W*(2*(j+1)/9-1);
        oilQuad(6,P(l,-.23,D*i),P(q,-.23,D*i),P(q,.05,D*i),P(l,.05,D*i),0x101534,0x273c6b,.11,.44,.74,.66);
        loaded((u,v,t)=>P(u,v,(D+t)*i),l,-.159,q-l,.03,.066,.016,j%2?0x6889bc:0x6a6c85,jitter(-.28,.34),3)
      }
      // The edge of the roof, three hands high, in blue-black and violet.
      if(hands)for(const [v,t,q,c] of [[-.10,.020,.075,0x1a2556],[-.17,.018,.055,0x0d1533],[-.02,.024,.052,0x33508f],[.045,.022,.036,0x7a86a8]]){const path=[0,1,2,3].map(k=>{const p=P(-W+2*W*k/3,v,(D+t)*i);return warp?warp(p):p});hands.mark(path,flip?[i,0,0]:[0,0,i],q,tone(c))}
      for(let j=-W;j<W;){
        const end=min(j+smear(.47,2),W);
        ink.quad(P(j,-.07,(D+.012)*i),P(end,-.11,(D+.012)*i),P(end,.04,(D+.012)*i),P(j,.015,(D+.012)*i),dab([0x0c0d19,0x151423,0x38467a]));
        j=end;
      }
    }

  }
  const walls=[];
  // Lay colour over the underpainting once, during construction.
  // Cooler edges and sulphur-yellow reflected lights extend
  // onto shutters, sills and individual chips of plaster in the same space.
  function colourStreet(start,base,centre,w,d,h,windowStart){
    const x0=centre[0],z0=centre[1];
    for(const [batch,first] of [[paint,start[0]],[ink,start[1]]]){
      const {v,rgb}=batch;
      for(let j=first;j<v.length;j+=3){
        const x=v[j],y=v[j+1]-base,z=v[j+2];
        const u=(x-x0)/w,r=(z-z0)/d;
        const edge=clamp(.65+.2*cos(x*2.7+z)+u*.29-r*.16);
        let warmth=0;
        if(y<h+.24)for(let k=windowStart;k<golden.length;k+=3){
          const a=golden[k]-x,b=golden[k+1]-y-base,c=golden[k+2]-z;
          const radius=a*a+.68*b*b+c*c;
          if(radius<2.8)warmth+=.38/(1+radius*radius*4)-.012;
        }
        let shadow=.43+.53*ease((y+.44)/1.9)+.12*edge;
        shadow*=1-.56*ease((y-h+.87)/.7)*(1-ease((y-h+.21)/.26));
        const eaves=ease((y-h+.38)/.89);
        const shade=shadow*(.89+.31*eaves+.13*u-.14*r);
        const albedo=rgb[j]+rgb[j+1]+rgb[j+2];
        if(albedo<.018)continue;
        // Hold both the bright panes and the darkest contour lines.
        const bounce=clamp(albedo*2)*warmth;
        rgb[j]=rgb[j]*shade+bounce;
        rgb[j+1]=rgb[j+1]*(shade+.051)+bounce*.48;
        rgb[j+2]=rgb[j+2]*(shade+.206)-bounce*.042;
        if(rgb[j+2]<.004)rgb[j+2]=.004;
      }
    }
  }
  function house(x,z,w,d,stories=2,hero=false){
    const start=[paint.v.length,ink.v.length],windowStart=golden.length;
    const y=soil(x,z),h=stories*2.29+.49,r=R(1.05,1.7);
    const bend=x===9.2||hero?()=>{}:crooked(x,y,z,smear(-.061,.066),smear(.83,1.02),smear(-.052,.052));
    const flip=!hero&&x!==9.2&&sin(4.3*x+z)>.28;
    const sh=hero?0x385573:pick(shutters),roof=hero?0x795044:pick(tiles),clay=hero?0xbb935c:pick(plaster);
    rect(x,y-1.6,z,w,h+1.6,d,clay);
    rect(x,y-.8,z,w+.14,1.07,d+.14,0x404f5e);
    shade(x-.26,z+.32,w*.99,d*.98);
    const vx=x-w*.5,vz=z+d*.5;
    C.fillStyle='#06102cb6';C.beginPath();
    C.moveTo(vx+w,vz);C.lineTo(vx,vz-d);C.lineTo(vx-h*.36,vz-d+h*.38);
    C.lineTo(vx-h*.36,vz+h*.38);C.lineTo(vx+w-h*.36,vz+h*.38);
    C.closePath();C.fill();
    // Concentrated pigment along the foot of the wall.
    for(let side of [-1,1]){
      patch(x,z+d*.52*side,w*.71,.74,'#040815ce','#15091900');
      patch(x+w*.52*side,z,.74,d*.71,'#040815ce','#15091900')
    }
    hit(x,z,w+.08,d+.08);walls.push([x,z,w,d]);
    // The oak shutters of the reader's window swing out into the lane.
    if(x===9.2&&z===-5)colliders[colliders.length-1].cameraBox={x:x-.34,z,w:w+.76,d:d+.08};
    ridge(x,y+h,z,flip?d:w,flip?w:d,r*(flip?1.31:1),roof,flip,w);
    // Leaning roof lines, stonework and gilt windows, with variation on all four elevations.
    for(let side=0;side<4;side++){
      const W=(side%2?d:w),a=side*PI/2,F=wall(x+sin(a)*(side%2?w:d)/2,y,z+cos(a)*(side%2?w:d)/2,side);
      const bays=hero&&side===0?3:W>6.05?3:2;
      if(side===0||side===3){
        // A broken skirt of violet and blue strokes bleeds into the lane.
        for(let l=0;l<14;l++){
          const start=oilRand(-W*.49,W*.41);
          const along=min(W*.49-start,oilRand(.18,1.25)),v=oilRand(.09,.49);
          sweep(F,start,v,along,oilRand(-.11,.05),oilRand(.06,.17),.091+l*.00033,
            oilPick([0x17223f,0x293f69,0x4863a2,0x49514d,0x243f59]));
        }
      }
      if(side===0||side===3){
        panel(F,-W/2+.033,.29,.066,h-.335,.033,hero?0xf9bc69:0x7d9bb5);
        for(let l=0;l<15;l++){
          const u=R(-W*.49,W*.37),v=R(.3,h-.15);
          const dx=R(.23,.84),dy=R(-.12,.14),width=R(.014,.054),col=scale(clay,R(.48,1.34));
          if(l<6)loaded(F,u,v,dx,dy,width*2.27,.015,col,jitter(-.63,.69),2);
        }
      }
      if((side%2===0)===flip){
        const gable=r*(flip?1.31:1);
        oilQuad(0,F(-W/2,h-.05,.004),F(W/2,h-.05,.004),F(.027,h+gable+.07,.004),F(-.027,h+gable+.07,.004),
          tint(clay,0xffffff,.32),tint(clay,0xffffff,.64),.01,.22,.98,.89);
        for(let i of [-1,1]){
          loaded(F,W*.48*i,h+.02,-W*.48*i,gable*.89,.16,.031,0x24386c,-.45*i,7);
          loaded(F,W*.43*i,h-.06,-W*.43*i,gable*.9,.11,.029,0x799cca,-.68*i,6);
        }
        sweep(F,-W*.48,h-.12,W*.47,gable+.1,.12,.02,0x151828);
        sweep(F,W*.48,h-.12,-W*.47,gable+.1,.13,.02,0x151828);
        sweep(F,.01,h+.04,.03,gable*.64,.22,.025,dark);
      }
      // A cool line of oil along each corner and falling eave shadows.
      sweep(F,-W*.49,.04,.056,h-.12,.17,.036,0x11162f);
      sweep(F,W*.49,.23,-.036,h-.27,.18,.036,0x17203e);
      loaded(F,-W*.5,h-.23,W,smear(-.07,.12),.30,.037,0x151f45,jitter(-.41,.52),7);
      loaded(F,-W*.5,h-.31,W,-.02,.082,.041,0x7087aa,jitter(-.68,.64),8);
      for(let dir of [-1,1]){
        const end=W*.474*dir;
        loaded(F,end,.36,.013*dir,h-.63,.154,.049,scale(clay,1.21),.55*dir,7);
        loaded(F,end,.72,-.03*dir,h-.86,.09,.056,0x293d63,-.52*dir,5);
      }
      for(let i=0;i<(side===0?37:16);i++){
        const u=smear(-W*.49,W*.37),v=smear(.36,h-.23),d=min(W*.49-u,smear(.28,1.31));
        const c=tint(clay,dab([0x181b4a,0x315494,0x8f9eb0,0x534b33,0x96a1b5]),smear(.26,.86));
        const rise=d*smear(-.17,.23),size=smear(.04,.18);
        if(i<6)loaded(F,u,v,d,rise,size,.019,c,jitter(-.72,.68),2);
      }
      for(let t=0;t<stories;t++){
        const count=side===0?bays:2, v=t*2.28;
        for(let j=0;j<count;j++){
          let u=W*((j+.5)/count-.5);
          if(t===0&&side===0&&j===(hero?0:Math.floor(count*.5))){
            bay(F,u,v,W/count,h,4,clay,side);
            entrance(F,u,0,1.08,1.96,sh);
            rect(x+u,y-.11,z+d/2+.24,1.55,.19,.52,0x656e79);continue;
          }
          const special=hero&&!t&&!side&&j===1;
          const lamp=special||rand()<(hero?.31:side===0?.66:.43);
          const hinged=x===9.2&&side===3&&!t&&!j;
          const style=hinged||!lamp?3:special?5:jitter(0,1)<.5?1:2;
          bay(F,u,v,W/count,h,style,clay,side);
          windowAt(F,u,v+(special?.79:.86),special?1.46:R(.68,.92),special?1.33:1.04,sh,lamp,special,hinged);
          if(!t&&lamp){
            const p=F(u,0,1.11),door=F(u,0,.18);
            // The first window is dark until the player's sun is signed.
            // Keep the random sequence of the other windows intact.
            if(hinged){C.save();C.beginPath();C.rect(0,0,0,0);C.clip()}
            light(p[0],p[2],special?3.5:1.63,special?2.75:1.61);
            spill(door[0],door[2],sin(a),cos(a),special?2.9:1.84,special?3.2:1.97,special);
            if(hinged)C.restore()
          }
        }
        loaded(F,-W*.5,v+2.29,W,-.036,.138,.03,tint(clay,0x142144,.77),jitter(-.42,.84),8);
        loaded(F,-W*.49,v+2.312,W*.97,.014,.077,.034,tint(clay,0x799ac6,.61),jitter(-.62,.76),8);
        for(let j of [-1,1])for(let l=0;l<5;l++)
          panel(F,j*(W/2-.17),v+l*.43,R(.16,.42),.34,.017,scale(clay,R(.62,1.15)),paint);
      }
    }
    if(rand()<.9){
      const off=rand()<.5?1:-1,X=x+(flip?.03:.29*w*off),Z=z+(flip?d*.29*off:.3),Y=y+h+r*(flip?1.31:1);
      rect(X,Y-.68,Z,.56,1.52,.57,0x635455);
      rect(X,Y+.81,Z,.68,.17,.68,0x303047);
      for(let i=0;i<4;i++){
        const a=i*PI/2,F=wall(X+.289*sin(a),Y,Z+.289*cos(a),i);
        oilQuad(0,F(-.283,-.63),F(.283,-.63),F(.283,.798),F(-.283,.798),0x6b4342,0xfdb273,.18,.12,.43,.98);
        loaded(F,-.237,-.34,.04,1.19,.114,.032,i===1?0x283055:0xd08b4d,-.48);
        loaded(F,-.31,.76,.58,-.026,.111,.022,0x151f41,-.49);
      }
      if(rand()<.71)smokepipes.push([X,Y+1,Z]);
    }
    colourStreet(start,y,[x,z],w,d,h,windowStart);
    bend();
  }
  // The boy's ochre-lit façade, market quarter and farms beyond the lanes.
  house(-20,-28,7.9,6,2,true);
  for(const p of [
    [-30,-28,6.6,6.4,1],[-10,-28,7.2,6,2],[-39,-34,5.8,5,2],[-45,-25,7.3,6,1],
    [-30,-42,7.2,6.5,2],[-19,-42,8,6.2,1],[-8,-43,6.6,6.1,2],[-43,-44,7,5.6,2],
    [-20,-5.9,7.6,6,2],[-7.6,-5.4,5.5,5,1],[9.2,-5,6.3,6,1],[18.6,-6.8,5.5,5,2],
    [13.7,-23.9,5.9,5.8,1],[13.2,-32,5.7,6.1,2],[4,-49,7.5,6,2],[16,-49,8,7.2,1],
    [40.7,-35,7,9,2],[44,-22,5.3,5.4,1],[37,-4,6,4.4,1]
  ])house(...p);
  // A scattering of farm roofs at the foot of the Alpilles.
  for(let i=0;i<32;i++){
    const x=R(-61,62),z=R(-69,-58);if(abs(x-riverX(z))<5)continue;
    const h=R(1.7,4.4),w=R(3.35,6.7),d=4.5,y=soil(x,z);
    const overlaps=colliders.some(k=>abs(k.x-x)<w/2+k.w/2+.92&&abs(k.z-z)<d/2+k.d/2+.92);
    if(overlaps||abs(x+20)<7||abs(x-16)<6||abs(x-33)<6){
      pick(plaster);pick(panes);pick(panes);pick(tiles);pick(tiles);
      continue;
    }
    hit(x,z,w,d);
    const colour=pick(plaster);
    rect(x,y-2,z,w,h+2,d,scale(colour,.68));
    for(let side=0;side<4;side++){
      const W=(side%2?d:w),a=side*PI/2,F=wall(x+sin(a)*(side%2?w:d)/2,y,z+cos(a)*(side%2?w:d)/2,side);
      const n=side===0?2:1;
      for(let m=0;m<n;m++){
        const left=(m/n-.5)*W,right=((m+1)/n-.5)*W;
        oilQuad(n>1?m+1:0,F(left,-.2,.008),F(right,-.2,.008),F(right,h,.008),F(left,h,.008),
          scale(0x9ca9b9,.59),scale(tint(colour,0xffffff,.57),side===0?1:.81),0,0,1,1,m===0);
      }
      loaded(F,-W*.49,.04,.027,h-.05,.18,.024,0x203162,.51);
      loaded(F,-W*.5,h-.13,W,-.06,.213,.042,0x101833,-.61,5);
    }
    for(let k=0;k<8;k++){
      const u=oilRand(-w*.48,w*.15),t=oilRand(.45,h-.09);
      sweep(wall(x,y,z+d/2,0),u,t,oilRand(.56,w*.28),oilRand(-.11,.12),.13,.027,
        tint(colour,0x1a2243,oilRand(.22,.84)));
    }
    for(let side of [-1,1]){
      const P=wall(x+w*.5*side,y,z,side===1?1:3);
      paint.tri(P(-2.31,h-.2,0),P(2.31,h-.2,0),P(0,h+1.6,0),scale(colour,.55));
    }
    for(let a of [-.22,.22]){
      const F=wall(x,y,z+d/2,0),u=w*a,v=h*.54-.38,gold=pick(panes);
      panel(F,u,v-.08,.93,1.08,.035,0x162046);
      oilQuad(8,F(u-.375,v,.05),F(u+.375,v,.05),F(u+.375,v+.9,.05),F(u-.375,v+.9,.05),gold,0xfffcb1);
      panel(F,u,v,.056,.89,.064,0x704128);panel(F,u,v+.48,.75,.05,.068,0x513121);
      for(let i of [-1,1]){
        loaded(F,u+i*.51,v-.08,-.05*i,1.02,.27,.078,0x293b5c,-.28*i);
        loaded(F,u+i*.43,v-.07,-.04*i,1.03,.053,.085,0xc5985d,-.41*i);
      }
      loaded(F,u-.51,v-.09,1,.05,.137,.077,0xecbe66,-.49);
      loaded(F,u-.49,v+.97,1.09,-.03,.141,.081,0x293259,.47);
    }
    for(let side of [-1,1]){
      const roof=pick(tiles),slope=oilRand(-.51,.49);
      const P=(u,v,t)=>[x+u,y+h+1.55*v+t+slope*u/w,z+side*2.65*(1-v)];
      const l=-w*.54,r=w*.54;
      oilQuad(7,P(l,0,0),P(r,0,0),P(r,1,0),P(l,1,0),tint(roof,0xffffff,.53),0xf7daa5);
      ink.quad(P(l,0,.08),P(r,0,.12),P(r,0,-.25),P(l,0,-.24),0x071429);
      for(let j=0;j<11;j++){
        const u=(j/11-.5)*w;
        ink.quad(P(u,.04,.05),P(u+.11,.12,.05),P(u+.49,.98,.05),P(u+.27,1,.05),
          oilPick([0x0e1435,0x4d6099,0x232e5d,0x18152c,0x66544b]))
      }
    }
  }
  // Church. Carved limestone portal, rose, tall leaded-glass openings and a faceted cobalt spire.
  function circle(F,u,v,r,t,c,n=24){
    for(let i=0;i<n;i++)ink.tri(F(u,v,t),F(u+cos(i*TAU/n)*r,v+sin(i*TAU/n)*r,t),F(u+cos((i+1)*TAU/n)*r,v+sin((i+1)*TAU/n)*r,t),c);
  }
  function pointed(F,u,y,w,h,t,c){
    panel(F,u,y,w,h-w*.57,t,c,paint);
    ink.tri(F(u-w/2,y+h-w*.57,t),F(u+w/2,y+h-w*.57,t),F(u,y+h,t),c);
  }
  {
    const x=5,y=.33,z=-30;
    const slate=0x415998,mason=0x929caf, trim=0x343b5a;
    const leanNave=crooked(x,0,z,-.022,.78,.024);
    rect(x,-.25,z,8,6.65,13,mason);ridge(x,6.4,z,13,8,3.8,slate,true);
    shade(x,z,8.75,12);hit(x,z,8.5,13.2);hit(x,-23.4,3.98,5.2);
    for(let sign of [-1,1]){
      const X=x+sign*4,F=wall(X,0,z,sign>0?1:3);
      for(let i=-2;i<=2;i++){
        const u=i*2.45;
        oilQuad(4,F(u-1.225,-.12,.011),F(u+1.225,-.12,.011),F(u+1.225,6.41,.011),F(u-1.225,6.41,.011),0x8597bc,0xfdf6c9);
        for(let side of [-1,1]){
          loaded(F,u+.81*side,1.58,.035*side,3.35,.116,.065,0x5e759e,side*.69,6);
          loaded(F,u+.67*side,4.78,-.67*side,.84,.13,.083,0xb28e66,side*.41);
        }
        rect(X+sign*.11,0,z+u-1.12,.66,5.7,.54,trim);
        rect(X+sign*.11,5.7,z+u-1.12,.85,.23,.74,0xa3a591);
        pointed(F,u,1.6,1.44,4,.02,dark);
        pointed(F,u,1.8,1.14,3.53,.04,0xd19c48);
        panel(F,u,1.8,.107,3.57,.051,dark);
        for(let j=0;j<4;j++)panel(F,u,1.84+j*.76,1.21,.09,.061,dark);
      }
    }
    for(const dir of [-1,1]){
      const facade=wall(x,0,z+dir*6.5,dir===1?0:2);
      paint.tri(facade(-4.04,6.37),facade(4.04,6.37),facade(0,10.32),0x6f7691,0xaab4b7);
      sweep(facade,-3.93,6.34,3.96,3.95,.25,.02,0x0d1022);
      sweep(facade,3.89,6.22,-3.95,4.08,.27,.02,0x15162b);
      for(const sign of [-1,1]){
        const u=sign*2.9;
        oilQuad(4,facade(u-1.09,0,.01),facade(u+1.09,0,.01),facade(u+1.09,6.36,.01),facade(u-1.09,6.36,.01),0x667faa,0xffefdb);
        pointed(facade,u,.72,1.3,4.76,.04,0x353b56);
        pointed(facade,u,.86,.89,4.34,.066,0x0f1226);
        for(let j=0;j<4;j++)sweep(facade,u-.44+j*.21,1,.04,smear(2.4,3.75),.1,.078,j===3?0xab9f55:0x374367);
        sweep(facade,3.94*sign,.14,-.12*sign,6.29,.22,.07,0x101739);
      }
    }
    leanNave();
    const leanTower=crooked(x,0,-23.2,-.017,.687,.032);
    rect(x,-.25,-23.15,3.9,12.58,4.43,0x929dbd);
    for(let y of [4.67,8.15,11.74]){rect(x,y,-23.15,4.18,.19,4.71,trim);rect(x,y+.19,-23.15,4.31,.1,4.78,0x898daa)}
    const F=wall(x,y,-20.935,0);
    pointed(F,0,-.08,3.27,4.03,.026,trim);
    pointed(F,0,-.08,2.9,3.76,.051,0x3c4656);
    pointed(F,0,-.08,2.45,3.43,.068,0x182338);
    pointed(F,0,-.046,2.16,3.13,.089,0x4c3a34);
    for(let i=-5;i<=5;i++)panel(F,i*.18,0,.033,2.68-.078*abs(i),.105,0x211c28);
    panel(F,0,.05,.024,2.93,.112,0xffbd4b);
    for(let i of [-1,1]){
      loaded(F,1.58*i,.04,-.05*i,2.08,.17,.086,0x0f1734,.45*i,6);
      loaded(F,1.58*i,2.01,-1.58*i,1.96,.21,.091,0x223269,.51*i,6);
      loaded(F,1.43*i,2.03,-1.44*i,1.72,.123,.093,0x6f88b8,.59*i,6);
      loaded(F,1.13*i,1.99,-1.12*i,1.29,.135,.095,0xac824d,.82*i,6);
      for(let j=0;j<7;j++){
        const u=i*(.18*j+.04);
        loaded(F,u,0,-.013*i,2.97-abs(u)*.86,.107,.099,tint(0x293459,0xba6635,jitter(.07,.82)),.43*i,6);
      }
    }
    rect(x,.21,-20.48,3.96,.21,.97,0x7f8490);
    light(x,-20,2.5,2.1);
    for(let i=0;i<4;i++){
      const f=wall(x+sin(i*PI*.5)*1.95,y,-23.15+cos(i*PI*.5)*2.215,i);
      const width=i%2?2.206:1.95;
      for(const [a,b,id] of [[-.56,4.48,4],[4.48,7.99,5],[7.99,11.96,3]]){
        oilQuad(id,f(-width,a,.008),f(width,a,.008),f(width,b,.008),f(-width,b,.008),0x99a9c5,0xfffdea);
        loaded(f,-width,b-.21,width*2,.031,.17,.05,0x233876,.4,8);
      }
      for(let j=0;j<68;j++){
        const u=smear(-1.88,1.73),v=smear(.25,11.55);
        const c=dab([0x92acf1,0x464d73,0x6a82a5,0xa8abc1,0xabaa95,0x79849b]);
        const w=smear(-.14,.083),h=min(11.57-v,smear(.4,2.18)),d=smear(.055,.218);
        if(j<26&&abs(v-6.16)>1.65)loaded(f,u,v,w,h,d,.011+.00008*j,scale(c,.74),jitter(-.62,.62),3);
      }
      sweep(f,-1.92,.1,.047,11.7,.17,.026,0x161b48);
      sweep(f,1.9,.15,-.063,11.55,.18,.026,0x2d3363);
      for(let u of [-.765,.765]){
        pointed(f,u,8.45,1.21,2.79,.019,0x4d6179);pointed(f,u,8.56,.91,2.48,.03,dark);
        pointed(f,u,8.66,.61,2.12,.052,0xf1ba59);
        for(let j=0;j<4;j++)panel(f,u,8.7+j*.4,.65,.116,.065,dark);
      }
      circle(f,0,6.16,1.28,.075,trim);circle(f,0,6.16,1.08,.085,0x112039);
      circle(f,0,6.16,.954,.105,0xffdb77);
      for(let j=0;j<12;j++){
        const a=TAU*j/12;stick(f(0,6.16,.13),f(.95*cos(a),6.16+.95*sin(a),.13),.045,0x35384b,[sin(i*PI*.5),0,cos(i*PI*.5)]);
      }
      circle(f,0,6.16,.44,.155,0x383c50);circle(f,0,6.16,.32,.17,0xffed94);
      for(let j=0;j<24;j++){
        const a=j*TAU/24,b=a+jitter(.235,.47);
        for(let k=0;k<3;k++){
          const r=.97+.21*k,shade=[0xfdd352,0x67554f,0xebb969][k];
          loaded(f,cos(a)*r,6.16+sin(a)*r,r*(cos(b)-cos(a)),r*(sin(b)-sin(a)),jitter(.061,.155),.116,scale(shade,jitter(.48,1.36)),-.34,3);
        }
      }
      golden.push(...f(0,6.15,.22));
    }
    const S=(a,h,r)=>[x+r*sin(a)-h*.042,12.08+h,-23.15+r*cos(a)];
    for(let j=0;j<8;j++){
      const a=j*PI*.25,b=(j+1)*PI*.25,col=[0x71819b,0x48487a,0x292c50,0x16213d,0x1e2551,0x475080,0x848da2,0x9ca5ae][j];
      paint.quad(S(a,0,2.86),S(b,0,2.86),S(b,.83,1.29),S(a,.83,1.29),scale(col,.39));
      paint.tri(S(a,.83,1.30),S(b,.83,1.30),S(0,10.51,0),col,scale(col,.67));
      stick(S(a,.84,1.32),S(0,10.54,0),.049,j%2?0x171933:0x8a9db7,[sin(a),0,cos(a)],.016);
      for(let k=0;k<4;k++){
        const u=a+.14*(k+1), h=smear(4.5,10.15);
        stick(S(u,1.08,1.27),S(u,h,1.33*(10.6-h)/9.77),.047,tint(col,dab([0x16182c,0x7388bf,0x35365c,0xa3a398]),.7),[sin(a),0,cos(a)],.008);
      }
    }
    rect(x-.44,22.48,-23.15,.071,1.2,.071,0x23233a);
    leanTower();
  }
  const wake=evening();
  // Stone well with a winding drum and lowered rope.
  const rock=[0x5e7183,0x596a76,0x404f6c,0x879697,0x766f5f,0x66787a];
  const wood=0x59423c;
  {
    const x=-6,z=-12,y=height(x,z);
    hit(x,z,1.98,1.98);shade(x,z,2.2,2.32);
    // Overlapping wedges of stone, with an ink edge on the sunken face
    // and a little pool of blue or straw along the back of the brush.
    const savePigment=brickSeed;
    for(let i=0;i<15;i++){
      const a=i/15*TAU;
      ink.tri([x,y+.36,z],[x+.81*cos(a),y+.36,z+.81*sin(a)],[x+.81*cos(a+TAU/15),y+.36,z+.81*sin(a+TAU/15)],0x10183e);
      for(let j=0;j<4;j++){
        const f=a+j*.19,outer=j===3?1.034:.988,inner=j===3?.644:.695;
        const H=-.117+j*.24,turn=sin(f-.48);
        const c=scale(pick(rock),.69+.38*cos(f)+.21*turn+.18*j);
        const P=(u,v,t=0)=>[x+(outer+t)*sin(f+u),y+H+v+.018*sin((f+u)*6+j*.4),z+(outer+t)*cos(f+u)];
        const low=inner-outer,depth=j===3?.258:.234,L=-.208,R=.208;
        const base=tint(c,0x151840,.42),tip=tint(c,j===3?0xf9cb72:0x93afdf,.42);
        oilQuad(6,P(L,0),P(R,0),P(R,depth),P(L,depth),base,c,0,.2,.79,.69);
        oilQuad(6,P(R,0,low),P(L,0,low),P(L,depth,low),P(R,depth,low),0x111931,base,.03,.35,.92,.72);
        for(const u of [L,R])ink.quad(P(u,0,low),P(u,0),P(u,depth),P(u,depth,low),0x0d1527);
        if(j===3)oilQuad(6,P(L,depth,low),P(R,depth,low),P(R,depth),P(L,depth),base,tip,.11,.08,.51,.92);
        for(let l=0;l<5;l++){
          const left=jitter(-.205,-.054),width=jitter(.13,.2)-left;
          const pigment=[0x142144,0x3f5785,c,0x727d99,tip][l];
          loaded(P,left,l*.049+.016,width,jitter(-.028,.018),jitter(.025,.073),.008+.001*l,pigment,jitter(-.78,.44),3)
        }
        loaded(P,L+.013,.018,.006,.205,.021,.014,0x10173a,.78,3);
        for(let l=0;l<9;l++){
          const left=jitter(-.201,.012),v=jitter(.023,.203);
          const paint=[base,0x465888,c,0x8797b0,tip,0x54607f,0x20234c];
          loaded(P,left,v,jitter(.055,.185)-left,jitter(-.049,.036),jitter(.011,.026),.019+.0009*l,
            paint[Math.floor(jitter(0,paint.length))],jitter(-1.41,.93),3)
        }
        if(j===3){
          const top=(u,v,t)=>P(u,depth+t,v);
          for(let k=0;k<6;k++){
            const l=jitter(-.197,-.112);
            loaded(top,l,low+.049+k*.054,jitter(.072,.201)-l,jitter(-.031,.02),.059,.008,
               k===5?0xffd782:k%2?0x6179ad:0x2d3f72,jitter(-.5,.57),3)
          }
        }
      }
    }
    for(let k of [-1,1]){rect(x+k*.865,y+.76,z,.15,1.78,.17,wood);rect(x+k*.865,y+.71,z,.28,.16,.28,0x22223b)}
    // Moving drum, cord, crank and bucket are fitted in nocturne.js.
    for(const k of [-1,1])for(let i=0;i<4;i++){
      const a=i*PI/2,F=wall(x+k*.865+.077*sin(a),y,z+.077*cos(a),i);
      for(let j=0;j<5;j++){
        const v=1+jitter(-.11,.16);
        loaded(F,(j-2)*.027,v,jitter(-.034,.024),2.42-v,.047,.004+j*.001,
          [0x1d1723,0x805133,0xaa7937,0x583123,0x2d2639][j],.45*sin(k*2+j),6)
      }
    }
    for(let i=0;i<24;i++){
      const a=i*TAU/24,r=.27+.17*sin(a*5),P=t=>[x+cos(t)*r,y+.369,z+sin(t)*r];
      stick(P(a),P(a+.246),.022,i%3?0x456eb5:0x939b95,[0,1,0],.007)
    }
    brickSeed=savePigment;
    ridge(x,y+2.35,z,1.95,1.31,.54,0x874737);
  }
  function streetLamp(x,z){
    const y=height(x,z);rect(x,y-.19,z,.13,2.81,.13,0x172637);rect(x,y-.016,z,.28,.36,.28,0x514c45);
    rect(x,y+2.37,z,.44,.091,.44,dark);rect(x,y+2.46,z,.306,.49,.306,0xffdc58,0,ink);
    for(let i of [-1,1])for(let j of [-1,1])rect(x+i*.15,y+2.43,z+j*.15,.034,.53,.034,0x131d31);
    rect(x,y+2.94,z,.48,.12,.48,0x162338);rect(x,y+3.06,z,.23,.09,.23,0x202841);
    // A lantern repeats the sky in miniature. Lay four upright dabs of
    // chrome yellow inside the cage and a bent stroke on the cast-iron stem.
    const savePigment=brickSeed;
    for(let i=0;i<4;i++){
      const a=i*PI/2,F=wall(x+.154*sin(a),y,z+.154*cos(a),i);
      oilQuad(8,F(-.127,2.46),F(.127,2.46),F(.127,2.936),F(-.127,2.936),0xf98e28,0xfffcab,.17,.13,.61,.90);
      loaded(F,-.069,2.51,.018,.38,.07,.008,0xffee8d,.51,3);
      loaded(F,.06,2.477,-.026,.425,.046,.006,0xffb52f,-.5,4);
      loaded(F,-.154,2.414,.31,-.02,.054,.072,0x765221,.48,4);
      loaded(F,-.159,3.027,.314,.001,.038,.091,0x91a1ab,-.24,2);
      loaded(F,.03,.35,-.016,1.98,.039,-.085,0x4467a9,-.41,7);
      loaded(F,-.046,.6,.01,1.71,.018,-.082,0x93806d,.21,5);
    }
    brickSeed=savePigment;
    golden.push(x,y+2.74,z+.21,x,y+2.74,z-.21);
    light(x,z,3.54,3.46);hit(x,z,.25,.25);
    for(let side of [-1,1]){
      stick([x+side*.22,y+3.031,z+.24],[x,y+3.229,z+.02],.038,0x222136);
      stick([x+side*.22,y+2.406,z],[x,y+2.271,z],.05,0x111838);
    }
    for(let i=0;i<6;i++)spill(x,z,sin(i*TAU/6),cos(i*TAU/6),1.81,oilRand(1.7,2.98),i===0);
    shade(x,z,.39,.43);
  }
  for(const p of [[-8.67,-15.06],[-16.35,-20.3],[1.84,-18.7],[19.1,-11],[-28,-14.4],[32.5,-11],[13.88,-15.75],[-33.8,-7.45],[-19.8,-34.96]])streetLamp(...p);

  // The river is a moving layer of horizontal strokes, with still broken moonlight reflected by its banks.
  // Where there is a graphics card to do it the water is painted afresh for
  // every place one stands, and the reeds are touches of their own.
  const wcol=0xb6dbef,loose=turf?new Batch():ink;
  for(let i=-72;i<57;i+=.75){
    const a=riverX(i),b=riverX(i+.75),r=riverW(i)+1.2,q=riverW(i+.75)+1.2;
    water.quad([a-r,.027,i],[a+r,.027,i],[b+q,.027,i+.75],[b-q,.027,i+.75],wcol,r*.34,.26,wcol,(i+72)*.021);
    for(let j=0;j<7;j++){
      let x=a+R(-r+.87,r-.91);
      let c=pick([0x4c788e,0x77bbc1,0x3c748e,0x699ec0,0x275596,0x9bbaae,0x4787a8]);
      stick([x,.049,i+j*.11],[x+R(.12,.79),.049,i+j*.11+R(-.12,.12)],R(.012,.065),c,[0,1,0],.004,loose);
    }
    if(i>30||i<-53||abs(i+13)<2.9)continue;
    for(let side of [-1,1]){
      const x=a+side*(r-.59);
      if(rand()<.24){const o=[R(.18,.61),R(.06,.3),R(.24,.57),pick(rock),rand()];if(hands)hands.boulder(x,.0,i,o[0],o[1]*.9+.05,o[2],o[3]);else rect(x,.015,i,...o)}
      for(let j=0;j<5;j++){
        const X=x+R(-.41,.4),Z=i+R(0,.65),y=soil(X,Z);
        const b=R(.3,.96);
        stick([X,y,Z],[X+R(-.28,.25),y+b,Z+R(-.24,.24)],.044,pick([0x48735b,0x887b46,0x9d8b36,0x356057,0x6d9759]),[1,0,1],.008,loose);
        if(turf&&j%2===0)turf.reeds(X,Z,.42+b*.72,{y:y-.05,lean:.10,toward:side>0?PI:0});
      }
    }
  }
  // The long lake is one projected surface. Shorter horizontal dabs of
  // cadmium and green refract a pale moon along the western edge.
  let shores=null;const mirrors=new Batch(pigment),ripples=new Batch(current);
  for(let z=-90;z< -4;z+=2){
    for(let i=0;i<6;i++){
      const x=80+i*8,c=sample([0x59a1c2,0x459ad5,0x7db0c9,0x86b9c9,0x7495c4]);
      ripples.quad([x,.027,z],[x,.027,z+2],[x+8,.027,z+2],[x+8,.027,z],c,.33,1.04,scale(c,1.12),z*.165);
    }
  }
  for(let i=0;i<2650;i++){
    const x=wild(84,125.9),z=wild(-87.71,-6.27);
    if(lake(x,z)>-.19)continue;
    const path=abs(z+43+1.12*sin(.66*x)+.12*(x-90));
    const bright=path<wild(.12,3.8)&&wild(0,1)<.54;
    const c=bright?sample([0xfbc348,0xffe372,0xc0c298,0xeadc7c]):sample([0x255075,0x628dc1,0x102657,0x2a5ca4,0x3e7eb0,0x337f88,0x245d70]);
    const d=wild(.16,bright?1.18:2.05),w=wild(.016,.117);
    const y=wild(.034,.046);
    mirrors.quad([x-w,y,z-d*.5],[x+w*.82,y,z-d*.46],[x+w*.6,y,z+d*.52],[x-w*.44,y,z+d*.39],c,.34,.19,scale(c,1.32));
  }
  for(let i=0;i<620;i++){
    const z=wild(-87,-6.6);
    if(abs(z+41)<4.86)continue;
    const x=shore(z)-wild(.12,1.52),y=soil(x,z);
    if(i%7===1){const o=[wild(.21,.54),wild(.12,.45),wild(.23,.56),sample(rock),wild(-.43,.38)];if(hands)hands.boulder(x,y-.05,z,...o);else rect(x,y-.07,z,...o)}
    const h=wild(.14,.81),d=wild(.03,.46),c=sample([0xb6b26a,0x4c715f,0x5a813d,0xc3983c,0x204c57,0x4a976c]);
    if(turf){if(i%2)turf.reeds(x,z,.45+h*.8,{y:y-.05,lean:d*.3,toward:0});continue}
    mirrors.tri([x,y-.076,z-.06],[x+.024,y-.076,z+.06],[x+d,y+h,z-.08],0x14394a,c);
    mirrors.tri([x-.05,y-.073,z],[x+.08,y-.073,z],[x-d*.32,y+h*.76,z-.24],c,scale(c,1.4))
  }
  if(turf){
    const lakeG=lakeGeometry({x0:80,x1:128,z0:-90,z1:-4,shore}),town=Array.from({length:6},(_,i)=>new T.Vector4(124,1.95,-80+i*12.6+3*sin(i*2.3),.5)),sea=new T.Mesh(lakeG,waterMaterial(night,{size:[1.9,.36],calm:1.25,speed:.10,lamps:{value:town},reach:2600,aside:.42,tight:620}));
    // The gas lamps on the far side, and the two on the jetty.
    town.push(new T.Vector4(81.6,2.95,-42.6,.8),new T.Vector4(89.3,1.9,-39.85,.8));shores=lit=>town.forEach((q,i)=>{const k=i<6?.45+.75*lit:.75;q.w+=(k-q.w)*.02});sea.name='The lake';scene.add(sea);
    const brook=new T.Mesh(streamGeometry({middle:riverX,width:z=>riverW(z)+1.2,from:-72,to:57}),waterMaterial(night));brook.name='Stream and mill pond';scene.add(brook);
    // The sky is hung up after the ground is laid.
    scene.userData.mirrored=t=>{night.shared.heavens.value=t};
  }else{tile(mirrors.finish('Moon glints'),48,101);ripples.finish('The lake')}
  const deck=paint.tail(),archRidges=ink.tail();
  for(let i=0;i<24;i++){
    const x=20+.5*i,a=bridge(x)-.02,b=bridge(x+.5)-.02;
    const colour=scale(pick(rock),.71);
    paint.quad([x,a,-11],[x,a,-15],[x+.5,b,-15],[x+.5,b,-11],colour,1,.25);
    for(let j=0;j<6;j++){
      const z=-14.84+j*.605+.09*sin(i+j),u=oilRand(.039,.084);
      const F=(s,v,t)=>[x+s*.5,mix(a,b,s)+t,z+v];
      const gold=cos(i*.49+j*.67)>.81;
      const c=oilPick(gold?[0x837040,0x977941,0xb08d5a]:[0x1f3763,0x3c5094,0x4b6884,0x707e9f]);
      paint.quad(F(.04,0,.016),F(.17,.55,.016),F(.81,.59,.016),F(.96,.04,.016),scale(c,.56),.66,.25,c);
      const n=.19+.13*cos(i*.73+j*.37),o=.39+.23*sin(j*.26+i*.77);
      for(let k=0;k<3;k++){
        const d=.11+.35*(k/3),stain=tint(c,k===1?0x142447:0x9ca6c8,.13+.07*sin(i+j+k));
        sweep(F,n,d,o,-.053+.091*sin(i*.36+j*.84),.029+.035*k/4,.024+k*.002,stain);
      }
      sweep(F,.01,.025,o,.063,u,.019,tint(c,0xd4c773,.13));
      sweep(F,.06,.47,.86,.032,.048,.021,0x142447);
      sweep(F,.17,.049,.125*sin(j+i),.472,.036,.026,c);
    }
    if(i===0||i===23){
      const X=i?x+.5:x,Y=i?b:a;
      paint.quad([X,Y,-11],[X,Y,-15],[X,Y-.67,-15],[X,Y-.67,-11],0x293862,2,.52)
    }
    for(let side of [-1,1]){
      const z=-13+side*1.93;
      const under=t=>-.55+1.41*Math.sqrt(max(0,1-(t-26)**2/18.5));
      paint.quad([x,under(x),z],[x+.5,under(x+.5),z],[x+.5,b,z],[x,a,z],0x38485c,.31,.48);
      for(let j=0;j<2;j++)rect(x+.25,min(a,b)+.25*j-.045,z,.494,.301,.32,pick(rock));
      rect(x+.25,a+.46,z,.52,.11,.44,0x8e928c);
      ink.quad([x,a+.007,z],[x,a+.007,z-side*R(.25,.8)],[x+.17,mix(a,b,.34)+.009,z-side*.3],[x+.17,mix(a,b,.34)+.009,z],0x495574);
    }
  }
  if(hands){const t_=t=>-.55+1.41*Math.sqrt(max(0,1-(t-26)**2/18.5));hands.arch({x0:20,x1:32,z:-13,half:1.93,deck:x=>bridge(x)-.02,under:t_})}
  const masonryArch=deck('The painted arch'),strokes=archRidges('Paint on the stone bridge');
  // Abutments from the painting are visible even when the span is gone.
  for(const x of [22.65,29.35])for(const z of [-14.62,-11.38]){
    if(hands){
      // What is left of an old bridge: three courses of cut stone, a broken
      // top and a little lamp-coloured lichen that shows where to begin.
      rect(x,-.34,z,.62,.86,.62,0x1c2850);
      for(let side=0;side<4;side++){
        const a=side*PI/2,N=[sin(a),0,cos(a)],S=[cos(a),0,-sin(a)];
        for(let row=0;row<4;row++)for(const half of [-1,1]){
          const q=row%2?.13:.25,o=half*q,w=row%2?(half<0?.62:.24):.42;
          hands.stone(hands.beds.at(x,z),[x+N[0]*.38+S[0]*o,-.22+row*.235,z+N[2]*.38+S[2]*o],S,[0,1,0],N,w,.235,[0x5e7183,0x7f8f96,0x8f8262,0x566a80][(row+side+(half>0))%4],.06)
        }
      }
      hands.stone(hands.beds.at(x,z),[x-.12,.63,z+.06],[1,.05,0],[0,0,1],[0,1,0],.58,.80,0x95907c,.05);
      hands.stone(hands.beds.at(x,z),[x+.27,.57,z-.08],[1,-.12,.1],[0,0,1],[0,1,0],.34,.62,0xcea453,.05);
      hands.boulder(x+(x<26?-.62:.62),-.06,z+.22,.36,.24,.34,0x6d6a86);
    }else{
      rect(x,-.34,z,.77,.81,.77,0x354977);
      rect(x,.47,z,.86,.12,.87,0xcea453);
      rect(x,.59,z,.44,.07,.45,0xffe98e)
    }
  }
  // A timber water wheel standing over the eastern millpond.
  const wheelG=new Batch(pigment);
  for(let j=0;j<18;j++){
    const P=(u,r,a)=>[u,r*sin(a),r*cos(a)];
    const a=TAU*j/18,b=a+TAU/18;
    for(let u of [-.47,.47]){
      wheelG.quad(P(u,1.46,a),P(u,1.46,b),P(u,1.64,b),P(u,1.64,a),0x6e5143);
      if(!(j%2))wheelG.quad(P(u,.04,a-.2),P(u,1.56,a-.05),P(u,1.56,a+.05),P(u,.04,a+.2),0x513b36);
    }
    wheelG.quad(P(-.53,1.44,a),P(.53,1.44,a),P(.53,1.8,a),P(-.53,1.8,a),j%2?0xa48055:0x735744);
    wheelG.quad(P(-.53,1.44,a),P(.53,1.44,a),P(.53,1.44,b),P(-.53,1.44,b),0x4a3538);
  }
  const wheel=wheelG.finish('The mill');wheel.position.set(36.53,1.69,-35);
  rect(36.76,1.53,-35,1.74,.34,.34,dark);hit(36.6,-35,1.2,3.54);
  for(let i=0;i<80;i++){
    const x=35.55+R(-.91,.54),z=-35+R(-1.9,1.85);
    stick([x,.087,z],[x+.21,.087,z+.04],.046,pick([0xf6c662,0xfcc96c,0xf09a3a,0xffdd85]),[0,1,0],.017);
  }
  // Dry-stone borders beside the high path and garden plots.
  function wallRun(x1,z1,x2,z2){
    let n=Math.ceil(hypot(x1-x2,z1-z2)/.78);
    const a=Math.atan2(z1-z2,x2-x1);
    for(let j=0;j<n;j++){
      let x=mix(x1,x2,(j+.5)/n),z=mix(z1,z2,(j+.5)/n),y=soil(x,z);
      for(let h=0;h<3;h++){
        let o=h===1?.26:0;const c=pick(rock),t=a+R(-.11,.11);
        if(!hands)rect(x+o*cos(a),y-.26+.255*h,z-o*sin(a),.78,h===0?.37:.265,.46,c,t);
      }
      if(!hands)rect(x,y+.498,z,.79,.092,.52,0xa0a28c,a);
      shade(x,z+.22,1,.65);
    }
    hands?.wall(x1,z1,x2,z2,.50);
    hit((x1+x2)*.5,(z1+z2)*.5,abs(x2-x1)+.35,abs(z2-z1)+.35);
  }
  for(const p of [[-8,20,-4.5,20],[4.5,19,10,19],[-6.3,9,-2.36,9],[7.2,8,11,8],[-18,-9,-14,-9],[6,-8.51,12,-8.51],[-25,-19,-25,-14],[-16,-32,-12,-32],[8,-21.6,14,-21.6],[-24,-1,-24,2.3],[35,-26,39,-26],[-16,-24,-12,-24]])wallRun(...p);
  if(hands)dressVillage(makeDoorsteps(hands,turf,{height,hit,shade}),(x,z)=>[x,z]);
  // A cypress is built from flame-shaped fluted lobes, not stacked cones.
  const fire=night&&makeFoliage(night,{height:soil,turf});
  const grove=new Batch(pigment), branchHeight=[], needles=new Batch(treePaint(swatch(true),true)), needleHeights=[];
  function cypress(x,z,H,r,hero=false,outer=false){
    const y=soil(x,z), start=grove.v.length,needleStart=needles.v.length;
    shade(x-r*.5,z+.65*r,2.43*r,2.15*r);
    if(abs(x)<114&&z>=-106&&z<=86){hit(x,z,max(.39,r*.88),max(.39,r*.88));colliders[colliders.length-1].canopyRadius=r*1.35+.24}
    // Give the silhouette a low knuckle where the roots turn into the soil.
    // These strokes use the tree's position as phase, independent of the
    // pseudo-random stream that determines the layout of the village.
    const phase=x*19.2+z*2.7;
    const roots=outer?0:hero?11:4;
    for(let i=0;i<roots;i++){
      const angle=TAU*i/roots+.22*cos(phase+i);
      const reach=r*(.99+.25*cos(phase+i*16.1));
      const bank=sin(phase+i*3.1);
      const shadow=bank<.27?0x171929:0x372c26;
      const light=bank<.27?0x39575a:0x775135;
      function root(t,s){
        const d=reach*(1-t*(1.71-.82*t));
        const w=r*(.039+.137*sin(PI*t*.87))*(s+.87*sin(8*t+i));
        const u=x+d*cos(angle)+w*sin(angle),v=z+d*sin(angle)-w*cos(angle);
        return [u,soil(u,v)+r*(.031-.054*cos(10*t)+.06*(1-abs(s))+.75*t*t),v];
      }
      for(let j=0;j<6;j++){
        const a=j/6,b=(j+1)/6;
        grove.quad(root(a,-1),root(a,0),root(b,0),root(b,-1),shadow,.25,.4);
        grove.quad(root(a,0),root(a,1),root(b,1),root(b,0),light,.23,.49,tint(light,shadow,b));
      }
    }
    const distant=outer||abs(x)>49||z<-50;
    const n=hero?11:distant?5:7,L=hero?16:distant?5:8;
    const lobes=hero?7:distant?2:H>6?4:2;
    for(let j=0;j<lobes;j++){
      const a=j*2.39+R(-.5,.4),dx=cos(a),dz=sin(a);
      const h=H*(j?R(.34,.96):1),radius=(j?R(.29,.64):.79)*r,flare=j?R(.42,1.1):0,shift=R(-.26,.28);
      function pt(k,t,offset=0){
        const T=k*TAU/n+.86*sin(4*t)+.18*sin(t*16+j*.5);
        const f=(t+.09)*.92, q=pow(max(0,sin(PI*pow(f,.66))),.58)*(1-t*(hero?.645:.31));
        const d=radius*q*(1+.1*sin(17*t+4*T))+offset*radius*q;
        const arc=flare*(.33+.55*sin(PI*t*.84)+.11*sin(t*12))*(hero?1-.22*t:1);
        const lash=hero?(j?.166:.127)*sin(t*12+a*.7)+.06*sin(t*18+a*2):.072*sin(t*8);
        const tilt=hero?.15*t*t*(j%2?1:-1):0;
        const flame=hero&&j>0?(.18*t*t*sin(4*t+j*.83)+.1*t*cos(7*t+j*.83))*r:0;
        return [x+r*(dx*arc+.13*sin(8*t+a)-.05*sin(t*17)+shift*t+lash+tilt)+d*cos(T)+flame+(hero?(j===4?-.24:j===2?.22:0)*r*t:0),y-.21+(h+.21)*t,z+r*(dz*arc+.09*sin(11*t+a))+d*sin(T)];
      }
      fire?.flame(pt,{x,y,z,H,r,n,count:hero?64:distant?17:H>6?34:26,share:distant?.5:1,foot:j===0&&!outer});
      // The paint is carried up the whole tree in one continuous field.
      // Broader strokes at the base, finer strands near the point. Keep the
      // blue-violet edges of the shadow separate from the moonlit sage.
      const slices=hero?2:1,levels=hero?24:distant?L:9;
      const wraps=max(1,Math.round(radius*2.08)),pitch=max(1,h*.364);
      function brush(k,t){
        const angle=k*TAU/n,shade=.41*cos(angle+4*t+a)+.23*sin(2*angle+13*t+j);
        const colour=tint(0xa6b6d2,0xffeac4,.57+.37*sin(2*angle+j+t*9));
        const warm=.92+clamp(1.05*t)*.42;
        return [pt(k,t),scale(colour,max(.42,warm+shade)*(hero?1.21:1.04)),
          wraps*k/n+.056*sin(t*16+j)+.042*sin(t*9+2*angle)+.25*sin(a),
          pitch*t+.045*sin(angle*3+9*t)+phase%1];
      }
      for(let k=0;k<n;k++){
        const low=pick([0x171624,0x1d2829,0x0d1523,0x172b2b,0x211c23,0x30221c,0x102722]);
        const hi=pick([0x204447,0x3c5a51,0x364661,0x6a4830,0x415944]);
        for(let l=0;l<slices;l++){
          const left=k+l/slices,right=k+(l+1)/slices;
          let A=brush(left,0),B=brush(right,0);
          for(let m=1;m<=levels;m++){
            const t=m/levels,D=brush(left,t),E=brush(right,t),o=needles.v.length/3;
            needles.pt(...A);needles.pt(...B);needles.pt(...E);needles.pt(...D);
            needles.ids.push(o,o+1,o+2,o,o+2,o+3);
            A=D;B=E;
          }
        }
        if(!hero&&(distant||k%2))continue;
        // Narrow flying tongues of paint. Each follows a single S-curve
        // and a hairline of reflected gold before tapering to a dry tip.
        for(let l=1;l<L;l++){
          const base=rand()<.81?hi:0xa48d42;
          const fine=hero||H>7.5&&k%4===0;
          const edge=fine?dab([0x925432,0x696b38,0x486878,0x567769,0x24212a,0x735034]):hi;
          const twist=k*3.72+phase+l*7.7;
          const t0=(l-.71+.29*sin(twist))/L;
          const len=min(.999-t0,(hero?1.85:2.55)/L*(.84+.23*sin(twist*2)));
          // Only the largest trees have individual gold filaments. All
          // share the finer loaded-brush texture even as relief recedes.
          if ((l+k)%2===0 || !hero&&l%3!==1)continue;
          const steps=hero&&!software?5:3;
          const lift=.021+.046*(1+sin(twist))+((l+k)%4===1?.146:0);
          function line(u,s){
            const w=sin(PI*u);
            const high=.012+lift*w*(1-.18*abs(s));
            const offset=k+.48*cos(twist)+.32*sin(twist+3.8*u)+.36*u;
            return pt(offset+s*(.007+.056*w),t0+u*len,high);
          }
          for(let i=0;i<steps;i++){
            const u=i/steps,v=(i+1)/steps;
            const hue=t=>tint(low,fine&&!hero?edge:base,sin(PI*t));
            grove.quad(line(u,-1),line(u,1),line(v,1),line(v,-1),hue(u),.28,.19,hue(v));
            if(hero&&!software&&l%3!==0){
              const gleam=t=>tint(low,edge,1.88*sin(PI*t));
              grove.quad(line(u,1),line(u,1.41),line(v,1.41),line(v,1),gleam(u),.16,.19,gleam(v));
            }
          }
        }
      }
    }
    for(let i=needleStart+1;i<needles.v.length;i+=3){
      needleHeights.push(H*ease(((needles.v[i]-y)/H-.11)/.93));
    }
    for(let i=start+1;i<grove.v.length;i+=3){
      const dy=max(0,grove.v[i]-y);
      branchHeight.push(H*ease((dy/H-.11)/.93));
    }
  }
  cypress(-9.8,9.7,16.91,2.32,true);cypress(-7.3,8.6,10.6,1.19,true);
  cypress(12.37,12.76,9.7,1.49);
  for(const [x,z,h] of [
    [-16,13,9.8],[-13.4,12,8.1],[-19,16,13.15],[17,18,8.4],[9,26,12.3],[-13,27,9.7],[-7,26,8.9],
    [-24,-8.5,7.8],[-14,-18.3,6.6],[-27,-20,9],[-6.3,-24.4,9.7],[-7.6,-23.8,6.8],[.74,-20.9,8.8],
    [8.52,-20.75,7.5],[20.7,-19,8.8],[21.5,-20.5,7.84],[24,-25,6.39],[-26.5,-31,10],
    [29.9,-8,6.7],[31.5,-6,9.5],[34,-18,8.5],[35.8,-28,6.9],[-47,-5,9.5],[-40,-7.8,10.6],[-42,-7.4,9.2],[-39.5,-1,7.1],
    [-32.2,1.9,11.3],[-28.85,4.2,8.1],[12.35,1.9,5.51],[-.42,-33.5,7.63],[8,-39,8.55],[-5.12,-36.74,9.66]
  ])cypress(x,z,h,h*R(.087,.15));
  for(let i=0;i<54;i++){
    let sign=rand()>.5?1:-1,z=R(-59,-51),x=R(-54,53);
    if(i<21){z=R(-49,31);x=R(51,63)*sign}
    if(abs(x-riverX(z))>5){
      const size=R(3,8),radius=R(.48,1);
      const overlaps=colliders.some(k=>abs(k.x-x)<k.w/2+.92&&abs(k.z-z)<k.d/2+.92);
      if(!overlaps&&!onLane(x,z))cypress(x,z,size,radius)
    }
  }
  // Towers of paint mark the roadsides. In the outer hills the trees
  // use the two-flame variant and are distributed around the places of play.
  function onLane(x,z){
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)
      if(pathcells.has((Math.floor(x*.5)+a)+','+(Math.floor(z*.5)+b)))return true;
    return false;
  }
  function inClearance(x,z){
    if(x>53&&z< -21&&z> -70)return true;
    if(lake(x,z)<4.2)return true;
    return places.some(([a,b],i)=>hypot(a-x,b-z)<[22,13,16,19,14,10][i]);
  }
  const memory=seed;
  for(let i=0;i<205;i++){
    const x=wild(-124,124),z=wild(-115,97);
    if(abroad(x,z)<15||onLane(x,z)||inClearance(x,z))continue;
    if(abs(x)<19&&z< -47&&z> -79||x>48&&z>13&&z<65&&x<80)continue;
    if(colliders.some(b=>abs(x-b.x)<b.w*.5+1.81&&abs(z-b.z)<b.d*.5+1.84))continue;
    const h=wild(3.2,10.8);
    cypress(x,z,h,h*wild(.072,.154),false,true);
  }
  seed=memory;
  const trees=grove.finish('Cypresses');
  const breeze={value:0}, seconds={value:0};
  trees.geometry.setAttribute('canopy',new T.Float32BufferAttribute(branchHeight,1));
  trees.material.onBeforeCompile=shader=>{
    shader.uniforms.seconds=seconds;shader.uniforms.breeze=breeze;
    shader.vertexShader='uniform float seconds, breeze; attribute float canopy;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nfloat sweep=sin(seconds*1.52+position.x*.41+position.z*.35+position.y*.06);\ntransformed.x += canopy * (.004*sweep+breeze*(.029+.021*sweep));\ntransformed.z+=.003*canopy*cos(seconds+position.x*.2);');
  };
  // Stalks lean out of the way of somebody walking, and swing back past
  // upright behind her. Six footsteps are remembered: place, push, sideways.
  const tread={value:Array.from({length:6},()=>new T.Vector4(1e4,1e4,0,0))},steps=tread.value.map(()=>({x:1e4,z:1e4,t:-99,dx:0,dz:0,k:0}));
  let stepAt=0,wasX,wasZ,wasT;
  function stems(shader){
    trees.material.onBeforeCompile(shader);shader.uniforms.tread=tread;
    shader.vertexShader='uniform vec4 tread[6];\n'+shader.vertexShader.replace('sweep=sin(',`sweep=0.;
      {vec2 off=vec2(0.);for(int i=0;i<6;i++){vec2 d=position.xz-tread[i].xy;float l=length(d);if(l<1.15){float w=1.-smoothstep(.12,1.15,l);off+=(d/max(l,.08)*.62+vec2(0.))*w*tread[i].z;}}
      float m=length(off);off*=min(1.,.8/max(m,.001));transformed.xz+=off*min(canopy,1.)*.55;transformed.y-=dot(off,off)*min(canopy,1.)*.22;}
      sweep=sin(`);
  }
  function pushAside(x,z,t){
    const dt=wasT===undefined||t<wasT?0:min(.2,t-wasT);wasT=t;if(wasX===undefined||hypot(x-wasX,z-wasZ)>4){wasX=x;wasZ=z}
    if(hypot(x-wasX,z-wasZ)>.42){const q=steps[stepAt=(stepAt+1)%6];q.x=x;q.z=z;q.t=t;q.k=0;wasX=x;wasZ=z}
    steps.forEach((q,i)=>{
      const here=i===stepAt;if(here){q.x+=(x-q.x)*(1-Math.exp(-14*dt));q.z+=(z-q.z)*(1-Math.exp(-14*dt));q.t=t}
      const a=t-q.t;q.k+=((here?1:0)-q.k)*(1-Math.exp(-(here?16:60)*dt));
      tread.value[i].set(q.x,q.z,here?q.k:a>3?0:Math.exp(-2.1*a)*cos(7.4*a),0);
    });
  }
  tile(trees,18,software?20:28);
  const needlesMesh=needles.finish('Two flames');
  needlesMesh.geometry.setAttribute('canopy',new T.Float32BufferAttribute(needleHeights,1));
  needlesMesh.material.onBeforeCompile=trees.material.onBeforeCompile;
  tile(needlesMesh,51);
  // Rounded olive crowns break up the rows of roofs. Their concentric sickle
  // strokes turn around each volume and follow its own lean in perspective.
  const olives=new Batch(pigment),leaves=new Batch(treePaint(swatch(),false));
  function olive(x,z,r,far=false){
    const y=soil(x,z)+r*smear(.34,.66)*(far?.65:1);
    const dx=r*smear(.92,1.31),dy=r*smear(.87,1.22)*(far?.69:1),dz=r*smear(.81,1.14);
    const direction=smear(-.41,.4),phase=smear(0,TAU);
    const dark=dab([0x111731,0x101c25,0x0d1523,0x172241]);
    const sage=dab([0x2a4663,0x34568b,0x263e5c,0x345547,0x33488e]);
    const tip=dab([0xb4c3ba,0xbec38b,0x95b2dc,0x8eabd7,0x81a99b]);
    // The hedge is a rolling series of crests. Sweep the grain over the
    // top of the bush and down the other side instead of pinching at its apex.
    const warp=oilRand(-.11,.22);
    function P(a,v,bias=0){
      const m=1+bias+.058*sin(4*v+phase)+cos(v)*(
        .112*sin(3*a+phase+v*1.6)+.091*sin(5*a+v*3)-.094*cos(4*a+phase+sin(7*v)));
      const u=m*cos(v),k=sin(v)*m;
      return [x+dx*(u*cos(a)+k*direction),y+dy*k,z+dz*u*sin(a)];
    }
    fire?.crown(P,{x,z,r,phase,count:far?34:150});
    const N=far?10:24,S=far?5:12;
    for(let i=0;i<=N;i++)for(let j=0;j<=S;j++){
      const a=i*TAU/N,v=j*PI/S-PI*.5;
      const t=cos(v)*sin(a),h=sin(v),s=cos(v)*cos(a);
      const lambert=clamp(.34+s*.25+h*.41+.11*sin(a*3+phase)+.15*t);
      const shade=tint(0x6979ae,0xfffee4,lambert);
      const at=leaves.v.length/3;
      leaves.pt(P(a,v),scale(shade,1.06),i/N*(far?2:3)+warp*h+.065*sin(v*4+phase)+.17*direction,j/S*(far?1:1.55)+.051*cos(a*3+phase));
      if(i<N&&j<S)leaves.ids.push(at,at+S+1,at+S+2,at,at+S+2,at+1);
    }
    for(let i=0;i<(far?11:35);i++){
      const a=far?smear(.26,3.05):smear(0,TAU),v=smear(-.48,1.17);
      const w=smear(.044,.144),length=smear(.34,.92),rise=smear(.031,.158);
      const base=dab([dark,dark,0x2f4096,0x294351,sage,0x56693e]);
      const end=variation()<.84?tip:sage;
      const offset=smear(.18,.67),curl=t=>a+t*offset+.37*sin(t*PI+phase)*cos(i),Y=t=>v+t*min(1.556-v,length);
      const steps=far?3:software?5:6;
      for(let j=0;j<steps;j++){
        const u=j/steps,t=(j+1)/steps,A=curl(u),B=curl(t),s=Y(u),p=Y(t);
        const ws=w*(.09+.91*sin(PI*u)),wp=w*(.09+.91*sin(PI*t));
        if(s>=1.55)continue;
        const lit=clamp(.49+.64*sin(s)+.16*cos(A));
        const c0=tint(base,end,lit*lit*u*.81);
        const c1=tint(base,end,lit*lit*t*.81);
        olives.quad(P(A,s,rise),P(A+ws,s,rise),P(B+wp,p,rise),P(B,p,rise),c0,.34,.19,c1);
        if(!far&&j>0&&i%2===0)olives.quad(P(A,s,rise+.012),P(A+ws*.18,s,rise+.013),P(B+wp*.18,p,rise+.013),P(B,p,rise+.012),tint(sage,tip,u*lit));
      }
    }
    // Tiny paired knife strokes gather along the lifted side of a crest.
    // The pair is one leaf with one lit half and one dark, folded half.
    if(!far){
      shade(x,z,dx*1.54,dz*1.37);
      for(let i=0;i<38;i++){
        const a=i*2.399+phase, v=.52+.57*sin(i*1.03+phase);
        const size=.083+.041*sin(i*1.73);
        const lean=cos(i*13.9+phase)*.185;
        const A=P(a,v,.013),B=P(a+lean,v+size*1.9,.083);
        const M=P(a+lean*.52,v+size,.101);
        const C=P(a+lean*.52+.043,v+size,.065);
        const D=P(a+lean*.52-.054,v+size,.054);
        const silver=i%3?tint(0x65819a,tip,.72):0xa4a65c;
        olives.quad(A,C,B,M,tint(sage,dark,.7),.22,.13,silver);
        olives.quad(A,D,B,M,dark,.22,.11,sage);
      }
    }
  }
  for(const [x,z,r] of [
    [-6.4,19.5,1.11],[-5.48,19.95,.81],[-7.4,19.42,1.31],
    [5.26,18.75,.78],[6.71,19.3,.96],[8.23,18.74,1.3],[9.53,18.6,1.34],
    [-5.62,8.74,.94],[-3.97,9.1,1.07],[-5.3,9.29,1.02],
    [8.14,8,1.42],[9.86,8.32,1.49],[10.61,8.32,1.22],
    [10.71,-8.58,1.29],[9.01,-8.6,1.1],[7.64,-8.42,.84],
    [-15.22,-9.07,1.36],[-16.88,-9.14,1.15],[-12.68,-24,.64],[-15.04,-24,.72],
    [38.32,-26,1.1],[35.96,-26,.97],[36.87,-26,.88],
    [-31.21,-25.15,.85],[8.32,-21.6,1.04],[11.68,-21.68,1.46],[13.62,-21.39,1.29]
  ])olive(x,z,r);
  // Leave a break in the distant orchard behind the mill sails.
  for(let i=-16;i<=16;i++){
    const u=i*3.85,behindMill=abs(u-49)<9?9:0;
    olive(u,-110-behindMill+sin(i*.28)*2,smear(2.42,4.41),true);
    if(u>17||u< -12)olive(u+1.11,-115-behindMill+sin(i*.31)*2,smear(2.9,5.1),true);
  }
  for(let i=0;i<35;i++){
    // The banks of silver olive trees cut into the distant mountains, like
    // a receding wave of colour above the clustered chimneys.
    const u=i*.72+16;
    if(abs(u-27)<5.4)continue;
    const z=-41-3.1*cos(u*.57),r=oilRand(1.02,1.95);
    if(!onLane(u,z))olive(u,z,r,true)
  }
  // Cool silver rhythms behind the distant farms, broken wherever a
  // footpath climbs between them. The perimeter remains open for walking.
  for(let i=0;i<32;i++){
    const x=wild(-54,53),z=wild(-56,-48);
    if(onLane(x,z)||abs(x-riverX(z))<5||colliders.some(c=>abs(c.x-x)<c.w*.5+1.91&&abs(c.z-z)<c.d*.5+1.91))continue;
    const r=wild(.85,1.88);
    olive(x,z,r,true);
    hit(x,z,.67*r,.67*r);
  }
  leaves.finish('The lie of the leaves');
  tile(olives.finish('Olive groves'),31);
  // Corn, irises and short olive strokes at the feet of the visitor.
  // Match the exact triangles of each terrain square so that the raised
  // pigment is rooted even on steep slopes and at the edge of a terrace.
  const elevation=new Float32Array((size+1)**2);
  for(let j=0;j<=size;j++)for(let i=0;i<=size;i++)elevation[i+j*(size+1)]=soil(X0+i,Z0+j)-.018;
  function paintLevel(x,z){
    const u=x-X0,v=z-Z0,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;
    const k=j*(size+1)+i, A=elevation[k],B=elevation[k+1],C=elevation[k+size+1],D=elevation[k+size+2];
    return a+b<=1?A+(B-A)*a+(C-A)*b:D+(C-D)*(1-a)+(B-D)*(1-b)
  }
  const flora=turf||makeFleurs({canvas,texture,paintLevel,tint,scale,software});turf?.on(paintLevel);
  const meadow=new Batch(flora.map),tips=[];
  // Stalks, petals and leaves have the same elasticity at the same height.
  function sway(mesh,heights){
    mesh.geometry.setAttribute('canopy',new T.Float32BufferAttribute(heights,1));
    mesh.material.onBeforeCompile=stems;
    return mesh
  }
  const greens=[0x2b6167,0x467354,0x3e4c92,0x92964d,0x566647,0x25439c];
  const wheat=[0xc9a339,0xd4a948,0xe9c765,0xb9974c,0x93a050,0xc3b45e];
  // Short, violet counterstrokes tie the scattered heads to the ground
  // under the moon. Work on the landscape atlas before it is uploaded.
  function rootMark(x,z,dir,depth){
    const dx=dir*.41-.21;
    C.beginPath();C.moveTo(x+.09,z-.04);
    C.quadraticCurveTo(x-.23,z+.02,x+dx,z+.33);
    C.strokeStyle=depth?'#1217378f':'#15215d6b';C.lineWidth=depth?.33:.215;C.stroke();
  }
  function tuft(x,z,inW,flower=false){
    // Consume the same seed even on a bare path. Additional flecks, curls
    // and flower heads each belong to the separate stream in fleurs.js.
    const town=abs(x)<26&&z<5.4&&z>-31;
    const skip=town||(!inW&&z<15&&abs(x)<26&&onLane(x,z))||abs(x)<1.9&&z>15&&z<26;
    const base=meadow.v.length,y=paintLevel(x,z)-.06,h=inW?R(.34,1.04):R(.17,.55);
    const a=R(-.79,.27),w=R(.014,.042);
    const wind=sin(x*.64+z*.87),flow=inW?.28+.36*wind:a*.53-.03+.33*wind;
    const glow=.31+.23*sin(z*1.25+x*.36)+.21*wind;
    if(!skip)rootMark(x,z,flow,inW);
    for(let i=0;i<3;i++){
      const t=h*R(.73,1.19),c=pick(inW?wheat:greens);
      const fl=flower&&i===1?rand():-1;
      if(skip)continue;
      const d=i-1,phi=flora.r(-PI,PI),lean=flow+d*.26;
      const co=tint(c,inW?i===0?0x53432e:0xbe722b:0x274ba1,inW?.48:.31);
      const tip=tint(c,inW?0xffea65:i%2?0xb5c672:0x78b5bf,max(0,glow));
      const bend=(inW?-.19:-.25)*wind+flora.r(-.13,.13);
      const top=flora.blade(meadow,x+d*.073,y,z+d*.05,t,w*(1.9-.45*i),phi,lean,bend,co,tip,
        software?2:i===1?4:2,!software&&i===1&&inW);
      if(fl>=0)flora.flower(meadow,top,phi,flora.r(.107,.183),inW?2:fl<.58?0:fl<.76?1:3,false);
      else if(inW&&i===1)flora.ear(meadow,top,phi,lean,c,!software);
    }
    flora.anchor(meadow,tips,base,y)
  }
  for(let i=0;i<7350;i++){
    let x=R(-51,50),z=R(-49,31);
    if(i<2200){x=R(-49,-24);z=R(-18,10)}
    else if(i<3800){x=R(-19,16);z=R(5,24)}
    if(pathcells.has(Math.floor(x*.5)+','+Math.floor(z*.5))||bank(x,z)<.18)continue;
    if(hypot(x,z-17)<4.59||hypot(x+36,z+5)<2.78||hypot(x+5,z+12)<4.2||hypot(x-4,z+16)<5.35||hypot(x+20,z+22)<3.05)continue;
    if(walls.some(h=>abs(x-h[0])<h[2]/2&&abs(z-h[1])<h[3]/2))continue;
    tuft(x,z,inField(x,z),rand()<.067);
  }
  for(let i=0;i<155;i++){
    const x=(rand()>.46?1:-1)*R(3.1,5.1),z=R(10,24); if(hypot(x+3,z-15)<1.9)continue;
    tuft(x,z,false,rand()<.24);
  }
  // Paint laid so heavily it stands above the underdrawing. A sweep is a
  // shallow sculpted ribbon with a loaded lip, a trough and dry ragged end.
  // Its centreline follows the measured ground, even over the front terrace.
  {
    let v=188906;
    const next=()=>((v=Math.imul(v,1664525)+1013904223>>>0)/4294967296);
    const r=(a,b)=>a+(b-a)*next(),choose=a=>a[Math.floor(next()*a.length)];
    const laid=new Batch(pigment),pale=[0x92acbc,0xa9beaf,0xe3cc79,0x758cb9],
      road=[0x335184,0x4768a2,0x647fb1,0x252f63,0x557c97,0x667389,0x4a69a2,0x1c3774,0x9ca582,0x354979],
      grassMix=[0x143245,0x243760,0x254588,0x223878,0x305880,0x1d3331,0x3e5646,0x436872];
    function stroke(x,z,a,w,len,b,c,amount,steps){
      const vx=cos(a),vz=sin(a),bias=r(-.26,.26),degree=r(.44,.9);
      let prev;
      for(let j=0;j<=steps;j++){
        const f=j/steps,l=f-.5,m=4*f*(1-f);
        const width=w*(.3+.71*m+f*bias),dy=m*b;
        const u=x+l*len*vx-vz*dy,t=z+l*len*vz+vx*dy;
        const point=(k,h)=>{
          const dx=u-k*vz*width,dz=t+k*vx*width;
          const thickness=m*(.24*amount+.08*w*degree)+h*w*(.26+.74*m);
          return [dx,paintLevel(dx,dz)+thickness, dz]
        };
        const q=[point(-1,-.23),point(-.71,.016),point(.44,.084),point(.6,.129),point(1,-.21)];
        if(prev){
          const base=scale(c,(.68+m*.47)*r(.90,1.12));
          const face=[scale(c,.54),scale(base,1.28),tint(c,0xffedb5,.13+.24*degree*m),scale(c,.84)];
          for(let k=0;k<4;k++)laid.quad(prev[k],q[k],q[k+1],prev[k+1],face[k],.179,.053,k===1?scale(base,1.43):face[k]);
        }
        prev=q;
      }
    }
    // Curves travelling around the painter's vantage point answer the vortex
    // above the mountain. Blue passes are interrupted by warm, short flecks.
    for(let i=0;i<1220;i++){
      const radius=5.1*Math.sqrt(next()),a=r(-PI,PI);
      const x=.14+radius*cos(a),z=21.6+radius*sin(a)*.71;
      const side=abs(x)>(1.95+.64*sin(z*.95));
      const angle=Math.atan2(.71*cos(a),-sin(a))+.31*sin(radius*3.1)+r(-.19,.19);
      const light=sin(8.7*radius-.77*cos(3*a)+.19*x)> .65;
      const c=side?choose(grassMix):next()<(light?.47:.052)?choose(pale):choose(road);
      stroke(x,z,angle,r(.033,.098),r(.21,1.06),-.033-r(.006,.084),c,r(.008,.045),4);
    }
    for(const [a,w] of path.slice(0,oldPaths))for(let i=1;i<a.length;i+=3){
      const [x,z]=a[i],[cx,cz]=a[i-1];
      if(abs(x)>40||z< -40||z>19||bank(x,z)<1.17)continue;
      const t=Math.atan2(z-cz,x-cx);
      for(let k=0;k<4;k++){
        const d=r(-.58,.58)*w;
        stroke(x-sin(t)*d,z+cos(t)*d,t+.18*sin(x+z*.76)+r(-.24,.24),
          r(.026,.079),r(.2,.6),r(-.039,.039),choose(next()<.10?pale:road),r(.004,.032),3);
      }
    }
    for(let i=1;i<=360;i++){
      const radius=1.1+Math.sqrt(next())*4.34,a=r(0,TAU);
      const x=4+radius*cos(a),z=-16+radius*sin(a);
      stroke(x,z,a+PI*.5+r(-.18,.18),r(.026,.073),r(.16,.88),-.05,choose(i%8?road:pale),r(.005,.029),3);
    }
    // Bring some of the paint underneath up onto the crest. In particular
    // don't leave cold blue shards lying loose across a pool of warm light.
    const crests=laid.finish('The back of a brushstroke');
    if(software===true){
      crests.material.transparent=true;crests.material.opacity=.52;
      crests.renderOrder=-4;
    }
    crests.material.onBeforeCompile=shader=>{
      shader.uniforms.street={value:tex};
      shader.vertexShader=shader.vertexShader.replace('#include <common>',
         '#include <common>\n varying vec2 streetUV;').replace('#include <begin_vertex>',
         '#include <begin_vertex>\n streetUV=(position.xz-vec2('+X0+'.,'+Z0+'.))/'+size+'.; streetUV.y=1.-streetUV.y;');
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
         '#include <common>\n varying vec2 streetUV; uniform sampler2D street;').replace('#include <color_fragment>',
         `#include <color_fragment>
         vec3 ground=texture2D(street,streetUV).rgb;
         float dry=clamp(dot(diffuseColor.rgb,vec3(.75,1.58,.47)),.06,.91);
         diffuseColor.rgb=mix(ground*(.82+dry),diffuseColor.rgb,.21+dry*.43);
         `);
    };
    tile(crests,11,18);

    // A ribbon of indigo irises sweeps down from the terrace. Warmer
    // flecks sit in groups between them rather than in a random scatter.
    const bloom=new Batch(flora.map),heights=[];
    for(let i=0;i<232;i++){
      const side=i%2?1:-1,z=r(16.5,24.6),x=side*r(side<0?2.45:1.91,5.4)+.43*sin(1.7*z);
      if(z<19&&side<0||side<0&&x>-2.8&&z<21.1)continue;
      const band=sin(2.4*x+z*.94)+cos(1.8*z+x);
      const kind=next()<.45?-1:band>.86?1:next()<.095?3:0;
      rootMark(x,z,side,true);
      flora.clump(bloom,heights,x,z,kind,r(.72,1.06));
    }
    for(const [x,z,kind] of [[1.94,21,0],[-2.15,21.5,0],[2.67,19.65,1],[2.95,21.81,3],
      [-5.13,15.2,0],[3.3,12.7,1],[-5.21,10.94,0],[1.5,8.9,0],
      [-9.2,-8.48,0],[-14.64,-8.33,1],[10.23,-8.39,0],[14.8,-19.2,0],
      [-32.58,-4.24,2],[-30.54,-6.12,2],[-34.82,-2.14,2],[-39.1,-.38,2],[36.4,.51,2]]){
      for(let i=0;i<9;i++){
        const a=i*2.39,d=(kind===2?.29:.174)*Math.sqrt(i);
        rootMark(x+d*cos(a),z+d*sin(a),-.4,false);
        flora.clump(bloom,heights,x+d*cos(a),z+d*sin(a),i%3===2?-1:kind,r(.75,1.13));
      }
    }
    tile(sway(bloom.finish('Irises in the wind'),heights),9,21);
  }
  // Scarce poppies on the uplands and groves of hardy silver grass on
  // the south-facing hillsides. Keep a wide, visible space between the stems.
  // The old stone roads narrow into ochre tracks. Short bursts of yellow
  // follow their contours and small wayside lanterns mark the turns.
  const trail=new Batch(pigment);
  for(const [a,width] of path.slice(oldPaths)){
    for(let i=1;i<a.length;i+=3){
      const [x,z]=a[i],t=Math.atan2(z-a[i-1][1],x-a[i-1][0]);
      const vx=cos(t),vz=sin(t),dir=i%2?1:-1;
      const d=(width*.54+wild(.02,.31))*dir;
      const X=x+d*vz,Z=z-d*vx;
      if(places.some(([u,v],k)=>hypot(u-X,v-Z)<[19,7,6,9,10,6][k])||abroad(X,Z)<2)continue;
      if((i-1)%57===0&&!colliders.some(m=>abs(m.x-X)<m.w*.5+1.53&&abs(m.z-Z)<m.d*.5+1.53)){
        const y=soil(X,Z);
        shade(X,Z,.61,.68);light(X,Z,2.13,2.21);
        const c=sample([0xffc64a,0xffd66a,0xffca33]);
        if(hands)hands.lantern(X,y,Z,t);else{
        rect(X,y-.14,Z,.14,1.12,.13,0x151d31,t);
        rect(X,y+.95,Z,.29,.097,.3,0x162237,t);
        rect(X,y+1.041,Z,.238,.295,.25,c,t,ink);
        rect(X,y+1.31,Z,.33,.13,.35,0x182637,t);
        }
        for(let l=0;l<4;l++){
          const a=t+TAU*(l+.5)/4;
          golden.push(X+.177*sin(a),y+1.19,Z+.177*cos(a))
        }
        hit(X,Z,.18,.18)
      }
      for(let j=0;j<3;j++){
        const d=wild(-width*.64,width*.64),u=x+d*vz,p=z-d*vx;
        const w=wild(.024,.076),len=wild(.25,.91);
        const c=sample([0xd1bb5a,0x93a3ba,0x375186,0x334986,0x5e759b,0x767d73]);
        const P=(q,l,h)=>{
          const a=u+q*len*vx+l*w*vz,b=p+q*len*vz-l*w*vx;
          return [a,paintLevel(a,b)+h,b]
        }
        trail.quad(P(0,0,-.003),P(.64,-1,.011),P(1,.17,.001),P(.29,1,.008),c,.51,.22,scale(c,.51));
      }
    }
  }
  tile(trail.finish('Footpaths'),29,31);
  const margin=new Batch(flora.map),grasses=[];
  for(let i=0;i<9500;i++){
    const x=wild(-119,119),z=wild(-109,91);
    if(abroad(x,z)<7||lake(x,z)<1.9||onLane(x,z))continue;
    if(places.some(([a,b],j)=>hypot(a-x,b-z)<[19,7,9,13,10,6][j]))continue;
    const y=paintLevel(x,z)-.06,colour=grain(x,z)?wheat:z< -60?[0x224194,0x758cb6,0x293f78,0x4f6173,0x58683f]:greens;
    const h=wild(.27,.96),dir=sin(z*.39+x*.12)*.39-.16;
    const old=margin.v.length;
    for(let j=0;j<3;j++){
      const k=(j-1)*.14,d=h*wild(.58,1.19);
      const c=sample(colour),tip=tint(c,0xd4c75a,wild(.02,.76));
      const top=flora.blade(margin,x+k*.47,y,z+k*.28,d,.093,1.41*j+.6*sin(x),dir+k*2,-.26*dir,c,tip,
        j===1&&!software?2:1,false);
      if(j===1&&i%3===0){
        const dye=wild(0,1);
        if(grain(x,z))flora.ear(margin,top,x,dir,c,false);
        else if(i%12===0)flora.flower(margin,top,z,.139,dye<.45?0:dye<.75?2:1,false);
        else if(turf)turf.fleck(top,c,tip);
        else margin.quad(plus(top,-.07,-.04,0),plus(top,.01,-.074,.07),plus(top,.12,.08,0),plus(top,-.02,.087,-.048),
          c,1,.5,tip);
      }
    }
    flora.anchor(margin,grasses,old,y);
  }
  // Short scalloped banks of sage, broom and star thistles. Put the dark
  // underside and the long echo of each stroke into the atlas, so the
  // direction still reads after the raised bristles drop out of view.
  {
    let windSeed=196806;
    const wind=()=>((windSeed=Math.imul(windSeed,1664525)+1013904223>>>0)/4294967296);
    const between=(a,b)=>a+(b-a)*wind();
    const cool=['#213967','#2c5365','#617673','#254d6a','#829289','#95a899'];
    const warm=['#263848','#535839','#81813a','#747947','#9c863f','#bca25b'];
    const iris=['#252b62','#36336e','#39538e','#565499','#7292b9','#a8acc8'];
    C.save();C.lineCap='round';
    for(let i=0;i<1960;i++){
      const northern=i<1340;
      const x=between(-123,122),z=northern?between(-118,-62):between(41,95);
      if(inClearance(x,z)||onLane(x,z)||lake(x,z)<4||grain(x,z))continue;
      const y=paintLevel(x,z);
      const dx=paintLevel(x+.64,z)-y,dz=paintLevel(x,z+.64)-y;
      const a=Math.atan2(dx,-dz)+.22*sin(z*.21+x*.45),vx=cos(a),vz=sin(a);
      const load=cos(.29*x+.13*z)+.92*sin(z*.21-.17*x)+.38*sin(y*.91);
      const paint=load>1.02?warm:load<-.61?iris:cool;
      const breadth=between(.61,1.46),flick=sin(z*.43+.21*x);
      const lean=-.38+.48*flick;
      // Split the loaded brush into a fan of unequal, hooked strokes.
      for(let j=0;j<6;j++){
        const d=(j-2.5)*.24*breadth;
        const L=between(2.17,4.87)*breadth,offset=between(-.36,.36)*L;
        const X=x-d*vz+offset*vx,Z=z+d*vx+offset*vz;
        const curl=(.38*flick+.086*j)*breadth;
        const col=paint[j===0?0:Math.floor(between(1,5.95))];
        dragBrush(C,X-.48*L*vx,Z-.48*L*vz,X+.52*L*vx,Z+.52*L*vz,
          X-curl*vz,Z+curl*vx,breadth*between(.13,.35),col,northern?.67:.52)
      }
      // Ochre and pearl scrape across the underside in short chips,
      // with a dry indigo shadow separating them from the rock.
      const chip=paint===warm?'#f4cb70':paint===iris?'#9c9ae6':'#b2c8a9';
      for(let j=0;j<3;j++){
        const d=(j-1)*.84*breadth,v=.15*j*flick;
        const X=x+d*vx-v*vz,Z=z+d*vz+v*vx;
        const l=breadth*(.67+.12*sin(z+j)),dip=.19*flick;
        dragBrush(C,X-.48*l*vx,Z-.48*l*vz,X+.52*l*vx,Z+.52*l*vz,
          X-dip*vz,Z+dip*vx,.11*breadth,chip,.73)
      }
      const root=paint===warm?0x80813c:paint===iris?0x354778:0x336758;
      const top=paint===warm?0xf4ca45:paint===iris?0xb7baff:0xc2cb88;
      for(let j=0;j<4;j++){
        const u=(j-1.6)*breadth*.46,v=between(-.4,.4);
        const X=x+vx*u-vz*v,Z=z+vz*u+vx*v,Y=paintLevel(X,Z)-.048;
        const h=between(.31,.67)*breadth*(j===1?1.51:.85);
        const old=margin.v.length;
        const flowering=j===1&&load>-.26&&i%3!==1;
        for(let l=-1;l<=1;l++){
          const colour=tint(root,0x293670,between(.04,.62));
          const tip=tint(colour,l>0?0xc2d1f6:top,between(.42,.91));
          const point=flora.blade(margin,X,Y,Z,h*between(.68,1.12),(l===0?.054:.063)*breadth,
            a+l*2.07+.37*j,lean+l*.52,.31*lean-.37*l+.17*flick,colour,tip,software?1:l===0?3:2,false);
          if(flowering&&l===0)flora.flower(margin,point,a,.153*breadth,i%4===0?2:paint===warm?1:3,false);
          else if(j===0&&l===0&&i%2===0)flora.ear(margin,point,a,lean,colour,false);
        }
        flora.anchor(margin,grasses,old,Y)
      }
    }
    C.restore();
  }
  tile(sway(margin.finish('Grass outside the village'),grasses),29,39);
  if(hands&&turf)dressFarSites(hands,turf,{height:paintLevel,hit,shade,onLane,wet:(x,z)=>lake(x,z)<1.2});
  turf?.finish(scene);hands?.finish(scene);fire?.finish(scene);
  const grass=sway(meadow.finish('Wind over the field'),tips);
  // Build terrain last, once the projected footprints and indirect lighting are painted in.
  const tex=texture(C),n=size,g=new T.PlaneGeometry(size,size,n,n);g.rotateX(-PI*.5);
  const pts=g.attributes.position;
  for(let i=0;i<pts.count;i++){
    const x=pts.getX(i)+X0+size*.5,z=pts.getZ(i)+Z0+size*.5;
    pts.setXYZ(i,x,elevation[i],z);
  }
  // The field of view can now encompass several hills. Tiles keep their
  // shared border vertices, switching the interior to a coarser net at range.
  // Let the moon pick out the inclined faces of the ridges. Reuse the
  // same per-vertex values at both distances to avoid a band at the join.
  const earth=new T.MeshBasicMaterial({map:tex,vertexColors:true}), patches=[],side=34;
  const oilLight=software===true?{value:0}:paintSoil(earth,path,X0,Z0,size);
  for(let v=0;v<n;v+=side)for(let u=0;u<n;u+=side){
    const geometry=new T.BufferGeometry(),simp=[],raw=[],uv=[],points=[],tints=[];
    for(let j=0;j<=side;j++)for(let i=0;i<=side;i++){
      const p=u+i+(v+j)*(n+1),k=i+j*(side+1);
      const tex=g.attributes.uv;
      const x=pts.getX(p),z=pts.getZ(p);
      points.push(x,pts.getY(p),z);
      uv.push(tex.getX(p),tex.getY(p));
      const outer=ease(max(-z-58,z-38)/20);
      let light=0;
      if(outer>0&&u+i>0&&u+i<n&&v+j>0&&v+j<n){
        const dx=elevation[p-1]-elevation[p+1],dz=elevation[p+n+1]-elevation[p-n-1];
        const shade=(dx+dz*.75)/(2+.53*hypot(dx,dz));
        light=outer*shade;
      }
      tints.push(1+.71*light,1+.63*light,1+.45*light);
      if(i<side&&j<side)raw.push(k,k+side+1,k+1,k+side+1,k+side+2,k+1);
      if(i%2||j%2||i===side||j===side)continue;
      const d=side+1,bounds=i===0||j===0||i===side-2||j===side-2;
      if(bounds){
        const ring=[k,k+d,k+2*d,k+2*d+1,k+2*d+2,k+d+2,k+2,k+1];
        for(let l=0;l<8;l++)simp.push(k+d+1,ring[l],ring[(l+1)%8]);
      }else simp.push(k,k+2*d,k+2,k+2*d,k+2*d+2,k+2);
    }
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setAttribute('color',new T.Float32BufferAttribute(tints,3));
    geometry.setIndex(raw);geometry.computeBoundingBox();
    const coarse=new T.BufferGeometry();
    coarse.setAttribute('position',geometry.attributes.position);
    coarse.setAttribute('uv',geometry.attributes.uv);
    coarse.setAttribute('color',geometry.attributes.color);
    coarse.setIndex(simp);coarse.boundingBox=geometry.boundingBox;
    const land=new T.Mesh(geometry,earth);land.name='Äng och stenlagd byväg';
    land.frustumCulled=land.matrixAutoUpdate=false;
    scene.add(land);patches.push({land,near:geometry,far:coarse});
  }
  let followGround;
  if(software===true){
    // The wide landscape atlas is too coarse to show the hairs of the brush
    // under the player's feet. Drape a second, fine transparent glaze over it.
    const coat=document.createElement('canvas');coat.width=coat.height=768;
    const fine=coat.getContext('2d');fine.lineCap='round';
    for(let i=0;i<3800;i++){
      const x=smear(0,768),z=smear(0,768);
      const theta=.52*sin(x*TAU/768)+.71*cos(z*TAU/384)+smear(-.15,.15);
      const len=smear(14,86),dx=len*cos(theta),dz=len*sin(theta),w=smear(1.82,8.48);
      const bend=smear(-4,4);
      for(const xx of [x,x>677?x-768:x+768]){
        if(xx>768)continue;
        for(const zz of [z,z>677?z-768:z+768]){
          if(zz>857||zz>768&&z>89)continue;
          function line(y,width,col){
            fine.beginPath();fine.strokeStyle=col;fine.lineWidth=width;fine.moveTo(xx,zz+y);
            fine.quadraticCurveTo(xx+.56*dx-bend,zz+.54*dz+bend+y,xx+dx,zz+dz+y);fine.stroke();
          }
          line(w*.57,w*1.26,'#060d29a6');line(0,w,i%4?'#3857a261':'#b9ae555c');
          line(-w*.54,1.3,i%3?'#acccf698':'#fbe9a6b0');
          line(w*.07,.76,'#abd4ff4e');
            line(w*.24,.87,'#0e174a8f');
        }
      }
    }
    const oil=texture(fine,true);oil.repeat.set(37,37);
    // Only keep the fine glaze around the viewer. Reuse an indexed patch with
    // exactly the same world-space grid as the terrain so the glaze never lifts.
    const span=50,glaze=new T.PlaneGeometry(span,span,span,span);
    const relief=new T.Mesh(glaze,new T.MeshBasicMaterial({map:oil,transparent:true,opacity:.56,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,depthWrite:false}));
    relief.frustumCulled=false;
    let previousX,previousZ;
    followGround=(x,z)=>{
      const dx=max(X0+span/2,min(X0+n-span/2,Math.round(x/4)*4)),dz=max(Z0+span/2,min(Z0+n-span/2,Math.round(z/4)*4));
      if(previousX===dx&&previousZ===dz)return;
      previousX=dx;previousZ=dz;
      const pos=glaze.attributes.position,uv=glaze.attributes.uv,src=g.attributes.uv;
      for(let j=0;j<=span;j++)for(let i=0;i<=span;i++){
        const k=i+j*(span+1),ix=i+dx-span/2-X0,iz=j+dz-span/2-Z0;
        const p=ix+iz*(n+1);
        pos.setXYZ(k,pts.getX(p),pts.getY(p),pts.getZ(p));
        uv.setXY(k,src.getX(p),src.getY(p));
      }
      pos.needsUpdate=uv.needsUpdate=true;
    }
    followGround(0,22);
    relief.renderOrder=-5;relief.name='Strån i den våta färgen';scene.add(relief);
  }
  tile(grass,21,34);
  tile(oils.finish('Window in oil'),26,126);
  // Cull subpixel relief independently from the painted walls and roofs.
  tile(crests.finish('Raised edges'),14,software?17:31);
  tile(paint.finish('Saint-Rémy'),32,126);tile(ink.finish('Brushstroke'),26,93);
  if(!turf)water.finish('Stream and mill pond');
  // Water used to be walkable even with no visible path. The pass through
  // these bank colliders is also the pass used by the route planner.
  for(let z=-49.5;z<33;z++){
    if(Math.abs(z+13)<2)continue;
    const w=2*riverW(z);
    colliders.push({x:riverX(z),z,w,d:1,low:true})
  }
  const banks=[{x:26,z:-13,w:5.7,d:4,low:true}];
  const parapets=[-14.93,-11.07].map(z=>({x:26,z,w:12,d:.31,low:true}));
  // Never truncate the tail: NPC and orchard colliders are registered later.
  let previous=[];
  function crossing(open){
    if(open===built&&previous.length)return;
    for(const b of previous)colliders.splice(colliders.indexOf(b),1);
    previous=open?parapets:banks;colliders.push(...previous);
    built=open;masonryArch.visible=open;strokes.visible=open&&!hands;hands?.standing(open)
  }
  crossing(false);
  const catchLight=makeNightLight(scene,golden,height);
  // Every lamp and lit window, for whatever is painted in its light.
  // The candles he worked by, so that he can be seen from the gate.
  night?.lamp(-1.7,height(-3,15)+1.75,16.3,1.05);
  if(night)for(const p of catchLight.pools)night.lamp(p.x,p.y,p.z,p.count>1?(p.count===4?.8:1):.46,catchLight.special(p)?q=>q?.light?1:0:null);
  motes(golden,0xffab35,4.7,.41);
  // Light feathered along the line of the shutters. The neighbouring
  // windows flicker out of phase and the silhouette remains readable.
  const windowGlints=motes(new Float32Array(golden.length),0xfcd051,1.79,.31);
  const loops=smokepipes.length*7, smoke=motes(new Float32Array(loops*3),0xbfc6d7,3.27,.151,false);
  const seeds=[];
  for(let i=0;i<165;i++){
    let x=R(-43,41),z=R(-35,21);if(i<37){x=R(-12,10);z=R(5,21)}
    seeds.push([x,soil(x,z)+R(.55,2.4),z]);
  }
  for(let j=0;j<288;j++){
    const [branch]=sample(path.slice(oldPaths)),[x,z]=sample(branch);
    seeds.push([x,soil(x,z)+wild(.59,2.4),z])
  }
  const lights=motes(new Float32Array(seeds.length*3),0xffde74,.21,.9);
  // The atlas takes static bounce light. Painting the unlit lantern adds its own warm pool on the cobbles.
  const lampG=new T.PlaneGeometry(9.4,9.4,10,10);lampG.rotateX(-PI*.5);
  const lampP=lampG.attributes.position;
  for(let i=0;i<lampP.count;i++){
    const x=lampP.getX(i)+2,z=lampP.getZ(i)-4;
    lampP.setXYZ(i,x,soil(x,z)+.021,z);
  }
  const lamp=new T.Mesh(lampG,new T.MeshBasicMaterial({map:glowTex,color:0xffad48,depthWrite:false,transparent:true,blending:T.AdditiveBlending}));
  lamp.name='Lyktsken';scene.add(lamp);
  const paneG=new T.PlaneGeometry(3.43,2.47,12,10);paneG.rotateX(-PI*.5);
  const a=paneG.attributes.position;
  for(let i=0;i<a.count;i++){
    const x=4.47+a.getX(i),z=-6.5+a.getZ(i);
    a.setXYZ(i,x,paintLevel(x,z)+.041,z)
  }
  const pane=new T.Mesh(paneG,new T.MeshBasicMaterial({map:glowTex,color:0xffbd54,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0}));
  pane.name='Ljus under fönstret';scene.add(pane);
  let wheelTime=0,lastTick;
  function tick(t,state,camera,reduced=false){
    if(state)crossing(!!state.art?.some(a=>a.tag==='bridge'));
    if(camera){
      followGround?.(camera.position.x,camera.position.z);
      clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(clip);
      for(const {land,near,far} of patches){
        const g=land.geometry,box=g.boundingBox;
        land.visible=frustum.intersectsBox(box);
        const high=box.distanceToPoint(camera.position)<54;
        land.geometry=high?near:far;
      }
      for(const m of tilesInScene){
        const box=m.geometry.boundingBox;
        m.visible=frustum.intersectsBox(box)&&(m.userData.reach===Infinity||box.distanceToPoint(camera.position)<m.userData.reach);
      }
    }
    shores?.(state?.art?.some(a=>a.tag==='quay')?1:0);
    catchLight(t,state,camera);if(camera){turf?.tick(camera.position,frustum);hands?.tick(camera.position,frustum);fire?.tick(camera.position,frustum)}
    if(night){const at=globalThis.innerHeight||900,s=state||{};night.shared.gale.value=breeze.value;night.shared.alive.value=reduced?0:1;night.shared.tread.value=tread.value;night.tick(t,camera,{day:scene.userData.day||0,state:s,height:at*min(1.7,globalThis.devicePixelRatio||1)})}
    wake(t);
    for(let i=0;i<golden.length;i+=3){
      const q=t*.67+i*4.74;
      windowGlints.setXYZ(i/3,golden[i]+.095*sin(q),golden[i+1]+.077*sin(q*3.1),golden[i+2]+.066*cos(q))
    }
    windowGlints.needsUpdate=true;
    if(state&&t)pushAside(state.x??1e4,state.z??1e4,t);
    seconds.value=t;breeze.value+=(Number(!!state?.wind)-breeze.value)*.045;
    oilLight.value=state?.light?1:0;
    const dusk=1-.94*(scene.userData.day||0);for(const [m,k] of glows)m.opacity=k*dusk;
    pane.visible=!!state?.light;pane.material.opacity=(.55+.018*cos(4.5*t))*dusk;
    lamp.visible=!!state?.light;lamp.material.opacity=(.84+.053*cos(t*5))*dusk;
    const delta=max(0,min(.1,t-(lastTick??t)));lastTick=t;
    if(state?.mill&&!reduced)wheelTime+=delta*.35;
    if(!state?.mill)wheelTime=0;
    wheel.rotation.x=wheelTime;
    current.offset.set(-t*.042,-t*.095);
    for(let i=0;i<loops;i++){
      const p=smokepipes[Math.floor(i/7)],age=(t*.129+i*.1429+cos(i*.1)+2)%1;
      smoke.setXYZ(i,p[0]+age*age*2.35+.23*sin(age*13+t*.4),p[1]+age*4.9,p[2]+.16*sin(age*9+t));
    }
    smoke.needsUpdate=true;
    for(let i=0;i<seeds.length;i++){
      const p=seeds[i];lights.setXYZ(i,p[0]+.61*sin(i+t*.42),p[1]+.58*cos(56.1*i+t*.78),p[2]+.53*cos(i*71+t*.9));
    }
    lights.needsUpdate=true;
  }
  // The colour of the ground at a place, as it was painted.
  let sampled=null;
  function groundColour(x,z,out){
    if(sampled===null){const n=544,o=canvas(n);o.drawImage(C.canvas,0,0,n,n);const d=o.getImageData?.(0,0,n,n)?.data;sampled=d?{n,d}:false}
    if(!sampled)return null;const n=sampled.n,i=Math.floor((x-X0)/size*n),j=Math.floor((z-Z0)/size*n);if(i<0||j<0||i>=n||j>=n)return null;
    const q=(i+j*n)*4;return out.setRGB(sampled.d[q]/255,sampled.d[q+1]/255,sampled.d[q+2]/255,T.SRGBColorSpace);
  }
  tick(0);return {night,soil:groundColour,height,colliders,tick,pigment,masonry,riverX,crossing};
}
