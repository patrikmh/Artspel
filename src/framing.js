// Sweep the camera boom continuously. A small post can fit between the
// samples of a stepped ray. A traveller already inside the outer branches
// of a tree must still be able to look out from under them.
const {abs,min,max,sqrt,sin,cos}=Math;
const sat=x=>min(1,max(0,x));
const ease=x=>{x=sat(x);return x*x*(3-2*x)};
export const hasPortrait=world=>world>0&&world!==4;

export function clearView(colliders,x,z,dx,dz,dy,world){
 let limit=1;
 const length=dx*dx+dz*dz;
 if(length<1e-8)return 1;
 const step=1/sqrt(length);
 for(const b of colliders){
   if(b.low)continue;
   let a=x-b.x,c=z-b.z,u=dx,v=dz;
   if(b.yaw){
     // A turning portal is much thinner than its world-aligned bounds.
     const co=cos(b.yaw),si=sin(b.yaw);
     [a,c]=[a*co-c*si,c*co+a*si];
     u=dx*co-dz*si;v=dz*co+dx*si;
   }
   const branch=b.canopyRadius;
   const w=b.w*.5+.14,d=b.d*.5+.14;
   if(abs(a)>abs(u)+max(w,branch||0)||abs(c)>abs(v)+max(d,branch||0))continue;
   let t;
   if(branch||max(w,d)<.92){
     const r=branch||max(w,d);
     const along=-(a*u+c*v);
     if(along<=0)continue;
     const disc=along*along-length*(a*a+c*c-r*r);
     if(disc<=0)continue;
     t=max(0,(along-sqrt(disc))/length);
     // A brush of twigs at the very edge of a crown can pass gradually.
     if(branch){
       const grazing=ease(sqrt(disc/length)/(.43*r));
       t=1-(1-t)*grazing;
     }
   }else{
     if(abs(u)<1e-7&&abs(a)>w||abs(v)<1e-7&&abs(c)>d)continue;
     const ix=abs(u)<1e-7?Infinity:1/u,iz=abs(v)<1e-7?Infinity:1/v;
     const nearX=Number.isFinite(ix)?-a*ix-w*abs(ix):-Infinity;
     const nearZ=Number.isFinite(iz)?-c*iz-d*abs(iz):-Infinity;
     const farX=Number.isFinite(ix)?-a*ix+w*abs(ix):Infinity;
     const farZ=Number.isFinite(iz)?-c*iz+d*abs(iz):Infinity;
     t=max(nearX,nearZ);
     if(t<0||t>min(farX,farZ))continue;
   }
   if(t>=limit)continue;
   // Look across bridge rails, low stone pedestals and the sleeping head.
   if(world===1&&min(b.w,b.d)<.4&&max(b.w,b.d)>4&&dy*t>-.16)continue;
   if(b.cameraHeight!==undefined&&1.3+dy*t>b.cameraHeight)continue;
   limit=max(.09*step,t-.10*step);
 }
 return min(1,limit)
}

// Compose in the player's chosen direction. Move the camera and its aim
// together, like a shift lens. No rotation, snapping or idle auto-pan.
// Nearby figures get their own space opposite the traveller, with a soft
// falloff outside the centre of the frame.
const motifs=[
 [],[[-3,15],[-4.2,-11],[-10.75,-15.58],[-9.57,-14.78],[-20,-22.6],[2,-4],[5,-18]],
 [[-2.7,3],[0,-6]],[[4,-7.5]],[],[[0,0],[3.88,4.15],[-4.45,5.32],[-5.84,3.06],[-34,3],[32,4],[6,41],[-30,43],[35,38]]
];
export function compose(s,cam,stage,sinY,cosY,arm,angle,shoulder,close,vista){
 const wide=ease((cam.aspect-.48)/1.06);
 const world=s.world;
 let attention=0;
 for(const [x,z] of motifs[world]){
   const u=x-s.x,v=z-s.z,forward=u*sinY-v*cosY,side=u*cosY+v*sinY;
   const weight=ease(forward/1.45)*ease((11-forward)/6)*ease(1-abs(side)/(1.75+.17*forward));
   attention=max(attention,weight);
 }
 const reserve=(1-close)*(1-vista);
 const space=[0,.47,.69,1.04,0,.62][world];
 const drift=(space+attention*.56)*(.22+.78*wide)*reserve;
 const reach=arm*cos(angle),lift=arm*sin(angle);
 const amount=shoulder+Math.sign(shoulder)*drift;
 const a=-reach*sinY,b=reach*cosY;
 const sweep=k=>clearView(stage.cameraObstacles||stage.colliders,s.x,s.z,a+k*cosY,b+k*sinY,lift,world);
 let extent=sweep(amount),shift=amount;
 if(extent<.99){
   // Fold the shoulder in first when a building only touches the outside
   // of the shot. Check the new line against every intervening object.
   const center=sweep(0);
   const inner=amount*(1-ease((center-extent)/.34));
   const possible=sweep(inner);
   if(possible>extent){shift=inner;extent=possible}
 }
 return {shift:shift*extent,extent}
}

// A portrait viewed from the foot of the cliff leaves the crown outside the
// frame. Ease the aim upwards within a small cone, only in a resting wide shot.
// We respect an explicit pitch or zoom, and never steer the horizontal yaw.
const highSubjects=[[32,4,16],[52,-11,11],[6,41,16.9],[-30,40,9],[38,39,15.2],[-34,3,4],[-14,-32,13]];
export function coastLift(s,cam,angle,sinY,cosY,reach,pitch){
 const still=cam.userData.still||0;
 if(!still||Math.abs(pitch)>.24)return 0;
 let rise=0;
 for(const [x,z,height] of highSubjects){
   const u=x-s.x,v=z-s.z,forward=u*sinY-v*cosY,lateral=Math.abs(u*cosY+v*sinY);
   if(forward<1||forward>43)continue;
   const d=forward+reach;
   const a=ease((1-lateral/(d*.74))*1.22)*ease(forward/4)*ease((43-forward)/9);
   const top=Math.atan2(height-2.22,d);
   const needed=Math.max(0,top-(cam.fov*.43*Math.PI/180-angle));
   rise=Math.max(rise,Math.min(.285,needed)*a)
 }
 return Math.tan(rise)*still*(1-ease((Math.abs(pitch)-.092)/.148))*(1-(cam.userData.closeView||0))
}

// A little breathing room for the four high, narrow silhouettes. Fold the
// extra boom length back in as the player moves, zooms or looks away.
export function coastRoom(s,cam,yaw,pitch){
 const weight=(cam.userData.still||0)*(1-(cam.userData.closeView||0))*(1-ease((Math.abs(pitch)-.1)/.14));
 if(!weight)return 0;
 let frame=0;
 const co=cos(yaw),si=sin(yaw);
 for(const [x,z,height] of highSubjects){
   if(height<10)continue;
   const u=x-s.x,v=z-s.z,d=u*si-v*co,across=Math.abs(u*co+v*si);
   if(d<=0)continue;
   const influence=ease(d/6)*ease((29-d)/12)*ease(1.33-across/(.42*d+2));
   frame=Math.max(frame,influence)
 }
 return weight*frame
}
