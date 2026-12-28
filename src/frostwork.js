import {Paint,add,glaze,sampler} from './monet.js';

const {sin,cos,PI}=Math;
const bone=0xf6ebd0,snow=0xfff8e3,earth=0x392c1f,sable=0x171818;

// Draw the broad marks into the existing map. Reserve relief for the
// narrowest marks and those that break the silhouette against the snow.
export function frostwork({scene,height,g,smudge,tempera}){
  const [rand,choose]=sampler(156512);
  const p=new Paint();
  const line=([x,z],[u,v],r,c)=>{
    g.strokeStyle=c;g.lineWidth=r;
    g.beginPath();g.moveTo(x,z);g.lineTo(u,v);g.stroke();
  };
  const at=(x,z,h=0)=>[x,height(x,z)+h,z];
  g.save();
  // Dry oat hulls, caught in pairs on drooping stems. Only a few patches
  // have been blown bare, particularly on the right lip of the high bank.
  function oats(x,z,size,n){
    smudge(x,z,.71*size,.38*size,'#54463581');
    for(let i=0;i<n;i++){
      const X=x+rand(-.45,.45)*size,Z=z+rand(-.19,.25)*size,y=height(X,Z);
      const h=size*rand(.29,.83),r=h*rand(.74,1.53),a=2.4*i;
      const bend=t=>[X+r*t*cos(a),y-.043+h*t*(2.64-2.37*t),Z+r*t*sin(a)];
      const dye=choose([0xa3672a,0x805124,0xb47c33,0x7d4922]);
      const axis=[sin(a),0,-cos(a)];
      for(let j=0;j<10;j++){
        const s=bend(j/10),e=bend((j+1)/10);
        p.dash(s,e,.009-.00057*j,dye,.0085-.00057*j,dye,axis);
        if(j<6||rand(0,1)<.37)continue;
        for(const d of [-1,1]){
          const T=add(e,d*.04*cos(a),-.069*size,.035*d*sin(a));
          const hull=add(T,-d*.01*cos(a),.026,-d*.011*sin(a));
          p.dash(e,hull,.002,dye,.012,0xc99343,axis);
          p.dash(hull,T,.012,0xc99343,.002,dye,axis);
        }
      }
      // Scumbled earth punctured by a broken snow crust.
      const k=rand(.065,.17)*size;
      smudge(X,Z,k*1.74,k,'#1c1c18da');
      const A=at(X-k,Z,-.019),B=at(X+.72*k,Z-.39*k,-.015),C=at(X+.36*k,Z+.55*k,-.022);
      const top=at(X,Z,k*.46);
      p.tri(A,B,top,earth,0x69573c);p.tri(C,A,top,sable,earth);p.tri(B,C,top,earth,0x90744c);
      if(i%3)p.tri(add(top,-k*.4,-.01,0),add(top,k*.34,-.014,-.023),add(top,0,.007,k*.45),bone,snow);
      for(let j=0;j<8;j++){
        const r=k*(j%3+.54),u=X+r*cos(5.2*j),v=Z+r*sin(5.2*j);
        line([u,v],[u+.046,v+.015],.04,j%3?'#3f2a1c9d':'#fff7dd');
      }
      line([X,Z],[X-r*.57,Z+r*.16],.037,'#6c594450');
    }
  }
  for(const a of [[1.94,10.66,1.06,16],[2.65,10.88,.75,9],[5.53,4.92,.87,10],
    [-4.47,12.7,.74,8],[-1.28,1.36,.71,8],[-12.12,12.45,.92,9],
    [-16.95,6.12,.8,8],[9.28,-17.34,.87,9],[7.12,-29.46,.6,6],
    [-9.74,-24.29,.94,9],[18.67,10.93,.68,8],[13.74,1.24,.75,9]])oats(...a);

  // The stalks meet the ground at different heights. Seed heads stand
  // upright over flattened blades where the wind has combed the bank.
  function reeds(x,z,size){
    smudge(x,z,.69*size,.38*size,'#4136249c');
    for(let j=0;j<11;j++){
      const X=x+rand(-.42,.42)*size,Z=z+rand(-.31,.31)*size;
      const a=j*2.39,y=height(X,Z),h=size*rand(.43,1.11);
      const u=cos(a),v=sin(a),axis=[v,0,-u],joint=[X+.045*u,y+h*.32,Z+.045*v];
      const tip=add(joint,h*.26*u,h*.54,h*.26*v);
      const ink=choose([0x52371e,0x69471f,0x8e6029,0x734823]);
      p.dash([X,y-.066,Z],joint,.024,earth,.014,ink,axis);
      p.dash(joint,tip,.014,ink,.006,0xad7639,axis);
      const leaf=t=>add(joint,t*.42*u,h*(.78*t-.74*t*t),.42*t*v);
      for(let i=0;i<4;i++)p.dash(leaf(i/4),leaf((i+1)/4),.017-.003*i,ink,.014-.003*i,0xb48043,axis);
      if(j%3===0){
        const head=add(tip,.052*u,.145*h,.052*v);
        p.pole(tip,head,.026,earth,.023,4);
        p.dash(add(tip,.018,0,.016),add(head,.017,.007,.015),.009,0x865126,.011,bone);
        p.pole(head,add(head,.014*u,.042,.014*v),.022,bone,.005,3);
      }
      line([X,Z],[X-h*.55,Z+h*.17],.026,'#2d29216c');
    }
  }
  function pond(x,z,rx,rz,patches){
    const y=height(x,z);
    for(const [a,scale] of patches)reeds(x+1.031*rx*cos(a),z+1.031*rz*sin(a),scale);
    // Long strokes of indigo below the ice and the thin, displaced
    // white edge of a nick in the surface. Keep the playing field clear.
    for(let j=0;j<26;j++){
      const a=rand(0,2*PI),r=rand(.74,.936),span=rand(.074,.41);
      const point=(k,d=0)=>{
        const t=k*span/8,R=r+d+.014*sin(j+9*t);
        return [x+rx*R*cos(a+t),z+rz*R*sin(a+t)];
      };
      for(let k=0;k<8;k++){
        if(rand(0,1)<.18)continue;
        const A=point(k),B=point(k+1);
        line(A,B,.052,'#243b346b');line(point(k,.008),point(k+1,.008),.047,'#e1e1c485');
        if(k===4||k===5){
          p.dash([A[0],y-.003,A[1]],[B[0],y-.003,B[1]],.013,0xbec5ac,.003,0x899b86,[0,1,0]);
        }
      }
    }
    // Thin, overlapping shelves of ice with a blue-green fracture under
    // the pale lip. Group them into a few broken crescents.
    for(const [a,scale] of patches){
      let last;
      for(let j=0;j<14;j++){
        const t=a+(j-7)*.021*scale,R=.967+.009*sin(2.18*j)+rand(-.004,.003);
        const X=x+rx*cos(t)*R,Z=z+rz*sin(t)*R;
        const front=[X,y-.021,Z],lip=[X,y+rand(.027,.073),Z];
        const back=at(x+rx*cos(t)*1.047,z+rz*sin(t)*1.047,-.037);
        if(last){
          p.quad(last.front,front,lip,last.lip,0x466359,0xbcc9b9);
          p.quad(last.lip,lip,back,last.back,0xcbd1ba,bone);
          if(j%3)p.dash(last.lip,lip,.012,snow,.024,bone,[0,1,0]);
        }
        last={front,lip,back};
        smudge(X,Z,.34,.19,'#233c337a');
      }
    }
  }
  pond(4,-7.5,8.71,5.91,[[.13,.77],[.78,1.02],[.94,.52],[2.19,.88],[3.07,.62],[3.75,.91],[4.49,.62],[5.32,.82]]);
  pond(5,-24.5,11.6,4.7,[[.69,.75],[1.24,.99],[2.11,.63],[2.54,.87],[3.67,.88],[4.27,.53],[5.05,.72],[5.98,.8]]);

  // The narrow pair of blades fits the runners of the real sledge.
  // The mare's hooves leave staggered prints in the trough between them.
  const runner=(t,d)=>[18.94+14.2*t,-22.6+4.4*t*t*t+d];
  for(let i=0;i<80;i++){
    const t=i/80;
    if(i>22){
      for(const d of [-.437,.437]){
        const to=runner((i+1)/80,d);
        line(runner(t,d),to,.115,'#67624d96');
        line(runner(t,d+.063),runner((i+1)/80,d+.063),.04,'#fff9e7');
      }
    }
    if(i%3===0){
      const [x,z]=runner(t,(i%2?.22:-.22)+rand(-.04,.04));
      smudge(x,z,.19,.12,'#42382bc2');
      g.beginPath();g.ellipse(x,z,.093,.069,.17,.48,5.84);g.strokeStyle='#49392d9c';g.lineWidth=.043;g.stroke();
    }
  }
  // Firewood stacked under the gable, cut grain and a few splinters
  // picked out in ochre. Follow the actual angle of the inn wall.
  const log=(u,v,t)=>[-10+cos(.38)*u+sin(.38)*t,v,6.56+cos(.38)*t-sin(.38)*u];
  for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
    const u=.74+.223*i+j*.111,t=rand(3.63,3.8);
    const [x,,z]=log(u,0,t);
    const y=height(x,z)+.068+j*.185,c=choose([0x35271a,0x56331e,0x614121]);
    const foot=log(u,y,3.14),end=log(u,y,t);
    p.pole(foot,end,.116,c,.111,8);
    p.pole(end,log(u,y,t+.013),.104,0xb2783e,.009,8);
    p.pole(log(u,y,t+.013),log(u,y,t+.018),.067,0xd3984f,.004,7);
    const a=rand(.12,2.7),v=cos(a),w=sin(a);
    p.dash(log(u+.101*v,y+.101*w,t+.022),log(u+.014*v,y+.014*w,t+.021),.009,earth,.002);
    p.dash(log(u+.057*v,y+.057*w,t+.022),log(u+.015*v+.019*w,y+.016*w-.024*v,t+.023),.006,earth,.001);
    p.dash(log(u+.1,y+.024,t),log(u+.112,y+.01,3.15),.011,0x956536,.006,c,[1,0,0]);
    if(j===2||!i||i===3-j){
      p.pole(add(foot,0,.091,0),add(end,0,.108,0),.064,bone,.044,5);
    }
    smudge(x,z,.29,.25,'#4e372198');
    if(j===0)line([x,z],[foot[0],foot[2]],.205,'#423422c2');
  }
  // Jackdaws leave branching marks as they hop in search of grain.
  for(const [x,z,a] of [[2.24,5.64,2.7],[2.74,5.43,.67],[-6.36,-21.59,-.76]]){
    const y=height(x,z),c=cos(a),s=sin(a);
    const P=(u,v,w=0)=>[x+u*c-w*s,y+v,z+u*s+w*c];
    smudge(x-.068,z+.035,.24,.1,'#463c2fc3',-.31);
    p.oval(...P(0,.154),.096,.089,.092,0x1e2022,9);
    p.oval(...P(.08,.247),.061,.064,.061,0x292a29,9);
    p.pole(P(.113,.245),P(.201,.239),.023,sable,.002,5);
    for(const d of [-1,1]){
      const foot=(u,w,r=0)=>{const [X,,Z]=P(u,0,w);return at(X,Z,r)};
      const heel=foot(.018,.046*d,.004),knee=P(-.035,.069,.046*d);
      p.pole(P(-.018,.107,.041*d),knee,.012,sable,.009,4);
      p.pole(knee,add(heel,0,-.038,0),.009,sable,.006,4);
      for(const q of [-1,0,1])p.pole(heel,foot(.071,.046*d+.023*q,-.011),.006,sable,.003,3);
      smudge(heel[0],heel[2],.067,.05,'#211d19cf');
      p.oval(...P(.109,.251,.052*d),.009,.008,.009,0xd3cda9,5);
      p.quad(P(.053,.151,.093*d),P(.005,.203,.083*d),P(-.152,.18,.06*d),P(-.088,.142,.066*d),sable,0x2d3539);
      p.tri(P(.009,.186,.088*d),P(-.047,.204,.082*d),P(-.167,.177,.055*d),0x363f41,sable);
      p.tri(P(-.037,.134,.072*d),P(-.071,.175,-.033*d),P(-.272,.146,.039*d),sable);
    }
    for(let j=1;j<=7;j++){
      const X=x-.17*j*c,Z=z-.17*j*s+.039*(j%2);
      for(const dir of [-.81,0,.81])line([X,Z],[X+.077*cos(a+dir),Z+.077*sin(a+dir)],.026,'#514430a5');
    }
  }
  g.restore();
  glaze(p.mesh(scene,'Les roseaux et les choucas'),tempera,1.84,1.15);
}
