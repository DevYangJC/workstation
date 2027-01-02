/**
 * 像素城市背景 - 原生 ES Module 入口
 *
 * 通过本地服务器（HTTP ESM）使用时：
 *   import { startPixelCity } from "./src/index.js";
 *
 * 若需直接双击 HTML 打开（file:// 协议），请引入已打包好的 dist/pixel-city.js，
 * 然后调用 window.PixelCity.startPixelCity(canvas)。
 */
export { startPixelCity } from "./stage/PixelCityStage.js";
export { PrismHover } from "./stage/PrismHover.js";
export { createScrollCityRenderer } from "./renderers/ScrollCityRenderer.js";
export { createLandscapeRenderer } from "./renderers/LandscapeRenderer.js";
export { createCinemaRenderer, portraitBlend } from "./renderers/CinemaRenderer.js";
export { Landscape } from "./renderers/LandscapePrimitives.js";
export { default as cityModel } from "./models/CityModel.js";
export { scrollCityModel } from "./models/ScrollCityModel.js";
