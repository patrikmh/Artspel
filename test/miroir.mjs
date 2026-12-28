import assert from 'node:assert/strict';
import * as T from 'three';
import {mirroredWings,memories,padSize,studyRect,positionStudy,eauJeu,tableJeu,inkLines} from '../src/miroir.js';
import {recordStudy,gardenGoal,approachBloom,pollen,beginVisit,swapVisits} from '../src/giverny.js';
const noop=()=>{};
for(const [w,h] of [[1363,936],[390,844],[844,350],[320,640],[844,390]]){
 const cam=new T.PerspectiveCamera(54,w/h,.05,580);
 let pending,confirm;
 const c={cam,w,h,draft:{},light:1,progress:noop,say:noop,tone:noop,confirm:s=>confirm=s,finish:r=>{assert.equal(c.won,false);c.won=true;pending=r}};
 const start=()=>{pending=null;c.won=false};
 positionStudy(cam,'moment');
 const pad=padSize(c),study=eauJeu(c);
 const {x,y,rx,ry,sun,head}=pad;
 const drag=(a,b)=>{study.down(...a);study.move(...b);study.up(...b)};
 start();
 drag([x-rx,y],[x+rx,y]);assert.equal(pending,null);
 study.reset();drag(sun,head);assert.equal(pending,null);
 study.reset();c.light=3;drag(sun,head);assert.ok(!pending);
 c.light=2;const echo=mirroredWings(c);drag(sun,echo);assert.ok(!pending);
 assert.ok(c.draft.charged);c.light=3;drag(echo,head);assert.equal(pending.method,'sun');
 study.reset();start();
 const point=a=>[x+rx*Math.cos(a),y+ry*Math.sin(a)];
 study.down(...point(0));
 for(let a=.04;a<6.28&&!c.won;a+=.08)study.move(...point(a));
 assert.ok(!pending);study.up(...point(0));
 c.light=0;study.down(...point(0));
 for(let a=.04;a<6.28&&!c.won;a+=.08)study.move(...point(a));
 assert.equal(pending.method,'leaf');assert.ok(pending.strokes[0].length>5);
 study.reset();start();c.light=1;
 for(const direction of ['Right','Down','Left','Up'])study.key('Arrow'+direction);
 assert.ok(!pending);
 c.light=0;study.key('ArrowRight');assert.ok(!pending);
 c.light=3;eauJeu(c).key('ArrowLeft');
 assert.equal(pending.method,'leaf');
 study.reset();start();c.light=2;
 study.key('Space');assert.ok(!pending);c.light=3;study.key('Enter');
 assert.equal(pending.method,'sun');
 positionStudy(cam,'table');
 const box=studyRect(c),p=new T.Vector3(-15.02-.78,3.033+.516,-68.988).project(cam);
 assert.ok(Math.abs((p.x+1)*w/2-box.x)<.01&&Math.abs((1-p.y)*h/2-box.y)<.01);
 c.draft={};
 let table=tableJeu(c);start();
 const lineUp=(touch)=>{
   for(const e of memories()){
     c.light=e.hour;
     if(touch){
       const x=box.x+box.w*e.start,y=box.y+box.h*(1-e.y);
       table.down(x,y);table.up(box.x+box.w*e.x,y)
     }else for(let i=0;i<8&&!c.draft.locked[memories().findIndex(m=>m.hour===e.hour)];i++)table.key(e.start>e.x?'ArrowLeft':'ArrowRight');
   }
   assert.ok(c.draft.locked.every(Boolean))
 };
 table.key('ArrowUp');table.key('Space');assert.ok(!pending);
 lineUp(true);table=tableJeu(c);
 table.down(0,0);table.up(10,12);table.accept();assert.ok(!pending);
 table.down(w*.5,h*.6);table.move(w*.6,h*.63);table.up(w*.66,h*.6);
 assert.equal(confirm,'Signera');table.accept();
 assert.ok(pending.water&&pending.strokes.length>0);
 table.reset();start();assert.ok(c.draft.locked.every(Boolean));table.reset();lineUp(false);table.key('ArrowUp');tableJeu(c).key('Space');assert.ok(!pending.water);
 const state={world:2,discoveries:{2:true},giverny:{salon:true}};
 assert.equal(gardenGoal(state),'moment');
 assert.equal(recordStudy(state,'table',pending,2),false);
 state.giverny.light=3;
 assert.equal(approachBloom(state.giverny,'west'),'bloom');
 assert.equal(approachBloom(state.giverny,'west'),'known');
 state.giverny.light=0;
 assert.equal(approachBloom(state.giverny,'east'),'bloom');
 assert.deepEqual(pollen(state.giverny),['blå','korall']);
 for(const id of ['roses','pont','moment','table'])assert.ok(recordStudy(state,id,id==='table'?pending:{trace:1.9},2));
 assert.deepEqual(JSON.parse(JSON.stringify(state)).giverny.studies.table.strokes,pending.strokes);
 assert.equal(gardenGoal(state),'heron');
 const original=JSON.stringify(state.giverny);
 assert.equal(beginVisit(state),true);assert.equal(gardenGoal(state),'moment');
 assert.equal(beginVisit(state),false);
 swapVisits(state);assert.equal(JSON.stringify(state.giverny),original);
 assert.equal(gardenGoal(state),'heron');
}
const ink=inkLines([Array.from({length:400},(_,i)=>[-1+i/400,2])]);
assert.equal(ink[0].length,128);assert.deepEqual(ink[0][95],[0,1]);
console.log('Two dragonfly solutions, camera registration, custom signature, save and replay verified.');
