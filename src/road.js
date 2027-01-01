// What the long road from the wheat to the mill knows about the story. No
// picture, no sound: the guide, the map and the tests read it too.
const hasStudy=(s,id)=>s.art?.some(a=>a.tag===id)??false;
export const gusts=[[-58,-34],[-5,-71],[28,-87]],from=[-79,-16],to=[49,-106];
export const scene=[9,-80];
// What he says, and when. Recorded in this order.
export const musings=[
 'Do you hear? The wind has lain down in the grass. Wake it for me.',
 'I never paint the wind. I paint what it does to the wheat.',
 'They call the cypress black. Look longer. It is the most difficult green there is.',
 'Two people on a road, late. I like them best when they are almost home.',
 'No colour stands alone. Lay blue over yellow, and you have a whole field.'
];
// The wind waits only between the crows and the mill.
export const sleeping=s=>s.world===1&&hasStudy(s,'crows')&&!hasStudy(s,'mill')&&!s.finished&&(s.gust||0)<3;
export const gustAt=s=>sleeping(s)?gusts[s.gust||0]:null;
export const remark=(s,{x,z})=>{
 const said=s.mused||0,woken=s.gust||0,open=i=>!(said>>i&1);
 if(!hasStudy(s,'crows')||hasStudy(s,'mill'))return -1;
 const far=([u,v])=>Math.hypot(x-u,z-v);
 if(open(0)&&!woken&&far(gusts[0])<24)return 0;
 if(open(1)&&woken>0&&woken<3&&far(gusts[0])>7)return 1;
 if(open(2)&&woken>0&&far(scene)<30)return 2;
 if(open(3)&&!open(2)&&far(scene)<20)return 3;
 if(open(4)&&woken>2&&far(gusts[2])>4)return 4;
 return -1
};
