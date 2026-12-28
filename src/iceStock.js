import {Vector3,Plane,Raycaster} from 'three';
import {Paint} from './monet.js';
import {icePosts} from './villageSigns.js';
import {setField} from './winterDay.js';

const start=[5,-26.85],friction=2.41;
export function throwStock(dx,dz){
 const scale=Math.min(1,6.65/(Math.hypot(dx,dz)||1));
 const x=dx*scale,z=dz*scale,d=Math.hypot(x,z);
 const landing=Object.keys(icePosts).find(k=>Math.hypot(icePosts[k][0]-start[0]-x,icePosts[k][1]-start[1]-z)<.68);
 return {x,z,d,landing,duration:Math.sqrt(2*d/friction)};
}
export function glide(t,shot){
 const u=Math.min(1,Math.max(0,t/(shot.duration||1))),k=u*(2-u);
 return [start[0]+shot.x*k,start[1]+shot.z*k];
}
export function stockGame(scene,height){
 const disk=new Paint(),path=new Paint();
 disk.oval(0,.067,0,.219,.069,.214,0x79301c,12);
 disk.oval(0,.114,0,.175,.064,.175,0xc97947,10);
 disk.pole([0,.14,0],[0,.44,0],.039,0x402517,.059);
 disk.oval(0,.445,0,.067,.039,.061,0xf4cb7a,8);
 disk.oval(-.1,.014,.051,.343,.005,.211,0x2a3731,8);
 const piece=disk.mesh(scene,'Slagträ');
 for(let i=0;i<20;i++)path.dash([0,.025,i/20],[0,.025,(i+.54)/20],.021,0xffe6a1,.013,0xfffbdb,[0,1,0]);
 const trail=path.mesh(scene,'Kastriktning');
 const h=height(5,-24.5)+.01;
 return shot=>{
   piece.visible=trail.visible=!!shot;if(!shot)return;
   const [x,z]=glide(shot.elapsed,shot);
   piece.position.set(x,h,z);piece.rotation.y=shot.elapsed*3.51;
   trail.position.set(start[0],h,start[1]);trail.rotation.y=Math.atan2(shot.x,shot.z);
   trail.scale.z=shot.d;trail.visible=!shot.moving;
 };
}
export function throwCamera(cam,height){
 const y=height(5,-24.5),d=Math.max(9.25,4.41/(cam.aspect*Math.tan(cam.fov*Math.PI/360)));
 cam.position.set(5,y+d,-24.4+d*.17);cam.lookAt(5,y,-24.4);cam.updateMatrixWorld();
}
export function winterThrow({s,cam,show,back,note,save,sound,height}){
 const host=document.getElementById('stockGame'),field=host.querySelector('span'),canvas=host.querySelector('div');
 const plane=new Plane(new Vector3(0,1,0),0),ray=new Raycaster();
 let dx=0,dz=3.25,shot=null,pointer=null;
 function aim(x,z){
   dx=Math.max(-4.3,Math.min(4.3,x));dz=Math.max(.15,Math.min(6,z));
   shot={...throwStock(dx,dz),moving:false,elapsed:0};
 }
 function startGame(){
   aim(0,3.25);pointer=null;show('stock');host.hidden=false;
   field.textContent='Sikta från isstocken mot en färgad ring. Dra eller använd piltangenterna. Mellanslag kastar.';
 }
 function release(){if(shot&&!shot.moving){pointer=null;shot.moving=true;sound.rustle()}}
 function close(){pointer=null;shot=null;host.hidden=true;back()}
 function tick(dt){
   if(!shot?.moving)return;
   shot.elapsed+=dt;
   if(shot.elapsed<shot.duration+.24)return;
   if(shot.landing){
     const key=shot.landing,w=s.winter;
     setField(w,key);w.branch=key==='blue'?'pair':'toy';
     close();save();sound.rustle();
     note(key==='blue'?'Blå sida. Anneke ser upp från sin väv.':'Gul sida. Flickan följer isstocken med blicken.',3900);
   }else{
     field.textContent=dz<3.36?'För kort. Dra lite längre ut på isen.':'Båda färgerna är inom räckhåll. Låt stocken stanna mitt i en ring.';
     aim(dx,dz)
   }
 }
 function point(e){
   if(!shot||shot.moving||pointer!==e.pointerId)return;
   const box=canvas.getBoundingClientRect();
   ray.setFromCamera({x:2*(e.clientX-box.left)/box.width-1,y:1-2*(e.clientY-box.top)/box.height},cam);
   plane.constant=-height(5,-24.5);
   const v=ray.ray.intersectPlane(plane,new Vector3());
   if(v)aim(v.x-start[0],v.z-start[1]);
 }
 canvas.onpointerdown=e=>{
   if(!shot||shot.moving||pointer!=null)return;
   pointer=e.pointerId;canvas.setPointerCapture(pointer);point(e);
 };
 canvas.onpointermove=point;
 canvas.onpointerup=e=>{if(pointer===e.pointerId){point(e);release()}};
 canvas.onpointercancel=()=>{pointer=null};
 host.querySelector('button').onclick=close;
 function key(e){
   if(e.code==='Escape')return close();
   if(!shot||shot.moving)return;
   if(e.code==='Space'||e.code==='Enter'){e.preventDefault();release();return}
   const d={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.25],ArrowDown:[0,.25]}[e.code];
   if(d){e.preventDefault();aim(dx+d[0],dz+d[1])}
 }
 return {startGame,get shot(){return shot},tick,key};
}
