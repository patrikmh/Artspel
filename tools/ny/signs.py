# Paints the signs in a browser and files them: python3 tools/ny/signs.py fonts penny.jpg
import base64,io,json,os,re,shutil,sys,tempfile
from PIL import Image,ImageOps
from playwright.sync_api import sync_playwright
H=os.path.dirname(os.path.abspath(__file__));fonts,penny=sys.argv[1:3];D=tempfile.mkdtemp();shutil.copytree(fonts,D+'/f')
i=Image.open(penny).convert('L');i=ImageOps.autocontrast(i,cutoff=1);P=[(28,30,48),(96,42,30),(186,96,58),(232,180,130),(240,222,178)];lut=[]
for c in range(3):
    for v in range(256):t=v/255*4.4;k=min(3,int(t));u=min(1,max(0,(t-k-.35)/.3));lut.append(int(P[k][c]*(1-u)+P[k+1][c]*u))
Image.merge('RGB',(i,i,i)).point(lut).save(D+'/penny.png')
shutil.copy(H+'/signs.js',D);open(D+'/i.html','w').write('<meta charset=utf8><body><script src=signs.js></script>')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']);g=b.new_page();g.on('console',lambda m:print(m.text));g.goto('file://'+D+'/i.html');g.wait_for_function('window.done',timeout=90000);print(g.evaluate('window.done'));r=g.evaluate('window.result()');b.close()
im=Image.open(io.BytesIO(base64.b64decode(r['signs'].split(',')[1]))).convert('RGBA');A=H+'/../../dist/assets/';im.save(A+'ny-signs.webp',quality=84,method=6);im.resize((2048,2048),3).save(A+'ny-signs-s.webp',quality=84,method=6);print(im.size,os.path.getsize(A+'ny-signs.webp'),r['map'].pop('_used'))
open(H+'/../../src/ny/signmap.js','w').write('// Where every sign stands in ny-signs.webp: left, bottom, right, top, width by height.\nexport default '+json.dumps(r['map'],separators=(',',':'),ensure_ascii=False)+';\n')
