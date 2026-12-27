import * as T from 'three';
import {Paint,add,mul,tint,sampler,skyWash,glaze,groundCanvas} from './monet.js';

export function makeWinter(scene,art){
  const [rand,choose]=sampler(1565);
  const {abs,sin,cos,min,max,hypot,sqrt,pow,exp,PI}=Math,TAU=PI*2;
  const clamp=x=>min(1,max(0,x)), smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const snow=0xfff3d9, blue=0xb3baac,ink=0x1d1b19,umber=0x442f25,straw=0xa47333;
  const colliders=[], hit=(x,z,w,d)=>{if(x>-17&&x<17&&z>-17&&z<14)colliders.push({x,z,w,d})};
  const lake=(x,z)=>hypot((x-4)/8.71,(z+7.5)/5.91);
  function height(x,z){
    const l=lake(x,z);
    if(l<1)return 0;
    const rise=5.1*smooth((z+4.1-x*.28)/15.4)+2.4*smooth((-x-3)/16);
    const outward=smooth((hypot(x,z)-14)/23);
    return smooth((l-1)*3.9)*(.28+rise+.09*sin(x*.6+z*.28)+.07*cos(z*.8)+outward*(2.45+1.6*sin(.16*x-.31*z)+1.2*sin(x*.47)));
  }
  scene.add(new T.HemisphereLight(0xfff1d0,0xffdbad,1.66));
  const fill=new T.DirectionalLight(0xfff2da,1.39);fill.position.set(-5,8,2);scene.add(fill);
  skyWash(scene,'#7c886b','#9da581','#3c5a51');
  const [detail,pigment]=sampler(22482);
  // The actual distant valley is rolled around the north face of the map.
  // Its white foothills fall behind the live village, well beyond walking range.
  const horizon=groundCanvas(1024,(ctx,n)=>{
    ctx.fillStyle='#748269';ctx.fillRect(0,0,n,n);
    ctx.drawImage(art.image,688,44,592,388,0,0,n,n);
    // The magpie has its own moving silhouette in the foreground.
    for(let i=0;i<9;i++){
      const shift=i*3;
      ctx.globalAlpha=.21+i*.047;
      ctx.drawImage(art.image,791+shift*.577,171+shift*.379,76-shift*1.154,113-shift*.758,301+shift,334+shift,162-shift*2,300-shift*2);
    }
    ctx.globalAlpha=1;
    const fade=ctx.createLinearGradient(0,0,n,0);
    fade.addColorStop(0,'#798875');fade.addColorStop(.21,'#79887500');
    fade.addColorStop(.95,'#79887500');fade.addColorStop(1,'#798875');
    ctx.fillStyle=fade;ctx.fillRect(0,0,n,n);
    const air=ctx.createLinearGradient(0,0,0,n);
    air.addColorStop(0,'#627563');air.addColorStop(.25,'#62756300');
    air.addColorStop(.87,'#eae3cd00');air.addColorStop(1,'#eae3cd');
    ctx.fillStyle=air;ctx.fillRect(0,0,n,n);
  });
  const hills=new T.CylinderGeometry(97,97,39,60,1,true,PI-1.08,2.16);
  const u=hills.attributes.uv;
  for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i));
  const panel=new T.Mesh(hills,new T.MeshBasicMaterial({map:horizon,side:T.DoubleSide,fog:false}));
  panel.position.y=11;scene.add(panel);
  // Chipped glazes, broken sienna underdrawing and short filaments of light
  // follow each surface, overlaid on the original flat washes of colour.
  const tempera=groundCanvas(512,(ctx,n)=>{
    ctx.fillStyle='#efe8de';ctx.fillRect(0,0,n,n);
    for(let i=0;i<15800;i++){
      const x=detail(0,n),y=detail(0,n),r=detail(.5,2);
      ctx.globalAlpha=detail(.12,.45);
      ctx.strokeStyle=pigment(['#4d4424','#92724a','#7f8987','#d1d2c4','#ffffff','#fffffa','#fffdfb']);
      ctx.lineWidth=r;ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+detail(1,11),y+detail(-3,4));ctx.stroke();
    }
  });
  // The valley is cut in cool, low chroma glazes, with broken warm paper
  // exposed on the snow. The bare winter trees give the darkest accents.
  const peaks=new Paint(),homes=new Paint(),bare=new Paint(),fences=new Paint(),people=new Paint();
  const c=document.createElement('canvas');c.width=c.height=1536;
  const g=c.getContext('2d',{alpha:false}),unit=c.width/82;
  g.setTransform(unit,0,0,unit,41*unit,41*unit);g.fillStyle='#f6eddc';g.fillRect(-41,-41,82,82);
  function smudge(x,z,w,d,c,r=0){
    g.save();g.translate(x,z);g.rotate(r);g.scale(w,d);
    const grad=g.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,c);grad.addColorStop(1,'#66726900');
    g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
  }
  for(let i=0;i<3200;i++){
    smudge(rand(-41,41),rand(-41,41),rand(.12,2.38),rand(.18,1.33),choose(['#fff9e833','#d4cda52a','#bcb7a927','#ffffef76','#a2977028']));
  }
  for(let i=0;i<26000;i++){
    g.fillStyle=choose(['#fffdf275','#dcd8c161','#ab95662a','#c4bcac52']);
    g.fillRect(rand(-41,41),rand(-41,41),rand(.02,.23),rand(.01,.055));
  }
  // A wind-scoured lip of hard snow and cold shadows under the thicket.
  for(let i=0;i<840;i++){
    const x=detail(-14,15),z=detail(.5,13),s=detail(.028,.13);
    g.fillStyle=pigment(['#a6916c4a','#fefef3db','#d6d4bb63','#a1b5b12d']);
    g.fillRect(x,z,s*detail(1.8,4),s*.39);
  }
  for(let i=0;i<160;i++){
    const x=detail(-16,17),z=detail(-2,1.8)+.22*x+1.6;
    smudge(x,z,detail(.51,1.7),detail(.26,.9),'#5a6c712d',-.35);
  }
  for(let i=0;i<320;i++){
    const a=rand(0,TAU),r=rand(.98,1.13),x=4+8.71*r*cos(a),z=-7.5+5.91*r*sin(a);
    smudge(x,z,.94,.51,'#67756c67');
    if(i%13===0){
      const h=height(x,z);
      for(let j=0;j<7;j++){
        const X=x+rand(-.22,.19);
        fences.dash([X,h-.02,z],[X+rand(-.31,.27),h+rand(.14,.46),z+.04],.023,0x775936,.007,0xb19963);
      }
    }
  }
  // The skating pond is painted directly into the continuous snow surface.
  g.save();g.beginPath();g.ellipse(4,-7.5,8.71,5.91,0,0,TAU);g.clip();
  const ice=g.createLinearGradient(-3,-8,12,-5);ice.addColorStop(0,'#697767');ice.addColorStop(.52,'#546758');ice.addColorStop(1,'#8e9580');
  g.fillStyle=ice;g.fillRect(-6,-15,21,15);
  for(let j=0;j<1600;j++){
    const x=rand(-6,13),z=rand(-15,-1);
    g.strokeStyle=choose(['#b8baa133','#cac1a336','#a5b09635','#46584a31','#4251422b']);g.lineWidth=rand(.017,.117);
    g.beginPath();g.moveTo(x,z);g.lineTo(x+rand(.09,1.85),z+rand(-.1,.1));g.stroke();
  }
  for(let i=0;i<27;i++){
    g.strokeStyle='#e6dac864';g.lineWidth=rand(.012,.029);g.beginPath();
    g.ellipse(rand(-3,10),rand(-12,-2),rand(.7,3.8),rand(.51,1.41),rand(-.9,.7),0,rand(1.3,4.7));g.stroke();
  }
  g.restore();
  for(let j=0;j<3;j++)for(let i=0;i<34;i++){
    const z=13-i*.49,x=-3+sin(z*.54)*.6+(j-1)*1.17+.42*(9-z)+rand(-.1,.1);
    const X=x+(i%2?.13:-.13);
    smudge(X,z,.113,.237,'#62594799',rand(-.48,.21));
    g.fillStyle='#675a4366';g.beginPath();g.ellipse(X,z,.052,.108,.27,0,TAU);g.fill();
    g.fillStyle='#fff9eb';g.fillRect(X-.049,z+.069,.098,.042);
  }
  for(let i=0;i<7;i++){
    const x=-6.66+i*.62;
    for(let j=0;j<30;j++){
      const z=10.63-j*.166+.14*cos(i),X=x+(j%2?.06:-.06)+.49*cos(z+i)+.09*sin(2.1*j);
      smudge(X,z,.068,.071,'#54493768');
    }
  }
  // Distant river winding towards the base of the mountains.
  for(let i=0;i<600;i++){
    let z=-17.5-i*.036,x=5.7*sin(z*.43)+1.85*cos(z*.27);
    smudge(x,z,rand(.65,1.38),.53,'#61756368');
  }
  // Layered spurs like the saw-toothed limestone silhouettes in the painting.
  for(let j=0;j<3;j++){
    const d=50+j*14,n=156;
    const ridge=(a,b)=>{
      const side=sin(a), arch=exp(-(((side-.64)/.31)**2))*max(0,cos(a));
      const y=5+3*j+arch*(11+3.46*sin(31*a+j)+2.4*cos(47*a)+2.35*sin(107*a+j))
        +2.6*sin(8*a+j)+1.6*sin(22*a-j)+.97*sin(48*a+j);
      const k=d+5*cos(9*a)+b*2.7;
      const lee=1-smooth((cos(a)-.46)*4.65);
      return [k*sin(a),y*lee-b,-k*cos(a)];
    };
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n;
      const p=ridge(a,0),q=ridge(b,0),u=ridge(a,6.6),v=ridge(b,6.6);
      const l=tint(choose([0x646154,0x938776,0x777566,0xded7bb]),0xdcd8be,.23*j);
      const f=choose([0xd6cdb4,0xe2d6c1,0xadaf9c,0xa9a58e]);
      peaks.tri(p,q,u,l,f);peaks.tri(u,v,q,f,l);
      peaks.quad(u,v,ridge(b,21),ridge(a,21),f,tint(blue,snow,.52));
      if(i%5!==0)peaks.tri(add(p,0,.06,0),add(q,0,.06,0),add(u,rand(-1,1),rand(-1,4),.12),0xf0e3c9,0xc0bda6);
      for(let k=0;k<4;k++){
        let t=rand(0,.84),x=p.map((n,k)=>n+(q[k]-n)*t);
        peaks.dash(x,add(x,rand(-1.3,1),-rand(1,6),.5),rand(.045,.31),l,.012,f);
      }
    }
  }
  // A limestone outcrop on the right, with ochre fissures in the snow.
  for(let i=0;i<17;i++){
    const x=rand(30,57),z=rand(-50,-37),y=rand(1,9)+(x-28)*.14,r=rand(1.3,3.8);
    const peak=[x,y,z];
    const corners=Array.from({length:7},(_,j)=>{
      const a=j*TAU/7;
      return [x+r*1.6*cos(a),rand(-.5,4.33),z+r*1.35*sin(a)];
    });
    for(let j=0;j<7;j++){
      const a=corners[j],b=corners[(j+1)%7],top=add(peak,.87*cos(j*TAU/7),-rand(.54,1.8),.75*sin(j*TAU/7));
      const base=choose([0xa19a85,0x766e5b,0x9a8d75,0x534d3e]);
      peaks.tri(a,b,peak,base,0xafa186);
      peaks.tri(top,peak,b,0xe5dcc4,base);
      peaks.dash(peak,add(a,.23,0,.2),.098,0xc3b89e,.48,base);
    }
  }
  glaze(peaks.mesh(scene,'Les cimes'),tempera,7.1,1.18);
  const chimneys=[];
  function cottage(x,z,w,d,h,turn,close=false,tower=false){
    const y=height(x,z)-.06,a=cos(turn),b=sin(turn),oak=0x352821;
    const P=(u,v,t)=>[x+u*a+t*b,y+v,z+t*a-u*b];
    const q=w*.5,m=d*.5,r=w*rand(.51,.68),plaster=choose([0xaa661f,0x834411,0x654737,0xa37032,0x77503b,0x766343]);
    if(close)hit(x,z,abs(a)*w+abs(b)*d,abs(a)*d+abs(b)*w);
    smudge(x,z,w,d,'#53453791');
    for(const s of [-1,1]){
      const f=mul(plaster,s===1?1:.54);
      homes.quad(P(-q,-1.7,m*s),P(q,-1.7,m*s),P(q,h,m*s),P(-q,h,m*s),mul(f,.51),f);
      homes.tri(P(-q,h,m*s),P(q,h,m*s),P(0,h+r,m*s),f,mul(f,.62));
      homes.quad(P(q*s,-1.7,-m),P(q*s,-1.7,m),P(q*s,h,m),P(q*s,h,-m),mul(f,.52),mul(f,.66));
      homes.quad(P((q+.28)*s,h-.13,-m-.31),P((q+.28)*s,h-.13,m+.31),P(0,h+r,m+.31),P(0,h+r,-m-.31),oak);
      homes.quad(P((q+.28)*s,h+.037,-m-.31),P((q+.28)*s,h+.037,m+.31),P(0,h+r+.22,m+.31),P(0,h+r+.22,-m-.31),s===1?0xd4cbb6:snow,s===1?0xf9eed7:0xfffbe4);
      homes.quad(P((q+.28)*s,h-.13,-m-.31),P((q+.28)*s,h-.13,m+.31),P((q+.28)*s,h+.039,m+.31),P((q+.28)*s,h+.039,-m-.31),0x726857,snow);
      for(const sign of [-1,1]){
        homes.quad(P((q+.29)*s,h-.14,(m+.32)*sign),P(0,h+r,(m+.32)*sign),P(0,h+r+.22,(m+.32)*sign),P((q+.29)*s,h+.04,(m+.32)*sign),0x978d7e,snow);
      }
      for(let i=-1;i<=1;i++){
        const u=.58*q*i,v=i===0?-.2:.73,k=i===0?.17:.13;
        const C=choose([ink,ink,0x33231b,0xe4b562]);
        homes.quad(P(u-q*k,v,s*(m+.016)),P(u+q*k,v,s*(m+.016)),P(u+q*k,h*.7,s*(m+.016)),P(u-q*k,h*.7,s*(m+.016)),C);
        homes.dash(P(u-q*k,v,s*(m+.044)),P(u+q*k,v,s*(m+.044)),.036,0xe0d4c1);
      }
      for(let i=-1;i<=1;i++){
        const t=.65*m*i;
        homes.quad(P(s*(q+.03),h*.35,t-.23),P(s*(q+.03),h*.35,t+.23),P(s*(q+.03),h*.68,t+.23),P(s*(q+.03),h*.68,t-.23),ink);
        homes.pole(P(s*(q+.031),-.34,t-.4),P(s*(q+.031),h,t-.4),.052,oak,.049,4);
      }
      const trim=0x37251b;
      const beam=(u,v,U,V,r=.035,c=trim)=>homes.dash(P(u,v,s*(m+.069)),P(U,V,s*(m+.069)),r,c);
      beam(-q,h,q,h,.07);beam(-q,0,q,0,.068);
      beam(-q,h-.04,0,h+r,.067);beam(q,h-.04,0,h+r,.067);
      beam(0,h,0,h+r,.054);beam(-q*.53,h+r*.46,q*.53,h+r*.46);
      for(const side of [-1,1]){
        beam(side*q,0,side*q,h,.055);
        const x=side*q*.58;
        beam(x,.73,x,h*.7,.024);
        beam(x-q*.15,h*.55,x+q*.15,h*.55,.018);
        beam(x-q*.17,h*.7,x+q*.17,h*.7,.043);
        beam(x-q*.165,.72,x+q*.17,.72,.035,snow);
        beam(x-q*.15,.73,x-q*.15,h*.7,.023);
        beam(x+q*.15,.73,x+q*.15,h*.7,.023);
        beam(q*.17*side,0,q*.17*side,h*.7,.043);
      }
      beam(-.23*q,h*.7,.23*q,h*.7,.065);
      beam(0,h+r*.13,0,h+r*.36,.11,ink);
      if(close){
        for(let i=0;i<28;i++){
          const v=h*i/28;
          homes.dash(P(-q,v,m+.011),P(q,v,m+.011),.008,mul(f,.53));
          for(let j=0;j<7;j++){
            const u=((j+.5*(i%2))/7*2-1)*q;
            homes.dash(P(u,v,m+.012),P(u,v+h/28,m+.012),.009,mul(f,.54));
          }
        }
        for(let j=0;j<27;j++){
          const p=P(s*(q+.27),h-.136,rand(-m,m));
          homes.tri(add(p,.028,0,0),add(p,-.028,0,0),add(p,0,-rand(.08,.38),0),snow,0x94afb1);
        }
      }
    }
    const p=P(q*.51,h+r+.61,m*.45);
    homes.pole(P(q*.51,h,m*.45),p,.249,oak,.23,4);
    homes.pole(p,add(p,0,.13,0),.28,snow,.255,4);
    if(close||rand(0,1)<.35)chimneys.push(p);
    if(tower){
      const i=P(-q,0,m*.31);
      const top=add(i,0,h+r+3.37,0);
      homes.pole(add(i,0,-1.18,0),top,1.56,0x69432f,1.23,4);
      homes.pole(add(top,0,-.12,0),add(top,0,3.8,0),1.6,0xe3dbc7,.06,4);
      for(let j=0;j<4;j++){
        const a=j*PI*.5+.785,p=add(top,.872*cos(a),0,.872*sin(a));
        const v=add(p,.18*cos(a),-.92,.18*sin(a));
        homes.pole(v,add(v,0,.61,0),.115,ink,.12,4);
        homes.pole(add(v,0,.61,0),add(v,0,.73,0),.12,ink,.002,4);
      }
      homes.pole(add(top,0,4.31,0),add(top,0,5.34,0),.05,ink,.05,4);
      homes.dash(add(top,-.28,5,0),add(top,.28,5,0),.05,ink);
      for(let j=0;j<4;j++)for(let k=0;k<3;k++){
        const a=j*PI*.5+.785,p=add(top,.95*cos(a),-.84-.68*k,.95*sin(a));
        homes.dash(p,add(p,0,.4,0),.11,0xf5dfaa);
      }
    }
  }
  cottage(-10,6.56,6,6.2,4.3,.38,true);
  cottage(-10.56,-8,5.62,5.33,3.49,-.21,true);
  cottage(14.86,3.85,4.86,5.1,3.09,-.36,true);
  cottage(8.7,-27,3.5,4.2,2.17,-.23,true,true);
  for(let i=0;i<21;i++){
    const x=i<15?-31+i*4.58:rand(-32,33),z=i<15?rand(-29,-22):rand(-36,-29);
    if((i<15&&abs(x-7.7)<4)||abs(x)<7)continue;
    cottage(x,z,rand(2.17,3.61),rand(2.41,4.17),rand(1.32,2.41),rand(-.57,.57));
  }
  glaze(homes.mesh(scene,'Le village'),tempera,4.1,1.18);
  // Fine, distant hedges echo the spidery elm crowns. Transparent washes
  // are cheaper here than thousands of extra subpixel branches.
  const hedge=groundCanvas(384,(ctx,n)=>{
    ctx.lineCap='round';
    function twig(x,y,len,a,l){
      const x1=x+len*sin(a),y1=y-len*cos(a);
      ctx.strokeStyle=pigment(['#343329','#232321','#5e584a','#49342b']);
      ctx.lineWidth=.71+len*.038;
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+(x1-x)*.31,y+(y1-y)*.57,x1,y1);ctx.stroke();
      if(l>0){
        twig(x1,y1,len*detail(.57,.84),a+detail(-.17,.54),l-1);
        twig(x1,y1,len*detail(.53,.83),a-detail(.13,.57),l-1);
      }
    }
    for(let i=0;i<8;i++){
      const x=(i+.56)*46.4,y=detail(107,242),d=detail(53,92);
      const grad=ctx.createRadialGradient(x,y,0,x,y,d);
      grad.addColorStop(0,'#2c302fa6');grad.addColorStop(1,'#65594300');
      ctx.fillStyle=grad;ctx.fillRect(x-d,y-d,d*2,d*2);
      twig(x,n,(n-y)*.36,detail(-.14,.14),6);
      twig(x,n,(n-y)*.32,detail(-.21,.21),5);
    }
  });
  const copses=new Paint();
  for(const [x,z,w,h] of [[-4,-18,7,4.4],[2,-21,6,4.9],[14,-15,6,4],[15,-8,3,3.8],[5.3,-17,4.1,4.9],[8,1,7,3.1],[-5,.85,5,4.1],[.55,1.6,3.8,1.9],[-9,-15,6,3],[-15,-3,7,6],[-7,12,4,4],[3,-32,7,6]]){
    const span=w*.5,left=height(x-span,z)-.39,right=height(x+span,z)-.39;
    copses.quad([x-span,left,z],[x+span,right,z],[x+span,right+h,z],[x-span,left+h,z],0xefe9e2);
    smudge(x,z,w*.64,.91,'#34352f83');
  }
  const hedgeMesh=copses.mesh(scene,'Haies',{map:hedge,transparent:true,opacity:.94,depthWrite:false,alphaTest:.02});
  const hedgeUV=new Float32Array(hedgeMesh.geometry.attributes.position.count*2);
  for(let i=0;i<hedgeUV.length;i+=8)hedgeUV.set([0,0,1,0,1,1,0,1],i);
  hedgeMesh.geometry.setAttribute('uv',new T.BufferAttribute(hedgeUV,2));
  // Black bare limbs repeatedly bifurcate, their upper sides carrying a broken snow cap.
  function elm(x,z,h,r,near){
    const y=height(x,z),tone=choose([0x161816,0x201c17,0x30291f]);
    if(near)hit(x,z,1.42*r,1.42*r);
    smudge(x,z,r*3.4,r*2.6,'#1618148a');
    smudge(x-1,z+.78,2.37,1.4*r,'#6a614d5e',-.6);
    let at=[x,y-.45,z];
    function twig(base,length,a,theta,thick,d){
      const end=add(base,length*cos(a)*sin(theta),length*sin(a),length*cos(a)*cos(theta));
      const mid=add(base,(end[0]-base[0])*.58,(end[1]-base[1])*.42,(end[2]-base[2])*.51);
      if(d>2){
        bare.pole(base,mid,thick,tone,thick*.73,5);
        bare.pole(mid,end,thick*.73,tone,thick*.58,5);
        if(cos(a)>.38){
          bare.dash(add(base,0,thick,0),add(mid,0,.82*thick,0),.36*thick,0xe5dcc9,.29*thick);
          bare.dash(add(mid,0,.82*thick,0),add(end,0,.72*thick,0),.29*thick,snow,.17*thick);
        }
      }else{
        bare.dash(base,mid,thick,tone,.71*thick);
        bare.dash(mid,end,.71*thick,tone,.44*thick);
      }
      if(d===0&&near){
        const p=add(end,detail(-.2,.11),detail(.12,.42),detail(-.14,.13));
        bare.dash(end,p,.008,tone,.0025);
      }
      if(d>0){
        twig(end,length*rand(.57,.84),a+rand(-.21,.47),theta+rand(-.62,.65),thick*.63,d-1);
        twig(end,length*rand(.33,.79),a+rand(-.7,.26),theta+rand(-2.2,2.2),thick*.52,d-1);
      }
    }
    for(let j=1;j<=6;j++){
      const next=[x+rand(-r,r)+h*.018*j,y+j*h/6,z+rand(-r,r)];
      const w=r*(1-(j-1)*.14);
      bare.pole(at,next,w,tone,w*.86,near?7:4);
      if(near){
        bare.pole(add(at,-w*.82,0,.29*w),add(next,-w*.64,0,.22*w),w*.15,0x604934,w*.07,4);
        for(let l=0;l<19;l++){
          const a0=detail(-1.21,.8),t=detail(0,.84),r0=w*(1-.14*t);
          const p=add(at,...at.map((v,k)=>(next[k]-v)*t));
          const b=add(p,sin(a0)*r0,0,cos(a0)*r0);
          bare.dash(b,add(b,.018,detail(.07,.22),0),.015,pigment([0x443626,0x33231e,0x70552e,0x513922]),.005);
        }
      }
      if(j>=3){
        const d=near?(j>4?4:3):1;
        twig(next,h*rand(.124,.232),rand(.36,1.11),PI*.5+(j%2?PI:0)+rand(-.79,.89),r*.27,d);
        twig(next,h*rand(.114,.23),rand(.09,.89),PI*.5+(j%2?0:PI)+rand(-.88,.84),r*.29,d);
      }
      at=next;
    }
  }
  for(const p of [[-3.68,8.75,10.43,.34],[-2.37,4.36,8.17,.23],[-.96,1.52,6.39,.14],[-6.93,9.82,9,.21],[8.65,7,9.08,.22],[12.52,-2.16,7.63,.19],[-6.42,-3.18,6.1,.16],[-13.34,-2.26,5.49,.14]])elm(...p,true);
  for(let j=0;j<52;j++){
    let x=j<32?rand(-27,27):(j%2?1:-1)*rand(17,24),z=j<32?rand(-34,-15):rand(-14,28);
    elm(x,z,rand(2.29,5.88),rand(.06,.17),false);
  }
  glaze(bare.mesh(scene,'Ormes'),tempera,3.2,1.36);
  // The fence follows the changing contours between the orchard and the pond.
  for(const path of [[-6,2,-6,-12],[10,2,18,-2],[0,-14,14,-16],[-15,1,-7,-4]]){
    const [x,z,u,v]=path,n=Math.ceil(hypot(u-x,v-z)/1.17);
    let prev;
    for(let j=0;j<=n;j++){
      const X=x+(u-x)*j/n,Z=z+(v-z)*j/n;
      const p=[X,height(X,Z)+rand(.66,1.12),Z];
      fences.pole(add(p,0,-1.36,0),p,.058,umber,.046,4);
      if(prev)fences.pole(add(prev,0,-.21,0),add(p,0,-.21,0),.034,umber,.031,4);
      prev=p;
    }
  }
  for(let i=0;i<39;i++){
    const x=rand(1.57,3.84),z=rand(9.94,11.38),h=height(x,z);
    const a=rand(-1.03,1.03),b=rand(.3,.92),c=rand(-.49,.46);
    const stalk=u=>[x+a*u,h-.02+b*u*(2.62-2.27*u),z+c*u];
    smudge(x,z,.185,.21,'#5443357b');
    for(let k=0;k<8;k++){
      fences.dash(stalk(k/8),stalk((k+1)/8),.007,0x96672d,.006);
      if(k>=4){
        const tip=stalk(k/8);
        fences.dash(tip,add(tip,.032,-.065,.017),.006,straw,.011);
      }
    }
  }
  fences.mesh(scene,'Clôtures');
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const plane=new T.PlaneGeometry(82,82,99,99);plane.rotateX(-PI*.5);
  const pos=plane.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i))-.008);
  scene.add(new T.Mesh(plane,new T.MeshBasicMaterial({map,side:T.DoubleSide,fog:false})));
  // Three hunters with bent knees, fur hats, satchels and the long dark
  // silhouettes of staves. Their hounds leave a trail in the snow.
  function person(batch,x,y,z,h,coat,skating=false){
    const P=(u,v,w)=>[x+h*u,y+h*v,z+h*w], black=0x1b1715,hat=choose([0x201c1a,0x211d1a,0x151719]);
    const back=skating?-.13:-.09;
    for(const dir of [-1,1]){
      const knee=P(dir*.062,.27,-dir*.106-.054),ankle=P(dir*.091,dir>0&&skating?.092:.043,-dir*.151);
      batch.pole(P(dir*.061,.48,0),knee,h*.067,black,h*.056,5);
      batch.pole(knee,ankle,h*.051,black,h*.036,5);
      batch.oval(ankle[0],ankle[1],ankle[2]-.033*h,h*.048,h*.039,h*.093,black,4);
      if(skating)batch.dash(add(ankle,0,-.045*h,.06*h),add(ankle,0,-.045*h,-.117*h),h*.014,0xaaa18d);
    }
    batch.pole(P(0,.39,.02),P(0,.6,-.015),.15*h,coat,.101*h,7);
    batch.pole(P(0,.6,-.015),P(0,.809,back),.11*h,coat,.162*h,7);
    batch.pole(P(0,.581,-.012),P(0,.61,-.019),.117*h,black,.116*h,7);
    batch.oval(...P(0,.787,back),.16*h,.086*h,.092*h,coat,6);
    batch.oval(...P(0,.894,back-.045),.077*h,.091*h,.078*h,0x835134,7);
    batch.oval(...P(0,.94,back-.03),.092*h,.064*h,.097*h,hat,7);
    batch.pole(P(0,.921,back-.04),P(0,.944,back-.04),.11*h,hat,.111*h,7);
    for(const dir of [-1,1]){
      const elbow=P(dir*(skating?.242:.181),skating?.76:.655,dir*.086-.09);
      const hand=P(dir*(skating?.354:.23),skating?.75:dir===1?.731:.52,dir===1?-.216:.06);
      batch.pole(P(dir*.105,.794,back),elbow,h*.056,coat,h*.051,5);
      batch.pole(elbow,hand,h*.046,coat,h*.028,5);
      batch.oval(...hand,.037*h,.044*h,.042*h,0x2a2119,4);
    }
    if(!skating){
      batch.pole(P(-.26,1.24,.24),P(.55,.36,-.51),.012*h,0x58391d,.016*h,5);
      batch.oval(...P(-.12,.496,.126),.08*h,.127*h,.061*h,0x563526,7);
      batch.pole(P(.11,.82,.001),P(-.137,.536,.129),.024*h,0x352310,.021*h,4);
    }
    const p=[x,y+.027,z];
    for(let i=0;i<8;i++){
      const end=a=>add(p,cos(a)*h*.18,0,sin(a)*h*.21);
      batch.tri(end(i*PI/4),end((i+1)*PI/4),p,skating?0x4d594d:0xc2b9a2);
    }
  }
  // The brazier and neighbours at the inn are warm counterpoints to the
  // copper-green pond. Their shadows and tracks belong to the snow texture.
  const fire=new Paint(),embers=new Paint();
  const hearth=[-6.09,height(-6.09,9.12)+.014,9.12];
  smudge(hearth[0],hearth[2],.93,.64,'#3e2d18fd');
  for(let i=0;i<8;i++){
    const z=(i%2?.13:-.13)+.032*i;
    people.pole(add(hearth,-.53,.042,z),add(hearth,.57,.047,.21-z),.059,0x542a17,.049,5);
  }
  for(let i=0;i<37;i++){
    const x=detail(-.47,.45),z=detail(-.21,.17),h=detail(.37,.95)-.49*abs(x);
    const y=height(hearth[0]+x,hearth[2]+z)-hearth[1];
    const tip=x+detail(-.29,.061),mid=.86*x+.14*tip+.058*sin(i);
    fire.dash([x,y,z],[mid,h*.61,z-.02],.113,0xe68c24,.063,0xffde6d);
    fire.dash([mid,h*.61,z-.02],[tip,h,z-.077],.064,0xffde6d,.001,pigment([0xefa127,0xda5715,0xffffa7]));
    embers.tri([x-.084,y,z+.13],[x+.069,y,z+.14],[x+.06,h*.66,z+.14],0xad470e,0xffefa0);
  }
  const flame=fire.mesh(scene,'Le feu'),sparks=embers.mesh(scene,'Braises');
  flame.position.set(...hearth);sparks.position.set(...hearth);chimneys.push(add(hearth,0,.49,0));
  for(const [x,z,h] of [[-5.39,9.15,1.39],[-6.88,9.65,1.12],[-4.54,-12.16,1.36],[-4.04,-12.41,1.08],[1.5,-14.5,1.41],[2.12,-14.8,1.33],[2.54,-14.34,1.11],[12,-11.6,1.05],[12.68,-11.9,1.36],[13.2,-11.8,1.04],[9.2,-14.83,1.42]]){
    const y=height(x,z),cloth=pigment([0x211c1a,0x3e2d1f,0x292a21,0x492a15]);
    const dir=x<0?-1:1;
    for(const s of [-1,1]){
      people.pole([x+s*.093*h,y,z+s*.082*h],[x+s*.061*h,y+.36*h,z],.05*h,ink,.061*h,4);
      people.oval(x+s*.092*h,y+.031*h,z+s*.08*h+.045,.059*h,.046*h,.09*h,ink,4);
      const hand=[x+s*.13*h,y+.49*h,z-.17*h],elbow=[x+s*.19*h,y+.6*h,z+.03*h];
      people.pole([x+s*.08*h,y+.78*h,z-.04*h],elbow,.062*h,cloth,.047*h,4);
      people.pole(elbow,hand,.05*h,cloth,.037*h,4);
      people.oval(...hand,.038*h,.038*h,.032*h,ink,4);
    }
    people.pole([x,y+.19*h,z],[x,y+.59*h,z-.023],.188*h,cloth,.12*h,6);
    people.pole([x,y+.54*h,z],[x,y+.57*h,z-.023],.137*h,ink,.133*h,6);
    people.oval(x,y+.67*h,z-.047,.135*h,.18*h,.124*h,cloth,5);
    people.oval(x,y+.875*h,z-.061,.084*h,.103*h,.09*h,0x594029,6);
    people.oval(x,y+.926*h,z-.061,.11*h,.077*h,.112*h,ink,5);
    people.pole([x,y+.777*h,z-.05],[x+dir*.011,y+.834*h,z-.05],.123*h,pigment([0x874325,0xf2e5c4,0x302116]),.097*h,6);
    smudge(x,z,.42,.3,'#211d19bf');
  }
  for(const [x,z,c] of [[-2.91,6.6,0x50331e],[-1.71,5.23,0x302319],[-4.23,7.44,0x3e3426]]){
    person(people,x,height(x,z),z,1.77,c);hit(x,z,.38,.38);
    smudge(x,z,.63,.36,'#352f21c5');
  }
  for(let i=0;i<8;i++){
    const x=-5.89+(i%3)*1.23+rand(-.14,.11),z=5.29+Math.floor(i/3)*1.51+rand(-.25,.25),y=height(x,z);
    const color=choose([0x382218,0x794221,0x25231e,0x6a462c,0x38261e]);
    const p=(u,v,w)=>[x+u+w*.49,y+v,z+w-u*.39];
    smudge(x,z,.47,.23,'#38321fcb');
    people.oval(...p(0,.442,0),.37,.142,.163,color,7);
    people.pole(p(.23,.48,0),p(.41,.61,0),.104,color,.086,6);
    people.oval(...p(.438,.62,0),.113,.092,.102,color,5);
    people.pole(p(.43,.62,0),p(.61,.55,0),.06,color,.039,5);
    people.pole(p(-.29,.49,0),p(-.53,.39,0),.041,color,.022,5);
    people.pole(p(-.53,.39,0),p(-.65,.51,0),.023,color,.009,5);
    for(const d of [-1,1]){
      people.oval(...p(.38,.57,d*.082),.058,.09,.04,ink,4);
      for(const j of [-1,1]){
        const a=p(.249*d,.44,.096*j),b=p(.211*d,.23,.095*j),c=p(.24*d+.089*j*d,.012,.09*j);
        c[1]=height(c[0],c[2]);
        people.pole(a,b,.061,color,.033,4);people.pole(b,c,.033,color,.021,4);
      }
    }
  }
  glaze(people.mesh(scene,'Les chasseurs'),tempera,2.4,1.07);
  const skaters=[],marks=[];
  for(let i=0;i<8;i++){
    const track=new Paint();
    const u=i*.68,rx=2.15+i*.66,rz=1.28+i*.38,speed=(i%2===0?1:-1)*rand(.23,.41);
    const skating=a=>[4+rx*cos(a),.017+(i===2?.013:0),-7.5+rz*sin(i===2?a*2:a)];
    const marked=i===2;
    for(let j=0;j<90;j++){
      const a=j*TAU/90,b=(j+1)*TAU/90;
      track.dash(skating(a),skating(b),marked?.044:.018,marked?0xffeca9:0x9ba592,marked?.04:.014,marked?0xfff6df:0x9fa994,[0,1,0]);
    }
    marks.push(track.mesh(scene,'Les traces'));
    const p=new Paint();
    person(p,0,0,0,marked?1.54:rand(1.11,1.64),marked?0x9b3319:choose([0x493729,0x211c13,0x604e36,0x3f433f]),true);
    if(marked){
      p.oval(0,1.47,-.244,.166,.13,.172,0x922c15,7);
      p.pole([0,1.17,-.141],[.16,1.24,.71],.071,0xa5381b,.042,4);
    }
    const m=glaze(p.mesh(scene,'Patineurs'),tempera,2.4,1.09);
    skaters.push(t=>{
      const a=u+t*speed;
      m.position.set(...skating(a));
      m.rotation.y=Math.atan2(rx*sin(a)*speed,-rz*(marked?2*cos(2*a):cos(a))*speed);
      m.rotation.z=.064*sin(a*8)+Math.sign(speed)*.043;
    });
  }
  // Magpies and soot-bright chimney smoke break up the silences of the sky.
  const birds=[];
  for(let j=0;j<6;j++){
    const band=new T.Group();scene.add(band);const body=new Paint();
    body.oval(0,0,0,.108,.096,.27,0x171816,5);
    body.dash([0,0,.19],[0,-.013,.55],.074,0x111515,.064,ink,[0,1,0]);
    const wings=[];
    for(const s of [-1,1]){
      const wing=new Paint();
      wing.tri([0,0,-.18],[s*.52,.085,-.078],[s*.32,.076,.087],0x121519);
      wing.tri([0,0,-.18],[0,0,.112],[s*.32,.076,.087],0x15181b,0x282e2d);
      wing.tri([s*.46,.094,-.093],[s*.75,.083,.05],[s*.31,.076,.085],0x161b1f);
      wings.push(wing.mesh(band,'Ailes'));
    }
    body.mesh(band,'Pie');
    const x=rand(-15,15),z=rand(-20,-8),y=rand(7.5,12.3),p=rand(.08,.15);
    birds.push(t=>{
      const a=t*p+j;
      band.position.set(x+sin(a)*10,y+sin(.7*a),z+cos(a)*9);
      band.rotation.set(.16*sin(a),a-PI/2,-.33);
      wings[0].rotation.z=.28*sin(a*25)*max(0,sin(3*a));wings[1].rotation.z=-wings[0].rotation.z;
    });
  }
  const b=document.createElement('canvas');b.width=b.height=48;
  const ctx=b.getContext('2d'),glow=ctx.createRadialGradient(24,24,0,24,24,24);
  glow.addColorStop(0,'#ffffffaa');glow.addColorStop(.52,'#ffffff45');glow.addColorStop(1,'#ffffff00');
  ctx.fillStyle=glow;ctx.fillRect(0,0,48,48);
  function points(n,size,color,opacity,name){
    const geom=new T.BufferGeometry(),a=new T.Float32BufferAttribute(new Float32Array(n*3),3);
    geom.setAttribute('position',a);
    const p=new T.Points(geom,new T.PointsMaterial({color,map:new T.CanvasTexture(b),size,opacity,transparent:true,depthWrite:false,fog:false}));
    p.name=name;p.frustumCulled=false;scene.add(p);return [p,a];
  }
  const [steam,smoke]=points(chimneys.length*11,2.54,0xc0baac,.26,'Fumée');
  const [flurry,flakes]=points(520,.097,0xfffcf4,.96,'Neige');
  const seeds=Array.from({length:flakes.count},()=>[rand(-20,17),rand(0,16),rand(-18,15)]);
  function tick(t,s={}){
    flame.scale.y=.98+.062*sin(9*t)+.104*cos(4.1*t);
    sparks.scale.y=.86+.18*cos(t*11);
    sparks.rotation.y=.27*sin(t*4.4);
    sparks.position.x=hearth[0]+sin(5.3*t)*.042;
    for(let i=0;i<birds.length;i++)birds[i](t);
    for(let i=0;i<skaters.length;i++){
      marks[i].visible=!!s.awake;
      skaters[i](t);
    }
    flurry.visible=!!s.awake;
    if(s.awake)for(let i=0;i<flakes.count;i++){
      const [x,y,z]=seeds[i];
      flakes.setXYZ(i,x+1.36*sin(t+i),(y+16-((.61+.139*(i%4))*t)%16)%16,z+.52*cos(1.7*t+i));
    }
    flakes.needsUpdate=!!s.awake;
    for(let i=0;i<smoke.count;i++){
      const p=chimneys[Math.floor(i/11)],u=(t*.159+i*.090909)%1;
      smoke.setXYZ(i,p[0]+u*u*3.93+.126*sin(u*13+t),p[1]+u*4.76+.15,p[2]+.32*cos(u*18+t));
    }
    smoke.needsUpdate=true;
  }
  tick(0);return {height,colliders,tick};
}
