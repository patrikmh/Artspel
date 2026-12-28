// The wet layer in the pond, the fine dark drawing on a winter panel,
// enamel squares and a transparent glaze on the shore. All take their
// marks from the current view, including the traveller and moving objects.
export const otherStudies = `
// Pigment catches on the near side of a silhouette. Use depth rather
// than brightness so that fabric folds, eyes and fine strokes stay intact.
vec3 silhouette(vec3 paint,float z){
 if(z>34.||(painting>3.5&&painting<4.5))return paint;
 vec2 tip=pixel*clamp(1./(830.*pixel.y),.85,2.1);
 vec2 across=tip*vec2(1.13,.73),up=tip*vec2(-.73,1.13);
 float light=max(eyeDistance(v+up),eyeDistance(v-across));
 float shade=max(eyeDistance(v-up),eyeDistance(v+across));
 vec2 ink=smoothstep(.22,.62,vec2(light,shade)/max(z,.01)-1.);
 ink*=1.-smoothstep(15.,34.,z);
 if(painting<1.5){
   paint=mix(paint,vec3(.008,.015,.066),ink.y*.38);
   return paint+ink.x*vec3(.029,.039,.058);
 }
 if(painting<2.5){
   return paint*(1.-.091*ink.y)+ink.x*vec3(.027,.024,.016);
 }
 if(painting<3.5)return mix(paint,vec3(.049,.021,.011),max(.31*ink.x,ink.y)*.33);
 return paint*(1.-.21*ink.y)+ink.x*vec3(.048,.025,.008);
}
float studyWash(vec2 p){
 vec2 a=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(noise(a),noise(a+vec2(1.,0.)),f.x),
   mix(noise(a+vec2(0.,1.)),noise(a+1.),f.x),f.y);
}

// A broken sideways touch on the water and an upright touch of reflected
// colour. Offset rows and unequal ends keep the marks from forming a grid.
vec3 lilyBrush(vec2 p,vec2 size,float tilt,vec2 unit,vec3 under){
 vec2 dir=vec2(cos(tilt),sin(tilt));
 mat2 basis=mat2(dir,vec2(-dir.y,dir.x));
 vec2 q=(p*basis)/size;
 float bend=.26*sin(q.x*1.31+q.y*.57)+.26*sin(q.x*.54+q.y*.28);
 // Change the pitch gradually from one run of paint to the next.
 q.y+=bend+.53*sin(q.y*.66+q.x*.13)+.074*sin(q.y*3.1-q.x*.69);
 q.x+=.51*sin(q.x*.62+q.y*.074)+.21*cos(q.y*.73);
 float row=floor(q.y);
 q.x+=noise(vec2(row,21.))+.11*sin(q.y*4.3);
 vec2 id=floor(q),local=fract(q)-.5;
 float tint=noise(id+63.),roll=noise(id+95.);
 vec2 offset=(vec2(tint,roll)-.5)*.51-local;
 vec2 centre=v+basis*(offset*size)*unit;
 vec2 tip=dir*size.x*.245*unit;
 vec3 pick=.5*at(centre)+.25*(at(centre+tip)+at(centre-tip));
 float pressure=local.y+.26*local.x*(tint-.5)+.013*sin(local.x*8.);
 float edge=1.-smoothstep(.17+.16*roll,.53,length(vec2(local.x*.85,pressure)));
 float bristle=sin(38.*pressure+tint*35.+local.x*2.);
 float lip=exp(-92.*abs(pressure+.32))-.53*exp(-65.*abs(pressure-.32));
 vec3 glaze=mix(vec3(.48,.16,.53),vec3(.18,.58,.36),roll);
 vec3 shift=glaze-vec3(luma(glaze));
 pick=pick*(.73+.51*tint+.08*bristle+.29*lip)+(.058+.31*luma(pick))*shift;
 return mix(under,pick,edge);
}

vec3 finishStudy(vec3 c,float z){
 float scale=clamp(1./(pixel.y*750.),.84,2.1);
 vec2 unit=pixel*scale,p=gl_FragCoord.xy/scale;
 float grain=noise(gl_FragCoord.xy)-.5;
 if(painting<2.5){
   float drift=studyWash(p*.021)-.5;
   // Bending the ground keeps long streaks intact at wide aspects.
   vec2 paper=p+vec2(13.9*drift+1.58*sin(.083*p.y)+.48*grain,1.86*sin(.091*p.x+.033*p.y)+.52*grain);
   paper.y+=8.51*(studyWash(p*.026+28.)-.5);
   vec3 reed=lilyBrush(paper,vec2(19.,5.4),1.49,unit,c);
   vec3 gleam=lilyBrush(paper,vec2(14.,4.5),-.033,unit,c);
   // Shadows carry vertical reflections. The pads, blossoms and light
   // interrupt them with flatter strokes on the surface.
   float pad=smoothstep(.055,.34,luma(c)+.55*(c.r-c.b));
   vec3 paint=mix(reed,gleam,.21+.68*pad);
   // Leave the near brushwork of the hat, face and petals legible.
   float retain=1.-smoothstep(3.,10.,z);
   // Scumble across related colours, retaining a few hard accents
   // along hats, cherry-red ribbons and the bright edges of the bridge.
   float boundary=smoothstep(.054,.31,length(paint-c));
   float accent=smoothstep(.055,.23,c.r-c.g);
   float dark=1.-smoothstep(.028,.115,luma(c));
   float edge=clamp(.24*boundary+.16*dark+.24*accent,0.,.49);
   vec3 outColor=mix(c,paint,(.69-.39*retain)*(1.-edge));
   // Specks of a reflected colour cross a few strokes downwind.
   vec2 fleck=floor((paper+drift*vec2(0.,2.))/vec2(6.7,2.1));
   float spark=noise(fleck);
   vec2 slip=vec2(16.*(spark-.5),4.*(noise(fleck+3.)-.5));
   vec3 touch=at(v+unit*slip);
   outColor=mix(outColor,touch,(.38-.25*retain)*smoothstep(.62,.95,spark));
   outColor+=vec3(.058,.034,.056)*smoothstep(.95,.995,spark);
   // The light from the chosen hour falls across the whole dab.
   vec3 base=at(v);
   vec3 shift=clamp(c-base,vec3(-.25),vec3(.39));
   float preserve=1.-smoothstep(.017,.32,length(touch-base));
   outColor+=shift*(.16+.44*preserve);
   // A narrow lip at the edge of a dab, picked up in cooler
   // lilac and warm pearl. Brush sizes stay constant on the canvas.
   vec2 drag=mix(vec2(-1.3,.32),vec2(.17,1.27),pad);
   float lip=clamp(dot(at(v+unit*drag)-at(v-unit*drag),vec3(.23,.66,.11)),-.12,.13);
   outColor+=vec3(.14,.14,.22)*lip*(.5+.47*preserve);
   float lum=luma(outColor);
   outColor+=vec3(.032,.026,.008)*smoothstep(.15,.55,lum);
   outColor*=.84+.19*smoothstep(.06,.32,lum);
   outColor=mix(vec3(lum),outColor,1.20);
   outColor*=vec3(.945,1.018,.946);
   outColor+=vec3(.007,.009,.017)*(1.-smoothstep(.03,.34,lum));
   return outColor*(.943+.081*grain+.117*drift);
 }
 if(painting<3.5){
   // A narrow walnut line on the dark side of the silhouette. Use
   // asymmetric taps to suggest hatching on the underside of eaves.
   float brush=studyWash(p/vec2(4.2,1.9))-.5;
   vec2 w=unit*(1.12+.55*brush);
   vec3 a=at(v+w*vec2(-.81,1.34)),b=at(v+w*vec2(.81,-1.34));
   vec3 e=at(v+w*vec2(1.27,.33)),f=at(v-w*vec2(1.27,.33));
   float L=luma(c),hi=max(max(luma(a),luma(b)),max(luma(e),luma(f)));
   float ink=smoothstep(.025,.31,hi-L+.037*brush);
   vec3 panel=mix(c,(a+b+e+f)*.25,.08);
   // Paint contour irregularities with the same pigment as the
   // nearby roofs and figures, retaining their black ink line.
   vec2 tooth=unit*vec2(1.66*brush+.49*grain,1.07*grain-.50*brush);
   vec3 chip=at(v+tooth);
   panel=mix(panel,chip,.51*smoothstep(.043,.21,hi-L+.039));

   panel=mix(panel,vec3(.009,.005,.002),.75*ink);
   float snow=smoothstep(.24,.83,L);
   float moss=smoothstep(-.018,.052,c.g-c.r);
   vec3 paper=mix(vec3(.985,.937,.825),vec3(.79,.81,.62),moss);
   vec3 color=mix(panel,paper*L,.37*snow);
   color*=mix(vec3(1.09,.995,.936),vec3(.85,.96,.96),moss);
   color*=.81+.23*smoothstep(.03,.51,L);
   float hatch=sin(p.x*.27+p.y*1.9+brush*1.2);
   float mottling=studyWash(vec2(.121*p.x+.038*p.y,.31*p.y+.024*p.x));
   color*=1.-.094*ink-.16*(1.-snow)*smoothstep(.62,.95,mottling);
   color*=1.-.079*snow*smoothstep(.65,.94,mottling+brush*.42);
   // Highlights are small, opaque coats of cream over the underdrawing.
   float fleck=smoothstep(.36,.79,mottling-.26*brush)*snow;
   color=mix(color,vec3(1.,.959,.887),fleck*.13);
   color+=vec3(.012,.017,.021)*smoothstep(.62,.88,mottling)*snow;
   return color*(.977+.097*grain+.072*brush+.018*hatch)+vec3(.004,.003,.001);
 }
 if(painting<4.5){
   // Keep the edge absolutely square. The light edge of a strip is
   // thinner than the ridge where adjacent colours have dried.
   vec3 upper=at(v+unit*vec2(-.55,.55)),lower=at(v-unit*vec2(-.55,.55));
   float ridge=studyWash(p/vec2(2.1,3.8));
   float rim=clamp(luma(upper-lower)*.39,-.18,.16);
   vec3 neighbour=max(upper,lower);
   vec3 fleck=neighbour*(smoothstep(.65,.96,ridge)*.097);
   float fibre=sin(p.x*2.7+.71*sin(.052*p.y))*sin(p.y*2.63+.42*sin(.09*p.x));
   float stain=studyWash(p/vec2(3.2,39.))-.5;
   float light=smoothstep(.52,.92,min(c.r,min(c.g,c.b)));
   vec3 pigment=mix(c,vec3(.925,.91,.878),.38*light);
   pigment=mix(pigment,vec3(.916,.714,.012),.64*smoothstep(.61,.80,c.r-c.b)*smoothstep(.41,.59,c.g));
   float cobalt=smoothstep(.15,.26,c.b-c.r);
   float vermilion=smoothstep(.18,.37,c.r-c.g);
   pigment=mix(pigment,vec3(.037,.081,.315),.27*cobalt);
   pigment=mix(pigment,vec3(.40,.036,.014),.27*vermilion);
   pigment+=vec3(.003,.004,.011)*(1.-light);
   pigment+=fleck*smoothstep(.06,.18,abs(rim));
   // Paint pushed up against the edges of the tape. A faint
   // rectangular first coat shows only on the unbroken linen.
   vec2 line=unit*1.17;
   vec3 a=at(v+vec2(line.x,0.)),b=at(v-vec2(line.x,0.));
   vec3 d=at(v+vec2(0.,line.y)),e=at(v-vec2(0.,line.y));
   float seam=smoothstep(.13,.5,max(length(a-b),length(d-e)));
   vec2 warp=vec2(1.7*sin(.018*p.y),1.2*sin(.023*p.x));
   float stroke=studyWash((p+warp)/vec2(4.,81.))-.5;
   float glaze=studyWash((p+warp)/vec2(47.,6.))-.5;
   pigment*=.99+.067*stroke+.033*glaze;
   pigment+=vec3(.037,.022,.006)*seam*(.48+ridge);
   pigment=mix(pigment,vec3(.44,.398,.327),light*seam*.098);
   return pigment*(.98+rim+.036*grain+.031*fibre+.067*stain);
 }
 // Very thin glazes preserve knife-edged contours against the sea.
 // Diffuse distant colours towards the same pale, honey-coloured light.
 vec3 top=at(v+unit*vec2(.39,1.31)),low=at(v-unit*vec2(.39,1.31));
 vec3 right=at(v+unit*vec2(1.16,.13)),left=at(v-unit*vec2(1.16,.13));
 vec3 mean=(top+low+right+left)*.25;
 float grad=length(mean-c);
 vec3 color=mix(c,mean,.36*(1.-smoothstep(.04,.27,grad)));
 float L=luma(color),amber=smoothstep(.11,.61,color.r-color.b);
 float shape=smoothstep(.012,.21,L)*(1.-smoothstep(.37,.84,L));
 float warmShade=smoothstep(.02,.18,color.r-color.g)*shape;
 vec3 gold=at(v+unit*vec2(3.2,-2.8));
 float lit=clamp(luma(gold)-L,-.14,.18);
 color+=vec3(.032,.014,.003)*warmShade;
 color+=vec3(.2,.128,.045)*max(0.,lit)*shape;
 float sea=smoothstep(.021,.32,color.b-color.r);
 color=mix(vec3(L),color,1.105);
 color*=mix(vec3(1.06,1.012,.98),vec3(.88,.947,.976),amber);
 color+=sea*vec3(.002,.021,.051);
 // The darkest varnish stays violet, the warm sand re-emerges
 // through it where the long shadows thin out.
 float shade=1.-smoothstep(.016,.14,L);
 color=mix(color,vec3(.004,.003,.018),.21*shade);
 color+=vec3(.011,.005,.002)*shade*smoothstep(.017,.105,c.r-c.b);
 color*=1.+.037*(studyWash(p/vec2(8.,2.2))-.5)*shape;
 color+=clamp(c-mean,vec3(-.052),vec3(.061))*.45;
 float distant=smoothstep(13.,83.,z);
 // The long curve of the sky carries the eye back to the lit coast.
 float height=smoothstep(.51,.91,v.y+.035*sin(4.1*v.x));
 color*=1.-.32*height*distant;
 color+=vec3(.047,.017,.007)*(.38+amber)*distant*(1.-height);
 color+=vec3(.017,.018,.021)*distant*(1.-height);
 color*=1.-.12*abs(v.x-.5)*smoothstep(.24,.48,v.y);
 color=mix(color,vec3(.92,.78,.51),.031*distant);
 // Lay a honey glaze over the closest relief. Blue distance separates
 // the pale limestone from the near edges without fogging the dome.
 float dry=smoothstep(22.,71.,z)*(1.-smoothstep(98.,148.,z));
 float sand=smoothstep(.02,.31,color.r-color.b);
 color=mix(color,vec3(.69,.46,.32),dry*sand*.18);
 color+=vec3(.007,.009,.019)*dry;
 float scratch=studyWash(vec2(p.x*.122+p.y*.052,p.y*.41))-.5;
 color*=1.+scratch*(.026+.054*sand)*(1.-dry);
 float weave=sin(1.15*p.x)*sin(2.31*p.y);
 return color*(1.+.014*weave+.023*grain);
}
`;
