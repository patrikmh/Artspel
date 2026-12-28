import * as T from 'three';
import {Paint,groundCanvas,sampler,mul,tint} from './pigment.js';

const {sin,cos,min,max,PI,abs}=Math,turn=PI*2;

// The long ridges are laid on in the direction in which a branch grows.
// Small strokes in a second colour sit on one edge of the impasto.
function barkStudy(){
  const [rand,choose]=sampler(19403);
  const cool=['#404876','#554b72','#474266','#676594','#646583','#38586c','#463f68'];
  const ochre=['#b78368','#b49472','#be967f','#8d6563','#967568','#a58688'];
  const shade=['#5f5569','#845a6c','#72617b','#6d617e','#614c69','#6e6a87','#795c72'];
  const sky=['#77a4b9','#89a6bf','#9694c4','#aac1cd','#778dac','#6a9a9d'];
  const flash=['#eebd8a','#f7da9d','#e4c8ad','#d79881','#fcc784','#cec985'];
  const moss=['#618479','#719382','#7e955b','#acb568','#aeb764','#587978'];
  return groundCanvas(1024,(g,n)=>{
    g.fillStyle='#66566e';g.fillRect(0,0,n,n);g.lineCap='round';
    // Wrap marks on both axes to keep the seam closed around the trunk.
    function trail(x,y,dx,dy,bow,w,c,opacity){
      let ax=min(x,x+dx,x+dx*.5+bow)-w,bx=max(x,x+dx,x+dx*.5+bow)+w;
      let ay=min(y,y+dy)-w,by=max(y,y+dy)+w;
      g.lineWidth=w;g.strokeStyle=c;g.globalAlpha=opacity;g.beginPath();
      for(let u=ax<0?n:0;u>=(bx>n?-n:0);u-=n){
        for(let v=ay<0?n:0;v>=(by>n?-n:0);v-=n){
          g.moveTo(x+u,y+v);
          g.quadraticCurveTo(x+u+dx*.5+bow,y+v+dy*.5,x+u+dx,y+v+dy);
        }
      }
      g.stroke();
    }
    const grain=(x,y)=>x+14*sin((x+3*y)*turn/n)+9*cos((3*x-5*y)*turn/n)+7*sin((7*x+4*y)*turn/n);
    // Warm grey underpainting with cool blooms in the hollows.
    for(let i=0;i<790;i++){
      const x=rand(0,n),y=rand(0,n),k=sin(.016*x+.008*y)+cos(.022*y-.011*x);
      trail(x,y,rand(-43,41),rand(29,171),rand(-31,30),rand(23,81),choose(k>.86?ochre:k<-.3?cool:shade),rand(.21,.56));
    }
    for(let band=0;band<68;band++){
      const x=band*n/68+rand(-6,6),width=rand(7,28);
      for(let i=0;i<22;i++){
        const y=rand(0,n),length=rand(24,118),bias=rand(-15,13),w=rand(.21,1.02)*width;
        const u=grain(x,y)+bias,d=grain(x,y+length)-u+bias;
        const bow=grain(x,y+.5*length)+bias-u-.5*d+rand(-4,4);
        const lum=sin(.018*x+.009*y)+cos(.009*x-.024*y)+rand(-1,1);
        const c=choose(lum>.71?ochre:lum<-.43?cool:shade);
        trail(u,y,d,length,bow,w,c,.82);
        trail(u+w*.43,y+4,d,length*.93,bow,w*rand(.12,.44),choose(cool),rand(.27,.75));
        const hi=choose(lum>.6?flash:sky);
        for(let j=0;j<3;j++){
          const start=rand(0,.35),end=rand(.45,1.09),offset=w*rand(-.59,.18);
          const f=t=>t*d+2*t*(1-t)*bow;
          trail(u+offset+f(start),y+length*start,f(end)-f(start),length*(end-start),
            bow*(end-start)**2,rand(.51,2.32),j===2?choose(shade):hi,rand(.32,.85));
        }
      }
    }
    // Deep fissures and a narrow, sunlit lip.
    for(let i=0;i<130;i++){
      const x=rand(0,n),y=rand(0,n),len=rand(44,209),w=rand(1.3,6.1);
      const k=choose(['#302845','#302f57','#483452','#3d3551']);
      for(let j=0;j<4;j++){
        const a=y+j*len/4,l=len*.25,u=grain(x,a),d=grain(x,a+l)-u;
        const c=grain(x,a+l*.5)-u-.5*d;
        trail(u,a,d,l,c,w*rand(.37,1),k,.83);
        trail(u-w*.64-1,a,d,l,c,w*.34,choose(j%2?ochre:sky),.84);
      }
    }
    // Broken rings left by old pruning, and flecks of lichen.
    for(let k=0;k<13;k++){
      const x=rand(44,n-44),y=rand(81,n-81),r=rand(8,28);
      for(let i=0;i<19;i++){
        const a=rand(0,turn),b=a+rand(.4,2.12),u=rand(.42,1.31)*r;
        const p=t=>[u*cos(t)+.21*u*sin(t),1.63*u*sin(t)];
        const [ax,ay]=p(a),[bx,by]=p(b),[cx,cy]=p((a+b)*.5);
        g.beginPath();g.moveTo(x+ax,y+ay);
        g.quadraticCurveTo(x+2*cx-.5*(ax+bx),y+2*cy-.5*(ay+by),x+bx,y+by);
        g.strokeStyle=choose(i%3?cool:ochre);g.globalAlpha=.89;g.lineWidth=rand(.9,5);g.stroke();
      }
      trail(x,y-r*.51,r*.18,r,1.4,r*.67,'#322c4a',.91);
    }
    for(let i=0;i<145;i++){
      const x=rand(0,n),y=rand(0,n),green=i%2;
      for(let j=0;j<14;j++){
        const w=rand(1.1,7.2),u=x+rand(-12,12),v=y+rand(-22,25);
        trail(u,v,rand(-4,7),rand(2,13),-1,w,choose(green?moss:sky),rand(.41,.9));
        if(j%3===0)trail(u,v,rand(-4,4),rand(-6,2),1,w*.44,choose(flash),.87);
      }
    }
    // Break the broad shoulders with the smaller threads of a dry brush.
    // Paired light and dark hairs leave low ridges of coloured paint.
    for(let i=0;i<2600;i++){
      const x=rand(0,n),y=rand(0,n),l=rand(4,38),u=grain(x,y),d=grain(x,y+l)-u+rand(-2,3);
      const bend=rand(-1.6,2.4),w=rand(.39,1.52);
      trail(u,y,d,l,bend,w,choose(cool),.77);
      trail(u+w,y,d,l*.84,bend,w*.69,choose(i%2?flash:sky),.61);
    }
    g.globalAlpha=1;
    const paint=g.getImageData(0,0,n,n);
    if(!paint?.data)return;
    const pixels=paint.data,base=pixels.slice(),mask=n-1;
    for(let y=0;y<n;y++){
      const sweep=sin(y*.036)*3+sin(y*.19)*1.3;
      for(let x=0;x<n;x++){
        const i=(x+n*y)*4;
        const offset=Math.round(sweep*cos(x*.021)+rand(-.69,.67));
        const at=((x+offset&mask)+n*y)*4;
        const left=((x+offset-1&mask)+n*y)*4,right=((x+offset+1&mask)+n*y)*4;
        const gain=(base[right]-base[left])*.21+rand(-6.8,6.8);
        for(let c=0;c<3;c++)pixels[i+c]=base[at+c]+gain;
      }
    }
    g.putImageData(paint,0,0);
  });
}

// Parallel-transport the cross-section down the branch, rather than
// projecting the grain onto its faces. This keeps it intact around a turn.
export function makeBark(){
  const wood=new Paint(),uv=[],[rand]=sampler(76343);
  function limb(nodes,radii,col,n=5){
    const big=n>=9,steps=(nodes.length-1)*(big?4:1),sides=big?24:n;
    const points=nodes.map(p=>new T.Vector3(...p));
    const curve=big?new T.CatmullRomCurve3(points):null;
    const u0=rand(0,1),phase=rand(0,turn),width=min(1,max(.19,2.28*radii[0]));
    let prev,frame,length=0,v0=rand(0,1);
    const shade=tint(0x9fb7f5,col,.12),lit=tint(0xffe6ae,col,.076);
    for(let row=0;row<=steps;row++){
      const t=row/steps,k=t*(nodes.length-1),index=min(nodes.length-2,Math.floor(k)),mix=k-index;
      const p=big?curve.getPoint(t):points[row];
      const axis=big?curve.getTangent(t):points[min(row+1,steps)].clone().sub(points[max(0,row-1)]).normalize();
      if(prev)length+=prev.distanceTo(p);
      if(!frame)frame=new T.Vector3(1,0,0);
      if(Math.abs(frame.dot(axis))>.991)frame=abs(axis.z)<.83?new T.Vector3(0,0,1):new T.Vector3(1,0,0);
      frame.addScaledVector(axis,-frame.dot(axis)).normalize();
      const other=axis.clone().cross(frame),start=wood.v.length/3;
      const radius=radii[index]+(radii[index+1]-radii[index])*mix;
      for(let j=0;j<=sides;j++){
        const a=turn*j/sides+phase;
        const ridge=.59*sin(5*a+length*1.1)+.28*sin(9*a-length*1.8)+.13*sin(3*a+length);
        const r=radius*(1+ridge*(big?.109:.07));
        const normal=frame.clone().multiplyScalar(cos(a)).addScaledVector(other,sin(a));
        const v=p.clone().addScaledVector(normal,r);
        const sun=max(0,normal.y*.64-normal.x*.68+normal.z*.29);
        const dapple=.57+.18*sin(v.x*5-v.z*2+v.y*7)+.25*sin(v.x*2.7+4*v.z+v.y*4.8);
        const bright=min(1,.17+sun*.86+.44*dapple);
        const wash=tint(shade,lit,bright*.91);
        const base=min(1,max(.55,(v.y+.34)*.78));
        const light=base*(.72+sun*.79+dapple*.56+ridge*.19);
        wood.vtx(v.toArray(),mul(wash,light));
        uv.push(u0+width*(j/sides+.021*sin(a*3+length)),v0+length*.246);
        if(row&&j){
          const h=start+j,l=h-sides-1;
          wood.ids.push(l-1,h-1,h,l-1,h,l);
        }
      }
      prev=p;
    }
  }
  function finish(scene){
    const m=wood.mesh(scene,'Écorces des saules',{map:barkStudy()});
    m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    return m;
  }
  return {limb,finish};
}

// Long, individual willow leaves, painted in two passes: a cool, broad body
// and a narrower band of direct light picked up along the fold.
export function willowStudy(){
  const [rand,choose]=sampler(30639);
  const low=['#8791c4','#a9adc3','#91abd8','#98badc','#aba6c8'];
  const half=['#cedebf','#afd2cd','#adbfc7','#c8cacc','#cbcdac','#bddca2'];
  const sun=['#ffefa9','#fff6c1','#e6f4a1','#fff0d4','#ffffdc','#eafde6'];
  const rim=['#fff7c0','#ffe6ab','#ffffff','#ffffc8'];
  return groundCanvas(1024,g=>{
    g.lineCap='round';
    function trace(x,y,dx,dy,b,w,c){
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+b+dx*.5,y+dy*.43,x+dx,y+dy);
      g.lineWidth=w;g.strokeStyle=c;g.stroke();
    }
    function leaf(x,y,side,len,width,open,c){
      const dx=side*len*open,dy=len*(1.09-.36*open),a=dx*.47+width*side;
      const lit=choose(rim);
      g.fillStyle=c;g.beginPath();g.moveTo(x,y);
      g.bezierCurveTo(x+a*1.41,y+dy*.17,x+dx+width*side,y+dy*.76,x+dx,y+dy);
      g.quadraticCurveTo(x+a-width*side*1.54,y+dy*.65,x,y);g.fill();
      trace(x,y,dx,dy,side*width*.43,width*.286,c);
      const u=x+side*width*.39;
      trace(u,y+width*.29,dx*.91,dy*.89,side*width*.73,width*.23,choose(half));
      trace(u,y,dx*.79,dy*.73,side*width*.85,width*.19,lit);
      if(rand(0,1)<.47)trace(x,y,dx*.64,dy*.69,side*width*.23,width*.12,choose(low));
    }
    for(let i=0;i<4;i++){
      g.save();g.translate((i%2)*512,(i>>1)*512);g.scale(2,2);
      g.beginPath();g.rect(6,6,244,244);g.clip();
      for(let j=0;j<14;j++){
        const start=rand(31,225),phase=rand(0,turn),offset=rand(-15,14);
        const length=rand(151,224)-abs(start-128)*.31;
        const xAt=y=>start+sin(y*.037+phase)*5.2+offset*y/231;
        const shade=j<6?low:j<11?half:sun;
        for(let y=9;y<length;y+=15){
          const x=xAt(y);
          trace(x,y,xAt(y+15)-x,15,0,rand(.61,1.69),choose(shade));
        }
        let side=j%2?1:-1;
        for(let y=rand(9,24);y<length;y+=rand(3.1,7.3)){
          const len=rand(9,26),width=rand(2,5.3),open=rand(.14,.96);
          const light=.37*sin(phase+y*.064)+.63*sin(start*.057-y*.018);
          const c=choose(light+rand(-.5,.4)>.48?sun:shade);
          leaf(xAt(y),y,side,len,width,open,c);
          if(rand(0,1)<.29)leaf(xAt(y+2),y+2,-side,len*.81,width*.74,.36,choose(shade));
          side=-side;
        }
      }
      g.restore();
    }
  });
}
