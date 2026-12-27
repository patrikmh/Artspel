import * as T from 'three';

// The city is a score. Avenues and buildings follow the proportions in the
// painting, including the long, deliberately unoccupied stretches of canvas.
export function makeBoogie(scene,art){
  const PI=Math.PI,TAU=2*PI;
  let seed=391281;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(random()*a.length)];
  const yellow=0xf5d016,red=0xb13425,blue=0x304b99,ash=0xdedddb,white=0xfbf9f5;
  const paper=document.createElement('canvas');paper.width=paper.height=512;
  const c=paper.getContext('2d');c.fillStyle='#fffeff';c.fillRect(0,0,512,512);
  // Carry actual oil-and-canvas grain from a quiet part of the picture into
  // the moving shapes. Reflected tiles avoid a conspicuous repeat edge.
  if(art?.image?.width>1000){
    c.globalAlpha=.72;
    for(let i of [-1,1])for(let j of [-1,1]){
      c.setTransform(i,0,0,j,256,256);
      c.drawImage(art.image,288,211,256,172,0,0,256,256)
    }
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
  }
  for(let i=0;i<23000;i++){
    c.fillStyle=i%2?'#4b40300f':'#ffffff41';
    c.fillRect(random()*512,random()*512,random()*1.8,random()*6)
  }
  const canvas=new T.CanvasTexture(paper);canvas.colorSpace=T.SRGBColorSpace;
  canvas.wrapS=canvas.wrapT=T.RepeatWrapping;
  const stock=new T.MeshBasicMaterial({map:canvas,vertexColors:true,side:T.DoubleSide,fog:false});
  const colours=new Map(),pos=[],rgb=[],uv=[],indices=[];
  function quad(x,z,w,d,y,col){
    const i=pos.length/3;
    if(!colours.has(col))colours.set(col,new T.Color(col));
    const colour=colours.get(col);
    for(let [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      const X=x+a*w,Z=z+b*d;
      pos.push(X,y,Z);
      uv.push(X*.097,Z*.097);rgb.push(colour.r,colour.g,colour.b)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3);
    return i
  }
  const xs=[39,79,142,266,625,671,967,1013,1060,1105];
  const zs=[36,192,410,504,652,724,838,984,1088];
  const rooms=[
    [173,43,54,136,red],[173,102,54,29,ash],[294,45,85,129,ash],[294,45,85,103,red],[314,81,44,40,white],
    [1026,115,68,41,blue],[90,224,53,60,blue],[153,303,103,76,yellow],[186,325,38,31,ash],
    [746,204,102,192,blue],[746,265,102,92,red],[774,296,54,41,yellow],[1000,233,73,68,red],
    [179,421,54,73,yellow],[191,444,29,29,ash],[461,420,79,222,yellow],[461,540,79,60,ash],
    [154,561,102,78,red],[325,517,77,122,yellow],[325,541,77,98,blue],[339,568,48,41,yellow],
    [739,513,28,128,yellow],[739,564,28,27,ash],[793,513,99,199,red],[814,551,61,51,white],
    [793,663,99,49,ash],[793,663,99,19,red],[977,550,117,59,yellow],[1025,550,27,59,red],
    [91,760,51,66,blue],[979,757,90,178,yellow],[979,757,69,67,blue],[979,854,69,57,red],
    [153,887,102,88,yellow],[194,901,32,34,ash],[509,1078,76,62,red]
  ];
  const movers=[],scale=5/(448-192);
  quad(-64,-56,128,112,-.07,0xfefdfa);
  // Mirror the city across each outer edge to continue the avenues at the
  // playable boundary. Every junction belongs to one of the through streets.
  for(let ix=-2;ix<=2;ix++)for(let iz=-1;iz<=1;iz++){
    const X=x=>(ix*1138+(ix%2?1138-x:x)-625)*scale;
    const Z=z=>(iz*1140+(iz%2?1140-z:z)-448)*scale;
    function rect(x,z,w,h,col,y){
      const a=X(x),b=X(x+w),d=Z(z),e=Z(z+h);
      if(Math.min(a,b)>46||Math.max(a,b)<-46||Math.min(d,e)>31||Math.max(d,e)<-32)return;
      return quad(Math.min(a,b),Math.min(d,e),Math.abs(a-b),Math.abs(d-e),y,col);
    }
    rooms.forEach(([x,z,w,h,col],i)=>rect(x,z,w,h,col,-.05+i*.0007));
    function street(at,j,across){
      const width=(across?[22,28,28,24,26,25,25,23,24]:[22,24,23,24,26,24,24,24,23,23])[j];
      const band=(s,len,h,col)=>across?rect(s,at-width/2,len,width,col,h):rect(at-width/2,s,width,len,col,h);
      const y=across?.012:0,end=across?1138:1140;
      // The original has a few suspended segments between paired avenues.
      const start=!across&&j===1?204:0;
      // The centre line shares the frequency of the bent key edges.
      for(let t=start;t<end;t+=48)band(t,Math.min(end-t,48),y,yellow);
      let s=start+Math.floor(random()*25);
      while(s<end){
        let len=pick([22,23,24,26,29,31]);
        band(s,Math.min(end-s,len),.005+y,pick([blue,red,ash,ash,ash,red,blue,ash]));
        s+=len+pick([21,22,25,24,23,27,56,128,75,46]);
      }
      const sign=(j+ix+iz)%2?1:-1;
      for(let i=0;i<3;i++){
        const s=start+(i+random())*(end-start-30)/3;
        const idx=band(s,25,.031+y,pick([red,blue,ash]));
        if(idx!==undefined)movers.push({idx,axis:across?0:2,sign,speed:[1,1.5,2][j%3],delay:(j%4)/4})
      }
    }
    xs.forEach((v,i)=>street(v,i,false));zs.forEach((v,i)=>street(v,i,true));
    for(let x of xs)for(let z of zs){
      if(random()<.18||(x===79&&z<204))continue;
      rect(x-12,z-12,24,24,pick([red,blue,ash,yellow,yellow,ash]),.025)
    }
  }
  // Three differently phased keys form one meeting place on the fifth avenue.
  const beacons=[];
  quad(-1.77,-5.75,3.54,1.50,.047,yellow);
  [red,yellow,blue].forEach((col,i)=>{
    const x=(i-1)*1.01;
    quad(x-.47,-5.55,.94,1.10,.049,col===yellow?ash:col);
    quad(x-.325,-5.32,.65,.64,.053,white);
    beacons.push({x,idx:quad(x-.2,-5.2,.4,.4,.057,col),i})
  });
  const cityEnd=pos.length/3;
  // A phrase is written by moving. Its last notes persist for several beats.
  const trail=Array.from({length:24},(_,i)=>quad(0,0,0,0,-.2,[red,yellow,blue,yellow][i%4]));
  const frame=[blue,white].map(col=>quad(0,0,0,0,.08,col));
  const geo=new T.BufferGeometry();
  const attr=new T.Float32BufferAttribute(pos,3);attr.setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',attr);
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(indices);
  const mesh=new T.Mesh(geo,stock);mesh.frustumCulled=false;mesh.name='Kvarteren i takt';scene.add(mesh);
  const clamp=k=>Math.max(0,Math.min(1,k)),ease=k=>(k=clamp(k),k*k*(3-2*k));
  let prev=0,wake=0,lastX=0,lastZ=0,lastStep=-1,wasWarped=false;
  // Decompose the standing waves into sine/cosine components once. Their
  // coefficients are shared at every point across the two street directions.
  const wave=new Float32Array(cityEnd*4);
  for(let i=4;i<cityEnd;i++){
    const x=pos[i*3],z=pos[i*3+2]+5;
    const strength=ease((Math.hypot(x*.5,z)-.35)/2.6);
    const sx=strength*Math.sin(z*.39),sz=strength*Math.sin(x*.45);
    wave[i*4]=sx*Math.cos(z*.55);wave[i*4+1]=-sx*Math.sin(z*.55);
    wave[i*4+2]=sz*Math.cos(x*.43);wave[i*4+3]=-sz*Math.sin(x*.43)
  }
  const notes=[];
  function box(idx,x,z,w,d,y){
    for(let i=0;i<4;i++)attr.setXYZ(idx+i,x+(i===0||i===3?-w:w),y,z+(i<2?-d:d))
  }
  function tick(time,state){
    const beat=time*1.8;
    const dt=Math.max(.001,Math.min(time-prev,.4));prev=time;
    if(time<.12&&state.speed<.01&&Math.hypot(state.x,state.z)<.10){
      notes.length=0;lastStep=-1;lastX=lastZ=0;
      trail.forEach(idx=>box(idx,0,0,0,0,-.2))
    }
    wake=clamp(wake+dt*(state.awake?.6:-1));
    const a=attr.array;
    if(!wake&&wasWarped)a.set(pos.slice(0,cityEnd*3));
    wasWarped=wake>0;
    // A single wave travels through the actual geometry when the player
    // releases the first curve. Intersections remain connected as it travels.
    const amp=ease(wake)*(.49+.057*Math.sin(TAU*beat)),phase=time*1.38;
    if(wake>0){
      const c=amp*Math.cos(phase),s=amp*Math.sin(phase),t=amp*Math.sin(phase*.75),b=amp*Math.cos(phase*.75);
      for(let i=12,j=16;i<cityEnd*3;i+=3,j+=4){
        a[i]=pos[i]+wave[j]*c+wave[j+1]*s;
        a[i+2]=pos[i+2]+wave[j+2]*t+wave[j+3]*b;
      }
    }
    for(const {idx,axis,sign,speed,delay} of movers){
      const q=beat-delay,n=Math.floor(q);
      const shift=sign*.47*speed*((n+ease((q-n)*1.6)+8)%16-8);
      for(let j=idx;j<idx+4;j++){
        const i=j*3;
        const x=pos[i]+(axis===0?shift:0),z=pos[i+2]+(axis===2?shift:0);
        const k=amp?amp*ease((Math.hypot(x*.5,z+5)-.35)/2.6):0;
        a[i]=x+(k?k*Math.sin((z+5)*.39)*Math.cos(phase+(z+5)*.55):0);
        a[i+2]=z+(k?k*Math.sin(x*.45)*Math.sin(phase*.75-x*.43):0);
      }
    }
    for(const {x,idx,i} of beacons){
      const q=beat*.5-i*.25,pulse=1-ease((q-Math.floor(q))*2.2);
      const half=.13+.154*pulse;
      box(idx,x,-5,half,half,.058);
    }
    const {x=0,z=0}=state;
    if(Math.hypot(x-lastX,z-lastZ)>.47&&Math.floor(beat*6)!==lastStep){
      lastStep=Math.floor(beat*6);notes.unshift([lastX,lastZ]);
      lastX=x;lastZ=z;if(notes.length>trail.length)notes.pop()
    }
    trail.forEach((idx,i)=>{
      const note=notes[i];if(!note)return;
      const r=.225*(1-.83*i/trail.length)*(.9+.17*Math.sin(beat*PI-i*.47));
      box(idx,...note,r,r,.061)
    });
    const accent=.051*(1-ease((beat%1)*2));
    box(frame[0],x,z,.746+accent,.5+accent,.087);
    box(frame[1],x,z,.706+accent,.46+accent,.097);
    attr.needsUpdate=true;
  }
  tick(0,{});
  return {height:()=>0,colliders:[],tick};
}
