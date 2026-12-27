// Compact offline triangle rasterizer for machines where WebGL is unavailable.
// Build with zig cc -target wasm32-freestanding -O3 -nostdlib -Wl,--no-entry -Wl,--export-dynamic
typedef unsigned int u32;
typedef unsigned char u8;
typedef struct {float x,y,z,u,v,r,g,b;} V;
#define EX __attribute__((visibility("default")))
#define MAXSIZE (1400*1000)
#define MINZ 0.075f
static V verts[350000];
static u32 image[MAXSIZE];
static float depth[MAXSIZE];
static int W,H;
static float focal;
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
    if(p->img){
     float u=(a.u+du1*s+du2*t)/z,v=(a.v+dv1*s+dv2*t)/z;
     u=frac(u*p->ru+p->ou);v=frac(v*p->rv+p->ov);
     float xxx=u*(p->w-1.001f),yyy=(1.f-v)*(p->h-1.001f);
     int nearest=(int)xxx+(int)yyy*p->w;
     u32 col=p->img[nearest];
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
    if(p->type>0){
     u32 o=image[j];float fade=p->type==2?1:1-alpha;
     r=R(o)*fade+r*alpha;g=G(o)*fade+g*alpha;b0=B(o)*fade+b0*alpha;
    }
    if(!p->type||alpha>.97f)depth[j]=z;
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
  q->r=colors?colors[i*3]*cr:cr;q->g=colors?colors[i*3+1]*cg:cg;q->b=colors?colors[i*3+2]*cb:cb;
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
static u32 raw[MAXSIZE];
static inline float luminance(u32 c) {return (R(c)*.27f+G(c)*.62f+B(c)*.11f);}
EX void finish(int valley,float focus){
 int n=W*H;
 if(n>MAXSIZE)return;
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
  if(valley==2){
    int d=(hash>>21)%5+1;
    if(x>=d&&x+d<W){
      u32 a=raw[i-d],b0=raw[i+d];
      // Lateral water marks interlock with reflected, vertical touches.
      u32 pat=(x/5u)*1664525u^(y/3u)*2891336453u;
      int drift=(int)((pat>>17)%5)-2;
      u32 reflection=raw[i+drift*W+((pat>>11)&1)];
      float q=.15f+.13f*(1-edge);
      float m=1.f-q-.29f;
      r=m*r+.145f*(R(a)+R(b0))+q*R(reflection)+grain*6+4;
      g=m*g+.145f*(G(a)+G(b0))+q*G(reflection)+grain*5+5;
      b=m*b+.145f*(B(a)+B(b0))+q*B(reflection)+grain*7+8;
      float warm=sat((l-139)/69);
      r+=13*warm;g+=7*warm;
      b+=8*(1-warm);
    }
  }else if(valley==3){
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
