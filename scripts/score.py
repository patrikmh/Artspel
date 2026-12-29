"""The music of Efterbild. One theme in D minor and in three-four time, because
the big whirl is. Every cue is the same sixteen bars seen in another light.
Run: python3 scripts/score.py <out dir>   (needs numpy, scipy and ffmpeg)"""
import sys,re,wave,subprocess,json
import numpy as np
from scipy.signal import fftconvolve,butter,sosfilt
SR=44100;rng=np.random.default_rng(1889);PRE=.6
def hz(n):
    if isinstance(n,(int,float)):return 440*2**((n-69)/12)
    m=re.match(r'([A-G])([#b]?)(\d)',n);k={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[m[1]]+{'#':1,'b':-1,'':0}[m[2]]
    return 440*2**((k+12*(int(m[3])+1)-69)/12)
def env(n,a,r,total):
    t=np.arange(total)/SR;e=np.minimum(1,t/a)**1.4;L=n/SR
    return e*np.where(t<L,1,np.exp(-(t-L)/r*3.2))
def lp(x,f,o=2):return sosfilt(butter(o,min(f,SR*.45)/(SR/2),output='sos'),x)
def bp(x,a,b):return sosfilt(butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),x)
def strings(f,d,v=1,a=.32,r=.6,voices=6,bright=1,trem=0):
    n=int(d*SR);N=n+int(r*1.6*SR);t=np.arange(N)/SR;out=np.zeros((2,N))
    for k in range(voices):
        det=2**((rng.normal(0,5.5))/1200);rate=5+rng.normal(0,.35);ph=rng.uniform(0,6.28)
        vib=.0042*np.minimum(1,t/.9)*np.sin(2*np.pi*rate*t+ph)+.0012*np.sin(2*np.pi*.7*t+ph*2)
        p=2*np.pi*np.cumsum(f*det*(1+vib))/SR+rng.uniform(0,6.28);x=np.zeros(N)
        for h in range(1,26):
            fh=f*h
            if fh>9000:break
            body=1+.7*np.exp(-((fh-480)/190)**2)+.55*np.exp(-((fh-1150)/420)**2)+.3*np.exp(-((fh-2700)/700)**2)
            x+=np.sin(h*p+h*h*.37)*body/h**(1.42-.22*bright)*np.exp(-fh/(2600+2300*bright))
        if trem:x*=.55+.45*np.abs(np.sin(np.pi*(trem+rng.normal(0,.5))*t+ph))
        pan=.5+.42*(k/(max(1,voices-1))-.5)*2*.8;out[0]+=x*np.cos(pan*np.pi/2);out[1]+=x*np.sin(pan*np.pi/2)
    nz=bp(rng.normal(0,1,N),1800,5200)*.018
    return (out+nz)*env(n,a,r,N)*v*.11/np.sqrt(voices)
def cello(f,d,v=1):return strings(f,d,v*2.1,a=.16,r=.45,voices=2,bright=1.1)
def piano(f,d,v=1,felt=.7):
    L=min(6,2.2+260/f);N=int((min(d,L)+1.1)*SR);t=np.arange(N)/SR;x=np.zeros(N);B=.0004*(f/260)**1.1
    for h in range(1,15):
        fh=f*h*np.sqrt(1+B*h*h)
        if fh>8000:break
        a=1/h**(1.35+felt)*(1-.55*abs(np.cos(np.pi*h/7.3)));dec=L/(1+.42*(h-1))
        x+=a*(np.sin(2*np.pi*fh*t+rng.uniform(0,.6))+.5*np.sin(2*np.pi*fh*1.0007*t))*(.7*np.exp(-t/dec*2.1)+.3*np.exp(-t/dec*.75))
    x+=lp(rng.normal(0,1,N),420)*np.exp(-t*46)*1.4+bp(rng.normal(0,1,N),900,2400)*np.exp(-t*120)*.10
    e=np.where(t<d,1,np.exp(-(t-d)*7))*np.minimum(1,t/.004);p=np.clip((np.log2(f/262)+2)/4,0,1)*.5+.25
    return np.array([x*np.cos(p*np.pi/2),x*np.sin(p*np.pi/2)])*e*v*.23
def harp(f,d,v=1,dec=1.5,soft=1.5):
    N=int((dec*1.6+.4)*SR);t=np.arange(N)/SR;x=np.zeros(N)
    for h in range(1,13):
        if f*h>9000:break
        x+=np.sin(2*np.pi*f*h*t*(1+.0002*h*h))/h**soft*abs(np.sin(np.pi*h*.29))*np.exp(-t*(1.6+.75*h)/dec*1.3)
    x*=np.minimum(1,t/.003);p=rng.uniform(.3,.7)
    return np.array([x*np.cos(p*np.pi/2),x*np.sin(p*np.pi/2)])*v*.36
def pizz(f,d,v=1):return harp(f,d,v*1.25,dec=.36,soft=1.1)
def celesta(f,d,v=1):
    N=int(2.6*SR);t=np.arange(N)/SR
    x=np.sin(2*np.pi*f*t)*np.exp(-t*2)+.34*np.sin(2*np.pi*f*4.01*t)*np.exp(-t*5.5)+.09*np.sin(2*np.pi*f*10.1*t)*np.exp(-t*15)
    x*=np.minimum(1,t/.002);p=rng.uniform(.25,.75);return np.array([x*np.cos(p*np.pi/2),x*np.sin(p*np.pi/2)])*v*.15
def clarinet(f,d,v=1):
    n=int(d*SR);N=n+int(.22*SR);t=np.arange(N)/SR;vib=.0022*np.minimum(1,t/1.2)*np.sin(2*np.pi*4.7*t);p=2*np.pi*np.cumsum(f*(1+vib))/SR;x=np.zeros(N)
    for h,a in [(1,1),(2,.05),(3,.42),(4,.06),(5,.2),(6,.05),(7,.1),(9,.05),(11,.02)]:
        if f*h<9000:x+=a*np.sin(h*p)
    x+=bp(rng.normal(0,1,N),900,3400)*.035
    return np.array([x*.62,x*.78])*env(n,.09,.13,N)*v*.12
class Cue:
    def __init__(s,bars,bpm,beats=3):s.b=60/bpm;s.beats=beats;s.len=bars*beats*s.b;s.n=int(round(s.len*SR));s.dry=np.zeros((2,s.n+SR*9));s.wet=np.zeros((2,s.n+SR*9))
    def play(s,inst,bar,beat,note,d,v=1,rev=.35,human=.012,**k):
        x=inst(hz(note),d*s.b,v*(1+rng.normal(0,.05)),**k);at=max(0,int(((bar*s.beats+beat)*s.b+rng.normal(0,human))*SR));m=min(x.shape[1],s.dry.shape[1]-at)
        if m>0:s.dry[:,at:at+m]+=x[:,:m];s.wet[:,at:at+m]+=x[:,:m]*rev
    def tune(s,inst,mel,bar=0,v=1,up=0,rev=.4,legato=1.04,**k):
        t=0
        for note,d in mel:
            if note:s.play(inst,bar,t,m(note)+up,d*legato,v*(1+.10*np.sin(t/9)),rev,**k)
            t+=d
    def out(s,path,loop=True,gain=-17,length=2.9,dark=4200):
        n=int(length*1.5*SR);t=np.arange(n)/SR;ir=rng.normal(0,1,(2,n))*np.exp(-t*6.9/length)*np.minimum(1,t/.018);ir=np.array([lp(c,dark) for c in ir]);ir/=np.sqrt((ir**2).sum(1,keepdims=True))
        y=s.dry+np.array([fftconvolve(s.wet[c],ir[c])[:s.wet.shape[1]] for c in(0,1)])
        if loop:
            a=y[:,:s.n].copy();rest=y[:,s.n:]
            while rest.shape[1]>0:
                q=min(s.n,rest.shape[1]);a[:,:q]+=rest[:,:q];rest=rest[:,q:]
            y=np.concatenate([a,a[:,:int(PRE*SR)]],1)
        else:
            k=np.nonzero(np.abs(y).max(0)>2e-4)[0][-1];y=y[:,:k];f=int(.4*SR);y[:,-f:]*=np.linspace(1,0,f)
        rms=np.sqrt((y**2).mean());y*=10**(gain/20)/rms*.55;y=np.tanh(y*1.05)/1.05
        w=wave.open('/tmp/_s.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y.T,-.98,.98)*32767).astype('<i2').tobytes());w.close()
        subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/_s.wav','-b:a','96k',path],check=True);return round(s.n/SR,4) if loop else round(y.shape[1]/SR,3)
def m(n):return 69+12*np.log2(hz(n)/440) if isinstance(n,str) else n
THEME=[('A4',2),('D5',1),('F5',2),('E5',1),('C5',2),('A4',1),('G4',3),('Bb4',2),('D5',1),('F5',1.5),('E5',.5),('D5',1),('E5',2),('G4',1),('C#5',3),
 ('A4',2),('D5',1),('F5',2),('G5',1),('A5',2),('F5',1),('E5',3),('D5',1),('Bb4',1),('G4',1),('F5',1.5),('E5',.5),('D5',1),('E5',1),('C#5',1),('E5',1),('D5',3)]
MAJOR=[(a.replace('F5','F#5').replace('C5','C#5').replace('Bb4','B4') if a!='C#5' else a,b) for a,b in THEME]
CH=[['D3','A3','D4','F4'],['Bb2','F3','D4','F4'],['F2','C4','F4','A4'],['C3','G3','C4','E4'],['G2','D4','G4','Bb4'],['D3','A3','D4','F4'],['E3','Bb3','D4','G4'],['A2','A3','C#4','E4'],
 ['D3','A3','D4','F4'],['Bb2','F3','D4','G4'],['A2','C4','F4','A4'],['C3','G3','C4','E4'],['G2','D4','G4','Bb4'],['A2','A3','D4','F4'],['A2','A3','C#4','G4'],['D3','A3','D4','F4']]
CM=[['D3','A3','D4','F#4'],['B2','F#3','D4','F#4'],['F#2','C#4','F#4','A4'],['A2','A3','C#4','E4'],['G2','D4','G4','B4'],['D3','A3','D4','F#4'],['E3','B3','D4','G4'],['A2','A3','C#4','E4'],
 ['D3','A3','D4','F#4'],['B2','F#3','D4','G4'],['A2','D4','F#4','A4'],['A2','A3','C#4','E4'],['G2','D4','G4','B4'],['A2','A3','D4','F#4'],['A2','A3','C#4','G4'],['D3','A3','D4','F#4']]
def pad(c,ch,v,bars=1,up=0,**k):
    for i in range(0,len(ch),bars):
        for j,n in enumerate(ch[i]):c.play(strings,i,0,m(n)+up,3*bars*1.03,v*(1.1 if j==0 else .8),.5,**k)
def waltz(c,ch,inst,v,rev=.35,bars=None):
    for i,k in enumerate(ch):
        if bars and i not in bars:continue
        c.play(inst,i,0,k[0],1.4,v*1.15,rev)
        for b in(1,2):
            for n in k[1:]:c.play(inst,i,b,n,.8,v*.5,rev)
def arp(c,ch,inst,v,pat=(0,1,2,3,2,1),up=0,rev=.45):
    for i,k in enumerate(ch):
        for q,p in enumerate(pat):c.play(inst,i,q*3/len(pat),m(k[p])+up,.9,v*(1 if q==0 else .72),rev)
def theme(o):
    c=Cue(16,80);pad(c,CH,.55,a=.8);arp(c,CH[:8],piano,.55,up=0);arp(c,CH[8:],piano,.6);
    for i,k in enumerate(CH[8:]):
        for q,p in enumerate((0,1,2,3,2,1)):c.play(harp,8+i,q*.5,m(k[p])+12,.8,.28,.5)
    c.tune(piano,[(n,d) for n,d in THEME[:15]],0,1.25,rev=.4);c.tune(cello,THEME[15:],8,.85,up=-12);c.tune(strings,THEME[15:],8,.62,voices=7);return c.out(o)
def museum(o):
    c=Cue(16,58);pad(c,CH,.26,2,a=1.8,bright=.5)
    for i,k in enumerate(CH):
        if i%2==0:c.play(piano,i,0,k[0],3,.7,.6);c.play(piano,i,1,k[2],2,.42,.6);c.play(piano,i,2,k[3],2,.36,.6)
        elif i%4==1:c.play(piano,i,1.5,k[3],2,.34,.7)
    c.tune(celesta,THEME[:7],0,.8,up=12,rev=.8);c.tune(piano,THEME[15:22],8,.75,rev=.6);c.tune(celesta,[(None,2),('A5',1),('F5',1),('D5',2)],14,.55,up=12,rev=.9);return c.out(o,gain=-21,length=4.6,dark=3200)
def night(o):
    c=Cue(32,72);ch=CH+CH;pad(c,ch,.42,a=1.1,bright=.7);arp(c,ch,harp,.5,(0,1,2,3,2,1))
    c.tune(clarinet,THEME[:15],0,.95,rev=.6);c.tune(strings,THEME[15:],8,.5,voices=6,a=.25)
    c.tune(cello,THEME[:15],16,.7,up=-12,rev=.5)
    for b in(17,19,21,23):c.tune(celesta,[(None,1),('A5',.5),('D6',.5),('F6',1)],b,.42,rev=.9)
    c.tune(clarinet,[('F4',3),('G4',3),('C5',2),('Bb4',1),('G4',3),('Bb4',3),('A4',3),('G4',3),('F4',3)],24,.6,rev=.6);c.tune(strings,THEME[15:],24,.42,up=12,voices=7,a=.4,bright=.6);return c.out(o,gain=-19.5,length=3.6)
def village(o):
    c=Cue(16,96);waltz(c,CH,pizz,.95,.25);c.tune(clarinet,THEME[:15],0,.9,rev=.35);c.tune(piano,THEME[15:],8,.75,up=12,rev=.35);c.tune(clarinet,[('F4',3),('G4',3),('A4',3),('G4',3),('G4',3),('F4',3),('E4',3),('F4',3)],8,.5)
    for b in range(0,16,4):c.play(celesta,b+3,2,'E6' if b!=12 else 'D6',1,.4,.5)
    return c.out(o,gain=-19.5,length=1.9)
def tension(o):
    c=Cue(16,92);low=['D2','D2','Eb2','D2','D2','D2','F2','E2']*2
    for i,n in enumerate(low):
        c.play(strings,i,0,n,3.05,1.2,.5,voices=5,bright=.8);c.play(strings,i,0,m(n)+7,3.05,.5,.5,voices=4,bright=.4)
        for q in range(6):c.play(pizz,i,q*.5,m(n)+(12,24,15,24,18,24)[q],.4,.62 if q%3==0 else .4,.3)
        if i%2:c.play(strings,i,0,('A5','Bb5','A5','G#5')[i//2%4],3.02,.30,.7,voices=5,trem=11,a=.9)
        c.play(piano,i,0,m(n)-0,2.5,.65,.6,felt=1.1)
    c.tune(cello,[('A3',2),('D4',1),('Eb4',3),('C4',2),('A3',1),('Ab3',3)],4,.8,rev=.6);c.tune(strings,[('A4',2),('D5',1),('F5',2),('Eb5',1),('C5',2),('A4',1),('G#4',3)],10,.5,voices=5,trem=9,a=.3);return c.out(o,gain=-19,length=3.2,dark=3000)
def tender(o):
    c=Cue(16,54);pad(c,CH,.3,a=1.4,bright=.45)
    for i,k in enumerate(CH):
        for q,p in enumerate((0,2,3)):c.play(piano,i,q,k[p],2.4,.6 if q==0 else .4,.55)
    c.tune(cello,THEME[:15],0,.95,up=-12,rev=.55);c.tune(piano,THEME[15:],8,.95,rev=.55);c.tune(cello,[('D3',3),('F3',3),('A3',3),('G3',3),('Bb3',3),('A3',3),('G3',3),('F3',3)],8,.55,rev=.6);return c.out(o,gain=-20,length=3.8,dark=3600)
def dawn(o):
    c=Cue(16,76);pad(c,CM,.62,a=.7,bright=1.1);pad(c,CM,.2,up=12,a=1.2);arp(c,CM,harp,.6);arp(c,CM,piano,.42)
    c.tune(clarinet,MAJOR[:15],0,.75,rev=.5);c.tune(strings,MAJOR[:15],0,.55,voices=7);c.tune(strings,MAJOR[15:],8,.75,up=12,voices=8);c.tune(cello,MAJOR[15:],8,.8,up=-12);c.tune(celesta,MAJOR[15:],8,.35,up=12,rev=.8);return c.out(o,gain=-17,length=3.4,dark=5200)
def canvas(o):
    # Behind the houses only a few notes were ever written down.
    c=Cue(12,52);c.tune(piano,[('A4',2),('D5',1),(None,2),('E5',1),('C5',3),(None,3)],0,.7,rev=.9);c.tune(celesta,[(None,1),('Bb5',2),('D6',1),(None,2),('C#6',3)],5,.5,rev=1);c.tune(piano,[('A4',2),('D5',1),(None,3),(None,3),('D4',3)],8,.6,rev=.9)
    for i in(0,6):c.play(strings,i,0,'D3',17,.35,.7,voices=5,a=3,bright=.2)
    return c.out(o,gain=-23,length=5.2,dark=2600)
def found(o):
    c=Cue(2,84)
    for i,n in enumerate(['D4','A4','D5','F#5','A5','D6']):c.play(harp,0,i*.18,n,1,.62,.6)
    c.play(celesta,0,1.3,'F#6',2,.6,.8);c.play(celesta,0,1.8,'A6',2,.5,.8)
    for n in('D3','A3','F#4'):c.play(strings,0,.6,n,3.4,.4,.6)
    return c.out(o,False,-19,3)
def signed(o):
    c=Cue(3,80);c.tune(strings,[('A4',1),('D5',1),('F#5',1),('G5',1),('F#5',.5),('E5',.5),('D5',3)],0,.7,voices=6)
    for i,k in enumerate([['D3','A3','F#4'],['A2','A3','E4'],['D3','A3','D4']]):
        for n in k:c.play(strings,i,0,n,3.05,.5,.5);c.play(piano,i,0,n,3,.6,.5)
    for i,n in enumerate(['D5','F#5','A5','D6']):c.play(harp,2,i*.2,n,1,.5,.6)
    return c.out(o,False,-18,3)
def dread(o):
    c=Cue(2,60)
    for n in('D2','Ab2','D3'):c.play(strings,0,0,n,5,1,.7,voices=5,a=1.6,trem=8)
    c.play(piano,0,0,'D2',5,1.2,.9);c.play(piano,0,2,'Ab1',4,1,.9);return c.out(o,False,-19,4,2200)
if __name__=='__main__':
    d=sys.argv[1];only=sys.argv[2:];L={}
    for f in(theme,museum,night,village,tension,tender,dawn,canvas,found,signed,dread):
        if only and f.__name__ not in only:continue
        L[f.__name__]=f(f'{d}/{f.__name__}.mp3');print(f.__name__,L[f.__name__],flush=True)
    json.dump(L,open(f'{d}/score.json','w'))
