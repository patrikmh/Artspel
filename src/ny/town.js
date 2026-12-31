import * as T from 'three';
import {makeStuff,makeSky,makeHalos,loadSurfaces,Lamps,MAT} from './stuff.js';
import {Mason,dice} from './mason.js';
import {blocks,edges,ends,nodes,bounds,open,onRoad,toSegment,inside} from './plan.js';
import {houses,PARK,SQUARE,find} from './lots.js';
import {raise,rough,KERB,spot} from './houses.js';
import {pave,overlay,hatches,gutters,lids,setts} from './ground.js';
import {hang} from './neon.js';
import {signs} from './signs.js';
import signmap from './signmap.js';
import {assetURL} from '../assets.js';
import {makePlaces,gates,doors,things,spots} from './places.js';
import {Herd,lamppost,signal,hydrant,mailbox,ashcan,tank,tree,car} from './props.js';
// Puts the whole quarter together and keeps only as much of it in detail as
// the eye can use from where it stands.
const {max,min,abs,hypot,floor,ceil,PI,atan2,cos,sin,round}=Math;
export const MAIN=1,MIRROR=2;
const sheet=async name=>{const t=await new T.TextureLoader().loadAsync(assetURL(name));t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=6;return t};
// What the streets and the cellars are made of, fetched once for all of them.
export async function makeKit({lite=false,phone=false}={}){
  signs.use(signmap);const [surfaces,written,show,index]=await Promise.all([loadSurfaces(),sheet('ny-signs.webp'),sheet('ny-show.webp'),fetch(assetURL('folk/index.json')).then(r=>r.json())]);return {surfaces,signs:written,show,index,lite,phone};
}
export async function makeTown({lite=false,kit=null,pause=()=>{}}={}){
  kit??=await makeKit({lite});const {surfaces,signs:written,show}=kit,lamps=new Lamps(bounds,5),stuff=makeStuff(surfaces,lamps,{signs:written,show,lite}),scene=new T.Scene(),{u}=stuff;
  const floor_=gutters();u.uGutter.value=floor_;u.uGut.value.set(bounds.x0,bounds.z0,1/(bounds.x1-bounds.x0),1/(bounds.z1-bounds.z0));u.uMirrorOn.value=lite?0:1;
  const put=(g,m,mask=3)=>{const o=new T.Mesh(g,m);o.layers.mask=mask;o.matrixAutoUpdate=false;scene.add(o);return o};
  const floorMesh=put(pave().build(),stuff.ground,MAIN);floorMesh.frustumCulled=false;
  const over=stuff.own({GROUND:1},null,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});const marks=put(overlay().build(),over,MAIN);marks.frustumCulled=false;put(hatches().build(),over,MAIN).frustumCulled=false;
  // ——— A raster of where houses stand, for light and for elbows ———
  const cell=1,w=ceil((bounds.x1-bounds.x0)/cell),h=ceil((bounds.z1-bounds.z0)/cell),solid=new Uint8Array(w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)solid[j*w+i]=open(bounds.x0+(i+.5)*cell,bounds.z0+(j+.5)*cell)<0?1:0;
  for(const id of [PARK,SQUARE])for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(inside(blocks[id].pts,bounds.x0+(i+.5)*cell,bounds.z0+(j+.5)*cell))solid[j*w+i]=0;
  const clear=(x,z)=>{const i=floor((x-bounds.x0)/cell),j=floor((z-bounds.z0)/cell);return i>=0&&j>=0&&i<w&&j<h&&!solid[j*w+i]};
  await pause(.2);
  // ——— Street furniture ———
  const herds={};const herd=(k,g,reach,m=stuff.city,r=4,rough=null,split=26)=>herds[k]=new Herd(g,rough,m,{reach,radius:r,split});
  herd('lamp',lamppost(),230,stuff.city,5,lamppost(false),30);herd('signal',signal(),110);herd('hydrant',hydrant(),46,stuff.city,1.5);herd('mail',mailbox(),50,stuff.city,1.5);herd('can',ashcan(),46,stuff.city,1.5);herd('tank',tank(),260,stuff.city,7);
  for(let i=0;i<3;i++)herd('tree'+i,tree(11+i*7),95,stuff.tree,6);
  for(const k of ['sedan','coupe','truck','taxi'])herd(k,car(k),115,stuff.city,3.4,car(k,false),24);
  const r=dice(1943),obstacles=[],halo=[],warm=0xffc084;
  // Nobody parks in front of a club tonight, nor where somebody is working.
  gates();const kept=[...Object.values(doors).map(d=>[d.x,d.z,11]),[-103.2,-14.2,8],[-108.6,-9.6,8],[-72.8,-138,7],[-26.2,-191.5,6],[-99.6,-76.4,7],[-42.6,-222.4,6],[-30.8,124.6,6],[-77,7.2,8],[-93.2,-27.7,6],[-50.4,93.2,6]],vacant=(x,z)=>!kept.some(q=>hypot(q[0]-x,q[1]-z)<q[2]);
  for(const e of edges){
    const l=e.len,t=[(e.b[0]-e.a[0])/l,(e.b[1]-e.a[1])/l],n=[-t[1],t[0]],road=e.w/2-e.walk,at=(s,d)=>[e.a[0]+t[0]*s+n[0]*d,e.a[1]+t[1]*s+n[1]*d];
    const cut=id=>{const q=edges.filter(q=>q!==e&&(q.from===id||q.to===id));return q.length?max(...q.map(q=>q.w/2-q.walk)):2},c0=cut(e.from)+2.2,c1=l-cut(e.to)-2.2;if(c1-c0<4)continue;
    const gap=e.w>25?27:e.w<11?22:30,count=max(1,round((c1-c0)/gap*(e.w>25?2:1)));
    for(let i=0;i<count;i++){const s=c0+(c1-c0)*(i+.5)/count,d=(i%2?1:-1)*(road+.62),p=at(s,d);if(open(...p)<.35)continue;const turn=atan2(-n[1]*-Math.sign(d),n[0]*-Math.sign(d));herds.lamp.add(p[0],KERB,p[1],turn);obstacles.push([p[0],p[1],.26]);const a=[p[0]+cos(turn)*1.24,p[1]-sin(turn)*1.24];lamps.add(a[0],KERB+5.45,a[1],warm,e.w>25?330:240,e.w>25?29:24,{kind:1});halo.push({x:a[0],y:KERB+5.5,z:a[1],c:[.17,.115,.062],size:2.6})}
    // Parked for the night, nose to tail, with a gap where somebody left.
    const kinds=['sedan','sedan','coupe','truck','sedan','coupe'],paint=[0x0c0d0f,0x101a28,0x1c2a20,0x2a1210,0x23201c,0x3a3a38,0x14100e,0x0e1216,0x2c2a20];
    if(road>3.4)for(const side of e.kind==='narrow'?[1]:[1,-1]){let s=c0+3+r()*4;while(s<c1-4.5){if(vacant(...at(s+2.7,side*(road-1.12)))&&r()<.56){const k=r()<.05?'taxi':kinds[floor(r()*kinds.length)],p=at(s+2.7,side*(road-1.12+r()*.12)),turn=atan2(t[0]*side,t[1]*side);herds[k].add(p[0],0,p[1],turn+(r()-.5)*.03,1,k==='taxi'?0xe8a50a:paint[floor(r()*paint.length)]);obstacles.push([p[0],p[1],1.0,t[0],t[1],2.7])}s+=6.3+r()*.9}}
    const green=['Perry Street','Charles Street','West 11th Street','Waverly Place','Grove Street','Barrow Street','Washington Place','West 10th Street'].includes(e.name);
    if(green)for(const side of [1,-1])for(let s=c0+4+r()*7;s<c1-3;s+=9+r()*8){const p=at(s,side*(road+.7));if(obstacles.some(o=>hypot(o[0]-p[0],o[1]-p[1])<1.9&&o[2]<.5))continue;herds['tree'+floor(r()*3)].add(p[0],KERB,p[1],r()*6.28,.85+.4*r());obstacles.push([p[0],p[1],.2])}
    for(const [k,every,rad] of [['hydrant',70,.2],['can',26,.3],['mail',120,.3]])for(let s=c0+r()*every;s<c1;s+=every*(.7+.6*r())){const side=r()<.5?1:-1,p=k==='can'&&r()<.5?at(s,side*(e.w/2-.45)):at(s,side*(road+.55));if(obstacles.some(o=>o.length===3&&hypot(o[0]-p[0],o[1]-p[1])<1.2))continue;herds[k].add(p[0],KERB,p[1],atan2(-n[0]*side,-n[1]*side));obstacles.push([p[0],p[1],rad])}
  }
  // Two-colour signals on the corners of the big crossings.
  for(const [id,p] of Object.entries(nodes)){const l=edges.filter(e=>e.from===id||e.to===id);if(l.length<3||!l.some(e=>e.w>25))continue;for(const b of blocks)for(const k of b.kerb)if(hypot(k[0]-p[0],k[1]-p[1])<21&&r()<.6){const c=b.pts[b.kerb.indexOf(k)],d=hypot(c[0]-k[0],c[1]-k[1])||1,q=[k[0]+(c[0]-k[0])/d*.8,k[1]+(c[1]-k[1])/d*.8];herds.signal.add(q[0],KERB,q[1],r()*6);obstacles.push([q[0],q[1],.2]);lamps.add(q[0],KERB+3.6,q[1],0xff3018,3.2,7,{kind:2})}}
  await pause(.4);
  // ——— All that there is only one of ———
  const places=makePlaces(lamps,herds,obstacles);for(const g of places.near)put(g,stuff.city,3);put(places.far,stuff.city,3);
  await pause(.55);
  {const [x,z,a]=things.taxi;herds.taxi.add(x,0,z,a,1,0xe8a50a);obstacles.push([x,z,1.0,Math.sin(a),Math.cos(a),2.7])}
  // ——— Houses ———
  const lists=[];{let q=null;for(const e of houses){if(!q||q.block!==e.block||q.side!==e.side||q.w+e.w>46){q={block:e.block,side:e.side,w:0,list:[]};lists.push(q)}q.list.push(e);q.w+=e.w}}
  for(const q of lists){const m=q.list.map(e=>spot(e,e.w/2,0));q.x=m.reduce((a,p)=>a+p[0],0)/m.length;q.z=m.reduce((a,p)=>a+p[1],0)/m.length;q.r=q.w/2+3}
  // The far version, block by block, with a list of which part is whose.
  const fars=new Map(),ink=new Mason(1<<12);
  for(const b of blocks){const mine=lists.filter(q=>q.block===b.id);const packs=b.outer?mine.reduce((a,q,i)=>{(a[floor(i/7)]??=[]).push(q);return a},[]):[mine];
    for(const pack of packs){if(!pack.length)continue;const M=new Mason(1<<13);for(const q of pack){q.from=M.I.length;for(const e of q.list)rough(M,e);q.to=M.I.length}const g=M.build(),mirror=put(g,stuff.mirrored,MIRROR),g2=new T.BufferGeometry();for(const [k,a] of Object.entries(g.attributes))g2.setAttribute(k,a);g2.setIndex(g.index.clone());g2.boundingSphere=g.boundingSphere;const mesh=put(g2,stuff.city,MAIN);for(const q of pack)q.far={full:g.index.array,mesh,pack}}}
  const refit=far=>{const idx=far.mesh.geometry.index,a=idx.array;let n=0;for(const q of far.pack)if(!q.near?.visible){a.set(far.full.subarray(q.from,q.to),n);n+=q.to-q.from}idx.needsUpdate=true;far.mesh.geometry.setDrawRange(0,n);far.mesh.visible=n>0};
  for(const e of houses){if(e.H>13.5&&e.kind!=='row'&&e.seed%3===0){const p=spot(e,e.w*.5,-min(e.deep-1.6,4.5));herds.tank.add(p[0],KERB+e.H,p[1],e.seed)}
    // A lit shop lies on the wet pavement in front of it.
    if(e.shop>=0&&(e.seed%7)<5&&e.shop!==7){const p=spot(e,e.w*.45,1.0);lamps.add(p[0],KERB+1.7,p[1],0xffc489,7.5+e.w*.7,8.5,{kind:0})}
    if(e.kind==='theatre'){for(const k of [.25,.5,.75]){const p=spot(e,e.w*k,1.7);lamps.add(p[0],KERB+3.25,p[1],0xffd090,34,12,{kind:1});const q=spot(e,e.w*k,4.6);lamps.add(q[0],KERB+4.3,q[1],0xffcf9a,20,13)}}
    if(e.kind==='gas'){const p=spot(e,e.w*.52,-1.6);lamps.add(p[0],KERB+2.6,p[1],0xffeed0,22,11)}
    if(e.kind==='row'&&e.seed%4===0){const p=spot(e,e.w/e.bays*((e.stoop<0?0:e.bays-1)+.5),.6);lamps.add(p[0],KERB+e.ground+2.9,p[1],0xffb870,4.5,6)}
    if(e.board){const p=spot(e,e.w/2,1.4);lamps.add(p[0],KERB+e.H+1.0,p[1],0xffe0b0,11,9,{see:false})}
  }
  const neons=hang(lamps).map(g=>put(g,stuff.city,3));for(const l of lamps.list)if(l.neon)halo.push({x:l.x,y:l.y,z:l.z,c:[l.r,l.g,l.b].map(v=>v*.0042),size:2.4});
  for(const k in herds)scene.add(...herds[k].mesh());
  const sky=makeSky(stuff);scene.add(sky);const halos=makeHalos(stuff,halo);scene.add(halos);
  // What is all around, caught one side at a time, for glass and coach paint.
  const box=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),six=new T.CubeCamera(.3,220,box);six.layers.mask=2;let turn=0,seen=null;
  function probe(renderer,x,y,z,all=false){
    if(lite)return;if(six.coordinateSystem!==renderer.coordinateSystem){six.coordinateSystem=renderer.coordinateSystem;six.updateCoordinateSystem()}
    if(!turn){if(!all&&seen&&hypot(seen.x-x,seen.z-z)<9)return;seen={x,z};six.position.set(x,y,z);six.updateMatrixWorld(true)}
    const {uEnv,uEnvOn}=u,was=uEnvOn.value,map=uEnv.value,ey=u.uEye.value.clone();uEnvOn.value=0;uEnv.value=null;u.uEye.value.copy(six.position);const on=u.uMirrorOn.value;under(true);
    do{box.texture.generateMipmaps=turn===5;const c=six.children[turn];c.layers.mask=2;renderer.setRenderTarget(box,turn);renderer.render(scene,c);turn=(turn+1)%6}while(all&&turn);
    under(false);u.uEye.value.copy(ey);u.uMirrorOn.value=on;if(!turn){uEnv.value=box.texture;uEnvOn.value=1}else{uEnv.value=map;uEnvOn.value=was}renderer.setRenderTarget(null);
  }
  const under=yes=>{for(const k in herds)herds[k].under(yes)};
  const frustum=new T.Frustum(),PV=new T.Matrix4(),eye=new T.Vector3();let work=null,sifted=-9;
  function build(q,budget){
    work??={q,M:new Mason(1<<14),i:0};const t=performance.now();while(work.i<q.list.length&&performance.now()-t<budget)raise(work.M,q.list[work.i++]);
    if(work.i<q.list.length)return;const g=work.M.build();q.near=put(g,stuff.city,MAIN);q.near.visible=true;refit(q.far);work=null;
  }
  // near: how far away a house still has sills.
  function tick(t,cam,{near=64,budget=5}={}){
    u.uTime.value=t;cam.updateMatrixWorld();cam.getWorldPosition(eye);PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(PV);
    for(const k in herds)herds[k].sift(frustum,eye);
    if(work){build(work.q,budget);return}
    let best=null,d0=near;for(const q of lists){const d=hypot(q.x-eye.x,q.z-eye.z)-q.r;if(!q.near&&d<d0){d0=d;best=q}else if(q.near&&d>near+34){q.near.geometry.dispose();q.near.removeFromParent();q.near=null;refit(q.far)}}
    if(best)build(best,budget);
  }
  const ready=(cam,near=64)=>{for(let i=0;i<400;i++){const n=lists.filter(q=>q.near).length;tick(0,cam,{near,budget:1e4});if(!work&&lists.filter(q=>q.near).length===n)return}};
  return {scene,stuff,under,probe,sky,halos,neons,lamps,herds,lists,obstacles,clear,tick,ready,put,sort:()=>lamps.sort(clear),height:(x,z)=>onRoad(x,z)?0:KERB,surfaces,solid:{w,h,cell,solid}};
}
