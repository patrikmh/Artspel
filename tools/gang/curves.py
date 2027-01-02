# python3 curves.py <folder> : every steady stride as curves over the cycle, to curves.pkl
import sys,glob,numpy as np,pickle
from strides import *
NP=64
W=lambda a:np.degrees(np.unwrap(a))
def resample(x,i,j,n=NP):
    t=np.linspace(i,j,n,endpoint=False);k=np.arange(len(x));return np.interp(t,k,x)
def extract(path):
    b,c=cycles(path);good=[x for x in c if abs(x['dv'])<.20 and x['turn']<10]
    leg=(np.linalg.norm(b.off[b.ix['LeftLeg']])+np.linalg.norm(b.off[b.ix['LeftFoot']]))*U
    up=np.array([0,1.,0]);out=[]
    if not good:return None
    P={k:smooth(despike(b.p(k)),7) for k in b.names if not k.endswith('_End') or 'Toe' in k}
    H=(P['LeftUpLeg']+P['RightUpLeg'])/2;S=(P['LeftArm']+P['RightArm'])/2
    for x in good:
        i,o,j,d=x['i'],x['o'],x['j'],x['d'];side=x['side'];other='Right' if side=='Left' else 'Left'
        r=np.cross(d,up);sg=-1 if side=='Left' else 1   # lateral, positive towards the own side
        lat=r*sg;u=(np.arange(b.n)-i)/(j-i)
        L=H[j]-H[i];base=H[i]+np.outer(u,[L[0],0,L[2]]);base[:,1]=0
        seg=slice(i,j);m=(H-base)[seg].mean(0);base=base+np.array([m[0],0,m[2]])
        q={}
        rel=lambda p:p-base
        h=rel(H);q['px']=h@lat;q['py']=H[:,1];q['pz']=h@d
        a=(P[side+'UpLeg']-P[other+'UpLeg']);q['pyaw']=np.degrees(np.arctan2(a@d,a@lat));q['plist']=np.degrees(np.arctan2(a[:,1],np.hypot(a@d,a@lat)))
        a=(P[side+'Arm']-P[other+'Arm']);q['syaw']=np.degrees(np.arctan2(a@d,a@lat));q['sroll']=np.degrees(np.arctan2(a[:,1],np.hypot(a@d,a@lat)))
        t=S-H;q['lean']=np.degrees(np.arctan2(t@d,t[:,1]));q['side']=np.degrees(np.arctan2(t@lat,t[:,1]))
        F=np.stack([lat,up,-d]) # rows: own-side, up, back
        def orient(n):
            R=np.einsum('ab,nbc->nac',F,b.r(n));R0=R[seg].mean(0);U_,_,V=np.linalg.svd(R0);R0=U_@np.diag([1,1,np.linalg.det(U_@V)])@V
            D=np.einsum('nab,cb->nac',R,R0) # rotation away from the mean, in the heading frame
            return np.degrees((D[:,2,1]-D[:,1,2])/2),np.degrees((D[:,0,2]-D[:,2,0])/2),np.degrees((D[:,1,0]-D[:,0,1])/2)
        for n,k in(('Hips','pel'),('Spine1','tho'),('Head','head')):
            X,Y,Z=orient(n);q[k+'X'],q[k+'Y'],q[k+'Z']=X,Y*1.,Z*1.
        ua=P[side+'ForeArm']-P[side+'Arm'];fa=P[side+'Hand']-P[side+'ForeArm']
        q['aswing']=np.degrees(np.arctan2(ua@d,-ua[:,1]));q['aabd']=np.degrees(np.arctan2(ua@lat,np.hypot(ua@d,ua[:,1])))
        nu=ua/np.linalg.norm(ua,axis=1)[:,None];nf=fa/np.linalg.norm(fa,axis=1)[:,None]
        q['elbow']=np.degrees(np.arccos(np.clip((nu*nf).sum(1),-1,1)))
        q['fswing']=np.degrees(np.arctan2(fa@d,-fa[:,1]));q['fabd']=np.degrees(np.arctan2(fa@lat,np.hypot(fa@d,fa[:,1])))
        s=rel(P[side+'Arm'])-rel(S);q['shx'],q['shy'],q['shz']=s@lat,s[:,1],s@d
        q['sx']=rel(S)@lat;q['sy']=S[:,1];q['sz']=rel(S)@d
        A=P[side+'Foot'];TB=P[side+'ToeBase'];TE=P[side+'ToeBase_End'];ra=rel(A)
        q['fx']=ra@lat;q['ff']=ra@d;q['fy']=A[:,1]
        w=TB-A
        def fold(w):
            # in the sagittal plane, past the vertical too; starts from the flat foot
            a=np.degrees(np.arctan2(w[:,1],w@d));c=int(i+(o-i)*.4);r=np.empty_like(a);r[c]=a[c]
            for g in range(c+1,len(a)):r[g]=r[g-1]+(a[g]-r[g-1]+180)%360-180
            for g in range(c-1,-1,-1):r[g]=r[g+1]+(a[g]-r[g+1]+180)%360-180
            return r
        q['pitch']=fold(w);q['fyaw']=np.degrees(np.arctan2(w@lat,np.maximum(.05,np.abs(w@d))))
        e=TE-TB;q['toe']=fold(e)
        K=P[side+'Leg'];th=K-P[side+'UpLeg'];sh=A-K
        q['hipflex']=np.degrees(np.arctan2(th@d,-th[:,1]));q['knee']=np.degrees(np.arccos(np.clip((th*sh).sum(1)/np.linalg.norm(th,axis=1)/np.linalg.norm(sh,axis=1),-1,1)))
        flat=slice(int(i+(o-i)*.3),int(i+(o-i)*.48)+1)
        x['flatpitch']=np.median(q['pitch'][flat]);x['flaty']=np.median(q['fy'][flat]);x['flattoe']=np.median(q['toe'][flat])
        out.append((x,{k:resample(vv,i,j) for k,vv in q.items()}))
    fl={k:np.median([x[k] for x,_ in out]) for k in('flatpitch','flaty','flattoe')}
    return dict(name=path.split('/')[-1][:-4],leg=leg,strides=out,**fl)
if __name__=='__main__':
    D=[]
    for f in sorted(glob.glob(sys.argv[1]+'/mocap/*.bvh')):
        r=extract(f)
        if r:D.append(r)
    pickle.dump(D,open(sys.argv[1]+'/curves.pkl','wb'));print(len(D),sum(len(d['strides']) for d in D))
