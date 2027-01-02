// The eye that walks behind him. It hangs on springs that never overshoot: it
// starts after him and arrives after him, it does not bob, it does not lean,
// and a wall behind it is felt a good while before it is touched.
const {min,max,abs,sin,cos,exp,atan2}=Math,wrap=a=>atan2(sin(a),cos(a));
const spring=(s,k,v,to,w,dt)=>{const e=exp(-w*dt),d=s[k]-to,t=(s[v]+w*d)*dt;s[k]=to+(d+t)*e;s[v]=(s[v]-w*t)*e};
export function makeFollow({gap}){
  const s={x:0,vx:0,y:0,vy:0,z:0,vz:0,yaw:0,vyaw:0,pitch:0,vpitch:0,arm:3,varm:0,side:0,vside:0,free:9,hold:0,pal:0,vpal:0};
  // How far back one can stand in that direction. Three looks, so that a corner is noticed before it is there.
  const room=(x,z,yaw,most)=>{let r=most;for(const a of [0,.20,-.20]){const dx=-sin(yaw+a),dz=cos(yaw+a);let d=.55;for(;d<r;d+=.15)if(gap(x+dx*d,z+dz*d)<(a?.16:.30))break;r=min(r,a?d+.35:d)}return r};
  return {s,
    // x y z: where he stands. yaw pitch: where the thumb wants to look.
    tick(p,{tall,hand=false,cut=false,pal=0},dt,E,A){
      // With company it makes room for both of them: a little to that side, and half a step further back.
      if(cut)s.pal=pal;else spring(s,'pal','vpal',pal,1.6,dt);const long=(tall?3.30:2.85)+(tall?.55:.2)*abs(s.pal),aside=tall?(1-abs(s.pal))*.22+.46*s.pal:.44;
      if(cut){Object.assign(s,{x:p.x,y:p.y,z:p.z,yaw:p.yaw,pitch:p.pitch,vx:0,vy:0,vz:0,vyaw:0,vpitch:0,varm:0,vside:0,side:aside});s.free=room(p.x+cos(p.yaw)*aside,p.z+sin(p.yaw)*aside,p.yaw,long);s.arm=s.free;s.hold=0}
      else{
        spring(s,'x','vx',p.x,11,dt);spring(s,'z','vz',p.z,11,dt);spring(s,'y','vy',p.y,5,dt);s.yaw+=Math.round((p.yaw-s.yaw)/(2*Math.PI))*2*Math.PI;spring(s,'yaw','vyaw',s.yaw+wrap(p.yaw-s.yaw),hand?22:9,dt);spring(s,'pitch','vpitch',p.pitch,hand?22:7,dt);
      }
      const cy=cos(s.yaw),sy=sin(s.yaw);if(!cut){const q=room(s.x+cy*s.side,s.z+sy*s.side,s.yaw,long);if(q<s.free-.02){s.free=q;s.hold=.5}else if((s.hold-=dt)<0)s.free=min(q,s.free+dt*1.1);spring(s,'arm','varm',s.free,s.free<s.arm?9:3,dt);if(s.arm>q+.12)s.arm=q+.12;spring(s,'side','vside',gap(s.x+cy*aside,s.z+sy*aside)<.24?0:aside,3,dt)}
      const hx=s.x+cy*s.side,hz=s.z+sy*s.side,cp=cos(s.pitch),sp=sin(s.pitch),up=1.50+.10*max(0,1-s.arm/2);
      E.set(hx-sy*s.arm*cp,s.y+max(.24,up+.10+sp*s.arm),hz+cy*s.arm*cp);A.set(hx+sy*4,s.y+up-sp*4-.14,hz-cy*4);return s.arm;
    }};
}

