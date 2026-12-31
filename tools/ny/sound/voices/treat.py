# one take, one treatment: tone, noise, hiss, dynamics, level. Encoded once.
import json,os,re,subprocess,sys
import numpy as np, pyloudnorm as pyln
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import firwin2,fftconvolve,butter,sosfilt,sosfiltfilt,resample_poly
sr=44100
M=pyln.Meter(sr,block_size=.2);F=np.geomspace(100,14000,29)
def lufs(x):return M.integrated_loudness(np.pad(x,(0,max(0,int(.42*sr)-len(x)))))
def ltas(x):
  n=2048;k=len(x)//n;f=x[:k*n].reshape(k,n);e=(f**2).mean(1);f=f[e>np.percentile(e,95)*.02]
  p=(np.abs(np.fft.rfft(f*np.hanning(n),axis=1))**2).mean(0);q=np.fft.rfftfreq(n,1/sr);out=[]
  for c in F:
    m=(q>c/2**(1/4))&(q<c*2**(1/4));out.append(p[m].mean() if m.any() else p[np.argmin(abs(q-c))])
  o=10*np.log10(np.array(out)+1e-12);return o-o[(F>250)&(F<3000)].mean()
def smooth(g,at,rl,hop):
  # block gains in dB with attack and release
  o=np.empty_like(g);a=np.exp(-hop/at);r=np.exp(-hop/rl);y=0
  for i,x in enumerate(g):
    c=a if x<y else r;y=c*y+(1-c)*x;o[i]=y
  return o
H=110
def block(x):n=int(np.ceil(len(x)/H));e=np.pad(x,(0,n*H-len(x))).reshape(n,H);return np.sqrt((e**2).mean(1)+1e-12)
def apply(x,g):return x*10**(np.interp(np.arange(len(x)),np.arange(len(g))*H+H/2,g)/20)
def treat(x,fir,target,look=True):
  x=fftconvolve(x,fir,'same');x=x*10**((-18-lufs(x))/20)
  e=20*np.log10(np.convolve(block(x),np.ones(6)/6,'same'))
  # the room goes down between the words, never off
  g=np.clip((e+46)*.6,-9,0);x=apply(x,smooth(g,.05,.012,H/sr) if False else np.convolve(g,np.hanning(14)/np.hanning(14).sum(),'same'))
  # hiss: only when the band above five thousand rules the sound
  b=butter(4,[4800/(sr/2),11000/(sr/2)],'band',output='sos');s=sosfiltfilt(b,x);es=20*np.log10(block(s));ef=20*np.log10(block(x))
  over=np.maximum(0,es-np.maximum(ef-6,-31));g=-np.minimum(8,over*.75);x=x-s+apply(s,smooth(g,.0015,.05,H/sr))
  # dynamics: 2.6 to 1 above the average, gentle
  e=20*np.log10(np.sqrt(np.convolve(block(x)**2,np.ones(8)/8,'same')));g=-np.maximum(0,e+20)*(1-1/2.6);g=np.concatenate([g[2:],g[-2:]]) ;x=apply(x,smooth(g,.006,.13,H/sr))
  for _ in range(3):
    x=x*10**((target-lufs(x))/20)
    up=np.abs(resample_poly(x,4,1));n=int(np.ceil(len(x)/H));pk=np.pad(up,(0,n*H*4-len(up))).reshape(n,H*4).max(1);need=np.minimum(0,-1.6-20*np.log10(pk+1e-9))
    if need.min()>-.05:break
    w=np.minimum.reduce([np.roll(need,k) for k in(-2,-1,0,1,2)]);x=apply(x,np.convolve(np.pad(w,2,'edge'),np.ones(5)/5,'valid'))
  e=20*np.log10(block(x));on=np.where(e>-47)[0];x=x[max(0,on[0]*H-int(.06*sr)):on[-1]*H+int(.17*sr)].copy()
  a=int(.004*sr);z=min(int(.05*sr),len(x)//4);x[:a]*=np.linspace(0,1,a);x[-z:]*=np.cos(np.linspace(0,np.pi/2,z))**2;return x
def gap(id,i,x):
  return x
def enc(x):
  y=resample_poly(x,320,441);p=subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','32000','-ac','1','-i','-','-c:a','libmp3lame','-b:a','64k','-compression_level','0','-map_metadata','-1','-id3v2_version','0','-write_id3v1','0','-f','mp3','-'],input=y.astype(np.float32).tobytes(),capture_output=True,check=True).stdout
  assert p[0]==0xff,p[:4];return p,len(y)/32000
