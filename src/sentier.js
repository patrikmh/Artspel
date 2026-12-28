import {Paint,glaze,sampler,tint} from './pigment.js';
import {bristleGround} from './pleinair.js';
import {bend} from './breeze.js';
const {sin,cos,min,max,hypot,PI,abs}=Math,turn=2*PI,sat=x=>min(1,max(0,x));
const up=[0,1,0];

// The same signed edge describes the broad passages of violet, the verge
// and the shorter gestures scumbled over the ground.
export function makeShoreWalk(scene,{bank,height,colliders}){
  const [rand,choose]=sampler(1449);
  const ground=new Paint(),map=bristleGround(false);
  const stones=[0xb1a2cd,0xeca699,0xf5c591,0x8679a8,0xf2dfa8,0xd58475,0xa0b2bd];
  const lawn=[0x3e6069,0x5b7d67,0x7d995a,0xd5cf5a,0x97be3c,0x8697b4];
  const chalk=[0xe9f9e3,0xffdb94,0xffefd6,0xfffdb5,0xfcbb93];
  const roots=colliders.filter(a=>a.canopyRadius&&a.z>-33&&abs(a.x)<30);
  function mixed(x,z){
    const d=bank(x,z),v=abs(x);
    const hint=sin(x*1.6+z*2.7)*.14+.047*sin(x*5.87+cos(6*z));
    const ring=abs(d-3.52)-1.39,exit=z<-19?v-2.98:19;
    const track=min(ring,exit,v>16&&v<22?abs(z+6)-1.16:10)+hint;
    const m=.31*cos(x*.55-z*1.6+sin(x*2.3))+.29*sin(.76*x+z*.51)+.21*cos(z*3.4+x*2.31);
    // Blue reflected light at the roots. Cast shadows are a separate moving glaze.
    let shadow=0;
    for(const tree of roots){
      const u=x-tree.x,v=z-tree.z,r=tree.canopyRadius;
      shadow=max(shadow,sat(1-(u*u+v*v)/(r*r*2.7)));
    }
    const sun=sat(.57+m-.75*shadow);
    const blue=tint(0x515781,0xa38bb0,sat(1-shadow));
    const path=tint(blue,0xffdb93,sun),lawn=tint(0x304c64,0xa8b83e,sun);
    const grass=tint(0x1e4957,lawn,sat(d*.85));
    const c=tint(grass,path,sat(.49-1.6*track));
    return {p:[x,min(height(x,z),d*.32),z],c,track,sun};
  }
  // An open cut-out in the land leaves space for the mirrored geometry.
  let prev;
  for(let z=-30;z<=36;z+=.5){
    let row=[];
    for(let i=0;i<=152;i++){
      const x=-38+i*.5,m=row[i]=mixed(x,z);
      if(!prev||!i||bank(x,z)<-1.13)continue;
      const a=prev[i-1],b=prev[i],d=row[i-1],k=ground.v.length/3;
      for(const point of [a,b,m,d])ground.vtx(point.p,point.c);
      ground.ids.push(k,k+1,k+3,k+3,k+1,k+2);
    }
    prev=row;
  }
  const face=glaze(ground.mesh(scene,'Sentier des deux rives'),map,2.13,1.39);
  // Bend the grain around the walk without a polar seam or singularity.
  const g=face.geometry.attributes;
  for(let i=0;i<g.uv.count;i++){
    const x=g.position.getX(i),z=g.position.getZ(i);
    g.uv.setXY(i,.48*x+.19*cos(.61*z)+.073*sin(1.12*x+z),
      .45*z+.16*sin(.68*x+z*.61)+.025*cos(z*3));
  }

  const motion=[];
  const point=(x,z,y=.345)=>[x,y,z];
  const petals=[0xf1dfdc,0xeaafcd,0xeccd8a,0xb7afdb,0xd48957];
  for(let sector=0;sector<9;sector++){
    const gravel=new Paint(),light=new Paint(),bloom=new Paint();
    const exit=sector===8;
    for(let i=0;i<490;i++){
      const a=turn*(sector+rand(0,1))/8,rad=rand(17.92,22.94);
      const x=exit?rand(-3.33,3.33):rad*cos(a),z=exit?rand(-29.92,-20.4):rad*sin(a)/.93-2;
      if(bank(x,z)<2.33||abs(z+6)<1.17&&abs(x)<17)continue;
      const {track,c,sun}=mixed(x,z);
      const angle=(exit?.5*PI:a+PI*.5)+rand(-.34,.34);
      const verge=track>-.21;
      const c1=choose(track>.1?lawn:stones);
      for(let j=0;j<4;j++){
        const u=x+rand(-.14,.14),v=z+rand(-.13,.13),dir=angle+rand(-.47,.47);
        const l=rand(.038,.24),w=rand(.007,.052),y=.344+j*.0015;
        const k=tint(c,j%2?c1:choose(track>.23?lawn:stones),rand(.29,.83));
        const end=point(u+l*cos(dir),v+l*sin(dir),y);
        gravel.dash(point(u,v,y),end,w,k,rand(.003,w),tint(c,k,.34),up);
        if(!j)gravel.dash(point(u-w*sin(dir),v+w*cos(dir),y+.001),end,w*.21,tint(k,choose(chalk),.59),.002,k,up);
      }
      if(verge){
        // A broken edge where the last ochre touches meet the grass.
        for(let j=0;j<4;j++){
          const u=x+rand(-.07,.07),v=z+rand(-.07,.07);
          const lean=rand(-.16,.19);
          bloom.dash(point(u,v),point(u+lean,v+rand(-.13,.12),rand(.383,.51)),.019,choose(lawn),.002,choose(lawn));
        }
      }else if(i%3===0){
        const hue=choose(petals);
        for(let j=0;j<3;j++){
          const u=x+rand(-.13,.13),v=z+rand(-.14,.14);
          const b=rand(.017,.041),l=rand(.023,.055);
          bloom.tri(point(u-b,v,.351),point(u,v+l,.353),point(u+b,v,.365),hue,choose(chalk));
          bloom.tri(point(u-b,v,.351),point(u,v-l,.358),point(u+b,v,.365),tint(hue,0x773b86,.51),hue);
        }
      }
      if(i%4||sun<.33)continue;
      const tintLight=choose(chalk);
      for(let j=0;j<10;j++){
        const u=x+rand(-.21,.23),v=z+rand(-.22,.19);
        light.dash(point(u,v,.354),point(u+rand(.031,.28),v+rand(-.021,.17),.355),rand(.009,.051),tintLight,.014,choose(chalk),up);
      }
    }
    glaze(gravel.mesh(scene,'Poussière de la berge'),map,1.63,1.41);
    glaze(bloom.mesh(scene,'Fleurs sur le sable'),map,1.43,1.41);
    const m=light.mesh(scene,'Soleil entre les branches',{transparent:true,opacity:.46,depthWrite:false,forceSinglePass:true});
    const sway=bend(m,(x,y,z)=>.16+.041*sin(3*x-z));
    motion.push({m,sway});
  }
  return (t,camera)=>{
    for(const {m,sway} of motion){
      m.visible=!camera||m.geometry.boundingBox.distanceToPoint(camera.position)<19;
      if(m.visible)sway(t,camera?.position);
    }
  };
}
