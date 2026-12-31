# Surfaces of the city: albedo and height for eighteen materials, all tileable.
import numpy as np,sys
from PIL import Image
from scipy import ndimage as nd
N=512;rng=np.random.default_rng(1943)
yy,xx=np.mgrid[0:N,0:N]/N
def noise(f,seed,sy=None):
    # tileable value noise, f cells across
    r=np.random.default_rng(seed);fy=sy or f;g=r.random((fy,f));x=xx*f;y=yy*fy;i=x.astype(int);j=y.astype(int);u=x-i;v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v)
    a=g[j%fy,i%f];b=g[j%fy,(i+1)%f];c=g[(j+1)%fy,i%f];d=g[(j+1)%fy,(i+1)%f];return (a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v
def fbm(f,seed,o=5,g=.5,sy=None):
    s=0;a=1;t=0
    for k in range(o):s=s+a*noise(f*2**k,seed+k,None if sy is None else sy*2**k);t+=a;a*=g
    return s/t
def worley(n,seed,k=1):
    r=np.random.default_rng(seed);p=r.random((n,2));d=np.full((N,N,k+1),9.)
    for q in p:
        dx=np.abs(xx-q[0]);dx=np.minimum(dx,1-dx);dy=np.abs(yy-q[1]);dy=np.minimum(dy,1-dy);e=np.hypot(dx,dy);d=np.sort(np.concatenate([d,e[...,None]],2),2)[...,:k+1]
    return d
def blur(a,s):return nd.gaussian_filter(a,s,mode='wrap')
def mix(a,b,t):
    t=np.asarray(t)[...,None] if np.ndim(a)==3 or np.ndim(b)==3 or (np.ndim(a)==1) else t
    return np.asarray(a)*(1-t)+np.asarray(b)*t
def hexc(h):return np.array([h>>16&255,h>>8&255,h&255])/255.
sat=lambda x:np.clip(x,0,1)
def smooth(a,b,x):t=sat((x-a)/(b-a));return t*t*(3-2*t)
def solid(h):return np.ones((N,N,3))*hexc(h)
def bricks(cols,rows,bond,joint,seed,tones,mortar,chip=.5,header=0):
    r=np.random.default_rng(seed);px=xx*cols;py=yy*rows;row=np.floor(py).astype(int);wx=noise(9,seed+50)*.05;px=px+wx
    # which brick
    off=np.where(row%2==0,0,.5) if bond=='run' else np.where(row%2==0,0,.25)
    head=(header>0)&(row%header==header-1) if header else np.zeros_like(row,bool)
    if bond=='flemish':
        u=(px+off*3)/1.5;c=np.floor(u);f=(u-c)*1.5;isH=f>1.;bi=c*2+isH;fx=np.where(isH,(f-1)/.5,f);w=np.where(isH,.5,1.)
        n=int(cols/1.5*2)
    else:
        u=np.where(head,(px+.25)*2,px+off);c=np.floor(u);fx=u-c;bi=c;w=np.where(head,.5,1.);n=cols*2
    fy=py-row;tab=r.random((rows,n*2+4,4));q=tab[row%rows,(bi.astype(int))%(n if bond=='flemish' else 1000000) if bond=='flemish' else np.where(head,bi.astype(int)%(cols*2),bi.astype(int)%cols)]
    bw=1.70/cols*w;bh=1.60/rows
    ex=np.minimum(fx,1-fx)*bw;ey=np.minimum(fy,1-fy)*bh;j=joint*(1+.35*(noise(48,seed+3)-.5))
    rough=.0018*(noise(64,seed+4)-.5)+.0022*(noise(26,seed+5)-.5)
    d=np.minimum(ex,ey)+rough;corner=np.hypot(np.maximum(j*2.2-ex,0),np.maximum(j*2.2-ey,0));d=np.minimum(d,j*2.2-corner)
    edge=smooth(j*.55,j*1.15,d)
    pits=smooth(.70,.86,noise(110,seed+6))*.35+smooth(.72,.85,noise(46,seed+7))*.4
    chips=smooth(.57,.74,fbm(20,seed+8,3))*chip
    face=.80+.12*(q[...,1]-.5)+.022*fbm(34,seed+9,3)-.10*pits-.22*chips+(fx-.5)*.05*(q[...,2]-.5)*2
    h=edge*face+(1-edge)*(.40+.10*fbm(60,seed+10,3))
    # colour: every brick its own firing
    T=np.stack([hexc(t) for t in tones]);k=q[...,0]*(len(tones)-1);i0=np.floor(k).astype(int);t=(k-i0)[...,None];col=T[i0]*(1-t)+T[np.minimum(i0+1,len(tones)-1)]*t
    col=col*(.86+.26*q[...,3])[...,None];col=col*(.80+.36*fbm(40,seed+11,4))[...,None]
    col=mix(col,col*.42,pits*.5);col=mix(col,np.ones(3)*.62*col.mean(-1,keepdims=True)+col*.55,chips*.55)
    m=np.ones((N,N,3))*hexc(mortar)*(.72+.5*fbm(70,seed+12,4))[...,None]
    col=mix(m,col,edge);return col,h,edge
def grime(col,h,seed,k=.35,streak=.3,lime=.0):
    s=fbm(4,seed,5);v=fbm(26,seed+1,3,sy=3)
    col=col*(1-k*smooth(.45,.8,s))[...,None];col=col*(1-streak*smooth(.52,.80,v))[...,None]
    if lime:col=mix(col,np.array([.72,.70,.66]),lime*smooth(.60,.86,fbm(7,seed+5,5))*smooth(.4,.7,noise(90,seed+6)))
    return col
L=[]
# 0 red common brick, 1 dark hard-burnt brick, 2 whitewashed brick
c,h,e=bricks(8,24,'run',.0052,11,[0x5c2c23,0x74382a,0x83432f,0x693027,0x8f5240,0x4c2620,0x6e3e36,0x7c4a3c],0x867e72,.5,6);L.append((grime(c,h,1,.26,.07,.14),h))
c,h,e=bricks(8,24,'flemish',.0046,23,[0x3f2a26,0x54342c,0x6a3f33,0x4a302c,0x33282a,0x70473a],0x6f6a63,.35);L.append((grime(c,h,31,.26,.07,.10),h))
c,h,e=bricks(8,24,'run',.0050,37,[0x7a3a2b,0x8d4a37,0x6d3529],0x8d857a,.4,6);flake=smooth(.655,.735,fbm(13,41,6)+.16*(noise(70,44)-.5));p=np.array([.80,.77,.69])*(.80+.28*fbm(30,42,4))[...,None];c=mix(p*(.90+.10*smooth(.2,.8,h))[...,None],c,flake*.60);h=h*(.94+.06*flake)+.05*(1-flake);L.append((grime(c,h,45,.26,.14),h))
# 3 brownstone ashlar
def ashlar(cols,rows,seed,tones,j=.006,rough=1.):
    r=np.random.default_rng(seed);row=np.floor(yy*rows).astype(int);px=xx*cols+np.where(row%2==0,0,.5);b=np.floor(px).astype(int);fx=px-b;fy=yy*rows-row;q=r.random((rows,cols,4))[row%rows,b%cols]
    d=np.minimum(np.minimum(fx,1-fx)*2.4/cols,np.minimum(fy,1-fy)*2.4/rows);e=smooth(j*.4,j*1.5,d+.0012*(noise(60,seed+1)-.5))
    wear=fbm(12,seed+2,6);spall=smooth(.58,.72,fbm(6,seed+3,6));h=e*(.78+.10*(q[...,0]-.5)+rough*(.10*(wear-.5)-.16*spall))+(1-e)*.42
    T=np.stack([hexc(t) for t in tones]);col=T[(q[...,1]*len(tones)).astype(int)%len(tones)]*(.82+.34*wear)[...,None];col=mix(col,col*1.22,spall*.5);col=mix(col*.5,col,e);return col,h
c,h=ashlar(3,6,51,[0x5a4034,0x634639,0x543c32,0x6b4c3d]);L.append((grime(c,h,55,.28,.10),h))
# 4 limestone / cement render
c,h=ashlar(2,4,61,[0x9a9284,0xa59c8c,0x8f887c],.004,.45);cr=worley(26,63)[...,:2];crack=1-smooth(.0,.0035,(cr[...,1]-cr[...,0])+.004*noise(40,64));h=h-.25*crack*smooth(.5,.7,noise(5,66));L.append((grime(c,h,65,.30,.10),h))
# 5 painted iron with rust
base=fbm(30,71,4);blis=smooth(.655,.77,fbm(24,72,5));c=np.ones((N,N,3))*.62*(.88+.2*base)[...,None];c=mix(c,hexc(0x6a3218)*(.6+.8*fbm(50,73,3))[...,None],blis*.55);h=.70+.05*(base-.5)-.12*blis+.05*smooth(.45,.6,fbm(40,74,3));L.append((grime(c,h,75,.2,.08),h))
# 6 painted wood boards
nb=8;b=np.floor(xx*nb).astype(int);fx=xx*nb-b;q=np.random.default_rng(81).random((nb,3))[b];gr=fbm(90,82,4,sy=3);d=np.minimum(fx,1-fx)*.2;e=smooth(.002,.008,d);wear=smooth(.60,.74,fbm(16,83,5,sy=5));c=np.ones((N,N,3))*(.60*(.85+.2*q[...,0])*(.86+.28*gr))[...,None];c=mix(c,hexc(0x8a6a48)*(.6+.7*gr)[...,None],wear*.7);h=e*(.72+.08*q[...,1]+.14*(gr-.5)-.06*wear)+(1-e)*.30;L.append((grime(c,h,85,.25,.2),h))
# 7 roof: tar paper, gravel, patches
g=worley(900,91)[...,0];st=smooth(.022,.008,g);lap=np.abs((yy*3)%1-.02);seam=smooth(.02,.0,lap)*.8;c=np.ones((N,N,3))*hexc(0x35322f)*(.7+.6*fbm(8,92,5))[...,None];c=mix(c,np.array([.42,.40,.37]),st*.5*smooth(.4,.7,fbm(5,93,4)));h=.5+.14*st+.10*seam+.12*(fbm(6,94,5)-.5);L.append((c,h))
# 8 sidewalk: cast slabs, trowelled edges, gum, cracks
sx,sy=2,2;fx=(xx*sx)%1;fy=(yy*sy)%1;d=np.minimum(np.minimum(fx,1-fx),np.minimum(fy,1-fy))*1.5;j=smooth(.003,.011,d);tr=smooth(.035,.06,d);sid=(np.floor(xx*sx)+2*np.floor(yy*sy)).astype(int);q=np.random.default_rng(101).random((4,3))[sid]
ag=noise(200,102)*.5+noise(110,103)*.5;w=worley(16,104);crack=(1-smooth(.0,.0030,(w[...,1]-w[...,0])+.010*(fbm(30,105,3)-.35)))*smooth(.52,.62,fbm(3,106,3))
c=np.ones((N,N,3))*np.array([.50,.485,.455])*(.80+.12*q[...,0]+.22*(ag-.5)+.34*(fbm(5,107,6)-.5))[...,None];c=mix(c*.35,c,j);c=mix(c,c*.4,crack*.8)
gum=np.zeros((N,N));r=np.random.default_rng(108)
for k in range(38):
    X,Y,R=r.random(),r.random(),.004+.006*r.random();dx=np.abs(xx-X);dx=np.minimum(dx,1-dx);dy=np.abs(yy-Y);dy=np.minimum(dy,1-dy);gum=np.maximum(gum,1-smooth(R*.7,R,np.hypot(dx,dy*(1+.4*r.random()))+.0015*(noise(50,109)-.5)))
c=mix(c,np.array([.13,.12,.115]),gum*.75);h=j*(.72+.03*q[...,1]+.05*(ag-.5)+.10*(fbm(4,110,5)-.5)-.02*(1-tr))+(1-j)*.34-.25*crack+.03*gum;L.append((grime(c,h,111,.35,.0),h))
# 9 asphalt: aggregate, tar seams, patches
w=worley(5200,121)[...,0];st=1-smooth(.0025,.0065,w);tone=np.random.default_rng(122).random((N,N));sp=noise(256,123);seams=np.zeros((N,N));sv=np.abs(xx-.5-.12*(fbm(4,124,4)-.5)-.05*np.sin(yy*2*np.pi));seams=1-smooth(.004,.010,sv+.004*noise(40,125));sh=np.abs(yy-.27-.10*(fbm(4,126,4)-.5));seams=np.maximum(seams,(1-smooth(.003,.008,sh+.004*noise(40,127)))*smooth(.42,.5,fbm(3,128,3)))
c=np.ones((N,N,3))*np.array([.150,.148,.150])*(.75+.5*fbm(7,129,5))[...,None];c=mix(c,np.ones((N,N,3))*np.array([.36,.345,.33])*(.6+.8*sp)[...,None],st*(.30+.45*np.random.default_rng(133).random((N,N))));seams=seams*0;h=.52+.085*st+.05*(sp-.5)*(1-st)+.10*(fbm(4,130,5)-.5);h=h*(1-seams)+seams*(.60+.02*noise(60,131));L.append((c,h))
# 10 Belgian blocks
rows,cols=10,6;r=np.random.default_rng(141);row=np.floor(yy*rows).astype(int);px=xx*cols+np.where(row%2==0,0,.5)+.10*(noise(6,142)-.5);py=yy*rows+.10*(noise(6,143)-.5)*0;b=np.floor(px).astype(int);fx=px-b;fy=py-row;q=r.random((rows,cols,4))[row%rows,b%cols]
ex=np.minimum(fx,1-fx)*2.0/cols;ey=np.minimum(fy,1-fy)*2.0/rows;rr=.034;d=np.minimum(np.minimum(ex,ey),rr-np.hypot(np.maximum(rr-ex,0),np.maximum(rr-ey,0)))+.004*(fbm(22,144,4)-.5);e=smooth(.006,.034,d);dome=np.sqrt(sat(e))
h=.16+dome*(.62+.14*(q[...,0]-.5)+.10*(fbm(26,145,5)-.5));c=np.stack([.33+.10*q[...,1],.325+.08*q[...,1],.322+.045*q[...,2]],-1)*(.62+.6*fbm(34,146,5))[...,None];sand=np.ones((N,N,3))*hexc(0x3a3129)*(.6+.8*noise(120,147))[...,None];c=mix(sand,c,smooth(.05,.5,e));L.append((c,h))
# 11 glazed tile
rows,cols=12,12;r=np.random.default_rng(151);b=np.floor(xx*cols).astype(int);row=np.floor(yy*rows).astype(int);fx=xx*cols-b;fy=yy*rows-row;q=r.random((rows,cols,3))[row,b];d=np.minimum(np.minimum(fx,1-fx),np.minimum(fy,1-fy))*.12;e=smooth(.0014,.0046,d);cz=worley(700,152)[...,:2];craze=1-smooth(0,.0016,cz[...,1]-cz[...,0]);c=np.ones((N,N,3))*np.array([.80,.785,.74])*(.90+.12*q[...,0])[...,None];c=mix(c,c*.82,craze*.5);c=mix(np.ones((N,N,3))*.30,c,e);h=e*(.80+.03*(q[...,1]-.5)+.02*(noise(8,153)-.5))+(1-e)*.42;L.append((grime(c,h,154,.16,.08),h))
# 12 canvas / wool
u=xx*128;v=yy*128;wv=np.sin(u*2*np.pi)*.5+.5;wh=np.sin(v*2*np.pi)*.5+.5;ch=((np.floor(u)+np.floor(v))%2);w=np.where(ch>0,wv,wh);sl=fbm(60,161,3);c=np.ones((N,N,3))*(.64*(.78+.22*w)*(.86+.28*sl))[...,None];h=.5+.24*(w-.5)+.12*(sl-.5);L.append((grime(c,h,163,.18,.04),h))
# 13 plaster, tobacco brown at heart
b=fbm(5,171,6);tw=fbm(40,172,4);c=np.ones((N,N,3))*np.array([.70,.66,.58])*(.84+.22*b+.10*(tw-.5))[...,None];w=worley(12,173);crack=(1-smooth(0,.0024,w[...,1]-w[...,0]+.008*(fbm(24,174,3)-.35)))*smooth(.5,.6,fbm(3,175,3));c=mix(c,c*.45,crack*.7);h=.6+.07*(tw-.5)+.08*(b-.5)-.18*crack;L.append((grime(c,h,176,.25,.2),h))
# 14 bark of a London plane: plates that let go, pale where they have
cl=worley(150,181)[...,:2];w2=noise(20,182,5);st_=nd.map_coordinates(cl[...,0],[(yy*N)%N,((xx+.02*(fbm(8,183,4)-.5))*N)%N],order=1,mode='wrap');v=fbm(34,184,4,sy=7);fur=smooth(.50,.66,v);pale=smooth(.55,.63,fbm(7,185,5,sy=4));c=np.ones((N,N,3))*hexc(0x4e463b)*(.62+.7*fbm(40,186,4,sy=14))[...,None];c=mix(c,hexc(0x8f8a72)*(.8+.35*fbm(26,187,4))[...,None],pale*.75);c=mix(c,c*.35,fur*(1-pale)*.9);c=mix(c,hexc(0x3d4a33),.25*smooth(.55,.75,fbm(9,188,4)));h=.62-.30*fur*(1-pale)-.10*pale+.10*(fbm(60,189,3,sy=20)-.5);L.append((c,h))
# 15 granite of the kerbs: grey, speckled, dressed with a hammer
sp=noise(256,191);s2=noise(170,192);c=np.ones((N,N,3))*np.array([.47,.465,.46])*(.84+.22*fbm(6,193,4))[...,None];c=mix(c,np.array([.17,.17,.18]),smooth(.66,.80,sp)*.7);c=mix(c,np.array([.74,.72,.70]),smooth(.68,.82,s2)*.6);c=mix(c,np.array([.55,.44,.40]),smooth(.70,.85,noise(120,194))*.4);jx=np.minimum(xx,1-xx)*2.4;e=smooth(.004,.012,jx+.003*(noise(60,195)-.5));c=mix(c*.25,c,e);h=e*(.70+.07*(noise(90,196)-.5)+.05*(fbm(10,197,4)-.5))+(1-e)*.36;L.append((grime(c,h,198,.30,.0),h))
# 16 steel chequer plate, worn bright on the ridges
u=xx*24;v=yy*24;a=(np.floor(u)+np.floor(v))%2;fu=u%1-.5;fv=v%1-.5;p=np.where(a>0,fu+fv,fu-fv);q_=np.where(a>0,fu-fv,fu+fv);bar=smooth(.13,.05,np.abs(p)*.7)*smooth(.52,.40,np.abs(q_)*.72);ru=smooth(.52,.70,fbm(9,201,5));c=np.ones((N,N,3))*np.array([.36,.365,.37])*(.75+.4*fbm(12,202,4))[...,None];c=mix(c,hexc(0x5a3420)*(.7+.6*noise(80,203))[...,None],ru*.55);c=mix(c,c*1.5,bar*.6*(1-ru));h=.42+.36*bar+.05*(fbm(20,204,3)-.5);L.append((c,h))
# 17 many coats of oil paint on iron or wood: runs, brush marks, a few chips
br=fbm(70,211,3,sy=4);ch=smooth(.775,.815,fbm(22,212,5));run=smooth(.60,.80,noise(40,213,4));c=np.ones((N,N,3))*.62*(.90+.12*br+.08*fbm(5,214,4))[...,None];c=mix(c,hexc(0x3a2a20)*(.7+.6*noise(70,215))[...,None],ch*.85);h=.70+.035*(br-.5)+.05*run-.16*ch+.02*(noise(30,216)-.5);L.append((c,h))
def to8(a):return (sat(a)*255+.5).astype(np.uint8)
A=np.concatenate([to8(c) for c,h in L],0);H=np.concatenate([to8(h) for c,h in L],0)
Image.fromarray(A).save(sys.argv[1]+'/ny-stone.webp',quality=80,method=6);Image.fromarray(H).save(sys.argv[1]+'/ny-relief.webp',quality=84,method=6)
import os;print(len(L),A.shape,[os.path.getsize(sys.argv[1]+'/'+f) for f in('ny-stone.webp','ny-relief.webp')])
# contact sheet, lit from the side
o=Image.new('RGB',(6*360,3*360))
for i,(c,h) in enumerate(L):
    k=7. if i not in(9,12) else 4.;gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;n=np.stack([-gx,-gy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);l=np.array([-.62,-.42,.66]);d=sat((n@l));im=to8(sat(c*(.18+1.15*d)[...,None])**.9);o.paste(Image.fromarray(im).resize((356,356),Image.LANCZOS),((i%6)*360,(i//6)*360))
o.save(os.environ.get('SHEET','/tmp/ny-sheet.jpg'),quality=90)
