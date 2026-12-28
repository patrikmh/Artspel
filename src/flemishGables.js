import {sampler,tint,mul} from './monet.js';

// Draw on the village's existing surface. Keep these pigments independent
// of the stream of random numbers that places the elms and chimneys.
export function flemishGables(homes,P,q,m,h,r,x,z,turn,plaster,height,smudge,tower){
  const [rand,pick]=sampler(Math.round(7235*x+13911*z));
  const oak=0x422d1e,ink=0x241d19,cream=0xeee7d4;
  const drift=0xc6cdc0,red=pick([0x784226,0x56352a,0x874125,0x543828]);
  const salt=tint(plaster,0xcbbb98,.22);
  const chalk=pick([0xd6c197,0xaa895e,0xb39c77,0x9d7751]);
  const brace=rand(0,1)<.54,axis=[Math.sin(turn),0,Math.cos(turn)];
  const base=P(0,0,0)[1];
  const granary=x<0, halfTimbered=granary||h>3.14;
  for(const s of [-1,1]){
    const F=(u,v,d=.088)=>P(u,v,s*(m+d));
    const slab=(l,b,u,t,d,col,light=col)=>homes.quad(F(l,b,d),F(u,b,d),F(u,t,d),F(l,t,d),col,light);
    const line=(u,v,U,V,w,c,d=.088)=>homes.dash(F(u,v,d),F(U,V,d),w,c,w,c,axis);
    // Soot on the gable, with a thin edge of ochre under the bargeboard.
    for(const k of [-1,1]){
      const e=k*q;
      homes.quad(F(e,h,.043),F(0,h+r,.043),F(0,h+r-.27,.043),F(e*.87,h,.043),ink,mul(plaster,.52));
      line(e,h-.03,0,h+r,.074,ink,.12);
      line(e*.96,h+.019,0,h+r-.081,.017,chalk,.121);
      line(k*(q+.28),h-.098,0,h+r+.038,.048,oak,.334);
      line(k*(q+.27),h-.024,0,h+r+.089,.023,cream,.335);
    }
    // A settled stone plinth breaks into the drifts on the downhill side.
    for(const sign of [-1,1]){
      const e=q*sign;
      const snowBank=(u,t,v)=>{
        const p=F(u,0,t);
        p[1]=height(p[0],p[2])+v;
        return p;
      };
      let previous=null;
      for(let j=0;j<5;j++){
        const a=e*(.218+j*.156),b=a+.151*e;
        const p=F((a+b)*.5,0,.115),foot=height(p[0],p[2])-base;
        const top=rand(.235,.32);
        const rock=pick([0x726351,0x554634,0x7f6a53,0x5d503e,0x8c785f]);
        slab(a,Math.min(-.46,foot-.17),b,top,.048,mul(rock,.44),rock);
        slab(a,top-.036,b,top,.051,tint(rock,salt,.4));
        smudge(p[0],p[2],.69,.55,'#3f351cc1',-turn);
        if(foot>.5||foot<-.44||j===0)continue;
        const d=rand(.26,.65);
        const edge=(x,d,y)=>[snowBank(x,.027,y),snowBank(x,d*.58,y*.72),snowBank(x,d,-.079)];
        const next=edge(b,d,j===4 ? .037 : rand(.06,.194));
        if(!previous)previous=edge(a,.34,.044);
        homes.quad(previous[0],next[0],next[1],previous[1],0x989d91,drift);
        homes.quad(previous[1],next[1],next[2],previous[2],drift,0xe3e1d3);
        previous=next;
      }
    }
    if(tower)continue;
    // The porch and shutters on the pond side are already in place.
    // Leave room for their opening arc and for the lamplight at dusk.
    if(halfTimbered){
      slab(-q,h*.755,q,h*.814,.076,mul(oak,.62),oak);
      slab(-q,h*.813,q,h*.826,.078,tint(chalk,oak,.34));
    }
    slab(-q,h-.04,q,h+.085,.108,ink,oak);
    slab(-q,h+.088,q,h+.112,.111,salt);
    for(const k of [-1,1]){
      const e=k*q;
      line(.95*e,.28,.95*e,h,.07,oak);
      line(.94*e,.29,.94*e,h,.013,tint(chalk,oak,.61),.094);
      line(.336*e,.28,.336*e,h*.76,.046,oak);
      if(halfTimbered)for(const u of [.55,.79,.94]){
        const mid=u*e;
        slab(mid-.041,h*.83,mid+.041,h-.046,.105,oak);
      }
      // High truss: stagger the diagonal oak braces from house to house.
      const diagonal=(u,v,U,V)=>line(u*e,h+v*r,U*e,h+V*r,.057,oak,.119);
      diagonal(.5,.02,.5,.456);
      if(brace)diagonal(.88,.02,.49,.433);
      else diagonal(.51,.029,.738,.214);
      diagonal(.025,.84,.307,.473);
      // A couple of panes catch reflected sky. Fine diagonal cames
      // sit in front of the glass, including when a lamp is burning.
      const cx=e*.58,mid=h*.55,low=.757,high=h*.692;
      const dx=q*.124;
      slab(cx-dx-.058,low-.121,cx+dx+.071,low-.044,.115,ink);
      slab(cx-dx-.09,low-.054,cx+dx+.087,low-.013,.147,cream);
      slab(cx-dx-.053,high+.022,cx+dx+.061,high+.079,.104,oak);
      line(cx-dx,low,cx-dx,high,.014,chalk,.107);
      for(const half of [-1,1]){
        const a=cx+.023*half,b=cx+dx*half;
        homes.tri(F(a,high,.026),F(b,high,.026),F(a,mid+.027,.026),0x6a7165,0x2e3332);
        for(let l=0;l<3;l++){
          const bottom=low+(mid-low)*l*.5,top=l===2?high:bottom+(mid-low)*.5;
          if(top-bottom<.07)continue;
          line(a,bottom,b,top,.008,0x896e47,.059);
          line(b,bottom,a,top,.007,0x523e29,.06);
        }
      }
      // The eave casts short brush marks down the face of the roof.
      const roof=(u,v)=>P(k*(q+.28)*(1-u),h+.06+u*(r+.183),v);
      for(let i=0;i<8;i++){
        const t=rand(.06,.8),c=pick([0xb8b8a8,0xfffcf4,0xe2d6c1]);
        const v=s*rand(.12,m-.09),j=rand(.06,.15);
        homes.tri(roof(t-j*.29,v),roof(t+j,v-.05),roof(t+.018,v+.107),c,cream);
      }
      for(let i=0;i<5;i++){
        const t=s*(.2+i*.18)*m;
        homes.tri(P(k*(q+.012),h-.34,t),P(k*(q+.012),h-.093,t),P(k*(q+.27),h-.129,t),ink,oak);
      }
    }
    if(!granary){
      // Small dovecotes break up the plaster above the cottages.
      // Snow collects on the pairs of projecting sills.
      for(const k of [-1,1]){
        const u=k*.244*q,w=.064*q,v=h+.155*r;
        slab(u-w-.037,v-.015,u+w+.037,v+.196*r,.115,oak);
        slab(u-w,v,u+w,v+.19*r,.117,ink);
        homes.tri(F(u-w,v+.182*r,.118),F(u+w,v+.182*r,.118),F(u,v+.235*r,.118),ink);
        slab(u-w-.063,v-.061,u+w+.063,v-.006,.147,cream);
      }
      if(!halfTimbered){
        // A little lean-to canopy above the stoop.
        const porch=(u,v)=>F(u*q,h*.804-.129*v,.091+.402*v);
        homes.quad(porch(-.324,0),porch(.324,0),porch(.324,1),porch(-.324,1),drift,cream);
        slab(-.324*q,h*.804-.192,.324*q,h*.804-.128,.493,oak);
        for(const k of [-1,1]){
          homes.pole(F(k*q*.215,h*.59,.098),porch(k*.215,.96),.036,oak,.042,4);
        }
      }
      continue;
    }
    // Small dark hayloft. Splayed shutters and a projecting sill.
    const bottom=h+.103*r,top=h+.397*r,b=.138*q;
    slab(-b-.06,bottom-.052,b+.06,top+.033,.132,oak);
    slab(-b,bottom,b,top,.141,ink,0x161611);
    slab(-b-.132,bottom-.092,b+.136,bottom-.014,.203,ink);
    homes.quad(F(-b-.13,bottom,.125),F(b+.13,bottom,.125),F(b+.134,bottom,.219),F(-b-.132,bottom,.219),drift,cream);
    for(const k of [-1,1]){
      const outer=b*k,inner=k*.95*b,far=k*b*2.15;
      const leaf=(u,v)=>F(inner+(far-inner)*u,v,.142+.204*u);
      homes.quad(leaf(0,bottom),leaf(1,bottom),leaf(1,top),leaf(0,top),mul(red,.73),red);
      for(const y of [bottom+.079,top-.094]){
        homes.dash(F(outer,y,.162),F(far,y,.367),.018,ink,.018,ink,axis);
      }
      line(outer,bottom,outer,top,.022,0x9d6d48,.17);
    }
    if(s===1){
      // A tiny hoist over the granary door.
      const beam=F(0,h+r*.49,.78);
      homes.pole(F(0,h+r*.49),beam,.056,oak,.06,4);
      homes.pole(F(0,h+r*.69),beam,.035,oak,.036,4);
      homes.pole(beam,F(0,bottom+.088,.78),.013,ink,.014,3);
      homes.oval(...F(0,bottom+.075,.78),.045,.076,.044,0x60462e,4);
    }
  }
}
