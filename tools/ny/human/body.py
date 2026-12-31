"""Real anatomy, hung on the joints that everybody in the game already moves with."""
from mh import *
from scipy.spatial import cKDTree
G=.093
SIDES='RL'
JN=['hips','spine','neck','head','shR','elR','wrR','shL','elL','wrL','hiR','knR','anR','hiL','knL','anL','eyR','eyL']+[f'{s}{f}{k}' for s in SIDES for f in range(1,6) for k in range(1,4)]+[f'c{i}' for i in range(8)]
JI={n:i for i,n in enumerate(JN)}
def _map(b):
    s=b[-1] if b[-2:] in('.L','.R') else '';n=b[:-2] if s else b
    if n.startswith('finger'):f,k=n[6:].split('-');return {f'{s}{f}{k}':1}
    if n.startswith('metacarpal') or n=='wrist':return {'wr'+s:1}
    if n=='lowerarm01':return {'el'+s:1}
    if n=='lowerarm02':return {'el'+s:.72,'wr'+s:.28}
    if n.startswith('upperarm'):return {'sh'+s:1}
    if n=='shoulder01':return {'spine':.5,'sh'+s:.5}
    if n in('clavicle','breast','spine01','spine02'):return {'spine':1}
    if n=='spine03':return {'hips':.12,'spine':.88}
    if n=='spine04':return {'hips':.55,'spine':.45}
    if n in('spine05','root','pelvis'):return {'hips':1}
    if n.startswith('upperleg'):return {'hi'+s:1}
    if n.startswith('lowerleg'):return {'kn'+s:1}
    if n=='foot' or n.startswith('toe'):return {'an'+s:1}
    if n=='neck01':return {'spine':.45,'neck':.55}
    if n in('neck02','neck03'):return {'neck':1}
    return {'head':1}
WB=np.zeros((len(V0),len(JN)))
for b in range(len(BONES)):
    pass
_o=B['wOff'].astype(int);_i=np.repeat(np.arange(len(V0)),np.diff(_o))
for bi,b in enumerate(BONES):
    m=B['wBone']==bi
    for j,k in _map(b).items():np.add.at(WB[:,JI[j]],_i[m],B['wVal'][m]*k)
WB/=np.maximum(1e-9,WB.sum(1,keepdims=True))
def arc(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def turn(axis,t):
    a=np.array(axis,float);a/=np.linalg.norm(a);K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]);return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
DOWN=np.array([0,-1.,0])
class Rig:
    """From the way MakeHuman stands to the way we stand: arms down, legs straight, one unit = one metre."""
    def __init__(s,v,sole,arm=1.07,out=.085):
        g=G;n=len(JN);s.S=np.zeros((n,3));s.T=np.zeros((n,3));s.M=np.repeat((np.eye(3)*g)[None],n,0);S,T,M=s.S,s.T,s.M;J=lambda q:joint(v,q)
        hip={k:J(f'upperleg01.{k}____head') for k in SIDES};mid=(hip['L']+hip['R'])/2;P=np.array([0,mid[1]+.02/g,mid[2]]);S[0]=S[1]=P;T[0]=T[1]=[0,.9,0]
        def ride(j,q):S[JI[j]]=q;T[JI[j]]=T[0]+(q-P)*g
        ride('neck',J('neck01____head'));ride('head',J('head____head'))
        s.palm={};s.curl={}
        for k,sg in(('R',-1),('L',1)):
            sh,el,wr=J(f'upperarm01.{k}____head'),J(f'lowerarm01.{k}____head'),J(f'wrist.{k}____head');ride('sh'+k,sh);u,f=el-sh,wr-el;D1=np.array([sg*out,-1,-.02]);D1/=np.linalg.norm(D1);D2=np.array([sg*.02,-1,.10]);D2/=np.linalg.norm(D2);R1=arc(u,D1);R2=arc(R1@f,D2)@R1
            S[JI['el'+k]]=el;T[JI['el'+k]]=T[JI['sh'+k]]+D1*np.linalg.norm(u)*g*arm;S[JI['wr'+k]]=wr;T[JI['wr'+k]]=T[JI['el'+k]]+D2*np.linalg.norm(f)*g*arm
            F={(a,b):J(f'finger{a}-{b}.{k}____head') for a in range(1,6) for b in(1,2,3)};tip={a:J(f'finger{a}-3.{k}____tail') for a in range(1,6)}
            # Which way the palm looks, and how far it has to turn to look at the thigh.
            mid3=F[3,1]-wr;R3=arc(R2@mid3,DOWN)@R2;R3=R2+.75*(R3-R2);q,_,r=np.linalg.svd(R3);R3=q@r
            across=R3@(F[2,1]-F[5,1]);want=np.array([0,0,1.]);a=np.arctan2(across[0],across[2]);tw=-a+sg*.16;s.twist=tw
            R2=turn([0,1,0],tw*.45)@R2;R3=turn([0,1,0],tw)@R3
            sg_=lambda R,d:R@(np.eye(3)+(arm-1)*np.outer(d,d)/(d@d))*g;M[JI['sh'+k]]=sg_(R1,u);M[JI['el'+k]]=sg_(R2,f);M[JI['wr'+k]]=R3*g;n_=np.array([-sg,0,0.])
            for (a,b),q in F.items():j=JI[f'{k}{a}{b}'];S[j]=q;T[j]=T[JI['wr'+k]]+R3@(q-wr)*g;M[j]=R3*g
            up=R3@np.cross(F[2,1]-F[5,1],F[3,1]-wr);up/=np.linalg.norm(up);n_=up*np.sign(up[0]*-sg) if abs(up[0])>.3 else n_;s.palm[k]=n_
            for a in range(1,6):
                d=R3@(F[a,3]-F[a,1]);d/=np.linalg.norm(d);x=np.cross(d,n_) if a>1 else np.cross(d,n_*.75+R3@(F[4,1]-F[1,1])/np.linalg.norm(F[4,1]-F[1,1])*.8);s.curl[k,a]=x/np.linalg.norm(x)
            h=hip[k];kn,an=J(f'lowerleg01.{k}____head'),J(f'foot.{k}____head');t=(an-kn)/np.linalg.norm(an-kn);R1=arc(kn-h,DOWN);R2=arc(R1@(an-kn),DOWN)@R1
            low=kn+t*((kn[1]-(sole+.085/g))/-t[1])
            def seg(R,d,f):d=d/np.linalg.norm(d);return R@(np.eye(3)+(f-1)*np.outer(d,d))*g
            i=JI['hi'+k];S[i]=h;T[i]=[h[0]*g,.88,0];M[i]=seg(R1,kn-h,.41/(g*np.linalg.norm(kn-h)));i=JI['kn'+k];S[i]=kn;T[i]=T[JI['hi'+k]]+DOWN*.41;M[i]=seg(R2,t,.41/(g*np.linalg.norm(low-kn)))
            i=JI['an'+k];S[i]=low;T[i]=T[JI['kn'+k]]+DOWN*.41;toe=J(f'toe3-1.{k}____head') - an;y=np.arctan2(toe[0],toe[2]);M[i]=turn([0,1,0],sg*.12-y)*g
            i=JI['ey'+k];ride('ey'+k,J(f'eye.{k}____head'))
        for i in range(8):a=i/8*2*np.pi;S[JI[f'c{i}']]=P;T[JI[f'c{i}']]=[.15*np.sin(a),.90,.11*np.cos(a)]
        s.limb=(np.linalg.norm(T[JI['elR']]-T[JI['shR']]),np.linalg.norm(T[JI['wrR']]-T[JI['elR']]))
    def pose(s,p,w):
        q=np.einsum('jab,njb->nja',s.M,p[:,None,:]-s.S[None])+s.T[None];return (q*w[...,None]).sum(1)
def sole(shoes,v):return shoes.fit(v)[:,1].min() if shoes else v[B['regions']!=255][:,1].min()
def sl(**k):
    """nose__nose_hump=.3 → the right one of a pair of targets, on both sides of the face."""
    o={}
    for n,w in k.items():
        n=n.replace('__','/').replace('_','-')
        for a,b in((n+x,n+y) for x,y in(('-decr','-incr'),('-down','-up'),('-backward','-forward'),('-in','-out'),('-concave','-convex'),('-compress','-uncompress'),('-pointed','-triangle'),('',''))):
            t=b if w>0 else a;pre,rest=t.split('/',1)
            if t in TM['targets']:o[t]=abs(w);break
            if f'{pre}/l-{rest}' in TM['targets']:o[f'{pre}/l-{rest}']=abs(w);o[f'{pre}/r-{rest}']=abs(w);break
        else:print('??',n)
    return o
