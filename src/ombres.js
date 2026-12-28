import * as T from 'three';
import {bridgeHeight} from './pont.js';
import {sampler,groundCanvas} from './pigment.js';
import {breeze} from './breeze.js';
import {castVector,portions} from './heures.js';

const {sin,cos,min,max,abs,hypot,PI}=Math;
const pigment=[0x49568d,0x6468aa,0x333076,0x393269].map(c=>new T.Color(c));

// Strips for narrow penumbras and loose masses of leaves. A second brush
// lifts paint out of the washes to let flecks of sunlight show through.
function impressions(){
  const [rand,choose]=sampler(8401);
  return groundCanvas(512,g=>{
    g.lineCap='round';
    const blues=['#cfeaff','#f8d5fc','#dbdcff','#c6ffef','#fff0ff','#ffe2d8'];
    function swipe(x,y,u,v,r,a,c='#fff'){
      g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=r;
      g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
    }
    for(let i=0;i<16;i++){
      g.save();g.translate((i%4)*128,128*(i>>2));
      g.beginPath();g.rect(3,3,122,122);g.clip();
      if(i<4){
        for(let j=0;j<20;j++){
          const w=104-4.3*j,y=64+rand(-2,2);
          swipe(0,y,128,y+rand(-4,4),w,.025+j*.0068,choose(blues));
        }
        for(let j=0;j<145;j++){
          const x=rand(-15,124),y=64+rand(-36,36);
          swipe(x,y,x+rand(2,34),y+rand(-6,3),rand(.8,8),rand(.03,.26),choose(blues));
        }
      }else{
        for(let j=0;j<17;j++){
          const a=j*2.39,d=rand(6,39),x=64+cos(a)*d,y=64+sin(a)*d;
          const radius=rand(12,25);
          for(let k=0;k<8;k++){
            const l=radius*(1.9-k*.19);
            swipe(x-4,y,x+4,y-2,l,.035,choose(blues));
          }
          for(let k=0;k<16;k++){
            const u=x+rand(-12,10),v=y+rand(-13,15);
            swipe(u,v,u+rand(1,13),v+rand(-7,2),rand(1,10),rand(.05,.4),choose(blues));
          }
        }
        g.globalCompositeOperation='destination-out';
        for(let j=0;j<124;j++){
          const x=rand(7,119),y=rand(10,118);
          swipe(x,y,x+rand(1,11),y+rand(-6,1),rand(.5,6),rand(.07,.87));
        }
      }
      // Fade to clear within the tile so a loose stroke never reveals a
      // square boundary. Overlapping timber pieces meet with soft tips.
      const taper=i<4?g.createLinearGradient(4,0,124,0):g.createRadialGradient(64,64,23,64,64,59);
      if(i<4){taper.addColorStop(0,'transparent');taper.addColorStop(.08,'white');}
      taper.addColorStop(i<4?.92:.36,'white');taper.addColorStop(1,'transparent');
      g.globalCompositeOperation='destination-in';g.globalAlpha=1;g.fillStyle=taper;g.fillRect(0,0,128,128);
      g.restore();
    }
  });
}

// On the arched bridge the receiver can slope towards or away from
// the sun. Intersect the ray with the deck, including the flat approaches.
function fall(x,y,dx){
  let a=0,b=y;
  for(let n=0;n<11;n++){
    const c=(a+b)*.5;
    if(c+bridgeHeight(x+dx*c)<y)a=c;else b=c;
  }
  return (a+b)*.5;
}

export function makeShadows(scene,{bank}){
  const [rand,choose]=sampler(780302),map=impressions();
  const floor=scene.getObjectByName('Lattes · lumière oblique');
  const {timber,hoops,section}=scene.getObjectByName('Le Clos Normand').userData.orchard;
  const plots=[];
  // One indexed mesh per garden, shared by raster and WebGL. Each stamp
  // is attached to its caster in world space, never to the viewer.
  function bed(name,shore=false,deck=false){
    const marks=[],indices=[],uv=[];
    function patch(a,b,width,rows,cols){
      const tile=b?choose([0,1,2,3]):Math.floor(rand(4,16));
      const first=uv.length/2,offset=tile%4,top=tile>>2;
      marks.push({a,b,width,rows,cols,first,slant:rand(-.54,.61)});
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
        const k=uv.length/2;
        uv.push((offset+.032+.936*i/cols)*.25,1-(top+.032+.936*j/rows)*.25);
        if(i<cols&&j<rows)indices.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2);
      }
    }
    const line=(a,b,w,segments=1)=>patch(a,b,w,shore&&w>1.5?3:1,segments);
    const leaves=(a,w)=>patch(a,null,w,deck?3:shore&&w>3?2:1,deck?5:shore&&w>3?3:1);
    plots.push(()=>{
      const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(uv.length*1.5),3);
      pos.setUsage(T.DynamicDrawUsage);geo.setIndex(indices);geo.setAttribute('position',pos);
      geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false,
        fog:false,forceSinglePass:true});
      const mesh=new T.Mesh(geo,mat);
      mesh.name='Ombres · '+name;mesh.renderOrder=deck?6:1;mesh.frustumCulled=false;scene.add(mesh);
      let prevX,prevZ,prevT;
      return (t,dx,dz,soft,alpha,color,eye)=>{
        const range=eye?(deck?36-abs(eye.z+6):shore?eye.z+63:7-eye.z):10;
        mesh.visible=range>0;
        if(!mesh.visible)return;
        mat.opacity=alpha*min(1,range*.1)*(deck?floor.material.opacity:shore?.75:1);mat.color.copy(color);
        const moved=prevX===undefined||abs(prevX-dx)+abs(prevZ-dz)>1e-5;
        if(!moved&&prevT===t)return;
        if(moved){prevX=dx;prevZ=dz;}
        prevT=t;
        const flow=Math.atan2(dz,dx),span=hypot(dx,dz);
        for(const m of marks){
          const {a,b,width,first,cols,rows}=m;
          if(b&&!moved)continue;
          const h=deck?fall(a[0],a[1],dx):max(0,a[1]-.34);
          let x=a[0]+dx*h,z=a[2]+dz*h,ax,az,w;
          if(b){
            const d=deck?fall(b[0],b[1],dx):max(0,b[1]-.34);
            ax=b[0]+dx*d-x;az=b[2]+dz*d-z;
            w=width*(deck?soft*.88:soft);
            // Small overlap where the ironwork and its posts meet.
            x-=ax*.077;z-=az*.077;ax*=1.154;az*=1.154;
          }else{
            const air=breeze(a[0],a[2],t)*min(.2,.046*h);
            const angle=flow+m.slant+.17*air;
            w=width*(.87+.13*soft);
            ax=cos(angle)*w*(1+.38*span);az=sin(angle)*w*(1+.38*span);
            x+=air-ax*.5;z+=air*.32-az*.5;
          }
          if(shore){
            // Trim on the bank before drawing. Never squeeze whole trees
            // against the shoreline or span the water with triangles.
            if(b){
              const d0=bank(x,z)-1.9,d1=bank(x+ax,z+az)-1.9;
              if(d0<=0&&d1<=0)w=0;
              else if(d0<=0){
                const k=d0/(d0-d1);
                x+=ax*k;z+=az*k;ax*=1-k;az*=1-k;
              }else if(d1<=0){
                const k=d0/(d0-d1);
                ax*=k;az*=k;
              }
            }else{
              const u=x+ax*.5,v=z+az*.5;
              const radius=.5*hypot(ax,az);
              // A soft edge of foliage reaches the grass from the dry
              // side. Keep the centre of its wash on the sand.
              const d=bank(u,v)-1.7;
              if(d<=-radius)w=0;
              else if(d<radius){
                const k=(radius+d)/(2*radius);
                const shift=(radius-d)*.5/max(1,hypot(u,v+2));
                ax*=k;az*=k;w*=k;
                x=u+u*shift-ax*.5;z=v+(v+2)*shift-az*.5;
              }
            }
            if(!w){
              pos.array.fill(0,first*3,(first+(rows+1)*(cols+1))*3);continue;
            }
          }
          const norm=w/max(.0001,hypot(ax,az)),bx=-az*norm,bz=ax*norm;
          let k=first;
          for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
            let u=x+ax*(i/cols)+bx*(j/rows-.5),v=z+az*(i/cols)+bz*(j/rows-.5),y=.365;
            if(deck){
              u=max(-16.99,min(16.99,u));v=max(-7.158,min(-4.842,v));
              y=bridgeHeight(u)+.016;
            }else if(shore){
              const d=bank(u,v);
              if(d<2)y-=(2-d)*.143;
            }
            pos.setXYZ(k++,max(-37.9,min(37.9,u)),y,max(-83.9,min(35.9,v)));
          }
        }
        pos.needsUpdate=true;
      };
    });
    return {line,leaves};
  }

  const clos=bed('Clos Normand');
  for(const {root,bend,fork,s,tips,h} of timber){
    if(root[2]<-77)continue;
    clos.line(root,bend,s*4.4);clos.line(bend,fork,s*3.6);
    for(const tip of tips){
      clos.line(fork,tip,s*1.58);
      clos.leaves(tip,h*rand(.54,.91));
    }
  }
  for(const z of hoops){
    for(const offset of [-.29,.29]){
      let last=[3.12,.34,z+offset];
      for(let i=0;i<=18;i++){
        const [x,h]=section(i*PI/18),p=[x,h+.34,z+offset];
        clos.line(last,p,.25);last=p;
        if(rand(0,1)<.75)clos.leaves(p,rand(.87,2.16));
      }
      clos.line(last,[-3.12,.34,z+offset],.25);
    }
  }
  const bankShade=bed('Saules',true);
  const {branches,leaves}=scene.userData.shoreTrees;
  for(const [a,b,w] of branches)bankShade.line(a,b,w,w>.8?5:2);
  for(const [tip,size] of leaves)bankShade.leaves(tip,size);
  const pont=bed('Pont japonais',false,true);
  const post=(x,h)=>[x,bridgeHeight(x)+h,-4.83];
  for(let i=-10;i<=10;i++){
    const x=i*1.14;
    pont.line(post(x,0),post(x,1.17),.416,7);
    if(i===10)break;
    for(const [h,w] of [[.945,.367],[.315,.202]]){
      for(let k=0;k<3;k++)pont.line(post(x+k*.38,h),post(x+(k+1)*.38,h),w,2);
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<22;i++)pont.leaves([side*rand(7.86,13.07),rand(3.47,4.42),rand(-5.1,-4.26)],rand(.89,2.43));
  }
  const draw=plots.map(build=>build()),color=new T.Color();
  return (t,s,cam)=>{
    const {x:mist,y:summer,z:dusk}=scene.userData.giverny;
    const weights=portions(scene.userData.giverny);
    color.setRGB(0,0,0);let dx=0,dz=0;
    for(let i=0;i<4;i++){
      const w=weights[i],c=pigment[i];
      dx+=castVector[i][0]*w;dz+=castVector[i][1]*w;
      color.r+=c.r*w;color.g+=c.g*w;color.b+=c.b*w;
    }
    const softness=1.18+mist*.95-summer*.26+dusk*.11;
    const opacity=.55-.31*mist+.24*summer+.13*dusk;
    for(const update of draw)update(t,dx,dz,softness,opacity,color,cam?.position);
  };
}
