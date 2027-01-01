# Twenty shop windows and what is behind them, built and lit for real.
#   python3 shops.py [number …]   → $NYTMP/shop-NN.npz and .jpg
from kit import *
X0,X1,Z0,Z1,DIST,EYE=-2.0,2.0,-.18,2.52,3.4,1.05
def room(back=1.2,wall=0x8a7a62,floor=0x5a4230,h=2.6,ceil=0xcfc4ae,rough=.8,side=None,fm=None):
    m=mat(wall,rough,bump=.05,grain=30,vary=.12);box(0,back+.03,-.3,5,.06,h+.4,m,0);s=side or m
    for x in(-2.12,2.12):box(x,back/2,-.3,.06,back+.1,h+.4,s,0)
    box(0,back/2+.06,-.34,4.4,back+.2,.33,fm or wood(floor),.0);box(0,back/2,h,4.4,back+.2,.05,mat(ceil,.8),0)
def shelf(y,z,w=4.1,d=.26,m=None,x=0,t=.028,lip=0):
    box(x,y,z-t,w,d,t,m or wood(0x6a4528),.003)
    if lip:box(x,y-d/2,z-.01,w,.012,lip,m or wood(0x6a4528),.002)
def lights(n=4,z=2.4,y=.35,p=16,back=1.2):
    for i in range(n):x=-1.6+3.2*(i+.5)/n;bulb(x,y,z,.04,p,drop=.2)
    panel(0,.25,2.45,3.4,.3,p*n*.55,rot=(.35,0,0))
def bottle(x,y,z,h=.3,r=.04,glass=0x1d4a22,label=0xe8dcc0,cap=0xa8231c,kind=0,s=1,fill=None):
    p=[(0,0),(r*.92,.002),(r,.012),(r,h*.55),(r*.92,h*.62),(r*.40,h*.74),(r*.34,h*.92),(r*.40,h*.925),(r*.40,h*.96)] if kind==0 else [(0,0),(r,.004),(r,h*.66),(r*.55,h*.78),(r*.36,h*.84),(r*.36,h*.96)] if kind==1 else [(0,0),(r*1.05,.006),(r*1.05,h*.36),(r*.75,h*.58),(r*.36,h*.80),(r*.32,h*.92),(r*.42,h*.93),(r*.42,h*.96)]
    lathe(p,mat(glass,.06,glass=.55,coat=1,spec=.8),(x,y,z),20,scale=s);lathe([(r*.42,h*.90),(r*.43,h),(0,h*1.005)],mat(cap,.35,.4),(x,y,z),14,scale=s)
    if label:lathe([(r*1.012,h*.16),(r*1.014,h*.17),(r*1.014,h*.46),(r*1.012,h*.47)],mat(label,.7,vary=.18,grain=22),(x,y,z),20,scale=s);lathe([(r*1.022,h*.30),(r*1.022,h*.38)],mat(pick([0x7a1a16,0x1d2f5a,0x2a4a26,0x14110e,0xa87a22]),.6),(x,y,z),20,scale=s)
GL=[0x1d4a22,0x123016,0x4a2408,0x5a3410,0x8a9a94,0x2a5a30,0x3a1a06,0xa8b4ac];LB=[0xe8dcc0,0xe0c46a,0xf0ead8,0xb8291e,0xd8d2c0,0x24406a]
def row(y,z,x0=-1.95,x1=1.95,gap=.105,gl=GL,h=(.24,.34),**k):
    x=x0
    while x<x1:
        H=rr(*h);g=pick(gl);l=pick(LB);kd=int(R.random()*3);n=pick([2,3,3,4,5]);cap=pick([0xa8231c,0x1a1816,0xb98a3e,0xd8d2c0,0x2a4a7a])
        for _ in range(n):
            if x>=x1:break
            bottle(x+rr(-.006,.006),y+rr(-.012,.012),z,H,.036+H*.02,g,l,cap,kd,**k);x+=gap*(.80+H*.5)
        x+=.02
def can(x,y,z,r=.042,h=.11,c=0xb8291e,c2=0xe8dcc0):
    lathe([(0,0),(r,.001),(r,.004),(r*.97,.007),(r*.97,h-.007),(r,h-.004),(r,h),(r*.93,h),(r*.92,h-.004),(0,h-.004)],mat(0xc8c8c4,.25,1),(x,y,z),24);lathe([(r*.985,.012),(r*.985,h-.012)],mat(c,.45,vary=.08,grain=3),(x,y,z),24);lathe([(r*.99,h*.32),(r*.99,h*.62)],mat(c2,.5),(x,y,z),24);lathe([(r*.994,h*.44),(r*.994,h*.50)],mat(0x1d2f5a if c!=0x1d2f5a else 0xb8291e,.5),(x,y,z),24)
def jar(x,y,z,r=.06,h=.17,c=0x8a1a10,lid=0xb98a3e,things=None,label=True):
    lathe([(r*.93,.006),(r*.93,h*.80)],mat(c,.35,vary=.35,grain=26,coat=1),(x,y,z),20);lathe([(0,h*.8),(r*.9,h*.80)],mat(c,.4),(x,y,z),20);lathe([(0,0),(r,.004),(r,h*.82),(r*.8,h*.9),(r*.8,h*.94)],mat(0xe8f0ec,.03,glass=1),(x,y,z),24);lathe([(r*.86,h*.90),(r*.86,h),(0,h*1.01)],mat(lid,.3,.9),(x,y,z),24)
    if label:lathe([(r*1.01,h*.2),(r*1.01,h*.58)],mat(0xe8dcc0,.7,vary=.1),(x,y,z),24)
def pile(cx,cy,z,nx,ny,r,cols,layers=3,rough=.02):
    a=[blob(r,r,r*.93,mat(c,.35,vary=.22,grain=5,coat=.4,sub=.1),(0,-9,0),rough=rough,f=2,n=20) for c in cols]
    for l in range(layers):
        for i in range(nx-l):
            for j in range(max(1,ny-l)):again(pick(a),(cx+(i-(nx-l-1)/2)*r*2.02+rr(-.004,.004),cy+(j-(max(1,ny-l)-1)/2)*r*2.0,z+r+l*r*1.5),(rr(0,6),rr(0,6),rr(0,6)))
def crate(x,y,z,w=.5,d=.34,h=.16,c=0xa07a4a):
    m=wood(c,'x',.7,0)
    for s in(-1,1):
        for k in range(2):box(x,y+s*d/2,z+.01+k*h*.52,w,.012,h*.42,m,.002)
        box(x+s*w/2,y,z,.016,d,h,m,.002)
    box(x,y,z,w,d,.012,m,.001)
def swag(m=0x6a1518,y=.02,z=2.5,drop=.34):
    c=mat(m,.8,sheen=.6)
    for i in range(4):
        a=-2.05+i*1.025;sheet(lambda u,v,a=a:(a+1.025*u,y+.05+.05*sin(v*14)*sin(pi*u),z-.02-v*(.10+drop*sin(pi*u))),24,20,c)
def fern(x,y,z,s=.3,n=16):
    g=mat(0x2a5a22,.5,vary=.3,grain=9,sub=.1)
    for i in range(n):
        a=rr(0,TAU);l=s*rr(.6,1.1);c=rr(.4,1.1);P=lambda t:(x+cos(a)*l*t,y+sin(a)*l*t*.7,z+l*(c*t-1.0*t*t));tube([P(t/6) for t in range(7)],.0018,g,4)
        for k in range(2,14):
            t=k/14;p=P(t);w=.045*s/.3*(1-t)+.008
            for q in(-1,1):b=a+q*1.2;add(mesh([p,(p[0]+cos(b)*w+cos(a)*.01,p[1]+sin(b)*w*.7,p[2]-.004),(p[0]+cos(a)*.016,p[1]+sin(a)*.016,p[2]+.001)],[(0,1,2)]),g)
def grocer():
    room(1.1,0xb0a080);w=wood(0x5a3a22);
    for z in(.72,1.16,1.60,2.02):shelf(.86,z,m=w)
    cols=[(0xb8291e,0xe8dcc0),(0x2a5a30,0xe0c46a),(0x1d2f5a,0xe8dcc0),(0xd0a030,0x7a1a16),(0xe8e0cc,0xb8291e)]
    for z in(.72,1.16,1.60):
        x=-1.92
        while x<1.9:
            t=R.random();c=pick(cols)
            if t<.5:
                n=pick([2,3,4]);
                for i in range(n):
                    for q in range(pick([1,2,3])):can(x+i*.088,.83,z+q*.111,c=c[0],c2=c[1])
                x+=n*.088+.03
            elif t<.75:
                for i in range(3):jar(x+.02,.84,z,.055,.17,pick([0x8a1a10,0xc06a14,0x5a6a1a,0x3a1408]));x+=.125
            else:
                for i in range(2):box(x+.05,.86,z,.13,.07,.24,mat(pick([0xb8291e,0xd8a030,0x24406a,0xe0d8c0]),.6,vary=.12,grain=4),.002);box(x+.05,.823,z+.08,.10,.004,.08,mat(0xe8dcc0,.6),0);x+=.15
    crate(-1.35,.32,.10);pile(-1.35,.32,.14,6,4,.040,[0xb81e14,0xc83a1a,0x9a1610]);crate(-.78,.32,.10);pile(-.78,.32,.14,6,4,.040,[0xe07a14,0xe88a1c]);crate(.75,.32,.10);pile(.75,.32,.14,6,4,.036,[0xd8c02a,0xe0cc3a]);crate(1.32,.32,.10);pile(1.32,.32,.13,5,3,.05,[0x8a6a42,0x7a5a36],2,.12)
    for i in range(5):
        for j in range(5-i):can((j-(4-i)/2)*.115,.34,.02+i*.13,.054,.128,0xb8291e)
    for x in(-1.75,1.78):blob(.17,.13,.27,mat(0xa88a5a,.95,bump=.5,grain=60,vary=.1),(x,.60,.26),rough=.10);sign(x,.44,.28,.22,.13,['COFFEE'],bg='#d8c89a')
    sign(0,.10,.02,.46,.20,['COFFEE 21¢']);sign(-1.06,.10,.02,.28,.14,['APPLES 5¢']);sign(1.05,.1,.02,.28,.14,['LEMONS 3 for 10¢'],fg='#1d2f5a');lights(4,2.4,.4,15)
def bakery():
    room(1.1,0xc0a888);g=mat(0xd8e4e0,.05,glass=1);
    for z in(.84,1.36,1.88):shelf(.62,z,4.0,.42,wood(0x8a6238))
    L=[mat(c,.55,bump=.25,grain=14,alt=a,coat=.15) for c,a in((0xc07a34,0x7a3a12),(0xb06a28,0x5a2a0c),(0xd09a54,0x8a4a1a))]
    for i in range(9):loaf(.36,.17,.12,pick(L),(-1.7+i*.425,.60,1.90),rr(-.25,.25))
    for i in range(8):
        x=-1.7+i*.48;c=pick([0xf0e8dc,0x3a1a0c,0xe8b8b0,0xf0e0b0]);lathe([(0,0),(.09,0),(.02,.03),(.02,.10),(.16,.12),(.165,.125),(0,.13)],mat(0xe8ece8,.08,glass=.3,coat=1),(x,.62,1.36),30);r=.125;lathe([(0,.0),(r,0),(r*1.02,.05),(r,.095),(r*.94,.105),(0,.107)],mat(c,.42,bump=.12,grain=18,sub=.2),(x,.62,1.49),36)
        ic=mat(0xf4ece0,.4,sub=.2)
        for k in range(12):a=k/12*TAU;blob(.016,.016,.018,ic,(x+cos(a)*r*.86,.62+sin(a)*r*.86,1.605),n=10)
        if i%2==0:
            for k in range(7):a=k/7*TAU;blob(.013,.013,.013,mat(0xa80c10,.12,coat=1),(x+cos(a)*r*.5,.62+sin(a)*r*.5,1.61),n=12)
    for i in range(5):
        if abs(i-2)<1:continue
        x=-1.65+i*.82;lathe([(.0,0),(.15,0),(.2,.10),(.21,.105),(.19,.10),(.14,.012)],mat(0x9a7040,.8,bump=.9,grain=40),(x,.6,.86),30,sq=.75)
        for k in range(16):blob(.055,.05,.042,pick(L),(x+rr(-.12,.12),.6+rr(-.07,.07),.93+rr(0,.10)),(0,0,rr(0,6)),rough=.06,n=16)
    w=mat(0xf6f0e6,.38,sub=.3,bump=.05);
    for r,z in((.27,.06),(.20,.30),(.13,.52)):
        lathe([(0,0),(r,0),(r,.17),(r*.97,.185),(0,.187)],w,(0,.34,z),48)
        for k in range(int(r*110)):a=k/int(r*110)*TAU;blob(.013,.013,.015,w,(cos(a)*r,.34+sin(a)*r,z+.012),n=8);blob(.010,.010,.012,w,(cos(a)*r,.34+sin(a)*r,z+.18),n=8)
        for k in range(8):
            a=k/8*TAU;sheet(lambda u,v,a=a,r=r,z=z:(cos(a+u*TAU/8)*(r+.012),.34+sin(a+u*TAU/8)*(r+.012),z+.165-.06*sin(pi*u)-.016*v),12,1,w)
    for x,z in((-.17,.27),(.17,.27),(.1,.49),(-.1,.49)):lathe([(.012,0),(.012,.1)],w,(x,.34,z-.03),10)
    for k in range(9):blob(.022,.022,.018,mat(0xe8a8a0,.45,sub=.3),(rr(-.05,.05),.34+rr(-.05,.05),.72+rr(0,.03)),rough=.3,n=14)
    for i in range(9):
        x=-1.75+i*.22
        if x<-.35:loaf(.20,.12,.075,L[i%3],(x,.30,.04),rr(1.2,1.9))
    st=mat(0xe8dcc8,.8,bump=.4,grain=30);
    for i in range(3):loaf(.36,.15,.09,L[1],(.62+i*.47,.32,.05),.2);loaf(.35,.14,.095,st,(.62+i*.47,.32,.058),.2)
    sign(-1.0,.10,.0,.40,.17,['STOLLEN 60¢']);sign(1.1,.10,.0,.42,.16,['NEW YEAR CAKES'],fg='#24406a');swag(0xd8ccb4);lights(4,2.38,.35,15)
def bar():
    room(3.4,0x4a2a1c,0x3a2416,2.7,0x6a5038);w=wood(0x4a2412,'x',.28,.6);wz=wood(0x4a2412,'z',.28,.6);mir=mat(0xb8b8b0,.04,1)
    box(0,3.32,.9,3.7,.03,1.35,mir,0);
    for x in(-1.9,-.62,.62,1.9):box(x,3.2,.6,.12,.16,1.9,wz,.01);lathe([(.07,0),(.05,.03),(.045,.5),(.06,.55)],wz,(x,3.1,1.0),20)
    box(0,3.18,2.25,4.1,.26,.18,w,.02);box(0,3.15,.45,4.1,.4,.42,w,.01)
    for z in(1.14,1.48,1.82):shelf(3.18,z,3.9,.16,mat(0xc8d8d0,.05,glass=.9));row(3.16,z,-1.8,1.8,.11)
    row(3.06,.87,-1.8,1.8,.12)
    for i in range(3):globe(-1.3+i*1.3,2.35,2.18,.13,34,.45)
    panel(0,2.95,2.2,3.6,.1,16,rot=(-.5,0,0));box(0,2.05,.44,4.3,.55,.05,w,.02);box(0,2.15,-.1,4.3,.35,.55,w,.01);tube([(-2.1,1.76,.06),(2.1,1.76,.06)],.022,mat(0xb98a3e,.2,1))
    for x,n,y,e in((-1.35,'gus',.1,.1),(-.55,'eddie',-.12,-.12),(.45,'clarence',.15,.2),(1.3,'sal',-.35,0)):
        person(n,(x,1.60,-.55),pi+y,{'shR':(-.7,0,.3),'shL':(-.8,0,-.3),'elR':(-1.0,0,0),'elL':(-.9,0,0),'spine':(.14,0,0),'neck':(.05,e,0)},1,.8)
    for x in(-1.7,-.95,-.1,.9,1.6):lathe([(.028,0),(.035,.10),(.034,.12)],mat(0xc8a030,.08,glass=.7,coat=1),(x,2.0,.495),16);lathe([(.034,.118),(.035,.135),(0,.137)],mat(0xf0e8d8,.7),(x,2.0,.495),16)
    lathe([(.0,0),(.05,0),(.05,.18),(.02,.2)],mat(0xb98a3e,.2,1),(.2,2.05,.49),20);swag(0x24401c,.04)
    n=mat(0xff3018,.4,emit=9);tube([(x*.33,.05+.0,2.05) for x in(-1,1)],.001,n,4)
def books():
    room(1.3,0x6a4a34);w=wood(0x4a2e1c);wz=wood(0x4a2e1c,'z');cl=[0x5a1512,0x1a2a44,0x24402a,0x3a2416,0x8a6a34,0x14110e,0xb8a888,0x6a3a1a,0x2a1a38,0xa83a24]
    for x in(-2.03,-.68,.68,2.03):box(x,1.12,0,.04,.26,2.5,wz,.004)
    for z in(.66,1.02,1.36,1.70,2.04):
        shelf(1.12,z,4.0,.25,w)
        for a in(-2.0,-.65,.70):
            x=a+.02;c=pick(cl)
            while x<a+1.24:
                t=rr(.014,.048);h=rr(.19,.30);
                if R.random()<.55:c=pick(cl)
                if x+t>a+1.30:break
                if R.random()<.05:x+=.05;continue
                lean=.10 if R.random()<.06 else 0;m=mat(c,.55,vary=.25,grain=30,coat=.1);o=box(x+t/2,1.10,z,t,.17,h,m,.004);o.rotation_euler=(0,lean,0)
                if R.random()<.7:
                    for q in(.14,.20,.78) if R.random()<.6 else(.72,):box(x+t/2,1.012,z+h*q,t*.92,.004,h*.022,mat(0xb8923e,.3,.8),0)
                if R.random()<.25:box(x+t/2,1.013,z+h*.55,t*.8,.004,h*.16,mat(0xd8ccb0,.7),0)
                x+=t+.0015
    pg=mat(0xe0d4b8,.85,bump=.35,grain=70,stretch=(.1,.1,1))
    def bk(x,y,z,w_,d,t,c,r=0):
        box(x,y,z,w_,d,t,pg,.001,r);box(x,y,z-.003,w_+.012,d+.012,.004,mat(c,.5),.001,r);box(x,y,z+t,w_+.012,d+.012,.004,mat(c,.5),.001,r)
    box(0,.50,-.02,3.7,.62,.10,mat(0x3a1418,.9,sheen=.6),.02)
    for i in range(9):
        x=-1.65+i*.41;z=.085
        if i==4:continue
        for k in range(pick([3,4,6,8])):t=rr(.02,.05);bk(x+rr(-.02,.02),.55+rr(-.02,.02),z,.17,.24,t,pick(cl),rr(-.3,.3));z+=t+.008
        c=pick(['#7a1a16','#1a2a44','#24402a','#8a6a34']);q=box(x,.30,.085,.17,.022,.25,card([(pick(['POEMS','THE SEA','NIGHTS','HARBOR','LETTERS','JAZZ','CITY LIGHT','WINTER']),pick(['limelight','abril-fatface','bebas-neue']),'#e8d8a8'),('—','oswald','#e8d8a8'),(pick(['1911','VOL. II','N. Y.','A NOVEL']),'oswald','#c8b888')],.17,.25,bg=c,edge='#b8923e',pad=.2),.003,0,-.22)
    def leaf(s):
        lines=card(['']*2,.2,.27,bg='#ece2c8',draw=lambda d,W,H,i:[d.line([(W*.14,H*(.12+k*.042)),(W*(.86 if k%7 else .5),H*(.12+k*.042))],fill='#5a5040',width=2) for k in range(18)])
        return sheet(lambda u,v:(s*u*.19,(v-.5)*.0-.0,0) if 0 else (s*u*.19,.13*(v-.5)*2*.95,.035*sin(pi*min(1,u*1.2)*.8)+.02),16,2,lines,(0,.42,.09),(.35,0,0))
    leaf(1);leaf(-1);sign(0,.12,.0,.52,.17,[('Poetry ½ price','abril-fatface','#2a1a10')]);shade(-1.05,.72,.62,16,0x2a5a34);shade(1.2,.72,.62,16);lights(3,2.42,.5,14)
def hat(x,y,z,c,band,fem=0,rot=0,dent=1):
    m=mat(c,.92,bump=.10,grain=90,sheen=.5);V=[];n=40;pr=[(.0,.115),(.05,.118),(.078,.112),(.088,.09),(.094,.04),(.098,.0),(.105,-.004),(.15,-.012),(.172,.0),(.176,.004)] if not fem else [(.0,.09),(.05,.09),(.078,.08),(.09,.04),(.094,0),(.12,-.01),(.20,-.03),(.23,-.02)] if fem==1 else [(.0,.07),(.06,.066),(.10,.05),(.125,.02),(.12,0),(.10,-.005)]
    for r,h in pr:
        for j in range(n):
            a=j/n*TAU;q=r;k=h
            if not fem and h>.08:k=h-dent*.035*max(0,1-abs(sin(a))*r/.03)*(cos(a)*.3+.7)+.012*(-cos(a))*(r/.09)
            if not fem and r>.12:k=h+.030*abs(sin(a))**3*((r-.10)/.07)-.012*(cos(a)>0)*cos(a)*((r-.1)/.07)
            V.append((q*1.18*cos(a),q*sin(a),k))
    p=len(pr);add(mesh(V,[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(p-1) for j in range(n)][::1]),m,(x,y,z),(0,0,rot))
    if fem<2:lathe([(.0955,.034),(.100,.032),(.102,.004),(.099,.0)],mat(band,.4,sheen=.3),(x,y,z),40,(0,0,rot),(1.17,1,1))
    if fem:
        f=mat(band,.7,vary=.2,grain=30,stretch=(1,30,1));a=rot
        for k in range(3):sheet(lambda u,v,k=k:(.09+.02*k+.03*u,(v-.5)*.05*sin(pi*min(1,u*.9+.1))**.6-.05,.05+.24*u-.10*u*u+k*.01),14,4,f,(x,y,z),(0,0,a+k*.3-1))
def stand(x,y,z,h):lathe([(0,0),(.09,0),(.085,.012),(.03,.03),(.014,.06),(.012,h-.04),(.03,h-.02),(.075,h),(.08,h+.05),(.05,h+.10),(0,h+.11)],wood(0x5a3018,'z',.25,.8),(x,y,z),28)
def hats():
    room(1.1,0x8a6a62);curtain(-2.05,2.05,1.0,0,2.55,mat(0x5a2a30,.75,sheen=.8),16,.05);v=mat(0xb8a894,.85,sheen=.5,bump=.1)
    box(0,.66,-.02,4.1,.55,.36,v,.02);box(0,.28,-.02,4.1,.4,.12,v,.02)
    C=[(0x4a2e1c,0x1a120c),(0x2a2c30,0x0c0c0e),(0x8a6a44,0x3a2214),(0x24382c,0x14110e),(0x5a5a58,0x1a1a1c),(0xb8a078,0x4a2a18)]
    for i in range(6):x=-1.7+i*.68;h=.62+.22*(i%2);stand(x,.70,.34,h);c=C[i];hat(x,.70,.34+h+.06,c[0],c[1],0,-pi/2+rr(-.7,.7))
    F=[(0x8a1a24,0xe8dcc0,1),(0x1a1a22,0xb8291e,2),(0x2a4a6a,0xe8e0d0,1),(0xe0d4bc,0x14110e,1),(0x24502e,0xd8a030,2)]
    for i in range(5):x=-1.4+i*.70;h=.24+.10*(i%2);stand(x,.30,.10,h);c=F[i];hat(x,.30,.10+h+.07,c[0],c[1],c[2],-pi/2+rr(-.5,.9))
    sign(-1.75,.10,.10,.24,.15,['FELT','$4.95']);sign(1.72,.1,.10,.3,.15,[('Paris style','playball','#7a1712')]);lights(5,2.4,.3,15);panel(0,.15,2.3,3.5,.2,40,rot=(.5,0,0))
def drugs():
    room(1.15,0xa8b0a4);w=mat(0xe8e6da,.35,coat=.4);g=mat(0xd8e8e4,.04,glass=.95)
    for z in(1.36,1.74,2.10):shelf(.92,z,4.0,.22,g);row(.92,z,-1.92,1.92,.10,[0x5a3010,0x3a1c06,0x1a3a7a,0xc8d4d0,0xd8dcd4,0x2a5a30],(.13,.24))
    for x,c in((-1.05,0xd01810),(0,0x109a34),(1.05,0x1444d0)):
        prof=[(.0,.0),(.15,0),(.155,.03),(.05,.07),(.04,.14),(.10,.20),(.20,.33),(.235,.48),(.20,.63),(.09,.74),(.055,.80),(.06,.86),(.03,.88),(.05,.94),(.075,1.0),(.05,1.06),(.015,1.10),(.02,1.15),(0,1.18)]
        lathe(prof,mat(0xf0f4f0,.02,glass=1),(x,.45,.04),48);lathe([(r*.955,z) for r,z in prof if .19<z<.75],mat(c,.05,glass=.85,emit=.5),(x,.45,.04),48);lamp(x,.78,.52,26,srgb(c)[:3],.05);lamp(x,.80,.55,7,(1,.8,.6),.05)
    box(0,.45,-.02,4.1,.8,.06,w,.01)
    for i in range(8):
        x=-1.75+i*.5
        if min(abs(x+1.05),abs(x),abs(x-1.05))<.28:continue
        for k in range(3-int(i%3>0)):box(x+rr(-.02,.02),.42,.04+k*.075,.16,.09,.072,mat(pick([0xb8291e,0x2a6a9a,0xe8dcc0,0x24402a]),.5),.002,rr(-.2,.2))
    for x in(-1.6,1.55):
        lathe([(0,0),(.055,0),(.012,.02),(.012,.05),(.05,.10),(.066,.20),(.07,.21)],g,(x,.24,.04),24);lathe([(.0,.10),(.045,.105),(.06,.19),(0,.2)],mat(0xf0c8c0,.5,sub=.3),(x,.24,.04),20)
        for k in range(3):blob(.036,.036,.034,mat([0xf4e8d8,0x5a2a14,0xe8a0a0][k],.5,sub=.4,bump=.2,grain=30),(x+(k-1)*.03,.24,.255+.02*(k==1)),n=18)
        blob(.011,.011,.011,mat(0xa80c10,.1,coat=1),(x,.24,.31),n=12)
    sign(-1.55,.08,.04,.34,.16,['ICE CREAM SODA 10¢'],fg='#7a1712');sign(.52,.10,.04,.34,.22,['COLDS?','ASPIRIN 19¢'],fg='#1d2f5a');lights(4,2.4,.5,16)
def records():
    room(1.2,0x4a4038);w=wood(0x5a3420);pal=['#b8291e','#1d3a7a','#d8a820','#e8dcc0','#14110e','#2a5a3a','#c8642a']
    def sleeve(k):
        def dr(d,W,H,i):
            q=k%6;a,b,c=[pal[(k*3+j*2)%7] for j in(1,2,3)]
            if q==0:d.ellipse([W*.2,H*.3,W*.8,H*.9],fill=a)
            elif q==1:[d.rectangle([W*(.12+.13*j),H*(.35+.08*(j*7%4)),W*(.2+.13*j),H*.92],fill=[a,b][j%2]) for j in range(6)]
            elif q==2:d.polygon([(W*.5,H*.28),(W*.9,H*.9),(W*.1,H*.9)],fill=a);d.ellipse([W*.38,H*.55,W*.62,H*.79],fill=b)
            elif q==3:[d.arc([W*(.1+.07*j),H*(.3+.07*j),W*(.9-.07*j),H*(1.1-.07*j)],180,360,fill=[a,b][j%2],width=int(W*.05)) for j in range(5)]
            elif q==4:[d.line([(W*.1*j,H*.3),(W*(1-.1*j),H*.95)],fill=[a,b,c][j%3],width=int(W*.03)) for j in range(1,10)]
            else:
                for j in range(8):
                    for l in range(5):d.rectangle([W*(.08+.106*j),H*(.34+.12*l),W*(.16+.106*j),H*(.43+.12*l)],fill=pal[(j*5+l*3+k)%7])
        return card([(pick(['BOOGIE WOOGIE','NIGHT TRAIN','SWING','BLUE HOURS','STOMP','AFTER THE RAIN','HARLEM PIANO','RIVERSIDE']),pick(['bebas-neue','limelight','league-gothic']),pal[(k*5+3)%7]),'','','',''],.27,.27,bg=pal[(k*2)%7],draw=dr,pad=.05)
    for z,y in((1.86,.98),(1.40,.86),(.94,.74)):
        shelf(y,z,4.0,.16,w,lip=.03);n=9
        for i in range(n):box(-1.72+i*.43,y+.0,z,.27,.008,.27,sleeve(i*7+int(z*10)),0,0,-.16)
    vin=mat(0x0a0a0b,.22,bump=.3,grain=3,coat=1);
    def disc(x,y,z,t,c):
        o=lathe([(.004,0),(.045,0),(.0451,.0008)]+[(.046+k*.0032,.0012*(k%2)) for k in range(26)]+[(.127,.0),(.127,-.002)],vin,(x,y,z),64,(pi/2+t,0,0));lathe([(.004,.0016),(.044,.0016)],mat(c,.5),(x,y,z),40,(pi/2+t,0,0));lathe([(.0,.002),(.004,.002)],mat(0x050505,.9),(x,y,z),12,(pi/2+t,0,0))
    for i,x in enumerate((-1.5,-1.15,1.1,1.45,1.78)):disc(x,.36-.03*(i%2),.155,-.2,[0xb8291e,0x1d3a7a,0xd8a820,0x24502e,0x7a1a5a][i])
    # A gramophone and two radios like little cathedrals.
    box(-.35,.46,.0,.42,.40,.20,wood(0x4a2412,'x',.2,.9),.012);lathe([(.13,0),(.13,.012),(.0,.014)],vin,(-.35,.44,.215),48);br=mat(0xc8983e,.16,1,bump=.03);H=[(-.35+.0,.62,.24),(-.35,.66,.42),(-.35,.60,.58),(-.33,.44,.68),(-.30,.24,.74)];tube([(-.27,.40,.24),(-.28,.52,.25),(-.33,.62,.26)],.012,br)
    P=[Vector(p) for p in H];tube([P[0],P[0].lerp(P[1],.5),P[1],P[1].lerp(P[2],.5),P[2],P[2].lerp(P[3],.5),P[3],P[3].lerp(P[4],.5),P[4]],lambda t:.014+.035*t+.17*t**6,br,24)
    def radio(x):
        b=wood(0x6a3a1a,'z',.18,.9);n=20;V=[];sh=[(-.17,0),(-.17,.22)]+[(-.17*cos(a/n*pi),.22+.22*sin(a/n*pi)**.8) for a in range(1,n)]+[(.17,.22),(.17,0)]
        k=len(sh);V=[(p,y,z) for y in(-.11,.11) for p,z in sh];add(mesh(V,[tuple(range(k)),tuple(range(2*k-1,k-1,-1))]+[(i,(i+1)%k+0,(i+1)%k+k,i+k)[::-1] for i in range(k)]),b,(x,.50,.0),smooth=False);cl=mat(0xb89a5a,.95,bump=.8,grain=120)
        lathe([(0,.0),(.10,0)],cl,(x,.386,.28),30,(pi/2,0,0));[box(x+q*.05,.384,.17,.012,.01,.235-abs(q)*.03,b,.002) for q in(-1.5,-.5,.5,1.5)];lathe([(0,.0),(.032,0)],mat(0xffc060,.4,emit=5),(x,.386,.12),24,(pi/2,0,0));[lathe([(.016,0),(.014,.02),(0,.022)],mat(0x1a100a,.3),(x+q*.09,.388,.07),16,(pi/2,0,0)) for q in(-1,0,1)]
    radio(.22);radio(.68);sign(-.88,.14,.0,.32,.17,['RECORDS 35¢']);lights(4,2.4,.4,13)
def closed():
    c=mat(0x6a6a5c,.45,.7,bump=.25,grain=6,alt=0x4a3e30);sheet(lambda u,v:(-2.1+4.2*u,.16+.012*abs(sin(v*pi*34)),-.3+3.0*v),2,680,c);box(0,.12,-.16,4.2,.06,.10,c,.01);[box(x,.12,.02,.10,.04,.05,mat(0xb98a3e,.3,1),.005) for x in(-1.2,1.2)]
    sign(0,.10,1.15,.62,.34,['CLOSED'],tilt=0,rot=.0,edge='#7a1712');sign(-1.3,.12,.95,.28,.38,[('GONE','oswald','#1a1a1a'),('TO','oswald','#1a1a1a'),('HOBOKEN','oswald','#1a1a1a')],tilt=0);panel(0,-1.2,2.4,3,.5,34,(1,.72,.44),(-.7,0,0));lamp(-1.2,-.7,2.6,20);lamp(1.4,-.6,2.4,12)
def deli():
    room(1.15,0xd0c8b4,side=mat(0xc8c0ac,.4));w=mat(0xe8e4d8,.25,coat=.5);tube([(-2.05,.5,2.34),(2.05,.5,2.34)],.014,mat(0xb8b8b4,.2,1));tube([(-2.05,.75,2.34),(2.05,.75,2.34)],.014,mat(0xb8b8b4,.2,1))
    S=[mat(0x5a1c12,.5,bump=.5,grain=22,alt=0x8a4438),mat(0x7a2a18,.45,bump=.4,grain=16,alt=0xa85a40),mat(0x4a140c,.4,bump=.4,grain=26,alt=0x7a6a5a)];rope=mat(0xc8b890,.9)
    for i in range(22):
        x=-1.92+i*.183+rr(-.02,.02);l=rr(.26,.56);r=rr(.028,.05);y=.5 if i%2 else .75;o=blob(r,r,l/2,pick(S),(x,y,2.24-l/2),(rr(-.05,.05),rr(-.05,.05),0),rough=.05,shape=lambda p:(p.x*min(1,(1-abs(p.z)**8)**.5*1.05+.02)/max(.05,hypot(p.x,p.y))*1 if hypot(p.x,p.y)>.02 else 0,p.y*min(1,(1-abs(p.z)**8)**.5*1.05+.02)/max(.05,hypot(p.x,p.y)) if hypot(p.x,p.y)>.02 else 0,p.z));tube([(x,y,2.24),(x,y,2.35)],.003,rope,5)
        for k in(-.6,-.2,.2,.6):tube([(x+cos(a/10*TAU)*(r*1.02),y+sin(a/10*TAU)*(r*1.02),2.24-l/2+k*l/2) for a in range(10)],.002,rope,4,closed=True)
    shelf(.72,1.06,4.0,.34,w)
    for i in range(7):
        x=-1.75+i*.58;r=.12;pk=mat(0x5a7a20,.3,vary=.3,coat=1)
        for k in range(26):a=rr(0,TAU);q=rr(0,.075);blob(.022,.022,.055,pk,(x+cos(a)*q,.72+sin(a)*q,1.10+k*.0078),(rr(-1.2,1.2),rr(-1,1),0),rough=.08,n=12)
        lathe([(0,0),(r,.004),(r,.25),(r*.75,.29),(r*.75,.30)],mat(0xe0f0e0,.02,glass=1),(x,.72,1.065),32);lathe([(.0,.0),(r*.92,.0),(r*.92,.24),(0,.24)],mat(0xb8c890,.0,glass=1,ior=1.33),(x,.72,1.075),24);lathe([(r*.8,.29),(r*.8,.315),(0,.32)],mat(0xc8c8c4,.25,1),(x,.72,1.065),24)
    for i in range(6):
        x=-1.42+i*.58;ck=mat(0xe0a828,.4,sub=.3,bump=.05);h=.13
        if i%2:
            V=[(0,0,0),(.24,-.09,0),(.24,.09,0),(0,0,h),(.24,-.09,h),(.24,.09,h)];o=add(mesh(V,[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)]),mat(0xe8bc4a,.45,sub=.3,vary=.1),(x-.12,.70,1.065),(0,0,-1.2),smooth=False);[blob(.014,.008,.014,mat(0xb88a28,.6),(x+rr(-.07,.07),.62+rr(0,.03),1.065+rr(.02,.11)),n=10) for _ in range(6)]
    box(0,.38,-.02,4.1,.7,.10,w,.01)
    L=[mat(0xb06a28,.55,bump=.25,grain=14,alt=0x5a2a0c),mat(0x4a2410,.6,bump=.25,grain=14)]
    for i in range(4):loaf(.38,.18,.12,L[i%2],(-1.65+i*.36,.40,.10),1.2+rr(-.2,.2))
    lathe([(0,0),(.24,0),(.245,.02),(.245,.10),(.23,.12),(0,.121)],mat(0xb82a18,.3,coat=.8),(.1,.42,.09),48);lathe([(0,0),(.17,0),(.172,.09),(0,.092)],mat(0xe8d49a,.5,sub=.3),(.1,.42,.21),48)
    pm=mat(0x5a1410,.35,bump=.5,grain=9,alt=0x9a3a30,coat=.6);[blob(.17,.11,.08,pm,(.66+i*.36,.42,.15),(0,0,rr(-.3,.3)),rough=.16) for i in range(2)];[box(1.35,.40-.02*i,.09,.20,.16,.006,pm,.002,.1*i) for i in range(2)]
    for i in range(7):lathe([(0,0),(.055,0),(.058,.006),(0,.008)],pm,(1.40+i*.030,.38,.10),24,(0,-.9,0))
    pile(1.80,.35,.08,3,3,.032,[0xf0e8dc,0xe8d8c0],2);sign(-.5,.10,.06,.40,.17,['HOT PASTRAMI 30¢']);sign(1.0,.10,.06,.26,.14,['PICKLES 3¢'],fg='#24502e');lights(4,2.42,.25,15)
def shoe(x,y,z,c,rot=0,fem=0,s=1):
    # Rings from heel to toe: [along, half width, sole height, top, inner?]
    K=[(-.135,.020,.03,.090),(-.128,.030,.025,.105),(-.10,.036,.022,.108),(-.06,.034,.02,.100),(-.02,.033,.012,.092),(.02,.036,.006,.080),(.06,.042,.003,.064),(.10,.044,.002,.052),(.13,.036,.003,.042),(.148,.020,.006,.026)] if not fem else [(-.12,.016,.075,.125),(-.11,.026,.070,.135),(-.08,.028,.064,.125),(-.04,.024,.050,.095),(0,.024,.030,.070),(.04,.032,.012,.050),(.08,.036,.004,.040),(.11,.026,.003,.030),(.13,.010,.004,.018)]
    m=mat(c,.22,bump=.06,grain=40,coat=.8,vary=.12);V=[];n=20
    for a,w,b,t in K:
        for j in range(n):q=j/n*TAU;zz=sin(q);V.append((a,w*cos(q)*(1 if zz<0 else (1-.35*zz)),b+(t-b)*(zz*.5+.5 if zz>-.6 else .0)))
    p=len(K);F=[(i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n) for i in range(p-1) for j in range(n)]+[tuple(range(n)),tuple((p-1)*n+j for j in range(n))[::-1]];add(mesh(V,F),m,(x,y,z),(0,0,rot),s)
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4);k=lambda *q:tuple(M@Vector(q))
    dk=mat(0x100a08,.9);o=blob(.045 if not fem else .06,.022,.012,dk,k(-.075,0,.106 if not fem else .118),(0,.12 if not fem else .5,rot))
    if fem:lathe([(.012,0),(.010,.03),(.022,.07)],m,k(-.105,0,0),12)
    else:
        box(*k(-.105,0,0),.06*s,.058*s,.028*s,mat(0x1a100a,.5),.004,rot);lc=mat(0x14100c,.7)
        for i in range(4):tube([k(-.02+i*.016,-.018,.094-i*.007),k(-.012+i*.016,0,.100-i*.008),k(-.02+i*.016,.018,.094-i*.007)],.002,lc,5)
def shoes():
    room(1.0,0x6a4a38);v=mat(0x3a4a3a,.85,sheen=.7);C=[0x3a1a0c,0x0c0a0a,0x6a3214,0x8a4a20,0x14100e,0x5a1a12,0xd8ccb8]
    for i,(z,y) in enumerate(((.0,.26),(.36,.46),(.72,.66),(1.08,.84))):box(0,y,-.02 if not i else z-.36,4.1,.26,.38 if i else .04,v,.01)
    for i,(z,y) in enumerate(((.02,.26),(.36,.46),(.72,.66),(1.08,.84))):
        for k in range(9):
            x=-1.76+k*.43+(.10 if i%2 else 0);f=(k+i)%3==0;c=pick(C if not f else [0x8a1420,0x0c0a0a,0xc8b8a0,0x24406a,0x6a3214]);shoe(x-.075,y,z,c,-pi/2+.45,f,1.18);shoe(x+.075,y+.02,z,c,-pi/2+.25,f,1.18)
    mir=mat(0xc8c8c0,.03,1);box(0,.95,1.55,1.2,.02,.8,mir,0);[tube([(-.6,.93,1.55),(.6,.93,1.55),(.6,.93,2.35),(-.6,.93,2.35)],.02,mat(0xb98a3e,.3,1),closed=True)];sign(-1.3,.93,1.62,.8,.34,[('HEELS 35¢','limelight','#e8c860')],tilt=0,bg='#3a1410');sign(1.3,.93,1.62,.8,.34,[('WHILE U WAIT','limelight','#e8c860')],tilt=0,bg='#1d2a44');lights(5,2.42,.3,15)
def gown(x,y,z,c,k,rot=0):
    m=mat(c,.28 if k!=1 else .75,sheen=.8,coat=.0,bump=.05,grain=50);pr=[(.36,.0),(.37,.01),(.33,.20),(.27,.45),(.20,.68),(.145,.86),(.118,.94),(.112,.98),(.125,1.04),(.150,1.14),(.158,1.22),(.150,1.30),(.120,1.37)];n=120;V=[]
    for r,h in pr:
        f=max(0,1-h/.92)
        for j in range(n):a=j/n*TAU;q=r*(1+f*.13*cos(11*a+.7*sin(3*a)+k)+f*.05*cos(27*a))*(1+.03*sin(a*2));bust=.022*max(0,1-abs(h-1.18)/.10)*max(0,-sin(a))*(1+abs(cos(a)));V.append((q*cos(a),q*sin(a)*(.92 if h<.9 else .70)-bust,h*(1 if h>.02 else 1+.0)))
    p=len(pr);add(mesh(V,[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(p-1) for j in range(n)]),m,(x,y,z+.12),(0,0,rot))
    lathe([(.116,.95),(.121,.96),(.121,1.0),(.117,1.01)],mat([0xc8983e,0x14110e,0xd8d4c8][k%3],.3,.6 if k%3==0 else 0),(x,y,z+.12),40,(0,0,rot),(1.03,.76,1));sk=mat(0xd8c4a4,.8,bump=.05)
    lathe([(.12,1.36),(.10,1.40),(.055,1.44),(.045,1.50),(.05,1.52),(.0,1.525)],sk,(x,y,z+.12),30,(0,0,rot),(1.15,.75,1));lathe([(.012,1.52),(.03,1.55),(.02,1.58),(0,1.60)],wood(0x3a1c0e,'z'),(x,y,z+.12),20);lathe([(.0,0),(.17,0),(.16,.02),(.02,.04),(.018,.3)],wood(0x3a1c0e,'z'),(x,y,z-.0),28)
    for s in(-1,1):sheet(lambda u,v,s=s:(x+s*(.135+.055*u+.03*sin(v*pi)),y+(.06-.12*v)*1.0,z+.12+1.36-.10*u-.05*abs(v-.5)),8,10,m)
    return m
def dresses():
    room(1.35,0x9a8a90);curtain(-2.05,2.05,1.22,0,2.6,mat(0x8a7a86,.6,sheen=.8),20,.06);box(0,.6,-.02,4.1,1.1,.06,wood(0x3a2418,'x',.2,.8),.01)
    for i,(x,c) in enumerate(((-1.35,0x8a1022),(0,0x123c7a),(1.35,0x1c1a22))):gown(x,.62,.05,c,i,rr(-.2,.2))
    lathe([(0,0),(.16,0),(.02,.03),(.018,.62),(.2,.64),(.2,.66),(0,.665)],wood(0x4a2412,'z',.2,.8),(.68,.45,.04),30);hat(.68,.45,.76,0x1a1a22,0xb8291e,1,-1.2)
    gl=mat(0xe8e0d0,.6,sheen=.4);
    for x in(-.62,-.74):blob(.03,.012,.09,gl,(x,.40,.60),(0,.3,0),rough=.2)
    lathe([(0,0),(.12,0),(.02,.03),(.016,.48),(.14,.50),(0,.505)],mat(0xb98a3e,.25,1),(-.68,.42,.04),30);tube([(-.68+.07*cos(a),.40+.05*sin(a),.548) for a in [k/24*TAU for k in range(24)]],.006,mat(0xf0ece0,.15,coat=1),8,closed=True)
    sign(-.68,.08,.04,.34,.16,[('Modern gowns','playball','#4a1a3a')]);sign(.7,.08,.04,.30,.15,['$14.95'],fg='#1d2f5a');swag(0x5a3a5a);lights(5,2.4,.25,16);panel(0,.05,2.35,3.5,.2,50,rot=(.7,0,0))
def laundry():
    room(1.2,0xb0b4a8);w=wood(0x7a6a50);kr=mat(0xb08a54,.8,bump=.3,grain=12,vary=.12);st=mat(0xe8e0cc,.9)
    for z in(.80,1.18):
        shelf(.90,z,4.0,.32,w);x=-1.80
        while x<1.85:
            a=rr(.24,.32);h=0
            for k in range(pick([1,2,2])):
                t=rr(.09,.13);box(x,.90,z+h,a,.22,t,kr,.012,rr(-.05,.05));box(x,.90,z+h-.001,.005,.226,t+.003,st,0);box(x,.90,z+h-.001,a+.004,.005,t+.003,st,0);h+=t+.002
                if k==0:tg=box(x+a*.22,.785,z+.02,.06,.003,.045,mat([0xd8ccb0,0xb8291e,0x24406a][int(rr(0,3))],.7),0)
            x+=a+.05
    tube([(-2.05,.52,2.22),(2.05,.52,2.22)],.012,mat(0xb8b8b4,.2,1))
    for i in range(8):
        x=-1.75+i*.5;c=pick([0xe8e8e4,0xe8e8e4,0xc8d4e4,0xe4d8c0]);m=mat(c,.8,sheen=.2,bump=.05);s=rr(0,9);tube([(x-.19,.52,2.02),(x-.10,.52,2.07),(x,.52,2.12),(x,.52,2.18),(x+.02,.52,2.22)],.004,mat(0x8a8a86,.3,1),6);tube([(x+.19,.52,2.02),(x+.10,.52,2.07),(x,.52,2.12)],.004,mat(0x8a8a86,.3,1),6)
        for q in(-1,1):sheet(lambda u,v,q=q:(x+(u-.5)*2*(.20+.02*v),.52+q*(.045*(1-abs(2*u-1)**3)+.012*sin(u*17+s+v*2)*v),2.07-.05*abs(2*u-1)-v*.62),30,10,m)
        for q in(-1,1):tube([(x+q*.19,.52,2.0),(x+q*.25,.52,1.78),(x+q*.255,.51,1.52)],.045,m,12)
        for q in(-1,1):add(mesh([(x,.468,2.08),(x+q*.07,.470,2.09),(x+q*.055,.462,2.01)],[(0,1,2)]),m)
        [lathe([(0,0),(.005,0)],mat(0xd8d4c8,.3),(x,.470-.006,1.98-k*.09),10,(pi/2,0,0)) for k in range(5)]
    box(0,.36,-.02,4.1,.62,.40,mat(0xd8dcd4,.35,coat=.3),.01);wh=mat(0xf0f0ec,.85)
    for i in range(6):
        x=-1.7+i*.36
        for k in range(pick([4,6,7])):box(x,.40,.385+k*.028,.28,.24,.026,wh,.011,rr(-.03,.03))
    ir=mat(0x2a2c30,.3,.9);V=[(-.11,-.055),(-.11,.055),(.03,.055),(.13,0),(.03,-.055)];P=[(a,b,z) for z in(0,.045) for a,b in V];add(mesh(P,[(0,1,2,3,4),(9,8,7,6,5)]+[(i,(i+1)%5,(i+1)%5+5,i+5)[::-1] for i in range(5)]),ir,(.85,.30,.385),(0,0,.5),smooth=False);tube([(.77,.26,.43),(.79,.27,.50),(.89,.33,.50),(.92,.35,.43)],.012,wood(0x3a1c0e),10)
    sign(1.4,.22,.38,.5,.24,['SHIRTS 12¢','COLLARS 4¢'],fg='#1d2f5a');fern(-1.95,.35,.40,.25);lights(4,2.42,.3,15)
def clockface(x,y,z,r,t=10.15,rot=(0,0,0),col=0xf0e6cc):
    from PIL import Image
    def dr(d,W,H,i):
        for k in range(12):a=k/12*TAU;d.line([(W/2+sin(a)*W*.36,H/2-cos(a)*W*.36),(W/2+sin(a)*W*.44,H/2-cos(a)*W*.44)],fill='#14110e',width=W//40+2*(k%3==0))
        for a,l,w in((t/12*TAU,.24,W//24),((t%1)*TAU,.36,W//34)):d.line([(W/2,H/2),(W/2+sin(a)*W*l,H/2-cos(a)*W*l)],fill='#14110e',width=w)
    m=card([''],r*2,r*2,bg='#f0e6cc',draw=dr,px=1600 if r<.1 else 800);n=40;V=[(0,0,0)]+[(cos(k/n*TAU)*r,0,sin(k/n*TAU)*r) for k in range(n)];o=add(mesh(V,[(0,k+1,(k+1)%n+1) for k in range(n)],[(.5+v[0]/r/2,.5+v[2]/r/2) for v in V]),m,(x,y,z),rot);return o
def pawn():
    room(1.2,0x4a4450);g=mat(0xc8983e,.15,1);v=mat(0x3a1420,.9,sheen=.8);sp=wood(0x9a5a1c,'z',.16,1)
    def guitar(x,z,c=0xb06a20,rot=0):
        n=60;pr=lambda a:.155+.035*cos(2*a)+.028*cos(a)*-1-.03*exp_(a);import math as q
        exp_=lambda a:0
        def w(a):s=sin(a);return (.19 if s<0 else .145)*(1-.0)
        V=[];sh=[]
        for k in range(n):a=k/n*TAU;zz=sin(a)*.24;xx=cos(a)*(.175-.045*sin(a)-.050*q.exp(-((zz-.04)/.055)**2));sh.append((xx,zz))
        for y in(-.045,.045):V+=[(p,y,h) for p,h in sh]
        o=[add(mesh(V,[tuple(range(n))]+[tuple(range(2*n-1,n-1,-1))]),wood(c,'z',.14,1),(x,.84,z),(0,rot,0),smooth=False),add(mesh(V,[(k,(k+1)%n,(k+1)%n+n,k+n)[::-1] for k in range(n)]),wood(0x3a1408,'x',.14,1),(x,.84,z),(0,rot,0))]
        T=Matrix.Translation((x,.84,z))@Matrix.Rotation(rot,4,'Y');f=lambda *p:tuple(T@Vector(p));lathe([(0,0),(.045,0)],mat(0x080504,.9),f(0,-.0465,.03),30,(pi/2,0,0));lathe([(.045,0),(.056,0)],mat(0xd8c8a0,.4),f(0,-.0463,.03),30,(pi/2,0,0));box(*f(0,-.055,.03),.05,.018,.52,wood(0x1a0c06,'z',.2,.8),.004).rotation_euler=(0,rot,0);box(*f(0,-.05,.55),.066,.016,.13,sp,.006).rotation_euler=(0,rot,0);box(*f(0,-.052,-.10),.10,.012,.016,mat(0x14090 if 0 else 0x140a06,.4),.003).rotation_euler=(0,rot,0)
        for k in range(6):s=(k-2.5)*.0075;tube([f(s,-.067,-.09),f(s,-.067,.56)],.0006,mat(0xd8d8d0,.2,1),4)
        for k in range(12):box(*f(0,-.0655,.09+.035*k),.05,.002,.002,mat(0xd8d8d0,.2,1),0)
    guitar(-1.55,1.12);guitar(-1.05,1.08,0x5a1c0a,.05)
    # A tenor on the wall, a trumpet on velvet.
    P=[(.62,.84,1.80),(.60,.83,1.72),(.66,.83,1.66),(.70,.84,1.40),(.72,.84,1.10),(.76,.84,.96),(.85,.83,.92),(.93,.82,.98),(.96,.80,1.12),(.97,.76,1.24)];Q=[Vector(p) for p in P];S=[]
    for i in range(len(Q)-1):S+=[Q[i].lerp(Q[i+1],k/4) for k in range(4)]
    tube(S+[Q[-1]],lambda t:.010+.028*t+.075*max(0,t-.82)/.18*(t>.82)*max(0,t-.82)/.18,g,20);[lathe([(0,0),(.018,0),(.018,.006),(0,.008)],g,(.69+.008*k,.80,1.56-.055*k),16,(pi/2,0,0)) for k in range(10)];[tube([(.74+.006*k,.80,1.5-.12*k),(.76+.006*k,.80,1.44-.12*k)],.003,g,6) for k in range(4)]
    tube([(1.18,.42,.50),(1.55,.42,.50),(1.62,.42,.47),(1.62,.42,.42),(1.55,.42,.40),(1.32,.42,.40),(1.28,.42,.43),(1.28,.42,.47),(1.34,.42,.485),(1.72,.40,.49),(1.86,.38,.49)],lambda t:.007+.055*max(0,(t-.82)/.18)**2.2,g,20);[lathe([(.011,0),(.011,.10),(.005,.10),(.005,.125),(.012,.127),(0,.13)],g,(1.40+k*.032,.42,.40),14) for k in range(3)]
    for i in range(6):
        x=-.55+i*.21 if i<4 else 1.35+(i-4)*.32;z=1.9-.14*(i%3);r=.055+.02*(i%2);clockface(x,.60,z,r,1.7+i*1.93);tube([(x+cos(a/28*TAU)*r*1.03,.60,z+sin(a/28*TAU)*r*1.03) for a in range(28)],.006,g,8,closed=True);lathe([(0,.0),(r*1.02,0)],g,(x,.606,z),28,(pi/2,0,0));tube([(x,.6,z+r),(x,.6,2.5)],.0015,g,4)
    for x,z in((-.14,2.28),(.0,2.12),(.14,2.28)):blob(.075,.075,.075,g,(x,.30,z),n=30);tube([(x,.3,z+.07),(0,.3,2.5)],.004,g,5)
    shelf(1.06,1.62,1.5,.22,wood(0x3a2014),1.25);shelf(1.06,1.30,1.7,.22,wood(0x3a2014),.0)
    for i,x in enumerate((.68,1.0,1.36,1.74)):
        if i%2:box(x,1.04,1.62,.24,.16,.17,wood([0x6a3a1a,0x3a1c0e][i//2],'x',.2,.8),.02);lathe([(0,0),(.055,0)],mat(0xb89a5a,.95,bump=.8,grain=120),(x-.05,.958,1.705),24,(pi/2,0,0));lathe([(0,0),(.018,.004)],mat(0xffc060,.4,emit=3),(x+.06,.956,1.72),16,(pi/2,0,0))
        else:lathe([(0,0),(.07,0),(.075,.02),(.03,.05),(.025,.12),(.08,.16),(.09,.24),(.07,.26)],mat(0xc0c0bc,.12,1),(x,1.04,1.62),30);[tube([(x+s*.08,1.04,1.82),(x+s*.13,1.04,1.86),(x+s*.12,1.04,1.78),(x+s*.06,1.04,1.76)],.006,mat(0xc0c0bc,.12,1),8) for s in(-1,1)]
    for i in range(7):x=-.74+i*.25;[lathe([(0,0),(.045,0),(.012,.02),(.010,.10),(.03,.12),(.03,.13)],g,(x,1.04,1.30),20),blob(.05,.05,.075,mat([0x2a4a6a,0x7a1a20,0xe0d8c8,0x24502e][i%4],.2,coat=1),(x,1.04,1.375))][i%2:i%2+1]
    for i in range(5):
        def dr(d,W,H,im,i=i):d.rectangle([0,H*.55,W,H],fill=['#3a4a2a','#24406a','#5a3a1c','#6a2a1c','#2a2a34'][i]);d.ellipse([W*(.2+.1*i),H*.18,W*(.36+.1*i),H*.18+W*.16],fill='#e8c878');d.polygon([(W*.5,H*.35),(W*.8,H*.62),(W*.25,H*.62)],fill=['#5a6a4a','#4a5a7a','#7a5a3a','#8a4a3a','#4a4a5a'][i])
        w,h=[(.34,.26),(.22,.28),(.30,.24),(.24,.30),(.36,.26)][i];X=[-1.72,-.72,.12,-.28,1.68][i];Zz=[1.72,1.78,1.76,2.06,1.98][i];quad(X,1.17,Zz,w,h,card([''],w,h,bg='#b8a888',draw=dr));tube([(X-w/2,1.16,Zz),(X+w/2,1.16,Zz),(X+w/2,1.16,Zz+h),(X-w/2,1.16,Zz+h)],.018,g,6,closed=True)
    guitar(-.62,1.02,0xc89040,-.04)
    # The shelf, and what somebody left on the edge of it.
    shelf(.72,.62,1.6,.36,wood(0x3a2014),.10);r=.15;import math as q
    def melt(u,v):
        a=v*TAU;p=u*r*1.0;xx=p*cos(a)*1.05;yy=p*sin(a)*.9;d=yy+.02
        return (xx,.56+yy if yy>-.02 else .54-.0-.018*min(1,-d*30),.634+(.0 if yy>-.02 else -(-d)*1.5-.03*(1-cos(xx*9))))
    from PIL import Image
    def dr(d,W,H,i):
        for k in range(12):a=k/12*TAU;d.line([(W/2+sin(a)*W*.34,H/2-cos(a)*W*.34),(W/2+sin(a)*W*.42,H/2-cos(a)*W*.42)],fill='#14110e',width=W//45)
        d.line([(W/2,H/2),(W*.68,H*.62)],fill='#14110e',width=W//30);d.line([(W/2,H/2),(W*.44,H*.16)],fill='#14110e',width=W//45)
    o=sheet(melt,12,48,card([''],.3,.3,bg='#a8c0c8',draw=dr,px=1500),(-.35,0,0));uv=o.data.uv_layers[0].data;
    for l in uv:u,vv=l.uv;l.uv=(.5+u*.47*cos(vv*TAU),.5+u*.47*sin(vv*TAU))
    tube([tuple(Vector(melt(1.02,k/48))+Vector((-.35,0,.0))) for k in range(48)],.008,g,8,closed=True)
    box(0,.36,-.02,4.1,.60,.36,v,.03)
    for i in range(26):x=rr(-1.85,1.0);y=rr(.12,.50);c=pick([0xe8e8f0,0xb01020,0x1a40b0,0x109040]);lathe([(.008,0),(.010,.002),(.010,.006),(.008,.008)],g,(x,y,.345),18);blob(.0045,.0045,.005,mat(c,.0,glass=.8,emit=.2),(x,y-.010,.352),n=8)
    for k in range(3):tube([(-.4+.3*k+.10*cos(a),.28+.07*sin(a),.346) for a in [j/40*TAU for j in range(40)]],.005,mat([0xf0ece0,0xc8983e,0xf0ece0][k],.2,coat=1),6,closed=True)
    box(-1.75,.34,.34,.18,.14,.12,mat(0x1a1a1c,.4,bump=.2,grain=60),.012);lathe([(.034,0),(.034,.05),(.028,.05)],mat(0xb8b8b4,.2,1),(-1.75,.27,.40),24,(pi/2,0,0));lathe([(0,0),(.026,.003)],mat(0x101828,.02,coat=1),(-1.75,.225,.40),24,(pi/2,0,0))
    sign(.55,.10,.34,.32,.14,['NO QUESTIONS'],fg='#14110e');lights(4,2.4,.35,14);panel(0,.1,2.3,3.4,.2,26,rot=(.6,0,0))
def flower(x,y,z,k,c,s=1,tilt=None):
    a=rr(0,TAU);t=rr(.1,.7) if tilt is None else tilt;n=Matrix.Rotation(a,3,'Z')@Matrix.Rotation(t,3,'X');E=lambda p:tuple(Vector((x,y,z))+n@(Vector(p)*s))
    def petal(ang,l,w,up,m,r0=.0):
        q=[(r0,0,0),(r0+l*.35,-w,up*.5),(r0+l*.75,-w*.8,up),(r0+l,0,up*.9),(r0+l*.75,w*.8,up),(r0+l*.35,w,up*.5),(r0+l*.5,0,up*.55-.004)];M=Matrix.Rotation(ang,3,'Z');add(mesh([E(M@Vector(p)) for p in q],[(0,1,6),(1,2,6),(2,3,6),(3,4,6),(4,5,6),(5,0,6)]),m)
    if k==0: # sunflower
        for r,q in((0,.05),(1,.02)):[petal((i+r*.5)/18*TAU+rr(-.05,.05),.075+rr(0,.02),.013,q,mat(pick([0xe8a010,0xf0b41c,0xd88a0a]),.6,sub=.3),.042) for i in range(18)]
        for i in range(70):f=i*2.39996;r=.047*(i/70)**.5;blob(.0042*s,.0042*s,.005*s,mat(0x3a1c08 if i>24 else 0x6a4a14,.8),E((r*cos(f),r*sin(f),.010-.12*r*r/.05)),n=6)
    elif k==1: # rose
        for i in range(17):f=i*2.39996;q=i/17;petal(f,.018+.022*q,.012+.012*q,.034*(1-q*.72),mat(c,.55,sub=.25,sheen=.3),.002+.004*q)
    elif k==2: # poinsettia
        [petal(i/9*TAU,.075+.02*(i%2),.017,.012+.012*(i%2),mat(c,.5,sub=.2,vary=.1),.004) for i in range(9)];[blob(.004*s,.004*s,.005*s,mat(0xd8b020,.6),E((rr(-.01,.01),rr(-.01,.01),.01)),n=6) for _ in range(6)]
    else: # daisy
        [petal(i/16*TAU,.040,.0055,.004,mat(c,.6,sub=.3),.010) for i in range(16)];blob(.012*s,.012*s,.006*s,mat(0xe0a818,.8,bump=.5,grain=200),E((0,0,.003)),n=12)
def stem(x,y,z,X,Y,Zz,leaves=2,r=.003):
    g=mat(0x2a5220,.5,vary=.25,sub=.1);P=[Vector((x,y,z)).lerp(Vector((X,Y,Zz)),t)+Vector((0,0,.03*sin(pi*t))) for t in(0,.33,.66,1)];tube(P,r,g,6)
    for _ in range(leaves):
        t=rr(.35,.85);p=Vector((x,y,z)).lerp(Vector((X,Y,Zz)),t);a=rr(0,TAU);l=rr(.05,.10);d=Vector((cos(a),sin(a),.3));q=Vector((-sin(a),cos(a),0))*l*.28;add(mesh([p,p+d*l*.5+q,p+d*l,p+d*l*.5-q,p+d*l*.5+Vector((0,0,-.006))],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)]),g)
def florist():
    room(1.3,0x5a6a54);w=wood(0x7a6a52,'x',.7,0);box(0,.96,-.02,4.1,.46,.62,w,.01);box(0,.36,-.02,4.1,.76,.06,mat(0x6a6a64,.3,coat=.6),.01)
    def pot(x,y,z,r,h,c,m=None,lab=None):
        lathe([(0,0),(r*.78,0),(r,h*.94),(r*1.04,h*.95),(r*1.04,h),(r*.95,h),(r*.9,h*.8),(0,h*.8)],m or mat(c,.35,.7,bump=.12,grain=7),(x,y,z),36)
        if lab:sheet(lambda u,v:(x+sin((u-.5)*1.3)*r*(.88+.10*v)*1.02,y-cos((u-.5)*1.3)*r*(.88+.10*v)*1.02,z+h*(.35+.35*v)),12,1,card([(lab,'yellowtail','#24406a')],.2,.09,bg='#e8c84a'))
    def bunch(x,y,z,k,cols,n,sp,h,s=1,lv=2):
        for i in range(n):a=i*2.4;q=sp*(i/n)**.5;X=x+cos(a)*q*1.25;Y=y+sin(a)*q*.7-.02;Zz=z+h*(1.12-.55*(q/sp)**2)+rr(-.02,.02);stem(x+cos(a)*.02,y,z,X,Y,Zz,lv);flower(X,Y,Zz,k,pick(cols),s,.25+.9*q/sp*0+rr(.5,1.15) if k==0 else None)
    # In a yellow pot, from somebody down in the south of France.
    ye=mat(0xd8b050,.4,coat=.6);pot(0,.42,.04,.15,.26,0,ye,'Vincent');R.seed(88)
    for i,(X,Y,Zz,t) in enumerate(((0,.28,.86,1.2),(-.20,.30,.76,1.1),(.21,.30,.79,1.1),(-.11,.34,1.02,1.2),(.12,.34,1.05,1.1),(-.33,.36,.92,1.2),(.33,.38,.95,1.1),(0,.40,1.18,1.2),(-.24,.42,1.14,1.1),(.25,.42,1.16,1.2),(-.05,.26,.66,1.2),(.38,.34,.70,1.2),(-.40,.34,.68,1.2),(.15,.24,.62,1.3))):
        stem(X*.2,.42,.26,X,Y+.06,Zz-.04,2,.006);b=len(bpy.data.objects);
        x_,y_,z_=X,Y,Zz;a=0
        import kit;old=kit.rr;seq=iter([rr(-.35,.35)]);
        def rr2(p,q,o=old,s=[1]):
            if s[0]:s[0]=0;return next(seq)
            return o(p,q)
        globals()['rr']=rr2;flower(x_,y_,z_,0,0,1.25,t);globals()['rr']=old
    for x,c,cs in((-1.55,0x8a8a88,[0x9a0c18,0xb01420]),(-1.02,0x7a4a34,[0xf0e4dc,0xe8b0a8]),(1.0,0x8a8a88,[0xe89a1a,0xd84a14]),(1.55,0x5a6a62,[0xc01838,0xe8d8d0])):pot(x,.40,.04,.12,.25,c);bunch(x,.40,.24,1 if x<0 or x>1.2 else 3,cs,30,.21,.42,1.15 if x<0 or x>1.2 else 1.35)
    tc=mat(0x9a4a2a,.8,bump=.1)
    for i in range(6):
        x=-1.7+i*.68;pot(x,.96,.60,.09,.15,0,tc);
        if i%2==0:
            for k in range(9):a=k*2.4;q=.11*(k/9)**.5;X,Y,Zz=x+cos(a)*q*1.3,.90+sin(a)*q,1.0+.10*(1-k/9);stem(x,.96,.72,X,Y,Zz,3);flower(X,Y,Zz,2,0xb00c14,1.1,rr(.3,.9))
        else:fern(x,.94,.74,.34,22)
    for i in range(5):x=-1.6+i*.8;tube([(x,.75,2.5),(x,.75,2.1)],.002,mat(0x2a2a2a,.5));lathe([(0,0),(.08,.01),(.11,.10),(.105,.10)],mat(0x6a5030,.9,bump=.8,grain=50),(x,.75,2.0),24);fern(x,.75,2.08,.30,20)
    sign(-.52,.10,.04,.30,.15,['ROSES 90¢ DOZ.']);sign(.55,.10,.04,.28,.15,['ORCHIDS $1'],fg='#4a1a5a');lights(4,2.44,.4,17);panel(0,.05,2.3,3.4,.2,40,rot=(.7,0,0))
def lunch():
    room(3.3,0xd8ccb0,h=2.7,fm=mat(0x9a948a,.3,coat=.5));red=mat(0x9a1414,.25,coat=.8);ch=mat(0xd8d8d4,.08,1);w=mat(0xe8e4da,.2,coat=.8)
    box(0,2.25,-.52,4.2,.5,.95,red,.02);box(0,2.2,.43,4.25,.66,.045,w,.015);[tube([(-2.1,1.92-.0,.445-.02*k*0+k*.0),(2.1,1.92,.445)],.012,ch) for k in range(1)];[box(0,1.99,-.40+k*.16,4.2,.012,.02,ch,.003) for k in range(5)]
    for i in range(6):x=-1.75+i*.7;lathe([(.13,-.52),(.13,-.50),(.035,-.46),(.035,.10),(.14,.12)],ch,(x,1.42,0),24);lathe([(.15,.12),(.165,.14),(.165,.18),(.14,.20),(0,.205)],red,(x,1.42,0),30)
    box(0,3.15,.40,4.2,.3,.05,ch,.004);box(0,3.24,-.3,4.2,.1,.75,w,.0)
    for x in(-1.2,.75):lathe([(.16,0),(.16,.02),(.14,.04),(.14,.50),(.10,.58),(.03,.62),(.03,.66),(0,.67)],ch,(x,3.08,.45),36);lathe([(.012,0),(.012,.05)],ch,(x,2.92,.52),10,(pi/2,0,0))
    menu=card([('SOUP 10¢    HAM & EGGS 25¢','oswald','#e8dcc0'),('COFFEE 5¢    PIE 10¢','oswald','#e0c46a'),('CHILI 15¢    MEAT LOAF 30¢','oswald','#e8dcc0'),('NO CREDIT UNTIL 1945','oswald','#d86a4a')],1.5,.62,bg='#14201a',edge='#b98a3e',pad=.14);quad(-.2,3.26,1.35,1.5,.62,menu);clockface(1.25,3.24,1.70,.17,9.35);tube([(1.25+cos(a/30*TAU)*.175,3.23,1.70+sin(a/30*TAU)*.175) for a in range(30)],.012,red,8,closed=True)
    cr=mat(0xc08a44,.6,bump=.4,grain=30,alt=0x8a4a1a)
    for i,x in enumerate((-.95,.35,1.62)):
        lathe([(0,0),(.09,0),(.02,.02),(.02,.09),(.15,.10),(0,.105)],w,(x,2.24,.47),30);lathe([(0,0),(.10,0),(.125,.03),(.12,.036),(0,.045)],cr,(x,2.24,.58),32,flute=.02,k=24);lathe([(.145,0),(.145,.09),(.10,.15),(.03,.175),(.0,.176)],mat(0xe8f0f0,.02,glass=1),(x,2.24,.577),32);blob(.016,.016,.018,ch,(x,2.24,.76),n=12)
    for x,n,yw,e in((-1.40,'harriet',.15,.2),(.0,'abe',-.1,-.25),(.70,'dot',.2,.35)):person(n,(x,1.42,-.69 if n!='harriet' else -.66),pi+yw,{**SIT,'neck':(.05,e,0)},1,.85)
    person('ruth',(-.35,2.78,-.55),.15,{'shR':(-.9,0,.1),'elR':(-1.1,0,0),'shL':(-.3,0,-.1),'elL':(-1.3,0,0),'neck':(.15,-.2,0)},1)
    for x in(-1.42,.0,.72):lathe([(.0,0),(.07,.004),(.075,.012),(.03,.008),(.03,.01),(.036,.05),(.032,.05)],w,(x+.12,2.0,.476),24);lathe([(0,.045),(.031,.045)],mat(0x1a0a04,.1),(x+.12,2.0,.476),20)
    for x in(-.7,1.15):lathe([(0,0),(.03,0),(.032,.10),(.012,.14),(0,.142)],mat(0xa81a12,.3,coat=.6),(x,2.05,.476),16);lathe([(0,0),(.022,0),(.022,.06),(0,.07)],ch,(x+.09,2.05,.476),16)
    for i in range(3):globe(-1.3+i*1.3,2.0,2.36,.15,48,.3)
    sign(1.35,.06,.0,.42,.24,['PIE 10¢'],tilt=0);panel(0,1.0,2.6,3.5,1.5,46,(1,.80,.56))
def barber():
    room(3.0,0xc0ccc4,h=2.7,fm=mat(0x8a8a84,.25,coat=.6));ch=mat(0xd8d8d4,.08,1);w=mat(0xece8e0,.15,coat=1);red=mat(0x7a1414,.35,coat=.5);mir=mat(0xd0d4d0,.02,1);m=wood(0x5a2a14,'x',.25,.7);mz=wood(0x5a2a14,'z',.25,.7)
    box(0,2.86,.10,4.2,.30,.05,w,.01);box(0,2.92,-.3,4.2,.14,.42,m,.01)
    for x in(-1.3,0,1.3):
        box(x,2.96,.42,.92,.02,1.2,mir,0);[box(x+s*.50,2.94,.36,.08,.07,1.34,mz,.012) for s in(-1,1)];box(x,2.94,1.64,1.12,.09,.14,m,.02);globe(x,2.75,2.05,.10,26,.6);row(2.82,.15,x-.42,x+.42,.085,[0x1a5a8a,0x2a8a4a,0xc8a030,0xb82a1a,0xd8dcd4],(.14,.21))
    for x in(-1.3,0,1.3):
        lathe([(.0,-.5),(.28,-.5),(.29,-.46),(.14,-.42),(.09,-.38),(.09,-.12),(.0,-.12)],w,(x,1.75,0),36);box(x,1.72,-.10,.50,.50,.12,red,.04);b=box(x,1.98,.02,.46,.10,.62,red,.04);b.rotation_euler=(-.22,0,0);h=box(x,2.13,.66,.24,.08,.16,red,.03)
        for s in(-1,1):box(x+s*.29,1.72,.16,.07,.46,.05,w,.02);tube([(x+s*.29,1.55,-.05),(x+s*.29,1.55,.16)],.018,ch);tube([(x+s*.29,1.9,-.05),(x+s*.29,1.9,.16)],.018,ch)
        box(x,1.30,-.40,.36,.18,.03,ch,.008);tube([(x-.12,1.5,-.12),(x-.12,1.32,-.38)],.012,ch);tube([(x+.12,1.5,-.12),(x+.12,1.32,-.38)],.012,ch)
    person('marcus',(0,1.70,-.52),0,{**SIT,'shR':(-.45,0,.1),'shL':(-.45,0,-.1),'elR':(-.9,0,0),'elL':(-.9,0,0),'spine':(0,0,0),'neck':(0,.1,0)},1);lathe([(.075,.0),(.09,-.02),(.20,-.07),(.27,-.16),(.30,-.34),(.34,-.58),(.36,-.72)],mat(0xeceae4,.8,sheen=.2),(0,1.68,.93),90,flute=.035,k=13,sq=.8)
    person('ferrante',(.62,1.98,-.55),pi/2+.35,{'shR':(-1.25,0,.1),'elR':(-.9,0,0),'shL':(-1.1,0,-.2),'elL':(-1.0,0,0),'neck':(.2,0,0)},1)
    for s,x in((1,-1.86),):
        def dr(d,W,H,i):
            for k in range(-4,14):
                for q,c in((0,'#b01a14'),(1,'#1d3a8a')):y=(k*2+q)*H*.09;d.polygon([(0,y),(W,y-H*.14),(W,y-H*.14+H*.045),(0,y+H*.045)],fill=c)
        c=card([''],.3,.7,bg='#f0ece0',draw=dr,emit=.5);sheet(lambda u,v:(x+cos(u*TAU)*.07,.28+sin(u*TAU)*.07,.9+v*.62),30,1,c);[lathe([(.0,0),(.085,0),(.09,.05),(.06,.09),(.0,.10)],ch,(x,.28,z),24) for z in(.82,1.50)]
    sign(1.45,.06,.0,.5,.30,['SHAVE 20¢','HAIRCUT 40¢'],tilt=0,fg='#1d2f5a');panel(0,1.3,2.62,3.5,1.6,50,(1,.84,.62))
def paints():
    room(1.25,0x8a8478);w=wood(0x6a4a2c);P=[0xc01a14,0x1a3aa0,0xe8b80c,0xe8e4d8,0x14110e,0x1a6a3a,0xd86a14,0x4a1a5a,0x7a4a1c,0x2a8ab0]
    for z in(1.14,1.52,1.90):shelf(.96,z,4.0,.24,w)
    x=-1.9
    while x<1.9:c=pick(P);jar(x,.95,1.52,.05,.15,c,0x1a1816);x+=.118
    x=-1.92
    while x<1.92:
        c=pick(P);l=rr(.13,.17);lathe([(.0165,0),(.0165,l*.72),(.006,l*.80),(.006,l*.88)],mat(0xc8c8c4,.3,.9,bump=.2,grain=30),(x,.93,1.14),12);lathe([(.0172,l*.22),(.0172,l*.60)],mat(c,.5),(x,.93,1.14),12);lathe([(.008,l*.86),(.008,l),(0,l)],mat(0x14110e,.5),(x,.93,1.14),10);x+=.041
    for i in range(16):
        x=-1.85+i*.246;c=[0xb8291e,0xe0b010,0x1d3a9a,0xe8e4d8][i%4]
        for k in range(pick([1,2,3])):lathe([(.040,0),(.082,0),(.083,.004),(.083,.040),(.082,.044),(.040,.044)],mat(c,.35,coat=.3),(x,.95,1.905+k*.046),36);lathe([(.038,-.001),(.041,-.001),(.041,.045),(.038,.045)],mat(0xb89a6a,.9),(x,.95,1.905+k*.046),24)
    box(0,.42,-.02,4.1,.74,.14,mat(0xb8a888,.8,bump=.2,grain=40),.02)
    for x in(-1.65,-1.30,1.5):
        lathe([(0,0),(.06,0),(.068,.16),(.064,.16),(.056,.02)],mat(pick([0xe8e0d0,0x8a5a34,0x2a4a5a]),.3,coat=.6),(x,.42,.12),28)
        for k in range(11):a=rr(0,TAU);t=rr(.05,.32);h=rr(.24,.34);d=Vector((cos(a)*t,sin(a)*t*.6,1)).normalized();b=Vector((x+rr(-.03,.03),.42+rr(-.02,.02),.16));tube([b,b+d*h*.55,b+d*h],.0042,wood(pick([0xa8622a,0x5a1a10,0xd0a050]),'z',.3,.7),7);tube([b+d*h,b+d*(h+.03)],.0052,mat(0xc8b070,.25,1),7);e=b+d*(h+.03);tube([e,e+d*.02,e+d*.045],lambda t:.0055*(1-t*.9),mat(pick([0x5a3014,0xd8c8a0,0x14100c]),.8),8)
    # Half of a grid somebody is thinking about, in tape.
    def dr(d,W,H,i):
        import random as q;r=q.Random(3);Y,B,Rr,G='#e8b810','#1d3aa0','#c0201a','#c8c8c4';xs=[.12,.30,.47,.62,.84];ys=[.10,.26,.44,.58,.72,.90]
        for a in xs:d.rectangle([W*(a-.018),0,W*(a+.018),H],fill=Y)
        for a in ys[:4]:d.rectangle([0,H*(a-.018),W,H*(a+.018)],fill=Y)
        for a in xs:
            for k in range(22):
                if r.random()<.34:y=k/22;d.rectangle([W*(a-.018),H*y,W*(a+.018),H*(y+.036)],fill=r.choice([B,Rr,G]))
        for a in ys[:4]:
            for k in range(22):
                if r.random()<.34:y=k/22;d.rectangle([W*y,H*(a-.018),W*(y+.036),H*(a+.018)],fill=r.choice([B,Rr,G]))
        d.rectangle([W*.34,H*.30,W*.43,H*.40],fill=B);d.rectangle([W*.66,H*.48,W*.80,H*.54],fill=Rr)
    cv=card([''],.62,.62,bg='#ece8dc',draw=dr,px=1200);o=box(.28,.52,.26,.62,.025,.62,mat(0xe8e2d2,.8),.003,0,-.16);q=sheet(lambda u,v:((u-.5)*.62,-.0135,v*.62),1,1,cv,(.28,.52,.26),(-.16,0,0));ez=wood(0x9a7040,'z',.6,0);tube([(-.02,.50,.12),(.20,.66,1.08)],.012,ez,6);tube([(.58,.50,.12),(.36,.66,1.08)],.012,ez,6);tube([(.28,.90,.12),(.28,.66,1.08)],.012,ez,6);box(.28,.485,.235,.70,.06,.022,ez,.003)
    pl=wood(0x9a5a28,'x',.3,.6);n=40;V=[(cos(k/n*TAU)*.19*(1+.12*cos(k/n*TAU*2+1)),sin(k/n*TAU)*.13,z) for z in(0,.008) for k in range(n)];add(mesh(V,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(k,(k+1)%n,(k+1)%n+n,k+n) for k in range(n)]),pl,(-.62,.36,.18),(.5,0,.3),smooth=False)
    for k in range(9):a=.4+k*.45;blob(.022,.017,.008,mat(P[k],.2,coat=1),(-.62+cos(a)*.13,.36+sin(a)*.075,.195+sin(a)*.041),(.5,0,0),rough=.35,f=9,n=16)
    lathe([(0,0),(.012,0),(.014,.07),(.02,.09)],mat(0xe8c89a,.5,sub=.2),(1.06,.40,.12),16);[tube([(1.06,.40,.21),(1.06+.0,.40,.36)],.014,mat(0xd8a870,.6),12)];blob(.024,.022,.030,mat(0xd8a870,.6),(1.06,.40,.41));[tube([(1.06,.40,.33),(1.06+s*.05,.38,.27),(1.06+s*.03,.35,.21)],.006,mat(0xd8a870,.6),8) for s in(-1,1)]
    for i in range(6):lathe([(0,0),(.045,0),(.045,.78),(.03,.785),(0,.78)],mat([0xe0d4b8,0xd8ccb0,0xc8b890][i%3],.9,bump=.3,grain=60),(1.74+.02*(i%2)-.07*(i//2),.70+.08*(i%2),.12),20,(-.10,.05*(i%3-1),0))
    for i in range(3):
        w,h=.44-.08*i,.56-.08*i;tube([(-1.02-w/2+.02*i,.74-.05*i,.13),(-1.02+w/2+.02*i,.74-.05*i,.13),(-1.02+w/2+.02*i,.80-.05*i,.13+h),(-1.02-w/2+.02*i,.80-.05*i,.13+h)],.022,mat([0xb98a3e,0x4a2a14,0xb98a3e][i],.3,.7 if i!=1 else 0),6,closed=True)
    for i in range(7):c=P[i];jar(-.44+i*.085,.20+.02*(i%2),.12,.036,.10,c,0x1a1816)
    sign(-1.05,.10,.12,.34,.15,['BRUSHES 25¢']);sign(1.12,.10,.12,.36,.16,['COLORED TAPE 8¢'],fg='#1d3a9a');lights(4,2.42,.35,16)
def bear(x,y,z,c,s=1,rot=0):
    m=mat(c,.95,bump=1.0,grain=110,sheen=1,vary=.15);dk=mat(0x0c0806,.12,coat=1);T=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4);p=lambda *q:tuple(T@Vector(q))
    for a,b,c_,l in((.085,.075,.10,(0,0,.10)),(.070,.066,.066,(0,-.01,.245)),(.030,.030,.026,(0,-.068,.228)),(.026,.014,.026,(-.052,0,.305)),(.026,.014,.026,(.052,0,.305)),(.034,.034,.070,(-.055,-.07,.035)),(.034,.034,.070,(.055,-.07,.035)),(.026,.026,.065,(-.095,-.03,.135)),(.026,.026,.065,(.095,-.03,.135))):
        leg=l[2]==.035;arm=l[2]==.135;blob(a*s,b*s,c_*s,m,p(*l),(1.35 if leg else .7 if arm else 0,(-.6 if l[0]>0 else .6)*(-1 if arm else 0),rot),rough=.05,f=9,n=22)
    for q in(-1,1):blob(.0075*s,.006*s,.0075*s,dk,p(q*.026,-.068,.262),n=12)
    blob(.010*s,.007*s,.007*s,dk,p(0,-.098,.236),n=12);[sheet(lambda u,v,q=q:p(q*(.006+.045*u),-.074-.006*sin(pi*u),.170+(v-.5)*(.008+.05*u)),6,4,mat(0xa81a1a,.4,sheen=.3)) for q in(-1,1)]
def toys():
    room(1.2,0x4a5a7a);star=mat(0xf0e0a0,.5,emit=.6)
    for _ in range(34):lathe([(0,0),(.012,0)],star,(rr(-2,2),1.165,rr(2.0,2.5)),5,(pi/2,0,0))
    w=mat(0x7a1c18,.4,coat=.4);shelf(.82,1.18,4.0,.38,w);shelf(.88,1.72,4.0,.28,w)
    def loco(x,y,z,c,k):
        m=mat(c,.25,coat=.9);b=mat(0x14120f,.35,.5);g=mat(0xc8983e,.2,1)
        if k==0:lathe([(0,0),(.036,0),(.036,.15),(.030,.155),(0,.157)],m,(x+.09,y,z+.068),28,(0,-pi/2,0));box(x+.10,y,z+.018,.075,.09,.115,m,.004);box(x+.10,y,z+.133,.095,.105,.008,b,.003);lathe([(.010,0),(.012,.045),(.018,.06),(.016,.062)],b,(x-.05,y,z+.10),16);lathe([(.012,0),(.014,.015),(0,.024)],g,(x,y,z+.103),16);box(x-.09,y,z+.012,.03,.07,.03,mat(0xb01a14,.4),.004);box(x+.01,y,z+.014,.24,.07,.014,b,.002);blob(.012,.012,.012,mat(0xffe0a0,.3,emit=8),(x-.07,y,z+.095),n=12)
        else:box(x,y,z+.022,.19,.085,.075,m,.004);box(x,y,z+.097,.20,.095,.008,b,.004);[box(x-.065+q*.044,y-.0435,z+.050,.026,.002,.028,mat(0xffd890,.5,emit=2.5),0) for q in range(4)];box(x,y,z+.012,.21,.06,.012,b,.002)
        for q in(-.065,-.02,.055) if k==0 else(-.06,.06):
            for s in(-1,1):lathe([(0,0),(.017,0),(.017,.007),(0,.009)],mat(0xb01a14,.4),(x+q,y+s*.030,z+.017),18,(pi/2*s*-1,0,0))
    rl=mat(0xb8b8b4,.25,1)
    for z,y,off in((1.18,.74,-.3),(.02,.24,.35)):
        [tube([(-2,y+s*.026,z+.012),(2,y+s*.026,z+.012)],.004,rl,6) for s in(-1,1)];[box(-1.95+i*.075,y,z,.022,.10,.008,wood(0x4a3020,'y',.8,0),.001) for i in range(53)]
        loco(off-.45,y,z+.012,0x1a5a30 if z>1 else 0x9a1814,0);[loco(off-.18+i*.235,y,z+.012,[0x9a1814,0x1d3a8a,0xc89a20][i],1) for i in range(3)]
    for i,(x,c) in enumerate(((-1.55,0xa8662c),(-1.05,0x5a3014),(1.15,0xc89a5a),(1.62,0xa8662c))):bear(x,.58,.10,c,1.35,rr(-.35,.35))
    lathe([(.14,0),(.145,.01),(.145,.02),(.14,.03),(.14,.17),(.145,.18),(.145,.19),(.13,.20),(0,.2)],mat(0x1d3a8a,.3,coat=.6),(-.42,.62,.10),40);lathe([(.13,.196),(0,.202)],mat(0xe8e0cc,.7),(-.42,.62,.101),40);[tube([(-.42+cos(k/8*TAU)*.146,.62+sin(k/8*TAU)*.146,.13),(-.42+cos((k+.5)/8*TAU)*.146,.62+sin((k+.5)/8*TAU)*.146,.27),(-.42+cos((k+1)/8*TAU)*.146,.62+sin((k+1)/8*TAU)*.146,.13)],.003,mat(0xe8c040,.4),5) for k in range(8)];tube([(-.56,.52,.31),(-.30,.66,.32)],.006,wood(0xc89a5a),8)
    for i in range(7):x=.12+(i%4)*.13+(.06 if i>3 else 0);z=.10+(.115 if i>3 else 0);f=card([('ABCDEFGH'[i],'rozha-one',['#b01a14','#1d3a8a','#1a5a30','#c88a10'][i%4])],.1,.1,bg='#e8d4a8',edge=['#b01a14','#1d3a8a','#1a5a30','#c88a10'][i%4],px=1400,pad=.16);box(x,.62,z,.11,.11,.112,wood(0xd8b880),.004,rr(-.3,.3));o=quad(0,-.0562,.006,.10,.10,f);o.parent=None;o.location=(x,.62,z);o.data.transform(Matrix.Translation((0,-.0562,.006)));o.location=(x,.62,z);o.rotation_euler=bpy.data.objects[-2].rotation_euler if 0 else (0,0,0)
    for x,z,r,c in((-1.6,1.72,.09,0xb01a14),(-1.32,1.72,.07,0xe0b018),(-1.12,1.72,.05,0x1d3a8a),(1.0,1.72,.08,0x1a6a3a)):blob(r,r,r,mat(c,.2,coat=1),(x,.86,z+r),n=36);tube([(x+cos(a/30*TAU)*r*1.005,.86+sin(a/30*TAU)*r*1.005,z+r) for a in range(30)],.004,mat(0xf0e8d8,.4),6,closed=True)
    for i in range(5):
        x=.62+i*.30;c=[0xb01a14,0x1a5a30,0x1d3a8a,0xe0b018,0x5a1a5a][i];box(x,.80,1.195,.20,.085,.05,mat(c,.2,coat=1),.02);box(x-.01,.80,1.24,.11,.075,.045,mat(c,.2,coat=1),.02);[lathe([(0,0),(.024,0),(.024,.012),(0,.014)],mat(0x14120f,.5),(x+q,.80+s*.042,1.205),18,(-pi/2*s,0,0)) for q in(-.06,.06) for s in(-1,1)]
    for i in range(4):
        x=-1.75+i*.24;lathe([(.004,0),(.02,.03),(.065,.075),(.07,.09),(.03,.11),(.01,.115),(.008,.16)],mat([0xe0b018,0xb01a14,0x1d3a8a,0x1a6a3a][i],.2,coat=1),(x,.82,1.185),30,(rr(-.2,.2),rr(-.25,.25),0));lathe([(.0665,.077),(.071,.088)],mat(0xf0e8d8,.4),(x,.82,1.185),30)
    for x,s in((-1.32,1),(1.40,1.1)):box(x,.40,.06,.34,.03,.20,mat(0x7a1c18,.3,coat=.6),.01);[lathe([(0,0),(.045*s,0),(.045*s,.012),(0,.014)],mat(0xe0b018,.4),(x+q*.12,.38,.06),20,(pi/2,0,0)) for q in(-1,1)]
    for i in range(3): # dolls
        x=-.55+i*.42;y=.86;z=1.72;c=[0x8a1a3a,0x2a5a8a,0xd8b040][i];lathe([(.10,0),(.085,.08),(.045,.16),(.04,.20),(.05,.24),(.02,.26)],mat(c,.8,sheen=.4),(x,y,z),40,flute=.07,k=10);blob(.042,.040,.046,mat(0xe8c0a0,.35,sub=.2),(x,y,z+.30));blob(.049,.047,.048,mat([0x3a1c0c,0xc89040,0x14100c][i],.6,bump=.8,grain=40,stretch=(6,6,1)),(x,y+.012,z+.312));[blob(.005,.003,.006,mat(0x14100c,.1),(x+s*.016,y-.038,z+.305),n=8) for s in(-1,1)];blob(.007,.003,.003,mat(0xb01a24,.3),(x,y-.040,z+.283),n=8);[tube([(x+s*.045,y,z+.235),(x+s*.09,y-.03,z+.16)],.011,mat(c,.8),10) for s in(-1,1)]
    for i in range(4):x=1.3+i*.17;lathe([(.0,0),(.045,.0),(.045,.02),(.030,.05),(.030,.09),(0,.09)],mat(0xb01a14,.3,coat=.5),(x,.86,1.72),20);lathe([(.03,.09),(.032,.12),(0,.125)],mat(0xe8c0a0,.5),(x,.86,1.72),20);lathe([(.034,.12),(.036,.19),(0,.195)],mat(0x0c0a0a,.7),(x,.86,1.72),20)
    sign(-.75,.10,.0,.34,.15,['TRAINS $3.25']);sign(.95,.10,.0,.32,.15,['BEARS $1.10'],fg='#1d3a8a');lights(5,2.44,.4,14);panel(0,.05,2.3,3.4,.2,30,rot=(.7,0,0))
def butcher():
    room(1.2,0xe0dcd0,rough=.2);ti=bpy.data.materials.new('t');ti.use_nodes=True;t=ti.node_tree;b=t.nodes['Principled BSDF'];k=t.nodes.new('ShaderNodeTexBrick');co=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(pi/2,0,0);t.links.new(co.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],k.inputs[0]);k.offset=.5;k.inputs['Color1'].default_value=(.72,.71,.66,1);k.inputs['Color2'].default_value=(.62,.62,.57,1);k.inputs['Mortar'].default_value=(.22,.21,.19,1);k.inputs['Scale'].default_value=1;k.inputs['Brick Width'].default_value=.15;k.inputs['Row Height'].default_value=.075;k.inputs['Mortar Size'].default_value=.0025;t.links.new(k.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.12;box(0,1.17,-.3,4.2,.03,3,ti,0)
    st=mat(0xc8c8c4,.18,1);rd=mat(0x7a1414,.34,bump=.35,grain=8,alt=0xb84a40,coat=.7,sub=.1);ft=mat(0xe0c8b0,.4,bump=.3,grain=8,alt=0xc88a78,coat=.4,sub=.3);hm=mat(0x8a3a1c,.35,bump=.3,grain=10,alt=0xb86a34,coat=.7);ch=mat(0xe0b898,.4,bump=.5,grain=60,sub=.3,coat=.3)
    for y in(.55,.82):tube([(-2.05,y,2.38),(2.05,y,2.38)],.016,st)
    def hook(x,y,z):tube([(x,y,z),(x+.02,y,z+.03),(x+.015,y,z+.08),(x,y,2.42)],.005,st,8)
    for i in range(4):x=-1.62+i*.46;blob(.13,.10,.30,hm,(x,.82,1.90),(0,rr(-.06,.06),rr(-.4,.4)),rough=.10,f=4,shape=lambda p:(p.x*(1-.55*max(0,p.z)),p.y*(1-.55*max(0,p.z)),p.z));hook(x,.82,2.18);[tube([(x+cos(a/16*TAU)*.115*(1-.4*max(0,q)),.82+sin(a/16*TAU)*.092*(1-.4*max(0,q)),1.90+q*.3) for a in range(16)],.003,mat(0xd8ccb0,.9),4,closed=True) for q in(-.4,-.05,.3)]
    for i in range(3): # ribs and flanks
        x=.45+i*.55;n=26
        def fl(u,v,x=x,s=rr(0,9)):w=.19*(1-.35*v)*(1+.06*sin(v*9+s));return (x+(u-.5)*2*w,.80+.07*cos((u-.5)*3)-.02*sin(v*26+u*2),1.32+.92*v)
        sheet(fl,18,40,ft);sheet(lambda u,v,f=fl:tuple(Vector(f(.14+.72*u,.10+.72*v))+Vector((0,-.022,0))),16,30,rd);[tube([tuple(Vector(fl(.2+.6*q/8,.2+.075*k+.02*sin(q)))+Vector((0,-.034,0))) for q in range(9)],.007,ft,7) for k in range(8)];hook(x,.82,2.20)
    ln=mat(0x9a3a2a,.3,bump=.15,grain=30,alt=0xb86a5a,coat=.8)
    for i in range(3):
        x0=-1.9+i*1.32
        for k in range(9):u=(k+.5)/9;X=x0+1.2*u;Zz=2.30-.42*4*u*(1-u);s=-.42*4*(1-2*u)/1.2;blob(.062,.019,.019,ln,(X,.52,Zz),(0,math.atan(-s)*1,0),n=16)
    box(0,.36,-.02,4.1,.70,.20,mat(0xe8e8e2,.15,coat=.6),.01);ice=mat(0xe8f4f8,.15,glass=.7,bump=.8,grain=40);box(0,.36,.18,3.9,.60,.03,ice,.01)
    pr=mat(0x2a6a1c,.7);wt=mat(0xeceae2,.2,coat=.8)
    for i in range(8):
        x=-1.72+i*.49;box(x,.36,.215,.42,.36,.012,wt,.005);[box(x+s*.21,.36,.215,.012,.36,.03,wt,.003) for s in(-1,1)]
        if i%4==0:
            for q in range(6):X,Y=x-.10+(q%3)*.10,.28+(q//3)*.14;blob(.055,.07,.016,ft,(X,Y,.245),(0,0,rr(-.3,.3)),rough=.08);blob(.045,.052,.017,rd,(X-.002,Y-.004,.248),(0,0,rr(-.3,.3)),rough=.10);tube([(X+.02,Y+.05,.25),(X+.05,Y+.12,.255)],.007,ft,8)
        elif i%4==1:[blob(.075,.10,.055,ch,(x-.10+q*.20,.36,.28),(0,0,rr(-.2,.2)),rough=.08) or [blob(.026,.055,.028,ch,(x-.10+q*.20+s*.06,.28,.30),(.4,0,s*.35),rough=.05) for s in(-1,1)] for q in range(2)]
        elif i%4==2:
            for q in range(90):blob(.006,.05,.006,mat(0xa83a34,.45,alt=0xd8a090,grain=30,coat=.4),(x+rr(-.15,.15),.36+rr(-.11,.11),.235+.05*(1-abs(rr(-1,1)))),(rr(-.4,.4),0,rr(-1.2,1.2)),n=6)
        else:blob(.16,.095,.07,rd,(x,.36,.29),rough=.10,f=4);[tube([(x-.12+q*.06,.36+cos(a/14*TAU)*.092,.29+sin(a/14*TAU)*.07) for a in range(14)],.0025,mat(0xd8ccb0,.9),4,closed=True) for q in range(5)]
        for q in range(8):blob(.013,.013,.013,pr,(x+rr(-.19,.19),.19+rr(-.01,.01),.235),rough=.9,f=20,n=10)
    sign(-.98,.10,.20,.28,.13,['CHOPS 32¢ 7 PTS']);sign(.0,.10,.20,.40,.17,['POINTS 7 RED'],fg='#14110e');sign(1.22,.10,.20,.28,.13,['HAM 38¢ LB']);lights(5,2.46,.3,16);panel(0,.10,2.42,3.4,.3,46,(1,.84,.64),(.6,0,0))
def liquor():
    room(1.15,0x5a3a28);w=wood(0x4a2814,'x',.3,.6)
    for z in(.70,1.10,1.50,1.90):shelf(.90,z,4.0,.26,w);row(.93,z,-1.92,1.92,.105,h=(.26,.35));row(.84,z,-1.86,1.90,.13,h=(.22,.31)) if z<1.2 else 0
    box(0,.36,-.02,4.1,.7,.06,mat(0x24402a,.9,sheen=.7),.01);cr=wood(0xb08a54,'x',.75,0)
    for x,t in((-1.45,'BORDEAUX'),(1.45,'PORTO')):
        box(x,.45,.04,.52,.32,.26,cr,.004);quad(x,.288,.09,.42,.15,card([(t,'rye','#3a1a0c')],.42,.15,bg='#b8945c'));[blob(.10,.014,.014,mat(0xd8b878,.9),(x+rr(-.2,.2),.45+rr(-.1,.1),.31+rr(0,.03)),(rr(-.5,.5),rr(-.5,.5),rr(0,3)),n=8) for _ in range(40)];[again(lathe([(0,0),(.038,0),(.040,.01),(.040,.17),(.030,.21),(.014,.25),(.013,.30)],mat(0x123016,.06,glass=.5,coat=1),(x-.12+q*.24,.42,.34),20,(0,0,0)),(0,-20,0)) for q in range(2)]
    sv=mat(0xd0d0cc,.1,1);lathe([(0,0),(.09,0),(.13,.19),(.14,.20),(.125,.20),(.085,.012)],sv,(0,.38,.04),40);[tube([(s*.13,.38,.20),(s*.17,.38,.19),(s*.165,.38,.13),(s*.125,.38,.14)],.007,sv,8) for s in(-1,1)];[box(rr(-.07,.07),.38+rr(-.07,.07),.18+rr(0,.035),.035,.035,.035,mat(0xf0f8fc,.02,glass=1),.006,rr(0,3),rr(0,3)) for _ in range(26)]
    def champ(x,y,z,rot=(0,0,0),s=1):
        lathe([(0,0),(.043,0),(.045,.01),(.045,.14),(.036,.19),(.018,.235)],mat(0x0e2a14,.05,glass=.4,coat=1),(x,y,z),24,rot,s);lathe([(.0185,.23),(.0165,.30),(.021,.305),(.021,.325),(.015,.335),(0,.337)],mat(0xd0a040,.3,.9,bump=.6,grain=60),(x,y,z),20,rot,s);lathe([(.0458,.04),(.0458,.12)],mat(0xe8dcb8,.6),(x,y,z),24,rot,s);lathe([(.0463,.07),(.0463,.09)],mat(0x7a1512,.5),(x,y,z),24,rot,s)
    champ(.02,.38,.09,(.12,.28,0));[champ(-.75+i*.16,.36,.04) for i in range(3)];[champ(.50+i*.16,.36,.04) for i in range(3)]
    for x in(-.30,.28):[lathe([(0,0),(.032,0),(.005,.008),(.0035,.09),(.03,.12),(.038,.16),(.034,.20)],mat(0xf4f8f8,.0,glass=1),(x+q*.07,.26,.04),28) for q in(0,1)]
    sign(0,.12,.04,.48,.17,['CHAMPAGNE $2.98']);sign(-1.02,.10,.04,.26,.14,['RYE $1.89'],fg='#14110e');[tube([(x,.10,2.5),(x+.1,.14,2.3),(x,.18,2.1)],.004,mat(0xc8983e,.3,1),5) for x in(-1.6,1.6)];lights(5,2.44,.3,14);panel(0,.10,2.42,3.4,.3,34,rot=(.7,0,0))
FRONT={2:16,7:0,14:26,15:20,12:40,6:44,3:46}
ALL=[grocer,bakery,bar,books,hats,drugs,records,closed,deli,shoes,dresses,laundry,pawn,florist,lunch,barber,paints,toys,butcher,liquor]
if __name__=='__main__':
    W=int(os.environ.get('W',1024));H=round(W*(Z1-Z0)/(X1-X0))
    for k in [int(a) for a in sys.argv[1:]] or range(20):
        import time,traceback;t=time.time()
        try:fresh(k*13+5);ALL[k]();FRONT.get(k,60) and panel(0,-.35,2.25,3.8,.5,FRONT.get(k,60),(1,.78,.54),(1.05,0,0));shoot(TMP+'/shop-%02d'%k,X0,X1,Z0,Z1,DIST,EYE,W,H);print(k,ALL[k].__name__,round(time.time()-t),flush=True)
        except Exception:traceback.print_exc()
