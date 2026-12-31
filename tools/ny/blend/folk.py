# Opens one of the game's own people as plain arrays, posed as asked.
import base64,gzip,json,struct,numpy as np,os
ROOT=os.path.join(os.path.dirname(__file__),'../../../dist/assets/folk/')
def load(name):
    b=base64.b64decode(json.load(open(ROOT+name+'.json')))
    if b[0]==0x1f:b=gzip.decompress(b)
    n=struct.unpack('<I',b[:4])[0];head=json.loads(b[4:4+n]);o=4+n;out={'head':head}
    for nm,ty,length,stride,size in head['arrays']:
        dt={'Int16Array':np.int16,'Uint16Array':np.uint16,'Int8Array':np.int8,'Uint8Array':np.uint8}[ty];rows=length//stride;a=np.zeros((rows,stride),dt);p=o;raw=np.frombuffer(b,np.uint8)
        for c in range(stride):
            if a.itemsize==2:
                d=raw[p:p+rows].astype(np.int32)|raw[p+rows:p+2*rows].astype(np.int32)<<8;d=(d>>1)^-(d&1);a[:,c]=np.cumsum(d).astype(np.int64)&65535 if dt==np.uint16 else (np.cumsum(d).astype(np.int64)&65535).astype(np.uint16).view(np.int16);p+=2*rows
            else:a[:,c]=(np.cumsum(raw[p:p+rows].astype(np.int64))&255).astype(np.uint8).view(dt);p+=rows
        out[nm]=a;o+=size
    return out
if __name__=='__main__':
    d=load('dot');print({k:(v.shape,v.min(),v.max()) if k!='head' else {q:w for q,w in v.items() if q!='arrays'} for k,v in d.items()})
