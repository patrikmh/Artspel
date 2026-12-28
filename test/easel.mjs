import assert from 'node:assert/strict';
import {framing,glassPosition,touched,magnify} from '../src/easel.js';
const sizes=[
 [390,844,132,644,316],[320,568,142,395,300],[768,1024,126,876,644],
 [568,320,78,213,504],[1363,936,119,760,690]
];
for(const [w,h,bottom,top,width] of sizes){
 const box=framing(w,h,{bottom},{left:(w-width)/2,width,top});
 assert.ok(Math.abs(box.width/box.height-5/3)<.00001);
 assert.ok(box.left>=10&&box.left+box.width<=w-10);
 assert.ok(box.top>=bottom&&box.top+box.height<=top);
 const lens=glassPosition(box,w,h,bottom,top);
 if(w===390)assert.ok(lens);
 if(lens){
  if(lens.left!=null)assert.ok(lens.left+lens.size<box.left);
  else assert.ok(lens.top>=bottom&&lens.top+lens.size<=top&&
   (lens.top+lens.size<box.top||lens.top>box.top+box.height))
 }
}
for(const [w,h,left,width] of [[844,390,581,219],[667,375,446,206],[932,430,646,242]]){
 const head={top:14,bottom:80},rack={left,width,top:52};
 const box=framing(w,h,head,rack);
 assert.ok(box.top>=head.bottom&&box.top+box.height<h);
 assert.ok(box.left+box.width<left&&box.left>12);
 assert.ok(Math.abs(box.width/box.height-5/3)<.00001)
}
const lines=[[[.15,.5,7],[.73,.5,13]],[[.52,.1,8],[.52,.78,11]]];
const box={width:400,height:240,left:10,top:228};
assert.equal(touched(lines,[.52,.5],true,box,.4),1);
assert.equal(touched(lines,[.27,.5],true,box,.4),0);
assert.equal(touched(lines,[.22,.55],false,box,.4),-1);
assert.equal(touched(lines,[.22,.55],true,box,.4),0);
const samples=[],lens={hidden:true,style:{},getContext:()=>new Proxy({drawImage:(...v)=>samples.push(v)},{get:(v,k)=>v[k]??(()=>{})})};
for(const x of [0,.5,1]){
 const bg={width:800,height:480},ink={width:400,height:240};
 magnify(lens,{size:96,top:115},box,[x,.4],[bg,ink,{hidden:true}]);
 assert.ok(!lens.hidden&&parseFloat(lens.style.left)>=10&&parseFloat(lens.style.left)<=314);
 const [a,b]=samples.splice(0);assert.equal(a[0],bg);assert.equal(b[0],ink);
 assert.equal(a[1]+a[3]/2,x*800);assert.equal(b[1]+b[3]/2,x*400);
 assert.ok(Math.abs(a[2]+a[4]/2-.4*480)<.001)
}
console.log('Paper aspect, safe margins, loupe sampling and lift at crossings passed.');
