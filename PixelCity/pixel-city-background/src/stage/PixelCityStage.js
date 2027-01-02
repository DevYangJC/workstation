/**
 * 像素城市主舞台入口与渲染主循环。
 *
 * startPixelCity(canvas) 挂载像素城市背景到指定 canvas，返回清理函数 dispose()。
 * 支持重复挂载复用、WebGL 失败降级、prefers-reduced-motion、forced-colors、
 * 深色模式、点击冲击波、悬停棱镜染色与滚动跨场景转场。
 */
import { SCENE_MODE } from "../utils/SceneMode.js";
import { ART_HEIGHT, clamp } from "../renderers/LandscapePrimitives.js";
import { dispersion } from "../renderers/LandscapeTransition.js";
import { PrismHover } from "./PrismHover.js";
let INTERACTIVE_SELECTOR = "a, button, form, input, textarea, .journey-accordion";
class LandscapeBrush {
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
  move(event, isTouch = false) {
    let hitElement = event.target,
      sceneName =
        hitElement instanceof Element && !hitElement.closest(INTERACTIVE_SELECTOR)
          ? hitElement.closest("[data-pixel-scene]")?.dataset.pixelScene
          : null;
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
    return (
      this.speed > 0.01 ||
      (!!this.target && this.illumination < 1) ||
      (this.pressure > 0.001 && this.pressure < 0.998)
    );
  }
  step(dt, scrollY, views) {
    if (!this.target && !this.scene) {
      return;
    }
    let view = views.find((item) => item.name === this.target),
      pageY = this.clientY + scrollY;
    if (
      (this.tap > 0 && ((this.tap -= dt), this.tap <= 0 && this.leave()),
      view &&
        (pageY < view.top ||
          pageY >= view.top + view.height ||
          (view.right > 0 && this.clientX >= view.right)) &&
        this.leave(),
      view && this.target)
    ) {
      let scale = ART_HEIGHT / view.height,
        localX = this.clientX * scale,
        localY = (pageY - view.top) * scale;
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
    this.pressure +=
      (pressTarget - this.pressure) * (1 - Math.exp(-dt * (pressTarget ? 8.4 : 5.4)));
    if (!this.target && this.pressure < 0.001) {
      this.reset();
    }
  }
}
let activeInstances = new WeakMap();
function startPixelCity(canvas) {
  let cleanupResources,
    existingCleanup = activeInstances.get(canvas);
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
    let layout,
      [
        { createScrollCityRenderer: createScrollCityRenderer },
        { createLandscapeRenderer: createLandscapeRenderer },
      ] = await Promise.all([
        import("../renderers/ScrollCityRenderer.js"),
        import("../renderers/LandscapeRenderer.js"),
      ]);
    if (disposed) {
      return;
    }
    let gl = canvas.getContext("webgl2", {
      alpha: true,
      depth: false,
      antialias: false,
      stencil: false,
      premultipliedAlpha: true,
    });
    if (!gl) {
      journeyRoot.dataset.scenery = "off";
      return;
    }
    let reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)"),
      forcedColorsQuery = window.matchMedia("(forced-colors: active)"),
      coarsePointerQuery = window.matchMedia("(pointer: coarse)"),
      cityRenderer = null,
      landscapeRenderer = null,
      rafId = 0,
      lastFrameTime = 0,
      layoutDirty = true,
      forceRender = false,
      failed = false,
      elapsedTime = 0,
      entranceProgress = 0,
      clickPulse = 0,
      focusBlend = 0,
      pointerTargetX = 0,
      pointerTargetY = 0,
      eyeX = 0,
      eyeY = 0,
      brush = new LandscapeBrush(),
      prism = new PrismHover(),
      lastPointer = null,
      updatePrismAtTarget = (target, ignite = false) =>
        lastPointer &&
        target instanceof Element &&
        target.closest("[data-hero-root], [data-pixel-scene]") &&
        !target.closest(INTERACTIVE_SELECTOR)
          ? (ignite
              ? prism.ignite(lastPointer.x, lastPointer.y)
              : prism.move(lastPointer.x, lastPointer.y),
            true)
          : (prism.leave(), false),
      viewportWidth = 1,
      viewportHeight = 1,
      heroRootEl = journeyRoot.querySelector("[data-hero-root]"),
      homeSectionEl =
        journeyRoot
          .closest("main")
          ?.parentElement?.querySelector(':scope > [data-pixel-scene="home"]') ?? null,
      isRenderable = () =>
        !document.hidden && !forcedColorsQuery.matches && !failed && !disposed,
      disposeRenderers = () => {
        if (rafId) {
          cancelAnimationFrame(rafId);
        }
        rafId = 0;
        cityRenderer?.dispose();
        landscapeRenderer?.dispose();
        cityRenderer = null;
        landscapeRenderer = null;
        canvas.removeAttribute("data-studio-3d");
      },
      handleRenderFailure = () => {
        failed = true;
        disposeRenderers();
        journeyRoot.dataset.scenery = "off";
      };
    function renderFrame(now) {
      if (((rafId = 0), (forceRender = false), !canvas.isConnected)) {
        return disposeInstance();
      }
      if (isRenderable()) {
        try {
          ((now) => {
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
                Math.sqrt(maxPixels / (viewportWidth * viewportHeight)),
              );
              bufferWidth = Math.max(1, Math.floor(viewportWidth * pixelRatio));
              bufferHeight = Math.max(1, Math.floor(viewportHeight * pixelRatio));
              if (canvas.width !== bufferWidth) {
                canvas.width = bufferWidth;
              }
              if (canvas.height !== bufferHeight) {
                canvas.height = bufferHeight;
              }
              layout = (function (container, width, homeCandidate) {
                let prevBox,
                  prevEl,
                  homeEl = homeCandidate?.offsetHeight ? homeCandidate : null,
                  isNarrow = width <= 900,
                  cities = [],
                  views = [],
                  passages = [],
                  scrollY = window.scrollY,
                  sections = Array.from(
                    container.querySelectorAll("[data-hero-root], [data-pixel-scene]"),
                  );
                if (homeEl) {
                  sections.push(homeEl);
                }
                let modelsAnchorEl = container.querySelector("#models > div"),
                  toDocumentRect = (el) => {
                    let rect = el.getBoundingClientRect();
                    return [rect.left, rect.top + scrollY, rect.right, rect.bottom + scrollY];
                  };
                for (let el of sections) {
                  let currentBox,
                    [left, top, , bottom] = toDocumentRect(el),
                    height = bottom - top,
                    sceneName = el.dataset.pixelScene,
                    copyEl = el.querySelector("[data-scenic-copy]"),
                    copyRect = copyEl ? toDocumentRect(copyEl) : [0, 0, 0, 0],
                    isHero = el.hasAttribute("data-hero-root"),
                    isClouds = "clouds" === sceneName,
                    isHome = el === homeEl,
                    accordionEl = el.querySelector(".journey-accordion"),
                    accordionRect = accordionEl ? toDocumentRect(accordionEl) : null,
                    blockTop = top,
                    blockBottom = bottom;
                  if (isHero || isHome) {
                    let overscan = isHome ? height * (width < 640 ? 0.82 : 0.46) : 0;
                    currentBox = {
                      top: top,
                      height: height,
                      copy: copyRect,
                      right: 0,
                      overscan: overscan,
                    };
                    let subject = new Float32Array(20);
                    subject[16] = -overscan / (height + overscan);
                    let titleEl = isHero && el.querySelector(".pixel-hero-title");
                    if (titleEl) {
                      subject[1] = (toDocumentRect(titleEl)[1] - top) / height;
                    }
                    cities.push({
                      top: top,
                      height: height,
                      subject: subject,
                      overscan: overscan,
                      hero: isHero,
                    });
                  } else {
                    if (
                      (isNarrow &&
                        !isClouds &&
                        ((blockTop = copyRect[3] - 13),
                        accordionRect && (blockBottom = accordionRect[1] - 25)),
                      !isNarrow && accordionRect)
                    ) {
                      let spanHeight = Math.min(height, 0.69 * width);
                      blockBottom = Math.min(
                        bottom,
                        (blockTop = Math.max(top, copyRect[3] - 0.237 * spanHeight)) +
                          spanHeight,
                      );
                    }
                    let viewItem = {
                      name: sceneName,
                      top: blockTop,
                      height: Math.max(1, blockBottom - blockTop),
                      copy: copyRect,
                      right: !isNarrow && accordionRect ? accordionRect[0] - 8 : 0,
                      cardInset: isClouds ? left : 0,
                    };
                    if ((views.push(viewItem), isClouds)) {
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
                    let neighborRect = neighborEl ? toDocumentRect(neighborEl) : null,
                      sideInset = neighborRect
                        ? Math.min(neighborRect[0], width - neighborRect[2])
                        : 0.064 * width,
                      gutter = copyEl
                        ? Math.min(sideInset, copyRect[0], width - copyRect[2])
                        : sideInset,
                      prevBottom = prevBox.top + prevBox.height,
                      turnStart = isHome
                        ? top
                        : Math.max(top - 108, neighborRect ? neighborRect[3] + 30 : top),
                      turnFallback = Math.max(turnStart, copyRect[3] + 24),
                      copyOnRight = !isNarrow && copyRect[0] >= 0.49 * width,
                      copyOnLeft = !isNarrow && copyRect[2] <= 0.51 * width;
                    passages.push({
                      from: prevBox,
                      to: currentBox,
                      clearStart: isHome
                        ? prevBottom
                        : Math.min(prevBottom + 88, (neighborRect?.[1] ?? prevBottom) - 28),
                      leftTurn: copyOnRight ? turnStart : turnFallback,
                      rightTurn:
                        !isNarrow && accordionRect
                          ? accordionRect[3] + 24
                          : copyOnLeft
                            ? turnStart
                            : turnFallback,
                      inset: Math.max(10, gutter - 8),
                    });
                  }
                  prevEl = el;
                  prevBox = currentBox;
                }
                return {
                  cities: cities,
                  views: views,
                  passages: passages,
                  bottom: toDocumentRect(homeEl ?? container)[3],
                };
              })(journeyRoot, viewportWidth, homeSectionEl);
              layoutDirty = false;
            }
            let still = reducedMotionQuery.matches,
              dt = lastFrameTime ? Math.min(0.075, (now - lastFrameTime) / 1e3) : 0;
            lastFrameTime = now;
            let scrollY = window.scrollY,
              heroCity = layout.cities[0];
            if (
              !heroCity ||
              (gl.bindFramebuffer(gl.FRAMEBUFFER, null),
              gl.clearColor(0, 0, 0, 0),
              gl.clear(gl.COLOR_BUFFER_BIT),
              scrollY + viewportHeight < heroCity.top || scrollY >= layout.bottom)
            ) {
              return;
            }
            if (!still) {
              elapsedTime += dt;
            }
            if (entranceProgress < 1) {
              entranceProgress = still ? 1 : Math.min(1, elapsedTime / 1.55);
            }
            let focusTarget = Number(
                heroRootEl?.getAttribute("data-hero-focused") === "true" &&
                  scrollY < heroCity.height,
              ),
              approachValue = (target, current, rate) =>
                current + (target - current) * Math.exp(-dt * rate),
              focusDamp =
                1 -
                0.72 *
                  (focusBlend = still
                    ? focusTarget
                    : approachValue(focusBlend, focusTarget, 6));
            eyeX = still ? 0 : approachValue(eyeX, pointerTargetX * focusDamp, 6.2);
            eyeY = still ? 0 : approachValue(eyeY, pointerTargetY * focusDamp, 6.2);
            clickPulse = still ? 0 : clickPulse * Math.exp(-(5.2 * dt));
            let dark = document.documentElement.classList.contains("dark"),
              sceneTime = still ? 0 : elapsedTime;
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
              dark: dark,
              still: still,
              pulse: clickPulse,
              brush: brush,
              prism: prism,
            };
            for (let city of layout.cities) {
              let screenTop = city.top - scrollY;
              if (screenTop >= viewportHeight || screenTop + city.height <= 0) {
                continue;
              }
              let localEntrance = entranceProgress + Math.max(0, sceneTime - 1.55),
                cityDispersion = still ? 0 : dispersion(city, viewportHeight, scrollY);
              if (
                !cityRenderer.draw(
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
                  prism.sample(screenTop - city.overscan),
                )
              ) {
                return void handleRenderFailure();
              }
            }
            if (
              (landscapeRenderer.draw(state, layout.views, layout.passages),
              "1" !== canvas.style.opacity)
            ) {
              let opacity = layout.views.some(
                (view) =>
                  view.cardInset &&
                  view.top < scrollY + viewportHeight &&
                  view.top + view.height > scrollY,
              )
                ? 1
                : Math.min(1, entranceProgress / 0.55);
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
      if (((rafId = 0), isRenderable())) {
        if (
          !(
            forceRender ||
            layoutDirty ||
            entranceProgress < 1 ||
            brush.moving ||
            clickPulse > 0.01 ||
            Math.abs(eyeX - pointerTargetX * (1 - 0.72 * focusBlend)) > 0.006 ||
            Math.abs(eyeY - pointerTargetY * (1 - 0.72 * focusBlend)) > 0.006
          ) &&
          now - lastFrameTime < 33.333333333333336 - 1
        ) {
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
      },
      invalidateLayout = () => {
        layoutDirty = true;
        requestRender();
      },
      initRenderers = () => {
        if (
          ((failed = false),
          delete journeyRoot.dataset.scenery,
          (landscapeRenderer =
            (cityRenderer = createScrollCityRenderer(gl)) &&
            createLandscapeRenderer(gl, cityRenderer.photograph)) && cityRenderer)
        ) {
          lastFrameTime = 0;
          invalidateLayout();
        } else {
          handleRenderFailure();
        }
      },
      handleResetState = () => {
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
      },
      handlePointerLeave = () => {
        pointerTargetX = 0;
        pointerTargetY = 0;
        brush.leave();
        lastPointer = null;
        prism.leave();
        requestRender();
      },
      resizeObserver = new ResizeObserver(invalidateLayout);
    for (let el of (resizeObserver.observe(journeyRoot),
    homeSectionEl &&
      (resizeObserver.observe(homeSectionEl),
      homeSectionEl.previousElementSibling &&
        resizeObserver.observe(homeSectionEl.previousElementSibling)),
    journeyRoot.querySelectorAll(
      "[data-hero-root], [data-pixel-scene], [data-scenic-copy], .journey-body, .pixel-hero-content > *",
    )))
      resizeObserver.observe(el);
    let mutationObserver = new MutationObserver(requestRender);
    mutationObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    if (heroRootEl) {
      mutationObserver.observe(heroRootEl, {
        attributes: true,
        attributeFilter: ["data-hero-focused"],
      });
    }
    let abortController = new AbortController(),
      listenerOptions = {
        passive: true,
        signal: abortController.signal,
      };
    window.addEventListener(
      "scroll",
      () => {
        if (lastPointer) {
          updatePrismAtTarget(document.elementFromPoint(lastPointer.x, lastPointer.y));
        }
        requestRender();
      },
      listenerOptions,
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
            y: event.clientY,
          };
          updatePrismAtTarget(event.target);
          requestRender();
        }
      },
      listenerOptions,
    );
    window.addEventListener(
      "pointerdown",
      (event) => {
        if (
          ("touch" === event.pointerType && ((lastPointer = null), prism.reset()),
          reducedMotionQuery.matches ||
            (event.target instanceof Element && event.target.closest(INTERACTIVE_SELECTOR)))
        ) {
          return;
        }
        let ignited = false;
        if ("touch" !== event.pointerType && 0 === event.button && isRenderable()) {
          lastPointer = {
            x: event.clientX,
            y: event.clientY,
          };
          ignited = updatePrismAtTarget(event.target, true);
        }
        brush.move(event, "touch" === event.pointerType);
        if (!ignited) {
          clickPulse = 1;
        }
        requestRender();
      },
      listenerOptions,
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
        signal: abortController.signal,
      },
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
export { startPixelCity };
