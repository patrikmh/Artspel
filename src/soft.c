// Compact offline triangle rasterizer for machines where WebGL is unavailable.
// Build with zig cc -target wasm32-freestanding -O3 -nostdlib -Wl,--no-entry -Wl,--export-dynamic
typedef unsigned int u32;
typedef unsigned char u8;
typedef struct {float x,y,z,u,v,r,g,b;} V;
#define EX __attribute__((visibility("default")))
#define MAXSIZE (1400*1000)
#define MINZ 0.075f
static V verts[350000];
static u32 image[MAXSIZE],raw[MAXSIZE];
static float depth[MAXSIZE];
static int W,H;
static float focal,rightX,rightZ,backX,backZ,eyeHeight;
static u32 *fibresMap;
static int fibresW,fibresH;
static float waterClose,shineX,shineZ;
// Giverny's four colour studies share one texture. Cache the active
// quadrants once, allowing mixed washes while the light is changing.
static u32 *studies[4];
static int studyCount,studySize;
static float pigmentWeight[4],wash,calm,spark,copper;
static inline float low(float a,float b){return a<b?a:b;}
static inline float high(float a,float b){return a>b?a:b;}
static inline float sat(float a){return low(1,high(a,0));}
static inline float absf(float a){return __builtin_fabsf(a);}
static inline float root(float a){return __builtin_sqrtf(a);}
static inline float frac(float a){return a-__builtin_floorf(a);}
static inline int toI(float x){return (int)low(high(0,x),255);}
static inline u32 pack(float r,float g,float b){return 0xff000000|(toI(b)<<16)|(toI(g)<<8)|toI(r);}
static inline float R(u32 x){return x&255;}
static inline float G(u32 x){return (x>>8)&255;}
static inline float B(u32 x){return (x>>16)&255;}
extern u8 __heap_base;
EX u32 base(void){return (u32)&__heap_base+32;}
EX u32 start(int width,int height,float f){
 W=width;H=height;focal=f;int n=W*H;if(n>MAXSIZE)return 0;
 for(int k=0;k<n;k++){image[k]=0xff29202a;depth[k]=0;}
 return (u32)image;
}
// Save the inverted scene before the land pass. Reuse the lens scratch
// buffer: by the time finish() needs it the pond has already been shaded.
EX void reflect(float cameraRightX,float cameraRightZ,float cameraBackX,float cameraBackZ,float cameraHeight){
 rightX=cameraRightX;rightZ=cameraRightZ;
 backX=cameraBackX;backZ=cameraBackZ;eyeHeight=cameraHeight;
 float x=backX-.37f,z=backZ+.54f,inv=1.f/root(.0001f+x*x+z*z);
 shineX=x*inv;shineZ=z*inv;
 int n=W*H;if(n>MAXSIZE)return;
 for(int i=0;i<n;i++){
   raw[i]=depth[i]>0?image[i]:0xff9f6e53u;
   image[i]=0xff29202au;depth[i]=0;
 }
}
// These channels encode the relief of the paint, not sRGB colour.
EX void fibres(u32 *data,int width,int height,float macro){
 fibresMap=width>0&&height>0?data:(u32*)0;
 fibresW=width;fibresH=height;waterClose=sat(macro);
}
EX void pondLight(u32 *atlas,int width,float dawn,float noon,float dusk){
 calm=dawn;spark=noon;copper=dusk;
 studyCount=0;studySize=width/2;
 if(!atlas||studySize<2)return;
 float weight[4]={1.f-dawn-noon-dusk,dawn,noon,dusk};
 wash=.33f+.09f*dawn+.095f*noon+.14f*dusk;
 for(int i=0;i<4;i++)if(weight[i]>.0001f){
   studies[studyCount]=atlas+studySize*((i&1)+(i>>1)*width);
   pigmentWeight[studyCount++]=weight[i];
 }
}
typedef struct {u32 *img;int w,h;float ru,rv,ou,ov,strength,fog;int type;} Style;
static inline V project(V a){
 float k=1/a.z;
 a.x=W*.5f+a.x*focal*k; a.y=H*.5f-a.y*focal*k;
 a.z=k;a.u*=k;a.v*=k;return a;
}
static inline V cut(V a,V b){
 float u=(MINZ-a.z)/(b.z-a.z);
 return (V){a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,MINZ,a.u+(b.u-a.u)*u,a.v+(b.v-a.v)*u,a.r+(b.r-a.r)*u,a.g+(b.g-a.g)*u,a.b+(b.b-a.b)*u};
}
static void fill(V a,V b,V c,Style *p){
 a=project(a);b=project(b);c=project(c);
 if(p->type==4){
   // Perspective-correct interpolation of the moving surface normal.
   a.r*=a.z;a.g*=a.z;a.b*=a.z;
   b.r*=b.z;b.g*=b.z;b.b*=b.z;
   c.r*=c.z;c.g*=c.z;c.b*=c.z;
 }
 float ax=a.x,ay=a.y,bx=b.x-ax,by=b.y-ay,cx=c.x-ax,cy=c.y-ay;
 float area=bx*cy-cx*by;
 if(absf(area)<.12f)return;
 float minx=high(0,low(ax,low(b.x,c.x))),maxx=low(W-.51f,high(ax,high(b.x,c.x)));
 float miny=high(0,low(ay,low(b.y,c.y))),maxy=low(H-.51f,high(ay,high(b.y,c.y)));
 if(minx>maxx||miny>maxy)return;
 float dz1=b.z-a.z,dz2=c.z-a.z,du1=b.u-a.u,du2=c.u-a.u,dv1=b.v-a.v,dv2=c.v-a.v;
 float dr1=b.r-a.r,dr2=c.r-a.r,dg1=b.g-a.g,dg2=c.g-a.g,db1=b.b-a.b,db2=c.b-a.b;
 float d1=cy/area,d2=-by/area,dy1=-cx/area,dy2=bx/area;
 int i0=(int)minx,i1=(int)maxx;
 for(int y=(int)miny;y<=maxy;y++){
   float yy=y+.5f-ay;
   // Intersection of three barycentric half-planes with this scan line.
   float left=i0,right=i1;
   float t1=dy1*yy+d1*(.5f-ax),t2=dy2*yy+d2*(.5f-ax);
   if(i1-i0>9){
    for(int k=0;k<3;k++){
      float d=k==0?d1:k==1?d2:-d1-d2,t=k==0?t1:k==1?t2:1.-t1-t2;
      if(d>0)left=high(left,-t/d-.01f);else if(d<0) right=low(right,-t/d+.01f);else if(t<0)right=-1;
    }
    if(left>right)continue;
   }
   for(int x=(int)left;x<=right;x++){
    float s=t1+x*d1,t=t2+x*d2;
    if(s<-.00001f||t<-.00001f||s+t>1.00001f)continue;
    int j=y*W+x;
    float z=a.z+dz1*s+dz2*t;
    if(p->type==3)z*=1.0001f;
    if(z<=depth[j])continue;
    float r=a.r+dr1*s+dr2*t,g=a.g+dg1*s+dg2*t,b0=a.b+db1*s+db2*t,alpha=p->strength;
    float slopeX=0,slopeZ=0,crest=0;
    float inkR=0,inkG=0,inkB=0;
    float ridgeX=0,ridgeZ=0,paint=0,fine=0;
    if(p->type==4){
      slopeX=r/z;slopeZ=g/z;crest=sat(b0/z);
      fine=sat((z-.064f)*5.8f)*(.58f+.42f*waterClose);
      r=g=b0=1;
    }
    if(p->img){
     float u=(a.u+du1*s+du2*t)/z,v=(a.v+dv1*s+dv2*t)/z;
     if(p->type==4&&studyCount){
       const float x0=sat(u)*(studySize-1.001f),y0=sat(1.f-v)*(studySize-1.001f);
       const int at=(int)x0+2*studySize*(int)y0;
       const float fx=frac(x0),fy=frac(y0);
       for(int i=0;i<studyCount;i++){
         const u32* row=studies[i]+at;
         const u32 a=row[0],b=row[1],c=row[2*studySize],d=row[2*studySize+1];
         const float top=pigmentWeight[i]*(1-fy),bottom=pigmentWeight[i]*fy;
         const float m=top*(1-fx),n=top*fx,o=bottom*(1-fx),h=bottom*fx;
         inkR+=m*R(a)+n*R(b)+o*R(c)+h*R(d);
         inkG+=m*G(a)+n*G(b)+o*G(c)+h*G(d);
         inkB+=m*B(a)+n*B(b)+o*B(c)+h*B(d);
       }
     }
     if(p->type==4&&fibresMap&&fine>0){
       int ix=low(fibresW-1,high(0,frac(u*10.f)*fibresW));
       int iy=low(fibresH-1,high(0,frac(v*12.f)*fibresH));
       u32 fibre=fibresMap[(fibresH-1-iy)*fibresW+ix];
       ridgeX=(R(fibre)-128)*(fine/128.f);
       ridgeZ=(G(fibre)-128)*(fine/128.f);
       paint=(B(fibre)-128)*(fine/128.f);
       u+=.00055f*ridgeX;v+=.00055f*ridgeZ;
     }
     u=frac(u*p->ru+p->ou);v=frac(v*p->rv+p->ov);
     float xxx=u*(p->w-1.001f),yyy=(1.f-v)*(p->h-1.001f);
     int nearest=(int)xxx+(int)yyy*p->w;
     u32 col=p->img[nearest];
     // In the garden a dappled crown contains mostly transparent texels.
     if((col>>24)==0 && p->type!=0)continue;
     if(p->type<0 && (col>>24)<100)continue;
     if((p->w>=512||z>.092f)&&p->w>=2&&p->h>=2){
       float du=frac(xxx),dv=frac(yyy),m=(1-du)*(1-dv),n=du*(1-dv),o=(1-du)*dv,p4=du*dv;
       u32 B1=p->img[nearest+1],C1=p->img[nearest+p->w],D1=p->img[nearest+p->w+1];
       r*=R(col)*m+R(B1)*n+R(C1)*o+R(D1)*p4;
       g*=G(col)*m+G(B1)*n+G(C1)*o+G(D1)*p4;
       b0*=B(col)*m+B(B1)*n+B(C1)*o+B(D1)*p4;
     }else{r*=R(col);g*=G(col);b0*=B(col);}
     alpha*=(col>>24)/255.f;
    }else{r*=255;g*=255;b0*=255;}
    if(p->fog>0){
     float k=low(.64,p->fog/z);k*=k;
     r+=(68-r)*k;g+=(91-g)*k;b0+=(139-b0)*k;
    }
    if(p->type==4){
      // Short horizontal dabs break the reflection without stretching
      // real leaves, feet or the bank. Clamp each axis before indexing.
      u32 hash=((x+(y>>2))/6u)*1664525u^(y/2u)*2891336453u;
      float dab=((int)((hash>>18)&255)/255.f-.5f)*(1.f-.54f*fine)+.32f*paint;
      float motion=1.f+(.26f*spark-.78f*calm+.12f*copper)*(1.f-crest);
      float fx=(rightX*slopeX+rightZ*slopeZ)*motion,fz=(backX*slopeX+backZ*slopeZ)*motion;
      float dx=(low(.21f,high(-.21f,fx))*.24f+.0032f*ridgeX)*H;
      float dy=(low(.21f,high(-.21f,fz))*.30f+.0019f*ridgeZ)*-H;
      int rx=low(W-1,high(0,x+.5f+dx+dab*(.014f*H+2.f)*(1.f-.5f*calm)));
      int ry=low(H-1,high(0,y+.5f+dy+dab*1.6f));
      int d=1+(int)((.011f+.009f*dab)*H*(1.f-.46f*fine)*(1.f-.70f*calm+.2f*copper));
      u32 sky=raw[ry*W+rx],lt=raw[ry*W+(int)high(0,rx-d)],rt=raw[ry*W+(int)low(W-1,rx+d)];
      float grazing=sat(1.f-eyeHeight*z);
      alpha=sat(alpha-.043f-.266f*grazing*grazing+dab*.07f-.177f*calm);
      float q=1-alpha,sheen=sat((fz+.38f*fx-.011f)*56.f);
      float gleam=crest*(.56f+.31f*dab)+sheen*sheen*(.073f+.084f*dab);
      r=r*alpha+q*(.62f*R(sky)+.15f*R(lt)+.23f*R(rt));
      g=g*alpha+q*(.62f*G(sky)+.15f*G(lt)+.23f*G(rt));
      b0=b0*alpha+q*(.62f*B(sky)+.15f*B(lt)+.23f*B(rt));
      if(studyCount){
        // Retain the dark silhouettes and the light of the old canvas
        // inside the glaze. Violet dawn gives a softer contrast.
        float tone=(.46f+.22f*calm)+(.26f*r+.61f*g+.13f*b0)*(.005f-.0018f*calm);
        r+=wash*(tone*inkR-r);g+=wash*(tone*inkG-g);b0+=wash*(tone*inkB-b0);
      }
      // Skimming light catches the side of each raised stroke. A slight
      // cool sheen on small undulations gives way to gold at breaking tips.
      float relief=1.f+low(.32f,high(-.29f,.119f*ridgeX-.105f*ridgeZ+.215f*paint));
      float light=sat((shineX*ridgeX+shineZ*ridgeZ-.12f)*1.55f);
      float shine=light*light*(3.f-2.f*light)*(23.f+24.f*dab+9.f*sheen)*(1.f-.76f*calm+.5f*spark);
      gleam=sat(gleam*(1.f-.61f*calm+.46f*spark)+spark*sheen*sheen*high(0,dab-.18f)*.7f);
      r=r*relief+shine;g=g*relief+(.93f-.3f*copper)*shine;b0=b0*relief+(.76f-.4f*copper+.17f*spark)*shine;
      r+=(253-r)*gleam;g+=(242-45*copper-g)*gleam;b0+=(216-29*crest-112*copper+28*spark-b0)*gleam;
      depth[j]=z;
    }else if(p->type>0){
     u32 o=image[j];float fade=p->type==2?1:1-alpha;
     r=R(o)*fade+r*alpha;g=G(o)*fade+g*alpha;b0=B(o)*fade+b0*alpha;
    }
    if(p->type<=0||alpha>.97f)depth[j]=z;
    image[j]=pack(r,g,b0);
   }
 }
}
EX void draw(float* matrix,float *xyz,float *uv,float *colors,u32 *indices,int count,int size,float cr,float cg,float cb,u32* tex,int tw,int th,float ru,float rv,float ou,float ov,float fog,int type,float opacity){
 if(count>350000)return;
 Style p={tex,tw,th,ru,rv,ou,ov,opacity,fog,type};
 float sx=(W*.5f)/focal,sy=(H*.5f)/focal;
 for(int i=0;i<count;i++){
  float x=xyz[3*i],y=xyz[3*i+1],z=xyz[3*i+2];
  V *q=verts+i;
  q->x=x*matrix[0]+y*matrix[4]+z*matrix[8]+matrix[12];
  q->y=x*matrix[1]+y*matrix[5]+z*matrix[9]+matrix[13];
  q->z=-x*matrix[2]-y*matrix[6]-z*matrix[10]-matrix[14];
  if(type==4){
    q->r=colors?colors[i*3]:0;q->g=colors?colors[i*3+1]:0;q->b=colors?colors[i*3+2]:0;
  }else{
    q->r=colors?colors[i*3]*cr:cr;q->g=colors?colors[i*3+1]*cg:cg;q->b=colors?colors[i*3+2]*cb:cb;
  }
  q->u=uv?uv[i*2]:0;q->v=uv?uv[i*2+1]:0;
 }
 for(int j=0;j<size-2;j+=3){
  V a=verts[indices?indices[j]:j],b=verts[indices?indices[j+1]:j+1],c=verts[indices?indices[j+2]:j+2];
  if(a.z<MINZ&&b.z<MINZ&&c.z<MINZ)continue;
  if((a.x>a.z*sx&&b.x>b.z*sx&&c.x>c.z*sx)||(a.x<-a.z*sx&&b.x<-b.z*sx&&c.x<-c.z*sx)||(a.y>a.z*sy&&b.y>b.z*sy&&c.y>c.z*sy)||(a.y<-a.z*sy&&b.y<-b.z*sy&&c.y<-c.z*sy))continue;
  if(a.z>=MINZ&&b.z>=MINZ&&c.z>=MINZ)fill(a,b,c,&p);
  else{
   V arr[3]={a,b,c},result[5];int n=0;
   for(int k=0;k<3;k++){V s=arr[k],e=arr[(k+1)%3];if(s.z>=MINZ)result[n++]=s;if((e.z<MINZ)!=(s.z<MINZ))result[n++]=cut(s,e);}
   if(n>=3)fill(result[0],result[1],result[2],&p);
   if(n>3)fill(result[0],result[2],result[3],&p);
  }
 }
}
EX void dot(float x,float y,float z,float radius,float red,float green,float blue,float strength){
 if(z<=.1)return;
 float sz=low(360,radius*focal/z),cx=x*focal/z+W*.5f,cy=H*.5f-y*focal/z;
 if(cx+sz<0||cy+sz<0||cx-sz>=W||cy-sz>=H)return;
 sz=high(sz,.86f);
 for(int i=high(0,cy-sz);i<low(H,cy+sz+1);i++)for(int j=high(0,cx-sz);j<low(W,cx+sz+1);j++){
   int u=i*W+j;if(depth[u]>1.f/(z-.27f))continue;
   float r=sat(1.f-root((cx-j)*(cx-j)+(cy-i)*(cy-i))/sz);
   u32 v=image[u];float k=r*r*r*strength;
   image[u]=pack(R(v)+k*red,G(v)+k*green,B(v)+k*blue);
 }
}


// Lower-cost version of the lens and oil treatments for the CPU rasterizer.
static inline float luminance(u32 c) {return (R(c)*.27f+G(c)*.62f+B(c)*.11f);}
// The same neighbours contribute to the contour, relief and coverage.
// Cache their luma once in the unused alpha byte of the opaque scratch copy.
static void finishGarden(int n,float morning,float noon,float dusk,float macro){
 for(int i=0;i<n;i++){
   u32 c=image[i];
   u32 l=(69*(c&255)+159*((c>>8)&255)+28*((c>>16)&255)+128)>>8;
   raw[i]=(c&0xffffff)|(l<<24);
 }
 u32 hash=33287;
 for(int y=2;y<H-2;y++)for(int x=2;x<W-2;x++){
  int i=y*W+x;
  u32 c=raw[i],up=raw[i-W],down=raw[i+W],left=raw[i-1],right=raw[i+1];
  float l=c>>24;
  float dx=(int)(right>>24)-(int)(left>>24),dy=(int)(down>>24)-(int)(up>>24);
  float edge=sat((absf(dx)+absf(dy)-9)*.009f);
  float r=R(c), g=G(c), b=B(c);
  hash=hash*1664525u+1013904223u;
  float grain=(int)(hash>>24)/255.f-.5f;
  // At arm's length the stroke resolves into individual bristles.
  // Gather the distant foliage into longer marks along the contour.
  u32 pat=((x+(y>>2))/5u)*1664525u ^ (y/3u)*2891336453u;
  int drift=(int)((pat>>17)%5)-2;
  int d=absf(dx)>absf(dy)*1.6f?W:absf(dy)>absf(dx)*1.6f?1:dx*dy<0?W+1:W-1;
  float detail=sat((depth[i]-.07f)*5.6f)*(.56f+.44f*macro);
  int step=detail>.49f?d:2*d;
  u32 a=raw[i-step],b0=raw[i+step],fleck=raw[i+drift*W+((pat>>11)&1)];
  float q=(.28f-.17f*edge)*(1.f-.65f*detail);
  float along=(.177f-.031f*edge)*(1.f-.37f*detail),m=1.f-q-2*along;
  r=m*r+along*(R(a)+R(b0))+q*R(fleck);
  g=m*g+along*(G(a)+G(b0))+q*G(fleck);
  b=m*b+along*(B(a)+B(b0))+q*B(fleck);
  // A one-pixel transition keeps high-contrast contours from breaking
  // into hard steps, without pulling colour across the neighbouring dabs.
  float cover=.077f*edge;
  // Sum separated byte lanes in integer registers before the blend.
  u32 rb=(up&0xff00ff)+(down&0xff00ff)+(left&0xff00ff)+(right&0xff00ff);
  u32 greens=(up&0xff00)+(down&0xff00)+(left&0xff00)+(right&0xff00);
  r+=cover*((rb&1023)-4*r);
  g+=cover*((greens>>8)-4*g);
  b+=cover*((rb>>16)-4*b);
  // A ridge has a lit lip and a shallow shadow on the opposite side.
  // Suppress the bevel at hard silhouettes to avoid bright outlines.
  float tooth=l-.25f*((left>>24)+(right>>24)+(up>>24)+(down>>24));
  float slope=.35f*dx+.52f*dy;
  float rim=(.17f+.17f*detail)*slope*(1.f-.97f*edge);
  float sharp=(.06f+.13f*detail)*tooth*sat(1.f-absf(tooth)*.014f);
  float body=sat((l-24.f)*.014f)*sat((254.f-l)*.025f);
  float fibre=(grain*6.f+drift*(1.55f-.65f*detail)+sharp+rim)*body;
  float glint=high(0,rim)*.35f*body;
  float warm=sat((l-113)/100);
  float haze=sat((.084f-depth[i])*13.5f);
  float chroma=.048f+.019f*detail;
  r+=chroma*(r-l)+fibre+glint+3+warm*10;
  g+=chroma*(g-l)+fibre+.93f*glint+4+warm*6;
  b+=chroma*(b-l)+fibre+.69f*glint+11-warm*7;
  // Backlit mist eats the middle distance at first light. In the clear
  // air at noon, keep the shadow blues and break the whites with lemon.
  float shade=(1-warm)*(1-warm),far=haze*haze*(3-2*haze);
  float veil=(.082f-.054f*noon+.036f*dusk)*far;
  float rose=sat((l-82)*.009f);
  float air=morning*(.042f+.486f*far);
  r+=morning*(14-.096f*r+18*rose)+noon*(.12f*r-18*shade+4*warm)+dusk*(.074f*r-12*shade+warm*38);
  g+=morning*(9-.048f*g+6*rose)+noon*(.097f*g-9*shade+3*warm)+dusk*(-.13f*g-8*shade+warm*5);
  b+=morning*(8-.056f*b-11*rose)+noon*(.01f*b+4*shade-21*warm)+dusk*(-.175f*b+17*shade-13*warm);
  r+=(216-r)*veil+(229+24*rose-r)*air;
  g+=(212-62*dusk-g)*veil+(204+12*rose-g)*air;
  b+=(242-45*dusk-b)*veil+(238-33*rose-b)*air;
  image[i]=pack(r,g,b);
 }
}
EX void finish(int valley,float focus,float morning,float noon,float dusk,float macro){
 int n=W*H;
 if(n>MAXSIZE)return;
 if(valley==2){finishGarden(n,morning,noon,dusk,sat(macro));return;}
 for(int i=0;i<n;i++)raw[i]=image[i];
 u32 hash=33287;
 for(int y=2;y<H-2;y++)for(int x=2;x<W-2;x++){
  int i=y*W+x;
  u32 c=raw[i],up=raw[i-W],down=raw[i+W],left=raw[i-1],right=raw[i+1];
  float l=luminance(c),dx=luminance(right)-luminance(left),dy=luminance(down)-luminance(up);
  float edge=sat((absf(dx)+absf(dy)-9)*.009f);
  float r=R(c), g=G(c), b=B(c);
  hash=hash*1664525u+1013904223u;
  float grain=(int)(hash>>24)/255.f-.5f;
  if(valley==3){
    float stroke=.13f*(4*l-luminance(up)-luminance(down)-luminance(right)-luminance(left));
    float line=sat((-stroke-1)*.06f)*sat((156-l)*.02f);
    float v=.23f*stroke+grain*5-9*line;
    g+=sat((l-151)/79)*4;
    r=r*.943f+l*.048f+v+5;g=g*.94f+l*.05f+v+4;b=b*.9f+l*.054f+v+1;
  }else if(valley==4){
    continue;
  }else if(valley==5){
    float t=.069f*edge;
    r=(r+t*(R(left)+R(right)+R(up)+R(down)-4*r))*1.018f;
    g=g+t*(G(left)+G(right)+G(up)+G(down)-4*g);
    b=b+t*(B(left)+B(right)+B(up)+B(down)-4*b);
  }else if(valley==1){
    // Filter the fine marks along the contour to retain the dark painted edges.
    float ax=absf(dx),ay=absf(dy);
    int d=ax>ay*2?W:ay>ax*2?1:dx*dy<0?W+1:W-1;
    u32 a=raw[i+d],v=raw[i-d],e=raw[i-2*d],f=raw[i+2*d];
    float relief=(.19f*(l-luminance(left))+.12f*(l-luminance(up)));
    // A trace of the bristle pattern remains in the twilight undertones.
    float blue=sat((b-r-12)*.024f);
    g+=4.5f*blue;
    b+=5.5f*blue;
    float ink=sat((luminance(up)+luminance(down)+luminance(left)+luminance(right)-4*l)*.002f);
    float k=(depth[i]>.008f?.19f:.12f)+.078f*edge;
    float light=1.046f+grain*.061f-.25f*ink;
    r=(r*(1-2*k)+k*(.74f*(R(a)+R(v))+.26f*(R(e)+R(f))))*light+relief-1;
    g=(g*(1-2*k)+k*(.74f*(G(a)+G(v))+.26f*(G(e)+G(f))))*light+relief-1;
    b=(b*(1-2*k)+k*(.74f*(B(a)+B(v))+.26f*(B(e)+B(f))))*light+relief+1;
    float gold=sat((r-b-7)*.03f)*sat((g-121)*.013f);
    r+=gold*17;g+=gold*11;
  }else{
    float x0=2.f*x/W-1.f,y0=2.f*y/H-1.f;
    float outer=sat((x0*x0*.79f+y0*y0*.78f-.089f)*1.44f);
    float coc=sat((absf(depth[i]*focus-1.f)-.13f)*1.42f);
    float k=.014f+.054f*edge;
    r+=k*(R(up)+R(down)+R(left)+R(right)-4*r);
    g+=k*(G(up)+G(down)+G(left)+G(right)-4*g);
    b+=k*(B(up)+B(down)+B(left)+B(right)-4*b);
    // Keep near objects and the painting at the centre of the frame crisp.
    float mix=coc*(.28f+.50f*outer);
    int radius=coc*(1.f+outer*1.95f)+.72f;
    if(radius>0 && x>=radius && x<W-radius && y>=radius && y<H-radius){
       float rr=0,gg=0,bb=0,sum=0;
       for(int a=-1;a<=1;a++)for(int e=-1;e<=1;e++) {
         int index=i+(a*W+e)*radius;
         float k=1.f+sat((luminance(raw[index])-161)*.012f);
         if(depth[index]>depth[i]+.05f)k*=.08f;
         rr+=k*R(raw[index]);gg+=k*G(raw[index]);bb+=k*B(raw[index]);sum+=k;
       }
       r+=(rr/sum-r)*mix;g+=(gg/sum-g)*mix;b+=(bb/sum-b)*mix;
    }
    float warm=sat((l-106)*.0085f);
    float fog=sat((.066f-depth[i])*10);
    float cool=sat((96-l)/72);
    float dust=grain*3+fog*4;
    float amber=warm*warm;
    float curve=1-.094f*outer;
    r=((r-87)*1.11f+84+warm*8+amber*6+dust)*curve;
    g=((g-90)*1.082f+89+warm*5+dust)*curve;
    b=((b-90)*1.057f+89+cool*11+dust-amber*11)*curve;
  }
  image[i]=pack(r,g,b);
 }
}
