"""Which sound comes when. Listens to every recorded line, finds each speech sound
in it and writes src/ny/lips.js: a letter for the shape of the mouth, and how long
it is held in steps of 20 ms.   pip install pocketsphinx; python3 lips.py"""
import json,re,subprocess,sys,os
import pocketsphinx as ps
R='/home/claude/artspel/';D='0123456789abcdefghijklmnopqrstuvwxyz'
t=open(R+'src/ny/voicebank.js').read();takes=json.loads(t[t.index('{'):t.rindex('}')+1])
shape={**dict.fromkeys(['P','B','M'],'p'),**dict.fromkeys(['F','V'],'f'),**dict.fromkeys(['TH','DH'],'t'),**dict.fromkeys(['T','D','N','L','S','Z'],'d'),**dict.fromkeys(['SH','CH','JH','ZH'],'c'),**dict.fromkeys(['R','ER'],'r'),**dict.fromkeys(['K','G','NG','HH'],'k'),**dict.fromkeys(['W','UW','UH'],'w'),**dict.fromkeys(['AO','OW','OY'],'o'),**dict.fromkeys(['AA','AH','AY','AW'],'a'),**dict.fromkeys(['EH','AE','EY'],'e'),**dict.fromkeys(['IY','IH','Y'],'i')}
extra={'hania':'HH AA N Y AH','minton':'M IH N T AH N','salerno':'S AH L EH R N OW','domburg':'D AO M B ER K','gus':'G AH S','abe':'EY B','amersfoort':'AA M ER S F AO R T','mm':'M M','mmm':'M M M','hm':'HH M','boogie':'B UH G IY','sittin':'S IH T IH N','minton':'M IH N T AH N','loretta':'L ER EH T AH','ya':'Y AA','mondrian':'M AO N D R IY AA N','piet':'P IY T','duchess':'D AH CH AH S','ninetyfour':'N AY N T IY F AO R','johnson':'JH AA N S AH N'}
num={'1981':'nineteen eighty one','1944':'nineteen forty four','1943':'nineteen forty three','1940':'nineteen forty','1872':'eighteen seventy two','1994':'nineteen ninety four'}
def words(s):
    for a,b in num.items():s=s.replace(a,b)
    return [w for w in re.sub(r"[^a-z' ]+",' ',s.lower().replace('’',"'").replace('-',' ')).split() if w.strip("'")]
def guess(w):
    m={'a':'AE','b':'B','c':'K','d':'D','e':'EH','f':'F','g':'G','h':'HH','i':'IH','j':'JH','k':'K','l':'L','m':'M','n':'N','o':'AO','p':'P','q':'K','r':'R','s':'S','t':'T','u':'AH','v':'V','w':'W','x':'K S','y':'IY','z':'Z',"'":''}
    return ' '.join(filter(None,(m[c] for c in w)))
make=lambda b=80:ps.Decoder(samprate=16000,bestpath=True,beam=10.**-b,wbeam=10.**-(b*.75),pbeam=10.**-b,loglevel='FATAL')
dec=make();added={}
out={};bad=0;n=0
# python3 lips.py <old voicebank.js> <old lips.js>: only what is new is listened to.
known={}
if len(sys.argv)>2:
    rd=lambda p:(lambda q:json.loads(q[q.index('{'):q.rindex('}')+1]))(open(p).read());ob,ol=rd(sys.argv[1]),rd(sys.argv[2])
    for k in ob:known.update({(k,t):ol[k][i] for i,t in enumerate(ob[k]) if ol[k][i]})
for who,lines in takes.items():
    mp3=open(f'{R}dist/assets/v-ny-{who}.mp3','rb').read() if os.path.exists(f'{R}dist/assets/v-ny-{who}.mp3') else None;l=[]
    if mp3 is None:print('no reel',who);continue
    for text,(first,sec,size) in lines.items():
        n+=1
        if (who,text) in known:l.append(known[who,text]);continue
        raw=subprocess.run(['ffmpeg','-v','quiet','-f','mp3','-i','-','-ar','16000','-ac','1','-f','s16le','-'],input=mp3[first:first+size],stdout=subprocess.PIPE).stdout;w=[]
        for q in words(text):
            q=q.strip("'") if dec.lookup_word(q) is None else q
            if dec.lookup_word(q) is None:dec.add_word(q,extra.get(q) or guess(q),True);added[q]=extra.get(q) or guess(q);print('  new word',q,extra.get(q) or guess(q))
            w.append(q)
        s='';ok=False
        # Now and then the end of a line is swallowed: a little silence round it helps.
        for pad,gain,b,v in ((0,1,80,1),(.25,1,80,1),(.4,.5,110,1),(.6,2,60,1),(.15,.7,140,1),(.8,1,48,1),(.3,1.5,160,1),(.2,1,80,.92),(.3,1,100,1.08),(.4,1,80,.86),(.2,1,60,1.14),(.3,1,120,.96),(.3,1,90,1.04)):
            try:
                import numpy as np
                now=raw if v==1 else subprocess.run(['ffmpeg','-v','quiet','-f','mp3','-i','-','-ar','16000','-ac','1','-af',f'atempo={v}','-f','s16le','-'],input=mp3[first:first+size],stdout=subprocess.PIPE).stdout
                x=np.frombuffer(now,'<i2').astype(float)*gain;q=np.random.default_rng(3).normal(0,6,int(16000*pad));z=np.concatenate([q,x,q]).clip(-32767,32767).astype('<i2').tobytes()
                dec=make(b);[dec.add_word(k,v,True) for k,v in added.items()];dec.set_align_text(' '.join(w));dec.start_utt();dec.process_raw(z,full_utt=True);dec.end_utt();dec.set_alignment();dec.start_utt();dec.process_raw(z,full_utt=True);dec.end_utt();seq=[]
                for word in dec.get_alignment():
                    for ph in word:
                        k=re.sub(r'[0-9]','',ph.name);seq.append([shape.get(k,'_'),(ph.start-pad*100)*v,(ph.start+ph.duration-pad*100)*v])
                ok=len(seq)>2
                if ok:break
            except Exception as e:ok=False
        if ok:
            t0=0
            for k,(c,x,y) in enumerate(seq):
                e=round(y/2);d=max(0,e-t0);t0=max(t0,e)
                while d>0:s+=c+D[min(35,d)];d-=min(35,d)
        else:bad+=1;print('  not found:',who,text)
        l.append(s)
    out[who]=l
open(R+'src/ny/lips.js','w').write("// Written by tools/ny/sound/voices/lips.py: the shapes a mouth makes in every\n// recorded line, in the order of the voice bank. A letter, and its length in 20 ms.\nexport const lips="+json.dumps(out,separators=(',',':'),ensure_ascii=False)+';\n')
print(n,'lines',bad,'not found',os.path.getsize(R+'src/ny/lips.js')//1024,'kB')
