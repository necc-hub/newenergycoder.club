# New Energy Coder Club 官网

[![React](https://img.shields.io/badge/React-19.3.1-61dafb.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7.2-3178c6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3.8-646cff.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-38bdf8.svg)](https://tailwindcss.com/)
[![Deploy](https://img.shields.io/badge/Deploy-Vercel-000000.svg)](https://vercel.com/)

新能源编程俱乐部官网项目，面向新能源、嵌入式、机器人和开源协作场景，提供俱乐部展示、活动发布、项目介绍、学习资源、技术文档和成员加入入口。

- 线上地址: [https://newenergycoder.club](https://newenergycoder.club)
- 主仓库: [https://github.com/necc-hub/newenergycoder.club](https://github.com/necc-hub/newenergycoder.club)
- Gitee 镜像: [https://gitee.com/darrenpig/newenergycoder.club](https://gitee.com/darrenpig/newenergycoder.club)
- AtomGit 镜像: [https://atomgit.com/cnec/newenergycoder.club](https://atomgit.com/cnec/newenergycoder.club)
- 历史归档仓库（不接收官网镜像）: [https://gitee.com/darrenpig/new_energy_coder_club](https://gitee.com/darrenpig/new_energy_coder_club)
- English README: [README_EN.md](./README_EN.md)

## 项目概览

本项目是一个基于 Vite 的 React 单页应用，部署在 Vercel。除了官网展示能力外，仓库还包含 Markdown 文档渲染、SEO 静态页生成、活动图库缩略图生成、成员数据同步和站点收录推送等配套脚本。

当前站点包含的核心能力：

- 官网首页、团队、成员主页、招募名单、项目、活动、图库、创新展示、赞助商、校友、时间线、工程记录
- 嵌入式与电子学习路径、电子基础测验、学习更新页
- Markdown 文档浏览、技术文档布局与目录导航
- 中英文切换、暗黑模式与响应式布局
- 基于 Feishu/Lark Base 的加入表单提交接口（`/api/join`）
- Mock 鉴权下的 `/dashboard`、`/admin` 管理页面
- SEO 资源（`robots.txt`、`sitemap*.xml`、`llms.txt`、`llms-full.txt`）及构建后静态页生成
- 搜索引擎收录推送（IndexNow）、项目链接检查等运营脚本

## 技术栈

- 前端框架: React 19
- 开发语言: TypeScript
- 构建工具: Vite 8
- 样式方案: Tailwind CSS 4 + Radix UI + shadcn/ui
- 动效: GSAP + Framer Motion
- 路由: React Router
- 状态管理: Zustand
- 文档渲染: react-markdown + remark-gfm
- 国际化: i18next + react-i18next
- 监控分析: Sentry + Vercel Analytics + Vercel Speed Insights
- 测试: node:test + Vitest + Playwright
- 部署平台: Vercel

## 快速开始

### 环境要求

- Node.js `22.x`
- pnpm `9+`（CI 使用 pnpm 10）

### 安装依赖

```bash
git clone https://github.com/necc-hub/newenergycoder.club.git
cd newenergycoder.club
pnpm install
```

### 启动开发环境

```bash
pnpm dev
```

默认开发地址为 [http://localhost:5173](http://localhost:5173)。

### 常用命令

```bash
pnpm dev
pnpm build
pnpm preview
pnpm lint
pnpm test
pnpm test:e2e
pnpm generate:avatar-thumbnails
pnpm generate:gallery-thumbnails
pnpm fetch:gitee-team-stats
pnpm check:project-links
pnpm indexnow:push
pnpm indexnow:push:all
pnpm indexnow:dry
```

命令说明：

- `pnpm dev`: 启动本地开发服务器
- `pnpm build`: 执行 TypeScript 构建、Vite 打包，并运行 `scripts/generate-static-pages.mjs` 生成静态页
- `pnpm preview`: 本地预览生产构建结果
- `pnpm lint`: 运行 ESLint
- `pnpm test`: 运行 `build/*.test.mjs`（`node:test`）与 `src/**/*.test.ts`（Vitest）单元测试
- `pnpm test:e2e`: 运行 Playwright 冒烟测试（自动构建并启动 preview，覆盖核心路由、Markdown、亮暗主题；首次运行需 `pnpm exec playwright install chromium`）
- `pnpm generate:avatar-thumbnails`: 生成成员头像缩略图（依赖 `curl`）
- `pnpm generate:gallery-thumbnails`: 生成活动图库缩略图
- `pnpm fetch:gitee-team-stats`: 拉取 Gitee 团队统计数据
- `pnpm check:project-links`: 检查项目链接有效性
- `pnpm indexnow:*`: 向搜索引擎推送站点 URL

未挂到 npm scripts 的维护脚本：

- `node scripts/verify-structure-alignment.mjs`: 校验架构文档、路由与鉴权实现是否一致
- `node scripts/sync-feishu-members.mjs`、`python scripts/sync_feishu_team.py`: 同步飞书成员数据到 `src/lib/i18n/constants/team.ts`
- `python scripts/upload-to-r2.py`: 上传人像/图片资源到 Cloudflare R2 CDN
- `scripts/diagnostics/`: 历史诊断脚本（图片 URL 检测、Vercel 渲染检测），按需手动运行

## 环境变量

复制模板后再填写真实值：

```bash
cp .env.example .env.local
```

常用变量如下：

| 变量名 | 说明 | 必填 |
| --- | --- | --- |
| `VITE_SENTRY_DSN` | Sentry DSN | 否 |
| `VITE_APP_VERSION` | 站点版本号 | 否 |
| `VITE_APP_NAME` | 站点名称 | 否 |
| `VITE_APP_DESCRIPTION` | 站点描述 | 否 |
| `VITE_API_BASE_URL` | 前端调用 API 的基础地址 | 否 |
| `VITE_ASSISTANT_PROVIDER` | AI 助手提供方，支持 `mintlify` 或 `dify` | 否 |
| `VITE_DIFY_EMBED_TOKEN` | Dify 嵌入 token | `provider=dify` 时必填 |
| `VITE_DIFY_BASE_URL` | Dify 服务地址 | 否 |
| `FEISHU_APP_ID` | 飞书应用 App ID | 启用加入表单后端写入时必填 |
| `FEISHU_APP_SECRET` | 飞书应用 App Secret | 启用加入表单后端写入时必填 |
| `FEISHU_JOIN_BASE_APP_TOKEN` | 飞书多维表格 App Token | 启用加入表单后端写入时必填 |
| `FEISHU_JOIN_TABLE_ID` | 飞书多维表格 Table ID | 启用加入表单后端写入时必填 |
| `FEISHU_JOIN_FIELD_*` | 表单字段映射 | 启用加入表单后端写入时必填 |
| `R2_ENDPOINT` | Cloudflare R2 端点 | 上传脚本使用时必填 |
| `R2_ACCESS_KEY_ID` | Cloudflare R2 Access Key | 上传脚本使用时必填 |
| `R2_SECRET_ACCESS_KEY` | Cloudflare R2 Secret Key | 上传脚本使用时必填 |
| `R2_BUCKET` | R2 存储桶名（默认 `docs`） | 否 |

说明：

- 前端环境变量使用 `VITE_*` 前缀。
- 涉及密钥的变量只应保存在本地或部署平台，不要提交到 Git。
- `api/join.ts` 会使用 `FEISHU_*` 变量将报名信息写入飞书多维表格。
- `scripts/upload-to-r2.py` 使用 `R2_*` 变量上传图片资源到 CDN（`cdn.newenergycoder.club`）。

## 项目结构

```text
newenergycoder.club/
├─ api/                   # Vercel Serverless Functions（join.ts 报名接口）
├─ build/                 # Vite 分包配置（manualChunks）及 node:test 单元测试
├─ docs/                  # 项目文档（SEO/路线图/规划方案/更新记录/归档）
│  ├─ archive/            # 历史分析文档
│  ├─ superpowers/        # 设计与实施计划
│  └─ updates/            # 内容更新记录
├─ public/                # 静态资源与公开文档
│  ├─ docs/               # Markdown 文档内容（按品牌/活动/学习/资源/技术/教程分类）
│  ├─ images/             # 站点图片与图库
│  └─ fonts/              # 字体文件
├─ scripts/               # 构建、同步、推送类脚本
│  └─ diagnostics/        # 手动诊断脚本
├─ src/
│  ├─ assets/             # 源码引用的图标、Logo 与图片资源
│  ├─ components/         # 业务组件与通用 UI（auth/events/forms/home/layout/markdown/team/ui 等）
│  ├─ config/             # 站点与功能配置
│  ├─ contexts/           # Context 状态
│  ├─ data/               # 站点数据（项目、活动、学习路线、更新等）
│  ├─ hooks/              # 自定义 Hooks
│  ├─ image/              # 成员/赞助商/团队照片目录（按角色分类）
│  ├─ lib/                # 基础工具、常量、i18n 与团队数据
│  ├─ pages/              # 页面级组件
│  ├─ services/           # 文档、缓存、链接处理服务
│  ├─ store/              # Zustand store
│  ├─ styles/             # 独立样式文件
│  ├─ types/              # 类型定义
│  └─ utils/              # 通用工具函数
├─ tests/e2e/             # Playwright 冒烟测试
├─ .github/workflows/     # CI（build/test/e2e）与镜像同步工作流
├─ vercel.json            # Vercel 构建、重定向、路由与响应头配置
├─ .env.example           # 环境变量模板
├─ vite.config.ts         # Vite 构建与开发代理配置
├─ vitest.config.ts       # Vitest 配置
├─ playwright.config.ts   # Playwright 配置
├─ tailwind.config.js     # Tailwind 配置
├─ eslint.config.js       # ESLint 配置
└─ pnpm-lock.yaml         # pnpm 锁文件
```

## 页面路由

主要路由集中在 `src/App.tsx`：

- `/` 首页、`/projects` 项目、`/events` 活动、`/resources` 资源、`/contact` 联系
- `/team` 团队、`/team/member/:memberId` 成员主页、`/team/roster` 招募名单
- `/gallery` 图库、`/innovation` 创新展示、`/sponsors` 赞助商、`/alumni` 校友、`/timeline` 时间线、`/engineering` 工程记录
- `/learning/*` 学习路径与电子基础测验、`/updates/electronics-learning` 学习更新
- `/docs/technical/*`、`/docs/:category/*` 文档页面、`/markdown/*` Markdown 查看器
- `/join`、`/join/form` 加入入口、`/dashboard`、`/admin` 管理页面（当前为 Mock 鉴权）

## 部署说明

项目默认部署到 Vercel，关键配置位于 `vercel.json`：

- 安装命令: `pnpm install --frozen-lockfile`
- 构建命令: `pnpm build`
- 输出目录: `dist`
- 重定向: `/getting-started*`、`/docs/getting-started*` 永久重定向到 `https://docs.newenergycoder.club/start-here`
- 路由策略: 通过 rewrite 将 SPA 路由回退到 `index.html`
- 缓存与安全头: `assets` 长缓存，并设置 `X-Content-Type-Options`、`X-Frame-Options` 等响应头

如果需要本地验证生产构建：

```bash
pnpm build
pnpm preview
```

CI（`.github/workflows/ci.yml`）在 push 到 `main` 和 PR 时执行 `pnpm build`、`pnpm test` 与 Playwright 冒烟测试。

## 开发说明

- 文档内容主要维护在 `public/docs/`，更新记录见 `docs/updates/`
- 加入表单后端逻辑位于 `api/join.ts`
- 团队成员数据位于 `src/lib/i18n/constants/team.ts`，头像资源在 `src/image/`
- 技术文档、学习路径与资源页面均依赖 Markdown 内容和前端渲染组件
- 构建流程会额外执行 `scripts/generate-static-pages.mjs` 生成 SEO 相关静态页
- 修改文档或成员数据后，可运行 `node scripts/verify-structure-alignment.mjs` 与 `pnpm check:project-links` 做一致性与链接检查

## 贡献建议

- 优先使用 `pnpm`
- 提交前至少执行 `pnpm lint` 与 `pnpm test`
- 修改文档时同步检查站内链接和导航结构
- 涉及环境变量或第三方服务接入时，同时更新 `.env.example` 和相关文档

## License

本仓库 **NEC 原创源代码**采用 [MIT License](./LICENSE)，完整版权与许可文本见根目录 `LICENSE`。

以下资产与依赖保留各自许可，不随源码自动转为 MIT（详见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)）：

- 队标/商标、成员头像与肖像（`src/image/`）、赞助商 Logo 与厂商产品图等图片资产归各自权利人；
- 内置 Inter 与 JetBrains Mono 字体按 SIL Open Font License 1.1 授权（见 `public/fonts/OFL.txt` 与 `public/fonts/JetBrainsMono-OFL.txt`）；
- `gsap` / `@gsap/react` 按其 Standard 'no charge' license 授权；
- 通过 `robopedia.lock.json` 外置拉取的 RoboWiki 上游代码与整理数据按 AGPL-3.0 处理，不打包进官网仓库或构建产物。
