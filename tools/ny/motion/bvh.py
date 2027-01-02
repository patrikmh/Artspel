"""Reads captured movement (Carnegie Mellon's library, as BVH) into arrays."""
import numpy as np,os
DIR=os.environ.get('MOCAP','/tmp/claude-0/s/734925845647/scratchpad/mocap/bvh/')
UNIT=2.54/100/.45            # one unit of the files, in metres
def rot(axis,a):
    c,s=np.cos(a),np.sin(a);o=np.zeros(a.shape+(3,3));i,j,k={'X':(0,1,2),'Y':(1,2,0),'Z':(2,0,1)}[axis];o[...,i,i]=1;o[...,j,j]=c;o[...,k,k]=c;o[...,j,k]=-s;o[...,k,j]=s;return o
_c={}
def load(name):
    """names, parents, offsets, root positions (n,3) and local rotations (n,j,3,3); 120 pictures a second."""
    if name in _c:return _c[name]
    names,par,off,ch=[],[],[],[];stack=[];end=False;T=open(DIR+name+'.bvh').read().split('MOTION')
    for l in T[0].splitlines():
        w=l.split()
        if not w:continue
        if w[0] in('ROOT','JOINT'):par.append(stack[-1] if stack else -1);names.append(w[1]);off.append([0,0,0]);ch.append([]);stack.append(len(names)-1);end=False
        elif w[0]=='End':stack.append(stack[-1]);end=True
        elif w[0]=='OFFSET' and not end:off[-1]=[float(x) for x in w[1:4]]
        elif w[0]=='OFFSET':tips[names[stack[-1]]]=[float(x) for x in w[1:4]]
        elif w[0]=='CHANNELS':ch[-1]=w[2:]
        elif w[0]=='{' :pass
        elif w[0]=='}':
            stack.pop();end=False
    L=T[1].strip().splitlines();n=int(L[0].split()[-1]);D=np.array([np.fromstring(x,sep=' ') for x in L[2:2+n]])[1:];o=0;R=np.zeros((len(D),len(names),3,3));P=None
    for j,c in enumerate(ch):
        q=np.repeat(np.eye(3)[None],len(D),0)
        if len(c)==6:P=D[:,o:o+3]*UNIT;c=c[3:];o+=3
        for a in c:q=q@rot(a[0],np.radians(D[:,o]));o+=1
        R[:,j]=q
    _c[name]=(names,np.array(par),np.array(off)*UNIT,P,R);return _c[name]
tips={}
def fk(par,off,P,R):
    """Where every joint is, and which way it is turned."""
    n,j=R.shape[:2];W=np.zeros_like(R);X=np.zeros((n,j,3))
    for i in range(j):
        if par[i]<0:W[:,i]=R[:,i];X[:,i]=P
        else:W[:,i]=W[:,par[i]]@R[:,i];X[:,i]=X[:,par[i]]+W[:,par[i]]@off[i]
    return X,W
