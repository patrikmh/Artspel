import {breadTime} from './winterDay.js';
import * as T from 'three';
import {Paint,glaze,sampler,mul,add} from './monet.js';

const {sin,cos,PI}=Math;
const ink=0x211c16,red=0xad3716,lapis=0x33403e,linen=0xffefcd,oak=0x654021,wax=0xe6be79;
const ridge=[-7.7,14.4],inn=[-15.6,4.2],door=[-23,-8];

// The same hat, black sloping shoulder and curled beard are repeated
// in the charcoal portrait. A child's contours, carved into limewood.
export function embers({scene,height,g,smudge,hit,cottage,elm,tempera}){
 const [rand,choose]=sampler(7227);
 function group(parent,x,y,z,yaw=0){
   const m=new T.Group();m.position.set(x,y,z);m.rotation.y=yaw;parent.add(m);return m
 }
 const place=([x,z])=>group(scene,x,height(x,z),z);
 const ledge=place(ridge),yard=place(inn),patio=place(door);
 const block=(p,x,y,z,w,h,d,c)=>{
   const q=(a,b,t)=>[x+a*w*.5,y+b*h*.5,z+t*d*.5];
   for(const a of [-1,1]){
     p.quad(q(-1,-1,a),q(1,-1,a),q(1,1,a),q(-1,1,a),mul(c,.43),c);
     p.quad(q(a,-1,-1),q(a,1,-1),q(a,1,1),q(a,-1,1),mul(c,a<0?.57:.91));
     p.quad(q(-1,a,-1),q(-1,a,1),q(1,a,1),q(1,a,-1),mul(c,a<0?.45:1.55));
   }
 };
 const wash=(p,root,name)=>glaze(p.mesh(root,name),tempera,1.73,1.2);
 const wire=(p,a,b,r,c,e=r)=>p.pole(a,b,r,c,e,5);
 function shadow(x,z,r){
   smudge(x-.36*r,z+.13*r,r*.69,.28*r,'#433c355e',-.32);
   smudge(x,z,r*.4,r*.19,'#23170fb0')
 }
 function lathe(p,rows,n=12){
   let last;
   for(const [h,w,d,c,z=0,x=0,k=0] of rows){
     const ring=[];
     for(let i=0;i<n;i++){
       const t=i*2*PI/n,f=1+.025*sin(i*8);
       ring.push([x+w*sin(t)*f,h+k*sin(t),z+d*cos(t)*f])
     }
     if(last)for(let i=0;i<n;i++){
       const j=(i+1)%n,shade=.87+.25*sin(2*PI*i/n+.8)+.035*cos(7*i);
       p.quad(last.ring[i],last.ring[j],ring[j],ring[i],mul(last.c,.83*shade),mul(c,shade))
     }
     last={ring,c}
   }
 }
 // The three figures are built to the same proportions. A bent knee,
 // a head leaning forwards or a hand outstretched changes the contour.
 function person(parent,role,x,y,z,yaw,pose){
   const p=new Paint(),man=role==='Pieter',child=role==='The boy',woman=!man&&!child;
   const seated=pose==='eat',sketch=pose==='draw',look=pose==='look';
   const body=group(parent,x,y,z,yaw);
   const fabric=man?0x34251c:child?red:lapis,shadow=mul(fabric,.47),lit=mul(fabric,1.64);
   const skin=man?0xd29058:child?0xe9a46e:0xc08560;
   const waist=seated?.59:.93,bend=seated?.175:look?.189:.042;
   if(child)body.scale.setScalar(.674);
   for(const s of [-1,1]){
     const ankle=[s*.138,.083,seated?.352:.122*s],knee=[s*.134,seated?.505:.454,seated?.41:.059*s+.052];
     wire(p,[s*.116,waist,0],knee,.103,ink,.096);
     wire(p,knee,ankle,.079,0x443329,.055);
     p.oval(...ankle,.075,.09,.093,ink);
     p.oval(...add(ankle,0,-.021,.096),.086,.059,.126,0x382519);
     p.oval(...add(ankle,0,-.042,.084),.086,.024,.15,ink);
   }
   const hem=seated?.132:child?.599:.424;
   lathe(p,[
     [hem,0,0,ink],[hem,.347,seated?.416:.26,ink,seated?.197:-.013,0,.026],
     [hem+.032,.351,seated?.419:.27,fabric,seated?.197:-.013,0,.031],
     [waist-.075,.258,seated?.314:.21,fabric,seated?.13:0],
     [waist,.209,.168,shadow],[waist+.036,.204,.172,0x483224],
     [waist+.17,.232,.17,fabric,.37*bend],[waist+.354,.281,.195,lit,.81*bend],
     [waist+.43,.273,.173,fabric,.96*bend],[waist+.488,.181,.159,man?oak:linen,bend],
     [waist+.54,.11,.103,ink,bend]
   ],16);
   for(let j=0;j<20;j++){
     const a=j*PI*.1+.12,s=sin(a),c=cos(a);
     const low=[s*.353,hem+.04,(seated?.42:.273)*c+(seated?.197:-.013)];
     p.dash(low,[.2*s,waist,.17*c],.017,j%2?shadow:lit,.004,fabric,[s,0,c]);
   }
   if(woman){
     p.quad([-.14,.574,.227],[.14,.574,.227],[.19,.25,.624],[-.16,.22,.624],0xb8a489,0x736657);
   }
   for(const s of [-1,1]){
     const shoulder=[s*.221,waist+.331,bend*.77],elbow=[s*.306,waist+.142,.154+bend];
     const hand=seated?[.179*s,.839,.59]:look?[s*.123,waist+.054,.48]:sketch?[.21*s,1.146+s*.083,.457]:[s*.157,1.142,.479];
     wire(p,shoulder,elbow,.121,fabric,.084);p.oval(...elbow,.092,.104,.09,shadow);
     p.oval(...shoulder,.118,.116,.111,fabric);
     wire(p,elbow,hand,.106,fabric,.052);
     const cuff=hand.map((v,i)=>.85*v+.15*elbow[i]);
     wire(p,cuff,hand,.065,man?oak:linen,.058);
     p.oval(...hand,.059,.052,.069,skin);
     for(let j=0;j<4;j++)wire(p,add(hand,.018*(j-1.6),.024,.039),add(hand,.019*(j-1.3)-.021*s,.004,.094-.009*j),.012,mul(skin,.92-.058*j),.007);
     p.oval(...add(hand,-.045*s,.019,.023),.022,.032,.054,skin);
     for(let i=0;i<5;i++){
       const f=i*.174,A=elbow.map((v,i)=>v+(hand[i]-v)*f);
       wire(p,add(A,.068*s,.037,.015),add(A,.011*s,.081,.014),.008,lit,.001);
     }
     if(man){
       wire(p,[s*.197,waist+.45,bend+.106],[.02*s,waist+.103,.196+.32*bend],.045,0x734522,.018);
       p.dash([s*.248,waist+.409,bend-.108],[s*.08,waist+.035,-.171],.016,shadow,.006);
     }
   }
   if(pose==='hill'){
     block(p,0,1.145,.505,.41,.285,.022,0xbe9154);
     for(let j=0;j<10;j++)p.dash([-.159,1.052+j*.008,.519],[rand(-.08,.174),1.062+j*.008,.519],.002,oak,.001);
     for(let i=0;i<4;i++){
       const x=-.053+i*.062,y=1.114+.037*sin(i);
       p.tri([x-.031,y,.52],[x,y+.034,.52],[x+.026,y+.008,.52],oak,ink);
       p.dash([x-.031,y,.52],[x-.027,y-.031,.52],.002,oak);
     }
     p.tri([-.106,1.11,.519],[-.117,1.24,.519],[-.126,1.11,.519],ink,oak);
     p.dash([-.113,1.174,.519],[-.079,1.199,.519],.002,ink,.001);
     p.dash([-.113,1.196,.519],[-.153,1.219,.519],.002,ink,.001);
     wire(p,[.143,1.132,.532],[.194,1.352,.56],.013,ink,.008);
   }
   if(man){
     for(let i=0;i<6;i++)p.oval(.008,waist+.089+i*.049,.186+bend*(.25+i*.08),.011,.011,.014,0xbf8650,5);
     wire(p,[-.136,waist+.44,bend-.122],[.254,waist-.071,-.102],.033,0x714026,.027);
     p.oval(.251,waist-.103,-.126,.135,.178,.065,oak);
     wire(p,[.141,waist-.029,-.157],[.351,waist-.059,-.157],.048,0x925935,.04);
     p.oval(.239,waist-.095,-.194,.021,.027,.014,wax);
   }
   // Set each foot into the snow independently. On the steep inn bank
   // even two heels a handspan apart can differ by a good ten centimetres.
   if(!seated){
     const k=body.scale.x;
     for(let i=0;i<p.v.length;i+=3){
       const a=p.v[i],b=p.v[i+2],h=p.v[i+1];
       if(h>.35)continue;
       const X=parent.position.x+x+k*(a*cos(yaw)+b*sin(yaw));
       const Z=parent.position.z+z+k*(b*cos(yaw)-a*sin(yaw));
       p.v[i+1]+=(height(X,Z)-parent.position.y-y-.008)/k*Math.min(1,(.35-h)/.2);
     }
   }
   wash(p,body,role);
   const head=group(body,0,waist+.658,bend+.056),q=new Paint();
   head.scale.setScalar(child?1.2:1);
   const beard=0x67351f;
   lathe(q,[[-.156,.063,.071,man?beard:skin,.021],[-.109,.106,.109,skin,.013],
     [-.045,.128,.133,skin],[.042,.129,.136,skin],[.104,.115,.122,0xa66843],
     [.16,.052,.073,oak],[.163,0,0,oak]],16);
   const d=(x,y,z,u,v,w,r,c,e=.001)=>q.dash([x,y,z],[u,v,w],r,c,e,c);
   for(const s of [-1,1]){
     q.oval(s*.122,-.031,0,.021,.041,.023,0xb56139);
     d(s*.014,.035,.133,s*.087,.028,.104,.009,ink,.005);
     d(s*.018,.007,.134,s*.074,.006,.114,.007,0xf5c987,.004);
     d(s*.015,.011,.137,s*.076,.012,.113,.005,0x41231b,.003);
     q.oval(s*.042,.006,.132,.007,.007,.006,ink,6);
     d(s*.031,-.032,.134,s*.103,-.048,.079,.007,0xbe5938,.021);
     d(s*.054,-.031,.126,s*.091,-.036,.1,.005,0xf2a26c);
     q.tri([0,.021,.139],[s*.024,-.054,.129],[.003,-.06,.185],s>0?0xc27a46:skin,0xe29360);
     if(woman)for(let i=0;i<4;i++)d(s*.044,-.005-i*.006,.124,s*.109,-.008-i*.009,.069,.002,0x99562f);
     if(man){
       q.tri([.112*s,-.043,.061],[0,-.102,.163],[.02,-.265,.142],beard,ink);
       for(let j=0;j<11;j++){
         const k=j/11;
         d(.107*k*s,-.096+.045*k,.163-.096*k,.013+.032*k*s,-.246+.05*k,.152-.005*k,.007,j%2?0x845431:0x492715);
       }
       d(.006*s,-.072,.152,.093*s,-.086,.104,.009,oak,.004);
     }
     for(let j=-1;j<7;j++){
       const a=-.258*j;
       wire(q,[s*.126*cos(a),.076,.142*sin(a)],[s*.117*cos(a),-.129+.019*sin(j),.13*sin(a)-.016],.024,woman?linen:j%2?beard:oak,.019)
     }
   }
   const lip=man?.164:.129;
   d(-.035,-.086,lip-.005,0,-.089,lip,.002,0x672918,.006);
   d(0,-.089,lip,.034,-.087,lip-.005,.005,0x672918);
   const cap=woman?linen:man?ink:0x714b2d;
   lathe(q,[[.068,.111,.112,ink],[.067,man?.236:.158,man?.207:.17,cap,.023,0,.024],
     [.086,man?.229:.157,man?.207:.17,cap,.021,0,.024],[.092,.162,.157,cap],
     [.16,.163,.157,mul(cap,.92),-.018,-.024,.03],[.205,.09,.094,cap,-.04,-.048,.028],[.221,0,0,cap,-.04,-.044]],15);
   if(woman)for(const s of [-1,1]){
     q.tri([s*.139,.094,.084],[s*.181,-.144,.071],[s*.118,-.144,-.128],linen,0xdec7a0);
     q.tri([s*.139,.094,.084],[s*.118,-.144,-.128],[0,.105,-.123],linen,0xb39472);
   }
   if(man){
     wire(q,[-.17,.077,.018],[-.239,.305,-.196],.007,0xb79260,.003);
     q.tri([-.194,.214,-.1],[-.262,.21,-.15],[-.239,.306,-.196],0x775533,wax);
     q.tri([-.194,.214,-.1],[-.239,.306,-.196],[-.209,.226,-.151],0xa87a3d,wax)
   }
   wash(q,head,role+' · gaze');
   return {body,head}
 }
 // A narrow strip of linden board with end grain and three generations of
 // charcoal. A standing child has only reached the first outlines.
 function charcoal(parent){
   const paper=new Paint(),frame=new Paint(),drawing=new Paint();
   block(frame,0,.92,-.19,.758,.972,.068,oak);
   for(const side of [-1,1]){
     const x=.238*side;
     wire(frame,[x*1.27,-.39,-.231],[x,1.52,-.229],.031,oak);
     wire(frame,[x,-.44,-.73],[x,.95,-.23],.032,0x563526);
     wire(frame,[x,-.05,-.38],[x,.38,-.55],.024,oak);
     frame.oval(x,1.385,-.155,.017,.017,.011,ink,6)
   }
   block(frame,.012,.421,-.143,.86,.06,.147,oak);
   for(let j=0;j<4;j++)wire(frame,[.12+.043*j,.46,-.108],[.16+.05*j,.456,-.109],.012,ink,.01);
   for(let j=0;j<10;j++)block(frame,j*.074-.331,.903,-.151,.074,.927,.013,choose([0xd1a66b,0xd4ac76,0xdcbb80]));
   for(let j=0;j<103;j++){
     const x=rand(-.361,.361),y=rand(.477,1.328);
     frame.dash([x,y,-.143],[x+.008,Math.min(1.364,y+rand(.038,.19)),-.143],.0006,j%4?0xb78d5a:0xebcd96,.0017);
   }
   wash(frame,parent,'Limewood');
   // The stick shivers on the hard ridges of the grain.
   function line(p,pts,r=.005,col=ink){
     let prev;
     for(const [x,y] of pts){
       if(prev){
         const [u,v]=prev,n=Math.ceil(Math.hypot(u-x,v-y)*24);
         let q=[u,v,-.14];
         for(let j=1;j<=n;j++){
           const b=[u+(x-u)*j/n+rand(-.002,.002),v+(y-v)*j/n+rand(-.002,.002),-.14];
           p.dash(q,b,r*rand(.65,1.14),col,r*rand(.52,1.2));q=b
         }
       }
       prev=[x,y]
     }
   }
   for(let i=0;i<12;i++){
     const x=rand(-.32,.27),y=rand(.536,.748);
     line(paper,[[x,y],[x+.047,y+.031]],.002,oak);
   }
   line(paper,[[-.353,.771],[-.264,.792],[-.186,.875],[.027,.861],[.147,.849],[.338,.954]],.003);
   line(paper,[[-.325,.824],[-.265,.875],[-.206,.829],[-.218,.773],[-.306,.782],[-.325,.824]]);
   line(paper,[[.257,.899],[.263,1.008],[.281,1.076],[.294,1.014],[.302,.932]]);
   line(paper,[[-.163,.63],[-.137,.914],[-.077,1.018],[-.102,1.142],[.036,1.156],[.064,1.118],[.121,1.093],[.075,1.074],[.069,1]]);
   line(paper,[[-.203,1.154],[.159,1.171]],.012);
   line(paper,[[-.137,1.167],[-.102,1.263],[-.021,1.269],[.07,1.235],[.091,1.17]],.008);
   line(drawing,[[-.121,1.197],[-.184,1.284],[-.181,1.313],[-.148,1.279],[-.125,1.211]]);
   line(drawing,[[-.074,1.06],[.034,.933],[.075,1.035],[-.019,1.04]],.009);
   line(drawing,[[-.036,1.117],[.033,1.122]],.007);
   line(drawing,[[.023,1.12],[.024,1.103]],.007);
   line(drawing,[[-.088,1.126],[-.084,1.022],[-.158,.911],[-.182,.663],[.091,.687],[.057,.906],[.164,.824],[.215,.863],[.136,1.009],[.074,1.016]],.009);
   line(drawing,[[-.097,.922],[-.031,.798],[.212,.912],[.146,.998],[.016,.944]],.006);
   for(const x of [-.095,.046])line(drawing,[[x,.698],[x+.027,.539],[x+.115,.546]],.012);
   for(let j=0;j<14;j++){
     const x=j*.012;
     line(drawing,[[x-.098,1.239-.13*x],[x-.126,1.17]],.004);
     line(drawing,[[x-.061,1.05],[x*.33-.007,.965+x*.39]],.004);
     line(drawing,[[x-.107,.834],[x-.171,.674]],.004,j%3?ink:oak);
   }
   return [paper.mesh(parent,'The hill'),drawing.mesh(parent,'The man on the hill')];
 }
 function stool(p,x,y,z){
   block(p,x,y+.398,z,.494,.099,.465,oak);
   block(p,x,y+.45,z,.488,.018,.459,0x885734);
   for(const a of [-1,1])for(const b of [-1,1]){
     wire(p,[x+.156*a,y+.38,z+.14*b],[x+.209*a,y,z+.189*b],.042,0x482c1d,.034);
     wire(p,[x+.171*a,y+.21,z-.161],[x+.171*a,y+.21,z+.161],.021,oak)
   }
 }
 // The white ridge and the ash under the table give a place to the painter
 // even on the last day, after he has left it empty.
 const desk=new Paint();
 stool(desk,-.836,.131,.08);
 const quire=(x,y,z,c)=>{
   desk.quad([x-.192,y,z-.122],[x+.177,y,z-.144],[x+.194,y+.021,z+.129],[x-.17,y,z+.126],c,wax);
 };
 for(let i=0;i<8;i++)quire(-.834+rand(-.029,.03),.591+i*.003,.12,i===7?linen:oak);
 for(let j=0;j<15;j++){
   const x=-1.003+j*.022;
   desk.dash([x,.624,.086],[x+.034,.624,.137+.043*sin(j)],.004,ink,.001,oak,[0,1,0]);
 }
 desk.oval(-.74,.684,-.064,.081,.087,.078,0x3c2b1d);
 for(let j=0;j<4;j++){
   const end=[-.81+j*.051,.924+.053*cos(j),-.074];
   wire(desk,[-.74,.677,-.064],end,.009,oak,.006);
   wire(desk,end,add(end,.008,.057,0),.013,ink,.001);
 }
 wash(desk,ledge,'The leaves left behind');
 hit(-8.53,14.48,.46,.434);
 shadow(-8.52,14.45,.94);
 const painter=person(ledge,'Pieter',0,0,0,2.38,'hill');
 const visitor=person(scene,'Pieter',0,0,0,0,'look');
 const listener=person(yard,'Pieter',-.726,.197,.08,1.498,'look');
 const boy=person(yard,'The boy',.594,-.129,.087,-1.672,'draw');
 const [study,portrait]=charcoal(yard);
 const chalk=new Paint();
 wire(chalk,[.302,.59,-.079],[.144,.753,-.14],.013,ink,.006);
 chalk.oval(.302,.59,-.079,.031,.023,.021,ink);
 const stick=wash(chalk,yard,'The charcoal');
 hit(inn[0]+.14,inn[1]-.187,1.131,.433);
 shadow(...inn,1.212);shadow(inn[0]+.578,inn[1]+.061,.96);
 // A boardwalk accommodates the sideways slope of the snow. Long
 // legs pass through the drift, so no bench floats above the hillside.
 const trestle=new Paint(),sill=.336,top=sill+.765;
 smudge(...door,2.638,2.002,'#1c1c18eb');
 for(let j=0;j<2;j++)block(trestle,0,.063+j*.104,1.264-.198*j,1.97,.115,.218,oak);
 block(trestle,0,.112,.946,3.546,.256,.068,0x473224);
 cottage(-23.76,-12.1,5.1,4.21,3.043,-.092,true);
 elm(-26.88,-9.41,6.237,.191,true);
 elm(-27.9,-6.8,5.3,.229,true);
 for(let i=0;i<15;i++){
   const x=-1.68+.24*i;
   block(trestle,x,sill-.067,-.493,.235,.127,2.934,choose([0x744426,0x654021,0x815439]));
   for(const z of [-1.77,.884])trestle.oval(x,sill,z,.016,.009,.016,ink,5);
   for(let j=0;j<9;j++){
     const z=rand(-1.89,.5),u=x+rand(-.095,.095);
     trestle.dash([u,sill,z],[u+.015,sill,z+rand(.186,.46)],.007,choose([oak,0x43241b,0xb47c40]),.002,oak,[0,1,0]);
   }
 }
 for(const s of [-1,1]){
   block(trestle,1.639*s,sill-.22,-.43,.134,.227,2.8,ink);
   for(const v of [-1,1]){
     block(trestle,1.643*s,sill-.556,.943*v-.231,.134,.953,.133,oak);
     block(trestle,.494*s,sill+.364,.291*v,.089,.744,.077,0x492d1a);
   }
   stool(trestle,1.033*s,sill,0);
   block(trestle,.488*s,sill+.29,0,.043,.074,.677,ink);
 }
 for(let i=0;i<5;i++)block(trestle,0,top-.037,.177*(i-2),1.33,.074,.176,0x7d4827);
 for(let i=0;i<48;i++){
   const x=rand(-.636,.429),z=rand(-.426,.426);
   trestle.dash([x,top+.001,z],[x+.132,top+.001,z-.013],.005,i%2?oak:0xa86a39,.002,oak,[0,1,0]);
 }
 // Two spoons and two bowls, one with an undisturbed film of cream.
 for(const s of [-1,1]){
   const x=.382*s;
   trestle.oval(x,top+.021,0,.161,.026,.153,0x39211a);
   wire(trestle,[x,top+.028,0],[x,top+.11,0],.103,0x98633c,.169);
   trestle.oval(x,top+.102,0,.168,.022,.167,0xc3894d,12);
   trestle.oval(x,top+.115,0,.145,.013,.141,0x42281b,10);
   trestle.oval(x,top+.127,0,.14,.006,.136,0xe9b251);
   trestle.oval(x*.76,top+.023,.209*s,.055,.019,.043,oak);
   wire(trestle,[x*.76,top+.027,.209*s],[x*1.463,top+.031,.274*s],.011,0xab7247,.021);
   trestle.oval(x*.66,top+.019,-.307*s,.068,.015,.07,ink);
   wire(trestle,[x*.66,top+.01,-.307*s],[x*.66,top+.159,-.307*s],.066,0x814827,.069);
   trestle.oval(x*.66,top+.159,-.307*s,.069,.009,.069,ink);
 }
 wire(trestle,[.028,top,-.249],[.028,top+.236,-.249],.069,0x71431e,.026);
 wire(trestle,[.028,top+.209,-.249],[.028,top+.482,-.249],.025,linen,.027);
 wire(trestle,[.028,top+.48,-.249],[.028,top+.52,-.249],.006,ink);
 wash(trestle,patio,'Laid for two');
 const flame=new Paint();
 flame.oval(0,.039,0,.019,.062,.021,0xffbb33);
 flame.oval(0,.027,.012,.011,.029,.015,0xfff6bc);
 const light=flame.mesh(patio,'The wick');light.position.set(.028,top+.519,-.249);
 const dough=new Paint();
 dough.oval(.004,top+.115,.114,.211,.105,.156,0xcd782c,14);
 for(let j=-1;j<2;j++){
   const d=.083*j;
   for(let k=0;k<8;k++){
     const q=i=>[d+i*.011-.044,top+.123+.097*sin(.394*i)-.64*d*d,.117+.115*cos(.394*i)];
     wire(dough,q(k),q(k+1),.01,k%3?0xffcc76:0xf9b465,.007)
   }
 }
 for(let i=0;i<37;i++)dough.oval(rand(-.18,.18),top+.008,rand(.284,.39),.006,.005,.006,wax,4);
 const bread=wash(dough,patio,'The broken bread');
 const host=person(patio,'The innkeeper’s wife',-1.033,sill,0,1.42,'eat');
 const guest=person(patio,'Pieter',1.033,sill,0,-1.42,'eat');
 // Short, layered umber shadows sit on the sloping bank. Unlike the
 // footprints they follow the painter to the scene that was chosen.
 function soles(person,parent){
   const p=new Paint();
   const {x,z}=person.body.position;
   const pos=(u,h,d)=>[x+u,height(parent.position.x+x+u,parent.position.z+z+d)-parent.position.y+h,z+d];
   for(let j=0;j<3;j++){
     const point=v=>{
       const r=v*PI/12,l=.21+.246*j;
       return pos(l*cos(r)-j*.258,.028-j*.004,.17*sin(r)+j*.086-.31*l*cos(r))
     };
     for(let i=0;i<24;i++)p.tri(pos(-j*.258,.028-j*.004,j*.086),point(i),point(i+1),ink,0x584733);
   }
   return p.mesh(parent,'Schaduw',{transparent:true,opacity:.37,depthWrite:false})
 }
 const ridgeShadow=soles(painter,ledge),portraitShadow=soles(listener,yard);
 hit(...door,2.47,1.051);
 shadow(...door,2.74);
 const fixed=new Paint();
 for(let j=0;j<3;j++){
   const x=-1.82-.179*j;
   for(let i=0;i<4-j;i++){
     const z=.329-j*.059;
     wire(fixed,[x,.093+.179*i,z],[x,.1+.179*i,z-1.47],.09,oak,.092);
     fixed.oval(x,.093+.179*i,z,.087,.089,.024,0xaf723e);
   }
 }
 for(let j=0;j<23;j++){
   const x=-1.99+rand(-.128,.168),z=rand(-.95,.229);
   fixed.oval(x,.7+(x+1.82)*.96+.029*sin(j),z,.134,.09,.16,linen,6);
 }
 wash(fixed,patio,'The wood by the door');
 return function tick(t,s={}){
   const w=s.winter||{},atInn=w.end==='child',atTable=w.end==='supper';
   painter.body.visible=ridgeShadow.visible=!w.end;
   const visit={toy:[3.03,-21,.02],pair:[7.95,-20.77,0],hunt:[-13.2,12.85,-2.36]}[w.end];
   visitor.body.visible=!!visit;
   if(visit){
     visitor.body.position.set(visit[0],height(visit[0],visit[1]),visit[1]);
     visitor.body.rotation.y=Math.PI+visit[2];visitor.head.rotation.y=.27*sin(.61*t);
   }
   listener.body.visible=portrait.visible=portraitShadow.visible=atInn;
   study.visible=stick.visible=atInn||!!w.coal;
   host.body.visible=guest.body.visible=atTable;bread.visible=atTable||!!w.bread||w.loaf==='supper'&&w.minute>=breadTime(w);
   painter.head.rotation.y=.27*sin(t*.71);
   painter.head.rotation.x=.066+.069*sin(.53*t);
   listener.head.rotation.x=.576+.047*cos(t);
   listener.head.rotation.y=-.062+.15*sin(.82*t);
   boy.head.rotation.x=atInn?-.29:.103+.105*sin(1.87*t);
   boy.head.rotation.y=atInn?.39:.186;
   stick.rotation.z=.019*sin(5*t);
   light.scale.y=1+.168*sin(8*t)+.079*cos(17*t);light.rotation.z=.17*cos(6*t);
   host.head.rotation.x=(atTable?.074:.306)+.063*sin(t);
   host.head.rotation.y=atTable?-.118:-.297;
   guest.head.rotation.x=.058+.063*cos(.937*t);
   guest.head.rotation.y=.104;
 }
}
