// How the lamps of the town reach a surface: one by one, or looked up in what
// was worked out beforehand.
export const lightGLSL=`
#ifdef FIELD
// The light that was worked out beforehand (bake.js): how much goes through
// this spot in red, green and blue, and where most of each comes from.
precision highp sampler3D;
uniform sampler3D uFr,uFg,uFb;uniform vec4 uFbox;uniform float uFtop,uFoff,uDim;
void cityLight(vec3 P,vec3 N,vec3 V,float ro,float wrap,int many,inout vec3 D,inout vec3 S){
  vec3 q=P+N*vec3(1.,.3,1.)*uFoff,u=vec3((q.xz-uFbox.xy)*uFbox.zw,sqrt(clamp(q.y/uFtop,0.,1.)));
  vec4 r=texture(uFr,u),g=texture(uFg,u),b=texture(uFb,u);vec3 Z=(vec3(r.x,g.x,b.x)+1e-6)*uDim;mat3 M=mat3(r.yzw,g.yzw,b.yzw);
  {float t=max(Z.r,max(Z.g,Z.b));if(t>5.){t=(5.+(t-5.)/(1.+(t-5.)*.20))/t;Z*=t;M=mat3(M[0]*t,M[1]*t,M[2]*t);}}
  vec3 m=(sqrt(vec3(dot(M[0],M[0]),dot(M[1],M[1]),dot(M[2],M[2])))+1e-6)*uDim,k=min(m/Z,vec3(1.)),c=(N*M)*uDim/m;
  D+=Z*(k*clamp((c+wrap)/((1.+wrap)*(1.+wrap)),0.,1.)+(1.-k)*.22);
  vec3 d=M*vec3(.3,.55,.15);float l=length(d)+1e-6;vec3 L=d/l;float nl=dot(N,L);
  if(nl>0.){float far_=1.-min(1.,l*uDim/dot(Z,vec3(.3,.55,.15))),a=max(ro*ro,.012)+.30*far_,a2=a*a;vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),q2=nh*nh*(a2-1.)+1.,lh=max(dot(L,H),.1);S+=m*nl*min(a2/(3.1416*q2*q2),900.)*.25/(lh*lh*(ro+.5));}
}
// The few lamps close by, one at a time: for a highlight, and for the shape of a face.
uniform vec4 uNearA[10],uNearB[10],uNearAt;
void nearLight(vec3 P,vec3 N,vec3 V,float ro,float wrap,inout vec3 D,inout vec3 S){
  float a=max(ro*ro,.0016),a2=a*a,w=1./((1.+wrap)*(1.+wrap));
  for(int i=0;i<10;i++){vec4 A=uNearA[i],B=uNearB[i];if(B.r+B.g+B.b<=0.)continue;vec3 L=A.xyz-P;float d2=dot(L,L),r2=d2/(A.w*A.w);if(r2>1.)continue;L*=inversesqrt(d2);float win=1.-r2*r2,e=win*win/(d2+.25);if(B.w>.5)e*=.10+.90*smoothstep(-.25,.62,L.y);
    float nl=dot(N,L);vec3 E=B.rgb*e*uDim;D+=E*clamp((nl+wrap)*w,0.,1.);if(nl>0.){vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),q2=nh*nh*(a2-1.)+1.,lh=max(dot(L,H),.1);S+=E*nl*min(a2/(3.1416*q2*q2),900.)*.25/(lh*lh*(ro+.5));}}
}
#else
uniform sampler2D uLights;uniform highp usampler2D uGrid;uniform vec4 uBox;uniform ivec2 uCells;uniform float uDim,uTick;
void cityLight(vec3 P,vec3 N,vec3 V,float ro,float wrap,int many,inout vec3 D,inout vec3 S){
  // The town is lit in squares of five metres. Where two of them meet, the one
  // runs into the other, in a grain as fine as the film's that never stands still.
  vec2 g2=vec2(fract(52.9829189*fract(dot(gl_FragCoord.xy+uTick*5.588238,vec2(.06711056,.00583715)))),fract(52.9829189*fract(dot(gl_FragCoord.yx+uTick*3.317,vec2(.06711056,.00583715)))));
  ivec2 c=ivec2(floor((P.xz+(g2-.5)*1.9-uBox.xy)*uBox.z));
  if(c.x<0||c.y<0||c.x>=uCells.x||c.y>=uCells.y)return;
  float a=max(ro*ro,.0016),a2=a*a,nv=max(dot(N,V),.04);
  for(int k=0;k<many;k++){
    uvec4 q=texelFetch(uGrid,ivec2(c.x*3+k,c.y),0);
    for(int j=0;j<4;j++){
      uint i=q[j];if(i==65535u)return;
      ivec2 t=ivec2(int(i&255u)*2,int(i>>8));
      vec4 A=texelFetch(uLights,t,0),B=texelFetch(uLights,t+ivec2(1,0),0);
      vec3 L=A.xyz-P;float d2=dot(L,L),r2=d2/(A.w*A.w);if(r2>1.)continue;
      float d=sqrt(d2);L/=d;float win=1.-r2*r2;
      float e=win*win/(d2+.12);
      if(B.w>.5&&B.w<1.5)e*=.10+.90*smoothstep(-.25,.62,L.y);
      float nl=dot(N,L),lam=clamp((nl+wrap)/((1.+wrap)*(1.+wrap)),0.,1.);
      vec3 E=B.rgb*e*uDim;D+=E*lam;
      if(nl>0.&&B.w<1.5){vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),q2=nh*nh*(a2-1.)+1.;S+=E*nl*min(a2/(3.1416*q2*q2),900.)*.25/(max(dot(L,H),.1)*max(dot(L,H),.1)*(ro+.5));}
    }
  }
}
#endif
`;
