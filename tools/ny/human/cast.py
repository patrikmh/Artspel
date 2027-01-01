from make import *
def dyed(diff,dye,base,rules=(),con=1.):
    """rules: (box from the top left, colour, how) — how: 'keep' lets the old picture through."""
    d=img(dye).convert('RGB');o=img(diff).convert('RGB').resize(d.size,Image.LANCZOS);D=np.asarray(d,float)/255;O=np.asarray(o,float)/255;h,w=D.shape[:2];l=D@[.3,.59,.11];med=np.median(l[l>.3]);D=(l/med)**con;out=D[...,None]*hexa(base)
    for (x0,y0,x1,y1),c,how in rules:
        s=np.s_[int(y0*h):int(y1*h),int(x0*w):int(x1*w)]
        if how=='keep':out[s]=O[s]*hexa(c)
        elif how=='shirt':q=O[s];L=q@[.3,.59,.11];S=q.max(-1)-q.min(-1);m=smooth((L-.42)/.12)[...,None];out[s]=(L[...,None]/.86)*hexa(c)*m+out[s]*(1-m)
        else:out[s]=D[s][...,None]*hexa(c)
    return Image.fromarray((out.clip(0,1)*255).astype('uint8'))
def add(X,q,col,px=1024,seed=0,deep=1.,base=None,kind='jacket',flat=False):
    X['parts'].append(q);X['gone'][q.gone]=True;at=X['at'];n=min(1024,col.size[0]);at.add(q.pic,col,None if flat else folds(q,X['rig'],n,n,base=base,seed=seed,deep=deep),w=px,h=px);return q
def lounge(X,jacket,trousers=None,shirt=0xe6e2d6,tie=(0x2a2c34,0x50545e),px=1024,seed=0):
    """The two-button suit: jacket, trousers, white collar, tie."""
    q=cloth('outfit_male_elegantsuit01',X['v'],X['rig'],'suit');d=img('outfit_male_elegantsuit01_dye.jpg').convert('RGB');o=img('outfit_male_elegantsuit01.jpg').convert('RGB').resize(d.size,Image.LANCZOS);D=np.asarray(d,float)/255;O=np.asarray(o,float)/255;h,w=D.shape[:2];l=D@[.3,.59,.11];l=l/np.median(l);out=l[...,None]*hexa(jacket);yy,xx=np.mgrid[0:h,0:w];xx=xx/w;yy=yy/h
    if trousers is not None:m=(yy>.47)&(xx<.76);out[m]=l[m][:,None]*hexa(trousers)
    L=O@[.3,.59,.11];box=((xx>.335)&(xx<.495)&(yy<.19))|((xx>.315)&(xx<.40)&(yy>.09)&(yy<.47))|((xx>.89)&(xx<.935)&(yy>.39)&(yy<.47))
    # White where it is bright; the tie lies in a slanting strip between.
    tieb=box&(yy<.185)&(xx>.35)&(xx<.425)&(yy>.055)&(np.abs((xx-.385)+(yy-.12)*.28)<.035);sh=smooth((L-.30)/.18)*box;t=np.clip((L-.25)/.55,0,1);sat=O.max(-1)-O.min(-1);istie=tieb&((sat>.045)|(L<.62));from scipy.ndimage import binary_closing,binary_opening,gaussian_filter;istie=binary_opening(binary_closing(istie,iterations=3),iterations=1);k=gaussian_filter(istie.astype(float),.8)[...,None]
    out=out*(1-sh[...,None])+(L[...,None]/.90)*hexa(shirt)*sh[...,None];out=out*(1-k)+(hexa(tie[0])+(hexa(tie[1])-hexa(tie[0]))*t[...,None])*k;return add(X,q,Image.fromarray((out.clip(0,1)*255).astype('uint8')),px,seed)
def double(X,jacket,trousers=None,shirt=0xe6e2d6,tie=0x3a3c44,buttons=0x1c1814,fem=False,px=1024,seed=0,deep=1.):
    n='toigo_female_double-breasted_suit' if fem else 'toigo_male_double-breasted_suit';q=cloth('outfit_'+n,X['v'],X['rig'],'suit');s=dyed(f'outfit_{n}.jpg',f'outfit_{n}_solid.jpg' if True else '',jacket,[((.545,.29,1,1),trousers if trousers is not None else jacket,''),((.435,.05,.78,.205),shirt,''),((.475,.18,.56,.31),tie,''),((.80,.03,.97,.21),buttons,'')]);s=s.resize((1024,1024),Image.LANCZOS)
    w=np.asarray(img(f'outfit_{n}_dye.jpg').convert('L').resize((1024,1024)),float)/255;w=w/np.median(w);s=Image.fromarray((np.asarray(s,float)*np.clip(w,.7,1.25)[...,None]**.6).clip(0,255).astype('uint8'));return add(X,q,s,px,seed,deep,base=img(f'outfit_{n}_normal.jpg'))
