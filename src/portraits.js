// Three little studies for the square. Work with the curvature of the head,
// from left temple to right temple. The two sides of the nose meet at 0.
export function portraits(g,rand){
 const {sin,cos,PI}=Math;
 g.save();
 g.lineCap='round';
 for(let kind=0;kind<3;kind++){
  const man=kind===1,young=kind===2;
  g.save();g.translate(170+342*kind,0);
  g.beginPath();g.rect(-171,0,342,514);g.clip();
  const wash=g.createLinearGradient(-150,0,143,80);
  const shades=man?['#33283c','#724036','#b16c44','#d69959','#a67542']:
   young?['#533142','#b56b4a','#e99b67','#ffd987','#dc9062']:
    ['#422e43','#864d47','#d58d58','#f7c581','#ba7646'];
  shades.forEach((c,i)=>wash.addColorStop(i*.25,c));
  g.fillStyle=wash;g.fillRect(-171,0,342,514);
  function stroke(col,w,x,y,u,v,X,Y){
   g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(u,v,X,Y);g.stroke()
  }
  function oil(col,w,x,y,u,v,X,Y){
   stroke(col,w,x,y,u,v,X,Y);
   const a=Math.atan2(Y-y,X-x),dx=sin(a)*w,dy=-cos(a)*w;
   for(let i=0;i<4;i++){
    const d=i===0?-.41:i===1?.37:rand()-.5;
    stroke(i%2?'#fff5b74c':'#35244341',w*(.04+rand()*.1),x+d*dx,y+d*dy,u+d*dx,v+d*dy,X+.61*d*dx,Y+.61*d*dy)
   }
  }
  function field(hues,n,w,x,y,W,H,dir){
   for(let i=0;i<n;i++){
    const X=x+rand()*W,Y=y+rand()*H;
    const a=dir+.33*sin(.047*X+.01*Y)+.26*rand();
    const l=15+rand()*38,dx=l*cos(a),dy=l*sin(a);
    oil(hues[i%hues.length],w*(.33+rand()),X,Y,X+.49*dx+.15*dy,Y+.46*dy-.12*dx,X+dx,Y+dy)
   }
  }
  field(['#60675791','#4b484588','#812e3c66','#84744384'],215,15,-174,122,105,347,1.08);
  field(['#ffd37299','#dbaf6399','#b1705488','#ffffa795'],142,10,-10,80,113,139,-.18);
  field(['#edab5088','#e8884d70','#fff9adb0','#aaa366a0'],131,14,40,258,94,119,-.91);
  field(['#92453573','#b87252a3','#e3893b82','#52534572'],146,12,-124,260,101,135,.62);
  field(['#5447456c','#ffbe6568','#9c563488','#bf624594'],100,10,-86,396,158,88,1.65);
  // The three sitters have different bone structure and colouring.
  if(man){
   oil('#ab5b37',15,-50,294,-31,331,-17,357);
   oil('#7f4239',10,-23,196,-6,205,-4,221);
   oil('#b57847',8,-42,147,-5,172,26,153);
   stroke('#76573d',5,1,183,25,180,49,164);
   for(let i=0;i<30;i++){
    const x=(i-14)*4.5;
    stroke(i%2?'#f29146':'#753c35',3,x,424,x*.82,448,x*.73,465+12*cos(i))
   }
  }else if(young){
   for(const side of [-1,1]){
    oil(side>0?'#e68451':'#ad4345',22,side*27,338,side*51,331,side*61,306);
    oil(side>0?'#ffcd79':'#d18a60',10,side*23,328,side*49,320,side*54,305);
    for(let i=0;i<11;i++){
     const x=side*(21+36*rand()),y=305+31*rand();
     stroke(side>0?'#b46c48':'#894639',1.9,x,y,x+.5,y+1,x+.72,y+1.6)
    }
   }
  }else{
   for(let i=0;i<3;i++){
    stroke('#b8734a',2,-43+i*7,154+13*i,-18,174+11*i,27,166+12*i);
    stroke('#fff095',3,-21,169+12*i,12,175+12*i,34,168+12*i)
   }
  }
  const ink=man?'#34212a':'#402539';
  for(const s of [-1,1]){
   const cool=s===-1;
   const X=s*(young?33:34),Y=young?270:man?246:251+s*3;
   const w=young?20:man?18:16;
   const lit=cool?'#ce854d':'#fff09c';
   // From the eye socket into the cheekbone. The reflected blue in the
   // shadow carries across the lower lid in a thin broken stroke.
   oil(cool?'#5c3942':'#9e5633',21,X-s*17,Y-15,X,Y-29,X+s*28,Y-13);
   oil(cool?'#774338':'#b98040',12,X-s*6,Y+14,X+s*16,Y+23,X+s*31,Y-1);
   oil(cool?'#96765d':'#eec179',6,X-s*4,Y+17,X+s*9,Y+24,X+s*27,Y+13);
   oil(cool?'#ab5c41':'#d37b43',17,s*25,Y+72,s*57,Y+57,s*81,Y+26);
   oil(cool?'#d37c47':'#ffa55e',11,s*30,Y+52,s*46,Y+44,s*61,Y+31);
   stroke(lit,5,s*27,Y+45,s*40,Y+42,s*57,Y+26);
   if(!young){
    oil(cool?'#6c483e':'#bf693b',5,s*22,351,s*36,376,s*43,416);
    stroke(lit,2,s*33,357,s*48,380,s*50,405);
    stroke('#934432',3,X+s*17,Y+1,X+s*30,Y+3,X+s*36,Y-2);
   }
   const brow=Y-(young?26:34);
   oil(lit,9,X-s*16,brow-11,X,brow-23,X+s*24,brow-9);
   oil(man?'#592827':ink,man?12:7,X-s*21,brow+4,X,brow-9+s*6,X+s*23,brow+2);
   stroke(ink,3,X+s*9,brow-3,X+s*22,brow-5,X+s*31,brow+5);
   stroke(cool?'#b16b43':'#e4a654',5,X-s*12,Y-13,X,Y-23,X+s*15,Y-14);
   const tilt=young?-4:man?2:1;
   g.beginPath();g.moveTo(X-w*s,Y+3);
   g.quadraticCurveTo(X,Y-(young?21:17),X+w*s,Y+tilt);g.quadraticCurveTo(X,Y+13,X-w*s,Y+3);
   g.fillStyle=cool?'#e4b979':'#fff8cd';g.fill();
   g.save();g.clip();
   const gaze=X+(man?2:young?-2:3),rise=Y+(man?2:young?-2:-1);
   for(const [R,C] of [[8,ink],[6,young?'#477579':'#475846'],[4,'#1f2132']]){
    g.fillStyle=C;g.beginPath();g.ellipse(gaze,rise,R,R*1.41,0,0,PI*2);g.fill()
   }
   g.restore();
   stroke(ink,young?5.9:4.7,X-w*s,Y+3,X,Y-(young?21:17),X+(w+3)*s,Y+tilt);
   stroke('#7f392e',2.4,X-w*s,Y+5,X,Y+13,X+w*s,Y+tilt+1);
   stroke(lit,3.8,X-s*8,Y+12,X,Y+17,X+s*12,Y+10);
   stroke('#fff7d9',4.2,gaze+2,Y-2,gaze+2.7,Y-3,gaze+3,Y-3);
   oil(cool?'#8f4637':'#ce7941',8,s*4,369,s*4,381,s*6,385)
  }
  // Slim plane changes define the bridge and tip of the nose.
  oil('#8d4534',young?5:9,-9,young?270:227,-7,287,-17,331);
  oil('#efaa54',10,1,young?281:222,2,279,0,322);
  stroke('#ffe498',4,4,young?286:236,4,269,5,308);
  oil('#bb6032',10,-16,339,-5,361,15,344);
  stroke('#69282b',6,-15,343,-12,339,-8,344);
  stroke('#77312b',5,9,344,12,339,15,341);
  stroke('#ffe693',6,-2,333,2,336,6,331);
  const smile=young?-16:man?-7:-5;
  oil('#aa492f',9,-22,399,-6,385,6,397);
  oil('#9f3b2b',8,3,394,10,388,23,396);
  stroke('#de7452',11,-14,405,1,419,18,402);
  stroke(ink,5.1,-26,400+smile,-7,403,-2,401);
  stroke(ink,5,-2,401,12,402,26,399+smile);
  stroke('#ffbd81',4,-4,409,2,411,12,406);
  stroke('#994137',9,-15,427,4,433,11,424);
  oil('#e69556',15,-15,451,6,442,22,445);
  stroke('#ffd582',6,-9,445,2,439,13,440);
  g.restore()
 }
 g.restore()
}

// A reed-pen sketch of the younger Vincent, turned toward the unfinished sun.
// Broken cross-hatching is darkest at the nape and under the lower eyelid.
export function sketch(c){
 let seed=1817;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const wash=c.createLinearGradient(0,0,512,600);
 wash.addColorStop(0,'#c28d50');wash.addColorStop(.74,'#f8db94');wash.addColorStop(1,'#e1a355');
 c.fillStyle=wash;c.fillRect(0,0,512,600);
 c.fillStyle='#70432d';
 for(let i=0;i<11000;i++){
  c.globalAlpha=rand()*.28;c.fillRect(rand()*512,rand()*600,.6+1.6*rand(),.5+3*rand())
 }
 c.globalAlpha=1;c.lineCap='round';c.lineJoin='round';
 const ink='#392830',umber='#8e4a2e',oat='#e9bd7b',ivory='#fff4bf';
 function area(fill,line,...points){
  c.beginPath();c.moveTo(...points[0]);
  for(const p of points.slice(1)){
   if(p.length===2)c.lineTo(...p);else c.quadraticCurveTo(...p)
  }
  c.closePath();c.fillStyle=fill;c.fill();
  if(line){c.lineWidth=3.4;c.strokeStyle=line;c.stroke()}
 }
 function mark(color,w,x,y,u,v,X,Y){
  c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,X,Y);c.stroke()
 }
 function hatch(n,w,color,x,y,W,H,dx,dy){
  for(let i=0;i<n;i++){
   const a=x+W*rand(),b=y+H*rand(),k=.6+.7*rand();
   mark(color,w*(.27+rand()),a,b,a+.51*dx*k-4,b+.52*dy*k,a+dx*k,b+dy*k)
  }
 }
 function shade(...args){c.save();c.clip();hatch(...args);c.restore()}
 hatch(160,2,'#66433166',72,197,110,331,54,-58);
 hatch(55,2,'#fbebae99',114,190,75,136,-66,66);
 area('#b47143',ink,[163,271],[195,213,258,263],[274,396],[328,446],[222,491],[150,436],[181,368]);
 shade(138,2.4,'#352231a8',132,255,124,193,52,-41);
 // The small restless upper lip and the point of the chin are drawn
 // against bare paper, without closing the line across the cheek.
 area(oat,ink,[183,309],[151,213,197,174],[293,108,322,202],
   [331,221,332,236],[333,241,327,246],[326,254,349,274],
   [352,281,332,284],[330,290,335,295],[337,298,331,300],
   [335,304,330,310],[326,313,327,322],[326,339,302,338],
   [281,339,258,349],[228,346,183,309]);
 area('#eac283',null,[184,304],[201,256],[279,338],[241,380],[194,356]);
 area('#b7794b',null,[191,302],[244,280],[221,321],[286,337],[248,353]);
 shade(63,1.8,'#49262f94',172,264,91,117,43,-31);
 hatch(24,2.1,'#ab503277',247,270,43,38,25,-20);
 mark('#f9dfa5',12,269,266,299,262,304,254);
 mark(umber,5,321,254,325,270,338,275);
 mark(ivory,3,325,253,334,268,345,275);
 mark(ink,4,311,282,315,274,321,281);mark(umber,4,320,283,327,287,333,281);
 mark('#aa4228',6,301,302,324,293,331,298);
 mark(ink,4,298,301,308,304,333,300);mark('#b44526',6,312,306,321,309,327,305);
 mark('#663737',4,306,315,313,313,323,314);mark(ivory,5,318,319,322,319,322,322);
 mark('#714032',9,268,241,286,212,316,230);
 mark(umber,6,267,230,282,211,313,221);
 mark(ink,6,268,226,288,208,317,220);
 area(ivory,ink,[278,246],[295,224,312,232],[306,251,278,246]);
 c.fillStyle=ink;c.beginPath();c.ellipse(302,238,7,9,.25,0,2*Math.PI);c.fill();
 mark(ivory,3.8,305,235,306,234,307,234);
 mark(ink,5,272,245,297,224,317,230);mark('#9a4836',3,277,251,290,257,302,247);
 mark(ivory,6,302,205,311,196,318,209);
 // Hair is swept toward the sun rather than obscuring his gaze.
 area('#553025',ink,[142,308],[106,289,125,236],[89,208,131,171],
   [119,116,194,117],[233,86,267,119],[312,104,351,168],[322,155,308,166],
   [308,181,331,188],[312,199,288,175],[277,206,227,209],
   [211,242,219,275],[183,275,177,319],[150,341,123,338],[136,327,142,308]);
 c.save();c.clip();
 for(let i=0;i<190;i++){
   const x=117+rand()*243,y=106+rand()*231;
   mark([ink,'#a3582d','#ba6231','#301e2a','#cc8b45','#723623'][i%6],rand()*5+.8,x,y,x-26,y-11,x-42,y+32)
 }
 c.restore();
 mark(ink,3,213,117,289,89,329,139);mark(ink,3,128,171,97,209,116,238);
 mark(umber,5,298,155,305,193,346,182);
 area('#ce8449',ink,[225,273],[210,234,188,253],[170,270,198,294],[216,314,223,295]);
 mark(ink,4,193,267,197,243,213,273);mark('#f6cb86',6,193,258,208,245,219,270);
 mark(umber,6,213,266,198,278,211,287);
 area('#484d49',ink,[78,523],[86,429,173,381],[231,436],[286,397],[345,412,382,526],[259,514]);
 shade(340,3,'#211b29b6',82,343,328,179,-33,62);
 shade(192,2,'#f3c27b85',135,366,239,155,62,54);
 mark('#d09e62',6,165,406,184,448,227,503);
 mark('#d09e62',5,302,418,318,446,334,499);
 area('#b76332',ink,[168,367],[217,398,278,377],[312,438],[278,421],[248,448],[190,415],[148,411]);
 shade(96,2.4,'#592b29ab',138,357,155,78,18,42);
 mark(ink,7,175,396,239,406,280,387);
 mark('#e5b973',5,175,383,218,400,272,384);
 mark(ink,5,252,440,280,472,278,518);
 for(let i=0;i<15;i++){
  c.beginPath();c.arc(398+rand()*7,110+rand()*7,23+i,1.36+i*.04,6.4+rand()*.43);
  c.lineWidth=1+rand()*2;c.strokeStyle=i%3?umber:'#eb9a3e';c.stroke()
 }
 for(let i=0;i<17;i++){
  const a=i*.369,s=Math.sin(a),z=Math.cos(a);
  mark(i%3?'#a96729':'#6d4031',1+rand()*3,401+43*z,113+43*s,404+52*z,117+52*s,401+62*z,113+62*s)
 }
}

// A profile behind the first pair of shutters. Only the hands and the
// forehead catch the yellow of the newly lit street. The wool and the hair
// carry the blue and muted olive of the other side of the glass.
export function nightReader(g){
 const ink='#191b39',umber='#703429',lit='#ffcb56',blue='#294671',sky='#78a8c0';
 let seed=81281;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function shape(col,...points){
  g.beginPath();g.moveTo(...points[0]);
  for(const p of points.slice(1)){
   if(p.length===2)g.lineTo(...p);else g.quadraticCurveTo(...p)
  }
  g.closePath();g.strokeStyle=ink;g.lineWidth=7;g.stroke();g.fillStyle=col;g.fill()
 }
 function paint(color,w,x,y,u,v,X,Y){
  const k=w/Math.hypot(X-x,Y-y),dx=(Y-y)*k,dy=(x-X)*k;
  const line=(c,r,t)=>{
   g.lineWidth=r;g.strokeStyle=c;g.beginPath();g.moveTo(x+t*dx,y+t*dy);
   g.quadraticCurveTo(u+t*dx,v+t*dy,X+.5*t*dx,Y+.5*t*dy);g.stroke()
  };
  line(color,w,0);
  line('#11153372',.18*w,-.414);
  line('#fffaa265',.14*w,.27);
  line('#ffcc824d',.13*w,rnd()-.5)
 }
 function field(n,palette,x,y,W,H,dx,dy,w){
  g.save();g.clip();
  for(let i=0;i<n;i++){
   const u=x+rnd()*W,v=y+rnd()*H,k=.41+rnd();
   paint(palette[i%palette.length],(.41+rnd())*w,u,v,u+dx*k*.49+dy*.2,v+dy*k*.5-dx*.21,u+dx*k,v+dy*k)
  }
  g.restore()
 }
 g.lineCap='round';g.lineJoin='round';
 // Apron, rolled sleeve and the sleeve lying across the sill.
 shape(blue,[18,632],[5,489,116,423],[213,385],[301,405],[364,451,371,617]);
 field(370,[ink,blue,'#486f73','#173c65','#466892'],32,475,333,200,26,-100,16);
 shape('#c6783e',[138,305],[218,278],[246,349],[228,401],[303,440],[191,472],[93,418],[145,367]);
 field(141,['#cf7345',umber,'#83433a','#af6b38'],90,354,181,125,-29,-65,11);
 // The long ochre profile is seen in three-quarter light.
 shape('#d47a43',[107,233],[88,156,182,117],[278,84,310,172],[313,222],[319,228,314,238],
  [331,266,340,270],[348,285,320,284],[318,301],[311,310],[304,333,293,336],
  [299,355,274,363],[238,377,183,341],[110,299]);
 field(192,['#f5b760','#b87349','#eb9746','#9f5240','#cb7149'],111,153,220,202,-38,30,17);
 paint(lit,19,306,213,289,178,286,154);paint('#74372b',14,251,238,276,258,307,244);
 paint('#ffea8c',12,278,235,288,226,311,237);
 paint(ink,7,264,234,290,211,305,232);
 paint(umber,12,249,215,283,189,308,216);
 paint(ink,8,281,235,291,240,301,230);
 paint('#f4ba47',9,270,271,252,282,239,279);
 paint('#743728',9,284,261,274,286,263,301);paint('#fcd583',8,307,234,312,252,338,275);
 paint(umber,8,300,279,310,286,318,279);paint('#662d35',8,277,303,293,306,316,300);
 paint('#f99557',8,290,315,307,314,311,309);paint(umber,7,273,329,292,333,300,326);
 paint('#faad4d',11,267,355,278,355,287,347);paint('#ffdf73',10,253,218,276,201,293,210);
 // Swept black hair, orange light along the seam of a small blue cap.
 shape(ink,[128,359],[31,325,65,215],[64,129,173,116],[243,91,312,148],[263,140,246,170],
  [199,236,206,270],[178,247,168,300],[127,304,128,359]);
 field(217,[ink,'#413449','#3b3447','#372d34','#152747'],39,124,251,217,-58,65,17);
 shape('#427582',[41,271],[27,130,114,87],[229,28,318,78],[293,149],[184,123,128,201],[97,236]);
 field(161,[blue,'#377476',sky,'#205880'],29,117,302,147,21,-125,22);
 paint('#d66d27',12,44,264,180,102,296,145);paint('#fff4ac',6,84,227,169,123,263,139);
 shape('#b7613a',[187,261],[153,244,154,276],[165,319,192,307],[205,303,199,279]);
 paint(umber,9,180,277,174,263,161,274);paint(lit,6,171,292,182,304,191,299);
 // A strip of red wool, then two open pages illuminated by the lamp.
 shape('#97321f',[93,401],[117,382],[182,424,243,416],[264,442],[168,483],[97,452]);
 field(94,['#7d2024','#a83828','#c44c1f'],87,412,177,73,55,-14,12);
 shape('#deb45d',[231,523],[317,504,389,537],[417,514,475,516],[459,559],[380,602],[261,589]);
 paint('#f9e393',18,257,535,335,512,383,552);
 paint('#fff0ad',16,398,548,429,526,469,528);
 for(let i=0;i<5;i++){
  const y=542+i*9;
  paint(umber,4,272+i*4,y,335,y-12,374,y+13);
  paint('#9b5b36',4,399,y+9,429,y-13,458-i*3,y-13)
 }
 shape('#d78247',[222,587],[247,555,273,549],[312,531],[351,538],[344,549],[300,555],[345,567],[304,575],[291,608]);
 for(let j=0;j<4;j++)paint(j?lit:'#ffdc92',9,267,567+j*12,294,549+j*9,342-j*9,544+j*12);
 shape(blue,[5,636],[49,546,96,506],[187,523,248,559],[266,614],[202,646]);
 field(81,['#173a67','#1a506c','#5589a1'],9,510,266,153,69,26,17);
 paint(sky,14,92,510,193,531,236,564)
}
