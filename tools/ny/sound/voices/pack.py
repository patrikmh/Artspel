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
if __name__=='__main__':
  T=takes();pick={}
  for k,v in T.items():
    for t,c in v.items():
      s=[]
      for x,d in c:
        m,r=f0(x);s.append(min(r,9)-abs(len(t)/d-14)*.25)
      pick.setdefault(k,{})[t]=c[int(np.argmax(s))][0]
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
