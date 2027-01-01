import sys,json;sys.path.insert(0,'h')
from HersheyFonts import HersheyFonts
out={}
for key,font in (('plain','futural'),('script','scripts')):
    f=HersheyFonts();f.load_default_font(font);f.normalize_rendering(100);d={}
    for ch in 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&\'.-!':
        s=[[[round(x,1),round(y,1)] for x,y in st] for st in f.strokes_for_text(ch)]
        w=max([x for st in s for x,y in st] or [30])
        if key=='script' and not ch.isalpha():continue
        d[ch]=[round(w,1),[''.join('') or [v for p in st for v in p] for st in s if len(st)>1]]
    out[key]=d
j=json.dumps(out,separators=(',',':')).replace('.0,',',').replace('.0]',']')
open('/home/claude/artspel/src/ny/strokes.js','w').write('// Single-stroke letters for bending into neon. After the fonts that Dr. A. V. Hershey\n// drew at the U.S. National Bureau of Standards. Width, then strokes as x, y, x, y …\nexport default '+j+';\n');print(len(j))
