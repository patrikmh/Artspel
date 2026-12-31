from wear import *
from fold import *
import time
FACE_BASE=np.zeros(len(V0),bool)
CH={'blink':[('eye-left-closure',1),('eye-right-closure',1)],'open':[('mouth-open',1)],'brow':[('eyebrows-left-up',1),('eyebrows-right-up',1)],'smile':[('mouth-corner-puller',1),('mouth-upward-retraction',.12)],'wide':[('eye-left-opened-up',1),('eye-right-opened-up',1)],'squint':[('eye-left-slit',1),('eye-right-slit',1)],'inner':[('eyebrows-left-inner-up',1),('eyebrows-right-inner-up',1)],'knit':[('eyebrows-left-down',1),('eyebrows-right-down',1)],'sad':[('mouth-depression',1)],'purse':[('mouth-pursing',.7),('mouth-protusion',.5)],'stretch':[('mouth-retraction',1)],'press':[('mouth-compression',1)],'sneer':[('nose-left-elevation',.8),('nose-right-elevation',.8),('mouth-upward-retraction',.5)],'outer':[('eyebrows-left-extern-up',1),('eyebrows-right-extern-up',1)],'part':[('mouth-parling',1)]}
# For speech, and for what a mouth does when nobody is speaking.
CH|={'funnel':[('mouth-eversion',1)],'upper':[('mouth-upward-retraction',1)],'lower':[('mouth-depression-retraction',1)],'chin':[('mouth-elevation',1)],'flare':[('nose-left-dilatation',1),('nose-right-dilatation',1)]}
CHN=list(CH)
def channels(eth):
    o=[]
    for c in CHN:
        d=np.zeros((len(V0),3))
        for u,k in CH[c]:i,q=get(f'expression/units/{eth}/{u}');d[i]+=q*k
        o.append(d)
    return o
for d in channels('caucasian'):FACE_BASE|=np.abs(d).max(1)>.004
def calm(im):
    a=np.asarray(im.convert('RGB'),float);l=(a@[.3,.59,.11])[...,None];return Image.fromarray((l+(a-l)*.50).clip(0,255).astype('uint8'))
def tint_skin(im,rec):
    """The library's skin, taken towards the person: paler, browner, more of the day in it."""
    a=np.asarray(im.convert('RGB'),float)/255;m=rec.get('skin_mul',(1,1,1));s=rec.get('skin_sat',1.);g=rec.get('skin_gamma',1.);l=a@[.3,.59,.11];a=l[...,None]+(a-l[...,None])*s;a=np.clip(a*m,0,1)**g;return Image.fromarray((a*255).astype('uint8'))
def scalp(name,rec):
    """The library paints short hair on the head. Give it the right colour, or take it away."""
    a=img(f'skin_{name}.jpg').convert('RGB');b=img(f'skin_{name}_bare.jpg').convert('RGB') if os.path.exists(TEX+f'skin_{name}_bare.jpg') else a;k=rec.get('scalp',1.);A=np.asarray(a,float);B_=np.asarray(b.resize(a.size),float);la=A@[.3,.59,.11];lb=B_@[.3,.59,.11];m=np.clip((lb-la)/60,0,1);m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)),float)/255
    H=hexa(rec['hair_col'])*255*.62;o=B_*(1-m[...,None]*k)+(H*(.55+.6*(la/np.maximum(20,lb)))[...,None])*m[...,None]*k;return Image.fromarray(o.clip(0,255).astype('uint8'))
def make(id,rec,log=True):
    t0=time.time();v=shape(macros(**rec['macro']),rec.get('face',{}));shoes=Proxy('shoes_'+rec.get('shoes','shoes03'));rig=Rig(v,sole(shoes,v),arm=rec.get('arm',1.07),out=rec.get('out',.15));parts=[];gone=np.zeros(len(v),bool);at=Atlas(2048);X=dict(rec=rec,rig=rig,v=v,parts=parts,at=at,gone=gone)
    # Clothes first: they say how much skin there is left to see.
    rec['wear'](X)
    s=cloth('shoes_'+rec.get('shoes','shoes03'),v,rig,'shoes',kind=LE,col=hexa(rec.get('shoe_col',0x3a2c24))*1.0);gone[s.gone]=True;s.ref=None;sock=region_uv(s,.22,0,1,.21);s.col[sock]=hexa(rec.get('sock',0x2a2826))*1.6;
    if 'stocking' in rec:s.keep(~sock[s.f].all(1));gone[s.gone[rig.pose(v,WB)[s.gone,1]>.13]]=False
    im=img('outfit_shoes03.jpg').convert('L').point(lambda p:min(255,int(60+p*2.6)));at.add('shoes',im.convert('RGB'),img('outfit_shoes04_normal.jpg') if rec.get('shoes')=='shoes04' else pic_nrm(im,1.2),w=256,h=256);parts.append(s)
    # Skin.
    fk=(B['regions'][F]!=255).all(1)&~gone[F].any(1);
    if 'cull' in rec:fk&=~rec['cull'](X,rig.pose(v,WB))[F].any(1)
    P=rig.pose(v,WB);uvc=UV[FT].mean(1);head=(uvc[:,0]>.635)&(1-uvc[:,1]<.862);hand=(1-uvc[:,1]>.80)&~head;name=rec['skin'];sk=tint_skin(scalp(name,rec),rec)
    if 'paint' in rec:sk=rec['paint'](sk)
    body=~head&~hand
    for nm,m,box,w,h in(('head',head,(.635,.165,1,.985),744,1672) if False else ('head',head,(.635,.165,1,.865),746,1432),('hand',hand&(uvc[:,0]<.635),(0,.78,.78,1),rec.get('hand_px',620),rec.get('hand_px',620)*350//620),('body',body,(0,0,.785,.87),rec.get('body_px',300),rec.get('body_px',300)*340//300),('gum',hand&(uvc[:,0]>=.635),(.74,.84,.94,1),72,58)):
        q=m&fk
        if not q.any():continue
        p=Part(SK if nm!='gum' else MO,P,WB,tris(F[q]),UV,tris(FT[q]),nm,name=nm);p.base=np.arange(len(P));c=rec.get('stocking')
        if nm=='body' and c is not None:low=(P[:,1]<rec.get('stocking_y',.80))[p.f].all(1);l=Part(CL,P,WB,p.f[low],col=hexa(c),name='body2');parts.append(l);p.keep(~low)
        if nm=='hand' and c is not None:foot=(P[:,1]<.30)[p.f].all(1);l=Part(CL,P,WB,p.f[foot],col=hexa(c),name='body3');parts.append(l);p.keep(~foot)
        if nm=='hand' and 'glove' in rec:p.col[:]=hexa(rec['glove'])*1.3;p.kind=LE
        parts.append(p);at.add(nm,sk,pic_nrm(sk,rec.get('grain',1.5)*(1 if nm=='head' else .7),.7),box,w,h)
        if nm=='head':X['head']=p
    e=cloth('eyes_high-poly',v,rig,'eye',kind=EY);u=e.uv[e.t].mean(1);e.keep(~((u[:,0]>.85)&(1-u[:,1]>.85)));e.w=np.zeros_like(e.w);L=e.v[:,0]>0;e.w[L,JI['eyL']]=1;e.w[~L,JI['eyR']]=1;parts.append(e);at.add('eye',calm(img(f"eyes_{rec.get('eyes','brown')}.png")),None,w=248,h=248)
    for nm,f,tx,col,w,h in(('brow','eyebrows_'+rec.get('brow','eyebrow001'),'eyebrows_'+rec.get('brow','eyebrow001')+'.png',rec.get('brow_col',rec['hair_col']),256,rec.get('brow_px',256)),('lash','eyelashes_'+rec.get('lash','eyelashes01'),'eyelashes_'+rec.get('lash','eyelashes01')+'.png',rec.get('lash_col',0x1a1412),200,200)):
        p=Proxy(f);q=Part(HA,rig.pose(p.fit(v),p.carry(WB)),p.carry(WB),p.f,p.uv,p.t,nm,(1,1,1),name=nm);q.refs=p.refs;q.rw=p.w;n=p.uv.min(0);x=p.uv.max(0);im=img(tx).convert('RGBA');a=np.asarray(im).astype(float);c=hexa(col)*255;l=a[...,:3].mean(2)/255;o=np.dstack([c[None,None]*(.65+.7*l[...,None]),a[...,3]*rec.get('brow_a',1.) if nm=='brow' else a[...,3]]);im=Image.fromarray(o.clip(0,255).astype('uint8'),'RGBA');at.add(nm,im,None,(max(0,n[0]-.01),max(0,1-x[1]-.01),min(1,x[0]+.01),min(1,1-n[1]+.01)),w,h);parts.append(q)
    p=Proxy('teeth_teeth_base');q=Part(MO,rig.pose(p.fit(v),p.carry(WB)),p.carry(WB),p.f,p.uv,p.t,'teeth',(.92,.88,.80),name='teeth');q.refs=p.refs;q.rw=p.w;at.add('teeth',img('teeth_teeth_base.png').convert('RGB'),None,w=180,h=180);parts.append(q)
    # Hair.
    for hn in ([rec['hair']] if isinstance(rec.get('hair'),str) else rec.get('hair') or []):
        q=cloth('hair_'+hn,v,rig,'hair',kind=HA);m=q.mat;tx=m.get('dye') or m['diffuse'];im=img(tx).convert('RGBA');a=np.asarray(im).astype(float);c=hexa(rec['hair_col']);l=(a[...,:3]@[.3,.59,.11])/255;l=l/max(.2,np.percentile(l[a[...,3]>128],80));o=np.dstack([np.clip(l[...,None],0,1.5)**rec.get('hair_con',1.2)*c[None,None]*255*1.25,a[...,3]]);im=Image.fromarray(o.clip(0,255).astype('uint8'),'RGBA')
        g=Image.fromarray((np.clip(l,0,1.4)/1.4*255).astype('uint8'));at.add('hair',im,pic_nrm(g,2.4,.6),w=rec.get('hair_px',760),h=rec.get('hair_px',760));parts.append(q);X['hair']=q
        if 'hair_fn' in rec:rec['hair_fn'](X,q)
    if 'extra' in rec:rec['extra'](X)
    at.add('white',Image.new('RGB',(8,8),(255,255,255)),None,w=24,h=24)
    out=finish(id,X);
    if log:print(id,'%.1fs'%(time.time()-t0),'verts',len(out['p']),'tris',len(out['f']),'height %.3f'%out['p'][:,1].max())
    return out
def finish(id,X):
    parts,at,rig=X['parts'],X['at'],X['rig'];at.pack();P,N,U,C,K,W,Fi=[],[],[],[],[],[],[];o=0;fr=[];names=[]
    for q in parts:
        used=np.unique(q.f)
        if not len(used):continue
        n=q.n if q.n is not None else normals(q.v,q.f)
        if q.pic is None:
            m=np.full(len(q.v),-1);m[used]=np.arange(len(used));a=used;f=m[q.f];c,z,_,_=at.rect['white'];uv=np.broadcast_to(c+z/2,(len(a),2))
        else:a,uv,f=split(q.v,q.uv,q.f,q.t);uv=at.map(q.pic,uv)
        P.append(q.v[a]);N.append(n[a]);U.append(uv);C.append(q.col[a]);K.append(np.full(len(a),q.kind));W.append(q.w[a]);Fi.append(f+o);names.append((q.name,o,len(a),sum(len(x) for x in Fi)-len(f),len(f)))
        if hasattr(q,'base'):
            b=q.base[a];m=FACE_BASE[b]&(q.w[a][:,JI['head']]>.5);i=np.nonzero(m)[0];fr.append(np.stack([i+o,b[i],b[i],b[i],np.full(len(i),255),np.zeros(len(i),int),np.zeros(len(i),int)],1))
        elif hasattr(q,'refs'):
            r=q.refs[a];w=np.clip(q.rw[a],0,None);w/=np.maximum(1e-9,w.sum(1,keepdims=True));fr.append(np.concatenate([(np.arange(len(a))+o)[:,None],r,np.round(w*255).astype(int)],1))
        o+=len(a)
    p=np.concatenate(P);n=np.concatenate(N);f=np.concatenate(Fi);k=np.concatenate(K).astype(int);w=np.concatenate(W)
    # How much of the sky, and of the street's light, each point can see.
    from embreex.mesh_construction import TriangleMesh
    from embreex import rtcore_scene as rs
    sc=rs.EmbreeScene();solid=(k[f[:,0]]!=HA)|True;TriangleMesh(sc,p[f[solid]].astype(np.float32));R_=96;rnd=np.random.RandomState(2);z=(np.arange(R_)+.5)/R_;ph=np.arange(R_)*2.399963;d=np.stack([np.sqrt(z)*np.cos(ph),np.sqrt(z)*np.sin(ph),np.sqrt(1-z)],1)
    t=np.cross(n,np.where(np.abs(n[:,:1])<.9,[[1.,0,0]],[[0,1.,0]]));t/=np.maximum(1e-9,np.linalg.norm(t,axis=1,keepdims=True));b=np.cross(n,t);ao=np.zeros(len(p));org=(p+n*.0025).astype(np.float32);reach=.30
    for i in range(R_):
        dr=(t*d[i,0]+b*d[i,1]+n*d[i,2]).astype(np.float32);h=sc.run(org,dr,query='DISTANCE');h=np.where(h>1e6,9,h);ao+=np.clip(h/reach,0,1)**.7
    ao/=R_;sh=np.concatenate([np.full(len(q_),getattr(p_,'sheet',False)) for p_,q_ in zip([x for x in parts if len(np.unique(x.f))],P)])
    if sh.any():
        a2=np.zeros(sh.sum());o2=(p[sh]-n[sh]*.0025).astype(np.float32)
        for i in range(0,R_,2):
            dr=(t[sh]*d[i,0]+b[sh]*d[i,1]-n[sh]*d[i,2]).astype(np.float32);h=sc.run(o2,dr,query='DISTANCE');h=np.where(h>1e6,9,h);a2+=np.clip(h/reach,0,1)**.7
        ao[sh]=np.maximum(ao[sh],a2/(R_/2))
    ao=np.where(k==HA,.35+.65*ao,ao)
    # Soften over the skin so that no triangle can be told from its neighbour.
    from scipy.sparse import coo_matrix
    e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);u,inv=np.unique(np.round(p,5),axis=0,return_inverse=True);inv=inv.ravel();A=coo_matrix((np.ones(len(e)*2),(np.r_[inv[e[:,0]],inv[e[:,1]]],np.r_[inv[e[:,1]],inv[e[:,0]]])),shape=(len(u),)*2).tocsr();A.data[:]=1;dg=np.maximum(1,np.asarray(A.sum(1)).ravel());s=np.bincount(inv,ao)/np.bincount(inv)
    for _ in range(2):s=.5*s+.5*(A@s)/dg
    ao=s[inv]
    return dict(id=id,p=p,n=n,uv=np.concatenate(U),c=np.clip(np.concatenate(C),0,1),k=k,w=w,f=f,ao=ao,face=np.concatenate(fr),T=rig.T,curl=rig.curl,palm=rig.palm,limb=rig.limb,col=at.col,nrm=at.nrm,names=names,lens=X.get('lens'))
def skyline(at):
    pass
