import * as T from 'three';
import {stuckLines} from './cast.js';
import {mixPigment} from './strokes.js';
import {Paste,pasteMaterial,wander} from './pastose.js';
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
  const c=new T.Color(),k=new T.Color(),wet_=land.night&&pasteMaterial(land.night,{near:12,lod:40,fringe:0,gloss:.42});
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
    if(wet_){
      // Every ridge is one loaded touch, chasing the one in front of it round
      // and in, the way he left the light round his stars.
      const out=new Paste(n*977+5),r=out.r,at=(a,q)=>{const e=p.r*q*(1+.13*sin(3*a+n)+.08*sin(7*a+2*n)+.05*sin(13*a)),x=p.x+cos(a)*e,z=p.z+sin(a)*e;return [x,land.height(x,z),z]},A=new T.Color(p.a),B=new T.Color(p.b),D=new T.Color(p.c),N=g.attributes.normal.array;
      for(let i=0;i<v.length/3;i++){const s=N[i*3+1]<0?-1:1;c.setHex(p.a).lerp(D,.62);out.point([v[i*3],v[i*3+1]-.022,v[i*3+2]],[N[i*3]*s*.4,abs(N[i*3+1]),N[i*3+2]*s*.4],c)}out.face(...ix);
      for(let ring=0;ring<13;ring++){
        const q0=.97-ring*.073,around=TAU*p.r*q0,count=max(3,Math.round(around/.26));
        for(let i=0;i<count;i++)for(let two=0;two<2;two++){
          const a0=(i+r()*.7+two*.5)/count*TAU+ring*.6,L=(.30+.26*r())/max(.22,p.r*q0),q1=q0+(r()-.5)*.05,h=.030+.020*smooth((1-q0)*5)+.016*r()+two*.007,P=[],Q=[];
          for(let e=0;e<5;e++){const f=e/4,a=a0+L*f,m=at(a,max(.02,q1-.055*f*L*1.2));m[1]+=h+.012*sin(PI*f);P.push(m);const tilt=.22;Q.push([cos(a)*tilt*(two?1:-1)*.6,.96,sin(a)*tilt*(two?1:-1)*.6])}
          const w=r(),kind=two&&w<.55?1:w>.86?-1:0,col=wander(kind>0?B:kind<0?D:c.copy(A).lerp(B,.35*r()),r,.6);if(w>.80&&w<.83)col.setHex(n%2?0xffd24a:0x2f6fc4);
          out.touch(P,Q,p.r*.034*(kind?.62:1.05)*(.8+.5*r()),col,{temper:kind*.55});
        }
      }
      const wet=out.geometry({ranked:true}),m=new T.Mesh(wet,wet_);m.name='Våt färg';scene.add(m);
      return {...p,mesh:m,rest:wet.attributes.position.array.slice(),cool:0,dirty:false,dents:[]};
    }
    const m=new T.Mesh(g,gloss);m.name='Våt färg';scene.add(m);
    return {...p,mesh:m,rest:g.attributes.position.array.slice(),cool:0,dirty:false,dents:[]};
  });
  // Coloured steps. Each print has a heel and a sole, and dries matt.
  // Four soles: loaded and shiny at first, then only the tread, then bristle
  // marks where the last of it was dragged off the heel.
  const prints=[],soles=[0,1,2,3].map(n=>{
    const o=document.createElement('canvas');o.width=128;o.height=256;const g=o.getContext('2d'),h=i=>abs(sin((i+n*31)*12.9898)*43758.5453)%1,dry=n/3;
    g.save();g.beginPath();g.ellipse(64,84,37,66,-.05,0,TAU);g.ellipse(61,204,29,33,0,0,TAU);g.clip();
    g.fillStyle='rgba(190,190,190,'+(.95-.62*dry)+')';g.fillRect(0,0,128,256);
    g.lineCap='round';for(let i=0;i<120;i++){const x=20+88*h(i),y=250*h(i+200),l=14+34*h(i+400);g.strokeStyle=['rgba(255,255,255,','rgba(120,120,120,','rgba(225,225,225,'][i%3]+(.25+.6*h(i+90))+')';g.lineWidth=1+4*h(i+50);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+6*(h(i+7)-.5),y+l*.5,x+4*(h(i+9)-.5),y+l);g.stroke()}
    // The nails and bars of a walking boot hold no paint.
    g.globalCompositeOperation='destination-out';for(let y=30;y<150;y+=17){g.strokeStyle='rgba(0,0,0,'+(.5+.35*dry)+')';g.lineWidth=5;g.beginPath();g.moveTo(26,y+6);g.quadraticCurveTo(64,y-7,102,y+6);g.stroke()}
    for(const y of [190,205,220]){g.beginPath();g.moveTo(36,y);g.lineTo(88,y);g.stroke()}
    for(let i=0;i<70*dry+8;i++){g.beginPath();g.ellipse(20+88*h(i+600),250*h(i+700),2+7*h(i+800),2+10*h(i+900),0,0,TAU);g.fill()}
    g.restore();
    // Paint squeezed up along the edge, brightest where the moon finds it.
    if(n<2){g.lineWidth=5-2*n;g.strokeStyle='rgba(255,255,255,.95)';g.beginPath();g.ellipse(64,84,38,67,-.05,PI*.55,PI*1.7);g.stroke();g.beginPath();g.ellipse(61,204,30,34,0,PI*.5,PI*1.5);g.stroke();g.strokeStyle='rgba(70,70,70,.8)';g.beginPath();g.ellipse(64,84,38,67,-.05,-PI*.3,PI*.5);g.stroke()}
    if(n<3)for(let i=0;i<5;i++){g.fillStyle='rgba(230,230,230,.9)';g.beginPath();g.ellipse(12+104*h(i+40),20+225*h(i+60),2+3*h(i),2+4*h(i+3),0,0,TAU);g.fill()}
    const t=new T.CanvasTexture(o);t.anisotropy=4;return t;
  });
  const flat=new T.PlaneGeometry(.165,.335,2,4);flat.rotateX(-PI/2);
  for(let i=0;i<46;i++){const m=new T.Mesh(flat,new T.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));m.visible=false;m.renderOrder=2;scene.add(m);prints.push({m,t:0})}
  // Strings of pigment between the sole and the ground.
  const S=7,sg=new T.BufferGeometry(),sp=new Float32Array(S*8*2*3),si=[];
  for(let s=0;s<S;s++)for(let j=0;j<7;j++){const b=s*16+j*2;si.push(b,b+1,b+2,b+1,b+3,b+2)}
  sg.setAttribute('position',new T.BufferAttribute(sp,3));sg.setIndex(si);
  const strings=new T.Mesh(sg,new T.MeshBasicMaterial({side:T.DoubleSide}));strings.frustumCulled=false;strings.visible=false;scene.add(strings);
  const state={grip:1,stuck:0,pull:0,foot:1,load:0,tint:0,recent:0,colour:new T.Color(0x27406f)};
  // Two colours on one boot become a third.
  const mixed=new T.Color(),load=(hex,amount)=>{const had=state.load>1?min(1,state.load/18):0;if(!had)state.colour.setHex(hex);else state.colour.copy(mixPigment(state.colour,mixed.setHex(hex),amount/(had+amount)));state.tint=hex};
  let slot=0,saying=0,active=null,anchor=new T.Vector3(),previous,effort=0;
  function dent(b,x,z){b.dents.push({x,z,t:0});if(b.dents.length>7)b.dents.shift();b.dirty=true}
  // She carries the last colour into the next pool, and leaves some of it there.
  function smear(b,x,z,colour){
    const a=b.mesh.geometry.attributes.color,p=b.rest;
    for(let i=0;i<a.count;i++){const e=hypot(p[3*i]-x,p[3*i+2]-z);if(e>.5)continue;const k=.75*(1-e/.5)*(.6+.4*sin(p[3*i]*31+p[3*i+2]*23));if(k>.02){const q=wet_?2:1;c.setRGB(a.getX(i)**q,a.getY(i)**q,a.getZ(i)**q);mixPigment(c,colour,min(.85,max(0,k)),c);a.setXYZ(i,c.r**(1/q),c.g**(1/q),c.b**(1/q))}}
    a.needsUpdate=true;
  }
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
        a.needsUpdate=true;b.shade=(b.shade||0)+dt;if(b.shade>.12){if(!wet_)b.mesh.geometry.computeVertexNormals();b.shade=0}
        if(!b.dents.length)b.dirty=false;
      }
    }
    if(state.saying>0){state.saying-=dt;if(state.saying<=0)say?.(stuckLines[saying++%stuckLines.length])}
    if(state.stuck>0){
      // Three heaves, each a little further. Walking on helps.
      effort+=dt*(trying?1.35:1);state.stuck=max(0,2.9-effort);
      const u=effort/2.9,k=u*3.2,beat=sat(sin((k%1)*PI));state.pull=u<.16?0:beat**1.4*(.45+.55*u);
      if(k%1<dt*1.6&&u>.2)sound?.squelch?.(.45);
      if(!state.stuck){state.pull=0;load(active.a,1);state.load=26;state.recent=60;sound?.squelch?.(1.4,true);active=null;state.free=.5}
    }
    state.free=max(0,(state.free||0)-dt);
    if(bed&&!state.stuck){state.recent=60;if(!bed.last||hypot(bed.last[0]-x,bed.last[1]-z)>.34){bed.last=[x,z];if(state.load>3&&bed.key!==state.tint){smear(bed,x,z,state.colour)}load(bed.a,.55);state.load=max(state.load,18);dent(bed,x,z);if(speed>.3)sound?.squelch?.(.4)}}
    const target=state.stuck?0:bed?.46:1;state.grip=state.stuck?0:state.grip+(target-state.grip)*(1-exp(-dt*6));
    for(const f of hero.footprints||[]){
      if(state.load<1||bed)continue;
      const p=prints[slot++%prints.length],l=state.load/26;state.load-=1;
      p.t=0;p.life=26;p.a=.25+.7*l;p.m.visible=true;mixPigment(state.colour,k.setHex(0x27406f),(1-l)*.45,p.m.material.color);p.m.material.map=soles[(slot+(l<.45?2:l<.75?1:0))%soles.length];p.m.material.alphaTest=.02;
      p.m.position.set(f.x,land.height(f.x,f.z)+.034,f.z);p.m.rotation.set(0,f.angle,0);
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
