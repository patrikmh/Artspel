import * as T from 'three';
// Knitted wool that nobody steers. Two strips of cloth are tied to the knot at
// the neck and left to themselves: they have weight, they catch the air, they
// lie down on the back, slide off the shoulder and swing on when the body has
// already stopped. Everything is solved in the world, so a step, a turn or a
// jump is felt without anybody telling the scarf about it.
const {min,max,sqrt,sin,cos,exp,hypot,floor,ceil,abs}=Math;
const sat=x=>min(1,max(0,x));

export class Strip{
  constructor({rows=24,cols=5,length=1,width=.17,neck=.34}={}){
    Object.assign(this,{rows,cols,length,width,neck});const n=(rows+1)*cols;this.n=n;
    this.p=new Float64Array(3*n);this.q=new Float64Array(3*n);this.v=new Float64Array(3*n);
    this.links=[];const at=(r,c)=>r*cols+c,seg=length/rows,w=r=>this.at(r/rows)/(cols-1);
    const tie=(a,b,l,k)=>this.links.push([3*a,3*b,l,k,a<cols?0:b<cols?1:.5]);
    for(let r=0;r<=rows;r++)for(let c=0;c<cols;c++){
      if(r<rows)tie(at(r,c),at(r+1,c),seg,1);
      if(c<cols-1&&r)tie(at(r,c),at(r,c+1),w(r),1);
      if(c<cols-2&&r)tie(at(r,c),at(r,c+2),2*w(r),.35);
      // Knit gives on the bias but does not fold like paper.
      if(r<rows&&c<cols-1){const d=hypot(seg,w(r+.5));tie(at(r,c),at(r+1,c+1),d,.22);tie(at(r,c+1),at(r+1,c),d,.22)}
      if(r<rows-1)tie(at(r,c),at(r+2,c),2*seg,.10);
      if(r<rows-3)tie(at(r,c),at(r+4,c),4*seg,.012);
    }
    this.seg=seg;this.ready=false;this.sleep=0;
  }
  // The wool is gathered in the knot and reaches its full width a hand below.
  at(f){return this.width*min(1,this.neck+f*4.2)}
  // Hang straight down from the anchors.
  hang(top){const {p,q,cols,rows,seg}=this;for(let r=0;r<=rows;r++)for(let c=0;c<cols;c++){const i=3*(r*cols+c);p[i]=q[i]=top[3*c];p[i+1]=q[i+1]=top[3*c+1]-r*seg;p[i+2]=q[i+2]=top[3*c+2]}this.top=top.slice();this.ready=true}
  // Carry everything along unchanged, as when the traveller is put somewhere else.
  carry(m){const a=new T.Vector3();for(const b of [this.p,this.q])for(let i=0;i<b.length;i+=3){a.set(b[i],b[i+1],b[i+2]).applyMatrix4(m);b[i]=a.x;b[i+1]=a.y;b[i+2]=a.z}}
  step(h,top,{gravity=9.8,wind,drag=2.7,push,floor:ground=-1e9}){
    const high=top[1]-.05,{p,q,cols,rows,links,v}=this,keep=exp(-.55*h),n=this.n;
    for(let r=1;r<=rows;r++)for(let c=0;c<cols;c++){
      const i=3*(r*cols+c),a=i-3*cols,b=r<rows?i+3*cols:i,d=c?i-3:i,e=c<cols-1?i+3:i;
      const ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],wx=p[e]-p[d],wy=p[e+1]-p[d+1],wz=p[e+2]-p[d+2];
      let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=1/(sqrt(nx*nx+ny*ny+nz*nz)||1);nx*=l;ny*=l;nz*=l;
      const vx=(p[i]-q[i])*keep,vy=(p[i+1]-q[i+1])*keep,vz=(p[i+2]-q[i+2])*keep;
      wind(p[i],p[i+1],p[i+2],r/rows,W);
      // Air meets the flat of the cloth and slips along it.
      const rx=W[0]-vx/h,ry=W[1]-vy/h,rz=W[2]-vz/h,f=min(60,max(-60,(rx*nx+ry*ny+rz*nz)*drag)),s=.42,hh=h*h;
      
      // Wool is slow to climb. Above the shoulders it soon turns over and falls.
      const lift=ny*f+ry*s,over=max(0,p[i+1]-high);
      v[i]=vx+(nx*f+rx*s)*hh;v[i+1]=vy+((lift>0?.78*lift:lift)-gravity*(1+9*over))*hh;v[i+2]=vz+(nz*f+rz*s)*hh;
      if(over>0&&v[i+1]>0)v[i+1]*=exp(-14*h*(1+20*over));
    }
    for(let i=3*cols;i<3*n;i++){q[i]=p[i];p[i]+=v[i]}
    for(let i=0;i<3*cols;i++)q[i]=p[i]=top[i];
    for(let k=0;k<7;k++){
      for(const [a,b,l,stiff,w] of links){
        if(b<3*cols)continue;
        const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],d=sqrt(x*x+y*y+z*z)||1e-9,g=(d-l)/d*stiff,ga=g*w,gb=g*(1-w);
        p[a]+=x*ga;p[a+1]+=y*ga;p[a+2]+=z*ga;p[b]-=x*gb;p[b+1]-=y*gb;p[b+2]-=z*gb;
      }
      if(k===3||k===6)this.touch(push,ground);
    }
    // Wool stretches a little. It never becomes longer than it was knitted.
    const reach=this.seg*1.035;
    for(let r=1;r<=rows;r++)for(let c=0;c<cols;c++){const i=3*(r*cols+c),a=3*c,x=p[i]-p[a],y=p[i+1]-p[a+1],z=p[i+2]-p[a+2],d=sqrt(x*x+y*y+z*z),l=reach*r;if(d>l){const k=l/d;p[i]=p[a]+x*k;p[i+1]=p[a+1]+y*k;p[i+2]=p[a+2]+z*k}}
  }
  touch(push,ground){
    const {p,q,cols,n}=this;
    for(let i=3*cols;i<3*n;i+=3){
      P[0]=p[i];P[1]=p[i+1];P[2]=p[i+2];
      if(push&&push(P)||P[1]<ground){
        if(P[1]<ground)P[1]=ground;p[i]=P[0];p[i+1]=P[1];p[i+2]=P[2];
        // Wool against wool: it catches and slides slowly.
        for(let k=0;k<3;k++)q[i+k]+=(p[i+k]-q[i+k])*.16;
      }
    }
  }
  // Move the knot from where it was to where it is, in equal small intervals.
  advance(dt,top,env){
    if(!this.ready){this.hang(top);for(let i=0;i<150;i++)this.step(1/75,top,env);}
    const steps=min(9,max(1,ceil(dt*88))),h=min(1/45,dt/steps),from=this.top,mid=top.slice();if(dt<1e-5)return;
    for(let k=1;k<=steps;k++){const u=k/steps;for(let i=0;i<mid.length;i++)mid[i]=from[i]+(top[i]-from[i])*u;this.step(h,mid,env)}
    this.top=top.slice();
  }
}
const W=[0,0,0],P=[0,0,0];

// Smooth cloth from few threads: a cubic through every row and every column.
export function weave(rows,cols,h,n){
  const one=(m,u)=>{const x=u*m,i=min(m-1,floor(x)),f=x-i,f2=f*f,f3=f2*f,w=[-.5*f3+f2-.5*f,1.5*f3-2.5*f2+1,-1.5*f3+2*f2+.5*f,.5*f3-.5*f2];
    // At the ends the missing neighbour is the mirror of the next one.
    const out=[];for(let k=0;k<4;k++){const j=i-1+k;if(j<0)out.push([0,2*w[k]],[1,-w[k]]);else if(j>m)out.push([m,2*w[k]],[m-1,-w[k]]);else out.push([j,w[k]])}return out};
  const R=Array.from({length:h+1},(_,j)=>one(rows,j/h)),C=Array.from({length:n+1},(_,i)=>one(cols-1,i/n)),T0=[];
  for(const r of R)for(const c of C){const t=new Map();for(const [a,x] of r)for(const [b,y] of c){const k=3*(a*cols+b);t.set(k,(t.get(k)||0)+x*y)}T0.push([...t].filter(q=>abs(q[1])>1e-7).flat())}
  return T0;
}

// The body as the scarf feels it: rings of the coat, two arms, a bag, the hair.
const back=[[.86,.200,.150],[.96,.196,.146],[1.06,.182,.132],[1.15,.182,.146],[1.23,.236,.176],[1.30,.252,.182],[1.37,.246,.168],[1.43,.205,.150],[1.47,.172,.150],[1.55,.150,.140]];
const hem=[[.33,.325,.300,.034],[.46,.300,.262,.030],[.55,.280,.236,.022],[.68,.248,.202,.014],[.82,.226,.178,.004],[.95,.205,.156,0],[1.0,.196,.146,0]];
function ring(table,y){let i=0;while(i<table.length-2&&y>table[i+1][0])i++;const a=table[i],b=table[i+1],f=sat((y-a[0])/(b[0]-a[0]));return [a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,(a[3]||0)+((b[3]||0)-(a[3]||0))*f]}
export function makeWearer({upper,body,arms,satchel,head}){
  const inv={u:new T.Matrix4(),b:new T.Matrix4(),s:new T.Matrix4()},mats={u:upper,b:body,s:satchel};
  const joints=arms.map(()=>[new T.Vector3(),new T.Vector3(),new T.Vector3()]),crown=new T.Vector3(),a=new T.Vector3();
  let gap=0,robe=null;
  function read(){
    for(const k in mats){mats[k].updateWorldMatrix(true,false);inv[k].copy(mats[k].matrixWorld).invert()}
    arms.forEach(({arm,elbow,wrist},i)=>{[arm,elbow,wrist].forEach((o,j)=>{o.updateWorldMatrix(true,false);joints[i][j].setFromMatrixPosition(o.matrixWorld)})});
    head.updateWorldMatrix(true,false);crown.set(0,.1,.02).applyMatrix4(head.matrixWorld);
  }
  // Out through the side that is nearest, seen from the axis of the body.
  function shell(p,table,m,lo,hi){
    a.set(p[0],p[1],p[2]).applyMatrix4(inv[m]);if(a.y<lo||a.y>hi)return false;
    const [rx,rz,cz]=ring(table,a.y),x=a.x/(rx+gap),z=(a.z-cz)/(rz+gap),d=x*x+z*z;if(d>=1)return false;
    const k=1/(sqrt(d)||.001);a.x*=k;a.z=(a.z-cz)*k+cz;a.applyMatrix4(mats[m].matrixWorld);p[0]=a.x;p[1]=a.y;p[2]=a.z;return true;
  }
  function limb(p,b,c,r){
    const x=c.x-b.x,y=c.y-b.y,z=c.z-b.z,t=sat(((p[0]-b.x)*x+(p[1]-b.y)*y+(p[2]-b.z)*z)/(x*x+y*y+z*z||1)),dx=p[0]-b.x-x*t,dy=p[1]-b.y-y*t,dz=p[2]-b.z-z*t,d=sqrt(dx*dx+dy*dy+dz*dz);
    if(d>=r||d<1e-6)return false;const k=r/d;p[0]=b.x+x*t+dx*k;p[1]=b.y+y*t+dy*k;p[2]=b.z+z*t+dz*k;return true;
  }
  function push(p){
    let hit=shell(p,back,'u',.86,1.56);
    // Cloth on cloth: the coat in the garden moves, so ask it where it is.
    if(robe){a.set(p[0],p[1],p[2]).applyMatrix4(inv.b);if(robe.outside(a,gap-.012)){a.applyMatrix4(body.matrixWorld);p[0]=a.x;p[1]=a.y;p[2]=a.z;hit=true}}
    else hit=shell(p,hem,'b',.33,1)||hit;
    for(const [s,e,w] of joints){hit=limb(p,s,e,.088+gap)||hit;hit=limb(p,e,w,.074+gap)||hit}
    {const dx=p[0]-crown.x,dy=p[1]-crown.y,dz=p[2]-crown.z,d=hypot(dx,dy,dz),r=.185+gap*.5;if(d<r&&d>1e-6){const k=r/d;p[0]=crown.x+dx*k;p[1]=crown.y+dy*k;p[2]=crown.z+dz*k;hit=true}}
    // The bag is a rounded box. Cloth lies on the flap instead of cutting it.
    a.set(p[0],p[1],p[2]).applyMatrix4(inv.s);const x=a.x/(.178+gap),y=(a.y+.115)/(.150+gap),z=(a.z-.01)/(.092+gap),d=x**4+y**4+z**4;
    if(d<1){const k=d**-.25;if(abs(z)>.55*max(abs(x),abs(y)))a.z=.01+(a.z-.01)*k;else{a.x*=k;a.y=(a.y+.115)*k-.115}a.applyMatrix4(satchel.matrixWorld);p[0]=a.x;p[1]=a.y;p[2]=a.z;hit=true}
    return hit;
  }
  return {read,push,set gap(v){gap=v},set robe(v){robe=v}};
}
