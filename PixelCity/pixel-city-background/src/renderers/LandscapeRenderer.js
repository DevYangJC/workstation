/**
 * 滚动六幕景观建模与渲染器
 *
 * 六幕场景（SCENE_BUILDERS）：
 * - peaks:    雪山主峰、山脊松林、瀑布、缆车索道
 * - tide:     巨鲸跃海、帆船、海岸礁石、浪花
 * - crossing: 城市天际线、悬索桥、列车、峡谷
 * - islands:  浮空群岛（森林/小镇/农场与风车）、热气球、瀑布
 * - harbor:   港口灯塔、海岸小屋、船只、光束
 * - clouds:   多层云海
 *
 * 同时负责跨场景飞散方块（transit / carry）与银盐印相合成（Bloom + 棱镜光 + 文字留白遮罩）。
 */
import { portraitBlend } from "./CinemaRenderer.js";
import { cinemaCoordinates } from "../shaders/CinemaShaders.js";
import { cityLots } from "../models/CityModel.js";
import {
  ART_HEIGHT,
  bell,
  clamp,
  INSTANCE_FLOATS,
  Landscape,
  Material,
  Motion,
  Rig,
  snap,
  TAU,
} from "./LandscapePrimitives.js";
import { dispersion, takeSamples, transit, TRAVELLERS } from "./LandscapeTransition.js";
import { pigmentFragment, pigmentVertex } from "../stage/PrismHover.js";
import { createShaderProgram } from "../utils/ShaderProgramUtils.js";
import { plateVertex, silverPrint } from "../shaders/SilverPrintShaders.js";
let entranceRevealGLSL = `
  if(entrance<1.){
    float column=rig==${Rig.grove}?pivot.x:rect.x;
    float seed=hash(floor(column*.22)+floor(depth*997.));
    float wave=.5+.5*sin(.016*column+7.2*depth);
    float delay=.017+.036*seed+.086*wave+.061*depth;
    float bud=smoothstep(delay,delay+.56,entrance);
    float bed=depth>.75?946.:depth>.4?808.:748.;
    if(min(rect.z,rect.w)>113.){
      // The lake is one wide foundation. Only the ripples have edges.
      bud=smoothstep(.0,.32,entrance);
    }else if(kind==${Motion.water}){
      // Reflections spread sideways across the waterline.
      float wait=.32*abs(rect.x/W-.5)+.08*random;
      bud=smoothstep(wait,wait+.39,entrance);
      voxel.x=mix(center.x,voxel.x,bud);
    }else if(rig==${Rig.summit} || rig==${Rig.foothill}){
      // The cap and shaft of one column leave the same ledge together.
      bool summit=rig==${Rig.summit};
      float axis=summit?rect.x:pivot.x;
      float rim=summit?sat(abs(axis-pivot.x)/scale):sat(abs(axis/W-.5)*2.);
      float row=hash(floor(axis+.3)+depth*317.);
      float wait=(summit?.104:.022)+.109*(1.-rim)+.089*row;
      bud=smoothstep(wait,wait+.646,entrance);
      voxel.y=mix(summit?pivot.y:788.,voxel.y,bud);
    }else if(rig==${Rig.whale}){
      // The nose breaks the water first. Successive ribs rise out of
      // the wake, filling out in depth as the fins and flukes unfold.
      float along=sat((voxel.x-pivot.x)/scale+.38);
      float wait=.012+.226*along;
      bud=smoothstep(wait,wait+.737,entrance);
      float rib=voxel.y-pivot.y;
      voxel.y=mix(769.,pivot.y,bud)+rib*(.66+.34*bud);
      voxel.x+=(1.-bud)*scale*.088;
      voxel.z*=.52+.48*bud;
      // A few loose blocks on the back crest ahead of the body.
      if(c<0. && paint.z<.76*rect.z && random>.57){
        float crest=sin(PI*bud);
        voxel.xy+=crest*vec2(46.*(seed-.5),-82.*hash(instance+43.));
        opacity*=.52+.48*bud;
      }
      float waterline=704.+780.*smoothstep(.62,.89,entrance);
      opacity*=smoothstep(.0,13.,waterline-voxel.y);
    }else if(rig==${Rig.bridge}){
      // The piers rise from the water. Both halves of the deck and the
      // suspension meet in the middle before the train rolls into view.
      float pier=smoothstep(.018,.414,entrance);
      float upper=smoothstep(.113,.835,entrance);
      float radius=min(abs(center.x-pivot.x),abs(center.x-pivot.y));
      float span=sat(2.*radius/(pivot.y-pivot.x));
      float wait=.077+.49*span+.089*float(kind==${Motion.suspension});
      bud=depth>.51?pier:smoothstep(wait,wait+.197,entrance);
      if(kind==${Motion.train})bud=smoothstep(.744,.955,entrance);
      float beam=mix(765.,645.,pier);
      float height=voxel.y-645.;
      voxel.y=beam+height*(height<0.?upper:pier)*bud;
    }else if(rig==${Rig.island}){
      // A floating shelf forms at the rim. Basalt grows downwards and
      // the town, trees and mill rise from the opposite side.
      float side=sat(abs(rect.x-pivot.x)/(245.*scale));
      float wait=.012+.14*side+.083*seed;
      float rock=smoothstep(wait,wait+.535,entrance);
      float town=smoothstep(.236,.856,entrance);
      bool stone=int(surface.y)==${Material.stone};
      bud=stone?rock:town;
      if(kind==${Motion.district}){
        float start=.195+.148*hash(a);
        bud=smoothstep(start,start+.61,entrance);
      }
      if(kind==${Motion.fall} || kind==${Motion.spindrift})
        bud=smoothstep(.399,.918,entrance);
      voxel.y=mix(pivot.y,voxel.y,bud)+scale*137.*(1.-smoothstep(.0,.725,entrance));
    }else if(rig==${Rig.coast} || rig==${Rig.lighthouse}){
      float rock=smoothstep(.028,.514,entrance);
      float tower=smoothstep(.201,.907,entrance);
      bool shaft=rig==${Rig.lighthouse};
      bud=shaft?tower:rock;
      voxel.y=mix(791.,pivot.y,rock)+(voxel.y-pivot.y)*bud;
      if(kind==${Motion.beacon})opacity*=smoothstep(.79,.991,entrance);
    }else if(rig==${Rig.grove}){
      float root=mix(bed,pivot.y,bud);
      bud=smoothstep(delay+.136,delay+.75,entrance);
      voxel.y=root+(voxel.y-pivot.y)*bud;
      voxel.x=mix(pivot.x,voxel.x,smoothstep(.0,.37,bud));
    }else if(rig==${Rig.building}){
      float wait=.038+.188*hash(pivot.x+depth*307.)+.087*depth;
      bud=smoothstep(wait,wait+.636,entrance);
      voxel.y=mix(pivot.y,voxel.y,bud);
      voxel.x=mix(pivot.x,voxel.x,smoothstep(.0,.36,bud));
    }else if(rig==${Rig.cable}){
      bud=smoothstep(.283,.877,entrance);
      voxel.y=mix(817.,voxel.y,bud);
    }else if(rig==${Rig.cloud} || rig==${Rig.balloon}){
      bud=smoothstep(.046+.124*depth,.68+.2*depth,entrance);
      voxel.y=mix(pivot.y+66.*scale,voxel.y,bud);
    }else if(kind==${Motion.wing} || depth<.04 || kind==${Motion.float}){
      bud=smoothstep(.064,.671,entrance);
      voxel.y+=43.*(1.-bud);
    }else{
      voxel.y=mix(bed,voxel.y,bud);
    }
    opacity*=smoothstep(.0,.23,bud);
    if(flares)opacity*=smoothstep(.62,.95,entrance);
  }
`,
  flightCarryGLSL = `
uniform float phase;
uniform float progress;
uniform bool city;
uniform vec4 clearway; // end of open sky, start of left/right sky, gutter

void carry(vec2 anchor,vec3 corner) {
  float index=float(gl_InstanceID);
  float side=mod(index,2.);
  float seed=hash(index+741.);
  float front=hash(index+81.);
  float grain=hash(index+634.);
  float z=hash(index+177.);
  float direction=sign(phase);
  float lag=phase>0.?1.-front:front;
  float start=.023+.34*lag+.125*seed;
  float end=.66+.26*lag+.075*seed;
  float f=smoothstep(start,end,abs(phase));
  float emerge=smoothstep(.0,.27,f);
  float arc=sin(f*3.14159265);
  float gap=clearway.w;

  // The leading cubes leave first and reach the new model first.
  // Increasing scroll advances their positions *down* the screen as
  // well as down the document. There is no wrapping or random respawn.
  float travelY=viewport.y*(.075+.85*progress+1.23*(front-.5));
  float aim=travelY+.032*viewport.y*sin(seed*6.28+6.28*progress);
  float py=mix(anchor.y,aim,f)+direction*arc*viewport.y*(.127+.071*grain);
  // A reload between two scenes may show only the two streams. Feed
  // them from above, respecting the actual gutters at every height.
  float fill=1.;
  if(entrance<1.){
    float wait=.30*sat(aim/viewport.y)+.105*seed;
    fill=smoothstep(wait,wait+.58,entrance);
    py-=(1.-fill)*viewport.y*(.17+.22*z);
    emerge*=smoothstep(0.,.56,fill);
  }
  float angle=progress*7.1-front*6.33+side*1.93;
  float thread=step(.64,grain);
  float spine=sin(angle*1.43+3.14159*thread);
  float section=mix(.098,.28,grain)*cos(seed*6.28+angle*.74);
  float px=gap*(.492+.236*spine+section);
  float edge=mix(clearway.y,clearway.z,side);
  float openAbove=1.-smoothstep(clearway.x-viewport.y*.235,clearway.x,py);
  float openBelow=smoothstep(edge,edge+viewport.y*.22,py);
  float room=max(openAbove,openBelow);
  float wing=sin(progress*3.14159);
  float spray=.405+.234*sin(angle+seed*5.82)+.26*grain;
  float spread=room*min(viewport.x*.27,450.)*spray*(.63+.37*wing);
  float rad=(2.55+9.7*z*z)*clamp(viewport.x/1320.,.51,1.08);
  rad*=.78+.43*arc+.47*room;
  rad=min(rad,gap*.45+room*5.);
  float pad=rad*.93+1.;
  px=clamp(px,pad,max(pad,gap-pad));
  float lane=mix(px,viewport.x-px,side);
  float drift=lane+(1.-2.*side)*spread;
  float eddy=arc*(seed-.5)*min(viewport.x*.23,300.);
  float pxHome=mix(anchor.x,drift,smoothstep(.0,.91,f))+eddy;
  float x=mix(lane,pxHome,room);
  float alpha=emerge*(.39+.55*z)*(.79+.21*sin(11.*seed+angle));
  // The FAQ occupies one bank. Only the coast opposite it can emit or
  // receive cubes. The outside strand evaporates into its far margin.
  if(canvas.w>0. && side>.5) {
    x=mix(lane,x,smoothstep(.8,1.,f));
    alpha*=smoothstep(.41,.92,f);
  }
  vec2 pos=vec2(x,py);
  float size=rad*(.53+.47*emerge)*sqrt(fill);
  vec3 box=(corner-.5)*size;
  box.xz=rot(.43+3.14*seed+1.7*progress)*box.xz;
  box.yz=rot(-.54+.38*spine+2.*arc)*box.yz;
  box.xy=rot(.52*spine+arc*(grain-.5)*3.4+2.3*(1.-fill))*box.xy;
  position=vec3(pos,0.)+box;
  gl_Position=vec4(2.*position.x/viewport.x-1.,1.-2.*position.y/viewport.y,0.,1.);
  tone=vec4(.306+.308*z,0.,z,alpha);
}
`,
  scatterGLSL = `
  float scatter=0.;
  float spin=0.;
  if(!isFlight && abs(phase)>.001){
    float rim=phase>0.?sat(center.y/H):1.-sat(center.y/H);
    float length3=max(longest,extrusion);
    float tier=smoothstep(17.,74.,length3);
    float ripple=.045*sin(center.x*.021+depth*5.)+.027*sin(center.y*.032-center.x*.009);
    float delay=.27*rim+.278*random+.064*tier+ripple;
    scatter=smoothstep(max(0.,delay),delay+.351,abs(phase));
    if(min(size.x,size.y)>113.){
      // The lake is a single foundation underneath thousands of ripples.
      // Keep its waterline level while those ripples come loose.
      opacity*=1.-smoothstep(.09,.68,abs(phase));
      scatter=0.;
    }
    float grain=hash(instance+235.);
    float drift=hash(instance+485.);
    float bend=.52*sin(.014*center.y+depth*4.)+.34*(grain-.5);
    float radial=tanh((center.x/W-.5)*6.+bend);
    float wind=sin(2.8*scatter+5.83*drift+center.y*.014);
    float spread=min(.174*W,285.);
    // Telescope the long supports into cubes *before* they can rotate.
    // This also handles deep through-columns behind the whale's skin.
    float fold=smoothstep(0.,mix(.69,.22,tier),scatter);
    float loose=smoothstep(.23*tier,.995,scatter);
    float block=min(longest,3.1+6.3*grain);
    size=mix(size,vec2(block),fold);
    extrusion=mix(extrusion,block,fold);
    center.x+=loose*(radial*spread*(.27+.61*drift)+.21*spread*wind);
    center.y+=loose*sign(phase)*(61.+139.*grain+46.*wind);
    rotate+=(random-.5)*6.8*loose;
    spin=loose*4.1*drift;
    opacity*=(1.-smoothstep(.22,.95,scatter))*(1.-.36*loose);
    if(flares)opacity*=1.-smoothstep(.01,.39,scatter);
    if(opacity<.002){
      gl_Position=vec4(-4.,0.,0.,1.);
      gl_PointSize=1.;
      return;
    }
  }
`,
  brushInteractionGLSL = `
  vec2 behind=trail-tip.xy;
  float moving=tip.w;
  float power=tip.z;
  vec2 contact=mix(tip.xy,trail,.24);
  vec2 pull=clamp(-behind/197.,vec2(-1.),vec2(1.));
  float widthFactor=clamp(W/1480.,.61,1.2);
  vec2 range=vec2(207.*widthFactor,237.);
  float local=power*falloff(center-contact,range);
  float wake=power*falloff(center-trail,range*vec2(.77,1.23));
  float surge=power*(1.-power)*4.;
  float loose=0.;
  float energy=local;
  float yaw=.0;
  float pitch=.0;
  float roll=.0;
  vec2 shift=vec2(0.);
  float magnify=1.;
  bool solid=false;

  if(rig==${Rig.summit}){
    // Lift adjacent columns on the same fold. The terraces are anchored
    // at the foot; a second ridge follows behind the first one.
    float xd=(center.x-contact.x)/widthFactor;
    float sweep=contact.x+.28*behind.x;
    float ridge=power*falloff(vec2(xd,(center.y-contact.y)*.7),vec2(218.,388.));
    float crest=power*falloff(vec2(center.x-sweep,center.y-contact.y),vec2(110.*widthFactor,485.));
    float spur=.66+.34*sin(center.x*.042+z*.039);
    float ledge=clamp((pivot.y-voxel.y)/356.,0.,1.);
    float growth=(83.*ridge+121.*crest*(.41+.59*spur))*(1.+.23*moving);
    float room=max(0.,voxel.y-79.);
    voxel.y-=room*(1.-exp(-1.35*growth*ledge/max(room,1.)));
    voxel.x+=(pull.x*52.+(contact.x-center.x)*.24)*ridge*ledge;
    voxel.z+=ridge*(27.+24.*spur)*ledge;
    energy=max(ridge,crest);
    yaw=.087+.14*eye.x+.21*power*clamp((contact.x-pivot.x)/319.,-1.,1.);
    pitch=.19+.061*power+.06*eye.y;
    solid=true;
  } else if(rig==${Rig.foothill}){
    // The fast front builds a steep peak; the slower ridge trails the
    // stroke, giving the growing range several connected summits.
    float axis=pivot.x+z*.32;
    float dx=(axis-tip.x)/widthFactor;
    float lead=pow(max(0.,1.-abs(dx)/316.),1.27);
    float drag=falloff(vec2(axis-trail.x,0.),vec2(228.*widthFactor,1.));
    float fold=.9+.06*sin(.054*axis-.57*scale)+.04*sin(.111*axis+.5*scale);
    float reach=power*falloff(vec2(0.,contact.y-467.),vec2(1.,413.));
    float rise=(218.*lead+132.*drag)*reach*fold*(1.-.12*scale);
    float ceiling=max(154.,(copyBox.w-canvas.x+21.)/unit);
    float copy=1.-smoothstep(copyBox.z-6.,copyBox.z+128.,pivot.x*unit);
    float room=max(0.,pivot.y-mix(164.,ceiling,copy));
    rise=room*(1.-exp(-1.36*rise/max(1.,room)));
    float ledge=1.-smoothstep(pivot.y+14.,max(772.,pivot.y+45.),voxel.y);
    voxel.y-=rise*ledge;
    voxel.xy+=vec2(-.43,.29)*voxel.z;
    energy=reach*max(lead,drag);
    ink*=1.+.59*energy;
  } else if(rig==${Rig.whale}){
    // The spine bends little at the shoulder and progressively more at
    // the tail. Body sections, pleats, eye and fins all swim on this spine.
    float u=clamp((voxel.x-pivot.x)/scale+.38,0.,1.22);
    float nearBody=power*falloff(vec2(max(0.,abs(contact.x-pivot.x)-.39*scale),
      contact.y-pivot.y),vec2(.33*scale,363.));
    float along=clamp((contact.x-pivot.x)/scale,-.5,.74);
    float sizeK=clamp(scale/698.,.52,1.17);
    float head=clamp((pivot.y-contact.y)/241.,-.91,1.);
    float depthTurn=nearBody*(.71*along+.24*pull.x);
    float flex=sin(1.1*t-u*4.9+1.32);
    float tail=smoothstep(.44,1.12,u);
    float swim=sin(t*.91-.42+u*3.8);
    voxel.y+=sizeK*(tail*(swim*55.+nearBody*(76.*flex+56.*pull.y))
      +max(c,0.)*(22.*sin(t*.92)+nearBody*51.*sin(1.59*t))
      -nearBody*49.*sin(u*4.7)+nearBody*pull.y*61.*(.45-u));
    voxel.z+=tail*nearBody*sizeK*(97.*sin(1.5*t-3.*u)-92.*pull.x);
    shift=vec2(33.*b*sin(t*.23)+pass*W*.052,
      21.*sin(t*.61)-nearBody*(58.+68.*head)+nearBody*10.*sin(1.12*t));
    shift.x+=sizeK*nearBody*(79.*along+42.*pull.x+29.);
    pitch=-.098+.09*sin(.45*t)+nearBody*(head*.27+.19*pull.y);
    yaw=.055+.077*sin(.37*t)+depthTurn;
    roll=.035*cos(t*.43)+nearBody*(.16*head-.29*along+.113*pull.y);
    // Preserve a strip of open sky between the flukes and the heading.
    float border=copyBox.x>viewport.x*.41 ? (copyBox.x-43.)/unit : W*.974;
    magnify=min(1.+nearBody*.075,(border-.024*W)/(scale*1.20));
    float lo=.022*W+.39*scale*magnify-pivot.x;
    float hi=border-.797*scale*magnify-pivot.x;
    shift.x=clamp(shift.x,lo,max(lo,hi));
    shift.y+=min(52.,nearBody*max(0.,-roll)*221.);
    energy=max(nearBody*.72,local);
    solid=true;
  } else if(rig==${Rig.building}){
    // Same lot-based growth as the city. A narrow band of tall roofs
    // travels through a wider neighbourhood of smaller responses.
    float seed=hash(floor(pivot.x)+depth*367.);
    float dx=(pivot.x-contact.x)/widthFactor;
    float scan=power*exp(-dx*dx*.000042)*exp(-pow(abs((pivot.y-179.-contact.y)/412.),2.));
    float reach=power*falloff(vec2(pivot.x-trail.x,pivot.y-183.-trail.y),vec2(264.*widthFactor,327.));
    float rise=(1.17*scan+.43*reach)*(.57+.85*seed);
    float h=max(0.,pivot.y-voxel.y);
    voxel.y-=min(248.,rise*(.61*h+117.*(1.-exp(-h/61.))));
    yaw=.57+eye.x*.25+scan*.24;
    pitch=.248+.081*eye.y;
    energy=max(scan,reach);
    solid=true;
  } else if(rig==${Rig.bridge} && kind!=${Motion.water}){
    // Interpolate the lift *at the vertex*. Even a hanger whose ends
    // follow different parts of the span remains attached to both.
    vec2 v=voxel.xy;
    float h=1.-smoothstep(636.,774.,v.y);
    float dx=(v.x-contact.x)/widthFactor;
    vec2 radius=vec2(248.*widthFactor,415.);
    float left=falloff(vec2(pivot.x,480.)-contact,radius);
    float right=falloff(vec2(pivot.y,480.)-contact,radius);
    float tower=power*mix(left,right,smoothstep(pivot.x,pivot.y,v.x));
    // The catenary takes its end heights from the two towers. Relax
    // the centre of the span when several lines of copy need more sky.
    if(kind==${Motion.suspension}){
      float margin=(copyBox.w-canvas.x+56.)/unit;
      float tension=mix(3.6,9.,smoothstep(332.,445.,margin));
      float u=sat((v.x-pivot.x)/(pivot.y-pivot.x));
      tower=power*(left*pow(1.-u,tension)+right*pow(u,tension));
    }
    float deck=power*exp(-dx*dx*.000011)*exp(-pow(abs((599.-contact.y)/418.),2.));
    float approach=power*falloff(vec2(v.x-trail.x,570.-trail.y),vec2(304.*widthFactor,455.));
    float upper=sat((645.-v.y)/(645.-scale));
    float build=mix(86.*deck+37.*approach,142.*tower+19.*approach,upper);
    voxel.y-=h*build;
    voxel.x+=pull.x*34.*upper*tower;
    energy=max(deck,tower*upper);
    voxel.xy+=vec2(-.68-.17*eye.x,.39+.078*eye.y)*voxel.z;
  } else if(rig==${Rig.island}){
    vec2 axis=pivot-vec2(0.,42.*scale);
    float reach=power*falloff(axis-contact,vec2(362.,355.)*max(scale,.75));
    float lateral=clamp((contact.x-axis.x)/(304.*scale),-1.,1.);
    float altitude=clamp((axis.y-contact.y)/(239.*scale),-1.,1.);
    float drift=t*(.41+.38*depth)+depth*13.;
    shift=vec2(7.*sin(.56*drift),(7.+9.*depth)*cos(drift));
    float swing=reach*(.86+.14*sin(1.14*t));
    shift.x+=scale*swing*(112.*lateral+54.*pull.x);
    shift.y-=swing*(76.+altitude*39.+23.*pull.y);
    yaw=.11+.059*eye.x+swing*(.58*lateral+.25*pull.x);
    pitch=.15+.037*eye.y+swing*(.185*altitude+.104);
    roll=swing*(.14*lateral+.081*pull.x);
    magnify=1.+.064*reach;
    // The upper courses rise with the village, while deeper stone
    // extends out of the underside as the island comes into view.
    if(kind==${Motion.still} || kind==${Motion.float}){
      float under=smoothstep(pivot.y,pivot.y+173.*scale,voxel.y);
      voxel.y+=swing*scale*under*(69.+25.*sin(.042*center.x));
    }
    if(abs(depth-.468)<.001){
      float ceiling=(copyBox.w-canvas.x+48.)/unit;
      float fit=clamp((754.-ceiling)/305.,.56,1.);
      shift.y+=28.+reach*44.;
      magnify*=fit;
    }
    energy=max(local,reach*.83);
    if(kind==${Motion.district}){
      // Move the floors through the terrace without stretching windows.
      vec2 roof=vec2(a,b-.63*c);
      float stroke=power*falloff(roof-contact,vec2(103.*widthFactor,235.));
      float echo=power*falloff(roof-trail,vec2(168.*widthFactor,286.));
      float limit=max(135.,(copyBox.w-canvas.x+51.)/unit);
      float allowed=max(0.,b-c-limit);
      float rise=min(allowed,scale*(105.+92.*hash(a)))*(.76*stroke+.24*echo);
      if(rect.y-rise>=b)opacity=0.;
      voxel.y=min(b,voxel.y-rise);
      energy=max(stroke,energy*.67);
    }
    solid=true;
  } else if(rig==${Rig.balloon}){
    float brush=power*falloff(pivot-contact,vec2(204.,194.));
    float edge=smoothstep(copyBox.z-100.,copyBox.z+51.,pivot.x*unit);
    float under=smoothstep(copyBox.w+27.,copyBox.w+195.,pivot.y*unit+canvas.x);
    shift=brush*vec2(46.*pull.x+56.*(1.-under),-125.*max(edge*.39,under));
    yaw=.27*eye.x+brush*(.87*pull.x+.51);
    roll=.28*brush*pull.x;
    magnify=1.+.28*brush;
    energy=brush;
    solid=true;
  } else if(rig==${Rig.coast} || rig==${Rig.lighthouse}){
    // Lift the promontory as a whole. The lantern room, lens, light cone
    // and cap share the exact final course of the masonry.
    float island=power*falloff(pivot-vec2(0.,104.*scale)-contact,vec2(282.,302.)*max(.78,scale));
    float beam=power*falloff(pivot-vec2(0.,191.*scale)-contact,vec2(202.,268.)*max(.84,scale));
    float above=kind==${Motion.beacon}?1.:sat((pivot.y-voxel.y)/(181.*scale));
    float base=kind==${Motion.beacon}?1.:sat((761.-voxel.y)/(761.-pivot.y));
    // Use the open side of the heading for the rising lantern. On a
    // tablet with a long translation keep the whole tower below the type.
    float ceiling=max(95.,(copyBox.w-canvas.x+56.)/unit);
    float room=clamp(pivot.y-ceiling-274.*scale,0.,203.);
    float gap=max(0.,(copyBox.z+85.)/unit-pivot.x);
    float space=canvas.w/unit-pivot.x-211.*scale;
    float sideRoom=smoothstep(gap,gap+45.,space)*(1.-smoothstep(122.,169.,gap));
    float stepOut=sideRoom*max(78.*scale,gap);
    float travel=smoothstep(0.,.78,island);
    float lift=smoothstep(.56,1.,travel);
    float extra=sideRoom*lift*max(0.,197.*scale-room);
    float rise=(room+extra)*.68;
    if(rig==${Rig.lighthouse}){
      voxel.y-=rise*beam*above;
      voxel.x+=beam*above*(24.*pull.x+.132*(contact.x-pivot.x));
      yaw=.17+beam*.35*pull.x;
      solid=true;
    }else{
      float side=max(pivot.x-center.x,center.x-pivot.x-103.*scale);
      voxel.y-=local*base*42.*smoothstep(55.*scale,121.*scale,side);
      voxel.xy+=vec2(-.42,.26)*voxel.z;
    }
    // Distribute the horizontal travel across the width of the headland,
    // keeping its basalt columns plumb and the lighthouse on its footing.
    float bank=rig==${Rig.lighthouse}?1.:smoothstep(-45.,pivot.x-52.*scale,voxel.x);
    float ledge=rig==${Rig.coast}?max(0.,voxel.x-pivot.x-119.*scale):0.;
    float lean=max(0.,stepOut*travel*bank-ledge*.63);
    shift+=vec2(lean,-base*island*(room+extra)*.32);
    energy=max(island,beam);
  } else if(rig==${Rig.cloud}){
    float reach=power*falloff(pivot-contact,vec2(267.,202.));
    shift=vec2(66.*pull.x,-56.)*reach*scale;
    shift.y-=local*(24.+26.*random)*scale;
    yaw=.205+eye.x*.12+reach*pull.x*.33;
    pitch=.178+.067*eye.y;
    energy=max(reach*.5,local);
    solid=true;
  } else if(rig==${Rig.cable}){
    float lift=power*falloff(vec2(voxel.x-contact.x,603.-contact.y),vec2(279.*widthFactor,263.));
    voxel.y-=lift*101.*(1.-smoothstep(668.,813.,voxel.y));
    energy=lift;
    voxel.xy+=voxel.z*vec2(-.51,.31);
  } else {
    voxel.xy+=voxel.z*vec2(-.51-.11*eye.x,.31+.064*eye.y);
    if(rig==${Rig.grove}){
      float rise=power*falloff(pivot-contact,range*1.1);
      float crown=clamp((pivot.y-voxel.y)/max(1.,scale),0.,1.);
      voxel.y-=rise*crown*(.64*scale+27.);
      voxel.x+=rise*crown*pull.x*scale*.25;
    }else if(kind==${Motion.water} || kind==${Motion.float}){
      shift.y-=local*(kind==${Motion.water}?28.:41.);
      shift.x+=pull.x*local*23.;
    }else if(kind==${Motion.wing}){
      shift-=local*vec2(32.*sign(contact.x-center.x),81.);
    }
  }
  if(solid){
    voxel.xy-=pivot;
    voxel.xz=rot(yaw)*voxel.xz;
    voxel.yz=rot(-pitch)*voxel.yz;
    voxel.xy=rot(roll)*voxel.xy*magnify+pivot;
  }
  voxel.xy+=shift;
  voxel.y-=pulse*energy*25.;

  // Only physical pieces of the outer skin come free. As the brush slows
  // the wake closes and the same pieces key into their new raised sockets.
  if(power>.001 && rig!=0 && ink>0. && kind!=${Motion.water} &&
     kind!=${Motion.beacon} && kind!=${Motion.train} && kind!=${Motion.rotor} &&
     kind!=${Motion.district} && rig!=${Rig.balloon}){
    float mask=rig==${Rig.whale} ? (extrusion<size.x*.76 ? (c<0.?1.:.21) : 0.) : 1.;
    float small=step(longest,39.)*step(1.49,min(size.x,size.y));
    float seed=hash(instance+185.);
    float ribbon=sin(5.*random+center.x*.017+center.y*.012-t*1.87);
    float peel=smoothstep(.65,.99,random)*small;
    if(rig==${Rig.bridge} || rig==${Rig.cable} ||
       rig==${Rig.lighthouse} || rig==${Rig.building}) mask=0.;
    if(rig==${Rig.foothill})mask*=.65;
    if(rig==${Rig.island} && center.y<pivot.y)mask*=.09;
    if(rig==${Rig.island} && (kind==${Motion.fall}||kind==${Motion.spindrift}))mask=0.;
    if(rig==${Rig.coast} && center.x>pivot.x && center.y<pivot.y)mask=0.;
    float carry=max(wake,local*.84)*(.15+1.12*moving)+.88*surge*energy;
    loose=sat(peel*mask*carry*(.74+.32*ribbon));
    vec3 tile=(corner-.5)*min(13.,3.+longest*.63);
    tile.xy=rot(random*6.28+loose*3.8)*tile.xy;
    tile.yz=rot(seed*6.28+loose*3.3)*tile.yz;
    vec3 towards=vec3(vec2(pull.x*114.+(seed-.5)*163.+34.*ribbon,
       -86.-125.*seed+51.*pull.y+42.*ribbon),96.+124.*seed);
    voxel+=(towards+tile-vec3((corner.xy-.5)*size,(corner.z-.5)*extrusion))*loose;
  }
  light=vec2(energy,loose);
`,
  clearanceGLSL = `
uniform vec4 canvas;
float clearance(vec2 screen){
  float horizon=(screen.y-canvas.x)/canvas.y;
  float mask=smoothstep(.026,.112,horizon)*(1.-smoothstep(.839,.999,horizon));
  if(canvas.w>0.)mask*=1.-smoothstep(canvas.w-112.,canvas.w,screen.x);
  return mask;
}
`,
  albedoGLSL = `
vec3 albedo(int rig,int kind,float ink){
  int material=int(surface.y);
  vec3 gold=vec3(1.,.65,.21);
  vec3 pearl=vec3(1.,.88,.64);
  vec3 slate=vec3(.12,.26,.39);
  vec3 lagoon=vec3(.045,.82,.79);
  if(material==${Material.glass})return vec3(.026,.08,.14);
  if(material==${Material.water} || kind==${Motion.foam})
    return mix(lagoon,vec3(.84,1.,1.),ink<0.?.91:sat(ink));
  if(material==${Material.lamp} || ink<0.)return mix(gold,pearl,.44);
  if(kind==${Motion.water})return mix(vec3(.05,.41,.72),lagoon,sat(ink*3.));
  if(material==${Material.foliage})
    return mix(vec3(.02,.29,.3),vec3(.38,.78,.33),sat(1.2-ink*1.76));
  if(rig==${Rig.whale}){
    // The model stores the longitudinal section and its shaded belly.
    float back=smoothstep(.29,.45,ink);
    float wave=.5+.5*sin(9.*motion.y+.027*rect.y);
    vec3 blue=mix(vec3(.031,.14,.49),lagoon,.07+.5*wave);
    return mix(vec3(.52,.79,.97),blue,back);
  }
  if(rig==${Rig.cloud} || kind==${Motion.wing})
    return mix(vec3(.53,.63,.91),pearl,sat(.58+(joint.z-rect.y)/85.-ink));
  if(rig==${Rig.bridge} || rig==${Rig.cable}){
    if(kind==${Motion.suspension} || kind==${Motion.train})return gold;
    return mix(vec3(.32,.075,.064),vec3(1.,.49,.16),sat(.96-ink));
  }
  if(rig==${Rig.lighthouse} || rig==${Rig.balloon})
    return mix(pearl,vec3(.93,.22,.095),smoothstep(.24,.43,ink));
  if(material==${Material.snow})return vec3(.93,.95,1.);
  if(material==${Material.stone}){
    if(rig==${Rig.island}){
      float rim=smoothstep(-18.,34.,(joint.z-rect.y)/joint.w);
      return mix(vec3(.24,.22,.31),vec3(.15,.64,.39),rim);
    }
    float ridge=smoothstep(275.,620.,joint.z-rect.y);
    return mix(slate,vec3(.35,.49,.77),ridge);
  }
  if(kind==${Motion.district} || rig==${Rig.building})
    return mix(slate,vec3(.19,.7,.78),hash(floor(joint.y+motion.y)));
  if(rig==${Rig.island} || kind==${Motion.float})
    return mix(pearl,vec3(.87,.25,.1),smoothstep(.28,.48,ink));
  return paint.y<.04 ? gold : slate;
}
`,
  landscapeVertexShader = `#version 300 es
${cinemaCoordinates}
${cityLots}
${pigmentVertex}
layout(location=0) in vec4 rect;
layout(location=1) in vec4 paint;
layout(location=2) in vec4 motion;
layout(location=3) in vec4 joint;
layout(location=4) in vec2 surface;
uniform vec2 viewport;
uniform float elapsed;
uniform float illumination;
uniform float quiet;
uniform vec4 canvas;
uniform vec4 copyBox;
uniform bool isFlight;
uniform bool flares;
uniform int terrainPass; // 0: single pass, 1: solid rock, 2: remaining surfaces
uniform float firstInstance;
uniform float night;
uniform vec4 tip; // contact in model units, pressure, speed
uniform vec2 trail;
uniform float density;
out vec4 tone;
out vec3 position;
out vec2 light;
out vec3 cell;
const float H=${ART_HEIGHT}.;
float falloff(vec2 delta,vec2 extent){
  vec2 q=delta/extent;
  return exp(-dot(q,q));
}
${flightCarryGLSL}
${albedoGLSL}
void main(){
  pigment=vec3(0.);
  reveal=0.;
  int rig=int(joint.x);
  vec3 corner=vec3(gl_VertexID&1,(gl_VertexID>>1)&1,gl_VertexID>>2);
  if(flares)corner=vec3(.5,.5,1.);
  float instance=flares?float(gl_VertexID):firstInstance+float(gl_InstanceID);
  vec3 vertex=corner;
  if(isFlight)corner=vec3(.5,.5,1.);
  cell=corner;
  float t=elapsed;
  float W=canvas.z;
  float depth=paint.y;
  float ink=paint.x;
  float extrusion=paint.z;
  float opacity=paint.w;
  vec2 center=rect.xy+rect.zw*.5;
  vec2 size=rect.zw;
  float random=hash(instance+6.);
  float rotate=0.;
  float unit=canvas.y/H;
  float path=(viewport.y*.5-canvas.x-canvas.y*.5)/max(canvas.y,viewport.y*.81);
  float pass=path*quiet;
  float a=motion.y,b=motion.z,c=motion.w;
  int kind=int(motion.x);
  vec2 pivot=joint.yz;
  float scale=joint.w;
  float z=surface.x;
  light=vec2(0.);
  if(isFlight && abs(phase)>=1.){
    carry(vec2(0.),vertex);
    return;
  }
  if(isFlight && city){
    // Choose a real lot on the corresponding bank. Reuse the city layout's
    // off-axis projection, including the portrait crop and pointer.
    float id=float(gl_InstanceID);
    float edge=mix(6.,15.,portrait);
    float lane=floor(mix(edge,32.,sq(hash(id+25.))));
    float slot=64.*floor(hash(id+147.)*9.)+mix(lane,63.-lane,mod(id,2.));
    if(id<2.)slot=landmark(1.-id);
    vec3 block;
    panorama=phase<0.?1.:0.;
    vec3 roof=lot(slot,block);
    roof+=axon(vec3(0.,-block.y*(.62+.38*hash(id+453.)),0.));
    vec2 q=(roof.xy+vec2(eye.x,-eye.y)*(.012+.105*roof.z))/(1.-.29*roof.z);
    vec2 socket=(q/vec2(aspect,1.)+.5)*vec2(viewport.x,canvas.y);
    carry(socket+vec2(0.,canvas.x),vertex);
    return;
  }
  if(kind==${Motion.wind}) {
    center+=vec2(b*sin(.19*t+a),c*cos(.32*t+a));
  } else if(kind==${Motion.water}) {
    center+=vec2(b*sin(.48*t+a),c*sin(.87*t+2.*a));
    size.x*=.87+.28*sin(1.35*t+a);
    opacity*=.76+.24*sin(1.25*t+a);
  } else if(kind==${Motion.train}) {
    center.x+=fract(a+t*b+pass*.24)*(W+c)-c*.5;
  } else if(kind==${Motion.cable}) {
    float along=fract(a+t*b+.049*pass)*1.16-.08;
    center+=vec2(along*W,659.-166.*along+56.*4.*along*(1.-along)+c);
  } else if(kind==${Motion.wing}) {
    center.x+=54.*sin(t*.32+c);
    center.y+=12.*sin(t*.78+c)+.74*abs(b)*sin(t*4.71+a);
  } else if(kind==${Motion.fall}) {
    float d=fract(t*195./b+c);
    center.y=a+d*b;
    opacity*=smoothstep(0.,.045,d)*(1.-smoothstep(.94,1.,d));
  } else if(kind==${Motion.float}) {
    center+=vec2(b*sin(.29*t+a),c*sin(.58*t+a));
  } else if(kind==${Motion.rotor}) {
    float twist=clamp((tip.x-a)/(262.*scale),-1.,1.);
    float reach=tip.z*falloff(vec2(a,b)-tip.xy,vec2(361.,297.)*scale);
    rotate=t*c+pass*.45+reach*(2.88*twist+1.7);
    float blade=smoothstep(.573,.984,entrance);
    center=vec2(a,b)+rot(rotate)*(center-vec2(a,b))*blade;
    opacity*=blade;
  } else if(kind==${Motion.beacon}) {
    float beam=tip.z*falloff(vec2(a,b)-tip.xy,vec2(242.,317.)*max(.72,c));
    float sweep=mix(cos(t*.67),tanh((tip.x-a)/63.),beam);
    float gap=center.x-a;
    center.y+=gap*beam*clamp((tip.y-b+56.)/208.,-.65,.62);
    center.x+=beam*gap*.23;
    size.x*=1.+.23*beam;
    center.x=a+(center.x-a)*sweep;
    size.x*=abs(sweep)+.05;
    opacity*=(.66+.34*sin(t*.67)+beam)*abs(sweep);
    ink=mix(.32,ink,night);
  } else if(kind==${Motion.spindrift}) {
    float d=fract(a+t*.79);
    center+=vec2((b-18.)*d,-sin(d*3.14159)*c);
    opacity*=sin(d*3.14159);
  } else if(kind==${Motion.glint}) {
    opacity*=.7+.3*sin(t*1.36+a);
  } else if(kind==${Motion.foam}) {
    float d=fract(a+t*.42);
    center.x+=d*b;
    center.y+=c*sin(d*3.14159);
    opacity*=sin(d*3.14159);
  }
  float longest=max(size.x,size.y);
  ${scatterGLSL}
  // Rock opacity is uniform across the eight corners. Once grown, reject
  // the other pass before doing the pointer deformation a second time.
  if(terrainPass!=0 && entrance>=1. && (terrainPass==1)!=(opacity>=1.)){
    gl_Position=vec4(-4.,0.,0.,1.);
    return;
  }
  vec3 piece=vec3(rot(rotate)*((corner.xy-.5)*size),(corner.z-.5)*extrusion);
  if(scatter>0.)piece.yz=rot(spin)*piece.yz;
  vec3 voxel=vec3(center,z-.5*extrusion)+piece;
  ${brushInteractionGLSL}
  ${entranceRevealGLSL}
  // During entry the growth wave also changes the columns' opacity.
  if(terrainPass!=0 && entrance<1. && (terrainPass==1)!=(opacity>=1.)){
    gl_Position=vec4(-4.,0.,0.,1.);
    return;
  }
  // Off-axis camera. Nearer banks travel faster than the horizon.
  float zoom=1.+pass*(depth-.2)*.16;
  vec2 origin=vec2(.5*W,.69*H);
  voxel.xy=origin+(voxel.xy-origin)*zoom;
  voxel.xy+=eye*vec2(18.,10.)*(depth-.2);
  voxel.xy+=pass*vec2((depth-.35)*47.,(.39-depth)*135.);
  if(isFlight) {
    carry(voxel.xy*unit+vec2(0.,canvas.x),vertex);
    return;
  }
  position=voxel;
  // Local Z orders the visible faces. Break ties between coplanar details
  // with their creation order so windows stay on the wall without shimmer.
  float order=(depth-.5)*3800.+voxel.z+instance*.0009;
  if(flares){
    float radius=rig==${Rig.cable}?79.:rig==${Rig.lighthouse}?202.:133.;
    gl_PointSize=clamp(unit*density*radius*(1.+.38*light.x),1.,266.);
    opacity*=.84+.13*cos(t*1.83+random*8.);
  }
  vec2 screen=voxel.xy*unit+vec2(0.,canvas.x);
  if(tipLight.z>0. && !flares){
    pigment=albedo(rig,kind,ink);
    // Use the same contact field that bends the spine, lifts the crags
    // and tensions the cables. A moving surface can leave the pointer.
    float influence=light.x;
    if(rig==${Rig.bridge} || rig==${Rig.cable}){
      float span=abs(voxel.x-contact.x)/widthFactor;
      influence=max(influence,power*bell(span/415.)*bell((contact.y-511.)/378.));
    }
    if(rig==${Rig.whale})influence*=1.33;
    // Background layers collect reflected light without flattening the
    // contrast between the landmark and the distant shore.
    float layer=rig==0?.45:rig==${Rig.building}?.72:1.;
    float contactLight=smoothstep(.10,.88,influence);
    float direct=revealAt(screen,screen);
    reveal=max(contactLight,direct*.62)*layer;
    if(illumination<1. && reveal>0.){
      // Run along a spine or a cable, but climb terraces from below.
      bool span=rig==${Rig.whale} || rig==${Rig.bridge} || rig==${Rig.cable};
      vec2 offset=center-tip.xy;
      float delay=span ? abs(offset.x)/max(540.,.44*W) :
        (abs(offset.x)*.63+max(0.,-offset.y))/455.;
      float arrival=illumination*1.24-min(1.,delay+.045*random);
      pigment=mix(vec3(1.,.76,.32),pigment,smoothstep(.05,.23,arrival));
      reveal*=smoothstep(-.06,.13,arrival);
    }
    reveal=max(reveal,front(length(screen-LIGHT_WAVE.xy)));
  }
  tone=vec4(mix(ink,.48,scatter*.65),surface.y,depth,opacity);
  gl_Position=vec4(2.*screen.x/viewport.x-1.,1.-2.*screen.y/viewport.y,-order*.00032,1.);
}
`,
  landscapeFragmentShader = `#version 300 es
precision highp float;
in vec4 tone;
in vec3 position;
in vec2 light;
in vec3 cell;
uniform bool isFlight;
uniform bool flares;
uniform float night;
uniform vec2 viewport;
uniform vec2 eye;
uniform vec4 tip;
uniform float density;
${clearanceGLSL}
${pigmentFragment}
layout(location=0) out vec4 color;
void main(){
  paintLayer=vec4(0.);
  if(flares){
    vec2 p=(gl_PointCoord-.5)*2.;
    float r=length(p);
    vec2 screen=vec2(gl_FragCoord.x/density,viewport.y-gl_FragCoord.y/density);
    vec2 q=abs(mat2(.873,.488,-.488,.873)*p);
    float crossLight=.51*exp(-abs(p.y)*125.-abs(p.x)*4.2)
       +.26*exp(-min(q.x,q.y)*106.-max(q.x,q.y)*7.5);
    float core=exp(-r*r*1350.)+.38*exp(-r*r*81.);
    float halo=core+crossLight+.079*exp(-r*r*5.2);
    float a=clamp(halo*tone.w*(1.+light.x)*(1.-smoothstep(.6,1.,r)),0.,1.);
    a*=clearance(screen);
    color=vec4(mix(vec3(1.),vec3(1.,.93,.79),night*.68)*a,a);
    return;
  }
  vec3 normal=cross(dFdx(position),dFdy(position));
  vec3 N=normal*inversesqrt(max(1e-10,dot(normal,normal)));
  if(N.z<0.)N=-N;
  float opacity=tone.w;
  if(opacity<.003)discard;
  vec3 key=normalize(vec3(-.57+.33*eye.x,-.78-.19*eye.y,.58));
  float sun=max(0.,dot(key,N));
  float ink=tone.x;
  if(isFlight){
    opacity*=smoothstep(16.,86.,position.y)*(1.-smoothstep(viewport.y-46.,viewport.y,position.y));
    vec3 day=vec3(250.,251.,252.)/255.-vec3(.645,.622,.569)*ink*(1.29-.64*sun);
    vec3 dark=vec3(22.,23.,26.)/255.+vec3(.655,.683,.737)*ink*(.56+.78*sun);
    color=vec4(mix(day,dark,night)*opacity,opacity);
    return;
  }

  // Let the turning faces and individual lifted blocks catch the light.
  vec2 delta=position.xy-tip.xy;
  float near=tip.z*exp(-dot(delta,delta)*.000021);
  float silver=max(0.,dot(N,normalize(vec3(.47-.28*eye.x,-.74,.54))));
  int material=int(tone.y);
  float gloss=material==${Material.metal} ? .84 :
              material==${Material.snow} ? .62 : material==${Material.skin} ? .72 : .33;
  float keyLight=.46*sun+.29*silver+.25*max(0.,-N.y);
  float edge=pow(max(0.,1.-abs(N.z)),2.);
  float shine=gloss*(pow(silver,6.)*.36+edge*.24+near*.18);
  float ripple=light.x*.13+light.y*.47;
  float body=clamp(ink,0.,1.);
  vec3 band=min(cell,1.-cell);
  // The two coordinates on a face vary; the third is constant. Avoid
  // hairlines and aliasing on elements already smaller than a pixel.
  vec3 pixels=band/max(fwidth(cell),vec3(.00001));
  vec3 aa=step(vec3(.0001),fwidth(cell));
  float rim=1.-smoothstep(.05,.76,min(min(pixels.x+2.*(1.-aa.x),pixels.y+2.*(1.-aa.y)),pixels.z+2.*(1.-aa.z)));
  float seam=rim*(material==${Material.skin}?.13:material==${Material.stone}?.076:.036);
  float value=body*(1.13-.57*keyLight);
  float day=1.-1.19*value+body*(shine+.22*ripple+seam);
  if(material==${Material.snow})day+=.07;
  if(material==${Material.foliage})day-=.044;
  float dark=body*(.71+.65*keyLight+shine+seam)+ripple*min(.74,body*2.);
  if(material==${Material.snow})dark+=.35;
  if(material==${Material.glass}){day=.014; dark=.061;}
  if(ink<0.){
    day=.97;
    dark=.12+.88*abs(ink);
  }
  float base=clamp(mix(day,dark,night),.016,1.);
  vec3 colorBank=mix(vec3(.91,.954,1.),vec3(1.,.961,.887),ink<0.? .94 : .15+near*.46);
  color=vec4(colorBank*base*opacity,opacity);
  paintLayer=blockPaint(opacity);
  if(reveal>.001){
    // Glancing sunlight runs across the exposed facets as the model rises.
    float top=max(0.,-N.y);
    float glint=pow(silver,5.);
    float bandPhase=.022*position.y+.009*position.x-.015*position.z;
    float crest=pow(.5+.5*cos(bandPhase+LIGHT_WAVE.w*1.94),10.);
    float sunlit=clamp(.69*top+.42*glint+.29*rim*top,0.,1.);
    float diffuse=.26+.53*sun+.23*body+.28*silver;
    vec3 surfaceColor=pigment*diffuse;
    vec3 dawn=vec3(1.,.68,.29);
    float fleck=(.16+.74*crest)*sunlit;
    surfaceColor=mix(surfaceColor,dawn,.25*sunlit);
    surfaceColor+=dawn*(.89*fleck+.19*rim*glint);
    if(material==${Material.snow})
      surfaceColor=mix(vec3(.38,.56,.87),vec3(1.,.82,.57),min(1.,.77*top+.52*sun+.29*crest));
    if(material==${Material.skin}){
      float caustic=.5+.5*sin(.044*position.x+.063*position.y+LIGHT_WAVE.w*2.);
      surfaceColor+=vec3(.12,.87,1.)*crest*(.19+.65*top)*caustic;
    }
    if(ink<0. || material==${Material.water})surfaceColor=pigment;
    surfaceColor=mix(surfaceColor,vec3(1.,.81,.38),light.y);
    paintLayer.rgb=clamp(surfaceColor,0.,1.)*paintLayer.a;
  }
}
`,
  landscapePrintFragmentShader = `#version 300 es
precision highp float;
uniform sampler2D film;
uniform sampler2D tight;
uniform sampler2D soft;
uniform sampler2D wide;
uniform vec2 viewport;
${clearanceGLSL}
uniform float cardInset;
uniform vec4 tip;
uniform vec4 lamps;
uniform float dark;
uniform float bloom;
in vec2 tex;
out vec4 color;
${silverPrint}

void main(){
  vec2 screen=vec2(tex.x,1.-tex.y)*viewport;
  float horizon=(screen.y-canvas.x)/canvas.y;
  float mask=clearance(screen);
  if(cardInset>0.){
    // Clip the drifting banks to the inside of the real rounded card.
    vec2 halfSize=vec2(viewport.x*.5-cardInset,canvas.y*.5);
    vec2 local=screen-vec2(viewport.x*.5,canvas.x+halfSize.y);
    vec2 corner=abs(local)-halfSize+16.;
    float edge=length(max(corner,vec2(0.)))-16.;
    mask=1.-smoothstep(-1.6,-.2,edge);
  }
  if(mask<=0.){color=vec4(0.);return;}
  vec2 p=vec2(tex.x,horizon);
  vec2 scale=vec2(viewport.x/canvas.y,1.);
  vec2 a=(p-lamps.xy)*scale;
  vec2 b=(p-lamps.zw)*scale;
  float hover=tip.z*spot((p*scale-tip.xy/${ART_HEIGHT}.)*3.9);
  float mainLight=spot(a*3.);
  float key=.67+.255*mainLight+.19*spot(b*3.2);
  float illumination=key+(.36+.19*tip.w)*hover;
  vec4 plate=texture(film,tex);
  if(cardInset>0.)mask*=plate.a;
  vec3 rgb=develop(plate,texture(tight,tex),texture(soft,tex),texture(wide,tex),
    a,b,mainLight,illumination,hover);
  // Blend the fine edge information from the undiffused negative back
  // into the print. Faint masonry joints survive even on a white page.
  float fresnel=dot(plate.rgb,vec3(.29,.53,.18));
  vec3 chalk=vec3(250.,251.,252.)/255.-vec3(.72,.695,.636)*max(plate.a-fresnel,0.);
  vec3 slate=vec3(22.,23.,26.)/255.+vec3(.60,.633,.708)*fresnel;
  rgb=mix(rgb,mix(chalk,slate,dark),mix(.5,.33,dark));
  rgb=prismLight(rgb,plate,screen,viewport,cardInset>0.?.76:1.,true);
  if(cardInset>0.) {
    // Clouds rise out of the card surface in both themes.
    vec3 card=mix(vec3(1.),vec3(30.,31.,35.)/255.,dark);
    vec3 base=mix(vec3(250.,251.,252.),vec3(22.,23.,26.),dark)/255.;
    rgb=card+(rgb-base)*mix(.91,1.58,dark);
  }
  color=vec4(rgb*mask,mask);
}
`;
function drawSkyline(model, baseY, plane, ink, scale) {
  let width = model.width,
    rand = model.random,
    unit = scale * model.unit,
    pitch = 24 * unit;
  model.plane = plane;
  for (let x = -80; x < width + 70; x += pitch) {
    let centerDist = 2 * Math.abs(x / width - 0.5),
      heightFactor = 0.69 * bell((centerDist - 0.86) * 6) + 0.39 * centerDist,
      height = snap(
        unit * (25 + (rand() ** 2 * 0.76 + 0.48) * 235 * heightFactor + 52 * rand()),
        6,
      ),
      boxWidth = unit * (16 + 24 * rand()),
      boxDepth = ink * (0.733 + 0.339 * rand()),
      topY = baseY - height;
    model.rig(Rig.building, x + boxWidth / 2, baseY, boxWidth);
    model.box(x, topY, boxWidth, height, boxDepth, 13 * unit);
    model.box(
      x,
      topY,
      Math.max(2.4 * unit, 0.16 * boxWidth),
      height,
      1.16 * boxDepth,
      5 * unit,
    );
    model.box(
      x + 0.81 * boxWidth,
      topY,
      Math.max(2.2 * unit, 0.19 * boxWidth),
      height,
      0.8 * boxDepth,
      8 * unit,
    );
    model.box(
      x - 1.4 * unit,
      topY,
      boxWidth + 2.8 * unit,
      3.2 * unit,
      0.9 * boxDepth,
      15 * unit,
    );
    for (let colX = 0; colX < boxWidth / unit - 6; colX += 7) {
      for (let rowY = 6; rowY < height / unit - 6; rowY += 11) {
        if (rand() > 0.54) {
          continue;
        }
        let isLitWindow = rand() > 0.84;
        model.box(
          x + (colX + 3) * unit,
          topY + rowY * unit,
          3.4 * unit,
          5 * unit,
          isLitWindow ? -0.826 : 0.32 * boxDepth,
          unit,
          isLitWindow ? 0.78 : 0.61,
        );
      }
    }
    let roofTop = topY,
      roofX = x,
      roofWidth = boxWidth,
      tiers = 1 + Number(rand() > 0.4) + Number(rand() > 0.74);
    for (let tier = 0; tier < tiers; tier++) {
      let setback = roofWidth * (0.11 + 0.08 * rand()),
        tierHeight = Math.max(5 * unit, (height * (0.075 + 0.065 * rand())) / (1 + 0.5 * tier));
      roofX += setback;
      roofWidth -= 2 * setback;
      roofTop -= tierHeight;
      model.box(
        roofX,
        roofTop,
        roofWidth,
        tierHeight + 1,
        boxDepth * (1.01 + 0.05 * tier),
        unit * (11 - 2 * tier),
      );
      model.box(
        roofX - 1.2 * unit,
        roofTop,
        roofWidth + 2.4 * unit,
        2.6 * unit,
        0.88 * boxDepth,
        unit * (13 - 2 * tier),
      );
      model.box(
        roofX + 0.22 * roofWidth,
        roofTop + 4 * unit,
        0.5 * roofWidth,
        2.2 * unit,
        0.55 * boxDepth,
        3 * unit,
      );
    }
    let capWidth = 0.58 * roofWidth,
      capX = roofX + (roofWidth - capWidth) * 0.5;
    if (
      (model.box(capX, roofTop - 6 * unit, capWidth, 7 * unit, 0.93 * boxDepth, 9 * unit),
      model.box(
        capX - unit,
        roofTop - 7 * unit,
        capWidth + 2 * unit,
        2 * unit,
        0.78 * boxDepth,
        10 * unit,
      ),
      rand() > 0.48 &&
        (model.box(
          capX + 0.2 * capWidth,
          roofTop - 13 * unit,
          0.44 * capWidth,
          6 * unit,
          1.06 * boxDepth,
          6 * unit,
        ),
        model.box(
          capX + 0.16 * capWidth,
          roofTop - 14 * unit,
          0.52 * capWidth,
          1.8 * unit,
          0.84 * boxDepth,
          7 * unit,
        )),
      rand() > 0.56)
    ) {
      let antennaX = roofX + roofWidth * (0.34 + 0.3 * rand()),
        antennaHeight = (20 + 32 * rand()) * unit;
      model.box(
        antennaX,
        roofTop - antennaHeight - 6 * unit,
        2 * unit,
        antennaHeight,
        0.92 * boxDepth,
        unit,
      );
      model.box(
        antennaX - 3 * unit,
        roofTop - 0.62 * antennaHeight,
        8 * unit,
        1.8 * unit,
        0.86 * boxDepth,
        unit,
      );
      model.moving(Motion.glint, 0.1 * x);
      model.box(
        antennaX - unit,
        roofTop - antennaHeight - 8 * unit,
        4 * unit,
        3 * unit,
        -0.93,
        1,
      );
      model.still();
    }
  }
  model.rig();
}
function drawSuspensionCable(model, startX, endX, startY, endY, sag, scale) {
  let span = endX - startX,
    coshK = startY !== endY || model.stacked ? 0.75 : 2.46,
    norm = Math.cosh(coshK) - 1;
  for (let dx = 0; dx <= span; dx += 3) {
    let u = dx / span,
      arch = 1 - (Math.cosh((1 - 2 * u) * coshK) - 1) / norm,
      y = startY + (endY - startY) * u + sag * arch;
    model.box(startX + dx, y, 3.52, 4.2 * scale, 0.587, 3 * scale);
    model.box(startX + dx, y + 9 * scale, 3.64, 2.6 * scale, 0.419, 2 * scale);
    if (Math.round(dx / 3) % 9 == 0) {
      model.box(startX + dx, y, 2.7 * scale, 645 - y, 0.371, 1.7 * scale);
    }
  }
}
function drawBridgeTower(model, x, topY, scale) {
  let rand = model.random,
    towerHeight = 765 - topY,
    courseStep = 29 * scale;
  for (let leg = 0; leg < 2; leg++) {
    let legX = x + 36 * leg * scale,
      legTop = topY - 18 * leg * scale,
      legBottom = legTop + towerHeight;
    model.box(legX - 12 * scale, legTop - 8, 23 * scale, 13 * scale, 0.481, 11 * scale);
    model.box(legX - 7 * scale, legTop - 16, 15 * scale, 9 * scale, 0.626, 8 * scale);
    model.box(
      legX - 4 * scale,
      legTop - 22,
      6 * scale,
      6 * scale,
      -0.93,
      3 * scale,
      1,
      1,
      1 === leg ? Material.lamp : Material.metal,
    );
    let course = 0;
    for (let y = legTop; y < legBottom - 2; y += courseStep, course++) {
      let segHeight = Math.min(courseStep + 1.5, legBottom - y);
      model.box(legX - 12 * scale, y, 26 * scale, segHeight, 0.549, 13 * scale);
      model.box(
        legX - 9 * scale,
        y + 2.6 * scale,
        6 * scale,
        Math.max(2, segHeight - 5 * scale),
        0.332,
        3 * scale,
      );
      model.box(
        legX + 6.5 * scale,
        y + 2 * scale,
        5.5 * scale,
        Math.max(2, segHeight - 4 * scale),
        0.635,
        7 * scale,
      );
      model.box(
        legX - 14 * scale,
        y + segHeight - 3.4 * scale,
        30 * scale,
        4.4 * scale,
        0.664,
        15 * scale,
      );
      model.box(legX - 11 * scale, y, 24 * scale, 2.6 * scale, 0.44, 10 * scale);
      if (course % 2 == 0) {
        model.box(legX - 3 * scale, y + 9 * scale, 2.4 * scale, 4 * scale, 0.3, 2 * scale);
      }
    }
    model.box(legX - 15 * scale, legTop + 5 * scale, 31 * scale, 8 * scale, 0.664, 14 * scale);
  }
  let beamRatios = [0.08, 0.274, 0.47, 0.802];
  for (let k = 0; k < beamRatios.length; k++) {
    let beamY = topY + beamRatios[k] * towerHeight;
    if (
      (model.box(x - 4 * scale, beamY, 42 * scale, 8.5 * scale, 0.58, 14 * scale),
      model.box(x - 4 * scale, beamY, 42 * scale, 2.4 * scale, 0.42, 7 * scale),
      model.box(x - scale, beamY + 8.5 * scale, 36 * scale, 2.8 * scale, 0.667, 9 * scale),
      k + 1 < beamRatios.length)
    ) {
      let nextBeamY = topY + beamRatios[k + 1] * towerHeight;
      model.line(
        x + 6 * scale,
        beamY + 9 * scale,
        x + 32 * scale,
        nextBeamY,
        3.3 * scale,
        0.61,
        9 * scale,
      );
      model.line(
        x + 32 * scale,
        beamY + 9 * scale,
        x + 6 * scale,
        nextBeamY,
        3.3 * scale,
        0.44,
        6 * scale,
      );
      model.box(x + 4 * scale, nextBeamY - 3 * scale, 30 * scale, 3.2 * scale, 0.52, 8 * scale);
    }
  }
  model.box(x - 24 * scale, 737, 86 * scale, 39, 0.57, 22);
  model.box(x - 30 * scale, 756, 98 * scale, 22, 0.666, 20);
  for (let ripple = 0; ripple < 18; ripple++) {
    model.moving(Motion.water, x + ripple, 9, 3);
    model.box(
      x + (rand() - 0.5) * 62 * scale,
      765 + 7 * ripple,
      18 + 61 * rand() * scale,
      4,
      0.29,
      3,
      0.68 - 0.028 * ripple,
    );
  }
  model.still();
}
function drawSnowPeak(model, peakX, peakY, baseWidth, baseY, ink, seedOffset) {
  let rand = model.random,
    cell = model.compact ? 9 : ink > 0.4 ? 11 : 15,
    halfWidth = 0.5 * baseWidth,
    gridRadius = Math.ceil(halfWidth / cell),
    heightSpan = baseY - peakY,
    depthCells = Math.round(Math.min(26, (0.62 * halfWidth) / cell));
  model.rig(Rig.summit, peakX, baseY, halfWidth);
  for (let iz = -Math.round(0.69 * depthCells); iz <= depthCells; iz++) {
    let nz = iz / depthCells,
      zOffset = iz * cell;
    for (let ix = -gridRadius; ix <= gridRadius; ix++) {
      let nx = ix / gridRadius,
        vx = peakX + (ix - 0.5) * cell,
        vnz = nx + 0.19 * nz + 0.036 * Math.sin(8.2 * nz),
        radius = Math.hypot(nx, 0.91 * nz),
        angle = Math.atan2(nz, nx),
        ridgeWave = Math.cos(7 * angle + seedOffset + 0.17 * Math.sin(11 * radius)),
        detailWave = Math.sin(14 * angle + seedOffset + 0.44 * Math.sin(6 * radius)),
        profile =
          radius *
          (0.96 +
            (0.11 * ridgeWave +
              0.045 * detailWave +
              0.037 * Math.sin(21 * angle + seedOffset)) +
            0.089 * Math.sign(vnz)),
        terraceNoise =
          (11 * Math.sin(32 * nx + 6 * nz + seedOffset) + 7 * Math.cos(24 * nz - 11 * nx)) *
          clamp(6 * radius),
        surfaceY = snap(
          peakY + profile * heightSpan + terraceNoise + cell * rand() * 0.75,
          0.76 * cell,
        );
      if (surfaceY >= baseY - 6) {
        continue;
      }
      let isSnowCap =
          surfaceY <
          peakY + heightSpan * (0.28 + 0.139 * ridgeWave + 0.071 * detailWave + 0.062 * rand()),
        columnInk =
          ink *
          (vnz > 0 ? 0.97 : 0.62) *
          (0.86 + 0.11 * detailWave + 0.18 * rand()) *
          (1 - 0.35 * clamp((radius - 0.4) * 1.7)),
        columnHeight = cell * (0.76 + 0.61 * rand());
      model.box(
        vx,
        surfaceY + 0.6 * columnHeight,
        cell + 1,
        baseY - surfaceY + cell,
        columnInk,
        cell + 1,
        1,
        zOffset,
        Material.stone,
      );
      let topInk = isSnowCap ? columnInk * (0.24 + 0.24 * rand()) : 0.83 * columnInk;
      if (
        (model.box(
          vx - 0.1,
          surfaceY,
          cell + 1.2,
          columnHeight,
          topInk,
          cell + 1.7,
          1,
          zOffset + 0.5,
          isSnowCap ? Material.snow : Material.stone,
        ),
        rand() > 0.68)
      ) {
        let flakeSize = cell * (0.31 + 0.48 * rand());
        model.box(
          vx + rand() * (cell - flakeSize),
          surfaceY - 0.68 * flakeSize,
          flakeSize,
          flakeSize,
          0.79 * topInk,
          flakeSize,
          1,
          zOffset - rand() * (cell - flakeSize),
          Material.snow,
        );
      }
    }
  }
  model.rig();
}
function drawForestRidge(model, side, profile, baseY, spanRatio, ink, treeHeight) {
  let rand = model.random;
  for (let i = -50; i < model.width * spanRatio; i += 10) {
    let u = i / (model.width * spanRatio),
      x = side < 0 ? i : model.width - i - 10,
      topY = snap(profile(u) + 8 * rand(), 6),
      shade = ink * (0.83 + 0.22 * rand() + 0.12 * Math.sin(0.033 * i)),
      bottomY = baseY + 7 * Math.cos(0.035 * i) + snap(8 * rand());
    model.box(x, topY, 10.75, bottomY - topY, shade, 9);
    for (let k = 0; k < 5; k++) {
      let ledgeY = topY + 14 * Math.floor(rand() * (baseY - topY) * 0.068);
      model.box(
        x,
        ledgeY,
        4 + 8 * rand(),
        Math.min(bottomY - ledgeY, 15 + 34 * rand()),
        shade * (0.61 + 0.32 * rand()),
        5,
        0.88,
      );
    }
    model.box(x, topY, 11, 5 + 8 * rand(), 0.6 * shade, 9);
    if (bottomY < 870) {
      model.box(x - 2, bottomY - 7, 15, 7, 1.07 * shade, 5);
      model.reflection(x, bottomY, 10, 0.8 * shade);
    }
    if (0.73 > rand()) {
      model.pine(x, topY + 1, (0.3 + 0.95 * rand()) * treeHeight, 1.12 * shade);
    }
  }
}
function drawCableCar(model, offsetX, offsetY, scale) {
  let boxScaled = (dx, dy, width, height, ink, depth) => {
    model.box(dx * scale, dy * scale, width * scale, height * scale, ink, depth * scale);
  };
  model.moving(Motion.cable, offsetX, offsetY, offsetY < 0 ? 7 * scale : 0);
  boxScaled(-5, -3, 12, 6, 0.78, 3);
  boxScaled(-1, 0, 4, 26, 0.7, 3);
  boxScaled(-15, 21, 31, 5, 0.7, 4);
  boxScaled(-19, 26, 39, 22, 0.69, 9);
  boxScaled(-16, 48, 33, 5, 0.63, 8);
  boxScaled(-14, 53, 29, 2, 0.47, 5);
  for (let i = 0; i < 3; i++) {
    boxScaled(-16 + 12 * i, 29, 9, 11, 1 === i ? -0.91 : 0.12, 1.5);
  }
  boxScaled(-17, 43, 33, 2, 0.24, 1);
  model.box(
    12 * scale,
    42 * scale,
    4 * scale,
    3 * scale,
    -0.98,
    2 * scale,
    1,
    scale,
    Material.lamp,
  );
  model.still();
}
function drawSailboat(model, originX, originY, scale, phase) {
  let boxAt = (dx, dy, width, height, ink, depth = 1) => {
    model.box(
      originX + dx * scale,
      originY + dy * scale,
      width * scale,
      height * scale,
      ink,
      depth * scale,
    );
  };
  model.moving(Motion.float, phase, 18 * Math.sqrt(scale), 3 * scale);
  boxAt(-2, -91, 2, 89, 0.68, 2);
  boxAt(-37, -9, 73, 6, 0.591, 4);
  boxAt(-32, -3, 62, 5, 0.667, 3);
  boxAt(-26, 0, 52, 4, 0.568, 2);
  boxAt(-7, -94, 15, 4, 0.54);
  for (let i = 0; i < 23; i++) {
    let halfSpan = 1 + Math.floor(1.56 * i);
    boxAt(-halfSpan - 4, -86 + 3.1 * i, halfSpan, 3.8, 0.36 - 0.09 * Math.sin(0.13 * i), 2);
    if (i > 6) {
      boxAt(1, -86 + 3.1 * i, (i - 5) * 1.67, 3.6, 0.192, 2);
    }
  }
  boxAt(-18, -14, 33, 5, 0.385);
  for (let i = 0; i < 10; i++) {
    boxAt(-22 + 6 * Math.sin(i), 7 + 4 * i, 43 - 3 * i, 2, 0.18 - 0.013 * i);
  }
  model.still();
}
function drawWhaleFin(
  model,
  originX,
  originY,
  scale,
  dirX,
  dirY,
  rise,
  halfWidth,
  ink,
  phase,
  isFin = false,
) {
  let rand = model.random,
    length = Math.hypot(dirX, dirY),
    steps = Math.ceil(length);
  for (let stepIndex = 0; stepIndex <= steps; stepIndex++) {
    let t = stepIndex / steps,
      arch = rise * Math.sin(Math.PI * t),
      width = halfWidth * (0.6 * (1 - t) + 0.75 * Math.sin(t * Math.PI));
    for (let acrossIndex = -Math.floor(width); acrossIndex <= width; acrossIndex++) {
      let across = acrossIndex + arch,
        dx = dirX * t - (dirY * across) / length,
        dy = dirY * t + (dirX * across) / length,
        radial = Math.abs(acrossIndex) / Math.max(0.01, width);
      model.moving(Motion.whale, phase + (isFin ? 0 : dx / 149), model.unit, isFin ? t : 0);
      model.box(
        originX + snap(dx, 0.5) * scale,
        originY + snap(dy, 0.5) * scale,
        1.52 * scale,
        1.52 * scale,
        ink * (0.92 - 0.23 * radial + 0.12 * rand()),
        scale * (1.05 + 2 * (1 - radial)),
        1,
        model.z + scale * (isFin ? 8 * t : 0.26 * dx),
      );
    }
  }
}
function drawCottage(model, x, baseY, scale, ink) {
  model.box(x, baseY - 23 * scale, 51 * scale, 24 * scale, 0.55 * ink, 13 * scale);
  for (let tier = 0; tier < 5; tier++) {
    model.box(
      x + (3 * tier - 4) * scale,
      baseY - (26 + 3 * tier) * scale,
      (59 - 6 * tier) * scale,
      4 * scale,
      ink,
      14 * scale,
    );
  }
  for (let windowOffset of (model.box(
    x + 35 * scale,
    baseY - 48 * scale,
    6 * scale,
    14 * scale,
    0.89 * ink,
    5 * scale,
  ),
  model.box(x + 19 * scale, baseY - 16 * scale, 9 * scale, 17 * scale, ink, 3 * scale),
  [7, 32, 41]))
    model.box(x + windowOffset * scale, baseY - 15 * scale, 5 * scale, 8 * scale, -0.84, scale);
}
function drawIsland(model, centerX, baseY, scale, ink, theme) {
  let rand = model.random,
    unit = 10 * scale;
  model.rig(Rig.island, centerX, baseY, scale);
  model.material = Material.stone;
  for (let col = -24; col <= 24; col++) {
    let u = col / 24,
      x = centerX + unit * col,
      z = unit * (6 * Math.sqrt(1 - u * u) + 0.6 * Math.sin(7 * u));
    model.z = z;
    let depth =
        (37 + 151 * bell(2.29 * u) + 38 * rand() + 48 * bell((u + 0.51) * 7)) *
        Math.sqrt(1 - u * u),
      shade = ink * (0.67 + 0.16 * Math.sin(13 * u) + 0.26 * rand() + 0.135 * u),
      topY = baseY + (11 * Math.sin(5 * u) + snap(5 * rand(), 4) - 11 * u * u) * scale;
    model.box(x, topY, unit + 1, depth * scale, shade, 2 * z + unit);
    for (let tier = 0; tier < depth / 13; tier++) {
      let ledgeDepth = unit * (0.6 + 0.38 * Math.sin(3.12 * col + 0.21 * tier)),
        ledgeY = topY + 13 * tier * scale;
      model.box(
        x,
        ledgeY,
        0.96 * unit,
        Math.min(13 * scale, topY + depth * scale - ledgeY),
        shade * (0.87 + 0.16 * Math.cos(tier + 0.59 * col)),
        ledgeDepth,
        1,
        z + ledgeDepth,
      );
    }
    for (let k = 0; k < 3; k++) {
      model.box(
        x,
        topY + depth * scale * 0.57 * rand(),
        0.52 * unit,
        (0.24 * depth * rand() + 4) * scale,
        0.788 * shade,
        0.53 * unit,
      );
    }
    if (
      (model.box(x, topY - 3 * scale, unit + 1, 17 * scale, 0.54 * shade, unit),
      model.box(x, topY - 5 * scale, unit + 1, 6 * scale, 0.33 * shade, unit),
      rand() > 0.38)
    ) {
      model.moving(Motion.float, 0.11 * col, 3, 12 * rand() + 4);
      let size = unit * (0.25 + rand());
      model.box(
        x,
        topY + depth * scale + (9 + 43 * rand()) * scale,
        size,
        size,
        0.83 * shade,
        0.92 * size,
      );
      model.still();
    }
  }
  for (let sliceIndex = -23; sliceIndex <= 23; sliceIndex++) {
    let nz = sliceIndex / 24,
      vx = centerX + sliceIndex * unit,
      halfSpan = Math.round(6 * Math.sqrt(1 - nz * nz));
    for (let offsetRow = -halfSpan; offsetRow <= halfSpan; offsetRow++) {
      model.z = offsetRow * unit;
      let surfaceY =
          baseY +
          scale *
            (-55 +
              1.27 * Math.max(0, offsetRow) ** 2 +
              8 * nz * nz +
              4 * Math.cos(1.2 * sliceIndex + offsetRow)),
        shade =
          ink * (0.46 + 0.18 * rand() + 0.09 * Math.sin(0.4 * sliceIndex + 0.6 * offsetRow));
      model.box(vx, surfaceY, unit + 0.83, baseY - surfaceY + 15 * scale, shade, unit + scale);
      model.box(
        vx,
        surfaceY - 2 * scale,
        unit + 0.88,
        4 * scale,
        0.69 * shade,
        unit + scale,
        1,
        model.z + scale,
      );
      if (offsetRow < 0 && ("forest" === theme || Math.abs(nz) > 0.45) && rand() > 0.38) {
        model.pine(
          vx,
          surfaceY + 3 * scale,
          (22 + 68 * rand()) * scale,
          ink * (0.68 + 0.4 * rand()),
        );
      }
    }
  }
  model.material = Material.block;
  model.z = 0;
  if ("town" === theme) {
    (function (model, centerX, baseY, scale, ink) {
      let rand = model.random,
        groundY = baseY - 49 * scale;
      for (let i = 0; i < 12; i++) {
        let bx = centerX + (i - 6) * 21 * scale,
          height = scale * (34 + 90 * rand() + 121 * bell((i - 7) * 0.47)),
          topY = groundY - height,
          shade = ink * (0.713 + 0.25 * rand()),
          hasSpire = 7 === i || 3 === i || 10 === i,
          depth = scale * (15 + 6 * Math.cos(2.4 * i)),
          zOffset = 6 * scale * Math.sin(1.6 * i);
        if (
          (model.moving(
            Motion.district,
            bx + 12 * scale,
            groundY,
            height + (hasSpire ? 41 : 19) * scale,
          ),
          model.box(bx, topY, 24 * scale, height + 201 * scale, shade, depth, 1, zOffset),
          model.box(
            bx - scale,
            topY,
            26 * scale,
            3 * scale,
            1.21 * shade,
            depth + scale,
            1,
            zOffset + scale,
          ),
          model.box(
            bx + 3 * scale,
            topY - 9 * scale,
            18 * scale,
            10 * scale,
            0.9 * shade,
            0.7 * depth,
            1,
            zOffset - scale,
          ),
          model.box(
            bx + 6 * scale,
            topY - 13 * scale,
            12 * scale,
            5 * scale,
            1.05 * shade,
            0.52 * depth,
            1,
            zOffset - 2 * scale,
          ),
          hasSpire)
        ) {
          model.box(
            bx + 10 * scale,
            topY - 21 * scale,
            5 * scale,
            9 * scale,
            1.13 * shade,
            6 * scale,
            1,
            zOffset - 3 * scale,
          );
          model.box(
            bx + 12 * scale,
            topY - 38 * scale,
            1.5 * scale,
            19 * scale,
            shade,
            scale,
            1,
            zOffset - 4 * scale,
          );
          let isBeacon = model.plane > 0.4 && 7 === i;
          model.box(
            bx + 11 * scale,
            topY - 40 * scale,
            3.5 * scale,
            3.5 * scale,
            -0.94,
            2 * scale,
            1,
            zOffset - 3 * scale,
            isBeacon ? Material.lamp : Material.metal,
          );
        }
        for (let floorIndex = 0; 12 * floorIndex * scale < height + 195 * scale; floorIndex++) {
          let floorY = topY + (12 * floorIndex + 5) * scale;
          for (let col = 0; col < 3; col++) {
            let randVal = rand(),
              windowInk = randVal > 0.73 ? -0.87 : shade * (0.16 + 0.43 * randVal);
            model.box(
              bx + (6.4 * col + 3) * scale,
              floorY,
              3.5 * scale,
              6 * scale,
              windowInk,
              1.5 * scale,
              0.92,
              zOffset + 0.9 * scale,
            );
          }
          if (floorIndex % 3 == 2) {
            model.box(
              bx - scale,
              floorY + 7 * scale,
              26 * scale,
              2 * scale,
              1.12 * shade,
              depth + 2 * scale,
              1,
              zOffset + 1.4 * scale,
            );
          }
        }
      }
      model.still();
    })(model, centerX, baseY, scale, ink);
  } else if ("farm" === theme) {
    model.z = 18 * scale;
    drawCottage(model, centerX - 112 * scale, baseY - 44 * scale, 0.95 * scale, ink);
    model.z = 31 * scale;
    drawCottage(model, centerX + 63 * scale, baseY - 36 * scale, 1.21 * scale, ink);
    model.z = 8 * scale;
    (function (model, centerX, baseY, scale, ink) {
      let rand = model.random,
        groundY = baseY - 109 * scale;
      for (let rowIndex = 0; rowIndex < 22; rowIndex++) {
        let rowWidth = scale * (24 + 0.87 * rowIndex);
        model.box(
          centerX - 0.5 * rowWidth,
          groundY + 5 * rowIndex * scale,
          rowWidth,
          5.65 * scale,
          ink * (0.68 + 0.108 * rand()),
          11 * scale,
        );
        let rowY = groundY + 5 * rowIndex * scale;
        model.box(
          centerX - 0.5 * rowWidth,
          rowY,
          0.14 * rowWidth,
          5.6 * scale,
          0.53 * ink,
          4 * scale,
          1,
          model.z + scale,
        );
        model.box(
          centerX + 0.36 * rowWidth,
          rowY,
          0.14 * rowWidth,
          5.6 * scale,
          0.91 * ink,
          4 * scale,
          1,
          model.z + scale,
        );
        if (rowIndex % 6 == 0) {
          model.box(
            centerX - 3 * scale,
            rowY,
            8 * scale,
            10 * scale,
            ink,
            3 * scale,
            1,
            model.z + scale,
          );
          model.box(
            centerX - 2 * scale,
            rowY + scale,
            5 * scale,
            7 * scale,
            -0.87,
            2 * scale,
            1,
            model.z + 2 * scale,
          );
        }
      }
      for (let i = 0; i < 6; i++) {
        model.box(
          centerX - (18 - 3 * i) * scale,
          groundY - 4 * i * scale,
          (36 - 6 * i) * scale,
          4.42 * scale,
          ink,
          7 * scale,
        );
      }
      let hubY = groundY + 49 * scale;
      model.box(
        centerX - 24 * scale,
        hubY,
        48 * scale,
        6 * scale,
        ink,
        22 * scale,
        1,
        model.z + 8 * scale,
      );
      for (let slatIndex = -5; slatIndex <= 5; slatIndex++) {
        model.box(
          centerX + (4.6 * slatIndex - 0.5) * scale,
          hubY - 7 * scale,
          1.35 * scale,
          8 * scale,
          ink,
          scale,
          1,
          model.z + 8 * scale,
        );
      }
      model.box(
        centerX - 24 * scale,
        hubY - 8 * scale,
        48 * scale,
        1.65 * scale,
        ink,
        2 * scale,
        1,
        model.z + 8 * scale,
      );
      model.box(
        centerX - 6 * scale,
        baseY - 18 * scale,
        12 * scale,
        19 * scale,
        1.25 * ink,
        2 * scale,
      );
      let savedZ = model.z;
      model.z += 26 * scale;
      model.box(
        centerX - 5 * scale,
        groundY - 5 * scale,
        10 * scale,
        10 * scale,
        0.68,
        21 * scale,
      );
      let rotorAngle = rand() * TAU;
      model.moving(Motion.rotor, centerX, groundY, 0.45 + 0.18 * rand());
      for (let bladeIndex = 0; bladeIndex < 4; bladeIndex++) {
        let angle = rotorAngle + (bladeIndex * TAU) / 4;
        for (let segIndex = 0; segIndex < 27; segIndex++) {
          let dist = 3.6 * segIndex * scale;
          for (let widthStep = 0; widthStep < (segIndex > 6 ? 4 : 1); widthStep++) {
            let wx = Math.cos(angle) * dist - Math.sin(angle) * widthStep * 3.8 * scale,
              wy = Math.sin(angle) * dist + Math.cos(angle) * widthStep * 3.8 * scale;
            model.box(
              centerX + wx,
              groundY + wy,
              4.2 * scale,
              4.2 * scale,
              0 === widthStep || segIndex % 5 == 0 ? 1.21 * ink : 0.7 * ink,
              3 * scale,
            );
          }
        }
      }
      model.still();
      model.z += 6 * scale;
      model.box(
        centerX - 6 * scale,
        groundY - 6 * scale,
        13 * scale,
        13 * scale,
        1.13 * ink,
        7 * scale,
      );
      model.box(
        centerX - 3 * scale,
        groundY - 3 * scale,
        5 * scale,
        5 * scale,
        -0.89,
        4 * scale,
        1,
        model.z + scale,
        Material.lamp,
      );
      model.z = savedZ;
    })(model, centerX + 4 * scale, baseY - 48 * scale, 1.21 * scale, ink);
    model.z = 8 * unit;
    model.waterfall(centerX - 76 * scale, baseY - 7 * scale, baseY + 242 * scale, 26 * scale);
    model.waterfall(centerX - 42 * scale, baseY - 11 * scale, baseY + 186 * scale, 10 * scale);
  }
  model.z = 4.9 * unit;
  for (let treeIndex = 0; treeIndex < 13; treeIndex++) {
    let treeX = centerX + (treeIndex % 2 ? 1 : -1) * (116 + 65 * rand()) * scale;
    model.pine(
      treeX,
      baseY - 15 * scale,
      (24 + 39 * rand()) * scale,
      ink * (0.84 + 0.21 * rand()),
    );
  }
  model.z = 0;
  model.rig();
}
function drawHotAirBalloon(model, x, y, scale, ink, phase) {
  model.rig(Rig.balloon, x, y, scale);
  model.moving(Motion.float, phase, 26 * scale, 16 * scale);
  for (let row = -9; row <= 13; row++) {
    let rowRadius = Math.round(
      Math.sqrt(Math.max(0, 92.16 - (row <= 0 ? row * row : row * row * 0.431))),
    );
    for (let col = -rowRadius; col <= rowRadius; col++) {
      let halfDepth = 4 * scale * Math.sqrt((rowRadius + 0.5) ** 2 - col * col),
        normDist = Math.abs(col) / rowRadius,
        bandInk = normDist > 0.66 ? 0.86 : normDist < 0.25 ? 1 : 0.53;
      model.box(
        x + 4 * col * scale,
        y + 4 * row * scale,
        4.3 * scale,
        4.3 * scale,
        ink * bandInk * (0.81 + (0.18 * (row + 9)) / 22),
        2 * halfDepth,
        1,
        halfDepth,
      );
    }
  }
  for (let side of (model.box(
    x - 8 * scale,
    y + 67 * scale,
    18 * scale,
    13 * scale,
    ink,
    4 * scale,
  ),
  [-1, 1]))
    model.box(x + 7 * side * scale, y + 54 * scale, 2 * scale, 15 * scale, ink, scale);
  model.still();
  model.rig();
}
let SCENE_BUILDERS = {
    peaks: function (model) {
      let width = model.width,
        rand = model.random,
        unit = model.unit;
      model.sun(0.603 * width, 305, 94 * unit, 0.153);
      model.plane = 0.08;
      model.cloud(0.49 * width, 253, 0.68 * unit, 0.113, 0.7);
      model.cloud(0.9 * width, 216, 1.25 * unit, 0.115, 4.3);
      model.ridge(
        [
          [0, 360],
          [0.09, 468],
          [0.22, 495],
          [0.4, 462],
          [0.454, 405],
          [0.52, 472],
          [0.72, 300],
          [0.91, 355],
          [1, 239],
        ],
        799,
        0.108,
        7,
        9,
      );
      model.plane = 0.12;
      drawSnowPeak(model, 0.535 * width, 357, 0.66 * width, 694, 0.242, 1);
      drawSnowPeak(model, 0.942 * width, 256, 0.54 * width, 685, 0.294, 5);
      model.plane = 0.24;
      drawSnowPeak(model, 0.747 * width, 139, 0.62 * width, 680, 0.478, 2.56);
      model.plane = 0.28;
      model.cloud(0.94 * width, 388, 0.87 * unit, 0.15, 3);
      model.cloud(0.605 * width, 433, 0.47 * unit, 0.082, 2);
      model.ridge(
        [
          [0, 408],
          [0.17, 556],
          [0.26, 529],
          [0.36, 581],
          [0.52, 566],
          [0.61, 475],
          [0.73, 559],
          [0.91, 437],
          [1, 469],
        ],
        755,
        0.211,
        8,
        9,
        26,
      );
      model.plane = 0.34;
      (function (model) {
        let cell = model.compact ? 9 : 11,
          rand = model.random;
        for (let band = 0; band < 7; band++) {
          let bandZ = cell * (band - 3);
          for (let x = -68; x < model.width + 76; x += cell) {
            let u = x / model.width,
              crestY = snap(
                550 +
                  104 * bell((u - 0.39) * 5.9) -
                  77 * bell((u - 0.845) * 7.2) +
                  22 * Math.sin(41 * u) +
                  9 * Math.cos(0.11 * x) +
                  7 * band +
                  9 * rand(),
                6,
              ),
              tone = 0.74 + 0.25 * rand() + 0.13 * Math.sin(0.044 * x - 0.37 * band),
              ink = (0.21 + 0.009 * band) * tone;
            model.rig(Rig.foothill, x, crestY, band);
            model.box(
              x,
              crestY,
              cell + 1,
              788 - crestY,
              ink,
              cell + 1,
              1,
              bandZ,
              Material.stone,
            );
            for (let layer = 0; layer < 4; layer++) {
              let shadeFactor = 0 === layer ? 0.74 : 1;
              model.box(
                x,
                crestY + layer * cell,
                cell + 1,
                cell + 1,
                ink * shadeFactor * (0.89 + 0.22 * rand()),
                cell + 1,
                1,
                bandZ + 1 + 2 * rand(),
                0 === layer ? Material.snow : Material.stone,
              );
            }
            if (6 === band) {
              for (let y = crestY + 4 * cell; y < 746; y += 1.44 * cell) {
                let shade = cell * (0.53 + 0.64 * rand()),
                  layerInk = ink * (0.78 + 0.34 * rand() + 0.099 * Math.cos(17 * u + 0.03 * y));
                model.box(
                  x,
                  y,
                  cell + 0.82,
                  1.55 * cell,
                  layerInk,
                  shade,
                  1,
                  bandZ + shade,
                  Material.stone,
                );
              }
            }
            if (band > 4 && 0.53 > rand()) {
              model.z = bandZ + 4;
              model.pine(x, crestY + 2, 13 + 26 * rand(), 1.19 * ink);
              model.z = 0;
            }
          }
        }
        model.rig();
      })(model);
      model.birds(0.43 * width, 467, 6, 3.35 * unit, 1.55);
      model.lake(744, 0.403 * width, 0.163);
      model.plane = 0.49;
      drawForestRidge(
        model,
        1,
        (u) => 527 + 32 * Math.sin(7 * u) + 47 * Math.min(3, Math.floor(4 * u)) + 0.5 * u * 60,
        756,
        0.48,
        0.35,
        51,
      );
      let waterfallX = 0.694 * width;
      model.waterfall(waterfallX, 606, 753, 51 * unit);
      model.waterfall(waterfallX + 57 * unit, 606, 756, 13 * unit);
      model.plane = 0.56;
      drawForestRidge(
        model,
        -1,
        (u) => 535 + 243 * u - 60 * bell((u - 0.33) * 6),
        800,
        0.348,
        0.42,
        69,
      );
      model.plane = 0.64;
      model.rig(Rig.cable);
      let cableY = (u) => 659 - 166 * u + 224 * u * (1 - u);
      for (let x = -48; x < width + 48; x += 3.2) {
        let y = cableY(x / width);
        model.box(x, y, 3.65, 2.35, 0.616, 1);
        model.box(x, y + 7 * unit, 3.65, 1.8, 0.493, 0.62);
      }
      for (let pylonFrac of [0.085, 0.854]) {
        let px = pylonFrac * width,
          py = cableY(pylonFrac);
        model.box(px - 5, py - 16, 11, 244, 0.537, 7);
        model.box(px - 23, py - 5, 46, 5, 0.61, 5);
        model.line(px - 22, py + 2, px, py + 33, 3, 0.69, 1);
        model.line(px + 22, py + 2, px, py + 33, 3, 0.67, 1);
        model.box(px - 9, py - 20, 19, 6, 0.66, 3);
      }
      drawCableCar(model, 0.25, 0.036, unit);
      drawCableCar(model, 0.778, -0.0245, 0.88 * unit);
      model.rig();
      model.plane = 0.82;
      drawForestRidge(
        model,
        1,
        (u) => 625 + 38 * Math.floor(5 * Math.max(0, u)) + 32 * Math.sin(6 * u),
        960,
        0.196,
        0.587,
        104,
      );
      drawForestRidge(
        model,
        -1,
        (u) => 706 + 29 * Math.floor(6 * Math.max(0, u)) + 10 * Math.sin(8 * u),
        970,
        0.329,
        0.588,
        80,
      );
      for (let x = -32; x < width + 32; x += 12) {
        let centerDist = 2 * Math.abs(x / width - 0.54),
          ridgeY = snap(958 - 96 * centerDist ** 1.6 + 15 * Math.sin(0.023 * x) + 13 * rand());
        model.box(x, ridgeY, 13, 1e3 - ridgeY, 0.49 + 0.19 * rand(), 14);
        if (centerDist > 0.26 && 0.59 > rand()) {
          model.pine(x, ridgeY + 3, (0.42 + rand()) * 82 * centerDist, 0.49 + 0.22 * rand());
        }
      }
      model.plane = 0.98;
      model.pine(0.035 * width, 908, 302 * unit, 0.74);
      model.pine(0.079 * width, 917, 204 * unit, 0.65);
      model.pine(0.964 * width, 910, 336 * unit, 0.807);
      model.pine(0.913 * width, 910, 205 * unit, 0.78);
      model.pine(0.857 * width, 947, 154 * unit, 0.73);
    },
    tide: function (model) {
      let width = model.width,
        unit = model.unit,
        rand = model.random;
      model.sun(
        width * (model.stacked ? 0.416 : 0.296),
        354,
        201 * (model.stacked ? 1.31 * unit : unit),
        0.132,
      );
      model.plane = 0.065;
      model.cloud(0.079 * width, 329, 1.26 * unit, 0.093, 0.2);
      model.cloud(0.898 * width, 488, 1.37 * unit, 0.084, 2.2);
      model.cloud(0.646 * width, 511, 0.51 * unit, 0.132, 3.7);
      model.cloud(0.385 * width, 160, 0.54 * unit, 0.098, 1);
      model.ridge(
        [
          [0, 539],
          [0.1, 568],
          [0.24, 637],
          [0.35, 594],
          [0.49, 687],
          [0.71, 555],
          [0.78, 591],
          [0.92, 498],
          [1, 519],
        ],
        725,
        0.103,
        6,
        7,
      );
      model.plane = 0.22;
      model.ridge(
        [
          [0, 577],
          [0.11, 565],
          [0.25, 687],
          [0.43, 716],
          [0.6, 685],
          [0.69, 614],
          [0.81, 670],
          [0.929, 578],
          [1, 585],
        ],
        738,
        0.169,
        7,
        5,
        11,
      );
      model.birds(0.698 * width, 556, 7, 2.87 * unit, 4.1);
      model.lake(700, 0.286 * width, 0.189);
      for (let i = 0; i < 144; i++) {
        let spread = rand(),
          x = 0.298 * width + (rand() - 0.5) * width * 0.43;
        model.moving(Motion.water, 0.7 * i, 12, 2 + 4 * spread);
        model.box(
          x,
          706 + 147 * spread,
          9 + 54 * rand(),
          2 + 3 * rand(),
          0.08 + 0.113 * rand(),
          1,
          0.95 - 0.46 * spread,
        );
      }
      model.still();
      model.plane = 0.43;
      let whaleLength = Math.min((model.stacked ? 0.695 : 0.446) * width, 820);
      for (let side of (!(function (model, originX, length) {
        let rand = model.random;
        model.rig(Rig.whale, originX + 0.38 * length, 421, length);
        model.material = Material.skin;
        let unit = length / 149,
          spineY = (u) => 421 + unit * (7.2 * Math.sin(4.52 * u) - 10 * u * u),
          halfThickness = (u) =>
            unit *
            Math.sqrt(1 - clamp(1 - u / 0.15) ** 2) *
            (14 * bell((u - 0.275) * 2.6) + 4.2 * bell((u - 0.22) * 4.2) + 3.5);
        model.z = -(11 * unit);
        drawWhaleFin(
          model,
          originX + 0.32 * length,
          spineY(0.32) + 10 * unit,
          unit,
          22,
          24,
          3,
          4.7,
          0.34,
          0.32,
          true,
        );
        model.z = 0;
        drawWhaleFin(
          model,
          originX + 0.62 * length,
          spineY(0.62) - 9 * unit,
          unit,
          8,
          -8,
          -1,
          3,
          0.474,
          0.62,
        );
        drawWhaleFin(
          model,
          originX + 0.974 * length,
          spineY(0.974),
          unit,
          26,
          -14,
          5,
          6,
          0.49,
          0.974,
        );
        drawWhaleFin(
          model,
          originX + 0.974 * length,
          spineY(0.974),
          unit,
          -20,
          -17,
          -5,
          5.7,
          0.48,
          0.974,
        );
        for (let col = 0; col < 149; col++) {
          let u = col / 148,
            centerY = spineY(u),
            halfRows = Math.max(1, Math.round(halfThickness(u) / unit)),
            bellyLine = -0.22 + 0.46 * clamp(3.85 * u) - 0.085 * Math.sin(12 * u),
            bellyTone = 0.54 + 0.049 * Math.sin(0.22 * col);
          for (let row = -halfRows; row <= halfRows; row++) {
            let v = row / halfRows,
              x = originX + col * unit,
              isBack = v > bellyLine + 0.32 * Math.max(0, u - 0.45),
              ripple = Math.sin(1.44 * col - row * (0.74 + 1.27 * u) - 8 * u),
              roundness = 0.37 + 0.63 * Math.sqrt(Math.max(0, 1 - v * v)),
              ink = isBack
                ? 0.148 + 0.068 * ripple + 0.083 * roundness
                : bellyTone * (0.69 + 0.385 * roundness + 0.18 * v);
            if (v < -0.81 && 0.19 > rand()) {
              ink *= 0.71;
            }
            if (0.052 > Math.abs(v - bellyLine) && u < 0.208) {
              ink = 0.695;
            }
            if (u < 0.18 && v < 0 && 0.086 > rand()) {
              ink += 0.18;
            }
            if (v > 0 && u > 0.63) {
              ink *= 0.825;
            }
            model.moving(Motion.whale, u, model.unit, v < -0.68 ? -1 : 0);
            let bodyDepth = unit * (0.54 + Math.round(0.82 * halfRows * Math.sqrt(1 - v * v))),
              y = snap(centerY + row * unit, unit),
              jitterInk = ink * (0.87 + 0.24 * rand());
            model.box(
              x,
              y,
              1.14 * unit,
              1.22 * unit,
              0.96 * jitterInk,
              2 * bodyDepth,
              1,
              bodyDepth,
            );
            model.box(
              x,
              y,
              1.14 * unit,
              1.22 * unit,
              jitterInk,
              0.56 * unit,
              1,
              bodyDepth + 0.48 * unit,
            );
          }
        }
        model.z = 19.2 * unit;
        model.material = Material.glass;
        model.moving(Motion.whale, 0.22, model.unit, 0);
        model.box(
          originX + 0.22 * length,
          spineY(0.22) + 1.2 * unit,
          3.7 * unit,
          2.85 * unit,
          0.99,
          unit,
        );
        model.box(
          originX + 0.22 * length,
          spineY(0.22) + 1.3 * unit,
          1.29 * unit,
          1.19 * unit,
          -0.993,
          0.39 * unit,
          1,
          model.z + 0.38 * unit,
        );
        model.material = Material.skin;
        model.z = 18 * unit;
        drawWhaleFin(
          model,
          originX + 0.34 * length,
          spineY(0.34) + 6 * unit,
          unit,
          44,
          30,
          6,
          4.53,
          0.639,
          0.34,
          true,
        );
        model.still();
        model.rig();
        model.z = 0;
        model.material = Material.block;
      })(model, width * (model.stacked ? 0.082 : 0.057), whaleLength),
      model.birds(0.491 * width, 221, 5, 3.1 * unit, 0.47),
      (model.plane = 0.52),
      drawSailboat(model, 0.485 * width, 731, 0.42 * unit, 3),
      drawSailboat(model, 0.37 * width, 765, 0.68 * unit, -2),
      drawSailboat(model, 0.696 * width, 803, 1.06 * unit, 1),
      (model.plane = 0.695),
      [-1, 1])) {
        let cliffSpan = width * (side < 0 ? 0.163 : 0.219);
        for (let stepPos = -51; stepPos < cliffSpan; stepPos += 10) {
          let u = clamp(stepPos / cliffSpan),
            x = side < 0 ? stepPos : width - stepPos,
            cliffDepth = side < 0 ? 129 : 207,
            topY = snap(
              789 - cliffDepth * (1 - u) ** 0.75 + 17 * Math.sin(14 * u) + 15 * rand(),
              9,
            ),
            headland = side > 0 ? Math.sqrt(Math.max(0, 1 - ((u - 0.601) / 0.213) ** 2)) : 0,
            bottomY = snap(818 - 105 * headland + 10 * Math.sin(16 * u), 6),
            ledgeTop = Math.min(topY, bottomY - 26),
            shade = 0.335 + 0.152 * rand();
          model.box(x, ledgeTop, 11, bottomY - ledgeTop, shade, 10);
          model.box(
            x,
            ledgeTop + 4,
            6,
            Math.min(bottomY - ledgeTop - 6, 61 * rand() + 8),
            0.74 * shade,
            5,
          );
          model.box(x, bottomY - 9, 11, 9, 1.13 * shade, 8);
          if (!headland) {
            model.reflection(x, bottomY, 14, shade);
            model.box(x - 7, bottomY - 12, 16, 10, 1.22 * shade, 9);
          }
          if (0.49 > rand()) {
            model.pine(x, ledgeTop + 4, (29 + 64 * rand()) * (1 - u), 0.426 + 0.15 * rand());
          }
        }
      }
      model.plane = 0.88;
      for (let i = 0; i < 385; i++) {
        let x = rand() * width,
          topY = snap(
            927 -
              104 * bell(x / (0.19 * width)) -
              131 * bell((width - x) / (0.139 * width)) +
              59 * rand(),
            9,
          ),
          size = 8 + 17 * rand();
        model.box(x, topY, 2.3 * size, size + 22, 0.347 + 0.26 * rand(), size);
      }
    },
    crossing: function (model) {
      let width = model.width,
        unit = Math.max(0.72, model.unit),
        rand = model.random;
      model.sun(0.851 * width, 216, 79 * unit, 0.152);
      model.plane = 0.065;
      model.cloud(0.069 * width, 254, 0.89 * unit, 0.141, 0.6);
      model.cloud(0.874 * width, 335, 1.13 * unit, 0.122, 2.2);
      model.cloud(0.283 * width, 439, 0.47 * unit, 0.106, 0.1);
      model.ridge(
        [
          [0, 427],
          [0.19, 507],
          [0.37, 613],
          [0.49, 578],
          [0.6, 612],
          [0.79, 461],
          [0.932, 476],
          [1, 503],
        ],
        728,
        0.128,
        6,
        8,
      );
      model.birds(0.574 * width, 451, 6, 2.77 * unit, 0.96);
      drawSkyline(model, 711, 0.175, 0.191, 0.85);
      drawSkyline(model, 728, 0.255, 0.267, 1.1);
      model.lake(724, 0.65 * width, 0.161);
      model.plane = 0.417;
      (function (model, originX, scale) {
        let rand = model.random;
        model.moving(Motion.float, 1.64, 68 * scale, 2.4);
        let boxAt = (dx, dy, width, height, ink) =>
          model.box(
            originX + dx * scale,
            794 + dy * scale,
            width * scale,
            height * scale,
            ink,
            3 * scale,
          );
        boxAt(-61, -12, 125, 8, 0.549);
        boxAt(-55, -4, 110, 5, 0.613);
        boxAt(-47, -25, 88, 13, 0.404);
        boxAt(-24, -34, 42, 9, 0.456);
        boxAt(17, -42, 11, 18, 0.608);
        boxAt(-18, -47, 2, 14, 0.64);
        boxAt(-19, -48, 5, 3, -0.71);
        for (let i = 0; i < 10; i++) {
          boxAt(-42 + 8 * i, -22, 5, 6, i % 4 == 0 ? 0.202 : -0.863);
        }
        for (let i = 0; i < 27; i++) {
          boxAt(-60 + 94 * rand(), 16 * rand() + 3, 8 + 29 * rand(), 2, 0.096 + 0.17 * rand());
        }
        model.still();
      })(model, 0.574 * width, 0.82 * unit);
      model.plane = 0.48;
      let leftTowerX = (model.stacked ? 0.19 : 0.128) * width,
        rightTowerX = (model.stacked ? 0.79 : 0.849) * width,
        deckY = model.stacked ? 362 : 312,
        cableSag = (607 - deckY) * 0.87;
      model.rig(Rig.bridge, leftTowerX, rightTowerX, deckY);
      model.material = Material.metal;
      model.moving(Motion.suspension);
      drawSuspensionCable(model, -58, leftTowerX, 568, deckY, 22, unit);
      drawSuspensionCable(model, leftTowerX, rightTowerX, deckY, deckY, cableSag, unit);
      drawSuspensionCable(model, rightTowerX, width + 52, deckY, 568, 22, unit);
      model.still();
      for (let i = 0; i < 109; i++) {
        let x = (i * width) / 108;
        model.box(x, 643, 2, 27, 0.7, 1);
        model.line(x, 668, x + width / 108, 644, 2.67, 0.537, 1);
        if (i % 7 == 0) {
          model.box(x, 595, 2.6, 48, 0.49, 1.2);
          model.box(x, 595, 10, 2, 0.55, 1.3);
          model.box(x + 7, 597, 5, 4, -0.81);
        }
      }
      let deckEndX = width + 120;
      for (let x = -120; x < deckEndX; x += 18) {
        let segLength = Math.min(18.9, deckEndX - x);
        model.box(x, 668, segLength, 6, 0.596, 6);
        model.box(x, 642, segLength, 10, 0.631, 10);
        model.box(x, 640, segLength, 3, 0.3, 3);
      }
      for (let side of (!(function (model) {
        let unit = Math.max(0.76, model.unit),
          rand = model.random;
        model.moving(Motion.train, 0.456, 0.066, 522 * unit);
        for (let carIndex = 0; carIndex < 5; carIndex++) {
          let carX = (100 * carIndex - 242) * unit,
            boxAt = (dx, dy, width, height, ink, depth = 1) =>
              model.box(
                carX + dx * unit,
                641 - dy * unit,
                width * unit,
                height * unit,
                ink,
                depth * unit,
              );
          boxAt(0, 31, 98, 27, 0.658, 7);
          boxAt(3, 35, 89, 4, 0.49, 6);
          boxAt(3, 27, 93, 12, 0.19, 2);
          boxAt(0, 10, 97, 2, 0.239);
          for (let windowIndex = 0; windowIndex < 8; windowIndex++) {
            boxAt(5 + 11 * windowIndex, 26, 8, 9, rand() > 0.31 ? -0.94 : 0.41);
          }
          for (let wheelX of [8, 68]) boxAt(wheelX, 5, 21, 7, 0.71, 3);
          if (4 === carIndex) {
            for (let k = 0; k < 10; k++) {
              boxAt(97 + 3 * k, 26 - 2.05 * k, 3.5, 23 - 2.05 * k, 0.481, 4);
            }
            boxAt(120, 9, 7, 4, -1, 4);
          }
        }
        model.still();
      })(model),
      (model.plane = 0.54),
      drawBridgeTower(model, leftTowerX, deckY - 5, unit),
      drawBridgeTower(model, rightTowerX, deckY - 5, unit),
      model.rig(),
      (model.material = Material.block),
      (model.plane = 0.79),
      [-1, 1])) {
        let marginSpan = width * (side < 0 ? 0.122 : 0.106);
        for (let i = -60; i < marginSpan; i += 13) {
          let x = side < 0 ? i : width - i,
            u = clamp(i / marginSpan),
            topY = snap(574 + 202 * u ** 2 + 9 * Math.sin(24 * u) + 7 * rand(), 11),
            shade = 0.45 + 0.107 * rand();
          model.box(x, topY, 14, 896 - topY, shade, 12);
          model.box(x, topY - 1, 14, 18, 0.687 * shade, 8);
          for (let k = 0; k < 3; k++) {
            model.box(x, topY + 142 * rand(), 6 + 9 * rand(), 57 * rand(), 0.84 * shade, 6);
          }
          if (rand() > 0.26) {
            model.pine(x, topY + 6, (27 + 58 * rand()) * unit, 1.23 * shade);
          }
        }
      }
      model.plane = 0.96;
      for (let i = 0; i < 44; i++) {
        let x = rand() * width,
          centerDist = 2 * Math.abs(x / width - 0.51),
          topY = 935 - centerDist ** 2 * 133 + 41 * rand();
        model.box(x, topY, 21 + 62 * rand(), 96, 0.484 + 0.24 * rand(), 18);
        if (centerDist > 0.74) {
          model.pine(x, topY + 7, 45 + 87 * rand(), 0.672);
        }
      }
    },
    islands: function (model) {
      let width = model.width,
        unit = model.unit;
      model.sun(0.837 * width, 232, 87 * unit, 0.137);
      model.plane = 0.075;
      model.cloud(0.857 * width, 272, 0.89 * unit, 0.084, 0.4);
      model.cloud(0.168 * width, 509, 0.67 * unit, 0.127, 0.9);
      model.cloud(0.423 * width, 591, 1.38 * unit, 0.108, 1.56);
      model.ridge(
        [
          [0, 700],
          [0.07, 621],
          [0.26, 743],
          [0.38, 687],
          [0.56, 746],
          [0.61, 622],
          [0.71, 712],
          [0.91, 532],
          [1, 707],
        ],
        970,
        0.089,
        6,
        10,
      );
      model.plane = 0.203;
      drawIsland(model, 0.483 * width, 573, 0.49 * unit, 0.25, "forest");
      drawIsland(model, 0.961 * width, 479, 0.479 * unit, 0.302, "town");
      model.plane = 0.303;
      model.cloud(0.841 * width, 607, 1.28 * unit, 0.127, 4.4);
      model.cloud(0.274 * width, 708, 1.65 * unit, 0.139, 4.74);
      model.birds(0.603 * width, 281, 5, 3.8 * unit, 2.3);
      drawHotAirBalloon(model, 0.466 * width, 416, 0.79 * unit, 0.383, 0.125);
      model.plane = 0.468;
      drawIsland(
        model,
        0.191 * width,
        726,
        (model.stacked ? 1.04 : 0.841) * unit,
        0.44,
        "town",
      );
      model.plane = 0.649;
      drawIsland(
        model,
        (model.stacked ? 0.658 : 0.726) * width,
        model.stacked ? 480 : 561,
        Math.min(1.31, (model.stacked ? 1.77 : 1.32) * unit),
        0.543,
        "farm",
      );
      model.plane = 0.744;
      drawHotAirBalloon(model, 0.385 * width, 698, 1.04 * unit, 0.525, 1.3);
      model.cloud(0.089 * width, 838, 1.48 * unit, 0.222, 3.2);
      model.cloud(0.571 * width, 878, 1.53 * unit, 0.173, 2.61);
      model.cloud(0.93 * width, 828, 1.43 * unit, 0.257, 4);
      model.plane = 0.91;
      model.cloud(-0.08 * width, 939, 2.64 * unit, 0.331, 2.4);
      model.cloud(1.05 * width, 962, 2.48 * unit, 0.322, 5);
    },
    harbor: function (model) {
      let width = model.width,
        sceneWidth = model.stacked ? width : 0.49 * width,
        unit = Math.min(1, sceneWidth / 727),
        rand = model.random,
        lighthouseX = 0.396 * sceneWidth;
      model.sun(0.675 * sceneWidth, 490, 87 * unit, 0.123);
      model.plane = 0.103;
      model.cloud(0.07 * sceneWidth, 470, 1.14 * unit, 0.098, 0.6);
      model.birds(0.754 * sceneWidth, 549, 5, 2.61 * unit, 1.32);
      model.ridge(
        [
          [0, 512],
          [0.1, 576],
          [0.24, 658],
          [0.42, 618],
          [0.56, 711],
          [1, 586],
        ],
        728,
        0.168,
        7,
        9,
      );
      model.lake(714, 0.65 * sceneWidth, 0.173);
      model.plane = 0.481;
      drawSailboat(model, sceneWidth * (model.stacked ? 0.821 : 0.748), 788, 0.68 * unit, 2.4);
      model.plane = 0.574;
      model.rig(Rig.coast, lighthouseX, 658, unit);
      for (let x = -44; x < 0.644 * sceneWidth; x += 9) {
        let u = clamp(x / sceneWidth),
          onPoint = x >= lighthouseX - 51 * unit && x <= lighthouseX + 132 * unit,
          ridgeTop = 705 - 79 * bell((u - 0.32) * 6.2) + 13 * Math.sin(44 * u),
          topY = onPoint ? 656 : snap(ridgeTop - 24 * rand() + 47 * clamp((u - 0.55) * 12), 7),
          bottomY = snap(807 - 82 * u + 14 * Math.sin(21 * u) + 12 * rand(), 6),
          shade = 0.376 + 0.16 * rand() + 0.054 * Math.sin(58 * u);
        model.box(x, topY, 10, bottomY - topY, shade, 10);
        for (let ledgeY = topY + 8; ledgeY < bottomY - 9; ledgeY += 12) {
          let ledgeDepth = 6 + 4 * Math.sin(0.131 * x + 0.044 * ledgeY);
          model.box(
            x,
            ledgeY,
            9.3,
            11.9,
            shade * (0.76 + 0.37 * rand()),
            ledgeDepth,
            0.94,
            ledgeDepth,
            Material.stone,
          );
        }
        model.box(x, topY - 2, 10, 11, 0.68 * shade, 12);
        for (let k = 0; k < 4; k++) {
          let y = topY + snap((bottomY - topY) * rand(), 7);
          model.box(
            x,
            y,
            5 + 5 * rand(),
            Math.min(11 + 42 * rand(), bottomY - y),
            shade * (0.65 + 0.28 * rand()),
            5,
          );
        }
        model.box(x - 6, bottomY - 15, 18, 14, 1.11 * shade, 13);
        model.reflection(x, bottomY, 11, shade);
        if (rand() > 0.46 && !onPoint) {
          model.pine(x, topY + 3, unit * (27 + 63 * rand()), 0.464);
        }
      }
      model.box(
        lighthouseX - 45 * unit,
        658 - 3 * unit,
        175 * unit,
        10 * unit,
        0.586,
        11 * unit,
      );
      model.box(
        lighthouseX - 48 * unit,
        658 - 6 * unit,
        181 * unit,
        4 * unit,
        0.327,
        10 * unit,
      );
      model.rig(Rig.lighthouse, lighthouseX, 658, unit);
      model.material = Material.metal;
      let towerTopY = 658 - 204 * unit;
      for (let row = 0; row < 23; row++) {
        let radius = (19 + 0.631 * row) * unit,
          stripeInk = Math.floor(row / 5) % 2 == 0 ? 0.59 : 0.21,
          y = 658 - (23 - row) * 8 * unit,
          columns = Math.ceil(radius / (4 * unit)),
          colStep = radius / columns;
        for (let col = -columns; col < columns; col++) {
          let u = (col + 0.5) / columns,
            halfDepth = Math.sqrt(1 - u * u) * radius,
            ink = stripeInk * (0.91 + 0.27 * u + 0.043 * Math.cos(2 * col + row));
          model.box(
            lighthouseX + col * colStep,
            y,
            colStep + 0.32,
            8.45 * unit,
            ink,
            2 * halfDepth,
            1,
            halfDepth,
          );
        }
        if (row % 6 == 1) {
          model.box(
            lighthouseX - 6 * unit,
            y,
            12 * unit,
            15 * unit,
            0.69,
            4 * unit,
            1,
            radius + 2 * unit,
          );
          model.box(
            lighthouseX - 4 * unit,
            y + 2 * unit,
            8 * unit,
            11 * unit,
            -0.96,
            3 * unit,
            1,
            radius + 3 * unit,
          );
          model.box(
            lighthouseX - 7 * unit,
            y + 13 * unit,
            14 * unit,
            2.6 * unit,
            0.456,
            6 * unit,
            1,
            radius + 5 * unit,
          );
        }
      }
      model.box(
        lighthouseX - 35 * unit,
        towerTopY + 16 * unit,
        71 * unit,
        10 * unit,
        0.662,
        53 * unit,
        1,
        26 * unit,
      );
      model.box(
        lighthouseX - 30 * unit,
        towerTopY + 25 * unit,
        60 * unit,
        6 * unit,
        0.443,
        45 * unit,
        1,
        22 * unit,
      );
      model.box(
        lighthouseX - 21 * unit,
        towerTopY - 12 * unit,
        42 * unit,
        29 * unit,
        0.754,
        36 * unit,
        1,
        19 * unit,
      );
      model.box(
        lighthouseX - 16 * unit,
        towerTopY - 9 * unit,
        32 * unit,
        23 * unit,
        -0.99,
        6 * unit,
        1,
        21 * unit,
        Material.lamp,
      );
      for (let i = -3; i <= 3; i++) {
        let z = 32 * Math.sqrt(1 - (i / 3.32) ** 2) * unit;
        model.box(
          lighthouseX + 10 * i * unit,
          towerTopY + 6 * unit,
          2 * unit,
          12 * unit,
          0.71,
          2 * unit,
          1,
          z,
        );
        model.box(
          lighthouseX + (10 * i - 4) * unit,
          towerTopY + 5 * unit,
          10.1 * unit,
          2.3 * unit,
          0.74,
          2 * unit,
          1,
          z,
        );
      }
      for (let tier = 0; tier < 8; tier++) {
        let roofInset = (32 - 4 * tier) * unit;
        model.box(
          lighthouseX - roofInset,
          towerTopY - (16 + 4 * tier) * unit,
          2 * roofInset,
          4.55 * unit,
          0.64 + (tier % 2) * 0.069,
          1.58 * roofInset,
          1,
          0.79 * roofInset,
        );
      }
      model.box(
        lighthouseX - unit,
        towerTopY - 69 * unit,
        3 * unit,
        25 * unit,
        0.718,
        2 * unit,
      );
      model.box(
        lighthouseX - 2 * unit,
        towerTopY - 70 * unit,
        5 * unit,
        5 * unit,
        -0.995,
        4 * unit,
      );
      model.rig(Rig.coast, lighthouseX, 658, unit);
      drawCottage(model, lighthouseX + 51 * unit, 658 - 5 * unit, 1.37 * unit, 0.593);
      model.rig(Rig.lighthouse, lighthouseX, 658, unit);
      model.moving(Motion.beacon, lighthouseX, towerTopY, unit);
      for (let ray = 0; ray < 79; ray++) {
        let u = ray / 80;
        model.box(
          lighthouseX + unit * ray * 4,
          towerTopY - (5 + 34 * u) * unit,
          4.5 * unit,
          (9 + 68 * u) * unit,
          -0.883,
          0,
          0.38 * (1 - u),
          21 * unit,
        );
      }
      model.still();
      model.rig();
      model.material = Material.block;
      model.plane = 0.872;
      for (let i = 0; i < 194; i++) {
        let x = rand() * sceneWidth,
          y = 911 - 129 * bell(x / (0.364 * sceneWidth)) + 45 * rand();
        model.box(x, y, 19 + 39 * rand(), 83, 0.474 + 0.21 * rand(), 14);
      }
    },
    clouds: function (model) {
      let centerX = model.width / 2,
        spanWidth = Math.min(model.width, 2470),
        scale = Math.min(1, spanWidth / 1520),
        cloudAt = (posX, y, cloudScale, ink) => {
          model.cloud(
            centerX + (posX - 0.5) * spanWidth,
            y,
            cloudScale * scale,
            ink,
            13 * posX,
          );
        };
      model.plane = 0.16;
      cloudAt(0.163, 565, 0.79, 0.126);
      cloudAt(0.86, 504, 0.71, 0.131);
      cloudAt(0.23, 832, 1.1, 0.156);
      cloudAt(0.79, 819, 1.47, 0.161);
      model.plane = 0.43;
      cloudAt(0.1, 881, 2.58, 0.229);
      cloudAt(0.947, 869, 2.56, 0.247);
      cloudAt(0.311, 920, 1.52, 0.17);
      cloudAt(0.674, 922, 1.33, 0.196);
      for (let i = 0; i < 7; i++) {
        let edgeFactor = Math.abs(i - 3) / 3;
        cloudAt(
          0.073 + 0.144 * i,
          961 - 32 * edgeFactor,
          1.18 + 0.68 * edgeFactor,
          0.155 + 0.014 * i,
        );
      }
      model.plane = 0.75;
      cloudAt(0.128, 986, 2.38, 0.347);
      cloudAt(0.883, 987, 2.38, 0.351);
      cloudAt(0.32, 1014, 1.57, 0.284);
      cloudAt(0.64, 1021, 1.3, 0.264);
      cloudAt(0.49, 1014, 1.34, 0.218);
    },
  },
  SCENE_LAMP_POSITIONS = {
    peaks: [0.738, 0.34, 0.16, 0.71],
    tide: [0.204, 0.451, 0.496, 0.34],
    crossing: [0.819, 0.494, 0.18, 0.48],
    islands: [0.729, 0.432, 0.178, 0.64],
    harbor: [0.193, 0.5, 0.09, 0.696],
    clouds: [0.16, 0.87, 0.84, 0.88],
  },
  CUBE_FACE_INDICES = new Uint8Array([
    0, 2, 1, 1, 2, 3, 4, 5, 6, 6, 5, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5, 0, 1, 4, 1, 5, 4, 2,
    6, 3, 3, 6, 7,
  ]);
export const createLandscapeRenderer = function (gl, photograph) {
  let landscapeProgram = createShaderProgram(
    gl,
    landscapeVertexShader,
    landscapeFragmentShader,
  );
  if (!landscapeProgram) {
    return null;
  }
  let printProgram = createShaderProgram(gl, plateVertex, landscapePrintFragmentShader),
    cubeIndexBuffer = gl.createBuffer();
  if (!printProgram || !cubeIndexBuffer) {
    gl.deleteBuffer(cubeIndexBuffer);
    gl.deleteProgram(landscapeProgram);
    gl.deleteProgram(printProgram);
    return null;
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, cubeIndexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, CUBE_FACE_INDICES, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
  let createUniformMap = (program, ...names) =>
      Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)])),
    landscapeUniforms = createUniformMap(
      landscapeProgram,
      "canvas",
      "viewport",
      "eye",
      "elapsed",
      "illumination",
      "phase",
      "progress",
      "city",
      "pulse",
      "entrance",
      "aspect",
      "portrait",
      "quiet",
      "clearway",
      "isFlight",
      "flares",
      "terrainPass",
      "firstInstance",
      "density",
      "copyBox",
      "night",
      "prism",
      "tip",
      "trail",
    ),
    printUniforms = createUniformMap(
      printProgram,
      "canvas",
      "viewport",
      "dark",
      "lamps",
      "cardInset",
      "prism",
      "tip",
      "bloom",
    );
  for (let [unit, name] of (gl.useProgram(printProgram),
  gl.uniform1i(gl.getUniformLocation(printProgram, "pigments"), 4),
  ["film", "tight", "soft", "wide"].entries()))
    gl.uniform1i(gl.getUniformLocation(printProgram, name), unit);
  gl.uniform1f(printUniforms.bloom, 1.13);
  let createLandscapeMesh = (instanceData, sceneName) => {
      let lampIndices = [];
      if (sceneName) {
        for (let offset = 0; offset < instanceData.length; offset += INSTANCE_FLOATS) {
          if (instanceData[offset + 17] === Material.lamp) {
            lampIndices.push(offset / INSTANCE_FLOATS);
          }
        }
      }
      let vao = gl.createVertexArray(),
        terrainRanges = [],
        instanceBuffer = gl.createBuffer(),
        lampVao = lampIndices.length ? gl.createVertexArray() : null,
        lampIndexBuffer = lampIndices.length ? gl.createBuffer() : null,
        dispose = () => {
          for (let range of (gl.deleteVertexArray(vao), terrainRanges))
            range.array !== vao && gl.deleteVertexArray(range.array);
          gl.deleteVertexArray(lampVao);
          gl.deleteBuffer(instanceBuffer);
          gl.deleteBuffer(lampIndexBuffer);
        };
      if (!instanceBuffer || !vao || (lampIndices.length && (!lampVao || !lampIndexBuffer))) {
        throw (dispose(), Error("Unable to allocate landscape"));
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, instanceData, gl.STATIC_DRAW);
      let setupVao = (targetVao, indexBuffer, divisor, firstInstance = 0) => {
        gl.bindVertexArray(targetVao);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
        for (let attribIndex = 0; attribIndex < 5; attribIndex++) {
          gl.enableVertexAttribArray(attribIndex);
          gl.vertexAttribPointer(
            attribIndex,
            Math.min(4, INSTANCE_FLOATS - 4 * attribIndex),
            gl.FLOAT,
            false,
            4 * INSTANCE_FLOATS,
            firstInstance * INSTANCE_FLOATS * 4 + 16 * attribIndex,
          );
          gl.vertexAttribDivisor(attribIndex, divisor);
        }
      };
      if ((setupVao(vao, cubeIndexBuffer, 1), "peaks" === sceneName)) {
        for (let offset = 0; offset < instanceData.length; offset += INSTANCE_FLOATS) {
          let rigKind = instanceData[offset + 12],
            isRock =
              (rigKind === Rig.summit || rigKind === Rig.foothill) &&
              1 === instanceData[offset + 7] &&
              instanceData[offset + 8] === Motion.still,
            startsNewPillar =
              rigKind === Rig.summit &&
              instanceData[offset + 13] !== instanceData[offset + 13 - INSTANCE_FLOATS],
            lastRange = terrainRanges[terrainRanges.length - 1];
          if (lastRange?.rock === isRock && !startsNewPillar) {
            lastRange.count++;
            continue;
          }
          let instanceStart = offset / INSTANCE_FLOATS,
            rangeVao = instanceStart ? gl.createVertexArray() : vao;
          if (!rangeVao) {
            throw (dispose(), Error("Unable to allocate terrain range"));
          }
          if (instanceStart) {
            setupVao(rangeVao, cubeIndexBuffer, 1, instanceStart);
          }
          terrainRanges.push({
            array: rangeVao,
            start: instanceStart,
            count: 1,
            rock: isRock,
          });
        }
      }
      if (lampVao && lampIndexBuffer) {
        setupVao(lampVao, lampIndexBuffer, 0);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(lampIndices), gl.STATIC_DRAW);
      }
      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      let instanceCount = instanceData.length / INSTANCE_FLOATS,
        drawInstances = (count) =>
          gl.drawElementsInstanced(
            gl.TRIANGLES,
            CUBE_FACE_INDICES.length,
            gl.UNSIGNED_BYTE,
            0,
            count,
          );
      return {
        dispose: dispose,
        drawLights() {
          if (lampVao) {
            gl.useProgram(landscapeProgram);
            gl.uniform1i(landscapeUniforms.flares, 1);
            gl.bindVertexArray(lampVao);
            gl.drawElements(gl.POINTS, lampIndices.length, gl.UNSIGNED_INT, 0);
            gl.uniform1i(landscapeUniforms.flares, 0);
          }
        },
        draw(count = instanceCount) {
          gl.bindVertexArray(vao);
          drawInstances(count);
        },
        drawTerrain(splitPasses) {
          for (let range of terrainRanges) {
            if (
              (gl.bindVertexArray(range.array),
              gl.uniform1f(landscapeUniforms.firstInstance, range.start),
              range.rock)
            ) {
              if (
                (gl.disable(gl.BLEND),
                splitPasses && gl.uniform1i(landscapeUniforms.terrainPass, 1),
                drawInstances(range.count),
                gl.enable(gl.BLEND),
                !splitPasses)
              ) {
                continue;
              }
              gl.uniform1i(landscapeUniforms.terrainPass, 2);
            }
            drawInstances(range.count);
            if (range.rock) {
              gl.uniform1i(landscapeUniforms.terrainPass, 0);
            }
          }
          gl.uniform1f(landscapeUniforms.firstInstance, 0);
        },
      };
    },
    sceneCache = new Map(),
    fallbackFlightMesh = createLandscapeMesh(new Float32Array(TRAVELLERS * INSTANCE_FLOATS)),
    getSceneResources = (name, width, stacked) => {
      let entry = sceneCache.get(name);
      if (!entry || entry.stacked !== stacked || Math.abs(entry.width / width - 1) > 0.015) {
        entry?.mesh.dispose();
        entry?.pieces?.dispose();
        let instanceData = (function (name, width, stacked = width < 1240) {
          let model = new Landscape(
            width,
            345 + 197 * Object.keys(SCENE_BUILDERS).indexOf(name),
            stacked,
            "peaks" === name ? 40960 : undefined,
          );
          SCENE_BUILDERS[name](model);
          return model.data;
        })(name, width, stacked);
        entry = {
          width: width,
          stacked: stacked,
          mesh: createLandscapeMesh(instanceData, name),
          pieces:
            "clouds" === name ? null : createLandscapeMesh(takeSamples(instanceData, width)),
        };
        sceneCache.set(name, entry);
      }
      return entry;
    };
  return {
    draw(state, views, passages) {
      let {
        width: width,
        height: height,
        scroll: scroll,
        time: time,
        dark: dark,
        still: still,
        brush: brush,
      } = state;
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.useProgram(landscapeProgram);
      gl.uniform2f(landscapeUniforms.viewport, width, height);
      gl.uniform2f(landscapeUniforms.eye, state.x, state.y);
      gl.uniform1f(landscapeUniforms.elapsed, time);
      gl.uniform1f(landscapeUniforms.illumination, brush.illumination);
      gl.uniform1f(landscapeUniforms.pulse, state.pulse);
      gl.uniform1f(landscapeUniforms.night, Number(dark));
      let prismData = state.prism.sample();
      for (let view of (gl.uniform4fv(landscapeUniforms.prism, prismData),
      gl.uniform1i(landscapeUniforms.isFlight, 0),
      gl.uniform1i(landscapeUniforms.flares, 0),
      gl.uniform1f(landscapeUniforms.density, gl.drawingBufferHeight / height),
      views)) {
        let screenTop = view.top - scroll;
        if (screenTop >= height || screenTop + view.height <= 0) {
          continue;
        }
        let scale = (ART_HEIGHT * width) / view.height,
          isClouds = "clouds" === view.name,
          dispersionPhase = still || isClouds ? 0 : dispersion(view, height, scroll);
        if (Math.abs(dispersionPhase) >= 1) {
          continue;
        }
        let { mesh: mesh } = getSceneResources(view.name, scale, width <= 900),
          brushPressure =
            view.name !== brush.scene || still ? 0 : brush.pressure * (isClouds ? 0.22 : 1),
          [copyLeft, copyTop, copyRight, copyBottom] = view.copy,
          setCanvasUniforms = (uniforms) => {
            gl.uniform4f(uniforms.canvas, screenTop, view.height, scale, view.right);
            gl.uniform4f(uniforms.tip, brush.x, brush.y, brushPressure, brush.speed);
          };
        if (
          !photograph(
            () => {
              gl.useProgram(landscapeProgram);
              setCanvasUniforms(landscapeUniforms);
              gl.uniform4f(
                landscapeUniforms.copyBox,
                copyLeft,
                copyTop - scroll,
                copyRight,
                copyBottom - scroll,
              );
              gl.uniform1f(landscapeUniforms.entrance, isClouds ? 1 : state.entrance);
              gl.uniform1f(landscapeUniforms.quiet, Number(!still && !isClouds));
              gl.uniform1f(landscapeUniforms.phase, dispersionPhase);
              gl.uniform2f(landscapeUniforms.trail, brush.trailX, brush.trailY);
              gl.enable(gl.CULL_FACE);
              gl.frontFace(gl.CW);
              gl.enable(gl.BLEND);
              if ("peaks" === view.name) {
                mesh.drawTerrain(state.entrance < 1 || 0 !== dispersionPhase);
              } else {
                mesh.draw();
              }
              gl.frontFace(gl.CCW);
              gl.disable(gl.CULL_FACE);
            },
            (prismUniform) => {
              gl.useProgram(printProgram);
              setCanvasUniforms(printUniforms);
              gl.uniform2f(printUniforms.viewport, width, height);
              gl.uniform1f(printUniforms.cardInset, view.cardInset ?? 0);
              gl.uniform4fv(printUniforms.prism, prismUniform);
              gl.uniform1f(printUniforms.dark, Number(dark));
              let [lampAX, lampAY, lampBX, lampBY] = SCENE_LAMP_POSITIONS[view.name];
              gl.uniform4f(
                printUniforms.lamps,
                width <= 900 && "harbor" === view.name ? 0.396 : lampAX,
                lampAY,
                lampBX,
                lampBY,
              );
              gl.enable(gl.BLEND);
              gl.drawArrays(gl.TRIANGLES, 0, 3);
              mesh.drawLights();
            },
            prismData,
          )
        ) {
          throw Error("Unable to develop landscape");
        }
      }
      let transitInfo = still ? null : transit(passages, height, scroll);
      if (transitInfo) {
        gl.useProgram(landscapeProgram);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform1i(landscapeUniforms.isFlight, 1);
        gl.uniform1f(landscapeUniforms.entrance, state.entrance);
        gl.uniform1f(landscapeUniforms.quiet, 1);
        gl.frontFace(gl.CW);
        gl.enable(gl.CULL_FACE);
        let { path: path, endpoint: endpoint, phase: phase, progress: progress } = transitInfo,
          {
            name: sceneName,
            height: endpointHeight,
            overscan = 0,
            right: rightInset,
            copy: [copyLeft, copyTop, copyRight, copyBottom],
          } = endpoint,
          scale = (ART_HEIGHT * width) / endpointHeight,
          flightMesh =
            sceneName && 1 > Math.abs(phase)
              ? (getSceneResources(sceneName, scale, width <= 900).pieces ?? fallbackFlightMesh)
              : fallbackFlightMesh;
        if ((gl.uniform1i(landscapeUniforms.city, Number(!sceneName)), !sceneName)) {
          let aspect = width / (endpointHeight + overscan);
          gl.uniform1f(landscapeUniforms.aspect, aspect);
          gl.uniform1f(landscapeUniforms.portrait, portraitBlend(aspect));
          gl.uniform2f(landscapeUniforms.eye, state.x, -state.y);
        }
        gl.uniform1f(landscapeUniforms.progress, progress);
        gl.uniform1f(landscapeUniforms.phase, phase);
        gl.uniform4f(
          landscapeUniforms.canvas,
          endpoint.top - scroll - overscan,
          endpointHeight + overscan,
          scale,
          rightInset,
        );
        gl.uniform4f(
          landscapeUniforms.copyBox,
          copyLeft,
          copyTop - scroll,
          copyRight,
          copyBottom - scroll,
        );
        gl.uniform4f(
          landscapeUniforms.tip,
          brush.x,
          brush.y,
          sceneName === brush.scene ? brush.pressure : 0,
          brush.speed,
        );
        gl.uniform2f(landscapeUniforms.trail, brush.trailX, brush.trailY);
        gl.uniform4f(
          landscapeUniforms.clearway,
          path.clearStart - scroll,
          path.leftTurn - scroll,
          path.rightTurn - scroll,
          path.inset,
        );
        flightMesh.draw(Math.min(TRAVELLERS, Math.ceil((width <= 900 ? 0.33 : 0.36) * width)));
      }
      gl.frontFace(gl.CCW);
      gl.disable(gl.CULL_FACE);
      gl.bindVertexArray(null);
      gl.disable(gl.BLEND);
    },
    dispose() {
      for (let entry of (fallbackFlightMesh.dispose(), sceneCache.values()))
        (entry.mesh.dispose(), entry.pieces?.dispose());
      sceneCache.clear();
      gl.deleteBuffer(cubeIndexBuffer);
      gl.deleteProgram(landscapeProgram);
      gl.deleteProgram(printProgram);
    },
  };
};
