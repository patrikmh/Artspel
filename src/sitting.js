import * as T from 'three';
import {coastSites} from './hours.js';

// A self-portrait on an impossible easel. The face is still. The only thing
// that can come off the canvas is the painter's name, on a separate plane.
export function makeSitting(scene,canvas,height,colliders,kit){
 const {mesh,group,batch,strip,mapped,contact,gold,metal}=kit;
 const [x,z]=coastSites.moment,y=height(x,z),a=.39;
 const root=group(scene,x,y,z);
 root.name='Självporträtt med lånad horisont';root.rotation.y=a;
 colliders.push({x,z,w:2.28,d:1.04});
 const rim=batch(),W=2.095,H=3.1425,C=2.43;
 function frame(gap,thickness,d,c){
   const w=W+gap*2,h=H+gap*2;
   for(const s of [-1,1]){
     rim.block(0,C+s*(h+thickness)*.5-thickness*.5,d,w+thickness*2,thickness,thickness,c);
     rim.block(s*(w+thickness)*.5,C-h/2,d,thickness,h,thickness,c)
   }
 }
 for(const v of [[-.012,.028,.097,0xffdb7a],[.016,.031,.083,0x542514],[.047,.07,.092,0xc17a39],[.117,.012,.137,0xffdb78],[.129,.024,.1,0x572915],[.153,.054,.108,0xc99445],[.207,.018,.091,0xf7df9e]])frame(...v);
 rim.block(0,C-H/2-.217,-.068,W+.45,H+.434,.256,0x542616);
 const face=mesh(root,new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map:canvas,fog:false}),0,C,.105);
 face.name='Salvador Dalí';
 // Behind it is an empty stretcher, complete with wedges and a crimson cord.
 rim.block(0,C-H/2,-.212,W,H,.018,0xa37149);
 rim.block(0,C-.07,-.252,W,.14,.05,0x794831);
 for(const d of [-1,1]){
   rim.block(d*.966,C-H/2,-.256,.143,H,.056,0x573321);
   for(let j=0;j<28;j++)rim.block(d*1.135,C-H*.5-.062+j*.119,.133,.043,.045,.02,j%3?0xfbca72:0xfddea5);
   for(let j=0;j<19;j++)rim.block(-1.07+j*.117,C+d*(H*.5+.082)-.02,.133,.044,.043,.02,0xffdc86)
 }
 rim.finish(root,'Ockra och bladguld');
 strip(root,0x8c1f16,[[-.94,3.38,-.31],[0,2.77,-.32],[.94,3.38,-.31]],.02,16);
 mesh(root,new T.TorusGeometry(.24,.044,8,36),gold,0,4.466,-.02);
 mesh(root,new T.CylinderGeometry(.13,.21,.156,24),metal,0,4.273,0);
 // Its single splinter supports the air, a hand's breadth short of the frame.
 const feet=batch();
 for(const d of [-1,1]){
   const limb=mesh(root,new T.CylinderGeometry(.052,.109,1.05,9),metal,d*1.48,.315,-.04);
   limb.rotation.z=-d*.24;
   strip(root,gold,[[d*1.59,.77,0],[d*1.57,1.08,-.03],[d*1.45,1.7,-.02],[d*1.54,2.31,0]],.031);
   strip(root,gold,[[d*1.59,.74,.01],[d*1.76,1.08,.015],[d*1.97,1.46,0]],.029);
   feet.block(d*1.41,.016,-.04,.36,.065,.37,0x825532);
   feet.block(d*1.41,.074,-.04,.26,.061,.27,0xd18d37);
   const p=mesh(root,new T.SphereGeometry(.095,17,13),gold,d*1.54,2.31,0);
   p.scale.y=1.48;
   const shade=contact(x+d*1.41*Math.cos(a),y+.042,z-d*1.41*Math.sin(a),1.55,.59);
   shade.rotation.order='YXZ';shade.rotation.y=-.56
 }
 feet.finish(root,'De två kryckorna');
 const ink=mapped(512,188,g=>{
   g.strokeStyle='#ffdd83';g.lineCap='round';g.lineJoin='round';
   const marks=['M44 145Q146 -61 91 142M74 63C138 -32 257 51 115 131Q52 160 60 128',
    'M213 90C194 66 138 144 178 130L218 91Q189 177 256 84L308 14Q252 74 245 118Q241 151 298 97Q271 155 351 105',
    'M300 75L326 46','M24 153Q305 158 484 66Q454 105 359 123'];
   if(typeof Path2D!=="undefined")for(const [i,d] of marks.entries()){g.lineWidth=i===4?3:6;g.stroke(new Path2D(d))}
 });
 const signature=mesh(root,new T.PlaneGeometry(1.05,.386),new T.MeshBasicMaterial({map:ink,transparent:true,depthWrite:false}),.365,1.17,.113);
 signature.name='Signaturen';
 const trace=contact(x+2.42,height(x+2.42,z+1.53)+.07,z+1.53,7.63,2.33);
 trace.rotation.order='YXZ';trace.rotation.y=-.56;
 // The name comes unstuck in a single stroke. The portrait stays still.
 const thread=mesh(root,new T.PlaneGeometry(1,1,1,72),new T.MeshBasicMaterial({
   color:0xffe6a1,side:T.DoubleSide,transparent:true,depthWrite:false
 }));
 thread.name='Den sista minuten';thread.frustumCulled=false;thread.visible=false;
 const hand=group(root,0,.088,.63);
 hand.name='En enda minut';hand.visible=false;
 const ring=mesh(hand,new T.TorusGeometry(.44,.009,5,72),gold);
 ring.rotation.x=-Math.PI*.5;
 const ticks=batch();
 for(let j=0;j<60;j++){
   const a=j*Math.PI/30;
   ticks.block(.4*Math.sin(a),0,.4*Math.cos(a),.011,.013,j%5?.033:.076,0xffcb69,a)
 }
 ticks.block(0,.01,-.11,.013,.018,.34,0xd98426);
 ticks.block(.018,.021,-.177,.014,.013,.39,0xffeda4,-Math.PI/30);
 ticks.finish(hand,'En minut över tolv');
 let last,duration=0;
 function unravel(phase,dt,still){
   const done=phase===5;
   signature.visible=!done;
   if(!done)duration=0;
   else if(still||last!==4&&last!==5)duration=1;
   else duration=Math.min(1,duration+dt*.62);
   last=phase;
   const t=duration;
   thread.visible=done&&t<1;
   hand.visible=done&&t>.49;
   hand.scale.setScalar(Math.min(1,Math.max(0,(t-.49)*2.1)));
   if(!thread.visible)return;
   thread.material.opacity=Math.min(1,5*(1-t));
   const p=thread.geometry.attributes.position;
   for(let j=0;j<=72;j++){
     const u=j/72,r=Math.min(1,Math.max(0,t*1.6-.61*u));
     const w=.009+.007*Math.sin(Math.PI*u);
     const x=(-.12+u+.21*Math.sin(u*19+.6))*Math.cos(2.4*r)*(1-r)+.44*r*Math.sin(6.283*u);
     const y=1.09*(1-r*r)+.088+.107*Math.sin(16*u+8*t)*(1-r);
     const z=.127+.5*r+.44*r*Math.cos(6.283*u);
     p.setXYZ(j*2,x-w,y-w,z);p.setXYZ(j*2+1,x+w,y+w,z)
   }
   p.needsUpdate=true
 }
 return {root,unravel}
}
