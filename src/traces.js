import {onIce} from './december.js';
import * as T from 'three';
import {makeStir} from './strokes.js';
const {min,max,sin,cos,hypot,PI}=Math;
const sat=v=>min(1,max(0,v));

// Pigment trails and skate marks follow distance travelled. In the snow
// each boot leaves an impression at the corresponding heel strike.
export function makeTraces(scene,world,stage){
  if(![1,2,3].includes(world))return null;
  if(world===1&&stage.brushed)return makeStir(scene,stage);
  const snow=world===3,water=world===2;
  const count=snow?56:water?8:11,spacing=snow?.58:water?.61:.36;
  const canvas=document.createElement('canvas');
  canvas.width=128;canvas.height=256;
  const g=canvas.getContext('2d');
  if(snow){
    for(const [x,y,w,h,tone] of [[56,93,42,66,'#fff8df'],[57,192,34,32,'#fff8df'],
        [67,101,44,69,'#b7b2a1'],[68,197,35,32,'#b7b2a1'],
        [66,91,36,60,'#76776b'],[66,191,30,27,'#76776b'],
        [62,85,33,51,'#8b887c'],[63,188,28,21,'#8b887c']]){
      g.fillStyle=tone;g.beginPath();g.ellipse(x,y,w,h,0,0,2*PI);g.fill();
    }
    for(let i=0;i<58;i++){
      const n=20+42*(1+sin(i*13.9)),y=21+103*(1+cos(i*13.28));
      g.fillStyle=i%3?'#dcdac879':'#fffad3bd';g.fillRect(n,y,1+i%6,1+i%5);
    }
  }else if(water){
    g.scale(1,2);
    for(let i=0;i<54;i++){
      const a=i*2.39,b=24+i*.62;
      g.lineWidth=i%3?.79:1.55;
      g.strokeStyle=['#a3d8d1','#eeefbb','#718ba5','#c6bdff','#83baa0','#fbd5c3'][i%6];
      g.beginPath();g.arc(64,64,b,a,a+.064+.33*(.5+.5*sin(i*.36)));g.stroke()
    }
  }else{
    g.lineCap='round';
    for(let i=0;i<5;i++){
      const offset=11+22*i;
      for(const [d,w,c] of [[3,21,'#112650'],[1,16,['#579baf','#c09436','#5279bb','#8fbacc','#e5b441'][i]],
          [-4,3.8,'#ffe9a1'],[4,2.1,'#758cbf']]){
        g.beginPath();g.lineWidth=w;g.strokeStyle=c;
        g.moveTo(offset+d,240-25*cos(i));g.bezierCurveTo(offset+d+21,165,offset+d-20,96,offset+d,31+21*cos(i));g.stroke()
      }
    }
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const items=Array.from({length:count},()=>{
    const geom=new T.PlaneGeometry(1,1,snow?2:6,snow?4:9);
    const mat=new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,map,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
    const mesh=new T.Mesh(geom,mat);
    scene.add(mesh);mesh.frustumCulled=false;mesh.visible=false;
    mesh.name=snow?'Prints in the snow':water?'Ripples':'Whirl of paint';
    mesh.renderOrder=water?4:1;mat.forceSinglePass=true;
    return {mesh,age:99};
  });
  let x0,z0,rest=0,index=0;
  function place(t,x,z,dx,dz,side){
    if(water&&stage.wet&&!stage.wet(x,z))return;
    const hand=(side??index%2)*2-1,offset=side===undefined?.11*hand:0;
    const slot=items[index++%count];
    slot.x=x-dz*offset;slot.z=z+dx*offset;
    slot.axis=Math.atan2(dz,dx);slot.hand=hand;slot.age=0;slot.born=t;
    slot.ice=snow&&onIce(slot.x,slot.z);
    slot.mesh.visible=true;
    if(snow)slot.mesh.material.color.setHex(slot.ice?0xccf7ff:0xffffff);
  }
  function tick(t,x,z,footprints){
    if(x0===undefined){x0=x;z0=z}
    const X=x-x0,Z=z-z0,ds=hypot(X,Z);
    if(ds>4){rest=0}
    else if(snow&&footprints&&!onIce(x,z)){
      rest=0;
      for(const foot of footprints)place(t,foot.x,foot.z,-sin(foot.angle),-cos(foot.angle),foot.side);
    }else if(ds>.0001){
      const dx=X/ds,dz=Z/ds;
      for(let f=spacing-rest;f<=ds;f+=spacing)place(t,x0+dx*f,z0+dz*f,dx,dz);
      rest=(rest+ds)%spacing;
    }
    x0=x;z0=z;
    for(const it of items){
      const {mesh,x,z,axis,hand,born,ice}=it;
      if(!mesh.visible)continue;
      const life=snow?(ice?5:21):water?1.95:1.26;
      const u=sat((t-born)/life);
      if(u>=1){mesh.visible=false;continue}
      mesh.material.opacity=snow?(ice?.48:.76)*(1-u**3):water?.83*(1-u)**1.35:.98*(1-u*u);
      if(snow&&it.age!==0)continue;
      const {position:p,uv}=mesh.geometry.attributes;
      for(let j=0;j<p.count;j++){
        const a=uv.getX(j)-.5,f=uv.getY(j);
        let px,pz,lift;
        if(water){
          const width=.54+u*2.75;
          px=x+a*width;pz=z+(f-.5)*width;lift=.047;
        }else if(snow){
          const theta=axis-.13*hand,l=(f-.5)*(ice?.48:.306),w=a*(ice?.052:.161);
          px=x+l*cos(theta)-w*sin(theta);pz=z+l*sin(theta)+w*cos(theta);lift=.03
        }else{
          const theta=axis+hand*(.84+u*3.1+(f-.5)*2.1),radius=.16+u*.36+.052*f+a*.10;
          px=x+radius*cos(theta)+.19*u*u;pz=z+radius*sin(theta);
          lift=.083+.08*sin(f*PI)+u*(.24+.42*f)+a*.063;
        }
        p.setXYZ(j,px,(water?.043:stage.height(px,pz))+lift,pz);
      }
      it.age=t-born+.001;p.needsUpdate=true;
    }
  }
  tick.clear=()=>{x0=undefined;rest=index=0;for(const it of items)it.mesh.visible=false};
  return tick;
}

// Light suspended in the air near the player. The plane of focus is at the
// wool of the scarf. Grains in front of it become soft discs on the lens.
export function makeDust(){
  const grain=new T.Vector3();
  const sprite=document.createElement('canvas');sprite.width=sprite.height=64;
  const ctx=sprite.getContext('2d'),h=ctx.createRadialGradient(32,32,0,32,32,32);
  for(const [t,col] of [[0,'#fffae2'],[.11,'#ffedc8ef'],[.29,'#ffeab684'],[.64,'#ffdda850'],[1,'#f69d5600']])h.addColorStop(t,col);
  ctx.fillStyle=h;ctx.fillRect(0,0,64,64);
  return function(g,w,h,t,cam){
    g.save();g.globalCompositeOperation='lighter';
    for(let i=0;i<254;i++){
      const x=-5+(i*3.4839%10)+.24*sin(.46*t+i*14.6),z=-10.64+(i*9.9447%25.6)+.37*cos(t*.27+i*14);
      const y=.18+(i*1.781%4.62)+.22*sin(t*.54+i*.73);
      const depth=-grain.set(x,y,z).applyMatrix4(cam.matrixWorldInverse).z;
      if(depth<.62||depth>10.9||y<=0)continue;
      grain.applyMatrix4(cam.projectionMatrix);
      if(Math.abs(grain.x)>1.04||Math.abs(grain.y)>1.04)continue;
      const r=h*.0031*(.97+(i%6)*.23)*max(.78,3.2/depth);
      const beam=.31+.55*sat(1.43-Math.abs(x*.29+z-4.4+y*.42));
      g.globalAlpha=beam*(.60+.39*cos(.9*t+2*i))*sat((11-depth)*.32)*min(1,depth*.37);
      g.drawImage(sprite,(grain.x+1)*w*.5-r,(1-grain.y)*h*.5-r,r*2,r*2);
    }
    g.restore()
  }
}
