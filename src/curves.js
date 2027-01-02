// Reads the recorded strides in allures.js: for a speed, and then for a moment.
const {min,max}=Math;
// The whole stride in one leg's time. Odd curves change sides every step,
// even ones repeat themselves.
const odd=new Set(['px','pyaw','plist','syaw','sroll','side']),even=new Set(['py','pz','pelX','lean']);
export function curves({range,c}){
  const now={},kind={};
  for(const k in c){now[k]=new Float64Array(c[k][0].length);kind[k]=odd.has(k)?1:even.has(k)?2:0}
  return {
    at(u){
      u=min(range[1],max(range[0],u));
      for(const k in c){const [a,b,q]=c[k],o=now[k];for(let i=0;i<o.length;i++)o[i]=a[i]+u*(b[i]+(q?u*q[i]:0))}
    },
    read(k,wave,other,size=1){
      const p=now[k],step=kind[k]?2:1;let y=0,i=1;
      for(let h=kind[k]===2?2:1;i<p.length;h+=step,i+=2){const g=other&&h&1?-1:1;y+=g*(p[i]*wave[2*h]+p[i+1]*wave[2*h+1])}
      return p[0]+size*y;
    }
  };
}
// One moment of the stride, 0 to 1, as every curve wants to hear it.
export function moment(wave,phase){for(let h=0;h<wave.length/2;h++){const a=2*Math.PI*h*phase;wave[2*h]=Math.cos(a);wave[2*h+1]=Math.sin(a)}return wave}
