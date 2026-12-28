import * as T from 'three';
import {Paint,glaze,sampler,tint,add} from './pigment.js';
import {bend} from './breeze.js';
import {bristleGround} from './pleinair.js';
const {sin,cos,min,max,abs,PI,floor}=Math,sat=a=>min(1,max(0,a));
const up=[0,1,0];
const deck=x=>2.79-2.53*(x/11.4)**2;
export const bridgeHeight=x=>abs(x)<11.4?deck(x):.26+.08*(abs(x)-11.4)/5.6;
const mint=[0x86bbaa,0x68b6a4,0x8db59f,0x91b69d,0x83a4aa,0x77bbb6];
const glints=[0xc3eecc,0xffefb8,0xe9eab0,0x95d3ce,0xe1ecbf,0xa9d1c5];
const deep=[0x305672,0x34407a,0x3e756a,0x434d80,0x4c6886];
const sky=[0x98b5ce,0x998cc1,0x9fc3be,0x6f91b8,0x73a7b3];
const pink=[0xc899dc,0xfecccb,0xe8c2f5,0xf5aac0,0xf6e0d8];

// Each surface carries its brushwork along the grain of the timber. Keep
// the coordinates continuous over the crown, and through the curved joints.
export function makeBridge(scene,colliders,onPont){
 const [r,pick]=sampler(190007),grain=bristleGround(true);
 const boards=new Paint(),wood=new Paint(),accents=new Paint(),caustics=new Paint();
 const uv=[],flicker=[],objects=[],reflections=[];
 function woodFace(a,b,c,d,first,last,s,t,h,w){
   wood.quad(a,b,c,d,first,last);
   uv.push(s,h,s,w,t,w,t,h);
 }
 function place(mesh,reflect=true){
   objects.push(mesh);
   if(reflect){
     const m=new T.Mesh(mesh.geometry,mesh.material.clone());
     m.material.color.multiply(new T.Color(0xa6b3db));m.scale.y=-1;m.name='Reflet · '+mesh.name;
     m.layers.set(4);scene.add(m);reflections.push(m);
   }
   return mesh;
 }
 // Worn edges pick up broken gold light. The rail and posts cast
 // moving shadows across these boards in ombres.js.
 function sun(x,z){
   const foliage=.5+.24*sin(x*3.4+sin(z*4.52))+.16*cos(x*7.7-z*5.61)+.25*sin(x*1.03-1.6*z);
   const overhead=sat((abs(x)-6)*.43);
   return sat(.73+.24*sin(x*1.24+2.7*z)+.14*sin(z*9-x*3)-.19*abs(z+6)
     -.48*foliage*overhead);
 }
 const under=new Paint(),joins=[];
 for(let i=0;i<48;i++)joins.push(-11.4+i*11.4/48);
 for(let i=0;i<=48;i++)joins.push(i*11.4/48);
 for(let i=1;i<=21;i++){const x=11.4+i*5.6/21;joins.push(x);joins.unshift(-x)}
 const timber=[0x85a695,0x9bb7a5,0xa0b393,0x729d94,0x84a498,0x92abaa];
 for(let i=1;i<joins.length;i++){
   const x0=joins[i-1],x1=joins[i],x=(x0+x1)*.5;
   const light=tint(pick(timber),pick([0xf7de9a,0xdbe0b2,0xfbc191,0xb3dac0]),r(.08,.51));
   const cold=tint(pick(deep),pick(sky),.33);
   const cuts=[-7.17,-7.08,-7,-6.91,-6.83,-6.68,-6.54,-6.43,-6.35,-6.25,-6.17,-6,-5.85,-5.7,-5.54,-5.37,-5.22,-5.11,-4.94,-4.83];
   for(let j=1;j<cuts.length;j++){
     const v=cuts[j-1],w=cuts[j],y0=bridgeHeight(x0),y1=bridgeHeight(x1);
     const tone=z=>tint(cold,light,sun(x,z)*r(.87,1));
     boards.quad([x0,y0,v],[x1,y1,v],[x1,y1,w],[x0,y0,w],tone(v),tone(w));
   }
   // The shaded underside is a separate skin. The sunlit face may never
   // bleed through when the view is low or when seen in the reflection.
   const a=bridgeHeight(x0)-.107,b=bridgeHeight(x1)-.107;
   under.quad([x0,a,-7.16],[x1,b,-7.16],[x1,b,-4.84],[x0,a,-4.84],
     tint(0x273b63,0x598084,.39+.28*sin(2.73*x)),tint(0x334a6b,0x628e99,.43+.25*cos(3.21*x)));
   const at=(d,z,h)=>[x0+d,bridgeHeight(x0+d)+h,z];
   for(const z of [-7.17,-4.83]){
     boards.quad([x0,bridgeHeight(x0)-.12,z],[x1,bridgeHeight(x1)-.12,z],[x1,bridgeHeight(x1),z],[x0,bridgeHeight(x0),z],pick(deep),light);
   }
   // The edge is two strokes of different length. No black outlines.
   boards.quad(at(0,-7.14,.0015),at(.012,-7.14,.0015),at(.008,-4.88,.0015),at(0,-4.88,.0015),tint(cold,0x323060,.51));
   const mid=r(-6.51,-5.5);
   boards.dash(at(.019,mid-.52,.003),at(.022,mid+r(.12,.64),.003),r(.005,.012),tint(light,0xffeeb1,.27),.001,light,up);
   for(let j=0;j<20;j++){
     const u=r(.028,x1-x0-.03),z=r(-7.12,-4.96),end=min(-4.84,z+r(.026,.38));
     const h=r(.003,.006),c=tint(sun(x,z)>.52?light:cold,pick(j%3?sky:glints),r(.13,.62));
     boards.dash(at(u,z,h),at(u+r(-.033,.033),end,h),r(.004,.033),c,.002,tint(c,light,.41),up);
   }
   for(let z of [-6.94,-5.06]){
     const v=at(x-x0,z,.0065);
     boards.oval(...v,.019,.005,.021,0x45566c,5);
     boards.dash(add(v,-.016,.005,-.004),add(v,.007,.005,-.012),.006,0xdecd9c,.003,0xa59074,up);
   }
 }
 const floorMesh=glaze(boards.mesh(scene,'Lattes · lumière oblique'),grain,2.1,1.42);
 const coord=floorMesh.geometry.attributes.uv.array;
 for(let i=0;i<coord.length;i+=2){
    const u=coord[i];coord[i]=coord[i+1];coord[i+1]=u;
 }
 place(floorMesh,false);
 place(glaze(under.mesh(scene,'Reflets sur les solives'),grain,2.1,1.35));
 // Curved rails and three girders under the deck. Separate facets receive
 // reflected sky, yellow-green sky light and blue light from the water.
 const profile=[[-1,-.66],[-1,.54],[-.83,.88],[-.42,1],[.48,1],[.96,.79],[1,.47],[1,-.74],[.78,-1],[-.74,-1]];
 function span(z,h,w,d,beam){
   const rows=profile.length;
   for(let i=-40;i<40;i++){
     const x=i*.285,y=(i+1)*.285;
     const tone=tint(beam?0x365679:0x43888e,pick(mint),beam?r(.03,.16):r(.09,.53));
     const low=pick(deep),lit=tint(pick(mint),pick(glints),r(.23,.72));
     const pt=(a,k)=>[a,deck(a)+h+profile[k][1]*d,z+profile[k][0]*w];
     for(let j=0;j<rows;j++){
       const k=(j+1)%rows;
       const t=l=>l<2?tint(low,tone,.31):l<6?lit:l<8?tone:tint(low,0x273669,.38);
       woodFace(pt(x,j),pt(x,k),pt(y,k),pt(y,j),t(j),t(k),x/2.1,y/2.1,(j*.077+z),(j*.077+z)+.071);
     }
     if(z===-6)continue;
     // Bristle edges come and go on the sunward face. Below the arch
     // broken pieces of water light travel together across the beams.
     for(const side of [-1,1]){
       for(let j=0;j<(beam?5:3);j++){
         const a=x+r(.005,.11),b=min(11.4,a+r(.062,.35));
         const offset=h+d*r(-.64,.42),depth=z+(w+r(.001,.006))*side;
         const start=[a,deck(a)+offset,depth],end=[b,deck(b)+offset+r(-.023,.022),depth];
         const c=pick(j%3===0?glints:j%3===1?sky:deep);
         const target=beam&&j===0?caustics:accents;
         if(target===caustics)flicker.push([a,z,target.v.length/3]);
         target.dash(start,end,r(.004,beam?.043:.021),tint(tone,c,r(.25,.68)),r(.003,.014),tint(tone,c,.17));
       }
     }
     for(let j=0;j<3;j++){
       const a=x+r(.015,.23),b=min(11.4,a+r(.09,.38)),offset=r(-.41,.4)*w;
       accents.dash([a,deck(a)+h+d+.004,z+offset],[b,deck(b)+h+d+.004,z+offset+r(-.021,.02)],
         r(.006,.026),pick(j%2?mint:glints),.004,lit,up);
     }
   }
 }
 function upright(x,z,base,top,w,colour){
    const high=pick(mint);
    for(let i=0;i<8;i++){
      const side=(j,y)=>[x+w*cos(PI*j/4+PI/8),y,z+w*sin(PI*j/4+PI/8)];
      const l=.5+.47*sin(PI*i/4+PI/8);
      woodFace(side(i,base),side(i+1,base),side(i+1,top),side(i,top),tint(0x293968,colour,l),tint(colour,high,l),
        base/1.86,top/1.86,x+.048*i,x+.048*i+.043);
    }
    for(let j=0;j<11;j++){
      const a=r(0,PI*2),y=r(base,top-.12),pt=h=>[x+cos(a)*(w+.003),h,z+sin(a)*(w+.003)];
      accents.dash(pt(y),pt(min(top,y+r(.12,.65))),r(.007,.023),pick(j%3?sky:mint),.004,colour,[cos(a),0,sin(a)]);
    }
 }
 span(-6,-.23,.081,.17,true);
 for(const side of [-1,1]){
   const z=-6+side*1.17;
   span(z,-.18,.109,.19,true);span(z,.945,.09,.077,false);span(z,.315,.049,.043,false);
   colliders.push({x:0,z,w:22.7,d:.09,low:true});
   for(let i=-10;i<=10;i++){
     const x=i*1.14,y=deck(x);
     upright(x,z,y-.24,y+1.068,.084,0x477f79);
     // A stepped foot, a collar of faded viridian and weathered brass.
     for(let [a,b,w,c] of [[-.015,.127,.106,0x375c63],[.11,.146,.114,0x549489],[.997,1.056,.099,0x548276],[1.055,1.084,.109,0xa5bc88],[1.085,1.104,.083,0x678884]]){
        accents.pole([x,y+a,z],[x,y+b,z],w,c,w,8);
     }
     accents.oval(x,y+1.117,z,.087,.053,.087,0xb3ad6d,9);
     accents.oval(x,y+1.166,z,.059,.048,.059,0xac9f64,8);
     accents.oval(x-.014,y+1.187,z+.029,.025,.02,.025,0xffedb5,6);
     for(const s of [-1,1])for(const a of [.31,.949]){
       accents.oval(x,y+a,z+s*.092,.025,.024,.014,0x506365,6);
       accents.dash([x-.018,y+a+.009,z+s*.106],[x+.012,y+a+.017,z+s*.106],.006,0xfce6ae,.004);
     }
     if(abs(i)===6||abs(i)===9){
       upright(x,z,-.11,y-.19,.158,0x2d4d55);
       for(let s of [-1,1]){
         let u=x+s*(abs(i)===9?.62:1.04);
         accents.pole([x,.53*(y-.31),z],[u,deck(u)-.25,z],.081,0x375876,.09,7);
       }
       accents.pole([x,.07,z],[x,.16,z],.182,0x577575,.18,8);
       colliders.push({x,z,w:.26,d:.31});
     }
   }
 }
 // The steps leading up to the arch have shallower sides, sunk in grass.
 for(let sign of [-1,1])for(let i=0;i<9;i++){
   const a=sign*(11.4+i*5.6/9),b=sign*(11.4+(i+1)*5.6/9);
   for(let z of [-7.17,-4.83])accents.quad([a,-.12,z],[b,-.12,z],[b,bridgeHeight(b),z],[a,bridgeHeight(a),z],0x293856,0x578477);
 }
 const rails=wood.mesh(scene,'Le pont japonais',{map:grain});
 rails.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 rails.material.color.multiplyScalar(1.43);place(rails);
 place(glaze(accents.mesh(scene,'Les ors du pont'),grain,1.7,1.31));
 const gleam=place(caustics.mesh(scene,'Éclats sous le pont'),false);
 const attr=gleam.geometry.attributes.color,init=attr.array.slice();
 const sway=wisteria(scene,place,grain);
 return (t,s,cam,pond)=>{
   for(const ref of reflections)ref.visible=pond;
   sway(t,cam?.position);
   if(!cam||s.z===undefined)return;
   const f=sat((-6-s.z)/((cam.position.z-s.z)||.00001));
   const d=abs(s.z+(cam.position.z-s.z)*f+6);
   const alpha=onPont(s.x,s.z)||abs(s.x)>13?1:.13+.87*sat((d-1.11)*1.71);
   for(const m of objects){
     m.material.opacity=alpha;
     const faded=alpha<.97;
     if(m.material.transparent!==faded){
       m.material.transparent=faded;m.material.needsUpdate=true;
     }
     m.material.forceSinglePass=true;
     m.material.depthWrite=alpha>=.97;
     m.renderOrder=5;
   }
   if(pond){
     for(const [x,z,k] of flicker){
       const lum=.81+.32*sin(t*1.81+x*3.76+z+sin(x*4.17+t))+.17*cos(x*2.7-t*1.63);
       for(let j=3*k;j<3*k+12;j++)attr.array[j]=init[j]*lum;
     }
     attr.needsUpdate=true;
   }
 };
}

// Clustered racemes hang from a crooked network of woody stems. The
// standards are broader than the lower lips and fold back towards the sun.
function wisteria(scene,place,map){
 const [r,pick]=sampler(190108),p=new Paint(),iron=new Paint();
 const leaf=[0x88aa40,0x528959,0x487272,0x94b537,0x759341,0x68884c];
 const blooms=[0x5c4a99,0x8866a7,0x827bdd,0xa98ad7,0x4c519a,0x8870c3];
 const lips=[0xaaa0eb,0xd398d6,0xffd2ef,0xe3ccf6,0xb6bafd];
 const land=new Paint();
 for(const s of [-1,1]){
   for(let j=0;j<20;j++){
     const x=s*r(9.7,16.3),z=-6+(j%2?-1:1)*r(2.17,3.83),y=r(.25,.84);
     land.oval(x,.035,z,r(.58,1.22),y,r(.41,1.1),pick(deep),8);
     for(let k=0;k<95;k++){
       const a=r(0,6.283),d=r(.13,.96),u=x+cos(a)*d,v=z+sin(a)*d,h=y*(1-.5*d*d)+r(-.091,.15);
       land.dash([u,h-.17,v],[u+.18*cos(a),h+r(.021,.19),v+.12*sin(a)],r(.04,.13),pick(deep),.038,pick(leaf));
     }
   }
   for(const a of [9.18,11.38]){
     const x=s*a;
     iron.pole([x,4.04,-7.7],[x,4.04,-4.3],.08,0x71a287,.077,8);
     for(const side of [-1,1]){
       let z=-6+side*1.24;
       iron.pole([x,0,z],[x,4.21,z],.081,0x548278,.082,8);
       iron.pole([x,3.61,z],[x,4.03,z-side*.45],.048,0x5c885c,.03,7);
       let prev=[x,.13,z];
       for(let j=1;j<=27;j++){
         const pt=[x+.11*sin(.61*j),j*.15,z+.103*cos(.61*j)];
         iron.pole(prev,pt,.052-j*.001,0x73605c,.051-j*.001,5);prev=pt;
       }
     }
   }
   for(const side of [-1,1]){
     const z=-6+side*1.24;
     iron.pole([s*8.15,4.11,z],[s*13.06,4.11,z],.082,0x55795a,.083,7);
     for(let j=0;j<183;j++){
       const x=s*r(7.86,13.07),h=4.18+.26*sin(x*2.4)+r(-.22,.21),v=z+r(-.47,.5);
       const green=pick(leaf);
       for(let k=0;k<7;k++){
         const a=r(0,6.283),d=r(.19,.54);
         const pt=[x+cos(a)*d,h+r(-.19,.25),v+sin(a)*d];
         const root=[x,h-.1,v],mid=add(pt,-.12*cos(a),.045,-.12*sin(a));
         for(const wing of [-.091,.091]){
           p.tri(root,add(mid,-wing*sin(a),-.065,wing*cos(a)),pt,wing<0?pick(deep):green,wing<0?green:pick([0x9aba5e,0xb5c04b,0x82b252,0xd5cf69]));
         }
       }
       if(j%4)continue;
       const length=min(h-2.34,r(.42,1.47)),dir=r(-.2,.23),n=floor(7+length*8),seed=r(0,6.2),silk=pick(blooms);
       let prev=[x,h,v];
       for(let k=0;k<n;k++){
         const a=seed+k*2.4,f=(1+k)/n,w=.087*(1-.76*f*f),y=h-f*length;
         const tip=[x+dir*f+.063*sin(f*3+seed),y,v+side*(.142+f*.08)];
         p.dash(prev,tip,.008,0x50684c,.005,0xaeb469);
         for(let l=0;l<2;l++){
           const b=a+l*2.74,dx=w*cos(b),dz=w*sin(b),q=add(tip,dx*.85,.012,dz*.85);
           const left=add(q,-dz*.77,w*.82,dx*.8),right=add(q,dz*.83,w*.96,-dx*.89),high=add(q,dx*.62,w*1.15,dz*.61);
           const dark=pick(blooms),light=pick(lips);
           p.quad(tip,left,high,right,silk,light);
           p.tri(left,add(q,dx*.22,-w*.82,dz*.35),right,dark,pick(lips));
           p.dash(add(high,-dz*.5,0,dx*.5),high,w*.091,pick(pink),w*.22,light);
         }
         prev=tip;
       }
     }
   }
   // A scattering of fallen petals on both approaches.
   for(let i=0;i<164;i++){
      const x=s*r(7.54,13.6),z=-6+r(-1.065,1.065),d=r(.019,.082);
      const a=[x,bridgeHeight(x)+.011,z],b=[x+d,bridgeHeight(x+d)+.015,z+r(-.034,.046)];
      land.dash(a,b,d*.25,pick(blooms),d*.39,pick(lips),up);
   }
 }
 place(glaze(iron.mesh(scene,'Berceau'),map,1.47,1.37));
 place(glaze(land.mesh(scene,'Berges du pont'),map,2.1,1.42));
 const m=place(glaze(p.mesh(scene,'Glycines'),map,1.46,1.36));
 return bend(m,(x,y,z)=>.026+.19*sat((4.28-y)*.63));
}
