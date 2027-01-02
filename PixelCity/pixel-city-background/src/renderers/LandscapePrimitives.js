/**
 * 体素建模基类与枚举常量
 *
 * - Landscape 类：向实例缓冲（每实例 18 个 float：位置/尺寸/墨色/拉伸/平面/运动参数/枢轴/材质）写入体素方块、
 *   直线、太阳、云朵、飞鸟、松树、山脊、湖面、倒影、瀑布等基础图元。
 * - Material（材质）、Motion（运动类型）、Rig（动画绑定分组）枚举与随机数工具 randomStream / snap / bell / clamp。
 */ function randomStream(seed) {
  let state = seed;
  return () => (state = (Math.imul(state, 1664525) + 0x3c6ef35f) >>> 0) / 0x100000000;
}
let snap = (value, step = 4) => Math.round(value / step) * step,
  bell = (x) => Math.exp(-x * x),
  clamp = (value) => Math.min(1, Math.max(0, value)),
  TAU = 2 * Math.PI,
  Motion = {
    still: 0,
    wind: 1,
    water: 2,
    train: 3,
    cable: 4,
    wing: 5,
    fall: 6,
    float: 7,
    rotor: 8,
    beacon: 9,
    spindrift: 10,
    whale: 11,
    glint: 12,
    foam: 13,
    suspension: 14,
    district: 15,
  },
  Rig = {
    none: 0,
    summit: 1,
    whale: 2,
    building: 3,
    bridge: 4,
    island: 5,
    coast: 6,
    lighthouse: 7,
    cloud: 8,
    grove: 9,
    cable: 10,
    foothill: 11,
    balloon: 12,
  },
  Material = {
    block: 0,
    stone: 1,
    snow: 2,
    skin: 3,
    metal: 4,
    foliage: 5,
    glass: 6,
    lamp: 7,
    water: 8,
  };
const ART_HEIGHT = 960;
const INSTANCE_FLOATS = 18;
const Landscape = class {
  width;
  stacked;
  instances;
  used;
  random;
  unit;
  compact;
  plane;
  motion;
  pivot;
  z;
  material;
  constructor(width, seed, stacked, initialCapacity = 16384) {
    this.width = width;
    this.stacked = stacked;
    this.used = 0;
    this.plane = 0;
    this.motion = [0, 0, 0, 0];
    this.pivot = [0, 0, 0, 0];
    this.z = 0;
    this.material = Material.block;
    this.instances = new Float32Array(18 * Math.max(1, initialCapacity));
    this.random = randomStream(seed);
    this.compact = width < 1240;
    this.unit = Math.min(1.2, width / 1480);
  }
  get data() {
    return this.instances.subarray(0, this.used);
  }
  moving(kind, phase = 0, speed = 0, amplitude = 0) {
    this.motion = [kind, phase, speed, amplitude];
  }
  still() {
    this.moving(Motion.still);
  }
  rig(rigKind = Rig.none, pivotX = 0, pivotY = 0, scale = 1) {
    this.pivot = [rigKind, pivotX, pivotY, scale];
  }
  box(
    x,
    y,
    width,
    height,
    ink,
    extrusion = 0,
    opacity = 1,
    z = this.z,
    material = this.material,
  ) {
    if (height <= 0 || width <= 0 || opacity <= 0) {
      return;
    }
    let offset = this.used;
    if (offset === this.instances.length) {
      let grown = new Float32Array(2 * offset);
      grown.set(this.instances);
      this.instances = grown;
    }
    let instances = this.instances;
    instances[offset] = x;
    instances[offset + 1] = y;
    instances[offset + 2] = width;
    instances[offset + 3] = height;
    instances[offset + 4] = ink;
    instances[offset + 5] = this.plane;
    instances[offset + 6] = extrusion;
    instances[offset + 7] = opacity;
    instances[offset + 8] = this.motion[0];
    instances[offset + 9] = this.motion[1];
    instances[offset + 10] = this.motion[2];
    instances[offset + 11] = this.motion[3];
    instances[offset + 12] = this.pivot[0];
    instances[offset + 13] = this.pivot[1];
    instances[offset + 14] = this.pivot[2];
    instances[offset + 15] = this.pivot[3];
    instances[offset + 16] = z;
    instances[offset + 17] = material;
    this.used += 18;
  }
  line(x1, y1, x2, y2, step, ink, extrusion = 0) {
    let segments = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) / step),
    );
    for (let i = 0; i <= segments; i++) {
      this.box(
        x1 + ((x2 - x1) * i) / segments,
        y1 + ((y2 - y1) * i) / segments,
        step + 0.25,
        step + 0.25,
        ink,
        extrusion,
      );
    }
  }
  sun(x, y, radius, ink = 0.16) {
    this.plane = 0.035;
    let unit = radius / 18;
    for (let row = -18; row <= 18; row++) {
      let halfWidth = unit * Math.round(Math.sqrt(342.25 - row * row));
      for (let col = -halfWidth; col < halfWidth - 0.1 * unit; col += unit) {
        this.box(x + col, y + unit * row, unit + 0.44, unit + 0.5, ink * (0.93 - 0.009 * row));
      }
    }
  }
  cloud(x, y, scale, ink, phase) {
    let rand = this.random,
      cellSize = 10 * scale;
    this.rig(Rig.cloud, x, y, scale);
    this.moving(Motion.wind, phase, 29 * scale, 6 * scale);
    for (let col = -20; col <= 20; col++) {
      let profileHeight = Math.floor(
        Math.max(
          3.8 * bell((col + 11) / 6),
          8.4 * bell((col + 3) / 5.3),
          5.7 * bell((col - 3) / 5),
          3.1 * bell((col - 12) / 6),
        ) +
          0.93 * rand(),
      );
      if (profileHeight < 1) {
        continue;
      }
      let halfDepth = Math.min(4, Math.ceil(0.64 * profileHeight));
      for (let layer = -halfDepth; layer <= halfDepth; layer++) {
        let layerNorm = layer / (halfDepth + 0.45),
          rows = Math.max(
            1,
            Math.round(
              profileHeight * Math.sqrt(1 - layerNorm * layerNorm) +
                0.51 * Math.sin(5 * layer + col),
            ),
          ),
          skirt = Math.floor(0.9 + 0.49 * Math.sin((col + layer) * 0.65) + 0.49 * layerNorm),
          shade = ink * (0.86 + 0.12 * Math.cos(2.8 * col + layer) + 0.17 * layerNorm),
          px = x + col * cellSize,
          zOffset = layer * cellSize;
        this.box(
          px,
          y - rows * cellSize,
          cellSize + 0.44,
          (rows + skirt) * cellSize,
          shade,
          cellSize + 0.41,
          1,
          zOffset,
        );
        if (rows > 1) {
          this.box(
            px,
            y - rows * cellSize,
            cellSize + 0.51,
            0.94 * cellSize,
            0.72 * shade,
            cellSize + 0.48,
            1,
            zOffset + 0.24,
          );
        }
      }
    }
    for (let k = 0; k < 12; k++) {
      let wx = x + (rand() - 0.5) * 47 * cellSize,
        size = (0.35 + 0.7 * rand()) * cellSize;
      this.box(wx, y + (rand() - 0.45) * cellSize * 4, size, size, 0.82 * ink, 0.5 * size, 0.7);
    }
    this.still();
    this.rig();
  }
  birds(x, y, count, scale, phase) {
    for (let birdIndex = 0; birdIndex < count; birdIndex++) {
      let offset = birdIndex - Math.floor(count / 2),
        size = scale * (0.68 + 0.45 * this.random()),
        bx = x - Math.abs(offset) * scale * 13 + 5 * this.random() * scale,
        by = y + offset * scale * 8 + 3 * this.random() * scale;
      for (let wingCell = -4; wingCell <= 4; wingCell++) {
        this.moving(Motion.wing, phase + 1.43 * birdIndex, wingCell * size, phase);
        this.box(
          bx + wingCell * size,
          by - size * Math.round(2 * Math.sin(0.67 * Math.abs(wingCell))),
          size + 0.25,
          1.12 * size,
          0.356 + 0.12 * this.random(),
          0.4 * size,
        );
      }
    }
    this.still();
  }
  pine(x, y, height, ink) {
    let savedPivot = this.pivot;
    if (!savedPivot[0]) {
      this.rig(Rig.grove, x, y, height);
    }
    let savedMaterial = this.material;
    this.material = Material.foliage;
    let unit = height / 22,
      rand = this.random,
      fullness = 0.76 + 0.38 * rand();
    this.box(x - 0.5 * unit, y - height, unit, height, ink, 0.68 * unit);
    let tierStep = height < 42 ? 4 : 2;
    for (let tier = 1; tier < 20; tier += tierStep) {
      let branchHalfWidth = unit * (0.48 + 0.217 * tier) * fullness * (0.68 + 0.42 * rand()),
        branchY = y - height + unit * tier,
        branchInk = ink * (0.76 + 0.24 * rand());
      if (
        (this.box(
          x - branchHalfWidth,
          branchY,
          2 * branchHalfWidth,
          unit * (tierStep + 0.24),
          branchInk,
          1.35 * unit,
        ),
        height > 42 &&
          (this.box(
            x - branchHalfWidth,
            branchY,
            branchHalfWidth * (0.35 + 0.64 * rand()),
            1.8 * unit,
            0.71 * branchInk,
            0.7 * unit,
          ),
          height > 90 && tier > 4))
      ) {
        let branchTipOffset = (tier % 4 == 1 ? -1 : 1) * branchHalfWidth * 0.92;
        this.box(
          x + branchTipOffset - unit,
          branchY + unit,
          2 * unit,
          unit * (1 + rand()),
          0.9 * branchInk,
          0.72 * unit,
        );
      }
    }
    this.pivot = savedPivot;
    this.material = savedMaterial;
  }
  ridge(profile, baseY, ink, step, roughness = 10, treeScale = 0) {
    let rand = this.random,
      segment = 0;
    for (let x = -52; x < this.width + 56; x += step) {
      let u = x / this.width;
      for (; segment < profile.length - 2 && u > profile[segment + 1][0];) {
        segment++;
      }
      let [x0, y0] = profile[segment],
        [x1, y1] = profile[segment + 1],
        topY = snap(
          y0 +
            (y1 - y0) * clamp((u - x0) / (x1 - x0)) +
            roughness *
              (Math.sin(0.047 * x) + 0.5 * Math.sin(0.12 * x) + 0.75 * (rand() - 0.5)),
          0.63 * step,
        ),
        shade = ink * (0.94 + 0.045 * Math.sin(0.042 * x) + 0.095 * rand());
      this.box(x, topY, step + 0.55, baseY - topY, shade, 0.67 * step);
      if (treeScale && 0.45 > rand()) {
        this.pine(x, topY + 6, (0.35 + rand()) * treeScale, 1.12 * shade);
      }
    }
  }
  lake(waterY, sunX, ink = 0.15) {
    this.plane = 0.39;
    this.box(-100, waterY, this.width + 200, 1e3 - waterY, 0.059);
    let rand = this.random;
    for (let k = 0; k < Math.floor(0.78 * this.width); k++) {
      let depthT = rand(),
        x = rand() * (this.width + 140) - 70,
        y = waterY + depthT * (975 - waterY),
        glint = bell((x - sunX) / (62 + 150 * depthT)),
        thickness = 1 + 2.5 * depthT;
      this.moving(Motion.water, 6.18 * k, 2 + 18 * depthT, 1 + 3 * depthT);
      this.box(
        x,
        y,
        8 + rand() * (21 + 52 * depthT),
        thickness,
        glint > 0.48 && 0.83 > rand() ? -0.58 * glint : ink * (0.44 + rand()),
        0.42 * thickness,
        0.28 + 0.68 * rand(),
      );
    }
    this.still();
  }
  reflection(x, y, width, ink) {
    let rand = this.random;
    for (let layer = 0; layer < 7; layer++) {
      let phase = rand() * TAU;
      this.moving(Motion.water, phase, 2 + 1.21 * layer, 1);
      this.box(
        x - 6 - layer * rand(),
        y + layer * (3 + 2 * rand()),
        width * (0.75 + 1.5 * rand()),
        2 + 2 * rand(),
        ink,
        1,
        0.64 - 0.085 * layer,
      );
    }
    this.still();
  }
  waterfall(x, topY, bottomY, width) {
    let rand = this.random,
      savedMaterial = this.material;
    this.material = Material.water;
    let fallHeight = bottomY - topY,
      stripWidth = width / 10;
    for (let strip = 0; strip < 10; strip++) {
      let stripX = x + stripWidth * strip;
      this.box(
        stripX,
        topY,
        stripWidth + 0.6,
        fallHeight,
        0.07 + 0.1 * rand(),
        0.39 * stripWidth,
        0.97,
      );
      for (let k = 0; k < 7; k++) {
        this.moving(Motion.fall, topY, fallHeight, rand());
        this.box(
          stripX,
          topY,
          stripWidth + 0.4,
          2 + 24 * rand(),
          k % 2 ? -0.58 : 0.26,
          0.3 * stripWidth,
          0.5 + 0.45 * rand(),
        );
      }
      this.still();
    }
    for (let k = 0; k < 95; k++) {
      let size = 7 * rand() + 2;
      this.moving(Motion.spindrift, rand(), 35 * rand(), 37 * rand());
      this.box(
        x + width * (2 * rand() - 0.5),
        bottomY,
        size,
        size,
        k % 3 ? -0.55 : 0.26,
        0.35 * size,
        0.8,
      );
    }
    this.still();
    this.material = savedMaterial;
  }
};
export {
  ART_HEIGHT,
  INSTANCE_FLOATS,
  Landscape,
  Material,
  Motion,
  Rig,
  TAU,
  bell,
  clamp,
  randomStream,
  snap,
};
