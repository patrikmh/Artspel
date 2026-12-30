import * as T from 'three';
import {refine} from './grandeur.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI=Math.PI, TAU=2*PI;
import {CUT,LENGTH,BAY,EXTRA,moved,extendItem,extendColliders,extendLeaves,floorShift,surface} from './enfilade.js';
const portals=[-10,-4,2,8,14];
const pillars=[-5.8,5.8];
const planters=[[-4.733,-10.51],[4.733,-10.51],[-4.733,7.53],[4.733,1.53]];

// The marble, brocade, leaded lights and bronze relief are drawn locally.
// None of the lighting painted onto the stone requires a shadow map.
function texture(w,h,draw,repeat=false) {
  const c=document.createElement('canvas'); c.width=w;c.height=h;
  const g=c.getContext('2d');draw(g,w,h);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  if(repeat) map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;return map;
}
function bloom(g,x,y,w,h,a,b='rgba(0,0,0,0)') {
  g.save();g.translate(x,y);g.scale(w,h);
  const gr=g.createRadialGradient(0,0,0,0,0,1);
  gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;
  g.fillRect(-1,-1,2,2);g.restore();
}
function star(g,x,y,ri,ro,n=8){
  g.beginPath();
  for(let i=0;i<2*n;i++){
    const a=PI*i/n,r=i%2?ri:ro;g.lineTo(x+r*Math.cos(a),y+r*Math.sin(a));
  }
  g.closePath();g.fill();
}
function marbleTile(rnd) {
  return texture(384,384,(g,s)=>{
    g.fillStyle='#817b79';g.fillRect(0,0,s,s);
    for(let i=0;i<230;i++){
      const x=rnd()*s,y=rnd()*s;
      bloom(g,x,y,3+rnd()*114,3+rnd()*26,rnd()<.48?'#3a343d49':'#e0dbd22b');
    }
    for(let i=0;i<83;i++){
      g.lineWidth=rnd()**3*1.35+.08;g.strokeStyle=rnd()<.15?'#e7d9bb8c':rnd()<.51?'#c1bba869':'#191f2a5c';
      let x=-11,y=(rnd()*1.7-.58)*s;g.beginPath();g.moveTo(x,y);
      const slope=rnd()*.55+.05, p=5*rnd();
      while(x<s+4){x+=rnd()*5+.08;y+=slope*3+Math.sin(x*.025+p)+rnd()*5-2.5;g.lineTo(x,y)}
      g.stroke();
    }
  });
}

// An end-grain knot, old sanding marks and the warmer fibres left next to it.
// The same timber can be used along a jamb or cross-wise on a panel.
function walnut(rnd){
  return texture(384,384,(g,w,h)=>{
    g.fillStyle='#b38c75';g.fillRect(0,0,w,h);
    for(let i=0;i<470;i++){
      const x=rnd()*w, d=.3+4*rnd()**3;
      g.beginPath();
      for(let y=-6;y<=h+6;y+=5){
        const k=Math.exp(-((y-154)**2/2821+(x-133)**2/960));
        g.lineTo(x+Math.sin(y*.027+x*.035)*2.1+3*Math.sin(y*.011+x*.051)+k*(x<133?-16:16)+rnd()*.91,y);
      }
      g.lineWidth=d;g.strokeStyle=rnd()<.48?'#3b151022':'#ffce9129';g.stroke()
    }
    for(let i=14;i>0;i--){
      g.beginPath();g.ellipse(131.5,154,i*.71,i*1.94,.04,0,TAU);
      g.strokeStyle=i%2?'#61211959':'#3e171338';g.stroke()
    }
    for(let i=0;i<1100;i++){
      g.fillStyle=i%2?'#371e192e':'#ffe6b842';g.fillRect(rnd()*w,rnd()*h,.3+rnd()*.8,rnd()*9);
    }
  },true)
}

// Each band of velvet has two colours of pile. Sunlight catches the raised yarn.
function runner(rnd){
  return texture(640,1280,(g,w,h)=>{
    g.fillStyle='#781630';g.fillRect(0,0,w,h);
    for(let i=0;i<420;i++)bloom(g,rnd()*w,rnd()*h,rnd()*80,rnd()*176,i%2?'#d670412a':'#2e112322');
    for(const [margin,breadth,c] of [[2,9,'#432828'],[11,7,'#ad633d'],[19,3,'#ebbc74'],[22,4,'#653032'],[26,46,'#252e3c'],[72,3,'#d9a968'],[75,6,'#a85c3d'],[83,3,'#e1ab64'],[94,2,'#be7955']]){
      g.lineWidth=breadth;
      const u=margin+breadth*.5;g.strokeStyle=c;g.strokeRect(u,u,w-2*u,h-2*u)
    }
    for(let i=0;i<4;i++){
      g.save();g.translate([0,w,w,0][i],[0,0,h,h][i]);g.rotate(i*PI*.5);
      const length=i%2?h:w;
      const step=(length-98)/(i%2?34:16);
      for(let x=49,j=0;x<length-50;x+=step,j++){
        g.fillStyle=j%2?'#a56d45':'#e0b574';star(g,x,49,6,j%2?10:17,8);
        g.fillStyle='#7d3726';star(g,x,49,2.4,6,6);
      }
      g.restore();
    }
    for(let y=148;y<h-99;y+=155)for(let x=163;x<540;x+=157){
      for(let a=0;a<8;a++){
        g.save();g.translate(x,y);g.rotate(a*PI/4);
        g.fillStyle='#38172b83';
        g.beginPath();g.moveTo(0,11);g.bezierCurveTo(14,32,8,47,0,56);g.bezierCurveTo(-3,41,-14,31,0,11);g.fill();
        g.fillStyle='#f9b17a9c';star(g,0,65,2.3,5.8,4);g.restore()
      }
      g.fillStyle='#f2a55678';star(g,x,y,10,20,8);
    }
    for(let i=0;i<29000;i++){
      g.fillStyle=i%2?'#f7d19236':'#19081836';g.fillRect(rnd()*w,rnd()*h,1.2,rnd()*5)
    }
    // Fine interlocking silk loops interrupt the broad bands of red pile.
    for(let d=0;d<2;d++)for(let row=0;row<2;row++){
      g.beginPath();
      for(let y=97;y<h-95;y+=3){
        const x=92+row*14+Math.cos(y*.137+row*PI)*7.5;
        g.lineTo(d?w-x:x,y);
      }
      g.strokeStyle=row?'#e59252a1':'#220d2480';g.lineWidth=row?1.8:3.9;g.stroke();
    }
    g.fillStyle='#36152e27';
    for(let j=0;j<h;j+=3)g.fillRect(0,j,w,1);
    g.fillStyle='#ffd9b420';
    for(let i=0;i<w;i+=3)g.fillRect(i,0,1,h);
    const wear=g.createLinearGradient(0,0,w,0);
    [[0,'#0000006f'],[.11,'#1d081323'],[.56,'#ffa06a15'],[.92,'#4125311e'],[1,'#130d1c75']].forEach(([x,c])=>wear.addColorStop(x,c));
    g.fillStyle=wear;g.fillRect(0,0,w,h);
  })
}

function pavement(rnd){
  const stone=marbleTile(rnd);
  const map=texture(1664,1792,(g,w,h)=>{
    g.scale(64,64);g.translate(13,12);
    g.fillStyle='#171822';g.fillRect(-13,-12,26,28);
    g.save();g.rotate(Math.PI/4);
    for(let j=-19;j<20;j++) for(let i=-19;i<20;i++){
      g.save();g.translate(1.05*i,1.05*j);
      g.fillStyle=(i+j)&1?['#41474c','#404746','#44484f'][Math.floor(rnd()*3)]:['#696968','#676966','#696561'][Math.floor(rnd()*3)];
      g.fillRect(-.52,-.52,1.04,1.04);
      g.rotate(Math.floor(rnd()*4)*PI/2);g.globalCompositeOperation='overlay';
      g.drawImage(stone.image,-.52,-.52,1.04,1.04);
      g.globalCompositeOperation='source-over';g.strokeStyle='#eedeb34a';g.lineWidth=.012;
      g.strokeRect(-.504,-.504,1.008,1.008);g.restore();
    }
    g.restore();
    const rect=(x,z,w,d,col)=>{g.fillStyle=col;g.fillRect(x,z,w,d)};
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      for(const x of [3.7,7.44]) {
        rect(x,-11,.56,27,'#252426');rect(x+.035,-11,.02,27,'#a1885f');
        rect(x+.5,-11,.02,27,'#bd9461');rect(x+.095,-11,.35,27,'#453a33');
        for(let i=0;i<49;i++){
          g.fillStyle='#867253';star(g,x+.265,-10.85+i*.55,.067,.185,4);
        }
      }
      g.restore();
    }
    for(const z of [-8,12]){
      rect(-3.7,z-.22,7.4,.44,'#29282a');
      rect(-3.7,z-.19,7.4,.032,'#ae966f');rect(-3.7,z+.16,7.4,.032,'#ae966f');
    }
    // Compass rose and a ring of brass inlay at the centre of the gallery.
    g.save();g.translate(0,2);
    for (const [r,col] of [[3.52,'#ae966f'],[3.49,'#272b31'],[3.4,'#a68e60'],[3.38,'#373939'],[3.1,'#968569'],[3.08,'#272a30'],[2.83,'#b6a384'],[2.79,'#30363a']]){
      g.beginPath();g.arc(0,0,r,0,TAU);g.fillStyle=col;g.fill();
    }
    for(let k=0;k<48;k++){
      g.rotate(TAU/48);g.fillStyle='#a18b68';star(g,0,3.24,.043,.1,4);
      if(k%3===0){g.fillStyle='#a08d6b';g.beginPath();g.moveTo(0,2.77);g.lineTo(.38,1.1);g.lineTo(0,.02);g.fill();
      g.fillStyle='#524a41';g.beginPath();g.moveTo(0,2.77);g.lineTo(-.38,1.1);g.lineTo(0,.02);g.fill();}
    }
    g.fillStyle='#ccb385';star(g,0,0,.37,1.3,8);g.fillStyle='#343233';star(g,0,0,.31,1.17,8);
    for(let k=0;k<120;k++){
      g.rotate(TAU/120);rect(-.012,2.875,.024,k%5===0?.178:.078,k%5?'#b79657':'#efc985');
      if(k%15===0){
        g.fillStyle='#ecbb78';star(g,0,1.97,.055,.139,4);
      }
    }
    g.fillStyle='#d5bc8e';star(g,0,0,.17,.89,4);
    g.restore();
    g.globalCompositeOperation='multiply';
    for (let x=0;x<w/64;x+=3)for (let y=0;y<h/64;y+=3){
      g.globalAlpha=.37;g.drawImage(stone.image,x-13,y-12,3,3);
    }
    g.globalAlpha=1;g.globalCompositeOperation='source-over';
    // Ambient occlusion at every pier and wall.
    for(const x of pillars){
      for(const z of portals){
        bloom(g,x,z,2.4,2.3,'#070611e0');bloom(g,x,z,1.42,1.53,'#0e0716cc');
        bloom(g,x-Math.sign(x)*1.3,z+1,3.85,1.1,'#0e0d1d8a');
      }
      const s=Math.sign(x);
      for(const z of [-7,11]){
        bloom(g,s*10,z+1,4,4,'#ffc17745');
      }
      bloom(g,s*9,-1,1.7,3.65,'#070711db');
      bloom(g,s*11.4,-1,2.6,2.6,'#ffd48439');
      g.save();g.scale(s,1);
      const border=g.createLinearGradient(10.3,0,12.85,0);
      border.addColorStop(0,'#1c142000');border.addColorStop(1,'#0c0812eb');
      g.fillStyle=border;g.fillRect(10,-12,3,28);g.restore();
    }
    for(const z of [-11.8,16]){
      for(let x=-13;x<=13;x+=2) bloom(g,x,z,3.5,2.65,'#120c17c0');
    }
    // The wool backing contacts the stone with a dark, thin rim.
    for(const z of [-5.62,9.62]){
      g.save();g.shadowColor='#080514de';g.shadowBlur=15;g.shadowOffsetX=4;g.shadowOffsetY=6;
      rect(-1.73,z-3.72,3.46,7.44,'#1d0f18');g.restore();
    }
    for(const [x,z] of planters){
      bloom(g,x,z,1.23,.99,'#090611fa');bloom(g,x,z,.64,.53,'#03020aff');
    }
    // The high panes of the barrel vault project onto the old stone. Keep a
    // little of the blue skylight on both sides of the amber path.
    g.fillStyle='#08203453';g.fillRect(-13,-12,26,28);
    for (const z of [-8,-3.3,1.4,6.1,10.8]){
      bloom(g,0,z,5.7,4.1,'#529abe24');
      for (const x of [-4.56,4.56]){
        bloom(g,x,z,1.4,3.8,'#2c829e32');
      }
    }
    // Cross-light caught on the inlaid floor between two window mullions.
    g.globalCompositeOperation='lighter';
    for(const z of [-7,11]){
      g.save();g.transform(1,-.245,0,1,-12.5,z);
      const gr=g.createLinearGradient(2,0,21,0);
      gr.addColorStop(0,'#efbb7f48');gr.addColorStop(.37,'#ffd6a38f');gr.addColorStop(.63,'#ffba7567');gr.addColorStop(1,'#e3cfb500');g.fillStyle=gr;
      for(let j=0;j<6;j++)for(let k=0;k<7;k++)g.fillRect(1.65+k*2.7,-1.73+j*.593,2.57,.553);
      bloom(g,12,.1,9,3.26,'#ffb85726');
      g.restore();
    }
    g.save();g.transform(1,-.38,0,1,-6,4.48);
    const skylight=g.createLinearGradient(0,0,12,0);
    [[0,'#fff1c300'],[.26,'#ffc6797a'],[.5,'#ffc57359'],[.78,'#ffc0793a'],[1,'#ffdfb000']].forEach(([u,c])=>skylight.addColorStop(u,c));
    g.fillStyle=skylight;
    for(let i=0;i<5;i++)for(let j=0;j<4;j++)g.fillRect(.3+i*2.35,-1.1+j*.63,2.22,.568);
    bloom(g,5.3,.01,5.2,2.1,'#ffbf6a30');g.restore();
    // Broken colour from the great painting reaches the marble around its frame.
    bloom(g,0,-10.93,6.17,5.2,'#245daa75');
    for(const x of pillars){
      for(const z of portals){
        bloom(g,x*.82,z,.36,1.22,'#ff9b37a3');bloom(g,x*.82,z+1,.59,2.28,'#ffb74455');
      }
    }
    g.globalCompositeOperation='source-over';
    // The glass carries softened silhouettes from branches in the courtyard.
    // A bit of blue sky stays visible in the shadows of the reflected vault.
    for(let i=0;i<152;i++) {
      const x=-4+3.4*Math.cos(2.31*i),z=3.33-.58*x+1.85*Math.cos(i*13.9);
      bloom(g,x,z,.082+.36*Math.sin(i*2.36)**2,.19+.128*Math.cos(i*1.5),'#080e2752');
      bloom(g,x+1.41,z+1.47,.182+.289*Math.sin(i*2.36)**2,.132+.06*Math.cos(i*1.5),'#00162b44');
    }
    // Thin cast shadows in the light directly under the main canvas.
    for(const [x,z] of planters){
      bloom(g,x,z,.85,.67,'#09050cf4');bloom(g,x+.48,z-.19,.78,.22,'#140c1dde');
      bloom(g,x+.94,z-.37,.69,.43,'#2218336a');
    }
    for(const x of pillars){
      for(const z of portals){
        bloom(g,x,z,1.67,1.72,'#060413c6');
        bloom(g,x,z,1.32,1.14,'#030314db');
        g.save();g.translate(x,z);g.transform(1,-.245,0,1,0,0);
        const sh=g.createLinearGradient(0,0,4,0);
        sh.addColorStop(0,'#0d0e25cb');sh.addColorStop(.51,'#09061b59');sh.addColorStop(1,'#1e193700');
        g.fillStyle=sh;g.fillRect(0,-.453,4,.91);g.restore();
      }
    }
    for(const s of [-1,1]){
      bloom(g,0,-11+s*.1,5.83,.81,'#0708139a');
      bloom(g,0,15.48+s*.1,3.57,.79,'#100d1791')
    }
    // Tiny flashes of afternoon light through branches in the courtyard.
    g.globalCompositeOperation='lighter';
    for(let j=0;j<79;j++){
      const x=-4.61+3.41*Math.cos(j*2.399),z=2.81-.4*x+1.29*Math.sin(j*1.77);
      const r=.041+.194*Math.sin(j*2.37)**2;
      bloom(g,x,z,r*1.71,r,'#ffd77c44')
    }
    g.globalCompositeOperation='source-over';
    // The painter's box in silhouette. Project its sunflowers
    // independently to retain the gap between each stem.
    bloom(g,-2.61,6.66,1.44,.81,'#060611ce');
    bloom(g,-2.53,6.71,.97,.56,'#060510dd');
    g.save();g.translate(-2.61,6.65);g.rotate(.18);
    g.shadowColor='#080514de';g.shadowBlur=15;g.shadowOffsetX=4;g.shadowOffsetY=6;
    rect(-.69,-.351,1.38,.702,'#120718');g.restore();
    g.save();g.transform(1,-.27,0,1,-2.7,6.68);
    rect(-.42,-.33,1.62,.75,'#160d205b');
    for(let j=0;j<3;j++){
      const length=1.44+j*.36,d=-.36+j*.18;
      rect(.03,d,length,.027,'#080a1f63');
      bloom(g,length,d,.28,.18,'#0b1122a9');
    }
    g.restore();
    for(let i=0;i<11000;i++){
      g.fillStyle=rnd()<.55?'#ffebc633':'#17142626';g.fillRect(-13+rnd()*26,-12+rnd()*28,rnd()*.05,.013)
    }
  });
  stone.dispose();return map;
}

function brocade(rnd) {
  return texture(256,512,(g,w,h)=>{
    g.fillStyle='#693036';g.fillRect(0,0,w,h);
    for(let k=0;k<6500;k++){
      g.fillStyle=rnd()<.5?'#0c071616':'#ffe6b715';
      g.fillRect(rnd()*w,rnd()*h,rnd()+.2,rnd()*9);
    }
    for(let j=0;j<3;j++)for(let i=0;i<2;i++)for(let s of [-1,1]){
      g.save();g.translate((i+(j%2)*.5)*w,j*256);g.scale(s,1);
      g.lineWidth=2;g.strokeStyle='#de917128';g.beginPath();g.moveTo(0,-249);g.bezierCurveTo(5,-130,127,-155,127,0);
      g.bezierCurveTo(122,108,36,125,0,238);g.stroke();
      g.fillStyle='#c481752b';
      for(let k=0;k<5;k++) {
        g.save();g.translate(0,69-k*31);g.rotate(k*.02);
        g.beginPath();g.moveTo(0,16);g.bezierCurveTo(6,-16,75-k*9,8,80-k*9,-44);
        g.bezierCurveTo(25,-50,37,-12,0,1);g.fill();g.restore();
      }
      g.fillStyle='#cc827442';star(g,0,-125,7,23,5);g.restore();
    }
  },true);
}
function glazing(){
  return texture(384,640,(g,w,h)=>{
    const gr=g.createLinearGradient(0,0,0,h);
    for(const [a,c] of [[0,'#4e8cab'],[.16,'#b8e3ff'],[.42,'#fffdf9'],[.68,'#ffea8b'],[1,'#497163']])gr.addColorStop(a,c);
    g.fillStyle=gr;g.fillRect(0,0,w,h);
    // Shadows from an indeterminate garden behind the old glass.
    for(let i=0;i<129;i++){
      const x=Math.sin(81*i)*243+160,y=h*.98-(i%49)*4-Math.cos(34*i)*77;
      bloom(g,x,y,53,62,i%4?'#5c644535':'#ffce7540');
    }
    for(let i=0;i<72;i++){
      const x=17+154*(1+Math.sin(7*i)),y=h*.8+94*Math.cos(i*13),r=15+11*Math.cos(i*8);
      bloom(g,x,y,r*1.27,r,'#fffecfa0');g.beginPath();g.arc(x,y,r*.54,0,TAU);g.fillStyle='#fffdba4d';g.fill();
    }
    for(let i=0;i<78;i++){
      const x=33+312*(.5+.5*Math.sin(i*5)),y=h*.58+41*Math.sin(x*.02)+44*Math.cos(i*2.31);
      bloom(g,x,y,23,23,'#b6b5615d');
    }
    for (let i=0;i<11;i++){
      const x=(i/11)**2*w,y=.74*h-x*.49;
      bloom(g,x,y,65,21,'#54413853');
    }
    // A plane tree bends over the old panes. Leaf clusters and long dark
    // branches are softened twice to keep the outside beyond the focal plane.
    const tree=document.createElement('canvas');tree.width=w;tree.height=h;
    const t=tree.getContext('2d');
    let seed=903;
    const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    function branch(x,y,dir,len,d){
      const vx=Math.sin(dir),vy=-Math.cos(dir);
      const tx=x+len*vx,ty=y+len*vy;
      t.beginPath();t.moveTo(x,y);t.quadraticCurveTo(x+.51*len*vx+.044*len,y+.56*len*vy,tx,ty);
      t.lineWidth=.112*len;t.lineCap='round';t.strokeStyle=d>2?'#383334af':'#76422292';t.stroke();
      if(d<3){
        for(let i=0;i<17;i++){
          const a=r()*20,rx=tx+32*Math.sin(a)*r(),ry=ty+24*Math.cos(a)*r();
          t.beginPath();t.ellipse(rx,ry,3+r()*8,2+r()*4,dir+.9*(r()-.5),0,TAU);
          t.fillStyle=['#a88a29aa','#89853fc0','#395e5aad','#5c503dc2','#ffdb7387'][Math.floor(r()*5)];t.fill()
        }
      }
      if(d<1)return;
      branch(tx,ty,dir+.13+r()*.64,len*(.56+.21*r()),d-1);
      branch(tx,ty,dir-.17-r()*.53,len*(.54+.20*r()),d-1)
    }
    branch(-18,717,.28,175,5);branch(-22,610,.059,217,5);branch(429,530,-.22,129,4);
    g.save();g.globalAlpha=.72;g.filter='blur(3px)';g.drawImage(tree,0,0);g.restore();
    for(let i=0;i<24;i++){
      const x=75+87*Math.cos(i*3.1)+62*Math.cos(i),y=448+171*Math.sin(i*37);
      bloom(g,x,y,18,18,'#ffecb6ab');bloom(g,x,y,5,5,'#ffffe4da')
    }
    // A few imperfections catch light on the inside skin of the pane.
    for(let j=0;j<620;j++){
      const x=r()*w,y=r()*h;
      g.fillStyle=j%3?'#ac75565c':'#fffadfa6';g.fillRect(x,y,.5+r(),.6+3*r())
    }
    g.lineWidth=1.6;g.strokeStyle='#5e432d6b';
    for(let i=-h;i<2*h;i+=53){
      g.beginPath();g.moveTo(i,0);g.lineTo(i+h*.6,h);g.moveTo(i,0);g.lineTo(i-h*.6,h);g.stroke();
    }
    for(let i=0;i<=6;i++){
      g.fillStyle='#513527';g.fillRect(i*w/6-2,0,4,h);g.fillRect(0,i*h/6-2,w,5);
    }
    for(let i=0;i<=2;i++){
      g.fillStyle='#342621';g.fillRect(i*w/2-5,0,10,h);
    }
    for(const x of [w*.25,w*.75]){
      g.strokeStyle='#57341d';g.lineWidth=6;
      g.beginPath();g.arc(x,h*.5,77,0,TAU);g.stroke();
      g.fillStyle='#67401f';star(g,x,h*.5,18,57,8);
      g.fillStyle='#c69761';star(g,x,h*.5,10,37,8);
    }
  });
}
// The vault ends in a fanlight. Vitreous blue pieces are streaked individually
// before the lead is soldered over their joints. At night the constellation
// reads in silhouette. In the day its small roundels glow amber.
function fanlight() {
  return texture(1024,320,(g,w,h)=>{
    g.scale(1,.548);g.translate(w*.5,h/.548-10);
    g.fillStyle='#192832';g.fillRect(-512,-594,1024,600);
    let seed=105;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const lit=(x,y,r,a,b)=>{
      g.lineWidth=5;g.strokeStyle='#29252d';g.fillStyle=a;
      g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.stroke();
      g.lineWidth=2;g.strokeStyle=b;g.beginPath();g.arc(x,y,r-6,0,TAU);g.stroke();
    };
    const blue=['#3c82ad','#467cab','#253c64','#4772a7','#418ea0','#295883','#80b8c2'];
    for(let i=0;i<36;i++){
      g.save();g.rotate(i*PI/36);
      for(const [a,b] of [[85,172],[172,281],[281,386],[386,472],[472,507]]){
        const angle=PI/36;
        g.beginPath();g.arc(-1,0,a,PI,PI+angle);g.arc(-1,0,b,PI+angle,PI,true);g.closePath();
        g.fillStyle=a===472?i%2?'#feb458':'#fffbc9':blue[Math.floor(random()*7)];
        g.fill();g.strokeStyle='#242732';g.lineWidth=3.5;g.stroke();
      }
      g.restore();
    }
    for(let j=0;j<12;j++){
      g.save();g.rotate((j+.5)*PI/12);
      g.beginPath();g.moveTo(-92,0);
      g.bezierCurveTo(-160,12,-229,40,-293,28);
      g.bezierCurveTo(-333,21,-346,4,-352,0);
      g.bezierCurveTo(-346,-4,-333,-21,-293,-28);
      g.bezierCurveTo(-229,-40,-160,-12,-92,0);
      g.strokeStyle='#181e2e';g.lineWidth=8;
      g.fillStyle=j%2?'#74b1cb':'#b0e1e9';g.fill();g.stroke();
      g.strokeStyle='#c18946';g.lineWidth=2;g.stroke();
      g.fillStyle='#164774';star(g,-292,0,9,24,8);
      g.fillStyle='#fff9bf';star(g,-292,0,4,10,5);
      lit(-414,0,46,j%2?'#285288':'#232e5d','#ffc973');
      g.fillStyle='#ffd176';star(g,-414,0,12,34,8);
      g.fillStyle='#fff8c5';star(g,-414,0,9,19,4);
      g.restore()
    }
    lit(0,0,143,'#525880','#ffc173');lit(0,0,129,'#1b2b48','#edb065');
    for(let i=0;i<21;i++){
      g.fillStyle=i%2?'#ffcd68':'#ffeba0';
      g.beginPath();g.moveTo(0,-54);g.bezierCurveTo(-11,-73,-3,-98,0,-118);g.bezierCurveTo(3,-98,11,-73,0,-54);g.fill();
      g.rotate(PI/20)
    }
    g.rotate(-21*PI/20);lit(0,0,65,'#efb03f','#ffee95');lit(0,0,53,'#fff8cb','#fcdd74');
    bloom(g,0,-66,280,280,'#ffd77d73');
    for(let j=0;j<1800;j++){
      g.strokeStyle=random()<.5?'#b6f5fd2e':'#1436551f';g.lineWidth=1+3*random();
      const x=-512+random()*w,y=-random()*535;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+7,y-6,x+random()*40,y-27);g.stroke()
    }
    for(let j=0;j<12000;j++){
      g.fillStyle=random()<.51?'#ffffff64':'#1824434d';g.fillRect(random()*w-512,-random()*529,1+random()*2,1.3+random()*3);
    }
    for(const [a,c] of [[.5,'#fffaf535'],[.82,'#a5e5fe23']])bloom(g,240*a,-212*a,307*a,304*a,c)
  })
}

// The fringe is made of tiny woven stars like those on the rug. The folds
// and the gilt cords are separate solids so their edges catch grazing light.
function damask() {
  return texture(256,768,(g,w,h)=>{
    const fade=g.createLinearGradient(0,0,0,h);
    for(const [k,c] of [[0,'#1f1623'],[.063,'#7f2c37'],[.28,'#9b3341'],[.59,'#612232'],[.72,'#3d1321'],[.76,'#802634'],[.95,'#4e1932'],[1,'#21152a']])fade.addColorStop(k,c);
    g.fillStyle=fade;g.fillRect(0,0,w,h);
    for(let j=0;j<=18;j++)for(let i=0;i<4;i++){
      const x=22+64*i+(j%2)*30,y=j*43;
      g.fillStyle='#ffc65a57';star(g,x,y,2,6,6);
      g.fillStyle='#ffd59860';star(g,x,y,1,2.4,4);
    }
    for(let x=0;x<w;x++){
      g.fillStyle=x%2?'#ffe9c520':'#1c102839';g.fillRect(x,0,1,h);
    }
    for(const i of [3,10,15,w-16,w-11,w-4]){
      g.fillStyle='#291a2063';g.fillRect(i-1,0,3,h);
      g.fillStyle='#e49b52';g.fillRect(i,0,1.6,h)
    }
    for(const i of [h-16,h-12,h-7]){g.fillStyle='#f9b062';g.fillRect(0,i,w,2)}
  })
}
// A soft reflected elevation per colonnade, projected onto the stone from
// below it. Fine strips along Y keep the lead and brass perspective-correct
// even in the software renderer. No mirrored scene, render targets or readback.
function galleryReflections(scene,painting){
  const arcade=texture(196,256,(g,w,h)=>{
    g.scale(w/6,h/8.4);g.translate(3,8.4);g.scale(1,-1);
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x-w*.5,y-h*.5,w,h)};
    for(const dir of [-1,1]){
      const x=dir*3;
      bloom(g,x,.24,1.22,1.93,'#010414e8');
      rect(x,.5,1.64,1,'#0e111de9');rect(x,.154,1.63,.092,'#000414d9');
      rect(x,.6,1.36,.41,'#96887cac');rect(x,1,1.49,.12,'#ffc251a9');
      rect(x,1.18,1.31,.2,'#170810cb');
      rect(x,2.95,.915,3.55,'#232437ca');
      rect(x-.22,2.89,.23,3.3,'#ecb88153');rect(x+.17,2.89,.28,3.32,'#6f7372ba');
      for(const y of [1.32,4.52,4.87,5.19])rect(x,y,y>4?1.43:1.04,.086,'#ffe79ca4');
      rect(x,4.85,1.28,.6,'#2c1f24bf');
      bloom(g,x,4.13,1.26,1.99,'#ffb65cd4');
      bloom(g,x,4.13,.53,1.28,'#ffca6dea');
      rect(x,4.18,.35,.688,'#ffda78bc');
      rect(x,4.18,.24,.498,'#fff8cd');
      rect(x,6.2,.056,3.71,'#ffc4606c');
    }
    for(const [r,t,c] of [[2.55,.6,'#170f11cc'],[2.54,.1,'#fac06abc'],[2.29,.1,'#ecc18175']]){
      g.beginPath();g.arc(0,5.19,r,0,PI);g.strokeStyle=c;g.lineWidth=t;g.stroke()
    }
    rect(0,8.14,6,.47,'#150c17bc');rect(0,8,6,.07,'#e69041ba');
  });
  const canvas=texture(256,224,(g,w,h)=>{
    // Soft coloured shapes, as if seen through thousands of scratches.
    g.fillStyle='#77522c';g.fillRect(0,0,w,h);
    g.strokeStyle='#e4ab65';g.lineWidth=4;g.strokeRect(4,4,w-8,h-8);
    g.strokeStyle='#bb7b42';g.strokeRect(12,12,w-24,h-24);
    g.drawImage(painting.image,14,14,w-28,h-28);
    // Blur with tiny lateral offsets instead of a sharp second copy.
    g.globalAlpha=.19;
    for(let i=0;i<6;i++)g.drawImage(g.canvas,(i%3-1)*1.58,(i-3)*1.41);
    g.globalAlpha=1;
    const fall=g.createLinearGradient(0,0,0,h);
    for(const [v,c] of [[0,'#0000'],[.11,'#0008'],[.43,'#000b'],[1,'#000e']])fall.addColorStop(v,c);
    g.globalCompositeOperation='destination-in';g.fillStyle=fall;g.fillRect(0,0,w,h);
  });
  const projected=[];
  function wall(map,n,segments){
    const material=new T.MeshBasicMaterial({map,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide});
    material.forceSinglePass=true;
    const geometry=new T.PlaneGeometry(1,1,n*segments,25);
    geometry.attributes.position.setUsage(T.DynamicDrawUsage);
    const uv=geometry.attributes.uv;
    for(let i=0;i<uv.count;i++){
      const u=n*uv.getX(i),v=uv.getY(i);
      uv.setXY(i,u,v)
    }
    map.wrapS=T.RepeatWrapping;
    const mesh=new T.Mesh(geometry,material);
    mesh.name='Spegling i den nötta stenen';
    mesh.renderOrder=-5;
    mesh.frustumCulled=false;
    scene.add(mesh);return mesh
  }
  for(const s of [-1,1])projected.push([wall(arcade,4+EXTRA,4),s]);
  projected.push([wall(canvas,1,4),0]);
  let lastX,lastY,lastZ;
  return cam=>{
    if(cam){
      const p=cam.position;
      if(p.x===lastX&&p.y===lastY&&p.z===lastZ)return;
      lastX=p.x;lastY=p.y;lastZ=p.z
    }else lastX=null;
    for(const [piece,s] of projected){
      if(!cam){piece.visible=false;continue}
      const {x,z}=cam.position,y=Math.max(.08,cam.position.y),dist=s?5.8-s*x:z+11;
      piece.visible=dist>.15;
      if(!piece.visible)continue;
      piece.material.opacity=(s?.305:.238)*Math.min(1,dist*.65);
      const {uv,position:p}=piece.geometry.attributes;
      for(let i=0;i<p.count;i++){
        const u=uv.getX(i),v=uv.getY(i),h=v*(s?8.4:5.67);
        const t=y/(y+h);
        const ex=s?s*5.8:(u-.5)*7.08,ez=s?u*6-10:-10.98;
        const ripple=t*v*(.013*Math.sin(i*3.84)+.034*Math.cos(i*17.9));
        p.setXYZ(i,x+t*(ex-x)+ripple,.0025,z+t*(ez-z)+ripple*.6);
      }
      p.needsUpdate=true
    }
  }
}

function stoneFloor(painting,rnd){
  // Intersection of the reflected eye ray with the canvas and its gilded rim.
  // This avoids drawing the whole scene a second time on phones.
  const mat=new T.ShaderMaterial({
    uniforms:{hall:{value:null},hallMatrix:{value:new T.Matrix4()},real:{value:0},stone:{value:null},visitor:{value:null},floorTex:{value:pavement(rnd)},art:{value:painting}},
    vertexShader:`
    varying vec4 clip; varying vec3 p;
    void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);clip=gl_Position;}`,
    fragmentShader:`
    varying vec3 p;
    varying vec4 clip; uniform sampler2D floorTex,art,visitor,hall,stone;uniform mat4 hallMatrix;uniform float real;
    ${floorShift}
    void main(){
      vec2 uv=vec2((p.x+13.)/26.,1.-(laid(p.z)+12.)/28.);
      vec3 base=texture2D(floorTex,uv).rgb;
      vec3 v=normalize(p-cameraPosition);v.y=-v.y;
      float f=pow(1.-clamp(v.y,0.,1.),3.);
      vec2 tile=vec2(p.x+laid(p.z),p.x-laid(p.z))*.673435;
      vec2 edge=abs(fract(tile)-.5);
      float e=min(edge.x,edge.y);
      float sheen=mix(.47,1.,smoothstep(.006,.038,e));
      f*=sheen*(.76+.22*sin(dot(floor(tile),vec2(147.,92.))));
      vec3 col=base*vec3(.96,.97,1.)+vec3(.007,.009,.014)*f;
      // Hairline variation in the polish softens the reflected glass and brass.
      vec3 grain=texture2D(floorTex,uv+vec2(.00067,.00059)).rgb-base;
      v.xz+=clamp(grain.rg,vec2(-.18),vec2(.18))*.092;
      if(real>.5){
        // Every slab was laid by hand: it leans a hair, and its polish is worn
        // differently. Reflections break at the joints and blur with distance.
        vec2 slab=floor(tile),lean=vec2(sin(dot(slab,vec2(127.1,311.7))),sin(dot(slab,vec2(269.5,183.3))));
        vec3 vein=texture2D(stone,p.xz*.21+lean*.31).rgb,fine=texture2D(stone,p.xz*1.3).rgb;
        base*=(.84+.30*vein.r)*mix(vec3(1.),vec3(.46,.42,.44),vein.g*.75)+vein.b*vec3(.10,.09,.075);
        vec3 from=normalize(cameraPosition-p);float graze=pow(1.-clamp(from.y,0.,1.),4.2);
        float wear=clamp(.30+.95*vein.r-.35*smoothstep(1.3,3.2,abs(p.x))+.25*fine.r,0.,1.);
        vec4 there=hallMatrix*vec4(p.x+lean.x*.012+(fine.r-.5)*.030,0.,p.z+lean.y*.012+(fine.g-.2)*.02,1.);vec2 at=there.xy/there.w;
        float far=clamp(length(cameraPosition-p)*.09,0.,1.),lod=.4+2.3*wear*(1.-.45*far);
        // Polish drags the picture out along the line of sight.
        vec2 along=vec2(0.,.0055+.010*wear);vec3 m=.40*textureLod(hall,at,lod).rgb+.22*(textureLod(hall,at+along,lod).rgb+textureLod(hall,at-along*.8,lod).rgb)+.16*textureLod(hall,at+along*2.4,lod+1.).rgb;
        float mirrorly=(.115+.60*graze)*sheen*(1.-.30*wear);
        col=base*vec3(.96,.97,1.)*(1.-.45*mirrorly)+m*vec3(1.,.97,.93)*mirrorly;
        float seam=(1.-smoothstep(.004,.023,e))*(1.-smoothstep(.015,.083,max(fwidth(tile.x),fwidth(tile.y))));
        // One bevelled edge of every joint catches the windows.
        col*=1.-.60*seam;col+=vec3(.20,.17,.12)*seam*smoothstep(0.,.5,fract(tile.x)-.5)*graze;
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
        return;
      }
      if(v.z<-.01){
        float depth=(-11.-p.z)/v.z;
        vec2 st=(p.xy+v.xy*depth-vec2(0.,2.7))/vec2(6.316,5.);
        st+=vec2(base.r-base.b,base.b*.6)*vec2(.09,.145);
        vec2 d=abs(st);
        if(d.x<.556 && d.y<.55 && depth>0.){
          vec3 shine=vec3(.49,.24,.082)*(.68+.32*sin(290.*max(d.x,d.y)));
          if(max(d.x,d.y)<.5)shine=texture2D(art,st+.5,4.).rgb;
          col+=shine*(.019+f*.088)*(.66+min(1.,base.r*4.));
        }
      }
      if(abs(v.x)>.03){
        float t=(12.65-abs(p.x)*sign(p.x*v.x))/abs(v.x);
        vec2 a=p.zy+v.zy*t;
        float win=min(min(abs(a.x+7.),abs(a.x-11.)),min(abs(a.x-23.),abs(a.x-35.)));float H=abs(a.y-4.05);
        float val=(1.-smoothstep(1.05,1.9,win))*(1.-smoothstep(2.4,3.95,H));
          float mullion=smoothstep(.03,.07,abs(fract(a.x*1.72)-.5))*smoothstep(.028,.07,abs(fract(a.y*1.25)-.5));
        col+=vec3(.24,.138,.059)*val*(f+.045)*(.45+.55*mullion);
      }
      if(v.y>.01){
        vec2 upper=p.xz+(11.4-p.y)*v.xz/v.y;
        float lit=1.-smoothstep(3.,5.4,abs(upper.x));
        lit*=1.-smoothstep(22.,26.,abs(upper.y-14.));
        lit*=.52+.48*smoothstep(.018,.098,abs(fract((upper.y+.38)/3.)-.5));
        col+=vec3(.058,.071,.089)*(.29+f)*lit;
      }
      // The polished lip of each slab has a thin highlight along one side.
      float seam=(1.-smoothstep(.004,.023,e))*(1.-smoothstep(.015,.083,max(fwidth(tile.x),fwidth(tile.y))));
      // Reflected figure is softened along the stone's grain. The transparent
      // texels in the offscreen pass have black RGB, so the sample is premultiplied.
      vec2 xy=clip.xy/clip.w*.5+.5+grain.rg*vec2(.015,.026);
      vec2 dy=vec2(.0006,.0048);
      vec4 person=.50*texture2D(visitor,xy)+.25*(texture2D(visitor,xy-dy)+texture2D(visitor,xy+dy));
      float ink=sheen*(.27+.24*f);
      col=col*(1.-ink*person.a)+ink*person.rgb*vec3(.69,.75,.86);
      col*=1.-.52*seam;
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
  });
  const result=new T.Mesh(new T.PlaneGeometry(26,28+LENGTH),mat);
  result.rotation.x=-PI/2;result.position.z=2+LENGTH/2;
  return result;
}

// Symmetric local frames keep the long elevations in register, including the
// arched openings. Elements sharing a finish are batched into one draw call.
export function makeMuseum(scene,painting,extra=[],more=[]) {
  let seed=87391;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const phys=(color,specular=0x1e1713,shininess=18,map=null)=>new T.MeshPhongMaterial({color,specular,shininess,map});
  const plain=(color,map=null)=>new T.MeshBasicMaterial({color,map});
  const wood=walnut(rnd);
  const leafGold=texture(192,192,(g,w,h)=>{
    g.fillStyle='#ffefd7';g.fillRect(0,0,w,h);
    for(let j=0;j<93;j++)bloom(g,rnd()*w,rnd()*h,2+22*rnd(),3+39*rnd(),j%2?'#7241112b':'#ffffff41');
    for(let j=0;j<1250;j++){
      g.fillStyle=j%3?'#3e2d222b':'#ffffffbc';g.fillRect(rnd()*w,rnd()*h,.3+rnd()*.89,rnd()*3);
    }
    const gr=g.createLinearGradient(0,0,0,h);
    for(const [a,c] of [[0,'#fff9d8b8'],[.07,'#ffffff27'],[.54,'#dd944d1e'],[.94,'#733a155b'],[1,'#ffdd9c80']])gr.addColorStop(a,c);
    g.fillStyle=gr;g.fillRect(0,0,w,h)
  },true);
  const gold=phys(0xe7a850,0xffd49f,46,leafGold);
  const brass=phys(0xb77636,0xd18c35,29,leafGold);
  const gilt=phys(0xffdb8c,0xffebb2,41,leafGold);
  const chalk=marbleTile(rnd);
  const pale=phys(0xecd4b6,0x766648,17,leafGold);
  const shell=phys(0xd0b8a5,0x3e3024,10,leafGold);
  const inner=phys(0x90614b,0x443425,15,wood);
  const oxide=phys(0x584135,0x534031,19);
  const oak=phys(0x673e30,0x67452b,19,wood);
  const black=phys(0x37232b,0x7d5632,29,wood);
  const deep=phys(0x6a3634,0x6e3a32,12,wood);
  const seat=phys(0x872930,0x693720,12,leafGold);
  for(const mat of [gold,brass,gilt]){mat.bumpMap=leafGold;mat.bumpScale=.003}
  for(const mat of [oak,black,inner]){mat.bumpMap=wood;mat.bumpScale=.003}
  for(const mat of [pale,shell]){mat.bumpMap=chalk;mat.bumpScale=.004}
  const flame=plain(0xffdf9f),core=plain(0xfff0cc);
  const window=plain(0xffeed9,glazing());
  const paper=brocade(rnd);paper.repeat.set(21,3.55);
  const wall=phys(0xe3ceda,0x2d1913,11,paper);wall.bumpMap=paper;wall.bumpScale=.011;
  const shaft=texture(512,512,(g,w,h)=>{
    const marble=marbleTile(rnd);g.drawImage(marble.image,0,0,w,h);marble.dispose();
    g.globalCompositeOperation='screen';g.fillStyle='#644c35';g.fillRect(0,0,w,h);
    g.globalCompositeOperation='source-over';
    for(let i=0;i<16;i++){
      const left=i*32;
      const gr=g.createLinearGradient(left,0,left+32,0);
      [[0,'#4e312340'],[.11,'#ffecbf57'],[.26,'#36222266'],[.5,'#34212844'],[.84,'#ffdc9b20'],[.97,'#ffeed57a'],[1,'#39233055']].forEach(([v,c])=>gr.addColorStop(v,c));
      g.fillStyle=gr;g.beginPath();g.roundRect(left,8,32,h-16,16);g.fill();
    }
    const a=g.createLinearGradient(0,0,0,h);
    for(const [v,c] of [[0,'#14080adb'],[.11,'#230f0e2e'],[.4,'#ecd3ab18'],[.82,'#1c344d32'],[.93,'#0c182d60'],[1,'#240c09d3']])a.addColorStop(v,c);
    g.fillStyle=a;g.fillRect(0,0,w,h);
  });
  const col=phys(0xffefdf,0x524939,21,shaft);col.bumpMap=shaft;col.bumpScale=.004;
  const grilles=texture(128,128,g=>{
    g.fillStyle='#49321b';g.fillRect(0,0,128,128);
    g.fillStyle='#c89144';star(g,64,64,48,93);
    g.fillStyle='#583b1f';star(g,64,64,40,82);
    g.fillStyle='#e2bc66';star(g,64,64,18,39,12);
  },true);grilles.repeat.set(48,1);
  const cornice=phys(0xd4b68c,0x704522,19,grilles);
  const moonshine=texture(256,256,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#2b536e');sky.addColorStop(.4,'#789eb8');sky.addColorStop(.7,'#849fb8');sky.addColorStop(1,'#395271');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    bloom(g,125,133,126,126,'#aadeff63');
    for(let y=0;y<4;y++)for(let x=0;x<4;x++){
      g.fillStyle='rgba(215,233,252,'+(.08+.08*Math.cos(x*28+y*81))+')';g.fillRect(x*64,y*64,63,63);
    }
    for(let i=0;i<=4;i++){
      g.fillStyle='#192e36ad';g.fillRect(i*64-2,0,4,h);g.fillRect(0,i*64-2,w,4);
    }
    g.strokeStyle='#2d3936b5';g.lineWidth=3.55;g.beginPath();g.arc(w*.5,h*.5,91,0,TAU);g.stroke();
    g.save();g.translate(w*.5,h*.5);
    for(let i=0;i<8;i++){
      g.rotate(.25*PI);
      g.fillStyle='#ffedcd47';g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-31,-49,-8,-76,0,-88);
      g.bezierCurveTo(8,-76,31,-49,0,0);g.fill();g.stroke();
      g.fillStyle='#4b4b42';star(g,0,92,6,16,5);
    }
    g.fillStyle='#34424c';star(g,0,0,11,45,8);
    g.fillStyle='#ffdaa9';star(g,0,0,7,23,8);g.restore();
  });
  const glass=plain(0xbcc4d5,moonshine);
  const spot=texture(128,128,g=>{
    let gr=g.createRadialGradient(64,64,0,64,64,64);
    for(const [v,w] of [[0,1],[.1,.8],[.27,.4],[.57,.14],[1,0]])gr.addColorStop(v,'rgba(255,255,255,'+w+')');
    g.fillStyle=gr;g.fillRect(0,0,128,128);
  });
  const glow=new T.MeshBasicMaterial({color:0xffbc61,map:spot,transparent:true,opacity:.39,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
  const halo=new T.MeshBasicMaterial({color:0xffc073,map:spot,transparent:true,opacity:.32,depthWrite:false,blending:T.AdditiveBlending});
  const shade=new T.MeshBasicMaterial({color:0x09010c,map:spot,transparent:true,opacity:.84,depthWrite:false});
  glow.forceSinglePass=true;
  const gardenLight=glow.clone();gardenLight.forceSinglePass=true;gardenLight.color.setHex(0xffefd0);
  const foliage=texture(196,256,(g,w,h)=>{
    for(let i=0;i<122;i++){
      const x=rnd()**2*.51,y=rnd();
      bloom(g,(i%2?x:1-x)*w,y*h,9+rnd()*18,6+rnd()*18,i%5?'#131a2578':'#18201d4b');
    }
    g.globalCompositeOperation='destination-in';
    const falloff=g.createLinearGradient(0,0,0,h);
    for(const [a,c] of [[0,'#0000'],[.1,'#0008'],[.8,'#000a'],[1,'#0000']])falloff.addColorStop(a,c);
    g.fillStyle=falloff;g.fillRect(0,0,w,h)
  });
  const gardenShade=new T.MeshBasicMaterial({color:0x5c7372,map:foliage,transparent:true,depthWrite:false,opacity:.49});
  const groups=new Map(),colliders=[];
  let frame=new T.Matrix4();
  const scratch=new T.Matrix4(),axis=new T.Quaternion(),ee=new T.Euler(),center=new T.Vector3(),size=new T.Vector3();
  function local(x,y,z,ry,fn) {
    const back=frame;
    frame=frame.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z));
    fn();frame=back;
  }
  function put(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    scratch.compose(center.set(x,y,z),axis.setFromEuler(ee.set(rx,ry,rz)),size.set(w,h,d)).premultiply(frame);
    const geo=g.clone();geo.applyMatrix4(scratch);
    let list=groups.get(m);if(!list)groups.set(m,list=[]);list.push(geo);
  }
  const cuboid=new T.BoxGeometry(1,1,1), flat=new T.PlaneGeometry(1,1),round=new T.CylinderGeometry(1,1,1,24);
  const smallRound=new T.CylinderGeometry(1,1,1,9),pin=new T.CylinderGeometry(1,1,1,6,1,true);
  const ball=new T.SphereGeometry(1,8,6),cut=new T.SphereGeometry(1,5,3);
  // Carved work. An acanthus leaf climbs the bell of the capital and curls over
  // at the tip; a bay leaf lies along a garland; a volute ends in its own eye.
  const carve=(nx,ny,fn)=>{const g=new T.PlaneGeometry(1,1,nx,ny),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,...fn(p.getX(i)*2,p.getY(i)+.5));g.computeVertexNormals();return g};
  const acanthus=carve(6,9,(q,u)=>{
    const lobe=1+.20*Math.abs(Math.sin(u*PI*3.4)),w=.5*Math.sin(PI*(.17+.80*u))**.75*lobe,curl=Math.max(0,u-.70)/.30;
    // The rib stands out, the sides fall back and the lobes ripple.
    return [q*w,u<.7?u:.70+.30*Math.sin(curl*PI*.62)*.62-.12*curl**2,.10*u+.62*u**3-.10*curl**2+.10*(1-q*q)*(1-.5*u)-.06*q*q+.035*Math.cos(q*9)*(1-q*q)];
  });
  const bay=carve(2,3,(q,u)=>[u-.5,-q*.24*Math.sin(PI*(.06+.90*u))**.8,.16*(1-q*q)*Math.sin(PI*u)]);
  const volute=new T.TubeGeometry(new class extends T.Curve{getPoint(u){const a=u*PI*4.1-.5,r=1-.84*u**.8;return new T.Vector3(r*Math.cos(a),r*Math.sin(a),.24*u)}}(),26,.19,4);
  const bell=new T.LatheGeometry([[.40,0],[.405,.10],[.415,.20],[.445,.29],[.505,.355],[.60,.395],[.60,.41]].map(([x,y])=>new T.Vector2(x,y)),28);
  const hood=new T.CylinderGeometry(1,1,1,14,1,true,0,PI),lid=new T.CircleGeometry(1,14,0,PI);
  const box=(m,x,y,z,w,h,d,r=0)=>put(cuboid,m,x,y,z,w,h,d,0,0,r);
  const rect=(m,x,y,z,w,h)=>put(flat,m,x,y,z,w,h,1);
  const cyl=(m,x,y,z,r,h)=>put(r<.04?pin:r<.19?smallRound:round,m,x,y,z,r,h,r);
  const bead=(m,x,y,z,r,h=r,r2=r,a=0)=>put(cut,m,x,y,z,r,h,r2,0,0,a);
  const ring=(m,x,y,z,r,s)=>put(new T.TorusGeometry(r,s,6,36),m,x,y,z,1,1,1);
  const fillet=(m,y,z,w,h,d)=>box(m,0,y,z,w,h,d);
  function arch(m,x,y,z,r,b,d,n=22){
    for(let i=0;i<n;i++){
      const a=PI*(i+.5)/n;
      box(m,x+r*Math.cos(a),y+r*Math.sin(a),z,b,2*Math.tan(PI/(2*n))*(r+b/2),d,a);
    }
  }
  function panel(m,x,y,z,w,h,d=.06,s=.04){
    for(const f of [-1,1]){
      box(m,x,y+f*h/2,z,w+s,s,d);
      box(m,x+f*w/2,y,z,s,h,d);
    }
  }
  function canvas(x,y,z,w,h,map,ry,isMirror=false){
    local(x,y,z,ry,()=>{
      const img=plain(0xffffff,map);
      if(!isMirror)img.fog=false;
      rect(img,0,0,0,w,h);
      rect(shade,0,-.12,-.19,w*1.72,h*1.82);
      box(black,0,0,-.135,w+.68,h+.68,.21);
      const k=w>6?1:.86;
      for(const [off,r,front,m] of [[.031,.076,.065,gilt],[.092,.06,.025,brass],[.126,.04,.05,gold],[.17,.064,.066,oak],[.23,.084,.085,gold],[.274,.025,.113,gilt],[.327,.09,.16,brass],[.387,.046,.16,gold],[.416,.027,.1,gilt]]){
        panel(m,0,0,(front-.23)*.5,w+off*2*k,h+off*2*k,.23+front,r*k);
      }
      for(const s of [-1,1]){
        for(let i=0,N=Math.floor(w/.19);i<=N;i++){
          bead(i%2?gilt:gold,w*(i/N-.5),s*(h/2+.188*k),.094,.067,.041,.045,s*.38);
        }
        for(let i=0,N=Math.floor(h/.19);i<=N;i++){
          bead(i%2?gold:gilt,s*(w/2+.188*k),h*(i/N-.5),.09,.041,.067,.045,-s*.38);
        }
        for(const a of [-1,1]){
          local(a*(w/2+.206*k),s*(h/2+.206*k),.153,0,()=>{
            for(let i=0;i<8;i++){
              const u=i*TAU/8;
              bead(gold,.109*Math.cos(u),.109*Math.sin(u),.033,.112,.045,.036,u);
            }
            bead(gilt,0,0,.066,.094);
          });
        }
      }
      // Central crest and flanking curls in relief.
      for(let j=0;j<13;j++){
        const a=PI*(.03+j/12*.94);
        bead(j%2?brass:gold,.34*Math.cos(a),h*.5+.303+.14*Math.sin(a),.133,.239,.062,.083,a);
      }
      bead(gilt,0,h*.5+.327,.21,.122,.163,.07);
      if(w>6) {
        // A climbing bay-leaf frieze facing the light above the main canvas.
        for(const f of [-1,1])for(let i=0;i<23;i++){
          const x=f*(.38+.123*i),y=h*.5+.38+.038*Math.cos(i*.68);
          bead(i%2?gold:gilt,x,y,.164,.149,.045,.052,f*(.31+.27*Math.sin(i*.68)));
          if(i%3===0)bead(brass,x,y+.019,.194,.047,.061,.041)
        }
        for(const f of [-1,1]){
          box(black,f*2.35,h*.5+.6,.195,.04,.56,.052);
          box(brass,f*2.35,h*.5+.84,.32,.053,.058,.37);
          put(round,gold,f*2.35,h*.5+.805,.5,.071,1.51,.071,0,0,PI*.5);
          box(flame,f*2.35,h*.5+.756,.536,1.37,.04,.043);
          rect(halo,f*2.35,h*.5+.594,.409,2.1,1.08)
        }
      }
    });
  }
  function sideLight(x,y,z,k=1){
    local(x,y,z,0,()=>{
      rect(glow,0,0,-.075,k*3.25,k*3.1);
      cyl(brass,0,-.23*k,0,.05,.79*k);
      cyl(black,0,-.17*k,0,.155*k,.057);
      cyl(gilt,0,-.114*k,0,.14*k,.06);
      put(ball,flame,0,.104*k,0,.164*k,.229*k,.164*k);
      cyl(gold,0,.286*k,0,.086*k,.045);
      bead(brass,0,.34*k,0,.047);
      box(brass,0,-.49*k,-.152,.1,.095,.35);
      bead(gilt,0,-.49*k,-.29,.155,.237,.081);
      rect(halo,0,.06,.243,1.42*k,1.45*k);
    });
  }
  scene.add(stoneFloor(painting,rnd));
  const polish=galleryReflections(scene,painting);
  // Two lengths of the same handwoven rug leave the brass compass exposed.
  const wool=runner(rnd);
  const nap=new T.MeshBasicMaterial({map:wool,vertexColors:true});
  const thread=phys(0xd0ab72,0x52251c,8,leafGold);
  for(const z of [-5.62,9.62]){
    const cloth=new T.PlaneGeometry(3.44,7.42,20,78);
    cloth.rotateX(-PI*.5);
    const p=cloth.getAttribute('position'),colour=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),v=p.getZ(i),t=v+z;
      const edge=(Math.abs(x)/1.72)**8;
      p.setXYZ(i,x+Math.sin(v*1.6)*.008,.011+.004*(.5+.5*Math.sin(16*v+1.6*x))*edge,t+.004*Math.cos(8*x));
      const local=t+.245*(x+12.5);
      let light=0;
      for(const win of [-7,5,11]){
        const q=local-win;
        const window=Math.max(0,Math.min(1,(1.93-Math.abs(q))*5));
        const bar=Math.min(1,Math.abs((q/.594)-Math.round(q/.594))*11);
        const cross=Math.min(1,Math.abs((x+10.85)/2.7-Math.round((x+10.85)/2.7))*16);
        light+=window*(.27+.79*bar*cross)
      }
      const soft=.56+.065*Math.sin(v*.71)+.12*rnd()-.09*edge;
      colour.push(soft+light*1.8,soft+light*1.37,soft*1.29+light*.58)
    }
    cloth.setAttribute('color',new T.Float32BufferAttribute(colour,3));
    const piece=new T.Mesh(cloth,nap);piece.name='Mattan i mittgången';scene.add(piece);
    if(z>0)for(let k=0;k<EXTRA;k++){
      const on=new T.Mesh(cloth.clone().translate(0,0,-z).scale(1,1,.78),nap);on.name=piece.name;on.position.z=16.42+k*BAY;scene.add(on);
    }
    for(const dir of [-1,1]) {
      for(let j=0;j<90;j++) {
        const x=-1.674+.0376*j,l=.047+.056*rnd();
        put(flat,j%4?thread:brass,x,.011,z+dir*(3.702+l*.45),.02,l,1,-PI*.5,0,.37*(rnd()-.5));
      }
    }
  }
  const antimirror=texture(384,512,(g,w,h)=>{
    const bg=g.createLinearGradient(0,0,0,h);
    [[0,'#151826'],[.38,'#475359'],[.7,'#232c34'],[.72,'#3f4947'],[1,'#151923']].forEach(([p,c])=>bg.addColorStop(p,c));
    g.fillStyle=bg;g.fillRect(0,0,w,h);
    for(let i=0;i<4;i++)for(let d of [-1,1]){
      let m=i*22+5;g.fillStyle='#120e1870';g.fillRect(192+d*(179-m)-13,0,26,280+i*23);
      bloom(g,192+d*(169-m),185+25*i,31,64,'#fcdb8d44');
      bloom(g,192+d*(169-m),187+25*i,5,9,'#ffdfafa0');
    }
    bloom(g,200,190,103,158,'#527d836c');
    for(let i=0;i<310;i++){
      const x=rnd()*w;g.strokeStyle='rgba(250,229,200,'+(rnd()*.035)+')';g.lineWidth=rnd()*1.5;g.beginPath();g.moveTo(x,0);g.lineTo(x-134,h);g.stroke();
    }
  });
  canvas(0,2.7,-11,6.316,5,painting,0);
  canvas(0,2.2,15.55,3.15,4,antimirror,PI,true);
  for(const s of [-1,1]){
    canvas(s*12.41,2.58,-1,4.25,3.68,extra[s<0?0:1]||painting,-s*PI/2);
    if(extra.length===4)canvas(s*12.41,2.58,5,4.25,3.68,extra[s<0?2:3],-s*PI/2);
  }
  const clocks=[],seconds=[];
  function clock(x,y,z,ry){
    const dial=new T.Group();dial.position.set(x,y,moved(z));dial.rotation.y=ry;scene.add(dial);
    let pivot=new T.Group();dial.add(pivot);clocks.push(pivot);
    const hand=new T.Mesh(new T.BoxGeometry(.045,.569,.048),gilt);hand.position.y=.2;pivot.add(hand);
    const hand2=new T.Mesh(new T.BoxGeometry(.085,.438,.04),gold);hand2.rotation.z=-PI*.68;hand2.position.set(.13,-.09,.025);pivot.add(hand2);
    // A thin hand that jumps once a second and trembles as it lands.
    const thin=new T.Mesh(new T.BoxGeometry(.012,.62,.014),brass.clone());thin.position.set(0,.16,.062);const second=new T.Group();second.add(thin);second.name='Sekundvisaren';dial.add(second);seconds.push(second);
    local(x,y,z,ry,()=>{
      put(new T.CircleGeometry(.65,48),black,0,0,-.055,1,1,1);
      ring(gold,0,0,-.041,.618,.061);
      ring(brass,0,0,-.02,.531,.017);
      for(let j=0;j<12;j++){
        const a=j*TAU/12;
        box(gilt,.487*Math.cos(a),.487*Math.sin(a),-.036,j%3===0?.12:.061,.028,.032,a);
      }
      bead(gilt,0,0,.05,.054);
    });
  }
  clock(0,6.73,-10.93,0);clock(0,6.73,15.51,PI);

  // Repoussé brass tracery and wine-coloured drapes below the two fanlights.
  const clerestory=plain(0xf7fbff,fanlight());
  const velvet=phys(0xfff0fc,0x56333e,8,damask());velvet.side=T.DoubleSide;
  const swag=new T.PlaneGeometry(1,1,39,24);
  const folds=swag.attributes.position;
  for(let i=0;i<folds.count;i++){
    const u=folds.getX(i)+.5,v=folds.getY(i)+.5;
    const atKnot=v-.32,fall=Math.abs(atKnot)/(.32+(v>.32?.36:0));
    const spread=.32+Math.pow(fall,.72)*(v>.32?1.18:.66);
    const pleat=TAU*(u*5+.094*Math.sin(v*6.28+.58*u)+.073*Math.cos(u*14+v*1.6));
    const wave=Math.cos(pleat),gather=.058+.103*Math.sqrt(fall);
    const h=.14+v*7.52+(.025*Math.cos(pleat+.72)+.125*u)*Math.exp(-v*5);
    folds.setXYZ(i,4.55+(.32-u)*spread,h,.124+gather*(1+wave+.19*Math.sin(2*pleat))-.085*(1-u)+.038*Math.sin(u*19-v*6));
  }
  swag.computeVertexNormals();
  // This semicircle is fitted against the inner rim, with rectangular UVs
  // so leaded glass does not get stretched near its centre.
  const half=new T.CircleGeometry(1,48,0,PI),hc=half.attributes.position;
  for(let i=0;i<hc.count;i++)half.attributes.uv.setY(i,hc.getY(i));
  function lightWell(){
    put(half,clerestory,0,8.925,-.105,5.249,2.951,1);
    fillet(black,8.91,-.06,10.82,.16,.35);
    fillet(gold,8.99,.022,10.62,.054,.36);
    for(let i=0;i<34;i++){
      const a=PI*(i+.5)/34,c=Math.cos(a),q=Math.sin(a);
      const tangent=2*Math.sin(PI/68)*Math.hypot(2.94*c,5.2*q),angle=Math.atan2(2.94*c,-5.2*q);
      box(oak,5.208*c,8.92+2.913*q,.029,tangent+.042,.16,.219,angle);
      box(brass,5.134*c,8.92+2.848*q,.135,tangent+.019,.057,.083,angle);
    }
    for(let i=1;i<12;i++){
      const a=PI*i/12,c=Math.cos(a),q=Math.sin(a);
      box(brass,3.346*c,8.936+1.86*q,.018,Math.hypot(c*3.7,q*2.087),.038,.106,Math.atan2(q*2.87,c*5.2))
    }
    rect(gardenLight,0,9.12,.148,7.44,4.4);
    for(const s of [-1,1]){
      put(swag,velvet,0,0,-.254,s,1,1);
      const x=s*4.508;
      box(black,s*4.283,7.666,-.056,1.82,.113,.201);
      box(gold,s*4.283,7.718,-.022,1.86,.043,.19);
      for(let j=0;j<6;j++)bead(brass,s*(3.548+j*.3),7.612,.069,.056,.104,.057);
      for(const d of [-1,1])box(gilt,x,2.56+d*.052,.023,.541,.052,.132,.24*s);
      box(brass,x,2.56,.017,.552,.075,.146,.24*s);
      bead(gilt,x-.19*s,2.52,.118,.074);
      cyl(gold,x-.19*s,2.39,.115,.023,.255);
      put(new T.CylinderGeometry(.032,.077,.241,12),brass,x-.19*s,2.169,.115,1,1,1);
      bead(gilt,x-.19*s,2.287,.118,.061);
    }
  }
  function wallBase(width){
    put(new T.PlaneGeometry(width,8.7,44,12),wall,0,4.35,-.33,1,1,1);
    for(const [y,m,z,h,d] of [[.084,black,-.17,.17,.34],[.195,brass,-.11,.048,.16],[.554,oak,-.222,.69,.172],[.897,inner,-.168,.059,.207],[.965,brass,-.139,.083,.231],[1.045,oak,-.113,.09,.237],[1.1,gold,-.125,.025,.201],[7.95,brass,-.17,.055,.34],[8.045,oak,-.138,.108,.41],[8.238,cornice,-.098,.298,.42],[8.412,gold,-.065,.044,.552],[8.554,inner,-.117,.23,.724],[8.81,oak,-.107,.306,.83]]){
      fillet(m,y,z,width,h,d)
    }
    for(let i=-9;i<=9;i++){
      panel(inner,i*1.41,.551,-.128,1.3,.532,.046,.039);
    }
  }

  for(const s of [-1,1]){
    local(0,0,s===1?15.56:-11,s===1?PI:0,()=>{
      wallBase(26.4);lightWell();
      rect(oxide,0,10.64,-.355,12.42,4.19);
      for(let j=0;j<15;j++){
        const u=(j-7)*.761;
        box(deep,u,10.4,-.23,.705,3.8,.087);
        box(brass,u+.35,10.4,-.167,.057,3.8,.132);
      }
      for(const f of [-1,1]){
        // Vestibules terminating the side aisles.
        local(f*9.15,0,0,0,()=>{
          fillet(black,2.184,-.251,3.63,4.37,.092);
          for(const d of [-1,1]){
            box(oak,.83*d,2.1,-.137,1.626,4.22,.146);
            panel(inner,.83*d,2.783,-.044,1.25,2.4,.091,.092);
            panel(brass,.83*d,2.783,-.03,1.042,2.181,.097,.022);
            panel(oxide,.83*d,.754,-.065,1.25,.913,.084,.085);
            bead(gold,.246*d,1.223,.01,.095,.089,.147);
            box(shell,d*1.881,2.2,-.18,.261,4.4,.507);
            box(pale,d*1.881,4.325,-.064,.475,.25,.542);
            box(gold,d*1.881,4.49,-.091,.506,.063,.583);
          }
          fillet(brass,4.26,-.094,3.52,.092,.218);
          put(new T.CircleGeometry(1.639,26,0,PI),deep,0,4.41,-.196,1,1,1);
          arch(pale,0,4.438,-.163,1.809,.33,.41);
          arch(brass,0,4.438,.025,1.697,.057,.168);
          arch(gold,0,4.438,.033,1.947,.046,.159);
          for(let j=0;j<13;j++){
            const a=j*PI/12;
            box(gold,.774*Math.cos(a),4.4+.774*Math.sin(a),-.075,1.674,.04,.063,a);
          }
          arch(brass,0,4.418,-.045,.94,.085,.173,14);
          bead(gilt,0,4.413,.069,.271);
          sideLight(2.5*f,3.4,.126);
          sideLight(-2.51*f,3.38,.165);
        });
        sideLight(f*(s===1?2.667:4.7),3.14,.186,.96);
        for(let i=0;i<2;i++){
          const x=f*(i===0?5.111:4.969);
          box(i===0?brass:gold,x,4.402,-.228,i===0?.066:.029,6.48,.077);
        }
        box(brass,f*2.83,6.73,-.215,3.52,.051,.056);
        for(let i=0;i<4;i++)bead(gold,f*(1.15+.93*i),6.73,-.151,.087,.134,.074);
        if(s===1)panel(brass,f*3.592,3.608,-.203,1.71,4.27,.064,.043);
      }
      panel(brass,0,4.563,-.244,10.274,6.541,.068,.052);
      arch(brass,0,6.62,-.165,1,.056,.157,16);
      rect(glow,0,6.68,-.2,3.47,3);
      if(s===-1){
        // Floodlight spilling onto the wall over the main frame.
        rect(glow,0,5.25,-.234,12.24,5.45);
      }
    });
    local(s*12.6,0,2,-s*PI/2,()=>{
      wallBase(27.93);
      fillet(inner,8.99,3.4,28,.426,7.4);
      // The short galleries have coffered ceilings and reading lights.
      for(let j=0;j<4;j++){
        const x=6*j-9;
        for(const y of [8.748,8.692]){
          const m=y>8.7?oak:brass;
          const size=y>8.7?.177:.035;
          box(m,x, y,3.319,5.47,size,.068);
          box(m,x, y,.563,5.47,size,.068);
          box(m,x, y,5.958,5.47,size,.068);
          for(const d of [-1,1])box(m,x+d*2.707,y,3.236,.078,size,5.47)
        }
        for(const z of [1.961,4.608]){
          put(smallRound,black,x,8.722,z,.409,.176,.409);
          put(smallRound,brass,x,8.629,z,.329,.038,.329);
          put(ball,flame,x,8.611,z,.231,.131,.231);
          put(flat,halo,x,8.45,z,3.78,3.78,1,PI*.5)
        }
      }
      for(const x of [-3,3]){
        const y=5.44;
        for(const s of [-1,1]){
          box(oak,x+s*.68,y,-.106,.108,.384,.421);
          box(brass,x+s*.68,y+.139,.172,.051,.041,.593);
          bead(gold,x+s*.68,y+.139,.441,.067);
          box(brass,x+s*2.54,4.137,-.224,.035,5.88,.111)
        }
        // A brass reflector with the glowing tube tucked up inside it.
        put(hood,gold,x,y+.082,.452,.112,2.06,.125,0,0,PI*.5);
        put(hood,brass,x,y+.082,.452,.116,.05,.130,0,0,PI*.5);
        for(const s of [-1,1]){
          put(lid,brass,x+s*1.031,y+.082,.452,.125,.112,1,0,s*PI*.5);
          put(hood,gilt,x+s*1.02,y+.082,.452,.121,.030,.134,0,0,PI*.5);
          bead(gilt,x+s*1.04,y+.12,.452,.022);
        }
        put(smallRound,flame,x,y+.070,.455,.030,1.94,.030,0,0,PI*.5);
        rect(halo,x,y+.061,.524,3.152,.973);
        rect(glow,x,y-.12,-.223,5.413,4.577);
        box(brass,x,7.041,-.204,5.104,.038,.129);
        for(let j=0;j<9;j++){
          const xx=x-.994+.2485*j,w=.011+.024*Math.abs(4-j);
          box(gold,xx,6.617,-.226,.112,w+.073,.105,.73)
        }
      }
      // Aisle windows are inset between pilasters. One bay is held for each painting.
      for(let j=-2;j<=2;j++){
        const x=j*6;
        box(oxide,x,4.31,-.198,.75,7.53,.633);
        box(shell,x,4.25,.089,.539,7.086,.164);
        for(const y of [.377,.787,7.39,7.94])box(y===7.39?brass:pale,x,y,-.089,.916,.174,.755);
      }
      for(const k of [-7,11]){
        const x=s*(k-2);
        local(x,0,0,0,()=>{
          rect(window,0,3.91,-.216,3.56,4.79);
          put(new T.CircleGeometry(1.78,24,0,PI),window,0,6.225,-.194,1,.728,1);
          for(const d of [-1,1]){
            box(black,d*1.776,3.924,-.174,.169,5.04,.268);
            box(pale,d*1.888,3.924,-.039,.213,5.04,.315);
            box(gold,d*1.761,3.924,.081,.039,4.983,.083);
          }
          fillet(pale,1.473,-.003,4.176,.214,.578);fillet(brass,1.593,.028,4.23,.059,.57);
          fillet(brass,6.284,-.055,3.863,.115,.297);
          for(let j=0;j<22;j++){
            const a=PI*(j+.5)/22;
            box(pale,1.862*Math.cos(a),6.294+1.371*Math.sin(a),-.018,.233,.318,.347,a);
          }
          rect(gardenShade,0,3.966,-.18,3.48,4.58);
          rect(gardenLight,0,4.34,.188,9.33,9.671);
        });
      }
    });
    // Velvet settees facing the smaller canvases.
    const bx=9*s;
    colliders.push({x:bx,z:-1,w:.96,d:3.72});
    local(bx,0,-1,s*PI/2,()=>{
      fillet(black,.319,0,3.515,.16,.815);fillet(gold,.37,0,3.525,.042,.842);
      fillet(seat,.473,0,3.449,.179,.829);
      for(let j=0;j<7;j++){
        put(ball,seat,(j-3)*.469,.53,0,.328,.079,.416);
        for(let side of [-1,1])bead(gold,(j-3)*.469,.59,side*.18,.026,.014,.026)
      }
      for(const side of [-1,1])fillet(brass,.467,side*.417,3.422,.009,.011);
      // An interrupted study by a visitor. Pages and pencil rest on the nap.
      if(s===-1)local(.96*s,.623,-.027,s*.35,()=>{
        for(const d of [-1,1]){
          box(oak,.175*d,-.013,0,.358,.02,.47,d*.082);
          box(pale,.175*d,.014,0,.341,.036,.438,d*.082);
          for(let j=0;j<8;j++){
            box(oxide,.182*d,.0345, .15-.037*j, .13+rnd()*.139,.002,.003,d*.082)
          }
        }
        put(round,gold,.04,.059,.03,.008,.364,.008,.61,0,PI*.5)
      });
      for(const k of [-1,1]){
        for(const f of [-1,1]){
          cyl(black,k*1.579,.157,f*.312,.071,.32);bead(brass,k*1.579,.197,f*.312,.082,.026,.082);
        }
        box(oak,k*1.749,.504,0,.099,.321,.886);
        box(gold,k*1.749,.644,0,.113,.048,.899);
      }
    });
  }

  // Tall planters fit within the four deepest plinths. Each arched frond
  const compost=plain(0x342027,wood);
  const ceramic=phys(0x23505d,0xaccadb,39,leafGold);
  // is one long blade, folded along its rib and bent by its own weight.
  const leafGeo=new T.BufferGeometry(),leafPos=[],leafCol=[],leafNor=[];
  function frond(x,y,z,a,length,reach,tint){
    const tx=Math.cos(a),tz=Math.sin(a),M=13,sides=[-1,-.52,0,.52,1],twist=.35*Math.sin(a*7.3+length*5);
    const point=(k,q)=>{
      const u=k/M,stem=u**1.84*reach,width=.092*Math.sin(Math.min(1,u*1.02)*PI)**.6*(.63+length*.41)*(u>.98?.05:1),turn=twist*u,lift=q*width*Math.sin(turn);
      const wave=.012*Math.sin(u*17+q*2.2)*Math.abs(q);
      return [x+stem*tx+q*width*tz*Math.cos(turn),y+(u*1.03-.6*u*u)*length+.08*Math.sin(u*PI)-Math.abs(q)**1.5*width*.42+wave+lift,z+stem*tz-q*width*tx*Math.cos(turn)];
    };
    const A=new T.Vector3(),B=new T.Vector3(),normal=(k,q)=>{
      const e=.35,p=point(Math.max(0,k-e),q),r=point(Math.min(M,k+e),q),l=point(k,q-.2),m=point(k,q+.2);
      A.set(r[0]-p[0],r[1]-p[1],r[2]-p[2]);B.set(m[0]-l[0],m[1]-l[1],m[2]-l[2]);A.cross(B).normalize();if(A.y<0)A.negate();return [A.x,A.y,A.z];
    };
    const paint=(k,q)=>{
      // Pale rib, darker heart, a yellowed edge near the tip and old leaves browner.
      const u=k/M,rib=Math.exp(-((q/.16)**2)),h=(.44+.95*u)*(1-.22*Math.abs(q))*(.93+.07*Math.sin(q*21+u*4)),old=Math.max(0,u-.72)*(Math.abs(q)>.8?1:.3)*(.5+.5*Math.sin(a*11));
      return [tint.r*h*(1.02+.75*rib+2.6*old),tint.g*h*(1.12+.42*rib+.5*old),tint.b*h*(.86+.35*rib-.4*old)];
    };
    for(let i=0;i<M;i++)for(let d=0;d<4;d++){
      const at=[[i,sides[d]],[i,sides[d+1]],[i+1,sides[d+1]],[i,sides[d]],[i+1,sides[d+1]],[i+1,sides[d]]];
      for(const [k,q] of at){leafPos.push(...point(k,q));leafNor.push(...normal(k,q));leafCol.push(...paint(k,q))}
    }
  }
  const potProfile=[[0,0],[.29,0],[.33,.063],[.286,.124],[.216,.164],[.196,.257],[.285,.296],[.395,.49],[.405,.677],[.362,.701],[.381,.817],[.395,.82],[.43,.857],[.398,.89],[.312,.869],[.318,.75],[0,.75]];
  const urn=new T.LatheGeometry(potProfile.map(([x,y])=>new T.Vector2(x,y)),22);
  // A painter has left a box by the runner. A small visual quotation of
  // Vincent's other work. Each sunflower head has a different inclination,
  // unwinding phyllotaxis in the seeds and slightly cupped ray florets.
  const fern=phys(0x39734b,0x997524,16,leafGold);
  const glaze=texture(384,384,(g,w,h)=>{
    const wash=g.createLinearGradient(0,0,w,0);
    [[0,'#5a91b2'],[.09,'#67acb7'],[.155,'#e5e3d2'],[.22,'#97bda8'],[.29,'#668f9f'],[.63,'#387190'],[.72,'#b7e5df'],[.74,'#fff2c4'],[.79,'#75a19c'],[1,'#5a91b2']].forEach(([k,c])=>wash.addColorStop(k,c));
    g.fillStyle=wash;g.fillRect(0,0,w,h);
    const glaze=g.createLinearGradient(0,0,0,h);
    [[0,'#07162979'],[.18,'#102b3e40'],[.32,'#190f2779'],[.36,'#07152891'],[.4,'#eaf6ff46'],[.62,'#07335944'],[.8,'#002535a9'],[1,'#071527ec']].forEach(([k,c])=>glaze.addColorStop(k,c));
    g.fillStyle=glaze;g.fillRect(0,0,w,h);
    for(let i=0;i<90;i++){
      g.fillStyle=i%2?'#e1ebdd1f':'#0e122722';g.fillRect(0,i*4.3,w,.33+.5*Math.cos(i*32)**2);
    }
    for(let i=0;i<6000;i++){
      g.fillStyle=i%2?'#fdf1bc47':'#10183347';
      g.fillRect(w*(i*.67252%1),h*(.5+.5*Math.cos(i*4.343)),.2+.92*Math.sin(i*2)**2,.86);
    }
    // Floral slip decorations in the glaze. The brush lifts as the tendrils
    // unfurl around each raised dot on the wall of the vase.
    for(let i=0;i<14;i++){
      const x=(i+.5)*w/14;
      g.save();g.translate(x,h*.445);g.scale(w/384,h/384);
      g.strokeStyle='#c2dfd7c1';g.lineWidth=.85;
      g.beginPath();g.moveTo(-13.7,0);g.bezierCurveTo(-6,-8,-8,-20,0,-23);g.bezierCurveTo(8,-20,6,-8,13.7,0);g.stroke();
      g.fillStyle='#cee7d9e3';star(g,0,-7,3,6,6);
      g.fillStyle='#ffd064';star(g,0,-7,1.3,2.4,6);
      g.fillStyle='#e2f5e495';
      for(const s of [-1,1]){
        g.beginPath();g.ellipse(s*4,11,2,7,s*-.58,0,TAU);g.fill();
        g.beginPath();g.ellipse(s*7,20,1,3,s*.12,0,TAU);g.fill();
      }
      g.restore();
    }
    for(const y of [114,124,201,209,211,258,263,266,280]){
      g.fillStyle=y%2?'#1f26378a':'#dff4e3ba';g.fillRect(0,y,w,1.65)
    }
    for(const x of [44,70,335]){
      for(let j=0;j<4;j++)for(let k=0;k<2;k++){
        g.fillStyle='#fffcec77';g.fillRect(x+k*10,143+j*12,8,9)
      }
      bloom(g,x+6,163,43,86,'#fffce886');
    }
  });
  const indigo=phys(0x95c6d6,0xb7ecf6,47,glaze);
  const leather=phys(0x954624,0xcd812e,13,wood);
  const wheat=plain(0xffcc76,leafGold);
  // Petals are thin enough to transmit sunlight. There is still a dark
  // ochre heel under the seed head, and several ridges through each blade.
  const silk=texture(72,152,(g,w,h)=>{
    const veins=g.createLinearGradient(0,0,0,h);
    for(const [k,c] of [[0,'#ffffe8'],[.19,'#fffada'],[.48,'#ffc177'],[.74,'#c67534'],[1,'#4e2512']])veins.addColorStop(k,c);
    g.fillStyle=veins;g.fillRect(0,0,w,h);
    for(let j=0;j<=15;j++){
      const x=j*4.8;
      g.strokeStyle=j%2?'#63211147':'#fff4c986';g.lineWidth=1.5;
      g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+.72*Math.sin(j),h*.49,x*.5+17,h);g.stroke();
    }
    g.fillStyle='#fff9da80';g.fillRect(31,0,7,h);
    g.fillStyle='#fffbe847';g.fillRect(0,0,4,h);g.fillRect(w-3,0,3,h);
  });
  const leafMaps=[0xf7a929,0xffdb51,0xffec94,0xec9425].map(c=>plain(c,silk));
  const eye=phys(0x65301b,0x6a2d15,10,wood);
  const seeds=texture(160,160,(g,w,h)=>{
    g.fillStyle='#201328';g.fillRect(0,0,w,h);
    for(let j=0;j<620;j++){
      const a=j*2.39996323,r=Math.sqrt(j/620),x=80+79*r*Math.cos(a),y=80+79*r*Math.sin(a);
      g.fillStyle=r>.83?'#945620':r>.65?'#582a12':'#391912';
      g.beginPath();g.arc(x,y,3.8,0,TAU);g.fill();
      g.fillStyle=r>.8?'#d68a2d':r>.57?'#a35920':'#653116';
      g.beginPath();g.arc(x-.61,y-.68,r> .78?2.45:1.75,0,TAU);g.fill()
    }
    bloom(g,80,74,55,61,'#24142396');
  });
  const disc=plain(0xffcc92,seeds);
  const seedHead=new T.CircleGeometry(1,28,0,TAU);
  seedHead.attributes.position.setZ(0,.026);
  const petal=new T.PlaneGeometry(1,1,3,5);
  const pc=petal.attributes.position;
  for(let i=0;i<pc.count;i++){
    const t=pc.getY(i)+.5,x=pc.getX(i);
    const blade=.36+.63*Math.sin(t**1.19*PI)-.30*t**8;
    pc.setXYZ(i,x*blade+.23*t*t+.029*Math.sin(PI*x*7),t-.18*x*x,.10*Math.sin(t*PI)-.12*t**4+.32*x*x-.018*Math.cos(4*PI*x));
  }
  for(const mat of leafMaps)mat.side=T.DoubleSide;
  function sprig(x,y,z,dx,dy,dz,r=.011,m=fern){
    const a=new T.Vector3(dx,dy,dz),len=a.length();
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),a.normalize());
    const j=new T.Euler().setFromQuaternion(q);
    put(pin,m,x+dx*.5,y+dy*.5,z+dz*.5,r,len,r,j.x,j.y,j.z);
  }
  // A cutout palette of fresh paint and a graphite plate under it.
  const paperLeaf=plain(0xffebc3,texture(256,320,(g,w,h)=>{
    g.fillStyle='#fff8e6';g.fillRect(0,0,w,h);
    for(let j=0;j<420;j++){
      g.fillStyle=j%2?'#af825c2f':'#e6dc9c3d';g.fillRect((j*193)%w,(j*83)%h,1+(j%8),1)
    }
    g.lineWidth=1;g.strokeStyle='#79563a90';g.strokeRect(11,12,w-22,h-24);
    for(const [x,y,r] of [[76,122,46],[121,75,47],[176,141,53]]){
      for(let j=0;j<16;j++){
        g.save();g.translate(x,y);g.rotate(j*TAU/16);
        g.beginPath();g.ellipse(0,-r*.65,r*.094,r*.34,j*.005,0,TAU);g.stroke();g.restore()
      }
      g.fillStyle='#523624c6';g.beginPath();g.arc(x,y,r*.367,0,TAU);g.fill();
      g.beginPath();g.moveTo(x,y+r*.37);g.quadraticCurveTo(x+17,200,123,271);g.stroke()
    }
  }));
  const paddle=new T.Shape();
  paddle.moveTo(-.23,-.131);paddle.bezierCurveTo(-.33,.047,-.176,.189,.012,.183);
  paddle.bezierCurveTo(.298,.185,.326,-.053,.168,-.132);
  paddle.bezierCurveTo(.092,-.177,.074,-.066,.021,-.078);
  paddle.bezierCurveTo(-.087,-.085,-.153,-.239,-.23,-.131);
  const finger=new T.Path();finger.absellipse(.094,-.01,.026,.037,0,TAU,false);
  paddle.holes.push(finger);
  const palette=new T.ShapeGeometry(paddle,13);
  colliders.push({x:-2.62,z:6.65,w:1.55,d:.91});
  local(-2.61,0,6.65,-.18,()=>{
    box(black,0,.115,0,1.39,.208,.71);
    box(leather,0,.128,0,1.395,.14,.721);
    for (const f of [-1,1]){
      box(brass,0,.138+.078*f,0,1.401,.011,.733);
      box(oak,.56*f,.151,0,.075,.22,.741);
      box(gold,.39*f,.166,.375,.104,.099,.009);
      box(black,.39*f,.166,.382,.059,.067,.009);
      box(gilt,.39*f,.169,.388,.025,.05,.009);
      box(brass,.154*f,.137,.4,.041,.045,.086);
      for (let j=0;j<4;j++)bead(brass,(.53+.039*j)*f,.12,.371,.008,.008,.005,.1*j);
    }
    box(black,0,.137,.457,.364,.038,.045);
    box(inner,0,.235,0,1.382,.039,.693);
    for(const f of [-1,1])box(brass,0,.252,.329*f,1.39,.022,.025);
    // Corner caps, little rows of saddle stitching, clasp pins and a
    // stitched oxblood carry strap pushed down against the old leather.
    for(const s of [-1,1])for(const d of [-1,1]){
      box(leather,.651*s,.129,.367*d,.091,.212,.013);
      box(brass,.679*s,.047,.371*d,.054,.072,.022);
      box(gold,.683*s,.222,.365*d,.053,.041,.018);
      bead(gilt,.657*s,.192,.38*d,.011,.011,.007);
      bead(brass,.635*s,.079,.38*d,.012,.012,.007)
    }
    for(let i=0;i<33;i++){
      const x=-.526+i*.033;
      for(const y of [.041,.212])box(inner,x,y,.361,.019,.005,.009);
      for(const f of [-1,1])box(i%2?oak:leather,x,.26,.313*f,.024,.004,.008)
    }
    for(let i=0;i<15;i++){
      const u=i/14,a=u*PI;
      const x=.141*(2*u-1),z=.459+.02*Math.sin(a);
      box(leather,x,.134,z,.024,.051,.041);
      box(inner,x,.156,z+.019,.022,.005,.008);
      if(i%2===0)box(gold,x,.118,z+.021,.009,.005,.006)
    }
    for(const d of [-1,1]){
      box(gold,d*.133,.134,.459,.021,.065,.056);
      bead(gilt,d*.395,.203,.395,.016,.009,.006)
    }
    // Glazed bottle, thin cobalt rings and the shadow under its lip.
    const profile=[[0,0],[.18,0],[.21,.03],[.22,.11],[.245,.23],[.227,.34],[.151,.41],[.125,.457],[.146,.52],[.156,.545],[.15,.569],[.122,.567],[.11,.48],[0,.48]];
    const jar=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),19);
    put(jar,indigo,-.3,.256,.013,1,1,1);
    for(const [h,r] of [[.031,.211],[.11,.223],[.128,.227],[.324,.232],[.558,.157]]){
      cyl(h===.558?gilt:h===.11?pale:brass,-.3,.256+h,.013,r,h===.11?.035:.011);
    }
    cyl(compost,-.3,.821,.013,.124,.006);
    put(flat,shade,-.27,.259,.023,.82,.62,1,-PI*.5);
    for(let i=0;i<14;i++){
      const a=i/14*TAU;
      local(-.3,.476,.013,a,()=>{
        for(const d of [-1,1])bead(wheat,.016*d,0,.244,.009,.022,.005,.37*d);
        bead(wheat,0,.033,.24,.007,.012,.008);
      });
    }
    const blooms=[[-.624,1.35,.034,.192,-.52,.31],[-.317,1.633,-.104,.219,.46,-.22],[.036,1.385,.061,.17,.85,.23],[-.25,1.21,.19,.146,.1,.4]];
    for(const [k,[x,y,z,s,angle,nod]] of blooms.entries()){
      let a=-.295+(k-1.42)*.045,b=.795,c=0;
      for(let j=1;j<=6;j++){
        const t=j/6,u=t*t*.5+t*.5,v=.05*Math.sin(t*PI+k);
        const dx=(x+.295)*u-.295+v*(1-t),dy=.795+(y-.795)*t,dz=z*t-.04*Math.sin(t*PI);
        sprig(a,b,c,dx-a,dy-b,dz-c,.017);
        a=dx;b=dy;c=dz;
      }
      local(x,y,z,angle,()=>{
        const saved=frame;frame=frame.clone().multiply(new T.Matrix4().makeRotationX(nod));
        bead(fern,0,0,-.041,.62*s,.62*s,.047);
        put(ball,eye,0,0,.004,.52*s,.52*s,.048);
        for(let i=0;i<32;i++){
          const a=i*2.39996,r=.35*s,len=s*(.76+.088*Math.sin(i*37));
          put(petal,leafMaps[(i%7===1?2:i%3===0?3:i%2)],r*Math.sin(a),r*Math.cos(a),i<16?-.013:-.003,s*(.234+.086*Math.sin(i*1.95)),len,len,.132*Math.sin(i*3.48),.06*Math.cos(i),-a);
        }
        put(seedHead,disc,0,0,.033,.518*s,.518*s,1);
        for(let i=0;i<24;i++){
          const a=i*2.39996,r=.911+.115*Math.sin(i*2.31);
          bead(i%3===1?leather:brass,.484*s*r*Math.cos(a),.484*s*r*Math.sin(a),.054-.029*r*r,.037*s);
        }
        frame=saved;
      });
    }
    const leafy=new T.PlaneGeometry(1,1,6,9);
    const bl=leafy.attributes.position;
    for(let i=0;i<bl.count;i++){
      const x=bl.getX(i),t=bl.getY(i)+.5;
      const width=(Math.sin(t*PI)**.54)*(1.36-.81*t)*(.95+.05*Math.sin(t*77));
      bl.setXYZ(i,t,-.41*t*t+.92*t**3,.96*x*width-.34*width*Math.abs(x)*x);
    }
    leafy.computeVertexNormals();fern.side=T.DoubleSide;
    for(let j=0;j<9;j++){
      const a=j*2.4+.12,u=.3+.108*Math.sin(j*3.1);
      put(leafy,fern,-.31,.99+.083*Math.sin(j*5),.03,u,-.19-.11*Math.sin(j*2.16),.185,.73*Math.sin(j*3.88),a,.22*Math.cos(j));
    }
    // Torn sketchbook pages, a few blots and a tarnished copper brush pot.
    local(.349,.263,.093,.24,()=>{
      box(black,0,.008,0,.492,.022,.363);
      box(pale,0,.028,0,.483,.026,.352);
      put(flat,paperLeaf,0,.043,0,.479,.341,1,-PI*.5,0,.009);
      for(let i=0;i<3;i++)put(palette,i===2?inner:oak,-.033,.048+.006*i,.033,.88,.86,1,-PI*.5,0,-.099);
      put(flat,shade,.015,.045,.02,.49,.43,1,-PI*.5);
      for(let i=0;i<5;i++){
        const a=i*2.4;
        bead([seat,ceramic,gold,indigo,pale][i],.132*Math.cos(a)-.049,.069,.081*Math.sin(a)+.045,.047,.014,.028);
      }
      sprig(-.233,.081,.013,.515,0,.108,.012,oak);
      sprig(.145,.081,.093,.089,0,.019,.016,brass);
    });
    cyl(brass,.455,.404,-.172,.108,.296);
    for(const h of [.275,.295,.522])cyl(gilt,.455,h,-.172,.11,.008);
    cyl(gold,.455,.551,-.172,.115,.019);
    cyl(compost,.455,.564,-.172,.101,.012);
    for(let i=0;i<9;i++){
      const a=i*2.4,dx=.18*Math.sin(a),dy=.384+.122*Math.sin(5.14*i),dz=.119*Math.cos(a);
      const x=.452+dx,y=.414+dy,z=-.172+dz;
      sprig(.452,.414,-.172,dx,dy,dz,.009,i%2?leather:indigo);
      sprig(x-.13*dx,y-.13*dy,z-.13*dz,.17*dx,.17*dy,.17*dz,.015,gilt);
      bead(i%2?oak:wheat,x+.16*dx,y+.16*dy,z+.16*dz,.019,.076,.022,-.34*Math.sin(a));
    }
  });
  for(let i=0;i<64;i++){
    const f=i/64,angle=i*2.4;
    const x=-2.73+1.995*f+.45*Math.sin(angle),z=6.01+.31*Math.cos(angle)-3.36*f*f;
    const l=.079+.086*Math.sin(4.723*i)**2;
    put(flat,shade,x+.032,.022,z,.147,.089,1,-PI*.5,0,angle);
    put(petal,leafMaps[i%4],x,.033,z,.064,l,l,-PI*.5,0,angle);
  }
  // A draft coming off the painted hillside lifts a few loose petals.
  const drifting=Array.from({length:7},(_,i)=>{
    const leaf=new T.Mesh(petal,leafMaps[i%3]);
    leaf.name='Solrosblad i tvärdraget';
    leaf.scale.set(.035,.112,.091);scene.add(leaf);
    return leaf;
  });
  const beadRing=new T.TorusGeometry(1,.031,4,22);
  for(const [x,z] of planters){
    put(urn,ceramic,x,0,z,1,1,1);
    for(const [y,r] of [[.078,.323],[.27,.232],[.697,.384],[.854,.436]]){
      put(beadRing,gold,x,y,z,r,r,.378,PI*.5);
    }
    cyl(compost,x,.795,z,.331,.056);
    for(let j=0;j<31;j++){
      const h=.98+1.93*rnd(),l=.27+(3-h)*.27;
      frond(x+.15*(rnd()-.5),.78,z+.17*(rnd()-.5),j*2.4,h,l,new T.Color([0x4e7760,0x6a8b59,0x71905f,0x305b50][j%4]));
    }
  }
  leafGeo.setAttribute('position',new T.Float32BufferAttribute(leafPos,3));
  leafGeo.setAttribute('color',new T.Float32BufferAttribute(leafCol,3));
  leafGeo.setAttribute('normal',new T.Float32BufferAttribute(leafNor,3));
  const garden=new T.Mesh(extendLeaves(leafGeo),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  garden.name='Vintergröna blad';scene.add(garden);
  // Sixteen flutes cut into the stone, rounded off before they reach the ends.
  const tapered=new T.CylinderGeometry(.397,.464,3.313,80,8,true);
  {
    // Most of the rows sit at the ends, where the flutes are rounded off.
    const p=tapered.attributes.position,u=tapered.attributes.uv,rows=[1,.972,.958,.935,.5,.075,.052,.035,0];
    for(let i=0;i<p.count;i++){
      const row=rows[Math.floor(i/81)],wide=(.464+(.397-.464)*row)/Math.hypot(p.getX(i),p.getZ(i));p.setXYZ(i,p.getX(i)*wide,(row-.5)*3.313,p.getZ(i)*wide);u.setY(i,row);
      const y=p.getY(i)/3.313+.5,f=(u.getX(i)*16)%1,end=Math.min(1,Math.max(0,Math.min(y-.035,.972-y)*22)),cut=1-.088*Math.sin(PI*f)**.7*Math.sqrt(end);
      p.setX(i,p.getX(i)*cut);p.setZ(i,p.getZ(i)*cut);
    }
    tapered.computeVertexNormals();const n=tapered.attributes.normal;
    for(let j=0;j<=8;j++){const a=j*81,b=a+80,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z);for(const k of [a,b])n.setXYZ(k,x/l,y/l,z/l)}
  }
  // An Attic base: a broad roll, a hollow, a smaller roll.
  const foot=new T.LatheGeometry([[.690,0],[.706,.018],[.716,.045],[.716,.080],[.704,.112],[.676,.134],[.622,.142],[.596,.150],[.574,.168],[.566,.192],[.572,.214],[.594,.230],[.606,.236],[.622,.252],[.628,.276],[.620,.302],[.598,.322],[.566,.332],[.552,.338],[.540,.352],[.506,.374],[.478,.388],[.468,.402]].map(([x,y])=>new T.Vector2(x,y)),44);
  const lampshade=texture(196,128,(g,w,h)=>{
    const rib=g.createLinearGradient(0,0,0,h);
    [[0,'#a86026'],[.11,'#ffd079'],[.33,'#fff6b8'],[.66,'#fffce1'],[.88,'#ffb456'],[1,'#b76528']].forEach(([v,c])=>rib.addColorStop(v,c));
    g.fillStyle=rib;g.fillRect(0,0,w,h);
    for(let j=0;j<w;j+=8){
      g.fillStyle='#ba6f2636';g.fillRect(j,0,2,h);
      g.fillStyle='#fffdeb86';g.fillRect(j+2,0,1.5,h);
    }
    bloom(g,55,59,48,57,'#fffefce1');bloom(g,139,62,55,58,'#fffefcd9');
  });
  core.map=lampshade;core.color.setHex(0xffffff);
  for(const s of [-1,1]){
    for (const z of portals){
      const x=5.8*s;
      colliders.push({x,z,w:1.55,d:1.55});
      local(x,0,z,0,()=>{
        for(const [w,y,h,m] of [[1.608,.106,.21,black],[1.493,.253,.088,oxide],[1.377,.342,.092,pale],[1.288,.613,.454,shell],[1.402,.938,.203,inner],[1.507,1.055,.046,brass],[1.423,4.954,.157,shell],[1.571,5.092,.131,pale],[1.598,5.204,.077,gold]]){
          fillet(m,y,0,w,h,w);
        }
        for(const [y,r,h,m] of [[1.232,.603,.020,gold],[1.423,.560,.016,gilt],[1.474,.488,.020,gold],[4.435,.444,.063,gold],[4.862,.640,.036,brass]]){
          cyl(m,0,y,0,r,h);
        }
        put(foot,pale,0,1.078,0,1,1,1);
        put(tapered,col,0,2.921,0,1,.915,1);
        // Two rows of leaves around the bell, then a scroll at every corner.
        put(bell,shell,0,4.46,0,1,1,1);
        for(let i=0;i<8;i++){
          const a=i/8*TAU;
          local(.405*Math.sin(a+PI/8),4.46,.405*Math.cos(a+PI/8),a+PI/8,()=>put(acanthus,i%2?gold:gilt,0,0,0,.31,.44,.40));
          local(.415*Math.sin(a),4.455,.415*Math.cos(a),a,()=>put(acanthus,pale,0,0,.014,.33,.275,.36));
        }
        for(let j=0;j<4;j++)local(0,0,0,j*PI/2+PI/4,()=>{
          for(const d of [-1,1])put(volute,gilt,.012*d,4.775,.705,.112,.112,.11*d,0,PI/2,0);
          bead(gold,0,4.775,.705,.05,.034,.034);
        });
        for(let j=0;j<4;j++)local(0,0,0,j*PI/2,()=>{
          panel(oxide,0,.605,.651,1.084,.317,.039,.037);
          // A laurel garland, tied in the middle and hung from two rosettes.
          for(const d of [-1,1]){
            for(let k=0;k<9;k++){
              const u=k/8,x=d*(.045+.355*u),y=.545+.085*u*u+.01*Math.sin(k*2.),lean=Math.atan2(.17*u,.355)*d;
              for(const e of [-1,1])put(bay,(k+e)%3?gold:gilt,x+.01*d,y+.021*e,.680+.008*(k%2),.088,.075,.060,0,0,lean+d*e*.52+(d<0?PI:0));
            }
            for(let k=0;k<7;k++){const a=k/7*TAU;put(bay,gilt,d*.43+.030*Math.cos(a),.638+.030*Math.sin(a),.682,.062,.085,.05,0,0,a)}
            bead(brass,d*.43,.638,.692,.019,.019,.016);
            put(bay,brass,d*.40,.555,.679,.10,.06,.035,0,0,-PI/2+.2*d);
          }
          for(let k=0;k<8;k++){const a=k/8*TAU;put(bay,k%2?gold:gilt,.040*Math.cos(a),.553+.040*Math.sin(a),.690,.088,.10,.07,0,0,a)}
          bead(gilt,0,.553,.708,.026,.026,.020);
          bead(gilt,0,4.958,.722,.075,.062,.05);
        });
      });
      // Pendants follow the aisles and leave the centreline open over the player.
      const lx=s*4.738, ly=4.18, lz=z+.063;
      local(lx,ly,lz,0,()=>{
        cyl(brass,0,2.434,0,.023,4.057);
        for(const v of [-1,1]){
          cyl(black,0,.25*v,0,.207,.027);
          cyl(gold,0,.283*v,0,.178,.035);
          cyl(brass,0,.331*v,0,.124,.063);
          bead(gilt,0,.423*v,0,.069,.094,.069);
        }
        put(smallRound,core,0,0,0,.175,.479,.175);
        for(const y of [-.202,.202])cyl(brass,0,y,0,.181,.012);
        for(const d of [-1,1])for(const v of [-1,1])cyl(brass,d*.125,0,v*.125,.013,.534);
        rect(halo,0,0,.226,2.53,2.53);rect(glow,0,0,.238,1.118,1.109);
      });
    }
    // Arcade spandrels, archivolts and gilded keystones.
    for(const z of [-7,-1,5,11])local(s*5.8,0,z,-s*PI/2,()=>{
      const y=5.225, r=2.363;
      const shape=new T.Shape();shape.moveTo(-3,0);shape.lineTo(-r,0);
      for(let j=0;j<=24;j++){
        const a=PI*(24-j)/24;shape.lineTo(r*Math.cos(a),r*Math.sin(a));
      }
      shape.lineTo(3,0);shape.lineTo(3,2.96);shape.lineTo(-3,2.96);shape.closePath();
      const f=shape=>new T.ShapeGeometry(shape);
      put(f(shape),inner,0,y,.548,1,1,1);
      put(f(shape),inner,0,y,-.548,1,1,1,0,PI,0);
      arch(shell,0,y,0,r,.183,1.273,22);
      for(const d of [-1,1]){
        arch(brass,0,y,d*.638,r+.041,.055,.064,22);
        arch(pale,0,y,d*.564,r+.178,.221,.102,22);
        arch(gold,0,y,d*.629,r+.319,.063,.078,22);
        bead(gilt,0,y+2.615,d*.638,.169,.288,.109);
        for(const x of [-2.375,2.375]){
          bead(oxide,x,7.365,d*.561,.42,.42,.083);
          bead(gold,x,7.365,d*.637,.282,.282,.07);
          bead(pale,x,7.365,d*.684,.197,.197,.063);
          bead(brass,x,7.365,d*.725,.089,.089,.092);
        }
      }
      fillet(black,8.011,0,6,.203,1.36);
      fillet(gold,8.082,0,6,.087,1.476);
      fillet(shell,8.228,0,6,.223,1.213);
      fillet(pale,8.384,0,6,.089,1.471);
      fillet(brass,8.479,0,6,.105,1.588);
      fillet(inner,8.669,0,6,.277,1.535);
      for(const x of [-2.89,-2.523,-2.189,-1.858,-1.527,-1.194,-.862,-.532,-.203,.132,.467,.8,1.133,1.466,1.799,2.132,2.465,2.798]){
        box(pale,x,8.263,.622,.171,.143,.129);
      }
    });
  }

  // Ribbed skylight above the nave.
  for(let j=0;j<16;j++){
    const a=PI*(j+.5)/16,x=5.789*Math.cos(a),y=8.488+3.411*Math.sin(a);
    const angle=Math.atan2(3.411*Math.cos(a),-5.789*Math.sin(a));
    const tangent=2*Math.sin(PI/32)*Math.hypot(3.411*Math.cos(a),5.789*Math.sin(a));
    for(let i=0;i<9;i++){
      const z=-9.92+i*3;
      box(glass,x,y,z,tangent+.028,.08,3.018,angle);
    }
    for(let i=0;i<=9;i++){
      const z=-11.396+i*3;
      box(i%2?brass:oak,x,y,z,tangent+.062,i%2?.18:.337,i%2?.101:.223,angle);
      if(i%2===0)box(gold,x,y-.124,z,tangent+.018,.136,.049,angle);
    }
    box(black,5.78*Math.cos(PI*j/16),8.47+3.403*Math.sin(PI*j/16),1.976,.095,.152,27.113,angle);
  }

  // Baked light is deliberately low frequency. Sharp highlights belong to
  // the moving eye, while a warm wash and cove shadows stay with the wall.
  function soften(geometry,material){
    if(!material.isMeshPhongMaterial)return;
    const p=geometry.getAttribute('position'),n=geometry.getAttribute('normal');
    const shades=new Float32Array(p.count*3),metal=material===gold||material===gilt||material===brass;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);
      const foot=.5+.5*Math.min(1,Math.max(0,y*1.63));
      const shelter=.7+.3*Math.min(1,Math.abs(y-8.027)*.57);
      const occ=foot*shelter*(ny<-.5?.72:.972);
      const ray=z+.245*(x+12.5);
      const d=Math.min(Math.abs(ray+7),Math.abs(ray-11));
      const sun=Math.max(0,1.73-.64*d)*Math.max(0,.62-.74*nx)*Math.max(0,.84-.065*x);
      const lamp=Math.max(0,1-Math.abs(Math.abs(x)-4.71)/3)*Math.max(0,1-Math.abs(y-3.63)/3);
      const blue=z<-7?Math.max(0,1-Math.abs(x)*.13)*Math.max(0,1-Math.abs(y-2.7)*.21):0;
      const wallEdge=material===wall?.65+.56*Math.sin(y*.382):1;
      const direct=metal?.85+Math.max(0,-nx*.52+ny*.25+nz*.31)*.8:1;
      const base=occ*wallEdge*direct;
      const reading=(1-Math.min(1,Math.abs(Math.abs(x)-12.31)/1.9))*
        Math.max(0,1-Math.min(Math.abs(z+1),Math.abs(z-5))*.336)*
        Math.max(0,1-Math.abs(y-4.87)*.233);
      const fire=.7*lamp+1.2*sun+2.25*reading;
      const sky=Math.max(0,ny*.68+.77-Math.abs(x)*.025);
      const dark=Math.min(1,Math.max(0,(x-1)*.24))*.44;
      shades[i*3]=base*(.35-dark*.38+fire+blue*.12+sky*.08);
      shades[i*3+1]=base*(.48-dark*.24+fire*.65+blue*.39+sky*.14);
      shades[i*3+2]=base*(.82+fire*.21+blue*.91+sky*.3);
    }
    geometry.setAttribute('color',new T.BufferAttribute(shades,3));
    material.vertexColors=true;
  }
  // Light is baked while everything is still in its first place, so the new
  // bays inherit the wash of the windows and lamps they were cut from.
  const hung=[],originals=[...groups];
  for(const [material,items] of originals){
    for(const g of items)soften(g,material);
    const picture=material.map&&(extra.includes(material.map));
    const long=items.flatMap(g=>extendItem(g,{wrap:material===wall}));
    if(picture&&more.length){
      // A picture is unique. Its copies become new frames with their own art.
      const own=long.filter(g=>!g.userData.bay);
      for(const g of long.filter(g=>g.userData.bay)){const m=plain(0xffffff,more[hung.length%more.length]);m.fog=false;hung.push(m);groups.set(m,[g])}
      groups.set(material,own);
    }else groups.set(material,long);
  }
  extendColliders(colliders);
  for(const [material,items] of groups){
    const geometry=mergeGeometries(items,false);
    if(!geometry)throw Error('Unmatched stonework attributes');
    // The hands of both clocks use the same material but no baked colour.
    if(material===gold||material===gilt){
      for(const clock of clocks)for(const hand of clock.children)if(hand.material===material)hand.material=material.clone()
    }
    const mesh=new T.Mesh(geometry,material);
    scene.add(mesh);
    items.length=0;
  }
  groups.clear();
  const leaves=scene.children.find(m=>m.material===gardenShade);
  const skyLight=scene.children.find(m=>m.material===gardenLight);
  scene.background=new T.Color(0x302529);
  scene.fog=new T.FogExp2(0x433d56,.014);
  scene.add(new T.HemisphereLight(0xffefd8,0x9398b6,1.19));
  const sun=new T.DirectionalLight(0xffe6b9,1.91);sun.position.set(-9,6.6,2.2);scene.add(sun);
  const side=new T.DirectionalLight(0xa6cfff,.92);side.position.set(5,3,-6);scene.add(side);
  function bulb(x,y,z,color,intensity,distance){
    const p=new T.PointLight(color,intensity,distance,1.83);p.position.set(x,y,z);scene.add(p);return p;
  }
  const lamp=bulb(0,5.72,-8.1,0xffd591,38,11);
  const reflection=bulb(0,2,-10.65,0x82beff,6,6);
  bulb(-4.55,4.23,2.86,0xffbf78,12,12);bulb(4.59,4.33,7.752,0xffad5b,13,12);
  bulb(-4.2,4.6,20,0xffbf78,20,17);bulb(4.2,4.8,31.5,0xffb566,22,18);

  // Tapered bands of afternoon light, with low-density airborne pigment.
  const dusty=texture(128,256,(g,w,h)=>{
    const a=g.createLinearGradient(0,0,w,0);
    for(const [pos,t] of [[0,0],[.12,.2],[.153,.64],[.36,.74],[.37,.11],[.405,.73],[.72,.8],[.74,.35],[.78,.53],[1,0]])a.addColorStop(pos,'rgba(255,255,255,'+t+')');
    g.fillStyle=a;g.fillRect(0,0,w,h);
    g.globalCompositeOperation='destination-in';const b=g.createLinearGradient(0,0,0,h);
    b.addColorStop(0,'#ffffff00');b.addColorStop(.26,'#ffffffed');b.addColorStop(.75,'#ffffff9c');b.addColorStop(1,'#ffffff00');
    g.fillStyle=b;g.fillRect(0,0,w,h);
  });
  const beams=new T.MeshBasicMaterial({map:dusty,color:0xffdda2,depthWrite:false,transparent:true,opacity:.121,side:T.DoubleSide,blending:T.AdditiveBlending});
  beams.forceSinglePass=true;
  for(const z of [-7,11,23,35]){
    for(const dy of [-.61,.91]){
      const shaft=new T.Mesh(new T.PlaneGeometry(2.29,15.92),beams);
      shaft.position.set(-5.726,2.993+dy,z-2.12+dy*.61);shaft.rotation.order='YXZ';shaft.rotation.y=.239;shaft.rotation.z=1.176;scene.add(shaft);
    }
  }
  const slant=beams.clone();slant.forceSinglePass=true;slant.color.setHex(0xffbc64);
  for(const [w,x,y,z] of [[1.87,-3.6,2.4,3.98],[.87,-4.6,3.96,3.04],[.63,-3.68,1.48,3.24]]){
    const shaft=new T.Mesh(new T.PlaneGeometry(w,15.78),slant);
    shaft.rotation.order='YXZ';shaft.rotation.y=.35;shaft.rotation.z=.971;
    shaft.position.set(x,y,z);scene.add(shaft);
  }
  // Distant pools of light lifted off the stone in the side aisle.
  const smoke=gardenLight.clone();smoke.forceSinglePass=true;
  smoke.color.setHex(0xffc36e);smoke.opacity=.46;
  for(const [x,y,z,scale] of [[-8.37,3.45,-6.57,9],[-6.32,2.5,2.72,6.32],[-3.83,.366,3.38,4.87]]){
    const flare=new T.Mesh(new T.PlaneGeometry(scale,scale*.79),smoke);flare.position.set(x,y,z);scene.add(flare);
  }
  const grain=new T.BufferGeometry(),dots=new Float32Array(2300*3);
  for(let j=0;j<dots.length;j+=3){dots[j]=rnd()*21-10.5;dots[j+1]=rnd()*8+.55;dots[j+2]=rnd()*(23+LENGTH)-9.5}
  grain.setAttribute('position',new T.BufferAttribute(dots,3));
  const particles=new T.Points(grain,new T.PointsMaterial({map:spot,color:0xffddab,size:.046,transparent:true,depthWrite:false,opacity:.54,blending:T.AdditiveBlending}));
  scene.add(particles);
  // The ink from the picture has stained a handful of folded paper moths.
  // One rests on the runner before joining the two above the compass.
  const folded=new T.BufferGeometry();
  folded.setAttribute('position',new T.Float32BufferAttribute([0,0,.057,.127,.011,.123,.143,.019,.054,.107,.002,-.006,.095,.013,-.092,.06,.015,-.112,0,0,-.038,.052,.026,.014],3));
  folded.setIndex([0,1,7,1,2,7,2,3,7,3,4,7,4,5,7,5,6,7,6,0,7]);
  folded.setAttribute('color',new T.Float32BufferAttribute([.23,.17,.12,1,.85,.67,.95,.94,1,.44,.33,.31,1,.97,.96,.6,.51,.5,.22,.21,.23,1,.99,.96],3));
  // Paper wings printed with veins, tiny ink spots and gilt eyelets.
  const vellum=texture(196,256,(g,w,h)=>{
    const a=g.createLinearGradient(0,0,w,h);
    for(const [k,c] of [[0,'#492634'],[.11,'#e1a557'],[.4,'#fffff8'],[.64,'#ffd582'],[1,'#563450']])a.addColorStop(k,c);
    g.fillStyle=a;g.fillRect(0,0,w,h);
    for(let j=0;j<11;j++){
      g.lineWidth=j%3===0?2.45:1.04;g.strokeStyle='#321e37b9';g.beginPath();g.moveTo(-5,135);
      g.quadraticCurveTo(95,40+j*17,246*Math.sin(.53+j*.18),-45+j*34);g.stroke();
    }
    for(const [x,y,r] of [[123,66,21],[114,192,15],[152,128,8]]){
      for(const [c,f] of [['#411939',1.22],['#fff6e2',1],['#95463e',.75],['#1a1328',.47]]){
        g.fillStyle=c;g.beginPath();g.arc(x,y,r*f,0,TAU);g.fill()
      }
    }
  });
  const thorax=new T.SphereGeometry(1,6,5);
  const feelers=new T.CylinderGeometry(.001,.002,.086,4);
  const mothBody=plain(0x632431);
  const bodies=[];
  bodies.push(thorax.clone().scale(.013,.014,.078));
  bodies.push(thorax.clone().scale(.014,.017,.018).translate(0,.002,.071));
  for(const s of [-1,1]){
    bodies.push(feelers.clone().rotateX(1.09).rotateY(.33*s).translate(.014*s,.017,.114));
  }
  const carapace=mergeGeometries(bodies,false);
  const span=folded.attributes.position,print=[];
  for(let i=0;i<span.count;i++)print.push(span.getX(i)/.144,.5+span.getZ(i)/.256);
  folded.setAttribute('uv',new T.Float32BufferAttribute(print,2));
  const moths=[];
  for(let i=0;i<3;i++){
    const pivot=new T.Group();scene.add(pivot);
    const mat=new T.MeshBasicMaterial({vertexColors:true,map:vellum,side:T.DoubleSide,color:[0xffdb73,0x82c8fa,0xfbe9c1][i]});
    for(const side of [-1,1]){
      const wing=new T.Mesh(folded,mat);wing.scale.x=side;pivot.add(wing)
    }
    pivot.add(new T.Mesh(carapace,mothBody));
    pivot.scale.setScalar([1.17,.82,.91][i]);
    const contact=new T.Mesh(new T.PlaneGeometry(.76,.38),shade.clone());
    contact.rotation.x=-PI*.5;scene.add(contact);moths.push({pivot,contact})
  }
  // What a real graphics card may do with all this.
  scene.userData.grand=()=>{
    const shown=scene.children.filter(m=>m.isMesh&&m.material.isMeshBasicMaterial&&(m.material.map===painting||extra.includes(m.material.map)||more.includes(m.material.map)));
    return refine(scene,{gold,gilt,brass,pale,shell,col,ceramic,indigo,oak,black,inner,deep,velvet,seat,wall,leaves:garden.material},shown.map(m=>m.material.map===painting?[m.material,2.7,5]:[m.material,2.58,3.68]));
  };
  let count=0;
  const lamps=[-10,-4,2,8,14,20,26,32,38].flatMap(z=>[[-4.7,z],[4.7,z]]);
  return {
    colliders,surface,lamps,
    change(n){
      count=n;
      clocks[0].rotation.z=-n*.933;
      clocks[1].rotation.z=n*.933+2.36;
      window.color.setHex([0xffeed9,0xcce6ff,0xffeacd,0xf6d8d1][n%4]);
      glass.color.setHex([0xbcc4d5,0xe6d6c1,0x8cadc9,0xc8abba][n%4]);
      if(extra.length>=2){
        for(const child of scene.children){
          if(!child.isMesh || !child.material?.map)continue;
          if(!child.userData.galleryArt && extra.includes(child.material.map))child.userData.galleryArt=1+extra.indexOf(child.material.map);
          if(child.userData.galleryArt)child.material.map=extra[(child.userData.galleryArt-1+n)%extra.length];
        }
      }
    },
    tick(t,near=0,cam){
      polish(cam);
      {const n=Math.floor(t),f=t-n;for(const q of seconds)q.rotation.z=-(n+1-Math.exp(-f*26)*Math.cos(f*70))*TAU/60}
      for(let j=0;j<drifting.length;j++){
        const leaf=drifting[j],u=(t*.096+j*.143)%1;
        const height=Math.sin(u*PI),phase=5*u*PI+j*1.193;
        leaf.position.set(-2.87+2.56*u+.32*Math.sin(phase)*height,
          .077+1.33*(1-u)+.28*height*Math.cos(phase*.94),
          6.63-5.01*u+.27*Math.sin(phase*1.31));
        leaf.rotation.set(u*13.4+j,u*24,phase*.83);
        const reach=Math.min(1,height*4);
        leaf.scale.set(.044*reach,.127*reach,.102*reach);
      }
      for(const [i,{pivot,contact}] of moths.entries()){
        const u=t*(.43+.08*i)+i*2.35,v=.5-.5*Math.cos(u),flight=i===0?Math.min(1,Math.max(0,1.54*v-.217)):1;
        const y=i===0?.043+flight*(1.16+.47*Math.sin(u*2.38)):.88+.43*i+.59*Math.sin(2*u);
        const x=i===0?-1.018+flight*(.32+Math.cos(u*2)*.84):(i===1?1.38:-.89)+1.08*Math.sin(u);
        const z=i===0?5.93-5.1*flight:(i===1?-2.11:-6.61)+1.11*Math.cos(1.7*u);
        pivot.position.set(x,y+.063*flight*Math.sin(t*7+i),z);
        pivot.rotation.set(.16*Math.sin(u*3)*flight,1.36*Math.sin(u+.8)+u,.22*Math.sin(3*u)*flight);
        const opening=.31+.23*flight+(.18+.64*flight)*Math.sin(21*t+.79*Math.sin(u*7)+i);
        pivot.children[0].rotation.z=-opening;pivot.children[1].rotation.z=opening;
        contact.position.set(x+.29*y,.018,z-.09*y);contact.material.opacity=.83/(1+3*y);
      }
      particles.position.set(.32*Math.sin(.165*t),.236*Math.sin(.5*t),.483*Math.sin(.109*t));
      // One soft-edged bough grazes the panes as a cloud moves past.
      const cloud=.5+.3*Math.sin(t*.331)+.2*Math.sin(t*.72+1.6);
      leaves.position.z=.044*Math.sin(t*.713)+.023*Math.sin(t*1.781);
      leaves.position.y=.059*Math.sin(t*.519)+.036*Math.sin(t*1.017);
      skyLight.position.y=.12*Math.sin(t*.282);
      gardenLight.opacity=.29+cloud*.16;
      gardenShade.opacity=.52-cloud*.25;
      sun.intensity=1.69+.38*cloud;
      halo.opacity=.29+.026*Math.sin(t*1.89)+.011*Math.sin(t*8.15);
      reflection.intensity=5+near*(17+3*Math.sin(t*2.7));
      lamp.intensity=38+Math.sin(t*1.68)*.59;
      beams.opacity=(.054+.037*cloud+.006*(count%2))*(1-near*.66);
      slant.opacity=.059+.042*cloud;
      smoke.opacity=.215+.085*cloud;
    }
  };
}
