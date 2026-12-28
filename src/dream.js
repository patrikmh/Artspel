import {makeButterfly} from './lepidoptera.js';
import {interior,paintPlain,outerCoast} from './plateau.js';
import {makeLake} from './lake.js';
import {makePalace} from './palace.js';
import {makeElephant} from './pachyderm.js';
import {makeIris} from './iris.js';
import {paintShore} from './foreshore.js';
import {paintEnamel} from './enamel.js';
import {makePost} from './post.js';
import {makeSitting} from './sitting.js';
import {makeSupper} from './supper.js';
import {makeLacuna} from './lacuna.js';
import {makeProcession} from './procession.js';
import {coastSites,archBounds,arches} from './hours.js';
import {makeCompanions} from './companions.js';
import * as T from 'three';

// Three times of day arranged along a single line of coast.
export function makeDream(scene,art,portrait,headland,mirage,initialHour={}) {
  const {PI,sin,cos,abs,min,max,sqrt,hypot,exp}=Math,TAU=PI*2;
  let seed=903719;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const R=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
  const clamp=k=>min(1,max(0,k)),ease=k=>(k=clamp(k),k*k*(3-2*k));
  const mix=(a,b,q)=>a*(1-q)+b*q,colliders=[];
  const materials=new Map(),tone=c=>c.isColor?c:new T.Color(c);
  function basic(col){
    if(!materials.has(col))materials.set(col,new T.MeshBasicMaterial({color:col,fog:false,side:T.DoubleSide}));
    return materials.get(col);
  }
  function mapped(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d');draw(g,w,h);const t=new T.CanvasTexture(c);
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
  }
  function grad(g,x,y,w,h,stops){
    const bg=g.createLinearGradient(x,y,w,h);
    for(const [u,c] of stops)bg.addColorStop(u,c);return bg
  }
  function glow(g,x,y,w,h,color,clear='#00000000'){
    g.save();g.translate(x,y);g.scale(w,h);
    const v=g.createRadialGradient(0,0,0,0,0,1);v.addColorStop(0,color);v.addColorStop(1,clear);g.fillStyle=v;
    g.fillRect(-1,-1,2,2);g.restore()
  }
  function mesh(parent,g,m,x=0,y=0,z=0){
    const obj=new T.Mesh(g,m.isMaterial?m:basic(m));
    parent.add(obj);obj.position.set(x,y,z);return obj
  }
  function group(parent,x,y,z){const obj=new T.Group();obj.position.set(x,y,z);parent.add(obj);return obj}
  function strip(parent,colour,points,r,n=28){
    return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),n,r,7),colour)
  }
  function batch(){
    const pos=[],rgb=[],idx=[];
    const pt=(p,c)=>{pos.push(...p);const col=tone(c);rgb.push(col.r,col.g,col.b)};
    function face(a,b,c,d,base,top=base,end=top){
      const o=pos.length/3;
      pt(a,base);pt(b,base);pt(c,top);pt(d,end);idx.push(o,o+1,o+2,o,o+2,o+3)
    }
    function block(x,y,z,w,h,d,c,rot=0){
      const f=(a,b)=>[x+a*cos(rot)+b*sin(rot),y,z+b*cos(rot)-a*sin(rot)];
      const p=[f(-w/2,d/2),f(w/2,d/2),f(w/2,-d/2),f(-w/2,-d/2)],q=p.map(([x,y,z])=>[x,y+h,z]);
      const col=tone(c);
      for(let j=0;j<4;j++){
        const warm=(j===3||j===2),color=warm?col:col.clone().lerp(tone(0x2d2331),.7);
        face(p[j],p[(j+1)%4],q[(j+1)%4],q[j],color.clone().multiplyScalar(.77),color);
      }
      face(...q,col.clone().multiplyScalar(1.31));face(...p,0x44333b)
    }
    function finish(parent,name){
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);
      const m=mesh(parent,g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false}));
      m.name=name;return m
    }
    return {face,block,finish}
  }

  // The sky carries a very narrow band of lemon yellow between cold azure and the sea.
  const heavens=headland?null:mapped(1536,768,(g,w,h)=>{
    g.fillStyle=grad(g,0,0,0,h,[[0,'#10152c'],[.292,'#192e55'],[.355,'#005171'],[.392,'#046684'],[.411,'#288d97'],[.421,'#74b9ac'],[.443,'#c4c6a0'],[.463,'#ecd095'],[.48,'#eed09b'],[.494,'#bbd0b6'],[.499,'#a8c6b7'],[.519,'#b77344'],[1,'#563726']]);
    g.fillRect(0,0,w,h);
    for(let i=0;i<127;i++){
      const x=R(0,w),y=R(.428,.486)*h,l=R(6,130);
      glow(g,x,y,l,R(.8,6),pick(['#fff9ce18','#f0ddb516','#4e637611']));
    }
    for(let i=0;i<14000;i++){
      g.fillStyle=i%2?'#ffffff10':'#45244910';g.fillRect(R(0,w),R(.25,.55)*h,R(.4,2),1)
    }
  });
  // The two halves meet in the white village. Longitudes are unwrapped
  // from open water, keeping the cape off the seam of the panorama.
  const sphere=new T.SphereGeometry(160,192,72);
  let surround=headland||heavens;
  if(headland&&mirage){
    surround=mapped(3072,1024,(g,w,h)=>{
      const a=headland.image,b=mirage.image;
      g.drawImage(a,0,0,w/2+12,h);
      g.drawImage(b,w/2-12,0,w/2+12,h+6);
      // Feather the open sky over a wider span than the ridge. Keep
      // the village in a single exposure to protect its fine details.
      function fringe(x,y,width,height,source,u,sw,backwards){
        const c=document.createElement('canvas');c.width=width;c.height=height;
        const t=c.getContext('2d');
        t.drawImage(source,u,0,sw,height,0,0,width,height);
        t.globalCompositeOperation='destination-in';
        t.fillStyle=grad(t,0,0,width,0,backwards?[[0,'#0000'],[1,'#000']]:[[0,'#000'],[1,'#0000']]);
        t.fillRect(0,0,width,height);
        if(height<h){
          t.fillStyle=grad(t,0,0,0,height,[[0,'#000'],[.82,'#000'],[1,'#0000']]);
          t.fillRect(0,0,width,height)
        }
        g.drawImage(c,x,y)
      }
      fringe(w/2-12,0,24,h,a,1512,24,false);
      fringe(w-128,0,128,h,a,0,10,true);
      fringe(w/2-12,0,311,659,a,1511,24,false);
    })
  }
  if(headland){
    const {position:p,uv}=sphere.attributes;
    for(let i=0;i<p.count;i++){
      const u=1-uv.getX(i),v=uv.getY(i),rise=(v-.5)*PI;
      const az=1.11+(u-.5)*4.2+(u<.5?-1:1)*(PI-2.1)*ease((abs(u-.5)-.28)/.22);
      p.setXYZ(i,160*cos(rise)*sin(az),160*sin(rise),-160*cos(rise)*cos(az));
      const skyV=clamp(.19+rise*.83);
      uv.setXY(i,mirage?u:1-abs(2*u-1),.004+.992*skyV)
    }
  }
  const sky=mesh(scene,sphere,new T.MeshBasicMaterial({map:surround,side:T.BackSide,depthWrite:false,fog:false}));
  sky.name='Himlen före soluppgången';sky.frustumCulled=false;sky.renderOrder=-20;
  const halo=mapped(256,256,(g,w,h)=>{
    const light=g.createRadialGradient(128,128,0,128,128,128);
    for(const [s,col] of [[0,'#fffada'],[.1,'#ffecadc5'],[.18,'#ffcf717c'],[.48,'#ffc1772c'],[1,'#ffc17700']])light.addColorStop(s,col);
    g.fillStyle=light;g.fillRect(0,0,w,h)
  });
  const aura=new T.MeshBasicMaterial({map:halo,transparent:true,opacity:.93,depthWrite:false,fog:false,blending:T.AdditiveBlending});
  const sun=mesh(scene,new T.SphereGeometry(1.65,28,16),0xfffdda,-48,5.1,-71);
  const lamp=mesh(scene,new T.PlaneGeometry(33,33),aura,-46,5.1,-68);
  const stars=batch();
  for(let i=0;i<435;i++){
    const a=R(-PI,PI),p=R(.074,1.34),x=sin(a)*cos(p)*98,y=sin(p)*98,z=-cos(a)*cos(p)*98,r=i%14?.055:.19;
    const slice=(u,v)=>[x+cos(a)*u,y+v,z+sin(a)*u];
    stars.face(slice(-r,0),slice(0,r*1.65),slice(r,0),slice(0,-r*1.65),pick([0xfff2d2,0xfde5aa,0xf4f8fc]))
  }
  const night=stars.finish(scene,'Stjärnor från en annan timme');night.material.transparent=true;night.material.depthWrite=false;

  scene.add(new T.HemisphereLight(0xffefd5,0xe19366,1.25));
  const daylight=new T.DirectionalLight(0xffdfaa,2.52);daylight.position.set(-7,4.2,-4.32);scene.add(daylight);
  const bounce=new T.DirectionalLight(0x97e2fa,.53);bounce.position.set(6,3,7);scene.add(bounce);
  const coast=(x,z)=>min(z+18+.86*sin(x*.53)-1.5*cos(x*.21),60-abs(x)+1.4*cos(z*.31),60-z+1.6*sin(x*.31));
  const [bx,bz]=coastSites.boat;
  function height(x,z){
    const d=hypot(x,z);
    const floor=ease((d-4.01)/11)*(.14*cos(x*.41-z*.27)+.14*sin(z*.49+.16*x)+.094*cos(x*.51+z*.43));
    // A flat shelf within the dunes keeps the tidal pool level.
    const shelf=ease((hypot((x-bx)*.72,z-bz)-2.46)/1.44);
    return mix(-1.44,interior(x,z,mix(.032,floor,shelf)),ease((coast(x,z)+3.36)/3.96));
  }
  const gates=arches.map(({x,z,w,h,a})=>[x,z,w,h,a]);
  // A continuous sea with streaks of reflected sky. The animated UV offset
  // is small enough to leave the scalloped outline of the cove intact.
  const sea=mapped(1536,1536,(g,w,h)=>{
    g.fillStyle=grad(g,0,0,0,h,[[0,'#89b9a2'],[.27,'#468e8c'],[.48,'#185565'],[.68,'#418789'],[1,'#85b9a5']]);
    g.fillRect(0,0,w,h);
    for(let i=0;i<17400;i++){
      const c=pick(['#fff6bb34','#dbecc531','#36788357','#0d3a6036']);
      const x=R(0,w),z=R(0,h),r=R(1,33),weight=R(.35,1.3);
      g.fillStyle=c;
      if(i%3)g.fillRect(x,z,r,weight);
      else g.fillRect(x,z,weight,r*.6)
    }
    let seed=105;
    const unit=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296);
    // Warm sky broken up by the gaze of the sun, small ripples on the
    // near plane and empty, flat bands of light farther out.
    for(let i=0;i<5100;i++){
      const v=unit(),y=h*(.181+.276*v);
      const x=w*(.5-(.445-y/h)*.49+(unit()-.5)*(.022+.079*v)*unit());
      g.fillStyle=i%7?'#f7dd9c46':'#ffe6b692';
      g.fillRect(x,y,1+unit()*18,.31+unit()*.72);
    }
    for(let i=0;i<7300;i++){
      const x=w*(.24+unit()*.52),y=h*(.32+.34*unit());
      g.fillStyle=i%4?'#244d6436':'#deebc658';g.fillRect(x,y,.5+unit()*12,.26+unit()*.58);
    }
    const fade=g.createRadialGradient(w/2,h/2,179,w/2,h/2,651);
    for(const [t,c] of [[0,'#fff'],[.27,'#fffa'],[.66,'#fff3'],[1,'#fff0']])fade.addColorStop(t,c);
    g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,w,h);
  });
  const water=mesh(scene,new T.PlaneGeometry(172,172),new T.MeshBasicMaterial({map:sea,fog:false,transparent:true,depthWrite:false}),0,-.55,0);
  water.renderOrder=-15;water.rotation.x=-PI*.5;
  const cliffs=batch();
  // The headland is built in thin folded strata. The light/shade bands are
  // painted continuously across its relief, with individual chalk fissures.
  if(!headland){
  const rock=mapped(1024,384,(g,W,H)=>{
    g.fillStyle=grad(g,0,0,0,H,[[0,'#55523a'],[.14,'#897342'],[.17,'#d7ae5b'],[.45,'#edba62'],[.71,'#cd8c41'],[.84,'#735131'],[.96,'#3f3932'],[1,'#2c3634']]);g.fillRect(0,0,W,H);
    for(let i=0;i<780;i++){
      const x=R(-80,W),y=R(-70,H),r=R(5,140);
      g.beginPath();g.moveTo(x,y);
      const dx=R(7,74),dz=R(13,180);
      g.lineTo(x-r*.36,y+dz*.75);g.lineTo(x-r*.52,y+dz*.95);g.lineTo(x+dx-r*.4,y+dz);
      g.lineTo(x+dx*.2,y+R(1,35));g.closePath();
      g.fillStyle=pick(['#3f344911','#f5c45619','#fff9d720','#19173019']);g.fill();
    }
    for(let i=0;i<79;i++){
      const x=R(0,W),y=R(0,H*.82),d=R(33,196),k=R(8,53);
      g.beginPath();g.moveTo(x,y);g.lineTo(x-k*.21,y+d*.29);g.lineTo(x-k*.73,y+d*.77);g.lineTo(x-k*.65,y+d*.83);g.lineTo(x-k,y+d);
      g.strokeStyle=i%4?'#34252185':'#ffe299a6';g.lineWidth=R(.9,4);g.stroke()
    }
    for(let i=0;i<17000;i++){
      g.fillStyle=i%2?'#1e2c3a36':'#fffde24c';g.fillRect(R(0,W),R(0,H),R(.8,2.1),R(.7,3.2))
    }
  });
  const bluff=new T.PlaneGeometry(1,1,136,9);
  const cliffPoints=bluff.attributes.position,uvs=bluff.attributes.uv,colors=[];
  for(let i=0;i<cliffPoints.count;i++){
    const u=uvs.getX(i),v=uvs.getY(i),theta=TAU*u;
    const crest=.63+.31*cos(theta-.44)+.041*cos(theta*5)+.028*sin(theta*18)+.017*cos(theta*54);
    const h=max(.04,crest)*(1+.018*sin(71*theta))*10.71;
    const t=theta+.055*v,depth=1.05-.15*v**4+.05*sin(11*t)+.028*sin(41*t)+.018*sin(19*t);
    cliffPoints.setXYZ(i,33+26*depth*cos(theta),-.83+h*v,-46+14*depth*sin(theta));
    const facet=.54*sin(3*t-.52)+.31*cos(19*t+.22*v)+.19*sin(t*47)+.13*cos(t*63);
    const s=(.88+.41*facet)*(.74+.29*ease(v*2));
    colors.push(s,s*.93,.25+s*.69);
  }
  bluff.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh(scene,bluff,new T.MeshBasicMaterial({map:rock,side:T.DoubleSide,vertexColors:true,fog:false}));
  const reflected=bluff.clone(),rp=reflected.attributes.position;
  for(let i=0;i<rp.count;i++){
    const h=rp.getY(i);
    rp.setXYZ(i,rp.getX(i)-h*.85,-.543,rp.getZ(i)+1.85*h+.51*sin(h*5));
  }
  mesh(scene,reflected,new T.MeshBasicMaterial({map:rock,side:T.DoubleSide,color:0xb7af8e,transparent:true,opacity:.32,depthWrite:false,fog:false}));
  // Scratched limestone ledges on the other three shores. The upper seam
  // is shared between the ochre lip, the cooler vertical face and the cap.
  for(const [cx,cz,U,V,H] of [[-66,-17,18,8,7],[44,24,18,6,6],[-37,11,14,9,7],[13,42,30,9,8]]){
    const relief=new T.PlaneGeometry(1,1,132,11);
    const p=relief.attributes.position,uv=relief.attributes.uv,tint=[];
    for(let i=0;i<p.count;i++){
      const a=uv.getX(i)*TAU,v=uv.getY(i),f=1-(v>.99?1:v>.81?.17*v:.015*v);
      const flake=.064*cos(19*a+.46*v)+.033*sin(51*a-v*.62)+.071*cos(a*7);
      const h=H*(.51+.23*sin(a*3+2.81)+.11*sin(a*9)+flake);
      const d=f*(1+.035*sin(a*13+1.23*v)+.09*(1-v)+.014*cos(41*a-v));
      const y=v>.99?H*.37:-1+(1+h)*min(1,v*1.17);
      p.setXYZ(i,cx+U*d*cos(a)+.73*sin(5*a)*f,y,cz+V*d*sin(a));
      const edge=sin(a)*.37+cos(a)*.69+.96*flake;
      const light=ease(.49-.84*edge+.064*cos(a*51))*(.82+.14*cos(a*3));
      const k=1+.22*sin(29*a+v*1.8)+.24*cos(7*a)+.19*sin(46*a+.36*v);
      const warm=(.32+.81*light)*k;
      tint.push(warm,.15+.87*warm,.51+.49*warm);
      uv.setX(i,uv.getX(i)*(U>22?4:2));
    }
    relief.setAttribute('color',new T.Float32BufferAttribute(tint,3));
    rock.wrapS=T.RepeatWrapping;
    const bank=mesh(scene,relief,new T.MeshBasicMaterial({map:rock,side:T.DoubleSide,vertexColors:true,fog:false}));
    bank.name='Kalkens veck';
  }
  }
  for(let i=0;i<220;i++){
    const x=R(-21,17),z=R(-70,-18.5),w=R(.03,1.16);
    if(abs(x-(z-11)*.19)>R(.54,5.3))continue;
    cliffs.face([x,-.535,z],[x+w,-.535,z],[x+w,-.535,z+.19],[x,-.535,z+.19],0xffe7a5)
  }
  cliffs.finish(scene,'Klipporna på andra sidan bukten');
  const visitors=[],impressions=makeCompanions(scene,height,visitors);
  const inlet=mapped(2048,2048,(g,w,h)=>{
    g.setTransform(32,0,0,32,1024,1024);
    g.fillStyle=grad(g,-6,-22,5,21,[[0,'#b59355'],[.22,'#ae7b37'],[.365,'#996132'],[.47,'#774127'],[.61,'#573125'],[.94,'#261e26'],[1,'#30241d']]);g.fillRect(-32,-32,64,64);
    for(let i=0;i<730;i++){
      const x=R(-26,26),y=R(-25,22);
      glow(g,x,y,R(1,9),R(.025,.58),i%3?'#522b1d16':'#ffe7940c');
    }
    for(let j=0;j<2500;j++){
      const x=R(-23,23),z=R(-21,20),u=R(.25,7);
      g.lineWidth=R(.014,.059);g.strokeStyle=j%3?'#fff5b30a':'#59212112';
      g.beginPath();g.moveTo(x,z);g.bezierCurveTo(x+u*.36,z+.13,x+u*.78,z-.09,x+u,z+.01);g.stroke()
    }
    for(let i=0;i<62000;i++){
      g.fillStyle=i%2?'#fee0a716':'#6a32491f';
      g.fillRect(R(-22,22),R(-20,22),R(.015,.083),R(.024,.043));
    }
    // A shadow projected consistently to the south-east on the ground.
    function cast(points,col){
      g.fillStyle=col;g.beginPath();for(const [x,y,z] of points)g.lineTo(x+y*1.63,z+y*1.04);g.closePath();g.fill()
    }
    for(const [x,z,width,height,a] of gates){
      glow(g,x,z,width*.94,1.42,'#321a26be');
      const p=(u,v)=>[x+u*cos(a),v,z-u*sin(a)];
      for(const side of [-1,1]){
        const u=(width/2-.17)*side;
        glow(g,p(u,0)[0],p(u,0)[2],1.26,.68,'#301627d7');
        cast([p(u-.25,0),p(u+.25,0),p(u+.16,height),p(u-.16,height)],'#2b1834ca');
      }
      cast([p(-width*.5,height),p(width*.5,height),p(width*.5,height-.25),p(-width*.5,height-.25)],'#27193399')
    }
    glow(g,.34,.26,4.27,3.47,'#291619ed');
    // Low raking light across a high strand. The terrace cuts a precise
    // diagonal out of the ochre just as the distant water cuts the sky.
    g.beginPath();g.moveTo(-26,-13.6);g.lineTo(13,-6.4);g.lineTo(26,3);
    g.lineTo(26,20);g.lineTo(-26,22);g.closePath();
    g.fillStyle=grad(g,0,-12,0,9,[[0,'#21142640'],[.37,'#110e1a60'],[1,'#16152321']]);g.fill();
    glow(g,-6.3,5.64,4,5.6,'#ed9c364b');glow(g,.83,9,3.4,6.1,'#ad743779');
    g.beginPath();g.moveTo(-6,3.21);g.lineTo(-5.65,3.09);g.lineTo(3.97,9.29);g.lineTo(3.74,9.31);g.closePath();
    g.fillStyle='#0c080edf';g.fill();
    g.beginPath();g.moveTo(.35,7.13);g.lineTo(.52,7.04);g.lineTo(6.68,7.88);g.lineTo(6.67,7.95);g.closePath();
    g.fillStyle='#0c080ee8';g.fill();
    glow(g,-4.56,7.65,1.58,.65,'#0c090ede');
    g.beginPath();g.moveTo(-6,4.8);g.lineTo(-3.2,3.88);g.lineTo(-.04,6.41);g.lineTo(-5.08,7.52);g.closePath();
    g.fillStyle='#160f17d4';g.fill();
    glow(g,4.27,4.1,4,1.56,'#0d0a11fe');glow(g,3.2,4.7,1.9,.85,'#000000fa');
    g.beginPath();g.moveTo(2.31,5.01);g.lineTo(5.4,3.89);g.lineTo(8.33,4.37);g.lineTo(5.25,5.57);g.closePath();
    g.fillStyle='#0c080dcf';g.fill();
    // Two empty crutches and the portrait cast one joined silhouette.
    const [px,pz]=coastSites.moment;
    const prop=(u,h)=>[px+.925*u,h,pz-.38*u];
    cast([prop(-1.27,.68),prop(1.27,.68),prop(1.27,4.2),prop(-1.27,4.2)],'#160d20af');
    for(const side of [-1,1]){
      const x=side*1.72;
      cast([prop(x-.077,0),prop(x+.077,0),prop(x+.04,2.1),prop(x-.04,2.1)],'#140d1abf');
      cast([prop(x,1),prop(x+.06,1),prop(x+side*.41,1.69),prop(x+side*.36,1.69)],'#140d1aa4')
    }
    // A series of separate raking highlights, like scallops in the dry sand.
    const startSeed=seed;
    for(let i=0;i<247;i++){
      const x=R(-18,18),z=R(-15,13),d=R(.23,2.79);
      if(hypot(x,z)<3.54)continue;
      g.lineWidth=.016;g.strokeStyle='#ffcb6e25';g.beginPath();g.moveTo(x,z);
      g.quadraticCurveTo(x+d*.64,z+.11,x+d,z-.075);g.stroke();
      g.lineWidth=.035;g.strokeStyle='#29152125';g.beginPath();g.moveTo(x,z+.04);
      g.quadraticCurveTo(x+d*.64,z+.17,x+d,z-.031);g.stroke()
    }
    seed=startSeed;paintShore(g);
    for(let a=0;a<18;a++){
      const x=1.1*sin(a*.33),z=10-a*.407;
      g.save();g.translate(x+(a%2?.14:-.14),z);g.rotate(-.27*cos(a*.33));
      glow(g,0,0,.117,.17,'#572a258f');glow(g,.03,-.05,.082,.08,'#ffdea962');g.restore()
    }
    // Broad cold passages beside the light. The pools and casting
    // shadows follow the same projected direction as the people.
    glow(g,-9.6,9.36,5.29,1.22,'#cd67258e');
    glow(g,4.21,6.35,6.16,1.6,'#a9592678');
    glow(g,-1.11,4.45,3.8,1.56,'#ec923c40');
    glow(g,8.35,12.37,8.3,1.54,'#c778313b');
    for(const [x,z,r,a] of [[-4.45,5.32,1.05,.24],[12.35,5.6,.72,-.83],[-12.6,4.2,.76,.98]]){
      const p=(u,v,t)=>[x+(u*cos(a)+t*sin(a))*r,v*r,z+(t*cos(a)-u*sin(a))*r];
      cast([p(-1.43,0,0),p(1.43,0,0),p(1.43,0,-2),p(1.43,1.76,-2),p(1.43,1.76,0),p(-1.43,1.76,0)],'#1d1020e7');
    }
    for(const [x,z] of [[11.7,-6.5],[15.9,-4.9]]){
      cast([[x-.036,0,z],[x+.036,0,z],[x+.036,2.52,z],[x-.036,2.52,z]],'#150b1ae3');
    }
    cast([[11.7,2.44,-6.5],[13.8,1.9,-5.69],[15.9,2.45,-4.9],[15.9,1.31,-4.9],[13.8,.83,-5.66],[11.7,1.3,-6.5]],'#1b0c1bbf');
    impressions(g);
  });
  const sand=mapped(3072,2304,(g,w,h)=>{
    g.setTransform(24,0,0,24,1536,624);
    paintPlain(g,glow,grad);
    // Keep fine marks at their original texel density in the old cove.
    const ctx=inlet.image.getContext('2d');
    ctx.setTransform(1,0,0,1,0,0);
    ctx.globalCompositeOperation='destination-in';
    const fade=ctx.createRadialGradient(1024,1024,447,1024,1024,967);
    fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
    ctx.fillStyle=fade;ctx.fillRect(0,0,2048,2048);
    g.drawImage(inlet.image,-32,-32,64,64)
  });
  inlet.dispose();
  const land=new T.PlaneGeometry(128,96,192,144);land.rotateX(-PI*.5);land.translate(0,0,22);
  const lev=land.attributes.position;
  for(let i=0;i<lev.count;i++)lev.setY(i,height(lev.getX(i),lev.getZ(i)));
  // Remove submerged faces so the water can fade into the painted reflection.
  const coastIndex=[],triangles=land.index.array;
  for(let i=0;i<triangles.length;i+=3){
    const a=triangles[i],b=triangles[i+1],c=triangles[i+2];
    if(max(lev.getY(a),lev.getY(b),lev.getY(c))>-.55)coastIndex.push(a,b,c)
  }
  land.setIndex(coastIndex);
  const strand=mesh(scene,land,new T.MeshBasicMaterial({map:sand,fog:false}));

  // A silver crescent balances a pearl high over the cape. Both silhouettes
  // are solid shapes with curved bevels so their proportions change on a walk.
  const metal=new T.MeshPhongMaterial({color:0xd08b39,specular:0xffe6a4,shininess:47});
  const gold=new T.MeshPhongMaterial({color:0xffcc66,specular:0xffedb5,shininess:67});
  const dark=new T.MeshPhongMaterial({color:0x492c2a,specular:0xe79841,shininess:41});
  const silver=new T.MeshPhongMaterial({color:0xacd3c7,specular:0xfff8d8,shininess:84});
  const moon=group(scene,-1.62,6.31,-43.8);moon.rotation.z=-.37;
  const crescent=new T.Shape();
  crescent.moveTo(2.42,4.34);
  crescent.bezierCurveTo(-3.2,4.46,-5.7,-2.61,.62,-4.05);
  crescent.bezierCurveTo(-6.43,-4.51,-6.76,6.76,2.42,4.34);
  const blade=new T.ExtrudeGeometry(crescent,{depth:.38,bevelSegments:5,bevelSize:.063,bevelThickness:.14,curveSegments:55});
  mesh(moon,blade,gold);
  const moonRing=mesh(moon,new T.TorusGeometry(4.7,.023,6,104),gold,-.21,.41,0);
  const pearl=mesh(moon,new T.SphereGeometry(1.03,28,21),silver,.06,1.52,0);
  const glimmer=mesh(moon,new T.PlaneGeometry(6.6,6.6),aura,.14,1.76,.7);
  const moonStrings=batch();
  for(let i=0;i<21;i++){
    const u=i/20,a=u*1.67+PI*1.31,r=4.7;
    const x=r*cos(a)-.21,y=r*sin(a)+.41;
    const l=R(.38,1.79);
    moonStrings.block(x,y-l,0,.022,l,.022,0xd18d35);
    moonStrings.block(x,y-l,0,.077,.20,.077,i%3?0xffefb5:0xb33e24);
  }
  moonStrings.finish(moon,'Borttappade minuter');
  // Each very narrow arch holds a different hour. A set of steps grows
  // towards its own horizon and comes to a halt halfway to the next arch.
  const periods=[
    ['#0e2141','#394561','#d47e42','#ffd681','#56808a','#492f2a'],
    ['#2b8ab1','#6bc6d2','#ffe39d','#f9d573','#548a8e','#c57942'],
    ['#0d1626','#17294b','#40739c','#d49a6a','#334b61','#211e2c']
  ];
  const gates3D=[],portals=[];
  const stones=batch();
  for(const [j,[x,z,w,h,ang]] of gates.entries()){
    const root=group(scene,x,height(x,z),z);root.rotation.y=ang;
    const pivot=group(root,0,0,0);
    const epoch=mapped(768,1280,g=>{
      const W=384,H=640;
      g.scale(2,2);
      const [a,b,c,d,e,f]=periods[j];
      g.fillStyle=grad(g,0,0,0,H,[[0,a],[.34,b],[.53,c],[.59,d],[.592,e],[1,f]]);
      g.fillRect(0,0,W,H);
      const sunX=[.32,.68,.49][j]*W,sunY=[.57,.32,.217][j]*H;
      glow(g,sunX,sunY,146,146,'#ffe7a486');
      g.fillStyle=['#ffd586','#fffede','#ddf1f0'][j];g.beginPath();g.arc(sunX,sunY,[32,46,24][j],0,TAU);g.fill();
      if(j===2){
        for(let i=0;i<140;i++){
          g.fillStyle=i%4?'#fdfbe0bc':'#f1eab141';g.fillRect(R(0,W),R(0,H*.52),R(.25,2.6),R(.25,2.6))
        }
      }
      for(let i=0;i<150;i++){
        const X=R(0,W),Y=R(H*.595,H),v=(Y-H*.59)/H;
        g.fillStyle=abs(X-sunX)<v*118+35?'#fff5b080':'#fff9e42a';g.fillRect(X,Y,R(.3,52),R(.26,2))
      }
      for(const [distance,col] of [[.62,'#6e4647'],[.67,'#453243'],[.72,'#2d2132']]){
        g.beginPath();g.moveTo(-1,H);
        for(let i=0;i<=W;i+=3){
          const q=i/W;
          g.lineTo(i,H*(distance-.17*Math.cos(q*4.3+13*distance+j)*Math.sin(8*q+distance*23)*Math.sin(4*q+1)+.018*rand()))
        }
        g.lineTo(W,H);g.closePath();g.fillStyle=col;g.globalAlpha=.72;g.fill();g.globalAlpha=1;
      }
      // Each threshold frames another view of the same coast. The small
      // door in its vanishing point always contains the next day's light.
      if(mirage){
        const panel=j===0?headland.image:mirage.image;
        g.drawImage(panel,[834,142,692][j],234,604,786,0,0,W,H*.764);
        g.globalCompositeOperation='multiply';
        g.fillStyle=grad(g,0,0,0,H,[[0,['#734566','#a4d6ff','#302967'][j]],[.54,['#ff9b60','#fffdeb','#4267c3'][j]],[1,'#3e213f']]);
        g.fillRect(0,0,W,H*.764);g.globalCompositeOperation='source-over';
        glow(g,sunX,sunY-55,127,124,['#ff974d','#fffc99d3','#bfdfff79'][j]);
        g.fillStyle=['#fff5b4','#fffef2','#e1edff'][j];g.beginPath();
        g.arc(sunX,sunY-55,[28,44,21][j],0,TAU);g.fill();
        if(j===2)for(let k=1;k<146;k++){
          g.fillStyle=k%4?'#fffbd598':'#ffdfaaea';
          g.fillRect(188+184*sin(k*53),158+142*sin(k*11),k%5?1:2,k%5?1:2)
        }
      }
      const fg=grad(g,0,H*.704,0,H,[[0,['#ab5936','#e09d55','#3a3551'][j]],[.37,f],[1,'#261630']]);
      g.fillStyle=fg;g.fillRect(0,H*.704,W,.296*H);
      const cx=183+(j-1)*21,cy=H*.705;
      // The receding road twists like a ribbon of light.
      g.fillStyle=d;g.beginPath();g.moveTo(cx+6,cy);
      g.bezierCurveTo(cx+14,507,371,515,260,H);g.lineTo(26,H);
      g.bezierCurveTo(320,537,cx-3,513,cx-6,cy);g.closePath();g.fill();
      g.fillStyle='#221224bd';g.beginPath();g.moveTo(cx-9,cy);g.lineTo(cx+9,cy);
      g.lineTo(W,cy+54);g.lineTo(W,cy+68);g.fill();
      g.beginPath();g.moveTo(cx-11,cy);g.lineTo(cx-11,cy-24);g.arc(cx,cy-24,11,PI,TAU);
      g.lineTo(cx+11,cy);g.closePath();
      g.fillStyle=['#e7fcff','#0d1555','#ffbd70'][j];g.fill();
      g.strokeStyle='#2e1623';g.lineWidth=4;g.stroke();
      g.strokeStyle='#ffe794';g.lineWidth=1.1;g.stroke();
      // The date remains legible from the sundial.
      g.textAlign='center';g.fillStyle='#fff6cd';g.shadowColor='#210a17';g.shadowBlur=12;
      g.font='small-caps 31px Georgia, serif';g.fillText(arches[j].title,W*.5,228);
      g.font='52px Georgia, serif';g.fillText(arches[j].numeral,W*.5,189);g.shadowBlur=0;
      g.strokeStyle='#ffedb9aa';g.lineWidth=1;g.beginPath();
      g.moveTo(138,241);g.lineTo(246,241);g.stroke();
      for(let i=0;i<5;i++){
        const x=R(40,W*.91),y=R(.42,.52)*H;
        g.strokeStyle='#151727';g.lineWidth=.9;g.beginPath();g.moveTo(x-7,y-1);g.quadraticCurveTo(x-5,y-3,x,y+1);
        g.quadraticCurveTo(x+3,y-3,x+7,y-2);g.stroke();
      }
    });
    const ri=w*.426,centreH=h-ri-.29;
    const shape=new T.Shape();shape.moveTo(-ri,-.06);shape.lineTo(-ri,centreH);
    shape.absarc(0,centreH,ri,PI,0,true);shape.lineTo(ri,-.06);shape.closePath();
    const mirror=new T.ShapeGeometry(shape,31),a=mirror.attributes.position;
    for(let i=0;i<a.count;i++)mirror.attributes.uv.setXY(i,.01+.98*(a.getX(i)/ri*.5+.5),clamp(.015+a.getY(i)/(h-.21)*.97));
    const film=mesh(pivot,mirror,new T.MeshBasicMaterial({map:epoch,fog:false,side:T.DoubleSide}),0,0,0);
    const bits=batch();
    for(const d of [-1,1]){
      const u=d*(ri+.127);
      bits.block(u,-.19,0,.30,centreH+.23,.42,0xc17b35);
      bits.block(u,.06,.237,.135,centreH,.033,0xf5c678);
      bits.block(u-d*.122,.19,.246,.035,centreH-.24,.034,0xecc476);
      for(const [floor,width,H,c] of [[-.19,.76,.36,0x6a3e32],[.144,.66,.095,0xf3bd6a],[.232,.52,.174,0xb36132],[centreH-.29,.46,.075,0x643127],[centreH-.19,.55,.13,0xe8a958],[centreH-.05,.64,.084,0x87502c]]){
        bits.block(u,floor,0,width,H,width,c);
      }
      for(let i=0;i<9;i++)bits.block(u,.66+(centreH-.93)*i/9,.244,.092,.03,.044,0x914128);
    }
    const arch=(radius,depth,cells,cols)=>{
      for(let i=0;i<cells;i++){
        const a=i*PI/cells,b=a+.994*PI/cells;
        const p=(u,r,z)=>[cos(u)*r,centreH+sin(u)*r,z];
        const e=radius+depth;
        const col=cols[i%cols.length];
        bits.face(p(a,radius,.227),p(b,radius,.227),p(b,e,.227),p(a,e,.227),0xa95423,col);
        bits.face(p(a,radius,-.227),p(b,radius,-.227),p(b,e,-.227),p(a,e,-.227),col,0xfbce6b);
        bits.face(p(a,radius,-.227),p(b,radius,-.227),p(b,radius,.227),p(a,radius,.227),0x6f3a29,0x513039);
        bits.face(p(a,e,-.227),p(b,e,-.227),p(b,e,.227),p(a,e,.227),0xffcf81,col)
      }
    };
    arch(ri-.034,.31,31,[0xe69d42,0xffdb87,0xefa94a]);
    const archWire=new T.TorusGeometry(ri+.23,.038,7,48,PI);
    mesh(pivot,archWire,gold,0,centreH,.251);
    mesh(pivot,new T.TorusGeometry(ri-.012,.028,6,48,PI),metal,0,centreH,.245);
    bits.block(0,h-.51,.013,.24,.63,.66,0xe59a42);
    bits.finish(pivot,'Ögonblick '+(j+1));
    const orb=mesh(pivot,new T.SphereGeometry(.198,16,10),j===2?silver:gold,0,h+.25,.01);
    const steps=batch(),marks=batch(),treads=[];
    // A slender brass clock follows the curve of the stone, unnumbered.
    for(let m=0;m<=30;m++){
      const a=m*PI/30,r=ri+.022,long=m%5===0,dx=cos(a),dy=sin(a);
      const mark=(d,p)=>[(r+d)*dx-p*dy,centreH+(r+d)*dy+p*dx,.236];
      const l=long?.21:.082,w=long?.021:.009;
      marks.face(mark(.01,-w),mark(l,-w),mark(l,w),mark(.01,w),0x6a2a19,0x542011)
    }

    for(const d of [-1,1]){
      const r=d*(ri+.125);
      mesh(pivot,new T.CylinderGeometry(.076,.097,centreH-.54,12),metal,r,centreH/2,.281);
      for(const y of [.42,centreH-.35])
        mesh(pivot,new T.CylinderGeometry(.107,.127,.089,12),gold,r,y,.281)
    }
    marks.finish(pivot,'En halv urtavla');
    let dir=j===0?-1:1;
    for(let k=0;k<22;k++){
      const u=k/21,px=dir*(ri+.48+u*3.53+sin(PI*u)*.73),pz=-1+2.31*sin(u*4.4+j*.79);
      const py=u*h*1.27+.11*sin(TAU*u*1.4);
      treads.push([px,py,pz]);
      steps.block(px,py,pz,1.04-.37*u,.135,.548*(1-.45*u),k%2?0xe8a85c:0xedc178,u*2.35);
      if(k%2===0)steps.block(px,py-2.64*u-.23,pz,.032,2.64*u+.23,.032,0x6a392a);
    }
    const stair=steps.finish(root,'Trappan som förlorade sin vägg');
    stair.raycast=()=>{};
    stair.material.transparent=true;
    stair.material.forceSinglePass=true;
    const portal={x,z,w:w+.08,d:.52,yaw:ang};
    portals.push(portal);
    gates3D.push({root,pivot,ang,orb,film,stair,treads,portal});
    colliders.push(archBounds(arches[j]));
  }

  // A brass tide dial, concentric inlaid rings and twelve engraved hour lines.
  const stamp=mapped(768,768,(g,w,h)=>{
    const fill=g.createRadialGradient(320,259,0,384,384,464);
    [[0,'#83baae'],[.52,'#27656d'],[.75,'#174457'],[1,'#291e2e']].forEach(([a,c])=>fill.addColorStop(a,c));
    g.fillStyle=fill;g.fillRect(0,0,w,h);
    for(let i=0;i<2300;i++){
      const x=R(0,w),y=R(0,h);
      g.fillStyle=i%2?'#fff8c42e':'#23264041';g.fillRect(x,y,R(.7,12),R(.3,1.9));
    }
    g.translate(384,384);
    for(const [r,tone,width] of [[373,'#c67534',10],[368,'#ffe6a0',2],[348,'#9b7952',2],[306,'#dbc180',2],[263,'#ffecb9',1],[232,'#987450',1],[221,'#f9d68e',3],[87,'#e4b46c',1]]){
      g.strokeStyle=tone;g.lineWidth=width;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()
    }
    for(let i=0;i<60;i++){
      const major=i%5===0;
      g.fillStyle=major?'#ffe9a7':'#ce9454';g.fillRect(major?-3:-1,-344,major?6:2,major?35:13);
      if(major){
        g.textAlign='center';g.textBaseline='middle';g.font='34px Georgia, serif';
        g.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-285);
        g.beginPath();g.moveTo(0,-208);g.lineTo(28,-52);g.lineTo(0,-21);g.closePath();g.fillStyle='#ffdf95';g.fill();
        g.beginPath();g.moveTo(0,-208);g.lineTo(-28,-52);g.lineTo(0,-21);g.closePath();g.fillStyle='#a46132';g.fill()
      }
      g.rotate(TAU/60)
    }
  });
  const dial=group(scene,0,.025,0);
  const disc=mesh(dial,new T.CircleGeometry(3.13,96),new T.MeshBasicMaterial({map:stamp,fog:false}),0,.051,0);disc.rotation.x=-PI*.5;
  mesh(dial,new T.CylinderGeometry(3.157,3.271,.31,96),metal,0,-.116,0);
  for(const [r,t] of [[3.14,.047],[3.23,.019],[1.84,.018]]){
    const l=mesh(dial,new T.TorusGeometry(r,t,6,104),gold,0,.056,0);l.rotation.x=-PI*.5;
  }
  const pointer=group(dial,0,.076,0),hand=batch();
  hand.face([-.16,0,.134],[.16,0,.134],[0,2.01,-.63],[0,2.01,-.63],0x925020,0xffebad);
  hand.face([.16,0,.134],[.004,0,-1.47],[0,2.01,-.63],[0,2.01,-.63],0x652c24,0x9b4832);
  hand.face([-.16,0,.134],[.004,0,-1.47],[0,2.01,-.63],[0,2.01,-.63],0xdb8941,0xffcf6c);
  hand.finish(pointer,'Solvisare');
  const shade=group(dial,0,.06,0),silhouette=batch();
  silhouette.face([-.18,0,.14],[.18,0,.14],[.004,0,-3.06],[0,0,-3.06],0x251821,0x180f1e);
  silhouette.finish(shade,'Den fria skuggan');
  colliders.push({x:0,z:-.46,w:.37,d:1.47});
  const satellites=group(dial,0,2.321,-.36);
  const jewel=mesh(satellites,new T.SphereGeometry(.192,22,18),gold);
  const glint=mesh(satellites,new T.PlaneGeometry(2.11,2.11),aura);
  glint.raycast=()=>{}; // The transparent halo is not part of the dial's hit area.
  const orbit=mesh(satellites,new T.TorusGeometry(.61,.018,6,54),gold);
  const orbitB=mesh(satellites,new T.TorusGeometry(.75,.011,6,54),silver);
  for(let j=0;j<12;j++){
    const a=TAU*j/12;
    const pin=mesh(dial,new T.SphereGeometry(.047,8,6),gold,cos(a)*3.073,.092,sin(a)*3.073)
  }
  // Three flexible enamel faces hang over slabs at the edge of the bay.
  // Their hands and hour marks are embedded in the same curved parametric surface.
  const shadeTex=mapped(128,128,g=>glow(g,64,64,63,63,'#150c24fe'));
  const fallen=[],faces=[];
  const timber=mapped(256,384,(g,W,H)=>{
    g.fillStyle=grad(g,0,0,W,H,[[0,'#805529'],[.47,'#4c2b19'],[1,'#291810']]);g.fillRect(0,0,W,H);
    for(let i=0;i<2400;i++){
      const x=R(0,W),y=R(0,H);
      g.fillStyle=i%3?'#140e180d':'#fed89e08';g.fillRect(x,y,R(.7,1.9),R(3,40))
    }
    glow(g,172,102,134,212,'#0c090ddc');
  });
  const grain=mapped(256,512,(g,w,h)=>{
    g.fillStyle='#ffecc7';g.fillRect(0,0,w,h);
    for(let j=0;j<320;j++){
      const x=(j*31.7)%w,y=(j*113.55)%h,len=9+59*(.5+.5*sin(j*114));
      g.strokeStyle=j%3?'#37182969':'#ffd68e79';g.lineWidth=.56+1.53*sin(j)*sin(j);
      g.beginPath();g.moveTo(x,y);
      g.bezierCurveTo(x+2*sin(x),y+len*.22,x+7*cos(y),y+.71*len,x+5*sin(y),y+len);g.stroke();
    }
  });
  grain.wrapT=T.RepeatWrapping;
  const panels=new T.MeshBasicMaterial({map:timber,vertexColors:true});
  const branchMats=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  // A tapered spline in the round with its own raking light. The cross
  // section twists around the fibres and follows the branch all the way up.
  function olive(root,pts,widths){
    const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
    const n=(pts.length-1)*6,m=12,geo=new T.TubeGeometry(path,n,1,m);
    const att=geo.attributes.position,RGB=[];
    for(let i=0;i<=n;i++){
      const t=i/n,k=min(pts.length-2,Math.floor(t*(pts.length-1))),f=t*(pts.length-1)-k;
      const p=path.getPoint(t),r=mix(widths[k],widths[k+1],f);
      const tangent=path.getTangent(t).normalize(),side=new T.Vector3(0,0,1).cross(tangent).normalize();
      const depth=new T.Vector3().crossVectors(tangent,side).normalize();
      for(let j=0;j<=m;j++){
        const a=j*TAU/m+t*.29,crag=1+.088*sin(5*a+6*t)+.06*sin(3*a-t*15);
        const u=side.clone().multiplyScalar(cos(a)).addScaledVector(depth,sin(a));
        const loc=p.clone().addScaledVector(u,r*crag);
        att.setXYZ(i*(m+1)+j,loc.x,loc.y,loc.z);
        const shade=clamp(.27-.43*u.x+.53*u.y+.13*u.z+.13*sin(5*a+6*t)-.12*sin(8*a+4*t));
        const tint=tone(0x201e1e).lerp(tone(0xb69b69),shade*shade);
        RGB.push(tint.r,tint.g,tint.b);
      }
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(RGB,3));
    const bark=geo.attributes.uv;
    for(let k=0;k<bark.count;k++)bark.setXY(k,bark.getY(k),bark.getX(k)*2.6);
    mesh(root,geo,new T.MeshBasicMaterial({map:grain,vertexColors:true,side:T.DoubleSide}));
  }
  const tree=group(scene,-6.04,height(-6.04,3.06),3.06);
  tree.name='Olivträdet som håller kvar morgonen';
  olive(tree,[[0,-.25,0],[.09,1,.04],[.37,2.52,-.08],[.48,3.55,0],[.51,4.53,.1],[.35,5.81,.16],[.41,6,.22]],[.44,.32,.246,.18,.19,.175,.094]);
  olive(tree,[[.39,3.44,0],[.89,3.78,0],[1.84,4.11,.05],[2.67,4.53,.02],[3.38,4.56,.04],[4.43,4.72,-.03],[5.01,4.70,-.06]],[.214,.168,.126,.094,.084,.061,.025]);
  olive(tree,[[1.81,4.11,.05],[2.15,4.48,-.04],[2.26,4.71,-.09],[2.66,5.03,.01]],[.086,.053,.041,.013]);
  olive(tree,[[.39,5.39,.12],[.36,5.75,.11],[.23,5.97,.16]],[.113,.079,.014]);
  olive(tree,[[.18,.16,.03],[-.17,.13,.34],[-.61,.03,.43],[-1.42,.01,.58]],[.31,.16,.117,.017]);
  olive(tree,[[.15,.28,0],[.64,.046,.09],[1.34,.04,.13]],[.31,.106,.017]);
  colliders.push({x:-5.84,z:3.06,w:.74,d:.65});
  contact(-5.4,height(-5.4,3.06)+.048,3.4,4.1,1.62);
  for(const [j,[x,z,r,turn]] of [[-4.45,5.32,1.05,.24],[12.35,5.6,.72,-.83],[-12.6,4.2,.76,.98]].entries()){
    const root=group(scene,x,height(x,z),z);root.rotation.y=turn;root.scale.setScalar(r);
    const plinth=new T.BoxGeometry(2.84,1.84,2,4,5,4),planes=[];
    const pl=plinth.attributes.position,n=plinth.attributes.normal;
    for(let i=0;i<pl.count;i++){
      const k=ease((pl.getY(i)+1)*.64);
      const side=clamp(.24-.64*n.getX(i)+.83*n.getY(i)-.23*n.getZ(i));
      const l=.35+.44*k+side*1.43;
      planes.push(l,l*(.98+.11*side),l*(1.72-.88*side));
    }
    plinth.setAttribute('color',new T.Float32BufferAttribute(planes,3));
    mesh(root,plinth,panels,0,.746,-1);
    mesh(root,new T.BoxGeometry(2.92,.109,2.1),metal,0,1.691,-1);
    mesh(root,new T.BoxGeometry(2.85,.04,2.09),gold,0,1.765,-1);

    contact(x+1.12*r,height(x,z)+.089,z+.75,6.6*r,3.8*r);
    const front=.34*r;
    colliders.push({x:x-sin(turn)*r,z:z-cos(turn)*r,w:2.85*r,d:2.21*r,
      cameraBox:{x:x-sin(turn)*(r-front/2),z:z-cos(turn)*(r-front/2),w:2.98*r,d:2.21*r+front,yaw:turn}});
    const enamel=mapped(768,768,(g,w,h)=>paintEnamel(g,w,h,j));
    const pos=[],uv=[],idx=[],taps=[],varnish=[];
    for(let k=0;k<=26;k++)for(let n=0;n<=76;n++){
      const radius=k/26,a=n*TAU/76,X=radius*cos(a),Y=radius*sin(a),base=pos.length/3;
      const skirt=ease((Y+.025)/.77),across=X*(1.14-.78*skirt)+.61*skirt-.10+.093*sin(Y*4.8);
      const bend=Y+.42-.084*cos(4*X)-.15*X;
      const vertical=1.857-(.99+.27*skirt)*max(0,bend)+.047*X+.09*max(0,-bend);
      const sheen=.95-.29*skirt+.30*sin(5*X+7*Y)+.36*exp(-70*(bend-.025)**2);
      varnish.push(sheen,.93*sheen,.93*sheen);
      const offset=bend<0?bend*1.43:.078+.156*(1-exp(-13*bend))+.071*sin(X*3.3+Y)+.052*skirt*sin(X*9);
      taps.push([across,vertical,offset,max(0,bend)]);
      pos.push(across,vertical,offset);uv.push(.5+.498*X,.5-.498*Y);
      if(k<26&&n<76)idx.push(base,base+1,base+77,base+1,base+78,base+77)
    }
    const geo=new T.BufferGeometry();geo.setIndex(idx);
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new T.Float32BufferAttribute(varnish,3));
    const att=new T.Float32BufferAttribute(pos,3);geo.setAttribute('position',att);
    mesh(root,geo,new T.MeshBasicMaterial({map:enamel,vertexColors:true,side:T.DoubleSide}));
    const rim=mesh(root,new T.TorusGeometry(.124,.035,6,24),gold,-.041,1.87,-1.03);
    rim.rotation.x=PI*.5;fallen.push({att,taps});faces.push(enamel);
  }
  // A pair of pocket watches curved over two very different objects. Both
  // enamel and brass share a surface, so all of the type folds at the ridge.
  function drapeWatch(parent,face,coords,shade){
    const steps=64,rings=20,pos=[],uv=[],rgb=[],idx=[];
    for(let i=0;i<=rings;i++)for(let j=0;j<=steps;j++){
      const u=i/rings*cos(j*TAU/steps),v=i/rings*sin(j*TAU/steps),k=pos.length/3;
      pos.push(...coords(u,v));uv.push(.5+.498*u,.5-.498*v);
      const c=shade(u,v);
      rgb.push(c,c*.97,c*.91);
      if(i<rings&&j<steps)idx.push(k,k+1,k+steps+1,k+1,k+steps+2,k+steps+1)
    }
    const geo=new T.BufferGeometry();geo.setIndex(idx);
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    mesh(parent,geo,new T.MeshBasicMaterial({map:face,vertexColors:true,side:T.DoubleSide}));
    const path=[];
    for(let i=0;i<=80;i++)path.push(coords(cos(TAU*i/80),sin(TAU*i/80)));
    strip(parent,dark,path,.043,88);
    strip(parent,gold,path.map(([x,y,z])=>[x-.016,y+.021,z+.024]),.023,88)
  }
  const suspended=group(tree,3.12,4.59,.026);
  suspended.name='Tiden rinner längs grenen';
  const hanging=(u,v)=>{
    const d=v+.181+.09*u;
    const arc=clamp(.5+d/.29);
    const x=(.711-.19*ease(v))*u+.11*v+.09*sin(v*4)+.14*ease(v);
    return [x,.204-1.8*max(0,abs(d)-.14)-.13*(1-sin(PI*arc))+.072*u,
      -.179*cos(arc*PI)+d*.19+.059*sin(u*4+v*1.8)]
  };
  drapeWatch(suspended,faces[1],hanging,(u,v)=>.54+.34*cos(u*3.1+v*1.9)+.09*sin(v*6));
  const bow=hanging(0,-1);
  mesh(suspended,new T.TorusGeometry(.117,.024,6,20),gold,bow[0],bow[1]-.105,bow[2]);
  // A mollusc-like drift of silk sleeps in the lee of the headland. Smooth
  // per-vertex shading, a ribbed mantle and a narrow trail of eyelashes
  // turn the hill from a shell into a closed eye as the camera moves.
  const sleeper=group(scene,3.55,height(3.55,4.11),4.11);
  sleeper.name='Strandens sovande öga';
  const skin=new T.PlaneGeometry(1,1,61,33);
  const pts=skin.attributes.position,skinUV=skin.attributes.uv,tint=[];
  for(let i=0;i<pts.count;i++){
    const u=skinUV.getX(i),v=skinUV.getY(i),a=v*TAU;
    const x=-1.87+u*5.18,arch=clamp(sin(PI*u)**.5*1.65),tail=ease((u-.38)/.35);
    const width=arch*(1.09-.97*tail+.11*cos(u*18));
    const peak=.82+.39*sin(u*6.6-1.13)-.67*tail+.149*cos(u*15);
    const bottom=.47+.12*cos(u*17)+.56*tail;
    const ripple=.021*cos(a*8+u*24)+.018*sin(a*13-u*17);
    const y=bottom+width*(peak+.04*sin(a*4+u*7))*sin(a)+ripple;
    const z=width*cos(a)+.21*cos(u*11)+ripple;
    pts.setXYZ(i,x,y,z);
    const lit=clamp(.33-.24*cos(u*12)+.41*sin(a)+.156*cos(a-1)+.07*sin(8*a+u*18));
    const col=tone(0x261d25).lerp(tone(0xb38d6b),lit*lit).lerp(tone(0xffefd6),clamp(lit-.48));
    tint.push(col.r,col.g,col.b)
  }
  skin.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  mesh(sleeper,skin,branchMats);
  colliders.push({x:3.88,z:4.15,w:4.22,d:1.88,cameraHeight:1.51});
  const seat=group(sleeper,-.43,1.52,.62);
  seat.rotation.z=-.32;seat.rotation.y=-.18;
  drapeWatch(seat,faces[2],(u,v)=>[
    .78*u+.086*sin(v*3),.24-.142*u*u-.88*max(0,v+.06),.47+.91*min(0,v)+.14*sin(PI*v)-.11*u*u
  ],(u,v)=>.78+.22*cos(u*4-v));
  const lids=batch();
  for(let i=0;i<41;i++){
    const u=i/40,x=-1.64+.65*u,y=.417+.264*sin(u*2.7+.23),z=1.09+.18*sin(3*u);
    const l=.135+sin(PI*u)*.23;
    const p=[x,y,z],q=[x+.012,y,z],t=[x+.31*l,y-.62*l,z+.42*l];
    lids.face(p,q,t,t,0x231821,0x361c19);
    lids.face(t,[t[0]+.009,t[1],t[2]],[x+.97*l,y-.9*l,z+.73*l],[x+.97*l,y-.9*l,z+.73*l],0x21171b)
  }
  lids.finish(sleeper,'Ögonfransarna');
  strip(sleeper,0x382527,Array.from({length:11},(_,i)=>[-1.64+.065*i,.417+.264*sin(.27*i+.23),1.09+.18*sin(.3*i)]),.031);
  // A closed fob watch, enamelled in red, lies on the terrace by the tree.
  const lid=mapped(256,256,(g,W,H)=>{
    g.translate(128,128);
    const copper=g.createRadialGradient(-41,-37,0,0,0,129);
    for(const [a,c] of [[0,'#ffb438'],[.47,'#ce651b'],[.79,'#883516'],[.9,'#ed8723'],[1,'#52250c']])copper.addColorStop(a,c);
    g.fillStyle=copper;g.fillRect(-128,-128,256,256);
    for(let i=0;i<57;i++){
      const r=R(.3,1),p=R(0,TAU);g.save();g.translate(r*82*cos(p),r*72*sin(p));g.rotate(R(-PI,PI));
      g.fillStyle='#24141a';g.strokeStyle='#301515';g.lineWidth=.85;
      for(let j=0;j<3;j++){
        g.beginPath();g.ellipse(j*4-4,0,j?2.36:3.58,j?1.69:2.86,0,0,TAU);g.fill();
        g.beginPath();g.moveTo((j-1)*6,-5);g.lineTo(j-1,0);g.lineTo((j-1)*6,5);g.stroke();
      }
      g.restore();
    }
  });
  const copper=group(scene,-4.73,height(-4.73,7.77)+.24,7.77);copper.rotation.set(-1.25,-.16,-.53);
  const redCase=mesh(copper,new T.CylinderGeometry(.56,.59,.14,42),metal);redCase.rotation.x=PI/2;
  mesh(copper,new T.CircleGeometry(.556,42),new T.MeshBasicMaterial({map:lid}),0,0,.074);
  mesh(copper,new T.TorusGeometry(.11,.024,6,21),gold,0,.68,0);
  contact(-4.62,height(-4.62,7.77)+.039,7.88,2.1,1.63);
  const ants=makeProcession(scene,copper);
  const mirrors=[];
  for(let i=0;i<3;i++){
    const ring=mesh(scene,new T.TorusGeometry(3.2,.013,5,96),basic(i===1?0xe0b75f:0xa2b9a2),0,.136,0);
    ring.rotation.x=-PI*.5;mirrors.push(ring)
  }

  // Several coloured glass buoys are caught in the air; their shadows stay
  // tethered to the sand even where the objects float years apart.
  const buoys=[];
  const mirrorRed=new T.MeshPhongMaterial({color:0xb93521,specular:0xffe6aa,shininess:79});
  function contact(x,y,z,w,d){
    const shadow=mesh(scene,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadeTex,transparent:true,opacity:.83,depthWrite:false}),x,y,z);
    shadow.rotation.x=-PI*.5;return shadow
  }
  for(const [x,z,r,h] of [[-5.73,2.77,.19,.68],[12.56,-.88,.28,1.53],[-14.91,-8.65,.24,1.53],[12.68,6.51,.27,1.61],[8.93,8.68,.22,.85]]){
    const orb=group(scene,x,h,z);
    mesh(orb,new T.SphereGeometry(r,20,12),mirrorRed);
    mesh(orb,new T.CylinderGeometry(r*.11,r*.22,.09,9),metal,0,-r,0);
    mesh(orb,new T.TorusGeometry(r*.155,.008,5,16),gold,0,-r-.06,0);
    const shadow=contact(x,0,z,5*r,r*2.7);shadow.rotation.order='YXZ';shadow.rotation.y=-.567;
    const silk=[];
    for(let i=0;i<9;i++){
      const q=i/8;
      silk.push([.073*sin(q*TAU)-.29*q,-r-.068-q*(h-r-.12),.11*sin(q*7)]);
    }
    const string=strip(orb,0x56372e,silk,.008,20);
    buoys.push({orb,x,z,h,shadow,string,r});
  }
  // Sunlit pebbles, tiny half-buried shells and the contrast of their shadows.
  for(let i=0;i<97;i++){
    const x=R(-18,18),z=R(-19,17),y=height(x,z);
    if(y<-.26||hypot(x,z)<3.54||hypot((x-bx)*.52,z-bz)<1.36)continue;
    const l=R(.021,.11)*(1+.12*abs(x)),h=l*R(.31,.74);
    const p=[x-l,y,z];
    const q=[x+.21*l,y,z-l*.64],u=[x+l,y,z+l*.33],v=[x-l*.09,y,z+l*.52],b=[x+.11*l,y+h,z-.1*l];
    const colour=pick([0x5b4530,0x927243,0x78512e,0x6e4929,0x674832]);
    stones.face(p,q,b,b,colour,0xb38a5a);stones.face(q,u,b,b,0x633632,colour);
    stones.face(u,v,b,b,0x402032,0x7d4031);stones.face(v,p,b,b,0x7b3b22,0x987c5b);
    stones.face([x-l,y+.009,z],[x+l,y+.009,z],[x+l*2.17,y+.009,z+l*.68],[x+.09*l,y+.009,z+.5*l],0x592f2d);
  }
  stones.finish(scene,'Stenarnas efterskugga');

  // A crushed arch springs from the point at which the next one settles.
  // Both intrados and outer rim are modelled, so the arches stay legible
  // from either shore. The last bays give way to a solitary human profile.
  const ruins=batch(),piers=[];
  for(let i=0;i<16;i++){
    const u=i/15,x=20-38*(1-(1-u)**1.39),z=21.4+sin(u*5.7)*1.3;
    const y=height(x,z),h=1.54+3.46*u+.79*cos(8*u)+1.62*exp(-((u-.35)**2)*55);
    const w=.23+.18*(1-u),cap=w*1.53;
    const c=i%4?0xaa6539:0xb97444;
    for(const [base,H,D,ink] of [[y-.27,.43,cap+.12,0x572f2c],[y+.16,.094,cap,0xd99051],[y+.254,h-y-.5,w,c],[h-.246,.062,w+.12,0x693437],[h-.18,.13,cap,0xf5c679],[h-.053,.053,cap+.09,0x6a362d]]){
      ruins.block(x,base,z,D,H,D,ink);
    }
    ruins.block(x+.03,y+.28,z-w*.508,.053,h-y-.56,.014,0xf8cd7b);
    colliders.push({x,z,w:cap,d:cap,cameraHeight:h});
    const prev=piers.at(-1);
    piers.push([x,h,z]);
    if(!prev||i===5||i===11)continue;
    const point=(k,r,d)=>{
      const q=.5-.5*cos(k*PI);
      return [mix(x,prev[0],q),mix(h,prev[1],q)+r*sin(k*PI),mix(z,prev[2],q)+d];
    };
    const f=(prev[0]-x)*(.49+.06*sin(i));
    for(let j=0;j<20;j++){
      const a=j/20,b=(j+1)/20;
      const c=j===9||j===10?0xf9db96:j%3===0?0xc47841:0xdc9256;
      for(const side of [-.173,.173]){
        ruins.face(point(a,f,side),point(b,f,side),point(b,f+.21,side),point(a,f+.21,side),0x6c3330,c);
        ruins.face(point(a,f+.21,side),point(b,f+.21,side),point(b,f+.237,side),point(a,f+.237,side),0xf1c475);
      }
      ruins.face(point(a,f,-.173),point(b,f,-.173),point(b,f,.173),point(a,f,.173),0x522934,0x371e30);
      ruins.face(point(a,f+.237,-.173),point(b,f+.237,-.173),point(b,f+.237,.173),point(a,f+.237,.173),0xffcf81,0xd38c4a);
    }
  }
  const arcade=ruins.finish(scene,'Baksidan av horisonten');

  // A chalk promontory in profile, facing the empty bay. Model the entire
  // volume from brow to nape. From the west it becomes a narrow stack.

  const levels=[
    [-1,3.8,13.3],[1.8,3.4,12.4],[2.5,2.1,11.9],[2.86,1.92,11.72],
    [3.27,2.15,11.6],[3.77,2.91,11.78],[4,2.38,11.87],[4.18,2.34,11.73],
    [4.25,2.6,11.81],[4.42,2.27,11.79],[4.57,2.35,11.72],[4.9,2.78,11.84],
    [5.06,2.45,11.76],[5.23,1.35,11.68],[5.44,1.23,11.67],[6.91,3.14,11.98],
    [7.28,3.35,11.93],[7.54,2.64,11.96],[8.66,2.9,11.52],[9.69,3.1,10.82],
    [10.26,3.37,10.19],[10.78,4.22,8.94],[11,4.89,8.63],[11.03,6.42,6.42]
  ];
  const point=(i,j)=>{
    const [y,left,right]=levels[i],a=TAU*j/56,t=(1-cos(a))*.5;
    const ridge=sin(7*a+.13*y)*.14+sin(a*16+.27*y)*.047;
    const temple=exp(-((y-6.97)**2)*6-((t-.138)**2)*71);
    return [mix(left,right,t)+ridge,y+ridge*.4,68+(3.87*sqrt((right-left)/8)+ridge-temple*1.44)*sin(a)];
  };
  const limestone=(i,j)=>{
    const y=levels[i][0],a=TAU*j/56;
    const temple=exp(-((y-6.97)**2)*.79-((cos(a)-.58)**2)*4.5);
    const cheek=exp(-((y-5.77)**2)*2.1-((cos(a)-.55)**2)*3.2);
    const under=clamp((levels[min(i+1,levels.length-1)][1]-levels[max(i-1,0)][1])*(-1.32));
    const s=.46+.39*cos(a)+.11*sin(a*4+.16*y)+.057*sin(15*a+.42*y)
      -.35*temple+.26*cheek-.38*under*ease((cos(a)-.38)*1.59)+.17*ease((y-7)*.6);
    const c=tone(0x442d3d).lerp(tone(0xffdd94),clamp(s));
    if(i===7||i===12||i===16)c.multiplyScalar(1-.48*ease((cos(a)-.69)*5));
    return c.multiplyScalar(.48+.54*ease(y/7))
  };
  // Angular shadows on the cheek, continuous transitions on the brow.
  // Keep the seam at the far side of the crag. Horizontal sediment is
  // projected by height, not by row, even across the nose and lips.
  const crag=new T.PlaneGeometry(1,1,112,levels.length-1);
  const chalkPile=[],cragUV=crag.attributes.uv;
  for(let k=0;k<cragUV.count;k++){
    const i=Math.floor(k/113),j=(k%113)*.5-28;
    const p=point(i,j),c=limestone(i,j);
    crag.attributes.position.setXYZ(k,...p);
    chalkPile.push(c.r,c.g,c.b);
    cragUV.setXY(k,j/28+.67,.08+p[1]*.074+.014*sin(j*.91));
  }
  crag.setAttribute('color',new T.Float32BufferAttribute(chalkPile,3));
  const strata=mapped(768,512,(g,w,h)=>{
    g.fillStyle='#fffcf4';g.fillRect(0,0,w,h);
    let value=239;
    const rand=()=>((value=Math.imul(value,16807)>>>0)/4294967296);
    for(let i=0;i<890;i++){
      const x=rand()*w,y=rand()*h,k=rand(),r=1+k*k*63;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+.34*r,y+.12*r);g.lineTo(x+.76*r,y+.09*r);g.lineTo(x+r,y+.22*r);
      g.strokeStyle=i%3?'#3a183419':'#a3392929';g.lineWidth=.21+1.6*rand();g.stroke();
    }
    for(let i=0;i<165;i++){
      const x=rand()*w,y=rand()*h,r=rand()*39;
      g.beginPath();g.moveTo(x,y);g.lineTo(x-.16*r,y+.31*r);g.lineTo(x-.27*r,y+.36*r);g.lineTo(x-.33*r,y+r);g.lineTo(x-.32*r,y+.38*r);g.closePath();
      g.fillStyle='#471d2d50';g.fill();
    }
  });
  strata.wrapS=T.RepeatWrapping;
  const cape=mesh(scene,crag,new T.MeshBasicMaterial({map:strata,vertexColors:true,side:T.DoubleSide}));
  cape.name='Udden som blundar';
  const ash=arcade.geometry.attributes.position,fluting=[];
  for(let i=0;i<ash.count;i++){
    fluting.push(ash.getX(i)*.27+ash.getZ(i)*.37,ash.getY(i)*.29);
  }
  strata.wrapT=T.RepeatWrapping;
  arcade.material.map=strata;
  arcade.geometry.setAttribute('uv',new T.Float32BufferAttribute(fluting,2));
  // The headland becomes a closed eyelid when seen from the southern plain.
  const capeLid=Array.from({length:13},(_,i)=>{
    const [x,y,z]=point(15,-4-i),arc=sin(PI*i/12);
    return [x-.06,y-.23*arc,z-.17-.34*arc];
  });
  strip(scene,0x492834,capeLid,.049,36);
  strip(scene,0xffdb94,capeLid.map(([x,y,z])=>[x,y+.072,z]),.028,36);
  for(let i=5;i<=11;i+=2){
    const [x,y,z]=capeLid[i],len=.17+i*.055;
    strip(scene,0x593442,[[x,y,z],[x+.22,y-len*.72,z-.21],[x+.57,y-len,z-.39]],.022,10);
  }
  colliders.push(...visitors);
  const velvet=mapped(512,256,(g,w,h)=>{
    g.fillStyle=grad(g,0,0,0,h,[[0,'#651712'],[.11,'#aa2017'],[.37,'#a20d12'],[.66,'#72111d'],[1,'#4c1823']]);
    g.fillRect(0,0,w,h);
    for(let x=0;x<w;x++){
      g.fillStyle='rgba(255,123,51,'+(.03+.13*cos(x*.021)**8+.23*sin(x*.047)**12)+')';g.fillRect(x,0,1,h)
    }
    for(const n of [4,9,242,248]){
      g.fillStyle='#edb962';g.fillRect(0,n,w,n===242?3:1)
    }
    for(let j=0;j<9;j++){
      g.save();g.translate(28+j*57,231);g.rotate(PI/4);
      g.strokeStyle='#e99c59';g.lineWidth=1.5;g.strokeRect(-3,-3,6,6);g.restore()
    }
  });
  const mutedLinen=new T.MeshPhongMaterial({map:velvet,side:T.DoubleSide,shininess:14});
  const linen=new T.PlaneGeometry(1,1,39,5),fold=mesh(scene,linen,mutedLinen,11.7,0,-6.5);
  fold.frustumCulled=false;
  const sticks=batch();
  for(const [x,z] of [[11.7,-6.5],[15.9,-4.9]]){
    const y=height(x,z);sticks.block(x,y,z,.068,2.51,.079,0x8c4c30);
    sticks.block(x,y+2.52,z,.093,.13,.093,0xfbce76);
    const shadow=contact(x+.95,y+.05,z+.64,4.76,.18);
    shadow.rotation.order='YXZ';shadow.rotation.y=-.51;
  }
  sticks.finish(scene,'Röda duken');
  const A=linen.attributes.position;
  const sitting=makeSitting(scene,portrait||art,height,colliders,{mesh,group,batch,strip,mapped,contact,gold,metal});
  const supper=makeSupper(scene,height,colliders);
  const lacuna=makeLacuna(scene);
  const post=makePost(scene,height,colliders,{mapped,mesh,group});
  const kit={mesh,group,strip,mapped,batch,contact,glow,grad,gold,metal};
  outerCoast(scene,height,colliders,kit);
  const butterfly=makeButterfly(scene,height,colliders,kit);
  const lake=makeLake(scene,height,colliders,kit);
  const palace=makePalace(scene,height,colliders,kit);
  const elephant=makeElephant(scene,height,colliders,kit);
  const eye=makeIris(scene,height,colliders,kit);
  const discs=scene.children.filter(m=>m.userData.site);
  const rods=scene.children.filter(m=>m.userData.windrose);
  function pickStudy(ray,id){
    if(id==='obelisk'&&ray.intersectObject(eye.dialHit)[0])return {id,step:2};
    if(id==='sails'){
      const p=ray.intersectObjects(butterfly.crew.map(m=>m.body),true)[0];
      if(!p)return;
      for(let o=p.object;o;o=o.parent){
        const m=butterfly.crew.find(m=>m.body===o);
        if(m)return {id,step:m.d>0?0:1,perch:m.place}
      }
    }
    const choices=id==='lake'?lake.birds:id==='palace'?palace.drawers:[];
    const hit=ray.intersectObjects(choices,true)[0];
    if(!hit)return;
    for(let o=hit.object;o;o=o.parent){
      const step=choices.indexOf(o);
      if(step!==-1)return {id,step}
    }
  }
  const targets=[['sails',butterfly.root],...discs.map(o=>[o.userData.site,o]),['iris',eye.root],['palace',palace.root],
    ['obelisk',elephant.root],...lake.birds.map(o=>['lake',o]),['boat',post.boat],['boat',post.water],['moment',sitting.root],['tea',supper.root],['watch',copper],['dial',dial],
    ...gates3D.map(({root},j)=>[arches[j].id,root])].filter(([,obj])=>obj);
  function pickSite(ray){
    let dist=Infinity,id=null;
    for(const [key,obj] of targets){
      const hit=ray.intersectObject(obj,true)[0];
      if(hit&&hit.distance<dist){dist=hit.distance;id=key}
    }
    return id
  }
  const skies=[0xffc395,0xffffff,0x536ec5].map(tone);
  const sands=[0xffd095,0xffffff,0x9caee0].map(tone);

  let wake=0,prev=0,time=0;
  function tick(now,state,camera){
    arcade.visible=state.study!=='palace';
    const dt=max(0,min(now-prev,.45));if(now<prev)time=0;prev=now;
    const phase=state.phase??(state.awake?5:0),released=state.released||phase>=2;
    const epoch=state.sky??1;
    const smooth=state.still?1:1-exp(-dt*2);
    sky.material.color.lerp(skies[epoch],smooth);
    water.material.color.lerp(skies[epoch],smooth);
    strand.material.color.lerp(sands[epoch],smooth);
    if(!state.frozen&&!state.still)time+=dt*[.6,1,1.65][epoch];
    sitting.unravel(phase,dt,state.still);
    supper.tick(time,state);
    post.tick(dt,state);
    butterfly.tick(now,state);
    lake.tick(time,state,camera);
    for(const rod of rods)rod.visible=state.study!==rod.userData.windrose;
    palace.tick(now,state);
    elephant.tick(now,state);
    eye.tick(time,state,camera,dt);
    ants(time);
    lacuna(time,state);
    wake=state.still?+released:clamp(wake+dt*(released?.65:-1.5));
    const q=ease(wake);
    for(const [j,{att,taps}] of fallen.entries()){
      const swing=sin(time*[.61,1.54,.18][j]+j*2);
      for(let i=0;i<taps.length;i++){
        const [x,y,z,fall]=taps[i];
        att.setXYZ(i,x+fall*.074*swing,y+fall*(.039*swing+.081*q),z+fall*.035*swing);
      }
      att.needsUpdate=true
    }
    suspended.rotation.x=.021*sin(time*.78)+.17*q*sin(time*1.61);
    suspended.scale.y=1+.026*sin(time*.61)+.078*q;
    sleeper.scale.y=1+.019*sin(time*.99);
    if(camera)sky.position.copy(camera.position);
    sun.visible=lamp.visible=epoch!==2;
    night.material.opacity=epoch===2?.99:.67*q;night.visible=night.material.opacity>.001;
    sea.offset.set(.0029*sin(time*.35),.0024*sin(time*.45));
    moon.position.y=6.01+.31*cos(.315*time)+.63*q;
    moon.visible=epoch===2||q>.001;moon.scale.setScalar(epoch===2?1:.81*q);
    sun.position.x=-48+12*cos(time*.075);lamp.position.x=sun.position.x*.963;
    moonRing.rotation.y=.27*sin(.33*time)+q*.71;
    moon.rotation.z=-.37+.08*cos(.22*time);
    pearl.position.y=1.53+.38*sin(time*.55)+q*.57;
    glimmer.position.y=pearl.position.y+.09;
    for(const [i,{root,pivot,ang,orb,stair,treads,portal}] of gates3D.entries()){
      root.rotation.y=ang+.085*q*sin(time*.26+i);
      portal.yaw=root.rotation.y;
      pivot.rotation.z=[-.061,.036,.073][i]*(1-q)+.01*sin(.28*time+i);
      orb.position.y=gates[i][3]+.29+.11*sin(time+i);
      // The unsupported stairs dissolve if they float between the lens
      // and the traveller. They never push the camera through the figure.
      if(camera&&Number.isFinite(state.x)&&Number.isFinite(state.z)){
        const {x,z}=state,y=height(x,z)+1.2;
        const c=cos(root.rotation.y),s=sin(root.rotation.y);
        const dx=camera.position.x-x,dy=camera.position.y-y,dz=camera.position.z-z;
        const length=dx*dx+dy*dy+dz*dz+.0001;
        let clearance=2;
        for(const [px,py,pz] of treads){
          const u=root.position.x+px*c+pz*s-x,v=root.position.y+py-y,w=root.position.z-px*s+pz*c-z;
          const t=clamp((u*dx+v*dy+w*dz)/length);
          clearance=min(clearance,hypot(u-dx*t,v-dy*t,w-dz*t));
        }
        stair.material.opacity=ease((clearance-1.05)/.84);
        stair.visible=stair.material.opacity>.01;
      }
    }
    satellites.rotation.y=time*.47+q*PI*.67;satellites.position.y=2.36+.07*sin(1.7*time)+q*.31;
    if(camera)glint.lookAt(camera.position);
    orbit.rotation.y=sin(.54*time)*1.04;orbitB.rotation.x=time*.42;
    pointer.rotation.y=.15*sin(time*.14);
    shade.rotation.y=-2.132+q*time*1.36;shade.position.y=.065+.176*q;
    shade.visible=!released||phase===5;
    for(const [i,ring] of mirrors.entries()){
      const u=(time*.27+i/3)%1;
      ring.visible=q>.12;ring.scale.setScalar(.68+u*1.31);ring.position.y=.164+q*(1.12-u)*1.74;
      ring.rotation.y=.068*sin(u*TAU)
    }
    for(const [i,{orb,x,z,h,shadow,string,r}] of buoys.entries()){
      const f=1+.13*sin(time*(.93+i*.064)+i*2)+q*.39;
      const y=h*f;
      orb.position.set(x+.087*sin(time+i),y,z+.13*cos(i+time*.72));string.scale.y=f;
      const sx=x+1.63*y,sz=z+1.04*y;
      shadow.position.set(sx,height(sx,sz)+.023,sz);
      shadow.material.opacity=.86-y*.08;
    }
    for(let i=0;i<A.count;i++){
      const u=(i%40)/39,v=Math.floor(i/40)/5;
      const drape=.55*sin(u*PI),wave=.284*sin(time*1.5+u*12+v*.74)+.077*sin(u*28-time*2);
      A.setXYZ(i,4.2*u+.052*v*sin(time+u*15),2.45-1.11*v-drape+v*.091*cos(14*u+time),1.6*u+(wave+.27*v)*(.19+v)*sin(PI*u));
    }
    A.needsUpdate=true;linen.computeVertexNormals();
  }
  // Restore moving obstacles before the saved position is checked.
  tick(0,{...initialHour,still:true});
  return {height:(x,z)=>height(x,z)+.108*ease((3.36-hypot(x,z))/.36),colliders,cameraObstacles:[...portals,...colliders.slice(gates.length)],tick,pickSite,pickStudy}
}
