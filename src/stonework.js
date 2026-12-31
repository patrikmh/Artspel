import * as T from 'three';
import {Ground,Sleeve,cover,pasteMaterial,wander,dice} from './pastose.js';
// What the village has put up by hand: dry walls, stones on the bank, and the
// lanterns along the roads. No stone is a box. Each was turned over until it
// fitted, and he gave each of them five or six touches of its own.
const {sin,cos,min,max,abs,hypot,round,floor,PI}=Math,TAU=2*PI;
const mix=(a,b,t)=>a+(b-a)*t;
const rocks=[0x5e7183,0x566a80,0x404f6c,0x7f8f96,0x7b705a,0x5f7479,0x8f8262,0x4a5a8c,0x6d6a86,0x95907c];
export function makeStonework(night,{seed=4093,height=()=>0,turf=null}={}){
  const plain=pasteMaterial(night,{near:10,lod:52,fringe:.5}),lit=pasteMaterial(night,{near:14,lod:60,fringe:.4,how:0,gloss:0});
  const face=pasteMaterial(night,{near:10,lod:46,fringe:.12,how:.62}),walls=new Ground(face,{cell:13,near:10,lod:46,seed:seed+2,name:'Fasadernas penseldrag'});
  const beds=new Ground(plain,{cell:15,near:10,lod:52,seed,name:'Sten och järn'}),fires=new Ground(lit,{cell:24,near:14,lod:60,seed:seed+1,name:'Lyktglas'}),d=dice(seed),r=(a,b)=>a+(b-a)*d(),choose=a=>a[floor(d()*a.length)];
  const kept=new Map(),paint=c=>{if(c.isColor)return c;let q=kept.get(c);if(!q)kept.set(c,q=new T.Color(c));return q},blend=(a,b,t)=>paint(a).clone().lerp(paint(b),t);
  // One touch on a house. What is as yellow as a flame burns by itself.
  function mark(path,N,half,c){
    const hot=c.r>.42&&c.b<c.r*.42&&c.g>c.r*.42,p=path[path.length>>1],bed=(hot?fires:walls).at(p[0],p[2]);
    let L=0;for(let i=1;i<path.length;i++)L+=hypot(...path[i].map((q,j)=>q-path[i-1][j]));
    // No brush holds paint for more than a metre. A long line is several.
    const n=L>1.25?Math.ceil(L/r(.72,.95)):1;if(n===1){bed.touch(path,N,half,wander(c,d,.45),{swell:.16});return}
    const at=f=>{const x=min(.9999,max(0,f))*(path.length-1),i=floor(x),t=x-i;return path[i].map((q,j)=>mix(q,path[i+1][j],t))},A=at(0),B=at(1),l=hypot(...B.map((q,i)=>q-A[i]))||1,T_=B.map((q,i)=>(q-A[i])/l),U=[T_[1]*N[2]-T_[2]*N[1],T_[2]*N[0]-T_[0]*N[2],T_[0]*N[1]-T_[1]*N[0]];
    for(let i=0;i<n;i++){const a=(i-r(.04,.22))/n,b=(i+1+r(.02,.24))/n,o=r(-.22,.22)*half,up=.003+.006*d(),tilt=r(-.18,.18)*half;bed.touch([0,1,2,3].map(k=>at(mix(a,b,k/3)).map((q,j)=>q+U[j]*(o+tilt*(k-1.5))+N[j]*up)),N,half*r(.78,1.12),wander(c,d,.8),{swell:.16})}
  }
  // A stone in a wall. O: its middle, S and U: along and up, N: out of the wall.
  function stone(out,O,S,U,N,w,h,c,deep=.05){
    const n=4,ids=[],tilt=r(-.06,.06),fat=deep*r(.7,1.3),k1=r(-.12,.12),k2=r(-.12,.12);
    const at=(u,v)=>{const x=u*(1-.16*v*v)*(1+k1*v),y=v*(1-.14*u*u)*(1+k2*u)+tilt*u,b=fat*(1-u**4)*(1-v**4)-.018;return O.map((q,i)=>q+S[i]*x*w*.5+U[i]*y*h*.5+N[i]*b)};
    const face=(u,v)=>{const m=N.map((q,i)=>q+S[i]*u*u*u*.62+U[i]*v*v*v*.62),l=hypot(...m);return m.map(q=>q/l)};
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/(n-1)*2-1,v=j/(n-1)*2-1;ids.push(out.point(at(u,v),face(u,v),blend(c,0x10183c,.50-.14*v)));if(i&&j){const k=ids.length-1;out.face(ids[k-n-1],ids[k-1],ids[k-n],ids[k-n],ids[k-1],ids[k])}}
    const rows=min(5,max(3,round(h/.070))),lift=(p,f,q)=>p.map((e,i)=>e+f[i]*q);
    for(let j=0;j<rows;j++){
      const v=mix(-.92,.92,(j+.5)/rows),a=r(-1.04,-.80),b=r(.78,1.04),bow=r(-.12,.12)-.16*v,P=[],Q=[];
      for(let k=0;k<4;k++){const u=mix(a,b,k/3),e=v+bow*(1-u*u)+r(-.03,.03),f=face(u,e);P.push(lift(at(u,e),f,.004+.004*d()));Q.push(f)}
      const own=wander(paint(c),d,.9);if(v>.2)own.lerp(paint(0xc9cfc0),.20*v+.1*d());else own.lerp(paint(0x25356e),.16-.25*v*d());
      out.touch(P,Q,h*.5/rows*r(1.25,1.75),own);
    }
    if(d()<.75){const P=[],Q=[];for(let k=0;k<4;k++){const u=mix(-.72,.6,k/3),f=face(u,.86);P.push(lift(at(u,.84),f,.011));Q.push(f)}out.touch(P,Q,h*.055,blend(c,choose([0xf0e2a8,0xd9e4ea,0xf3d58a]),.62),{temper:.6})}
    {const P=[],Q=[];for(let k=0;k<4;k++){const u=mix(-.8,.8,k/3),f=face(u,-.9);P.push(lift(at(u,-.92),f,.006));Q.push(f)}out.touch(P,Q,h*.07,paint(0x0d1538),{temper:-.4})}
  }
  // Two faces of stones with nothing but earth between them, and flat ones on top.
  function wall(x1,z1,x2,z2,tall=.60){
    const L=hypot(x2-x1,z2-z1),S=[(x2-x1)/L,0,(z2-z1)/L],n=[-S[2],0,S[0]],U=[0,1,0],place=(s,o,h)=>{const x=x1+S[0]*s+n[0]*o,z=z1+S[2]*s+n[2]*o;return [x,height(x1+S[0]*s,z1+S[2]*s)+h,z]};
    const half=.205;
    for(const side of [-1,1]){
      const N=n.map(q=>q*side);
      // Earth and shadow in the joints.
      for(let s=0;s<L;s+=.8){const e=min(L,s+.8),out=beds.at(...[0,2].map(i=>place(s,0,0)[i])),q=[place(s,side*(half-.045),-.16),place(e,side*(half-.045),-.16),place(e,side*(half-.045),tall),place(s,side*(half-.045),tall)].map((p,i)=>out.point(p,N,paint(i<2?0x070b20:0x0e1534)));out.face(q[0],q[1],q[2],q[0],q[2],q[3])}
      let low=-.10;const bed=[r(.21,.27),r(.18,.24)];bed.push(max(.14,tall-bed[0]-bed[1]+.08));
      for(const h of bed){let s=r(-.18,.02);while(s<L){const w=min(r(.26,.62)*(h>.2?1.12:.92),L-s+.12);if(w>.12){const p=place(s+w/2,side*half,low+h/2);stone(beds.at(p[0],p[2]),p,S,U,N,w*.97,h*1.02,choose(rocks))}s+=w}low+=h}
    }
    // The ends are stones as well.
    for(const e of [0,1]){let low=-.10;const N=S.map(q=>e?q:-q);for(const h of [.24,.21,.21]){const p=place(e*L,0,low+h/2);stone(beds.at(p[0],p[2]),p,n,U,N,half*2.15,h,choose(rocks),.045);low+=h}}
    for(let s=-.06;s<L;){const w=min(r(.42,.78),L-s+.10),p=place(s+w/2,r(-.02,.02),tall+.055),out=beds.at(p[0],p[2]),c=choose(rocks),a=r(-.05,.05),R=[S[0]+n[0]*a,r(-.03,.03),S[2]+n[2]*a];if(w<.15)break;
      for(const side of [-1,1])stone(out,p.map((q,i)=>q+n[i]*side*(half+.035)),R,U,n.map(q=>q*side),w*.97,.12,c,.02);
      // The top takes the moon.
      stone(out,[p[0],p[1]+.055,p[2]],R,n,U,w*.97,(half+.05)*2,blend(c,0xb9c6cc,.34),.022);s+=w}
    if(turf)for(let i=0;i<L*2.6;i++){const side=d()<.5?-1:1,s=r(0,L),p=place(s,side*r(half+.05,half+.17),0),y=height(p[0],p[2])-.03;for(let k=0;k<3;k++)turf.blade(0,p[0]+r(-.05,.05),y,p[2]+r(-.05,.05),r(.12,.34),r(.012,.026),r(-3,3),r(-.3,.3),r(-.2,.2),choose([0x2b6167,0x467354,0x3e5c92,0x7a8a4d]),choose([0xb5c672,0x89bfec,0xd8c868]),3)}
  }
  // The bridge: rows of cut stone down to the curve of the arch, and a ring of
  // wedges round it. It is not there until somebody has painted it.
  let span=null;
  function arch({x0,x1,z,half,deck,under}){
    span=new Ground(plain,{cell:40,near:10,lod:60,seed:seed+3,name:'Stenarna i bron'});
    for(const side of [-1,1]){
      const N=[0,0,side],Z=z+side*(half+.17);
      for(let row=0;row<9;row++){let x=x0+r(-.1,.2);while(x<x1){const w=r(.42,.78),m=x+w/2,top=deck(min(x1,max(x0,m)))+.60,h=.25,y=top-h*(row+.5),low=under(min(x1,max(x0,m)));if(y-h*.2>low&&m<x1+.1)stone(span.at(m,Z),[m,y,Z],[1,(deck(m+.2)-deck(m-.2))/.4,0],[0,1,0],N,w*.98,h*1.02,choose(rocks),.05);x+=w}}
      // Wedges, lit from below by the water.
      for(let a=.12;a<PI-.08;a+=.155){const X=(x0+x1)/2+cos(a)*4.25,Y=under(X)+.10,e=.05,dy=under(X+e)-under(X-e),l=hypot(2*e,dy),S=[2*e/l,dy/l,0],U=[-S[1],S[0],0];stone(span.at(X,Z),[X,Y+.02,Z+side*.03],S,U,N,.58,.40,blend(choose(rocks),0xd9c58a,.22),.06)}
      for(let x=x0;x<x1;){const w=r(.6,1.0),m=x+w/2,y=deck(min(x1,m))+.63,S=[1,(deck(m+.2)-deck(m-.2))/.4,0],out=span.at(m,Z);stone(out,[m,y,Z+side*.03],S,[0,1,0],N,w*.97,.13,choose(rocks),.03);stone(out,[m,y+.06,Z-side*.17],S,[0,0,1],[0,1,0],w*.97,.50,blend(choose(rocks),0xb9c6cc,.4),.025);stone(out,[m,y-.18,Z-side*.38],S,[0,1,0],[0,0,-side],w*.97,.40,choose(rocks),.04);x+=w}
    }
    // Underfoot: worn flat, no two rows alike, straw-coloured where people walk.
    for(let x=x0,row=0;x<x1;row++){const w=r(.40,.56),m=x+w/2;let v=-half+.06-(row%2)*.2;while(v<half-.12){const q=min(r(.42,.80),half-v),Y=deck(min(x1,m))+.012;if(q>.12)stone(span.at(m,z),[m,Y,z+v+q/2],[0,0,1],[1,(deck(m+.2)-deck(m-.2))/.4,0],[0,1,0],q*.97,w*.98,d()<.34?blend(choose(rocks),0xc9a860,.42):blend(choose(rocks),0x3a4f8a,.30),.018);v+=q}x+=w}
    return span;
  }
  // Something round and hand-made, from the rings one gives it: [height, radius, colour].
  function turned(x,y,z,rings,{sides=10,w=.03,len=.16,way='down',squash=1,wob=0,flat=.0,...o}={}){
    const v=[],c=[],out=beds.at(x,z),n=sides,m=rings.length-1;
    rings.forEach(([h,q,hue,ox=0,oz=0])=>{const C=paint(hue);for(let j=0;j<=n;j++){const a=(j/n)*TAU,e=q*(1+wob*sin(3*a+h*9)+wob*.6*sin(5*a+h*21));v.push(x+ox+e*sin(a),y+h,z+oz+e*cos(a)*squash);c.push(C.r,C.g,C.b)}});
    const S=new Sleeve(v,c,0,n,m),ids=[];for(let i=0;i<v.length/3;i++)ids.push(out.point([v[i*3],v[i*3+1],v[i*3+2]],[S.N[i*3],S.N[i*3+1],S.N[i*3+2]],new T.Color(c[i*3],c[i*3+1],c[i*3+2])));
    for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){const k=i*(n+1)+j;out.face(ids[k-n-2],ids[k-n-1],ids[k],ids[k-n-2],ids[k],ids[k-1])}
    cover(out,S,{w,len,way,...o});return out;
  }
  function boulder(x,y,z,w,h,deep,c){const q=max(w,deep)*.62;turned(x,y-.04,z,[[-.06,q*.96,blend(c,0x0c1433,.5)],[h*.35,q*1.02,c],[h*.75,q*.80,blend(c,0xc4ccc8,.12)],[h*1.02,q*.42,blend(c,0xd8d6b8,.3)],[h*1.10,.004,blend(c,0xd8d6b8,.3)]],{sides:9,w:.062,len:.21,way:'round',squash:min(1.25,max(.7,deep/w)),wob:.10,wild:.8})}
  // A lantern on a post, for whoever comes home late by the hill road.
  function lantern(x,y,z,turn=0){
    const iron=0x1b2748,pale=0x5f7fb8,wood=0x4b3a34,ox=.018*sin(x*3),oz=.018*cos(z*2);
    turned(x,y,z,[[-.18,.088,0x20233f],[.02,.080,0x2c2c42],[.10,.066,wood],[.52,.056,0x5a4438,ox,oz],[.94,.050,wood,ox*1.6,oz*1.6]],{sides:8,w:.044,len:.36,wild:.5});
    const X=x+ox*1.6,Z=z+oz*1.6,c=cos(turn),s=sin(turn),P=(u,h,v)=>[X+u*c+v*s,y+h,Z-u*s+v*c];
    turned(X,y,Z,[[.92,.05,iron],[.945,.135,iron],[.975,.150,0x2c3b66],[1.0,.120,iron]],{sides:12,w:.030,len:.15,way:'round'});
    turned(X,y,Z,[[1.335,.175,iron],[1.345,.190,0x2c3b66],[1.40,.135,iron],[1.455,.070,0x2c3b66],[1.485,.050,iron],[1.50,.062,iron],[1.535,.022,pale],[1.56,.004,pale]],{sides:12,w:.040,len:.16,wild:.6});
    const out=beds.at(X,Z),fire=fires.at(X,Z);
    for(let i=0;i<4;i++){
      const a=i*PI/2+PI/4,b=a+PI/2,A=[sin(a)*.150,cos(a)*.150],B=[sin(b)*.150,cos(b)*.150],N0=[sin(a+PI/4),0,cos(a+PI/4)],N=[N0[0]*c+N0[2]*s,0,-N0[0]*s+N0[2]*c];
      const bar=[P(A[0]*.86,.99,A[1]*.86),P(A[0]*.95,1.16,A[1]*.95),P(A[0]*1.06,1.345,A[1]*1.06)],Na=[sin(a)*c+cos(a)*s,0,-sin(a)*s+cos(a)*c];
      out.touch(bar,Na,.017,paint(iron));out.touch(bar.map((p,k)=>p.map((q,e)=>q+Na[e]*.006)),Na,.005,paint(pale),{temper:.4});
      // The glass: first orange, then chrome, then nearly white where the wick is.
      const on=(u,h)=>{const e=mix(.84,1.02,(h-.99)/.355);return P(mix(A[0],B[0],u)*e*.93,h,mix(A[1],B[1],u)*e*.93)};
      const q=[on(0,.99),on(1,.99),on(1,1.345),on(0,1.345)].map((p,k)=>fire.point(p,N,paint(k<2?0xf08a1c:0xffb62e)));fire.face(q[0],q[1],q[2],q[0],q[2],q[3]);
      for(let k=0;k<9;k++){const u=.10+.80*((k*.618)%1),h0=1.0+.10*d(),h1=h0+.12+.14*d(),far=abs(u-.5)*2,up=.004+.0007*k;fire.touch([on(u,h0),on(u+r(-.05,.05),(h0+h1)/2),on(u+r(-.08,.08),min(1.335,h1))].map(p=>p.map((e,j)=>e+N[j]*up)),N,r(.014,.024),paint(far>.62?choose([0xe87a1a,0xffa21f]):choose([0xffd23a,0xfff08a,0xffe45c])))}
      fire.touch([on(.5,1.05),on(.48,1.14),on(.52,1.24)].map(p=>p.map((e,j)=>e+N[j]*.012)),N,.026,paint(0xfffbe0));
    }
    // A ring to lift it by.
    const ring=[];for(let i=0;i<=8;i++){const a=i/8*PI;ring.push(P(.052*cos(a),1.55+.066*sin(a),0))}for(let i=0;i<8;i+=2)out.touch(ring.slice(i,i+3),[s,0,c],.0075,paint(i===2?pale:iron));
  }
  return {tone:paint,wall,arch,stone,boulder,turned,lantern,mark,beds,fires,walls,
    finish(scene){beds.finish(scene);fires.finish(scene);walls.finish(scene);span?.finish(scene)},
    standing(open){if(span)span.gone=!open},
    tick(eye,frustum){beds.tick(eye,frustum);fires.tick(eye,frustum);walls.tick(eye,frustum);if(span){if(span.gone)for(const m of span.meshes)m.visible=false;else span.tick(eye,frustum)}}};
}
