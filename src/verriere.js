import * as T from 'three';
import {Paint,sampler,groundCanvas} from './pigment.js';
const {sin,cos,min,max,sqrt,abs,floor,ceil,PI}=Math,unit=x=>max(0,min(1,x));

// Projection on the horizontal plane, in metres per metre of elevation.
// The same sun falls on the garden, the shutters and the painter's table.
// Each study has its own reflected light as well as a direct light colour.
const studies=[
  {dx:-.68,dz:-.56,sky:[.48,.65,.92],sun:[1.23,1.17,.92],fill:[.007,.019,.027],soft:2},
  {dx:-1.91,dz:-.87,sky:[.49,.62,1.06],sun:[1.09,.98,1.05],fill:[.069,.071,.146],soft:5},
  {dx:-.19,dz:-.28,sky:[.21,.32,.78],sun:[1.31,1.17,.86],fill:[.012,.011,.078],soft:1},
  {dx:1.71,dz:-.82,sky:[.22,.19,.63],sun:[1.32,.81,.65],fill:[.015,.009,.061],soft:2}
];

// Rasterise the actual trellis, leaves, railings and fruit onto the floor
// following the light rays. Only the highest fragment along each
// ray matters. One small depth buffer is reused for all four paintings.
const W=1536,H=416,U=28,V=46;
function cast(mesh,depth,{dx,dz}){
  const g=mesh.geometry,pts=g.attributes.position.array,id=g.index.array;
  for(let i=0;i<id.length;i+=3){
    const a=3*id[i],b=3*id[i+1],c=3*id[i+2];
    const ha=pts[a+1],hb=pts[b+1],hc=pts[c+1];
    const ay=(pts[a+2]+dz*ha+5)*V,by=(pts[b+2]+dz*hb+5)*V,cy=(pts[c+2]+dz*hc+5)*V;
    const low=max(0,ceil(min(ay,by,cy))),high=min(H-1,floor(max(ay,by,cy)));
    if(low>high)continue;
    const ax=(pts[a]+dx*ha)*U+W*.5,bx=(pts[b]+dx*hb)*U+W*.5,cx=(pts[c]+dx*hc)*U+W*.5;
    const left=max(0,ceil(min(ax,bx,cx))),right=min(W-1,floor(max(ax,bx,cx)));
    if(left>right)continue;
    const ex=bx-ax,ey=by-ay,fx=cx-ax,fy=cy-ay,det=ex*fy-ey*fx;
    if(abs(det)<1e-6)continue;
    const step1=fy/det,step2=-ey/det;
    for(let y=low;y<=high;y++){
      let m=((left-ax)*fy-(y-ay)*fx)/det,n=((y-ay)*ex-(left-ax)*ey)/det;
      let j=y*W+left;
      for(let x=left;x<=right;x++,j++,m+=step1,n+=step2){
        if(m>=0&&n>=0&&m+n<=1){
          const h=ha+(hb-ha)*m+(hc-ha)*n;
          if(h>depth[j])depth[j]=h;
        }
      }
    }
  }
}

function lightAt(depth,S,x,y,z,bias){
  const u=Math.round((x+S.dx*y)*U+W*.5),v=Math.round((z+S.dz*y+5)*V);
  if(u<6||v<6||u>=W-6||v>=H-6)return 1;
  const i=u+v*W,k=S.soft,b=k*W,d=y+bias;
  return 1-((depth[i]>d)*4+(depth[i-k]>d)+(depth[i+k]>d)+(depth[i-b]>d)+(depth[i+b]>d))*.125;
}

// Paint in linear colour on the existing vertices. The ceramic and the
// wood have broader facets than the individual rose petals.
function prepare(mesh,kind){
  const g=mesh.geometry,n=g.attributes.position.count;
  if(!g.attributes.color){
    g.setAttribute('color',new T.BufferAttribute(new Float32Array(3*n).fill(1),3));
    mesh.material.vertexColors=true;
  }
  g.computeVertexNormals();
  const colors=g.attributes.color;
  colors.setUsage(T.DynamicDrawUsage);
  return {mesh,kind,colors,inks:[]};
}

function illuminate(layer,depth,S,hour){
  const {mesh,kind,colors}=layer,g=mesh.geometry;
  const p=g.attributes.position.array,n=g.attributes.normal.array,c=colors.array;
  const ink=new Uint16Array(c.length);
  const wall=kind==='wall',canvas=kind==='canvas',foliage=kind==='leaves',rose=kind==='rose';
  const up=kind==='table'||kind==='porch',painted=wall||canvas||up;
  const {dx,dz,sky,sun,fill}=S,norm=1/sqrt(dx*dx+dz*dz+1);
  const offset=mesh.position;
  for(let i=0;i<p.length;i+=3){
    const x=p[i]+offset.x,y=p[i+1]+offset.y,z=p[i+2]+offset.z;
    const here=lightAt(depth,S,x,y,z,painted?.085:.109);
    let dot=(n[i+1]-dx*n[i]-dz*n[i+2])*norm;
    // The thin planes of a leaf receive backlight on both sides.
    if(foliage||rose)dot=abs(dot);
    else if(!painted&&(n[i+2]<-.04||n[i+1]<-.84))dot=-dot;
    const incidence=wall||canvas?.88:up?.95:unit(.1+dot*1.14);
    const arc=.06*sin(2.84*x+3.16*y+z)+.036*cos(17.2*x-5.9*y);
    let light=unit(here*(.24+.76*incidence)+arc);
    if(hour===1)light=.13+.63*light;
    if(rose)light=.24+.76*light;
    if(canvas)light=.31+.55*light;
    const half=1-light;
    const cold=hour===1?1.32:1;
    const attenuation=canvas?.66:up?.91:1;
    const load=foliage?.65:rose?.38:painted?0:.45;
    const gold=light*light*(hour===3?.15:hour===2?.07:hour===1?.018:.032);
    for(let k=0;k<3;k++){
      const bounce=load*(half*fill[k]*cold+gold*(k===0?1:k===1?.62:.28));
      const pigment=c[i+k]*(1+attenuation*(sky[k]+light*(sun[k]-sky[k])-1))+bounce;
      ink[i+k]=max(0,min(65535,Math.round(pigment*16384)));
    }
  }
  layer.inks.push(ink);
}

// On the gravel and the floorboards the shadow is interrupted by the
// actual gaps between the pickets, and has a violet outer fringe.
function groundShade(S,depth,hour){
  const palette=[[73,81,132,142],[116,113,166,68],[48,46,124,187],[51,41,108,196]][hour];
  const tex=groundCanvas(96,ctx=>{
    ctx.canvas.width=960;
    const im=ctx.createImageData(960,96);
    if(!im)return;
    const bytes=im.data;
    for(let j=0;j<96;j++)for(let i=0;i<960;i++){
      const x=(i/959-.5)*39,z=1.66+j/95*2.02,k=4*(i+j*960);
      const dusk=1-lightAt(depth,S,x,0,z,.082);
      const grain=sin(x*21+z*38)*.06+cos(34*x-4.1*z)*.081;
      for(let d=0;d<3;d++)bytes[k+d]=palette[d]*(1+grain);
      bytes[k+3]=palette[3]*dusk;
    }
    ctx.putImageData(im,0,0);
  });
  const g=new T.PlaneGeometry(39,2.02);
  g.rotateX(-Math.PI*.5);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:tex,fog:false,depthWrite:false,transparent:true}));
  m.position.set(0,.026,2.67);
  m.name='Ombres de la terrasse';return m;
}

function fabric(house,x,y,z,w,d,cols,rows,ground,c){
  const g=new T.PlaneGeometry(w,d,cols,rows);
  g.rotateX(-Math.PI*.5);
  const uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*.77,uv.getY(i)*d*.77);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:ground,color:c,fog:false}));
  m.position.set(x,y,z);m.name='Nappe de lumière';house.add(m);
  return m;
}

// The cached endpoint colours are immutable. Re-interpolate only during
// an actual transition, including when a player reverses it mid-fade.
export function studyHouse(house,wall,wood,canvas,vines,roses,bunches,shade,ground){
  const layers=[
    prepare(wall,'wall'),prepare(wood,'wood'),prepare(canvas,'canvas'),
    prepare(vines,'leaves'),prepare(roses,'rose'),prepare(bunches,'rose'),
    prepare(fabric(house,-14.27,2.008,.928,3.37,1.232,54,18,ground,0xffedb5),'table'),
    prepare(fabric(house,0,.898,.901,33.99,1.796,148,10,ground,0xf6d9bb),'porch')
  ];
  const depth=new Float32Array(W*H),masks=[];
  for(let i=0;i<4;i++){
    const S=studies[i];
    depth.fill(-1);
    for(const caster of [wood,vines,roses])cast(caster,depth,S);
    for(const layer of layers)illuminate(layer,depth,S,i);
    const mask=groundShade(S,depth,i);
    masks.push(mask);house.add(mask);
  }
  const weights=new Float64Array(4).fill(-1);
  const snap=a=>!a||a<.0005?0:a>.9995?1:a;
  return light=>{
    const a=snap(light?.x),b=snap(light?.y),c=snap(light?.z);
    const delta=abs(a-weights[1])+abs(b-weights[2])+abs(c-weights[3]);
    if(!delta||delta<.007&&max(a,b,c,1-a-b-c)<1)return;
    weights.set([max(0,1-a-b-c),a,b,c]);
    shade.material.opacity=.3-.148*a+.085*b+.135*c;
    shade.material.color.setRGB(.82+.18*a,.87-.19*c,1+.21*b+.16*c);
    for(let i=0;i<4;i++){
      masks[i].visible=weights[i]>.004;masks[i].material.opacity=weights[i];
    }
    // A normal transition only needs two palettes. A rapid change of
    // target still preserves the contributions of all previous lights.
    const active=[];
    for(let i=0;i<4;i++)if(weights[i])active.push(i);
    const [ia,ib=ia]=active;
    const s=weights[ia]/16384,t=active.length===1?0:weights[ib]/16384;
    for(const {colors,inks} of layers){
      const out=colors.array;
      if(active.length<=2){
        const x=inks[ia],y=inks[ib];
        for(let i=0;i<out.length;i++)out[i]=x[i]*s+y[i]*t;
      }else{
        const [day,dawn,noon,dusk]=inks;
        const r=weights[0]/16384;
        for(let i=0;i<out.length;i++)out[i]=day[i]*r+(dawn[i]*a+noon[i]*b+dusk[i]*c)/16384;
      }
      colors.needsUpdate=true;
    }
  };
}

// A handful of split highlights in every pane. Each glass segment has
// a slightly different reflection angle. Catch a low sun first on the
// side facing the observer, with cooler light underneath the trellis.
export function glaziersLight(house,windows){
  const [rand,pick]=sampler(2276),dabs=new Paint(),panes=[];
  const xyz=windows.geometry.attributes.position;
  for(let i=0;i<xyz.count;i+=4){
    const l=xyz.getX(i)+.016,r=xyz.getX(i+1)-.016;
    const b=xyz.getY(i)+.018,t=xyz.getY(i+2)-.018;
    const x=(l+r)/2,y=(b+t)/2,u=rand(l+.08,r-.11);
    const first=dabs.v.length;
    const hue=pick([0xd1dde4,0xffdcaf,0xeccdcb,0xfaedc8,0xf5ebca]);
    // Vertical break at the putty, two patchy ribbons of reflected sky.
    const edge=rand(0,1)<.5?l:r;
    dabs.dash([edge,b,.022],[edge,t,.022],rand(.004,.012),0x6a8bb9,.012,hue);
    for(let j=0;j<5;j++){
      const v=rand(b+.11,t-.09),a=u+rand(-.073,.068),w=rand(.008,.045);
      dabs.dash([a-w,v-.094,.021],[a+w,v+.087,.021],w,hue,w*.37,0xfdf6cf);
    }
    const energy=rand(.44,1),tilt=rand(-.24,.24);
    panes.push({x,y,energy,tilt,first,last:dabs.v.length});
  }
  const gleam=dabs.mesh(house,'Reflets du ciel dans les vitres',{
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.49
  });
  const a=gleam.geometry.attributes.color,base=a.array.slice();
  gleam.material.forceSinglePass=true;gleam.renderOrder=2;
  const lights=new Paint();
  // Tiny broken rims on the old lanterns. The warm reflected spot lives
  // on the glass, in front of the metal backing.
  for(const x of [-1.195,1.195]){
    for(let i=0;i<45;i++){
      const y=rand(3.022,3.282),d=rand(-.078,.078),l=rand(.007,.036);
      lights.dash([x+d,y,2.1],[x+d*.88,y+l,2.1],l*.62,0xff984d,.008,0xffefb4);
    }
    for(let i=1;i<=5;i++)for(let j=0;j<10;j++){
      const ang=j*PI*.2,k=i*.037;
      lights.tri([x,3.16,2.104],[x+cos(ang)*k,3.16+sin(ang)*k,2.104],
        [x+cos(ang+PI*.2)*k,3.16+sin(ang+PI*.2)*k,2.104],0xff932d);
    }
  }
  const glow=lights.mesh(house,'Lueur des lanternes',{transparent:true,opacity:.08,depthWrite:false,blending:T.AdditiveBlending});
  glow.renderOrder=3;glow.material.forceSinglePass=true;
  let px=Infinity,py=Infinity,pz=Infinity,pm=0,pn=0,pd=0;
  return (cam,mist,noon,dusk,wind)=>{
    const x=cam?.position.x||0,z=max(1,(cam?.position.z||0)+70),y=cam?.position.y||2;
    const day=max(0,1-mist-noon-dusk);
    glow.visible=dusk>.005||mist>.2;
    glow.material.opacity=.018*mist+.127*dusk;
    gleam.visible=z<36;
    if(!gleam.visible)return;
    gleam.material.opacity=.44+.15*dusk-.16*mist+.025*wind;
    if(abs(px-x)+abs(py-y)+abs(pz-z)<.008&&abs(pm-mist)+abs(pn-noon)+abs(pd-dusk)<.0005)return;
    px=x;py=y;pz=z;pm=mist;pn=noon;pd=dusk;
    for(const pane of panes){
      const theta=Math.atan2(pane.x-x,z)+pane.tilt;
      const up=Math.atan2(pane.y-y,z);
      const shine=(h,w)=>max(0,1-abs(theta-h)/w)**2;
      const hot=day*(.03+.63*shine(.73,.65))+mist*(.21+.53*shine(.97,.94))+
        noon*(.02+.72*shine(.55,.35)*unit(.46+up*2))+dusk*(.029+1.23*shine(-.9,.81));
      const q=pane.energy*hot;
      for(let j=pane.first;j<pane.last;j+=3){
        a.array[j]=q*base[j]*(.87+.28*mist+.39*noon+.61*dusk);
        a.array[j+1]=q*base[j+1]*(1-.29*dusk);
        a.array[j+2]=q*base[j+2]*(1+.31*mist-.74*dusk+.17*noon);
      }
    }
    a.needsUpdate=true;
  };
}
