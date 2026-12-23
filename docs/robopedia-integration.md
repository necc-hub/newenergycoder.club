# RoboWiki 拉取与 NEC 内部选型 / 测试 / 参数建模接入说明

## 1. 上游结构与“数据库”事实

RoboWiki 由两个仓库组成，**没有 SQL 数据库，也没有后端 API**：

| 仓库 | 职责 | 官网锁定值（`robopedia.lock.json`） |
|---|---|---|
| `RoboWiki/RoboWiki` | 数据事实源（JSON）、JSON Schema、`semantics.json` 参数口径、`pipeline` 数据闸门、pytest 测试、`data-v*` Release | tag `data-v2026.12.8`（commit `536a974d…`） |
| `RoboWiki/RoboWiki.github.io` | Astro 静态站、原型选型台（`apps/web/src/lib/selector.ts`）、MJCF 导出原型（`mjcf.ts`） | commit `00339e82…` |

上游发布物为 `robowiki-data-<version>.tar.gz`（约 76 MB，含产品图、`data/`、`schema/`）与 `MANIFEST.json`。官网仓库**不复制**上游代码和数据副本，只保存锁定文件与拉取脚本。

## 2. 一键拉取（代码 + 数据快照 + SQLite）

前置要求：Node 22+、Git、Python 3.11+（构建 SQLite 仅用 Python 标准库 `sqlite3`）。

```bash
# 拉取两个代码仓（固定到 lock 中的 commit）+ 下载 Release（SHA-256 校验）+ 构建 SQLite
pnpm robopedia:sync

# 仅更新代码仓 / 仅拉取数据
pnpm robopedia:sync:code
pnpm robopedia:sync:data
```

- 代码仓默认克隆到**官网仓库同级目录**：`../RoboWiki` 与 `../RoboWiki.github.io`。
  - 本机已就位：`D:\Project_env\RoboWiki`、`D:\Project_env\RoboWiki.github.io`。
  - 可用 `--workspace <dir>` 或环境变量 `ROBOWIKI_WORKSPACE_DIR` 改位置。
  - 若外部仓存在未提交改动且 HEAD 与锁定 commit 不一致，脚本**拒绝强切**，保护本地工作。
- 数据与派生产物写入 `.robopedia/`（已加入 `.gitignore`）：

```text
.robopedia/
├── cache/                 # 原始 Release 压缩包与 MANIFEST.json（按 SHA-256 复用）
├── snapshot/              # 解压后的 data/、schema/、assets/
├── robopedia.sqlite       # NEC 本地只读索引数据库
├── paths.json             # dataDir / schemaDir / dbPath 等绝对路径
└── sync-manifest.json     # 代码仓路径、commit 与同步时间
```

下载后先验证压缩包与 MANIFEST 的 SHA-256，再核对 MANIFEST 条目计数与 lock 一致，最后原子替换 `snapshot/`，避免失败时污染旧数据。

## 3. SQLite 数据库结构与用法

数据库位置：`.robopedia/robopedia.sqlite`。也可以用任意 SQLite 客户端直接查询。

| 表 / 视图 | 内容 |
|---|---|
| `parts` / `part_specs` | 427 条目录条目（含 75 台设备）；`part_specs` 把数值/文本参数摊平并建索引，支持快速区间查询 |
| `actuator_selection`（视图） | 90 个关节执行器的常用字段直出（额定/峰值扭矩、`tau_basis`、转速、电压、质量、减速比、价格、来源等级） |
| `robots` | 42 台整机参数与来源 |
| `boms` / `bom_lines` | 25 份开源整机 BOM、1563 行明细，关联 `catalog_part_id` |
| `materials` | 41 条材料与工艺数据 |
| `offers` / `suppliers` | 35 条优惠信息、234 家渠道记录（含红黑榜信号） |
| `software` / `protocols` | 22 个软件条目、5 组总线/驱动协议口径（含电流满量程与减速比换算） |
| `meta` | 数据版本、SHA-256、`semantics_version`、各表计数与构建时间 |

示例 SQL：

```sql
-- 48V、A 级来源、额定扭矩 ≥10 N·m 的执行器
SELECT id, model, tau_rated_Nm, tau_peak_Nm, price_cny
FROM actuator_selection
WHERE source_tier = 'A' AND voltage_V = 48 AND tau_rated_Nm >= 10
ORDER BY tau_rated_Nm;

-- 某执行器的全部优惠活动
SELECT title, price_cny, expires_on FROM offers WHERE part_id = '达妙-dm-dm-j6248p-2ec';
```

## 4. NEC 选型标准与参数建模（`src/lib/robopedia/`）

官网仓库中的 `src/lib/robopedia/` 是 NEC 独立编写的纯函数模块，不直接 import 上游 AGPL 代码：

### 选型标准（`standards.ts`）

| 规则 | 口径 |
|---|---|
| 来源准入 | `source_tier = C` 或未知来源一律 `reject`，不进推荐；`minSourceTier: 'A'` 可进一步只留 A 级 |
| 缺失值 | `null` 是“未公布”，**不当 0**；缺关键指标时判 `unknown` → 整体 `conditional`（不进严格推荐 `recommended`） |
| 连续/峰值扭矩 | 连续需求只查 `tau_rated_Nm`，绝不用峰值替代；峰值需求额外要求 `tau_basis = 'peak'` |
| 额定/空载转速 | 额定工况只查 `speed_rated_rpm`，不用 `speed_noload_rpm` 替代 |
| 电压档位 | 以额定 `voltage_V` 定 12/24/48 档，`voltage_range_V` 只用于排除不兼容档位 |
| 总线 | CANFD 向下兼容 CAN 需求；反向或异构总线不匹配 |
| 质量与预算 | 质量不按扭矩反推；`qty` 计入总价预算；无报价记 `unpricedLineCount` 而非免费 |

`selectActuators` 输出分三档：`recommended`（全部硬性检查 pass）、`conditional`（缺数据需人工复核）、`rejected`，每条候选带 `checks`（逐项原因）与 `trace`（来源链接、核对日期）。

### 模块化参数建模（`modeling.ts`）

- 支持任意树状关节/连杆模块（`parent` 指定父节点，默认串联前一个模块），参数含轴向、安装位置、行程区间、连杆长度/半径/质量、`kp`、绑定执行器与力矩需求。
- 自动计算：BOM 合并与价格汇总（保留 null）、已知总质量与质量完整性标记、力矩校核问题清单、`I≈τ/kt` 估算电流（明确标注为估算）。
- 反射惯量：优先用 `armature_kgm2`；否则在 `inertia_basis='rotor'` 且 `gear` 已知时按 `N²·J` 折算；**缺失时不写 `armature` 属性并在 `assumptions` 中声明，不伪造 0**。
- MJCF 导出（`buildMjcf`）：
  - 修正上游原型把连续关节写成 `<joint type="continuous">` 的问题——MuJoCo 合法类型只有 `free/ball/slide/hinge`，连续关节输出无 `range` 的 `type="hinge"`。
  - 只有 `tau_basis='peak'` 时峰值力矩才写入 `<position forcerange="...">`；字符串全部 XML 转义。

## 5. 本地淘宝机器人供应商管理与自有设备参数（仅开发态）

在 `/robopedia` 工作台（`src/pages/RobopediaLabPage.tsx`）顶部切换四个页签：**供应商看板与管理**（默认）、**NEC 自有设备与参数**、**带图采购明细**、**选型标准与 MJCF 建模**。

### 数据来源与隐私边界

- 原始订单来自本机已登录 Playwright 会话抓取的 `mtop.taobao.order.queryboughtlistv2` 分页响应，保存在 `.robopedia/taobao-raw/`（`.robopedia/` 整体已 gitignore）。
- 清洗规则：剔除「交易关闭 / 已取消」订单与 `refundStatus=退款成功` 的商品行；剔除食品、服饰、图书教程、美妆、纯生活服务、运费补差链接等非机器人品类；按商品域分为 **硬件电子 / 机械结构 / 嵌入式与主控 / 视觉与雷达 / 工具与仪器** 五组。
- 图片：商品缩略图通过 `curl -4` 下载到 `.robopedia/taobao-images/`（约 99% 本地命中，少数过期图回退远程 alicdn 且 `no-referrer`）；NEC 自有板卡图复制到 `.robopedia/nec-assets/`。**不使用上游 RoboWiki 产品图**；RoboWiki 仅提供参数、`price_cny` 参考价与红黑榜信号（`redBlack` 匿名评价，明确标注仅供参考）。
- 所有 `/__robopedia/taobao-suppliers`、`/__robopedia/tb-img/*`、`/__robopedia/nec-asset/*` 接口均为 `vite.config.ts` 中 `apply: "serve"` 的开发态专用中间件，生产 `vite build` 不包含这些接口，也不会把订单数据打进 `dist/`。供应商标签、评分、备注、手动阶段保存在浏览器 `localStorage`（key `nec-robopedia-supplier-meta-v1`）。

### 重建数据与指标口径

```bash
# 拉取最新淘宝分页（需 %LOCALAPPDATA%/taobao-automation/storage_state.json 登录态有效）
python .robopedia/tools/fetch_taobao_orders.py --stop-before 2025-06-01

# 分类、去重、匹配 RoboWiki 参数、下载缺失图片、汇总自有资产
pnpm robopedia:taobao
# 或：python scripts/robopedia/build_taobao_dataset.py --skip-images（复用已缓存图片）
```

- **购买次数**：含该店机器人商品的有效店铺订单去重数（一笔多行只算 1 次购买）。
- **复购次数**：`max(0, 购买次数 - 1)`；**同款复购款数**：跨订单出现 ≥2 次的商品款数；**同款追加购买**：各商品 `max(0, 出现订单数-1)` 之和。
- **金额双口径**：卡片与汇总默认展示「商品货值 = 单价 × 数量」（只算机器人商品行）；详情抽屉另列「整单实付」（按 `orderPayment.actualFee` 每单只加一次，含运费与混购商品）。
- **默认看板阶段**：黑榜 → `风险关注`；购买 ≥4 单或（复购且货值 ≥¥2,000）→ `核心优选`；购买 ≥2 单 → `稳定复购`；其余 → `备选观察`。均支持手动覆盖、拖拽替代（下拉移动）与一键导出 CSV（`src/lib/robopedia/suppliers.ts`）。

### NEC 自有资产交叉核对

种子配置在 `scripts/robopedia/nec_assets_seed.json`（仅公开/设备级参数与本地文件出处，不含合同个人电话、身份证号）：

- DM-MC-Board02（`参数.png` 原图 + 实物图 + 达妙参数），关联淘宝 DM-MC02 订单实付均价。
- C610 / C620 电调（发票品名记录作为 `nonOrderEvidence` 展示，不计入淘宝订单复购）。
- M3508 P19 电机、RMD-5015 资料包、3508/2006+N630 组合方案、CURC ROBOCON 底盘平台、五轴流体工作站（Pi5/Modbus）、WS63 星闪手柄、MechDog（K230）。
- 留形科技 **Odin1** 教育合作协议优惠采购 1 台（协议价 ¥3,099 vs 目录参考价 ¥6,199，50% 折扣自动对比）。
- 本地实验室配置单 `25平实验室配置单-20260821.xlsx` 自动解析展示（若本机文件存在）。

## 6. 自动化测试

```bash
# 1. NEC 单元测试 + 实拉数据快照集成测试（有 .robopedia/paths.json 时自动跑真实 427 条数据）
pnpm test:robopedia

# 2. SQLite 构建器与淘宝数据集管道单元测试
python -m unittest discover -s scripts/robopedia -p "test_*.py" -v

# 3. 上游数据闸门、ID 注册表与上游 pytest（在外部数据仓执行）
cd ../RoboWiki
python -m pip install -e ".[dev]"   # 或 pip install pydantic jsonschema pyyaml pytest
python -m pipeline validate
python tools/id_registry.py --check
python -m pytest -q
```

CI 工作流 `.github/workflows/robopedia-check.yml`：
- 手动 `workflow_dispatch` 或 PR 改动相关文件时触发；
- 执行 `pnpm robopedia:sync` → 上游数据闸门 / ID 检查 / pytest → SQLite 校验 → NEC Vitest（含实拉数据集成测试）→ 用 `xml.etree.ElementTree` 解析导出的 MJCF 样本。
- 日常官网 `ci.yml` 不下载 76MB 数据，快照集成测试在无 `.robopedia` 时自动跳过。

## 7. 版本升级步骤

1. 在 RoboWiki Releases 查看最新 `data-v*` 版本，下载 `MANIFEST.json` 并确认校验值；
2. 更新 `robopedia.lock.json` 的 `dataVersion`、`dataCommit`、`releaseAsset`、`sha256`、`manifestSha256`、`counts` 与 `siteCommit`；
3. 执行 `pnpm robopedia:sync:data -- --force`（或先 `pnpm robopedia:sync`）并跑 `pnpm test:robopedia` 与 CI 工作流。

## 8. 本地预览工作台（`/robopedia`）

```bash
pnpm robopedia:sync                       # 确保 .robopedia 快照已就位（首次或换版本时）
pnpm dev --host 127.0.0.1 --port 5199      # 启动开发服务器
```

浏览器打开 `http://127.0.0.1:5199/robopedia`（默认进入「供应商看板与管理」；点击顶部「选型标准与 MJCF 建模」页签进入原有选型界面）：

- 左侧调电压档、总线、来源等级、额定/峰值扭矩、单价与总预算，右侧实时查看 `严格推荐 / 待复核 / 已排除` 三档结果，点「依据」展开每项检查原因与 `source_tier`/`last_checked`。
- 点击「用于建模」绑定任意电机，下方实时计算四足 12 关节或机械臂 6 关节的质量台账、BOM 总价（未报价单独提示）与力矩校核问题，并可复制/下载合法 MJCF XML 与 BOM CSV。
- 数据接口在 `vite.config.ts` 的 `robopediaDevDataPlugin` 中实现，带 `apply: 'serve'` 只在开发服务器生效，主动删除 `image_url` / `doc_pdf` 以及 `notes`、`search`、`origin` 等上游长文本字段，减小负载并避免分发上游编辑性文案；生产构建不会打包上游快照或图片。页面上线生产环境时若本地接口不可用，会显示“先运行 `pnpm robopedia:sync`”提示。
- 性价比评分中的价格参考值：设了单价上限用单价上限，否则用 `budgetCny / qty`，都未设时默认按 2000 CNY（`ACTUATOR_PRICE_REFERENCE_CNY`）参考；未报价项取 0.15 的基础分值而不是从归一化权重中剔除，避免“没写价格反而总分更高”。评分只影响排序，不影响 `pass / conditional` 判定。
- 页面已设置 `noindex`，也未在导航栏挂入口，避免被搜索引擎当作公开数据库收录。

## 9. 许可证与版权边界

- `RoboWiki` 的 `LICENSE` 全文与 README 声明为 **AGPL-3.0**（注意其 `pyproject.toml` 的 `license` 字段误写为 `GPL-3.0-only`，存在元数据不一致）。`RoboWiki.github.io` 也是 AGPL-3.0。
- 本方案把上游两个仓库存放在官网仓库之外独立拉取，官网仓库只存版本锁和 SHA-256，不内嵌上游源码或数据包。
- `src/lib/robopedia/` 为 NEC 独立实现，按官网仓库自身许可处理；参数口径参考事实性工程概念，未整段复制上游代码。
- 产品图片版权归原厂/原商城，逐条见条目 `image_source` 与上游 `NOTICE.md`；若未来要把上游数据直接打包进公网站点或对外提供网络服务，需先评估 AGPL-3.0 与图片授权义务。
- 完整的场景风险矩阵、§13 网络条款精确条件、`GPL-3.0-only` 元数据冲突与 FAQ 引用见 [robopedia-agpl-analysis.md](./robopedia-agpl-analysis.md)。


## 10. 本地报价库导入（`price_quotes` 与 `/robopedia-quotes`）

把本机已有的采购/预算 Excel（含飞书导出 `dimension` 错误的表）、`.xls` 订单明细、CSV 报价表，以及上游公开优惠、BOM 参考价和本地订单快照汇总进报价库：

```bash
# 表格清单放在 .robopedia/local-quote-sources.json（已 gitignore，模板见 scripts/robopedia/local_price_sources.example.json）
pnpm robopedia:quotes
# 打开 http://127.0.0.1:5199/robopedia-quotes （需 pnpm dev 开发服务器在运行）
```

规则与边界：
- 输出只写入 `.robopedia/`：SQLite `price_quotes` 表 + `local_quotes.json`（供本地页面直接读取，不入 git、不进 `dist`）。
- 只识别明确的单价表头（`单价`、`单价(元)`、`单价/元`、`教育折扣价`、`市场销售价`、`低配单价(元)`、`高配单价(元)`、`截图价(元)`、`商品单价`），同一行多个单价列拆成多条报价（如低配/高配分别记录）；支持 `'4 784'` 空格千分位。
- 跳过合计行、`—`/空价格、无缓存公式结果为空的价格、无单价列的表，以及非人民币（如 USD）BOM 文件，绝不把美元按人民币累加。
- 选型取价顺序：**官方 `price_cny` 优先，本地报价仅在官方价格为 `null` 时补位**（`criteria.localPrices` 显式传入才生效，预算详情里写明“本地报价 + 来源”）。
- 严格型号匹配带边界、完整型号优先并允许主型号段次级匹配（歧义放弃）；本体形态兼容检查（板子型号不取裸芯片价、芯片型号不取开发板价、连接器不取功率计/电池价）。
- 自动预算可靠性：`reliableForBudget=false` 的记录只在列表展示，不用于自动预算——包括含“适用/适配/兼容”的配件标题、整机类的喷嘴/热端/贴膜等耗材、`包装清单/补差/定金` 非本体 SKU、与官方价偏差超过 3 倍的小件，以及标注“定金/待询价”或小计不勾稽的表格行。
- 隐私：`.xls` 订单文件里的收货人、电话、地址、发票抬头绝不读取入库；导出的浏览器 JSON 会去掉绝对路径中的个人目录。


---

## 附：本地 STEP / 零件库管理与 AI 组件注册库（仅本机）

### 1. 本地优先与大文件边界

所有 STEP/STP、`.sldprt` 索引、压缩包提取件、商品缩略图、SQLite/JSONL 注册表**只写入 `.robopedia/`（已 gitignore）**，不提交进 Git、不打包进 `dist/`。默认采用「本地先存储」（不上传公共 R2，避免未获授权模型公网分发）。接口均为 Vite `apply: "serve"` 开发态专用，带严格服务端索引查表与 HTTP Range 支持。

### 2. 一键构建本地模型与组件库

```bash
# 先决条件：已执行 pnpm robopedia:sync 并生成 .robopedia 快照与 taobao-raw（见前节）
pnpm robopedia:build-local   # 串行执行 taobao_dataset -> step_catalog -> parts_library -> component_registry
# 单独重生成 AI 组件注册库：
pnpm robopedia:registry
```

### 3. 模型与零件来源

- **本地散落与压缩包 STEP**：全机快速扫描（跳过依赖与备份目录）+ 本地压缩包内特定型号/RMD 视觉模型提取（含 CP936 中文文件名 GBK 解码）。STEP 真实性以文件头 `ISO-10303-21` 校验。
- **厂商官方 STEP（达妙）**：从达妙官方 GitHub 仓 `dmBots`（官方 public product materials）用 `gh api` 读 `git/trees` 找到各型号 `models/3d/` 主模型，用 `git/blobs` + `Accept: application/vnd.github.raw+json` 流式下载（约 7 MB/s）到 `.robopedia/step-models/dmBots-official/`。索引器直接扫描该目录，下到磁盘即入册。
  - 注：Gitee 网页 raw 大文件返回 403 `large file require login`，且连接不稳；GitHub `search/code` 不索引大 STEP 文件，因此改用官方仓库树接口获取。
- **本地零件库**：`D:/Work/Assets/SolidWorks标准件`（标准件 1/2）、SolidWorks 2025 `design library`、`CircuitWorks/components` 与项目零件目录 → 按零件族聚合（数千个 `.sldprt` 不铺开）；`.sldasm` 剔除 `.step.sldasm` 单件导出碎片后按项目目录聚合；专题 zip 零件包单独编目，并提供 5 个跨库工程组合包（可导出 BOM CSV）。

### 4. AI 组件注册库出口（`.robopedia/registry/`）

- `components.json` / `components.jsonl` / `components.sqlite`（含 `components`、`artifacts`、`component_artifacts`、`component_tags`、`relations` 与 FTS5 `components_fts`）/ `schema.json`（JSON Schema draft-07，全量校验）/ `README-AI.md`（字段字典与 SQL/curl 示例）。
- 每条组件含：`id`、`name`、`model`、`aliases`、中文描述、`tags`、`specs` + `specList`（双形态参数）、`interfaces`（`bus` 总线数组与电压）、`pricing`（目录价/市场参考价/教育优惠价/实购均价，null 非 0）、`supplier`（购买与复购次数）、`artifacts`（**仅收录经磁盘存在性与大小校验的文件**，`downloadUrl` 为本机 HTTP 直链，`localPath` 为本机绝对路径；图片也作为可下载文件排后）、`externalDownloads`（外部原厂链接分开存放）、`compatibilityNotes` 与 `relations`（引自本地预算清单的配套证据）。

### 5. 本地 HTTP 接口

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/__robopedia/registry/meta` | Schema 版本、规模统计、字段字典与本地文件绝对路径 |
| GET | `/__robopedia/registry/components` | 支持 `q`、`domain`、`category`、`kind`、`brand`、`format`、`bus`、`hasModelDownload=1`、`hasLocalDownload=1`、`limit`、`offset` 组合过滤 |
| GET | `/__robopedia/registry/components/<id>` | 单组件完整 JSON（含全部真实下载链接） |
| GET | `/__robopedia/registry/file/<artifactId>` | 服务端按 `artifact_map.json` 查表流式返回真实文件（`?download=0` 可内联显示图片，支持 Range） |
| GET | `/__robopedia/parts-library` | 零件库零件族、装配组合、组合包与 zip 资源索引 |
| GET | `/__robopedia/cad-file/<id>` | 零件族内单个 `.sldprt` 规格文件下载 |

工作台页面入口：
- `/robopedia` → **「模型与零件管理」**：组件组合包（BOM CSV 导出）、STEP 三维模型、本地标准零件库（按族）、装配组合（SLDASM）、零件压缩资源五个子视图。
- `/robopedia` → **「AI 组件库」**：可复用卡片组件 `src/components/robopedia/ComponentCard.tsx`（型号图片、别名、参数、价格、真实下载按钮、复制本机路径、复制 JSON 给 AI、复制 API 链接、详情与关系跳转）+ 机器可读文件路径/命令复制面板。


## 11. 本地微信报价核查结论（2026-12-23）

通过本机 `wechat-cli` 解密缓存与 `message_fts.db` 全文索引（索引约 88 万条消息，含实时最新分片）核查本地微信报价：

- **纯文本聊天里的精确硬件单价极少**：扫了 687 条含“报价/单价/团购”等关键词的微信消息，初筛看似匹配的 3 条全部是“8套3508P19和C620报价4340”（整批价）或“3套M2006和4套C610报价1400”（多型号合计价）或一句话混 3 个型号 3 个价格的多规格消息。加入“剔除 N套/批/合计、剔除多金额、剔除多型号同句”三道硬闸门后，自动入库的精确单件微信聊天报价为 **0 条**——宁可为 0，不把整批价/二手拼单价当单价喂给预算。
- **真正的报价在微信群收到的报价文件里**：从微信本机接收目录（`msg/file`）筛出并导入：
  - `微型电调报价单1688.xlsx`：按供应商分组的多档价格（支持 `单位名称` 向下沿用、`价格/件` 列、`红板3.25 绿板3.19` 多规格单元格提取首值但标记不进自动预算）；
  - `ToolDance X1 国内参考报价总表`：众筹期间人民币售价（USD 列不混入人民币）；
  - `全向轮组件BOM`、`硬件电控 BOM`（电机市场价与教育优惠价双列）、`机械BOM预算`、`视觉采购清单`（“估”字预算价只展示不进自动预算）；
  - `万泰电机775产品报价.pdf`：按确定性行序列（型号 → 颜色 → 单台零售价 → 包邮价）提取出 320 条单台价格，不把批发阶梯价混作单台价。
- **FinFlow 付款/发票表**：`26RC第一次付款详情`、`机器人演示损耗实付` 按单价列入库；`第三次报销发票表` 标记为“发票单笔金额（数量未核）”且排除客运/差旅项，不进自动单价预算。
- **隐私红线**：所有来源的文本字段统一脱敏中国大陆手机号（`1[3-9]\d{9}`），微信群报价不留发送人姓名/微信 ID/`@`提及；立创或发票里的收货人、地址、发票抬头不读取；所有微信/订单派生数据只留在 `.robopedia/` 与本地 SQLite，**绝不推送到公开 GitHub**（`dist` 构建产物也已扫描验证不含订单号、手机号、wxid）。
- 页面上 `微信报价文件`、`微信群聊报价`、`付款/报销记录` 作为独立来源标签出现在 `/robopedia-quotes` 来源筛选与统计卡中。

## 12. RoboWiki 数据契约兼容（数据库与内容条）

参考 `RoboWiki/RoboWiki` 的 `schema/base.schema.json` 与 `RoboWiki.github.io` 的内容集合形式，SQLite 索引与 NEC 条目统一补齐以下兼容层：

- **实体基座字段**：所有实体都带 `id / kind / title / source_tier / verified / last_checked / origin / url / sources / license / notes`，缺失值写 `null`（不省略 key），`verified` 接受布尔或 0/1，`last_checked` 为 `YYYY-MM-DD`。
- **内容条 `content_entries` 表**：
  - `kind='learn_resource'`：来自数据仓 `data/learn.json` 的教程资源（含 `title/summary → description/source → origin/file_url/source_url → url/license/topics/tags/level/...`）。
  - `kind='content_entry'`：来自 `RoboWiki.github.io/apps/web/src/content/{learn,competitions,notice}/**/*.md` 的 Markdown 内容条，frontmatter 取 `title/description`，`id` 采用 `<collection>/<slug>`，并记录 `body_path`。
- **NEC 自有条目 `nec_entries` 表**：`scripts/robopedia/nec_assets_seed.json` 的资产/项目条目映射为 `kind='nec_asset'`，默认来源等级 `B`（可用 seed 里的 `source_tier/verified/last_checked/origin/url/sources/license/notes` 覆盖），无法从目录或来源链接解析出的 URL 保持 `null`，绝不猜测。
- **统一查询视图 `entities`**：把 `parts / robots / materials / software / suppliers / content_entries / nec_entries` 投影为同一组基座字段，可直接跨表按 `kind`、`source_tier` 查询，例如：

```sql
SELECT kind, COUNT(*) FROM entities GROUP BY kind;
SELECT id, title, source_tier, origin FROM entities WHERE kind IN ('content_entry','nec_asset');
```

- **构建入口**：`build_db.py` 新增 `--nec-assets`（默认 `scripts/robopedia/nec_assets_seed.json`）与 `--content-root`（RoboWiki.github.io 的 `apps/web/src/content`，可选）；`fetch_data.py` 在同步快照时若工作区存在 `RoboWiki.github.io` 会自动带上内容集合。
- **TS 侧对应实现**：`src/lib/robopedia/entities.ts` 提供 `toRoboWikiEntity()` 与 `validateRoboWikiEntity()`，与 Python 归一化/校验规则一致；`build_taobao_dataset.py` 输出的每个 `necAssets` 条目也附带同一基座字段，便于直接导出给 RoboWiki 或并入统一数据库。


### 6. 「部件选型目录」子视图（参考 catalog.html 布局交互）

`模型与零件管理` 下新增首个默认子页签「部件选型目录（参考 RoboWiki）」（组件 `src/pages/robopedia/CatalogExplorerView.tsx`，纯函数逻辑 `src/lib/robopedia/catalogExplorer.ts`，NEC 独立编写，不复制上游 AGPL 代码块）：

- 参考 `RoboWiki.github.io` `CatalogExplorer.tsx` 的交互：吸顶搜索与 URL query 同步、品类 chips（带计数，默认排除实验设备并可选开启）与子类 chips、快捷开关 chips、品牌下拉、动态排序字段与升降序、「参数范围」折叠区间筛选面板（覆盖率筛选、生效区间 chip 可单独移除、缺失数值不当 0 筛入）、4 列卡片网格与「加载更多（剩余 N）」、底部悬浮最多 4 项对比托盘（参数行并集对齐，localStorage 持久化）。
- 本地数据叠加：卡片与对比表显示官方教育优惠价 / 淘宝实付均价与参考价划线对比、实购件数、来源等级徽标、本地 STEP 模型直链下载按钮，以及详情弹窗里的完整参数与「用于参数建模并导出 MJCF」入口；不加载上游产品图。


## 12. 飞书云表与已付学习参考（`/robopedia-quotes`）

通过 `lark-cli` Device Flow 获得用户 `--as user` 授权后**只读**检索与拉取云端表（多维表格用 `+table-list`/`+field-list`/`+record-list` 动态解析 ID 并分页，电子表格用 `+workbook-info`/`+csv-get`）：

- **飞书云表接入**：`报销记录` 多维表格（全量 163 行，仅导入报销状态含“已支付”的行，剔除客运/差旅，金额标“单笔发票金额未核数量”绝不进单价预算）；`项目采购标准BOM收集表_V1.0`（`参考单价(元)` 列，仅“已确认”且小计勾稽一致的标为可靠，未确认标“待补型号参考”，“不采购”或备注“不计入预算”的行直接剔除——例如 ¥6599 激光雕刻机）；`采购清单` 多维表格（少量条目）；`NEC 合同审批` 云表核查为空壳（0 条合同记录）未导入。
- **纯函数转换器**：`scripts/robopedia/import_feishu_tables.py` 读取本地缓存 JSON，不依赖网络；`lark-cli` 只在拉取阶段使用。`import_local_quotes.py` 通过配置 `extraQuoteJsonPaths` 合并结果并按 ID 去重；本地旧的 6 月报销导出会被云端新数据替代避免重复。
- **本地已付记录与隐私**：报销本地表也加了 `rowFilterColumn/rowFilter` 只保留 `^已支付`；`25RC零件报销表格` 的“金额/数量”只算均摊单价并标记“仅作学习参考不进自动预算”；Excel 序列日期（如 45849）自动转日历日期；含手机号与支付人姓名的字段在源头剥离并全量断言。
- **闲鱼/支付宝 CSV 核查结论**：闲鱼 `OrderStatusMsg='买家已确认收货，交易成功'` 有 322 条，但其中 321 条商品标题为未解锁的“未解锁”，不拿物流或乱码冒充商品名，跳过不导；支付宝清洗流水的交易对方变成“在线支付/理财申购”无品名，也跳过。
- **学习参考面板（`learning.ts` 纯函数）**：
  - `comparePaidVsCatalog`：只用明确的单件实付单价（淘宝实付单价、通过小计校验的付款表单价）计算历史实付中位数与“实付÷官方标价”折扣参考，使用中位数抗异常值，**发票总额与均摊价一律不混入**；页面明确提示“历史折扣不等于当前承诺价”。
  - 品类支出结构：来自已支付订单的各品类实付商品金额、单数与单件实付中位数，帮助理解“小额多笔五金结构件占大头、高价件笔数少”的预算分配特征。


### 7. 微信付款记录分析与教育优惠交叉比价（`/robopedia`「微信与教育优惠」页签）

- **构建与接口**：运行 `npm run robopedia:wechat`（或完整链 `npm run robopedia:build-local`）执行 `scripts/robopedia/build_wechat_analysis.py`，输出 `.robopedia/wechat_analysis.json`；Vite dev 提供 `GET /__robopedia/wechat-analysis`（按 mtime 缓存，缺文件返回 503 JSON），生产构建不会把账单数据打进 `dist/`。
- **三源合并去重**：两份微信账单 XLSX（2026-02-01~06-07、2026-08-30~11-30）与 PDF《微信支付交易明细证明》（2026-07-26~10-26）按交易单号去重（XLSX 优先），共 1,143 笔；06-08~07-25 本地暂无导出文件，页面明确标注时间覆盖范围。
- **统计口径**：只把备注/商品说明中明确写出机器人型号或硬件关键词的支出计入「已确认」（10 笔净支出 ¥9,886.07），个人昵称含“机械”不自动判确认；无备注大额转账（39 笔 ¥36,220.04）列「待确认」；全额退款（15 笔，原额 ¥8,689）、红包/提现充值/AI 订阅/生活消费剔除。支持 T1初号机 ¥1,540 关联本地报价表 10 项明细展开、收款方购买/复购汇总、品类与关键词筛选、月度柱图。
- **教育优惠四方来源**：NEC 旧教育清单、RoboWiki `offers`（edu/event）与灵足 9 折通用规则、微信《硬件电控 bom.xlsx》教育优惠列、本地 SQLite `price_quotes`（只读连接）微信报价教育行合并为 32 个比价维度，交叉实付单价给出结论（如 C620 发票 ¥161 = 2026 官方教育价 vs 旧清单 ¥239、M3508 实付 ¥249 ≤ ¥299、DM-J4310 24V 赛事价 ¥539 附 24V/48V 规格提醒防误比）。可直接展开匹配部件的目录参数卡与 MJCF 参数来源。
- **隐私红线**：PDF 仅用 `pdfplumber` `extract_tables()` 提取表格，绝不读取含身份证号的页眉正文；输出 JSON 做 18 位身份证号正则自检（0 命中），银行卡尾号统一掩码为 `(****)`；数据只留在本地 `.robopedia/`，不进 Git 与公共 R2。


## 13. 主站与数据站页面整合（RoboPedia 公开目录 + 本地工作台双层模式）

官网公网与本地工程数据采用双层兼容模式，主站与数据站共用一套页面外壳和导航：

- **统一外壳与主站入口**：`/data`、`/robopedia`、`/robopedia-quotes` 均包裹在主站 `PageLayout`（Header、Footer 与浮动控件）中，顶栏加入双语 `nav.dataHub`（“数据站 / Data Hub”，在三个数据页面上高亮）并配合页脚导航入口；工具页（`/data`、`/robopedia*`）关闭圣诞飘雪层，避免遮挡吸顶筛选搜索。
- **公开数据站概览页 `/data`**（`src/pages/DataHubPage.tsx`）：串联选型方法口径、公开数据源（RoboWiki 公开站、站内 `/vendors` 厂商手册索引）与本地工作台入口；自动探测本地快照接口，本机就绪时显示数据版本与条目统计。
- **共享二级导航 `DataSiteNav`**：数据站概览、工程选型与部件库（RoboPedia）、报价库与学习参考三页互跳，并带厂商手册与 RoboWiki 公开站快捷链接。
- **URL 参数深链 `?tab=` 与 `?cat=`**：`/robopedia` 通过纯函数 `src/lib/robopedia/workbenchTabs.ts` 解析页签（支持 `catalog`、`suppliers`、`wechat`、`assets`、`purchases`、`steps`、`registry`、`selection` 以及 `model/mjcf` 别名）；URL 变化与点击内部页签双向同步，且保留已有查询参数。品类筛选参数 `?cat=`（如 `/robopedia?cat=open_hw` 直达开源硬件目录）同样双向同步。
- **公网自动回退公开部件目录**：`pnpm robopedia:export-public`（`scripts/robopedia/export_public_catalog.mjs`）从本地已校验快照导出 `public/robopedia/catalog.json`（427 条目录条目的参数数据，去除 `image_url`、`doc_pdf`、`notes`、`search`、`origin`，附带 `dataVersion`、`semanticsVersion` 和 `license: AGPL-3.0` 来源元数据）。`/robopedia` 加载时优先读取本机开发接口（`/robopedia/status`、`/robopedia/parts`）；本机接口不可用时自动回退读取 `/robopedia/catalog.json` 进入公开 `catalog` 目录浏览模式。纯本地/私有页签（淘宝采购看板、STEP 模型、AI 组件库、MJCF 本地建模）与报价页在本地接口不可用时显示 `LocalDataNotice` 友好提示（提供公开部件库链接与可折叠的本机拉取命令），不再显示报错弹框。
- **许可与隐私边界**：`public/robopedia/catalog.json` 属于上游整理数据的公开参数子集，遵循上游数据整理层的 AGPL-3.0 标注要求（保留数据版本、semantics 版本、AGPL-3.0 许可标识与引用格式），上游产品图未打包；个人淘宝订单、微信与飞书报价明细绝不进入 `public/` 或生产构建。更新上游 `robopedia.lock.json` 版本后需重新执行 `pnpm robopedia:export-public` 同步公开目录。

## 14. 扩展标准件库与队伍开源模型（本地索引）

`build_parts_library.py` 在原有 SW 标准件 1/2 与 SW 设计库之外新增以下本地来源（仍只写入 `.robopedia/parts_library.json`，不进 git / dist）：

- **熊工工具箱标准件库**：`D:/BaiduNetdiskDownload/G083  SW工具箱/熊工工具箱亲测可用 V5.7.5.34/配合熊工工具箱/熊工工具箱标准件库`（13 个大类：紧固件、电机、气缸、齿轮、钣金、电气等）。
- **编码轮标准件库**：`D:/06_Materials/print/编码轮打印版/编码轮3.0打印版/0530R2编码轮/标准件库`（含 M3508/M2006/C610/C620、欧标 20 型材、螺钉螺母等）。
- **重邮标准机械元件库（CQUPT_Mechanical_Library_V4）**：来自重庆邮电大学 HXC 战队开源（rcbbs.top/t/topic/956），已下载并解压到 `D:/Work/Assets/重邮标准机械元件库/CQUPT_Mechanical_Library_V4/`（约 1.3 GB，60 个零件族、871 个 `.sldprt`/焊件型材）。脚本优先探测该目录，也支持环境变量 `ROBOPEDIA_CQUPT_LIB` 指定其他路径，以「重邮标准机械元件库」作为 `libraryName` 入册。
- **零件级预览与库内位置**：`python scripts/robopedia/build_cad_previews.py`（`npm run robopedia:previews`）用 `olefile` 提取 `.sldprt/.sldasm` 内嵌的 `PreviewPNG` 预览，转成 480×360 JPEG 缓存到 `.robopedia/part-previews/`，并生成 `manifest.json`；`build_parts_library.py` 读取 manifest 给每个零件挂 `previewUrl`（`/__robopedia/part-preview/<hash>.jpg`）与 `libraryRelPath/locationLabel`。重邮库 886 个 CAD 中 591 个带内嵌预览，其余无预览流或为 `.sldlfp` 特征库。展板卡片显示每个规格的缩略图与库内相对路径，「查看全部规格与位置」弹层可逐件预览、复制文件路径与下载；「本地标准零件库」列表同步展示缩略图与位置。
- **公网图片同步**：`python scripts/robopedia/upload_part_images.py` 将本机快照 `.robopedia/snapshot/assets/parts/` 的 721 张部件图上传到 R2 `docs` 桶 `images/robopedia/parts/`（CDN `https://cdn.newenergycoder.club/images/robopedia/parts/`）；`node scripts/robopedia/export_public_catalog.mjs` 导出 `public/robopedia/catalog.json` 时把 `specs.image_url` 转换为 R2 公网地址写入 `image_url`（427 条中 418 条有图，actuator 90 条全覆盖）。公网「开源硬件与部件目录」卡片、对比表与详情弹层会优先显示该图；本地模式仍以采购实拍图优先。
- **队伍模型 `teamModels`**：按队伍/来源聚合 `.step/.stp/.sldprt/.sldasm/.stl` 计数与样例文件，涵盖电子科大 RC2023（大象 + 国际/国内赛 zip）、2024 UESTC R1/R2 STEP、河北科技大学 2025 赛季、四川大学马术（8 自由度）、南京理工大学 RM2022、`82 FRC` 开源队伍包、NEC-Archive 机构群参考 STEP、舵轮文件汇总 zip、Joes_Drive_Final zip 与 ROBOCON2027 场地模型。工作台「模型与零件管理 → 队伍模型与开源图纸」支持按队伍筛选与关键字搜索。
