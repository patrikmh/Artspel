// Both drawings live in one set of coordinates, measured on the night page.
// On a phone the morning page folds down below the night instead.
export function spreadPoint(x,y,morning,stacked){
 const u=morning?1-x:x;
 return stacked?[u,(y+Number(morning))/2]:[(u+Number(morning))/2,y]
}
export function pagePoint(x,y,morning,stacked){
 const u=stacked?x:2*x-Number(morning);
 return [morning?1-u:u,stacked?2*y-Number(morning):y]
}

const arch=[[.2,.62],[.223,.558],[.25,.52],[.299,.466],[.35,.43],[.42,.401],[.5,.39],
 [.58,.401],[.65,.43],[.701,.466],[.75,.52],[.777,.558],[.80,.62]];
const wings=[[.15,.22],[.2,.19],[.25,.18],[.304,.19],[.36,.22],[.416,.26],[.47,.30],
 [.526,.246],[.57,.21],[.626,.19],[.68,.19],[.75,.22]];
const boat=[[.23,.735],[.38,.85],[.50,.85],[.61,.85],[.77,.735]];
export const shapes=[
 {curve:arch,split:6,found:'Bron bär en soluppgång.',partial:'Valvet har fått en sida. Hur når solen vattnet på den andra?',
  clues:['Vilket valv i natten har samma rundning som något i morgonljuset?',
   'En halva på varje blad. Följ stenarna under bron och solens kant där strålarna börjar.',
   'Rita bågen från vattnet upp till slutstenen och ner på andra sidan.']},
 {curve:wings,split:6,found:'Kråkan flyger över båda bilderna.',partial:'En vinge bär. Var möts fjädrarna på den andra?',
  clues:['Över vetet flög en kråka. Leta efter två avbrutna pennstreck i himlen.',
   'Det fattas en vinge i varje bild. Låt vingarna mötas där fågelns rygg sjunker.',
   'Rita två mjuka kullar i himlen med en sänka i mitten.']},
 {curve:boat,split:2,found:'En båt glider ut ur speglingen.',partial:'Båten tar in vatten. Hittar du den andra kanten i speglingen?',
  clues:['Vilken form får brons spegling om du tittar på pojkens blad?',
   'Under seglet saknas skrovet. En bit av botten ligger i nattens vatten.',
   'Från fören snett ner, rakt längs botten och snett upp till aktern.']}
];
const distance=([x,y],[a,b])=>Math.hypot(x-a,y-b);
function within(p,q,r){
 const x=p[0]-q[0],y=p[1]-q[1];
 return x*x+y*y<r*r
}
function samples(path){
 const points=[path[0]];
 for(let i=1;i<path.length;i++){
   const [x,y]=path[i-1],[u,v]=path[i],n=Math.ceil(distance(path[i-1],path[i])/.012);
   for(let j=1;j<=n;j++)points.push([x+(u-x)*j/n,y+(v-y)*j/n])
 }
 return points
}
// Accept several short marks and either drawing direction. Measure the
// visible outline, not the timing, number or spacing of pointer events.
const templates=shapes.map(({curve})=>samples(curve));
export function readSketch(lines){
 const covered=templates.map(path=>path.map(()=>false));
 // At phone scale a horizontal mark can approach the whole outline.
 // A hull or a bird dips between the ends. The arch rises instead.
 const bends=templates.map(()=>({left:1,right:1,middle:-1}));
 for(const path of lines){
   if(path.length<2)continue;
   let length=0;
   for(let j=1;j<path.length;j++)length+=distance(path[j-1],path[j]);
   if(length<.032||length>1.46)continue;
   const stroke=samples(path);
   for(const [i,curve] of templates.entries()){
     const tolerance=i===1?.059:.064;
     // Keep a flourish at either end, but don't count crossing scribbles.
     const close=stroke.filter(p=>curve.some(q=>within(p,q,tolerance*1.48)));
     if(close.length<stroke.length*.74)continue;
     const bend=bends[i];
     for(const [x,y] of close){
       const h=i===0?-y:y;
       if(x<.34)bend.left=Math.min(bend.left,h);
       else if(x>.61)bend.right=Math.min(bend.right,h);
       else if(x>.39&&x<.55)bend.middle=Math.max(bend.middle,h)
     }
     curve.forEach((p,j)=>{
       if(!covered[i][j]&&close.some(q=>within(p,q,tolerance)))covered[i][j]=true
     })
   }
 }
 const progress=covered.map(points=>points.filter(Boolean).length/points.length);
 const done=progress.map((fraction,i)=>{
   const hits=covered[i],middle=Math.floor(hits.length/2);
   const {left,right,middle:extreme}=bends[i];
   if(extreme-Math.max(left,right)<.046)return false;
   return fraction>=.87&&hits.slice(0,3).some(Boolean)&&hits.slice(-3).some(Boolean)&&
    hits.slice(middle-2,middle+3).some(Boolean)
 });
 const count=done.filter(Boolean).length;
 return {done,count,progress}
}

// A pair of pen and wash studies. Keep the two fragments in the same ink
// as their surroundings until the visitor chooses to see a demonstration.
const blue='#24445d',brown='#763821',sepia='#4c3323';
function outline(g,path,fill){
 g.beginPath();
 for(const [i,[x,y]] of path.entries())g[i?'lineTo':'moveTo'](x*500,y*440);
 if(fill){g.fillStyle=fill;g.fill()}
 else g.stroke()
}
function sheet(g,morning,status,hint){
 const ink=morning?brown:blue;
 function draw(path,width=1.5,color=ink,alpha=1,fill=''){
   const p=new Path2D(path);
   g.globalAlpha=alpha;
   if(fill){g.fillStyle=fill;g.fill(p)}
   g.strokeStyle=color;g.lineWidth=width;g.stroke(p);
   g.globalAlpha=1
 }
 function sketch(path,width=1.7,color=ink){
   draw(path,width,color);
   g.save();g.translate(.88,-1.15);g.scale(.997,1.002);draw(path,.75,color,.58);g.restore()
 }
 const tone=g.createLinearGradient(0,38,5,392);
 tone.addColorStop(0,morning?'#ffb74c46':'#45658856');
 tone.addColorStop(.59,morning?'#fffabc9e':'#c7d4cb53');
 tone.addColorStop(1,'#597b8938');
 draw('M25 29L472 24 478 387 28 394Z',1,ink,.88,tone);
 draw('M20 31L474 21M480 65L473 376M30 390L483 385M25 348L19 58',.88,ink,.55);
 g.save();g.beginPath();g.rect(25,27,450,362);g.clip();
 let seed=morning?107:53;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<80;i++){
   const x=rand()*500,y=rand()*223+31;
   draw('M'+x+' '+y+'q24 -7 55 -4',.5+rand()*2,ink,.04+rand()*.094)
 }
 // Hills, then patches of reeds and broken reflections.
 draw('M14 250Q42 198 88 212T173 249Q247 276 329 242T426 204L492 215V280H12Z',
   1.5,ink,.7,morning?'#cc933841':'#476f7e57');
 draw('M10 253Q34 228 68 232T145 258M329 247Q430 198 488 226M366 239L490 250',1.25,ink,.62);
 for(let i=0;i<80;i++){
   const x=rand()*492,y=278+rand()*113;
   draw('M'+x+' '+y+'q13 -2 23 0t21 -2',.5+2*rand(),i%3?blue:'#ffe798',.09+.35*rand())
 }
 if(morning){
   if(status.done[0]){
     const glow=g.createLinearGradient(0,170,0,279);
     glow.addColorStop(0,'#e69018bd');glow.addColorStop(1,'#ffec8a5a');
     outline(g,arch,glow)
   }
   if(status.done[2]){
     outline(g,boat,'#ba652d9a');
     draw('M165 340Q244 345 332 339M196 360Q248 364 294 361M158 351L286 352',1.8,brown,.52);
     draw('M237 273L238 247 277 256 238 265Z',1.7,brown,.89,'#d75729')
   }
   // The child's rays stop a little short of the outline of the sun.
   for(let i=0;i<21;i++){
     const a=(i-10)*.13,x=166*Math.sin(a),y=-114*Math.cos(a);
     const k=1.08+rand()*.17;
     draw('M'+(250+x)+' '+(277+y)+'L'+(250+x*k)+' '+(277+y*k),i%2?2:4,'#a85b1e',.76)
   }
   for(let j=0;j<15;j++){
     const x=180+rand()*130,y=232+rand()*40;
     draw('M'+x+' '+y+'q16 -2 31 -1',1.4,'#c45b1a',.19)
   }
   sketch('M18 275Q58 270 124 274T269 273Q325 266 406 274L485 272M64 281L191 278M308 284L471 279');
   draw('M63 279L234 277M204 292L313 288M71 301L177 297M335 296L466 287',3,'#ec9931',.79);
   // Boat with the bright sail from the quay.
   draw('M232 278L232 315 169 314ZM244 285L244 313 281 313Z',1.5,sepia,1,'#fff6d5');
   sketch('M238 274V322M230 275L245 275M114 323L385 324M144 329L361 326M181 311L228 284M243 291L274 311',1.9);
   draw('M185 310L229 298M245 304L262 310M160 324L212 325',2.4,'#c66422',.67);
   // A narrow shore of wheat leans into the water from either edge.
   for(const s of [-1,1])for(let i=0;i<11;i++){
     const x=250+s*(158+rand()*65),y=282+rand()*47;
     const h=21+rand()*43;
     draw('M'+x+' '+y+'q'+(s*7)+' -21 '+(-s*19)+' '+(-h)+'m2 6l-7 -8m7 8 6 -11',1.8,ink,.73)
   }
 }else{
   // Steeple, cypresses and a few lamplit gables above the parapet.
   g.save();
   g.clip(new Path2D('M8 237Q250 47 492 237V19H8Z'));
   draw('M319 180L321 143 326 140 335 105 345 140 351 144 353 181M321 141L346 140M334 105V118',
    1.7,ink,1,'#31575982');
   draw('M330 155V146L335 143 340 146V155',1.8,ink,1,'#edc863');
   for(let j=0;j<12;j++){
     const x=38+j*36,y=125+Math.pow((x-230)/26,2)*1.12+rand()*8;
     if(j===5||j===7)continue;
     draw('M'+x+' '+y+'l19 -17 23 13v37l-42 5Z',1.3,ink,.97,'#c1b899');
     draw('M'+x+' '+y+'l25 -3 13 3m-12 -1 1 32m-24 -29 14 -14',1,ink,.81);
     draw('M'+(x+8)+' '+(y+6)+'v7h6v-8Zm22 0v5h5v-6Z',1,ink,.93,'#fff094')
   }
   g.restore();
   for(const [x,y] of [[60,78],[76,129],[422,103],[442,65],[460,110]]){
     draw('M'+x+' '+y+'q-32 84 -6 118l4 14q24 -30 11 -83Z',1.8,ink,.95,'#385451');
     draw('M'+x+' '+y+'q-16 84 -1 120m-2 -23 -5 -22m3 13 11 -25',1,'#dfc384',.8)
   }
   for(let i=0;i<12;i++){
     const x=32+439*rand(),y=35+rand()*31;
     draw('M'+x+' '+y+'l2 -6 2 6 6 1 -6 1 -2 6 -2 -6 -5 -1Z',.8,blue,.83,'#ffec94')
   }
   // The upper coping is continuous. Only a fragment of the lower arch remains.
   draw('M8 240Q250 42 492 240L494 272 397 273Q250 67 103 273L6 277Z',1,ink,.83,'#b6b090');
   for(let x=14;x<475;x+=4){
     const y=145+.00165*(250-x)**2;
     const depth=Math.min(267,171+.004*(250-x)**2)-y-6;
     if(depth>4)draw('M'+x+' '+y+'l'+(-depth*.44)+' '+depth,1.15,ink,.21+rand()*.28)
   }
   for(let i=0;i<3;i++)sketch('M12 '+(237+i*7)+'Q250 '+(49+i*5)+' 488 '+(237+i*7),1.83);
   for(let x=28;x<480;x+=17){
     const y=143+.00165*(250-x)**2;
     draw('M'+x+' '+y+'l'+(6*(250-x)/200)+' 12',1.3,ink,.87)
   }
   sketch('M12 278L100 273 97 257M406 253L400 273 490 277M100 273L103 294M401 273L397 293M238 161L244 176 258 174 262 160',2.1);
   draw('M43 248L60 249 77 236M446 240L428 240M462 260L429 261 422 253M33 251L32 264 64 259',1.7,ink,.81);
   for(const s of [-1,1])for(let i=0;i<11;i++){
     const x=250+s*(138-7*i),y=321+Math.min(i*6,46);
     draw('M'+x+' '+y+'l'+(s*(18+rand()*25))+' -3',1+rand()*4,blue,.36)
   }
 }
 // Where the other wing should be there is only one short feather.
 draw(morning?'M257 128l12 6 -11 -1M126 97l-6 -1':'M225 128l12 6 -11 -1M73 95l7 1',1.9,ink,.91);
 g.restore();
 for(const [i,{curve,split}] of shapes.entries()){
   const complete=status.done[i];
   // The bird starts with its other wing, unlike the arch and the hull.
   const shown=morning!==(i===1)?curve.slice(split):curve.slice(0,split+1);
   const proj=path=>path.map(([x,y])=>[morning?1-x:x,y]);
   g.save();g.lineWidth=3.35;g.strokeStyle=morning?(i?'#963722':'#c86c10'):blue;
   outline(g,proj(shown));
   g.translate(.9,2.1);g.lineWidth=.89;outline(g,proj(shown));g.restore();
   if(hint?.index===i&&!complete){
     g.save();g.lineWidth=2.7;g.strokeStyle='#873121';
     if(hint.level===3){g.setLineDash([8,7]);outline(g,proj(curve))}
     if(hint.level>=2)for(const [x,y] of proj([curve[0],curve[split],curve.at(-1)])){
       g.beginPath();g.arc(x*500,y*440,7,0,Math.PI*2);g.stroke()
     }
     g.restore()
   }
 }
 // Add marks of colour to completed parts without covering the player's line.
 if(status.done[0]){
   for(let i=0;i<3;i++)draw('M'+(172+i*22)+' '+(282+i*7)+'l'+(148-i*30)+' 0',3.3,'#d78413',.8)
 }
 if(status.done[1]){
   g.save();if(morning){g.translate(500,0);g.scale(-1,1)}
   draw('M75 97Q121 60 196 109L231 126 237 128Q287 75 331 84L375 97Q331 91 299 106L250 130Q238 143 222 137L214 146 218 134Q142 80 75 97Z',1.45,ink,.76,ink);
   draw('M136 86Q169 93 198 116M328 91Q304 91 276 108M345 95L359 96',1.3,'#ecdb99',.95);
   g.restore()
 }
 if(status.done[2]){
   sketch('M176 380Q232 376 271 382L339 378',1.7,blue);
   if(!morning)for(let i=0;i<9;i++){
     const x=148+6*i;
     draw('M'+x+' '+(327+5*i)+'q26 -4 55 -1t'+(339-x-i*7)+' 0',1+rand()*2,'#345683',.43)
   }
 }
}

export function paintSpread(g,w,h,stacked,status,hint){
 const pw=stacked?w:w/2,ph=stacked?h/2:h;
 for(const morning of [false,true]){
   g.save();
   if(morning)g.translate(stacked?0:pw,stacked?ph:0);
   g.save();g.scale(pw/500,ph/440);
   sheet(g,morning,status,hint);
   g.restore();
   g.font='italic '+Math.max(13,Math.min(23,ph*.062))+'px Ink, Georgia, serif';
   g.fillStyle=morning?brown:blue;g.textAlign='center';
   g.fillText(morning?'II   Pojkens morgon':'I   Vincents kväll',pw*.5,ph*.966);
   g.restore()
 }
}
