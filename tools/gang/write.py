# python3 write.py <folder> ../../src/allures.js : the curves as the game reads them
import pickle,numpy as np,sys
from fourier import series
F=pickle.load(open(sys.argv[1]+'/fit.pkl','rb'))
KEEP='px py pz pyaw plist pelX syaw sroll lean side aswing aabd elbow fswing fabd ff fx fy pitch'.split()
DEG=set('pyaw plist pelX syaw sroll lean side aswing aabd elbow fswing fabd pitch'.split())
RANGE={'walk':(.66/2.881,1.75/2.881),'jog':(2.35/2.881,4.2/2.881)}
def num(x):
    s=f'{x:.4f}'.rstrip('0').rstrip('.');s=s.replace('-0.','-.').replace('0.','.') if s.startswith(('0.','-0.')) else s
    return '0' if s in('','-0','-') else s
out=['''// The strides of real people as curves of the speed: 45 recorded walks and 16 jogs
// from mocap.cs.cmu.edu, a database created with funding from NSF EIA-0196217.
// Written by tools/gang, not by hand. Speeds are in units of sqrt(g·leg), lengths
// in legs and angles in radians. Each curve is a Fourier series over one stride,
// heel strike to heel strike, and its rows are the powers of the speed.
''']
for g in('walk','jog'):
    lo,hi=RANGE[g];deg=2 if g=='walk' else 1
    us=np.linspace(lo,hi,deg+1);o=[]
    for k in KEEP:
        # a polynomial in the speed is linear in its coefficients, so the series of the parts is the part of the series
        c=[series(F[g][k][j],k)*(np.pi/180 if k in DEG else 1) for j in range(deg+1)]
        o.append(f"  {k}:[{','.join('['+','.join(num(a) for a in r)+']' for r in c)}]")
    p=F[g]['Tpow'] if g=='walk' else F[g]['T'];per=[float(np.exp(p[1])),float(p[0])] if g=='walk' else [float(p[0]),float(p[1])]
    out.append(f"export const {g}={{range:[{lo:.3f},{hi:.3f}],period:[{per[0]:.4f},{per[1]:.4f}],duty:[{','.join(f'{a:.4f}' for a in F[g]['duty'])}],c:{{\n"+',\n'.join(o)+"\n}};\n")
open(sys.argv[2],'w').write(''.join(out));print(len(''.join(out)),'bytes')
