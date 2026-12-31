// The paint leaves the canvas. The strokes the player has just made lift off
// the board, cross the evening and settle where the thing itself will stand.
// Drawn on its own sheet above the world, from the same points as the work.
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const ease=t=>t<.5?4*t*t*t:1-(2-2*t)**3/2;
export const flightTime=1.75;
// Where a stroke is, u of the way: a lift, a curved crossing, a landing.
export function carry([x,y],from,to,size,u,bend){
 const e=ease(clamp(u)),k=1+(size-1)*e,arc=Math.sin(Math.PI*e);
 const cx=from[0]+(to[0]-from[0])*e+bend[0]*arc,cy=from[1]+(to[1]-from[1])*e+bend[1]*arc;
 const turn=.5*arc*Math.sign(bend[0]||1),dx=(x-from[0])*k,dy=(y-from[1])*k;
 return [cx+dx*Math.cos(turn)-dy*Math.sin(turn),cy+dx*Math.sin(turn)+dy*Math.cos(turn)]
}
export function makeRelease(sheet){
 const g=sheet.getContext('2d');let run=null;
 function finish(){
  if(!run)return;
  const {done}=run;cancelAnimationFrame(run.frame);run=null;sheet.hidden=true;done()
 }
 // paths: the strokes in screen pixels, [[x,y,width,colour],…] each.
 // target(): where the work belongs right now, [x,y,scale], or null.
 function play(paths,target,done){
  finish();
  const all=paths.flat();if(!all.length||!target()){done();return}
  const d=Math.min(1.6,devicePixelRatio||1),W=innerWidth,H=innerHeight;
  sheet.width=Math.round(W*d);sheet.height=Math.round(H*d);sheet.hidden=false;
  const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
  const from=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2];
  const started=performance.now(),count=paths.length;
  const drops=Array.from({length:46},(_,i)=>({a:i*2.4,r:.35+.65*((i*.618)%1),c:all[(i*37)%all.length][3]}));
  run={done,frame:0};
  const mine=run;
  function paint(now){
   if(run!==mine)return;
   const t=(now-started)/1000;
   if(t>=flightTime){finish();return}
   const [tx,ty,size]=target()||[W/2,H/2,.3];
   g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
   // The room of the canvas goes dark behind the paint, then lets go.
   const dusk=.55*(1-clamp(t/.55));
   if(dusk>0){g.fillStyle=`rgba(5,14,32,${dusk})`;g.fillRect(0,0,W,H)}
   g.lineCap=g.lineJoin='round';
   const land=clamp((t-1.22)/.5);
   for(const [i,path] of paths.entries()){
    const u=(t-.16-.22*i/count)/.92,side=i%2?1:-1;
    const bend=[side*W*.07,-H*(.14+.05*(i%3))];
    // The tail of the stroke follows a little after its head.
    const at=(p,j)=>carry(p,from,[tx,ty],size,u-.16*(1-j/(path.length||1)),bend);
    const e=ease(clamp(u)),fade=1-land;
    if(fade<=0)continue;
    for(const [grow,colour,alpha] of [[2.3,'#ffe9a8',.16+.2*Math.sin(Math.PI*clamp(u))],[1,null,1],[.3,'#fffbe4',.55]]){
     g.globalAlpha=fade*alpha;g.beginPath();
     path.forEach((p,j)=>{const [x,y]=at(p,j);j?g.lineTo(x,y):g.moveTo(x,y)});
     g.strokeStyle=colour||path[0][3];g.lineWidth=Math.max(1.6,path[0][2]*(1+(size-1)*e))*grow;g.stroke()
    }
   }
   if(land>0){
    const R=Math.max(46,H*.2),k=1-(1-land)**3;
    g.globalAlpha=(1-land)*.85;
    const glow=g.createRadialGradient(tx,ty,0,tx,ty,R*(.5+k));
    glow.addColorStop(0,'#fff6cf');glow.addColorStop(.35,'#ffcf6680');glow.addColorStop(1,'#ffb84700');
    g.fillStyle=glow;g.fillRect(tx-2*R,ty-2*R,4*R,4*R);
    for(const {a,r,c} of drops){
     const q=R*r*(.3+1.1*k),x=tx+q*Math.cos(a),y=ty+q*Math.sin(a)*.8+18*land*land;
     g.globalAlpha=1-land;g.strokeStyle=c;g.lineWidth=3.4*(1-.6*land);
     g.beginPath();g.moveTo(x,y);g.lineTo(x+9*Math.cos(a+.5),y+7*Math.sin(a+.5));g.stroke()
    }
   }
   g.globalAlpha=1;run.frame=requestAnimationFrame(paint)
  }
  run.frame=requestAnimationFrame(paint)
 }
 return {play,skip:finish,get active(){return !!run}}
}
