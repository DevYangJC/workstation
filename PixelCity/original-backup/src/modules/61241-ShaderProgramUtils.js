/**
 * WebGL 着色器编译工具
 *
 * 导出 createShaderProgram（编译并链接着色器程序）以及底部渐隐 bottomFade 的 GLSL 片段。
 *
 * 模块 ID：61241
 * 来源 chunk：06v4ddj64zr5n.js
 * 以下为原站模块工厂函数的格式化版本，变量名为打包压缩名，GLSL 与运行逻辑未改动。
 */
export default (e) => {
  "use strict";
  e.i(510144);
  let t = `
float bottomFade(float fromBottom) {
  return smoothstep(.003, .139, fromBottom);
}
`;
  e.s([
    "bottomFadeGLSL",
    0,
    t,
    "createShaderProgram",
    0,
    function (e, t, a) {
      let r = e.createProgram();
      if (!r) return null;
      for (let [o, i] of [
        [e.VERTEX_SHADER, t],
        [e.FRAGMENT_SHADER, a],
      ]) {
        let t = e.createShader(o);
        if (!t) return (e.deleteProgram(r), null);
        if ((e.shaderSource(t, i), e.compileShader(t), !e.getShaderParameter(t, e.COMPILE_STATUS)))
          return (e.deleteShader(t), e.deleteProgram(r), null);
        (e.attachShader(r, t), e.deleteShader(t));
      }
      return (e.linkProgram(r), e.getProgramParameter(r, e.LINK_STATUS))
        ? r
        : (e.deleteProgram(r), null);
    },
  ]);
};
