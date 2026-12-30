import * as T from 'three';

// Tea for two. Gravity changes with the day. The crack belongs
// to the glaze, and remains in the same place from either side of the table.
export function makeSupper(scene,height,colliders){
 const {sin,cos,PI,exp,abs,max,min,hypot}=Math,tau=2*PI;
 const X=4.8,Z=-8.8,Y=height(X,Z);
 const root=new T.Group();
 scene.add(root);root.position.set(X,Y,Z);root.name='The tea table for two';
 colliders.push({x:X,z:Z,w:2.95,d:1.62});
 const unit=v=>max(0,min(1,v));
 const color=c=>new T.Color(c);
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const light=V(-.78,.53,-.34).normalize();
 const satin=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
 function add(geo,name,mat=satin){
   const part=new T.Mesh(geo,mat);part.name=name;root.add(part);return part
 }
 function texture(w,h,draw){
   const c=document.createElement('canvas');c.width=w;c.height=h;
   draw(c.getContext('2d'),w,h);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   return tex
 }
 // Baked glazes share the same brush of light in WebGL and the CPU renderer.
 function enamel(n,lo,hi,dulled=0){
   const fill=unit(.32+n.dot(light)*.66+n.y*.12);
   const glint=max(0,n.dot(spec))**48;
   const edge=max(0,-n.x*.94+n.y*.33)**14;
   return color(lo).lerp(color(hi),fill*fill).lerp(white,unit(.87*glint+.38*edge)*(1-dulled))
 }
 const white=color(0xfff9d5),spec=V(-.58,.44,.69).normalize();
 const gold=n=>enamel(n,0x662611,0xffc453).lerp(white,.72*max(0,cos(18*n.y+.6))**13);
 const china=n=>enamel(n,0x79718a,0xfff8d7).lerp(color(0xe4cc99),.2*max(0,-n.y));
 const ink=n=>enamel(n,0x12162d,0x40668a);
 const amber=n=>enamel(n,0x631904,0xff950a).lerp(white,.81*max(0,cos(8*n.x+2*n.y))**15);
 // Assemble all the ornament of one material into one draw call.
 const pos=[],rgb=[],idx=[];
 function part(geometry,paint){
   const {position,normal}=geometry.attributes,p=V(),n=V(),base=pos.length/3;
   for(let j=0;j<position.count;j++){
     p.fromBufferAttribute(position,j);n.fromBufferAttribute(normal,j);
     const c=paint(n,p,j);
     pos.push(p.x,p.y,p.z);rgb.push(c.r,c.g,c.b)
   }
   for(const i of geometry.index.array)idx.push(base+i)
 }
 function flush(name,map){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);
   pos.length=rgb.length=idx.length=0;
   return add(g,name,map?new T.MeshBasicMaterial({side:T.DoubleSide,map,vertexColors:true}):satin)
 }
 function line(points,r,paint=gold,count=18,edges=7){
   const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));
   part(new T.TubeGeometry(curve,count,r,edges),paint)
 }
 function bead(x,y,z,r,paint=gold,stretch=1,N=12){
   part(new T.SphereGeometry(r,N,8).scale(1,stretch,1).translate(x,y,z),paint)
 }
 function bowl(profile,x,y,z,paint){
   const geometry=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),56);
   part(geometry.translate(x,y,z),paint);
   return geometry.attributes.uv
 }
 // Four hairpin legs are anchored in the sand, pulling against the cloth.
 const legs=[];
 for(const a of [-1,1])for(const b of [-1,1]){
   const x=1.27*a,z=.61*b,foot=height(X+x,Z+z)-Y;
   const leg=[[x,foot-.05,z],[x*.87,.42,.49*b],[x*1.05,.95,z],[x,1.31,z],[x*.72,1.42,.51*b]];
   legs.push(leg);
   line(leg,.032,n=>enamel(n,0x321620,0xa25819));
   line([[x*.87,.42,.49*b],[x*.62,.98,.44*b],[a*.09,1.36,.42*b]],.017);
   bead(x,foot+.012,z,.075,gold,.78);
   bead(x*.87,.42,.49*b,.049,gold,1.58)
 }
 // Bone china with a stepped foot and scalloped lapis inlay.
 const profile=[[0,0],[.144,0],[.147,.032],[.122,.048],[.172,.067],[.241,.1],[.273,.13],[.293,.152],[.302,.163],[.331,.21],[.348,.25],[.36,.29],[.373,.34],[.382,.385],[.388,.418],[.396,.433],[.389,.444],[.374,.438],[.356,.356],[.324,.24],[.278,.16],[.208,.112],[0,.098]];
 const cx=-.65,cy=1.529,cz=.13;
 const saucer=[[0,0],[.22,.002],[.36,.015],[.49,.044],[.533,.09],[.531,.105],[.51,.1],[.445,.074],[.398,.052],[.277,.03],[.159,.03],[0,.03]];
 for(const x of [cx,-cx])bowl(saucer,x,cy-.03,cz,(n,p,i)=>{
   const j=i%saucer.length;
   if(j===5)return gold(n);
   if(j===7)return ink(n);
   const d=(p.x-x)*.84+(p.z-cz)*.54;
   return china(n).lerp(color(0x41334a),j>=10?.86:j>5?.62*unit((d+.1)*3):0)
 });
 flush('Two dishes');
 const upper=new T.Group();root.add(upper);
 const cups=[[cx,cy,cz,1],[0,0,0,-1]];
 for(const [x,y,z,s] of cups){
   const handle=[[.35,.352],[.548,.401],[.6,.325],[.546,.236],[.393,.145],[.315,.17]];
   line(handle.map(([u,v])=>[x-s*u,y+v,z]),.034,china,24);
   line(handle.map(([u,v])=>[x-s*u,y+v,z+.031*s]),.008,gold,24);
   for(const [u,v] of [handle[0],handle[5]])bead(x-u*s,y+v,z,.046);
   bowl([[0,.37],[.12,.366],[.21,.372],[.27,.369],[.352,.378],[.36,.385]],x,y,z,
    (n,p,i)=>[2,4,5].includes(i%6)?amber(n):color(0x5c1e0f));
   const handleTea=flush('The ear and the tea');
   if(s<0)upper.add(handleTea)
 }
 // The tea winds in two uneven turns. An upward trail of droplets follows
 // its tangent, even though neither vessel has a way to pour into the other.
 const flow=new T.CatmullRomCurve3([
   V(cx,cy+.35,cz),V(-.46,2.1,.08),V(.04,2.27,-.035),V(.2,2.54,.02),
   V(.06,2.69,.13),V(-.12,2.55,.18),V(.13,2.42,.19),V(.57,2.68,.04),V(.63,3.15,0)
 ]);
 // Tomorrow follows a long ballistic arc. The stream narrows as it falls.
 // Yesterday curls back on itself in the shape of the spoon's handle.
 const gravity=new T.QuadraticBezierCurve3(V(.58,3.12,.04),V(-.1,2.75,.07),V(cx,cy+.36,cz));
 function pour(curve,up){
   const stream=new T.TubeGeometry(curve,74,1,13),att=stream.attributes.position;
   for(let j=0;j<=74;j++){
     const k=j/74,q=curve.getPointAt(k);
     const w=up?.032+.015*sin(k*18)+.109*(2*k-1)**10:.063-.035*k+.082*(2*k-1)**16;
     for(let m=j*14;m<(j+1)*14;m++){
       const v=V().fromBufferAttribute(att,m).sub(q);
       att.setXYZ(m,q.x+w*v.x,q.y+w*v.y,q.z+w*v.z*.64)
     }
   }
   stream.computeVertexNormals();part(stream,amber);
   return flush(up?'The tea rises':'The tea falls')
 }
 const rise=pour(flow,true),fall=pour(gravity,false);
 // A split pomegranate, its crown and three stray seeds.
 const fruit=(n,p)=>enamel(n,0x3c1019,0xfa4f13,.28).lerp(color(0xde411b),.07*max(0,sin(p.x*92+p.y*150)));
 const seed=n=>enamel(n,0x6a0818,0xda1024);
 const ox=0,oy=1.8,oz=-.46;
 const rind=new T.SphereGeometry(.318,46,26),skin=rind.attributes.position;
 for(let i=0;i<skin.count;i++){
   const x=skin.getX(i),y=skin.getY(i),z=skin.getZ(i);
   const split=unit(1-((x-.37*y)/.118)**2-(y/.265)**2);
   skin.setXYZ(i,x,y*.962,z-(z>0?.065*split:0))
 }
 rind.computeVertexNormals();
 part(rind.translate(ox,oy,oz),fruit);
 for(let j=0;j<6;j++){
   const u=j*tau/6;
   const calyx=new T.ConeGeometry(.035,.117,6);
   calyx.rotateZ(-.5).rotateY(-u).translate(ox+.067*cos(u),oy+.323+.008*sin(3.2*j),oz+.067*sin(u));
   part(calyx,n=>enamel(n,0x5d1a13,0xe68c24))
 }
 for(let i=0;i<10;i++)for(let j=-1;j<2;j++){
   const y=(i-4.5)*.046+.012*j+.008*sin(i*2-j),x=y*.37+.05*j+.014*sin(i*1.41+j);
   const k=1-((x-.37*y)/.118)**2-(y/.265)**2;
   const z=Math.sqrt(.318**2-x*x-y*y)-k*.044;
   if(k>.14)bead(ox+x,oy+y,oz+z,.028+.004*sin(i*2+j),seed,.85,7)
 }
 const scattered=[[-.12,.42],[.04,.57],[.19,.46]];
 for(const [x,z] of scattered)bead(x,1.524,z,.039,seed,.73,8);
 flush('The table served in reverse');
 // The last spoonful never arrives. Polish catches the cool horizon above
 // the bowl and the ochre of the shore along its rolled, gilded edge.
 const silver=n=>enamel(n,0x263645,0xf2eee0).lerp(white,.79*max(0,cos(14*n.y+2.6*n.x))**8);
 const silverware=[[0,-.055],[.07,-.046],[.125,-.023],[.155,.008],[.158,.018],[.15,.019],[.119,-.011],[.066,-.035],[0,-.041]];
 const spoonBowl=new T.LatheGeometry(silverware.map(p=>new T.Vector2(...p)),34);
 spoonBowl.scale(1,.93,.616).rotateX(.29).rotateZ(-.14);
 part(spoonBowl,(n,p,i)=>i%silverware.length===4?gold(n):silver(n));
 const stem=[[-.141,.03,0],[-.201,.049,-.003],[-.283,.09,.013],[-.58,.22,.034],[-.706,.253,.046]];
 line(stem,.014,silver,24,9);
 line(stem.map(([x,y,z])=>[x,y+.01,z+.009]),.004,()=>white,20,5);
 for(const side of [-1,1]){
   line([stem[4],[-.756,.272+side*.029,.048],[-.821,.298+side*.024,.047],[-.85,.307,.045]],.009,gold,12)
 }
 bead(-.786,.285,.047,.021,silver);
 bead(-.853,.31,.045,.014,gold);
 bowl([[0,-.141],[.017,-.136],[.023,-.117],[.014,-.094],[.009,-.071],[.019,-.046]],.02,0,.001,amber,1);
 const spoon=flush('The spoon between two seconds');
 // Make the gilded handles and blue palms legible when the traveller
 // bends over to look into the lower cup.
 const palms=texture(1024,256,(g,w,h)=>{
   g.fillStyle='#fffef9';g.fillRect(0,0,w,h);
   for(const [j,l,c] of [[9,14,'#12356c'],[9,2,'#be8742'],[9.9,2,'#12356c'],[14,4,'#12356c'],[14.45,3,'#c08030']]){
     g.fillStyle=c;g.fillRect(0,h*j/22-l/2,w,l)
   }
   for(let j=0;j<16;j++){
     g.save();g.translate(j*64+32,139);
     g.fillStyle='#d8a646';g.fillRect(-3,-36,6,6);
     for(let k=-3;k<=3;k++){
       g.save();g.rotate(.4*k);
       g.fillStyle=k===0?'#ab752e':'#184680';
       g.beginPath();g.ellipse(0,-12,2.1,11,0,0,tau);g.fill();g.restore()
     }
     g.fillStyle='#15326a';g.beginPath();g.arc(0,3,3,0,tau);g.fill();
     g.beginPath();g.moveTo(-32,-13);g.bezierCurveTo(-31,18,31,18,32,-13);
     g.lineWidth=1.5;g.strokeStyle='#17447e';g.stroke();g.restore()
   }
 });
 for(const [x,y,z,s] of cups){
   const coords=bowl(profile,x,y,z,(n,p,i)=>{
     const j=i%profile.length;
     return j===15||j===16||j===2||j===8?gold(n):china(n)
   });
   const cup=flush('Two palm groves',palms);
   cup.geometry.setAttribute('uv',coords);
   if(s<0)upper.add(cup)
 }
 // Trace the exact outside profile of the cup. A narrow, dark fault and
 // light-catching lip register even at the third-person viewing distance.
 function fissure(pairs){
   const marks=pairs.map(([k,a])=>{
     const [r,h]=profile[k];return [cx+(r+.004)*sin(a),cy+h,cz+(r+.004)*cos(a)]
   });
   line(marks,.007,()=>color(0x21161b),pairs.length*2,5);
   line(marks.map(([x,y,z])=>[x-.01,y,z]),.003,()=>white,pairs.length*2,5)
 }
 fissure([[16,.14],[15,.115],[14,.12],[13,.005],[12,.11],[11,-.04],[10,-.04],[9,-.26],[8,-.25],[7,-.32],[5,-.35]]);
 fissure([[12,.11],[11,.19],[11,.3],[10,.39],[10,.53]]);
 const crack=flush('The crack in the china');
 // A single continuous sheet. Beyond each edge, fabric length turns into
 // vertical fall before spreading into fluted, bias-cut corners.
 const cloth=new T.PlaneGeometry(1,1,86,56);
 const clothPos=cloth.attributes.position,uv=cloth.attributes.uv;
 for(let i=0;i<clothPos.count;i++){
   const x=(uv.getX(i)-.5)*4.12,z=(.5-uv.getY(i))*2.56;
   const a=max(0,abs(x)-1.38),b=max(0,abs(z)-.7),d=hypot(a,b);
   const v=unit(d*1.72),f=x*11+1.38*sin(x*3.59)+z*9+.18*sin(17*z+7*x);
   const ripple=.043*sin(f)+.009*sin(f*2+.6)+.02*sin(6*x-z*4);
   const rim=.081*(1-exp(-d*15))+v*(.063+ripple);
   clothPos.setXYZ(i,
     x+Math.sign(x)*a*(rim/max(.001,d)-1),
     1.497-max(0,d-.02)*(.96+.09*cos(3*x))-v*(.073*cos(4.37*x-z)+ripple)+.008*sin(x*8+z*2),
     z+Math.sign(z)*b*(rim/max(.001,d)-1));
 }
 cloth.computeVertexNormals();
 part(cloth,(n,p)=>{
   const bump=.089*cos(14*p.x+3*p.z)+.064*cos(22*p.z-5*p.x);
   const lit=unit(.34+.68*n.dot(light)+.34*n.y+bump);
   return color(0x553749).lerp(color(0xe4c89d),.18+.82*lit*lit).lerp(white,.4*lit)
 });
 const linen=texture(824,512,(g,w,h)=>{
   g.fillStyle='#fffbec';g.fillRect(0,0,w,h);
   for(let i=0;i<h;i+=3){g.fillStyle='#aa684114';g.fillRect(0,i,w,1)}
   for(let i=0;i<w;i+=4){g.fillStyle='#713b4c10';g.fillRect(i,0,1,h)}
   for(const [a,d,c] of [[3,4,'#e2ab6e'],[12,2,'#ab5735'],[23,11,'#385977'],[32,2,'#8e3832'],[37,2,'#b96439']]){
     g.strokeStyle=c;g.lineWidth=d;g.strokeRect(a,a,w-a*2,h-a*2)
   }
   g.fillStyle='#efc181';
   for(let i=24;i<w-24;i+=8){g.fillRect(i,21,3,4);g.fillRect(i,h-25,3,4)}
   for(let i=24;i<h-24;i+=8){g.fillRect(21,i,4,3);g.fillRect(w-25,i,4,3)}
   g.translate(w/2,h/2);g.scale(200,200);
   for(const [x,z,r] of [[cx,cz,.57],[-cx,cz,.57],[ox,oz,.34],...scattered.map(([x,z])=>[x,z,.056])]){
     const shade=g.createRadialGradient(x,z,0,x,z,r);
     shade.addColorStop(0,'#2d1223fc');shade.addColorStop(.71,'#47232cc5');shade.addColorStop(1,'#51322200');
     g.fillStyle=shade;g.fillRect(x-r,z-r,2*r,2*r);
     g.fillStyle='#4326348c';g.beginPath();g.ellipse(x+r*.86,z+r*.49,r*1.39,r*.49,.516,0,tau);g.fill()
   }
 });
 const hem=flush('La serviette',linen);hem.geometry.setAttribute('uv',uv);
 // Paint the shadows of the actual feet, hem and suspended porcelain
 // onto a transparent, conforming patch of ground.
 const shadow=texture(768,448,(g,w,h)=>{
   g.scale(w/9,h/5.25);g.translate(1.75,1.25);
   g.fillStyle=g.strokeStyle='#140e1a';
   for(const leg of legs){
     const [a,,b]=leg[0];
     g.beginPath();g.ellipse(a,b,.12,.068,.51,0,tau);g.fill();
     g.lineWidth=.064;g.beginPath();
     for(const [x,y,z] of leg){
       const h=max(0,y+Y-height(X+x,Z+z));
       g.lineTo(x+1.63*h,z+1.04*h)
     }
     g.stroke()
   }
   g.beginPath();g.moveTo(-.3,.96);g.lineTo(1,.71);g.lineTo(3.71,.69);
   g.lineTo(4.12,1.61);g.lineTo(3.89,2.4);g.lineTo(.79,2.31);g.closePath();g.fill();
 });
 const sand=new T.PlaneGeometry(9,5.25,28,18);
 sand.rotateX(-PI/2);sand.translate(2.75,0,1.375);
 const ground=sand.attributes.position;
 for(let i=0;i<ground.count;i++)ground.setY(i,height(X+ground.getX(i),Z+ground.getZ(i))-Y+.023);
 const cast=add(sand,'Shadows of a memory',new T.MeshBasicMaterial({map:shadow,transparent:true,opacity:.74,depthWrite:false}));
 // A tap on the sand must still walk, even inside the long shadow.
 cast.raycast=()=>{};
 // The second cup casts an oval that slides back under the cloth as the
 // handle turns. Its shadow must never count as a hit on the china.
 const blot=texture(128,128,g=>{
   const fade=g.createRadialGradient(64,64,0,64,64,64);
   fade.addColorStop(0,'#1c1022');fade.addColorStop(.85,'#1c1022');fade.addColorStop(1,'#1c102200');
   g.fillStyle=fade;g.fillRect(0,0,128,128)
 });
 const floating=add(new T.PlaneGeometry(1.48,.93),'The shadow of a cup',new T.MeshBasicMaterial({map:blot,transparent:true,opacity:.7,depthWrite:false}));
 floating.rotation.order='YXZ';floating.rotation.set(-PI/2,-.53,0);floating.raycast=()=>{};
 bead(0,0,0,.054,amber,1,16);
 const drop=flush('Drops in time');
 const drops=[drop,...Array.from({length:6},()=>{const d=drop.clone();root.add(d);return d})];
 // Three's raycaster also visits invisible meshes. Let the player walk
 // through the gap left by yesterday's stream or today's drops.
 for(const mesh of [rise,fall,crack,...drops]){
   mesh.raycast=function(ray,hits){if(this.visible)T.Mesh.prototype.raycast.call(this,ray,hits)}
 }
 // Once the spell has lifted, only a breath of steam rises from each cup.
 const vapour=texture(192,384,(g,w,h)=>{
   for(let j=0;j<20;j++){
     g.beginPath();g.moveTo(96+sin(j*.8)*16,h);
     g.bezierCurveTo(20+j*4,264,180-j*1.6,214,106-j*1.7,140);
     g.bezierCurveTo(12+j*4,81,101+j*3,45,92+cos(j*.24)*75,-5);
     const shade=g.createLinearGradient(0,0,0,h);
     shade.addColorStop(0,'#fff2e000');shade.addColorStop(.45,'#ffe7c229');
     shade.addColorStop(.93,'#fffdea35');shade.addColorStop(1,'#fffdea00');
     g.strokeStyle=shade;g.lineWidth=2+j%6;g.stroke()
   }
 });
 const steam=[cx,-cx].map(x=>{
   const veil=add(new T.PlaneGeometry(.61,1.08,1,16).translate(0,.54,0),'Hot tea',
    new T.MeshBasicMaterial({side:T.DoubleSide,map:vapour,transparent:true,depthWrite:false}));
   veil.position.set(x,cy+.37,cz);veil.rotation.y=x*.75;veil.raycast=()=>{};
   return veil
 });
 let settled=0,previous,last=0;
 function tick(t,state){
   const done=state.phase>=4,day=state.sky??1;
   // Never replay the landing when restoring an already completed scene.
   const dt=max(0,min(.4,t-last));last=t;
   if(!done)settled=0;
   else if(state.still||state.frozen||previous==null||previous<3)settled=1;
   else settled=unit(settled+dt*1.18);
   previous=state.phase;
   if(state.still)t=0;
   crack.visible=done;rise.visible=!done&&day===0;fall.visible=!done&&day===2;
   const ease=u=>u*u*(3-2*u);
   const turn=ease(unit(settled*1.82)),land=ease(unit((settled-.18)/.82));
   const heightNow=3.47-(3.47-cy)*land+.091*sin(PI*turn);
   upper.rotation.x=PI*(1-turn);
   upper.position.set(-cx,heightNow,cz*land);
   const sx=-cx+1.63*heightNow,sz=cz*land+1.04*heightNow;
   floating.position.set(sx,height(X+sx,Z+sz)-Y+.038,sz);
   floating.material.opacity=.7*(1-land);floating.visible=land<1;
   const u=ease(settled);
   spoon.position.set(-.971+.32*u,(2.222+.036*sin(t*.71))*(1-u)+(cy+.25)*u,.285-.15*u);
   spoon.rotation.z=.03*sin(t*.71)*(1-u)-.147*u;
   for(const [j,v] of steam.entries()){
     v.visible=land>.66;
     if(!v.visible)continue;
     const a=t*1.16+j*4.8;
     v.material.opacity=unit((land-.66)*3)*(.61+.09*cos(a));
     v.rotation.z=.12*sin(a);v.scale.y=.94+.091*sin(a*.86)
   }
   for(const [j,d] of drops.entries()){
     d.visible=!done;if(done)continue;
     if(day===1){
       const k=(j+.5)/drops.length;
       gravity.getPointAt(k,d.position);
       d.position.x+=.105*sin(j*2.6);d.position.z+=.08*sin(j*1.75);
       d.scale.setScalar(.85+1.26*sin(PI*k)**2);continue
     }
     const up=day===0,v=(t*(up?.42:.57)+j/drops.length)%1;
     const k=up?v:v*(.39+.61*v);
     (up?flow:gravity).getPointAt(k,d.position);
     const outward=sin(PI*k);
     d.position.x+=outward*(j%2?.12:-.15);
     d.position.z+=outward*(.06+.05*sin(11*k+j));
     const r=outward*(.69+.22*cos(j*2.7));
     d.scale.set(r,r*(up?1.38:1.75),r)
   }
 }
 tick(0,{});
 return {tick,root}
}
