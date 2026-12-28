import * as T from 'three';
import {makeBark,willowStudy} from './ecorce.js';
import {bend,breeze} from './breeze.js';
import {Paint,glaze,sampler,groundCanvas,tint,mul,add} from './pigment.js';

const {sin,cos,min,max,hypot,PI,abs}=Math,turn=PI*2;

// Brushes drawn in pigment, not pictures of whole trees. In each row a
// different gesture: canopies, willow switches, undergrowth and sword leaves.
// Gaps between touches allow the cooler layers behind them to show through.
function impressions(){
  const [rand,choose]=sampler(1876);
  return groundCanvas(1024,(ctx,n)=>{
    const step=n/4;
    ctx.lineCap='round';
    const violet=['#918cdd','#858cc9','#9cadce','#9ab7bf','#bcaedf'];
    const mist=['#d8dcc2','#bfd8df','#afbcd5','#d0ccb4','#bde3cd','#aacca8'];
    const light=['#fbffdd','#f8e696','#eef9db','#ffddbf','#c5f6e1','#dce9ff'];
    function touch(x,y,dx,dy,w,colour,curve=0){
      ctx.strokeStyle=colour;ctx.lineWidth=w;ctx.beginPath();
      ctx.moveTo(x,y);ctx.quadraticCurveTo(x+dx*.5+curve,y+dy*.5,x+dx,y+dy);ctx.stroke();
    }
    for(let i=0;i<16;i++){
      ctx.save();ctx.translate(step*(i%4),step*Math.floor(i/4));ctx.scale(step/256,step/256);
      ctx.beginPath();ctx.rect(7,7,242,242);ctx.clip();
      if(i<10){
        // Wet-on-wet base with irregular patches of sunlight.
        const bushes=i>=8;
        for(let l=0;l<25;l++){
          const a=turn*l/25,r=l<13?rand(0,51):rand(49,bushes?70:81);
          const x=128+r*cos(a),y=126+r*sin(a),d=rand(16,30);
          ctx.fillStyle=choose(y>142?violet:mist);
          ctx.beginPath();ctx.ellipse(x,y,d,d*1.14,a,0,turn);ctx.fill();
        }
        for(let j=0;j<1250;j++){
          const a=rand(0,turn),r=Math.sqrt(rand(0,1))*(91+8*cos(7*a+i)+9*sin(a*3));
          const x=128+r*sin(a),y=128+r*cos(a);
          const f=sin(x*.054+.7*sin(.31*y))+cos(.079*y+.51*sin(x*.13))-y*.011+1;
          const col=choose(f+rand(-1,1)>1?light:f<-.6?violet:mist);
          const len=rand(3,j<800?18:11),ang=.43+.72*sin(.062*x-.038*y+i)-bushes*1.29;
          const dx=len*cos(ang),dy=len*sin(ang),w=rand(1.3,6.6);
          const curve=rand(-3,3);
          if(j%3===0)touch(x,y+w*.39,dx*.93,dy,w*.83,violet[j%violet.length],curve);
          touch(x,y,dx,dy,w,col,curve);
          if(j%2===0)touch(x,y-w*.6,dx*.81,dy,.86,choose(light));
          if(j%4===0)touch(x+.4,y-w*.32,dx*.82,dy*.89,w*.19,mist[j%mist.length],curve);
        }
      } else if(i===10||i===11){
        // Arced bamboo branchlets with alternating lances.
        for(let l=0;l<7;l++){
          const dx=rand(-88,88),dy=rand(-47,82),x0=124,y0=120;
          for(let j=0;j<13;j++){
            const t=j/13,x=x0+dx*t,y=y0+dy*t-28*sin(t*PI);
            const u=dx*.41+rand(-10,10),v=rand(.05,1)*41+18*(j%2)-12;
            const y1=y0+dy*(t+1/13)-28*sin((t+1/13)*PI);
            touch(x,y,dx/13,y1-y,1.3,choose(violet));
            touch(x,y,u,v,rand(1.7,4.7),choose(y>128?mist:light),5);
            touch(x+2,y,u*1.24,v*1.18,.85,choose(mist),5);
          }
        }
      } else {
        for(let j=0;j<45;j++){
          const x=rand(93,162),y=rand(216,247),dx=rand(23,229)-x;
          const dy=-rand(82,196)+abs(dx)*.4,curve=-dx*.45;
          const col=choose(j<17?violet:j<35?mist:light);
          touch(x,y,dx,dy,rand(1.9,6.8),col,curve);
          touch(x+2,y,1.1*dx,dy*1.16,.85,choose(light),curve);
        }
      }
      ctx.restore();
    }
  });
}

export function makeSaules(scene,{height,colliders,leafy,bank}){
  const treeFlex=(x,y)=>min(.38,max(0,y-3.1)*.056);
  const softFlex=(x,y,z)=>min(.28,max(0,y-height(x,z))*.19);
  // Individual veils have their own axis in space. A strip can bow over the
  // pond. Only the free ends of the hanging leaves move in the breeze.
  class Veils extends Paint {
    uv=[];wind=[];hedge=false;
    brush(tile,p,q,w,angle,base,tip=base,sway=0){
      const columns=sway?2:4;
      const u=(tile%columns+.018)/columns,v=1-(Math.floor(tile/columns)+.018)/columns,d=.964/columns;
      const dx=.5*w*cos(angle),dz=.5*w*sin(angle);
      if(tile===8||tile===9){
        this.hedge=true;
        // Curve low branches towards the sun. A walked-around hedge must
        // still read as a full volume when seen along the path.
        const arc=(a,k)=>{
          const t=k*2-1,bend=.46*(1-t*t);
          return add(a,t*dx-dz*bend,0,t*dz+dx*bend);
        };
        for(let j=0;j<4;j++){
          const t=j/4,r=t+.25;
          this.quad(arc(p,t),arc(p,r),arc(q,r),arc(q,t),mul(base,.89+.1*j),tip);
          this.uv.push(u+d*t,v,u+d*r,v,u+d*r,v-d,u+d*t,v-d);
        }
        return;
      }
      if(sway){
        // Three connected strips allow the tail to trail the fork. Duplicated
        // seam vertices receive the same displacement and UV coordinate.
        const row=(t,sign)=>[p[0]+(q[0]-p[0])*t+sign*dx,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t+sign*dz];
        this.wind.push({index:this.v.length,top:p,tail:q,weight:sway,dx,dz});
        for(let j=0;j<3;j++){
          const a=j/3,b=(j+1)/3;
          this.quad(row(a,-1),row(a,1),row(b,1),row(b,-1),tint(base,tip,a),tint(base,tip,b));
          this.uv.push(u,v-d*a,u+d,v-d*a,u+d,v-d*b,u,v-d*b);
        }
      }else{
        this.quad(add(p,-dx,0,-dz),add(p,dx,0,dz),add(q,dx,0,dz),add(q,-dx,0,-dz),base,tip);
        this.uv.push(u,v,u+d,v,u+d,v-d,u,v-d);
      }
    }
    finish(scene,name,map){
      const m=this.mesh(scene,name,{map,transparent:true,alphaTest:.39,depthWrite:true,forceSinglePass:true});
      m.renderOrder=-3;
      m.geometry.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
      const a=m.geometry.attributes.position,f=a.array;
      if(!this.wind.length&&!this.hedge)return m;
      a.setUsage(T.DynamicDrawUsage);
      const origin=f.slice(),wind=this.wind;
      if(wind.length){
        m.geometry.computeBoundingSphere();m.geometry.boundingSphere.radius+=1.38;
      }
      this.move=(t,traveller,camera)=>{
        // The soft ends bend out of the way as we walk under a willow.
        // Keep the entire sight line open when the camera orbits the player.
        const x=traveller?.x??0,z=traveller?.z??0,cam=camera?.position;
        const dx=(cam?.x??x)-x,dz=(cam?.z??z)-z,d2=dx*dx+dz*dz||1;
        const eye=height(x,z)+1.62,dy=(cam?.y??eye)-eye;
        if(this.hedge){
          // The nearer brush marks fall away behind the traveller. Preserve
          // the full silhouettes of bushes ahead on the path.
          let changed=false;
          for(let i=0;i<f.length;i+=12){
            for(let j=i;j<=i+3;j+=3){
              const u=f[j]-x,v=f[j+2]-z,k=(u*dx+v*dz)/d2;
              const near=min(1,max(0,k)),rx=u-dx*near,rz=v-dz*near;
              const dist2=rx*rx+rz*rz;
              const bend=dist2<14?max(0,min(1,(14-dist2)/11))*min(1,max(0,.66+k*2.7)):0;
              const y=origin[j+1]-max(0,origin[j+1]-.49)*bend*bend*(3-2*bend);
              if(y!==f[j+1]){f[j+1]=y;changed=true}
            }
          }
          if(changed)a.needsUpdate=true;
          return;
        }
        for(let j=0;j<wind.length;j++){
          const {index,top,tail,weight,dx:halfX,dz:halfZ}=wind[j],span=max(0,top[1]-tail[1]);
          const u=tail[0]-x,v=tail[2]-z;
          const k=max(0,min(1,(u*dx+v*dz)/d2));
          const clearance=2.61+min(.91,d2*.092);
          const proximity=max(0,min(1,(clearance-hypot(u-k*dx,v-k*dz))*.73));
          const raised=min(top[1]-.04,eye+k*dy+1.2);
          const lift=proximity*proximity*(3-2*proximity)*max(0,raised-tail[1]);
          const branch=treeFlex(top[0],top[1]);
          const bx=branch*breeze(top[0],top[2],t),bz=branch*.45*breeze(top[0]+1.6,top[2]-1,t);
          const amplitude=min(.88,(span-lift)*(.083+.36*weight));
          // Opposite edges turn through the gust at slightly different
          // speeds. Their shared seams stay closed as the leaf sprays curl.
          const flutter=sin(t*3.1+top[0]*1.3+top[2]*.74);
          for(let row=0;row<4;row++){
            const q=row/3,reach=amplitude*q*(.41+.59*q);
            const delay=q*min(.58,.091*span);
            const sway=reach?reach*breeze(top[0]+delay*2.7,top[2],t):0;
            const drift=reach?.54*reach*breeze(top[0]+delay*2.7+1.6,top[2]-1,t):0;
            const rise=lift*q+(sway*sway+drift*drift)/max(.2,2*span*q);
            const twist=sway*(.37+.12*flutter)+drift*.51,arc=-.5*twist*twist;
            const tx=halfX*arc-halfZ*twist,tz=halfZ*arc+halfX*twist;
            const i=index+(row===3?30:row*12);
            for(let a=i;a<=i+3;a+=3){
              const edge=(a===i?-1:1)*(row===3?-1:1);
              f[a]=origin[a]+bx+sway+edge*tx;
              f[a+1]=origin[a+1]+rise+edge*twist*.18;
              f[a+2]=origin[a+2]+bz+drift+edge*tz;
              if(row===1||row===2){
                const prev=a===i?i-3:i-6;
                f[prev]=f[a];f[prev+1]=f[a+1];f[prev+2]=f[a+2];
              }
            }
          }
        }
        a.needsUpdate=true;
      };
      return m;
    }
  }

  const [rand,choose]=sampler(1921),atlas=impressions();
  const trunks=new Paint(),crowns=new Veils(),curtains=new Veils(),shrubs=new Veils(),grass=new Paint(),flowers=new Paint();
  const cool=[0x455b76,0x597397,0x4c8382,0x6a7993,0x3e6662,0x385c73];
  const moss=[0x82a454,0x8ca847,0x99b663,0xa7ba66,0x75b9a2,0x418579];
  const citron=[0xe9e47a,0xd0e177,0xffffa2,0xfbda82,0xd4e7a5,0xaec785];
  const bark=[0x736d63,0x615866,0x675758,0x545969,0x474655],dark=0x284772;
  const point=(a,r,y=0)=>[r*cos(a),y,r*sin(a)];
  const rise=(p,a,r,y)=>add(p,...point(a,r,y));
  const woodGrain=makeBark(),limb=woodGrain.limb;
  function crown(p,size,tone,shadow=choose(cool),bright=choose(citron),count=3){
    // Several overlapped lobes, crossed in three dimensions. Edges remain
    // porous even at a distance and columns of light pass through them.
    const a=rand(0,turn);
    for(let j=0;j<count;j++){
      const b=a+j*2.4,f=j<2?0:rand(.16,.33),dy=j<2?0:rand(-.14,.2);
      const q=rise(p,b,size*f,dy*size);
      const h=size*(j<2?1:rand(.51,.91)),u=rand(-.17,.17)*h,v=rand(-.21,.21)*h;
      const lighting=max(.06,min(.75,.23+.24*sin(b)-.13*cos(b)+dy));
      const c=tint(tone,bright,lighting);
      crowns.brush(Math.floor(rand(0,8)),add(q,u,h*.5,v),add(q,-u,-h*.5,-v),h*rand(.88,1.52),b,c,tint(shadow,tone,lighting*.76));
    }
  }
  function clear(x,z){
    return (abs(x)>3.6||z>-16)&&abs(z+6)>2.1&&(abs(x)>4||z<11);
  }
  // Share the actual timber and crown positions with the changing light.
  const casters=scene.userData.shoreTrees={branches:[],leaves:[]};
  function treeRoot(p,r){
    colliders.push({x:p[0],z:p[2],w:2*r,d:2*r,canopyRadius:r+.5});
  }
  // Multicoloured high canopy behind the walking path. Sparse red maple,
  // pale poplar, a handful of ginkgo among the cool broad-leaved trees.
  function copse(x,z,h,size,kind){
    const p=[x,height(x,z)-.13,z],r=size*.058;
    const trunk=choose(bark),a=rand(0,turn);
    const q=rise(p,a,.15*size,h*.39),u=rise(q,a+1.6,.11*size,h*.29),v=rise(u,a+3,.19*size,h*.28);
    treeRoot(p,r);
    casters.branches.push([p,q,r*4.3],[q,u,r*2.7],[u,v,r*1.65]);
    casters.leaves.push([v,size*1.37]);
    limb([p,q,u,v],[r,r*.71,r*.41,.035],trunk);
    const tone=kind===1?0xad6e60:kind===2?0xc1ba42:choose(moss);
    const bright=kind===1?0xffab77:kind===2?0xffe682:choose(citron);
    const shade=kind===1?0x684d6b:choose(cool);
    crown(v,size,tone,shade,bright,4);
    for(let j=0;j<4;j++){
      const b=a+j*2.36,beg=j<2?q:u,branch=rise(beg,b,size*.29,h*rand(.04,.18));
      const end=rise(branch,b+rand(-.53,.53),size*rand(.18,.38),h*rand(.07,.17));
      casters.branches.push([beg,end,r*1.49]);casters.leaves.push([end,size]);
      limb([beg,branch,end],[r*.52,r*.33,.018],trunk,4);
      crown(end,size*rand(.61,.91),tint(tone,shade,j<2?.36:.09),shade,bright);
    }
  }
  for(let i=0;i<58;i++){
    const a=i/58*turn+rand(-.027,.027),r=rand(24,33);
    const x=r*cos(a),z=-2+r*sin(a);
    if(abs(x)<6&&z<0||z < -29 ||z>28)continue;
    copse(x,z,rand(6.7,15),rand(4.5,8),i%13===3?1:i%7===0?2:0);
  }
  // Solve the winding edge itself, not an ellipse approximating it.
  function shore(a,d=0){
    let r=17+d;
    for(let i=0;i<7;i++)r+=d-bank(r*cos(a),r*sin(a)-2);
    const x=r*cos(a),z=r*sin(a)-2;
    return [x,height(x,z),z];
  }
  // Old pollarded willows lean out over the pond. Long branches splay in a
  // fan from a swollen fork; each carries short fans of finer switches.
  function willow(a,reach,h,width){
    const p=add(shore(a,.64),0,-.28,0),b=a+PI;
    const q=rise(p,b+.63,1.05,h*.25),r=rise(q,b-.7,1.17,h*.21);
    treeRoot(p,.65);
    casters.branches.push([p,q,2.38],[q,r,1.88]);
    // An old pollard swells where the fans of thin branches spring up.
    // Carry the bark past that fork and round off the cut on its far side.
    const burl=rise(r,b,.16,.29),tip=rise(burl,b-.44,.12,.27);
    limb([p,rise(p,b+.85,.38,h*.131),q,rise(q,b-.19,.43,h*.096),r,burl,tip],
      [.81,.57,.53,.43,.58,.45,.013],0x655561,9);
    for(let j=0;j<4;j++){
      const c=j*turn/4,v=rise(p,c,rand(.72,1.25),.42);
      limb([q,v,rise(v,c,.81,-.43)],[.21,.19,.04],choose(bark));
    }
    const tone=choose(moss);
    for(let j=0;j<10;j++){
      const c=b+(j%5-2)*width+(j>4?.18:0)+rand(-.08,.08);
      const length=reach*rand(.86,1.06)*(j<5?1:.5);
      const end=rise(r,c,length,h*rand(.27,.53));
      const shoulder=rise(r,c+.23,length*.34,h*rand(.21,.32));
      const tip=rise(end,c+PI+.23,length*.19,h*.089);
      casters.branches.push([r,shoulder,.66],[shoulder,tip,.45]);
      casters.leaves.push([tip,5.6]);
      limb([r,shoulder,tip,end],[.21,.17,.087,.032],choose(bark));
      crown(tip,rand(3.7,5.1),tone);
      crown(end,rand(2,3.8),tone);
      for(let k=0;k<5;k++){
        const d=rand(0,turn),spray=rise(end,d,rand(.16,1.58),rand(-.66,.35));
        const sun=max(0,min(1,.13+.37*sin(d)-.23*cos(d)+rand(-.22,.74)));
        const green=mul(tint(choose(moss),choose(citron),sun),.97+sun*.31);
        const slate=tint(choose(cool),green,.11+sun*sun*.76);
        const span=spray[1]-rand(-.1,4.4);
        for(let l=0;l<2;l++){
          const base=rise(spray,d+2.18*l,rand(.06,.47),rand(-.2,.43));
          const tail=rise(base,d,rand(.12,1.31),-span*rand(.64,1));
          const light=l===1?tint(green,choose(citron),.34):green;
          curtains.brush(Math.floor(rand(0,4)),base,tail,rand(1.16,2.39),d+l*1.95,light,slate,rand(.06,.19));
        }
      }
    }
  }
  willow(2.94,7.65,8.28,.39);
  willow(.12,5.18,7.6,.59);
  willow(3.96,4.23,8.11,.57);
  willow(5.36,5.93,9.3,.51);
  willow(2.29,4.3,8.6,.5);
  willow(.86,5,9.1,.55);
  // A pair of loose bamboo groves on either side of the northern opening.
  for(const sign of [-1,1]){
    for(let j=0;j<27;j++){
      const x=sign*rand(4.54,10.6),z=rand(-29.6,-22);
      if(bank(x,z)<5.4)continue;
      const p=[x,height(x,z)-.09,z],size=rand(4.1,9.6),a=rand(0,turn),lean=rand(.3,1.87);
      const stem=choose([0x769a76,0xb1b565,0x699070,0x527267,0x89995b]);
      const at=t=>rise(p,a,t*t*lean,t*size);
      casters.branches.push([p,at(.5),.23],[at(.5),at(1),.18]);
      casters.leaves.push([at(.64),1.81],[at(1),2.23]);
      for(let k=0;k<5;k++){
        const q=at(k/5),r=at((k+1)/5);
        trunks.pole(q,r,.065-k*.009,stem,.059-k*.009,4);
        trunks.pole(q,add(q,0,.081,0),.074-k*.009,0x494e54,.072-k*.009,4);
        if(k===0)continue;
        for(let i=0;i<2;i++){
          const b=k*2.39+i*PI;
          const leaf=rise(r,b,rand(.28,.83),rand(-.24,.7));
          const col=tint(choose(moss),choose(citron),rand(.18,.65));
          crowns.brush(10+i,add(leaf,0,.86,0),add(leaf,.31,-.9,.26),rand(1.3,2.42),b,col,choose(cool));
        }
      }
    }
  }
  function bush(p,h,d){
    const shade=choose(cool),leaf=choose(moss);
    const r=bank(p[0],p[2]);
    if(r>5)d=min(d,(r-4.9)*1.31);
    for(let j=0;j<4;j++){
      const a=2.4*j;
      const bottom=rise(p,a,d*rand(.03,.19),-.47);
      const top=rise(bottom,a,d*rand(.06,.19),h*rand(.84,1.38)+.48);
      shrubs.brush(8+j%2,top,bottom,d*rand(.82,1.48),a,tint(leaf,choose(citron),rand(.04,.62)),shade);
    }
  }
  for(let i=0;i<110;i++){
    const a=turn*i/110;
    const p=shore(a,rand(6.6,13));
    if(abs(p[0])<4.8&&p[2]<0||p[2]<-29)continue;
    bush(p,rand(1.2,3.9),rand(2.8,5));
  }
  for(let i=0;i<70;i++){
    const a=turn*i/70;
    const p=shore(a,rand(.41,1.11));
    if(clear(p[0],p[2])&&rand(0,1)<.61)bush(p,rand(.41,1.3),rand(.89,2.17));
  }
  // Reed beds follow the contours at three depths. The blade tips are
  // little touches of cadmium against the blue-greens in the shade.
  const reeds=new Veils(),swords=[0x6daaa3,0x88af8b,0x589089,0x728cc5,0xa9c95e];
  for(let i=0;i<270;i++){
    const a=turn*i/270,depth=rand(-.85,1.3);
    const p=add(shore(a,depth),0,-.071,0);
    if(!clear(p[0],p[2]))continue;
    const h=rand(.44,1.52)*(.74+.24*sin(a*22)+.19*cos(a*8));
    const shade=choose(cool),tip=tint(choose(swords),choose(citron),rand(.04,.73));
    const axis=rand(0,turn);
    for(let k=0;k<2;k++){
      const b=axis+k*1.67;
      reeds.brush(12+i%4,rise(p,a+PI,.16,h*1.31),p,.58+h*.74,b,tip,shade);
    }
    for(let j=0;j<7;j++){
      const b=axis+j*2.39,r=rand(.12,.76)*h;
      const blade=rise(p,b,rand(.01,.21),0),q=rise(blade,b,r*.29,h*rand(.39,.64));
      const v=rise(q,b,r*.71,h*rand(.21,.56)),w=rand(.015,.056);
      const u=[sin(b),0,-cos(b)],c=choose(swords);
      grass.dash(blade,q,w,shade,w,c,u);grass.dash(q,v,w,c,.002,tip,u);
    }
  }
  // Irregular ferns above the steepest banks, along the outer edge of
  // the footpath and around the feet of the willows.
  const sprays=new Paint();
  for(let i=0;i<67;i++){
    const a=turn*i/67;
    const p=add(shore(a,i%2?rand(.59,1.07):rand(5.81,6.42)),0,-.078,0);
    if(!clear(p[0],p[2]))continue;
    for(let j=0;j<5;j++){
      const b=a+j*2.39,l=rand(.41,1.24);
      const at=t=>rise(p,b,t*l,(1.39*t-.97*t*t)*l);
      const c=choose(moss),e=choose(citron);
      for(let k=0;k<8;k++){
        const t=k/8,q=at(t),r=at(t+.125);
        const tone=tint(c,e,t*.58);
        sprays.dash(q,r,.01,c,.008,tone);
        if(!k)continue;
        const w=(.05+.13*sin(t*PI))*l;
        for(const s of [-1,1]){
          const end=rise(r,b+s*1.24,w,rand(-.06,.02));
          sprays.tri(q,r,end,tone,tint(c,e,t*.85));
        }
      }
    }
  }
  // Irises carry three drooping falls and three upright standards.
  const irisColours=[
    [0x423e92,0x9775db,0xd4b4ff],[0x373c98,0x7373d8,0xb5befd],
    [0xb96027,0xffb33e,0xfffa92],[0x9267a4,0xffd0db,0xfff9cd]
  ];
  const [curl]=sampler(91072);
  for(let i=0;i<37;i++){
    const a=turn*i/37;
    const [deep,mid,high]=i%3?irisColours[i%2]:choose(irisColours);
    for(let j=0;j<6;j++){
      const p=add(shore(a+rand(-.052,.052),rand(-.39,.68)),0,-.05,0);
      if(!clear(p[0],p[2]))continue;
      const b=rand(0,turn),h=rand(.48,1.23),w=rand(.081,.156);
      const head=rise(p,b,rand(.03,.31),h);
      grass.dash(p,head,.016,choose(cool),.009,choose(moss));
      for(let k=0;k<3;k++){
        const r=b+k*turn/3+curl(-.18,.18),f=r+1.07;
        const pt=(a,d,y,u)=>add(head,w*(cos(a)*d-sin(a)*u),w*y,w*(sin(a)*d+cos(a)*u));
        const knee=pt(r,.83,.43,0),l=pt(r,.89,.23,-.52),q=pt(r,.92,.19,.53);
        const tip=pt(r,1.42,curl(-.64,-.39),.057);
        const a=pt(r,1.31,-.23,-.41),c=pt(r,1.29,-.16,.39);
        // Curl the lips of the falls down below the ochre beards.
        flowers.tri(head,l,knee,mid,high);
        flowers.tri(head,q,knee,deep,high);
        flowers.quad(l,knee,tip,a,mid,deep);
        flowers.quad(knee,q,c,tip,high,mid);
        flowers.dash(add(head,0,.011,0),add(knee,0,.009,0),w*.14,0xff9421,w*.079,0xfff4a8);
        flowers.dash(q,c,w*.061,high,w*.018,0xffc7cf);
        // A warmer edge against the violet folds of the three standards.
        const lower=pt(f,.33,.62,-.3),upper=pt(f,.42,.71,.37);
        const edge=pt(f,.46,1.26,-.37),edge2=pt(f,.49,1.21,.39);
        const peak=pt(f,.27,curl(1.34,1.65),.06);
        flowers.tri(head,lower,upper,deep,mid);
        flowers.quad(lower,upper,edge2,edge,mid,high);
        flowers.tri(edge,edge2,peak,high,0xffeed9);
        flowers.dash(pt(f,.28,.46,.02),pt(f,.53,1.22,-.13),w*.061,high,w*.03,0xffecd4);
      }
    }
  }
  // Pale sprays on the bright face of the hedges. Accents nearest the
  // footpath project independently of the darker, broad strokes behind.
  for(let i=0;i<97;i++){
    const a=turn*i/97;
    if(sin(a*7)+cos(a*13)<-.7)continue;
    const p=add(shore(a,rand(5.58,6.45)),0,-.099,0);
    if(abs(p[0])<4&&p[2]<0)continue;
    const bloom=choose([0xfba081,0xfacbc3,0xffee8f,0xe5b2de,0xd4caff]);
    const leaves=choose(moss),shade=choose(cool),sun=choose(citron);
    for(let j=0;j<4;j++){
      const b=a+j*2.39,l=rand(.27,.71),h=rand(.56,1.43);
      let head=rise(p,b,l*.54,.021);
      for(let k=1;k<=5;k++){
        const t=k/5,top=rise(p,b,l*(.54+t*.67),h*t);
        const c=tint(shade,leaves,t);
        sprays.dash(head,top,.019,c,.011,c);
        const r=b+k*2.4;
        const end=rise(top,r,rand(.09,.31),rand(.03,.21));
        sprays.dash(top,end,rand(.029,.086),c,.008,tint(leaves,sun,.71*t),point(r,1));
        head=top;
      }
      if((j+i)%3!==0)continue;
      for(let k=0;k<8;k++){
        const r=k*2.39,c=rise(head,r,rand(.01,.12),rand(-.079,.118));
        sprays.dash(c,rise(c,r,.088,rand(.014,.092)),rand(.026,.06),bloom,.035,0xfff9da,point(r,1));
      }
    }
  }
  // Seen through gaps in the orchard: a rolling, hazy succession of meadows,
  // green-grey poplars, wheat and a low flowering verge on the outer paths.
  const [field,ochre]=sampler(44623),valley=new Paint(),poplars=new Veils(),wood=new Paint();
  const openAir=[];
  for(const [x,z,ax,az,count] of [[-36,28,1,0,72],[35,29,0,-1,118],[-35,-89,0,1,118],[36,-88,-1,0,72]]){
    const at=(u,d,y)=>[x+ax*u-az*d,y,z+az*u+ax*d];
    const hill=(u,d)=>.30+d*.047+max(0,d*.104)*(sin(.17*u+d*.06)*.35+.53+.4*sin(u*.053+.19*d));
    const steps=[-2,3,12,25,48,80,110];
    for(let i=0;i<steps.length-1;i++){
      const d=steps[i],e=steps[i+1];
      for(let j=-e-9;j<count+e+8;j+=3){
        const color=ochre([0x96a258,0x809356,0xbbba69,0xb7af76,0x94a352]);
        const shade=tint(color,0x8c99bf,min(1,.21+i*.13));
        valley.quad(at(j,d,hill(j,d)),at(j+3,d,hill(j+3,d)),at(j+3,e,hill(j+3,e)),at(j,e,hill(j,e)),shade,tint(shade,0x9cadcf,.27));
      }
    }
    for(let j=-4;j<count+6;j+=.65){
      const d=field(.4,3.8),u=j+field(-.46,.46),h=field(.9,2.4);
      const sun=ochre([0x9abc57,0xece279,0x76ad88,0xbecd5e,0x83a44c]);
      const shade=ochre(cool),ang=Math.atan2(az,ax);
      poplars.brush(8,at(u,d,h),at(j,d,.06),field(2.2,4),ang,sun,shade);
      for(let k=0;k<10;k++){
        const w=field(-.3,.3),p=at(u+w,-4.3+field(0,1.9),.29),q=add(p,field(-.09,.09),field(.17,.65),field(-.08,.08));
        wood.dash(p,q,field(.031,.094),shade,.01,sun,[az,0,-ax]);
        if(k%3===0)wood.dash(q,add(q,ax*.108,.09,az*.108),.079,ochre([0xcd3382,0xdf877a,0xffdb82,0x847cc7]),.034,0xfffcd3,[az,0,-ax]);
      }
    }
    for(let j=-6;j<count+12;j+=1.17){
      const d=field(3,24),h=field(3.2,8.9)+1.55*sin(j*.32)+(j%14<4?5:0),y=hill(j,d),w=field(2.8,5.6);
      const shade=ochre([0x355766,0x475777,0x7777a9]),sun=ochre([0x719870,0x92ab5a,0x6daaa0,0x98b397,0xb4bc7c]);
      wood.pole(at(j,d,.1),at(j+.27,d,y+h*.91),.125,0x68626a,.034,4);
      for(let k=0;k<6;k++){
        const l=field(.36,1),p=at(j+field(-.55,.55),d,y+h*l);
        poplars.brush(k%4,add(p,.13,h*.32,.08),add(p,-.16,-h*.31,0),w*(1.44-l*.63),field(0,PI),tint(sun,0xdddaae,l*.32),shade);
      }
    }
    openAir.push(glaze(valley.mesh(scene,'Les coteaux'),leafy,7.2,1.22));
    openAir.push(wood.mesh(scene,'Prairie'));
    const trees=poplars.finish(scene,'Peupliers',atlas);poplars.uv=[];
    openAir.push(trees);
  }
  for(const m of openAir)m.geometry.computeBoundingBox();
  const land=[glaze(sprays.mesh(scene,'Fougères et fleurs'),leafy,2.4,1.31)],reflections=[];
  const moving=[{m:land[0],update:bend(land[0],softFlex)}];
  function mirror(m,flex){
    const twin=new T.Mesh(m.geometry,m.material.clone());
    twin.material.color.multiply(new T.Color(0x9ab3e3));
    twin.scale.y=-1;twin.renderOrder=m.renderOrder-1;
    twin.name='Reflet · '+m.name;scene.add(twin);
    land.push(m);reflections.push(twin);
    if(flex)moving.push({m,twin,update:bend(m,flex)});
    return {m,twin};
  }
  mirror(woodGrain.finish(scene),treeFlex);
  mirror(glaze(trunks.mesh(scene,'Écorces et bambous'),leafy,3.7,1.36),treeFlex);
  mirror(crowns.finish(scene,'La canopée',atlas),treeFlex);
  const willowLeaves=mirror(curtains.finish(scene,'Les saules',willowStudy()));
  const hedges=mirror(shrubs.finish(scene,'La berge',atlas),(x,y,z)=>min(.135,softFlex(x,y,z)*.54));
  mirror(reeds.finish(scene,'Les roseaux',atlas),softFlex);
  mirror(glaze(grass.mesh(scene,"Les herbes d'eau"),leafy,2.3,1.28),softFlex);
  mirror(flowers.mesh(scene,'Iris'),softFlex);
  // The cut-out of the pond bounds every reflected silhouette. Skip
  // all of them at once while looking towards the house and the Clos.
  const pool=new T.Box3(new T.Vector3(-18.5,-.4,-22),new T.Vector3(18.5,.4,18));
  const volume=new T.Frustum(),matrix=new T.Matrix4();
  for(const m of land){
    if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
    m.geometry.boundingBox.expandByScalar(m===willowLeaves.m?1.38:.35);
  }
  return function tick(t,s,cam){
    if(cam?.isCamera){
      volume.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
      const visible=volume.intersectsBox(pool);
      for(const m of reflections)m.visible=visible;
      for(const m of land)m.visible=volume.intersectsBox(m.geometry.boundingBox);
      for(const m of openAir)m.visible=volume.intersectsBox(m.geometry.boundingBox);
    }
    for(const b of moving)if(!t||b.m.visible||b.twin?.visible)b.update(t);
    if(!t||willowLeaves.m.visible||willowLeaves.twin.visible)curtains.move(t,s,cam);
    if(!t||hedges.m.visible||hedges.twin.visible)shrubs.move(t,s,cam);
  };
}
