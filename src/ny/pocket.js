import {lightGLSL} from './light.js';
import {noiseGLSL} from './noise.js';
// The same city for a card that lives in a pocket. Chance is looked up, light
// was worked out beforehand, and each kind of surface has a program of its own
// that never throws a spot away, so that what is hidden is never painted.
const head=`
precision highp float;precision highp int;precision highp sampler2DArray;
in vec3 vP,vN;in vec2 vUv;in vec4 vCol;flat in vec4 vDat;
out vec4 pc_fragColor;
uniform sampler2DArray uStone,uRelief;
uniform vec3 uEye,uSky,uGlow,uHaze;uniform float uTime,uFog,uEnvOn,uOwn,uParty,uDry,uShut,uSnow;uniform vec3 uDance;
${noiseGLSL}
const float SC[18]=float[18](1.7,1.7,1.7,2.4,2.4,1.6,1.6,3.,3.,2.6,2.,1.4,.55,2.4,1.1,1.8,.9,1.2);
float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float hash1(float n){return fract(sin(n*91.3458)*47453.5453);}
vec3 warm(float s){return mix(vec3(1.,.60,.26),vec3(1.,.80,.52),s);}
`;
const env=`uniform samplerCube uEnv;
vec3 env(vec3 r,float ro){return uEnvOn>.5?textureLod(uEnv,r,ro*5.5).rgb:mix(uGlow,uSky,smoothstep(-.05,.75,r.y));}
`;
const rooms=`uniform sampler2D uShow,uShowD,uHome,uHomeD;
vec3 unfilm(vec3 t){return t/max(vec3(1.02)-t,vec3(.035));}
vec2 lensed(vec2 P,float z,vec2 eye,float dist,vec4 box){return ((eye+(P-eye)*(dist/(dist+z)))-box.xy)/(box.zw-box.xy);}
vec3 indoors(sampler2D C,sampler2D D,vec2 cell,vec2 grid,vec2 P,vec3 d,vec4 box,vec4 walls,vec2 eye,float dist,float deep,int steps,float flat_,float blend,vec2 gx,vec2 gy){
  vec2 k=d.xy/max(d.z,.06);k=vec2(1.25*tanh(k.x/1.25),.42*tanh(k.y/.42));
  float zx=k.x>0.?(walls.z-P.x)/max(k.x,1e-4):(walls.x-P.x)/min(k.x,-1e-4),zy=k.y>0.?(walls.w-P.y)/max(k.y,1e-4):(walls.y-P.y)/min(k.y,-1e-4),end=clamp(min(zx,zy),.02,deep),z0=0.,z1=end;
  if(steps>0){bool hit=false;for(int i=1;i<=steps;i++){float t=float(i)/float(steps),z=end*t*(.35+.65*t);vec2 a=clamp(lensed(P+k*z,z,eye,dist,box),.004,.996);a=vec2(cell.x+a.x,grid.y-1.-cell.y+a.y)/grid;float s=textureLod(D,a,0.).r;s*=s*deep;if(s<z){z1=z;hit=true;break;}z0=z;}
    if(hit)for(int i=0;i<4;i++){float z=(z0+z1)*.5;vec2 a=clamp(lensed(P+k*z,z,eye,dist,box),.004,.996);a=vec2(cell.x+a.x,grid.y-1.-cell.y+a.y)/grid;float s=textureLod(D,a,0.).r;s*=s*deep;if(s<z)z1=z;else z0=z;}}
  z1=mix(z1,min(end,flat_),blend);
  vec2 u=lensed(P+k*z1,z1,eye,dist,box);float edge=smoothstep(-.02,.02,min(min(u.x,1.-u.x),min(u.y,1.-u.y))+.02);vec2 a=clamp(u,.006,.994);a=vec2(cell.x+a.x,grid.y-1.-cell.y+a.y)/grid;
  return unfilm(textureGrad(C,a,gx/grid,gy/grid).rgb)*mix(.25,1.,edge);
}
// Beads that sit on the pane, and a few that have run.
vec2 beads(vec2 q,float near,out float m){
  m=0.;if(near<=0.)return vec2(0.);vec2 g=q*vec2(30.,26.),c=floor(g),e=fract(g)-.5,n=vec2(0.);float h=hash(c),r=(.14+.24*h)*step(.60,hash(c+4.1));e-=(vec2(hash(c+2.),hash(c+9.))-.5)*.5;float l=length(e);if(l<r){float k=l/max(r,1e-3);n=e/max(r,1e-3)*k;m=1.-k*k*.6;}
  float x=q.x*7.,d=floor(x),h2=hash(vec2(d,3.)),w=abs(fract(x)-.5-.18*sin(q.y*5.+h2*30.)-.08*sin(q.y*17.+h2*9.)),t=step(.80,h2)*smoothstep(.055,.0,w)*smoothstep(.0,.2,q.y-h2*.7);n.x+=t*sign(fract(x)-.5)*.6;m=max(m,t*.7);return n*near;
}
`;
const frame=`
  vec3 N=normalize(vN),V=uEye-vP;float far=length(V);V/=far;
#ifdef DOUBLE
  if(!gl_FrontFacing)N=-N;
#endif
  float m=vDat.x,seed=vDat.y;bool stands=abs(N.y)<.75;vec3 T=stands?normalize(vec3(N.z,0.,-N.x)):vec3(1.,0.,0.),B=stands?cross(N,T):vec3(0.,0.,-1.);vec2 uv=vUv;
`;
// ——— Windows, shops, and what is written between them ———
export const panes=head+`uniform sampler2D uSigns;
`+lightGLSL+env+rooms+`void main(){${frame}
  if(m>22.5&&m<24.5){vec4 s=texture(uSigns,uv);if(s.a<.35)discard;vec3 alb=s.rgb*vCol.rgb*2.*(.7+.5*vnoise(vP.xz*3.+vP.y*4.)),emit=vec3(0.),D=vec3(0.),S=vec3(0.);if(m>23.5){emit=s.rgb*vDat.z*.05;alb*=.3;}cityLight(vP,N,V,.5,0.,1,D,S);vec3 amb=mix(uGlow*.55,uSky*.8+uGlow*.35,N.y*.5+.5);pc_fragColor=vec4(mix(alb*(D*.318+amb)*mix(.7,1.,vCol.a)+emit+S*.012,uHaze,1.-exp(-far*uFog)),uOwn);return;}
  if(m<22.5){
    vec2 size=vec2(vDat.z,mod(vDat.w,128.))/40.;vec3 d=normalize(vec3(-dot(V,T),-V.y,dot(V,N)));float id=seed,wet_=0.;
    float h=hash1(id),hb=hash1(id+3.3),hc=hash1(id+7.7),he=hash1(id+12.1),lit=(step(.54,h)*(.30+1.1*hc*hc)+uParty*step(h,.54)*(.25+.6*hc))*(1.-uShut);if(uDance.x>.01){float on=step(.60,hash1(id*1.7+uDance.y*3.31));lit=lit*(1.-.40*uDance.x)+uDance.x*on*(.45+1.15*uDance.z)*(1.-uShut);}
    vec2 drops=beads(uv+seed*.37,smoothstep(5.,2.,far)*(1.-uDry),wet_);vec3 dd=normalize(d+vec3(drops*.55,0.));
    float side=he<.5?-1.:1.;vec2 P=vec2((uv.x-size.x*.5+(hash1(id+4.7)-.5)*max(0.,3.0-size.x)*.6)*side,uv.y+mix(.78,.42,step(2.2,size.y))),px=vec2(dFdx(uv.x)*side,dFdx(uv.y))/vec2(3.4,2.9),py=vec2(dFdy(uv.x)*side,dFdy(uv.y))/vec2(3.4,2.9);P=clamp(P,vec2(-1.66,.02),vec2(1.66,2.86));float k16=floor(hash1(id+21.3)*15.999);
    vec3 room=indoors(uHome,uHomeD,vec2(mod(k16,4.),floor(k16*.25)),vec2(4.),P,vec3(dd.x*side,dd.yz),vec4(-1.7,0.,1.7,2.9),vec4(-1.69,.01,1.69,2.89),vec2(0.,1.45),2.3,3.6,far<12.?6:0,3.6,smoothstep(8.,11.5,far),px*.8,py*.8)*(lit*1.15+.012);
    room*=hc>.86?vec3(.80,1.05,.86):hc<.10?vec3(1.15,.80,.66):vec3(1.05,.98,.88);
    float drawn=size.y*(hb<.34?.0:hb<.86?.14+.46*hc:1.),edge_=uv.y-(size.y-drawn),blind=smoothstep(-.004,.004,edge_)*step(.01,drawn);
    vec3 cloth_=hash1(id+2.2)>.80?vec3(.34,.50,.30):hash1(id+2.2)<.2?vec3(.86,.70,.46):vec3(.96,.88,.70);vec2 gw=(uv-size*vec2(.35+.3*hc,.62))/size*1.5;float glow_=exp(-dot(gw,gw));
    vec3 shade=warm(hc)*lit*cloth_*(.10+.42*glow_)+vec3(.012,.011,.010);shade*=1.-.45*smoothstep(.030,.012,edge_)-.25*smoothstep(.02,.0,abs(edge_-.045));room=mix(room,shade,blind*.97);
    float gather=.5+.5*sin(uv.x*52.+2.*sin(uv.x*17.+id)+.6*sin(uv.y*2.+id)),lx=min(uv.x,size.x-uv.x)/size.x,lace=smoothstep(.40,.24,lx+.03*sin(uv.y*2.6+id)-.05*uv.y/size.y)*step(.50,hc);
    room=mix(room,(warm(hc)*lit*.16+.010)*vec3(1.,.96,.88)*(.45+.65*gather),lace*(.55+.30*gather)*(1.-blind));
    float mist=smoothstep(.34,.0,min(uv.y,mod(uv.y+size.y*.48,size.y))+.25*lx+.10*vnoise(uv*9.+id))*step(.3,he);room=mix(room,warm(hc)*lit*.10+vec3(.012),mist*.55);
    vec2 e=min(uv,size-uv);float mid=abs(uv.y-size.y*.52),bars=min(min(e.x,e.y),mid+.012);if(vDat.w>127.){vec2 g=abs(fract(vec2(uv.x/size.x*3.,uv.y/size.y*4.)+.5)-.5)*vec2(size.x/3.,size.y/4.);bars=min(bars,min(g.x,g.y)+.034);}
    float fw=max(fwidth(bars),.0008),fr_=1.-smoothstep(.0465-fw*.6,.0465+fw*.6,bars);room*=mix(.45,1.,smoothstep(.045,.085,bars));
    float fres=.045+.955*pow(clamp(1.-dot(N,V),0.,1.),5.);vec3 D=vec3(0.),S=vec3(0.),gn=normalize(N+(T*drops.x+B*drops.y)*.7+(T*sin(uv.y*1.7+id)+B*sin(uv.x*2.1+id*2.))*.010);cityLight(vP,gn,V,.12,0.,1,D,S);
    vec3 refl=env(reflect(-V,gn),.06)*fres+S*fres*(.7+wet_*2.);float line=smoothstep(.030,.040,bars)-smoothstep(.040,.0465,bars);
    vec3 col=mix(room*(1.-fres)+refl,vCol.rgb*(.80+.35*line)*(D*.32+uGlow*.5*vCol.a)+vCol.rgb*warm(hc)*lit*.012,fr_);pc_fragColor=vec4(mix(col,uHaze,1.-exp(-far*uFog)),uOwn);
  }else{
    vec2 size=vDat.zw/40.;vec3 d=normalize(vec3(-dot(V,T),-V.y,dot(V,N)));float open=step(seed,199.5),id=mod(seed,20.);
    float parts=max(1.,floor(size.x/3.5+.5)),w=size.x/parts,lx=(fract(uv.x/w)-.5)*w,wet_=0.;vec2 drops=beads(uv+seed*.13,smoothstep(5.,2.,far)*(1.-uDry),wet_);vec3 dd=normalize(d+vec3(drops*.5,0.));
    vec2 P=vec2(lx,uv.y*min(1.,2.4/size.y)),gx=vec2(dFdx(uv.x),dFdx(uv.y))/vec2(4.,2.7),gy=vec2(dFdy(uv.x),dFdy(uv.y))/vec2(4.,2.7);
    vec3 room=indoors(uShow,uShowD,vec2(mod(id,4.),floor(id*.25)),vec2(4.,5.),P,dd,vec4(-2.,-.18,2.,2.52),vec4(-2.05,-.1,2.05,2.5),vec2(0.,1.05),3.4,3.4,far<14.?9:0,.62,smoothstep(9.,13.5,far),gx*.8,gy*.8);
    room*=mix(.045,.48,open)*(1.-uShut*.94);
    float fres=.045+.955*pow(clamp(1.-dot(N,V),0.,1.),5.);vec3 D=vec3(0.),S=vec3(0.),gn=normalize(N+(T*drops.x+B*drops.y)*.7+(T*sin(uv.y*1.3)+B*sin(uv.x*1.1))*.006);cityLight(vP,gn,V,.11,0.,1,D,S);
    float mist=smoothstep(.30,.0,uv.y+.16*vnoise(uv*vec2(5.,2.)+seed))*open;room=mix(room,vec3(.20,.165,.115)*open,mist*.45);
    vec3 col=room*(1.-fres)+env(reflect(-V,gn),.04)*fres+S*fres*(.6+wet_*2.);
    vec2 e=min(vec2(min(uv.x,size.x-uv.x),abs(lx)*-1.+w*.5+step(parts,1.5)),min(uv.y,size.y-uv.y));float b_=min(e.x,e.y),fw=max(fwidth(b_),.0008),fr_=1.-smoothstep(.032-fw*.6,.032+fw*.6,b_);col=mix(col*mix(.55,1.,smoothstep(.03,.07,b_)),vCol.rgb*(D*.3+uGlow*.4)+S*.03,fr_);
    pc_fragColor=vec4(mix(col,uHaze,1.-exp(-far*uFog)),uOwn);
  }
}`;
const flatRooms=`uniform sampler2D uShow;
vec3 unfilm(vec3 t){return t/max(vec3(1.02)-t,vec3(.035));}
`;
// ——— Everything that is built ———
export const walls=head+`uniform sampler2D uSigns;
`+lightGLSL+env+flatRooms+`void main(){${frame}
  vec3 alb=vec3(.5),emit=vec3(0.),n=N;float ro=.8,f0=.04,ao=vCol.a,metal=0.,wrap=0.,wet=0.;
#ifdef SIGNS
  {vec4 s=texture(uSigns,uv);if(s.a<.35)discard;alb=s.rgb*vCol.rgb*2.;ro=.55;wet=.3;alb*=.7+.5*vnoise(vP.xz*3.+vP.y*4.);if(m>23.5){emit=s.rgb*vDat.z*.05;alb*=.3;}}
#else
  if(m<17.5){
    int L=int(m+.5);vec3 q=vec3(uv/SC[L],float(L));vec4 r=texture(uRelief,q);alb=texture(uStone,q).rgb;if(L<2)alb=mix(vec3(dot(alb,vec3(.3,.59,.11))),alb,.84);vec2 g=r.xy*2.-1.;
    float big=vnoise(uv*.23+seed*7.)*.6+vnoise(uv*.9+seed*3.)*.4;alb*=.72+.56*big;
    if(N.y<.5&&L<5){float run=smoothstep(.50,.86,vnoise(vec2(uv.x*3.1+seed*3.,uv.y*.21+seed)))*vnoise(vec2(uv.x*13.,uv.y*.6)),soot=smoothstep(2.4,.1,vP.y)*.35+run*.42;alb*=1.-soot*(1.-uDry*.6);}
    wet=smoothstep(.42,.8,vnoise(vec2(uv.x*1.7+seed,uv.y*.16)))*.55+smoothstep(1.7,.05,vP.y)*.6;if(N.y>.7)wet=1.;wet*=1.-uDry;
    float soft=1.-.65*smoothstep(14.,60.,far);n=normalize(N+(T*g.x+B*g.y)*1.12*soft);ro=r.z;ao*=.45+.55*smoothstep(.18,.72,r.a);alb*=vCol.rgb*2.;if(L==5)f0=.05;
    if(L==17){float ch=smoothstep(.645,.56,r.a);alb=mix(alb,vec3(.115,.052,.026)*(.6+.8*vnoise(uv*90.)),ch*.85);n=normalize(mix(n,N,ch*.6));ao=mix(ao,1.,ch);ro=mix(ro,.8,ch);}
    if(L==14)alb=mix(alb,vec3(.120,.112,.095)*(.6+2.4*dot(alb,vec3(.33))),.45);
    alb*=mix(1.,.62,wet);ro=mix(ro,ro*.45+.06,wet*.85);
  }else if(m<21.5){emit=vCol.rgb*vDat.z*.16*(.72+.5*max(dot(N,V),0.));alb=vec3(.7);ro=.2;}
  else if(m<22.5){
    float k=max(dot(N,V),0.),bad=step(.94,hash1(seed)),buzz=1.-bad*step(.93,hash(vec2(floor(uTime*17.),seed)))*.9;
    emit=mix(vCol.rgb,vec3(1.),.55*k*k*k)*vDat.z*.15*(.35+.95*k)*buzz*vCol.a;alb=vec3(.1);ro=.15;
  }else if(m<24.5){
    // What was painted on a gable, seen from far away: the picture and brick.
    vec4 s=texture(uSigns,uv);alb=mix(vec3(.10,.065,.05),s.rgb*vCol.rgb*2.,smoothstep(.2,.5,s.a));ro=.6;if(m>23.5)emit=s.rgb*vDat.z*.05*s.a;
  }else if(m<25.5){
    // A shop in the next street: its picture, without going in.
    vec2 size=vDat.zw/40.;float open=step(seed,199.5),id=mod(seed,20.),parts=max(1.,floor(size.x/3.5+.5)),w=size.x/parts;vec2 a=vec2(clamp(fract(uv.x/w),.02,.98),clamp(uv.y/max(size.y,.1),.03,.97));a=(vec2(mod(id,4.),4.-floor(id*.25))+a)/vec2(4.,5.);
    emit=unfilm(textureGrad(uShow,a,dFdx(uv)/vec2(16.,13.5),dFdy(uv)/vec2(16.,13.5)).rgb)*mix(.045,.66,open)*(1.-uShut*.94);alb=vec3(.02);ro=.2;
  }else if(m<26.5){alb=vCol.rgb;metal=1.;f0=.46;ro=.13+.06*vnoise(uv*5.);alb*=.80+.20*vnoise(uv*3.+7.);}
  else if(m<27.5){
    alb=vCol.rgb*(.92+.16*vnoise(vP.xz*2.+vP.y*3.));ro=.115;f0=.045;wet=1.;float dust=smoothstep(.75,.25,vP.y)*.55;alb=mix(alb,vec3(.055,.050,.045),dust*(.5+.5*vnoise(vP.xz*7.+vP.y*9.)));ro=mix(ro,.42,dust);
    if(uDry<.5&&far<5.&&N.y>-.25){float near=smoothstep(5.,2.,far);vec3 g=vP*44.;vec2 w=N.y>.6?g.xz:vec2(dot(g,T),g.y*.7),c=floor(w),f=fract(w)-.5;float h=hash(c),r=.12+.26*h;vec2 e=f-(vec2(hash(c+7.7),hash(c+2.1))-.5)*.42;float dl=length(e);if(h>.78&&dl<r){float k=dl/r;n=normalize(n+(T*e.x+B*e.y)/r*.48*near);emit+=(uGlow*.35+uSky*.4)*(1.-k*k)*near*.35;}}
  }else if(m<28.5){alb=vCol.rgb;ro=.82;wrap=.1;}
  else if(m<29.5){alb=vCol.rgb;ro=.30;}
  else if(m<30.5){
    int L=int(vDat.w);vec2 mt=vUv*vec2(2.2,3.2);alb=texture(uStone,vec3(mt/SC[L],float(L))).rgb*vCol.rgb*2.;alb*=.72+.56*(vnoise(mt*.23+seed*7.)*.6+vnoise(mt*.9+seed*3.)*.4);vec2 c=floor(vUv),f=fract(vUv)-vec2(.5,.53),b=vec2(.24,.29);float fw=max(fwidth(vUv.x),fwidth(vUv.y))*.7+.004,w=smoothstep(fw,-fw,max(abs(f.x)-b.x,abs(f.y)-b.y));
    float id=mod(seed+c.y*37.+c.x*11.,256.),h=hash1(id),hb=hash1(id+3.3),hc=hash1(id+7.7),lit=step(.54,h)*(.30+1.1*hc*hc)+uParty*step(h,.54)*(.25+.6*hc);if(uDance.x>.01){float on=step(.60,hash1(id*1.7+uDance.y*3.31));lit=lit*(1.-.40*uDance.x)+uDance.x*on*(.45+1.15*uDance.z);}
    if(w>.002){vec2 q=f/b*.5+.5;float drawn=hb<.34?0.:hb<.86?.14/1.8+.46*hc:1.,bl=smoothstep(-.02,.02,q.y-1.+drawn)*step(.01,drawn);vec2 t=(q-vec2(.35+.3*hc,.62))*1.5;float bright=exp(-dot(t,t));
      vec3 cl=hash1(id+2.2)>.80?vec3(.34,.50,.30):hash1(id+2.2)<.2?vec3(.86,.70,.46):vec3(.96,.88,.70),room=warm(hc)*(hc>.86?vec3(.80,1.05,.86):hc<.10?vec3(1.15,.80,.66):vec3(1.))*(.055+.30*exp(-dot(t,t)*2.2)*(.4+hash1(id+21.3)))*lit*1.15,in_=mix(room,warm(hc)*lit*cl*(.10+.42*bright),bl*.97);
      float bar=smoothstep(.05,.02,abs(q.y-.52));in_*=1.-.8*bar;float fr=.05+.95*pow(clamp(1.-dot(N,V),0.,1.),5.);emit=(in_+env(reflect(-V,N),.2)*fr)*w;alb*=1.-w;}
    float top_=smoothstep(.05,.03,abs(f.y-b.y-.035))*smoothstep(.31,.29,abs(f.x)),sill=smoothstep(.05,.03,abs(f.y+b.y+.035))*smoothstep(.31,.29,abs(f.x));alb=mix(alb,vec3(.33,.31,.28),max(sill*.7,top_*.45));
  }else if(m<31.5){alb=vCol.rgb;ro=.6;wrap=.4;}
  else if(m<32.5){vec4 s=texture(uSigns,uv);alb=s.rgb;ro=.5;}
  else if(m>33.5&&m<34.5){
    // The glass of a car: the backs of the seats, a wheel, the street beyond.
    float g=floor(vDat.z/40.+.01),s=mod(vDat.z,40.)>5.?-1.:1.;vec3 d=normalize(vec3(-dot(V,T),-dot(V,B),max(dot(V,N),.04)));vec2 k=d.xy/d.z,a=uv+k*.42,b=uv+k*.95,o=uv+k*(g<1.5?1.42:2.1);float dark=0.,edge=.03;
    if(g<1.5){for(int i=0;i<2;i++){vec2 q=i==0?a:b;q.x*=s;vec2 f=abs(q-vec2(-.24,1.02))-vec2(.07,.26),r=abs(q-vec2(-1.10,1.00))-vec2(.09,.27);dark=max(dark,smoothstep(edge,-edge*.3,min(max(f.x,f.y),max(r.x,r.y))-.02));}}
    else{vec2 q=g<2.5?uv+k*.95:uv+k*.55;float x=abs(q.x)-.33;dark=smoothstep(edge,-edge*.3,max(abs(x)-.27,q.y-1.27)-.02);if(g<2.5){vec2 w=uv+k*.36-vec2(.33,1.08);float l=abs(length(w*vec2(1.,1.15))-.185);dark=max(dark,smoothstep(.016,.006,l));}}
    float open_=smoothstep(1.06,1.13,o.y)*smoothstep(1.56,1.49,o.y)*(g<1.5?smoothstep(.62,.55,o.x*s)*smoothstep(-1.42,-1.34,o.x*s)*(.35+.65*smoothstep(.0,.05,abs(o.x*s+.28))):smoothstep(.60,.52,abs(o.x)));
    vec3 inn=vCol.rgb*(uGlow*.5+uSky*.3);emit=mix(inn,env(-V,.30)*vec3(.62,.66,.62),open_*(1.-dark));emit=mix(emit,inn*.35,dark*.9);alb=vec3(0.);ro=.07;f0=.05;wet=1.;
  }else if(m>34.5){
    vec2 q=vUv;n=normalize(N+T*sin(q.x*190.)*.35+B*sin(q.y*60.)*.05);ro=.09;f0=.06;if(vDat.z>1.5){alb=vec3(.10);vec3 rf=env(reflect(-V,normalize(mix(n,-T*q.x*7.-B*q.y*7.+N,.5))),.18);emit=rf*.55+vec3(.9,.8,.6)*.018*smoothstep(.03,.0,length(q));}else{alb=vCol.rgb*.5;emit=vCol.rgb*.055;}wet=.5;
  }else{float g=vnoise(vec2(vUv.x*5.,vUv.y*64.)+seed)*.6+vnoise(vec2(vUv.x*13.,vUv.y*210.))*.4;alb=vCol.rgb*mix(1.,.40+1.2*g,vDat.z/255.);ro=.11;f0=.05;}
#endif
  if(uSnow>.002&&uDry<.5&&N.y>.5){float g=vnoise(vP.xz*.55+4.)*.44+vnoise(vP.xz*3.1)*.30+vnoise(vP.xz*17.)*.26,t=1.06-uSnow*1.16,white=smoothstep(.58,.90,N.y)*smoothstep(t,t+.16,g),fine=vnoise(vP.xz*46.)*.6+vnoise(vP.xz*110.)*.4;alb=mix(alb,vec3(.66,.70,.77)*(.86+.22*fine),white);ro=mix(ro,.62,white);f0=mix(f0,.03,white);metal*=1.-white;emit*=1.-white*.9;n=normalize(mix(n,N+vec3(fine-.5,0.,fine-.5)*.2,white));wrap=mix(wrap,.35,white);}
  {vec3 a=dFdx(n),b=dFdy(n);float q=ro*ro;ro=sqrt(sqrt(q*q+min(.16,.30*(dot(a,a)+dot(b,b)))));}
  vec3 D=vec3(0.),S=vec3(0.);cityLight(vP,n,V,ro,wrap,1,D,S);
  // What is polished shows where the lamps really are.
  if(ro<.34&&far<30.){vec3 d=vec3(0.),q=vec3(0.);nearLight(vP,n,V,ro,wrap,d,q);S=mix(S,q,smoothstep(30.,18.,far));}
  vec3 amb=mix(uGlow*.55,uSky*.8+uGlow*.35,n.y*.5+.5)*ao;float nv=max(dot(n,V),0.),fr=f0+(1.-f0)*pow(max(1.-nv,0.),5.)*(1.-ro*.85);
  vec3 col=alb*(1.-metal)*(D*.318*mix(.55,1.,ao)+amb)+emit,tintS=mix(vec3(1.),alb,metal),rf=env(reflect(-V,n),ro);
  col+=(S*(metal>.5?1.:.55)+rf*(metal>.5?1.:mix(.30,1.,wet))*mix(1.-ro,1.,metal)*ao)*mix(vec3(fr),tintS*f0,metal);
  pc_fragColor=vec4(mix(col,uHaze,1.-exp(-far*uFog*(1.+1.6*exp(-max(vP.y,0.)*.22)))),uOwn);
}`;
// ——— The wet street ———
// It looks up its light on a sheet of its own. What stands on it hangs upside
// down in it: clean in the puddles, drawn out long on the asphalt. And where
// somebody puts a foot in the water, the rings run out from there.
export const RINGS=10;
export const ground=head+`
uniform sampler2D uMirror,uStreak,uGutter,uGroundA,uGroundB;uniform vec4 uGut,uGbox,uRings[${RINGS}];uniform vec2 uScreen;uniform float uMirrorOn,uPuddle,uDim;uniform vec4 uNearA[10],uNearB[10];
void main(){vec3 N=normalize(vN),V=uEye-vP;float far=length(V);V/=far;float m=vDat.x,seed=vDat.y;bool flat_=N.y>.75;vec2 w=vP.xz,uv=vUv;
  vec3 T=flat_?vec3(1.,0.,0.):normalize(vec3(N.z,0.,-N.x)),B=flat_?vec3(0.,0.,-1.):cross(N,T);
  bool road=m>8.5;int L=m<17.5?int(m+.5):9;if(m>17.5)uv=vec2(w.x,-w.y);
  vec3 q=vec3(uv/SC[L],float(L));vec4 r=texture(uRelief,q);vec3 alb=texture(uStone,q).rgb;vec2 g=r.xy*2.-1.;float hgt=r.a,ro=r.z,by=smoothstep(12.,2.5,far);
  // The stones in the asphalt are no bigger than a fingernail: seen from where one stands, the same picture once more, much smaller.
  if(L==9){vec3 q2=vec3(uv/SC[9]*4.3+.37,9.);vec4 r2=texture(uRelief,q2);g=g*mix(.85,.20,by)+(r2.xy*2.-1.)*.72;if(by>0.)alb=mix(alb,texture(uStone,q2).rgb*1.02,.70*by);hgt=mix(hgt,r2.a,by);}
  float big=vnoise(uv*.23+seed*7.)*.6+vnoise(uv*.9+seed*3.)*.4;alb*=.72+.56*big;
  if(m<17.5)alb*=vCol.rgb*2.;
  else{// Paint, worn by wheels: in the hollows of the asphalt it holds, on the stones it is gone.
    vec2 sz=vDat.zw*vec2(.01,.1),e2=min(vUv,sz-vUv);float ed=min(e2.x,e2.y),fw=fwidth(ed)+.004,wear=vnoise(w*5.)*.45+vnoise(w*21.)*.35+vnoise(w*.6)*.4+(hgt-.5)*.9,cover=smoothstep(0.,fw*1.6+.010,ed+.012*(vnoise(w*40.)-.5))*smoothstep(.40,.62,wear)*.86;alb=mix(alb,vCol.rgb*(.50+.18*vnoise(w*3.)),cover);ro=mix(ro,.42,cover);g*=mix(1.,.45,cover);}
  float deep=smoothstep(.18,.72,hgt);
  if(L==9){
    // Where Consolidated Edison has been: cuts filled in later, darker, edged with tar.
    vec2 k=vec2(w.x+.17*w.y,w.y-.17*w.x),c=floor(k/7.),p=k-c*7.;float h=hash(c+5.);vec2 a=vec2(1.2+2.*hash(c+1.),1.2+2.4*hash(c+2.)),b=a+vec2(.7+1.1*hash(c+3.),1.+2.6*hash(c+4.)),e=min(p-a,b-p)+.03*(vnoise(w*9.)-.5);float inn=min(e.x,e.y),has=step(.60,h),fw=fwidth(inn)+.004,cut_=smoothstep(-fw,fw,inn)*has,tar=(1.-smoothstep(.018,.034+fw,abs(inn)))*has;alb=mix(alb,alb*vec3(.60,.60,.63),cut_);alb=mix(alb,vec3(.012),tar*.8);ro=mix(ro,.30,tar*.7);
    float line_=abs(vnoise(w*.31+.25*vnoise(w*2.3)+40.)-.5),old=smoothstep(.48,.60,vnoise(w*.05+9.));tar=(1.-smoothstep(.003,.0075+fw*.2,line_))*old;alb=mix(alb,vec3(.013),tar*.75);ro=mix(ro,.32,tar*.6);
  }else if(!road)alb*=1.-.30*smoothstep(.62,.80,vnoise(w*.9+11.))*vnoise(w*4.);
  vec3 n=normalize(N+(T*g.x+B*g.y)*1.05*(1.-.72*smoothstep(10.,46.,far)));
  // Water stands where the ground is low: along the kerb and in old ruts.
  float low=vnoise(w*.11+3.)*.55+vnoise(w*.37)*.30+vnoise(w*1.3)*.15,gutter=road?1.-texture(uGutter,(w-uGut.xy)*uGut.zw).r:0.,rag=.022*(vnoise(w*2.9)-.5)+.012*(vnoise(w*9.)-.5);
  float pool=flat_?smoothstep(.470,.335,low+rag-gutter*.17-uPuddle*.10):0.,film=clamp(.34+.55*smoothstep(.66,.40,low)+pool,0.,1.),above=smoothstep(.0,.35,hgt-pool*.95+.18);pool*=1.-above*.35;
  vec2 rp=vec2(0.);float wash=0.;
  if(far<22.&&pool+film>.3){
    // A drop falls from a cornice now and then.
    {vec2 k=w*.9,c=floor(k),f=fract(k)-.5;float h=hash(c),t=fract(uTime*(.22+.2*h)+h*7.);vec2 e=f-(vec2(hash(c+2.),hash(c+5.))-.5)*.5;float l=length(e),q=sin((l-t*.42)*78.)*smoothstep(.05,.0,abs(l-t*.42))*(1.-t)*step(.72,h);rp+=e/max(l,.01)*q*pool;}
    for(int i=0;i<${RINGS};i++){vec4 k=uRings[i];if(k.w<=0.)continue;vec2 e=w-k.xy;float l=length(e),R=.10+k.z*.62;if(l>R+.12)continue;float a=k.w*exp(-k.z*2.6),q=sin((l-R)*62.)*smoothstep(.13,.0,abs(l-R))+.55*sin((l-R*.62)*84.)*smoothstep(.07,.0,abs(l-R*.62));rp+=e/max(l,.01)*q*a*1.5*mix(.10,1.,pool);wash+=a*smoothstep(.05,.0,abs(l-R))*pool;}
    rp*=smoothstep(22.,6.,far);
  }
  film=max(film,min(1.,wash));
  alb*=mix(.80,.42,film);ro=mix(ro*.62,.055,pool);n=normalize(mix(n,N,pool*.96));n=normalize(n+vec3(rp.x,0.,rp.y)*.20+vec3(vnoise(w*2.+uTime*.35)-.5,0.,vnoise(w*2.+7.-uTime*.3)-.5)*.014*pool);
  float white=0.;if(uSnow>.002){float f=vnoise(w*.55+4.)*.44+vnoise(w*3.1)*.30+vnoise(w*17.)*.26,t=1.06-uSnow*1.16+((road?.16:0.)+pool*.30)*(1.-uSnow*.6);white=smoothstep(.58,.90,N.y)*smoothstep(t,t+.16,f);float fine=vnoise(w*46.)*.6+vnoise(w*110.)*.4;alb=mix(alb,vec3(.66,.70,.77)*(.86+.22*fine),white);ro=mix(ro,.62,white);n=normalize(mix(n,N+vec3(fine-.5,0.,vnoise(w.yx*61.)-.5)*.30*smoothstep(16.,3.,far),white));film*=1.-white;pool*=1.-white;}
  {vec3 a=dFdx(n),b=dFdy(n);float k=ro*ro;ro=sqrt(sqrt(k*k+min(.16,.30*(dot(a,a)+dot(b,b)))));}
  vec2 s0=(w-uGbox.xy)*uGbox.zw;vec4 A=texture(uGroundA,s0),K=texture(uGroundB,s0);vec3 Ld=K.xyz/max(length(K.xyz),1e-5);float up=max(Ld.y,.12),nl=max(dot(n,Ld),0.);
  // The sheet knows the light on a level spot. A slope turns towards it or away.
  vec3 D=A.rgb*uDim*clamp(nl/up,0.,2.2),amb=mix(uGlow*.55,uSky*.8+uGlow*.35,n.y*.5+.5)*mix(.25,1.,A.a);
  // The lamps close by glitter in every wet stone between here and there.
  vec3 S=vec3(0.);{float a=max(ro*ro,.003),a2=a*a;for(int i=0;i<10;i++){vec4 P=uNearA[i],C=uNearB[i];if(C.r+C.g+C.b<=0.)continue;vec3 l=P.xyz-vP;float d2=dot(l,l),r2=d2/(P.w*P.w*1.6);if(r2>1.)continue;l*=inversesqrt(d2);float win=1.-r2*r2,e=win*win/(d2+.25),q=dot(n,l);if(C.w>.5)e*=.10+.90*smoothstep(-.25,.62,l.y);if(q<=0.)continue;vec3 H=normalize(l+V);float nh=max(dot(n,H),0.),k=nh*nh*(a2-1.)+1.,lh=max(dot(l,H),.1);S+=C.rgb*(e*q*min(a2/(3.1416*k*k),400.)*.25/(lh*lh*(ro+.5)));}S*=uDim*A.a;}
  vec3 col=alb*(D*.318+amb)*mix(.72,1.,deep);float nv=max(dot(n,V),0.);
  if(uMirrorOn>.5&&flat_){
    vec2 s=gl_FragCoord.xy/uScreen;s.x=1.-s.x;s+=(n.xz-N.xz)*vec2(.10,.24)*mix(1.,.55,pool);s=clamp(s,vec2(.002),vec2(.998));
    vec3 a=mix(texture(uStreak,s).rgb,min(textureLod(uMirror,s,.4).rgb,vec3(14.)),pool*pool);
    float fg=.028+.972*pow(clamp(1.-dot(N,V),0.,1.),4.2);col=col*(1.-fg*film)+a*fg*mix(.70*film,1.,pool)*mix(.35,1.,A.a)+S*(mix(.35,.10,pool)*fg*.8+.006*film);
  }else{float fr=.04+.96*pow(max(1.-nv,0.),5.)*(1.-ro*.85);col+=(S*.5+mix(uGlow,uSky,.5)*film)*fr;}
  pc_fragColor=vec4(mix(col,uHaze,1.-exp(-far*uFog*(1.+1.6*exp(-max(vP.y,0.)*.22)))),uOwn);
}`;
