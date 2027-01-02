/**
 * 网格三角形索引生成
 * 根据列数 cols、行数 rows 生成 16 位无符号顶点索引数组（每格两个三角形、共 6 个索引）。
 */
export const gridIndices = function (cols, rows) {
  if (
    !Number.isInteger(cols) ||
    !Number.isInteger(rows) ||
    cols <= 0 ||
    rows <= 0 ||
    (cols + 1) * (rows + 1) >= 65536
  ) {
    throw RangeError("Invalid hero mesh resolution");
  }
  let indices = new Uint16Array(cols * rows * 6),
    offset = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      let topLeft = row * (cols + 1) + col,
        bottomLeft = topLeft + cols + 1;
      indices[offset++] = topLeft;
      indices[offset++] = bottomLeft;
      indices[offset++] = topLeft + 1;
      indices[offset++] = bottomLeft;
      indices[offset++] = bottomLeft + 1;
      indices[offset++] = topLeft + 1;
    }
  }
  return indices;
};
