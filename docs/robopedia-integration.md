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

## 5. 自动化测试

```bash
# 1. NEC 单元测试 + 实拉数据快照集成测试（有 .robopedia/paths.json 时自动跑真实 427 条数据）
pnpm test:robopedia

# 2. SQLite 构建器单元测试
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

## 6. 版本升级步骤

1. 在 RoboWiki Releases 查看最新 `data-v*` 版本，下载 `MANIFEST.json` 并确认校验值；
2. 更新 `robopedia.lock.json` 的 `dataVersion`、`dataCommit`、`releaseAsset`、`sha256`、`manifestSha256`、`counts` 与 `siteCommit`；
3. 执行 `pnpm robopedia:sync:data -- --force`（或先 `pnpm robopedia:sync`）并跑 `pnpm test:robopedia` 与 CI 工作流。

## 7. 本地预览工作台（`/robopedia`）

```bash
pnpm robopedia:sync                       # 确保 .robopedia 快照已就位（首次或换版本时）
pnpm dev --host 127.0.0.1 --port 5199      # 启动开发服务器
```

浏览器打开 `http://127.0.0.1:5199/robopedia`：

- 左侧调电压档、总线、来源等级、额定/峰值扭矩、单价与总预算，右侧实时查看 `严格推荐 / 待复核 / 已排除` 三档结果，点「依据」展开每项检查原因与 `source_tier`/`last_checked`。
- 点击「用于建模」绑定任意电机，下方实时计算四足 12 关节或机械臂 6 关节的质量台账、BOM 总价（未报价单独提示）与力矩校核问题，并可复制/下载合法 MJCF XML 与 BOM CSV。
- 数据接口在 `vite.config.ts` 的 `robopediaDevDataPlugin` 中实现，带 `apply: 'serve'` 只在开发服务器生效，主动删除 `image_url` / `doc_pdf` 以及 `notes`、`search`、`origin` 等上游长文本字段，减小负载并避免分发上游编辑性文案；生产构建不会打包上游快照或图片。页面上线生产环境时若本地接口不可用，会显示“先运行 `pnpm robopedia:sync`”提示。
- 性价比评分中的价格参考值：设了单价上限用单价上限，否则用 `budgetCny / qty`，都未设时默认按 2000 CNY（`ACTUATOR_PRICE_REFERENCE_CNY`）参考；未报价项取 0.15 的基础分值而不是从归一化权重中剔除，避免“没写价格反而总分更高”。评分只影响排序，不影响 `pass / conditional` 判定。
- 页面已设置 `noindex`，也未在导航栏挂入口，避免被搜索引擎当作公开数据库收录。

## 8. 许可证与版权边界

- `RoboWiki` 的 `LICENSE` 全文与 README 声明为 **AGPL-3.0**（注意其 `pyproject.toml` 的 `license` 字段误写为 `GPL-3.0-only`，存在元数据不一致）。`RoboWiki.github.io` 也是 AGPL-3.0。
- 本方案把上游两个仓库存放在官网仓库之外独立拉取，官网仓库只存版本锁和 SHA-256，不内嵌上游源码或数据包。
- `src/lib/robopedia/` 为 NEC 独立实现，按官网仓库自身许可处理；参数口径参考事实性工程概念，未整段复制上游代码。
- 产品图片版权归原厂/原商城，逐条见条目 `image_source` 与上游 `NOTICE.md`；若未来要把上游数据直接打包进公网站点或对外提供网络服务，需先评估 AGPL-3.0 与图片授权义务。
- 完整的场景风险矩阵、§13 网络条款精确条件、`GPL-3.0-only` 元数据冲突与 FAQ 引用见 [robopedia-agpl-analysis.md](./robopedia-agpl-analysis.md)。
