// Draws everything that is painted, printed or put in a window.
const TAU=Math.PI*2,{sin,cos,min,max,floor,PI}=Math;let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+(b-a)*R(),pick=a=>a[floor(R()*a.length)];
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d',{willReadFrequently:true})]};
const penny=new Image();penny.src='penny.png';
const names=['limelight','monoton','lobster','oswald','oswald6','bebas-neue','abril-fatface','yellowtail','league-gothic','poiret-one','rye','playball','fascinate-inline','federo','rozha-one','ultra'];
const hex=(c,k=1)=>{const n=parseInt(c.slice(1),16);return `rgb(${[n>>16&255,n>>8&255,n&255].map(v=>max(0,min(255,v*k))|0)})`};
// ——— Lettering ———
function worn(g,x,y,w,h,k=.5){x*=K;y*=K;w*=K;h*=K;const d=g.getImageData(x,y,w,h),a=d.data;const n=[];for(let i=0;i<260;i++)n.push(R());const N=(u,v)=>n[((u*57+v*131+(u*v*7%13))|0)%260];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=(j*w+i)*4,q=N(i>>2,j>>2)*.5+N(i>>4,j>>3)*.5,s=N(i>>1,j>>6);const f=1-k*.40*q-k*.16*s;a[o]*=f;a[o+1]*=f;a[o+2]*=f;if(q>.93-k*.12){a[o]=a[o]*.6+40;a[o+1]=a[o+1]*.6+32;a[o+2]=a[o+2]*.6+26}}g.putImageData(d,x,y)}
function text(g,s,x,y,w,h,font,fill,{stroke,shadow,align='center',arc=0,squeeze=1.0,gold=false}={}){
  let z=h;g.font=`${z}px ${font}`;let m=g.measureText(s),hh=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;z*=h/hh;g.font=`${z}px ${font}`;m=g.measureText(s);const k=min(1,w/m.width);const sx=k<squeeze?k:k;g.save();g.translate(align==='center'?x+w/2:x,y);g.scale(sx,1);g.textAlign=align;g.textBaseline='alphabetic';const b=g.measureText(s).actualBoundingBoxAscent;
  if(shadow){g.fillStyle=shadow;g.fillText(s,h*.05,b+h*.05)}if(gold){const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#f6dd98');q.addColorStop(.45,'#c8963c');q.addColorStop(.55,'#8a5c1c');q.addColorStop(1,'#e9c56e');fill=q}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=h*.09;g.lineJoin='round';g.strokeText(s,0,b)}g.fillStyle=fill;g.fillText(s,0,b);g.restore()}
// Laid out on 2048, painted at twice that.
const K=2,[sc,sg]=cv(2048*K,2048*K),map={};sg.scale(K,K);let px=0,py=0,ph=0;
function slot(key,w,h,draw){if(px+w>2048){px=0;py+=ph+4;ph=0}const x=px,y=py;px+=w+4;ph=max(ph,h);sg.save();sg.beginPath();sg.rect(x,y,w,h);sg.clip();sg.translate(x,y);draw(sg,w,h);sg.restore();const uv=[(x+1)/2048,1-(y+h-1)/2048,(x+w-1)/2048,1-(y+1)/2048,+(w/h).toFixed(3)].map(v=>+v.toFixed(5));map[key]=uv;return [x,y,w,h]}
const plate=(g,w,h,c,edge)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,hex(c,1.15));q.addColorStop(1,hex(c,.8));g.fillStyle=q;g.fillRect(0,0,w,h);if(edge){g.strokeStyle=edge;g.lineWidth=2;g.strokeRect(5,5,w-10,h-10);g.lineWidth=1;g.strokeRect(9,9,w-18,h-18)}};
const boards=[
 [['FERRARO & SON  GROCERIES','oswald6','#e8dcb8','#1d3527'],['VILLAGE MARKET','league-gothic','#f0e2b4','#5e1c18']],
 [['La Stella Bakery','lobster','#f3e3bd','#6a2a1c'],['BREAD · CAKES · PIES','limelight','#e8d6a8','#2a3a34']],
 [["KELLY'S BAR & GRILL",'rye','#f0c860','#1f1612'],['The Blue Lantern','yellowtail','#bcd4ee','#15203a']],
 [['BOOKS  OLD & RARE','abril-fatface','#e6d3a0','#2a1a14'],['The Odd Volume','playball','#ead9ac','#1e2c28']],
 [['MILLER HATS','limelight','#efe0c0','#22262e'],["LADIES' HATS & TRIMMINGS",'federo','#f0d9c8','#4a1f2c']],
 [['DRUGS · SODA','bebas-neue','#f4ead0','#8a1c16'],['SHERIDAN PHARMACY','federo','#ecdfb8','#1c3a4a']],
 [['PHONOGRAPH RECORDS','limelight','#f2dfa0','#141a2a'],['RECORDS · RADIOS','league-gothic','#f0e0b0','#6a1a1a']],
 [['CIGARS · NEWSPAPERS','ultra','#f3d98c','#7a1512'],['STORE TO LET','oswald','#c9bfa6','#2b2b28']],
 [['DELICATESSEN','oswald6','#f4e6c0','#7a201a'],['HOT PASTRAMI · PICKLES','league-gothic','#f0e2b0','#24382c']],
 [['SHOE REPAIR  WHILE U WAIT','oswald6','#f3df9c','#1b2a40'],['SHOES REBUILT','rye','#ead8ae','#4a2c1a']],
 [['Dressmaker','yellowtail','#f2dccc','#3a2030'],['MODERN GOWNS','poiret-one','#f4e8d8','#1c1c22']],
 [['HAND LAUNDRY','ultra','#f0ead8','#8a1d18'],['CLEANERS & DYERS','bebas-neue','#e8e4d0','#1e3a44']],
 [['MONEY TO LEND','ultra','#f0c95c','#16181c'],['JEWELRY · WATCHES','abril-fatface','#ecd592','#1c1a26']],
 [["Rose's Flowers",'lobster','#f7e2d8','#234032'],['FLORIST','limelight','#f0dcc0','#4a1f2a']],
 [['LUNCHEONETTE','bebas-neue','#f4e8c8','#9a1f18'],['COFFEE  AND  PIE 10¢','oswald6','#f2e2b4','#23302c']],
 [['BARBER SHOP','rozha-one','#f2ead6','#8a1a1c'],['SHAVE 20¢  HAIRCUT 40¢','oswald6','#f0e2b8','#1a2a4a']],
 [["ARTISTS' MATERIALS",'abril-fatface','#efdca8','#1d2230'],['PAINTS · CANVAS · TAPE','oswald6','#f0e6c4','#3a1c18']],
 [['TOYS & NOVELTIES','rye','#f4d878','#7a1a1a'],['TRAINS REPAIRED','league-gothic','#eadfb8','#1c3a2a']],
 [['MEATS · POULTRY','ultra','#f6efdc','#8c1a18'],['PRIME MEATS','rozha-one','#f0e4c8','#2a1a18']],
 [['WINES & LIQUORS','limelight','#f0cf78','#241418'],['LIQUOR STORE','bebas-neue','#f4e2b4','#1c2c24']]];
function drawSigns(){
  boards.forEach((l,i)=>{l.forEach(([t,f,c,b],k)=>{const q=slot('shop'+i+'_'+k,500,76,(g,w,h)=>{plate(g,w,h,b,k?null:hex(c,.7));text(g,t,26,17,w-52,h-34,f,c,{shadow:'#0009',gold:R()<.3})});worn(sg,...q,.55)});map['shop'+i]=['shop'+i+'_0','shop'+i+'_1']});
  // Hoardings.
  const ads=[
   (g,w,h)=>{plate(g,w,h,'#e6d9b2');g.fillStyle='#b3201c';g.fillRect(0,h*.62,w,h*.38);text(g,'BUY WAR BONDS',30,h*.68,w-60,h*.22,'league-gothic','#f6ecd0');text(g,'THE MORNING AFTER IS WORTH IT',40,h*.92,w-80,h*.05,'oswald6','#f6ecd0');g.save();g.translate(w*.5,h*.62);for(let i=0;i<19;i++){g.rotate(0);g.fillStyle=i%2?'#e9b63a':'#d9862a';g.beginPath();g.moveTo(0,0);const a=PI+i/19*PI,b=PI+(i+1)/19*PI;g.arc(0,0,w*.6,a,b);g.fill()}g.fillStyle='#f6e7b0';g.beginPath();g.arc(0,0,h*.27,PI,TAU);g.fill();g.restore()},
   (g,w,h)=>{plate(g,w,h,'#14223e');text(g,"Dr. Penny's",36,26,w*.55,h*.24,'yellowtail','#f3d98c');text(g,'COUGH DROPS',36,h*.44,w*.55,h*.2,'ultra','#f0e8d0');text(g,'A PENNY FOR YOUR THROAT',36,h*.76,w*.55,h*.08,'oswald6','#c8d4e4');g.save();g.beginPath();g.ellipse(w*.8,h*.5,h*.33,h*.41,0,0,TAU);g.clip();g.fillStyle='#e8d9a8';g.fill();g.fillStyle='#602a1e';g.fill();g.drawImage(penny,w*.8-h*.56,h*(-.22),h*1.12,h*1.12);g.restore();g.strokeStyle='#e8d9a8';g.lineWidth=5;g.beginPath();g.ellipse(w*.8,h*.5,h*.33,h*.41,0,0,TAU);g.stroke()},
   (g,w,h)=>{plate(g,w,h,'#7a1a16');text(g,'Goldenrod',40,22,w-80,h*.42,'lobster','#f2c14e',{shadow:'#3a0a08'});text(g,'THE BEER THAT WAITS FOR YOU',60,h*.62,w-120,h*.12,'oswald6','#f6e9c8');text(g,'NEWARK, N.J.',w*.35,h*.82,w*.3,h*.07,'federo','#f0c878')},
   (g,w,h)=>{plate(g,w,h,'#e9e2cc');text(g,'RAINBOW TAPE',34,24,w-68,h*.3,'bebas-neue','#17181c');const c=['#d8261c','#f2c30f','#1f4fae','#f2c30f','#d8261c'];c.forEach((q,i)=>{g.fillStyle=q;g.fillRect(0,h*(.46+i*.062),w,h*.045)});text(g,'IT HOLDS UNTIL YOU CHANGE YOUR MIND',50,h*.83,w-100,h*.08,'oswald6','#17181c')},
   (g,w,h)=>{plate(g,w,h,'#1e4238');text(g,'HUDSON NIGHT LINE',30,h*.62,w-60,h*.16,'limelight','#f2dfa8');text(g,'WAKE UP IN ALBANY',80,h*.84,w-160,h*.07,'oswald6','#d8e4d0');g.fillStyle='#f0e6c8';g.beginPath();g.moveTo(w*.18,h*.48);g.lineTo(w*.86,h*.48);g.lineTo(w*.8,h*.57);g.lineTo(w*.22,h*.57);g.fill();for(let i=0;i<3;i++)g.fillRect(w*(.26+.02*i),h*(.40-.07*i),w*(.48-.05*i),h*.065);g.fillStyle='#c0301f';g.fillRect(w*.42,h*.10,w*.045,h*.17);g.fillRect(w*.52,h*.10,w*.045,h*.17)},
   (g,w,h)=>{plate(g,w,h,'#d9a21c');g.fillStyle='#16130e';g.beginPath();g.arc(w*.2,h*.5,h*.36,0,TAU);g.fill();g.fillStyle='#d9a21c';g.beginPath();g.arc(w*.2,h*.5,h*.2,0,TAU);g.fill();text(g,'ATLAS TIRES',w*.38,h*.2,w*.56,h*.28,'ultra','#16130e');text(g,'MAKE THEM LAST',w*.38,h*.6,w*.56,h*.16,'league-gothic','#7a1a12')},
   (g,w,h)=>{plate(g,w,h,'#c9d3cc');text(g,'Silk-O',40,24,w*.5,h*.46,'yellowtail','#1f3f8a');text(g,'SOAP FLAKES',44,h*.62,w*.46,h*.16,'bebas-neue','#a81f1c');for(let i=0;i<26;i++){g.strokeStyle='#fff';g.lineWidth=2;g.fillStyle='#ffffff66';g.beginPath();g.arc(w*rr(.6,.96),h*rr(.1,.9),h*rr(.02,.11),0,TAU);g.fill();g.stroke()}},
   (g,w,h)=>{plate(g,w,h,'#20242c');text(g,'NORTH STAR COAL',34,h*.56,w-68,h*.28,'league-gothic','#e8e2d0');g.fillStyle='#f2e8c0';g.save();g.translate(w*.5,h*.28);for(let i=0;i<8;i++){g.rotate(TAU/8);g.beginPath();g.moveTo(0,-h*(i%2?.12:.22));g.lineTo(h*.025,0);g.lineTo(-h*.025,0);g.fill()}g.restore()}];
  map.adverts=[];ads.forEach((d,i)=>{const q=slot('ad'+i,500,232,d);worn(sg,...q,.26);map.adverts.push('ad'+i)});
  const lit=(k,w,h,d)=>slot(k,w,h,d);
  lit('GASOLINE',500,84,(g,w,h)=>text(g,'GASOLINE',10,10,w-20,h-20,'bebas-neue','#ff5a3a'));
  const mq=(l)=>(g,w,h)=>{g.fillStyle='#fff3d4';g.fillRect(0,0,w,h);g.fillStyle='#d8c8a0';for(let i=1;i<4;i++)g.fillRect(0,h*i/3-1,w,2);l.forEach(([t,c],i)=>text(g,t,24,h*i/3+h*.055,w-48,h*.225,'league-gothic',c))};
  lit('marquee1',900,96,mq([["NEW YEAR'S EVE SHOW  ALL SEATS 40¢",'#b01c14'],['THE LAST TROLLEY  ·  A WOMAN FROM RED HOOK','#17171a'],['ALSO NEWSREEL AND CARTOON','#17171a']]));lit('marquee2',900,96,mq([['ON OUR STAGE  THE HOLLIDAY TWINS','#b01c14'],['MIDNIGHT IN HOBOKEN  ·  CARTOON','#17171a'],['HAPPY 1944 TO OUR BOYS OVERSEAS','#17171a']]));
  const st=['7 AVE SOUTH','W 11 ST','WAVERLY PL','PERRY ST','CHARLES ST','W 10 ST','W 4 ST','CHRISTOPHER ST','GROVE ST','SHERIDAN SQ','WASHINGTON PL','BARROW ST','6 AVE','W 3 ST','MACDOUGAL ST','MINETTA LANE','GAY ST','JONES ST','CORNELIA ST','GREENWICH AVE'];
  st.forEach(t=>slot('st:'+t,196,40,(g,w,h)=>{g.fillStyle='#10244a';g.fillRect(0,0,w,h);g.strokeStyle='#e9e4d2';g.lineWidth=2;g.strokeRect(3,3,w-6,h-6);text(g,t,12,10,w-24,h-20,'oswald6','#f0ead8')}));
  const club=(k,t,f,c,b,w=600,h=90)=>{const q=slot(k,w,h,(g,w,h)=>{plate(g,w,h,b);text(g,t,24,18,w-48,h-36,f,c)});worn(sg,...q,.3)};
  club('vanguard','VILLAGE VANGUARD','federo','#f6ead0','#a01818');club('smalls','SMALLS','oswald6','#f2e8d4','#1a1a1c',300,80);club('bluenote','BLUE NOTE','poiret-one','#dfeaff','#10265c');club('cafe','CAFÉ SOCIETY','limelight','#f2e2b8','#1c1418');
  club('dispensary','NORTHERN DISPENSARY','rozha-one','#d8d0bc','#5a5048',600,60);club('hotel','ROOMS','league-gothic','#f2e2b8','#3a1a18',260,90);
  const poster=(k,w,h,d)=>{const q=slot(k,w,h,d);worn(sg,...q,.5)};
  poster('poster1',150,220,(g,w,h)=>{plate(g,w,h,'#e8d9a8');g.fillStyle='#b8261c';g.fillRect(0,0,w,54);text(g,'TONIGHT',10,12,w-20,30,'ultra','#f4e8c8');text(g,'BOOGIE',14,68,w-28,34,'league-gothic','#1a1a1c');text(g,'WOOGIE',14,108,w-28,34,'league-gothic','#1a1a1c');text(g,'THREE PIANOS',14,156,w-28,16,'oswald6','#b8261c');text(g,'UNTIL THEY THROW US OUT',14,184,w-28,12,'oswald6','#1a1a1c')});
  poster('poster2',150,220,(g,w,h)=>{plate(g,w,h,'#ece6d6');text(g,'LOST CAT',12,16,w-24,28,'ultra','#1a1a1c');g.fillStyle='#1c1a1a';g.beginPath();g.ellipse(w/2,118,34,40,0,0,TAU);g.fill();g.beginPath();g.arc(w/2,80,22,0,TAU);g.fill();for(const s of [-1,1]){g.beginPath();g.moveTo(w/2+s*20,76);g.lineTo(w/2+s*18,48);g.lineTo(w/2+s*4,62);g.fill()}g.fillStyle='#e8c83a';for(const s of [-1,1]){g.beginPath();g.ellipse(w/2+s*8,80,4,5,0,0,TAU);g.fill()}text(g,'ANSWERS TO "MINTON"',12,170,w-24,12,'oswald6','#1a1a1c');text(g,'LIKES PIANOS',30,190,w-60,12,'oswald6','#8a1c18')});
  poster('poster3',150,220,(g,w,h)=>{plate(g,w,h,'#1c3a66');text(g,'SAVE',20,16,w-40,40,'league-gothic','#f4e8c8');text(g,'RUBBER TIN PAPER',12,66,w-24,16,'oswald6','#f2c33c');g.fillStyle='#d8d0b8';g.fillRect(34,100,82,70);g.fillStyle='#b8261c';g.fillRect(34,120,82,18);text(g,'YOUR CITY NEEDS IT',14,188,w-28,12,'oswald6','#f4e8c8')});
  poster('paper',150,200,(g,w,h)=>{plate(g,w,h,'#dcd6c4');text(g,'THE VILLAGE MORNING',8,8,w-16,14,'rozha-one','#1a1a1a');text(g,'1944!',10,34,w-20,48,'league-gothic','#1a1a1a');g.fillStyle='#4a4a48';for(let i=0;i<15;i++){g.fillRect(8,94+i*7,62,2);if(i>6)g.fillRect(80,94+i*7,62,2)}g.fillStyle='#8a867a';g.fillRect(80,92,62,44)});
  // Small things that hang on corners and drive about, beside the posters.
  const X0=px+4,Y0=py,put=(k,x,y,w,h,d)=>{const q=[px,py,ph];px=X0+x;py=Y0+y;slot(k,w,h,d);[px,py,ph]=q;return [X0+x,Y0+y,w,h]};
  const old=(k,x,y,w,h,b,l)=>worn(sg,...put(k,x,y,w,h,(g,w,h)=>{plate(g,w,h,b);l.forEach(([t,f,c,yy,hh,xx=.06,ww=.88])=>text(g,t,w*xx,h*yy,w*ww,h*hh,f,c))}),1.15);
  old('ghost0',0,0,230,220,'#7a6a4a',[['PIANOS','ultra','#e8dcb8',.08,.22],['TUNED','ultra','#e8dcb8',.36,.2],['MOVED','league-gothic','#d8b45a',.62,.12],['& FORGIVEN','league-gothic','#d8b45a',.79,.12]]);
  old('ghost1',234,0,230,220,'#2a4038',[["GRANT'S",'rye','#e8dcb8',.08,.2],['LINIMENT','rye','#e8dcb8',.32,.2],['FOR MAN & BEAST','league-gothic','#d8c88a',.60,.12],['AND BASS PLAYERS','league-gothic','#d8c88a',.79,.12]]);
  old('ghost2',468,0,230,220,'#5a2018',[['5¢','abril-fatface','#f0d890',.08,.46],['EL MODERNO','limelight','#e8dcb8',.62,.14],['A STRAIGHT SMOKE','oswald6','#e8dcb8',.83,.08]]);
  const van=(k,x,y,b,l)=>worn(sg,...(x<0?slot:(k,w,h,d)=>put(k,x,y,w,h,d))(k,330,106,(g,w,h)=>{plate(g,w,h,b,l[0][2]);l.forEach(([t,f,c,yy,hh])=>text(g,t,22,h*yy,w-44,h*hh,f,c,{shadow:'#0008'}))}),.45);
  van('van0',702,0,'#1d3527',[['FERRARO & SON','abril-fatface','#e8c868',.12,.32],['FRUIT  ·  VEGETABLES  ·  ICE','oswald6','#e8dcb8',.55,.12],['BLEECKER STREET','oswald6','#e8dcb8',.76,.10]]);
  van('van2',702,110,'#e4dcc4',[['SUNRISE','limelight','#1c3a66',.12,.30],['MILK & CREAM','bebas-neue','#a81f1c',.50,.22],['QUIET HORSES. QUIET MEN.','oswald6','#1c3a66',.80,.09]]);
  px=0;py=Y0+224;ph=0;
  van('van1',-1,0,'#6a1a18',[['La Stella','lobster','#f3e3bd',.10,.40],['BREAD AT FIVE, EVERY MORNING','oswald6','#f3e3bd',.62,.12],['SINCE 1911','oswald6','#e8c868',.80,.09]]);
  van('van3',-1,0,'#1a1c22',[['HUDSON','league-gothic','#f0c860',.10,.32],['ICE & COAL','league-gothic','#e8e2d0',.48,.26],['CHelsea 3-1100','oswald6','#e8e2d0',.81,.09]]);
  const sm=(k,w,h,b,l,e,kk=.35)=>{const q=slot(k,w,h,(g,w,h)=>{plate(g,w,h,b,e);l.forEach(([t,f,c,yy,hh])=>text(g,t,8,h*yy,w-16,h*hh,f,c))});worn(sg,...q,kk)};
  sm('mail',150,54,'#22402c',[['U.S.MAIL','oswald6','#e8e2d0',.24,.52]]);sm('letters',90,54,'#22402c',[['LETTERS','oswald6','#e8e2d0',.2,.24],['ONLY','oswald6','#e8e2d0',.56,.24]]);sm('fire',84,54,'#8a1512',[['FIRE','ultra','#f0e6d0',.24,.5]]);
  ['7N 19-43','2Y 18-42','4R 57-52','1D 12-31'].forEach((t,i)=>sm('plate'+i,124,54,'#c88a1c',[[t,'oswald6','#14110c',.16,.46],['NY  WORLD  43','oswald6','#14110c',.74,.13]],'#14110c'));
  sm('parking',74,96,'#e8e2d0',[['NO','oswald6','#a81a14',.10,.2],['PARKING','oswald6','#a81a14',.36,.18],['8 AM','oswald6','#14110e',.62,.12],['TO 6 PM','oswald6','#14110e',.79,.12]],'#a81a14');sm('oneway',150,54,'#14161a',[['ONE  WAY  →','oswald6','#e8e2d0',.26,.46]],'#e8e2d0');
  ['83','117','24','309','56','12'].forEach((t,i)=>put('no'+i,-X0+4+(i%3)*70,96+(i/3|0)*60,64,54,(g,w,h)=>{g.clearRect(0,0,w,h);text(g,t,6,8,w-12,h-16,'abril-fatface','#d8b050',{shadow:'#0009'})}));
  sm('taxi',150,54,'#f0c040',[['TAXI','oswald6','#14110c',.18,.6]]);
  map._used=py+ph;
}
(async()=>{
  await Promise.all(names.map(async n=>{const f=new FontFace(n,`url(f/${n}.woff2)`);await f.load();document.fonts.add(f)}));
  await penny.decode();drawSigns();document.body.append(sc);
  window.result=()=>({signs:sc.toDataURL('image/png'),map});window.done=true;
})().catch(e=>{console.error(e);window.done='ERR '+e});
