// A brush laid lengthwise. Pigment separates into ridges as it runs out.
// The relief is baked once and follows the curvature of every leaf and petal.
export function makeFleurs({canvas,texture,paintLevel,tint,scale,software}){
  let seed=188905;
  const {sin,cos,PI,max}=Math;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const r=(a,b)=>a+(b-a)*rnd(), choose=a=>a[Math.floor(rnd()*a.length)];
  const g=canvas(256);
  g.fillStyle='#ded9dd';g.fillRect(0,0,256,256);g.lineCap='round';
  for(let n=0;n<345;n++){
    const u=r(-15,260),v=r(0,256),d=n<50?r(11,38):r(.7,12),len=r(32,196),bend=r(-5,7);
    function hair(offset,width,col,alpha){
      g.strokeStyle=col;g.globalAlpha=alpha;g.lineWidth=width;
      for(let j=0;j<=1;j++){
        const x=u+offset*d,y=v-j*256;
        g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+bend,y+len*.6,x,y+len);g.stroke()
      }
    }
    hair(0,d,'#3f3568',.8);hair(.035,.78*d,choose(['#faf8ed','#bfc1de','#ece5cd','#ffffff']),.88);
    hair(.35,.15*d,'#fffdec',.85)
  }
  g.globalAlpha=1;
  const edges=g.createLinearGradient(0,0,256,0);
  for(const [u,c] of [[0,'#0a0c29bb'],[.135,'#2020479a'],[.32,'#eee4fa00'],[.65,'#efdaf700'],[.74,'#fffeca9a'],[.82,'#e1dbff21'],[.99,'#111732a9']])edges.addColorStop(u,c);
  g.fillStyle=edges;g.fillRect(0,0,256,256);
  const map=texture(g,true);
  const tau=PI*2;
  const foliage=[0x28738b,0x405eac,0x1e4880,0x376d68,0x799142,0x50907b,0x224968,0x647e58];
  const petals=[
    [0x1e1e63,0x243aba,0x7878f7,0xb5c6ff],
    [0x75340f,0xe68c14,0xffdb3d,0xfff29e],
    [0x5e1927,0xd42313,0xff5523,0xffae51],
    [0x345689,0x8eabd6,0xe3e6e5,0xffefb5]
  ];
  // Across a petal the brush rolls to one edge. Use slightly different
  // pigment on each side so a fold stays visible in the moonlight.
  function flower(B,[x,y,z],a,size,kind,full){
    const [dark,body,rim,edge]=petals[kind],iris=kind===0||kind===3;
    const pose=r(.12,.94),yaw=a+r(-.53,.53);
    const cs=cos(yaw),sn=sin(yaw),cp=cos(pose),sp=sin(pose);
    function point(u,v,h){
      const offset=cp*v+sp*h;
      return [x+size*(cs*u+sn*offset),y+size*(cp*h-sp*v),z+size*(-sn*u+cs*offset)]
    }
    const count=iris?6:kind===2?5:7;
    for(let i=0;i<count;i++){
      const high=iris&&i%2;
      const t=a+tau*i/count+r(-.23,.23),s=sin(t),c=cos(t);
      const reach=r(.7,1.27)*(high?.48:1),fall=high?r(.83,1.24):iris?r(-.62,-.13):r(.06,.68);
      const width=r(.365,.59)*(kind===2?1.35:1),bend=r(-.46,.46),lift=high?.64:iris?.35:r(-.12,.18);
      const mid=tint(body,rim,r(.05,.81)),tip=tint(rim,edge,r(.08,.84));
      const p=(u,v,h)=>point(c*u*reach-s*v*width,s*u*reach+c*v*width,h);
      const A=p(0,-.18,0),D=p(.09,.27,.12),E=p(.57,-.89,lift-.11),F=p(.68,.81,lift+.04);
      const G=p(.96,bend-.49,fall-.07),H=p(1.05,bend+.35,fall+.04);
      B.quad(A,D,F,E,dark,1,.41,mid);
      B.quad(E,F,H,G,mid,1,.58,tip);
      if(full){
        const ridge=p(.57,bend,lift+.125);
        B.quad(p(.08,.08,.17),p(.21,.32,.19),p(.58,bend+.32,lift+.06),ridge,iris&&!high?0xffbe15:edge,1,.5,tip);
        // A nick of ochre in the iris throat, a dry curl at the edge.
        const end=p(1.13,bend+.19,fall-.025);
        B.quad(G,H,end,p(1.072,bend-.43,fall-.09),tip,1,.23,mid);
        const outer=p(.82,bend+.59,fall*.55+lift*.45+.02);
        B.tri(F,outer,H,body,edge);
        B.quad(F,outer,p(.91,bend+.61,fall*.77+lift*.23+.06),p(.74,bend+.49,lift+.073),body,1,.29,edge);
        if(iris&&!high)B.quad(E,ridge,p(.81,bend+.18,fall*.52+lift*.48+.09),G,body,1,.41,mid);
      }
    }
    const o=point(0,0,.39),heart=kind===2?0x162136:0xffc21b;
    const lobes=full?7:4;
    for(let i=0;i<lobes;i++){
      const t=tau*i/lobes,next=tau*(i+1)/lobes;
      B.tri(point(.28*sin(t),.28*cos(t),.09),point(.28*sin(next),.28*cos(next),.09),o,i%2?heart:dark,kind===2?0x6474be:0xffef9c);
      if(full&&i%2){
        const u=.19*sin(t),v=.19*cos(t),h=.44+.13*sin(t+a);
        B.quad(point(u*.32,v*.32,.24),point(u*.6,v*.53,.19),point(u+.042,v+.04,h),point(u-.02,v-.04,h+.024),0xeea811,1,.6,0xfff691)
      }
    }
  }
  // Bent, tapering ribbons. Start the blade in the actual terrain rather
  // than its smoother height approximation. Let neighbouring leaves share
  // the same sweep, then separate them with different lengths and twists.
  function blade(B,x,y,z,height,w,a,lean,bend,colour,tip,steps,crease){
    const twist=r(-.79,.79),s=sin(a);
    let L,R,K,shade=scale(colour,.24);
    for(let i=0;i<=steps;i++){
      const u=i/steps,q=sin(PI*u),e=1-u;
      const X=x+height*(lean*u+bend*q*(1.35-1.7*u)),Y=y+u*height,Z=z+height*(.29*s*u+.17*bend*q);
      if(i===steps){
        // Finish on one vertex. Thin strokes taper to a true point while
        // short upland grasses cost just one triangle, including their grain.
        const end=[X,Y,Z];
        B.tri(L,R,end,shade,tip);
        if(crease)B.tri(K,R,end,tip,scale(tip,1.4));
        return end
      }
      const width=w*(.04+e*.71+.59*q),rad=a+u*twist,dx=width*cos(rad),dz=width*sin(rad);
      const left=[X-dx,Y,Z-dz],right=[X+dx,Y,Z+dz],lip=[X+.53*dx-.27*dz,Y,Z+.53*dz+.27*dx];
      const hue=tint(colour,tip,u*u*.84);
      if(i){
        B.quad(L,R,right,left,shade,1,.72,hue);
        if(crease)B.quad(K,R,right,lip,tint(shade,tip,.21),1,.51,i===steps-1?scale(tip,1.68):tip);
      }
      L=left;R=right;K=lip;shade=hue
    }
  }
  function ear(B,[x,y,z],a,lean,colour,full){
    const L=r(.169,.294),gold=tint(colour,0xfff0a2,.81);
    const side=sin(a),front=cos(a);
    const p=(u,v,h=0)=>[x+L*(u*lean+.24*u*u+v*front-h*side),y+u*L,z+L*(.21*u+v*side+h*front)];
    B.quad(p(-.14,-.07),p(0,.18),p(.85,.09),p(.69,-.18),0xa76218,1,.7,gold);
    B.tri(p(.69,-.18),p(.85,.09),p(1.24,.05),gold,0xfff3c1);
    if(full)for(let k=0;k<4;k++){
      const t=k*.176,v=k%2?.24:-.23;
      B.quad(p(t,0,.085),p(t+.13,v,.08),p(t+.47,v*1.24,.1),p(t+.31,.02,.125),k%2?colour:0xb87321,1,.65,gold)
    }
  }
  function clump(B,tips,x,z,kind,scaleH){
    const base=B.v.length,y=paintLevel(x,z)-.058,a=r(-PI,PI);
    const arc=.43*sin(x*.93+z*1.17)-.28;
    for(let i=0;i<(software?3:5);i++){
      const co=choose(foliage),tip=tint(co,i%2?0xb5c972:0x89bfec,.57);
      const d=software?i-1:i-2;
      blade(B,x+d*.032,y,z+d*.01,scaleH*r(.36,.79),r(.032,.086),a+2.25*i,
        arc+.285*d,r(-.395,.35),co,tip,software?3:5,!software&&i%2===0);
    }
    if(kind>=0){
      const top=blade(B,x,y,z,scaleH*r(.65,1.12),.03,a,arc*.55,r(-.14,.16),0x466540,0xadd360,4,true);
      flower(B,top,a,r(.12,.164)*scaleH,kind,!software)
    }
    anchor(B,tips,base,y)
  }
  function anchor(B,tips,base,y){
    for(let i=base+1;i<B.v.length;i+=3)tips.push(max(0,B.v[i]-y)*4)
  }
  return {map,flower,ear,clump,blade,anchor,r}
}
