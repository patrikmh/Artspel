import sys,os,json,subprocess
import numpy as np
from PIL import Image
H='/tmp/claude-0/s/734925845647/scratchpad/ny/human/'
OUT=H+'out/folk/'
def top4(w):
    i=np.argsort(-w,1)[:,:4];v=np.take_along_axis(w,i,1);v/=np.maximum(1e-9,v.sum(1,keepdims=True));q=np.floor(v*255+.5).astype(int);q[:,0]+=255-q.sum(1);return i.astype(np.uint8),q.clip(0,255).astype(np.uint8)
def ship(o,size=2048,q=84,nq=80):
    d=H+'raw/'+o['id'];os.makedirs(d,exist_ok=True);os.makedirs(OUT,exist_ok=True);w=lambda n,a,t:open(f'{d}/{n}.bin','wb').write(np.ascontiguousarray(a,t).tobytes());j,v=top4(o['w'])
    w('p',o['p'],'<f4');w('n',o['n'],'<f4');w('uv',np.clip(o['uv'],0,1),'<f4');w('c',np.concatenate([o['c'],o['ao'][:,None]],1),'<f4');w('k',o['k'],'u1');w('j',j,'u1');w('w',v,'u1');w('f',o['f'],'<u4');w('face',o['face'],'<i4')
    json.dump({'id':o['id'],'names':o['names'],'T':o['T'].round(5).tolist(),'curl':{f'{a}{b}':c.round(4).tolist() for (a,b),c in o['curl'].items()},'palm':{k:c.round(4).tolist() for k,c in o['palm'].items()},'limb':[round(float(x),4) for x in o['limb']],'lens':o['lens']},open(d+'/meta.json','w'))
    subprocess.run(['node',H+'pack.mjs',d,OUT+o['id']+'.bin'],check=True)
    c=o['col'] if size==2048 else o['col'].resize((size,size),Image.LANCZOS)
    # Under a hole in the hair lies the colour of the hair, so that no light edge shows.
    a=np.asarray(c);c.save(OUT+o['id']+'.webp',quality=q,method=6,alpha_quality=80,exact=True);o['nrm'].resize((size//2,size//2),Image.LANCZOS).save(OUT+o['id']+'-n.webp',quality=nq,method=6);print('   ',os.path.getsize(OUT+o['id']+'.webp')//1024,'kB picture',os.path.getsize(OUT+o['id']+'-n.webp')//1024,'kB relief')
def muscles():
    """What the muscles of a face do, once for each kind of face."""
    from make import channels,CHN,V0,FACE_BASE,G
    from mh import macros,shape,normals,tris,F,B
    import gzip
    f=tris(F[(B['regions'][F]!=255).all(1)]);out=[];head={'channels':CHN,'sets':[]}
    for eth,e in(('caucasian',(1,0,0)),('african',(0,1,0))):
        v=shape(macros(1,.6,.5,.5,.5,.5,e));n0=normals(v,f)
        for d in channels(eth):
            n=normals(v+d,f)-n0;i=np.nonzero(np.abs(d).max(1)>.0035)[0];q=np.round(d[i]*G/2e-6).clip(-32767,32767).astype('<i2');m=np.round(n[i]*90).clip(-127,127).astype('i1');head['sets'].append(len(i));out+=[np.diff(i,prepend=0).astype('<u2').tobytes(),q.T.tobytes(),m.T.tobytes()]
    h=json.dumps(head).encode();b=len(h).to_bytes(4,'little')+h+b''.join(out);z=gzip.compress(b,9);open(OUT+'muscles.bin','wb').write(z);import base64;json.dump(base64.b64encode(z).decode(),open('/home/claude/artspel/dist/assets/folk/muscles.json','w'));print('muscles',len(z)//1024,'kB',head)
