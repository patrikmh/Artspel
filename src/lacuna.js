import * as T from 'three';

// Vertical salt trails, mineral veins with a lit edge, and striae crossing
// several folds of the surface at once. Bake once for both sides of the arch.
function chalk(){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=768;
 const g=canvas.getContext('2d');
 let seed=1057;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 g.fillStyle='#fff9ed';g.fillRect(0,0,768,768);
 for(let i=0;i<680;i++){
   const x=rand()*768,y=rand()*870-110,d=rand()*11;
   g.fillStyle=i%4?'#74435411':'#4c3a3418';
   g.fillRect(x,y,d*.25+rand(),rand()*163);
   g.fillStyle='#fff4c444';g.fillRect(x,y,.62,rand()*86)
 }
 for(let i=0;i<235;i++){
   const x=rand()*810-42,y=rand()*768,heavy=i%10===0;
   g.lineWidth=heavy?1.54:.71;
   g.beginPath();g.moveTo(x,y);
   let a=x,b=y;
   for(let j=0;j<(heavy?19:8);j++){
     a+=rand()*10-1;b+=rand()*6.2-4.9;
     g.lineTo(a,b);
     if(rand()<.09){a-=4;b+=11;g.lineTo(a,b)}
   }
   g.strokeStyle=heavy?'#291629aa':'#6b403874';g.stroke();
   g.translate(0,1.44);g.strokeStyle='#fff7e8b3';g.stroke();g.translate(0,-1.44)
 }
 for(let i=0;i<14000;i++){
   g.fillStyle=i%2?'#36252742':'#ffffff81';
   g.fillRect(rand()*768,rand()*768,rand()*1.7+.35,rand()*2.9+.3)
 }
 const t=new T.CanvasTexture(canvas);
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}

// The two headlands are carved *around* a face. Its flesh is the sky
// itself. From the side the closed eye hangs alone between the stones.
export function makeLacuna(scene){
 const {sin,cos,PI,max,min,pow,exp}=Math;
 const root=new T.Group();
 root.name='Golfens frånvarande ansikte';
 root.position.set(-14,0,-32);root.rotation.y=.373;scene.add(root);
 const color=x=>new T.Color(x);
 const sat=t=>min(1,max(0,t));
 const stone=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 const add=(g,m=stone)=>{
   const mesh=new T.Mesh(g,m);root.add(mesh);return mesh
 };
 const p=[],rgb=[],idx=[];
 const put=(x,y,z,c)=>{p.push(x,y,z);rgb.push(c.r,c.g,c.b)};
 function quad(a,b,c,d){idx.push(a,b,d,b,c,d)}
 const dawn=color(0xffe6a3),warm=color(0xe4aa67),dark=color(0x352938),salt=color(0xfff7ce);
 const light=new T.Vector3(-.84,.53,-.11).normalize();
 // Each knot pairs a point of the inner profile with one on the skyline.
 // Paired splines preserve the sharp cuts under the nose, lips and chin.
 function horn(side,knots){
   const line=i=>new T.CatmullRomCurve3(knots.map(k=>new T.Vector3(k[i],k[i+1],0)),false,'catmullrom',.36);
   const inner=line(0),outer=line(2),n=(knots.length-1)*7,m=32;
   const grid=[];
   for(let i=0;i<=n;i++){
     const a=inner.getPoint(i/n),b=outer.getPoint(i/n);
     const width=a.distanceTo(b),off=.18*sin(i/n*PI*3);
     const ring=[];
     for(let j=0;j<m;j++){
       const t=2*PI*j/m,u=.5-.5*cos(t);
       const {x,y}=a.clone().lerp(b,u);
       const grain=.026*sin(13*x+y*4)+.036*sin(8*y-5*x)+.021*sin(x*24+y*14);
       const fold=.034*sin(t*9-y*.67)+.021*sin(1.34*y+t*21)+.038*sin(x*3-y*2.7);
       ring.push(new T.Vector3(x+u*grain,y+u*grain*.51,
         off+sin(t)*min(width*.39,1.3)*(1+fold)+grain*u))
     }
     grid.push(ring)
   }
   for(let i=0;i<=n;i++){
     const row=p.length/3;
     for(let j=0;j<m;j++){
       const k=(j+1)%m;
       const v=grid[i][j],{x,y,z}=v;
       const across=grid[i][k].clone().sub(grid[i][(j+m-1)%m]);
       const along=grid[min(i+1,n)][j].clone().sub(grid[max(i-1,0)][j]);
       const normal=across.cross(along).normalize().multiplyScalar(side);
       const illum=normal.dot(light);
       const strata=y*4-x*.87+sin(x*4+y*.8)*.21;
       const crack=pow(.5+.5*cos(strata*2.2),24);
       const variation=.029*sin(y*13+x*4)+.06*sin(x*4-z*7)+.032*sin(23*y+x*67);
       const value=sat(.43+.82*illum+variation-.18*crack);
       const c=dark.clone().lerp(warm,sat(value*1.55)).lerp(dawn,sat(value*2.1-.98));
       c.lerp(salt,sat((illum-.6)*2)).multiplyScalar(.52+.48*sat((y+.36)*.94));
       put(x,y,z,c);
       if(i<n)quad(row+j,row+k,row+k+m,row+j+m)
     }
   }
 }
 horn(-1,[
   [-2.71,-.82,-8.7,-.82],[-2.08,.24,-6.27,.28],[-1.85,1.32,-5.21,.84],
   [-1.98,2.52,-4.97,2.49],[-3.43,4.59,-5.35,4.16],[-3.76,6.19,-5.71,6.23],
   [-3.35,7.88,-5.74,8.52],[-2.38,9.21,-5.24,10.44],[-1.21,9.81,-4.28,10.38],
   [.14,9.96,-2.62,10.53],[.44,10.29,-1.69,10.88],[.64,10.47,.64,10.47]
 ]);
 horn(1,[
   [1.71,-.79,8.23,-.88],[.86,.37,6.77,.57],[.54,1.33,5.01,1.31],
   [.83,1.95,4.56,1.92],[2.52,1.79,4.32,2.48],[2.97,2.32,4.16,2.94],
   [2.71,2.92,4.25,3.27],[3.06,3.27,4.48,3.58],[2.59,3.58,4.7,3.97],
   [3.13,3.81,4.89,4.18],[2.81,4.15,5.02,4.44],[2.89,4.54,5.2,4.58],
   [3.94,4.76,5.43,4.96],[3.97,5.08,5.59,5.21],[3.49,5.45,5.69,5.61],
   [2.4,6.94,5.92,6.91],[2.52,7.58,5.81,7.81],[2.29,8.75,5.01,8.85],
   [1.67,9.67,3.47,9.32],[1.24,10.49,2.41,10.27],[1.14,10.63,1.14,10.63]
 ]);
 // Sample the silhouette in bands. Slivers of bare water shine through
 // between bands, even in the software renderer without shader effects.
 const surf=color(0x95b6a2),deep=color(0x305a60),count=119;
 const bands=Array.from({length:count},()=>[[9,-9],[9,-9]]);
 for(let i=0;i<p.length;i+=3){
   const x=p[i],k=Math.round((p[i+1]+.55)*10);
   for(let j=k-2;j<=k+2;j++){
     if(!bands[j])continue;
     const row=bands[j][+(x>0)];
     row[0]=min(row[0],x);row[1]=max(row[1],x)
   }
 }
 for(const [j,band] of bands.entries()){
   for(const [x0,x1] of band){
     if(x1<=x0)continue;
     const cut=sin(17*j+x0),dx=(.14+j*.006)*cut;
     const w=(x1-x0)*(.49+.12*sin(2.4*j)),x=(x0+x1)/2+dx;
     const a=p.length/3,z=.113*j,r=.051+.01*sin(32*j);
     const glint=j%19===1;
     const lit=(glint?salt:warm).clone().lerp(surf,.47+.26*cut);
     const shade=deep.clone().lerp(glint?dawn:surf,.34-.16*cut);
     put(x-w,-.537,z-r,lit);put(x+w,-.537,z-r,shade);
     put(x+w+.11,-.537,z+r,shade);put(x-w+.12,-.537,z+r,lit);
     quad(a,a+1,a+2,a+3)
   }
 }
 function lash(points,width,base,tip){
   const curve=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,.15)));
   const n=points.length*4;
   for(let i=0;i<=n;i++){
     const t=i/n,{x,y,z}=curve.getPoint(t),d=curve.getTangent(t);
     const r=width*(.036+pow(sin(PI*t),.78));
     const a=p.length/3;
     put(x-d.y*r,y+d.x*r,z,base);
     put(x+d.y*r,y-d.x*r,z,tip);
     if(i)quad(a-2,a-1,a+1,a)
   }
 }
 const ink=color(0x251a23),bronze=color(0x754028);
 lash([[.46,6.68],[1.11,6.39],[1.76,6.37],[2.14,6.57]],.11,bronze,ink);
 for(let i=0;i<10;i++){
   const k=i/9,x=.67+1.42*k,y=6.35+.7*(k-.5)**2;
   lash([[x,y],[x+k*.15,y-.24],[x+.23+k*.28,y-.65+.17*sin(i*1.75)]],.045,ink,ink)
 }
 const geo=new T.BufferGeometry(),uv=[];
 for(let i=0;i<p.length;i+=3)uv.push(.5+(p[i]+.67*p[i+2])/26,(p[i+1]+1)/12.6);
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geo.setIndex(idx);add(geo,new T.MeshBasicMaterial({map:chalk(),side:T.DoubleSide,vertexColors:true,fog:false}));
 // A drop of lacquer suspended in the missing keystone.
 const oval=new T.SphereGeometry(1,40,32),a=oval.attributes.position,reds=[];
 const ruby=color(0xc5240b),wine=color(0x4c0f1f),flare=color(0xff7831);
 for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i),w=.87-.115*y;
   a.setXYZ(i,x*w,y*1.25,z*w);
   const v=-x*.78+y*.62;
   const c=wine.clone().lerp(ruby,sat(.66+v*1.3)).lerp(flare,sat(v*1.85-.84));
   c.lerp(salt,exp(-83*((x+.51)**2+(y-.59)**2))*max(0,z*2));
   reds.push(c.r,c.g,c.b)
 }
 oval.setAttribute('color',new T.Float32BufferAttribute(reds,3));
 const egg=add(oval);egg.position.set(.88,11.86,0);
 let lifted=0,last=0;
 return function tick(t,state={}){
   const end=state.phase===5?1:0;
   lifted=state.still?end:lifted+(end-lifted)*(1-exp(-max(0,t-last)*1.25));
   egg.position.y=11.86+lifted*1.87+(state.still?0:.074*sin(t*.71));
   last=t
 }
}
