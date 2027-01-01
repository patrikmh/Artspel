s=open('/tmp/claude-0/s/734925845647/scratchpad/smp/pack.py').read();exec(s[:s.index("I={}")])
from scipy.signal import butter,sosfilt,sosfiltfilt
R=np.random.RandomState(43)
def band(x,lo,hi,o=3):
    if lo and hi:q=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo:q=butter(o,lo,'high',fs=SR,output='sos')
    else:q=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(q,x)
t_=lambda d:np.arange(int(d*SR))/SR
env=lambda t,a,d:np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)/d)
nz=lambda d:R.randn(int(d*SR))
def norm(x,p=.8):return (x/np.abs(x).max()*p).astype(np.float32)[:,None]
def room(x,d=.5,mix=.18):
    n=int(d*SR);h=R.randn(n)*np.exp(-np.arange(n)/SR/(d*.22));h=band(h,300,5000);h/=np.sqrt((h**2).sum());y=np.convolve(x,h)[:len(x)+n//2];x=np.pad(x,(0,len(y)-len(x)));return x+mix*y*np.abs(x).max()/max(1e-9,np.abs(y).max())*1.2
def horn(f,d,bright=1800):
    t=t_(d);x=sum(((t*q*(1+.0015*np.sin(2*np.pi*5*t)))%1-.5)+.4*((t*q*1.004)%1-.5) for q in f);x=np.tanh(band(x,120,bright)*1.8)+.05*band(nz(d),800,3000);e=np.minimum(1,t/.018)*np.minimum(1,(d-t)/.05);return x*e
def click(d=.05,f=(1900,3300,5200),k=.004,n=.6):
    t=t_(d);return sum(np.sin(2*np.pi*q*t+i)*np.exp(-t/(k*(1+.6*i))) for i,q in enumerate(f))*.4+n*band(nz(d),1500,9000)*np.exp(-t/.003)
def bellx(f,d=1.2,k=.5):
    t=t_(d);return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t/(k/r**.6)) for r,a in((1,1),(2.02,.6),(2.77,.45),(4.1,.3),(5.43,.2)))*np.minimum(1,t/.001)
S=[];add=lambda n,x,p=.8:S.append((norm(x,p),[n]))
V='VCSL/Idiophones/Struck Idiophones/'
def vc(pat,i=0,d=1.2,f=.5):
    l=sorted(glob.glob(V+pat));a=onset(load(l[min(i,len(l)-1)]),.03,.001);return cut(a,d,f)[:,0]
for i in(0,2):add('anvil',vc('Anvil/*Mid*.wav',i,.9,.5))
for i in(0,1):add('triangle',vc('Triangles/Triangle1_Hit_v2_rr*_Mid.wav',i,1.6,.8))
for i in(0,3,5):add('clap',vc('Claps/*.wav',i,.35,.2))
for i in(0,2):add('shaker',vc('Shaker, Small/*.wav',i,.25,.1))
for i in(0,1):add('tamb',vc('Tambourine 1/*Hit*.wav',i,.5,.3))
add('chime',vc('Tubular Bells 1/chimes_C*_f*_rr1.wav',0,4.5,2.5));add('chime2',vc('Tubular Bells 1/chimes_G*_f*_rr1.wav',0,4.5,2.5));add('chime3',vc('Tubular Bells 1/chimes_D*_f*_rr1.wav',0,4.5,2.5))
# A horn with two notes, as they had them.
add('horn',room(np.concatenate([horn((349,440),.13),np.zeros(int(.05*SR)),horn((349,440),.22)])));add('honk',room(horn((349,440),.16)))
add('ship',room(np.concatenate([horn((69.3,103.8),1.5,520)]),1.2,.5),.9)
# Newspaper: many small cracks inside a flap.
for i in range(2):
    d=.24;t=t_(d);x=band(nz(d),900,8000)*np.exp(-((t-.05)/.045)**2);m=np.repeat(R.rand(int(d*420)+2)>.55,SR//420)[:len(t)];x=x*(.25+m)+.7*band(nz(d),200,900)*np.exp(-((t-.03)/.03)**2);add('paper',x)
# Typewriter: the key, the type, the paper behind it — and the bell.
for i in range(4):x=click(.09,(1500+R.rand()*500,2900+R.rand()*600,4700),.005,.9);y=np.zeros(int(.11*SR));y[:len(x)]+=x;z=click(.05,(900,2100,3600),.003,.5)*.4;o=int(.028*SR);y[o:o+len(z)]+=z;add('key',y+.25*band(np.pad(nz(.02),(0,len(y)-int(.02*SR))),80,400))
add('ding',bellx(2350,1.1,.42));t=t_(.34);x=np.zeros(len(t))
for i in range(11):o=int((.012+i*.024)*SR);c=click(.02,(1200,2600,4200),.0025,.8);x[o:o+len(c)]+=c*(.5+.4*R.rand())
add('return',x+.10*band(nz(.34),1500,6000))
for i in range(2):d=.36;t=t_(d);e=np.sin(np.pi*np.minimum(1,t/d))**1.6;m=1+.5*np.sin(2*np.pi*31*t+R.rand()*6);add('broom',band(nz(d),1800,7000)*e*m+.35*band(nz(d),500,1500)*e**2)
# The telephone: two bells and a clapper, twenty times a second. And a dial.
d=1.3;t=t_(d);x=np.zeros(len(t));
for i in range(24):o=int(i*.045*SR);b=bellx((1180,1420)[i%2],.5,.20);b=b[:len(x)-o];x[o:o+len(b)]+=b
add('ring',room(x*np.minimum(1,(d-t)/.3)));t=t_(.52);x=np.zeros(len(t))
for i in range(9):o=int((.06+i*.046)*SR);c=click(.022,(700,1700,3100),.0025,.7);x[o:o+len(c)]+=c
add('dial',x+.06*band(nz(.52),800,3000))
# A pigeon: the chest, and then the wings.
d=.62;t=t_(d);f=330+70*np.sin(np.pi*t/d)+18*np.sin(2*np.pi*22*t);x=np.sin(2*np.pi*np.cumsum(f)/SR)*(.6+.4*np.sin(2*np.pi*22*t))*np.sin(np.pi*t/d)**.7;add('coo',x+.2*np.sin(4*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/d))
d=.75;t=t_(d);x=np.zeros(len(t))
for i in range(8):o=int((.02+i*.082-.0022*i*i)*SR);n=int(.055*SR);q=band(nz(.055),500,3800)*np.sin(np.pi*np.arange(n)/n)**1.5;q=q[:len(x)-o];x[o:o+len(q)]+=q*(1-.08*i)
add('wings',x)
# Doors, steps, tape, neon, a cork and a match.
def steps(kind):
    d=.20;t=t_(d);h=band(nz(d),90,420)*np.exp(-t/.018)+.5*band(nz(d),1200,4200)*np.exp(-t/.010);o=int(.055*SR);s=np.zeros(len(t));q=band(nz(d),400,2600)*np.exp(-t/.016)*.55;s[o:]+=q[:len(t)-o];w=band(nz(d),2500,9000)*np.exp(-((t-.05)/.045)**2)*(.35 if kind=='wet' else .0);return h+s+w
for i in range(5):add('step',steps('dry'),.55)
for i in range(5):add('splash',steps('wet'),.6)
d=.42;t=t_(d);x=band(nz(d),1200,9000)*(np.repeat(R.rand(int(d*900)+2),SR//900)[:len(t)]**2)*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.03);add('tape',x*(.6+.8*t/d));d=.12;t=t_(d);add('press',band(nz(d),150,1600)*np.exp(-t/.016))
d=.9;t=t_(d);x=np.zeros(len(t))
for a,b in((.0,.03),(.11,.02),(.16,.05),(.33,.03),(.42,.5)):o=int(a*SR);n=int(b*SR);q=np.tanh(3*np.sin(2*np.pi*120*np.arange(n)/SR))*.5+.7*R.randn(n)*np.exp(-np.arange(n)/SR/.01);x[o:o+n]+=q[:len(x)-o]
add('neon',band(x,100,7000)*np.minimum(1,(d-t)/.4));d=.7;t=t_(d);x=band(nz(d),60,240)*np.exp(-t/.07)*2+.4*band(nz(d),300,2400)*np.exp(-t/.03);o=int(.12*SR);x[o:]+=(.5*band(nz(d),400,3000)*np.exp(-t/.012))[:len(t)-o];add('door',room(x,.8,.3))
d=.5;t=t_(d);add('cork',np.sin(2*np.pi*(420+900*np.exp(-t/.012))*t)*np.exp(-t/.022)+.5*band(nz(d),900,5000)*np.exp(-t/.05));d=1.4;t=t_(d);add('match',band(nz(d),1500,9000)*(np.exp(-t/.05)+.35*np.exp(-((t-.25)/.16)**2)+.10*np.exp(-t/.6)))
d=1.8;t=t_(d);add('steam',band(nz(d),1200,9000)*np.sin(np.pi*np.minimum(1,t/d))**.8);d=3.2;t=t_(d);add('train',band(nz(d),30,130)*np.sin(np.pi*t/d)**1.2*(1+.7*np.sin(2*np.pi*3.4*t)**6)+.12*band(nz(d),900,2600)*np.sin(np.pi*t/d)**3)
d=2.6;t=t_(d);e=np.exp(-((t-1.2)/.55)**2);add('car',band(nz(d),500,6000)*e+.8*band(nz(d),50,200)*e+.15*np.sin(2*np.pi*(95-22*np.tanh((t-1.2)*3))*t)*e)
d=.5;t=t_(d);add('coin',bellx(3900,.5,.10)+.6*np.pad(bellx(4700,.42,.08),(int(.08*SR),0))[:len(t)]);d=.35;t=t_(d);add('spark',band(nz(d),2500,12000)*(np.repeat(R.rand(int(d*240)+2)>.6,SR//240)[:len(t)])*np.exp(-t/.14))
d=1.1;t=t_(d);x=np.zeros(len(t))
for i in range(5):o=int(i*.19*SR);n=int(.15*SR);q=np.sin(np.pi*np.arange(n)/n)**2*band(R.randn(n),500,2500);x[o:o+n]+=q[:len(x)-o]
add('crank',x)
# A cat that is asleep on a piano: in and out, some twenty-six strokes a second.
d=3.4;t=t_(d);u=(t%1.7)/1.7;in_=u<.45;rate=np.where(in_,27.5,24.);a=np.where(in_,np.sin(np.pi*np.clip(u/.45,0,1))**.6*.62,np.sin(np.pi*np.clip((u-.47)/.53,0,1))**.5)*np.minimum(1,t/.25)*np.minimum(1,(d-t)/.5);ph=np.cumsum(rate)/SR%1;e=np.exp(-ph*5.5)
add('purr',(e*(band(nz(d),110,420)+.42*band(nz(d),420,1500))+.05*band(nz(d),900,4200)*(.4+.6*e))*a);idx=write('street',S,'80k')
# ——— The air of the city: a loop of twenty-eight seconds without a seam ———
L=28;n=L*SR;f=np.fft.rfftfreq(n,1/SR)
def loop(shape,seed):
    r=np.random.RandomState(seed);s=np.exp(1j*2*np.pi*r.rand(len(f)))*shape;s[0]=0;x=np.fft.irfft(s,n);return x/x.std()
T_=np.arange(n)/SR;slow=lambda k,p:.5+.5*np.sin(2*np.pi*k*T_/L+p);pink=1/np.maximum(f,20)**.5
chan=[]
for c in(0,1):
    rumble=loop(pink*(f<160)*(f>28)*np.exp(-((f-60)/60)**2),11+c)*.30;wash=loop(pink*np.exp(-((np.log2(np.maximum(f,1)/900))/1.4)**2),21+c)*.10*(.7+.5*slow(3,c*.7)*slow(5,1));tyres=loop(pink*(f>1500)*np.exp(-((np.log2(np.maximum(f,1)/3600))/1.0)**2),31+c)*.075*(slow(2,2+c*.5)**3+slow(3,4-c*.4)**4*.8+.12)
    talk=loop(pink*np.exp(-((np.log2(np.maximum(f,1)/520))/.6)**2),41+c)*.05*(.4+.6*slow(4,1+c))*(1+.6*loop((f>2)*(f<6)*1.,51+c)).clip(0,3);x=rumble+wash+tyres+talk;chan.append(x)
B=np.stack(chan,1);r=np.random.RandomState(9)
def put(x,at,g,pan=0.):
    i=int(at*SR)
    for c in(0,1):k=np.sqrt(.5*(1+(pan if c else -pan)));j=(np.arange(len(x))+i)%n;np.add.at(B[:,c],j,x*g*k)
for at,g,p in((3.1,.05,-.6),(9.4,.035,.7),(16.2,.045,.3),(22.7,.03,-.8)):put(band(np.pad(horn((311+40*r.rand(),392+30*r.rand()),.28),(0,SR)),200,1100),at,g*3,p)
put(band(horn((61.7,92.5),2.4,400),40,400),12.6,.22,-.4)
for i in range(70):q=t_(.05);d_=np.sin(2*np.pi*(900+1800*r.rand())*q*(1+2*q))*np.exp(-q/.008);put(d_,r.rand()*L,.05+.07*r.rand(),r.rand()*2-1)
B=B/np.abs(B).max()*.8;o='/home/claude/artspel/dist/assets/ny-air.mp3';pad=int(.6*SR);C=np.concatenate([B[-pad:],B,B[:pad]]);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','80k',o],input=C.astype(np.float32).tobytes(),check=True);print('air',os.path.getsize(o)//1024,'kB')
I=json.load(open('index.json'));I['street']=idx;json.dump(I,open('index.json','w'));print([q[2] for q in idx])
