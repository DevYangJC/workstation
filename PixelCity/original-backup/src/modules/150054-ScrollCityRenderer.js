/**
 * 首屏像素城市渲染器
 *
 * 导出 createScrollCityRenderer(gl)。包装 createCinemaRenderer 与 pixelCityScrollStudy，通过离屏 FBO 与 blitFramebuffer 将首屏城市按滚动位置裁切输出。
 *
 * 模块 ID：150054
 * 来源 chunk：06v4ddj64zr5n.js
 * 以下为原站模块工厂函数的格式化版本，变量名为打包压缩名，GLSL 与运行逻辑未改动。
 */
export default (e) => {
  "use strict";
  var t = e.i(353954),
    a = e.i(257609);
  e.s([
    "createScrollCityRenderer",
    0,
    function (e) {
      let r = (0, t.createCinemaRenderer)(e, a.pixelCityScrollStudy);
      if (!r) return null;
      let o = e.createFramebuffer(),
        i = e.createTexture();
      if (!o || !i) return (e.deleteFramebuffer(o), e.deleteTexture(i), r.dispose(), null);
      let l = 0,
        s = 0,
        n = null;
      return {
        photograph: r.photograph,
        draw(t, a, f, c, h, p, d, v, u, m, x, y, b) {
          if (Math.abs(y) >= 1) return !0;
          let g = e.drawingBufferWidth,
            E = e.drawingBufferHeight;
          if (n !== h || Math.abs(h[17] - y) > 1e-4) {
            if (((h[17] = y), !r.resize(g, E, t, c, h))) return !1;
            n = h;
          }
          r.draw(p, d, v, u, !0, m, x, b);
          let R = Math.round(E * (1 - (f + c) / a)),
            T = Math.round(E * (1 - f / a));
          if (0 === R && T === E) return !0;
          if ((e.bindTexture(e.TEXTURE_2D, i), l !== g || s !== E)) {
            (e.texImage2D(e.TEXTURE_2D, 0, e.RGBA8, g, E, 0, e.RGBA, e.UNSIGNED_BYTE, null),
              e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MIN_FILTER, e.LINEAR),
              e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MAG_FILTER, e.LINEAR),
              e.bindFramebuffer(e.FRAMEBUFFER, o),
              e.framebufferTexture2D(e.FRAMEBUFFER, e.COLOR_ATTACHMENT0, e.TEXTURE_2D, i, 0));
            let t = e.checkFramebufferStatus(e.FRAMEBUFFER) === e.FRAMEBUFFER_COMPLETE;
            if ((e.bindFramebuffer(e.FRAMEBUFFER, null), !t)) return !1;
            ((l = g), (s = E));
          }
          return (
            e.copyTexSubImage2D(e.TEXTURE_2D, 0, 0, 0, 0, 0, g, E),
            e.bindTexture(e.TEXTURE_2D, null),
            e.bindFramebuffer(e.FRAMEBUFFER, null),
            e.clearColor(0, 0, 0, 0),
            e.clear(e.COLOR_BUFFER_BIT),
            e.bindFramebuffer(e.READ_FRAMEBUFFER, o),
            e.blitFramebuffer(0, 0, g, E, 0, R, g, T, e.COLOR_BUFFER_BIT, e.LINEAR),
            e.bindFramebuffer(e.READ_FRAMEBUFFER, null),
            !0
          );
        },
        dispose() {
          (e.deleteTexture(i), e.deleteFramebuffer(o), r.dispose());
        },
      };
    },
  ]);
};
