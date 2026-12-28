import {stars} from './starMap.js';
import * as T from 'three';
import {drawLine} from './oil.js';

const {PI,sin,cos,min,max,hypot}=Math;
const edge=t=>min(.9999,max(.0001,t));

const gold=['#ffd755','#ffbb2a','#fff38c','#ffd58a','#fffaca'];
const pearl=['#ffc559','#fff6aa','#ffeec2','#cae7ff','#b6dded'];
const colours={
 wind:[.74,.94,1.42],well:[.82,1,1.33],pond:[.87,1.1,1.3],quay:[.93,1.08,1.26],
 almond:[1.1,.89,1.23],grove:[.93,1.09,.92],crows:[1.12,.91,.72]
};

// Put a broken crescent of raised colour around each centre. The little
// dark undercut and pale edge come from the same stroke, including its bend.
function corona(g,x,y,r,seed,moon=false){
 let state=16424+seed;
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 g.save();g.translate(x,y);g.lineCap='round';
 if(!moon){
  const glow=g.createRadialGradient(0,0,0,0,0,r);
  if(glow){
   for(const [t,col] of [[0,'#ffffce'],[.18,'#ffb515a0'],[.54,'#ffc03552'],[1,'#ffdc4700']])glow.addColorStop(t,col);
   g.fillStyle=glow;g.fillRect(-r,-r,r*2,r*2)
  }
 }
 for(let i=0;i<(moon?420:153);i++){
  const u=random(),a=random()*2*PI;
  const radius=r*(moon?.43+.51*u:.02+1.07*u);
  const length=(.27+random()*.97)*(1-.65*u),width=r*(.012+random()*.07)*(moon?.62:1);
  const curl=(random()-.26)*.15*r,bend=.041*r*sin(seed+3*a);
  const palette=u<.41?gold:pearl;
  const ink=palette[Math.floor(random()*palette.length)];
  const amount=(1-.67*u)*(.48+.52*random())*(moon?.51:.85);
  function drag(offset,w,color,alpha,reach){
   g.beginPath();
   for(let j=0;j<=6;j++){
    const t=j/6*reach,h=a+t*length;
    const d=radius+curl*(t-.5)+bend*sin(PI*t)+offset;
    const X=d*cos(h),Y=d*sin(h);
    if(!j)g.moveTo(X,Y);else g.lineTo(X,Y)
   }
   g.lineWidth=w;g.strokeStyle=color;g.globalAlpha=amount*alpha;g.stroke()
  }
  drag(.32*width,width,'#513d5a',.69,1);
  drag(0,width,ink,.91,.94);
  drag(-.33*width,.27*width,'#fffde4',1,.43+random()*.5)
 }
 g.restore()
}

// Echo the wind with a second, much finer hand. Small variations in the
// loaded edge keep the width and direction of the filaments legible at rest.
export function laySky(g,w,h){
 let seed=34148;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 g.save();g.scale(w/1920,h/1520);
 const colors=['#142254','#17233f','#4682b3','#96bbcb','#dac677','#f4e3ac','#fff4be'];
 const paths=[
  [[-12,288],[232,794],[532,194],[801,295]],
  [[250,547],[605,480],[791,93],[1058,366]],
  [[744,524],[789,248],[1176,540],[989,570]],
  [[839,532],[914,934],[1331,436],[1401,684]],
  [[1347,827],[1616,731],[1739,755],[1952,525]]
 ];
 for(const [[a,b],[c,d],[e,f],[u,v]] of paths){
  const point=t=>{
   const s=1-t;
   return [s*s*s*a+3*s*s*t*c+3*s*t*t*e+t*t*t*u,s*s*s*b+3*s*s*t*d+3*s*t*t*f+t*t*t*v]
  };
  for(let i=0;i<165;i++){
   const k=r(),len=.019+.084*r(),offset=121*(r()-.5);
   const [x,y]=point(k),[X,Y]=point(k+len),[m,n]=point(k+len*.5);
   const z=hypot(X-x,Y-y)||1,dx=(Y-y)/z,dy=(x-X)/z;
   const width=1+r()*7,curl=11*(r()-.5);
   const stroke=(o,w,tone,alpha)=>{
    g.globalAlpha=alpha;g.lineWidth=w;g.strokeStyle=tone;g.beginPath();g.moveTo(x+dx*o,y+dy*o);
    g.quadraticCurveTo(2*m-.5*(x+X)+dx*(o+curl),2*n-.5*(y+Y)+dy*(o+curl),X+dx*o,Y+dy*o);
    g.stroke()
   };
   stroke(offset-width*.26,width*1.1,'#0e1842',.37);
   stroke(offset,width,colors[Math.floor(r()*colors.length)],.46);
   stroke(offset+width*.39,.85,'#d7e5d5',.41)
  }
 }
 g.restore()
}

function newTexture(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 return tex
}

function paper(scene,geometry,map,order){
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false,fog:false});
 mat.forceSinglePass=true;
 const mesh=new T.Mesh(geometry,mat);
 mesh.renderOrder=order;mesh.frustumCulled=false;scene.add(mesh);return mesh
}

// A glaze over just the front of the dome. It shares the dome's triangulation
// and animated UVs, so the halos never slide across the underlying stars.
// One draw call also works in the software rasterizer.
export function makeStellation(scene,dome,cols,rows){
 const {position,uv}=dome.attributes;
 // The moon spills beyond the reproduction onto the wraparound sky.
 const w=2160,h=1185,left=80,topMargin=128,scale=.8;
 const map=newTexture(w*scale,h*scale),g=map.image.getContext('2d');
 g.scale(scale,scale);g.translate(left,topMargin);
 stars.forEach(([x,y,r],i)=>corona(g,x,y,r,i));
 corona(g,1736,264,224,19,true);
 // Keep a clear margin at clamp points, including the two sides of the wrap.
 g.resetTransform();
 for(const x of [0,w*scale-8])g.clearRect(x,0,8,h*scale);
 for(const y of [0,h*scale-8])g.clearRect(0,y,w*scale,8);
 const points=[],indices=[],ids=[],owners=[],phase=[];
 const half=Math.ceil(cols*.145),width=2*half+1;
 const top=Math.floor(rows*.23);
 for(let j=top;j<=rows/2+2;j++)for(let i=cols/2-half;i<=cols/2+half;i++){
  const k=i+j*(cols+1),n=ids.length;
  points.push(position.getX(k),position.getY(k),position.getZ(k));
  ids.push(k);
  if(j>top&&i>cols/2-half)indices.push(n-width-1,n-1,n,n-width-1,n,n-width)
 }
 const geo=new T.BufferGeometry(),coords=new T.Float32BufferAttribute(new Float32Array(ids.length*2),2);
 const tint=new T.Float32BufferAttribute(new Float32Array(ids.length*3),3);
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('uv',coords);geo.setAttribute('color',tint);geo.setIndex(indices);
 const mesh=paper(scene,geo,map,-19);
 mesh.scale.setScalar(.866);mesh.material.vertexColors=true;mesh.material.opacity=.65;mesh.name='Stjärnornas kronor';
 const flags=[...stars.map(s=>s[3]),'letter'];
 const gleams=flags.map(()=>0);
 const pigments=flags.map(id=>colours[id]||[1,1,1]);
 const child=childStar(scene),daybreak=firstLight(scene);
 let previous;
 return (cam,t,state,still)=>{
  const dt=previous===undefined?0:max(0,min(.2,t-previous));
  const snap=still||previous===undefined||cam.userData.still===1;
  for(let i=0;i<flags.length;i++){
   const target=+(!!state?.[flags[i]]||!!state?.finished);
   gleams[i]=snap?target:gleams[i]+(target-gleams[i])*(1-Math.exp(-dt*2.7))
  }
  mesh.position.copy(cam.position);
  for(let j=0;j<ids.length;j++){
   const k=ids[j];
   const x=(uv.getX(k)*4096-1264)*(1920/1568),y=((1-uv.getY(k))*1700-713)*(1520/1241);
   coords.setXY(j,edge((x+left)/w),edge(1-(y+topMargin)/h));
   if(previous===undefined){
    let best=Infinity,owner=-1;
    for(let i=0;i<stars.length;i++){
     const [a,b,r]=stars[i],d=((x-a)**2+(y-b)**2)/(r*r);
     if(d<best){best=d;owner=i}
    }
    owners.push(x>1512?stars.length:owner);phase.push(.023*x+.015*y)
   }
   const i=owners[j],level=i===stars.length?.34+.28*gleams[i]:gleams[i];
   const light=.84+1.04*level+.1*sin(t*.88+phase[j]);
   const c=pigments[i];
   tint.setXYZ(j,light*(1+(c[0]-1)*level),light*(.95+(c[1]-.92)*level),light*(.79+(c[2]-.82)*level))
  }
  previous=t;coords.needsUpdate=tint.needsUpdate=true;
  child(cam,t,state,snap);daybreak(cam,dt,state,snap)
 }
}

// Let the visitor's actual drawing take the place of the empty eye of the
// spiral. Replay saved knots once per drawing, never rasterise on every tick.
function childStar(scene){
 let work,star,born;
 return (cam,t,state,snap)=>{
  const next=(state?.dawn||state?.finished)&&state.art?.find(a=>a.tag==='star'&&a.knots?.length);
  if(!next){if(star)star.visible=false;return}
  if(snap||!star?.visible)born=snap?t-3:t;
  if(next!==work){
   const map=newTexture(512,512);
   if(!star){
    star=paper(scene,new T.PlaneGeometry(1,1),map,-17);
    star.name='Pojkens stjärna';star.rotation.x=-.255;
   }else{star.material.map.dispose();star.material.map=map}
   const g=map.image.getContext('2d');
   corona(g,256,256,215,7);
   // Vincent adds his own answer at the crossing. Tapered strokes leave
   // the visitor's two oblique rays (and any embellishments) intact.
   g.save();g.translate(256,256);
   for(let i=0;i<4;i++){
    const length=[142,118,166,130][i];
    g.rotate(PI*.5);
    for(const [offset,width,lengthScale,ink] of [[4,15,1,'#ffb217cf'],[-2,8,.95,'#fff2a1'],[-5,2,.81,'#ffffea']]){
     g.fillStyle=ink;
     g.beginPath();g.moveTo(-width+offset,0);
     g.quadraticCurveTo(offset,26,offset*.35,-length*lengthScale);
     g.quadraticCurveTo(2+offset,-49,width+offset,0);
     g.fill()
    }
   }
   g.restore();
   let xmin=Infinity,ymin=Infinity,xmax=-Infinity,ymax=-Infinity;
   for(const path of next.knots)for(const [x,y] of path){
    xmin=min(xmin,x);xmax=max(xmax,x);ymin=min(ymin,y);ymax=max(ymax,y)
   }
   const scale=256/max(.1,xmax-xmin,ymax-ymin);
   for(const path of next.knots){
    const points=path.map(([x,y,w])=>[256+(x-(xmin+xmax)/2)*scale,256+(y-(ymin+ymax)/2)*scale,5+(w||10)*.83]);
    for(let i=1;i<points.length;i++){
     const [, , ,color,tool]=path[i];
     drawLine(g,points[i-1],points[i],1,1,points[i][2],color||next.color||'#ffcb41',tool||0,points[i-2])
    }
   }
   const core=g.createRadialGradient(256,256,1,256,256,90);
   if(core){
    core.addColorStop(0,'#fffde6');core.addColorStop(.21,'#fffab4fc');core.addColorStop(1,'#ffda4200');
    g.fillStyle=core;g.fillRect(166,166,180,180)
   }
   work=next
  }
  const u=min(1,max(0,(t-born)*.65));
  star.visible=true;star.position.copy(cam.position);
  star.position.y+=81;star.position.x-=9;star.position.z-=303;
  star.scale.setScalar((.35+.65*u*(2-u))*(66+1.34*sin(t*.71)));
  star.material.opacity=.97*u
 }
}

// A warm transparent scumble across the horizon. Keep the sky and its
// texture visible under the new light, with the strongest colour in the east.
function firstLight(scene){
 const night=scene.fog?.color.clone(),pink=new T.Color(0xd68274),lilac=new T.Color(0xa585ab);
 const suns=scene.children.filter(m=>m.isDirectionalLight||m.isHemisphereLight)
   .map(l=>({l,color:l.color.clone(),strength:l.intensity}));
 const warm=new T.Color(0xffcf99),opal=new T.Color(0xffe6d2);
 let mesh,level;
 function lightBand(){
  const map=newTexture(2048,256),g=map.image.getContext('2d');
  const wash=g.createLinearGradient(0,0,0,256);
  if(wash){
   for(const [t,col] of [[0,'#613a8c00'],[.22,'#bb5aa623'],[.46,'#ff83635d'],
        [.64,'#ffbb6fae'],[.74,'#ffcd85d3'],[.92,'#ff8b7974'],[1,'#da638200']])wash.addColorStop(t,col);
   g.fillStyle=wash;g.fillRect(0,0,2048,256)
  }
  let seed=381;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  g.lineCap='round';
  for(let i=0;i<1150;i++){
   const x=r()*2048,k=(r()+r())*.5,y=52+179*k+12*sin(x*.034)+8*cos(.07*x);
   const length=3+31*r(),bend=8*sin(x*.032+3*k)+r()*3;
   const shade=['#ffffac','#eb737d','#ffe2a8','#d195b2','#fffecd'][i%5];
   g.globalAlpha=.54*k;g.strokeStyle=shade;g.lineWidth=.85+4*r();
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+.58*length,y+bend,x+length,y+.57*bend);g.stroke()
  }
  const geo=new T.PlaneGeometry(1,1,112,4);
  const {position,uv}=geo.attributes,tint=new T.Float32BufferAttribute(new Float32Array(3*position.count),3);
  for(let i=0;i<position.count;i++){
   const lon=(uv.getX(i)-.5)*2*PI;
   const lat=(uv.getY(i)-.26)*.54+.019*sin(lon*4)+.011*cos(lon*11);
   const strength=.38+.66*(.5+.5*cos(lon-.44))**4;
   // The furthest crags are inside the dome. Carry a little dawn haze
   // in front of them as well, keeping the village street in the clear.
   // The cylinder stands beyond the walkable land. A camera-centred
   // sphere would cut a visibly sharp line through the fields.
   position.setXYZ(i,176*sin(lon),176*Math.tan(lat),-176*cos(lon));
   tint.setXYZ(i,strength,strength*.89,.79);
   uv.setXY(i,edge(uv.getX(i)),edge(uv.getY(i)))
  }
  geo.setAttribute('color',tint);
  const ring=paper(scene,geo,map,-18);
  ring.material.vertexColors=true;ring.name='Första ljuset';
  return ring
 }
 return (cam,dt,state,snap)=>{
  const next=+(!!state?.dawn||!!state?.finished);
  if(snap)level=next;
  level+=Math.sign(next-level)*min(Math.abs(next-level),dt*.47);
  if(!level&&!mesh)return;
  mesh??=lightBand();
  const f=level*level*(3-2*level);
  mesh.visible=f>0;scene.userData.firstLight=f;
  const water=state?.art?.find(work=>work.tag==='dawn')?.vision==='water';
  mesh.material.color.setRGB(water?.66:1,water?.94:1,water?1.54:1);
  mesh.position.y=cam.position.y;mesh.material.opacity=f*.59;
  mesh.rotation.y=-.018*f;
  if(night)scene.fog.color.copy(night).lerp(water?lilac:pink,.42*f);
  for(const {l,color,strength} of suns){
   l.color.copy(color).lerp(water?opal:warm,f*(l.isHemisphereLight?.38:.73));
   l.intensity=strength*(1+.18*f)
  }
 }
}
