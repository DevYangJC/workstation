# Workstation · 个人工作台合集

**把 15 个可独立运行的个人工作台与 AI 工具收纳在一个仓库里**：既有双击即用的单文件 HTML 工作台，也有基于 FastAPI 的 AI 智能投标系统、React + Node.js 的求职系统，以及 Three.js 的 3D 圣诞礼物树。

> 每个子项目都可以单独使用，互不依赖。各项目的许可协议、版权声明与开发者署名均保留在对应目录内，使用前请先阅读。

---

## 项目一览

| 目录 | 项目 | 一句话说明 | 运行方式 |
| --- | --- | --- | --- |
| [`workstation-teacher/`](workstation-teacher/) | 教师班主任工作台 | 班主任兼任课老师的教学与班级管理，含「班级大屏」（v6.0.0） | 双击 `index.html` |
| [`workstation-subject-teacher/`](workstation-subject-teacher/) | 任课教师工作台 | 课表调课、教学进度、作业登记、单科成绩与平行班分析、调座位 | 双击 `index.html` |
| [`workstation-parents/`](workstation-parents/) | 学生家长工作台 | 五育成长记录、习惯打卡、成长档案与 AI 家庭教育助手（v1.0） | 双击 `index.html` |
| [`workstation-student/`](workstation-student/) | 大学生工作台 | 课表、学科资料、成绩 GPA、证书、升学就业规划与生活记录（v1.1） | 双击 `index.html` |
| [`workstation-salesman/`](workstation-salesman/) | 市场销售工作台 | 线索商机、跟进日历、报价单、复购回访、活动 ROI 与 AI 销售助理（v1.0.0） | 双击 `index.html` |
| [`workstation-media/`](workstation-media/) | 自媒体人工作台 | 热点、对标、选题、写稿、拍摄、排期与复盘（第 4 期 · v1.0） | 打开 `自媒体人工作台.html` |
| [`workstation-BOSS/`](workstation-BOSS/) | BOSS 工作台 | 给公司老板和个体工商户用的经营工作台（第 8 期 · v2.0.0） | 双击 `index.html` |
| [`workstation-HR/`](workstation-HR/) | HR 工作台 | 招聘、笔试、面试、评分、员工档案、离职与证明（v1.1.0） | 双击 `index.html` |
| [`workstation-legal/`](workstation-legal/) | 法务维权工作台 | 作品登记、侵权线索、案件推进与证据管理（v1.1.0） | 双击 `index.html` |
| [`workstation-OPC/`](workstation-OPC/) | 开发者工作台 | 面向独立开发者 / 一人公司的项目、收支、任务、证书与 AI 助手（第 2 期 · v1.0.0） | 双击 `index.html` |
| [`workstation-MFG/`](workstation-MFG/) | 制造工作台 | 卡贝尼（施湾工厂）精密陶瓷车间的全厂业务域原型（11 个部门） | 双击 `index.html` |
| [`agent-display/`](agent-display/) | Agent 战术大屏 | AI 智能体调度可视化大屏，10 款主题（v10.0） | 双击 `index.html` |
| [`AItoubiao/`](AItoubiao/) | AI 智能投标系统 | 找标 → 读标 → 写标 → 防废标 → 管投标 → 复盘（v1.1.1） | Python / Docker |
| [`JOB-HUNTING/`](JOB-HUNTING/) | 求职系统 JobPilot | 岗位收集、条件筛选、求职文件、投递跟进与面试准备（v0.2.0） | Node.js + Vite |
| [`Chrismas-gift-tree/`](Chrismas-gift-tree/) | 圣诞礼物树 | 3D 圣诞树，鼠标或手势拆礼物，支持盲盒抽奖 | 打开 `圣诞礼物树.html` |

---

## 核心功能

- **单文件 HTML 工作台**：`workstation-*` 系列均为原生 HTML + CSS + JavaScript 的单文件应用，零框架、零构建、零服务端，双击即可使用；业务数据保存在当前浏览器的 `localStorage` 中，可选接入 AI 接口（部分目录附带可选的 `ai-proxy.js` 解决浏览器跨域）。
- **教学与家校**：班主任 / 任课教师工作台覆盖课表、教学进度、备课与互动课件、作业、成绩分析、班级大屏；家长工作台记录德智体美劳五育成长、习惯打卡、成长档案；大学生工作台管理课表、GPA、证书与升学就业规划。
- **经营与职能**：BOSS 工作台做总部平面图、团队画像、AI 目标拆解、任务派发、市场雷达与经营数据；HR 工作台覆盖招聘到离职的人事全流程；销售工作台管理线索、商机、报价与复购；法务工作台整理作品授权与侵权案件；自媒体工作台管理 IP、对标、选题与排期；开发者工作台管理项目机房、收支、迭代任务与资料证书；制造工作台演示从接单到交付的 11 个部门单据流。
- **AI 智能投标系统（AItoubiao）**：FastAPI + SQLite + 原生 JS，内置政府采购网等公开公告采集、订阅匹配、招标文件解析、标书编写、合规体检、Word 导出、企业微信 / 钉钉 / 飞书推送与定时任务；支持 OpenAI 兼容接口、Anthropic 与本地 Ollama，不配置 AI 也可完成采集、匹配、体检与导出。
- **求职系统（JOB-HUNTING）**：Express + React 19 + Vite，采集人社、教育部就业平台、高校与企业官网的公开岗位信息，提供个人匹配、求职档案、简历 / 求职信 / 证据清单生成（DOCX / Markdown / HTML）、投递批次跟进，以及可选 AI 与邮箱功能。
- **Agent 战术大屏（agent-display）**：单文件实现 OPS、SPIDER、NEURAL、FACTORY、NEBULA、FORGE、WORKS、ION、PARK、HQ 共 10 款主题，使用 Canvas 2D 与原生 WebGL，部分主题按需加载 three.js 后处理；页面数据全部为内置模拟示例。
- **3D 圣诞礼物树（Chrismas-gift-tree）**：Three.js + MediaPipe 手部识别，把祝福、照片或奖品挂上 3D 圣诞树，支持鼠标与捏合手势交互、盲盒抽奖，并可导出单文件离线成品 `圣诞礼物树.html`。
- **制造工作台（workstation-MFG）**：全厂经营首页、10 张部门卡片、销售 → PMC → 采购 → 仓储 → 生产 → 质检 → 交付七节点流程、跨部门风险清单与可推进的单据抽屉，演示数据约 70 条中文单据。

---

## 技术栈

| 类别 | 技术 |
| --- | --- |
| 单文件工作台 / 战术大屏 | 原生 HTML5、CSS3、JavaScript；Canvas 2D、原生 WebGL；agent-display 的 NEURAL / FACTORY / NEBULA 主题按需从 CDN 加载 three.js 0.147 |
| AI 接口（各项目按需配置） | OpenAI 兼容 Chat Completions 接口、Anthropic Messages 接口、本地 Ollama（以各项目设置页为准） |
| AItoubiao | Python 3.10+、FastAPI、Uvicorn、SQLite、httpx、BeautifulSoup4、lxml、python-docx、pypdf、APScheduler、jieba；Docker Compose 部署；pytest 测试 |
| JOB-HUNTING | Node.js 22+、Express 5、React 19、Vite 6、cheerio、docx、imapflow、nodemailer、mailparser；`node --test` 测试 |
| Chrismas-gift-tree | Three.js 0.185、MediaPipe Tasks Vision（本地 wasm 与手部模型）、esbuild 打包脚本 |
| 浏览器要求 | 桌面版 Chrome / Edge（最新版）；多数单文件工作台建议 1280 宽度以上，大屏建议 1920×1080 |

---

## 快速开始

先获取仓库：

```bash
git clone https://github.com/DevYangJC/workstation.git
cd workstation
```

### 方式一：单文件 HTML 工作台（无需安装）

1. 用 Chrome 或 Edge 打开对应目录下的 `index.html`（自媒体人工作台为 `自媒体人工作台.html`，圣诞礼物树离线成品为 `圣诞礼物树.html`）。
2. 首次打开按引导选择「先看看示例数据」或「开始录入我的数据」。
3. AI 功能为可选：在各项目的「设置」中填写 API 地址、Key 与模型名；只有浏览器提示跨域时，才需要运行该目录下可选的 `ai-proxy.js`。
4. 业务数据默认保存在当前浏览器本地，请在「设置 → 数据与备份」中定期导出备份。

`workstation-HR/` 另带可选的 `notify-server.js`（短信 / 邮件通知服务），`AItoubiao/` 的详细步骤见其 [README](AItoubiao/README.md)。

### 方式二：AItoubiao · AI 智能投标系统（Python 3.10+）

```bash
cd AItoubiao
./start.sh                 # macOS / Linux：首次自动创建 .venv 并安装依赖，访问 http://localhost:8600
```

- Windows：双击 `AItoubiao/Windows双击启动.bat`（需先安装 Python 3.10+）。
- 手动运行：`pip install -r requirements.txt`，然后 `python -m app.main`。
- 服务器部署（多人使用）：

  ```bash
  cp .env.example .env
  docker compose up -d --build   # 访问 http://服务器IP:8600
  ```

- 首次登录账号 `admin`，初始密码保存在 `AItoubiao/data/` 下，或由 `.env` 中的 `BID_ADMIN_PASSWORD` 指定；AI 模型、采集与推送配置见 [AItoubiao/README.md](AItoubiao/README.md)。
- 运行测试：`pip install -r requirements.txt pytest` 后执行 `python -m pytest -q`。

### 方式三：JOB-HUNTING · 求职系统（Node.js 22+）

```bash
cd JOB-HUNTING
npm install
npm run build
npm start                  # 打开 http://127.0.0.1:4318
```

- macOS 也可双击 `JOB-HUNTING/启动求职系统.command`，首次运行会自动安装依赖并构建。
- 开发调试：`npm run dev`（前端 http://localhost:5173，API 端口 4318）；`npm test` 运行测试。
- `.env.example` 为邮箱与 AI 的兜底配置模板；AI 推荐直接在页面「设置」中填写，立即生效。

### 方式四：Chrismas-gift-tree · 圣诞礼物树

- 直接打开离线成品 `Chrismas-gift-tree/圣诞礼物树.html`。
- 运行源码：在 `Chrismas-gift-tree/` 目录执行 `python3 -m http.server 8000 --bind 127.0.0.1`，浏览器访问 `http://localhost:8000/`（手势功能需要摄像头，且页面需运行在 `localhost` 或 HTTPS 下）。
- 重新构建离线成品：`cd build && npm install --no-save three@0.185.0 esbuild@0.25.10 && node build.mjs`。

### 方式五：agent-display · Agent 战术大屏

直接双击 `agent-display/index.html` 全屏展示；NEURAL、FACTORY、NEBULA 三款主题首次加载需联网访问 jsDelivr，其余主题使用原生 WebGL，无外部脚本依赖。完整说明见 [agent-display/README.md](agent-display/README.md)。

---

## 目录结构

```text
workstation/
├── agent-display/               # Agent 战术大屏 v10.0（单文件 HTML）
├── AItoubiao/                   # AI 智能投标系统（FastAPI + SQLite）
│   ├── app/                     # 后端：采集 crawler / 解析 / 匹配 / 写标 / 体检 / 导出 / 路由
│   ├── static/                  # 原生 JS 前端（无需构建）
│   ├── packaging/macos/         # Mac 应用打包脚本与说明
│   ├── docs/screenshots/        # 界面截图
│   ├── tests/                   # pytest 测试与公告页面样本
│   └── Dockerfile · docker-compose.yml · start.sh · Windows双击启动.bat
├── Chrismas-gift-tree/          # 3D 圣诞礼物树（Three.js + MediaPipe）
│   ├── js/                      # 交互、礼物、圣诞树、场景、特效、手势、音频
│   ├── lib/ · models/           # Three.js、MediaPipe 运行库与手部模型
│   ├── build/                   # esbuild 合并打包脚本
│   ├── index.html               # 源码入口
│   └── 圣诞礼物树.html            # 单文件离线成品
├── JOB-HUNTING/                 # 求职系统 JobPilot（Express + React + Vite）
│   ├── server/                  # API、来源适配、AI、文件、邮件、安全
│   ├── src/                     # React 页面与样式
│   ├── public/ · scripts/ · docs/ · tests/
│   └── package.json · pnpm-lock.yaml · .env.example
├── workstation-BOSS/            # BOSS 工作台（单文件 HTML + docs）
├── workstation-HR/              # HR 工作台（单文件 HTML + 可选 notify-server.js / ai-proxy.js）
├── workstation-legal/           # 法务维权工作台（单文件 HTML + docs）
├── workstation-media/           # 自媒体人工作台（自媒体人工作台.html + 文档）
├── workstation-MFG/             # 制造工作台原型（单文件 HTML + docs）
├── workstation-OPC/             # 开发者工作台（单文件 HTML + screenshots）
├── workstation-parents/         # 学生家长工作台（单文件 HTML + docs / screenshots）
├── workstation-salesman/        # 市场销售工作台（单文件 HTML + docs / screenshots）
├── workstation-student/         # 大学生工作台（单文件 HTML + docs / screenshots）
├── workstation-subject-teacher/ # 任课教师工作台（单文件 HTML + docs / screenshots）
├── workstation-teacher/         # 教师班主任工作台（单文件 HTML + screenshots / licenses）
└── .gitignore
```

每个子目录内都有自己的 `README.md`（多数包含完整使用说明、功能截图与常见问题）以及各自的 `LICENSE`。

---

## 界面截图

| 教师班主任工作台 | 任课教师工作台 |
| --- | --- |
| ![教师班主任工作台](workstation-teacher/screenshots/classroom.png) | ![任课教师工作台](workstation-subject-teacher/screenshots/01-classroom.png) |
| **学生家长工作台** | **大学生工作台** |
| ![学生家长工作台](workstation-parents/screenshots/02-home.png) | ![大学生工作台](workstation-student/screenshots/01-dorm.png) |
| **市场销售工作台** | **HR 工作台** |
| ![市场销售工作台](workstation-salesman/screenshots/1-room.jpg) | ![HR 工作台](workstation-HR/docs/screenshots/01-office.png) |
| **BOSS 工作台** | **开发者工作台** |
| ![BOSS 工作台](workstation-BOSS/docs/01-office.jpg) | ![开发者工作台](workstation-OPC/screenshots/studio.png) |
| **法务维权工作台** | **制造工作台** |
| ![法务维权工作台](workstation-legal/docs/hall.jpg) | ![制造工作台](workstation-MFG/docs/screenshot-factory-home.png) |
| **AI 智能投标系统** | **求职系统 JobPilot** |
| ![AI 智能投标系统](AItoubiao/docs/screenshots/dashboard.png) | ![求职系统](JOB-HUNTING/docs/screenshot-library-desktop.png) |

更多截图请见各子项目目录下的 `screenshots/` 或 `docs/`。

---

## 许可与版权

- 各子项目保留其原始 `LICENSE` 文件、版权声明与开发者署名，彼此独立、互不影响。
- 多数项目采用「个人免费使用 / 非商业使用，商业使用需另行授权」的源码公开许可，**不属于 OSI 定义的开源许可证**；商业使用前请先阅读对应目录下的 `LICENSE`。
- `AItoubiao/`、`Chrismas-gift-tree/`、`workstation-MFG/` 目录未附带 `LICENSE` 文件；`AItoubiao/` 的第三方借鉴与依赖说明见 [`AItoubiao/NOTICE.md`](AItoubiao/NOTICE.md)。
- 各项目 README 与界面中保留的原作者署名及授权联系方式，属于相应许可协议的一部分。
