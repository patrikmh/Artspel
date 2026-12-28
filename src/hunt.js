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
  const coat=mul(fabric,hunt?1.34:1.28),edge=mul(coat,.42),fold=mul(coat,1.58);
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
  const stride=ice?[.22,.084,.093,.08,.26,.18,.08,.17][i]:hunt?.101:0;
  const lean=ice?[.174,.054,.096,.15,.179,.063,.071,.133][i]:hunt?.069+i*.029:kind==='warm'?.103:.036;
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
    if(!skirt)pole(knee,P(.068*s+spread*.72,.226+(ice&&rear?.043:0),-.041+stride*(rear?.43:-.64)),.05,bark,.045);
    const toe=[foot[0]+b*h*.077,foot[1]-.009*h,foot[2]-a*h*.077];
    pole(foot,toe,.038,tar,.029);
    oval(toe,.034,.027,.05,tar);
    if(ice){
      const end=(l,v)=>[foot[0]+b*l*h,foot[1]-v*h,foot[2]-a*l*h];
      pole(end(-.049,.039),end(.116,.039),.006,0xc9bd9c,.008,4);
      pole(end(.116,.039),end(.147,.017),.008,0xb2a17c,.003,4);
    }
  }
  const hem=skirt?.173:hunt?.313:ice?.368:.271,flare=skirt?.224:hunt?.175:.156;
  const billow=ice?(skirt?-.016:.005):hunt?-.028:-.01;
  volume(P,[
    [hem,0,0,billow,0,edge],
    [hem,flare,flare*.87,billow,0,edge,.077,.014*handed],
    [hem+.019,flare+.001,flare*.878,billow,0,coat,.067,.014*handed],
    [.49,.127,.102,-.003,0,coat,.063],
    [.577,.097,.084,-.28*lean,reach*.25,edge],
    [.68,.132,.093,-.57*lean,reach*.7,coat,.04],
    [.764,.146,.094,-.9*lean,reach,fold,.02,-reach*.35],
    [.824,.071,.054,-lean,reach,coat]
  ],12);
  for(const s of [-1,1]){
    const F=(l,v,w)=>P(s*l,v,w);
    line(F(.034,.535,-.071-.18*lean),F(.097,hem+.037,billow-.697*flare),.002,fold,.007);
    line(F(.119*.65,.483,.081),F(flare*.58,hem+.024,billow+.695*flare),.008,edge,.001);
  }
  volume(P,[[.542,.117,.103,-.203*lean,.2*reach,tar],[.575,.111,.094,-.267*lean,.24*reach,bark]],10);
  if(coif){
    for(const s of [-1,1]){
      const high=P(0,.541,-.22*lean-.106),low=P(-.008,.198,billow-.211);
      p.quad(high,P(s*.066,.541,-.21*lean-.081),P(s*.121,.214,billow-.146),low,0x877862,0xbfa887);
      line(high,P(.046*s,.207,billow-.194),.004,0xdbceb1,.007);
    }
  }
  const palm=(s)=>{
    const forward=s===handed;
    if(hunt)return forward?[.221,.699,-lean-.137]:[.185,.477,.076];
    if(ice){
      const open=[.322,.262,.351,.245,.201,.266,.179,.306][i];
      const lift=[.68,.78,.825,.604,.649,.89,.479,.776][i];
      return [open,forward?lift:1.413-lift,-lean+(forward?-.148:.215)];
    }
    if(kind==='warm')return [.078,.652+s*.036,-.372];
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
    const cuff=hand.map((d,k)=>d*.8+.2*elbow[k]);
    pole(cuff,hand,.037,edge,.031);oval(hand,.032,.035,.038,hunt?tar:0x643e29);
    const thumb=P(s*dx+reach-.024*s,v+.016,w-.018);
    oval(thumb,.014,.017,.024,hunt?0x3a291f:0x935839);
    if(kind==='shore'&&s===handed&&i%4===0){
      pole(hand,P(s*(dx+.046)+reach,v+.035,w-.062),.01,0x985938,.006,4);
    }
    if(hunt&&s===handed){
      const staff=t=>P(s*(dx-.47*t)+reach,v+t,w+.61*t);
      pole(staff(-.485),staff(.54),.014,0x321f14,.009,5);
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
  }
  volume(P,[[.771,.141,.113,-.94*lean,reach,edge],[.805,.13,.109,-lean,reach,collar,0,.026*handed],[.844,.076,.083,-lean-.021,reach,collar]],10);
  if(marked||ice&&i===5){
    const tip=marked?.425:.218,cloth=marked?0xb73814:collar;
    p.quad(P(0,.813,.07-lean),P(0,.769,.07-lean),P(-.073,.774,.194),P(-.063,.834,.196),cloth);
    p.quad(P(-.073,.774,.194),P(-.063,.834,.196),P(.018,.751,tip),P(-.009,.692,tip-.016),cloth,mul(cloth,.59));
  }
  // The head is turned independently of the body. Under a deep brim,
  // two strokes for the eyes, an ochre nose and a dab of cold burnt red.
  const phi=(small?.51:.34)*handed,c=cos(phi),d=sin(phi),k=small?1.1:1;
  const head=(u,v,w)=>P(reach+k*(c*u-d*w),.907+(v-.907)*k-(hunt?-.22:.07)*w,-lean-.043+k*(d*u+c*w));
  const flesh=skins[(hunt?i+1:i)%4],cheek=tint(flesh,0xba4627,.42),jaw=hunt?bark:mul(flesh,.62);
  volume(head,[
    [.821,.023,.042,-.011,0,jaw],[.848,.056,.058,-.009,0,jaw],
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
    if(!coif)oval(head(.066*s,.881,-.002),.013,.018,.012,cheek);
  }
  const tip=head(0,.875,-.101);
  for(const s of [-1,1])p.tri(head(0,.906,-.073),head(s*.014,.87,-.074),tip,s===1?0xa4623a:flesh,0xeab07a);
  H(-.019,.858,-.07,.002,.859,-.072,.001,0x632819,.003);
  H(.002,.859,-.072,.021,.857+(i%3)*.001,-.07,.003,0x632819,.001);
  H(-.012,.854,-.07,.012,.853,-.07,.002,0xd18c64,.001);
  if(hunt&&!small){
    p.tri(head(-.047,.852,-.055),head(.049,.852,-.055),head(.014,.805,-.052),0x794329,bark);
    H(-.029,.86,-.069,.029,.861,-.068,.003,0x442f22,.004);
    for(let j=-4;j<=4;j++){
      H(.01*j,.852,-.063,.005+.008*j,.829+.002*Math.abs(j),-.068,.002,j%2?0x402a1c:0x88502c,.001);
    }
  }
  const cap=coif?snow:marked?0xac3317:caps[i%4],brim=coif?.084:hunt?.118:.095;
  volume(head,[
    [.928,0,0,.008,0,tar],[.924,brim,brim+.006,-.007,0,coif?0xb49b77:tar,0,.011*handed],
    [.936,brim,brim+.006,-.007,0,cap,0,.012*handed],
    [.946,.085,.088,.008,0,mul(cap,1.5)],
    [.972,.091,.083,.012,.013*handed,cap,0,-.015*handed],
    [1.01,.028,.034,.024,.021*handed,mul(cap,1.45)],
    [1.014,0,0,.024,.021*handed,cap]
  ]);
  for(const s of [-1,1]){
    // Round the close-fitting linen around the nape, clear of the ear
    // and cheek. The dark lower edge of the cap is visible from behind.
    for(let j=0;j<5;j++){
      const veil=(k,v)=>{
        const t=k*.357;
        return head(s*.081*sin(t),v?.948:.829+.022*k/5,.089*cos(t)+.002);
      };
      p.quad(veil(j,1),veil(j+1,1),veil(j+1,0),veil(j,0),coif?snow:bark,coif?0xc7b99b:tar);
    }
    if(coif)p.tri(head(s*.074,.927,-.054),head(s*.09,.929,.04),head(.104*s,.82,.013),snow,0xdfd5bc);
  }
  for(let j=-3;j<=3;j++){
    const q=.021*j;
    H(q,.942,-.094+q*q*4.1,q+.018,.952,-.091+(q+.018)**2*4.3,.0013,coif?0xb7a787:0x77523c,.003);
  }
  if(ice)for(let j=0;j<12;j++){
    const rim=a=>P(.155*cos(a),.001,.214*sin(a)+stride*.19);
    p.tri(rim(j*turn/12),rim((j+1)*turn/12),P(0,.001,0),0x586354,0x364337);
  }
}
