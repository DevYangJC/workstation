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


in vec3 vP;
in vec3 vN;
in vec3 vColor;
in vec4 vFinish;
in vec2 vUV;
flat in float vId;
layout(location=0) out vec4 result;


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

uniform vec2 drawingSize;

uniform vec4 areas[5];
uniform vec2 css;
uniform float focus;

float bottomFade(float fromBottom) {
  return smoothstep(.003, .139, fromBottom);
}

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
    // Façades resolve into square pixels, then a distance-filtered glow.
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
