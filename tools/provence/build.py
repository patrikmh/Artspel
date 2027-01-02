"""From a description of somebody to a small file the game can paint."""
from wardrobe import *
from hair import _f,_P,_HEAD
import json,gzip,base64,time,subprocess
HD=7
_LIPS=int(np.argmin(np.linalg.norm(_P-LIP-[0,0,.004],axis=1)+(~_HEAD)*9));_CHIN=int(np.argmin(np.linalg.norm(_P-[0,CHINY,LIP[2]-.012],axis=1)+(~_HEAD)*9))
def skin_picture(rec,size=(512,512),X=None):
    """The skin of the library, unrolled the same way for everybody and made brighter or paler for this one."""
    im=tint_skin(Image.open(TEX+f"skin_{rec['skin']}_bare.jpg").convert('RGB'),rec);a=np.asarray(im,float)/255;f,uv,ft=head_corners();w,h=size;src=UV[ft].copy()
    # Somebody has already painted lashes on the edge of the lid. Lids get the colour of the skin above them.
    for L in LIDS:
        for r_ in('edge','rim','near','over'):
            for a_,b_ in zip(L[r_],L['high']):q=f==a_;src[q]=UV[ft[f==b_][0]]
    zero=np.zeros(len(_P));be,bc=(X or {}).get('beard',(zero,np.zeros(3)));sc,cc=(X or {}).get('scalp',(zero,np.zeros(3)));at=np.concatenate([src,be[f][...,None],sc[f][...,None]],-1);out=np.zeros((h,w,4),np.float32);m=np.zeros((h,w),np.uint8)
    for off in(0,-1):
        c=np.stack([uv[...,0]+off,1-uv[...,1]],-1);o,k=raster(c,at,w,h);k=(k>0)&(m==0);out[k]=o[k];m[k]=1
    from scipy.ndimage import distance_transform_edt
    i=distance_transform_edt(m==0,return_distances=False,return_indices=True);out=out[tuple(i)];H,W=a.shape[:2];a=a[np.clip(((1-out[...,1])*H).astype(int),0,H-1),np.clip((out[...,0]*W).astype(int),0,W-1)];from scipy.ndimage import gaussian_filter
    # A lid is one clean tone, a little warmer than the skin over it.
    for L in LIDS:
        own=np.isin(f,[i for r_ in('edge','rim','near','over') for i in L[r_]]).any(1)&np.isin(f,[i for r_ in('edge','rim','near','over','fold') for i in L[r_]]).all(1);c=np.stack([uv[own][...,0],1-uv[own][...,1]],-1);_,k=raster(c,np.zeros((own.sum(),3,1)),w,h);k=gaussian_filter((k>0).astype(float),1.0);k=np.clip(k*1.9,0,1)[...,None];tone=np.mean([a[int(np.clip((1-uv[f==i][0][1])*h,0,h-1)),int(np.clip(uv[f==i][0][0]*w,0,w-1))] for i in set(L['high'])],0);a=a*(1-k)+tone*[.90,.77,.72]*k
    for k_,c_,t_ in((2,bc,.88),(3,cc,.96)):q=np.clip(gaussian_filter(out[...,k_],1.1),0,1)[...,None]*t_;a=a*(1-q)+np.asarray(c_)*q
    return a,m
_HC=None
def head_corners():
    """Every triangle of a head, with its places in the rolled-out picture."""
    global _HC
    if _HC is None:
        ok=(B['regions'][F]!=255).all(1);uvc=UV[FT].mean(1);head=(uvc[:,0]>.635)&(1-uvc[:,1]<.862);q=ok&head;f=tris(F[q]);ft=tris(FT[q]);u=FUV[f].copy();wide=(u[...,0].max(1)-u[...,0].min(1))>.5;s=wide[:,None]&(u[...,0]<.5);u[...,0]+=s;_HC=(f,u,ft)
    return _HC
def hue_(c):
    import colorsys
    return colorsys.rgb_to_hsv(*c)
def body_(id,rec,log=True):
    t0=time.time();v=shape(macros(**rec['macro']),rec.get('face',{}));shoes=Proxy('shoes_'+rec.get('shoes','shoes03'));rig=rigged(v,shoes,rec.get('arm',1.02),rec.get('out',.13),rec.get('head',1.09),rec.get('hand',1.05));P=rig.pose(v,WB);gone=np.zeros(len(v),bool);X=dict(rec=rec,rig=rig,v=v,P=P,parts=[],gone=gone,at=Atlas(64));X['skull']=Head(X);rec['wear'](X)
    s=cloth('shoes_'+rec.get('shoes','shoes03'),v,rig,'shoes',kind=LE,col=hexa(rec.get('shoe_col',0x6a3a24)));gone[s.gone]=True;sock=region_uv(s,.22,0,1,.21);s.col[sock]=hexa(rec['sock']) if 'sock' in rec else hexa(rec.get('shoe_col',0x6a3a24))*.82;s.way='round';s.name='shoes';s.uv=s.t=None;X['parts'].append(s)
    # What is left of the skin.
    f,u,ft=head_corners();k=~gone[f].any(1);hf=f[k];hu=u[k];key=hf*2+(hu[...,0]>1);uq,inv=np.unique(key.reshape(-1),return_inverse=True);bi=uq//2;h=Part(SK,P[bi],WB[bi],inv.reshape(-1,3),name='head');h.base=bi;h.uv_=np.zeros((len(bi),2));h.uv_[inv]=hu.reshape(-1,2);h.n=normals(P,_f)[bi];h.way='skin';X['parts'].append(h);X['head']=h
    ok=(B['regions'][F]!=255).all(1)&~gone[F].any(1);uvc=UV[FT].mean(1);isf=(uvc[:,0]>.635)&(1-uvc[:,1]<.862);hand=(1-uvc[:,1]>.80)&~isf;tx=np.asarray(tint_skin(Image.open(TEX+f"skin_{rec['skin']}_bare.jpg").convert('RGB'),rec),float)/255;vc=np.ones((len(v),3));fl=tris(F[ok]);tl=tris(FT[ok]);q=UV[tl.reshape(-1)];vc[fl.reshape(-1)]=tx[np.clip(((1-q[:,1])*2048).astype(int),0,2047),np.clip((q[:,0]*2048).astype(int),0,2047)]
    gum=hand&(uvc[:,0]>=.635)&(WB[F][...,JI['head']].mean(1)>.5)
    for nm,m in(('hand',hand&~gum),('gum',gum),('body',~isf&~hand)):
        m=m&ok
        if not m.any():continue
        # What shows in an open collar is a shirt, if there is one.
        g=tris(F[m]);shirt='shirt' in rec and nm=='body';low=(P[:,1]<(.30 if nm=='hand' else 1.335 if shirt else .80 if 'stocking' in rec else -1))[g].all(1)
        for part_,g_,kind in((nm,g[~low],HD if nm!='gum' else MO),('body2',g[low],CL)):
            if not len(g_):continue
            use=np.unique(g_);mp=np.full(len(P),-1);mp[use]=np.arange(len(use));p=Part(kind,P[use],WB[use],mp[g_],name=part_);p.base=use;p.way='skin' if kind!=CL else 'down'
            if kind==CL:
                p.col[:]=hexa(rec.get('stocking',0x4a4658))
                if shirt:p.col[p.v[:,1]>.80]=hexa(rec['shirt'])
            elif kind==MO:p.col[:]=vc[use]*[.95,.62,.58]
            else:
                # Hands and throats borrow their strokes from a cheek.
                if nm=='hand':i=np.where(p.v[:,0]<0,JI['wrR'],JI['wrL']);d=p.v-rig.T[i];a=np.arctan2(d[:,0]*np.sign(p.v[:,0]),d[:,2]);t=np.maximum(-d[:,1],0);p.uv_=np.stack([.5+a*.095,.56-(.088-np.abs(t%.176-.088))/.30],1)
                else:p.uv_=np.stack([.5+np.arctan2(p.v[:,0],p.v[:,2]+.02)*.11,np.clip(.42+(p.v[:,1]-1.40)/.36,.25,.62)],1)
            X['parts'].append(p)
    p=Proxy('teeth_teeth_base');q=Part(MO,rig.pose(p.fit(v),p.carry(WB)),p.carry(WB),p.f,col=(.93,.88,.76),name='teeth');q.refs=p.refs;q.rw=p.w;q.way='none';q.uv=q.t=None;X['parts'].append(q)
    # Two round eyes: where they sit and how large they are.
    e=Proxy('eyes_high-poly');ev=rig.pose(e.fit(v),e.carry(WB));E_=[]
    for s_ in(-1,1):
        m=np.sign(ev[:,0])==s_;c=ev[m];b=c[c[:,2]<np.percentile(c[:,2],70)];A=np.c_[2*b,np.ones(len(b))];sol=np.linalg.lstsq(A,(b**2).sum(1),rcond=None)[0];r=np.sqrt(sol[3]+(sol[:3]**2).sum());E_.append([*sol[:3],r,c[:,2].max()-sol[2]])
    X['eyes']=E_;S=Strands();rec['hair'](X,S)
    if 'lines' in rec:rec['lines'](X,S)
    if rec.get('hat_line') is not None:S=under_hat(X,S,rec['hat_line'],rec.get('hat_keep',0.))
    S.done(X)
    if 'extra' in rec:rec['extra'](X)
    o=finish_(id,X)
    if log:print(id,'%.1fs'%(time.time()-t0),'corners',len(o['p']),'triangles',len(o['f']),'strands',len(X['strands']['p']) if 'strands' in X else 0,'eye %.3f top %.3f'%(rig.T[JI['eyR'],1],P[:,1].max()),'g %.4f'%rig.g)
    return o,X
def flow(P,N,F_,way,bones):
    """The direction a brush would take here."""
    down=np.tile([0,-1.,0],(len(P),1));out=P*[1,0,1]-np.array([0,0,-.01]);out/=np.maximum(1e-6,np.linalg.norm(out,axis=1,keepdims=True));top=np.clip(N[:,1:2],0,1)**2;d=down*(1-top)+out*top
    if way=='round':d=np.cross(N,d)
    d=d-N*(d*N).sum(1,keepdims=True);l=np.linalg.norm(d,axis=1,keepdims=True);return d/np.maximum(1e-6,l)
def crisp(q,much=.20):
    """Where two colours meet, they meet at an edge. Corners between them are made twice."""
    if q.kind not in(CL,LE) or hasattr(q,'refs') or hasattr(q,'base'):return
    c=q.col[q.f];d=np.linalg.norm(c[:,:,None]-c[:,None],axis=-1);bad=np.nonzero(d.max((1,2))>much)[0]
    if not len(bad):return
    best=d[bad].sum(2).argmin(1);pick=c[bad,best];n=len(q.v);f=q.f.copy();seen={};src=[];col=[]
    for t,w in zip(bad,pick):
        for k in range(3):
            v=f[t,k]
            if np.linalg.norm(q.col[v]-w)<=much*.5:continue
            key=(v,*np.round(w,2))
            if key not in seen:seen[key]=n+len(src);src.append(v);col.append(w)
            f[t,k]=seen[key]
    src=np.array(src)
    if not len(src):return
    nn=q.n if q.n is not None else None;q.v=np.concatenate([q.v,q.v[src]]);q.w=np.concatenate([q.w,q.w[src]]);q.col=np.concatenate([q.col,np.array(col)]);q.f=f
    if nn is not None:q.n=np.concatenate([nn,nn[src]])
def finish_(id,X):
    P,N,U,C,K,W_,D,Fi=[],[],[],[],[],[],[],[];o=0;fr=[];names=[];sheet=[]
    for q in X['parts']:
        crisp(q)
        used=np.unique(q.f)
        if not len(used):continue
        n=q.n if q.n is not None else normals(q.v,q.f)
        if q.n is None:
            # Seams in the pattern are not seams in the light.
            _,inv=np.unique(np.round(q.v,5),axis=0,return_inverse=True);inv=inv.ravel();n=np.stack([np.bincount(inv,n[:,i]) for i in range(3)],1)[inv] if not getattr(q,'sheet',False) else n;n/=np.maximum(1e-9,np.linalg.norm(n,axis=1,keepdims=True))
        m=np.full(len(q.v),-1);m[used]=np.arange(len(used));way=getattr(q,'way','down');d=flow(q.v,n,q.f,way,q.w)
        P.append(q.v[used]);N.append(n[used]);U.append(getattr(q,'uv_',np.zeros((len(q.v),2)))[used]);C.append(q.col[used]);K.append(np.full(len(used),q.kind));W_.append(q.w[used]);D.append(d[used]*(0 if way=='none' else 1));Fi.append(m[q.f]+o);names.append((q.name,o,len(used),sum(len(x) for x in Fi)-len(q.f),len(q.f)));sheet.append(np.full(len(used),getattr(q,'sheet',False)))
        if hasattr(q,'base'):
            b=q.base[used];i=np.nonzero(FACE_BASE[b]&(q.w[used][:,JI['head']]>.5))[0];fr.append(np.stack([i+o,b[i],b[i],b[i],np.full(len(i),255),np.zeros(len(i),int),np.zeros(len(i),int)],1))
        elif hasattr(q,'refs'):
            r=q.refs[used];w=np.clip(q.rw[used],0,None);w/=np.maximum(1e-9,w.sum(1,keepdims=True));fr.append(np.concatenate([(np.arange(len(used))+o)[:,None],r,np.round(w*255).astype(int)],1))
        o+=len(used)
    p=np.concatenate(P);n=np.concatenate(N);f=np.concatenate(Fi);k=np.concatenate(K).astype(int);w=np.concatenate(W_);sh=np.concatenate(sheet);ao=shelter(p,n,f,sh)
    for q in names:
        if q[0]=='hand':ao[q[1]:q[1]+q[2]]=.42+.58*ao[q[1]:q[1]+q[2]]
    # A lid that is up hides itself. When it comes down it is as light as the skin above.
    h=X['head'];i=[q for q in names if q[0]=='head'][0];b=h.base[np.unique(h.f)];a=ao[i[1]:i[1]+i[2]]
    for L in LIDS:
        for r_,lit in(('edge',.78),('rim',.50),('near',.84),('over',.86)):
            for c,d in zip(L[r_],L['high']):
                if (b==c).any() and (b==d).any():a[b==c]=a[b==d].mean()*lit
    return dict(id=id,p=p,n=n,uv=np.concatenate(U),c=np.clip(np.concatenate(C),0,1),k=k,w=w,f=f,d=np.concatenate(D),ao=ao,face=np.concatenate(fr),T=X['rig'].T,curl=X['rig'].curl,palm=X['rig'].palm,limb=X['rig'].limb,names=names,eyes=X['eyes'],strands=X.get('strands'),g=X['rig'].g,lens=X.get('lens'),head=X['head'])
def shelter(p,n,f,sh,R_=80,reach=.26):
    """How much of the sky each corner can see."""
    sc=rs.EmbreeScene();TriangleMesh(sc,p[f].astype(np.float32));z=(np.arange(R_)+.5)/R_;ph=np.arange(R_)*2.399963;d=np.stack([np.sqrt(z)*np.cos(ph),np.sqrt(z)*np.sin(ph),np.sqrt(1-z)],1)
    def look_(m):
        t=np.cross(m,np.where(np.abs(m[:,:1])<.9,[[1.,0,0]],[[0,1.,0]]));t/=np.maximum(1e-9,np.linalg.norm(t,axis=1,keepdims=True));b=np.cross(m,t);a=np.zeros(len(p));org=(p+m*.0025).astype(np.float32)
        for i in range(R_):
            dr=(t*d[i,0]+b*d[i,1]+m*d[i,2]).astype(np.float32);h=sc.run(org,dr,query='DISTANCE');h=np.where(h>1e6,9,h);a+=np.clip(h/reach,0,1)**.7
        return a/R_
    ao=look_(n)
    if sh.any():ao=np.where(sh,np.maximum(ao,look_(-n)),ao)
    from scipy.sparse import coo_matrix
    e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);u,inv=np.unique(np.round(p,5),axis=0,return_inverse=True);inv=inv.ravel();A=coo_matrix((np.ones(len(e)*2),(np.r_[inv[e[:,0]],inv[e[:,1]]],np.r_[inv[e[:,1]],inv[e[:,0]]])),shape=(len(u),)*2).tocsr();A.data[:]=1;dg=np.maximum(1,np.asarray(A.sum(1)).ravel());s=np.bincount(inv,ao)/np.bincount(inv)
    for _ in range(2):s=.5*s+.5*(A@s)/dg
    return s[inv]
# ——— To the game ———
def top4_(w):
    i=np.argsort(-w,1)[:,:4];v=np.take_along_axis(w,i,1);v/=np.maximum(1e-9,v.sum(1,keepdims=True));q=np.floor(v*255+.5).astype(int);q[:,0]+=255-q.sum(1);return i.astype(np.uint8),q.clip(0,255).astype(np.uint8)
OUT=os.environ.get('PROVENCE_OUT','/tmp/provence/')
def wall_(o,X):
    """How far out a skirt hangs, in eight directions and at four heights. Shoes and knees have to stay inside. What hangs under it does not count."""
    if not X.get('skirted',0):return None
    c=o['w'][:,[JI[f'c{i}'] for i in range(8)]].sum(1)>.5;p=o['p'][c];r=np.hypot(p[:,0],p[:,2]);a=np.arctan2(p[:,0],p[:,2]);out=[]
    for i in range(8):
        near=np.abs(np.angle(np.exp(1j*(a-i*np.pi/4))))<.28;row=[]
        for y in(.10,.30,.50,.70):
            m=near&(np.abs(p[:,1]-y)<.06);q=r[m];row.append(round(float(np.percentile(q[q>.85*q.max()],40)),3) if len(q)>3 else 0)
        # Above the hem of a short one there is nothing. It counts as wide as its edge.
        for q in(2,1,0):row[q]=row[q] or row[q+1]
        out.append(row)
    return out
def ship_(o,X):
    d=OUT+'raw/'+o['id'];os.makedirs(d,exist_ok=True);w=lambda n,a,t:open(f'{d}/{n}.bin','wb').write(np.ascontiguousarray(a,t).tobytes());j,v=top4_(o['w'])
    w('p',o['p'],'<f4');w('n',o['n'],'<f4');w('uv',np.clip(o['uv']*[.5,1],0,1),'<f4');w('c',np.concatenate([o['c'],o['ao'][:,None]],1),'<f4');w('k',o['k'],'u1');w('j',j,'u1');w('w',v,'u1');w('d',o['d'],'<f4');w('f',o['f'],'<u4');w('face',o['face'],'<i4')
    s=o['strands'];m=0
    if s is not None and len(s['p']):
        q=s['p'];m=len(q);P=q.reshape(-1,3);H=X['skull'];h=np.zeros((len(P),len(JN)));h[:,JI['head']]=1
        for i,b in enumerate(s['bone']):
            if b is not None:h[i*5:i*5+5]=b
        sj,sw=top4_(h);t=cKDTree(H.P[FACE_IDS]);dd,ii=t.query(P,3);g=1/np.maximum(1e-4,dd)**2;g/=g.sum(1,keepdims=True);r=FACE_IDS[ii];on=np.repeat(s['face'],5);g=np.where(on[:,None],np.round(g*255),0).astype(int)
        w('sp',P,'<f4');w('sn',s['n'].reshape(-1,3),'<f4');w('sc',np.concatenate([s['c'],(s['w']/.02)[:,None]],1),'<f4');w('st',np.round(s['t']*100),'i1');w('sj',sj,'u1');w('sw',sw,'u1');w('sr',r,'<u2');w('sg',g,'u1')
    T=o['T'];rec=X['rec'];json.dump(dict(id=o['id'],names=o['names'],strands=m,T=T.round(5).tolist(),curl={f'{a}{b}':c.round(4).tolist() for (a,b),c in o['curl'].items()},palm={k:c.round(4).tolist() for k,c in o['palm'].items()},limb=[round(float(x),4) for x in o['limb']],eyes=[[round(float(x),5) for x in e] for e in o['eyes']],g=round(float(o['g'])/.093,4),lens=o['lens'],hem=X.get('skirted',0),wall=wall_(o,X),lips=X['P'][_LIPS].round(4).tolist(),chin=X['P'][_CHIN].round(4).tolist()),open(d+'/meta.json','w'));subprocess.run(['node',os.path.join(HERE,'pack.mjs'),d,OUT+o['id']+'.bin'],check=True)
    a,_=skin_picture(rec,(512,512),X);Image.fromarray((a*255).clip(0,255).astype('uint8')).save(OUT+o['id']+'.webp',quality=82,method=6);print('   ',os.path.getsize(OUT+o['id']+'.bin')//1024,'kB body',os.path.getsize(OUT+o['id']+'.webp')//1024,'kB skin')
FACE_IDS=np.nonzero(_HEAD&np.isin(np.arange(len(_P)),_f))[0]
# What a face does when nobody asks it to do anything.
_m=lambda **k:dict(mood=k)
EXTRA=dict(vincent=_m(lids=-.06),winter=_m(lids=.02,inner=.16),anselm=_m(lids=.02,smile=.10,inner=.06),odile=_m(lids=-.02,smile=.20,heat=1.3),baptiste=_m(lids=.03,knit=.16,brow=-.05),margot=_m(lids=.0,knit=.08,smile=.04),luc=_m(lids=.02,smile=.16,heat=.9),colette=_m(lids=.02,smile=.12,heat=.9),sylvain=_m(lids=.04,smile=.10),matthieu=_m(lids=.02,smile=.18,heat=.8),hortense=_m(lids=-.03,smile=.08,heat=.8),gaspard=_m(lids=.12,smile=.20,heat=2.4),elise=_m(lids=.0,inner=.24,smile=.03,heat=.5),corbin=_m(lids=-.03,knit=.20,brow=.05),fantine=_m(lids=.0,smile=.18,heat=.5),theodule=_m(lids=-.06,brow=.12),woman=_m(lids=-.03,smile=.08,heat=.5),picker=_m(lids=-.02,smile=.14),sunflower=_m(lids=.02,smile=.18,heat=.9),boy=_m(lids=-.01,smile=.06,heat=.7),hero=_m(lids=-.03,smile=.06,heat=.6))
def index_():
    """One small list of everybody: where the joints are, so that they can move before their bodies have arrived."""
    import glob
    D=os.path.join(HERE,'../../dist/assets/night/');os.makedirs(D,exist_ok=True);o={}
    for f in sorted(glob.glob(OUT+'*.bin')):
        n=os.path.basename(f)[:-4];z=open(f,'rb').read();b=gzip.decompress(z);k=int.from_bytes(b[:4],'little');h=json.loads(b[4:4+k]);o[n]={'T':[[round(x,4) for x in t] for t in h['T']],'curl':{a:[round(x,3) for x in c] for a,c in h['curl'].items()},'palm':h['palm'],'top':round(h['top'],3),'eyes':h['eyes'],'g':h['g'],'hem':h.get('hem',0),**({'wall':h['wall']} if h.get('wall') else {}),'lips':h['lips'],'chin':h['chin']};json.dump(base64.b64encode(z).decode(),open(D+n+'.json','w'));os.system(f'cp {OUT}{n}.webp {D}')
        o[n]|=EXTRA.get(n,{})
    json.dump(o,open(os.path.join(HERE,'../../src/provence/index.json'),'w'),separators=(',',':'));print(len(o),'people',sum(os.path.getsize(q) for q in glob.glob(D+'*'))//1024,'kB in all')
