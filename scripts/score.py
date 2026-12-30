"""The music of Efterbild, played by a sampled chamber orchestra. One theme in D
minor and in three-four time, because the big whirl is. Every cue is the same
sixteen bars seen in another light.

The instruments are the public-domain (CC0) recordings of Versilian Studios:
  git clone https://github.com/sgossner/VSCO-2-CE
  git clone https://github.com/sgossner/VCSL
Run: python3 scripts/score.py <folder with both> <out dir> [cue ...]
Needs numpy, scipy, soundfile, pyloudnorm and ffmpeg."""
import sys,re,os,subprocess,json
from fractions import Fraction
import numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.ndimage import minimum_filter1d,uniform_filter1d
from scipy.signal import fftconvolve,butter,sosfilt,sosfiltfilt,resample_poly
SR=44100;PRE=.6;rng=np.random.default_rng(1889)
P='VCSL/Chordophones/';V='VSCO-2-CE/'
# folder, octave written on the files against the sounding one, place from left to right
KIT={'piano':(P+'Zithers/Grand Piano, Steinway B/Sus',0,0),'harp':(P+'Composite Chordophones/Concert Harp',0,-.45),'glock':('VCSL/Idiophones/Struck Idiophones/Glockenspiel',12,.35),
 'violins':(V+'Strings/Violin Section/susVib',12,-.5),'viola':(V+'Strings/Viola Section/susvib',12,.2),'cello':(V+'Strings/Cello Section/susvib',12,.45),'bass':(V+'Strings/Solo Contrabass/SusVib',12,.55),'solo':(V+'Strings/Solo Violin/Arco Vib',0,-.2),
 'violinpizz':(V+'Strings/Violin Section/Pizz',12,-.5),'violapizz':(V+'Strings/Viola Section/pizz',12,.2),'cellopizz':(V+'Strings/Cello Section/pizzT',12,.45),'basspizz':(V+'Strings/Solo Contrabass/Pizz',12,.55),
 'violintrem':(V+'Strings/Violin Section/Trem',12,-.5),'violatrem':(V+'Strings/Viola Section/trem',12,.2),'cellotrem':(V+'Strings/Cello Section/trem',12,.45),
 'clarinet':(V+'Woodwinds/Clarinet/susLong',12,.12),'flute':(V+'Woodwinds/Flute/susvib',12,-.12),'oboe':(V+'Woodwinds/Oboe/Vib',12,.02),'horn':(V+'Brass/F Horn/sus',12,-.35)}
STRUCK={'piano','harp','glock','violinpizz','violapizz','cellopizz','basspizz'}
NOTE={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def m(n):
    if not isinstance(n,str):return n
    a,b,c=re.match(r'([A-G])([#b]?)(-?\d)',n).groups();return NOTE[a]+{'#':1,'b':-1,'':0}[b]+12*(int(c)+1)
def bw(o,f,k):return butter(o,np.array(f)/(SR/2),k,output='sos')
class Player:
    """One section: finds the nearest recorded note of the right strength, tunes it and shapes it."""
    def __init__(s,name):
        d,octave,s.pan=KIT[name];d=os.path.join(SRC,d);s.name=name;s.struck=name in STRUCK;s.notes={};s.cache={};s.turn={}
        for f in sorted(os.listdir(d)):
            k=re.findall(r'(?<![A-Za-z])([A-G][#b]?-?\d)(?!\d)',f.replace('_',' '))
            if f.endswith('.wav') and k:s.notes.setdefault(m(k[0])+octave,[]).append(os.path.join(d,f))
        s.takes={}
    def take(s,note):
        if note in s.takes:return s.takes[note]
        out=[]
        for f in s.notes[note]:
            x,r=sf.read(f,always_2d=True,dtype='float64');assert r==SR;x=x[:,:2].T if x.shape[1]>1 else np.repeat(x.T,2,0)
            if not s.struck:x=sosfiltfilt(bw(2,max(28,440*2**((note-69)/12)*.6),'high'),x)
            e=np.abs(x).max(0);i=int(np.argmax(e>e.max()*(.02 if s.struck else .06)));x=x[:,max(0,i-(60 if s.struck else 700)):]
            j=x.shape[1]-int(np.argmax(np.abs(x).max(0)[::-1]>e.max()*.004));x=x[:,:j];w=x[:,int(.1*SR):int(1.3*SR)] if not s.struck else x[:,:int(.4*SR)]
            if not s.struck:
                # sections speak slowly: begin where the bow has almost caught the string
                e=np.sqrt(np.convolve((x**2).mean(0),np.ones(882)/882,'same'));h=int(np.argmax(e>.5*np.median(e[int(.3*SR):int(1.5*SR)])));x=x[:,max(0,h-int(.075*SR)):]
            out.append((np.sqrt((w**2).mean()),x.astype(np.float32),s.cents(x.mean(0),note)))
        out.sort(key=lambda q:q[0]);s.takes[note]=out;return out
    def cents(s,x,note):
        # how far from equal temperament this recording sits
        w=x[int(.02*SR):int(.42*SR)] if 'pizz' in s.name else x[int(.15*SR):int(1.35*SR)]
        if len(w)<9000:return 0
        L=1<<19;p=np.abs(np.fft.rfft(w*np.hanning(len(w)),L));f0=440*2**((note-69)/12);best=(0,0)
        for c in range(-36,37,2):
            k=np.round(f0*2**(c/1200)*np.arange(1,5)*L/SR).astype(int);k=k[k<len(p)];v=(p[k]/np.arange(1,len(k)+1)**.2).sum()
            if v>best[0]:best=(v,c)
        return best[1] if abs(best[1])<35 else 0
    def __call__(s,note,d,v=.6,a=None,r=None,swell=.0,slur=False):
        """d seconds, v zero to one. slur joins the note to the one before."""
        want=min(s.notes,key=lambda q:(abs(q-note)+(.4 if q>note else 0)));T=s.take(want)
        # soft playing uses the soft recordings, so the colour follows the strength
        i=min(len(T)-1,int(np.clip(v,0,.999)*len(T)));same=[q for q in range(len(T)) if abs(20*np.log10(T[q][0]/T[i][0]+1e-9))<1.6]
        if len(same)>1:k=s.turn.get(want,0);s.turn[want]=k+1;i=same[k%len(same)]
        key=(want,i,note)
        if key not in s.cache:
            lv,x,c=T[i];q=2**((note-want-c/100)/12);fr=Fraction(1/q).limit_denominator(240);y=x if abs(q-1)<2e-4 else resample_poly(x,fr.numerator,fr.denominator,axis=1);s.cache[key]=(y/max(lv,1e-6)*.1).astype(np.float32)
            while sum(q.nbytes for q in s.cache.values())>1.2e8:s.cache.pop(next(iter(s.cache)))
        x=s.cache[key];g=10**((v-1)*26/20)
        if s.struck:
            r=r or (.35 if s.name=='piano' else .6 if s.name=='harp' else .25);n=int((d+r*2.2)*SR) if s.name in('piano','harp') else x.shape[1];x=x[:,:n].copy();t=np.arange(x.shape[1])/SR
            if s.name in('piano','harp'):x*=np.where(t<d,1,np.exp(-(t-d)/r*3))
            k=min(400,x.shape[1]);x[:,-k:]*=np.linspace(1,0,k);return x*g
        a=a if a is not None else .05;r=r or .28
        if slur:x=x[:,int(.05*SR):];a=max(a,.06)
        N=int((d+r*1.7)*SR)
        if x.shape[1]<N:
            # hold on: fold the steady middle over itself
            y=x;q=int(.35*x.shape[1]);h=x[:,q:int(.86*x.shape[1])];f=int(.35*SR);y=x[:,:int(.86*x.shape[1])].copy();w=np.sin(np.linspace(0,np.pi/2,f))
            while y.shape[1]<N:y=np.concatenate([y[:,:-f],y[:,-f:]*w[::-1]+h[:,:f]*w,h[:,f:]],1)
            x=y
        x=x[:,:N].copy();t=np.arange(N)/SR;e=np.sin(np.minimum(1,t/a)*np.pi/2)**2*np.where(t<d,1,np.cos(np.clip((t-d)/(r*1.6),0,1)*np.pi/2)**2)
        if swell:u=np.clip(t/d,0,1);e=e*(1-swell+swell*np.sin(np.pi*u**.8))
        return x*e*g
BAND={}
def band(n):
    if n not in BAND:BAND[n]=Player(n)
    return BAND[n]
def room(length,dark,seed=3):
    """A wooden hall: a few early reflections, then a tail whose treble dies first."""
    r=np.random.default_rng(seed);n=int(length*1.35*SR);t=np.arange(n)/SR;ir=np.zeros((2,n))
    for lo,hi,k in((60,250,.95),(250,900,1.05),(900,dark,.86),(dark,min(15000,dark*3),.45)):
        z=sosfilt(bw(2,[lo,hi],'band'),r.normal(0,1,(2,n)));ir+=z/np.sqrt((z**2).mean())*np.exp(-6.9*t/(length*k))*{60:.7,250:1,900:.62}.get(lo,.2)
    ir*=np.clip((t-.018)/.03,0,1);ir/=np.sqrt((ir**2).sum(1,keepdims=True))
    for i in range(11):
        at=int((.011+.007*i+r.uniform(0,.006))*SR);g=.16*.83**i;ir[0,at]+=g*r.choice([-1,1]);ir[1,at+int(r.uniform(-90,90))]+=g*r.choice([-1,1])
    return ir
class Cue:
    def __init__(s,bars,bpm,beats=3,sway=.05):
        s.b=60/bpm;s.beats=beats;s.bars=bars;s.len=bars*beats*s.b;s.n=int(round(s.len*SR));s.dry=np.zeros((2,s.n+SR*12));s.wet=np.zeros((2,s.n+SR*12));s.sway=sway
    def at(s,bar,beat):
        # a phrase leans forward in its middle and takes its time at the end
        x=(bar*s.beats+beat)*s.b;p=4*s.beats*s.b;return x-s.sway*np.sin(2*np.pi*x/p)*.9-s.sway*.35*np.sin(4*np.pi*x/p)
    def play(s,who,bar,beat,note,d,v=.6,rev=.35,gain=0,late=0,**k):
        t0=s.at(bar,beat)+rng.normal(0,.007)+late-(0 if who in STRUCK else .045);t1=s.at(bar,beat+d);x=band(who)(m(note),max(.12,t1-t0),float(np.clip(v+rng.normal(0,.02),.03,1)),**k)
        pan=KIT[who][2];x=x*10**(gain/20);w=1-abs(pan)*.45;l,r=x
        x=np.array([l*(w if pan>0 else 1)+(r*(1-w)*.6 if pan<0 else 0),r*(w if pan<0 else 1)+(l*(1-w)*.6 if pan>0 else 0)])
        i=max(0,int(t0*SR));n=min(x.shape[1],s.dry.shape[1]-i);s.dry[:,i:i+n]+=x[:,:n];s.wet[:,i:i+n]+=x[:,:n]*rev
    def tune(s,who,mel,bar=0,v=.6,up=0,rev=.4,gain=0,**k):
        """A sung line: slurred, louder towards its highest notes, softer where it lands."""
        if not isinstance(who,(list,tuple)):who=[who]
        t=0;pitch=[m(n) for n,_ in mel if n];lo,hi=min(pitch),max(pitch)+1e-3;held=False;total=sum(d for _,d in mel)
        for n,d in mel:
            if n:
                z=v+.16*((m(n)-lo)/(hi-lo)-.5)+.07*np.sin(np.pi*t/total)-(.05 if d>=3 else 0)
                for w in who:
                    legato={} if w in STRUCK else dict(slur=held,swell=.22 if d>=2 else .1)
                    s.play(w,bar,t,m(n)+up,d*(1.0 if w in STRUCK else 1.03),z,rev,gain,**legato,**k)
            held=bool(n);t+=d
    def out(s,path,loop=True,lufs=-22,length=2.6,dark=4200,air=0):
        wet=sosfilt(bw(2,170,'high'),s.wet);ir=room(length,dark);y=s.dry+np.array([fftconvolve(wet[c],ir[c])[:wet.shape[1]] for c in(0,1)])*.62
        mid,side=(y[0]+y[1])/2,(y[0]-y[1])/2;side=sosfilt(bw(1,140,'high'),side)*.72;y=np.array([mid+side,mid-side])
        if loop:
            a=y[:,:s.n].copy();rest=y[:,s.n:]
            while rest.shape[1]>0:q=min(s.n,rest.shape[1]);a[:,:q]+=rest[:,:q];rest=rest[:,q:]
            y=np.concatenate([a]*3,1)
        # the desk: clean floor, a little air, a slow hand on the fader
        y=sosfiltfilt(bw(2,32,'high'),y)
        if air:h=sosfiltfilt(bw(1,6500,'high'),y);y=y+h*(10**(air/20)-1)
        y*=10**((-20-pyln.Meter(SR).integrated_loudness(y.T))/20);H=441;n=y.shape[1]//H;e=10*np.log10((y[:,:n*H].reshape(2,n,H)**2).mean((0,2))+1e-9);e=np.convolve(e,np.hanning(61)/np.hanning(61).sum(),'same')
        g=-np.maximum(0,e+21)*(1-1/1.8);y*=10**(np.interp(np.arange(y.shape[1]),np.arange(n)*H+H/2,g)/20)
        if loop:y=np.concatenate([y[:,s.n:2*s.n],y[:,2*s.n:2*s.n+int(PRE*SR)]],1)
        else:
            k=np.nonzero(np.abs(y).max(0)>3e-4)[0][-1];y=y[:,:k];f=int(.8*SR);y[:,-f:]*=np.cos(np.linspace(0,np.pi/2,f))**2
        y*=10**((lufs-pyln.Meter(SR).integrated_loudness(y.T))/20);pk=np.abs(y).max()
        if pk>.6:
            h=np.minimum(1,.6/np.maximum(1e-9,np.abs(y).max(0)));w=2205;y*=uniform_filter1d(minimum_filter1d(h,w),w)
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k','-compression_level','0',path],input=y.T.astype('<f4').tobytes(),check=True)
        print(f'   {os.path.basename(path)} {lufs} LUFS, peak {20*np.log10(np.abs(y).max()):.1f}',flush=True);return round(s.n/SR,6) if loop else round(y.shape[1]/SR,3)
THEME=[('A4',2),('D5',1),('F5',2),('E5',1),('C5',2),('A4',1),('G4',3),('Bb4',2),('D5',1),('F5',1.5),('E5',.5),('D5',1),('E5',2),('G4',1),('C#5',3),
 ('A4',2),('D5',1),('F5',2),('G5',1),('A5',2),('F5',1),('E5',3),('D5',1),('Bb4',1),('G4',1),('F5',1.5),('E5',.5),('D5',1),('E5',1),('C#5',1),('E5',1),('D5',3)]
A,B=THEME[:15],THEME[15:]
bright=lambda mel:[(a.replace('F5','F#5').replace('C5','C#5').replace('Bb4','B4') if a!='C#5' else a,b) for a,b in mel]
CH=[k.split() for k in('D3 A3 D4 F4|Bb2 F3 D4 F4|F2 C4 F4 A4|C3 G3 C4 E4|G2 D4 G4 Bb4|D3 A3 D4 F4|E3 Bb3 D4 G4|A2 A3 C#4 E4|D3 A3 D4 F4|Bb2 F3 D4 G4|A2 C4 F4 A4|C3 G3 C4 E4|G2 D4 G4 Bb4|A2 A3 D4 F4|A2 A3 C#4 G4|D3 A3 D4 F4').split('|')]
CM=[k.split() for k in('D3 A3 D4 F#4|B2 F#3 D4 F#4|F#2 C#4 F#4 A4|A2 A3 C#4 E4|G2 D4 G4 B4|D3 A3 D4 F#4|E3 B3 D4 G4|A2 A3 C#4 E4|D3 A3 D4 F#4|B2 F#3 D4 G4|A2 D4 F#4 A4|A2 A3 C#4 E4|G2 D4 G4 B4|A2 A3 D4 F#4|A2 A3 C#4 G4|D3 A3 D4 F#4').split('|')]
# A second voice that moves when the tune rests.
UNDER=[('F4',3),('F4',3),('E4',3),('E4',3),('D4',3),('A4',3),('G4',3),('G4',3),('F4',3),('G4',3),('F4',3),('G4',3),('Bb4',3),('A4',3),('G4',3),('F4',3)]
def choir(c,ch,v,start=0,who=('cello','viola','viola','violins'),low=True,a=.25,rev=.5,up=0,gain=0,swell=.18):
    """The strings hold the harmony. A tone that stays is one long bow."""
    for j in range(4):
        i=0
        while i<len(ch):
            k=1
            while i+k<len(ch) and k<2 and m(ch[i+k][j])==m(ch[i][j]):k+=1
            n=m(ch[i][j])+up*(j>0);w=who[j]
            if w:c.play(w,start+i,0,n,3*k*1.04,v+.05*np.sin(np.pi*(i%8)/8)-(.05 if j in(1,2) else 0),rev,gain,a=a,r=.5,swell=swell,slur=i>0)
            i+=k
    if low:
        for i,q in enumerate(ch):c.play('bass',start+i,0,m(q[0])-(12 if m(q[0])>=40 else 0),3.02,v-.04,rev*.6,gain-3,a=.12,r=.4,slur=False)
def ripple(c,ch,who,v,start=0,pat=(0,1,2,3,2,1),up=0,rev=.45,gain=0,ring=1.6):
    for i,k in enumerate(ch):
        for q,p in enumerate(pat):c.play(who,start+i,q*3/len(pat),m(k[p])+up,ring,v*(1 if q==0 else .82)+.03*np.sin(i*.8),rev,gain)
def oompah(c,ch,v,start=0,rev=.25):
    for i,k in enumerate(ch):
        c.play('basspizz',start+i,0,m(k[0])-(12 if m(k[0])>=40 else 0),1,v,rev,1);c.play('cellopizz',start+i,0,k[0],1,v*.8,rev,-3)
        for b in(1,2):
            for n,w in zip(k[1:],('violapizz','violapizz','violinpizz')):c.play(w,start+i,b,n,.8,v*(.66 if b==1 else .56),rev,-5,late=.004*rng.random())
def bells(c,bar,beat,notes,step=.5,v=.3,rev=.9,gain=-8):
    for i,n in enumerate(notes):c.play('glock',bar,beat+i*step,n,2,v,rev,gain)
def left(c,ch,v,start=0,pat=(0,2,3),rev=.5,gain=0):
    for i,k in enumerate(ch):
        for q,p in enumerate(pat):c.play('piano',start+i,q,k[p],2.4,v if q==0 else v*.72,rev,gain)
def theme(o):
    c=Cue(16,80);ripple(c,CH[:8],'piano',.38,gain=-4);ripple(c,CH[8:],'piano',.42,8,gain=-5);c.tune('piano',A,0,.62,rev=.45,gain=1)
    choir(c,CH[:8],.3,gain=-6,who=('cello','viola','viola',None));choir(c,CH[8:],.5,8,gain=-3);ripple(c,CH[8:],'harp',.5,8,up=12,gain=-7)
    c.tune('violins',B,8,.66,rev=.5,gain=0);c.tune('cello',B,8,.55,up=-12,rev=.45,gain=-4);c.tune('horn',[('A3',6),('F3',6),('G3',3),('A3',3),('A3',3),('D4',3)],8,.35,rev=.7,gain=-9,a=.2)
    c.tune('oboe',[(None,9),('E5',1),('D5',1),('C5',1),(None,9),('C#5',1.5),('E5',1.5)],0,.4,rev=.6,gain=-8);return c.out(o,lufs=-20.5,length=2.8)
def museum(o):
    c=Cue(16,58,sway=.09);choir(c,CH,.2,a=1.2,gain=-9,rev=.7,who=('cello','viola','viola',None),low=False)
    for i,k in enumerate(CH):
        if i%2==0:c.play('piano',i,0,k[0],5,.36,.6,-2);c.play('piano',i,1,k[2],4,.26,.6,-3);c.play('piano',i,2,k[3],3,.24,.6,-3)
        elif i%4==1:c.play('piano',i,1.5,k[3],3,.22,.7,-3)
    c.tune('piano',A[:7],0,.34,up=12,rev=.7,gain=-2);c.tune('clarinet',B[:7],8,.3,rev=.7,gain=-7);c.tune('piano',B[7:],11,.36,rev=.6,gain=-2);bells(c,14,2,('A5','F5'),1,.18,1,-14);return c.out(o,lufs=-24.5,length=4.2,dark=3200)
def night(o):
    c=Cue(32,72,sway=.06);ch=CH+CH;choir(c,CH,.26,a=.6,gain=-7,who=('cello','viola','viola',None));choir(c,CH,.36,16,a=.5,gain=-5);ripple(c,ch,'harp',.46,gain=-3,ring=2.4)
    c.tune('clarinet',A,0,.48,rev=.6,gain=-1);c.tune('violins',B,8,.42,rev=.6,gain=-3);c.tune('cello',A,16,.58,up=-12,rev=.5,gain=0)
    c.tune('flute',[(None,2),('A5',1),(None,3),('C6',2),('A5',1),(None,3),(None,2),('D6',1),(None,3),('E6',2),('D6',1),('C#6',3)],16,.36,rev=.8,gain=-9)
    for b,n in((9,('A5','D6','F6')),(13,('G5','Bb5','D6')),(25,('F5','A5','D6')),(31,('A5','D6'))):bells(c,b,1,n,.5,.2,1,-14)
    c.tune('horn',[('F3',6),('E3',3),('E3',3),('D3',6),('C#3',6)],16,.28,up=12,rev=.8,gain=-13,a=.3)
    c.tune('violins',B,24,.6,rev=.55,gain=-2);c.tune('solo',B,24,.5,up=0,rev=.6,gain=-8);c.tune('clarinet',UNDER[8:],24,.4,rev=.6,gain=-7);return c.out(o,lufs=-22.5,length=3.4)
def village(o):
    c=Cue(16,96,sway=.035);oompah(c,CH,.62);c.tune('clarinet',A,0,.55,rev=.35,gain=0);c.tune('flute',B,8,.5,up=12,rev=.4,gain=-4);c.tune('solo',B,8,.5,rev=.35,gain=-6);c.tune('clarinet',UNDER[8:],8,.4,rev=.35,gain=-6)
    for b in(3,7,11):bells(c,b,2,('E6',),1,.3,.5,-13)
    c.tune('cello',UNDER[:8],0,.35,up=-12,rev=.35,gain=-8);return c.out(o,lufs=-22.5,length=1.7,dark=5200)
def tension(o):
    c=Cue(16,92,sway=.03);low=['D2','D2','Eb2','D2','D2','D2','F2','E2']*2
    for i,n in enumerate(low):
        c.play('bass',i,0,n,3.05,.55,.5,-2,a=.2,r=.4);c.play('cello',i,0,m(n)+12,3.05,.4,.5,-5,a=.3,r=.4);c.play('viola',i,0,m(n)+19,3.05,.3,.5,-9,a=.4,r=.4)
        for q in range(6):c.play('cellopizz' if q%3 else 'basspizz',i,q*.5,m(n)+(0,24,15,12,18,24)[q],.4,.62 if q%3==0 else .46,.3,-3)
        if i%2:c.play('violintrem',i,0,('A5','Bb5','A5','G#5')[i//2%4],3.02,.3,.7,-12,a=.8,r=.5)
        if i%4==0:c.play('piano',i,0,m(n)-12 if m(n)>36 else n,8,.42,.7,-2)
    c.tune('cello',[('A3',2),('D4',1),('Eb4',3),('C4',2),('A3',1),('Ab3',3)],4,.66,rev=.55,gain=1);c.tune('horn',[('A3',3),('G#3',6)],8,.4,rev=.8,gain=-8,a=.2);c.tune('solo',[('A4',2),('D5',1),('F5',2),('Eb5',1),('C5',2),('A4',1),('G#4',3)],10,.56,rev=.6,gain=-2)
    c.tune('clarinet',[('D3',3),('F3',3),('E3',3)],13,.4,rev=.6,gain=-6);return c.out(o,lufs=-22.5,length=2.8,dark=3000)
def tender(o):
    c=Cue(16,54,sway=.1);left(c,CH,.34,gain=-2);choir(c,CH[:8],.2,a=1,gain=-9,who=('cello','viola','viola',None),low=False);choir(c,CH[8:],.28,8,a=.8,gain=-7)
    c.tune('cello',A,0,.52,up=-12,rev=.5,gain=0);c.tune('piano',B,8,.46,rev=.55,gain=0);c.tune('solo',B,8,.3,rev=.7,gain=-8);c.tune('cello',[('D3',3),('F3',3),('A3',3),('G3',3),('Bb3',3),('A3',3),('G3',3),('F3',3)],8,.38,rev=.6,gain=-6);return c.out(o,lufs=-23.5,length=3.2,dark=3600)
def dawn(o):
    c=Cue(16,76,sway=.05);choir(c,CM[:8],.42,a=.4,gain=-4);choir(c,CM[8:],.62,8,a=.3,gain=-2);ripple(c,CM,'harp',.52,gain=-4);ripple(c,CM[8:],'piano',.4,8,gain=-7)
    c.tune('clarinet',bright(A),0,.5,rev=.5,gain=-2);c.tune('flute',bright(A),0,.44,up=12,rev=.6,gain=-8);c.tune('violins',bright(B),8,.78,rev=.5,gain=0);c.tune('violins',bright(B),8,.6,up=12,rev=.6,gain=-7);c.tune('cello',bright(B),8,.66,up=-12,rev=.45,gain=-3)
    c.tune('horn',[('A3',3),('F#3',3),('A3',3),('A3',3),('B3',3),('D4',3),('B3',3),('C#4',3)],0,.36,rev=.7,gain=-10,a=.2);c.tune('horn',[('D4',3),('B3',3),('D4',3),('E4',3),('D4',3),('D4',3),('C#4',3),('D4',3)],8,.55,rev=.7,gain=-6,a=.1)
    for b,n in((4,('B5','D6')),(8,('A5','D6','F#6')),(12,('B5','D6','G6')),(15,('D6','A6'))):bells(c,b,1,n,.5,.3,.9,-12)
    return c.out(o,lufs=-20.5,length=3,air=1)
def canvas(o):
    # Behind the houses only a few notes were ever written down.
    c=Cue(12,52,sway=.1);c.tune('piano',[('A4',2),('D5',1),(None,2),('E5',1),('C5',3),(None,3)],0,.3,rev=.9);c.tune('flute',[(None,1),('Bb4',2),('D5',1),(None,2),('C#5',3)],5,.24,rev=1,gain=-8);c.tune('piano',[('A4',2),('D5',1),(None,3),('F5',3)],8,.26,rev=.9)
    for i in(0,6):c.play('cello',i,0,'D3',17.5,.16,.8,-10,a=3,r=2);c.play('violins',i,3,'A5',14,.1,.9,-16,a=3,r=2)
    return c.out(o,lufs=-26,length=5,dark=2600)
def garden(o):
    # The pond at Giverny. The same tune, floating face up.
    c=Cue(16,60,sway=.1)
    for i,k in enumerate(CM):
        for q,p in enumerate((0,1,2,3,2,3,2,1)):c.play('harp',i,q*3/8,m(k[p])+(12 if q>2 else 0),2.6,.36+(.06 if q==0 else 0),.6,-3)
        if i%2:c.play('piano',i,1.5,m(k[3])+12,3,.22,.8,-6);c.play('piano',i,2,m(k[2])+12,3,.2,.8,-6)
    choir(c,CM,.2,a=1.2,gain=-8,rev=.8);c.tune('flute',bright(A),0,.4,rev=.7,gain=-3);c.tune('oboe',bright(B[:7]),8,.36,rev=.7,gain=-5);c.tune('flute',bright(B[7:]),11,.4,rev=.7,gain=-3);c.tune('clarinet',[('F#4',6),('G4',3),('E4',3),('D4',6),('E4',3),('F#4',3)],8,.26,rev=.7,gain=-9)
    bells(c,7,1,('E6','C#6'),1,.16,1,-15);bells(c,15,1,('A5','D6'),1,.16,1,-15);return c.out(o,lufs=-24,length=3.8,dark=4600)
def winter(o):
    # Hunters coming home. Cold air, a drone, and somebody whistling far below.
    c=Cue(16,60,sway=.07);low=['D3','D3','F3','C3','G2','D3','E3','A2']*2
    for i in range(0,16,2):c.play('cello',i,0,'D3' if i%8<6 else 'A2',6.1,.24,.6,-6,a=.8,r=.9);c.play('viola',i,0,'A3',6.1,.2,.6,-9,a=1,r=.9)
    for i,n in enumerate(low):
        if i%2==0:c.play('bass',i,0,m(n)-12 if m(n)>=40 else n,5,.3,.5,-6,a=.3,r=.8)
        c.play('harp',i,0,n,3,.34,.7,-5);c.play('harp',i,2,CH[i][2],2,.26,.7,-6)
    c.tune('oboe',A,0,.4,rev=.7,gain=-3);c.tune('horn',[('D4',2),('F4',1),('A4',3),('G4',2),('E4',1),('F4',3),('G4',2),('F4',1),('E4',2),('C#4',1),('D4',6)],8,.36,rev=.9,gain=-6,a=.1);c.tune('clarinet',B[7:],11,.3,rev=.7,gain=-8)
    return c.out(o,lufs=-24.5,length=3.6,dark=3400)
def coast(o):
    # A beach where time lies down. The waltz has lost a beat and does not miss it.
    c=Cue(20,50,beats=2,sway=.12);ch=[CH[i] for i in(0,1,6,7,0,4,2,3,6,7)]
    for i,k in enumerate(ch):
        b=i*2;c.play('piano',b,0,k[0],5,.3,.8,-1);c.play('piano',b,1.5,k[2],4,.2,.9,-3);c.play('piano',b+1,.75,k[3],4,.18,.9,-3)
        for w,n in(('cello',k[0]),('viola',k[1]),('viola',k[2])):c.play(w,b,0,n,4.1,.16,.9,-10,a=1.4,r=1.2)
        if i%2:c.play('harp',b,1,m(k[1])+24,2,.24,1,-8);c.play('harp',b+1,.5,m(k[3])+12,2,.2,1,-8)
        if i%3==0:c.play('violintrem',b,0,m(k[3])+24,4,.08,1,-20,a=1.5,r=1.2)
    c.tune('clarinet',[('A4',3),('D5',1.5),('F5',3.5),('E5',1),('C5',3),('A4',2),('G4',5)],2,.28,rev=.9,gain=-5);c.tune('flute',[('Bb4',3),('D5',1.5),('F5',3.5),('E5',4)],12,.26,rev=1,gain=-7);return c.out(o,lufs=-25,length=5,dark=3000)
def found(o):
    c=Cue(2,84,sway=0)
    for i,n in enumerate(['D4','A4','D5','F#5','A5','D6']):c.play('harp',0,i*.17,n,3,.5+.04*i,.6)
    bells(c,0,1.2,('F#6','A6'),.5,.3,.8,-9)
    for w,n in(('cello','D3'),('viola','A3'),('viola','F#4'),('violins','D5')):c.play(w,0,.6,n,3,.36,.6,-5,a=.4,r=1.2,swell=.3)
    return c.out(o,False,-19.5,2.8)
def signed(o):
    c=Cue(3,80,sway=0);c.tune('violins',[('A4',1),('D5',1),('F#5',1),('G5',1),('F#5',.5),('E5',.5),('D5',3)],0,.7,rev=.5);c.tune('cello',[('D4',3),('C#4',3),('D4',3)],0,.55,rev=.5,gain=-3)
    for i,k in enumerate([['D3','A3','F#4'],['A2','A3','E4'],['D3','A3','D4']]):
        for w,n in zip(('cello','viola','viola'),k):c.play(w,i,0,n,3.05,.5,.5,-4,a=.12,r=.8,slur=i>0)
        c.play('bass',i,0,m(k[0])-12 if m(k[0])>=40 else k[0],3,.5,.4,-4);[c.play('piano',i,.02*j,n,3,.45,.5,-3) for j,n in enumerate(k)]
    for i,n in enumerate(['D5','F#5','A5','D6']):c.play('harp',2,i*.2,n,3,.5,.6,-2)
    c.play('horn',2,0,'A3',3,.45,.7,-6,a=.1,r=.8);bells(c,2,.9,('D6',),1,.3,.9,-9);return c.out(o,False,-19,2.8)
def dread(o):
    c=Cue(2,60,sway=0)
    for w,n,v in(('bass','D2',.5),('cellotrem','Ab2',.4),('cellotrem','D3',.4),('violatrem','Eb4',.22)):c.play(w,0,0,n,5,v,.7,-3,a=1.4,r=1.6,swell=.4)
    c.play('piano',0,0,'D1',6,.5,.9);c.play('piano',0,2,'Ab1',5,.36,.9);return c.out(o,False,-21,4,2200)
if __name__=='__main__':
    SRC,d,*only=sys.argv[1:];L={}
    for f in(theme,museum,night,village,tension,tender,dawn,canvas,garden,winter,coast,found,signed,dread):
        if only and f.__name__ not in only:continue
        L[f.__name__]=f(f'{d}/{f.__name__}.mp3')
    p=f'{d}/score.json';old=json.load(open(p)) if os.path.exists(p) else {};old.update(L);json.dump(old,open(p,'w'));print(old)
