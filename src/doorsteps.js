import {dice} from './pastose.js';
// What people leave outside their doors. Every house says a little about who
// lives there: the baker's flour, the vintner's casks, somebody's boots. All
// of it is turned, laid and touched by the same hand as the walls.
const {sin,cos,PI}=Math;
const oak=0x8a5a30,honey=0xb98243,dark=0x3d2a33,iron=0x27335a,clay=0xb5572e,lime=0xc7c3ae,straw=0xd9ab4c,blue=0x3f6da8;
export function makeDoorsteps(hands,turf,{height,hit,shade}){
  const d=dice(7741),r=(a,b)=>a+(b-a)*d(),pick=a=>a[Math.floor(d()*a.length)];
  // A slab with six painted sides: planks, crates, benches.
  function slab(x,y,z,w,h,deep,c,turn=0,rough=.02){
    const X=[cos(turn),0,-sin(turn)],Z=[sin(turn),0,cos(turn)],U=[0,1,0],out=hands.beds.at(x,z),at=(a,b,e)=>[x+X[0]*a+Z[0]*e,y+b,z+X[2]*a+Z[2]*e],minus=v=>v.map(q=>-q);
    hands.stone(out,at(0,0,deep/2),X,U,Z,w,h,c,rough);hands.stone(out,at(0,0,-deep/2),minus(X),U,minus(Z),w,h,c,rough);
    hands.stone(out,at(w/2,0,0),minus(Z),U,X,deep,h,c,rough);hands.stone(out,at(-w/2,0,0),Z,U,minus(X),deep,h,c,rough);
    hands.stone(out,at(0,h/2,0),X,minus(Z),U,w,deep,c,rough);
  }
  function cask(x,z,s=1,lid=true){
    const y=height(x,z);shade(x,z+.1,1.1*s,1*s);
    hands.turned(x,y-.03,z,[[0,.27*s,dark],[.08*s,.30*s,oak],[.13*s,.315*s,iron],[.19*s,.325*s,oak],[.42*s,.355*s,honey],[.63*s,.325*s,oak],[.69*s,.315*s,iron],[.75*s,.30*s,oak],[.80*s,.275*s,honey],[.79*s,.24*s,dark],[.76*s,.005,lid?0x6d4527:0x2c5b92]],{sides:12,w:.045*s,len:.3*s,wild:.3});
    hit(x,z,.6*s,.6*s)
  }
  function pail(x,z,full=true){const y=height(x,z);hands.turned(x,y-.01,z,[[0,.13,dark],[.03,.14,oak],[.12,.155,iron],[.22,.175,honey],[.25,.172,0xe0b06a],[.22,.14,dark],[.20,.005,full?0x7fc0e6:dark]],{sides:10,w:.03,len:.15})}
  function pot(x,z,s,kind){
    const y=height(x,z),c=pick([clay,0xc56a35,blue]);
    hands.turned(x,y-.02,z,[[0,.11*s,dark],[.03*s,.13*s,c],[.17*s,.17*s,c],[.23*s,.19*s,0xe08a4e],[.27*s,.19*s,c],[.25*s,.15*s,0x2b1f2b],[.24*s,.005,0x2b1f2b]],{sides:10,w:.034,len:.14});
    if(!turf)return;
    for(let i=0;i<5;i++){const a=i*2.4,q=.07*s,top=turf.blade(0,x+q*sin(a),y+.21*s,z+q*cos(a),r(.22,.42)*s,.022,a,r(.1,.34),r(-.2,.2),0x3f6b3c,0xa9c765,4,false);if(kind>=0&&i%2===0)turf.flower(0,top,a,.085*s,kind,true)}
  }
  function crate(x,z,turn,fill){
    const y=height(x,z);shade(x,z,.9,.8);
    for(const h of [.09,.25])slab(x,y+h,z,.62,.13,.44,h>.1?honey:oak,turn);
    for(let i=0;i<7;i++){const a=(i%4-1.5)*.13,b=(i>3?.09:-.08),X=x+a*cos(turn)+b*sin(turn),Z=z-a*sin(turn)+b*cos(turn);hands.turned(X,y+.29,Z,[[0,.045,fill],[.05,.07,fill],[.10,.045,0xf6e0a0],[.115,.004,0xf6e0a0]],{sides:7,w:.024,len:.08})}
    hit(x,z,.7,.6)
  }
  function bench(x,z,turn){
    const y=height(x,z),c=cos(turn),s=sin(turn);shade(x,z,1.5,.7);
    for(const k of [-.5,.5])slab(x+k*c,y+.17,z-k*s,.09,.36,.3,dark,turn);
    for(const k of [-.09,.09])slab(x+k*s,y+.38,z+k*c,1.3,.06,.16,k<0?oak:honey,turn);
    hit(x,z,1.35*Math.abs(c)+.4*Math.abs(s),1.35*Math.abs(s)+.4*Math.abs(c))
  }
  function logs(x,z,turn,n=5){
    // Split ends towards the lane, bark in between.
    const y=height(x,z),X=[cos(turn),0,-sin(turn)],N=[sin(turn),0,cos(turn)],U=[0,1,0];shade(x,z,1.5,.8);
    for(let row=0;row<4;row++){
      slab(x,y+.09+row*.17,z,(n-.4*row)*.21,.15,.46,row%2?0x4a3340:0x5d4136,turn);
      for(let i=0;i<n-(row>1?1:0);i++){const a=(i-(n-1)/2+(row%2)*.35)*.205;hands.stone(hands.beds.at(x,z),[x+X[0]*a+N[0]*.25,y+.09+row*.17,z+X[2]*a+N[2]*.25],X,U,N,.17,.155,pick([0xd8a45c,0xc78a45,0xe6bf7a]),.03)}
    }
    hit(x,z,1.15*Math.abs(X[0])+.5*Math.abs(X[2]),1.15*Math.abs(X[2])+.5*Math.abs(X[0]))
  }
  function sack(x,z){const y=height(x,z);hands.turned(x,y-.03,z,[[0,.19,0x7d7460],[.10,.235,lime],[.28,.215,lime],[.40,.12,0xe5dfc4],[.44,.07,0x9b5a34],[.50,.11,lime],[.53,.004,0xf3edd0]],{sides:9,w:.045,len:.2,wob:.05,wild:.5})}
  function boots(x,z,turn){for(const k of [-.09,.09]){const X=x+k*cos(turn),Z=z-k*sin(turn),y=height(X,Z);hands.turned(X,y,Z,[[0,.055,dark],[.04,.06,0x5a3a2a],[.09,.05,0x5a3a2a],[.22,.052,0x7a5236],[.24,.03,dark]],{sides:7,w:.022,len:.1});hands.turned(X+.07*sin(turn),y,Z+.07*cos(turn),[[0,.05,dark],[.05,.045,0x7a5236],[.075,.004,0x9c6c45]],{sides:7,w:.02,len:.07})}}
  // The sign of a trade, on an iron arm out over the lane.
  function sign(x,y,z,c,mark){
    const out=hands.beds.at(x,z);
    for(const [a,b,w] of [[[x,y+.40,z],[x,y+.42,z+.74],.016],[[x,y+.12,z],[x,y+.40,z+.5],.011]])out.touch([0,1/3,2/3,1].map(t=>a.map((q,i)=>q+(b[i]-q)*t)),[1,0,0],w,colour(iron),{});
    for(const n of [-1,1]){
      hands.stone(out,[x+n*.025,y+.10,z+.44],[0,0,-n],[0,1,0],[n,0,0],.52,.46,c,.02);
      for(let i=0;i<7;i++){const a=i/7*2*PI,q=mark?.10:.13;out.touch([0,.5,1].map(t=>[x+n*.052,y+.10+q*cos(a+t*.9),z+.44+q*sin(a+t*.9)]),[n,0,0],.022,colour(mark?0xffe29a:0xf3b53d))}
    }
  }
  const colour=c=>hands.tone(c);
  return {cask,pail,pot,crate,bench,logs,sack,boots,sign,slab}
}
// Where it all stands, [x, z] on the lane side of the houses.
export function dressVillage(p,at){
  // The baker, by the well.
  p.sack(...at(-9.75,-2.62));p.sack(...at(-9.28,-2.5));p.crate(...at(-5.35,-2.45),.08,0xe8b25a);p.sign(-6.0,2.35,-2.88,0x7a3527,true);
  // The reader's house: geraniums and a bench in the evening light.
  p.pot(...at(6.45,-1.72),1.15,1);p.pot(...at(6.95,-1.62),.9,1);p.bench(11.2,-1.45,0);p.pail(...at(12.25,-1.5));
  // The vintner.
  p.cask(16.35,-3.85,1.12);p.cask(17.15,-3.78,.95,false);p.sign(18.0,2.45,-4.28,0x2f4f7d,false);p.pot(...at(20.9,-3.95),1.1,3);
  // Below the square.
  p.logs(11.35,-20.55,0);p.pail(...at(12.6,-20.62),false);p.pot(...at(16.2,-20.7),1.1,1);
  // The boy's house: small boots, big pots of sunflowers.
  p.boots(-22.35,-24.62,.2);p.pot(...at(-17.05,-24.6),1.3,2);p.pot(...at(-23.45,-24.58),1.2,2);
  // Neighbours west of the church.
  p.logs(-31.6,-24.35,0);p.cask(-28.2,-24.35,1);p.pot(...at(-12.7,-24.65),1.1,1);p.crate(-7.4,-24.55,-.1,0x9dbb58);
  // On the road from the grove.
  p.bench(-21.8,-2.5,0);p.pot(...at(-17,-2.55),1.2,3);p.pail(...at(-22.9,-2.5));
  // Across the stream.
  p.cask(35.05,-1.2,1.05);p.logs(38.6,-1.35,0);p.pot(...at(41.9,-18.8),1.2,1);p.crate(46,-18.75,.12,0xd6793a)
}
