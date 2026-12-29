import * as T from 'three';
import {drift} from './performance.js';
// West of the hill Vincent ran out of evening. The paint thins to a few loaded
// strokes, then pencil, then linen. Notes to himself are still in the margin.
export const corner={x:-40,z:20,r:10.5};
const {sin,cos,PI,max,min,hypot,abs}=Math,TAU=2*PI;
const sat=x=>min(1,max(0,x));
const rand=(()=>{let s=77;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})();
function sheet(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
function pencil(g,points,{w=2.2,c='#26262f',a=.88,twice=true}={}){
  // Searching lines: every contour is drawn, doubted and drawn again.
  for(let k=0;k<(twice?2:1);k++){
    g.strokeStyle=c;g.globalAlpha=a*(k?.45:1);g.lineWidth=1.7*w*(k?.7:1);g.lineCap='round';g.beginPath();
    points.forEach(([x,y],i)=>{const q=k*3.5,X=x+(rand()-.5)*q,Y=y+(rand()-.5)*q;i?g.lineTo(X,Y):g.moveTo(X,Y)});g.stroke();
  }
  g.globalAlpha=1;
}
function linen(g,w,h){
  g.fillStyle='#d9c9a6';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=3){g.fillStyle=y%6?'#fff3d224':'#8a744d26';g.fillRect(0,y,w,1.4)}
  for(let x=0;x<w;x+=3){g.fillStyle=x%6?'#fff6dc20':'#80694222';g.fillRect(x,0,1.4,h)}
  for(let i=0;i<900;i++){g.fillStyle=i%2?'#a08a5e30':'#fff8e030';g.fillRect(rand()*w,rand()*h,4+rand()*16,1.6)}
}
const write=(g,text,x,y,size=34,a=-.06)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#3a3a48';g.globalAlpha=.78;g.font='italic '+size+'px Ink, Georgia, serif';g.fillText(text,0,0);g.restore()};
function dab(g,x,y,len,wid,angle,colour,dark){
  g.save();g.translate(x,y);g.rotate(angle);
  g.fillStyle=dark;g.beginPath();g.ellipse(2,4,len,wid*1.05,0,0,TAU);g.fill();g.fillStyle=colour;g.beginPath();g.ellipse(0,0,len,wid,0,0,TAU);g.fill();
  for(let i=-2;i<=2;i++){g.strokeStyle=i%2?'#ffffff50':'#00000028';g.lineWidth=wid*.16;g.beginPath();g.moveTo(-len*.8,i*wid*.33);g.lineTo(len*.82,i*wid*.33+(rand()-.5)*3);g.stroke()}
  g.restore();
}
export function makeUnfinished(scene,land,{say}={}){
  const {x:X,z:Z,r}=corner,S=1024,k=S/(2*r);
  const ground=sheet(S,S,(g,w,h)=>{
    linen(g,w,h);
    // A faint grid for carrying the drawing over, then the whirl he planned.
    for(let i=1;i<8;i++){pencil(g,[[i*w/8,40],[i*w/8+2,h-40]],{w:1,a:.24,twice:false});pencil(g,[[40,i*h/8],[w-40,i*h/8+2]],{w:1,a:.24,twice:false})}
    for(let q=0;q<4;q++)pencil(g,Array.from({length:70},(_,i)=>{const a=i*.17+q*.35,d=30+i*3.4+q*9;return [w*.44+d*cos(a),h*.42+d*.8*sin(a)]}),{w:2.4,a:.6});
    for(let q=0;q<5;q++)pencil(g,Array.from({length:30},(_,i)=>[90+i*29,h*.78+q*17+18*sin(i*.3+q)]),{w:2,a:.5});
    write(g,'jaune',w*.42,h*.39,40);write(g,'bleu, plus de bleu',w*.63,h*.29,34,.09);write(g,'?',w*.71,h*.55,84,.1);write(g,'11',w*.27,h*.66,52);write(g,'à finir demain',w*.33,h*.87,38,-.03);
    // His first loaded strokes creep in from the finished side.
    const cols=[['#2a5fae','#16305f'],['#3f86c8','#1d3f74'],['#e8b53a','#8a5a1c'],['#1f3f86','#101f4c'],['#8fb8d8','#41648c'],['#4f7a4a','#22402a']];
    for(let i=0;i<620;i++){
      const a=rand()*TAU,q=1-rand()**2.2*.42,x=w/2+cos(a)*q*w/2,y=h/2+sin(a)*q*h/2,[c,d]=cols[Math.floor(rand()*cols.length)];
      if(q>.6+.13*sin(3*a+1)+.08*sin(7*a))dab(g,x,y,16+rand()*24,4+rand()*5,a+PI/2+.5*sin(a*4),c,d);
    }
  });
  const N=56,g=new T.BufferGeometry(),p=[],uv=[],ix=[];
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
    const u=i/N*2-1,v=j/N*2-1,x=X+u*r,z=Z+v*r,d=hypot(u,v);
    p.push(x,land.height(x,z)+.055+.05*sat((1-d)*3),z);uv.push(i/N,1-j/N);
    if(i&&j){const a=j*(N+1)+i;ix.push(a-N-2,a-1,a-N-1,a-N-1,a-1,a)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const cloth=new T.MeshLambertMaterial({map:ground,transparent:true,side:T.DoubleSide,emissive:0x5a503c,emissiveIntensity:.55});
  cloth.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 q=vMapUv*2.-1.;float a=atan(q.y,q.x),d=length(q);
      float torn=.88+.045*sin(3.*a+1.)+.03*sin(11.*a)+.02*sin(31.*a+d*40.);
      diffuseColor.a*=smoothstep(torn,torn-.05,d);if(diffuseColor.a<.02)discard;`);
  };
  const floor=new T.Mesh(g,cloth);floor.name='Oavslutat hörn';floor.renderOrder=2;scene.add(floor);
  // Things that were only ever outlined stand like cut-outs in the open air.
  const props=[];
  function standing(w,h,x,z,turn,draw,sway=0){
    const map=sheet(Math.round(w*150),Math.round(h*150),(g,W,H)=>draw(g,W,H));
    const m=new T.Mesh(new T.PlaneGeometry(w,h).translate(0,h/2,0),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.04,side:T.DoubleSide,color:0xd8d2c4}));
    m.position.set(x,land.height(x,z)-.02,z);m.rotation.y=turn;scene.add(m);props.push({m,sway,phase:rand()*9});return m;
  }
  const shape=(g,pts,fill)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.save();g.clip();linen(g,g.canvas.width,g.canvas.height);fill?.();g.restore()};
  // A house: right half painted, left half a promise.
  standing(4.6,4.2,X-4.2,Z-5.2,.35,(g,W,H)=>{
    const wall=[[W*.1,H*.98],[W*.1,H*.46],[W*.5,H*.08],[W*.9,H*.46],[W*.9,H*.98]];
    shape(g,wall,()=>{
      for(let i=0;i<240;i++){const x=W*(.52+.4*rand()),y=H*rand();if(x>W*(.56+.07*sin(y*.02)))dab(g,x,y,26+rand()*18,6,y<H*.46?.75:.04*sin(i),y<H*.46?['#7c3f2c','#a65b35','#5a2c2a'][i%3]:['#3b66a0','#5c8bbb','#2c4a82','#88a9c0'][i%4],'#16264a')}
      g.fillStyle='#f3bd3f';g.fillRect(W*.66,H*.6,W*.12,H*.16);
    });
    pencil(g,[...wall,wall[0]],{w:4});pencil(g,[[W*.05,H*.5],[W*.5,H*.05],[W*.95,H*.5]],{w:4});pencil(g,[[W*.22,H*.6],[W*.36,H*.6],[W*.36,H*.76],[W*.22,H*.76],[W*.22,H*.6]]);pencil(g,[[W*.29,H*.6],[W*.29,H*.76]]);
    pencil(g,[[W*.42,H*.98],[W*.42,H*.72],[W*.54,H*.72],[W*.54,H*.98]]);write(g,'rouge ?',W*.2,H*.4,40,-.3);
  });
  standing(2,6.2,X+3.6,Z-5.6,-.3,(g,W,H)=>{
    const side=s=>Array.from({length:12},(_,i)=>{const u=i/11;return [W*(.5+s*(.36*sin(PI*min(1,u*1.05+.08))**.8+.03*sin(i*2.3))),H*(.02+.96*u)]});
    const tree=[...side(1),...side(-1).reverse()];
    shape(g,tree,()=>{for(let i=0;i<190;i++){const y=H*(1-rand()**1.7*.62);dab(g,W*(.15+.7*rand()),y,24+rand()*20,6,-PI/2+.35*sin(i),['#1f3b2c','#35563a','#17294a','#5f7a3e'][i%4],'#0e1a22')}});
    pencil(g,[...tree,tree[0]],{w:4});for(let q=0;q<5;q++)pencil(g,Array.from({length:12},(_,i)=>[W*(.5+(.05*q-.1)+.09*sin(i*.8+q)),H*(.08+i*.075)]),{w:2,a:.5});
  },.012);
  // Somebody he meant to put here. Only the gesture exists.
  standing(1.3,2,X-.6,Z-3.4,.05,(g,W,H)=>{
    pencil(g,Array.from({length:22},(_,i)=>[W*(.5+.12*cos(i*.3)),H*(.14+.08*sin(i*.3))]),{w:4});
    pencil(g,[[W*.42,H*.24],[W*.3,H*.55],[W*.24,H*.97],[W*.76,H*.97],[W*.7,H*.55],[W*.58,H*.24]],{w:4});pencil(g,[[W*.36,H*.32],[W*.14,H*.5],[W*.22,H*.62]],{w:3});pencil(g,[[W*.64,H*.32],[W*.9,H*.2],[W*.96,H*.06]],{w:3});
    write(g,'qui ?',W*.62,H*.75,38,.1);
  },.02);
  // The colours he would have needed, tried out in a row.
  const chips=['#f6c02c','#2f6fc4','#16306e','#c8541e','#6f9a4c','#f3ecd2'];
  standing(2.6,.9,X+1.6,Z+1.6,2.7,(g,W,H)=>{shape(g,[[4,8],[W-4,4],[W-8,H-6],[8,H-10]],()=>chips.forEach((c,i)=>{for(let q=0;q<5;q++)dab(g,W*(.1+i*.16)+rand()*8,H*(.28+.1*q),24,7,rand()*.4-.2,c,'#0003')}));write(g,'1   2   3   4   5   6',W*.09,H*.92,34,0)});
  let said=0,wait=1.2,previous;
  function tick(t,{x,z,speed},reduced){
    const dt=previous===undefined||t<previous?0:min(.2,t-previous);previous=t;
    for(const {m,sway,phase} of props)if(sway)m.rotation.z=reduced?0:sway*drift(t*.4,phase)*2;
    const d=hypot(x-X,z-Z);
    if(d<r*.72&&said<3){wait-=dt;if(wait<0&&(said||speed>.2||true)){say?.(['Målningen tar slut här. Det finns bara duk.','Han kom aldrig tillbaka för att göra klart det här hörnet.','Någon har skrivit siffror här. Gult. Blått. Ett frågetecken.'][said++]);wait=9}}
    else if(d>r*2.5&&said){said=0;wait=1.2}
  }
  return {tick,floor};
}
