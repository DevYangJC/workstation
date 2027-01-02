/**
 * 银版照片显影与文字留白遮罩着色器
 *
 * 导出 plateVertex、diffusionFragment、printFragment、silverPrint、subjectMask 五段 GLSL。实现银盐照片显影质感（白天纸白底配银灰石墨色调、夜晚深蓝黑底配银白霓虹），以及根据文字与卡片矩形计算的留白遮罩（建筑在文字区域自动淡出）。
 *
 * 模块 ID：844442
 * 来源 chunk：06v4ddj64zr5n.js
 * 以下为原站模块工厂函数的格式化版本，变量名为打包压缩名，GLSL 与运行逻辑未改动。
 */
export default (e) => {
  "use strict";
  var t = e.i(61241),
    a = e.i(419406);
  let r = `#version 300 es
precision highp float;
out vec2 tex;
void main(){
  tex=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(tex*2.-1.,0.,1.);
}
`,
    o = `#version 300 es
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
`,
    i = `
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

`,
    l = `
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
`,
    s = `#version 300 es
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
`;
  e.s([
    "diffusionFragment",
    0,
    o,
    "plateVertex",
    0,
    r,
    "printFragment",
    0,
    s,
    "silverPrint",
    0,
    l,
    "subjectMask",
    0,
    i,
  ]);
};
