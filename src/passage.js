import * as T from 'three';
const {sin,cos,PI,min,max,floor}=Math;
const sat=x=>max(0,min(1,x));
const pigments=[null,['#183368','#163475','#2e5694','#4d78a1','#7da6bf','#cad3b4','#ffe385','#c58b36'],
 ['#6c8c8a','#8884a4','#507c79','#aac3b5','#9eb3ce','#6c89a9','#f7a9ac','#ffded9'],
 ['#363029','#a7754a','#a4a996','#c6bea7','#fcf8e6','#f3eacc','#eeeadc','#ffffef'],
 ['#f3c625','#d32920','#1c48b4','#ededde','#f3c625','#f5eee3','#b2b7c1','#fffbec'],
 ['#152735','#1a597c','#327e9e','#b9cebe','#fff0a7','#eebe70','#9a522d','#351819']];
// As the player crosses, the old perspective dissolves into the actual canvas.
// The sign of time distinguishes a passage out from a passage in.
export function crossing(g,w,h,travel,images){
 const id=travel.to||travel.from,source=images[id].image,pal=pigments[id];
 const u=travel.to?travel.t/2.05:1-travel.t/2.05,o=sat(sin(u*PI));
 const S=Math.max(w,h),cx=w*.5,cy=h*.5;
 const zoom=max(w/source.width,h/source.height)*(1.02+.49*u);
 const a=source.width*zoom,b=source.height*zoom;
 g.save();g.globalAlpha=sat(o**4*1.12);
 g.drawImage(source,cx-a*.5,cy-b*.5,a,b);
 if(id===4){
   const cell=S/23;
   for(let j=0;j<h/cell;j++)for(let i=0;i<w/cell;i++){
     let n=i*113+j*119,a=sat(o*2.7+.8*sin(n*71)-1.12),k=n%8;
     g.globalAlpha=a;g.fillStyle=pal[k];
     g.fillRect(i*cell,j*cell,cell*a+.7,cell+.6)
   }
 }else if(id===5){
   g.translate(cx,cy);g.globalAlpha=o*.68;
   for(let i=0;i<14;i++){
     const a=(i/14+.39*u)%1,r=S*.77*a*a;
     g.save();g.rotate(i*.27+u*1.97);g.strokeStyle=pal[5+(i%3)];
     g.lineWidth=.6+1.7*o;g.beginPath();g.ellipse(0,0,r,r*(1-.46*sin(u*PI+.17*i)),0,0,PI*2);g.stroke();
     for(let j=0;j<12;j++){g.fillStyle=pal[4];g.fillRect(r*.94,0,.06*r,1.8);g.rotate(PI/6)}
     g.restore()
   }
 }else if(id===3){
   for(let i=0;i<710;i++){
     g.globalAlpha=o*(.42+.55*cos(i*27)**2);g.fillStyle=pal[4+i%4];
     const k=1+(i%15)*.055,x=w*((i*.471075+1+.21*u*k)%1),y=h*((.812513*i+.7*u*k)%1);
     g.beginPath();g.arc(x,y,k*k*S*.0029*o,0,2*PI);g.fill()
   }
 }else{
   const oil=id===1;
   g.lineCap='round';
   for(let i=0;i<1140;i++){
     const seed=i*.618033988,rad=(seed-floor(seed))**.61;
     const ang=i*1.683842+u*(1.4-rad*.86);
     const x=cx+cos(ang)*rad*w*(.26+u*.88),y=cy+sin(ang)*rad*h*(.26+u*.88);
     const L=S*o*(.012+.058*cos(i*123.77)**2);
     if(x < -L||y < -L||x>w+L||y>h+L)continue;
     const dir=oil?ang+1.25+.17*sin(i*8):.073*sin(ang*7+u*2);
     const dx=L*cos(dir),dy=L*sin(dir),bend=oil?.174:.036;
     const width=L*(oil?.146:.254);
     const stroke=(dist,scale,c,alpha)=>{
       let a=x-sin(dir)*dist,b=y+cos(dir)*dist;
       g.globalAlpha=o*alpha;g.lineWidth=max(.2,width*scale);g.strokeStyle=c;
       g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(a+dx*.53+dy*bend,b+dy*.53-dx*bend,a+dx,b+dy);g.stroke()
     };
     const col=pal[(i*139+floor(rad*24))%8];
     if(oil)stroke(width*.19,1.22,pal[0],.45);
     stroke(0,1,col,oil?.84:.43);
     stroke(-width*.33,.094,pal[oil?5:7],.52);
   }
 }
 g.restore()
}
export function threshold(scene,stage,id){
 const group=new T.Group();scene.add(group);group.name='Tillbaka till museet';
 const z=id===4?4:12.75;
 group.position.set(0,stage.height(0,z),z);
 const bar=(x,y,w,h,c)=>{
   const m=new T.Mesh(new T.BoxGeometry(w,h,.084),new T.MeshBasicMaterial({color:c}));
   group.add(m);m.position.set(x,y,0);return m
 };
 const C=[null,null,[0x315662,0xeece9c],[0x42281c,0xe6cc9d],[0x202c55,0xad2448],[0xb47c39,0xffe6aa]][id];
 if(id===4){group.rotation.x=-PI/2;group.position.y=.101;group.position.z+=.96;group.scale.setScalar(.68)}
 for(let i=0;i<2;i++){
   const h=2.92-.29*i,w=2.16-.24*i,r=i?.044:.13;
   for(let k of [-1,1]){
     bar(k*w*.5,1.49,r,h,C[i]);bar(0,1.49+k*h*.5,w+r,r,C[i])
   }
 }
 if(id!==4)bar(0,3.015,.47,.47,C[1]).rotation.z=.785;
 return cam=>{group.visible=id===4||id===5&&cam.position.z>z+4.5||cam.position.z<z-.09}
}
