import * as T from 'three';
import {makeRoute} from './path.js';
import {drift,spring} from './performance.js';
// A cat somebody suggested with a handful of strokes and never went back to.
// Rush at it and it is only paint again. Stand still, and it comes.
const {sin,cos,min,max,abs,hypot,atan2,exp,PI,floor}=Math,TAU=2*PI;
const sat=x=>min(1,max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x)),mix=(a,b,t)=>a+(b-a)*t,wrap=a=>atan2(sin(a),cos(a));
const span=(u,a,b,c,d)=>smooth((u-a)/(b-a))*(1-smooth((u-c)/(d-c)));
const homes=[[4.6,.9],[-12,-12.6],[-2.6,-9.2],[13.6,-8.8],[7.2,-11],[-14,1],[1.9,-16.6],[-3.4,2.6]];
// The body in a dozen numbers: height of hips and shoulders, how far apart they
// are, the arch of the back, where the head is, and what each paw is up to.
const channels={hip:.235,hipZ:-.20,sh:.245,shZ:.15,arch:.035,headY:.30,headZ:.27,headX:0,look:0,nod:0,tilt:0,roll:0,side:0,tailUp:1,tailCurl:0,tailWag:.5,earL:0,earR:0,lid:0,mouth:0,
  ax:0,ay:0,az:0,bx:0,by:0,bz:0,cx:0,cy:0,cz:0,dx:0,dy:0,dz:0};
const keys=Object.keys(channels),slow=new Set(['tailUp','tailCurl','roll']),quick=new Set(['earL','earR','lid','ax','ay','az','cy','cz','cx','mouth']);
const sitting={hip:.10,hipZ:-.13,sh:.27,shZ:.08,arch:.02,headY:.385,headZ:.155,tailUp:0,tailCurl:1,tailWag:.35,cz:.12,dz:.12,az:.035,bz:.035};
export const acts={
  // What it does for its own sake. Seconds, then the pose at that moment.
  watch:[7,(u,q)=>({look:.7*drift(u*.5,3),tilt:.22*drift(u*.4,9),nod:-.12*sat(drift(u*.3,5)*2),tailWag:.3})],
  wash:[8.5,u=>{const s=sin(u*7.5),k=span(u,.4,1,7,8);return u<5?{ay:.21*k+.018*s*k,az:.10*k,ax:-.01*k,headY:.40-.055*k+.012*s*k,headZ:.16+.05*k,nod:.42*k+.16*s*k,lid:.8*k,mouth:.5*k*sat(s)}:{ay:.30*k+.035*s*k,az:.07*k,ax:-.045*k,headY:.40-.03*k,nod:.18*k+.12*s*k,tilt:.40*k,lid:k,look:-.3*k}}],
  hindwash:[7,u=>{const k=span(u,.3,1.2,5.6,6.7),s=sin(u*6.5);return {hip:.07,cy:.30*k,cz:.04*k,cx:.07*k,roll:-.16*k,headY:.40-.19*k,headZ:.16-.05*k+.02*s*k,look:.75*k,nod:.55*k+.12*s*k,lid:.7*k,arch:.02+.03*k,mouth:.4*k*sat(s)}}],
  scratch:[3.6,u=>{const k=span(u,.3,.6,2.7,3.2),s=sin(u*34);return {cy:(.28+.028*s)*k,cz:(.17+.02*s)*k,cx:.05*k,tilt:.62*k,look:.35*k,headY:.40-.05*k+.004*s*k,headZ:.16-.02*k,roll:-.12*k,lid:.9*k,earR:.8*k*sat(s),tailWag:1.2}}],
  bow:[5,u=>{const a=span(u,.2,1.1,2.1,2.7),b=span(u,2.6,3.2,3.9,4.7);return {hip:mix(.235,.29,a),hipZ:-.2-.03*a+.06*b,sh:.245-.13*a+.02*b,shZ:.15+.02*a+.09*b,arch:.035-.055*a+.05*b,headY:.30-.09*a+.05*b,headZ:.27+.03*a+.07*b,nod:-.35*a-.2*b,az:.16*a+.05*b,bz:.15*a+.05*b,cz:-.20*b,cy:.03*b,mouth:1.0*span(u,1,1.5,2,2.5),lid:max(a,b*.7),tailUp:1+.3*a,tailCurl:0,tailWag:.3,stand:1}}],
  arch:[4,u=>{const k=span(u,.3,1.2,2.6,3.6);return {arch:.035+.13*k,hipZ:-.2+.05*k,shZ:.15-.04*k,headY:.30-.03*k,headZ:.27-.04*k,nod:.3*k,tailUp:1.4,lid:.8*k,mouth:.8*span(u,1.2,1.7,2.3,2.8),stand:1}}],
  loaf:[13,u=>{const k=span(u,.2,1.4,11,12.7),n=smooth(sin(u*.55)*3);return {hip:mix(.10,.085,k),hipZ:-.13-.03*k,sh:mix(.27,.13,k),shZ:.08+.05*k,arch:.02+.05*k,headY:mix(.40,.215-.03*n,k),headZ:mix(.16,.22,k),nod:.12*n*k,lid:k*(.55+.45*n),az:-.05*k,bz:-.05*k,tailCurl:1.35,tailWag:.12,earL:.25*sat(drift(u*1.3,4)*3-1.6)}}],
  roll:[7.4,u=>{const k=span(u,.6,1.5,5.8,6.9),w=sin(u*2.6);return {hip:mix(.12,.10,k),sh:mix(.2,.10,k),roll:(1.9+.45*w)*k,arch:.03,headY:mix(.36,.14,k),headZ:mix(.18,.27,k),tilt:(1.1+.4*w)*k,look:.35*w*k,ay:.18*k+.05*sin(u*5)*k,by:.16*k+.05*sin(u*5+2)*k,cy:.15*k+.04*sin(u*4+1)*k,dy:.14*k,az:.08*k,lid:.35*k,mouth:.25*k,tailUp:.1,tailWag:1.1,tailCurl:.2}}],
  hunt:[6.4,u=>{const low=span(u,.2,1.1,3.2,3.35),wig=span(u,1.6,2,3.1,3.3),fly=span(u,3.25,3.42,3.62,3.95),miss=span(u,4.2,4.6,5.7,6.3),v=sin(u*21);return {hip:.235-.085*low+.17*fly,sh:.245-.115*low+.22*fly,hipZ:-.2+.03*low+.12*fly,shZ:.15+.01*low+.20*fly,side:.022*v*wig,headY:.30-.13*low+.24*fly,headZ:.27+.03*low+.20*fly,nod:-.05*low-.2*fly,ay:.26*fly,az:.20*fly,by:.24*fly,bz:.18*fly,cy:.12*fly,cz:-.08*fly,dy:.12*fly,dz:-.08*fly,tailUp:.12+.9*fly+.8*miss,tailWag:mix(.4,2.6,wig),earL:-.2*low,earR:-.2*low,lid:-.3*low,look:.6*sin(u*3)*miss,tilt:.35*miss,stand:1}}],
  moth:[6,u=>{const a=u*2.2,b=span(u,2.2,2.45,2.6,2.9)+span(u,3.7,3.9,4.05,4.4);return {headY:.42,nod:-.45-.12*sin(a),look:.55*sin(a*.8),tilt:.2*sin(a*1.3),ay:.33*b,az:.10*b,ax:.05*b*sin(a),sh:.27+.05*b,hip:.10,tailWag:1.1,lid:-.3,earL:-.15,earR:-.15}}]
};
const alone=['watch','wash','bow','loaf','hindwash','hunt','watch','scratch','moth','arch','roll'];
export function makeStrokeCat(scene,land,{sound,say}={}){
  const O=0xe8922c,L=0xffd27a,D=0x7a3516,I=0x16224a,W=0xfff3d0,G=0x5fd0a0;
  // Colour, width and which limb the stroke belongs to.
  const marks=[['back',O,.085],['back',L,.05,.03],['belly',D,.075],['flank',O,.09],['flank2',O,.085],['flank',L,.03,.035],['chest',W,.06],['haunch',O,.085],['haunch',D,.03,.03],['haunch2',O,.08],
    ['leg0',O,.036],['leg1',D,.034],['leg2',O,.036],['leg3',D,.034],['tail',O,.05],['tail',D,.02,.02],['neck',O,.075],['head',O,.082],['brow',L,.05],['cheek',W,.045],
    ['earL',D,.032],['earR',O,.032],['eyeL',G,.017],['eyeR',G,.017],['pupL',I,.007],['pupR',I,.007],['nose',0xd4574a,.013],['jaw',0x9a3028,.016],['whiskL',W,.0045],['whiskR',W,.0045],['stripe0',D,.022],['stripe1',D,.022],['stripe2',D,.02]];
  const J=8,pos=new Float32Array(marks.length*J*2*3),col=new Float32Array(pos.length),ix=[],c=new T.Color();
  marks.forEach(([,h],m)=>{for(let j=0;j<J;j++){const k=.86+.22*sin(j*1.7+m);for(let e=0;e<2;e++){c.setHex(h).multiplyScalar(k*(e?1.12:.86)).toArray(col,(m*J+j)*6+e*3)}if(j<J-1){const b=(m*J+j)*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(ix);
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));mesh.name='Katten av penseldrag';mesh.frustumCulled=false;scene.add(mesh);
  const cat={x:homes[0][0],z:homes[0][1],yaw:2,v:0,phase:0,clock:0,sit:1,paint:1,mode:'sit',left:8,home:0,path:[],calm:0,met:false,act:'watch',actAt:0,turns:0};
  let last;const eye=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3();
  const springs=Object.fromEntries(keys.map(k=>[k,spring(slow.has(k)?5:quick.has(k)?17:9.5,quick.has(k)?.62:.78)])),B={...channels,...sitting};for(const k of keys)springs[k].reset(B[k]);
  // Ears turn to what is heard and flick at nothing.
  let earAt=1,earSide=0,blinkAt=2,tailPhase=0;const tail=Array.from({length:6},(_,i)=>spring(12-i*1.1,.72));
  const ear=x=>{const s=sin(x*127.1+31.7)*43758.5453;return s-floor(s)};
  function curve(name,t){
    const p=cat.phase*TAU,m=sat(cat.v/.8),br=.004*sin(cat.clock*2.4)*(1+cat.purring),up=m*.012*sin(2*p);
    const R=(x,y,z)=>{const r=B.roll;if(abs(r)<.004)return [x+B.side*sat(-z*4+.2),y,z];const h=.10,X=x,Y=y-h,cr=cos(r),sr=sin(r);return [X*cr-Y*sr+B.side,max(.012,h*(1-.25*sat(r))+X*sr+Y*cr),z]};
    const hipY=B.hip+br*.5+.008*m*sin(2*p+.8),shY=B.sh+br+up,hipZ=B.hipZ,shZ=B.shZ;
    const H=(x,y,z)=>{const cl=cos(B.look),sl=sin(B.look),cn=cos(B.nod),sn=sin(B.nod),ct=cos(B.tilt),st=sin(B.tilt);const x1=x*ct-y*st,y1=x*st+y*ct,y2=y1*cn-z*sn,z2=y1*sn+z*cn;return R(B.headX+x1*cl+z2*sl,B.headY+br+up*1.2+y2,B.headZ+z2*cl-x1*sl)};
    const spine=t=>{const bow=B.arch*4*t*(1-t);return [.014*sin(p+t*2)*m*sin(t*PI),mix(hipY,shY,t)+bow,mix(hipZ,shZ,t)]};
    switch(name){
      case'back':{const q=spine(t);return R(...q)}
      case'belly':return R(0,mix(hipY-.06,shY-.09,t)+B.arch*1.6*t*(1-t),mix(hipZ+.04,shZ,t));
      case'flank':{const q=spine(t);return R(.037,q[1]-.022,q[2])}case'flank2':{const q=spine(t);return R(-.037,q[1]-.022,q[2])}
      case'chest':return R(0,mix(shY-.02,shY-.13,t),shZ+.045-.02*t);
      case'neck':{const q=[0,mix(shY+.02,B.headY-.015,t),mix(shZ+.01,B.headZ-.02,t)];return R(B.headX*t,q[1]+br,q[2])}
      case'haunch':case'haunch2':{const q=t*PI*1.3-.4,s=name==='haunch'?1:-1;return R(.045*s,hipY-.03+.055*sin(q),hipZ+.02+.06*cos(q))}
      case'tail':{
        // A tail is a sentence. The tip says it last.
        const i=min(5,floor(t*5.999)),f=t*5.999-i,w=mix(tail[max(0,i-1)].value,tail[i].value,f)*t,q=t*t,C=sat(B.tailCurl),U=max(0,B.tailUp)*(1-C*.95);
        const upY=.06*t*U+.27*q*U,hook=.05*sin(t*PI*1.2)*U,x=.13*w+.13*C*sin(t*2.7);
        return R(x,max(.016,hipY-.01-(1-U)*(hipY-.03)*smooth(t*2.2)*(C>.4?1:.75)+upY),hipZ-.035-.21*t*(1-.5*q*U)*(1-C*.75)-hook+C*.27*q)}
      case'head':{const q=t*TAU*.92+.5;return H(.036*cos(q),.034*sin(q),0)}
      case'brow':return H(.05*(t*2-1),.03-.012*(t*2-1)**2,.02);
      case'cheek':return H(.032*(t*2-1),-.022-.01*sin(t*PI)-.004*B.mouth,.045);
      case'earL':return H(-.052+.016*t-.03*B.earL*t,.036+.062*t*(1-.45*abs(B.earL)),-.035*B.earL*t);
      case'earR':return H(.052-.016*t+.03*B.earR*t,.036+.062*t*(1-.45*abs(B.earR)),-.035*B.earR*t);
      case'eyeL':case'eyeR':{const s=name==='eyeL'?-1:1,o=1-sat(B.lid);return H(s*(.036-.024*t),.008+.004*sin(t*PI)*o-.004*(1-o),.057)}
      case'pupL':case'pupR':{const s=name==='pupL'?-1:1,o=1-.95*sat(B.lid),w=B.lid<-.1?1.25:1;return H(s*.024,.008+(.008-.016*t)*o*w,.062)}
      case'nose':return H(-.008+.016*t,-.014,.068);
      case'jaw':{const o=B.mouth;return H((-.012+.024*t)*sat(o*3),-.024-.022*o*sin(t*PI),.060-.012*o)}
      case'whiskL':return H(-.018-.085*t,-.02+.012*sin(t*3)-.01*B.nod*t,.055-.03*t);case'whiskR':return H(.018+.085*t,-.02+.012*sin(t*3)-.01*B.nod*t,.055-.03*t);
      case'stripe0':case'stripe1':case'stripe2':{const i=+name[6],q=spine(.25+.25*i);return R(.034-.068*t,q[1]+.012+.028*sin(t*PI),q[2])}
      default:{
        // Four beats to the walk; at a trot the diagonals go together.
        const i=+name[3],front=i<2,right=i%2,run=sat((cat.v-.9)/.7),ph=p+mix([PI*.5,PI*1.5,0,PI][i],[0,PI,PI,0][i],run),x=(right?1:-1)*.040;
        const L='abcd'[front?(right?0:1):(right?2:3)],ox=B[L+'x'],oy=B[L+'y'],oz=B[L+'z'];
        const step=ph%TAU/TAU,air=step>.62?(step-.62)/.38:0,reach=air?mix(-1,1,smooth(air)):1-2*step/.62,lift=air?sin(air*PI):0;
        const top=front?[shY-.05,shZ]:[hipY-.03,hipZ+.02],foot=[x+ox*(right?1:-1),.012+oy+m*.05*lift,top[1]+oz+(front?.012:-.012)+m*.095*reach],bend=(front?.016:-.036)*(1+oy*2)*(1+m*lift);
        const q=[mix(x*1.05,foot[0],t),mix(top[0],foot[1],t),mix(top[1],foot[2],t)+bend*sin(t*PI)];
        return t>.86?R(q[0],foot[1]+.004,foot[2]+(t-.86)*.16):R(...q)
      }
    }
  }
  function vanish(){if(cat.mode==='gone')return;cat.mode='gone';cat.left=5+3*sin(cat.clock)**2;sound?.meow?.(true);if(!cat.told){cat.told=true;say?.('Den … löstes upp? Kanske om jag står alldeles stilla.')}}
  function body(dt,d,dx,dz,moving){
    // Which pose it is on its way to, before the springs have their say.
    const t=cat.clock,G={...channels},side=wrap(atan2(dx,dz)-cat.yaw);
    if(cat.mode==='sit'||cat.mode==='gone'){
      const [len,f]=acts[cat.act],u=t-cat.actAt;
      if(u>len){cat.turns++;let k=alone[floor(ear(cat.turns*1.9+cat.home)*alone.length)];if(k===cat.act)k='watch';if(d<2.6&&(k==='hunt'||k==='roll'&&cat.calm<1))k='watch';cat.act=k;cat.actAt=t}
      const q=f(min(u,len),cat);if(!q.stand)Object.assign(G,sitting);Object.assign(G,q);
      if(d<6&&!['wash','hindwash','scratch','hunt','loaf'].includes(cat.act)){G.look=max(-1.1,min(1.1,side))*.85+.2*G.look;G.nod-=.10*sat(2.5-d)}
    }else if(cat.mode==='purr'){
      // Round and round the legs, cheek first, with the tail like a question.
      const u=t*1.15,k=sin(u);G.arch=.06+.03*k;G.tailUp=1.35;G.tailWag=.9;G.tilt=.45*sin(u*1.3);G.headY=.31+.03*sin(u*1.3);G.nod=-.22;G.look=max(-.9,min(.9,side))*.8;G.lid=.75+.25*sin(u*.7);G.roll=-.10*Math.sign(side||1);G.side=.012*k;G.hip=.245+.012*sin(u*2);
      if(cat.left<2.6){Object.assign(G,sitting);G.look=side*.7;G.nod=-.42;G.lid=smooth(sin((2.6-cat.left)*2.4)*1.6)}
    }else{
      G.headY=.285+.01*sin(cat.phase*TAU*2);G.headZ=.29;G.look=max(-.5,min(.5,wrap((cat.want??cat.yaw)-cat.yaw)))*.8+.25*drift(t*.45,3);G.tailUp=cat.mode==='come'?1.3:.75;G.tailWag=.6;G.nod=.05;
    }
    cat.purring=cat.mode==='purr'?2+sin(t*24):0;
    if(t>earAt){earAt=t+.5+2.6*ear(t);earSide=ear(t*3)>.5?1:-1;cat.flick=t}
    const fl=max(0,1-abs(t-(cat.flick??-9)-.07)/.07);G[earSide>0?'earL':'earR']+=.8*fl;if(d<5&&!cat.calm)G[side>0?'earR':'earL']-=.35;
    if(t>blinkAt+.22)blinkAt=t+1.6+4*ear(t*7);G.lid=max(G.lid,t>blinkAt?sin(min(1,(t-blinkAt)/.22)*PI):-1);
    for(const k of keys)B[k]=springs[k].to(G[k],dt);
    tailPhase+=dt*(1.1+1.5*B.tailWag);const wag=B.tailWag*(sin(tailPhase)+.5*sin(tailPhase*2.3+1));for(let i=0;i<6;i++)tail[i].to(i?tail[i-1].value*1.04:max(-1.3,min(1.3,wag)),dt);
  }
  function tick(t,s,cam,speed){
    const dt=last===undefined||t<last?0:min(.2,t-last);last=t;cat.clock+=dt;
    const dx=s.x-cat.x,dz=s.z-cat.z,d=hypot(dx,dz);
    cat.calm=speed<.15?cat.calm+dt:0;cat.left-=dt;
    let goal=0,want=cat.yaw,sit=cat.mode==='sit'||cat.mode==='purr'?1:0;
    const settle=left=>{cat.mode='sit';cat.left=left;cat.act='watch';cat.actAt=cat.clock};
    if(api.lead){
      // On the long road it runs ahead, sits down, and looks back to see if anybody is coming.
      const [gx,gz]=api.lead,far=hypot(gx-s.x,gz-s.z),mine=hypot(gx-cat.x,gz-cat.z);
      if(d>24){const a=atan2(gx-s.x,gz-s.z)+.35,q=min(7,far*.6);cat.x=s.x+sin(a)*q;cat.z=s.z+cos(a)*q;cat.yaw=a;cat.paint=0;cat.path=[];cat.to=null}
      cat.paint=min(1,cat.paint+dt*.9);
      if(!cat.to||hypot(cat.to[0]-gx,cat.to[1]-gz)>1){cat.to=[gx,gz];cat.path=makeRoute(1,land.colliders,{x:cat.x,z:cat.z},[gx,gz,'',1.9])}
      const ahead=far-mine,go=mine>2.1&&ahead<(cat.v>.6?9.5:5.5);
      if(go){cat.mode='lead';const q=cat.path[0]||{x:gx,z:gz};if(hypot(q.x-cat.x,q.z-cat.z)<.5&&cat.path.length>1)cat.path.shift();want=atan2(q.x-cat.x,q.z-cat.z);goal=min(7.6,max(1.3,speed*1.18+1.1));sit=0}
      else{if(cat.mode!=='sit'){cat.mode='sit';cat.left=9;cat.act='watch';cat.actAt=cat.clock}want=atan2(dx,dz);sit=1}
      cat.calm=0
    }else if(cat.mode==='gone'||cat.mode==='lead'){
      if(cat.mode==='lead'){settle(6);cat.to=null}
      cat.paint=max(0,cat.paint-dt*1.15);
      if(cat.left<0&&!cat.paint){let k=cat.home;for(let i=0;i<9;i++){k=(k+3)%homes.length;if(hypot(homes[k][0]-s.x,homes[k][1]-s.z)>5)break}cat.home=k;[cat.x,cat.z]=homes[k];settle(9);cat.calm=0}
    }else{
      cat.paint=min(1,cat.paint+dt*.75);
      if(d<1.75&&speed>1.3&&cat.paint>.6)vanish();
      else if(cat.calm>1.6&&d<7&&d>.75&&cat.mode!=='come'){cat.mode='come';cat.path=makeRoute(1,land.colliders,{x:cat.x,z:cat.z},[s.x,s.z,'',1.2])}
      if(cat.mode==='come'){
        if(cat.calm<.2)settle(4);
        else if(d<.72){cat.mode='purr';cat.left=9;sound?.meow?.(false);if(!cat.met){cat.met=true;say?.('Hej, du. Du är nästan bara ett par streck.')}}
        else{const q=cat.path.length>1?cat.path[0]:{x:s.x,z:s.z};if(hypot(q.x-cat.x,q.z-cat.z)<.25&&cat.path.length>1)cat.path.shift();want=atan2(q.x-cat.x,q.z-cat.z);goal=mix(.75,1.35,sat((d-1.4)/2.5))}
      }else if(cat.mode==='purr'){want=atan2(dx,dz)+(cat.left>2.6?1.05*sin(cat.clock*.8):0);if(cat.calm<.2||cat.left<0)settle(5);else if(floor(cat.clock/2.6)!==floor((cat.clock-dt)/2.6))sound?.purr?.()}
      else if(cat.mode==='sit'){if(d<6&&cat.act==='watch'&&abs(wrap(atan2(dx,dz)-cat.yaw))>.9)want=atan2(dx,dz);const done=cat.clock-cat.actAt>acts[cat.act][0]-.1;if(cat.left<0&&done){cat.home=(cat.home+1+floor(cat.clock)%3)%homes.length;const h=homes[cat.home];cat.path=makeRoute(1,land.colliders,{x:cat.x,z:cat.z},[...h,'',.6]);cat.mode='walk'}}
      else if(cat.mode==='walk'){const q=cat.path[0];if(!q)settle(16+12*sin(cat.clock)**2);else{if(hypot(q.x-cat.x,q.z-cat.z)<.16)cat.path.shift();want=atan2(q.x-cat.x,q.z-cat.z);goal=.75}}
    }
    cat.want=want;cat.v+=(goal-cat.v)*(1-exp(-dt*4));cat.yaw+=wrap(want-cat.yaw)*(1-exp(-dt*(goal?5:2)));
    cat.x+=sin(cat.yaw)*cat.v*dt;cat.z+=cos(cat.yaw)*cat.v*dt;cat.phase+=cat.v*dt*2.35;
    cat.sit+=(sit-cat.sit)*(1-exp(-dt*4));
    body(dt,d,dx,dz,goal>0);
    mesh.visible=cat.paint>0&&(!cam||hypot(cam.position.x-cat.x,cam.position.z-cat.z)<34);if(!mesh.visible)return;
    const y=land.height(cat.x,cat.z)+.01,cy=cos(cat.yaw),sy=sin(cat.yaw);if(cam)eye.copy(cam.position);
    marks.forEach(([name,,w,off=0],m)=>{
      // Strokes leave one by one, turning outward, and return in their old order.
      const e=smooth(cat.paint*2.1-m/marks.length*1.1),out=1-e,q=m*2.4+cat.clock*.7;
      const place=(t,v)=>{const p=curve(name,t),r=out*(.35+.25*sin(m*5.1));const X=p[0]+cos(q)*r,Y=p[1]+off*(1-.7*sat(B.roll))+out*(.22+.3*sin(m*3.3)**2),Z=p[2]+sin(q)*r;return v.set(cat.x+X*cy+Z*sy,y+Y,cat.z+Z*cy-X*sy)};
      for(let j=0;j<J;j++){
        const t=j/(J-1);place(t,a);place(min(1,t+.08),b);if(t===1){place(.92,n);b.copy(a).add(a).sub(n)}
        b.sub(a);n.copy(eye).sub(a).cross(b).normalize();
        const k=w*.5*(.35+.65*sin((.12+.8*t)*PI))*e*(1+.12*sin(j*2.3+m)),o=(m*J+j)*6;
        pos[o]=a.x-n.x*k;pos[o+1]=a.y-n.y*k;pos[o+2]=a.z-n.z*k;pos[o+3]=a.x+n.x*k;pos[o+4]=a.y+n.y*k;pos[o+5]=a.z+n.z*k;
      }
    });
    g.attributes.position.needsUpdate=true;
  }
  const api={tick,cat,lead:null};return api;
}
