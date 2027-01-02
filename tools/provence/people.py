"""Everybody who is up in the night over Saint-Rémy."""
from build import *
from hair import _HEAD,_P
RED=[0xa8561c,0xc46a22,0x8a4216,0xd98530,0x7a3a14,0xb8601e,0xe09a40]
RUST=[0x6a3f1a,0x8a4f1e,0xa8662a,0x5a3416,0xb97a34,0x7c4a1e]
SNOW=[0xd9d6c8,0xbdbab0,0xf0ecdc,0x9c9aa4,0xcdc7b2,0xe4dfcb,0x8a8c9c]
GREY=[0x9a968c,0x7c7a7c,0xb8b2a4,0x66656e,0xa8a296,0xc9c3b4]
BROWN=[0x5a3420,0x7a4a2a,0x452818,0x94602e,0x6a3c22,0x3a2016]
AUBURN=[0x7a3018,0x9c4420,0x5c2214,0xb85c28,0x8a381a,0x6a2816]
BLACK=[0x1c1620,0x2c2230,0x141018,0x3a2c38,0x241a22,0x4a3a40]
BLOND=[0xd8963c,0xf0bc5c,0xb87828,0xe8a848,0xc88a34,0xffd880,0xa06a24]
GINGER=[0xc06a2a,0xe08a38,0xa04e1c,0xd87c30,0x8c4018,0xf0a850]
NAVY=0x1c2f66
# ——— What he draws on their clothes ———
def both(X,S,pts,*a,**k):
    for e in(-1,1):ink(X,S,[[e*x,y] for x,y in pts],*a,**k)
def lapels(X,S,col=NAVY,low=1.085,out=.104,half=.0038,fold=True):
    """Turned-back edges, a notch, and the line where the two sides meet."""
    both(X,S,[[.060,1.388],[out-.008,1.320],[out,1.262],[out*.74,1.205],[.044,1.148],[.014,low]],col,half);both(X,S,[[out,1.262],[out*.70,1.278]],col,half*.9)
    if fold:both(X,S,[[.042,1.380],[.058,1.300],[.046,1.222],[.024,1.146],[.012,low+.006]],col,half*.7)
def tailored(X,S,col=NAVY,low=1.085,hem=.845,pockets=.925,half=.0038,b=(1.055,.985,.915),metal=0x2c4f7e):
    lapels(X,S,col,low,half=half);ink(X,S,[[.012,low],[.017,.985],[.013,.905],[.020,hem]],col,half);both(X,S,[[.072,pockets+.010],[.152,pockets+.020]],col,half*1.1);both(X,S,[[.074,pockets-.016],[.113,pockets-.021],[.152,pockets-.006]],col,half*.7);ink(X,S,[[.062,1.168],[.108,1.178]],col,half*.8);buttons(X,S,[(.034,y) for y in b],metal)
    back(X,S,col,half,hem)
def back(X,S,col,half=.0038,hem=.845,yoke=True):
    ink(X,S,[[0,1.345],[.004,1.10],[0,hem+.015]],col,half*.8,'back')
    if yoke:ink(X,S,[[-.155,1.305],[-.07,1.268],[0,1.262],[.07,1.268],[.155,1.305]],col,half*.7,'back')
    ink(X,S,around(.1,hem+.008),col,half*.9,'round')
def creases(X,S,col,half=.0032,top=.78,low=.14):
    both(X,S,[[.088,top],[.104,.62],[.104,.46],[.106,.30],[.106,low]],col,half);both(X,S,[[.172,top-.02],[.168,.60],[.160,.42],[.158,low+.03]],col,half*.9)
def brass(X,S,rows=(1.20,1.12,1.04,.96),x=(.050,.046,.044,.046),col=0xe0a838,r_=.0095):
    for y,a in zip(rows,x):buttons(X,S,[(-a,y),(a+.012,y)],col,r_,0xfff0b0)
def seams(X,S,col,low=.97,half=.0034,row=5,metal=0xf7f0d8,darts=True):
    """A bodice: darts, a row of buttons, and the seam over the shoulder blades."""
    if darts:both(X,S,[[.062,1.195],[.066,1.10],[.050,1.02]],col,half);both(X,S,[[.112,1.23],[.110,1.12],[.096,1.03]],col,half*.8)
    ink(X,S,[[.006,1.36],[.008,1.20],[.004,1.04]],col,half*.7);buttons(X,S,[(.0,y) for y in np.linspace(1.325,1.06,row)],metal,.0070);both(X,S,[[.070,1.30],[.060,1.16],[.040,1.04]],col,half*.9,'back');ink(X,S,[[0,1.35],[0,1.05]],col,half*.7,'back')
def folds_(X,S,col,light,hem=.09,start=.95,n=13,seed=2,half=.0046,rows=((.95,.62),(.66,.36),(.40,.10))):
    """Long strokes that fall with the skirt."""
    r=np.random.RandomState(seed)
    for i in range(n):
        a=-np.pi+2*np.pi*(i+r.rand()*.7)/n
        for k,(y0,y1) in enumerate(rows):
            if y1<hem-.02 and y0<hem+.05:continue
            j=.05*(r.rand()-.5);ink(X,S,[[a+j,y0-.05*r.rand()],[a*1.02+j,(y0+y1)/2],[a*1.03+j,max(hem+.01,y1)]],col if (i+k)%3 else light,half*(.8+.5*r.rand()),'round',.006,.11)
def freckles(X,S,n=34,col=0xb8683a,seed=3):
    """Put on with the smallest brush he had."""
    from hair import _X,_Y,_Z;w=smooth((.050-_X)/.01)*smooth((_Y-.026)/.006)*smooth((EYE[1]-LIP[1]-.012-_Y)/.006)*_HEAD*smooth((_Z-.05)/.02);H=X['skull'];r=np.random.RandomState(seed);t,b=scatter(w,n,r);q=(H.P[t]*b[...,None]).sum(1);m=(H.N[t]*b[...,None]).sum(1)
    for i in range(n):m_=m[i]/np.linalg.norm(m[i]);s=np.cross(m_,[0,1,0]);s/=np.linalg.norm(s);u=np.linspace(-.5,.5,5)[:,None];S.add(q[i]+m_*.0007+s*u*.0032*(.7+.6*r.rand()),.0011,hexa(col),n=np.tile(m_,(5,1)),face=True)
def frames(X,col):
    n=len(X['parts']);spectacles(X,col)
    for q in X['parts'][n:]:q.way='none'
W={}
# ——— Vincent ———
def suit_vincent(X):
    sack(X,0x86b4b0,0x27405f,0xf0e8cf,vest=0x7aa6a6,buttons=0x2c4f7e);collar(X,0xf3ecd6,y0=-.010,high=.040,r0=.066,r1=.064,pad=.004,open_=.42)
def hair_vincent(X,S):
    swept(X,S,RUST,n=340,crest=1.15,end=(.05,-.34));whiskers(X,S,RED,n=1050,length=.0165,line=.004,half=.0031);moustaches(X,S,RED,n=150);eyebrows(X,S,[0xb0702c,0x8a4f1e,0xc88a3e,0x6a3a18],n=44,half=.0021,thick=1.25,angle=-.3,bush=1.25);lashes(X,S,0x3a2418,half=.0010)
def lines_vincent(X,S):
    tailored(X,S);creases(X,S,0x101c3c);ink(X,S,[[-.030,1.392],[-.010,1.345],[.008,1.300],[.004,1.235]],0xa9b0b0,.0030);ink(X,S,[[.030,1.392],[.020,1.340],[.022,1.290]],0x8e9aa6,.0026);buttons(X,S,[(.004,1.150),(.004,1.118)],0x24456f,.0062)
    # Where he wiped the brushes.
    for x,y,c in((.118,.905,0xe8a02c),(.131,.888,0xf2e6b8),(.105,.874,0xd8502a),(.139,.915,0x2f7fc0),(.122,.860,0xf0c040),(.150,.880,0x3c9a78),(-.112,1.02,0xe8a02c)):ink(X,S,[[x-.004,y+.010],[x+.005,y-.010]],c,.0048,part=1.,loose=.004)
W['vincent']=dict(macro=M(1,.60,.50,.36,.5,.5),face=sl(head__head_rectangular=.30,head__head_diamond=.25,head__head_scale_vert=.12,head__head_age=.15,forehead__forehead_scale_vert=.08,forehead__forehead_temple=-.35,forehead__forehead_nubian=.15,eyebrows__eyebrows_trans=-.40,eyebrows__eyebrows_angle=-.25,eyes__eye_push1=-.30,eyes__eye_push2=-.25,eyes__eye_scale=.48,eyes__eye_eyefold=.3,eyes__eye_bag=.40,nose__nose_scale_vert=.42,nose__nose_hump=.30,nose__nose_width1=.25,nose__nose_width3=-.15,nose__nose_point=.1,nose__nose_base=-.20,nose__nose_volume=.10,nose__nose_scale_depth=.20,cheek__cheek_bones=.70,cheek__cheek_volume=-.65,cheek__cheek_inner=-.30,mouth__mouth_scale_horiz=-.05,mouth__mouth_upperlip_volume=-.35,mouth__mouth_laugh_lines=.40,chin__chin_width=-.30,chin__chin_height=-.1,chin__chin_bones=-.2,ears__ear_scale=.10,ears__ear_wing=.15,neck__neck_scale_horiz=-.12),
 skin='middleage_caucasian_male',skin_mul=(1.02,.97,.90),shoe_col=0x6f3a26,wear=suit_vincent,hair=hair_vincent,lines=lines_vincent)
# ——— The same man, the winter before: a green coat, a cap of fur and a bandage ———
def coat_winter(X):
    longcoat(X,0x2b6345,0x27304f,0xe6dcc0,None,metal=0x16302c,hem=.60,flare=.14,flute=.010,puffy=.012);neckerchief(X,0x4a5a9c,-.006,.013,ends=(.035,.05));collar(X,0x265a3e,y0=-.022,high=.050,r0=.078,r1=.088,pad=.008,open_=.62)
def hair_winter(X,S):
    swept(X,S,RUST,n=240,crest=1.0,end=(.05,-.34));whiskers(X,S,RED,n=1050,length=.0165,line=.004,half=.0031);moustaches(X,S,RED,n=150);eyebrows(X,S,[0xb0702c,0x8a4f1e,0xc88a3e,0x6a3a18],n=44,half=.0021,thick=1.25,angle=-.3,bush=1.25);lashes(X,S,0x3a2418,half=.0010);bandage(X,S);furcap(X,S)
def lines_winter(X,S):
    c=0x0e2a24;lapels(X,S,c,1.12,.108,.0040);buttons(X,S,[(.030,1.235),(.028,1.140),(.028,1.045)],0x16302c,.0100,0x8fc4a0);back(X,S,c,hem=.60);ink(X,S,around(.1,.622),c,.0040,'round')
    for a,y0,y1,k in((-.9,1.28,1.02,0x6fb088),(-.5,1.30,1.05,0x5a9a78),(.5,1.28,1.02,0x7cbc90),(.95,1.26,1.0,0x5a9a78),(-.25,.96,.68,0x6fb088),(.3,.95,.67,0x7cbc90),(1.3,.94,.66,0x5a9a78),(-1.3,.95,.68,0x6fb088)):ink(X,S,[[a*.13,y0],[a*.14,(y0+y1)/2],[a*.135,y1]],k,.0036)
W['winter']=dict(W['vincent'],shoe_col=0x3a2a24,wear=coat_winter,hair=hair_winter,lines=lines_winter,hat_line=.030,hat_keep=.004)
# ——— The lamplighter: a beard like the postman's, gone white ———
def coat_anselm(X):
    longcoat(X,0x2b4680,0x1c2742,0xf3ecd6,0xd9a441,hem=.50,flare=.16,flute=.016);neckerchief(X,0xd9a441,.004,.013);X['hat_']=tophat(X,0x24396c,0xd9a441,line=.046,high=.185,brim=.60,tilt=-.05,cock=.04)
def hair_anselm(X,S):
    sides(X,S,SNOW,n=190,a0=.98,y0=.44,y1=-.10,long=.46,half=.0046,vol=1.5);longbeard(X,S,SNOW,n=620,length=.215,line=.010,wide=1.1,half=.0046,curl=.0022,fork=.12);moustaches(X,S,SNOW,n=190,length=.023,droop=1.05,wide=1.25,half=.0031,thick=1.3);eyebrows(X,S,[0xe4dfcb,0xbdbab0,0x9c9aa4],n=54,half=.0025,thick=1.6,bush=1.75,angle=-.1);lashes(X,S,0x3a3238,half=.0010)
def lines_anselm(X,S):
    lapels(X,S,0x0e1a3e,1.10,.112);brass(X,S);both(X,S,[[.070,.935],[.150,.950]],0x0e1a3e,.0042);both(X,S,[[.060,1.388],[.104,1.322],[.112,1.262]],0xd9a441,.0030);back(X,S,0x0e1a3e,hem=.50);ink(X,S,around(.1,.520),0xd9a441,.0042,'round');folds_(X,S,0x0e1a3e,0x5a78b8,hem=.52,rows=((.94,.74),(.78,.53)),n=12);creases(X,S,0x0a1024,top=.50)
W['anselm']=dict(macro=M(1,.84,.40,.30,.6,.55),face=sl(head__head_scale_vert=.30,head__head_rectangular=.35,head__head_age=.55,cheek__cheek_bones=.55,cheek__cheek_volume=-.60,nose__nose_scale_vert=.35,nose__nose_hump=.45,nose__nose_volume=.30,nose__nose_scale_depth=.30,eyes__eye_scale=.45,eyes__eye_bag=.55,eyes__eye_eyefold=.35,eyebrows__eyebrows_trans=-.15,ears__ear_scale=.50,ears__ear_wing=.25,neck__neck_scale_horiz=-.2,mouth__mouth_laugh_lines=.5),
 skin='old_caucasian_male',skin_mul=(1.02,.94,.88),shoe_col=0x5a3424,wear=coat_anselm,hair=hair_anselm,lines=lines_anselm,hat_line=.046)
# ——— The baker ———
def dress_odile(X):
    b,sk=gown(X,0xc24a38,0x96362c,flare=.34,folds=17,rolled=.36,cuffs=0xf7e9c4,puff_=.016);X['sk']=sk;pinafore(X,sk,0xfff4d8,wide=.86,bibw=.100);mobcap(X,line=.064,tilt=-.26)
def hair_odile(X,S):
    parted(X,S,BROWN,to=(.02,.10),low=.2,vol=1.1);bun(X,S,BROWN,(-.10,np.pi),.036);eyebrows(X,S,[0x5a3420,0x7a4a2a],n=30,half=.0016,thick=.9,bush=.95);lashes(X,S,half=.0013,wing=.35)
def lines_odile(X,S):
    seams(X,S,0x5a1418,darts=False);both(X,S,[[.125,1.24],[.128,1.12],[.118,1.02]],0x5a1418,.0036);folds_(X,S,0x56121a,0xe07858,n=15);both(X,S,[[.075,.80],[.150,.795]],0xb8a888,.0034);both(X,S,[[.075,.80],[.085,.72],[.118,.705],[.148,.72],[.150,.795]],0xb8a888,.0030)
    r=np.random.RandomState(2)
    for i in range(16):x,y=r.uniform(-.12,.12),r.uniform(.75,1.2);ink(X,S,[[x,y],[x+.014*(r.rand()-.5),y-.016]],0xffffff,.0044,part=1.,loose=.004)
W['odile']=dict(macro=M(0,.58,.45,.98,.40,.5),face=sl(head__head_round=.55,head__head_fat=.75,cheek__cheek_volume=.75,cheek__cheek_bones=.20,nose__nose_scale_vert=-.15,nose__nose_volume=.25,nose__nose_point=.35,nose__nose_width2=.20,neck__neck_double=.60,eyes__eye_scale=.45,mouth__mouth_scale_horiz=.15,mouth__mouth_lowerlip_volume=.3,mouth__mouth_dimples=.5,chin__chin_height=-.2,stomach__stomach_tone=-.3),
 skin='middleage_caucasian_female',skin_mul=(1.06,.96,.92),shoe_col=0x3a2018,stocking=0xe8dcc0,wear=dress_odile,hair=hair_odile,lines=lines_odile,hat_line=.064,hat_keep=.010)
# ——— Baptiste ———
def coat_baptiste(X):
    openjacket(X,0x7a5c3a,0xe9dcc0,0x2c3350,vest=0x54653c);neckerchief(X,0xd98a34,.002,.013);beret(X,0x2a4684,line=.044)
def hair_baptiste(X,S):
    sides(X,S,SNOW,n=170,a0=.95,y0=.46,y1=.02,long=.34,vol=1.2);moustaches(X,S,SNOW,n=230,length=.026,droop=1.0,wide=1.5,half=.0032,thick=1.5,curl=.25);whiskers(X,S,GREY,n=330,length=.0045,line=.006,half=.0012,out=.35);eyebrows(X,S,[0xd9d6c8,0xa8a296,0x8a8c9c],n=52,half=.0025,thick=1.5,bush=1.7,angle=-.35);lashes(X,S,0x3a3238,half=.0010)
def lines_baptiste(X,S):
    c=0x3a2414;both(X,S,[[.052,1.385],[.078,1.30],[.070,1.20],[.060,1.05],[.058,.90]],c,.0042);both(X,S,[[.100,1.168],[.158,1.172]],c,.0036);both(X,S,[[.085,.975],[.160,.982]],c,.0040);back(X,S,c,hem=.84);creases(X,S,0x131a30);buttons(X,S,[(0,1.20),(0,1.13),(0,1.06),(0,.99)],0xe8d8a8,.0062);ink(X,S,[[-.050,.93],[0,.935],[.050,.93]],0x3a4428,.0034)
W['baptiste']=dict(macro=M(1,.92,.42,.50,.5,.5),face=sl(head__head_square=.35,head__head_age=.75,nose__nose_volume=.55,nose__nose_scale_vert=.35,nose__nose_width3=.30,nose__nose_hump=.25,chin__chin_prominent=.45,chin__chin_height=-.25,mouth__mouth_upperlip_volume=-.6,mouth__mouth_lowerlip_volume=-.4,cheek__cheek_volume=-.45,cheek__cheek_bones=.45,ears__ear_scale=.75,ears__ear_wing=.35,eyes__eye_bag=.70,eyes__eye_scale=.40,eyes__eye_eyefold=.5),
 skin='old_caucasian_male',skin_mul=(1.03,.93,.84),shoe_col=0x4a2c1c,wear=coat_baptiste,hair=hair_baptiste,lines=lines_baptiste,hat_line=.044)
# ——— Margot ———
def dress_margot(X):
    b,sk=gown(X,0x3f7f80,0x2f5a86,cuffs=0xe8d9a8,collar_=None,flare=.28,trim=0xe8b84a);headcloth(X,0xe8b648,ends=.15)
def hair_margot(X,S):
    parted(X,S,SNOW,to=(.0,.12),low=.05,n=300);eyebrows(X,S,[0xbdbab0,0x8a8c9c],n=28,half=.0016,thick=.9);lashes(X,S,0x3a3238,half=.0011,wing=.15)
def lines_margot(X,S):
    seams(X,S,0x163c44,metal=0xffcf6b);folds_(X,S,0x142c50,0x6a98c0,n=14)
    r=np.random.RandomState(5)
    for i in range(26):a=r.uniform(-np.pi,np.pi);y=r.uniform(1.30,1.62);ink(X,S,[[a,y],[a+.06,y-.012]],0xb8782a if i%3 else 0xfff0b8,.0040,'round',.005,1.,.003)
W['margot']=dict(macro=M(0,.92,.38,.58,.45,.5),face=sl(head__head_oval=.3,head__head_age=.6,nose__nose_scale_vert=.25,nose__nose_hump=.35,nose__nose_volume=.15,nose__nose_point=-.3,chin__chin_prominent=.45,cheek__cheek_bones=.50,cheek__cheek_volume=-.25,mouth__mouth_upperlip_volume=-.5,eyes__eye_scale=.45,eyes__eye_bag=.45,mouth__mouth_laugh_lines=.5),
 skin='old_caucasian_female',skin_mul=(1.05,.96,.90),shoe_col=0x3a2420,wear=dress_margot,hair=hair_margot,lines=lines_margot,hat_line=.060,hat_keep=.0)
# ——— Two children in the wheat ———
def smock_luc(X):
    simple(X,0x36a09a,0x4a3e6a,ease_=.014,legs=.008);belt(X,0x7a4a28,.965,.030,.006,buckle=0xe8b848);neckerchief(X,0xf2c04a,.0,.011,ends=(.05,.06))
def hair_luc(X,S):
    tousled(X,S,GINGER,n=400,half=.0048,wild=1.5,vol=1.25);fringe(X,S,GINGER,n=66,to=.30,rag=.26,sweep=.16,half=.0046);eyebrows(X,S,[0xa85a24,0xc87a34],n=24,half=.0014,thick=.8);lashes(X,S,0x4a2c1c,half=.0011);freckles(X,S,44)
def lines_luc(X,S):
    c=0x145a62;ink(X,S,[[.006,1.35],[.010,1.18],[.006,1.02]],c,.0042);buttons(X,S,[(0,1.30),(0,1.22),(0,1.14),(0,1.06)],0xffe7a6,.0075);both(X,S,[[.055,1.24],[.110,1.245],[.108,1.18],[.060,1.175],[.055,1.24]],c,.0036);back(X,S,c,hem=.87);creases(X,S,0x221a3a);ink(X,S,[[.085,.50],[.115,.49]],0xd98a34,.010,part=1.);ink(X,S,[[.083,.515],[.118,.505],[.114,.465],[.086,.47],[.083,.515]],0xf2e6b8,.0022)
KID=dict(head__head_round=.35,eyes__eye_scale=.15,cheek__cheek_volume=.30,nose__nose_scale_vert=-.10,nose__nose_point=.25)
W['luc']=dict(macro=M(1,.150,.45,.45,.5,.5),face=sl(**KID,ears__ear_wing=.55,ears__ear_scale=.15,mouth__mouth_scale_horiz=.15),skin='young_caucasian_male',skin_mul=(1.08,.99,.94),shoe_col=0x5a3424,head=1.0,hand=1.0,wear=smock_luc,hair=hair_luc,lines=lines_luc)
def dress_colette(X):
    gown(X,0xe08a3c,0xd0605a,hem=.33,flare=.50,folds=13,deep=.026,cuffs=0xfff0c0,collar_=0xfff3d8,puff_=.018,band=0xfff0c0,trim=0xfff0c0)
def hair_colette(X,S):
    parted(X,S,BROWN,line='child',to=(-.18,.55),low=.30,n=300);crown(X,S,BROWN,n=120,vol=.8,low=-.45);braid(X,S,BROWN,az=1.75,y0=-.30,length=.20,ribbon=0xe8483a);fringe(X,S,BROWN,n=58,to=.27,rag=.10,half=.0044);eyebrows(X,S,[0x452818,0x5a3420],n=22,half=.0013,thick=.75);lashes(X,S,half=.0014,wing=.55);H=X['skull'];bow(X,S,H.on(.62,.95,.012),0xe8483a,.034,.045,n_=(.55,.75,.5))
def lines_colette(X,S):
    seams(X,S,0x8a4018,metal=0xffffff,row=4,darts=False);folds_(X,S,0x86282e,0xf0a888,hem=.345,n=14,rows=((.96,.66),(.66,.35)))
W['colette']=dict(macro=M(0,.155,.42,.45,.5,.5),face=sl(**KID,mouth__mouth_scale_horiz=-.05,chin__chin_width=-.3),skin='young_caucasian_female',skin_mul=(1.08,1.0,.95),shoe_col=0x6a3020,stocking=0xf0e6cc,head=1.0,hand=1.0,wear=dress_colette,hair=hair_colette,lines=lines_colette)
# ——— The fiddler ———
def coat_sylvain(X):
    longcoat(X,0x7c3460,0x27304f,0xf6ecd0,0xf2b544,metal=0xf2b544,hem=.64,flare=.20,flute=.010,base='toigo_suit_with_dinner_jacket',start=1.02);hat(X,[(-.002,.90,0x2a0e20),(-.003,1.0,0x2a0e20),(-.005,1.34,0x3a1430),(-.002,1.66,0x3a1430),(.004,1.69,0x7c3460),(.006,1.34,0x7c3460),(.010,1.05,0x7c3460),(.014,1.02,0xf2b544),(.030,1.0,0xf2b544),(.033,1.02,0x6a2a50),(.075,1.0,0x7c3460),(.098,.90,0x7c3460),(.103,.55,0x8c4070),(.096,.20,0x6a2a50),(.096,0,0x6a2a50)],.046,-.07,.10,bend=lambda p,a,i,w,d:p+np.stack([0*a,np.clip((np.hypot(p[:,0]/w,p[:,2]/d)-1.05)/.6,0,1)*(p[:,1]<.008)*(.030*np.sin(a)-.006),0*a],1))
def hair_sylvain(X,S):
    sides(X,S,BLACK,n=210,a0=.90,y0=.48,y1=-.22,long=.55,vol=1.7,half=.0048);moustaches(X,S,BLACK,n=120,length=.021,droop=.45,wide=1.5,curl=.95,half=.0026);chinbeard(X,S,BLACK,n=190,length=.060);eyebrows(X,S,BLACK,n=44,half=.0020,thick=1.1,bush=1.15,angle=.25);lashes(X,S,half=.0014,wing=.15);feather(X,S,at=(-1.15,.018))
def lines_sylvain(X,S):
    lapels(X,S,0x3a0e2e,1.10,.108);both(X,S,[[.060,1.388],[.098,1.318],[.106,1.262]],0xf2b544,.0030);buttons(X,S,[(.030,1.055),(.030,.985)],0xf2b544,.0085,0xfff0b0);back(X,S,0x3a0e2e,hem=.64);both(X,S,[[.078,.930],[.152,.944]],0x3a0e2e,.0040);creases(X,S,0x11182e,top=.62);folds_(X,S,0x3a0e2e,0xb0608c,hem=.65,rows=((.92,.66),),n=10)
W['sylvain']=dict(macro=M(1,.56,.50,.34,.55,.55),face=sl(head__head_diamond=.35,cheek__cheek_bones=.55,cheek__cheek_volume=-.50,nose__nose_hump=.35,nose__nose_scale_vert=.25,nose__nose_width2=-.2,chin__chin_width=-.45,chin__chin_prominent=.20,eyes__eye_scale=.50,eyes__eye_height2=.2,mouth__mouth_laugh_lines=.3,neck__neck_scale_horiz=-.15),
 skin='middleage_caucasian_male',skin_mul=(.98,.90,.82),shoe_col=0x3a1c1a,wear=coat_sylvain,hair=hair_sylvain,lines=lines_sylvain,hat_line=.046)
# ——— The monk ———
def habit(X):
    q=piece(X,'mindfront_kimono');n=np.bincount(q.isl);rope=q.isl==np.argmin(n);paint(q,~rope,0x7a5632);paint(q,rope,0xd8b878);body=~rope&(q.v[:,1]<.96)&(arms_(q)<.35);skirtw(q,body|(rope&(q.v[:,1]<.90)),.94,.76);grow(q,.006,~rope);part(X,q);X['skirted']=.05;cowl(X,0x6c4a2a)
    T=X['rig'].T[JI['neck']]
def hair_matthieu(X,S):
    sides(X,S,BROWN,n=230,a0=.0,y0=.80,y1=.34,line='man',long=.34,half=.0048,vol=1.35);sides(X,S,BROWN,n=150,a0=.0,y0=.84,y1=.70,line='man',long=.30,half=.0046,vol=1.5,seed=21);whiskers(X,S,BROWN,n=260,length=.0040,line=.004,half=.0011,out=.3);eyebrows(X,S,[0x5a3420,0x7a4a2a],n=42,half=.0021,thick=1.2,bush=1.2);lashes(X,S,half=.0011)
def lines_matthieu(X,S):
    c=0x3a2412;both(X,S,[[.050,1.34],[.030,1.22],[.006,1.08]],c,.0044);folds_(X,S,c,0xb08a54,n=15,half=.0052);both(X,S,[[.090,1.28],[.084,1.14],[.060,1.03]],c,.0040);both(X,S,[[.10,1.30],[.09,1.10],[.05,1.0]],c,.0042,'back')
    for i in range(26):t=i/25;x=-.10+.02*np.sin(t*3);y=.98-.30*t;ink(X,S,[[x-.005,y],[x+.005,y-.004]],0x2a1410 if i%5 else 0xd8b878,.0052,part=1.,loose=.001)
    ink(X,S,[[-.085,.685],[-.083,.610]],0xd8a848,.0052,part=1.);ink(X,S,[[-.108,.660],[-.060,.656]],0xd8a848,.0050,part=1.)
W['matthieu']=dict(macro=M(1,.74,.45,.88,.42,.5),face=sl(head__head_round=.55,head__head_fat=.55,nose__nose_volume=.45,nose__nose_width3=.35,nose__nose_scale_vert=.05,cheek__cheek_volume=.55,chin__chin_height=-.15,neck__neck_double=.55,eyes__eye_scale=.45,eyes__eye_bag=.35,mouth__mouth_scale_horiz=.15,ears__ear_scale=.35,forehead__forehead_scale_vert=-.1,stomach__stomach_pregnant=.25),
 skin='middleage_caucasian_male',skin_mul=(1.06,.95,.88),shoe_col=0x4a2c18,shirt=0xe6d9b8,wear=habit,hair=hair_matthieu,lines=lines_matthieu)
# ——— The laundress ———
def dress_hortense(X):
    b,sk=gown(X,0x5a90c4,0x3c6298,flare=.30,folds=16,rolled=.30,cuffs=0xe8eef0,collar_=None,puff_=.016);pinafore(X,sk,0xf4ecd4,wide=.80,bib=False);neckerchief(X,0xf2e6c8,-.012,.008,ends=(.05,.07))
def hair_hortense(X,S):
    parted(X,S,AUBURN,to=(.05,.10),low=-.05,vol=1.2);kerchief(X,0xc83a30,0xfff0d0,S=S,line=.082,tilt=-.50);eyebrows(X,S,[0x7a3018,0x5c2214],n=34,half=.0018,thick=1.0,angle=-.2);lashes(X,S,half=.0013,wing=.3)
    r=np.random.RandomState(3);H=X['skull']
    for s in(-1,1):
        for i in range(7):y=H.eye[1]+np.linspace(.040,-.035,5);a=s*(1.02+.06*i*.5+.10*np.sin(np.linspace(0,3,5)+i));S.add(H.on(a,H.rise(a,y),.004+.008*np.linspace(0,1,5)),.0030,hexa(AUBURN[i%6]))
def lines_hortense(X,S):
    seams(X,S,0x1c3c70,metal=0xf7f0d8);folds_(X,S,0x162c58,0x86acd8,n=15)
    for i in range(5):ink(X,S,around(.3+i,1.30-.055*i),0xbcd4e8,.0028,'round')
W['hortense']=dict(macro=M(0,.62,.68,.62,.52,.55),face=sl(head__head_square=.35,cheek__cheek_bones=.35,cheek__cheek_volume=.25,nose__nose_scale_vert=.10,nose__nose_width2=.25,nose__nose_volume=.15,chin__chin_width=.30,chin__chin_prominent=.2,mouth__mouth_scale_horiz=.25,mouth__mouth_lowerlip_volume=.35,eyes__eye_scale=.45,eyebrows__eyebrows_trans=-.1),
 skin='middleage_caucasian_female',skin_mul=(1.05,.93,.86),shoe_col=0x6a4428,wear=dress_hortense,hair=hair_hortense,lines=lines_hortense)
# ——— Gaspard ———
def coat_gaspard(X):
    openjacket(X,0x66823e,0xf0e2bc,0x6a4c34,ease_=.010,vest=0xe9d8ac);belt(X,0xb8342a,.950,.050,.010,CL);neckerchief(X,0xd8452f,-.002,.012,ends=(.05,.08))
def hair_gaspard(X,S):
    strawhat(X,S=S,brim=1.30,cock=.10,tilt=-.10,band=0xb8342a,rag=1.6);sides(X,S,BROWN,n=170,a0=.95,y0=.46,y1=-.10,long=.45,vol=1.6);whiskers(X,S,BROWN,n=1150,length=.030,line=.012,half=.0036,out=1.9,wild=2.2);moustaches(X,S,BROWN,n=190,length=.024,droop=1.0,wide=1.3,half=.0031,thick=1.4);eyebrows(X,S,BROWN,n=54,half=.0025,thick=1.5,bush=1.6);lashes(X,S,0x2c1a18,half=.0010)
def lines_gaspard(X,S):
    c=0x2c401e;both(X,S,[[.056,1.385],[.082,1.30],[.076,1.18],[.074,1.02],[.078,.88]],c,.0044);both(X,S,[[.100,1.168],[.160,1.172]],c,.0038);both(X,S,[[.096,.985],[.166,.985]],c,.0040);back(X,S,c,hem=.84);creases(X,S,0x2e1e14);buttons(X,S,[(0,1.24),(0,1.16),(0,1.08),(0,1.01)],0xb89a5a,.0066);ink(X,S,[[.08,.44],[.13,.43]],0x8a5a3a,.016,part=1.);ink(X,S,[[.078,.465],[.136,.450],[.130,.400],[.080,.412],[.078,.465]],0xe8d8a8,.0024)
W['gaspard']=dict(macro=M(1,.68,.58,.85,.52,.5),face=sl(head__head_round=.35,head__head_fat=.45,nose__nose_volume=.95,nose__nose_width3=.60,nose__nose_width2=.35,nose__nose_point_width=.5,nose__nose_scale_vert=.15,cheek__cheek_volume=.50,cheek__cheek_bones=.35,eyes__eye_bag=.65,eyes__eye_scale=.38,eyes__eye_eyefold=.45,mouth__mouth_laugh_lines=.6,ears__ear_scale=.45,stomach__stomach_pregnant=.45),
 skin='middleage_caucasian_male',skin_mul=(1.10,.90,.80),shoe_col=0x4a2e1c,wear=coat_gaspard,hair=hair_gaspard,lines=lines_gaspard,hat_line=.050)
# ——— Élise, who waits ———
def dress_elise(X):
    gown(X,0x8f80cc,0x6b66b8,flare=.30,folds=18,deep=.022,cuffs=0xfff3d4,collar_=0xfff3d4,puff_=.030,band=0xffe7a6,trim=0xd8d0f0)
def hair_elise(X,S):
    parted(X,S,BLOND,to=(-.05,.35),low=.10,n=330,wave=.0015);crown(X,S,BLOND,n=130,vol=1.0,low=-.40);falling(X,S,BLOND,n=420,length=.27,front=.50,wave=.008,half=.0050,thick=.020);eyebrows(X,S,[0xa06a24,0xb87828],n=26,half=.0013,thick=.8,up=.001);lashes(X,S,0x2c1c20,half=.0014,wing=.6)
def lines_elise(X,S):
    seams(X,S,0x3a3086,metal=0xffe7a6,row=6);folds_(X,S,0x2e2a78,0xb8b0f0,n=17);ink(X,S,around(.2,.115),0xffe7a6,.0036,'round')
W['elise']=dict(macro=M(0,.47,.42,.34,.52,.6),face=sl(head__head_oval=.45,eyes__eye_scale=.55,nose__nose_scale_horiz=-.25,nose__nose_scale_vert=-.05,nose__nose_width2=-.25,nose__nose_point=.1,cheek__cheek_bones=.35,mouth__mouth_lowerlip_volume=.35,mouth__mouth_upperlip_volume=.25,mouth__mouth_scale_horiz=-.10,chin__chin_width=-.35,neck__neck_scale_vert=.25,neck__neck_scale_horiz=-.25),
 skin='young_caucasian_female',skin_mul=(1.08,1.0,.95),shoe_col=0x4a3070,wear=dress_elise,hair=hair_elise,lines=lines_elise)
# ——— The night watchman ———
def coat_corbin(X):
    longcoat(X,0x26407c,0x1c2c56,0xf3ecd6,0x14203e,metal=0xe8b23f,hem=.52,flare=.20,flute=.012);belt(X,0xf2ead2,1.000,.034,.014,buckle=0xe8b23f);strap(X,[[-.095,1.345],[-.02,1.20],[.075,1.02]],0xf2ead2,.036,.010);strap(X,[[.095,1.345],[.02,1.20],[-.075,1.02]],0xf2ead2,.036,.010,'back');collar(X,0x26407c,y0=-.014,high=.052,r0=.070,r1=.066,pad=.006)
def hair_corbin(X,S):
    bicorne(X,S=S);sides(X,S,BLACK,n=170,a0=.92,y0=.46,y1=.0,long=.34,vol=1.0);whiskers(X,S,BLACK,n=420,length=.013,line=.020,half=.0027,mask=bearded(.02)*smooth((np.abs(_P[:,0])-.046)/.006));moustaches(X,S,BLACK,n=260,length=.027,droop=.55,wide=1.7,curl=1.1,half=.0032,thick=1.6);eyebrows(X,S,BLACK,n=54,half=.0025,thick=1.35,bush=1.45,angle=-.45);lashes(X,S,half=.0011)
def lines_corbin(X,S):
    c=0x0a1230;lapels(X,S,0xe8b23f,1.12,.108,.0034,False);brass(X,S,(1.19,1.11,1.05,.93,.86),(.056,.050,.048,.050,.054));back(X,S,c,hem=.52);ink(X,S,around(.1,.542),0xe8b23f,.0042,'round');creases(X,S,c,top=.52);both(X,S,[[.190,.50],[.172,.30],[.166,.14]],0xe8b23f,.0042);folds_(X,S,c,0x5a78c0,hem=.54,rows=((.92,.74),(.78,.55)),n=12);epaulettes(X,S)
W['corbin']=dict(macro=M(1,.64,.72,.62,.62,.55),face=sl(head__head_square=.55,head__head_scale_vert=.15,chin__chin_width=.45,chin__chin_prominent=.35,chin__chin_cleft=.4,nose__nose_scale_vert=.25,nose__nose_width2=.25,nose__nose_hump=.20,eyebrows__eyebrows_trans=-.35,eyes__eye_scale=.32,eyes__eye_push1=-.2,cheek__cheek_bones=.35,neck__neck_scale_horiz=.30,mouth__mouth_scale_horiz=.1),
 skin='middleage_caucasian_male',skin_mul=(1.0,.90,.82),shoe_col=0x1c1420,wear=coat_corbin,hair=hair_corbin,lines=lines_corbin,hat_line=.046)
# ——— Fantine ———
def dress_fantine(X):
    gown(X,0x9c5280,0x6e3e68,flare=.28,cuffs=0xf7ecd0,collar_=0xf7ecd0,trim=0xf5d489)
    from garb import shawl as _s;y=X['rig'].T[JI['neck'],1];X['parts'].extend(_s(X['rig'],[q for q in X['parts'] if q.kind==CL],hexa(0xcaa0c8),y-.085,y-.030,thick=.011,ends=((.060,.30,.09),(-.060,.26,.09)),name='shawl'))
    for q in X['parts']:
        if q.name=='shawl':q.f=outwards(q.v,q.f,np.ptp(q.v[:,0])>.15)
def hair_fantine(X,S):
    parted(X,S,GREY+SNOW,to=(.28,.05),low=-.10,n=330,vol=1.2);bun(X,S,GREY+SNOW,(.62,np.pi),.048,n=150);eyebrows(X,S,[0xa8a296,0x7c7a7c],n=28,half=.0016,thick=.9);lashes(X,S,0x3a3238,half=.0011,wing=.1)
def lines_fantine(X,S):
    seams(X,S,0x4a1c40,metal=0xf5d489,darts=False);folds_(X,S,0x361634,0xb87cae,n=14);ink(X,S,around(.2,.125),0xf5d489,.0038,'round')
W['fantine']=dict(macro=M(0,.88,.35,.62,.42,.5),face=sl(head__head_round=.35,head__head_age=.35,nose__nose_point=.35,nose__nose_scale_vert=-.05,nose__nose_volume=.15,cheek__cheek_volume=.30,cheek__cheek_bones=.25,mouth__mouth_laugh_lines=.45,mouth__mouth_upperlip_volume=-.35,chin__chin_height=-.15,eyes__eye_scale=.45,eyes__eye_bag=.35,neck__neck_double=.35),
 skin='old_caucasian_female',skin_mul=(1.07,.98,.94),shoe_col=0x3a2034,wear=dress_fantine,hair=hair_fantine,lines=lines_fantine,extra=lambda X:frames(X,0xc89a3c))
# ——— The star counter ———
def coat_theodule(X):
    longcoat(X,0x3a6a80,0x2a3c56,0xf6ecd0,0xf0d070,metal=0xf0d070,hem=.42,flare=.16,flute=.012,base='toigo_suit_with_dinner_jacket',start=1.02);tophat(X,0x2f566c,0xf0d070,line=.048,high=.215,brim=.50,tilt=-.08,cock=-.06,slump=.014)
def hair_theodule(X,S):
    sides(X,S,GREY,n=220,a0=.92,y0=.46,y1=-.26,long=.60,vol=1.9,half=.0046);moustaches(X,S,GREY,n=110,length=.018,droop=.8,wide=1.2);chinbeard(X,S,GREY,n=240,length=.085,wide=.024);eyebrows(X,S,GREY,n=46,half=.0022,thick=1.3,bush=1.5,up=.002);lashes(X,S,0x3a3238,half=.0010)
def lines_theodule(X,S):
    c=0x14303e;lapels(X,S,c,1.10,.106);both(X,S,[[.060,1.388],[.096,1.318],[.104,1.262]],0xf0d070,.0026);buttons(X,S,[(.030,1.055),(.030,.985),(.030,.915)],0xf0d070,.0080,0xfff6c8);back(X,S,c,hem=.42);both(X,S,[[.078,.930],[.152,.944]],c,.0040);creases(X,S,0x121c2c,top=.42);folds_(X,S,c,0x78a8ba,hem=.43,rows=((.92,.68),(.70,.44)),n=11);ink(X,S,[[.034,1.13],[.062,1.10],[.090,1.13]],0xf0d070,.0022)
    for a,y in((.9,.62),(-1.2,.55),(2.4,.70),(-2.5,.60),(.2,.50),(1.7,.50)):ink(X,S,[[a-.05,y],[a+.05,y]],0xf0d070,.0034,'round',part=1.);ink(X,S,[[a,y+.012],[a,y-.012]],0xf0d070,.0034,'round',part=1.)
W['theodule']=dict(macro=M(1,.82,.36,.28,.60,.6),face=sl(head__head_scale_vert=.40,head__head_rectangular=.25,head__head_age=.40,nose__nose_scale_vert=.55,nose__nose_scale_depth=.45,nose__nose_hump=.25,nose__nose_width2=-.2,nose__nose_point=-.3,cheek__cheek_volume=-.60,cheek__cheek_bones=.45,chin__chin_width=-.35,eyes__eye_scale=.50,eyes__eye_bag=.40,ears__ear_scale=.55,ears__ear_wing=.3,neck__neck_scale_vert=.3,neck__neck_scale_horiz=-.35),
 skin='old_caucasian_male',skin_mul=(1.05,.97,.90),shoe_col=0x2a2430,wear=coat_theodule,hair=hair_theodule,lines=lines_theodule,hat_line=.048,extra=lambda X:frames(X,0xd8b24a))
# ——— The woman by the well ———
def dress_woman(X):
    b,sk=gown(X,0xc0562e,0x3a66a8,flare=.32,folds=17,cuffs=0xf7ecd0,collar_=0xf7ecd0,puff_=.020);pinafore(X,sk,0xfff3d4,wide=.78,bib=False)
def hair_woman(X,S):
    parted(X,S,AUBURN,to=(.45,.05),low=.02,n=340,vol=1.35);bun(X,S,AUBURN,(.80,np.pi),.050,n=160);eyebrows(X,S,[0x5c2214,0x7a3018],n=32,half=.0016,thick=.95,bush=1.0);lashes(X,S,half=.0014,wing=.5)
    r=np.random.RandomState(7);H=X['skull']
    for s in(-1,1):
        for i in range(5):u=np.linspace(0,1,5);y=H.eye[1]+.045-.105*u;a=s*(1.0+.05*i+.09*np.sin(u*4+i));S.add(H.on(a,H.rise(a,y),.004+.010*u),.0024,hexa(AUBURN[i%6]))
def lines_woman(X,S):
    seams(X,S,0x5a1c14,metal=0xf2c860,row=6);both(X,S,[[.030,1.34],[.060,1.26],[.052,1.14],[.020,1.04]],0xf2c860,.0034);folds_(X,S,0x162c5c,0x80a8e0,n=16)
W['woman']=dict(macro=M(0,.56,.52,.46,.52,.58),face=sl(head__head_oval=.40,cheek__cheek_bones=.50,cheek__cheek_volume=-.10,nose__nose_scale_vert=.10,nose__nose_hump=.10,nose__nose_width2=-.10,mouth__mouth_lowerlip_volume=.35,mouth__mouth_upperlip_volume=.20,chin__chin_width=-.20,eyes__eye_scale=.55,eyes__eye_corner2=.2,neck__neck_scale_vert=.2,neck__neck_scale_horiz=-.15),
 skin='young_caucasian_female2',skin_mul=(1.06,.96,.89),shoe_col=0x4a2c1c,wear=dress_woman,hair=hair_woman,lines=lines_woman)
# ——— Under the orange tree ———
def coat_picker(X):
    q=simple(X,0x4a98a8,0x6e5638,ease_=.012,legs=.006);rollup(X,q,.34,0x3a7f90);[strap(X,[[s*.062,1.370],[s*.098,1.28],[s*.100,1.14],[s*.090,.985]],0x6a4428,.026,.006) for s in(-1,1)];[strap(X,[[s*.075,1.345],[s*.050,1.18],[s*.070,.985]],0x6a4428,.026,.006,'back') for s in(-1,1)];belt(X,0xc8402e,.960,.060,.008,CL);neckerchief(X,0xe8a83a,.0,.012,ends=(.05,.07))
def hair_picker(X,S):
    strawhat(X,S=S,brim=1.55,cock=-.08,tilt=-.12,band=0x3a5a8a,rag=1.2);sides(X,S,BROWN,n=150,a0=.95,y0=.46,y1=.0,long=.34);moustaches(X,S,BROWN,n=210,length=.024,droop=.7,wide=1.5,curl=.55,half=.0030,thick=1.4);whiskers(X,S,BROWN,n=420,length=.0035,line=.004,half=.0011,out=.3);eyebrows(X,S,BROWN,n=46,half=.0022,thick=1.2,bush=1.25);lashes(X,S,half=.0012)
def lines_picker(X,S):
    c=0x1a4c5c;ink(X,S,[[.006,1.37],[.010,1.20],[.006,1.0]],c,.0040);buttons(X,S,[(0,1.31),(0,1.24),(0,1.17),(0,1.10)],0xf7f0d8,.0066);back(X,S,c,hem=.86);creases(X,S,0x33261a)
W['picker']=dict(macro=M(1,.58,.66,.48,.55,.55),face=sl(head__head_rectangular=.25,cheek__cheek_bones=.45,cheek__cheek_volume=-.20,nose__nose_scale_vert=.20,nose__nose_width2=.15,nose__nose_hump=.15,chin__chin_width=.20,chin__chin_prominent=.2,eyes__eye_scale=.45,mouth__mouth_laugh_lines=.45,mouth__mouth_scale_horiz=.2),
 skin='middleage_caucasian_male',skin_mul=(1.0,.86,.74),shoe_col=0x5a3a24,wear=coat_picker,hair=hair_picker,lines=lines_picker,hat_line=.050)
def dress_sunflower(X):
    b,sk=gown(X,0xf0bc3c,0xe09a30,hem=.33,flare=.50,folds=13,deep=.026,cuffs=0xfff3d8,collar_=0xfff3d8,puff_=.020);pinafore(X,sk,0xfff6e0,wide=.90,bibw=.075,hem=.90)
def hair_sunflower(X,S):
    C=[0x9a5a24,0xb87434,0x7a431a,0xcc8c40,0x8a4e1e];parted(X,S,C,line='child',to=(-.18,.55),low=.30,n=300);crown(X,S,C,n=120,vol=.8,low=-.45);braid(X,S,C,az=1.75,y0=-.30,length=.17,ribbon=0x3a7fc0);fringe(X,S,C,n=58,to=.28,rag=.14,half=.0044);eyebrows(X,S,C[:3],n=22,half=.0013,thick=.75);lashes(X,S,half=.0014,wing=.55);freckles(X,S,20);H=X['skull'];p=H.on(1.25,.30,.016);sunflower(X,S,p,(.80,.25,.55),.040)
def lines_sunflower(X,S):
    seams(X,S,0xa05a14,metal=0xffffff,row=4,darts=False);folds_(X,S,0xa0581a,0xffe08a,hem=.345,n=14,rows=((.96,.66),(.66,.35)))
W['sunflower']=dict(macro=M(0,.145,.42,.45,.5,.5),face=sl(**KID,mouth__mouth_scale_horiz=.05,cheek__cheek_bones=.2),skin='young_caucasian_female2',skin_mul=(1.08,.98,.90),shoe_col=0x6a3a20,stocking=0xf0e6cc,head=1.0,hand=1.0,wear=dress_sunflower,hair=hair_sunflower,lines=lines_sunflower)
# ——— The boy who will be Vincent ———
def smock_boy(X):
    simple(X,0x5a9498,0x2a3c5c,ease_=.014,legs=.006);collar(X,0xf3ecd6,y0=-.012,high=.030,r0=.066,r1=.070,pad=.004,open_=.3);neckerchief(X,0xd9622c,.002,.014,ends=(.07,.12))
def hair_boy(X,S):
    tousled(X,S,GINGER,n=420,half=.0050,wild=1.3,vol=1.35);fringe(X,S,GINGER,n=70,to=.34,rag=.24,sweep=.34,half=.0048,out=.012);eyebrows(X,S,[0xa85a24,0xc87a34,0x8c4018],n=30,half=.0016,thick=.95);lashes(X,S,0x4a2c1c,half=.0011);freckles(X,S,40)
def lines_boy(X,S):
    c=0x1c4452;tailored(X,S,c,1.10,.87,.935,b=(1.06,.98,.91),metal=0xffbe5b);creases(X,S,0x141c30)
W['boy']=dict(macro=M(1,.205,.45,.42,.5,.52),face=sl(head__head_rectangular=.15,eyes__eye_scale=.42,nose__nose_scale_vert=.15,nose__nose_hump=.15,cheek__cheek_bones=.35,cheek__cheek_volume=-.10,chin__chin_width=-.25,ears__ear_wing=.35,eyebrows__eyebrows_trans=-.15),
 skin='young_caucasian_male',skin_mul=(1.08,.98,.92),shoe_col=0x5a3424,head=1.03,hand=1.03,wear=smock_boy,hair=hair_boy,lines=lines_boy)
# ——— And the one who walks through it all ———
COPPER=[0x8a4520,0xa85a28,0x6a3218,0xb86a30,0x94502a,0x5a2c1a,0x7a3c1e]
def coat_hero(X):
    """Blue wool as deep as the sky, with a star on the back and brass she has polished herself."""
    below(X);col=0x2f5cae;dark=0x1f3f86;T=X['rig'].T;b=bodice(X,col,ease_=.004,puff_=.009);b.keep(~((b.v[:,1]<.985)&(arms_(b)<.3))[b.f].any(1));n=T[JI['neck']];y=b.v[:,1];back_=b.v[:,2]<n[2]-.01;arm=arms_(b)
    paint(b,(y>1.245+.02*np.cos(b.v[:,0]*18))&back_&(arm<.55),dark);paint(b,(np.hypot(b.v[:,0],b.v[:,2]-n[2])<.118)&(y>n[1]-.052),dark)
    sk=longskirt(X,col,hem=.415,start=1.03,flare=.20,folds=8,deep=.022,trim=dark,trim_h=.026,ease_=.012,seed=3);belt(X,dark,1.002,.032,.005,CL,name='band');cuff(X,dark,wide=.070,pad=.011,at=.02);boots(X,0x6b3a1e,.350,0x8f5428);muffler(X,(0xc42a3a,0x98182e,0xe4553f));strap(X,[[.088,1.366],[.055,1.290],[.004,1.170],[-.062,1.070],[-.128,.985]],0x7d4522,.030,.012);strap(X,[[.088,1.352],[.056,1.270],[-.004,1.160],[-.072,1.065],[-.130,.985]],0x7d4522,.030,.012,'back')
def hair_hero(X,S):
    parted(X,S,COPPER,to=(-.10,.95),side=-.35,low=.25,n=200,vol=1.35);crown(X,S,COPPER,n=150,vol=1.5,low=-.52);locks(X,S,COPPER,n=38);eyebrows(X,S,[0x4a2a1a,0x5f3620,0x3a2016],n=40,half=.0020,thick=.95,bush=1.05,up=.0004);lashes(X,S,0x241820,half=.0014,wing=.55);freckles(X,S,26,0xc07a48)
def lines_hero(X,S):
    N=0x12265c;G=0xf0c050;lapels(X,S,N,1.12,.100);both(X,S,[[.060,1.388],[.094,1.318],[.100,1.262]],G,.0026);brass(X,S,(1.19,1.12,1.05),(.050,.046,.044),G,.0090);ink(X,S,[[.050,1.02],[.056,.80],[.060,.60],[.060,.43]],N,.0042);ink(X,S,[[.054,1.02],[.061,.80],[.066,.60],[.066,.43]],G,.0022)
    ink(X,S,[[-.158,1.300],[-.080,1.252],[0,1.240],[.080,1.252],[.158,1.300]],G,.0028,'back');ink(X,S,[[-.158,1.292],[-.080,1.243],[0,1.231],[.080,1.243],[.158,1.292]],N,.0034,'back');ink(X,S,[[0,1.225],[.003,1.06]],N,.0034,'back');both(X,S,[[.086,1.225],[.066,1.12],[.050,1.04]],N,.0034,'back');buttons(X,S,[(-.046,1.002),(.046,1.002)],G,.0095,0xfff0b0,'back')
    ink(X,S,around(.1,.447),G,.0034,'round');ink(X,S,around(.2,1.030),N,.0030,'round');ink(X,S,around(.2,.975),N,.0030,'round')
    knitted(X,S);swirl(X,S,-.008,.632,.168);r=np.random.RandomState(6)
    for i in range(17):
        a=-2.35+4.7*(i+.6*r.rand())/17
        for y0,y1 in((.95,.74),(.76,.56),(.60,.46)):j=.05*(r.rand()-.5);ink(X,S,[[a+j,y0-.04*r.rand()],[a*1.02+j,(y0+y1)/2],[a*1.03+j,y1]],N if i%3 else 0x7fa9e0,.0046*(.8+.5*r.rand()),'round',.006,.10)
    # Small stars round the large one, and round the hem.
    for k in('R','L'):
        q=X['rig'].T[JI['an'+k]]
        for x,c in((-.016,0xc98a4a),(.010,0x3e1f12),(.022,0xa8683a)):ink(X,S,[[q[0]+x,.335],[q[0]+x*.9,.24],[q[0]+x*1.1,.14]],c,.0042,skip=(),part=.07)
    for a,y in((2.45,.80),(-2.45,.66),(2.20,.70),(-2.05,.74),(2.45,.475),(-2.35,.465),(1.75,.48),(-1.6,.49),(.9,.50),(-.8,.52),(1.9,.86),(-1.8,.88)):
        for d in((.050,0),(0,.011),(.030,.007),(.030,-.007)):ink(X,S,[[a-d[0],y-d[1]],[a+d[0],y+d[1]]],G if d[0]!=.030 else 0xfff0b4,.0030,'round',part=1.,loose=.0006)
W['hero']=dict(macro=M(0,.47,.48,.40,.56,.62),face=sl(head__head_oval=.30,eyes__eye_scale=.52,eyes__eye_corner2=.15,nose__nose_scale_vert=-.08,nose__nose_point=.22,nose__nose_width2=-.12,cheek__cheek_bones=.48,cheek__cheek_volume=.0,mouth__mouth_scale_horiz=.08,mouth__mouth_lowerlip_volume=.38,mouth__mouth_upperlip_volume=.22,chin__chin_width=-.22,chin__chin_prominent=.08,neck__neck_scale_vert=.20,neck__neck_scale_horiz=-.20,eyebrows__eyebrows_trans=-.08),
 skin='young_caucasian_female2',skin_mul=(1.07,.98,.92),shoe_col=0x6b3a1e,stocking=0x28305a,wear=coat_hero,hair=hair_hero,lines=lines_hero)
if __name__=='__main__':
    import traceback
    for n in (sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='all' else list(W)):
        try:ship_(*body_(n,W[n]))
        except Exception:print('!!',n);traceback.print_exc()
    index_()
