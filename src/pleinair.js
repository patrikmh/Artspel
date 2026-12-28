import {groundCanvas,sampler} from './pigment.js';
const {floor,abs,sin,cos}=Math;

// A brush loaded on two sides. Pigment is deposited by a family of bent
// hairs. Rows at the tip leave dry gaps, unlike a single round canvas path.
// Wrap the tip across the edge by painting straight into a toroidal ground.
export function bristleGround(timber){
  const [rand,choose]=sampler(timber?189911:189906);
  const chalk=timber?[0xeeeffb,0xffedb5,0xfffcde,0xd3ffeb,0xe6e5fc]:
    [0xffe6ce,0xffea9e,0xfff3e5,0xf5ebf3,0xfff1b1];
  const shade=timber?[0x879bd4,0x88bbc5,0x9ca9e3,0xb58ed6,0x96a6a4,0x6daaa8]:
    [0x9e81bd,0x8e9ebd,0xc0a1e9,0xc7a3a1,0xc8abda,0xbeb3d6];
  const mid=timber?[0xc3ebd7,0xdde8fd,0xe2edba,0xb6ebf7,0xdac6f0,0xf1deec]:
    [0xe8c3d6,0xffdaae,0xe8dec9,0xd0d6ed,0xe9e9c2,0xeecfce];
  return groundCanvas(512,(g,n)=>{
    const sheet=g.createImageData(n,n);
    if(!sheet)return;
    const data=sheet.data,W=n-1;
    for(let i=0;i<data.length;i+=4){
      data[i]=216;data[i+1]=211;data[i+2]=216;data[i+3]=255;
    }
    function pull(x,y,angle,l,w,c,k){
      const vx=cos(angle),vy=sin(angle),bow=rand(-1,1)*w;
      const red=c>>16,green=c>>8&255,blue=c&255,lean=rand(-.43,.43);
      for(let j=-w;j<w;j+=.73){
        const across=j/w,shoulder=1-across*across;
        const start=l*(.24*across*across+across*lean*.21+rand(-.1,.09));
        const end=l*(1+rand(-.15,.06)-.05*abs(across));
        const flow=k*rand(.52,1)*(.47+.53*shoulder);
        const ridge=(j<-w*.69?33:j>w*.55?-36:0)+rand(-23,26);
        for(let i=start;i<end;i+=.83){
          const u=i/l,v=j+bow*u*(1-u)*2;
          const slot=4*((floor(x+vx*i-vy*v)&W)+n*(floor(y+vy*i+vx*v)&W));
          const paint=flow*(1-.41*u*u);
          data[slot]+=(red+ridge-data[slot])*paint;
          data[slot+1]+=(green+ridge-data[slot+1])*paint;
          data[slot+2]+=(blue+ridge-data[slot+2])*paint;
        }
      }
    }
    // Successive passes use less paint. A short change of direction sits
    // inside most clumps, especially in the broken light on the path.
    for(let i=0;i<2950;i++){
      const x=rand(0,n),y=rand(0,n),small=i>820;
      const sc=small?rand(.16,.53):rand(.64,1.27);
      const angle=timber?rand(-.13,.13):.39*sin(y*.054+x*.06)+rand(-.66,.84);
      const tone=i%7<3?mid:i%7<5?shade:chalk;
      const w=rand(2.4,6.4)*sc,l=rand(15,35)*sc*(timber?1.86:1);
      const load=rand(.39,.91);
      pull(x,y,angle,l,w,choose(tone),load);
      pull(x+rand(-5,5),y-w*.87,angle+.06,l*.75,w*.29,choose(i%2?tone:chalk),load);
      if(!small)pull(x+l*.26,y+w*.92,angle-.12,l*.61,w*.33,choose(i%3?mid:shade),load);
    }
    g.putImageData(sheet,0,0);
  });
}
