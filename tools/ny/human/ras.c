#include <math.h>
// Draws triangles in the picture's own plane and carries k numbers with them.
void ras(const float*uv,const float*at,int nt,int k,int w,int h,float*out,unsigned char*mask){
  for(int t=0;t<nt;t++){const float*u=uv+t*6,*a=at+t*3*k;float x0=u[0]*w,y0=u[1]*h,x1=u[2]*w,y1=u[3]*h,x2=u[4]*w,y2=u[5]*h;float d=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(fabsf(d)<1e-9f)continue;
    int ax=(int)floorf(fminf(x0,fminf(x1,x2))-.8f),bx=(int)ceilf(fmaxf(x0,fmaxf(x1,x2))+.8f),ay=(int)floorf(fminf(y0,fminf(y1,y2))-.8f),by=(int)ceilf(fmaxf(y0,fmaxf(y1,y2))+.8f);if(ax<0)ax=0;if(ay<0)ay=0;if(bx>w-1)bx=w-1;if(by>h-1)by=h-1;
    float e=.75f/fmaxf(1e-6f,sqrtf(fabsf(d)));if(e>.35f)e=.35f;
    for(int y=ay;y<=by;y++)for(int x=ax;x<=bx;x++){float px=x+.5f,py=y+.5f,b=((px-x0)*(y2-y0)-(x2-x0)*(py-y0))/d,c=((x1-x0)*(py-y0)-(px-x0)*(y1-y0))/d,g=1-b-c;if(b<-e||c<-e||g<-e)continue;int in=b>=0&&c>=0&&g>=0,i=y*w+x;if(mask[i]==2&&!in)continue;if(mask[i]==1&&!in)continue;mask[i]=in?2:1;for(int j=0;j<k;j++)out[i*k+j]=g*a[j]+b*a[k+j]+c*a[2*k+j];}
  }
}
