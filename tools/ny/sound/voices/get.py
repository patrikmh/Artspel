# newest saved status results -> raw/<name>_<take>.mp3 ; usage: get.py name=session[,session..] ...
import sys,glob,json,os,subprocess
R='/root/.claude/projects/-home-claude/5ebba4c2-7500-505d-b5bf-ddce610c1a67/tool-results/'
O=os.path.dirname(os.path.abspath(__file__))+'/raw/'
fs=sorted(glob.glob(R+'*.txt'),key=os.path.getmtime,reverse=True)
for a in sys.argv[1:]:
  n,s=a.split('=')
  for k,sid in enumerate(s.split(',')):
    ok=False
    for f in fs:
      t=open(f).read()
      if sid not in t:continue
      try:d=json.loads(t[t.index('{'):])
      except Exception:continue
      for m in d.get('generations',[])+d.get('media',[]):
        for key in ('master_url','content_url','url','download_url'):
          u=m.get(key)
          if u and sid in u:
            r=subprocess.run(['curl','-sS','--fail','-m','60','-o',f'{O}{n}_{k}.mp3',u],capture_output=True,text=True);ok=r.returncode==0
            if not ok:print(r.stderr[:200])
            if ok:break
        if ok:break
      if ok:break
    print(n,k,'ok' if ok else 'MISSING',subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{O}{n}_{k}.mp3'],capture_output=True,text=True).stdout.strip() if ok else '')
