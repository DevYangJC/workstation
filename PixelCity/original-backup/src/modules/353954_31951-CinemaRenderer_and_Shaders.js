/**
 * 通用体素渲染管线（353954）+ 首屏主着色器（31951）
 *
 * Turbopack 合并工厂。模块 353954 导出 createCinemaRenderer 和 portraitBlend，实现 Instanced 网格与点精灵绘制、MRT 双渲染目标（颜色与颜料层）、多级 Bloom 模糊与显影合成；模块 31951 导出 vertexShader(opts)、fragmentShader(opts) 和公共 GLSL 片段 cinemaCoordinates，定义体素法线光照、金属/玻璃/漆面材质、色彩映射与光波效果。
 * Turbopack 合并工厂说明：模块 353954 与 31951 共用此工厂函数，内部通过 ctx.s(list, id) 分别导出。
 *
 * 模块 ID：353954, 31951
 * 来源 chunk：06v4ddj64zr5n.js
 * 以下为原站模块工厂函数的格式化版本，变量名为打包压缩名，GLSL 与运行逻辑未改动。
 */
export default (e) => {
  "use strict";
  var t = e.i(61241),
    a = e.i(253375),
    r = e.i(844442),
    o = e.i(419406);
  let i = `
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
`;
  function l(e) {
    return `#version 300 es
${i}
${e.shared ?? ""}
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
`;
  }
  function s(e) {
    return `#version 300 es
${i}
${e.shared ?? ""}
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
  ${e.finish ?? ""}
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
`;
  }
  function n(e, t) {
    let a = Math.max(0, Math.min(1, t ?? (1.29 - e) / 0.66));
    return a * a * (3 - 2 * a);
  }
  (e.s(["cinemaCoordinates", 0, i, "fragmentShader", 0, s, "vertexShader", 0, l], 31951),
    e.s(
      [
        "createCinemaRenderer",
        0,
        function (e, o) {
          let i = [];
          function f(e, t) {
            if (!e) throw Error("Unable to create WebGL resource");
            return (i.push(() => t(e)), e);
          }
          let c = () => {
              for (let t of (e.bindFramebuffer(e.FRAMEBUFFER, null),
              e.bindVertexArray(null),
              e.useProgram(null),
              i.splice(0)))
                t();
            },
            h = (a, r) => f((0, t.createShaderProgram)(e, a, r), (t) => e.deleteProgram(t)),
            p = () => f(e.createRenderbuffer(), (t) => e.deleteRenderbuffer(t)),
            d = () => f(e.createFramebuffer(), (t) => e.deleteFramebuffer(t)),
            v = (t, a) => e.getUniformLocation(t, a),
            u = () => e.checkFramebufferStatus(e.FRAMEBUFFER) === e.FRAMEBUFFER_COMPLETE,
            m = (t) => {
              (e.bindFramebuffer(e.FRAMEBUFFER, t?.framebuffer ?? null),
                e.viewport(
                  0,
                  0,
                  t?.width ?? e.drawingBufferWidth,
                  t?.height ?? e.drawingBufferHeight,
                ));
            };
          try {
            let t,
              i,
              R = h(l(o), s(o)),
              T = h(r.plateVertex, r.diffusionFragment),
              w = h(r.plateVertex, r.printFragment),
              k = f(e.createVertexArray(), (t) => e.deleteVertexArray(t)),
              F = d(),
              A = p(),
              P = p(),
              _ = Math.min(4, e.getParameter(e.MAX_SAMPLES)),
              z = _ >= 2,
              U = f(e.createTexture(), (t) => e.deleteTexture(t)),
              B = z ? p() : null,
              L = [e.COLOR_ATTACHMENT0],
              N = [e.COLOR_ATTACHMENT0, e.COLOR_ATTACHMENT1],
              D = [e.NONE, e.COLOR_ATTACHMENT1],
              M = !1,
              S = Array.from({ length: 6 }, () => {
                let t = f(e.createTexture(), (t) => e.deleteTexture(t));
                return (
                  e.bindTexture(e.TEXTURE_2D, t),
                  e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MIN_FILTER, e.LINEAR),
                  e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MAG_FILTER, e.LINEAR),
                  e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_S, e.CLAMP_TO_EDGE),
                  e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_T, e.CLAMP_TO_EDGE),
                  { texture: t, framebuffer: d(), width: 0, height: 0 }
                );
              }),
              I = new Map();
            e.bindVertexArray(k);
            let C = o.surfaces.map((t, r) => {
              let o = `${t.u}:${t.v}`,
                i = I.get(o);
              return (
                i ||
                  ((i = f(e.createBuffer(), (t) => e.deleteBuffer(t))),
                  e.bindBuffer(e.ELEMENT_ARRAY_BUFFER, i),
                  e.bufferData(e.ELEMENT_ARRAY_BUFFER, (0, a.gridIndices)(t.u, t.v), e.STATIC_DRAW),
                  I.set(o, i)),
                { ...t, index: r, indices: i }
              );
            });
            (e.bindVertexArray(null), e.bindTexture(e.TEXTURE_2D, null), e.useProgram(R));
            let [O, X, q, V, G, H] = o.banks;
            (e.uniform3f(v(R, "cool"), O, X, q),
              e.uniform3f(v(R, "warm"), V, G, H),
              e.useProgram(w));
            let W = v(w, "lamps");
            e.uniform1f(v(w, "bloom"), o.bloom);
            let $ = [0, 2, 4, 5];
            for (let [t, a] of (e.uniform1i(v(w, "pigments"), $.length),
            ["film", "tight", "soft", "wide"].entries()))
              e.uniform1i(v(w, a), t);
            let j = v(R, "part"),
              Y = v(R, "eye"),
              K = v(R, "dark"),
              Q = v(R, "pulse"),
              J = v(R, "entrance"),
              Z = v(R, "divisions"),
              ee = v(R, "aspect"),
              et = v(R, "portrait"),
              ea = v(R, "swapY"),
              er = v(R, "pixelRatio"),
              eo = v(T, "extract"),
              ei = v(w, "css"),
              el = v(w, "areas[0]"),
              es = v(R, "areas[0]"),
              en = v(R, "css"),
              ef = v(R, "drawingSize"),
              ec = v(R, "focus"),
              eh = v(w, "eye"),
              ep = v(w, "dark"),
              ed = v(w, "focus"),
              ev = v(w, "prism"),
              eu = v(R, "prism"),
              em = new Float32Array(12);
            function x() {
              (e.bindFramebuffer(e.FRAMEBUFFER, S[0].framebuffer),
                e.framebufferTexture2D(e.FRAMEBUFFER, e.COLOR_ATTACHMENT1, e.TEXTURE_2D, null, 0),
                B &&
                  (e.bindFramebuffer(e.FRAMEBUFFER, F),
                  e.framebufferRenderbuffer(
                    e.FRAMEBUFFER,
                    e.COLOR_ATTACHMENT1,
                    e.RENDERBUFFER,
                    null,
                  )));
            }
            function y(a, r) {
              for (let [o, i] of (t && x(), (t = void 0), S.entries()))
                if (
                  ((i.width = Math.max(1, a >> o)),
                  (i.height = Math.max(1, r >> o)),
                  e.bindTexture(e.TEXTURE_2D, i.texture),
                  e.texImage2D(
                    e.TEXTURE_2D,
                    0,
                    e.RGBA8,
                    i.width,
                    i.height,
                    0,
                    e.RGBA,
                    e.UNSIGNED_BYTE,
                    null,
                  ),
                  e.bindFramebuffer(e.FRAMEBUFFER, i.framebuffer),
                  e.framebufferTexture2D(
                    e.FRAMEBUFFER,
                    e.COLOR_ATTACHMENT0,
                    e.TEXTURE_2D,
                    i.texture,
                    0,
                  ),
                  !u())
                )
                  return !1;
              (e.bindTexture(e.TEXTURE_2D, null),
                e.bindFramebuffer(e.FRAMEBUFFER, z ? F : S[0].framebuffer),
                z &&
                  (e.bindRenderbuffer(e.RENDERBUFFER, A),
                  e.renderbufferStorageMultisample(e.RENDERBUFFER, _, e.RGBA8, a, r),
                  e.framebufferRenderbuffer(e.FRAMEBUFFER, e.COLOR_ATTACHMENT0, e.RENDERBUFFER, A)),
                e.bindRenderbuffer(e.RENDERBUFFER, P),
                e.renderbufferStorageMultisample(
                  e.RENDERBUFFER,
                  z ? _ : 0,
                  e.DEPTH_COMPONENT24,
                  a,
                  r,
                ),
                e.framebufferRenderbuffer(e.FRAMEBUFFER, e.DEPTH_ATTACHMENT, e.RENDERBUFFER, P));
              let o = u();
              return (
                e.bindRenderbuffer(e.RENDERBUFFER, null),
                e.bindFramebuffer(e.FRAMEBUFFER, null),
                o
              );
            }
            function b(a) {
              let { width: r, height: o } = S[0];
              (a &&
                void 0 === t &&
                (e.bindTexture(e.TEXTURE_2D, U),
                e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MIN_FILTER, e.LINEAR_MIPMAP_LINEAR),
                e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MAG_FILTER, e.LINEAR),
                e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MAX_LEVEL, 5),
                e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_S, e.CLAMP_TO_EDGE),
                e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_T, e.CLAMP_TO_EDGE),
                e.texImage2D(e.TEXTURE_2D, 0, e.RGBA8, r, o, 0, e.RGBA, e.UNSIGNED_BYTE, null),
                e.bindTexture(e.TEXTURE_2D, null),
                e.bindFramebuffer(e.FRAMEBUFFER, S[0].framebuffer),
                e.framebufferTexture2D(e.FRAMEBUFFER, e.COLOR_ATTACHMENT1, e.TEXTURE_2D, U, 0),
                (t = u()) &&
                  B &&
                  (e.bindFramebuffer(e.FRAMEBUFFER, F),
                  e.bindRenderbuffer(e.RENDERBUFFER, B),
                  e.renderbufferStorageMultisample(e.RENDERBUFFER, _, e.RGBA8, r, o),
                  e.framebufferRenderbuffer(e.FRAMEBUFFER, e.COLOR_ATTACHMENT1, e.RENDERBUFFER, B),
                  e.bindRenderbuffer(e.RENDERBUFFER, null),
                  (t = u())),
                t || x()),
                e.bindFramebuffer(e.FRAMEBUFFER, z ? F : S[0].framebuffer),
                e.viewport(0, 0, r, o),
                (M = a && !0 === t) && e.drawBuffers(N),
                e.depthMask(!0),
                e.clearColor(0, 0, 0, 0),
                e.clear(e.COLOR_BUFFER_BIT | e.DEPTH_BUFFER_BIT),
                e.enable(e.DEPTH_TEST),
                e.depthFunc(e.LEQUAL),
                e.disable(e.CULL_FACE),
                e.disable(e.BLEND),
                e.blendFunc(e.ONE, e.ONE_MINUS_SRC_ALPHA));
            }
            function g() {
              let { width: t, height: a } = S[0];
              (M && e.drawBuffers(L),
                e.depthMask(!0),
                e.disable(e.BLEND),
                e.disable(e.DEPTH_TEST),
                z &&
                  (e.bindFramebuffer(e.DRAW_FRAMEBUFFER, S[0].framebuffer),
                  M &&
                    (e.readBuffer(e.COLOR_ATTACHMENT1),
                    e.drawBuffers(D),
                    e.blitFramebuffer(0, 0, t, a, 0, 0, t, a, e.COLOR_BUFFER_BIT, e.NEAREST),
                    e.drawBuffers(L),
                    e.readBuffer(e.COLOR_ATTACHMENT0)),
                  e.blitFramebuffer(0, 0, t, a, 0, 0, t, a, e.COLOR_BUFFER_BIT, e.NEAREST)),
                e.useProgram(T),
                e.activeTexture(e.TEXTURE0),
                M && (e.bindTexture(e.TEXTURE_2D, U), e.generateMipmap(e.TEXTURE_2D)));
              for (let t = 1; t < S.length; t++)
                (m(S[t]),
                  e.bindTexture(e.TEXTURE_2D, S[t - 1].texture),
                  e.uniform1i(eo, Number(1 === t)),
                  e.drawArrays(e.TRIANGLES, 0, 3));
            }
            function E() {
              (m(null),
                e.activeTexture(e.TEXTURE0 + $.length),
                e.bindTexture(e.TEXTURE_2D, M ? U : S[0].texture));
              for (let t = 0; t < $.length; t++)
                (e.activeTexture(e.TEXTURE0 + t), e.bindTexture(e.TEXTURE_2D, S[$[t]].texture));
              e.activeTexture(e.TEXTURE0);
            }
            return {
              photograph(t, a, r) {
                let o = e.drawingBufferWidth,
                  l = e.drawingBufferHeight;
                return (
                  ((S[0].width === o && S[0].height === l) || !!y(o, l)) &&
                  ((i = void 0),
                  b(r[2] > 0),
                  t(),
                  e.bindVertexArray(k),
                  g(),
                  E(),
                  a(M ? r : em),
                  e.bindVertexArray(null),
                  !0)
                );
              },
              resize(t, a, r, l, s) {
                ((i = void 0), e.useProgram(w), e.uniform2f(ei, r, l), e.uniform4fv(el, s));
                let f = r / l,
                  c = o.frame?.(r, l, s),
                  h = n(f, c?.portrait),
                  { wide: p, tall: d } = o.keyLights;
                return (
                  e.uniform4fv(
                    W,
                    p.map((e, t) => {
                      let a = e + h * (d[t] - e);
                      return c?.swapY && t % 2 ? 1 - a : a;
                    }),
                  ),
                  e.useProgram(R),
                  e.uniform2f(en, r, l),
                  e.uniform2f(ef, t, a),
                  e.uniform4fv(es, s),
                  e.uniform1f(ee, f),
                  e.uniform1f(et, h),
                  e.uniform1i(ea, Number(c?.swapY ?? !1)),
                  e.uniform1f(er, (a / l) * Math.min(1, l / 670)),
                  (S[0].width === t && S[0].height === a) || y(t, a)
                );
              },
              draw(t, a, r, l, s, n = 0, f = 1, c = em) {
                let h =
                  !i ||
                  c[2] > 0 ||
                  M ||
                  f !== i.progress ||
                  l !== i.dark ||
                  Math.abs(t - i.x) > 6e-4 ||
                  Math.abs(a - i.y) > 6e-4 ||
                  Math.abs(n - i.pulse) > 0.002;
                if (!(!h && !s && i && 6e-4 > Math.abs(i.focus - r))) {
                  if ((e.bindVertexArray(k), h)) {
                    for (let r of (b(c[2] > 0),
                    e.useProgram(R),
                    e.uniform4fv(eu, M ? c : em),
                    e.uniform2f(Y, t, a),
                    e.uniform1f(K, Number(l)),
                    e.uniform1f(Q, n),
                    e.uniform1f(J, f),
                    C))
                      (r.translucent && (e.enable(e.BLEND), e.depthMask(!1)),
                        e.bindBuffer(e.ELEMENT_ARRAY_BUFFER, r.indices),
                        e.uniform1i(j, r.index),
                        e.uniform2i(Z, r.u, r.v),
                        e.drawElementsInstanced(
                          e.TRIANGLES,
                          r.u * r.v * 6,
                          e.UNSIGNED_SHORT,
                          0,
                          r.count,
                        ));
                    (e.enable(e.BLEND),
                      e.depthMask(!1),
                      e.uniform1i(j, -1),
                      e.drawArrays(e.POINTS, 0, o.sparks),
                      g(),
                      (i = { x: t, y: a, focus: r, dark: l, pulse: n, progress: f }));
                  }
                  (i && (i.focus = r),
                    E(),
                    e.useProgram(w),
                    e.uniform2f(eh, t, a),
                    e.uniform1f(ep, Number(l)),
                    e.uniform1f(ed, r),
                    e.uniform4fv(ev, M ? c : em),
                    e.drawArrays(e.TRIANGLES, 0, 3),
                    e.useProgram(R),
                    e.uniform1f(ec, r),
                    e.uniform1i(j, -2),
                    e.enable(e.BLEND),
                    e.blendFunc(e.ONE, e.ONE_MINUS_SRC_ALPHA),
                    e.drawArrays(e.POINTS, 0, 2),
                    e.disable(e.BLEND),
                    e.bindVertexArray(null));
                }
              },
              dispose: c,
            };
          } catch (e) {
            return (c(), null);
          }
        },
        "portraitBlend",
        0,
        n,
      ],
      353954,
    ));
};
