import {stockGame} from './iceStock.js';
import {winterLight} from './almanacLight.js';
import {winterFolk} from './winterFolk.js';
import {villageWalks} from './villageWalks.js';
import {frostwork} from './frostwork.js';
import {villageSigns} from './villageSigns.js';
import {dayState} from './winterDay.js';
import * as T from 'three';
import {watermill,millHeight} from './watermill.js';
import {lowlands} from './lowlands.js';
import {embers as winterMeetings} from './embers.js';
import {farms} from './farms.js';
import {winterBounds,lowerIce,skatePoint,ringCourse} from './december.js';
import {villager} from './hunt.js';
import {Paint,add,mul,tint,sampler,skyWash,glaze,groundCanvas} from './monet.js';

export function makeWinter(scene,art){
  const [rand,choose]=sampler(1565);
  const {abs,sin,cos,min,max,hypot,exp,PI}=Math,TAU=PI*2;
  const clamp=x=>min(1,max(0,x)), smooth=x=>(x=clamp(x),x*x*(3-2*x));
  const snow=0xfff3d9, blue=0xb3baac,ink=0x1d1b19,umber=0x442f25,straw=0xa47333;
  const colliders=[], hit=(x,z,w,d,cameraBox)=>{if(abs(x)<winterBounds.x+w/2+.5&&z>winterBounds.top-d/2-.5&&z<winterBounds.bottom+d/2+.5)colliders.push({x,z,w,d,cameraBox})};
  const lake=(x,z)=>hypot((x-4)/8.71,(z+7.5)/5.91);
  function height(x,z,bed=false){
    const l=lake(x,z);
    if(l<1)return 0;
    const rise=5.1*smooth((z+4.1-x*.28)/15.4)+2.4*smooth((-x-3)/16);
    // A broad, nearly level valley floor. Preserve the high shoulder the
    // hunters descend and reserve the negative space between the two ponds.
    const outward=smooth((hypot(x,z)-14)/23);
    const banks=outward*(1.64+.81*sin(.16*x-.31*z)+.61*sin(x*.47));
    let y=smooth((l-1)*3.9)*(.28+rise+.09*sin(x*.6+z*.28)+.07*cos(z*.8)+banks);
    const lower=smooth((-z-14)/6);
    y+=lower*(.34+.19*sin(x*.36)+.18*cos(z*.43)+.83*smooth((-z-30)/8)+1.2*smooth((-x-13)/20)-y);
    const shore=smooth((lowerIce(x,z)-1.04)/.41);
    y=-.9+(y+.9)*shore;
    y+=(.39-y)*smooth((6.2-hypot(x-20,(z+23)*1.3))/2.7)*smooth((x-16.6)/.98);
    // Flatten the snow under the table legs, not the surrounding slope.
    y+=(3.61-y)*smooth((5.5-hypot(x+23,z+8))/3.25);
    return millHeight(x,z,y,bed);
  }
  scene.add(new T.HemisphereLight(0xfff1d0,0xffdbad,1.66));
  const fill=new T.DirectionalLight(0xfff2da,1.39);fill.position.set(-5,8,2);scene.add(fill);
  skyWash(scene,'#7c886b','#9da581','#3c5a51');
  const [detail,pigment]=sampler(22482);
  const [stroke,wash]=sampler(1601);
  const [stone,rubble]=sampler(1008);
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
    // Dissolve every edge into the painted sky, including its upper edge
    // when the camera is low on the ice and looking back up the valley.
    ctx.globalCompositeOperation='destination-in';
    for(const [w,h] of [[n,0],[0,n]]){
      const blend=ctx.createLinearGradient(0,0,w,h);
      blend.addColorStop(0,'#0000');blend.addColorStop(.15,'#000');
      blend.addColorStop(.84,'#000');blend.addColorStop(1,'#0000');
      ctx.fillStyle=blend;ctx.fillRect(0,0,n,n);
    }
  });
  horizon.wrapS=horizon.wrapT=T.ClampToEdgeWrapping;
  const hills=new T.CylinderGeometry(97,97,71,72,1,true,PI-.98,1.88);
  const u=hills.attributes.uv;
  for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i));
  const panel=new T.Mesh(hills,new T.MeshBasicMaterial({map:horizon,side:T.DoubleSide,fog:false,transparent:true,depthWrite:false}));
  panel.renderOrder=-3;panel.position.y=6.2;scene.add(panel);
  // Chipped glazes, broken sienna underdrawing and short filaments of light
  // follow each surface, overlaid on the original flat washes of colour.
  const tempera=groundCanvas(512,(ctx,n)=>{
    ctx.fillStyle='#efe8de';ctx.fillRect(0,0,n,n);
    for(let i=0;i<15800;i++){
      const x=detail(0,n),y=detail(0,n),r=detail(.5,2);
      ctx.globalAlpha=detail(.08,.292);
      ctx.strokeStyle=pigment(['#4d4424','#92724a','#7f8987','#d1d2c4','#ffffff','#fffffa','#fffdfb']);
      ctx.lineWidth=r;ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(x+detail(1,11),y+detail(-3,4));ctx.stroke();
    }
  });
  // The valley is cut in cool, low chroma glazes, with broken warm paper
  // exposed on the snow. The bare winter trees give the darkest accents.
  const peaks=new Paint(),homes=new Paint(),bare=new Paint(),fences=new Paint(),people=new Paint();
  const c=document.createElement('canvas');c.width=c.height=2048;
  const g=c.getContext('2d',{alpha:false}),unit=c.width/112;
  g.setTransform(unit,0,0,unit,56*unit,56*unit);g.fillStyle='#f6eddc';g.fillRect(-56,-56,112,112);
  function smudge(x,z,w,d,c,r=0){
    g.save();g.translate(x,z);g.rotate(r);g.scale(w,d);
    const grad=g.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,c);grad.addColorStop(1,'#66726900');
    g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
  }
  for(let i=0;i<3200;i++){
    smudge(rand(-56,56),rand(-56,56),rand(.12,2.38),rand(.18,1.33),choose(['#fff9e833','#d4cda52a','#bcb7a927','#ffffef76','#a2977028']));
  }
  for(let i=0;i<26000;i++){
    g.fillStyle=choose(['#fffdf275','#dcd8c161','#ab95662a','#c4bcac52']);
    g.fillRect(rand(-56,56),rand(-56,56),rand(.02,.23),rand(.01,.055));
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
  // The light comes from the right, from behind the shoulder of the
  // village. Fragments of the same grey-green tint follow the ground
  // underneath branches, people, gables and across the broken pond edge.
  const [cut,dye]=sampler(64841);
  function cast(x,z,l,w,c){
    smudge(x-.38*l,z+.128*l,.69*l,w,c,-.322);
  }
  function line(a,b,w,c){
    g.beginPath();g.moveTo(...a);g.lineTo(...b);
    g.strokeStyle=c;g.lineWidth=w;g.stroke();
  }
  function footprint(x,z,h){
    cast(x,z,h,.28*h,'#44534845');
    cast(x,z,h,.13*h,'#43413255');
    line([x,z],[x-.58*h,z+.17*h],.14*h,'#45442f49');
    smudge(x-.62*h,z+.2*h,h*.21,h*.14,'#32322366',-.54);
  }
  // Sinuous snow shelves folded over the lip of the ice. Keep every
  // skater on the unbroken green wash, including the widest circuit.
  const shore=(t,r=0)=>{
    const shelf=1+.026*sin(9*t)+.014*cos(17*t)+.011*sin(37*t)-r;
    return [4+8.71*shelf*cos(t),-7.5+5.91*shelf*sin(t)];
  };
  g.save();g.beginPath();g.moveTo(...shore(0));
  for(let i=1;i<=360;i++)g.lineTo(...shore(i*TAU/360));
  g.closePath();g.clip();
  const ice=g.createLinearGradient(-3,-8,12,-5);
  ice.addColorStop(0,'#67755d');ice.addColorStop(.21,'#485e51');
  ice.addColorStop(.46,'#526857');ice.addColorStop(.71,'#607660');ice.addColorStop(1,'#87957e');
  g.fillStyle=ice;g.fillRect(-6,-15,21,15);
  for(let i=0;i<170;i++){
    const [x,z]=shore(i*TAU/170,cut(-.025,.024));
    smudge(x,z,cut(.41,2.1),cut(.3,1.67),'#1c352c7e',.32*sin(i));
  }
  for(let i=0;i<770;i++){
    const x=cut(-5,13),z=cut(-13,-1),d=cut(.13,2.2);
    smudge(x,z,d,cut(.05,.46),dye(['#c4c6a426','#1a37292c','#8c986417','#e7d5ab1a']),cut(-.25,.25));
  }
  for(let j=0;j<1600;j++){
    const x=rand(-6,13),z=rand(-15,-1);
    g.strokeStyle=choose(['#b8baa133','#cac1a336','#a5b09635','#46584a31','#4251422b']);g.lineWidth=rand(.017,.117);
    g.beginPath();g.moveTo(x,z);g.lineTo(x+rand(.09,1.85),z+rand(-.1,.1));g.stroke();
  }
  for(let i=0;i<27;i++){
    g.strokeStyle='#e6dac864';g.lineWidth=rand(.012,.029);g.beginPath();
    g.ellipse(rand(-3,10),rand(-12,-2),rand(.7,3.8),rand(.51,1.41),rand(-.9,.7),0,rand(1.3,4.7));g.stroke();
  }
  // Paired lines left by iron skate blades break into pale flecks.
  for(let i=0;i<22;i++){
    const x=cut(-4,12),z=cut(-13,-2),a=cut(-1.9,1.9),r=cut(.7,3.8);
    for(const delta of [0,.063]){
      for(let j=0;j<13;j++){
        const theta=a+j*.12;
        const pt=u=>[x+(r+delta)*sin(theta+u),z+(r+delta)*cos(theta+u)];
        line(pt(0),pt(cut(.073,.124)),cut(.018,.056),dye(['#d5e0bb45','#3049366d','#faeec236']));
      }
    }
  }
  g.restore();
  for(let i=0;i<380;i++){
    const t=i*TAU/380,a=shore(t,-.002),b=shore(t+.023);
    line(a,b,cut(.035,.13),dye(['#433c2b9c','#19281f86','#b2bda5a2']));
    line(shore(t,-.013),shore(t+cut(.011,.026),-.011),cut(.041,.125),'#fbf8dcab');
    if(i%3===0)smudge(...shore(t,.019),cut(.04,.31),.039,'#b8c2ac8f');
  }
  for(let j=0;j<3;j++)for(let i=0;i<34;i++){
    const z=13-i*.49,x=-3+sin(z*.54)*.6+(j-1)*1.17+.42*(9-z)+rand(-.1,.1);
    const X=x+(i%2?.13:-.13);
    if(lake(X,z)<1.02)continue;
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
  // The return view crosses a farm road. Its ruts disappear under fresh
  // snow in places, then join the path to the post mill. Keep the centre
  // of the ice clear: the figure eight becomes visible only after discovery.
  function road(path,span){
    let before=path(0);
    for(let i=1;i<=360;i++){
      const now=path(i/360);
      const dx=now[0]-before[0],dz=now[1]-before[1];
      const r=hypot(dx,dz),nx=-dz/r,nz=dx/r;
      const at=(d,k)=>[before[0]+nx*d+dx*k,before[1]+nz*d+dz*k];
      if(lake(...before)>1.08){
        smudge(...before,span*.94,span*.86,'#57564c0d');
        for(const sign of [-1,1]){
          const D=(span+stroke(-.038,.036))*sign;
          smudge(...at(D,.4),.15,.22,'#6864593a');
          g.lineWidth=stroke(.023,.12);
          g.strokeStyle=wash(['#7b66414f','#62787458','#fdf7daac','#675b4567']);
          g.beginPath();g.moveTo(...at(D,0));g.lineTo(...at(D,1.56));g.stroke();
          if(i%5===0){
            const [x,z]=at(D*.41,i%2);
            smudge(x,z,.118,.074,'#604c3291');
            g.fillStyle='#fffdedbb';g.fillRect(x+.03,z,.06,.082);
          }
        }
      }
      before=now;
    }
  }
  road(t=>[-1+26*t-4*sin(5*t),6+22*t+2.7*sin(6.6*t)],.58);
  road(t=>[-24+32*t,11.4+3.1*cos(7*t)+2*t],.42);
  road(t=>[9.6+7.5*t+2.6*sin(8*t),13-38*t],.36);
  road(t=>[-6-17*t,10.6-18.7*t-1.6*sin(3.14*t)],.4);
  road(t=>[-15.3+6.6*t,-1-17*t],.41);
  // Very thin silver and walnut hatching runs along the contour of
  // each bank. Cool glaze on the lee side gives flat snow its volume.
  for(let i=0;i<3300;i++){
    const x=stroke(-36,36),z=stroke(-33,38);
    if(lake(x,z)<1.09)continue;
    const dx=height(x+.5,z)-height(x-.5,z),dz=height(x,z+.5)-height(x,z-.5);
    const slope=hypot(dx,dz),angle=Math.atan2(-dx,dz);
    const shade=dx+.48*dz;
    const w=stroke(.27,2.1)*min(1,slope*2+.28),d=stroke(.05,.46);
    smudge(x,z,w,d,shade>.1?'#55473226':shade<-.1?'#fffef7ae':'#81938d2a',angle);
    if(i%3)continue;
    for(let j=0;j<4;j++){
      const v=x+stroke(-d,d),u=z+stroke(-d,d);
      g.strokeStyle=wash(['#fff9e986','#6043284d','#78654347','#6e838759']);
      g.lineWidth=stroke(.024,.084);
      g.beginPath();g.moveTo(v,u);g.lineTo(v+.67*w*cos(angle),u+.67*w*sin(angle));g.stroke();
    }
  }
  // Layered spurs like the saw-toothed limestone silhouettes in the painting.
  for(let j=0;j<3;j++){
    const d=52+j*14,n=188;
    const ridge=(a,b)=>{
      const side=sin(a), arch=exp(-(((side-.64)/.31)**2))*max(0,cos(a));
      const wall=(1-smooth((cos(a)+.21)*1.8))*(5.6+3.29*sin(5*a+.7*j)+1.08*cos(46*a));
      const y=5+3*j+wall+arch*(11+3.46*sin(31*a+j)+2.4*cos(47*a)+2.35*sin(107*a+j))
        +2.6*sin(8*a+j)+1.6*sin(22*a-j)+.97*sin(48*a+j);
      const k=d+5*cos(9*a)-b*.82;
      const lee=1-smooth((cos(a)-.46)*4.65);
      return [k*sin(a),y*lee-b,-k*cos(a)];
    };
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=(i+1)*TAU/n;
      const p=ridge(a,0),q=ridge(b,0),u=ridge(a,6.6),v=ridge(b,6.6);
      const l=tint(choose([0x827965,0x938776,0x777566,0xc8bea3]),0xdcd8be,.23*j+.12);
      const f=choose([0xd6cdb4,0xe2d6c1,0xabb1a4,0xb8b8a4]);
      const low=tint(blue,snow,.39);
      peaks.tri(p,q,u,l,f);peaks.tri(u,v,q,f,l);
      peaks.quad(u,v,ridge(b,26),ridge(a,26),f,low);
      if(i%5!==0)peaks.tri(add(p,0,.06,0),add(q,0,.06,0),add(u,rand(-1,1),rand(-1,4),.12),0xf0e3c9,0xc0bda6);
      // Cross the angular underpainting with broken rock seams and snow
      // dabs. The stroke lies on the same pair of triangles as its facet.
      const surface=(t,h)=>{
        const lift=.085+.12*sin(7*t+2*a);
        const point=p.map((n,k)=>t+h<1?n+(q[k]-n)*t+(u[k]-n)*h:
          v[k]+(u[k]-v[k])*(1-t)+(q[k]-v[k])*(1-h));
        return add(point,-.3*sin(a),lift,.3*cos(a));
      };
      for(let k=0;k<4;k++){
        let t=rand(0,.84),x=surface(t,0);
        const length=rand(-1.3,1),end=rand(1,6)/6.6,r=rand(.045,.31);
        const tip=surface(clamp(t+.137*length),end);
        peaks.dash(x,tip,r,l,.012,f,[sin(a),0,-cos(a)]);
        if(k===2||cos(a)>.58)continue;
        const h=stone(.04,.67),tone=rubble([0x877557,0xb2a58a,0x6c6659,0x868578]);
        const root=surface(t,h),fork=surface(t+.28,h*.83);
        peaks.tri(root,fork,surface(t-.04,h+.27),tone,l);
        peaks.tri(fork,root,surface(t-.16,h-.145),0xeae3cf,0xd0ceb9);
      }
    }
  }
  // A limestone outcrop on the right, with ochre fissures in the snow.
  for(let i=0;i<17;i++){
    const x=rand(35,57),z=rand(-54,-43),y=rand(1,9)+(x-28)*.14,r=rand(1.3,3.8);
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
  const chimneys=[],outside=[],houses=[];
  function cottage(x,z,w,d,h,turn,close=false,tower=false){
    const y=height(x,z)-.06,a=cos(turn),b=sin(turn),oak=0x352821;
    const P=(u,v,t)=>[x+u*a+t*b,y+v,z+t*a-u*b];
    const q=w*.5,m=d*.5,r=w*rand(.51,.68),plaster=choose([0xaa661f,0x834411,0x654737,0xa37032,0x77503b,0x766343]);
    const W=abs(a)*w+abs(b)*d,D=abs(a)*d+abs(b)*w;
    if(close||abs(x)<36&&z<29&&z>-40){
      hit(x,z,W,D,{x,z,w:w+.95,d:d+.95,yaw:turn});
    }
    else if(abs(x)<24&&z<23&&z>-24)outside.push({x,z,w:W,d:D});
    smudge(x,z,w,d,'#53453791');
    const toe=(u,v)=>[x+a*u+b*v,z+a*v-b*u];
    houses.push({P,q,m,h,x,z});
    cast(x-q*.76,z+.2*m,h+q,m*1.42,'#48564f59');
    line(toe(-q,-m),toe(-q,m),.45,'#32291e54');
    line(toe(-q,m),toe(q,m),.37,'#332c2143');
    for(let i=0;i<7;i++){
      const u=cut(-q,q),v=cut(-m,m);
      smudge(...toe(-q-.23,v),cut(.14,.79),.32,'#33271d4a');
      smudge(...toe(u,m+.18),cut(.19,.62),.26,'#6e563349');
    }
    for(const s of [-1,1]){
      const f=mul(plaster,s===1?1.13:.53);
      // The gable reaches farther down the leeward bank than the sill.
      const sill=-.65-max(1.09,y-height(x+q*a+s*m*b,z+s*m*a-q*b),y-height(x-q*a+s*m*b,z+s*m*a+q*b));
      homes.quad(P(-q,sill,m*s),P(q,sill,m*s),P(q,h,m*s),P(-q,h,m*s),mul(f,.51),f);
      homes.tri(P(-q,h,m*s),P(q,h,m*s),P(0,h+r,m*s),f,mul(f,.62));
      homes.quad(P(q*s,-3.3,-m),P(q*s,-3.3,m),P(q*s,h,m),P(q*s,h,-m),mul(f,.52),mul(f,.66));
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
      if(close){
        // Narrow mullions carry painted pinpoints through the shadow
        // of the side eaves. Frame them even when seen from the road.
        const side=(u,v,k=.054)=>P(s*(q+k),v,u);
        // Catch chalk in small broken patches rather than a smooth roof.
        const roof=(u,v)=>P(s*(q+.28)*(1-u),h+.052+u*(r+.183),v);
        for(let l=0;l<59;l++){
          const u=stroke(.021,.91),v=stroke(-m,m-.28);
          const tone=wash([0xcebea0,0xfffcf4,0xe8dfce,0xe9e3cb,0xaaa18a]);
          homes.tri(roof(u,v),roof(u+.012,v+.23),roof(u+.023,v+.46),tone,snow);
        }
        const slat=(u,v,U,V,r,col,k=.054)=>homes.dash(side(u,v,k),side(U,V,k),r,col,r,col,[s*a,0,-s*b]);
        for(let i=-1;i<=1;i++){
          const t=.65*m*i,glow=(i+(z>0?1:0)+s)%3===0;
          const low=h*.35,high=h*.68;
          for(let j=0;j<2;j++)for(let k=0;k<4;k++){
            const l=t-.215+j*.215,r=l+.211,u=low+k*.082*h,v=u+h*.081;
            const col=glow?wash([0xce8434,0xe6b04d,0xaa5723,0xd9903e]):wash([0x211c1a,0x513824,0x281e17,0x261d17]);
            homes.quad(side(l,u,.042),side(r,u,.042),side(r,v,.042),side(l,v,.042),col,mul(col,.61));
            if(k===2&&j===0)slat(l,v,r,u,.009,0x886532);
          }
          for(const j of [-1,0,1])slat(t+j*.229,low-.04,t+j*.229,high+.046,j===0?.016:.044,oak);
          for(const j of [0,1,2,3,4])slat(t-.247,low+.0825*h*j,t+.247,low+.0825*h*j,j%4?.013:.039,oak);
          slat(t-.313,low-.017,t+.306,low-.009,.043,0xeddfc1,.073);
          slat(t-.312,low-.077,t+.306,low-.077,.017,0x54351c,.069);
        }
        slat(-m,h*.84,m,h*.84,.061,oak);
        slat(-m,h*.242,m,h*.242,.054,oak);
        slat(-m,0,-m,h,.064,oak);slat(m,0,m,h,.064,oak);
        for(const j of [-1,1]){
          slat(j*.19*m,h*.28,j*.51*m,h*.821,.042,oak);
          slat(j*.78*m,h*.777,j*.98*m,h*.263,.055,oak);
        }
        for(let i=0;i<27;i++){
          const v=i*h/27;
          slat(-m,v,m,v,.007,mul(f,.35),.009);
          for(let k=0;k<6;k++){
            const u=-m+2*m*(k+(.5*(i%2)))/6;
            slat(u,v,u,v+h/27,.008,mul(f,.39),.01);
          }
        }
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
        for(let i=0;i<21;i++){
          const v=h*i/21;
          homes.dash(P(-q,v,s*(m+.011)),P(q,v,s*(m+.011)),.008,mul(f,.53));
          for(let j=0;j<7;j++){
            const u=((j+.5*(i%2))/7*2-1)*q;
            homes.dash(P(u,v,s*(m+.012)),P(u,v+h/21,s*(m+.012)),.009,mul(f,.54));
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
      homes.pole(add(top,0,3.65,0),add(top,0,5.34,0),.047,ink,.04,4);
      homes.oval(...add(top,0,3.88,0),.126,.16,.126,straw,6);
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
  // The back of the painting has a second skyline. Small roofs are
  // interrupted by the single tilted cross of a wooden post mill.
  for(const a of [[-25,14,.7],[-31,18,.3],[-16,22,.34],[-12,26,.4],
    [-7,24,-.26],[-3,32,.48],[3,29,-.48],[13,26,-.77],[19,22,-.92],
    [26,27,.17],[-31,-1,1.14]]){
    cottage(a[0],a[1],stroke(3.1,4.2),stroke(3.5,4.9),stroke(2.61,3.54),a[2]);
  }
  const blades=new T.Group();
  {
    const x=6.9,z=21,y=height(x,z);hit(x,z,3.43,3.46);
    const P=(u,v,t)=>[x+.94*u+.34*t,y+v,z+.94*t-.34*u];
    const wood=0x402c20;
    for(const dir of [-1,1]){
      homes.pole(P(dir*1.52,-.62,0),P(0,3.14,0),.15,wood,.14,4);
      homes.pole(P(0,-.55,dir*1.29),P(0,3.14,0),.15,wood,.14,4);
      homes.quad(P(-1.11,2.12,1.23*dir),P(1.11,2.12,1.23*dir),P(.96,5.08,1.11*dir),P(-.96,5.08,1.11*dir),0x433322,0x795237);
      homes.tri(P(-.96,5.08,1.11*dir),P(.96,5.08,1.11*dir),P(0,6.1,1.03*dir),wood,0x64462f);
      homes.quad(P(1.11*dir,2.12,1.23),P(1.11*dir,2.12,-1.23),P(.96*dir,5.08,-1.11),P(.96*dir,5.08,1.11),0x362b20,0x4e3b2b);
      homes.quad(P(1.19*dir,4.95,-1.31),P(1.19*dir,4.95,1.31),P(0,6.17,1.29),P(0,6.17,-1.29),0xae9a7f,snow);
      for(let j=0;j<10;j++)homes.pole(P(-1+j*.21,2.18,1.234*dir),P(-.9+j*.19,5.02,1.12*dir),.023,wood,.018,3);
    }
    homes.pole(P(0,-.15,0),P(0,2.37,0),.27,wood,.29,5);
    const hub=new T.Group(),sails=new Paint();
    scene.add(hub);hub.add(blades);
    hub.position.set(...P(0,4.67,-1.47));hub.rotation.y=Math.atan2(.34,.94);
    sails.pole([0,0,-.19],[0,0,.54],.183,wood,.166,8);
    for(let j=0;j<4;j++){
      const a=.39+j*PI/2,u=cos(a),v=sin(a);
      const W=(r,d)=>[r*u-v*d,r*v+u*d,-.018*r+.135*d];
      sails.pole(W(0,0),W(4.78,0),.081,0x281d15,.038,4);
      sails.pole(W(1.07,.64),W(4.71,.64),.034,wood,.023,4);
      for(let i=0;i<12;i++){
        const d=1.09+i*.327;
        sails.pole(W(d,-.063),W(d,.73),.023,wood,.018,3);
        if(i>2&&i<11)sails.quad(W(d,.038),W(d+.315,.038),W(d+.315,.615),W(d,.651),0x876f4c,0xccac79);
      }
    }
    glaze(sails.mesh(blades,'Väderkvarnens segel'),tempera,2.4,1.08);
    smudge(x,z,2.9,1.8,'#67583ca5');
  }
  // A hanging inn sign above the fire. A dark stag, its branching
  // antlers and two dots of gold read as one mark from the ridge.
  {
    const x=-5.36,z=7.59,y=height(x,z)+3.26;
    const P=(u,v,t=0)=>[x+.929*u-.371*t,y+v-.113*u,z-.371*u-.929*t];
    const rod=(a,b,r,c)=>homes.pole(P(...a),P(...b),r,c,r*.91,5);
    rod([-1.01,.71],[.82,.71],.056,umber);
    rod([-.92,-.041],[-.103,.69],.048,umber);
    for(const dir of [-1,1])rod([.29*dir,.38],[.29*dir,.72],.018,ink);
    for(const side of [-1,1]){
      const B=(u,v,k=0)=>P(u*side,v,side*(.018+k));
      const stripe=(a,b,c,d,r,col=ink,R=r)=>homes.dash(B(a,b,.029),B(c,d,.029),r,col,R,col,[.371,0,.929]);
      homes.quad(B(-.419,-.372),B(.419,-.372),B(.419,.386),B(-.419,.386),0x642618,0xba6028);
      for(const d of [-1,1]){
        stripe(-.412,d*.343,.412,d*.343,.031,straw);
        stripe(d*.387,-.34,d*.387,.34,.029,straw);
      }
      stripe(-.213,-.04,.101,-.053,.052,0x331a14,.091);
      stripe(.068,-.041,.146,.119,.052,ink,.03);
      stripe(.124,.107,.232,.085,.037,ink,.017);
      for(const sign of [-1,1]){
        stripe(.109*sign,-.078,.152*sign,-.23,.019,ink,.011);
        stripe(.121*sign,-.058,.061*sign,-.243,.016,ink,.011);
        stripe(.143,.139,.118+sign*.113,.265,.012,snow,.007);
        stripe(.143+.043*sign,.184,.128+.142*sign,.19,.01,snow,.006);
      }
      stripe(-.207,-.038,-.27,.05,.024,ink,.008);
      stripe(-.464,.394,.43,.394,.049,snow);
      stripe(-.259,-.253,.175,-.25,.011,straw);
      homes.oval(...B(-.23,.2,.031),.055,.055,.05,0xf0b14c,6);
    }
  }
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
    ctx.globalCompositeOperation='destination-in';
    const fade=ctx.createLinearGradient(0,0,n,0);
    fade.addColorStop(0,'#0000');fade.addColorStop(.095,'#000');
    fade.addColorStop(.904,'#000');fade.addColorStop(1,'#0000');
    ctx.fillStyle=fade;ctx.fillRect(0,0,n,n);
  });
  // Leave the outermost tufts translucent instead of chopping a hard
  // vertical edge through the middle of a winter hedge.
  const copses=new Paint();
  for(const [x,z,w,h] of [[14,-15,6,3.1],[15,-8,3,2.93],[5.3,-17,4.1,4.9],[8,1,7,3.1],[-5,.85,5,4.1],[.55,1.6,3.8,1.9],[-9,-15,6,3],[-15,-3,7,6],[-9,19,8,7],[2,22,6,4.7],[12,21,7,5.7],[-18,14,7,5.1],[-28,8,13,7]]){
    const span=w*.5,left=height(x-span,z)-.39,right=height(x+span,z)-.39;
    copses.quad([x-span,left,z],[x+span,right,z],[x+span,right+h,z],[x-span,left+h,z],0xefe9e2);
    smudge(x,z,w*.64,.91,'#34352f83');
  }
  const hedgeMesh=copses.mesh(scene,'Haies',{map:hedge,transparent:true,opacity:.94,depthWrite:false,alphaTest:.02});
  const hedgeUV=new Float32Array(hedgeMesh.geometry.attributes.position.count*2);
  for(let i=0;i<hedgeUV.length;i+=8)hedgeUV.set([0,0,1,0,1,1,0,1],i);
  hedgeMesh.geometry.setAttribute('uv',new T.BufferAttribute(hedgeUV,2));
  // Part the individual thickets when the camera travels through them.
  // Keep the remaining hedges together in a single draw.
  const twigs=hedgeMesh.geometry.attributes.position,rest=twigs.array.slice();
  function partHedges(cam,s){
    if(!cam?.position)return;
    const {x,z,y}=cam.position;
    for(let i=0;i<rest.length;i+=12){
      const depth=rest[i+2];
      const t=(depth-z)/((s.z-z)||.00001);
      const sightline=t>0&&t<1&&x+(s.x-x)*t>rest[i]-.26&&x+(s.x-x)*t<rest[i+3]+.26;
      const proximity=Math.hypot(depth-z,Math.max(0,rest[i]-x,x-rest[i+3]));
      let scale=smooth((proximity-.35)/1.8);
      if(sightline){
        const clearance=y+(height(s.x,s.z)+1.08-y)*t-Math.max(rest[i+1],rest[i+4]);
        scale=min(scale,max(.08,clearance/(rest[i+7]-rest[i+4])-.16));
      }
      for(const j of [i+7,i+10]){
        const ground=rest[j===i+7?i+4:i+1];
        const h=ground+(rest[j]-ground)*scale;
        if(abs(twigs.array[j]-h)>.001){twigs.array[j]=h;twigs.needsUpdate=true}
      }
    }
  }
  // Black bare limbs repeatedly bifurcate, their upper sides carrying a broken snow cap.
  function elm(x,z,h,r,near){
    const y=height(x,z),tone=choose([0x161816,0x201c17,0x30291f]);
    hit(x,z,1.42*r,1.42*r);
    smudge(x,z,r*3.4,r*2.6,'#1618148a');
    cast(x,z,h*.7,r*2.39,'#534f3757');
    if(near){
      const end=[x-h*.65,z+h*.23];
      line([x,z],end,r*.89,'#37362e3d');
      for(const sign of [-1,1]){
        const v=[end[0]+sign*h*.048,end[1]+h*.125*sign];
        line([x-h*.38,z+h*.13],v,r*.43,'#3b483531');
        line(v,[v[0]-h*.076,v[1]+sign*h*.036],r*.23,'#3e432d28');
      }
    }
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
      // Camera follows the actual lean of the trunk at shoulder height.
      // Keep navigation and the original walkable footprint unchanged.
      if(j===1&&abs(x)<41&&z<34&&z>-44){
        outside.push({x:next[0],z:next[2],w:2*r+.11,d:2*r+.11});
      }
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
      if(j===3&&near&&x<0){
        const perch=add(next,.72,.24,.05);
        bare.pole(next,perch,.039,tone,.013,4);
        bare.pole(perch,add(perch,.39,.24,.07),.016,tone,.006,3);
        const dir=z>7?-1:1;
        const C=(u,v,w=0)=>add(perch,u*dir,v,w);
        for(const sign of [-1,1])bare.pole(C(.055*sign,0),C(.042*sign,.127),.01,ink,.009,3);
        bare.oval(...C(0,.162),.206,.119,.083,0x101618,6);
        bare.oval(...C(.136,.259),.082,.081,.069,0x121414,6);
        bare.tri(C(.177,.291),C(.177,.248),C(.305,.247),0x111515,ink);
        bare.dash(C(-.12,.165),C(-.41,.03),.06,ink,.043,0x161b1f);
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
  for(let j=0;j<45;j++){
    const x=(j%2?1:-1)*rand(37,44),z=rand(-41,31);
    elm(x,z,rand(2.42,6.78),rand(.09,.21),false);
  }
  for(const p of [[-11,18,8,.28],[-2.2,17.1,8.52,.194],[3.81,18.3,6.83,.166],[14.5,19,8,.25],[18,5,8.7,.3],[-18,-9,9,.25],[-19,10,7.56,.29]])elm(...p,false);
  const area={scene,height,g,smudge,road,hit,cottage,elm,tempera,ice};
  const layers=[lowlands(area),watermill(area),winterMeetings(area),farms(area)].filter(Boolean);
  glaze(homes.mesh(scene,'Le village'),tempera,4.1,1.18);
  glaze(bare.mesh(scene,'Ormes'),tempera,3.2,1.36);
  // The fence follows the changing contours between the orchard and the pond.
  for(const path of [[-6,2,-6,-12],[10,2,18,-2],[0,-14,14,-16],[-15,1,-7,-4],[-14,15,-10,15.7],[-5,16,-.4,16.9],[2.5,16.8,14,14.4],[14,14.4,16,12.6],[18.2,6.1,16.8,-1.7],[-17,14.2,-17.35,7.36],[-18.6,1,-19,-4]]){
    const [x,z,u,v]=path,n=Math.ceil(hypot(u-x,v-z)/1.17);
    let prev;
    for(let j=0;j<=n;j++){
      const X=x+(u-x)*j/n,Z=z+(v-z)*j/n;
      const p=[X,height(X,Z)+rand(.66,1.12),Z];
      fences.pole(add(p,0,-1.36,0),p,.058,umber,.046,4);
      const post=h=>[h[0]-.81,h[2]+.3];
      smudge(X,Z,.25,.19,'#312c246f');
      cast(X,Z,1.18,.13,'#494c476a');
      fences.pole(add(p,0,-.033,0),add(p,0,.033,0),.058,0xccc6a9,.036,4);
      if(prev){
        fences.pole(add(prev,0,-.21,0),add(p,0,-.21,0),.04,umber,.034,4);
        line(post(prev),post(p),.054,'#3637345a');
        if(j%3!==1)fences.dash(add(prev,0,-.166,0),add(p,0,-.172,0),.018,snow,.013,snow,[0,1,.4]);
      }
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
  // Minute red hips and broken thistles give the leaning foreground
  // grasses a sharp edge against the large, unmarked banks.
  for(const [x,z,size] of [[-2.7,11,.58],[4.36,8,.46],[4.57,5,.39],[6,2.3,.57],[-7,-1,.58],[-12,-2,.53],[-4.7,-13,.37],[-2,-16,.53],[10.49,-13.1,.71],[13.7,-7,.41],[10.8,9,.76],[-14,13,.83],[-12.6,11.2,.39],[13,13,.37],[7.81,11.8,.34],[8,14.2,.48],[2.59,14.3,.53],[-2.4,2,.56],[2,.75,.32]]){
    for(let i=0;i<9;i++){
      const X=x+stroke(-1.15,.97),Z=z+stroke(-.4,.56),y=height(X,Z);
      const h=size*stroke(.52,1.22),s=stroke(-.63,.67),d=stroke(-.31,.41);
      const stem=t=>[X+t*s*h,y-.04+t*h+.15*h*sin(t*PI),Z+t*d*h];
      const reed=wash([0x56391e,0x604120,0x845d26,0x382c23]);
      fences.pole(stem(0),stem(.6),.012,reed,.007,3);
      fences.pole(stem(.6),stem(1),.007,reed,.004,3);
      for(let k=0;k<4;k++){
        const p=stem(.48+k*.115);
        fences.dash(p,add(p,(k%2?1:-1)*.142,h*.16,-.039),.006,reed,.003);
      }
      if(i%3===0)fences.oval(...stem(1),.022,.031,.023,0xa24220,4);
      smudge(X,Z,.25,.19,'#673e2057');
    }
  }
  fences.mesh(scene,'Clôtures');
  frostwork({scene,height,g,smudge,tempera});
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const plane=new T.PlaneGeometry(112,112,244,244);plane.rotateX(-PI*.5);
  const pos=plane.attributes.position;
  const slope=new T.BufferAttribute(new Float32Array(pos.count*3),3);
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),h=height(x,z,true);
    pos.setY(i,h-.008);
    const dx=height(x+.5,z)-height(x-.5,z),dz=height(x,z+.5)-height(x,z-.5);
    const lee=clamp(.65*dx-.14*dz+.1*smooth((hypot(x,z)-6)/11));
    const pool=clamp((height(x,z+1)+height(x,z-1)-2*h)*.37);
    const dim=.76*lee+.43*pool;
    slope.setXYZ(i,1-.67*dim,1-.43*dim,1-.31*dim);
  }
  plane.setAttribute('color',slope);
  scene.add(new T.Mesh(plane,new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,fog:false})));
  // The brazier and neighbours at the inn are warm counterpoints to the
  // copper-green pond. Their shadows and tracks belong to the snow texture.
  const fire=new Paint(),embers=new Paint();
  const hearth=[-6.09,height(-6.09,9.12)+.014,9.12];
  smudge(hearth[0],hearth[2],1.53,1.14,'#bb5a15bc');
  smudge(hearth[0],hearth[2],.93,.64,'#3e2d18fd');
  for(let i=0;i<50;i++){
    const a=cut(0,TAU),r=cut(.3,.91),x=hearth[0]+r*cos(a),z=hearth[2]+.82*r*sin(a);
    smudge(x,z,.1,.041,dye(['#422518cd','#aa521fbf','#663b1dbb']));
  }
  for(let i=0;i<8;i++){
    const z=(i%2?.13:-.13)+.032*i;
    people.pole(add(hearth,-.53,.042,z),add(hearth,.57,.047,.21-z),.059,0x542a17,.049,5);
  }
  for(let i=0;i<37;i++){
    const x=detail(-.47,.45),z=detail(-.21,.17),h=detail(.37,.95)-.49*abs(x);
    const y=height(hearth[0]+x,hearth[2]+z)-hearth[1];
    const tip=x+detail(-.29,.061),mid=.86*x+.14*tip+.058*sin(i);
    const flameTop=pigment([0xefa127,0xb9450c,0xffd054]);
    const axis=[sin(i),0,cos(i)],width=cut(.021,.097);
    // Each tongue tapers to a single bright hair. Use one continuous
    // pair of curved edges, so no triangle joints show in close-up.
    const tipAt=(u,d)=>{
      const off=width*d*(1-u)*(1+.24*sin(u*6.28));
      const X=x*(1-u)**2+2*u*(1-u)*mid+u*u*tip+.041*sin(u*7+i)*u;
      return [X+off*axis[0],y*(1-u)+u*h,z-.077*u+off*axis[2]];
    };
    const heat=[0x982e0c,0xdd610e,0xffab16,0xffeb81,0xffbf22,flameTop];
    for(let j=0;j<5;j++){
      const u=j/5,v=(j+1)/5;
      fire.quad(tipAt(u,-1),tipAt(u,1),tipAt(v,1),tipAt(v,-1),heat[j],heat[j+1]);
    }
    const glint=[x+.089,h*.31,z+.134];
    embers.dash([x,y,z+.132],glint,.049,0xb4370b,.02,0xfffa8c);
    embers.dash(glint,[x+.062,h*.72,z+.141],.02,0xfffa8c,.001,0xfbb02a);
    if(i%2===0){
      const spark=[tip-.17,h+.21,z-.11];
      embers.dash(spark,add(spark,-.015,.043,.018),.011,0xffce3b,.004,0xaa491a);
    }
  }
  const flame=fire.mesh(scene,'Le feu'),sparks=embers.mesh(scene,'Braises');
  flame.position.set(...hearth);sparks.position.set(...hearth);chimneys.push(add(hearth,0,.49,0));
  // Clusters rather than rows. The woman turns towards the smaller child,
  // the man on the shore points across the ice, hands warm over the fire.
  const villagers=[
    [-5.32,9.24,1.51,-1.47],[-6.74,9.71,1.13,.91],
    [-4.54,-12.16,1.49,1.29],[-3.87,-12.32,1.17,-1.69],
    [1.46,-14.5,1.54,2.34],[2.12,-14.8,1.41,3.54],[2.64,-14.34,1.11,4.14],
    [12,-11.6,1.05,3.04],[12.68,-11.9,1.52,3.87],[13.2,-11.8,1.12,-1.69],[9.2,-14.83,1.49,-2.34]
  ];
  villagers.forEach(([x,z,h,r],i)=>{
    const coat=[0x724028,0x553229,0x4c3726,0x282925,0x4c3522,0x845431,0x715242,0x614133,0x322c27,0x48322a,0x3c3934][i];
    villager(people,x,height(x,z),z,h,r,coat,i<2?'warm':'shore',i);
    footprint(x,z,h);smudge(x,z,.42,.3,'#211d19bf');smudge(x-.14,z+.08,.51,.144,'#766e5b7d',-.3);
  });
  const hunters=[[-2.91,6.6,0x56391f,.41],[-1.71,5.23,0x39291b,.19],[-4.23,7.44,0x483c2b,.58]];
  hunters.forEach(([x,z,c,a],i)=>{
    villager(people,x,height(x,z),z,1.76-i*.041,a,c,'hunt',i);
    hit(x,z,.38,.38);
    footprint(x,z,1.68);smudge(x,z,.63,.36,'#352f21c5');
  });
  for(let i=0;i<8;i++){
    const [u,v]=[[-5.37,5.51],[-3.97,5.81],[-2.86,5.03],[-5.04,7.23],[-3.62,6.42],[-1.95,6.98],[-4.47,8.69],[-2.63,9.33]][i];
    const x=u+rand(-.14,.11),z=v+rand(-.25,.25),y=height(x,z);
    const color=choose([0x382218,0x794221,0x25231e,0x6a462c,0x38261e]);
    const angle=.29+.49*sin(i*1.16),a=cos(angle),b=sin(angle),size=.89+.103*cos(i*4.12);
    const p=(u,v,w)=>[x+size*(u*a+w*b),y+size*v,z+size*(w*a-u*b)];
    cast(x,z,.83,.31,'#28281f71');smudge(x,z,.47,.23,'#38321fcb');
    people.oval(...p(0,.442,0),.32,.132,.136,color,7);
    people.pole(p(-.23,.431,0),p(.21,.471,0),.119,color,.147,7);
    const head=.56+.121*sin(i*1.93);
    people.pole(p(.23,.48,0),p(.41,head,0),.108,color,.081,6);
    people.oval(...p(.438,head,0),.103,.088,.096,color,6);
    people.pole(p(.43,head,0),p(.61,head-.063,0),.064,color,.039,5);
    people.oval(...p(.61,head-.063,0),.035,.029,.037,ink,4);
    if(i%3===0)people.pole(p(.279,.49,0),p(.368,head-.024,0),.096,0xdfd5c1,.091,6);
    // The dog's weight stays on the hill. Its tail responds to the
    // passing traveller as the dogs catch the scent one by one.
    const tail=new Paint();
    const tip=t=>[-size*.418*t,size*(-.21*sin(t*PI*.86)+.18*t*cos(i*2.7)),size*.16*t*t*sin(i*.88)];
    for(let k=0;k<5;k++)tail.pole(tip(k/5),tip((k+1)/5),.041-.006*k,color,.035-.006*k,4);
    const brush=tail.mesh(scene,'Svans');
    brush.position.set(...p(-.26,.483,0));brush.rotation.order='YXZ';
    layers.push((t,s)=>{
      const notice=1-smooth((hypot((s.x??32)-x,(s.z??32)-z)-1.4)/4);
      const wag=s.reduced?0:(.061+.41*notice)*(.54+.46*cos(2*t+i));
      brush.rotation.y=angle+wag*sin(t*(8+.61*i)+i);
      brush.rotation.z=-notice*.4+.25*wag*cos(t*(8+.61*i)+i);
    });
    if(i===2||i===5)people.pole(p(.254,.476,0),p(.312,head-.068,0),.12,0x762d1b,.113,6);
    for(const d of [-1,1]){
      people.oval(...p(.38,head-.04,d*.082),.058,.09,.04,ink,4);
      people.oval(...p(.491,head+.02,d*.078),.017,.014,.017,ink,4);
      people.oval(...p(.498,head+.023,d*.091),.006,.005,.006,0xd69f54,4);
      const ear=p(.376,head-.024,d*.119);
      people.tri(ear,p(.442,head+.045,d*.079),p(.353,head-.149,d*.097),mul(color,1.31),ink);
      people.tri(p(.416,head+.032,d*.097),p(.351,head-.068,d*.081),p(.386,head-.127,d*.121),ink);
      people.dash(p(-.239,.51,.092*d),p(.164,.56,.117*d),.008,mul(color,1.82),.019,color,[0,0,d]);
      for(const j of [-1,1]){
        const a=p(.216*d,.437,.093*j),b=p(.23*d-.069,.212,.096*j),c=p(.25*d+.103*j*d,.012,.089*j);
        c[1]=height(c[0],c[2])+.016;
        people.pole(a,b,.061,color,.033,4);people.pole(b,c,.033,color,.021,4);
        people.oval(...add(c,.025,0,-.017),.053,.029,.032,color,4);
      }
    }
  }
  // A child holds the rope of a little wooden sled on the bank.
  // Leave the runners and the gap under the slats visible against the snow.
  {
    const x=12.24,z=-10.89;
    const P=(u,v,w)=>[x+u,height(x+u,z+w)+v,z+w];
    for(const side of [-1,1]){
      const r=.18*side;
      people.pole(P(r,.04,.45),P(r,.04,-.41),.031,umber,.029,4);
      people.pole(P(r,.015,.45),P(r,.015,-.41),.013,0x6d7060,.014,4);
      people.pole(P(r,.04,-.41),P(r,.173,-.53),.032,umber,.028,5);
      people.pole(P(r,.173,-.53),P(r,.185,-.41),.026,umber,.023,4);
      for(const w of [-.29,.29])people.pole(P(r,.021,w),P(r,.19,w),.035,umber,.03,4);
      people.pole(P(r,.18,.29*side),P(-r,.18,.29*side),.027,umber,.027,4);
      people.pole(P(r,.177,-.49),P(0,.04,-.71),.012,straw,.009,3);
      smudge(x+r,z,.112,.54,'#2d2b218a');
    }
    for(let i=0;i<4;i++){
      const u=i*.11-.172;
      people.dash(P(u,.189,-.319),P(u,.19,.426),.05,i%2?0xa14825:0x894627,.05,0x6a2c15,[0,1,0]);
      for(const z of [-.29,.29])people.oval(...P(u,.197,z),.012,.006,.012,ink,4);
    }
    people.pole(P(0,.04,-.71),[12.121,height(12,-11.6)+.588,-11.499],.011,straw,.008,3);
    cast(x,z,.64,.46,'#352f21a1');
  }
  // Firelight touches the nearby faces and knuckles. The effect is
  // baked into the shared pigments, including the two nearest hounds.
  for(let j=0;j<people.v.length;j+=3){
    const x=people.v[j]-hearth[0],z=people.v[j+2]-hearth[2],y=people.v[j+1]-hearth[1]-.58;
    const q=clamp(1.13-.96*(x*x+y*y*.57+z*z));
    people.rgb[j]+=.38*q*q;
    people.rgb[j+1]+=.092*q*q;
    people.rgb[j+2]+=.012*q*q;
  }
  glaze(people.mesh(scene,'Les chasseurs'),tempera,2.4,1.07);
  // The eight shadows share a single pass. Their long axes remain
  // aligned with the winter light as the skaters turn on the pond.
  const shadows=new Paint();
  const skaters=[],marks=[];
  for(let i=0;i<8;i++){
    const track=new Paint();
    const u=i*.68,rx=2.15+i*.66,rz=1.28+i*.38,speed=(i%2===0?1:-1)*rand(.23,.41);
    const skating=a=>i===2?skatePoint(a):[4+rx*cos(a),.017,-7.5+rz*sin(a)];
    const marked=i===2;
    for(let j=0;j<90;j++){
      const a=j*TAU/90,b=(j+1)*TAU/90;
      track.dash(skating(a),skating(b),marked?.044:.018,marked?0xffeca9:0x9ba592,marked?.04:.014,marked?0xfff6df:0x9fa994,[0,1,0]);
    }
    marks.push(track.mesh(scene,'Les traces'));
    const p=new Paint();
    const coat=[0x503320,0x403128,0xac341a,0x333429,0x3b3426,0x574437,0x6b4032,0x272922][i];
    const size=[1.11,1.46,1.54,1.27,1.61,1.23,1.36,1.46][i];
    villager(p,0,0,0,size,0,coat,'ice',i);
    const m=glaze(p.mesh(scene,'Patineurs'),tempera,2.4,1.09);
    const start=shadows.v.length;
    const lean=i%2===0?1:-1;
    const mark=(x,z,u,v,w,r)=>shadows.dash([x,0,z],[u,0,v],w,0x263829,r,0x233326,[0,1,0]);
    mark(.269,0,.56,.052*lean,.112,.116);
    mark(.533,.048*lean,.686,.061*lean,.102,.136);
    mark(.673,.061*lean,.77,.081*lean,.113,.054);
    mark(.741,.081*lean,.872,.09*lean,.069,.083);
    mark(.856,.09*lean,.918,.11*lean,.088,.038);
    for(const side of [-1,1]){
      mark(.329,.071*side,.019,.106*side,.056,.028);
      mark(.64,.056*lean+.102*side,.561+.057*sin(i*3),.28*side,.048,.031);
    }
    const shadow=shadows.v.slice(start);
    skaters.push(t=>{
      const a=u+t*speed;
      m.position.set(...skating(a));
      m.rotation.y=Math.atan2(rx*sin(a)*speed,-rz*(marked?2*cos(2*a):cos(a))*speed);
      m.rotation.z=.051*sin(a*8)+Math.sign(speed)*.038;
      // Anchor the weight-bearing skate while the shoulders bank.
      m.position.y=.006+size*(.007+.079*lean*sin(m.rotation.z));
      for(let j=0;j<shadow.length;j+=3){
        const d=shadow[j]*size,w=shadow[j+2]*size;
        vertices.setXYZ((start+j)/3,m.position.x-d-.33*w,.005,m.position.z+.33*d-w);
      }
    });
  }
  const penumbra=shadows.mesh(scene,'Reflets des patineurs',{transparent:true,opacity:.48,depthWrite:false});
  const vertices=penumbra.geometry.attributes.position;
  penumbra.frustumCulled=false;
  // Magpies and soot-bright chimney smoke break up the silences of the sky.
  const birds=[];
  // A long tail, slotted primaries and white scapulars read against the
  // pale ridge even when the bird turns edge-on and the wing folds.
  {
    const pie=new T.Group(),body=new Paint(),wings=[];
    scene.add(pie);
    const black=0x100f10,blueBlack=0x1b201f;
    body.oval(0,0,-.08,.124,.119,.35,black,7);
    body.oval(0,.028,-.35,.099,.098,.13,black,6);
    body.pole([0,.034,-.43],[0,.01,-.59],.051,black,.002,5);
    for(let j=-2;j<=2;j++)body.dash([j*.031,.01,.126],[j*.058,.098,1.13-abs(j)*.103],.061,black,.025,blueBlack,[0,1,0]);
    body.mesh(pie,'Queue de pie');
    for(const side of [-1,1]){
      const wing=new Paint(),p=(a,b,c)=>[side*a,b,c];
      wing.quad(p(0,0,-.31),p(.44,.082,-.33),p(.53,.05,.05),p(0,0,.115),black);
      wing.tri(p(.06,-.01,-.19),p(.35,.03,-.21),p(.19,-.02,.04),0xd8d5be);
      for(let j=0;j<9;j++){
        const u=j/8;
        wing.dash(p(.37,.067,-.29+.321*u),p(.94-.41*u*u,.094+.03*u,-.2+.471*u),.084,black,.016,blueBlack,[0,1,0]);
      }
      wings.push(wing.mesh(pie,'Rémiges'));
    }
    birds.push(t=>{
      const a=.132*t-.32;
      pie.position.set(9.63-12*sin(a),12.43+.82*sin(2*a),-18+11*cos(a));
      pie.rotation.set(.08,PI*.5-a,-1.03+.28*sin(3*a));
      const beat=.49*sin(11*t)*max(0,sin(1.13*t))**4;
      wings[0].rotation.z=-beat;wings[1].rotation.z=beat;
    });
  }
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
  const [steam,smoke]=points(chimneys.length*11,2.27,0xd5c8ae,.21,'Fumée');
  const [flurry,flakes]=points(520,.097,0xfffcf4,.96,'Neige');
  const seeds=Array.from({length:flakes.count},()=>[rand(-20,17),rand(0,16),rand(-18,15)]);
  const trail=ringCourse(scene);
  const signs=villageSigns(scene,height,tempera),peopleAt=villageWalks(colliders);
  const playStock=stockGame(scene,height);
  const folk=winterFolk(scene,tempera,height),light=winterLight(scene,houses,height);
  const morning=dayState({minute:630});
  function tick(t,s={},cam){
    const w=s.winter?.played?s.winter:morning;
    folk(t,peopleAt(w),s.reduced);
    playStock(s.shot);signs(w,t);light(w.minute/60);

    blades.rotation.z=s.reduced?0:.192*t+.084*sin(.91*t);
    partHedges(cam,s);
    for(const paint of layers)paint(t,s,cam);
    trail(w,t);

    flame.scale.y=.98+.062*sin(9*t)+.104*cos(4.1*t);
    sparks.scale.y=.86+.18*cos(t*11);
    sparks.rotation.y=.27*sin(t*4.4);
    sparks.position.x=hearth[0]+sin(5.3*t)*.042;
    for(let i=0;i<birds.length;i++)birds[i](t);
    for(let i=0;i<skaters.length;i++){
      marks[i].visible=!!(s.awake||w.track===8);
      skaters[i](t);
    }
    vertices.needsUpdate=true;
    flurry.visible=!!(s.awake||w.track===8)&&!s.reduced;
    if(flurry.visible)for(let i=0;i<flakes.count;i++){
      const [x,y,z]=seeds[i];
      const drift=(a,b)=>a+38*Math.floor((b-a+19)/38);
      flakes.setXYZ(i,drift(x,s.x||0)+1.36*sin(t+i),(y+16-((.61+.139*(i%4))*t)%16)%16,drift(z,s.z||0)+.52*cos(1.7*t+i));
    }
    flakes.needsUpdate=flurry.visible;
    for(let i=0;i<smoke.count;i++){
      const p=chimneys[Math.floor(i/11)],u=(t*.159+i*.090909)%1;
      smoke.setXYZ(i,p[0]+u*u*3.93+.126*sin(u*13+t),p[1]+u*4.76+.15,p[2]+.32*cos(u*18+t));
    }
    smoke.needsUpdate=true;
  }
  tick(0);
  return {height,colliders,peopleAt,cameraObstacles:[...colliders,...outside],tick};
}
