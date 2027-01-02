"""Hair, beards and brows, one touch of the brush at a time. A strand is a
short line of points with a width and a colour; where it grows on skin that
moves, it remembers which corners of the face it grows from."""
from anatomy import *
from anatomy import _P
from embreex.mesh_construction import TriangleMesh
from embreex import rtcore_scene as rs
ease=smooth
mixed=lambda a,b,t:a+(b-a)*t
def hx(c):return hexa(c)
def shade(c,k):return np.clip(c*k,0,1)
# ——— Landmarks on the average head; every head has the same corners. ———
_f=tris(F[(B['regions'][F]!=255).all(1)]);_ch=dict(zip(CHN,channels('caucasian')))
def _where(d,keep):
    w=np.linalg.norm(d,axis=1)*keep;w=w**3;return (_P*w[:,None]).sum(0)/w.sum()
LIP=_where(_ch['press'],(np.abs(_P[:,0])<.006)&(_P[:,2]>EYE[2]));BROW=_where(_ch['brow'],_P[:,2]>.05)
NOSE=_P[np.argmax(np.where((WB[:,JI['head']]>.9)&(np.abs(_P[:,0])<.01)&(_P[:,1]<EYE[1]-.015)&(_P[:,1]>LIP[1]+.01),_P[:,2],-9))]
CHINY=_P[(WB[:,JI['head']]>.9)&(np.abs(_P[:,0])<.01)&(_P[:,2]>NOSE[2]-.05)][:,1].min()
class Head:
    """One person's skull, seen from its middle."""
    def __init__(s,X):
        s.P=X['P'];s.N=normals(s.P,_f);w=WB[:,JI['head']]+WB[:,JI['neck']]>.62;f=_f[w[_f].all(1)];c=s.P[f].mean(1);s.f=f
        s.sc=rs.EmbreeScene();TriangleMesh(s.sc,s.P[f].astype(np.float32));s.eye=X['rig'].T[JI['eyR']];hd=s.P[WB[:,JI['head']]>.9];s.top=hd[:,1].max();s.C=np.array([0,mixed(s.eye[1],s.top,.38),(np.percentile(hd[:,2],2)+s.eye[2])/2+.004]);s.X=X
        s.tree=cKDTree(s.P[np.unique(f)]);s.ids=np.unique(f)
        # Hair passes an ear, it does not go round every fold of it.
        k=(WB[:,JI['head']]>.9)&np.isin(np.arange(len(_P)),_f)&(ears_()<.01)&(s.P[:,1]>s.eye[1]-.05);s.side=np.abs(s.P[k][:,0]).max()+.004
    def reach(s,d):
        """How far out the skin is in every direction from the middle."""
        d=d/np.linalg.norm(d,axis=-1,keepdims=True);o=np.broadcast_to(s.C+d*.6,d.shape);h=s.sc.run(o.reshape(-1,3).astype(np.float32).copy(),(-d).reshape(-1,3).astype(np.float32).copy(),query='DISTANCE');h=np.where(h>5,.5,h);return np.minimum((.6-h).reshape(d.shape[:-1]),s.side/np.maximum(.2,np.abs(d[...,0])))
    def on(s,az,el,up=0.):
        az,el=np.broadcast_arrays(np.asarray(az,float),np.asarray(el,float));d=np.stack([np.sin(az)*np.cos(el),np.sin(el),np.cos(az)*np.cos(el)],-1);r=s.reach(d)+up;return s.C+d*np.asarray(r)[...,None]
    def rise(s,az,y):
        """The angle up to where the head has a certain height."""
        az,y=np.broadcast_arrays(np.asarray(az,float),np.asarray(y,float));lo=np.full(az.shape,-1.2);hi=np.full(az.shape,1.5)
        for _ in range(14):m=(lo+hi)/2;p=s.on(az,m)[...,1];lo=np.where(p<y,m,lo);hi=np.where(p<y,hi,m)
        return (lo+hi)/2
    def skin(s,p,up=0.):
        """The nearest place on the skin, and the way out of it."""
        d,i=s.tree.query(p,4);i=s.ids[i];w=1/np.maximum(1e-5,d)**2;w/=w.sum(-1,keepdims=True);n=(s.N[i]*w[...,None]).sum(-2);n/=np.linalg.norm(n,axis=-1,keepdims=True);q=(s.P[i]*w[...,None]).sum(-2);h=((p-q)*n).sum(-1,keepdims=True);return p-n*(h-np.asarray(up)[...,None] if np.ndim(up) else h-up),n
def roll(p,q,u,c):
    """Round the head from one point to another, not through it."""
    a=p-c;b=q-c;la=np.linalg.norm(a);lb=np.linalg.norm(b);a=a/la;b=b/lb;t=np.arccos(np.clip(a@b,-1,1))+1e-4;return (np.sin((1-u)*t)[:,None]*a+np.sin(u*t)[:,None]*b)/np.sin(t)
class Strands:
    def __init__(s):s.p=[];s.w=[];s.c=[];s.n=[];s.t=[];s.face=[];s.bone=[];s.keep=[];s.hold=False
    def add(s,p,half,col,n=None,temper=0.,face=False,bone=None):
        """p: five points. half: widest half width. temper: 1 only where light falls, -1 only in shadow."""
        p=np.asarray(p,float);k=len(p)
        if k!=5:
            t=np.linspace(0,1,k);q=np.linspace(0,1,5);p=np.stack([np.interp(q,t,p[:,i]) for i in range(3)],1);n=np.stack([np.interp(q,t,n[:,i]) for i in range(3)],1) if n is not None else None
        s.p.append(p);s.w.append(half);s.c.append(np.clip(col,0,1));s.n.append(n);s.t.append(temper);s.face.append(face);s.bone.append(bone);s.keep.append(s.hold)
    def done(s,X):
        H=X['skull'];P=np.array(s.p)
        if not len(P):return
        N=np.zeros_like(P)
        for i,n in enumerate(s.n):
            if n is None:d=P[i]-H.C;d[:,1]*=.6;N[i]=d/np.linalg.norm(d,axis=1,keepdims=True)
            else:N[i]=n/np.maximum(1e-9,np.linalg.norm(n,axis=1,keepdims=True))
        X['strands']=dict(p=P,n=N,w=np.array(s.w),c=np.array(s.c),t=np.array(s.t),face=np.array(s.face),bone=s.bone)
def lean_(c,r,much=1.):
    """Never the same colour twice."""
    import colorsys
    h,l,a=colorsys.rgb_to_hls(*np.clip(c,0,1));h+=(r.rand()-.5)*.05*much;l=np.clip(l*(1+(r.rand()-.5)*.55*much),.01,.96);a=np.clip(a*(1+(r.rand()-.5)*.45*much),0,1);return np.array(colorsys.hls_to_rgb(h%1,l,a))
def tint_(col,r,lights=.20,darks=.14,much=1.):
    q=r.rand();c=lean_(hexa(col) if isinstance(col,(int,np.integer)) else col,r,much)
    if q<lights:return np.clip(c*1.30+.10,0,1),.9
    if q<lights+darks:return c*.34+np.array([.01,.015,.05]),-.9
    return c,0.
# ——— Hairlines. q: how far round the head (0 in front, pi behind), heights from the eyes, in heads (eye to crown = 1). ———
def line(points):
    a=np.array(points,float);return lambda q:np.interp(q,a[:,0],a[:,1])
LINES=dict(high=line([(0,.575),(.30,.60),(.62,.63),(.90,.41),(1.08,.12),(1.20,-.16),(1.36,-.10),(1.50,.14),(1.72,.14),(1.90,-.20),(2.3,-.50),(3.15,-.58)]),
 man=line([(0,.56),(.35,.57),(.66,.52),(.90,.34),(1.08,.06),(1.20,-.18),(1.36,-.10),(1.50,.14),(1.72,.14),(1.90,-.20),(2.3,-.50),(3.15,-.58)]),
 thin=line([(0,.86),(.4,.84),(.72,.62),(.92,.36),(1.08,.08),(1.20,-.12),(1.36,-.08),(1.50,.14),(1.72,.14),(1.90,-.20),(2.3,-.48),(3.15,-.55)]),
 woman=line([(0,.58),(.40,.56),(.72,.46),(.95,.26),(1.12,.02),(1.24,-.14),(1.38,-.06),(1.52,.12),(1.74,.12),(1.92,-.22),(2.3,-.50),(3.15,-.56)]),
 child=line([(0,.60),(.40,.58),(.72,.48),(.95,.28),(1.12,.05),(1.24,-.08),(1.38,-.02),(1.52,.12),(1.74,.12),(1.92,-.20),(2.3,-.46),(3.15,-.52)]))
def under(X,cols,dark=.50):
    c=np.mean([hexa(q) if isinstance(q,(int,np.integer)) else q for q in cols],0)*dark;return c
def scalp_(X,cols,line):
    """The skin under the hair has the colour of the hair."""
    H=X['skull'];P=H.P;q=np.abs(np.arctan2(P[:,0]-H.C[0],P[:,2]-H.C[2]));h=H.top-H.eye[1];t=H.eye[1]+h*LINES[line](q);m=smooth((P[:,1]-t-.002)/.005)*(WB[:,JI['head']]+WB[:,JI['neck']]>.6)*(1-smooth((np.abs(P[:,0])-.0)/.001)*0);X['scalp']=(m*(1-ears_()),under(X,cols))
def ears_():
    return smooth((np.abs(_P[:,0])-.078)/.004)*(np.abs(_P[:,1]-EYE[1]+.012)<.045)*(_P[:,2]<.045)*(_P[:,2]>-.035)
def topping(f):
    """What is fastened to a hat stays, when the hair under the hat is taken away."""
    def g(*a,**k):
        S=next((q for q in(*a,*k.values()) if isinstance(q,Strands)),None)
        if S:S.hold=True
        o=f(*a,**k)
        if S:S.hold=False
        return o
    return g
def swept(X,S,cols,line='high',n=330,half=.0042,seed=3,crest=1.,vol=1.,end=(.02,-.30)):
    """Brushed back off the forehead, over the top or round the side, never across the face."""
    H=X['skull'];r=np.random.RandomState(seed);E=LINES[line];h=H.top-H.eye[1];edge=lambda q:H.eye[1]+h*E(q);scalp_(X,cols,line)
    for i in range(n):
        row=i%3;r1,r2,r3=r.rand(3);az=(-1+2*(i+.5)/n)*1.46;q=abs(az);s=-1 if az<-.16 else 1;late=(0,.15,.40)[row]*(.7+.6*r1)
        a=H.on(az,H.rise(az,edge(q)+.002));eq=s*(np.pi-.08-1.10*ease(q/1.5)**1.1+.25*(r2-.5));b=H.on(eq,H.rise(eq,H.eye[1]+h*mixed(end[0],end[1],r3)))
        k=min(1,q/1.46);via=H.on((r2-.35)*2.2 if q<.3 else s*(1.35+.5*k),np.arccos(min(1,.10+.86*k**.8)));u=np.clip(late+(.42+.3*r2)*(1-late*.35)*np.linspace(0,1,5),0,1);v1=roll(a,via,u,H.C);v2=roll(via,b,u,H.C);d=np.array([roll(H.C+x,H.C+y,np.array([t]),H.C)[0] for x,y,t in zip(v1,v2,u)])
        up=((.0035+.0115*crest*np.exp(-(((q-.30)/.42)**2))+.003*r1)*(1 if row else .85)*np.sin(np.pi*np.minimum(1,.16+u*1.10))**.8+.0015*np.sin(u*9+i))*vol
        if not row:up[0]=-.0005
        p=H.C+d*(H.reach(d)+up)[:,None];p[:,0]+=.003*np.sin(u*5+i*1.7)*u;c,t=tint_(cols[int(r2*len(cols))],r);S.add(p,half*(.75+.5*r3)*(.7 if t else 1),c,temper=t)
    crown(X,S,cols,seed+2,half=half,vol=vol);nape(X,S,cols,line,seed+1,half=half)
def crown(X,S,cols,seed=5,n=150,half=.0042,vol=1.,low=-.34):
    """The back of the head, from the whorl down."""
    H=X['skull'];r=np.random.RandomState(seed);h=H.top-H.eye[1]
    for i in range(n):
        r1,r2,r3,r4=r.rand(4);az=(1 if i%2 else -1)*(1.45+1.69*((i>>1)+r1)/(n/2));y0=H.eye[1]+h*mixed(.92,.10,r2**1.2);L=h*(.42+.30*r3);u=np.linspace(0,1,5);y=np.maximum(y0-L*u,H.eye[1]+h*low);a=az+(.16*(r4-.5)+.10*np.sign(az))*u;p=H.on(a,H.rise(a,y),(.0030+.0055*np.sin(np.pi*np.minimum(1,.15+u*.95)))*vol);c,t=tint_(cols[int(r4*len(cols))],r);S.add(p,half*(.8+.5*r3)*(.7 if t else 1),c,temper=t)
def nape(X,S,cols,line='high',seed=4,n=110,half=.0040,long=1.):
    """Cropped in the neck and over the ears."""
    H=X['skull'];r=np.random.RandomState(seed);E=LINES[line];h=H.top-H.eye[1]
    for i in range(n):
        r1,r2,r3=r.rand(3);az=1.55+(2*np.pi-3.10)*(i+.5)/n;q=min(az,2*np.pi-az);y0=H.eye[1]+h*mixed(E(q)+.10,E(q)+.52,r1);u=np.linspace(0,1,5);y=y0-h*.30*long*(.7+.6*r3)*u;a=az+.12*(r2-.5)*u;y=np.maximum(y,H.eye[1]+h*(E(q)-.05))
        p=H.on(a,H.rise(a,y),.0035*(1-u)+.0015);c,t=tint_(cols[int(r2*len(cols))],r);S.add(p,half*(.7+.5*r3),c,temper=t)
# ——— Beards grow on the face itself and move with it ———
def _rel():
    """Where a corner of the average face sits: across, and up from the lips."""
    return np.abs(_P[:,0]),_P[:,1]-LIP[1],_P[:,2]
_X,_Y,_Z=_rel();_HEAD=(WB[:,JI['head']]>.6)&np.isin(np.arange(len(_P)),_f)
def bearded(line=0.):
    """One where the beard is thick. line: how high up on the cheek it begins."""
    ear=.072;top=np.interp(_X,[0,.020,.034,.052,ear,.09],[-.008,-.006,-.002,.010+line,.030+line,.040+line]);low=smooth((top-_Y)/.006);lips=1-smooth((.0265-_X)/.004)*smooth((_Y+.0125)/.003);front=smooth((_Z-.012)/.014);chin=smooth((_Y-(CHINY-LIP[1])+.030)/.010);return low*lips*front*chin*_HEAD
def tash():
    return smooth((.034-_X)/.004)*smooth((_Y-.0050)/.002)*smooth((NOSE[1]-LIP[1]-.0095-.006*np.clip(_X/.034,0,1)**2-_Y)/.0025)*_HEAD*smooth((_Z-.06)/.02)
def brows():
    return None
def scatter(w,n,r):
    """Random places on the face, as many as the weight of each corner allows."""
    f=_f;k=w[f].mean(1);a=_P[f];A=np.linalg.norm(np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]),axis=1)*k;c=np.cumsum(A);t=np.searchsorted(c,r.rand(n)*c[-1]);u=r.rand(n,2);m=u.sum(1)>1;u[m]=1-u[m];return f[t],np.stack([1-u.sum(1),u[:,0],u[:,1]],1)
def whiskers(X,S,cols,n=620,length=.014,line=0.,seed=7,half=.0029,out=1.,down=1.,mask=None,point=0.,wild=1.):
    H=X['skull'];P,N=H.P,H.N;r=np.random.RandomState(seed);w=bearded(line) if mask is None else mask;X['beard']=(np.maximum(X['beard'][0],w) if 'beard' in X else w,under(X,cols,.62));t,b=scatter(w,n,r);q=(P[t]*b[...,None]).sum(1);m=(N[t]*b[...,None]).sum(1);m/=np.linalg.norm(m,axis=1,keepdims=True);bx=(_P[t]*b[...,None]).sum(1);tip=CHINY-.01
    for i in range(n):
        low=ease((LIP[1]-.010-bx[i,1])/.035);r1,r2,r3=r.rand(3);L=length*(.65+.6*r1)*(1+.55*low);s=np.sign(bx[i,0]) or 1;side=ease((abs(bx[i,0])-.03)/.035)
        g=np.array([s*(-.10-.55*low*side-point*.5)+.28*wild*(r2-.5),-1.*down,.10*low]);g-=m[i]*(g@m[i])*(1-.35*low);g/=np.linalg.norm(g);u=np.linspace(0,1,5);rise=(.0028+.0045*low+.0025*r3)*out;p=q[i]+g*(L*u)[:,None]+m[i]*(rise*np.sin(np.pi*np.minimum(1,.10+.62*u)))[:,None];d,nn=H.skin(p);over=((p-d)*nn).sum(1);p=np.where((over<.0006)[:,None]&(p[:,1]>P[:,1][_HEAD&(_Z>.06)].min()-.002)[:,None],d+nn*.0009,p)
        c,te=tint_(cols[int(r2*len(cols))],r);S.add(p,half*(.75+.5*r3)*(.65 if te else 1),c,n=np.tile(m[i]+.2*g,(5,1)),temper=te,face=True)
def moustaches(X,S,cols,n=110,seed=9,half=.0027,length=.0155,droop=1.,wide=1.,curl=0.,thick=1.):
    H=X['skull'];P,N=H.P,H.N;r=np.random.RandomState(seed);w=tash();X['beard']=(np.maximum(X['beard'][0],w*.9) if 'beard' in X else w*.9,X['beard'][1] if 'beard' in X else under(X,cols,.62));t,b=scatter(w,n,r);q=(P[t]*b[...,None]).sum(1);m=(N[t]*b[...,None]).sum(1);m/=np.linalg.norm(m,axis=1,keepdims=True);bx=(_P[t]*b[...,None]).sum(1)
    for i in range(n):
        r1,r2,r3=r.rand(3);s=np.sign(bx[i,0]) or 1;e=min(1,abs(bx[i,0])/.030);L=length*(.55+.55*r1)*(1+.65*e*wide);u=np.linspace(0,1,5);g=np.array([s*(.22+1.05*e),-(1.-.45*e)*droop,0]);g-=m[i]*(g@m[i]);g/=np.linalg.norm(g);p=q[i]+g*(L*u)[:,None]+m[i]*((.0030+.0022*r3)*thick*np.sin(np.pi*np.minimum(1,.12+.70*u)))[:,None];p[:,1]+=-.006*droop*e*u**2+curl*.014*e*u**2.2;d,nn=H.skin(p);p=np.where((((p-d)*nn).sum(1)<.0008)[:,None],d+nn*.0011,p);c,te=tint_(cols[int(r2*len(cols))],r);S.add(p,half*(.75+.5*r3)*(.65 if te else 1),c,n=np.tile(m[i],(5,1)),temper=te,face=True)
def eyebrows(X,S,cols,n=34,seed=11,half=.0017,thick=1.,angle=0.,long=1.,up=0.,bush=1.):
    """A hedge of separate strokes over each eye, on the corners that frown."""
    H=X['skull'];P,N=H.P,H.N;r=np.random.RandomState(seed);f=_f
    fc=np.nonzero(_HEAD&(_Z>.07)&(np.abs(_Y-(EYE[1]-LIP[1]+.018))<.03))[0];T=cKDTree(_P[fc][:,:2])
    for s in(-1,1):
        for i in range(n):
            k=(i+.5*r.rand())/n;r1,r2=r.rand(2);x=EYE[0]*-s*1. if False else s*(.0135+.040*k*long);y=EYE[1]+.0185+up+.0062*np.sin(min(1,k*1.25)*np.pi*.55)-.0090*max(0,k-.60)/.4+angle*(k-.5)*.012+(r1-.5)*.0052*thick*(1-.55*k);d,j=T.query([x,y],3);j=fc[j];w=1/np.maximum(1e-5,d)**2;w/=w.sum();q=(P[j]*w[:,None]).sum(0)+(np.array([x,y,0])-(_P[j]*w[:,None]).sum(0))*[1,1,0];m=(N[j]*w[:,None]).sum(0);m/=np.linalg.norm(m);a=1.12-1.35*k**.8;L=(.0092-.0022*k)*bush*(.8+.4*r2);g=np.array([s*np.cos(a),np.sin(a),0]);g-=m*(g@m);g/=np.linalg.norm(g);u=np.linspace(0,1,5);p=q+g*(L*(u-.3))[:,None];dd,nn=H.skin(p);p=dd+nn*(.0007+.0016*np.sin(np.pi*u)*bush)[:,None];c,te=tint_(cols[int(r2*len(cols))],r,.14,.10);S.add(p,half*(1.1-.45*k)*(.8+.4*r1),c,n=nn,temper=te*.6,face=True)

# ——— The line of the lashes, on the very edge of the lid, so that it closes with it ———
def along(q,u):
    """A soft curve through the corners."""
    from scipy.interpolate import CubicSpline
    t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1)+1e-4)];return CubicSpline(t/t[-1],q)(u)
def lashes(X,S,col=0x1c1a26,half=.0012,wing=0.,low=.55,fold=0x6a4434):
    H=X['skull'];P,N=H.P,H.N;c=hexa(col)
    for L,s in zip(LIDS,(1,-1)):
        q=P[L['edge']];m=N[L['near']]+np.array([0,0,.6]);m/=np.linalg.norm(m,axis=1,keepdims=True);q=q+m*.0009+np.array([0,.0004,0])
        if wing:q=np.concatenate([q,[q[-1]+np.array([s*.0035,.0012,-.0015])*wing]]);m=np.concatenate([m,m[-1:]])
        for a,b,k in((0.,.40,.75),(.26,.70,1.05),(.55,1.,1.1)):u=np.linspace(a,b,5);S.add(along(q,u),half*k,c,n=along(m,u),face=True)
        # The fold above it in umber, and the edge below it, thin and broken.
        o=P[L['fold']];n=N[L['fold']];u=np.linspace(.04,.62,5);S.add(along(o,u)+along(n,u)*.0006,half*.55,hexa(fold),n=along(n,u),face=True);u=np.linspace(.5,.96,5);S.add(along(o,u)+along(n,u)*.0006,half*.5,hexa(fold)*.8,n=along(n,u),face=True)
        if low:
            o=P[L['under']];n=N[L['under']]+np.array([0,-.3,.5]);n/=np.linalg.norm(n,axis=1,keepdims=True)
            for a,b,k in((.08,.55,.8),(.48,.98,1.)):u=np.linspace(a,b,5);S.add(along(o,u)+along(n,u)*.0006,half*low*k,hexa(fold)*.75,n=along(n,u),face=True)
        if wing:
            for k in(.55,.70,.85,1.):o=along(q,np.array([k]))[0];g=np.array([s*(.25+.9*k)*.0052,.0036,.0030])*wing;e=np.linspace(0,1,5)[:,None];S.add(o+g*e+np.array([0,.0010,0])*e*(1-e)*4,half*.42,c,n=np.tile([0,.3,1.],(5,1)),face=True)
# ——— Longer hair ———
def _dir(a,e):return np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)])
def _curve(H,a,via,b,late,span,n=5):
    u=np.clip(late+span*np.linspace(0,1,n),0,1);v1=roll(a,via,u,H.C);v2=roll(via,b,u,H.C);return np.array([roll(H.C+x,H.C+y,np.array([t]),H.C)[0] for x,y,t in zip(v1,v2,u)]),u
def parted(X,S,cols,line='woman',n=320,half=.0042,seed=3,to=(.0,.10),side=0.,low=0.,vol=1.,wave=0.,ears=True):
    """From a parting over the crown, down past the temples and back to where it is gathered.
    to: where, as (height from the eyes in heads, how far to the side). low: how much of the ear it covers."""
    H=X['skull'];r=np.random.RandomState(seed);h=H.top-H.eye[1];edge=lambda q:H.eye[1]+h*LINES[line](q);scalp_(X,cols,line);g=_dir(np.pi,0);ey=H.eye[1]
    e0=float(H.rise(side,edge(0)));
    for i in range(n):
        s=1 if i%2 else -1;k=((i>>1)+r.rand())/(n/2);r1,r2,r3=r.rand(3);th=e0+(np.pi-.95-e0)*k**1.1;d=np.array([np.sin(side)*max(0,np.cos(th))+s*.012,np.sin(th),np.cos(th)*np.cos(side)]);a=H.C+d*H.reach(d)
        # Those in front go round the temple, those further back go straighter.
        y1=ey+h*((.30-.34*low)+.42*k+.10*r1);az=s*(1.10+.55*k+.1*r2);via=H.on(az,H.rise(az,y1));eq=s*(np.pi-to[1]-.10*r2-.35*(1-k)*.3);b=H.on(eq,H.rise(eq,ey+h*(to[0]+.10*(r3-.5))))
        late=(0,.22,.50)[i%3]*(.8+.4*r1);p,u=_curve(H,a,via,b,late,(.40+.25*r2)*(1-late*.3));lift=(.0030+.0060*np.sin(np.pi*np.minimum(1,.12+u*.95))+.0025*r3)*vol+wave*np.sin(u*16+i*.7)
        if i%3==0:lift[0]=.0005
        p=H.C+p*(H.reach(p)+lift)[:,None];c,t=tint_(cols[int(r2*len(cols))],r);S.add(p,half*(.75+.5*r3)*(.7 if t else 1),c,temper=t)
    # And from the edge itself, over the ears and up from the neck, to the same place.
    m=int(n*.62)
    for i in range(m):
        s=1 if i%2 else -1;r1,r2,r3=r.rand(3);q=.45+2.45*((i>>1)+r1)/(m/2);a=H.on(s*q,H.rise(s*q,edge(q)+.002));eq=s*(np.pi-to[1]-.14*r2);b=H.on(eq,H.rise(eq,ey+h*(to[0]+.12*(r3-.5))));mid=roll(a,b,np.array([.5]),H.C)[0];over=max(0,1-abs(q-1.45)/.55);via=H.C+mid*H.reach(mid)+np.array([0,.030*over*(1-low*2),0]);p,u=_curve(H,a,via,b,(0,.34)[i%4==3]*(.8+.4*r1),.52+.25*r2);lift=(.0024+.0052*np.sin(np.pi*np.minimum(1,.10+u*.95))+.002*r3)*vol
        if i%4!=3:lift[0]=.0004
        p=H.C+p*(H.reach(p)+lift)[:,None];c,t=tint_(cols[int(r2*len(cols))],r);S.add(p,half*(.70+.5*r3)*(.7 if t else 1),c,temper=t)
def bun(X,S,cols,at=(.10,np.pi),size=.042,n=120,half=.0042,seed=6,flat=.85,out=.020,base=True):
    """Hair wound into a knot. at: height from the eyes in heads, and how far round."""
    H=X['skull'];r=np.random.RandomState(seed);h=H.top-H.eye[1];el=H.rise(at[1],H.eye[1]+h*at[0]);d=_dir(at[1],float(el));c=H.C+d*(float(H.reach(d))+out);x=np.cross(d,[0,1,0]);x/=np.linalg.norm(x);y=np.cross(x,d)
    if base:from wear import ball as _ball;q=_ball(c,[size*.9]*3,under(X,cols,.55),4,'head',12,8,'knot');X['parts'].append(q)
    for i in range(n):
        r1,r2,r3=r.rand(3);b=np.arccos(1-1.55*r1);a=r2*6.28;tw=1.0+.5*r3;u=np.linspace(0,1,5);A=a+tw*u;B=np.clip(b-.35*u,0.02,2.2);p=c+size*(1+.05*np.sin(a*3+b*5))*(np.outer(np.sin(B)*np.cos(A),x)+np.outer(np.sin(B)*np.sin(A),y)+np.outer(np.cos(B)*flat,d));nn=(p-c)/size;q,t=tint_(cols[int(r3*len(cols))],r);S.add(p,half*(.8+.5*r1),q,n=nn,temper=t)
def fringe(X,S,cols,n=70,to=.34,wide=.72,half=.0042,seed=12,out=.007,sweep=0.,start=1.0,rag=.10):
    """Cut straight above the eyes, or nearly straight."""
    H=X['skull'];r=np.random.RandomState(seed);h=H.top-H.eye[1];ey=H.eye[1]
    for i in range(n):
        r1,r2,r3=r.rand(3);az=(2*(i+r1)/n-1)*wide;y0=ey+h*(.62+.34*r2)*start;y1=ey+h*(to+rag*(r3-.5)+.10*(abs(az)/wide)**3*-1);u=np.linspace(0,1,5);a=az*(1+.10*u)+sweep*u**1.5;p=H.on(a,H.rise(a,y0+(y1-y0)*u),out*np.sin(np.pi*np.minimum(1,.10+.75*u))+.0015+.0025*r2);c,t=tint_(cols[int(r2*len(cols))],r);S.add(p,half*(.75+.5*r3)*(.7 if t else 1),c,temper=t)
def tousled(X,S,cols,n=380,line='child',half=.0046,seed=3,vol=1.,wild=1.,long=1.,part=.5,low=0.):
    """A child's hair: from the whorl outwards, in every direction it likes."""
    H=X['skull'];r=np.random.RandomState(seed);h=H.top-H.eye[1];E=LINES[line];scalp_(X,cols,line);w=_dir(np.pi+part,1.15)
    for i in range(n):
        r1,r2,r3,r4=r.rand(4);az=-np.pi+2*np.pi*(i+.5)/n;q=abs(az);y1=H.eye[1]+h*(E(q)-.05-low+.08*(r1-.5));b=H.on(az,H.rise(az,y1));a=H.C+w*H.reach(w);mid=roll(a,b,np.array([.5]),H.C)[0];via=H.C+mid*H.reach(mid)
        late=(.02,.30,.58)[i%3]*(.85+.3*r2);p,u=_curve(H,a,via,b,late,(.40+.18*r3)*long);lift=(.0040+.0105*np.sin(np.pi*np.minimum(1,.15+.75*u))+.0045*r4)*vol;tip=(.0035+.010*(r3>.82))*wild;lift[-1]+=tip*r1;side=np.cross(p,[0,1,0]);side/=np.maximum(1e-6,np.linalg.norm(side,axis=1,keepdims=True));p=H.C+p*(H.reach(p)+lift)[:,None]+side*(.008*wild*(r4-.5)*np.linspace(0,1,5)**1.5)[:,None];c,t=tint_(cols[int(r2*len(cols))],r);S.add(p,half*(.75+.5*r3)*(.7 if t else 1),c,temper=t)
    nape(X,S,cols,line,seed+1,half=half)
def shell(X,ys,extra=0.,win=.02):
    """How far out hair that hangs has to stay, all round, at every height."""
    from bake import hull;from scipy.ndimage import gaussian_filter
    V=np.concatenate([q.v[np.unique(q.f)] for q in X['parts'] if q.kind in(0,1,2)]+[X['P'][np.nonzero(WB[:,JI['head']]+WB[:,JI['neck']]>.5)[0]][np.isin(np.nonzero(WB[:,JI['head']]+WB[:,JI['neck']]>.5)[0],np.unique(_f))]]);V=V[np.abs(V[:,0])<.24];ax=np.array([0,.02]);H_=hull(V,np.ones(len(V),bool),ax,ys,72,win);return ax,gaussian_filter(H_,(1.2,1.5),mode=('nearest','wrap'))+extra
def hang(X,P,top=None,k=1.):
    """Weights for what hangs from the head: the lower, the more it rests on the back."""
    T=X['rig'].T;y=P[:,1];n=T[JI['neck'],1];a=smooth((y-(n-.02))/.10);W=np.zeros((len(P),len(JN)));W[:,JI['head']]=a*1.+(1-a)*.10*k;b=smooth((y-(n-.14))/.12);W[:,JI['neck']]=(1-a)*.45*b;W[:,JI['spine']]=1-W[:,JI['head']]-W[:,JI['neck']];return W
def falling(X,S,cols,n=260,length=.30,seed=8,half=.0050,front=.35,wave=.006,line='woman',gap=.80,start=.55,thick=.016):
    """Loose hair: from over the ears down the back, and some of it in front of the shoulders."""
    H=X['skull'];r=np.random.RandomState(seed);h=H.top-H.eye[1];ey=H.eye[1];T=X['rig'].T;low=T[JI['neck'],1]-length;ys=np.linspace(H.top,low-.05,40);ax,R_=shell(X,ys);from scipy.ndimage import map_coordinates
    ext=np.concatenate([R_,R_[:,:1]],1);rad=lambda a,y:map_coordinates(ext,[np.clip((H.top-y)/(H.top-ys[-1])*39,0,39),(a%(2*np.pi))/(2*np.pi)*72],order=1)
    for i in range(n):
        r1,r2,r3,r4=r.rand(4);s=1 if i%2 else -1;az=gap+(np.pi-gap)*((i>>1)+r1)/(n/2);fwd=r2<front and az<1.9;y0=ey+h*(start-.75*r3);y1=low+(.10+.18*r1)*length*(1 if fwd else .6);L=(y0-y1)*(.42+.25*r4);t0=r3*.0;yy=y0-(y0-y1-L)*(0,.45,1.)[i%3]*(.7+.3*r1);u=np.linspace(0,1,5);y=yy-L*u
        ne=T[JI['neck'],1]-.02;down=smooth((ne+.05-y)/.10);goal=.62+.25*r4 if fwd else max(az,2.05+.6*r1);a=s*(az*(1-down)+goal*down)+wave*6*np.sin(y*38+i)*.3;ra=rad(a,y)+thick*(.25+.75*r2)*(.4+.6*np.sin(np.pi*np.minimum(1,.3+.6*u)))+wave*np.sin(y*46+i*1.3)*.6
        p=np.stack([ax[0]+np.sin(a)*ra,y,ax[1]+np.cos(a)*ra],1);nn=np.stack([np.sin(a),0*a+.1,np.cos(a)],1);c,t=tint_(cols[int(r2*len(cols))],r);S.add(p,half*(.8+.5*r3),c,n=nn,temper=t,bone=hang(X,p))
def braid(X,S,cols,az=1.9,y0=-.25,length=.24,thick=.0150,front=True,seed=9,ribbon=0xd9534a,half=.0048):
    """Three locks over each other, and a ribbon at the end."""
    from wear import tube as _tube
    H=X['skull'];r=np.random.RandomState(seed);h=H.top-H.eye[1];T=X['rig'].T
    for s in(-1,1):
        yt=H.eye[1]+h*y0;ys=np.linspace(H.top,yt-length-.06,40);ax,R_=shell(X,ys);from scipy.ndimage import map_coordinates;ext=np.concatenate([R_,R_[:,:1]],1);rad=lambda a,y:map_coordinates(ext,[np.clip((H.top-y)/(H.top-ys[-1])*39,0,39),(a%(2*np.pi))/(2*np.pi)*72],order=1)
        def path(t):y=yt-length*t;ne=T[JI['neck'],1]-.01;d=smooth((ne+.06-y)/.10);a=s*(az*(1-d)+(.74 if front else 2.5)*d);q=np.minimum(rad(a,y),np.interp(y-ne,[-.06,.02],[9,.088]))+thick*.55;return np.stack([ax[0]+np.sin(a)*q,y,ax[1]+np.cos(a)*q],1),np.stack([np.sin(a),0*a,np.cos(a)],1)
        t=np.linspace(0,1,14);P,N=path(t);X['parts'].append(_tube(P,.72*thick*np.interp(t,[0,.1,.85,1],[.8,1,.8,.45]),8,1,under(X,cols,.6),4,lambda V:hang(X,V),'braid'))
        m=int(length/.0145)
        for j in range(m):
            for e in(-1,1):
                a=(j+(.5 if e>0 else 0))/m;w=thick*np.interp(a,[0,.1,.85,1],[.8,1,.8,.5]);u=np.linspace(0,1,5);tt=np.clip(a+(u-.2)*.075,0,1);p,n=path(tt);sd=np.cross(n,[0,1,0]);off=e*(1-2*u)*w*.92;q=p+sd*off[:,None]+n*(np.sqrt(np.maximum(0,w**2-off**2))*1.06+.001)[:,None]
                for z in range(2):c,te=tint_(cols[int(r.rand()*len(cols))],r);S.add(q+np.array([0,(z-.5)*.0055,0]),half*.85,c,n=n,temper=te,bone=hang(X,q))
        p,n=path(np.full(5,1.));c=p[0]
        for j in range(7):a=j/7*6.28;d=np.array([np.cos(a),np.sin(a)*.8-.25,.15]);u=np.linspace(0,1,5)[:,None];q=c+n[0]*.008+d*u*(.017+.010*(j%2));S.add(q,.0058,np.clip(hexa(ribbon)*(.8+.5*r.rand()),0,1),n=n,bone=hang(X,q))
def longbeard(X,S,cols,n=420,length=.19,line=0.,wide=1.,seed=17,half=.0042,fork=0.,curl=.0,fat=1.):
    """A beard that reaches the chest, and lies on it."""
    H=X['skull'];P,N=H.P,H.N;r=np.random.RandomState(seed);w=bearded(line);X['beard']=(w,under(X,cols,.66));t,b=scatter(w*(.35+.65*smooth((.004-_Y)/.02)),n,r);q=(P[t]*b[...,None]).sum(1);m=(N[t]*b[...,None]).sum(1);m/=np.linalg.norm(m,axis=1,keepdims=True);bx=(_P[t]*b[...,None]).sum(1);tip=H.eye[1]-(EYE[1]-CHINY)-length
    V=np.concatenate([z.v[np.unique(z.f)] for z in X['parts'] if z.kind in(1,2)]);V=V[(V[:,2]>.0)&(np.abs(V[:,0])<.16)];tr=cKDTree(V[:,:2]);z0=H.eye[2]
    for i in range(n):
        r1,r2,r3,r4=r.rand(4);s=np.sign(bx[i,0]) or 1;X_=abs(bx[i,0]);edge=ease(X_/.07);end=tip+length*(.42*edge+.38*r1**1.5);y0=q[i,1];L=(y0-end);late=(0,.30,.58)[i%3]*(.8+.4*r2);u=np.clip(late+(.46+.1*r3)*np.linspace(0,1,5),0,1);y=y0-L*u;x=q[i,0]*(1-.55*u**1.3*(1-.0*wide))*(1+.25*wide*np.sin(np.pi*u))+s*fork*u**1.5*.045+curl*np.sin(u*9+i)*.5
        free=ease(u/.35);zf=z0+.012+.030*np.sin(np.pi*np.minimum(1,.25+.6*u))*fat-.020*u+.012*(r2-.5)-1.2*np.maximum(0,np.abs(x)-.02)**1.35*3;z=q[i,2]*(1-free)+zf*free+m[i,2]*.004*np.sin(np.pi*np.minimum(1,u*2));_,j=tr.query(np.stack([x,y],1),8);z=np.maximum(z,np.where(y<H.eye[1]-(EYE[1]-CHINY)-.02,V[j,2].max(1)+.010+.012*r3,-9));p=np.stack([x,y,z],1);W=np.zeros((5,len(JN)));k=.95-.50*u**1.2;W[:,JI['head']]=k;W[:,JI['neck']]=(1-k)*.5;W[:,JI['spine']]=(1-k)*.5
        nn=np.stack([x*9,0*x+.1,0*x+1.],1);c,te=tint_(cols[int(r2*len(cols))],r);S.add(p,half*(.8+.5*r4)*(.7 if te else 1),c,n=nn,temper=te,face=True,bone=W)
def chinbeard(X,S,cols,n=170,length=.055,wide=.021,seed=19,half=.0030,point=1.):
    """A goatee: only the chin, and it comes to a point."""
    H=X['skull'];P,N=H.P,H.N;r=np.random.RandomState(seed);w=smooth((wide-_X)/.006)*smooth((-.0090-_Y)/.004)*smooth((_Z-.05)/.02)*_HEAD*smooth((_Y-(CHINY-LIP[1])+.016)/.006);X['beard']=(w*.9,under(X,cols,.62));t,b=scatter(w,n,r);q=(P[t]*b[...,None]).sum(1);m=(N[t]*b[...,None]).sum(1);m/=np.linalg.norm(m,axis=1,keepdims=True);bx=(_P[t]*b[...,None]).sum(1)
    for i in range(n):
        r1,r2,r3=r.rand(3);low=ease((LIP[1]-.012-bx[i,1])/.03);L=(.012+length*low)*(.65+.5*r1);u=np.linspace(0,1,5);p=q[i]+np.outer(u*L,[0,-1,.18])+m[i]*(.0045*np.sin(np.pi*np.minimum(1,.1+.7*u)))[:,None];p[:,0]=q[i,0]*(1-.75*point*u*low);d,nn=H.skin(p);p=np.where((((p-d)*nn).sum(1)<.0008)[:,None]&(p[:,1]>H.eye[1]-(EYE[1]-CHINY))[:,None],d+nn*.0011,p);c,te=tint_(cols[int(r2*len(cols))],r);S.add(p,half*(.75+.5*r3)*(.65 if te else 1),c,n=np.tile(m[i]+[0,0,.3],(5,1)),temper=te,face=True)
def sides(X,S,cols,n=150,a0=.95,y0=.50,y1=.02,line='man',seed=14,half=.0042,vol=1.,long=.30):
    """Only round the sides and the back: what is left under a hat, or round a bald crown."""
    H=X['skull'];r=np.random.RandomState(seed);h=H.top-H.eye[1];ey=H.eye[1];az_=np.abs(np.arctan2(H.P[:,0]-H.C[0],H.P[:,2]-H.C[2]));scalp_(X,cols,line);X['scalp']=(X['scalp'][0]*(1-smooth((H.P[:,1]-(ey+h*(y0+.03)))/.012))*smooth((az_-a0+.12)/.08) if a0>.3 else X['scalp'][0]*(1-smooth((H.P[:,1]-(ey+h*(y0-.10)))/.006)),X['scalp'][1])
    for i in range(n):
        r1,r2,r3=r.rand(3);a=a0+(2*np.pi-2*a0)*(i+r1)/n;q=min(a,2*np.pi-a);top=ey+h*(y0-(y0-y1)*.75*r2);y=np.maximum(top-h*long*(.7+.6*r3)*np.linspace(0,1,5),ey+h*(LINES[line](q)-.06));p=H.on(a+.10*(r2-.5)*np.linspace(0,1,5),H.rise(np.full(5,a),y),(.0025+.0065*np.sin(np.pi*np.linspace(.12,.95,5)))*vol);c,t=tint_(cols[int(r3*len(cols))],r);S.add(p,half*(.75+.5*r1)*(.7 if t else 1),c,temper=t)

def locks(X,S,cols,part=-.35,n=36,strands=9,end=-.02,hug=.128,wave=.20,half=.0050,seed=5,vol=1.,wide=.021,face=.66,open_=1.06,line='woman',turn_=.030,front=7,glints=(0x3f69ae,0xe8b050),shine=.05):
    """Loose hair in a few dozen heavy locks, each with a light back and dark edges, the way he would have seen them.
    end: where they stop, in metres from the joint of the neck. hug: how far out they may go below the ears. face, open_: how much of the forehead and of the cheeks stays free."""
    H=X['skull'];r=np.random.RandomState(seed);T=X['rig'].T;ne=T[JI['neck'],1];h=H.top-H.eye[1];ey=H.eye[1];scalp_(X,cols,line);ys=np.linspace(H.top,ne-.24,40);ax,R_=shell(X,ys);from scipy.ndimage import map_coordinates,gaussian_filter1d
    ext=np.concatenate([R_,R_[:,:1]],1);rad=lambda a,y:map_coordinates(ext,[np.clip((H.top-y)/(H.top-ys[-1])*39,0,39),(a%(2*np.pi))/(2*np.pi)*72],order=1);M_=25;u=np.linspace(0,1,M_);e0=float(H.rise(part,ey+h*(LINES[line](abs(part))+.015)));jobs=[]
    for j in np.argsort(np.abs((np.arange(n)+.5)/n*2-1))[::-1]:
        for lay in range(2):az=face+(2*np.pi-2*face)*((j+.25+.5*r.rand())/n);jobs.append((az if az<=np.pi else az-2*np.pi,lay,1.20-.12*r.rand()))
    # Those that frame the face begin at the hairline itself.
    for k in range(front):
        for s in(-1,1):jobs.append((s*(face-.10+.62*(1-k/front)+.06*r.rand()),1,e0+(1.12-e0)*(1-(k+.4)/front)))
    for az,lay,e1 in jobs:
        r1,r2,r3,r4=r.rand(4);s=1 if az>0 else -1;q=abs(az);y1=ne+end+(.030*r2-.012)+.012*smooth((1.25-q)/.45)+(.055 if lay==0 else 0)*r3;tt=.02+.10*r1 if lay else .22+.25*r1;st=part if e1<1.1 else part*(.4 if s*part<0 and q<1.5 else 1);N0=roll(H.C+_dir(st,e1),H.C+_dir(az,float(H.rise(az,ey+h*.50))),smooth(u/.38),H.C)
        up=H.C+N0*H.reach(N0)[:,None];yd=ey+h*.50+(y1-ey-h*.50)*np.clip((u-.34)/.66,0,1);ph=r4*6.28;amp=wave*(.5+.7*r2)*smooth((u-.25)/.5);back=s*(open_+(q-face)*(np.pi-open_)/(np.pi-face)) if q>face else s*open_;ad=mixed(az,back,smooth((u-.34)/.30))+amp*np.sin(u*(7.5+2*r3)+ph)*(.55+.45*q/3);d=np.stack([np.sin(ad),0*ad,np.cos(ad)],1);low=smooth((ey-.055-yd)/.05)
        skull_=H.on(ad,H.rise(ad,np.maximum(yd,ey-.05)));rs_=np.hypot(skull_[:,0]-ax[0],skull_[:,2]-ax[1]);rr=mixed(rs_,np.minimum(np.maximum(rad(ad,yd),rs_*.94),hug),low);body_=(.008+.016*np.sin(np.pi*np.clip((u-.12)/.95,0,1))+.006*np.sin(u*9+ph)+(.008 if lay else 0))*vol;rr=rr+body_+turn_*smooth((u-.84)/.16)*(1 if r3>.35 else -.8)
        down=np.stack([ax[0]+d[:,0]*rr,yd,ax[1]+d[:,2]*rr],1);k=smooth((u-.22)/.24)[:,None];C=(up+N0*(body_*smooth(.25+u/.16))[:,None])*(1-k)+down*k;E_=C[[0,-1]];C=gaussian_filter1d(C,1.7,axis=0,mode='nearest');C[[0,-1]]=E_;nn=N0*(1-k)+(d+[0,.12,0])*k;nn/=np.linalg.norm(nn,axis=1,keepdims=True);tg=np.gradient(C,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True);sd=np.cross(tg,nn);sd/=np.linalg.norm(sd,axis=1,keepdims=True)
        W_=wide*(.75+.5*r2)*(.40+.60*np.sin(np.pi*np.clip(.12+u*.80,0,1)))*(1-.52*smooth((u-.78)/.22));base=lean_(hexa(cols[int(r3*997)%len(cols)]),r,.28)
        for e_ in range(strands):
            e=(e_+.5)/strands*2-1;off=C+sd*(W_*e)[:,None]*.9+nn*(W_*.42*np.sqrt(max(0,1-e*e))-.002)[:,None];pieces=3
            for p_ in range(pieces):
                t0=max(tt*.9,tt+(1-tt)*(p_+.35*r.rand()-.12)/pieces);t1=min(1,t0+(1-tt)*(.42+.12*r.rand()))
                if t1-t0<.1:continue
                g=np.linspace(t0,t1,5);P=np.stack([np.interp(g,u,off[:,i]) for i in range(3)],1);Nn=np.stack([np.interp(g,u,nn[:,i]+sd[:,i]*e*.55) for i in range(3)],1);mid=(t0+t1)/2;light=(.60+.60*max(0,1-abs(e+.15)*1.05)+.20*np.sin(mid*8+ph))*(1.10-.38*smooth((mid-.55)/.4)*(r4>.5));c=lean_(np.clip(base*light,0,1),r,.34);te=0.
                if r.rand()<shine:c=lean_(hexa(glints[int(r.rand()*len(glints))]),r,.5)
                elif abs(e)>.80 and r.rand()<.65:c=c*.38+np.array([.01,.02,.06]);te=-.9*(r.rand()<.4)
                elif abs(e+.1)<.35 and r.rand()<.30:c=np.clip(c*1.25+.05,0,1);te=.9
                S.add(P,half*(.75+.5*r.rand())*(1-.25*smooth((mid-.7)/.3)),c,n=Nn,temper=te,bone=hang(X,P,k=2.2))
