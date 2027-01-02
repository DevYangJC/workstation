/**
 * WebGL 着色器编译与链接工具
 * createShaderProgram 编译顶点/片元着色器并链接着色器程序（失败时释放资源并返回 null）；bottomFadeGLSL 为底部渐隐片段。
 */

({});
let bottomFadeGLSL = `
float bottomFade(float fromBottom) {
  return smoothstep(.003, .139, fromBottom);
}
`;
export const createShaderProgram = function (gl, vertexSource, fragmentSource) {
  let program = gl.createProgram();
  if (!program) {
    return null;
  }
  for (let [shaderType, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ]) {
    let shader = gl.createShader(shaderType);
    if (!shader) {
      gl.deleteProgram(program);
      return null;
    }
    if (
      (gl.shaderSource(shader, source),
      gl.compileShader(shader),
      !gl.getShaderParameter(shader, gl.COMPILE_STATUS))
    ) {
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      return null;
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  return (gl.linkProgram(program), gl.getProgramParameter(program, gl.LINK_STATUS))
    ? program
    : (gl.deleteProgram(program), null);
};
export { bottomFadeGLSL };
