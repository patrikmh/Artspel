// CSS pixels, CSS pixels/ms. Missing pressure means an ordinary mouse or
// fingertip. A light pen touch can still draw a fine line at low speed.
export function brushWidth(tool,velocity,pressure,previousWidth){
 const load=pressure==null?1:.42+1.08*Math.min(1,Math.max(0,pressure));
 const size=(3.8+15.2/(1+Math.max(0,velocity)*1.12))*load*[1,1.52,1.86][tool];
 const width=previousWidth>0?previousWidth*.58+size*.42:size;
 return Math.round(Math.max(2.5,Math.min(46,width))*4)/4
}

// Each entry is one tuft: lateral position, width, tint, coverage. The
// warmer edges catch moonlight; more widely spaced hairs trail dry pigment.
const dark='#211636',light='#fffadc';
const tufts=[
 [-.49,.045,dark,.58],[-.405,.095,light,.61],[-.327,.049,dark,.32],
 [-.22,.13,light,.24],[-.105,.036,dark,.44],[.02,.054,light,.46],
 [.155,.11,dark,.21],[.23,.038,light,.50],[.35,.072,dark,.38],
 [.42,.037,light,.41],[.525,.052,null,.78]
];

export function drawLine(ctx,a,b,w,h,width,colour,tool){
 const x=a[0]*w,y=a[1]*h,dx=b[0]*w-x,dy=b[1]*h-y,len=Math.hypot(dx,dy);
 if(!len)return;
 const start=a[2]||width;
 // Work along the stroke. All texture is derived from the endpoints, so
 // replay, undo and restoration don't shuffle the bristles.
 ctx.save();
 ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
 function streak(from,to,weight,tint,alpha,reach=0){
  ctx.strokeStyle=tint;ctx.globalAlpha=alpha;ctx.lineWidth=weight;
  ctx.beginPath();ctx.moveTo(-reach*start,from*start);ctx.lineTo(len+reach*width,to*width);ctx.stroke()
 }
 ctx.lineCap='round';
 if(tool===2){
  // Deposit a translucent glaze at equal distances, even when the OS
  // delivered the gesture as a few long segments. A short move carries
  // proportionally less pigment, so slow strokes don't turn opaque.
  const wash=ctx.createRadialGradient(0,-.08,0,0,0,.62);
  wash.addColorStop(0,colour+'99');wash.addColorStop(.42,colour+'70');
  wash.addColorStop(.82,colour+'26');wash.addColorStop(1,colour+'00');
  const steps=Math.min(128,Math.ceil(len/Math.max(2,.12*(start+width))));
  ctx.fillStyle=wash;
  for(let i=0;i<steps;i++){
   const k=(i+.5)/steps,size=start+(width-start)*k;
   ctx.save();ctx.translate(len*k,0);ctx.scale(size,size);
   ctx.globalAlpha=Math.min(1,len/steps/size*3.35);
   ctx.fillRect(-.63,-.63,1.26,1.26);ctx.restore()
  }
 }else if(tool===1){
  // The straight edge of a loaded knife leaves an oblique cut at both
  // ends, a wide unbroken plane and a narrow bead along the upper lip.
  function blade(low,high,tint,alpha){
   ctx.fillStyle=tint;ctx.globalAlpha=alpha;ctx.beginPath();
   ctx.moveTo(-start*(.14+.52*low),start*low);
   ctx.lineTo(len+width*(.14-.52*low),width*low);
   ctx.lineTo(len+width*(.14-.52*high),width*high);
   ctx.lineTo(-start*(.14+.52*high),start*high);
   ctx.closePath();ctx.fill()
  }
  blade(-.51,.53,colour,1);blade(.46,.53,dark,.52);
  blade(-.51,-.445,light,.79);blade(-.417,-.36,dark,.32);
  blade(-.34,.04,light,.19);blade(.16,.45,dark,.15);
  blade(.38,.407,light,.53)
 }else{
  const size=(start+width)*.5;
  ctx.lineCap='butt';streak(0,0,size*.88,colour,1);ctx.lineCap='round';
  // Pressure and direction vary slowly across neighbouring hairs. Keep
  // shadows attached to the ridge when the stroke turns.
  const u=x*.057+y*.113,v=u+dx*.057+dy*.113;
  for(let i=0;i<tufts.length;i++){
   const [shift,thickness,tint,alpha]=tufts[i];
   const offset=.026+i*.0011,phase=i*2.7;
   const variation=.67+.33*Math.cos(v*.83+phase);
   const l=shift+offset*Math.sin(u+phase),r=shift+offset*Math.sin(v+phase);
   const reach=.09+.19*variation-.22*shift*shift;
   streak(l,r,Math.max(1.15,size*(.093+thickness)*variation),colour,.97,reach);
   streak(l,r,Math.max(.65,size*thickness*1.28*variation),tint||colour,alpha*variation,reach)
  }
 }
 ctx.restore()
}
