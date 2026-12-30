import {drive,sleighTracks} from './sleighRide.js';
import {Paint,add,glaze,mul,sampler} from './monet.js';
import {villager} from './hunt.js';

const {sin,cos,PI,abs,hypot}=Math,turn=2*PI;
const nut=0x5e4129,coal=0x271e18,cream=0xfff3d9;

// Seen from the inn the two games on the ice are small groups of dark
// punctuation. Up close one can see the stone turn between the players.
export function lowlands({scene,height,g,smudge,road,hit,cottage,elm,tempera}){
  const [rand,pick]=sampler(11764);
  const wood=new Paint(),figures=new Paint(),iceY=height(5,-24.5);
  const line=(a,b,w,ink)=>{
    g.strokeStyle=ink;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();
  };
  const tracks=(x,z,h)=>{
    smudge(x-.38*h,z+.14*h,.64*h,.21*h,'#19251bc3',-.321);
    smudge(x,z,.26*h,.11*h,'#161c18b3');
  };
  g.save();
  // Broad sleigh tracks just behind the second bank, then separate footpaths
  // leading over the brook, to the church and past the yard at the east.
  road(t=>[-37+63*t,-24-5.67*sin(t*4.8+.41)-1.12*cos(t*18)],.52);
  road(t=>[-15+40*t,-34+3.33*sin(t*3.1)+.46*cos(15*t)],.42);
  road(t=>[23+1.98*sin(11*t)-7*t,-2-t*31],.43);
  road(t=>[-9-2.27*sin(PI*t),-16-t*15],.39);
  road(t=>[-35+25*t,-17.2-2*sin(t*6.2)-1.55*t],.36);

  // The gutter of the stream widens into a green sheet. Dark glazes are
  // deepest under the near snow shelf. The pale top edge catches the light.
  const stream=x=>-24.5+.69*sin((x+7)*.53)+.151*(x+7);
  for(let i=0;i<284;i++){
    const x=-42+i*.14,z=stream(x),w=.87+.19*cos(x*2.7)+.09*sin(x*3.2);
    smudge(x,z,.91,w*1.52,'#41544388');
    line([x,z],[x+.16,stream(x+.16)],1.53*w,'#586b5b');
    for(const s of [-1,1]){
      const a=z+s*.68*w;
      line([x,a],[x+.22,a-.03],.15,s>0?'#384d39':'#e0d9c0');
      if(i%5===0)smudge(x,a+.11,.66,.29,'#77604089');
    }
    line([x,z],[x+rand(.11,1.3),z-.041],rand(.017,.062),'#bccab260');
  }
  const bank=(a,b=0)=>{
    const r=1+.016*cos(a*14)+.008*sin(a*37)+.005*cos(a*53)+b;
    return [5+11.6*r*cos(a),-24.5+4.7*r*sin(a)];
  };
  for(let i=0;i<230;i++){
    const [x,z]=bank(i*turn/230);
    smudge(x,z,rand(.3,1.35),rand(.29,.92),'#8679544d');
  }
  g.save();g.beginPath();
  for(let i=0;i<=440;i++)g.lineTo(...bank(i*turn/440));
  g.closePath();g.clip();
  const ice=g.createLinearGradient(-7,-27,15,-21);
  for(const [a,c] of [[0,'#708072'],[.23,'#5e725f'],[.56,'#42584d'],[.83,'#596f5a'],[1,'#819079']])ice.addColorStop(a,c);
  g.fillStyle=ice;g.fillRect(-8,-31,26,13);
  for(let i=0;i<200;i++)smudge(...bank(i*turn/200),1.77,.67,'#091f203d');
  for(let i=0;i<1900;i++){
    const x=rand(-7,17),z=rand(-29.5,-19.5),l=rand(.18,1.72);
    if(i%4===0)smudge(x,z,1.78,.41,pick(['#2f453026','#fff9db1c','#5169572d']));
    line([x,z],[x+l,z+rand(-.05,.05)],rand(.012,.097),pick(['#263e373c','#9b9f752a','#baba9b33','#8a987e47']));
  }
  for(let i=0;i<65;i++){
    const a=rand(0,turn),x=rand(-6,16),z=rand(-29,-20),r=rand(.31,3);
    for(const delta of [0,.071]){
      g.beginPath();g.ellipse(x,z,r+delta,r*.55+delta,.32*cos(i),a,a+rand(1.63,3.98));
      g.lineWidth=.024;g.strokeStyle=i%3?'#ece7c34a':'#192e265c';g.stroke();
    }
  }
  g.restore();
  for(let i=0;i<360;i++){
    const a=i*turn/360,[x,z]=bank(a);
    if(abs(z-stream(x))<.74&&x<0)continue;
    line([x,z],bank(a+.023),rand(.04,.15),'#223327ac');
    line(bank(a,.022),bank(a+rand(.01,.027),.018),rand(.04,.15),'#fffce7dd');
    if(i%13!==0)continue;
    const [u,v]=bank(a,.064),y=height(u,v);
    smudge(u,v,.34,.19,'#2c302bcc');
    for(let j=0;j<12;j++){
      const X=u+rand(-.26,.26);
      wood.dash([X,y-.195,v],[X+rand(-.24,.15),y+rand(.12,.48),v+.1],.022,nut,.004,0x936a3e);
    }
  }
  // An old plank crossing follows the actual snow level. The exposed
  // ends, nail heads and the hand rail cast separate strokes on the ice.
  const bridge=(u,t,v=0)=>[-11.26+u,height(-11.26+u,stream(-11.26)+t)+v,stream(-11.26)+t];
  for(const s of [-1,1]){
    const [x,,z]=bridge(s*.86,-.08);
    hit(x,z,.11,3.04,{x,z,w:.11,d:3.04,cameraHeight:1});
  }
  for(let i=0;i<19;i++){
    const z=-1.52+i*.16;
    const P=(u,v,lift=0)=>bridge(u,z+v,.037+lift);
    const w=rand(.89,.99);
    // The stream crosses a cambered road. Subdivide across the board so
    // that the crown of the road cannot punch through its centre.
    for(let n=-4;n<4;n++){
      const u=n*w/4,v=(n+1)*w/4;
      wood.quad(P(u,0),P(v,0),P(v,.162),P(u,.162),i%3?nut:coal,0x977150);
      if(n<-2||n===3)wood.quad(P(u,.012,.007),P(v,.012,.007),P(v,.146,.007),P(u,.146,.007),cream,0xeeddb7);
    }
    for(const s of [-1,1]){
      const p=bridge(s*.825,z+.069,.065);
      wood.oval(...p,.026,.008,.023,coal,4);
      if(i%6)continue;
      const foot=bridge(.86*s,z,-.11),top=bridge(.86*s,z,.89);
      wood.pole(foot,top,.062,nut,.052,5);
      wood.oval(...top,.065,.037,.07,cream,5);
      if(i<18){
        const left=bridge(s*.86,z,.71),right=bridge(s*.86,z+.96,.71);
        wood.pole(left,right,.039,coal,.041,4);
        wood.pole(add(left,0,.043,0),add(right,0,.043,0),.02,cream,.012,4);
      }
    }
  }
  // The mare and the family cart are an ochre accent opposite the spire.
  const journey=sleigh(scene,wood,height,hit,smudge,line,tempera);
  const village=[
    [12,-33.5,4.27,5.1,3.15,-.12,true],[5.3,-35,3.34,4.4,2.77,.24],
    [-1.4,-34.5,4.7,4.3,2.52,-.39],[20.7,-34.9,4.55,4.3,2.6,.19],
    [-19.94,-33.74,4.57,4.34,3.14,-.27],[-23.94,-19.5,4.18,4,2.25,.17],
    [-31.2,-23.7,4.17,4.4,3.25,.41],[29.5,-29.4,4.1,5,3.24,-.31],
    [28.2,-14.2,5.13,4.11,3.56,-.52],[30.8,-6.12,3.31,4.05,2.52,.17]
  ];
  for(const [x,z,w,d,h,a,tower] of village){
    cottage(x,z,w,d,h,a,true,tower);
    const y=height(x,z)-.06;
    const F=(u,v,t=.11)=>[x+cos(a)*u+sin(a)*(d/2+t),y+v,z+cos(a)*(d/2+t)-sin(a)*u];
    const q=.084*w;
    // Vary every entrance. Door hinges, a transom, a pale step and
    // shutters pulled part way across a few of the windows.
    for(let i=0;i<8;i++){
      const u=q*(i/4-1),v=u+.246*q;
      const c=pick([0x4a2d1f,0x63442c,0x39211c,0x563325]);
      wood.quad(F(u,-.52),F(v,-.52),F(v,h*.633),F(u,h*.633),coal,c);
    }
    for(const v of [.076,.534,.633,.674]){
      wood.pole(F(-q,v*h,.134),F(q,v*h,.134),v===.633?.046:.022,coal,.022,4);
    }
    wood.oval(...F(q*.58,h*.312,.143),.039,.044,.023,0xb28445,5);
    wood.pole(F(-q-.066,.059,.166),F(q+.066,.059,.166),.104,cream,.096,4);
    for(const s of [-1,1]){
      if(rand(0,1)<.25||tower)continue;
      const u=s*.358*w,v=u+s*.115*w;
      const stain=pick([0x61442d,0x71351e,0x43332a,0x554435]),k=rand(.14,.41);
      wood.quad(F(u,.68),F(v,.68,k),F(v,h*.71,k),F(u,h*.71),mul(stain,.46),stain);
      for(const y of [.76,h*.67])wood.pole(F(u,y,.123),F(v,y,k+.017),.026,coal,.016,4);
    }
    if(tower){
      // Broken courses of masonry on the red belfry. Each successive
      // course follows the slight taper of the existing tower.
      const base=F(-w/2,0,-.345*d);
      for(let j=0;j<4;j++){
        const face=(k,v)=>{
          const a=j*PI/2,r=1.56-.33*(v+1.18)/10.2+.013;
          return add(base,r*(cos(a)*(1-k)-sin(a)*k),v,r*(sin(a)*(1-k)+cos(a)*k));
        };
        for(let l=0;l<14;l++){
          const v=1.12+l*.338;
          for(let m=0;m<3;m++){
            const u=rand(.03,.81);
            wood.dash(face(u,v),face(u+.16,v),.018,0x523523,.006,nut,[cos(j*PI/2+.78),0,sin(j*PI/2+.78)]);
          }
        }
        for(const v of [.52,4.24,5.63]){
          wood.pole(face(0,v),face(1,v),.052,nut,.052,4);
          wood.pole(face(0,v+.049),face(1,v+.049),.024,cream,.014,4);
        }
      }
      for(const s of [-1,1]){
        wood.pole(F(s*q,-.66,.224),F(s*q,h*.67,.224),.081,0x8c7661,.078,6);
      }
      // The ochre stone porch, a pair of flanking lances and quatrefoil.
      for(let j=0;j<20;j++){
        const stone=(i,r)=>F(r*cos(i*PI/20),h*.67+r*sin(i*PI/20),.235);
        wood.quad(stone(j,q-.062),stone(j,q+.071),stone(j+1,q+.071),stone(j+1,q-.062),
           j%2?0xab7955:0x9b694c,0xd1b793);
      }
      for(const s of [-1,1]){
        const u=.29*w*s,top=F(u,h*.806);
        wood.tri(F(u-.27,h*.67),F(u+.27,h*.67),top,coal);
        for(const v of [-.11,.11]){
          wood.pole(F(u+v,.71,.13),F(u+v,h*.721,.13),.022,0xd3a66d,.017,4);
        }
      }
      const centre=h+.73;
      wood.oval(...F(0,centre,.13),.396,.386,.034,coal,12);
      for(let j=0;j<4;j++)wood.oval(...F(.193*cos(j*PI/2),centre+.193*sin(j*PI/2),.162),.121,.121,.023,0xe9b665,9);
      wood.oval(...F(0,centre,.182),.091,.091,.022,0xffd692);
    }
  }
  hit(9.8,-33,2.75,2.75);
  for(let j=0;j<15;j++){
    const x=-37+5.27*j,z=rand(-48,-41);
    cottage(x,z,rand(2,3.6),rand(2.4,4.4),rand(1.7,2.74),rand(-.51,.59));
  }
  for(const [x,z,h] of [[-32,-32,7.3],[-17.13,-26.3,5.3],[-16.11,-21.71,6.41],[-8,-31,7.7],[.91,-30.8,4.97],[16.4,-34,5.43],[24.6,-21,6.4],[32.6,-19.76,8.94],[23.43,-8.7,7.39]]){
    elm(x,z,h,h*.027,true);
  }
  for(let j=0;j<44;j++){
    const x=rand(-39,39),z=rand(-46,-39.6);
    elm(x,z,rand(2.4,5.4),rand(.075,.17),false);
  }
  // A low line of pollards follows the stream. Broken trunks are frayed
  // into bundles of willow switches, opened like a fan at the crown.
  for(let i=0;i<18;i++){
    const x=-37+i*1.32,z=stream(x)-(x>-17?2.54:1.4)+rand(-.44,.13),y=height(x,z);
    const top=[x+.14,y+rand(.68,1.71),z+.04];
    wood.pole([x,y-.31,z],top,.163,coal,.084,6);
    smudge(x,z,.96,.46,'#523d2fa0');
    hit(x,z,.22,.22);
    for(let j=0;j<13;j++){
      const q=add(top,rand(-.46,.46),rand(.26,.64),rand(-.37,.35));
      wood.pole(top,q,.024,nut,.016,3);
      wood.dash(q,add(q,rand(-.36,.34),rand(.72,1.39),rand(-.31,.27)),.018,coal,.003);
    }
  }
  for(const [x,z,h,a,c,i] of [[4.5,-30.56,1.47,3.32,0x372a21,6],[5.3,-30.57,.98,2.54,0x88341e,7],[-13.37,-20.4,1.6,2.7,0x432d24,1],[22.64,-20.86,1.67,-1.47,0x463323,4],[-26,-24,1.46,2.2,0x624731,9]]){
    villager(figures,x,height(x,z),z,h,a,c,'shore',i);
    tracks(x,z,h);
  }
  const move=iceStock(scene,figures,tempera,iceY,tracks);
  g.restore();
  glaze(wood.mesh(scene,'The bridge by the stream'),tempera,3.55,1.13);
  glaze(figures.mesh(scene,'On the way to the church village'),tempera,1.74,1.12);
  return (t,s)=>{move(t,s.winter?.field,s.shot);journey(t,s.winter,s.reduced)};
}

// Keep only the hitching rail in the landscape. The mare, carriage,
// reins and shafts use independent coordinates as the team turns.
function sleigh(scene,wood,height,hit,smudge,line,tempera){
  const [rand]=sampler(4022);
  const x=19.25,z=-23.75,y=height(x,z);
  for(const s of [-1,1]){
    const a=x+s*.873;
    wood.pole([a,y-.12,z],[a,y+1.12,z],.085,nut,.073);
    wood.oval(a,y+1.13,z,.096,.043,.082,cream);
    smudge(a,z,.36,.25,'#4e392db3');
  }
  for(const d of [-.128,.128]){
    wood.pole([x-1.09,y+.933,z+d],[x+1.09,y+.933,z+d],.07,nut);
    wood.pole([x-1.09,y+.987,z+d],[x+1.09,y+.987,z+d],.032,cream,.027);
  }
  // The axe waiting by the beam marks the two choices at an empty stop.
  const axe=[x-.87,y+.745,z+.12];
  wood.pole([x-1.23,y+.063,z+.18],axe,.024,0x964f24,.034);
  wood.quad(add(axe,-.173,-.033,0),add(axe,-.095,.139,0),add(axe,.103,.071,0),add(axe,.073,-.03,0),0x241e1a,0x695a4c);
  wood.pole(add(axe,-.173,-.033,0),add(axe,-.095,.139,0),.014,0xc3b794,.01,4);
  hit(x,z,2.1,.36);
  sleighTracks(line);
  const mare=new Paint(),cart=new Paint(),leather=new Paint(),legs=[];
  let p=mare;
  const P=(u,v,w=0)=>[u,v,w],leg=(u,v,w,s)=>P(u,v,s*w);
  const rod=(a,b,r,c,e=r,n=6)=>p.pole(a,b,r,c,e,n);
  const oval=(u,v,w,a,b,d,c,n=8)=>p.oval(...P(u,v,w),a,b,d,c,n);
  const hide=0x9a5528,umber=0x532c1a,strap=0x352014,felt=0x874125,gold=0xd59832;
  // Broad barrel, narrowing flanks and mane.
  oval(.01,1.14,0,.848,.411,.327,hide,14);
  oval(.64,1.18,0,.35,.384,.337,0x874221,10);
  oval(-.57,1.22,0,.32,.412,.312,hide,10);
  rod(P(-.53,1.21),P(-.995,1.85),.32,hide,.196,12);
  oval(-1.06,1.79,0,.228,.201,.18,0x935027);
  rod(P(-1.08,1.83),P(-1.39,1.39),.17,0x924e27,.124,10);
  oval(-1.39,1.396,0,.139,.108,.13,0x39211a);
  rod(P(-1.212,1.902),P(-1.494,1.49),.034,0xe2bd7a,.017);
  for(let j=0;j<21;j++){
    const t=j/21,u=-1.05+t*.72,v=2.01-.44*t;
    const crest=P(u,v),lock=P(u+.03,v-.184-rand(0,.17),-.191-t*.037);
    rod(crest,lock,.036,coal,.007,4);
    rod(crest,P(u+.108,v-.081),.042,strap,.041,4);
  }
  for(let j=0;j<11;j++){
    const a=rand(-.095,.095),len=rand(.54,.91),hook=P(1.09,1.17,a);
    rod(P(.836,1.39),hook,.055,strap,.047,4);
    rod(hook,P(1.061+.4*a,1.17-len,a+.08),.047,coal,.009,4);
  }
  for(const s of [-1,1]){
    rod(P(-1.014,1.91,.094*s),P(-1.041,2.13,.14*s),.053,strap,.008,5);
    oval(-1.19,1.804,.149*s,.049,.044,.018,coal);
    oval(-1.206,1.819,.166*s,.013,.012,.008,cream,5);
    oval(-1.46,1.415,.093*s,.021,.013,.019,coal,5);
    for(let i=0;i<5;i++){
      const u=-1.227+.018*i;
      rod(P(u,1.827,.164*s),P(u-.02,1.871,.189*s),.007,coal,.002,3);
    }
    // A rough winter coat and a short fringe of faded red braid.
    for(let i=0;i<13;i++){
      const u=-.36+i*.061,v=1.19+.078*sin(14*i);
      const side=s*(.329*Math.sqrt(1-(u/.848)**2-((v-1.14)/.411)**2));
      rod(P(u,v,side),P(u+.057,v-.023,side-.003*s),.009,i%3?0x9d5425:0xb26b34,.002,3);
    }
    for(const rear of [false,true]){
      const start=p.v.length;
      const root=rear?.635:-.576,base=P(root,1.08,.18*s);
      const thigh=P(root-.142+(rear?0:.166),.824,.198*s);
      const knee=P(root+(rear?.223:-.04)+s*.103,.503,.202*s);
      const hoofX=root+(rear?-.12:.035)+s*(rear?-.168:.203);
      const raised=!rear&&s<0?.125:0;
      const ankle=leg(hoofX+.064,.181+raised,.215,s),hoof=leg(hoofX,.061+raised,.219,s);
      rod(base,thigh,.161,hide,.121,9);
      rod(thigh,knee,.114,umber,.066);p.oval(...knee,.071,.082,.062,umber);
      rod(knee,ankle,.058,strap,.044);
      rod(ankle,hoof,.057,s===1?0xc68a47:umber,.066);
      p.oval(...hoof,.109,.066,.074,coal);
      legs.push({start,end:p.v.length,rear,s,hoof,raised});
    }
    const under=P(-.75,1.125,.293*s),cap=P(-.513,1.632,.157*s);
    rod(under,cap,.069,strap,.077);rod(cap,P(-.52,1.702),.069,strap,.063);
    rod(P(-.57,1.558,.241*s),P(-.61,1.536,.232*s),.046,gold);
    oval(-.72,1.196,.341*s,.053,.058,.024,gold);
    for(let i=0;i<5;i++){
      const u=-.759+.016*i;
      rod(P(u,1.165,.343*s),P(u-.014,1.017+.034*sin(1.62*i),.374*s),.013,i%2?0xa22213:0xc34a20,.009,3);
    }
    const bit=P(-1.303,1.483,.153*s);
    rod(P(-1.006,1.934,.132*s),bit,.018,coal);
    rod(bit,P(-1.387,1.589,.095*s),.022,strap);
    rod(bit,P(-1.387,1.611),.017,strap);
    p.oval(...bit,.038,.038,.025,gold,5);
    // Leather reins sag in a shallow arc towards the driver.
    p=leather;
    const rein=u=>P(-1.31+3.46*u,1.48-.35*sin(PI*u)-u*.269,(.155+.28*sin(PI*u))*s);
    for(let i=0;i<18;i++)rod(rein(i/18),rein((i+1)/18),.011,coal,.011,4);
    // Shafts, braces and runners follow the snow rather than a flat plane.
    const runner=(u,h=0)=>leg(u,.062+h,.437,s);
    const rail=(u,v)=>P(u,v,.452*s);
    rod(rail(1.96,.572),P(-.731,1.175,.339*s),.048,nut,.03,5);
    p=cart;
    const front=runner(1.54,.34),low=runner(1.78,.083);
    rod(front,low,.043,coal,.066);rod(low,runner(2),.064,coal);
    rod(rail(1.84,.438),rail(4.01,.438),.06,nut);
    for(let i=0;i<13;i++){
      const u=2+i*.166;
      rod(runner(u),runner(u+.17),.062,coal,.06,4);
      if(i%5===0)rod(runner(u),rail(u-.049,.878),.049,strap,.036);
    }
    for(let j=0;j<3;j++){
      const h=.489+j*.126;
      p.quad(rail(2,h),rail(3.92,h),rail(3.92,h+.109),rail(2,h+.109),j%2?nut:felt,0xa26b39);
      for(const u of [2.12,3.83])oval(u,h+.047,.457*s,.018,.017,.024,coal,4);
    }
    p=mare;
  }
  p=cart;
  p.quad(P(1.86,.467,-.46),P(4,.467,-.46),P(4,.467,.46),P(1.86,.467,.46),nut,0x815432);
  for(let j=0;j<17;j++){
    const h=.583+.145*Math.floor(j/5),w=.155*(j%5-2),u=rand(3.92,4.27);
    rod(P(2.56,h,w),P(u,h-.05,w),.077,strap,.075,6);
    rod(P(u,h-.05,w),P(u+.013,h-.05,w),.073,0xc1894e,.004,6);
    if(j>=12)rod(P(2.59,h+.038,w),P(u-.15,h+.01,w),.031,cream,.014,4);
  }
  villager(cart,2.26,.461,0,1.32,-PI/2,0x713322,'shore',1);
  const horse=glaze(mare.mesh(scene,'The mare'),tempera,1.74,1.12);
  const sled=glaze(cart.mesh(scene,'The sledge by the stream'),tempera,2.23,1.13);
  sled.geometry.translate(-3,0,0);
  const tack=leather.mesh(scene,'The reins');
  const frost=new Paint();
  for(let i=0;i<13;i++)frost.oval(rand(-.19,.13),rand(-.089,.084),rand(-.116,.124),rand(.065,.17),.085,.106,cream,5);
  const breath=frost.mesh(horse,'In the winter cold',{transparent:true,depthWrite:false,opacity:0});
  return drive(scene,height,horse,sled,tack,legs,breath);
}

// Iron-handled ice stocks. A slowing throw nudges the other side's stock
// along the contact normal. The reply returns it after the interval.
function iceStock(scene,figures,tempera,y,tracks){
  for(const [x,z,r,a,c,i] of [[.24,-24.39,1.53,1.5,0x55321f,4],[.29,-23.64,1.28,1.91,0x2e362d,6],
    [9.69,-24.64,1.54,-1.2,0x472d21,8],[9.54,-25.38,1.32,-2.16,0x792618,1],
    [10.23,-24.37,1.05,-1.38,0x4e4130,7],[-2.8,-25.91,1.58,2.4,0x523325,10]]){
    villager(figures,x,y+.012,z,r,a,c,'shore',i);
    tracks(x,z,r);
  }
  function stock(c){
    const p=new Paint();
    p.oval(0,.064,0,.169,.049,.169,coal);
    p.oval(0,.1,0,.155,.056,.155,c);
    p.pole([0,.126,0],[0,.267,0],.024,nut,.041,6);
    p.oval(0,.273,0,.044,.023,.044,0xb88b4a,6);
    p.dash([.079,.004,-.027],[-.329,.004,.105],.141,0x293628,.068,0x344537,[0,1,0]);
    return p.mesh(scene,'Ice stock');
  }
  const left=stock(0xb84821),right=stock(0xcb9e51);
  const skating=[];
  for(const [i,rx,rz,r,speed,c] of [[1,9.43,3.56,1.55,.27,0x4c3529],[4,8.48,2.67,1.26,.251,0x35281d],[7,10.43,3.89,1.44,.27,0x8c4122]]){
    const p=new Paint();
    villager(p,0,0,0,r,0,c,'ice',i);
    const m=glaze(p.mesh(scene,'Along the pilgrim road'),tempera,2.16,1.12);
    const shadow=new Paint();
    shadow.dash([0,.003,0],[-r*.58,.003,r*.18],.099,0x344a3c,.167,0x2a3e34,[0,1,0]);
    shadow.dash([-r*.55,.003,r*.16],[-r*.77,.003,r*.249],.181,0x2a3e34,.05,0x233d30,[0,1,0]);
    const wash=shadow.mesh(scene,'The ice’s reflection',{transparent:true,opacity:.72,depthWrite:false});
    skating.push(t=>{
      const a=i*.89+t*speed;
      m.position.set(5+rx*cos(a),y+.014,-24.5+rz*sin(a));
      m.rotation.y=Math.atan2(rx*sin(a),-rz*cos(a));
      m.rotation.z=.034*sin(8*a);
      wash.position.copy(m.position);
    });
  }
  return (time,field,shot)=>{
    left.visible=right.visible=!shot;
    const a=time%10;
    const glide=(u,k)=>{u=Math.min(1,Math.max(0,u));return u*(1+k*(1-u))};
    // Exchange momentum as the stocks meet. The second runs out
    // gently and is then returned by the players at that end.
    const lo=glide(a/1.6,.15)-glide((a-6.6)/2.14,1);
    const hi=glide((a-1.6)/2.14,1)-glide((a-5)/1.6,.15);
    const offset=field?field==='gold'?-.41:.41:0;
    left.position.set(2.04+2.77*lo+offset,y+.011,-25.97);
    right.position.set(5.14+2.82*hi+offset,y+.011,-25.97);
    for(const move of skating)move(time);
  };
}
