/**
 * 通用体素城市 WebGL 渲染管线
 *
 * 功能：Instanced 网格与粒子点精灵绘制、MRT 双渲染目标（颜色 + 颜料层）、4x MSAA 多重采样抗锯齿、
 * 6 级降采样 Bloom（扩散模糊）、银盐照片显影后处理与棱镜光照合成。
 */
import { gridIndices } from "../utils/GridIndices.js";
import { pigmentFragment, pigmentVertex } from "../stage/PrismHover.js";
import { createShaderProgram } from "../utils/ShaderProgramUtils.js";
import {
  diffusionFragment,
  plateVertex,
  printFragment,
  subjectMask,
} from "../shaders/SilverPrintShaders.js";
import { vertexShader, fragmentShader } from "../shaders/CinemaShaders.js";
function portraitBlend(aspect, portrait) {
  let blend = Math.max(0, Math.min(1, portrait ?? (1.29 - aspect) / 0.66));
  return blend * blend * (3 - 2 * blend);
}
const createCinemaRenderer = function (gl, config) {
  let disposers = [];
  function trackResource(resource, cleanup) {
    if (!resource) {
      throw Error("Unable to create WebGL resource");
    }
    disposers.push(() => cleanup(resource));
    return resource;
  }
  let disposeAll = () => {
      for (let disposeFn of (gl.bindFramebuffer(gl.FRAMEBUFFER, null),
      gl.bindVertexArray(null),
      gl.useProgram(null),
      disposers.splice(0)))
        disposeFn();
    },
    createProgram = (vertexSource, fragmentSource) =>
      trackResource(createShaderProgram(gl, vertexSource, fragmentSource), (program) =>
        gl.deleteProgram(program),
      ),
    createRenderbuffer = () =>
      trackResource(gl.createRenderbuffer(), (renderbuffer) =>
        gl.deleteRenderbuffer(renderbuffer),
      ),
    createFramebuffer = () =>
      trackResource(gl.createFramebuffer(), (framebuffer) => gl.deleteFramebuffer(framebuffer)),
    getUniform = (program, name) => gl.getUniformLocation(program, name),
    isFramebufferComplete = () =>
      gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE,
    bindTarget = (target) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
      gl.viewport(
        0,
        0,
        target?.width ?? gl.drawingBufferWidth,
        target?.height ?? gl.drawingBufferHeight,
      );
    };
  try {
    let mrtAvailable,
      lastDrawState,
      sceneProgram = createProgram(vertexShader(config), fragmentShader(config)),
      bloomProgram = createProgram(plateVertex, diffusionFragment),
      printProgram = createProgram(plateVertex, printFragment),
      emptyVao = trackResource(gl.createVertexArray(), (vao) => gl.deleteVertexArray(vao)),
      msaaFbo = createFramebuffer(),
      colorRenderbuffer = createRenderbuffer(),
      depthRenderbuffer = createRenderbuffer(),
      sampleCount = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)),
      useMultisample = sampleCount >= 2,
      pigmentTexture = trackResource(gl.createTexture(), (texture) =>
        gl.deleteTexture(texture),
      ),
      pigmentRenderbuffer = useMultisample ? createRenderbuffer() : null,
      colorBuffers = [gl.COLOR_ATTACHMENT0],
      mrtBuffers = [gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1],
      pigmentCopyBuffers = [gl.NONE, gl.COLOR_ATTACHMENT1],
      mrtActive = false,
      bloomLevels = Array.from(
        {
          length: 6,
        },
        () => {
          let texture = trackResource(gl.createTexture(), (tex) => gl.deleteTexture(tex));
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          return {
            texture: texture,
            framebuffer: createFramebuffer(),
            width: 0,
            height: 0,
          };
        },
      ),
      indexBuffers = new Map();
    gl.bindVertexArray(emptyVao);
    let surfaceBatches = config.surfaces.map((surface, index) => {
      let key = `${surface.u}:${surface.v}`,
        indexBuffer = indexBuffers.get(key);
      indexBuffer ||
        ((indexBuffer = trackResource(gl.createBuffer(), (buffer) => gl.deleteBuffer(buffer))),
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer),
        gl.bufferData(
          gl.ELEMENT_ARRAY_BUFFER,
          gridIndices(surface.u, surface.v),
          gl.STATIC_DRAW,
        ),
        indexBuffers.set(key, indexBuffer));
      return {
        ...surface,
        index: index,
        indices: indexBuffer,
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
      bloomMipIndices.length,
    ),
    ["film", "tight", "soft", "wide"].entries()))
      gl.uniform1i(getUniform(printProgram, name), unit);
    let partUniform = getUniform(sceneProgram, "part"),
      eyeUniform = getUniform(sceneProgram, "eye"),
      darkUniform = getUniform(sceneProgram, "dark"),
      pulseUniform = getUniform(sceneProgram, "pulse"),
      entranceUniform = getUniform(sceneProgram, "entrance"),
      divisionsUniform = getUniform(sceneProgram, "divisions"),
      aspectUniform = getUniform(sceneProgram, "aspect"),
      portraitUniform = getUniform(sceneProgram, "portrait"),
      swapYUniform = getUniform(sceneProgram, "swapY"),
      pixelRatioUniform = getUniform(sceneProgram, "pixelRatio"),
      extractUniform = getUniform(bloomProgram, "extract"),
      printCssUniform = getUniform(printProgram, "css"),
      printAreasUniform = getUniform(printProgram, "areas[0]"),
      sceneAreasUniform = getUniform(sceneProgram, "areas[0]"),
      sceneCssUniform = getUniform(sceneProgram, "css"),
      drawingSizeUniform = getUniform(sceneProgram, "drawingSize"),
      focusUniform = getUniform(sceneProgram, "focus"),
      printEyeUniform = getUniform(printProgram, "eye"),
      printDarkUniform = getUniform(printProgram, "dark"),
      printFocusUniform = getUniform(printProgram, "focus"),
      printPrismUniform = getUniform(printProgram, "prism"),
      scenePrismUniform = getUniform(sceneProgram, "prism"),
      zeroPrism = new Float32Array(12);
    function detachPigmentAttachment() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomLevels[0].framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, null, 0);
      if (pigmentRenderbuffer) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, msaaFbo);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.RENDERBUFFER, null);
      }
    }
    function resizeTargets(width, height) {
      for (let [level, levelTarget] of (mrtAvailable && detachPigmentAttachment(),
      (mrtAvailable = undefined),
      bloomLevels.entries()))
        if (
          ((levelTarget.width = Math.max(1, width >> level)),
          (levelTarget.height = Math.max(1, height >> level)),
          gl.bindTexture(gl.TEXTURE_2D, levelTarget.texture),
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA8,
            levelTarget.width,
            levelTarget.height,
            0,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            null,
          ),
          gl.bindFramebuffer(gl.FRAMEBUFFER, levelTarget.framebuffer),
          gl.framebufferTexture2D(
            gl.FRAMEBUFFER,
            gl.COLOR_ATTACHMENT0,
            gl.TEXTURE_2D,
            levelTarget.texture,
            0,
          ),
          !isFramebufferComplete())
        ) {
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
          height,
        );
        gl.framebufferRenderbuffer(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT0,
          gl.RENDERBUFFER,
          colorRenderbuffer,
        );
      }
      gl.bindRenderbuffer(gl.RENDERBUFFER, depthRenderbuffer);
      gl.renderbufferStorageMultisample(
        gl.RENDERBUFFER,
        useMultisample ? sampleCount : 0,
        gl.DEPTH_COMPONENT24,
        width,
        height,
      );
      gl.framebufferRenderbuffer(
        gl.FRAMEBUFFER,
        gl.DEPTH_ATTACHMENT,
        gl.RENDERBUFFER,
        depthRenderbuffer,
      );
      let complete = isFramebufferComplete();
      gl.bindRenderbuffer(gl.RENDERBUFFER, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return complete;
    }
    function beginScenePass(enableMrt) {
      let { width: width, height: height } = bloomLevels[0];
      if (enableMrt && undefined === mrtAvailable) {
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
          null,
        );
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, bloomLevels[0].framebuffer);
        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT1,
          gl.TEXTURE_2D,
          pigmentTexture,
          0,
        );
        if ((mrtAvailable = isFramebufferComplete()) && pigmentRenderbuffer) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, msaaFbo);
          gl.bindRenderbuffer(gl.RENDERBUFFER, pigmentRenderbuffer);
          gl.renderbufferStorageMultisample(
            gl.RENDERBUFFER,
            sampleCount,
            gl.RGBA8,
            width,
            height,
          );
          gl.framebufferRenderbuffer(
            gl.FRAMEBUFFER,
            gl.COLOR_ATTACHMENT1,
            gl.RENDERBUFFER,
            pigmentRenderbuffer,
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
      if ((mrtActive = enableMrt && true === mrtAvailable)) {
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
    }
    function renderBloomChain() {
      let { width: width, height: height } = bloomLevels[0];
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
            gl.NEAREST,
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
          gl.NEAREST,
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
    }
    function bindPrintTextures() {
      bindTarget(null);
      gl.activeTexture(gl.TEXTURE0 + bloomMipIndices.length);
      gl.bindTexture(gl.TEXTURE_2D, mrtActive ? pigmentTexture : bloomLevels[0].texture);
      for (let i = 0; i < bloomMipIndices.length; i++) {
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, bloomLevels[bloomMipIndices[i]].texture);
      }
      gl.activeTexture(gl.TEXTURE0);
    }
    return {
      photograph(drawScene, drawPrint, prism) {
        let width = gl.drawingBufferWidth,
          height = gl.drawingBufferHeight;
        return (
          ((bloomLevels[0].width === width && bloomLevels[0].height === height) ||
            !!resizeTargets(width, height)) &&
          ((lastDrawState = undefined),
          beginScenePass(prism[2] > 0),
          drawScene(),
          gl.bindVertexArray(emptyVao),
          renderBloomChain(),
          bindPrintTextures(),
          drawPrint(mrtActive ? prism : zeroPrism),
          gl.bindVertexArray(null),
          true)
        );
      },
      resize(drawingWidth, drawingHeight, cssWidth, cssHeight, areas) {
        lastDrawState = undefined;
        gl.useProgram(printProgram);
        gl.uniform2f(printCssUniform, cssWidth, cssHeight);
        gl.uniform4fv(printAreasUniform, areas);
        let aspect = cssWidth / cssHeight,
          frame = config.frame?.(cssWidth, cssHeight, areas),
          portrait = portraitBlend(aspect, frame?.portrait),
          { wide: wide, tall: tall } = config.keyLights;
        gl.uniform4fv(
          lampsUniform,
          wide.map((wideValue, i) => {
            let value = wideValue + portrait * (tall[i] - wideValue);
            return frame?.swapY && i % 2 ? 1 - value : value;
          }),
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
          (drawingHeight / cssHeight) * Math.min(1, cssHeight / 670),
        );
        return (
          (bloomLevels[0].width === drawingWidth && bloomLevels[0].height === drawingHeight) ||
          resizeTargets(drawingWidth, drawingHeight)
        );
      },
      draw(eyeX, eyeY, focus, dark, force, pulse = 0, entrance = 1, prism = zeroPrism) {
        let sceneDirty =
          !lastDrawState ||
          prism[2] > 0 ||
          mrtActive ||
          entrance !== lastDrawState.progress ||
          dark !== lastDrawState.dark ||
          Math.abs(eyeX - lastDrawState.x) > 6e-4 ||
          Math.abs(eyeY - lastDrawState.y) > 6e-4 ||
          Math.abs(pulse - lastDrawState.pulse) > 0.002;
        if (!(
          !sceneDirty &&
          !force &&
          lastDrawState &&
          6e-4 > Math.abs(lastDrawState.focus - focus)
        )) {
          if ((gl.bindVertexArray(emptyVao), sceneDirty)) {
            for (let batch of (beginScenePass(prism[2] > 0),
            gl.useProgram(sceneProgram),
            gl.uniform4fv(scenePrismUniform, mrtActive ? prism : zeroPrism),
            gl.uniform2f(eyeUniform, eyeX, eyeY),
            gl.uniform1f(darkUniform, Number(dark)),
            gl.uniform1f(pulseUniform, pulse),
            gl.uniform1f(entranceUniform, entrance),
            surfaceBatches))
              (batch.translucent && (gl.enable(gl.BLEND), gl.depthMask(false)),
                gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, batch.indices),
                gl.uniform1i(partUniform, batch.index),
                gl.uniform2i(divisionsUniform, batch.u, batch.v),
                gl.drawElementsInstanced(
                  gl.TRIANGLES,
                  batch.u * batch.v * 6,
                  gl.UNSIGNED_SHORT,
                  0,
                  batch.count,
                ));
            gl.enable(gl.BLEND);
            gl.depthMask(false);
            gl.uniform1i(partUniform, -1);
            gl.drawArrays(gl.POINTS, 0, config.sparks);
            renderBloomChain();
            lastDrawState = {
              x: eyeX,
              y: eyeY,
              focus: focus,
              dark: dark,
              pulse: pulse,
              progress: entrance,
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
      dispose: disposeAll,
    };
  } catch (error) {
    disposeAll();
    return null;
  }
};
export { createCinemaRenderer, portraitBlend };
