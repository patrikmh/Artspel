// The same paper coordinates are used for the painted scene and the ink.
// A narrow canvas changes the displayed width of a stroke, never its load.
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
export function framing(w,h,head,rack){
 const gap=h<=510?6:14,side=rack.left>w*.55&&rack.width<w*.44;
 const left=side?Math.max(14,w-rack.left-rack.width):12;
 const right=side?rack.left-16:w-left;
 // With the words in the same column as the paints, the canvas gets the
 // whole height of a phone held sideways.
 const beside=side&&head.left>=rack.left-60;
 const top=beside?10:head.bottom+gap,bottom=beside?h-10:side?h-Math.max(13,head.top||0):rack.top-gap;
 const width=Math.max(50,Math.min(1080,right-left,(bottom-top)*5/3));
 const height=width*.6;
 return {width,height,left:left+(right-left-width)/2,top:top+(bottom-top-height)/2}
}

// Select by distance to ink, including the varying thickness of a stroke.
// If several ribbons overlap, the most recent one wins at the crossing.
export function touched(lines,[x,y],touch,box,scale){
 let nearest=touch?14:7,index=-1;
 for(let i=lines.length-1;i>=0;i--){
  const line=lines[i];
  for(let j=1;j<line.length;j++){
   const a=line[j-1],b=line[j],dx=(b[0]-a[0])*box.width,dy=(b[1]-a[1])*box.height;
   const u=(x-a[0])*box.width,v=(y-a[1])*box.height,t=clamp((u*dx+v*dy)/(dx*dx+dy*dy||1),0,1);
   const gap=Math.max(0,Math.hypot(u-dx*t,v-dy*t)-.5*scale*(a[2]+t*(b[2]-a[2])));
   if(!gap)return i;
   if(gap<nearest){nearest=gap;index=i}
  }
 }
 return index
}

export function selection(layer,box,line,scale){
 layer.hidden=!line;
 if(!line)return;
 const d=Math.min(2,devicePixelRatio);
 const g=layer.getContext('2d');
 layer.width=Math.round(box.width*d);layer.height=Math.round(box.height*d);
 for(const [k,v] of Object.entries(box))layer.style[k]=v+'px';
 g.setTransform(d,0,0,d,0,0);
 g.lineCap='round';g.lineJoin='round';
 // Cut the centre out so the original ridges remain fully visible.
 for(const [extra,color,mode] of [[9,'#061222ce','source-over'],[6,'#ffe19f','source-over'],[1,'#000','destination-out']]){
  g.strokeStyle=color;g.globalCompositeOperation=mode;
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i];
   g.beginPath();g.moveTo(a[0]*box.width,a[1]*box.height);g.lineTo(b[0]*box.width,b[1]*box.height);
   g.lineWidth=(a[2]+b[2])*.5*scale+extra;g.stroke()
  }
 }
 g.globalCompositeOperation='source-over'
}

// A small moving detail view lives in the margin. It must not cover the
// subject, a control or the next point the painter needs to reach.
export function glassPosition(box,w,h,top,bottom){
 const above=box.top-top,below=bottom-(box.top+box.height);
 const west=box.left,east=w-box.left-box.width;
 const size=Math.min(108,Math.floor(Math.max(above,below)-16));
 if(size>=68&&bottom<=h)return {size,top:above>=below?box.top-size-8:box.top+box.height+8};
 if(west>=90&&east>=90){
  const diameter=Math.min(west-20,98);
  return {size:diameter,top:box.top+box.height/2-diameter/2,left:(west-diameter)/2}
 }
 return null
}
export function magnify(lens,position,box,point,sources){
 if(!position){lens.hidden=true;return}
 const {size,top,left}=position;
 const [x,y]=point;
 const targetX=left??clamp(box.left+x*box.width-size/2,box.left,box.left+box.width-size);
 if(lens.hidden||lens.width!==size*2){
  lens.width=lens.height=size*2;
  Object.assign(lens.style,{width:size+'px',height:size+'px',top:top+'px'});
  lens.hidden=false
 }
 lens.style.left=targetX+'px';
 const g=lens.getContext('2d'),radius=size/4.4;
 g.fillStyle='#06132a';g.fillRect(0,0,lens.width,lens.height);
 for(const c of sources){
  if(c.hidden)continue;
  const rx=radius*c.width/box.width,ry=radius*c.height/box.height;
  g.drawImage(c,x*c.width-rx,y*c.height-ry,rx*2,ry*2,0,0,size*2,size*2)
 }
 for(const [width,col] of [[5,'#0b172bba'],[2,'#fff7dd']]){
  g.lineWidth=width;g.strokeStyle=col;g.beginPath();g.arc(size,size,11,0,Math.PI*2);g.stroke()
 }
}
