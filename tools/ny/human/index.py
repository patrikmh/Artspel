"""One small list of everybody: where their joints are, so that they can move before their bodies have arrived."""
import gzip,json,os,glob,sys
H='/tmp/claude-0/s/734925845647/scratchpad/ny/human/out/folk/';D='/home/claude/artspel/dist/assets/folk/';o={};extra=json.load(open(H+'who.json')) if os.path.exists(H+'who.json') else {}
for f in sorted(glob.glob(H+'*.bin')):
    n=os.path.basename(f)[:-4]
    if n=='muscles':continue
    b=gzip.decompress(open(f,'rb').read());k=int.from_bytes(b[:4],'little');h=json.loads(b[4:4+k]);o[n]={'T':[[round(x,4) for x in t] for t in h['T']],'curl':{a:[round(x,3) for x in c] for a,c in h['curl'].items()},'palm':h['palm'],'top':round(h['top'],3),**extra.get(n,{})}
json.dump(o,open(H+'index.json','w'),separators=(',',':'));os.makedirs(D,exist_ok=True);os.system(f'cp {H}*.webp {H}index.json {D}');import base64,glob as g_;[open(D+os.path.basename(f)[:-4]+'.json','w').write(json.dumps(base64.b64encode(open(f,'rb').read()).decode())) for f in g_.glob(H+'*.bin')];print(len(o),'people',os.path.getsize(H+'index.json')//1024,'kB',sum(os.path.getsize(q) for q in glob.glob(D+'*'))//1024,'kB in all')
