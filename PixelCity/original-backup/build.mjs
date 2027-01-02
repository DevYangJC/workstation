import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const rawDir = path.join(rootDir, "raw");

// 1. 解析 Turbopack push 数组。
// 格式：[meta, idA, factoryA, idB, idC, factoryBC]
// Turbopack 会把部分模块合并为同一工厂函数（ctx.s(list, targetModuleId) 分别导出）。
// 保留工厂原始分组与内容，不重复、不改写。
const factories = new Map();

function parseChunk(filePath) {
  const code = fs.readFileSync(filePath, "utf8");
  const ctx = vm.createContext({});
  ctx.globalThis = ctx;
  ctx.self = ctx;
  ctx.window = ctx;
  ctx.document = { currentScript: { getAttribute: () => path.basename(filePath) } };
  ctx.location = { href: "https://edit0.com/" };
  vm.runInContext(
    "globalThis.__allPushes = []; globalThis.TURBOPACK = { push: function(a) { globalThis.__allPushes.push(a); } };",
    ctx
  );
  try {
    vm.runInContext(code, ctx, { filename: path.basename(filePath) });
  } catch {}

  for (const arr of ctx.__allPushes || []) {
    if (!Array.isArray(arr)) continue;
    let pendingIds = [];
    for (let i = 1; i < arr.length; i++) {
      const item = arr[i];
      if (typeof item === "number") {
        pendingIds.push(item);
      } else if (typeof item === "function") {
        const key = pendingIds[0];
        if (key != null && !pendingIds.some((id) => factories.has(id))) {
          factories.set(key, {
            idList: pendingIds.slice(),
            fnString: item.toString(),
            file: path.basename(filePath),
          });
        }
        pendingIds = [];
      } else if (item && typeof item === "object" && !Array.isArray(item) && pendingIds.length === 0) {
        // metadata object
      } else {
        pendingIds = [];
      }
    }
  }
}

const preferred = [
  "3tg431o42ehr8.js",
  "06v4ddj64zr5n.js",
  "2ab7xbeye0spv.js",
  "3o-0efra28_b0.js",
  "1f5vl9-ox87dg.js",
];
const others = fs.readdirSync(rawDir).filter((f) => f.endsWith(".js") && !preferred.includes(f));
for (const f of [...preferred, ...others]) {
  const p = path.join(rawDir, f);
  if (fs.existsSync(p)) parseChunk(p);
}

const moduleMeta = [
  {
    "ids": [
      152255
    ],
    "fileName": "152255-PixelCityStage.js",
    "title": "入口与主循环",
    "desc": "导出 startPixelCity(canvas)（参数为 canvas 元素，返回销毁清理函数）与 React 包装组件 PixelCityScrollStage。负责定位 .edit0-pixel-journey 容器、测量 [data-hero-root] 和各 [data-pixel-scene] 场景以及 [data-scenic-copy] 文案框位置（生成文字留白遮罩与滚动走廊 passages）、监听鼠标移动与点击驱动棱镜与方块扰动、检测 html.dark 深色模式与 prefers-reduced-motion，并按需调度 requestAnimationFrame。"
  },
  {
    "ids": [
      150054
    ],
    "fileName": "150054-ScrollCityRenderer.js",
    "title": "首屏像素城市渲染器",
    "desc": "导出 createScrollCityRenderer(gl)。包装 createCinemaRenderer 与 pixelCityScrollStudy，通过离屏 FBO 与 blitFramebuffer 将首屏城市按滚动位置裁切输出。"
  },
  {
    "ids": [
      360790
    ],
    "fileName": "360790-LandscapeRenderer.js",
    "title": "滚动景观与转场渲染器",
    "desc": "导出 createLandscapeRenderer。实现 peaks（雪山松林缆车）、tide（巨鲸跃海）、crossing（列车大桥）、islands（海岛灯塔）、harbor（港口）、clouds（云海）与 home（全景城市）等场景的体素建模、每帧实例数据更新、跨场景像素方块飞散转场（TRAVELLERS）及棱镜与 Bloom 后处理合成。"
  },
  {
    "ids": [
      353954,
      31951
    ],
    "fileName": "353954_31951-CinemaRenderer_and_Shaders.js",
    "title": "通用体素渲染管线（353954）+ 首屏主着色器（31951）",
    "desc": "Turbopack 合并工厂。模块 353954 导出 createCinemaRenderer 和 portraitBlend，实现 Instanced 网格与点精灵绘制、MRT 双渲染目标（颜色与颜料层）、多级 Bloom 模糊与显影合成；模块 31951 导出 vertexShader(opts)、fragmentShader(opts) 和公共 GLSL 片段 cinemaCoordinates，定义体素法线光照、金属/玻璃/漆面材质、色彩映射与光波效果。"
  },
  {
    "ids": [
      689767
    ],
    "fileName": "689767-FoundryModel.js",
    "title": "首屏城市程序化几何模型（GLSL）",
    "desc": "默认导出模型配置对象（包含 model / finish / particles 三段 GLSL 及 banks / keyLights / bloom 等参数）与 foundryLots。建筑地块 lot()、摩天轮、云朵 cloudBank()、飞艇 airship()、飞鸟 flock() 全部在 GLSL 中用数学与体素公式生成，不加载任何外部贴图或模型文件。"
  },
  {
    "ids": [
      257609
    ],
    "fileName": "257609-PixelCityScrollStudy.js",
    "title": "首屏城市滚动崩解模型配置",
    "desc": "导出 pixelCityScrollStudy。在 689767 基础模型上扩展 model / finish / particles 着色器代码，加入随滚动触发的建筑像素崩解（crumble）、棱镜显色与粒子火花。"
  },
  {
    "ids": [
      55545,
      146289
    ],
    "fileName": "55545_146289-LandscapePrimitives_and_Transition.js",
    "title": "体素建模基类（55545）+ 场景转场计算（146289）",
    "desc": "Turbopack 合并工厂。模块 55545 导出 Landscape 类（box / line / sun / cloud / birds / pine / ridge / lake / waterfall 等体素绘制方法）与 Material / Motion / Rig 枚举；模块 146289 导出 TRAVELLERS 常量与 takeSamples / transit / dispersion，负责从场景体素中抽样像素方块并计算它们跨场景飞行的轨迹。"
  },
  {
    "ids": [
      419406
    ],
    "fileName": "419406-PrismHover.js",
    "title": "棱镜鼠标交互与彩虹光谱",
    "desc": "导出 PrismHover 类（维护指针位置、拖尾、速度和点击冲击波参数，向 GLSL 输出 prism 探针数组）以及 prismGLSL / pigmentVertex / pigmentFragment，实现鼠标划过时的彩虹色散染色与点击时的光谱冲击波。"
  },
  {
    "ids": [
      844442
    ],
    "fileName": "844442-SilverPrintShaders.js",
    "title": "银版照片显影与文字留白遮罩着色器",
    "desc": "导出 plateVertex、diffusionFragment、printFragment、silverPrint、subjectMask 五段 GLSL。实现银盐照片显影质感（白天纸白底配银灰石墨色调、夜晚深蓝黑底配银白霓虹），以及根据文字与卡片矩形计算的留白遮罩（建筑在文字区域自动淡出）。"
  },
  {
    "ids": [
      253375
    ],
    "fileName": "253375-GridIndices.js",
    "title": "网格三角形索引生成",
    "desc": "导出 gridIndices，生成规则网格三角形绘制所需的顶点索引数组。"
  },
  {
    "ids": [
      61241
    ],
    "fileName": "61241-ShaderProgramUtils.js",
    "title": "WebGL 着色器编译工具",
    "desc": "导出 createShaderProgram（编译并链接着色器程序）以及底部渐隐 bottomFade 的 GLSL 片段。"
  },
  {
    "ids": [
      974639
    ],
    "fileName": "974639-HeroStyle.js",
    "title": "首屏风格常量",
    "desc": "导出常量 HERO_STYLE = 'pixel-foundry'。渲染成功后主循环会把它写入 canvas 的 data-studio-3d 属性，CSS 据此让 canvas 可见。"
  },
  {
    "ids": [
      686170
    ],
    "fileName": "686170-AsyncScrollCityLoader.js",
    "title": "首屏渲染器异步包装器",
    "desc": "原站 Turbopack 的动态 import 中间层（内部加载模块 150054）。本地打包后已内联，不会发起任何网络请求。"
  },
  {
    "ids": [
      302153
    ],
    "fileName": "302153-AsyncLandscapeLoader.js",
    "title": "滚动景观渲染器异步包装器",
    "desc": "原站 Turbopack 的动态 import 中间层（内部加载模块 360790）。本地打包后已内联。"
  }
];

for (const m of moduleMeta) {
  let found = null;
  for (const rec of factories.values()) {
    const sameIds = rec.idList.length === m.ids.length && rec.idList.every((id, i) => id === m.ids[i]);
    if (!sameIds) continue;
    const recScore = preferred.includes(rec.file) ? 0 : 1;
    const foundScore = found && preferred.includes(found.file) ? 0 : 1;
    if (!found || recScore < foundScore) found = rec;
  }
  if (!found) throw new Error("Factory not found for IDs: " + m.ids.join(","));
  m.fnString = found.fnString;
  m.sourceChunk = found.file;
}


// 支持两种模式：
// - 默认：从 raw/ 原始 chunk 提取并生成 src/modules/ 与 dist/
// - 加 --from-src 参数：直接读取 src/modules/*.js 中（你可能已修改过的）源码重新打包 dist/，不覆盖 src/modules/
const useSrc = process.argv.includes("--from-src");

// 2. 可选 Prettier 格式化（离线找不到时输出原始格式化前文本，不影响逻辑）
let prettier = null;
try {
  prettier = await import("prettier");
} catch {}
if (!prettier) {
  const roots = [];
  for (const key of ["APPDATA", "LOCALAPPDATA"]) {
    if (process.env[key]) roots.push(path.join(process.env[key], "npm-cache", "_npx"));
  }
  roots.push("D:/Develop/DevelopTool/NVM/nvm/npm/node_cache/_npx");
  for (const r of roots) {
    if (!fs.existsSync(r)) continue;
    for (const dir of fs.readdirSync(r)) {
      const p = path.join(r, dir, "node_modules", "prettier", "index.mjs");
      if (fs.existsSync(p)) {
        try {
          prettier = await import(pathToFileURL(p).href);
          break;
        } catch {}
      }
    }
    if (prettier) break;
  }
}

const modulesDir = path.join(rootDir, "src", "modules");
if (!useSrc) {
  fs.rmSync(modulesDir, { recursive: true, force: true });
  fs.mkdirSync(modulesDir, { recursive: true });
}

const manifest = [];
for (const m of moduleMeta) {
  const targetFile = path.join(modulesDir, m.fileName);
  if (useSrc) {
    // 从 src/modules/<fileName> 提取 export default <fn>;
    const fileText = fs.readFileSync(targetFile, "utf8").replace(/^\uFEFF/, "");
    const exportPos = fileText.indexOf("export default ");
    if (exportPos === -1) throw new Error("Cannot find 'export default' in " + targetFile);
    let expr = fileText.slice(exportPos + "export default ".length).trim();
    if (expr.endsWith(";")) expr = expr.slice(0, -1);
    m.fnString = expr;
  } else {
    const note = m.ids.length > 1
      ? "\n * Turbopack 合并工厂说明：模块 " + m.ids.join(" 与 ") + " 共用此工厂函数，内部通过 ctx.s(list, id) 分别导出。"
      : "";
    const src = "/**\n * " + m.title + "\n *\n * " + m.desc + note + "\n *\n * 模块 ID：" + m.ids.join(", ") + "\n * 来源 chunk：" + m.sourceChunk + "\n * 以下为原站模块工厂函数的格式化版本，变量名为打包压缩名，GLSL 与运行逻辑未改动。\n */\nexport default " + m.fnString + ";\n";
    const out = prettier ? await prettier.format(src, { parser: "babel", printWidth: 100 }) : src;
    fs.writeFileSync(targetFile, out, "utf8");
  }
  manifest.push({
    ids: m.ids,
    name: m.fileName,
    title: m.title,
    desc: m.desc,
    sourceChunk: m.sourceChunk,
  });
}
if (!useSrc) {
  fs.writeFileSync(path.join(rootDir, "src", "modules-manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");
}

// 3. 生成可在 file:// 下直接运行的单文件 IIFE 包
const runtimeSrc = fs.readFileSync(path.join(rootDir, "src", "runtime.js"), "utf8").replace(/^﻿/, "");

const stubs = [
  '  runtime.register(6735, function (ctx) { ctx.s(["jsx", 0, function (t, p) { return { type: t, props: p }; }, "jsxs", 0, function (t, p) { return { type: t, props: p }; }, "Fragment", 0, "div"]); });',
  '  runtime.register(988108, function (ctx) { ctx.s(["useRef", 0, function (v) { return { current: v }; }, "useEffect", 0, function () {}]); });',
  '  runtime.register(510144, function (ctx) { ctx.v({ env: {} }); });',
].join("\n");

const fnLines = [];
const regLines = [];
for (const m of moduleMeta) {
  fnLines.push("  var factory_" + m.ids[0] + " = " + m.fnString + ";");
  for (const id of m.ids) {
    regLines.push("  runtime.register(" + id + ", factory_" + m.ids[0] + ");");
  }
}

const bundleParts = [
  "/*!",
  " * Edit0 Pixel-City Background - Standalone Extracted Bundle",
  " * Extracted from https://edit0.com/ for local study.",
  " * Original code copyright belongs to Edit0. For learning purposes only.",
  " * Exposes window.Edit0PixelCity = { startPixelCity, PixelCityScrollStage, runtime }",
  " */",
  "(function (root) {",
  '  "use strict";',
  "",
  runtimeSrc,
  "",
  "  var runtime = root.Edit0ModuleRuntime.createRuntime();",
  "",
  stubs,
  "",
  fnLines.join("\n\n"),
  "",
  regLines.join("\n"),
  "",
  "  var entry = runtime.importNamespace(152255);",
  "  root.Edit0PixelCity = {",
  "    startPixelCity: entry.startPixelCity,",
  "    PixelCityScrollStage: entry.PixelCityScrollStage,",
  "    runtime: runtime,",
  "    __modules: " + JSON.stringify(moduleMeta.flatMap((m) => m.ids)),
  "  };",
  '})(typeof window !== "undefined" ? window : globalThis);',
  "",
];
const bundle = bundleParts.join("\n");

fs.mkdirSync(path.join(rootDir, "dist"), { recursive: true });
fs.writeFileSync(path.join(rootDir, "dist", "edit0-pixel-city.js"), bundle, "utf8");
console.log("Bundle written:", bundle.length, "bytes");

// 4. 从运行时导出独立的 GLSL 片段，并捕获默认配置下实际编译的完整着色器
const shadersDir = path.join(rootDir, "shaders");
fs.rmSync(shadersDir, { recursive: true, force: true });
fs.mkdirSync(shadersDir, { recursive: true });

const sandbox = { console };
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
sandbox.self = sandbox;
sandbox.document = {
  querySelector: () => null,
  querySelectorAll: () => [],
  documentElement: { classList: { contains: () => false, add() {}, remove() {} } },
  createElement: () => ({ getContext: () => null, style: {} }),
};
sandbox.ResizeObserver = class { observe() {} disconnect() {} unobserve() {} };
sandbox.requestAnimationFrame = () => 0;
sandbox.cancelAnimationFrame = () => {};
vm.createContext(sandbox);
vm.runInContext(bundle, sandbox);
const rt = sandbox.Edit0PixelCity.runtime;

function makeMockGL(sink) {
  const t = {};
  let idc = 1;
  return new Proxy(t, {
    get(obj, prop) {
      if (prop in obj) return obj[prop];
      if (prop === "shaderSource") return (_shader, src) => sink.push(src);
      if (["createShader", "createProgram", "createBuffer", "createTexture", "createFramebuffer", "createRenderbuffer", "createVertexArray"].includes(prop)) {
        return () => ({ __id: idc++ });
      }
      if (prop === "getShaderParameter" || prop === "getProgramParameter") return () => true;
      if (prop === "checkFramebufferStatus") return () => 36053;
      if (prop === "getShaderInfoLog" || prop === "getProgramInfoLog") return () => "";
      if (prop === "getUniformLocation") return () => ({});
      if (prop === "drawingBufferWidth" || prop === "drawingBufferHeight") return 1280;
      if (prop === "getExtension") return () => null;
      if (typeof prop === "string" && prop === prop.toUpperCase()) return 1;
      return () => {};
    },
    set(obj, prop, val) { obj[prop] = val; return true; },
  });
}

const writeGlsl = (name, content) => {
  if (typeof content === "string" && content.trim()) {
    fs.writeFileSync(path.join(shadersDir, name), content.replace(/^\s*\n/, "") + (content.endsWith("\n") ? "" : "\n"), "utf8");
  }
};

const foundry = rt.importNamespace(689767);
const study = rt.importNamespace(257609).pixelCityScrollStudy;
const prism = rt.importNamespace(419406);
const silver = rt.importNamespace(844442);

writeGlsl("foundry-model.glsl", foundry.default && foundry.default.model);
writeGlsl("foundry-finish.glsl", foundry.default && foundry.default.finish);
writeGlsl("foundry-particles.glsl", foundry.default && foundry.default.particles);
writeGlsl("foundry-lots.glsl", foundry.foundryLots);
writeGlsl("scroll-study-model.glsl", study && study.model);
writeGlsl("prism.glsl", prism.prismGLSL);
writeGlsl("pigment.vert.glsl", prism.pigmentVertex);
writeGlsl("pigment.frag.glsl", prism.pigmentFragment);
writeGlsl("silver-print.glsl", silver.silverPrint);
writeGlsl("subject-mask.glsl", silver.subjectMask);
writeGlsl("plate.vert.glsl", silver.plateVertex);
writeGlsl("diffusion.frag.glsl", silver.diffusionFragment);
writeGlsl("print.frag.glsl", silver.printFragment);

const heroSrc = [];
const landSrc = [];
rt.importNamespace(353954).createCinemaRenderer(makeMockGL(heroSrc), study);
rt.importNamespace(360790).createLandscapeRenderer(makeMockGL(landSrc), "peaks");

if (heroSrc[0]) writeGlsl("cinema.vert.glsl", heroSrc[0]);
if (heroSrc[1]) writeGlsl("cinema.frag.glsl", heroSrc[1]);
if (landSrc[0]) writeGlsl("landscape.vert.glsl", landSrc[0]);
if (landSrc[1]) writeGlsl("landscape.frag.glsl", landSrc[1]);
if (landSrc[3]) writeGlsl("landscape-print.frag.glsl", landSrc[3]);

console.log("Factories/modules files:", manifest.length, "| Shaders files:", fs.readdirSync(shadersDir).length);
