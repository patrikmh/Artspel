import * as T from 'three';
const {sin,cos,abs,exp,min,max,PI}=Math, TAU=2*PI;
const brass=0xda9140, gilt=0xffdb89, glint=0xfff6d8, bronze=0x64371d, ink=0x10253a;

// A clock face unrolled along the hem. Twelve constellations join neighbouring
// hour marks. Everything is stitched in the cloth's UVs, even at the seam.
function brocade(){
  const c=document.createElement('canvas'), w=c.width=1536, h=c.height=256;
  const g=c.getContext('2d');
  const silk=g.createLinearGradient(0,0,0,h);
  for(const [p,col] of [[0,'#745643'],[.32,'#fbebc5'],[.46,'#fff6dd'],[.58,'#c89453'],
    [.6,'#163749'],[.75,'#17506b'],[.93,'#0c2942'],[1,'#0d1925']])silk.addColorStop(p,col);
  g.fillStyle=silk;g.fillRect(0,0,w,h);
  const gold='#f9cd7e',ice='#fff6d6';
  function line(x,y,X,Y,col,width){
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=col;g.lineWidth=width;g.stroke()
  }
  function star(x,y,r){
    g.beginPath();
    for(let i=0;i<8;i++){
      const a=i*PI/4, R=i%2?r*.25:r;
      g.lineTo(x+.72*R*sin(a),y+R*cos(a))
    }
    g.closePath();g.fillStyle=ice;g.fill()
  }
  for(let x=0;x<w;x+=3)line(x,0,x,h,'rgba(255,244,202,.065)',1);
  // Scalloped border between the ivory damask shoulders and the blue lining.
  function border(y,col,width){
    g.beginPath();
    for(let x=0;x<=w;x+=2)g.lineTo(x,y-21*cos(12*TAU*x/w));
    g.strokeStyle=col;g.lineWidth=width;g.stroke();
  }
  // Fill the top of the blue band as far as the scallops.
  for(let x=0;x<w;x++){
    g.fillStyle='#132e46';const y=130-21*cos(12*TAU*x/w);
    g.fillRect(x,y,1,160-y)
  }
  border(120,'#93633e',2);border(130,'#603621',10);border(129,gold,6);
  border(127,ice,2);border(138,'#df9f52',2);
  for(let j=0;j<=12;j++){
    const x=j*w/12;
    line(x,109,x,157,gold,1.8);
    star(x,162,15);
    for(let k=1;k<5;k++){
      const p=x+k*w/60,y=173+sin(11*j+2*k)*13;
      line(p,237,p,226,gold,2);
      if(k<4)line(p,y,p+w/60,173+sin(11*j+2*k+2)*13,'#b49764',1.25);
      star(p,y,k%2?4:8)
    }
    g.beginPath();g.moveTo(x,193);g.quadraticCurveTo(x-3,207,x-12,211);
    g.quadraticCurveTo(x-3,214,x,237);g.quadraticCurveTo(x+3,214,x+12,211);
    g.quadraticCurveTo(x+3,207,x,193);g.fillStyle=gold;g.fill();
    g.beginPath();g.arc(x,211,4,0,TAU);g.fillStyle='#10304a';g.fill();
    for(let k=1;k<10;k+=2)line(x+k*w/120,237,x+k*w/120,230,'#bfa77a',2)
  }
  line(0,237,w,237,gold,2);line(0,244,w,244,'#b67737',2);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map
}

// The watch is a fastening on the moving flap, with a second, smaller dial
// whose hand advances as the long one retreats.
function clasp(satchel,Surface,metal){
  const watch=new T.Group();satchel.add(watch);watch.position.set(0,-.061,.101);
  const frame=new Surface();
  const circle=(r,z,n=48)=>Array.from({length:n+1},(_,i)=>[r*sin(TAU*i/n),r*cos(TAU*i/n),z]);
  frame.oval(0,0,-.011,.053,.053,.014,bronze,24)
    .oval(0,0,0,.047,.047,.006,ink,24)
    .tube(circle(.049,-.003),.005,brass)
    .tube(circle(.047,.002),.0025,gilt)
    .tube(circle(.043,.004),.0014,glint)
    .tube(circle(.031,.005),.0008,brass,4);
  for(let i=0;i<60;i++){
    const a=TAU*i/60,r=i%5?.038:.032;
    frame.tube([[sin(a)*r,cos(a)*r,.005],[sin(a)*.041,cos(a)*.041,.005]],i%5?.00067:.0017,i%5?brass:glint,4)
  }
  frame.tube(circle(.011,.006,20).map(([x,y,z])=>[x,y-.017,z]),.0011,gilt,4)
    .oval(0,.053,-.006,.009,.007,.008,brass,8)
    .oval(0,0,.013,.004,.004,.002,glint)
    .oval(0,-.017,.009,.0023,.0023,.001,brass);
  // A warm enamel sun beneath the moving hand.
  for(let i=0;i<16;i++){
    const a=TAU*i/16, r=i%2?.005:.007;
    frame.tube([[.017,.009,.006],[.017+sin(a)*r,.009+cos(a)*r,.006]],[.0012,.0002],gilt,4)
  }
  frame.oval(.017,.009,.007,.0036,.0036,.001,brass,10).mesh(watch,metal);
  const long=new Surface().tube([[0,-.009,0],[0,.021,0],[0,.038,0]],[.001,.0026,.0001],gilt)
    .oval(0,-.009,0,.0036,.0036,.0016,brass).mesh(watch,metal);
  const small=new Surface().tube([[0,-.002,0],[0,.010,0]],[.0016,.0005],glint).mesh(watch,metal);
  long.position.z=.011;small.position.set(0,-.017,.008);
  return {watch,tick(t){long.rotation.z=t*.47-.81;small.rotation.z=-2.7*t}}
}

export function makeTailor(sand,satchel,Surface){
  const metal=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
  const silk=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map:brocade()});
  const dial=clasp(satchel,Surface,metal);
  const cloth=new Surface(),edge=new Surface(), n=144;
  const melts=[[-1.53,.145],[1.68,.105],[-.27,.065],[2.87,.079],[-2.1,.048]];
  function cut(u,v){
    const a=(u-.5)*TAU,s=sin(a),c=cos(a);
    const pleat=13*a+.66*v+.8*sin(4*a-1.6*v);
    const fold=v*(.016*sin(pleat)+.005*cos(2*pleat)+.008*cos(6*a));
    const x=s*(.11+.248*(1-(1-v)**2.4)+.011*v+fold)*(1+.31*c*c);
    const z=c*(.107+.132*(1-(1-v)**1.55)+fold)*(1+.26*s*s);
    let drop=0;
    for(const [p,len] of melts)drop+=len*exp(-245*(1-cos(a-p)));
    const neck=max(0,c)*(.035+.031*exp(-9*(1-cos(a+.73))));
    const y=1.46+.028*sin(PI*v)-neck*(1-v*v)-(.142+.126*c*c)*v**2.23
      +(.013*cos(6*a)+.011*sin(9*a))*v*v-drop*v**5;
    const sheen=.83+.24*sin(pleat-.86)+.14*sin(2*pleat-.54)+.08*cos(4*a+v)-.14*s;
    return [x,y,z,0xffffff,u,.996-.992*v,max(.22,sheen*(1-.64*(1-v)**4))]
  }
  cloth.net(n,18,cut);
  const hem=Array.from({length:n+1},(_,j)=>cut(j/n,1).slice(0,3));
  edge.tube(hem,.0064,bronze,6).tube(hem.map(([x,y,z])=>[x*1.012,y,z*1.017]),.0047,gilt,6);
  for(const [p] of melts){
    const [x,y,z]=cut(Math.round(n*(p/TAU+.5))/n,1);
    edge.tube([[x,y,z],[x,y-.022,z],[x,y-.033,z]],[.005,.002,.006],brass);
    edge.oval(x,y-.035,z,.009,.013,.009,gilt).oval(x-.003,y-.032,z+.006,.003,.005,.003,glint)
  }
  // A reflected horizon and a line of sunlight along the rolled metal edge.
  for(let i=0;i<edge.p.length;i+=3){
    const u=edge.uv[i/3*2+1];
    const spec=.74+.34*cos(u*22)+.38*cos(u*14)+.46*cos(u*8.3)**8;
    for(let j=0;j<3;j++)edge.c[i+j]*=max(.32,spec)
  }
  const panels=[cloth.mesh(sand,silk),edge.mesh(sand,metal)];
  // The cut of each sleeve lifts over the swinging arm. Bind the silk,
  // piping and pendant drops to the same fold so the trim never separates.
  const binds=panels.map(mesh=>{
    const pos=mesh.geometry.attributes.position,rest=pos.array.slice();
    const weights=new Float32Array(pos.count);
    for(let i=0;i<pos.count;i++){
      const x=abs(pos.getX(i)),z=abs(pos.getZ(i));
      weights[i]=min(1,x*7)*min(1,z*7)*min(1,max(0,1.47-pos.getY(i))*5.2)
    }
    return {pos,rest,weights}
  });
  let lastLeft=0,lastRight=0;
  const lift=x=>x>0?max(0,x-.28):min(0,x+.28);
  return {watch:dial.watch,tick(t,arms){
    dial.tick(t);
    const left=lift(arms[0].arm.rotation.x),right=lift(arms[1].arm.rotation.x);
    if(left===lastLeft&&right===lastRight)return;
    lastLeft=left;lastRight=right;
    for(const {pos,rest,weights} of binds){
      for(let j=0,i=0;j<rest.length;j+=3,i++){
        const angle=rest[j]<0?left:right;
        pos.array[j+1]=rest[j+1]+weights[i]*max(0,rest[j+2]>0?-angle:angle)*.224
      }
      pos.needsUpdate=true
    }
  }}
}
