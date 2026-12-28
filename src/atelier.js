import * as T from 'three';
import {glaziersLight} from './verriere.js';
import {Paint,sampler,groundCanvas,tint,mul} from './pigment.js';
import {breeze} from './breeze.js';
const {sin,cos,PI,abs}=Math,tau=PI*2;

// Two pressures of a flat brush. Draw a half-dry tail and a glint of
// sky on the thick side of each stroke, in the coordinates of the wood.
export function oilGround(){
  const [rand,pick]=sampler(660);
  return groundCanvas(512,g=>{
    g.fillStyle='#eee6dd';g.fillRect(0,0,512,512);g.lineCap='round';
    const light=['#fffadc','#ffdfb6','#f3d9db','#fffae5','#c6d5f4','#c6eae9','#ebd9ed','#9eb5cf'];
    for(let i=0;i<2260;i++){
      const x=rand(-23,534),y=rand(-24,536),w=rand(1.7,10);
      const a=i%4?.17+.51*sin(x*.034+.73*cos(y*.027))+.25*sin(y*.03):1.24;
      const l=rand(9,41),u=cos(a),v=sin(a),bow=rand(-.15,.12)*l;
      function hair(b,q,f,c){
        const X=x-v*b*w,Y=y+u*b*w,d=l*f;
        g.beginPath();g.strokeStyle=c;g.lineWidth=q*w;
        g.moveTo(X,Y);g.quadraticCurveTo(X+u*d*.52-v*bow,Y+v*d*.52+u*bow,X+u*d,Y+v*d);g.stroke();
      }
      hair(.21,1.05,1,'#71689c6d');hair(0,1,.97,pick(light));
      hair(-.29,.125,rand(.39,1.25),'#ffffeeeb');hair(.18,.086,rand(.31,.91),'#827f9e80');
    }
    g.fillStyle='#fff5e63c';g.fillRect(0,0,512,512);
  });
}

// An impression of the Clos, visible in the glass. The sky and the roses
// slide with the eye across individual pieces of slightly uneven glass.
function reflectedGarden(){
  const [r,pick]=sampler(471);
  return groundCanvas(512,g=>{
    g.fillStyle='#94aed0';g.fillRect(0,0,512,512);g.lineCap='round';
    const leaves=['#4f7070','#43764e','#779146','#adbd65','#bfd181','#3c7360','#4d4a84'];
    const flowers=['#f18dae','#f1c766','#d17997','#9c82c6','#ffe8cb','#966294'];
    for(let i=0;i<7000;i++){
      const x=r(-16,526),y=r(-19,528);
      const sky=y<122+107*sin(x*.022)+31*sin(x*.062+.9);
      const bloom=y>323+36*sin(.076*x)&&i%3;
      const c=sky?pick(['#b2d8ea','#ffe7b5','#ffd5cf','#e0eae4','#a4a8cc']):pick(bloom?flowers:leaves);
      const dx=sky?r(3,37):r(-9,6),dy=sky?r(-4,3):r(3,bloom?13:46);
      g.beginPath();g.lineWidth=r(.8,8.2);g.strokeStyle=c;
      g.moveTo(x,y);g.quadraticCurveTo(x+dx*.38+3,y+dy*.61,x+dx,y+dy);g.stroke();
    }
  });
}
export function veranda(house,bays,doors,box,p){
  const [r,pick]=sampler(9721),pv=new Paint(),uv=[],sun=new Paint();
  const pine=0x284651,green=0x42735c,edge=0x93af82;
  function pane(x,y,w,h,top){
    const c=pick([0xe3e4ff,0xd5d9f9,0xc0cef3,0xfffcf4]),u=x/8+r(-.008,.008),v=y/7+r(-.012,.012);
    const k=top?.14:.03;
    pv.quad([x,y,.013],[x+w,y,.013],[x+w,y+h,.013],[x,y+h,.013],mul(c,.71),c);
    uv.push(u,v-k,u+w/8,v-k,u+w/8,v+h/7-k,u,v+h/7-k);
  }
  for(const x of bays)for(const upper of [false,true]){
    const door=!upper&&doors.includes(x),y=door?.86:upper?4.6:1.47;
    const w=door?1.58:1.25,h=(upper?6.48:3.52)-y,n=door?4:3;
    for(const d of [-1,1]){
      box(x+d*w*.5,y,.074,.073,h,.092,green);
      box(x+d*(w*.5+.057),y,.055,.049,h,.071,0xffddaa);
      for(let j=door?1:0;j<n;j++)
        pane(x+d*w*.25-w*.25+.018,y+j*h/n+.018,w*.5-.036,h/n-.036,upper);
      if(door){
        const xx=x+d*.113;
        box(xx,1.738,.09,.062,.243,.054,0x956331);
        p.oval(xx,1.784,.107,.011,.021,.013,pine);
        p.oval(xx-.014,1.893,.149,.019,.016,.009,0xfff2ae);
        for(const a of [-1,1])box(x+d*.396+a*.256,1.029,.11,.015,.39,.01,edge);
      }
    }
    for(let j=0;j<=n;j++){
      const Y=y+j*h/n;
      box(x,Y-.028,.045,w,.055,.065,pine);
      box(x,Y+.006,.052,w,.012,.02,edge);
    }
    // A hot edge on limewash, a violet return in the thickness of the jamb.
    box(x-w*.5-.119,y-.02,.088,.054,h+.14,.12,0xffdaa1);
    box(x+w*.5+.106,y-.02,.083,.045,h+.14,.1,0xc99284);
    if(door)box(x,y+.637,.09,w,.079,.094,green);
  }
  for(const x of [-15.36,-12.86])for(let i=-1;i<=1;i++)for(let j=0;j<8;j++){
    pane(x+i*.7-.326,1+j*.684,.652,.638,j>3);
  }
  const map=reflectedGarden(),windows=pv.mesh(house,'Reflets du Clos',{map,transparent:true,opacity:.36,depthWrite:false});
  windows.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  windows.renderOrder=1;
  const lightInGlass=glaziersLight(house,windows);

  // Slivers of moving sunlight dancing across the plaster and stairs.
  const cream=[0xffdca0,0xffefb5,0xf6d8cf,0xffe6bc,0xc9d2fb];
  for(let i=0;i<245;i++){
    const x=r(-16.8,16.7),y=r(1.1,6.86);
    if(y>4.5&&i%3)continue;
    for(let j=0;j<9;j++){
      const u=x+r(-.22,.19),v=y+r(-.28,.21);
      const z=abs(u%3.08)>.94?.026:.019;
      sun.dash([u,v,z],[u+r(.034,.18),v+r(.005,.089),z],r(.01,.048),pick(cream),.011,0xf6d6c7);
    }
  }
  for(const x of doors)for(let j=0;j<6;j++){
    const y=.149*(j+1)+.006,z=3.12-.22*j;
    for(let i=0;i<24;i++){
      const u=x+r(-1.14,.86),v=z-r(.015,.156);
      sun.dash([u,y,v],[u+r(.044,.27),y,v-.042],r(.008,.045),pick(cream),.012,0xf9dda8,[0,1,0]);
    }
  }
  // Flecks of sun cross the edge of the little painting, then fall
  // across the linen and brass ferrules. The canopy makes them flicker.
  for(let i=0;i<148;i++){
    const x=r(-15.88,-12.84),z=r(.62,1.52);
    sun.dash([x,2.022,z],[x+r(.014,.092),2.022,z-.025],r(.008,.028),
      pick(cream),.004,0xffdcb3,[0,1,0]);
    if(i%4===0){
      const a=r(-15.7,-14.41),b=3.09+.091*cos(a*7)+r(-.047,.048);
      sun.dash([a,b,1.018],[a+r(.018,.087),b+.012,1.018],r(.003,.017),pick(cream),.004,0xffdd9f);
    }
  }
  const glints=sun.mesh(house,'Lumière de la tonnelle',{transparent:true,opacity:.21,depthWrite:false});
  glints.renderOrder=2;
  return (t,cam,light)=>{
    const x=cam?.position.x||0,z=cam?.position.z||0,y=cam?.position.y||2;
    const gust=breeze(-8,-68,t);
    const mist=light?.x||0,noon=light?.y||0,dusk=light?.z||0;
    lightInGlass(cam,mist,noon,dusk,gust);
    windows.material.color.setRGB(1+.64*dusk+.13*noon,1+.11*mist-.09*dusk,1+.28*mist-.38*dusk);
    glints.material.color.setRGB(1+.25*noon+.43*dusk,1-.18*dusk,.96-.5*dusk+.53*mist);
    map.offset.set(x*.047+gust*.004,(y-2)*.034+.011*sin(.98*t)+z*.005-.066*mist+.052*noon+.121*dusk);
    windows.material.opacity=.32+.055*gust+.17*mist-.072*noon+.179*dusk;
    glints.visible=z<-42;
    glints.position.x=.064*gust;
    glints.material.opacity=(.188+.057*gust+.033*sin(t*1.72))*(1+.59*noon-.12*dusk-.42*mist);
  };
}

// An open rose in three whorls. The edge of the calyx curls back on
// itself. A few nearly dry pale marks cross the sunward petals.
export function rosebud(p,x,y,z,d,c){
  const phase=x*13+y*71+z;
  const pitch=.29+.42*cos(phase),yaw=.67*sin(phase*1.6);
  const a=cos(yaw),b=sin(yaw),e=cos(pitch),f=sin(pitch);
  function point(u,v,w){
    return [x+d*(u*a+(w*e-v*f)*b),y+d*(v*e+w*f),z+d*((w*e-v*f)*a-u*b)];
  }
  for(let i=0;i<12;i++){
    const theta=i*2.39+phase,u=cos(theta),v=sin(theta);
    const r=(1-.058*i)*(.93+.1*sin(i+phase)),lift=.06+.039*i;
    const at=(dr,side,z)=>point(r*(dr*u-side*v),r*(dr*v+side*u),lift+z);
    const tip=at(1.05,.17,.16),right=at(.71,.64,.119),left=at(.86,-.55,.09);
    const low=at(.09,-.03,-.05),mid=at(.67,0,.238);
    const hue=i>8?c[1]:v<-.37?c[0]:c[1];
    const warm=i>9?c[3]:v<-.18?c[1]:c[2];
    p.tri(low,left,mid,hue,warm);
    p.tri(low,right,mid,c[0],warm);
    p.tri(left,tip,mid,warm,c[2]);
    p.tri(tip,right,mid,v<0?c[1]:c[3],warm);
    if(i===2||i===7||i===10)p.dash(at(.69,-.2,.25),at(.91,.18,.265),d*.048,c[2],d*.017,c[3]);
  }
  for(let i=0;i<3;i++){
    const a=phase+i*2.13;
    p.dash(point(0,0,.58),point(.22*cos(a),.22*sin(a),.79),d*.067,c[1],d*.041,c[3]);
  }
}

// Revolved pottery and fruit. The right edge is blue with sky, the left
// catches a streak of late sunshine. Rows can change their local pigment.
function turn(p,x,z,rows,n=24){
  function pt(j,i){
    const [y,r]=rows[j],a=tau*i/n;
    return [x+r*sin(a),y,z+r*cos(a)];
  }
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
    const a=tau*(i+.5)/n;
    const c=rows[j][2],lit=.52+.44*cos(a+.83);
    const tone=tint(mul(c,.44+.65*lit),0x6a6ca3,.11*(1-lit));
    p.quad(pt(j-1,i),pt(j-1,i+1),pt(j,i+1),pt(j,i),mul(tone,.91),tone);
  }
}

// A cobalt iris motif painted on the shoulder of a vase or planter.
export function blueChina(p,x,y,z,r,h,taper){
  for(let i=-3;i<=3;i++){
    const a=i*.49,b=(u,v)=>[x+(r+v*taper)*sin(a+u),y+h*v,z+(r+v*taper)*cos(a+u)];
    const ink=i%2?0x4a6199:0x274686;
    p.dash(b(.074,-.39),b(-.04,.21),r*.014,ink,r*.023,0x3077a0);
    for(const dir of [-1,1]){
      p.tri(b(.03,-.25),b(.125*dir,-.14),b(.204*dir,.043),ink,0x5290ab);
      p.tri(b(-.029,.076),b(dir*.14,.16),b(dir*.18,.335),0x4384ac,ink);
    }
    p.tri(b(-.103,.19),b(.037,.129),b(-.044,.43),ink,0x6099ba);
    p.dash(b(-.08,.12),b(.068,.18),r*.021,0xffdb88,r*.009,0xffeed9);
  }
}

export function tableDetails(p,shadows,shade){
  const [rand,pick]=sampler(6267);
  const vx=-13.48,ink=0x304d87,white=0xf5ebda,brass=0xc58b49;
  turn(p,vx,1.08,[[2.005,.148],[2.028,.167,ink],[2.05,.166,0xe1dcdc],[2.062,.159,ink],
    [2.105,.195,0xbbc5d8],[2.176,.235,0xdadae2],[2.189,.24,ink],[2.215,.247,white],
    [2.303,.249,white],[2.376,.231,white],[2.409,.212,0xdcdaca],[2.461,.14,white],[2.471,.123,ink],
    [2.50,.107,0x8396b7],[2.566,.11,white],[2.589,.116,ink],[2.605,.126,white],[2.621,.135,ink],
    [2.632,.13,0xabc8e2],[2.632,.107,0xffedcd],[2.58,.088,0x365482],[2.566,0,0x244061]],32);
  blueChina(p,vx,2.284,1.08,.258,.25,-.017);
  for(const [a,height,colour] of [[-.61,.095,white],[-.47,.029,0xffd69a],[.37,.043,0xc0e5f7]]){
    const x=vx+.25*sin(a),z=1.08+.25*cos(a);
    p.dash([x,2.306,z+.009],[x+.013,2.306+height,z-.006],.011,colour,.003,0xffffff);
  }
  // An old tin full of brushes. Its dark elliptical opening and ferrules
  // have different highlights, down to the flecks of dried cadmium paint.
  turn(p,-14.123,1.32,[[2.004,.095],[2.022,.106,0x7d777a],[2.031,.102,0xffd78a],
    [2.204,.105,0x376d69],[2.228,.106,0x3e776e],[2.234,.107,0xfdd69c],[2.26,.111,0x366664],
    [2.268,.111,0x84a8a4],[2.273,.105,brass],[2.27,.094,0xffe6be],[2.246,0,0x2a344c]],20);
  for(let i=0;i<9;i++){
    const a=-14.123+rand(-.21,.17),b=rand(2.42,2.65),z=rand(1.214,1.361);
    const at=t=>[-14.123+(a+14.123)*t,2.104+(b-2.104)*t,1.32+(z-1.32)*t];
    p.pole(at(0),at(.86),.006,pick([0x643727,0x402c3f,0x905637,0xe6b65b]),.013,7);
    p.pole(at(.86),at(1),.014,0xc0bbbb,.014,7);
    p.pole(at(.919),at(.941),.015,brass,.015,7);
    const top=at(1.108),end=at(1.204);
    p.pole(at(1),top,.015,0x562e29,.019,7);
    p.pole(top,end,.019,pick([0xe5b34a,0xd55c56,0x325785,0x50836b,0xd7d5b9]),.004,7);
  }
  const bowl=-15.593;
  turn(p,bowl,1.31,[[2.004,.135],[2.023,.149,ink],[2.04,.142,white],[2.054,.191,0xb5c4db],
    [2.087,.271,white],[2.101,.291,ink],[2.11,.303,white],[2.116,.291,ink],[2.071,.183,0xd6e0e9],[2.061,0,0x737ba0]]);
  for(const [dx,dz,r,c,kind] of [[-.141,.005,.108,0xe5bb39,1],[.018,-.095,.099,0xec7d36,0],
    [.131,.048,.118,0xb93332,0],[-.041,.094,.079,0xe57434,0],[.5,.034,.073,0xf4c23c,1]]){
    const x=bowl+dx,z=dz+1.31,y=dx>.4?2.011:2.078;
    const H=y+r*(kind?2.45:1.9);
    turn(p,x,z,[[y,.31*r],[y+.2*r,.71*r,mul(c,.62)],[y+.57*r,.95*r,c],
      [y+r,r,c],[y+1.41*r,r*(kind?.68:.92),c],[H-r*.17,r*(kind?.36:.71),tint(c,0xffd567,.13)],
      [H,r*.28,c],[H-.01,0,mul(c,.7)]],15);
    p.pole([x,H-.009,z],[x+.017,H+.031,z],.007,0x563925,.003,5);
    p.tri([x,H,z],[x+.041,H+.026,z+.047],[x+.099,H+.043,z+.012],0x3c6049,0x98b362);
    p.dash([x-.056,y+r,z+r*.83],[x-.027,y+r*1.42,z+r*.86],.014,tint(c,white,.22),.005,0xffebb2);
  }
  for(const [x,z,r] of [[vx,1.08,.27],[-14.123,1.32,.154],[bowl,1.31,.28],[-15.1,1.35,.098]]){
    shade(x+.041,z,r*1.18,r*.83,2.012);
  }
  // Stains and a last pair of brushes put down on the linen.
  for(let i=0;i<189;i++){
    const x=rand(-15.87,-12.79),z=rand(1.02,1.51);
    shadows.dash([x,2.014,z],[x+rand(.03,.132),2.014,z-.029],rand(.006,.026),
      pick([0x7867a0,0x98869f,0xb78773,0xecad74]),.006,0xd1a8a6,[0,1,0]);
  }
  for(let i=0;i<2;i++){
    const z=1.423+i*.059;
    p.pole([-14.838,2.027,z],[-14.487,2.027,z-.056],.007,0x814231,.015,7);
    p.pole([-14.487,2.027,z-.056],[-14.42,2.027,z-.067],.015,0xd5c6a9,.015,7);
    p.pole([-14.42,2.027,z-.067],[-14.331,2.027,z-.082],.015,i?0xbf5257:0x33746a,.004,7);
  }
}

// A small plein-air oil study. The broad bands are laid in first. The
// brush turns down with the willows and across the water below the bridge.
export function bridgeStudy(){
  const [rand,pick]=sampler(1644);
  return groundCanvas(384,g=>{
    g.canvas.width=576;
    g.lineCap='round';g.lineJoin='round';
    g.fillStyle='#748867';g.fillRect(0,0,576,384);
    const stroke=(x,y,w,h,t,c,a=1)=>{
      g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.moveTo(x,y);
      g.quadraticCurveTo(x+w*.57+h*.05,y+h*.54-t*.23,x+w,y+h);g.stroke();
    };
    const dusk=['#2d5663','#3d633e','#516452','#346c66','#57456f','#474572','#4a6668'];
    const lime=['#75904b','#b2b849','#7fa96a','#a7b87a','#729060','#a0b065','#d1c66c'];
    const warm=['#ead588','#f3e7ad','#c3c586','#d8cc7f','#c6bd85','#c9d5a5'];
    const mint=['#69a994','#479c80','#487777','#7e9791','#78aa8f','#88b2a1'];
    const violet=['#737da9','#776c9a','#4e609e','#495694','#8071a7','#7368a0'];
    const pink=['#f5c2ad','#fcebd4','#ffcbba','#ff95a8','#d57496'];
    const rail=x=>142+51*((x-277)/280)**2;
    const bank=x=>202+.00063*(x-286)**2+5*sin(x*.047);
    for(let i=0;i<3950;i++){
      const x=rand(-15,583),y=rand(-31,260),d=sin(x*.058+y*.021)+sin(y*.078-x*.018);
      const light=d*.25+.7*sin(x*.055+.46)*cos(.009*x-.3)+rand(-.39,.45);
      const colour=pick(light<0||y>203?dusk:light<.77?lime:warm);
      const h=rand(7,48),w=rand(-.37,.22)*h;
      stroke(x,y,w,h,rand(2,15),colour);
      if(i%3===0)stroke(x+3,y,w,h*.75,.87,pick(warm),.73);
    }
    for(let x=0;x<580;x+=3)stroke(x,bank(x),0,219,7,pick(violet));
    for(let i=0;i<3300;i++){
      const x=rand(-10,578),y=rand(bank(x),387),l=rand(3,29);
      const stream=sin(.091*x-.006*y)+.44*sin(.022*x+.064*y);
      const c=pick(stream<-.21?dusk:stream<.35?mint:stream<.98?violet:lime);
      stroke(x,y,rand(-3,4),l,rand(1,8),c,.61);
      if(i%4===0)stroke(x,y,l,rand(-1,1),rand(.5,3),pick(violet),.84);
    }
    for(let i=0;i<310;i++){
      const x=rand(42,524),y=426-rail(x)+rand(-8,9),len=rand(5,32);
      stroke(x,y,len,rand(-3,3),rand(.7,4),pick(dusk),.81);
    }
    for(let x=17;x<571;x+=49){
      const y=rail(x);
      stroke(x,y-69,0,77,11,'#284865');
      stroke(x-2,y-69,0,72,7,pick(mint));
      stroke(x-3,y-64,0,31,2,pick(warm));
      stroke(x-6,y-68,7,-1,6,'#a8c795');
    }
    for(const [dy,w,c] of [[11,16,dusk],[0,11,mint],[-31,5,mint],[-65,9,mint]]){
      for(let x=2;x<576;x+=6){
        const y=rail(x)+dy,h=rail(x+12)-rail(x);
        stroke(x,y,13,h,w,pick(c));
        stroke(x,y-w*.39,rand(8,19),h,rand(.7,3),pick(dy===11?violet:warm),.62);
      }
    }
    // A curtain of wisteria and its short lilac echoes.
    for(let i=0;i<97;i++){
      const x=rand(-4,577),y=rand(-25,40)+11*sin(.024*x);
      const l=rand(17,97)*(1-.59*sin(x/575*PI));
      for(let j=0;j<20;j++){
        const d=rand(0,1),dx=rand(-10,10)*(1-d);
        const c=i%4?pick(i%3?lime:dusk):pick(['#7076a8','#ab98be','#777ab8','#c4b8db']);
        stroke(x+dx,y+l*d,rand(-5,2),rand(5,22),rand(2,8),c);
      }
    }
    // Pads, dark wet edges, and creamy blossoms punctuating the cool water.
    for(const [cx,cy,l] of [[101,297,124],[388,337,108],[278,242,67],[203,370,119],[504,281,73]]){
      for(let j=0;j<37;j++){
        const a=rand(0,tau),r=rand(.1,1),x=cx+r*l*cos(a),y=cy+.27*r*l*sin(a);
        const w=rand(10,34);
        stroke(x,y+3,w,2,rand(4,8),pick(dusk));
        stroke(x,y,w,-1,rand(4,8),pick(j%3?mint:lime));
        stroke(x+3,y-2,w*.68,1,1.3,pick(warm));
        if(j%8===0){
          for(let k=0;k<8;k++)stroke(x+9,y-4,rand(-9,9),rand(-11,-3),rand(2,5),pick(pink));
          stroke(x+7,y-7,4,-2,3,'#ffec9f');
        }
      }
    }
    for(let i=0;i<1040;i++){
      const x=rand(-5,572),y=rand(1,383);
      const c=pick(i%4?warm:violet),still=y>bank(x)||abs(y-rail(x))<9;
      stroke(x,y,still?rand(2,19):rand(-5,3),still?rand(-1,2):rand(2,24),rand(.46,2.1),c,.46);
    }
  });
}

// A folded, tapering leaf. On either side of the light midrib the two
// halves catch different sky colours. Use sparingly on the near foliage.
export function blade(p,a,b,w,c){
  const [x,y,z]=a,u=b[0]-x,v=b[1]-y,d=b[2]-z;
  const r=w/(Math.hypot(u,v)||1),phase=sin(17*x+12*y);
  const mid=[x+.55*u,y+.55*v,z+.55*d+w*.59];
  const left=[x+.39*u-v*r,y+.39*v+u*r,z+.39*d+w*phase*.58];
  const right=[x+.6*u+v*r*.82,y+.6*v-u*r*.82,z+.6*d-w*phase*.52];
  const side=tint(c,0x263957,.26),sun=tint(c,0xd1d462,.24);
  p.tri(a,left,mid,c,sun);p.tri(left,mid,b,sun,c);
  p.tri(a,right,mid,side,c);p.tri(mid,right,b,c,side);
}

// Irregular blossom heads are held at different heights, leaving air
// above the stems. A few petals have already fallen to the table.
export function posy(p,floret){
  const [rand,pick]=sampler(1811);
  const x=-13.48,z=1.08,green=[0x496a50,0x3f7868,0x285667,0x698351,0x579d74,0x818e44];
  const rose=[0xa22957,0xdd4b68,0xf49391,0xfac7b2],pale=[0x975761,0xea9d8b,0xffd0a6,0xffebcc];
  const gold=[0x985434,0xe89a29,0xffd875,0xffecad],mauve=[0x53366c,0x90639a,0xc0a1cc,0xf8d5d9];
  for(let i=0;i<42;i++){
    const a=rand(0,tau),r=rand(.18,.52),dx=r*sin(a),dz=r*cos(a),h=rand(.28,.65)-.58*r;
    const A=[x+dx*.13,2.573,z+dz*.13],B=[x+dx*.4,2.711+h*.5,z+dz*.4],C=[x+dx,2.781+h,z+dz];
    const c=pick(green);
    p.dash(A,B,.008,c,.009,c);
    if(i%2===0){
      p.dash(B,C,.009,c,.004,c);
      const colour=i%6===0?rose:i%10===0?mauve:i%8===0?gold:pale;
      floret(...C,rand(.06,.127),colour);
      if(i%6===2)floret(C[0]+.095,C[1]-.062,C[2]+.057,.05,colour);
    }else{
      blade(p,B,[C[0],C[1]-.104,C[2]],rand(.039,.071),c);
    }
    const l=rand(-.14,.11);
    blade(p,B,[C[0]+l,C[1]-rand(.18,.39),C[2]+.04],rand(.033,.073),pick(green));
  }
  for(let i=0;i<11;i++){
    const a=rand(-.24,.47),b=rand(1.34,1.51);
    const c=pick([rose,mauve,pale]);
    p.dash([x+a,2.019,b],[x+a+.041,2.023,b+.037],.016,c[1],.023,c[2],[0,1,0]);
  }
}
