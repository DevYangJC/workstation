/**
 * 跨场景像素方块抽样与飞散轨迹计算
 *
 * 导出 TRAVELLERS（抽样方块数量 640）、dispersion（场景崩解相位）、takeSamples（从实例数据中抽样代表性方块）、
 * transit（根据滚动位置判断当前处于哪两段场景之间的过渡走廊及进度）。
 */
import { randomStream, Motion } from "./LandscapePrimitives.js";
let centerY = (rect) => rect.top + 0.5 * rect.height;
function transitionBand(rect, viewportHeight) {
  let visibleHeight = Math.min(viewportHeight, rect.height);
  return {
    rest: 0.5 * Math.abs(viewportHeight - rect.height) + 0.035 * visibleHeight,
    span: 0.73 * visibleHeight,
  };
}
const TRAVELLERS = 640;
const dispersion = function (rect, viewportHeight, scrollY) {
  let offset = scrollY + 0.5 * viewportHeight - centerY(rect),
    { rest: rest, span: span } = transitionBand(rect, viewportHeight);
  return Math.sign(offset) * Math.min(1, Math.max(0, (Math.abs(offset) - rest) / span));
};
const takeSamples = function (instances, width) {
  let buckets = [[], []];
  for (let offset = 0; offset < instances.length; offset += 18) {
    let boxWidth = instances[offset + 2],
      boxHeight = instances[offset + 3],
      cx = instances[offset] + 0.5 * boxWidth,
      cy = instances[offset + 1] + 0.5 * boxHeight;
    if (!(
      cx < 0 ||
      cx > width ||
      cy < 92 ||
      cy > 842 ||
      boxWidth > 86 ||
      boxHeight > 94 ||
      instances[offset + 4] <= 0.105 ||
      instances[offset + 7] < 0.65 ||
      instances[offset + 8] === Motion.train ||
      instances[offset + 8] === Motion.cable
    )) {
      buckets[Number(cx > 0.5 * width)].push(offset);
    }
  }
  let samples = new Float32Array(11520),
    rand = randomStream(1236);
  for (let i = 0; i < 640; i++) {
    let side = i % 2,
      bucket = buckets[side].length ? buckets[side] : buckets[1 - side],
      chosen = bucket[Math.floor(rand() * bucket.length)] ?? 0;
    samples.set(instances.subarray(chosen, chosen + 18), 18 * i);
  }
  return samples;
};
const transit = function (passages, viewportHeight, scrollY) {
  let viewCenterY = scrollY + 0.5 * viewportHeight;
  for (let passage of passages) {
    let fromCenterY = centerY(passage.from),
      overscanInset = passage.to.overscan
        ? 0.5 * Math.max(0, viewportHeight - passage.to.height)
        : 0,
      toCenterY = centerY(passage.to) - overscanInset;
    if (viewCenterY <= fromCenterY || viewCenterY >= toCenterY) {
      continue;
    }
    let corridorSpan = toCenterY - fromCenterY,
      progress = (viewCenterY - fromCenterY) / corridorSpan,
      inFirstHalf = progress <= 0.5,
      endpoint = inFirstHalf ? passage.from : passage.to,
      { rest: rest, span: span } = transitionBand(endpoint, viewportHeight),
      restZone = Math.min(rest - (inFirstHalf ? 0 : overscanInset), 0.23 * corridorSpan),
      rampLength = Math.min(0.5 * corridorSpan - restZone, span),
      phaseFactor = Math.min(
        1,
        (Math.min(viewCenterY - fromCenterY, toCenterY - viewCenterY) - restZone) / rampLength,
      );
    if (phaseFactor <= 0) {
      break;
    }
    return {
      path: passage,
      endpoint: endpoint,
      progress: progress,
      phase: inFirstHalf ? phaseFactor : -phaseFactor,
    };
  }
  return null;
};
export { TRAVELLERS, dispersion, takeSamples, transit };
