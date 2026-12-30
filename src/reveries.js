import * as T from 'three';
import {brush,studies} from './villagers.js';
import {weave,dress} from './faces.js';
// Three pictures from the years before the night. A villager misses something
// in the valley; when it is found, the picture it belongs to opens.
const {sin,cos,PI,min,max,abs,hypot,floor}=Math,TAU=2*PI,sat=v=>min(1,max(0,v)),ease=q=>q*q*(3-2*q);
const rnd=(s=7)=>()=>{s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0;return (s>>>0)/4294967296};
// A sheet painted dab by dab: flow gives the direction, tint the colour.
function sheet(w,h,base,count,flow,tint,size,seed=3){
  const o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d'),r=rnd(seed);g.fillStyle=base;g.fillRect(0,0,w,h);g.lineCap='round';
  for(let i=0;i<count;i++){
    const x=r()*w,y=r()*h,a=flow(x/w,y/h)+(r()-.5)*.3,k=size*(.6+.9*r()),L=k*(2.6+2.4*r()),c=tint(x/w,y/h,r());if(!c)continue;
    const X=x+cos(a)*L,Y=y+sin(a)*L,b=(r()-.5)*k*1.4;
    for(const [d,l,col] of [[k*.22,k,'rgba(6,12,34,.28)'],[0,k*.9,c],[-k*.24,k*.22,'rgba(255,250,222,.24)']]){g.strokeStyle=col;g.lineWidth=l;g.beginPath();g.moveTo(x-sin(a)*d,y+cos(a)*d);g.quadraticCurveTo((x+X)/2-sin(a)*(b+d),(y+Y)/2+cos(a)*(b+d),X-sin(a)*d,Y+cos(a)*d);g.stroke()}
  }
  return [o,g];
}
const pick=(a,k)=>a[min(a.length-1,floor(k*a.length))];
function star(g,x,y,R,r,cols=['#f7efc0','#f2cf4a','#9fc3d8']){
  g.lineCap='round';for(let q=3;q>=1;q--)for(let i=0;i<12*q;i++){const a=i/(12*q)*TAU+q,d=R*(.22+q*.27);g.strokeStyle=cols[min(2,q-1)];g.globalAlpha=q===3?.5:.95;g.lineWidth=R*.2;g.beginPath();g.moveTo(x+cos(a)*d,y+sin(a)*d);g.lineTo(x+cos(a+.5)*d*.98,y+sin(a+.5)*d*.98);g.stroke()}
  g.globalAlpha=1;g.fillStyle='#fffbe4';g.beginPath();g.arc(x,y,R*.26,0,TAU);g.fill();
}
function stage(name,background){
  const scene=new T.Scene();scene.name=name;scene.background=new T.Color(background);const root=new T.Group();scene.add(root);
  const oil=studies(),cloth=oil.clone();cloth.map=weave('cloth');cloth.side=T.DoubleSide;
  const make=(draw,x=0,y=0,z=0,ry=0,sw=.3)=>{const k=brush(oil,false,sw);draw(k);const m=dress(k.finish(),'cloth',cloth);m.position.set(x,y,z);m.rotation.y=ry;root.add(m);return m};
  const plate=([canvas],w,h,x,y,z,rx=0,ry=0,wide=1)=>{const t=new T.CanvasTexture(canvas);t.wrapS=T.MirroredRepeatWrapping;t.repeat.x=wide;t.offset.x=(1-wide)/2;w*=wide;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide,fog:false}));m.position.set(x,y,z);m.rotation.set(rx,ry,0,'YXZ');root.add(m);return m};
  return {scene,root,make,plate};
}
const pole=(k,a,b,r,col)=>k.rope([[...a,r*.7],[...a.map((v,i)=>v+(b[i]-v)*.05),r],[...a.map((v,i)=>v+(b[i]-v)*.5),r*1.05],[...b.map((v,i)=>v+(a[i]-v)*.05),r],[...b,r*.7]],col,7);
// People as he put them in at the end of a picture: a coat, a head, a tilt.
function figure(k,{x=0,z=0,h=1.65,coat=0x2b4a7c,light=0x5c86bc,skirt=false,hat=0,skin=0xe0b078,lean=0,wide=1,legs=0x1d2a48,arm=0}){
  const w=.2*wide,y=v=>v*h,X=v=>x+lean*v;
  if(!skirt)for(const s of [-1,1])k.rope([[X(0)+s*.09,0,z+.05*s,.05],[X(.2)+s*.085,y(.22),z+.02*s,.075],[X(.45)+s*.07,y(.48),z,.09]],legs,7);
  const rows=skirt?[[0,w*1.75],[.2,w*1.5],[.45,w*1.02],[.62,w*.82]]:[[.38,w*1.15],[.5,w*1.02],[.62,w*.95]];
  for(let i=0;i<11;i++){const a=i/11*TAU,q=[...rows,[.74,w*1.02],[.82,w*.62]];k.rope(q.map(([v,r],j)=>[X(v)+sin(a)*r,y(v),z+cos(a)*r*.75,j===0?(skirt?.075:.03):j===q.length-1?.02:.062*wide]),i%3===1?light:coat,5)}
  k.dab(X(.7),y(.62),z,w*.9,h*.2,w*.68,coat,0,12);k.dab(X(.92),y(.905),z,.085,.115,.095,skin,0,12);
  if(hat){k.dab(X(.95),y(.955),z,.165,.018,.16,hat,0,14);k.dab(X(.97),y(.985),z,.092,.06,.092,hat,0,12)}else k.dab(X(.93),y(.935),z-.02,.095,.09,.1,0x3a2418,0,10);
  for(const s of [-1,1]){const out=s===arm?.36:.12;k.rope([[X(.79)+s*w*.9,y(.79),z,.05],[X(.65)+s*(w+out*.45),y(.66),z+.06,.055],[X(.52)+s*(w+out),y(s===arm?.63:.5),z+.13,.045]],coat,7);k.dab(X(.5)+s*(w+out),y(s===arm?.62:.49),z+.14,.04,.05,.04,skin,0,8)}
}
const drift=(cam,t,from,to,look0,look1,focus,secs=9)=>{const e=ease(sat(t/secs)),m=(a,b)=>a.map((v,i)=>v+(b[i]-v)*e),p=m(from,to);cam.position.set(p[0]+.05*sin(t*.27),p[1]+.02*sin(t*.41),p[2]);cam.lookAt(...m(look0,look1));cam.userData.focus=focus;cam.updateMatrixWorld()};

function cafe(shine){
  const {scene,root,make,plate}=stage('Caféterrass om natten',0x16305f),r=rnd(11);
  const sky=sheet(1024,768,'#1a3a78',5200,(u,v)=>-.35+.5*sin(u*5+v*3),(u,v,k)=>pick(['#173067','#1f478f','#2a5bab','#16264f','#3d73bd','#20407f'],k),11);
  for(const [x,y,R] of [[180,130,34],[330,60,26],[470,190,40],[610,95,30],[720,250,36],[560,330,28],[390,300,24],[850,140,34],[660,430,22],[480,440,24],[250,250,28],[760,380,20]])star(sky[1],x,y,R,r);
  plate(sky,34,25,1,11,-24,0,0,2);
  const stones=sheet(1024,1024,'#4c5a86',9000,(u,v)=>.1*sin(v*30),(u,v,k)=>{const lit=sat((.62-u)*2.2)*sat((v-.1)*2);return k<lit?pick(['#e0952f','#f0b84a','#c97a2a','#d9b46a','#b0713a'],(k*7)%1):pick(['#3f5590','#566ba6','#7a86b4','#2f4478','#8a7f9c','#64749e'],(k*11)%1)},9);
  plate(stones,16,26,0,0,-7,-PI/2);
  // The wall and its awning, one single flame wide.
  const wall=sheet(1024,768,'#d99a22',5600,(u,v)=>PI/2+.2*sin(u*9),(u,v,k)=>v<.42?pick(['#f2c22e','#ffdf62','#e8a91f','#fff0a0'],k):pick(['#d98c1e','#eab43a','#c97418','#f0cf60','#b8791f'],k),11);
  {const g=wall[1];for(const x of [150,420,700,900]){g.fillStyle='#5a3416';g.fillRect(x,330,110,330);g.fillStyle='#f7dc7a';g.fillRect(x+14,348,82,180);g.strokeStyle='#8a4f1c';g.lineWidth=8;g.strokeRect(x+14,348,82,180)}}
  plate(wall,15,6.4,-3.7,3.2,-7.5,0,PI/2-.02);
  make(k=>{for(let i=0;i<30;i++){const z=-.2-i*.4;k.rope([[-3.7,4.05,z,.05],[-2.6,3.85,z,.24],[-1.05,3.3+.05*sin(i),z,.22],[-.62,3.02,z,.05]],[0xf4c22c,0xffe070,0xe8a71e,0xcfa22c][i%4],5);k.rope([[-.72,3.12,z,.04],[-.66,2.86-.05*(i%2),z,.17],[-.66,2.7,z,.03]],[0xd98a1c,0xf0b63a][i%2],5)}
    for(const z of [-1.2,-6])pole(k,[-1.0,0,z],[-1.0,3.3,z],.05,0x5b4a22)});
  // The lamp that never came back to the valley.
  make(k=>{pole(k,[-3.4,3.7,0],[-2.5,3.72,0],.035,0x3a2a16);pole(k,[-2.5,3.75,0],[-2.5,3.3,0],.02,0x3a2a16);k.dab(-2.5,3.27,0,.23,.06,.23,0x3a4a2c,0,12);k.dab(-2.5,3.36,0,.1,.08,.1,0x2c3a24,0,10);k.dab(-2.5,2.6,0,.08,.05,.08,0x3a4a2c,0,10)},0,0,-3.1);
  {const bulb=new T.Mesh(new T.SphereGeometry(.2,20,14),new T.MeshBasicMaterial({color:0xfff6b8}));bulb.scale.y=1.6;bulb.position.set(-2.5,2.93,-3.1);bulb.name='Lampan';root.add(bulb)}
  const glow=shine(root,-2.5,2.95,-3.0,4.6,0xffd45a);glow.material.opacity=.75;const halo=shine(root,-2.1,2.2,-4.5,7.5,0xffa830);halo.material.opacity=.3;
  make(k=>{k.dab(0,.02,0,0,0,0,0x000000,0,4);for(let i=0;i<34;i++)k.rope([[-3.5,.1,-i*.34,.04],[-2.2,.13,-i*.34,.2],[-1.0,.09,-i*.34-.02,.18],[-.85,.03,-i*.34,.03]],[0xd9822a,0xe89c3a,0xb8621e,0xf0b450][i%4],4)});
  const table=(x,z)=>make(k=>{pole(k,[0,.12,0],[0,.78,0],.03,0x3f4a3a);k.profile(0xf4efd8,[[.77,.34,.34],[.8,.36,.36],[.82,.34,.34],[.822,.01,.01]].map(q=>[q[0],q[1],q[2]]),.04,18);k.dab(.08,.88,.05,.03,.06,.03,0x9fc3a0,0,8);k.dab(-.1,.85,-.04,.05,.03,.05,0xffffff,0,8)},x,0,z);
  const chair=(x,z,ry)=>make(k=>{for(const a of [-1,1])for(const b of [-1,1])pole(k,[a*.16,.1,b*.16],[a*.16,b<0?.98:.52,b*.16],.02,0x7a5a2a);for(let i=0;i<4;i++)k.rope([[-.18,.53,-.15+i*.1,.02],[0,.54,-.15+i*.1,.05],[.18,.53,-.15+i*.1,.02]],0xd9b45a,5);k.rope([[-.17,.94,-.17,.02],[0,1.0,-.19,.04],[.17,.94,-.17,.02]],0x9a7434,5)},x,0,z,ry);
  for(const [x,z] of [[-1.55,-1.9],[-2.6,-2.9],[-1.5,-4.1],[-2.7,-5.2],[-1.5,-6.4],[-2.6,-7.6]]){table(x,z);chair(x+.55,z+.1,-PI/2);chair(x-.55,z-.05,PI/2);if(r()<.6)chair(x+.05,z-.6,0)}
  make(k=>{figure(k,{x:-1.95,z:-3.45,h:1.78,coat:0xf0ecd8,light:0xffffff,legs:0xe9e2c8,arm:1});figure(k,{x:-2.75,z:-4.3,h:1.35,coat:0x3a5a94,light:0x6f94c6,skirt:true});figure(k,{x:-2.0,z:-5.7,h:1.35,coat:0x8a3a2a,light:0xc25a3a,hat:0x3a2a1a})
    figure(k,{x:.7,z:-9.5,h:1.7,coat:0x1f2f58,light:0x3d5a94,hat:0x141c30});figure(k,{x:1.15,z:-9.3,h:1.6,coat:0x7a2f3a,light:0xb5505a,skirt:true});figure(k,{x:2.4,z:-13,h:1.7,coat:0x28365c,light:0x4a639a})});
  // Across the street everything is blue, and at home.
  const houses=sheet(1024,768,'#223a6c',5200,(u,v)=>PI/2+.15*sin(u*12),(u,v,k)=>pick(['#1d3466','#2b4a86','#3a5f9c','#182a50','#4a5f86','#33507c'],k),11,9);
  {const g=houses[1];for(let j=0;j<3;j++)for(let i=0;i<6;i++){const lit=(i*7+j*5)%4<2,x=70+i*160,y=110+j*190;g.fillStyle='#142347';g.fillRect(x-8,y-8,76,116);g.fillStyle=lit?pick(['#f2b838','#ffd968','#e89a2c'],(i*.37)%1):'#3f5f8c';g.fillRect(x,y,60,100);g.fillStyle='#142347';g.fillRect(x+27,y,6,100);g.fillRect(x,y+46,60,6)}}
  plate(houses,16,8.4,4.3,4.2,-6,0,-PI/2+.03,1.6);
  const end=sheet(512,512,'#1c3264',2200,(u,v)=>PI/2,(u,v,k)=>pick(['#1a2f60','#2a4680','#142248','#38548c'],k),12,4);{const g=end[1];for(const [x,y] of [[90,220],[210,170],[330,230],[420,180],[150,330],[300,340]]){g.fillStyle='#f0b030';g.fillRect(x,y,34,48)}g.fillStyle='#f7c84a';g.fillRect(190,420,70,92)}
  plate(end,10,7.5,1,3.5,-17.5);
  make(k=>{for(let i=0;i<70;i++){const a=r()*TAU,q=r(),x=3.1-1.5*q*r(),y=3.4+2.6*r()-1.1*q;k.rope([[x,y,-1.6-r()*1.6,.01],[x-.09*cos(a),y+.07,-1.7,.055],[x-.2*cos(a),y+.02*sin(a),-1.75,.006]],[0x2f5a3a,0x4f8a4a,0x1c3a30,0x79a85a][i%4],5)}pole(k,[3.9,2.4,-2],[2.2,5,-1.9],.06,0x2a2418)});
  return {scene,at:[-2.4,2.6,-3],frame:(cam,t)=>{const tall=cam.aspect<.9;drift(cam,t,[1.5,1.75,5.6],tall?[1.2,1.75,4.4]:[1.15,1.7,2.9],[1,2.6,-8],[tall?-.7:-.6,2.05,-6],5.5)},
    tick(t){glow.material.opacity=.7+.06*sin(t*2.1)+.03*sin(t*5.3)}};
}
function rhone(shine){
  const {scene,root,make,plate}=stage('Stjärnenatt över Rhône',0x15305e),r=rnd(5);
  const sky=sheet(1536,640,'#1b3f78',6200,(u,v)=>.12*sin(u*7+v*4),(u,v,k)=>pick(v>.8?['#2f5f93','#3f7aa0','#5a93a8','#27507f']:['#17315f','#1f4a88','#2a5f9f','#13264e','#357099','#1b3c74'],k),10);
  for(const [x,y,R] of [[560,120,30],[650,150,30],[735,185,32],[825,215,30],[930,235,34],[960,320,30],[845,330,32],[300,90,24],[420,250,22],[1130,110,26],[1250,240,24],[180,220,22],[1380,130,24],[1040,60,20],[700,330,18]])star(sky[1],x,y,R,r);
  plate(sky,64,27,0,13.4,-34,0,0,2);
  // The far bank and its gaslights.
  const lamps=[-30,-26,-22.5,-19,-15.5,-12,-9.4,-6.5,-3.6,-1,1.8,4.6,8,11.5,15,19,23,27.5];
  make(k=>{for(let i=0;i<130;i++){const x=-45+i*.7,h=.9+.8*abs(sin(i*1.7))+(i%11===4?1.6:0);k.rope([[x,0,0,.2],[x,h*.6,0,.44],[x,h,0,.12]],[0x1d3a5c,0x284a70,0x17304e,0x35607c][i%4],5)}for(const x of lamps)k.dab(x,1.0,.4,.13,.16,.1,0xffe88a,0,8)},0,0,-24);
  const water=sheet(1024,1024,'#1d4576',9000,()=>.0,(u,v,k)=>pick(['#1a3c6c','#24538a','#2f6a9a','#17325c','#3f7fa6','#1f4a7a'],k),10,6);plate(water,60,24,0,.02,-12,-PI/2,0,2);
  for(let i=0;i<lamps.length;i++){const g=shine(root,lamps[i],1.0,-23.5,2.3,0xffc53a);g.material.opacity=.75}
  const lights=lamps.map((x,i)=>make(k=>{for(let j=0;j<22;j++){const q=j/21,w=.16+.26*q,d=x*(1-.42*q)+.09*sin(j*2.1+i);k.rope([[d-w,.05,-22.6+16.8*q,.01],[d,.06,-22.6+16.8*q,.075+.05*q],[d+w,.05,-22.6+16.8*q,.01]],[0xffd44a,0xf0a92c,0xfff0a0,0xd98a28,0x7aa86a][(j*3+i)%5],4)}}));
  const ripples=make(k=>{for(let i=0;i<240;i++){const z=-21+17*r(),x=(r()-.5)*(24+z*-.4),w=.3+.7*r();k.rope([[x-w,.05,z,.01],[x,.065,z,.045],[x+w,.05,z,.01]],[0x5f9ab8,0x2b5f94,0x8fbfc8,0x1a3a68][i%4],4)}});
  // The near bank: wet sand, two boats, and the two of them.
  const bank=sheet(1024,512,'#4a5a4a',5200,(u,v)=>.12+.2*sin(u*8),(u,v,k)=>pick(['#5a6a58','#7a7a52','#3f5560','#8f8450','#4a6a72','#33465a','#a08a4c'],k),11,8);plate(bank,34,9,0,.12,-1.1,-PI/2+.045,0,2);
  make(k=>{for(let i=0;i<120;i++){const x=(r()-.5)*24,z=-5.3+r()*6.5,a=r()*.5-.1,l=.25+.4*r();k.rope([[x-l*.5,.29,z,.012],[x,.31,z,.03],[x+l,.31,z+a*.3,.03],[x+l*1.5,.29,z+a*.4,.012]],[0x8a8a54,0x55705e,0xb09a50,0x3d5566][i%4],4)}});
  const boat=(x,z,ry,c,d)=>make(k=>{for(let i=0;i<9;i++){const u=i/8*2-1,b=.42*(1-.12*u*u);k.rope([[-1.5,.62,u*.05,.02],[-1.0,.16+.2*abs(u),u*b,.12],[0,.05+.24*abs(u),u*.56,.14],[1.0,.16+.2*abs(u),u*b,.12],[1.5,.66,u*.05,.02]],i%3?c:d,5)}pole(k,[-.1,.3,0],[.1,3.1,0],.035,0x5a4630)},x,.12,z,ry);
  boat(-3.1,-4.9,.22,0x274a78,0x5f9ab0);boat(-.9,-5.3,.1,0x2f6048,0xd9a03a);
  const pair=make(k=>{figure(k,{x:-.2,h:1.6,coat:0x4a4480,light:0x7b6bb5,skirt:true,skin:0xf0c090});figure(k,{x:.24,h:1.74,coat:0x23406c,light:0x4f7cae,hat:0xc9a24a})},2.1,.42,-1.3,-.35);
  return {scene,at:[2.1,1.4,-1.3],frame:(cam,t)=>{const tall=cam.aspect<.9;drift(cam,t,[-1.2,2.5,6.2],tall?[1.1,1.75,3.9]:[.6,1.85,3.3],[-2,3.5,-22],tall?[1.7,2.1,-12]:[.6,2.35,-12],5)},
    tick(t){for(let i=0;i<lights.length;i++)lights[i].position.x=.05*sin(t*.9+i*1.9);ripples.position.x=.16*sin(t*.32);pair.position.y=.42+.008*sin(t*1.5);pair.rotation.z=.008*sin(t*.8)}};
}
function sower(shine){
  const {scene,root,make,plate}=stage('Såningsmannen',0xe0b840),r=rnd(21),sx=.62,sy=.80;
  const sky=sheet(1536,768,'#c9c24a',7600,(u,v)=>Math.atan2(v-sy,(u-sx)*2)+.35,(u,v,k)=>{const d=hypot((u-sx)*2,v-sy);return d<.62?pick(['#ffd93a','#f7c22a','#ffe978','#eeb023'],k):pick(['#d6cf58','#a9bd5e','#e8d25a','#8fb07a','#c7c04a','#f0d84e'],k)},12);
  plate(sky,70,34,0,13,-34,0,0,2);
  // The sun is not in the picture. It is the picture.
  const disc=sheet(768,768,'#ffd22e',2600,(u,v)=>Math.atan2(v-.5,u-.5)+PI/2,(u,v,k)=>pick(['#ffdc3e','#ffe978','#f9c420','#fff4a8'],k),14,2);{const g=disc[1];g.globalCompositeOperation='destination-in';g.fillStyle='#000';g.beginPath();g.arc(384,384,372,0,TAU);g.fill();g.globalCompositeOperation='source-over'}
  const sun=plate(disc,9.6,9.6,5.2,3.5,-31);sun.material.transparent=true;sun.material.alphaTest=.5;const glow=shine(root,5.2,3.5,-30.5,22,0xffd23a);glow.material.opacity=.5;
  const soil=sheet(1024,1024,'#4a4f86',9800,(u,v)=>.12+.35*sin(u*4+v*5),(u,v,k)=>v<.18?pick(['#d6a83a','#b88a3a','#8a7a5a','#e8c050'],k):pick(['#4a5a9c','#6a5f9a','#3a4a86','#8a6f8c','#2f3c74','#a07a52','#5f78b0','#c08a4a'],k),11,13);
  plate(soil,56,40,0,0,-13,-PI/2,0,1.6);
  make(k=>{for(let i=0;i<360;i++){const z=-26+27*r(),x=(r()-.5)*(30-z*.4),a=.2+.35*sin(x*.4+z*.3),l=.25+.35*r();k.rope([[x-cos(a)*l*1.6,.0,z-sin(a)*l*1.6,.012],[x-cos(a)*l,.02,z-sin(a)*l,.034],[x+cos(a)*l,.02,z+sin(a)*l,.034],[x+cos(a)*l*1.6,.0,z+sin(a)*l*1.6,.012]],[0x5b6cb0,0x3c4a86,0x9a7a9a,0xc79a52,0x7f95cc,0x2c376c][i%6],5)}});
  make(k=>{for(let i=0;i<150;i++){const x=-42+i*.56,h=.7+.5*r();k.rope([[x,0,0,.05],[x+.1,h*.6,0,.13],[x+.18,h,0,.02]],[0xd9a92e,0xf0c84a,0xb8862a,0xe8b83a][i%4],4)}},0,0,-26.5);
  make(k=>{k.dab(-9,.9,-26,1.5,.9,.6,0x6f7a9c,0,10);k.rope([[-10.7,1.3,-26,.1],[-9,2.3,-26,.3],[-7.3,1.3,-26,.1]],0xb0563a,6)});
  // The old pollard leans across everything.
  make(k=>{for(let i=0;i<9;i++){const q=(i/8-.5)*.46;k.rope([[-2.7+q,0,q*.3,.12],[-2.45+q,1.2,.02,.13],[-1.9+q*.9,2.5,0,.12],[-.95+q*.7,3.7,0,.1],[.3+q*.4,4.7,0,.05]],[0x3a2a3c,0x5a3a3a,0x2a2440,0x7a4a34,0x4a5a6c][i%5],6)}
    for(let i=0;i<13;i++){const u=i/12,x=-2.2+2.3*u,y=2.1+2.5*u,s=i%2?1:-1;k.rope([[x,y,0,.06],[x+s*(.4+.4*r()),y+.6+.5*r(),.05,.035],[x+s*(.7+.6*r()),y+1.3+.8*r(),0,.006]],0x4a3340,5)}
  },-.5,0,-2.6);
  const man=new T.Group();man.position.set(.2,.05,-4.3);root.add(man);
  const body=make(k=>{const c=0x2a3f74,l=0x5474ae;k.rope([[.32,0,.1,.06],[.22,.4,.05,.1],[.03,.86,0,.12]],0x26325c,7);k.rope([[-.42,.06,-.08,.06],[-.2,.42,-.04,.1],[-.02,.86,0,.12]],0x33447a,7);for(let i=0;i<10;i++){const a=i/10*TAU;k.rope([[sin(a)*.2,.78,cos(a)*.16,.03],[.03+sin(a)*.21,1.05,cos(a)*.17,.075],[.08+sin(a)*.2,1.3,cos(a)*.15,.07],[.1+sin(a)*.1,1.44,cos(a)*.09,.03]],i%3?c:l,5)}k.dab(.06,1.1,0,.18,.3,.14,c,0,12);
    k.dab(.15,1.57,.01,.09,.115,.095,0xc98a54,0,12);k.dab(.15,1.645,0,.19,.02,.18,0xb88a3a,0,14);k.dab(.15,1.69,0,.1,.075,.1,0xa87a30,0,12);
    k.dab(-.13,.98,.1,.17,.2,.13,0xe8dfc0,0,12);k.rope([[-.12,1.12,.1,.02],[.05,1.36,.13,.035],[.2,1.4,-.05,.02]],0xe8dfc0,5);k.rope([[-.06,1.36,.04,.05],[-.24,1.14,.12,.055],[-.12,.98,.2,.045]],l,7);k.dab(.42,.03,.12,.1,.05,.06,0x5a3420,0,8);k.dab(-.38,.05,-.08,.1,.05,.06,0x5a3420,0,8)});man.add(body);
  const arm=make(k=>{k.rope([[0,0,0,.06],[.2,-.06,.05,.058],[.42,.02,.09,.045]],0x5474ae,7);k.dab(.48,.03,.1,.045,.05,.04,0xc98a54,0,8)});arm.position.set(.24,1.36,.02);man.add(arm);
  // What he sows.
  const N=46,seeds=Array.from({length:N},(_,i)=>{const g=shine(root,0,0,0,.34,i%4?0xffe27a:0xfff8d8);g.userData.k=r();g.userData.i=i;return g});
  const planted=Array.from({length:26},()=>{const g=shine(root,-3.5+r()*8,.12,-6.5+r()*5.2,.5,0xfff0a0);g.userData.k=r();return g});
  return {scene,at:[.3,1.4,-4.3],frame:(cam,t)=>{const tall=cam.aspect<.9;drift(cam,t,[-1.4,1.9,5.4],tall?[.4,1.55,2.4]:[-.1,1.5,1.3],[2,2.6,-20],tall?[.9,1.9,-10]:[1.2,1.95,-10],5.6)},
    tick(t){const c=t*.42%1,swing=c<.6?sin(c/.6*PI):0;arm.rotation.z=-.55+.95*swing;arm.rotation.y=-.9+1.5*ease(sat(c/.6));man.rotation.z=.02*sin(t*2.6);man.position.y=.05+.02*abs(sin(t*2.6*.5));
      for(const g of seeds){const q=(c-.26-.1*g.userData.k+1)%1*2.4,k=g.userData.k,a=-.5+1.3*((g.userData.i*.618)%1);g.visible=q<1;if(q<1){g.position.set(.72+cos(a)*2.6*q*(.5+k),1.45+1.0*q-2.35*q*q,-4.1+sin(a)*2.2*q+.4*q);g.material.opacity=.95*(1-q**4)}}
      for(const g of planted)g.material.opacity=.32+.3*sin(t*(1+g.userData.k)+g.userData.k*9)}};
}
const makers={anselm:cafe,elise:rhone,theodule:sower};
export const relics={
  anselm:{x:19.4,z:-14.6,from:2,act:'Light the missing lamp',clue:'A lamp is missing. Anselm counts them all, but never past the stream.'},
  elise:{x:75.9,z:-42.6,from:0,act:'Draw him',clue:'There is a space beside Élise. Look for a line in the sand by the quay.'},
  theodule:{x:-72.6,z:-12.2,from:0,act:'Pick up the star',clue:'Théodule counts eleven. Something is glowing in the wheat, far to the west.'}
};
export const makeReverie=(id,{shine})=>makers[id](shine);
// What each of them is missing, waiting out in the valley.
export function makeRelics(scene,land,{shine}){
  const oil=studies(),cloth=oil.clone();cloth.map=weave('cloth');const R={};
  const add=(id,draw)=>{const {x,z}=relics[id],g=new T.Group();g.position.set(x,land.height(x,z),z);scene.add(g);g.visible=false;const k=brush(oil,false,.3);draw(k,g);const m=dress(k.finish(),'cloth',cloth);g.add(m);R[id]={g,m};return R[id]};
  add('anselm',k=>{pole(k,[0,0,0],[0,2.5,0],.06,0x1c2a3c);k.profile(0x24344a,[[0,.17,.17],[.14,.14,.14],[.26,.07,.07]].map(q=>[q[0],q[1],q[2]]),.05,10);for(let i=0;i<4;i++){const a=i/4*TAU+.78;pole(k,[sin(a)*.11,2.52,cos(a)*.11],[sin(a)*.19,2.96,cos(a)*.19],.018,0x1c2a3c)}k.profile(0x35506c,[[2.96,.25,.25],[3.04,.16,.16],[3.2,.03,.03]].map(q=>[q[0],q[1],q[2]]),.05,10);k.dab(0,2.72,0,.12,.17,.12,0x4a6a86,0,10)});
  R.anselm.bulb=new T.Mesh(new T.SphereGeometry(.15,16,12),new T.MeshBasicMaterial({color:0xffe27a}));R.anselm.bulb.scale.y=1.3;R.anselm.bulb.position.y=2.72;R.anselm.bulb.visible=false;R.anselm.g.add(R.anselm.bulb);
  R.anselm.light=shine(R.anselm.g,0,2.72,0,3.4,0xffcb4a);R.anselm.light.material.opacity=0;
  add('elise',k=>{const C=0xf3ecd6,L=(p,r=.012)=>k.rope(p.map((q,i)=>[...q,i===0||i===p.length-1?r*.4:r]),C,5);// one line, not finished
    L([[-.13,0,0],[-.12,.45,.01],[-.1,.86,0]]);L([[.14,0,.01],[.12,.45,0],[.1,.86,0]]);L([[-.2,.82,0],[-.22,1.1,.01],[-.2,1.4,0],[-.06,1.48,0]]);L([[.2,.9,0],[.23,1.15,0],[.19,1.4,0],[.06,1.48,.01]]);
    L(Array.from({length:12},(_,i)=>[.095*sin(i/11*5.4),1.63+.12*cos(i/11*5.4),0]));L([[-.17,1.71,0],[0,1.74,.01],[.18,1.70,0]]);L([[-.2,1.38,0],[-.34,1.1,.02],[-.3,.86,.04]],.010);k.dab(.36,.02,.22,.03,.02,.1,C,0,6)});
  add('theodule',(k,g)=>{for(let i=0;i<9;i++){const a=i/9*TAU;k.rope([[0,.2,0,.03],[cos(a)*.13,.2+.1*sin(a*2),sin(a)*.13,.045],[cos(a+.4)*.27,.2+.12*sin(a*2),sin(a+.4)*.27,.006]],i%2?0xfff1a0:0xf5c63a,5)}k.dab(0,.2,0,.09,.09,.09,0xfffbe0,0,12)});
  R.theodule.light=shine(R.theodule.g,0,1.45,0,4.2,0xffe06a);
  return {tick(t,s,cam){
    for(const id in R){const q=R[id],f=s.folk?.[id],open=!!f?.quest,d=hypot(s.x-relics[id].x,s.z-relics[id].z);q.g.visible=open&&d<70&&!(f.found&&id!=='anselm');if(!q.g.visible)continue;
      if(id==='anselm'){const lit=f.found?1:0,o=q.light.material;q.bulb.visible=!!lit;o.opacity+=((lit?.8+.05*sin(t*3):.05+.04*sin(t*1.3))-o.opacity)*.06}
      if(id==='elise')q.g.rotation.y=Math.atan2(s.x-relics.elise.x,s.z-relics.elise.z);
      if(id==='theodule'){q.m.rotation.set(.9+.12*sin(t*.7),t*.5,0);q.m.scale.setScalar(1.35);q.m.position.y=1.25+.07*sin(t*1.4);q.light.material.opacity=.55+.2*sin(t*2.2)}}
  },near(s){for(const id in relics){const f=s.folk?.[id];if(f?.quest&&!f.found&&hypot(s.x-relics[id].x,s.z-relics[id].z)<2.1)return id}return null}};
}
