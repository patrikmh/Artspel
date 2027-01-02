# python3 fit.py <folder> : every curve as a polynomial in the speed, to fit.pkl
import sys,pickle,numpy as np
D=pickle.load(open(sys.argv[1]+'/curves.pkl','rb'));NP=64
# Turning on the spot, carrying something, or a marker that came loose.
skip={'105_02','105_01','105_03','08_05','08_11','104_11','104_22','104_27'}
walkers=[d for d in D if d['name'] not in skip and np.median([x['v'] for x,_ in d['strides']])<2.05]
joggers=[d for d in D if d['name'] not in skip and np.median([x['v'] for x,_ in d['strides']])>2.3]
LEN={'px','py','pz','ff','fx','fy','sx','sy','sz','shx','shy','shz'}
ODD={'px','pyaw','plist','syaw','sroll','side','sx','pelY','pelZ','thoY','thoZ','headY','headZ'}
EVEN={'py','pz','pelX','lean','sy','sz','thoX','headX'}
def prep(d,k):
    c=[]
    for x,q in d['strides']:
        m=q[k].copy();g=m[-1]+.5*(m[-1]-m[-2]+m[1]-m[0])-m[0];m=m-g*(np.arange(NP)/NP-.5)
        if k in('py','sy','fy'):m=m-d['flaty']
        if k in LEN:m=m/d['leg']
        if k=='pitch':m=m-d['flatpitch']
        if k=='toe':m=m-d['flattoe']
        if k in('lean','headX','pelX','thoX'):m=m-m.mean()
        if k in ODD:m=(m-np.roll(m,NP//2))/2
        if k in EVEN:m=(m+np.roll(m,NP//2))/2
        c.append(m)
    return np.median(c,0) if len(c)>2 else np.mean(c,0)
def fit(group,k,deg,feetok=lambda d:True):
    V,Y,Wt=[],[],[];subs={}
    for d in group:
        if k in('ff','fx','fy','pitch','toe','fyaw','py','hipflex','knee') and not feetok(d):continue
        v=np.median([x['v'] for x,_ in d['strides']])/np.sqrt(9.81*d['leg'])
        s=d['name'].split('_')[0];subs[s]=subs.get(s,0)+1;V.append(v);Y.append(prep(d,k));Wt.append(s)
    V=np.array(V);Y=np.array(Y);w0=np.array([1/np.sqrt(subs[s]) for s in Wt])
    X=np.stack([V**i for i in range(deg+1)],1)
    w=np.ones(len(V));
    for it in range(12):
        # one weight per recording: a walk that is strange in one place is strange
        A=X*(w*w0)[:,None];B=np.linalg.lstsq(A,Y*(w*w0)[:,None],rcond=None)[0];r=np.sqrt(((Y-X@B)**2).mean(1));s=np.median(r)*1.48+1e-9
        w=1/np.sqrt(1+(r/(1.3*s))**4)
    return B,np.sqrt(np.average(((Y-X@B)**2).mean(1),weights=w*w0)),V
def scalar(group,f,deg):
    V,Y=[],[]
    for d in group:
        for x,_ in d['strides']:V.append(x['v']/np.sqrt(9.81*d['leg']));Y.append(f(d,x))
    V,Y=np.array(V),np.array(Y);X=np.stack([V**i for i in range(deg+1)],1);w=np.ones(len(V))
    for it in range(12):
        B=np.linalg.lstsq(X*w[:,None],Y*w,rcond=None)[0];r=abs(Y-X@B);s=np.median(r)*1.48+1e-9;w=1/np.sqrt(1+(r/(1.5*s))**4)
    return B
KEYS='px py pz pyaw plist pelX syaw sroll lean side headX headY headZ aswing aabd elbow fswing fabd ff fx fy pitch toe fyaw shx shy shz hipflex knee'.split()
if __name__=='__main__':
    ok=lambda d:not d['name'].startswith('104')
    out={}
    for name,g,deg in(('walk',walkers,2),('jog',joggers,1)):
        o={k:fit(g,k,deg,ok if name=='jog' else (lambda d:True)) for k in KEYS}
        out[name]={k:v[0] for k,v in o.items()};print(name,len(g),'V',np.round(np.sort(o['px'][2]),2));print({k:round(float(v[1]),3) for k,v in o.items()})
        T=lambda d,x:x['T']*np.sqrt(9.81/d['leg'])
        if name=='walk':
            vv=np.array([x['v']/np.sqrt(9.81*d['leg']) for d in g for x,_ in d['strides']]);tt=np.array([T(d,x) for d in g for x,_ in d['strides']]);w=np.ones(len(vv))
            for it in range(15):
                p=np.polyfit(np.log(vv),np.log(tt),1,w=w);r=abs(np.log(tt)-np.polyval(p,np.log(vv)));w=1/np.sqrt(1+(r/(2*np.median(r)))**4)
            out[name]['Tpow']=p;out[name]['T']=np.zeros(1)
        else:out[name]['T']=scalar(g,T,1)
        out[name]['duty']=scalar([d for d in g if name=='walk' or ok(d)],lambda d,x:x['duty'],1)
        L=.846
        for v in((.5,.8,1.1,1.4,1.7,2.0) if name=='walk' else (2.3,2.7,3.1,3.6,4.2)):
            u=v/np.sqrt(9.81*L);P=lambda B:sum(b*u**i for i,b in enumerate(B));t=(np.exp(np.polyval(out[name]['Tpow'],np.log(u))) if name=='walk' else P(out[name]['T']))*np.sqrt(L/9.81);print(f"  v {v} T {t:.3f} cad {120/t:.0f} stride {v*t:.2f} duty {P(out[name]['duty']):.3f}")
    pickle.dump(out,open(sys.argv[1]+'/fit.pkl','wb'))
