import * as T from 'three';
// Portraits use the traveller's neck and blinking eyes. Only the canvas
// versions use this study. The museum keeps its original head and hair.
const {sin,cos,abs,min,max,exp,sqrt,PI}=Math;
const sat=x=>max(0,min(1,x)),lerp=(a,b,t)=>a+(b-a)*t;
const patch=(x,y)=>exp(-x*x-y*y);

// The underpainting follows the sockets, bridge and chin. Sharing this
// surface between the planes of colour and the line drawing keeps even
// the far eyelid on the head in a three-quarter view.
export const rows=[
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
 return .0076*patch((a-.035)/.022,(y-.141)/.014)
   -.0041*patch((a-.044)/.029,(y-.112)/.014)
   -.0045*patch((a-.033)/.029,(y-.16)/.009)
   -.016*patch((x+.001)/.01,(y-.122)/.034)
   -.014*patch(x/.012,(y-.102)/.009)
   -.0088*patch((a-.012)/.006,(y-.097)/.006)
   -.0048*patch(x/.031,(y-.071)/.013)
   -.0024*patch((a-.004)/.003,(y-.084)/.008)
   +.004*patch(x/.019,(y-.056)/.006)
   -.0038*patch(x/.021,(y-.043)/.012);
}
export function surface(x,y,relief=false){
 if(relief)return front(x,y);
 const i=rows.findIndex(r=>r[0]>=y);
 const [lo,w,d]=rows[i-1],[hi,r,s]=rows[i],u=(y-lo)/(hi-lo);
 return front(x,y)-lerp(d,s,u)*sqrt(max(0,1-(x/lerp(w,r,u))**2));
}
// cool reflected shadow, flesh, high light, cheek, contour, iris, lip, lid
const palette={
 1:[0x2d5076,0xe2954e,0xffe684,0xc44526,0x211c34,0x2d6875,0xa54233,0x944233],
 2:[0x816290,0xffbc92,0xfff0ce,0xed8488,0x423045,0x387880,0xc45e76,0xa16977],
 3:[0x6a3929,0xd89a66,0xffd497,0xce5432,0x231818,0x51483a,0x89382a,0x84472d],
 5:[0x5b3941,0xf4af7e,0xffe4ad,0xd47950,0x2e1c21,0x735333,0xb64335,0x883528]
};
// A gust pushes the locks sideways at the nape, but leaves the part
// on the scalp. Apply the same offset to the threads that move in the wind.
export function comb(p,i,x,y,z,mode){
 const tail=sat((z+.035)*14)*sat((.176-y)*7.5);
 const fall=.022*sin(28*x+22*z)+.011*sin(69*x-11*z);
 const height=sat((y-.244)*13);
 const sweep=mode===5?.018:mode===3?.003:.013;
 const gather=mode===1?.907:mode===2?.77:.644;
 p[i]=x*(gather-.087*height)-sweep*tail+.006*sin(31*y);
 p[i+1]=y+tail*(fall*.42-(mode===5?.011:.004))-(mode===1?.022:.068)*height;
 p[i+2]=z*gather+.011*tail;
}
const blend=(a,b,t)=>[16,8,0].reduce((o,k)=>o|Math.round((a>>k&255)*(1-t)+(b>>k&255)*t)<<k,0);
export function portrait(base,mode,Surface,rgb){
 const s=new Surface(),colors=palette[mode],paints=colors.map(rgb);
 const [shade,skin,sun,rose,ink,iris,lip,lid]=colors;
 const oil=mode===1,pond=mode===2,frost=mode===3;
 const eyes=base.userData.pigment==='eyes';
 const stroke=(points,w,c)=>s.tube(points.map(([x,y,d=.002])=>[x,y,surface(x,y)-d]),w,c,5);
 const eyeRise=frost?.0008:pond?.0016:oil?-.0021:.0024;
 const spacing=oil?.0335:frost?.032:.034;
 const width=oil?.019:pond?.017:frost?.0165:.018;
 const opening=frost?.0096:pond?.011:oil?.013:.012;
 function lidCurve(side,u,v){
   const x=(spacing+width*u)*side;
   const y=.136+eyeRise*u+.001*side+(v-.41)*opening*(1-u*u)*(1-.19*u);
   return [x,y,surface(x,y)-.0023-.0028*(1-u*u)]
 }
 if(eyes){
   for(const side of [-1,1]){
     // The iris is painted directly on the sclera, with a warmer accent
     // below the pupil. Clip it under each eyelid to avoid a fixed stare.
     const look=oil?-.0018:pond?.0023:frost?-.0022:.001;
     const r=oil?.0075:.0064;
     const x=spacing*side+look,y=.136+.001*side+(pond?-.0004:.0007);
     s.net(28,12,(u,v)=>{
       const [a,b,z]=lidCurve(side,2*u-1,v);
       const dx=a-x,dy=b-y;
       const d=sqrt(dx*dx+dy*dy)/r;
       const c=d<.61?ink:d<.87?iris:d<1.035?ink:frost?0xd4ac86:pond?0xf9cfaa:0xf7ddbe;
       const light=d<1?.88+.44*sat(-dy/r):.55+.33*sin(PI*u)-.24*v;
       return [a,b,z,c,u*.04,v*.02,light];
     });
     s.oval(x-.0016,y+.0017,surface(x,y)-.0058,.00142,.00119,.00085,0xfff7dc,7);
     for(const edge of [0,1]){
       const weights=[];
       const curve=Array.from({length:15},(_,j)=>{
         const u=j/7-1;
         const [x,y,z]=lidCurve(side,u,edge);
         const w=(edge?.0021:.00086)*(.26+.74*sqrt(max(0,1-u*u)))*(1+.18*u);
         weights.push(w);
         return [x,y,z-.0006]
       });
       s.tube(curve,weights,edge?ink:lid,5)
     }
   }
 }else{
   s.net(88,rows.length-1,(u,v,j)=>{
     const [y,w,d]=rows[j],a=(u*2-1)*PI,x=-sin(a)*w;
     const z=-cos(a)*d+front(x,y)*sat(3*cos(a));
     const side=abs(x);
     const turn=lerp(.38,.05,sat((y-.062)*13));
     const angle=lerp(.51,-.47,sat((y-.106)*25));
     return [x,y,z,skin,4*(x*turn+y+angle*side+.008*sin(54*x+19*y)),4.9*x+.83*y+1.3*z]
   });
   for(let j=0;j<s.p.length;j+=3){
     const x=s.p[j],y=s.p[j+1],z=s.p[j+2],a=abs(x);
     const orbit=patch((a-.036)/.027,(y-.141)/.015);
     const blush=patch((a-.048)/.023,(y-.109)/.014);
     const nose=patch((x-.013)/.007,(y-.119)/.022)+patch(x/.017,(y-.093)/.006);
     const bridge=patch((x+.005)/.008,(y-.122)/.032);
     const temple=patch((a-.075)/.017,(y-.145)/.031);
     const jaw=patch((a-.033)/.029,(y-.058)/.012);
     const throat=sat((.052-y)*42);
     const brow=patch((x+.029)/.024,(y-.163)/.009);
     const chin=patch((x+.013)/.022,(y-.046)/.009);
     const mouth=patch((a-.024)/.008,(y-.067)/.006)+patch(x/.014,(y-.055)/.005);
     const facet=patch((x-.026)/.022,(y-.08-.22*x)/.035);
     const root=sat((y-.166+sin(69*x)*.008)*24);
     const shadow=sat(.29+3.89*x+(.093+z)*3.18+.49*orbit+.32*throat+.47*root
       +.18*temple+.24*jaw+.28*nose+.33*mouth+.15*facet-.29*bridge-.24*chin);
     // Night only tints the cheek. Most of the blue gathers under the jaw,
     // along the hairline and in the socket; the rest of the skin stays skin.
     const cast=oil?shadow*(.30+.26*throat+.22*root+.16*orbit+.12*jaw):shadow;
     const lit=sat(.139-2.41*x+.65*bridge+.14*blush+.25*brow+.23*chin
       +.24*patch((x+.043)/.019,(y-.119-.29*(a-.04))/.008));
     const heat=blush*(frost?.88:.73)+.5*patch(x/.013,(y-.102)/.006)+.24*orbit;
     const impasto=oil?.16*sin(363*y+174*a+sin(103*a)*3)+.09*sin(389*x+37*y):
       pond?.075*sin(517*y+73*x+.91*cos(283*x)):frost?.029*cos(y*417+63*x):0;
     for(const [k,axis] of ['r','g','b'].entries()){
       const colour=lerp(paints[1][axis],paints[3][axis],heat);
       const value=lerp(lerp(colour,paints[0][axis],cast),paints[2][axis],lit*(1-shadow));
       s.c[j+k]=value*(1+impasto)
     }
   }
   s.loft([[-.08,.063,.065,0,.01,shade],[.037,.048,.052,0,.01,lid],[.121,.056,.06,0,.017,shade]],skin);
   for(const side of [-1,1]){
     const line=(data,w,c)=>stroke(data.map(([x,...t])=>[x*side,...t]),w,c);
     // Helix, concha and a thin warm roll catching the light at the rim.
     s.oval(.082*side,.112,.002,.014,.025,.014,rose)
      .oval(.093*side,.114,-.002,.005,.015,.008,lid);
     s.tube([[.092,.095,.006],[.096,.104,.012],[.099,.123,.012],[.097,.134,.003],
       [.094,.132,-.009],[.092,.119,-.011]].map(([x,y,z])=>[side*x,y,z]),
       [.0006,.0023,.0031,.0036,.0032,.0007],skin,5);
     const lift=side===1?.0025:-.0013;
     const arch=oil?-.003:frost?-.004:pond?.0008:.001;
     const height=u=>.157+lift+.008*sin(u*PI)+arch*u-(oil?.008:.0045)*u;
     const eyebrow=Array.from({length:9},(_,j)=>[.013+j*.0065,height(j/8)]);
     line(eyebrow,[.0007,.0025,.0031,.0033,.0031,.0026,.0019,.0013,.0001],ink);
     for(let i=1;i<=5;i++){
       const x=.011+i*.006,z=height(i/8);
       line([[x,z-.002],[x+.004,z+.0015],[x+.011,z+.0034-i*.0005]],[.0001,.0011,.0001],i%2?lid:shade)
     }
     line([[.014,.14],[.024,.147],[.038,.148],[.05,.145+eyeRise],[.057,.14]],
       [.0001,.0007,.0013,.0008,.0001],lid);
     line([[.019,.129],[.029,.124],[.043,.125],[.055,.129]],
       [.00015,.00065,.00072,.0001],lid);
     line([[.021,.127],[.031,.126],[.042,.127]],[.00015,.001,.0001],side<0?sun:skin);
     line([[.004,.094],[.009,.095],[.013,.095],[.016,.098]],
       [.0002,.0014,.0012,.0001],ink);
     line([[.017,.094],[.019,.096],[.016,.104]],[.00015,.00089,.0001],lid);
     if(frost){
       for(let j=0;j<7;j++){
         const x=.024+.029*abs(sin(j*2.114+side)), y=.104+.009*sin(j*4.54);
         s.oval(side*x,y,surface(side*x,y)-.0018,.00122,.00085,.00084,lid,5)
       }
     }
     if(oil||pond){
       // Short touches on the plane of the cheekbone follow the light.
       // Scatter the ends so the individual dabs dissolve into the skin.
       for(let i=0;i<19;i++){
         const x=.025+.029*(.5+.5*sin(i*7.124+side));
         const y=.092+i*.00165+.004*cos(i*4.363);
         const u=.009+.005*sin(4*i);
         const dy=pond?.003*cos(i*2):.004+.005*sin(.23*i);
         // In oil they are broad and close in colour, or they look like scratches.
         line([[x-.004,y-.003],[x+.003,y],[x+u,y+dy]],
           oil?[.0006,.0030,.0008]:[.0001,.0011,.0002],oil?[skin,blend(skin,rose,.30),blend(skin,rose,.45),skin,blend(skin,sun,.5),blend(skin,sun,.3),blend(skin,rose,.2)][i%7]:[lid,skin,rose,skin,skin,sun,rose][i%7]);
       }
       if(oil) {
         // Small contour strokes turn at the jaw and brow, with a vein
         // of turquoise on the unlit side repeated from the night sky.
         const edge=side===1?0x395e7d:0xf2bd61;
         for(let j=0;j<9;j++){
           const x=.019+.0042*j, y=.046+.0029*j;
           line([[x-.009,y-.003],[x,y],[x+.004,y+.006]],
             [.0004,.0024,.0005],j%4===0?blend(skin,edge,.38):j%3===0?blend(skin,rose,.35):skin);
           const h=.172+sin(j*.37)*.006;
           line([[x-.007,h-.001],[x,h],[x+.012,h-.004]],
             [.0004,.0024,.0004],j%3===0?blend(skin,edge,.35):j%4===0?blend(skin,sun,.6):skin);
         }
         line([[.052,.128],[.066,.12],[.067,.105]],[.0004,.0020,.0004],blend(skin,edge,.4))
       }
     }
   }
   stroke([[-.003,.146],[-.005,.129],[-.005,.112],[-.003,.106]],
     [.0001,.00058,.00073,.0001],sun);
   stroke([[-.006,.103],[-.002,.102],[.003,.104]],[.0002,.0012,.0002],sun);
   stroke([[-.023,.069],[-.009,.072],[0,.071],[.008,.072],[.024,.068]],
     [.0002,.0033,.0026,.0033,.0002],lip);
   stroke([[-.018,.068],[-.006,.065],[.006,.065],[.019,.067]],[.0002,.0035,.003,.0002],rose);
   stroke([[-.024,.069],[-.011,.069,.005],[0,.068,.006],[.012,.069,.005],[.024,.068]],
     [.0004,.0013,.0011,.0013,.0002],ink);
   stroke([[-.011,.064,.005],[-.007,.064,.006],[.002,.064,.006]],[.0001,.00097,.0001],sun);
   stroke([[-.01,.056],[.004,.055],[.014,.057]],[.0001,.00065,.0001],lid);
 }
 // Carry the coloured planes, edges and eyelashes through the same
 // distortion. The portrait changes its proportions from one world to
 // the next, although the traveller's underlying features remain.
 for(let i=0;i<s.p.length;i+=3){
   const x=s.p[i],y=s.p[i+1],z=s.p[i+2],a=abs(x);
   const jaw=sat((.123-y)*12);
   const near=sat((-z-.033)*18);
   const high=sat((y-.097)*12);
   const cheek=patch((a-.063)/.03,(y-.1)/.034);
   const nose=patch(x/.014,(y-.105)/.024);
   if(oil){
     s.p[i]+=x*(.031*cheek-.028*jaw)+.0018*sin(43*y);
     s.p[i+1]+=.024*x+near*jaw*(.124*x-.003);
     s.p[i+2]-=near*(.004*nose+.004*cheek);
   }else if(pond){
     s.p[i]*=1+.026*jaw;
     s.p[i+1]+=.004*jaw+.002*sin(x*17);
   }else if(frost){
     s.p[i]*=1+.051*jaw+.028*cheek;
     s.p[i+1]+=.008*jaw-.003*high;
     s.p[i+2]-=.0034*near*cheek;
   }else{
     s.p[i]*=1-.109*jaw-.017*high;
     s.p[i+1]-=.015*jaw-.002*sin(37*x);
     s.p[i+2]-=near*(.006*nose+.002*cheek)
   }
   if(eyes)s.p[i+1]-=.136;
 }
 const strokes=s.p.length/3;
 if(!eyes)hairMass(s,mode);
 const geometry=s.geometry(),amount=new Uint8Array(s.p.length/3);
 amount.fill(eyes?255:oil?194:244,0,strokes);
 amount.fill(oil?83:190,strokes);
 geometry.setAttribute('glazeWeight',new T.BufferAttribute(amount,1,true));
 if(!eyes){
  const sway=new Float32Array(amount.length);
  for(let i=strokes;i<sway.length;i++)sway[i]=.85*sat((.21-s.p[3*i+1])*5.5)*sat((s.p[3*i+2]+.075)*16);
  geometry.setAttribute('sway',new T.BufferAttribute(sway,1));
 }
 return geometry
}

function hairMass(s,mode){
 // A single, continuous crown. Brush paths share the part, then turn
 // around the temples and end at unequal heights along the nape.
 const meadow=mode===2,frost=mode===3,oil=mode===1,shore=mode===5;
 const [umber,dusk,mid,sienna,glint,reflex]=(
    oil?[0x131936,0x29304c,0x723e2a,0xb36a24,0xf5c54e,0x597ca3]:
    meadow?[0x442849,0x624b6e,0x764544,0xb76f50,0xf6c482,0x8179a6]:
    frost?[0x201412,0x3e2418,0x57321c,0x89552c,0xc88440,0x644539]:
    [0x1a1222,0x2d1f24,0x52251c,0x945423,0xf6b255,0x476480]
 );
 const sweep=shore?.035:oil?.019:meadow?.01:.004;
 const top=shore?.317:oil?.312:meadow?.288:.289;
 const hair=(a,u,raise=0)=>{
   const back=cos(a),temple=sat((.14-back)*2),front=sat((-back-.4)*1.95);
   const p=sin(u*1.57),turn=a+.24*sin(u*5.7-.81+.65*sin(3*a))+.14*cos(a*3+1.6)*u
      +(oil?.106:.06)*sin(11*u+4*a+.2);
   const wave=sin(7*a+.45)+.54*cos(13*a+.64)+.22*cos(29*a);
   const end=(shore?-.002:frost?.038:.017)+.016*wave+temple*(shore?.171:.144)+.034*front;
   const fall=1-cos(u*1.571),round=sin(min(1,u*1.42)*1.571);
   const crest=(1-.20*front)*sin(PI*u);
   const level=top-(top-end)*fall-.011*cos(3*a+1)*crest;
   const wavefront=front*sat(2*u-.1);
   const radius=round*(1+.032*wave+.045*sin(10*u+3*a)+.063*crest-.11*u**6);
   const high=sat((level-.23)*12);
   const r=radius*(.117-.016*high+.013*oil+.008*meadow)+raise;
   const low=sat((.16-level)*7);
   // A narrow lock hooks just in front of one ear, its counterpart
   // tucked behind the other. The nape rests on top of the scarf.
   const hook=patch((back+.09)*6,(u-.95)*5)*sat(-3*sin(a));
   const nape=sat((.105-level)*16);
   return [
     sin(turn)*(r+.014*nape)-.027*(1-p)-sweep*low+.008*sin(19*level)*p+.014*hook,
     level+raise*(1-p)+.013*wavefront*sin(a*4-.39)-.034*hook,
     cos(turn)*(r+.008*round+.03*nape)+.01*round+.018*low-.016*hook
   ]
 };
 // Dark ground between the locks. The uneven value bands are painted
 // entirely in vertex colours, including on the fallback renderer.
 s.net(78,14,(u,t)=>{
   const a=2*PI*u,p=hair(a,t);
   return [...p,dusk,u*2.9,t*.63,.63+.34*sin(17*a+2*t)+.18*cos(9*a)];
 });
 const count=oil?26:29;
 for(let i=0;i<count;i++){
   const j=i+.16*sin(17.81*i),a=2*PI*j/count;
   const hue=sin(i*4.86)>.23?mid:sin(i*2.5)<.2?dusk:umber;
   const extent=1.006+.04*sin(5*i+2);
   const lift=(frost?.007:.011)+.003*cos(i*3.2);
   const bend=.024*sin(7*i)+.013*cos(4.1*i);
   const at=(u,across,extra=0)=>{
      const flow=max(0,sin(PI*u));
      const curl=cos(7*u+.66*i);
      const angle=a+bend*curl+across*(3.74/count)*(.2+.97*flow**.42);
      const raised=lift*flow**.52*(1.55-across*across+.13*curl)+extra;
      const pos=hair(angle,u*extent,raised);
      pos[0]+=.009*sin(2*i+6*u)*u**4;
      pos[1]+=.011*across*u**5;
      return pos
   };
   const arch=.49+.063*sin(a*3+.4);
   const bright=.4+.2*cos(i*18.54)+.11*sin(i*1.31);
   s.net(5,16,(v,t)=>{
     const x=v*2-1;
     const c=v===0||v===1?umber:v<.25?hue:v<.65?mid:hue;
     const l=.57+.38*sin(t*PI)+bright*patch((t-arch)/.084,x-.18)+.22*sin(v*14+i);
     return [...at(t,x),c,.87*a+v*.083,t*.69,l];
   });
   // Overlapping commas. The sun picks out a short arc, never a whole
   // outline. The shadow side turns violet beside the reflected sky.
   const daub=(start,finish,x,width,c,k)=>{
     // Pigment rides on the lock's tangent plane. A tapered strip is
     // enough here, avoiding thousands of faces hidden in the hair.
     s.net(2,8,(v,t)=>{
       const u=lerp(start,finish,t),pressure=sin(t*PI)**.7;
       const n=(v*2-1)*width*(.03+pressure)*(.88+.17*sin(7*t+i));
       const p=at(u,x+.05*cos(t*5+k)+n*72,.0016+.0007*sin(v*PI));
       return [...p,c,.87*a+v*.025,t*.23,.66+.44*sin(PI*v)];
     });
   };
   daub(.12,.87,-.58,.0014,i%5?umber:dusk,i);
   daub(Math.max(.025,arch-.29),arch+.24,-.16,oil?.004:.0021,i%5?sienna:reflex,i);
   daub(arch-.07,arch+.066+.054*cos(i*3.81),-.11,oil?.0023:.00125,i%4?glint:reflex,i);
   daub(.52,min(.999,.911+.072*sin(i*.91)),.37,oil?.0028:.00125,i%3?sienna:reflex,i);
   if(i%3!==0){
     const path=[],r=[];
     for(let q=0;q<11;q++){
       const t=q/10,u=.71+.294*t;
       const pos=at(u,.16*sin(1.7*i+5*t),.001+.007*sin(t*PI));
       pos[0]+=(.002+.012*sin(4*t+i))*t;
       pos[1]-=.014*t*t;
       pos[2]+=.011*t*t*cos(i+4*t);
       path.push(pos);
       r.push(.0001+(oil?.0029:.00155)*sin(t*PI))
     }
     s.tube(path,r,i%6===1?reflex:i%4?sienna:mid,4);
   }
 }
}
