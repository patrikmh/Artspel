import subprocess,re,os,json,glob
import numpy as np
SR=44100;N=dict(zip(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],range(12)));N.update({'EB':3,'GB':6,'AB':8,'BB':10,'DB':1})
def load(f,ch=1):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;a=np.frombuffer(r,np.float32).copy();return a.reshape(-1,ch)
def onset(a,k=.02,pre=.002):
    e=np.abs(a).max(1);i=np.argmax(e>e.max()*k);return a[max(0,i-int(pre*SR)):]
def f0(a,lo,hi):
    x=a[:,0][int(.08*SR):int(.08*SR)+16384];x=x*np.hanning(len(x));s=np.abs(np.fft.rfft(x,65536*2));f=np.fft.rfftfreq(65536*2,1/SR);best=(0,0)
    for m in np.arange(lo,hi+.01,.1):
        q=440*2**((m-69)/12);v=0
        for h in range(1,9):
            i=int(round(q*h/f[1]));
            if i+3<len(s):v+=np.log1p(s[max(0,i-2):i+3].max()*50)/h**.35
        if v>best[0]:best=(v,m)
    return best[1]
def cut(a,d,fade):
    n=min(len(a),int(d*SR));a=a[:n].copy();k=min(n,int(fade*SR));a[n-k:]*=(np.cos(np.linspace(0,np.pi,k))*.5+.5)[:,None];return a
def write(name,items,rate,ch=1,gap=.06,lead=.25):
    """items: (sound, info). A click right at the start tells the player how much the packing has moved everything."""
    out=[np.zeros((int(lead*SR),ch),np.float32)];c=int(.05*SR);out[0][c:c+24]=.9;out[0][c+24:c+48]=-.9;t=lead;idx=[]
    for a,info in items:idx.append([round(t,4),round(len(a)/SR,3),*info]);out+=[a.astype(np.float32),np.zeros((int(gap*SR),ch),np.float32)];t+=len(a)/SR+int(gap*SR)/SR
    b=np.concatenate(out);p=np.abs(b[int(lead*SR):]).max();b[int(lead*SR):]*=.92/p;o=f'/home/claude/artspel/dist/assets/ny-{name}.mp3';subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','-','-c:a','libmp3lame','-b:a',rate,o],input=b.tobytes(),check=True);print(name,len(items),'sounds %.0f s'%t,os.path.getsize(o)//1024,'kB');return idx
I={}
# Upright for the cellar of 1943.
def midi(n):m=re.match(r'([A-Ga-g][#b]?)(-?\d)',n);return N[m[1].upper()]+12*(int(m[2])+1)
L=[]
for f in sorted(glob.glob('VCSL/Chordophones/Zithers/Upright Piano, Knight/Sustains/*.wav')):
    m=re.search(r'vl(\d)_rr1_(.*)\.wav',f);a=onset(load(f));e=midi(m[2]);L.append((e,int(m[1]),a))
test=[(e,round(f0(a,e-14,e+14),1)) for e,v,a in L if v==2 and 40<e<76][:8];print('upright written/heard',test);shift=int(np.median([round(h-e) for e,h in test]));print('shift',shift)
it=[];peak={v:np.median([np.abs(a).max() for e,q,a in L if q==v]) for v in(1,2)};print(peak)
for e,v,a in sorted(L,key=lambda q:(q[0],q[1])):
    m=e+shift
    if not 26<=m<=88:continue
    it.append((cut(a/peak[2],float(np.interp(m,[28,60,88],[3.4,2.6,1.4])),.7),[m,v]))
I['upright']=write('upright',it,'72k')
L=[]
for f in sorted(glob.glob('VCSL/Chordophones/Zithers/Grand Piano, Steinway B/Sus/*Close*.wav')):
    m=re.search(r'Close_(.*)_vl(\d)_rr1',f);L.append((midi(m[1]),int(m[2]),onset(load(f))))
test=[(e,round(f0(a,e-14,e+14),1)) for e,v,a in L if v==4 and 40<e<76][:6];print('grand',test);shift=int(np.median([round(h-e) for e,h in test]));pk=np.median([np.abs(a).max() for e,v,a in L if v==4]);it=[]
for e,v,a in sorted(L,key=lambda q:(q[0],q[1])):
    m=e+shift
    if 28<=m<=90:it.append((cut(a/pk,float(np.interp(m,[28,60,90],[4.2,3.2,1.6])),.9),[m,1 if v==2 else 2]))
I['grand']=write('grand',it,'72k')
L=[]
for f in sorted(glob.glob('karoryfer.meatbass/Samples/pizz/*.wav')):
    m=re.search(r'/([a-g]b?)(\d)_vl(\d)_rr(\d)',f);L.append((midi(m[1]+m[2]),int(m[3]),int(m[4]),onset(load(f))))
test=[(e,round(f0(a,e-14,e+14),1)) for e,v,r,a in L if v==4 and r==1];print('bass',test);shift=int(np.median([round(h-e) for e,h in test]));pk=np.median([np.abs(a).max() for e,v,r,a in L if v==4]);it=[]
for e,v,r,a in sorted(L,key=lambda q:q[:3]):
    m=e+shift
    if 26<=m<=60:it.append((cut(a/pk,2.1,.8),[m,1 if v==2 else 2,r]))
I['bass']=write('bass',it,'64k')
L=[]
for f in sorted(glob.glob('VCSL/Aerophones/Reed Aerophones/Tenor Saxophone/*/*.wav')):
    k='nv' if 'Non-Vib' in f else 'st' if 'Stacc' in f else 'vb';m=re.search(r'Main_([A-G]#?\d)_(?:vl(\d)|var(\d))',f);L.append((k,midi(m[1]),int(m[2] or 3),onset(load(f),.03,.004)))
test=[(e,round(f0(a,e-14,e+14),1)) for k,e,v,a in L if k=='nv' and v==3][:8];print('tenor',test);shift=int(np.median([round(h-e) for e,h in test]));pk=np.median([np.abs(a).max() for k,e,v,a in L if k=='nv' and v==3]);it=[]
for k,e,v,a in sorted(L,key=lambda q:q[:3]):it.append((cut(a/pk if k!='st' else a/np.abs(a).max()*.9,{'nv':1.7,'st':.5,'vb':2.6}[k],{'nv':.2,'st':.12,'vb':.35}[k]),[e+shift,k,v]))
I['tenor']=write('tenor',it,'72k')
# Drums: the pair over the kit, with some of the microphone in the middle.
def kit(k,extra=0):
    a=load(f'virtuosity_drums/Samples/oh/{k.replace("{m}","oh")}.flac',2);b=load(f'virtuosity_drums/Samples/mid/{k.replace("{m}","mid")}.flac',2);n=min(len(a),len(b));o=a[:n]+.8*b[:n]
    if extra:c=load(f'virtuosity_drums/Samples/kickmic/{k.replace("{m}","kickmic")}.flac',2);n=min(n,len(c));o=o[:n]+extra*c[:n]
    return o
D=[];H=[];
def drum(tag,pat,d,fade,gain=1,extra=0):
    fs=sorted(glob.glob('virtuosity_drums/Samples/mid/'+pat.replace('{m}','mid')+'.flac'),key=lambda f:[int(q) for q in re.findall(r'\d+',os.path.basename(f))]);S=[]
    for f in fs:k=f.split('/mid/')[1][:-5].replace('mid_','{m}_');S.append(onset(kit(k,extra),.03,.001))
    if not S:print('none:',tag);return
    p=max(np.abs(a).max() for a in S)
    for i,a in enumerate(S):
        q=np.abs(a).max()/p;D.append((cut(a/p*gain*(q**-.35),d,fade),[tag,round((i+1)/len(S),2)]))
drum('ride','ride/{m}_ride_ride_vl*',1.9,1.1,.55);drum('bell','ride/{m}_ride_bell_vl*',1.6,.9,.55);drum('flat','flatride/{m}_flatride_ride_vl*',1.5,.9,.5);drum('hat','hh/{m}_hh_closed_vl*',.28,.12,.5);drum('half','hh/{m}_hh_half_vl*',.5,.25,.5);drum('open','hh/{m}_hh_open_vl*',1.1,.6,.5);drum('pedal','hh/{m}_hh_pedal_vl*',.3,.14,.5)
drum('kick','kick/{m}_kick_snoff_vl*',.55,.3,.95,1.2);drum('snare','snare/{m}_snare_center_vl*',.55,.3,.8);drum('soft','snare/{m}_snare_offcenter_vl*',.42,.22,.5);drum('cross','snare/{m}_snare_crossstick_vl*',.32,.18,.7);drum('buzz','snare/{m}_snare_buzz_vl*',.5,.25,.6);drum('rim','snare/{m}_snare_rimshot_vl*',.5,.25,.9);drum('flam','snare/{m}_snare_flam_vl*',.5,.25,.8);drum('high','htom/{m}_htom_center_vl*',.7,.4,.8);drum('low','ltom/{m}_ltom_center_vl*',.9,.5,.85);drum('crash','crash/{m}_crash_crash_vl*',2.6,1.8,.7);drum('roll','snare/{m}_snare_roll_vl*',1.8,.5,.6)
I['kit']=write('kit',D,'112k',2)
json.dump(I,open('index.json','w'));json.dump({k:len(v) for k,v in I.items()},open('n.json','w'))
