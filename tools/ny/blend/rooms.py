# Sixteen homes on New Year's Eve, seen from the street. The front of each
# room is 3.4 by 2.9 metres and stands open; the game cuts the window out.
from kit import *
X0,X1,Z0,Z1,DIST,EYE=-1.7,1.7,0,2.9,2.3,1.45;D=3.6
def wallpaper(a,b,k):
    def dr(d,W,H,i):
        import random;r=random.Random(k)
        if k%3==0:[d.rectangle([W*j/8,0,W*(j+.5)/8,H],fill=b) for j in range(8)]
        elif k%3==1:
            for x in range(6):
                for y in range(6):
                    cx,cy=W*(x+.5+(y%2)*.5)/6%W,H*(y+.5)/6
                    for q in range(5):t=q/5*TAU;d.ellipse([cx+cos(t)*W*.03-W*.02,cy+sin(t)*W*.03-W*.02,cx+cos(t)*W*.03+W*.02,cy+sin(t)*W*.03+W*.02],fill=b)
        else:
            for x in range(9):
                for y in range(9):d.polygon([(W*(x+.5)/9,H*(y+.1)/9),(W*(x+.8)/9,H*(y+.5)/9),(W*(x+.5)/9,H*(y+.9)/9),(W*(x+.2)/9,H*(y+.5)/9)],outline=b)
    m=card([''],.6,.6,bg=a,draw=dr,rough=.9);t=m.node_tree;i=[n for n in t.nodes if n.type=='TEX_IMAGE'][0];u=t.nodes.new('ShaderNodeUVMap');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(5,4,1);t.links.new(u.outputs[0],mp.inputs[0]);t.links.new(mp.outputs[0],i.inputs[0]);return m
def shell(paper,floor=0x5a3a22,ceil=0xd8d0be,trim=0xd8d0be,door=None,rug=None):
    sheet(lambda u,v:(1.7-3.4*u,D,2.9*v),1,1,paper);sheet(lambda u,v:(-1.7,D*(1-u)*-1+D,2.9*v),1,1,paper);sheet(lambda u,v:(1.7,D*u,2.9*v),1,1,paper);box(0,D/2,-.05,3.4,D,.05,wood(floor,'y',.35,.3),0);box(0,D/2,2.9,3.4,D,.05,mat(ceil,.9,bump=.1,grain=3),0);t=mat(trim,.45)
    box(0,D-.015,0,3.4,.03,.16,t,.005);[box(s*1.685,D/2,0,.03,D,.16,t,.005) for s in(-1,1)];box(0,D-.03,2.78,3.4,.06,.12,t,.02);[box(s*1.67,D/2,2.78,.06,D,.12,t,.02) for s in(-1,1)]
    lathe([(0,.0),(.16,0),(.20,.03),(.10,.05),(.0,.05)],t,(0,1.7,2.85),36)
    if door is not None:
        x=door;box(x,D-.03,0,.98,.06,2.18,t,.01);dm=mat(0x5a3a24,.4,coat=.3);box(x,D-.055,.02,.80,.05,2.06,dm,.004);[box(x+a*.19,D-.085,z,.28,.02,h,dm,.008) for a in(-1,1) for z,h in((.2,.7),(1.1,.8))];blob(.03,.03,.03,mat(0xb98a3e,.2,1),(x+.33,D-.11,1.0),n=14)
    if rug:lathe([(0,0),(1.0,0),(1.0,.012),(0,.013)],mat(rug,.95,bump=.4,grain=60,vary=.3,sheen=.4),(0,1.7,0),40,sq=1.2)
def frame(x,z,w,h,k,wall='b',y=1.5):
    def dr(d,W,H,i):
        P=[['#4a5a6a','#c8b890','#3a4a2a'],['#6a3a2a','#d8b070','#2a2018'],['#8a9aa0','#e8e0d0','#4a5a5a'],['#2a3a5a','#e0b040','#14182a'],['#a89878','#5a3a2a','#d8c8a8']][k%5];d.rectangle([0,0,W,H],fill=P[1]);d.rectangle([0,H*.55,W,H],fill=P[2])
        if k%2:d.ellipse([W*.3,H*.15,W*.7,H*.62],fill=P[0]);d.polygon([(W*.2,H),(W*.35,H*.6),(W*.65,H*.6),(W*.8,H)],fill=P[0])
        else:d.polygon([(W*.1,H*.55),(W*.4,H*.2),(W*.7,H*.55)],fill=P[0]);d.rectangle([W*.72,H*.35,W*.80,H*.7],fill=P[0])
    m=card([''],w,h,draw=dr);g=mat(pick([0x8a6a34,0x2a1a10,0x8a6a34]),.35,.5)
    if wall=='b':quad(x,D-.02,z,w,h,m);tube([(x-w/2,D-.02,z),(x+w/2,D-.02,z),(x+w/2,D-.02,z+h),(x-w/2,D-.02,z+h)],.022,g,6,closed=True)
    else:s=wall;sheet(lambda u,v:(s*1.68,y+(u-.5)*w*s*-1,z+v*h),1,1,m);tube([(s*1.68,y-w/2,z),(s*1.68,y+w/2,z),(s*1.68,y+w/2,z+h),(s*1.68,y-w/2,z+h)],.022,g,6,closed=True)
def table(x,y,w,d,h=.74,c=0x5a3018,cloth=None):
    m=wood(c,'x',.3,.6);box(x,y,h-.04,w,d,.04,m,.01);[lathe([(.025,0),(.02,.1),(.035,h*.6),(.03,h-.04)],m,(x+a*(w/2-.07),y+b*(d/2-.07),0),14) for a in(-1,1) for b in(-1,1)]
    if cloth:
        c=mat(cloth,.85,bump=.05);sheet(lambda u,v:(x+(u-.5)*(w+.3)*(1 if abs(u-.5)<.5 else 1),y+(v-.5)*(d+.3),h+.004-max(0,max(abs(u-.5)*(w+.3)-w/2,abs(v-.5)*(d+.3)-d/2))*1.3),28,28,c)
def chair(x,y,r,c=0x4a2814):
    M=Matrix.Translation((x,y,0))@Matrix.Rotation(r,4,'Z');p=lambda *q:tuple(M@Vector(q));m=wood(c,'z',.3,.6);box(*p(0,0,.43),.42,.40,.03,m,.012,r)
    for a in(-1,1):tube([p(a*.18,-.17,0),p(a*.18,-.17,.44)],.017,m,8);tube([p(a*.18,.18,0),p(a*.18,.18,.44),p(a*.17,.24,.95)],.017,m,8)
    for z in(.62,.76,.90):tube([p(-.175,.20+.06*(z-.44)*1.6,z),p(.175,.20+.06*(z-.44)*1.6,z)],.02,m,8)
def armchair(x,y,r,c,pat=None):
    M=Matrix.Translation((x,y,0))@Matrix.Rotation(r,4,'Z');p=lambda *q:tuple(M@Vector(q));m=pat or mat(c,.9,bump=.3,grain=40,sheen=.5,vary=.1);box(*p(0,0,.12),.78,.74,.30,m,.05,r);box(*p(0,-.04,.38),.56,.60,.14,m,.06,r);b=box(*p(0,.32,.30),.76,.20,.72,m,.08,r);[box(*p(s*.35,-.02,.30),.16,.72,.34,m,.07,r) for s in(-1,1)]
def tree(x,y,h=1.7):
    g=mat(0x10240e,.75,vary=.3,grain=20);tube([(x,y,0),(x,y,h)],.025,mat(0x3a2414,.9),8);n=0
    for i in range(520):
        t=rr(.12,1)**.9;a=rr(0,TAU);r=(1-t)*.62*rr(.5,1.0)+.02;z=t*h;d=Vector((cos(a)*r,sin(a)*r,-.10*r-.03));q=Vector((x,y,z));e=q+d;w=.075*(1.1-t);s=Vector((-sin(a),cos(a),0))*w;add(mesh([q,e*.6+q*.4+s,e,e*.6+q*.4-s],[(0,1,2,3)]),g,smooth=False)
    for i in range(46):
        t=rr(.14,.95);a=rr(0,TAU);r=(1-t)*.60+.02;P=(x+cos(a)*r,y+sin(a)*r,t*h-.05-.1*r)
        if i%2:blob(.026,.026,.026,mat(pick([0xb01a14,0xc8983e,0x1d3a8a,0xc8c8d0]),.12,.6,coat=1),P,n=14)
        else:c=pick([0xff5a20,0xffc060,0x3060ff,0x30c050,0xffb050]);blob(.012,.012,.018,mat(c,.4,emit=26),P,n=8)
    blob(.05,.05,.05,mat(0xffe0a0,.3,emit=9),(x,y,h+.04),n=12);[box(x+rr(-.4,.4),y+rr(-.35,.3),0,rr(.12,.3),rr(.12,.22),rr(.08,.2),mat(pick([0xb01a14,0x24502e,0xe0d8c8,0x24406a]),.5),.004,rr(-.4,.4)) for _ in range(6)];lamp(x-.3,y-.6,1.0,5,(1,.6,.35),.3)
def bookcase(x,y,w,h,r=0,back=1):
    m=wood(0x4a2a16,'z',.35,.4);box(x,y,0,w,.28,h,m,.004) if 0 else None
    for s in(-1,1):box(x+s*w/2,y,0,.03,.28,h,m,.003)
    z=.08
    while z<h-.05:
        box(x,y,z-.02,w,.28,.02,m,.002);q=x-w/2+.03
        while q<x+w/2-.06:t=rr(.015,.045);box(q+t/2,y+.02,z,t,.18,rr(.18,.27),mat(pick([0x5a1512,0x1a2a44,0x24402a,0x3a2416,0x8a6a34,0x14110e,0xb8a888]),.6),.002);q+=t+.002
        z+=.33
    box(x,y,h-.02,w+.04,.30,.03,m,.004)
def piano(x,y):
    m=mat(0x1a0c06,.12,coat=1);box(x,y,0,1.45,.32,1.22,m,.012);box(x,y-.24,.60,1.45,.30,.12,m,.015);box(x,y-.27,.72,1.30,.16,.018,mat(0xe8e4d8,.2),.002);[box(x-.62+k*.0365,y-.23,.738,.012,.09,.010,mat(0x080606,.2),.001) for k in range(35) if k%7 not in(2,6)];[box(x+s*.68,y-.30,0,.06,.10,.60,m,.01) for s in(-1,1)];box(x,y-.17,.92,.5,.015,.26,mat(0xe8dcc0,.8),0,0,-.2);lathe([(0,0),(.17,0),(.16,.05),(.03,.07),(.03,.46),(.18,.48),(.18,.53),(0,.54)],mat(0x3a1c10,.4),(x,y-.75,0),24)
def plant(x,y,s=.4):lathe([(0,0),(.09,0),(.12,.2),(.0,.2)],mat(0x8a4a2a,.7),(x,y,0),24);from shops import fern;fern(x,y,.25,s,20)
def kitchen(c):
    w=mat(0xe8e6dc,.18,coat=.8);g=mat(c,.4,coat=.3)
    for i in range(3):box(-1.05+i*.62,D-.18,1.5,.60,.34,.75,g,.01);blob(.015,.015,.015,mat(0xc8c8c4,.2,1),(-.85+i*.62,D-.37,1.6),n=10)
    box(-.45,D-.28,0,1.9,.55,.88,g,.01);box(-.45,D-.29,.88,1.92,.60,.04,w,.01);box(1.15,D-.32,0,.68,.62,1.42,w,.06);box(1.15,D-.65,.95,.58,.02,.42,w,.03)
    lathe([(.0,0),(.09,0),(.10,.12),(.05,.16),(0,.17)],mat(0xc8c8c4,.15,1),(-.9,D-.3,.92),24);[can_(x) for x in(-.4,-.28,-.16)];lathe([(0,0),(.12,0),(.13,.10),(.12,.10)],mat(0x24406a,.3,coat=.8),(-.05,D-.28,.92),24)
def can_(x):lathe([(0,0),(.045,0),(.045,.14),(0,.142)],mat(pick([0xb8291e,0xe0d8c0,0x24502e]),.4),(x,D-.25,.92),18)
def hang(z,p,kind=0):
    if kind==0:globe(0,1.7,z,.14,p,2.86-z)
    elif kind==1:
        lathe([(.21,0),(.10,.13),(.03,.17)],mat(0x1a3a24,.3,coat=.6),(0,1.7,z),30);lathe([(.20,.004),(.09,.125)],mat(0xe8e4d8,.6),(0,1.7,z),30);bulb(0,1.7,z+.05,.03,p*.9);tube([(0,1.7,z+.17),(0,1.7,2.86)],.006,mat(0x1a1a1a,.5),6)
    elif kind==2:
        g=mat(0xb98a3e,.2,1);tube([(0,1.7,z+.1),(0,1.7,2.86)],.008,g,8);blob(.04,.04,.05,g,(0,1.7,z+.08));
        for i in range(5):a=i/5*TAU;P=lambda t:(cos(a)*.26*t,1.7+sin(a)*.26*t,z+.08-.09*sin(pi*t)+.02*t);tube([P(k/8) for k in range(9)],.007,g,7);q=P(1);lathe([(.03,-.0),(.055,.05),(.04,.10)],mat(0xffe0b0,.5,emit=p*.12,name='tulip%g'%p),(q[0],q[1],q[2]),16);lamp(q[0],q[1],q[2]+.13,p*.2,r=.04)
    else:bulb(0,1.7,z,.036,p,drop=2.86-z)
def make(k):
    A=[('#a89878','#8a7858'),('#8a9a86','#74866e'),('#b0806a','#9a6852'),('#a8a498','#8e897c'),('#8a7a92','#74647c'),('#c0a878','#a88e5c'),('#7e92a0','#687c8a'),('#b89a8a','#a08070')][k%8];pa=wallpaper(A[0],A[1],k)
    if k==0:shell(pa,door=1.0,rug=0x6a2a20);armchair(-.95,2.3,.7,0x4a5a3a);table(.2,2.9,.5,.4,.62);shade(.2,2.9,1.05,34);frame(-.6,1.5,.5,.4,0);frame(-1.2,1.6,.3,.4,1);bookcase(-1.0,3.42,1.1,1.5);hang(2.3,34,0)
    elif k==1:shell(pa,rug=0x2a3a4a);tree(.8,2.5,1.9);armchair(-.9,2.6,.5,0x6a3428);shade(-1.35,3.2,1.25,26);lathe([(.02,0),(.02,1.0)],mat(0x3a2a18,.4),(-1.35,3.2,0),10);frame(-.4,1.55,.6,.42,2);frame(0,1.5,.3,.36,3,-1,2.0)
    elif k==2:shell(mat(0xd8d0b0,.7,bump=.1),0x6a6a60,door=None);kitchen(0xc8ccb8);table(0,1.7,.9,.7,.74,0xd8d0c0,0xb84a3a);chair(-.6,1.8,1.4);chair(.6,1.6,-1.6);hang(1.95,46,1);lathe([(0,0),(.09,.01),(.12,.05)],mat(0xe8e4d8,.2),(0,1.7,.75),24)
    elif k==3:shell(pa,door=-1.0);piano(.6,3.38);shade(1.05,3.36,1.45,22,0x2a5a34,.12);frame(.6,1.75,.7,.45,3);person('ada',(.6,2.72,-.32),pi,{**SIT,'shR':(-.9,0,.2),'shL':(-.9,0,-.2),'elR':(-.7,0,0),'elL':(-.7,0,0)},1);hang(2.35,30,2);armchair(-1.0,2.0,1.2,0x5a4a6a)
    elif k==4:shell(pa,rug=0x5a5a30);bookcase(-.75,3.42,1.6,2.3);bookcase(.95,3.42,1.2,2.3);table(.1,2.1,1.1,.6,.74);shade(-.25,2.1,1.18,30,0x1a5a30,.14);chair(.1,2.7,0);armchair(1.05,1.6,-.9,0x4a2a1c);[box(.3+rr(-.1,.1),2.1,.74+i*.03,.2,.26,.028,mat(pick([0x5a1512,0xb8a888,0x1a2a44]),.6),.002,rr(-.5,.5)) for i in range(5)]
    elif k==5:shell(mat(0xb8b0a0,.8,bump=.2),0x4a3a2c,door=.9);sheet(lambda u,v:(-1.6+1.5*u,2.2+1.3*v,.50+.06*sin(u*9)*sin(v*7)),20,20,mat(0x8a3a34,.9,sheen=.5));box(-.85,2.85,.0,1.5,1.3,.45,mat(0x3a2a20,.7),.02);[box(-1.55 if 0 else -.85,3.50,.0,1.5,.05,1.1,wood(0x4a2814,'x'),.02)];[box(-1.2+i*.7,3.2,.5,.55,.34,.14,mat(0xe8e4dc,.9),.05) for i in(0,1)];shade(.15,3.3,1.05,30);table(.15,3.3,.4,.36,.62);frame(-.8,1.6,.4,.5,5);hang(2.4,8,3)
    elif k==6: # a party
        shell(pa,rug=0x6a2a20,door=1.1);hang(2.25,46,2)
        for i in range(7):sheet(lambda u,v,i=i:(-1.7+3.4*u,.5+i*.45,2.80-.35*4*u*(1-u)*(.6+.2*(i%3))+.05*(v-.5)*cos(u*60+i)),80,1,mat([0xe8b80c,0xc01a14,0x1a3aa0,0xe8e0d0][i%4],.7))
        for n,x,y,a,p in(('ruth',-.9,2.4,.5,{'shR':(-1.6,0,.3),'elR':(-.7,0,0)}),('eddie',-.2,2.9,-.3,{'shL':(-2.6,0,-.2),'elL':(-.3,0,0)}),('harriet',.45,2.3,-.7,{'shR':(-.7,0,.1),'elR':(-1.5,0,0)}),('gus',1.0,2.8,-.6,{'shR':(-2.7,0,.3)}),('loretta',-1.25,3.0,.7,{})):person(n,(x,y,0),a,p,1)
    elif k==7:shell(mat(0xc8c4b4,.8,bump=.2),0x6a5a48);[quad(-1.1+i*.75,D-.06-.03*i,.1+.2*(i%2),.6,.8-.1*(i%2),card([''],.6,.8,bg='#e8e0cc',draw=(lambda d,W,H,im,i=i:[d.rectangle([W*rr(0,.8),H*rr(0,.8),W*rr(.2,1),H*rr(.2,1)],fill=pick(['#c01a14','#1a3aa0','#e8b80c','#14110e','#e8e0cc','#8a9a8a'])) if 0 else d.ellipse([W*(.1+.08*q),H*(.1+.07*q),W*(.5+.08*q),H*(.4+.07*q)],outline=['#c01a14','#1a3aa0','#e8b80c','#14110e'][q%4],width=8) for q in range(7)]))) for i in range(4)];ez=wood(0x9a7040,'z',.6,0);tube([(-.5,1.9,0),(-.25,2.2,1.9)],.02,ez,8);tube([(.0,1.9,0),(-.25,2.2,1.9)],.02,ez,8);tube([(-.25,2.9,0),(-.25,2.2,1.9)],.02,ez,8);box(-.25,2.02,.8,.8,.03,.95,mat(0xe8e2d2,.8),.004,0,-.16);person('ellis',(.55,1.75,0),pi-.7,{'shR':(-1.3,0,.2),'elR':(-.4,0,0)},1);hang(2.25,60,3);table(1.1,2.3,.7,.5);[jar_(1.0+.1*i,2.3) for i in range(4)]
    elif k==8:shell(pa,door=0);armchair(-1.0,2.4,.8,0x2a4a5a);armchair(1.0,2.4,-.8,0x2a4a5a);shade(-1.35,3.1,1.3,24);shade(1.35,3.1,1.3,24);[lathe([(.10,0),(.015,.03),(.015,.95)],mat(0x3a2a18,.4),(s*1.35,3.1,0),14) for s in(-1,1)];frame(-1.0,1.6,.45,.55,1);frame(1.0,1.6,.45,.55,7)
    elif k==9:shell(mat(0xa8b4a4,.8),0x7a7468);sh=mat(0x7a6a50,.6);[box(-.9+i*1.0,2.6,.0,.05,.6,1.0,sh,.01) for i in range(3)];box(.1,2.6,1.0,2.4,.7,.05,wood(0x6a4a2c),.01);[box(-.7+i*.55,2.6,1.05,.34,.26,.22,mat(0x14110e,.3,coat=.5),.03) for i in range(4)];hang(2.2,60,1);[box(1.2,3.3-.0,i*.36,.8,.4,.34,mat(0x4a5a4a,.4,.3),.01) for i in range(5)];clockface_(-.6,2.0)
    elif k==10:shell(pa,rug=0x24402a);table(0,2.2,1.3,.8,.74,0x4a2814,0xe8e0d0);[chair(x,y,r) for x,y,r in((-.9,2.2,1.57),(.9,2.2,-1.57),(0,2.9,0))];person('abe',(-.92,2.2,-.44),pi/2,{**SIT},1);person('june',(.0,2.95,-.44),.1,{**SIT},1);[lathe([(.05,0),(.012,.02),(.012,.22),(.02,.24)],mat(0xb98a3e,.2,1),(x,2.2,.75),14) for x in(-.2,.2)];[lathe([(.011,0),(.011,.16),(0,.165)],mat(0xe8e0cc,.5),(x,2.2,.99),10) for x in(-.2,.2)];[(blob(.007,.007,.016,mat(0xffb040,.5,emit=60),(x,2.2,1.18),n=8),lamp(x,2.2,1.24,9,(1,.62,.28),.02)) for x in(-.2,.2)];hang(2.25,14,2);frame(0,1.7,.8,.5,0)
    elif k==11:shell(mat(0x9a8a78,.8,bump=.3),0x4a3a2c,door=-.9);tube([(-1.7,2.0,2.2),(1.7,2.0,2.2)],.004,mat(0xd8d0c0,.8),5);[sheet(lambda u,v,i=i:(-1.2+i*.5+.36*u,2.0+.02*sin(u*12+i),2.19-.55*v),14,8,mat(pick([0xe8e4dc,0xb8c4d4,0xd8b8a0,0xe8e4dc]),.9,sheen=.2)) for i in range(5)];hang(2.0,34,3);box(.9,3.2,0,.8,.6,.85,mat(0x2a2a2c,.4,.6),.02);tube([(.9,3.4,.85),(.9,3.4,2.9)],.08,mat(0x2a2a2c,.5,.5),14)
    elif k==12:shell(pa,rug=0x4a2a3a);tree(-.85,2.6,2.0);box(.85,3.35,0,1.3,.4,1.15,mat(0xc8b8a0,.6,bump=.2),.02);box(.85,3.13,.0,.7,.06,.72,mat(0x080604,.9),0);[blob(.10,.05,.07,mat(0xff6a18,.6,emit=5,bump=.5,name='fire'),(.65+.2*i,3.12,.12),rough=.5,n=16) for i in range(3)];lamp(.85,2.9,.3,20,(1,.42,.14),.1);frame(.85,1.55,.6,.5,2);armchair(.9,1.9,2.6,0x7a2a24);shade(1.45,3.35,1.62,16)
    elif k==13:shell(mat(0x7a8a9a,.8),0x5a4a3a);[box(-1.0+i*1.0,2.4,0,.9,1.9,.40,mat(0x8a8a84,.9,bump=.1),.06) for i in(0,2)];shade(0,3.3,1.05,18,0xd87a50);table(0,3.3,.4,.36,.62);frame(-.9,1.5,.35,.45,6);frame(.9,1.5,.35,.45,8)
    elif k==14:shell(pa,door=1.05);person('willem',(-.2,2.2,0),.3,{'shR':(-.5,0,.1),'elR':(-1.7,0,0)},1);hang(2.3,42,0);box(-1.1,3.35,0,.9,.4,.9,wood(0x4a2814,'x',.25,.7),.02);box(-1.1,3.32,.92,.42,.24,.34,wood(0x6a3a1a,'x',.2,.9),.04);lathe([(0,0),(.09,0)],mat(0xb89a5a,.9,bump=.6,grain=100),(-1.18,3.19,1.10),24,(pi/2,0,0));lathe([(0,0),(.03,0)],mat(0xffc060,.4,emit=5),(-.98,3.19,1.10),16,(pi/2,0,0));frame(0,1.55,.5,.4,4)
    else:shell(mat(0xb0a898,.85,bump=.2),0x5a4a3a,door=0);[box(-1.2+.0*i,1.4+i*.5,0,.6,.42,.4+.2*(i%2),wood(0x8a6a44,'x',.8,0),.004) for i in range(4)];[box(1.2,1.6+i*.6,0,.5,.5,.5,mat(0xa8865a,.9),.01,rr(-.3,.3)) for i in range(3)];hang(2.2,26,3)
def jar_(x,y):lathe([(0,0),(.035,0),(.035,.10),(0,.10)],mat(pick([0xc01a14,0x1a3aa0,0xe8b80c,0xe8e4d8]),.4),(x,y,.74),16)
def clockface_(x,z):
    from shops import clockface;clockface(x,D-.03,z,.18,9.4);tube([(x+cos(a/30*TAU)*.185,D-.03,z+sin(a/30*TAU)*.185) for a in range(30)],.012,mat(0x14110e,.4),8,closed=True)
if __name__=='__main__':
    W=int(os.environ.get('W',512));H=round(W*(Z1-Z0)/(X1-X0))
    for k in [int(a) for a in sys.argv[1:]] or range(16):
        import traceback
        try:fresh(k*17+3);make(k);panel(0,.3,2.7,2.4,.4,4,rot=(.6,0,0));shoot(TMP+'/room-%02d'%k,X0,X1,Z0,Z1,DIST,EYE,W,H,far=D);print(k,'ok',flush=True)
        except Exception:traceback.print_exc()
