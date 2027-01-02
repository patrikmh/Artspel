import * as T from 'three';
import {makeStuff,makeSky,makeHalos,loadSurfaces,Lamps,MAT} from './stuff.js';
import {Mason,dice,built} from './mason.js';
import {makeBake} from './bake.js';
import {makeNear} from './near.js';
import {vnoise} from './noise.js';
import {blocks,edges,ends,nodes,bounds,open,onRoad,toSegment,inside} from './plan.js';
import {houses,PARK,SQUARE,find} from './lots.js';
import {raise,rough,KERB,spot} from './houses.js';
import {pave,overlay,hatches,drains,gutters,yards,lids,setts} from './ground.js';
import {hang} from './neon.js';
import {signs} from './signs.js';
import signmap from './signmap.js';
import {assetURL} from '../assets.js';
import {makePlaces,gates,doors,things,spots,leaves,wells} from './places.js';
import {Herd,lamppost,signal,hydrant,mailbox,ashcan,firebox,pit,leaf,tank,tree,car} from './props.js';
import {makeShadows,shadeMaterial} from './shadows.js';
import {makeTraffic} from './traffic.js';
import {makeSteam} from './steam.js';
import {dress} from './dressing.js';
// Puts the whole quarter together and keeps only as much of it in detail as
// the eye can use from where it stands.
const {max,min,abs,hypot,floor,ceil,PI,atan2,cos,sin,round}=Math;
export const MAIN=1,MIRROR=2;
const sheet=async name=>{const t=await new T.TextureLoader().loadAsync(assetURL(name));t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=6;return t};
// Shop windows and homes, each with a second sheet that tells the depth.
const displays=async small=>{const plain=async n=>{const t=await new T.TextureLoader().loadAsync(assetURL(n));t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;return t},[colour,depth,home,homeDepth]=await Promise.all([sheet(small?'ny-show-s.webp':'ny-show.webp'),plain('ny-show-d.webp'),sheet('ny-home.webp'),plain('ny-home-d.webp')]);return {colour,depth,home,homeDepth}};
// What the streets and the cellars are made of, fetched once for all of them.
export async function makeKit({lite=false,phone=false}={}){
  signs.use(signmap);const [surfaces,written,show,index]=await Promise.all([loadSurfaces(),sheet(phone||lite?'ny-signs-s.webp':'ny-signs.webp'),displays(phone||lite),fetch(assetURL('folk/index.json')).then(r=>r.json())]);return {surfaces,signs:written,show,index,lite,phone};
}
export async function makeTown({lite=false,phone=false,kit=null,pause=()=>{}}={}){
  kit??=await makeKit({lite,phone});const pocket=Mason.pocket=phone||lite,{surfaces,signs:written,show}=kit,lamps=new Lamps(bounds,5),bake=pocket?makeBake(lamps,{cell:2.5,tall:12,top:26,fine:.6}):null,stuff=makeStuff(surfaces,lamps,{signs:written,show,lite,bake}),scene=new T.Scene(),{u}=stuff,graded=[];
  const floor_=gutters();u.uGutter.value=floor_;u.uGut.value.set(bounds.x0,bounds.z0,1/(bounds.x1-bounds.x0),1/(bounds.z1-bounds.z0));u.uMirrorOn.value=lite?0:1;
  const put=(g,m,mask=3)=>{const o=m===stuff.city?built(g,stuff,mask):new T.Mesh(g,m);o.layers.mask=mask;o.matrixAutoUpdate=false;for(const q of o.children)q.matrixAutoUpdate=false;scene.add(o);{const c=g.userData.cut;if(pocket&&m===stuff.city&&c&&c[1]>c[0]+300)graded.push(o)}return o};
  // What goes down into the cellars has to be open at the top.
  const lay=()=>{const M=pave();if(pocket)M.carve(wells.map(q=>[q.x,q.z,q.n[0],q.n[1],q.W/2+.01,q.end-.1,q.w0-.02]));if(!pocket)return put(M.build(),stuff.ground,MAIN);const o=put(M.build(),stuff.ground,MAIN);o.frustumCulled=false;o.renderOrder=3;return o};
  if(!pocket)lay().frustumCulled=false;
  const over=stuff.own({GROUND:1},null,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});{const o=put(overlay().build(),over,MAIN);o.frustumCulled=false;if(pocket)o.renderOrder=4}{const thin=stuff.own({},null,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),d=drains();for(const M of [hatches(),d])if(pocket)for(const g of M.chunks(110)){const o=put(g,thin,MAIN);o.renderOrder=5;o.userData.hides=1}else put(M.build(),thin,MAIN).frustumCulled=false}
  // ——— A raster of where houses stand, for light and for elbows ———
  const cell=1,w=ceil((bounds.x1-bounds.x0)/cell),h=ceil((bounds.z1-bounds.z0)/cell),solid=new Uint8Array(w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)solid[j*w+i]=open(bounds.x0+(i+.5)*cell,bounds.z0+(j+.5)*cell)<0?1:0;
  for(const id of [PARK,SQUARE])for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(inside(blocks[id].pts,bounds.x0+(i+.5)*cell,bounds.z0+(j+.5)*cell))solid[j*w+i]=0;
  const clear=(x,z)=>{const i=floor((x-bounds.x0)/cell),j=floor((z-bounds.z0)/cell);return i>=0&&j>=0&&i<w&&j<h&&!solid[j*w+i]};
  await pause(.2);
  // ——— Street furniture ———
  const herds={};const herd=(k,g,reach,m=stuff.city,r=4,rough=null,split=26)=>herds[k]=new Herd(g,rough,m,{reach,radius:r,split,extra:pocket?stuff:null});
  herd('lamp',lamppost(),230,stuff.city,5,lamppost(false),30);herd('signal',signal(),110);herd('hydrant',hydrant(),46,stuff.city,1.5);herd('mail',mailbox(),50,stuff.city,1.5);herd('can',ashcan(),46,stuff.city,1.5);herd('fire',firebox(),90,stuff.city,1.5);herd('pit',pit(),34,stuff.city,1.5);herd('tank',tank(),260,stuff.city,7);
  herds.tank.high=true;
  for(let i=0;i<4;i++)herd('tree'+i,tree(11+i*7),130,stuff.tree,7,tree(11+i*7,false),phone?18:30);
  for(const k of ['sedan','coupe','van','stake','taxi'])herd(k,car(k),150,stuff.city,3.4,car(k,false),phone?15:26);
  // Whether something with this girth stands wholly on the pavement.
  const paved=(x,z,k)=>{for(let i=0;i<8;i++){const a=i*PI/4;if(onRoad(x+cos(a)*k,z+sin(a)*k)||open(x+cos(a)*k*.8,z+sin(a)*k*.8)<.02)return false}return !onRoad(x,z)};
  const r=dice(1943),obstacles=[],halo=[],warm=0xffcf9c;
  // Nobody parks in front of a club tonight, nor where somebody is working.
  gates();const kept=[...Object.values(doors).map(d=>[d.x,d.z,11]),[-103.2,-14.2,8],[-108.6,-9.6,8],[-72.8,-138,7],[-26.2,-191.5,6],[-99.6,-76.4,7],[-42.6,-222.4,6],[-30.8,124.6,6],[-77,7.2,8],[-93.2,-27.7,6],[-50.4,93.2,6]],vacant=(x,z)=>!kept.some(q=>hypot(q[0]-x,q[1]-z)<q[2]);
  for(const e of edges){
    const l=e.len,t=[(e.b[0]-e.a[0])/l,(e.b[1]-e.a[1])/l],n=[-t[1],t[0]],road=e.w/2-e.walk,at=(s,d)=>[e.a[0]+t[0]*s+n[0]*d,e.a[1]+t[1]*s+n[1]*d];
    const cut=id=>{const q=edges.filter(q=>q!==e&&(q.from===id||q.to===id));return q.length?max(...q.map(q=>q.w/2-q.walk)):2},c0=cut(e.from)+2.2,c1=l-cut(e.to)-2.2;if(c1-c0<4)continue;
    const gap=e.w>25?27:e.w<11?22:30,count=max(1,round((c1-c0)/gap*(e.w>25?2:1)));
    for(let i=0;i<count;i++){const s=c0+(c1-c0)*(i+.5)/count,d=(i%2?1:-1)*(road+.62),p=at(s,d);if(open(...p)<.35||!paved(p[0],p[1],.27))continue;const turn=atan2(-n[1]*-Math.sign(d),n[0]*-Math.sign(d));herds.lamp.add(p[0],KERB,p[1],turn);obstacles.push([p[0],p[1],.26]);const a=[p[0]+cos(turn)*1.24,p[1]-sin(turn)*1.24];lamps.add(a[0],KERB+5.45,a[1],warm,e.w>25?330:240,e.w>25?29:24,{kind:1});halo.push({x:a[0],y:KERB+5.5,z:a[1],c:[.17,.115,.062],size:2.6})}
    // Parked for the night, nose to tail, with a gap where somebody left.
    const kinds=['sedan','sedan','coupe','van','sedan','coupe','stake','sedan'],paint=[0x0b0c0e,0x101820,0x17231b,0x2a0f0d,0x2b2620,0x3b3a36,0x120f0d,0x0d1014,0x35301f,0x1a1c22,0x4a4034],vans=[0x1d3527,0x5a1a16,0x24303c,0x3a3428];
    if(road>3.4)for(const side of e.kind==='narrow'?[1]:[1,-1]){let s=c0+3+r()*4;while(s<c1-4.5){if(vacant(...at(s+2.7,side*(road-1.12)))&&r()<.56){const k=r()<.05?'taxi':kinds[floor(r()*kinds.length)],p=at(s+2.7,side*(road-1.12+r()*.12)),turn=atan2(t[0]*side,t[1]*side);herds[k].add(p[0],0,p[1],turn+(r()-.5)*.035+(r()<.12?PI:0),1,k==='taxi'?0xe8a50a:k==='van'?vans[floor(r()*4)]:paint[floor(r()*paint.length)]);obstacles.push([p[0],p[1],1.0,t[0],t[1],2.7])}s+=6.3+r()*.9}}
    const green=['Perry Street','Charles Street','West 11th Street','Waverly Place','Grove Street','Barrow Street','Washington Place','West 10th Street'].includes(e.name);
    if(green)for(const side of [1,-1])for(let s=c0+4+r()*7;s<c1-3;s+=9+r()*8){const p=at(s,side*(road+.88));if(!paved(p[0],p[1],.66)||obstacles.some(o=>hypot(o[0]-p[0],o[1]-p[1])<1.9&&o[2]<.5))continue;herds['tree'+floor(r()*4)].add(p[0],KERB,p[1],r()*6.28,.82+.34*r());herds.pit.add(p[0],KERB,p[1],atan2(t[0],t[1]));obstacles.push([p[0],p[1],.62])}
    for(const [k,every,rad] of [['hydrant',70,.2],['can',26,.3],['mail',120,.3],['fire',150,.22]])for(let s=c0+r()*every;s<c1;s+=every*(.7+.6*r())){const side=r()<.5?1:-1,p=k==='can'&&r()<.5?at(s,side*(e.w/2-.45)):at(s,side*(road+.55));if(!paved(p[0],p[1],rad+.04))continue;if(obstacles.some(o=>o.length===3&&hypot(o[0]-p[0],o[1]-p[1])<1.2))continue;herds[k].add(p[0],KERB,p[1],atan2(-n[0]*side,-n[1]*side));obstacles.push([p[0],p[1],rad])}
  }
  // Two-colour signals on the corners of the big crossings.
  for(const [id,p] of Object.entries(nodes)){const l=edges.filter(e=>e.from===id||e.to===id);if(l.length<3||!l.some(e=>e.w>25))continue;for(const b of blocks)for(const k of b.kerb)if(hypot(k[0]-p[0],k[1]-p[1])<21&&r()<.6){const c=b.pts[b.kerb.indexOf(k)],d=hypot(c[0]-k[0],c[1]-k[1])||1,q=[k[0]+(c[0]-k[0])/d*.8,k[1]+(c[1]-k[1])/d*.8];herds.signal.add(q[0],KERB,q[1],r()*6);obstacles.push([q[0],q[1],.2]);lamps.add(q[0],KERB+3.6,q[1],0xff3018,3.2,7,{kind:2})}}
  await pause(.4);
  // ——— All that there is only one of ———
  const places=makePlaces(lamps,herds,obstacles);for(const g of places.near)put(g,stuff.city,3).userData.hides=1;for(const g of places.far)put(g,stuff.city,3);
  wells.forEach((q,i)=>{u.uWell.value[i].set(q.x,q.z,q.W/2+.01,q.w0-.02);u.uWellN.value[i].set(q.n[0],q.n[1],q.end-.1,0)});
  // Doors on hinges. open: 0 shut, 1 wide open, inwards.
  const doorway={};for(const l of leaves){const o=built(l.geometry,stuff,3);o.position.set(l.x,l.y,l.z);o.rotation.y=l.yaw;scene.add(o);(doorway[l.id]??=[]).push({o,yaw:l.yaw,s:l.s})}
  if(pocket)lay();
  const swing=(id,k)=>{for(const l of doorway[id]||[])l.o.rotation.y=l.yaw+l.s*1.42*k};
  await pause(.55);
  {const [x,z,a]=things.taxi;herds.taxi.add(x,0,z,a,1,0xe8a50a);obstacles.push([x,z,1.0,Math.sin(a),Math.cos(a),2.7])}
  // ——— Houses ———
  const lists=[];{let q=null;for(const e of houses){if(!q||q.block!==e.block||q.side!==e.side||q.w+e.w>46){q={block:e.block,side:e.side,w:0,list:[]};lists.push(q)}q.list.push(e);q.w+=e.w}}
  for(const q of lists){const m=q.list.map(e=>spot(e,e.w/2,0));q.x=m.reduce((a,p)=>a+p[0],0)/m.length;q.z=m.reduce((a,p)=>a+p[1],0)/m.length;q.r=q.w/2+3;q.tall=q.list.some(e=>e.H>19)}
  // The far version, block by block, with a list of which part is whose.
  const fars=new Map(),ink=new Mason(1<<12);
  for(const b of blocks){const mine=lists.filter(q=>q.block===b.id);const packs=b.outer?mine.reduce((a,q,i)=>{(a[floor(i/7)]??=[]).push(q);return a},[]):[mine];
    for(const pack of packs){if(!pack.length)continue;const M=new Mason(1<<13,true);for(const q of pack){q.from=M.I.length;for(const e of q.list)rough(M,e);q.to=M.I.length}const g=M.build(),mirror=put(g,stuff.mirrored,MIRROR),g2=new T.BufferGeometry();for(const [k,a] of Object.entries(g.attributes))g2.setAttribute(k,a);g2.setIndex(g.index.clone());g2.boundingSphere=g.boundingSphere;const mesh=put(g2,stuff.city,MAIN);for(const q of pack)q.far={full:g.index.array,mesh,pack}}}
  const refit=far=>{const idx=far.mesh.geometry.index,a=idx.array;let n=0;for(const q of far.pack)if(!q.near){a.set(far.full.subarray(q.from,q.to),n);n+=q.to-q.from}idx.needsUpdate=true;far.mesh.geometry.setDrawRange(0,n);far.mesh.visible=n>0};
  for(const e of houses){if(e.H>13.5&&e.kind!=='row'&&e.seed%3===0&&min(...e.back)>7){const p=spot(e,e.w*.5,-min(e.deep-1.6,4.5));herds.tank.add(p[0],KERB+e.H,p[1],e.seed,.82+.36*((e.seed*7)%10)/10,[0x9a7a5c,0x7a6e62,0x8a5e44,0x6a6a66][e.seed%4])}
    // A lit shop lies on the wet pavement in front of it.
    if(e.shop>=0&&(e.seed%7)<5&&e.shop!==7){const p=spot(e,e.w*.45,1.0);lamps.add(p[0],KERB+1.7,p[1],0xffc489,7.5+e.w*.7,8.5,{kind:0})}
    if(e.kind==='theatre'){for(const k of [.25,.5,.75]){const p=spot(e,e.w*k,1.7);lamps.add(p[0],KERB+3.25,p[1],0xffd090,34,12,{kind:1});const q=spot(e,e.w*k,4.6);lamps.add(q[0],KERB+4.3,q[1],0xffcf9a,20,13)}}
    if(e.kind==='gas'){const p=spot(e,e.w*.52,-1.6);lamps.add(p[0],KERB+2.6,p[1],0xffeed0,22,11)}
    if(e.kind==='row'&&e.seed%4===0){const p=spot(e,e.w/e.bays*((e.stoop<0?0:e.bays-1)+.5),.6);lamps.add(p[0],KERB+e.ground+2.9,p[1],0xffb870,4.5,6)}
    if(e.board){const p=spot(e,e.w/2,1.4);lamps.add(p[0],KERB+e.H+1.0,p[1],0xffe0b0,11,9,{see:false})}
  }
  // The back yards, for whoever comes from above.
  {const y=yards();if(pocket)for(const g of y.M.chunks(90))put(g,stuff.city,MAIN).userData.hides=2;else put(y.M.build(),stuff.city,MAIN).frustumCulled=false;y.trees.forEach(([x,z,q],i)=>{if(i%(phone||lite?3:1)===0)herds['tree'+i%4].add(x,0,z,q*6.28,.6+.5*q)});for(const [x,z,h,q] of y.bulbs)halo.push({x,y:h,z,c:q<.7?[.34,.22,.10]:[.17,.24,.15],size:2.6})}
  const neons=hang(lamps).map(g=>{const o=put(g,stuff.city,3);o.userData.hides=1;return o});for(const l of lamps.list)if(l.neon)halo.push({x:l.x,y:l.y,z:l.z,c:[l.r,l.g,l.b].map(v=>v*.0042),size:2.4});
  // ——— What people leave behind them, and what belongs to every corner ———
  for(const g of dress({houses,herds,obstacles,paved,lamps}))put(g,stuff.city,MAIN).userData.hides=1;
  const traffic=makeTraffic(stuff,herds,{phone:phone||lite});for(const o of traffic.meshes)scene.add(o);
  lamps.sort(clear);const height=(x,z)=>onRoad(x,z)?0:KERB,shades=makeShadows(lamps,height),size={sedan:[.86,2.36,1.15],coupe:[.86,2.36,1.10],van:[.93,2.6,2.1],stake:[.95,2.6,1.4],taxi:[.86,2.36,1.2],mail:[.27,.25,1.2],can:[.23,.23,.72],hydrant:[.13,.13,.72],fire:[.12,.12,1.45],lamp:[.17,.17,4.6],signal:[.12,.12,3.8]};
  for(const k in size)for(const e of herds[k].all)if(!e.loose){const [w,l,h]=size[k],yaw=atan2(e.m.elements[8],e.m.elements[10]);shades.add(e.x,e.z,yaw,w,l,h,{own:k==='lamp'?1.6:0,under:w>.5?.86:.62,feather:w>.5?.34:.12})}
  for(let i=0;i<4;i++)for(const e of herds['tree'+i].all)shades.add(e.x,e.z,0,.16,.16,5.4,{under:.6,feather:.22});
  const cast=shades.build();if(!pocket){const o=put(cast,shadeMaterial(u),MAIN);o.frustumCulled=false;o.renderOrder=2}
  const steam=makeSteam(stuff,lamps,lids.filter((_,i)=>i%6===2).map(([x,z],i)=>[x,.02,z,.8+.45*((i*7)%5)/4]),{puffs:lite?5:phone?7:10});scene.add(steam);
  for(const k in herds)scene.add(...herds[k].mesh());
  const sky=makeSky(stuff);scene.add(sky);const halos=makeHalos(stuff,halo);scene.add(halos);
  // What is all around, caught one side at a time, for glass and coach paint.
  const box=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),six=new T.CubeCamera(.3,220,box);six.layers.mask=2;let turn=0,seen=null;
  function probe(renderer,x,y,z,all=false){
    // On a phone one look round has to do for the whole evening.
    if(pocket&&(seen||!all))return;if(six.coordinateSystem!==renderer.coordinateSystem){six.coordinateSystem=renderer.coordinateSystem;six.updateCoordinateSystem()}
    if(!turn){if(!all&&seen&&hypot(seen.x-x,seen.z-z)<9)return;seen={x,z};six.position.set(x,y,z);six.updateMatrixWorld(true)}
    const {uEnv,uEnvOn}=u,was=uEnvOn.value,map=uEnv.value,ey=u.uEye.value.clone();uEnvOn.value=0;uEnv.value=null;u.uEye.value.copy(six.position);const on=u.uMirrorOn.value;under(true);
    do{box.texture.generateMipmaps=turn===5;const c=six.children[turn];c.layers.mask=2;renderer.setRenderTarget(box,turn);renderer.render(scene,c);turn=(turn+1)%6}while(all&&turn);
    under(false);u.uEye.value.copy(ey);u.uMirrorOn.value=on;if(!turn){uEnv.value=box.texture;uEnvOn.value=1}else{uEnv.value=map;uEnvOn.value=was}renderer.setRenderTarget(null);
  }
  const under=yes=>{for(const k in herds)herds[k].under(yes);for(const o of graded)o.geometry.setDrawRange(0,o.geometry.userData.cut[yes||o.plain?0:1])};
  // ——— What the houses hide ———
  // In a street one sees the street. Rays go out from the eye until they meet a
  // wall, and whatever lies wholly behind them is not drawn.
  const RAYS=360,reach=new Float32Array(RAYS).fill(999),fan={x:1e9,z:0,on:false},sights=[];
  function sweep(ex,ez,high){
    fan.on=pocket&&!high;if(!fan.on){fan.x=1e9;return}if(hypot(ex-fan.x,ez-fan.z)<.6)return;fan.x=ex;fan.z=ez;
    for(let i=0;i<RAYS;i++){const a=i/RAYS*2*PI,dx=sin(a),dz=cos(a);let d=.6;for(;d<260;d+=d<24?.8:1.5){const u=floor(ex+dx*d-bounds.x0),v=floor(ez+dz*d-bounds.z0);if(u<0||v<0||u>=w||v>=h||solid[v*w+u])break}reach[i]=d}
  }
  const inSight=(x,z,r)=>{if(!fan.on)return true;const dx=x-fan.x,dz=z-fan.z,d=hypot(dx,dz);if(d<r+9)return true;const half=Math.asin(min(1,(r+1)/d)),a=atan2(dx,dz),n=ceil(half/(2*PI)*RAYS),c=Math.round(a/(2*PI)*RAYS),need=d-r-3;for(let i=-n;i<=n;i++)if(reach[((c+i)%RAYS+RAYS)%RAYS]>need)return true;return false};
  for(const o of scene.children)if(o.userData.hides){const b=o.geometry.boundingSphere;sights.push({o,x:b.center.x,z:b.center.z,r:b.radius,high:b.center.y+b.radius>40})}
  const close=pocket?makeNear(lamps,u,clear):null,ahead=new T.Vector3();
  const frustum=new T.Frustum(),PV=new T.Matrix4(),eye=new T.Vector3();let work=null,sifted=-9;
  function build(q,budget){
    work??={q,M:new Mason(1<<14),i:0};const t=performance.now();while(work.i<q.list.length&&performance.now()-t<budget)raise(work.M,q.list[work.i++]);
    if(work.i<q.list.length)return;const g=work.M.build();q.near=put(g,stuff.city,MAIN);q.near.visible=true;refit(q.far);work=null;
  }
  // near: how far away a house still has sills.
  function tick(t,cam,{near=64,budget=5,keep=false}={}){
    u.uTime.value=t;u.uTick.value=(u.uTick.value+1)%61;cam.updateMatrixWorld();cam.getWorldPosition(eye);PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(PV);sweep(eye.x,eye.z,eye.y>8);for(const s of sights)s.o.visible=s.o.userData.hides===2?eye.y>7:s.high||inSight(s.x,s.z,s.r);for(const q of lists)if(q.near)q.near.visible=q.tall||inSight(q.x,q.z,q.r);
    if(close){cam.getWorldDirection(ahead);const l=hypot(ahead.x,ahead.z)||1,k=eye.y<9?4:0;close.tick(eye.x+ahead.x/l*k,eye.z+ahead.z/l*k,ahead.x/l,ahead.z/l,min(.1,max(0,t-(close.t??t))));close.t=t}
    {const e=min(.1,max(0,t-(rings.t??t)));rings.t=t;for(const r of rings)if(r.w>0&&(r.z+=e)>2.4)r.w=0}
    for(const k in herds)herds[k].sift(frustum,eye,inSight);
    // A rod as thin as a finger is less than a speck from across the street.
    for(const o of graded){const b=o.geometry.boundingSphere,d=b.center.distanceTo(eye)-b.radius;o.plain=d>(o.plain?12:14);o.geometry.setDrawRange(0,o.geometry.userData.cut[o.plain?0:1])}
    if(keep)return;if(work){build(work.q,budget);return}
    let best=null,d0=near;for(const q of lists){const d=hypot(q.x-eye.x,q.z-eye.z)-q.r;if(!q.near&&d<d0&&(q.tall||inSight(q.x,q.z,q.r))){d0=d;best=q}else if(q.near&&d>near+34){const i=graded.indexOf(q.near);if(i>=0)graded.splice(i,1);q.near.traverse(o=>o.geometry.dispose());q.near.removeFromParent();q.near=null;refit(q.far)}}
    if(best)build(best,budget);
  }
  // The same with a breath after every stretch of houses, for whoever is looking at something else meanwhile.
  const settle=async(cam,near,pause)=>{for(let i=0;i<200;i++){const n=lists.filter(q=>q.near).length;tick(0,cam,{near,budget:9});await pause();if(!work&&lists.filter(q=>q.near).length===n)return}};
  const ready=(cam,near=64)=>{for(let i=0;i<400;i++){const n=lists.filter(q=>q.near).length;tick(0,cam,{near,budget:1e4});if(!work&&lists.filter(q=>q.near).length===n)return}};
  // How deep the water stands on a spot, as the card draws it; and a ring on it.
  const shine=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)},rings=u.uRings?.value||[];let turn_=0;
  function wet(x,z){const road=onRoad(x,z),g=floor_.image,i=floor((x-bounds.x0)/(bounds.x1-bounds.x0)*g.width),j=floor((z-bounds.z0)/(bounds.z1-bounds.z0)*g.height),k=road?1-(g.data[j*g.width+i]??255)/255:0,low=vnoise(x*.11+3,z*.11+3)*.55+vnoise(x*.37,z*.37)*.30+vnoise(x*1.3,z*1.3)*.15+.022*(vnoise(x*2.9,z*2.9)-.5)+.012*(vnoise(x*9,z*9)-.5);return shine(.470,.335,low-k*.17-u.uPuddle.value*.10)}
  const ring=(x,z,k=1)=>{if(!rings.length)return;rings[turn_].set(x,z,0,k);turn_=(turn_+1)%rings.length};
  // The light of the whole evening, worked out once.
  const light=(renderer,pause)=>bake?bake.bake(renderer,{solid:{w,h,cell,solid},shade:cast,pause}):Promise.resolve();
  return {scene,stuff,swing,light,wet,ring,pocket,settle,wells,traffic,steam,shades,under,probe,sky,halos,neons,lamps,herds,lists,obstacles,clear,tick,ready,put,sort:()=>lamps.sort(clear),height:(x,z)=>onRoad(x,z)?0:KERB,surfaces,solid:{w,h,cell,solid}};
}
