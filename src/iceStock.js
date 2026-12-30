import {Vector3,Plane,Raycaster} from 'three';
import {Paint} from './monet.js';
import {icePosts,inks} from './villageSigns.js';
import {setField} from './winterDay.js';

const start=[5,-26.85],friction=2.41,rail=3.625,front=2.045;
// Distances are measured to the centre of the stock. The faces of the
// wooden boards and snow wall stand another stock radius beyond contact.
export function throwStock(dx,dz){
 const scale=Math.min(1,6.65/(Math.hypot(dx,dz)||1));
 const x=dx*scale,z=dz*scale,d=Math.hypot(x,z);
 const blocked=z>=front&&Math.abs(x*front/z)<=2.02;
 const k=x?rail/Math.abs(x):2,wallZ=z*k;
 const bank=!blocked&&k<=1&&wallZ>=.96&&wallZ<=3.65;
 const contact=blocked?front/z:bank?k:1;
 const endX=x*(blocked?contact:bank?2*k-1:1),endZ=blocked?front:z;
 const landing=bank?Object.keys(icePosts).find(key=>Math.hypot(icePosts[key][0]-start[0]-endX,icePosts[key][1]-start[1]-endZ)<.62):undefined;
 const total=Math.sqrt(2*d/friction),impact=total*(1-Math.sqrt(1-contact));
 return {x,z,d,landing,bank,blocked,contact,impact,total,duration:blocked?impact:total};
}
export function glide(t,shot){
 const u=Math.min(1,Math.max(0,t/(shot.total||1))),k=u*(2-u);
 const f=shot.blocked?Math.min(k,shot.contact):k;
 const x=shot.x*f;
 return [start[0]+(shot.bank&&k>shot.contact?Math.sign(x)*2*rail-x:x),start[1]+shot.z*f];
}

// Oak boards, iron straps and two wedges at the ends. Snow piled on the
// centre line leaves a narrow passage just inside either board.
function boards(scene,h){
 const p=new Paint(),dark=0x39251a,oak=0x90542c,snow=0xfff4d5;
 for(const s of [-1,1]){
   const dye=s<0?inks.gold:inks.blue;
   const q=(u,y,v)=>[5+s*(rail+.215+u),h+y,start[1]+v];
   for(let j=0;j<2;j++){
     const x=.119*j;
     p.quad(q(x,0,.96),q(x,.285,.96),q(x,.285,3.65),q(x,0,3.65),dark,oak);
   }
   for(const z of [.96,3.65]){
     p.quad(q(0,0,z),q(.12,0,z),q(.12,.285,z),q(0,.285,z),dark,oak);
   }
   p.quad(q(0,.285,.96),q(.12,.285,.96),q(.12,.285,3.65),q(0,.285,3.65),0xd5944a,oak);
   p.pole(q(.024,.286,.96),q(.024,.286,3.65),.027,0xe9b968,.014,4);
   p.dash(q(.024,.007,.94),q(.024,.007,3.68),.236,0x293d32,.152,0x415444,[0,1,0]);
   for(const z of [1.12,2.31,3.49]){
     p.pole(q(.185,-.04,z),q(.18,.334,z),.107,dark,.082,6);
     p.pole(q(.152,.338,z),q(.33,.018,z),.058,oak,.049,5);
     p.pole(q(.18,.335,z),q(.18,.362,z),.084,dye,.079,6);
     p.pole(q(0,.302,z),q(.17,.302,z),.042,dark,.042,4);
   }
   for(let i=0;i<6;i++){
     const z=1.29+i*.349;
     p.pole(q(.09,.289,z),q(.09,.302,z+.158),.051,i%2?snow:dye,.028,5);
   }
 }
 for(let i=0;i<16;i++){
   const x=3.336+i*.222,z=start[1]+2.495+.033*Math.sin(i*1.89);
   p.oval(x-.052,h+.007,z+.053,.226,.007,.28,0x35463c,6);
   p.oval(x,h+.061,z,.172,.143,.229,0x9ea797,6);
   p.oval(x+.01,h+.146,z,.194,.115+.061*Math.sin(i*2.7),.172+.044*Math.cos(i),i%4?snow:0xdddfcb,6);
   const v=z+.212*Math.sin(i*4.156);
   p.oval(x+.11,h+.038,v,.061+.034*Math.cos(i),.074,.089,i%2?snow:0xb6b8a8,5);
   if(i%3===0)p.pole([x,h+.09,z],[x+.038,h+.334,z-.086],.024,dark,.014,4);
 }
 p.mesh(scene,'The board and the snowbank');
}

export function stockGame(scene,height){
 const disk=new Paint(),path=new Paint(),mark=new Paint(),spray=new Paint();
 disk.oval(0,.067,0,.219,.069,.214,0x79301c,12);
 disk.oval(0,.114,0,.175,.064,.175,0xc97947,10);
 disk.pole([0,.14,0],[0,.44,0],.039,0x402517,.059);
 disk.oval(0,.445,0,.067,.039,.061,0xf4cb7a,8);
 disk.oval(-.1,.014,.051,.343,.005,.211,0x2a3731,8);
 const piece=disk.mesh(scene,'Beater');
 for(let i=0;i<22;i++)path.dash([0,.043,i/22],[0,.043,(i+.54)/22],.033,0xffe6a1,.021,0xfffbdb,[0,1,0]);
 for(let i=0;i<16;i++){
   const at=a=>[.169*Math.cos(a*Math.PI/8),.049,.169*Math.sin(a*Math.PI/8)];
   mark.dash(at(i),at(i+.81),.031,0xfffcd7,.022,0xfff4bd,[0,1,0]);
   const a=i*2.4,r=.169+.038*(i%6);
   spray.dash([r*Math.cos(a),.089,r*Math.sin(a)],[1.55*r*Math.cos(a),.19+.079*(i%3),1.55*r*Math.sin(a)],.034,0xfffbea,.007);
 }
 const trail=path.mesh(scene,'Direction of throw'),after=trail.clone();
 after.name='Studsvinkel';scene.add(after);
 const cursor=mark.mesh(scene,'Aim'),chips=spray.mesh(scene,'Ice splinters');
 const h=height(5,-24.5)+.01;
 boards(scene,h);
 const segment=(line,x,z,u,v)=>{
   line.position.set(x,h,z);
   line.rotation.y=Math.atan2(u,v);line.scale.z=Math.hypot(u,v);
 };
 return shot=>{
   piece.visible=!!shot;
   trail.visible=cursor.visible=!!shot&&!shot.moving;
   after.visible=trail.visible&&shot.bank&&shot.help;
   chips.visible=false;
   if(!shot)return;
   const [x,z]=glide(shot.elapsed,shot);
   piece.position.set(x,h,z);piece.rotation.y=Math.min(shot.duration,shot.elapsed)*3.51;
   const {x:dx,z:dz,contact:f}=shot;
   const X=start[0]+dx*f,Z=start[1]+dz*f;
   segment(trail,...start,dx*f,dz*f);
   segment(after,X,Z,-dx*(1-f),dz*(1-f));
   cursor.position.set(start[0]+dx,h,start[1]+dz);
   const v=(shot.elapsed-shot.impact)/.3;
   if(shot.moving&&(shot.bank||shot.blocked)&&v>=0&&v<1){
     chips.visible=true;chips.position.set(X,h+.21*Math.sin(v*Math.PI),Z);
     chips.scale.set(1+v,1-v,1+v);
   }
 };
}
export function throwCamera(cam,height){
 const y=height(5,-24.5),d=Math.max(4.44,6.01/cam.aspect)/Math.tan(cam.fov*Math.PI/360);
 cam.position.set(5,y+d,-24.4+d*.17);cam.lookAt(5,y,-24.4);cam.updateMatrixWorld();
}
export function winterThrow({s,cam,show,back,note,save,sound,height}){
 const host=document.getElementById('stockGame'),field=host.querySelector('span'),canvas=host.querySelector('div');
 const plane=new Plane(new Vector3(0,1,0),0),ray=new Raycaster();
 let dx=0,dz=3.25,shot=null,pointer=null,misses=0;
 function aim(x,z){
   dx=Math.max(-5.6,Math.min(5.6,x));dz=Math.max(.15,Math.min(5.85,z));
   shot={...throwStock(dx,dz),moving:false,elapsed:0,help:misses>=2};
 }
 function startGame(){
   misses=0;aim(0,3.25);pointer=null;show('stock');host.hidden=false;
   field.textContent='Bounce off the board and stop inside a ring. Drag and release, or use the arrow keys and the space bar.';
 }
 function release(){if(shot&&!shot.moving){pointer=null;shot.moving=true;(sound.glide||sound.rustle)()}}
 function close(){pointer=null;shot=null;host.hidden=true;back()}
 function tick(dt){
   if(!shot?.moving)return;
   const before=shot.elapsed;shot.elapsed+=dt;
   if((shot.bank||shot.blocked)&&before<shot.impact&&shot.elapsed>=shot.impact)(sound.knock||sound.rustle)();
   if(shot.elapsed<shot.duration+.36)return;
   if(shot.landing){
     const key=shot.landing,w=s.winter;
     setField(w,key);w.branch=key==='blue'?'pair':'toy';
     close();save();sound.rustle();
     note(key==='blue'?'The blue side. Anneke looks up from her weaving.':'The yellow side. The girl follows the stone with her eyes.',3900);
   }else{
     misses++;
     const hint=shot.blocked?'The snowbank stops straight throws. Aim past one of the wooden boards.':
       !shot.bank?'Move the aim outside the board, level with the ring.':
       shot.z<3.6?'Too short. Aim a little further down the ice.':
       shot.z>4.4?'Too long. Move the aim upwards.':
       Math.abs(shot.x)<4.75?'Aim further outside the board.':'Aim a little closer to the board.';
     field.textContent=hint+(misses>=2?' When you hit the board, the bounce is shown in advance.':'');
     aim(dx,dz);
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
