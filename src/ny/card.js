// The card with a hole in it. Mondrian cuts a window in a piece of cardboard,
// and through it one looks for a place from where the street behaves. Every
// window knows where one stands, which way one looks, and the few lines that
// carry the picture: measured in a square of forty degrees, minus one to one.
const {min,max,abs,hypot,exp,sin,cos,atan2,PI,tan}=Math,sat=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>(x=sat(x),x*x*(3-2*x)),wrap=a=>atan2(sin(a),cos(a));
const Y='#efb71c',R='#c8281a',B='#2450a8',G='#c9c4b6',K='#1b1a18';
// line: [from, to, colour, thickness, where it goes when it has been understood]
export const windows={
  avenue:{at:[-66,-150],yaw:3.5,pitch:.10,title:'The avenue',year:'1943',story:2,
    lines:[[[.02,.98],[.02,-.65],Y],[[.33,.67],[.33,-.30],Y],[[-.58,-.42],[.57,-.42],Y],[[-.47,.14],[-.47,-.28],Y],[[-.72,.28],[-.47,.14],Y,1,[[-.86,.14],[.33,.14]]]],
    planes:[[-.28,.73,.13,R],[.44,-.44,.15,R],[.20,-.14,.11,B],[.02,-.42,.09,B],[.33,.14,.09,R],[-.47,-.42,.09,G]]},
  tree:{at:[-83,6.5],yaw:3.6,pitch:.42,title:'What holds a tree up',year:'1908 – 1911',story:3,
    lines:[[[.17,-.82],[.096,.14],K,1.5,[[.10,-.90],[.10,.16]]],[[.096,.14],[.01,.98],K,1.3,[[.10,.16],[.10,.90]]],[[.09,-.20],[-.50,.72],K,1.2,[[-.84,.16],[.10,.16]]],[[.13,.09],[.47,.42],K,1,[[.10,-.22],[.78,-.22]]],[[.47,.42],[.62,.65],K,.9,[[.46,-.54],[.46,.54]]],[[-.20,.26],[-.62,.44],K,.7,[[-.42,-.54],[-.42,.56]]],[[-.02,.48],[-.34,.66],K,.7,[[-.42,.52],[.46,.52]]]],
    planes:[[-.16,.34,.30,R],[.28,-.38,.26,'#8b8f98']],turns:true},
  sea:{at:[8,182],yaw:2.6,pitch:-.16,title:'The sea at Domburg',year:'1915',story:3,
    lines:[[[-.70,.29],[.40,.29],K,.8],[[-.08,.90],[-.08,.31],K,.8],[[-.08,-.24],[-.08,-.86],K,.8],[[-.62,-.10],[.62,-.10],K,.8]],planes:[],sea:true},
  corner:{at:[-133,-66],yaw:5.5,pitch:.05,title:'Where two streets forgot to be parallel',year:'1943',
    lines:[[[.30,.68],[.30,-.36],Y],[[-.62,-.28],[.30,-.38],Y,1,[[-.70,-.30],[.70,-.30]]],[[.616,.28],[.616,-.36],Y],[[-.66,.10],[.30,.16],Y,1,[[-.82,.16],[.80,.16]]],[[-.30,.03],[-.30,-.28],Y,1,[[-.30,.66],[-.30,-.66]]]],
    planes:[[-.42,.42,.18,B],[.30,.16,.09,R],[.10,-.12,.24,Y],[.616,-.30,.09,B],[-.06,.55,.14,G]]},
  escape:{at:[-128,-72],yaw:.55,pitch:.18,title:'Stairs that lead to the evening',year:'1943',
    lines:[[[-.50,.72],[.18,.52],Y,1,[[-.40,.60],[.40,.60]]],[[-.52,.13],[.18,-.05],Y,1,[[-.94,.04],[.94,.04]]],[[-.36,-.10],[-.36,-.62],Y,1,[[-.36,.60],[-.36,-.62]]],[[-.07,-.12],[-.07,-.82],Y,1,[[-.07,.90],[-.07,-.90]]],[[-.40,.02],[-.02,.52],Y,1,[[-.62,-.38],[.62,-.38]]]],
    planes:[[-.21,-.44,.20,R],[-.36,.04,.09,B],[.20,.24,.18,Y],[-.07,.60,.09,R],[.30,-.20,.14,G]]},
  signs:{at:[-24,136],yaw:2.6,pitch:.12,title:'Coffee and laundry',year:'1943',
    lines:[[[-.42,.20],[-.42,-.50],Y,1,[[-.42,.56],[-.42,-.56]]],[[.806,.16],[.806,-.10],Y,1,[[.66,.33],[.66,-.33]]],[[-.25,.28],[.22,.28],Y,1,[[-.70,.28],[.70,.28]]],[[-.25,.28],[-.25,-.34],Y],[[-.40,-.34],[.40,-.34],Y,1,[[-.64,-.34],[.64,-.34]]]],
    planes:[[-.30,.09,.12,Y],[.66,.03,.16,B],[-.42,-.34,.09,R],[.10,-.02,.26,G],[-.25,.28,.09,B]]}
};
export const windowIds=Object.keys(windows),TAN=tan(20*PI/180);
// Pier and ocean: short strokes, up and across, in an oval.
export function waves(seed=7){let s=seed;const r=()=>(s=s*16807%2147483647)/2147483647,out=[];for(let i=0;i<150&&out.length<96;i++){const a=r()*2*PI,d=Math.sqrt(r())*.86,x=cos(a)*d*.94,y=sin(a)*d*.78,l=(.035+.075*r())*(1-.3*d),v=r()<.36+.25*(abs(x)<.12);if(abs(x)+abs(y)>1.02)continue;out.push(v?[[x,y+l],[x,y-l]]:[[x-l*1.2,y],[x+l*1.2,y]]);if(r()<.32)out.push(v?[[x-l*.8,y+l*.2],[x+l*.8,y+l*.2]]:[[x,y+l*.8],[x,y-l*.8]])}return out}
const NS='http://www.w3.org/2000/svg',el=(n,a={})=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e};
// What the window holds, once found: the same drawing on the screen and in the sketchbook.
export function pictureOf(id){const w=windows[id];return {ground:'#eee9dc',lines:w.lines.map(([a,b,c,k=1,to])=>[...(to||[a,b]),c,k]),planes:w.planes,small:w.sea?waves():[]}}
export function makeCard(root){
  const box=document.createElement('div');box.id='nyWindow';box.hidden=true;const svg=el('svg',{'aria-hidden':'true'});box.append(svg);const cap=document.createElement('p');box.append(cap);root.append(box);
  let w=null,S=1,W=0,H=0,cx=0,cy=0,lines=[],planes=[],small=[],ground,card;
  const at=p=>[cx+p[0]*S,cy-p[1]*S];
  // How large the hole is, and which lens makes a square of forty degrees fill it.
  function size(){const n=innerWidth,m=innerHeight;if(n===W&&m===H)return;W=n;H=m;const tall=n<m;S=min(n*.485,m*(tall?.40:.455));cx=n/2;cy=m*(tall?.44:.485);svg.setAttribute('viewBox',`0 0 ${n} ${m}`);svg.setAttribute('width',n);svg.setAttribute('height',m);if(w)build()}
  function build(){
    svg.replaceChildren();const d=`M${cx} ${cy-S}L${cx+S} ${cy}L${cx} ${cy+S}L${cx-S} ${cy}Z`,o=40,out=`M${-W} ${-H}H${2*W}V${2*H}H${-W}Z`;
    const defs=el('defs');defs.innerHTML=`<clipPath id="nyHole"><path d="${d}"/></clipPath><filter id="nyPulp" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9 .7" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .29  0 0 0 0 .2  0 0 0 .55 -.14"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;svg.append(defs);
    const inner=el('g',{'clip-path':'url(#nyHole)'});ground=el('path',{d,fill:'#eee9dc',opacity:0});inner.append(ground);const t=S*.088;
    planes=w.planes.map(([x,y,s,c])=>{const p=at([x,y]),e=el('rect',{x:-s*S/2,y:-s*S/2,width:s*S,height:s*S,fill:c});e.p=p;inner.append(e);return e});
    lines=w.lines.map(([a,b,c,k=1,to])=>{const g=el('g'),shade=el('line',{stroke:'#0006','stroke-width':t*k}),e=el('line',{stroke:c,'stroke-width':t*k});g.append(shade,e);inner.append(g);g.d={a,b,to:to||[a,b],e,shade,c,k};return g});
    small=w.sea?waves().map(([a,b],i)=>{const p=at(a),q=at(b),e=el('line',{x1:p[0],y1:p[1],x2:q[0],y2:q[1],stroke:K,'stroke-width':S*.017,opacity:0});inner.append(e);e.w=(i*7%96)/96;return e}):[];
    // Planes lie on top of lines, as small squares do in his pictures.
    for(const e of planes)inner.append(e);svg.append(inner);
    card=el('g');card.append(el('path',{d:out+d,'fill-rule':'evenodd',fill:'#cdb991'}),el('path',{d:out+d,'fill-rule':'evenodd',fill:'#fff',filter:'url(#nyPulp)'}),el('path',{d,fill:'none',stroke:'#6d5a3a','stroke-width':2.2}),el('path',{d:`M${cx} ${cy-S-3}L${cx+S+3} ${cy}`,fill:'none',stroke:'#fff6df','stroke-width':1.6,opacity:.7}));svg.append(card);void o;
  }
  addEventListener('resize',()=>{if(w){W=0;size()}});
  return {box,get fov(){size();return 2*Math.atan(TAN*(H/2)/S)*180/PI},get shift(){return [cx/W-.5,cy/H-.5]},
    open(id,text){w=windows[id];W=0;box.hidden=false;size();cap.textContent=text||'';requestAnimationFrame(()=>box.classList.add('on'))},
    close(){box.classList.remove('on','found');setTimeout(()=>{if(!box.classList.contains('on')){box.hidden=true;w=null}},760)},
    caption(t){cap.textContent=t},
    // near: how well it fits, 0 to 1. fill: from tape on a view to a picture.
    draw(near,fill,time,dt){
      if(!w)return;const g=smooth((fill-.10)/.5),turn=smooth((fill-.30)/.50),calm=1-near;
      ground.setAttribute('opacity',(.97*g).toFixed(3));
      lines.forEach((l,i)=>{const d=l.d,j=calm*.030,k=(n)=>j*sin(time*(1.3+.27*i)+i*2.1+n),a=at([mix(d.a[0],d.to[0][0],turn)+k(0),mix(d.a[1],d.to[0][1],turn)+k(1)]),b=at([mix(d.b[0],d.to[1][0],turn)+k(2),mix(d.b[1],d.to[1][1],turn)+k(3)]);
        for(const [e,o] of [[d.shade,1.6],[d.e,0]]){e.setAttribute('x1',a[0]+o);e.setAttribute('y1',a[1]+o);e.setAttribute('x2',b[0]+o);e.setAttribute('y2',b[1]+o)}
        // A tree is red first, then grey, then only what holds it up.
        if(w.turns)d.e.setAttribute('stroke',fill<.05?R:turn<.45?R:turn<.8?'#6c7078':K);d.shade.setAttribute('opacity',(.5*g).toFixed(2));l.setAttribute('opacity',mix(.30+.42*near**2,1,sat(fill*4)).toFixed(3))});
      planes.forEach((e,i)=>{const s=smooth((fill-.45-.05*i)/.12),b=1+.25*sin(PI*s);e.setAttribute('transform',`translate(${e.p[0]} ${e.p[1]}) scale(${(s*b).toFixed(3)})`)});
      for(const e of small)e.setAttribute('opacity',smooth((fill-.25-.5*e.w)/.10).toFixed(2));void dt;
    }};
}
// The hand that holds it: a step to the side, a turn of the head, and the
// moment when it fits. Kept apart from the drawing, so that it can be tested.
export function makeLook(id,from){
  const w=windows[id],clampA=(a,k)=>max(-k,min(k,a)),dx=from.x-w.at[0],dz=from.z-w.at[1],l=hypot(dx,dz)||1,k=min(.85,max(.5,l))/l;
  const s={id,w,ox:dx*k,oz:dz*k,yaw:w.yaw+(clampA(wrap(from.yaw-w.yaw),.42)||.3),pitch:w.pitch+clampA((from.pitch||0)-w.pitch,.16),held:0,near:0,fit:9,t:0,found:0,phase:'look'};if(abs(wrap(s.yaw-w.yaw))<.16)s.yaw=w.yaw+(wrap(s.yaw-w.yaw)<0?-.24:.24);
  s.turn=(a,b)=>{if(s.phase!=='look')return;s.yaw=w.yaw+clampA(wrap(s.yaw+a-w.yaw),.62);s.pitch=w.pitch+clampA(s.pitch+b-w.pitch,.34)};
  s.tick=(dt,x=0,y=0)=>{
    s.t+=dt;if(s.phase==='look'){
      if(hypot(x,y)>.06){s.ox+=(cos(s.yaw)*x+sin(s.yaw)*y)*dt*.55;s.oz+=(sin(s.yaw)*x-cos(s.yaw)*y)*dt*.55;const d=hypot(s.ox,s.oz);if(d>.95){s.ox*=.95/d;s.oz*=.95/d}}
      const a=wrap(s.yaw-w.yaw),b=s.pitch-w.pitch,d=hypot(s.ox,s.oz);s.fit=hypot(a*cos(w.pitch),b)/.034+max(0,d-.10)/.30;s.near+=(sat(1-(s.fit-.6)/9)-s.near)*(1-exp(-dt*8));
      // Close to it the hand steadies itself, the longer one tries the more.
      const help=s.fit<4.2?.9+min(3,s.t*.05):s.t>40?.25:0;if(help){const q=exp(-dt*help);s.yaw=w.yaw+a*q;s.pitch=w.pitch+b*q;s.ox*=q;s.oz*=q}
      s.held=s.fit<1?s.held+dt:max(0,s.held-dt*2);if(s.held>.45){s.phase='found';s.found=0}
    }else{const q=exp(-dt*7);s.yaw=w.yaw+wrap(s.yaw-w.yaw)*q;s.pitch=w.pitch+(s.pitch-w.pitch)*q;s.ox*=q;s.oz*=q;s.near=1;s.found+=dt}
    return s;
  };return s;
}
