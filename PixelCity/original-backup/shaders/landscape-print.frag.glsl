#version 300 es
precision highp float;
uniform sampler2D film;
uniform sampler2D tight;
uniform sampler2D soft;
uniform sampler2D wide;
uniform vec2 viewport;

uniform vec4 canvas;
float clearance(vec2 screen){
  float horizon=(screen.y-canvas.x)/canvas.y;
  float mask=smoothstep(.026,.112,horizon)*(1.-smoothstep(.839,.999,horizon));
  if(canvas.w>0.)mask*=1.-smoothstep(canvas.w-112.,canvas.w,screen.x);
  return mask;
}

uniform float cardInset;
uniform vec4 tip;
uniform vec4 lamps;
uniform float dark;
uniform float bloom;
in vec2 tex;
out vec4 color;



uniform vec4 prism[3]; // point/strength/reach, stroke, click/age/time
#define tipLight prism[0]
#define wakeLight prism[1]
#define LIGHT_WAVE prism[2]
float front(float d) {
  if(LIGHT_WAVE.z<0.)return 0.;
  float x=(d-460.*LIGHT_WAVE.z)/48.;
  return exp(-x*x)*(1.-smoothstep(.78,1.55,LIGHT_WAVE.z));
}

uniform sampler2D pigments;
// Only a few motes catch the light above the rooftops.
float glints(vec2 point,float time,float size){
  vec2 uv=(point+vec2(-.10,1.)*time*size)/size;
  vec2 id=floor(uv);
  vec3 p=fract(id.xyx*vec3(.0983,.1071,.1143));
  p+=dot(p,p.yzx+33.33);
  vec3 seed=fract((p.xxy+p.yzz)*p.zyx);
  float blink=.5+.5*cos(time*2.3+seed.x*6.28);
  vec2 v=abs((fract(uv)-.23-.54*seed.yz)*size);
  float d=length(v);
  float star=smoothstep(.93,1.,seed.y)*blink;
  float speck=exp(-d*d/(.32+seed.z*1.15));
  float crossRay=exp(-min(v.x,v.y)*2.7-d*.31);
  return (.13+blink*blink)*(speck+star*(1.8*crossRay+.34*exp(-d*.52)));
}

// Project light from the exposed lots onto the underside of visible shapes.
// Sample the film at its current projection so moving clouds and air traffic
// can cross the light without a second geometry pass.
vec3 skyBounce(vec3 base,vec2 q,vec2 viewportSize,vec3 tint,float power,
               float coverage,float painted){
  float rise=-q.y;
  float reach=max(480.,viewportSize.y*.92);
  float spread=75.+.27*rise;
  if(rise<58. || rise>=reach || abs(q.x)>2.3*spread)return base;
  vec2 dy=vec2(0.,1./viewportSize.y);
  vec2 origin=vec2(tipLight.x,viewportSize.y-tipLight.y);
  vec2 source=(origin+vec2(.19*q.x,0.))/viewportSize;
  vec4 light=.65*textureLod(pigments,source,5.)
            +.35*textureLod(pigments,source-54.*dy,5.);
  if(light.a<.01)return base;
  float fade=smoothstep(58.,162.,rise)*(1.-smoothstep(.54*reach,reach,rise));
  float slope=q.x/spread;
  float flux=power*fade*exp(-slope*slope)*smoothstep(.01,.62,light.a);
  vec3 hue=mix(light.rgb/light.a,tint,.74);
  // An exposed lower edge receives more light than a sheltered upper face.
  float surface=0.;
  if(coverage>.01){
    vec2 down=vec2(-.45*slope/viewportSize.x,-dy.y);
    float below=.40*textureLod(film,tex+3.*down,0.).a
               +.26*textureLod(film,tex+9.*down,0.).a
               +.20*textureLod(film,tex+18.*down,0.).a
               +.14*textureLod(film,tex+32.*down,0.).a;
    surface=coverage*(1.-painted)*(.24+.76*(1.-below));
  }
  // Follow the gaps between lit rooftops as the shafts fan out overhead.
  vec2 roof=(origin+vec2(slope*82.,min(125.,rise*.54)))/viewportSize;
  float shaft=textureLod(pigments,roof,4.3).a;
  float air=(1.-coverage)*(.04+.105*shaft*exp(-slope*slope*2.));
  vec3 reflected=hue*hue*(surface*.98+air);
  vec3 night=base+(1.-base)*reflected;
  vec3 day=base*(1.-(1.-hue)*(surface*.71+air*.68));
  return mix(base,mix(day,night,dark),flux);
}

vec3 prismLight(vec3 base,vec4 plate,vec2 screen,vec2 viewportSize,
                float gain,bool landscape){
  if(tipLight.z<=0. || gain<=0.)return base;
  vec2 q=screen-tipLight.xy;
  float d=length(q);
  vec4 paint=textureLod(pigments,tex,0.);
  vec4 haze=textureLod(pigments,tex,4.8);
  float ring=front(length(screen-LIGHT_WAVE.xy));
  float power=tipLight.z*gain;
  // Cycle the incident light, leaving the colour of the material intact.
  float phase=LIGHT_WAVE.w*(6.2831853/16.);
  vec3 dawn=vec3(1.,.68,.26);
  vec3 sky=mix(vec3(.27,.9,1.),vec3(.84,.49,1.),.5+.5*sin(phase));
  vec3 tint=mix(sky,dawn,.5+.5*cos(phase));
  vec3 rgb=base;
  if(paint.a>.004){
    vec3 dye=paint.rgb/paint.a;
    if(landscape){
      // Preserve the original depth, then trace the exposed contour. The
      // highlight follows the silhouette even when the figure is in motion.
      float value=dot(base,vec3(.28,.52,.2));
      float relief=mix(1.-value,value,dark);
      float height=textureLod(pigments,tex+vec2(0.,3.6/viewportSize.y),0.).a;
      float rim=max(0.,paint.a-height);
      float crest=.5+.5*cos(.018*screen.x+.013*screen.y+LIGHT_WAVE.w*2.);
      vec3 albedo=dye*(.8+.2*tint);
      vec3 surface=albedo*(.57+1.1*relief)+base*.115;
      surface+=mix(dawn,tint,.48)*rim*(.49+.46*crest);
      rgb=mix(base,surface,power*paint.a);
    }else{
      // Skylight on the glass, warm light behind the windows.
      dye=mix(dye,vec3(.07,.43,.7),.29);
      float value=clamp(dot(plate.rgb,vec3(.28,.52,.2))/max(plate.a,.01),0.,1.);
      float luma=dot(base,vec3(.28,.52,.2));
      float shine=smoothstep(.44,.98,value);
      vec3 window=mix(vec3(1.,.72,.29),vec3(.91,.99,1.),.5-.47*cos(phase));
      vec3 night=vec3(.018,.051,.126)+dye*dye*(.16+.81*value+.92*luma*luma);
      night+=dye*(.19*value+.16*shine)+window*shine*(.68+.46*shine);
      vec3 day=vec3(.034,.067,.139)+dye*(.27+.44*luma+.34*value);
      day=mix(day,window,.1*luma+.85*shine);
      vec3 crystal=mix(day,night,dark);
      rgb=mix(base,crystal,paint.a*.96*power);
    }
  }
  rgb=skyBounce(rgb,q,viewportSize,tint,power,plate.a,paint.a);
  if((abs(q.x)>245. || q.y>215. || q.y< -450.) && ring<.001 && haze.a<.002)
    return rgb;
  vec3 spill=textureLod(pigments,tex,2.6).rgb;
  vec3 radiance=spill*.066+mix(haze.rgb,haze.a*tint,.58)*(landscape?.07:.15);
  // Fall off across the skyline sooner than above it. Progressively
  // broader samples let the individual columns dissolve into mist.
  vec2 dy=vec2(0.,1./viewportSize.y);
  float driftPhase=LIGHT_WAVE.w*(6.2831853/11.);
  vec2 up=vec2(.039*sin(driftPhase+q.x*.013)/viewportSize.x,dy.y);
  float lift=5.*sin(driftPhase);
  vec4 mist=textureLod(pigments,tex-up*(19.+lift),3.)*.26
           +textureLod(pigments,tex-up*(42.+lift),3.5)*.24
           +textureLod(pigments,tex-up*(73.+lift),4.)*.21
           +textureLod(pigments,tex-up*(111.+lift),4.5)*.18
           +textureLod(pigments,tex-up*(156.+lift),5.)*.11;
  float width=exp(-q.x*q.x/10500.);
  float height=1.-smoothstep(247.,439.,-q.y);
  vec3 rays=mix(mist.rgb,tint*mist.a,.72)*width*height;
  radiance+=rays*(1.-.96*plate.a)*(landscape?.34:.82);
  vec2 cursor=vec2(tipLight.x,viewportSize.y-tipLight.y)/viewportSize;
  // Fade the sparkles and the light source over empty sky.
  float contact=smoothstep(.04,.61,textureLod(pigments,cursor,5.).a+
    .64*textureLod(pigments,cursor-dy*52.,5.).a);
  vec3 sparkles=vec3(0.);
  vec2 drift=(q+vec2(0.,63.))*vec2(1.42,1.);
  if(dot(drift,drift)<28900. && contact>.001) {
    float motes=glints(screen,LIGHT_WAVE.w*.72,32.);
    float field=1.-smoothstep(28.,170.,length(drift));
    sparkles=mix(tint,vec3(1.),.51)*motes*field*contact*(1.-.78*plate.a)*1.35;
  }
  radiance+=sparkles;
  float fall=exp(-d*d/7490.);
  float burn=exp(-d*.035);
  vec3 halo=mix(tint,dawn,.42);
  radiance+=halo*(.13*fall+.39*burn)*contact;
  float ridge=ring*ring*ring*ring;
  radiance+=mix(tint,dawn,ridge)*ring*(.08+.73*paint.a);
  // A pearly centre without long diffraction spikes.
  vec2 a=abs(q);
  float streak=exp(-a.y*1.54-a.x*.048)+exp(-a.x*1.6-a.y*.074);
  float core=exp(-d*.206)*1.65+.64*streak;
  vec3 hot=vec3(1.,.91,.67)*(.38*exp(-d*.078)+core)*contact;
  vec3 lum=1.-(1.-rgb)*exp(-radiance*power);
  // On white, darken the air locally so the white-hot glints survive.
  float veil=clamp((fall*.21*contact+.27*haze.a+.32*ring)*power,0.,1.);
  vec3 dayTint=mix(rgb,vec3(.09,.19,.33),veil*(1.-.76*plate.a));
  dayTint+=power*(.54*sparkles+.18*spill+.31*halo*burn*contact);
  dayTint-=power*(1.-plate.a)*(vec3(mist.a*width*height)-rays)*.38;
  return clamp(mix(dayTint,lum,dark)+power*hot,0.,1.);
}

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
  float hover=tip.z*spot((p*scale-tip.xy/960.)*3.9);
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
