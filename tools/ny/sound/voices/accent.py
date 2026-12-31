# The same question, phone by phone: a forced alignment says where each r and
# each aw is, and the formants there say how it was spoken.
import json,sys,re,subprocess
import numpy as np, parselmouth
from pocketsphinx import Decoder,Config,get_model_path
sys.path.insert(0,'/tmp/claude-0/s/734925845647/scratchpad/cast')
from accent import media,fetch
mp=get_model_path();V=json.load(open('/tmp/claude-0/s/734925845647/scratchpad/cast/voices.json'))
D={}
for l in open(mp+'/en-us/cmudict-en-us.dict'):
  w,*p=l.split();D.setdefault(re.sub(r'\(\d+\)','',w),' '.join(p))
D.update({"i’ll":'AY L','loretta':'L AO R EH T AH','webb':'W EH B','ya':'Y AH',"sittin’":'S IH T IH N','sheridan':'SH EH R IH D AH N','1944':'N AY N T IY N F AO R T IY F AO R','1981':'N AY N T IY N EY T IY W AH N','jelly':'JH EH L IY'})
def norm(t):
  t=t.lower().replace('’',"'");t=re.sub(r"[^a-z0-9' -]",'',t);return [x.strip("'") if x.strip("'") in D or x not in D else x for x in t.replace('-',' ').split()]
def dec():
  d=Decoder(Config(hmm=mp+'/en-us/en-us',dict=mp+'/en-us/cmudict-en-us.dict',lm=None,loglevel='FATAL',beam=1e-100,wbeam=1e-80,pbeam=1e-100))
  for w,p in D.items():
    if d.lookup_word(w) is None:
      try:d.add_word(w,p,True)
      except Exception:pass
  return d
DE=None
def align(wav,words):
  """word list with rough times -> phones with times"""
  global DE
  DE=DE or dec();x=parselmouth.Sound(wav);pcm=(np.clip(x.values[0],-1,1)*32767).astype(np.int16);out=[];sr=16000
  # In pieces, split at the pauses.
  part=[[]]
  for w in words:
    if part[-1] and w[1]-part[-1][-1][2]>.28:part.append([])
    part[-1].append(w)
  for p in part:
    toks=[q for w in p for q in norm(w[0])]
    toks=[t if DE.lookup_word(t) else t.replace("'",'') for t in toks];toks=[t for t in toks if DE.lookup_word(t)]
    if not toks:continue
    a=max(0,int((p[0][1]-.08)*sr));b=min(len(pcm),int((p[-1][2]+.12)*sr));seg=pcm[a:b].tobytes()
    try:
      DE.set_align_text(' '.join(toks));DE.start_utt();DE.process_raw(seg,full_utt=True);DE.end_utt()
      DE.set_alignment();DE.start_utt();DE.process_raw(seg,full_utt=True);DE.end_utt()
      for w in DE.get_alignment():
        ph=[(q.name,a/sr+q.start*.01,a/sr+(q.start+q.duration)*.01) for q in w];out.append((re.sub(r'\(\d+\)','',w.name),ph))
    except Exception as e:pass
  return out
VOW={'AA','AE','AH','AO','AW','AY','EH','ER','EY','IH','IY','OW','OY','UH','UW'}
def spoken(m):
  o=[];inside=False
  for w in m['words']:
    if w.get('type')!='word':continue
    t=w['text'].strip()
    if inside or t.startswith('['):
      inside=True
      if ']' in t and not t.rsplit(']',1)[1].startswith('['):
        inside=False;t=t.rsplit(']',1)[1]
        if not t:continue
      else:continue
    o.append((t,w['start'],w['end']))
  return o
def study(sid,m):
  w=fetch(sid,m);s=parselmouth.Sound(w);v=m['voice'];lab=(V.get(v['voice_id'],{}).get('labels') or {});sex=(lab.get('gender') or lab.get('Gender') or '').lower()
  if not sex:
    f=s.to_pitch(None,65,400).selected_array['frequency'];f=f[f>0];sex='female' if np.median(f)>175 else 'male'
  F=s.to_formant_burg(None,5,5500 if sex=='female' else 5000,.025,50);al=align(w,spoken(m));r=[];aw=[];ah=[];ae=[];base=[]
  def fm(a,b,k):
    q=[F.get_value_at_time(k,t) for t in np.linspace(a,b,7)];q=[z for z in q if z==z];return np.median(q) if q else np.nan
  for name,ph in al:
    for i,(p,a,b) in enumerate(ph):
      n=ph[i+1] if i+1<len(ph) else None;P=ph[i-1] if i else None;d=b-a
      if p=='ER' or p=='R' and P and P[0] in VOW and (n is None or n[0] not in VOW):r.append((name,fm(a+.25*d,b-.1*d,3),fm(a+.25*d,b-.1*d,2)))
      elif p in VOW and not(n and n[0]=='R') and d>=.05:
        base.append(fm(a+.3*d,b-.3*d,3))
        if p=='AO':aw.append((name,fm(a+.2*d,b-.4*d,1),fm(a+.2*d,b-.4*d,2)))
        if p in('AA',):ah.append((name,fm(a+.3*d,b-.3*d,1),fm(a+.3*d,b-.3*d,2)))
        if p=='AE':ae.append((name,fm(a+.3*d,b-.3*d,1),fm(a+.3*d,b-.3*d,2)))
  B=np.nanmedian(base) if base else np.nan;return v['name'],sex,B,r,aw,ah,ae
if __name__=='__main__':
  M=media();rows=[]
  for sid in sys.argv[1:]:
    if sid not in M:print('no',sid);continue
    n,sex,B,r,aw,ah,ae=study(sid,M[sid]);R=np.nanmean([x[1] for x in r])/B if r else np.nan;gap=np.nanmean([x[1]-x[2] for x in r]) if r else np.nan
    A1=np.nanmean([x[1] for x in aw]) if aw else np.nan;A2=np.nanmean([x[2] for x in aw]) if aw else np.nan;C1=np.nanmean([x[1] for x in ah+ae]) if ah+ae else np.nan
    rows.append((R,n,sex,len(r),gap,A1,A2,C1,A1/C1,r,aw))
  for R,n,sex,k,gap,A1,A2,C1,q,r,aw in sorted(rows,key=lambda z:-z[0]):
    print(f'{n[:36]:36s} {sex[:1]} r {R:.2f} gap {gap:5.0f} (n={k}) | aw F1 {A1:.0f} F2 {A2:.0f} open {C1:.0f} ratio {q:.2f} |',' '.join(f'{a}:{b:.0f}' for a,b,c in r)[:120])
