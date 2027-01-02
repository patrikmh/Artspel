import {oil} from './quay.js';
import {cast,wellkeeper,pickers} from './cast.js';
import {himself} from './sitters.js';
// Everybody's likeness, painted from the same description as their body in
// the valley. One loaded hand for the talk, one pencil for the sketchbook.
// Those who have sat for a portrait (provence/faces.js) are put on the same ground.
const hex=c=>'#'+(c&0xffffff).toString(16).padStart(6,'0');
const blend=(a,b,t)=>{const f=k=>Math.round((a>>k&255)*(1-t)+(b>>k&255)*t)<<k;return f(16)|f(8)|f(0)};
const others={
 'You':{skin:0xe8b27e,hair:0x5a3118,hat:'none',coat:0x2f6fa8,trim:0xc4242b,age:.2,scarf:true,long:true},
 'The boy':{skin:0xf2bd8c,hair:0x9a4a1e,hat:'none',coat:0x2b4f6e,trim:0xb8342c,age:0,scarf:true},
 'Pieter':{skin:0xd9a274,hair:0x5b4632,hat:'beret',beard:'long',coat:0x5d3b2c,trim:0xc9a25a,age:.6},
 'Piet Mondrian':{skin:0xe3b48c,hair:0x3a3230,hat:'none',beard:'moustache',coat:0x24242c,trim:0xf4f1e6,age:.7,glasses:true},
 'Salvador Dalí':{skin:0xe0ac7c,hair:0x14131a,hat:'none',beard:'waxed',coat:0x3a2540,trim:0xd9a93f,age:.4},
 'Joos':{skin:0xdca070,hair:0x6a4a2c,hat:'cap',beard:'full',coat:0x4c5a4a,trim:0xb23a32,age:.5},
 'Anneke':{skin:0xf0bb8e,hair:0x8a5a2c,hat:'shawl',coat:0x8a3b2f,trim:0xe9ddc2,age:.2},
 'Lise':{skin:0xf0bb8e,hair:0xc08a3c,hat:'kerchief',coat:0x4a6a7a,trim:0xe8c35a,age:0},
 'Pieterkin':{skin:0xf0bb8e,hair:0x7a4a22,hat:'cap',coat:0x6a5a34,trim:0xd9b56a,age:0},
 'Willem':{skin:0xd99e70,hair:0x8e8a80,hat:'felt',beard:'full',coat:0x3f4a5a,trim:0xb98a4a,age:.8}
};
export function sitter(name){
 if(name==='Vincent')return {...himself.build,hat:'none',coat:0x7fb3b0,trim:0x2f5f8f};
 const found=[...cast,wellkeeper,...pickers].find(c=>c.short===name||c.id===name);
 return found?.build||others[name]||null
}
// A head and shoulders in a 200 × 200 square.
export function portrait(canvas,name,{sketch=false,back=0x1f4fa3,sitting=null}={}){
 const who=sitter(name);if(!who)return false;
 const g=canvas.getContext('2d'),k=canvas.width/200;
 g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,200,200);
 let seed=7;for(const c of name)seed=seed*31+c.charCodeAt(0)|0;
 const {rand,pick,dab}=oil(g,seed);
 const pencil=['#4b3b32','#6b5647','#3a2d28'],tone=(c,o=pencil)=>sketch?pick(o):c;
 const put=(x,y,u,v,w,c,b=0)=>sketch?dab(x,y,u,v,Math.min(3.4,w*.34),tone(c)+(w>9?'a8':'e0'),b):dab(x,y,u,v,w,c,b);
 const child=who.age<.1,W=child?39:41*(who.w>1.2?1.12:1),H=child?47:52,cx=100,cy=child?98:92;
 const skin=who.skin,shade=blend(skin,0x35507e,.42),low=blend(skin,0x8a3a2a,.32),light=blend(skin,0xfff3cf,.5);
 if(!sketch)for(let i=0;i<150;i++){
  const a=rand(0,6.28),r=rand(20,128),x=cx+r*Math.cos(a),y=cy+r*Math.sin(a),b=a+rand(.2,.42);
  dab(x,y,cx+r*Math.cos(b),cy+r*Math.sin(b),rand(7,15),hex(blend(back,pick([0x0c1a3e,0xffffff,0xf2c14e]),rand(.05,.38))),rand(-3,3))
 }
 if(sitting){sitting(g);return true}
 const hair=who.hair,strands=(n,at)=>{for(let i=0;i<n;i++){const [x,y,u,v]=at(i/n,rand);put(x,y,u,v,rand(5,10),hex(blend(hair,pick([0x10131f,0xffd890,hair]),rand(0,.34))),rand(-5,5))}};
 if(who.long)strands(46,(t,r)=>{const s=t<.5?-1:1,x=cx+s*r(34,50);return [x,cy-r(4,30),x+s*r(0,9),cy+r(34,64)]});
 // Shoulders and collar.
 for(let i=0;i<(sketch?64:78);i++){const s=i%2?-1:1,u=rand(0,1),x=cx+s*(8+u*(child?52:66)),y=150+u*u*22+rand(-4,34);put(x,y,x+s*rand(6,18),y+rand(14,34),rand(9,16),hex(blend(who.coat,pick([0x0f1838,0xffffff,who.trim]),rand(0,.3))),rand(-4,4))}
 for(let i=0;i<16;i++){const y=rand(132,158),x=cx+rand(-15,12);put(x,y,x+rand(-5,7),y+rand(9,18),rand(8,13),hex(blend(shade,skin,rand(0,.5))))}
 for(const s of [-1,1])for(let i=0;i<5;i++)put(cx+s*(24-i*2),142+i*3,cx+s*(5+i),168+i*5,rand(7,11),hex(blend(who.trim,0x101a36,i*.08)),s*3);
 if(who.scarf)for(let i=0;i<30;i++){const x=cx+rand(-30,20),y=rand(141,161);put(x,y,x+rand(12,24),y+rand(-4,5),rand(7,12),hex(blend(who.trim,pick([0x4a0f1c,0xff9a6a]),rand(0,.45))),4)}
 // The face: strokes follow its roundness, warm to the left, blue to the right.
 if(sketch){g.strokeStyle=pencil[0];g.lineWidth=2.1;for(const d of [0,1.6]){g.beginPath();g.ellipse(cx+d,cy+d*.6,W-1,H-1,.02*d,.15,6.1);g.stroke()}
  for(let i=0;i<20;i++){const y=cy-18+i*3.2,x=cx+W*.38+rand(0,5);dab(x,y,x+rand(9,16),y-rand(5,9),1.7,'#6b564799')}}
 else for(let i=0;i<270;i++){
  const a=rand(0,6.283),r=Math.sqrt(rand(0,1)),x=cx+r*W*Math.cos(a),y=cy+r*H*Math.sin(a),side=(x-cx)/W,l=rand(7,16),way=Math.atan2((y-cy)/H,(x-cx)/W)+1.57;
  const c=side>.25?blend(skin,shade,Math.min(1,side*.95+rand(-.15,.15))):side<-.35?blend(skin,light,rand(.1,.6)):blend(skin,pick([low,light,skin]),rand(0,.42));
  dab(x-Math.cos(way)*l*.5,y-Math.sin(way)*l*.5,x+Math.cos(way)*l*.5,y+Math.sin(way)*l*.5,rand(4,8),hex(c),rand(-2,2))
 }
 // Ears, cheeks, nose, mouth, eyes.
 for(const s of [-1,1]){put(cx+s*W*.97,cy-5,cx+s*(W+5),cy+10,9,hex(s>0?shade:low),s*3);if(!sketch)for(let i=0;i<5;i++)dab(cx+s*21+rand(-7,7),cy+16+rand(-4,4),cx+s*21+rand(-4,9),cy+18+rand(-4,4),6,hex(blend(low,0xe0563a,.35))+'b0')}
 const deep=blend(skin,0x2a1a2a,.62),ey=cy-5,gap=child?17:16;
 put(cx+2,cy-6,cx+(child?6:9),cy+14,5,hex(deep),3);put(cx-3,cy-8,cx-1,cy+12,6,hex(light),1);put(cx-5,cy+16,cx+8,cy+16,4.5,hex(deep),3);
 for(const s of [-1,1]){
  const x=cx+s*gap;
  if(!sketch){dab(x-9,ey,x+9,ey,10,hex(blend(skin,shade,.6)),0);dab(x-8,ey+1,x+8,ey+1,7.5,'#f7efdc',0)}
  g.fillStyle=sketch?pencil[2]:'#152138';g.beginPath();g.arc(x+1,ey+1,child?4.6:3.9,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x-.6,ey-.7,1.4,0,7);g.fill();
  dab(x-9,ey-2,x+9,ey-1,3.4,sketch?pencil[0]:hex(deep),-4);
  put(x-10,ey-12+s*(who.id?0:1),x+10,ey-12-s,child?4:6,hex(blend(who.brow||hair,0x1a1420,.25)),-4);
  if(who.age>.6)for(let i=0;i<2;i++)dab(x+s*11,ey+4+i*3,x+s*16,ey+6+i*4,1.8,hex(deep)+'90')
 }
 dab(cx-11,cy+27,cx+11,cy+27,4.4,sketch?pencil[0]:hex(blend(0xa8423a,skin,.2)),3);if(!sketch)dab(cx-7,cy+30,cx+7,cy+30,4,hex(blend(0xd8786a,skin,.3)),2);
 if(who.glasses){g.strokeStyle=sketch?pencil[0]:'#1a1a22';g.lineWidth=2.4;for(const s of [-1,1]){g.beginPath();g.arc(cx+s*gap,ey+1,11,0,7);g.stroke()}g.beginPath();g.moveTo(cx-5,ey);g.lineTo(cx+5,ey);g.stroke()}
 if(who.beard==='waxed')for(const s of [-1,1])for(let i=0;i<3;i++)dab(cx+s*2,cy+21,cx+s*34,cy-2-i,4-i,'#14131a',9);
 else if(who.beard){
  const full=who.beard!=='moustache',long=who.beard==='long';
  if(full)strands(78,(t,r)=>{const a=-.18+3.5*t,x=cx+W*.93*Math.cos(a),y=cy+13+H*.70*Math.max(0,Math.sin(a));return [x+r(-4,4),y+r(-12,2),x*.93+cx*.07+r(-4,4),y+r(8,long?40:18)]});
  strands(18,(t,r)=>{const s=t<.5?-1:1;return [cx+s*r(0,5),cy+20+r(-2,2),cx+s*r(13,20),cy+25+r(0,5)]});
  if(full){dab(cx-9,cy+28,cx+9,cy+28,4.2,sketch?pencil[0]:'#a8483c',3)}
 }
 const hood=['hood','shawl','kerchief'].includes(who.hat);
 // Hair combed over the skull, then whatever is worn on top of it.
 if(who.hat!=='tall'||true)strands(hood?18:74,(t,r)=>{const a=3.02+t*3.36,R=r(.88,1.13),x=cx+W*R*Math.cos(a),y=cy-6+H*R*Math.sin(a);return [x,y,x+(cx-x)*r(.1,.4)+r(-6,6),y+r(-7,11)]});
 if(who.bun)strands(24,(t,r)=>{const a=t*6.28;return [cx+15*Math.cos(a),cy-H-13+12*Math.sin(a),cx+13*Math.cos(a+.8),cy-H-13+10*Math.sin(a+.8)]});
 const cap=who.hat==='straw'?0xe9bd55:who.hat==='cap'?0xf0e6cf:who.hat==='ribbon'?who.trim:hood?who.trim:who.hat==='felt'?0x5a4030:who.hat==='beret'?0x2c3e66:0x1f2c50;
 const cloth=(n,at)=>{for(let i=0;i<n;i++){const [x,y,u,v,w]=at(i/n,rand);put(x,y,u,v,w||rand(8,13),hex(blend(cap,pick([0x141b34,0xffffff,cap]),rand(0,.3))),rand(-4,4))}};
 const top=cy-H;
 if(['tall','bicorne','felt','straw'].includes(who.hat)){
  const tall=who.hat==='tall'?46:who.hat==='bicorne'?30:26,brim=who.hat==='tall'?52:64;
  cloth(46,(t,r)=>{const x=cx-34+68*t;return [x,top+17,x+r(-3,3),top+17-tall+r(-3,5)]});
  cloth(30,(t,r)=>{const x=cx-brim+2*brim*t,y=top+18-(who.hat==='bicorne'?10*Math.sin(t*3.14):0)+5*Math.abs(t-.5);return [x-8,y+r(-3,3),x+15,y+r(-3,3)]});
  if(!sketch)for(let i=0;i<9;i++)dab(cx-34+i*7.6,top+9,cx-25+i*7.6,top+9,5,hex(who.trim))
 }else if(who.hat==='beret')cloth(48,(t,r)=>{const a=3.05+t*3.3;return [cx+4+48*Math.cos(a),top+18+20*Math.sin(a),cx+4+48*Math.cos(a)*r(.3,.8),top+15+20*Math.sin(a)*r(.4,1)]});
 else if(who.hat==='cap')cloth(58,(t,r)=>{const a=2.95+t*3.52;return [cx+45*Math.cos(a),top+22+27*Math.sin(a),cx+42*Math.cos(a)*r(.3,.9),top+17+27*Math.sin(a)*r(.4,1)]});
 else if(hood)cloth(104,(t,r)=>{const a=2.35+t*4.72,R=r(1,1.3),x=cx+W*R*Math.cos(a),y=cy-2+H*R*Math.sin(a);return [x,y,cx+W*R*Math.cos(a+.2),cy-2+H*R*Math.sin(a+.2)]});
 else if(who.hat==='ribbon')for(const s of [-1,1])cloth(9,(t,r)=>[cx+22,top+3,cx+22+s*r(12,22),top-6+r(-8,12)]);
 return true
}
