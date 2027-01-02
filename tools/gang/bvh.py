# A BVH file as positions and rotations in the world, in metres.
import numpy as np,re
U=2.54/0.45/100  # CMU units to metres
def rot(ax,d):
    a=np.radians(d);c,s=np.cos(a),np.sin(a);o=np.zeros_like(a);l=np.ones_like(a)
    m={'X':[[l,o,o],[o,c,-s],[o,s,c]],'Y':[[c,o,s],[o,l,o],[-s,o,c]],'Z':[[c,-s,o],[s,c,o],[o,o,l]]}[ax]
    return np.moveaxis(np.array(m),2,0)
class BVH:
    def __init__(s,path):
        t=open(path).read();h,m=t.split('MOTION')
        s.names,s.par,s.off,s.ch=[],[],[],[];st=[];end=False
        for line in h.split('\n'):
            w=line.split()
            if not w:continue
            if w[0] in('ROOT','JOINT'):s.names.append(w[1]);s.par.append(st[-1] if st else -1);s.off.append(None);s.ch.append([]);cur=len(s.names)-1
            elif w[0]=='End':s.names.append(s.names[st[-1]]+'_End');s.par.append(st[-1]);s.off.append(None);s.ch.append([]);cur=len(s.names)-1
            elif w[0]=='{':st.append(cur)
            elif w[0]=='}':st.pop()
            elif w[0]=='OFFSET':s.off[st[-1]]=np.array([float(a) for a in w[1:4]])
            elif w[0]=='CHANNELS':s.ch[st[-1]]=w[2:]
        L=m.strip().split('\n');s.n=int(L[0].split()[-1]);s.dt=float(L[1].split()[-1]);D=np.array([[float(a) for a in l.split()] for l in L[2:2+s.n]])
        s.pos0=D[0];D=D[1:];s.n=len(D);s.D=D
        k=0;s.P,s.R=[],[]
        for i,nm in enumerate(s.names):
            p=np.tile(s.off[i]*U,(s.n,1));R=np.tile(np.eye(3),(s.n,1,1))
            for c in s.ch[i]:
                v=D[:,k];k+=1
                if c.endswith('position'):
                    if c[0]=='X':p=np.zeros_like(p)
                    p[:,'XYZ'.index(c[0])]=v*U
                else:R=R@rot(c[0],v)
            a=s.par[i]
            if a>=0:p=s.P[a]+np.einsum('nij,nj->ni',s.R[a],p);R=s.R[a]@R
            s.P.append(p);s.R.append(R)
        s.ix={n:i for i,n in enumerate(s.names)}
    def p(s,n):return s.P[s.ix[n]]
    def r(s,n):return s.R[s.ix[n]]
def smooth(x,w):
    k=np.hanning(w+2)[1:-1];k/=k.sum();pad=w//2
    return np.apply_along_axis(lambda a:np.convolve(np.pad(a,pad,mode='reflect',reflect_type='odd'),k,'valid'),0,x)
