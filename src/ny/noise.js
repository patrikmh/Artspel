import * as T from 'three';
// One sheet of chance for the whole town. The card looks it up instead of
// working it out, and whoever walks here can ask it where the puddles are.
const N=256,data=(()=>{let s=1943;const d=new Uint8Array(N*N*4);for(let i=0;i<d.length;i++){s=Math.imul(s^s>>>15,1|s);s=s+Math.imul(s^s>>>7,61|s)^s;d[i]=((s^s>>>14)>>>0)&255}return d})();
let sheet=null;
export function noiseSheet(){
  if(sheet)return sheet;const t=sheet=new T.DataTexture(data,N,N,T.RGBAFormat,T.UnsignedByteType);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=T.NoColorSpace;t.needsUpdate=true;return t;
}
export const noiseGLSL=`uniform sampler2D uNoise;float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture(uNoise,(i+f+.5)*.00390625).r;}`;
export function vnoise(x,y){
  const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const at=(a,b)=>data[(((b%N+N)%N)*N+(a%N+N)%N)*4]/255;
  return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g;
}
