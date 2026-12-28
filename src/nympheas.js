import * as T from 'three';
import {Paint,sampler,add,tint,glaze,mul} from './pigment.js';
import {paintFilm} from './paintfilm.js';
import {floatingLeaves} from './water.js';
const {sin,cos,PI,max,min,abs,sqrt}=Math,TAU=PI*2;
const sat=x=>min(1,max(0,x));
const up=[0,1,0];

// Brushwork travels from the heel of each petal to its tip, even when the
// petal turns up towards the sun. Never project it through the entire flower.
class Petals extends Paint{
  tex=[];
  at(point,colour,u,v){
    this.vtx(point,colour);
    this.tex.push(this.u+u*this.length,this.offsetV+.14*v);
  }
  finish(parent,name,film){
    const mesh=this.mesh(parent,name,{map:film});
    mesh.material.color.multiplyScalar(1.22);
    mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(this.tex,2));
    this.tex=[];
    return mesh;
  }
}
const rose=[0xa32a65,0xe54474,0xfe7c9a,0xd6467b,0xff8678,0xe67683];
const peach=[0xffcb98,0xfabea8,0xf09ca8,0xe9859a,0xffdbc3];
const pearl=[0xefe1db,0xd6cde7,0xf7d0cd,0xffdeba,0xeea6ac];
const broken=[0xffcbad,0xffde9c,0xfff9d5,0xffebcc,0xfff6e2];

// Draw an asymmetric, double-curved corolla, with short, dry ridges of
// another hue laid over the body of the paint. The central flower has more
// divisions so its edge holds up when the player studies the dragonfly.
function cup(p,rand,pick,x,y,z,r,palette,layer,hero=false){
 const count=hero?13-2*layer:layer?7:10;
 const rows=hero?9:4,cols=hero?6:2;
 for(let j=0;j<count;j++){
   const a=j*TAU/count+layer*2.35+rand(-.098,.098);
   const cx=cos(a),cz=sin(a),tilt=rand(-.152,.167);
   const length=r*(.97-.21*layer)*rand(.85,1.08),w=rand(.176,.273)*r*(1-.132*layer);
   const height=r*(.337+.142*layer)*rand(.87,1.22),sweep=rand(-.18,.18);
   const base=pick([0x721955,0xab3052,0xa44b83,0x9b344d]);
   const flank=pick(palette),tip=pick(broken),sun=.52-.39*cx+.14*cz;
   const shade=tint(base,0x795b9f,.23+.14*cz);
   const root=p.v.length/3;
   p.u=rand(0,1);p.offsetV=rand(0,1);p.length=hero?.75:.46;
   function sample(u,v,h=0){
     const edge=sin(PI*u)**.73;
     const flat=(.052+.034*layer)*r+length*u*(1-.045*v*v);
     const across=w*v*(.071+.94*edge)+sweep*r*u*u;
     const arch=.061*u+.94*u*u+.225*sin(u*PI)*u+.027*cos(8*u+a)*u;
     const lift=height*arch+r*(.092*v*v*edge+.031*tilt*v+.015*cos(u*9+a)*v+.028*sin(u*5+v)*u)+h;
     return [x+cx*flat-cz*across,y+lift,z+cz*flat+cx*across];
   }
   for(let i=0;i<=rows;i++)for(let k=0;k<=cols;k++){
     const u=i/rows,v=2*k/cols-1;
     const wash=sat(1.94*u+.192*v+.16*sun-.18);
     const rim=sat((u-.57)*1.71+.12*v*v+.17*sun-.07+.08*sin(v*4+u*5));
     const paint=tint(tint(shade,flank,wash),tip,rim);
     const point=sample(u,v);
     p.at(point,mul(paint,.76+.18*sun+.13*v+.09*rand(-1,1)),u,v);
     if(i<rows&&k<cols){
       const at=root+i*(cols+1)+k,below=at+cols+1;
       p.ids.push(at,below,below+1,at,below+1,at+1);
     }
   }
   // Dry strokes ease apart at their ends. A few disappear into the next
   // layer, exactly as if dragged through a wet pool of rose madder.
   for(let k=0;k<(hero?22:3);k++){
     const u=rand(.09,.9),v=rand(-.89,.89);
     const end=min(.995,u+rand(.049,.34)),bend=rand(-.105,.105);
     const width=rand(.017,.107),lift=r*rand(.005,.017);
     const pigment=pick([flank,flank,tip,u<.35?shade:0xffe6c6,0xffbe7e]);
     const stroke=tint(flank,pigment,.62),shine=tint(stroke,tip,.24);
     const start=p.v.length/3;
     for(let q=0;q<3;q++){
       const t=u+(end-u)*q*.5,l=v+bend*sin(q*PI*.5);
       const b=width*(q===1?1:q?.15:.61);
       p.at(sample(t,l-b,lift),stroke,t,l-b);
       p.at(sample(t,l+b,lift),shine,t,l+b);
     }
     p.ids.push(start,start+1,start+2,start+2,start+1,start+3,start+2,start+3,start+4,start+4,start+3,start+5);
   }
 }
}

export function paintLilies(scene,bank,ripples){
 const [r,pick]=sampler(1990);
 const pads=new Paint(),rims=new Paint(),dust=new Paint(),petals=new Petals(),leaves=[];
 const brush=paintFilm('petal'),film=paintFilm('leaf');
 const radial=[0x40655d,0x547b6e,0x617249,0x648067,0x456873,0x73768e,0x7d8550,0x71867b];
 const lights=[0xf1d1b3,0x98b88f,0x8597bc,0xc0c4a0,0xf3da91,0x84a8a9,0xc4adbe];
 const violets=[0x40344e,0x243b62,0x4a3861,0x432744,0x463364,0x163754];
 const offsets=()=>[pads.v.length,rims.v.length,petals.v.length,dust.v.length];
 function raft(x,z,radius,flower=false,anchor=false){
   const leaf={x,z,r:radius,u:0,v:0,y:0,pitch:0,roll:0,anchor,start:offsets()};
   const a=r(0,TAU),y=anchor?.101:r(.031,.084),aspect=r(.76,1);
   const span=r(5.62,6.11),body=pick(radial),shadow=pick(violets),edge=pick(lights);
   const pale=tint(body,edge,r(.32,.68)),N=anchor?48:18;
   // A narrow V of water goes right through the pad. Both sides of the
   // notch curl up, independently of the buoyancy of the entire leaf.
   function pt(u,v,h=0){
     const b=a+span*u,c=cos(b),s=sin(b);
     const len=radius*v*(1+.038*sin(5*b)+.042*sin(3*b+a)+.02*sin(11*b+z));
     const lip=v*v*(.038*cos(3*b+.31)+.022*sin(7*b)+.077*(1-sat(min(u,1-u)*7)));
     return [x+c*len,y+radius*(lip+.048*(1-v)+.021*v*sin(2*b))+h,z+s*len*aspect];
   }
   for(let j=0;j<N;j++){
     const u=j/N,v=(j+1)/N,b=a+span*u;
     const mid=tint(body,pale,sat(.39-.45*cos(b)+r(-.19,.25)));
     const rim=tint(edge,mid,r(.04,.77)),glaze=tint(body,shadow,flower?.86:.33);
     pads.tri(pt(0,0),pt(u,.76),pt(v,.76),glaze,mid);
     pads.quad(pt(u,.76),pt(v,.76),pt(v,.942),pt(u,.942),mid,tint(mid,rim,.52));
     pads.quad(pt(u,.942),pt(v,.942),pt(v,1),pt(u,1),mid,rim);
     pads.quad(pt(u,1),pt(v,1),pt(v,1,-.027),pt(u,1,-.027),mid,shadow);
     rims.quad(pt(u,.95,-.027),pt(v,.95,-.027),pt(v,1.105,-.039),pt(u,1.105,-.039),shadow,pick(violets));
     if(j%2===0)pads.dash(pt(u,.16,.009),pt(u+.014,.89,.009),radius*.014,mid,radius*.0046,rim,up);
     if(j%3)pads.dash(pt(u,.98,.009),pt(v,.995,.008),radius*.025,mid,radius*.011,pick(lights),up);
   }
   for(let j=0;j<(anchor?94:20);j++){
     const u=r(.02,.98),rad=r(.19,.97),end=min(.986,u+r(.018,.15));
     const ink=tint(body,pick(lights),r(.38,.93));
     const h=r(.009,.025),w=radius*r(.011,.064);
     const from=pt(u,rad,h),to=pt(end,min(.99,rad+.056),h);
     pads.dash(from,to,w,ink,.19*w,j%3?pale:shadow,up);
     if(j%3===0)pads.dash(add(from,.018,.004,.004),pt(end,rad,h+.003),w*.22,edge,.003,ink,up);
   }
   if(flower){
     const l=min(radius*r(.52,.74),.395),palette=pick([peach,pearl,rose,rose,peach]);
     const Y=y+.048;
     for(let j=0;j<2;j++)cup(petals,r,pick,x,Y,z,l,palette,j);
     dust.oval(x,Y+.23*l,z,.28*l,.21*l,.28*l,0xc26c35,6);
     for(let j=0;j<14;j++){
       const d=r(.04,.24)*l,p=x+d*cos(2.4*j),q=z+d*sin(2.4*j);
       dust.dash([p,Y+.22*l,q],[p+.11*d,Y+r(.34,.62)*l,q+.013],.053*l,0xe78728,.043*l,0xffec94);
     }
   }
   leaf.end=offsets();leaves.push(leaf);return leaf;
 }
 const patches=[[-9,-12,25],[4,-13,28],[.1,14.1,12],[8,2,23],[-11,1,18],[-5,3.8,27],[4,6,23],[6,-1.7,20],[-7,-1,22],[-2,-10,21],[9,-11,12],[-11,10,17],[12,11,21],[6,14,9],[-6,13,16],[-3.65,10.96,15],[3.6,10.3,18]];
 for(const [x,z,n] of patches)for(let j=0;j<n;j++){
   const a=x+r(-2.43,2.54),b=z+r(-1.75,1.67),radius=r(.26,.64);
   if(bank(a,b)>-.57||Math.hypot(a+2.7,b-3)<1.07||Math.hypot(a,b-10)<1.4)continue;
   if(Math.hypot((a-6.15)*.98,(b-2.85)*.69)<1.02+radius||Math.hypot(a-3.15,b-4.7)<.94+radius||Math.hypot(a-9.45,b-4.7)<.94+radius)continue;
   // Keep the broken arc of daylight and the second pair of wings
   // legible even when the camera drops to the water line.
   if(Math.hypot(a+2.7,b-3)<1.43+radius||Math.hypot(a+3.72,b-4.99)<.82+radius)continue;
   if(leaves.some(l=>(l.x-a)**2+(l.z-b)**2<(.62*(l.r+radius))**2))continue;
   raft(a,b,radius,j%3===0);
 }
 const anchor=raft(-2.7,3,.86,false,true);
 const rim=rims.mesh(scene,'Flaques de laque',{transparent:true,opacity:.67,depthWrite:false});
 rim.renderOrder=2.2;rim.material.forceSinglePass=true;
 const meshes=[glaze(pads.mesh(scene,'Nymphéas'),film,1.77,1.37),rim,petals.finish(scene,'Pétales',brush),dust.mesh(scene,'Pollen')];
 const float=floatingLeaves(meshes,leaves,ripples);
 const bloom=new T.Group();scene.add(bloom);bloom.position.set(-2.7,.148,3);
 const crowns=[];
 for(let layer=0;layer<3;layer++){
   cup(petals,r,pick,0,0,0,.92,layer===1?peach:rose,layer,true);
   const mesh=petals.finish(bloom,'Corolle',brush);
   const pos=mesh.geometry.attributes.position;
   const rest=pos.array.slice(),angles=new Float32Array(pos.count);
   for(let i=0;i<pos.count;i++)angles[i]=sat(Math.hypot(pos.getX(i),pos.getZ(i))/(.92-.18*layer));
   crowns.push({pos,rest,angles,layer});
 }
 dust.oval(0,.248,0,.173,.129,.19,0xe78b28,11);
 for(let i=0;i<77;i++){
   const a=2.4*i,d=.17*sqrt((i+.5)/77),h=r(.395,.49)+.11*d;
   const tip=[d*cos(a),h,d*sin(a)];
   dust.pole([d*.57*cos(a),.24,d*.57*sin(a)],tip,r(.009,.021),pick([0xfac450,0xde8f23,0xe8a02b]),.008,4);
   dust.oval(...tip,.019,.027,.014,pick([0xffea72,0xffe1b8,0xfffaad]),4);
 }
 dust.mesh(bloom,'Or');
 const reflected=bloom.clone();reflected.name='Reflet · Nymphéa';
 reflected.children.forEach(m=>{m.layers.set(4);m.material=m.material.clone();m.material.color.multiplyScalar(.76)});
 scene.add(reflected);
 let lastOpen=-1;
 function unfold(opened){
   // The edge of the bud leans out first. The stamens are revealed last.
   if(opened===lastOpen)return;
   lastOpen=opened;
   for(const {pos,rest,angles,layer} of crowns){
     const t=sat((opened-.148*layer)/(1-.148*layer)),curl=1-t*t*(3-2*t);
     for(let j=0;j<pos.count;j++){
       const v=angles[j],f=1-(.34+.5*v)*curl;
       pos.setXYZ(j,rest[j*3]*f,rest[j*3+1]+(.32+.1*v)*v*curl,rest[j*3+2]*f);
     }
     pos.needsUpdate=true;
   }
 }
 return {
   float,anchor,
   open(opened){
     if(opened>.9998)opened=1;if(opened<.0002)opened=0;
     unfold(opened);
     bloom.scale.set(.088+.912*opened,.23+.77*opened,.088+.912*opened);
     bloom.rotation.set(-anchor.roll,.25*opened,anchor.pitch);
     bloom.position.y=.148+anchor.y;
     reflected.position.copy(bloom.position);reflected.position.y*=-1;
     reflected.rotation.set(anchor.roll,.25*opened,-anchor.pitch);
     reflected.scale.copy(bloom.scale);reflected.scale.y*=-1;
   }
 };
}
