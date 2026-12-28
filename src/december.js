import {Paint} from './monet.js';

export const winterBounds={x:34,top:-37,bottom:27};
export const lowerIce=(x,z)=>Math.hypot((x-5)/11.6,(z+24.5)/4.7);
export const onIce=(x,z)=>Math.hypot((x-4)/8.71,(z+7.5)/5.91)<.99||lowerIce(x,z)<.99;
export const skatePoint=a=>[4+3.47*Math.cos(a),.03,-7.5+2.04*Math.sin(2*a)];
// The cutter crosses the centre twice. Only the next notch in the ice
// counts, so the two visits to the crossing cannot be confused.
export const notch=i=>skatePoint((i-2)*Math.PI/4);
export function ringCourse(scene){
  const marks=[];
  for(let i=0;i<8;i++){
    const [x,y,z]=notch(i+1),p=new Paint();
    for(let n=0;n<2;n++)for(let j=0;j<23;j++){
      const pt=k=>[x+(.51+.06*n)*Math.cos(.237*k),y+.009,z+(.51+.06*n)*Math.sin(.237*k)];
      p.dash(pt(j),pt(j+1),.018,0xffefb8,.006,0xfffbe6,[0,1,0]);
    }
    const cut=p.mesh(scene,'Nästa skär på isen');
    const ink=new Paint();
    for(let j=0;j<16;j++){
      const q=t=>notch(i+t/16);
      ink.dash(q(j),q(j+1),.036,0xe5cc83,.023,0xfff0ae,[0,1,0]);
    }
    marks.push([cut,ink.mesh(scene,'Spåret efter den röda kappan')]);
  }
  return w=>{
    marks.forEach(([cut,ink],i)=>{
      cut.visible=!!w.skating&&w.track===i;
      ink.visible=!!w.skating&&w.track>i;
    });
  };
}

export const winterSites={
 moment:[4,-7.5,'Följ den röda kappan',3.24],
 pieter:[-7.7,14.4,'Tala med Pieter',2.48],
 hearth:[-5.8,9.21,'Sök i askan',2.24],
 child:[-15.6,4.2,'Se vad pojken ritar',2.64],
 supper:[-23,-8,'Knacka på vid bordet',2.86],
 wheel:[24.42,6.12,'Undersök hjulet',3.19],
 sluice:[22.1,9.12,'Lyft luckan',2.32],
 stock:[5,-24.5,'Se på spelet',3.28],
 horse:[19,-22.6,'Lyssna vid släden',2.95],
 church:[12,-30,'Lyssna vid kyrkan',2.39],
 hunters:[-2.65,5.69,'Stanna hos jägarna',2.21],
 mill:[6.9,21,'Se ut från kvarnen',3.25],
 gate:[0,12.75,'Tillbaka till museet',1.72]
};
export const winterTitles={moment:'Övre dammen',pieter:'Pieter på höjden',hearth:'Elden vid värdshuset',child:'Pojkens ritbräda',supper:'Den tomma platsen',wheel:'Vattenhjulet',sluice:'Kvarnluckan',stock:'Nedre dammen',horse:'Vedsläden',church:'Kyrkan',hunters:'Jägarna',mill:'Väderkvarnen',gate:'Museet'};
export function winterGoal(s){
 const w=s.winter;
 if(!w)return s.discoveries?.[3]?'gate':'moment';
 if(w.end)return 'gate';
 if(!w.met)return 'pieter';
 if(w.skating)return 'moment';
 if(w.coal||w.bread)return 'pieter';
 if(w.charcoal)return 'child';
 if(w.mill)return 'supper';
 if(w.cracks===7)return 'sluice';
 if(w.branch==='supper')return 'wheel';
 if(w.branch==='child')return 'hearth';
 return w.track===8?'child':'moment';
}
export const firstSnow=[-.45,9.42,.155];
export function readWinter(old,found=false){
 const end=['child','supper'].includes(old?.end)?old.end:'';
 const coal=end==='child'||!!old?.coal,bread=end==='supper'||!!old?.bread,mill=bread||!!old?.mill;
 // Reload outside the skating camera. A practice run never costs a completed loop.
 const figureEight=old?!!old.figureEight||old.track===8:!!found;
 const track=figureEight?8:0;
 const seen={};
 for(const id of Object.keys(winterSites))if(old?.seen?.[id])seen[id]=true;
 return {day:Math.max(1,old?.day|0),met:!!end||!!old?.met,seen,end,coal,bread,mill,
   branch:['child','supper'].includes(old?.branch)?old.branch:'',
   charcoal:coal||!!old?.charcoal,cracks:mill?7:old?.cracks&7,track,figureEight,skating:false};
}
export function winterHint(s){
 const w=s.winter||{};
 if(w.skating)return 'Åk genom de ljusa skären. Två slingor delar samma mittpunkt.';
 return ({
  pieter:w.met?'Gå tillbaka till Pieter på höjden. Vem vill du visa honom?':'Se dig om på höjden bakom värdshuset. En man står och tecknar dalen.',
  child:w.charcoal?'Följ spåren runt värdshuset med kolbiten.':'Gå runt värdshuset. Ett barn gömmer en ljus planka bakom huset.',
  hearth:'Det ligger svarta träbitar där elden brunnit ner, utanför värdshuset.',
  moment:'En röd kappa rör sig annorlunda än de andra. Se vart skären leder på den övre dammen.',
  wheel:'Kvarnen står still. Se vad som sitter fast mellan skovlarna vid bäcken i öster.',
  sluice:'Hjulet är fritt. Följ bäcken mot stenbron och leta efter ett rött handtag.',
  supper:'Väster om värdshuset väntar någon vid ett bord dukat för två.',
  gate:'Dagen har gått vidare. Ramen på höjden leder till museet. Kyrkklockan kan kalla tillbaka morgonen.'
 })[winterGoal(s)];
}
export function winterLabel(w,id){
 if(w.skating)return 'Avbryt åket';
 if(id==='moment'&&w.track===8)return 'Åk åttan igen';
 if(id==='pieter'&&w.end)return 'Läs det lösa bladet';
 if(id==='child'&&w.charcoal&&!w.coal)return 'Räck fram kolbiten';
 if(id==='supper'&&w.mill&&!w.bread)return 'Dela brödet';
 if(id==='wheel'&&w.cracks===7)return 'Se på hjulet';
 if(id==='sluice'&&w.mill)return 'Hör vattnet';
 return winterSites[id]?.[2]||'';
}
export function skateStep(w,x,z){
 if(!w.skating||w.track>=8)return false;
 const [u,,v]=notch(w.track+1);
 if(Math.hypot(x-u,z-v)>.88)return false;
 if(++w.track===8){w.skating=false;w.figureEight=true}
 return true;
}
export function chip(w,index){
 if(index<0||index>=3||!Number.isInteger(index)||w.cracks&(1<<index))return false;
 w.cracks|=1<<index;
 return true;
}
export function lift(w){
 if(w.cracks!==7||w.mill)return false;
 w.mill=true;
 return true;
}
export function meet(w,who){
 if(w.end||!w.met||!(who==='child'?w.coal:who==='supper'&&w.bread))return false;
 w.end=who;
 return true;
}
