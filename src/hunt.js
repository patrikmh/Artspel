import {mul,tint} from './monet.js';

const {sin,cos,PI}=Math,turn=PI*2;
const tar=0x211c19,bark=0x503428,snow=0xffefd0;
const caps=[0x302a23,0x563e29,0x211d19,0x563d31];
const linen=[0xe8dec8,0x9b6c3a,0x493227,0x773923,0xc0ad8e];
const skins=[0xd39360,0xc27a49,0xe29d6b,0xb07548];
// Minute figures built up like a painted panel: the broken contour is
// the important part. Dress, tilt and gesture must read even at 15 pixels.
// Static neighbours share a batch. Each ice dancer is a single moving one.
export function villager(p,x,y,z,h,angle,fabric,kind,i){
  const ice=kind==='ice',hunt=kind==='hunt',neighbour=!ice&&!hunt;
  const marked=ice&&i===2,coif=neighbour?i%3===0:ice&&(i===1||i===6);
  const skirt=coif||marked,small=h<1.23,handed=i%2?-1:1;
  const elder=neighbour&&i===10,giver=neighbour&&i===2,child=neighbour&&i===3;
  const fire=kind==='warm';
  const coat=mul(fabric,hunt?1.23:fire?1.53:1.24),edge=mul(coat,.31),fold=mul(coat,1.82);
  const collar=marked?0xf1c878:linen[(i+(hunt?2:0))%linen.length];
  const a=cos(angle),b=sin(angle);
  const P=(u,v,w)=>[x+h*(a*u-b*w),y+h*v,z+h*(b*u+a*w)];
  function pole(u,v,r,c,R=r,n=6){p.pole(u,v,r*h,c,R*h,n)}
  function oval(u,w,l,d,c){p.oval(...u,h*w,h*l,h*d,c,6)}
  function line(u,v,r,c,R=r){p.dash(u,v,r*h,c,R*h,c,[b,0,-a])}
  // Sweep a closed, slightly corrugated silhouette through a set of
  // cross-sections. The darker seam wanders from one hem to the next.
  function volume(at,rows,n=10){
    let prev;
    for(const [Y,W,D,Z,U,C,flute=0,slope=0] of rows){
      const ring=[];
      for(let j=0;j<n;j++){
        const theta=turn*j/n,dx=sin(theta),dz=-cos(theta);
        const t=1+flute*sin(theta*5.+i*.92);
        ring.push(at(U+dx*W*t,Y+slope*dx+flute*.028*cos(theta*3),Z+dz*D*t));
      }
      if(prev)for(let j=0;j<n;j++){
        const k=(j+1)%n,shade=.77-.34*sin(turn*(j+.5)/n-.48)+.09*sin(j*4.62+i);
        p.quad(prev.ring[j],prev.ring[k],ring[k],ring[j],mul(prev.c,shade),mul(C,shade));
      }
      prev={ring,c:C};
    }
  }
  const stride=ice?[.22,.084,.093,.08,.26,.18,.08,.17][i]:hunt?.138-.027*i:elder?.075:small?.023:0;
  const lean=ice?[.174,.054,.096,.15,.179,.063,.071,.133][i]:hunt?.085+i*.024:fire?.103:elder?.178:giver?.128:child?.036:.049;
  const reach=ice?(.028+.034*sin(3*i))*handed:0;
  for(const s of [-1,1]){
    const rear=s===handed;
    const spread=ice&&rear?(skirt?.034:.105)*handed:0;
    const foot=P(.079*s+spread,.032+(ice&&rear?stride*.56:0),stride*(rear?1:-.48));
    const knee=P(.065*s+spread*.63,.26+(ice&&rear?.043:0),-(skirt?.014:.043)+stride*(rear?.34:-.66));
    const breech=hunt?0x352923:i%2?0x36312b:0x493220;
    const hip=P(.063*s,.46,0);
    // Omit the fully hidden breeches under the long skirts.
    if(!skirt)pole(hip,knee,.067,breech,.046);
    pole(knee,foot,.044,tar,.028);
    if(hunt){
      const cover=foot.map((v,k)=>v*.56+.44*knee[k]);
      pole(knee,cover,.045,0x443020,.037);
      pole(cover,foot,.04,0x2d241d,.036);
    }
    if(!skirt)pole(knee,P(.068*s+spread*.72,.226+(ice&&rear?.043:0),-.041+stride*(rear?.43:-.64)),.05,bark,.045);
    const toe=[foot[0]+b*h*.077,foot[1]-.009*h,foot[2]-a*h*.077];
    pole(foot,toe,.038,hunt?0x47352c:tar,.029);
    oval(toe,.034,.027,.05,tar);
    if(ice){
      const end=(l,v)=>[foot[0]+b*l*h,foot[1]-v*h,foot[2]-a*l*h];
      pole(end(-.049,.039),end(.116,.039),.006,0xc9bd9c,.008,4);
      pole(end(.116,.039),end(.147,.017),.008,0xb2a17c,.003,4);
    }
  }
  const hem=skirt?.173:hunt?.313:ice?.368:.271,flare=skirt?.224:hunt?.175:.156;
  const billow=ice?(skirt?.019:.015):hunt?-.018:-.01;
  volume(P,[
    [hem,0,0,billow,0,edge],
    [hem,flare,flare*.87,billow,0,edge,.077,.014*handed],
    [hem+.019,flare+.001,flare*.878,billow,0,coat,.067,.014*handed],
    [.49,.127,.102,-.003,0,coat,.063],
    [.577,.097,.084,-.28*lean,reach*.25,edge],
    [.68,.132,.093,-.57*lean,reach*.7,coat,.04],
    [.764,hunt?.168:.146,hunt?.113:.094,-.9*lean,reach,fold,.02,-reach*.35],
    [.824,.071,.054,-lean,reach,coat]
  ],12);
  for(const s of [-1,1]){
    const F=(l,v,w)=>P(s*l,v,w);
    line(F(.034,.535,-.071-.18*lean),F(.097,hem+.037,billow-.697*flare),.002,fold,.007);
    line(F(.119*.65,.483,.081),F(flare*.58,hem+.024,billow+.695*flare),.008,edge,.001);
  }
  volume(P,[[.542,.117,.103,-.203*lean,.2*reach,tar],[.575,.111,.094,-.267*lean,.24*reach,bark]],10);
  // Wool catches snow along the shoulders. A broken seam falls towards
  // the waist, then opens into a different set of folds below the belt.
  for(const s of [-1,1]){
    const lapel=(u,v,r)=>P(s*u+reach*(v-.5)*3,v,-lean*(v-.51)*3.2+r);
    line(lapel(.111,.764,-.068),lapel(.016,.704,-.102),.008,edge,.003);
    line(lapel(.012,.692,-.104),lapel(.016,.596,-.093),.004,edge,.001);
    line(lapel(.038,.581,-.096),lapel(.105,.615,-.059),.004,fold,.002);
    line(lapel(.061,.771,.106),lapel(.089,.646,.069),.008,edge,.002);
    if(!coif)line(P(.129*s,hem+.028,billow-.084),P(.02*s,.473,-.12),.006,edge,.001);
    line(P(.056*s,hem+.024,billow+flare*.85),P(.043*s,.47,.105),.008,edge,.002);
    line(P(.031*s,hem+.021,billow+flare*.9),P(.041*s,.467,.104),.004,fold,.001);
  }
  for(let j=0;j<4;j++){
    const v=.595+j*.038;
    oval(P(.011*handed+reach*(v-.5)*3,v,-lean*(v-.51)*3.2-.108),.006,.006,.003,hunt?0x94744c:0xa87844);
  }
  pole(P(reach*.23-.021,.561,-.24*lean-.113),P(reach*.23+.013,.561,-.24*lean-.113),.012,0xb8893c,.01,4);
  if(coif){
    for(const s of [-1,1]){
      const high=P(0,.541,-.22*lean-.106),low=P(-.008,.198,billow-.211);
      p.quad(high,P(s*.066,.541,-.21*lean-.081),P(s*.121,.214,billow-.146),low,0x877862,0xbfa887);
      line(high,P(.046*s,.207,billow-.194),.004,0xdbceb1,.007);
    }
  }
  const palm=(s)=>{
    const forward=s===handed;
    if(hunt)return forward?[.221,.699-i*.039,-lean-.137]:[.196,.476,.089];
    if(giver)return s<0?[.037,.582,-.237]:[.106,.549,-.131];
    if(child)return [.062,s<0?.637:.689,-.19];
    if(neighbour&&i===7&&s<0)return [.105,.56,-.107];
    if(elder)return forward?[.167,.523,-.345]:[.063,.59,-.267];
    if(ice){
      const open=[.322,.262,.351,.245,.201,.266,.179,.306][i];
      const lift=[.68,.78,.825,.604,.649,.89,.479,.776][i];
      return [open,forward?lift:1.413-lift,-lean+(forward?-.148:.215)];
    }
    if(fire)return [.078,.652+s*.036,-.372];
    if(i%4===0&&forward)return [.31,.828,-.198];
    if(i%4===2&&forward)return [.09,.865,-.186];
    return [.042,.53+.024*s,-.174];
  };
  for(const s of [-1,1]){
    const [dx,v,w]=palm(s);
    const shoulder=P(s*.119+reach,.745,-.85*lean),hand=P(s*dx+reach,v,w);
    const elbow=P(s*(.154+dx*.193)+reach,(.745+v)*.5-(v>.6?.079:.016),w*.41-.19*lean+.032);
    pole(shoulder,elbow,.063,coat,.049);oval(shoulder,.061,.055,.064,coat);
    pole(elbow,hand,.051,coat,.028);oval(elbow,.052,.053,.052,edge);
    line(shoulder,elbow,.011,fold,.002);
    const wool=(p,u)=>[p[0]+u*s*a*h,p[1]+h*u*.26,p[2]+u*s*b*h];
    line(wool(shoulder,.061),wool(elbow,.051),.006,fold,.002);
    line(wool(elbow,.049),wool(hand,.023),.006,edge,.002);
    const wrinkle=hand.map((d,k)=>d*.56+.44*elbow[k]);
    line(wool(elbow,.05),wool(wrinkle,.036),.003,fold,.009);
    line(wool(shoulder,.062),wool(shoulder,.037).map((v,k)=>v+(k===1?.036:0)*h),.002,0xb69b77,.005);
    const cuff=hand.map((d,k)=>d*.8+.2*elbow[k]);
    pole(cuff,hand,.037,edge,.031);
    const knuckle=fire?0xd5813c:small?0xb7714d:0x834f31;
    oval(hand,.032,.035,.038,hunt?tar:knuckle);
    if(elder&&s===handed){
      const cane=P(s*.19,.007,-.44);
      pole(hand,cane,.012,0x4c3826,.008,5);
      oval(hand,.046,.017,.024,0x39251a);
    }
    if(giver&&s<0){
      // A child has stopped by the ice. A little bird takes a crumb
      // from the woodcutter's glove, just above the child's fingertips.
      const bird=(u,v,w)=>P(s*dx+u,v+.622,-.237+w);
      for(const toe of [-1,1])pole(bird(toe*.011,.016,0),bird(toe*.013,-.012,-.022),.003,tar,.002,3);
      oval(bird(0,.026,0),.032,.04,.055,0x81321c);
      oval(bird(0,.056,-.033),.029,.026,.031,0x33231b);
      pole(bird(0,.057,-.054),bird(0,.053,-.09),.008,0x56372a,.001,4);
      p.tri(bird(-.012,.041,.024),bird(.016,.045,.02),bird(.001,.062,.105),tar,0x442d1a);
      for(const wing of [-1,1]){
        oval(bird(wing*.024,.061,-.044),.005,.004,.004,0xffddb5);
        p.tri(bird(.031*wing,.05,-.008),bird(.031*wing,.016,.005),bird(.013*wing,.047,.061),tar,bark);
      }
    }
    const thumb=P(s*dx+reach-.024*s,v+.016,w-.018);
    oval(thumb,.014,.017,.024,hunt?0x3a291f:0x935839);
    if(kind==='shore'&&s===handed&&i%4===0){
      pole(hand,P(s*(dx+.046)+reach,v+.035,w-.062),.01,0x985938,.006,4);
    }
    if(hunt&&s===handed){
      const staff=t=>P(s*(dx-.47*t)+reach,v+t,w+.61*t);
      pole(staff(-.56),staff(.54),.014,0x321f14,.009,5);
      line(staff(.14),staff(.539),.003,0xa57438,.001);
      pole(staff(.489),staff(.521),.015,bark,.014,5);
      pole(staff(.536),staff(.624),.019,tar,.001,4);
    }
  }
  if(hunt){
    const B=(u,v,w)=>P(handed*u,v,w);
    pole(B(.131,.765,-.74*lean),B(-.14,.499,.108),.019,tar,.021);
    line(B(.09,.789,.058-lean),B(-.136,.51,.117),.022,0x724629);
    oval(B(-.141,.483,.102),.083,.112,.058,0x6a4228);
    pole(B(-.184,.552,.126),B(-.083,.521,.152),.033,0x986135,.028);
    oval(B(-.127,.485,.159),.012,.013,.012,0xae853d);
    // A stitched satchel with a loop of rope, and the low slouch
    // of a hunter's leather mantle across the shoulder blades.
    line(B(.115,.781,.092-lean),B(-.118,.536,.139),.027,tar,.019);
    line(B(.103,.765,.098-lean),B(-.126,.537,.145),.011,0x62442d,.008);
    line(B(.077,.784,-.138-lean),B(-.081,.557,-.11-lean*.29),.014,tar,.019);
    for(let j=0;j<9;j++){
      const fibre=u=>B(-.128+.056*sin(u),.42+.061*cos(u),.164);
      line(fibre(j*turn/9),fibre((j+1)*turn/9),.005,0xb9864c);
    }
  }
  volume(P,[[.771,.141,.113,-.94*lean,reach,edge],[.805,.13,.109,-lean,reach,collar,0,.026*handed],[.844,.076,.083,-lean-.021,reach,collar]],10);
  if(marked||ice&&i===5){
    const tip=marked?.425:.218,cloth=marked?0xb73814:collar;
    p.quad(P(0,.813,.07-lean),P(0,.769,.07-lean),P(-.073,.774,.194),P(-.063,.834,.196),cloth);
    p.quad(P(-.073,.774,.194),P(-.063,.834,.196),P(.018,.751,tip),P(-.009,.692,tip-.016),cloth,mul(cloth,.59));
  }
  // The head is turned independently of the body. Under a deep brim,
  // two strokes for the eyes, an ochre nose and a dab of cold burnt red.
  const phi=giver?-.041:child?.19:hunt?.16-.255*i:(small?.51:.34)*handed;
  const c=cos(phi),d=sin(phi),k=small?1.135:elder?.94:1;
  const head=(u,v,w)=>P(reach+k*(c*u-d*w),.907+(v-.907)*k-(giver||elder?-.34:child?.31:hunt?-.22:.07)*w,-lean-.043+k*(d*u+c*w));
  const flesh=fire?0xe2924c:skins[(hunt?i+1:i)%4],cheek=tint(flesh,0xba4627,.53);
  const hair=elder?0xb2a589:hunt?(i===1?0x4c2b1d:i===2?0x30271c:0x794229):bark;
  const beard=hunt||elder||neighbour&&i===8;
  const jaw=beard?hair:mul(flesh,.59);
  volume(head,[
    [.821,.023,.042,-.011,0,jaw],[.848,small?.049:beard?.064:.055,.058,-.009,0,jaw],
    [.887,.069,.073,0,0,flesh],[.924,.068,.071,.002,0,0xb1774f],
    [.971,.059,.067,.008,0,bark]
  ]);
  const H=(u,v,w,U,V,W,r,color,R)=>p.dash(head(u,v,w),head(U,V,W),h*r,color,h*R,color,[b*c+a*d,0,b*d-a*c]);
  for(const s of [-1,1]){
    const lift=s*handed*(i%3)*.00096;
    H(.009*s,.904+lift,-.073,.031*s,.909+lift,-.068,.003,0x633922,.005);
    H(.031*s,.909+lift,-.068,.049*s,.903+lift,-.054,.005,0x533321,.001);
    H(.013*s,.891+lift,-.074,.036*s,.892+lift,-.066,.003,0xe4be82,.004);
    H(.013*s,.892+lift,-.075,.027*s,.895+lift,-.072,.002,0x2d1f17,.003);
    H(.027*s,.895+lift,-.072,.041*s,.891+lift,-.063,.003,0x351e15,.001);
    H(.024*s,.894+lift,-.074,.027*s,.888+lift,-.072,.004,0x311a11,.003);
    H(.018*s,.879,-.073,.052*s,.871,-.053,.005,cheek,.008);
    H(.024*s,.883,-.073,.04*s,.88,-.065,.002,0xdf9357,.003);
    H(.009*s,.872,-.084,.014*s,.87,-.077,.002,0x733c25,.001);
    H(.062*s,.92,-.029,.065*s,.87,-.019,.008,bark,.005);
    if(!coif){
      oval(head(.066*s,.881,-.002),.013,.018,.012,cheek);
      for(let j=0;j<4;j++){
        const z=.026*j-.012;
        H(.07*s,.926,z,.069*s,.857+.006*cos(j*2.7),z-.013,.012,hair,.004);
      }
    }
    H(.061*s,.889,-.05,.059*s,.87,-.05,.005,hair,.001);
    H(.02*s,.892+lift,-.077,.021*s,.894+lift,-.077,.0016,0xffdf98,.001);
    if(!small){
      H(.041*s,.887,-.066,.054*s,.89,-.055,.0017,0x865037,.001);
      H(.019*s,.865,-.072,.022*s,.855,-.069,.0016,0x8c4e31,.001);
    }
  }
  const tip=head(0,small?.881:.874,small?-.089:elder?-.111:-.099);
  for(const s of [-1,1])p.tri(head(0,.906,-.073),head(s*.014,.87,-.074),tip,s===1?0xa4623a:flesh,0xeab07a);
  H(-.019,.858,-.07,.002,.859,-.072,.001,0x632819,.003);
  H(.002,.859,-.072,.021,.857+(i%3)*.001,-.07,.003,0x632819,.001);
  H(-.012,.854,-.07,.012,.853,-.07,.002,0xd18c64,.001);
  if(beard){
    const len=elder?.04:hunt?i*.014:.011;
    const tuft=head(.012*handed,.816-len,-.083-len*.28);
    for(const side of [-1,1]){
      const cheek=head(side*.061,.88,-.038),corner=head(side*.054,.835,-.044);
      p.tri(cheek,corner,tuft,hair,mul(hair,.58));
      p.tri(cheek,head(0,.849,-.075),tuft,hair,mul(hair,.87));
      H(.005*side,.865,-.079,.042*side,.851,-.065,.005,mul(hair,.53),.003);
    }
    for(let j=-5;j<=5;j++){
      const side=j*.01;
      H(side,.85+side*side*6,-.076+side*side*6,.007+side*.61,.811-len+side*side*8,-.091+side*side*6,.0023,mul(hair,j%2?.62:1.67),.0007);
    }
  }
  const cap=coif?snow:marked?0xac3317:caps[i%4],brim=coif?.084:hunt?.118:small?.077:.094;
  const peak=coif?.007:i%3===0?.025:i%3===1?-.012:.006;
  volume(head,[
    [.928,0,0,.008,0,tar],[.924,brim,brim+.006,-.007,0,coif?0xb49b77:tar,0,.011*handed],
    [.936,brim,brim+.006,-.007,0,cap,0,.012*handed],
    [.946,.085,.088,.008,0,mul(cap,1.5)],
    [.972,.091,.083,.012,.013*handed,cap,0,-.015*handed],
    [1.01+peak,.028,.034,.024,.021*handed,mul(cap,1.45)],
    [1.014+peak,0,0,.024,.021*handed,cap]
  ]);
  for(const s of [-1,1]){
    // Round the close-fitting linen around the nape, clear of the ear
    // and cheek. The dark lower edge of the cap is visible from behind.
    for(let j=0;j<5;j++){
      const veil=(k,v)=>{
        const t=k*.357;
        const width=v?.081:coif?.084:.071;
        return head(s*width*sin(t),v?.948:.828+.019*k/5+.011*cos(8*t+i),width*cos(t)+.002);
      };
      p.quad(veil(j,1),veil(j+1,1),veil(j+1,0),veil(j,0),coif?snow:bark,coif?0xc7b99b:tar);
    }
    if(coif)p.tri(head(s*.074,.927,-.054),head(s*.09,.929,.04),head(.095*s,.834,.015),snow,0xdfd5bc);
    for(let j=0;j<4;j++){
      const n=(j+.37)*.31,dy=.024*sin(i+j*3.4);
      const hairline=(u,y,r)=>head(s*r*sin(u),y,r*cos(u)+.004);
      const sheen=coif?0xbaa582:mul(hair,j%2?.54:1.55);
      p.tri(hairline(n,.917,.084),hairline(n+.175,.881,.085),hairline(n+.09,.822+dy,.079),sheen,mul(sheen,.77));
    }
  }
  for(let j=-3;j<=3;j++){
    const q=.021*j;
    H(q,.942,-.094+q*q*4.1,q+.018,.952,-.091+(q+.018)**2*4.3,.0013,coif?0xb7a787:0x77523c,.003);
  }
  if(hunt&&i===0||ice&&i===4){
    const pluck=(t,q=0)=>head(.072+.063*t+q,.942+.139*t-.038*t*t,.022+.091*t);
    for(let j=0;j<9;j++){
      const t=j/9;
      p.tri(pluck(t),pluck(t+.16),pluck(t+.143,-.026*(1-t)),0xb3985d,0xc1aa77);
      p.tri(pluck(t),pluck(t+.14),pluck(t+.121,.023*(1-t)),0x6a5334,0x967243);
      pole(pluck(t),pluck(t+.13),.002,bark,.0018,3);
    }
  }
}
