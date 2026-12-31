import gzip,json,struct,os,re
import numpy as np
R=os.environ.get('MHDATA','/tmp/claude-0/s/734925845647/scratchpad/mh/pk/ara/package/assets/')
TY={'Uint32Array':np.uint32,'Float32Array':np.float32,'Uint8Array':np.uint8,'Uint16Array':np.uint16,'Int16Array':np.int16}
def pack(f):
    b=gzip.decompress(open(R+f,'rb').read());n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);o=8+n
    return h['meta'],{a['name']:np.frombuffer(b,TY[a['type']],a['length'],o+a['offset']) for a in h['arrays']}
META,B=pack('base.pack')
V0=B['positions'].reshape(-1,3).astype(np.float64);F=B['faceVerts'].reshape(-1,4).astype(int);FT=B['faceUVs'].reshape(-1,4).astype(int);UV=B['uvs'].reshape(-1,2)
BONES=[b['name'] for b in META['bones']]
TM,TA=pack('targets.pack')
def target(name):
    o,n,s=TM['targets'][name];i=np.cumsum(TA['idx'][o:o+n].astype(np.uint32)).astype(np.uint16).astype(int)
    q=lambda a:np.cumsum((TA[a+'lo'][o:o+n].astype(np.uint32)|TA[a+'hi'][o:o+n].astype(np.uint32)<<8)).astype(np.uint16).astype(np.int16)*s
    return i,np.stack([q('x'),q('y'),q('z')],1)
NAMES=list(TM['targets'])
def macros(gender,age,muscle=.5,weight=.5,height=.5,prop=.5,eth=(1,0,0)):
    """MakeHuman's own way of mixing: gender, age (0-1, .5 = 25 years, 1 = 90), muscle, weight, height, proportions, (caucasian, african, asian)."""
    G={'male':gender,'female':1-gender}
    if age<.5:old=0;child=max(0,1-(age-.1875)/.3125) if age>=.1875 else 1;young=1-child
    else:old=(age-.5)*2;young=1-old;child=0
    A={'child':child,'young':young,'old':old};M={'maxmuscle':max(0,muscle*2-1),'minmuscle':max(0,1-muscle*2)};M['averagemuscle']=1-sum(M.values());W={'maxweight':max(0,weight*2-1),'minweight':max(0,1-weight*2)};W['averageweight']=1-sum(W.values())
    H={'maxheight':max(0,height*2-1),'minheight':max(0,1-height*2)};P={'idealproportions':max(0,prop*2-1),'uncommonproportions':max(0,1-prop*2)};E=dict(zip(['caucasian','african','asian'],eth));out={}
    for g,a in G.items():
        for y,b in A.items():
            if a*b<=0:continue
            for e,c in E.items():
                if c>0:out[f'macrodetails/{e}-{g}-{y}']=a*b*c
            for m,c in M.items():
                for w,d in W.items():
                    k=a*b*c*d
                    if k<=0:continue
                    out[f'macrodetails/universal-{g}-{y}-{m}-{w}']=k
                    for h,q in H.items():
                        if q>0:out[f'macrodetails/height/{g}-{y}-{m}-{w}-{h}']=k*q
                    for h,q in P.items():
                        if q>0:out[f'macrodetails/proportions/{g}-{y}-{m}-{w}-{h}']=k*q
                    if g=='female':
                        pass
    return out
_c={}
def get(n):
    if n not in _c:_c[n]=target(n)
    return _c[n]
def shape(mac,detail={}):
    v=V0.copy()
    for n,w in {**mac,**detail}.items():
        if abs(w)<1e-6:continue
        if n not in TM['targets']:print('missing',n);continue
        i,d=get(n);v[i]+=d*w
    return v
def both(name,w):
    """A slider that has a left and a right: name without l-/r-, with -decr/-incr chosen by sign."""
    pre,rest=name.split('/');return {f'{pre}/l-{rest}':w,f'{pre}/r-{rest}':w}
class Proxy:
    def __init__(s,f):
        s.meta,a=pack('proxies/'+f+'.pack');s.refs=a['refs'].reshape(-1,3).astype(int);s.w=a['weights'].reshape(-1,3).astype(float);s.off=a['offsets'].reshape(-1,3).astype(float);s.uv=a['uvs'].reshape(-1,2);s.sizes=a['faceSizes'].astype(int);s.gone=a['deleteVerts'].astype(int)
        f,t=[],[];o=0;fv=a['faceVerts'].astype(int);fu=a['faceUVs'].astype(int)
        for n in s.sizes:
            for k in range(1,n-1):f.append((fv[o],fv[o+k],fv[o+k+1]));t.append((fu[o],fu[o+k],fu[o+k+1]))
            o+=n
        s.f=np.array(f);s.t=np.array(t)
    def fit(s,v):
        sc=np.ones(3)
        for k,q in enumerate(s.meta['scale']):
            if q:sc[k]=abs(v[q[0]][k]-v[q[1]][k])/q[2]
        return (v[s.refs]*s.w[:,:,None]).sum(1)+s.off*sc
    def carry(s,a):
        """Anything known at the corners of the body, moved to the garment."""
        return (a[s.refs]*s.w[...,None]).sum(1)
def joint(v,n):return v[META['joints'][n]].mean(0)
def tris(f):return np.concatenate([f[:,[0,1,2]],f[:,[0,2,3]]])
def split(v,uv,f,t,extra=()):
    """One vertex for every pair of place and picture."""
    k=f.astype(np.int64)*(len(uv)+1)+t;u,inv=np.unique(k.reshape(-1),return_inverse=True);a=(u//(len(uv)+1)).astype(int);b=(u%(len(uv)+1)).astype(int);return a,uv[b],inv.reshape(-1,3)
def normals(v,f):
    n=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);o=np.zeros_like(v);
    for k in range(3):np.add.at(o,f[:,k],n)
    return o/np.maximum(1e-12,np.linalg.norm(o,axis=1,keepdims=True))
