# One reel for each voice: a small file per line, and where it begins.
import json,sys,os
from cut import *
from cut import S
import numpy as np
from scipy.signal import firwin2
from concurrent.futures import ThreadPoolExecutor
import treat as MM
A='/home/claude/artspel/'
def f0(x):
  n=2048;out=[]
  for i in range(0,len(x)-n,1024):
    f=x[i:i+n]*np.hanning(n)
    if np.sqrt((f**2).mean())<.012:continue
    c=np.fft.irfft(np.abs(np.fft.rfft(f,2*n))**2)[:n];lo,hi=sr//420,sr//65;k=lo+int(np.argmax(c[lo:hi]))
    if c[k]>.45*c[0]:out.append(12*np.log2(sr/k/100))
  return (np.median(out),np.percentile(out,90)-np.percentile(out,10)) if len(out)>4 else (0,0)
def tuned(x,a=0,hz=196.0):
  # Loretta's note, held the way a singer holds it.
  import parselmouth
  from parselmouth.praat import call
  s=parselmouth.Sound(x.astype(float),sr);m=call(s,'To Manipulation',.01,75,420);p=call(m,'Extract pitch tier');v=s.to_pitch(.01,75,420);T=v.xs();F=v.selected_array['frequency'];on=[(q,f) for q,f in zip(T,F) if f>0 and q>=a]
  if not on:return x
  t0,t1=on[0][0],on[-1][0];med=float(np.median([f for _,f in on]));print('   her note',round(med,1),'Hz',round(t1-t0,2),'s ->',hz)
  call(p,'Remove points between',a,s.duration)
  for q in np.arange(t0,t1,.01):
    u=(q-t0)/max(.01,t1-t0);slide=-1.1*np.exp(-(q-t0)/.07);vib=.22*np.sin(2*np.pi*5.1*(q-t0))*np.clip((u-.35)/.3,0,1);fall=-.5*np.clip((u-.86)/.14,0,1)**2;call(p,'Add point',float(q),float(hz*2**((slide+vib+fall)/12)))
  call([p,m],'Replace pitch tier');return np.asarray(call(m,'Get resynthesis (overlap-add)').values[0],np.float32)
STEP=.92
def together(T):
  # Seven people count down as one: every word on the beat, a hair before or after it.
  M=media();L=json.load(open(S+'nyv/lines.json'));C='Five! Four! Three! Two! One!';rng=np.random.default_rng(1944)
  for k,v in plan.items():
    if C not in L[k]:continue
    for s in v.split():
      q=[l for l in (lines(M[s]) if s in M else []) if len(l)==5 and l[0][0].lower().startswith('five') and l[1][0].lower().startswith('four')]
      if not q:continue
      a=fetch(s,M[s]);w=q[0];o=np.zeros(int((4*STEP+1.15)*sr),np.float32)
      for i,(_,b,e) in enumerate(w):
        lo=w[i-1][2] if i else b-.12;hi=w[i+1][1] if i<4 else e+.4;x,y=tidy(a,b,e,max(lo,b-.10),min(hi,e+.22));y=min(y,x+STEP*.97);c=a[int(x*sr):int(y*sr)].copy();n=min(len(c)//3,int(.03*sr));c[:120]*=np.linspace(0,1,120);c[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**2
        z=int((.06+i*STEP+rng.normal(0,.013))*sr)-int(.05*sr);z=max(0,z);c=c[:len(o)-z];o[z:z+len(c)]+=c
      T[k][C]=[(o,len(o)/sr)];print('   on the beat:',k,[round(e-b,2) for _,b,e in w])
  return T
if __name__=='__main__':
  T=together(takes());pick={}
  for k,v in T.items():
    for t,c in v.items():
      s=[]
      for x,d in c:
        m,r=f0(x);s.append(min(r,9)-abs(len(t)/d-14)*.25)
      pick.setdefault(k,{})[t]=c[int(np.argmax(s))][0]
  # She hums the same note both times: the fifth, which suits every bar of a blues in C.
  h=pick['loretta'];h['Mmm.']=tuned(h['Mmm.'],hz=196.0);w=h['It goes like this. Mmm.'];n=int(.92*sr);u=w[:n].copy();u[-900:]*=np.linspace(1,0,900);m=h['Mmm.'][:int(1.72*sr)].copy();m[-9000:]*=np.cos(np.linspace(0,np.pi/2,9000))**2
  h['It goes like this. Mmm.']=np.concatenate([u,np.zeros(int(.16*sr),np.float32),m*(np.sqrt((u**2).mean())/np.sqrt((m**2).mean())*.8)]).astype(np.float32)
  tone={k:MM.ltas(np.concatenate(list(v.values()))) for k,v in pick.items()};every=np.mean(list(tone.values()),0);bank={};total=0
  os.makedirs(S+'nyv/out',exist_ok=True)
  for k,v in pick.items():
    g=np.clip((every-tone[k])*np.interp(np.log2(MM.F),[7,9.4,10.5],[.1,.25,.6]),-4,4);g=np.where((tone[k]<-26)|(MM.F>11500),np.minimum(g,0),g);g=np.convolve(np.pad(g,1,'edge'),[.25,.5,.25],'valid')
    fir=firwin2(1025,[0,60,*MM.F,sr/2],[0,.4,*10**(g/20),10**(g[-1]/20)],fs=sr)
    names=[t for t in json.load(open(S+'nyv/lines.json'))[k] if t in v]
    with ThreadPoolExecutor(4) as ex:X=list(ex.map(lambda t:MM.enc(MM.treat(v[t],fir,-18.5)),names))
    o=0;b={}
    with open(S+f'nyv/out/v-ny-{k}.mp3','wb') as f:
      for t,(p,d) in zip(names,X):f.write(p);b[t]=[o,round(d,3),len(p)];o+=len(p)
    bank[k]=b;total+=o;print(k,len(b),'lines',round(sum(q[1] for q in b.values()),1),'s',o//1024,'kB  eq',np.round(g[[4,10,16,22,27]],1))
  open(A+'src/ny/voicebank.js','w').write('// Written by tools/ny/sound/voices: every line of the last night of 1943 is a\n// small file of its own inside the reel. First byte, seconds, bytes.\nexport const takes='+json.dumps(bank,ensure_ascii=False,separators=(',',':'))+';\n')
  import shutil,glob
  for f in glob.glob(S+'nyv/out/v-ny-*.mp3'):shutil.copy(f,A+'dist/assets/')
  print(total/1e6,'MB')
