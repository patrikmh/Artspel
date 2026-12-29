import * as T from 'three';
import {brush} from './villagers.js';
import {makeSitters,implement} from './sitters.js';
import {miniature} from './paint.js';

const {PI,sin,cos,min,max}=Math;
const clamp=t=>max(0,min(1,t));
const ease=t=>(t=clamp(t),t*t*(3-2*t));

// Frame both hands and face in the clear area above or beside the dialogue.
export function frameSpeaker(cam,stage,site,state={},line=0){
 const tall=cam.aspect<.9,split=cam.aspect>=1.5;
 const extra=split?-.088:tall?.048:0;
 // The bucket and jug have to fit in the same shot. Leave additional
 // room for the subtitles to the right of that shot on wide screens.
 // On a phone look diagonally up the lane, clear of the house behind us.
 const halfWidth=cam.aspect*Math.tan(cam.fov*PI/360);
 const wellDistance=max(2.06,1.31/(halfWidth*(split?.48:1)));
 const shot=site==='vincent'?[-3,15,.47,1.61,1.37,-.055,1.294]:
  site==='boy'?(state.dawn?[-20,-23.9,-.086,1.42,1.33,0,.988]:[-20,-23.9,-.19,1.44,1.29,.01,1.102]):
  site!=='woman'?null:
  state.well&&line===0?(tall?[-4.2,-11,.95,2.22,2.85,-.48,.808]:
   [-4.2,-11,-.94,1.82,wellDistance,-.825,1.031]):
   [-4.2,-11,-.16,1.61,1.58,tall?-.1:-.37,1.133];
 if(!shot)return false;
 const [x,z,u,v,w,X,Y]=shot,y=stage.height(x,z);
 cam.position.set(x+u,y+v,z+w);
 cam.lookAt(x+X,y+Y-extra,z);
 cam.userData.focus=Math.hypot(u,v-Y,w);
 // Compose to the left on wide screens without moving the visitor.
 // Both renderers understand a physical camera shift.
 if(split){
   const distance=cam.userData.focus;
   const shift=.427*distance*Math.tan(cam.fov*PI/360)*min(2.7,cam.aspect);
   cam.translateX(shift)
 }
 return true
}

// Rebuild the signed painting from the same stroke paths as the journal.
// The lower corners travel with the boy's hands as he lifts the paper.
function lastSheet(frame,oil,hands){
 const sheet=new T.Group();
 sheet.name='Vincent visar morgonen';
 const mount=new T.Mesh(new T.BoxGeometry(.423,.264,.006),
    new T.MeshBasicMaterial({color:0xffe6ae}));
 const work=new T.Mesh(new T.PlaneGeometry(.4,.24),new T.MeshBasicMaterial());
 work.position.z=.004;
 sheet.add(mount,work);frame.add(sheet);
 const gift=implement(oil,false,false);
 gift.name='Penseln på fönsterbrädan';
 gift.rotation.set(-PI*.5,.02,-.181);
 gift.position.set(-.426,.981,.254);frame.add(gift);
 const pencil=implement(oil,true,false);
 pencil.name='Pennan på fönsterbrädan';
 pencil.rotation.set(-PI*.5,-.05,-.36);
 pencil.position.set(.366,.971,.293);frame.add(pencil);
 const tip=new T.Vector3(),thumb=new T.Vector3();
 let previous;
 return (s,close)=>{
   const sketch=hands.picture;
   gift.visible=!!s.finished;
   pencil.visible=!!sketch;
   if(sketch!==previous){
     previous=sketch;
     work.material.map?.dispose();
     work.material.map=null;
     if(sketch){
       const c=document.createElement('canvas');
       c.width=500;c.height=300;
       if(miniature(c,sketch)){
         const tex=new T.CanvasTexture(c);
         tex.colorSpace=T.SRGBColorSpace;
         work.material.map=tex
       }
     }
     work.material.needsUpdate=true
   }
   sheet.visible=!!work.material.map;
   if(!close||!sheet.visible)return;
   frame.worldToLocal(hands.left.getWorldPosition(tip));
   frame.worldToLocal(hands.right.getWorldPosition(thumb));
   const rise=hands.raise;
   sheet.position.lerpVectors(tip,thumb,.5);
   sheet.position.y+=.018*rise;
   sheet.position.z+=.029;
   // Rotate the long edge onto the line between the wrists. Both thumbs
   // remain in front of the sheet as the boy turns to the visitor.
   const dx=tip.x-thumb.x,dz=tip.z-thumb.z;
   sheet.rotation.set(-1.3+.983*rise,Math.atan2(-dz,dx),
    Math.atan2(tip.y-thumb.y,Math.hypot(dx,dz)),'YZX');
   sheet.scale.x=max(.78,min(1.09,(tip.distanceTo(thumb)+.044)/.415))
 }
}

// A projecting window over the same illuminated bay as the original study.
// A ledge runs under the wrists, with warm colour on the upward edge.
function windowBay({at,land,oil,plank,grain,copper,edging,cool,shine},hands){
 const frame=at(-20,-23.9);
 frame.name='Fönstret mot väster';
 land.colliders.push({x:-20,z:-24.04,w:2.08,d:1.88});
 plank(frame,0,.37,-.46,1.96,1.12,1.17,cool);
 plank(frame,0,.803,.135,2.01,.108,.13,edging,2);
 plank(frame,0,.913,.239,2.14,.085,.64,grain,1);
 plank(frame,0,.922,.564,2.16,.038,.025,copper);
 plank(frame,0,1.474,-.674,1.96,1.33,.102,edging,3);
 plank(frame,0,2.135,-.42,2.15,.151,1.64,cool);
 plank(frame,0,2.049,.366,2.18,.052,.09,copper);
 const leaves=brush(oil);
 for(const side of [-1,1]){
   plank(frame,side*.95,1.444,-.395,.114,1.34,1.51,cool,3);
   plank(frame,side*.898,1.496,.269,.079,1.138,.19,grain,1);
   plank(frame,side*.867,1.498,.366,.022,1.108,.04,copper,1);
   // Light falls back into the room, across stripes of deep blue wood.
   const shutter=new T.Group();
   frame.add(shutter);shutter.position.set(.901*side,1.515,.35);
   shutter.rotation.y=side*(.57+side*.16);
   plank(shutter,side*.361,0,0,.733,1.17,.085,edging,2);
   for(let j=0;j<5;j++)plank(shutter,side*(.075+j*.146),0,.044,.138,1.15,.028,cool,1+j);
   for(const v of [-.39,.398]){
     plank(shutter,side*.36,v,.063,.74,.071,.061,edging,1);
     plank(shutter,side*.108,v,.094,.16,.03,.021,copper)
   }
   for(let i=0;i<9;i++){
     const x=side*(.36+i*.048),z=-.467+.069*sin(i),h=1.871+.057*cos(i*.83);
     leaves.rope([[x,.982,z,.041],[x+.037*side,1.18,z,.02],[x-.03*side,1.67,z,.028],
       [x,h,z,.027],[x-.096*side,2.053,z,.026]],i%2===0?0x9e4034:0xd68140,7)
   }
 }
 // The little sheet is illuminated, even before the first mark appears.
 const paper=new T.Mesh(new T.BoxGeometry(.61,.009,.316),new T.MeshBasicMaterial({color:0xffe6ae}));
 const present=lastSheet(frame,oil,hands);
 frame.add(paper);paper.position.set(-.053,.961,.323);paper.rotation.y=.097;
 const lines=brush(oil);
 for(let i=0;i<36;i++){
   const a=i/36*PI*2,k=i%2?.057:.077;
   lines.rope([[.011,.968,.33,.001],[k*sin(a),.969,.33+k*cos(a),.004],
    [1.32*k*sin(a+.24),.97,.33+k*1.14*cos(a+.24),.001]],i%3?0xffbd3d:0x9d5423,4)
 }
 const drawing=lines.finish();drawing.name='Hans egen sol';frame.add(drawing);
 const flecks=brush(oil,false,.11);
 const sparks=[];
 // The same four positions as the pair of diagonals in the star study.
 for(const x of [-.119,.119])for(const z of [-.068,.068]){
   const u=x-.053,v=z+.323;
   flecks.dab(u,.97,v,.02,.004,.02,0xc8792b);
   flecks.dab(u,.974,v,.011,.003,.011,0xfffcab);
   sparks.push(shine(frame,u,.974,v,.134))
 }
 const stars=flecks.finish();frame.add(stars);
 const candle=brush(oil,false,.27);
 const atFlame=(y,w,c)=>[y,w,w,.337,c,1,.59];
 candle.profile(0xffdf8f,[atFlame(.954,.101,0x522837),atFlame(.982,.118,0xf9a942),atFlame(.986,.056,0x723422),
   atFlame(1.007,.043),atFlame(1.263,.038),atFlame(1.279,.041),atFlame(1.274,.006,0xc57d39),atFlame(1.311,.003,0x492538)]);
 for(let i=0;i<8;i++){
   const a=i*PI/4,x=.59+.037*sin(a),z=.337+.037*cos(a);
   candle.rope([[x,1.276,z,.006],[x,1.248,z,.009],[x,1.217-.086*absSin(i),z,.005]],0xffeaa8,6)
 }
 frame.add(candle.finish());
 const flame=new T.Mesh(new T.SphereGeometry(.024,9,7),new T.MeshBasicMaterial({color:0xffedac}));
 frame.add(flame);flame.position.set(.59,1.353,.337);flame.scale.set(.81,2.21,.68);
 const light=shine(frame,.59,1.353,.337,.86);
 const glow=shine(frame,0,1.55,-.54,2.35,0xff963b);
 glow.material.opacity=.35;
 frame.add(leaves.finish());
 return (t,s,cam,reduced)=>{
   frame.visible=!cam||cam.position.distanceToSquared(frame.position)<68*68;
   present(s,frame.visible);
   drawing.visible=!!s.star&&!hands.picture;
   paper.visible=!hands.picture;
   stars.visible=!!s.orbit&&!s.star;
   for(const [i,spark] of sparks.entries()){
     spark.visible=stars.visible;
     spark.material.opacity=.56+(reduced?0:.23*sin(2*t+i))
   }
   const movement=reduced?0:sin(t*5.31)+.75*sin(t*9.38);
   flame.rotation.z=-.109+movement*.08+(s.wind?.15:0);
   flame.scale.y=2.21+movement*.24;
   light.material.opacity=.73+.074*movement
 }
}
const absSin=x=>Math.abs(sin(x));

// Wrap the crank, axle and reeved drum into one mesh. Keep the hanging
// handle at the end of the cord even while the bucket swings to a stop.
function windlass({at,oil,shine}){
 const frame=at(-6,-12);
 frame.name='Brunnens vev';
 const grain=0x9e5e37,copper=0xc97e35,gold=0xfada79,iron=0x1d2541;
 const wheel=brush(oil,false,.32);
 const axle=(x,r,c)=>[x,0,0,r,c];
 wheel.rope([axle(-1.07,.01,copper),axle(-1.04,.082),axle(-.86,.084),axle(-.81,.071),
  axle(-.37,.077),axle(-.349,.218,iron),axle(-.309,.212,copper),axle(.309,.212,copper),
  axle(.349,.218,iron),axle(.37,.077),axle(.92,.077),axle(.961,.08,iron),axle(1.13,.047),
  axle(1.154,.001,gold)],grain,21);
 wheel.rope([[1.077,.051,0,.033],[1.089,-.05,0,.06],[1.09,-.369,0,.048],[1.107,-.412,0,.027]],iron);
 wheel.rope([[1.06,-.391,0,.04],[1.137,-.391,0,.037],[1.273,-.391,0,.041],[1.294,-.391,0,.011,gold]],copper);
 const coil=[];
 for(let i=0;i<241;i++){
   const a=i*PI/8;
   coil.push([-.3+i*.0025,.215*cos(a),.215*sin(a),.022,i%7?copper:gold])
 }
 wheel.rope(coil,copper,6);
 const drum=wheel.finish();
 drum.position.y=1.77;frame.add(drum);
 const twist=brush(oil,false,.18);
 for(const dir of [-1,1]){
   const line=[];
   for(let i=0;i<89;i++)line.push([.008*dir*cos(i),-i/88,.008*dir*sin(i),.011]);
   twist.rope(line,dir>0?copper:gold,5)
 }
 const end=brush(oil,false,.18);
 for(let i=0;i<9;i++){
   const u=.044*sin(i*2.7),v=.036*cos(i*2.7);
   end.rope([[.004,.012,0,.005],[u*.5,-.047,v*.33,.005],[u,-.069-.051*absSin(i),v,.001]],i%2?copper:gold,5)
 }
 const frayed=end.finish();frame.add(frayed);
 const rope=twist.finish();
 frame.add(rope);rope.position.set(0,1.77,.223);
 const wood=brush(oil,false,.26);
 // The axis is the bend at the top of the handle.
 const handle=[];
 for(let i=0;i<=24;i++)handle.push([.189*cos(i*PI/24),-.261+.261*sin(i*PI/24),0,.014]);
 wood.rope(handle,iron,8);
 wood.profile(grain,[[-.542,.137,.137,0,iron],[-.526,.154,.154],[-.51,.157,.157,0,iron],[-.486,.157,.157,0,iron],
  [-.475,.157,.157,0,copper],[-.34,.174,.174],[-.332,.176,.176,0,iron],[-.302,.18,.18,0,iron],
  [-.294,.182,.182,0,copper],[-.256,.183,.183],[-.251,.163,.163,0,gold],[-.268,.161,.161,0,iron],
  [-.283,.163,.163,0,0x23568a],[-.284,.001,.001,0,0x234178]],.008,28);
 for(let i=0;i<17;i++){
   const a=i*2*PI/17,x=sin(a),z=cos(a);
   wood.rope([[.155*x,-.49,.155*z,.003],[.169*x,-.398,.169*z,.009],[.176*x,-.341,.176*z,.004]],i%2?gold:0x552f37,4);
   wood.dab(.18*x,-.317,.18*z,.006,.007,.006,copper,0,5)
 }
 const bucket=wood.finish();bucket.name='Vattenhinken';frame.add(bucket);
 const glint=shine(bucket,.044,-.251,.032,.407,0x7dbaff);
 const drops=Array.from({length:7},(_,i)=>{
   const m=new T.Mesh(new T.IcosahedronGeometry(.009+i*.0007,0),
    new T.MeshBasicMaterial({color:i%2?0xa9dbe3:0xffe890}));
   m.scale.y=1.85;bucket.add(m);return m
 });
 let full,started;
 return (t,s,cam,reduced)=>{
   const filled=!!s.well;
   if(full!==filled){
     started=full===undefined||!filled||reduced?t-6:t;
     full=filled
   }
   frame.visible=!cam||cam.position.distanceToSquared(frame.position)<51*51;
   if(!frame.visible)return;
   const age=t-started;
   const lift=filled?(reduced?1:ease(age/1.76)):0;
   const sway=filled&&!reduced?.123*sin(7*age)*Math.exp(-1.43*max(0,age-1.21)):0;
   const length=1.12-.93*lift;
   frayed.visible=!filled;
   frayed.position.set(0,1.22,.223);
   drum.rotation.x=-.93*lift/.215;
   rope.scale.y=filled?length:.55;
   rope.rotation.z=sway;
   bucket.position.set(length*sin(sway),1.77-length*cos(sway),.223);
   bucket.rotation.z=-sway*.56;
   bucket.rotation.y=.12*lift+.87*sway;
   glint.visible=lift>.72;
   for(const [i,drop] of drops.entries()){
     const u=((age+.189*i)*1.31)%1;
     drop.visible=!reduced&&lift>.63&&age<4.96;
     if(drop.visible)drop.position.set(.131*cos(i),-.542-u*u*.74,.127*sin(i))
   }
 }
}

export function makeNocturne(parts){
 const hands={mouth:parts.mouth},sitters=makeSitters(parts,hands),window=windowBay(parts,hands),well=windlass(parts);
 return (t,s,cam,conversation,reduced)=>{
   hands.picture=s.art?.find(a=>a.tag==='dawn'&&a.knots?.length);
   sitters(t,s,cam,conversation,reduced);
   window(t,s,cam,reduced);
   well(t,s,cam,reduced)
 }
}
