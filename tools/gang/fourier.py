# A few harmonics are enough for each curve. Curves that change sides every step
# have only odd ones, curves that repeat every step only even ones.
import sys,pickle,numpy as np
from fit import ODD,EVEN
F=pickle.load(open(sys.argv[1]+'/fit.pkl','rb'));NP=64;ph=2*np.pi*np.arange(NP)/NP
H={'ff':7,'fy':7,'pitch':7,'toe':7,'fx':4,'py':8,'pz':8,'pelX':4,'lean':4,'headX':4,'plist':7,'knee':7,'hipflex':6}
def series(y,k):
    n=H.get(k,5);c=np.fft.rfft(y)/NP;o=[c[0].real]
    for h in range(1,n+1):
        if k in ODD and h%2==0 or k in EVEN and h%2:continue
        o+=[2*c[h].real,-2*c[h].imag]
    return np.array(o)
def back(o,k):
    n=H.get(k,5);y=np.full(NP,o[0]);i=1
    for h in range(1,n+1):
        if k in ODD and h%2==0 or k in EVEN and h%2:continue
        y=y+o[i]*np.cos(h*ph)+o[i+1]*np.sin(h*ph);i+=2
    return y
if __name__=='__main__':
    S=np.sqrt(9.81*.846)
    for g,vs in(('walk',(.7,1.2,1.8)),('jog',(2.4,3.2))):
        for k in F[g]:
            if k in('T','Tpow','duty'):continue
            e=[]
            for v in vs:
                y=sum(b*(v/S)**j for j,b in enumerate(F[g][k]));e.append(np.abs(y-back(series(y,k),k)).max())
            print(g,k,np.round(e,4),end=' | ')
        print()
