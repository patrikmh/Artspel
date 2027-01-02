#include <math.h>
// Lays brush strokes on a picture, one on top of the other. Every stroke is a
// line of places with a width; the bristles come from a sheet of sixteen.
static float at(const float*t,int w,int h,float x,float y){if(x<0)x=0;if(y<0)y=0;if(x>w-1.001f)x=w-1.001f;if(y>h-1.001f)y=h-1.001f;int i=(int)x,j=(int)y;float f=x-i,g=y-j;const float*q=t+j*w+i;return (q[0]*(1-f)+q[1]*f)*(1-g)+(q[w]*(1-f)+q[w+1]*f)*g;}
void lay(const float*p,const float*half,int n,int k,const float*ids,const int*kind,const float*hs,const float*as,const float*tw,int sw,int sh,int W,int H,float*out){
  for(int s=0;s<n;s++){const float*q=p+s*k*2;const float*r=half+s*k;int o=kind[s]%16;const float*hh=hs+o*sw*sh,*aa=as+o*sw*sh,*tt=tw+o*sw*sh;float L=0,l[64];l[0]=0;for(int i=1;i<k;i++){float a=q[i*2]-q[i*2-2],b=q[i*2+1]-q[i*2-1];L+=sqrtf(a*a+b*b);l[i]=L;}if(L<1)continue;
    for(int i=0;i<k-1;i++){float x0=q[i*2],y0=q[i*2+1],x1=q[i*2+2],y1=q[i*2+3],dx=x1-x0,dy=y1-y0,d=sqrtf(dx*dx+dy*dy);if(d<1e-4f)continue;
      // Sideways directions are shared at the joints so that no wedge is missing.
      float ax=i?q[i*2+2]-q[i*2-2]:dx,ay=i?q[i*2+3]-q[i*2-1]:dy,bx=i<k-2?q[i*2+4]-x0:dx,by=i<k-2?q[i*2+5]-y0:dy,la=sqrtf(ax*ax+ay*ay),lb=sqrtf(bx*bx+by*by);ax/=la;ay/=la;bx/=lb;by/=lb;int m=(int)(d*2.2f)+1;
      for(int u=0;u<=m;u++){float f=u/(float)m,cx=x0+dx*f,cy=y0+dy*f,tx=ax+(bx-ax)*f,ty=ay+(by-ay)*f,hw=r[i]+(r[i+1]-r[i])*f,v=(l[i]+d*f)/L;int c=(int)(hw*2.2f)+1;
        for(int e=-c;e<=c;e++){float w=e/(float)c,px=cx-ty*w*hw,py=cy+tx*w*hw;int X=(int)floorf(px),Y=(int)floorf(py);if(Y<0||Y>=H)continue;X=((X%W)+W)%W;float sx=v*(sw-1),sy=(w*.5f+.5f)*(sh-1),a=at(aa,sw,sh,sx,sy);if(a<.45f)continue;float*z=out+(Y*W+X)*4;z[0]=ids[s*2];z[1]=at(hh,sw,sh,sx,sy);z[2]=ids[s*2+1];z[3]=at(tt,sw,sh,sx,sy);}
      }
    }
  }
}
