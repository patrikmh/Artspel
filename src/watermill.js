import {Paint,glaze,sampler,mul,add} from './monet.js';
import {villager} from './hunt.js';

const {abs,min,max,sin,cos,PI}=Math;
const smooth=k=>{k=min(1,max(0,k));return k*k*(3-2*k)};
const race=z=>23.87+.31*cos(.34*(z-6.1))+.37*sin(.45*z-.68);
const span=x=>2.38-.032*(x-23.56)**2;
const low=z=>.21+.024*z;
const reach=z=>smooth((z+.95)/2.77)*smooth((21-z)/3);
const half=z=>(1.18+1.79*smooth((z-9.16)/3.1)+.14*cos(.87*z))*reach(z);

// The stream continues below the arches, while feet and the camera follow
// the cambered masonry. The abutments share the snow height at either end.
export function millHeight(x,z,base,bed=false){
  if(x<=16.7||x>=35||z<=-1||z>=21)return base;
  const bank=smooth((x-16.7)/4.34)*smooth((35-x)/4.3)*reach(z);
  const a=abs(z-12.4),gap=abs(x-race(z))-half(z);
  const verge=.87+.064*z+.21*sin(.79*x+.17*z)+.08*cos(1.33*z);
  const shelf=verge+(span(x)-verge)*smooth((3-a)/1.93);
  const y=low(z)+(shelf-low(z))*smooth((gap+.23)/1.16);
  const ground=base+(y-base)*bank;
  if(!bed&&a<1.26&&x>19&&x<28.12)return max(ground,span(x)+.048-.022*a);
  return ground;
}

export function watermill({scene,height,g,smudge,road,hit,cottage,elm,tempera}){
  const [rand,choose]=sampler(18562);
  const stone=0x594734,shadow=0x28251f,tar=0x261d15,oak=0x654328,ice=0x93a69e,
    wheat=0xc19c64,snow=0xfff9df,blue=0xa7aea3;
  const mason=new Paint(),rim=new Paint(),rime=new Paint(),sluice=new Paint(),foam=new Paint();
  const axis=[1,0,0],up=[0,1,0];
  const touch=(x,z,c,w,d)=>smudge(x,z,w,d,c);
  road(t=>[15.8+t*4.44,13.43-1.03*t+.11*sin(6.28*t)],.48);
  road(t=>[27.27+7*t,12.41+4*t*t],.51);
  cottage(28.13,6.12,5.98,5.66,4.86,PI*.5,true);
  cottage(33.54,9.81,3.98,3.39,3.21,.42,true);
  cottage(31.52,18.72,4.67,4.73,3.44,-.54,true);
  for(const [x,z,r,h] of [[20.17,3.8,.145,7.53],[28.99,15.77,.16,8.35],[32.32,1.1,.19,7.74],[18.66,17.29,.132,6.2]])elm(x,z,h,r,true);

  // The river is a thin green underpainting. Short broken strokes catch
  // light while the dark middle and the stepped banks remain visible.
  g.save();
  const coast=(z,s)=>race(z)+s*half(z)+.036*sin(18*z+s)+.044*cos(7*z);
  g.beginPath();
  for(const s of [-1,1])for(let i=0;i<=180;i++){
    const z=s===1?20.5-i*.118:-.74+i*.118;
    g.lineTo(coast(z,s),z);
  }
  g.closePath();
  const water=g.createLinearGradient(0,-1,0,21);
  for(const [t,col] of [[0,'#939a7e'],[.27,'#415443'],[.39,'#515643'],[.61,'#253b32'],[.71,'#628274'],[1,'#a2a691']])water.addColorStop(t,col);
  g.fillStyle=water;g.fill();
  g.save();g.clip();
  for(let i=0;i<1600;i++){
    const z=rand(-1,21),x=race(z)+rand(-1,1)*half(z),k=rand(.04,1.1);
    g.strokeStyle=choose(['#aab39c47','#c3cbbe57','#1a2e244e','#f9f9e045','#3d31293b']);
    g.lineWidth=rand(.012,.065);
    g.beginPath();g.moveTo(x,z);g.lineTo(x+k,z+.037);g.stroke();
  }
  g.restore();
  for(const s of [-1,1])for(let i=0;i<260;i++){
    const z=i*.08,x=coast(z,s);
    touch(x,z,'#35352d69',rand(.07,.23),.24);
    touch(x+.21*s,z,'#fffae5d3',.28,.17);
  }
  g.restore();
  for(let i=0;i<99;i++){
    const z=rand(1,19.5),x=coast(z,i%2?1:-1);
    if(abs(z-12.4)<1.76||abs(z-6)<3.64)continue;
    const y=height(x,z),w=rand(.064,.27);
    mason.oval(x,y-.04,z,w,w*.69,w*1.35,choose([0x4a483b,0x6a6951,0x989079]),5);
    mason.oval(x,y+w*.39,z,w*.94,w*.33,w*1.17,snow,5);
    if(i%3)continue;
    for(let j=0;j<7;j++){
      const end=[x+rand(-.4,.4),y+rand(.22,.83),z+rand(-.39,.39)];
      mason.pole([x,y-.044,z],end,.012,0x6a4a2d,.004,3);
      if(j%2)mason.pole(end,add(end,.034,.15,0),.031,0x563a20,.015,4);
    }
  }

  // Twin barrel vaults. Irregular voussoirs follow the arch instead of
  // floating above it, including a warm ochre keystone on either bank.
  const width=1.28;
  for(let i=0;i<2;i++){
    const cx=21.28+4.54*i,r=1.66;
    const A=(a,z,d=0)=>[cx+(r+d)*cos(a),.58+(1.164+d)*sin(a),12.4+z];
    for(let j=0;j<17;j++){
      const a=j*PI/17,b=(j+1)*PI/17;
      mason.quad(A(a,-width),A(b,-width),A(b,width),A(a,width),0x241d19,0x47372b);
      for(const s of [-1,1]){
        const v=width*s,x=A(a,0)[0],X=A(b,0)[0];
        mason.quad(A(a,v),A(b,v),[X,span(X),12.4+v],[x,span(x),12.4+v],stone,0x826d51);
        const tile=choose([0x614935,0x625546,0x766046,0x736250]);
        const raised=v+.018*s,l=j===8?.357:.26;
        mason.quad(A(a,raised),A(b-.01,raised),A(b-.01,raised,l),A(a,raised,l),shadow,tile);
        mason.dash(A(a,raised+.015*s,l),A(b,raised+.015*s,l),.021,wheat,.009);
      }
    }
    for(const s of [-1,1]){
      const x=cx+s*r,X=cx+s*2.28;
      for(const sign of [-1,1]){
        const z=12.4+sign*width;
        mason.quad([x,.07,z],[X,.07,z],[X,span(X),z],[x,span(x),z],shadow,0x72634a);
        for(let l=0;l<9;l++){
          const y=.32+.157*l;
          mason.dash([x,y,z+.016*sign],[X,y+.021,z+.016*sign],.013,stone,.022,0x493c2d);
        }
      }
      mason.quad([x,.07,12.4-width],[x,.07,12.4+width],[x,.58,12.4+width],[x,.58,12.4-width],shadow,0x352b1e);
    }
  }
  for(let i=0;i<38;i++){
    const x=19+i*.24,X=x+.24;
    const P=(u,z,h=.032)=>[u,span(u)+h,12.4+z];
    mason.quad(P(x,-width),P(X,-width),P(X,width),P(x,width),choose([snow,0xebe4ce,0xf5eddc]),snow);
    for(const s of [-1,1]){
      const d=1.11*s,v=1.29*s,h=rand(.32,.43);
      for(const z of [d,v])mason.quad(P(x,z,0),P(X,z,0),P(X,z,h),P(x,z,h),stone,choose([0x726046,0x53432f,0x6e5c4a]));
      mason.quad(P(x,d,h),P(X,d,h),P(X,v,h),P(x,v,h),snow,0xf8f2de);
      mason.dash(P(x,.55*s,.046),P(X,.55*s+rand(-.046,.046),.045),.039,choose([blue,0xa2815d,0xc0ad8e]),.021,0xc6b898,up);
    }
  }
  for(const s of [-1,1])hit(23.56,12.4+1.22*s,8.93,.19,{x:23.56,z:12.4+1.22*s,w:8.93,d:.19,cameraHeight:.52});
  // The wheelhouse is darker than the other cottages. The pale infill
  // and diamond vent draw the line of sight to the ridge of its roof.
  const eaves=height(28.13,6.12)+4.8;
  const west=(u,v,k=0)=>[25.271-k,eaves+v,6.12+u];
  for(const s of [-1,1]){
    mason.pole(west(0,2.52),west(s*2.71,-.014),.096,tar,.128,4);
    mason.pole(west(2.78*s,-.056),west(2.78*s,-5.22),.104,tar,.147,4);
    mason.pole(west(s*2.96,0),west(0,0),.125,oak,.131,4);
    mason.pole(west(s*2.61,-4.78),west(s*2.61,-.12),.049,oak,.072,4);
    for(let i=0;i<11;i++){
      const u=i*.22*s;
      const tone=choose([0x705038,0x483322,0x825037,0x644025]);
      mason.quad(west(u,.07),west(u+.211*s,.07),west(u+.211*s,2.26-abs(u)*.91),west(u,2.45-abs(u)*.91),tone,mul(tone,.54));
      mason.dash(west(u,.09,.013),west(u,2.4-abs(u)*.91,.013),.016,tar,.008,tar,axis);
    }
    mason.pole(west(.52*s,.087,.047),west(.52*s,2.026,.047),.041,tar,.036,4);
    mason.pole(west(0,1.67,.04),west(.394*s,1.18,.04),.042,wheat,.034,4);
    mason.pole(west(.394*s,1.18,.04),west(0,.69,.04),.034,wheat,.042,4);
  }
  mason.quad(west(0,.69,.027),west(.394,1.18,.027),west(0,1.67,.027),west(-.394,1.18,.027),0x241815,0x100e0b);
  for(const s of [-1,1]){
    mason.dash(west(.19*s,.944,.057),west(.19*s,1.417,.057),.015,0x8c5c34,.027,oak,axis);
    mason.dash(west(.26*s,1.1,.059),west(.17*s,1.29,.059),.026,0xd78c2e,.011,0xd78c2e,axis);
  }
  // The wheel is the darkest object on the wall. Let the lighter
  // brickwork and a little shuttered amber light show between its spokes.
  const [cut,dye]=sampler(6389);
  mason.quad(west(-2.78,-.01,-.014),west(2.78,-.01,-.014),west(2.78,-4.92,-.014),west(-2.78,-4.92,-.014),tar,shadow);
  for(let row=0;row<28;row++){
    const v=-.17*row-.13;
    for(let i=0;i<15;i++){
      const u=-2.77+.362*i+.172*(row%2);
      const col=dye([0x79502c,0x6a462b,0x61462e,0x775134,0x734227,0x60432d]);
      mason.quad(west(u,v),west(u+.348,v),west(u+.347,v-.153),west(u,v-.157),col,mul(col,.71));
      if(i%2===0)mason.dash(west(u+.04,v-.023,.004),west(u+cut(.1,.34),v-.024,.004),.007,mul(col,1.47),.002,col,axis);
    }
  }
  for(const s of [-1,1]){
    const ledge=2.22*s;
    for(const side of [-1,1]){
      const u=ledge+side*.31;
      mason.pole(west(u,-.58,.041),west(u,-2.16,.041),.047,tar,.052,4);
    }
    for(let j=0;j<3;j++)for(let k=0;k<6;k++){
      const u=ledge-.28+j*.187,v=-.68-k*.228;
      const colour=s>0?dye([0xb56a26,0xcd8c46,0xb77234,0xeeae53]):dye([0x221b13,0x352a1e,0x493620]);
      mason.quad(west(u,v,.024),west(u+.165,v,.024),west(u+.165,v-.202,.024),west(u,v-.202,.024),colour,mul(colour,.63));
      mason.dash(west(u,v,.03),west(u+.165,v-.202,.03),.008,tar,.011,shadow,axis);
    }
    mason.pole(west(ledge-.38,-2.14,.074),west(ledge+.38,-2.14,.074),.087,oak,.083,4);
    mason.pole(west(ledge-.37,-2.051,.105),west(ledge+.37,-2.051,.105),.041,snow,.048,5);
    mason.pole(west(ledge-.35,-.61,.043),west(ledge+.35,-.61,.043),.065,tar,.069,4);
    for(let i=0;i<6;i++){
      const u=ledge+cut(-.33,.33);
      mason.pole(west(u,-2.07,.154),west(u,-2.12-cut(.1,.38),.159),.034,ice,.002,5);
    }
  }
  for(let i=0;i<32;i++){
    const x=19.03+i*.28;
    for(const s of [-1,1]){
      const h=span(x),z=12.4+s*1.306;
      mason.pole([x,h+.363,z],[x+.28,h+.356,z],.086,snow,.071,5);
      mason.dash([x,h+.29,z],[x+.271,h+.278,z],.024,0x826b55,.014,shadow);
      for(let j=0;j<5;j++){
        const v=h-.55+.154*j,u=x+(j%2)*.12;
        if(v<.65+1.53*sin(PI*((u-19)%4.54)/4.54))continue;
        mason.dash([u,v,z],[u+.27,v,z],.018,stone,.01,0x59412c);
        mason.dash([u,v,z],[u,v+.146,z],.011,stone,.008,0x504436);
        mason.dash([u+.01,v+.113,z],[u+.23,v+.127,z],.011,0xa18a71,.005,0x766046);
      }
    }
  }

  // Two rims, square mortises, crossing spokes and a board across every
  // second joint. The short pale brush strokes go round with the grain.
  const axle=[24.42,2.52,6.12],n=32;
  const V=(a,r,t=0)=>[t,r*cos(a),r*sin(a)];
  for(const s of [-1,1]){
    const face=s*.415,back=s*.316;
    for(let i=0;i<n;i++){
      const a=i*2*PI/n,b=(i+1)*2*PI/n;
      const wood=choose([0x72482c,0x563920,0x482d1c,0x614226]);
      for(const q of [face,back]){
        rim.quad(V(a,1.58,q),V(b,1.58,q),V(b,1.832,q),V(a,1.832,q),tar,wood);
        if(i%4===0){
          rim.dash(V(a,.12,q),V(a,1.75,q),.135,oak,.083,wood,axis);
          rim.pole(V(a,.08,q*.89),V(a,1.7,q*.89),.132,wood,.087,4);
        }
      }
      for(const r of [1.58,1.832]){
        rim.quad(V(a,r,face),V(a,r,back),V(b,r,back),V(b,r,face),tar,oak);
        rim.dash(V(a,r,face+s*.012),V(b,r,face+s*.012),.013,tar,.019,wheat,axis);
      }
      for(let j=0;j<4;j++){
        const r=rand(1.59,1.8);
        rim.dash(V(a,r,face+s*.008),V(b,r+.008,face+s*.008),.007,j%2?mul(wood,2.51):tar,.003,wood,axis);
      }
      if(i%2===0){
        const bolt=V(a,1.71,face+s*.024);
        rim.oval(...bolt,.024,.044,.044,shadow,6);
        rim.oval(...add(bolt,s*.022,.015,0),.009,.013,.013,0xd1a977,4);
      }
    }
    rim.oval(face,0,0,.142,.37,.37,oak,10);
    rim.oval(face*1.23,0,0,.086,.26,.26,tar,10);
  }
  for(let i=0;i<n;i++){
    const a=2*PI*i/n,wood=choose([0x765437,0x50351c,0x573822,0x996c42]);
    for(const s of [-1,1]){
      const U=(x,r)=>V(a+(r-1.6)*.18+s*.009,r,x);
      rim.quad(U(-.455,1.54),U(.456,1.54),U(.456,2.06),U(-.455,2.06),tar,wood);
      rim.dash(U(-.469,2.055),U(.469,2.061),.018,wheat,.013,wood,[0,-sin(a),cos(a)]);
      rim.pole(U(-.457*s,1.55),U(-.457*s,2.048),.029,wood,.021,4);
    }
  }
  // The number of long pendants can be read against the wheel, even
  // from a distance. Smaller frost and reflected light stay in the same
  // cluster when a player chips through its outer edge.
  const clusters=[-1,0,1].map((side,i)=>{
    const frost=new Paint(),a=.818*side;
    for(let k=-2;k<=2;k++){
      const lip=add(V(a+.078*k,2.029,-.015),...axle);
      frost.oval(...lip,.548,.088,.148,snow,7);
      frost.oval(...add(lip,-.425,.002,0),.186,.114,.169,0xe7ebd8,7);
      for(let j=0;j<5;j++){
        const top=add(lip,rand(-.48,.41),0,rand(-.072,.083));
        frost.pole(top,add(top,.007,-rand(.14,.46),.015),.059,ice,.004,5);
      }
    }
    function pendant(t,r,h){
      const theta=a+t,top=add(V(theta,2.024,-.531),...axle);
      const tip=add(top,-.031,-h,.016*sin(theta*17)),mid=add(top,-.024,-h*.46,.01);
      frost.pole(top,mid,r,0x829eaa,r*.62,8);
      frost.pole(mid,tip,r*.63,0x8db0b4,.002,8);
      frost.dash(add(top,-r*.96,0,-r*.24),add(mid,-.61*r,0,-.17*r),r*.33,0xe9f3dc,r*.19,0xc0d5c6,axis);
      frost.dash(add(mid,-.62*r,0,-.17*r),tip,r*.2,0xf3faeb,.003,0xf6f7e9,axis);
      frost.dash(add(top,-r*.84,0,.49*r),tip,.011,0x476770,.003,0xb3c6c7,axis);
      for(let l=0;l<3;l++){
        const q=.19+rand(.01,.14)+l*.151;
        frost.oval(...add(top,-.018-r*(1-q*.85),-q*h,-.007),.008,.012,r*(1-q)*.65,0xeeeed2,5);
      }
    }
    for(let k=0;k<11;k++)pendant(rand(-.207,.207),rand(.028,.057),rand(.134,.353));
    for(let k=0;k<=i;k++)pendant((k-i*.5)*.136,.129-.021*i,.874-.075*cos(7*k+i));
    return glaze(frost.mesh(scene,'Icicles '+(i+1)),tempera,1.71,1.39);
  });
  rim.pole([-.896,0,0],[.912,0,0],.176,tar,.18,8);
  rim.oval(-.87,0,0,.08,.173,.173,0xb3925e,8);
  for(let j=0;j<4;j++){
    const w=2*PI*j/4;
    rim.oval(...V(w,.111,-.935),.026,.041,.041,tar,5);
  }
  const moving=glaze(rim.mesh(scene,'The mill wheel'),tempera,2.4,1.26);
  moving.position.set(...axle);
  hit(24.42,6.12,1.03,4.27);
  touch(24.32,6.48,'#14231dd5',1.64,3.8);
  // A freestanding oak bearing. Timber stays in the bed, held with pegs.
  for(const z of [4.67,7.53]){
    const bottom=[23.63,.036,z],top=[23.64,2.297,z];
    mason.pole(bottom,top,.133,oak,.115,4);
    mason.pole(add(bottom,0,.75,0),[23.64,2.30,6.12],.086,tar,.092,4);
    touch(23.62,z,'#1c1b19b7',.51,.49);
  }
  mason.pole([23.64,2.261,4.35],[23.64,2.261,7.87],.139,oak,.136,4);
  for(const z of [4.35,6.33])mason.pole([23.64,2.396,z],[23.64,2.39,z+1.39],.071,snow,.061,5);
  hit(23.65,6.12,.21,3.33);

  // The headgate slides in a pair of grooves. Its worn red handle repeats
  // the miller's sleeve and gives the eye a destination from the bridge.
  const gateZ=9.12,leverX=22.1,leverY=height(leverX,gateZ)+1.08;
  for(const x of [22.45,25.09]){
    mason.pole([x,.07,gateZ],[x,2.19,gateZ],.145,oak,.115,4);
    mason.oval(x,2.177,gateZ,.132,.08,.145,snow,5);
    for(const z of [-1,1])mason.pole([x,.24,gateZ+z*.127],[x,1.95,gateZ+z*.127],.049,tar,.046,4);
    hit(x,gateZ,.27,.39);
  }
  mason.pole([22.36,2.031,gateZ],[25.21,2.031,gateZ],.113,oak,.127,4);
  mason.pole([22.36,2.144,gateZ],[25.21,2.144,gateZ],.057,snow,.044,5);
  for(let j=0;j<6;j++){
    const y=.386+j*.184;
    for(const s of [-1,1]){
      const z=gateZ+s*.071;
      sluice.quad([22.52,y,z],[25.03,y+.016,z],[25.03,y+.184,z],[22.52,y+.176,z],tar,oak);
      sluice.dash([22.54,y+.033,z+s*.003],[24.73,y+.033,z+s*.003],.007,wheat,.004);
    }
  }
  for(const x of [22.97,24.51]){
    sluice.pole([x,.35,gateZ+.083],[x,2.37,gateZ+.083],.067,oak,.052,4);
    for(let j=0;j<6;j++)sluice.oval(x,.47+j*.176,gateZ+.148,.029,.029,.018,tar,4);
  }
  sluice.pole([22.52,1.53,gateZ],[25,1.55,gateZ],.085,tar,.068,4);
  sluice.pole([22.12,leverY,gateZ],[22.61,1.42,gateZ],.085,tar,.071,4);
  sluice.pole([22.61,1.42,gateZ],[22.97,1.34,gateZ+.063],.08,tar,.071,4);
  sluice.pole([22.11,leverY,gateZ-.31],[22.11,leverY,gateZ+.31],.064,0x992d1a,.066,7);
  for(const z of [gateZ-.31,gateZ+.31])sluice.oval(22.11,leverY,z,.079,.08,.064,0xc3491a,7);
  for(let i=0;i<32;i++){
    const x=rand(22.53,25.04),y=.37+rand(.06,.68);
    rime.pole([x,y,gateZ+.09],[x,.36,gateZ+.25],.021,ice,.087,4);
    rime.dash([x,y,gateZ+.112],[x,.36,gateZ+.321],.013,snow,.022);
  }
  hit(23.72,gateZ,2.46,.21);
  const valve=glaze(sluice.mesh(scene,'The water hatch'),tempera,1.63,1.23);
  const frozen=glaze(rime.mesh(scene,'Ice needles'),tempera,2.46,1.37);
  for(let j=0;j<122;j++){
    const z=j%2?rand(6.31,7.8):rand(9.23,10.43),x=rand(23.13,24.77),h=low(z)+rand(.058,.17);
    foam.dash([x,h,z],[x+rand(-.119,.12),h,z+rand(.13,.41)],rand(.011,.038),choose([snow,ice,0xc6cab9]),.004,snow,up);
  }
  const rapids=foam.mesh(scene,'Foam in the mill race');

  // Under the bundle of black brushwood an old man leans on a hazel
  // staff. The ochre binding and little twigs break up the dark outline.
  const x=24.63,z=12.92,h=height(x,z),a=-1.38;
  villager(mason,x,h,z,1.56,a,0x904120,'shore',10);
  const local=(u,v,w)=>[x+u*cos(a)-w*sin(a),h+v,z+u*sin(a)+w*cos(a)];
  for(let j=0;j<57;j++){
    const u=rand(-.31,.31),d=rand(.013,.25);
    const root=local(u*.41,.68+rand(-.11,.16),.15+d);
    const mid=local(u*.76,1.19,.072+d*.92);
    const end=local(u*1.93,rand(1.43,1.95),-.15+d*1.67);
    const c=choose([0x30271b,0x291e15,0x42321e,0x51391e]);
    mason.pole(root,mid,.016,c,.012,4);
    mason.pole(mid,end,.012,c,.004,3);
    mason.pole(end,add(end,rand(-.147,.14),rand(.047,.23),rand(-.142,.14)),.006,c,.001,3);
    if(j%3===0)mason.pole(mid,add(end,rand(-.32,.19),-.11,rand(-.16,.19)),.009,tar,.002,3);
  }
  for(const s of [-1,1]){
    mason.pole(local(0,1.13,.37),local(.25*s,1.04,.26),.023,wheat,.019,4);
    mason.pole(local(.25*s,1.04,.26),local(.15*s,1.18,-.18),.019,wheat,.021,4);
    mason.pole(local(.15*s,1.18,-.18),local(.03*s,1,-.28),.026,oak,.016,4);
    mason.oval(...local(.12*s,.046,-.06),.195,.017,.089,0x89765a,6);
  }
  hit(x,z,.285,.32);
  for(let i=0;i<42;i++){
    const u=rand(19.2,28),s=i%2?1:-1;
    const p=[u,span(u)+.081,12.42+s*.21+rand(-.15,.15)];
    mason.oval(...p,.094,.009,.038,0xc0ad8e,5);
  }
  glaze(mason.mesh(scene,'The two arches'),tempera,2.95,1.29);

  // The flow is synchronized to the same clock as the skaters. A frozen
  // painting therefore holds the position of all its moving parts.
  return (t,s={})=>{
    const open=!!s.winter?.mill,cracks=s.winter?.cracks||0;
    for(let i=0;i<clusters.length;i++)clusters[i].visible=!open&&!(cracks&(1<<i));
    frozen.visible=!open;
    valve.position.y=open?.689:0;
    moving.rotation.x=open?-.364*t:0;
    rapids.visible=open;
    rapids.position.z=.19*sin(7.21*t);
    rapids.position.y=.046*sin(8*t);
  };
}
