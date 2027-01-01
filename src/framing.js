// Sweep the camera boom continuously. A small post can fit between the
// samples of a stepped ray. A traveller already inside the outer branches
// of a tree must still be able to look out from under them.
import {margins} from './margins.js';
const {abs,min,max,sqrt,sin,cos}=Math;
const sat=x=>min(1,max(0,x));
const ease=x=>{x=sat(x);return x*x*(3-2*x)};
export const hasPortrait=world=>world>0&&world!==4;

export function clearView(colliders,x,z,dx,dz,dy,world){
 let limit=1;
 const length=dx*dx+dz*dz;
 if(length<1e-8)return 1;
 const step=1/sqrt(length);
 for(const obstacle of colliders){
   // A projecting sill or draped watch needs clearance beyond the footprint
   // at the traveller's feet. Keep the two volumes independent.
   const b=obstacle.cameraBox||obstacle;
   if(b.low)continue;
   let a=x-b.x,c=z-b.z,u=dx,v=dz;
   if(b.yaw){
     // A turning portal is much thinner than its world-aligned bounds.
     const co=cos(b.yaw),si=sin(b.yaw);
     [a,c]=[a*co-c*si,c*co+a*si];
     u=dx*co-dz*si;v=dz*co+dx*si;
   }
   const branch=b.canopyRadius;
   // Beside a house the lens needs more air than its own width: a wall that
   // only grazes the shot still fills a third of a wide screen. Whoever stands
   // that close already keeps the narrow clearance.
   const wide=world===1&&!branch&&min(b.w,b.d)>3.5&&(abs(a)>b.w*.5+.62||abs(c)>b.d*.5+.62)?.36:.14;
   const w=b.w*.5+wide,d=b.d*.5+wide;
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
     if(t>min(farX,farZ))continue;
     if(t<0){
       // Standing under an overhang. Allow the camera to move away from
       // the nearest face, but never through the object behind it.
       if(!obstacle.cameraBox||min(farX,farZ)<=-t)continue;
       t=0;
     }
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
 [],[[-3,15],[-4.2,-11],[-10.75,-15.58],[-9.57,-14.78],[-20,-22.6],[5.888,-6.5],[2,-4],[5,-18]],
 [[-2.7,3],[0,-6],[0,-41],[0,-64.7],[-14,-65.8],[-17,-48],[17,-48]],
 [[-7.7,14.4],[-15.6,4.2],[-23,-8],[24.42,6.12],[19,-22.6],[5,-24.5],[4,-7.5],[-5.9,9.5],[-2.91,6.6],[-1.71,5.23],[-4.23,7.44],[-4.25,-12.2],[2,-14.5],[12.6,-11.8]],
 [],[[-2.66,-6.42],[4.8,-8.8],[-10.64,-12.23],[0,0],[3.88,4.15],[-4.45,5.32],[-5.84,3.06],[9.33,-15.38],[-16.58,-9.41],[-7.96,18.55],[12.35,5.6],[-12.6,4.2],[-34,3],[32,4],[6,41],[-30,43],[38,39]]
];
// Keepsakes in the valley do not stop a walker, but they may not sit in
// front of the lens either.
const keepsakes=Object.values(margins).map(({x,z})=>({x,z,w:1.5,d:1.5}));
// A wall right beside the lens is all one sees on a wide phone. Step away
// from it, sideways, as somebody with a camera would. The push fades to
// nothing three metres out, so walking along a street never jerks the view.
export function elbowRoom(colliders,x,z,cosY,sinY){
 let push=0;
 for(const b of colliders){
   if(b.low||b.canopyRadius||min(b.w,b.d)<3.5)continue;
   const dx=x-b.x,dz=z-b.z,ox=max(0,abs(dx)-b.w*.5),oz=max(0,abs(dz)-b.d*.5),d=sqrt(ox*ox+oz*oz);
   if(d>3||d<1e-4)continue;
   const across=dx*cosY+dz*sinY,side=Math.sign(across)*ease(abs(across)/1.6);
   push+=side*2.6*ease((3-d)/1.7)
 }
 return max(-2.6,min(2.6,push))
}
export function compose(s,cam,stage,sinY,cosY,arm,angle,shoulder,close,vista){
 const wide=ease((cam.aspect-.48)/1.06);
 const world=s.world;
 let attention=0,near=0;
 for(const [x,z] of motifs[world]){
   const u=x-s.x,v=z-s.z,forward=u*sinY-v*cosY,side=u*cosY+v*sinY;
   const weight=ease(forward/1.45)*ease((11-forward)/6)*ease(1-abs(side)/(1.75+.17*forward));
   attention=max(attention,weight);
   // As two heads overlap, dolly sideways. Drop the correction if the
   // subject is already separated, behind us or outside the near field.
   const alignment=ease(1-abs(side)/1.94);
   near=max(near,alignment*ease((forward-.23)/1.04)*ease((5.64-forward)/2.45));
 }
 const reserve=(1-close)*(1-vista);
 // In the valley, on a wide screen, she keeps to the right-hand third: the
 // middle of the picture belongs to whatever she is walking towards.
 const space=[0,.47+1.02*wide*wide,.69,1.04,0,.62][world];
 const drift=(space+attention*.56)*(.22+.78*wide)*reserve;
 const reach=arm*cos(angle),lift=arm*sin(angle);
 const parallel=shoulder+Math.sign(shoulder)*drift;
 const offset=near*(.12+close*1.52)*(.74+.26*wide)*(1-vista);
 const a=-reach*sinY,b=reach*cosY;
 const own=Math.sign(parallel)*min(2.12,abs(parallel)+offset);
 // Never so far that she leaves the frame herself.
 const amount=max(-2.2,min(2.2,own+(world===1?elbowRoom(stage.colliders,s.x+a+own*cosY,s.z+b+own*sinY,cosY,sinY)*(1-vista):0)));
 const sweep=k=>{
   const free=clearView(stage.cameraObstacles||stage.colliders,s.x,s.z,a+k*cosY,b+k*sinY,lift,world);
   return world===1?min(free,clearView(keepsakes,s.x,s.z,a+k*cosY,b+k*sinY,lift,world)):free
 };
 let extent=sweep(amount),shift=amount;
 if(extent<.99){
   // Fold the shoulder in first when a building only touches the outside
   // of the shot. Check the new line against every intervening object.
   const center=sweep(0);
   const inner=amount*(1-ease((center-extent)/.34));
   const possible=sweep(inner);
   if(possible>extent){shift=inner;extent=possible}
 }
 const result={shift:shift*extent,extent};
 // Converge only the extra displacement. The effect disappears as soon
 // as an obstacle folds the boom back in. No timed movement while idle.
 const extra=max(0,abs(shift)-abs(parallel));
 if(extra>0)result.convergence=Math.sign(shift)*extra*(.79+.29*(1-wide))*extent;
 return result
}

// A portrait viewed from the foot of the cliff leaves the crown outside the
// frame. Ease the aim upwards within a small cone, only in a resting wide shot.
// We respect an explicit pitch or zoom, and never steer the horizontal yaw.
const highSubjects=[[32,4,16],[52,-11,11],[6,41,16.9],[-30,40,9],[38,39,15.2],[-34,3,4],[-14,-32,13]];
export function coastLift(s,cam,angle,sinY,cosY,reach,pitch){
 const still=cam.userData.coastStill??cam.userData.still??0;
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
 const weight=(cam.userData.coastStill??cam.userData.still??0)*(1-(cam.userData.closeView||0))*(1-ease((Math.abs(pitch)-.1)/.14));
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
