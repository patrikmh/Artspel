"""New lines for the reels that already exist. python3 add.py <saved run status>.json ...
Cuts every take at the word times that come with it, gives it the tone of the
lines the same voice has recorded before, and puts it last in the reel. Lines
that nobody says any more are taken out. Then: python3 lips.py new"""
import json,sys,subprocess,re
import numpy as np
from scipy.signal import firwin2
from cut import lines,fetch,tidy,silent,sr
import treat as MM
A='/home/claude/artspel/';norm=lambda t:re.sub(r'[^a-z0-9]','',t.lower())
def bank():t=open(A+'src/ny/voicebank.js').read();return json.loads(t[t.index('{'):t.rindex('}')+1])
wanted=json.loads(subprocess.run(['node','-e',f"import('{A}src/ny/script.js').then(m=>console.log(JSON.stringify(m.spoken())))"],capture_output=True,text=True,check=True).stdout)
B=bank();clips={}
for f in sys.argv[1:]:
    t=open(f).read();d=json.loads(t[t.index('{'):])
    for m in d['media']:
        sid=m['url'].split('content_generation/')[1].split('/')[0];a=fetch(sid,m);T=[re.sub(r'\[[^\]]*\]\s*','',p).strip() for p in m['prompt'].split('[long pause]')]
        q=lines(m) if m.get('words') else [];ok=len(q)==len(T) and all(norm(' '.join(w[0] for w in l))==norm(t) for l,t in zip(q,T))
        # Without word times the long pauses have to do.
        span=[(l[0][1],l[-1][2]) for l in q] if ok else silent(a,T) if len(T)>1 else [(.02,len(a)/sr-.02)];print('  take',sid,'words' if ok else 'pauses',[f'{x:.1f}-{y:.1f}' for x,y in span])
        for i,t in enumerate(T):
            lo=span[i-1][1]+.02 if i else 0;hi=span[i+1][0]-.02 if i<len(T)-1 else len(a)/sr;x,y=tidy(a,*span[i],lo,hi);hit=[w for w,x_ in wanted if x_==t]
            if not hit:print('?? not in the script:',t)
            for w in hit:clips.setdefault(w,{})[t]=a[int(x*sr):int(y*sr)]
def decode(mp3):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','mp3','-i','-','-ar',str(sr),'-ac','1','-f','f32le','-'],input=mp3,capture_output=True).stdout,np.float32)
keep={w:[t for q,t in wanted if q==w] for w in {q for q,_ in wanted}}
for w,b in B.items():
    p=A+f'dist/assets/v-ny-{w}.mp3';mp3=open(p,'rb').read();new=clips.get(w,{});parts=[(t,mp3[o:o+n],s) for t,(o,s,n) in b.items() if t in keep.get(w,[])];gone=[t for t in b if t not in keep.get(w,[])]
    if not new and not gone:continue
    if new:
        old=MM.ltas(decode(mp3));now=MM.ltas(np.concatenate([MM.treat(x,np.array([0,1,0.]),-18.5) for x in new.values()]));g=np.clip(old-now,-5,5)*np.interp(np.log2(MM.F),[7,9.4,10.5],[.5,.7,.9]);g=np.where(MM.F>11500,np.minimum(g,0),g);g=np.convolve(np.pad(g,1,'edge'),[.25,.5,.25],'valid')
        fir=firwin2(1025,[0,60,*MM.F,sr/2],[0,.4,*10**(g/20),10**(g[-1]/20)],fs=sr)
        have={t for t,_,_ in parts}
        for t in keep[w]:
            if t in new and t not in have:q,s=MM.enc(MM.treat(new[t],fir,-18.5));parts.append((t,q,s));print(w,round(s,2),'s',round(len(re.sub(r'\W','',t))/s,1),'letters/s',t[:60])
    o=0;b2={}
    for t,q,s in parts:b2[t]=[o,round(s,3),len(q)];o+=len(q)
    open(p,'wb').write(b''.join(q for _,q,_ in parts));B[w]=b2;print('  ',w,len(b2),'lines',o//1024,'kB','out:',gone)
open(A+'src/ny/voicebank.js','w').write('// Written by tools/ny/sound/voices: every line of the last night of 1943 is a\n// small file of its own inside the reel. First byte, seconds, bytes.\nexport const takes='+json.dumps(B,ensure_ascii=False,separators=(',',':'))+';\n')
print('still silent:',[(w,t) for w,t in wanted if t not in B.get(w,{})])
