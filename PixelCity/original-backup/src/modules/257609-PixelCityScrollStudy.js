/**
 * 首屏城市滚动崩解模型配置
 *
 * 导出 pixelCityScrollStudy。在 689767 基础模型上扩展 model / finish / particles 着色器代码，加入随滚动触发的建筑像素崩解（crumble）、棱镜显色与粒子火花。
 *
 * 模块 ID：257609
 * 来源 chunk：06v4ddj64zr5n.js
 * 以下为原站模块工厂函数的格式化版本，变量名为打包压缩名，GLSL 与运行逻辑未改动。
 */
export default (e) => {
  "use strict";
  var t = e.i(689767);
  let a = {
    ...t.default,
    model: `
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
`,
    particles: `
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
  `,
  };
  e.s(["pixelCityScrollStudy", 0, a]);
};
