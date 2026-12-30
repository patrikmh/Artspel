const {sin,cos,min,max,abs,PI,asin,acos,atan2,hypot,sqrt}=Math;const sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
// Joint angles that put a wrist on a point, measured from the shoulder. splay
// is how far out the elbow is allowed to go.
export function reachTo(x,y,z,side,splay=.12,upper=.27,lower=.24){
  const d=min(upper+lower-.004,max(.13,hypot(x,y,z))),f=d/(hypot(x,y,z)||1);x*=f;y*=f;z*=f;
  const bend=PI-acos(max(-1,min(1,(upper*upper+lower*lower-d*d)/(2*upper*lower)))),A=upper+lower*cos(bend),B=lower*sin(bend);
  const straight=1-sat(B/.14),sz0=mix(side*splay,asin(max(-.98,min(.98,x/max(.05,abs(A)))))*Math.sign(A||1),straight),need=sqrt(max(0,(x/.95)**2-B*B)),a0=A*sin(sz0),a=abs(a0)<need?need*Math.sign(x)*Math.sign(A||1)*Math.sign(A||1):a0,b=sqrt(max(0,A*A-a*a))*Math.sign(A||1),sz=Math.atan2(a*Math.sign(A||1),b*Math.sign(A||1)),R=hypot(a,B)||1e-4;
  const sy=asin(max(-.985,min(.985,x/R)))-atan2(a,B),Z=R*cos(sy+atan2(a,B)),now=atan2(Z,-b),to=atan2(z,y);
  let sx=to-now;while(sx>1.9)sx-=2*PI;while(sx<-4.38)sx+=2*PI;
  return [sx,sy,sz,-bend];
}
// The same arm, forwards: where the wrist ends up. For the tests.
export function wristAt([sx,sy,sz,ex],upper=.27,lower=.24){
  const v=[0,-upper-lower*cos(ex),-lower*sin(ex)],a=[-v[1]*sin(sz),v[1]*cos(sz),v[2]],b=[a[0]*cos(sy)+a[2]*sin(sy),a[1],-a[0]*sin(sy)+a[2]*cos(sy)];
  return [b[0],b[1]*cos(sx)-b[2]*sin(sx),b[1]*sin(sx)+b[2]*cos(sx)];
}
