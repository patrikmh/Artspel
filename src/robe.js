import * as T from 'three';
// The skirt of the coat as cloth. A coarse net hangs from the hips, remembers
// the cut it was sewn to, is pushed about by the thighs and has weight enough
// to swing on after them. The tailored surface with its pleats, welts and
// stitches is then drawn through the net.
const {min,max,sqrt,sin,cos,atan2,exp,floor,ceil,abs,hypot,PI}=Math;
const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
const cols=24,heights=[1.004,.925,.84,.75,.655,.555,.455,.355],rows=heights.length,free=2;
// How stubbornly each row keeps to the cut, and how soon it forgets a push.
const hold=[0,0,27,18,13.2,10.6,9.1,8.4],still=[0,0,.60,.46,.37,.31,.28,.27];
// In the garden it is worn open, with more room for the legs.
const flare=[0,.005,.02,.045,.07,.09,.105,.115];

export class Robe{
  // cut(y): half width, half depth and centre of the bell at that height.
  constructor(cut){
    this.cut=cut;const n=rows*cols;
    this.p=new Float64Array(3*n);this.q=new Float64Array(3*n);this.goal=new Float64Array(3*n);this.from=new Float64Array(3*n);this.now=new Float64Array(3*n);this.last=new Float64Array(3*n);
    this.net=new Float32Array(3*n);this.normal=new Float32Array(3*n);this.rest=new Float32Array(3*n);this.ready=false;
    // plain: as it was sewn. rest: as it hangs on somebody who is going somewhere.
    this.plain=new Float32Array(3*n);
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const i=3*(r*cols+c),s=this.sewn(c/cols*2*PI-PI,heights[r]),z=cut(heights[r])[2];this.plain.set(s,i);
      this.rest.set([s[0]*(1+flare[r]),s[1],z+(s[2]-z)*(1+flare[r])],i);
    }
    const at=(r,c)=>r*cols+(c%cols+cols)%cols,links=this.links=[],d=(a,b)=>hypot(this.rest[3*a]-this.rest[3*b],this.rest[3*a+1]-this.rest[3*b+1],this.rest[3*a+2]-this.rest[3*b+2]);
    // [from, to, length, pull, push, share]: wool hardly stretches, but it folds.
    const tie=(a,b,pull,push,slack=1)=>{const A=a<free*cols,B=b<free*cols;if(A&&B)return;links.push([3*a,3*b,d(a,b)*slack,pull,push,A?0:B?1:.5])};
    for(let r=1;r<rows;r++)for(let c=0;c<cols;c++){
      tie(at(r-1,c),at(r,c),.9,.30);
      tie(at(r,c),at(r,c+1),.5,.10,1+.045*r);
      tie(at(r-1,c),at(r,c+1),.10,.05);tie(at(r-1,c+1),at(r,c),.10,.05);
      tie(at(r,c),at(r,c+2),.02,.07);if(r>1)tie(at(r-2,c),at(r,c),.10,.10);
    }
  }
  sewn(a,y){const [w,d,z]=this.cut(y);return [sin(a)*w,y,z+cos(a)*d]}
  // Every vertex of the finished garment finds its place in the net.
  fit(base){
    const n=base.length/3,F=this.fine={n,at:new Uint8Array(16*n),w:new Float32Array(16*n),near:new Uint8Array(4*n),by:new Float32Array(4*n),out:new Float32Array(n),down:new Float32Array(n)};
    const four=u=>{const f=u-floor(u),f2=f*f,f3=f2*f;return [-.5*f3+f2-.5*f,1.5*f3-2.5*f2+1,-1.5*f3+2*f2+.5*f,.5*f3-.5*f2]};
    for(let i=0;i<n;i++){
      const x=base[3*i],y=base[3*i+1],z=base[3*i+2],[w,d,c]=this.cut(y),a=atan2(x/w,(z-c)/d);
      const u=(a+PI)/(2*PI)*cols;let r=0;while(r<rows-2&&y<heights[r+1])r++;
      const v=r+(heights[r]-y)/(heights[r]-heights[r+1]),c0=floor(u),U=four(u),V=v>rows-1?null:four(v);
      for(let j=0;j<4;j++)for(let k=0;k<4;k++){
        const q=4*j+k;let row,weight;
        if(V){row=r-1+j;weight=V[j];
          // The neighbour beyond the edge is the mirror of the one inside it.
          if(row<0||row>=rows){const e=row<0?0:rows-1,g=row<0?1:rows-2;for(const [rr,ww] of [[e,2*weight],[g,-weight]]){const o=(rr-(r-1));F.w[16*i+4*o+k]+=ww*U[k]}F.at[16*i+q]=e*cols+((c0-1+k)%cols+cols)%cols;continue}
        }else{row=rows-2+min(1,j);weight=j===0?-(v-rows+1):j===1?1+(v-rows+1):0}
        F.at[16*i+q]=row*cols+((c0-1+k)%cols+cols)%cols;F.w[16*i+q]+=weight*U[k];
      }
      // The direction outwards changes slowly. Its four nearest knots will do.
      const r0=min(rows-2,floor(min(v,rows-1))),f=sat(v-r0),e=u-c0;
      for(let k=0;k<4;k++){F.near[4*i+k]=(r0+(k>>1))*cols+((c0+(k&1))%cols+cols)%cols;F.by[4*i+k]=(k>>1?f:1-f)*(k&1?e:1-e)}
      // What is left over is pleat, along the normal, and the wave of the hem.
      let X=0,Y=0,Z=0;for(let k=16*i;k<16*i+16;k++){const j=3*F.at[k],g=F.w[k];X+=g*this.plain[j];Y+=g*this.plain[j+1];Z+=g*this.plain[j+2]}
      const nx=sin(a)/w,nz=cos(a)/d,l=hypot(nx,nz);F.out[i]=((x-X)*nx+(z-Z)*nz)/l;F.down[i]=y-Y;
    }
    return this;
  }
  carry(m){const a=new T.Vector3();for(const b of [this.p,this.q,this.from,this.last])for(let i=0;i<b.length;i+=3){a.set(b[i],b[i+1],b[i+2]).applyMatrix4(m);b[i]=a.x;b[i+1]=a.y;b[i+2]=a.z}}
  // goal: where the cut would hang; balls: [x,y,z,radius] along the legs.
  advance(dt,balls,air){
    const {p,q,goal,from,now}=this;
    if(!this.ready){for(const b of [p,q,from,this.last])b.set(goal);this.balls=balls.slice();this.ready=true}
    if(dt>1e-5){
      const n=min(7,max(1,ceil(dt*96))),h=min(1/40,dt/n);
      if(this.balls.length!==balls.length)this.balls=balls.slice();
      for(let k=1;k<=n;k++){
        const u=k/n;for(let i=0;i<now.length;i++)now[i]=from[i]+(goal[i]-from[i])*u;
        for(let i=0;i<balls.length;i++)B[i]=this.balls[i]+(balls[i]-this.balls[i])*u;
        this.step(h,B,balls.length,air);
      }
    }
    from.set(goal);this.balls=balls.slice();
  }
  step(h,balls,count,air){
    const {p,q,now,links,last}=this,top=3*free*cols,hh=h*h,pace=h/(this.h||h);this.h=h;
    for(let i=0;i<top;i++){q[i]=p[i];p[i]=now[i]}
    for(let r=free;r<rows;r++){
      const k=hold[r]*hold[r]*hh,keep=exp(-2*still[r]*hold[r]*h),drag=.9+.25*(r-free),low=(r-free+1)/(rows-free);
      for(let c=0;c<cols;c++){
        const i=3*(r*cols+c);air(p[i],p[i+1],p[i+2],low,W);
        for(let a=0;a<3;a++){
          const v=(p[i+a]-q[i+a])*pace;q[i+a]=p[i+a];
          // Damped against the hips it hangs from, not against the landscape.
          const g=now[i+a]-last[i+a];
          W[3+a]=g+(v-g)*keep+(last[i+a]-p[i+a])*k+(W[a]-v/h)*drag*hh;
        }
        p[i]+=W[3];p[i+1]+=W[4];p[i+2]+=W[5];
      }
    }
    for(let it=0;it<4;it++){
      for(const [a,b,l,pull,push,w] of links){
        const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],d=sqrt(x*x+y*y+z*z)||1e-9,g=(d-l)/d*(d>l?pull:push),ga=g*w,gb=g*(1-w);
        p[a]+=x*ga;p[a+1]+=y*ga;p[a+2]+=z*ga;p[b]-=x*gb;p[b+1]-=y*gb;p[b+2]-=z*gb;
      }
      if(it&1)this.touch(balls,count);
    }
    last.set(now);
  }
  // Whatever is inside pushes straight out from the middle, so that a quick
  // knee can never come out on the wrong side of the cloth.
  touch(balls,count){
    const {p,q,now}=this;
    for(let r=free;r<rows;r++){
      let ax=0,az=0;for(let c=0;c<cols;c++){ax+=now[3*(r*cols+c)];az+=now[3*(r*cols+c)+2]}ax/=cols;az/=cols;
      for(let c=0;c<cols;c++){
        const i=3*(r*cols+c),dx=p[i]-ax,dz=p[i+2]-az,len=sqrt(dx*dx+dz*dz)||1e-6,ux=dx/len,uz=dz/len;let out=max(len,.10);
        for(let s=0;s<count;s+=4){
          const dy=p[i+1]-balls[s+1],rr=balls[s+3]*balls[s+3]-dy*dy;if(rr<=0)continue;
          const cx=balls[s]-ax,cz=balls[s+2]-az,along=ux*cx+uz*cz,side=rr-(cx*cx+cz*cz-along*along);if(side<=0)continue;
          const t=along+sqrt(side);if(t>out)out=t;
        }
        if(out>len){
          // Wool on wool: it catches and lets go slowly.
          const x=ax+ux*out,z=az+uz*out;p[i]=x;p[i+2]=z;for(const a of [0,1,2])q[i+a]+=(p[i+a]-q[i+a])*.12;
        }
      }
    }
  }
  // Push a point of something else out of the cloth, in the coat's own frame.
  outside(a,gap){
    const {ring,wide}=this;if(!ring||a.y>ring[1]||a.y<ring[3*(rows-1)+1])return false;
    let r=0;while(r<rows-2&&a.y<ring[3*(r+1)+1])r++;
    const f=sat((ring[3*r+1]-a.y)/(ring[3*r+1]-ring[3*r+4]||1)),x0=mix(ring[3*r],ring[3*r+3],f),z0=mix(ring[3*r+2],ring[3*r+5],f);
    const dx=a.x-x0,dz=a.z-z0,d=sqrt(dx*dx+dz*dz)||1e-6,u=(atan2(dx,dz)+PI)/(2*PI)*cols,c=floor(u)%cols,e=(c+1)%cols,g=u-floor(u);
    const far=mix(mix(wide[r*cols+c],wide[r*cols+e],g),mix(wide[(r+1)*cols+c],wide[(r+1)*cols+e],g),f)+gap;
    if(d>=far)return false;
    a.x=x0+dx/d*far;a.z=z0+dz/d*far;return true;
  }
  // Draw the garment through the net. to: from the world to the coat.
  drape(to,positions){
    const {p,net,normal,fine:F}=this,e=to.elements,n=rows*cols;
    for(let i=0;i<3*n;i+=3){const x=p[i],y=p[i+1],z=p[i+2];net[i]=e[0]*x+e[4]*y+e[8]*z+e[12];net[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];net[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14]}
    const ring=this.ring??=new Float32Array(3*rows),wide=this.wide??=new Float32Array(n);ring.fill(0);
    for(let r=0;r<rows;r++){
      for(let c=0;c<cols;c++)for(let k=0;k<3;k++)ring[3*r+k]+=net[3*(r*cols+c)+k]/cols;
      for(let c=0;c<cols;c++)wide[r*cols+c]=hypot(net[3*(r*cols+c)]-ring[3*r],net[3*(r*cols+c)+2]-ring[3*r+2]);
    }
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const i=3*(r*cols+c),a=3*(r*cols+(c+1)%cols),b=3*(r*cols+(c+cols-1)%cols),d=r<rows-1?i+3*cols:i,u=r?i-3*cols:i;
      const tx=net[a]-net[b],ty=net[a+1]-net[b+1],tz=net[a+2]-net[b+2],dx=net[u]-net[d],dy=net[u+1]-net[d+1],dz=net[u+2]-net[d+2];
      const x=dz*ty-dy*tz,y=dx*tz-dz*tx,z=dy*tx-dx*ty;const l=1/(hypot(x,y,z)||1);normal[i]=x*l;normal[i+1]=y*l;normal[i+2]=z*l;
    }
    const {at,w,near,by,out,down}=F;
    for(let i=0;i<F.n;i++){
      let x=0,y=0,z=0,a=0,b=0,c=0;
      for(let k=16*i,e=k+16;k<e;k++){const g=w[k],j=3*at[k];x+=g*net[j];y+=g*net[j+1];z+=g*net[j+2]}
      for(let k=4*i,e=k+4;k<e;k++){const g=by[k],j=3*near[k];a+=g*normal[j];b+=g*normal[j+1];c+=g*normal[j+2]}
      const l=out[i]/(sqrt(a*a+b*b+c*c)||1),j=3*i;
      positions[j]=x+a*l;positions[j+1]=y+b*l+down[i];positions[j+2]=z+c*l;
    }
  }
}
const W=new Float64Array(6),B=new Float64Array(160);
export const robeRows={rows,cols,heights};
