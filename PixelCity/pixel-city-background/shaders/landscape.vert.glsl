#version 300 es

precision highp float;
precision highp int;
uniform vec2 eye;
uniform float dark;
uniform float pulse;
uniform float aspect;
uniform float portrait;
uniform vec3 cool;
uniform vec3 warm;
uniform int part;
const float PI = 3.14159265359;
const float TAU = 6.28318530718;
float sat(float a){ return clamp(a,0.,1.); }
float sq(float a){ return a*a; }
float bell(float a){ return exp(-a*a); }
float peak(vec3 c){return max(c.x,max(c.y,c.z));}
float hash(float n){
  vec3 p = fract(vec3(n)*vec3(.1031,.1030,.0973));
  p += dot(p,p.yzx + 33.33);
  return fract((p.x+p.y)*p.z);
}
mat2 rot(float a) {float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 circle(float a) {return vec2(cos(a),sin(a));}
vec3 ramp(float t) { return .54+.46*cos(TAU*(t+vec3(.0,.68,.34))); }
vec3 at(float x,float y,float z){return vec3((x-.5)*aspect,y-.5,z);}
vec3 tilt(vec3 p,vec3 r) {
  p.yz=rot(r.x)*p.yz;
  p.zx=rot(r.y)*p.zx;
  p.xy=rot(r.z)*p.xy;
  return p;
}
vec3 ball(vec2 st) {
  vec2 e=circle(PI*st.y);
  return vec3(circle(TAU*st.x)*e.y,e.x);
}
vec3 bezier(vec3 a,vec3 b,vec3 c,vec3 d,float t){
  float s=1.-t;
  return a*(s*s*s)+b*(3.*s*s*t)+c*(3.*s*t*t)+d*(t*t*t);
}
vec3 sweep(vec3 tangent,float theta) {
  vec3 along = normalize(tangent);
  vec3 across = normalize(cross(along,vec3(0.,0.,1.)));
  return across*cos(theta) + cross(along,across)*sin(theta);
}
float nearEye(vec3 p, float range){
  vec2 d = p.xy - vec2(eye.x*aspect,-eye.y)*.5;
  return exp(-dot(d,d)/(range*range));
}


uniform float entrance;
// Each vertex of a roof, beacon or tower samples its own lot's growth.
float growth=1.;
float panorama=0.;
vec3 lotFoot, lotRoof;
vec3 axon(vec3 p) {
  p.xz=rot(.66+.23*eye.x)*p.xz;
  p.yz=rot(-.306-.103*eye.y)*p.yz;
  return p;
}
float landmark(float i) {return i<1.?373.:268.;}

vec3 lot(float i, out vec3 size){
  float row=floor(i/64.);
  float lane=mod(i,64.);
  float layer=row*.1;
  float stagger=mod(row,2.)*.51;
  float x=(lane+stagger)/63.;
  float seed=hash(i+183.);
  float width=.0105+.0128*hash(i+72.);
  float tall=seed*seed*seed;
  float side=smoothstep(.10,.46,abs(x-.49));
  float y=.989+.017*sin(x*12.+row*.186)+.014*(row-5.);
  y-=side*(1.-layer)*.188;
  float height=.031+.068*tall+side*(.058+.251*tall);
  float span=1.192+.62*portrait;
  x=.5+(x-.5)*span;
  // Leave a low-rise plaza between the taller blocks for the wheel.
  float plaza=bell((x-.867)*13.5)*(1.-portrait);
  y+=.071*plaza;
  height*=1.-.47*plaza;
  // The closing city has no title to frame. Build two more districts in
  // its open centre while keeping a pocket of light around the wheel.
  if(panorama>0.){
    float towers=bell((x-.445)*12.)+.78*bell((x-.632)*15.);
    height+=towers*(.066+.18*tall)*(1.-.53*layer);
    y+=side*(1.-layer)*.055;
  }
  // Two isolated staggered crowns. Keep them near the edges in both crops.
  if(i==373.||i==268.){
    x=i==373.?mix(.938,.783,portrait):mix(.116,.163,portrait);
    width=i==373.?.028:.024;
    height=i==373.?.342:.259;
  }
  float z=(row-5.)*.043;
  vec3 p=at(x,mix(y,.981+.008*(row-5.),portrait),z*(1.-.52*portrait));
  p.x+=(row-5.)*(.008+.0082*eye.x)*(1.-.62*portrait);
  float scan=bell((p.x/aspect-.478*eye.x)*13.);
  float reach=nearEye(p-vec3(0.,height*.54,0.),.318);
  float rise=.083*scan*(.14+.7*seed)+.067*reach+.042*pulse;
  rise*=1.+panorama*.66;
  height=(height+rise*(1.-.793*plaza))*(.88+.15*hash(i+937.)+.088*eye.y);
  size=vec3(width,height,width*(.75+.31*hash(i+5.)));
  size*=mix(vec3(1.),vec3(.56,.569,.56),portrait);
  if(entrance<1.){
    float delay=.16*layer+.13*hash(i+317.)+.09*(1.-side);
    growth=smoothstep(delay,delay+.62,entrance);
    size.y*=growth;
    size.xz*=smoothstep(0.,.16,growth);
  }
  lotFoot=p;
  lotRoof=p+axon(vec3(0.,-size.y,0.));
  #ifdef CITY_LIGHT
  // The same deformation drives the shaft, rooftop fixtures and sparks.
  if(tipLight.z>0.){
    vec2 foot=projectLot(p),roof=projectLot(lotRoof);
    lotReveal=revealAt(foot,roof);
    float wave=front(lotDistance(LIGHT_WAVE.xy,foot,roof));
    float heightGain=(.024+.077*hash(i+723.))*lotReveal*lotReveal+.055*wave;
    size.y+=heightGain*growth*tipLight.z*(1.-.6*portrait);
    lotRoof=p+axon(vec3(0.,-size.y,0.));
  }
  #endif
  return p;
}



uniform vec4 prism[3]; // point/strength/reach, stroke, click/age/time
#define tipLight prism[0]
#define wakeLight prism[1]
#define LIGHT_WAVE prism[2]
float front(float d) {
  if(LIGHT_WAVE.z<0.)return 0.;
  float x=(d-460.*LIGHT_WAVE.z)/48.;
  return exp(-x*x)*(1.-smoothstep(.78,1.55,LIGHT_WAVE.z));
}

flat out vec3 pigment;
out float reveal;
vec3 pigmentFor(float key){
  float h=float((uint(key)*40501u+11783u)&65535u)/65536.;
  float value=1.-.08*float((uint(key)*97u)&255u)/255.;
  const vec3 dyes[8]=vec3[8](
    vec3(.04,.98,.76),vec3(.02,.79,.91),vec3(.08,.52,1.),vec3(.23,.27,.96),
    vec3(.55,.34,.93),vec3(.89,.35,.42),vec3(1.,.65,.19),vec3(.4,.92,.67));
  int k=int(h*8.);
  return value*mix(dyes[k],dyes[(k+1)%8],fract(h*8.));
}
float lotDistance(vec2 p,vec2 foot,vec2 roof){
  vec2 ray=roof-foot;
  vec2 d=p-foot;
  float t=clamp(dot(d,ray)/max(dot(ray,ray),.001),0.,1.);
  return length(d-t*ray);
}
float revealAt(vec2 foot,vec2 roof,float extent){
  float r=max(tipLight.w,1.);
  float d=lotDistance(tipLight.xy,foot,roof)-extent;
  float a=1.-smoothstep(.09,.96,d/r);
  float b=.73*(1.-smoothstep(.0,.92,(lotDistance(wakeLight.xy,foot,roof)-extent)/r));
  float c=.36*(1.-smoothstep(.0,.76,(lotDistance(wakeLight.zw,foot,roof)-extent)/r));
  float ring=front(max(0.,lotDistance(LIGHT_WAVE.xy,foot,roof)-extent));
  return max(max(a,b),max(c,ring));
}
float revealAt(vec2 foot,vec2 roof){return revealAt(foot,roof,0.);}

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
const float H=960.;
float falloff(vec2 delta,vec2 extent){
  vec2 q=delta/extent;
  return exp(-dot(q,q));
}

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


vec3 albedo(int rig,int kind,float ink){
  int material=int(surface.y);
  vec3 gold=vec3(1.,.65,.21);
  vec3 pearl=vec3(1.,.88,.64);
  vec3 slate=vec3(.12,.26,.39);
  vec3 lagoon=vec3(.045,.82,.79);
  if(material==6)return vec3(.026,.08,.14);
  if(material==8 || kind==13)
    return mix(lagoon,vec3(.84,1.,1.),ink<0.?.91:sat(ink));
  if(material==7 || ink<0.)return mix(gold,pearl,.44);
  if(kind==2)return mix(vec3(.05,.41,.72),lagoon,sat(ink*3.));
  if(material==5)
    return mix(vec3(.02,.29,.3),vec3(.38,.78,.33),sat(1.2-ink*1.76));
  if(rig==2){
    // The model stores the longitudinal section and its shaded belly.
    float back=smoothstep(.29,.45,ink);
    float wave=.5+.5*sin(9.*motion.y+.027*rect.y);
    vec3 blue=mix(vec3(.031,.14,.49),lagoon,.07+.5*wave);
    return mix(vec3(.52,.79,.97),blue,back);
  }
  if(rig==8 || kind==5)
    return mix(vec3(.53,.63,.91),pearl,sat(.58+(joint.z-rect.y)/85.-ink));
  if(rig==4 || rig==10){
    if(kind==14 || kind==3)return gold;
    return mix(vec3(.32,.075,.064),vec3(1.,.49,.16),sat(.96-ink));
  }
  if(rig==7 || rig==12)
    return mix(pearl,vec3(.93,.22,.095),smoothstep(.24,.43,ink));
  if(material==2)return vec3(.93,.95,1.);
  if(material==1){
    if(rig==5){
      float rim=smoothstep(-18.,34.,(joint.z-rect.y)/joint.w);
      return mix(vec3(.24,.22,.31),vec3(.15,.64,.39),rim);
    }
    float ridge=smoothstep(275.,620.,joint.z-rect.y);
    return mix(slate,vec3(.35,.49,.77),ridge);
  }
  if(kind==15 || rig==3)
    return mix(slate,vec3(.19,.7,.78),hash(floor(joint.y+motion.y)));
  if(rig==5 || kind==7)
    return mix(pearl,vec3(.87,.25,.1),smoothstep(.28,.48,ink));
  return paint.y<.04 ? gold : slate;
}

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
  if(kind==1) {
    center+=vec2(b*sin(.19*t+a),c*cos(.32*t+a));
  } else if(kind==2) {
    center+=vec2(b*sin(.48*t+a),c*sin(.87*t+2.*a));
    size.x*=.87+.28*sin(1.35*t+a);
    opacity*=.76+.24*sin(1.25*t+a);
  } else if(kind==3) {
    center.x+=fract(a+t*b+pass*.24)*(W+c)-c*.5;
  } else if(kind==4) {
    float along=fract(a+t*b+.049*pass)*1.16-.08;
    center+=vec2(along*W,659.-166.*along+56.*4.*along*(1.-along)+c);
  } else if(kind==5) {
    center.x+=54.*sin(t*.32+c);
    center.y+=12.*sin(t*.78+c)+.74*abs(b)*sin(t*4.71+a);
  } else if(kind==6) {
    float d=fract(t*195./b+c);
    center.y=a+d*b;
    opacity*=smoothstep(0.,.045,d)*(1.-smoothstep(.94,1.,d));
  } else if(kind==7) {
    center+=vec2(b*sin(.29*t+a),c*sin(.58*t+a));
  } else if(kind==8) {
    float twist=clamp((tip.x-a)/(262.*scale),-1.,1.);
    float reach=tip.z*falloff(vec2(a,b)-tip.xy,vec2(361.,297.)*scale);
    rotate=t*c+pass*.45+reach*(2.88*twist+1.7);
    float blade=smoothstep(.573,.984,entrance);
    center=vec2(a,b)+rot(rotate)*(center-vec2(a,b))*blade;
    opacity*=blade;
  } else if(kind==9) {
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
  } else if(kind==10) {
    float d=fract(a+t*.79);
    center+=vec2((b-18.)*d,-sin(d*3.14159)*c);
    opacity*=sin(d*3.14159);
  } else if(kind==12) {
    opacity*=.7+.3*sin(t*1.36+a);
  } else if(kind==13) {
    float d=fract(a+t*.42);
    center.x+=d*b;
    center.y+=c*sin(d*3.14159);
    opacity*=sin(d*3.14159);
  }
  float longest=max(size.x,size.y);
  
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

  // Rock opacity is uniform across the eight corners. Once grown, reject
  // the other pass before doing the pointer deformation a second time.
  if(terrainPass!=0 && entrance>=1. && (terrainPass==1)!=(opacity>=1.)){
    gl_Position=vec4(-4.,0.,0.,1.);
    return;
  }
  vec3 piece=vec3(rot(rotate)*((corner.xy-.5)*size),(corner.z-.5)*extrusion);
  if(scatter>0.)piece.yz=rot(spin)*piece.yz;
  vec3 voxel=vec3(center,z-.5*extrusion)+piece;
  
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

  if(rig==1){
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
  } else if(rig==11){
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
  } else if(rig==2){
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
  } else if(rig==3){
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
  } else if(rig==4 && kind!=2){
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
    if(kind==14){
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
  } else if(rig==5){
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
    if(kind==0 || kind==7){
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
    if(kind==15){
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
  } else if(rig==12){
    float brush=power*falloff(pivot-contact,vec2(204.,194.));
    float edge=smoothstep(copyBox.z-100.,copyBox.z+51.,pivot.x*unit);
    float under=smoothstep(copyBox.w+27.,copyBox.w+195.,pivot.y*unit+canvas.x);
    shift=brush*vec2(46.*pull.x+56.*(1.-under),-125.*max(edge*.39,under));
    yaw=.27*eye.x+brush*(.87*pull.x+.51);
    roll=.28*brush*pull.x;
    magnify=1.+.28*brush;
    energy=brush;
    solid=true;
  } else if(rig==6 || rig==7){
    // Lift the promontory as a whole. The lantern room, lens, light cone
    // and cap share the exact final course of the masonry.
    float island=power*falloff(pivot-vec2(0.,104.*scale)-contact,vec2(282.,302.)*max(.78,scale));
    float beam=power*falloff(pivot-vec2(0.,191.*scale)-contact,vec2(202.,268.)*max(.84,scale));
    float above=kind==9?1.:sat((pivot.y-voxel.y)/(181.*scale));
    float base=kind==9?1.:sat((761.-voxel.y)/(761.-pivot.y));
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
    if(rig==7){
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
    float bank=rig==7?1.:smoothstep(-45.,pivot.x-52.*scale,voxel.x);
    float ledge=rig==6?max(0.,voxel.x-pivot.x-119.*scale):0.;
    float lean=max(0.,stepOut*travel*bank-ledge*.63);
    shift+=vec2(lean,-base*island*(room+extra)*.32);
    energy=max(island,beam);
  } else if(rig==8){
    float reach=power*falloff(pivot-contact,vec2(267.,202.));
    shift=vec2(66.*pull.x,-56.)*reach*scale;
    shift.y-=local*(24.+26.*random)*scale;
    yaw=.205+eye.x*.12+reach*pull.x*.33;
    pitch=.178+.067*eye.y;
    energy=max(reach*.5,local);
    solid=true;
  } else if(rig==10){
    float lift=power*falloff(vec2(voxel.x-contact.x,603.-contact.y),vec2(279.*widthFactor,263.));
    voxel.y-=lift*101.*(1.-smoothstep(668.,813.,voxel.y));
    energy=lift;
    voxel.xy+=voxel.z*vec2(-.51,.31);
  } else {
    voxel.xy+=voxel.z*vec2(-.51-.11*eye.x,.31+.064*eye.y);
    if(rig==9){
      float rise=power*falloff(pivot-contact,range*1.1);
      float crown=clamp((pivot.y-voxel.y)/max(1.,scale),0.,1.);
      voxel.y-=rise*crown*(.64*scale+27.);
      voxel.x+=rise*crown*pull.x*scale*.25;
    }else if(kind==2 || kind==7){
      shift.y-=local*(kind==2?28.:41.);
      shift.x+=pull.x*local*23.;
    }else if(kind==5){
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
  if(power>.001 && rig!=0 && ink>0. && kind!=2 &&
     kind!=9 && kind!=3 && kind!=8 &&
     kind!=15 && rig!=12){
    float mask=rig==2 ? (extrusion<size.x*.76 ? (c<0.?1.:.21) : 0.) : 1.;
    float small=step(longest,39.)*step(1.49,min(size.x,size.y));
    float seed=hash(instance+185.);
    float ribbon=sin(5.*random+center.x*.017+center.y*.012-t*1.87);
    float peel=smoothstep(.65,.99,random)*small;
    if(rig==4 || rig==10 ||
       rig==7 || rig==3) mask=0.;
    if(rig==11)mask*=.65;
    if(rig==5 && center.y<pivot.y)mask*=.09;
    if(rig==5 && (kind==6||kind==10))mask=0.;
    if(rig==6 && center.x>pivot.x && center.y<pivot.y)mask=0.;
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

  
  if(entrance<1.){
    float column=rig==9?pivot.x:rect.x;
    float seed=hash(floor(column*.22)+floor(depth*997.));
    float wave=.5+.5*sin(.016*column+7.2*depth);
    float delay=.017+.036*seed+.086*wave+.061*depth;
    float bud=smoothstep(delay,delay+.56,entrance);
    float bed=depth>.75?946.:depth>.4?808.:748.;
    if(min(rect.z,rect.w)>113.){
      // The lake is one wide foundation. Only the ripples have edges.
      bud=smoothstep(.0,.32,entrance);
    }else if(kind==2){
      // Reflections spread sideways across the waterline.
      float wait=.32*abs(rect.x/W-.5)+.08*random;
      bud=smoothstep(wait,wait+.39,entrance);
      voxel.x=mix(center.x,voxel.x,bud);
    }else if(rig==1 || rig==11){
      // The cap and shaft of one column leave the same ledge together.
      bool summit=rig==1;
      float axis=summit?rect.x:pivot.x;
      float rim=summit?sat(abs(axis-pivot.x)/scale):sat(abs(axis/W-.5)*2.);
      float row=hash(floor(axis+.3)+depth*317.);
      float wait=(summit?.104:.022)+.109*(1.-rim)+.089*row;
      bud=smoothstep(wait,wait+.646,entrance);
      voxel.y=mix(summit?pivot.y:788.,voxel.y,bud);
    }else if(rig==2){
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
    }else if(rig==4){
      // The piers rise from the water. Both halves of the deck and the
      // suspension meet in the middle before the train rolls into view.
      float pier=smoothstep(.018,.414,entrance);
      float upper=smoothstep(.113,.835,entrance);
      float radius=min(abs(center.x-pivot.x),abs(center.x-pivot.y));
      float span=sat(2.*radius/(pivot.y-pivot.x));
      float wait=.077+.49*span+.089*float(kind==14);
      bud=depth>.51?pier:smoothstep(wait,wait+.197,entrance);
      if(kind==3)bud=smoothstep(.744,.955,entrance);
      float beam=mix(765.,645.,pier);
      float height=voxel.y-645.;
      voxel.y=beam+height*(height<0.?upper:pier)*bud;
    }else if(rig==5){
      // A floating shelf forms at the rim. Basalt grows downwards and
      // the town, trees and mill rise from the opposite side.
      float side=sat(abs(rect.x-pivot.x)/(245.*scale));
      float wait=.012+.14*side+.083*seed;
      float rock=smoothstep(wait,wait+.535,entrance);
      float town=smoothstep(.236,.856,entrance);
      bool stone=int(surface.y)==1;
      bud=stone?rock:town;
      if(kind==15){
        float start=.195+.148*hash(a);
        bud=smoothstep(start,start+.61,entrance);
      }
      if(kind==6 || kind==10)
        bud=smoothstep(.399,.918,entrance);
      voxel.y=mix(pivot.y,voxel.y,bud)+scale*137.*(1.-smoothstep(.0,.725,entrance));
    }else if(rig==6 || rig==7){
      float rock=smoothstep(.028,.514,entrance);
      float tower=smoothstep(.201,.907,entrance);
      bool shaft=rig==7;
      bud=shaft?tower:rock;
      voxel.y=mix(791.,pivot.y,rock)+(voxel.y-pivot.y)*bud;
      if(kind==9)opacity*=smoothstep(.79,.991,entrance);
    }else if(rig==9){
      float root=mix(bed,pivot.y,bud);
      bud=smoothstep(delay+.136,delay+.75,entrance);
      voxel.y=root+(voxel.y-pivot.y)*bud;
      voxel.x=mix(pivot.x,voxel.x,smoothstep(.0,.37,bud));
    }else if(rig==3){
      float wait=.038+.188*hash(pivot.x+depth*307.)+.087*depth;
      bud=smoothstep(wait,wait+.636,entrance);
      voxel.y=mix(pivot.y,voxel.y,bud);
      voxel.x=mix(pivot.x,voxel.x,smoothstep(.0,.36,bud));
    }else if(rig==10){
      bud=smoothstep(.283,.877,entrance);
      voxel.y=mix(817.,voxel.y,bud);
    }else if(rig==8 || rig==12){
      bud=smoothstep(.046+.124*depth,.68+.2*depth,entrance);
      voxel.y=mix(pivot.y+66.*scale,voxel.y,bud);
    }else if(kind==5 || depth<.04 || kind==7){
      bud=smoothstep(.064,.671,entrance);
      voxel.y+=43.*(1.-bud);
    }else{
      voxel.y=mix(bed,voxel.y,bud);
    }
    opacity*=smoothstep(.0,.23,bud);
    if(flares)opacity*=smoothstep(.62,.95,entrance);
  }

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
    float radius=rig==10?79.:rig==7?202.:133.;
    gl_PointSize=clamp(unit*density*radius*(1.+.38*light.x),1.,266.);
    opacity*=.84+.13*cos(t*1.83+random*8.);
  }
  vec2 screen=voxel.xy*unit+vec2(0.,canvas.x);
  if(tipLight.z>0. && !flares){
    pigment=albedo(rig,kind,ink);
    // Use the same contact field that bends the spine, lifts the crags
    // and tensions the cables. A moving surface can leave the pointer.
    float influence=light.x;
    if(rig==4 || rig==10){
      float span=abs(voxel.x-contact.x)/widthFactor;
      influence=max(influence,power*bell(span/415.)*bell((contact.y-511.)/378.));
    }
    if(rig==2)influence*=1.33;
    // Background layers collect reflected light without flattening the
    // contrast between the landmark and the distant shore.
    float layer=rig==0?.45:rig==3?.72:1.;
    float contactLight=smoothstep(.10,.88,influence);
    float direct=revealAt(screen,screen);
    reveal=max(contactLight,direct*.62)*layer;
    if(illumination<1. && reveal>0.){
      // Run along a spine or a cable, but climb terraces from below.
      bool span=rig==2 || rig==4 || rig==10;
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
