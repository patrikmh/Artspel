// Lay a thick, tapered stroke a bristle at a time. The raised edge of the
// last stroke catches light even across a darker, earlier field of colour.
// The tile wraps in both directions. Each tree winds it around its own axis.
export function treePaint(map, cypress) {
  const {sin,cos,PI,min,max,floor} = Math, tau=2*PI;
  const canvas=map.image, g=canvas.getContext('2d');
  // Also allow the canvas-less model used for testing the route geometry.
  if (!g.getImageData(0,0,1,1)?.data) return map;
  const n=canvas.width;
  const img=g.getImageData(0,0,n,n), rgb=img.data, thick=new Float32Array(n*n);
  let seed=cypress?192174:954016;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const palette=(cypress?
    '0b111c 141d29 0e2424 21352f 152832 17312e 192e37 1c242c 0a1719 242119 2a3223 20251e 182a34 483629 403427 1a201f 151d26 191821 122225':
    '142448 203b67 19356e 38597b 244a78 293d8a 254460 252f63 28505b 517072 29462c 3e552b 55573a 364475 252952 222f4e 312c3c 285589')
    .split(' ').map(hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)));
  function apply(x,y,length,width,col,weight,curl,phase,turn) {
    // Brush hair spacing, grease and dry uneven tips are drawn once per
    // stroke to avoid expensive trigonometry in the innermost loop.
    const hair=new Float32Array(97);
    for(let i=0;i<hair.length;i++)hair[i]=.085*sin(i*.36+phase)+.051*sin(i*.76+turn)+.11*rand();
    for(let t=0;t<length;t++){
      const v=t/length, sy=((floor(y-t)+n)%n)*n, side=sin(PI*v);
      const center=x+curl*side+turn*v+width*.21*sin(2*PI*v+phase)+.55*sin(t*.31+turn);
      const w=width*(.23+.72*side+.13*sin(t*.085+phase)+.07*sin(t*.23));
      const body=weight*(.27+.73*side), moist=.85+.25*side;
      for(let j=Math.ceil(center-w);j<=center+w;j++){
        const d=(j-center)/w, u=(d+1)*.5, bristle=hair[floor(96*u)];
        const p=sy+(j+n)%n, a=p*4;
        if(v<.035+bristle*.21||v>.955+bristle*.14)continue;
        const alpha=max(0,min(.992,1.7*(1-d*d)+bristle*.23));
        const light=moist+bristle*.74;
        thick[p]+=(body*(.75+bristle-d*d*.43)-thick[p]*.83)*alpha;
        for(let i=0;i<3;i++)rgb[a+i]+=(col[i]*light-rgb[a+i])*alpha;
      }
    }
  }
  for(let i=0;i<438;i++){
    const x=rand()*n,y=rand()*n,s=x*tau/n,t=y*tau/n;
    const field=sin(s*3+t*2)+.55*sin(s*5-t*3);
    const width=(i<272?6:3)+rand()*(i<272?11:6);
    const curl=(cypress?16:31)*field,turn=(cypress?-31:28)*cos(t*3-s);
    apply(x,y,(cypress?82:43)+rand()*(cypress?134:92),width,palette[floor(rand()*palette.length)],.46+rand()*.63,curl,s+t,turn);
  }
  // Light comes from above left. Drag little streaks of ultramarine and
  // ochre through the green as the stroke curls back onto itself.
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const p=y*n+x, a=p*4, h=thick[p];
    const d=thick[y*n+(x+1)%n]-thick[y*n+(x+n-1)%n]+.44*(thick[((y+1)%n)*n+x]-thick[((y+n-1)%n)*n+x]);
    const shine=max(0,d-.029), glimmer=shine*(112+shine*136);
    const dust=(rand()-.5)*13, shade=.92+.79*min(0,d)+.19*h;
    rgb[a]=rgb[a]*shade+glimmer*.98+dust;
    rgb[a+1]=rgb[a+1]*shade+glimmer+dust;
    rgb[a+2]=rgb[a+2]*shade+glimmer*.77+dust;
  }
  g.putImageData(img,0,0);
  return map;
}
