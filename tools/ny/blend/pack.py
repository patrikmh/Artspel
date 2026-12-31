# Lays the rendered rooms side by side: light in one sheet, depth in another.
import numpy as np,os,sys
from PIL import Image
from scipy import ndimage as nd
T=os.environ.get('NYTMP','/tmp/nyblend');OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../dist/assets/')
def sheet(kind,n,cols,far,gain,name,w,small=None,q=84,dw=384):
    A=[np.load(T+'/%s-%02d.npz'%(kind,i)) for i in range(n)];h0,w0=A[0]['d'].shape;h=round(w*h0/w0);dh=round(dw*h0/w0);rows=-(-n//cols);C=np.zeros((rows*h,cols*w,3));D=np.zeros((rows*dh,cols*dw))
    for i,a in enumerate(A):
        c=a['c']*(gain[i] if isinstance(gain,(list,tuple)) else gain);c=np.clip(c/(1+c)*1.02,0,1);im=[np.asarray(Image.fromarray(c[...,k].astype('f4')).resize((w,h),3)) for k in range(3)];y,x=(i//cols)*h,(i%cols)*w;C[y:y+h,x:x+w]=np.stack(im,-1)
        # The nearest thing wins where the picture gets smaller.
        d=np.clip(a['d'],0,far);d=nd.median_filter(d,3);d=np.asarray(Image.fromarray(d.astype('f4')).resize((dw,dh),0));y,x=(i//cols)*dh,(i%cols)*dw;D[y:y+dh,x:x+dw]=(d/far)**.5
    C=np.clip(C,0,1);C=np.where(C<=.0031308,C*12.92,1.055*C**(1/2.4)-.055);I=Image.fromarray((np.clip(C,0,1)*255+.5).astype('uint8'));I.save(OUT+name+'.webp',quality=q,method=6);print(name,I.size,os.path.getsize(OUT+name+'.webp'))
    if small:I.resize((cols*small,rows*round(small*h0/w0)),3).save(OUT+name+'-s.webp',quality=q-2,method=6);print(name+'-s',os.path.getsize(OUT+name+'-s.webp'))
    Image.fromarray((D*255+.5).astype('uint8')).save(OUT+name+'-d.webp',quality=90,method=6);print(name+'-d',D.shape,os.path.getsize(OUT+name+'-d.webp'))
if 'shop' in sys.argv:sheet('shop',20,4,3.4,[1.7]*20,'ny-show',1024,512)
if 'room' in sys.argv:sheet('room',16,4,3.6,3.2,'ny-home',512,None,84,256)
