import * as T from 'three';

// Model in profile, facing left. Bake the raking sun, ultramarine half-tones
// and reflected ochre into the same geometry for the two renderers.
const {PI,cos,sin,max,min,exp}=Math,turn=2*PI,yaw=.43,c=cos(yaw),s=sin(yaw);
const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
const mix=(a,b,t)=>a+(b-a)*t;
const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X];
const unit=p=>{const n=Math.hypot(...p)||1;return p.map(v=>v/n)};
const world=([x,y,z])=>[32+x*c+z*s,y,4+z*c-x*s];
const palette={
 hide:[0x261433,0x8a818c,0xffd686],crease:[0x190f25,0x3e2235,0xa8542d],
 ivory:[0x63384b,0xffdaa0,0xfffbdc],brass:[0x53203a,0xe98824,0xfff29e],
 lapis:[0x070d21,0x173f68,0x72d9d4],silk:[0x390826,0x992130,0xff5523],
 lid:[0x100d17,0x291e2a,0x432028],pink:[0x411837,0x96463b,0xffac69]
};
for(const name in palette)palette[name]=palette[name].map(k=>new T.Color(k));
const rebound=new T.Color(0xef6723);
const notch=step=>2.79+.868*step,taper=y=>.62-.384*(y-2.36)/3.55;
// One canvas shared by the two travellers. Wrinkles run around the trunk
// and along the ears. Drag the brush lengthwise on metal and ivory instead.
function glaze(g,w,h){
 let seed=1897;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 g.fillStyle='#fffcfa';g.fillRect(0,0,w,h);
 g.lineCap='round';
 for(let i=0;i<6900;i++){
   const x=rand()*w,y=rand()*h,skin=x<w/2;
   const d=rand()**3,dx=(skin?1:-.09)*d*(rand()-.5)*68,dy=d*96;
   g.lineWidth=.4+rand()**4*5;
   g.strokeStyle=i%3?'#57395011':'#ffe6b747';
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*.74,y+dy*.43,x+dx,y+dy);g.stroke()
 }
 for(let i=0;i<950;i++){
   const x=rand()*w*.49,y=rand()*h,d=8+rand()**3*108,slant=rand()*24-12;
   g.lineWidth=.4+rand()*1.7;g.strokeStyle=i%3?'#30143329':'#d18a5448';
   g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+d*.34,y+slant,x+d*.77,y-slant*.54,min(w/2,x+d),y+slant*.19);g.stroke()
 }
 for(let i=0;i<12800;i++){
   const x=rand()*w,y=rand()*h;
   g.fillStyle=i%2?'#5531573c':'#f1ac644d';g.fillRect(x,y,rand()*1.7,rand()*2.2)
 }
}
function sculpture(companion=false){
 const pos=[],rgb=[],idx=[],uv=[];
 const brush=(ink,u,v)=>uv.push((ink==='hide'||ink==='pink' ? .008 : .554)+.438*u,.008+.984*v);
 function colour([x,y,z],[a,b,d],name,grain){
   if(typeof name==='number')return new T.Color(name);
   const [base,mid,key]=palette[name];
   const k=-.51*a+.44*b-.74*d;
   const l=-.38*a+.72*b+.57*d;
   const muted=name==='hide'||name==='pink';
   const glint=name==='brass'||name==='lapis';
   const tint=base.clone().lerp(mid,.061+.5*max(0,l)+.12*max(0,k));
   tint.lerp(key,min(1,max(0,k+.04)**1.65+.78*max(0,l)**(glint?12:37)));
   if(muted){
     const skin=.86+.06*cos(28*y+4*sin(9*z+x*11))+.055*cos(29*x-8*y+5*cos(17*y+7*z));
     tint.lerp(rebound,.09*max(0,-b)).multiplyScalar(1.19*skin);
   }
   return tint.multiplyScalar(grain)
 }
 function grid(U,V,p,ink,sign=1,grain=()=>1){
   if(companion){U=max(5,Math.round(U*.56));V=max(3,Math.round(V*.54))}
   const start=pos.length/3,h=.00025;
   for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
     const u=i/U,v=j/V,q=p(u,v),r=max(.00001,min(.99999,u)),t=max(.00001,min(.99999,v));
     const A=add(p(min(1,r+h),t),p(max(0,r-h),t),-1);
     const B=add(p(r,min(1,t+h)),p(r,max(0,t-h)),-1);
     const normal=unit(sign>0?cross(A,B):cross(B,A));
     const col=colour(q,normal,typeof ink==='function'?ink(u,v):ink,grain(u,v));
     pos.push(...q);rgb.push(col.r,col.g,col.b);brush(ink,u,v);
     if(i&&j){const a=start+j*(U+1)+i;idx.push(a-U-2,a-U-1,a,a-U-2,a,a-1)}
   }
 }
 function ball([x,y,z],[X,Y,Z],ink,U=12,V=8,tilt=0){
   grid(U,V,(u,v)=>{
     const q=turn*u,h=PI*(v-.5),f=X*cos(q)*cos(h),g=Y*sin(h);
     return [x+f*cos(tilt)-g*sin(tilt),y+g*cos(tilt)+f*sin(tilt),z+Z*sin(q)*cos(h)];
   },ink,-1)
 }
 function tube(pts,radii,ink,U=14,V=7,wrinkles=0){
   if(companion){U=max(2,Math.round(U*.53));V=max(4,Math.round(V*.63))}
   const line=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
   const frames=line.computeFrenetFrames(U,false);
   const rings=Array.from({length:U+1},(_,i)=>{
     const p=line.getPointAt(i/U).toArray(),k=(radii.length-1)*i/U,j=min(radii.length-2,Math.floor(k));
     const rad=mix(radii[j],radii[j+1],k-j)*(1+wrinkles*cos(2.94*i));
     const n=frames.normals[i].toArray(),b=frames.binormals[i].toArray();
     return Array.from({length:V+1},(_,j)=>add(add(p,n,rad*cos(j*turn/V)),b,rad*sin(j*turn/V)))
   });
   const start=pos.length/3;
   for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){
     const a=rings[i][j],b=rings[i][(j+1)%V],d=rings[i][(j+V-1)%V];
     const t=add(rings[min(U,i+1)][j],rings[max(0,i-1)][j],-1);
     const col=colour(a,unit(cross(add(b,d,-1),t)),ink,1+wrinkles*4*cos(2.94*i));
     pos.push(...a);rgb.push(col.r,col.g,col.b);brush(ink,j/V,i/U);
     if(i&&j){const k=start+i*(V+1)+j;idx.push(k-V-2,k-1,k,k-V-2,k,k-V-1)}
   }
 }
 function finish(){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setIndex(idx);
   return geo
 }
 return {grid,ball,tube,finish}
}
function animal(companion=false){
 const {grid,ball,tube,finish}=sculpture(companion);
 const trunk=[[-2.38,.68,0],[-2.93,.36,0],[-3.29,-.25,0],[-3.43,-1.25,0],[-3.57,-2.16,.11],[-3.99,-2.57,.14],[-4.63,-2.39,.12],[-4.91,-1.76,.04],[-5.15,-1.45,-.08]];
 if(companion)trunk.splice(5,4,[-3.72,-2.62,.21],[-3.36,-3.04,.22],[-2.9,-2.91,.16],[-2.75,-2.52,.16]);
 ball([.06,0,0],[2.5,1.42,1.21],'hide',54,27,.02);
 ball([-1.99,.16,0],[1.04,1.21,1.015],'hide',42,29,.26);
 ball([-2.58,.65,0],[.64,.77,.755],'hide',24,18,-.34);
 tube(trunk,[.51,.59,.47,.38,.28,.245,.199,.158,.095],'hide',75,18,.03);
 ball(trunk.at(-1),[.132,.085,.12],'hide',10,6,.49);
 ball(add(trunk.at(-1),[-.03,.038,0]),[.092,.047,.096],'lid',8,6,.48);
 tube([[2.24,.32,0],[2.57,-.19,-.09],[2.77,-1.15,.12],[3.3,-1.7,.1],[3.51,-1.59,0]],[.129,.071,.036,.019],'hide',22);
 tube([[3.29,-1.69,.105],[3.52,-1.57,.04],[3.84,-1.18,.03]],[.021,.096,.003],'crease',10,6);
 // A fine chain follows the brow down onto the trunk, where the skin
 // buckles under a suspended lapis teardrop.
 ball([-3.494,.518,0],[.108,.187,.153],'brass',14,10,-.51);
 ball([-3.559,.543,0],[.079,.138,.105],'lapis',14,9,-.51);
 ball([-3.609,.62,.034],[.014,.021,.015],0xffedb5,8,4);
 tube([[-3.556,.392,0],[-3.677,.222,0],[-3.783,.024,0]],[.022,.059,.003],'brass',9,7);
 for(const side of [-1,1]){
   const z=k=>side*k;
   // The advancing edge of the ear has a rolled rim. Irregular flutes
   // converge towards the hinge and end in the dependent lobe.
   const rim=[[-2.09,.46,.88],[-2.14,1.02,1.04],[-1.85,1.38,1.16],[-1.26,1.41,1.39],[-.91,1.13,1.54],[-.81,.8,1.51],[-.59,.48,1.57],[-.58,.19,1.64],[-.84,-.23,1.63],[-1.15,-.72,1.44],[-1.57,-1.15,1.34],[-1.79,-1.18,1.23],[-1.96,-.77,1.14],[-1.92,-.42,1.07],[-2.09,.46,.88]];
   const line=new T.CatmullRomCurve3(rim.map(p=>new T.Vector3(...p)));
   const ear=(u,v)=>{
     const {x,y,z:d}=line.getPoint(u);
     return [mix(-1.88,x,v),mix(.27,y,v),z(mix(1.032,d,v)+.079*sin(v*PI)+(.049*cos(turn*7*u)+.03*sin(turn*12*u))*v)];
   };
   grid(64,12,ear,'hide',side,(u,v)=>.93+.055*cos(turn*8*u)+.29*v**8-.34*(1-v)**3);
   tube(Array.from({length:65},(_,i)=>ear(i/64,1)),[.034,.022,.021,.015,.029],'pink',64,5);
   if(!companion)for(const u of [.116,.187,.31,.382,.45,.53,.675,.76]){
     const crease=Array.from({length:9},(_,i)=>add(ear(u+.01*sin(i*.88),.12+i*.1),[0,0,z(.009)]));
     tube(crease,[.001,.008,.003,.001],'pink',9,4)
   }
   tube([[-3.495,.537,0],[-3.35,.67,z(.347)],[-3.05,.85,z(.607)],[-2.65,.91,z(.734)],[-2.29,.89,z(.83)],[-2.01,.88,z(.94)]],[.033,.027,.02],'brass',19,6);
   tube([[-3.492,.602,z(.076)],[-3.269,.887,z(.218)],[-2.96,1.125,z(.424)],[-2.64,1.252,z(.507)],[-2.09,1.09,z(.64)]],[.027,.023,.012],'brass',17,5);
   for(const [x,y,d] of [[-3.35,.67,.347],[-3.05,.85,.607],[-2.65,.91,.734],[-2.29,.89,.83]]){
     ball([x,y,z(d)],[.047,.062,.047],'brass',7,5)
   }
   // Cheek, eye socket, iris, upper eyelid, reflected point of sun.
   ball([-2.54,.085,z(.796)],[.265,.135,.071],'crease',18,8,.12);
   ball([-2.58,.094,z(.854)],[.136,.081,.065],'lid',14,8,.12);
   ball([-2.635,.091,z(.909)],[.046,.058,.02],0xb16925);
   ball([-2.648,.092,z(.927)],[.028,.037,.014],0x140e1b);
   ball([-2.666,.126,z(.938)],[.014,.016,.009],0xffe6bf,6,4);
   tube([[-2.79,.069,z(.784)],[-2.61,.195,z(.86)],[-2.46,.209,z(.89)],[-2.27,.13,z(.95)]],[.017,.056,.045,.009],'hide',12,6);
   tube([[-2.716,.04,z(.846)],[-2.634,.028,z(.884)],[-2.523,.012,z(.91)],[-2.394,.087,z(.91)]],[.012,.025,.018,.002],'pink',10,5);
   if(!companion)for(let k=0;k<4;k++){
     const x=-2.72+.05*k;
     tube([[x,.03-.047*k,z(.811)],[x+.16,-.079-.047*k,z(.847+.015*k)],[x+.37,-.019-.036*k,z(.94+.011*k)]],[.001,.008,.001],'crease',7,4)
   }
   tube([[-2.39,-.27,z(.54)],[-2.72,-.55,z(.586)],[-3.02,-.76,z(.6)]],[.37,.28,.185],'hide',14,12,.031);
   tube([[-2.97,-.72,z(.59)],[-3.36,-.9,z(.69)],[-3.91,-.97,z(.82)],[-4.46,-.72,z(.78)],[-4.91,-.17,z(.62)]],[.19,.139,.111,.063,.001],'ivory',28,12);
   tube([[-2.86,-.678,z(.596)],[-3.063,-.782,z(.624)]],[.261,.254,.222],'brass',4,15);
   tube([[-2.934,-.716,z(.606)],[-2.999,-.749,z(.615)]],[.267,.257],'lapis',1,15);
   ball([-2.977,-.734,z(.868)],[.063,.06,.025],'brass',9,6);
   tube([[-2.878,-.916,z(.64)],[-2.856,-1.028,z(.646)],[-2.867,-1.129,z(.65)]],[.022,.025,.075,.013],'brass',6,7);
 }
 // A vermilion saddle cloth cut on the bias with a scalloped gold hem.
 function cloth(u,v){
   const t=mix(-1,1,u),x=.46+1.045*t;
   const a=mix(-1,1,v)*(2.06+.275*cos(t*PI*1.5));
   const r=(1.03+.013*cos(6*PI*t))*Math.sqrt(1-((x-.06)/2.5)**2);
   return [x,.02*x+1.42*r*cos(a),1.21*r*sin(a)]
 }
 grid(35,52,cloth,(u,v)=>min(u,1-u,v,1-v)<.034?'brass':min(u,1-u,v,1-v)<.063?'lapis':companion?'lapis':'silk',-1);
 for(const side of [-1,1]){
   for(const v of [.026,.078]){
     const border=Array.from({length:26},(_,j)=>add(cloth(j/25,side===1?1-v:v),[0,-.013,side*.022]));
     tube(border,[.011,.013],'brass',26,5)
   }
   for(const sign of [-1,1]){
     const embroidery=Array.from({length:17},(_,j)=>{
       const a=j*PI/6,u=.5+sign*(.369-.071*cos(a));
       return add(cloth(u,.5+side*(.096+j*.017)),[0,.01,side*.018])
     });
     tube(embroidery,[.004,.016,.009],'brass',28,5)
   }
   if(companion)continue;
   for(let j=0;j<9;j++){
     const [x,y,z]=cloth(j/8,(1+side)*.5);
     const h=.14+.09*(j%2);
     tube([[x,y,z],[x+.026,y-h,z+side*.046],[x+.055,y-h-.115,z+side*.073]],[.017,.024,.002],'brass',4,5);
     ball([x+.028,y-h,z+side*.046],[.049,.06,.05],j%2?'lapis':'brass',7,5)
   }
   const rose=(a,r)=>[.47+r*cos(a),.31+r*sin(a),side*1.303];
   for(const r of [.194,.329,.383]){
     tube(Array.from({length:25},(_,i)=>rose(i*PI/12,r)),[.022,.025],'brass',24,5)
   }
   ball(rose(0,0),[.18,.18,.073],'lapis',16);
   for(let j=0;j<12;j++){
     const a=j*PI/6;
     tube([rose(a,.218),rose(a,.31)],[.021,.012],'brass',2,4);
     if(j%2)tube([rose(a-.12,.362),rose(a,.487),rose(a+.12,.362)],[.014,.009,.014],'brass',5,4)
   }
   for(const j of [1,3,5])ball(rose(j*PI/6,.39),[.051,.051,.035],'ivory',8,5)
 }
 if(companion){
   // A second traveller carries the sky in an eggshell, cradled between
   // two bronze branches. The seam follows the shell around both sides.
   const shell=(u,v)=>{
     const h=cos(v*PI),w=1.44*sin(v*PI)*(1-.172*h);
     return [.3+w*cos(u*turn)+.215*h,3.54+2.01*h,w*sin(u*turn)]
   };
   grid(64,39,shell,'ivory',1,(u,v)=>.94+.08*cos(v*PI)+.028*sin(141*v+sin(turn*u)*4));
   const vein=(u,v)=>{const [x,y,z]=shell(u,v);return [x+.019*cos(u*turn),y,z+.019*sin(u*turn)]};
   const fault=Array.from({length:31},(_,i)=>vein(i/30,.484+.057*cos(turn*5*i/30)+.021*sin(turn*13*i/30)));
   tube(fault,[.027,.023],0x711f0c,95,5);
   for(let j=0;j<10;j++){
     const u=j/10,v=.484+.057*cos(turn*5*u)+.021*sin(turn*13*u);
     const dy=j%2?1:-1;
     tube([vein(u,v),vein(u-.018,v+.052*dy),vein(u+.006,v+.089*dy),vein(u+.002,v+.125*dy)],[.018,.017,.007,.001],0x8c4c37,13,5)
   }
   for(let j=0;j<2;j++){
     const side=j?1:-1;
     tube([[-1.28,1.1,side*.56],[-.82,1.75,side*.835],[.34,1.93,side*.97],[1.33,1.85,side*.72],[2,2.38,side*.43]],[.16,.088,.111,.084,.013],'brass',42,12);
   }
   for(let n=0;n<3;n++)ball([.04+n*.17,1.39,.02],[.45,.42,.49],'brass');
   return finish()
 }
 // The plinth and obelisk are built facet by facet for a hard enamel edge.
 const cornice=[[1.27,1.01,0x351e2c],[1.55,1.03,0xbf7019],[1.62,1.09,0xffeb9b],[1.67,.88,0x774425],[1.79,.83,0x964520],[1.84,.93,0xffbf55],[1.94,.76,0x291624],[2.21,.69,0x803418],[2.27,.74,0xffdb72],[2.36,.62,0x9c4617],[5.91,.236,0xffdb78],[5.97,.26,0xffedac],[6.06,.214,0xad5716],[6.61,.001,0xfff2af]];
 for(let j=0;j<4;j++){
   const h=j*PI*.5+.11;
   const pt=(width,u,y)=>[.42+width*(cos(h)+u*sin(h)),y,width*(sin(h)-u*cos(h))];
   const strength=[.31,.53,1,.86][j];
   for(let k=1;k<cornice.length;k++){
     const [Y,W,col]=cornice[k-1],[y,w,ink]=cornice[k];
     const ramp=new T.Color(col),high=new T.Color(ink);
     grid(5,2,(u,v)=>pt(mix(W,w,v),2*u-1,mix(Y,y,v)),(u,v)=>ramp.clone().lerp(high,v).multiplyScalar(strength*(1+.19*(u===0||u===1))).getHex());
   }
   const edge=(q,y)=>pt(taper(y)+.012,q,y);
   for(const q of [-.87,.87])tube([edge(q,2.4),edge(q,5.88)],[.014,.007],0xffdb7a,2,4);
   for(let k=0;k<4;k++){
     const y=notch(k);
     tube([edge(0,y-.35),edge(.57,y),edge(0,y+.35),edge(-.57,y),edge(0,y-.35)],[.025,.023],0x87331e,12,4);
     for(const q of [-.74,.74])ball(edge(q,y),[.036,.036,.036],0xffeba5,6,4);
     ball(pt(taper(y)-.06,0,y),[.155,.155,.155],'brass',9,6);
     ball(pt(taper(y)+.024,0,y),[.097,.105,.097],'lapis',9,6)
   }
 }
 return finish()
}
// A sliding bezel picks out one stone for each height. A second,
// independent needle on the saddle points to the sun's position.
function carriage(){
 const {tube,ball,finish}=sculpture();
 for(let j=0;j<4;j++){
   const h=j*PI*.5+.11;
   const p=(u,v,r=1.12)=>[r*cos(h)+u*sin(h),v,r*sin(h)-u*cos(h)];
   for(const dy of [-.087,.087])for(const sign of [-1,1])
     tube([p(.42*sign,dy),p(1.13*sign,dy)],[.049,.045],'brass',1,5);
   tube(Array.from({length:21},(_,i)=>p(.48*cos(PI*i/10),.218*sin(PI*i/10))),[.043,.044],0xffeb93,20,6);
   ball(p(0,0,1.32),[.206,.124,.206],0xfff8c5,12,7)
 }
 return finish()
}
function needle(){
 const {tube,ball,finish}=sculpture();
 for(const side of [-1,1]){
   const p=(x,y)=>[x,y,side*1.397];
   ball(p(0,0),[.072,.072,.064],'brass',8,5);
   tube([p(0,-.12),p(0,.27),p(0,.456)],[.001,.032,.048,.001],0xffde68,6,6);
   ball(p(0,.39),[.069,.069,.049],0xffef99,9,5)
 }
 return finish()
}
const feet=[[-3.38,-1.03],[-1.54,1.56],[1.22,-1.43],[3.22,1.22]];
function stance(height,H,companion=false){
 const {tube,ball,finish}=sculpture(companion),shadow=[];
 for(const [j,[x,z]] of feet.entries()){
   const y=height(x,z);
   const side=j%2?1:-1,end=j<2?-1:1;
   const hip=[1.43*end,H-.44,.60*side];
   const toe=[x,y+.025,z],ankle=[x+.14,y+.32,z+.02];
   const knee=[x+.11-.59*end+.146*side+end*(H-8)*.118,H*(.49+.035*side),1.04*side];
   const hock=[x+.29*end,H*(.21-.026*side),1.43*side];
   const shoulder=[mix(hip[0],x,.33)+.11*end,H-.97+(8-H)*.041,.706*side];
   const mid=hip.map((v,i)=>mix(shoulder[i],knee[i],.43));
   tube([hip,shoulder,mid,knee],[.52,.47,.29,.145,.096,.063,.098],'hide',18,12,.025);
   ball(add(shoulder,[-.072*end,.16,0]),[.481,.731,.395],'hide',18,12,.25*end);
   ball(knee,[.153,.209,.161],'brass',11,9);
   ball(add(knee,[0,0,.142*side]),[.085,.102,.037],'lapis',9,6);
   ball(add(knee,[0,0,.176*side]),[.034,.041,.013],'brass',7,5);
   tube([knee,hock,ankle,toe],[.081,.061,.042,.058,.048,.077,.034],'hide',16,10);
   ball(hock,[.076,.12,.081],'brass',8,6);
   ball(hock,[.086,.034,.091],'lapis',8,5);
   ball(ankle,[.108,.156,.121],'hide',10,7);
   ball(add(ankle,[-.021,-.074,0]),[.126,.043,.144],'brass',12,6);
   tube([ankle,[x+.07,y+.125,z],toe],[.094,.109,.13],'hide',4,8);
   ball(toe,[.173,.094,.138],'crease',10,7);
   for(let b=-1;b<=1;b++)ball([x-.135,y+.058,z+.061*b],[.047,.042,.034],'ivory',6,4);
   const u=add(knee,mid,-1);
   for(const [r,w] of [[.28,.129],[.38,.118],[.7,.105]]){
     tube([add(mid,u,r),add(mid,u,r+.031)],[w,w],'brass',1,10)
   }
   shadow.push([hip,shoulder,.4,.43],[shoulder,mid,.39,.21],[mid,knee,.201,.192],[knee,hock,.205,.191],[hock,ankle,.19,.175],[ankle,toe,.175,.157])
 }
 // Keep the negative spaces between the stilts open in the projected image.
 for(const [[x,y,z],[X,Y,Z],w,W] of [
   [[-1.5,0,0],[1.4,0,0],1.53,1.41],[[-2.2,.22,0],[-1.48,.21,0],1.19,1.53],
   [[-2.47,.36,0],[-3.34,-.53,0],.74,.35],[[-3.34,-.53,0],[-3.87,-2.42,0],.34,.26],
   [[-3.87,-2.42,0],[-4.74,-2.19,0],.21,.169],[[-4.74,-2.19,0],[-5.15,-1.45,0],.169,.069],
   ...(companion?[
     [[.2,.9,0],[.25,2.25,0],.72,1.39],[[.25,2.23,0],[.47,3.8,0],1.39,1.52],
     [[.47,3.8,0],[.49,5.2,0],1.52,.71],[[.49,5.2,0],[.51,5.55,0],.71,.05]
   ]:[
     [[.42,.84,0],[.42,1.98,0],1.24,1.15],[[.42,1.9,0],[.42,6.1,0],.75,.29],[[.42,6,0],[.42,6.61,0],.29,.001]
   ])
 ])shadow.push([[x,y+H,z],[X,Y+H,Z],w,W]);
 return {legs:finish(),shadow}
}
// A single terrain-following strip per part. Interpolate the endpoints
// first so that the shadow never cuts through a dune as a knee bends.
function projectedShadow(scene,height,poses,transform=world){
 const geometry=new T.BufferGeometry(),indices=[];
 const ribbons=poses[0].shadow.length,rows=12,cols=4;
 const position=new T.BufferAttribute(new Float32Array(ribbons*(rows+1)*(cols+1)*3),3);
 geometry.setAttribute('position',position);
 for(let i=0;i<ribbons;i++)for(let r=1;r<=rows;r++)for(let t=1;t<=cols;t++){
   const k=(i*(rows+1)+r)*(cols+1)+t;
   indices.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)
 }
 geometry.setIndex(indices);
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0x301b28,side:T.DoubleSide}));
 mesh.raycast=()=>{};scene.add(mesh);
 const cast=p=>{
   const [x,y,z]=transform(p),h=max(0,y-height(x,z));
   return [x+1.23*h,z+.79*h]
 };
 return (j,t)=>{
   const A=poses[j].shadow,B=poses[j+1].shadow;
   let k=0;
   for(let i=0;i<ribbons;i++){
     const [a,b,w,W]=A[i];
     const [x,z]=cast(a.map((p,d)=>mix(p,B[i][0][d],t)));
     const [X,Z]=cast(b.map((p,d)=>mix(p,B[i][1][d],t)));
     const [u,v]=unit([z-Z,X-x,0]);
     for(let r=0;r<=rows;r++){
       const f=r/rows,ease=mix(-w*.54,W*.54,f);
       const cx=mix(x,X,f)+v*ease,cz=mix(z,Z,f)-u*ease;
       for(let n=0;n<=cols;n++){
         const width=mix(w,W,f)*(2*n/cols-1);
         const U=cx+u*width,V=cz+v*width;
         position.setXYZ(k++,U,height(U,V)+.036,V)
       }
     }
   }
   position.needsUpdate=true;
   geometry.computeBoundingSphere()
 }
}
export function makeElephant(scene,height,colliders,kit){
 const root=new T.Group();
 scene.add(root);root.position.set(32,0,4);root.rotation.y=yaw;
 root.name='Elefanten som bär gryningen';
 const enamel=new T.MeshBasicMaterial({map:kit.mapped(768,768,glaze),vertexColors:true,side:T.DoubleSide});
 const body=kit.mesh(root,animal(),enamel);
 body.name='En obelisk av honung';
 const bezel=kit.mesh(body,carriage(),enamel);
 const dial=kit.mesh(body,needle(),enamel,.47,.31,0);
 const tip=kit.group(body,.42,6.61,0);
 const corona=kit.mapped(128,128,g=>kit.glow(g,64,64,64,64,'#fff797'));
 const light=new T.Sprite(new T.SpriteMaterial({map:corona,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.94}));
 light.raycast=()=>{};tip.add(light);
 for(const [u,v] of feet){
   const [x,,z]=world([u,0,v]);
   colliders.push({x,z,w:.33,d:.33,low:true})
 }
 const ground=(x,z)=>{const [X,,Z]=world([x,0,z]);return height(X,Z)};
 const poses=[5,7,9,11].map(H=>stance(ground,H));
 const steppe=kit.group(scene,51.57,height(51.57,-10.65),-10.65);
 steppe.name='Äggets väktare';
 steppe.rotation.y=-.23;
 const size=.79;
 steppe.scale.setScalar(size);
 steppe.updateMatrix();
 const local=p=>new T.Vector3(...p).applyMatrix4(steppe.matrix).toArray();
 const earth=(x,z)=>{
   const [X,,Z]=local([x,0,z]);return (height(X,Z)-steppe.position.y)/size
 };
 const traveller=stance(earth,10.3,true);
 for(const [u,v] of feet){
   const [x,,z]=local([u,0,v]);
   colliders.push({x,z,w:.26,d:.26,low:true})
 }
 kit.mesh(steppe,animal(true),enamel,0,10.3);
 kit.mesh(steppe,traveller.legs,enamel);
 projectedShadow(scene,height,[traveller,traveller],local)(0,0);
 const legs=kit.mesh(root,poses[0].legs.clone(),enamel);
 const shade=projectedShadow(scene,height,poses);
 let last=-1,previous;
 function tick(time,state){
   const aim=state.stride??0;
   const snap=state.still||state.frozen||previous===undefined||time<previous;
   const dt=snap?0:time-previous;
   const a=snap?aim:mix(last,aim,1-exp(-5*dt));
   const step=Math.abs(a-aim)<.002?aim:a;
   const sun=(1-(state.noon??0))*PI/3;
   dial.rotation.z=snap?sun:mix(dial.rotation.z,sun,1-exp(-8.15*dt));
   previous=time;
   light.visible=!!state.tall;light.scale.setScalar(3.2+.22*cos(time*2.35));
   if(last===step)return;
   last=step;
   const j=min(2,Math.floor(step)),t=step-j;
   body.position.y=5+step*2;
   bezel.position.set(.42,notch(step),0);
   const breadth=taper(bezel.position.y);
   bezel.scale.set(breadth,1,breadth);
   const dest=legs.geometry.attributes.position;
   const p=poses[j].legs.attributes.position.array,q=poses[j+1].legs.attributes.position.array;
   for(let i=0;i<dest.array.length;i++)dest.array[i]=mix(p[i],q[i],t);
   dest.needsUpdate=true;
   legs.geometry.computeBoundingSphere();
   shade(j,t)
 }
 tick(0,{still:true});previous=undefined;
 return {root,tip,tick}
}
