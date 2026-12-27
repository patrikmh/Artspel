// At rest take the orientation of a neighbourhood, not just the current
// pixel. The doubled gradient preserves the same direction on opposite
// sides of a dark line. Each patch of wet colour splits at its bright lip.
export const impasto=`
vec3 wetOil(vec3 under,float z){
 vec2 unit=pixel*clamp(1./(pixel.y*782.),.79,2.4);
 vec2 p=v/unit;
 vec2 field=vec2(0.);
 float power=0.;
 for(int i=0;i<5;i++){
   vec2 offset=vec2(0.);
   if(i==1)offset=vec2(2.7,.3);
   if(i==2)offset=vec2(-2.7,-.3);
   if(i==3)offset=vec2(-.3,2.7);
   if(i==4)offset=vec2(.3,-2.7);
   vec2 here=v+unit*offset;
   vec2 diff=vec2(luma(at(here+unit*vec2(1.61,0.))-at(here-unit*vec2(1.61,0.))),
                  luma(at(here+unit*vec2(0.,1.61))-at(here-unit*vec2(0.,1.61))));
   field+=vec2(diff.x*diff.x-diff.y*diff.y,2.*diff.x*diff.y);
   power+=dot(diff,diff);
 }
 float sweep=.53*sin(.026*p.x+.02*p.y)+.65*cos(.042*p.y+.71*sin(p.x*.031));
 float angle=.5*atan(-field.y+.008*sin(2.*sweep),-field.x+.008*cos(2.*sweep)+.0001);
 vec2 t=vec2(cos(angle),sin(angle)),n=vec2(-t.y,t.x);
 vec2 a=unit*t,b=unit*n;
 float cut=studyWash((p+t*4.)*.247)-.5;
 float lengthOfMark=2.78+1.23*cut;
 vec3 body=at(v),dye=body;
 float total=1.;
 for(int i=-2;i<=2;i++){
   if(i==0)continue;
   float x=float(i);
   vec2 along=v+a*x*lengthOfMark+b*(.24*x*x*cut);
   vec3 dab=at(along);
   float mass=.76/(1.+12.*abs(luma(dab-body))+.19*x*x);
   dye+=mass*dab;total+=mass;
 }
 vec3 ink=dye/total;
 float quietArea=1.-smoothstep(.007,.17,power);
 float shade=smoothstep(.011,.27,luma(under));
 float depth=1.-smoothstep(165.,320.,z);
 vec3 c=under+.82*(ink-body);
 // Low-frequency direction on quiet fields gives strokes to the unlit
 // plaster. Use local relief where the object already carries heavy paint.
 vec2 q=p+vec2(0.,3.8*sin(p.x*.069+sin(p.y*.022)*3.)+5.23*sin(.019*p.x+.03*p.y));
 float bristle=studyWash(q/vec2(9.3,1.3));
 float stroke=studyWash(q/vec2(18.,4.7));
 float ridge=(bristle-.5)*.51+(stroke-.5)*.36;
 float rim=clamp(2.15*luma(at(v+unit*vec2(-1.6,1.87))-at(v-unit*vec2(-1.6,1.87))),-.64,.87);
 vec3 light=mix(vec3(.39,.55,.88),vec3(.99,.74,.23),smoothstep(-.04,.18,c.r-c.b));
 c*=1.+ridge*(.34+.67*quietArea)*(.54+.46*depth);
 c+=light*(.081*max(0.,rim)+.13*max(0.,ridge))*shade;
 c*=1.-.41*smoothstep(.019,.17,luma(ink-body));
 c=mix(c,vec3(luma(c)),.046);
 return max(c,vec3(.00075,.002,.006));
}
`;
