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
