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
 [.42,.037,light,.41],[.506,.052,null,.78]
].map(([shift,thickness,tint,alpha],i)=>{
 const phase=i*2.7;
 return {shift,thickness,tint,alpha,phase,offset:.026+i*.0011,
  reach:(.28+.122*Math.sin(phase))*(1-2.75*shift*shift)}
});

export function drawLine(ctx,a,b,w,h,width,colour,tool,prev){
 const x=a[0]*w,y=a[1]*h,dx=b[0]*w-x,dy=b[1]*h-y,len=Math.hypot(dx,dy);
 if(!len)return;
 const start=a[2]||width;
 // Work along the stroke. All texture is derived from the endpoints, so
 // replay, undo and restoration don't shuffle the bristles.
 ctx.save();
 ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx));
 // Rotate the preceding cross-section into this segment's frame. Keeping
 // its oblique edge avoids a sawtooth along the knife on bends. Start a
 // fresh impression on sharp reversals rather than twisting a ribbon.
 let join=false,c=1,s=0;
 if(prev&&tool!==2){
  const u=x-prev[0]*w,v=y-prev[1]*h,d=len*Math.hypot(u,v);
  if(d&&dx*u+dy*v>d*.48){join=true;c=(dx*u+dy*v)/d;s=(dx*v-dy*u)/d}
 }
 const overlap=join?Math.min(.85,len*.52,start*.1):0;
 function begin(u,v){
  ctx.moveTo(start*(u*c-v*s)-overlap,start*(v*c+u*s))
 }
 if(tool===2){
  // The pad pushes a little more glaze towards one edge. Deposit it at
  // intervals small enough for the narrower end of a pressure change.
  const wash=ctx.createRadialGradient(0,-.09,0,0,0,.62);
  wash.addColorStop(0,colour+'99');wash.addColorStop(.39,colour+'74');
  wash.addColorStop(.64,colour+'3c');wash.addColorStop(.75,colour+'39');
  wash.addColorStop(.89,colour+'0f');wash.addColorStop(1,colour+'00');
  const steps=Math.min(384,Math.ceil(len/Math.max(1.25,.16*Math.min(start,width))));
  ctx.fillStyle=wash;
  for(let i=0;i<steps;i++){
   const k=(i+.5)/steps,size=start+(width-start)*k;
   ctx.save();ctx.translate(len*k,0);ctx.scale(size,size);
   // Equal distances should transmit equal amounts of light even if a
   // coalesced pen event splits one dab into several smaller ones.
   ctx.globalAlpha=Math.min(1,-Math.expm1(-2.51*len/steps/size)/.6);
   ctx.fillRect(-.63,-.63,1.26,1.26);ctx.restore()
  }
 }else if(tool===1){
  // The straight edge of a loaded knife leaves an oblique cut at both
  // ends, a wide unbroken plane and a narrow bead along the upper lip.
  function blade(low,high,tint,alpha){
   const cut=join ? .14 : -.14;
   ctx.fillStyle=tint;ctx.globalAlpha=alpha;ctx.beginPath();
   begin(cut-.52*low,low);
   ctx.lineTo(len+width*(.14-.52*low),width*low);
   ctx.lineTo(len+width*(.14-.52*high),width*high);
   const u=cut-.52*high;
   ctx.lineTo(start*(u*c-high*s)-overlap,start*(high*c+u*s));
   ctx.closePath();ctx.fill()
  }
  blade(-.51,.53,colour,1);blade(.46,.53,dark,.52);
  blade(-.51,-.445,light,.79);blade(-.417,-.36,dark,.32);
  blade(-.34,.04,light,.19);blade(.16,.45,dark,.15);
  blade(.38,.407,light,.53)
 }else{
  const size=(start+width)*.5,cap=start*(join ? .54 : -.54);
  // A rounded belly under the separate bristles keeps the paint joined
  // through short dabs, tight turns and changes in pressure.
  ctx.beginPath();begin(0,-.465);ctx.lineTo(len,-.465*width);
  ctx.quadraticCurveTo(len+.54*width,0,len,.465*width);
  ctx.lineTo(-.465*start*s-overlap,.465*start*c);
  ctx.quadraticCurveTo(cap*c-overlap,cap*s,.465*start*s-overlap,-.465*start*c);
  ctx.fillStyle=colour;ctx.globalAlpha=1;ctx.fill();
  // Use paper coordinates so the ridges stay in the same places when
  // a painting is resized or shown as a miniature in the sketchbook.
  const u=a[0]*57+a[1]*68,v=b[0]*57+b[1]*68;
  for(const {shift,thickness,tint,alpha,phase,offset,reach} of tufts){
   const variation=.67+.33*Math.cos((u+v)*.415+phase);
   const l=shift+offset*Math.sin(u+phase),r=shift+offset*Math.sin(v+phase);
   ctx.beginPath();begin(join?reach:-reach,l);
   ctx.lineTo(len+reach*width,r*width);
   // Square pigment edges preserve the previous ridge on tiny moves.
   // Only the narrower highlight has a rounded tip.
   ctx.lineCap='butt';ctx.strokeStyle=colour;ctx.globalAlpha=.99;
   ctx.lineWidth=Math.max(.56,size*(.093+thickness)*variation);ctx.stroke();
   ctx.lineCap='round';ctx.strokeStyle=tint||colour;ctx.globalAlpha=alpha*variation;
   ctx.lineWidth=Math.max(.32,size*thickness*1.28*variation);ctx.stroke()
  }
 }
 ctx.restore()
}
