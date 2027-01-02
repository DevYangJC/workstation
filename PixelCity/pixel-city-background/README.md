# Pixel City · 像素城市背景

一个纯程序化生成的 WebGL2 体素城市背景与滚动景观引擎：无需任何外部模型、贴图或网络资源，所有建筑、摩天轮、云朵、飞艇、山峰、鲸群、跨海大桥、浮空群岛与雾港都在 GPU 顶点着色器中实时生成。

## 快速开始

### 方式一：直接双击打开（零依赖、零配置）

直接用浏览器打开以下任意文件即可运行（支持 `file://` 协议）：

- **`index.html`** —— 完整演示页：包含首屏城市、彩虹棱镜交互、深色模式切换，以及向下滚动依次展开的六幕体素景观（群山湖泊、巨鲸潮汐、跨海大桥、浮空群岛、雾港灯塔、像素云海与全景城市收尾）。
- **`minimal.html`** —— 最小接入示例：只引入 `dist/pixel-city.js` 并调用 `startPixelCity(canvas)`。

`dist/pixel-city.js` 是已经预先打包好的背景引擎 bundle（未压缩混淆，所有变量与函数名均保持语义化可读），暴露全局对象 `window.PixelCity`。

`index.html` 同时演示了两个配套 UI 组件（与原站首页同款布局，纯内联 SVG、无任何外部资源）：
- **顶栏导航**：品牌叠片 Logo + `Pixel City` Beta 徽标、`Image / Video / Avatar / Audio / Models` 五个下拉菜单（320px 圆角卡片、图标托盘、底部双链接、模糊缩放动画）、`Pricing`、月亮/太阳深色切换、实心胶囊按钮；向下滚动自动收缩为 `1040px` 圆角毛玻璃胶囊；窄屏自动切换为移动端顶栏与分组菜单抽屉。
- **`#models` 模型展示区**：文字行 + 问号悬停提示卡 + 上下两排反向无缝跑马灯（上排 21 家实验室 Logo 56s 正向，下排 24 个模型积分胶囊 128s 反向），两端渐变遮罩、鼠标悬停暂停。

顶栏与 `#models` 组件对应的打包产物是 `dist/pixel-city-ui.js`（暴露 `window.PixelCityUI`），样式文件在 `src/ui/SiteHeader.css` 与 `src/ui/ModelsShowcase.css`。

### 方式二：作为 ES Module 接入你自己的项目

通过本地 HTTP 服务（如 `npx serve .` 或任意静态服务器）打开页面时，可以直接引用原生源码：

```js
import { startPixelCity } from "./src/index.js";

const canvas = document.querySelector("canvas");
const dispose = startPixelCity(canvas);

// 页面卸载或组件销毁时释放 WebGL 资源与事件监听：
// dispose();
```

如果通过 `<script>` 标签引入打包文件：

```html
<div class="pixel-journey" style="position: relative; min-height: 100vh;">
  <canvas class="pixel-city-canvas" style="position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: -1;"></canvas>
  <section data-hero-root style="min-height: 100vh; display: grid; place-items: center;">
    <div class="pixel-hero-content">
      <h1 class="pixel-hero-title">Pixel City</h1>
    </div>
  </section>
</div>

<script src="./dist/pixel-city.js"></script>
<script>
  const canvas = document.querySelector("canvas.pixel-city-canvas");
  const dispose = window.PixelCity.startPixelCity(canvas);
</script>
```

> **画布显示条件**：渲染器在首帧成功渲染后会给 canvas 设置 `data-studio-3d="voxel-city"` 属性。你可以用 `.pixel-city-canvas { visibility: hidden }` 配合 `.pixel-city-canvas[data-studio-3d] { visibility: visible }` 避免首帧前的空白闪烁；如果不写隐藏样式，画布默认就是可见的。

## 目录结构

```text
pixel-city-background/
├── index.html                  # 完整滚动演示页（含顶栏与 #models 跑马灯，双击即开）
├── minimal.html                # 最小接入示例（仅背景，双击即开）
├── build.mjs                   # 打包脚本（同时生成背景 bundle 与 UI bundle）
├── package.json
├── dist/
│   ├── pixel-city.js           # 背景引擎 IIFE bundle（暴露 window.PixelCity）
│   └── pixel-city-ui.js        # UI 组件 IIFE bundle（暴露 window.PixelCityUI）
├── src/
│   ├── index.js                # 背景引擎原生 ES Module 入口
│   ├── ui-entry.js             # UI 组件原生 ES Module 入口
│   ├── ui/
│   │   ├── SiteHeader.js       # 顶栏导航（下拉菜单 / 滚动收缩 / 深色切换 / 移动端抽屉）
│   │   ├── SiteHeader.css      # 顶栏样式（pc-nav- 前缀隔离）
│   │   ├── ModelsShowcase.js   # 模型双排跑马灯与提示卡组件
│   │   └── ModelsShowcase.css  # 展示区样式（pc-models- 前缀隔离）
│   ├── stage/
│   │   ├── PixelCityStage.js   # 主舞台入口、滚动调度、镜头/遮罩/深色模式主循环
│   │   └── PrismHover.js       # 鼠标棱镜染色、点击冲击波交互与公共 GLSL
│   ├── renderers/
│   │   ├── ScrollCityRenderer.js     # 首屏城市渲染器封装
│   │   ├── CinemaRenderer.js         # 通用体素实例化 WebGL2 渲染管线
│   │   ├── LandscapeRenderer.js      # 六幕滚动景观建模与渲染
│   │   ├── LandscapePrimitives.js    # 体素建模基类与枚举常量
│   │   └── LandscapeTransition.js    # 跨场景方块抽样与飞散轨迹计算
│   ├── models/
│   │   ├── CityModel.js              # 城市几何与材质 GLSL
│   │   └── ScrollCityModel.js        # 滚动崩解版城市模型
│   ├── shaders/
│   │   ├── CinemaShaders.js          # 首屏城市主顶点/片元着色器
│   │   └── SilverPrintShaders.js     # 银版显影风格片元着色器与文字留白遮罩
│   └── utils/
│       ├── GridIndices.js            # 网格三角形索引生成
│       ├── SceneMode.js              # data-studio-3d 场景标识常量
│       └── ShaderProgramUtils.js     # WebGL 着色器编译与链接工具
└── shaders/                    # 展开后的纯 GLSL 着色器源码
```

## 页面结构与常用 API

`startPixelCity(canvas)` 会自动查找 canvas 最近的 `.pixel-journey` 祖先容器，并在其中识别以下节点：

- `[data-hero-root]`：首屏区域。内部的 `.pixel-hero-title` 用于自动计算文字留白遮罩；给它设置 `data-hero-focused="true"` 可触发输入框聚焦时的镜头退避效果。
- `[data-pixel-scene]`：滚动场景段落，支持的场景名依次为 `peaks`、`tide`、`crossing`、`islands`、`harbor`、`clouds`。
  - `data-scenic-copy`：段落文案容器，渲染器会自动生成对应的文字避让遮罩。
  - `.journey-accordion`：雾港手风琴列表，鼠标悬停子项可点亮港城对应区域。
- `main` 同级直属的 `[data-pixel-scene="home"]`：页脚收尾处的全景城市展示容器（需非 `display: none` 才会触发全景分支）。
- `#models > div`：首屏与第一幕之间的过渡锚点（可选）。

主要导出（`window.PixelCity` 或 `src/index.js`）：

| 导出 | 说明 |
| --- | --- |
| `startPixelCity(canvas)` | 挂载完整像素城市背景与滚动交互，返回 `dispose()` 清理函数 |
| `PrismHover` | 棱镜悬停染色与冲击波状态管理类 |
| `createScrollCityRenderer(gl)` | 创建首屏城市渲染器 |
| `createLandscapeRenderer(gl, ...)` | 创建滚动景观渲染器 |
| `createCinemaRenderer(gl, config)` | 创建通用体素渲染管线 |
| `cityModel` / `scrollCityModel` | 城市几何与滚动崩解模型配置（含 GLSL 片段与实例参数） |

## 交互与特性

- **鼠标划过楼群**：触发彩虹棱镜光谱染色，建筑表面随指针位置产生柔和的光谱流动。
- **点击背景**：在非按钮、非输入框区域按下鼠标会触发一次棱镜冲击波，从点击点向外扩散。
- **深色模式**：给 `<html>` 切换 `.dark` 类即可自动平滑过渡为夜间灯光城市与深色系景观。
- **无障碍与降级**：
  - 自动响应系统 `prefers-reduced-motion`（减少动画幅度）与 `forced-colors`（高对比模式）。
  - WebGL2 不可用或上下文丢失时自动降级隐藏画布，不影响页面正常内容展示。
  - 同一 canvas 重复调用 `startPixelCity` 会自动复用已有实例，调用返回的 `dispose()` 可完整释放着色器、缓冲区和事件监听。

## 重新打包

修改 `src/` 下的源码后，运行：

```bash
node build.mjs
# 或者
npm run build
```

`build.mjs` 优先使用本地安装的 `esbuild`；如果没有执行过 `npm install`，会自动回退到 `npx --yes esbuild`。打包结果默认不压缩，方便继续阅读和调试。

## 单独接入顶栏与模型展示区

如果你只想在自己的页面里使用顶栏或模型跑马灯（不接背景引擎也可以）：

1. 引入样式与打包脚本（通过 HTTP 访问页面，或直接双击本项目的 HTML 均可）：

```html
<link rel="stylesheet" href="./src/ui/SiteHeader.css" />
<link rel="stylesheet" href="./src/ui/ModelsShowcase.css" />
<script src="./dist/pixel-city-ui.js"></script>
```

2. 挂载组件：

```js
// 顶栏：插入到页面容器顶部（建议放在 <main> 之前，作为 sticky 吸顶元素）
const headerCtl = window.PixelCityUI.createSiteHeader();
document.body.prepend(headerCtl.element);

// 模型展示区：传入一个已存在的 <section id="models"> 容器
const section = document.createElement("section");
section.id = "models";
document.querySelector("main").appendChild(section);
const modelsCtl = window.PixelCityUI.createModelsShowcase({ mount: section });

// 卸载时完整清理：
// headerCtl.destroy();
// modelsCtl.destroy();
```

组件内所有链接均为页面内锚点（`#heroRoot`、`#models`、`#faqs` 等），如果你的页面没有对应 id，可直接在 `src/ui/SiteHeader.js` 顶部的 `MENU_GROUPS` 配置里修改文案与 `href`。
