# Edit0 像素城市背景 · 源码提取与本地 Demo

从 **https://edit0.com/** 首页提取的**真实前端背景源码**（不是录屏、不是截图、不是视频），支持**直接双击 HTML 文件运行**（`file://` 协议，无需启动本地服务器、零外网请求）。

> 所有模块代码 100% 来自原站下发的 JS 文件，仅做了 Prettier 格式化，未改变任何渲染逻辑或 GLSL 着色器代码。版权归 Edit0 原作者所有，仅供学习研究。

---

## 1. 直接打开 Demo

- **`index.html`**：**完整滚动版**（推荐先看这个）。还原原站首屏像素城市 + 向下滚动时城市崩解成像素方块，飞散重组成雪山松林缆车 / 巨鲸跃海 / 跨海大桥列车 / 群岛灯塔 / 港口 / 云海 / 收尾全景城市的完整旅程，含深色模式和右上角“🌈 彩虹棱镜”自动演示按钮。
- **`minimal.html`**：**极简首屏版**（约 100 行）。只保留首屏像素城市背景、鼠标染色交互和深色切换，方便直接复制到自己的网页里。

### 交互方式（与原站一致）
- **鼠标划过楼群**：触发棱镜色散（PrismHover），给建筑染上彩虹光谱光晕并留下光迹。
- **鼠标左键点击页面**：触发光谱冲击波并产生粒子扰动。
- **点击首屏输入框聚焦**：背景自动退避（`data-hero-focused="true"` 机制），让出视觉焦点。
- **向下滚动**：楼群按体素崩解成方块，方块沿文字两侧通道飞行，在下一幕重组成新景观。
- **切换深色模式**：切换 `<html>` 元素的 `dark` 类（`document.documentElement.classList.toggle('dark')`），会出现月亮、星星般的亮窗与摩天轮霓虹灯光。

---

## 2. 这个背景是怎么做出来的？

1. **纯程序化 GLSL 体素建模，零图片 / 模型 / 贴图文件**
   楼群、摩天轮、飞艇、云朵、飞鸟，乃至后面几幕的雪山、松树、缆车、巨鲸和帆船，全部是在 GLSL 着色器里用数学公式与体素堆砌函数（`box` / `line` / `lot` 等）实时生成的。
2. **WebGL2 硬件实例化（Instanced）+ 点精灵**
   用少量 draw call 渲染数万个像素方块，并通过 MRT（多重渲染目标）同时输出颜色层与颜料层。
3. **“银版照片显影”（Silver Print）+ Bloom 泛光**
   这是画面有“胶片版画质感”的核心。白天呈纸白底配银灰/石墨色调，夜晚呈深蓝黑底配银白与霓虹灯光，全部在片元着色器内完成。
4. **文字留白遮罩（`subjectMask` / `areas`）**
   JS 测量页面上标题与卡片的位置矩形传给 GPU，让背景在文字区域自动淡出，永远不挡字。
5. **鼠标棱镜（`PrismHover`）**
   维护笔尖、拖尾和点击冲击波时间三组 uniform（`prism[3]`），实时计算彩虹折射色散与光波涟漪。
6. **滚动崩解与跨场景重组（`takeSamples` / `transit` / `TRAVELLERS`）**
   滚动时从当前像素块抽取固定数量（`TRAVELLERS = 640`）的方块，计算它们的飞行轨迹与离散度，在下一幕重新落位成型。

---

## 3. 目录与模块说明

```text
edit0-pixel-city/
├── index.html                  # 完整滚动版 Demo（直接双击打开）
├── minimal.html                # 极简首屏版 Demo（直接双击打开）
├── README.md                   # 说明文档
├── build.mjs                   # 重建脚本（node build.mjs 从 raw/ 恢复源码；node build.mjs --from-src 按修改后的 src/modules 重新打包）
├── dist/
│   └── edit0-pixel-city.js     # 独立单文件 IIFE 包（双击 HTML 或 script 标签直接引入）
├── src/
│   ├── runtime.js              # 极简 Turbopack 兼容运行时
│   ├── modules-manifest.json   # 模块清单与原始 chunk 对应表
│   └── modules/                # 14 个格式化模块文件（覆盖原站全部 16 个模块 ID）
├── raw/                        # 从浏览器下载的 5 个原始 JS chunk 原封不动备份
└── shaders/                    # 18 个整理好的 GLSL 着色器文件
```

### `src/modules/` 模块对照表

原站使用 Turbopack 打包，会把部分模块合并到同一个“工厂函数”（内部通过 `ctx.s(list, moduleId)` 分别向指定模块 ID 导出），因此源码文件数为 14，对应原始模块 ID 共 16 个：

| 原始模块 ID | 文件名 | 详细职责 |
| --- | --- | --- |
| `152255` | `152255-PixelCityStage.js` | 导出 startPixelCity(canvas)（参数为 canvas 元素，返回销毁清理函数）与 React 包装组件 PixelCityScrollStage。负责定位 .edit0-pixel-journey 容器、测量 [data-hero-root] 和各 [data-pixel-scene] 场景以及 [data-scenic-copy] 文案框位置（生成文字留白遮罩与滚动走廊 passages）、监听鼠标移动与点击驱动棱镜与方块扰动、检测 html.dark 深色模式与 prefers-reduced-motion，并按需调度 requestAnimationFrame。 |
| `150054` | `150054-ScrollCityRenderer.js` | 导出 createScrollCityRenderer(gl)。包装 createCinemaRenderer 与 pixelCityScrollStudy，通过离屏 FBO 与 blitFramebuffer 将首屏城市按滚动位置裁切输出。 |
| `360790` | `360790-LandscapeRenderer.js` | 导出 createLandscapeRenderer。实现 peaks（雪山松林缆车）、tide（巨鲸跃海）、crossing（列车大桥）、islands（海岛灯塔）、harbor（港口）、clouds（云海）与 home（全景城市）等场景的体素建模、每帧实例数据更新、跨场景像素方块飞散转场（TRAVELLERS）及棱镜与 Bloom 后处理合成。 |
| `353954` / `31951` | `353954_31951-CinemaRenderer_and_Shaders.js` | Turbopack 合并工厂。模块 353954 导出 createCinemaRenderer 和 portraitBlend，实现 Instanced 网格与点精灵绘制、MRT 双渲染目标（颜色与颜料层）、多级 Bloom 模糊与显影合成；模块 31951 导出 vertexShader(opts)、fragmentShader(opts) 和公共 GLSL 片段 cinemaCoordinates，定义体素法线光照、金属/玻璃/漆面材质、色彩映射与光波效果。 |
| `689767` | `689767-FoundryModel.js` | 默认导出模型配置对象（包含 model / finish / particles 三段 GLSL 及 banks / keyLights / bloom 等参数）与 foundryLots。建筑地块 lot()、摩天轮、云朵 cloudBank()、飞艇 airship()、飞鸟 flock() 全部在 GLSL 中用数学与体素公式生成，不加载任何外部贴图或模型文件。 |
| `257609` | `257609-PixelCityScrollStudy.js` | 导出 pixelCityScrollStudy。在 689767 基础模型上扩展 model / finish / particles 着色器代码，加入随滚动触发的建筑像素崩解（crumble）、棱镜显色与粒子火花。 |
| `55545` / `146289` | `55545_146289-LandscapePrimitives_and_Transition.js` | Turbopack 合并工厂。模块 55545 导出 Landscape 类（box / line / sun / cloud / birds / pine / ridge / lake / waterfall 等体素绘制方法）与 Material / Motion / Rig 枚举；模块 146289 导出 TRAVELLERS 常量与 takeSamples / transit / dispersion，负责从场景体素中抽样像素方块并计算它们跨场景飞行的轨迹。 |
| `419406` | `419406-PrismHover.js` | 导出 PrismHover 类（维护指针位置、拖尾、速度和点击冲击波参数，向 GLSL 输出 prism 探针数组）以及 prismGLSL / pigmentVertex / pigmentFragment，实现鼠标划过时的彩虹色散染色与点击时的光谱冲击波。 |
| `844442` | `844442-SilverPrintShaders.js` | 导出 plateVertex、diffusionFragment、printFragment、silverPrint、subjectMask 五段 GLSL。实现银盐照片显影质感（白天纸白底配银灰石墨色调、夜晚深蓝黑底配银白霓虹），以及根据文字与卡片矩形计算的留白遮罩（建筑在文字区域自动淡出）。 |
| `253375` | `253375-GridIndices.js` | 导出 gridIndices，生成规则网格三角形绘制所需的顶点索引数组。 |
| `61241` | `61241-ShaderProgramUtils.js` | 导出 createShaderProgram（编译并链接着色器程序）以及底部渐隐 bottomFade 的 GLSL 片段。 |
| `974639` | `974639-HeroStyle.js` | 导出常量 HERO_STYLE = 'pixel-foundry'。渲染成功后主循环会把它写入 canvas 的 data-studio-3d 属性，CSS 据此让 canvas 可见。 |
| `686170` | `686170-AsyncScrollCityLoader.js` | 原站 Turbopack 的动态 import 中间层（内部加载模块 150054）。本地打包后已内联，不会发起任何网络请求。 |
| `302153` | `302153-AsyncLandscapeLoader.js` | 原站 Turbopack 的动态 import 中间层（内部加载模块 360790）。本地打包后已内联。 |

### `shaders/` 文件说明

这里的文件都是从原站模块字符串或运行时 `gl.shaderSource` 调用中导出的真实着色器源码：
- **首屏城市着色器**：`cinema.vert.glsl`、`cinema.frag.glsl`（拼接完整的最终版），模型几何部分在 `foundry-model.glsl` 与 `foundry-lots.glsl` 中，滚动版扩展模型在 `scroll-study-model.glsl`。
- **滚动景观着色器**：`landscape.vert.glsl`、`landscape.frag.glsl`、`landscape-print.frag.glsl`。
- **通用后处理与显影**：`plate.vert.glsl`（全屏三角形顶点着色器）、`diffusion.frag.glsl`（模糊/提取）、`print.frag.glsl`（首屏显影合成）、`silver-print.glsl`（银版色调映射 GLSL 片段）、`subject-mask.glsl`（文字遮罩函数）。
- **棱镜光谱交互**：`prism.glsl`、`pigment.vert.glsl`、`pigment.frag.glsl`。

---

## 4. 怎么嵌入到你自己的网页？

### 方式 A：最省事（只保留首屏城市背景）
直接参考 **`minimal.html`**。核心三步：

1. 在容器 `.edit0-pixel-journey` **内部**放一个 `<canvas class="edit0-pixel-city-fixed"></canvas>`（源码用 `canvas.closest('.edit0-pixel-journey')` 查找父容器，所以 canvas 必须在容器内）。
2. 在首屏区域放 `data-hero-root` 属性和 `<h1 class="edit0-hero-title">你的标题</h1>`（源码靠 `.edit0-hero-title` 计算首屏主体留白位置）。
3. 加上下面的 CSS，并引入脚本调用：
   ```html
   <style>
     .edit0-pixel-city-fixed {
       position: fixed; inset: 0; width: 100%; height: 100%;
       pointer-events: none; z-index: -1; visibility: hidden;
     }
     .edit0-pixel-city-fixed[data-studio-3d] { visibility: visible; }
   </style>
   <script src="dist/edit0-pixel-city.js"></script>
   <script>
     var canvas = document.querySelector('canvas.edit0-pixel-city-fixed');
     var dispose = window.Edit0PixelCity.startPixelCity(canvas);
     // 卸载时调用 dispose() 释放 WebGL 资源并停止动画
   </script>
   ```

### 方式 B：完整滚动旅程（`data-pixel-scene` 系列）
如果你想让像素方块滚动重组成山海和鲸鱼，需要遵循原站源码里的 DOM 契约（`index.html` 已经完整实现，直接复制结构最稳妥）：

- **外层**：`div.page-shell` > `main` > `div.edit0-pixel-journey`。
- **首屏**：`section[data-hero-root]`（内部包含 `h1.edit0-hero-title`），首屏正文文案建议包在 `.edit0-hero-content` 中。
- **过渡锚点**：`#models > div`（首屏到第一幕之间的方块飞行走廊锚点，代码中读取 `#models > div` 位置计算通道宽度）。
- **六套滚动场景**：放在 `.edit0-pixel-journey` 内部，属性为 `data-pixel-scene="peaks|tide|crossing|islands|harbor|clouds"`。
  - 可用场景名一共就这 6 个：`peaks`（雪山）、`tide`（潮汐巨鲸）、`crossing`（大桥）、`islands`（群岛）、`harbor`（港口）、`clouds`（云海）。
  - 每个场景内部需要放文字容器并加属性 **`data-scenic-copy`**，渲染器会读取它的 `getBoundingClientRect()` 做文字留白与文字避让。
  - 可选 `.journey-accordion`：若某个场景里有手风琴卡片，源码会把它右侧让出来给景观展示。
- **页脚全景城市（`home`）**：必须放在与 `main` **同级的兄弟位置**（`div.page-shell` 下、`main` 之后）：`<div data-pixel-scene="home"></div>`。源码通过 `canvas.closest('main').parentElement.querySelector(':scope > [data-pixel-scene="home"]')` 查找它。
- **注意**：`data-pixel-scene` 属性只支持上述 6 个名字和用于定位的 `home` 查找，不要写其他自定义名字；首屏识别看的是 `data-hero-root` 属性（不是 `data-pixel-scene="hero"`）。

### 渲染出来的标记
渲染器成功启动并画出第一帧后，会自动给 canvas 设置 `data-studio-3d="pixel-foundry"` 属性，CSS 里的 `.edit0-pixel-city-fixed[data-studio-3d] { visibility: visible }` 会让画面平滑显示出来。

---

## 5. 如何修改配色或方块数量？
- 主题暗色判断：代码中通过 `document.documentElement.classList.contains('dark')` 读取，给 `<html>` 切换 `dark` 类即可，不需要重新编译。
- 彩虹染色强度/大小：修改 `src/modules/419406-PrismHover.js` 里的 `prismGLSL` 后，运行 `node build.mjs --from-src` 即可重新生成 `dist/edit0-pixel-city.js`（`--from-src` 会读取你改过的 `src/modules/` 文件，**不会覆盖**你的修改）。

---

## 版权说明
背景代码与美术创意版权归 Edit0（https://edit0.com/）及其作者所有。本仓库的提取与整理仅用于前端图形学学习与技术交流，请勿直接用于商业用途。
