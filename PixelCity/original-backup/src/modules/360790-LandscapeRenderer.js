/**
 * 滚动景观与转场渲染器
 *
 * 导出 createLandscapeRenderer。实现 peaks（雪山松林缆车）、tide（巨鲸跃海）、crossing（列车大桥）、islands（海岛灯塔）、harbor（港口）、clouds（云海）与 home（全景城市）等场景的体素建模、每帧实例数据更新、跨场景像素方块飞散转场（TRAVELLERS）及棱镜与 Bloom 后处理合成。
 *
 * 模块 ID：360790
 * 来源 chunk：2ab7xbeye0spv.js
 * 以下为原站模块工厂函数的格式化版本，变量名为打包压缩名，GLSL 与运行逻辑未改动。
 */
export default (e) => {
  "use strict";
  var t = e.i(844442),
    o = e.i(353954),
    a = e.i(61241),
    i = e.i(55545),
    l = e.i(689767),
    r = e.i(419406),
    n = e.i(31951);
  let s = `
  if(entrance<1.){
    float column=rig==${i.Rig.grove}?pivot.x:rect.x;
    float seed=hash(floor(column*.22)+floor(depth*997.));
    float wave=.5+.5*sin(.016*column+7.2*depth);
    float delay=.017+.036*seed+.086*wave+.061*depth;
    float bud=smoothstep(delay,delay+.56,entrance);
    float bed=depth>.75?946.:depth>.4?808.:748.;
    if(min(rect.z,rect.w)>113.){
      // The lake is one wide foundation. Only the ripples have edges.
      bud=smoothstep(.0,.32,entrance);
    }else if(kind==${i.Motion.water}){
      // Reflections spread sideways across the waterline.
      float wait=.32*abs(rect.x/W-.5)+.08*random;
      bud=smoothstep(wait,wait+.39,entrance);
      voxel.x=mix(center.x,voxel.x,bud);
    }else if(rig==${i.Rig.summit} || rig==${i.Rig.foothill}){
      // The cap and shaft of one column leave the same ledge together.
      bool summit=rig==${i.Rig.summit};
      float axis=summit?rect.x:pivot.x;
      float rim=summit?sat(abs(axis-pivot.x)/scale):sat(abs(axis/W-.5)*2.);
      float row=hash(floor(axis+.3)+depth*317.);
      float wait=(summit?.104:.022)+.109*(1.-rim)+.089*row;
      bud=smoothstep(wait,wait+.646,entrance);
      voxel.y=mix(summit?pivot.y:788.,voxel.y,bud);
    }else if(rig==${i.Rig.whale}){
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
    }else if(rig==${i.Rig.bridge}){
      // The piers rise from the water. Both halves of the deck and the
      // suspension meet in the middle before the train rolls into view.
      float pier=smoothstep(.018,.414,entrance);
      float upper=smoothstep(.113,.835,entrance);
      float radius=min(abs(center.x-pivot.x),abs(center.x-pivot.y));
      float span=sat(2.*radius/(pivot.y-pivot.x));
      float wait=.077+.49*span+.089*float(kind==${i.Motion.suspension});
      bud=depth>.51?pier:smoothstep(wait,wait+.197,entrance);
      if(kind==${i.Motion.train})bud=smoothstep(.744,.955,entrance);
      float beam=mix(765.,645.,pier);
      float height=voxel.y-645.;
      voxel.y=beam+height*(height<0.?upper:pier)*bud;
    }else if(rig==${i.Rig.island}){
      // A floating shelf forms at the rim. Basalt grows downwards and
      // the town, trees and mill rise from the opposite side.
      float side=sat(abs(rect.x-pivot.x)/(245.*scale));
      float wait=.012+.14*side+.083*seed;
      float rock=smoothstep(wait,wait+.535,entrance);
      float town=smoothstep(.236,.856,entrance);
      bool stone=int(surface.y)==${i.Material.stone};
      bud=stone?rock:town;
      if(kind==${i.Motion.district}){
        float start=.195+.148*hash(a);
        bud=smoothstep(start,start+.61,entrance);
      }
      if(kind==${i.Motion.fall} || kind==${i.Motion.spindrift})
        bud=smoothstep(.399,.918,entrance);
      voxel.y=mix(pivot.y,voxel.y,bud)+scale*137.*(1.-smoothstep(.0,.725,entrance));
    }else if(rig==${i.Rig.coast} || rig==${i.Rig.lighthouse}){
      float rock=smoothstep(.028,.514,entrance);
      float tower=smoothstep(.201,.907,entrance);
      bool shaft=rig==${i.Rig.lighthouse};
      bud=shaft?tower:rock;
      voxel.y=mix(791.,pivot.y,rock)+(voxel.y-pivot.y)*bud;
      if(kind==${i.Motion.beacon})opacity*=smoothstep(.79,.991,entrance);
    }else if(rig==${i.Rig.grove}){
      float root=mix(bed,pivot.y,bud);
      bud=smoothstep(delay+.136,delay+.75,entrance);
      voxel.y=root+(voxel.y-pivot.y)*bud;
      voxel.x=mix(pivot.x,voxel.x,smoothstep(.0,.37,bud));
    }else if(rig==${i.Rig.building}){
      float wait=.038+.188*hash(pivot.x+depth*307.)+.087*depth;
      bud=smoothstep(wait,wait+.636,entrance);
      voxel.y=mix(pivot.y,voxel.y,bud);
      voxel.x=mix(pivot.x,voxel.x,smoothstep(.0,.36,bud));
    }else if(rig==${i.Rig.cable}){
      bud=smoothstep(.283,.877,entrance);
      voxel.y=mix(817.,voxel.y,bud);
    }else if(rig==${i.Rig.cloud} || rig==${i.Rig.balloon}){
      bud=smoothstep(.046+.124*depth,.68+.2*depth,entrance);
      voxel.y=mix(pivot.y+66.*scale,voxel.y,bud);
    }else if(kind==${i.Motion.wing} || depth<.04 || kind==${i.Motion.float}){
      bud=smoothstep(.064,.671,entrance);
      voxel.y+=43.*(1.-bud);
    }else{
      voxel.y=mix(bed,voxel.y,bud);
    }
    opacity*=smoothstep(.0,.23,bud);
    if(flares)opacity*=smoothstep(.62,.95,entrance);
  }
`,
    c = `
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
    f = `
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
    p = `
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

  if(rig==${i.Rig.summit}){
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
  } else if(rig==${i.Rig.foothill}){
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
  } else if(rig==${i.Rig.whale}){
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
  } else if(rig==${i.Rig.building}){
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
  } else if(rig==${i.Rig.bridge} && kind!=${i.Motion.water}){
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
    if(kind==${i.Motion.suspension}){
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
  } else if(rig==${i.Rig.island}){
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
    if(kind==${i.Motion.still} || kind==${i.Motion.float}){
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
    if(kind==${i.Motion.district}){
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
  } else if(rig==${i.Rig.balloon}){
    float brush=power*falloff(pivot-contact,vec2(204.,194.));
    float edge=smoothstep(copyBox.z-100.,copyBox.z+51.,pivot.x*unit);
    float under=smoothstep(copyBox.w+27.,copyBox.w+195.,pivot.y*unit+canvas.x);
    shift=brush*vec2(46.*pull.x+56.*(1.-under),-125.*max(edge*.39,under));
    yaw=.27*eye.x+brush*(.87*pull.x+.51);
    roll=.28*brush*pull.x;
    magnify=1.+.28*brush;
    energy=brush;
    solid=true;
  } else if(rig==${i.Rig.coast} || rig==${i.Rig.lighthouse}){
    // Lift the promontory as a whole. The lantern room, lens, light cone
    // and cap share the exact final course of the masonry.
    float island=power*falloff(pivot-vec2(0.,104.*scale)-contact,vec2(282.,302.)*max(.78,scale));
    float beam=power*falloff(pivot-vec2(0.,191.*scale)-contact,vec2(202.,268.)*max(.84,scale));
    float above=kind==${i.Motion.beacon}?1.:sat((pivot.y-voxel.y)/(181.*scale));
    float base=kind==${i.Motion.beacon}?1.:sat((761.-voxel.y)/(761.-pivot.y));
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
    if(rig==${i.Rig.lighthouse}){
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
    float bank=rig==${i.Rig.lighthouse}?1.:smoothstep(-45.,pivot.x-52.*scale,voxel.x);
    float ledge=rig==${i.Rig.coast}?max(0.,voxel.x-pivot.x-119.*scale):0.;
    float lean=max(0.,stepOut*travel*bank-ledge*.63);
    shift+=vec2(lean,-base*island*(room+extra)*.32);
    energy=max(island,beam);
  } else if(rig==${i.Rig.cloud}){
    float reach=power*falloff(pivot-contact,vec2(267.,202.));
    shift=vec2(66.*pull.x,-56.)*reach*scale;
    shift.y-=local*(24.+26.*random)*scale;
    yaw=.205+eye.x*.12+reach*pull.x*.33;
    pitch=.178+.067*eye.y;
    energy=max(reach*.5,local);
    solid=true;
  } else if(rig==${i.Rig.cable}){
    float lift=power*falloff(vec2(voxel.x-contact.x,603.-contact.y),vec2(279.*widthFactor,263.));
    voxel.y-=lift*101.*(1.-smoothstep(668.,813.,voxel.y));
    energy=lift;
    voxel.xy+=voxel.z*vec2(-.51,.31);
  } else {
    voxel.xy+=voxel.z*vec2(-.51-.11*eye.x,.31+.064*eye.y);
    if(rig==${i.Rig.grove}){
      float rise=power*falloff(pivot-contact,range*1.1);
      float crown=clamp((pivot.y-voxel.y)/max(1.,scale),0.,1.);
      voxel.y-=rise*crown*(.64*scale+27.);
      voxel.x+=rise*crown*pull.x*scale*.25;
    }else if(kind==${i.Motion.water} || kind==${i.Motion.float}){
      shift.y-=local*(kind==${i.Motion.water}?28.:41.);
      shift.x+=pull.x*local*23.;
    }else if(kind==${i.Motion.wing}){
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
  if(power>.001 && rig!=0 && ink>0. && kind!=${i.Motion.water} &&
     kind!=${i.Motion.beacon} && kind!=${i.Motion.train} && kind!=${i.Motion.rotor} &&
     kind!=${i.Motion.district} && rig!=${i.Rig.balloon}){
    float mask=rig==${i.Rig.whale} ? (extrusion<size.x*.76 ? (c<0.?1.:.21) : 0.) : 1.;
    float small=step(longest,39.)*step(1.49,min(size.x,size.y));
    float seed=hash(instance+185.);
    float ribbon=sin(5.*random+center.x*.017+center.y*.012-t*1.87);
    float peel=smoothstep(.65,.99,random)*small;
    if(rig==${i.Rig.bridge} || rig==${i.Rig.cable} ||
       rig==${i.Rig.lighthouse} || rig==${i.Rig.building}) mask=0.;
    if(rig==${i.Rig.foothill})mask*=.65;
    if(rig==${i.Rig.island} && center.y<pivot.y)mask*=.09;
    if(rig==${i.Rig.island} && (kind==${i.Motion.fall}||kind==${i.Motion.spindrift}))mask=0.;
    if(rig==${i.Rig.coast} && center.x>pivot.x && center.y<pivot.y)mask=0.;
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
    d = `
uniform vec4 canvas;
float clearance(vec2 screen){
  float horizon=(screen.y-canvas.x)/canvas.y;
  float mask=smoothstep(.026,.112,horizon)*(1.-smoothstep(.839,.999,horizon));
  if(canvas.w>0.)mask*=1.-smoothstep(canvas.w-112.,canvas.w,screen.x);
  return mask;
}
`,
    h = `
vec3 albedo(int rig,int kind,float ink){
  int material=int(surface.y);
  vec3 gold=vec3(1.,.65,.21);
  vec3 pearl=vec3(1.,.88,.64);
  vec3 slate=vec3(.12,.26,.39);
  vec3 lagoon=vec3(.045,.82,.79);
  if(material==${i.Material.glass})return vec3(.026,.08,.14);
  if(material==${i.Material.water} || kind==${i.Motion.foam})
    return mix(lagoon,vec3(.84,1.,1.),ink<0.?.91:sat(ink));
  if(material==${i.Material.lamp} || ink<0.)return mix(gold,pearl,.44);
  if(kind==${i.Motion.water})return mix(vec3(.05,.41,.72),lagoon,sat(ink*3.));
  if(material==${i.Material.foliage})
    return mix(vec3(.02,.29,.3),vec3(.38,.78,.33),sat(1.2-ink*1.76));
  if(rig==${i.Rig.whale}){
    // The model stores the longitudinal section and its shaded belly.
    float back=smoothstep(.29,.45,ink);
    float wave=.5+.5*sin(9.*motion.y+.027*rect.y);
    vec3 blue=mix(vec3(.031,.14,.49),lagoon,.07+.5*wave);
    return mix(vec3(.52,.79,.97),blue,back);
  }
  if(rig==${i.Rig.cloud} || kind==${i.Motion.wing})
    return mix(vec3(.53,.63,.91),pearl,sat(.58+(joint.z-rect.y)/85.-ink));
  if(rig==${i.Rig.bridge} || rig==${i.Rig.cable}){
    if(kind==${i.Motion.suspension} || kind==${i.Motion.train})return gold;
    return mix(vec3(.32,.075,.064),vec3(1.,.49,.16),sat(.96-ink));
  }
  if(rig==${i.Rig.lighthouse} || rig==${i.Rig.balloon})
    return mix(pearl,vec3(.93,.22,.095),smoothstep(.24,.43,ink));
  if(material==${i.Material.snow})return vec3(.93,.95,1.);
  if(material==${i.Material.stone}){
    if(rig==${i.Rig.island}){
      float rim=smoothstep(-18.,34.,(joint.z-rect.y)/joint.w);
      return mix(vec3(.24,.22,.31),vec3(.15,.64,.39),rim);
    }
    float ridge=smoothstep(275.,620.,joint.z-rect.y);
    return mix(slate,vec3(.35,.49,.77),ridge);
  }
  if(kind==${i.Motion.district} || rig==${i.Rig.building})
    return mix(slate,vec3(.19,.7,.78),hash(floor(joint.y+motion.y)));
  if(rig==${i.Rig.island} || kind==${i.Motion.float})
    return mix(pearl,vec3(.87,.25,.1),smoothstep(.28,.48,ink));
  return paint.y<.04 ? gold : slate;
}
`,
    x = `#version 300 es
${n.cinemaCoordinates}
${l.foundryLots}
${r.pigmentVertex}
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
const float H=${i.ART_HEIGHT}.;
float falloff(vec2 delta,vec2 extent){
  vec2 q=delta/extent;
  return exp(-dot(q,q));
}
${c}
${h}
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
    // Choose a real lot on the corresponding bank. Reuse the foundry's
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
  if(kind==${i.Motion.wind}) {
    center+=vec2(b*sin(.19*t+a),c*cos(.32*t+a));
  } else if(kind==${i.Motion.water}) {
    center+=vec2(b*sin(.48*t+a),c*sin(.87*t+2.*a));
    size.x*=.87+.28*sin(1.35*t+a);
    opacity*=.76+.24*sin(1.25*t+a);
  } else if(kind==${i.Motion.train}) {
    center.x+=fract(a+t*b+pass*.24)*(W+c)-c*.5;
  } else if(kind==${i.Motion.cable}) {
    float along=fract(a+t*b+.049*pass)*1.16-.08;
    center+=vec2(along*W,659.-166.*along+56.*4.*along*(1.-along)+c);
  } else if(kind==${i.Motion.wing}) {
    center.x+=54.*sin(t*.32+c);
    center.y+=12.*sin(t*.78+c)+.74*abs(b)*sin(t*4.71+a);
  } else if(kind==${i.Motion.fall}) {
    float d=fract(t*195./b+c);
    center.y=a+d*b;
    opacity*=smoothstep(0.,.045,d)*(1.-smoothstep(.94,1.,d));
  } else if(kind==${i.Motion.float}) {
    center+=vec2(b*sin(.29*t+a),c*sin(.58*t+a));
  } else if(kind==${i.Motion.rotor}) {
    float twist=clamp((tip.x-a)/(262.*scale),-1.,1.);
    float reach=tip.z*falloff(vec2(a,b)-tip.xy,vec2(361.,297.)*scale);
    rotate=t*c+pass*.45+reach*(2.88*twist+1.7);
    float blade=smoothstep(.573,.984,entrance);
    center=vec2(a,b)+rot(rotate)*(center-vec2(a,b))*blade;
    opacity*=blade;
  } else if(kind==${i.Motion.beacon}) {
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
  } else if(kind==${i.Motion.spindrift}) {
    float d=fract(a+t*.79);
    center+=vec2((b-18.)*d,-sin(d*3.14159)*c);
    opacity*=sin(d*3.14159);
  } else if(kind==${i.Motion.glint}) {
    opacity*=.7+.3*sin(t*1.36+a);
  } else if(kind==${i.Motion.foam}) {
    float d=fract(a+t*.42);
    center.x+=d*b;
    center.y+=c*sin(d*3.14159);
    opacity*=sin(d*3.14159);
  }
  float longest=max(size.x,size.y);
  ${f}
  // Rock opacity is uniform across the eight corners. Once grown, reject
  // the other pass before doing the pointer deformation a second time.
  if(terrainPass!=0 && entrance>=1. && (terrainPass==1)!=(opacity>=1.)){
    gl_Position=vec4(-4.,0.,0.,1.);
    return;
  }
  vec3 piece=vec3(rot(rotate)*((corner.xy-.5)*size),(corner.z-.5)*extrusion);
  if(scatter>0.)piece.yz=rot(spin)*piece.yz;
  vec3 voxel=vec3(center,z-.5*extrusion)+piece;
  ${p}
  ${s}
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
    float radius=rig==${i.Rig.cable}?79.:rig==${i.Rig.lighthouse}?202.:133.;
    gl_PointSize=clamp(unit*density*radius*(1.+.38*light.x),1.,266.);
    opacity*=.84+.13*cos(t*1.83+random*8.);
  }
  vec2 screen=voxel.xy*unit+vec2(0.,canvas.x);
  if(tipLight.z>0. && !flares){
    pigment=albedo(rig,kind,ink);
    // Use the same contact field that bends the spine, lifts the crags
    // and tensions the cables. A moving surface can leave the pointer.
    float influence=light.x;
    if(rig==${i.Rig.bridge} || rig==${i.Rig.cable}){
      float span=abs(voxel.x-contact.x)/widthFactor;
      influence=max(influence,power*bell(span/415.)*bell((contact.y-511.)/378.));
    }
    if(rig==${i.Rig.whale})influence*=1.33;
    // Background layers collect reflected light without flattening the
    // contrast between the landmark and the distant shore.
    float layer=rig==0?.45:rig==${i.Rig.building}?.72:1.;
    float contactLight=smoothstep(.10,.88,influence);
    float direct=revealAt(screen,screen);
    reveal=max(contactLight,direct*.62)*layer;
    if(illumination<1. && reveal>0.){
      // Run along a spine or a cable, but climb terraces from below.
      bool span=rig==${i.Rig.whale} || rig==${i.Rig.bridge} || rig==${i.Rig.cable};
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
    m = `#version 300 es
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
${d}
${r.pigmentFragment}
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
  float gloss=material==${i.Material.metal} ? .84 :
              material==${i.Material.snow} ? .62 : material==${i.Material.skin} ? .72 : .33;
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
  float seam=rim*(material==${i.Material.skin}?.13:material==${i.Material.stone}?.076:.036);
  float value=body*(1.13-.57*keyLight);
  float day=1.-1.19*value+body*(shine+.22*ripple+seam);
  if(material==${i.Material.snow})day+=.07;
  if(material==${i.Material.foliage})day-=.044;
  float dark=body*(.71+.65*keyLight+shine+seam)+ripple*min(.74,body*2.);
  if(material==${i.Material.snow})dark+=.35;
  if(material==${i.Material.glass}){day=.014; dark=.061;}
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
    if(material==${i.Material.snow})
      surfaceColor=mix(vec3(.38,.56,.87),vec3(1.,.82,.57),min(1.,.77*top+.52*sun+.29*crest));
    if(material==${i.Material.skin}){
      float caustic=.5+.5*sin(.044*position.x+.063*position.y+LIGHT_WAVE.w*2.);
      surfaceColor+=vec3(.12,.87,1.)*crest*(.19+.65*top)*caustic;
    }
    if(ink<0. || material==${i.Material.water})surfaceColor=pigment;
    surfaceColor=mix(surfaceColor,vec3(1.,.81,.38),light.y);
    paintLayer.rgb=clamp(surfaceColor,0.,1.)*paintLayer.a;
  }
}
`,
    v = `#version 300 es
precision highp float;
uniform sampler2D film;
uniform sampler2D tight;
uniform sampler2D soft;
uniform sampler2D wide;
uniform vec2 viewport;
${d}
uniform float cardInset;
uniform vec4 tip;
uniform vec4 lamps;
uniform float dark;
uniform float bloom;
in vec2 tex;
out vec4 color;
${t.silverPrint}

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
  float hover=tip.z*spot((p*scale-tip.xy/${i.ART_HEIGHT}.)*3.9);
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
  var g = e.i(146289);
  function u(e, t, o, a, l) {
    let r = e.width,
      n = e.random,
      s = l * e.unit,
      c = 24 * s;
    e.plane = o;
    for (let o = -80; o < r + 70; o += c) {
      let l = 2 * Math.abs(o / r - 0.5),
        c = 0.69 * (0, i.bell)((l - 0.86) * 6) + 0.39 * l,
        f = (0, i.snap)(s * (25 + (n() ** 2 * 0.76 + 0.48) * 235 * c + 52 * n()), 6),
        p = s * (16 + 24 * n()),
        d = a * (0.733 + 0.339 * n()),
        h = t - f;
      (e.rig(i.Rig.building, o + p / 2, t, p),
        e.box(o, h, p, f, d, 13 * s),
        e.box(o, h, Math.max(2.4 * s, 0.16 * p), f, 1.16 * d, 5 * s),
        e.box(o + 0.81 * p, h, Math.max(2.2 * s, 0.19 * p), f, 0.8 * d, 8 * s),
        e.box(o - 1.4 * s, h, p + 2.8 * s, 3.2 * s, 0.9 * d, 15 * s));
      for (let t = 0; t < p / s - 6; t += 7)
        for (let a = 6; a < f / s - 6; a += 11) {
          if (n() > 0.54) continue;
          let i = n() > 0.84;
          e.box(
            o + (t + 3) * s,
            h + a * s,
            3.4 * s,
            5 * s,
            i ? -0.826 : 0.32 * d,
            s,
            i ? 0.78 : 0.61,
          );
        }
      let x = h,
        m = o,
        v = p,
        g = 1 + Number(n() > 0.4) + Number(n() > 0.74);
      for (let t = 0; t < g; t++) {
        let o = v * (0.11 + 0.08 * n()),
          a = Math.max(5 * s, (f * (0.075 + 0.065 * n())) / (1 + 0.5 * t));
        ((m += o),
          (v -= 2 * o),
          (x -= a),
          e.box(m, x, v, a + 1, d * (1.01 + 0.05 * t), s * (11 - 2 * t)),
          e.box(m - 1.2 * s, x, v + 2.4 * s, 2.6 * s, 0.88 * d, s * (13 - 2 * t)),
          e.box(m + 0.22 * v, x + 4 * s, 0.5 * v, 2.2 * s, 0.55 * d, 3 * s));
      }
      let u = 0.58 * v,
        b = m + (v - u) * 0.5;
      if (
        (e.box(b, x - 6 * s, u, 7 * s, 0.93 * d, 9 * s),
        e.box(b - s, x - 7 * s, u + 2 * s, 2 * s, 0.78 * d, 10 * s),
        n() > 0.48 &&
          (e.box(b + 0.2 * u, x - 13 * s, 0.44 * u, 6 * s, 1.06 * d, 6 * s),
          e.box(b + 0.16 * u, x - 14 * s, 0.52 * u, 1.8 * s, 0.84 * d, 7 * s)),
        n() > 0.56)
      ) {
        let t = m + v * (0.34 + 0.3 * n()),
          a = (20 + 32 * n()) * s;
        (e.box(t, x - a - 6 * s, 2 * s, a, 0.92 * d, s),
          e.box(t - 3 * s, x - 0.62 * a, 8 * s, 1.8 * s, 0.86 * d, s),
          e.moving(i.Motion.glint, 0.1 * o),
          e.box(t - s, x - a - 8 * s, 4 * s, 3 * s, -0.93, 1),
          e.still());
      }
    }
    e.rig();
  }
  function b(e, t, o, a, i, l, r) {
    let n = o - t,
      s = a !== i || e.stacked ? 0.75 : 2.46,
      c = Math.cosh(s) - 1;
    for (let o = 0; o <= n; o += 3) {
      let f = o / n,
        p = 1 - (Math.cosh((1 - 2 * f) * s) - 1) / c,
        d = a + (i - a) * f + l * p;
      (e.box(t + o, d, 3.52, 4.2 * r, 0.587, 3 * r),
        e.box(t + o, d + 9 * r, 3.64, 2.6 * r, 0.419, 2 * r),
        Math.round(o / 3) % 9 == 0 && e.box(t + o, d, 2.7 * r, 645 - d, 0.371, 1.7 * r));
    }
  }
  function y(e, t, o, a) {
    let l = e.random,
      r = 765 - o,
      n = 29 * a;
    for (let l = 0; l < 2; l++) {
      let s = t + 36 * l * a,
        c = o - 18 * l * a,
        f = c + r;
      (e.box(s - 12 * a, c - 8, 23 * a, 13 * a, 0.481, 11 * a),
        e.box(s - 7 * a, c - 16, 15 * a, 9 * a, 0.626, 8 * a),
        e.box(
          s - 4 * a,
          c - 22,
          6 * a,
          6 * a,
          -0.93,
          3 * a,
          1,
          1,
          1 === l ? i.Material.lamp : i.Material.metal,
        ));
      let p = 0;
      for (let t = c; t < f - 2; t += n, p++) {
        let o = Math.min(n + 1.5, f - t);
        (e.box(s - 12 * a, t, 26 * a, o, 0.549, 13 * a),
          e.box(s - 9 * a, t + 2.6 * a, 6 * a, Math.max(2, o - 5 * a), 0.332, 3 * a),
          e.box(s + 6.5 * a, t + 2 * a, 5.5 * a, Math.max(2, o - 4 * a), 0.635, 7 * a),
          e.box(s - 14 * a, t + o - 3.4 * a, 30 * a, 4.4 * a, 0.664, 15 * a),
          e.box(s - 11 * a, t, 24 * a, 2.6 * a, 0.44, 10 * a),
          p % 2 == 0 && e.box(s - 3 * a, t + 9 * a, 2.4 * a, 4 * a, 0.3, 2 * a));
      }
      e.box(s - 15 * a, c + 5 * a, 31 * a, 8 * a, 0.664, 14 * a);
    }
    let s = [0.08, 0.274, 0.47, 0.802];
    for (let i = 0; i < s.length; i++) {
      let l = o + s[i] * r;
      if (
        (e.box(t - 4 * a, l, 42 * a, 8.5 * a, 0.58, 14 * a),
        e.box(t - 4 * a, l, 42 * a, 2.4 * a, 0.42, 7 * a),
        e.box(t - a, l + 8.5 * a, 36 * a, 2.8 * a, 0.667, 9 * a),
        i + 1 < s.length)
      ) {
        let n = o + s[i + 1] * r;
        (e.line(t + 6 * a, l + 9 * a, t + 32 * a, n, 3.3 * a, 0.61, 9 * a),
          e.line(t + 32 * a, l + 9 * a, t + 6 * a, n, 3.3 * a, 0.44, 6 * a),
          e.box(t + 4 * a, n - 3 * a, 30 * a, 3.2 * a, 0.52, 8 * a));
      }
    }
    (e.box(t - 24 * a, 737, 86 * a, 39, 0.57, 22), e.box(t - 30 * a, 756, 98 * a, 22, 0.666, 20));
    for (let o = 0; o < 18; o++)
      (e.moving(i.Motion.water, t + o, 9, 3),
        e.box(
          t + (l() - 0.5) * 62 * a,
          765 + 7 * o,
          18 + 61 * l() * a,
          4,
          0.29,
          3,
          0.68 - 0.028 * o,
        ));
    e.still();
  }
  function w(e, t, o, a, l, r, n) {
    let s = e.random,
      c = e.compact ? 9 : r > 0.4 ? 11 : 15,
      f = 0.5 * a,
      p = Math.ceil(f / c),
      d = l - o,
      h = Math.round(Math.min(26, (0.62 * f) / c));
    e.rig(i.Rig.summit, t, l, f);
    for (let a = -Math.round(0.69 * h); a <= h; a++) {
      let f = a / h,
        x = a * c;
      for (let a = -p; a <= p; a++) {
        let h = a / p,
          m = t + (a - 0.5) * c,
          v = h + 0.19 * f + 0.036 * Math.sin(8.2 * f),
          g = Math.hypot(h, 0.91 * f),
          u = Math.atan2(f, h),
          b = Math.cos(7 * u + n + 0.17 * Math.sin(11 * g)),
          y = Math.sin(14 * u + n + 0.44 * Math.sin(6 * g)),
          w =
            g *
            (0.96 + (0.11 * b + 0.045 * y + 0.037 * Math.sin(21 * u + n)) + 0.089 * Math.sign(v)),
          M =
            (11 * Math.sin(32 * h + 6 * f + n) + 7 * Math.cos(24 * f - 11 * h)) *
            (0, i.clamp)(6 * g),
          k = (0, i.snap)(o + w * d + M + c * s() * 0.75, 0.76 * c);
        if (k >= l - 6) continue;
        let $ = k < o + d * (0.28 + 0.139 * b + 0.071 * y + 0.062 * s()),
          z =
            r *
            (v > 0 ? 0.97 : 0.62) *
            (0.86 + 0.11 * y + 0.18 * s()) *
            (1 - 0.35 * (0, i.clamp)((g - 0.4) * 1.7)),
          R = c * (0.76 + 0.61 * s());
        e.box(m, k + 0.6 * R, c + 1, l - k + c, z, c + 1, 1, x, i.Material.stone);
        let A = $ ? z * (0.24 + 0.24 * s()) : 0.83 * z;
        if (
          (e.box(
            m - 0.1,
            k,
            c + 1.2,
            R,
            A,
            c + 1.7,
            1,
            x + 0.5,
            $ ? i.Material.snow : i.Material.stone,
          ),
          s() > 0.68)
        ) {
          let t = c * (0.31 + 0.48 * s());
          e.box(
            m + s() * (c - t),
            k - 0.68 * t,
            t,
            t,
            0.79 * A,
            t,
            1,
            x - s() * (c - t),
            i.Material.snow,
          );
        }
      }
    }
    e.rig();
  }
  function M(e, t, o, a, l, r, n) {
    let s = e.random;
    for (let c = -50; c < e.width * l; c += 10) {
      let f = c / (e.width * l),
        p = t < 0 ? c : e.width - c - 10,
        d = (0, i.snap)(o(f) + 8 * s(), 6),
        h = r * (0.83 + 0.22 * s() + 0.12 * Math.sin(0.033 * c)),
        x = a + 7 * Math.cos(0.035 * c) + (0, i.snap)(8 * s());
      e.box(p, d, 10.75, x - d, h, 9);
      for (let t = 0; t < 5; t++) {
        let t = d + 14 * Math.floor(s() * (a - d) * 0.068);
        e.box(p, t, 4 + 8 * s(), Math.min(x - t, 15 + 34 * s()), h * (0.61 + 0.32 * s()), 5, 0.88);
      }
      (e.box(p, d, 11, 5 + 8 * s(), 0.6 * h, 9),
        x < 870 && (e.box(p - 2, x - 7, 15, 7, 1.07 * h, 5), e.reflection(p, x, 10, 0.8 * h)),
        0.73 > s() && e.pine(p, d + 1, (0.3 + 0.95 * s()) * n, 1.12 * h));
    }
  }
  function k(e, t, o, a) {
    let l = (t, o, i, l, r, n) => {
      e.box(t * a, o * a, i * a, l * a, r, n * a);
    };
    (e.moving(i.Motion.cable, t, o, o < 0 ? 7 * a : 0),
      l(-5, -3, 12, 6, 0.78, 3),
      l(-1, 0, 4, 26, 0.7, 3),
      l(-15, 21, 31, 5, 0.7, 4),
      l(-19, 26, 39, 22, 0.69, 9),
      l(-16, 48, 33, 5, 0.63, 8),
      l(-14, 53, 29, 2, 0.47, 5));
    for (let e = 0; e < 3; e++) l(-16 + 12 * e, 29, 9, 11, 1 === e ? -0.91 : 0.12, 1.5);
    (l(-17, 43, 33, 2, 0.24, 1),
      e.box(12 * a, 42 * a, 4 * a, 3 * a, -0.98, 2 * a, 1, a, i.Material.lamp),
      e.still());
  }
  function $(e, t, o, a, l) {
    let r = (i, l, r, n, s, c = 1) => {
      e.box(t + i * a, o + l * a, r * a, n * a, s, c * a);
    };
    (e.moving(i.Motion.float, l, 18 * Math.sqrt(a), 3 * a),
      r(-2, -91, 2, 89, 0.68, 2),
      r(-37, -9, 73, 6, 0.591, 4),
      r(-32, -3, 62, 5, 0.667, 3),
      r(-26, 0, 52, 4, 0.568, 2),
      r(-7, -94, 15, 4, 0.54));
    for (let e = 0; e < 23; e++) {
      let t = 1 + Math.floor(1.56 * e);
      (r(-t - 4, -86 + 3.1 * e, t, 3.8, 0.36 - 0.09 * Math.sin(0.13 * e), 2),
        e > 6 && r(1, -86 + 3.1 * e, (e - 5) * 1.67, 3.6, 0.192, 2));
    }
    r(-18, -14, 33, 5, 0.385);
    for (let e = 0; e < 10; e++)
      r(-22 + 6 * Math.sin(e), 7 + 4 * e, 43 - 3 * e, 2, 0.18 - 0.013 * e);
    e.still();
  }
  function z(e, t, o, a, l, r, n, s, c, f, p = !1) {
    let d = e.random,
      h = Math.hypot(l, r),
      x = Math.ceil(h);
    for (let m = 0; m <= x; m++) {
      let v = m / x,
        g = n * Math.sin(Math.PI * v),
        u = s * (0.6 * (1 - v) + 0.75 * Math.sin(v * Math.PI));
      for (let n = -Math.floor(u); n <= u; n++) {
        let s = n + g,
          x = l * v - (r * s) / h,
          m = r * v + (l * s) / h,
          b = Math.abs(n) / Math.max(0.01, u);
        (e.moving(i.Motion.whale, f + (p ? 0 : x / 149), e.unit, p ? v : 0),
          e.box(
            t + (0, i.snap)(x, 0.5) * a,
            o + (0, i.snap)(m, 0.5) * a,
            1.52 * a,
            1.52 * a,
            c * (0.92 - 0.23 * b + 0.12 * d()),
            a * (1.05 + 2 * (1 - b)),
            1,
            e.z + a * (p ? 8 * v : 0.26 * x),
          ));
      }
    }
  }
  function R(e, t, o, a, i) {
    e.box(t, o - 23 * a, 51 * a, 24 * a, 0.55 * i, 13 * a);
    for (let l = 0; l < 5; l++)
      e.box(t + (3 * l - 4) * a, o - (26 + 3 * l) * a, (59 - 6 * l) * a, 4 * a, i, 14 * a);
    for (let l of (e.box(t + 35 * a, o - 48 * a, 6 * a, 14 * a, 0.89 * i, 5 * a),
    e.box(t + 19 * a, o - 16 * a, 9 * a, 17 * a, i, 3 * a),
    [7, 32, 41]))
      e.box(t + l * a, o - 15 * a, 5 * a, 8 * a, -0.84, a);
  }
  function A(e, t, o, a, l, r) {
    let n = e.random,
      s = 10 * a;
    (e.rig(i.Rig.island, t, o, a), (e.material = i.Material.stone));
    for (let r = -24; r <= 24; r++) {
      let c = r / 24,
        f = t + s * r,
        p = s * (6 * Math.sqrt(1 - c * c) + 0.6 * Math.sin(7 * c));
      e.z = p;
      let d =
          (37 + 151 * (0, i.bell)(2.29 * c) + 38 * n() + 48 * (0, i.bell)((c + 0.51) * 7)) *
          Math.sqrt(1 - c * c),
        h = l * (0.67 + 0.16 * Math.sin(13 * c) + 0.26 * n() + 0.135 * c),
        x = o + (11 * Math.sin(5 * c) + (0, i.snap)(5 * n(), 4) - 11 * c * c) * a;
      e.box(f, x, s + 1, d * a, h, 2 * p + s);
      for (let t = 0; t < d / 13; t++) {
        let o = s * (0.6 + 0.38 * Math.sin(3.12 * r + 0.21 * t)),
          i = x + 13 * t * a;
        e.box(
          f,
          i,
          0.96 * s,
          Math.min(13 * a, x + d * a - i),
          h * (0.87 + 0.16 * Math.cos(t + 0.59 * r)),
          o,
          1,
          p + o,
        );
      }
      for (let t = 0; t < 3; t++)
        e.box(f, x + d * a * 0.57 * n(), 0.52 * s, (0.24 * d * n() + 4) * a, 0.788 * h, 0.53 * s);
      if (
        (e.box(f, x - 3 * a, s + 1, 17 * a, 0.54 * h, s),
        e.box(f, x - 5 * a, s + 1, 6 * a, 0.33 * h, s),
        n() > 0.38)
      ) {
        e.moving(i.Motion.float, 0.11 * r, 3, 12 * n() + 4);
        let t = s * (0.25 + n());
        (e.box(f, x + d * a + (9 + 43 * n()) * a, t, t, 0.83 * h, 0.92 * t), e.still());
      }
    }
    for (let i = -23; i <= 23; i++) {
      let c = i / 24,
        f = t + i * s,
        p = Math.round(6 * Math.sqrt(1 - c * c));
      for (let t = -p; t <= p; t++) {
        e.z = t * s;
        let p = o + a * (-55 + 1.27 * Math.max(0, t) ** 2 + 8 * c * c + 4 * Math.cos(1.2 * i + t)),
          d = l * (0.46 + 0.18 * n() + 0.09 * Math.sin(0.4 * i + 0.6 * t));
        (e.box(f, p, s + 0.83, o - p + 15 * a, d, s + a),
          e.box(f, p - 2 * a, s + 0.88, 4 * a, 0.69 * d, s + a, 1, e.z + a),
          t < 0 &&
            ("forest" === r || Math.abs(c) > 0.45) &&
            n() > 0.38 &&
            e.pine(f, p + 3 * a, (22 + 68 * n()) * a, l * (0.68 + 0.4 * n())));
      }
    }
    ((e.material = i.Material.block),
      (e.z = 0),
      "town" === r
        ? (function (e, t, o, a, l) {
            let r = e.random,
              n = o - 49 * a;
            for (let o = 0; o < 12; o++) {
              let s = t + (o - 6) * 21 * a,
                c = a * (34 + 90 * r() + 121 * (0, i.bell)((o - 7) * 0.47)),
                f = n - c,
                p = l * (0.713 + 0.25 * r()),
                d = 7 === o || 3 === o || 10 === o,
                h = a * (15 + 6 * Math.cos(2.4 * o)),
                x = 6 * a * Math.sin(1.6 * o);
              if (
                (e.moving(i.Motion.district, s + 12 * a, n, c + (d ? 41 : 19) * a),
                e.box(s, f, 24 * a, c + 201 * a, p, h, 1, x),
                e.box(s - a, f, 26 * a, 3 * a, 1.21 * p, h + a, 1, x + a),
                e.box(s + 3 * a, f - 9 * a, 18 * a, 10 * a, 0.9 * p, 0.7 * h, 1, x - a),
                e.box(s + 6 * a, f - 13 * a, 12 * a, 5 * a, 1.05 * p, 0.52 * h, 1, x - 2 * a),
                d)
              ) {
                (e.box(s + 10 * a, f - 21 * a, 5 * a, 9 * a, 1.13 * p, 6 * a, 1, x - 3 * a),
                  e.box(s + 12 * a, f - 38 * a, 1.5 * a, 19 * a, p, a, 1, x - 4 * a));
                let t = e.plane > 0.4 && 7 === o;
                e.box(
                  s + 11 * a,
                  f - 40 * a,
                  3.5 * a,
                  3.5 * a,
                  -0.94,
                  2 * a,
                  1,
                  x - 3 * a,
                  t ? i.Material.lamp : i.Material.metal,
                );
              }
              for (let t = 0; 12 * t * a < c + 195 * a; t++) {
                let o = f + (12 * t + 5) * a;
                for (let t = 0; t < 3; t++) {
                  let i = r(),
                    l = i > 0.73 ? -0.87 : p * (0.16 + 0.43 * i);
                  e.box(s + (6.4 * t + 3) * a, o, 3.5 * a, 6 * a, l, 1.5 * a, 0.92, x + 0.9 * a);
                }
                t % 3 == 2 &&
                  e.box(s - a, o + 7 * a, 26 * a, 2 * a, 1.12 * p, h + 2 * a, 1, x + 1.4 * a);
              }
            }
            e.still();
          })(e, t, o, a, l)
        : "farm" === r &&
          ((e.z = 18 * a),
          R(e, t - 112 * a, o - 44 * a, 0.95 * a, l),
          (e.z = 31 * a),
          R(e, t + 63 * a, o - 36 * a, 1.21 * a, l),
          (e.z = 8 * a),
          (function (e, t, o, a, l) {
            let r = e.random,
              n = o - 109 * a;
            for (let o = 0; o < 22; o++) {
              let i = a * (24 + 0.87 * o);
              e.box(t - 0.5 * i, n + 5 * o * a, i, 5.65 * a, l * (0.68 + 0.108 * r()), 11 * a);
              let s = n + 5 * o * a;
              (e.box(t - 0.5 * i, s, 0.14 * i, 5.6 * a, 0.53 * l, 4 * a, 1, e.z + a),
                e.box(t + 0.36 * i, s, 0.14 * i, 5.6 * a, 0.91 * l, 4 * a, 1, e.z + a),
                o % 6 == 0 &&
                  (e.box(t - 3 * a, s, 8 * a, 10 * a, l, 3 * a, 1, e.z + a),
                  e.box(t - 2 * a, s + a, 5 * a, 7 * a, -0.87, 2 * a, 1, e.z + 2 * a)));
            }
            for (let o = 0; o < 6; o++)
              e.box(t - (18 - 3 * o) * a, n - 4 * o * a, (36 - 6 * o) * a, 4.42 * a, l, 7 * a);
            let s = n + 49 * a;
            e.box(t - 24 * a, s, 48 * a, 6 * a, l, 22 * a, 1, e.z + 8 * a);
            for (let o = -5; o <= 5; o++)
              e.box(t + (4.6 * o - 0.5) * a, s - 7 * a, 1.35 * a, 8 * a, l, a, 1, e.z + 8 * a);
            (e.box(t - 24 * a, s - 8 * a, 48 * a, 1.65 * a, l, 2 * a, 1, e.z + 8 * a),
              e.box(t - 6 * a, o - 18 * a, 12 * a, 19 * a, 1.25 * l, 2 * a));
            let c = e.z;
            ((e.z += 26 * a), e.box(t - 5 * a, n - 5 * a, 10 * a, 10 * a, 0.68, 21 * a));
            let f = r() * i.TAU;
            e.moving(i.Motion.rotor, t, n, 0.45 + 0.18 * r());
            for (let o = 0; o < 4; o++) {
              let r = f + (o * i.TAU) / 4;
              for (let o = 0; o < 27; o++) {
                let i = 3.6 * o * a;
                for (let s = 0; s < (o > 6 ? 4 : 1); s++) {
                  let c = Math.cos(r) * i - Math.sin(r) * s * 3.8 * a,
                    f = Math.sin(r) * i + Math.cos(r) * s * 3.8 * a;
                  e.box(
                    t + c,
                    n + f,
                    4.2 * a,
                    4.2 * a,
                    0 === s || o % 5 == 0 ? 1.21 * l : 0.7 * l,
                    3 * a,
                  );
                }
              }
            }
            (e.still(),
              (e.z += 6 * a),
              e.box(t - 6 * a, n - 6 * a, 13 * a, 13 * a, 1.13 * l, 7 * a),
              e.box(t - 3 * a, n - 3 * a, 5 * a, 5 * a, -0.89, 4 * a, 1, e.z + a, i.Material.lamp),
              (e.z = c));
          })(e, t + 4 * a, o - 48 * a, 1.21 * a, l),
          (e.z = 8 * s),
          e.waterfall(t - 76 * a, o - 7 * a, o + 242 * a, 26 * a),
          e.waterfall(t - 42 * a, o - 11 * a, o + 186 * a, 10 * a)),
      (e.z = 4.9 * s));
    for (let i = 0; i < 13; i++) {
      let r = t + (i % 2 ? 1 : -1) * (116 + 65 * n()) * a;
      e.pine(r, o - 15 * a, (24 + 39 * n()) * a, l * (0.84 + 0.21 * n()));
    }
    ((e.z = 0), e.rig());
  }
  function T(e, t, o, a, l, r) {
    (e.rig(i.Rig.balloon, t, o, a), e.moving(i.Motion.float, r, 26 * a, 16 * a));
    for (let i = -9; i <= 13; i++) {
      let r = Math.round(Math.sqrt(Math.max(0, 92.16 - (i <= 0 ? i * i : i * i * 0.431))));
      for (let n = -r; n <= r; n++) {
        let s = 4 * a * Math.sqrt((r + 0.5) ** 2 - n * n),
          c = Math.abs(n) / r,
          f = c > 0.66 ? 0.86 : c < 0.25 ? 1 : 0.53;
        e.box(
          t + 4 * n * a,
          o + 4 * i * a,
          4.3 * a,
          4.3 * a,
          l * f * (0.81 + (0.18 * (i + 9)) / 22),
          2 * s,
          1,
          s,
        );
      }
    }
    for (let i of (e.box(t - 8 * a, o + 67 * a, 18 * a, 13 * a, l, 4 * a), [-1, 1]))
      e.box(t + 7 * i * a, o + 54 * a, 2 * a, 15 * a, l, a);
    (e.still(), e.rig());
  }
  let B = {
      peaks: function (e) {
        let t = e.width,
          o = e.random,
          a = e.unit;
        (e.sun(0.603 * t, 305, 94 * a, 0.153),
          (e.plane = 0.08),
          e.cloud(0.49 * t, 253, 0.68 * a, 0.113, 0.7),
          e.cloud(0.9 * t, 216, 1.25 * a, 0.115, 4.3),
          e.ridge(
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
          ),
          (e.plane = 0.12),
          w(e, 0.535 * t, 357, 0.66 * t, 694, 0.242, 1),
          w(e, 0.942 * t, 256, 0.54 * t, 685, 0.294, 5),
          (e.plane = 0.24),
          w(e, 0.747 * t, 139, 0.62 * t, 680, 0.478, 2.56),
          (e.plane = 0.28),
          e.cloud(0.94 * t, 388, 0.87 * a, 0.15, 3),
          e.cloud(0.605 * t, 433, 0.47 * a, 0.082, 2),
          e.ridge(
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
          ),
          (e.plane = 0.34),
          (function (e) {
            let t = e.compact ? 9 : 11,
              o = e.random;
            for (let a = 0; a < 7; a++) {
              let l = t * (a - 3);
              for (let r = -68; r < e.width + 76; r += t) {
                let n = r / e.width,
                  s = (0, i.snap)(
                    550 +
                      104 * (0, i.bell)((n - 0.39) * 5.9) -
                      77 * (0, i.bell)((n - 0.845) * 7.2) +
                      22 * Math.sin(41 * n) +
                      9 * Math.cos(0.11 * r) +
                      7 * a +
                      9 * o(),
                    6,
                  ),
                  c = 0.74 + 0.25 * o() + 0.13 * Math.sin(0.044 * r - 0.37 * a),
                  f = (0.21 + 0.009 * a) * c;
                (e.rig(i.Rig.foothill, r, s, a),
                  e.box(r, s, t + 1, 788 - s, f, t + 1, 1, l, i.Material.stone));
                for (let a = 0; a < 4; a++) {
                  let n = 0 === a ? 0.74 : 1;
                  e.box(
                    r,
                    s + a * t,
                    t + 1,
                    t + 1,
                    f * n * (0.89 + 0.22 * o()),
                    t + 1,
                    1,
                    l + 1 + 2 * o(),
                    0 === a ? i.Material.snow : i.Material.stone,
                  );
                }
                if (6 === a)
                  for (let a = s + 4 * t; a < 746; a += 1.44 * t) {
                    let s = t * (0.53 + 0.64 * o()),
                      c = f * (0.78 + 0.34 * o() + 0.099 * Math.cos(17 * n + 0.03 * a));
                    e.box(r, a, t + 0.82, 1.55 * t, c, s, 1, l + s, i.Material.stone);
                  }
                a > 4 &&
                  0.53 > o() &&
                  ((e.z = l + 4), e.pine(r, s + 2, 13 + 26 * o(), 1.19 * f), (e.z = 0));
              }
            }
            e.rig();
          })(e),
          e.birds(0.43 * t, 467, 6, 3.35 * a, 1.55),
          e.lake(744, 0.403 * t, 0.163),
          (e.plane = 0.49),
          M(
            e,
            1,
            (e) => 527 + 32 * Math.sin(7 * e) + 47 * Math.min(3, Math.floor(4 * e)) + 0.5 * e * 60,
            756,
            0.48,
            0.35,
            51,
          ));
        let l = 0.694 * t;
        (e.waterfall(l, 606, 753, 51 * a),
          e.waterfall(l + 57 * a, 606, 756, 13 * a),
          (e.plane = 0.56),
          M(e, -1, (e) => 535 + 243 * e - 60 * (0, i.bell)((e - 0.33) * 6), 800, 0.348, 0.42, 69),
          (e.plane = 0.64),
          e.rig(i.Rig.cable));
        let r = (e) => 659 - 166 * e + 224 * e * (1 - e);
        for (let o = -48; o < t + 48; o += 3.2) {
          let i = r(o / t);
          (e.box(o, i, 3.65, 2.35, 0.616, 1), e.box(o, i + 7 * a, 3.65, 1.8, 0.493, 0.62));
        }
        for (let o of [0.085, 0.854]) {
          let a = o * t,
            i = r(o);
          (e.box(a - 5, i - 16, 11, 244, 0.537, 7),
            e.box(a - 23, i - 5, 46, 5, 0.61, 5),
            e.line(a - 22, i + 2, a, i + 33, 3, 0.69, 1),
            e.line(a + 22, i + 2, a, i + 33, 3, 0.67, 1),
            e.box(a - 9, i - 20, 19, 6, 0.66, 3));
        }
        (k(e, 0.25, 0.036, a),
          k(e, 0.778, -0.0245, 0.88 * a),
          e.rig(),
          (e.plane = 0.82),
          M(
            e,
            1,
            (e) => 625 + 38 * Math.floor(5 * Math.max(0, e)) + 32 * Math.sin(6 * e),
            960,
            0.196,
            0.587,
            104,
          ),
          M(
            e,
            -1,
            (e) => 706 + 29 * Math.floor(6 * Math.max(0, e)) + 10 * Math.sin(8 * e),
            970,
            0.329,
            0.588,
            80,
          ));
        for (let a = -32; a < t + 32; a += 12) {
          let l = 2 * Math.abs(a / t - 0.54),
            r = (0, i.snap)(958 - 96 * l ** 1.6 + 15 * Math.sin(0.023 * a) + 13 * o());
          (e.box(a, r, 13, 1e3 - r, 0.49 + 0.19 * o(), 14),
            l > 0.26 && 0.59 > o() && e.pine(a, r + 3, (0.42 + o()) * 82 * l, 0.49 + 0.22 * o()));
        }
        ((e.plane = 0.98),
          e.pine(0.035 * t, 908, 302 * a, 0.74),
          e.pine(0.079 * t, 917, 204 * a, 0.65),
          e.pine(0.964 * t, 910, 336 * a, 0.807),
          e.pine(0.913 * t, 910, 205 * a, 0.78),
          e.pine(0.857 * t, 947, 154 * a, 0.73));
      },
      tide: function (e) {
        let t = e.width,
          o = e.unit,
          a = e.random;
        (e.sun(t * (e.stacked ? 0.416 : 0.296), 354, 201 * (e.stacked ? 1.31 * o : o), 0.132),
          (e.plane = 0.065),
          e.cloud(0.079 * t, 329, 1.26 * o, 0.093, 0.2),
          e.cloud(0.898 * t, 488, 1.37 * o, 0.084, 2.2),
          e.cloud(0.646 * t, 511, 0.51 * o, 0.132, 3.7),
          e.cloud(0.385 * t, 160, 0.54 * o, 0.098, 1),
          e.ridge(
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
          ),
          (e.plane = 0.22),
          e.ridge(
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
          ),
          e.birds(0.698 * t, 556, 7, 2.87 * o, 4.1),
          e.lake(700, 0.286 * t, 0.189));
        for (let o = 0; o < 144; o++) {
          let l = a(),
            r = 0.298 * t + (a() - 0.5) * t * 0.43;
          (e.moving(i.Motion.water, 0.7 * o, 12, 2 + 4 * l),
            e.box(
              r,
              706 + 147 * l,
              9 + 54 * a(),
              2 + 3 * a(),
              0.08 + 0.113 * a(),
              1,
              0.95 - 0.46 * l,
            ));
        }
        (e.still(), (e.plane = 0.43));
        let l = Math.min((e.stacked ? 0.695 : 0.446) * t, 820);
        for (let r of (!(function (e, t, o) {
          let a = e.random;
          (e.rig(i.Rig.whale, t + 0.38 * o, 421, o), (e.material = i.Material.skin));
          let l = o / 149,
            r = (e) => 421 + l * (7.2 * Math.sin(4.52 * e) - 10 * e * e),
            n = (e) =>
              l *
              Math.sqrt(1 - (0, i.clamp)(1 - e / 0.15) ** 2) *
              (14 * (0, i.bell)((e - 0.275) * 2.6) + 4.2 * (0, i.bell)((e - 0.22) * 4.2) + 3.5);
          ((e.z = -(11 * l)),
            z(e, t + 0.32 * o, r(0.32) + 10 * l, l, 22, 24, 3, 4.7, 0.34, 0.32, !0),
            (e.z = 0),
            z(e, t + 0.62 * o, r(0.62) - 9 * l, l, 8, -8, -1, 3, 0.474, 0.62),
            z(e, t + 0.974 * o, r(0.974), l, 26, -14, 5, 6, 0.49, 0.974),
            z(e, t + 0.974 * o, r(0.974), l, -20, -17, -5, 5.7, 0.48, 0.974));
          for (let o = 0; o < 149; o++) {
            let s = o / 148,
              c = r(s),
              f = Math.max(1, Math.round(n(s) / l)),
              p = -0.22 + 0.46 * (0, i.clamp)(3.85 * s) - 0.085 * Math.sin(12 * s),
              d = 0.54 + 0.049 * Math.sin(0.22 * o);
            for (let r = -f; r <= f; r++) {
              let n = r / f,
                h = t + o * l,
                x = n > p + 0.32 * Math.max(0, s - 0.45),
                m = Math.sin(1.44 * o - r * (0.74 + 1.27 * s) - 8 * s),
                v = 0.37 + 0.63 * Math.sqrt(Math.max(0, 1 - n * n)),
                g = x ? 0.148 + 0.068 * m + 0.083 * v : d * (0.69 + 0.385 * v + 0.18 * n);
              (n < -0.81 && 0.19 > a() && (g *= 0.71),
                0.052 > Math.abs(n - p) && s < 0.208 && (g = 0.695),
                s < 0.18 && n < 0 && 0.086 > a() && (g += 0.18),
                n > 0 && s > 0.63 && (g *= 0.825),
                e.moving(i.Motion.whale, s, e.unit, n < -0.68 ? -1 : 0));
              let u = l * (0.54 + Math.round(0.82 * f * Math.sqrt(1 - n * n))),
                b = (0, i.snap)(c + r * l, l),
                y = g * (0.87 + 0.24 * a());
              (e.box(h, b, 1.14 * l, 1.22 * l, 0.96 * y, 2 * u, 1, u),
                e.box(h, b, 1.14 * l, 1.22 * l, y, 0.56 * l, 1, u + 0.48 * l));
            }
          }
          ((e.z = 19.2 * l),
            (e.material = i.Material.glass),
            e.moving(i.Motion.whale, 0.22, e.unit, 0),
            e.box(t + 0.22 * o, r(0.22) + 1.2 * l, 3.7 * l, 2.85 * l, 0.99, l),
            e.box(
              t + 0.22 * o,
              r(0.22) + 1.3 * l,
              1.29 * l,
              1.19 * l,
              -0.993,
              0.39 * l,
              1,
              e.z + 0.38 * l,
            ),
            (e.material = i.Material.skin),
            (e.z = 18 * l),
            z(e, t + 0.34 * o, r(0.34) + 6 * l, l, 44, 30, 6, 4.53, 0.639, 0.34, !0),
            e.still(),
            e.rig(),
            (e.z = 0),
            (e.material = i.Material.block));
        })(e, t * (e.stacked ? 0.082 : 0.057), l),
        e.birds(0.491 * t, 221, 5, 3.1 * o, 0.47),
        (e.plane = 0.52),
        $(e, 0.485 * t, 731, 0.42 * o, 3),
        $(e, 0.37 * t, 765, 0.68 * o, -2),
        $(e, 0.696 * t, 803, 1.06 * o, 1),
        (e.plane = 0.695),
        [-1, 1])) {
          let o = t * (r < 0 ? 0.163 : 0.219);
          for (let l = -51; l < o; l += 10) {
            let n = (0, i.clamp)(l / o),
              s = r < 0 ? l : t - l,
              c = r < 0 ? 129 : 207,
              f = (0, i.snap)(789 - c * (1 - n) ** 0.75 + 17 * Math.sin(14 * n) + 15 * a(), 9),
              p = r > 0 ? Math.sqrt(Math.max(0, 1 - ((n - 0.601) / 0.213) ** 2)) : 0,
              d = (0, i.snap)(818 - 105 * p + 10 * Math.sin(16 * n), 6),
              h = Math.min(f, d - 26),
              x = 0.335 + 0.152 * a();
            (e.box(s, h, 11, d - h, x, 10),
              e.box(s, h + 4, 6, Math.min(d - h - 6, 61 * a() + 8), 0.74 * x, 5),
              e.box(s, d - 9, 11, 9, 1.13 * x, 8),
              p || (e.reflection(s, d, 14, x), e.box(s - 7, d - 12, 16, 10, 1.22 * x, 9)),
              0.49 > a() && e.pine(s, h + 4, (29 + 64 * a()) * (1 - n), 0.426 + 0.15 * a()));
          }
        }
        e.plane = 0.88;
        for (let o = 0; o < 385; o++) {
          let o = a() * t,
            l = (0, i.snap)(
              927 -
                104 * (0, i.bell)(o / (0.19 * t)) -
                131 * (0, i.bell)((t - o) / (0.139 * t)) +
                59 * a(),
              9,
            ),
            r = 8 + 17 * a();
          e.box(o, l, 2.3 * r, r + 22, 0.347 + 0.26 * a(), r);
        }
      },
      crossing: function (e) {
        let t = e.width,
          o = Math.max(0.72, e.unit),
          a = e.random;
        (e.sun(0.851 * t, 216, 79 * o, 0.152),
          (e.plane = 0.065),
          e.cloud(0.069 * t, 254, 0.89 * o, 0.141, 0.6),
          e.cloud(0.874 * t, 335, 1.13 * o, 0.122, 2.2),
          e.cloud(0.283 * t, 439, 0.47 * o, 0.106, 0.1),
          e.ridge(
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
          ),
          e.birds(0.574 * t, 451, 6, 2.77 * o, 0.96),
          u(e, 711, 0.175, 0.191, 0.85),
          u(e, 728, 0.255, 0.267, 1.1),
          e.lake(724, 0.65 * t, 0.161),
          (e.plane = 0.417),
          (function (e, t, o) {
            let a = e.random;
            e.moving(i.Motion.float, 1.64, 68 * o, 2.4);
            let l = (a, i, l, r, n) => e.box(t + a * o, 794 + i * o, l * o, r * o, n, 3 * o);
            (l(-61, -12, 125, 8, 0.549),
              l(-55, -4, 110, 5, 0.613),
              l(-47, -25, 88, 13, 0.404),
              l(-24, -34, 42, 9, 0.456),
              l(17, -42, 11, 18, 0.608),
              l(-18, -47, 2, 14, 0.64),
              l(-19, -48, 5, 3, -0.71));
            for (let e = 0; e < 10; e++) l(-42 + 8 * e, -22, 5, 6, e % 4 == 0 ? 0.202 : -0.863);
            for (let e = 0; e < 27; e++)
              l(-60 + 94 * a(), 16 * a() + 3, 8 + 29 * a(), 2, 0.096 + 0.17 * a());
            e.still();
          })(e, 0.574 * t, 0.82 * o),
          (e.plane = 0.48));
        let l = (e.stacked ? 0.19 : 0.128) * t,
          r = (e.stacked ? 0.79 : 0.849) * t,
          n = e.stacked ? 362 : 312,
          s = (607 - n) * 0.87;
        (e.rig(i.Rig.bridge, l, r, n),
          (e.material = i.Material.metal),
          e.moving(i.Motion.suspension),
          b(e, -58, l, 568, n, 22, o),
          b(e, l, r, n, n, s, o),
          b(e, r, t + 52, n, 568, 22, o),
          e.still());
        for (let o = 0; o < 109; o++) {
          let a = (o * t) / 108;
          (e.box(a, 643, 2, 27, 0.7, 1),
            e.line(a, 668, a + t / 108, 644, 2.67, 0.537, 1),
            o % 7 == 0 &&
              (e.box(a, 595, 2.6, 48, 0.49, 1.2),
              e.box(a, 595, 10, 2, 0.55, 1.3),
              e.box(a + 7, 597, 5, 4, -0.81)));
        }
        let c = t + 120;
        for (let t = -120; t < c; t += 18) {
          let o = Math.min(18.9, c - t);
          (e.box(t, 668, o, 6, 0.596, 6),
            e.box(t, 642, o, 10, 0.631, 10),
            e.box(t, 640, o, 3, 0.3, 3));
        }
        for (let s of (!(function (e) {
          let t = Math.max(0.76, e.unit),
            o = e.random;
          e.moving(i.Motion.train, 0.456, 0.066, 522 * t);
          for (let a = 0; a < 5; a++) {
            let i = (100 * a - 242) * t,
              l = (o, a, l, r, n, s = 1) => e.box(i + o * t, 641 - a * t, l * t, r * t, n, s * t);
            (l(0, 31, 98, 27, 0.658, 7),
              l(3, 35, 89, 4, 0.49, 6),
              l(3, 27, 93, 12, 0.19, 2),
              l(0, 10, 97, 2, 0.239));
            for (let e = 0; e < 8; e++) l(5 + 11 * e, 26, 8, 9, o() > 0.31 ? -0.94 : 0.41);
            for (let e of [8, 68]) l(e, 5, 21, 7, 0.71, 3);
            if (4 === a) {
              for (let e = 0; e < 10; e++)
                l(97 + 3 * e, 26 - 2.05 * e, 3.5, 23 - 2.05 * e, 0.481, 4);
              l(120, 9, 7, 4, -1, 4);
            }
          }
          e.still();
        })(e),
        (e.plane = 0.54),
        y(e, l, n - 5, o),
        y(e, r, n - 5, o),
        e.rig(),
        (e.material = i.Material.block),
        (e.plane = 0.79),
        [-1, 1])) {
          let l = t * (s < 0 ? 0.122 : 0.106);
          for (let r = -60; r < l; r += 13) {
            let n = s < 0 ? r : t - r,
              c = (0, i.clamp)(r / l),
              f = (0, i.snap)(574 + 202 * c ** 2 + 9 * Math.sin(24 * c) + 7 * a(), 11),
              p = 0.45 + 0.107 * a();
            (e.box(n, f, 14, 896 - f, p, 12), e.box(n, f - 1, 14, 18, 0.687 * p, 8));
            for (let t = 0; t < 3; t++) e.box(n, f + 142 * a(), 6 + 9 * a(), 57 * a(), 0.84 * p, 6);
            a() > 0.26 && e.pine(n, f + 6, (27 + 58 * a()) * o, 1.23 * p);
          }
        }
        e.plane = 0.96;
        for (let o = 0; o < 44; o++) {
          let o = a() * t,
            i = 2 * Math.abs(o / t - 0.51),
            l = 935 - i ** 2 * 133 + 41 * a();
          (e.box(o, l, 21 + 62 * a(), 96, 0.484 + 0.24 * a(), 18),
            i > 0.74 && e.pine(o, l + 7, 45 + 87 * a(), 0.672));
        }
      },
      islands: function (e) {
        let t = e.width,
          o = e.unit;
        (e.sun(0.837 * t, 232, 87 * o, 0.137),
          (e.plane = 0.075),
          e.cloud(0.857 * t, 272, 0.89 * o, 0.084, 0.4),
          e.cloud(0.168 * t, 509, 0.67 * o, 0.127, 0.9),
          e.cloud(0.423 * t, 591, 1.38 * o, 0.108, 1.56),
          e.ridge(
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
          ),
          (e.plane = 0.203),
          A(e, 0.483 * t, 573, 0.49 * o, 0.25, "forest"),
          A(e, 0.961 * t, 479, 0.479 * o, 0.302, "town"),
          (e.plane = 0.303),
          e.cloud(0.841 * t, 607, 1.28 * o, 0.127, 4.4),
          e.cloud(0.274 * t, 708, 1.65 * o, 0.139, 4.74),
          e.birds(0.603 * t, 281, 5, 3.8 * o, 2.3),
          T(e, 0.466 * t, 416, 0.79 * o, 0.383, 0.125),
          (e.plane = 0.468),
          A(e, 0.191 * t, 726, (e.stacked ? 1.04 : 0.841) * o, 0.44, "town"),
          (e.plane = 0.649),
          A(
            e,
            (e.stacked ? 0.658 : 0.726) * t,
            e.stacked ? 480 : 561,
            Math.min(1.31, (e.stacked ? 1.77 : 1.32) * o),
            0.543,
            "farm",
          ),
          (e.plane = 0.744),
          T(e, 0.385 * t, 698, 1.04 * o, 0.525, 1.3),
          e.cloud(0.089 * t, 838, 1.48 * o, 0.222, 3.2),
          e.cloud(0.571 * t, 878, 1.53 * o, 0.173, 2.61),
          e.cloud(0.93 * t, 828, 1.43 * o, 0.257, 4),
          (e.plane = 0.91),
          e.cloud(-0.08 * t, 939, 2.64 * o, 0.331, 2.4),
          e.cloud(1.05 * t, 962, 2.48 * o, 0.322, 5));
      },
      harbor: function (e) {
        let t = e.width,
          o = e.stacked ? t : 0.49 * t,
          a = Math.min(1, o / 727),
          l = e.random,
          r = 0.396 * o;
        (e.sun(0.675 * o, 490, 87 * a, 0.123),
          (e.plane = 0.103),
          e.cloud(0.07 * o, 470, 1.14 * a, 0.098, 0.6),
          e.birds(0.754 * o, 549, 5, 2.61 * a, 1.32),
          e.ridge(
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
          ),
          e.lake(714, 0.65 * o, 0.173),
          (e.plane = 0.481),
          $(e, o * (e.stacked ? 0.821 : 0.748), 788, 0.68 * a, 2.4),
          (e.plane = 0.574),
          e.rig(i.Rig.coast, r, 658, a));
        for (let t = -44; t < 0.644 * o; t += 9) {
          let n = (0, i.clamp)(t / o),
            s = t >= r - 51 * a && t <= r + 132 * a,
            c = 705 - 79 * (0, i.bell)((n - 0.32) * 6.2) + 13 * Math.sin(44 * n),
            f = s ? 656 : (0, i.snap)(c - 24 * l() + 47 * (0, i.clamp)((n - 0.55) * 12), 7),
            p = (0, i.snap)(807 - 82 * n + 14 * Math.sin(21 * n) + 12 * l(), 6),
            d = 0.376 + 0.16 * l() + 0.054 * Math.sin(58 * n);
          e.box(t, f, 10, p - f, d, 10);
          for (let o = f + 8; o < p - 9; o += 12) {
            let a = 6 + 4 * Math.sin(0.131 * t + 0.044 * o);
            e.box(t, o, 9.3, 11.9, d * (0.76 + 0.37 * l()), a, 0.94, a, i.Material.stone);
          }
          e.box(t, f - 2, 10, 11, 0.68 * d, 12);
          for (let o = 0; o < 4; o++) {
            let o = f + (0, i.snap)((p - f) * l(), 7);
            e.box(t, o, 5 + 5 * l(), Math.min(11 + 42 * l(), p - o), d * (0.65 + 0.28 * l()), 5);
          }
          (e.box(t - 6, p - 15, 18, 14, 1.11 * d, 13),
            e.reflection(t, p, 11, d),
            l() > 0.46 && !s && e.pine(t, f + 3, a * (27 + 63 * l()), 0.464));
        }
        (e.box(r - 45 * a, 658 - 3 * a, 175 * a, 10 * a, 0.586, 11 * a),
          e.box(r - 48 * a, 658 - 6 * a, 181 * a, 4 * a, 0.327, 10 * a),
          e.rig(i.Rig.lighthouse, r, 658, a),
          (e.material = i.Material.metal));
        let n = 658 - 204 * a;
        for (let t = 0; t < 23; t++) {
          let o = (19 + 0.631 * t) * a,
            i = Math.floor(t / 5) % 2 == 0 ? 0.59 : 0.21,
            l = 658 - (23 - t) * 8 * a,
            n = Math.ceil(o / (4 * a)),
            s = o / n;
          for (let c = -n; c < n; c++) {
            let f = (c + 0.5) / n,
              p = Math.sqrt(1 - f * f) * o,
              d = i * (0.91 + 0.27 * f + 0.043 * Math.cos(2 * c + t));
            e.box(r + c * s, l, s + 0.32, 8.45 * a, d, 2 * p, 1, p);
          }
          t % 6 == 1 &&
            (e.box(r - 6 * a, l, 12 * a, 15 * a, 0.69, 4 * a, 1, o + 2 * a),
            e.box(r - 4 * a, l + 2 * a, 8 * a, 11 * a, -0.96, 3 * a, 1, o + 3 * a),
            e.box(r - 7 * a, l + 13 * a, 14 * a, 2.6 * a, 0.456, 6 * a, 1, o + 5 * a));
        }
        (e.box(r - 35 * a, n + 16 * a, 71 * a, 10 * a, 0.662, 53 * a, 1, 26 * a),
          e.box(r - 30 * a, n + 25 * a, 60 * a, 6 * a, 0.443, 45 * a, 1, 22 * a),
          e.box(r - 21 * a, n - 12 * a, 42 * a, 29 * a, 0.754, 36 * a, 1, 19 * a),
          e.box(r - 16 * a, n - 9 * a, 32 * a, 23 * a, -0.99, 6 * a, 1, 21 * a, i.Material.lamp));
        for (let t = -3; t <= 3; t++) {
          let o = 32 * Math.sqrt(1 - (t / 3.32) ** 2) * a;
          (e.box(r + 10 * t * a, n + 6 * a, 2 * a, 12 * a, 0.71, 2 * a, 1, o),
            e.box(r + (10 * t - 4) * a, n + 5 * a, 10.1 * a, 2.3 * a, 0.74, 2 * a, 1, o));
        }
        for (let t = 0; t < 8; t++) {
          let o = (32 - 4 * t) * a;
          e.box(
            r - o,
            n - (16 + 4 * t) * a,
            2 * o,
            4.55 * a,
            0.64 + (t % 2) * 0.069,
            1.58 * o,
            1,
            0.79 * o,
          );
        }
        (e.box(r - a, n - 69 * a, 3 * a, 25 * a, 0.718, 2 * a),
          e.box(r - 2 * a, n - 70 * a, 5 * a, 5 * a, -0.995, 4 * a),
          e.rig(i.Rig.coast, r, 658, a),
          R(e, r + 51 * a, 658 - 5 * a, 1.37 * a, 0.593),
          e.rig(i.Rig.lighthouse, r, 658, a),
          e.moving(i.Motion.beacon, r, n, a));
        for (let t = 0; t < 79; t++) {
          let o = t / 80;
          e.box(
            r + a * t * 4,
            n - (5 + 34 * o) * a,
            4.5 * a,
            (9 + 68 * o) * a,
            -0.883,
            0,
            0.38 * (1 - o),
            21 * a,
          );
        }
        (e.still(), e.rig(), (e.material = i.Material.block), (e.plane = 0.872));
        for (let t = 0; t < 194; t++) {
          let t = l() * o,
            a = 911 - 129 * (0, i.bell)(t / (0.364 * o)) + 45 * l();
          e.box(t, a, 19 + 39 * l(), 83, 0.474 + 0.21 * l(), 14);
        }
      },
      clouds: function (e) {
        let t = e.width / 2,
          o = Math.min(e.width, 2470),
          a = Math.min(1, o / 1520),
          i = (i, l, r, n) => {
            e.cloud(t + (i - 0.5) * o, l, r * a, n, 13 * i);
          };
        ((e.plane = 0.16),
          i(0.163, 565, 0.79, 0.126),
          i(0.86, 504, 0.71, 0.131),
          i(0.23, 832, 1.1, 0.156),
          i(0.79, 819, 1.47, 0.161),
          (e.plane = 0.43),
          i(0.1, 881, 2.58, 0.229),
          i(0.947, 869, 2.56, 0.247),
          i(0.311, 920, 1.52, 0.17),
          i(0.674, 922, 1.33, 0.196));
        for (let e = 0; e < 7; e++) {
          let t = Math.abs(e - 3) / 3;
          i(0.073 + 0.144 * e, 961 - 32 * t, 1.18 + 0.68 * t, 0.155 + 0.014 * e);
        }
        ((e.plane = 0.75),
          i(0.128, 986, 2.38, 0.347),
          i(0.883, 987, 2.38, 0.351),
          i(0.32, 1014, 1.57, 0.284),
          i(0.64, 1021, 1.3, 0.264),
          i(0.49, 1014, 1.34, 0.218));
      },
    },
    F = {
      peaks: [0.738, 0.34, 0.16, 0.71],
      tide: [0.204, 0.451, 0.496, 0.34],
      crossing: [0.819, 0.494, 0.18, 0.48],
      islands: [0.729, 0.432, 0.178, 0.64],
      harbor: [0.193, 0.5, 0.09, 0.696],
      clouds: [0.16, 0.87, 0.84, 0.88],
    },
    E = new Uint8Array([
      0, 2, 1, 1, 2, 3, 4, 5, 6, 6, 5, 7, 0, 4, 2, 2, 4, 6, 1, 3, 5, 3, 7, 5, 0, 1, 4, 1, 5, 4, 2,
      6, 3, 3, 6, 7,
    ]);
  e.s(
    [
      "createLandscapeRenderer",
      0,
      function (e, l) {
        let r = (0, a.createShaderProgram)(e, x, m);
        if (!r) return null;
        let n = (0, a.createShaderProgram)(e, t.plateVertex, v),
          s = e.createBuffer();
        if (!n || !s) return (e.deleteBuffer(s), e.deleteProgram(r), e.deleteProgram(n), null);
        (e.bindBuffer(e.ELEMENT_ARRAY_BUFFER, s),
          e.bufferData(e.ELEMENT_ARRAY_BUFFER, E, e.STATIC_DRAW),
          e.bindBuffer(e.ELEMENT_ARRAY_BUFFER, null));
        let c = (t, ...o) => Object.fromEntries(o.map((o) => [o, e.getUniformLocation(t, o)])),
          f = c(
            r,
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
          p = c(n, "canvas", "viewport", "dark", "lamps", "cardInset", "prism", "tip", "bloom");
        for (let [t, o] of (e.useProgram(n),
        e.uniform1i(e.getUniformLocation(n, "pigments"), 4),
        ["film", "tight", "soft", "wide"].entries()))
          e.uniform1i(e.getUniformLocation(n, o), t);
        e.uniform1f(p.bloom, 1.13);
        let d = (t, o) => {
            let a = [];
            if (o)
              for (let e = 0; e < t.length; e += i.INSTANCE_FLOATS)
                t[e + 17] === i.Material.lamp && a.push(e / i.INSTANCE_FLOATS);
            let l = e.createVertexArray(),
              n = [],
              c = e.createBuffer(),
              p = a.length ? e.createVertexArray() : null,
              d = a.length ? e.createBuffer() : null,
              h = () => {
                for (let t of (e.deleteVertexArray(l), n))
                  t.array !== l && e.deleteVertexArray(t.array);
                (e.deleteVertexArray(p), e.deleteBuffer(c), e.deleteBuffer(d));
              };
            if (!c || !l || (a.length && (!p || !d)))
              throw (h(), Error("Unable to allocate landscape"));
            (e.bindBuffer(e.ARRAY_BUFFER, c), e.bufferData(e.ARRAY_BUFFER, t, e.STATIC_DRAW));
            let x = (t, o, a, l = 0) => {
              (e.bindVertexArray(t), e.bindBuffer(e.ELEMENT_ARRAY_BUFFER, o));
              for (let t = 0; t < 5; t++)
                (e.enableVertexAttribArray(t),
                  e.vertexAttribPointer(
                    t,
                    Math.min(4, i.INSTANCE_FLOATS - 4 * t),
                    e.FLOAT,
                    !1,
                    4 * i.INSTANCE_FLOATS,
                    l * i.INSTANCE_FLOATS * 4 + 16 * t,
                  ),
                  e.vertexAttribDivisor(t, a));
            };
            if ((x(l, s, 1), "peaks" === o))
              for (let o = 0; o < t.length; o += i.INSTANCE_FLOATS) {
                let a = t[o + 12],
                  r =
                    (a === i.Rig.summit || a === i.Rig.foothill) &&
                    1 === t[o + 7] &&
                    t[o + 8] === i.Motion.still,
                  c = a === i.Rig.summit && t[o + 13] !== t[o + 13 - i.INSTANCE_FLOATS],
                  f = n[n.length - 1];
                if (f?.rock === r && !c) {
                  f.count++;
                  continue;
                }
                let p = o / i.INSTANCE_FLOATS,
                  d = p ? e.createVertexArray() : l;
                if (!d) throw (h(), Error("Unable to allocate terrain range"));
                (p && x(d, s, 1, p), n.push({ array: d, start: p, count: 1, rock: r }));
              }
            (p &&
              d &&
              (x(p, d, 0), e.bufferData(e.ELEMENT_ARRAY_BUFFER, new Uint32Array(a), e.STATIC_DRAW)),
              e.bindVertexArray(null),
              e.bindBuffer(e.ARRAY_BUFFER, null));
            let m = t.length / i.INSTANCE_FLOATS,
              v = (t) => e.drawElementsInstanced(e.TRIANGLES, E.length, e.UNSIGNED_BYTE, 0, t);
            return {
              dispose: h,
              drawLights() {
                p &&
                  (e.useProgram(r),
                  e.uniform1i(f.flares, 1),
                  e.bindVertexArray(p),
                  e.drawElements(e.POINTS, a.length, e.UNSIGNED_INT, 0),
                  e.uniform1i(f.flares, 0));
              },
              draw(t = m) {
                (e.bindVertexArray(l), v(t));
              },
              drawTerrain(t) {
                for (let o of n) {
                  if ((e.bindVertexArray(o.array), e.uniform1f(f.firstInstance, o.start), o.rock)) {
                    if (
                      (e.disable(e.BLEND),
                      t && e.uniform1i(f.terrainPass, 1),
                      v(o.count),
                      e.enable(e.BLEND),
                      !t)
                    )
                      continue;
                    e.uniform1i(f.terrainPass, 2);
                  }
                  (v(o.count), o.rock && e.uniform1i(f.terrainPass, 0));
                }
                e.uniform1f(f.firstInstance, 0);
              },
            };
          },
          h = new Map(),
          u = d(new Float32Array(g.TRAVELLERS * i.INSTANCE_FLOATS)),
          b = (e, t, o) => {
            let a = h.get(e);
            if (!a || a.stacked !== o || Math.abs(a.width / t - 1) > 0.015) {
              (a?.mesh.dispose(), a?.pieces?.dispose());
              let l = (function (e, t, o = t < 1240) {
                let a = new i.Landscape(
                  t,
                  345 + 197 * Object.keys(B).indexOf(e),
                  o,
                  "peaks" === e ? 40960 : void 0,
                );
                return (B[e](a), a.data);
              })(e, t, o);
              ((a = {
                width: t,
                stacked: o,
                mesh: d(l, e),
                pieces: "clouds" === e ? null : d((0, g.takeSamples)(l, t)),
              }),
                h.set(e, a));
            }
            return a;
          };
        return {
          draw(t, a, s) {
            let { width: c, height: d, scroll: h, time: x, dark: m, still: v, brush: y } = t;
            (e.viewport(0, 0, e.drawingBufferWidth, e.drawingBufferHeight),
              e.useProgram(r),
              e.uniform2f(f.viewport, c, d),
              e.uniform2f(f.eye, t.x, t.y),
              e.uniform1f(f.elapsed, x),
              e.uniform1f(f.illumination, y.illumination),
              e.uniform1f(f.pulse, t.pulse),
              e.uniform1f(f.night, Number(m)));
            let w = t.prism.sample();
            for (let o of (e.uniform4fv(f.prism, w),
            e.uniform1i(f.isFlight, 0),
            e.uniform1i(f.flares, 0),
            e.uniform1f(f.density, e.drawingBufferHeight / d),
            a)) {
              let a = o.top - h;
              if (a >= d || a + o.height <= 0) continue;
              let s = (i.ART_HEIGHT * c) / o.height,
                x = "clouds" === o.name,
                u = v || x ? 0 : (0, g.dispersion)(o, d, h);
              if (Math.abs(u) >= 1) continue;
              let { mesh: M } = b(o.name, s, c <= 900),
                k = o.name !== y.scene || v ? 0 : y.pressure * (x ? 0.22 : 1),
                [$, z, R, A] = o.copy,
                T = (t) => {
                  (e.uniform4f(t.canvas, a, o.height, s, o.right),
                    e.uniform4f(t.tip, y.x, y.y, k, y.speed));
                };
              if (
                !l(
                  () => {
                    (e.useProgram(r),
                      T(f),
                      e.uniform4f(f.copyBox, $, z - h, R, A - h),
                      e.uniform1f(f.entrance, x ? 1 : t.entrance),
                      e.uniform1f(f.quiet, Number(!v && !x)),
                      e.uniform1f(f.phase, u),
                      e.uniform2f(f.trail, y.trailX, y.trailY),
                      e.enable(e.CULL_FACE),
                      e.frontFace(e.CW),
                      e.enable(e.BLEND),
                      "peaks" === o.name ? M.drawTerrain(t.entrance < 1 || 0 !== u) : M.draw(),
                      e.frontFace(e.CCW),
                      e.disable(e.CULL_FACE));
                  },
                  (t) => {
                    (e.useProgram(n),
                      T(p),
                      e.uniform2f(p.viewport, c, d),
                      e.uniform1f(p.cardInset, o.cardInset ?? 0),
                      e.uniform4fv(p.prism, t),
                      e.uniform1f(p.dark, Number(m)));
                    let [a, i, l, r] = F[o.name];
                    (e.uniform4f(p.lamps, c <= 900 && "harbor" === o.name ? 0.396 : a, i, l, r),
                      e.enable(e.BLEND),
                      e.drawArrays(e.TRIANGLES, 0, 3),
                      M.drawLights());
                  },
                  w,
                )
              )
                throw Error("Unable to develop landscape");
            }
            let M = v ? null : (0, g.transit)(s, d, h);
            if (M) {
              (e.useProgram(r),
                e.disable(e.DEPTH_TEST),
                e.enable(e.BLEND),
                e.blendFunc(e.ONE, e.ONE_MINUS_SRC_ALPHA),
                e.uniform1i(f.isFlight, 1),
                e.uniform1f(f.entrance, t.entrance),
                e.uniform1f(f.quiet, 1),
                e.frontFace(e.CW),
                e.enable(e.CULL_FACE));
              let { path: a, endpoint: l, phase: n, progress: s } = M,
                {
                  name: p,
                  height: d,
                  overscan: x = 0,
                  right: m,
                  copy: [v, w, k, $],
                } = l,
                z = (i.ART_HEIGHT * c) / d,
                R = p && 1 > Math.abs(n) ? (b(p, z, c <= 900).pieces ?? u) : u;
              if ((e.uniform1i(f.city, Number(!p)), !p)) {
                let a = c / (d + x);
                (e.uniform1f(f.aspect, a),
                  e.uniform1f(f.portrait, (0, o.portraitBlend)(a)),
                  e.uniform2f(f.eye, t.x, -t.y));
              }
              (e.uniform1f(f.progress, s),
                e.uniform1f(f.phase, n),
                e.uniform4f(f.canvas, l.top - h - x, d + x, z, m),
                e.uniform4f(f.copyBox, v, w - h, k, $ - h),
                e.uniform4f(f.tip, y.x, y.y, p === y.scene ? y.pressure : 0, y.speed),
                e.uniform2f(f.trail, y.trailX, y.trailY),
                e.uniform4f(f.clearway, a.clearStart - h, a.leftTurn - h, a.rightTurn - h, a.inset),
                R.draw(Math.min(g.TRAVELLERS, Math.ceil((c <= 900 ? 0.33 : 0.36) * c))));
            }
            (e.frontFace(e.CCW),
              e.disable(e.CULL_FACE),
              e.bindVertexArray(null),
              e.disable(e.BLEND));
          },
          dispose() {
            for (let e of (u.dispose(), h.values())) (e.mesh.dispose(), e.pieces?.dispose());
            (h.clear(), e.deleteBuffer(s), e.deleteProgram(r), e.deleteProgram(n));
          },
        };
      },
    ],
    360790,
  );
};
