import json,re,subprocess
from pocketsphinx import Decoder,Config,get_model_path
S='/tmp/claude-0/s/734925845647/scratchpad/';mp=get_model_path();D={}
for l in open(mp+'/en-us/cmudict-en-us.dict'):
  w,*p=l.split();D.setdefault(re.sub(r'\(\d+\)','',w),p)
num={'1944':'nineteen forty four','1981':'nineteen eighty one','1940':'nineteen forty'}
def norm(t):
  for a,b in num.items():t=t.replace(a,b)
  return re.sub(r"[^a-z' ]"," ",t.lower().replace('’',"'").replace('-',' ')).split()
bank=json.loads(open('/home/claude/artspel/src/ny/voicebank.js').read().split('takes=')[1].rstrip().rstrip(';'))
words=sorted({w for b in bank.values() for t in b for w in norm(t)});oov=[w for w in words if w not in D];print('oov',oov)
extra={'mondrian':'M AO N D R IY AH N','amersfoort':'AA M ER S F AO R T','sittin':'S IH T IH N',"sittin'":'S IH T IH N','ya':'Y AH','mmm':'M','mm':'M','hm':'HH AH M',"where'd":'W EH R D','loretta':'L AO R EH T AH','piet':'P IY T'}
d=Decoder(Config(hmm=mp+'/en-us/en-us',dict=mp+'/en-us/cmudict-en-us.dict',lm=None,loglevel='FATAL',beam=1e-80,wbeam=1e-60,pbeam=1e-80))
for w,p in extra.items():
  if d.lookup_word(w) is None:d.add_word(w,p,True)
miss=[w for w in words if d.lookup_word(w) is None];print('missing',miss)
bad=0;n=0
allT={k:[' '.join(w for w in norm(t) if w not in miss) for t in b] for k,b in bank.items()};U=sorted({t for v in allT.values() for t in v})
d.add_jsgf_string('g','#JSGF V1.0; grammar g; public <s> = '+' | '.join('( '+t+' )' for t in U)+' ;');d.activate_search('g')
for k,b in bank.items():
  buf=open(f'/home/claude/artspel/dist/assets/v-ny-{k}.mp3','rb').read()
  for (t,(o,s,z)),want in zip(b.items(),allT[k]):
    x=subprocess.run(['ffmpeg','-v','error','-f','mp3','-i','-','-f','s16le','-ac','1','-ar','16000','-'],input=buf[o:o+z],capture_output=True).stdout
    d.start_utt();d.process_raw(x,full_utt=True);d.end_utt();h=d.hyp().hypstr if d.hyp() else '-';n+=1
    if h!=want:bad+=1;print(k,t[:60],'| heard:',h[:60])
print('doubtful',bad,'of',n)
