from bake import *
def hats(list_):
    """The hats are still the ones we made ourselves; they only have to fit new heads."""
    H=os.path.dirname(os.path.abspath(__file__));subprocess.run(['/home/claude/artspel/node_modules/.bin/esbuild',H+'/hats.js','--bundle','--platform=node','--format=esm','--outfile='+H+'/out/hats.mjs','--log-level=error'],check=True);subprocess.run(['node',H+'/out/hats.mjs',json.dumps(list_),H+'/out/hats.json'],check=True);return json.load(open(H+'/out/hats.json'))
def skull(q,rig,y):
    """Half width, half depth and middle of a head at a height, measured over the hair."""
    v=q.v;m=(np.abs(v[:,1]-y)<.012)&(q.w[:,JI['head']]>.5);p=v[m];return np.percentile(np.abs(p[:,0]),98),(p[:,2].max()-p[:,2].min())/2,(p[:,2].max()+p[:,2].min())/2
def sit(hat,line,size,tilt=0,lift=0,grow=1.03):
    """Puts a hat of the old measure (.098 x .108, brim at .20) on a head of the new one."""
    w,d,c=size;o=[]
    for h in hat:
        p=np.array(h['P']).reshape(-1,3);n=np.array(h['N']).reshape(-1,3);k=np.array([w/.098,(w/.098+d/.108)/2,d/.108])*grow;p=(p-[0,.2,-.004])*k;n=n/k;n/=np.maximum(1e-9,np.linalg.norm(n,axis=1,keepdims=True))
        if tilt:q=turn([1,0,0],tilt);p=p@q.T;n=n@q.T
        p=p+[0,line+lift,c];W=np.zeros((len(p),len(JN)));W[:,JI['head']]=1;K=np.array(h['K']).reshape(-1,3);o.append(Part({'wool':CL,'fine':CL,'hide':LE,'metal':ME}[h['mat']],p,W,np.array(h['I']).reshape(-1,3),col=np.clip(K,0,1)**(1/2.2),name='hat',n=n))
    return o
def tube(pts,r,m=8,flat=1,col=(1,1,1),kind=LE,w=None,name='tube'):
    P=np.asarray(pts,float);n=len(P);r=np.broadcast_to(np.asarray(r,float),(n,));t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);x=np.array([1.,0,0]) if abs(t[0][0])<.9 else np.array([0,1.,0]);V=[]
    for i in range(n):
        y=np.cross(t[i],x);y/=np.linalg.norm(y);x=np.cross(y,t[i])
        for a in range(m):q=a/m*2*np.pi;V.append(P[i]+(x*np.cos(q)+y*np.sin(q)*flat)*r[i])
    f=[]
    for i in range(n-1):
        for a in range(m):b=(a+1)%m;A,B_,C,D=i*m+a,i*m+b,(i+1)*m+b,(i+1)*m+a;f+=[(A,B_,C),(A,C,D)]
    V+=[P[0],P[-1]];k=n*m
    for a in range(m):b=(a+1)%m;f+=[(k,b,a),(k+1,(n-1)*m+a,(n-1)*m+b)]
    V=np.array(V);W=np.zeros((len(V),len(JN)));W[:,JI['head']]=1
    if w is not None:W=w(V)
    return Part(kind,V,W,np.array(f),col=col,name=name)
def ball(c,r,col,kind=LE,w='head',n=10,m=7,name='ball'):
    u=np.linspace(0,2*np.pi,n,endpoint=False);V=[];f=[]
    for j in range(m+1):
        b=np.pi*(j/m-.5)
        for a in u:V.append([c[0]+r[0]*np.sin(a)*np.cos(b),c[1]+r[1]*np.sin(b),c[2]+r[2]*np.cos(a)*np.cos(b)])
    for j in range(m):
        for i in range(n):k=(i+1)%n;f+=[(j*n+i,j*n+k,(j+1)*n+k),(j*n+i,(j+1)*n+k,(j+1)*n+i)]
    V=np.array(V);W=np.zeros((len(V),len(JN)));W[:,JI[w]]=1;return Part(kind,V,W,np.array(f),col=col,name=name)
def surface(parts,pick=None):
    v=np.concatenate([q.v[np.unique(q.f)] for q in parts]);w=np.concatenate([q.w[np.unique(q.f)] for q in parts]);return v,w
def shawl(rig,parts,col,y0,y1,thick=.016,ends=((.045,.34,.075),),seed=3,knit=True,name='scarf',high=.012):
    """A scarf twice round the neck, with its ends hanging down the front."""
    v,w=surface(parts);near=w[:,JI['neck']]+w[:,JI['head']]+w[:,JI['spine']]>.5;V=v[near];ax=np.array([0,rig.T[JI['neck'],2]+.012]);n=72;ys=np.linspace(y1,y0,14);H=hull(V,np.ones(len(V),bool),ax,ys,n,.018);rnd=np.random.RandomState(seed);ph=rnd.rand(5)*6.3;out=[]
    from scipy.ndimage import gaussian_filter
    H=gaussian_filter(np.minimum(H,.118),(1.0,3),mode=('nearest','wrap'))
    for turn_ in range(2):
        def f(u,q):
            a=u*2*np.pi;b=q*2*np.pi;i=np.clip((.30+.42*turn_+.26*(-np.cos(b)))*13,0,13);y=y1+(y0-y1)*(.30+.42*turn_)+.026*np.cos(b)+.012*np.sin(a+ph[0]+turn_*2)+.006*np.cos(a)*(1 if turn_ else -1);g=.0034*np.sin(b*3+a*2+ph[1])+.0030*np.sin(a*5+b*2+ph[2])+.0022*np.sin(a*9-b*3+ph[3])
            from scipy.ndimage import map_coordinates
            r=map_coordinates(np.concatenate([H,H[:,:1]],1),[i,(u%1)*n],order=1)+thick*(.55+.95*np.sin(b)*1+.55)+.006*turn_+g*1.4;r=np.maximum(r,.050);return np.stack([ax[0]+np.sin(a)*r,y,ax[1]+np.cos(a)*r],1)
        P,F_,U=grid(f,64,14);W=np.zeros((len(P),len(JN)));k=smooth((P[:,1]-(y0+.02))/.07);W[:,JI['neck']]=.6*k;W[:,JI['spine']]=1-.6*k;out.append(Part(CL,P,W,F_,col=col,name=name))
    # The ends follow the chest down.
    T=np.concatenate([q.v[np.unique(q.f)] for q in parts]);T=T[(T[:,2]>0)]
    tree=cKDTree(T[:,:2])
    for x0,L,wd in ends:
        def f(u,q):
            y=y0+.030-L*q;x=x0+(u-.5)*wd*(1+.06*np.sin(q*9))+.010*np.sin(q*3+1);d,i=tree.query(np.stack([x,y],1),10);z=T[i,2].max(1)
            return np.stack([x,y,z+.012+.006*np.sin(u*np.pi)+.004*np.sin(u*13+q*5)+.004*np.sin(q*17)],1)
        for side in(0,1):
            P,F_,U=grid(f,10,30);
            if side:P=P-[0,0,.007];F_=F_[:,::-1]
            from scipy.ndimage import gaussian_filter1d
            z=gaussian_filter1d(P[:,2].reshape(31,11),2,axis=0);P[:,2]=gaussian_filter1d(z,1.2,axis=1).ravel();W=np.zeros((len(P),len(JN)));k=smooth((.98-P[:,1])/.14);W[:,JI['spine']]=1-k;W[:,JI['hips']]=k;out.append(Part(CL,P,W,F_,col=col,name=name));out[-1].sheet=True
    return out
def glasses(rig,face,col,r=.0225,t=.0016,wide=1.04,out=.0135):
    """Round ones. They rest on the nose and hook behind the ears."""
    v=face.v;o=[];eyes=[rig.T[JI['ey'+k]] for k in 'RL'];z=[];wd=np.abs(v[(np.abs(v[:,1]-eyes[0][1])<.010)&(np.abs(v[:,2]-eyes[0][2]+.10)<.012),0]);wd=np.percentile(wd,90) if len(wd) else .075
    for e,s in zip(eyes,(-1,1)):
        near=v[(np.hypot(v[:,0]-e[0],v[:,1]-e[1])<r*1.05)];zz=max(near[:,2].max()-.0015,e[2]+.0125+out*.5);z.append(zz);c=np.array([e[0]*1.0,e[1]-.0015,zz]);a=np.linspace(0,2*np.pi,33);o.append(tube(np.stack([c[0]+r*wide*np.cos(a),c[1]+r*np.sin(a),c[2]-.10*np.maximum(0,(np.cos(a)*s))*r],1),t,6,col=col,name='frame'))
        o.append(tube([[c[0]+s*r*wide,c[1]+.004,c[2]-.10*r],[s*(wd-.004),c[1]+.007,c[2]-.030],[s*(wd+.003),c[1]+.006,c[2]-.070],[s*(wd+.004),c[1]-.001,c[2]-.092],[s*(wd+.003),c[1]-.020,c[2]-.100]],[t,t*.9,t*.8,t*.9,t*.8],6,flat=.7,col=col,name='temple'))
    a,b=eyes[0],eyes[1];zz=max(z);x=abs(a[0])-r*wide;o.append(tube([[-x,a[1]+.002,zz],[-x*.45,a[1]+.0062,zz+.0015],[x*.45,a[1]+.0062,zz+.0015],[x,a[1]+.002,zz]],t,6,col=col,name='bridge'));return o,[(e[0],e[1]-.0015,q+.0004,r*.97*wide,r*.97) for e,q in zip(eyes,z)]
