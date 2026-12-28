import * as T from 'three';
// Portraits use the traveller's neck and blinking eyes. Only the canvas
// versions use this study. The museum keeps its original head and hair.
const {sin,cos,abs,min,max,exp,sqrt,PI}=Math;
const sat=x=>max(0,min(1,x)),lerp=(a,b,t)=>a+(b-a)*t;
const patch=(x,y)=>exp(-x*x-y*y);

// The underpainting follows the sockets, bridge and chin. Sharing this
// surface between the planes of colour and the line drawing keeps even
// the far eyelid on the head in a three-quarter view.
const rows=[
 [.021,.012,.077],[.026,.028,.088],[.034,.041,.096],[.046,.054,.099],
 [.053,.061,.099],[.060,.065,.102],[.066,.068,.103],[.071,.071,.102],
 [.078,.074,.101],[.085,.076,.102],[.09,.078,.103],[.095,.079,.103],
 [.10,.081,.103],[.106,.084,.103],[.112,.086,.102],[.119,.087,.101],
 [.125,.087,.101],[.132,.087,.1],[.138,.086,.1],[.144,.086,.1],
 [.152,.086,.1],[.162,.087,.103],[.172,.088,.103],[.184,.089,.101],
 [.207,.089,.097],[.232,.083,.086],[.259,.068,.069],[.282,0,0]
];
function front(x,y){
 const a=abs(x);
 return .009*patch((a-.035)/.022,(y-.141)/.014)
   -.0038*patch((a-.044)/.029,(y-.112)/.014)
   -.0056*patch((a-.033)/.029,(y-.16)/.009)
   -.015*patch(x/.009,(y-.119)/.032)
   -.013*patch(x/.012,(y-.102)/.008)
   -.0088*patch((a-.012)/.006,(y-.097)/.006)
   -.003*patch(x/.03,(y-.071)/.013);
}
function surface(x,y){
 const i=rows.findIndex(r=>r[0]>=y);
 const [lo,w,d]=rows[i-1],[hi,r,s]=rows[i],u=(y-lo)/(hi-lo);
 return front(x,y)-lerp(d,s,u)*sqrt(max(0,1-(x/lerp(w,r,u))**2));
}
// cool reflected shadow, flesh, high light, cheek, contour, iris, lip, lid
const palette={
 1:[0x444c6b,0xd79058,0xffdf8c,0xbd5032,0x211c34,0x2d6875,0xa54233,0x944233],
 2:[0x776b9d,0xf5b395,0xffecc6,0xe68891,0x423045,0x387880,0xc45e76,0xa16977],
 3:[0x593426,0xc58658,0xffcd8d,0xbd603d,0x231818,0x51483a,0x89382a,0x84472d],
 5:[0x534143,0xe8a375,0xffe6a4,0xcb7650,0x2e1c21,0x735333,0xb64335,0x883528]
};
// A gust pushes the locks sideways at the nape, but leaves the part
// on the scalp. Apply the same offset to the threads that move in the wind.
export function comb(p,i,x,y,z,mode){
 const tail=sat((z+.035)*14)*sat((.176-y)*7.5);
 const fall=.022*sin(28*x+22*z)+.011*sin(69*x-11*z);
 const height=sat((y-.244)*13);
 const sweep=mode===5?.044:mode===3?.006:.026;
 p[i]=x*(.96-.087*height)-sweep*tail+.006*sin(31*y);
 p[i+1]=y+tail*(fall-(mode===5?.044:.017))-.022*height;
 p[i+2]=z+(.026+.01*sin(32*x))*tail;
}
export function portrait(base,mode,Surface,rgb){
 const s=new Surface(),colors=palette[mode],paints=colors.map(rgb);
 const [shade,skin,sun,rose,ink,iris,lip,lid]=colors;
 const oil=mode===1,pond=mode===2,frost=mode===3;
 const eyes=base.userData.pigment==='eyes';
 const stroke=(points,w,c)=>s.tube(points.map(([x,y,d=.002])=>[x,y,surface(x,y)-d]),w,c,5);
 if(eyes){
   for(const side of [-1,1]){
     const x=.034*side-.0009,y=.136;
     // A small almond, with the top of the iris concealed under the lid.
     s.net(12,5,(u,v)=>{
       const q=u*2-1,a=x+.0175*q,b=y+.0017*side*q+(v-.41)*.014*(1-q*q);
       return [a,b,surface(a,b)-.0027-.003*(1-q*q),frost?0xcb9e72:0xd9b89d,u*.04,v*.02]
     });
     for(const [w,h,dx,dy,p,c] of [
       [.0079,.0069,0,.001,.0062,ink],[.0067,.0056,0,.0007,.0067,iris],
       [.0047,.0049,.0002,.0014,.0072,ink],[.002,.0016,.002,.003,.0078,0xffebc3]
     ])s.net(12,2,(u,v)=>{
       const a=x+dx+w*v*cos(2*PI*u),b=y+dy+h*v*sin(2*PI*u);
       return [a,b,surface(a,b)-p,c,a,b]
     });
   }
   for(let j=1;j<s.p.length;j+=3)s.p[j]-=.136;
 }else{
   s.net(68,rows.length-1,(u,v,j)=>{
     const [y,w,d]=rows[j],a=(u*2-1)*PI,x=-sin(a)*w;
     const z=-cos(a)*d+front(x,y)*sat(3*cos(a));
     const side=abs(x);
     const turn=lerp(.38,.05,sat((y-.062)*13));
     const angle=lerp(.51,-.47,sat((y-.106)*25));
     return [x,y,z,skin,4*(x*turn+y+angle*side+.008*sin(54*x+19*y)),4.9*x+.83*y+1.3*z]
   });
   for(let j=0;j<s.p.length;j+=3){
     const x=s.p[j],y=s.p[j+1],z=s.p[j+2],a=abs(x);
     const orbit=patch((a-.036)/.028,(y-.141)/.016);
     const blush=patch((a-.048)/.021,(y-.109)/.015);
     const shadow=sat(.455+4.4*x+(.093+z)*4+.46*orbit+.32*sat((.052-y)*42)+.47*sat((y-.162)*34));
     const lit=sat(.11-3*x+.67*patch((x+.005)/.008,(y-.119)/.032)+.27*blush
       +.35*patch((x+.029)/.024,(y-.163)/.009)+.23*patch((x+.013)/.022,(y-.047)/.012));
     const impasto=oil?.13*sin(379*y+133*a+sin(93*a)*4)+.083*sin(429*x+24*y):0;
     for(const [k,axis] of ['r','g','b'].entries()){
       const colour=lerp(paints[1][axis],paints[3][axis],blush*.72);
       const value=lerp(lerp(colour,paints[0][axis],shadow),paints[2][axis],lit*(1-shadow));
       s.c[j+k]=value*(1+impasto)
     }
   }
   s.loft([[-.08,.063,.065,0,.01,shade],[.037,.048,.052,0,.01,lid],[.121,.056,.06,0,.017,shade]],skin);
   for(const side of [-1,1]){
     const line=(data,w,c)=>stroke(data.map(([x,...t])=>[x*side,...t]),w,c);
     s.oval(.084*side,.112,.002,.014,.026,.014,skin)
      .oval(.094*side,.114,-.002,.005,.015,.008,lid);
     const a=side<0?.003:0;
     line([[.012,.158+a],[.024,.164+a],[.04,.166+a],[.054,.163],[.067,.154]],
       [.0007,.0043,.004,.0024,.0002],ink);
     line([[.014,.14],[.024,.147],[.038,.149],[.05,.146],[.057,.14]],
       [.0001,.001,.0018,.001,.0001],lid);
     line([[.014,.135,.004],[.024,.141,.007],[.035,.144,.007],[.046,.143,.006],[.058,.14]],
       [.0001,.002,.0028,.0023,.0001],ink);
     line([[.016,.134,.003],[.034,.13,.005],[.045,.132,.004],[.052,.136]],
       [.0002,.0011,.0013,.0001],lid);
     line([[.003,.094],[.009,.095],[.014,.095],[.017,.098]],
       [.0001,.0018,.0014,.0001],ink);
     if(oil||pond){
       // Short touches on the plane of the cheekbone follow the light.
       // Scatter the ends so the individual dabs dissolve into the skin.
       for(let i=0;i<19;i++){
         const x=.025+.029*(.5+.5*sin(i*7.124+side));
         const y=.093+i*.00165+.005*cos(i*4.363);
         const u=.009+.005*sin(4*i);
         const dy=.005+.003*sin(.23*i);
         line([[x-.004,y-.003],[x+.003,y],[x+u,y+dy]],
           [.0001,.0011,.0002],[lid,skin,rose,skin,skin,sun,rose][i%7]);
       }
     }
   }
   stroke([[-.004,.151],[-.006,.125],[-.005,.111],[-.004,.104]],
     [.0002,.0012,.0014,.0002],sun);
   stroke([[-.024,.069],[-.009,.072],[0,.071],[.008,.072],[.024,.066]],
     [.0003,.0033,.0026,.0033,.0003],lip);
   stroke([[-.017,.068],[0,.065],[.019,.067]],[.0005,.0039,.0005],rose);
   stroke([[-.025,.069],[-.011,.069,.005],[0,.068,.006],[.012,.069,.005],[.024,.066]],
     [.0004,.0018,.0014,.0015,.0002],ink);
   stroke([[-.012,.056],[.004,.055],[.014,.057]],[.0001,.00085,.0001],lid);
 }
 const strokes=s.p.length/3;
 if(!eyes){
   // Borrow the actual lock paths from the museum, brushed back into an
   // asymmetric mass. A longer taper lets the nape overlap the scarf.
   const {position,color,uv}=base.attributes,start=base.userData.brow;
   const shadow=oil?[.016,.016,.042]:pond?[.08,.047,.097]:[.019,.008,.006];
   for(let i=start;i<position.count;i++){
     const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
     const tail=sat((.176-y)*7.5)*sat((z+.035)*14);
     comb(s.p,s.p.length,x,y,z,mode);
     const b=color.getX(i),u=uv.getX(i),v=uv.getY(i);
     const warm=sat(b*(oil?2.45:1.55));
     const light=(.67+.26*sin(12*x-23*z)+.23*cos(y*46+x*14))*(1-.44*tail);

     s.c.push(shadow[0]+light*warm,shadow[1]+light*warm*.43,shadow[2]+light*warm*.12);
     s.uv.push(u*2.7+.012*sin(53*v),v*1.73+.55*x)
   }
   for(const i of base.index.array)if(i>=start)s.i.push(i+strokes-start);
   // Pick out the longer locks with alternating highlights and shadows.
   // Their paths turn with the head, curving from the crown around the ear.
   const streaks=oil?[0xe9b657,0x331f26,0x426485,0x945336,0xb37638]:
     pond?[0xe4c393,0x724d47,0x977492,0x97a8b7,0xd69d7d]:
     frost?[0x7d4426,0x2c1813,0x412620,0x553320]:
     [0x6a3621,0x2c1a14,0xb67334,0x453132];
   for(let i=0;i<21;i++){
     const lock=[],width=[],a=2.96*(i/20-.5);
     for(let j=0;j<=12;j++){
       const t=j/12,dir=a+.23*sin(5*t+i*.7)-.16*(1-t);
       const r=.06+.099*sin(t*2.35)+.006*cos(i*12+4*t);
       const y=.293-.285*t**1.18+.025*sin(i*1.76)*t;
       const x=sin(dir)*r*(.889+.055*t)-.013*t;
       const z=cos(dir)*r+.006+.014*t;
       const q=[];
       comb(q,0,x,y,z,mode);
       lock.push(q);
       width.push(.0001+(.0036+.002*sin(i*1.75))*sin(PI*t));
     }
     s.tube(lock,width,streaks[i%streaks.length],4)
   }
 }
 const geometry=s.geometry(),amount=new Uint8Array(s.p.length/3);
 amount.fill(eyes?255:oil?194:244,0,strokes);
 amount.fill(oil?21:146,strokes);
 geometry.setAttribute('glazeWeight',new T.BufferAttribute(amount,1,true));
 return geometry
}
