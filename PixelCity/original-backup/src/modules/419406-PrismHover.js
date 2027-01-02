/**
 * 棱镜鼠标交互与彩虹光谱
 *
 * 导出 PrismHover 类（维护指针位置、拖尾、速度和点击冲击波参数，向 GLSL 输出 prism 探针数组）以及 prismGLSL / pigmentVertex / pigmentFragment，实现鼠标划过时的彩虹色散染色与点击时的光谱冲击波。
 *
 * 模块 ID：419406
 * 来源 chunk：3tg431o42ehr8.js
 * 以下为原站模块工厂函数的格式化版本，变量名为打包压缩名，GLSL 与运行逻辑未改动。
 */
export default (t) => {
  "use strict";
  class e {
    x = 0;
    y = 0;
    targetX = 0;
    targetY = 0;
    midX = 0;
    midY = 0;
    tailX = 0;
    tailY = 0;
    originX = 0;
    originY = 0;
    age = -1;
    clock = 0;
    active = !1;
    strength = 0;
    light = new Float32Array(12);
    move(t, e) {
      (this.active ||
        ((this.x = this.midX = this.tailX = t),
        (this.y = this.midY = this.tailY = e),
        (this.age = -1)),
        (this.targetX = t),
        (this.targetY = e),
        (this.active = !0));
    }
    ignite(t, e) {
      (this.move(t, e), (this.originX = t), (this.originY = e), (this.age = 0));
    }
    leave() {
      this.active = !1;
    }
    reset() {
      (this.leave(), (this.strength = 0), (this.age = -1));
    }
    step(t) {
      if (!this.active && !this.strength) return;
      ((this.clock += t), this.age >= 0 && ((this.age += t), this.age > 1.55 && (this.age = -1)));
      let e = 1 - Math.exp(-(32 * t)),
        i = 1 - Math.exp(-(7 * t)),
        a = 1 - Math.exp(-(3.3 * t));
      ((this.x += (this.targetX - this.x) * e),
        (this.y += (this.targetY - this.y) * e),
        (this.midX += (this.x - this.midX) * i),
        (this.midY += (this.y - this.midY) * i),
        (this.tailX += (this.midX - this.tailX) * a),
        (this.tailY += (this.midY - this.tailY) * a),
        (this.strength +=
          (Number(this.active) - this.strength) * (1 - Math.exp(-t * (this.active ? 12 : 5.8)))),
        !this.active && this.strength < 0.002 && this.reset());
    }
    sample(t = 0) {
      let e = this.light;
      return (
        (e[0] = this.x),
        (e[1] = this.y - t),
        (e[2] = this.strength),
        (e[3] = 145),
        (e[4] = this.midX),
        (e[5] = this.midY - t),
        (e[6] = this.tailX),
        (e[7] = this.tailY - t),
        (e[8] = this.originX),
        (e[9] = this.originY - t),
        (e[10] = this.age),
        (e[11] = this.clock),
        e
      );
    }
  }
  let i = `
uniform vec4 prism[3]; // point/strength/reach, stroke, click/age/time
#define tipLight prism[0]
#define wakeLight prism[1]
#define LIGHT_WAVE prism[2]
float front(float d) {
  if(LIGHT_WAVE.z<0.)return 0.;
  float x=(d-460.*LIGHT_WAVE.z)/48.;
  return exp(-x*x)*(1.-smoothstep(.78,1.55,LIGHT_WAVE.z));
}
`,
    a = `
${i}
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
`,
    s = `
${i}
flat in vec3 pigment;
in float reveal;
layout(location=1) out vec4 paintLayer;
vec4 blockPaint(float opacity) {
  return vec4(pigment,1.)*(opacity*reveal);
}
`,
    o = `
${i}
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
`;
  t.s(["PrismHover", 0, e, "pigmentFragment", 0, s, "pigmentVertex", 0, a, "prismGLSL", 0, o]);
};
