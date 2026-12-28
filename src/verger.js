import * as T from 'three';
import {Paint,sampler,add,tint,groundCanvas} from './pigment.js';
import {bend} from './breeze.js';

const {sin,cos,min,max,abs,PI}=Math,turn=2*PI;

// The first wash carries large pools of coloured shadow. Fine deposits of
// pigment on top of it resolve into individual pebbles under the traveller.
function gravel(){
  const [rand,choose]=sampler(4225);
  const chalk=['#fbd99d','#ffeabc','#ffe4aa','#fcc38b','#e7b5a2','#f4e3cd','#f9d1c1',
    '#fae8ae','#e6dcb1','#c4bcb5','#c6b8ca','#b3acbe','#c8ae8a','#daa58d'];
  return groundCanvas(768,(g,n)=>{
    g.lineCap='round';
    for(let i=0;i<5700;i++){
      const x=rand(0,n),y=rand(0,n),a=rand(-.69,.75)+.48*cos(turn*y/n*3+.6*sin(turn*x/n*4));
      const d=rand(5,i<1250?66:23),w=rand(1,i<1250?19:8);
      const dx=cos(a)*d,dz=sin(a)*d,c=choose(chalk),bow=rand(-.28,.27)*d;
      function dab(offset,thickness,u,v,col,alpha){
        const r=x-sin(a)*offset*w,s=y+cos(a)*offset*w;
        g.lineWidth=thickness;g.globalAlpha=alpha;g.strokeStyle=col;g.beginPath();
        g.moveTo(r+dx*u,s+dz*u);
        g.quadraticCurveTo(r+dx*(u+v)*.5,s+dz*(u+v)*.5+bow,r+dx*v,s+dz*v);g.stroke();
      }
      const ox=x<25?n:x>n-91?-n:0,oy=y<90?n:y>n-90?-n:0;
      const length=rand(.28,.92),reflex=choose(['#fff9d6','#ffe3ab','#fffdf0','#e6e9fc']);
      for(const u of ox?[0,ox]:[0])for(const v of oy?[0,oy]:[0]){
        g.save();g.translate(u,v);
        dab(.13,w,0,1,'#755685',.78);
        dab(-.06,.87*w,0,1,c,.95);
        dab(-.37,max(.68,.16*w),0,length,reflex,.79);
        if(i<1900){
          dab(.12,.79,.19,1,'#896379',.52);
          dab(-.25,.84,.29,.97,reflex,.83);
        }
        g.restore();
      }
    }
    // A round stone has a warmer leading edge and a lilac underside.
    for(let j=0;j<3200;j++){
      const x=rand(0,n),y=rand(0,n),s=rand(.35,2.4);
      g.fillStyle=choose(['#7f70a1','#836277','#806a82','#9f6a62']);
      g.beginPath();g.ellipse(x,y,s*1.6,s,rand(-.82,.81),0,turn);g.fill();
      g.fillStyle=choose(['#fffbdd','#fff1bb','#fcdec1','#efb979']);
      g.fillRect(x-s,y-s,1.58*s,s);
    }
  });
}

export function paintGravel(parent,at,base,paths,hoops){
  const [rand,choose]=sampler(1832);
  const positions=[],uv=[],colours=[],idx=[];
  const data=base.image.getContext('2d').getImageData(0,0,base.image.width,base.image.height)?.data;
  const n=base.image.width;
  // Joining all overlapping lanes avoids double shading at intersections.
  const floor=new Set(),tile=.5;
  for(const [x,z,w,h] of paths){
    for(let i=Math.floor(x/tile);i<Math.ceil((x+w)/tile);i++)
      for(let j=Math.floor(z/tile);j<Math.ceil((z+h)/tile);j++)floor.add(i+128+j*256);
  }
  const visited=new Map();
  function point(i,j){
    const id=i+128+j*256;
    if(visited.has(id))return visited.get(id);
    const x=i*tile,z=j*tile,k=positions.length/3;
    visited.set(id,k);positions.push(x,at(x,z)+.017,z);
    uv.push(x*.236+z*.051+.053*sin(z*1.36+x),-z*.251+x*.063+.047*cos(x*1.44+z));
    const a=4*(Math.floor((x+39)*n/78)+min(n-1,max(0,Math.floor((z+84)*n/54)))*n);
    const sun=data?min(1,max(0,(data[a]-90)*.0076)):1;
    colours.push(.35+sun*.76,.46+sun*.64,.91+sun*.096);return k;
  }
  for(const id of floor){
    const j=Math.floor(id/256),i=id-256*j-128;
    const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
    idx.push(a,d,b,b,d,c);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new T.Float32BufferAttribute(colours,3));g.setIndex(idx);
  const path=new T.Mesh(g,new T.MeshBasicMaterial({map:gravel(),vertexColors:true,
    transparent:true,opacity:.345,depthWrite:false,fog:false}));
  path.name='Cailloux du Clos';path.renderOrder=-2;parent.add(path);

  const fallen=new Paint(),up=[0,1,0];
  for(const z of hoops){
    // A few petals blown out into the lane, with a folded rim.
    for(let j=0;j<80;j++){
      const x=(j%2?1:-1)*rand(.13,2.56),v=z+rand(-1.87,2.12);
      const p=[x,at(x,v)+.028,v],r=rand(.013,.052),a=rand(0,turn);
      const c=choose([0xd14266,0xe37584,0xeb9967,0xf4c8db,0xd78abe,0xf7cb89]);
      const q=add(p,r*1.72*cos(a),.002,r*1.72*sin(a));
      const crest=add(p,.81*r*cos(a),r*.45,.81*r*sin(a));
      fallen.dash(add(p,0,-.005,r*.26),add(q,0,-.005,r*.26),r*.67,0x9d7386,.42*r,c,up);
      fallen.dash(p,crest,.26*r,c,r*.77,tint(c,0xffffd7,.4),up);
      fallen.dash(crest,q,r*.77,tint(c,0xffffd7,.4),r*.47,c,up);
    }
  }
  const petals=fallen.mesh(parent,'Pétales tombés'),alpha=path.material.opacity;
  return eye=>{
    // Let the coarse underpainting carry the scene across the pond.
    const level=min(1,max(0,(-eye.z-7)/15));
    path.visible=level>0;
    path.material.opacity=alpha*level;
    petals.visible=level>.35;
  };
}

const shade=[0x23505b,0x354269,0x4c5860,0x378074,0x51673d];
const sage=[0x689973,0x7d9842,0xa4ad46,0x5ca486,0x648f94,0x80a37a];
const lemon=[0xe6db68,0xbed67e,0xffdb9a,0xd4e898];

// One angular dab for the shadow plane, another for the folded blade.
// Each leaf has a slightly different angle to the light.
function leaf(paint,p,a,size,lift,choose){
  const u=size*cos(a),v=size*sin(a),q=add(p,u,lift,v);
  const mid=add(p,.48*u,.53*lift+.13*size,.48*v);
  const left=add(mid,-.28*v,-.083*size,.28*u),right=add(mid,.24*v,-.116*size,-.24*u);
  const stem=choose(shade),green=choose(sage),bright=choose(lemon);
  paint.tri(p,left,q,stem,green);
  paint.tri(p,right,q,green,bright);
  paint.dash(mid,q,size*.031,bright,.002,green);
}
const roses=[
  [0x843362,0xe04470,0xff919d,0xffdbba],
  [0xa44b58,0xf8837d,0xffbf94,0xffe6bf],
  [0x9b7cad,0xf1baaa,0xffefd7,0xfffcd3],
  [0x7f2456,0xb82251,0xef497e,0xffb3bc]
];

function rose(paint,p,r,a,palette){
  const [ink,mid,light,ivory]=palette;
  const on=(t,h,rho)=>add(p,r*(cos(a)*cos(t)*rho-sin(a)*h),r*(sin(t)*rho*.81+h*.32),
    r*(sin(a)*cos(t)*rho+cos(a)*h));
  // Three concentric whorls with the tips sliding past one another.
  for(let i=0;i<11;i++){
    const t=i*2.39+a,f=1-.071*i;
    const c=tint(mid,light,.4+.29*sin(t)+.14*sin(a+i)),base=p;
    const edge=on(t-.68,.18+i*.033,f*.61),fold=on(t-.38,.26+i*.033,f*.96);
    const tip=on(t,.32+i*.033,f*(1+.11*sin(t*3)));
    const lip=on(t+.41,.29+i*.033,f*.89),tail=on(t+.84,.25+i*.033,f*.64);
    paint.tri(edge,fold,base,c,ink);paint.tri(fold,tip,base,c,mid);
    paint.tri(tip,lip,base,c,i<6?mid:light);paint.tri(lip,tail,base,c,ink);
    paint.dash(fold,tip,r*.041,c,r*.077,sin(t)>0?ivory:light);
    paint.dash(tip,lip,r*.077,sin(t)>0?ivory:light,r*.026,c);
  }
  paint.dash(on(.8,.56,.14),on(2.94,.56,.24),r*.095,0xffd25c,.02,ivory);
}

export function roseCane(parent,z,point,a0,a1,moving){
  const [rand,choose]=sampler(2774+Math.round(z*10));
  const paint=new Paint(),base=choose(roses);
  for(const sign of [-1,1]){
    const palette=sign<0?base:choose(roses);
    const at=t=>{
      const a=sign<0?PI-t:t;
      return add(point(a,.29+.078*cos(12*t)),.084*sin(12*t),.091*cos(9*t),0);
    };
    // Two twisting canes meet loosely at the crown. Grow shorter stems
    // out towards the walk so the roses have depth behind the ironwork.
    const end=rand(1.48,1.91);
    let node=at(a0);
    for(let i=1;i<=38;i++){
      const t=a0+(end-a0)*i/38,p=at(t);
      paint.pole(node,p,.019,choose(shade),.017,4);
      paint.dash(add(node,0,0,.022),add(p,0,0,.022),.005,0xb7bc76,.004,0x829c5d);
      node=p;
      const inward=rand(.16,.54);
      const q=add(p,-sign*inward,rand(-.18,.25),rand(.12,.48));
      paint.dash(p,q,.021,choose(shade),.009,choose(sage));
      for(let j=0;j<4;j++)leaf(paint,q,j*2.399+i,rand(.093,.246),rand(-.19,.13),choose);
      if(i%3===0)rose(paint,q,rand(.097,.181),sign*rand(-.55,.59),palette);
      if(i%11===5&&t>.08){
        const len=rand(.35,.91);
        let last=q;
        for(let j=1;j<=6;j++){
          const next=add(q,.081*sin(j*.91),-j*len/6,.081*j);
          paint.dash(last,next,.009,choose(shade),.006,choose(sage));
          leaf(paint,next,j*2.4,rand(.12,.19),rand(-.14,.056),choose);
          last=next;
        }
        rose(paint,last,.085,.23,palette);
      }
    }
  }
  const m=paint.mesh(parent,'Rosiers anciens');
  moving.push({m,update:bend(m,(x,y,v)=>min(.25,max(0,(v-z-.3)*.233))*min(1,y*.58))});
  return m;
}

export function fruitSprays(parent,fork,h,moving,flex){
  const [rand,choose]=sampler(5901+Math.round(fork[0]*249+fork[2]*57));
  const paint=new Paint();
  const apricot=choose([true,false]);
  const colours=apricot?[0xa25148,0xef9033,0xffda73]:[0xad3f52,0xeb5944,0xffb16c];
  for(let i=0;i<8;i++){
    const a=2.4*i+fork[2];
    const branch=add(fork,h*.18*cos(a),h*rand(.066,.19),h*.18*sin(a));
    const q=add(branch,h*.16*cos(a+.19),h*rand(-.081,.061),h*.145*sin(a+.19));
    paint.pole(fork,branch,.044,0x574858,.024,4);
    paint.pole(branch,q,.024,0x514b5b,.012,4);
    for(let j=0;j<7;j++){
      const f=rand(.48,1.12);
      const stem=[0,1,2].map(k=>branch[k]+(q[k]-branch[k])*f);
      const end=add(stem,rand(-.21,.21),rand(-.16,.22),rand(-.19,.19));
      paint.dash(stem,end,.021,choose(shade),.009,choose(sage));
      leaf(paint,end,i+2.39*j,rand(.17,.28),rand(-.16,.19),choose);
      if(j===0||j===4&&i%2){
        const r=rand(.079,.111),centre=add(end,0,-1.47*r,0);
        paint.dash(end,centre,.009,0x41384f,.012,0x8c704a);
        const [x,y,z]=centre;
        for(let k=0;k<6;k++){
          const arc=t=>[x+cos(t*turn/6)*r,y,z+sin(t*turn/6)*r];
          const p=arc(k),v=arc(k+1);
          paint.tri(p,v,add(centre,0,-r,0),colours[1],colours[0]);
          paint.tri(p,v,add(centre,0,r,0),colours[1],colours[2]);
        }
        paint.dash(add(centre,-r*.55,r*.57,r*.12),add(centre,0,r*.86,r*.37),r*.13,0xffce68,.007,0xffedb5);
      }
    }
  }
  const m=paint.mesh(parent,apricot?'Abricots au soleil':'Pommes au soleil');
  moving.push({m,update:bend(m,flex)});
  return m;
}
