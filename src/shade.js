import * as T from 'three';
import {castVector,portions} from './heures.js';
// A soft silhouette projected along the side light, draped over the terrain.
// Unlike a single round decal, the shadow swings with the visitor's stride.
export function makeGrounding(){
 const atlas=document.createElement('canvas');atlas.width=192;atlas.height=384;
 const g=atlas.getContext('2d');
 for(let i=0;i<30;i++){
   const k=i*.21;
   g.fillStyle='rgba(8,7,23,.046)';
   function oval(x,y,w,h,ang=0){
    g.beginPath();g.ellipse(x,y,w+k,h+k,ang,0,Math.PI*2);g.fill()
   }
   oval(96,48,21,32);
   oval(96,108,33,45);
   oval(96,169,32,63);
   oval(96,217,40,47);
   oval(82,291,10,65);oval(110,291,10,65);
   oval(125,155,13,64,-.09);oval(66,151,12,59,.11);
   oval(77,351,14,18,.21);oval(114,350,13,19,-.25);
   oval(56,130,8,66,.31)
 }
 // Broken strokes in the valley shadow. Keep some light between the hairs.
 const oil=document.createElement('canvas');oil.width=192;oil.height=384;
 const brush=oil.getContext('2d');brush.drawImage(atlas,0,0);
 brush.globalCompositeOperation='source-atop';
 for(let i=0;i<74;i++){
   const k=i*12.7,x=3+(i*137)%183,y=(i*313)%384;
   brush.beginPath();brush.moveTo(x,y);
   brush.quadraticCurveTo(x+Math.sin(k)*26,y-25,x+Math.cos(k)*8,y-104);
   brush.strokeStyle=['#14387297','#392d6c95','#040d36eb','#435581a3'][i%4];
   brush.lineWidth=2+(i*13)%6;brush.stroke()
 }
 const oilShadow=new T.CanvasTexture(oil);oilShadow.colorSpace=T.SRGBColorSpace;
 const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;
 const geo=new T.PlaneGeometry(1,1,6,18);
 const surface=new T.MeshBasicMaterial({transparent:true,map,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const body=new T.Mesh(geo,surface);body.frustumCulled=false;
 const positions=geo.attributes.position,uv=geo.attributes.uv;
 const chin=new T.Vector3(),gap=new T.Vector3(),other=new T.Vector3();
 let sx=0,sz=0,lag=0,previous=-1;
 function update(state,stage,velocity,dt,visible,hero){
   const {world,x,z}=state;
   body.visible=visible;
   if(!visible)return;
   const dream=world===5,bridge=world===2&&stage.onPont?.(x,z);
   surface.map=world===1||world===2?oilShadow:map;
   // In the slow half of the coast the shadow retains the previous instant.
   // The sundial releases it. Its feet catch up as local time converges.
   if(previous!==world||Math.hypot(sx-x,sz-z)>4){sx=x;sz=z;lag=0}
   const stretched=dream&&!state.discoveries?.[5];
   lag+=((stretched?1:0)-lag)*(1-Math.exp(-dt*3));
   const catchup=1-Math.exp(-dt*(x< -3?1.17:x>3?5:2.3));
   sx+=(x-sx)*catchup;sz+=(z-sz)*catchup;previous=world;
   // The borrowed shadow points east in all three hours, even at night.
   const borrowed=dream&&state.hour?.phase>=2&&state.hour.phase<5;
   let cast=borrowed?(state.hour.phase===2?1:-.32):dream?1:world?-1:1;
   const span=dream?4.03:world?1.86:3.74;
   // The boots and head drive the silhouette. An independent shadow
   // clock would drift out of step on a slope or after a short stop.
   let s=0;
   chin.set(0,0,0);
   if(hero?.silhouette){
     const {boots,head}=hero.silhouette;
     head.getWorldPosition(chin).sub(hero.root.position);
     boots[1].getWorldPosition(gap).sub(boots[0].getWorldPosition(other));
     const yaw=hero.root.rotation.y;
     const step=gap.z*Math.cos(yaw)+gap.x*Math.sin(yaw);
     s=Math.max(-.31,Math.min(.31,.43*step));
   }
   let length=span*(world?1:.94+.06*Math.cos(z*1.04));
   surface.opacity=world?.50:.44+.15*Math.cos(z*1.05-.7);
   let turn=borrowed?(state.hour.phase===2?-.23:-.93):dream?.52:world?.33:-.26;
   if(world===2&&stage.light){
     const weights=portions(stage.light);
     cast=turn=surface.opacity=0;
     for(let k=0;k<4;k++){
       cast+=castVector[k][0]*weights[k];turn+=castVector[k][1]*weights[k];
       surface.opacity+=[.46,.24,.63,.54][k]*weights[k];
     }
     const projection=Math.hypot(cast,turn);
     length=projection*2.17;
     if(projection>0){cast/=projection;turn/=projection}
   }
   if(world===1)surface.opacity=.74;
   if(dream)surface.opacity=.81;
   for(let i=0;i<positions.count;i++){
    const u=uv.getX(i)-.5,v=uv.getY(i),stride=Math.max(0,1-v*3.1)*s*Math.sign(u);
    const along=(v-.088)*length+stride,w=u*1.52;
    const memory=dream?lag*Math.min(1,Math.max(0,v-.08)*1.46):0;
    const lean=v*v;
    const px=x+cast*along-turn*w+(sx-x)*memory+chin.x*lean;
    const pz=z+turn*along+cast*w+(sz-z)*memory+chin.z*lean;
    const edge=bridge?Math.max(-7.14,Math.min(-4.86,pz)):pz;
    positions.setXYZ(i,px,stage.height(px,edge)+(world?.047:.027),edge)
   }
   positions.needsUpdate=true
 }
 return {body,update}
}
