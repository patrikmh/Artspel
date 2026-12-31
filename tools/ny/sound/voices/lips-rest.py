import re,sys,json,subprocess
import numpy as np
src=open('/home/claude/artspel/tools/ny/sound/voices/lips.py').read();exec(src[:src.index('out={};bad=0')])
t=open(R+'src/ny/lips.js').read();lips=json.loads(t[t.index('{'):t.rindex('}')+1])
def align(x,ws):
    for pad,b in((.25,80),(.4,110),(.15,60),(.6,90),(.3,140),(.5,70)):
        try:
            q=np.random.default_rng(3).normal(0,6,int(16000*pad));z=np.concatenate([q,x,q]).clip(-32767,32767).astype('<i2').tobytes();d=make(b)
            for w in ws:
                if d.lookup_word(w) is None:d.add_word(w,extra.get(w) or guess(w),True)
            d.set_align_text(' '.join(ws));d.start_utt();d.process_raw(z,full_utt=True);d.end_utt();d.set_alignment();d.start_utt();d.process_raw(z,full_utt=True);d.end_utt()
            return [[shape.get(re.sub('[0-9]','',p.name),'_'),p.start-pad*100,p.start+p.duration-pad*100] for w in d.get_alignment() for p in w]
        except Exception:pass
for who in lips:
    mp3=open(f'{R}dist/assets/v-ny-{who}.mp3','rb').read()
    for i,(text,(first,sec,size)) in enumerate(takes[who].items()):
        if len(lips[who][i])>4:continue
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-f','mp3','-i','-','-ar','16000','-ac','1','-f','s16le','-'],input=mp3[first:first+size],stdout=subprocess.PIPE).stdout,'<i2').astype(float)
        parts=[words(p) for p in re.split(r'(?<=[.?!,])\s+',text)];parts=[p for p in parts if p];n=160;e=np.array([np.sqrt((x[k:k+n]**2).mean()) for k in range(0,len(x)-n,n)]);quiet=e<max(60,np.percentile(e,95)*.06);runs=[];k=0
        while k<len(quiet):
            if quiet[k]:
                j=k
                while j<len(quiet) and quiet[j]:j+=1
                if j-k>8 and k>20 and j<len(quiet)-10:runs.append((k+j)//2)
                k=j
            else:k+=1
        L=[len(''.join(p))+2 for p in parts];tot=sum(L);cut=[0];acc=0
        for q in L[:-1]:
            acc+=q;w=acc/tot*len(e);c=[r for r in runs if r>cut[-1]+15 and abs(r-w)<90];cut.append(min(c,key=lambda r:abs(r-w)) if c else None)
            if cut[-1] is None:cut[-1]=-1
        segs=[];cur=[];st=0
        for p,c in zip(parts,cut[1:]+[len(e)]):
            cur+=p
            if c!=-1:segs.append((st,c,cur));st=c;cur=[]
        seq=[]
        for a,b,ws in segs:
            r=align(x[a*n:b*n],ws)
            if r is None:print('   still not',ws);continue
            for c,s,q in r:seq.append([c,a+s,a+q])
        s='';t0=0
        for c,a,b in seq:
            q=round(b/2);d=max(0,q-t0);t0=max(t0,q)
            while d>0:s+=c+D[min(35,d)];d-=min(35,d)
        lips[who][i]=s;print(who,text[:40],len(segs),'parts',t0*.02,sec)
head=t[:t.index('{')];open(R+'src/ny/lips.js','w').write(head+json.dumps(lips,separators=(',',':'),ensure_ascii=False)+';\n')
