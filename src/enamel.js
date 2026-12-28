// Painted in the watch's own UV space so the dial, its foreshortened
// reflections and the warm edge of its case fold at the same crease.
const {PI,sin,cos}=Math;
const tau=2*PI;
const roman=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
const cases=[
  ['#fff8c7','#c2e6d3','#66b0ad','#207e8b','#124465','#102338'],
  ['#fffde6','#fff5ca','#edd6a8','#dcbd86','#826956','#392636'],
  ['#fff6ca','#cbdbdb','#91afbd','#607f9e','#374463','#162337']
];
export function paintEnamel(g,w,h,j=0){
  let seed=3187+351*j;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  g.save();
  g.translate(w/2,h/2);g.scale(w/1024,h/1024);
  const ink=['#0d1d2b','#241b28','#111525'][j],edge='#391822',light='#fff9d6';
  function grade(p,col){
    col.forEach((v,i)=>p.addColorStop(i/(col.length-1),v));
    return p
  }
  const ramp=(x,y,u,v,...col)=>grade(g.createLinearGradient(x,y,u,v),col);
  const radial=(x,y,r,...col)=>grade(g.createRadialGradient(x,y,0,x,y,r),col);
  function paint(fill,stroke,line){
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=line;g.stroke()}
  }
  function disk(x,y,r,fill,stroke,width=1){
    g.beginPath();g.arc(x,y,r,0,tau);paint(fill,stroke,width)
  }
  const rim=(r,c,n)=>disk(0,0,r,null,c,n);
  function shape(points,c,stroke,width=1){
    g.beginPath();
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    g.closePath();paint(c,stroke,width)
  }
  function lightPool(x,y,a,b,angle,c){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(a,b);
    g.fillStyle=radial(0,0,1,c,c.slice(0,7)+'00');g.fillRect(-1,-1,2,2);
    g.restore()
  }
  function radialMarks(n,draw){
    g.save();
    for(let i=0;i<n;i++){draw(i);g.rotate(tau/n)}
    g.restore()
  }
  const bullion=ramp(-331,-365,343,389,'#81401e','#ffe893','#ffe395','#905221','#d69336','#ffefaa','#d68c31','#6b2617','#efa539','#fff3b7','#985223');
  const patina=ramp(-408,240,318,-298,'#361923','#99511d','#fff3ad','#cf8234','#67321b','#ffca55','#fffac7','#9e4f20');
  const glint=ramp(-372,0,443,-75,'#df8933','#ffed88','#fffbcd','#bb6528','#fff3b7','#ffcf65');
  g.fillStyle=edge;g.fillRect(-512,-512,1024,1024);
  // A rounded rolled bezel, a recessed band, and the light-catching inside lip.
  disk(0,0,509,bullion);
  rim(505,patina,7);rim(500,'#fff3b6a8',3);rim(496,edge,2);
  rim(479,patina,31);rim(490,'#582616',4);
  radialMarks([108,132,90][j],i=>{
    if(j===0){
      shape([-12,-476,0,-489,12,-476,0,-465],i%3?'#5e271c9a':'#6c2d18a1');
      shape([-11,-477,0,-488,11,-477,0,-480],'#fff4aaa6');
      shape([0,-480,11,-477,0,-466],'#ffcc6e69');
    }else if(j===1){
      disk(0,-477,10,'#4e1b14a2');
      disk(-1,-479,8,'#feb958b3');
      disk(-3,-482,3,'#fff6c1df')
    }else{
      shape([-13,-488,-1,-488,12,-467,-1,-467],'#54221cab');
      shape([-15,-488,-12,-488,2,-467,-5,-467],'#fff2aaa9')
    }
  });
  rim(464,edge,4);rim(459,glint,7);rim(452,bullion,8);
  rim(447,'#743616',5);rim(444,'#fff2ad',3);
  disk(0,0,442,'#201929');
  // The porcelain is cooler at the edge where it sits below the metal.
  g.save();
  disk(0,0,436,ink);g.clip();
  const colors=cases[j];
  g.fillStyle=grade(g.createRadialGradient(-162,-201,1,-17,-24,511),colors);
  g.fillRect(-440,-440,880,880);
  lightPool(62,280,408,253,-.44,j===1?'#ffe9b2c7':'#9bc7bfbc');
  lightPool(246,-187,246,86,-.24,'#fcfff797');
  lightPool(-235,-242,117,214,.76,'#fff3b881');
  // A faint engine-turned rosette under the translucent fired colour.
  for(let k=0;k<23;k++){
    g.beginPath();
    for(let n=0;n<=540;n++){
      const a=n*tau/540,r=60+9*k+18*cos((12+3*j)*a+.27*k);
      g.lineTo(r*sin(a),-r*cos(a))
    }
    paint(null,k%2?'#ffffd94c':'#09243e2d',1.25)
  }
  for(let i=0;i<5200;i++){
    const x=880*rand()-440,y=880*rand()-440;
    g.fillStyle=i%3?'#17193515':'#fff8b52d';
    g.fillRect(x,y,1+3.1*rand(),.48+1.4*rand())
  }
  // Old hairlines start under the lip. Some turn and split a second time.
  for(let k=0;k<17;k++){
    g.save();g.rotate(rand()*tau);
    let x=0,y=-441;
    g.beginPath();g.moveTo(x,y);
    const n=2+Math.floor(rand()*5);
    for(let s=0;s<n;s++){
      x+=rand()*79-37;y+=11+35*rand();g.lineTo(x,y);
      if(s===2||s===4){
        g.lineTo(x-25,y+7);g.lineTo(x-45,y-12);g.lineTo(x-87,y-5);
        g.moveTo(x,y)
      }
    }
    paint(null,'#1b24304a',1.6);paint(null,'#fff7d775',.65);
    g.restore()
  }
  const depth=g.createRadialGradient(0,1,389,1,5,442);
  depth.addColorStop(0,'#000f2000');depth.addColorStop(.63,'#07142425');depth.addColorStop(1,'#0e0511bb');
  disk(0,0,443,depth);
  // Railroad minute track. Raised lozenges at the hours, with enamel studs.
  rim(418,ink,3);rim(390,ink,2.4);rim(385,'#ffeac39c',1.4);
  radialMarks(60,i=>{
    if(i%5){
      g.fillStyle=ink;g.fillRect(-2.2,-417,4.4,j===1?25:17)
    }else{
      shape([0,-428,11,-405,0,-384,-11,-405],ink,'#f8deb4aa',1.3);
      disk(0,-405,3.8,glint)
    }
  });

  // Wedge serifs are cut as actual shapes. Each numeral has its own advance,
  // independent of local font loading and of the length of the inscription.
  const advance={I:21,V:45,X:43};
  function letter(c){
    const stem=12;
    if(c==='I'){
      g.fillRect(-stem/2,-40,stem,80);
    }else{
      const v=c==='V',end=v?1:18;
      shape([-21,-40,-7,-40,end+3,40,end-10,40],ink);
      shape([12,-40,18,-40,v?1:-14,40,v?-5:-19,40],ink)
    }
    const a=c==='I'?0:13;
    for(const sign of [-1,1]){
      const spread=c==='V'&&sign>0?0:a;
      for(const x of spread?[-spread,spread]:[0]){
        g.beginPath();g.moveTo(x-10,sign*40);g.lineTo(x+10,sign*40);
        g.lineTo(x+10,sign*37);g.lineTo(x,sign*34);g.lineTo(x-10,sign*37);
        g.closePath();g.fill()
      }
    }
  }
  radialMarks(12,i=>{
    const chars=[...roman[i]];
    const width=chars.reduce((n,c)=>n+advance[c],0);
    g.save();g.translate(-width/2,-337);
    g.fillStyle=ink;
    for(const c of chars){
      g.translate(advance[c]/2,0);letter(c);g.translate(advance[c]/2,0)
    }
    g.restore();
    g.rotate(PI/12);
    disk(0,-288,4.3,ink);
    g.rotate(-PI/12)
  });
  rim(279,ink,3.5);rim(275,'#fff6cab8',2.4);rim(269,'#2332409a',1.7);
  // A miniature coast in each watch. The sea keeps the same sun even as
  // the sky moves from dawn to noon and then to a narrow crescent.
  g.save();
  // Keep the windows low on the dial, below the fold over the edge.
  g.translate([0,-63,134][j],[158,158,104][j]);
  disk(0,0,90,bullion,edge,2.4);
  rim(82,'#371c20',4);rim(78,light,2);
  disk(0,0,76,ink);g.clip();
  g.fillStyle=ramp(0,-78,0,19,...[
    ['#223151','#a86245','#ffdf81'],['#12617d','#62b9b8','#ffedb2'],['#0b152d','#213b56','#cd7f43']
  ][j]);g.fillRect(-80,-80,160,103);
  const sunX=[-18,5,18][j],sunY=[9,-34,-32][j];
  disk(sunX,sunY,17,light);
  if(j===2){
    disk(sunX+7,sunY-6,16,'#203653');
    for(let n=0;n<40;n++)disk(-66+rand()*132,-70+rand()*61,rand()*1.7,light)
  }
  shape([-78,20,-28,20,9,14,24,-3,31,-1,44,-12,62,-8,84,-24,84,38,-80,38],'#2d2730');
  g.fillStyle=ramp(0,20,0,77,'#59989b','#274765','#071734');
  g.fillRect(-80,20,160,66);
  for(let n=0;n<15;n++){
    g.fillStyle=n%2?'#ffaa37':'#ffeba2';
    g.fillRect(-26+rand()*10,20+n*3,3+rand()*19,1.35)
  }
  g.restore();

  // Pierced blued-steel hands, each with a bevel, a trailing counterweight
  // and a contact shadow slightly out of line with the highlights on the case.
  function hand(angle,length,wide){
    const s=wide?1.13:.77;
    g.save();g.rotate(angle);g.scale(s,length/405);
    const steel=ramp(-25,0,25,0,'#214258','#142135','#172844','#010e1b','#131220');
    function cutout(shadow){
      const tint=shadow?'#2314296c':steel;
      const nail=shadow?null:'#ecbe74';
      shape([-7,70,-13,-60,-8,-136,-14,-169,0,-205,14,-169,8,-136,13,-60,7,70],tint,nail,1.1);
      shape([0,-405,-12,-335,-7,-281,0,-260,7,-281,12,-335],tint,nail,1.1);
      g.beginPath();
      g.moveTo(0,-161);g.bezierCurveTo(-31,-210,-55,-225,0,-303);
      g.bezierCurveTo(55,-225,31,-210,0,-161);
      paint(null,shadow?'#19162c45':'#07192a',13);
      disk(0,64,16,tint,nail,1.4)
    }
    g.save();g.translate(9,8);cutout(true);g.restore();cutout(false);
    g.beginPath();g.moveTo(-6,-18);g.lineTo(-7,-99);g.lineTo(-3,-132);
    g.moveTo(-5,-177);g.bezierCurveTo(-27,-210,-45,-222,-10,-281);
    g.moveTo(-4,-299);g.lineTo(-9,-335);g.lineTo(-1,-384);
    paint(null,'#b3d2e8ad',2.6);
    disk(0,64,6,'#efc378');g.restore()
  }
  hand([-1.19,-1.89,-3.19][j],260,true);
  hand([2.36,2.80,3.89][j],396,false);
  disk(4,4,36,'#14223a73');disk(0,0,34,patina,edge,3);
  disk(0,0,24,ink,glint,2);
  disk(0,0,17,radial(-7,-7,26,'#fff1c8','#f4904e','#9a2416','#4d1120'),edge,2);
  disk(-6,-6,4.2,light);
  lightPool(-264,-210,138,29,-.71,'#ffffe053');
  lightPool(193,-303,82,8,.61,'#fff0c973');
  g.restore();

  for(const a of [-2.26,.94]){
    const x=476*cos(a),y=476*sin(a);
    lightPool(x,y,117,42,a+PI/2,'#fff0a689');
    lightPool(x,y,78,6,a+PI/2,'#ffffd798');
    lightPool(x,y,19,15,0,'#fffaeacd')
  }
  g.restore()
}
