import {studyPreview} from './paint.js';

// No world is entered and no story flags are changed in the open studio.
const list=[
 ['light','The lamp'],['bridge','The stone bridge'],['quay','The harbour'],['wind','The pennants'],
 ['crows','The wheat field'],['mill','The windmill'],['well','The well'],['almond','Almond Blossom'],
 ['grove','The cypresses'],['letter','The letter to Theo'],['orbit','The star’s orbit'],
 ['chart','Eleven lights'],['star','The boy’s sun'],['pond','Two hands'],['dawn','Morning in the window']
];
export function studio({draw,panel,show,back,night,sound}){
 const previews=new Map(),finished=new Map();
 let scroll=0;
 function choose(){
  panel('The Starry Night','<p>Practise freely. Your story stays exactly as you left it.</p><div id="studies"></div>',[['Back',back]],back);
  const holder=document.getElementById('studies'),sheet=document.getElementById('sheet');
  const pending=[];
  for(const [tag,name] of list){
   const b=document.createElement('button'),c=document.createElement('canvas'),text=document.createElement('span');
   b.dataset.study=tag;b.className='practice';
   const draft=draw.draft(tag),partial=!!draft?.length;
   c.width=320;c.height=192;c.setAttribute('aria-hidden','true');
   text.textContent=name+(finished.has(tag)?'  ✓':'');
   b.append(c,text);holder.appendChild(b);
   if(partial){
    const tab=document.createElement('small');tab.textContent='Draft';b.append(tab);
    b.setAttribute('aria-label',name+' · Keep painting')
   }
   if(!partial&&previews.has(tag))c.getContext('2d').putImageData(previews.get(tag),0,0);
   else pending.push(()=>{
    studyPreview(c,tag,night,partial?draft:finished.get(tag));
    if(!partial)previews.set(tag,c.getContext('2d').getImageData(0,0,c.width,c.height))
   });
   b.onclick=()=>{
    if(sound.enabled)sound.start();
    scroll=sheet.scrollTop;show('art');
    draw(tag,paths=>{
     if(paths){finished.set(tag,paths);previews.delete(tag)}
     choose();document.querySelector('[data-study="'+tag+'"]')?.focus({preventScroll:true})
    })
   }
  }
  sheet.scrollTop=scroll;
  function paintOne(){
   if(!holder.isConnected||document.getElementById('panel').hidden)return;
   pending.shift()?.();
   if(pending.length)requestAnimationFrame(paintOne)
  }
  if(pending.length)requestAnimationFrame(paintOne)
 }
 return choose
}
