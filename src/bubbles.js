import {Vector3} from 'three';
// Short remarks above people's heads. Text is set as text, positions follow
// the camera and never take a tap away from the game.
export function makeBubbles(){
  const layer=document.createElement('div');layer.id='bubbles';layer.setAttribute('aria-hidden','true');
  document.getElementById('stage').after(layer);
  const live=new Map(),v=new Vector3();
  function clear(){for(const el of live.values())el.remove();live.clear()}
  const api={hero:null,extra:null,show:true,clear,set(list,cam){
    const all=[...list];if(api.hero?.x!==undefined)all.push(api.hero);if(api.extra)all.push(api.extra);
    const keep=new Set(),W=innerWidth,H=innerHeight;
    if(api.show&&cam)for(const b of all){
      const d=v.set(b.x,b.y,b.z).distanceTo(cam.position);v.project(cam);
      if(v.z>1||Math.abs(v.x)>1.05||v.y>1.1||v.y<-1||d>19)continue;
      let el=live.get(b.key);
      if(!el){el=document.createElement('p');layer.append(el);live.set(b.key,el)}
      if(el.dataset.line!==b.text){el.dataset.line=b.text;el.textContent=b.text;if(b.under){const small=document.createElement('small');small.textContent=b.under;el.append(small)}}
      el.className=b.key==='hero'?'mine':'';
      const fade=Math.min(1,b.age*6,Math.max(0,(b.life-b.age)*3))*Math.min(1,Math.max(0,(19-d)/6)),k=Math.max(.72,Math.min(1,6.5/d));
      const x=Math.max(96,Math.min(W-96,(v.x*.5+.5)*W)),y=Math.max(b.under?158:118,(.5-v.y*.5)*H);
      el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%) scale(${k.toFixed(3)})`;el.style.opacity=fade.toFixed(2);keep.add(b.key);
    }
    for(const [key,el] of live)if(!keep.has(key)){el.remove();live.delete(key)}
  }};
  return api;
}
