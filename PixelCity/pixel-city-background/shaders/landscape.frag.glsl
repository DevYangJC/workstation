#version 300 es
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

uniform vec4 canvas;
float clearance(vec2 screen){
  float horizon=(screen.y-canvas.x)/canvas.y;
  float mask=smoothstep(.026,.112,horizon)*(1.-smoothstep(.839,.999,horizon));
  if(canvas.w>0.)mask*=1.-smoothstep(canvas.w-112.,canvas.w,screen.x);
  return mask;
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

flat in vec3 pigment;
in float reveal;
layout(location=1) out vec4 paintLayer;
vec4 blockPaint(float opacity) {
  return vec4(pigment,1.)*(opacity*reveal);
}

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
  float gloss=material==4 ? .84 :
              material==2 ? .62 : material==3 ? .72 : .33;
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
  float seam=rim*(material==3?.13:material==1?.076:.036);
  float value=body*(1.13-.57*keyLight);
  float day=1.-1.19*value+body*(shine+.22*ripple+seam);
  if(material==2)day+=.07;
  if(material==5)day-=.044;
  float dark=body*(.71+.65*keyLight+shine+seam)+ripple*min(.74,body*2.);
  if(material==2)dark+=.35;
  if(material==6){day=.014; dark=.061;}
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
    if(material==2)
      surfaceColor=mix(vec3(.38,.56,.87),vec3(1.,.82,.57),min(1.,.77*top+.52*sun+.29*crest));
    if(material==3){
      float caustic=.5+.5*sin(.044*position.x+.063*position.y+LIGHT_WAVE.w*2.);
      surfaceColor+=vec3(.12,.87,1.)*crest*(.19+.65*top)*caustic;
    }
    if(ink<0. || material==8)surfaceColor=pigment;
    surfaceColor=mix(surfaceColor,vec3(1.,.81,.38),light.y);
    paintLayer.rgb=clamp(surfaceColor,0.,1.)*paintLayer.a;
  }
}
