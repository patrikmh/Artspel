import * as T from 'three';
import {brush} from './villagers.js';
import {makePainter,overlay} from './painter.js';
import {makeSoul,score} from './acting.js';
import {makeFace,weave,dress} from './faces.js';
import {drift} from './performance.js';

const {PI,sin,cos,abs,min,max,exp,atan2,hypot}=Math,turn=PI*2;
const clamp=t=>max(0,min(1,t));
const ease=t=>(t=clamp(t),t*t*(3-2*t));
const linen=0xffefbf,ochre=0xffc442,ginger=0xc05823,ink=0x171632;
const blue=0x5395a2,navy=0x163656,steel=0x96ccd8;
const skin=0xffc887,shade=0x9c5039;
function group(parent,name,x=0,y=0,z=0){
 const g=new T.Group();
 g.name=name;g.position.set(x,y,z);parent.add(g);return g
}

function hair(oil,child,far){
 const {dab,rope,finish}=brush(oil,far,.153);
 const K=child?.84:1;
 const hues=child?[0x682d20,0xab471e,0xe78331,0x732828,0xcd6320]:
   [0x843d18,0xc96a26,0xf7a538,0x8c3d23,0xba5321];
 const point=(x,y,z,r,hue)=>[x*.001,y*K*.001,z*.001,r*.001,hue];
 // Ears have a folded helix and a darker inset concha.
 for(const s of [-1,1]){
   dab(s*.089,.111*K,-.001,.016,.03*K,.02,skin,s*.004);
   dab(s*.098,.115*K,.008,.008,.019*K,.013,shade);
   rope([point(88*s,138,4,2),point(105*s,133,12,4),point(103*s,116,17,3),point(95*s,94,14,1)],0xffc688,6)
 }
 dab(0,.176*K,-.059,.107,.099*K,.088,hues[0]);
 // Warmer edges pick out the temple and the taper of the hair at the nape.
 const locks=far?16:54;
 for(let i=0;i<locks;i++){
   const a=turn*i/locks,x=sin(a),z=cos(a),end=100+52*z+12*sin(7*a),b=child?18:0;
   const hue=hues[(7*i+2)%5];
   const front=cos(a)>.58;
   const side=sin(a)>.02?1:-1;
   const path=front?
    [point(28*x-21,262+6*sin(3*a),23,20),point(42*x-16,265+b*.24+6*sin(4*a),64*z,16),
      point(56*x-12,256+b*.34,90*z,15),point(72*x-11,238+b*.26,104*z,13),
      point(83*x-6,218-b*.52+5*sin(i),107*z,8),point(89*x+1,205-b+12*sin(i),107*z,2),
      point(95*x+6,203-b+12*sin(i),104*z,0)]:
    [point(-24,258,8,19),point(43*x-12,259+7*sin(4*a),59*z,20),point(74*x-8,238,93*z-4,17),
     point(91*x-4,212,105*z-7,15),point(98*x,177,116*z-14,12),point(97*x,151,117*z-22,8),
     point(91*x,end,98*z-22,1)];
   if(!far){
     for(let j=0;j<path.length;j++){
       path[j][0]+=.009*sin(i*.99+j*.81);
       path[j][1]+=.004*cos(i*2.7+j*.66);
       path[j][2]+=.005*sin(i*1.95+j*.74)
     }
   }
   rope(path,hue,8);
   if(!far){
     const ribbon=path.map(([u,v,w,r],j)=>[u+side*r*.26+r*x*.6,v+.59*r,w+.8*z*r,r*(j===1?.23:.15)]);
     rope(ribbon,i%3===0?0xffc753:0x643423,5)
   }
 }
 // The boy's forelock falls onto his forehead. His older self brushes it back.
 if(child){
   for(let i=0;i<(far?3:12);i++){
     const x=5*i-34;
     rope([point(x-41,229,50,9),point(x-26,218+6*sin(i),101,12),point(x+5,203+8*sin(i),113,9),
      point(x+28,186+11*sin(i),112,5),point(x+45,179+12*sin(i),104,1)],hues[i%5],7)
   }
 }else{
   // Follow the long russet strokes down the jaw, leaving the lips readable.
   for(let i=-21;i<=21;i+=far?3:1){
     const a=i/21*1.48,x=sin(a),z=cos(a),q=abs(a)/1.48;
     const hue=hues[(i+23)%5];
     const path=[point(84*x,34+93*q*q,97*z+4,4),
      point(81*x,24+74*q*q,105*z+4,9),point(69*x,7+59*q*q,102*z+3,9),
      point(57*x,-2+54*q*q+3*cos(i),92*z+3,5),point(50*x,-9+54*q*q+5*cos(i),77*z+6,1)];
     rope(path,hue,6);
     if(!far)rope(path.map(([u,v,w,r])=>[u+x*r,v,w+z*r,r*.18]),i%3===0?0xffb83a:0x79301d,4)
   }
   for(const s of [-1,1])for(let i=0;i<(far?1:6);i++){
     const y=i*1.5;
     rope([point((2+i)*s,68+y,109,3),point((12+i)*s,64+y,113-y*.27,3.8),
      point((22+i*1.4)*s,60+y+sin(i),109-y*.41,3.2),point((29+y*1.43)*s,54+y+sin(2*i),106-y*.76,3),
      point((36+y*1.18)*s,47+y,99-y*.45,2),point((43+y)*s,43+y,91,1)],hues[i%5],7)
   }
 }
 return finish()
}

// How he sees himself: a high forehead, hair brushed back and never quite
// flat, a beard of short burnt strokes, and on the left side almost no ear.
export const himself={id:'vincent',build:{skin:0xe3b678,hair:0xb4521a,age:.52,w:.84,nose:1.2,beard:'full'}};
const boyish={id:'boy',build:{skin:0xf2bd88,hair:0x8a3a1c,age:0,w:.95,nose:1.05}};
export function mane(oil,far,cap){
 const {dab,rope,finish}=brush(oil,far,.153),reds=[0x6d2c12,0xa8471a,0xc9631f,0xe08a34,0x8a3a16],n=far?20:74;
 dab(0,.168,-.036,.083,.085,.08,0x5c2610,0,12);
 if(!cap)for(let i=0;i<n;i++){
   const a=-1.5+3*i/(n-1),x=sin(a),f=cos(a),q=abs(a)/1.5,w=.006*sin(i*2.7),y=.222-.075*q**2.2;
   // From the hairline up, over and back, with a cowlick or two.
   rope([[x*.079,y-.006,f*.088+.006,.0015],[x*.083+w*.5,y+.012,f*.086,.0066],[x*.082+w,min(.279,y+.036+.006*sin(i*1.9)),f*.058-.012,.0095],[x*.078+w,.274-.05*q+.005*sin(i*3.1),f*.012-.045,.0098],[x*.083+w,.21-.05*q,-.085-.012*(1-q),.0085],[x*.08+w,.13-.02*q+.012*sin(i*2.1),-.098+.02*q,.0012]],reds[(i*3+1)%5],6)
 }
 for(let i=0;i<(far?10:34);i++){
   // Cropped close at the sides and in the neck, so there is nothing to hide.
   const a=1.6+i/33*3.08,x=sin(a),z=cos(a);
   rope([[x*.086,.2,z*.092-.006,.004],[x*.0925,.16,z*.101-.006,.0088],[x*.09,.11,z*.1-.007,.0075],[x*.079,.07+.008*sin(i*2.3),z*.09-.006,.001]],reds[i%5],6)
 }
 for(let i=0;i<(far?14:60);i++){
   const u=i/59*2-1,q=abs(u),a=u*1.42,x=sin(a),z=cos(a),row_=i%3,len=[.03,.024,.017][row_],y=.052+.075*q**1.7-row_*.02;
   rope([[x*(.071+.008*q),y+.012,.012+z*.086,.0035],[x*(.077+.008*q),y-.004,.014+z*.092,.0076],[x*(.072+.008*q),y-.004-len*.7,.014+z*.09,.0066],[x*(.064+.012*q)+.003*sin(i),y-.006-len*1.25,.014+z*.083,.001]],reds[(i*2+row_)%5],6)
 }
 for(const e of [-1,1])for(let i=0;i<(far?3:10);i++){const q=i/9;
   rope([[e*.0015,.0785-.008*q,.12,.003],[e*(.013+.004*q),.076-.009*q,.1195,.0058],[e*(.028+.003*q),.066-.008*q,.107,.0056],[e*(.041+.004*q),.05-.004*q,.091,.001]],reds[(i*2+1)%5],6)}
 return dress(finish(),'hair',hairOil(oil))
}
// January 1889: the fur cap, and the linen under the chin and over the ear.
function winter(oil,far){
 const {dab,rope,profile,finish}=brush(oil,far,.2),fur=[0x1d2440,0x2c3560,0x151a2e,0x3f4a78];
 profile(0x232b4c,[[.196,.099,.112,-.006,0x151a2e],[.225,.108,.12,-.01],[.262,.104,.114,-.014],[.292,.078,.086,-.018],[.303,.001,.001,-.018]],.05,20);
 for(let i=0;i<(far?16:70);i++){const a=i*2.4,k=(i*37%70)/70,x=sin(a),z=cos(a),y=.2+.085*k,w=.108-.03*k*k;rope([[x*w,y,z*(w+.012)-.01,.007],[x*(w+.008),y+.012,z*(w+.02)-.012,.009],[x*(w+.004)+.004*sin(i),y+.03,z*(w+.014)-.014,.001]],fur[i%4],5)}
 const linenW=[0xf6f0dc,0xe6dfc6,0xd3d6cf];
 for(let i=0;i<(far?3:9);i++){const q=i/8,o=.018*q-.009;
   rope([[.05,-.012+.004*q,.072+o,.006],[.0845,.03,.045+o,.0085],[.0985,.09,.012+o,.0105],[.1,.14,-.004+o,.0105],[.096,.2,-.012+o,.007]],linenW[i%3],6);
   rope([[-.05,-.012+.004*q,.072+o,.006],[-.084,.03,.04+o,.007],[-.094,.09,.018+o,.008],[-.096,.15,.0+o,.008],[-.094,.2,-.01+o,.005]],linenW[(i+1)%3],6);
   rope([[-.05,-.014,.07+o,.006],[0,-.026,.086+o*.7,.0085],[.05,-.014,.07+o,.006]],linenW[i%3],6)}
 dab(.093,.112,.004,.013,.036,.03,0xf6f0dc,.002,10);
 return finish()
}
let hairMaterial,clothMaterial;const clothOil=oil=>clothMaterial??=Object.assign(oil.clone(),{map:weave('cloth')});const hairOil=oil=>hairMaterial??=Object.assign(oil.clone(),{map:weave('hair')});
function ears(oil,far){
 const plain=oil.clone();plain.map=null;const {dab,rope,finish}=brush(plain,far,.05),pink=0xe8a878;
 // The right one, whole.
 dab(-.089,.119,-.004,.011,.03,.019,pink,-.004,9);
 rope([[-.093,.094,-.002,.004],[-.103,.108,-.012,.005],[-.105,.135,-.011,.0055],[-.097,.15,-.001,.005],[-.09,.142,.007,.002]],0xf6c493,6);
 rope([[-.095,.105,.004,.002],[-.1,.122,0,.004],[-.095,.137,.003,.002]],0x9c4a33,5);
 // The left one: a healed seam and what is left of the lobe.
 dab(.0865,.122,-.001,.0045,.024,.014,0xd9a27a,.002,9);
 dab(.0895,.0965,.001,.0075,.0085,.0085,pink,.002,8);
 rope([[.0885,.146,.002,.0012],[.0925,.136,.004,.0032],[.0905,.123,.002,.0036],[.093,.111,.003,.003],[.0895,.1,.002,.001]],0xb8745a,6);
 rope([[.091,.141,.006,.0008],[.0945,.129,.007,.0016],[.0935,.115,.006,.0008]],0xeec39a,5);
 rope([[.0895,.134,-.008,.0008],[.0925,.121,-.009,.0018],[.09,.108,-.008,.0008]],0x7f8a5a,5);
 return finish()
}
function jacket(oil,child,far,green){
 const {profile,dab,rope,sweep,finish}=brush(oil,far,.47);
 const coat=green?0x4d7a4a:child?0x537677:blue,thread=green?0x9cba6e:child?0xffbe5b:steel;
 const rows=[
  [.73,.235,.176,0,ink],[.748,.244,.173,0,navy],[.77,.241,.172],
  [.94,.219,.163],[1.058,.197,.136],[1.164,.203,.146],
  [1.265,.221,.149],[1.326,.233,.123],[1.369,.178,.097],[1.409,.093,.069]
 ];
 profile(coat,rows,.026,40);
 if(!far)for(let i=0;i<36;i++){
   const a=turn*i/36,b=.023*sin(i);
   const p=rows.map(([y,w,d],j)=>{
     const k=a+b*j+.028*sin(2.7*j+i);
     return [(w+.005)*sin(k),y,(d+.005)*cos(k),.001+.006*sin(PI*j/9)]
   });
   rope(p,[thread,navy,coat,coat][i%4],4)
 }
 // Painted buttonholes, a pocket and the broken seam down the front.
 rope([[.015,.74,.177,.006],[.026,.96,.167,.008],[.014,1.08,.146,.005],[.009,1.203,.16,.005]],navy);
 for(let i=0;i<4;i++){
   const y=.831+i*.094,z=.165-.007*i;
   dab(.043,y,z,.014,.014,.008,ink);
   dab(.043,y+.003,z+.004,.011,.012,.007,i?thread:ochre);
   if(!far)dab(.039,y+.008,z+.01,.004,.004,.003,linen)
 }
 for(const s of [-1,1]){
   const h=s>0?.019:0;
   rope([[s*.067,.892+h,.158,.005],[s*.13,.915+h,.155,.014],[s*.194,.94+h,.101,.008]],navy);
   rope([[s*.067,.898+h,.165,.003],[s*.13,.921+h,.159,.006],[s*.194,.946+h,.105,.004]],thread)
 }
 // The white bib, high collar and both turned-back lapels use different
 // stroke directions, mirroring the turn at the shoulder in the portrait.
 profile(skin,[[1.377,.08,.063,0,shade],[1.426,.073,.064],[1.527,.062,.059,.011,shade]],0,18);
 profile(linen,[[1.35,.098,.127],[1.392,.103,.108],[1.438,.092,.092],[1.451,.075,.078,0,0x939bb2]],.036);
 sweep(14,7,linen,(a,t)=>[a*.026*t,1.141+.265*t,.16-.016*t+.008*cos(a)-.051*t**3,1-.08*cos(a*3),a<0?0xd4c59f:linen]);
 for(const s of [-1,1]){
   const lapel=[[.012,1.107,.159,.006],[.046,1.182,.164,.018],[.117,1.26,.136,.031],
     [.143,1.288,.114,.03],[.12,1.299,.131,.026],[.169,1.317,.092,.022],[.11,1.404,.075,.026],[.077,1.427,.053,.008]];
   for(const [k,hue] of [[1,navy],[.72,coat],[.25,thread]]){
     rope(lapel.map(([x,y,z,r])=>[s*(x+.49*r*(1-k)),y,z+(1-k)*r*1.14,k*r]),hue,8)
   }
 }
 dab(.008,1.377,.122,.014,.014,.009,ochre);
 if(child){
   profile(ginger,[[1.373,.131,.123,0,shade],[1.381,.137,.129],[1.425,.113,.11,0,0xef7842],[1.44,.095,.098,0,ochre]],.032);
   dab(.068,1.387,.099,.042,.044,.035,ginger);
   rope([[.061,1.389,.109,.021],[.068,1.334,.158,.027],[.036,1.258,.177,.024],[.054,1.203,.18,.008]],ginger)
 }else{
   // A thumbprint and stray marks where he wipes the brushes.
   for(let i=0;i<12;i++){
     const x=.089+.056*sin(3.21*i),y=.81+.092*cos(4.09*i),z=.183-.302*x;
     dab(x,y,z,.003+.005*abs(cos(i)),.008+.017*abs(sin(i)),.006,[linen,navy,ochre,0xfc6b2e][i%4],.01,6)
   }
 }
 return dress(finish(),'cloth',clothOil(oil))
}
function trousers(oil,far){
 const {profile,rope,dab,finish}=brush(oil,far,.39);
 for(const side of [-1,1]){
  const toe=side*.083,x=side*.135;
  dab(x,.05,.058+toe,.084,.043,.172,ink);
  dab(x,.091,.052+toe,.078,.073,.162,0x6f3832,.008*side);
  rope([[x,.133,.079+toe,.006],[x-.03,.136,.133+toe,.008],[x-.038,.12,.193+toe,.002]],0xd68541,5);
  profile(0x243b59,[[.104,.088,.093,toe,ink,1,x],[.13,.098,.1,toe,navy,1,x],
   [.182,.087,.089,toe,0x2a4662,1,x],[.246,.077,.081,toe,navy,1,x],
   [.433,.093,.107,toe+.028,navy,1,x],[.482,.107,.116,toe+.046,0x3e6081,1,x],
   [.534,.114,.115,toe+.037,navy,1,x],[.683,.124,.133,toe*.44,0x2a4268,1,x*.8],
   [.87,.122,.151,0,ink,1,x*.68]],.047,22);
  for(let i=0;i<(far?1:6);i++){
    const y=.128+i*.024;
    rope([[side*.228,y-.024,toe,.004],[side*.184,y,toe+.085,.012],[side*.077,y+.022,toe+.082,.003]],i%2?navy:0x56718c,5)
  }
 }
 return dress(finish(),'cloth',clothOil(oil))
}
function sleeve(oil,child,far,forearm,green){
 const {profile,rope,dab,finish}=brush(oil,far,.39);
 const color=green?0x4d7a4a:child?0x537677:blue;
 // Sleeves are made along -Y. Hide the elbow join inside the cuff folds.
 const rows=forearm?
  [[-.278,.05,.052,0,ink],[-.273,.055,.057,0,linen],[-.249,.056,.055,0,linen],[-.247,.074,.073,0,navy],
   [-.232,.076,.074],[-.211,.064,.066],[-.153,.076,.076],[-.084,.081,.083],[-.016,.083,.086],[.035,.069,.069],[.064,.01,.01]]:
  [[-.38,.02,.02],[-.362,.071,.071],[-.338,.087,.083],[-.298,.091,.084],[-.264,.081,.075],
   [-.139,.091,.093],[-.04,.092,.093],[.012,.084,.085],[.046,.058,.057],[.058,.026,.026],[.061,.001,.001]];
 profile(color,rows,.041,20);
 if(!far)for(let i=0;i<13;i++){
   const a=turn*i/13;
   rope(rows.slice(forearm?3:0).map(([y,w,d],j)=>{
     const k=a+.1*sin(i+j*.7);
     return [(w+.002)*sin(k),y,(d+.002)*cos(k),.005*abs(cos(i+j*.47))+.001]
   }),i%3===0?navy:i%3===1?steel:color,5)
 }
 if(forearm){
   // The wrist continues into the palm even when the cuff turns away.
   profile(skin,[[-.323,.012,.014],[-.306,.031,.029],[-.276,.043,.039],[-.259,.045,.042]],0,12);
   dab(.03,-.256,.039,.008,.008,.008,ochre)
 }
 return dress(finish(),'cloth',clothOil(oil))
}
function hand(oil,far,side,board,open){
 const {dab,rope,finish}=brush(oil,far,.041);
 if(open){
   // At ease, with nothing to hold: long fingers, each a little more bent
   // than the last, and stains of yellow that will not wash off.
   dab(side*.004,0,-.006,.024,.044,.054,skin);
   for(let i=0;i<4;i++){
     const y=.034-i*.0215,l=[.93,1.04,.98,.78][i],c=.55+.17*i,r=.0125-.0008*i;
     rope([[side*.004,y,.02,r*1.12],[side*.008,y+.002-.003*i,.02+.036*l,r*1.06],[side*(.006-.008*c),y+.002-.004*i,.02+.064*l,r],
       [side*(-.001-.017*c),y-.005*i,.02+.086*l,r*.9],[side*(-.006-.027*c),y-.0055*i,.02+.1*l,r*.35]],i%2?skin:0xffd295,8);
     if(!far)dab(side*(.012-.004*c),y+.003,.02+.036*l,.005,.007,.008,0xffdda7,0,6)
   }
   rope([[0,.012,-.034,.02],[-side*.016,.034,-.004,.018],[-side*.024,.05,.024,.0145],[-side*.027,.058,.046,.012],[-side*.028,.061,.056,.004]],0xffcb89,9);
   if(!far){dab(-side*.006,.036,.098,.006,.005,.009,ochre,0,6);dab(-side*.034,.056,.045,.004,.007,.009,0x2d87c4,0,6)}
   return finish()
 }
 if(board){
   // The palette rests in the palm. The fingers support it from below
   // while the thumb lies flat on the wood, just inside the curved rim.
   dab(-.009,-.026,-.011,.052,.03,.063,skin);
   for(let i=0;i<4;i++){
     const x=.021-i*.02,z=.09-.006*i*i;
     rope([[x,-.029,-.014,.016],[x+.013,-.024,.027,.014],
       [x+.023,-.019,z-.014,.012],[x+.03,-.014,z,.004]],skin,7)
   }
   rope([[-.028,-.021,-.039,.02],[-.046,.009,-.013,.023],[-.04,.023,.013,.018],
     [-.024,.027,.037,.016],[-.003,.026,.057,.015],[.006,.021,.063,.005]],0xffca89,11);
   if(!far)dab(-.005,.041,.053,.009,.003,.012,0xffe6b3,.002,7);
   return finish()
 }
 // Fold each finger around the handle. The thumb overlaps the index
 // finger, with a warm line of reflected gold on the upper knuckle.
 dab(side*.007,0,-.013,.044,.048,.057,skin);
 for(let i=0;i<4;i++){
   const y=.035-i*.021,k=1-i*i*.021,r=.013*k;
   const crease=(x,u,z,w,c)=>[side*x*k,y+u,z,r*w,c];
   rope([crease(.023,-.003,-.03,1.13),crease(.044,.002,.006,1.12),
    crease(.04,.003,.035,1),crease(.025,-.002,.049,1.01),
    crease(.005,-.004,.054,.98),crease(-.012,-.003,.049,.89),
    crease(-.021,.001,.038,.72,0xe68b53),crease(-.021,.004,.031,.13,shade)],i===0?0xffdb9c:skin,9);
   if(!far){
     dab(-side*.012,y-.001,.055,.009,.006,.003,0xffdda7,side*.002,7);
     rope([crease(.045,.003,.013,.21),crease(.042,.006,.031,.27),crease(.029,.006,.046,.09)],0xffebad,5)
   }
 }
 rope([[0,0,-.043,.021],[-side*.03,.022,-.018,.021],[-side*.042,.03,.008,.019],
   [-side*.037,.031,.039,.017],[-side*.023,.028,.058,.015],[-side*.011,.021,.063,.008]],0xffcb89,9);
 if(!far){
   dab(-side*.019,.027,.071,.009,.007,.004,0xffe6b3,.003,8);
   dab(side*.031,.032,.056,.004,.007,.004,ochre,.004,6)
 }
 return finish()
}
export function implement(oil,child,far){
 const {profile,rope,dab,finish}=brush(oil,far,.061);
 if(child)profile(ochre,[[-.145,.001,.001,0,ink],[-.14,.003,.003,0,linen],[-.123,.007,.007],[-.116,.007,.007,0,ginger],[.097,.007,.007],[.105,.007,.007,0,ink],[.106,0,0]],0,7);
 else{
   profile(ginger,[[-.183,.002,.002,0,navy],[-.172,.006,.006],[-.024,.012,.012],
    [.124,.015,.015],[.142,.016,.016,0,ochre],[.146,.017,.017,0,navy],
    [.157,.018,.018,0,steel],[.209,.018,.018,0,steel],[.211,.019,.019,0,ink],
    [.215,.024,.021,0,0x844126],[.248,.021,.017,0,ochre],[.276,.003,.004,0,linen]],0,14);
   rope([[.001,-.156,.007,.001],[.005,.074,.012,.002],[.006,.131,.013,.002]],0xffac45,5);
   for(let i=0;i<10;i++){
     const x=sin(turn*i/10),z=cos(turn*i/10);
     rope([[.02*x,.212,.018*z,.003],[ .021*x,.241,.018*z,.004],[.016*x,.262,.011*z,.004],[.012*x+.008,.274+.005*sin(i),.006*z,.001]],i%3?ochre:linen,5)
   }
   dab(-.019,.239,.002,.006,.015,.004,ochre)
 }
 const tool=finish();tool.name=child?'The pencil':'Vincent’s brush';
 return tool
}
function palette(oil,far){
 const {sweep,dab,finish}=brush(oil,far,.11);
 // Lay the grain across the flat of the palette and turn up a narrow rim.
 sweep(42,5,0xb36a37,(a,t,i)=>{
   const k=[0,.97,1,.988,.94,0][i],r=k*(1+.14*sin(3*a)+.06*cos(5*a));
   const x=.18*r*sin(a),z=.128*r*cos(a);
   return [x,.019*[0,.04,.54,.93,1,1][i],z,1,[ink,shade,ochre,0xe29c4c,0xcf873f,0xdb8d42][i],
     .49+.47*z+.13*x,.142+.62*x-.106*z]
 },true);
 const colors=[linen,ochre,ginger,0x2d87c4,0x4ea877,0xffcb37,0xf2742d];
 for(let i=0;i<7;i++){
   const a=i*.71-.9,x=.119*sin(a),z=.085*cos(a);
   dab(x,.024,z,.024,.013,.021,colors[i],.009,7);
   if(!far)dab(x+.005,.035,z,.009,.006,.007,linen,.006,5)
 }
 return finish()
}

export function makeSitters({at,oil,paper,land,shadow,shine,memory},hands){
 function sitter(child,past=false){
   const site=past?'memory':child?'boy':'vincent';
   const x=past?memory[0]:child?-20:-3,z=past?memory[1]:child?-23.9:15,orientation=past?memory[2]:child?-.08:.38;
   const root=at(x,z,orientation);
   root.name=child?'Vincent as a child':'Vincent';
   if(!child){
     shadow(root,0,.026,0,1.58,1.25);
     land.colliders.push({x,z,w:.6,d:.6,low:true})
   }
   const rig=group(root,'Posture',0,child?.146:0,0);
   if(child)rig.scale.setScalar(.79);
   const models=[];
   function fit(parent,make){
     const m=make(false);
     models.push([m,m.geometry,make(true).geometry]);
     parent.add(m);return m
   }
   const body=group(rig,'Breath',0,.86,0);
   const legs=child?null:fit(rig,far=>trousers(oil,far));
   if(child)body.scale.x=.88;
   const coat=fit(body,far=>jacket(oil,child,far,past));coat.position.y=-.86;
   const head=group(body,'Gaze',0,.598,.018);
   head.scale.setScalar(child?1.29:1.09);
   const painted=makeFace(child?boyish:himself),face=painted.head;
   head.add(face,painted.eyes);
   if(child){face.scale.y=painted.eyes.scale.y=.86;fit(head,far=>hair(oil,true,far))}
   else{fit(head,far=>mane(oil,far,past));past?fit(head,far=>winter(oil,far)):fit(head,far=>ears(oil,far))}
   let gazeX=0,gazeY=0,dart=0,dartY=0,dartAt=0,darts=0,open=0;
   function arm(side){
     const shoulder=group(body,side<0?'Right shoulder':'Left shoulder',side*.204,.443,0);
     fit(shoulder,far=>sleeve(oil,child,far,false,past));
     const elbow=group(shoulder,'Elbow',0,-.319,0);
     fit(elbow,far=>sleeve(oil,child,far,true,past));
     const handPivot=group(elbow,'Wrist',0,-.301,0);
     fit(handPivot,far=>hand(oil,far,side,!child&&side>0));
     return {shoulder,elbow,hand:handPivot}
   }
   const right=arm(-1),left=arm(1);
   if(child){hands.left=left.hand;hands.right=right.hand}
   const paletteMesh=child?null:fit(left.hand,far=>palette(oil,far));
   paletteMesh?.position.set(.11,-.006,.082);
   const grip=right.hand.children[0],relaxed=child?null:fit(right.hand,far=>hand(oil,far,-1,false,true));
   const tool=fit(right.hand,far=>implement(oil,child,far));
   tool.position.set(0,0,.031);
   const glow=child?null:shine(tool,.004,.26,0,.28);
   const painter=child?null:makePainter({rig,body,head,right,left,tool,legs,coat});
   let sketching=0,sketchAt=0,pauseFor=0,pageX=0,wander=0,jolt=0;
   // The whole face, from whoever is behind it.
   const wear=(felt,extra={})=>{const F=felt.face;painted.act({...F,blink:max(felt.blink,extra.wink*.55||0),open:min(1,F.jaw),smile:min(1,F.smile+(extra.smile||0)),side:felt.side,lookX:gazeX,lookY:gazeY,cheek:F.cheek})};
   const kid=child?makeSoul('boy',3):null;let doing='draw',doingAt=0,doingFor=4,turnNo=0,seenFor=0,waved=-99;
   // What a boy does between two lines.
   const habits=['draw','chew','draw','peek','erase','draw','compare','shake','draw','giggle','tongue','draw','yawn','blow','draw','fidget'];
   const feelings={draw:'calm',chew:'doubt',peek:'awe',erase:'annoyed',compare:'doubt',shake:'weary',giggle:'laugh',tongue:'intent',yawn:'yawn',blow:'intent',fidget:'mischief',wave:'joy'};
   const lasts={draw:5.5,chew:4.4,peek:4.8,erase:3,compare:4.2,shake:3.2,giggle:3.4,tongue:5,yawn:3.4,blow:2.4,fidget:3.6,wave:2.2};
   const place=[-.1,.3,.3],point=[0,1,.3];let armIn=0,leftIn=0;
   let stay=0,far=false,then,offer=0,look=0,previous=-1,onset=0,focus=0,raise,empty;
   return (t,s,cam,conversation,reduced)=>{
     const dist=cam?cam.position.distanceToSquared(root.position):0;
     const dt=clamp(t-(then??t));then=t;
     const talking=conversation?.site===site;
     const line=talking?conversation.line:-1;
     if(previous!==line){previous=line;onset=t}
     const age=t-onset;
     const giving=!child&&!s.vincent&&talking&&conversation.last;
     const reach=Number(giving);
     offer+=(reach-offer)*(reduced?1:1-exp(-5.1*dt));
     const finished=child&&hands.picture;
     raise??=Number(!!finished);
     raise+=(Number(!!finished)-raise)*(reduced?1:1-exp(-4.3*dt));
     if(child)hands.raise=raise;
     if(past)s={...s,vincent:false,star:false};
     tool.visible=child?!finished:!s.vincent;
     if(relaxed){relaxed.visible=!tool.visible;grip.visible=tool.visible}
     root.visible=dist<54*54;
     if(!root.visible)return;
     if(far?dist<14*14:dist>17*17){
       far=!far;
       for(const [mesh,near,low] of models)mesh.geometry=far?low:near
     }
     if(glow)glow.material.opacity=.35+.26*offer+(reduced?0:.08*sin(4*t));
     const dx=(talking&&cam?cam.position.x:s.x)-x,dz=(talking&&cam?cam.position.z:s.z)-z;
     const yaw=atan2(dx*cos(orientation)-dz*sin(orientation),dx*sin(orientation)+dz*cos(orientation));
     const nearby=ease((5.65-hypot(dx,dz))/3.07)*ease((2.72-abs(yaw))/.96);
     // He looks up when somebody comes, and goes back to work if they only stand
     // there. Now and then he checks whether they are still looking.
     stay=nearby>.2?stay+dt:max(0,stay-dt*1.5);
     const glanceBack=stay<4.8?1:ease((stay-4.8)%9.5-7.7)*ease((9.5-(stay-4.8)%9.5)*2);
     const attend=talking?1:child?nearby:nearby*glanceBack;
     const speed=reduced||!dt?1:1-exp(-6.1*dt);
     focus+=(attend-focus)*speed;
     look+=(max(-.8,min(.8,yaw))*attend-look)*speed;
     const motion=reduced?0:1;
     const breeze=motion*(s.wind?1:.42);
     const rhythm=t*(child?1.87:1.55);
     const breath=motion*(.79*sin(rhythm)+.21*sin(2.07*rhythm+.35));
     const nod=talking?motion*sin(age*7.1)*exp(-age*2.7):0;
     const thinking=motion*(1-focus)*ease((sin(.91*t+.32)-.05)*2);
     const glance=motion*.053*sin(t*.71+.8);
     const lift=child?Number(!!s.star)*(1-raise):offer;
     const sweep=child?(1-lift)*(1-focus)*(1-raise)*motion:0;
     // He draws the way children do: a rush of lines, a stop, a look, a rush.
     if(child){
       if(t>sketchAt){sketching=1-sketching;wander++;const h=abs(sin(wander*12.9898)*43758.5453)%1;sketchAt=t+(sketching?2.2+3.4*h:.7+1.9*h);pauseFor=h;if(!sketching)jolt=t}
       pageX+=((sketching?.9*sin(t*.83)+.35*drift(t*.9,31):.2)-pageX)*(1-exp(-4*dt));
     }
     const eager=child?(empty??=1,empty+=(sketching-empty)*(1-exp(-7*dt)),empty):1;
     const scratch=sweep*eager*(.61*sin(t*(5.6+1.7*drift(t*.4,33)))+.39*sin(t*9.7+2*drift(t*.7,34)))*(.65+.35*drift(t*.8,35));
     const blink=motion*max(0,1-abs(((t+.19*sin(.87*t)+(child?1.91:.21))%4.071)-3.4)*11);
     const speech=talking&&conversation.text&&!conversation.mine?score(conversation.text,conversation.seconds||0,child?'boy':'vincent'):null,saidFor=talking?conversation.age??age:9;
     const listening=talking&&(conversation.mine||conversation.waiting)?1:0;
     const spoken=hands.mouth?.[child?'The boy':'Vincent'];
     const voiceLevel=spoken>0?spoken:0;
     const accent=spoken!==undefined&&(talking||spoken>0)?2.4*spoken:talking&&conversation.voice?motion*ease((2.73-age)/.78)*abs(sin(age*10.4)*cos(age*3.1)):0;
     // The far lid of the measuring eye closes on its own.
     if(!far&&dist<24*24)painted.paint();painted.eyes.visible=!far;
     if(t>dartAt){darts++;const h=k=>abs(sin(darts*k)*43758.5453)%1;dartAt=t+.45+1.8*h(12.9);dart=h(78.2)*2-1;dartY=h(37.7)*2-1}
     {const k=reduced?1:1-exp(-34*dt),a=attend;gazeX+=(max(-1,min(1,(1-a)*dart*.8+a*(1.6*(yaw*attend-look)+.16*dart)))*motion-gazeX)*k;gazeY+=(((1-a)*dartY*.5+a*.1)*motion-gazeY)*k;open+=(accent/2.4-open)*(reduced?1:1-exp(-26*dt))}
     if(!child){
       if(hands.mouth&&!past){hands.mouth.work=painter.act;hands.mouth.since=painter.since;hands.mouth.watching=focus}
       painter.tick(t,dt,{talking,level:voiceLevel||(talking&&conversation.voice&&spoken===undefined?accent*.7:0),brush:!s.vincent,attend:talking?1:focus,yaw:look,offer,reduced,near:far?0:ease((16-Math.sqrt(dist))/4),speech,age:saidFor,listening,tone:conversation?.tone,heard:conversation?.heard});
       if(!far&&dist<14*14)wear(painter.felt,{wink:painter.wink*motion,smile:.3*offer});
       return
     }
     body.position.y=.86+.004*breath;
     const idle=sweep*(1-eager),peer=sweep*eager;
     body.rotation.set((child?.061:.014)-.019*breath+.053*offer+.085*peer-.05*idle+.03*accent*motion*.4,.19*look+.03*drift(t*.4,36)*motion-.07*peer*pageX,.017*breath-.01+.035*drift(t*.3,37)*motion);
     head.rotation.set(.019*breath+.063*nod+.012*accent+.12*thinking+.3*peer-.17*idle*pauseFor+.05*scratch-.09*lift-(child?.105:.022)*focus,
      .78*look+glance-.27*thinking-.2*peer+.11*peer*pageX+.5*idle*(pauseFor-.45),.05*drift(t*.45,38)*motion-.012+.018*nod+.13*idle*(pauseFor-.5)-.06*peer,'YXZ');
     // Keep the brush and pencil in the same fingers through the gesture.
     // The empty hand settles at the artist's side once the gift is taken.
     const elbowX=child?-.14-.11*lift-.172*raise:-.095-.81*offer+0;
     const wristX=child?-2.07-.37*lift-.036*scratch-.22*raise:-2.09-.12*offer+.07*thinking;
     right.shoulder.rotation.set(elbowX+.03*breath,-.04,-.125-.052*scratch-.036*breeze*sin(t));
     right.elbow.rotation.set(wristX-elbowX+.025*breath,0,.47-.2*offer+.087*scratch+.075*sweep*pageX-.37*raise);
     right.hand.rotation.set(-wristX+.026*nod,-.14+.069*breath,.064*scratch-.035+.16*idle*sin((t-jolt)*13)*exp(-(t-jolt)*3));
     tool.rotation.set(child?-.24:.07+.32*offer+.029*breath,0,child?-.38+.032*scratch:.48-.74*offer+.029*breath);
     left.shoulder.rotation.set(child?-.21-.105*raise:-.16+.025*breath,0,.147);
     left.elbow.rotation.set(child?-1.57-.407*raise:-1.59+.097*thinking,0,-.176);
     left.hand.rotation.set(child?1.78+.51*raise:2.07+.085*breath,.19, .021*sin(t*.74)*motion);
     // A mind of his own: habits when he is left alone, a wave for whoever
     // comes by, and hands that talk as fast as he does.
     seenFor=nearby>.35&&!talking?seenFor+dt:0;
     if(seenFor>0&&seenFor<.3&&t-waved>45&&raise<.1&&!talking){doing='wave';doingAt=t;doingFor=lasts.wave;waved=t}
     if(t-doingAt>doingFor||t<doingAt){turnNo++;doing=habits[turnNo%habits.length];doingAt=t;doingFor=lasts[doing]*(.85+.4*(abs(sin(turnNo*12.9898)*43758.5453)%1))}
     const u=t-doingAt,on=ease(u/.45)*ease((doingFor-u)/.5),busy=(1-raise)*motion,watched=focus>.6&&doing!=='wave'&&doing!=='giggle';
     const heart=kid.tick(t,dt,{speech,age:saidFor,level:voiceLevel,listening,tone:conversation?.tone,heard:conversation?.heard,doing:talking?'curious':raise>.3?'proud':watched?'curious':feelings[doing],strength:talking?1:.9,reduced});
     const B=heart.frame,b=heart.gesture;let want=0,wantLeft=0;
     if(talking&&b&&!conversation.mine){
       want=b.k*(raise>.2?.35:1);const w=t;
       const spot={self:[-.05,.32,.2,.6,.8,.2],you:[-.2,.42,.46,-.2,.5,.85],sky:[-.3,.86,.22,-.2,1,.2],down:[-.2,.16,.42,-.2,-.4,.9],far:[-.46,.46,.24,-.9,.4,.2],small:[.02,.34,.36,.5,.8,.3],big:[-.46,.6,.24,-.8,.7,.1],
         paint:[-.16+.12*sin(w*7),.5+.08*cos(w*7),.42,.2*cos(w*7),.8,.5],hand:[-.08,.5,.32,.4*sin(w*3),1,.2],listen:[-.18,.68,.07,-.3,.9,.1],light:[0,.4,.32,.3,.9,.4],count:[-.16,.56+.04*abs(sin(b.u*6)),.32,0,1,.2],wait:[-.18,.56,.42,0,1,.1],
         eyes:[-.12,.64,.27,-.2,.9,.4],give:[-.18,.36,.46,-.4,.6,.7],shrug:[-.36,.3,.32,-.8,.5,.4],no:[-.2+.1*sin(b.u*11),.42,.4,-.2,.9,.4]}[b.kind]||[-.14,.34,.34,.2,.9,.4];
       for(let i=0;i<3;i++){place[i]+=(spot[i]-place[i])*(1-exp(-13*dt));point[i]+=(spot[i+3]-point[i])*(1-exp(-13*dt))}
       if(b.kind==='big'||b.kind==='shrug')wantLeft=want;
     }else if(!talking){
       const s1=sin(t*17),spot={chew:[-.022,.60+.006*sin(t*7),.215,.92,.12,.3],shake:[-.27,.40+.055*s1,.33+.02*sin(t*21),-.3,.6+.4*s1,.6],giggle:[-.03,.60,.215,.3,.9,.1],yawn:[-.02,.60,.225,.5,.85,.1],fidget:[-.10,.42+.02*sin(t*6),.34,sin(t*6),.7,.4],wave:[-.29+.05*sin(t*12),.80,.24,-.3*sin(t*12)-.1,1,.1],peek:[-.19,.12,.38,-.2,.4,.8]}[doing];
       if(spot){want=on*busy;for(let i=0;i<3;i++){place[i]+=(spot[i]-place[i])*(1-exp(-15*dt));point[i]+=(spot[i+3]-point[i])*(1-exp(-15*dt))}}
     }
     armIn+=(want-armIn)*(1-exp(-9*dt));leftIn+=(wantLeft-leftIn)*(1-exp(-9*dt));
     const alone=(1-focus)*(talking?0:1)*on*busy,j=heart.laugh;
     body.rotation.x+=B.lean*1.3+.012*j+alone*(doing==='compare'?-.17:doing==='peek'?-.10:doing==='blow'?.16:doing==='tongue'?.13:doing==='erase'?.06:0);body.rotation.y+=.5*B.turn+alone*(doing==='peek'?-.24:0);
     body.position.y+=B.rise+.006*j;
     head.rotation.x+=B.chin+heart.nod+.03*j+alone*(doing==='peek'?-.46:doing==='compare'?.10+.0*u:doing==='blow'?.16:doing==='tongue'?.14:doing==='chew'?-.30:0);
     head.rotation.y+=heart.shake+B.turn+alone*(doing==='peek'?-.30+.12*sin(u*1.1):doing==='chew'?.26*sin(u*1.3):doing==='compare'?.10*sin(u*1.7):0);head.rotation.z+=B.tilt+alone*(doing==='compare'?.24*sin(u*1.7+.6):doing==='tongue'?-.12:0);
     if(talking&&b){const g=b.k;if(b.kind==='sky')head.rotation.x-=.32*g;if(b.kind==='down'||b.kind==='hand'||b.kind==='small')head.rotation.x+=.18*g;if(b.kind==='far')head.rotation.y-=.4*g*ease((1.4-b.u)*2);if(b.kind==='listen')head.rotation.z+=.18*g}
     if(doing==='erase'&&alone>.01){right.shoulder.rotation.z+=.10*sin(t*24)*alone;right.elbow.rotation.z+=.12*sin(t*24+.6)*alone}
     for(const [a,side] of [[right,-1],[left,1]])a.shoulder.position.y=.443+B.shoulders*1.2+.006*j;
     overlay(right,place,point,-1,armIn);if(leftIn>.01&&raise<.1)overlay(left,[.38,.4,.3],[.8,.5,.4],1,leftIn);
     if(!far&&dist<14*14)wear(heart);
   }
 }
 if(memory)return sitter(false,true);
 const artist=sitter(false),boy=sitter(true);
 return (...args)=>{artist(...args);boy(...args)}
}
