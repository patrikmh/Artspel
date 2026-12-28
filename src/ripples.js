// A height field shared by the reflected scene, floating leaves, glints and
// the two boots. Lengths in metres, time in seconds. No frame-based damping.
const {min,max,exp,floor,sin,cos}=Math;
export const pondGrid={width:191,rows:201,x0:-19,z0:-22,spacing:.20};
const {width:W,rows:H,x0,z0,spacing:dx}=pondGrid;
const N=W*H,step=1/48, waveSpeed=3.35;
const clamp=t=>max(0,min(1,t));
export function makeRipples(bank){
 const elevation=new Float32Array(N),velocity=new Float32Array(N);
 const surface=new Float32Array(N),gain=new Float32Array(N),friction=new Float32Array(N);
 const fade=new Float32Array(N),active=new Uint32Array(N);
 const sine=new Float32Array(N*3),cosine=new Float32Array(N*3);
 // Store spatial phases once. A few travelling waves, each with a separate
 // wavelength, direction and phase speed, ride on top of the local impulses.
 let count=0,time=0,remainder=0;
 for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){
   const k=i+j*W,x=x0+i*dx,z=z0+j*dx,depth=-bank(x,z);
   if(depth<=0)continue;
   active[count++]=k;
   const f=clamp(depth/1.26);
   // c*dt/dx < 1/sqrt(2) even in the middle of the pond. Shallow
   // waves slow down on the shelves and dissipate in the reeds.
   gain[k]=(waveSpeed*step/dx)**2*(.27+.73*f);
   friction[k]=exp(-step*(1.02+11.5*(1-f)**2));
   fade[k]=clamp(depth*1.35);
   const p=[1.06*x+.61*z+.37*sin(z*.56),.91*x-2.37*z,.45*x+5.25*z+1.6*sin(.77*x)];
   for(let b=0;b<3;b++){
     sine[3*k+b]=sin(p[b]);cosine[3*k+b]=cos(p[b]);
   }
 }
 function advance(){
   for(let a=0;a<count;a++){
     const k=active[a];
     const lap=elevation[k-1]+elevation[k+1]+elevation[k-W]+elevation[k+W]-4*elevation[k];
     velocity[k]=friction[k]*(velocity[k]+gain[k]*lap);
   }
   for(let a=0;a<count;a++){
     const i=active[a];
     elevation[i]+=velocity[i];
   }
 }
 // A foot displaces a shallow elliptical bowl. The lost volume returns
 // in the rim, so a walk across the pond never raises the mean waterline.
 function strike(x,z,power=1,angle=0){
   const f=clamp(power);if(!f||bank(x,z)>=0)return false;
   const a=cos(angle),b=sin(angle),ix=(x-x0)/dx,iz=(z-z0)/dx;
   const wide=.21+.08*f,long=.29+.13*f;
   let weight=0,moment=0;
   const cx=Math.round(ix),cz=Math.round(iz);
   const lo=max(1,cx-7),hi=min(W-2,cx+7),bottom=max(1,cz-7),top=min(H-2,cz+7);
   for(let pass=0;pass<2;pass++){
     for(let j=bottom;j<=top;j++)for(let i=lo;i<=hi;i++){
       const k=i+j*W;if(!fade[k])continue;
       const u=(i-ix)*dx,v=(j-iz)*dx;
       const d=((a*u+b*v)/wide)**2+((b*u-a*v)/long)**2;
       if(d>=9)continue;
       const envelope=exp(-d)*fade[k];
       if(pass===0){weight+=envelope;moment+=d*envelope}
       else elevation[k]+=(d-moment/weight)*envelope*(.052+.097*f);
     }
     if(weight<1e-5)return false;
   }
   return true
 }
 function tick(dt,wind=0,reduced=false){
   const elapsed=max(0,min(.55,dt));
   remainder+=elapsed;
   while(remainder>=step-1e-9){advance();remainder-=step}
   if(!reduced)time+=elapsed;
   const a=time*1.34,b=time*1.94,c=time*2.85;
   const height=reduced?0:.006+.004*wind;
   const a0=height*cos(a),a1=height*sin(a),b0=.0043*cos(b),b1=.0043*sin(b);
   const c0=.0037*cos(c),c1=.0037*sin(c);
   for(let n=0;n<count;n++){
     const k=active[n],i=k*3;
     const breeze=sine[i]*a0-cosine[i]*a1+sine[i+1]*b0+cosine[i+1]*b1+sine[i+2]*c0-cosine[i+2]*c1;
     const water=elevation[k]+velocity[k]*(remainder/step);
     surface[k]=reduced?.16*water:water+fade[k]*breeze;
   }
 }
 function sample(x,z,data=surface){
   const u=(x-x0)/dx,v=(z-z0)/dx,i=floor(u),j=floor(v);
   if(i<0||j<0||i>=W-1||j>=H-1)return 0;
   const k=j*W+i,a=u-i,b=v-j;
   return (1-b)*((1-a)*data[k]+a*data[k+1])+b*((1-a)*data[k+W]+a*data[k+W+1]);
 }
 function clear(){elevation.fill(0);velocity.fill(0);surface.fill(0);time=remainder=0}
 return {tick,strike,sample,clear,elevation,surface,fade}
}
