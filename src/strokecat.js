import * as T from 'three';
import {makeRoute} from './path.js';
import {drift} from './performance.js';
// A cat somebody suggested with a handful of strokes and never went back to.
// Rush at it and it is only paint again. Stand still, and it comes.
const {sin,cos,min,max,hypot,atan2,exp,PI,floor}=Math,TAU=2*PI;
const sat=x=>min(1,max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x)),mix=(a,b,t)=>a+(b-a)*t;
const homes=[[4.6,.9],[-12,-12.6],[-2.6,-9.2],[13.6,-8.8],[7.2,-11],[-14,1],[1.9,-16.6],[-3.4,2.6]];
export function makeStrokeCat(scene,land,{sound,say}={}){
  const O=0xe8922c,L=0xffd27a,D=0x7a3516,I=0x16224a,W=0xfff3d0,G=0x5fd0a0;
  // Colour, width and which limb the stroke belongs to.
  const marks=[['back',O,.085],['back',L,.05,.03],['belly',D,.075],['flank',O,.09],['flank',L,.03,.035],['chest',W,.06],['haunch',O,.085],['haunch',D,.03,.03],
    ['leg0',O,.036],['leg1',D,.034],['leg2',O,.036],['leg3',D,.034],['tail',O,.05],['tail',D,.02,.02],['head',O,.082],['brow',L,.05],['cheek',W,.045],
    ['earL',D,.032],['earR',O,.032],['eyeL',G,.017],['eyeR',G,.017],['pupL',I,.007],['pupR',I,.007],['nose',0xd4574a,.013],['whiskL',W,.0045],['whiskR',W,.0045],['stripe0',D,.022],['stripe1',D,.022],['stripe2',D,.02]];
  const J=7,pos=new Float32Array(marks.length*J*2*3),col=new Float32Array(pos.length),ix=[],c=new T.Color();
  marks.forEach(([,h],m)=>{for(let j=0;j<J;j++){const k=.86+.22*sin(j*1.7+m);for(let e=0;e<2;e++){c.setHex(h).multiplyScalar(k*(e?1.12:.86)).toArray(col,(m*J+j)*6+e*3)}if(j<J-1){const b=(m*J+j)*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(ix);
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));mesh.name='Katten av penseldrag';mesh.frustumCulled=false;scene.add(mesh);
  const cat={x:homes[0][0],z:homes[0][1],yaw:2,v:0,phase:0,clock:0,sit:1,paint:1,mode:'sit',left:8,home:0,path:[],calm:0,met:false};
  let last;const eye=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3();
  function curve(name,t){
    const s=cat.sit,p=cat.phase*TAU,m=sat(cat.v/.8),br=.004*sin(cat.clock*2.4),lick=cat.lick||0;
    const hx=.0,hy=mix(.30,.40,s)+br-.12*lick+.012*m*sin(2*p),hz=mix(.27,.16,s)+.02*lick,look=cat.look||0;
    const H=(x,y,z)=>{const cx=cos(look),sx=sin(look);return [hx+x*cx+z*sx,hy+y,hz+z*cx-x*sx]};
    const hipY=mix(.235,.10,s),hipZ=mix(-.2,-.13,s),shY=mix(.245,.27,s),shZ=mix(.15,.08,s);
    switch(name){
      case'back':return [.012*sin(p)*m*sin(t*PI),mix(hipY,shY,t)+.035*sin(t*PI)+br,mix(hipZ,shZ,t)-.03*s*sin(t*PI)];
      case'belly':return [0,mix(hipY-.06,shY-.09,t),mix(hipZ+.04,shZ,t)];
      case'flank':return [.035,mix(hipY-.01,shY-.03,t)+.012*sin(t*PI),mix(hipZ,shZ,t)];
      case'chest':return [0,mix(shY-.02,shY-.13,t),shZ+.045-.02*t];
      case'haunch':{const q=t*PI*1.3-.4;return [.045,hipY-.03+.055*sin(q),hipZ+.02+.06*cos(q)]}
      case'tail':{const q=t*t,w=sin(cat.clock*1.7-t*3.2),up=1-s;return [.10*w*t+.12*s*sin(t*3),hipY+up*(.06*t+.26*q)-s*.07*(1-t)*1+.02*w*t,hipZ-.04-.2*t*(1-.45*q*up)+s*.16*q]}
      case'head':{const q=t*TAU*.92+.5;return H(.036*cos(q),.034*sin(q),0)}
      case'brow':return H(.05*(t*2-1),.03-.012*(t*2-1)**2,.02);
      case'cheek':return H(.032*(t*2-1),-.022-.01*sin(t*PI),.045);
      case'earL':return H(-.052+.016*t,.036+.062*t-.0*t,-.0);
      case'earR':return H(.052-.016*t,.036+.062*t,-.0);
      case'eyeL':return H(-.036+.024*t,.008+.004*sin(t*PI),.057);
      case'eyeR':return H(.036-.024*t,.008+.004*sin(t*PI),.057);
      case'pupL':return H(-.024,.016-.016*t,.062);case'pupR':return H(.024,.016-.016*t,.062);
      case'nose':return H(-.008+.016*t,-.014,.068);
      case'whiskL':return H(-.018-.085*t,-.02+.012*sin(t*3),.055-.03*t);case'whiskR':return H(.018+.085*t,-.02+.012*sin(t*3),.055-.03*t);
      case'stripe0':case'stripe1':case'stripe2':{const i=+name[6],u=.25+.25*i;return [.03-.06*t,mix(hipY,shY,u)+.045+.03*sin(t*PI),mix(hipZ,shZ,u)]}
      default:{
        const i=+name[3],front=i<2,right=i%2,ph=p+(i===0||i===3?0:PI),x=(right?1:-1)*.042,top=front?[shY-.06,shZ]:[hipY-.04,hipZ+.02];
        const swing=m*.085*cos(ph),lift=m*.045*max(0,sin(ph)),paw=front&&right?lick:0;
        const fz=(front?mix(shZ,shZ+.035,s):mix(hipZ,hipZ+.12,s))+swing,fy=.012+lift+paw*.2;
        return [x,mix(top[0],fy,t),mix(top[1],fz+paw*.06,t)+(front?.012:-.03)*sin(t*PI)*(1-s*.5)]
      }
    }
  }
  function vanish(){if(cat.mode==='gone')return;cat.mode='gone';cat.left=5+3*sin(cat.clock)**2;sound?.meow?.(true);if(!cat.told){cat.told=true;say?.('Den … löstes upp? Kanske om jag står alldeles stilla.')}}
  function tick(t,s,cam,speed){
    const dt=last===undefined||t<last?0:min(.2,t-last);last=t;cat.clock+=dt;
    const dx=s.x-cat.x,dz=s.z-cat.z,d=hypot(dx,dz);
    cat.calm=speed<.15?cat.calm+dt:0;cat.left-=dt;
    let goal=0,want=cat.yaw,sit=cat.mode==='sit'||cat.mode==='purr'?1:0;
    if(cat.mode==='gone'){
      cat.paint=max(0,cat.paint-dt*1.15);
      if(cat.left<0&&!cat.paint){let k=cat.home;for(let i=0;i<9;i++){k=(k+3)%homes.length;if(hypot(homes[k][0]-s.x,homes[k][1]-s.z)>5)break}cat.home=k;[cat.x,cat.z]=homes[k];cat.mode='sit';cat.left=9;cat.calm=0}
    }else{
      cat.paint=min(1,cat.paint+dt*.75);
      if(d<1.75&&speed>1.3&&cat.paint>.6)vanish();
      else if(cat.calm>1.6&&d<7&&d>.75&&cat.mode!=='come'){cat.mode='come';cat.path=makeRoute(1,land.colliders,{x:cat.x,z:cat.z},[s.x,s.z,'',1.2])}
      if(cat.mode==='come'){
        if(cat.calm<.2){cat.mode='sit';cat.left=4}
        else if(d<.72){cat.mode='purr';cat.left=7;sound?.meow?.(false);if(!cat.met){cat.met=true;say?.('Hej, du. Du är nästan bara ett par streck.')}}
        else{const q=cat.path.length>1?cat.path[0]:{x:s.x,z:s.z};if(hypot(q.x-cat.x,q.z-cat.z)<.25&&cat.path.length>1)cat.path.shift();want=atan2(q.x-cat.x,q.z-cat.z);goal=.85}
      }else if(cat.mode==='purr'){want=atan2(dx,dz)+.6*sin(cat.clock*.8);if(cat.calm<.2||cat.left<0){cat.mode='sit';cat.left=5}else if(floor(cat.clock/2.6)!==floor((cat.clock-dt)/2.6))sound?.purr?.()}
      else if(cat.mode==='sit'){if(d<6)want=atan2(dx,dz);if(cat.left<0){cat.home=(cat.home+1+floor(cat.clock)%3)%homes.length;const h=homes[cat.home];cat.path=makeRoute(1,land.colliders,{x:cat.x,z:cat.z},[...h,'',.6]);cat.mode='walk'}}
      else if(cat.mode==='walk'){const q=cat.path[0];if(!q){cat.mode='sit';cat.left=8+7*sin(cat.clock)**2}else{if(hypot(q.x-cat.x,q.z-cat.z)<.16)cat.path.shift();want=atan2(q.x-cat.x,q.z-cat.z);goal=.75}}
    }
    cat.v+=(goal-cat.v)*(1-exp(-dt*4));cat.yaw+=atan2(sin(want-cat.yaw),cos(want-cat.yaw))*(1-exp(-dt*(goal?5:2)));
    cat.x+=sin(cat.yaw)*cat.v*dt;cat.z+=cos(cat.yaw)*cat.v*dt;cat.phase+=cat.v*dt*2.5;
    cat.sit+=(sit-cat.sit)*(1-exp(-dt*4));
    const lick=cat.mode==='sit'&&d>3?smooth(sin(cat.clock*.45)*5-3.6)*(.7+.3*sin(cat.clock*8)):0;cat.lick=(cat.lick||0)+(lick-(cat.lick||0))*(1-exp(-dt*7));
    cat.look=.45*drift(cat.clock*.4,3)*(1-(cat.lick||0));
    mesh.visible=cat.paint>0&&(!cam||hypot(cam.position.x-cat.x,cam.position.z-cat.z)<34);if(!mesh.visible)return;
    const y=land.height(cat.x,cat.z)+.01,cy=cos(cat.yaw),sy=sin(cat.yaw);if(cam)eye.copy(cam.position);
    marks.forEach(([name,,w,off=0],m)=>{
      // Strokes leave one by one, turning outward, and return in their old order.
      const e=smooth(cat.paint*2.1-m/marks.length*1.1),out=1-e,q=m*2.4+cat.clock*.7;
      const place=(t,v)=>{const p=curve(name,t),r=out*(.35+.25*sin(m*5.1));const X=p[0]+cos(q)*r,Y=p[1]+off+out*(.22+.3*sin(m*3.3)**2),Z=p[2]+sin(q)*r;return v.set(cat.x+X*cy+Z*sy,y+Y,cat.z+Z*cy-X*sy)};
      for(let j=0;j<J;j++){
        const t=j/(J-1);place(t,a);place(min(1,t+.08),b);if(t===1){place(.92,n);b.copy(a).add(a).sub(n)}
        b.sub(a);n.copy(eye).sub(a).cross(b).normalize();
        const k=w*.5*(.35+.65*sin((.12+.8*t)*PI))*e*(1+.12*sin(j*2.3+m)),o=(m*J+j)*6;
        pos[o]=a.x-n.x*k;pos[o+1]=a.y-n.y*k;pos[o+2]=a.z-n.z*k;pos[o+3]=a.x+n.x*k;pos[o+4]=a.y+n.y*k;pos[o+5]=a.z+n.z*k;
      }
    });
    g.attributes.position.needsUpdate=true;
  }
  return {tick,cat};
}
