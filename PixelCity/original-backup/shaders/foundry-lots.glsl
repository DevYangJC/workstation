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
