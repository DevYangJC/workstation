/**
 * 体素建模基类（55545）+ 场景转场计算（146289）
 *
 * Turbopack 合并工厂。模块 55545 导出 Landscape 类（box / line / sun / cloud / birds / pine / ridge / lake / waterfall 等体素绘制方法）与 Material / Motion / Rig 枚举；模块 146289 导出 TRAVELLERS 常量与 takeSamples / transit / dispersion，负责从场景体素中抽样像素方块并计算它们跨场景飞行的轨迹。
 * Turbopack 合并工厂说明：模块 55545 与 146289 共用此工厂函数，内部通过 ctx.s(list, id) 分别导出。
 *
 * 模块 ID：55545, 146289
 * 来源 chunk：3tg431o42ehr8.js
 * 以下为原站模块工厂函数的格式化版本，变量名为打包压缩名，GLSL 与运行逻辑未改动。
 */
export default (t) => {
  "use strict";
  function e(t) {
    let e = t;
    return () => (e = (Math.imul(e, 1664525) + 0x3c6ef35f) >>> 0) / 0x100000000;
  }
  let i = (t, e = 4) => Math.round(t / e) * e,
    a = (t) => Math.exp(-t * t),
    s = (t) => Math.min(1, Math.max(0, t)),
    o = 2 * Math.PI,
    r = {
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
    l = {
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
    n = { block: 0, stone: 1, snow: 2, skin: 3, metal: 4, foliage: 5, glass: 6, lamp: 7, water: 8 };
  t.s(
    [
      "ART_HEIGHT",
      0,
      960,
      "INSTANCE_FLOATS",
      0,
      18,
      "Landscape",
      0,
      class {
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
        constructor(t, i, a, s = 16384) {
          ((this.width = t),
            (this.stacked = a),
            (this.used = 0),
            (this.plane = 0),
            (this.motion = [0, 0, 0, 0]),
            (this.pivot = [0, 0, 0, 0]),
            (this.z = 0),
            (this.material = n.block),
            (this.instances = new Float32Array(18 * Math.max(1, s))),
            (this.random = e(i)),
            (this.compact = t < 1240),
            (this.unit = Math.min(1.2, t / 1480)));
        }
        get data() {
          return this.instances.subarray(0, this.used);
        }
        moving(t, e = 0, i = 0, a = 0) {
          this.motion = [t, e, i, a];
        }
        still() {
          this.moving(r.still);
        }
        rig(t = l.none, e = 0, i = 0, a = 1) {
          this.pivot = [t, e, i, a];
        }
        box(t, e, i, a, s, o = 0, r = 1, l = this.z, n = this.material) {
          if (a <= 0 || i <= 0 || r <= 0) return;
          let h = this.used;
          if (h === this.instances.length) {
            let t = new Float32Array(2 * h);
            (t.set(this.instances), (this.instances = t));
          }
          let c = this.instances;
          ((c[h] = t),
            (c[h + 1] = e),
            (c[h + 2] = i),
            (c[h + 3] = a),
            (c[h + 4] = s),
            (c[h + 5] = this.plane),
            (c[h + 6] = o),
            (c[h + 7] = r),
            (c[h + 8] = this.motion[0]),
            (c[h + 9] = this.motion[1]),
            (c[h + 10] = this.motion[2]),
            (c[h + 11] = this.motion[3]),
            (c[h + 12] = this.pivot[0]),
            (c[h + 13] = this.pivot[1]),
            (c[h + 14] = this.pivot[2]),
            (c[h + 15] = this.pivot[3]),
            (c[h + 16] = l),
            (c[h + 17] = n),
            (this.used += 18));
        }
        line(t, e, i, a, s, o, r = 0) {
          let l = Math.max(1, Math.ceil(Math.max(Math.abs(i - t), Math.abs(a - e)) / s));
          for (let n = 0; n <= l; n++)
            this.box(t + ((i - t) * n) / l, e + ((a - e) * n) / l, s + 0.25, s + 0.25, o, r);
        }
        sun(t, e, i, a = 0.16) {
          this.plane = 0.035;
          let s = i / 18;
          for (let i = -18; i <= 18; i++) {
            let o = s * Math.round(Math.sqrt(342.25 - i * i));
            for (let r = -o; r < o - 0.1 * s; r += s)
              this.box(t + r, e + s * i, s + 0.44, s + 0.5, a * (0.93 - 0.009 * i));
          }
        }
        cloud(t, e, i, s, o) {
          let n = this.random,
            h = 10 * i;
          (this.rig(l.cloud, t, e, i), this.moving(r.wind, o, 29 * i, 6 * i));
          for (let i = -20; i <= 20; i++) {
            let o = Math.floor(
              Math.max(
                3.8 * a((i + 11) / 6),
                8.4 * a((i + 3) / 5.3),
                5.7 * a((i - 3) / 5),
                3.1 * a((i - 12) / 6),
              ) +
                0.93 * n(),
            );
            if (o < 1) continue;
            let r = Math.min(4, Math.ceil(0.64 * o));
            for (let a = -r; a <= r; a++) {
              let l = a / (r + 0.45),
                n = Math.max(1, Math.round(o * Math.sqrt(1 - l * l) + 0.51 * Math.sin(5 * a + i))),
                c = Math.floor(0.9 + 0.49 * Math.sin((i + a) * 0.65) + 0.49 * l),
                d = s * (0.86 + 0.12 * Math.cos(2.8 * i + a) + 0.17 * l),
                p = t + i * h,
                m = a * h;
              (this.box(p, e - n * h, h + 0.44, (n + c) * h, d, h + 0.41, 1, m),
                n > 1 &&
                  this.box(p, e - n * h, h + 0.51, 0.94 * h, 0.72 * d, h + 0.48, 1, m + 0.24));
            }
          }
          for (let i = 0; i < 12; i++) {
            let i = t + (n() - 0.5) * 47 * h,
              a = (0.35 + 0.7 * n()) * h;
            this.box(i, e + (n() - 0.45) * h * 4, a, a, 0.82 * s, 0.5 * a, 0.7);
          }
          (this.still(), this.rig());
        }
        birds(t, e, i, a, s) {
          for (let o = 0; o < i; o++) {
            let l = o - Math.floor(i / 2),
              n = a * (0.68 + 0.45 * this.random()),
              h = t - Math.abs(l) * a * 13 + 5 * this.random() * a,
              c = e + l * a * 8 + 3 * this.random() * a;
            for (let t = -4; t <= 4; t++)
              (this.moving(r.wing, s + 1.43 * o, t * n, s),
                this.box(
                  h + t * n,
                  c - n * Math.round(2 * Math.sin(0.67 * Math.abs(t))),
                  n + 0.25,
                  1.12 * n,
                  0.356 + 0.12 * this.random(),
                  0.4 * n,
                ));
          }
          this.still();
        }
        pine(t, e, i, a) {
          let s = this.pivot;
          s[0] || this.rig(l.grove, t, e, i);
          let o = this.material;
          this.material = n.foliage;
          let r = i / 22,
            h = this.random,
            c = 0.76 + 0.38 * h();
          this.box(t - 0.5 * r, e - i, r, i, a, 0.68 * r);
          let d = i < 42 ? 4 : 2;
          for (let s = 1; s < 20; s += d) {
            let o = r * (0.48 + 0.217 * s) * c * (0.68 + 0.42 * h()),
              l = e - i + r * s,
              n = a * (0.76 + 0.24 * h());
            if (
              (this.box(t - o, l, 2 * o, r * (d + 0.24), n, 1.35 * r),
              i > 42 &&
                (this.box(t - o, l, o * (0.35 + 0.64 * h()), 1.8 * r, 0.71 * n, 0.7 * r),
                i > 90 && s > 4))
            ) {
              let e = (s % 4 == 1 ? -1 : 1) * o * 0.92;
              this.box(t + e - r, l + r, 2 * r, r * (1 + h()), 0.9 * n, 0.72 * r);
            }
          }
          ((this.pivot = s), (this.material = o));
        }
        ridge(t, e, a, o, r = 10, l = 0) {
          let n = this.random,
            h = 0;
          for (let c = -52; c < this.width + 56; c += o) {
            let d = c / this.width;
            for (; h < t.length - 2 && d > t[h + 1][0];) h++;
            let [p, m] = t[h],
              [u, f] = t[h + 1],
              v = i(
                m +
                  (f - m) * s((d - p) / (u - p)) +
                  r * (Math.sin(0.047 * c) + 0.5 * Math.sin(0.12 * c) + 0.75 * (n() - 0.5)),
                0.63 * o,
              ),
              g = a * (0.94 + 0.045 * Math.sin(0.042 * c) + 0.095 * n());
            (this.box(c, v, o + 0.55, e - v, g, 0.67 * o),
              l && 0.45 > n() && this.pine(c, v + 6, (0.35 + n()) * l, 1.12 * g));
          }
        }
        lake(t, e, i = 0.15) {
          ((this.plane = 0.39), this.box(-100, t, this.width + 200, 1e3 - t, 0.059));
          let s = this.random;
          for (let o = 0; o < Math.floor(0.78 * this.width); o++) {
            let l = s(),
              n = s() * (this.width + 140) - 70,
              h = t + l * (975 - t),
              c = a((n - e) / (62 + 150 * l)),
              d = 1 + 2.5 * l;
            (this.moving(r.water, 6.18 * o, 2 + 18 * l, 1 + 3 * l),
              this.box(
                n,
                h,
                8 + s() * (21 + 52 * l),
                d,
                c > 0.48 && 0.83 > s() ? -0.58 * c : i * (0.44 + s()),
                0.42 * d,
                0.28 + 0.68 * s(),
              ));
          }
          this.still();
        }
        reflection(t, e, i, a) {
          let s = this.random;
          for (let l = 0; l < 7; l++) {
            let n = s() * o;
            (this.moving(r.water, n, 2 + 1.21 * l, 1),
              this.box(
                t - 6 - l * s(),
                e + l * (3 + 2 * s()),
                i * (0.75 + 1.5 * s()),
                2 + 2 * s(),
                a,
                1,
                0.64 - 0.085 * l,
              ));
          }
          this.still();
        }
        waterfall(t, e, i, a) {
          let s = this.random,
            o = this.material;
          this.material = n.water;
          let l = i - e,
            h = a / 10;
          for (let i = 0; i < 10; i++) {
            let a = t + h * i;
            this.box(a, e, h + 0.6, l, 0.07 + 0.1 * s(), 0.39 * h, 0.97);
            for (let t = 0; t < 7; t++)
              (this.moving(r.fall, e, l, s()),
                this.box(
                  a,
                  e,
                  h + 0.4,
                  2 + 24 * s(),
                  t % 2 ? -0.58 : 0.26,
                  0.3 * h,
                  0.5 + 0.45 * s(),
                ));
            this.still();
          }
          for (let e = 0; e < 95; e++) {
            let o = 7 * s() + 2;
            (this.moving(r.spindrift, s(), 35 * s(), 37 * s()),
              this.box(t + a * (2 * s() - 0.5), i, o, o, e % 3 ? -0.55 : 0.26, 0.35 * o, 0.8));
          }
          (this.still(), (this.material = o));
        }
      },
      "Material",
      0,
      n,
      "Motion",
      0,
      r,
      "Rig",
      0,
      l,
      "TAU",
      0,
      o,
      "bell",
      0,
      a,
      "clamp",
      0,
      s,
      "randomStream",
      0,
      e,
      "snap",
      0,
      i,
    ],
    55545,
  );
  let h = (t) => t.top + 0.5 * t.height;
  function c(t, e) {
    let i = Math.min(e, t.height);
    return { rest: 0.5 * Math.abs(e - t.height) + 0.035 * i, span: 0.73 * i };
  }
  t.s(
    [
      "TRAVELLERS",
      0,
      640,
      "dispersion",
      0,
      function (t, e, i) {
        let a = i + 0.5 * e - h(t),
          { rest: s, span: o } = c(t, e);
        return Math.sign(a) * Math.min(1, Math.max(0, (Math.abs(a) - s) / o));
      },
      "takeSamples",
      0,
      function (t, i) {
        let a = [[], []];
        for (let e = 0; e < t.length; e += 18) {
          let s = t[e + 2],
            o = t[e + 3],
            l = t[e] + 0.5 * s,
            n = t[e + 1] + 0.5 * o;
          l < 0 ||
            l > i ||
            n < 92 ||
            n > 842 ||
            s > 86 ||
            o > 94 ||
            t[e + 4] <= 0.105 ||
            t[e + 7] < 0.65 ||
            t[e + 8] === r.train ||
            t[e + 8] === r.cable ||
            a[Number(l > 0.5 * i)].push(e);
        }
        let s = new Float32Array(11520),
          o = e(1236);
        for (let e = 0; e < 640; e++) {
          let i = e % 2,
            r = a[i].length ? a[i] : a[1 - i],
            l = r[Math.floor(o() * r.length)] ?? 0;
          s.set(t.subarray(l, l + 18), 18 * e);
        }
        return s;
      },
      "transit",
      0,
      function (t, e, i) {
        let a = i + 0.5 * e;
        for (let i of t) {
          let t = h(i.from),
            s = i.to.overscan ? 0.5 * Math.max(0, e - i.to.height) : 0,
            o = h(i.to) - s;
          if (a <= t || a >= o) continue;
          let r = o - t,
            l = (a - t) / r,
            n = l <= 0.5,
            d = n ? i.from : i.to,
            { rest: p, span: m } = c(d, e),
            u = Math.min(p - (n ? 0 : s), 0.23 * r),
            f = Math.min(0.5 * r - u, m),
            v = Math.min(1, (Math.min(a - t, o - a) - u) / f);
          if (v <= 0) break;
          return { path: i, endpoint: d, progress: l, phase: n ? v : -v };
        }
        return null;
      },
    ],
    146289,
  );
};
