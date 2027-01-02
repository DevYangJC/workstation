/**
 * 入口与主循环
 *
 * 导出 startPixelCity(canvas)（参数为 canvas 元素，返回销毁清理函数）与 React 包装组件 PixelCityScrollStage。负责定位 .edit0-pixel-journey 容器、测量 [data-hero-root] 和各 [data-pixel-scene] 场景以及 [data-scenic-copy] 文案框位置（生成文字留白遮罩与滚动走廊 passages）、监听鼠标移动与点击驱动棱镜与方块扰动、检测 html.dark 深色模式与 prefers-reduced-motion，并按需调度 requestAnimationFrame。
 *
 * 模块 ID：152255
 * 来源 chunk：3tg431o42ehr8.js
 * 以下为原站模块工厂函数的格式化版本，变量名为打包压缩名，GLSL 与运行逻辑未改动。
 */
export default (t) => {
  "use strict";
  var e = t.i(6735),
    i = t.i(988108),
    a = t.i(419406),
    s = t.i(974639),
    o = t.i(55545),
    r = t.i(146289);
  let l = "a, button, form, input, textarea, .journey-accordion";
  class n {
    scene = null;
    x = 0;
    y = 0;
    trailX = 0;
    trailY = 0;
    pressure = 0;
    speed = 0;
    illumination = 0;
    target = null;
    clientX = 0;
    clientY = 0;
    tap = 0;
    move(t, e = !1) {
      let i = t.target,
        a =
          i instanceof Element && !i.closest(l)
            ? i.closest("[data-pixel-scene]")?.dataset.pixelScene
            : null;
      a && "home" !== a
        ? ((this.clientX = t.clientX),
          (this.clientY = t.clientY),
          (this.target = a),
          (this.tap = 0.41 * !!e))
        : this.leave();
    }
    leave() {
      ((this.tap = 0), (this.target = null));
    }
    reset() {
      (this.leave(), (this.scene = null), (this.pressure = this.speed = this.illumination = 0));
    }
    get moving() {
      return (
        this.speed > 0.01 ||
        (!!this.target && this.illumination < 1) ||
        (this.pressure > 0.001 && this.pressure < 0.998)
      );
    }
    step(t, e, i) {
      if (!this.target && !this.scene) return;
      let a = i.find((t) => t.name === this.target),
        s = this.clientY + e;
      if (
        (this.tap > 0 && ((this.tap -= t), this.tap <= 0 && this.leave()),
        a &&
          (s < a.top || s >= a.top + a.height || (a.right > 0 && this.clientX >= a.right)) &&
          this.leave(),
        a && this.target)
      ) {
        let e = o.ART_HEIGHT / a.height,
          i = this.clientX * e,
          r = (s - a.top) * e;
        this.scene !== a.name &&
          ((this.x = this.trailX = i),
          (this.y = this.trailY = r),
          (this.pressure = this.speed = this.illumination = 0),
          (this.scene = a.name));
        let l = 1 - Math.exp(-(17 * t));
        ((this.x += (i - this.x) * l),
          (this.y += (r - this.y) * l),
          (this.illumination = Math.min(1, this.illumination + t / 0.9)));
      }
      let r = 1 - Math.exp(-(5.8 * t));
      ((this.trailX += (this.x - this.trailX) * r), (this.trailY += (this.y - this.trailY) * r));
      let l = (0, o.clamp)(Math.hypot(this.x - this.trailX, this.y - this.trailY) / 178);
      this.speed += (l - this.speed) * (1 - Math.exp(-(11 * t)));
      let n = Number(null !== this.target);
      ((this.pressure += (n - this.pressure) * (1 - Math.exp(-t * (n ? 8.4 : 5.4)))),
        !this.target && this.pressure < 0.001 && this.reset());
    }
  }
  let h = new WeakMap();
  function c(e) {
    let i,
      c = h.get(e);
    if (c) return c;
    let d = e.closest(".edit0-pixel-journey");
    if (!d || !e.isConnected) return;
    let p = !1;
    function m() {
      p || ((p = !0), i?.(), h.delete(e));
    }
    return (
      (async () => {
        let h,
          [{ createScrollCityRenderer: c }, { createLandscapeRenderer: u }] = await Promise.all([
            t.A(686170),
            t.A(302153),
          ]);
        if (p) return;
        let f = e.getContext("webgl2", {
          alpha: !0,
          depth: !1,
          antialias: !1,
          stencil: !1,
          premultipliedAlpha: !0,
        });
        if (!f) {
          d.dataset.scenery = "off";
          return;
        }
        let v = window.matchMedia("(prefers-reduced-motion: reduce)"),
          g = window.matchMedia("(forced-colors: active)"),
          x = window.matchMedia("(pointer: coarse)"),
          y = null,
          b = null,
          w = 0,
          M = 0,
          L = !0,
          k = !1,
          A = !1,
          E = 0,
          S = 0,
          z = 0,
          T = 0,
          q = 0,
          Y = 0,
          X = 0,
          F = 0,
          H = new n(),
          P = new a.PrismHover(),
          R = null,
          I = (t, e = !1) =>
            R &&
            t instanceof Element &&
            t.closest("[data-hero-root], [data-pixel-scene]") &&
            !t.closest(l)
              ? (e ? P.ignite(R.x, R.y) : P.move(R.x, R.y), !0)
              : (P.leave(), !1),
          _ = 1,
          j = 1,
          C = d.querySelector("[data-hero-root]"),
          G =
            d.closest("main")?.parentElement?.querySelector(':scope > [data-pixel-scene="home"]') ??
            null,
          W = () => !document.hidden && !g.matches && !A && !p,
          V = () => {
            (w && cancelAnimationFrame(w),
              (w = 0),
              y?.dispose(),
              b?.dispose(),
              (y = null),
              (b = null),
              e.removeAttribute("data-studio-3d"));
          },
          O = () => {
            ((A = !0), V(), (d.dataset.scenery = "off"));
          };
        function B(t) {
          if (((w = 0), (k = !1), !e.isConnected)) return m();
          if (W())
            try {
              ((t) => {
                if (!y || !b) return;
                if (L) {
                  let t, i, a, s;
                  ((_ = Math.max(1, e.clientWidth)),
                    (j = Math.max(1, e.clientHeight)),
                    (t = x.matches ? 83e4 : 23e5),
                    (i = Math.min(
                      devicePixelRatio || 1,
                      x.matches ? 1.35 : 1.75,
                      Math.sqrt(t / (_ * j)),
                    )),
                    (a = Math.max(1, Math.floor(_ * i))),
                    (s = Math.max(1, Math.floor(j * i))),
                    e.width !== a && (e.width = a),
                    e.height !== s && (e.height = s),
                    (h = (function (t, e, i) {
                      let a,
                        s,
                        o = i?.offsetHeight ? i : null,
                        r = e <= 900,
                        l = [],
                        n = [],
                        h = [],
                        c = window.scrollY,
                        d = Array.from(t.querySelectorAll("[data-hero-root], [data-pixel-scene]"));
                      o && d.push(o);
                      let p = t.querySelector("#models > div"),
                        m = (t) => {
                          let e = t.getBoundingClientRect();
                          return [e.left, e.top + c, e.right, e.bottom + c];
                        };
                      for (let t of d) {
                        let i,
                          [c, d, , u] = m(t),
                          f = u - d,
                          v = t.dataset.pixelScene,
                          g = t.querySelector("[data-scenic-copy]"),
                          x = g ? m(g) : [0, 0, 0, 0],
                          y = t.hasAttribute("data-hero-root"),
                          b = "clouds" === v,
                          w = t === o,
                          M = t.querySelector(".journey-accordion"),
                          L = M ? m(M) : null,
                          k = d,
                          A = u;
                        if (y || w) {
                          let a = w ? f * (e < 640 ? 0.82 : 0.46) : 0;
                          i = { top: d, height: f, copy: x, right: 0, overscan: a };
                          let s = new Float32Array(20);
                          s[16] = -a / (f + a);
                          let o = y && t.querySelector(".edit0-hero-title");
                          (o && (s[1] = (m(o)[1] - d) / f),
                            l.push({ top: d, height: f, subject: s, overscan: a, hero: y }));
                        } else {
                          if ((r && !b && ((k = x[3] - 13), L && (A = L[1] - 25)), !r && L)) {
                            let t = Math.min(f, 0.69 * e);
                            A = Math.min(u, (k = Math.max(d, x[3] - 0.237 * t)) + t);
                          }
                          let t = {
                            name: v,
                            top: k,
                            height: Math.max(1, A - k),
                            copy: x,
                            right: !r && L ? L[0] - 8 : 0,
                            cardInset: b ? c : 0,
                          };
                          if ((n.push(t), b)) continue;
                          i = t;
                        }
                        if (s && a) {
                          let o = s.nextElementSibling;
                          (s.hasAttribute("data-hero-root") && (o = p),
                            w && (o = t.previousElementSibling?.querySelector("nav") ?? null));
                          let l = o ? m(o) : null,
                            n = l ? Math.min(l[0], e - l[2]) : 0.064 * e,
                            c = g ? Math.min(n, x[0], e - x[2]) : n,
                            u = a.top + a.height,
                            f = w ? d : Math.max(d - 108, l ? l[3] + 30 : d),
                            v = Math.max(f, x[3] + 24),
                            y = !r && x[0] >= 0.49 * e,
                            b = !r && x[2] <= 0.51 * e;
                          h.push({
                            from: a,
                            to: i,
                            clearStart: w ? u : Math.min(u + 88, (l?.[1] ?? u) - 28),
                            leftTurn: y ? f : v,
                            rightTurn: !r && L ? L[3] + 24 : b ? f : v,
                            inset: Math.max(10, c - 8),
                          });
                        }
                        ((s = t), (a = i));
                      }
                      return { cities: l, views: n, passages: h, bottom: m(o ?? t)[3] };
                    })(d, _, G)),
                    (L = !1));
                }
                let i = v.matches,
                  a = M ? Math.min(0.075, (t - M) / 1e3) : 0;
                M = t;
                let o = window.scrollY,
                  l = h.cities[0];
                if (
                  !l ||
                  (f.bindFramebuffer(f.FRAMEBUFFER, null),
                  f.clearColor(0, 0, 0, 0),
                  f.clear(f.COLOR_BUFFER_BIT),
                  o + j < l.top || o >= h.bottom)
                )
                  return;
                (i || (E += a), S < 1 && (S = i ? 1 : Math.min(1, E / 1.55)));
                let n = Number(C?.getAttribute("data-hero-focused") === "true" && o < l.height),
                  c = (t, e, i) => e + (t - e) * Math.exp(-a * i),
                  p = 1 - 0.72 * (T = i ? n : c(T, n, 6));
                ((X = i ? 0 : c(X, q * p, 6.2)),
                  (F = i ? 0 : c(F, Y * p, 6.2)),
                  (z = i ? 0 : z * Math.exp(-(5.2 * a))));
                let m = document.documentElement.classList.contains("dark"),
                  u = i ? 0 : E;
                i ? P.reset() : (H.step(a, o, h.views), P.step(a));
                let g = {
                  width: _,
                  height: j,
                  scroll: o,
                  x: X,
                  y: F,
                  time: u,
                  entrance: S,
                  dark: m,
                  still: i,
                  pulse: z,
                  brush: H,
                  prism: P,
                };
                for (let t of h.cities) {
                  let e = t.top - o;
                  if (e >= j || e + t.height <= 0) continue;
                  let a = S + Math.max(0, u - 1.55),
                    s = i ? 0 : (0, r.dispersion)(t, j, o);
                  if (
                    !y.draw(
                      _,
                      j,
                      e - t.overscan,
                      t.height + t.overscan,
                      t.subject,
                      X,
                      -F,
                      t.hero ? T : 0,
                      m,
                      n ? 0 : z,
                      a,
                      t.hero ? Math.max(0, s) : Math.min(0, s),
                      P.sample(e - t.overscan),
                    )
                  )
                    return void O();
                }
                if ((b.draw(g, h.views, h.passages), "1" !== e.style.opacity)) {
                  let t = h.views.some((t) => t.cardInset && t.top < o + j && t.top + t.height > o)
                    ? 1
                    : Math.min(1, S / 0.55);
                  e.style.opacity = String(t * t * (3 - 2 * t));
                }
                (e.hasAttribute("data-studio-3d") || e.setAttribute("data-studio-3d", s.HERO_STYLE),
                  !i && W() && (w = requestAnimationFrame(N)));
              })(t);
            } catch (t) {
              O();
            }
        }
        function N(t) {
          if (((w = 0), W())) {
            if (
              !(
                k ||
                L ||
                S < 1 ||
                H.moving ||
                z > 0.01 ||
                Math.abs(X - q * (1 - 0.72 * T)) > 0.006 ||
                Math.abs(F - Y * (1 - 0.72 * T)) > 0.006
              ) &&
              t - M < 33.333333333333336 - 1
            ) {
              w = requestAnimationFrame(N);
              return;
            }
            B(t);
          }
        }
        let D = () => {
            W() && ((k = !0), w || (w = requestAnimationFrame(B)));
          },
          U = () => {
            ((L = !0), D());
          },
          $ = () => {
            ((A = !1), delete d.dataset.scenery, (b = (y = c(f)) && u(f, y.photograph)) && y)
              ? ((M = 0), U())
              : O();
          },
          K = () => {
            (H.reset(),
              (R = null),
              P.reset(),
              w && cancelAnimationFrame(w),
              (w = 0),
              (M = 0),
              W() && U());
          },
          J = () => {
            ((q = 0), (Y = 0), H.leave(), (R = null), P.leave(), D());
          },
          Q = new ResizeObserver(U);
        for (let t of (Q.observe(d),
        G && (Q.observe(G), G.previousElementSibling && Q.observe(G.previousElementSibling)),
        d.querySelectorAll(
          "[data-hero-root], [data-pixel-scene], [data-scenic-copy], .journey-body, .edit0-hero-content > *",
        )))
          Q.observe(t);
        let Z = new MutationObserver(D);
        (Z.observe(document.documentElement, { attributes: !0, attributeFilter: ["class"] }),
          C && Z.observe(C, { attributes: !0, attributeFilter: ["data-hero-focused"] }));
        let tt = new AbortController(),
          te = { passive: !0, signal: tt.signal };
        (window.addEventListener(
          "scroll",
          () => {
            (R && I(document.elementFromPoint(R.x, R.y)), D());
          },
          te,
        ),
          window.addEventListener("resize", U, te),
          window.addEventListener(
            "pointermove",
            (t) => {
              !v.matches &&
                "touch" !== t.pointerType &&
                W() &&
                ((q = 2 * (0, o.clamp)(t.clientX / _) - 1),
                (Y = 2 * (0, o.clamp)(t.clientY / j) - 1),
                H.move(t),
                (R = { x: t.clientX, y: t.clientY }),
                I(t.target),
                D());
            },
            te,
          ),
          window.addEventListener(
            "pointerdown",
            (t) => {
              if (
                ("touch" === t.pointerType && ((R = null), P.reset()),
                v.matches || (t.target instanceof Element && t.target.closest(l)))
              )
                return;
              let e = !1;
              ("touch" !== t.pointerType &&
                0 === t.button &&
                W() &&
                ((R = { x: t.clientX, y: t.clientY }), (e = I(t.target, !0))),
                H.move(t, "touch" === t.pointerType),
                e || (z = 1),
                D());
            },
            te,
          ),
          window.addEventListener("pointercancel", J, te),
          window.addEventListener("blur", J, te),
          document.addEventListener("mouseleave", J, te),
          document.addEventListener("visibilitychange", K, te),
          g.addEventListener("change", K, te),
          v.addEventListener("change", K, te),
          e.addEventListener(
            "webglcontextlost",
            (t) => {
              (t.preventDefault(), O());
            },
            { signal: tt.signal },
          ),
          e.addEventListener("webglcontextrestored", $, te),
          (i = () => {
            (tt.abort(), Q.disconnect(), Z.disconnect(), V());
          }),
          $());
      })().catch((t) => {
        p || (i?.(), (d.dataset.scenery = "off"));
      }),
      h.set(e, m),
      m
    );
  }
  t.s(
    [
      "PixelCityScrollStage",
      0,
      function () {
        let t = (0, i.useRef)(null);
        return (
          (0, i.useEffect)(() => {
            let e,
              i = t.current;
            if (!i) return;
            let a = !1;
            return (
              queueMicrotask(() => {
                a || (e = c(i));
              }),
              () => {
                ((a = !0), e?.());
              }
            );
          }, []),
          (0, e.jsx)("div", {
            className: "contents",
            "aria-hidden": "true",
            children: (0, e.jsx)("canvas", {
              ref: t,
              suppressHydrationWarning: !0,
              className: "edit0-pixel-city-fixed block size-full select-none",
            }),
          })
        );
      },
      "startPixelCity",
      0,
      c,
    ],
    152255,
  );
};
