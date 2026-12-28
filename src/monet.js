import {walkStudies} from './promenade.js';
import {makeHeron} from './heron.js';
import {paintSillage} from './sillage.js';
import {pondClues} from './reflets.js';
import {gardenSky,paintDay} from './heures.js';
import {makeShadows} from './ombres.js';
import {makeShoreWalk} from './sentier.js';
import {makeDragonfly} from './libellule.js';
import {paintLilies} from './nympheas.js';
import {pondGlaze,loadedBrush} from './paintfilm.js';
import {makeWater,floatingMarks} from './water.js';
import {makeBridge,bridgeHeight} from './pont.js';
import {makeNectar} from './butine.js';
import {lightStudy} from './lightstudy.js';
import {makeClos} from './clos.js';
import {makeMaison} from './maison.js';
import {makeSaules} from './saules.js';
import * as T from 'three';
import {Paint,sampler,tint,groundCanvas} from './pigment.js';
export * from './pigment.js';
const {sin,cos,min,max,hypot,abs}=Math,clamp01=x=>min(1,max(0,x));
function brokenColour(){
  const [rand,choose]=sampler(111);
  return groundCanvas(512,(ctx,n)=>{
    ctx.fillStyle='#efe6fa';ctx.fillRect(0,0,n,n);
    ctx.lineCap='round';
    const family=['#776da8','#ede996','#90abb9','#769485','#99b045','#e3ffff','#68886a','#b9acdf','#ffeecf','#ffffff'];
    const count=5100;
    for(let i=0;i<count;i++){
      const x=rand(0,n),y=rand(0,n);
      const size=rand(.2,1.3)*(i>count*.87?.52:1);
      let a=1.04+.56*cos(.062*x-.016*y);
      a+=rand(-.24,.23);
      const l=size*rand(6,21),w=size*rand(2,8),s=cos(a),t=sin(a);
      const k=Math.floor(rand(0,family.length));
      ctx.globalAlpha=rand(.15,.67);
      function hair(offset,width,len,c){
        const u=x-t*offset,v=y+s*offset;
        ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();
        ctx.moveTo(u,v);ctx.quadraticCurveTo(u+s*len*.46+t*w*.24,v+t*len*.46-s*w*.24,u+s*len,v+t*len);ctx.stroke();
      }
      hair(0,w,l,family[k]);
      hair(w*.38,w*.22,l*rand(.66,1.4),choose(family));
      if(i%3===0)hair(-w*.24,.58,l*1.1,'#ffeece');
    }
  });
}
export function makeMonet(scene,art){
  const [R,pick]=sampler(1899);
  const gold=0xf9da7a;
  const colliders=[];
  // Distances are shared by the waterline, paths, vegetation and footfalls.
  const bank=(x,z)=>hypot(x,.93*(z+2))-16.8+1.24*sin(x*.32)*cos(z*.36);
  const shoreY=(x,z)=>.043+.297*clamp01(bank(x,z)/2);
  const onPont=(x,z)=>abs(z+6)<1.17&&abs(x)<17;
  const height=(x,z)=>onPont(x,z)?bridgeHeight(x):shoreY(x,z);
  const wet=(x,z)=>!onPont(x,z)&&bank(x,z)<0;
  scene.add(new T.HemisphereLight(0xffefd7,0xa4a3e6,1.98));
  const sun=new T.DirectionalLight(0xffe6c1,1.7);sun.position.set(-6,13,-7);scene.add(sun);
  const sky=gardenSky(scene);
  const leafy=brokenColour();
  const garden={height:shoreY,bank,leafy,colliders};
  const banks=makeSaules(scene,garden),flowers=makeClos(scene,garden),house=makeMaison(scene,garden);
  const path=makeShoreWalk(scene,garden);
  // The actual pigments of Water Lilies form the underpainting below the moving glazes.
  const lake=makeWater(scene,bank,pondGlaze(art),onPont);
  const {surface,ripples,pond}=lake;
  const spots=new Paint(),wakes=new Paint();
  const water=[0x495e99,0x9392b7,0x567565,0x7584b1,0x92adba,0x365877,0x5169a1];
  const pale=[0xffffc1,0xbdd79c,0xf5c1c1,0xacc7c3,0x9aaabf,0xf3eeaa];
  const bridge=makeBridge(scene,colliders,onPont);
  const cast=makeShadows(scene,{...garden,onPont});
  const up=[0,1,0],filament=loadedBrush();
  function bristles(mesh){
    const g=mesh.geometry,uv=new Float32Array(g.attributes.position.count*2);
    for(let i=0;i<uv.length;i+=8){
      const v=(i/8%8)/8;
      uv.set([.003,v+.003,.003,v+.122,.997,v+.122,.997,v+.003],i);
    }
    g.setAttribute('uv',new T.BufferAttribute(uv,2));
    mesh.material.map=filament;mesh.material.forceSinglePass=true;return mesh;
  }
  for(let j=0;j<2060;j++){
    const x=R(-18,18),z=R(-19,15),width=R(.06,1.21),c=pick(water);
    spots.dash([x,.009,z],[x+width,.009,z+R(-.12,.12)],R(.016,.14),c,R(.012,.06),tint(c,pick(pale),.31),up);
  }
  const touches=spots.mesh(scene,'Touches d’eau',{transparent:true,opacity:.42,depthWrite:false});
  bristles(touches);touches.renderOrder=2;const drift=floatingMarks(touches,ripples);
  // A sun which exists only in the water.
  for(let j=0;j<126;j++){
    const y=R(-1,1),x=3.36+Math.sqrt(1-y*y)*R(-.82,.82),z=1.29+y*1.41;
    wakes.dash([x,.021,z],[x+R(.04,.48),.021,z+.024],R(.008,.047),pick([0xffdb94,0xfffcde,0xffefb7]),.018,gold,up);
  }
  const wake=wakes.mesh(scene,'Soleil',{transparent:true,opacity:.69,depthWrite:false});bristles(wake);wake.renderOrder=3;
  const glimmer=floatingMarks(wake,ripples);
  const lilies=paintLilies(scene,bank,ripples);
  const {float,anchor:rosette}=lilies;
  const heron=makeHeron(scene),sillage=paintSillage(scene,ripples);
  const dragonfly=makeDragonfly(scene),clues=pondClues(scene,ripples);
  for(const m of scene.children)if(m.name.startsWith('Reflet · '))m.layers.set(4);
  const studies=lightStudy(scene),nectar=makeNectar(scene),day=paintDay(scene,sun,sky);
  const walks=walkStudies(scene,ripples);
  let opened=0,last=0,unfurl=0,previous=false;
  function tick(t,s={},camera){
    const reset=t<last||last===0,dt=min(.55,max(0,t-last));last=t;
    scene.userData.walking=s.speed>.28;
    scene.userData.macro=camera?.userData?.loupe?1:camera?.userData?.closeView||0;
    studies(t,s,dt,camera);
    day(scene.userData.giverny);
    if((reset||!previous)&&s.awake)unfurl=reset||s.reduced?t:t+.36;
    previous=s.awake;
    const awake=!!s.awake&&(s.reduced||t>=unfurl);
    opened+=((awake?1:0)-opened)*(reset||s.reduced?1:1-Math.exp(-dt*2.21));
    if(s.study==='moment')opened=s.awake?1:0;
    lake.tick(t,{...s,awake},camera,opened);
    const gardenTime=s.reduced?0:t;
    if(pond.visible){
      float(gardenTime,{...s,bridge:onPont(s.x,s.z)},dt,reset);
      drift(gardenTime);
    }
    heron(t,s,camera);sillage(gardenTime,s);
    nectar(gardenTime,s,camera);
    clues(gardenTime,s,pond,rosette);
    path(gardenTime,camera);
    bridge(gardenTime,s,camera,pond.visible);
    cast(gardenTime,s,camera);
    lilies.open(opened);
    const a=gardenTime;
    dragonfly(a,opened,rosette.y,s.study==='moment',s.garden?.studies?.moment?.method==='sun');
    for(const id in walks)walks[id].render(t,s,camera);
    banks(gardenTime,s,camera);flowers(gardenTime,s,camera);house(gardenTime,s,camera);

    const {x:mist,y:summer,z:dusk}=scene.userData.giverny;
    wake.position.set(.24*sin(a*.75)-6.42*dusk,0,3.4*dusk-2.1*mist);
    wake.scale.z=1+dusk*.78;
    wake.material.opacity=.61-.46*mist+.24*dusk+.13*summer;
    surface.material.opacity=.586+.095*mist-.051*summer-.069*dusk;
    sun.intensity=1.7+.35*summer-.23*mist-.46*dusk;
    pond.uniforms.opacityPaint.value=surface.material.opacity;
    if(pond.visible)glimmer(a);
  }

  return {walks,colliders,height,tick,wet,bank,onPont,ripples,cameraFloor:shoreY,light:scene.userData.giverny};
}
