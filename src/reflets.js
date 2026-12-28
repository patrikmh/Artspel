import {Paint,sampler,add} from './pigment.js';
const {sin,cos,min,max,PI}=Math;

// The same three phenomena occur before the player touches the painting.
// Establish the silhouette, direction and colour of each one on the walk.
export function pondClues(scene,ripples){
 const [r,pick]=sampler(12477),p=new Paint();
 const sky=[0xe9f9e3,0xeedffe,0xc0e1fc,0xace2e1,0x8db6cd];
 const up=[0,1,0];
 p.oval(0,0,0,.043,.075,.043,0x8ddedf,9);
 p.oval(.021,.017,.024,.021,.036,.022,0xffffd4,6);
 p.dash([0,.021,0],[0,.124,0],.017,0x94dbfc,.005,0xeefdff);
 const droplet=p.mesh(scene,'Goutte du matin');
 for(let i=0;i<128;i++){
   const k=i*.148,w=r(.899,1.083),l=k+r(.01,.136);
   p.dash([w*cos(k),0,w*sin(k)],[w*cos(l),0,w*sin(l)],r(.006,.021),pick(sky),.01,0xffffd2,up)
 }
 const ripple=p.mesh(scene,'Ronds dans l’eau',{transparent:true,opacity:.83,depthWrite:false});
 ripple.renderOrder=4;
 const reeds=new Paint(),shadow=new Paint();
 for(let i=0;i<38;i++){
   const x=r(-.41,.4),z=r(-.15,.22),h=r(.61,1.5);
   const end=r(-.64,.58),c=pick([0x395b62,0x617454,0x5c8546,0x204169,0x909247]);
   let v=[x,-.06,z];
   for(let j=1;j<=6;j++){
     const a=j/6,u=[x+a*a*end,h*a-.39*a*a*a,z+.27*sin(a*2.7)];
     reeds.dash(v,u,.032*(1-.83*a),c,.013,0xb7c14e);
     if(i%2)reeds.dash(add(v,.018,0,0),u,.009,0xfed478,.006,0xd3c764);
     v=u
   }
   if(i%5===0)reeds.pole(v,add(v,.04,.28,0),.043,0x924e50,.036,6);
   for(let j=0;j<8;j++){
     const a=j/8;
     shadow.dash([x-.36*a,.02,z+a*h],[x-.36*a-.052,.02,z+(a+.097)*h],.034,0x363573,.02,0x394780,up)
   }
 }
 const stems=reeds.mesh(scene,'Joncs du soir'),shade=shadow.mesh(scene,'Ombre des joncs',{transparent:true,opacity:.72,depthWrite:false});
 shade.renderOrder=4;stems.position.set(-4.52,0,-3.22);shade.position.copy(stems.position);
 // Raking light catches the two edges of the cupped leaf at opposite hours.
 const rims=[];
 for(const sign of [-1,1]){
   for(let j=0;j<63;j++){
     const a=r(-1.48,1.48),rad=r(.72,.86);
     const pt=t=>[sign*rad*cos(t),r(.073,.104),rad*sin(t)];
     p.dash(pt(a),pt(a+r(.02,.13)),r(.012,.036),sign<0?0xffbe53:0xa8e987,.008,0xfffee4,up)
   }
   const mesh=p.mesh(scene,'Liséré de lumière',{transparent:true,opacity:.8,depthWrite:false});
   mesh.renderOrder=5;rims.push(mesh)
 }
 let previous=-1;
 return (t,s,pond,anchor)=>{
   const a=s.garden||{},hour=a.light??0;
   const near=pond.visible&&!s.study;
   stems.visible=shade.visible=near;
   const glow=near&&hour===1,cycle=s.reduced?.56:(t*.53)%1;
   droplet.visible=glow&&cycle<.5;ripple.visible=glow&&cycle>=.5;
   if(glow){
     droplet.position.set(0,2.4*(1-4*cycle*cycle),-4.9);
     if(previous>=0&&previous<.5&&cycle>=.5&&!s.reduced)ripples.strike(0,-4.9,.45);
     ripple.position.set(0,.049,-4.9);
     ripple.scale.setScalar(max(.14,(cycle-.5)*3.37));
     ripple.material.opacity=min(1,(1-cycle)*2.34)
   }
   previous=glow?cycle:-1;
   if(near){
     stems.rotation.z=.049*sin(t*1.6);
     shade.scale.z=[1.11,1.35,.24,2.93][hour];
     shade.rotation.y=[-1.42,-.49,.044,1.46][hour];
     shade.material.opacity=[.48,.29,.27,.87][hour];
   }
   for(let i=0;i<2;i++){
     const edge=rims[i];edge.visible=near&&!s.awake&&hour===(i?0:3);
     if(edge.visible){
       edge.position.set(-2.7,anchor.y,3);edge.rotation.set(-anchor.roll,0,anchor.pitch);
       edge.material.opacity=.66+.16*sin(2.84*t)
     }
   }
 }
}
