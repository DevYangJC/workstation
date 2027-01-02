/**
 * 打包脚本：将原生 ES Modules 打包为可直接双击 HTML 运行的单文件 IIFE：
 *   dist/pixel-city.js     -> 背景引擎 window.PixelCity
 *   dist/pixel-city-ui.js  -> 顶栏与模型展示 UI 组件 window.PixelCityUI
 *
 * 使用方式（任选其一）：
 *   1. 零安装直接运行：node build.mjs
 *      （若本地未安装 esbuild，会自动调用 npx --yes esbuild，首次需联网下载）
 *   2. 本地安装依赖后运行：npm install && npm run build
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(rootDir, "dist");
fs.mkdirSync(outDir, { recursive: true });

const targets = [
  {
    entry: path.join(rootDir, "src", "index.js"),
    outfile: path.join(outDir, "pixel-city.js"),
    globalName: "PixelCity",
    banner: `/*! PixelCityBackground */`,
  },
  {
    entry: path.join(rootDir, "src", "ui-entry.js"),
    outfile: path.join(outDir, "pixel-city-ui.js"),
    globalName: "PixelCityUI",
    banner: `/*! PixelCityUI */`,
  },
];

const require = createRequire(import.meta.url);
let esbuild = null;
try {
  esbuild = require("esbuild");
} catch {
  esbuild = null;
}

for (const t of targets) {
  if (!fs.existsSync(t.entry)) {
    if (t.globalName === "PixelCityUI") {
      console.log("Skip UI build: src/ui-entry.js not found yet.");
      continue;
    }
    throw new Error("Missing entry: " + t.entry);
  }
  if (esbuild) {
    esbuild.buildSync({
      entryPoints: [t.entry],
      bundle: true,
      format: "iife",
      globalName: t.globalName,
      outfile: t.outfile,
      target: ["es2020"],
      minify: false,
      banner: { js: t.banner },
    });
  } else {
    console.log("Local esbuild not found, falling back to: npx --yes esbuild");
    const cmd = process.platform === "win32" ? "npx.cmd" : "npx";
    execFileSync(
      cmd,
      [
        "--yes",
        "esbuild",
        t.entry,
        "--bundle",
        "--format=iife",
        `--global-name=${t.globalName}`,
        "--target=es2020",
        `--outfile=${t.outfile}`,
      ],
      { stdio: "inherit", shell: process.platform === "win32" }
    );
  }

  const bundleHeader = fs.readFileSync(t.outfile, "utf8");
  if (!bundleHeader.startsWith("/*!")) {
    fs.writeFileSync(t.outfile, t.banner + "\n" + bundleHeader, "utf8");
  }
  console.log(`Built dist/${path.basename(t.outfile)}:`, fs.statSync(t.outfile).size, "bytes");
}
