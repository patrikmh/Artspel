import * as T from 'three';
import {Paint,sampler} from './monet.js';

const {sin,cos,min,max,PI,abs}=Math;
const sat=x=>min(1,max(0,x));
const smooth=x=>sat(x)**2*(3-2*sat(x));

// Linear pigment multipliers. Keep the iron-green of the original panel
// at ten thirty. The light on the peaks lasts longer than on the snow.
const hours=[
 // hour    fields           sky              peaks             haze        lamps
 [7,     [.45,.60,.84],   [.56,.74,1.31],  [.69,.78,1.04],  0xb9c3c0,.44, 1],
 [8.4,   [.73,.82,.99],   [.81,.90,1.18],  [1,.90,.94],     0xe7d2ab,.33,.31],
 [10.5,  [1,1,1],          [1,1,1],         [1,1,1],         0xbec29d,.14, 0],
 [12.5,  [1.06,1.04,.98], [1.07,1.08,1.05],[1.09,1.06,.96], 0xd3cda9,.17, 0],
 [14.5,  [1,.92,.82],     [1.11,1,.90],    [1.09,.98,.89],  0xe8c78c,.24, 0],
 [16.4,  [.91,.70,.60],   [1.19,.88,.79],  [1.18,.83,.62],  0xf8b473,.52,.33],
 [17.6,  [.59,.46,.49],   [1.02,.58,.67],  [.89,.56,.52],   0xf99860,.65,.82],
 [19,    [.26,.31,.43],   [.43,.39,.61],   [.49,.39,.47],   0xdf814e,.51, 1]
].map(([hour,land,sky,high,haze,opacity,lamps])=>({
 hour,land:new T.Color(...land),sky:new T.Color(...sky),high:new T.Color(...high),
 haze:new T.Color(haze),opacity,lamps
}));

// The band is just above the roofline. Its lower edge thins behind the
// mountains. Paint individual ragged-edged ribbons on this small atlas once.
function weather(scene){
 const [rand]=sampler(1528);
 const c=document.createElement('canvas');c.width=640;c.height=144;
 const g=c.getContext('2d'),air=g.createLinearGradient(0,0,0,144);
 for(const [at,col] of [[0,'#fff0'],[.27,'#fff2'],[.5,'#fff6'],[.72,'#fffa'],[.91,'#fff2'],[1,'#fff0']])air.addColorStop(at,col);
 g.fillStyle=air;g.fillRect(0,0,640,144);
 // Repeat horizontally so no seam is visible on the walk back up the hill.
 for(let k=0;k<64;k++){
   const x=rand(0,640),y=rand(16,117),w=rand(11,58),h=rand(.8,7.3);
   for(let j=0;j<21;j++){
     const a=rand(-1,.9),b=rand(a,1);
     const z=y+rand(-h,h)*(1-a*a),v=rand(-2.2,2);
     g.fillStyle=j%5===0?'#aba89538':'#fffef329';
     for(const X of [x-640,x,x+640]){
       g.beginPath();g.moveTo(X+w*a,z);g.lineTo(X+w*b,z+v);
       g.lineTo(X+w*a+(b-a)*w*.36,z+.36*v+1.23);g.fill();
     }
   }
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=T.RepeatWrapping;
 const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.BackSide,depthWrite:false,fog:false,map});
 const geo=new T.CylinderGeometry(85,85,56,80,1,true),pos=geo.attributes.position;
 const rgb=new T.Float32BufferAttribute(new Float32Array(pos.count*3),3);
 geo.setAttribute('color',rgb);
 const veil=new T.Mesh(geo,mat);
 veil.name='Dis i bergspassen';veil.position.y=19;veil.renderOrder=-2;
 scene.add(veil);
 // A break in the cloud above the ridge migrates from east to west.
 // The effect is strongest on the broken edges of the lower cloud bank.
 return (a,b,u,t)=>{
   mat.color.lerpColors(a.haze,b.haze,u);
   mat.opacity=a.opacity+(b.opacity-a.opacity)*u;
   const azimuth=(13-t)*.272,s=sin(azimuth)/85,c=cos(azimuth)/85;
   const warm=smooth((t-14)/2.8),dull=smooth((t-17.5)/1.5);
   for(let j=0;j<pos.count;j++){
     const focus=max(0,pos.getX(j)*s-pos.getZ(j)*c)**7;
     rgb.setXYZ(j,.71-.27*warm+focus*(.54+.48*warm-.39*dull),
       .83+.22*focus,.99-.28*focus+.16*warm);
   }
   rgb.needsUpdate=true;
 };
}

// Pin the glow to the flame instead of a fixed place in the frame. The
// fallback renderer draws the same soft centres as depth-tested points.
function glow(scene){
 const c=document.createElement('canvas');c.width=c.height=64;
 const g=c.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,32);
 for(const [at,col] of [[0,'#fffa'],[.17,'#fffa'],[.34,'#fff4'],[.7,'#fff1'],[1,'#fff0']])grad.addColorStop(at,col);
 g.fillStyle=grad;g.fillRect(0,0,64,64);
 const map=new T.CanvasTexture(c);
 return (xyz,size)=>{
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   const mat=new T.PointsMaterial({map,color:0xff9e36,size,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false});
   const lit=new T.Points(geo,mat);
   lit.name='Veke';lit.renderOrder=3;scene.add(lit);
   return lit;
 };
}

// Broken washes over the real terrain. Each corner follows the snow, even
// at the inn where the road has a pronounced cross-slope.
function reflection(p,point,width,length,height){
 for(let j=0;j<7;j++){
   const a=j/7,b=(j+1)/7;
   const at=(s,t)=>{
     const [x,,z]=point(s*width*(.69+.67*t),t*length);
     return [x,height(x,z)+.027,z];
   };
   const value=(t,u)=>new T.Color(.91,.42,.09).multiplyScalar((1-t)**1.64*u);
   for(const s of [-1,1]){
     const inside=s*.081;
     p.quad(at(inside,a),at(inside,b),at(s,b),at(s,a),value(a,.65),0);
     p.quad(at(0,a),at(inside,a),at(inside,b),at(0,b),value(a,.18),value(b,.18));
   }
 }
}

function lamplight(scene,houses,height){
 const [rand]=sampler(1559),halo=glow(scene);
 const groups=Array.from({length:3},()=>({glass:new Paint(),spill:new Paint(),wicks:[]}));
 // A few unevenly cut squares pick up the first light, sash and mullion
 // remain dark. Spread the lighting of the hearths over part of an hour.
 for(const {P,q,m,h,x,z} of houses){
   const near=abs(x)<36&&z>=-38&&z<32;
   const group=groups[Math.floor(rand(0,3))];
   for(const side of [-1,1]){
     const lit=rand(0,1)<.5?-1:1;
     for(const k of [-1,1]){
       if(k!==lit&&rand(0,1)<.73)continue;
       const u=.58*q*k,centre=h*.55;
       const glass=(a,b)=>P(u+a,b,side*(m+.037));
       for(const v of [-1,1]){
         const left=v<0?-.122*q:.029,right=v<0?-.029:.122*q;
         const step=(centre-.76)/2;
         for(const [bottom,top] of [[.76,.76+step-.012],[.76+step+.012,centre-.025],[centre+.025,h*.7-.033]]){
           if(top<=bottom)continue;
           const c=new T.Color(0xffbf57).multiplyScalar(rand(.45,1.06));
           group.glass.quad(glass(left,bottom),glass(right,bottom),glass(right,top),glass(left,top),c,c.clone().multiplyScalar(.57));
         }
       }
       if(!near)continue;
       group.wicks.push(...P(u+.057,.83+.27*(h*.7-.76),side*(m+.135)));
       if(height)reflection(group.spill,(a,b)=>P(u+a+.19*b,0,side*(m+.06+b)),q*.235,rand(1.09,2.38),height);
     }
     if(!near)continue;
     // Small lozenges between the horizontal bars on the side wall.
     const t=.65*m*(rand(0,1)<.46?lit:0);
     for(const v of [-1,1])for(let j=0;j<4;j++){
       const low=(.35+j*.0825)*h+.016,high=low+h*.0825-.035;
       const pane=(a,b)=>P(side*(q+.047),b,t+v*a);
       group.glass.quad(pane(.022,low),pane(.205,low),pane(.205,high),pane(.022,high),
         new T.Color(0xf19e34).multiplyScalar(rand(.51,1.12)),0x945020);
     }
   }
 }
 const props={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
 const lights=groups.map(({glass,spill,wicks})=>[
   glass.mesh(scene,'Blyinfattat glas',props),spill.mesh(scene,'Ljus i snön',props),halo(wicks,2.1)
 ]);
 const fire=scene.getObjectByName('Le feu'),candle=scene.getObjectByName('Ljusveken');
 const points=[];
 if(fire){
   const {x,y,z}=fire.position;
   const embers=halo([x,y+.38,z],3.76);points.push([embers,.16,.34]);
   if(height){
     const marks=new Paint();
     for(const d of [-1,1])reflection(marks,(a,b)=>[x+a*1.52,0,z+d*b],.95,1.72,height);
     points.push([marks.mesh(scene,'Glöd vid värdshuset',props),.25,.44]);
   }
 }
 if(candle){
   const {x,y,z}=candle.getWorldPosition(new T.Vector3());
   points.push([halo([x,y+.034,z],1.46),.18,.4]);
   // A stray glint on the loaf, the oak table and the two bowls.
   const pool=new Paint();
   const edge=i=>[x+.59*cos(i*PI/10),y-.513,z+.223+.394*sin(i*PI/10)];
   for(let i=0;i<20;i++)pool.tri(edge(i),edge(i+1),[x,y-.513,z+.225],0,0xff8e26);
   points.push([pool.mesh(scene,'Ljuset vid bordet',props),.054,.165]);
 }
 return lamps=>{
   lights.forEach(([glass,spill,wicks],i)=>{
     const k=smooth((lamps-i*.22)/.56);
     glass.visible=spill.visible=wicks.visible=k>.005;
     glass.material.opacity=k*.92;spill.material.opacity=k*.45;wicks.material.opacity=k*.19;
   });
   for(const [o,lo,hi] of points)o.material.opacity=lo+hi*lamps;
 };
}

export function winterLight(scene,houses=[],height){
 const air=scene.userData.winterAir=new T.Vector3(1,1,1);
 const palette=[],seen=new Set();
 const land=new T.Color(),sky=new T.Color(),high=new T.Color(),interior=new T.Color();
 // Only the surfaces already in this winter scene are part of the panel.
 // Never recolour the shared visitor or the chalk marks from the book.
 scene.traverse(o=>{
   const mat=o.material;
   if(!mat?.color||seen.has(mat)||o.isPoints||o.name==='Le feu'||o.name==='Braises'||o.name==='Ljusveken')return;
   seen.add(mat);
   const tone=o.name==='Luft'?sky:o.renderOrder===-3||o.name==='Les cimes'?high:
     o.name==='Det brutna brödet'||o.name==='Dukat för två'?interior:land;
   palette.push([mat.color,mat.color.clone(),tone]);
 });
 const mist=weather(scene),lamps=lamplight(scene,houses,height),fire=new T.Color(1.54,.99,.56);
 let previous;
 return (hour=10.5)=>{
   const t=Number.isFinite(hour)?max(7,min(19,hour)):10.5;
   if(t===previous)return;
   previous=t;
   let j=1;while(t>hours[j].hour)j++;
   const a=hours[j-1],b=hours[j],u=smooth((t-a.hour)/(b.hour-a.hour));
   sky.lerpColors(a.sky,b.sky,u);land.lerpColors(a.land,b.land,u);high.lerpColors(a.high,b.high,u);
   const warmth=a.lamps+(b.lamps-a.lamps)*u;
   interior.copy(land).lerp(fire,.17+.59*warmth);
   air.set(high.r,high.g,high.b);
   for(const [color,base,tone] of palette)color.copy(base).multiply(tone);
   mist(a,b,u,t);
   lamps(warmth);
 };
}
