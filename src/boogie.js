import * as T from 'three';
import {BOOGIE_BPM} from './boogieAudio.js';

// The city is a score. Avenues and buildings follow the proportions in the
// painting, including the long, deliberately unoccupied stretches of canvas.
export function makeBoogie(scene,art){
  const TAU=2*Math.PI;
  let seed=391281;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(random()*a.length)];
  const yellow=0xf5d016,red=0xb13425,blue=0x304b99,ash=0xdedddb,white=0xfbf9f5;
  const paper=document.createElement('canvas');paper.width=paper.height=512;
  const c=paper.getContext('2d');c.fillStyle='#fffeff';c.fillRect(0,0,512,512);
  // Carry actual oil-and-canvas grain from a quiet part of the picture into
  // the moving shapes. Reflected tiles avoid a conspicuous repeat edge.
  if(art?.image?.width>1000){
    c.globalAlpha=.72;
    for(let i of [-1,1])for(let j of [-1,1]){
      c.setTransform(i,0,0,j,256,256);
      c.drawImage(art.image,288,211,256,172,0,0,256,256)
    }
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  }
  for(let i=0;i<23000;i++){
    c.fillStyle=i%2?'#4b40300f':'#ffffff41';
    c.fillRect(random()*512,random()*512,random()*1.8,random()*6)
  }
  // Wide strokes in the priming layer run across several adjacent
  // rectangles. Avoid using the music generator for this paint.
  for(let i=0;i<1480;i++){
    const x=(i*89.41)%512,z=(i*173.37)%512;
    const w=2+(i*31)%12,l=9+(i*37)%77;
    c.fillStyle=['#a26a3006','#54649c05','#827c6a07','#f7f3db21'][i%4];
    c.fillRect(x,z,i%5?w:l,i%5?l:w);
    c.fillStyle='#755b4204';c.fillRect(x,z,.67,l*.74);
  }
  const canvas=new T.CanvasTexture(paper);canvas.colorSpace=T.SRGBColorSpace;
  canvas.wrapS=canvas.wrapT=T.RepeatWrapping;
  const stock=new T.MeshBasicMaterial({map:canvas,vertexColors:true,side:T.DoubleSide,fog:false});
  // Partition both the ink and the moving notes. Only sectors touching the
  // camera need drawing (also true for the software renderer, which has no
  // frustum culling). The static ink needs no uploads before the coda.
  const chunks=new Map(),colours=new Map(),size=12;
  function batch(x,z,moving=false){
    const paper=x===undefined;
    const i=Math.floor((x??0)/size),j=Math.floor((z??0)/size),id=paper?'paper':i+','+j+','+moving;
    if(!chunks.has(id)){
      chunks.set(id,{x:(i+.5)*size,z:(j+.5)*size,paper,moving,notes:[],pos:[],rgb:[],uv:[],indices:[]});
    }
    return chunks.get(id)
  }
  // A change of load between two painted notes. A continuous
  // position field prevents a seam inside a subdivided long street.
  function tintAt(rgb,x,z,ink){
    const load=.987+.024*Math.sin(2.4*x+.23*z)+.021*Math.cos(3.9*z-.37*x);
    const cool=.024*Math.sin(z*.73+x*.12);
    rgb.push(ink.r*(load-cool),ink.g*load,ink.b*(load+cool));
  }
  function quad(chunk,x,z,w,d,y,col){
    const {pos,rgb,uv,indices}=chunk,i=pos.length/3;
    if(!colours.has(col))colours.set(col,new T.Color(col));
    const ink=colours.get(col);
    pos.push(x,y,z, x+w,y,z, x+w,y,z+d, x,y,z+d);
    for(let k=i*3;k<pos.length;k+=3){
      uv.push(pos[k]*.097,pos[k+2]*.097);tintAt(rgb,pos[k],pos[k+2],ink)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3);
    return i
  }
  function panel(x,z,w,d,col,y=-.05){
    // Subdivision lets the long edges participate in the final improvisation.
    const nx=Math.ceil(w/1.35),nz=Math.ceil(d/1.35);
    const chunk=batch(x+w*.5,z+d*.5);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      quad(chunk,x+i*w/nx,z+j*d/nz,w/nx,d/nz,y,col)
    }
  }
  quad(batch(),-180,-100,360,200,-.08,0xfffefa);
  // Keep the original measured blocks at the entrance. The tall right-hand
  // block shifts towards the adjoining avenue to open a space for the keys.
  const rooms=[
    [173,43,54,136,red],[173,102,54,29,ash],[294,45,85,129,ash],[294,45,85,103,red],[314,81,44,40,white],
    [1026,115,68,41,blue],[90,224,53,60,blue],[153,303,103,76,yellow],[186,325,38,31,ash],
    [876,204,77,192,blue],[876,265,77,92,red],[893,296,43,41,yellow],[1000,233,73,68,red],
    [179,421,54,73,yellow],[191,444,29,29,ash],[461,420,79,222,yellow],[461,540,79,60,ash],
    [154,561,102,78,red],[325,517,77,122,yellow],[325,541,77,98,blue],[339,568,48,41,yellow],
    [739,513,28,128,yellow],[739,564,28,27,ash],[793,513,99,199,red],[814,551,61,51,white],
    [793,663,99,49,ash],[793,663,99,19,red],[977,550,117,59,yellow],[1025,550,27,59,red],
    [91,760,51,66,blue],[979,757,90,178,yellow],[979,757,69,67,blue],[979,854,69,57,red],
    [153,887,102,88,yellow],[194,901,32,34,ash],[509,1078,76,62,red]
  ];
  const scale=5/256;
  rooms.forEach(([x,z,w,h,col],i)=>panel((x-625)*scale,(z-448)*scale,w*scale,h*scale,col,-.057+i*.001));

  // Compose in the same vocabulary outside the original square. A block can
  // have a recessed field and, occasionally, a smaller centre of another hue.
  function block(x,z,w,d,colour,inset,heart){
    panel(x,z,w,d,colour);
    if(inset)panel(x+w*.19,z+d*.23,w*.62,d*.54,inset,-.041);
    if(heart)panel(x+w*.35,z+d*.36,w*.3,d*.28,heart,-.033);
  }
  // The west bank. Tall, heavier columns with offset pairs and long rests.
  [
    [-47,-44,3.8,1.9,red],[-40.8,-39,1.9,6.8,blue,yellow],
    [-38.9,-39,2.1,1.9,yellow],[-34.9,-46,1.4,4.6,red,ash],
    [-29.6,-40.3,1.6,3.7,yellow],[-26.3,-43.1,3.7,3.1,blue,white],
    [-20.9,-38,3.9,1.5,red],[-15.8,-35,1.5,5.6,yellow,red],
    [-43.9,-29.4,3.1,4.1,yellow,blue],[-38.9,-31,1.7,4.4,red],
    [-32.2,-31.2,1.9,5.9,blue,ash,red],[-27.9,-27.5,3.2,2.2,yellow,ash],
    [-21,-31.2,2.9,6.2,blue,yellow],[-18.1,-28.3,1.1,3.3,red],
    [-47,-23,1.4,5.4,blue],[-39.7,-23,3.2,2.4,red,white],
    [-36.5,-25.3,1.6,8.2,blue,yellow],[-33.5,-20.7,2.4,2.4,yellow],
    [-28,-20.7,1.7,3.6,red,ash],[-26.3,-20.7,1.2,6.5,blue],
    [-22.6,-23,1.6,4.7,yellow],[-17,-23,2.4,6,red,white],
    [-43.8,-14.2,3.1,6.2,yellow,red,ash],[-40.7,-9.6,1.8,1.6,blue],
    [-33.5,-14.2,1.2,4.7,ash],[-32.3,-14.2,2.7,2.1,blue],
    [-24,-11,3,3,blue,white],[-21,-10.4,2.5,2.4,yellow],
    [-15.8,-14.2,4.3,1.6,red],[-47,-5,4.9,2.6,red,yellow],
    [-38.9,-8,2.1,5,blue,white],[-34.9,-3,1.4,7,yellow,ash],
    [-32,-5,4,1.6,red],[-28,-.75,1.7,4.75,blue,red],
    [-21,-8,2.1,3,yellow,white],[-17,-5,2.7,4.25,blue,yellow],
    [-14.3,-.75,2.85,1.85,red],
  ].forEach(parts=>block(...parts));

  // North of the entrance, interleave the voices across a common long street.
  [
    [-9.4,-46.5,2.4,4.7,red,white],[-7,-41.8,7,1.4,yellow,ash],
    [1,-39.2,2.1,4.1,blue,red],[6.7,-44.1,5,2.3,red,ash],
    [-11.4,-35.1,4.4,1.7,blue],[-4.7,-35.1,2.4,4,yellow,white],
    [.9,-30.9,2.9,2.6,red],[9.4,-35.1,4.3,4.2,yellow,blue],
    [-11.4,-26.4,2,3.4,yellow],[-9.4,-23,2.4,2.3,red],
    [-7,-20.7,2.9,3.6,blue,ash],[2.5,-26.4,4.2,3.4,blue,yellow],
    [7.6,-23,5.7,1.3,red],[-12.6,-17,1.2,7.5,yellow,ash],
    [-3.1,-14.2,3.1,2.6,red,white],[.9,-17,2,2.8,blue],
    [6.7,-14.2,1.8,6.2,yellow,red],[9.4,-11,4.3,3,blue,ash]
  ].forEach(parts=>block(...parts));

  // East: shorter attacks, syncopated rows, red horizontal reversals.
  [
    [16.3,-46.5,2.2,5.9,blue,yellow],[20,-43.5,7.3,1.7,red,ash],
    [29,-41.8,5.5,2.8,yellow,red],[39,-46.5,3,4.7,red,white],
    [42,-40.6,4,1.4,blue],[16.3,-36.8,3.7,1.7,red],
    [22.2,-39.2,1.3,4.1,yellow],[24.9,-35.1,4.1,3.3,blue,white],
    [30.4,-32,4,3.6,red,yellow],[35.8,-36.8,6.2,1.7,red],
    [42,-35.1,2.6,6.7,yellow,blue],[44.6,-32.1,3.8,2.4,red],
    [13.7,-29.8,6.3,1.4,yellow,ash],[20,-28.4,3.5,4.4,red,white],
    [24.9,-28.4,4.1,1.9,blue],[29,-28.4,1.4,1.9,yellow],
    [30.4,-28.4,1.6,1.9,red],[32.8,-28.4,1.6,1.9,red],
    [35.8,-26.5,4.6,2.5,red,ash],[42,-24,3.4,2.5,blue],
    [16.3,-21.5,4.9,1.5,blue],[21.2,-21.5,2.3,5.6,yellow,red],
    [24.9,-21.5,1.6,1.5,red],[27.3,-21.5,1.6,1.5,red],
    [29,-21.5,1.4,1.5,yellow],[30.4,-21.5,4,1.5,blue],
    [34.4,-21.5,4.6,3.6,red,yellow,white],[39,-17.9,3,2,yellow],
    [42,-15.9,6.5,1.7,red,ash],[13.7,-15.9,2.6,4.9,yellow,blue],
    [20,-14.2,3.5,1.5,red],[27,-14.2,4.6,3.2,blue,ash],
    [35.8,-11,3.2,3,red,white],[45.4,-11,1.3,6,yellow],
    [13.7,-8,5.1,3,red,ash],[20,-5,3.5,2.3,blue],
    [24.9,-8,4.1,3,yellow,white],[31,-5,4.8,1.4,red],
    [39,-3.6,6.4,2.85,blue,yellow],[16.3,-.75,3.7,1.85,yellow],
    [23.5,1.1,1.4,4.3,red],[29,-.75,3.4,4.75,red,white],
    [35.8,1.1,3.2,2.9,yellow],[42,4,3.4,1.4,red]
  ].forEach(parts=>block(...parts));

  // South: loosen the grid around a large, still, ivory studio.
  [
    [-45.6,1.1,4.9,2.9,blue,yellow],[-40.7,7.6,1.8,4.9,red,ash],
    [-34.9,7.6,6.9,1.6,blue],[-26.3,5.4,5.3,2.2,yellow,white],
    [-21,7.6,3,4.9,red,white],[-17,4,5.6,1.4,red],
    [-47,12.5,4.9,4.5,red,ash],[-42.1,17,3.2,2.2,yellow],
    [-38.9,12.5,2,6.7,blue,yellow],[-33.5,17,5.5,4.8,yellow,white],
    [-26.3,12.5,1.6,6.7,blue],[-22.6,15,2.9,2,red],
    [-15.8,12.5,4.4,4.5,yellow,blue],[-9.4,17,2.4,4.8,red,white],
    [-4,12.5,4,1.5,blue],[.9,17,2.8,2.2,yellow,ash],
    [6.7,12.5,2.7,3.1,red],[9.4,5.4,4.3,2.2,blue],
    [13.7,10.5,2.6,6.5,yellow,red],[16.3,17,3.7,2.2,blue],
    [20,7.6,3.5,2.9,red,white],[23.5,12.5,5.5,1.6,yellow],
    [29,7.6,1.5,4.9,blue],[31,14.1,3.4,2.9,red,ash],
    [34.4,5.4,4.6,2.2,yellow,ash],[39,10.5,1.4,6.5,red],
    [42,12.5,6.5,2.8,blue,yellow],[43.9,17,1.5,4.8,yellow],
    [-47,21.8,2.6,7.3,yellow,blue],[-38.9,26,4,2.3,red],
    [-34.9,30.5,6.9,2.1,ash,red],[-28,21.8,3.4,4.2,blue,white],
    [-21,19.2,4,2.6,blue],[-17,26,3.5,4.5,yellow,red],
    [-11.4,21.8,2,4.2,blue],[7.6,19.2,4.1,2.6,blue,white],
    [9.4,26,4.3,4.5,red,yellow],[16.3,21.8,2.6,7.1,yellow,white],
    [20,26,3.5,2.1,red],[24.9,17,4.1,4.8,blue,ash],
    [29,23.5,5.4,2.5,yellow],[34.4,19.2,2.2,7.6,red,white],
    [39,28,3,2.5,blue],[45.4,26,3.1,4.5,red,yellow],
    [-47,35.6,4.9,3.4,blue],[-42.1,30.5,3.2,2.1,red],
    [-38.9,39,4,4.5,yellow,red],[-33.5,32.6,1.4,6.4,red],
    [-28,35.6,3.5,3.4,blue,yellow],[-22.6,32.6,5.6,1.5,yellow],
    [-17,39,1.2,4.5,blue],[-11.4,35.6,4.4,3.4,red,white],
    [-7,30.5,3,2.1,yellow],[-2.2,39,2.2,4.5,yellow,blue],
    [4.1,32.6,3.5,3,blue,white],[9.4,39,4.3,1.6,red],
    [13.7,30.5,2.6,5.1,yellow,ash],[20,35.6,3.5,3.4,blue,red],
    [23.5,30.5,5.5,2.1,red],[29,39,5.4,4.5,yellow,white],
    [34.4,35.6,1.4,3.4,blue],[39,32.6,3,6.4,red,ash],
    [42,40.5,6.5,1.8,blue],
  ].forEach(parts=>block(...parts));

  // Street entries are [axis position, start, end, optional width]. The
  // deliberate breaks at the four stations make actual rests in the score.
  const avenues=[
    [-51,-49,46],[-48.5,-49,46,.6],[-47,-46.5,43.5,.36],[-42.1,-49,17],
    [-42.1,26,46],[-40.7,-41.8,12.5],[-38.9,-46.5,46,.53],[-34.9,-49,-8],
    [-34.9,-5,39],[-33.5,-41.8,43.5,.56],[-28,-49,-25.3,.55],[-28,-20.7,46,.55],
    [-26.3,-46.5,-31.2],[-26.3,-20.7,-14.2],[-26.3,-.75,21.8],[-22.6,-41.8,46,.52],[-21,-49,26],
    [-17,-46.5,-17],[-17,-8,43.5],[-15.8,-39.2,-8],[-15.8,12.5,46],
    [-11.45,-49,46,.43],[-10.66,-4.75,10.5],[-9.43,-26.4,32.6,.45],
    [-7.01,-46.5,21.8],[-7.01,30.5,43.5],[0,-49,-6.9,.54],[0,-3.1,21.8,.54],
    [0,30.5,46,.54],[.9,-39.2,-6.9],[.9,-3.1,19.2],[.9,32.6,46],
    [6.68,-49,19.2],[7.58,-26.4,43.5],[8.49,-14.2,12.5,.45],[9.37,-35.1,46,.45],
    [13.7,-49,43.5,.56],[16.3,-46.5,-11],[16.3,-.75,39],[20,-41.8,46],
    [23.5,-49,43.5,.54],[24.9,-35.1,-26.5],[24.9,-21.5,7.6],[24.9,17,26],
    [29,-49,-26.5,.56],[29,-21.5,46,.56],[34.4,-46.5,43.5],[35.8,-39.2,39],
    [39,-49,17],[39,21.8,46],[42,-46.5,43.5,.55],[45.4,-24,7.6],
    [45.4,17,46], [48.5,-49,46,.6],[51,-49,46],
  ];
  const streets=[
    [-49,-51,51],[-46.5,-51,51,.6],[-41.8,-48.5,48.5],[-40.6,9.37,51,.39],
    [-39.2,-51,-33.5],[-39.2,-15.8,51],[-36.8,13.7,45.4],[-35.1,-22.6,51,.54],
    [-31.2,-51,-15.8],[-30.9,-11.45,20],[-28.4,13.7,51],[-26.4,-11.45,6.68],
    [-26.5,23.5,42],[-25.3,-51,-17],[-24,0,24.3,.55],[-24,33.7,51,.55],
    [-23,-51,-32.7,.55],[-23,-23.3,0,.55],[-21.5,13.7,51],[-20.7,-38.9,0],
    [-20,9.37,29,.37],[-17.9,34.4,48.5],[-17,-51,7.58],[-15.9,13.7,51],
    [-14.2,-48.5,48.5,.52],[-11,9.37,51],[-8.05,-51,51,.43],
    [-5,-51,-4.7,.55],[-5,4.7,51,.55],[-3.6,29,51,.4],[-2.35,-48.5,-34.9],
    [-.74,-38.9,51,.55],[1.09,-51,23.5],[1.09,34.4,48.5],[3.98,-51,51,.51],
    [5.39,-28,51],[7.62,-51,16.3],[7.62,20,45.4],[10.47,-11.45,51,.45],
    [12.5,-51,51],[17,-48.5,48.5,.51],[19.2,-51,-17],[19.2,0,23.5,.41],
    [21.8,-51,51,.52],[26,-51,-7],[26,7.58,51],[28,20,48.5,.39],
    [30.5,-48.5,51,.54],[32.6,-51,-9.43,.37],[32.6,0,45.4],[35.6,-42.1,51],
    [39,-51,48.5],[40.5,9.37,51],[43.5,-51,51,.6],[46,-51,51],
  ];
  // The travelling blocks use the brighter instrument pigments.
  const voices=[ash,0x1749a4,0xffce12,0xd63324];
  function street([at,start,end,width=.47],number,across){
    const y=across?.012:0,edge=at-width*.5;
    const run=(s,n,col)=>across?panel(s,edge,n,width,col,y):panel(edge,s,width,n,col,y);
    // Yellow lengths grouped in uneven pairs and triplets, interrupted by
    // grey rests. The markings have no independent clocks or random flicker.
    const spacing=pick([[1,2,1,1,3],[2,4,1,1],[1,1,1,3,2,1],[3,2,1,4,1]]);
    const inks=across?[red,red,blue,ash,ash]:[blue,blue,red,ash,ash];
    let cursor=start,step=0;
    while(cursor<end){
      const length=spacing[step++%spacing.length]*width;
      run(cursor,Math.min(end-cursor,length),yellow);
      cursor+=length;
      if(cursor>=end)break;
      const mark=pick([.95,1,1,1.08,1.21])*width;
      run(cursor,Math.min(end-cursor,mark),pick(inks));cursor+=mark
    }
    // A small group of notes shuttles along each line. Alternate the part
    // and direction of neighbouring lanes, favouring the local instrument.
    const groups=Math.max(1,Math.round((end-start)/7.6)),span=(end-start)/groups;
    for(let i=0;i<groups;i++){
      const s=start+(i+.5)*span,x=across?s:at,z=across?at:s;
      const chunk=batch(x,z,true),local=x<-12?1:x>12?3:2;
      const hue=pick([1,2,3,local,across?3:1]);
      // The white ground is hidden until a strike parts the coloured slices.
      const count=hue===1?1:hue===2?3:2;
      const idx=quad(chunk,x-width/2,z-width/2,width,width,y+.023,white);
      for(let j=0;j<count;j++){
        quad(chunk,x-width/2+j*width/count,z-width/2,width/count,width,y+.028,voices[hue])
      }
      chunk.notes.push({idx,count,x,z,hue,width,across,travel:(span*.5-.72)*(number%2?1:-1),offset:(i+number)%4})
    }
  }
  avenues.forEach((lane,i)=>street(lane,i,false));streets.forEach((lane,i)=>street(lane,i,true));

  // Continue the score beyond the limits of the walk. The crossings at
  // the edge now carry all the way through a wide or vertical composition.
  // Leave the central precincts, their notes and their timing unchanged.
  for(const [across,lines,lo,hi] of [[false,avenues,-49,46],[true,streets,-51,51]]){
    const extension=across?35:13;
    for(const [p,start,end,w] of lines){
      if(start===lo)street([p,lo-extension,lo,w],0,across);
      if(end===hi)street([p,hi,hi+extension,w],1,across);
    }
  }
  for(const side of [-1,1]){
    for(const [i,x] of [53.3,58.4,59.7,64,70.6,72.1,76,82].entries()){
      street([x*side,i===2?-46.5:-62,i===4?30.5:59,i%3?.48:.58],i,false);
    }
    for(const [j,z] of [2.4,6.6,8.2,12.2].entries()){
      street([side<0?-49-z:46+z,-86,j===2?59.7:86,j===1?.59:.48],j,true);
    }
    const edgeX=[51,53.3,58.4,59.7,64,70.6,72.1,76,82];
    const edgeZ=[-55.6,-49,-46.5,-41.8,-39.2,-35.1,-31.2,-26.5,-24,-20.7,-17,-14.2,-8.05,-5,-.74,3.98,7.62,10.47,12.5,17,21.8,26,30.5,32.6,39,43.5,46,52.6];
    for(let j=0;j<edgeZ.length-1;j++){
      const i=pick([0,1,1,2,3,4,4,5,6]);
      const w=edgeX[i+1]-edgeX[i],d=edgeZ[j+1]-edgeZ[j];
      block(side<0?-edgeX[i+1]:edgeX[i],edgeZ[j],w,d,pick([red,ash,yellow,blue]),w*d>9?pick([white,ash,yellow]):0);
    }
    for(const [x,w,k,c,d] of [[-48.5,6.4,1,blue,ash],[-38.9,4,0,red],[-34.9,1.4,2,yellow],[-26.3,5.3,1,ash,red],[-17,5.55,0,blue,white],[-7.01,2.4,2,yellow],[.9,5.78,1,red,ash],[9.37,4.33,0,yellow,blue],[16.3,3.7,2,blue],[23.5,1.4,0,red],[29,5.4,1,yellow,white],[39,3,0,ash,blue],[45.4,3.1,2,red]]){
      const offset=[0,2.4,6.6,12.2];
      block(x,side<0?-49-offset[k+1]:46+offset[k],w,offset[k+1]-offset[k],c,d);
    }
  }

  // Precompute two spatial harmonics. Every layer uses the same displacement
  // at a given point, so the intersections travel with the avenues.
  for(const chunk of chunks.values()){
    const geo=new T.BufferGeometry(),attr=new T.Float32BufferAttribute(chunk.pos,3);
    if(!chunk.paper)attr.setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position',attr);
    geo.setAttribute('uv',new T.Float32BufferAttribute(chunk.uv,2));
    geo.setAttribute('color',new T.Float32BufferAttribute(chunk.rgb,3));
    geo.setIndex(chunk.indices);
    const mesh=new T.Mesh(geo,stock);
    mesh.frustumCulled=false;mesh.name=chunk.paper?'Canvas':chunk.moving?'Voices':'Blocks';
    scene.add(mesh);chunk.mesh=mesh;chunk.attr=attr;
    if(!chunk.moving&&!chunk.paper){
      chunk.original=attr.array.slice();
      const wave=chunk.wave=new Float32Array(attr.count*4);
      for(let i=0;i<attr.count;i++){
        const a=attr.getZ(i)*.54,b=attr.getX(i)*.47;
        wave[i*4]=Math.sin(a);wave[i*4+1]=Math.cos(a);
        wave[i*4+2]=Math.sin(b);wave[i*4+3]=Math.cos(b)
      }
    }
    delete chunk.pos;delete chunk.rgb;delete chunk.uv;delete chunk.indices;
  }

  const clamp=k=>Math.max(0,Math.min(1,k)),ease=k=>(k=clamp(k),k*k*(3-2*k));
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  let prev=0,wake=0,growth=0;
  function tick(time,state,cam){
    const {x=0,z=0,progress=0,flash=0,hue=0}=state;
    // Keep the readable silhouettes and the final bend in reduced motion,
    // without the sliding traffic or the travelling wave.
    const still=reduced?.matches,beat=still?0:time*BOOGIE_BPM/60;
    if(time<prev){wake=state.awake?1:0;growth=progress}
    const dt=Math.max(0,Math.min(time-prev,.4));prev=time;
    growth+=(progress-growth)*Math.min(1,dt*4);
    wake=clamp(wake+dt*(state.awake?.65:-1));
    const amp=ease(wake)*(still?.47:.59+.07*Math.sin(TAU*beat)+flash*.13);
    const phase=beat*TAU/8,phase2=beat*TAU/12;
    const a=amp*Math.cos(phase),b=amp*Math.sin(phase),c=amp*Math.cos(phase2),d=-amp*Math.sin(phase2);
    const overhead=cam?.position?.y>0;
    const dz=overhead?(cam.position.y+.1)*Math.tan(cam.fov*Math.PI/360):11;
    const dx=dz*(cam?.aspect||1.8);
    const centreX=overhead?cam.position.x:x,centreZ=overhead?cam.position.z:z;
    for(const chunk of chunks.values()){
      if(chunk.paper)continue;
      const {mesh,attr,notes,wave,original}=chunk;
      // Include overhang for the widest block, the slides and the final wave.
      const margin=size*.5+6;
      mesh.visible=Math.abs(chunk.x-centreX)<dx+margin&&Math.abs(chunk.z-centreZ)<dz+margin;
      if(!mesh.visible)continue;
      const p=attr.array;
      if(!chunk.moving){
        if(!wake&&!chunk.warped)continue;
        if(!wake)p.set(original);
        else for(let i=0,j=0;i<p.length;i+=3,j+=4){
          p[i]=original[i]+a*wave[j]+b*wave[j+1];
          p[i+2]=original[i+2]+c*wave[j+2]+d*wave[j+3];
        }
        chunk.warped=wake>0;attr.needsUpdate=true;
        continue
      }
      for(const note of notes){
        // Bass changes on downbeats, piano responds on the swung upbeat and
        // brushes step twice. Each unlocked part visibly joins the groove.
        const {idx,count,hue:part,width,offset,across,travel}=note;
        const phrase=beat*(part===1?.5:part===2?1:2)+(part===2?1/3:0)+offset;
        const n=Math.floor(phrase),f=phrase-n;
        const pulse=still?0:1-ease(f*2.7),accent=part===hue?ease(flash*1.5):0;
        const joined=clamp(growth-(part===2?0:part===1?1:2));
        const stride=.3+growth*.05+joined*.36;
        const shift=still?0:travel*stride*Math.sin(TAU*(n+ease(f*1.8))/8);
        const swell=still?0:accent;
        const length=width*(1+.36*pulse+swell*.85),thickness=width*(1+.12*pulse+swell*.67);
        const w=(across?length:thickness)*.5,h=(across?thickness:length)*.5;
        const X=note.x+(across?shift:0),Z=note.z+(across?0:shift);
        // On each played note the corresponding blocks open into the same
        // silhouette as the player's pad: bass, three keys, two drum hits.
        for(let k=0;k<=count;k++){
          const cx=k?X+w*((2*k-1)/count-1):X;
          const halfW=k?w/count*(1-accent*(part===1?.59:.2)):w;
          const halfH=k?h*(1-accent*(part===3?.5:.08)):h;
          for(let i=0;i<4;i++){
            const j=(idx+k*4+i)*3,u=cx+(i===0||i===3?-halfW:halfW),v=Z+(i<2?-halfH:halfH);
            p[j]=wake?u+amp*Math.sin(.54*v+phase):u;
            p[j+2]=wake?v+amp*Math.sin(.47*u-phase2):v
          }
        }
      }
      attr.needsUpdate=true
    }
  }
  tick(0,{});
  return {height:()=>0,colliders:[],tick};
}
