// Everybody sits for the small portrait that stands beside their words.
//
//   npx esbuild tools/provence/sitting.js --bundle --format=esm --outfile=dist/sitting.js
//   echo '<script type="module" src="sitting.js"></script>' > dist/sitting.html
//
// Serve dist, open sitting.html and wait. When the title says "done" the sheet
// is in window.sheet (a canvas). Save it as dist/assets/night/faces.webp
// (quality .84) and remove the two files again. Needed whenever somebody in
// people.py gets a new face, hat or coat.
import * as T from 'three';
import {makeNight} from '../../src/pastose.js';
import {makePeople} from '../../src/provence/bodies.js';
import {painted} from '../../src/provence/sitters.js';
import {sat,SIDE,ACROSS} from '../../src/provence/faces.js';
import {cast,wellkeeper,pickers} from '../../src/cast.js';
// How much room a hat wants over the head. A very tall one may leave the picture.
const tall={anselm:.046,theodule:.046,corbin:.030,gaspard:.026,picker:.026,sylvain:.030,odile:.036,baptiste:.024,hortense:.030,margot:.008,colette:.008,sunflower:.008,luc:.010,boy:.008,woman:.014,winter:.020},BIG=512,YAW=.34;
const night=makeNight(),S=night.shared,people=makePeople(night),renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
renderer.setSize(BIG,BIG,false);renderer.setClearColor(0,0);document.body.append(renderer.domElement);
const sheet=window.sheet=document.createElement('canvas'),g=sheet.getContext('2d');sheet.width=SIDE*ACROSS;sheet.height=SIDE*Math.ceil(sat.length/ACROSS);g.imageSmoothingQuality='high';document.body.append(sheet);
S.wick.value=0;S.shine.value=.75;S.fogDensity.value=0;
const wait=ms=>new Promise(k=>setTimeout(k,ms));
for(const [n,id] of sat.entries()){
  const d=painted[id]||[...cast,wellkeeper,...pickers].find(c=>c.id===id),r=people(null,{...d,prop:null,tools:null}),h=d.build.h,me=r.me,lift=tall[id]||0;
  r.fetch();while(r.waiting||!r.ready)await wait(30);await wait(400);
  const scene=new T.Scene();scene.add(r.root);r.show(1);for(let i=0;i<3;i++)r.face.act({smile:.30+.02*i,cheek:.2,brow:.12,wide:.06,lookX:-YAW*.62,lookY:.02});
  // Everybody's head is as large in the picture, whoever it belongs to.
  const eyes=me.eyes[0][1]*h,size=eyes-me.chin[1]*h,y=eyes-size*.18,away=size*8.8+lift*4.2,cam=new T.PerspectiveCamera(22,1,.05,20);
  cam.position.set(Math.sin(YAW)*away,y+.05,Math.cos(YAW)*away);cam.lookAt(0,y+lift*.85,.03);cam.updateMatrixWorld();
  night.tick(0,cam,{height:BIG});S.wick.value=0;S.key.value.set(Math.sin(YAW-.75)*1.15,y+.45,Math.cos(YAW-.75)*1.15,.95);
  renderer.render(scene,cam);renderer.render(scene,cam);g.drawImage(renderer.domElement,n%ACROSS*SIDE,Math.floor(n/ACROSS)*SIDE,SIDE,SIDE);
  r.dispose();document.title=`${n+1} of ${sat.length}`
}
document.title='done';
