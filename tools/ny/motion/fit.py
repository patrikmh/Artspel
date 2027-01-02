"""From an actor's skeleton to ours. Everything is done with the way each bone
is turned in the room; legs are solved afterwards so that shoes stay put."""
import numpy as np
from bvh import *
# The order in which a pose is kept. The first sixteen are the joints the game
# has always had; then a chest, two collarbones.
JN=['hips','spine','neck','head','shR','elR','wrR','shL','elL','wrL','hiR','knR','anR','hiL','knL','anL','chest','clR','clL']
JI={n:i for i,n in enumerate(JN)}
PAR={'hips':None,'spine':'hips','chest':'spine','neck':'chest','head':'neck','clR':'chest','clL':'chest','shR':'clR','shL':'clL','elR':'shR','elL':'shL','wrR':'elR','wrL':'elL','hiR':None,'hiL':None,'knR':'hiR','knL':'hiL','anR':'knR','anL':'knL'}
SRC={'hips':('Hips',),'spine':('LowerBack','Spine'),'chest':('Spine1',),'neck':('Neck','Neck1'),'head':('Head',),'clR':('RightShoulder',),'clL':('LeftShoulder',),'shR':('RightArm',),'shL':('LeftArm',),'elR':('RightForeArm',),'elL':('LeftForeArm',),'wrR':('RightHand',),'wrL':('LeftHand',),'hiR':('RightUpLeg',),'hiL':('LeftUpLeg',),'knR':('RightLeg',),'knL':('LeftLeg',),'anR':('RightFoot',),'anL':('LeftFoot',)}
HZ=30
# Our own bones, as they stand: arms down, legs straight. A person of height one.
HIP=np.array([.1,.88,0]);THIGH=SHIN=.41;ANKLE=.06
ARM={'R':(np.array([-.033,-.249,-.005]),np.array([-.005,-.254,.026])),'L':(np.array([.033,-.249,-.005]),np.array([.005,-.254,.026]))}
def unit(v):return v/np.maximum(1e-9,np.linalg.norm(v,axis=-1,keepdims=True))
def arc(a,b):
    a,b=unit(np.asarray(a,float)),unit(np.asarray(b,float));v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
def q_of(R):
    """Rotation matrices to quaternions, x y z w."""
    m=R.reshape(-1,3,3);t=np.trace(m,axis1=1,axis2=2);q=np.zeros((len(m),4));c=np.stack([t,m[:,0,0],m[:,1,1],m[:,2,2]],1).argmax(1)
    for k in range(4):
        i=np.nonzero(c==k)[0]
        if not len(i):continue
        M=m[i]
        if k==0:s=np.sqrt(1+t[i])*2;q[i]=np.stack([(M[:,2,1]-M[:,1,2])/s,(M[:,0,2]-M[:,2,0])/s,(M[:,1,0]-M[:,0,1])/s,s/4],1)
        elif k==1:s=np.sqrt(1+M[:,0,0]-M[:,1,1]-M[:,2,2])*2;q[i]=np.stack([s/4,(M[:,0,1]+M[:,1,0])/s,(M[:,0,2]+M[:,2,0])/s,(M[:,2,1]-M[:,1,2])/s],1)
        elif k==2:s=np.sqrt(1+M[:,1,1]-M[:,0,0]-M[:,2,2])*2;q[i]=np.stack([(M[:,0,1]+M[:,1,0])/s,s/4,(M[:,1,2]+M[:,2,1])/s,(M[:,0,2]-M[:,2,0])/s],1)
        else:s=np.sqrt(1+M[:,2,2]-M[:,0,0]-M[:,1,1])*2;q[i]=np.stack([(M[:,0,2]+M[:,2,0])/s,(M[:,1,2]+M[:,2,1])/s,s/4,(M[:,1,0]-M[:,0,1])/s],1)
    return unit(q).reshape(R.shape[:-2]+(4,))
def m_of(q):
    x,y,z,w=np.moveaxis(unit(q),-1,0);return np.stack([np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],-1),np.stack([2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],-1),np.stack([2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1)],-2)
def mean_(Rs):
    u,_,v=np.linalg.svd(sum(Rs)/len(Rs));return u@v
def smooth_(a,s):
    """A bell-shaped average along the first axis, ends held."""
    if s<=0:return a
    r=int(np.ceil(3*s));k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum();p=np.concatenate([np.repeat(a[:1],r,0),a,np.repeat(a[-1:],r,0)]);o=np.zeros_like(a)
    for i,w in enumerate(k):o+=w*p[i:i+len(a)]
    return o
def smoothR(R,s):
    u,_,v=np.linalg.svd(smooth_(R,s));return u@v
def yawR(a):
    c,s=np.cos(a),np.sin(a);o=np.zeros(np.shape(a)+(3,3));o[...,0,0]=c;o[...,0,2]=s;o[...,2,0]=-s;o[...,2,2]=c;o[...,1,1]=1;return o
def take(name,a=0,b=None,step=4,calm=2.0,mirror=False):
    """One capture, in the room: joint rotations of ours (n,19,3,3), hip centre, ankles and toes, 30 a second."""
    names,par,off,P,R=load(name);n=len(P);a=int(a*120);b=n if b is None else min(n,int(b*120))
    # What is trembling in the markers is taken out before anything else.
    a0,b0=max(0,a-24),min(n,b+24);P=smooth_(P[a0:b0],calm);R=smoothR(R[a0:b0],calm);X,W=fk(par,off,P,R);N={m:i for i,m in enumerate(names)}
    G=np.zeros((len(P),len(JN),3,3))
    for j,s in SRC.items():
        r=mean_([W[:,N[q]] for q in s]) if len(s)>1 else W[:,N[s[0]]];A=np.eye(3);k=j[-1]
        sg=-1 if k=='R' else 1
        if j[:2]=='sh':A=arc(ARM[k][0],[sg,0,0])
        elif j[:2] in('el','wr'):A=arc(ARM[k][1],[sg,0,0])
        elif j[:2]=='hi':A=arc([0,-1,0],off[N[('Right' if k=='R' else 'Left')+'Leg']])
        elif j[:2]=='kn':A=arc([0,-1,0],off[N[('Right' if k=='R' else 'Left')+'Foot']])
        G[:,JI[j]]=r@A
    leg=np.linalg.norm(off[N['LeftLeg']])+np.linalg.norm(off[N['LeftFoot']]);s=(THIGH+SHIN)/leg
    hip=(X[:,N['LeftUpLeg']]+X[:,N['RightUpLeg']])/2*s;ank=np.stack([X[:,N['RightFoot']],X[:,N['LeftFoot']]],1)*s;toe=np.stack([X[:,N['RightToeBase']],X[:,N['LeftToeBase']]],1)*s
    sl=slice(a-a0,a-a0+(b-a),step);return dict(G=G[sl],hip=hip[sl],ank=ank[sl],toe=toe[sl],name=name,scale=s)
