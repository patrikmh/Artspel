import json,subprocess,os,urllib.parse as U
import importlib.util
W={'shout':('JV-230-1921-QmXkoUs7tLhNTWr8orLGymit2Ht6Y3Jf677hsrgvNEoEVM.mp3',None),'waller':('78_muscle-shoals-blues_fats-waller_gbia0388856a','MUSCLE SHOALS BLUES - FATS WALLER.mp3'),'chimes':('JV-504-1923-QmVZQx9SMVqnMmPr8m6vJtvuGFbaPkg437ungU3DAhegCY.mp3',None),'snake':('JV-508-1923-Qmc7WHhPBWcHcKE4Aj6QxUyMnffwrvApq23taXtAwAAvY5.mp3',None),'jelly':('JV-1120-1924-QmbbEettDREp6me2hsBYYZBMv3f1CbeHdJsQv3ZkAGdvGd.mp3',None),'blythe':('JV-980-1924-QmX3HouVVhfWkmi8HJKYncqYAFMaR2jXhmMEpAia8fNCvQ.mp3',None),'bix':('JV-1462-1925-Qmce3MdSteESEbj1xmAmzLJiAPRUW6VRgFAxbjr1sxvP2T.mp3',None),'bessie':('JV-1628-1925-QmThndipy3imoNMcPgWiipTCkNBTqmaKCmmRWtKAupjQ7j.mp3',None)}
for k,(i,f) in W.items():
    o=f'raw/{k}.mp3'
    if os.path.exists(o) and os.path.getsize(o)>1e6:continue
    r=subprocess.run(['curl','-sS','-L','-m','240','-o',o,'-w','%{http_code} %{size_download}','https://archive.org/download/'+U.quote(i)+'/'+U.quote(f or i)],capture_output=True,text=True);print(k,r.stdout,r.stderr[:200])
r=subprocess.run(['curl','-sS','-m','60','https://archive.org/metadata/'+W['snake'][0]],capture_output=True,text=True);m=json.loads(r.stdout)['metadata'];print(m.get('title'),m.get('licenseurl'),str(m.get('description'))[:260])
