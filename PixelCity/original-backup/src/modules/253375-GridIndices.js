/**
 * 网格三角形索引生成
 *
 * 导出 gridIndices，生成规则网格三角形绘制所需的顶点索引数组。
 *
 * 模块 ID：253375
 * 来源 chunk：06v4ddj64zr5n.js
 * 以下为原站模块工厂函数的格式化版本，变量名为打包压缩名，GLSL 与运行逻辑未改动。
 */
export default (e) => {
  "use strict";
  e.s([
    "gridIndices",
    0,
    function (e, t) {
      if (
        !Number.isInteger(e) ||
        !Number.isInteger(t) ||
        e <= 0 ||
        t <= 0 ||
        (e + 1) * (t + 1) >= 65536
      )
        throw RangeError("Invalid hero mesh resolution");
      let a = new Uint16Array(e * t * 6),
        r = 0;
      for (let o = 0; o < t; o++)
        for (let t = 0; t < e; t++) {
          let i = o * (e + 1) + t,
            l = i + e + 1;
          ((a[r++] = i),
            (a[r++] = l),
            (a[r++] = i + 1),
            (a[r++] = l),
            (a[r++] = l + 1),
            (a[r++] = i + 1));
        }
      return a;
    },
  ]);
};
