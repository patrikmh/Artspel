import {studyHouse} from './verriere.js';
import {paintVisitor,keepsakes} from './etude.js';
import * as T from 'three';
import {oilGround,veranda,rosebud,blueChina,tableDetails,bridgeStudy,blade,posy} from './atelier.js';
import {bend,breeze} from './breeze.js';
import {Paint,glaze,sampler,groundCanvas,tint,mul} from './pigment.js';

const {sin,cos,PI}=Math,turn=2*PI;
const bays=[-9.24,-6.16,-3.08,0,3.08,6.16,9.24,12.32,15.4];
const doors=[-9.24,0,9.24];

// The sun and the shadow of the trellis belong to the plaster. Painting
// them together keeps the many planes of glass, shutters and vines legible.
function enduit(){
  const [rand,pick]=sampler(741);
  return groundCanvas(512,ctx=>{
    ctx.canvas.width=2048;
    ctx.setTransform(2048/34,0,0,-512/7,1024,512);
    function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x-w/2,y,w,h)}
    function touch(x,y,dx,dy,w,c,a){
      ctx.strokeStyle=c;ctx.globalAlpha=a;ctx.lineWidth=w;ctx.beginPath();
      ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);ctx.stroke();ctx.globalAlpha=1;
    }
    const pink=['#ffd3a6','#f5a296','#f59c87','#fee4bd','#e19794','#ad87b4','#edab98','#ffd9ad'];
    rect(0,-.02,35,7.1,'#edab97');
    rect(0,0,35,1.22,'#ac828a');
    rect(0,3.36,35,.91,'#b67e86');
    rect(0,6.61,35,.48,'#bd8a92');
    rect(-14.1,0,5.8,7,'#e1a58f');
    ctx.lineCap='round';
    for(let i=0;i<7400;i++){
      const x=rand(-17.2,17),y=rand(-.15,7);
      touch(x,y,rand(-.17,.09),rand(.03,.43),rand(.018,.15),pick(pink),rand(.14,.55));
    }
    for(const x of bays){
      rect(x-1.54,.8,.19,6.2,'#f4cbad');rect(x-1.43,.8,.036,6.2,'#d49785');
      for(const top of [false,true]){
        const door=!top&&doors.includes(x),y=door?.86:top?4.6:1.47;
        const w=door?1.58:1.25,h=(top?6.48:3.52)-y;
        rect(x+.08,y-.17,w+.39,h+.27,'#bb887f');
        rect(x,y-.092,w+.3,h+.26,top?'#ffdab5':'#eab89e');
        rect(x,y-.03,w+.1,h+.08,'#7f6673');
        rect(x,y,w,h,'#27424b');
        const cols=2,rows=door?4:3;
        const sun=(top||door)&&rand(0,1)<.45;
        const glass=sun?['#8487ab','#c7bcb4','#96afb4','#c9bab7']:['#36405e','#415976','#404c65','#426475'];
        for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
          const a=x-w/2+w/cols*i,b=y+h/rows*j;
          rect(a+w/4,b+.04,w/cols-.063,h/rows-.06,pick(glass));
          for(let k=0;k<34;k++){
            touch(a+rand(.04,w/2-.06),b+rand(.06,h/rows-.06),
              rand(-.04,.04),rand(-.085,.18),rand(.014,.075),
              pick(['#272857','#738e86','#82699f','#ffe4c3','#8ac0d3']),rand(.07,.38));
          }
        }
        // Soft, uneven folds of linen seen through the garden reflections.
        if(sun||x===0)for(const d of [-1,1])for(let i=0;i<21;i++){
          const inset=rand(.05,.46),c=pick(['#ffe4bc','#c4c6cf','#fcf0d7','#777e9b']);
          ctx.beginPath();
          for(let j=0;j<=16;j++){
            const t=j/16;
            ctx.lineTo(x+d*(w*.5-inset*(1-.59*sin(t*PI))),y+h*t);
          }
          ctx.lineWidth=rand(.012,.065);ctx.globalAlpha=rand(.36,.79);
          ctx.strokeStyle=c;ctx.stroke();ctx.globalAlpha=1;
        }
        for(const a of [-1,1]){
          rect(x+a*w*.5,y,.074,h,'#397b65');
          rect(x+a*.029,y,.045,h,'#37695a');
          // Darker underpainting beneath the green shutters.
          rect(x+a*(w*.5+.35)+.052,y-.075,.676,h+.084,'#ac777c');
        }
        for(let j=0;j<=rows;j++){
          rect(x,y+j*h/rows-.023,w,.045,'#285451');
          rect(x,y+j*h/rows+.009,w,.014,'#7ca588');
        }
      }
    }
    // Converted hayloft, tall atelier windows reflecting blue-green leaves.
    for(const x of [-15.36,-12.86]){
      rect(x,.85,2.38,5.86,'#ffc399');rect(x,.93,2.22,5.64,'#274153');
      for(let i=-1;i<=1;i++)for(let j=0;j<8;j++){
        const a=x+i*.7,b=1+j*.684;
        rect(a,b,.65,.64,pick(['#657897','#7b8fad','#758b91','#536b7d']));
        for(let l=0;l<25;l++)touch(a+rand(-.27,.28),b+rand(.05,.53),-.06,.16,.075,
          pick(['#9acdc5','#f5c5a6','#46506b','#484e84']),rand(.13,.5));
      }
    }
    // Fragmented blue-violet silhouettes of the creeper on the warm façade.
    const blues=['#65527c','#56497a','#90648b','#835881','#807da1','#534975'];
    for(let i=0;i<3800;i++){
      const x=rand(-17,17);
      const y=rand(0,1)<.45?3.55+.28*cos(x*2.15)+rand(-.4,.48):rand(.7,6.9);
      if(Math.abs(x%3.08)<.88&&y>4.6)continue;
      if(sin(x*1.67-y)*.4+sin(y*4+x)*.34+cos(x*5+.82*y)*.28<.15&&y>1.5&&Math.abs(y-3.7)>.45)continue;
      touch(x,y,rand(.06,.27),rand(-.26,.03),rand(.02,.16),pick(blues),rand(.08,.38));
    }
  });
}

export function makeMaison(scene,{height,colliders,leafy}){
  const [r,pick]=sampler(37417);
  const house=new T.Group();
  house.name='La maison rose';
  house.position.set(0,height(0,-70),-70);
  scene.add(house);
  const p=new Paint(),leaves=new Paint(),shadows=new Paint(),roses=new Paint(),distant=new Paint();
  const paint=oilGround();
  const cream=0xffdcb3,peach=0xe6a28d,straw=0xe4c598,green=0x427e65,
    verdigris=0x669570,pine=0x265559,night=0x283952,lead=0x67778c;
  // All positions are relative to the foot of the wall. Box coordinates
  // are the lower edge of the face looking down the Grande Allée.
  function box(x,y,z,w,h,d,c){
    const a=x-w/2,b=x+w/2,t=y+h,f=z-d;
    const dark=tint(c,night,.38),rim=tint(c,cream,.19);
    p.quad([a,y,z],[b,y,z],[b,t,z],[a,t,z],mul(c,.8),c);
    p.quad([b,y,z],[b,y,f],[b,t,f],[b,t,z],mul(dark,.58),dark);
    p.quad([a,y,f],[a,y,z],[a,t,z],[a,t,f],c,rim);
    p.quad([a,t,z],[b,t,z],[b,t,f],[a,t,f],rim);
    p.quad([a,y,f],[a,y,z],[b,y,z],[b,y,f],mul(dark,.57));
    p.quad([b,y,f],[a,y,f],[a,t,f],[b,t,f],mul(dark,.72),dark);
  }
  function shade(x,z,w,d,y=.029){
    const pts=i=>[x+cos(i*turn/11)*w,y,z+sin(i*turn/11)*d];
    for(let i=0;i<11;i++)shadows.tri(pts(i),pts(i+1),[x,y,z],0x68688f,0x263953);
  }
  colliders.push({x:0,z:-74.61,w:34,d:12.9});
  box(0,-.11,-.025,34,7.11,10.92,0xba8588);
  const plaster=new T.Mesh(new T.PlaneGeometry(34,7,176,37),new T.MeshBasicMaterial({map:enduit(),fog:false}));
  plaster.position.y=3.5;plaster.name='Enduit rose, lin et ombres de vigne';house.add(plaster);
  box(0,.67,.085,34,.24,.14,straw);
  box(0,3.94,.098,34,.167,.18,cream);
  box(0,4.14,.056,34,.052,.11,straw);
  box(0,6.79,.135,34,.21,.23,cream);
  // Slate, pale zinc, and the little circular vent facing the axis of the garden.
  for(const d of [-1,1]){
    const x=d*17.001;
    p.tri([x,6.98,.02],[x,6.98,-10.98],[x,10.58,-5.48],peach,0xc5827e);
    p.pole([x,0,.19],[x,7,.19],.06,lead);
    for(const z of [-2.7,-8.25])for(const y of [1.4,4.61]){
      box(x,y,z+1.25,.04,1.98,2.5,green);
      box(x+d*.032,y+.03,z+.6,.04,1.92,1.2,night);
      box(x+d*.064,y,z+.03,.04,1.98,.06,verdigris);
      for(const l of [.65,1.29])box(x+d*.067,y+l,z+.61,.04,.055,1.22,green);
    }
    const back=d===-1,eave=back?-11.33:.37;
    const a=[-17.24,6.99,eave],b=[17.24,6.99,eave];
    p.quad(a,b,[17.24,10.72,-5.48],[-17.24,10.72,-5.48],back?night:0x434d67,lead);
    p.pole(a,b,.108,lead,.108,7);
    if(!back)for(let i=0;i<1450;i++){
      const t=r(0,.97),x=r(-17.1,16.9);
      p.dash([x,7+t*3.73,.39-5.85*t],[x+r(.09,.47),7.012+t*3.73,.39-5.85*t],
        r(.01,.033),pick([0x51637e,0x545172,0x6a728b,0x8097aa,0x343959]),.01);
    }
  }
  box(0,10.66,-5.34,34.49,.14,.28,lead);
  for(const x of [-15.8,-7.75,6.09,15.89]){
    const y=r(11.02,11.67);
    box(x,8.52,-3.56,1.15,y-8.52,.98,0xb78270);
    for(const h of [y-.43,y-.17,y])box(x,h,-3.45,1.31,.10,1.15,h===y?cream:peach);
    for(const a of [-.26,.26])p.pole([x+a,y,-4.13],[x+a,y+.54,-4.13],.175,0xa26b58,.155,8);
  }
  for(const x of [-12.2,-4.62,4.62,11.19]){
    const A=(dx,t,d)=>[x+dx,7+3.73*t+d,.4-5.85*t];
    p.quad(A(-.64,.20,.1),A(.64,.20,.1),A(.64,.46,.1),A(-.64,.46,.1),lead,0x97a8af);
    for(const dx of [-.54,.02])p.quad(A(dx,.224,.12),A(dx+.5,.224,.12),A(dx+.5,.44,.12),A(dx,.44,.12),night,0x765d84);
  }
  const point=[0,8.81,.406];
  p.tri([-2.17,6.88,.406],[2.17,6.88,.406],point,0xf2bb9d,cream);
  for(const d of [-1,1]){
    p.quad([d*2.36,6.88,.48],[0,8.9,.48],[0,8.9,-2.73],[d*2.36,6.88,-2.73],lead,night);
    p.pole([d*2.3,6.9,.47],[0,8.88,.47],.113,cream,.113,6);
    p.pole([d*2.32,7.03,.47],[0,9,.47],.046,lead,.046,6);
  }
  p.pole([0,8.8,.34],[0,9.48,.34],.072,green,.025,6);
  p.oval(0,9.32,.34,.083,.086,.083,straw);
  p.oval(0,7.61,.425,.416,.416,.068,cream,16);
  p.oval(0,7.61,.487,.299,.299,.056,night,16);
  box(0,7.31,.55,.045,.58,.02,green);box(0,7.586,.55,.58,.045,.02,green);
  // Vary the width of the shadows by throwing each shutter open at a
  // slightly different angle. Each louvre carries its own stroke of light.
  for(const x of bays)for(const upper of [false,true]){
    const door=!upper&&doors.includes(x),y=door?.86:upper?4.6:1.47;
    const w=door?1.58:1.25,h=(upper?6.48:3.52)-y;
    box(x,y+h+.044,.143,w+.28,.093,.19,upper?cream:straw);
    if(!door)box(x,y-.092,.167,w+.31,.091,.2,upper?cream:straw);
    box(x,y,.046,.069,h,.064,green);
    for(const d of [-1,1]){
      const f=pick([green,green,0x56996c,0x398264,0x42886b,0x40866f]);
      const open=r(0,.39)+(x===6.16&&upper&&d===-1?1.85:0);
      function v(u,t,offset=0){
        return [x+d*(w/2+.05+u*cos(open)-offset*sin(open)),y+t,.065+u*sin(open)+offset*cos(open)];
      }
      const lap=(u,t,b,a,c,o=0)=>p.quad(v(u,t,o),v(b,t,o),v(b,a,o),v(u,a,o),c);
      const width=door?.60:.625;
      lap(0,0,width,h,mul(f,.78));
      lap(0,0,.065,h,f,.028);lap(width-.056,0,width,h,f,.028);
      lap(.008,0,.019,h,tint(f,straw,.17),.03);
      lap(width-.062,0,width-.05,h,tint(f,pine,.46),.029);
      for(const row of [0,h*.47,h-.073])lap(0,row,width,row+.075,f,.013);
      const n=Math.floor(h/.085);
      for(let j=1;j<n;j++){
        const a=h*j/n;
        p.quad(v(.054,a),v(width-.05,a),v(width-.05,a+.051,.024),v(.054,a+.051,.024),f,
          tint(f,0xc0d793,r(.07,.26)));
      }
      for(const t of [.18,h-.2])lap(0,t,.17,t+.04,pine,.035);
      if(door){
        box(x+d*.396,.87,.073,.758,.70,.079,green);
        box(x+d*.396,1,.088,.565,.45,.053,pine);
        box(x+d*.396,1.025,.103,.525,.404,.048,green);
        p.oval(x+d*.113,1.87,.095,.044,.055,.064,0xffcf73);
      }
    }
  }
  for(const x of [-15.36,-12.86]){
    box(x,3.54,.1,2.38,.13,.14,green);box(x,.81,.21,2.42,.15,.23,cream);
    for(const d of [-1,1]){
      box(x+d*1.1,.94,.096,.095,5.63,.13,green);
      box(x+d*.35,.96,.073,.061,5.61,.12,green);
    }
    for(let i=1;i<8;i++)box(x,.96+.684*i,.063,2.24,.058,.094,green);
  }

  const reflections=veranda(house,bays,doors,box,p);
  box(.01,-.1,1.713,33.94,.901,1.8,0xb7a090);
  box(0,.792,1.8,34,.103,1.93,0xd3c2a8);
  shade(0,1.74,17.2,1.61);
  for(const x of doors){
    colliders.push({x,z:-67.61,w:2.37,d:1.4});
    for(let j=0;j<6;j++){
      const y=j*.149,z=3.12-.22*j;
      box(x,y-.01,z,2.31,.154,1.51-.22*j,pine);
      box(x,y+.119,z+.032,2.38,.03,.28,verdigris);
    }
    shade(x+.32,2.74,1.87,.7);
    for(const d of [-1,1]){
      const a=x+d*1.195;
      box(a,-.08,3.08,.13,.99,.13,green);
      box(a,.91,3.11,.19,.075,.19,verdigris);
      p.pole([a,.95,3.04],[a,1.872,1.64],.061,green,.061,6);
      p.pole([a,.23,3.04],[a,1.14,1.64],.048,green,.048,6);
      for(let j=1;j<5;j++)box(a,.23+j*.18,3.066-j*.28,.048,.73,.05,green);
    }
  }
  for(const [a,b,n] of [[-16.89,-10.435,3],[-8.045,-1.195,4],[1.195,8.045,4],[10.435,16.89,4]]){
    const step=(b-a)/n;
    for(const y of [1.01,1.745,1.846])box((a+b)/2,y,1.708,b-a,.08,.134,y>1.8?verdigris:green);
    for(let j=0;j<=n;j++){
      const x=a+step*j;
      box(x,.88,1.707,.119,1.05,.133,green);
      box(x,1.9,1.739,.19,.075,.19,verdigris);
      box(x,1.973,1.727,.16,.026,.162,tint(green,straw,.27));
      box(x,1.858,1.719,.15,.046,.16,pine);
      p.oval(x,1.8,1.709,.016,.018,.012,0xbb9254,5);
      if(j<n){
        p.pole([x,1.09,1.66],[x+step,1.76,1.66],.05,green,.05,4);
        p.pole([x,1.76,1.6],[x+step,1.09,1.6],.05,green,.05,4);
      }
      if(!(j%2)){
        p.pole([x,1.93,1.656],[x,4.11,1.656],.039,pine,.039,6);
        p.pole([x,4.11,1.656],[x,4.11,0],.041,green,.041,5);
        p.pole([x,3.26,1.656],[x,4.1,.85],.027,green,.027,4);
        p.pole([x,.06,1.86],[x+.25,2.23,1.68],.062,0x7d6146,.044,4);
        p.pole([x+.25,2.23,1.68],[x-.03,4.18,1.66],.044,0x8e704e,.022,4);
      }
    }
  }
  // Short strokes along the grain of the sun-worn railings.
  const [grain,paintChip]=sampler(751);
  for(let i=0;i<370;i++){
    const x=grain(-16.75,16.54);
    if(doors.some(a=>Math.abs(x-a)<1.32))continue;
    const y=paintChip([1.028,1.769,1.868])+grain(-.01,.018);
    p.dash([x,y,1.713],[x+grain(.03,.24),y+grain(-.008,.012),1.713],grain(.005,.017),
      paintChip([0x48576c,0x366757,0x83a169,0x52847a,0x799872]),.004,verdigris);
  }
  for(const z of [.32,.99,1.65])box(0,4.07,z,33.88,.059,.068,pine);
  for(const x of [-1.195,1.195]){
    // Old hexagonal lanterns under the pergola.
    p.pole([x,3.28,1.63],[x,3.28,1.99],.018,pine,.018,6);
    p.pole([x,3,1.96],[x,3.32,1.96],.091,0xffedb5,.137,6);
    p.pole([x,3.31,1.96],[x,3.435,1.96],.172,pine,.03,6);
    p.pole([x,2.89,1.96],[x,3.01,1.96],.02,pine,.117,6);
    for(const a of [-.9,.9,2.3,-2.3])
      p.pole([x+.09*sin(a),3,1.96+.09*cos(a)],[x+.137*sin(a),3.31,1.96+.137*cos(a)],.011,night,.011,4);
  }
  // Fragmentary reflected light under the trellis and across the steps.
  for(let j=0;j<990;j++){
    const x=r(-16.9,16.8),z=r(1.82,3.87);
    const stair=doors.some(a=>Math.abs(x-a)<1.02);
    const y=stair&&z<3.115?.149*(1+Math.min(5,Math.floor((3.115-z)/.22))):.02;
    shadows.dash([x,y+.008,z],[x+r(.039,.28),y+.008,z-r(.024,.135)],r(.013,.066),
      pick([0x50497c,0x585278,0x775c87,0x9186a0,0xb28b94]),.03,0x636893,[0,1,0]);
  }
  // Three planes of foliage: dark woody stems, the Virginia creeper and
  // a few sun-struck clusters of climbing roses catching the same light.
  const ivy=[0x224b49,0x325245,0x384964,0x475834,0x4c6e49,0x3e6042];
  const jade=[0x537e48,0x609848,0x7d9839,0x718d38,0x6e993d,0x799656];
  const lemon=[0x90ac41,0xaaba41,0xc0c866,0xdaca5e,0x9eb568,0x86b268];
  const rose=[0xa72553,0xe8395c,0xfb8685,0xffd5a5];
  const carmine=[0x9b1647,0xde2641,0xfd5946,0xffb55c];
  const violet=[0x563770,0x9a5ba0,0xffa6be,0xffd9e1];
  const cascades=[];
  function floret(x,y,z,d,colors){
    rosebud(roses,x,y,z,d,colors);
    for(let i=0;i<3;i++){
      const a=i*2.39;
      distant.dash([x,y,z],[x+d*cos(a),y+d*sin(a),z+.025],d*.61,colors[0],d*.46,colors[i+1]);
    }
  }
  function spray(x,y,z,w,h,d,n,lit){
    leaves.oval(x,y,z,.83*w,.77*h,.79*d,pick(ivy),5);
    for(let i=0;i<n;i++){
      const a=r(0,turn),e=r(-1,1),b=Math.sqrt(1-e*e);
      const u=x+w*cos(a)*b,v=y+h*e,f=z+d*(.18+Math.abs(sin(a))*b);
      const l=r(.077,.25),m=r(-.87,.96)*l;
      const light=e+.42*sin(a)+r(-.6,.6)+lit;
      const c=pick(light<-.3?ivy:light<.64?jade:lemon);
      const edge=[u+m,v-.85*l,f+r(-.06,.1)];
      if(lit===0||Math.abs(x)<4&&i%3===0)blade(leaves,[u,v,f],edge,l*.34,c);
      else leaves.dash([u,v,f],edge,l*.34,c,l*.095,mul(c,.66));
      if(i%4===0)leaves.dash([u,v,f+.014],[u+m*.8,v-.61*l,f+.072],l*.17,tint(c,cream,.32),l*.03,c);
    }
  }
  for(let i=0;i<64;i++){
    const x=-16.95+.54*i;
    const a=sin(x*1.14)+.49*cos(x*2.9),y=4.18+.15*a+r(-.14,.12);
    const depth=r(.36,.79),z=r(1.07,1.66);
    // Allow glimpses through the vine, especially over the door.
    if(a<-.66&&r(0,1)<.47)continue;
    spray(x,y,z,r(.49,.85),r(.3,.52),depth,41,.11);
    if(i%3===0)surround(x,y+.12,z+depth);
    if(i%2===0)vine(x,y-.05,z+depth*.9,r(.24,1.05));
    if(i%4===2||Math.abs(x)>14)spray(x,y+.39,z-.51,.74,r(.39,.89),.55,35,-.19);
  }
  function surround(x,y,z,colors=rose){
    for(let i=0;i<5;i++)floret(x+r(-.23,.23),y+r(-.16,.19),z+r(0,.15),r(.073,.17),colors);
  }
  function vine(x,y,z,len){
    const t=r(0,turn),dx=r(-.31,.31);
    const pt=a=>[x+dx*a+.053*sin(t+a*7),y-len*a,z-.11*a];
    const first=leaves.v.length/3;
    for(let j=0;j<9;j++){
      const [u,v,f]=pt(j/9);
      leaves.dash([u,v,f],pt((j+1)/9),.012,0x5d6034,.009);
      const tip=[u+(j%2?1:-1)*r(.081,.185),v-r(.03,.134),f+r(.02,.13)];
      const dark=pick(ivy),width=r(.028,.071);
      blade(leaves,[u,v,f],tip,width,tint(dark,pick(j%3?jade:lemon),.84));
    }
    cascades.push({first,end:leaves.v.length/3,y,len});
  }
  for(const x of [-16.8,-12.56,-10.51,-7.12,-4.58,-1.23,1.3,4.62,8.15,10.51,13.71,16.76]){
    const a=r(0,turn),n=Math.abs(x)<2?3:6;
    for(let j=0;j<n;j++){
      const u=x+.19*sin(a+j),v=4.02-j*.68;
      if(j===1&&n===3)continue;
      spray(u,v,1.87,r(.24,.56),r(.39,.57),.39,29,-.23);
      if(j%3===2)surround(u,v,2.24,pick([carmine,rose,rose]));
    }
    if(n===6)vine(x,r(2.04,3.54),2.26,r(.75,1.76));
  }
  for(const x of [-16.72,-11.08,-7.6,4.61,13.86,16.8]){
    const count=Math.floor(r(3,8));
    for(let j=0;j<count;j++){
      spray(x+.18*sin(j*1.71),4+j*.48,.18,r(.25,.68),.49,.33,26,-.37);
    }
  }
  // Blue-and-white faience. The painterly cobalt marks wrap around the
  // curved body, with solid rings so the silhouettes read from the avenue.
  function pot(x,z,scale,china,colors){
    const c=china?0xdedacc:0xb56756,ink=china?0x324d87:0x9d494b;
    const profile=china?[[0,.26],[.07,.27],[.26,.39],[.57,.428],[.73,.34],[.79,.396],[.86,.406]]
      :[[0,.24],[.61,.39],[.61,.43],[.75,.43]];
    for(let i=0;i<profile.length-1;i++){
      const [v,u]=profile[i],[h,w]=profile[i+1];
      p.pole([x,v*scale,z],[x,h*scale,z],u*scale,
        i===0&&china||i===profile.length-2?ink:c,w*scale,12);
    }
    if(china){
      for(const [h,w] of [[.243,.392],[.56,.438],[.596,.426]]){
        p.pole([x,h*scale,z],[x,(h+.022)*scale,z],w*scale,ink,w*scale,12);
      }
      blueChina(p,x,.404*scale,z,.424*scale,.315*scale,.036*scale);
    }
    colliders.push({x,z:z-70,w:scale*.72,d:scale*.72});
    shade(x+.18,z-.06,scale*.86,scale*.48);
    const crown=scale*(china?.93:.81);
    spray(x,crown,z,.52*scale,.35*scale,.46*scale,54,0);
    for(let j=0;j<4;j++){
      const a=j*2.39,u=x+.43*scale*sin(a),v=crown+r(.12,.48)*scale,f=z+.4*scale*cos(a);
      leaves.dash([x,crown-.14,z],[u,v,f],.027,0x394a42,.014,green);
      floret(u,v,f,r(.102,.176)*scale,colors);
      floret(u+.082,v+.096,f+.05,r(.07,.142)*scale,colors);
      if(j===2)vine(x,crown+.04,z+.41*scale,.45*scale);
    }
  }
  for(const d of [-1,1]){
    pot(d*1.94,2.81,1.11,true,rose);
    pot(d*2.53,2.57,.65,false,violet);
    pot(d*7.31,2.39,.94,true,carmine);
    pot(d*11.17,2.58,1.03,true,pick([rose,violet]));
    pot(d*15.65,2.33,.81,false,carmine);
  }
  // Low mounds of spurge and geranium break up the foot of the terrace.
  for(let i=0;i<24;i++){
    const x=r(-16.65,16.65);
    if(doors.some(a=>Math.abs(a-x)<2.78))continue;
    const z=r(1.83,2.17);
    spray(x,.22,z,r(.37,.88),r(.18,.37),.42,33,.03);
    shade(x,z,.83,.49);
    if(i%3===0)surround(x,.42,z+.31,violet);
  }
  // Still life on the studio terrace, partly sheltered from rain. A small
  // wet study on the table echoes the bridge across the garden.
  const table=-14.27;
  for(const x of [table-1.42,table+1.42])for(const z of [.58,1.42])
    box(x,.88,z,.09,1,.09,0x936855);
  box(table,1.832,1.53,3.3,.13,1.19,0xa1694d);
  box(table,1.962,1.548,3.38,.043,1.24,0xffdf9a);
  for(let i=0;i<52;i++){
    const a=table-1.69+i*.065,b=a+.066;
    const c=pick(i%13>10?[0x536e99,0x687a9f]:[0xe9c798,0xefdcaa,0xf5c4a4,0xc7979e]);
    p.quad([a,1.63+.034*sin(i),1.54],[b,1.63+.034*sin(i+1),1.54],[b,2.01,1.545],[a,2.01,1.545],mul(c,.63),c);
  }
  const X=-15.02;
  box(X,2.02,.755,.095,1.4,.09,0xc7985a);
  box(X,2.075,1.11,1.78,.084,.5,0xa27b52);
  box(X,2.15,1,1.61,1.085,.15,0xf7dfb4);
  box(X,3.208,1.061,.312,.093,.37,0x98633e);
  // A separate canvas keeps even small touches visible close to the railing.
  p.oval(X,3.257,1.071,.029,.029,.018,0xecc470,10);
  for(const d of [-1,1]){
    p.pole([X+d*.57,2.01,.81],[X+d*.078,3.21,.751],.034,0xcf9354,.031,6);
    box(X+d*.69,2.118,1.121,.064,.034,.09,0xb97844);
    p.oval(X+d*.69,2.136,1.126,.013,.013,.01,0xe4c58e);
  }
  const study=bridgeStudy();
  const canvas=new T.Mesh(new T.PlaneGeometry(1.56,1.032,24,16),new T.MeshBasicMaterial({map:study,fog:false}));
  canvas.position.set(X,2.693,1.012);canvas.name='Esquisse du pont';house.add(canvas);
  const visitor=paintVisitor(canvas),kept=keepsakes(canvas);
  // Porcelain, a handful of freshly cut flowers and a brush turned bristles up.
  tableDetails(p,shadows,shade);
  posy(leaves,floret);
  // Light through the pergola also reaches the floor of the veranda.
  shade(0,.42,16.95,1.27,.911);
  for(let i=0;i<580;i++){
    const x=r(-16.9,16.75),z=r(.01,1.7);
    shadows.dash([x,.92,z],[x+r(.074,.36),.92,z+r(-.06,.08)],r(.04,.15),
      pick([0x464575,0x73709b,0x855c83,0x79779d]),.045,0x797c93,[0,1,0]);
  }
  const wood=glaze(p.mesh(house,'Volets et zinc'),paint,1.42,1.27);
  const blossoms=glaze(roses.mesh(house,'Roses de la tonnelle'),paint,.75,1.39);
  const bunches=distant.mesh(house,'Bouquets lointains');
  const nod=bend(blossoms,(x,y,z)=>(.016+.054*Math.min(1,Math.max(0,z+68.78)))*Math.min(1,Math.max(0,y*1.6)),house.position.z);
  const vines=glaze(leaves.mesh(house,'Vigne vierge'),leafy,1.37,1.39);
  let cascade=0;
  const rustle=bend(vines,(x,y,z,i)=>{
    // On the trellis only the outer leaves catch the wind. The long
    // tendrils move like pendulums suspended from those same leaves.
    while(cascade<cascades.length&&i>=cascades[cascade].end)cascade++;
    const v=cascades[cascade];
    const outer=.016+.054*Math.min(1,Math.max(0,z+68.78));
    if(v&&i>=v.first){
      const u=Math.min(1,Math.max(0,(v.y-y)/v.len));
      return outer+.236*v.len*u*u;
    }
    return outer*Math.min(1,Math.max(0,y*1.6));
  },house.position.z);
  const shadeMesh=shadows.mesh(house,'Ombres de la tonnelle',{transparent:true,opacity:.38,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});

  const relight=studyHouse(house,plaster,wood,canvas,vines,blossoms,bunches,shadeMesh,paint);

  // Tumbling petals start in the roses, catch the same gusts as the
  // leaves and come down in the gravel of the forecourt.
  const pinks=[0xf1a9bd,0xec6a7f,0xfcb39d,0xffd0a4,0xffd2cf];
  const wind=new Paint(),drift=[];
  for(let i=0;i<38;i++){
    drift.push([r(-16,15),r(0,1),r(.09,.18),r(0,turn),r(.023,.055)]);
    const c=pick(pinks),pale=pick(pinks),j=wind.v.length/3;
    for(const ink of [mul(c,.68),c,pale,tint(pale,cream,.47),pale,c,mul(c,.76)])wind.vtx([0,0,0],ink);
    for(let k=0;k<6;k++)wind.ids.push(j+k,j+(k+1)%6,j+6);
  }
  const flakes=wind.mesh(house,'Pétales au vent'),attr=flakes.geometry.attributes.position;
  flakes.frustumCulled=false;
  // Cull the entire façade together on the software rendering path.
  const frustum=new T.Frustum(),matrix=new T.Matrix4();
  const bounds=new T.Box3(new T.Vector3(-19,-1,-82),new T.Vector3(19,14,-64));
  return function tick(t,s={},cam){
    house.visible=!cam?.isCamera||frustum.setFromProjectionMatrix(
      matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)).intersectsBox(bounds);
    if(!house.visible&&t)return;
    rustle(t,cam?.position);
    // Beyond the rose arches, three touches stand in for the folded
    // petals. This also skips the wind update on the denser geometry.
    const close=(cam?.position.z??s.z??0)<-37;
    blossoms.visible=close;bunches.visible=!close;
    if(close)nod(t,cam?.position);
    relight(scene.userData.giverny);
    reflections(t,cam,scene.userData.giverny);
    visitor(t,s.garden);
    kept(s.garden?.studies,s.study==='table'&&!s.signed);
    flakes.visible=s.z<-37;
    if(!flakes.visible)return;
    for(let i=0;i<drift.length;i++){
      const [x0,phase,v,a,size]=drift[i];
      const u=(t*v+phase)%1,q=t*2.7+a,scale=size*Math.min(1,14*u,13*(1-u));
      const gust=breeze(x0,house.position.z+2.12+u*2.47,t);
      const x=x0+1.6*u+.37*sin(q)+.68*gust,y=4.07*(1-u)+.043*sin(q*2.07)+.052,z=2.12+u*2.47+.41*cos(q*.65)+.23*gust;
      const dx=scale*cos(q*1.52),dy=scale*sin(q*1.52),dz=scale*sin(q);
      const j=i*7,roll=cos(q*.8);
      attr.setXYZ(j,x-dx,y-dy,z);
      attr.setXYZ(j+1,x+dy*.57,y-dx*.57,z+dz*.61);
      attr.setXYZ(j+2,x+dx*.74+dy*.48,y+dy*.74-dx*.48,z+dz*.51);
      attr.setXYZ(j+3,x+dx,y+dy,z+.36*roll*scale);
      attr.setXYZ(j+4,x+dx*.81-dy*.54,y+dy*.81+dx*.54,z-dz*.36);
      attr.setXYZ(j+5,x-dy*.71,y+dx*.71,z-dz*.72);
      attr.setXYZ(j+6,x+dx*.21,y+dy*.21,z-.43*roll*scale);
    }
    attr.needsUpdate=true;
  };
}
