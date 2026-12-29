// One stage, many mouths. People propose a line when something gives them a
// reason to speak; the director lets one of them have the silence, and then
// keeps it quiet for a while. Nobody talks over anybody, nobody repeats.
const {max,min,floor}=Math;
export function makeDirector(rand=Math.random){
  const heard=new Map(),spoke=new Map(),bags=new Map();
  let clock=0,floorUntil=0,quietUntil=3.5,best=null,held=false,scene=null;
  const score={react:5,greet:4,answer:4.5,story:3,act:2,chat:2};
  const api={
    // How long ago a line was heard, and somebody opened their mouth.
    age:line=>clock-(heard.get(line)??-999),silence:id=>clock-(spoke.get(id)??-999),
    get busy(){return clock<floorUntil},
    // The next line of a family. Every one is used before any comes back.
    draw(key,list,again=210){
      let bag=bags.get(key);
      if(!bag?.length){bag=list.map((_,i)=>i);for(let i=bag.length-1;i>0;i--){const j=floor(rand()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}bags.set(key,bag)}
      const line=list[bag[bag.length-1]];
      return api.age(line[0])<again?null:line;
    },
    used(key){bags.get(key)?.pop()},
    // {who, line:[en,sv], kind, d, reach, play()}
    propose(q){
      if(held&&q.kind!=='react'||q.d>q.reach||scene&&q.scene!==scene&&q.kind!=='react')return;
      if(clock<floorUntil&&q.kind!=='react')return;
      if(q.kind!=='react'&&q.kind!=='answer'&&(clock<quietUntil||api.silence(q.who)<(q.kind==='greet'?6:22)))return;
      q.score=score[q.kind]+1.4*(1-q.d/q.reach)+.5*rand();
      if(!best||q.score>best.score)best=q;
    },
    // Two people in the middle of an exchange are not to be interrupted.
    begin(name){scene=name},end(){scene=null;quietUntil=max(quietUntil,clock+6)},
    // Taken by something outside: a conversation, a menu, a painting.
    hold(on){if(held&&!on){quietUntil=max(quietUntil,clock+6);floorUntil=0}held=on},
    claim(seconds,rest=4.5){floorUntil=clock+seconds;quietUntil=floorUntil+rest},
    tick(dt,hurry=0){
      clock+=dt;const q=best;best=null;if(!q)return null;
      heard.set(q.line[0],clock);spoke.set(q.who,clock);if(q.key)api.used(q.key);
      const seconds=q.play()||1.5;
      // After a remark the night gets the word: longer when somebody is running.
      api.claim(seconds,q.kind==='chat'?.5:5.5+6*rand()+4*min(1,hurry));
      return q;
    }
  };
  return api;
}
// What people say belongs to what they do. Numbers are places in their list of
// remarks, then how long into the action it comes and how far it carries.
export const moments={
 anselm:{lamp:[[0,1],2.2,8],gaze:[[2],3,6]},
 odile:{offer:[[0,1],1.6,12],walk:[[2],1.5,6]},
 luc:{dance:[[2],.7,11],walk:[[0,1],.8,11]},
 colette:{point:[[2],.6,10],walk:[[0],.9,11]},
 matthieu:{read:[[1],4,6],walk:[[0],2,5]},
 hortense:{hang:[[0,2],2.6,7],scold:[[1],.8,8]},
 gaspard:{drink:[[0,1],1.7,8],point:[[2],1,10]},
 elise:{gaze:[[0],5,6],heart:[[1],2,6]},
 corbin:{inspect:[[0,1],1.2,13]},
 fantine:{knit:[[0,1],5,6]},
 theodule:{spy:[[0,2,1],4,7]}
};
