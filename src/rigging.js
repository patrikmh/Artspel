import * as T from 'three';
import {firstWire,flying} from './crossing.js';
const {sin,cos,PI,abs,min,max}=Math;
const ivory=0xffe6a3,ink=0x251323;
const x=i=>(3-i)*2.21,y=i=>3.04+.095*(3-i)**2;
const sign=i=>i<3?1:-1;

// Two tints of the vessel's own wing, seen in profile as a small
// engraved volume, not a row of icons. All six can be followed by eye.
export function rigging(root,kit,wings){
 const {group,mesh,strip,batch,mapped,metal,gold}=kit;
 const wire=group(root,0,0,-9.3),clips=[],crew=[];
 wire.name='Vinden går åt båda hållen';
 const brass=batch();
 for(const d of [-1,1]){
   const end=7.8*d;
   const knots=[[end,4.27,0],[d*7.31,5.37,2],[d*5.7,7.77,9.3]];
   strip(wire,ink,knots,.057,19);
   strip(wire,gold,knots.map(([a,b,c])=>[a,b+.044,c]),.024,19);
   strip(wire,metal,[[end,4.27,0],[d*6.23,4.33,4],[d*3.1,5.84,9.3]],.038,17);
   mesh(wire,new T.SphereGeometry(.24,16,10),gold,end,4.27);
   for(let j=0;j<7;j++){
     const a=j*PI/6,p=[end-.31*d*cos(a),4.27+.54*sin(a),0];
     strip(wire,metal,[[end,4.27,0],p],.034,3)
   }
 }
 const rope=Array.from({length:31},(_,i)=>[x(-.53+i*7.06/30),y(-.53+i*7.06/30),0]);
 strip(wire,ink,rope,.056,54);
 strip(wire,gold,rope.map(([a,b,c])=>[a,b+.042,c-.022]),.028,54);
 const torus=new T.TorusGeometry(.23,.05,7,30),bead=new T.SphereGeometry(.147,14,9);
 for(let i=0;i<7;i++){
   const X=x(i),Y=y(i),col=i===3?ivory:i<3?0xffab29:0x5ccee9;
   mesh(wire,torus,metal,X,Y-.26);
   const jewel=mesh(wire,bead,col,X,Y-.26,-.04);
   const ring=mesh(wire,new T.TorusGeometry(.33,.033,6,36),ivory,X,Y-.26);
   clips.push({jewel,ring});
   for(const k of [-1,1]){
     brass.face([X,Y-.45,.03],[X+.098*k,Y-.61,.03],[X,Y-.8,.03],[X,Y-.8,.03],0x59222b,col);
     for(let j=0;j<8;j++){
       const a=X+k*(.1+.043*j),b=3.04+.095*(a/2.21)**2;
       brass.face([a,b-.06,-.063],[a+.013,b-.06,-.063],[a+.052,b+.059,-.063],[a+.036,b+.059,-.063],0x41182a,0xffd675)
     }
   }
 }
 brass.finish(wire,'Gouttes de métal');
 const blue=wings.map(({mat})=>{
   const g=mat.clone();
   // Lay an ultramarine wash in the coloured cells, preserving the
   // carved outlines and the cream-coloured dust along the margin.
   g.map=mapped(768,512,(c,w,h)=>{
     c.drawImage(mat.map.image,0,0,w,h);
     c.globalCompositeOperation='color';c.fillStyle='#007acf';c.fillRect(0,0,w,h);
     c.globalCompositeOperation='screen';
     const glow=c.createLinearGradient(0,0,0,h);
     glow.addColorStop(0,'#1ad3ee00');glow.addColorStop(.38,'#23bcff69');glow.addColorStop(1,'#13088b19');
     c.fillStyle=glow;c.fillRect(0,0,w,h)
   });
   return g
 });
 const nimbus=new T.TorusGeometry(1.02,.024,6,66);
 for(let j=0;j<6;j++){
   const body=group(wire,0,0,0),d=sign(j);
   body.name='Mariposa '+(j+1);
   const shell=group(body,0,.33,0);shell.scale.x=d;
   const abdomen=mesh(shell,new T.SphereGeometry(1,14,10),ink,0,0,0);
   abdomen.scale.set(.55,.103,.112);abdomen.rotation.z=-.22;
   mesh(shell,bead,ink,-.47,.12,0);
   mesh(shell,new T.SphereGeometry(.036,9,6),ivory,-.56,.165,-.1);
   const fans=[];
   for(const k of [-1,1]){
     strip(shell,ink,[[-.55,.18,0],[-.7,.45,k*.13],[-.93,.51+k*.088,k*.28]],.018,8);
     strip(shell,ink,[[.09*k,0,0],[.26*k,-.1,-.05],[.3*k,-.3,0]],.02,6);
     const wing=group(shell,-.16,.06,k*.092);
     wing.rotation.order='ZYX';
     wing.rotation.z=.57;wing.scale.setScalar(.218);
     wings.forEach(({geo,mat},i)=>mesh(wing,geo,d>0?blue[i]:mat));
     fans.push({wing,k})
   }
   // A little air above the perch belongs to the wing, even if it is
   // seen edge on. Adjacent touch volumes never overlap on the line.
   const touch=mesh(body,new T.BoxGeometry(1.93,2.1,.37),ink,0,.86,0);
   touch.visible=false;
   const halo=mesh(body,nimbus,ivory,0,.97,.56);
   halo.raycast=()=>{};
   crew.push({body,fans,halo,d,place:-1})
 }
 let lift=0,previous;
 const advance=(a,b,t)=>a+(b-a)*t;
 function tick(time,state){
   const wireState=state.wire||firstWire,snap=previous===undefined||time<previous||state.still||state.frozen;
   const dt=snap?0:min(.3,time-previous);previous=time;
   lift=snap?Number(!!state.sailed):advance(lift,Number(!!state.sailed),1-Math.exp(-dt*1.6));
   root.position.y=lift*(2.27+(state.still||state.frozen?0:.17*sin(time*.89)));
   const b=flying(wireState,true),g=flying(wireState,false);
   let sky=0,sun=3;
   for(let i=0;i<7;i++){
     const c=wireState[i],clip=clips[i];
     clip.ring.visible=c==='.'||!!state.sailed;
     clip.jewel.scale.setScalar(c==='.'?.43:1);
     if(c==='.')continue;
     const m=crew[c==='b'?sky++:sun++];
     if(m.place!==i||snap){
       m.from=m.place<0?x(i):m.body.position.x;
       m.start=m.place<0?y(i):m.body.position.y;
       m.place=i;m.hop=snap?1:0
     }
     m.hop=min(1,m.hop+dt*1.63);
     const t=m.hop*m.hop*(3-2*m.hop),leap=sin(PI*t);
     const air=state.still||state.frozen?0:time;
     const spread=(b===i||g===i)&&state.study==='sails';
     const flight=lift*(.54+.46*sin(i*1.7+air*.73));
     m.body.position.set(advance(m.from,x(i),t)+flight*.47*cos(i+air),
       advance(m.start,y(i),t)+leap*(abs(m.from-x(i))>3?2.45:1.04)+flight+.19*lift,-.21-leap*.46);
     m.body.rotation.z=-m.d*.26*leap;
     m.halo.visible=state.wingHint===i&&state.study==='sails';
     for(const {wing,k} of m.fans){
       const flutter=leap*.65+lift*.28+(spread?.32:.079);
       wing.rotation.y=k*(.45+.19*k+flutter*sin(air*(spread?6:3)+i+leap*6));
       wing.rotation.x=k*.17
     }
   }
 }
 return {tick,crew}
}
