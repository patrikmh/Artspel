"""Bakes a person: anatomy, clothes, light in the folds, one picture for all of it."""
import sys,os,json,subprocess
from body import *
from PIL import Image,ImageFilter,ImageDraw,ImageChops
TEX=R+'textures/'
CAT=json.load(open(R+'catalog.json'))
SK,CL,HA,LE,ME,EY,MO=range(7) # skin, cloth, hair, leather, metal, eye, mouth
hexa=lambda h:np.array([(h>>16&255)/255,(h>>8&255)/255,(h&255)/255])
lin=lambda c:np.where(np.asarray(c)<=.04045,np.asarray(c)/12.92,((np.asarray(c)+.055)/1.055)**2.4)
smooth=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1))
bell=lambda x,s:np.exp(-(x/s)**2)
def img(n):return Image.open(TEX+n)
class Atlas:
    """Shelves of pictures. Every part says which piece of which picture it uses."""
    def __init__(s,size=2048):s.size=size;s.col=Image.new('RGBA',(size,size),(255,255,255,255));s.nrm=Image.new('RGB',(size,size),(128,128,208));s.x=s.y=s.h=0;s.todo=[]
    def add(s,name,col,nrm=None,box=(0,0,1,1),w=512,h=512):s.todo.append((name,col,nrm,box,w,h))
    def pack(s):
        """Fits them in from the top, each where the skyline is lowest."""
        s.rect={};P=6;sky=[[0,0,s.size]]
        for name,col,nrm,box,w,h in sorted(s.todo,key=lambda q:-q[5]*(1+q[4]/4096)):
            best=None
            for i in range(len(sky)):
                x=sky[i][0]
                if x+w>s.size:continue
                y=0;j=i;left=w
                while left>0:y=max(y,sky[j][1]);left-=sky[j][2] if j>i else sky[j][0]+sky[j][2]-x;j+=1
                if y+h<=s.size and (best is None or (y+h,x)<best[:2]):best=(y+h,x,y)
            if best is None:raise Exception(f'no room for {name} {w}x{h}')
            _,x,y=best;new=[]
            for a,b,c in sky:
                if a<x:new.append([a,b,min(c,x-a)])
                if a+c>x+w:q=max(a,x+w);new.append([q,b,a+c-q])
            new.append([x,y+h,w]);sky=sorted(new)
            W,H=col.size;q=[int(box[0]*W),int(box[1]*H),int(box[2]*W),int(box[3]*H)];c=col.convert('RGBA').crop(q).resize((w-P,h-P),Image.LANCZOS)
            s.col.paste(c.resize((w,h)),(x,y));s.col.paste(c,(x+P//2,y+P//2))
            if nrm is not None:
                W,H=nrm.size;q=[int(box[0]*W),int(box[1]*H),int(box[2]*W),int(box[3]*H)];c=nrm.convert('RGB').crop(q).resize((w-P,h-P),Image.LANCZOS);s.nrm.paste(c.resize((w,h)),(x,y));s.nrm.paste(c,(x+P//2,y+P//2))
            s.rect[name]=(np.array([(x+P/2)/s.size,(y+P/2)/s.size]),np.array([(w-P)/s.size,(h-P)/s.size]),np.array(box[:2]),np.array([box[2]-box[0],box[3]-box[1]]))
    def map(s,name,uv):
        o,z,b,c=s.rect[name];q=np.stack([uv[:,0],1-uv[:,1]],1);q=np.clip((q-b)/c,0,1);return o+q*z
class Part:
    def __init__(s,kind,v,w,f,uv=None,t=None,pic=None,col=(1,1,1),ref=None,name='',n=None):s.kind,s.v,s.w,s.f,s.uv,s.t,s.pic,s.ref,s.name,s.n=kind,v,w,f,uv,t,pic,ref,name,n;s.col=np.broadcast_to(np.asarray(col,float),(len(v),3)).copy()
    def keep(s,m):
        """Only the triangles that m says yes to."""
        s.f=s.f[m];s.t=s.t[m] if s.t is not None else None;return s
def islands(f,n):
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    a=np.concatenate([f[:,0],f[:,1]]);b=np.concatenate([f[:,1],f[:,2]]);return connected_components(coo_matrix((np.ones(len(a)),(a,b)),shape=(n,n)),directed=False)[1]
def pic_nrm(col,k=2.2,blur=.8):
    """Relief out of a picture: what is dark lies deeper."""
    a=np.asarray(col.convert('L').filter(ImageFilter.GaussianBlur(blur)),float)/255;a=a-np.asarray(Image.fromarray((a*255).astype('uint8')).filter(ImageFilter.GaussianBlur(9)),float)/255
    gx=np.roll(a,1,1)-np.roll(a,-1,1);gy=np.roll(a,-1,0)-np.roll(a,1,0);o=np.stack([128+gx*k*127,128+gy*k*127,np.full_like(a,190)],2);return Image.fromarray(np.clip(o,0,255).astype('uint8'))
def cloth(name,v,rig,pic,col=(1,1,1),kind=CL):
    p=Proxy(name);q=Part(kind,rig.pose(p.fit(v),p.carry(WB)),p.carry(WB),p.f,p.uv,p.t,pic,col,name=name);q.gone=p.gone;q.isl=islands(p.f,len(q.v));q.mat=p.meta.get('material',{});return q
def region_uv(q,x0,y0,x1,y1):
    """Corners whose picture lies in a box, for dyeing one piece of a suit."""
    m=np.zeros(len(q.v),bool);u=q.uv[q.t];c=(u[...,0]>=x0)&(u[...,0]<=x1)&(1-u[...,1]>=y0)&(1-u[...,1]<=y1);m[q.f[c]]=True;return m
# ——— What a tailor adds ———
def hull(v,mask,axis,ys,n=72,win=.03):
    """How far out the clothes reach, all the way round, at every height."""
    p=v[mask];o=np.zeros((len(ys),n))
    for i,y in enumerate(ys):
        s=p[np.abs(p[:,1]-y)<win]
        if len(s)<8:o[i]=o[i-1] if i else .12;continue
        d=s[:,[0,2]]-axis;
        for k in range(n):
            a=k/n*2*np.pi;o[i,k]=(d@np.array([np.sin(a),np.cos(a)])).max()
    # The support function back to a radius: how far one gets before a flat hand meets it.
    r=np.zeros_like(o);A=np.arange(n)/n*2*np.pi
    for k in range(n):
        c=np.cos(A-A[k]);ok=c>.2;r[:,k]=(o[:,ok]/c[ok]).min(1)
    return r
def ringw(a,y,top=.92,full=.80):
    """Which of the eight hanging bones a point of a skirt follows."""
    w=np.zeros((len(a),len(JN)));q=(a%(2*np.pi))/(2*np.pi)*8;i=np.floor(q).astype(int)%8;f=q-np.floor(q);f=smooth(f);k=smooth((top-y)/(top-full));n=np.arange(len(a));w[n,JI['c0']+i]+=k*(1-f);w[n,JI['c0']+(i+1)%8]+=k*f;w[:,0]+=1-k;return w
def skirtify(q,m,rig,hem,start,ease=.02,flare=.10,flute=.012,seed=1,back=.0,legs=None,bottom=None):
    """Lets the skirts of a jacket down into a coat."""
    v=q.v;y=v[:,1];lo=y[m].min() if bottom is None else bottom;ax=np.array([0,.0]);sel=m&(y<start);t=(start-y[sel])/(start-lo);ny=start-(start-hem)*t;a=np.arctan2(v[sel,0],v[sel,2]);r=np.hypot(v[sel,0],v[sel,2])
    ys=np.linspace(start,hem,24);H=hull(legs if legs is not None else v,np.ones(len(legs if legs is not None else v),bool),ax,ys);H=np.maximum.accumulate(H*.985,0)
    from scipy.ndimage import map_coordinates
    base=map_coordinates(np.concatenate([H,H[:,:1]],1),[(start-ny)/(start-hem)*23,(a%(2*np.pi))/(2*np.pi)*72],order=1)
    T=(start-ny)/(start-hem);rnd=np.random.RandomState(seed);ph=rnd.rand(6)*6.3;fl=sum(k*np.sin(n*a+p+T*d) for k,n,p,d in((1,7,ph[0],.8),(.7,11,ph[1],-1.1),(.5,5,ph[2],.4),(.35,17,ph[3],1.7)));fl=np.sign(fl)*np.abs(fl)**.85
    R_=np.maximum(r,(base+ease)*smooth(T*3)+r*(1-smooth(T*3)))*(1+flare*T**1.2)+flute*fl*T**1.1;q.v=v.copy();q.v[sel]=np.stack([np.sin(a)*R_,ny,np.cos(a)*R_],1)
    W=ringw(a,ny);k=smooth((start-ny)/.12)[:,None];q.w=q.w.copy();q.w[sel]=q.w[sel]*(1-k)+W*k;return q
def skirtw(q,m,top=.90,full=.78):
    a=np.arctan2(q.v[m,0],q.v[m,2]);W=ringw(a,q.v[m,1],top,full);k=smooth((top+.02-q.v[m,1])/.08)[:,None];q.w=q.w.copy();q.w[m]=q.w[m]*(1-k)+W*k
def puff(q,d,m=None,it=3):
    """Out along the normals, smoothed, so that wool lies over cotton."""
    n=normals(q.v,q.f);nb=[None]
    from scipy.sparse import coo_matrix
    e=np.concatenate([q.f[:,[0,1]],q.f[:,[1,2]],q.f[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(q.v),)*2).tocsr();A.data[:]=1;d_=np.maximum(1,np.asarray(A.sum(1)).ravel())
    for _ in range(it):n=(n+A@n/d_[:,None]);n/=np.maximum(1e-9,np.linalg.norm(n,axis=1,keepdims=True))
    s=np.full(len(q.v),d) if m is None else np.where(m,d,0);q.v=q.v+n*s[:,None];return q
def grid(f,n,m,closed=False):
    """f(u,v) → points; a sheet of cloth from nothing."""
    u,v=np.meshgrid(np.linspace(0,1,n+1),np.linspace(0,1,m+1));P=f(u.ravel(),v.ravel());i=np.arange(n*m)+np.repeat(np.arange(m),n);a,b,c,d=i,i+1,i+n+2,i+n+1;return P,np.concatenate([np.stack([a,b,c],1),np.stack([a,c,d],1)]),np.stack([u.ravel(),v.ravel()],1)
def nearest(v,src,w,k=6):
    d,i=cKDTree(src).query(v,k);q=1/np.maximum(d,.002)**2;q/=q.sum(1,keepdims=True);return (w[i]*q[...,None]).sum(1)
