from bake import *
import ctypes
_l=ctypes.CDLL(os.path.dirname(os.path.abspath(__file__))+'/ras.so')
def raster(uv,at,w,h):
    """uv: corners in the picture (0-1, from the top), at: what each corner knows."""
    uv=np.ascontiguousarray(uv,np.float32);at=np.ascontiguousarray(at,np.float32);k=at.shape[-1];out=np.zeros((h,w,k),np.float32);m=np.zeros((h,w),np.uint8);P=ctypes.c_void_p;_l.ras(uv.ctypes.data_as(P),at.ctypes.data_as(P),len(uv),k,w,h,out.ctypes.data_as(P),m.ctypes.data_as(P));return out,m
_r=np.random.RandomState(5).rand(64,64,64).astype(np.float32)
def noise(p):
    from scipy.ndimage import map_coordinates
    return map_coordinates(_r,[p[...,i]%63 for i in range(3)],order=1,mode='wrap')*2-1
def ridge(x):
    """A fold is sharp on top and soft in the valley."""
    return 1-2*np.abs(np.sin(x*.5))**.75
def wrinkles(p,w,rig,kind='jacket',seed=0,deep=1.):
    """Height of the cloth in metres, from where it is and what bends there."""
    x,y,z=p[...,0],p[...,1],p[...,2];s=np.sign(x);T=lambda n:rig.T[JI[n]];q=p*[1,1,1]+seed*3.7;h=np.zeros(x.shape,np.float32);n1=noise(q*[9,6,9]);n2=noise(q*[22,15,22]+9);n3=noise(q*[5,3,5]+4);some=smooth(.5+1.5*noise(q*[13,9,13]+21))*smooth(.62+1.2*noise(q*[6,4,6]+33))
    W=lambda *n:sum(w[...,JI[i]] for i in n);arm=W('shR','elR','shL','elL','wrR','wrL');leg=W('hiR','hiL','knR','knL','anR','anL');tor=np.clip(1-arm-leg,0,1)
    ey=T('elR')[1];wy=T('wrR')[1];sy=T('shR')[1];ax=np.abs(x)-abs(T('elR')[0]);ang=np.arctan2(ax,z-T('elR')[2])
    # Elbow: folds that run slantwise and meet inside the bend.
    h+=arm*.0042*np.exp(-((y-ey-.005)/.075)**2)*ridge((y+.42*z+.018*n1)*2*np.pi/(.034+.012*n3)+n3*5)*(.55+.45*np.cos(ang))*(1+.6*n2)
    h+=arm*.0024*np.exp(-((y-wy-.055)/.05)**2)*ridge((y-.25*z+.012*n1)*2*np.pi/.024+n3*4)
    h+=arm*.0030*np.exp(-((y-sy+.07)/.07)**2)*ridge((y*.9+.9*np.abs(x)+.02*n1)*2*np.pi/(.054+.016*n3)+n3*5)*(.4+.6*(z>0))
    h+=arm*.0014*n1
    # Chest: the cloth is pulled from the armpit towards the button.
    k=np.exp(-((y-sy+.10)/.10)**2)*smooth((np.abs(x)-.03)/.07);h+=tor*.0020*k*ridge((y+.65*np.abs(x)+.02*n1)*2*np.pi/(.062+.018*n3)+n3*5)*(1+.5*n2)
    b=np.exp(-((y-1.03)/.07)**2);h+=tor*.0018*b*ridge((y-.10*np.abs(x)/.1+.016*n1)*2*np.pi/.034+n3*3)*smooth((np.abs(x)-.02)/.05);h+=tor*(.0020*n1+.0010*n2)
    # Trousers: from the crotch, behind the knee, and where they break on the shoe.
    cy=.84;h+=leg*.0036*np.exp(-((y-cy+.02)/.07)**2)*ridge((y+.8*np.abs(x)+.02*n1)*2*np.pi/.040+n3*3)*(.5+.5*(z>0));ky=.47;h+=leg*.0036*np.exp(-((y-ky)/.075)**2)*ridge((y-.35*np.abs(z)+.018*n1)*2*np.pi/.034+n3*4)*(.55-.45*np.sign(z)*.6)
    h+=leg*.0050*np.exp(-((y-.085)/.06)**2)*ridge((y+.30*z+.014*n1)*2*np.pi/.030+n3*3);h+=leg*(.0022*n1+.0009*n2)
    return h*deep*.62*(.18+.95*some)
def folds(q,rig,w,h,base=None,**k):
    """A normal picture for a part, at the size it has in the atlas."""
    uv=np.stack([q.uv[q.t][...,0],1-q.uv[q.t][...,1]],-1);at=np.concatenate([q.v[q.f],q.w[q.f]],-1);o,m=raster(uv,at,w,h);p=o[...,:3];W=o[...,3:];ok=m>0;H=np.zeros((h,w),np.float32);H[ok]=wrinkles(p[ok],W[ok],rig,**k)
    from scipy.ndimage import distance_transform_edt,gaussian_filter
    i=distance_transform_edt(~ok,return_distances=False,return_indices=True);H=H[tuple(i)];p=p[tuple(i)];H=gaussian_filter(H,.8)
    # How many metres a pixel is, on the spot.
    sx=np.linalg.norm(np.roll(p,-1,1)-np.roll(p,1,1),axis=2)/2;sy=np.linalg.norm(np.roll(p,-1,0)-np.roll(p,1,0),axis=2)/2;med=np.median(sx[ok]);sx=np.where((sx>med*4)|(sx<med*.2),med,sx);sy=np.where((sy>med*4)|(sy<med*.2),med,sy)
    gx=(np.roll(H,1,1)-np.roll(H,-1,1))/2/sx;gy=(np.roll(H,-1,0)-np.roll(H,1,0))/2/sy;gx[~ok]*=.0;gy[~ok]*=.0
    if base is not None:b=np.asarray(base.convert('RGB').resize((w,h),Image.LANCZOS),float)/127.5-1;z=np.maximum(.3,b[...,2]);gx=gx+b[...,0]/z;gy=gy+b[...,1]/z
    l=np.sqrt(gx*gx+gy*gy+1);return Image.fromarray(np.stack([127.5+127.5*gx/l,127.5+127.5*gy/l,np.full_like(gx,205)],2).clip(0,255).astype('uint8'))
