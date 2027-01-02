# Pixel City 像素城市背景

本目录统一收纳像素城市背景项目的**正式源码**与**原始底稿备份**。

## 目录说明

| 子文件夹 | 用途 | 说明 |
| --- | --- | --- |
| **`pixel-city-background/`** | **正式项目（平时用这个）** | 完整语义化命名、原生 ES Modules、无任何 Edit0 标识，双击 `index.html` 即可运行 |
| **`original-backup/`** | **原始底稿（仅存档备用）** | 最初抓取下来的原始压缩打包代码，44 个原始文件保持未改动，只作对照备份，不要在里面开发 |

## 快速开始

直接用浏览器双击打开：

- 完整滚动演示：`pixel-city-background/index.html`
- 最小接入示例：`pixel-city-background/minimal.html`

## 开发与打包

进入正式项目目录修改 `src/` 下的源码后重新打包：

```bash
cd pixel-city-background
node build.mjs
```

详细接入文档见 `pixel-city-background/README.md`。

## 页面组成

正式项目 `pixel-city-background/index.html` 现在包含完整的顶栏导航（下拉菜单、滚动收缩胶囊、深浅色切换、移动端菜单）与 `#models` 双排模型跑马灯展示区，全部样式与脚本本地打包，双击 HTML 即可直接查看。
