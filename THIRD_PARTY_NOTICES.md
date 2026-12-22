# 第三方组件与资产许可说明（Third-Party & Asset Notices）

根目录 `LICENSE` 中的 MIT License 适用于本仓库由 NEC 贡献者原创的源代码（`src/`、`scripts/`、`api/`、`build/`、构建配置等）。

以下内容**不适用 MIT**，各自保留原权利人权利或遵循其自身的许可证。

## 1. 品牌、肖像、图片与内容资产

- **商标、队标、品牌标识**（如 NEC Logo、`brand-icons` 中的官方标识）：归 New Energy Coder Club 所有，未经许可不得将品牌标识用于暗示官方背书的其他项目。
- **成员头像与肖像**（`src/image/` 下的成员照片等）：肖像权归成员本人，版权归拍摄者或成员（依各自约定），不以 MIT 授权他人随意用于商业或代言场景。
- **赞助商 Logo、厂商产品图、活动照片及第三方图片**：版权归对应品牌、厂商或拍摄者所有，引用时请遵守原出处条款。
- **文档与文案中的外部资料**：以各自原始来源的许可与声明为准。

## 2. 随仓库分发的字体（SIL Open Font License 1.1）

- **`public/fonts/inter-latin-var.woff2`（Inter 字体）**
  - 版权：`Copyright (c) 2016 The Inter Project Authors (https://github.com/rsms/inter)`
  - 许可：SIL Open Font License Version 1.1，全文随附于同目录 `public/fonts/OFL.txt`（构建后一并出现在 `dist/fonts/OFL.txt`）。
  - Inter 字体本身按 OFL-1.1 授权，不改为 MIT；与 MIT 代码一同打包使用完全符合 OFL 条款。

- **`@fontsource/jetbrains-mono`（JetBrains Mono 字体）**
  - 版权：`Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono)`
  - 许可：SIL Open Font License Version 1.1，全文见同目录 `public/fonts/JetBrainsMono-OFL.txt` 与 `node_modules/@fontsource/jetbrains-mono/LICENSE`。

## 3. 非 MIT 或特殊许可的前端依赖

npm 依赖各自保留原许可证，MIT 许可声明只覆盖本仓库自研代码：

| 包 / 组件 | 许可证 | 说明 |
|---|---|---|
| `react`、`react-dom`、Radix UI、`src/components/ui/*`（shadcn/ui 风格组件）、`framer-motion`、`react-router-dom`、`zustand`、`sonner`、`react-markdown`、`@sentry/react`、`@vercel/analytics` 等 | MIT（shadcn/ui 版权 `Copyright (c) 2023 shadcn`） | MIT 互相兼容；分发源码副本时保留各包版权与许可声明（`node_modules/*/LICENSE`） |
| `lucide-react` | ISC | 宽松许可，与 MIT 兼容 |
| `sharp`、`class-variance-authority`、`react-helmet-async`、`@vercel/node`、`@vercel/speed-insights`、`typescript` 等 | Apache-2.0 | 与 MIT 代码组合使用兼容；再分发二进制时遵守 Apache-2.0 声明要求 |
| `terser`（仅构建工具） | BSD-2-Clause | 与 MIT 兼容 |
| `gsap`、`@gsap/react` | **GSAP Standard 'no charge' license**（`https://gsap.com/standard-license`） | 不是 MIT/OSI 开源许可。允许正常商用网站使用与打包产物分发，但限制单独转售源码或制作竞品动画工具；本仓库通过 npm 正常依赖使用，不将 GSAP 代码声明为 MIT |
| `@fontsource/jetbrains-mono` | OFL-1.1 | 见上文第 2 节 |

## 4. 第三方风格组件的来源说明

- `src/components/reactbits/Particles.tsx`：本仓库自行编写的 HTML5 Canvas 2D 粒子实现，仅借鉴粒子连线视觉风格，**未复制 ReactBits 官方源码**（官方组件为 WebGL/OGL 实现）。
  - 提醒后续贡献者：ReactBits 官方仓库当前许可证已变更为 **MIT + Commons Clause**（含转售限制），不要直接把其现行网站代码复制进本 MIT 仓库。
- `src/components/originkit/TextMorph.tsx`：本仓库自行编写的 GSAP 文字过渡实现，未复制 OriginKit 组件源码。

## 5. 外部 RoboWiki 数据与代码的许可边界

- `robopedia.lock.json`、`scripts/robopedia/*`、`src/lib/robopedia/*` 为本仓库原创代码与哈希锁定配置，随本仓库按 MIT 发布。
- 外部仓库 `RoboWiki/RoboWiki` 与 `RoboWiki/RoboWiki.github.io` 按 **AGPL-3.0** 授权（其 `pyproject.toml` 存在 `GPL-3.0-only` 元数据冲突，本仓库按更严格的 AGPL-3.0 处理）。其源码通过 `pnpm robopedia:sync` 克隆到官网仓库之外，不入库、不打包进 `dist`。
- 上游数据整理集合适用 AGPL-3.0，产品图版权另归原厂/原商城；本地快照与 SQLite（`.robopedia/`）不入 git。详细分析见 `docs/robopedia-agpl-analysis.md`。
