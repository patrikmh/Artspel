"""One picture of brush strokes that lies over everybody's face, and one of the
lines a face gets when it frowns, laughs and grows old. Both are laid out on the
average head, so that an eyelid is always an eyelid."""
from hair import *
from hair import _f,_P,_HEAD
import ctypes,subprocess
from scipy.ndimage import gaussian_filter,distance_transform_edt
from scipy.interpolate import RegularGridInterpolator
subprocess.run(['gcc','-O3','-shared','-fPIC','-o','/tmp/lay.so',os.path.join(HERE,'lay.c'),'-lm'],check=True);_l=ctypes.CDLL('/tmp/lay.so')
def sheet(cw=256,ch=64):
    """The same sixteen touches as src/pastose.js makes."""
    r=np.random.RandomState(1888);T=r.rand(64,64);from scipy.ndimage import map_coordinates
    noise=lambda x,y:map_coordinates(T,[np.mod(y,63),np.mod(x,63)],order=1,mode='wrap');H,A,W_=[],[],[]
    v,u=np.meshgrid((np.arange(cw)+.5)/cw,(np.arange(ch)+.5)/ch*2-1);sm=smooth
    for k in range(16):
        S=k*17.31+5;full=.16 if k%4==3 else .06;split=.40+.16*r.rand();warp=.10*np.sin(v*5+S)+.05*np.sin(v*11+S*2);lane=noise((u+warp)*4.2+S,v*1.1+S);hr=noise((u+warp)*13+S*3,v*2.2+S*2);fine=noise((u+warp)*31+S*5,v*4+S);start=.030+.085*u*u+.035*lane;end=.80+full+.18*(lane-.35)+.06*(hr-.5)-.07*u*u;half=.84+.12*(noise(v*5+S,0*v+k+.5)-.5)+.05*(noise(v*17+S,0*v+k+7.5)-.5)-.10*sm((v-.7)/.3);dry=sm((v-.45)/.5);worn=sm((.62*hr+.38*lane+.34-dry*(.48-.6*full))/.12);c=np.minimum.reduce([sm((v-start)/.022+.5),sm((end-v)/.035+.5),sm((half-np.abs(u))/.055+.5),worn]);lip=np.exp(-((np.abs(u)-half+.13)/.085)**2);lift=np.exp(-((v-end+.055)/.035)**2);dent=np.exp(-((v-start-.05)/.05)**2)
        A.append(c);W_.append(sm((noise((u+warp)*2.3+S*7,v*1.3+S*3)*.75+.25*hr-split)/.13));H.append(c*np.clip(.40+.42*(hr-.5)+.24*(fine-.5)+.34*lip*(1-.45*dry)+.24*lift-.12*dent-.10*dry,0,1))
    return [np.ascontiguousarray(np.array(q),np.float32) for q in(H,A,W_)]
N_=1024
def unrolled(n=N_):
    """Where on the average head every point of the picture is."""
    from build import head_corners
    f,u,_=head_corners();at=np.concatenate([_P[f],normals(_P,_f)[f]],-1);o=np.zeros((n,n,6),np.float32);m=np.zeros((n,n),np.uint8)
    for off in(0,-1):
        q,k=raster(np.stack([u[...,0]+off,1-u[...,1]],-1),at,n,n);k=(k>0)&(m==0);o[k]=q[k];m[k]=1
    i=distance_transform_edt(m==0,return_distances=False,return_indices=True);return o[tuple(i)],m
def directions(P,N):
    """How he would have gone round this head with a brush."""
    x,y,z=P[...,0],P[...,1],P[...,2];s=np.sign(x)+(x==0);X=np.abs(x);ey=y-EYE[1];ly=y-LIP[1];b=lambda v,w:np.exp(-(v/w)**2)
    vx=.42*s;vy=-np.ones_like(x);vz=-.25*np.ones_like(x)
    k=smooth((ey-.022)/.02);vx=vx*(1-k)+k*(1.15*np.cos(x*18)*1.0);vy=vy*(1-k)+k*(.50*np.sin(x*26+ey*10)*-s*s-.10)
    dx=(X-abs(EYE[0]))/.0245;dy=(ey+.001)/.0170;e=np.exp(-(dx*dx+dy*dy)*.40)*(z>.05);e=np.clip(e*1.3,0,1);vx=vx*(1-e)+e*(-dy*s*1.15);vy=vy*(1-e)+e*(dx*1.05)
    n=b(x,.0115)*smooth((y-NOSE[1]+.006)/.008)*smooth((EYE[1]+.016-y)/.01);vx=vx*(1-n)+n*.06*s;vy=vy*(1-n)-n
    r=np.hypot(x/.036,ly/.021);m=np.exp(-((r-1.0)/.55)**2)*(z>.06);vx=vx*(1-m)+m*(-ly/.021)*s*s;vy=vy*(1-m)+m*(x/.036);l=(r<.72)&(z>.06);vx=np.where(l,1.,vx);vy=np.where(l,-.30*x/.02,vy)
    j=smooth((CHINY+.030-y)/.02)*smooth((y-CHINY+.030)/.02)*smooth((X-.014)/.02);vx=vx*(1-j)-j*s*.95;vy=vy*(1-j)-j*.42
    nk=smooth((CHINY-.016-y)/.012);vx=vx*(1-nk)+nk*.25*s;vy=vy*(1-nk)-nk;t=np.stack([vx,vy,vz*(1-e)],-1);t-=N*(t*N).sum(-1,keepdims=True);return t/np.maximum(1e-6,np.linalg.norm(t,axis=-1,keepdims=True))
def picture(seed=3,n=N_):
    O,mask=unrolled(n);P,Nn=O[...,:3],O[...,3:];Nn=Nn/np.maximum(1e-6,np.linalg.norm(Nn,axis=-1,keepdims=True));g=lambda a,x:(np.roll(a,-2,x)-np.roll(a,2,x))/4
    Pu=gaussian_filter(g(P,1),(1.2,1.2,0));Pv=gaussian_filter(g(P,0),(1.2,1.2,0));D=directions(P,Nn);a,b,c=(Pu*Pu).sum(-1),(Pu*Pv).sum(-1),(Pv*Pv).sum(-1);d,e=(D*Pu).sum(-1),(D*Pv).sum(-1);det=np.maximum(1e-20,a*c-b*b);ux=(c*d-b*e)/det;uy=(a*e-b*d)/det;L=np.hypot(ux,uy);ux/=np.maximum(1e-6,L);uy/=np.maximum(1e-6,L);L=np.clip(L,600,5200)
    area=np.sqrt(np.maximum(0,a*c-b*b));r=np.random.RandomState(seed);H,A,T=sheet();out=np.zeros((n,n,4),np.float32);out[...,0]=.5;out[...,1]=.25;out[...,2]=.5
    x,y,z=P[...,0],P[...,1],P[...,2];X=np.abs(x);eye=np.hypot((X-abs(EYE[0]))/.022,(y-EYE[1])/.0135)*np.where(z>.05,1,9);lip=np.hypot(x/.030,(y-LIP[1])/.0135)*np.where(z>.06,1,9);fine=np.minimum(eye,lip);front=smooth((z-.03)/.05)*smooth((y-CHINY+.02)/.02)
    flowx,flowy=ux,uy;K=9
    for count,len_,wide,where,wild in((2400,.040,.0060,1+0*front,.30),(3600,.030,.0044,.25+front,.28),(2600,.0215,.0031,.05+front,.26),(2200,.0120,.0019,front*np.exp(-np.maximum(0,fine-1)**2*1.6)+.01,.16),(1300,.0080,.0012,front*(fine<1.30),.10)):
        w=(area*where*(mask>0)).ravel();i=np.searchsorted(np.cumsum(w),r.rand(count)*w.sum());i=np.clip(i,0,n*n-1);Y0,X0=np.divmod(i,n);p=np.zeros((count,K,2),np.float32);h=np.zeros((count,K),np.float32);sc=.65+.75*r.rand(count);near=np.clip(fine[Y0,X0],.35,2.2)/2.2;q=len_*sc*(.45+.55*near);bow=(r.rand(count)-.5)*1.1;tw=(r.rand(count)-.5)*wild*2
        for s_ in(-1,1):
            cx=X0+r.rand(count);cy=Y0+r.rand(count)
            for k in range(K//2+1):
                p[:,K//2+s_*k,0]=cx;p[:,K//2+s_*k,1]=cy;ix=np.mod(cx.astype(int),n);iy=np.clip(cy.astype(int),0,n-1);l=L[iy,ix];h[:,K//2+s_*k]=wide*(.7+.6*sc)/1.3*(.6+.4*near)*l;fx,fy=flowx[iy,ix],flowy[iy,ix];an=tw+bow*s_*k/K;ca,sa=np.cos(an),np.sin(an);gx,gy=fx*ca-fy*sa,fx*sa+fy*ca
                if k:
                    dot=gx*lx+gy*ly_;gx=np.where(dot<0,-gx,gx);gy=np.where(dot<0,-gy,gy)
                lx,ly_=gx,gy;st=q/(K-1)*l;cx=cx+s_*gx*st;cy=cy+s_*gy*st
        ids=np.stack([r.rand(count),r.rand(count)],1).astype(np.float32);kd=r.randint(0,16,count).astype(np.int32);C=ctypes.c_void_p;c_=lambda a:a.ctypes.data_as(C);p=np.ascontiguousarray(p);h=np.ascontiguousarray(h);_l.lay(c_(p),c_(h),count,K,c_(ids),c_(kd),c_(H),c_(A),c_(T),256,64,n,n,c_(out))
    return out,mask,P
def creases(P,mask,n=N_):
    """Red: the forehead. Green: between the brows. Blue: what a laugh does. Alpha: what years do."""
    S=2;m=n*S;ims=[Image.new('L',(m,m),0) for _ in range(4)];dr=[ImageDraw.Draw(i) for i in ims];z=P[...,2]>.02;iy,ix=np.nonzero(z&(mask>0));tr=cKDTree(P[iy,ix][:,:2]);r=np.random.RandomState(8)
    def to(x,y):d,i=tr.query([x,y],6);return (ix[i].mean()+.5)*S,(iy[i].mean()+.5)*S
    def line_(ch,pts,w,dark=255):
        q=[to(*p) for p in pts];t=np.linspace(0,1,len(q));s=np.linspace(0,1,60);X=np.interp(s,t,[a[0] for a in q]);Y=np.interp(s,t,[a[1] for a in q])
        X=gaussian_filter(X,2.2);Y=gaussian_filter(Y,2.2)
        for i in range(59):k=np.sin(np.pi*(i+.7)/60)**.7;e=1.35*w*S*k*(.85+.3*r.rand());dr[ch].line([(X[i],Y[i]),(X[i+1],Y[i+1])],fill=dark,width=max(1,int(e+.5)))
    E0,Y0=abs(EYE[0]),EYE[1];l=LIP[1]
    for i in range(4):line_(0,[(t*(.046-.004*i),Y0+.041+.0105*i+.0042*np.cos(t*2.2)+.0012*np.sin(t*7+i)) for t in np.linspace(-1,1,13)],5.5-.6*i)
    for s in(-1,1):
        line_(1,[(s*(.0062+.0022*np.sin(t*3)),Y0+.011+.026*t) for t in np.linspace(0,1,7)],5.5);line_(1,[(s*(.0125+.004*t),Y0+.020+.014*t) for t in np.linspace(0,1,5)],3.5,170);line_(1,[(s*.012*t,Y0+.0035) for t in np.linspace(-.9,.9,5)],3,130)
        line_(2,[(s*(.0185+.0175*t**.8),NOSE[1]+.004-.040*t) for t in np.linspace(0,1,9)],6);line_(2,[(s*(.040+.008*np.sin(t*3)),NOSE[1]-.004-.036*t) for t in np.linspace(0,1,8)],4,170)
        for i in range(4):line_(2,[(s*(E0+.0200+.016*t),Y0+.0035-.0042*i+(.008-.0065*i)*t) for t in np.linspace(0,1,6)],3.4,210)
        line_(2,[(s*(E0-.014+.030*t),Y0-.0125-.0045*np.sin(t*np.pi)) for t in np.linspace(0,1,8)],3,150)
        for i in range(2):line_(3,[(s*(E0-.016+.034*t),Y0-.0135-.0050*i-.0060*np.sin(t*np.pi)) for t in np.linspace(0,1,8)],4.2-i,230-60*i)
        line_(3,[(s*(.0262+.0045*t),l-.003-.022*t) for t in np.linspace(0,1,6)],4.2);line_(3,[(s*(.019+.016*t),NOSE[1]+.002-.030*t) for t in np.linspace(0,1,7)],3.2,150);line_(3,[(s*(.046+.004*np.sin(t*4)),Y0-.030-.040*t) for t in np.linspace(0,1,7)],3.4,150)
        for i in range(2):line_(3,[(s*(E0+.019+.013*t),Y0+.001-.005*i+(.004-.007*i)*t) for t in np.linspace(0,1,5)],2.8,170)
    for i in range(3):line_(3,[(t*.040,Y0+.045+.012*i+.0035*np.cos(t*2.4)) for t in np.linspace(-1,1,11)],3.0,150)
    line_(3,[(t*.014,l-.0165+.002*np.cos(t*2)) for t in np.linspace(-1,1,7)],3.5,170)
    a=np.stack([np.asarray(i.resize((n,n),Image.LANCZOS),float)/255 for i in ims],-1);return gaussian_filter(a,(.7,.7,0))
if __name__=='__main__':
    o,m,P=picture();c=creases(P,m);D=os.path.join(HERE,'../../dist/assets/night/');os.makedirs(D,exist_ok=True)
    h=o[...,1];a=np.stack([o[...,0],h,o[...,2]],-1);Image.fromarray((a*255).clip(0,255).astype('uint8')).save(D+'touch.webp',quality=90,method=6);
    # Four pictures without an alpha channel: some browsers throw away colour where nothing is seen.
    c_=np.zeros((1024,512,3),'uint8')
    for i,(y,k) in enumerate(((0,0),(0,1),(0,2),(512,0))):c_[y:y+512,:,k]=np.asarray(Image.fromarray((c[...,i]*255).clip(0,255).astype('uint8')).resize((512,512),Image.LANCZOS))
    Image.fromarray(c_).save(D+'lines.webp',quality=90,method=6)
    print('touch',os.path.getsize(D+'touch.webp')//1024,'kB lines',os.path.getsize(D+'lines.webp')//1024,'kB');g=(a*255).clip(0,255).astype('uint8');S=Image.new('RGB',(2048,1024));S.paste(Image.fromarray(g),(0,0));S.paste(Image.fromarray(((1-c[...,:3].max(-1,keepdims=True)*.9)*np.array([230,190,140])*(.55+.6*h[...,None])*(1-.7*c[...,3:])).clip(0,255).astype('uint8')),(1024,0));S.save('/tmp/shots/touch.png')
