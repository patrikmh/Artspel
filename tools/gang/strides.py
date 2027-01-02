# Finds the strides in a recording: from one contact of a foot to the next.
import sys,glob,numpy as np
from bvh import *
N=64
def despike(x):
    # the markers jump now and then: a sample that leaves its neighbours is replaced
    from scipy.signal import medfilt
    return np.stack([medfilt(x[:,i],9) for i in range(x.shape[1])],1)
def contacts(b,side,v):
    a=smooth(despike(b.p(side+'Foot')),5);t=smooth(despike(b.p(side+'ToeBase')),5)
    sa=np.hypot(*np.gradient(a[:,[0,2]],b.dt,axis=0).T);st=np.hypot(*np.gradient(t[:,[0,2]],b.dt,axis=0).T)
    thr=.28*np.maximum(v,.4)+.16
    on=(np.minimum(sa,st)<thr)
    # close gaps and drop blips shorter than 60 ms
    k=int(.06/b.dt)
    def runs(m):
        e=np.flatnonzero(np.diff(np.r_[0,m.astype(int),0]));return e.reshape(-1,2)
    for i,j in runs(~on):
        if j-i<k and i>0 and j<len(on):on[i:j]=True
    for i,j in runs(on):
        if j-i<k:on[i:j]=False
    return [tuple(r) for r in runs(on) if r[0]>0]
def cycles(path):
    b=BVH(path);hip=(b.p('LeftUpLeg')+b.p('RightUpLeg'))/2;w=int(.5/b.dt)|1
    if b.n<w+4:return b,[]
    hv=np.gradient(smooth(hip[:,[0,2]],w),b.dt,axis=0);v=np.hypot(*hv.T)
    out=[]
    for side in('Left','Right'):
        c=contacts(b,side,v)
        for (i,o),(j,_) in zip(c,c[1:]):
            T=(j-i)*b.dt
            if not .45<T<1.9:continue
            d=hip[j]-hip[i];d[1]=0;L=np.linalg.norm(d)
            if L<.4:continue
            d=d/L
            # steady and straight enough
            q=max(2,(j-i)//6);v0=(hip[i+q]-hip[i])@d/(q*b.dt);v1=(hip[min(j+q,b.n-1)]-hip[j])@d/((min(j+q,b.n-1)-j)*b.dt) if j+2<b.n else v0
            h=hv[min(j,b.n-1)];g=hv[i];turn=np.degrees(np.arccos(np.clip(h@g/np.linalg.norm(h)/np.linalg.norm(g),-1,1)))
            out.append(dict(side=side,i=i,o=o,j=j,T=T,L=L,v=L/T,duty=(o-i)/(j-i),d=d,dv=(v1-v0)/(L/T),turn=turn))
    return b,out
if __name__=='__main__':
    for f in sorted(glob.glob(sys.argv[1]+'/mocap/*.bvh')):
        b,c=cycles(f);leg=(np.linalg.norm(b.off[b.ix['LeftLeg']])+np.linalg.norm(b.off[b.ix['LeftFoot']]))*U
        g=[x for x in c if abs(x['dv'])<.16 and x['turn']<9]
        if not g:print(f.split('/')[-1],'none of',len(c));continue
        m=lambda k:np.median([x[k] for x in g])
        print(f"{f.split('/')[-1][:-4]:7s} good {len(g):2d}/{len(c):2d} v {m('v'):.2f} L {m('L'):.2f} cad {120/m('T'):.0f} duty {m('duty'):.2f} [{min(x['duty'] for x in g):.2f}-{max(x['duty'] for x in g):.2f}] leg {leg:.2f}")
