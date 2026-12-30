import {Vector3} from 'three';
import {bridgeHeight} from './pont.js';
import {castVector} from './heures.js';
const {min,max,abs,cos,sin,PI}=Math;
const clamp=(x,a,b)=>max(a,min(b,x)),unit=x=>clamp(x,0,1);
const TAU=2*PI;
const amber=['#7b335a','#c04a51','#f6824d','#ffb253','#ffdb75','#fff3b1','#fffdd9'];
const cream=['#66496e','#a178bb','#f486aa','#ffbea1','#ffdf87','#fff9bd','#ffffe9'];
const green=['#293658','#244868','#497481','#7ab099','#acbf85','#f3e798'];
const silk=['#252f63','#3c5182','#657eb3','#639ba3','#86bdb7','#a4ced2','#e1e3cc'];
const scarf=['#631539','#972047','#bf2549','#e22d4a','#fc6253','#ff9970'];
const straw=['#653655','#ae694e','#d8925f','#f3c26b','#fff5b4'];

// Each coloured mark is pulled to a dry tip. Varying the start, breadth and
// curvature between marks leaves flecks of the ground, even at small sizes.
function mark(g,c,x,y,u,v,r,bend=0){
 const m=(x+u)/2,n=(y+v)/2;
 const d=r/Math.sqrt((u-x)**2+(v-y)**2+.001);
 const dx=(y-v)*d,dy=(u-x)*d;
 g.fillStyle=c;g.beginPath();g.moveTo(x+dx*.5,y+dy*.5);
 g.quadraticCurveTo(m+dx*(1.63+bend),n+dy*(1.63+bend),u,v);
 g.quadraticCurveTo(m-dx*(1.25-bend),n-dy*(1.25-bend),x-dx*.81,y-dy*.81);
 g.fill();
}
function halo(g,x,y,r,warm,alpha){
 const c=g.createRadialGradient(x,y,0,x,y,r);
 c.addColorStop(0,warm?'#ffffd5ee':'#d7faffdf');
 c.addColorStop(.38,warm?'#ffd478b0':'#a6d9fc8b');
 c.addColorStop(1,warm?'#ffd8b100':'#819bff00');
 g.save();g.globalAlpha*=alpha;g.fillStyle=c;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
}
function oval(g,c,x,y,w,h,ang=0){
 g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,ang,0,TAU);g.fill();
}
function breath(g,x,y,r,t,warm){
 g.save();g.translate(x,y);g.scale(r,r);
 for(let j=0;j<3;j++){
   const k=(j/3+.26*t)%1;
   g.globalAlpha*=.85;
   for(let i=0;i<14;i++){
     const a=i*.45+.09*j,b=.41+k;
     const c=i%4===0?'#42336396':warm?'#fff9bfe0':'#c5ecffdc';
     mark(g,c,b*cos(a),.22*b*sin(a),b*cos(a+.19+.07*sin(i*7)),.22*b*sin(a+.19),.022*(1-k));
   }
 }
 g.restore();
}

// Thirteen petals, each opened separately as one of the travellers arrives.
function blossom(g,x,y,r,t,water,open){
 const hues=water?cream:amber;
 const pulse=.5+.5*sin(t*2.9);
 halo(g,x,y,r*(2.08+pulse*.26),true,.7+open*.3);
 g.save();g.translate(x,y);g.scale(r/20,r/20);
 if(water){
   oval(g,green[1],1,5,27,6,-.04);
   for(let j=0;j<18;j++){
     const a=j*2.42;
     mark(g,green[2+j%4],0,4,26*cos(a),4+6*sin(a),2.3);
   }
 }else{
   for(let j=0;j<8;j++){
     const s=j%2?1:-1;
     mark(g,green[1+j%5],s*2,4,s*(12+9*abs(sin(j))),1+12*cos(j*2.2),3.1,-.8);
   }
 }
 for(let j=0;j<13;j++){
   const a=j*2.4,s=1-j*.034;
   const dx=cos(a)*(water?13+8*open:17+4*open)*s;
   const dy=water?(-11+9*sin(a))*s+open*4:(16*sin(a)-6)*s;
   const roseShade=!water&&j%3===0;
   if(roseShade)oval(g,'#cb3f58',dx*.81,dy*.71,7.3,6,a);
   mark(g,water?'#995798aa':'#be5d55b2',.37*dx,4,dx,dy+1,6.6);
   mark(g,roseShade?'#ff8b76':hues[2+j%3],.38*dx,3,dx,dy,5.8,j%2?.5:-.5);
   mark(g,hues[5+j%2],.18*dx,1,dx,dy,1.45,-1);
   mark(g,hues[4+j%3],.3*dx+cos(j),3,dx+sin(j)*2,dy-1,.64,.8);
   mark(g,hues[2+j%2],.3*dx+1,3,dx+sin(j)*.83,dy,.56,-1);
 }
 for(let j=0;j<9;j++){
   const a=j*2.4;
   mark(g,j%3?hues[4]:hues[6],sin(a)*2,4,sin(a)*7,cos(a)*4-6,1.53);
 }
 for(let i=0;i<13;i++){
   const a=i*2.4+t*.48,b=22+6*sin(i*1.345+t*1.1);
   mark(g,i%2?hues[6]:'#ffe982ba',cos(a)*b,sin(a)*b*.73-3,cos(a+.12)*b,sin(a+.12)*b*.73-3,.6+.42*cos(a*7));
 }
 g.restore();
}

// A figure on the actual curve of the parapet. Feet swing in opposition,
// the satchel follows the back hip, and the scarf lifts in the same breeze
// in both worlds. The lower figure loses parts of the coat in the ripples.
function walkingFigure(g,x,y,size,dir,stride,pace,t,reflection,turn,light){
 g.save();g.translate(x,y);g.scale(dir*size/100,(reflection?-1:1)*size/100);
 const sheen=light===3?'#ffc097':'#fff4bf';
 const bob=1.5*pace*abs(sin(stride))+.48*cos(t*2.73);
 const flap=sin(t*3.1+stride*.2);
 const flow=j=>reflection?1.95*sin(j*.64+t*2.57)+.86*cos(j*.24+t):0;
 const brush=(c,u,v,l,k,r,b)=>mark(g,c,u+flow(v),v,l+flow(k),k,r,b);
 const coat=reflection?['#243d7e','#37698d','#468aa1','#77aeaf','#a2c2d6','#bad6e6','#eee7cc']:silk;
 const lean=pace*3;
 g.globalAlpha*=reflection?.78:.93;
 for(const side of [1,-1]){
   const step=side*pace*sin(stride),ankle=side*5+step*14,knee=side*4+step*7+.7*pace;
   const up=max(0,side*cos(stride))*pace*7;
   brush('#433859',side*6,-37,knee,-20-up*.58,6);
   brush(coat[2],side*8,-37,knee+3,-21-up*.59,2);
   brush('#30395e',knee,-24-up*.55,ankle,-2-up,4.4);
   brush(coat[3],knee+2,-24-up*.55,ankle+2,-3-up,1.6);
   brush('#493044',ankle-3,-4-up,ankle+10,-2-up,3.8,-.4);
   brush('#c48b68',ankle-1,-5-up,ankle+9,-2-up,.93);
 }
 g.translate(lean,-bob);
 // Coat in broken blues. Underside of the hem picks up reflected green.
 for(let j=0;j<27;j++){
   const a=j/13-1,shade=clamp(Math.round(2.8+a*1.78+1.23*sin(j*1.8)),0,5);
   const length=-23.5+1.8*sin(j*.34)+2.5*a-pace*1.31*cos(j*.3);
   brush(coat[shade],a*10,-65+4*abs(a),a*15-lean*.7-.8*flap,length,3.25,.25*cos(j*1.81));
   brush(coat[min(6,shade+1)],a*10,-57+7*sin(j),a*15-lean,length+2,.84);
   const v=-27-26*abs(sin(j*6.92));
   brush(j%4?'#b0d7dc92':'#ffe6b4c9',a*13+.8*cos(j),v,a*11-.8*sin(j),v-5-7*cos(j*4.82),.91,.73);
 }
 brush(coat[0],-8,-61,-13,-34,3);
 brush(coat[5],3,-61,13,-24,1.4);
 brush(sheen,6,-62,15,-26,1);
 // Strap and leather case.
 brush('#764553',5,-67,-10,-38,1.35);
 brush('#d59b68',6,-68,-9,-38,.64);
 for(let j=0;j<9;j++)brush(['#563452','#74434c','#93564f','#ae7551'][j%4],-18,-43+j*1.44,-1,-42+j*1.44,2.1);
 brush('#e2aa79',-19,-42,-1,-41,1.45);
 for(let j=0;j<20;j++){
   const x=-17+14*(.5+.5*cos(j*2.41)),y=-41+11*(.5+.49*sin(j*3.13));
   brush(j%3?'#71395291':'#f6bb81a2',x,y,x+2,y+sin(j)*3,.88);
 }
 brush('#ffe996',-10,-41,-10,-37,1.5);
 const swing=pace*sin(stride);
 brush(coat[1],-3,-63,3-6*swing,-48,5);
 brush(coat[4],0,-63,4-6*swing,-47,3);
 brush(coat[2],3-6*swing,-50,8-13*swing,-38,4);
 brush(coat[5],5-6*swing,-49,10-13*swing,-38,2);
 brush('#efb077',7-13*swing,-40,9-13*swing,-34,2.54);
 g.save();g.translate(-1,-68);g.rotate(-.07+turn*.19+.027*sin(t*2));
 oval(g,'#623d48',0,-11,11,13,-.23);
 brush('#d38a65',4,-19,7,0,7);
 brush('#f6c591',7,-19,9,-3,3.4);
 brush('#f4ba7e',9,-13,13,-8,1.92);
 brush('#783d56',7,-14,10,-13,.86);
 for(let j=0;j<13;j++){
   const u=-10+j*1.1;
   brush(['#442c48','#724052','#974f43','#50304b'][j%4],u,-21,u-2+2*sin(j),1+3*sin(j*1.59)+flap,1.86,.46);
 }
 // Straw crown, ribbon and brim.
 for(let j=0;j<16;j++){
   const u=-11+j*1.4;
   brush(straw[1+j%4],.77*u,-30+u*u*.026,u,-17,2.4);
 }
 brush('#604070',-12,-24,12,-21,2.24);
 brush('#ae4754',-9,-22,13,-19,1.2);
 brush(straw[0],-18,-21,21,-18,3.7);
 brush(straw[3],-19,-22,21,-19,2.5);
 brush(straw[4],-19,-24,22,-19,.94);
 brush(sheen,-6,-30,10,-28,1);
 for(let j=0;j<18;j++){
   const u=sin(2.4*j)*17,v=-22+u*.098+1.6*cos(j*11.37);
   brush(j%4?'#fff5b4aa':'#8c4858b1',u,v,u+3,v-.55,.67);
 }
 g.restore();
 // Ribbons are laid from the collar outwards in continuous runs,
 // following a single wave with a progressively lighter dry edge.
 for(let j=0;j<12;j++){
   const u=j/11;
   const col=['#7b2454','#ac1944','#ce274f','#fd7770','#cf3d4d'][j%5];
   const stitch=s=>{
     const h=7+4*sin(PI*s)+3*sin(6.7*s+t*2.1);
     return [-4-s*(54+11*pace+4*flap), -70+s*(26-9*pace)+s*8*sin(t*2.65-4*s)+sin(PI*s)*5*cos(1.7*t)+(h-.35)*u];
   };
   let [px,py]=stitch(0);
   for(let j=1;j<=6;j++){
     const [a,b]=stitch(j/6);
     brush(col,px+.86,py,a-1.6,b,1.16);
     px=a;py=b;
   }
   brush(col,px+.42,py,px-2.5-cos(j*2.67),py+.66,.48);
   brush(scarf[(11-j)%6],-12,-70+u*7,12,-69+u*8,1.86,.84*cos(j*.82));
 }
 for(let j=0;j<11;j++){
   const a=j*1.73-10;
   brush(j%3?'#ff785890':'#7e2863cf',a,-70+2*cos(j),a+5,-68+2*sin(j),.84);
 }
 if(reflection){
   for(let i=0;i<48;i++){
     const u=sin(i*2.27)*21,j=-3-i*2.04+sin(i*5.2+t)*2.1;
     const c=i%4===0?'#84c2e0a1':i%4===1?'#cadfeba3':i%4===2?'#a582c591':'#fcdeb383';
     brush(c,u-11,j,u+18,j+.6,.86+.53*cos(t*1.4+i*3.1));
     if(i%4===0)brush('#808abd77',u-22,j+1,u+18,j+1,1.67);
   }
 }
 g.restore();
}

function reeds(g,x,y,size,blocked,t){
 g.save();g.translate(x,y);g.scale(size/80,size/80);
 for(let j=0;j<23;j++){
   const u=sin(j*3.01)*9,end=-34+17*sin(j*2.22),dx=u*2.4+1.45*sin(t+.72*j);
   mark(g,green[1+j%5],u,1,dx,end,1.7,-1.25);
   if(j%3===0)mark(g,blocked?'#ffe174':'#bb84b6',dx,end+2,dx+u*.36,end-7,1.83);
 }
 for(let i=0;i<10;i++){
   const a=sin(i*3.6),b=cos(i*3.8);
   mark(g,green[1+i%5],-24*a,5*b,22*a,3*b,2);
 }
 g.restore();
}

// A bead hanging beneath the middle plank. The two pale washes on a
// drop are picked up by the circular wake as soon as it touches the pond.
function bead(g,x,y,r){
 halo(g,x,y,r*3.1,false,.86);
 mark(g,'#38418abb',x,y+r*.3,x,y-2.6*r,1.06*r);
 oval(g,'#374089d7',x,y+r*.09,1.11*r,1.27*r,.12);
 oval(g,'#b3d5ec',x,y,r,1.19*r,.12);
 oval(g,'#7087be',x-.09*r,y-.16*r,.84*r,.91*r,-.12);
 oval(g,'#ffe59c',x+.19*r,y+.45*r,.64*r,.43*r,-.5);
 oval(g,'#ffffe9',x-.39*r,y-.48*r,.26*r,.51*r,.33);
 mark(g,'#fff8d5',x-r*.41,y+r*.72,x+r*.45,y+r*.52,r*.19);
}
function rippling(g,x,y,width,t,alpha){
 g.save();g.globalAlpha*=alpha;
 for(let j=0;j<3;j++){
   const k=unit(t*.62-.15*j),r=width*k;
   if(k<=0||k>=1)continue;
   g.save();g.globalAlpha*=1-k*k;
   for(let i=0;i<32;i++){
     if((i+j)%7===0)continue;
     const a=i*TAU/32+.28*k+.27*j,b=a+.108+.073*cos(i*7.92);
     const z=.24*r;
     const u=x+r*cos(a),v=y+z*sin(a),m=x+r*cos(b),n=y+z*sin(b);
     const s=1.35+1.63*sin(k*PI);
     mark(g,'#454e92bc',u,v+s,m,n+s,s);
     mark(g,i%3?'#fff9bfd1':'#d2f3ffda',u,v,m,n,s*.91);
   }
   g.restore();
 }
 g.restore();
}

// A stand of reeds casts its own broken shadow using the garden's sun.
// Its far tips can catch a reflection by the ankles. Once
// tangled, the fibres only release when the light falls nearly vertically.
function shadow(g,srcX,srcY,endX,endY,r,t,sun,held,release,dx,dz){
 const reach=endX-srcX;
 const tipX=srcX+reach*dx/castVector[3][0],tipY=srcY+(endY-srcY)*dz/castVector[3][1];
 const colours=['#302f73b3','#42357893','#47457cae','#302351ad'];
 for(let i=0;i<26;i++){
   const f=.55+.45*cos(i*2.39)**2;
   let px=srcX+sin(i*3.01)*r*.38,py=srcY+i%3;
   const a=srcX+f*(tipX-srcX),b=srcY+f*(tipY-srcY)+r*.5*sin(i*.665);
   for(let k=1;k<=5;k++){
     const u=k*.2;
     const q=srcX+(a-srcX)*u+r*(.11*sin(k*3.2+i*.55+t*1.6)+.21*cos(i*.14));
     const w=srcY+(b-srcY)*u+r*.07*sin(t*1.6+6*u+i);
     mark(g,colours[sun],px,py,q,w,r*(.129-.074*u),i%2?.85:-.85);
     if(k===5&&i%3===0)mark(g,sun===3?'#ff9b69e6':'#8c8fbb94',px,py,q,w,r*.094);
     if(i%5===0&&sun===3)mark(g,'#ffb067ad',px,py-2,q,w-2,r*.051);
     px=q;py=w;
   }
 }
 const knot=held?1:unit(1-release*1.7);
 if(knot>0){
   g.save();g.globalAlpha*=knot;
   for(let j=0;j<7;j++){
     let x=srcX,y=srcY;
     for(let i=1;i<10;i++){
       const q=i/9*knot;
       const wave=sin(j*.8+t*1.6+7*q);
       const u=srcX+reach*q,v=srcY+(endY-srcY)*q+r*.45*wave*sin(q*PI);
       mark(g,j===3?'#fff5b4':j%2?'#f9b251db':'#9a567a',x,y,u,v,r*(.055+.027*wave));x=u;y=v;
     }
   }
   g.restore();
 }
}

const opening='Down there somebody is wearing my scarf.';
const reply='I can hear two pairs of steps.';
const directions={KeyD:1,ArrowRight:1,KeyA:-1,ArrowLeft:-1};
const reed=-.4;
const rose=[-.6,.4],lily=[.6,.2];
const snap=(x,k)=>abs(x-rose[k])<.174?rose[k]:abs(x)>.84?Math.sign(x):abs(x)<.14?0:x;
const spring=.57;

// First break the ordinary mirror with a drop. The second reflection moves
// against the visitor. The gap between their paths changes only while the
// reeds hold one of them. There is no timer, and walking back always works.
export function pontJeu(ctx){
 const point=new Vector3();
 let k,x,wet,aim,step,leg,echoStep,echoLeg,facing,echoFacing;
 let hold,arrival,rest,shift,end,drag,dew,tangle,release,caught,ready;
 let shadowX,shadowZ,drift;
 function init(resume=false){
   k=resume?1:0;
   x=aim=resume?rose[0]:0;wet=resume?lily[0]:0;
   step=leg=echoStep=echoLeg=hold=arrival=rest=shift=dew=tangle=0;
   facing=resume?1:-1;echoFacing=-1;end=drag=caught=ready=false;release=5;
   [shadowX,shadowZ]=castVector[ctx.light];drift=0;
   ctx.progress(resume?reply:opening);
 }
 init(ctx.draft?.phase===1);
 function metrics(){
   const {cam,w,h}=ctx;
   point.set(1,bridgeHeight(0),-6).project(cam);
   const ppu=abs(point.x*w/2),range=min(7.7,.366*w/ppu);
   return {ppu,range,half:range*ppu};
 }
 function target(px){
   const f=(px-ctx.w*.5)/metrics().half;
   aim=snap(clamp(f,-1,1),k);
 }
 function key(code){
   if(end||shift>0)return;
   if(directions[code]){
     aim=clamp(Math.round(5*aim+directions[code])/5,-1,1);hold=.17;
   }
   if(code==='Space'||code==='Enter')aim=!k&&!dew?0:rose[k];
 }
 // Only the explicit help key reveals the mechanics. No auto-hints on
 // failed attempts: changing exposure and watching is part of the study.
 function hint(level=1){
   if(!k&&!dew)return level>=3?'Choose dawn mist. Walk to the middle and then to the left rose.':
     level===2?'At dawn something bright hangs under the middle of the bridge.':
     'What could break a perfect reflection?';
   if(!k)return level>=3?'Go to the left rose. The reflection finds its own flower.':
     level===2?'What happens if you walk the opposite way?':
     'Which flower is your reflection looking for?';
   if(caught){
     if(ready)return level>=3?'Choose midday light. Then turn back to the rose on the bridge.':
       level===2?'At which hour does almost all the shadow disappear?':
       'How do you make the reeds let go?';
     return level>=3?'Go far right. Choose midday light. Walk back to the rose.':
       level===2?'Is the distance enough if you walk past the rose to the right?':
       'How far can you walk while the reflection waits?';
   }
   if(ready)return level>=3?'Go back to the rose on the bridge.':
     level===2?'Try walking to the rose from the right side.':
     'Now you both have equally far to your flower.';
   return level>=3?'Choose evening glow and go far right, past the rose.':
     level===2?'Follow the shadow of the reeds when the sun is low in the west.':
     'What can stop one of you without stopping the other?';
 }
 function advance(dt,range){
   if(shift>0){
     shift+=dt;
     if(shift>(ctx.reduced?.46:1.26)){
       if(k===1){
         end=true;ctx.finish({trace:Math.round(100*x*range)/100});return;
       }
       init(true);
     }
     return;
   }
   hold-=dt;
   const keys=ctx.keys;
   if(!drag&&hold<=0&&keys){
     const dir=+(keys.has('ArrowRight')||keys.has('KeyD'))- +(keys.has('ArrowLeft')||keys.has('KeyA'));
     if(dir)aim=clamp(x+dir*1.6*dt,-1,1);
   }
   // Catch an aligned crossing even if a held key or a broad swipe
   // would have carried the traveller beyond the flower.
   if(!k&&dew&&x>=rose[k]&&aim<rose[k])aim=rose[k];
   if(k&&ready&&x>=rose[k]&&aim<rose[k]&&(!caught||ctx.light===2))aim=rose[k];
   const dx=clamp(aim-x,-dt*1.5,dt*1.5),before=wet,from=x;
   x+=dx;
   if(abs(dx)>.0001)facing=Math.sign(dx);
   if(!k){
     if(!dew&&ctx.light===1&&min(from,x)<=.087&&max(from,x)>=-.087)dew=.001;
     if(dew){
       if(dew<spring&&dew+dt>=spring)ctx.tone(5);
       dew+=dt;
     }
     if(dew<spring){
       wet=x;echoFacing=facing;
     }else{
       // The ripple allows an independent step. Pursuit sends the
       // visitor in the water further away rather than solving the pair.
       const lead=x>.12?min(1,x+.42):.6;
       wet+=clamp(lead-wet,-dt*1.75,dt*1.75);
     }
   }else{
     release+=dt;
     // Keep the sun's travel visible when a change of exposure sweeps
     // the shadow across the feet of an already stationary reflection.
     const [a,b]=castVector[ctx.light],s=ctx.reduced?1:1-Math.exp(-7*dt);
     shadowX+=(a-shadowX)*s;shadowZ+=(b-shadowZ)*s;drift*=1-s;
     if(caught&&ctx.light===2){
       caught=false;release=0;ctx.tone(6);
     }
     if(!caught){
       wet=clamp(wet-dx,-1,1);
       if(ctx.light===3&&wet<=reed+.001){
         drift=ctx.reduced?0:wet-reed;
         caught=true;tangle=0;release=5;ctx.tone(2);
       }
     }
     if(caught){
       tangle+=dt;
       wet=reed;
     }
     const aligned=abs(wet+x-rose[1]-lily[1])<.11;
     if(aligned&&!ready)ctx.tone(9);
     ready=aligned;
   }
   const dw=wet-before;
   if(abs(dw)>.0001)echoFacing=Math.sign(dw);
   step+=14.8*abs(dx);echoStep+=14.8*abs(dw);
   leg+=((abs(dx)>.0001?1:0)-leg)*min(1,dt*15);
   echoLeg+=((abs(dw)>.0001?1:0)-echoLeg)*min(1,dt*15);
   rest=abs(x-aim)<.001?rest+dt:0;
   const together=abs(x-rose[k])<.109&&abs(wet-lily[k])<.12;
   arrival=together&&rest>0?arrival+dt:0;
   if(arrival>.18){
     shift=.001;x=aim=rose[k];wet=lily[k];facing=k?-1:1;echoFacing=-facing;
     if(!k&&ctx.draft)ctx.draft.phase=1;
     leg=echoLeg=0;ctx.tone(k?12:7);
     ctx.progress(k?'Two flowers. Two wills.':'The reflection stops and looks at you.');
   }
 }
 function draw(){
   if(end&&(!ctx.won||ctx.after>1.62))return;
   const {w,h,g,cam,reduced,light}=ctx;
   const {range,ppu,half}=metrics();
   const dt=clamp(ctx.dt||0,0,.16);
   if(!end)advance(dt,range);
   const time=reduced?0:ctx.t;
   const size=min(2.12*ppu,w*.256),r=clamp(size*.255,11,38);
   const loc=(u,mirror=false,z=-6,off=0)=>{
     const x=u*range;
     point.set(x,(mirror?-1:1)*(bridgeHeight(x)+off),z).project(cam);
     return [(1+point.x)*w*.5,(1-point.y)*h*.5];
   };
   const [px,py]=loc(x),[qx,qy]=loc(wet+drift,true);
   const [ax,ay]=loc(rose[k]),[bx,by]=loc(lily[k],true);
   const [rx,ry]=loc(reed,true);
   const nearA=unit(1-abs(x-rose[k])*4.7),nearB=unit(1-abs(wet-lily[k])*4.7);
   const flowerY=ay+r*.52,leafY=by-r*.48;
   g.save();
   if(end)g.globalAlpha*=unit(1-(ctx.after||0)*.62);
   // Dew only gathers on a cold plank. Its spreading rings pass
   // through the visitor below without disturbing the upper figure.
   if(!k){
     const [u,v]=loc(0),start=v+r*1.32,waterline=h*.52;
     if(light===1||dew>0){
       if(dew<spring){
         const q=unit((dew-.11)/(spring-.11));
         for(let j=-4;j<=4;j++){
           const p=u+j*r*.46,y=start-r*.22*abs(j);
           mark(g,'#fff1c9a8',p-4,y-5,p+5,y-6,1.18);
           if(j!==0)bead(g,p,y-1,r*(.06+.045*cos(3*j+time*2)));
         }
         const py=start+(waterline-start)*q*q;
         if(q>.31&&!reduced)mark(g,'#cef4fcbe',u,py,u,py-r*1.37,1.13);
         bead(g,u,py,r*(.38+.042*cos(time*2.8)));
       }else if(!reduced)rippling(g,u,waterline,half,dew-spring,1);
     }
   }else{
     const [sx,sy]=loc(-.83,true);
     const rootY=sy+size*.51;
     shadow(g,sx,rootY,rx,ry+size*.17,r,time,light,caught,reduced?5:release,shadowX,shadowZ);
     reeds(g,sx,rootY,size,caught,time);
     if(!reduced&&release<2.1)rippling(g,rx,ry+size*.19,size,release,.87);
     if(!reduced&&caught)rippling(g,rx,ry+size*.16,size*.71,tangle%2,.67);
     // Warm pigment becomes continuous at the far end of the rail
     // when the two remaining walks are of equal length.
     if(caught){
       const [p,q]=loc(1);
       const strength=unit((x-.4)/.6);
       halo(g,p,q,r*1.7,true,.23+.61*strength);
       for(let i=0;i<16;i++){
         const [a,b]=loc(.98-.004*i);
         mark(g,i%3?'#fff6b8bf':'#f9c777d1',a-4,b+3*sin(i),a+5,b+3*cos(i),.7+strength);
       }
     }
     if(ready){
       halo(g,bx,leafY,r*2.8,true,.37);
       halo(g,ax,flowerY,r*2.8,true,.37);
     }
   }
   breath(g,bx,leafY+r*.43,r*2.07,time,true);
   halo(g,px,py-size*.58,size*.77,false,.33);
   oval(g,'#30416c96',px,py,size*.22,size*.045);
   walkingFigure(g,px,py,size,facing,step,leg,time,false,shift?1:0,light);
   // Repaint just the short section of the foreground handrails which
   // overlaps the visitor. The hanging blossom stays in front of this rail.
   for(const height of [.315,.945]){
     const u=(px-w/2)/half*(1-1.17/14.52);
     const span=.218*size/half;
     const [a,b]=loc(u-span,false,-4.83,height),[c,d]=loc(u+span,false,-4.83,height);
     mark(g,'#2d4d69c0',a,b,c,d,size*.038);
     mark(g,light===3?'#996686c2':'#64a299ea',a,b-size*.014,c,d-size*.014,size*.031);
     mark(g,light===3?'#ffb291':'#c6da9a',a,b-size*.032,c,d-size*.032,size*.009);
     for(let i=0;i<15;i++){
       const f=(i+.13*cos(i))/16;
       const u=a+(c-a)*f,v=b+(d-b)*f+.015*size*sin(2.23*i);
       mark(g,i%2?'#79b8acd0':'#48519cab',u,v,u+.044*size,v-.006*size,size*.008);
     }
   }
   halo(g,qx,qy+size*.42,size*.71,false,.64);
   walkingFigure(g,qx,qy,size*.93,echoFacing,echoStep,echoLeg,time,true,shift?1:0,light);
   if(caught){
     // The last stalks curl around the feet rather than behind the figure.
     for(let j=0;j<5;j++){
       const x=qx+r*.49*sin(j*2.8+time*.64),y=qy+size*(.14+.047*j);
       mark(g,j%2?'#fac174dc':'#652557c2',qx-r*.83,y+r*.16,x+r*.23,y,r*.084,1.63);
     }
   }
   breath(g,qx,qy+size*.79,size*.52,time+.54,false);
   for(let i=0;i<3;i++){
     const y=qy+size*(.35+.37*i+.04*sin(time*1.9+i));
     for(let j=0;j<10;j++){
       const u=qx+size*.42*cos(j*1.21+time*.4);
       mark(g,j%2?'#deeefb9f':'#a0d4deac',u,y+j*.78,u+.17*size,y+j*.78,.7+.3*sin(j));
     }
   }
   blossom(g,ax,flowerY,r,time,false,nearA);
   blossom(g,bx,leafY,r,time,true,nearB);
   if(shift>0&&!end&&!reduced){
     // Traces pass between the two blossoms as wet paint, then fall apart.
     const q=unit(shift/1.26);
     g.globalAlpha*=sin(q*PI);
     for(let i=0;i<82;i++){
       const u=i/81,a=ax+(bx-ax)*u+sin(u*TAU)*r*1.84+sin(i*4.25)*r*q;
       const b=flowerY+(leafY-flowerY)*u+cos(i*9.34)*r*q;
       const distance=abs(u-.5);
       if(1-2*distance>q*2.25)continue;
       mark(g,i%3?'#fff8b6':'#ffb879',a,b,a+r*.3,b+r*.1,r*.057);
     }
   }
   g.restore();
 }
 return {
   draw,key,hint,
   down(px){if(!shift&&!end){drag=true;target(px)}},
   move(px){if(drag&&!shift&&!end)target(px)},
   up(px){if(drag&&!shift&&!end&&Number.isFinite(px))target(px);drag=false},
   cancel(){drag=false;aim=x},
   reset(){if(ctx.draft)delete ctx.draft.phase;init()}
 };
}
