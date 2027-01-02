/**
 * 首屏像素城市（城市几何模型）渲染器
 *
 * 基于 CinemaRenderer 渲染首屏体素城市，再用离屏帧缓冲裁剪（blitFramebuffer）出当前视口内可见的竖直区间。
 */
import { createCinemaRenderer } from "./CinemaRenderer.js";
import { scrollCityModel } from "../models/ScrollCityModel.js";
export const createScrollCityRenderer = function (gl) {
  let cityRenderer = createCinemaRenderer(gl, scrollCityModel);
  if (!cityRenderer) {
    return null;
  }
  let captureFbo = gl.createFramebuffer(),
    captureTexture = gl.createTexture();
  if (!captureFbo || !captureTexture) {
    gl.deleteFramebuffer(captureFbo);
    gl.deleteTexture(captureTexture);
    cityRenderer.dispose();
    return null;
  }
  let textureWidth = 0,
    textureHeight = 0,
    lastAreas = null;
  return {
    photograph: cityRenderer.photograph,
    draw(
      cssWidth,
      cssHeight,
      blockTop,
      blockHeight,
      areas,
      eyeX,
      eyeY,
      focus,
      dark,
      pulse,
      entrance,
      dispersion,
      prism,
    ) {
      if (Math.abs(dispersion) >= 1) {
        return true;
      }
      let drawingWidth = gl.drawingBufferWidth,
        drawingHeight = gl.drawingBufferHeight;
      if (lastAreas !== areas || Math.abs(areas[17] - dispersion) > 1e-4) {
        if (
          ((areas[17] = dispersion),
          !cityRenderer.resize(drawingWidth, drawingHeight, cssWidth, blockHeight, areas))
        ) {
          return false;
        }
        lastAreas = areas;
      }
      cityRenderer.draw(eyeX, eyeY, focus, dark, true, pulse, entrance, prism);
      let cropBottom = Math.round(drawingHeight * (1 - (blockTop + blockHeight) / cssHeight)),
        cropTop = Math.round(drawingHeight * (1 - blockTop / cssHeight));
      if (0 === cropBottom && cropTop === drawingHeight) {
        return true;
      }
      if (
        (gl.bindTexture(gl.TEXTURE_2D, captureTexture),
        textureWidth !== drawingWidth || textureHeight !== drawingHeight)
      ) {
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA8,
          drawingWidth,
          drawingHeight,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          null,
        );
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.bindFramebuffer(gl.FRAMEBUFFER, captureFbo);
        gl.framebufferTexture2D(
          gl.FRAMEBUFFER,
          gl.COLOR_ATTACHMENT0,
          gl.TEXTURE_2D,
          captureTexture,
          0,
        );
        let complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
        if ((gl.bindFramebuffer(gl.FRAMEBUFFER, null), !complete)) {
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
        gl.LINEAR,
      );
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
      return true;
    },
    dispose() {
      gl.deleteTexture(captureTexture);
      gl.deleteFramebuffer(captureFbo);
      cityRenderer.dispose();
    },
  };
};
