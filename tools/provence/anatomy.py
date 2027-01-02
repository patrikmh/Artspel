"""Bodies for the night over Saint-Rémy. The same anatomy as in New York
(tools/ny/human, MakeHuman, CC0), but every person keeps their own proportions,
and what is saved is a surface for the brush instead of a photograph."""
import os,sys
HERE=os.path.dirname(os.path.abspath(__file__));NY=os.environ.get('NYHUMAN',HERE+'/../ny/human');sys.path.insert(0,NY)
import body
from garb import *
def M(g,age,muscle=.5,weight=.5,height=.5,prop=.55):return dict(gender=g,age=age,muscle=muscle,weight=weight,height=height,prop=prop,eth=(1,0,0))
def rigged(v,shoes,arm=1.0,out=.13,head=1.0,hand=1.0):
    """Everybody in the game has legs of .82. Whoever is small is made that size first and shrunk afterwards."""
    J=lambda q:joint(v,q);s=sole(shoes,v);h,k,a=(J(f'{n}.R____head') for n in('upperleg01','lowerleg01','foot'));L=np.linalg.norm(k-h)+abs(k[1]-s)
    g=(.82+.085)/L;body.G=g;r=Rig(v,s,arm=arm,out=out);r.g=g*head;body.G=.093;T,A=r.T,r.M
    # A painter gives the head and the hands a little more than nature did.
    o=T[JI['head']].copy();A[JI['head']]*=head
    for k in SIDES:
        e=JI['ey'+k];A[e]*=head;T[e]=o+(T[e]-o)*head;w=T[JI['wr'+k]];A[JI['wr'+k]]*=hand
        for a in range(1,6):
            for b in(1,2,3):j=JI[f'{k}{a}{b}'];A[j]*=hand;T[j]=w+(T[j]-w)*hand
    return r
# ——— A face, rolled out ———
# One picture of brush strokes lies over everybody's face. It is laid out on the
# average head: round it, with most of the room in front, and up it.
_base=shape(macros(**M(.5,.5)))
_rb=rigged(_base,Proxy('shoes_shoes03'));_P=_rb.pose(_base,WB);_hd=_rb.T[JI['head']]
EYE=_rb.T[JI['eyR']]
def across(a):return .5+.5*np.sign(a)*(np.abs(a)/np.pi)**.62
CHIN=None
def unroll(P,T):
    """Places on the average head to a place in the picture."""
    x,y,z=P[:,0],P[:,1],P[:,2];a=np.arctan2(x,z-(T[2]-.085));return np.stack([across(a),(y-(T[1]-.205))/.36],1)
# It is rolled out asleep: a lid that is up hides most of its paint in the fold,
# and shows it again in every blink.
_sleep=dict(zip(CHN,channels('caucasian')))['blink']*.100
FUV=unroll(_P+_sleep*.92,EYE)
# The corners round the left eye: the edge of the lid from the nose outwards, the
# skin just above it, the fold, and the edge below. The right eye mirrors them.
LID=dict(edge=[6844,6841,6838,6785,6784,6790,6793,6796,6799,6802,6805],rim=[13369,13371,13359,13352,13353,13358,13357,13356,13355,13354,13376],near=[11485,11484,11483,11465,11466,11467,11468,11469,11470,11471,11472],over=[6845,6842,6839,6787,6786,6791,6794,6797,6800,6803,6806],fold=[6846,6843,6840,6789,6788,6792,6795,6798,6801,6804,6807],under=[6837,6834,6831,6828,6825,6820,6817,6814,6811])
# Above the fold is plain skin, with no shadow and nobody's paint on it.
_plain=np.nonzero((WB[:13380,JI['head']]>.6)&(_P[:13380,2]>.05))[0];LID['high']=[int(_plain[i]) for i in cKDTree(_P[_plain]).query(_P[LID['fold']]+[0,.0125,.004])[1]]
_twin=cKDTree(_P[:13380]);LIDS=[LID,{k:[int(i) for i in _twin.query(_P[v]*[-1,1,1])[1]] for k,v in LID.items()}]
