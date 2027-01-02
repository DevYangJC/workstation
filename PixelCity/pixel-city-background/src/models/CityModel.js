/**
 * 首屏城市程序化几何与材质模型配置
 *
 * 默认导出模型配置对象（model / finish / particles 三段 GLSL 及 banks、keyLights、bloom、surfaces 参数）；
 * cityLots 是建筑地块 lot() / spire() 等 GLSL 生成函数库。所有建筑与云朵都在 GPU 顶点着色器内公式化生成。
 */
let cityLots = `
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
`,
  cityModel = {
    banks: [0.47, 0.62, 0.84, 1, 0.804, 0.568],
    keyLights: {
      wide: [0.856, 0.749, 0.116, 0.761],
      tall: [0.774, 0.874, 0.201, 0.896],
    },
    bloom: 1.13,
    surfaces: [
      {
        u: 8,
        v: 10,
        count: 704,
      },
      {
        u: 4,
        v: 4,
        count: 352,
      },
      {
        u: 8,
        v: 4,
        count: 104,
      },
      {
        u: 4,
        v: 3,
        count: 1080,
      },
      {
        u: 4,
        v: 3,
        count: 858,
      },
      {
        u: 4,
        v: 3,
        count: 45,
      },
      {
        u: 4,
        v: 3,
        count: 170,
      },
      {
        u: 8,
        v: 10,
        count: 22,
      },
      {
        u: 4,
        v: 3,
        count: 25,
      },
    ],
    sparks: 862,
    model: `${cityLots}vec3 spire(float i,float h){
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
`,
    finish: `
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
`,
    particles: `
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
`,
  };
export default cityModel;
export { cityLots };
