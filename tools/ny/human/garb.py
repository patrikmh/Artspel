"""What people have on, New York, the last night of 1943 — and two later years."""
from cast import *
def arm_(q):return q.w[:,[JI[n] for n in('elR','elL','wrR','wrL')]].sum(1)
def comps(q):
    """Jacket, trousers and small things of the double-breasted suit."""
    isl=q.isl;kn=q.w[:,[JI['knR'],JI['knL']]].sum(1)>.5;legs=np.isin(isl,np.unique(isl[kn]));big=np.isin(isl,[k for k in np.unique(isl) if (isl==k).sum()>1000]);return big&~legs,legs,~big&~legs
def follow(q,jac,small,x=.12,y=1.2):
    """Buttons move out with the cloth they are sewn to."""
    J=q.v[jac&(arm_(q)<.3)];J=J[J[:,2]>0];T=cKDTree(J[:,:2])
    for k in np.unique(q.isl[small]):
        m=q.isl==k;c=q.v[m].mean(0)
        if c[2]>0 and abs(c[0])<x and c[1]<y:d,i=T.query(c[:2],4);q.v[m]+=[0,0,J[i,2].max()+.003-c[2]]
def overcoat(X,col,hem=.44,trousers=0x2c2e34,shirt=0xe4e0d4,tie=0x3c3f47,start=1.02,ease=.014,flare=.13,flute=.010,puffed=.010,seed=1,fem=False,buttons=0x1c1814,collar=None,deep=.8):
    v,rig=X['v'],X['rig'];q=double(X,col,trousers,shirt,tie,buttons,fem=fem,seed=seed,deep=deep);jac,legs,small=comps(q);puff(q,puffed,jac);body=jac&(arm_(q)<.25)&(np.abs(q.v[:,0])<.26);sk=q.v[legs] if legs.any() else q.v[body]
    skirtify(q,body,rig,hem,start,ease=ease,flare=flare,flute=flute,seed=seed+3,legs=np.concatenate([sk,q.v[body&(q.v[:,1]<start)]]));follow(q,jac,small);X['coat']=q;return q
def drop(q,m):
    """Throws away the triangles whose corners are all in m."""
    return q.keep(~m[q.f].all(1))
def casual(X,shirt,trousers,rolled=False,con=.35,seed=0,only=None,px=1024,name='male_casualsuit03',shirt_kind=CL):
    q=cloth('outfit_'+name,X['v'],X['rig'],'wear');s=dyed(f'outfit_{name}.jpg',f'outfit_{name}_solid.jpg',shirt,[((.03,.0,.88,.60),trousers,'')] if False else [],con);im=np.asarray(img(f'outfit_{name}_solid.jpg').convert('L').resize((1024,1024)),float)/255;l=im/np.median(im);tr=q.w[:,[JI[n] for n in('hiR','hiL','knR','knL')]].sum(1);leg=np.array([tr[q.isl==k].mean()>.4 for k in range(q.isl.max()+1)])[q.isl]
    # Which piece of the picture belongs to which garment.
    uv=np.stack([q.uv[q.t][...,0],1-q.uv[q.t][...,1]],-1);o,m=raster(uv,leg[q.f][...,None].astype(float),1024,1024);L=(o[...,0]>.5)&(m>0);k=np.where(L,.9,con);l=np.clip(l,.4,1.5)**k;out=l[...,None]*np.where(L[...,None],hexa(trousers),hexa(shirt));q.leg=leg
    if only=='shirt':drop(q,leg)
    if only=='trousers':drop(q,~leg)
    X['wear_']=q;return add(X,q,Image.fromarray((out.clip(0,1)*255).astype('uint8')),px,seed,.75,base=img(f'outfit_{name}_normal.jpg'))
def layer(X,q,pick,d,col,name,kind=CL,edge=None,knit=None):
    """A garment cut out of another one and worn over it."""
    g=pick(q.v,q.w);v,w,f=clip(q.v,q.w,q.f,g);p=Part(kind,v,w,f,None,None,None,hexa(col),name=name);puff(p,d,None,8);
    # A turned edge, so that it looks like cloth and not like paper.
    e=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1);u,c=np.unique(e,axis=0,return_counts=True);rim=u[c==1];pos=np.round(p.v,5);_,inv=np.unique(pos,axis=0,return_inverse=True);inv=inv.ravel();k=np.sort(inv[rim],1);_,i,c=np.unique(k,axis=0,return_index=True,return_counts=True);rim=rim[i[c==1]];n=normals(p.v,p.f);o=len(p.v);a=np.unique(rim);m=np.full(o,-1);m[a]=np.arange(len(a))+o;p.v=np.concatenate([p.v,p.v[a]-n[a]*(d*1.15)]);p.w=np.concatenate([p.w,p.w[a]]);p.col=np.concatenate([p.col,p.col[a]*.8]);p.f=np.concatenate([p.f,np.stack([rim[:,0],rim[:,1],m[rim[:,1]]],1),np.stack([rim[:,0],m[rim[:,1]],m[rim[:,0]]],1)]);X['parts'].append(p);return p
def clip(v,w,f,g):
    """Cuts a mesh along g = 0 and keeps what is above, corner by corner."""
    s=g[f]>0;full=f[s.all(1)];mix=f[s.any(1)&~s.all(1)];V=[*v];W=[*w];seen={};out=[]
    def cut(a,b):
        k=(min(a,b),max(a,b))
        if k not in seen:t=g[a]/(g[a]-g[b]);seen[k]=len(V);V.append(v[a]+(v[b]-v[a])*t);W.append(w[a]+(w[b]-w[a])*t)
        return seen[k]
    for t in mix:
        t=list(t)
        for _ in range(3):
            if (g[t[0]]>0) and not (g[t[2]]>0) or (g[t[0]]>0 and g[t[1]]>0 and g[t[2]]<=0):break
            t=t[1:]+t[:1]
        a,b,c=t
        if g[b]>0:p,q=cut(b,c),cut(c,a);out+=[(a,b,p),(a,p,q)]
        else:p,q=cut(a,b),cut(c,a);out.append((a,p,q))
    return np.array(V),np.array(W),np.concatenate([full,np.array(out,int).reshape(-1,3)])
def waistcoat(X,q,col,buttons=0x1a1412):
    T=X['rig'].T;sy=T[JI['shR'],1]
    def pick(v,w):
        a=w[:,[JI[n] for n in('shR','shL','elR','elL')]].sum(1);x=np.abs(v[:,0]);front=v[:,2]>.01;return np.min([(.40-a)*.12,v[:,1]-.935,np.where(front,x-.095*np.clip((v[:,1]-1.075)/(sy+.03-1.075),0,1)-.0015,1.),(.075-.0)-np.hypot(v[:,0],v[:,2]-.01)*0+np.where(np.hypot(v[:,0],v[:,2]-.01)<.078,-1.,0.),np.where(q.leg,-1.,1.)],0)
    p=layer(X,q,pick,.009,col,'waistcoat')
    F_=q.v[(q.v[:,2]>.02)&(np.abs(q.v[:,0])<.02)&(q.v[:,1]>.9)&(q.v[:,1]<1.12)]
    for y in(.965,1.0,1.035,1.07):z=F_[np.argsort(np.abs(F_[:,1]-y))[:3],2].max();b=ball([.006,y,z+.012],[.0055,.0055,.003],hexa(buttons),LE,'spine',8,5);X['parts'].append(b)
    return p
def sweater(X,q,col,d=.012,hem=.86):
    T=X['rig'].T;return layer(X,q,lambda v,w:np.min([v[:,1]-hem,(.55-w[:,[JI['wrR'],JI['wrL']]].sum(1))*.08,np.where(v[:,1]>1.30,np.hypot(v[:,0],v[:,2]-.022)-.074,1.),np.where(q.leg,-1.,1.)],0),d,col,'sweater')
def front(X,pts,lift=.010,r=.030,k=8):
    """Lays points on whatever is outermost in front of them."""
    V=np.concatenate([q.v[np.unique(q.f)] for q in X['parts'] if q.kind==CL and q.name not in('scarf',)]);V=V[(V[:,2]>-.02)];t=cKDTree(V[:,:2]);d,i=t.query(pts[:,:2],k);z=V[i,2].max(1);return np.column_stack([pts[:,0],pts[:,1],z+lift])
def smoothz(P,n,m,s=1.6):
    from scipy.ndimage import gaussian_filter
    z=gaussian_filter(P[:,2].reshape(m+1,n+1),s,mode='nearest');P=P.copy();P[:,2]=np.maximum(z.ravel(),P[:,2]-.004);return P
def garrison(X,col,line=.050,cock=-.10):
    """An overseas cap: two leaves, a fold, and one ear."""
    rig=X['rig'];y=rig.T[JI['eyR'],1]+line;w,d,c=skull(X['head'],rig,y);w*=1.05;d*=1.06;R=turn([0,0,1],cock);o=[]
    for lay in(0,1):
        for s in(-1,1):
            def f(u,v):
                t=(2*u-1);z=t*d;q=np.sqrt(np.clip(1-t*t,0,1))**.9;h=(.088-.020*np.abs(t)**2-.010*t) if lay==0 else (.052+.016*(1-np.abs(t))**1.5-.012*(t<-.0)*np.abs(t));b=v if lay==0 else v;x=s*(w*q*(1-(.94*b**1.7 if lay==0 else .16*b))+.0008+(.0045 if lay else 0));yy=-.012+.010*t*t+h*(b if lay==0 else b);return np.stack([x,yy,z*(1+.02*b)+(.004*t if lay else 0)],1)
            P,F_,U=grid(f,34,10);P=P@R.T+[0,y,c];o.append(Part(CL,P,_only(P,'head'),F_ if s>0 else F_[:,::-1],col=hexa(col)*(1 if lay else .92),name='hat'));o[-1].sheet=True
    X['parts']+=o;p=o[-1].v;i=np.argmin(np.abs(p[:,2]-(c+d*.72))+np.abs(p[:,1]-(y+.03)));X['parts'].append(ball(p[i]+[.002,0,.001],[.004,.010,.005],hexa(0xb89040),ME,'head',8,5))
    if X.get('hair') is not None:
        a=X['hair'].v.copy();e=np.sqrt((a[:,0]/w)**2+((a[:,2]-c)/d)**2);k=smooth((a[:,1]-(y-.014))/.012);r=np.minimum(e,.94*np.sqrt(np.clip(1-((a[:,1]-y)/.10)**2,.02,1)));z=(1-k)+k*r/np.maximum(e,1e-6);a[:,0]*=z;a[:,2]=c+(a[:,2]-c)*z;X['hair'].v=a;up=a[:,1]>y+.03;X['hair'].keep(~up[X['hair'].f].any(1))
def hide(X,hem):
    """No legs under a skirt, only below it."""
    P=X['rig'].pose(X['v'],WB);X['gone'][(P[:,1]>hem)&(P[:,1]<.98)&(WB[:,[JI['shR'],JI['shL'],JI['elR'],JI['elL'],JI['wrR'],JI['wrL']]].sum(1)<.1)&(np.abs(P[:,0])<.21)&(WB[:,18:48].sum(1)<.01)]=True
def apron(X,col,bib=True,hem=.50,wide=.168,seed=2):
    n,m=22,34;y1=1.24 if bib else .97
    def f(u,v):
        y=y1+(hem-y1)*v;h=wide*(1+.10*smooth((.9-y)/.4)) if not bib else np.where(y>1.02,.095+(wide-.095)*smooth((1.24-y)/.22),wide*(1+.10*smooth((.9-y)/.4)));x=(2*u-1)*h;return np.stack([x,y,np.zeros_like(x)],1)
    P,F_,U=grid(f,n,m);P=front(X,P,.014,k=14);P=smoothz(P,n,m,2.2);P=np.column_stack([P[:,0],P[:,1],np.maximum(P[:,2],front(X,P,.009,k=5)[:,2])]);e=np.abs(2*U[:,0]-1);low=smooth((.88-P[:,1])/.3);P[:,2]=np.where(P[:,1]<.9,np.maximum(P[:,2],np.interp(P[:,1],[.5,.9],[P[(P[:,1]<.95)&(P[:,1]>.85),2].max()*.92]*2)-.10*e**2.5),P[:,2])+low*.009*np.sin(U[:,0]*21+seed)+.002*np.sin(U[:,0]*9+U[:,1]*17)
    W=ringw(np.arctan2(P[:,0],P[:,2]),P[:,1],.90,.74);k=smooth((P[:,1]-.90)/.10)[:,None];S_=np.zeros_like(W);S_[:,JI['spine']]=1;W=W*(1-k)+S_*k
    for s in(1,-1):X['parts'].append(Part(CL,P-[0,0,.0 if s>0 else .004],W,F_ if s>0 else F_[:,::-1],col=hexa(col),name='apron'));X['parts'][-1].sheet=True
    if bib:
        for s in(-1,1):
            q=np.array([[s*.088,1.235,0],[s*.090,1.30,0],[s*.082,1.355,0]]);q=front(X,q,.006);T=X['rig'].T[JI['neck']];q=np.concatenate([q,[[s*.062,T[1]+.018,T[2]+.030],[s*.040,T[1]+.026,T[2]-.045]]]);t=np.linspace(0,1,14);from scipy.interpolate import CubicSpline;c=CubicSpline(np.linspace(0,1,len(q)),q);p=tube(c(t),.0075,6,.35,hexa(col),CL,lambda V:_only(V,'spine'),'strap');X['parts'].append(p)
def _only(V,n):W=np.zeros((len(V),len(JN)));W[:,JI[n]]=1;return W
def cape(X,col,lining,hem=.72):
    rig=X['rig'];V=np.concatenate([q.v[np.unique(q.f)] for q in X['parts'] if q.kind in(CL,SK)]);ax=np.array([0,.0]);n=72;top=rig.T[JI['neck'],1]+.030;ys=np.linspace(top,hem,30);H=hull(V[V[:,1]>.55],np.ones((V[:,1]>.55).sum(),bool),ax,ys,n,.022);from scipy.ndimage import gaussian_filter,map_coordinates
    lim=np.interp(ys,[1.30,top-.03,top],[9,.115,.072]);H=np.minimum(H,lim[:,None]);H=np.maximum.accumulate(gaussian_filter(H,(1.2,2.5),mode=('nearest','wrap')),0);out=[]
    for side,(c,d) in enumerate(((col,.020),(lining,.013))):
        def f(u,v):
            a=.30+(2*np.pi-.60)*u+(.10*(1-v))*np.where(u<.5,-1,1)*0;y=top+(hem-top)*v;r=map_coordinates(np.concatenate([H,H[:,:1]],1),[v*29,(a/(2*np.pi)%1)*n],order=1)+d*(.35+.65*smooth(v*6));r=r+.016*v**1.2*np.sin(a*9+.6*np.sin(a*3))*(1 if d>.015 else .95);z=np.where(np.cos(a)>.2,0,0);return np.stack([ax[0]+np.sin(a)*r,y,ax[1]+np.cos(a)*r+z],1)
        P,F_,U=grid(f,84,34);W=np.zeros((len(P),len(JN)));k=smooth((.98-P[:,1])/.16)[:,None];C=ringw(np.arctan2(P[:,0],P[:,2]),P[:,1],.98,.80);W[:,JI['spine']]=1;W=W*(1-k)+C*k;out.append(Part(CL,P,W,F_ if side==0 else F_[:,::-1],col=hexa(c),name='cape'));out[-1].sheet=True
    # A standing collar.
    T=rig.T[JI['neck']];
    def g(u,v):a=.42+(2*np.pi-.84)*u;r=.068+.012*v+.012*np.sin(v*np.pi);return np.stack([np.sin(a)*r,T[1]+.010+.045*v,T[2]+.008+np.cos(a)*r*1.02],1)
    P,F_,U=grid(g,44,6);out.append(Part(CL,P,_only(P,'spine'),F_,col=hexa(col),name='cape'));X['parts']+=out
def moustache(X,col,wide=.026,thick=1.,droop=.006,seed=4,n=260):
    """Hair by hair, on the skin that moves when he talks."""
    P=X['head'].v;w=WB[:,JI['head']]>.9;i=np.nonzero(w&(np.abs(P[:,0])<.036)&(P[:,1]>1.462)&(P[:,1]<1.500)&(P[:,2]>.11))[0];S=X['rig'].T;dy=S[JI['head'],1]-1.4915;t=cKDTree(P[i][:,:2]);r=np.random.RandomState(seed);V=[];F_=[];Rf=[];C=[]
    for _ in range(n):
        s=1 if r.rand()<.5 else -1;q=r.rand()**.8;x=s*(.002+wide*q);y=1.4852+dy-droop*q**1.5+(r.rand()-.5)*.0058*thick*(1-.55*q);L=.0075+.0045*r.rand();a=np.array([s*(.35+.9*q),-(1.0-.55*q)-.2*r.rand()]);a/=np.linalg.norm(a);o=len(V);pts=[]
        for k in range(4):
            u=k/3;p=np.array([x,y])+a*L*u;d,j=t.query(p,3);z=P[i[j],2].mean();pts.append([p[0],p[1],z+.0006+.0022*np.sin(u*2.4)*thick]);Rf+= [i[j[0]]]*2
        side=np.array([-a[1],a[0],0])*.00042*(1+.5*thick)
        for k,p in enumerate(pts):e=side*(1-.75*k/3);V+=[np.array(p)-e,np.array(p)+e];C+=[.8+.4*r.rand()]*2
        for k in range(3):b=o+k*2;F_+=[(b,b+1,b+3),(b,b+3,b+2)]
    V=np.array(V);W=np.zeros((len(V),len(JN)));W[:,JI['head']]=1;p=Part(HA,V,W,np.array(F_),col=hexa(col)*np.array(C)[:,None],name='brow_m',n=np.tile([0,.25,.97],(len(V),1)));p.refs=np.stack([Rf,Rf,Rf],1);p.rw=np.tile([1.,0,0],(len(V),1));X['parts'].append(p)
HATS={}
def wearhat(X,id,line=.052,grow=1.035,tilt=0.,lift=0.,keep=.012,front_=0.):
    """line: metres above the eyes where the brim or the band sits."""
    rig=X['rig'];y=rig.T[JI['eyR'],1]+line;q=X.get('hair') or X['head'];size=skull(q,rig,y);h=X['head'];s2=skull(h,rig,y);size=(max(size[0]*.99,s2[0]+.002),max(size[1]*.985,s2[1]+.002),size[2]+front_)
    if X.get('hair') is not None:
        a=X['hair'].v;e=np.sqrt((a[:,0]/size[0])**2+((a[:,2]-size[2])/size[1])**2);
        if keep<.2:
            # What is under a hat lies flat.
            k=smooth((a[:,1]-(y-.014))/.012);r=np.minimum(e,(.955*grow)*np.sqrt(np.clip(1-((a[:,1]-y)/.105)**2,.02,1)));a=a.copy();s=(1-k)+k*r/np.maximum(e,1e-6);a[:,0]*=s;a[:,2]=size[2]+(a[:,2]-size[2])*s;X['hair'].v=a;up=a[:,1]>y+.030;X['hair'].keep(~up[X['hair'].f].any(1))
    for p in sit(HATS[id],y,size,tilt,lift,grow):X['parts'].append(p)
def fedora(X,col,band=0x1a1410,line=.050,tilt=.0,name='fedora01'):
    v,rig=X['v'],X['rig'];q=cloth('hat_'+name,v,rig,'hat',kind=CL);im=img(f'outfit_{name}.jpg').convert('L');l=np.asarray(im,float)/255;l=l/np.median(l);X['at'].add('hat',Image.fromarray((np.clip(l[...,None]**.8*hexa(col),0,1)*255).astype('uint8')),img(f'outfit_{name}_normal.jpg'),w=256,h=256);X['parts'].append(q)
    if X.get('hair') is not None:
        a=X['hair'].v.copy();y=rig.T[JI['eyR'],1]+.040;s=skull(X['head'],rig,y+.006);e=np.sqrt((a[:,0]/s[0])**2+((a[:,2]-s[2])/s[1])**2);k=smooth((a[:,1]-(y-.012))/.012);r=np.minimum(e,1.0);z=(1-k)+k*r/np.maximum(e,1e-6);a[:,0]*=z;a[:,2]=s[2]+(a[:,2]-s[2])*z;X['hair'].v=a;up=a[:,1]>y+.028;X['hair'].keep(~up[X['hair'].f].any(1))
    return q
def spectacles(X,col=0x0e0c0b,**k):
    p,l=glasses(X['rig'],X['head'],hexa(col),**k);X['parts']+=p;X['lens']=[[float(a) for a in q] for q in l]
