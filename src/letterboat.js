import * as T from 'three';

// Brevet från Gala. A stitch of silk between two needles becomes a bird.
// The hull and the rigging are one static mesh. Only the paper folds move.
export function makeLetterBoat(scene,x,z,y){
 const {PI,sin,cos,max,abs,pow}=Math;
 const V=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c);
 const root=new T.Group();root.name='Brevet från Gala';
 root.position.set(x,y,z);scene.add(root);
 function add(parent,name,geometry,options){
   const m=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide,...options}));
   m.name=name;parent.add(m);return m
 }
 function texture(w,h,draw){
   const c=document.createElement('canvas');c.width=w;c.height=h;
   draw(c.getContext('2d'),w,h);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   return tex
 }
 const verts=[],colors=[],indices=[];
 function part(geometry,shade){
   const {position,normal}=geometry.attributes,p=V(),n=V(),base=verts.length/3;
   for(let j=0;j<position.count;j++){
     p.fromBufferAttribute(position,j);n.fromBufferAttribute(normal,j);
     const c=shade(n,p,j);
     verts.push(p.x,p.y,p.z);colors.push(c.r,c.g,c.b)
   }
   for(const i of geometry.index.array)indices.push(i+base)
 }
 const light=V(-.74,.51,-.24).normalize(),glint=V(-.52,.62,.56).normalize();
 const cream=C(0xfff7ce);
 const metal=(dark,bright)=>(n,p)=>{
   const a=.52+.48*n.dot(light);
   const shine=max(0,n.dot(glint))**22;
   return C(dark).lerp(C(bright),a*a).lerp(cream,.83*shine+.24*max(0,sin(n.y*13+p.x*4))**12)
 };
 const gold=metal(0x653014,0xffcb53),steel=metal(0x0c0c18,0x44333b);
 function wire(pts,r,shade=gold,N=18,k=7){
   part(new T.TubeGeometry(new T.CatmullRomCurve3(pts),N,r,k),shade)
 }
 function bead(p,w,h,d,shade=gold){
   part(new T.SphereGeometry(1,14,9).scale(w,h,d).translate(p.x,p.y,p.z),shade)
 }
 // Both ends converge to a thin blade. The strands of lacquer follow the
 // curvature of the planking all the way up the prow.
 function hull(u,v,side){
   const end=abs(u),width=.389*pow(1-end**2.38,.79);
   return V(1.194*u*(.88+.12*v),
     .007+(.284+u*.049)*end**3+v*(.361+.025*u+.064*end*end),
     side*width*Math.sqrt(v)*(1.12-.12*v))
 }
 const stations=f=>Array.from({length:41},(_,i)=>f(i/20-1));
 for(const side of [-1,1]){
   const timber=new T.PlaneGeometry(1,1,72,48);
   const pos=timber.attributes.position,uv=timber.attributes.uv;
   for(let j=0;j<pos.count;j++){
     const v=uv.getY(j),u=2*uv.getX(j)-1;
     const p=hull(u,v,side);p.z+=side*.006*sin(v*8*PI)*(1-u*u);
     pos.setXYZ(j,p.x,p.y,p.z)
   }
   part(timber,(n,p,j)=>{
     const v=uv.getY(j),u=uv.getX(j);
     const streak=sin(93*v+5*sin(6*u)+u*11)+.54*cos(211*v+u*21);
     const spec=max(0,cos(u*6-.52*v-1.42))**12;
     const shade=.1+.46*v+.21*spec+.066*streak+.1*sin(v*PI*8-.7);
     return C(0x220f1c).lerp(C(0xcf5425),max(0,shade)**2).lerp(C(0xffca71),v*.48*spec)
   });
   for(const [v,r,shade] of [[.23,.008,gold],[.56,.005,steel],[.74,.007,gold],[.894,.026,steel],[.958,.013,gold],[1,.02,gold]]){
     wire(stations(u=>hull(u,v,side)),r,shade,50)
   }
   for(let j=-5;j<=6;j++){
     const p=hull(j*.122,.89,side);p.z+=.026*side;
     bead(p,.014,.013,.012)
   }
   // Mother-of-pearl eyes follow the curve of the bow, like the closed
   // eyelid on the arch out to sea.
   const eye=(u,v,d)=>{
     const p=hull(.719+.099*u,.477+.156*v,side);
     p.z+=d*side;return p
   };
   const pearl=new T.PlaneGeometry(1,1,16,6),surface=pearl.attributes.position;
   for(let i=0;i<surface.count;i++){
     const q=surface.getX(i)*2;
     const p=eye(q,2*surface.getY(i)*(1-q*q),.016);
     surface.setXYZ(i,p.x,p.y,p.z)
   }
   part(pearl,()=>cream);
   for(const a of [-1,1])wire(stations(q=>eye(q,a*(1-q*q),.019)),.008,gold,22);
   bead(eye(0,0,.019),.042,.051,.023,metal(0x040d18,0x125165));
   bead(eye(-.015,.02,.036),.025,.034,.013,()=>C(0x231627));
   bead(eye(-.121,.261,.041),.009,.01,.009,()=>cream);
   for(let i=1;i<=5;i++){
     const t=i*.149*side;
     const ribs=[.89,.59,.22].map(v=>hull(t,v,1).multiply(V(1,1,.91)));
     wire([...ribs,V(t*1.04,.056+.29*abs(t)**3,0),...ribs.reverse().map(p=>V(p.x,p.y,-p.z))],.011,steel,17)
   }
 }
 // The envelope rides on the centre thwart, sealed with a drop of carmine.
 for(const u of [-.61,-.3,.14,.56]){
   const p=hull(u,.8,1);
   const seat=new T.BoxGeometry(u===-.3?.23:.128,.032,p.z*1.82);
   part(seat.translate(p.x,p.y-.02,0),metal(0x351222,0xcf8440))
 }
 const flap=new T.BoxGeometry(.368,.019,.24);
 part(flap.translate(-.337,.312,.088),()=>cream);
 for(const a of [-1,1])wire([V(-.337+.179*a,.322,-.029),V(-.337,.322,.124)],.005,steel,2);
 bead(V(-.337,.33,.111),.046,.016,.045,metal(0x720c2b,0xf86137));
 // Two sewing needles. The long diagonal is the yard of a lateen sail.
 function needle(start,end){
   const axis=end.clone().sub(start),len=axis.length();
   axis.normalize();
   const side=V(axis.y,-axis.x,0);
   const at=(s,d=0)=>start.clone().addScaledVector(axis,s).addScaledVector(side,d);
   const shaft=new T.CylinderGeometry(.012,.024,len-.15,12);
   shaft.translate(0,(len-.15)/2,0);
   shaft.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),axis));
   part(shaft.translate(start.x,start.y,start.z),steel);
   const loop=[];
   for(let j=0;j<=24;j++){
     const a=PI*j/12;
     loop.push(at(len-.083-.083*cos(a),sin(a)*.033))
   }
   wire(loop,.01,gold,26);
   for(const d of [.27,.32,len-.241,len-.192])wire([at(d),at(d+.025)],.021,gold,2,11);
   bead(at(len-.17),.018,.021,.018);
   return at(len-.064)
 }
 const fore=needle(V(-.22,.11,-.106),V(.51,2.218,-.106));
 const aft=needle(V(.983,.579,0),V(-.791,2.523,0));
 const silk=()=>C(0xe4b165),rigging=()=>C(0x421f23);
 wire([hull(-1,1,1),V(-1.11,1.411,-.074),aft],.006,rigging,24,5);
 wire([aft,V(-.18,2.081,-.15),fore,V(.978,1.55,-.094),hull(1,1,1)],.007,silk,45,5);
 wire([V(-.21,.354,-.106),V(-.8,.47,-.091),hull(-1,1,1)],.007,silk,14,5);
 for(const u of [-1,1]){
   const p=hull(u,1,1);
   bead(p,.029,.041,.028);
   const a=hull(u,0,1);
   wire([a,hull(u,.34,1),p],.013)
 }
 const shell=new T.BufferGeometry();
 shell.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 shell.setAttribute('color',new T.Float32BufferAttribute(colors,3));shell.setIndex(indices);
 add(root,'Walnut, gold and two needle eyes',shell,{vertexColors:true});

 // Paper is folded along shared creases. Store both states of each corner,
 // so that no seams come apart when the two wings fan out.
 const points=[],corners=[],wash=[],uv=[];
 function fold(start,end=start,beat=0){
   const p={start,end,beat,v:V()};points.push(p);return p
 }
 function face(a,b,c,light,mid=light,dark=mid){
   corners.push(a,b,c);
   for(const tone of [light,mid,dark]){
     const col=C(tone);wash.push(col.r,col.g,col.b)
   }
   uv.push(.025,.025,.975,.025,.5,.98)
 }
 const tail=fold([-1.116,1.015,0],[-1.147,1.497,0],.18);
 const keel=fold([-.061,.637,0],[.008,.713,0]);
 const nape=fold([.774,.944,0],[.733,1.785,0],.16);
 const crown=fold([.882,.917,0],[.87,1.75,0],.16);
 const beak=fold([1.107,.694,0],[1.144,1.434,0],.16);
 for(const s of [-1,1]){
   const tip=fold([-.659,2.355,.058*s],s===1?[-.935,2.078,1.014]:[.222,2.304,-.952],1);
   const clew=fold([-.914,1.008,.131*s],[-.659,1.24,.429*s],.32);
   const tack=fold([.675,.839,.085*s],[.388,1.037,.193*s],.12);
   const pleat=fold([-.425,1.282,.238*s],[-.345,1.34,.534*s],.42);
   const trough=fold([-.28,1.049,.139*s],[-.127,1.123,.212*s],.12);
   const back=fold([-.549,.856,.11*s],[-.475,.873,.145*s]);
   const chest=fold([.492,.805,.11*s],[.395,.922,.146*s]);
   const throat=fold([.81,.831,.05*s],[.799,1.574,.052*s],.13);
   // Sun-facing planes carry the palest vermilion, the reverse deep wine.
   face(tip,clew,pleat,0xff9473,0xe71836,0xfc4052);
   face(tip,pleat,trough,0xff5d54,0x9b092d,0xc4153c);
   face(tip,trough,tack,0xff9889,0xe92740,0xff6056);
   face(clew,back,pleat,0xe13546,0x6d0b32,0xc10c2f);
   face(back,trough,pleat,0x75102b,0xba082b,0xe94442);
   face(back,tack,trough,0xfa372a,0xc71031,0xfc7166);
   face(tail,back,clew,0xffb686,0xd7162e,0xff6047);
   face(tail,keel,back,0xed2449,0x520b29,0x821334);
   face(back,keel,chest,0xff9659,0xf34339,0xfc6646);
   face(back,chest,tack,0xbd132f,0x6e0d33,0x931c37);
   face(tack,chest,nape,0x9c0b27,0xd22036,0xff664e);
   face(chest,throat,nape,0xe03244,0xff9770,0xffdb9c);
   face(chest,keel,throat,0x800e32,0xab0c31,0xbd1523);
   face(nape,crown,throat,0xffc690,0xff705d,0xe91e3b);
   face(crown,beak,throat,0xf63d3f,0x840425,0xc21641)
 }
 const paper=texture(256,256,(g,w,h)=>{
   g.fillStyle='#fffbf6';g.fillRect(0,0,w,h);
   let seed=127;
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   for(let i=0;i<2100;i++){
     g.fillStyle='#642a3c17';g.fillRect(w*random(),h*random(),1+i%14,.8)
   }
   g.beginPath();g.moveTo(6,250);g.lineTo(128,5);g.lineTo(250,250);g.closePath();
   g.lineWidth=3;g.strokeStyle='#ffffff';g.stroke();
   g.lineWidth=1;g.strokeStyle='#7d182951';g.stroke()
 });
 const origami=new T.BufferGeometry();
 const folds=new T.Float32BufferAttribute(new Float32Array(3*corners.length),3);
 origami.setAttribute('position',folds);
 origami.setAttribute('color',new T.Float32BufferAttribute(wash,3));
 origami.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 origami.boundingSphere=new T.Sphere(V(0,1.408,0),1.69);
 add(root,'The swallow’s fold',origami,{vertexColors:true,map:paper});

 // The contact shadow belongs to the shore. A lifted hull leaves it behind.
 const shade=texture(256,128,g=>{
   const fade=g.createRadialGradient(0,0,0,0,0,1);
   fade.addColorStop(0,'#1b0e1bee');fade.addColorStop(.52,'#241022ad');fade.addColorStop(1,'#29132a00');
   g.translate(128,64);g.scale(128,64);g.fillStyle=fade;g.fillRect(-1,-1,2,2)
 });
 const shadow=add(scene,'The boat’s shadow',new T.PlaneGeometry(2.34,1).rotateX(-PI/2),
   {map:shade,transparent:true,opacity:.8,depthWrite:false});
 shadow.renderOrder=1; // Above the transparent tide pool in both renderers.
 shadow.raycast=()=>{};shadow.position.set(x+.063,y+.031,z+.035);
 function tick(t,lift=0,flight=0){
   const u=max(lift,flight),open=u*u*(3-2*u);
   const beat=sin(t*3.47+flight*14),sway=sin(t*1.85);
   for(const {start:a,end:b,beat:k,v} of points){
     const x=a[0]+(b[0]-a[0])*open;
     const y=a[1]+(b[1]-a[1])*open+k*open*(.073+.124*flight)*beat;
     const z=a[2]+(b[2]-a[2])*open+k*(.024*sway-open*.134*beat*Math.sign(b[2]));
     v.set(x,y,z)
   }
   for(let j=0;j<corners.length;j++){
     const p=corners[j].v;folds.setXYZ(j,p.x,p.y,p.z)
   }
   folds.needsUpdate=true;
   shadow.scale.setScalar((1-flight)*(1-.18*lift));
   shadow.material.opacity=(1-flight)*(.88-.47*lift);shadow.visible=flight<1&&root.visible
 }
 tick(0);
 return {root,tick}
}
