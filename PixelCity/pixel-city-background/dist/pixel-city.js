/*! PixelCityBackground */
var PixelCity = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // PixelCity/pixel-city-background/src/renderers/LandscapePrimitives.js
  function randomStream(seed) {
    let state = seed;
    return () => (state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 4294967296;
  }
  var snap, bell, clamp, TAU, Motion, Rig, Material, ART_HEIGHT, INSTANCE_FLOATS, Landscape;
  var init_LandscapePrimitives = __esm({
    "PixelCity/pixel-city-background/src/renderers/LandscapePrimitives.js"() {
      snap = (value, step = 4) => Math.round(value / step) * step;
      bell = (x) => Math.exp(-x * x);
      clamp = (value) => Math.min(1, Math.max(0, value));
      TAU = 2 * Math.PI;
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
        district: 15
      };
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
        balloon: 12
      };
      Material = {
        block: 0,
        stone: 1,
        snow: 2,
        skin: 3,
        metal: 4,
        foliage: 5,
        glass: 6,
        lamp: 7,
        water: 8
      };
      ART_HEIGHT = 960;
      INSTANCE_FLOATS = 18;
      Landscape = class {
        constructor(width, seed, stacked, initialCapacity = 16384) {
          __publicField(this, "width");
          __publicField(this, "stacked");
          __publicField(this, "instances");
          __publicField(this, "used");
          __publicField(this, "random");
          __publicField(this, "unit");
          __publicField(this, "compact");
          __publicField(this, "plane");
          __publicField(this, "motion");
          __publicField(this, "pivot");
          __publicField(this, "z");
          __publicField(this, "material");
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
        box(x, y, width, height, ink, extrusion = 0, opacity = 1, z = this.z, material = this.material) {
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
            Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) / step)
          );
          for (let i = 0; i <= segments; i++) {
            this.box(
              x1 + (x2 - x1) * i / segments,
              y1 + (y2 - y1) * i / segments,
              step + 0.25,
              step + 0.25,
              ink,
              extrusion
            );
          }
        }
        sun(x, y, radius, ink = 0.16) {
          this.plane = 0.035;
          let unit = radius / 18;
          for (let row = -18; row <= 18; row++) {
            let halfWidth = unit * Math.round(Math.sqrt(342.25 - row * row));
            for (let col = -halfWidth; col < halfWidth - 0.1 * unit; col += unit) {
              this.box(x + col, y + unit * row, unit + 0.44, unit + 0.5, ink * (0.93 - 9e-3 * row));
            }
          }
        }
        cloud(x, y, scale, ink, phase) {
          let rand = this.random, cellSize = 10 * scale;
          this.rig(Rig.cloud, x, y, scale);
          this.moving(Motion.wind, phase, 29 * scale, 6 * scale);
          for (let col = -20; col <= 20; col++) {
            let profileHeight = Math.floor(
              Math.max(
                3.8 * bell((col + 11) / 6),
                8.4 * bell((col + 3) / 5.3),
                5.7 * bell((col - 3) / 5),
                3.1 * bell((col - 12) / 6)
              ) + 0.93 * rand()
            );
            if (profileHeight < 1) {
              continue;
            }
            let halfDepth = Math.min(4, Math.ceil(0.64 * profileHeight));
            for (let layer = -halfDepth; layer <= halfDepth; layer++) {
              let layerNorm = layer / (halfDepth + 0.45), rows = Math.max(
                1,
                Math.round(
                  profileHeight * Math.sqrt(1 - layerNorm * layerNorm) + 0.51 * Math.sin(5 * layer + col)
                )
              ), skirt = Math.floor(0.9 + 0.49 * Math.sin((col + layer) * 0.65) + 0.49 * layerNorm), shade = ink * (0.86 + 0.12 * Math.cos(2.8 * col + layer) + 0.17 * layerNorm), px = x + col * cellSize, zOffset = layer * cellSize;
              this.box(
                px,
                y - rows * cellSize,
                cellSize + 0.44,
                (rows + skirt) * cellSize,
                shade,
                cellSize + 0.41,
                1,
                zOffset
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
                  zOffset + 0.24
                );
              }
            }
          }
          for (let k = 0; k < 12; k++) {
            let wx = x + (rand() - 0.5) * 47 * cellSize, size = (0.35 + 0.7 * rand()) * cellSize;
            this.box(wx, y + (rand() - 0.45) * cellSize * 4, size, size, 0.82 * ink, 0.5 * size, 0.7);
          }
          this.still();
          this.rig();
        }
        birds(x, y, count, scale, phase) {
          for (let birdIndex = 0; birdIndex < count; birdIndex++) {
            let offset = birdIndex - Math.floor(count / 2), size = scale * (0.68 + 0.45 * this.random()), bx = x - Math.abs(offset) * scale * 13 + 5 * this.random() * scale, by = y + offset * scale * 8 + 3 * this.random() * scale;
            for (let wingCell = -4; wingCell <= 4; wingCell++) {
              this.moving(Motion.wing, phase + 1.43 * birdIndex, wingCell * size, phase);
              this.box(
                bx + wingCell * size,
                by - size * Math.round(2 * Math.sin(0.67 * Math.abs(wingCell))),
                size + 0.25,
                1.12 * size,
                0.356 + 0.12 * this.random(),
                0.4 * size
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
          let unit = height / 22, rand = this.random, fullness = 0.76 + 0.38 * rand();
          this.box(x - 0.5 * unit, y - height, unit, height, ink, 0.68 * unit);
          let tierStep = height < 42 ? 4 : 2;
          for (let tier = 1; tier < 20; tier += tierStep) {
            let branchHalfWidth = unit * (0.48 + 0.217 * tier) * fullness * (0.68 + 0.42 * rand()), branchY = y - height + unit * tier, branchInk = ink * (0.76 + 0.24 * rand());
            if (this.box(
              x - branchHalfWidth,
              branchY,
              2 * branchHalfWidth,
              unit * (tierStep + 0.24),
              branchInk,
              1.35 * unit
            ), height > 42 && (this.box(
              x - branchHalfWidth,
              branchY,
              branchHalfWidth * (0.35 + 0.64 * rand()),
              1.8 * unit,
              0.71 * branchInk,
              0.7 * unit
            ), height > 90 && tier > 4)) {
              let branchTipOffset = (tier % 4 == 1 ? -1 : 1) * branchHalfWidth * 0.92;
              this.box(
                x + branchTipOffset - unit,
                branchY + unit,
                2 * unit,
                unit * (1 + rand()),
                0.9 * branchInk,
                0.72 * unit
              );
            }
          }
          this.pivot = savedPivot;
          this.material = savedMaterial;
        }
        ridge(profile, baseY, ink, step, roughness = 10, treeScale = 0) {
          let rand = this.random, segment = 0;
          for (let x = -52; x < this.width + 56; x += step) {
            let u = x / this.width;
            for (; segment < profile.length - 2 && u > profile[segment + 1][0]; ) {
              segment++;
            }
            let [x0, y0] = profile[segment], [x1, y1] = profile[segment + 1], topY = snap(
              y0 + (y1 - y0) * clamp((u - x0) / (x1 - x0)) + roughness * (Math.sin(0.047 * x) + 0.5 * Math.sin(0.12 * x) + 0.75 * (rand() - 0.5)),
              0.63 * step
            ), shade = ink * (0.94 + 0.045 * Math.sin(0.042 * x) + 0.095 * rand());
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
            let depthT = rand(), x = rand() * (this.width + 140) - 70, y = waterY + depthT * (975 - waterY), glint = bell((x - sunX) / (62 + 150 * depthT)), thickness = 1 + 2.5 * depthT;
            this.moving(Motion.water, 6.18 * k, 2 + 18 * depthT, 1 + 3 * depthT);
            this.box(
              x,
              y,
              8 + rand() * (21 + 52 * depthT),
              thickness,
              glint > 0.48 && 0.83 > rand() ? -0.58 * glint : ink * (0.44 + rand()),
              0.42 * thickness,
              0.28 + 0.68 * rand()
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
              0.64 - 0.085 * layer
            );
          }
          this.still();
        }
        waterfall(x, topY, bottomY, width) {
          let rand = this.random, savedMaterial = this.material;
          this.material = Material.water;
          let fallHeight = bottomY - topY, stripWidth = width / 10;
          for (let strip = 0; strip < 10; strip++) {
            let stripX = x + stripWidth * strip;
            this.box(
              stripX,
              topY,
              stripWidth + 0.6,
              fallHeight,
              0.07 + 0.1 * rand(),
              0.39 * stripWidth,
              0.97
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
                0.5 + 0.45 * rand()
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
              0.8
            );
          }
          this.still();
          this.material = savedMaterial;
        }
      };
    }
  });

  // PixelCity/pixel-city-background/src/renderers/LandscapeTransition.js
  function transitionBand(rect, viewportHeight) {
    let visibleHeight = Math.min(viewportHeight, rect.height);
    return {
      rest: 0.5 * Math.abs(viewportHeight - rect.height) + 0.035 * visibleHeight,
      span: 0.73 * visibleHeight
    };
  }
  var centerY, TRAVELLERS, dispersion, takeSamples, transit;
  var init_LandscapeTransition = __esm({
    "PixelCity/pixel-city-background/src/renderers/LandscapeTransition.js"() {
      init_LandscapePrimitives();
      centerY = (rect) => rect.top + 0.5 * rect.height;
      TRAVELLERS = 640;
      dispersion = function(rect, viewportHeight, scrollY) {
        let offset = scrollY + 0.5 * viewportHeight - centerY(rect), { rest, span } = transitionBand(rect, viewportHeight);
        return Math.sign(offset) * Math.min(1, Math.max(0, (Math.abs(offset) - rest) / span));
      };
      takeSamples = function(instances, width) {
        let buckets = [[], []];
        for (let offset = 0; offset < instances.length; offset += 18) {
          let boxWidth = instances[offset + 2], boxHeight = instances[offset + 3], cx = instances[offset] + 0.5 * boxWidth, cy = instances[offset + 1] + 0.5 * boxHeight;
          if (!(cx < 0 || cx > width || cy < 92 || cy > 842 || boxWidth > 86 || boxHeight > 94 || instances[offset + 4] <= 0.105 || instances[offset + 7] < 0.65 || instances[offset + 8] === Motion.train || instances[offset + 8] === Motion.cable)) {
            buckets[Number(cx > 0.5 * width)].push(offset);
          }
        }
        let samples = new Float32Array(11520), rand = randomStream(1236);
        for (let i = 0; i < 640; i++) {
          let side = i % 2, bucket = buckets[side].length ? buckets[side] : buckets[1 - side], chosen = bucket[Math.floor(rand() * bucket.length)] ?? 0;
          samples.set(instances.subarray(chosen, chosen + 18), 18 * i);
        }
        return samples;
      };
      transit = function(passages, viewportHeight, scrollY) {
        let viewCenterY = scrollY + 0.5 * viewportHeight;
        for (let passage of passages) {
          let fromCenterY = centerY(passage.from), overscanInset = passage.to.overscan ? 0.5 * Math.max(0, viewportHeight - passage.to.height) : 0, toCenterY = centerY(passage.to) - overscanInset;
          if (viewCenterY <= fromCenterY || viewCenterY >= toCenterY) {
            continue;
          }
          let corridorSpan = toCenterY - fromCenterY, progress = (viewCenterY - fromCenterY) / corridorSpan, inFirstHalf = progress <= 0.5, endpoint = inFirstHalf ? passage.from : passage.to, { rest, span } = transitionBand(endpoint, viewportHeight), restZone = Math.min(rest - (inFirstHalf ? 0 : overscanInset), 0.23 * corridorSpan), rampLength = Math.min(0.5 * corridorSpan - restZone, span), phaseFactor = Math.min(
            1,
            (Math.min(viewCenterY - fromCenterY, toCenterY - viewCenterY) - restZone) / rampLength
          );
          if (phaseFactor <= 0) {
            break;
          }
          return {
            path: passage,
            endpoint,
            progress,
            phase: inFirstHalf ? phaseFactor : -phaseFactor
          };
        }
        return null;
      };
    }
  });

  // PixelCity/pixel-city-background/src/stage/PrismHover.js
  var PrismHover, prismUniformsGLSL, pigmentVertex, pigmentFragment, prismGLSL;
  var init_PrismHover = __esm({
    "PixelCity/pixel-city-background/src/stage/PrismHover.js"() {
      PrismHover = class {
        constructor() {
          __publicField(this, "x", 0);
          __publicField(this, "y", 0);
          __publicField(this, "targetX", 0);
          __publicField(this, "targetY", 0);
          __publicField(this, "midX", 0);
          __publicField(this, "midY", 0);
          __publicField(this, "tailX", 0);
          __publicField(this, "tailY", 0);
          __publicField(this, "originX", 0);
          __publicField(this, "originY", 0);
          __publicField(this, "age", -1);
          __publicField(this, "clock", 0);
          __publicField(this, "active", false);
          __publicField(this, "strength", 0);
          __publicField(this, "light", new Float32Array(12));
        }
        move(x, y) {
          if (!this.active) {
            this.x = this.midX = this.tailX = x;
            this.y = this.midY = this.tailY = y;
            this.age = -1;
          }
          this.targetX = x;
          this.targetY = y;
          this.active = true;
        }
        ignite(x, y) {
          this.move(x, y);
          this.originX = x;
          this.originY = y;
          this.age = 0;
        }
        leave() {
          this.active = false;
        }
        reset() {
          this.leave();
          this.strength = 0;
          this.age = -1;
        }
        step(dt) {
          if (!this.active && !this.strength) {
            return;
          }
          this.clock += dt;
          if (this.age >= 0) {
            this.age += dt;
            if (this.age > 1.55) {
              this.age = -1;
            }
          }
          let headEase = 1 - Math.exp(-(32 * dt)), midEase = 1 - Math.exp(-(7 * dt)), tailEase = 1 - Math.exp(-(3.3 * dt));
          this.x += (this.targetX - this.x) * headEase;
          this.y += (this.targetY - this.y) * headEase;
          this.midX += (this.x - this.midX) * midEase;
          this.midY += (this.y - this.midY) * midEase;
          this.tailX += (this.midX - this.tailX) * tailEase;
          this.tailY += (this.midY - this.tailY) * tailEase;
          this.strength += (Number(this.active) - this.strength) * (1 - Math.exp(-dt * (this.active ? 12 : 5.8)));
          if (!this.active && this.strength < 2e-3) {
            this.reset();
          }
        }
        sample(scrollOffset = 0) {
          let out = this.light;
          out[0] = this.x;
          out[1] = this.y - scrollOffset;
          out[2] = this.strength;
          out[3] = 145;
          out[4] = this.midX;
          out[5] = this.midY - scrollOffset;
          out[6] = this.tailX;
          out[7] = this.tailY - scrollOffset;
          out[8] = this.originX;
          out[9] = this.originY - scrollOffset;
          out[10] = this.age;
          out[11] = this.clock;
          return out;
        }
      };
      prismUniformsGLSL = `
uniform vec4 prism[3]; // point/strength/reach, stroke, click/age/time
#define tipLight prism[0]
#define wakeLight prism[1]
#define LIGHT_WAVE prism[2]
float front(float d) {
  if(LIGHT_WAVE.z<0.)return 0.;
  float x=(d-460.*LIGHT_WAVE.z)/48.;
  return exp(-x*x)*(1.-smoothstep(.78,1.55,LIGHT_WAVE.z));
}
`;
      pigmentVertex = `
${prismUniformsGLSL}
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
`;
      pigmentFragment = `
${prismUniformsGLSL}
flat in vec3 pigment;
in float reveal;
layout(location=1) out vec4 paintLayer;
vec4 blockPaint(float opacity) {
  return vec4(pigment,1.)*(opacity*reveal);
}
`;
      prismGLSL = `
${prismUniformsGLSL}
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
    }
  });

  // PixelCity/pixel-city-background/src/utils/GridIndices.js
  var gridIndices;
  var init_GridIndices = __esm({
    "PixelCity/pixel-city-background/src/utils/GridIndices.js"() {
      gridIndices = function(cols, rows) {
        if (!Number.isInteger(cols) || !Number.isInteger(rows) || cols <= 0 || rows <= 0 || (cols + 1) * (rows + 1) >= 65536) {
          throw RangeError("Invalid hero mesh resolution");
        }
        let indices = new Uint16Array(cols * rows * 6), offset = 0;
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            let topLeft = row * (cols + 1) + col, bottomLeft = topLeft + cols + 1;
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
    }
  });

  // PixelCity/pixel-city-background/src/utils/ShaderProgramUtils.js
  var bottomFadeGLSL, createShaderProgram;
  var init_ShaderProgramUtils = __esm({
    "PixelCity/pixel-city-background/src/utils/ShaderProgramUtils.js"() {
      bottomFadeGLSL = `
float bottomFade(float fromBottom) {
  return smoothstep(.003, .139, fromBottom);
}
`;
      createShaderProgram = function(gl, vertexSource, fragmentSource) {
        let program = gl.createProgram();
        if (!program) {
          return null;
        }
        for (let [shaderType, source] of [
          [gl.VERTEX_SHADER, vertexSource],
          [gl.FRAGMENT_SHADER, fragmentSource]
        ]) {
          let shader = gl.createShader(shaderType);
          if (!shader) {
            gl.deleteProgram(program);
            return null;
          }
          if (gl.shaderSource(shader, source), gl.compileShader(shader), !gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            gl.deleteShader(shader);
            gl.deleteProgram(program);
            return null;
          }
          gl.attachShader(program, shader);
          gl.deleteShader(shader);
        }
        return (gl.linkProgram(program), gl.getProgramParameter(program, gl.LINK_STATUS)) ? program : (gl.deleteProgram(program), null);
      };
    }
  });

  // PixelCity/pixel-city-background/src/shaders/SilverPrintShaders.js
  var plateVertex, diffusionFragment, subjectMask, silverPrint, printFragment;
  var init_SilverPrintShaders = __esm({
    "PixelCity/pixel-city-background/src/shaders/SilverPrintShaders.js"() {
      init_PrismHover();
      init_ShaderProgramUtils();
      plateVertex = `#version 300 es
precision highp float;
out vec2 tex;
void main(){
  tex=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(tex*2.-1.,0.,1.);
}
`;
      diffusionFragment = `#version 300 es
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
`;
      subjectMask = `
uniform vec4 areas[5];
uniform vec2 css;
uniform float focus;
${bottomFadeGLSL}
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

`;
      silverPrint = `
${prismGLSL}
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

  // Page ground, graphite shadow, silver body and just the ivory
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
`;
      printFragment = `#version 300 es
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
${subjectMask}

${silverPrint}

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
    }
  });

  // PixelCity/pixel-city-background/src/shaders/CinemaShaders.js
  function vertexShader(config) {
    return `#version 300 es
${cinemaCoordinates}
${config.shared ?? ""}
// Same measured boxes as the fragment mask, in normalized page space.
uniform vec4 areas[5];
uniform vec2 css;
${pigmentVertex}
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
${config.model}

void dust(){
  ${config.particles}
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
  function fragmentShader(config) {
    return `#version 300 es
${cinemaCoordinates}
${config.shared ?? ""}
in vec3 vP;
in vec3 vN;
in vec3 vColor;
in vec4 vFinish;
in vec2 vUV;
flat in float vId;
layout(location=0) out vec4 result;
${pigmentFragment}
uniform vec2 drawingSize;
${subjectMask}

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
  ${config.finish ?? ""}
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
  var cinemaCoordinates;
  var init_CinemaShaders = __esm({
    "PixelCity/pixel-city-background/src/shaders/CinemaShaders.js"() {
      init_PrismHover();
      init_SilverPrintShaders();
      cinemaCoordinates = `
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
    }
  });

  // PixelCity/pixel-city-background/src/renderers/CinemaRenderer.js
  function portraitBlend(aspect, portrait) {
    let blend = Math.max(0, Math.min(1, portrait ?? (1.29 - aspect) / 0.66));
    return blend * blend * (3 - 2 * blend);
  }
  var createCinemaRenderer;
  var init_CinemaRenderer = __esm({
    "PixelCity/pixel-city-background/src/renderers/CinemaRenderer.js"() {
      init_GridIndices();
      init_PrismHover();
      init_ShaderProgramUtils();
      init_SilverPrintShaders();
      init_CinemaShaders();
      createCinemaRenderer = function(gl, config) {
        let disposers = [];
        function trackResource(resource, cleanup) {
          if (!resource) {
            throw Error("Unable to create WebGL resource");
          }
          disposers.push(() => cleanup(resource));
          return resource;
        }
        let disposeAll = () => {
          for (let disposeFn of (gl.bindFramebuffer(gl.FRAMEBUFFER, null), gl.bindVertexArray(null), gl.useProgram(null), disposers.splice(0)))
            disposeFn();
        }, createProgram = (vertexSource, fragmentSource) => trackResource(
          createShaderProgram(gl, vertexSource, fragmentSource),
          (program) => gl.deleteProgram(program)
        ), createRenderbuffer = () => trackResource(
          gl.createRenderbuffer(),
          (renderbuffer) => gl.deleteRenderbuffer(renderbuffer)
        ), createFramebuffer = () => trackResource(gl.createFramebuffer(), (framebuffer) => gl.deleteFramebuffer(framebuffer)), getUniform = (program, name) => gl.getUniformLocation(program, name), isFramebufferComplete = () => gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE, bindTarget = (target) => {
          gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
          gl.viewport(
            0,
            0,
            target?.width ?? gl.drawingBufferWidth,
            target?.height ?? gl.drawingBufferHeight
          );
        };
        try {
          let detachPigmentAttachment = function() {
            gl.bindFramebuffer(gl.FRAMEBUFFER, bloomLevels[0].framebuffer);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, null, 0);
            if (pigmentRenderbuffer) {
              gl.bindFramebuffer(gl.FRAMEBUFFER, msaaFbo);
              gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.RENDERBUFFER, null);
            }
          }, resizeTargets = function(width, height) {
            for (let [level, levelTarget] of (mrtAvailable && detachPigmentAttachment(), mrtAvailable = void 0, bloomLevels.entries()))
              if (levelTarget.width = Math.max(1, width >> level), levelTarget.height = Math.max(1, height >> level), gl.bindTexture(gl.TEXTURE_2D, levelTarget.texture), gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGBA8,
                levelTarget.width,
                levelTarget.height,
                0,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                null
              ), gl.bindFramebuffer(gl.FRAMEBUFFER, levelTarget.framebuffer), gl.framebufferTexture2D(
                gl.FRAMEBUFFER,
                gl.COLOR_ATTACHMENT0,
                gl.TEXTURE_2D,
                levelTarget.texture,
                0
              ), !isFramebufferComplete()) {
                return false;
              }
            gl.bindTexture(gl.TEXTURE_2D, null);
            gl.bindFramebuffer(gl.FRAMEBUFFER, useMultisample ? msaaFbo : bloomLevels[0].framebuffer);
            if (useMultisample) {
              gl.bindRenderbuffer(gl.RENDERBUFFER, colorRenderbuffer);
              gl.renderbufferStorageMultisample(
                gl.RENDERBUFFER,
                sampleCount,
                gl.RGBA8,
                width,
                height
              );
              gl.framebufferRenderbuffer(
                gl.FRAMEBUFFER,
                gl.COLOR_ATTACHMENT0,
                gl.RENDERBUFFER,
                colorRenderbuffer
              );
            }
            gl.bindRenderbuffer(gl.RENDERBUFFER, depthRenderbuffer);
            gl.renderbufferStorageMultisample(
              gl.RENDERBUFFER,
              useMultisample ? sampleCount : 0,
              gl.DEPTH_COMPONENT24,
              width,
              height
            );
            gl.framebufferRenderbuffer(
              gl.FRAMEBUFFER,
              gl.DEPTH_ATTACHMENT,
              gl.RENDERBUFFER,
              depthRenderbuffer
            );
            let complete = isFramebufferComplete();
            gl.bindRenderbuffer(gl.RENDERBUFFER, null);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            return complete;
          }, beginScenePass = function(enableMrt) {
            let { width, height } = bloomLevels[0];
            if (enableMrt && void 0 === mrtAvailable) {
              gl.bindTexture(gl.TEXTURE_2D, pigmentTexture);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 5);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
              gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGBA8,
                width,
                height,
                0,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                null
              );
              gl.bindTexture(gl.TEXTURE_2D, null);
              gl.bindFramebuffer(gl.FRAMEBUFFER, bloomLevels[0].framebuffer);
              gl.framebufferTexture2D(
                gl.FRAMEBUFFER,
                gl.COLOR_ATTACHMENT1,
                gl.TEXTURE_2D,
                pigmentTexture,
                0
              );
              if ((mrtAvailable = isFramebufferComplete()) && pigmentRenderbuffer) {
                gl.bindFramebuffer(gl.FRAMEBUFFER, msaaFbo);
                gl.bindRenderbuffer(gl.RENDERBUFFER, pigmentRenderbuffer);
                gl.renderbufferStorageMultisample(
                  gl.RENDERBUFFER,
                  sampleCount,
                  gl.RGBA8,
                  width,
                  height
                );
                gl.framebufferRenderbuffer(
                  gl.FRAMEBUFFER,
                  gl.COLOR_ATTACHMENT1,
                  gl.RENDERBUFFER,
                  pigmentRenderbuffer
                );
                gl.bindRenderbuffer(gl.RENDERBUFFER, null);
                mrtAvailable = isFramebufferComplete();
              }
              if (!mrtAvailable) {
                detachPigmentAttachment();
              }
            }
            gl.bindFramebuffer(gl.FRAMEBUFFER, useMultisample ? msaaFbo : bloomLevels[0].framebuffer);
            gl.viewport(0, 0, width, height);
            if (mrtActive = enableMrt && true === mrtAvailable) {
              gl.drawBuffers(mrtBuffers);
            }
            gl.depthMask(true);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.enable(gl.DEPTH_TEST);
            gl.depthFunc(gl.LEQUAL);
            gl.disable(gl.CULL_FACE);
            gl.disable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          }, renderBloomChain = function() {
            let { width, height } = bloomLevels[0];
            if (mrtActive) {
              gl.drawBuffers(colorBuffers);
            }
            gl.depthMask(true);
            gl.disable(gl.BLEND);
            gl.disable(gl.DEPTH_TEST);
            if (useMultisample) {
              gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, bloomLevels[0].framebuffer);
              if (mrtActive) {
                gl.readBuffer(gl.COLOR_ATTACHMENT1);
                gl.drawBuffers(pigmentCopyBuffers);
                gl.blitFramebuffer(
                  0,
                  0,
                  width,
                  height,
                  0,
                  0,
                  width,
                  height,
                  gl.COLOR_BUFFER_BIT,
                  gl.NEAREST
                );
                gl.drawBuffers(colorBuffers);
                gl.readBuffer(gl.COLOR_ATTACHMENT0);
              }
              gl.blitFramebuffer(
                0,
                0,
                width,
                height,
                0,
                0,
                width,
                height,
                gl.COLOR_BUFFER_BIT,
                gl.NEAREST
              );
            }
            gl.useProgram(bloomProgram);
            gl.activeTexture(gl.TEXTURE0);
            if (mrtActive) {
              gl.bindTexture(gl.TEXTURE_2D, pigmentTexture);
              gl.generateMipmap(gl.TEXTURE_2D);
            }
            for (let level = 1; level < bloomLevels.length; level++) {
              bindTarget(bloomLevels[level]);
              gl.bindTexture(gl.TEXTURE_2D, bloomLevels[level - 1].texture);
              gl.uniform1i(extractUniform, Number(1 === level));
              gl.drawArrays(gl.TRIANGLES, 0, 3);
            }
          }, bindPrintTextures = function() {
            bindTarget(null);
            gl.activeTexture(gl.TEXTURE0 + bloomMipIndices.length);
            gl.bindTexture(gl.TEXTURE_2D, mrtActive ? pigmentTexture : bloomLevels[0].texture);
            for (let i = 0; i < bloomMipIndices.length; i++) {
              gl.activeTexture(gl.TEXTURE0 + i);
              gl.bindTexture(gl.TEXTURE_2D, bloomLevels[bloomMipIndices[i]].texture);
            }
            gl.activeTexture(gl.TEXTURE0);
          };
          let mrtAvailable, lastDrawState, sceneProgram = createProgram(vertexShader(config), fragmentShader(config)), bloomProgram = createProgram(plateVertex, diffusionFragment), printProgram = createProgram(plateVertex, printFragment), emptyVao = trackResource(gl.createVertexArray(), (vao) => gl.deleteVertexArray(vao)), msaaFbo = createFramebuffer(), colorRenderbuffer = createRenderbuffer(), depthRenderbuffer = createRenderbuffer(), sampleCount = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), useMultisample = sampleCount >= 2, pigmentTexture = trackResource(
            gl.createTexture(),
            (texture) => gl.deleteTexture(texture)
          ), pigmentRenderbuffer = useMultisample ? createRenderbuffer() : null, colorBuffers = [gl.COLOR_ATTACHMENT0], mrtBuffers = [gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1], pigmentCopyBuffers = [gl.NONE, gl.COLOR_ATTACHMENT1], mrtActive = false, bloomLevels = Array.from(
            {
              length: 6
            },
            () => {
              let texture = trackResource(gl.createTexture(), (tex) => gl.deleteTexture(tex));
              gl.bindTexture(gl.TEXTURE_2D, texture);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
              return {
                texture,
                framebuffer: createFramebuffer(),
                width: 0,
                height: 0
              };
            }
          ), indexBuffers = /* @__PURE__ */ new Map();
          gl.bindVertexArray(emptyVao);
          let surfaceBatches = config.surfaces.map((surface, index) => {
            let key = `${surface.u}:${surface.v}`, indexBuffer = indexBuffers.get(key);
            indexBuffer || (indexBuffer = trackResource(gl.createBuffer(), (buffer) => gl.deleteBuffer(buffer)), gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer), gl.bufferData(
              gl.ELEMENT_ARRAY_BUFFER,
              gridIndices(surface.u, surface.v),
              gl.STATIC_DRAW
            ), indexBuffers.set(key, indexBuffer));
            return {
              ...surface,
              index,
              indices: indexBuffer
            };
          });
          gl.bindVertexArray(null);
          gl.bindTexture(gl.TEXTURE_2D, null);
          gl.useProgram(sceneProgram);
          let [coolR, coolG, coolB, warmR, warmG, warmB] = config.banks;
          gl.uniform3f(getUniform(sceneProgram, "cool"), coolR, coolG, coolB);
          gl.uniform3f(getUniform(sceneProgram, "warm"), warmR, warmG, warmB);
          gl.useProgram(printProgram);
          let lampsUniform = getUniform(printProgram, "lamps");
          gl.uniform1f(getUniform(printProgram, "bloom"), config.bloom);
          let bloomMipIndices = [0, 2, 4, 5];
          for (let [unit, name] of (gl.uniform1i(
            getUniform(printProgram, "pigments"),
            bloomMipIndices.length
          ), ["film", "tight", "soft", "wide"].entries()))
            gl.uniform1i(getUniform(printProgram, name), unit);
          let partUniform = getUniform(sceneProgram, "part"), eyeUniform = getUniform(sceneProgram, "eye"), darkUniform = getUniform(sceneProgram, "dark"), pulseUniform = getUniform(sceneProgram, "pulse"), entranceUniform = getUniform(sceneProgram, "entrance"), divisionsUniform = getUniform(sceneProgram, "divisions"), aspectUniform = getUniform(sceneProgram, "aspect"), portraitUniform = getUniform(sceneProgram, "portrait"), swapYUniform = getUniform(sceneProgram, "swapY"), pixelRatioUniform = getUniform(sceneProgram, "pixelRatio"), extractUniform = getUniform(bloomProgram, "extract"), printCssUniform = getUniform(printProgram, "css"), printAreasUniform = getUniform(printProgram, "areas[0]"), sceneAreasUniform = getUniform(sceneProgram, "areas[0]"), sceneCssUniform = getUniform(sceneProgram, "css"), drawingSizeUniform = getUniform(sceneProgram, "drawingSize"), focusUniform = getUniform(sceneProgram, "focus"), printEyeUniform = getUniform(printProgram, "eye"), printDarkUniform = getUniform(printProgram, "dark"), printFocusUniform = getUniform(printProgram, "focus"), printPrismUniform = getUniform(printProgram, "prism"), scenePrismUniform = getUniform(sceneProgram, "prism"), zeroPrism = new Float32Array(12);
          return {
            photograph(drawScene, drawPrint, prism) {
              let width = gl.drawingBufferWidth, height = gl.drawingBufferHeight;
              return (bloomLevels[0].width === width && bloomLevels[0].height === height || !!resizeTargets(width, height)) && (lastDrawState = void 0, beginScenePass(prism[2] > 0), drawScene(), gl.bindVertexArray(emptyVao), renderBloomChain(), bindPrintTextures(), drawPrint(mrtActive ? prism : zeroPrism), gl.bindVertexArray(null), true);
            },
            resize(drawingWidth, drawingHeight, cssWidth, cssHeight, areas) {
              lastDrawState = void 0;
              gl.useProgram(printProgram);
              gl.uniform2f(printCssUniform, cssWidth, cssHeight);
              gl.uniform4fv(printAreasUniform, areas);
              let aspect = cssWidth / cssHeight, frame = config.frame?.(cssWidth, cssHeight, areas), portrait = portraitBlend(aspect, frame?.portrait), { wide, tall } = config.keyLights;
              gl.uniform4fv(
                lampsUniform,
                wide.map((wideValue, i) => {
                  let value = wideValue + portrait * (tall[i] - wideValue);
                  return frame?.swapY && i % 2 ? 1 - value : value;
                })
              );
              gl.useProgram(sceneProgram);
              gl.uniform2f(sceneCssUniform, cssWidth, cssHeight);
              gl.uniform2f(drawingSizeUniform, drawingWidth, drawingHeight);
              gl.uniform4fv(sceneAreasUniform, areas);
              gl.uniform1f(aspectUniform, aspect);
              gl.uniform1f(portraitUniform, portrait);
              gl.uniform1i(swapYUniform, Number(frame?.swapY ?? false));
              gl.uniform1f(
                pixelRatioUniform,
                drawingHeight / cssHeight * Math.min(1, cssHeight / 670)
              );
              return bloomLevels[0].width === drawingWidth && bloomLevels[0].height === drawingHeight || resizeTargets(drawingWidth, drawingHeight);
            },
            draw(eyeX, eyeY, focus, dark, force, pulse = 0, entrance = 1, prism = zeroPrism) {
              let sceneDirty = !lastDrawState || prism[2] > 0 || mrtActive || entrance !== lastDrawState.progress || dark !== lastDrawState.dark || Math.abs(eyeX - lastDrawState.x) > 6e-4 || Math.abs(eyeY - lastDrawState.y) > 6e-4 || Math.abs(pulse - lastDrawState.pulse) > 2e-3;
              if (!(!sceneDirty && !force && lastDrawState && 6e-4 > Math.abs(lastDrawState.focus - focus))) {
                if (gl.bindVertexArray(emptyVao), sceneDirty) {
                  for (let batch of (beginScenePass(prism[2] > 0), gl.useProgram(sceneProgram), gl.uniform4fv(scenePrismUniform, mrtActive ? prism : zeroPrism), gl.uniform2f(eyeUniform, eyeX, eyeY), gl.uniform1f(darkUniform, Number(dark)), gl.uniform1f(pulseUniform, pulse), gl.uniform1f(entranceUniform, entrance), surfaceBatches))
                    batch.translucent && (gl.enable(gl.BLEND), gl.depthMask(false)), gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, batch.indices), gl.uniform1i(partUniform, batch.index), gl.uniform2i(divisionsUniform, batch.u, batch.v), gl.drawElementsInstanced(
                      gl.TRIANGLES,
                      batch.u * batch.v * 6,
                      gl.UNSIGNED_SHORT,
                      0,
                      batch.count
                    );
                  gl.enable(gl.BLEND);
                  gl.depthMask(false);
                  gl.uniform1i(partUniform, -1);
                  gl.drawArrays(gl.POINTS, 0, config.sparks);
                  renderBloomChain();
                  lastDrawState = {
                    x: eyeX,
                    y: eyeY,
                    focus,
                    dark,
                    pulse,
                    progress: entrance
                  };
                }
                if (lastDrawState) {
                  lastDrawState.focus = focus;
                }
                bindPrintTextures();
                gl.useProgram(printProgram);
                gl.uniform2f(printEyeUniform, eyeX, eyeY);
                gl.uniform1f(printDarkUniform, Number(dark));
                gl.uniform1f(printFocusUniform, focus);
                gl.uniform4fv(printPrismUniform, mrtActive ? prism : zeroPrism);
                gl.drawArrays(gl.TRIANGLES, 0, 3);
                gl.useProgram(sceneProgram);
                gl.uniform1f(focusUniform, focus);
                gl.uniform1i(partUniform, -2);
                gl.enable(gl.BLEND);
                gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
                gl.drawArrays(gl.POINTS, 0, 2);
                gl.disable(gl.BLEND);
                gl.bindVertexArray(null);
              }
            },
            dispose: disposeAll
          };
        } catch (error) {
          disposeAll();
          return null;
        }
      };
    }
  });

  // PixelCity/pixel-city-background/src/models/CityModel.js
  var cityLots, cityModel, CityModel_default;
  var init_CityModel = __esm({
    "PixelCity/pixel-city-background/src/models/CityModel.js"() {
      cityLots = `
uniform float entrance;
// Each vertex of a roof, beacon or tower samples its own lot's growth.
float growth=1.;
float panorama=0.;
vec3 lotFoot, lotRoof;
vec3 axon(vec3 p) {
  p.xz=rot(.66+.23*eye.x)*p.xz;
  p.yz=rot(-.306-.103*eye.y)*p.yz;
  return p;
}
float landmark(float i) {return i<1.?373.:268.;}

vec3 lot(float i, out vec3 size){
  float row=floor(i/64.);
  float lane=mod(i,64.);
  float layer=row*.1;
  float stagger=mod(row,2.)*.51;
  float x=(lane+stagger)/63.;
  float seed=hash(i+183.);
  float width=.0105+.0128*hash(i+72.);
  float tall=seed*seed*seed;
  float side=smoothstep(.10,.46,abs(x-.49));
  float y=.989+.017*sin(x*12.+row*.186)+.014*(row-5.);
  y-=side*(1.-layer)*.188;
  float height=.031+.068*tall+side*(.058+.251*tall);
  float span=1.192+.62*portrait;
  x=.5+(x-.5)*span;
  // Leave a low-rise plaza between the taller blocks for the wheel.
  float plaza=bell((x-.867)*13.5)*(1.-portrait);
  y+=.071*plaza;
  height*=1.-.47*plaza;
  // The closing city has no title to frame. Build two more districts in
  // its open centre while keeping a pocket of light around the wheel.
  if(panorama>0.){
    float towers=bell((x-.445)*12.)+.78*bell((x-.632)*15.);
    height+=towers*(.066+.18*tall)*(1.-.53*layer);
    y+=side*(1.-layer)*.055;
  }
  // Two isolated staggered crowns. Keep them near the edges in both crops.
  if(i==373.||i==268.){
    x=i==373.?mix(.938,.783,portrait):mix(.116,.163,portrait);
    width=i==373.?.028:.024;
    height=i==373.?.342:.259;
  }
  float z=(row-5.)*.043;
  vec3 p=at(x,mix(y,.981+.008*(row-5.),portrait),z*(1.-.52*portrait));
  p.x+=(row-5.)*(.008+.0082*eye.x)*(1.-.62*portrait);
  float scan=bell((p.x/aspect-.478*eye.x)*13.);
  float reach=nearEye(p-vec3(0.,height*.54,0.),.318);
  float rise=.083*scan*(.14+.7*seed)+.067*reach+.042*pulse;
  rise*=1.+panorama*.66;
  height=(height+rise*(1.-.793*plaza))*(.88+.15*hash(i+937.)+.088*eye.y);
  size=vec3(width,height,width*(.75+.31*hash(i+5.)));
  size*=mix(vec3(1.),vec3(.56,.569,.56),portrait);
  if(entrance<1.){
    float delay=.16*layer+.13*hash(i+317.)+.09*(1.-side);
    growth=smoothstep(delay,delay+.62,entrance);
    size.y*=growth;
    size.xz*=smoothstep(0.,.16,growth);
  }
  lotFoot=p;
  lotRoof=p+axon(vec3(0.,-size.y,0.));
  #ifdef CITY_LIGHT
  // The same deformation drives the shaft, rooftop fixtures and sparks.
  if(tipLight.z>0.){
    vec2 foot=projectLot(p),roof=projectLot(lotRoof);
    lotReveal=revealAt(foot,roof);
    float wave=front(lotDistance(LIGHT_WAVE.xy,foot,roof));
    float heightGain=(.024+.077*hash(i+723.))*lotReveal*lotReveal+.055*wave;
    size.y+=heightGain*growth*tipLight.z*(1.-.6*portrait);
    lotRoof=p+axon(vec3(0.,-size.y,0.));
  }
  #endif
  return p;
}
`;
      cityModel = {
        banks: [0.47, 0.62, 0.84, 1, 0.804, 0.568],
        keyLights: {
          wide: [0.856, 0.749, 0.116, 0.761],
          tall: [0.774, 0.874, 0.201, 0.896]
        },
        bloom: 1.13,
        surfaces: [
          {
            u: 8,
            v: 10,
            count: 704
          },
          {
            u: 4,
            v: 4,
            count: 352
          },
          {
            u: 8,
            v: 4,
            count: 104
          },
          {
            u: 4,
            v: 3,
            count: 1080
          },
          {
            u: 4,
            v: 3,
            count: 858
          },
          {
            u: 4,
            v: 3,
            count: 45
          },
          {
            u: 4,
            v: 3,
            count: 170
          },
          {
            u: 8,
            v: 10,
            count: 22
          },
          {
            u: 4,
            v: 3,
            count: 25
          }
        ],
        sparks: 862,
        model: `${cityLots}vec3 spire(float i,float h){
  vec3 size;
  vec3 base=lot(i,size);
  float mast=(.028+.048*hash(i+515.))*(1.-portrait*.58);
  return base+axon(vec3(0.,-size.y-h*mast*growth,0.));
}
vec2 corner(float a){
  // Four planar walls with a midpoint on each one.
  vec2 q=circle(a+PI*.25);
  return q/max(abs(q.x),abs(q.y));
}
// A closed voxel, with end caps at the first and last grid rows.
vec3 pixelBox(){
  vec2 q=corner(uv.x*TAU)*.5*step(.15,uv.y)*step(uv.y,.85);
  return vec3(q.x,step(.5,uv.y)-.5,q.y);
}
vec3 skyPosition(vec2 anchor,float depth,vec3 offset,vec2 parallax){
  vec2 aim=vec2(eye.x,-eye.y);
  vec3 p=at(anchor.x,anchor.y,0.)*(1.-.29*depth)+offset;
  p.z+=depth;
  p.xy+=aim*(parallax-.012-.105*depth);
  return p;
}
// Position the little airborne craft within the actual gap above the title.
float skyRoom(){
  return smoothstep(.208,.306,areas[0].y-areas[0].w);
}
// Build four banks from interlocking columns. Each bank has its own
// screen-space anchor and a quantised, multi-lobed cumulus crest.
float puff(vec2 p,vec2 center,vec2 extent){
  vec2 d=(p-center)/extent;
  return sqrt(max(0.,1.-dot(d,d)));
}
void cloudBank(){
  const float bankSize=30.*9.;
  float bank=floor(id/bankSize);
  bool left=bank==0.||bank==2.;
  bool farBank=bank>=2.;
  float seed=hash(id+643.);
  float local=mod(id,bankSize);
  vec2 cell=vec2(mod(local,30.)-14.5,floor(local/30.)-4.);
  float side=left?1.:-1.;
  vec2 q=vec2(cell.x*side,cell.y);
  float offset=3.2*sin(bank*4.46);
  float height=2.7*puff(q,vec2(-.8,0.),vec2(13.4,3.7));
  height=max(height,7.2*puff(q,vec2(-4.7+offset,-.1),vec2(5.6,4.1)));
  height=max(height,4.6*puff(q,vec2(-10.2,.61),vec2(3.65,3.31)));
  height=max(height,4.9*puff(q,vec2(1.4+offset,.55),vec2(3.76,3.31)));
  height=max(height,3.1*puff(q,vec2(7.4,1.11),vec2(3.51,2.57)));
  float t=fract(bank*.618);
  float top=floor(height*mix(1.,.76,t)+.24+.61*seed);
  float flake=1.-step(1.,top);
  if(flake>0. && (seed<.947||q.x<-6.)){
    P=vec3(-12.,0.,0.);
    return;
  }
  float bottom=floor(.29+height*.132+.25*sin(.63*q.x+bank)+.25*seed);
  float headroom=skyRoom();
  float pitch=mix(.0168,.00645,portrait)*mix(1.,.744+.256*headroom,portrait);
  pitch*=farBank?.474:(left?1.01:.903);
  vec2 anchor=bank==0.?vec2(.086,.286):bank==1.?vec2(.934,.239):
              bank==2.?vec2(.238,.157):vec2(.839,.337);
  vec2 narrow=bank==0.?vec2(.095,.211):bank==1.?vec2(.944,.199):
              bank==2.?vec2(.371,.14):vec2(.805,.265);
  narrow.y=mix(narrow.y*.781+.013,narrow.y,headroom);
  anchor=mix(anchor,narrow,portrait);
  float depth=farBank?-.65:(left?-.25:-.36);
  float layer=farBank?.36:1.;
  vec2 edge=pixelBox().xz;
  vec3 box=vec3(cell.x+edge.x,mix(-top,bottom,step(.5,uv.y)),cell.y+edge.y);
  // Small fragments break away from the leading edge. They respond
  // to the pointer independently of the connected mass.
  if(flake>0.){
    float drift=hash(id+761.);
    box=vec3(cell.x+side*3.,2.-8.*drift,cell.y)
      +vec3(edge.x,step(.5,uv.y)-.5,edge.y)*(.38+.45*hash(id+115.));
    box.x+=side*(.57+1.7*drift)*pulse;
  }
  float lift=nearEye(at(anchor.x,anchor.y,0.)+pitch*box,.25);
  box.xz=rot(side*.22+.068*eye.x)*box.xz;
  box.yz=rot(.145-.053*eye.y)*box.yz;
  box.y-=.75*lift+.432*pulse+flake*(1.96*lift+eye.y);
  uv.y=mix(0.,top+bottom,step(.5,uv.y));
  // Distant banks have very little apparent motion.
  P=skyPosition(anchor,depth,pitch*box,vec2(.034*layer*(1.-.63*portrait)));
  float volume=top/7.;
  float glow=bell((q.x-3.+7.*eye.x)*.188);
  col=vec3(.163+.077*seed+.116*glow,volume,flake);
  gloss=layer;
  metal=-1.;
}
// One column through the hull per pixel. Fins, engine pod, cabin and
// windows live at different depths, so the nose can turn into the light.
void airship(){
  vec2 q=vec2(mod(id,39.)-19.,floor(id/39.)-10.);
  float x=q.x;
  float y=q.y;
  float h=y+1.;
  float body=1.-sq((x-2.)/16.48)-sq(h/(6.18+.052*x));
  float halfDepth=.77;
  float ink=.42;
  if(body>0.){
    halfDepth=floor(sqrt(body)*6.2)+.5;
    float rib=step(.83,fract((x+sq(h*.236)*sign(x-2.))*.19));
    float polish=bell((h+3.)*.79)*(.52+.46*bell((x-6.)*.142));
    ink=.526-.048*h+.057*hash(id+19.)+.28*polish-.193*rib;
    if(h==1.)ink=.194;
    if(h==2.&&x>-10.&&x<15.) ink=mod(x,2.)==0.?1.:.238;
    if(x==18.&&h==0.) ink=1.;
  }else if(x<=-9.&&x>=-17.&&abs(h)<=min(8.,-x*.59)&&abs(h)>=-x-16.){
    // Stepped tail vanes, with an inset stripe on the tips.
    ink=abs(h)>6.?.84:.411;
  }else if((h==8.||h==7.)&&(x==-3.||x==6.)){
    ink=.427;
  }else if(h==9.&&x>=-5.&&x<=8.){
    halfDepth=1.78;
    ink=.67;
  }else if(h>9.&&h<=11.&&x>=-4.&&x<=(h==10.?7.:6.)){
    halfDepth=1.59;
    ink=h==10.&&mod(x,3.)!=1.?.978:.352;
  }else if(x<=-17.&&abs(h)<=(x==-19.?2.:0.)){
    ink=.66;
  }else{
    P=vec3(-12.,0.,0.);
    return;
  }
  if(x<-10.&&abs(h)<1.5){
    halfDepth=4.5;
    ink=h==0.?.33:.61;
  }
  float room=skyRoom();
  float scale=mix(.00465,.00218*(.75+.25*room),portrait);
  vec2 center=mix(vec2(.124,.384),vec2(.364,.164+.078*room),portrait);
  vec3 p=vec3(q,0.)+pixelBox()*vec3(1.,1.,halfDepth*2.);
  float lift=nearEye(at(center.x,center.y,0.),.224);
  p.xz=rot(.179+.201*eye.x)*p.xz;
  p.yz=rot(-.125+.089*eye.y)*p.yz;
  p.xy=rot(-.084-.049*eye.y+.07*pulse)*p.xy;
  p.y-=lift*2.+.95*pulse;
  center.y+=.045*(1.-smoothstep(.08,.94,entrance));
  P=skyPosition(center,.037,p*scale,vec2(.036,.013)*(1.-.612*portrait));
  col=vec3(ink);
  metal=-1.;
}
// The two wings turn independently around a common breast.
void flock(){
  float i=floor(id/9.);
  float wing=mod(id,9.)-4.;
  float along=abs(wing);
  float d=i-2.;
  float pitch=mix(.004,.00171,portrait)*(.78+.32*hash(i+1.));
  vec2 point=vec2(.781-.032*abs(d)-.011*hash(i),.199+.026*d+.013*hash(i+3.));
  vec2 small=vec2(.702-.054*abs(d),.159+.016*d+.039*skyRoom());
  point=mix(point,small,portrait);
  float flap=.85*sin(3.7*i+4.*eye.x+2.*eye.y)+.62*pulse;
  float rise=along*(1.56+flap-.315*along);
  vec3 bird=vec3(wing,-round(rise),along*.34)+pixelBox()*vec3(1.,1.11,1.2);
  bird.xy=rot(.42*(hash(i+5.)-.5))*bird.xy;
  bird.y-=nearEye(at(point.x,point.y,0.),.26)*(2.1+3.*hash(i));
  P=skyPosition(point,-.116,bird*pitch,vec2(.023,.013)*(1.-.53*portrait));
  col=vec3(.725+.24*hash(i));
  metal=-1.;
}
// The stepped rim, spokes and twelve hanging cars share one axle.
// Each pivot follows the wheel while its cabin stays vertical.
void wheel(){
  vec3 cube=pixelBox();
  vec2 center=mix(vec2(.862,.751),vec2(.602,.872),portrait);
  float radius=mix(.082,.043,portrait);
  float reveal=smoothstep(.19,.88,entrance);
  float spin=.42*eye.x-.12*eye.y+.27*pulse-.38*(1.-reveal);
  float partIndex=mod(id,12.);
  vec2 axis=circle(partIndex*TAU/12.+spin);
  vec3 p;
  float ink;
  if(id<112.){
    vec2 rim=round(circle(id*TAU/112.+spin)*19.);
    p=vec3(rim,0.)+cube*vec3(1.42,1.42,1.68);
    ink=mod(id,4.)==0.?.986:.606;
  }else if(id<124.){
    p.z=cube.z*.67;
    p.xy=axis*9.46+mat2(axis,vec2(-axis.y,axis.x))*(cube.xy*vec2(18.75,.46));
    ink=.49;
  }else if(id<160.){
    float level=floor((id-124.)/12.);
    vec3 size=level==0.?vec3(.44,2.8,.49):
      level==1.?vec3(3.1,1.95,2.):vec3(3.,1.25,1.71);
    p=vec3(axis*19.,1.93)+size*cube;
    p.y+=level==0.?1.23:level==1.?2.47:3.98;
    ink=level==1.?1.:.57;
    if(level==1.&&mod(partIndex,3.)==0.)ink=.718;
  }else if(id<162.){
    float side=id==160.?1.:-1.;
    p=vec3(0.,0.,3.18)+cube*vec3(1.14,35.,1.35);
    p.x+=side*(p.y+17.5)*.338;
    p.y+=17.5;
    ink=.512;
  }else if(id<165.){
    vec2 hub=id==162.?vec2(4.64,2.88):id==163.?vec2(2.88,4.64):vec2(2.24);
    p=cube*vec3(hub,id==164.?9.6:8.5);
    ink=id==164.?1.:.527;
  }else if(id<167.){
    float roof=step(165.5,id);
    p=cube*vec3(28.+2.*roof,32.-30.*roof,9.+roof);
    p.y+=50.-15.*roof;
    ink=.283+.28*roof;
  }else{
    p=cube*vec3(2.8,1.59,10.1);
    p.xy+=vec2((id-168.)*6.,37.54);
    ink=.933;
  }
  p.xz=rot(-.417+.186*eye.x)*p.xz;
  p.yz=rot(-.124+.046*eye.y)*p.yz;
  // Raise the axle from the foot of the supports, keeping the rim circular.
  center.y+=(1.-reveal)*35.*radius/19.;
  vec3 axle=skyPosition(center,.178,vec3(0.),vec2(.034,.019)*(1.-.61*portrait));
  P=axle+p*radius*reveal/19.;
  #ifdef CITY_LIGHT
  if(tipLight.z>0.){
    // One footprint for the wheel and its supports, in the same cropped
    // projection as the model. All cars remain lit as they rotate away.
    vec2 hub=projectLot(axle);
    float reach=radius*reveal*css.y/(1.-.29*axle.z);
    wheelReveal=revealAt(hub+vec2(0.,1.17*reach),hub,reach);
  }
  #endif
  col=vec3(ink);
  metal=-1.;
}
// Stilt-mounted reservoirs use the same roof positions as the spires.
void tank(){
  float i=mod(id*167.+123.,704.);
  vec3 size;
  vec3 base=lot(i,size);
  float s=round(uv.y*10.);
  float radius=s<2.?.258:s<4.?.632:s<6.?.553:s<8.?.663:s<9.?.483:s<10.?.307:0.;
  float level=s<1.?0.:s<3.?.55:s<5.?.72:s<7.?1.61:s<9.?1.74:s<10.?1.91:2.04;
  vec2 cap=circle(uv.x*TAU)*radius;
  float unit=size.x*(1.+.227*hash(i+27.));
  P=base+axon(vec3(0.,-size.y,0.)+unit*vec3(cap.x,-level,cap.y));
  col=vec3(s<3.?.322:s<5.?.62:s<7.?.49:s<9.?.69:.386);
  metal=-1.;
}
// One strip of blocks per row. The night crop cuts the far side into
// a crescent. By day the same place in the sky holds the full sun.
void skylight(){
  float y=id-12.;
  float extent=round(sqrt(156.25-y*y));
  float cut=round(sqrt(max(0.,151.-sq(y+2.))));
  float right=dark>.5?clamp(5.-cut,-extent,extent):extent;
  float width=right+extent;
  vec3 p=pixelBox()*vec3(width,1.,2.);
  p.xy+=vec2(.5*(right-extent),y);
  vec2 center=mix(vec2(.853,.164),vec2(.815,.13+.024*skyRoom()),portrait);
  P=skyPosition(center,-.897,p*mix(.00616,.00264,portrait),vec2(.006));
  col=vec3(.841-.007*id);
  metal=-1.;
}
void model(){
  float a=uv.x*TAU;
  float s=uv.y;
  vec3 size;
  if(part==0){
    vec3 base=lot(id,size);
    float row=round(s*10.);
    float crown=step(.55,hash(id+35.));
    float h=row==0.?0.:row<3.?.74:row<5.?.83:row<7.?.91:row<9.?.95:1.;
    float cap=row<2.?1.:row<4.?.89:row<6.?.744:row<8.?.628:.45;
    cap=mix(cap,row<8.?1.:.86,crown);
    vec2 offset=corner(a)*(cap*step(row,9.));
    P=base+axon(size*vec3(offset.x,-h,offset.y));
    // Each floor keeps its physical height across the setbacks.
    uv.y=h;
    col=mix(vec3(.094,.126,.208),vec3(.29,.38,.443),hash(id+725.));
    metal=.74;
    gloss=.59;
  }else if(part==1){
    float i=mod(id*79.+11.,704.);
    vec3 base=lot(i,size);
    vec2 offset=corner(a)*(.209+.14*hash(i+19.))*step(s,.75);
    vec2 inset=vec2(hash(i+89.),hash(i+6.))*.57-.285;
    vec3 block=vec3(offset.x+inset.x,-1.,offset.y+inset.y)*size;
    block.y-=min(s*2.,1.)*(.004+.024*hash(i+852.))*(1.-.66*portrait)*growth;
    P=base+axon(block);
    col=vec3(.34,.382,.46);
    gloss=.62;
  }else if(part==2){
    float i=id<2.?landmark(id):mod(125.*id+65.,704.);
    vec2 ring=circle(a)*(.00122-.001*s)*(1.-.48*portrait);
    P=spire(i,s);
    P+=axon(vec3(ring.x,0.,ring.y)*growth);
    col=mix(cool,warm,hash(i+2.));
    energy=.06+.65*step(.95,s);
  }else if(part==3){
    cloudBank();
  }else if(part==4){
    airship();
  }else if(part==5){
    flock();
  }else if(part==6){
    wheel();
  }else if(part==7){
    tank();
  }else{
    skylight();
  }
}
`,
        finish: `
  if(part==0){
    float row=floor(id/64.);
    float building=hash(id+47.);
    vec2 panes=vec2(3.+floor(5.*building),11.+floor(hash(id+193.)*31.));
    float wall=floor(uv.x*4.);
    vec2 q=vec2(fract(uv.x*4.),uv.y)*panes;
    vec2 cell=floor(q);
    float seed=hash(id*23.+wall*11.+cell.x*5.7+cell.y*8.17);
    float level=hash(id*49.+cell.y*1.618);
    float district=bell((vP.x/aspect-.478*eye.x)*10.);
    float power=step(.78-.196*district-.071*level-.037*pulse,seed);
    // Fa\xE7ades resolve into square pixels, then a distance-filtered glow.
    float halfWidth=mix(.268,.363,step(.7,building));
    float pane=bars(q.x-.5,halfWidth)*bars(q.y-.5,.274);
    float floorSeam=bars(q.y,.042);
    float corner=line(fract(uv.x*4.)-.5,.49);
    float beacon=step(.91,level)*step(.62,uv.y);
    float depth=.46+.515*row*.1;
    float light=power*(.262+.836*seed*seed)+.262*beacon;
    float station=step(.963,seed)*(.48+.19*level);
    vec3 windowTint=mix(cool,warm,step(.59,hash(id*4.1+cell.x+level)));
    float grazing=sat(dot(N,normalize(vec3(-.61,-.21,.43))));
    vec3 body=coat()*.513+col*(.286+.42*grazing);
    body+=.085*grazing*grazing;
    if(abs(N.y)>.73){
      body=body*.66+.14*(.6+building);
    } else {
      body+=.064*floorSeam+.24*(1.-corner);
      body+=windowTint*pane*(.064+light*(.948+.74*district)+station);
    }
    // Light climbs the glass with a narrow lead line and a slower wake.
    if(reveal>.001){
      float phase=fract(.21*LIGHT_WAVE.w+.29*building-.34*(1.-reveal));
      float stripe=bell((uv.y-1.48*phase+.2)*9.);
      float edge=1.-smoothstep(.0,.065,min(fract(uv.x*4.),1.-fract(uv.x*4.)));
      float rim=max(edge*.55,step(.985,uv.y)*.68);
      body+=vec3(.87,.96,1.)*tipLight.z*reveal*
        (.36*rim+.31*stripe+.13*pane*(.5+level)+.13*floorSeam);
    }
    vec3 fog=mix(vec3(.405,.433,.497),vec3(.081,.097,.136),dark);
    col=mix(fog,body,depth)+.097*(1.-dark);
    metal=-1.;
  }else if(part==3){
    // Resolve individual square facets within the taller columns.
    float rim=sat(dot(N,normalize(vec3(.62-.31*eye.x,-.57,.433))));
    float front=sat(N.z);
    float under=smoothstep(.69,.91,N.y);
    float cell=hash(id+floor(uv.y)*.3763);
    float shelf=1.-step(1.,uv.y);
    float crest=col.y;
    float flake=col.z;
    float facing=sat(-sign(vP.x)*N.x);
    float noise=.083*hash(floor(id*.71))+.153*cell;
    float key=.163*rim+.092*front+.159*facing+.164*crest;
    float edge=shelf*(.208+.101*cell)+.114*pow(cell,6.);
    float light=col.x+key+noise-.137*under+edge;
    float paper=.33+.44*key+.291*under+.617*noise+.36*edge;
    col=mix(cool,vec3(1.),.694+.27*rim)*mix(paper,light,dark);
    alpha=mix(.694,.916,gloss)*(1.-.168*flake);
  }else{
    float value=col.x;
    float silver=sat(dot(N,normalize(vec3(.42-.43*eye.x,-.66,.54))));
    float face=abs(N.z);
    float shine=.046+.18*silver+.12*face;
    float bright=step(.89,value);
    float enamel=mix(.128+.73*value,.084+.69*value,face)+shine;
    float day=.92-.693*value+.13*silver;
    col=mix(cool,warm,bright*.66+.21)*mix(day,enamel,dark)+.061*bright;
    if(part==4){
      float ink=.99-.89*value+.046*silver;
      col=vec3(mix(ink,.859*value+.56*shine+.088,dark));
    }else if(part==5){
      alpha=.913;
    }else if(part==6){
      col=mix(vec3(.82-.773*value),col+.032,dark);
      // Preserve the enamel under the window highlights of the city print.
      float lamp=step(.89,value);
      float enamelValue=mix(.31,.53,dark)+.095*silver+.065*lamp;
      col=mix(col,vec3(enamelValue),reveal*tipLight.z);
    }else if(part==8){
      col=vec3(mix(.183,1.,dark)*value);
    }
  }
`,
        particles: `
  if(id<104.){
    float i=id<2.?landmark(id):mod(125.*id+65.,704.);
    P=spire(i,1.);
    col=mix(cool,warm,hash(i+2.));
    sprite=id<2.?3.:1.;
    radius=(id<2.?216.:12.+uv.x*39.)*(1.-.31*portrait);
    alpha=(id<2.?.88:.39)*smoothstep(.58,1.,growth);
  }else{
    // Neighbourhood lighting stays attached to the lots, never to the sky.
    float i=floor(uv.x*704.);
    vec3 size;
    vec3 base=lot(i,size);
    P=base+axon(vec3(.94*size.x,(uv.y*.61-.8)*size.y,.89*size.z));
    float near=nearEye(P,.232);
    col=mix(cool,warm,hash(id+87.));
    alpha=(.21+.31*uv.y+.22*near)*growth;
    radius=(1.2+2.4*uv.y)*(1.+.44*near);
  }
`
      };
      CityModel_default = cityModel;
    }
  });

  // PixelCity/pixel-city-background/src/models/ScrollCityModel.js
  var scrollCityModel;
  var init_ScrollCityModel = __esm({
    "PixelCity/pixel-city-background/src/models/ScrollCityModel.js"() {
      init_CityModel();
      scrollCityModel = {
        ...CityModel_default,
        model: `
#define CITY_LIGHT
float lotReveal=0.;
float wheelReveal=0.;
vec2 projectLot(vec3 p){
  vec2 screen=p.xy+vec2(eye.x,-eye.y)*(.012+.105*p.z);
  return (screen/(1.-.29*p.z)/vec2(aspect,1.)+.5)*css;
}
#define model buildCityBase
${CityModel_default.model}
#undef model

void animateCityScene(){
  float crop=-areas[4].x;
  panorama=step(.001,crop);
  buildCityBase();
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
  animateCityScene();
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
    animateCityScene();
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
  ${CityModel_default.particles}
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
  `
      };
    }
  });

  // PixelCity/pixel-city-background/src/renderers/ScrollCityRenderer.js
  var ScrollCityRenderer_exports = {};
  __export(ScrollCityRenderer_exports, {
    createScrollCityRenderer: () => createScrollCityRenderer
  });
  var createScrollCityRenderer;
  var init_ScrollCityRenderer = __esm({
    "PixelCity/pixel-city-background/src/renderers/ScrollCityRenderer.js"() {
      init_CinemaRenderer();
      init_ScrollCityModel();
      createScrollCityRenderer = function(gl) {
        let cityRenderer = createCinemaRenderer(gl, scrollCityModel);
        if (!cityRenderer) {
          return null;
        }
        let captureFbo = gl.createFramebuffer(), captureTexture = gl.createTexture();
        if (!captureFbo || !captureTexture) {
          gl.deleteFramebuffer(captureFbo);
          gl.deleteTexture(captureTexture);
          cityRenderer.dispose();
          return null;
        }
        let textureWidth = 0, textureHeight = 0, lastAreas = null;
        return {
          photograph: cityRenderer.photograph,
          draw(cssWidth, cssHeight, blockTop, blockHeight, areas, eyeX, eyeY, focus, dark, pulse, entrance, dispersion2, prism) {
            if (Math.abs(dispersion2) >= 1) {
              return true;
            }
            let drawingWidth = gl.drawingBufferWidth, drawingHeight = gl.drawingBufferHeight;
            if (lastAreas !== areas || Math.abs(areas[17] - dispersion2) > 1e-4) {
              if (areas[17] = dispersion2, !cityRenderer.resize(drawingWidth, drawingHeight, cssWidth, blockHeight, areas)) {
                return false;
              }
              lastAreas = areas;
            }
            cityRenderer.draw(eyeX, eyeY, focus, dark, true, pulse, entrance, prism);
            let cropBottom = Math.round(drawingHeight * (1 - (blockTop + blockHeight) / cssHeight)), cropTop = Math.round(drawingHeight * (1 - blockTop / cssHeight));
            if (0 === cropBottom && cropTop === drawingHeight) {
              return true;
            }
            if (gl.bindTexture(gl.TEXTURE_2D, captureTexture), textureWidth !== drawingWidth || textureHeight !== drawingHeight) {
              gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGBA8,
                drawingWidth,
                drawingHeight,
                0,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                null
              );
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
              gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
              gl.bindFramebuffer(gl.FRAMEBUFFER, captureFbo);
              gl.framebufferTexture2D(
                gl.FRAMEBUFFER,
                gl.COLOR_ATTACHMENT0,
                gl.TEXTURE_2D,
                captureTexture,
                0
              );
              let complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
              if (gl.bindFramebuffer(gl.FRAMEBUFFER, null), !complete) {
                return false;
              }
              textureWidth = drawingWidth;
              textureHeight = drawingHeight;
            }
            gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, drawingWidth, drawingHeight);
            gl.bindTexture(gl.TEXTURE_2D, null);
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.bindFramebuffer(gl.READ_FRAMEBUFFER, captureFbo);
            gl.blitFramebuffer(
              0,
              0,
              drawingWidth,
              drawingHeight,
              0,
              cropBottom,
              drawingWidth,
              cropTop,
              gl.COLOR_BUFFER_BIT,
              gl.LINEAR
            );
            gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
            return true;
          },
          dispose() {
            gl.deleteTexture(captureTexture);
            gl.deleteFramebuffer(captureFbo);
            cityRenderer.dispose();
          }
        };
      };
    }
  });

  // PixelCity/pixel-city-background/src/renderers/LandscapeRenderer.js
  var LandscapeRenderer_exports = {};
  __export(LandscapeRenderer_exports, {
    createLandscapeRenderer: () => createLandscapeRenderer
  });
  function drawSkyline(model, baseY, plane, ink, scale) {
    let width = model.width, rand = model.random, unit = scale * model.unit, pitch = 24 * unit;
    model.plane = plane;
    for (let x = -80; x < width + 70; x += pitch) {
      let centerDist = 2 * Math.abs(x / width - 0.5), heightFactor = 0.69 * bell((centerDist - 0.86) * 6) + 0.39 * centerDist, height = snap(
        unit * (25 + (rand() ** 2 * 0.76 + 0.48) * 235 * heightFactor + 52 * rand()),
        6
      ), boxWidth = unit * (16 + 24 * rand()), boxDepth = ink * (0.733 + 0.339 * rand()), topY = baseY - height;
      model.rig(Rig.building, x + boxWidth / 2, baseY, boxWidth);
      model.box(x, topY, boxWidth, height, boxDepth, 13 * unit);
      model.box(
        x,
        topY,
        Math.max(2.4 * unit, 0.16 * boxWidth),
        height,
        1.16 * boxDepth,
        5 * unit
      );
      model.box(
        x + 0.81 * boxWidth,
        topY,
        Math.max(2.2 * unit, 0.19 * boxWidth),
        height,
        0.8 * boxDepth,
        8 * unit
      );
      model.box(
        x - 1.4 * unit,
        topY,
        boxWidth + 2.8 * unit,
        3.2 * unit,
        0.9 * boxDepth,
        15 * unit
      );
      for (let colX = 0; colX < boxWidth / unit - 6; colX += 7) {
        for (let rowY = 6; rowY < height / unit - 6; rowY += 11) {
          if (rand() > 0.54) {
            continue;
          }
          let isLitWindow = rand() > 0.84;
          model.box(
            x + (colX + 3) * unit,
            topY + rowY * unit,
            3.4 * unit,
            5 * unit,
            isLitWindow ? -0.826 : 0.32 * boxDepth,
            unit,
            isLitWindow ? 0.78 : 0.61
          );
        }
      }
      let roofTop = topY, roofX = x, roofWidth = boxWidth, tiers = 1 + Number(rand() > 0.4) + Number(rand() > 0.74);
      for (let tier = 0; tier < tiers; tier++) {
        let setback = roofWidth * (0.11 + 0.08 * rand()), tierHeight = Math.max(5 * unit, height * (0.075 + 0.065 * rand()) / (1 + 0.5 * tier));
        roofX += setback;
        roofWidth -= 2 * setback;
        roofTop -= tierHeight;
        model.box(
          roofX,
          roofTop,
          roofWidth,
          tierHeight + 1,
          boxDepth * (1.01 + 0.05 * tier),
          unit * (11 - 2 * tier)
        );
        model.box(
          roofX - 1.2 * unit,
          roofTop,
          roofWidth + 2.4 * unit,
          2.6 * unit,
          0.88 * boxDepth,
          unit * (13 - 2 * tier)
        );
        model.box(
          roofX + 0.22 * roofWidth,
          roofTop + 4 * unit,
          0.5 * roofWidth,
          2.2 * unit,
          0.55 * boxDepth,
          3 * unit
        );
      }
      let capWidth = 0.58 * roofWidth, capX = roofX + (roofWidth - capWidth) * 0.5;
      if (model.box(capX, roofTop - 6 * unit, capWidth, 7 * unit, 0.93 * boxDepth, 9 * unit), model.box(
        capX - unit,
        roofTop - 7 * unit,
        capWidth + 2 * unit,
        2 * unit,
        0.78 * boxDepth,
        10 * unit
      ), rand() > 0.48 && (model.box(
        capX + 0.2 * capWidth,
        roofTop - 13 * unit,
        0.44 * capWidth,
        6 * unit,
        1.06 * boxDepth,
        6 * unit
      ), model.box(
        capX + 0.16 * capWidth,
        roofTop - 14 * unit,
        0.52 * capWidth,
        1.8 * unit,
        0.84 * boxDepth,
        7 * unit
      )), rand() > 0.56) {
        let antennaX = roofX + roofWidth * (0.34 + 0.3 * rand()), antennaHeight = (20 + 32 * rand()) * unit;
        model.box(
          antennaX,
          roofTop - antennaHeight - 6 * unit,
          2 * unit,
          antennaHeight,
          0.92 * boxDepth,
          unit
        );
        model.box(
          antennaX - 3 * unit,
          roofTop - 0.62 * antennaHeight,
          8 * unit,
          1.8 * unit,
          0.86 * boxDepth,
          unit
        );
        model.moving(Motion.glint, 0.1 * x);
        model.box(
          antennaX - unit,
          roofTop - antennaHeight - 8 * unit,
          4 * unit,
          3 * unit,
          -0.93,
          1
        );
        model.still();
      }
    }
    model.rig();
  }
  function drawSuspensionCable(model, startX, endX, startY, endY, sag, scale) {
    let span = endX - startX, coshK = startY !== endY || model.stacked ? 0.75 : 2.46, norm = Math.cosh(coshK) - 1;
    for (let dx = 0; dx <= span; dx += 3) {
      let u = dx / span, arch = 1 - (Math.cosh((1 - 2 * u) * coshK) - 1) / norm, y = startY + (endY - startY) * u + sag * arch;
      model.box(startX + dx, y, 3.52, 4.2 * scale, 0.587, 3 * scale);
      model.box(startX + dx, y + 9 * scale, 3.64, 2.6 * scale, 0.419, 2 * scale);
      if (Math.round(dx / 3) % 9 == 0) {
        model.box(startX + dx, y, 2.7 * scale, 645 - y, 0.371, 1.7 * scale);
      }
    }
  }
  function drawBridgeTower(model, x, topY, scale) {
    let rand = model.random, towerHeight = 765 - topY, courseStep = 29 * scale;
    for (let leg = 0; leg < 2; leg++) {
      let legX = x + 36 * leg * scale, legTop = topY - 18 * leg * scale, legBottom = legTop + towerHeight;
      model.box(legX - 12 * scale, legTop - 8, 23 * scale, 13 * scale, 0.481, 11 * scale);
      model.box(legX - 7 * scale, legTop - 16, 15 * scale, 9 * scale, 0.626, 8 * scale);
      model.box(
        legX - 4 * scale,
        legTop - 22,
        6 * scale,
        6 * scale,
        -0.93,
        3 * scale,
        1,
        1,
        1 === leg ? Material.lamp : Material.metal
      );
      let course = 0;
      for (let y = legTop; y < legBottom - 2; y += courseStep, course++) {
        let segHeight = Math.min(courseStep + 1.5, legBottom - y);
        model.box(legX - 12 * scale, y, 26 * scale, segHeight, 0.549, 13 * scale);
        model.box(
          legX - 9 * scale,
          y + 2.6 * scale,
          6 * scale,
          Math.max(2, segHeight - 5 * scale),
          0.332,
          3 * scale
        );
        model.box(
          legX + 6.5 * scale,
          y + 2 * scale,
          5.5 * scale,
          Math.max(2, segHeight - 4 * scale),
          0.635,
          7 * scale
        );
        model.box(
          legX - 14 * scale,
          y + segHeight - 3.4 * scale,
          30 * scale,
          4.4 * scale,
          0.664,
          15 * scale
        );
        model.box(legX - 11 * scale, y, 24 * scale, 2.6 * scale, 0.44, 10 * scale);
        if (course % 2 == 0) {
          model.box(legX - 3 * scale, y + 9 * scale, 2.4 * scale, 4 * scale, 0.3, 2 * scale);
        }
      }
      model.box(legX - 15 * scale, legTop + 5 * scale, 31 * scale, 8 * scale, 0.664, 14 * scale);
    }
    let beamRatios = [0.08, 0.274, 0.47, 0.802];
    for (let k = 0; k < beamRatios.length; k++) {
      let beamY = topY + beamRatios[k] * towerHeight;
      if (model.box(x - 4 * scale, beamY, 42 * scale, 8.5 * scale, 0.58, 14 * scale), model.box(x - 4 * scale, beamY, 42 * scale, 2.4 * scale, 0.42, 7 * scale), model.box(x - scale, beamY + 8.5 * scale, 36 * scale, 2.8 * scale, 0.667, 9 * scale), k + 1 < beamRatios.length) {
        let nextBeamY = topY + beamRatios[k + 1] * towerHeight;
        model.line(
          x + 6 * scale,
          beamY + 9 * scale,
          x + 32 * scale,
          nextBeamY,
          3.3 * scale,
          0.61,
          9 * scale
        );
        model.line(
          x + 32 * scale,
          beamY + 9 * scale,
          x + 6 * scale,
          nextBeamY,
          3.3 * scale,
          0.44,
          6 * scale
        );
        model.box(x + 4 * scale, nextBeamY - 3 * scale, 30 * scale, 3.2 * scale, 0.52, 8 * scale);
      }
    }
    model.box(x - 24 * scale, 737, 86 * scale, 39, 0.57, 22);
    model.box(x - 30 * scale, 756, 98 * scale, 22, 0.666, 20);
    for (let ripple = 0; ripple < 18; ripple++) {
      model.moving(Motion.water, x + ripple, 9, 3);
      model.box(
        x + (rand() - 0.5) * 62 * scale,
        765 + 7 * ripple,
        18 + 61 * rand() * scale,
        4,
        0.29,
        3,
        0.68 - 0.028 * ripple
      );
    }
    model.still();
  }
  function drawSnowPeak(model, peakX, peakY, baseWidth, baseY, ink, seedOffset) {
    let rand = model.random, cell = model.compact ? 9 : ink > 0.4 ? 11 : 15, halfWidth = 0.5 * baseWidth, gridRadius = Math.ceil(halfWidth / cell), heightSpan = baseY - peakY, depthCells = Math.round(Math.min(26, 0.62 * halfWidth / cell));
    model.rig(Rig.summit, peakX, baseY, halfWidth);
    for (let iz = -Math.round(0.69 * depthCells); iz <= depthCells; iz++) {
      let nz = iz / depthCells, zOffset = iz * cell;
      for (let ix = -gridRadius; ix <= gridRadius; ix++) {
        let nx = ix / gridRadius, vx = peakX + (ix - 0.5) * cell, vnz = nx + 0.19 * nz + 0.036 * Math.sin(8.2 * nz), radius = Math.hypot(nx, 0.91 * nz), angle = Math.atan2(nz, nx), ridgeWave = Math.cos(7 * angle + seedOffset + 0.17 * Math.sin(11 * radius)), detailWave = Math.sin(14 * angle + seedOffset + 0.44 * Math.sin(6 * radius)), profile = radius * (0.96 + (0.11 * ridgeWave + 0.045 * detailWave + 0.037 * Math.sin(21 * angle + seedOffset)) + 0.089 * Math.sign(vnz)), terraceNoise = (11 * Math.sin(32 * nx + 6 * nz + seedOffset) + 7 * Math.cos(24 * nz - 11 * nx)) * clamp(6 * radius), surfaceY = snap(
          peakY + profile * heightSpan + terraceNoise + cell * rand() * 0.75,
          0.76 * cell
        );
        if (surfaceY >= baseY - 6) {
          continue;
        }
        let isSnowCap = surfaceY < peakY + heightSpan * (0.28 + 0.139 * ridgeWave + 0.071 * detailWave + 0.062 * rand()), columnInk = ink * (vnz > 0 ? 0.97 : 0.62) * (0.86 + 0.11 * detailWave + 0.18 * rand()) * (1 - 0.35 * clamp((radius - 0.4) * 1.7)), columnHeight = cell * (0.76 + 0.61 * rand());
        model.box(
          vx,
          surfaceY + 0.6 * columnHeight,
          cell + 1,
          baseY - surfaceY + cell,
          columnInk,
          cell + 1,
          1,
          zOffset,
          Material.stone
        );
        let topInk = isSnowCap ? columnInk * (0.24 + 0.24 * rand()) : 0.83 * columnInk;
        if (model.box(
          vx - 0.1,
          surfaceY,
          cell + 1.2,
          columnHeight,
          topInk,
          cell + 1.7,
          1,
          zOffset + 0.5,
          isSnowCap ? Material.snow : Material.stone
        ), rand() > 0.68) {
          let flakeSize = cell * (0.31 + 0.48 * rand());
          model.box(
            vx + rand() * (cell - flakeSize),
            surfaceY - 0.68 * flakeSize,
            flakeSize,
            flakeSize,
            0.79 * topInk,
            flakeSize,
            1,
            zOffset - rand() * (cell - flakeSize),
            Material.snow
          );
        }
      }
    }
    model.rig();
  }
  function drawForestRidge(model, side, profile, baseY, spanRatio, ink, treeHeight) {
    let rand = model.random;
    for (let i = -50; i < model.width * spanRatio; i += 10) {
      let u = i / (model.width * spanRatio), x = side < 0 ? i : model.width - i - 10, topY = snap(profile(u) + 8 * rand(), 6), shade = ink * (0.83 + 0.22 * rand() + 0.12 * Math.sin(0.033 * i)), bottomY = baseY + 7 * Math.cos(0.035 * i) + snap(8 * rand());
      model.box(x, topY, 10.75, bottomY - topY, shade, 9);
      for (let k = 0; k < 5; k++) {
        let ledgeY = topY + 14 * Math.floor(rand() * (baseY - topY) * 0.068);
        model.box(
          x,
          ledgeY,
          4 + 8 * rand(),
          Math.min(bottomY - ledgeY, 15 + 34 * rand()),
          shade * (0.61 + 0.32 * rand()),
          5,
          0.88
        );
      }
      model.box(x, topY, 11, 5 + 8 * rand(), 0.6 * shade, 9);
      if (bottomY < 870) {
        model.box(x - 2, bottomY - 7, 15, 7, 1.07 * shade, 5);
        model.reflection(x, bottomY, 10, 0.8 * shade);
      }
      if (0.73 > rand()) {
        model.pine(x, topY + 1, (0.3 + 0.95 * rand()) * treeHeight, 1.12 * shade);
      }
    }
  }
  function drawCableCar(model, offsetX, offsetY, scale) {
    let boxScaled = (dx, dy, width, height, ink, depth) => {
      model.box(dx * scale, dy * scale, width * scale, height * scale, ink, depth * scale);
    };
    model.moving(Motion.cable, offsetX, offsetY, offsetY < 0 ? 7 * scale : 0);
    boxScaled(-5, -3, 12, 6, 0.78, 3);
    boxScaled(-1, 0, 4, 26, 0.7, 3);
    boxScaled(-15, 21, 31, 5, 0.7, 4);
    boxScaled(-19, 26, 39, 22, 0.69, 9);
    boxScaled(-16, 48, 33, 5, 0.63, 8);
    boxScaled(-14, 53, 29, 2, 0.47, 5);
    for (let i = 0; i < 3; i++) {
      boxScaled(-16 + 12 * i, 29, 9, 11, 1 === i ? -0.91 : 0.12, 1.5);
    }
    boxScaled(-17, 43, 33, 2, 0.24, 1);
    model.box(
      12 * scale,
      42 * scale,
      4 * scale,
      3 * scale,
      -0.98,
      2 * scale,
      1,
      scale,
      Material.lamp
    );
    model.still();
  }
  function drawSailboat(model, originX, originY, scale, phase) {
    let boxAt = (dx, dy, width, height, ink, depth = 1) => {
      model.box(
        originX + dx * scale,
        originY + dy * scale,
        width * scale,
        height * scale,
        ink,
        depth * scale
      );
    };
    model.moving(Motion.float, phase, 18 * Math.sqrt(scale), 3 * scale);
    boxAt(-2, -91, 2, 89, 0.68, 2);
    boxAt(-37, -9, 73, 6, 0.591, 4);
    boxAt(-32, -3, 62, 5, 0.667, 3);
    boxAt(-26, 0, 52, 4, 0.568, 2);
    boxAt(-7, -94, 15, 4, 0.54);
    for (let i = 0; i < 23; i++) {
      let halfSpan = 1 + Math.floor(1.56 * i);
      boxAt(-halfSpan - 4, -86 + 3.1 * i, halfSpan, 3.8, 0.36 - 0.09 * Math.sin(0.13 * i), 2);
      if (i > 6) {
        boxAt(1, -86 + 3.1 * i, (i - 5) * 1.67, 3.6, 0.192, 2);
      }
    }
    boxAt(-18, -14, 33, 5, 0.385);
    for (let i = 0; i < 10; i++) {
      boxAt(-22 + 6 * Math.sin(i), 7 + 4 * i, 43 - 3 * i, 2, 0.18 - 0.013 * i);
    }
    model.still();
  }
  function drawWhaleFin(model, originX, originY, scale, dirX, dirY, rise, halfWidth, ink, phase, isFin = false) {
    let rand = model.random, length = Math.hypot(dirX, dirY), steps = Math.ceil(length);
    for (let stepIndex = 0; stepIndex <= steps; stepIndex++) {
      let t = stepIndex / steps, arch = rise * Math.sin(Math.PI * t), width = halfWidth * (0.6 * (1 - t) + 0.75 * Math.sin(t * Math.PI));
      for (let acrossIndex = -Math.floor(width); acrossIndex <= width; acrossIndex++) {
        let across = acrossIndex + arch, dx = dirX * t - dirY * across / length, dy = dirY * t + dirX * across / length, radial = Math.abs(acrossIndex) / Math.max(0.01, width);
        model.moving(Motion.whale, phase + (isFin ? 0 : dx / 149), model.unit, isFin ? t : 0);
        model.box(
          originX + snap(dx, 0.5) * scale,
          originY + snap(dy, 0.5) * scale,
          1.52 * scale,
          1.52 * scale,
          ink * (0.92 - 0.23 * radial + 0.12 * rand()),
          scale * (1.05 + 2 * (1 - radial)),
          1,
          model.z + scale * (isFin ? 8 * t : 0.26 * dx)
        );
      }
    }
  }
  function drawCottage(model, x, baseY, scale, ink) {
    model.box(x, baseY - 23 * scale, 51 * scale, 24 * scale, 0.55 * ink, 13 * scale);
    for (let tier = 0; tier < 5; tier++) {
      model.box(
        x + (3 * tier - 4) * scale,
        baseY - (26 + 3 * tier) * scale,
        (59 - 6 * tier) * scale,
        4 * scale,
        ink,
        14 * scale
      );
    }
    for (let windowOffset of (model.box(
      x + 35 * scale,
      baseY - 48 * scale,
      6 * scale,
      14 * scale,
      0.89 * ink,
      5 * scale
    ), model.box(x + 19 * scale, baseY - 16 * scale, 9 * scale, 17 * scale, ink, 3 * scale), [7, 32, 41]))
      model.box(x + windowOffset * scale, baseY - 15 * scale, 5 * scale, 8 * scale, -0.84, scale);
  }
  function drawIsland(model, centerX, baseY, scale, ink, theme) {
    let rand = model.random, unit = 10 * scale;
    model.rig(Rig.island, centerX, baseY, scale);
    model.material = Material.stone;
    for (let col = -24; col <= 24; col++) {
      let u = col / 24, x = centerX + unit * col, z = unit * (6 * Math.sqrt(1 - u * u) + 0.6 * Math.sin(7 * u));
      model.z = z;
      let depth = (37 + 151 * bell(2.29 * u) + 38 * rand() + 48 * bell((u + 0.51) * 7)) * Math.sqrt(1 - u * u), shade = ink * (0.67 + 0.16 * Math.sin(13 * u) + 0.26 * rand() + 0.135 * u), topY = baseY + (11 * Math.sin(5 * u) + snap(5 * rand(), 4) - 11 * u * u) * scale;
      model.box(x, topY, unit + 1, depth * scale, shade, 2 * z + unit);
      for (let tier = 0; tier < depth / 13; tier++) {
        let ledgeDepth = unit * (0.6 + 0.38 * Math.sin(3.12 * col + 0.21 * tier)), ledgeY = topY + 13 * tier * scale;
        model.box(
          x,
          ledgeY,
          0.96 * unit,
          Math.min(13 * scale, topY + depth * scale - ledgeY),
          shade * (0.87 + 0.16 * Math.cos(tier + 0.59 * col)),
          ledgeDepth,
          1,
          z + ledgeDepth
        );
      }
      for (let k = 0; k < 3; k++) {
        model.box(
          x,
          topY + depth * scale * 0.57 * rand(),
          0.52 * unit,
          (0.24 * depth * rand() + 4) * scale,
          0.788 * shade,
          0.53 * unit
        );
      }
      if (model.box(x, topY - 3 * scale, unit + 1, 17 * scale, 0.54 * shade, unit), model.box(x, topY - 5 * scale, unit + 1, 6 * scale, 0.33 * shade, unit), rand() > 0.38) {
        model.moving(Motion.float, 0.11 * col, 3, 12 * rand() + 4);
        let size = unit * (0.25 + rand());
        model.box(
          x,
          topY + depth * scale + (9 + 43 * rand()) * scale,
          size,
          size,
          0.83 * shade,
          0.92 * size
        );
        model.still();
      }
    }
    for (let sliceIndex = -23; sliceIndex <= 23; sliceIndex++) {
      let nz = sliceIndex / 24, vx = centerX + sliceIndex * unit, halfSpan = Math.round(6 * Math.sqrt(1 - nz * nz));
      for (let offsetRow = -halfSpan; offsetRow <= halfSpan; offsetRow++) {
        model.z = offsetRow * unit;
        let surfaceY = baseY + scale * (-55 + 1.27 * Math.max(0, offsetRow) ** 2 + 8 * nz * nz + 4 * Math.cos(1.2 * sliceIndex + offsetRow)), shade = ink * (0.46 + 0.18 * rand() + 0.09 * Math.sin(0.4 * sliceIndex + 0.6 * offsetRow));
        model.box(vx, surfaceY, unit + 0.83, baseY - surfaceY + 15 * scale, shade, unit + scale);
        model.box(
          vx,
          surfaceY - 2 * scale,
          unit + 0.88,
          4 * scale,
          0.69 * shade,
          unit + scale,
          1,
          model.z + scale
        );
        if (offsetRow < 0 && ("forest" === theme || Math.abs(nz) > 0.45) && rand() > 0.38) {
          model.pine(
            vx,
            surfaceY + 3 * scale,
            (22 + 68 * rand()) * scale,
            ink * (0.68 + 0.4 * rand())
          );
        }
      }
    }
    model.material = Material.block;
    model.z = 0;
    if ("town" === theme) {
      (function(model2, centerX2, baseY2, scale2, ink2) {
        let rand2 = model2.random, groundY = baseY2 - 49 * scale2;
        for (let i = 0; i < 12; i++) {
          let bx = centerX2 + (i - 6) * 21 * scale2, height = scale2 * (34 + 90 * rand2() + 121 * bell((i - 7) * 0.47)), topY = groundY - height, shade = ink2 * (0.713 + 0.25 * rand2()), hasSpire = 7 === i || 3 === i || 10 === i, depth = scale2 * (15 + 6 * Math.cos(2.4 * i)), zOffset = 6 * scale2 * Math.sin(1.6 * i);
          if (model2.moving(
            Motion.district,
            bx + 12 * scale2,
            groundY,
            height + (hasSpire ? 41 : 19) * scale2
          ), model2.box(bx, topY, 24 * scale2, height + 201 * scale2, shade, depth, 1, zOffset), model2.box(
            bx - scale2,
            topY,
            26 * scale2,
            3 * scale2,
            1.21 * shade,
            depth + scale2,
            1,
            zOffset + scale2
          ), model2.box(
            bx + 3 * scale2,
            topY - 9 * scale2,
            18 * scale2,
            10 * scale2,
            0.9 * shade,
            0.7 * depth,
            1,
            zOffset - scale2
          ), model2.box(
            bx + 6 * scale2,
            topY - 13 * scale2,
            12 * scale2,
            5 * scale2,
            1.05 * shade,
            0.52 * depth,
            1,
            zOffset - 2 * scale2
          ), hasSpire) {
            model2.box(
              bx + 10 * scale2,
              topY - 21 * scale2,
              5 * scale2,
              9 * scale2,
              1.13 * shade,
              6 * scale2,
              1,
              zOffset - 3 * scale2
            );
            model2.box(
              bx + 12 * scale2,
              topY - 38 * scale2,
              1.5 * scale2,
              19 * scale2,
              shade,
              scale2,
              1,
              zOffset - 4 * scale2
            );
            let isBeacon = model2.plane > 0.4 && 7 === i;
            model2.box(
              bx + 11 * scale2,
              topY - 40 * scale2,
              3.5 * scale2,
              3.5 * scale2,
              -0.94,
              2 * scale2,
              1,
              zOffset - 3 * scale2,
              isBeacon ? Material.lamp : Material.metal
            );
          }
          for (let floorIndex = 0; 12 * floorIndex * scale2 < height + 195 * scale2; floorIndex++) {
            let floorY = topY + (12 * floorIndex + 5) * scale2;
            for (let col = 0; col < 3; col++) {
              let randVal = rand2(), windowInk = randVal > 0.73 ? -0.87 : shade * (0.16 + 0.43 * randVal);
              model2.box(
                bx + (6.4 * col + 3) * scale2,
                floorY,
                3.5 * scale2,
                6 * scale2,
                windowInk,
                1.5 * scale2,
                0.92,
                zOffset + 0.9 * scale2
              );
            }
            if (floorIndex % 3 == 2) {
              model2.box(
                bx - scale2,
                floorY + 7 * scale2,
                26 * scale2,
                2 * scale2,
                1.12 * shade,
                depth + 2 * scale2,
                1,
                zOffset + 1.4 * scale2
              );
            }
          }
        }
        model2.still();
      })(model, centerX, baseY, scale, ink);
    } else if ("farm" === theme) {
      model.z = 18 * scale;
      drawCottage(model, centerX - 112 * scale, baseY - 44 * scale, 0.95 * scale, ink);
      model.z = 31 * scale;
      drawCottage(model, centerX + 63 * scale, baseY - 36 * scale, 1.21 * scale, ink);
      model.z = 8 * scale;
      (function(model2, centerX2, baseY2, scale2, ink2) {
        let rand2 = model2.random, groundY = baseY2 - 109 * scale2;
        for (let rowIndex = 0; rowIndex < 22; rowIndex++) {
          let rowWidth = scale2 * (24 + 0.87 * rowIndex);
          model2.box(
            centerX2 - 0.5 * rowWidth,
            groundY + 5 * rowIndex * scale2,
            rowWidth,
            5.65 * scale2,
            ink2 * (0.68 + 0.108 * rand2()),
            11 * scale2
          );
          let rowY = groundY + 5 * rowIndex * scale2;
          model2.box(
            centerX2 - 0.5 * rowWidth,
            rowY,
            0.14 * rowWidth,
            5.6 * scale2,
            0.53 * ink2,
            4 * scale2,
            1,
            model2.z + scale2
          );
          model2.box(
            centerX2 + 0.36 * rowWidth,
            rowY,
            0.14 * rowWidth,
            5.6 * scale2,
            0.91 * ink2,
            4 * scale2,
            1,
            model2.z + scale2
          );
          if (rowIndex % 6 == 0) {
            model2.box(
              centerX2 - 3 * scale2,
              rowY,
              8 * scale2,
              10 * scale2,
              ink2,
              3 * scale2,
              1,
              model2.z + scale2
            );
            model2.box(
              centerX2 - 2 * scale2,
              rowY + scale2,
              5 * scale2,
              7 * scale2,
              -0.87,
              2 * scale2,
              1,
              model2.z + 2 * scale2
            );
          }
        }
        for (let i = 0; i < 6; i++) {
          model2.box(
            centerX2 - (18 - 3 * i) * scale2,
            groundY - 4 * i * scale2,
            (36 - 6 * i) * scale2,
            4.42 * scale2,
            ink2,
            7 * scale2
          );
        }
        let hubY = groundY + 49 * scale2;
        model2.box(
          centerX2 - 24 * scale2,
          hubY,
          48 * scale2,
          6 * scale2,
          ink2,
          22 * scale2,
          1,
          model2.z + 8 * scale2
        );
        for (let slatIndex = -5; slatIndex <= 5; slatIndex++) {
          model2.box(
            centerX2 + (4.6 * slatIndex - 0.5) * scale2,
            hubY - 7 * scale2,
            1.35 * scale2,
            8 * scale2,
            ink2,
            scale2,
            1,
            model2.z + 8 * scale2
          );
        }
        model2.box(
          centerX2 - 24 * scale2,
          hubY - 8 * scale2,
          48 * scale2,
          1.65 * scale2,
          ink2,
          2 * scale2,
          1,
          model2.z + 8 * scale2
        );
        model2.box(
          centerX2 - 6 * scale2,
          baseY2 - 18 * scale2,
          12 * scale2,
          19 * scale2,
          1.25 * ink2,
          2 * scale2
        );
        let savedZ = model2.z;
        model2.z += 26 * scale2;
        model2.box(
          centerX2 - 5 * scale2,
          groundY - 5 * scale2,
          10 * scale2,
          10 * scale2,
          0.68,
          21 * scale2
        );
        let rotorAngle = rand2() * TAU;
        model2.moving(Motion.rotor, centerX2, groundY, 0.45 + 0.18 * rand2());
        for (let bladeIndex = 0; bladeIndex < 4; bladeIndex++) {
          let angle = rotorAngle + bladeIndex * TAU / 4;
          for (let segIndex = 0; segIndex < 27; segIndex++) {
            let dist = 3.6 * segIndex * scale2;
            for (let widthStep = 0; widthStep < (segIndex > 6 ? 4 : 1); widthStep++) {
              let wx = Math.cos(angle) * dist - Math.sin(angle) * widthStep * 3.8 * scale2, wy = Math.sin(angle) * dist + Math.cos(angle) * widthStep * 3.8 * scale2;
              model2.box(
                centerX2 + wx,
                groundY + wy,
                4.2 * scale2,
                4.2 * scale2,
                0 === widthStep || segIndex % 5 == 0 ? 1.21 * ink2 : 0.7 * ink2,
                3 * scale2
              );
            }
          }
        }
        model2.still();
        model2.z += 6 * scale2;
        model2.box(
          centerX2 - 6 * scale2,
          groundY - 6 * scale2,
          13 * scale2,
          13 * scale2,
          1.13 * ink2,
          7 * scale2
        );
        model2.box(
          centerX2 - 3 * scale2,
          groundY - 3 * scale2,
          5 * scale2,
          5 * scale2,
          -0.89,
          4 * scale2,
          1,
          model2.z + scale2,
          Material.lamp
        );
        model2.z = savedZ;
      })(model, centerX + 4 * scale, baseY - 48 * scale, 1.21 * scale, ink);
      model.z = 8 * unit;
      model.waterfall(centerX - 76 * scale, baseY - 7 * scale, baseY + 242 * scale, 26 * scale);
      model.waterfall(centerX - 42 * scale, baseY - 11 * scale, baseY + 186 * scale, 10 * scale);
    }
    model.z = 4.9 * unit;
    for (let treeIndex = 0; treeIndex < 13; treeIndex++) {
      let treeX = centerX + (treeIndex % 2 ? 1 : -1) * (116 + 65 * rand()) * scale;
      model.pine(
        treeX,
        baseY - 15 * scale,
        (24 + 39 * rand()) * scale,
        ink * (0.84 + 0.21 * rand())
      );
    }
    model.z = 0;
    model.rig();
  }
  function drawHotAirBalloon(model, x, y, scale, ink, phase) {
    model.rig(Rig.balloon, x, y, scale);
    model.moving(Motion.float, phase, 26 * scale, 16 * scale);
    for (let row = -9; row <= 13; row++) {
      let rowRadius = Math.round(
        Math.sqrt(Math.max(0, 92.16 - (row <= 0 ? row * row : row * row * 0.431)))
      );
      for (let col = -rowRadius; col <= rowRadius; col++) {
        let halfDepth = 4 * scale * Math.sqrt((rowRadius + 0.5) ** 2 - col * col), normDist = Math.abs(col) / rowRadius, bandInk = normDist > 0.66 ? 0.86 : normDist < 0.25 ? 1 : 0.53;
        model.box(
          x + 4 * col * scale,
          y + 4 * row * scale,
          4.3 * scale,
          4.3 * scale,
          ink * bandInk * (0.81 + 0.18 * (row + 9) / 22),
          2 * halfDepth,
          1,
          halfDepth
        );
      }
    }
    for (let side of (model.box(
      x - 8 * scale,
      y + 67 * scale,
      18 * scale,
      13 * scale,
      ink,
      4 * scale
    ), [-1, 1]))
      model.box(x + 7 * side * scale, y + 54 * scale, 2 * scale, 15 * scale, ink, scale);
    model.still();
    model.rig();
  }
  var entranceRevealGLSL, flightCarryGLSL, scatterGLSL, brushInteractionGLSL, clearanceGLSL, albedoGLSL, landscapeVertexShader, landscapeFragmentShader, landscapePrintFragmentShader, SCENE_BUILDERS, SCENE_LAMP_POSITIONS, CUBE_FACE_INDICES, createLandscapeRenderer;
  var init_LandscapeRenderer = __esm({
    "PixelCity/pixel-city-background/src/renderers/LandscapeRenderer.js"() {
      init_CinemaRenderer();
      init_CinemaShaders();
      init_CityModel();
      init_LandscapePrimitives();
      init_LandscapeTransition();
      init_PrismHover();
      init_ShaderProgramUtils();
      init_SilverPrintShaders();
      entranceRevealGLSL = `
  if(entrance<1.){
    float column=rig==${Rig.grove}?pivot.x:rect.x;
    float seed=hash(floor(column*.22)+floor(depth*997.));
    float wave=.5+.5*sin(.016*column+7.2*depth);
    float delay=.017+.036*seed+.086*wave+.061*depth;
    float bud=smoothstep(delay,delay+.56,entrance);
    float bed=depth>.75?946.:depth>.4?808.:748.;
    if(min(rect.z,rect.w)>113.){
      // The lake is one wide foundation. Only the ripples have edges.
      bud=smoothstep(.0,.32,entrance);
    }else if(kind==${Motion.water}){
      // Reflections spread sideways across the waterline.
      float wait=.32*abs(rect.x/W-.5)+.08*random;
      bud=smoothstep(wait,wait+.39,entrance);
      voxel.x=mix(center.x,voxel.x,bud);
    }else if(rig==${Rig.summit} || rig==${Rig.foothill}){
      // The cap and shaft of one column leave the same ledge together.
      bool summit=rig==${Rig.summit};
      float axis=summit?rect.x:pivot.x;
      float rim=summit?sat(abs(axis-pivot.x)/scale):sat(abs(axis/W-.5)*2.);
      float row=hash(floor(axis+.3)+depth*317.);
      float wait=(summit?.104:.022)+.109*(1.-rim)+.089*row;
      bud=smoothstep(wait,wait+.646,entrance);
      voxel.y=mix(summit?pivot.y:788.,voxel.y,bud);
    }else if(rig==${Rig.whale}){
      // The nose breaks the water first. Successive ribs rise out of
      // the wake, filling out in depth as the fins and flukes unfold.
      float along=sat((voxel.x-pivot.x)/scale+.38);
      float wait=.012+.226*along;
      bud=smoothstep(wait,wait+.737,entrance);
      float rib=voxel.y-pivot.y;
      voxel.y=mix(769.,pivot.y,bud)+rib*(.66+.34*bud);
      voxel.x+=(1.-bud)*scale*.088;
      voxel.z*=.52+.48*bud;
      // A few loose blocks on the back crest ahead of the body.
      if(c<0. && paint.z<.76*rect.z && random>.57){
        float crest=sin(PI*bud);
        voxel.xy+=crest*vec2(46.*(seed-.5),-82.*hash(instance+43.));
        opacity*=.52+.48*bud;
      }
      float waterline=704.+780.*smoothstep(.62,.89,entrance);
      opacity*=smoothstep(.0,13.,waterline-voxel.y);
    }else if(rig==${Rig.bridge}){
      // The piers rise from the water. Both halves of the deck and the
      // suspension meet in the middle before the train rolls into view.
      float pier=smoothstep(.018,.414,entrance);
      float upper=smoothstep(.113,.835,entrance);
      float radius=min(abs(center.x-pivot.x),abs(center.x-pivot.y));
      float span=sat(2.*radius/(pivot.y-pivot.x));
      float wait=.077+.49*span+.089*float(kind==${Motion.suspension});
      bud=depth>.51?pier:smoothstep(wait,wait+.197,entrance);
      if(kind==${Motion.train})bud=smoothstep(.744,.955,entrance);
      float beam=mix(765.,645.,pier);
      float height=voxel.y-645.;
      voxel.y=beam+height*(height<0.?upper:pier)*bud;
    }else if(rig==${Rig.island}){
      // A floating shelf forms at the rim. Basalt grows downwards and
      // the town, trees and mill rise from the opposite side.
      float side=sat(abs(rect.x-pivot.x)/(245.*scale));
      float wait=.012+.14*side+.083*seed;
      float rock=smoothstep(wait,wait+.535,entrance);
      float town=smoothstep(.236,.856,entrance);
      bool stone=int(surface.y)==${Material.stone};
      bud=stone?rock:town;
      if(kind==${Motion.district}){
        float start=.195+.148*hash(a);
        bud=smoothstep(start,start+.61,entrance);
      }
      if(kind==${Motion.fall} || kind==${Motion.spindrift})
        bud=smoothstep(.399,.918,entrance);
      voxel.y=mix(pivot.y,voxel.y,bud)+scale*137.*(1.-smoothstep(.0,.725,entrance));
    }else if(rig==${Rig.coast} || rig==${Rig.lighthouse}){
      float rock=smoothstep(.028,.514,entrance);
      float tower=smoothstep(.201,.907,entrance);
      bool shaft=rig==${Rig.lighthouse};
      bud=shaft?tower:rock;
      voxel.y=mix(791.,pivot.y,rock)+(voxel.y-pivot.y)*bud;
      if(kind==${Motion.beacon})opacity*=smoothstep(.79,.991,entrance);
    }else if(rig==${Rig.grove}){
      float root=mix(bed,pivot.y,bud);
      bud=smoothstep(delay+.136,delay+.75,entrance);
      voxel.y=root+(voxel.y-pivot.y)*bud;
      voxel.x=mix(pivot.x,voxel.x,smoothstep(.0,.37,bud));
    }else if(rig==${Rig.building}){
      float wait=.038+.188*hash(pivot.x+depth*307.)+.087*depth;
      bud=smoothstep(wait,wait+.636,entrance);
      voxel.y=mix(pivot.y,voxel.y,bud);
      voxel.x=mix(pivot.x,voxel.x,smoothstep(.0,.36,bud));
    }else if(rig==${Rig.cable}){
      bud=smoothstep(.283,.877,entrance);
      voxel.y=mix(817.,voxel.y,bud);
    }else if(rig==${Rig.cloud} || rig==${Rig.balloon}){
      bud=smoothstep(.046+.124*depth,.68+.2*depth,entrance);
      voxel.y=mix(pivot.y+66.*scale,voxel.y,bud);
    }else if(kind==${Motion.wing} || depth<.04 || kind==${Motion.float}){
      bud=smoothstep(.064,.671,entrance);
      voxel.y+=43.*(1.-bud);
    }else{
      voxel.y=mix(bed,voxel.y,bud);
    }
    opacity*=smoothstep(.0,.23,bud);
    if(flares)opacity*=smoothstep(.62,.95,entrance);
  }
`;
      flightCarryGLSL = `
uniform float phase;
uniform float progress;
uniform bool city;
uniform vec4 clearway; // end of open sky, start of left/right sky, gutter

void carry(vec2 anchor,vec3 corner) {
  float index=float(gl_InstanceID);
  float side=mod(index,2.);
  float seed=hash(index+741.);
  float front=hash(index+81.);
  float grain=hash(index+634.);
  float z=hash(index+177.);
  float direction=sign(phase);
  float lag=phase>0.?1.-front:front;
  float start=.023+.34*lag+.125*seed;
  float end=.66+.26*lag+.075*seed;
  float f=smoothstep(start,end,abs(phase));
  float emerge=smoothstep(.0,.27,f);
  float arc=sin(f*3.14159265);
  float gap=clearway.w;

  // The leading cubes leave first and reach the new model first.
  // Increasing scroll advances their positions *down* the screen as
  // well as down the document. There is no wrapping or random respawn.
  float travelY=viewport.y*(.075+.85*progress+1.23*(front-.5));
  float aim=travelY+.032*viewport.y*sin(seed*6.28+6.28*progress);
  float py=mix(anchor.y,aim,f)+direction*arc*viewport.y*(.127+.071*grain);
  // A reload between two scenes may show only the two streams. Feed
  // them from above, respecting the actual gutters at every height.
  float fill=1.;
  if(entrance<1.){
    float wait=.30*sat(aim/viewport.y)+.105*seed;
    fill=smoothstep(wait,wait+.58,entrance);
    py-=(1.-fill)*viewport.y*(.17+.22*z);
    emerge*=smoothstep(0.,.56,fill);
  }
  float angle=progress*7.1-front*6.33+side*1.93;
  float thread=step(.64,grain);
  float spine=sin(angle*1.43+3.14159*thread);
  float section=mix(.098,.28,grain)*cos(seed*6.28+angle*.74);
  float px=gap*(.492+.236*spine+section);
  float edge=mix(clearway.y,clearway.z,side);
  float openAbove=1.-smoothstep(clearway.x-viewport.y*.235,clearway.x,py);
  float openBelow=smoothstep(edge,edge+viewport.y*.22,py);
  float room=max(openAbove,openBelow);
  float wing=sin(progress*3.14159);
  float spray=.405+.234*sin(angle+seed*5.82)+.26*grain;
  float spread=room*min(viewport.x*.27,450.)*spray*(.63+.37*wing);
  float rad=(2.55+9.7*z*z)*clamp(viewport.x/1320.,.51,1.08);
  rad*=.78+.43*arc+.47*room;
  rad=min(rad,gap*.45+room*5.);
  float pad=rad*.93+1.;
  px=clamp(px,pad,max(pad,gap-pad));
  float lane=mix(px,viewport.x-px,side);
  float drift=lane+(1.-2.*side)*spread;
  float eddy=arc*(seed-.5)*min(viewport.x*.23,300.);
  float pxHome=mix(anchor.x,drift,smoothstep(.0,.91,f))+eddy;
  float x=mix(lane,pxHome,room);
  float alpha=emerge*(.39+.55*z)*(.79+.21*sin(11.*seed+angle));
  // The FAQ occupies one bank. Only the coast opposite it can emit or
  // receive cubes. The outside strand evaporates into its far margin.
  if(canvas.w>0. && side>.5) {
    x=mix(lane,x,smoothstep(.8,1.,f));
    alpha*=smoothstep(.41,.92,f);
  }
  vec2 pos=vec2(x,py);
  float size=rad*(.53+.47*emerge)*sqrt(fill);
  vec3 box=(corner-.5)*size;
  box.xz=rot(.43+3.14*seed+1.7*progress)*box.xz;
  box.yz=rot(-.54+.38*spine+2.*arc)*box.yz;
  box.xy=rot(.52*spine+arc*(grain-.5)*3.4+2.3*(1.-fill))*box.xy;
  position=vec3(pos,0.)+box;
  gl_Position=vec4(2.*position.x/viewport.x-1.,1.-2.*position.y/viewport.y,0.,1.);
  tone=vec4(.306+.308*z,0.,z,alpha);
}
`;
      scatterGLSL = `
  float scatter=0.;
  float spin=0.;
  if(!isFlight && abs(phase)>.001){
    float rim=phase>0.?sat(center.y/H):1.-sat(center.y/H);
    float length3=max(longest,extrusion);
    float tier=smoothstep(17.,74.,length3);
    float ripple=.045*sin(center.x*.021+depth*5.)+.027*sin(center.y*.032-center.x*.009);
    float delay=.27*rim+.278*random+.064*tier+ripple;
    scatter=smoothstep(max(0.,delay),delay+.351,abs(phase));
    if(min(size.x,size.y)>113.){
      // The lake is a single foundation underneath thousands of ripples.
      // Keep its waterline level while those ripples come loose.
      opacity*=1.-smoothstep(.09,.68,abs(phase));
      scatter=0.;
    }
    float grain=hash(instance+235.);
    float drift=hash(instance+485.);
    float bend=.52*sin(.014*center.y+depth*4.)+.34*(grain-.5);
    float radial=tanh((center.x/W-.5)*6.+bend);
    float wind=sin(2.8*scatter+5.83*drift+center.y*.014);
    float spread=min(.174*W,285.);
    // Telescope the long supports into cubes *before* they can rotate.
    // This also handles deep through-columns behind the whale's skin.
    float fold=smoothstep(0.,mix(.69,.22,tier),scatter);
    float loose=smoothstep(.23*tier,.995,scatter);
    float block=min(longest,3.1+6.3*grain);
    size=mix(size,vec2(block),fold);
    extrusion=mix(extrusion,block,fold);
    center.x+=loose*(radial*spread*(.27+.61*drift)+.21*spread*wind);
    center.y+=loose*sign(phase)*(61.+139.*grain+46.*wind);
    rotate+=(random-.5)*6.8*loose;
    spin=loose*4.1*drift;
    opacity*=(1.-smoothstep(.22,.95,scatter))*(1.-.36*loose);
    if(flares)opacity*=1.-smoothstep(.01,.39,scatter);
    if(opacity<.002){
      gl_Position=vec4(-4.,0.,0.,1.);
      gl_PointSize=1.;
      return;
    }
  }
`;
      brushInteractionGLSL = `
  vec2 behind=trail-tip.xy;
  float moving=tip.w;
  float power=tip.z;
  vec2 contact=mix(tip.xy,trail,.24);
  vec2 pull=clamp(-behind/197.,vec2(-1.),vec2(1.));
  float widthFactor=clamp(W/1480.,.61,1.2);
  vec2 range=vec2(207.*widthFactor,237.);
  float local=power*falloff(center-contact,range);
  float wake=power*falloff(center-trail,range*vec2(.77,1.23));
  float surge=power*(1.-power)*4.;
  float loose=0.;
  float energy=local;
  float yaw=.0;
  float pitch=.0;
  float roll=.0;
  vec2 shift=vec2(0.);
  float magnify=1.;
  bool solid=false;

  if(rig==${Rig.summit}){
    // Lift adjacent columns on the same fold. The terraces are anchored
    // at the foot; a second ridge follows behind the first one.
    float xd=(center.x-contact.x)/widthFactor;
    float sweep=contact.x+.28*behind.x;
    float ridge=power*falloff(vec2(xd,(center.y-contact.y)*.7),vec2(218.,388.));
    float crest=power*falloff(vec2(center.x-sweep,center.y-contact.y),vec2(110.*widthFactor,485.));
    float spur=.66+.34*sin(center.x*.042+z*.039);
    float ledge=clamp((pivot.y-voxel.y)/356.,0.,1.);
    float growth=(83.*ridge+121.*crest*(.41+.59*spur))*(1.+.23*moving);
    float room=max(0.,voxel.y-79.);
    voxel.y-=room*(1.-exp(-1.35*growth*ledge/max(room,1.)));
    voxel.x+=(pull.x*52.+(contact.x-center.x)*.24)*ridge*ledge;
    voxel.z+=ridge*(27.+24.*spur)*ledge;
    energy=max(ridge,crest);
    yaw=.087+.14*eye.x+.21*power*clamp((contact.x-pivot.x)/319.,-1.,1.);
    pitch=.19+.061*power+.06*eye.y;
    solid=true;
  } else if(rig==${Rig.foothill}){
    // The fast front builds a steep peak; the slower ridge trails the
    // stroke, giving the growing range several connected summits.
    float axis=pivot.x+z*.32;
    float dx=(axis-tip.x)/widthFactor;
    float lead=pow(max(0.,1.-abs(dx)/316.),1.27);
    float drag=falloff(vec2(axis-trail.x,0.),vec2(228.*widthFactor,1.));
    float fold=.9+.06*sin(.054*axis-.57*scale)+.04*sin(.111*axis+.5*scale);
    float reach=power*falloff(vec2(0.,contact.y-467.),vec2(1.,413.));
    float rise=(218.*lead+132.*drag)*reach*fold*(1.-.12*scale);
    float ceiling=max(154.,(copyBox.w-canvas.x+21.)/unit);
    float copy=1.-smoothstep(copyBox.z-6.,copyBox.z+128.,pivot.x*unit);
    float room=max(0.,pivot.y-mix(164.,ceiling,copy));
    rise=room*(1.-exp(-1.36*rise/max(1.,room)));
    float ledge=1.-smoothstep(pivot.y+14.,max(772.,pivot.y+45.),voxel.y);
    voxel.y-=rise*ledge;
    voxel.xy+=vec2(-.43,.29)*voxel.z;
    energy=reach*max(lead,drag);
    ink*=1.+.59*energy;
  } else if(rig==${Rig.whale}){
    // The spine bends little at the shoulder and progressively more at
    // the tail. Body sections, pleats, eye and fins all swim on this spine.
    float u=clamp((voxel.x-pivot.x)/scale+.38,0.,1.22);
    float nearBody=power*falloff(vec2(max(0.,abs(contact.x-pivot.x)-.39*scale),
      contact.y-pivot.y),vec2(.33*scale,363.));
    float along=clamp((contact.x-pivot.x)/scale,-.5,.74);
    float sizeK=clamp(scale/698.,.52,1.17);
    float head=clamp((pivot.y-contact.y)/241.,-.91,1.);
    float depthTurn=nearBody*(.71*along+.24*pull.x);
    float flex=sin(1.1*t-u*4.9+1.32);
    float tail=smoothstep(.44,1.12,u);
    float swim=sin(t*.91-.42+u*3.8);
    voxel.y+=sizeK*(tail*(swim*55.+nearBody*(76.*flex+56.*pull.y))
      +max(c,0.)*(22.*sin(t*.92)+nearBody*51.*sin(1.59*t))
      -nearBody*49.*sin(u*4.7)+nearBody*pull.y*61.*(.45-u));
    voxel.z+=tail*nearBody*sizeK*(97.*sin(1.5*t-3.*u)-92.*pull.x);
    shift=vec2(33.*b*sin(t*.23)+pass*W*.052,
      21.*sin(t*.61)-nearBody*(58.+68.*head)+nearBody*10.*sin(1.12*t));
    shift.x+=sizeK*nearBody*(79.*along+42.*pull.x+29.);
    pitch=-.098+.09*sin(.45*t)+nearBody*(head*.27+.19*pull.y);
    yaw=.055+.077*sin(.37*t)+depthTurn;
    roll=.035*cos(t*.43)+nearBody*(.16*head-.29*along+.113*pull.y);
    // Preserve a strip of open sky between the flukes and the heading.
    float border=copyBox.x>viewport.x*.41 ? (copyBox.x-43.)/unit : W*.974;
    magnify=min(1.+nearBody*.075,(border-.024*W)/(scale*1.20));
    float lo=.022*W+.39*scale*magnify-pivot.x;
    float hi=border-.797*scale*magnify-pivot.x;
    shift.x=clamp(shift.x,lo,max(lo,hi));
    shift.y+=min(52.,nearBody*max(0.,-roll)*221.);
    energy=max(nearBody*.72,local);
    solid=true;
  } else if(rig==${Rig.building}){
    // Same lot-based growth as the city. A narrow band of tall roofs
    // travels through a wider neighbourhood of smaller responses.
    float seed=hash(floor(pivot.x)+depth*367.);
    float dx=(pivot.x-contact.x)/widthFactor;
    float scan=power*exp(-dx*dx*.000042)*exp(-pow(abs((pivot.y-179.-contact.y)/412.),2.));
    float reach=power*falloff(vec2(pivot.x-trail.x,pivot.y-183.-trail.y),vec2(264.*widthFactor,327.));
    float rise=(1.17*scan+.43*reach)*(.57+.85*seed);
    float h=max(0.,pivot.y-voxel.y);
    voxel.y-=min(248.,rise*(.61*h+117.*(1.-exp(-h/61.))));
    yaw=.57+eye.x*.25+scan*.24;
    pitch=.248+.081*eye.y;
    energy=max(scan,reach);
    solid=true;
  } else if(rig==${Rig.bridge} && kind!=${Motion.water}){
    // Interpolate the lift *at the vertex*. Even a hanger whose ends
    // follow different parts of the span remains attached to both.
    vec2 v=voxel.xy;
    float h=1.-smoothstep(636.,774.,v.y);
    float dx=(v.x-contact.x)/widthFactor;
    vec2 radius=vec2(248.*widthFactor,415.);
    float left=falloff(vec2(pivot.x,480.)-contact,radius);
    float right=falloff(vec2(pivot.y,480.)-contact,radius);
    float tower=power*mix(left,right,smoothstep(pivot.x,pivot.y,v.x));
    // The catenary takes its end heights from the two towers. Relax
    // the centre of the span when several lines of copy need more sky.
    if(kind==${Motion.suspension}){
      float margin=(copyBox.w-canvas.x+56.)/unit;
      float tension=mix(3.6,9.,smoothstep(332.,445.,margin));
      float u=sat((v.x-pivot.x)/(pivot.y-pivot.x));
      tower=power*(left*pow(1.-u,tension)+right*pow(u,tension));
    }
    float deck=power*exp(-dx*dx*.000011)*exp(-pow(abs((599.-contact.y)/418.),2.));
    float approach=power*falloff(vec2(v.x-trail.x,570.-trail.y),vec2(304.*widthFactor,455.));
    float upper=sat((645.-v.y)/(645.-scale));
    float build=mix(86.*deck+37.*approach,142.*tower+19.*approach,upper);
    voxel.y-=h*build;
    voxel.x+=pull.x*34.*upper*tower;
    energy=max(deck,tower*upper);
    voxel.xy+=vec2(-.68-.17*eye.x,.39+.078*eye.y)*voxel.z;
  } else if(rig==${Rig.island}){
    vec2 axis=pivot-vec2(0.,42.*scale);
    float reach=power*falloff(axis-contact,vec2(362.,355.)*max(scale,.75));
    float lateral=clamp((contact.x-axis.x)/(304.*scale),-1.,1.);
    float altitude=clamp((axis.y-contact.y)/(239.*scale),-1.,1.);
    float drift=t*(.41+.38*depth)+depth*13.;
    shift=vec2(7.*sin(.56*drift),(7.+9.*depth)*cos(drift));
    float swing=reach*(.86+.14*sin(1.14*t));
    shift.x+=scale*swing*(112.*lateral+54.*pull.x);
    shift.y-=swing*(76.+altitude*39.+23.*pull.y);
    yaw=.11+.059*eye.x+swing*(.58*lateral+.25*pull.x);
    pitch=.15+.037*eye.y+swing*(.185*altitude+.104);
    roll=swing*(.14*lateral+.081*pull.x);
    magnify=1.+.064*reach;
    // The upper courses rise with the village, while deeper stone
    // extends out of the underside as the island comes into view.
    if(kind==${Motion.still} || kind==${Motion.float}){
      float under=smoothstep(pivot.y,pivot.y+173.*scale,voxel.y);
      voxel.y+=swing*scale*under*(69.+25.*sin(.042*center.x));
    }
    if(abs(depth-.468)<.001){
      float ceiling=(copyBox.w-canvas.x+48.)/unit;
      float fit=clamp((754.-ceiling)/305.,.56,1.);
      shift.y+=28.+reach*44.;
      magnify*=fit;
    }
    energy=max(local,reach*.83);
    if(kind==${Motion.district}){
      // Move the floors through the terrace without stretching windows.
      vec2 roof=vec2(a,b-.63*c);
      float stroke=power*falloff(roof-contact,vec2(103.*widthFactor,235.));
      float echo=power*falloff(roof-trail,vec2(168.*widthFactor,286.));
      float limit=max(135.,(copyBox.w-canvas.x+51.)/unit);
      float allowed=max(0.,b-c-limit);
      float rise=min(allowed,scale*(105.+92.*hash(a)))*(.76*stroke+.24*echo);
      if(rect.y-rise>=b)opacity=0.;
      voxel.y=min(b,voxel.y-rise);
      energy=max(stroke,energy*.67);
    }
    solid=true;
  } else if(rig==${Rig.balloon}){
    float brush=power*falloff(pivot-contact,vec2(204.,194.));
    float edge=smoothstep(copyBox.z-100.,copyBox.z+51.,pivot.x*unit);
    float under=smoothstep(copyBox.w+27.,copyBox.w+195.,pivot.y*unit+canvas.x);
    shift=brush*vec2(46.*pull.x+56.*(1.-under),-125.*max(edge*.39,under));
    yaw=.27*eye.x+brush*(.87*pull.x+.51);
    roll=.28*brush*pull.x;
    magnify=1.+.28*brush;
    energy=brush;
    solid=true;
  } else if(rig==${Rig.coast} || rig==${Rig.lighthouse}){
    // Lift the promontory as a whole. The lantern room, lens, light cone
    // and cap share the exact final course of the masonry.
    float island=power*falloff(pivot-vec2(0.,104.*scale)-contact,vec2(282.,302.)*max(.78,scale));
    float beam=power*falloff(pivot-vec2(0.,191.*scale)-contact,vec2(202.,268.)*max(.84,scale));
    float above=kind==${Motion.beacon}?1.:sat((pivot.y-voxel.y)/(181.*scale));
    float base=kind==${Motion.beacon}?1.:sat((761.-voxel.y)/(761.-pivot.y));
    // Use the open side of the heading for the rising lantern. On a
    // tablet with a long translation keep the whole tower below the type.
    float ceiling=max(95.,(copyBox.w-canvas.x+56.)/unit);
    float room=clamp(pivot.y-ceiling-274.*scale,0.,203.);
    float gap=max(0.,(copyBox.z+85.)/unit-pivot.x);
    float space=canvas.w/unit-pivot.x-211.*scale;
    float sideRoom=smoothstep(gap,gap+45.,space)*(1.-smoothstep(122.,169.,gap));
    float stepOut=sideRoom*max(78.*scale,gap);
    float travel=smoothstep(0.,.78,island);
    float lift=smoothstep(.56,1.,travel);
    float extra=sideRoom*lift*max(0.,197.*scale-room);
    float rise=(room+extra)*.68;
    if(rig==${Rig.lighthouse}){
      voxel.y-=rise*beam*above;
      voxel.x+=beam*above*(24.*pull.x+.132*(contact.x-pivot.x));
      yaw=.17+beam*.35*pull.x;
      solid=true;
    }else{
      float side=max(pivot.x-center.x,center.x-pivot.x-103.*scale);
      voxel.y-=local*base*42.*smoothstep(55.*scale,121.*scale,side);
      voxel.xy+=vec2(-.42,.26)*voxel.z;
    }
    // Distribute the horizontal travel across the width of the headland,
    // keeping its basalt columns plumb and the lighthouse on its footing.
    float bank=rig==${Rig.lighthouse}?1.:smoothstep(-45.,pivot.x-52.*scale,voxel.x);
    float ledge=rig==${Rig.coast}?max(0.,voxel.x-pivot.x-119.*scale):0.;
    float lean=max(0.,stepOut*travel*bank-ledge*.63);
    shift+=vec2(lean,-base*island*(room+extra)*.32);
    energy=max(island,beam);
  } else if(rig==${Rig.cloud}){
    float reach=power*falloff(pivot-contact,vec2(267.,202.));
    shift=vec2(66.*pull.x,-56.)*reach*scale;
    shift.y-=local*(24.+26.*random)*scale;
    yaw=.205+eye.x*.12+reach*pull.x*.33;
    pitch=.178+.067*eye.y;
    energy=max(reach*.5,local);
    solid=true;
  } else if(rig==${Rig.cable}){
    float lift=power*falloff(vec2(voxel.x-contact.x,603.-contact.y),vec2(279.*widthFactor,263.));
    voxel.y-=lift*101.*(1.-smoothstep(668.,813.,voxel.y));
    energy=lift;
    voxel.xy+=voxel.z*vec2(-.51,.31);
  } else {
    voxel.xy+=voxel.z*vec2(-.51-.11*eye.x,.31+.064*eye.y);
    if(rig==${Rig.grove}){
      float rise=power*falloff(pivot-contact,range*1.1);
      float crown=clamp((pivot.y-voxel.y)/max(1.,scale),0.,1.);
      voxel.y-=rise*crown*(.64*scale+27.);
      voxel.x+=rise*crown*pull.x*scale*.25;
    }else if(kind==${Motion.water} || kind==${Motion.float}){
      shift.y-=local*(kind==${Motion.water}?28.:41.);
      shift.x+=pull.x*local*23.;
    }else if(kind==${Motion.wing}){
      shift-=local*vec2(32.*sign(contact.x-center.x),81.);
    }
  }
  if(solid){
    voxel.xy-=pivot;
    voxel.xz=rot(yaw)*voxel.xz;
    voxel.yz=rot(-pitch)*voxel.yz;
    voxel.xy=rot(roll)*voxel.xy*magnify+pivot;
  }
  voxel.xy+=shift;
  voxel.y-=pulse*energy*25.;

  // Only physical pieces of the outer skin come free. As the brush slows
  // the wake closes and the same pieces key into their new raised sockets.
  if(power>.001 && rig!=0 && ink>0. && kind!=${Motion.water} &&
     kind!=${Motion.beacon} && kind!=${Motion.train} && kind!=${Motion.rotor} &&
     kind!=${Motion.district} && rig!=${Rig.balloon}){
    float mask=rig==${Rig.whale} ? (extrusion<size.x*.76 ? (c<0.?1.:.21) : 0.) : 1.;
    float small=step(longest,39.)*step(1.49,min(size.x,size.y));
    float seed=hash(instance+185.);
    float ribbon=sin(5.*random+center.x*.017+center.y*.012-t*1.87);
    float peel=smoothstep(.65,.99,random)*small;
    if(rig==${Rig.bridge} || rig==${Rig.cable} ||
       rig==${Rig.lighthouse} || rig==${Rig.building}) mask=0.;
    if(rig==${Rig.foothill})mask*=.65;
    if(rig==${Rig.island} && center.y<pivot.y)mask*=.09;
    if(rig==${Rig.island} && (kind==${Motion.fall}||kind==${Motion.spindrift}))mask=0.;
    if(rig==${Rig.coast} && center.x>pivot.x && center.y<pivot.y)mask=0.;
    float carry=max(wake,local*.84)*(.15+1.12*moving)+.88*surge*energy;
    loose=sat(peel*mask*carry*(.74+.32*ribbon));
    vec3 tile=(corner-.5)*min(13.,3.+longest*.63);
    tile.xy=rot(random*6.28+loose*3.8)*tile.xy;
    tile.yz=rot(seed*6.28+loose*3.3)*tile.yz;
    vec3 towards=vec3(vec2(pull.x*114.+(seed-.5)*163.+34.*ribbon,
       -86.-125.*seed+51.*pull.y+42.*ribbon),96.+124.*seed);
    voxel+=(towards+tile-vec3((corner.xy-.5)*size,(corner.z-.5)*extrusion))*loose;
  }
  light=vec2(energy,loose);
`;
      clearanceGLSL = `
uniform vec4 canvas;
float clearance(vec2 screen){
  float horizon=(screen.y-canvas.x)/canvas.y;
  float mask=smoothstep(.026,.112,horizon)*(1.-smoothstep(.839,.999,horizon));
  if(canvas.w>0.)mask*=1.-smoothstep(canvas.w-112.,canvas.w,screen.x);
  return mask;
}
`;
      albedoGLSL = `
vec3 albedo(int rig,int kind,float ink){
  int material=int(surface.y);
  vec3 gold=vec3(1.,.65,.21);
  vec3 pearl=vec3(1.,.88,.64);
  vec3 slate=vec3(.12,.26,.39);
  vec3 lagoon=vec3(.045,.82,.79);
  if(material==${Material.glass})return vec3(.026,.08,.14);
  if(material==${Material.water} || kind==${Motion.foam})
    return mix(lagoon,vec3(.84,1.,1.),ink<0.?.91:sat(ink));
  if(material==${Material.lamp} || ink<0.)return mix(gold,pearl,.44);
  if(kind==${Motion.water})return mix(vec3(.05,.41,.72),lagoon,sat(ink*3.));
  if(material==${Material.foliage})
    return mix(vec3(.02,.29,.3),vec3(.38,.78,.33),sat(1.2-ink*1.76));
  if(rig==${Rig.whale}){
    // The model stores the longitudinal section and its shaded belly.
    float back=smoothstep(.29,.45,ink);
    float wave=.5+.5*sin(9.*motion.y+.027*rect.y);
    vec3 blue=mix(vec3(.031,.14,.49),lagoon,.07+.5*wave);
    return mix(vec3(.52,.79,.97),blue,back);
  }
  if(rig==${Rig.cloud} || kind==${Motion.wing})
    return mix(vec3(.53,.63,.91),pearl,sat(.58+(joint.z-rect.y)/85.-ink));
  if(rig==${Rig.bridge} || rig==${Rig.cable}){
    if(kind==${Motion.suspension} || kind==${Motion.train})return gold;
    return mix(vec3(.32,.075,.064),vec3(1.,.49,.16),sat(.96-ink));
  }
  if(rig==${Rig.lighthouse} || rig==${Rig.balloon})
    return mix(pearl,vec3(.93,.22,.095),smoothstep(.24,.43,ink));
  if(material==${Material.snow})return vec3(.93,.95,1.);
  if(material==${Material.stone}){
    if(rig==${Rig.island}){
      float rim=smoothstep(-18.,34.,(joint.z-rect.y)/joint.w);
      return mix(vec3(.24,.22,.31),vec3(.15,.64,.39),rim);
    }
    float ridge=smoothstep(275.,620.,joint.z-rect.y);
    return mix(slate,vec3(.35,.49,.77),ridge);
  }
  if(kind==${Motion.district} || rig==${Rig.building})
    return mix(slate,vec3(.19,.7,.78),hash(floor(joint.y+motion.y)));
  if(rig==${Rig.island} || kind==${Motion.float})
    return mix(pearl,vec3(.87,.25,.1),smoothstep(.28,.48,ink));
  return paint.y<.04 ? gold : slate;
}
`;
      landscapeVertexShader = `#version 300 es
${cinemaCoordinates}
${cityLots}
${pigmentVertex}
layout(location=0) in vec4 rect;
layout(location=1) in vec4 paint;
layout(location=2) in vec4 motion;
layout(location=3) in vec4 joint;
layout(location=4) in vec2 surface;
uniform vec2 viewport;
uniform float elapsed;
uniform float illumination;
uniform float quiet;
uniform vec4 canvas;
uniform vec4 copyBox;
uniform bool isFlight;
uniform bool flares;
uniform int terrainPass; // 0: single pass, 1: solid rock, 2: remaining surfaces
uniform float firstInstance;
uniform float night;
uniform vec4 tip; // contact in model units, pressure, speed
uniform vec2 trail;
uniform float density;
out vec4 tone;
out vec3 position;
out vec2 light;
out vec3 cell;
const float H=${ART_HEIGHT}.;
float falloff(vec2 delta,vec2 extent){
  vec2 q=delta/extent;
  return exp(-dot(q,q));
}
${flightCarryGLSL}
${albedoGLSL}
void main(){
  pigment=vec3(0.);
  reveal=0.;
  int rig=int(joint.x);
  vec3 corner=vec3(gl_VertexID&1,(gl_VertexID>>1)&1,gl_VertexID>>2);
  if(flares)corner=vec3(.5,.5,1.);
  float instance=flares?float(gl_VertexID):firstInstance+float(gl_InstanceID);
  vec3 vertex=corner;
  if(isFlight)corner=vec3(.5,.5,1.);
  cell=corner;
  float t=elapsed;
  float W=canvas.z;
  float depth=paint.y;
  float ink=paint.x;
  float extrusion=paint.z;
  float opacity=paint.w;
  vec2 center=rect.xy+rect.zw*.5;
  vec2 size=rect.zw;
  float random=hash(instance+6.);
  float rotate=0.;
  float unit=canvas.y/H;
  float path=(viewport.y*.5-canvas.x-canvas.y*.5)/max(canvas.y,viewport.y*.81);
  float pass=path*quiet;
  float a=motion.y,b=motion.z,c=motion.w;
  int kind=int(motion.x);
  vec2 pivot=joint.yz;
  float scale=joint.w;
  float z=surface.x;
  light=vec2(0.);
  if(isFlight && abs(phase)>=1.){
    carry(vec2(0.),vertex);
    return;
  }
  if(isFlight && city){
    // Choose a real lot on the corresponding bank. Reuse the city layout's
    // off-axis projection, including the portrait crop and pointer.
    float id=float(gl_InstanceID);
    float edge=mix(6.,15.,portrait);
    float lane=floor(mix(edge,32.,sq(hash(id+25.))));
    float slot=64.*floor(hash(id+147.)*9.)+mix(lane,63.-lane,mod(id,2.));
    if(id<2.)slot=landmark(1.-id);
    vec3 block;
    panorama=phase<0.?1.:0.;
    vec3 roof=lot(slot,block);
    roof+=axon(vec3(0.,-block.y*(.62+.38*hash(id+453.)),0.));
    vec2 q=(roof.xy+vec2(eye.x,-eye.y)*(.012+.105*roof.z))/(1.-.29*roof.z);
    vec2 socket=(q/vec2(aspect,1.)+.5)*vec2(viewport.x,canvas.y);
    carry(socket+vec2(0.,canvas.x),vertex);
    return;
  }
  if(kind==${Motion.wind}) {
    center+=vec2(b*sin(.19*t+a),c*cos(.32*t+a));
  } else if(kind==${Motion.water}) {
    center+=vec2(b*sin(.48*t+a),c*sin(.87*t+2.*a));
    size.x*=.87+.28*sin(1.35*t+a);
    opacity*=.76+.24*sin(1.25*t+a);
  } else if(kind==${Motion.train}) {
    center.x+=fract(a+t*b+pass*.24)*(W+c)-c*.5;
  } else if(kind==${Motion.cable}) {
    float along=fract(a+t*b+.049*pass)*1.16-.08;
    center+=vec2(along*W,659.-166.*along+56.*4.*along*(1.-along)+c);
  } else if(kind==${Motion.wing}) {
    center.x+=54.*sin(t*.32+c);
    center.y+=12.*sin(t*.78+c)+.74*abs(b)*sin(t*4.71+a);
  } else if(kind==${Motion.fall}) {
    float d=fract(t*195./b+c);
    center.y=a+d*b;
    opacity*=smoothstep(0.,.045,d)*(1.-smoothstep(.94,1.,d));
  } else if(kind==${Motion.float}) {
    center+=vec2(b*sin(.29*t+a),c*sin(.58*t+a));
  } else if(kind==${Motion.rotor}) {
    float twist=clamp((tip.x-a)/(262.*scale),-1.,1.);
    float reach=tip.z*falloff(vec2(a,b)-tip.xy,vec2(361.,297.)*scale);
    rotate=t*c+pass*.45+reach*(2.88*twist+1.7);
    float blade=smoothstep(.573,.984,entrance);
    center=vec2(a,b)+rot(rotate)*(center-vec2(a,b))*blade;
    opacity*=blade;
  } else if(kind==${Motion.beacon}) {
    float beam=tip.z*falloff(vec2(a,b)-tip.xy,vec2(242.,317.)*max(.72,c));
    float sweep=mix(cos(t*.67),tanh((tip.x-a)/63.),beam);
    float gap=center.x-a;
    center.y+=gap*beam*clamp((tip.y-b+56.)/208.,-.65,.62);
    center.x+=beam*gap*.23;
    size.x*=1.+.23*beam;
    center.x=a+(center.x-a)*sweep;
    size.x*=abs(sweep)+.05;
    opacity*=(.66+.34*sin(t*.67)+beam)*abs(sweep);
    ink=mix(.32,ink,night);
  } else if(kind==${Motion.spindrift}) {
    float d=fract(a+t*.79);
    center+=vec2((b-18.)*d,-sin(d*3.14159)*c);
    opacity*=sin(d*3.14159);
  } else if(kind==${Motion.glint}) {
    opacity*=.7+.3*sin(t*1.36+a);
  } else if(kind==${Motion.foam}) {
    float d=fract(a+t*.42);
    center.x+=d*b;
    center.y+=c*sin(d*3.14159);
    opacity*=sin(d*3.14159);
  }
  float longest=max(size.x,size.y);
  ${scatterGLSL}
  // Rock opacity is uniform across the eight corners. Once grown, reject
  // the other pass before doing the pointer deformation a second time.
  if(terrainPass!=0 && entrance>=1. && (terrainPass==1)!=(opacity>=1.)){
    gl_Position=vec4(-4.,0.,0.,1.);
    return;
  }
  vec3 piece=vec3(rot(rotate)*((corner.xy-.5)*size),(corner.z-.5)*extrusion);
  if(scatter>0.)piece.yz=rot(spin)*piece.yz;
  vec3 voxel=vec3(center,z-.5*extrusion)+piece;
  ${brushInteractionGLSL}
  ${entranceRevealGLSL}
  // During entry the growth wave also changes the columns' opacity.
  if(terrainPass!=0 && entrance<1. && (terrainPass==1)!=(opacity>=1.)){
    gl_Position=vec4(-4.,0.,0.,1.);
    return;
  }
  // Off-axis camera. Nearer banks travel faster than the horizon.
  float zoom=1.+pass*(depth-.2)*.16;
  vec2 origin=vec2(.5*W,.69*H);
  voxel.xy=origin+(voxel.xy-origin)*zoom;
  voxel.xy+=eye*vec2(18.,10.)*(depth-.2);
  voxel.xy+=pass*vec2((depth-.35)*47.,(.39-depth)*135.);
  if(isFlight) {
    carry(voxel.xy*unit+vec2(0.,canvas.x),vertex);
    return;
  }
  position=voxel;
  // Local Z orders the visible faces. Break ties between coplanar details
  // with their creation order so windows stay on the wall without shimmer.
  float order=(depth-.5)*3800.+voxel.z+instance*.0009;
  if(flares){
    float radius=rig==${Rig.cable}?79.:rig==${Rig.lighthouse}?202.:133.;
    gl_PointSize=clamp(unit*density*radius*(1.+.38*light.x),1.,266.);
    opacity*=.84+.13*cos(t*1.83+random*8.);
  }
  vec2 screen=voxel.xy*unit+vec2(0.,canvas.x);
  if(tipLight.z>0. && !flares){
    pigment=albedo(rig,kind,ink);
    // Use the same contact field that bends the spine, lifts the crags
    // and tensions the cables. A moving surface can leave the pointer.
    float influence=light.x;
    if(rig==${Rig.bridge} || rig==${Rig.cable}){
      float span=abs(voxel.x-contact.x)/widthFactor;
      influence=max(influence,power*bell(span/415.)*bell((contact.y-511.)/378.));
    }
    if(rig==${Rig.whale})influence*=1.33;
    // Background layers collect reflected light without flattening the
    // contrast between the landmark and the distant shore.
    float layer=rig==0?.45:rig==${Rig.building}?.72:1.;
    float contactLight=smoothstep(.10,.88,influence);
    float direct=revealAt(screen,screen);
    reveal=max(contactLight,direct*.62)*layer;
    if(illumination<1. && reveal>0.){
      // Run along a spine or a cable, but climb terraces from below.
      bool span=rig==${Rig.whale} || rig==${Rig.bridge} || rig==${Rig.cable};
      vec2 offset=center-tip.xy;
      float delay=span ? abs(offset.x)/max(540.,.44*W) :
        (abs(offset.x)*.63+max(0.,-offset.y))/455.;
      float arrival=illumination*1.24-min(1.,delay+.045*random);
      pigment=mix(vec3(1.,.76,.32),pigment,smoothstep(.05,.23,arrival));
      reveal*=smoothstep(-.06,.13,arrival);
    }
    reveal=max(reveal,front(length(screen-LIGHT_WAVE.xy)));
  }
  tone=vec4(mix(ink,.48,scatter*.65),surface.y,depth,opacity);
  gl_Position=vec4(2.*screen.x/viewport.x-1.,1.-2.*screen.y/viewport.y,-order*.00032,1.);
}
`;
      landscapeFragmentShader = `#version 300 es
precision highp float;
in vec4 tone;
in vec3 position;
in vec2 light;
in vec3 cell;
uniform bool isFlight;
uniform bool flares;
uniform float night;
uniform vec2 viewport;
uniform vec2 eye;
uniform vec4 tip;
uniform float density;
${clearanceGLSL}
${pigmentFragment}
layout(location=0) out vec4 color;
void main(){
  paintLayer=vec4(0.);
  if(flares){
    vec2 p=(gl_PointCoord-.5)*2.;
    float r=length(p);
    vec2 screen=vec2(gl_FragCoord.x/density,viewport.y-gl_FragCoord.y/density);
    vec2 q=abs(mat2(.873,.488,-.488,.873)*p);
    float crossLight=.51*exp(-abs(p.y)*125.-abs(p.x)*4.2)
       +.26*exp(-min(q.x,q.y)*106.-max(q.x,q.y)*7.5);
    float core=exp(-r*r*1350.)+.38*exp(-r*r*81.);
    float halo=core+crossLight+.079*exp(-r*r*5.2);
    float a=clamp(halo*tone.w*(1.+light.x)*(1.-smoothstep(.6,1.,r)),0.,1.);
    a*=clearance(screen);
    color=vec4(mix(vec3(1.),vec3(1.,.93,.79),night*.68)*a,a);
    return;
  }
  vec3 normal=cross(dFdx(position),dFdy(position));
  vec3 N=normal*inversesqrt(max(1e-10,dot(normal,normal)));
  if(N.z<0.)N=-N;
  float opacity=tone.w;
  if(opacity<.003)discard;
  vec3 key=normalize(vec3(-.57+.33*eye.x,-.78-.19*eye.y,.58));
  float sun=max(0.,dot(key,N));
  float ink=tone.x;
  if(isFlight){
    opacity*=smoothstep(16.,86.,position.y)*(1.-smoothstep(viewport.y-46.,viewport.y,position.y));
    vec3 day=vec3(250.,251.,252.)/255.-vec3(.645,.622,.569)*ink*(1.29-.64*sun);
    vec3 dark=vec3(22.,23.,26.)/255.+vec3(.655,.683,.737)*ink*(.56+.78*sun);
    color=vec4(mix(day,dark,night)*opacity,opacity);
    return;
  }

  // Let the turning faces and individual lifted blocks catch the light.
  vec2 delta=position.xy-tip.xy;
  float near=tip.z*exp(-dot(delta,delta)*.000021);
  float silver=max(0.,dot(N,normalize(vec3(.47-.28*eye.x,-.74,.54))));
  int material=int(tone.y);
  float gloss=material==${Material.metal} ? .84 :
              material==${Material.snow} ? .62 : material==${Material.skin} ? .72 : .33;
  float keyLight=.46*sun+.29*silver+.25*max(0.,-N.y);
  float edge=pow(max(0.,1.-abs(N.z)),2.);
  float shine=gloss*(pow(silver,6.)*.36+edge*.24+near*.18);
  float ripple=light.x*.13+light.y*.47;
  float body=clamp(ink,0.,1.);
  vec3 band=min(cell,1.-cell);
  // The two coordinates on a face vary; the third is constant. Avoid
  // hairlines and aliasing on elements already smaller than a pixel.
  vec3 pixels=band/max(fwidth(cell),vec3(.00001));
  vec3 aa=step(vec3(.0001),fwidth(cell));
  float rim=1.-smoothstep(.05,.76,min(min(pixels.x+2.*(1.-aa.x),pixels.y+2.*(1.-aa.y)),pixels.z+2.*(1.-aa.z)));
  float seam=rim*(material==${Material.skin}?.13:material==${Material.stone}?.076:.036);
  float value=body*(1.13-.57*keyLight);
  float day=1.-1.19*value+body*(shine+.22*ripple+seam);
  if(material==${Material.snow})day+=.07;
  if(material==${Material.foliage})day-=.044;
  float dark=body*(.71+.65*keyLight+shine+seam)+ripple*min(.74,body*2.);
  if(material==${Material.snow})dark+=.35;
  if(material==${Material.glass}){day=.014; dark=.061;}
  if(ink<0.){
    day=.97;
    dark=.12+.88*abs(ink);
  }
  float base=clamp(mix(day,dark,night),.016,1.);
  vec3 colorBank=mix(vec3(.91,.954,1.),vec3(1.,.961,.887),ink<0.? .94 : .15+near*.46);
  color=vec4(colorBank*base*opacity,opacity);
  paintLayer=blockPaint(opacity);
  if(reveal>.001){
    // Glancing sunlight runs across the exposed facets as the model rises.
    float top=max(0.,-N.y);
    float glint=pow(silver,5.);
    float bandPhase=.022*position.y+.009*position.x-.015*position.z;
    float crest=pow(.5+.5*cos(bandPhase+LIGHT_WAVE.w*1.94),10.);
    float sunlit=clamp(.69*top+.42*glint+.29*rim*top,0.,1.);
    float diffuse=.26+.53*sun+.23*body+.28*silver;
    vec3 surfaceColor=pigment*diffuse;
    vec3 dawn=vec3(1.,.68,.29);
    float fleck=(.16+.74*crest)*sunlit;
    surfaceColor=mix(surfaceColor,dawn,.25*sunlit);
    surfaceColor+=dawn*(.89*fleck+.19*rim*glint);
    if(material==${Material.snow})
      surfaceColor=mix(vec3(.38,.56,.87),vec3(1.,.82,.57),min(1.,.77*top+.52*sun+.29*crest));
    if(material==${Material.skin}){
      float caustic=.5+.5*sin(.044*position.x+.063*position.y+LIGHT_WAVE.w*2.);
      surfaceColor+=vec3(.12,.87,1.)*crest*(.19+.65*top)*caustic;
    }
    if(ink<0. || material==${Material.water})surfaceColor=pigment;
    surfaceColor=mix(surfaceColor,vec3(1.,.81,.38),light.y);
    paintLayer.rgb=clamp(surfaceColor,0.,1.)*paintLayer.a;
  }
}
`;
      landscapePrintFragmentShader = `#version 300 es
precision highp float;
uniform sampler2D film;
uniform sampler2D tight;
uniform sampler2D soft;
uniform sampler2D wide;
uniform vec2 viewport;
${clearanceGLSL}
uniform float cardInset;
uniform vec4 tip;
uniform vec4 lamps;
uniform float dark;
uniform float bloom;
in vec2 tex;
out vec4 color;
${silverPrint}

void main(){
  vec2 screen=vec2(tex.x,1.-tex.y)*viewport;
  float horizon=(screen.y-canvas.x)/canvas.y;
  float mask=clearance(screen);
  if(cardInset>0.){
    // Clip the drifting banks to the inside of the real rounded card.
    vec2 halfSize=vec2(viewport.x*.5-cardInset,canvas.y*.5);
    vec2 local=screen-vec2(viewport.x*.5,canvas.x+halfSize.y);
    vec2 corner=abs(local)-halfSize+16.;
    float edge=length(max(corner,vec2(0.)))-16.;
    mask=1.-smoothstep(-1.6,-.2,edge);
  }
  if(mask<=0.){color=vec4(0.);return;}
  vec2 p=vec2(tex.x,horizon);
  vec2 scale=vec2(viewport.x/canvas.y,1.);
  vec2 a=(p-lamps.xy)*scale;
  vec2 b=(p-lamps.zw)*scale;
  float hover=tip.z*spot((p*scale-tip.xy/${ART_HEIGHT}.)*3.9);
  float mainLight=spot(a*3.);
  float key=.67+.255*mainLight+.19*spot(b*3.2);
  float illumination=key+(.36+.19*tip.w)*hover;
  vec4 plate=texture(film,tex);
  if(cardInset>0.)mask*=plate.a;
  vec3 rgb=develop(plate,texture(tight,tex),texture(soft,tex),texture(wide,tex),
    a,b,mainLight,illumination,hover);
  // Blend the fine edge information from the undiffused negative back
  // into the print. Faint masonry joints survive even on a white page.
  float fresnel=dot(plate.rgb,vec3(.29,.53,.18));
  vec3 chalk=vec3(250.,251.,252.)/255.-vec3(.72,.695,.636)*max(plate.a-fresnel,0.);
  vec3 slate=vec3(22.,23.,26.)/255.+vec3(.60,.633,.708)*fresnel;
  rgb=mix(rgb,mix(chalk,slate,dark),mix(.5,.33,dark));
  rgb=prismLight(rgb,plate,screen,viewport,cardInset>0.?.76:1.,true);
  if(cardInset>0.) {
    // Clouds rise out of the card surface in both themes.
    vec3 card=mix(vec3(1.),vec3(30.,31.,35.)/255.,dark);
    vec3 base=mix(vec3(250.,251.,252.),vec3(22.,23.,26.),dark)/255.;
    rgb=card+(rgb-base)*mix(.91,1.58,dark);
  }
  color=vec4(rgb*mask,mask);
}
`;
      SCENE_BUILDERS = {
        peaks: function(model) {
          let width = model.width, rand = model.random, unit = model.unit;
          model.sun(0.603 * width, 305, 94 * unit, 0.153);
          model.plane = 0.08;
          model.cloud(0.49 * width, 253, 0.68 * unit, 0.113, 0.7);
          model.cloud(0.9 * width, 216, 1.25 * unit, 0.115, 4.3);
          model.ridge(
            [
              [0, 360],
              [0.09, 468],
              [0.22, 495],
              [0.4, 462],
              [0.454, 405],
              [0.52, 472],
              [0.72, 300],
              [0.91, 355],
              [1, 239]
            ],
            799,
            0.108,
            7,
            9
          );
          model.plane = 0.12;
          drawSnowPeak(model, 0.535 * width, 357, 0.66 * width, 694, 0.242, 1);
          drawSnowPeak(model, 0.942 * width, 256, 0.54 * width, 685, 0.294, 5);
          model.plane = 0.24;
          drawSnowPeak(model, 0.747 * width, 139, 0.62 * width, 680, 0.478, 2.56);
          model.plane = 0.28;
          model.cloud(0.94 * width, 388, 0.87 * unit, 0.15, 3);
          model.cloud(0.605 * width, 433, 0.47 * unit, 0.082, 2);
          model.ridge(
            [
              [0, 408],
              [0.17, 556],
              [0.26, 529],
              [0.36, 581],
              [0.52, 566],
              [0.61, 475],
              [0.73, 559],
              [0.91, 437],
              [1, 469]
            ],
            755,
            0.211,
            8,
            9,
            26
          );
          model.plane = 0.34;
          (function(model2) {
            let cell = model2.compact ? 9 : 11, rand2 = model2.random;
            for (let band = 0; band < 7; band++) {
              let bandZ = cell * (band - 3);
              for (let x = -68; x < model2.width + 76; x += cell) {
                let u = x / model2.width, crestY = snap(
                  550 + 104 * bell((u - 0.39) * 5.9) - 77 * bell((u - 0.845) * 7.2) + 22 * Math.sin(41 * u) + 9 * Math.cos(0.11 * x) + 7 * band + 9 * rand2(),
                  6
                ), tone = 0.74 + 0.25 * rand2() + 0.13 * Math.sin(0.044 * x - 0.37 * band), ink = (0.21 + 9e-3 * band) * tone;
                model2.rig(Rig.foothill, x, crestY, band);
                model2.box(
                  x,
                  crestY,
                  cell + 1,
                  788 - crestY,
                  ink,
                  cell + 1,
                  1,
                  bandZ,
                  Material.stone
                );
                for (let layer = 0; layer < 4; layer++) {
                  let shadeFactor = 0 === layer ? 0.74 : 1;
                  model2.box(
                    x,
                    crestY + layer * cell,
                    cell + 1,
                    cell + 1,
                    ink * shadeFactor * (0.89 + 0.22 * rand2()),
                    cell + 1,
                    1,
                    bandZ + 1 + 2 * rand2(),
                    0 === layer ? Material.snow : Material.stone
                  );
                }
                if (6 === band) {
                  for (let y = crestY + 4 * cell; y < 746; y += 1.44 * cell) {
                    let shade = cell * (0.53 + 0.64 * rand2()), layerInk = ink * (0.78 + 0.34 * rand2() + 0.099 * Math.cos(17 * u + 0.03 * y));
                    model2.box(
                      x,
                      y,
                      cell + 0.82,
                      1.55 * cell,
                      layerInk,
                      shade,
                      1,
                      bandZ + shade,
                      Material.stone
                    );
                  }
                }
                if (band > 4 && 0.53 > rand2()) {
                  model2.z = bandZ + 4;
                  model2.pine(x, crestY + 2, 13 + 26 * rand2(), 1.19 * ink);
                  model2.z = 0;
                }
              }
            }
            model2.rig();
          })(model);
          model.birds(0.43 * width, 467, 6, 3.35 * unit, 1.55);
          model.lake(744, 0.403 * width, 0.163);
          model.plane = 0.49;
          drawForestRidge(
            model,
            1,
            (u) => 527 + 32 * Math.sin(7 * u) + 47 * Math.min(3, Math.floor(4 * u)) + 0.5 * u * 60,
            756,
            0.48,
            0.35,
            51
          );
          let waterfallX = 0.694 * width;
          model.waterfall(waterfallX, 606, 753, 51 * unit);
          model.waterfall(waterfallX + 57 * unit, 606, 756, 13 * unit);
          model.plane = 0.56;
          drawForestRidge(
            model,
            -1,
            (u) => 535 + 243 * u - 60 * bell((u - 0.33) * 6),
            800,
            0.348,
            0.42,
            69
          );
          model.plane = 0.64;
          model.rig(Rig.cable);
          let cableY = (u) => 659 - 166 * u + 224 * u * (1 - u);
          for (let x = -48; x < width + 48; x += 3.2) {
            let y = cableY(x / width);
            model.box(x, y, 3.65, 2.35, 0.616, 1);
            model.box(x, y + 7 * unit, 3.65, 1.8, 0.493, 0.62);
          }
          for (let pylonFrac of [0.085, 0.854]) {
            let px = pylonFrac * width, py = cableY(pylonFrac);
            model.box(px - 5, py - 16, 11, 244, 0.537, 7);
            model.box(px - 23, py - 5, 46, 5, 0.61, 5);
            model.line(px - 22, py + 2, px, py + 33, 3, 0.69, 1);
            model.line(px + 22, py + 2, px, py + 33, 3, 0.67, 1);
            model.box(px - 9, py - 20, 19, 6, 0.66, 3);
          }
          drawCableCar(model, 0.25, 0.036, unit);
          drawCableCar(model, 0.778, -0.0245, 0.88 * unit);
          model.rig();
          model.plane = 0.82;
          drawForestRidge(
            model,
            1,
            (u) => 625 + 38 * Math.floor(5 * Math.max(0, u)) + 32 * Math.sin(6 * u),
            960,
            0.196,
            0.587,
            104
          );
          drawForestRidge(
            model,
            -1,
            (u) => 706 + 29 * Math.floor(6 * Math.max(0, u)) + 10 * Math.sin(8 * u),
            970,
            0.329,
            0.588,
            80
          );
          for (let x = -32; x < width + 32; x += 12) {
            let centerDist = 2 * Math.abs(x / width - 0.54), ridgeY = snap(958 - 96 * centerDist ** 1.6 + 15 * Math.sin(0.023 * x) + 13 * rand());
            model.box(x, ridgeY, 13, 1e3 - ridgeY, 0.49 + 0.19 * rand(), 14);
            if (centerDist > 0.26 && 0.59 > rand()) {
              model.pine(x, ridgeY + 3, (0.42 + rand()) * 82 * centerDist, 0.49 + 0.22 * rand());
            }
          }
          model.plane = 0.98;
          model.pine(0.035 * width, 908, 302 * unit, 0.74);
          model.pine(0.079 * width, 917, 204 * unit, 0.65);
          model.pine(0.964 * width, 910, 336 * unit, 0.807);
          model.pine(0.913 * width, 910, 205 * unit, 0.78);
          model.pine(0.857 * width, 947, 154 * unit, 0.73);
        },
        tide: function(model) {
          let width = model.width, unit = model.unit, rand = model.random;
          model.sun(
            width * (model.stacked ? 0.416 : 0.296),
            354,
            201 * (model.stacked ? 1.31 * unit : unit),
            0.132
          );
          model.plane = 0.065;
          model.cloud(0.079 * width, 329, 1.26 * unit, 0.093, 0.2);
          model.cloud(0.898 * width, 488, 1.37 * unit, 0.084, 2.2);
          model.cloud(0.646 * width, 511, 0.51 * unit, 0.132, 3.7);
          model.cloud(0.385 * width, 160, 0.54 * unit, 0.098, 1);
          model.ridge(
            [
              [0, 539],
              [0.1, 568],
              [0.24, 637],
              [0.35, 594],
              [0.49, 687],
              [0.71, 555],
              [0.78, 591],
              [0.92, 498],
              [1, 519]
            ],
            725,
            0.103,
            6,
            7
          );
          model.plane = 0.22;
          model.ridge(
            [
              [0, 577],
              [0.11, 565],
              [0.25, 687],
              [0.43, 716],
              [0.6, 685],
              [0.69, 614],
              [0.81, 670],
              [0.929, 578],
              [1, 585]
            ],
            738,
            0.169,
            7,
            5,
            11
          );
          model.birds(0.698 * width, 556, 7, 2.87 * unit, 4.1);
          model.lake(700, 0.286 * width, 0.189);
          for (let i = 0; i < 144; i++) {
            let spread = rand(), x = 0.298 * width + (rand() - 0.5) * width * 0.43;
            model.moving(Motion.water, 0.7 * i, 12, 2 + 4 * spread);
            model.box(
              x,
              706 + 147 * spread,
              9 + 54 * rand(),
              2 + 3 * rand(),
              0.08 + 0.113 * rand(),
              1,
              0.95 - 0.46 * spread
            );
          }
          model.still();
          model.plane = 0.43;
          let whaleLength = Math.min((model.stacked ? 0.695 : 0.446) * width, 820);
          for (let side of (!(function(model2, originX, length) {
            let rand2 = model2.random;
            model2.rig(Rig.whale, originX + 0.38 * length, 421, length);
            model2.material = Material.skin;
            let unit2 = length / 149, spineY = (u) => 421 + unit2 * (7.2 * Math.sin(4.52 * u) - 10 * u * u), halfThickness = (u) => unit2 * Math.sqrt(1 - clamp(1 - u / 0.15) ** 2) * (14 * bell((u - 0.275) * 2.6) + 4.2 * bell((u - 0.22) * 4.2) + 3.5);
            model2.z = -(11 * unit2);
            drawWhaleFin(
              model2,
              originX + 0.32 * length,
              spineY(0.32) + 10 * unit2,
              unit2,
              22,
              24,
              3,
              4.7,
              0.34,
              0.32,
              true
            );
            model2.z = 0;
            drawWhaleFin(
              model2,
              originX + 0.62 * length,
              spineY(0.62) - 9 * unit2,
              unit2,
              8,
              -8,
              -1,
              3,
              0.474,
              0.62
            );
            drawWhaleFin(
              model2,
              originX + 0.974 * length,
              spineY(0.974),
              unit2,
              26,
              -14,
              5,
              6,
              0.49,
              0.974
            );
            drawWhaleFin(
              model2,
              originX + 0.974 * length,
              spineY(0.974),
              unit2,
              -20,
              -17,
              -5,
              5.7,
              0.48,
              0.974
            );
            for (let col = 0; col < 149; col++) {
              let u = col / 148, centerY2 = spineY(u), halfRows = Math.max(1, Math.round(halfThickness(u) / unit2)), bellyLine = -0.22 + 0.46 * clamp(3.85 * u) - 0.085 * Math.sin(12 * u), bellyTone = 0.54 + 0.049 * Math.sin(0.22 * col);
              for (let row = -halfRows; row <= halfRows; row++) {
                let v = row / halfRows, x = originX + col * unit2, isBack = v > bellyLine + 0.32 * Math.max(0, u - 0.45), ripple = Math.sin(1.44 * col - row * (0.74 + 1.27 * u) - 8 * u), roundness = 0.37 + 0.63 * Math.sqrt(Math.max(0, 1 - v * v)), ink = isBack ? 0.148 + 0.068 * ripple + 0.083 * roundness : bellyTone * (0.69 + 0.385 * roundness + 0.18 * v);
                if (v < -0.81 && 0.19 > rand2()) {
                  ink *= 0.71;
                }
                if (0.052 > Math.abs(v - bellyLine) && u < 0.208) {
                  ink = 0.695;
                }
                if (u < 0.18 && v < 0 && 0.086 > rand2()) {
                  ink += 0.18;
                }
                if (v > 0 && u > 0.63) {
                  ink *= 0.825;
                }
                model2.moving(Motion.whale, u, model2.unit, v < -0.68 ? -1 : 0);
                let bodyDepth = unit2 * (0.54 + Math.round(0.82 * halfRows * Math.sqrt(1 - v * v))), y = snap(centerY2 + row * unit2, unit2), jitterInk = ink * (0.87 + 0.24 * rand2());
                model2.box(
                  x,
                  y,
                  1.14 * unit2,
                  1.22 * unit2,
                  0.96 * jitterInk,
                  2 * bodyDepth,
                  1,
                  bodyDepth
                );
                model2.box(
                  x,
                  y,
                  1.14 * unit2,
                  1.22 * unit2,
                  jitterInk,
                  0.56 * unit2,
                  1,
                  bodyDepth + 0.48 * unit2
                );
              }
            }
            model2.z = 19.2 * unit2;
            model2.material = Material.glass;
            model2.moving(Motion.whale, 0.22, model2.unit, 0);
            model2.box(
              originX + 0.22 * length,
              spineY(0.22) + 1.2 * unit2,
              3.7 * unit2,
              2.85 * unit2,
              0.99,
              unit2
            );
            model2.box(
              originX + 0.22 * length,
              spineY(0.22) + 1.3 * unit2,
              1.29 * unit2,
              1.19 * unit2,
              -0.993,
              0.39 * unit2,
              1,
              model2.z + 0.38 * unit2
            );
            model2.material = Material.skin;
            model2.z = 18 * unit2;
            drawWhaleFin(
              model2,
              originX + 0.34 * length,
              spineY(0.34) + 6 * unit2,
              unit2,
              44,
              30,
              6,
              4.53,
              0.639,
              0.34,
              true
            );
            model2.still();
            model2.rig();
            model2.z = 0;
            model2.material = Material.block;
          })(model, width * (model.stacked ? 0.082 : 0.057), whaleLength), model.birds(0.491 * width, 221, 5, 3.1 * unit, 0.47), model.plane = 0.52, drawSailboat(model, 0.485 * width, 731, 0.42 * unit, 3), drawSailboat(model, 0.37 * width, 765, 0.68 * unit, -2), drawSailboat(model, 0.696 * width, 803, 1.06 * unit, 1), model.plane = 0.695, [-1, 1])) {
            let cliffSpan = width * (side < 0 ? 0.163 : 0.219);
            for (let stepPos = -51; stepPos < cliffSpan; stepPos += 10) {
              let u = clamp(stepPos / cliffSpan), x = side < 0 ? stepPos : width - stepPos, cliffDepth = side < 0 ? 129 : 207, topY = snap(
                789 - cliffDepth * (1 - u) ** 0.75 + 17 * Math.sin(14 * u) + 15 * rand(),
                9
              ), headland = side > 0 ? Math.sqrt(Math.max(0, 1 - ((u - 0.601) / 0.213) ** 2)) : 0, bottomY = snap(818 - 105 * headland + 10 * Math.sin(16 * u), 6), ledgeTop = Math.min(topY, bottomY - 26), shade = 0.335 + 0.152 * rand();
              model.box(x, ledgeTop, 11, bottomY - ledgeTop, shade, 10);
              model.box(
                x,
                ledgeTop + 4,
                6,
                Math.min(bottomY - ledgeTop - 6, 61 * rand() + 8),
                0.74 * shade,
                5
              );
              model.box(x, bottomY - 9, 11, 9, 1.13 * shade, 8);
              if (!headland) {
                model.reflection(x, bottomY, 14, shade);
                model.box(x - 7, bottomY - 12, 16, 10, 1.22 * shade, 9);
              }
              if (0.49 > rand()) {
                model.pine(x, ledgeTop + 4, (29 + 64 * rand()) * (1 - u), 0.426 + 0.15 * rand());
              }
            }
          }
          model.plane = 0.88;
          for (let i = 0; i < 385; i++) {
            let x = rand() * width, topY = snap(
              927 - 104 * bell(x / (0.19 * width)) - 131 * bell((width - x) / (0.139 * width)) + 59 * rand(),
              9
            ), size = 8 + 17 * rand();
            model.box(x, topY, 2.3 * size, size + 22, 0.347 + 0.26 * rand(), size);
          }
        },
        crossing: function(model) {
          let width = model.width, unit = Math.max(0.72, model.unit), rand = model.random;
          model.sun(0.851 * width, 216, 79 * unit, 0.152);
          model.plane = 0.065;
          model.cloud(0.069 * width, 254, 0.89 * unit, 0.141, 0.6);
          model.cloud(0.874 * width, 335, 1.13 * unit, 0.122, 2.2);
          model.cloud(0.283 * width, 439, 0.47 * unit, 0.106, 0.1);
          model.ridge(
            [
              [0, 427],
              [0.19, 507],
              [0.37, 613],
              [0.49, 578],
              [0.6, 612],
              [0.79, 461],
              [0.932, 476],
              [1, 503]
            ],
            728,
            0.128,
            6,
            8
          );
          model.birds(0.574 * width, 451, 6, 2.77 * unit, 0.96);
          drawSkyline(model, 711, 0.175, 0.191, 0.85);
          drawSkyline(model, 728, 0.255, 0.267, 1.1);
          model.lake(724, 0.65 * width, 0.161);
          model.plane = 0.417;
          (function(model2, originX, scale) {
            let rand2 = model2.random;
            model2.moving(Motion.float, 1.64, 68 * scale, 2.4);
            let boxAt = (dx, dy, width2, height, ink) => model2.box(
              originX + dx * scale,
              794 + dy * scale,
              width2 * scale,
              height * scale,
              ink,
              3 * scale
            );
            boxAt(-61, -12, 125, 8, 0.549);
            boxAt(-55, -4, 110, 5, 0.613);
            boxAt(-47, -25, 88, 13, 0.404);
            boxAt(-24, -34, 42, 9, 0.456);
            boxAt(17, -42, 11, 18, 0.608);
            boxAt(-18, -47, 2, 14, 0.64);
            boxAt(-19, -48, 5, 3, -0.71);
            for (let i = 0; i < 10; i++) {
              boxAt(-42 + 8 * i, -22, 5, 6, i % 4 == 0 ? 0.202 : -0.863);
            }
            for (let i = 0; i < 27; i++) {
              boxAt(-60 + 94 * rand2(), 16 * rand2() + 3, 8 + 29 * rand2(), 2, 0.096 + 0.17 * rand2());
            }
            model2.still();
          })(model, 0.574 * width, 0.82 * unit);
          model.plane = 0.48;
          let leftTowerX = (model.stacked ? 0.19 : 0.128) * width, rightTowerX = (model.stacked ? 0.79 : 0.849) * width, deckY = model.stacked ? 362 : 312, cableSag = (607 - deckY) * 0.87;
          model.rig(Rig.bridge, leftTowerX, rightTowerX, deckY);
          model.material = Material.metal;
          model.moving(Motion.suspension);
          drawSuspensionCable(model, -58, leftTowerX, 568, deckY, 22, unit);
          drawSuspensionCable(model, leftTowerX, rightTowerX, deckY, deckY, cableSag, unit);
          drawSuspensionCable(model, rightTowerX, width + 52, deckY, 568, 22, unit);
          model.still();
          for (let i = 0; i < 109; i++) {
            let x = i * width / 108;
            model.box(x, 643, 2, 27, 0.7, 1);
            model.line(x, 668, x + width / 108, 644, 2.67, 0.537, 1);
            if (i % 7 == 0) {
              model.box(x, 595, 2.6, 48, 0.49, 1.2);
              model.box(x, 595, 10, 2, 0.55, 1.3);
              model.box(x + 7, 597, 5, 4, -0.81);
            }
          }
          let deckEndX = width + 120;
          for (let x = -120; x < deckEndX; x += 18) {
            let segLength = Math.min(18.9, deckEndX - x);
            model.box(x, 668, segLength, 6, 0.596, 6);
            model.box(x, 642, segLength, 10, 0.631, 10);
            model.box(x, 640, segLength, 3, 0.3, 3);
          }
          for (let side of (!(function(model2) {
            let unit2 = Math.max(0.76, model2.unit), rand2 = model2.random;
            model2.moving(Motion.train, 0.456, 0.066, 522 * unit2);
            for (let carIndex = 0; carIndex < 5; carIndex++) {
              let carX = (100 * carIndex - 242) * unit2, boxAt = (dx, dy, width2, height, ink, depth = 1) => model2.box(
                carX + dx * unit2,
                641 - dy * unit2,
                width2 * unit2,
                height * unit2,
                ink,
                depth * unit2
              );
              boxAt(0, 31, 98, 27, 0.658, 7);
              boxAt(3, 35, 89, 4, 0.49, 6);
              boxAt(3, 27, 93, 12, 0.19, 2);
              boxAt(0, 10, 97, 2, 0.239);
              for (let windowIndex = 0; windowIndex < 8; windowIndex++) {
                boxAt(5 + 11 * windowIndex, 26, 8, 9, rand2() > 0.31 ? -0.94 : 0.41);
              }
              for (let wheelX of [8, 68]) boxAt(wheelX, 5, 21, 7, 0.71, 3);
              if (4 === carIndex) {
                for (let k = 0; k < 10; k++) {
                  boxAt(97 + 3 * k, 26 - 2.05 * k, 3.5, 23 - 2.05 * k, 0.481, 4);
                }
                boxAt(120, 9, 7, 4, -1, 4);
              }
            }
            model2.still();
          })(model), model.plane = 0.54, drawBridgeTower(model, leftTowerX, deckY - 5, unit), drawBridgeTower(model, rightTowerX, deckY - 5, unit), model.rig(), model.material = Material.block, model.plane = 0.79, [-1, 1])) {
            let marginSpan = width * (side < 0 ? 0.122 : 0.106);
            for (let i = -60; i < marginSpan; i += 13) {
              let x = side < 0 ? i : width - i, u = clamp(i / marginSpan), topY = snap(574 + 202 * u ** 2 + 9 * Math.sin(24 * u) + 7 * rand(), 11), shade = 0.45 + 0.107 * rand();
              model.box(x, topY, 14, 896 - topY, shade, 12);
              model.box(x, topY - 1, 14, 18, 0.687 * shade, 8);
              for (let k = 0; k < 3; k++) {
                model.box(x, topY + 142 * rand(), 6 + 9 * rand(), 57 * rand(), 0.84 * shade, 6);
              }
              if (rand() > 0.26) {
                model.pine(x, topY + 6, (27 + 58 * rand()) * unit, 1.23 * shade);
              }
            }
          }
          model.plane = 0.96;
          for (let i = 0; i < 44; i++) {
            let x = rand() * width, centerDist = 2 * Math.abs(x / width - 0.51), topY = 935 - centerDist ** 2 * 133 + 41 * rand();
            model.box(x, topY, 21 + 62 * rand(), 96, 0.484 + 0.24 * rand(), 18);
            if (centerDist > 0.74) {
              model.pine(x, topY + 7, 45 + 87 * rand(), 0.672);
            }
          }
        },
        islands: function(model) {
          let width = model.width, unit = model.unit;
          model.sun(0.837 * width, 232, 87 * unit, 0.137);
          model.plane = 0.075;
          model.cloud(0.857 * width, 272, 0.89 * unit, 0.084, 0.4);
          model.cloud(0.168 * width, 509, 0.67 * unit, 0.127, 0.9);
          model.cloud(0.423 * width, 591, 1.38 * unit, 0.108, 1.56);
          model.ridge(
            [
              [0, 700],
              [0.07, 621],
              [0.26, 743],
              [0.38, 687],
              [0.56, 746],
              [0.61, 622],
              [0.71, 712],
              [0.91, 532],
              [1, 707]
            ],
            970,
            0.089,
            6,
            10
          );
          model.plane = 0.203;
          drawIsland(model, 0.483 * width, 573, 0.49 * unit, 0.25, "forest");
          drawIsland(model, 0.961 * width, 479, 0.479 * unit, 0.302, "town");
          model.plane = 0.303;
          model.cloud(0.841 * width, 607, 1.28 * unit, 0.127, 4.4);
          model.cloud(0.274 * width, 708, 1.65 * unit, 0.139, 4.74);
          model.birds(0.603 * width, 281, 5, 3.8 * unit, 2.3);
          drawHotAirBalloon(model, 0.466 * width, 416, 0.79 * unit, 0.383, 0.125);
          model.plane = 0.468;
          drawIsland(
            model,
            0.191 * width,
            726,
            (model.stacked ? 1.04 : 0.841) * unit,
            0.44,
            "town"
          );
          model.plane = 0.649;
          drawIsland(
            model,
            (model.stacked ? 0.658 : 0.726) * width,
            model.stacked ? 480 : 561,
            Math.min(1.31, (model.stacked ? 1.77 : 1.32) * unit),
            0.543,
            "farm"
          );
          model.plane = 0.744;
          drawHotAirBalloon(model, 0.385 * width, 698, 1.04 * unit, 0.525, 1.3);
          model.cloud(0.089 * width, 838, 1.48 * unit, 0.222, 3.2);
          model.cloud(0.571 * width, 878, 1.53 * unit, 0.173, 2.61);
          model.cloud(0.93 * width, 828, 1.43 * unit, 0.257, 4);
          model.plane = 0.91;
          model.cloud(-0.08 * width, 939, 2.64 * unit, 0.331, 2.4);
          model.cloud(1.05 * width, 962, 2.48 * unit, 0.322, 5);
        },
        harbor: function(model) {
          let width = model.width, sceneWidth = model.stacked ? width : 0.49 * width, unit = Math.min(1, sceneWidth / 727), rand = model.random, lighthouseX = 0.396 * sceneWidth;
          model.sun(0.675 * sceneWidth, 490, 87 * unit, 0.123);
          model.plane = 0.103;
          model.cloud(0.07 * sceneWidth, 470, 1.14 * unit, 0.098, 0.6);
          model.birds(0.754 * sceneWidth, 549, 5, 2.61 * unit, 1.32);
          model.ridge(
            [
              [0, 512],
              [0.1, 576],
              [0.24, 658],
              [0.42, 618],
              [0.56, 711],
              [1, 586]
            ],
            728,
            0.168,
            7,
            9
          );
          model.lake(714, 0.65 * sceneWidth, 0.173);
          model.plane = 0.481;
          drawSailboat(model, sceneWidth * (model.stacked ? 0.821 : 0.748), 788, 0.68 * unit, 2.4);
          model.plane = 0.574;
          model.rig(Rig.coast, lighthouseX, 658, unit);
          for (let x = -44; x < 0.644 * sceneWidth; x += 9) {
            let u = clamp(x / sceneWidth), onPoint = x >= lighthouseX - 51 * unit && x <= lighthouseX + 132 * unit, ridgeTop = 705 - 79 * bell((u - 0.32) * 6.2) + 13 * Math.sin(44 * u), topY = onPoint ? 656 : snap(ridgeTop - 24 * rand() + 47 * clamp((u - 0.55) * 12), 7), bottomY = snap(807 - 82 * u + 14 * Math.sin(21 * u) + 12 * rand(), 6), shade = 0.376 + 0.16 * rand() + 0.054 * Math.sin(58 * u);
            model.box(x, topY, 10, bottomY - topY, shade, 10);
            for (let ledgeY = topY + 8; ledgeY < bottomY - 9; ledgeY += 12) {
              let ledgeDepth = 6 + 4 * Math.sin(0.131 * x + 0.044 * ledgeY);
              model.box(
                x,
                ledgeY,
                9.3,
                11.9,
                shade * (0.76 + 0.37 * rand()),
                ledgeDepth,
                0.94,
                ledgeDepth,
                Material.stone
              );
            }
            model.box(x, topY - 2, 10, 11, 0.68 * shade, 12);
            for (let k = 0; k < 4; k++) {
              let y = topY + snap((bottomY - topY) * rand(), 7);
              model.box(
                x,
                y,
                5 + 5 * rand(),
                Math.min(11 + 42 * rand(), bottomY - y),
                shade * (0.65 + 0.28 * rand()),
                5
              );
            }
            model.box(x - 6, bottomY - 15, 18, 14, 1.11 * shade, 13);
            model.reflection(x, bottomY, 11, shade);
            if (rand() > 0.46 && !onPoint) {
              model.pine(x, topY + 3, unit * (27 + 63 * rand()), 0.464);
            }
          }
          model.box(
            lighthouseX - 45 * unit,
            658 - 3 * unit,
            175 * unit,
            10 * unit,
            0.586,
            11 * unit
          );
          model.box(
            lighthouseX - 48 * unit,
            658 - 6 * unit,
            181 * unit,
            4 * unit,
            0.327,
            10 * unit
          );
          model.rig(Rig.lighthouse, lighthouseX, 658, unit);
          model.material = Material.metal;
          let towerTopY = 658 - 204 * unit;
          for (let row = 0; row < 23; row++) {
            let radius = (19 + 0.631 * row) * unit, stripeInk = Math.floor(row / 5) % 2 == 0 ? 0.59 : 0.21, y = 658 - (23 - row) * 8 * unit, columns = Math.ceil(radius / (4 * unit)), colStep = radius / columns;
            for (let col = -columns; col < columns; col++) {
              let u = (col + 0.5) / columns, halfDepth = Math.sqrt(1 - u * u) * radius, ink = stripeInk * (0.91 + 0.27 * u + 0.043 * Math.cos(2 * col + row));
              model.box(
                lighthouseX + col * colStep,
                y,
                colStep + 0.32,
                8.45 * unit,
                ink,
                2 * halfDepth,
                1,
                halfDepth
              );
            }
            if (row % 6 == 1) {
              model.box(
                lighthouseX - 6 * unit,
                y,
                12 * unit,
                15 * unit,
                0.69,
                4 * unit,
                1,
                radius + 2 * unit
              );
              model.box(
                lighthouseX - 4 * unit,
                y + 2 * unit,
                8 * unit,
                11 * unit,
                -0.96,
                3 * unit,
                1,
                radius + 3 * unit
              );
              model.box(
                lighthouseX - 7 * unit,
                y + 13 * unit,
                14 * unit,
                2.6 * unit,
                0.456,
                6 * unit,
                1,
                radius + 5 * unit
              );
            }
          }
          model.box(
            lighthouseX - 35 * unit,
            towerTopY + 16 * unit,
            71 * unit,
            10 * unit,
            0.662,
            53 * unit,
            1,
            26 * unit
          );
          model.box(
            lighthouseX - 30 * unit,
            towerTopY + 25 * unit,
            60 * unit,
            6 * unit,
            0.443,
            45 * unit,
            1,
            22 * unit
          );
          model.box(
            lighthouseX - 21 * unit,
            towerTopY - 12 * unit,
            42 * unit,
            29 * unit,
            0.754,
            36 * unit,
            1,
            19 * unit
          );
          model.box(
            lighthouseX - 16 * unit,
            towerTopY - 9 * unit,
            32 * unit,
            23 * unit,
            -0.99,
            6 * unit,
            1,
            21 * unit,
            Material.lamp
          );
          for (let i = -3; i <= 3; i++) {
            let z = 32 * Math.sqrt(1 - (i / 3.32) ** 2) * unit;
            model.box(
              lighthouseX + 10 * i * unit,
              towerTopY + 6 * unit,
              2 * unit,
              12 * unit,
              0.71,
              2 * unit,
              1,
              z
            );
            model.box(
              lighthouseX + (10 * i - 4) * unit,
              towerTopY + 5 * unit,
              10.1 * unit,
              2.3 * unit,
              0.74,
              2 * unit,
              1,
              z
            );
          }
          for (let tier = 0; tier < 8; tier++) {
            let roofInset = (32 - 4 * tier) * unit;
            model.box(
              lighthouseX - roofInset,
              towerTopY - (16 + 4 * tier) * unit,
              2 * roofInset,
              4.55 * unit,
              0.64 + tier % 2 * 0.069,
              1.58 * roofInset,
              1,
              0.79 * roofInset
            );
          }
          model.box(
            lighthouseX - unit,
            towerTopY - 69 * unit,
            3 * unit,
            25 * unit,
            0.718,
            2 * unit
          );
          model.box(
            lighthouseX - 2 * unit,
            towerTopY - 70 * unit,
            5 * unit,
            5 * unit,
            -0.995,
            4 * unit
          );
          model.rig(Rig.coast, lighthouseX, 658, unit);
          drawCottage(model, lighthouseX + 51 * unit, 658 - 5 * unit, 1.37 * unit, 0.593);
          model.rig(Rig.lighthouse, lighthouseX, 658, unit);
          model.moving(Motion.beacon, lighthouseX, towerTopY, unit);
          for (let ray = 0; ray < 79; ray++) {
            let u = ray / 80;
            model.box(
              lighthouseX + unit * ray * 4,
              towerTopY - (5 + 34 * u) * unit,
              4.5 * unit,
              (9 + 68 * u) * unit,
              -0.883,
              0,
              0.38 * (1 - u),
              21 * unit
            );
          }
          model.still();
          model.rig();
          model.material = Material.block;
          model.plane = 0.872;
          for (let i = 0; i < 194; i++) {
            let x = rand() * sceneWidth, y = 911 - 129 * bell(x / (0.364 * sceneWidth)) + 45 * rand();
            model.box(x, y, 19 + 39 * rand(), 83, 0.474 + 0.21 * rand(), 14);
          }
        },
        clouds: function(model) {
          let centerX = model.width / 2, spanWidth = Math.min(model.width, 2470), scale = Math.min(1, spanWidth / 1520), cloudAt = (posX, y, cloudScale, ink) => {
            model.cloud(
              centerX + (posX - 0.5) * spanWidth,
              y,
              cloudScale * scale,
              ink,
              13 * posX
            );
          };
          model.plane = 0.16;
          cloudAt(0.163, 565, 0.79, 0.126);
          cloudAt(0.86, 504, 0.71, 0.131);
          cloudAt(0.23, 832, 1.1, 0.156);
          cloudAt(0.79, 819, 1.47, 0.161);
          model.plane = 0.43;
          cloudAt(0.1, 881, 2.58, 0.229);
          cloudAt(0.947, 869, 2.56, 0.247);
          cloudAt(0.311, 920, 1.52, 0.17);
          cloudAt(0.674, 922, 1.33, 0.196);
          for (let i = 0; i < 7; i++) {
            let edgeFactor = Math.abs(i - 3) / 3;
            cloudAt(
              0.073 + 0.144 * i,
              961 - 32 * edgeFactor,
              1.18 + 0.68 * edgeFactor,
              0.155 + 0.014 * i
            );
          }
          model.plane = 0.75;
          cloudAt(0.128, 986, 2.38, 0.347);
          cloudAt(0.883, 987, 2.38, 0.351);
          cloudAt(0.32, 1014, 1.57, 0.284);
          cloudAt(0.64, 1021, 1.3, 0.264);
          cloudAt(0.49, 1014, 1.34, 0.218);
        }
      };
      SCENE_LAMP_POSITIONS = {
        peaks: [0.738, 0.34, 0.16, 0.71],
        tide: [0.204, 0.451, 0.496, 0.34],
        crossing: [0.819, 0.494, 0.18, 0.48],
        islands: [0.729, 0.432, 0.178, 0.64],
        harbor: [0.193, 0.5, 0.09, 0.696],
        clouds: [0.16, 0.87, 0.84, 0.88]
      };
      CUBE_FACE_INDICES = new Uint8Array([
        0,
        2,
        1,
        1,
        2,
        3,
        4,
        5,
        6,
        6,
        5,
        7,
        0,
        4,
        2,
        2,
        4,
        6,
        1,
        3,
        5,
        3,
        7,
        5,
        0,
        1,
        4,
        1,
        5,
        4,
        2,
        6,
        3,
        3,
        6,
        7
      ]);
      createLandscapeRenderer = function(gl, photograph) {
        let landscapeProgram = createShaderProgram(
          gl,
          landscapeVertexShader,
          landscapeFragmentShader
        );
        if (!landscapeProgram) {
          return null;
        }
        let printProgram = createShaderProgram(gl, plateVertex, landscapePrintFragmentShader), cubeIndexBuffer = gl.createBuffer();
        if (!printProgram || !cubeIndexBuffer) {
          gl.deleteBuffer(cubeIndexBuffer);
          gl.deleteProgram(landscapeProgram);
          gl.deleteProgram(printProgram);
          return null;
        }
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, cubeIndexBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, CUBE_FACE_INDICES, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
        let createUniformMap = (program, ...names) => Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)])), landscapeUniforms = createUniformMap(
          landscapeProgram,
          "canvas",
          "viewport",
          "eye",
          "elapsed",
          "illumination",
          "phase",
          "progress",
          "city",
          "pulse",
          "entrance",
          "aspect",
          "portrait",
          "quiet",
          "clearway",
          "isFlight",
          "flares",
          "terrainPass",
          "firstInstance",
          "density",
          "copyBox",
          "night",
          "prism",
          "tip",
          "trail"
        ), printUniforms = createUniformMap(
          printProgram,
          "canvas",
          "viewport",
          "dark",
          "lamps",
          "cardInset",
          "prism",
          "tip",
          "bloom"
        );
        for (let [unit, name] of (gl.useProgram(printProgram), gl.uniform1i(gl.getUniformLocation(printProgram, "pigments"), 4), ["film", "tight", "soft", "wide"].entries()))
          gl.uniform1i(gl.getUniformLocation(printProgram, name), unit);
        gl.uniform1f(printUniforms.bloom, 1.13);
        let createLandscapeMesh = (instanceData, sceneName) => {
          let lampIndices = [];
          if (sceneName) {
            for (let offset = 0; offset < instanceData.length; offset += INSTANCE_FLOATS) {
              if (instanceData[offset + 17] === Material.lamp) {
                lampIndices.push(offset / INSTANCE_FLOATS);
              }
            }
          }
          let vao = gl.createVertexArray(), terrainRanges = [], instanceBuffer = gl.createBuffer(), lampVao = lampIndices.length ? gl.createVertexArray() : null, lampIndexBuffer = lampIndices.length ? gl.createBuffer() : null, dispose = () => {
            for (let range of (gl.deleteVertexArray(vao), terrainRanges))
              range.array !== vao && gl.deleteVertexArray(range.array);
            gl.deleteVertexArray(lampVao);
            gl.deleteBuffer(instanceBuffer);
            gl.deleteBuffer(lampIndexBuffer);
          };
          if (!instanceBuffer || !vao || lampIndices.length && (!lampVao || !lampIndexBuffer)) {
            throw dispose(), Error("Unable to allocate landscape");
          }
          gl.bindBuffer(gl.ARRAY_BUFFER, instanceBuffer);
          gl.bufferData(gl.ARRAY_BUFFER, instanceData, gl.STATIC_DRAW);
          let setupVao = (targetVao, indexBuffer, divisor, firstInstance = 0) => {
            gl.bindVertexArray(targetVao);
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
            for (let attribIndex = 0; attribIndex < 5; attribIndex++) {
              gl.enableVertexAttribArray(attribIndex);
              gl.vertexAttribPointer(
                attribIndex,
                Math.min(4, INSTANCE_FLOATS - 4 * attribIndex),
                gl.FLOAT,
                false,
                4 * INSTANCE_FLOATS,
                firstInstance * INSTANCE_FLOATS * 4 + 16 * attribIndex
              );
              gl.vertexAttribDivisor(attribIndex, divisor);
            }
          };
          if (setupVao(vao, cubeIndexBuffer, 1), "peaks" === sceneName) {
            for (let offset = 0; offset < instanceData.length; offset += INSTANCE_FLOATS) {
              let rigKind = instanceData[offset + 12], isRock = (rigKind === Rig.summit || rigKind === Rig.foothill) && 1 === instanceData[offset + 7] && instanceData[offset + 8] === Motion.still, startsNewPillar = rigKind === Rig.summit && instanceData[offset + 13] !== instanceData[offset + 13 - INSTANCE_FLOATS], lastRange = terrainRanges[terrainRanges.length - 1];
              if (lastRange?.rock === isRock && !startsNewPillar) {
                lastRange.count++;
                continue;
              }
              let instanceStart = offset / INSTANCE_FLOATS, rangeVao = instanceStart ? gl.createVertexArray() : vao;
              if (!rangeVao) {
                throw dispose(), Error("Unable to allocate terrain range");
              }
              if (instanceStart) {
                setupVao(rangeVao, cubeIndexBuffer, 1, instanceStart);
              }
              terrainRanges.push({
                array: rangeVao,
                start: instanceStart,
                count: 1,
                rock: isRock
              });
            }
          }
          if (lampVao && lampIndexBuffer) {
            setupVao(lampVao, lampIndexBuffer, 0);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(lampIndices), gl.STATIC_DRAW);
          }
          gl.bindVertexArray(null);
          gl.bindBuffer(gl.ARRAY_BUFFER, null);
          let instanceCount = instanceData.length / INSTANCE_FLOATS, drawInstances = (count) => gl.drawElementsInstanced(
            gl.TRIANGLES,
            CUBE_FACE_INDICES.length,
            gl.UNSIGNED_BYTE,
            0,
            count
          );
          return {
            dispose,
            drawLights() {
              if (lampVao) {
                gl.useProgram(landscapeProgram);
                gl.uniform1i(landscapeUniforms.flares, 1);
                gl.bindVertexArray(lampVao);
                gl.drawElements(gl.POINTS, lampIndices.length, gl.UNSIGNED_INT, 0);
                gl.uniform1i(landscapeUniforms.flares, 0);
              }
            },
            draw(count = instanceCount) {
              gl.bindVertexArray(vao);
              drawInstances(count);
            },
            drawTerrain(splitPasses) {
              for (let range of terrainRanges) {
                if (gl.bindVertexArray(range.array), gl.uniform1f(landscapeUniforms.firstInstance, range.start), range.rock) {
                  if (gl.disable(gl.BLEND), splitPasses && gl.uniform1i(landscapeUniforms.terrainPass, 1), drawInstances(range.count), gl.enable(gl.BLEND), !splitPasses) {
                    continue;
                  }
                  gl.uniform1i(landscapeUniforms.terrainPass, 2);
                }
                drawInstances(range.count);
                if (range.rock) {
                  gl.uniform1i(landscapeUniforms.terrainPass, 0);
                }
              }
              gl.uniform1f(landscapeUniforms.firstInstance, 0);
            }
          };
        }, sceneCache = /* @__PURE__ */ new Map(), fallbackFlightMesh = createLandscapeMesh(new Float32Array(TRAVELLERS * INSTANCE_FLOATS)), getSceneResources = (name, width, stacked) => {
          let entry = sceneCache.get(name);
          if (!entry || entry.stacked !== stacked || Math.abs(entry.width / width - 1) > 0.015) {
            entry?.mesh.dispose();
            entry?.pieces?.dispose();
            let instanceData = (function(name2, width2, stacked2 = width2 < 1240) {
              let model = new Landscape(
                width2,
                345 + 197 * Object.keys(SCENE_BUILDERS).indexOf(name2),
                stacked2,
                "peaks" === name2 ? 40960 : void 0
              );
              SCENE_BUILDERS[name2](model);
              return model.data;
            })(name, width, stacked);
            entry = {
              width,
              stacked,
              mesh: createLandscapeMesh(instanceData, name),
              pieces: "clouds" === name ? null : createLandscapeMesh(takeSamples(instanceData, width))
            };
            sceneCache.set(name, entry);
          }
          return entry;
        };
        return {
          draw(state, views, passages) {
            let {
              width,
              height,
              scroll,
              time,
              dark,
              still,
              brush
            } = state;
            gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
            gl.useProgram(landscapeProgram);
            gl.uniform2f(landscapeUniforms.viewport, width, height);
            gl.uniform2f(landscapeUniforms.eye, state.x, state.y);
            gl.uniform1f(landscapeUniforms.elapsed, time);
            gl.uniform1f(landscapeUniforms.illumination, brush.illumination);
            gl.uniform1f(landscapeUniforms.pulse, state.pulse);
            gl.uniform1f(landscapeUniforms.night, Number(dark));
            let prismData = state.prism.sample();
            for (let view of (gl.uniform4fv(landscapeUniforms.prism, prismData), gl.uniform1i(landscapeUniforms.isFlight, 0), gl.uniform1i(landscapeUniforms.flares, 0), gl.uniform1f(landscapeUniforms.density, gl.drawingBufferHeight / height), views)) {
              let screenTop = view.top - scroll;
              if (screenTop >= height || screenTop + view.height <= 0) {
                continue;
              }
              let scale = ART_HEIGHT * width / view.height, isClouds = "clouds" === view.name, dispersionPhase = still || isClouds ? 0 : dispersion(view, height, scroll);
              if (Math.abs(dispersionPhase) >= 1) {
                continue;
              }
              let { mesh } = getSceneResources(view.name, scale, width <= 900), brushPressure = view.name !== brush.scene || still ? 0 : brush.pressure * (isClouds ? 0.22 : 1), [copyLeft, copyTop, copyRight, copyBottom] = view.copy, setCanvasUniforms = (uniforms) => {
                gl.uniform4f(uniforms.canvas, screenTop, view.height, scale, view.right);
                gl.uniform4f(uniforms.tip, brush.x, brush.y, brushPressure, brush.speed);
              };
              if (!photograph(
                () => {
                  gl.useProgram(landscapeProgram);
                  setCanvasUniforms(landscapeUniforms);
                  gl.uniform4f(
                    landscapeUniforms.copyBox,
                    copyLeft,
                    copyTop - scroll,
                    copyRight,
                    copyBottom - scroll
                  );
                  gl.uniform1f(landscapeUniforms.entrance, isClouds ? 1 : state.entrance);
                  gl.uniform1f(landscapeUniforms.quiet, Number(!still && !isClouds));
                  gl.uniform1f(landscapeUniforms.phase, dispersionPhase);
                  gl.uniform2f(landscapeUniforms.trail, brush.trailX, brush.trailY);
                  gl.enable(gl.CULL_FACE);
                  gl.frontFace(gl.CW);
                  gl.enable(gl.BLEND);
                  if ("peaks" === view.name) {
                    mesh.drawTerrain(state.entrance < 1 || 0 !== dispersionPhase);
                  } else {
                    mesh.draw();
                  }
                  gl.frontFace(gl.CCW);
                  gl.disable(gl.CULL_FACE);
                },
                (prismUniform) => {
                  gl.useProgram(printProgram);
                  setCanvasUniforms(printUniforms);
                  gl.uniform2f(printUniforms.viewport, width, height);
                  gl.uniform1f(printUniforms.cardInset, view.cardInset ?? 0);
                  gl.uniform4fv(printUniforms.prism, prismUniform);
                  gl.uniform1f(printUniforms.dark, Number(dark));
                  let [lampAX, lampAY, lampBX, lampBY] = SCENE_LAMP_POSITIONS[view.name];
                  gl.uniform4f(
                    printUniforms.lamps,
                    width <= 900 && "harbor" === view.name ? 0.396 : lampAX,
                    lampAY,
                    lampBX,
                    lampBY
                  );
                  gl.enable(gl.BLEND);
                  gl.drawArrays(gl.TRIANGLES, 0, 3);
                  mesh.drawLights();
                },
                prismData
              )) {
                throw Error("Unable to develop landscape");
              }
            }
            let transitInfo = still ? null : transit(passages, height, scroll);
            if (transitInfo) {
              gl.useProgram(landscapeProgram);
              gl.disable(gl.DEPTH_TEST);
              gl.enable(gl.BLEND);
              gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
              gl.uniform1i(landscapeUniforms.isFlight, 1);
              gl.uniform1f(landscapeUniforms.entrance, state.entrance);
              gl.uniform1f(landscapeUniforms.quiet, 1);
              gl.frontFace(gl.CW);
              gl.enable(gl.CULL_FACE);
              let { path, endpoint, phase, progress } = transitInfo, {
                name: sceneName,
                height: endpointHeight,
                overscan = 0,
                right: rightInset,
                copy: [copyLeft, copyTop, copyRight, copyBottom]
              } = endpoint, scale = ART_HEIGHT * width / endpointHeight, flightMesh = sceneName && 1 > Math.abs(phase) ? getSceneResources(sceneName, scale, width <= 900).pieces ?? fallbackFlightMesh : fallbackFlightMesh;
              if (gl.uniform1i(landscapeUniforms.city, Number(!sceneName)), !sceneName) {
                let aspect = width / (endpointHeight + overscan);
                gl.uniform1f(landscapeUniforms.aspect, aspect);
                gl.uniform1f(landscapeUniforms.portrait, portraitBlend(aspect));
                gl.uniform2f(landscapeUniforms.eye, state.x, -state.y);
              }
              gl.uniform1f(landscapeUniforms.progress, progress);
              gl.uniform1f(landscapeUniforms.phase, phase);
              gl.uniform4f(
                landscapeUniforms.canvas,
                endpoint.top - scroll - overscan,
                endpointHeight + overscan,
                scale,
                rightInset
              );
              gl.uniform4f(
                landscapeUniforms.copyBox,
                copyLeft,
                copyTop - scroll,
                copyRight,
                copyBottom - scroll
              );
              gl.uniform4f(
                landscapeUniforms.tip,
                brush.x,
                brush.y,
                sceneName === brush.scene ? brush.pressure : 0,
                brush.speed
              );
              gl.uniform2f(landscapeUniforms.trail, brush.trailX, brush.trailY);
              gl.uniform4f(
                landscapeUniforms.clearway,
                path.clearStart - scroll,
                path.leftTurn - scroll,
                path.rightTurn - scroll,
                path.inset
              );
              flightMesh.draw(Math.min(TRAVELLERS, Math.ceil((width <= 900 ? 0.33 : 0.36) * width)));
            }
            gl.frontFace(gl.CCW);
            gl.disable(gl.CULL_FACE);
            gl.bindVertexArray(null);
            gl.disable(gl.BLEND);
          },
          dispose() {
            for (let entry of (fallbackFlightMesh.dispose(), sceneCache.values()))
              entry.mesh.dispose(), entry.pieces?.dispose();
            sceneCache.clear();
            gl.deleteBuffer(cubeIndexBuffer);
            gl.deleteProgram(landscapeProgram);
            gl.deleteProgram(printProgram);
          }
        };
      };
    }
  });

  // PixelCity/pixel-city-background/src/index.js
  var index_exports = {};
  __export(index_exports, {
    Landscape: () => Landscape,
    PrismHover: () => PrismHover,
    cityModel: () => CityModel_default,
    createCinemaRenderer: () => createCinemaRenderer,
    createLandscapeRenderer: () => createLandscapeRenderer,
    createScrollCityRenderer: () => createScrollCityRenderer,
    portraitBlend: () => portraitBlend,
    scrollCityModel: () => scrollCityModel,
    startPixelCity: () => startPixelCity
  });

  // PixelCity/pixel-city-background/src/utils/SceneMode.js
  var SCENE_MODE = "voxel-city";

  // PixelCity/pixel-city-background/src/stage/PixelCityStage.js
  init_LandscapePrimitives();
  init_LandscapeTransition();
  init_PrismHover();
  var INTERACTIVE_SELECTOR = "a, button, form, input, textarea, .journey-accordion";
  var LandscapeBrush = class {
    constructor() {
      __publicField(this, "scene", null);
      __publicField(this, "x", 0);
      __publicField(this, "y", 0);
      __publicField(this, "trailX", 0);
      __publicField(this, "trailY", 0);
      __publicField(this, "pressure", 0);
      __publicField(this, "speed", 0);
      __publicField(this, "illumination", 0);
      __publicField(this, "target", null);
      __publicField(this, "clientX", 0);
      __publicField(this, "clientY", 0);
      __publicField(this, "tap", 0);
    }
    move(event, isTouch = false) {
      let hitElement = event.target, sceneName = hitElement instanceof Element && !hitElement.closest(INTERACTIVE_SELECTOR) ? hitElement.closest("[data-pixel-scene]")?.dataset.pixelScene : null;
      if (sceneName && "home" !== sceneName) {
        this.clientX = event.clientX;
        this.clientY = event.clientY;
        this.target = sceneName;
        this.tap = 0.41 * !!isTouch;
      } else {
        this.leave();
      }
    }
    leave() {
      this.tap = 0;
      this.target = null;
    }
    reset() {
      this.leave();
      this.scene = null;
      this.pressure = this.speed = this.illumination = 0;
    }
    get moving() {
      return this.speed > 0.01 || !!this.target && this.illumination < 1 || this.pressure > 1e-3 && this.pressure < 0.998;
    }
    step(dt, scrollY, views) {
      if (!this.target && !this.scene) {
        return;
      }
      let view = views.find((item) => item.name === this.target), pageY = this.clientY + scrollY;
      if (this.tap > 0 && (this.tap -= dt, this.tap <= 0 && this.leave()), view && (pageY < view.top || pageY >= view.top + view.height || view.right > 0 && this.clientX >= view.right) && this.leave(), view && this.target) {
        let scale = ART_HEIGHT / view.height, localX = this.clientX * scale, localY = (pageY - view.top) * scale;
        if (this.scene !== view.name) {
          this.x = this.trailX = localX;
          this.y = this.trailY = localY;
          this.pressure = this.speed = this.illumination = 0;
          this.scene = view.name;
        }
        let followEase = 1 - Math.exp(-(17 * dt));
        this.x += (localX - this.x) * followEase;
        this.y += (localY - this.y) * followEase;
        this.illumination = Math.min(1, this.illumination + dt / 0.9);
      }
      let trailEase = 1 - Math.exp(-(5.8 * dt));
      this.trailX += (this.x - this.trailX) * trailEase;
      this.trailY += (this.y - this.trailY) * trailEase;
      let speedTarget = clamp(Math.hypot(this.x - this.trailX, this.y - this.trailY) / 178);
      this.speed += (speedTarget - this.speed) * (1 - Math.exp(-(11 * dt)));
      let pressTarget = Number(null !== this.target);
      this.pressure += (pressTarget - this.pressure) * (1 - Math.exp(-dt * (pressTarget ? 8.4 : 5.4)));
      if (!this.target && this.pressure < 1e-3) {
        this.reset();
      }
    }
  };
  var activeInstances = /* @__PURE__ */ new WeakMap();
  function startPixelCity(canvas) {
    let cleanupResources, existingCleanup = activeInstances.get(canvas);
    if (existingCleanup) {
      return existingCleanup;
    }
    let journeyRoot = canvas.closest(".pixel-journey");
    if (!journeyRoot || !canvas.isConnected) {
      return;
    }
    let disposed = false;
    function disposeInstance() {
      if (!disposed) {
        disposed = true;
        cleanupResources?.();
        activeInstances.delete(canvas);
      }
    }
    (async () => {
      let layout, [
        { createScrollCityRenderer: createScrollCityRenderer2 },
        { createLandscapeRenderer: createLandscapeRenderer2 }
      ] = await Promise.all([
        Promise.resolve().then(() => (init_ScrollCityRenderer(), ScrollCityRenderer_exports)),
        Promise.resolve().then(() => (init_LandscapeRenderer(), LandscapeRenderer_exports))
      ]);
      if (disposed) {
        return;
      }
      let gl = canvas.getContext("webgl2", {
        alpha: true,
        depth: false,
        antialias: false,
        stencil: false,
        premultipliedAlpha: true
      });
      if (!gl) {
        journeyRoot.dataset.scenery = "off";
        return;
      }
      let reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)"), forcedColorsQuery = window.matchMedia("(forced-colors: active)"), coarsePointerQuery = window.matchMedia("(pointer: coarse)"), cityRenderer = null, landscapeRenderer = null, rafId = 0, lastFrameTime = 0, layoutDirty = true, forceRender = false, failed = false, elapsedTime = 0, entranceProgress = 0, clickPulse = 0, focusBlend = 0, pointerTargetX = 0, pointerTargetY = 0, eyeX = 0, eyeY = 0, brush = new LandscapeBrush(), prism = new PrismHover(), lastPointer = null, updatePrismAtTarget = (target, ignite = false) => lastPointer && target instanceof Element && target.closest("[data-hero-root], [data-pixel-scene]") && !target.closest(INTERACTIVE_SELECTOR) ? (ignite ? prism.ignite(lastPointer.x, lastPointer.y) : prism.move(lastPointer.x, lastPointer.y), true) : (prism.leave(), false), viewportWidth = 1, viewportHeight = 1, heroRootEl = journeyRoot.querySelector("[data-hero-root]"), homeSectionEl = journeyRoot.closest("main")?.parentElement?.querySelector(':scope > [data-pixel-scene="home"]') ?? null, isRenderable = () => !document.hidden && !forcedColorsQuery.matches && !failed && !disposed, disposeRenderers = () => {
        if (rafId) {
          cancelAnimationFrame(rafId);
        }
        rafId = 0;
        cityRenderer?.dispose();
        landscapeRenderer?.dispose();
        cityRenderer = null;
        landscapeRenderer = null;
        canvas.removeAttribute("data-studio-3d");
      }, handleRenderFailure = () => {
        failed = true;
        disposeRenderers();
        journeyRoot.dataset.scenery = "off";
      };
      function renderFrame(now) {
        if (rafId = 0, forceRender = false, !canvas.isConnected) {
          return disposeInstance();
        }
        if (isRenderable()) {
          try {
            ((now2) => {
              if (!cityRenderer || !landscapeRenderer) {
                return;
              }
              if (layoutDirty) {
                let maxPixels, pixelRatio, bufferWidth, bufferHeight;
                viewportWidth = Math.max(1, canvas.clientWidth);
                viewportHeight = Math.max(1, canvas.clientHeight);
                maxPixels = coarsePointerQuery.matches ? 83e4 : 23e5;
                pixelRatio = Math.min(
                  devicePixelRatio || 1,
                  coarsePointerQuery.matches ? 1.35 : 1.75,
                  Math.sqrt(maxPixels / (viewportWidth * viewportHeight))
                );
                bufferWidth = Math.max(1, Math.floor(viewportWidth * pixelRatio));
                bufferHeight = Math.max(1, Math.floor(viewportHeight * pixelRatio));
                if (canvas.width !== bufferWidth) {
                  canvas.width = bufferWidth;
                }
                if (canvas.height !== bufferHeight) {
                  canvas.height = bufferHeight;
                }
                layout = (function(container, width, homeCandidate) {
                  let prevBox, prevEl, homeEl = homeCandidate?.offsetHeight ? homeCandidate : null, isNarrow = width <= 900, cities = [], views = [], passages = [], scrollY2 = window.scrollY, sections = Array.from(
                    container.querySelectorAll("[data-hero-root], [data-pixel-scene]")
                  );
                  if (homeEl) {
                    sections.push(homeEl);
                  }
                  let modelsAnchorEl = container.querySelector("#models > div"), toDocumentRect = (el) => {
                    let rect = el.getBoundingClientRect();
                    return [rect.left, rect.top + scrollY2, rect.right, rect.bottom + scrollY2];
                  };
                  for (let el of sections) {
                    let currentBox, [left, top, , bottom] = toDocumentRect(el), height = bottom - top, sceneName = el.dataset.pixelScene, copyEl = el.querySelector("[data-scenic-copy]"), copyRect = copyEl ? toDocumentRect(copyEl) : [0, 0, 0, 0], isHero = el.hasAttribute("data-hero-root"), isClouds = "clouds" === sceneName, isHome = el === homeEl, accordionEl = el.querySelector(".journey-accordion"), accordionRect = accordionEl ? toDocumentRect(accordionEl) : null, blockTop = top, blockBottom = bottom;
                    if (isHero || isHome) {
                      let overscan = isHome ? height * (width < 640 ? 0.82 : 0.46) : 0;
                      currentBox = {
                        top,
                        height,
                        copy: copyRect,
                        right: 0,
                        overscan
                      };
                      let subject = new Float32Array(20);
                      subject[16] = -overscan / (height + overscan);
                      let titleEl = isHero && el.querySelector(".pixel-hero-title");
                      if (titleEl) {
                        subject[1] = (toDocumentRect(titleEl)[1] - top) / height;
                      }
                      cities.push({
                        top,
                        height,
                        subject,
                        overscan,
                        hero: isHero
                      });
                    } else {
                      if (isNarrow && !isClouds && (blockTop = copyRect[3] - 13, accordionRect && (blockBottom = accordionRect[1] - 25)), !isNarrow && accordionRect) {
                        let spanHeight = Math.min(height, 0.69 * width);
                        blockBottom = Math.min(
                          bottom,
                          (blockTop = Math.max(top, copyRect[3] - 0.237 * spanHeight)) + spanHeight
                        );
                      }
                      let viewItem = {
                        name: sceneName,
                        top: blockTop,
                        height: Math.max(1, blockBottom - blockTop),
                        copy: copyRect,
                        right: !isNarrow && accordionRect ? accordionRect[0] - 8 : 0,
                        cardInset: isClouds ? left : 0
                      };
                      if (views.push(viewItem), isClouds) {
                        continue;
                      }
                      currentBox = viewItem;
                    }
                    if (prevEl && prevBox) {
                      let neighborEl = prevEl.nextElementSibling;
                      if (prevEl.hasAttribute("data-hero-root")) {
                        neighborEl = modelsAnchorEl;
                      }
                      if (isHome) {
                        neighborEl = el.previousElementSibling?.querySelector("nav") ?? null;
                      }
                      let neighborRect = neighborEl ? toDocumentRect(neighborEl) : null, sideInset = neighborRect ? Math.min(neighborRect[0], width - neighborRect[2]) : 0.064 * width, gutter = copyEl ? Math.min(sideInset, copyRect[0], width - copyRect[2]) : sideInset, prevBottom = prevBox.top + prevBox.height, turnStart = isHome ? top : Math.max(top - 108, neighborRect ? neighborRect[3] + 30 : top), turnFallback = Math.max(turnStart, copyRect[3] + 24), copyOnRight = !isNarrow && copyRect[0] >= 0.49 * width, copyOnLeft = !isNarrow && copyRect[2] <= 0.51 * width;
                      passages.push({
                        from: prevBox,
                        to: currentBox,
                        clearStart: isHome ? prevBottom : Math.min(prevBottom + 88, (neighborRect?.[1] ?? prevBottom) - 28),
                        leftTurn: copyOnRight ? turnStart : turnFallback,
                        rightTurn: !isNarrow && accordionRect ? accordionRect[3] + 24 : copyOnLeft ? turnStart : turnFallback,
                        inset: Math.max(10, gutter - 8)
                      });
                    }
                    prevEl = el;
                    prevBox = currentBox;
                  }
                  return {
                    cities,
                    views,
                    passages,
                    bottom: toDocumentRect(homeEl ?? container)[3]
                  };
                })(journeyRoot, viewportWidth, homeSectionEl);
                layoutDirty = false;
              }
              let still = reducedMotionQuery.matches, dt = lastFrameTime ? Math.min(0.075, (now2 - lastFrameTime) / 1e3) : 0;
              lastFrameTime = now2;
              let scrollY = window.scrollY, heroCity = layout.cities[0];
              if (!heroCity || (gl.bindFramebuffer(gl.FRAMEBUFFER, null), gl.clearColor(0, 0, 0, 0), gl.clear(gl.COLOR_BUFFER_BIT), scrollY + viewportHeight < heroCity.top || scrollY >= layout.bottom)) {
                return;
              }
              if (!still) {
                elapsedTime += dt;
              }
              if (entranceProgress < 1) {
                entranceProgress = still ? 1 : Math.min(1, elapsedTime / 1.55);
              }
              let focusTarget = Number(
                heroRootEl?.getAttribute("data-hero-focused") === "true" && scrollY < heroCity.height
              ), approachValue = (target, current, rate) => current + (target - current) * Math.exp(-dt * rate), focusDamp = 1 - 0.72 * (focusBlend = still ? focusTarget : approachValue(focusBlend, focusTarget, 6));
              eyeX = still ? 0 : approachValue(eyeX, pointerTargetX * focusDamp, 6.2);
              eyeY = still ? 0 : approachValue(eyeY, pointerTargetY * focusDamp, 6.2);
              clickPulse = still ? 0 : clickPulse * Math.exp(-(5.2 * dt));
              let dark = document.documentElement.classList.contains("dark"), sceneTime = still ? 0 : elapsedTime;
              if (still) {
                prism.reset();
              } else {
                brush.step(dt, scrollY, layout.views);
                prism.step(dt);
              }
              let state = {
                width: viewportWidth,
                height: viewportHeight,
                scroll: scrollY,
                x: eyeX,
                y: eyeY,
                time: sceneTime,
                entrance: entranceProgress,
                dark,
                still,
                pulse: clickPulse,
                brush,
                prism
              };
              for (let city of layout.cities) {
                let screenTop = city.top - scrollY;
                if (screenTop >= viewportHeight || screenTop + city.height <= 0) {
                  continue;
                }
                let localEntrance = entranceProgress + Math.max(0, sceneTime - 1.55), cityDispersion = still ? 0 : dispersion(city, viewportHeight, scrollY);
                if (!cityRenderer.draw(
                  viewportWidth,
                  viewportHeight,
                  screenTop - city.overscan,
                  city.height + city.overscan,
                  city.subject,
                  eyeX,
                  -eyeY,
                  city.hero ? focusBlend : 0,
                  dark,
                  focusTarget ? 0 : clickPulse,
                  localEntrance,
                  city.hero ? Math.max(0, cityDispersion) : Math.min(0, cityDispersion),
                  prism.sample(screenTop - city.overscan)
                )) {
                  return void handleRenderFailure();
                }
              }
              if (landscapeRenderer.draw(state, layout.views, layout.passages), "1" !== canvas.style.opacity) {
                let opacity = layout.views.some(
                  (view) => view.cardInset && view.top < scrollY + viewportHeight && view.top + view.height > scrollY
                ) ? 1 : Math.min(1, entranceProgress / 0.55);
                canvas.style.opacity = String(opacity * opacity * (3 - 2 * opacity));
              }
              if (!canvas.hasAttribute("data-studio-3d")) {
                canvas.setAttribute("data-studio-3d", SCENE_MODE);
              }
              if (!still && isRenderable()) {
                rafId = requestAnimationFrame(tick);
              }
            })(now);
          } catch (error) {
            handleRenderFailure();
          }
        }
      }
      function tick(now) {
        if (rafId = 0, isRenderable()) {
          if (!(forceRender || layoutDirty || entranceProgress < 1 || brush.moving || clickPulse > 0.01 || Math.abs(eyeX - pointerTargetX * (1 - 0.72 * focusBlend)) > 6e-3 || Math.abs(eyeY - pointerTargetY * (1 - 0.72 * focusBlend)) > 6e-3) && now - lastFrameTime < 33.333333333333336 - 1) {
            rafId = requestAnimationFrame(tick);
            return;
          }
          renderFrame(now);
        }
      }
      let requestRender = () => {
        if (isRenderable()) {
          forceRender = true;
          if (!rafId) {
            rafId = requestAnimationFrame(renderFrame);
          }
        }
      }, invalidateLayout = () => {
        layoutDirty = true;
        requestRender();
      }, initRenderers = () => {
        if (failed = false, delete journeyRoot.dataset.scenery, (landscapeRenderer = (cityRenderer = createScrollCityRenderer2(gl)) && createLandscapeRenderer2(gl, cityRenderer.photograph)) && cityRenderer) {
          lastFrameTime = 0;
          invalidateLayout();
        } else {
          handleRenderFailure();
        }
      }, handleResetState = () => {
        brush.reset();
        lastPointer = null;
        prism.reset();
        if (rafId) {
          cancelAnimationFrame(rafId);
        }
        rafId = 0;
        lastFrameTime = 0;
        if (isRenderable()) {
          invalidateLayout();
        }
      }, handlePointerLeave = () => {
        pointerTargetX = 0;
        pointerTargetY = 0;
        brush.leave();
        lastPointer = null;
        prism.leave();
        requestRender();
      }, resizeObserver = new ResizeObserver(invalidateLayout);
      for (let el of (resizeObserver.observe(journeyRoot), homeSectionEl && (resizeObserver.observe(homeSectionEl), homeSectionEl.previousElementSibling && resizeObserver.observe(homeSectionEl.previousElementSibling)), journeyRoot.querySelectorAll(
        "[data-hero-root], [data-pixel-scene], [data-scenic-copy], .journey-body, .pixel-hero-content > *"
      )))
        resizeObserver.observe(el);
      let mutationObserver = new MutationObserver(requestRender);
      mutationObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"]
      });
      if (heroRootEl) {
        mutationObserver.observe(heroRootEl, {
          attributes: true,
          attributeFilter: ["data-hero-focused"]
        });
      }
      let abortController = new AbortController(), listenerOptions = {
        passive: true,
        signal: abortController.signal
      };
      window.addEventListener(
        "scroll",
        () => {
          if (lastPointer) {
            updatePrismAtTarget(document.elementFromPoint(lastPointer.x, lastPointer.y));
          }
          requestRender();
        },
        listenerOptions
      );
      window.addEventListener("resize", invalidateLayout, listenerOptions);
      window.addEventListener(
        "pointermove",
        (event) => {
          if (!reducedMotionQuery.matches && "touch" !== event.pointerType && isRenderable()) {
            pointerTargetX = 2 * clamp(event.clientX / viewportWidth) - 1;
            pointerTargetY = 2 * clamp(event.clientY / viewportHeight) - 1;
            brush.move(event);
            lastPointer = {
              x: event.clientX,
              y: event.clientY
            };
            updatePrismAtTarget(event.target);
            requestRender();
          }
        },
        listenerOptions
      );
      window.addEventListener(
        "pointerdown",
        (event) => {
          if ("touch" === event.pointerType && (lastPointer = null, prism.reset()), reducedMotionQuery.matches || event.target instanceof Element && event.target.closest(INTERACTIVE_SELECTOR)) {
            return;
          }
          let ignited = false;
          if ("touch" !== event.pointerType && 0 === event.button && isRenderable()) {
            lastPointer = {
              x: event.clientX,
              y: event.clientY
            };
            ignited = updatePrismAtTarget(event.target, true);
          }
          brush.move(event, "touch" === event.pointerType);
          if (!ignited) {
            clickPulse = 1;
          }
          requestRender();
        },
        listenerOptions
      );
      window.addEventListener("pointercancel", handlePointerLeave, listenerOptions);
      window.addEventListener("blur", handlePointerLeave, listenerOptions);
      document.addEventListener("mouseleave", handlePointerLeave, listenerOptions);
      document.addEventListener("visibilitychange", handleResetState, listenerOptions);
      forcedColorsQuery.addEventListener("change", handleResetState, listenerOptions);
      reducedMotionQuery.addEventListener("change", handleResetState, listenerOptions);
      canvas.addEventListener(
        "webglcontextlost",
        (event) => {
          event.preventDefault();
          handleRenderFailure();
        },
        {
          signal: abortController.signal
        }
      );
      canvas.addEventListener("webglcontextrestored", initRenderers, listenerOptions);
      cleanupResources = () => {
        abortController.abort();
        resizeObserver.disconnect();
        mutationObserver.disconnect();
        disposeRenderers();
      };
      initRenderers();
    })().catch((error) => {
      if (!disposed) {
        cleanupResources?.();
        journeyRoot.dataset.scenery = "off";
      }
    });
    activeInstances.set(canvas, disposeInstance);
    return disposeInstance;
  }

  // PixelCity/pixel-city-background/src/index.js
  init_PrismHover();
  init_ScrollCityRenderer();
  init_LandscapeRenderer();
  init_CinemaRenderer();
  init_LandscapePrimitives();
  init_CityModel();
  init_ScrollCityModel();
  return __toCommonJS(index_exports);
})();
