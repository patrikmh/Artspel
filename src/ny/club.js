import * as T from 'three';
import {makeHumans} from './human.js';
import {makeTownsfolk} from '../townsfolk.js';
import {vanguard,smalls,bluenote} from './rooms.js';
import {pianist,drummer,bassist,hornPlayer,listener,listen} from './players.js';
import {tapeTune,tradeTune,danceTune,padNote,ROWS,COLS} from './tunes.js';
import {eighth} from './band.js';
import {makeEasel,PAINT} from './tape.js';
import {reach} from './reach.js';
import {inside} from './plan.js';
import {makeCat} from './street.js';
import {story,calls} from './script.js';
import {makeDolly} from './dolly.js';
// One evening in a cellar. Who is there, where the eye is, and the one thing
// that cannot happen without you.
const {min,max,abs,sin,cos,exp,PI,atan2,hypot,floor,random}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x));
export const manner={
  hero:{speed:1.62,stride:.325,bounce:.010,sway:.012,lean:.045,swing:.40,hunch:.0,run:[2.05,2.9,.40],recorded:1},piet:{speed:1.12,stride:.262,sway:.010,bounce:.006,lean:.03,swing:.27,hunch:.02,run:[1.75,2.5,.36],recorded:.9},
  plain:{speed:1.15,stride:.288,bounce:.008,sway:.014,lean:.03,swing:.33,hunch:.02}};
export const voiceOf=id=>'ny-'+id;
export const person=(index,id,{body=id,name=id,walk='plain',plan,yaw,dry=false}={})=>({id,body,name,short:name,dry,build:{real:true,h:index[body].h||1.05,w:1,age:index[body].age||.4,cape:body==='ruth',hat_:{clarence:.022,abe:.040,tomasz:.040,sal:.040}[body]||0,cap:{abe:.88,tomasz:.84,sal:.86}[body]||0,coat:{hero:.553,piet:.478,tomasz:.625}[body]||0,hem:['ruth','harriet'].includes(body)?.455:0,skin:0,hair:0},walk:typeof walk==='string'?manner[walk]:walk,voice:voiceOf(id),plan:plan||[[0,0,'idle',1e6]],yaw,talk:[[['…','…']]],hum:[]});
// When no sound can be heard the beat goes on all the same.
export function quiet(){
  const t=()=>performance.now()/1000,no=()=>null;let c=null;const api={upright:no,grand:no,bass:no,tenor:no,drum:no,street:no,strike:no,level:no,load:()=>Promise.resolve(),ready:()=>true,get time(){return t()},get clock(){return c},
    start(tune,{bpm=126,swing=.63,from=.25}={}){const beat=60/bpm;return c={tune,beat,swing,t0:t()+from,step:0,bpm}},stop(){c=null},now:()=>c?max(0,(t()-c.t0)/c.beat):null,
    plan(){if(!c)return;const now=t();for(let i=0;i<8;i++){const when=c.t0+eighth(c.step,c.swing)*c.beat;if(now-when>1.2){c.t0+=now-when;continue}if(when>now+.22)break;const q=c;c.tune.play(c.step++,when,c.beat,api);if(q!==c)return}}};return api;
}
export const sounds={vanguard:['upright','bass','kit','street'],smalls:['upright','bass','kit','tenor','street'],bluenote:['grand','bass','kit','street']};
// Everybody who will be down there, fetched while one is still in the street.
export const company=id=>['hero','pietin',...Object.keys(band_[id]).map(k=>bodies[k]||k)];
const band_={vanguard:{ada:'keys',leroy:'bass',pinky:'drums'},smalls:{june:'horn',grandson:'bass',marcus:'drums',hero:'keys'},bluenote:{ellis:'keys',mika:'bass',hale:'drums'}},bodies={grandson:'leroy',hale:'marcus',piet:'pietin'};
export function makeClub(id,kit,{band,made={},guests=[],voice,level,seconds,say,note,save,reduced=()=>false,touch=false,feet=()=>{}}={}){
  const R={vanguard,smalls,bluenote}[id](kit),{scene,stuff}=R,u=stuff.u;u.uSky.value.setRGB(...R.sky);u.uGlow.value.setRGB(...R.glow);u.uHaze.value.setRGB(...R.haze);
  const human=makeHumans(kit.index,R.skins,{phone:kit.phone}),stageAt=(x,z)=>id==='vanguard'?(inside([[-2.5,-6.5],[2.5,-6.5],[3.0,-3.55],[-3.0,-3.55]],x,z)?.24:0):id==='bluenote'?(abs(x)<4.4&&z<-2.35?.32:0):0;
  const names={ada:'Ada',leroy:'Leroy',pinky:'Pinky',june:'June',grandson:'Leroy III',marcus:'Marcus',ellis:'Mr. Hale',mika:'Mika',hale:'Joe',piet:'Piet Mondrian',hero:'You'};
  const cast=[...new Set(['hero','piet',...Object.keys(band_[id])])],stand={...R.stand};if(id==='bluenote'){stand.hero=[R.floor.x(3),0,R.floor.z(8)+.55,PI];stand.piet=[R.floor.x(5),0,R.floor.z(8)+.55,PI]}if(id==='smalls'){stand.piet=[-1.62,0,-1.35,2.75]}
  const defs=cast.map(k=>person(kit.index,k,{body:bodies[k]||k,name:names[k],walk:k==='hero'?'hero':k==='piet'?'piet':'plain',dry:true,plan:[[stand[k][0],stand[k][2],'idle',1e6]],yaw:stand[k][3]}));
  const seats=guests.slice(0,kit.phone?2:4).map((g,i)=>({g,at:R.guests[i]})).filter(q=>q.at);for(const {g,at} of seats)defs.push(person(kit.index,g,{name:g,dry:true,plan:[[at[0],at[1],'idle',1e6]],yaw:at[2]}));
  const folk=makeTownsfolk(scene,{height:stageAt,colliders:[]},new T.MeshBasicMaterial({vertexColors:true}),{only:defs,person:human,lazy:true,phrases:{},shade:R.shade,level,seconds}),who=Object.fromEntries(folk.people.map(p=>[p.def.id,p]));
  for(const p of folk.people){p.shade.layers.mask=1;const a=p.def.plan[0];p.puppet={x:a[0],z:a[1],yaw:p.def.yaw,speed:0};p.yaw=p.def.yaw;if(p.def.id==='hero')p.rig.own.uOwn.value=1;p.rig.fetch()}
  for(const {g,at} of seats){who[g].puppet.sit=1;who[g].puppet.ground=true;who[g].puppet.low=.37;who[g].puppet.reach=[.34,.40];who[g].puppet.x-=0;void at}
  const plays={},gear={keys:R.piano,bass:R.bass,drums:R.drums,horn:R.sax};for(const [k,kind] of Object.entries(band_[id])){const p=who[k];plays[kind]={keys:()=>pianist(p,gear.keys),bass:()=>bassist(p,gear.bass),drums:()=>drummer(p,gear.drums,R.sticks),horn:()=>hornPlayer(p,gear.horn)}[kind]()}
  const crowd=seats.map(({g},i)=>listener(who[g],{beat0:i*.5}));let ear=band&&band.connect()&&band.ctx?.state==='running'?band:quiet();
  let cat=null;if(R.cat){cat=makeCat(stuff);cat.group.position.set(...R.cat);cat.group.rotation.y=PI/2-.35;cat.group.scale.setScalar(1.15);scene.add(cat.group)}
  const heard=(name,m,when,o)=>{if(name==='upright'||name==='grand')plays.keys?.note(m,when,o.dur||.3);else if(name==='bass')plays.bass?.note(m,when);else if(name==='drum')plays.drums?.note(m,when,o.vel??.6);else if(name==='tenor')plays.horn?.note(m,when,o.dur||.3)};
  const hears=listen(ear,heard),wrap=tune=>({play:(n,when,beat)=>tune.play(n,when,beat,hears)});
  const club={id,scene,stuff,room:R,folk,who,phase:'talk',done:false,view:'talk',speaker:'piet',ui:{kind:id,hint:''},get ear(){return ear}};
  let time=0,tune=null,game=null,stoop=0;const due=[],later=(s,fn)=>due.push([time+max(0,s),fn]);const eye=new T.Vector3(0,1.6,2),aim=new T.Vector3(0,1.3,-2),E=new T.Vector3(),A=new T.Vector3(),V=new T.Vector3(),W=new T.Vector3(),F=new T.Vector3(),N=new T.Vector3();let fov=44,first=true;
  // ——— Laying tape ———
  function tapeGame(){
    const e=makeEasel(R.paint,R.easel);scene.add(e.group);e.group.updateMatrixWorld(true);e.load(made.tape);const st=e.state;let step=0,since=0,turned=0,drag=null,hand={hero:null,piet:null};const cur={r:3,c:7};
    const hints=touch?['Draw a line across the canvas','Now lines from top to bottom','Press a red square','Draw along a line to take it away','']:['Draw a line across the canvas','Now draw lines from top to bottom','Click a red square','Draw along a line to take it away',''];
    const said=k=>{say('piet',story[k]);since=0},hint=()=>{club.ui.hint=hints[step]||'';club.ui.leave=step>=4};
    const change=()=>{made.tape={h:[...st.h],v:[...st.v],hue:{...st.hue}};save?.();
      if(step===0&&st.h.length){step=1;said('tape2')}else if(step===1&&st.v.length>1){step=2;said('tape4')}else if(step===3&&since>.3&&drag?.gone){step=4;say('piet',story.tape5)}hint()};
    const mark=(k,i,sound='tape')=>{if(st[k].includes(i)){e.peel(k,i);ear.street('tape',0,{vel:.35,rate:1.35});if(drag)drag.gone=true;change();return}
      if(st[k].length>=(k==='h'?5:7)){note?.('He shakes his head. Take one away first.');return}e.lay(k,i,drag?drag.len:0);ear.street(sound,0,{vel:.55,rate:.95+.1*random()});later(.16,()=>ear.street('press',0,{vel:.4}));hand={hero:{k,i,t:time},piet:{k,i,t:time}};change()};
    const press=(r,c)=>{const to=e.turn(r,c);if(!to)return false;ear.street('press',0,{vel:.6,rate:1.1});const s=st;made.tape={h:[...s.h],v:[...s.v],hue:{...s.hue}};save?.();turned++;if(step===2&&turned>1){step=st.h.length+st.v.length>5?3:2.5;if(step===3)said('tape3')}hint();return true};
    tune=tapeTune(st);hint();
    return {easel:e,get step(){return step},
      begin(){say('piet',story.tape1);ear.start(wrap(tune),{bpm:138})},
      down(rc){const p=e.ray(rc);if(!p)return;const f=e.find(p);if(!f.on)return;drag={p,f,k:null,len:0,gone:false};return true},
      move(rc){if(!drag)return;const p=e.ray(rc);if(!p)return;const dx=p.x-drag.p.x,dy=p.y-drag.p.y;if(!drag.k&&hypot(dx,dy)>.09)drag.k=abs(dx)>abs(dy)*1.1?'h':'v';if(!drag.k)return;const h=drag.k==='h',a=sat((h?drag.p.x/e.W:drag.p.y/e.H)+.5),b=sat((h?p.x/e.W:p.y/e.H)+.5);drag.len=abs(b-a);const i=h?drag.f.r:drag.f.c;if(!st[drag.k].includes(i))e.show(drag.k,i,a,b)},
      up(){if(!drag)return;const d=drag;e.show(null);if(d.k&&d.len>.16)mark(d.k,d.k==='h'?d.f.r:d.f.c);else if(!d.k){if(!press(d.f.r,d.f.c)){let best=null,q=.13;for(const r of st.h)for(const c of st.v){const g=hypot(e.colX(c)-d.p.x,e.rowY(r)-d.p.y);if(g<q){q=g;best=[r,c]}}if(best)press(...best)}}drag=null},
      key(k){const m={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[1,0],ArrowDown:[-1,0],KeyA:[0,-1],KeyD:[0,1],KeyW:[1,0],KeyS:[-1,0]}[k];if(m){cur.r=max(0,min(ROWS-1,cur.r+m[0]));cur.c=max(0,min(COLS-1,cur.c+m[1]));cur.on=true;return true}
        if(k==='KeyH'){drag={len:0};mark('h',cur.r);drag=null;return true}if(k==='KeyV'){drag={len:0};mark('v',cur.c);drag=null;return true}if(k==='Space'||k==='Enter'){press(cur.r,cur.c);return true}if((k==='KeyX'||k==='Escape')&&step>=4){this.leave();return true}},
      leave(){if(step<4||club.done)return;club.done=true;ear.stop(.8)},
      tick(dt,beat){since+=dt;const now=ear.time;while(tune.events.length&&tune.events[0].at<=now)e.event(tune.events.shift());if(step===2.5&&since>6&&st.h.length+st.v.length>5){step=3;said('tape3');hint()}else if(step===2.5)club.ui.hint='Lay more lines, and listen';
        e.tick(dt);if(cur.on)e.show('h',cur.r,max(0,(cur.c)/COLS),(cur.c+1)/COLS);
        // Both of them lean over it: one end is yours, the other one is his.
        for(const [k,s] of [['hero',-1],['piet',1]]){const p=who[k],h=hand[k],age=h?time-h.t:9,busy=smooth(1-max(0,age-.9)/.5)*(h?1:0),i=s<0?0:1;
          p.rig.spine.rotation.x+=(.30+.10*busy)*stoop;p.rig.head.rotation.x+=.12*stoop;if(stoop<.02)continue;const ex=s*(e.W/2-.10),ey=h&&h.k==='h'?e.rowY(h.i):-.05;e.world(mix(s*(e.W/2-.05),h?.k==='v'?max(-.62,min(.62,e.colX(h.i)))+s*.0:ex,busy),mix(-.30,h?.k==='v'?-e.H/2+.06:ey,busy),.055+.05*(1-busy),V);F.set(-s*.9,.05,-.25);N.set(0,-1,-.15);
          reach(p.rig,i,V,{pole:W.set(s*.6,-.8,.6),fingers:F,palm:N,weight:stoop});p.rig.arms[i].palm.tick(time+i,dt,busy>.4?'flat':'soft',{life:.7,seed:i});
          e.world(s*(e.W/2+.02),-.42,.06,V);reach(p.rig,1-i,V,{pole:W.set(s*.7,-.9,.5),fingers:F.set(-s*.35,.2,-.9),palm:N.set(0,-1,0),weight:stoop});p.rig.arms[1-i].palm.tick(time+3+i,dt,'soft',{life:.6,seed:i+2})}void beat}};
  }
  // ——— Two bars each ———
  function tradeGame(){
    const st={yours:made.trade=[],seed:floor(random()*6)};tune=tradeTune(st);let phase='count',round=-1,start=0,said=-1,count=0;const lit=[0,0,0,0,0,0],held=new Map(),paper=wallPaper();
    const near=k=>{let b=0,d=99;padNote.forEach((q,i)=>{const e=abs(((k-q)%12+18)%12-6);if(e<d){d=e;b=i}});return b};club.ui.pads=lit;
    const strike=i=>{if(phase==='end')return;const now=ear.time,c=ear.clock;let when=now;if(c){for(let n=max(0,c.step-3);n<c.step+3;n++){const t=c.t0+eighth(n,c.swing)*c.beat;if(t>now&&t-now<.075){when=t;break}}}
      const m=65+padNote[i]+(count++%11===7?12:0);hears.upright(m,when,{vel:.86,dur:.34,pan:-.05});hears.upright(m-12,when,{vel:.45,dur:.25,pan:-.05});lit[i]=1;
      if(phase==='you'&&c){const e=max(0,min(15,Math.round((when-start)/c.beat*2)));(st.yours[round]??=[]).push({e,l:1,k:padNote[i]});paper.add(round,1,e,padNote[i])}else if(phase!=='you')paper.spark(padNote[i])};
    return {begin(){ear.start(wrap(tune),{bpm:132})},pad:strike,
      key(k,down){const i={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5,KeyA:0,KeyS:1,KeyD:2,KeyF:3,KeyG:4,KeyH:5,KeyJ:5}[k];if(i===undefined)return false;if(down&&!held.get(i))strike(i);held.set(i,down);return true},
      // Somebody has been looking for him for fifty-one years.
      down(rc){if(!cat||rc.ray.distanceToPoint(V.copy(cat.group.position).setY(R.cat[1]+.07))>.17)return false;if(!cat.awake){ear.street('purr',0,{vel:.5});if(!cat.told){cat.told=true;later(.7,()=>say('june',calls.june[4]))}}cat.wake(7);return true},move(){},up(){},
      tick(dt){for(let i=0;i<6;i++)lit[i]*=exp(-dt*7);const now=ear.time;
        while(tune.events.length&&tune.events[0].at<=now){const e=tune.events.shift();if(e.count){club.ui.count=5-e.count;if(e.count===3)feet('count')}
          else if(e.phase){phase=e.phase;round=e.round;start=e.at;club.ui.count=0;club.ui.turn=phase;club.ui.round=round+1;if(phase==='you'){st.yours[round]??=[];if(round===0)say('june',calls.june[0])}if(phase==='call'&&round===2)say('june',calls.june[1]);if(phase==='answer'&&round===3&&said<3){said=3;say('june',calls.june[2])}if(phase==='call'&&round===5)say('june',calls.june[3]);save?.()}
          else if(e.sax!==undefined){const i=near(e.sax);lit[i]=max(lit[i],.7);paper.add(round,phase==='call'?0:2,Math.round((e.at-start)/(ear.clock?.beat||.45)*2)&15,e.sax)}}
        paper.tick(dt);club.ui.hint=phase==='count'?'':phase==='you'?'Your two bars':phase==='call'?'June plays':phase==='answer'?'She answers':'';if(tune.done&&!club.done){club.done=true;later(1.6,()=>ear.stop(1.2))}
        const p=who.piet;p.rig.head.rotation.x+=.05*sin(time*8)*.3}};
    // What is played sticks to the wall over the mirror, one square per note.
    function wallPaper(){const most=320,o=new T.InstancedMesh(new T.BoxGeometry(1,1,1),R.paint.make({rough:.5,lift:.10}),most),X=new T.Matrix4(),Q=new T.Quaternion(),list=[],C=new T.Color();o.frustumCulled=false;o.layers.mask=3;o.count=0;o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(most*3).fill(1),3);scene.add(o);
      const tint=[lin(PAINT.yellow),lin(PAINT.red),lin(PAINT.blue),lin(PAINT.white)];
      return {add(r,part,e,k){if(list.length>=most-20)return;const x=-.80+(e+.5)*2.26/16,y=1.02+(((k%24)+24)%24)/24*.92+((r*3+part)%3)*.012,from=part===1?[-1.5,1.05,-3.75]:[.0,1.35,-3.35];list.push({x,y,z:-6.115+.0012*list.length*.02,from,t:0,c:part===1?tint[0]:tint[[1,2,3][(k+r+24)%3]],s:part===1?.062:.052})},
        spark(k){if(list.length<most-20)list.push({x:-1.7+.1*k,y:2.0+.2*random(),z:-4.5-random(),from:[-1.5,1.05,-3.75],t:0,c:tint[0],s:.03,gone:true})},
        tick(dt){let n=0;for(let i=list.length-1;i>=0;i--){const q=list[i];q.t+=dt/(q.gone?1.2:.8);if(q.gone&&q.t>1){list.splice(i,1)}}for(const q of list){const t=smooth(q.t),b=sin(min(1,q.t)*PI);V.set(mix(q.from[0],q.x,t),mix(q.from[1],q.y,t)+.35*b,mix(q.from[2],q.z,t));Q.setFromAxisAngle(W.set(.3,.8,.2).normalize(),(1-t)*7);const s=q.s*(q.gone?1-t:1);o.setMatrixAt(n,X.compose(V,Q,W.set(s,s,.003)));o.setColorAt(n++,C.copy(q.c).multiplyScalar(1+1.4*b*(q.t<1?1:0)))}o.count=n;o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}}}
  }
  // ——— Straight on, and corner ———
  function danceGame(){
    const {N:Q9,x:fx,z:fz}=R.floor,st={steps:0},cells=R.cells.image.data,path=made.dance=[],count=new Uint8Array(Q9*Q9),pop=new Float32Array(Q9*Q9);tune=danceTune(st);const total=144;let at={i:3,j:8},dir=[0,-1],want=null,wantAt=0,n=0,seen=0,corners=0,move=null,near=0,last=-9;
    const paint=[lin(PAINT.yellow),lin(PAINT.red),lin(PAINT.blue),lin(PAINT.white)],on=(i,j)=>i>=0&&j>=0&&i<Q9&&j<Q9;
    const mark=(i,j,corner)=>{const k=j*Q9+i,c=count[k]=min(9,count[k]+1);pop[k]=1;const q=paint[corner?1+(corners%2):c===1?0:c===2?1:c===3?2:c%2?0:3];cells[k*4]=q.r;cells[k*4+1]=q.g;cells[k*4+2]=q.b;cells[k*4+3]=1};
    const turnTo=d=>{want=d;wantAt=time};
    function step(when,beat,b){
      // The step is decided at the last moment, on the beat.
      let corner=0;if(want&&time-wantAt<1.2){const cross=want[0]*dir[1]-want[1]*dir[0],same=want[0]===dir[0]&&want[1]===dir[1];if(cross){dir=want;corner=1}else if(!same){const s=on(at.i+dir[1],at.j+dir[0])?1:-1;dir=[dir[1]*s,dir[0]*s];corner=1}want=null}
      if(!on(at.i+dir[0],at.j+dir[1])){const a=[dir[1],dir[0]],b2=[-dir[1],-dir[0]],room=d=>{let k=0;while(on(at.i+d[0]*(k+1),at.j+d[1]*(k+1)))k++;return k};dir=room(a)>=room(b2)?a:b2;corner=1}
      if(corner)corners++;const to={i:at.i+dir[0],j:at.j+dir[1]};move={a:at,b:to,t0:when-.17,t1:when+.05,dir,corner};at=to;st.steps=n;const idx=max(0,min(12,(Q9-1-to.j)+[0,2,1,3][to.i%4]));path.push({idx,i:to.i,j:to.j,corner});if(path.length>200)path.shift();
      tune.step(b,when,{idx,corner:corner?corners:0,beat,n:n*2});n++;later(when-ear.time,()=>{mark(to.i,to.j,corner);mark(Q9-1-to.i,Q9-1-to.j,corner);feet('dance',corner)});club.ui.steps=n;
      if(corner&&corners===1)say('piet',calls.piet[1]);if(n===20&&corners<3)say('piet',calls.piet[0]);if(n===56)say('piet',calls.piet[3]);if(n===total-48)say('ellis',calls.ellis[0]);
    }
    const play=tune.play;tune.play=(k,when,beat,b)=>{if(k>=8&&k%2===0){if(n<total)step(when,beat,b);else if(!seen){seen=1;b.drum('crash',when,.7);b.drum('kick',when,.8);for(const q of [44,48,54,58,63])b.grand(q+12,when+.004*(q%5),{vel:.7,dur:beat*4});b.bass(32,when,{vel:.8,dur:beat*4});later(1.9,()=>{club.done=true;ear.stop(1.4)});return}}if(!seen)play(k,when,beat,b)};
    club.ui.total=total;
    return {begin(){ear.start(wrap(tune),{bpm:126})},down(){return false},move(){},up(){},
      turn:turnTo,key(k,down){const d={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}[k];if(!d)return false;if(down){if(want&&time-wantAt<.12&&want[0]*d[0]+want[1]*d[1]===0&&time-last>14){last=time;say('piet',calls.piet[2])}turnTo(d)}return true},
      stick(x,y){if(hypot(x,y)<.45)return;const d=abs(x)>abs(y)?[Math.sign(x),0]:[0,-Math.sign(y)];if(d[0]!==dir[0]||d[1]!==dir[1])turnTo(d)},
      tick(dt){while(tune.events.length)tune.events.shift();club.ui.hint=n<12?(touch?'Steer with the stick. Straight on, and corner':'Arrow keys. Straight on, and corner'):'';near+=dt;
        const now=ear.time;let x=fx(at.i),z=fz(at.j),yaw=null,sp=0;if(move){const t=smooth((now-move.t0)/(move.t1-move.t0));x=mix(fx(move.a.i),fx(move.b.i),t);z=mix(fz(move.a.j),fz(move.b.j),t);yaw=atan2(move.dir[0],move.dir[1]);sp=.0}
        const mid=(fx(0)+fx(Q9-1))/2,mz=(fz(0)+fz(Q9-1))/2,close=smooth(1-hypot(x-mid,z-mz)/.6)*.21,a=who.hero.puppet,b=who.piet.puppet;if(n){const sx=yaw===null?0:cos(yaw)*close,sz=yaw===null?0:-sin(yaw)*close;a.x=x+sx;a.z=z+sz;b.x=2*mid-x-sx;b.z=2*mz-z-sz;a.speed=b.speed=sp;{const q=move?[fx(move.b.i)+sx,fz(move.b.j)+sz]:[a.x,a.z];a.by={still:true,quick:.17,at:q};b.by={still:true,quick:.15,at:[2*mid-q[0],2*mz-q[1]]}}if(yaw!==null){a.yaw=yaw;b.yaw=yaw+PI}}
        for(let i=0;i<Q9*Q9;i++)if(pop[i]>.01){pop[i]*=exp(-dt*5)}const beat=ear.now();for(let i=0;i<Q9*Q9;i++)if(count[i])cells[i*4+3]=min(1,.86+.14*pop[i]);R.cells.needsUpdate=true;
        // He holds himself like a ruler and enjoys every inch of it.
        for(const k of ['hero','piet']){const p=who[k];if(!n)continue;const w=(beat||0)*PI;for(let i=0;i<2;i++){const s=i?1:-1,h=k==='piet'?1:.8;p.rig.root.updateWorldMatrix(true,false);V.set(s*(.30+.05*h),1.13+.05*sin(w+i*PI)*h,.20+.10*sin(w+i*PI)*h).applyMatrix4(p.rig.root.matrixWorld);F.set(-s*.2,.35,1).transformDirection(p.rig.root.matrixWorld);N.set(-s,0,0).transformDirection(p.rig.root.matrixWorld);W.set(s*.8,-1,-.4).transformDirection(p.rig.root.matrixWorld);reach(p.rig,i,V,{pole:W,fingers:F,palm:N,weight:.85});p.rig.arms[i].palm.tick(time+i,dt,'soft',{life:.5,seed:i})}p.rig.head.rotation.x+=.03*sin(w*2)}}};
  }
  const lin=h=>new T.Color(h);
  club.cat=cat;game={vanguard:tapeGame,smalls:tradeGame,bluenote:danceGame}[id]();club.game=game;
  club.begin=()=>{if(ear!==band&&band&&band.connect()&&band.ctx?.state==='running'){/* the sound came late */}club.phase='play';club.view='play';game.begin()};
  // ——— The eye ———
  // Each room has a place from where one sees both hands and faces.
  function framing(portrait){
    if(club.view==='talk'){
      const p=who[club.speaker]||who.piet,h=p.def.build.h,y=stageAt(p.x,p.z),near_=portrait?1.48:1.34,a=p.yaw+(R.sides?.[p.def.id]??.42);let r=near_;for(;r>.8;r-=.1)if(inside(R.ring.map(q=>[q[0]*.93,q[1]*.93]),p.x+sin(a)*r,p.z+cos(a)*r))break;
      E.set(p.x+sin(a)*r,y+h*(p.puppet.sit?1.18:1.56),p.z+cos(a)*r);A.set(p.x,y+h*(p.puppet.sit?1.06:portrait?1.36:1.42),p.z);const low=p.puppet.sit?.30:0;A.y-=low*0;return [portrait?46:40,r];
    }
    if(id==='vanguard'){E.set(.10*sin(time*.13),portrait?2.42:2.02,portrait?2.72:.72);A.set(0,portrait?.84:1.02,portrait?-2.0:-2.35);return [portrait?66:50,E.distanceTo(V.set(0,1,-1.75))]}
    if(id==='smalls'){E.set(portrait?-.38:.98,portrait?2.02:1.62,portrait?1.10:-1.15);A.set(portrait?-.90:-.62,portrait?1.00:1.10,-4.1);return [portrait?60:50,E.distanceTo(V.set(-1.0,1.1,-3.75))]}
    const k=min(1,(club.ui.steps||0)/20);{const f=portrait?who.hero.puppet.x*.42:0;E.set(.5*sin(time*.10)*(portrait?.3:1)+f,portrait?3.08:3.10,portrait?5.95:5.75);A.set(f,portrait?.30:.42,portrait?.30:-.30)}return [portrait?78:49,E.distanceTo(V.set(0,.8,R.floor.z(4)))];
  }
  let lens=null,came=null;club.arrive=()=>{came={t:0}};
  club.camera=(cam,dt)=>{
    lens??=makeDolly(cam,reduced);const portrait=cam.aspect<.9;let name,opt;
    if(came&&(came.t+=dt)<2.6||came&&club.view==='talk'&&!club.greeted_){
      // From the last step: the whole room, sinking and drawing nearer.
      const v=club.view;club.view='play';const [f,d]=framing(portrait);club.view=v;const u=smooth(came.t/3.2);E.y=min({vanguard:2.52,smalls:2.24,bluenote:3.17}[id],E.y+.42*(1-u)); // under the ceiling
      const back=.55*(1-u);V.subVectors(E,A).normalize();E.addScaledVector(V,inside(R.ring.map(q=>[q[0]*.95,q[1]*.95]),E.x+V.x*back,E.z+V.z*back)?back:0);club.focus=lens.take('room',E,A,f,d,dt,{cut:came.t<=dt+.001});if(club.phase==='play')came=null;return}
    const [f,focus]=framing(portrait);if(club.view==='talk'){name='talk:'+club.speaker;opt={secs:lens.name==='room'?1.7:.9,swing:.22,still:1}}else{name='play';opt={secs:1.8,swing:0,still:1}}
    // Follow what moves, softly, inside the shot.
    if(first||lens.name!==name){eye.copy(E);aim.copy(A);fov=f;first=false}else{const k=1-exp(-dt*(club.view==='talk'?3.4:2.2));eye.lerp(E,k);aim.lerp(A,k);fov+=(f-fov)*k}
    club.focus=lens.take(name,eye,aim,fov,focus,dt,opt);
  };
  club.tick=(dt,cam,talk)=>{
    time+=dt;u.uTime.value=time;u.uTick.value=(u.uTick.value+1)%61;R.near?.tick(who.piet.x*.5+who.hero.x*.5,who.piet.z*.5+who.hero.z*.5-1,0,-1,dt);ear.plan();const chat=club.view==='talk';stoop+=((chat?0:1)-stoop)*(1-exp(-dt*4));if(chat||club.stood!==false)for(const k in R.talk||{})if(who[k]&&!(id==='bluenote'&&club.phase==='play'))who[k].puppet.yaw=chat?R.talk[k]:stand[k][3];club.stood=chat;for(let i=0;i<due.length;i++)if(due[i][0]<=time){const [f]=due.splice(i--,1);f[1]()}
    for(const p of folk.people){const q=p.puppet,on=talk&&talk.who===p.def.id;q.look=chat&&p.def.id===club.speaker?max(-1.1,min(1.1,(R.sides?.[p.def.id]??.42)*.72)):0;q.free=p.def.id==='piet';q.talking=!!on;q.level=on&&talk.you?talk.age>.12&&talk.age<talk.seconds?max(.06,.34+.26*sin(talk.age*19)+.20*sin(talk.age*8.3+1)):0:level?.(voiceOf(p.def.id))||0;p.stage=on?{text:talk.text,seconds:talk.seconds,age:talk.age}:{};if(on)p.beat=(p.beat||0)}
    const beat=ear.now();folk.tick(time,{x:who.hero.x,z:who.hero.z,speed:0,facing:0,talk},cam,reduced());for(const p of folk.people)p.rig.root.updateMatrixWorld(true);
    for(const k in plays)plays[k].tick(ear.time,dt,beat,k==='horn'&&chat);for(const c of crowd)c.tick(ear.time,dt,beat);game.tick(dt,beat);
    cat?.tick(time,dt);
  };
  club.look=(id_,yaw)=>{const p=who[id_];if(p)p.puppet.yaw=yaw};
  club.dispose=()=>{ear.stop(.4);for(const p of folk.people)p.rig.dispose();scene.traverse(o=>{if(o.isMesh)o.geometry.dispose()});R.lamps.tex.dispose();R.lamps.grid.dispose();R.drop()};
  club.probe=r=>R.probe(r,...R.mid);
  return club;
}
