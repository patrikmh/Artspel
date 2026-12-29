import * as T from 'three';
import {stuckLines} from './cast.js';
// Places where the picture has not dried. Thick, glossy pigment that slows the
// traveller, takes hold of a boot once, and is carried on as coloured steps.
const {sin,cos,min,max,hypot,exp,PI,abs}=Math,TAU=2*PI;
const sat=x=>min(1,max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x));
export const pools=[
 {x:.9,z:7.6,r:1.35,a:0xf6b91e,b:0xffe98a,c:0xb9741a},{x:-13.1,z:-6,r:1.3,a:0x1f6fd0,b:0x8fd0ff,c:0x123a86},
 {x:8.6,z:-13.4,r:1.25,a:0xf0762a,b:0xffd08a,c:0xa33a1c},{x:14,z:-3.6,r:1.15,a:0xf3ecd2,b:0xffffff,c:0x9fb6c9},
 {x:-19.6,z:-1.2,r:1.4,a:0x2f9a78,b:0xb8efb0,c:0x14564f},{x:-1.6,z:-19.4,r:1.1,a:0x7a55c4,b:0xd9b8ff,c:0x3a2480},
 {x:21.5,z:2.5,r:1.5,a:0xf6b91e,b:0xfff2a8,c:0xc05a1c},{x:-30,z:-12.6,r:1.5,a:0xd8433a,b:0xffb08c,c:0x7a1a35}
];
export function makeWetPaint(scene,land,{sound,say}={}){
  const gloss=new T.MeshPhongMaterial({vertexColors:true,shininess:95,specular:0xfff3d0,side:T.DoubleSide,emissive:0x1a1a1a});
  const c=new T.Color(),k=new T.Color();
  const free=(x,z)=>!land.colliders.some(b=>abs(b.x-x)<b.w/2+.5&&abs(b.z-z)<b.d/2+.5);
  const beds=pools.map((p,n)=>{
    // Ridges wind inward like the stars above, left by one full brush.
    const N=72,M=17,g=new T.BufferGeometry(),v=[],col=[],ix=[];
    for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
      const a=i/N*TAU,u=j/M,edge=1+.13*sin(3*a+n)+.08*sin(7*a+2*n)+.05*sin(13*a),q=p.r*u*edge,x=p.x+cos(a)*q,z=p.z+sin(a)*q;
      const groove=sin(3*a+u*19+1.4*sin(2*a+n)),fine=sin(9*a+u*47),body=smooth((1-u)*5);
      const h=.014+body*(.05+.03*groove+.011*fine)+.012*smooth((1-u)*14);
      v.push(x,land.height(x,z)+h,z);
      c.setHex(p.a).lerp(k.setHex(p.b),sat(.5*groove+.25*fine+.05)*.9).lerp(k.setHex(p.c),sat(-.75*groove-.25)*.85);
      if(sin(5*a-u*23)>.93)c.lerp(k.setHex(n%2?0xffd24a:0x2f6fc4),.6);
      c.toArray(col,col.length);
      if(i&&j){const b=j*(N+1)+i;ix.push(b-N-2,b-N-1,b,b-N-2,b,b-1)}
    }
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();
    const m=new T.Mesh(g,gloss);m.name='Våt färg';scene.add(m);
    return {...p,mesh:m,rest:g.attributes.position.array.slice(),cool:0,dirty:false,dents:[]};
  });
  // Coloured steps. Each print has a heel and a sole, and dries matt.
  const prints=[],shape=new T.Shape();shape.absellipse(0,.055,.052,.088,0,TAU);const heel=new T.Shape();heel.absellipse(0,-.083,.042,.048,0,TAU);
  const flat=new T.ShapeGeometry([shape,heel],10);flat.rotateX(-PI/2);
  for(let i=0;i<46;i++){const m=new T.Mesh(flat,new T.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.visible=false;m.renderOrder=2;scene.add(m);prints.push({m,t:0})}
  // Strings of pigment between the sole and the ground.
  const S=7,sg=new T.BufferGeometry(),sp=new Float32Array(S*8*2*3),si=[];
  for(let s=0;s<S;s++)for(let j=0;j<7;j++){const b=s*16+j*2;si.push(b,b+1,b+2,b+1,b+3,b+2)}
  sg.setAttribute('position',new T.BufferAttribute(sp,3));sg.setIndex(si);
  const strings=new T.Mesh(sg,new T.MeshBasicMaterial({side:T.DoubleSide}));strings.frustumCulled=false;strings.visible=false;scene.add(strings);
  const state={grip:1,stuck:0,pull:0,foot:1,load:0,tint:0,recent:0};
  let slot=0,saying=0,active=null,anchor=new T.Vector3(),previous,effort=0;
  function dent(b,x,z){b.dents.push({x,z,t:0});if(b.dents.length>7)b.dents.shift();b.dirty=true}
  function tick(t,{x,z,speed,trying,brush},hero){
    const dt=previous===undefined||t<previous?0:min(.2,t-previous);previous=t;
    let bed=null;state.recent=max(0,state.recent-dt);
    for(const b of beds){
      b.cool=max(0,b.cool-dt);const d=hypot(b.x-x,b.z-z);if(d<b.r*.98)bed=b;
      if(d<b.r*.62&&b.cool===0&&!state.stuck&&speed>.4&&!active){
        active=b;b.cool=95;state.stuck=2.9;effort=0;state.foot=hero.planted;const f=hero.feet[state.foot];anchor.copy(f);
        sound?.squelch?.(1);dent(b,f.x,f.z);state.saying=.55;
      }
      if(b.dirty){
        // Pressed marks fill in slowly. Paint has a long memory.
        const a=b.mesh.geometry.attributes.position;for(const q of b.dents)q.t+=dt;b.dents=b.dents.filter(q=>q.t<14);
        for(let i=0;i<a.count;i++){let y=b.rest[3*i+1];for(const q of b.dents){const e=hypot(b.rest[3*i]-q.x,b.rest[3*i+2]-q.z),l=1-q.t/14;y+=l*(-.055*exp(-((e/.1)**2))+.035*exp(-(((e-.17)/.06)**2)))}a.array[3*i+1]=max(y,b.rest[3*i+1]-.06)}
        a.needsUpdate=true;b.shade=(b.shade||0)+dt;if(b.shade>.12){b.mesh.geometry.computeVertexNormals();b.shade=0}
        if(!b.dents.length)b.dirty=false;
      }
    }
    if(state.saying>0){state.saying-=dt;if(state.saying<=0)say?.(stuckLines[saying++%stuckLines.length])}
    if(state.stuck>0){
      // Three heaves, each a little further. Walking on helps.
      effort+=dt*(trying?1.35:1);state.stuck=max(0,2.9-effort);
      const u=effort/2.9,k=u*3.2,beat=sat(sin((k%1)*PI));state.pull=u<.16?0:beat**1.4*(.45+.55*u);
      if(k%1<dt*1.6&&u>.2)sound?.squelch?.(.45);
      if(!state.stuck){state.pull=0;state.load=26;state.tint=active.a;state.recent=60;sound?.squelch?.(1.4,true);active=null;state.free=.5}
    }
    state.free=max(0,(state.free||0)-dt);
    if(bed&&!state.stuck){state.load=max(state.load,18);state.tint=bed.a;state.recent=60;if(!bed.last||hypot(bed.last[0]-x,bed.last[1]-z)>.34){bed.last=[x,z];dent(bed,x,z);if(speed>.3)sound?.squelch?.(.4)}}
    const target=state.stuck?0:bed?.46:1;state.grip=state.stuck?0:state.grip+(target-state.grip)*(1-exp(-dt*6));
    for(const f of hero.footprints||[]){
      if(state.load<1||bed)continue;
      const p=prints[slot++%prints.length],l=state.load/26;state.load-=1;
      p.t=0;p.life=26;p.a=.25+.7*l;p.m.visible=true;p.m.material.color.setHex(state.tint).lerp(k.setHex(0x27406f),(1-l)*.35);
      p.m.position.set(f.x,land.height(f.x,f.z)+.022,f.z);p.m.rotation.set(0,f.angle,0);
      const e=.2,sx=(land.height(f.x+e,f.z)-land.height(f.x-e,f.z))/(2*e),sz=(land.height(f.x,f.z+e)-land.height(f.x,f.z-e))/(2*e);
      p.m.rotation.order='ZXY';p.m.rotation.set(-Math.atan(sz)*-1*-1,f.angle,Math.atan(sx));p.m.scale.set(f.side?-1:1,1,1);
    }
    for(const p of prints)if(p.m.visible){p.t+=dt;const u=p.t/p.life;if(u>=1)p.m.visible=false;else p.m.material.opacity=p.a*(1-u*u)}
    const show=state.stuck>0||state.free>0;strings.visible=show;
    if(show){
      const f=hero.feet[state.foot],away=state.free>0&&!state.stuck,snap=away?state.free/.5:1;
      if(active)strings.material.color.setHex(active.a);
      const a=sg.attributes.position;
      for(let s=0;s<S;s++){
        const w=s/S*TAU,rx=.075*cos(w),rz=.11*sin(w),X=anchor.x+rx*1.5,Z=anchor.z+rz*1.5,Y=land.height(X,Z)+.05;
        const tx=f.x+rx*.8,tz=f.z+rz*.8,ty=max(Y,f.y+.03+.10*state.pull);
        for(let j=0;j<8;j++){
          const u=j/7,thin=.019*(1-.8*sin(u*PI)*sat(state.pull+(away?1:0)))*snap,sag=away?(1-snap)*.12*sin(u*PI):0;
          const px=X+(tx-X)*u,py=Y+(ty-Y)*u*snap-sag,pz=Z+(tz-Z)*u,o=(s*16+j*2)*3;
          a.array[o]=px-thin;a.array[o+1]=py;a.array[o+2]=pz;a.array[o+3]=px+thin;a.array[o+4]=py;a.array[o+5]=pz+thin*.6;
        }
      }
      a.needsUpdate=true;
    }
    return state;
  }
  return {tick,state,beds};
}
