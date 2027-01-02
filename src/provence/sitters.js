// How the three at the heart of the story are painted, and Vincent once more, as
// he was the winter before. Their shapes are made in tools/provence/people.py,
// here is what the brush needs to know.
export const painted={
  vincent:{id:'vincent',name:'Vincent',busy:[0,1],build:{h:1.04,w:.9,age:.5,skin:0xdcc083},iris:0x3f8f8c,ladder:[0x24403f,0x527049,0x9a8a50,0xcc9c5a,0xe4b673,0xf6dda6]},
  boy:{id:'boy',name:'The boy',build:{h:.87,w:.9,age:0,skin:0xf2bd88},iris:0x3f8f9c},
  hero:{id:'hero',name:'The traveller',build:{h:1.03,w:.9,age:.22,skin:0xf3c28e,skirt:true},iris:0x5f8f5c,brush:{w:.024,len:.120,accents:[0x3f9a9c,0xe8c050,0x9cc4ea,0x4f3fae,0x62b8b8,0xf0d684],share:.20},loose:{hair:9,toes:true,back:true}}
};
painted.winter={...painted.vincent,id:'winter',build:{...painted.vincent.build}};
