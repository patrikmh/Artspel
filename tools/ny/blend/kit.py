# A small box of carpentry for Blender: everything in the shop windows and the
# rooms behind them is turned, sawn, baked and sewn with these. x to the right,
# z up, y away from the street. The pane stands at y = 0. Metres.
import warnings;warnings.filterwarnings("ignore")
import bpy,bmesh,math,random,os,sys,numpy as np
from mathutils import Vector,Matrix,noise
sys.path.insert(0,os.path.dirname(__file__))
from math import sin,cos,pi,hypot
TAU=2*pi;R=random.Random(7);TMP=os.environ.get('NYTMP','/tmp/nyblend');os.makedirs(TMP,exist_ok=True);FONTS=os.environ.get('NYFONTS',TMP+'/fonts')
def rr(a,b):return a+(b-a)*R.random()
def pick(a):return a[int(R.random()*len(a))]
def srgb(h):
    c=[(h>>s&255)/255 for s in(16,8,0)] if isinstance(h,int) else list(h);return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def fresh(seed=7):
    R.seed(seed);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;mats.clear();S.render.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=int(os.environ.get('SPP',96));c.use_adaptive_sampling=True;c.adaptive_threshold=.02;c.use_denoising=True;c.max_bounces=7;c.transmission_bounces=6;c.transparent_max_bounces=8;c.caustics_reflective=c.caustics_refractive=False;c.sample_clamp_indirect=4
    w=S.world=bpy.data.worlds.new('w');w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.022,.03,1);w.node_tree.nodes['Background'].inputs[1].default_value=.6;return S
mats={}
def mat(col=0x888888,rough=.5,metal=0,glass=0,emit=0,bump=0,grain=8,stretch=(1,1,1),vary=0,sheen=0,coat=0,sub=0,alt=None,name=None,ior=1.45,spec=.5):
    key=name or (col if isinstance(col,int) else tuple(col),rough,metal,glass,emit,bump,grain,stretch,vary,sheen,coat,sub,alt,ior,spec)
    if key in mats:return mats[key]
    m=bpy.data.materials.new('m');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];I=b.inputs;C=srgb(col);I['Base Color'].default_value=C;I['Roughness'].default_value=rough;I['Metallic'].default_value=metal;I['Transmission Weight'].default_value=glass;I['IOR'].default_value=ior;I['Specular IOR Level'].default_value=spec
    if sheen:I['Sheen Weight'].default_value=sheen;I['Sheen Roughness'].default_value=.4
    if coat:I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.08
    if sub:I['Subsurface Weight'].default_value=sub;I['Subsurface Radius'].default_value=(.02,.008,.004)
    if emit:I['Emission Color'].default_value=C;I['Emission Strength'].default_value=emit
    if bump or vary or alt is not None:
        co=t.nodes.new('ShaderNodeTexCoord');mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=grain;n.inputs['Detail'].default_value=6;n.inputs['Roughness'].default_value=.62;t.links.new(co.outputs['Object'],mp.inputs[0]);t.links.new(mp.outputs[0],n.inputs['Vector'])
        if bump:q=t.nodes.new('ShaderNodeBump');q.inputs['Strength'].default_value=bump;q.inputs['Distance'].default_value=.01;t.links.new(n.outputs[0],q.inputs['Height']);t.links.new(q.outputs[0],I['Normal'])
        if vary or alt is not None:
            r=t.nodes.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.32;e[1].position=.68;A=srgb(alt) if alt is not None else tuple(x*(1-vary) for x in C[:3])+(1,);e[0].color=A;e[1].color=C if alt is not None else tuple(min(1,x*(1+vary)) for x in C[:3])+(1,);t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],I['Base Color'])
    mats[key]=m;return m
def wood(col=0x5a3a22,along='x',rough=.42,coat=.25):
    s={'x':(1,14,14),'y':(14,1,14),'z':(14,14,1)}[along];return mat(col,rough,bump=.12,grain=5,stretch=s,vary=.42,coat=coat)
def painted(img,rough=.6,emit=0,alpha=False):
    m=bpy.data.materials.new('p');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(img);t.links.new(i.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough
    if emit:t.links.new(i.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emit
    if alpha:t.links.new(i.outputs[1],b.inputs['Alpha'])
    return m
def add(me,m,loc=(0,0,0),rot=(0,0,0),scale=1,smooth=True):
    o=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;o.scale=(scale,)*3 if isinstance(scale,(int,float)) else scale
    if m is not None and not me.materials:me.materials.append(m)
    if smooth and len(me.polygons):me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def again(o,loc,rot=(0,0,0),scale=1,m=None):
    q=bpy.data.objects.new('o',o.data);bpy.context.scene.collection.objects.link(q);q.location=loc;q.rotation_euler=rot;q.scale=(scale,)*3 if isinstance(scale,(int,float)) else scale
    if m is not None:
        q.material_slots[0].link='OBJECT';q.material_slots[0].material=m
    for k in o.modifiers:
        if k.type=='BEVEL':b=q.modifiers.new('b','BEVEL');b.width=k.width;b.segments=k.segments;b.limit_method='ANGLE'
    return q
def mesh(V,F,uv=None):
    me=bpy.data.meshes.new('m');me.from_pydata([tuple(v) for v in V],[],F);me.update()
    if uv is not None:
        l=me.uv_layers.new();
        for p in me.polygons:
            for i in p.loop_indices:l.data[i].uv=uv[me.loops[i].vertex_index]
    return me
def box(x,y,z,w,d,h,m,bevel=.004,rot=0,tilt=0):
    # Centre in x and y, standing on z.
    V=[(sx*w/2,sy*d/2,sz*h) for sz in(0,1) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))];F=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    me=mesh(V,F);l=me.uv_layers.new().data
    for p in me.polygons:
        for i,u in zip(p.loop_indices,((0,0),(1,0),(1,1),(0,1))):l[i].uv=u
    o=add(me,m,(x,y,z),(tilt,0,rot),smooth=False)
    if bevel:b=o.modifiers.new('b','BEVEL');b.width=min(bevel,w/3,d/3,h/3);b.segments=2;b.limit_method='ANGLE'
    return o
def lathe(profile,m,loc=(0,0,0),n=28,rot=(0,0,0),scale=1,flute=0,k=0,sq=1):
    # [radius, height] from the bottom up. flute, k: how deep and how many folds.
    V=[];F=[];p=len(profile)
    for r,z in profile:
        for j in range(n):a=j/n*TAU;q=r*(1+flute*cos(k*a)*(r>.02));V.append((q*cos(a),q*sin(a)*sq,z))
    for i in range(p-1):
        for j in range(n):F.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    return add(mesh(V,F),m,loc,rot,scale)
def tube(path,r,m,n=10,loc=(0,0,0),rot=(0,0,0),closed=False):
    P=[Vector(p) for p in path];V=[];F=[];up=None;k=len(P);rad=r if callable(r) else (lambda t:r)
    for i,p in enumerate(P):
        d=((P[(i+1)%k] if closed else P[min(k-1,i+1)])-(P[i-1] if closed or i else P[0])).normalized()
        if up is None:up=Vector((0,0,1)) if abs(d.z)<.9 else Vector((1,0,0))
        x=up.cross(d).normalized();y=d.cross(x);up=y;q=rad(i/max(1,k-1))
        for j in range(n):a=j/n*TAU;V.append(p+x*cos(a)*q+y*sin(a)*q)
    for i in range(k if closed else k-1):
        for j in range(n):a,b=i*n,((i+1)%k)*n;F.append((a+j,a+(j+1)%n,b+(j+1)%n,b+j))
    if not closed:F+= [tuple(range(n))[::-1],tuple((k-1)*n+j for j in range(n))]
    return add(mesh(V,F),m,loc,rot)
def blob(sx,sy,sz,m,loc=(0,0,0),rot=(0,0,0),rough=0,f=6,n=24,seed=None,shape=None):
    # A ball that has been pushed about.
    V=[];F=[];h=n//2;o=Vector((rr(0,90),rr(0,90),0));
    for i in range(h+1):
        t=pi*i/h
        for j in range(n):
            a=TAU*j/n;p=Vector((sin(t)*cos(a),sin(t)*sin(a),cos(t)))
            if shape:p=Vector(shape(p))
            k=1+(rough*noise.fractal(p*f*.35+o,1,2,3) if rough else 0);V.append((p.x*sx*k,p.y*sy*k,p.z*sz*k))
    for i in range(h):
        for j in range(n):F.append((i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n))
    return add(mesh(V,F),m,loc,rot)
def sheet(f,nu,nv,m,loc=(0,0,0),rot=(0,0,0)):
    V=[f(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)];uv=[(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)];F=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]
    return add(mesh(V,F,uv),m,loc,rot)
def quad(x,y,z,w,h,m,rot=(0,0,0)):return sheet(lambda u,v:((u-.5)*w,0,v*h),1,1,m,(x,y,z),rot)
def flat(x,y,z,w,d,m,rot=0,tilt=0):return sheet(lambda u,v:((u-.5)*w,(v-.5)*d,0),1,1,m,(x,y,z),(tilt,0,rot))
def curtain(x0,x1,y,z0,z1,m,folds=9,deep=.05,gather=.0):
    s=rr(0,9)
    return sheet(lambda u,v:(x0+(x1-x0)*(u+gather*sin(v*pi)*(.5-u)),y+deep*sin(u*folds*TAU+s+.6*sin(u*7+v))*(.55+.45*(1-v))+deep*.3*sin(u*folds*2.7*TAU+v*2),z0+(z1-z0)*v),folds*14,16,m)
def loaf(l,w,h,m,loc,rot=0):return blob(l/2,w/2,h,m,loc,(0,0,rot),rough=.12,f=7,shape=lambda p:(math.copysign(abs(p.x)**.8,p.x),math.copysign(abs(p.y)**.85,p.y),max(-.25,p.z)))
def lamp(x,y,z,power,col=(1,.72,.42),r=.05,shade=False):
    l=bpy.data.lights.new('l','POINT');l.energy=power;l.color=col;l.shadow_soft_size=r;o=bpy.data.objects.new('l',l);bpy.context.scene.collection.objects.link(o);o.location=(x,y,z);return o
def panel(x,y,z,w,d,power,col=(1,.74,.46),rot=(0,0,0)):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=w;l.size_y=d;l.energy=power;l.color=col;o=bpy.data.objects.new('a',l);bpy.context.scene.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=rot;o.visible_camera=False;o.visible_glossy=False;return o
def bulb(x,y,z,r=.035,power=14,col=(1,.70,.38),drop=0):
    o=lathe([(.0,-r),(r*.6,-r*.8),(r,0),(r*.7,r*.8),(r*.35,r*1.7),(r*.35,r*2.4)],mat(0xffd9a0,.4,emit=power,name='bulb%g'%power),(x,y,z),14);lamp(x,y,z-r*1.3,power*.9*(r/.035),col,r)
    if drop:tube([(x,y,z+r*2.2),(x,y,z+drop)],.004,mat(0x15120f,.6),6)
def globe(x,y,z,r,power,drop=.5):
    lathe([(r*.35,-r*.95),(r*.8,-r*.6),(r,0),(r*.8,r*.6),(r*.4,r*.92)],mat(0xffe0b0,.5,emit=power*.09,name='globe%g'%power),(x,y,z),24);lamp(x,y,z-r*1.15,power,r=r*.8);tube([(x,y,z+r*.9),(x,y,z+drop)],.012,mat(0x7a6338,.3,1),8);lathe([(r*.42,r*.86),(r*.44,r*1.02),(.0,r*1.06)],mat(0x7a6338,.3,1),(x,y,z),16)
def shade(x,y,z,power,col=0xd8b27a,r=.17,stand=True):
    lathe([(r,0),(r*.62,r*1.25)],mat(col,.8,emit=power*.030,name='shade%s%g'%(col,power)),(x,y,z),30);lamp(x,y,z+r*.45,power,r=.05)
    if stand:lathe([(.075,-.42),(.08,-.40),(.03,-.36),(.022,-.30),(.06,-.2),(.05,-.12),(.014,-.05),(.012,.1)],mat(0x6a5030,.35,.8),(x,y,z),20)
# ——— Lettering ———
def font(name,size,weight=400):
    from PIL import ImageFont
    import glob
    p=TMP+'/%s-%d.ttf'%(name,weight)
    if not os.path.exists(p):
        from fontTools.ttLib import TTFont
        c=glob.glob(FONTS+'/%s/package/files/%s-latin-%d-normal.woff2'%(name,name,weight)) or glob.glob(FONTS+'/%s/package/files/%s-latin-*-normal.woff2'%(name,name));f=TTFont(c[0]);f.flavor=None;f.save(p)
    return ImageFont.truetype(p,size)
cards=[0]
def card(lines,w,h,bg='#efe6cf',fg='#7a1712',face='oswald',px=900,edge=None,rough=.7,emit=0,pad=.10,draw=None):
    from PIL import Image,ImageDraw,ImageFilter
    W,H=int(w*px),int(h*px);i=Image.new('RGB',(W,H),bg);d=ImageDraw.Draw(i);n=len(lines)
    if edge:d.rectangle([W*.03,W*.03,W-W*.03,H-W*.03],outline=edge,width=max(2,W//90))
    for k,t in enumerate(lines):
        t,fc,cl=(t+(face,fg)[len(t)-1:]) if isinstance(t,tuple) else (t,face,fg);s=int(H*(1-2*pad)/n*.92);f=font(fc,s)
        while f.getlength(t)>W*(1-2*pad) and s>6:s-=2;f=font(fc,s)
        d.text((W/2,H*pad+H*(1-2*pad)*(k+.5)/n),t,cl,font=f,anchor='mm')
    if draw:draw(d,W,H,i)
    a=np.asarray(i).astype(float);g=np.random.default_rng(cards[0]).normal(0,1,(H//6+1,W//6+1));g=np.asarray(Image.fromarray(((g-g.min())/(g.max()-g.min())*255).astype('uint8')).resize((W,H),3))/255.;a*=(.90+.14*g)[...,None]
    cards[0]+=1;p=TMP+'/card%d_%d.png'%(os.getpid(),cards[0]);Image.fromarray(a.clip(0,255).astype('uint8')).save(p);return painted(p,rough,emit)
def sign(x,y,z,w,h,lines,tilt=-.12,rot=0,**k):
    m=card(lines,w,h,**k);o=sheet(lambda u,v:((u-.5)*w,0,v*h),1,1,m,(x,y,z),(tilt,0,rot));return o
# ——— Somebody ———
J=['hips','spine','neck','head','shR','elR','wrR','shL','elL','wrL','hiR','knR','anR','hiL','knL','anL','eyR','eyL']
def person(name,loc,yaw=0,pose={},lod=0,dark=1):
    import folk;d=folk.load(name);h=d['head'];P=d['p']/32767*h['ext']+np.array(h['mid']);N=d['n'];uv=d['u']/65535. if d['u'].dtype==np.uint16 else d['u'];T=np.array(h['T']) if 'T' in h else None
    if T is None:import json;T=np.array(json.load(open(folk.ROOT+'index.json'))[name]['T'])
    parent=[-1,0,1,2,1,4,5,1,7,8,-1,10,11,-1,13,14,3,3]+[x for w in(6,9) for f in range(5) for x in(w,None,None)]+[0]*8
    for i in range(18,48):
        if parent[i] is None:parent[i]=i-1
    G=[None]*len(T)
    for i in range(len(T)):
        e=pose.get(J[i],(0,0,0)) if i<18 else (.5,0,0) if i<48 and (i-18)%15>2 else (0,0,0);M=Matrix.Translation(Vector(T[i]-(T[parent[i]] if parent[i]>=0 else 0)))@(Matrix.Rotation(e[1],4,'Y')@Matrix.Rotation(e[0],4,'X')@Matrix.Rotation(e[2],4,'Z'));G[i]=(G[parent[i]]@M) if parent[i]>=0 else M
    A=np.array([np.array(G[i]@Matrix.Translation(-Vector(T[i]))) for i in range(len(T))]);w=d['w']/255.;w/=w.sum(1,keepdims=True);H=np.c_[P,np.ones(len(P))];Q=np.einsum('ni,nijk,nk->nj',w,A[d['j']],H)[:,:3]
    Q=np.c_[Q[:,0],-Q[:,2],Q[:,1]];s=h['sets'];o=sum(s[:lod*2]);I=d['i'].reshape(-1)[o:o+s[lod*2]+s[lod*2+1]].reshape(-1,3);me=mesh(Q,[tuple(map(int,t)) for t in I],None);l=me.uv_layers.new();vi=np.empty(len(me.loops),int);me.loops.foreach_get('vertex_index',vi);U=uv[vi].copy();U[:,1]=1-U[:,1];l.data.foreach_set('uv',U.ravel())
    ca=me.color_attributes.new('tint','FLOAT_COLOR','POINT');c=d['c']/255.;c=np.c_[(c[:,:3]**2)*dark,np.ones(len(c))];ca.data.foreach_set('color',c.ravel())
    from PIL import Image;p=TMP+'/'+name+'.png'
    if not os.path.exists(p):Image.open(folk.ROOT+name+'.webp').save(p)
    m=bpy.data.materials.new('f');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(p);v=t.nodes.new('ShaderNodeVertexColor');v.layer_name='tint';x=t.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;t.links.new(i.outputs[0],x.inputs[6]);t.links.new(v.outputs[0],x.inputs[7]);t.links.new(x.outputs[2],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.7
    g=t.nodes.new('ShaderNodeMath');g.operation='GREATER_THAN';g.inputs[1].default_value=.45;t.links.new(i.outputs[1],g.inputs[0]);k=d['k'].reshape(-1);ha=me.color_attributes.new('hair','FLOAT_COLOR','POINT');q=np.zeros((len(k),4));q[:,:3]=(k==2)[:,None];q[:,3]=1;ha.data.foreach_set('color',q.ravel());hv=t.nodes.new('ShaderNodeVertexColor');hv.layer_name='hair';mx=t.nodes.new('ShaderNodeMix');t.links.new(hv.outputs[0],mx.inputs[0]);mx.inputs[2].default_value=1;t.links.new(g.outputs[0],mx.inputs[3]);t.links.new(mx.outputs[0],b.inputs['Alpha'])
    return add(me,m,loc,(0,0,yaw))
SIT={'hiR':(-1.45,0,0),'hiL':(-1.45,0,0),'knR':(1.45,0,0),'knL':(1.45,0,0),'shR':(-.75,0,.12),'shL':(-.75,0,-.12),'elR':(-1.0,0,0),'elL':(-1.0,0,0),'spine':(.18,0,0),'neck':(.12,0,0)}
# ——— The picture ———
def shoot(out,x0,x1,z0,z1,dist,eye,W,H,far=4.2,gain=1.):
    # A lens that sees exactly x0..x1, z0..z1 of the pane from dist metres.
    S=bpy.context.scene;c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);S.collection.objects.link(o);S.camera=o;o.location=((x0+x1)/2,-dist,eye);o.rotation_euler=(pi/2,0,0);w,h=x1-x0,z1-z0;c.sensor_width=36;c.sensor_fit='HORIZONTAL';c.lens=36*dist/w;c.shift_y=((z0+z1)/2-eye)/w;c.clip_start=.05
    S.render.resolution_x=W;S.render.resolution_y=H;S.render.resolution_percentage=100;S.view_layers[0].use_pass_position=True;S.render.image_settings.media_type='MULTI_LAYER_IMAGE';S.render.image_settings.file_format='OPEN_EXR_MULTILAYER';S.render.image_settings.color_depth='32';S.render.filepath=out+'.exr';S.render.film_transparent=False;bpy.ops.render.render(write_still=True)
    import OpenEXR
    with OpenEXR.File(out+'.exr') as f:
        a=None;q={}
        for part in f.parts:
            for n,c in part.channels.items():
                v=np.asarray(c.pixels)
                if n.endswith('Combined') or part.name().endswith('Combined'):a=v if v.ndim==3 else a
                elif 'Position' in n+part.name():
                    if v.ndim==3:q={k:v[...,i] for i,k in enumerate('XYZ')}
                    else:q[n[-1]]=v
        p=np.stack([q[k] for k in 'XYZ'],-1)
    a=a[...,:3]*gain;y=np.where(np.abs(p).sum(-1)<1e-6,far,p[...,1]);np.savez_compressed(out+'.npz',c=a.astype('f4'),d=y.astype('f4'));os.remove(out+'.exr')
    from PIL import Image;t=a/(1+a);Image.fromarray((np.clip(t*1.06,0,1)**(1/2.2)*255).astype('uint8')).save(out+'.jpg',quality=92)
