(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,253375,e=>{"use strict";e.s(["gridIndices",0,function(e,t){if(!Number.isInteger(e)||!Number.isInteger(t)||e<=0||t<=0||(e+1)*(t+1)>=65536)throw RangeError("Invalid hero mesh resolution");let a=new Uint16Array(e*t*6),r=0;for(let o=0;o<t;o++)for(let t=0;t<e;t++){let i=o*(e+1)+t,l=i+e+1;a[r++]=i,a[r++]=l,a[r++]=i+1,a[r++]=l,a[r++]=l+1,a[r++]=i+1}return a}])},844442,e=>{"use strict";var t=e.i(61241),a=e.i(419406);let r=`#version 300 es
precision highp float;
out vec2 tex;
void main(){
  tex=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(tex*2.-1.,0.,1.);
}
`,o=`#version 300 es
precision highp float;
uniform sampler2D source;
uniform bool extract;
in vec2 tex;
out vec4 color;

vec4 tap(vec2 uv) {
  vec4 x=texture(source,uv);
  if(!extract) return x;
  float high=max(x.r,max(x.g,x.b));
  float low=min(x.r,min(x.g,x.b));
  // Keep the peak channel so the paper and graphite prints can share
  // the same light diffusion without losing the narrow spectral bands.
  float energy=smoothstep(.43,.99,high+.32*(high-low));
  return vec4(x.rgb,high)*energy;
}

void main(){
  vec2 d=vec2(.93)/vec2(textureSize(source,0));
  color=(4.*tap(tex)+tap(tex+d)+tap(tex-d)+tap(tex+vec2(d.x,-d.y))
      +tap(tex+vec2(-d.x,d.y)))*.125;
}
`,i=`
uniform vec4 areas[5];
uniform vec2 css;
uniform float focus;
${t.bottomFadeGLSL}
float clearance(vec2 p){
  // An empty fifth mask with a negative x records the sky cropped off the
  // panorama below the footer. It has no text or bottom fade to clear.
  float crop=-areas[4].x;
  if(crop>0. && areas[4].z==0.)return smoothstep(crop,crop+.055,p.y);
  float d=1e4;
  // Short phones can have only 60px of sky between the header and the
  // title. Shorten those two fades, keeping the form's full clearance.
  float headroom=(areas[0].y-areas[0].w)*css.y-56.;
  float tight=1.-smoothstep(73.,167.,headroom);
  // Measure each line of UI after layout. In particular the form can grow
  // downwards with attachments or multiline prompts without touching any FX.
  for(int i=0;i<5;i++) {
    vec4 box=areas[i];
    if(box.z<=0. || box.w<=0.) continue;
    vec2 q=(abs(p-box.xy)-box.zw)*css;
    float offset = i==2 ? 26. : (i==0 ? 11. : 8.);
    float distanceToBox=length(max(q,vec2(0.)))-offset;
    if(i==0) distanceToBox*=1.+2.56*tight;
    d=min(d,distanceToBox);
  }
  float feather=clamp(min(css.x,css.y)*.226,66.,220.);
  float cut=smoothstep(0.,feather*(1.+.34*focus),d);
  float top=smoothstep(46.,mix(min(136.,css.y*.24),80.,tight),p.y*css.y);
  float bottom=bottomFade(1.-p.y);
  return top*bottom*cut*(1.-.59*focus);
}

`,l=`
${a.prismGLSL}
float spot(vec2 v) {
  return exp(-dot(v,v));
}
vec3 develop(vec4 filmSample, vec4 nearLight, vec4 middle, vec4 farLight,
    vec2 a, vec2 b, float mainLight, float illumination, float hover) {
  // Mix the simulated spectral response like a silver print. Separate the
  // fine speculars from the nearby average to light ridges without lifting
  // large flat areas, particularly the faces of the prisms and the sky.
  vec3 light=filmSample.rgb;
  float luma=dot(light,vec3(.28,.52,.2));
  float high=max(light.r,max(light.g,light.b));
  float value=.69*luma+.31*high;
  float ridge=max(0.,value-.91*dot(nearLight.rgb,vec3(.28,.52,.2)));
  float glow=(nearLight.a*.12+middle.a*.28+farLight.a*.60)*bloom;
  float veil=.12*glow*(1.-.76*filmSample.a);
  float glint=pow(value,3.)*.116+.476*ridge;
  float streak=spot(a*vec2(4.7,38.))*.21+spot(b*vec2(6.,48.))*.134;
  float beam=illumination*.681+streak+hover*.076;
  float roll=.408*value*value+.145*value+glint;
  float deep=filmSample.a*(1.-smoothstep(.0,.26,value));

  // Edit0 page ground, graphite shadow, silver body and just the ivory
  // reflection of the key light. Never apply a colour wash to empty space.
  vec3 graphite=vec3(22.,23.,26.)/255.;
  vec3 ivory=vec3(244.,239.,227.)/255.;
  vec3 silver=vec3(.82,.862,.938);
  vec3 spec=mix(silver,ivory,smoothstep(.18,.81,mainLight+hover*.82));
  // Compress broad reflections first. Only the two pin lights in the
  // diffraction pass can approach the brightness of the type.
  float lit=(roll+veil)*beam;
  float shoulder=max(lit-.32,0.);
  lit=min(lit,.32)+shoulder/(1.+3.8*shoulder);
  vec3 night=graphite-deep*.031+spec*lit;
  // A high-key print needs its own response. Etched edges carry the form
  // on white while the brightest reflected facets approach white porcelain.
  vec3 paper=vec3(250.,251.,252.)/255.;
  float ink=max(filmSample.a-value,0.);
  float etch=.573*ink+.315*ridge+.121*abs(high-luma)+.168*value*(1.-value);
  vec3 day=paper-vec3(1.,.966,.88)*((etch+veil)*beam)+.017*value*value;
  return clamp(mix(day,night,dark),0.,1.);
}
`,s=`#version 300 es
precision highp float;
uniform sampler2D film;
uniform sampler2D tight;
uniform sampler2D soft;
uniform sampler2D wide;
uniform vec2 eye;
uniform vec4 lamps;
uniform float dark;
uniform float bloom;
in vec2 tex;
out vec4 color;
${i}

${l}

void main(){
  vec2 p=vec2(tex.x,1.-tex.y);
  float mask=clearance(p);
  if(mask<=0.) { color=vec4(0.); return; }

  vec4 filmSample=texture(film,tex);
  vec4 nearLight=texture(tight,tex);
  vec4 middle=texture(soft,tex);
  vec4 farLight=texture(wide,tex);
  vec2 scale=css/max(460.,min(css.x,css.y));
  vec2 aim=vec2(eye.x,-eye.y);
  vec2 a=(p-lamps.xy)*scale-aim*.065;
  vec2 b=(p-lamps.zw)*scale+aim*.05;
  vec2 cursor=(p-.5-aim*.5)*scale;
  float hover=spot(cursor*6.4)*smoothstep(.24,.68,length(eye))*(1.-focus);
  float mainLight=spot(a*5.3);
  float fill=spot(b*4.7);
  float key=.212+.166*spot(a*2.65)+.487*mainLight+.465*fill;
  float illumination=mix(key,1.064,hover);
  if(areas[4].x<0. && areas[4].z==0.)
    illumination+=mix(.168,.42,dark)*(.86+.14*spot((p-.5)*2.));

  vec3 rgb=develop(filmSample,nearLight,middle,farLight,a,b,mainLight,illumination,hover);
  rgb=prismLight(rgb,filmSample,p*css,css,1.-focus,false);
  color=vec4(rgb*mask,mask);
}
`;e.s(["diffusionFragment",0,o,"plateVertex",0,r,"printFragment",0,s,"silverPrint",0,l,"subjectMask",0,i])},689767,e=>{"use strict";let t=`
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
`,a={banks:[.47,.62,.84,1,.804,.568],keyLights:{wide:[.856,.749,.116,.761],tall:[.774,.874,.201,.896]},bloom:1.13,surfaces:[{u:8,v:10,count:704},{u:4,v:4,count:352},{u:8,v:4,count:104},{u:4,v:3,count:1080},{u:4,v:3,count:858},{u:4,v:3,count:45},{u:4,v:3,count:170},{u:8,v:10,count:22},{u:4,v:3,count:25}],sparks:862,model:`${t}vec3 spire(float i,float h){
  vec3 size;
  vec3 base=lot(i,size);
  float mast=(.028+.048*hash(i+515.))*(1.-portrait*.58);
  return base+axon(vec3(0.,-size.y-h*mast*growth,0.));
}
vec2 corner(float a){
  // Four planar walls with a midpoint on each one.
  vec2 q=circle(a+PI*.25);
  return q/max(abs(q.x),abs(q.y));
}
// A closed voxel, with end caps at the first and last grid rows.
vec3 pixelBox(){
  vec2 q=corner(uv.x*TAU)*.5*step(.15,uv.y)*step(uv.y,.85);
  return vec3(q.x,step(.5,uv.y)-.5,q.y);
}
vec3 skyPosition(vec2 anchor,float depth,vec3 offset,vec2 parallax){
  vec2 aim=vec2(eye.x,-eye.y);
  vec3 p=at(anchor.x,anchor.y,0.)*(1.-.29*depth)+offset;
  p.z+=depth;
  p.xy+=aim*(parallax-.012-.105*depth);
  return p;
}
// Position the little airborne craft within the actual gap above the title.
float skyRoom(){
  return smoothstep(.208,.306,areas[0].y-areas[0].w);
}
// Build four banks from interlocking columns. Each bank has its own
// screen-space anchor and a quantised, multi-lobed cumulus crest.
float puff(vec2 p,vec2 center,vec2 extent){
  vec2 d=(p-center)/extent;
  return sqrt(max(0.,1.-dot(d,d)));
}
void cloudBank(){
  const float bankSize=30.*9.;
  float bank=floor(id/bankSize);
  bool left=bank==0.||bank==2.;
  bool farBank=bank>=2.;
  float seed=hash(id+643.);
  float local=mod(id,bankSize);
  vec2 cell=vec2(mod(local,30.)-14.5,floor(local/30.)-4.);
  float side=left?1.:-1.;
  vec2 q=vec2(cell.x*side,cell.y);
  float offset=3.2*sin(bank*4.46);
  float height=2.7*puff(q,vec2(-.8,0.),vec2(13.4,3.7));
  height=max(height,7.2*puff(q,vec2(-4.7+offset,-.1),vec2(5.6,4.1)));
  height=max(height,4.6*puff(q,vec2(-10.2,.61),vec2(3.65,3.31)));
  height=max(height,4.9*puff(q,vec2(1.4+offset,.55),vec2(3.76,3.31)));
  height=max(height,3.1*puff(q,vec2(7.4,1.11),vec2(3.51,2.57)));
  float t=fract(bank*.618);
  float top=floor(height*mix(1.,.76,t)+.24+.61*seed);
  float flake=1.-step(1.,top);
  if(flake>0. && (seed<.947||q.x<-6.)){
    P=vec3(-12.,0.,0.);
    return;
  }
  float bottom=floor(.29+height*.132+.25*sin(.63*q.x+bank)+.25*seed);
  float headroom=skyRoom();
  float pitch=mix(.0168,.00645,portrait)*mix(1.,.744+.256*headroom,portrait);
  pitch*=farBank?.474:(left?1.01:.903);
  vec2 anchor=bank==0.?vec2(.086,.286):bank==1.?vec2(.934,.239):
              bank==2.?vec2(.238,.157):vec2(.839,.337);
  vec2 narrow=bank==0.?vec2(.095,.211):bank==1.?vec2(.944,.199):
              bank==2.?vec2(.371,.14):vec2(.805,.265);
  narrow.y=mix(narrow.y*.781+.013,narrow.y,headroom);
  anchor=mix(anchor,narrow,portrait);
  float depth=farBank?-.65:(left?-.25:-.36);
  float layer=farBank?.36:1.;
  vec2 edge=pixelBox().xz;
  vec3 box=vec3(cell.x+edge.x,mix(-top,bottom,step(.5,uv.y)),cell.y+edge.y);
  // Small fragments break away from the leading edge. They respond
  // to the pointer independently of the connected mass.
  if(flake>0.){
    float drift=hash(id+761.);
    box=vec3(cell.x+side*3.,2.-8.*drift,cell.y)
      +vec3(edge.x,step(.5,uv.y)-.5,edge.y)*(.38+.45*hash(id+115.));
    box.x+=side*(.57+1.7*drift)*pulse;
  }
  float lift=nearEye(at(anchor.x,anchor.y,0.)+pitch*box,.25);
  box.xz=rot(side*.22+.068*eye.x)*box.xz;
  box.yz=rot(.145-.053*eye.y)*box.yz;
  box.y-=.75*lift+.432*pulse+flake*(1.96*lift+eye.y);
  uv.y=mix(0.,top+bottom,step(.5,uv.y));
  // Distant banks have very little apparent motion.
  P=skyPosition(anchor,depth,pitch*box,vec2(.034*layer*(1.-.63*portrait)));
  float volume=top/7.;
  float glow=bell((q.x-3.+7.*eye.x)*.188);
  col=vec3(.163+.077*seed+.116*glow,volume,flake);
  gloss=layer;
  metal=-1.;
}
// One column through the hull per pixel. Fins, engine pod, cabin and
// windows live at different depths, so the nose can turn into the light.
void airship(){
  vec2 q=vec2(mod(id,39.)-19.,floor(id/39.)-10.);
  float x=q.x;
  float y=q.y;
  float h=y+1.;
  float body=1.-sq((x-2.)/16.48)-sq(h/(6.18+.052*x));
  float halfDepth=.77;
  float ink=.42;
  if(body>0.){
    halfDepth=floor(sqrt(body)*6.2)+.5;
    float rib=step(.83,fract((x+sq(h*.236)*sign(x-2.))*.19));
    float polish=bell((h+3.)*.79)*(.52+.46*bell((x-6.)*.142));
    ink=.526-.048*h+.057*hash(id+19.)+.28*polish-.193*rib;
    if(h==1.)ink=.194;
    if(h==2.&&x>-10.&&x<15.) ink=mod(x,2.)==0.?1.:.238;
    if(x==18.&&h==0.) ink=1.;
  }else if(x<=-9.&&x>=-17.&&abs(h)<=min(8.,-x*.59)&&abs(h)>=-x-16.){
    // Stepped tail vanes, with an inset stripe on the tips.
    ink=abs(h)>6.?.84:.411;
  }else if((h==8.||h==7.)&&(x==-3.||x==6.)){
    ink=.427;
  }else if(h==9.&&x>=-5.&&x<=8.){
    halfDepth=1.78;
    ink=.67;
  }else if(h>9.&&h<=11.&&x>=-4.&&x<=(h==10.?7.:6.)){
    halfDepth=1.59;
    ink=h==10.&&mod(x,3.)!=1.?.978:.352;
  }else if(x<=-17.&&abs(h)<=(x==-19.?2.:0.)){
    ink=.66;
  }else{
    P=vec3(-12.,0.,0.);
    return;
  }
  if(x<-10.&&abs(h)<1.5){
    halfDepth=4.5;
    ink=h==0.?.33:.61;
  }
  float room=skyRoom();
  float scale=mix(.00465,.00218*(.75+.25*room),portrait);
  vec2 center=mix(vec2(.124,.384),vec2(.364,.164+.078*room),portrait);
  vec3 p=vec3(q,0.)+pixelBox()*vec3(1.,1.,halfDepth*2.);
  float lift=nearEye(at(center.x,center.y,0.),.224);
  p.xz=rot(.179+.201*eye.x)*p.xz;
  p.yz=rot(-.125+.089*eye.y)*p.yz;
  p.xy=rot(-.084-.049*eye.y+.07*pulse)*p.xy;
  p.y-=lift*2.+.95*pulse;
  center.y+=.045*(1.-smoothstep(.08,.94,entrance));
  P=skyPosition(center,.037,p*scale,vec2(.036,.013)*(1.-.612*portrait));
  col=vec3(ink);
  metal=-1.;
}
// The two wings turn independently around a common breast.
void flock(){
  float i=floor(id/9.);
  float wing=mod(id,9.)-4.;
  float along=abs(wing);
  float d=i-2.;
  float pitch=mix(.004,.00171,portrait)*(.78+.32*hash(i+1.));
  vec2 point=vec2(.781-.032*abs(d)-.011*hash(i),.199+.026*d+.013*hash(i+3.));
  vec2 small=vec2(.702-.054*abs(d),.159+.016*d+.039*skyRoom());
  point=mix(point,small,portrait);
  float flap=.85*sin(3.7*i+4.*eye.x+2.*eye.y)+.62*pulse;
  float rise=along*(1.56+flap-.315*along);
  vec3 bird=vec3(wing,-round(rise),along*.34)+pixelBox()*vec3(1.,1.11,1.2);
  bird.xy=rot(.42*(hash(i+5.)-.5))*bird.xy;
  bird.y-=nearEye(at(point.x,point.y,0.),.26)*(2.1+3.*hash(i));
  P=skyPosition(point,-.116,bird*pitch,vec2(.023,.013)*(1.-.53*portrait));
  col=vec3(.725+.24*hash(i));
  metal=-1.;
}
// The stepped rim, spokes and twelve hanging cars share one axle.
// Each pivot follows the wheel while its cabin stays vertical.
void wheel(){
  vec3 cube=pixelBox();
  vec2 center=mix(vec2(.862,.751),vec2(.602,.872),portrait);
  float radius=mix(.082,.043,portrait);
  float reveal=smoothstep(.19,.88,entrance);
  float spin=.42*eye.x-.12*eye.y+.27*pulse-.38*(1.-reveal);
  float partIndex=mod(id,12.);
  vec2 axis=circle(partIndex*TAU/12.+spin);
  vec3 p;
  float ink;
  if(id<112.){
    vec2 rim=round(circle(id*TAU/112.+spin)*19.);
    p=vec3(rim,0.)+cube*vec3(1.42,1.42,1.68);
    ink=mod(id,4.)==0.?.986:.606;
  }else if(id<124.){
    p.z=cube.z*.67;
    p.xy=axis*9.46+mat2(axis,vec2(-axis.y,axis.x))*(cube.xy*vec2(18.75,.46));
    ink=.49;
  }else if(id<160.){
    float level=floor((id-124.)/12.);
    vec3 size=level==0.?vec3(.44,2.8,.49):
      level==1.?vec3(3.1,1.95,2.):vec3(3.,1.25,1.71);
    p=vec3(axis*19.,1.93)+size*cube;
    p.y+=level==0.?1.23:level==1.?2.47:3.98;
    ink=level==1.?1.:.57;
    if(level==1.&&mod(partIndex,3.)==0.)ink=.718;
  }else if(id<162.){
    float side=id==160.?1.:-1.;
    p=vec3(0.,0.,3.18)+cube*vec3(1.14,35.,1.35);
    p.x+=side*(p.y+17.5)*.338;
    p.y+=17.5;
    ink=.512;
  }else if(id<165.){
    vec2 hub=id==162.?vec2(4.64,2.88):id==163.?vec2(2.88,4.64):vec2(2.24);
    p=cube*vec3(hub,id==164.?9.6:8.5);
    ink=id==164.?1.:.527;
  }else if(id<167.){
    float roof=step(165.5,id);
    p=cube*vec3(28.+2.*roof,32.-30.*roof,9.+roof);
    p.y+=50.-15.*roof;
    ink=.283+.28*roof;
  }else{
    p=cube*vec3(2.8,1.59,10.1);
    p.xy+=vec2((id-168.)*6.,37.54);
    ink=.933;
  }
  p.xz=rot(-.417+.186*eye.x)*p.xz;
  p.yz=rot(-.124+.046*eye.y)*p.yz;
  // Raise the axle from the foot of the supports, keeping the rim circular.
  center.y+=(1.-reveal)*35.*radius/19.;
  vec3 axle=skyPosition(center,.178,vec3(0.),vec2(.034,.019)*(1.-.61*portrait));
  P=axle+p*radius*reveal/19.;
  #ifdef CITY_LIGHT
  if(tipLight.z>0.){
    // One footprint for the wheel and its supports, in the same cropped
    // projection as the model. All cars remain lit as they rotate away.
    vec2 hub=projectLot(axle);
    float reach=radius*reveal*css.y/(1.-.29*axle.z);
    wheelReveal=revealAt(hub+vec2(0.,1.17*reach),hub,reach);
  }
  #endif
  col=vec3(ink);
  metal=-1.;
}
// Stilt-mounted reservoirs use the same roof positions as the spires.
void tank(){
  float i=mod(id*167.+123.,704.);
  vec3 size;
  vec3 base=lot(i,size);
  float s=round(uv.y*10.);
  float radius=s<2.?.258:s<4.?.632:s<6.?.553:s<8.?.663:s<9.?.483:s<10.?.307:0.;
  float level=s<1.?0.:s<3.?.55:s<5.?.72:s<7.?1.61:s<9.?1.74:s<10.?1.91:2.04;
  vec2 cap=circle(uv.x*TAU)*radius;
  float unit=size.x*(1.+.227*hash(i+27.));
  P=base+axon(vec3(0.,-size.y,0.)+unit*vec3(cap.x,-level,cap.y));
  col=vec3(s<3.?.322:s<5.?.62:s<7.?.49:s<9.?.69:.386);
  metal=-1.;
}
// One strip of blocks per row. The night crop cuts the far side into
// a crescent. By day the same place in the sky holds the full sun.
void skylight(){
  float y=id-12.;
  float extent=round(sqrt(156.25-y*y));
  float cut=round(sqrt(max(0.,151.-sq(y+2.))));
  float right=dark>.5?clamp(5.-cut,-extent,extent):extent;
  float width=right+extent;
  vec3 p=pixelBox()*vec3(width,1.,2.);
  p.xy+=vec2(.5*(right-extent),y);
  vec2 center=mix(vec2(.853,.164),vec2(.815,.13+.024*skyRoom()),portrait);
  P=skyPosition(center,-.897,p*mix(.00616,.00264,portrait),vec2(.006));
  col=vec3(.841-.007*id);
  metal=-1.;
}
void model(){
  float a=uv.x*TAU;
  float s=uv.y;
  vec3 size;
  if(part==0){
    vec3 base=lot(id,size);
    float row=round(s*10.);
    float crown=step(.55,hash(id+35.));
    float h=row==0.?0.:row<3.?.74:row<5.?.83:row<7.?.91:row<9.?.95:1.;
    float cap=row<2.?1.:row<4.?.89:row<6.?.744:row<8.?.628:.45;
    cap=mix(cap,row<8.?1.:.86,crown);
    vec2 offset=corner(a)*(cap*step(row,9.));
    P=base+axon(size*vec3(offset.x,-h,offset.y));
    // Each floor keeps its physical height across the setbacks.
    uv.y=h;
    col=mix(vec3(.094,.126,.208),vec3(.29,.38,.443),hash(id+725.));
    metal=.74;
    gloss=.59;
  }else if(part==1){
    float i=mod(id*79.+11.,704.);
    vec3 base=lot(i,size);
    vec2 offset=corner(a)*(.209+.14*hash(i+19.))*step(s,.75);
    vec2 inset=vec2(hash(i+89.),hash(i+6.))*.57-.285;
    vec3 block=vec3(offset.x+inset.x,-1.,offset.y+inset.y)*size;
    block.y-=min(s*2.,1.)*(.004+.024*hash(i+852.))*(1.-.66*portrait)*growth;
    P=base+axon(block);
    col=vec3(.34,.382,.46);
    gloss=.62;
  }else if(part==2){
    float i=id<2.?landmark(id):mod(125.*id+65.,704.);
    vec2 ring=circle(a)*(.00122-.001*s)*(1.-.48*portrait);
    P=spire(i,s);
    P+=axon(vec3(ring.x,0.,ring.y)*growth);
    col=mix(cool,warm,hash(i+2.));
    energy=.06+.65*step(.95,s);
  }else if(part==3){
    cloudBank();
  }else if(part==4){
    airship();
  }else if(part==5){
    flock();
  }else if(part==6){
    wheel();
  }else if(part==7){
    tank();
  }else{
    skylight();
  }
}
`,finish:`
  if(part==0){
    float row=floor(id/64.);
    float building=hash(id+47.);
    vec2 panes=vec2(3.+floor(5.*building),11.+floor(hash(id+193.)*31.));
    float wall=floor(uv.x*4.);
    vec2 q=vec2(fract(uv.x*4.),uv.y)*panes;
    vec2 cell=floor(q);
    float seed=hash(id*23.+wall*11.+cell.x*5.7+cell.y*8.17);
    float level=hash(id*49.+cell.y*1.618);
    float district=bell((vP.x/aspect-.478*eye.x)*10.);
    float power=step(.78-.196*district-.071*level-.037*pulse,seed);
    // Fa\xe7ades resolve into square pixels, then a distance-filtered glow.
    float halfWidth=mix(.268,.363,step(.7,building));
    float pane=bars(q.x-.5,halfWidth)*bars(q.y-.5,.274);
    float floorSeam=bars(q.y,.042);
    float corner=line(fract(uv.x*4.)-.5,.49);
    float beacon=step(.91,level)*step(.62,uv.y);
    float depth=.46+.515*row*.1;
    float light=power*(.262+.836*seed*seed)+.262*beacon;
    float station=step(.963,seed)*(.48+.19*level);
    vec3 windowTint=mix(cool,warm,step(.59,hash(id*4.1+cell.x+level)));
    float grazing=sat(dot(N,normalize(vec3(-.61,-.21,.43))));
    vec3 body=coat()*.513+col*(.286+.42*grazing);
    body+=.085*grazing*grazing;
    if(abs(N.y)>.73){
      body=body*.66+.14*(.6+building);
    } else {
      body+=.064*floorSeam+.24*(1.-corner);
      body+=windowTint*pane*(.064+light*(.948+.74*district)+station);
    }
    // Light climbs the glass with a narrow lead line and a slower wake.
    if(reveal>.001){
      float phase=fract(.21*LIGHT_WAVE.w+.29*building-.34*(1.-reveal));
      float stripe=bell((uv.y-1.48*phase+.2)*9.);
      float edge=1.-smoothstep(.0,.065,min(fract(uv.x*4.),1.-fract(uv.x*4.)));
      float rim=max(edge*.55,step(.985,uv.y)*.68);
      body+=vec3(.87,.96,1.)*tipLight.z*reveal*
        (.36*rim+.31*stripe+.13*pane*(.5+level)+.13*floorSeam);
    }
    vec3 fog=mix(vec3(.405,.433,.497),vec3(.081,.097,.136),dark);
    col=mix(fog,body,depth)+.097*(1.-dark);
    metal=-1.;
  }else if(part==3){
    // Resolve individual square facets within the taller columns.
    float rim=sat(dot(N,normalize(vec3(.62-.31*eye.x,-.57,.433))));
    float front=sat(N.z);
    float under=smoothstep(.69,.91,N.y);
    float cell=hash(id+floor(uv.y)*.3763);
    float shelf=1.-step(1.,uv.y);
    float crest=col.y;
    float flake=col.z;
    float facing=sat(-sign(vP.x)*N.x);
    float noise=.083*hash(floor(id*.71))+.153*cell;
    float key=.163*rim+.092*front+.159*facing+.164*crest;
    float edge=shelf*(.208+.101*cell)+.114*pow(cell,6.);
    float light=col.x+key+noise-.137*under+edge;
    float paper=.33+.44*key+.291*under+.617*noise+.36*edge;
    col=mix(cool,vec3(1.),.694+.27*rim)*mix(paper,light,dark);
    alpha=mix(.694,.916,gloss)*(1.-.168*flake);
  }else{
    float value=col.x;
    float silver=sat(dot(N,normalize(vec3(.42-.43*eye.x,-.66,.54))));
    float face=abs(N.z);
    float shine=.046+.18*silver+.12*face;
    float bright=step(.89,value);
    float enamel=mix(.128+.73*value,.084+.69*value,face)+shine;
    float day=.92-.693*value+.13*silver;
    col=mix(cool,warm,bright*.66+.21)*mix(day,enamel,dark)+.061*bright;
    if(part==4){
      float ink=.99-.89*value+.046*silver;
      col=vec3(mix(ink,.859*value+.56*shine+.088,dark));
    }else if(part==5){
      alpha=.913;
    }else if(part==6){
      col=mix(vec3(.82-.773*value),col+.032,dark);
      // Preserve the enamel under the window highlights of the city print.
      float lamp=step(.89,value);
      float enamelValue=mix(.31,.53,dark)+.095*silver+.065*lamp;
      col=mix(col,vec3(enamelValue),reveal*tipLight.z);
    }else if(part==8){
      col=vec3(mix(.183,1.,dark)*value);
    }
  }
`,particles:`
  if(id<104.){
    float i=id<2.?landmark(id):mod(125.*id+65.,704.);
    P=spire(i,1.);
    col=mix(cool,warm,hash(i+2.));
    sprite=id<2.?3.:1.;
    radius=(id<2.?216.:12.+uv.x*39.)*(1.-.31*portrait);
    alpha=(id<2.?.88:.39)*smoothstep(.58,1.,growth);
  }else{
    // Neighbourhood lighting stays attached to the lots, never to the sky.
    float i=floor(uv.x*704.);
    vec3 size;
    vec3 base=lot(i,size);
    P=base+axon(vec3(.94*size.x,(uv.y*.61-.8)*size.y,.89*size.z));
    float near=nearEye(P,.232);
    col=mix(cool,warm,hash(id+87.));
    alpha=(.21+.31*uv.y+.22*near)*growth;
    radius=(1.2+2.4*uv.y)*(1.+.44*near);
  }
`};e.s(["default",0,a,"foundryLots",0,t])},353954,31951,e=>{"use strict";var t=e.i(61241),a=e.i(253375),r=e.i(844442),o=e.i(419406);let i=`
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
`;function l(e){return`#version 300 es
${i}
${e.shared??""}
// Same measured boxes as the fragment mask, in normalized page space.
uniform vec4 areas[5];
uniform vec2 css;
${o.pigmentVertex}
uniform bool swapY;
uniform ivec2 divisions;
uniform float pixelRatio;
out vec3 vP;
out vec3 vN;
out vec3 vColor;
out vec4 vFinish;
out vec2 vUV;
flat out float vId;

vec3 P=vec3(0.), N=vec3(0.), col=vec3(1.);
float metal=1., gloss=.72, energy=0., alpha=1.;
float radius=2., sprite=0.;
float id;
vec2 uv;
${e.model}

void dust(){
  ${e.particles}
}
void main(){
  pigment=vec3(0.);
  reveal=0.;
  if(part<0) {
    id=float(gl_VertexID);
    uv=vec2(hash(id+211.),hash(id+3245.));
    dust();
    metal=sprite;
    if(part==-2) radius=min(radius,414.)*(1.-.39*portrait);
    gl_PointSize=max(1.,radius*pixelRatio);
  } else {
    id=float(gl_InstanceID);
    int row=divisions.x+1;
    uv=vec2(gl_VertexID%row,gl_VertexID/row)/vec2(divisions);
    model();
    gl_PointSize=1.;
  }
  vP=P;
  vN=N;
  vUV=uv;
  vId=id;
  vColor=col;
  vFinish=vec4(metal,gloss,energy,alpha);
  // Off-axis projection preserves straight lines and separates depth planes.
  vec2 screen=P.xy+vec2(eye.x,-eye.y)*(.012+.105*P.z);
  gl_Position=vec4(screen*vec2(2./aspect,-2.),-.63*P.z,1.-.29*P.z);
}
`}function s(e){return`#version 300 es
${i}
${e.shared??""}
in vec3 vP;
in vec3 vN;
in vec3 vColor;
in vec4 vFinish;
in vec2 vUV;
flat in float vId;
layout(location=0) out vec4 result;
${o.pigmentFragment}
uniform vec2 drawingSize;
${r.subjectMask}

vec2 uv;
float id;
vec3 col, N, V, R;
float metal, gloss, energy, alpha;

float line(float x,float halfWidth) {
  float aa=max(fwidth(x)*.55,.000001);
  return 1.-smoothstep(halfWidth-aa,halfWidth+aa,abs(x));
}
float bars(float x,float halfWidth) {
  float aa=max(fwidth(x)*.55,.000001);
  float v=abs(fract(x+.5)-.5);
  return mix(1.-smoothstep(halfWidth-aa,halfWidth+aa,v),2.*halfWidth,smoothstep(.25,.56,aa));
}
vec3 coat();
void finish(){
  ${e.finish??""}
}

// A photographic studio reflected in the curved surface. Large banks shape
// the form, smaller slit lights trace the bevels as the viewpoint changes.
vec3 coat(){
  vec3 r=R;
  r.xy=rot(.18*eye.x-.12)*r.xy;
  r.yz=rot(.24*eye.y+.18)*r.yz;
  float edge=pow(1.-sat(dot(N,V)),3.);
  float rough=1.-gloss;
  float key=r.y+.26*r.x+.21*r.z;
  float h=r.x-.34*r.z+.16*r.y;
  float soft=bell((key+.62)/( .27+.25*rough));
  float strip=bell((key+.56)/(.032+.24*rough*rough));
  float box=smoothstep(-.18,.4,-h)*bell((key+.07)/(.085+.15*rough));
  float sweepLight=bell((h-.58)/(.028+.18*rough*rough));
  float cut=bell((h+.79)/(.016+.12*rough*rough));
  float hair=bell((key-.65)/(.018+.14*rough*rough));
  float low=bell((key-.82)/.25);
  float facing=sat(dot(N,normalize(vec3(-.58,-.81,.52))));
  vec3 fill=mix(cool,warm,smoothstep(-.68,.78,r.x+.28*r.y));
  vec3 silver=mix(vec3(.99,.99,1.),fill,.17);
  vec3 base=col*mix(.47+.45*facing,.13+.2*facing+.25*low+.22*soft,metal);
  vec3 reflection=soft*(fill*.46+.17)+low*(fill*.2+.075)
    + (strip*1.3+box*.92+hair*.84)*silver
    + (sweepLight*mix(cool,silver,.42)+cut*mix(warm,silver,.55))*1.6;
  reflection*=mix(vec3(1.),col,.58*metal)*(.45+.62*gloss);
  vec3 rim=(.31+.56*gloss)*edge*mix(fill,silver,.5);
  return base + (reflection*(.23+.77*metal)+rim)*mix(1.12,.81,dark);
}

vec4 particle() {
  vec2 p=(gl_PointCoord-.5)*2.;
  float d=length(p);
  float a;
  float type=vFinish.x;
  vec3 c=vColor;
  if(type<.5) {
    a=1.-smoothstep(.12,1.,d);
  } else if(type<1.5){
    // Star diffraction, with a tight white core and two reflected spikes.
    vec2 q=abs(rot(.48+.18*eye.x)*p);
    float ray=exp(-abs(p.y)*125.-abs(p.x)*4.2);
    float spike=exp(-min(q.x,q.y)*106.-max(q.x,q.y)*7.5);
    a=bell(d*33.)+.54*bell(d*9.)+.14*bell(d*3.6)+1.1*ray+.8*spike;
    c=mix(c,vec3(1.),sat(a*.65));
  } else if(type<2.5){
    a=(.54+.46*bell((d-.79)*8.))*(1.-smoothstep(.76,1.,d));
  } else {
    // Anamorphic streak.
    a=.98*bell(p.y*156.)*exp(-3.8*abs(p.x))+.34*bell(p.y*41.)*bell(p.x*3.4)
      + .23*bell(d*7.) + 1.4*bell(d*58.);
    c=mix(c,vec3(1.),sat(a*.74));
  }
  a=sat(a*vFinish.w)*(1.-smoothstep(.81,1.,d));
  return vec4(c*a,a);
}

// Re-expose the first two model markers as point light sources, after the
// restrained surface grade. Their cores are only a few CSS pixels wide.
vec4 diffraction(){
  vec2 point=gl_FragCoord.xy/drawingSize;
  float mask=clearance(vec2(point.x,1.-point.y));
  if(mask<=0.) return vec4(0.);
  vec2 p=(gl_PointCoord-.5)*2.;
  float d=length(p);
  vec2 diagonal=abs(rot(.48+.11*eye.x)*p);
  float core=.63*bell(d*73.)+.268*bell(d*24.);
  float blade=.374*bell(p.y*196.)*exp(-5.9*abs(p.x));
  float spikes=.23*exp(-min(diagonal.x,diagonal.y)*191.-max(diagonal.x,diagonal.y)*15.);
  float haze=.144*bell(d*10.5)+.046*bell(d*4.1);
  float luminance=(core+blade+spikes+haze)*(1.-smoothstep(.67,1.,d));
  float brightness=vId<.5?.9:.49;
  float alpha=sat(luminance*vFinish.w*brightness*(1.+pulse*.35))*mask;
  vec3 silver=mix(vec3(.832,.874,.973),vec3(1.,.985,.924),float(vId<.5));
  vec3 shade=mix(vec3(1.),silver,dark);
  return vec4(shade*alpha,alpha);
}

void main(){
  paintLayer=vec4(0.);
  if(part==-2) { result=diffraction(); return; }
  if(part<0) {
    result=particle();
    paintLayer=blockPaint(result.a);
    return;
  }
  uv=vUV;
  id=vId;
  col=vColor;
  metal=vFinish.x;
  gloss=vFinish.y;
  energy=vFinish.z;
  alpha=vFinish.w;
  vec3 face=cross(dFdx(vP),dFdy(vP));
  N=normalize(dot(vN,vN)>.0001?vN:face);
  V=normalize(vec3(.37*eye.x,-.37*eye.y,3.45)-vP);
  if(dot(V,N)<0.) N=-N;
  R=reflect(-V,N);
  finish();
  vec3 color=metal<0.?col:coat();
  color+=col*energy;

  // A travelling key light follows the pointer over the actual surface.
  // Pressing the backdrop launches a second highlight across the contours.
  // Both contributions vanish at rest and never light the empty ground.
  vec2 plane=(vP.xy+vec2(eye.x,-eye.y)*(.012+.105*vP.z))/(1.-.29*vP.z);
  vec2 delta=plane-vec2(eye.x*aspect,-eye.y)*.5;
  float distanceFromEye=length(delta);
  float reach=smoothstep(.19,.64,length(eye));
  float hit=bell(distanceFromEye*5.8);
  float band=bell((R.x+.24*R.z-.32*eye.x)*9.);
  float sweepLight=(.083+.32*band)*hit;
  if(pulse>.002){
    float wave=1.21*(1.-sqrt(pulse));
    sweepLight+=.72*sqrt(pulse)*bell((distanceFromEye-wave)*19.);
  }
  vec3 accent=mix(mix(cool,warm,.5+.5*R.x),vec3(1.),.58);
  color+=accent*reach*sweepLight;
  color=clamp(color,0.,1.);
  result=vec4(color*alpha,alpha);
  paintLayer=blockPaint(alpha);
}
`}function n(e,t){let a=Math.max(0,Math.min(1,t??(1.29-e)/.66));return a*a*(3-2*a)}e.s(["cinemaCoordinates",0,i,"fragmentShader",0,s,"vertexShader",0,l],31951),e.s(["createCinemaRenderer",0,function(e,o){let i=[];function f(e,t){if(!e)throw Error("Unable to create WebGL resource");return i.push(()=>t(e)),e}let c=()=>{for(let t of(e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindVertexArray(null),e.useProgram(null),i.splice(0)))t()},h=(a,r)=>f((0,t.createShaderProgram)(e,a,r),t=>e.deleteProgram(t)),p=()=>f(e.createRenderbuffer(),t=>e.deleteRenderbuffer(t)),d=()=>f(e.createFramebuffer(),t=>e.deleteFramebuffer(t)),v=(t,a)=>e.getUniformLocation(t,a),u=()=>e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE,m=t=>{e.bindFramebuffer(e.FRAMEBUFFER,t?.framebuffer??null),e.viewport(0,0,t?.width??e.drawingBufferWidth,t?.height??e.drawingBufferHeight)};try{let t,i,R=h(l(o),s(o)),T=h(r.plateVertex,r.diffusionFragment),w=h(r.plateVertex,r.printFragment),k=f(e.createVertexArray(),t=>e.deleteVertexArray(t)),F=d(),A=p(),P=p(),_=Math.min(4,e.getParameter(e.MAX_SAMPLES)),z=_>=2,U=f(e.createTexture(),t=>e.deleteTexture(t)),B=z?p():null,L=[e.COLOR_ATTACHMENT0],N=[e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1],D=[e.NONE,e.COLOR_ATTACHMENT1],M=!1,S=Array.from({length:6},()=>{let t=f(e.createTexture(),t=>e.deleteTexture(t));return e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),{texture:t,framebuffer:d(),width:0,height:0}}),I=new Map;e.bindVertexArray(k);let C=o.surfaces.map((t,r)=>{let o=`${t.u}:${t.v}`,i=I.get(o);return i||(i=f(e.createBuffer(),t=>e.deleteBuffer(t)),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,i),e.bufferData(e.ELEMENT_ARRAY_BUFFER,(0,a.gridIndices)(t.u,t.v),e.STATIC_DRAW),I.set(o,i)),{...t,index:r,indices:i}});e.bindVertexArray(null),e.bindTexture(e.TEXTURE_2D,null),e.useProgram(R);let[O,X,q,V,G,H]=o.banks;e.uniform3f(v(R,"cool"),O,X,q),e.uniform3f(v(R,"warm"),V,G,H),e.useProgram(w);let W=v(w,"lamps");e.uniform1f(v(w,"bloom"),o.bloom);let $=[0,2,4,5];for(let[t,a]of(e.uniform1i(v(w,"pigments"),$.length),["film","tight","soft","wide"].entries()))e.uniform1i(v(w,a),t);let j=v(R,"part"),Y=v(R,"eye"),K=v(R,"dark"),Q=v(R,"pulse"),J=v(R,"entrance"),Z=v(R,"divisions"),ee=v(R,"aspect"),et=v(R,"portrait"),ea=v(R,"swapY"),er=v(R,"pixelRatio"),eo=v(T,"extract"),ei=v(w,"css"),el=v(w,"areas[0]"),es=v(R,"areas[0]"),en=v(R,"css"),ef=v(R,"drawingSize"),ec=v(R,"focus"),eh=v(w,"eye"),ep=v(w,"dark"),ed=v(w,"focus"),ev=v(w,"prism"),eu=v(R,"prism"),em=new Float32Array(12);function x(){e.bindFramebuffer(e.FRAMEBUFFER,S[0].framebuffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,null,0),B&&(e.bindFramebuffer(e.FRAMEBUFFER,F),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.RENDERBUFFER,null))}function y(a,r){for(let[o,i]of(t&&x(),t=void 0,S.entries()))if(i.width=Math.max(1,a>>o),i.height=Math.max(1,r>>o),e.bindTexture(e.TEXTURE_2D,i.texture),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,i.width,i.height,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,i.framebuffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,i.texture,0),!u())return!1;e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,z?F:S[0].framebuffer),z&&(e.bindRenderbuffer(e.RENDERBUFFER,A),e.renderbufferStorageMultisample(e.RENDERBUFFER,_,e.RGBA8,a,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,A)),e.bindRenderbuffer(e.RENDERBUFFER,P),e.renderbufferStorageMultisample(e.RENDERBUFFER,z?_:0,e.DEPTH_COMPONENT24,a,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,P);let o=u();return e.bindRenderbuffer(e.RENDERBUFFER,null),e.bindFramebuffer(e.FRAMEBUFFER,null),o}function b(a){let{width:r,height:o}=S[0];a&&void 0===t&&(e.bindTexture(e.TEXTURE_2D,U),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAX_LEVEL,5),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,r,o,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,S[0].framebuffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,U,0),(t=u())&&B&&(e.bindFramebuffer(e.FRAMEBUFFER,F),e.bindRenderbuffer(e.RENDERBUFFER,B),e.renderbufferStorageMultisample(e.RENDERBUFFER,_,e.RGBA8,r,o),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.RENDERBUFFER,B),e.bindRenderbuffer(e.RENDERBUFFER,null),t=u()),t||x()),e.bindFramebuffer(e.FRAMEBUFFER,z?F:S[0].framebuffer),e.viewport(0,0,r,o),(M=a&&!0===t)&&e.drawBuffers(N),e.depthMask(!0),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.disable(e.CULL_FACE),e.disable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA)}function g(){let{width:t,height:a}=S[0];M&&e.drawBuffers(L),e.depthMask(!0),e.disable(e.BLEND),e.disable(e.DEPTH_TEST),z&&(e.bindFramebuffer(e.DRAW_FRAMEBUFFER,S[0].framebuffer),M&&(e.readBuffer(e.COLOR_ATTACHMENT1),e.drawBuffers(D),e.blitFramebuffer(0,0,t,a,0,0,t,a,e.COLOR_BUFFER_BIT,e.NEAREST),e.drawBuffers(L),e.readBuffer(e.COLOR_ATTACHMENT0)),e.blitFramebuffer(0,0,t,a,0,0,t,a,e.COLOR_BUFFER_BIT,e.NEAREST)),e.useProgram(T),e.activeTexture(e.TEXTURE0),M&&(e.bindTexture(e.TEXTURE_2D,U),e.generateMipmap(e.TEXTURE_2D));for(let t=1;t<S.length;t++)m(S[t]),e.bindTexture(e.TEXTURE_2D,S[t-1].texture),e.uniform1i(eo,Number(1===t)),e.drawArrays(e.TRIANGLES,0,3)}function E(){m(null),e.activeTexture(e.TEXTURE0+$.length),e.bindTexture(e.TEXTURE_2D,M?U:S[0].texture);for(let t=0;t<$.length;t++)e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,S[$[t]].texture);e.activeTexture(e.TEXTURE0)}return{photograph(t,a,r){let o=e.drawingBufferWidth,l=e.drawingBufferHeight;return(S[0].width===o&&S[0].height===l||!!y(o,l))&&(i=void 0,b(r[2]>0),t(),e.bindVertexArray(k),g(),E(),a(M?r:em),e.bindVertexArray(null),!0)},resize(t,a,r,l,s){i=void 0,e.useProgram(w),e.uniform2f(ei,r,l),e.uniform4fv(el,s);let f=r/l,c=o.frame?.(r,l,s),h=n(f,c?.portrait),{wide:p,tall:d}=o.keyLights;return e.uniform4fv(W,p.map((e,t)=>{let a=e+h*(d[t]-e);return c?.swapY&&t%2?1-a:a})),e.useProgram(R),e.uniform2f(en,r,l),e.uniform2f(ef,t,a),e.uniform4fv(es,s),e.uniform1f(ee,f),e.uniform1f(et,h),e.uniform1i(ea,Number(c?.swapY??!1)),e.uniform1f(er,a/l*Math.min(1,l/670)),S[0].width===t&&S[0].height===a||y(t,a)},draw(t,a,r,l,s,n=0,f=1,c=em){let h=!i||c[2]>0||M||f!==i.progress||l!==i.dark||Math.abs(t-i.x)>6e-4||Math.abs(a-i.y)>6e-4||Math.abs(n-i.pulse)>.002;if(!(!h&&!s&&i&&6e-4>Math.abs(i.focus-r))){if(e.bindVertexArray(k),h){for(let r of(b(c[2]>0),e.useProgram(R),e.uniform4fv(eu,M?c:em),e.uniform2f(Y,t,a),e.uniform1f(K,Number(l)),e.uniform1f(Q,n),e.uniform1f(J,f),C))r.translucent&&(e.enable(e.BLEND),e.depthMask(!1)),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,r.indices),e.uniform1i(j,r.index),e.uniform2i(Z,r.u,r.v),e.drawElementsInstanced(e.TRIANGLES,r.u*r.v*6,e.UNSIGNED_SHORT,0,r.count);e.enable(e.BLEND),e.depthMask(!1),e.uniform1i(j,-1),e.drawArrays(e.POINTS,0,o.sparks),g(),i={x:t,y:a,focus:r,dark:l,pulse:n,progress:f}}i&&(i.focus=r),E(),e.useProgram(w),e.uniform2f(eh,t,a),e.uniform1f(ep,Number(l)),e.uniform1f(ed,r),e.uniform4fv(ev,M?c:em),e.drawArrays(e.TRIANGLES,0,3),e.useProgram(R),e.uniform1f(ec,r),e.uniform1i(j,-2),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.drawArrays(e.POINTS,0,2),e.disable(e.BLEND),e.bindVertexArray(null)}},dispose:c}}catch(e){return c(),null}},"portraitBlend",0,n],353954)},61241,e=>{"use strict";e.i(510144);let t=`
float bottomFade(float fromBottom) {
  return smoothstep(.003, .139, fromBottom);
}
`;e.s(["bottomFadeGLSL",0,t,"createShaderProgram",0,function(e,t,a){let r=e.createProgram();if(!r)return null;for(let[o,i]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,a]]){let t=e.createShader(o);if(!t)return e.deleteProgram(r),null;if(e.shaderSource(t,i),e.compileShader(t),!e.getShaderParameter(t,e.COMPILE_STATUS))return e.deleteShader(t),e.deleteProgram(r),null;e.attachShader(r,t),e.deleteShader(t)}return(e.linkProgram(r),e.getProgramParameter(r,e.LINK_STATUS))?r:(e.deleteProgram(r),null)}])},150054,e=>{"use strict";var t=e.i(353954),a=e.i(257609);e.s(["createScrollCityRenderer",0,function(e){let r=(0,t.createCinemaRenderer)(e,a.pixelCityScrollStudy);if(!r)return null;let o=e.createFramebuffer(),i=e.createTexture();if(!o||!i)return e.deleteFramebuffer(o),e.deleteTexture(i),r.dispose(),null;let l=0,s=0,n=null;return{photograph:r.photograph,draw(t,a,f,c,h,p,d,v,u,m,x,y,b){if(Math.abs(y)>=1)return!0;let g=e.drawingBufferWidth,E=e.drawingBufferHeight;if(n!==h||Math.abs(h[17]-y)>1e-4){if(h[17]=y,!r.resize(g,E,t,c,h))return!1;n=h}r.draw(p,d,v,u,!0,m,x,b);let R=Math.round(E*(1-(f+c)/a)),T=Math.round(E*(1-f/a));if(0===R&&T===E)return!0;if(e.bindTexture(e.TEXTURE_2D,i),l!==g||s!==E){e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,g,E,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,i,0);let t=e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE;if(e.bindFramebuffer(e.FRAMEBUFFER,null),!t)return!1;l=g,s=E}return e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,g,E),e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.bindFramebuffer(e.READ_FRAMEBUFFER,o),e.blitFramebuffer(0,0,g,E,0,R,g,T,e.COLOR_BUFFER_BIT,e.LINEAR),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),!0},dispose(){e.deleteTexture(i),e.deleteFramebuffer(o),r.dispose()}}}])},257609,e=>{"use strict";var t=e.i(689767);let a={...t.default,model:`
#define CITY_LIGHT
float lotReveal=0.;
float wheelReveal=0.;
vec2 projectLot(vec3 p){
  vec2 screen=p.xy+vec2(eye.x,-eye.y)*(.012+.105*p.z);
  return (screen/(1.-.29*p.z)/vec2(aspect,1.)+.5)*css;
}
#define model buildFoundry
${t.default.model}
#undef model

void animateFoundry(){
  float crop=-areas[4].x;
  panorama=step(.001,crop);
  buildFoundry();
  if (P.x < -8.) return;
  if(crop>0. && (part==3 || part==4 || part==5 || part==8)){
    // Lower the flying objects into the retained sky without stretching
    // their voxels. The airship crosses the gap between the two skylines.
    float w=1.-.29*P.z;
    if(part==4){
      P.y+=w*(crop+(1.-crop)*.356-mix(.384,.164,portrait));
      P.x+=aspect*mix(.204,-.038,portrait);
    }else{
      P.y+=crop*w*((part==3?.77:.862)+.105*portrait);
      if(part==5)P.x-=aspect*(.113+.06*portrait);
      if(part==8)P.x-=aspect*.093;
    }
  }
  float t = max(0., entrance - 1.);
  if(part==3) {
    float bank=floor(id / 270.);
    P.x += .040 * (sin(.17*t + bank) - sin(bank));
    P.y += .005 * (cos(.24*t + bank) - cos(bank));
  } else if(part==4) {
    P.x += .059 * sin(t*.25) * (1.-.6*portrait);
    P.y += .012 * sin(t*.63);
  } else if(part==5) {
    float bird=floor(id/9.);
    float wing=abs(mod(id,9.)-4.);
    P.x -= .105 * sin(.255*t);
    P.y += (.018*sin(t*.71)+.0026*wing*(sin(t*4.2+bird)-sin(bird))) * (1.-.53*portrait);
  } else if(part==6 && id<160.) {
    // The rim keeps its pixel silhouette. Move the cabin pivots with the
    // spokes while keeping all twelve cabins upright.
    float radius=mix(.082,.043,portrait);
    float reveal=smoothstep(.19,.88,entrance);
    float angle=mod(id,12.)*TAU/12.+.42*eye.x-.12*eye.y+.27*pulse-.38*(1.-reveal);
    float turn=t*.154;
    vec3 stepBy;
    if(id<112.) {
      return;
    } else if(id<124.) {
      vec3 cube=pixelBox();
      vec2 axis=circle(angle);
      vec2 spoke=axis*9.46+mat2(axis,vec2(-axis.y,axis.x))*(cube.xy*vec2(18.75,.46));
      stepBy=vec3(rot(turn)*spoke-spoke,0.);
    } else {
      stepBy=vec3(19.*(circle(angle+turn)-circle(angle)),0.);
    }
    stepBy.xz=rot(-.417+.186*eye.x)*stepBy.xz;
    stepBy.yz=rot(-.124+.046*eye.y)*stepBy.yz;
    P += stepBy * radius * reveal / 19.;
  }
}

float crumble(float slot){
  float seed=hash(slot+125.);
  float start=.016+.37*seed+.107*hash(42.+slot);
  return smoothstep(start,start+.379,abs(areas[4].y));
}
vec3 wheelPigment(){
  vec3 brass=vec3(1.,.6,.055);
  vec3 amber=vec3(1.,.35,.025);
  if(id<112.){
    // Chase the light along the physical bulbs of the stepped rim.
    float lamp=pow(.5+.5*cos(3.*TAU*id/112.-LIGHT_WAVE.w*2.4),5.);
    return mix(brass,vec3(1.,.96,.54),lamp);
  }
  if(id<136.)return brass; // spokes and hangers
  if(id<160.){
    // The window and lower panel travel on the same cabin pivot.
    vec3 cabin=mod(id,2.)<1.?vec3(.015,.96,.92):vec3(1.,.09,.075);
    return id<148.?mix(cabin,vec3(1.),.21):cabin;
  }
  return id<162.?amber:brass;
}
void model(){
  vec2 grid=uv;
  animateFoundry();
  if(P.x < -8.)return;
  // Assign the shaft, equipment and antenna of a single lot one release
  // time. Its feet and crown then fold into a rotating cube, rather than
  // dragging an entire tower through the product examples.
  bool tower=part<3 || part==7;
  float key=part==0?id:part==1?mod(id*79.+11.,704.):
    part==2?(id<2.?landmark(id):mod(125.*id+65.,704.)):
    part==7?mod(id*167.+123.,704.):id+float(part)*1087.;
  if(tipLight.z>0.){
    if(tower){
      pigment=pigmentFor(key);
      reveal=lotReveal;
    }else if(part==6){
      pigment=wheelPigment();
      reveal=wheelReveal;
    }else{
      vec2 point=projectLot(P);
      pigment=part==3?vec3(.66,.76,1.):
        part==4?vec3(.92,.41,.16):vec3(1.,.84,.53);
      reveal=revealAt(point,point)*((part==3||part==8)?.52:.85);
    }
  }
  if(areas[4].y==0.)return;
  float fly=crumble(key);
  if(fly<=0.)return;
  if(fly>.98){ P=vec3(-12.,0.,0.);return; }
  float seed=hash(key+16.);
  float wave=hash(key+923.);
  vec3 cube=vec3(corner(grid.x*TAU)*.5,step(.5,grid.y)-.5).xzy;
  cube.xz=rot(.58+4.1*fly*wave)*cube.xz;
  cube.yz=rot(-.38+1.6*fly)*cube.yz;
  float radius=(.005+.012*wave)*(1.-portrait*.49);
  if(tower) {
    vec3 size;
    vec3 base=lot(key,size);
    vec3 joint=base+axon(vec3(0.,-size.y*.65,0.));
    P=mix(P,joint+cube*radius,smoothstep(.0,.81,fly));
    P.x+=sign(base.x)*aspect*fly*(.045+.23*seed);
  } else {
    // A cloud column and a wheel spoke can be much longer than one
    // block. Fold them around their own end cap before releasing them.
    vec3 body=P;
    vec2 surfaceUV=uv;
    uv=vec2(0.);
    animateFoundry();
    vec3 cap=P;
    uv=surfaceUV;
    P=mix(body,cap+cube*radius*.75,smoothstep(.0,.52,fly));
    P.x+=aspect*(seed-.5)*fly*.31;
  }
  P.x+=sin(wave*TAU+fly*3.)*.043*fly;
  P.y+=sign(areas[4].y)*fly*(.08+.209*wave);
  P.z+=sin(PI*fly)*.16;
  if(tipLight.z>0.){
    vec2 point=projectLot(P);
    reveal=mix(reveal,revealAt(point,point),smoothstep(0.,.5,fly));
  }
  alpha*=1.-smoothstep(.31,.97,fly);
}
`,particles:`
  panorama=step(.001,-areas[4].x);
  ${t.default.particles}
  float socket=id<104.?(id<2.?landmark(id):mod(125.*id+65.,704.)):floor(uv.x*704.);
  if(id>=104. && tipLight.z>0. && lotReveal>.02){
    float life=fract(LIGHT_WAVE.w*(.20+.22*uv.x)+uv.y);
    float lift=lotReveal*tipLight.z;
    vec3 peakPos=lotRoof;
    peakPos.y-=life*(.066+.158*uv.y);
    peakPos.x+=life*(.056*sin(id+life*3.2)+.037*eye.x);
    peakPos.z+=life*.062;
    P=mix(P,peakPos,smoothstep(.0,.46,lift));
    float flame=sin(PI*life);
    sprite=uv.x>.96?1.:0.;
    radius=mix(radius,uv.x>.96?39.:1.4+2.8*uv.y,lift);
    alpha=mix(alpha,.43*flame*flame,lift)*growth;
    pigment=pigmentFor(socket);
    reveal=lotReveal;
    col=vec3(1.);
  }
  alpha*=1.-smoothstep(.0,.27,crumble(socket));
  `};e.s(["pixelCityScrollStudy",0,a])}]);