import {paintGravel,roseCane,fruitSprays} from './verger.js';
import {paintFilm} from './paintfilm.js';
import * as T from 'three';
import {makeBorders,clearView} from './petals.js';
import {bend} from './breeze.js';
import {Paint,glaze,sampler,groundCanvas,tint,mul,add} from './pigment.js';

const {sin,cos,abs,min,max,PI,hypot}=Math,turn=2*PI;
const hoops=[-32.4,-39.2,-45,-51.8,-58.8],span=3.12,upright=2.65;
// Both reflected patches of light need bare gravel. Let the flowers
// curl back towards the border, then spill over the path again.
function vergeReach(z,side){
  const reach=1.94+.54*sin(1.34*z+side)+.17*sin(8.7*z);
  const hollow=min(1,max(0,(2.43-abs(z+40.76))/1.27));
  return reach+(.58-reach)*hollow*hollow*(3-2*hollow);
}
const section=a=>[span*cos(a),upright+span*sin(a)];
const botanicals=[
  // Irises, peonies, poppies, daisies, marigolds, hollyhocks, delphiniums.
  ['#44358a','#6448bb','#a387ef','#e1bff9','#ffbd5b'],
  ['#963873','#d64683','#fc87a5','#ffd9d6','#ffe596'],
  ['#92345c','#d32740','#f94231','#ff9170','#633143'],
  ['#938ac6','#e4ccda','#fffaed','#ffffc5','#fda833'],
  ['#cb5434','#f08424','#ffc32a','#fff392','#99472e'],
  ['#88295f','#c23661','#fa6982','#ffbaa0','#ffedb9'],
  ['#334990','#455ebe','#709eea','#cae7ff','#f4e3a9'],
  ['#243f56','#32756a','#8eae72','#bfcc78','#e6e790']
];
const foliages=[
  ['#253750','#2b5857','#327262','#5b976c','#a0bd70','#ebe18c'],
  ['#32396a','#415378','#377575','#58a395','#89bb8c','#cada89'],
  ['#253a51','#3a5947','#627c4c','#829c48','#bcc859','#f7e997'],
  ['#3b3d63','#3c5a58','#53834d','#81a25d','#b2ca65','#ffe99b']
];

// A miniature herbarium. The silhouette, highlights and shadows come from
// groups of related strokes. Each tuft is painted once and instanced in beds.
function paintPlants(){
  const [rand,choose]=sampler(8715),unit=192;
  return groundCanvas(8*unit,g=>{
    g.lineCap='round';
    function brush(x,y,dx,dy,w,c,bend=0){
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);
      if(bend)g.quadraticCurveTo(x+.5*dx+dy*bend,y+.5*dy-dx*bend,x+dx,y+dy);
      else g.lineTo(x+dx,y+dy);
      g.stroke();
    }
    function bud(x,y,s,p,big=false){
      const shape=rand(-.75,.75);
      brush(x-s,y+s*.34,s*1.72,s*shape*.4,s*.92,p[0],.25);
      for(let j=0;j<(big?11:5);j++){
        let a=j*2.35+shape,d=s*rand(.55,1.15),dx=d*cos(a),dy=d*.79*sin(a);
        brush(x+dx*.38,y+dy*.39,dx*.76,dy*.87,rand(.39,.8)*s,p[dy>0?1:2],-.2);
      }
      brush(x-s*.72,y-s*.72,s*rand(.66,1.58),s*shape*.45,s*.49,p[3],.19);
      brush(x-s*.05,y,s*.22,-s*.18,s*.49,p[4]);
      if(big){
        brush(x+s*.18,y+s*.3,s*.65,-s*.5,s*.23,p[3],-.3);
        brush(x-s*.17,y-s*.17,s*.8,s*.22,s*.15,p[0],.48);
      }
    }
    function flowers(col,row){
      const leaves=foliages[(col+row)%4],petals=botanicals[col];
      const spike=col===5||col===6,iris=col===0||col===7;
      const wind=rand(-.12,.13),depth=rand(49,83),tall=rand(15,35);
      // The groundward wash is opaque to minimise overdraw inside the beds.
      for(let i=0;i<80;i++){
        let x=rand(17,175),y=rand(120,180);
        brush(x,y,rand(-10,10),rand(-25,7),rand(7,19),leaves[Math.floor(rand(0,3))]);
      }
      for(let i=0;i<74;i++){
        const x=rand(24,166),y=rand(130,192),h=rand(27,depth+16),d=rand(-23,23)+wind*h;
        let c=leaves[Math.floor(rand(1,4.7))];
        brush(x,y,d,-h,rand(1.7,4.4),c,.1);
        brush(x+d*.85,y-h*.51,d*.22,-h*.49,rand(.55,1.5),leaves[5],.1);
        if(!iris)for(let k=0;k<4;k++){
          let f=rand(0,1);
          brush(x+d*f,y-h*f,rand(-13,15),rand(-11,1),rand(3,7),k%2?c:leaves[Math.floor(rand(1,5))],.15);
        }
      }
      const n=spike?6:col===3?25:iris?10:14;
      for(let j=0;j<n;j++){
        const root=24+(j+.5)/n*139,x=root+rand(-13,12)+wind*74;
        const y=tall+rand(2,spike?48:91)+7*cos(2.4*j);
        brush(root,180,x-root,y-180,rand(1.8,3.8),leaves[2],.067);
        brush(root+.6,178,x-root,y-178,rand(.74,1.71),leaves[4],.065);
        for(let l=0;l<9;l++){
          const f=rand(.07,.96),v=f*(170-y),u=x+(root-x)*f+sin(PI*f)*5;
          const sign=l%2?-1:1;
          brush(u,y+v,sign*rand(5,19),-rand(3,iris?59:17),rand(1,6),leaves[Math.floor(rand(2,6))],-.21*sign);
        }
        if(col===7)continue;
        if(spike){
          for(let k=11;k>=0;k--){
            bud(x+(k%2?4:-4)+rand(-2,3),y+k*4.85,(k*.35+2)*rand(.7,1.2),petals);
          }
        }else if(iris){
          bud(x,y,6,petals);
          for(let k=0;k<3;k++)brush(x,y,rand(-7,7),-rand(5,13),rand(3,7),petals[k+1],.21);
        }else{
          bud(x,y,rand(5.5,col===1?13:10.1),petals,col===1);
        }
      }
    }

    // Cloud-like sprays break up the tree canopy and the climbing roses.
    function spray(col,row){
      const roses=row===6,carpet=row===7,leaves=foliages[(row+col)%4];
      const blooms=roses?botanicals[[1,1,3,5,1,3,5,2][col]]:botanicals[4];
      const fw=rand(-.51,.22);
      for(let k=0;k<12;k++){
        const a=k*2.4,r=k<6?rand(0,36):rand(39,59);
        const x=96+cos(a)*r,y=99+sin(a)*r,sz=rand(.61,1.26);
        for(let j=0;j<70;j++){
          const t=rand(0,turn),l=rand(.12,1),dx=sz*29*l*cos(t),dy=sz*28*l*sin(t);
          const light=2.7-dy*.051+(100-y)*.017+rand(-1.6,1.47);
          const c=leaves[max(0,min(5,Math.floor(light)))],w=(1.34-l)*rand(6,14)*sz;
          const d=rand(4,17),v=fw*d-.4*dx;
          brush(x+dx,y+dy,v,-d,w,c,.22);
          if(j%3===0)brush(x+dx-w*.33,y+dy+3,v*.93,-d*1.23,w*.24,choose(leaves),.28);
        }
        if(!roses&&!carpet)continue;
        for(let j=0;j<(carpet?8:4);j++){
          const dx=rand(-16,16),dy=rand(-16,16);
          brush(x+dx,y+dy,rand(-12,10),rand(-9,8),rand(5,11),leaves[Math.floor(rand(2,6))],.45);
          if(j%2===0&&rand(0,1)>.31)bud(x+dx,y+dy,rand(5.5,roses?13.5:10),carpet&&j%4===0?botanicals[2]:blooms,roses);
        }
      }
    }
    for(let i=0;i<64;i++){
      const col=i%8,row=i>>3;
      g.save();g.translate(col*unit,row*unit);
      g.beginPath();g.rect(3,3,186,186);g.clip();
      if(row<4)flowers(col,row);
      else spray(col,row);
      g.restore();
    }
    // Apply the ridges of the oil after the wet underpainting. Keep
    // transparent areas between the branches open for backlighting.
    const n=8*unit,block=g.getImageData(0,4*unit,n,4*unit);
    if(!block?.data)return;
    const image=block.data,film=paintFilm('leaf').image;
    const paint=film.getContext('2d').getImageData(0,0,512,512).data;
    for(let y=0;y<4*unit;y++)for(let x=0;x<n;x++){
      const i=4*(x+y*n);
      if(!image[i+3])continue;
      const j=4*(((x+(y>>1))&511)+512*(y&511));
      const lum=(paint[j+1]-211)*.0042;
      const glint=max(0,paint[j+1]-227)*.66;
      image[i]=image[i]*(1+lum)+glint+(paint[j]-paint[j+1])*.45;
      image[i+1]=image[i+1]*(1+lum)+glint;
      image[i+2]=image[i+2]*(1+.68*lum)+glint*.65+(paint[j+2]-paint[j+1])*.41;
    }
    g.putImageData(block,0,4*unit);
  });
}

// Paint the gravel and contact shadows here. The sun projects the actual
// crown and hoop positions onto this underpainting in ombres.js.
function paintPaths(parent,height,beds,trees){
  const paths=[];
  const [rand,choose]=sampler(901);
  const chalk=['#fdf1c0','#ffe3a2','#f8c18c','#fad8b6','#dbaf84','#b29590','#dac4d1','#cadba5'];
  const grass=['#7b964f','#759051','#8dba62','#e6d574','#386976','#5e965d','#46515e','#c3c36a'];
  const indigo=['#5f619c','#7e74b4','#566f91','#716884','#897fbb'];
  const map=groundCanvas(1536,(g,n)=>{
    g.scale(n/78,n/54);g.translate(39,84);
    g.fillStyle='#809250';g.fillRect(-39,-84,78,54);g.lineCap='round';
    function stroke(x,z,dx,dz,w,c){
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,z);g.lineTo(x+dx,z+dz);g.stroke();
    }
    function track(x,z,w,d){
      paths.push([x,z,w,d]);
      g.fillStyle='#ddba89';g.fillRect(x,z,w,d);
      const vertical=d>w;
      for(let j=0;j<w*d*18;j++){
        const s=rand(.018,.19),l=rand(.13,.96);
        g.globalAlpha=rand(.2,.82);
        stroke(x+rand(-.15,w+.15),z+rand(-.15,d+.15),vertical?rand(-.13,.14):l,vertical?l:rand(-.13,.14),s,choose(chalk));
      }
      g.globalAlpha=1;
    }
    for(let i=0;i<17000;i++)stroke(rand(-39,39),rand(-84,-30),rand(-.12,.52),rand(-.51,.1),rand(.02,.24),choose(grass));
    for(let side of [-1,1]){
      for(let [x,w] of [[9.5,1.4],[17,2.4],[23.25,1.6],[30.4,1.8]])track(side*x-w/2,-64,w,34);
      track(side*19.5-1.42,-84,2.84,20);
    }
    for(let [z,w] of [[-36,2.5],[-48,2.76],[-62,3.2]])track(-31,z-w/2,62,w);
    track(-20.9,-70,41.8,7.25);
    track(-3,-64,6,34);
    for(let {x,z,w,d} of beds){
      g.fillStyle='#374d45';g.fillRect(x-w*.5,z-d*.5,w,d);
      for(let i=0;i<26*(w+d);i++){
        const s=i%2?1:-1,r=rand(-.4,.4);
        const px=x+(i%4<2?rand(-w*.5,w*.5):s*w*.5)+r;
        const pz=z+(i%4<2?s*d*.5:rand(-d*.5,d*.5))+r;
        g.globalAlpha=rand(.3,.92);
        stroke(px,pz,rand(-.18,.44),rand(-.33,.16),rand(.02,.23),choose(grass));
      }
      g.globalAlpha=1;
    }
    function shade(x,z,r,density){
      for(let j=0;j<density;j++){
        const a=rand(0,turn),l=rand(.05,r);
        g.globalAlpha=rand(.21,.56);
        stroke(x+l*cos(a),z+l*.64*sin(a),rand(.08,.58),rand(-.12,.34),rand(.034,.32),choose(indigo));
      }
    }
    for(let [x,z] of trees)shade(x,z,.6,44);
    // Sun flecks and windblown petals in the alley.
    for(let i=0;i<3900;i++){
      const x=rand(-3.4,3.4),z=rand(-65,-30),k=rand(.1,1);
      g.globalAlpha=k;
      stroke(x,z,rand(.02,.17),rand(-.16,.06),rand(.014,.092),i%8?choose(chalk):botanicals[choose([1,4,5])][2]);
    }
    // Broken violet contact shadows carry the planted borders onto gravel.
    // Use the same sinuous edge as the nasturtiums above them.
    function verge(x,z){
      for(let j=0;j<4;j++){
        g.globalAlpha=rand(.24,.56);
        stroke(x+rand(-.16,.16),z+rand(-.1,.1),rand(.03,.31),rand(-.05,.15),rand(.059,.25),
          choose(['#42376e','#324e62','#567150','#657774','#5f6089']));
      }
    }
    for(let d of [-1,1]){
      for(let z=-60.4;z<-30.25;z+=.075){
        if(abs(z+36)<1.17||abs(z+48)<1.29)continue;
        const reach=vergeReach(z,d);
        for(let i=0;i<5;i++)verge(d*(3.25-rand(.14,1)*reach),z);
      }
      for(let bed of beds){
        for(let i=-bed.w*.5;i<bed.w*.5;i+=.138)verge(bed.x+i,bed.z+d*bed.d*.5);
        for(let i=-bed.d*.5;i<bed.d*.5;i+=.138)verge(bed.x+d*bed.w*.5,bed.z+i);
      }
    }
    g.globalAlpha=1;
  });
  const a=new Paint(),uv=[];
  for(let i=-39;i<39;i+=2){
    for(let j=-84;j<-30;j+=2){
      function at(x,z){
        uv.push((x+39)/78,1-(z+84)/54);
        return [x,height(x,z)+.014,z];
      }
      a.quad(at(i,j),at(i+2,j),at(i+2,j+2),at(i,j+2),0xffffff);
    }
  }
  const m=a.mesh(parent,'Lumière sur le gravier',{map});
  m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  parent.userData.orchard={timber:[],hoops,section};
  return paintGravel(parent,height,map,paths,hoops);
}

export function makeClos(scene,{height,colliders,leafy}){
  const [rand,choose]=sampler(52741),at=height;
  class Bouquet extends Paint {
    uv=[];
    // A leant sheaf with its lower edge rooted in the soil.
    sheaf(tile,x,y,z,w,h,ang,sun,lean=0,tilt=0,shade=.47){
      let u=(tile%8)/8,v=1-(tile>>3)/8,a=w*.5*cos(ang),b=w*.5*sin(ang);
      const top=[x-lean*sin(ang),y+h,z+lean*cos(ang)];
      const m=.0013,n=.125-m;
      if(tile<32||tile>=56){
        this.quad([x-a,y,z-b],[x+a,y,z+b],add(top,a,tilt,b),add(top,-a,-tilt,-b),mul(sun,shade),sun);
        this.uv.push(u+m,v-n,u+n,v-n,u+n,v-m,u+m,v-m);
        return;
      }
      // A low canopy curls towards the light. Its silhouette stays
      // rounded even when a visitor walks along the edge of a spray.
      const arc=(t,high)=>{
        const d=2*t-1,k=(1-d*d)*(high?.48:.31);
        return add(high?top:[x,y,z],a*d+b*k,tilt*d-.14*h*k,b*d-a*k);
      };
      for(let j=0;j<3;j++){
        const t=j/3,end=t+1/3;
        const c=mul(sun,1+.13*cos(ang+j-1));
        this.quad(arc(t,0),arc(end,0),arc(end,1),arc(t,1),mul(c,shade),c);
        const left=u+m+t*(n-m),right=u+m+end*(n-m);
        this.uv.push(left,v-n,right,v-n,right,v-m,left,v-m);
      }
    }
    finish(parent,map,name,flex=stems){
      const m=this.mesh(parent,name,{map,transparent:true,alphaTest:.41,forceSinglePass:true});
      m.geometry.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
      this.uv=[];
      moving.push({m,update:bend(m,flex)});
      return m;
    }
  }
  const parent=new T.Group();
  parent.name='Le Clos Normand';scene.add(parent);
  const canopy=new Bouquet(),low=new Bouquet(),marks=new Paint(),wood=new Paint();
  const plants=paintPlants();
  const beds=[],trees=[],moving=[],crowns=[],bark=[],guards=[];
  const stems=(x,y,z)=>min(.34,max(0,y-at(x,z))*.159);
  const twig=(x,y)=>min(.36,max(0,y-1.6)*.034);
  const sides=[-1,1];
  const rows=[[-34.7,-30.8],[-46.62,-37.25],[-60.4,-49.39]];
  const cols=[[3.06,8.78],[10.23,15.77],[18.26,22.43],[24.05,29.52]];
  // A dominant pigment per rectangle, interleaved with ribbons of a
  // contrasting colour, as in the paired borders lining the central walk.
  const palettes=[
    [[0,2,1,6],[1,6,0,4],[5,4,6,1]],
    [[5,1,0,3],[6,2,1,0],[1,0,4,2]]
  ];
  for(let side of sides){
    for(let i=0;i<rows.length;i++){
      const [z0,z1]=rows[i];
      for(let j=0;j<cols.length;j++){
        const [x0,x1]=cols[j],x=side*(x0+x1)/2,w=x1-x0;
        const colour=palettes[side>0?1:0][i][j];
        const gap=(z0+z1)/2;
        for(let [a,b] of i===0||j===0?[[z0,z1]]:[[z0,gap-.64],[gap+.64,z1]]){
          const d=b-a,z=(a+b)/2;
          beds.push({x,z,w,d,colour,side});
          colliders.push({x,z,w:w-.81,d:d-.8,low:true});
        }
      }
    }
    for(let z=-31.4;z>-84;z-=rand(3.2,5.1))trees.push([side*rand(34.1,37.35),z,rand(6.7,13.8)]);
    for(let x=19;x<38;x+=rand(3.4,5.5))trees.push([side*x,rand(-83,-81),rand(7.5,15)]);
    for(let zd of [-33,-41,-55]){
      trees.push([side*rand(6.1,7.44),zd+rand(-.8,.8),rand(6.5,9.3)]);
      trees.push([side*rand(19.1,21.42),zd-1.42,rand(5.2,7.4)]);
    }
    for(let zd of [-65,-74]){
      trees.push([side*rand(23,26),zd+rand(-1,1),rand(6.8,9.3)]);
      trees.push([side*rand(29,31),zd-3.1,rand(7.1,10.4)]);
    }
    trees.push([side*13.39,-58.1,6.83],[side*12.7,-39.36,5.95]);
  }
  const showPath=paintPaths(parent,height,beds,trees);

  const sunshine=(x,z)=>min(1.05,max(.21,.76+sin(1.08*x+.21*z)*.17+cos(1.67*z+.48*x)*.26+.1*sin(6.8*x-3.1*z)));
  const light=(x,z)=>tint(0x8996df,0xfffce4,sunshine(x,z));
  const blades=[0x88af50,0x589065,0x6ab278,0x478777,0xb5c670,0xcfdb77,0x658e4a];
  function grasses(x,z,h,n=6){
    const y=at(x,z),axis=rand(0,turn);
    for(let j=0;j<n;j++){
      const a=axis+j*2.39,b=rand(.38,1.3)*h;
      const p=[x+rand(-.16,.16),y,z+rand(-.11,.12)];
      const k=choose(blades),w=rand(.016,.052);
      marks.tri(add(p,-w*cos(a),0,w*sin(a)),add(p,w*cos(a),0,-w*sin(a)),add(p,b*sin(a)*.5,b,b*cos(a)*.5),0x255454,k);
    }
  }
  function plant(x,z,h,w,p,k,dir,group=low){
    const tile=p+8*Math.floor(rand(0,4));
    group.sheaf(tile,x,at(x,z)-.06,z,w,h,dir,k,rand(-.22,.19)*h,rand(-.14,.14)*h);
  }
  for(const {x,z,w,d,colour} of beds){
    const base=rand(.92,1.39),companion=choose([0,2,3,4,6]);
    for(let i=0;i<d*w*.94;i++){
      const dx=rand(-w*.5+.26,w*.5-.26),dz=rand(-d*.5+.26,d*.5-.26);
      const px=x+dx,pz=z+dz,y=at(px,pz);
      const band=cos(2.42*dx+.64*dz+.31*cos(dz*3));
      const p=band>.71?companion:rand(0,1)<.82?colour:choose([3,5,7]);
      const h=base*rand(.74,1.19)*(p===6||p===5?1.46:1)*(1-.18*band);
      const k=light(px,pz),w1=rand(1.58,2.1),dir=rand(0,PI);
      plant(px,pz,h,w1,p,k,dir);
      plant(px,pz,h*.86,w1,p,k,dir+1.53);
      if(i%4===0)low.sheaf(32+choose([0,1,2,3]),px,y-.19,pz,2,.77,dir,k,1.33);
    }
    for(let i=0;i<(w+d)*4;i++){
      const side=i%2?-1:1;
      const px=x+(i%4<2?rand(-w*.5,w*.5):side*w*.5),pz=z+(i%4<2?side*d*.5:rand(-d*.5,d*.5));
      grasses(px,pz,rand(.26,.65));
    }
    const m=low.finish(parent,plants,'Massifs du Clos Normand');
    guards.push(clearView(m,at(x,z)));
  }

  // Rounded apricot trees on the inside, taller trees against the wall.
  const [curl]=sampler(2133);
  for(let [x,z,h] of trees){
    const orchard=abs(x)<33;
    colliders.push({x,z,w:.6,d:.6,canopyRadius:1.04});
    const y=at(x,z),root=[x,y-.16,z],s=h*.031,tone=choose([0x4c494d,0x395158,0x5e4952]);
    const fork=add(root,rand(-.61,.62),.32*h,rand(-.47,.54));
    const bend=add(root,rand(-.26,.26),.146*h,rand(-.19,.21));
    const tips=[];parent.userData.orchard.timber.push({root,bend,fork,s,tips,h});
    wood.pole(root,bend,s*1.44,tone,s,6);
    wood.pole(bend,fork,s,tone,s*.7,6);
    bark.push([root,bend,s*1.44,s],[bend,fork,s,s*.7]);
    for(let j=0;j<6;j++){
      const a=j*2.4+x;
      const trunk=add(fork,cos(a)*s*3,h*rand(.06,.18),sin(a)*s*3);
      const reach=j<5?h*rand(.19,.36):0;
      const crown=add(fork,cos(a)*reach,h*(j<5?rand(.19,.42):.55),sin(a)*reach);
      tips.push(crown);
      wood.pole(fork,trunk,s*.61,tone,s*.34,4);
      wood.pole(trunk,crown,s*.34,0x414c48,s*.14,4);
      marks.dash(add(fork,-.32*s,0,.57*s),add(trunk,-.14*s,0,.34*s),s*.13,0x858882,s*.07,0xd4b876);
      const r=h*(orchard?.52:.64);
      const c=mul(tint(0x7d95db,0xfffdda,j===5?1:rand(.16,.88)),rand(.85,1.13));
      for(let m=0;m<(orchard?3:2);m++){
        const [cx,cy,cz]=add(crown,rand(-.14,.14)*r,rand(-.55,-.34)*r,rand(-.13,.13)*r);
        const tile=32+Math.floor(rand(0,16));
        canopy.sheaf(tile,cx,cy,cz,r*rand(.97,1.34),r*rand(.87,1.15),a+m*1.83,c,rand(-.42,.42)*r,rand(-.15,.22)*r,.63);
      }
      if(orchard&&j<5){
        // Smaller individual sprays fringe the underside of the crown.
        for(let l=0;l<3;l++){
          const b=a+curl(-.77,.77),d=curl(.17,.33)*r,w=curl(.27,.49)*r;
          canopy.sheaf(32+Math.floor(curl(0,16)),crown[0]+d*cos(b),crown[1]-r*curl(.39,.58),
            crown[2]+d*sin(b),w,w*1.12,b+1.57,mul(c,1.15),curl(-.4,.4),curl(-.3,.3),.75);
        }
      }
    }
    const leaves=canopy.finish(parent,plants,'Frondaisons',twig);
    const fruit=orchard?fruitSprays(parent,fork,h,moving,twig):null;
    if(fruit)glaze(fruit,leafy,.96,1.31);
    crowns.push({x,z,h,leaves,fruit});
    if(!orchard||z<-63){
      for(let i=0;i<7;i++){
        const px=x+rand(-1.3,1.3),pz=z+rand(-1.4,1.4);
        const scale=rand(.85,1.82);
        plant(px,pz,scale,scale*1.25,choose([0,1,3,7,7]),light(px,pz),rand(0,PI));
        grasses(px,pz,.52);
      }
    }
  }

  // Double green iron trellises. Each rambling rose follows its own length
  // of rail. The irregular gaps let the house flash through the tunnel.
  const hang=[];
  for(const z of hoops){
    const y=at(0,z),iron=new Paint(),rose=new Bouquet();
    function point(a,off){
      const [x,h]=section(max(0,min(PI,a)));
      return [x,y+h+min(a,0)*span+min(PI-a,0)*span,z+off];
    }
    const a0=-upright/span,a1=PI-a0,n=28;
    for(let i=0;i<n;i++){
      const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n;
      const paint=tint(0x1b4f51,0x6bb791,.47+.35*sin(a*2)+rand(-.12,.12));
      for(let off of [-.29,.29]){
        const p=point(a,off),q=point(b,off);
        iron.pole(p,q,.064,paint,.067,5);
        iron.dash(add(p,-.032,.026,.057),add(q,-.032,.026,.057),.013,0xb6d989);
      }
      iron.pole(point(a,-.29),point(a,.29),.032,0x43786c,.032,4);
    }
    for(const d of sides){
      colliders.push({x:d*span,z,w:.26,d:.67,canopyRadius:.93});
      const trail=rand(.8,2.1);
      const colour=choose([0,2,3,4,5]);
      for(let j=0;j<37;j++){
        const a=a0+(trail-a0)*j/37;
        const b=d===1?a:PI-a,phase=j*.71;
        const [x,cy,cz]=point(b,.29*cos(phase));
        const w=rand(.53,1.31)*(a<.2?1.26:1);
        const tone=tint(0xd0d0ff,0xffffee,rand(.09,1));
        const tile=rand(0,1)>.48?32+choose([1,2,6]):48+colour;
        rose.sheaf(tile,x+.19*sin(phase),cy-.44*w,cz,w,w,rand(0,PI),tone,.22,.11,.73);
        if(j%5===1){
          const l=rand(.41,.8);
          rose.sheaf(48+colour,x+.15,cy-l,cz+.32,.42,l,rand(-.4,.4),tone,.05,-.05,.84);
        }
      }
    }
    const m=iron.mesh(parent,'Arceaux verts');
    glaze(m,leafy,.91,1.19);
    // The stems twine around fixed iron. Swing the hanging ends, with
    // the greatest amplitude at the top of the arch, clear of the masonry.
    const roseFlex=(x,v,z,i)=>min(1,max(0,(v-y)*.48))*(i%4<2?.228:.034);
    const tendrils=roseCane(parent,z,point,a0,a1,moving);
    glaze(tendrils,leafy,.76,1.39);
    hang.push({z,y,metal:m,leaves:rose.finish(parent,plants,'Roses grimpantes',roseFlex),tendrils});
  }
  for(const side of sides){
    for(let z=-60.4;z<-30.25;z+=.31){
      if(abs(z+36)<1.17||abs(z+48)<1.29)continue;
      const reach=vergeReach(z,side);
      for(let i=0;i<4;i++){
        let f=rand(0,1),x=side*(3.25-f*reach),pz=z+rand(-.22,.19);
        const w=rand(.82,1.36),h=rand(.47,.8)*(1.26-f*.68);
        const k=light(x,pz),a=rand(0,turn),tile=56+Math.floor(rand(0,8));
        low.sheaf(tile,x,at(x,pz)-.04,pz,w,h,a,.93<f?0xffefcf:k,.36,.078);
        low.sheaf(tile,x,at(x,pz)+h*.33,pz,w,h*.15,a+1.5,k,.77,.063,.87);
      }
      if(rand(0,1)>.56)grasses(side*(3-reach*.45),z,rand(.25,.55));
    }
    low.finish(parent,plants,'Capucines');
  }

  // The enclosure is a limewashed wall, with a warm tiled capping and
  // long cool shadows where the trees are leaning across it.
  const wall=new Paint();
  for(let [x,z,dx,dz,length] of [[-37.6,-30,0,-1,53.42],[-37.6,-83.42,1,0,75.2],[37.6,-83.42,0,1,53.42]]){
    const loc=(s,h,off=0)=>[x+dx*s-dz*off,h,z+dz*s+dx*off];
    const [cx,,cz]=loc(length*.5,0);
    colliders.push({x:cx,z:cz,w:abs(dx)*length+.55,d:abs(dz)*length+.55});
    for(let i=0;i<length;i+=.57){
      const tone=tint(0x706f91,0xf2daac,.47+sin(.51*i)*.29+rand(-.16,.22));
      wall.quad(loc(i,.15),loc(i+.59,.15),loc(i+.59,2.67),loc(i,2.67),0x554f69,tone);
      wall.quad(loc(i,2.58,.22),loc(i+.59,2.58,.22),loc(i+.59,2.81,-.19),loc(i,2.81,-.19),choose([0xa36758,0xb4775e,0x885d61]),0xffc28c);
      for(let j=0;j<7;j++){
        const u=i+rand(-.12,.53),v=rand(.51,2.56),h=rand(.02,.13),w=rand(.09,.47);
        const colour=tint(tone,choose([0x8c7190,0x847361,0xdfc79a,0x79668e]),rand(.14,.66));
        wall.quad(loc(u,v,.02),loc(u+w,v,.02),loc(u+w,v+h,.02),loc(u,v+.81*h,.02),mul(colour,.63),colour);
      }
      if(rand(0,1)<.45){
        const [px,,pz]=loc(i,0,.26),angle=Math.atan2(dz,dx);
        low.sheaf(choose([34,35,37,43,45,48,53]),px,rand(.32,1.67),pz,rand(1.34,2.75),rand(1.33,2.42),angle,light(px,pz),.13);
        plant(px,pz,rand(.86,1.98),rand(1.21,2.33),choose([0,5,7,7]),light(px,pz),angle+rand(-.4,.4));
      }
    }
    low.finish(parent,plants,'Lierre des murs',(x,y,z,i)=>i%4<2?.017:.078);
  }
  glaze(wall.mesh(parent,'Le mur du verger'),leafy,3.8,1.12);

  // Looser fruit-tree meadow, behind the ordered flower beds.
  for(let side of sides){
    for(let i=0;i<252;i++){
      const x=side*rand(21.3,36),z=rand(-82.6,-64.7);
      const h=rand(.34,.84)*(1+.37*cos(z*1.12+x)),tone=light(x,z);
      const angle=rand(0,PI),p=choose([2,3,4,0,7,7]);
      plant(x,z,h,h*rand(1.4,2.47),p,tone,angle);
      plant(x,z,h*.85,h*rand(1.4,2.31),p,tone,angle+1.53);
      grasses(x,z,h*.97);
    }
    low.finish(parent,plants,'Le pré');
  }
  // Flecks of paint on the gravel break up the close-up foreground.
  const glints=new Paint();
  const dust=[0xf1c698,0xfbe0b0,0xf5c999,0xe29d68,0x9e82ac,0xe7d4be,0xffefbb,0x9c7988];
  for(let i=0;i<3600;i++){
    const cross=i%3===0;
    const x=rand(-1,1)*(cross?26:2.81),z=cross?choose([-36,-48,-62,-65])+rand(-1.26,1.26):rand(-66,-30);
    const w=rand(.005,.021),l=rand(.024,.18),d=rand(-.087,.093);
    const c=choose(dust),p=[x,at(x,z)+.021,z];
    glints.dash(p,cross?add(p,l,.001,d):add(p,d,.001,l),w,c,.38*w,mul(c,1.11),[0,1,0]);
  }
  glints.mesh(parent,'Sable et pétales',{transparent:true,opacity:.4,depthWrite:false});
  const barkStart=marks.v.length/3;
  for(let [a,b,r,s] of bark){
    for(let j=0;j<21;j++){
      const phase=rand(0,turn),u=rand(0,.82),v=min(1,u+rand(.12,.47));
      const pos=t=>[
        a[0]+(b[0]-a[0])*t+cos(phase)*(r+(s-r)*t),
        a[1]+(b[1]-a[1])*t,
        a[2]+(b[2]-a[2])*t+sin(phase)*(r+(s-r)*t)
      ];
      const tone=cos(phase)<-.4?choose([0x9f907c,0x806986,0xbc9e75]):choose([0x333f65,0x65415b,0x4e5066]);
      marks.dash(pos(u),pos(v),r*rand(.046,.18),tone,r*.016,mul(tone,1.26),[cos(phase),0,sin(phase)]);
    }
  }
  const blossoms=makeBorders(parent,{beds,height,light,stems,vergeReach});
  const fruit=glaze(wood.mesh(parent,'Pommiers et abricotiers'),leafy,2.93,1.13);
  const accents=marks.mesh(parent,'Brins de lumière');
  moving.push({m:fruit,update:bend(fruit,twig)},
    {m:accents,update:bend(accents,(x,y,z,i)=>y<1&&i<barkStart?stems(x,y,z):twig(x,y))});
  const frustum=new T.Frustum(),matrix=new T.Matrix4();
  return (t,s,cam)=>{
    blossoms(t,cam,s);
    if(!cam){
      for(const b of moving)b.update(t);
      return;
    }
    const {x,y,z}=cam.position;
    showPath(cam.position);
    for(let b of crowns){
      const d=hypot(b.x-x,b.z-z);
      const u=x-s.x,v=z-s.z;
      const k=max(0,min(1,((b.x-s.x)*u+(b.z-s.z)*v)/(u*u+v*v||1)));
      const path=hypot(b.x-s.x-k*u,b.z-s.z-k*v);
      b.leaves.visible=d>2.87&&path>1.35||y<b.h*.27;
      if(b.fruit)b.fruit.visible=b.leaves.visible&&d<25;
    }
    for(let a of hang){
      const r=hypot(x,max(0,y-a.y-upright));
      const d=hypot(r-span,z-a.z);
      a.metal.visible=d>.62;
      a.leaves.visible=d>1.31;
      a.tendrils.visible=a.leaves.visible&&abs(z-a.z)<37;
    }
    if(cam.isCamera)frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    for(const b of moving){
      if(!t||b.m.visible&&(!cam.isCamera||frustum.intersectsBox(b.m.geometry.boundingBox)))b.update(t,cam.position);
    }
    for(const clear of guards)clear(s,cam);
  };
}
