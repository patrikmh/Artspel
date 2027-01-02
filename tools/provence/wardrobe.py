"""What people had on in Saint-Rémy in 1889. The cut comes from the free
garments of MakeHuman, let out, lengthened and dyed corner by corner; skirts,
shawls and hats are made here. way: how the brush follows the cloth."""
from hair import *
from hair import _f,_P,_HEAD
def piece(X,name,way='down'):
    q=cloth('outfit_'+name,X['v'],X['rig'],None);q.vu=np.zeros((len(q.v),2));q.vu[q.f.reshape(-1)]=q.uv[q.t.reshape(-1)]*[1,-1]+[0,1];q.way=way;q.name=name;X['gone'][q.gone]=True;q.uv=q.t=None;return q
def part(X,q,col=None,way=None,name=None):
    if col is not None:q.col[:]=hexa(col) if isinstance(col,int) else col
    if way:q.way=way
    if name:q.name=name
    X['parts'].append(q);return q
def box(q,x0,y0,x1,y1):u=q.vu;return (u[:,0]>=x0)&(u[:,0]<=x1)&(u[:,1]>=y0)&(u[:,1]<=y1)
def paint(q,m,c):q.col[m]=hexa(c) if isinstance(c,int) else c
def legs_(q):return q.w[:,[JI[n] for n in('hiR','hiL','knR','knL','anR','anL')]].sum(1)
def arms_(q):return q.w[:,[JI[n] for n in('shR','shL','elR','elL','wrR','wrL')]].sum(1)
def fores_(q):return q.w[:,[JI[n] for n in('elR','elL','wrR','wrL')]].sum(1)
def whole(q,m):
    """Islands that are mostly inside a mask."""
    k=np.bincount(q.isl,m.astype(float))/np.maximum(1,np.bincount(q.isl));return k[q.isl]>.5
def grow(q,d,m=None,it=10):
    """Cloth stands off the body a little, more where it is heavy."""
    n=normals(q.v,q.f);_,inv=np.unique(np.round(q.v,5),axis=0,return_inverse=True);inv=inv.ravel();c=np.bincount(inv);N=np.stack([np.bincount(inv,n[:,i])/c for i in range(3)],1)[inv];N/=np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True));q.v=q.v+N*(d if m is None else np.where(m,d,0))[...,None] if np.ndim(d) or m is not None else q.v+N*d;return q
def sack(X,coat,trousers,shirt=0xf3ecd6,vest=None,tie=None,ease_=.006,lapel=None,cuffs=None,buttons=None):
    """A short jacket with lapels, a waistcoat and trousers."""
    q=piece(X,'male_elegantsuit01');leg=legs_(q)>.5;leg=whole(q,leg);paint(q,np.ones(len(q.v),bool),coat);paint(q,leg,trousers);sh=box(q,.335,0,.495,.085)|box(q,.335,0,.425,.19)|box(q,.315,.09,.40,.47)|box(q,.89,.39,.935,.47);sh&=~leg&((np.abs(q.v[:,0])<.085)|(fores_(q)>.5));paint(q,sh,shirt);front=sh&(q.v[:,2]>.03)&(np.abs(q.v[:,0])<.08)
    T=X['rig'].T;y1=T[JI['neck'],1]
    if vest is not None:paint(q,front&(q.v[:,1]<y1-.135+.35*np.abs(q.v[:,0])),vest)
    small=box(q,.88,.24,.93,.40);paint(q,small,buttons if buttons is not None else 0x6a4a2c);grow(q,ease_*smooth((q.v[:,1]-.02)/.06),~sh);q.leg=leg;q.shirt=sh;part(X,q);return q
def outwards(P,F_,ring=True):
    """The brush lays its paint on the side that can be seen."""
    c=P.mean(0) if ring else np.array([0,0,.015]);o=P-c;o[:,1]*=0 if not ring or np.ptp(P[:,1])>.02 else 1;return F_ if (normals(P,F_)*o).sum()>0 else F_[:,::-1]
def loft(rows,n,f,w,col,X=None,name='loft',way='down',kind=CL,close=True,two=False):
    """Rings on top of each other. f(u,v) gives places, w(places) the bones."""
    P,F_,U=grid(f,n,rows);F_=outwards(P,F_,close);q=Part(kind,P,w(P),F_,col=hexa(col) if isinstance(col,int) else col,name=name);q.way=way;q.sheet=two;q.U=U
    # Round things are closed without a seam in the light.
    if close:
        a=np.arange(rows+1)*(n+1);b=a+n;N=normals(P,F_);m=N[a]+N[b];m/=np.maximum(1e-9,np.linalg.norm(m,axis=1,keepdims=True));N[a]=N[b]=m;q.n=N
    if X is not None:X['parts'].append(q)
    return q
def outline(X,ys,ax,pad=.0,win=.022,pick=None,kinds=(CL,SK)):
    A=[JI[n] for n in('shR','shL','elR','elL','wrR','wrL')];V=np.concatenate([q.v[(lambda u:u[q.w[u][:,A].sum(1)<.30])(np.unique(q.f))] for q in X['parts'] if q.kind in kinds]+([X['P'][X['under']]] if 'under' in X else []))
    if pick is not None:V=V[pick(V)]
    return hull(V,np.ones(len(V),bool),ax,ys,72,win)+pad
def longskirt(X,col,hem=.055,start=1.03,flare=.30,ease_=.022,folds=15,deep=.020,trim=None,trim_h=.05,band=None,seed=1,train=.0,n=72,rows=26,name='skirt'):
    """Gathered at the waist, over a petticoat, down to the shoes."""
    from scipy.ndimage import map_coordinates,gaussian_filter
    ax=np.array([0,.004]);ys=np.linspace(start,hem,40);H=outline(X,ys,ax,pick=lambda V:(np.abs(V[:,0])<.25));hip=np.maximum.accumulate(gaussian_filter(H,(1.5,2),mode=('nearest','wrap')),0);k=np.linspace(0,1,40)[:,None];hip=np.maximum(hip,hip[min(39,int((start-.86)/(start-hem)*39))]*(1+0*k));rnd=np.random.RandomState(seed);ph=rnd.rand(4)*6.3
    def f(u,v):
        a=(u-.5)*2*np.pi;y=start+(hem-start)*v;r=map_coordinates(np.concatenate([H[:8],hip[8:]],0) if False else np.concatenate([hip,hip[:,:1]],1),[v*39,(a%(2*np.pi))/(2*np.pi)*72],order=1);r0=map_coordinates(np.concatenate([H,H[:,:1]],1),[np.minimum(v,.02)*39,(a%(2*np.pi))/(2*np.pi)*72],order=1);t=smooth(v/.16);r=r0*(1-t)+r*t+ease_*smooth(v/.10);fall=np.clip((v-.10)/.90,0,1);r=r*(1+flare*fall**1.15)+.055*flare/.3*fall;r=r*(1+train*fall**2*np.clip(-np.cos(a),0,1))
        w=np.sin(a*folds+.9*np.sin(a*3+ph[0])+ph[1])+.45*np.sin(a*(folds*2-3)+ph[2]+v*1.3);r=r+deep*(.25+.75*fall)*smooth(v/.07)*np.sign(w)*np.abs(w)**.8*.62
        return np.stack([ax[0]+np.sin(a)*r,y,ax[1]+np.cos(a)*r*.94],1)
    w=lambda P:ringw(np.arctan2(P[:,0],P[:,2]),P[:,1],start-.02,start-.20)
    q=loft(rows,n,f,w,col,X,name,two=True)
    if trim is not None:q.col[q.v[:,1]<hem+trim_h]=hexa(trim)
    X['gone'][(X['P'][:,1]<start-.03)&(X['P'][:,1]>max(.28,hem+.05))&(WB[:,[JI['shR'],JI['shL'],JI['elR'],JI['elL'],JI['wrR'],JI['wrL']]].sum(1)<.1)&(WB[:,18:48].sum(1)<.01)]=True;X['skirted']=hem;return q
def bodice(X,col,trim=None,sleeve=None,base='female_elegantsuit01',ease_=.004,puff_=.012,rolled=None,collar=None):
    """A fitted jacket with a small standing collar."""
    q=piece(X,base);sk=whole(q,(q.v[:,1]<.80));q.keep(~sk[q.f].all(1));paint(q,np.ones(len(q.v),bool),col);y=X['rig'].T[JI['shR'],1]
    if sleeve is not None:paint(q,arms_(q)>.55,sleeve)
    grow(q,ease_+puff_*np.exp(-((q.v[:,1]-y+.055)/.06)**2)*(arms_(q)>.35));part(X,q);return q
def cuff(X,col,at=.0,wide=.035,pad=.010,name='cuff',rows=3,turned=True,both=('R','L')):
    """A band round the wrist, or wherever the sleeve has been rolled up to."""
    V=np.concatenate([q.v[np.unique(q.f)] for q in X['parts'] if q.kind==CL]);W_=np.concatenate([q.w[np.unique(q.f)] for q in X['parts'] if q.kind==CL])
    for k in both:
        e,w=X['rig'].T[JI['el'+k]],X['rig'].T[JI['wr'+k]];d=(w-e)/np.linalg.norm(w-e);L=np.linalg.norm(w-e);o=e+d*(L*(1-at)-wide);near=(W_[:,JI['el'+k]]+W_[:,JI['wr'+k]]>.3);t=(V-o)@d;m=near&(np.abs(t-wide/2)<wide*.9);x=np.cross(d,[0,0,1.]);x/=np.linalg.norm(x);z=np.cross(x,d);c=V[m];a=np.arctan2((c-o)@x,(c-o)@z);rr=np.linalg.norm((c-o)-np.outer((c-o)@d,d),axis=1);A=np.linspace(-np.pi,np.pi,25);R_=np.array([np.percentile(rr[np.abs((a-q+np.pi)%(2*np.pi)-np.pi)<.5],85) if (np.abs((a-q+np.pi)%(2*np.pi)-np.pi)<.5).sum()>3 else np.median(rr) for q in A]);R_[-1]=R_[0]
        def f(u,v):r=np.interp(u,np.linspace(0,1,25),R_)+pad*np.array([.35,1,1,.35])[np.minimum(3,(v*3.0001).astype(int))];a_=(u-.5)*2*np.pi;return o+np.outer(wide*v,d)+np.outer(np.sin(a_)*r,x)+np.outer(np.cos(a_)*r,z)
        def wt(P):W=np.zeros((len(P),len(JN)));W[:,JI['el'+k]]=.45 if at<.3 else 1;W[:,JI['wr'+k]]=.55 if at<.3 else 0;return W
        loft(3,18,f,wt,col,X,name,'round',two=True)
def collar(X,col,y0=-.012,high=.045,r0=.064,r1=.060,pad=.010,open_=0.,name='collar',lean=.0,way='round'):
    """Something round the neck: stands by itself, open in front or not."""
    T=X['rig'].T[JI['neck']]
    def f(u,v):a=open_+(2*np.pi-2*open_)*u;r=r0+(r1-r0)*v+pad*np.sin(v*np.pi);return np.stack([np.sin(a)*r,T[1]+y0+high*v+lean*np.cos(a),T[2]+.006+np.cos(a)*r*1.06],1)
    def w(P):W=np.zeros((len(P),len(JN)));k=smooth((P[:,1]-T[1]+.005)/.05);W[:,JI['neck']]=.55*k;W[:,JI['spine']]=1-.55*k;return W
    return loft(5,40,f,w,col,X,name,way,close=open_==0.,two=True)
def only(n):
    def w(P):W=np.zeros((len(P),len(JN)));W[:,JI[n]]=1;return W
    return w
def neckerchief(X,col,y0=.0,thick=.014,ends=(.055,.10),seed=2):
    """Tied once, with the two ends sticking out."""
    T=X['rig'].T[JI['neck']]
    def w(P):W=np.zeros((len(P),len(JN)));k=smooth((P[:,1]-T[1]-.005)/.05);W[:,JI['neck']]=.5*k;W[:,JI['spine']]=1-.5*k;return W
    for i in range(2):
        def f(u,v):a=(u-.5)*2*np.pi;b=v*2*np.pi;r=.066+.007*i+thick*(1+.9*np.cos(b))+.003*np.sin(a*5+b+seed);return np.stack([np.sin(a)*r,T[1]+y0-.004+.019*i+.017*np.sin(b)-.016*np.cos(a)+.003*np.sin(a*3+i*2),T[2]+.010+np.cos(a)*r*1.10],1)
        loft(8,36,f,w,col,X,'kerchief','round')
    z=front(X,np.array([[0,T[1]+y0-.030,0.]]),.008)[0]
    k=ball(z,[.019,.017,.015],hexa(col)*.92,CL,'spine',9,6);k.way='round';X['parts'].append(k)
    for s,L in((-1,ends[0]),(1,ends[1])):
        def f(u,v):x=s*(.006+.030*v)+(u-.5)*(.020+.045*v);y=z[1]-.006-L*v;p=front(X,np.stack([x,y,0*x],1),.007,k=6);p[:,2]=np.maximum(p[:,2],z[2]-.02*v)+.004*np.sin(u*6+v*4);return p
        loft(7,6,f,only('spine'),col,X,'kerchief','down',close=False,two=True)
# ——— Hats. line: metres above the eyes. ———
def hatsize(X,line,hair_=.010):
    H=X['skull'];y=H.eye[1]+line;a=np.linspace(0,2*np.pi,72,endpoint=False);p=H.on(a,H.rise(a,np.full(72,y)));return y,np.abs(p[:,0]).max()+hair_,(p[:,2].max()-p[:,2].min())/2+hair_,(p[:,2].max()+p[:,2].min())/2
def hat(X,rows,line=.052,tilt=0.,cock=0.,hair_=.010,n=40,way='round',name='hat',bend=None,kind=CL):
    """rows: [height, width, colour, (forward)] with 1 = as wide as the head."""
    y,w,d,c=hatsize(X,line,hair_);R_=turn([1,0,0],tilt)@turn([0,0,1],cock);rows=[(*r,0.)[:4] for r in rows];m=len(rows)-1;Y=np.array([r[0] for r in rows]);S_=np.array([r[1] for r in rows]);Fw=np.array([r[3] for r in rows])
    def f(u,v):
        i=np.round(v*m).astype(int);a=(u-.5)*2*np.pi;x=np.sin(a)*(w+(S_[i]-1)*.10);z=np.cos(a)*(d+(S_[i]-1)*.10)+Fw[i];h=Y[i].copy();p=np.stack([x*(S_[i]>0),h,z*(S_[i]>0)+Fw[i]*(S_[i]<=0)],1)
        if bend is not None:p=bend(p,a,i,w,d)
        return p@R_.T+[0,y,c]
    q=loft(m,n,f,only('head'),0xffffff,X,name,way,two=True);i=np.round(q.U[:,1]*m).astype(int);q.col=np.array([hexa(r[2]) for r in rows])[i];q.kind=kind;X['hat']=dict(y=y,w=w,d=d,c=c,R=R_);return q
def under_hat(X,S,line,keep=.0):
    """Hair does not grow through a hat: what would be inside it is left out."""
    y=X['skull'].eye[1]+line+keep;S_=Strands()
    for i in range(len(S.p)):
        if S.keep[i] or S.face[i] or S.p[i][0,1]<y and S.p[i][:,1].max()<y+.012:
            for k in('p','w','c','n','t','face','bone','keep'):getattr(S_,k).append(getattr(S,k)[i])
    return S_

# ——— What is drawn on the cloth ———
class Onto:
    """Everything somebody has on, as seen from outside."""
    def __init__(s,X,skip=('shoes',),arms=True):
        V=[];F_=[];W_=[];o=0
        for q in X['parts']:
            if q.kind not in(CL,LE) or q.name in skip:continue
            V.append(q.v);F_.append(q.f+o);W_.append(q.w);o+=len(q.v)
        s.V=np.concatenate(V);s.F=np.concatenate(F_);s.W=np.concatenate(W_)
        if not arms:a=s.W[:,[JI[n] for n in('shR','shL','elR','elL','wrR','wrL')]].sum(1);s.F=s.F[a[s.F].max(1)<.62]
        s.N=normals(s.V,s.F);_,inv=np.unique(np.round(s.V,5),axis=0,return_inverse=True);inv=inv.ravel();N=np.stack([np.bincount(inv,s.N[:,i]) for i in range(3)],1)[inv];s.N=N/np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True));s.sc=rs.EmbreeScene();TriangleMesh(s.sc,s.V[s.F].astype(np.float32))
    def hit(s,o,d):
        o=np.atleast_2d(np.asarray(o,float));d=np.broadcast_to(np.asarray(d,float),o.shape);r=s.sc.run(o.astype(np.float32).copy(),d.astype(np.float32).copy(),output=True);t=r['primID'];ok=t>=0;u,v=r['u'],r['v'];f=s.F[np.where(ok,t,0)];b=np.stack([1-u-v,u,v],1)[...,None];mix_=lambda a:(a[f]*b).sum(1);n=mix_(s.N);n=np.where((n*d).sum(1,keepdims=True)>0,-n,n);return mix_(s.V),n,mix_(s.W),ok
def ink(X,S,pts,col=0x1b2c5e,half=.0036,way='front',lift=.0040,part=.058,loose=.0016,sleeve=False,seed=None,skip=('shoes',)):
    """A line he draws: lapels, pockets, seams. pts: where, as seen from the front, the back or from all round (angle, height)."""
    key=('onto_',way in('front','back') and not sleeve,skip,len(X['parts']));O=X.get(key)
    if O is None:O=X[key]=Onto(X,skip,not key[1])
    # The lines are drawn on Vincent. On everybody else they move with the shoulders and the neck.
    T=X['rig'].T;r=np.random.RandomState(len(S.p)+7 if seed is None else seed);p=np.array(pts,float);p[:,1]=np.interp(p[:,1],[0,.90,1.3223,1.4213,1.9],[0,.90,T[JI['shR'],1],T[JI['neck'],1],T[JI['neck'],1]+.48])
    if way!='round':p[:,0]*=1+(abs(T[JI['shR'],0])/.1763-1)*smooth((p[:,1]-.8)/.3)
    t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p*([.12,1] if way=='round' else [1,1]),axis=0),axis=1))];n=max(1,int(round(t[-1]/part)));c0=hexa(col) if isinstance(col,(int,np.integer)) else np.asarray(col)
    from scipy.interpolate import PchipInterpolator
    C=PchipInterpolator(t,p) if len(p)>2 else (lambda q:p[0]+(p[1]-p[0])*(q/t[-1])[:,None])
    for i in range(n):
        a=np.linspace(max(0,i-.12*r.rand()),min(n,i+1+.12*r.rand()),5)/n*t[-1];q=C(a)+loose*(r.rand(5,2)-.5)*([8,1] if way=='round' else [1,1])
        if way=='round':d=np.stack([np.sin(q[:,0]),0*q[:,0],np.cos(q[:,0])],1);P_,N_,W_,ok=O.hit(d*1.2+np.stack([0*q[:,0],q[:,1],0*q[:,0]],1),-d)
        else:s_=1 if way=='front' else -1;P_,N_,W_,ok=O.hit(np.stack([q[:,0],q[:,1],np.full(5,1.2*s_)],1),[0,0,-s_])
        if not ok.all():continue
        if np.abs(np.diff(P_,axis=0)).max()>.05 or np.abs(W_-W_[2]).sum(1).max()>.9:continue
        c,_=tint_(c0,r,.0,.0,.5);S.add(P_+N_*lift,half*(.8+.4*r.rand()),c,n=N_,temper=1.25,bone=W_)
def buttons(X,S,pts,col=0x2c4f7e,r_=.0085,shine_=None,way='front'):
    """A round dab, and a light one on top."""
    for x,y in pts:
        ink(X,S,[[x-r_,y-r_*.2],[x+r_,y+r_*.2]],col,r_*.95,way,.0055,1.,0.)
        ink(X,S,[[x-r_*.6,y+r_*.25],[x+r_*.45,y+r_*.5]],shine_ if shine_ is not None else np.clip(hexa(col)*1.7+.12,0,1),r_*.34,way,.0085,1.,0.)
def around(a,y,turn_=1.,n=9):
    """Corners for a line that goes round the body from one angle to another."""
    return [[q,y if np.isscalar(y) else y(q)] for q in np.linspace(a,a+turn_*2*np.pi,n)]
# ——— More garments ———
def jackets_(q):
    """Legs, jacket, shirt, tie and buttons of a suit made of separate pieces."""
    n=np.bincount(q.isl);leg=np.isin(q.isl,[k for k in range(len(n)) if legs_(q)[q.isl==k].mean()>.45]);small=(n[q.isl]<=289)&~leg;return leg,small
def longcoat(X,coat,trousers,shirt=0xf3ecd6,tie=None,metal=0xd9a441,hem=.46,start=1.0,flare=.14,flute=.012,ease_=.016,lapel=None,base='toigo_male_double-breasted_suit',seed=2,puffy=.006):
    """Double rows of brass, and skirts that swing round the knees."""
    q=piece(X,base);leg,small=jackets_(q);n=np.bincount(q.isl);paint(q,np.ones(len(q.v),bool),coat);paint(q,leg,trousers);paint(q,small,metal);sh=np.zeros(len(q.v),bool)
    for k in np.unique(q.isl[~leg]):
        m=q.isl==k;c=q.v[m].mean(0)
        if n[k]<700 and c[1]>1.28 and c[2]>.04 and abs(c[0])<.03:sh|=m;paint(q,m,shirt if n[k]>200 else (tie if tie is not None else shirt))
    jac=~leg&~small&~sh;grow(q,puffy,jac);body=jac&(arms_(q)<.25)&(np.abs(q.v[:,0])<.26);sk=q.v[leg]
    if hem:skirtify(q,body,X['rig'],hem,start,ease=ease_,flare=flare,flute=flute,seed=seed,legs=np.concatenate([sk,q.v[body&(q.v[:,1]<start)]]))
    J=q.v[jac&(arms_(q)<.3)];J=J[J[:,2]>0];tr=cKDTree(J[:,:2])
    for k in np.unique(q.isl[small]):
        m=q.isl==k;c=q.v[m].mean(0)
        if c[2]>0 and abs(c[0])<.12 and c[1]<1.2:_,i=tr.query(c[:2],4);q.v[m]+=[0,0,J[i,2].max()+.003-c[2]]
    q.leg=leg;q.shirt=sh;q.jac=jac;part(X,q);return q
def simple(X,shirt,trousers,base='male_casualsuit03',ease_=.006,legs=None,only_=None):
    """A shirt or a blouse, and trousers."""
    q=piece(X,base);leg=whole(q,legs_(q)>.5);paint(q,~leg,shirt);paint(q,leg,trousers);grow(q,ease_,~leg)
    if legs:grow(q,legs,leg)
    q.leg=leg
    if only_=='shirt':q.keep(~leg[q.f].all(1))
    if only_=='trousers':q.keep(leg[q.f].all(1))
    part(X,q);return q
def openjacket(X,coat,shirt,trousers,lapel=None,ease_=.007,vest=None):
    """An unbuttoned working jacket over a shirt."""
    q=piece(X,'male_casualsuit05');n=np.bincount(q.isl);leg=whole(q,legs_(q)>.5);paint(q,np.ones(len(q.v),bool),coat);paint(q,leg,trousers)
    for k in np.unique(q.isl[~leg]):
        m=q.isl==k;c=q.v[m].mean(0)
        if 200<n[k]<330:paint(q,m,lapel if lapel is not None else shirt)
        elif 330<=n[k]<500:paint(q,m,vest if vest is not None else shirt)
    jac=~leg&(n[q.isl]>1000);grow(q,ease_,jac);q.leg=leg;q.jac=jac;part(X,q);return q
def near_w(X,names=None,k=4):
    """Whatever lies on the cloth follows the cloth."""
    V=np.concatenate([q.v[np.unique(q.f)] for q in X['parts'] if q.kind in(CL,LE) and q.name!='shoes']);W=np.concatenate([q.w[np.unique(q.f)] for q in X['parts'] if q.kind in(CL,LE) and q.name!='shoes']);a=W[:,[JI[n] for n in('shR','shL','elR','elL','wrR','wrL')]].sum(1)<.3;V,W=V[a],W[a];t=cKDTree(V)
    def w(P):d,i=t.query(P,k);g=1/np.maximum(d,.002)**2;g/=g.sum(1,keepdims=True);return (W[i]*g[...,None]).sum(1)
    return w
def belt(X,col,y=.985,high=.040,pad=.008,kind=LE,buckle=None,tilt=.0,name='belt'):
    """Round the waist, over everything."""
    from scipy.ndimage import map_coordinates
    ys=np.linspace(y+high,y-high,8);H=outline(X,ys,np.array([0,.0]),pad,pick=lambda V:np.abs(V[:,0])<.205);ext=np.concatenate([H,H[:,:1]],1);w=near_w(X)
    def f(u,v):a=(u-.5)*2*np.pi;yy=y+high*(.5-v)+tilt*np.cos(a);r=map_coordinates(ext,[np.clip((y+high-yy)/(2*high)*7,0,7),(a%(2*np.pi))/(2*np.pi)*72],order=1)+.004*np.sin(v*np.pi);return np.stack([np.sin(a)*r,yy,np.cos(a)*r],1)
    q=loft(3,48,f,w,col,X,name,'round',kind)
    if buckle is not None:z=f(np.array([.5]),np.array([.5]))[0];b=ball(z+[0,0,.004],[.020,.018,.006],hexa(buckle),ME,'spine',8,6);b.way='round';X['parts'].append(b)
    return q
def strap(X,pts,col,wide=.030,lift=.008,way='front',n=26,name='strap'):
    """A flat band laid over the clothes between points seen from the front or the back."""
    O=Onto(X,arms=False);p=np.array(pts,float);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];q=np.stack([np.interp(np.linspace(0,t[-1],n),t,p[:,i]) for i in(0,1)],1);d=np.gradient(q,axis=0);d/=np.linalg.norm(d,axis=1,keepdims=True);sd=np.stack([-d[:,1],d[:,0]],1);s_=1 if way=='front' else -1;V=[];W=[]
    for e in(-1,-.33,.33,1):
        o=q+sd*e*wide/2;P_,N_,W_,ok=O.hit(np.stack([o[:,0],o[:,1],np.full(n,1.2*s_)],1),[0,0,-s_]);P_[~ok]=np.nan;V.append(P_+N_*lift);W.append(W_)
    V=np.array(V);W=np.array(W);good=~np.isnan(V).any((0,2));V=V[:,good];W=W[:,good];m=V.shape[1];i=np.arange(3)[:,None]*m+np.arange(m-1)[None];i=i.ravel();f=np.concatenate([np.stack([i,i+1,i+m+1],1),np.stack([i,i+m+1,i+m],1)]);g=Part(LE,V.reshape(-1,3),W.reshape(-1,len(JN)),outwards(V.reshape(-1,3),f,False),col=hexa(col),name=name);g.sheet=True;g.way='down';X['parts'].append(g);return g
def headcloth(X,col,low=-.19,face=(.62,.80,.50),pad=.012,hair_=.012,fall=.05,ends=.16,tie=True,name='shawl',edge=.052):
    """A shawl over the head: it frames the face, goes down over the ears and is tied under the chin."""
    from scipy.ndimage import map_coordinates,gaussian_filter
    H=X['skull'];T=X['rig'].T;ey=H.eye[1];yt=H.top+.004;ne=T[JI['neck'],1];yb=ne-fall;ys=np.linspace(yt,yb,40);ax,R_=shell(X,ys,0,.016);R_=gaussian_filter(np.maximum(R_,np.maximum.accumulate(R_*.90,0)),(1.5,2),mode=('nearest','wrap'));ext=np.concatenate([R_,R_[:,:1]],1)
    def open_(y):
        # How far the cloth is pulled away from the middle of the face.
        t=(y-ey);o=np.interp(t,[-.19,-.135,-.105,-.06,0,.045],[.10,.16,face[2],face[1],face[1]-.03,face[0]]);k=np.clip((t-edge+.030)/.052,0,1);return o*np.sqrt(1-k**2)
    def f(u,v):
        y=yt+(yb-yt)*v**.9;o=open_(y);a=o+(2*np.pi-2*o)*u;r=map_coordinates(ext,[np.clip((yt-y)/(yt-yb)*39,0,39),(a%(2*np.pi))/(2*np.pi)*72],order=1);r=r+hair_+pad*smooth((yt-y)/.03)+.0035*np.sin(a*7+y*40)*smooth((yt-y)/.06);cap=np.sqrt(np.clip(1-(1-np.clip((yt-y)/.050,0,1))**2,0,1));edge_=np.minimum(u,1-u);r=r+.006*np.exp(-(edge_/.02)**2)*(o>0);c=ax[1]*(1)+(H.C[2]-ax[1])*smooth((y-ne)/.05)*0;return np.stack([ax[0]+np.sin(a)*r*cap,y+.003*(1-cap),c+np.cos(a)*r*cap],1)
    def w(P):return hang(X,P)
    q=loft(40,64,f,w,col,X,name,'down',close=False,two=True);X['hat']=dict(y=ey+edge)
    if tie:
        c=np.array([0,ne+.006,ax[1]+float(map_coordinates(ext,[[39*.86],[0]],order=1)[0])+hair_+pad+.006]);k=ball(c,[.020,.016,.014],hexa(col)*.9,CL,'neck',9,6);k.way='round';k.w=hang(X,k.v);X['parts'].append(k)
        for s in(-1,1):
            def g(u,v):x=c[0]+s*(.008+.045*v)+(u-.5)*(.022+.050*v);y=c[1]-.006-ends*v;p=front(X,np.stack([x,y,0*x],1),.010,k=6);p[:,2]=np.maximum(p[:,2],c[2]-.05*v)+.004*np.sin(u*6+v*5);return p
            loft(8,6,g,lambda P:hang(X,P),col,X,name,'down',close=False,two=True)
    return q
def knot(X,at,col,size=.018,tails=((-.03,-.10),(.03,-.09)),bone='head',back=True):
    """Where a kerchief is tied, with its two corners."""
    c=np.asarray(at,float);k=ball(c,[size,size*.8,size*.75],hexa(col)*.92,CL,bone,9,6,'kerchief');k.way='round';X['parts'].append(k);z=-1 if back else 1
    for dx,dy in tails:
        def g(u,v):x=c[0]+dx*v+(u-.5)*(.012+.050*v);return np.stack([x,c[1]+dy*v,c[2]+z*(.004+.020*np.sin(v*2.2))+.004*np.sin(u*7+v*5)],1)
        loft(6,5,g,only(bone),col,X,'kerchief','down',close=False,two=True)
# ——— Hats ———
def tophat(X,col,band,line=.050,high=.175,brim=.62,tilt=-.03,cock=0.,slump=.010):
    """A tall one that has been out in every kind of weather."""
    d=hexa(col);dark=0x0c1228
    def bend(p,a,i,w,dp):
        k=np.clip(p[:,1]/high,0,1);p=p.copy();p[:,0]+=slump*np.sin(k*5.2);p[:,2]+=slump*.8*np.cos(k*4.1)-slump*.8;out=np.clip((np.hypot(p[:,0]/w,p[:,2]/dp)-1.05)/.5,0,1)*(p[:,1]<.03);p[:,1]+=out*(.016*np.abs(np.sin(a))**1.5-.010*np.cos(a)**2);return p
    return hat(X,[(-.002,.90,dark),(-.003,1.0,dark),(-.004,1+brim*.6,dark),(-.003,1+brim,dark),(.005,1+brim+.03,col),(.008,1+brim*.55,col),(.010,1.05,col),(.014,1.02,band),(.036,1.00,band),(.039,1.00,col),(high*.5,.99,col),(high*.85,1.06,col),(high-.004,1.10,col),(high+.002,1.05,col),(high+.001,.5,col),(high,0,col)],line,tilt,cock,bend=bend)
@topping
def strawhat(X,line=.050,brim=1.35,high=.095,tilt=-.05,cock=.03,band=0x7a3a2a,cols=(0xe9c44a,0xd9a52e,0xf2dc84,0xb98424),droop=.022,seed=3,rag=1.,S=None):
    """Plaited, sunburnt, and torn along the edge."""
    c,d,l,k=cols;r=np.random.RandomState(seed);ph=r.rand(3)*6.3
    def bend(p,a,i,w,dp):
        out=np.clip((np.hypot(p[:,0]/w,p[:,2]/dp)-1.05)/(brim*.55),0,1.3)*(p[:,1]<.02);p=p.copy();p[:,1]+=out*(-droop+.010*np.sin(a*2+ph[0])+.006*np.sin(a*3+ph[1]));return p
    q=hat(X,[(-.002,.90,k),(-.002,1.0,k),(-.003,1+brim*.5,k),(-.004,1+brim,d),(.001,1+brim+.03,l),(.004,1+brim*.72,c),(.006,1+brim*.40,d),(.008,1.06,c),(.012,1.03,band),(.030,1.01,band),(.032,1.02,c),(high*.6,.99,d),(high*.88,.90,c),(high,.62,l),(high+.004,.25,c),(high+.005,0,c)],line,tilt,cock,bend=bend);q.way='round'
    if S is not None:
        h=X['hat'];v=q.v[np.abs(q.U[:,1]-4/15)<.01]
        for i in range(int(64*rag)):
            j=r.randint(len(v));p=v[j];o=p-[0,p[1],h['c']];o/=np.linalg.norm(o);t=np.cross(o,[0,1,0]);dr=o*(.4+.8*r.rand())+t*(r.rand()-.5)*2.2+[0,-.25+.3*r.rand(),0];L=.014+.030*r.rand()**2;u=np.linspace(-.6,1,5)[:,None];S.add(p+dr*u*L,.0016+.0014*r.rand(),hexa([c,d,l,k][r.randint(4)]),n=np.tile([0,1.,.2],(5,1)))
    return q
def beret(X,col=0x27407a,line=.046,tilt=-.10,cock=.20,wide=.62,stalk=True):
    """Pulled down over one ear."""
    b=hexa(col)*.62;dark=int(b[0]*255)<<16|int(b[1]*255)<<8|int(b[2]*255)
    def bend(p,a,i,w,d):p=p.copy();k=smooth((p[:,1]-.014)/.05);p[:,0]+=.026*k;p[:,2]-=.012*k;p[:,1]+=k*(.005*np.sin(a*3+1)-.012*np.sin(a));return p
    q=hat(X,[(-.004,1.0,dark),(.010,1.02,dark),(.014,1.05,dark),(.020,1+wide*.62,dark),(.030,1+wide,col),(.046,1+wide*.98,col),(.062,1+wide*.55,col),(.072,1.0,col),(.078,.5,col),(.079,0,col)],line,tilt,cock,bend=bend)
    if stalk:h=X['hat'];b=ball(np.array([.026,.084,-.012])@h['R'].T+[0,h['y'],h['c']],[.004,.010,.004],hexa(col),CL,'head',6,5,'hat');X['parts'].append(b)
    return q
def mobcap(X,col=0xfbf3dc,shade_=0xcfc9b4,band=0xe7dcc0,line=.052,puffed=.52,high=.120,tilt=-.16,ruffle=.34):
    """White linen gathered in a band, with a frill."""
    def bend(p,a,i,w,d):
        p=p.copy();out=np.clip((np.hypot(p[:,0]/w,p[:,2]/d)-1.02)/.25,0,1)*(p[:,1]<.006);p[:,1]+=out*(.0065*np.sin(a*15)+.004*np.sin(a*8+1)-.006);k=smooth((p[:,1]-.02)/.03);p[:,[0,2]]*=(1+k*(.030*np.sin(a*9)+.022*np.sin(a*14+2)))[:,None];return p
    return hat(X,[(.004,.92,shade_),(.002,1.02,shade_),(-.008,1+ruffle,col),(-.004,1+ruffle+.04,col),(.005,1.08,col),(.008,1.04,band),(.020,1.04,band),(.024,1.06,shade_),(.040,1+puffed*.8,col),(.066,1+puffed,col),(.092,1+puffed*.72,col),(high-.006,.95,col),(high,.45,col),(high+.001,0,col)],line,tilt,0.,n=120,bend=bend)
@topping
def kerchief(X,col,dots=None,line=.060,tilt=-.42,tie=True,S=None,pad=1.05,seed=5):
    """Laid over the hair and tied at the nape."""
    q=hat(X,[(-.010,.98,col),(-.008,pad-.02,col),(.004,pad,col),(.022,pad-.02,col),(.042,pad-.10,col),(.058,.74,col),(.070,.48,col),(.076,.22,col),(.077,0,col)],line,tilt,0.,hair_=.013,n=48,way='round')
    h=X['hat'];i=np.argmin(q.v[:,2]+np.abs(q.v[:,0])*.5+(q.v[:,1]-q.v[:,1].min())*.9);c=q.v[i]*[0,1,1]+[0,.002,-.008]
    if tie:knot(X,c,col,.017,((-.045,-.085),(.040,-.095)))
    if dots is not None and S is not None:
        r=np.random.RandomState(seed);f=q.f;a=np.linalg.norm(np.cross(q.v[f[:,1]]-q.v[f[:,0]],q.v[f[:,2]]-q.v[f[:,0]]),axis=1);n=normals(q.v,f)
        for t in np.searchsorted(np.cumsum(a),r.rand(70)*a.sum()):p=q.v[f[t]].mean(0);m=n[f[t]].mean(0);m=m if (m@(p-X['skull'].C))>0 else -m;s=np.cross(m,[0,1,0]);s/=np.linalg.norm(s)+1e-9;u=np.linspace(-.5,.5,5)[:,None];S.add(p+m*.004+s*u*.010,.0042,hexa(dots),n=np.tile(m,(5,1)))
    return q
@topping
def bicorne(X,col=0x18264a,trim=0xe8b23f,line=.046,span=.205,high=.118,tilt=-.06,cock=.04,cockade=(0xd8382c,0xf2ead2,0x2f5fb0),S=None):
    """Two leaves, turned up in front and behind, with the points over the shoulders."""
    y,w,d,c=hatsize(X,line,.010);R_=turn([1,0,0],tilt)@turn([0,0,1],cock);hat(X,[(-.002,.92,col),(-.002,1.0,col),(.030,1.01,col),(.066,.92,col),(.090,.58,col),(.096,0,col)],line,tilt,cock,name='hat')
    for z in(1,-1):
        for lay,dep in((0,0.),(1,.006)):
            def f(u,v):
                t=2*u-1;x=span*t;e=np.sqrt(np.clip(1-np.abs(t)**2.4,0,1));top=(high if z>0 else high*1.08)*(.30+.70*e)*np.where(np.abs(t)>.98,.9,1);yy=-.010+.030*np.abs(t)**2+(top+.010-.030*np.abs(t)**2)*v;q=np.clip(np.abs(x)/(w*1.04),0,1);hug=d*np.sqrt(np.clip(1-q**2,0,1));zz=np.maximum(hug*(1-.10*v)+.006+.022*(1-np.abs(t))*v,.006);return np.stack([x,yy,z*(zz+dep)],1)@R_.T+[0,y,c]
            loft(10,40,f,only('head'),trim if lay and False else col,X,'hat','round',close=False,two=True)
        if S is not None:
            r=np.random.RandomState(4+z)
            for j in range(30):
                t=np.linspace(-1+2*j/30-.02,-1+2*(j+1)/30+.02,5).clip(-.99,.99);e=np.sqrt(np.clip(1-np.abs(t)**2.4,0,1));top=(high if z>0 else high*1.08)*(.30+.70*e);x=span*t;q=np.clip(np.abs(x)/(w*1.04),0,1);zz=np.maximum(d*np.sqrt(np.clip(1-q**2,0,1))*.9+.006+.022*(1-np.abs(t)),.006)+.008;S.add(np.stack([x,top-.004,z*zz],1)@R_.T+[0,y,c],.0062,np.clip(hexa(trim)*(.75+.5*r.rand()),0,1),n=np.tile(np.array([0,.3,z*1.])@R_.T,(5,1)))
    if S is not None:
        for k,(rad,cc) in enumerate(zip((.026,.018,.009),cockade)):
            for j in range(9):a=j/9*6.28+k*.3;u=np.linspace(.15,1,5)[:,None];o=np.array([np.cos(a),np.sin(a),0.]);S.add((np.array([.060,.075,d*.92+.030+.004*k])+o*u*rad)@R_.T+[0,y,c],.0068-.0012*k,hexa(cc),n=np.tile([0,0,1.],(5,1)))
@topping
def furcap(X,S,cols=(0x1b2140,0x272d58,0x121628,0x3a427a,0x505a96),line=.038,high=.080,tilt=-.12,cock=.06,n=560,seed=7):
    """A cap of fur, pulled down: a dark shape, and tufts that stand out from it."""
    c,d,k,l,g=cols;hat(X,[(-.012,.98,k),(-.007,1.05,k),(.006,1.10,c),(.026,1.12,c),(high*.58,1.08,d),(high*.82,.92,c),(high*.96,.60,c),(high+.003,.26,k),(high+.004,0,k)],line,tilt,cock);h=X['hat'];r=np.random.RandomState(seed);was=S.hold;S.hold=True
    for i in range(n):
        a=r.rand()*2*np.pi;v=r.rand();y=-.009+(high+.008)*np.sin(v*np.pi/2)**1.15;w=np.interp(y,[-.01,.006,.026,high*.58,high*.82,high*.96,high],[1.03,1.10,1.12,1.08,.92,.60,.3]);o=np.array([np.sin(a),0,np.cos(a)]);b=o*[h['w']+(w-1)*.10,0,h['d']+(w-1)*.10];b[1]=y;t=np.cross(o,[0,1,0]);dr=o*(.30+.45*r.rand())+t*(r.rand()-.5)*1.5+np.array([0,(-.9 if v<.55 else .2)*(.4+r.rand()),0]);dr/=np.linalg.norm(dr);L=.011+.011*r.rand();u=np.linspace(-.4,1,5)[:,None];p=b+dr*u*L+o*(.0025+.003*np.sin(u*np.pi));nn=o+[0,.9*v*v,0]
        S.add(p@h['R'].T+[0,h['y'],h['c']],.0030+.0020*r.rand(),hexa([c,d,d,l,k,c,l,g][r.randint(8)]),n=np.tile((nn/np.linalg.norm(nn))@h['R'].T,(5,1)),temper=.9 if r.rand()<.12 else 0)
    S.hold=was
def bandage(X,S,cols=(0xf6f0dc,0xe6dfc6,0xd3d6cf,0xfffbe8),wide=.058,pad=.016,seed=4,lanes=7):
    """Linen round a head: out from under the cap, over the ears and under the chin. It goes where the jaw goes."""
    from scipy.ndimage import gaussian_filter1d
    H=X['skull'];ear=ears_()>.5;E=H.P[ear&(H.P[:,0]>0)].mean(0);hd=WB[:,JI['head']]>.9;chin=H.P[hd&(np.abs(H.P[:,0])<.012)&(H.P[:,1]<H.eye[1]-.06)];low=chin[np.argmin(chin[:,1])];C=np.array([0,E[1]+.012,0]);r=np.random.RandomState(seed);was=S.hold;S.hold=True
    def far(t,z):
        d=np.stack([np.sin(t),np.cos(t),0*t],1);o=C*[1,1,0]+d*.4;o[:,2]=z;h=H.sc.run(o.astype(np.float32),(-d).astype(np.float32).copy(),query='DISTANCE');return np.where(h>.39,np.nan,.4-h)
    T=np.linspace(0,2*np.pi,97);E=E+[0,0,.012];mid=E[2]+(H.C[2]+.004-E[2])*np.clip(np.cos(T),0,1)+(low[2]-.030-E[2])*np.clip(-np.cos(T),0,1)**1.4;R_=[]
    for q in np.linspace(-.5,.5,lanes):
        a=far(T,mid+q*wide);a=np.where(np.isnan(a),np.nanmedian(a),a);a=gaussian_filter1d(a[:-1],2.2,mode='wrap');R_.append(np.r_[a,a[0]])
    R_=np.array(R_);R_=.5*R_+.5*R_.max(0)
    def at(t,q):
        t=np.asarray(t)%(2*np.pi);i=np.clip((q+.5)*(lanes-1),0,lanes-1.001);j=int(i);f=i-j;a=np.interp(t,T,R_[j])*(1-f)+np.interp(t,T,R_[j+1])*f;return np.stack([np.sin(t)*a,C[1]+np.cos(t)*a,np.interp(t,T,mid)+q*wide],1),np.stack([np.sin(t),np.cos(t),0*t],1)
    for turn_ in range(3):
        for j in range(lanes):
            for i in range(13):
                t0=(i+r.rand())/13*2*np.pi;q=(j/(lanes-1)-.5)*(1-.05*turn_)+(r.rand()-.5)*.07;t=t0+np.linspace(-.5,.5,5)*(.34+.16*r.rand());p,m=at(t,np.clip(q+.03*np.sin(t0*3+turn_),-.5,.5))
                if np.cos(t0)>.80:continue
                S.add(p+m*(.0035+.0022*turn_),.0046+.0016*r.rand(),hexa(cols[r.randint(3) if r.rand()<.8 else 3])*(.72 if turn_==0 else 1),n=m,temper=.8 if r.rand()<.15 else 0,face=True)
    # The folds, and a pad over the left ear.
    for q in(-.5,-.17,.16,.5):
        for i in range(1,11):t=(i+.5)/12*2*np.pi+np.linspace(-.29,.29,5);p,m=at(t,q);S.add(p+m*.0095,.0013,hexa(0x8f97a8 if abs(q)<.4 else 0x6c7690),n=m,face=True)
    for i in range(30):
        t0=np.pi/2+(r.rand()-.5)*.42;q=(r.rand()-.5)*.95;t=t0+np.linspace(-.5,.5,5)*.30;p,m=at(t,q);k=np.sqrt(max(0,1-((t0-np.pi/2)/.34)**2-(q/.62)**2));S.add(p+m*(.009+pad*k),.0050,hexa(cols[r.randint(4)]),n=m,face=True)
    S.hold=was
def feather(X,S,cols=(0xf2b544,0xf6e6b0,0xc96a2a),at=(-.9,.016),length=.24,rise=.55,back=.9,wide=.022,seed=5):
    """Stuck in the band, and bent by the wind."""
    h=X['hat'];r=np.random.RandomState(seed);a=at[0];b=np.array([np.sin(a)*(h['w']+.006),at[1],np.cos(a)*(h['d']+.006)]);d=np.array([np.sin(a)*.55,rise,-back]);d/=np.linalg.norm(d);t=np.linspace(0,1,30);P=b+np.outer(t*length,d)+np.outer(t**2*length*.35,[np.sin(a)*.2,-.55,-.25]);P=P@h['R'].T+[0,h['y'],h['c']];tg=np.gradient(P,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True);up=np.cross(tg,[np.sin(a),0,np.cos(a)]);up/=np.linalg.norm(up,axis=1,keepdims=True);n=np.cross(tg,up)
    for i in range(5):k=slice(i*6,i*6+6);S.add(P[k],.0022,hexa(cols[1]),n=n[k])
    for i in range(54):
        q=.14+.86*(i//2)/27;j=min(29,int(q*29));e=1 if i%2 else -1;w=wide*np.sin(np.pi*min(1,.18+.80*q))**.7*(.8+.4*r.rand());u=np.linspace(0,1,5)[:,None];S.add(P[j]+(up[j]*e*.85+tg[j]*.75)*u*w*1.5+n[j]*.002*(1-u),.0036,np.clip(hexa(cols[r.randint(len(cols))])*(.8+.4*r.rand()),0,1),n=np.tile(n[j],(5,1)))
@topping
def bow(X,S,at,col,size=.034,tails=.06,seed=3,bone=None,n_=(0,.3,1)):
    """Two loops and two ends."""
    r=np.random.RandomState(seed);c=np.asarray(at,float);n=np.array(n_,float);n/=np.linalg.norm(n);x=np.cross([0,1,0],n);x/=np.linalg.norm(x);y=np.cross(n,x);C=hexa(col)
    for s in(-1,1):
        for j in range(9):a=(j/8-.5)*1.5;u=np.linspace(0,1,5)[:,None];d=x*s*np.cos(a)+y*np.sin(a)*.9;S.add(c+d*u*size*(1-.18*abs(a))+n*(.004+.012*np.sin(np.pi*u)),.0066,np.clip(C*(.75+.55*r.rand()),0,1),n=np.tile(n+d*.5,(5,1)),bone=bone)
        for j in range(4):u=np.linspace(0,1,5)[:,None];d=x*s*(.28+.10*j)-y*(1-.05*j);S.add(c+d*u*tails+n*(.003+.004*np.sin(u*5)),.0055,np.clip(C*(.70+.5*r.rand()),0,1),n=np.tile(n,(5,1)),bone=bone)
    for j in range(5):a=j/5*6.28;S.add(c+n*.008+(x*np.cos(a)+y*np.sin(a))*np.linspace(-.005,.007,5)[:,None],.0058,np.clip(C*(.9+.3*r.rand()),0,1),n=np.tile(n,(5,1)),bone=bone)
@topping
def sunflower(X,S,at,n_,size=.034,cols=(0xf6c52e,0xe89a1e,0xffe07a),heart=0x5a3418,seed=4,bone=None):
    """One of his."""
    r=np.random.RandomState(seed);c=np.asarray(at,float);n=np.array(n_,float);n/=np.linalg.norm(n);x=np.cross([0,1,0],n);x/=np.linalg.norm(x);y=np.cross(n,x)
    for k in range(2):
        for j in range(15):a=(j+.5*k)/15*6.28+.1*r.rand();d=x*np.cos(a)+y*np.sin(a);u=np.linspace(.25,1,5)[:,None];S.add(c+d*u*size*(1.15-.25*k)+n*(.003+.006*k+.010*np.sin(np.pi*u*.8)),.0056,np.clip(hexa(cols[r.randint(3)])*(.85+.3*r.rand()),0,1),n=np.tile(n,(5,1)),bone=bone)
    for j in range(26):q=np.sqrt(j/26);a=j*2.4;o=(x*np.cos(a)+y*np.sin(a))*q*size*.40;S.add(c+o+n*(.014-.004*q)+(x*np.cos(a+1)+y*np.sin(a+1))*np.linspace(-.004,.004,5)[:,None],.0036,np.clip(hexa(heart)*(.7+.9*r.rand()),0,1),n=np.tile(n,(5,1)),bone=bone)
def cowl(X,col,y=None,pad=.020,name='cowl'):
    """A hood that has been pushed back: thick folds round the neck, a pocket behind."""
    T=X['rig'].T[JI['neck']]
    def w(P):W=np.zeros((len(P),len(JN)));k=smooth((P[:,1]-T[1])/.06);W[:,JI['neck']]=.45*k;W[:,JI['spine']]=1-.45*k;return W
    for i in range(2):
        def f(u,v):a=(u-.5)*2*np.pi;b=v*2*np.pi;bk=.5-.5*np.cos(a);r=.080+.030*i+.012*bk+pad*(1.1+.7*bk)*(1+np.cos(b))*.8+.004*np.sin(a*5+b+i);return np.stack([np.sin(a)*r*1.06,T[1]+.014-.036*i-.046*np.cos(a)*.9*(.6+.3*i)-.024*bk*i+(.020+.006*bk)*np.sin(b)+.004*np.sin(a*4+i),T[2]+.000+np.cos(a)*r*1.12],1)
        loft(9,44,f,w,col,X,name,'round')
    def g(u,v):a=np.pi+(u-.5)*2.2;y=T[1]-.02-.20*v*np.cos((u-.5)*2.6);r=.118+.030*np.sin(np.pi*v)+.012*np.cos(u*9);return np.stack([np.sin(a)*r*1.05,y,T[2]+np.cos(a)*r*(1.02+.10*v)],1)
    O=Onto(X,arms=False);q=loft(10,18,g,only('spine'),col,X,name,'down',close=False,two=True);P_,N_,W_,ok=O.hit(np.column_stack([q.v[:,0],q.v[:,1],np.full(len(q.v),-1.2)]),[0,0,1]);q.v[:,2]=np.where(ok,np.minimum(q.v[:,2],P_[:,2]-.008),q.v[:,2]);return q
def epaulettes(X,S,col=0xe8b23f,seed=3):
    T=X['rig'].T;r=np.random.RandomState(seed);O=Onto(X)
    for k,s in(('shR',-1),('shL',1)):
        c=T[JI[k]];x0=c[0]*.80;P_,N_,W_,ok=O.hit([[x0,1.9,c[2]]],[0,-1,0]);p=P_[0];
        for j in range(16):
            z=(j/15-.5)*.088;q=np.array([[x0+s*.030*(1-abs(z)/.09),1.9,c[2]+z]]);P2,N2,W2,ok2=O.hit(q,[0,-1,0]);b=P2[0]+[0,.008,0];u=np.linspace(0,1,5)[:,None];S.add(b+np.array([s*.018,-.050,0])*u+np.array([s*.014,0,0])*np.sin(np.pi*u),.0036,np.clip(hexa(col)*(.7+.5*r.rand()),0,1),n=np.tile([s*.9,.4,.0],(5,1)),temper=1.25,bone=W2[0])
        for j in range(8):
            z=(j/7-.5)*.072;a=np.stack([np.linspace(c[0]*.52,x0+s*.030,5),np.full(5,1.9),np.full(5,c[2]+z)],1);P2,N2,W2,ok2=O.hit(a,[0,-1,0]);S.add(P2+[0,.010,0],.0056,np.clip(hexa(col)*(.75+.45*r.rand()),0,1),n=np.tile([0,1.,.2],(5,1)),temper=1.25,bone=W2)
def below(X):
    """A skirt has to go round legs that nobody sees."""
    P=X['P'];a=WB[:,[JI[n] for n in('shR','shL','elR','elL','wrR','wrL')]].sum(1)+WB[:,18:48].sum(1);X['under']=np.isin(np.arange(len(P)),np.unique(_f))&(P[:,1]<1.08)&(a<.05)
def rollup(X,q,at=.40,col=None,wide=.040,pad=.013):
    """Sleeves rolled up over the elbow: bare arms below."""
    T=X['rig'].T;P=X['P'];cut=np.zeros(len(q.v),bool)
    for k in('R','L'):
        e,w=T[JI['el'+k]],T[JI['wr'+k]];d=w-e;L=d@d;m=q.w[:,[JI['el'+k],JI['wr'+k]]].sum(1)>.3;cut|=m&(((q.v-e)@d)/L>at);b=WB[:,[JI['el'+k],JI['wr'+k]]].sum(1)>.3;X['gone'][b&(((P-e)@d)/L>at-.10)]=False
    q.keep(~cut[q.f].any(1));cuff(X,col if col is not None else q.col[~cut].mean(0),at=1-at-.02,wide=wide,pad=pad);return q
def pinafore(X,sk,col=0xfff3d4,wide=.74,hem=.93,bib=True,pad=.012,shade_=0xe6d9b4,strings=True,pocket=True,bibw=.090,top=1.245):
    """An apron cut from the same folds as the skirt under it, so that they swing together."""
    a=(sk.U[:,0]-.5)*2*np.pi;v=sk.U[:,1];w_=wide*(.72+.28*smooth(v/.35));m=(np.abs(a)<w_)&(v<hem);f=sk.f[m[sk.f].all(1)];use=np.unique(f);mp=np.full(len(sk.v),-1);mp[use]=np.arange(len(use));o=np.stack([np.sin(a),0*a,np.cos(a)],1)[use];q=Part(CL,sk.v[use]+o*(pad+.006*smooth(v[use]/.5))[:,None],sk.w[use],mp[f],col=hexa(col),name='apron');q.way='down';q.sheet=True;q.col=np.where((np.abs(a[use])>w_[use]-.09)[:,None]|(v[use]>hem-.06)[:,None],hexa(shade_),hexa(col));X['parts'].append(q)
    if bib:
        O=Onto(X,arms=False)
        def g(u,t):x=(2*u-1)*(bibw+.030*t);y=top+(1.005-top)*t;return np.stack([x,y,0*x],1)
        b=loft(12,10,g,only('spine'),col,X,'apron','down',close=False,two=True);P_,N_,W_,ok=O.hit(np.column_stack([b.v[:,:2],np.full(len(b.v),1.2)]),[0,0,-1]);from scipy.ndimage import gaussian_filter
        z=np.where(ok,P_[:,2],P_[ok,2].mean());z=np.maximum(gaussian_filter(z.reshape(13,11),1.3,mode='nearest').ravel(),z);b.v[:,2]=z+.010;b.w=np.where(ok[:,None],W_,b.w);b.f=outwards(b.v,b.f,False)
        for s in(-1,1):strap(X,[[s*(bibw-.010),top-.006],[s*(bibw+.004),1.31],[s*.088,1.372]],col,.020,.007,n=10)
    if strings:belt(X,shade_,.992,.022,.012,CL,name='apron')
def gown(X,bod,skirt,sleeve=None,collar_=0xf7f0d8,cuffs=0xf7f0d8,hem=.055,flare=.30,folds=15,deep=.020,seed=1,start=1.03,puff_=.012,trim=None,ease_=.004,band=None,rolled=None,full=.022):
    """Bodice and skirt, collar and cuffs."""
    below(X);b=bodice(X,bod,sleeve=sleeve,puff_=puff_,ease_=ease_);sk=longskirt(X,skirt,hem=hem,flare=flare,folds=folds,deep=deep,seed=seed,start=start,trim=trim,ease_=full)
    if band is not None:belt(X,band,start-.022,.045,.006,CL,name='band')
    if collar_ is not None:T=X['rig'].T[JI['neck']];paint(b,(np.hypot(b.v[:,0],b.v[:,2]-T[2])<.118)&(b.v[:,1]>T[1]-.052),collar_)
    if rolled:rollup(X,b,rolled,cuffs if cuffs is not None else bod)
    elif cuffs is not None:cuff(X,cuffs,wide=.026,pad=.006)
    return b,sk

# ——— For a long walk at night ———
def muffler(X,cols=(0xb8233a,0x8f1530,0xd6404a),y=.0,fat=1.,seed=4):
    """A knitted scarf wound twice round the neck, thick enough to hide a chin in."""
    T=X['rig'].T[JI['neck']]
    def w(P):W=np.zeros((len(P),len(JN)));k=smooth((P[:,1]-T[1]+.020)/.075);W[:,JI['neck']]=.55*k;W[:,JI['spine']]=1-.55*k;return W
    for i,(r0,h,th,tip) in enumerate(((.092,-.030,.027,.10),(.078,.010,.026,-.16),(.071,.034,.019,.05))):
        def f(u,v):
            a=(u-.5)*2*np.pi;b=v*2*np.pi;t=th*fat*(1+.16*np.sin(a*2+i*2+seed)+.08*np.sin(a*5+i));pl=.0035*np.sin(b*4+a*3+i*2);r=r0+t*(.55+1.0*np.cos(b))*.80+pl
            return np.stack([np.sin(a+.05*np.sin(b))*r*1.04,T[1]+y+h+t*.92*np.sin(b)-.020*np.cos(a)+tip*.10*np.sin(a+1.1)+.004*np.sin(a*3+i*1.7),T[2]+.012+np.cos(a+.05*np.sin(b))*r*1.10],1)
        q=loft(11,52,f,w,cols[0],X,'muffler','round');b=q.U[:,1]*2*np.pi;q.col=hexa(cols[0])*(1-.22*smooth((-np.sin(b)-.1)/.9))[:,None]
def knitted(X,S,cols=(0xe4553f,0x7c1226,0xf07a58,0xa81c32),y0=1.395,y1=1.505,n=90,seed=8):
    """The stitches that catch the light, and those that lie between two turns of the wool."""
    r=np.random.RandomState(seed);skip=('shoes',)
    for i in range(n):a=r.uniform(-np.pi,np.pi);y=r.uniform(y0,y1)+.020*-np.cos(a);ink(X,S,[[a,y],[a+.10+.14*r.rand(),y+.006*(r.rand()-.5)]],cols[int(r.rand()*len(cols))],.0034*(.7+.7*r.rand()),'round',.0040,1.,.0008)
def boots(X,col,top=.345,fold=None,pad=.010,low=.085,rows=9):
    """Leather up to the calf, turned down at the top."""
    from scipy.ndimage import map_coordinates,gaussian_filter
    T=X['rig'].T;P=X['P'];body=np.isin(np.arange(len(P)),np.unique(_f))
    for k,s in(('R',-1),('L',1)):
        m=body&(WB[:,[JI['an'+k],JI['kn'+k]]].sum(1)>.5)&(P[:,1]>.05)&(P[:,1]<top+.05);V=P[m];c=V[(V[:,1]>.10)][:,[0,2]].mean(0);ys=np.linspace(top,low,24);H=gaussian_filter(hull(V,np.ones(len(V),bool),c,ys,72,.036),(2,2),mode=('nearest','wrap'));ext=np.concatenate([H,H[:,:1]],1)
        X['gone'][m&(P[:,1]<top-.02)]=True
        def f(u,v):a=(u-.5)*2*np.pi;y=top+(low-top)*v;r=map_coordinates(ext,[v*23,(a%(2*np.pi))/(2*np.pi)*72],order=1)+pad+.003*np.sin(v*17+a*2)*smooth(v*3)+.005*smooth((v-.72)/.28);return np.stack([c[0]+np.sin(a)*r,y+.004*np.cos(a),c[1]+np.cos(a)*r],1)
        def w(Q):W=np.zeros((len(Q),len(JN)));z=smooth((Q[:,1]-.055)/.10);W[:,JI['kn'+k]]=z;W[:,JI['an'+k]]=1-z;return W
        loft(rows,22,f,w,col,X,'boot','down',LE)
        if fold is not None:
            def g(u,v):a=(u-.5)*2*np.pi;y=top+.006-.050*v;r=map_coordinates(ext,[np.clip((top-y)/(top-low),0,1)*23,(a%(2*np.pi))/(2*np.pi)*72],order=1)+pad+.008+.006*np.sin(v*np.pi)+.004*v;return np.stack([c[0]+np.sin(a)*r,y,c[1]+np.cos(a)*r],1)
            loft(3,22,g,w,fold,X,'boot','round',LE,two=True)
def swirl(X,S,x=0.,y=.66,size=.15,way='back',cols=(0xfff0b4,0x9cd0ee,0xf4c84e,0xd8ecf4,0x6fb0e4,0xffe08a),turns=1.35,arms=6,half=.0062,hand=1,squash=.92,seed=5):
    """One of the stars he saw, sewn to the back of a coat: a yellow heart, and the night that turns round it."""
    r=np.random.RandomState(seed);at=lambda u,a:np.stack([x+np.cos(a)*u*size,y+np.sin(a)*u*size*squash],-1)
    for i in range(arms):
        t=np.linspace(0,1,14);u=.20+.80*t**.85;a=i/arms*2*np.pi+hand*turns*2*np.pi*(1-t)**.9;ink(X,S,at(u,a),cols[i%len(cols)],half*(1.2-.3*(i%2)),way,.0052,.052,.002)
        ink(X,S,at(u,a+.5)[5:],cols[(i+2)%len(cols)],half*.72,way,.0048,.046,.003)
    for k,(n,u,c) in enumerate(((9,.17,0xf0a830),(7,.11,0xffd24a),(5,.05,0xfff4c0))):
        for j in range(n):b=j/n*6.28+k*.4;ink(X,S,at(np.array([u,u*1.05,u]),np.array([b-.36,b,b+.36])),c,half*(1.0+.15*k),way,.0062+.0012*k,9.,.0008)
