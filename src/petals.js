import * as T from 'three';
import {Paint,groundCanvas,sampler,add,mul,tint} from './pigment.js';
import {bend} from './breeze.js';

const {PI,sin,cos,min,max,abs}=Math,turn=2*PI;
// Pigments from shadow to final, almost dry touches. The arrangement
// of the whorls distinguishes the species even in a monochrome light study.
const mixtures=[
  ['392966','5944ae','876ce4','ccb2ff','f9e3ff','ffb546'], // irises
  ['782557','bc3660','f1638e','ffa9ac','fff2e1','ffb444'], // peonies
  ['6b1c48','b9183e','ed2b27','ff6539','ffb881','37223f'], // oriental poppies
  ['746798','b4a1c9','ebdae4','fff5cf','fffef0','ec8621'], // daisies
  ['a12e38','db551c','ffa618','ffdd3d','fff8b6','993321'], // marigolds
  ['731d5d','ad2c6e','e74a7c','fe8793','ffe5ce','ffd363'], // hollyhocks
  ['292769','5049b2','5179e4','83b4f7','c1ebff','ffede4'], // cornflowers
  ['a82638','dc451f','fb7818','ffbd21','ffe789','823239']  // nasturtiums
].map(row=>row.map(c=>'#'+c));
const whorls=[
  [[3,.49,1],[3,.34,.72]],
  [[8,.44,1],[7,.34,.77],[5,.32,.49]],
  [[5,.64,1]],
  [[15,.165,1]],
  [[10,.28,1],[8,.3,.76],[7,.26,.56]],
  [[5,.71,1]],
  [[11,.265,1],[8,.21,.67]],
  [[5,.57,1]]
];

// Every petal has its own curve, colour seams, split highlights and shadow
// at the root. All the tiny marks remain on the petals when the stems bend.
function oilStudies(){
  const [rand,choose]=sampler(74351),size=240;
  return groundCanvas(5*size,g=>{
    g.lineCap='round';
    function line(p,q,r,width,c){
      g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.moveTo(...p);
      g.quadraticCurveTo(...q,...r);g.stroke();
    }
    function dab(x,y,r,c){
      line([x-r*.53,y+r*.29],[x,y-r*.21],[x+r*.67,y-r*.42],r,c);
    }
    function petal(d,w,p,kind){
      const warp=rand(-.18,.18),skew=rand(-.36,.36);
      const xy=(u,t)=>{
        const edge=1-.29*u*u+.035*sin(11*u+skew)+u*skew*.25;
        return [d*(t*t*warp+w*u*(.13+.82*sin(t*1.72))),-d*(t*edge)];
      };
      g.fillStyle=p[0];g.beginPath();g.moveTo(0,0);
      g.quadraticCurveTo(...xy(-1,.52),...xy(-1,.99));
      g.quadraticCurveTo(...xy(0,1.29),...xy(1,.98));
      g.quadraticCurveTo(...xy(1,.48),0,0);g.fill();
      // Pull separate filaments of colour from the calyx outwards.
      for(let j=0;j<21;j++){
        const u=(j-10)*.087,dark=u>.43||u<-.76;
        const b=rand(.77,1.012),scale=d*w;
        line(xy(u*.73,.061),xy(u,.56),xy(u,b),scale*rand(.12,.26),p[dark?1:2]);
        line(xy(u,rand(.38,.74)),xy(u+.048,.82),xy(u,b),scale*rand(.07,.17),p[dark?2:choose([2,3,3])]);
        if(j%3===0)line(xy(u*.77,.18),xy(u+.09,.49),xy(u,rand(.53,.87)),rand(1,2.7),p[1]);
        if(rand(0,1)<.47)line(xy(u,.77),xy(u,.91),xy(u+.03,1),rand(.9,2.4),p[4]);
      }
      for(let j=0;j<6;j++){
        const u=rand(-.89,.52),t=rand(.89,1.015);
        line(xy(u,t-.03),xy(u+.15,t+.04),xy(u+.39,t),rand(1.1,4.7),p[choose([3,3,4])]);
      }
      if(kind===0||kind===7)line(xy(0,.1),xy(-.06,.44),xy(.06,.68),d*.055,kind===0?p[5]:p[1]);
    }
    for(let i=0;i<25;i++){
      const n=i%8,p=mixtures[n];
      g.save();g.translate((i%5+.5)*size,((i/5|0)+.5)*size);
      g.beginPath();g.rect(-115,-115,230,230);g.clip();
      if(i<24){
        let angle=rand(0,turn);
        for(let [count,w,r] of whorls[n]){
          for(let j=0;j<count;j++){
            g.save();g.rotate(angle+j*turn/count+rand(-.083,.083));
            petal(r*rand(87,103),w*rand(.86,1.13),p,n);
            g.restore();
          }
          angle+=PI/count;
        }
        // A cool recess, stippled pollen and the glint on one side of it.
        const r=[15,18,26,23,17,18,15,17][n];
        for(let j=0;j<93;j++){
          const a=j*2.3999,l=r*(1-j/98)**.58;
          const x=l*cos(a),y=l*sin(a);
          const shade=j<25?p[0]:y>2?choose([p[1],p[0],p[5]]):p[5];
          dab(x+rand(-2,2),y,rand(3.1,7.2),shade);
          if(j%3===1)dab(x-1,y-2,rand(1.8,4.1),n===2?'#a698bc':choose(['#fff9b5','#ffd04f',p[4]]));
        }
      }else{
        // A round shield leaf. Paint vein shadows first, lit edges last.
        for(let j=0;j<119;j++){
          const a=turn*j/119,r=87+5*sin(a*8)+rand(-3,4);
          const u=cos(a),v=sin(a);
          const c=choose(v<0?['#78983a','#8db24d','#8eb656','#739551']:['#235269','#307157','#578140']);
          line([0,5],[u*r*.5-5,v*r*.56],[r*u,r*v],rand(7,15),c);
        }
        for(let j=0;j<9;j++){
          const a=j*turn/9,r=rand(47,89);
          line([0,6],[33*cos(a),39*sin(a)],[r*cos(a),r*sin(a)],rand(1.2,3.8),'#c4ce71');
        }
        dab(0,3,8,'#c7c974');
        // A solid mixing patch for the stems sharing this material.
        g.fillStyle='#fff';g.fillRect(-113,-113,23,23);
      }
      g.restore();
    }
  });
}

// Tiny relief on the flower head. Tangent and inward axes follow the
// individual stem, including blossoms turned towards the neighbouring path.
class Border extends Paint {
  uv=[];
  ends=[];
  point(p,c,tile=24,u=.08,v=.08){
    this.vtx(p,c);
    this.uv.push((tile%5+u)/5,1-((tile/5|0)+v)/5);
    return this.v.length/3-1;
  }
  ribbon(a,b,w,k,l,e){
    const u=add(a,-w,0,w*.51),v=add(a,w,0,-w*.51);
    const i=this.point(u,k);
    this.point(v,k);
    this.point(add(b,e,0,-e*.51),l);this.point(add(b,-e,0,e*.51),l);
    this.ids.push(i,i+1,i+2,i,i+2,i+3);
  }
  head(heart,r,face,lean,tile,sun,phase,detail){
    const a=cos(face),b=sin(face),u=sin(lean),v=cos(lean),leaf=tile===24;
    const cup=leaf?.15:[.27,.55,.49,.07,.29,.45,.18,.37][tile%8];
    const pos=(x,y,h)=>add(heart,r*(b*x-a*v*y+a*u*h),r*(u*y+v*h),r*(-a*x-b*v*y+b*u*h));
    if(!detail){
      const i=this.point(pos(-1,-1,.27*cup),sun,tile,.014,.986);
      this.point(pos(1,-1,.27*cup),sun,tile,.986,.986);
      this.point(pos(1,1,.27*cup),sun,tile,.986,.014);
      this.point(pos(-1,1,.27*cup),sun,tile,.014,.014);
      this.ids.push(i,i+1,i+2,i,i+2,i+3);
      return;
    }
    const n=leaf?7:10;
    const center=this.point(pos(0,0,leaf?-.14:.103),sun,tile,.5,.5);
    for(let j=0;j<n;j++){
      const angle=phase+j*turn/n,x=cos(angle),y=sin(angle);
      const h=cup+.13*cos(angle*3.1+phase)+.12*sin(5*angle-phase);
      const light=mul(sun,.96+.17*y-.1*x);
      if(!leaf)this.point(pos(x*.37,y*.37,.02+h*.08),mul(light,.86),tile,.5+.18*x,.5-.18*y);
      this.point(pos(x,y,h),light,tile,.5+.487*x,.5-.487*y);
    }
    for(let j=0;j<n;j++){
      const p=center+1+j*(leaf?1:2),q=center+1+((j+1)%n)*(leaf?1:2);
      this.ids.push(center,p,q);
      if(!leaf)this.ids.push(p,p+1,q+1,p,q+1,q);
    }
    if(!leaf){
      // A few strokes lift off the painted centre, like small impasto ridges.
      for(let j=0;j<4;j++){
        const a=phase+j*2.39,x=.101*cos(a),y=.101*sin(a);
        const c=tile%8===2?0xa9aac8:j%2?0xffef99:0xffb839;
        this.ribbon(pos(x,y,.081),pos(x*1.48,y*1.48,.19+.05*sin(a)),r*.014,0x71404a,c,r*.044);
      }
    }
  }
  finish(parent,map,name){
    const m=this.mesh(parent,name,{map,transparent:true,alphaTest:.42,forceSinglePass:true});
    m.geometry.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
    return m;
  }
}

// Tall beds can occupy the space between the close camera and the coat.
// The stems bend down in that narrow corridor. Each plant retains its own
// proportions, so neighbouring petals never tear apart at mesh seams.
export function clearView(mesh,floor,ends){
  const attr=mesh.geometry.attributes.position,p=attr.array;
  const box=mesh.geometry.boundingBox;
  const plants=[],rest=new Float32Array(attr.count);
  for(let i=0;i<attr.count;i++)rest[i]=p[3*i+1]-floor;
  for(let first=0,j=0;first<attr.count;j++){
    const end=ends?ends[j]:first+4;
    let high=0;
    for(let i=first;i<end;i++)high=max(high,rest[i]);
    if(high>.37){
      const a=first*3,b=a+(ends?18:6);
      plants.push({first,end,x:(p[a]+p[b])*.5,z:(p[a+2]+p[b+2])*.5,high,last:0});
    }
    first=end;
  }
  let pressed=false;
  return (s,cam)=>{
    if(!cam||!Number.isFinite(s?.x)||!Number.isFinite(s?.z))return;
    const {x,y,z}=cam.position,dx=x-s.x,dz=z-s.z;
    const near=box.max.x>min(x,s.x)-2.4&&box.min.x<max(x,s.x)+2.4&&box.max.z>min(z,s.z)-2.4&&box.min.z<max(z,s.z)+2.4;
    if(!near&&!pressed)return;
    const l=Math.sqrt(dx*dx+dz*dz)||1;
    let changed=false;
    pressed=false;
    for(const plant of plants){
      let scale=0;
      if(near){
        const u=plant.x-s.x,v=plant.z-s.z;
        const along=(u*dx+v*dz)/l,k=max(0,min(1,along/l));
        const d2=(u-k*dx)**2+(v-k*dz)**2;
        const radius=(ends?.88:1.55)+.51*k;
        const center=min(1,max(0,(radius*radius-d2)/(radius*radius*.68)));
        const side=min(1,max(0,(along+.07)*1.67));
        const cap=max(.19,.28+k*(y-floor-1.42)*.76);
        scale=center*center*(3-2*center)*side*side*(3-2*side)*max(0,1-cap/plant.high);
      }
      if(!scale&&!plant.last)continue;
      for(let i=plant.first;i<plant.end;i++)p[3*i+1]=floor+rest[i]*(1-scale);
      pressed=pressed||scale>0;plant.last=scale;changed=true;
    }
    if(changed)attr.needsUpdate=true;
  };
}

// A patch owns just two representations. Distant flowers and near flowers
// use the identical pigment, placement and tilt. Only one is ever drawn.
export function makeBorders(parent,{beds,height,light,stems,vergeReach}){
  const [rand,choose]=sampler(390237);
  const texture=oilStudies(),groups=[];
  let near=new Border(),far=new Border();
  function batch(){
    if(!near.v.length)return;
    const close=near.finish(parent,texture,'Pétales et étamines');
    const distant=far.finish(parent,texture,'Accents des parterres');
    const wave=bend(close,stems),breathe=bend(distant,stems);
    close.visible=false;
    groups.push({close,distant,wave,breathe,bounds:close.geometry.boundingBox,clear:clearView(close,height(0,-40),near.ends)});
    near=new Border();far=new Border();
  }
  function plant(x,z,h,r,kind,direction){
    // Let the heads lean over the path, keeping the roots in the soil.
    const root=[x-.24*cos(direction),height(x,z)-.028,z-.24*sin(direction)],tilt=rand(.31,1.14);
    const dir=direction+rand(-.77,.77),lean=rand(.08,.27);
    const neck=[x+cos(dir)*lean,root[1]+h,z+sin(dir)*lean];
    const bend=add(root,(neck[0]-root[0])*.34,h*.57,(neck[2]-root[2])*.34);
    const phase=rand(0,turn),tile=kind+8*Math.floor(rand(0,3)),sun=tint(light(x,z),0xfff9e4,rand(.26,.65));
    const a=choose([0x32594e,0x304663,0x21576a]),b=choose([0x588f46,0x739650,0x468f74]);
    const d=choose([0xc3ca62,0x88af50,0x9ebb75]);
    near.ribbon(root,bend,.013,a,b,.011);
    near.ribbon(bend,neck,.011,b,d,.007);
    far.ribbon(root,neck,.013,a,d,.008);
    const shield=kind===7||kind===4||kind===5;
    const crown=add(root,(bend[0]-root[0])*.36,h*.21,(bend[2]-root[2])*.36);
    for(let side of [-1,1]){
      const alpha=dir+side*1.53;
      const tip=add(bend,.154*cos(alpha),shield?.092:.15,.154*sin(alpha));
      near.ribbon(bend,tip,shield?.011:.038,b,d,.006);
      if(shield)near.head(tip,min(.14,r*1.26),alpha,.31,24,sun,phase,true);
      // Low, cool leaves close the dark gaps under the brighter flowers.
      const leafFace=dir+side*.81;
      const base=add(crown,.136*cos(leafFace),.044,.136*sin(leafFace));
      near.ribbon(crown,base,.032,a,b,.012);
      near.head(base,min(.19,r*1.51),leafFace,.6,24,mul(sun,.71),phase,true);
    }
    near.head(neck,r,dir,tilt,tile,sun,phase,true);
    far.head(neck,r,dir,tilt,tile,sun,phase,false);
    near.ends.push(near.v.length/3);
  }
  // Nasturtiums spill out of both sides of the Grande Allée. The taller
  // flowers behind them repeat the colours of the beds beyond.
  for(let side of [-1,1]){
    for(let k=0;k<6;k++){
      for(let z=-60.4+k*5;z<-55.4+k*5;z+=.29){
        if(abs(z+36)<1.17||abs(z+48)<1.29)continue;
        const p=choose([2,4,7,7,7]);
        for(let j=0;j<3;j++){
          const reach=vergeReach(z,side);
          const x=rand(max(1.26,3.21-reach),2.71),h=rand(.41,.72)+.19*(x-1.6);
          plant(side*x,z+rand(-.23,.25),h,rand(.091,.157),p,side>0?PI:0);
        }
        if(rand(0,1)<.47){
          const colour=choose([0,3,6,1,1,2]);
          const h=rand(1,1.49);
          for(let i=0;i<4;i++)plant(side*rand(2.78,3.54),z+rand(-.46,.46),h+rand(-.18,.27),rand(.111,.179),colour,side>0?PI:0);
        }
      }
      batch();
    }
  }
  // Paint little families, never an even distribution of isolated flowers.
  for(let {x,z,w,d,colour} of beds){
    for(let side of [-1,1])for(let across of [false,true]){
      if(!across&&abs(x)<7&&side*x<0)continue;
      const l=across?w:d,angle=across?side*PI/2:side<0?PI:0;
      for(let u=-l*.5+rand(.12,.77);u<l*.5;u+=rand(.89,2.01)){
        const kind=rand(0,1)<.73?colour:choose([0,1,2,3,4,6]);
        const h=[1.11,1.25,1.12,.91,.85,1.47,1.38,.71][kind]*rand(.77,1.14);
        const count=choose([2,3,3,4,5]);
        for(let n=0;n<count;n++){
          const a=u+rand(-.27,.27),b=side*rand(-.22,.19);
          const px=x+(across?a:side*w*.5+b),pz=z+(across?side*d*.5+b:a);
          const r=rand(.099,.181)*(kind===1?1.23:1);
          plant(px,pz,h+rand(-.19,.24),r,kind,angle);
        }
      }
    }
    batch();
  }
  const view=new T.Frustum(),project=new T.Matrix4();
  return (t,camera,s)=>{
    if(camera?.isCamera)view.setFromProjectionMatrix(project.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(let patch of groups){
      const {close,distant,wave,breathe,bounds}=patch;
      const d=camera?bounds.distanceToPoint(camera.position):30;
      const detail=d<(close.visible?8.6:7.6);
      close.visible=detail;distant.visible=!detail;
      if(!t){wave(0);breathe(0)}
      else if(!camera?.isCamera||view.intersectsBox(bounds))(detail?wave:breathe)(t,camera?.position);
      if(detail)patch.clear(s,camera);
    }
  };
}
