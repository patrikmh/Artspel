# From the recorded scenes to one clean clip per line. Word times come with the takes.
import json,glob,os,subprocess,sys,re
import numpy as np
S='/tmp/claude-0/s/734925845647/scratchpad/';sys.path.insert(0,S)
sr=44100
R='/root/.claude/projects/-home-claude/5ebba4c2-7500-505d-b5bf-ddce610c1a67/tool-results/'
plan={'piet':'Ay8OL3UehctB7Wv2IuEY 7cFFBSbnSoNtFFg4O848 9bK7XreXPSTjzklsBUVv aXhUkAcPurQLQ8OVHmlk 57VVIXqCLbU414mtf15n SXVLdcWZuW845nizGdPb DoSKtYjrpyWTyZ9qRG1K l6YfMcL0wNKNWkf424wj f5fv3i6mMJNXbM0oLveF 4D1ecm0OnFluSIs8fpLh jRpZqdM9HCFwORYDFpIV kISNaC1RClWnh7x5vbkP','ada':'US8kaUvRR29dT1JpaKv0','june':'BVfL6ysos85ygqmYfNXB q3iqyUttaJbNpBEFrV3y','ruth':'O3NKKthIxqORqMsLA93e','gus':'UXaqBEAcLJ9d9JcpEu0R','dot':'FBlHdS3Eh3PpwO5unQZL','sal':'Q6cTRuQIAce22p5TDOeU','harriet':'hSfLJQCgQan7AMnjdDao','clarence':'EFIYTUKweQ5BG9tAugmb','loretta':'bqdxhkUIa5qYp4pm02gI ph87vgNdFteiFRcIUpuf qg7o6NvxN2keMAcc8fuc','abe':'zZNJKuc96D5hMlYcFeRF','eddie':'siGPUqt3CzRflCZAN8Ag','willem':'CnEaG7fPbUlrCSf5H0bA','tomasz':'TSc1jX3L6B4PSDvSuxfG','ferrante':'dMRQKjQV7wHq6cWIwOmD','ellis':'C9mYQGGhBgkGbdAO0cYi'}
def media():
  out={}
  for f in glob.glob(R+'*.txt'):
    t=open(f).read()
    if 'GO1T02LZ33exnlnQastk' not in t or '"words"' not in t:continue
    try:d=json.loads(t[t.index('{'):])
    except Exception:continue
    for m in d.get('media',[]):
      if m.get('words'):
        sid=m['url'].split('content_generation/')[1].split('/')[0]
        # The newest links live the longest.
        if sid not in out or os.path.getmtime(f)>out[sid][0]:out[sid]=(os.path.getmtime(f),m)
  return {k:v[1] for k,v in out.items()}
def fetch(sid,m):
  p=S+f'nyv/raw/{sid}.mp3'
  if not os.path.exists(p) or os.path.getsize(p)<2000:subprocess.run(['curl','-sS','--fail','-m','60','-o',p,m['url']],check=True)
  return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
def lines(m):
  # Words grouped by the long pauses; directions in brackets are not spoken.
  out=[];cur=[];inside=False;tag='';mark=0
  for w in m['words']:
    if w.get('type')!='word':continue
    t=w['text'].strip()
    if inside or t.startswith('['):
      if not inside:tag=''
      inside=True;tag+=' '+t
      # A direction may be glued to the next one or to the first word.
      if t.endswith(']') or ']' in t and not t.rsplit(']',1)[1].startswith('['):
        rest=t.rsplit(']',1)[1]
        inside=False
        if 'long pause' in tag:
          if cur:out.append(cur);cur=[]
          mark=w['end']
        if rest:cur.append([rest,w['start'],w['end']])
      continue
    cur.append([t,w['start'],w['end']])
  if cur:out.append(cur)
  return out
if __name__=='__main__':
  M=media();print(len(M),'takes with word times');miss=[(k,s) for k,v in plan.items() for s in v.split() if s not in M];print('missing',miss)
  L=json.load(open(S+'nyv/lines.json'))
  for k,v in plan.items():
    for s in v.split():
      if s in M:print(k,s,[' '.join(w[0] for w in l)[:26]+f' {l[0][1]:.2f}-{l[-1][2]:.2f}' for l in lines(M[s])][:3],len(lines(M[s])))

def envdb(a,H=220):
  n=len(a)//H;return 20*np.log10(np.sqrt((a[:n*H].reshape(n,H)**2).mean(1)+1e-12))
def silent(a,texts):
  """No word times: choose the pauses that give every line the length its words ask for."""
  e=np.convolve(envdb(a),np.ones(9)/9,'same');top=np.percentile(e,95);quiet=e<top-34;f=sr/220;runs=[];i=0
  while i<len(e):
    if quiet[i]:
      j=i
      while j<len(e) and quiet[j]:j+=1
      if (j-i)/f>.28:runs.append((i/f,j/f))
      i=j
    else:i+=1
  on=np.nonzero(~quiet)[0];s0,s1=on[0]/f,on[-1]/f;runs=[r for r in runs if r[0]>s0 and r[1]<s1];n=len(texts)
  # Seconds that a line should take: letters, and a little for every full stop.
  want=np.array([len(re.sub(r'\W','',t))/14.5+.42*len(re.findall(r'[.?!,]',t)[:-1])+.25 for t in texts]);speech=(s1-s0)-0
  best={(0,-1):(0,None)};K=len(runs)
  for k in range(1,n):
    for r in range(K):
      c=min(((v[0]+abs(np.log(max(.2,runs[r][0]-(runs[p][1] if p>=0 else s0))/want[k-1]))*2.2-min(1.6,runs[r][1]-runs[r][0])*1.3,p) for (q,p),v in best.items() if q==k-1 and p<r),default=None)
      if c:best[(k,r)]=c
  end=min(((v[0]+abs(np.log(max(.2,s1-runs[r][1])/want[-1]))*2.2,r) for (q,r),v in best.items() if q==n-1),default=None)
  cut=[];r=end[1];k=n-1
  while k>0:cut.append(runs[r]);r=best[(k,r)][1];k-=1
  cut=cut[::-1];a0=[s0]+[c[1] for c in cut];a1=[c[0] for c in cut]+[s1];return list(zip(a0,a1))
def tidy(a,s,e,lo,hi):
  """From where the first word begins to where the last one has rung out."""
  E=envdb(a);f=sr/220;i,j=int(s*f),int(e*f);pk=np.percentile(E[i:j+1],95);th=pk-40
  while i>int(lo*f)+1 and E[i-1]>th:i-=1
  while j<min(len(E)-2,int(hi*f)-1) and E[j+1]>th-4:j+=1
  return max(lo,i/f-.05),min(hi,j/f+.14)
def takes():
  """id -> line text -> list of (samples, seconds)"""
  import re as _r
  L=json.load(open(S+'nyv/lines.json'));M=media();out={}
  groups={'piet':[q for q in [(0,9),(9,21),(21,31),(31,42),(42,52),(52,54)] for _ in (0,1)],'june':[(0,12),(12,13)],'loretta':[(0,6),(6,7),(6,7)]}
  norm=lambda t:_r.sub(r'[^a-z0-9]','',t.lower())
  urls={}
  for f in glob.glob(R+'*.txt'):
    t=open(f).read()
    if 'GO1T02LZ33exnlnQastk' not in t:continue
    try:d=json.loads(t[t.index('{'):])
    except Exception:continue
    for m in d.get('media',[]):urls[m['url'].split('content_generation/')[1].split('/')[0]]=m
  for k,v in plan.items():
    texts=L[k]
    for n,s in enumerate(v.split()):
      if s not in urls:print('no take',k,s);continue
      a=fetch(s,urls[s]);lo,hi=groups[k][n] if k in groups else (0,len(texts));T=texts[lo:hi]
      if s in M:
        q=lines(M[s]);got=[norm(' '.join(w[0] for w in l)) for l in q];assert len(q)==len(T),(k,s,len(q),len(T))
        for g,t in zip(got,T):
          if g!=norm(t):print('differs',k,g[:40],norm(t)[:40])
        span=[(l[0][1],l[-1][2]) for l in q]
      else:span=silent(a,T)
      for i,(b,e) in enumerate(span):
        l=span[i-1][1]+.02 if i else 0;h=span[i+1][0]-.02 if i<len(span)-1 else len(a)/sr;x,y=tidy(a,b,e,l,h);out.setdefault(k,{}).setdefault(T[i],[]).append((a[int(x*sr):int(y*sr)],y-x))
  return out
