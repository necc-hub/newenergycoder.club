# RoboWiki 的 AGPL-3.0 合规分析（面向 NEC 官网与内部工程场景）

> 本文件是工程合规分析，不构成执业律师的正式法律意见。若后续要把上游代码/数据商用或大规模对外公网提供服务，建议请知识产权律师复核。

## 0. 结论速览

1. **NEC 内部本地使用（拉取代码、构建 SQLite、跑选型/测试/参数建模、MuJoCo 仿真）合规风险很低**：AGPL-3.0 不因“运行程序”或“私下修改而不分发”就要求公开你自己的代码（§2 基本许可）。
2. **当前架构没有把 AGPL 传染给 NEC 官网源码**：上游代码和数据放在独立 git 仓库，官网只存 lock 哈希和 SHA-256 拉取脚本；`src/lib/robopedia/` 为 NEC 独立实现，未 import 或整段复制上游代码；`.robopedia/` 不入库，且已实测生产 `dist` 中 0 条上游目录数据。
3. **真正的风险触发点有三个**：
   - 把上游源码（如 `selector.ts`、`pipeline/`）合并进 NEC 代码并在同一进程内调用 → 可能构成单一组合作品，对外交付或公网提供服务时须整体按 AGPL 处理并提供 Corresponding Source；
   - 修改上游网站或 Python 管线后挂到公网/局域网让外部用户通过网络交互 → 触发 **AGPL §13 网络条款**，必须向所有远程交互用户免费提供修改版的对应源码（Corresponding Source）；
   - 把上游的 JSON 全量快照、SQLite 库或 `assets/parts/` 产品图发布到公开官网、R2 或 GitHub 仓库 → 属于再分发（convey），涉及整理集合的 AGPL 许可义务，以及**产品图第三方版权风险**（产品图不受 AGPL 覆盖，上游未逐张取得书面许可）。
4. **元数据冲突**：上游两个仓库的 `pyproject.toml` 都写 `GPL-3.0-only`，但 `LICENSE`、`README.md`、`NOTICE.md` 和 GitHub 仓库许可证元数据均为 **AGPL-3.0**。应按更严格的 **AGPL-3.0** 保守执行，不能拿 `GPL-3.0-only` 字段规避 §13。

## 1. 权利分层：一个仓库里其实有四种不同权利

依据上游 `NOTICE.md`（根目录）、`LICENSE`、两个 `pyproject.toml` 与 `data/` 字段：

| 层级 | 上游声明的权利归属 / 许可 | NEC 实际要注意什么 |
|---|---|---|
| 管线脚本、校验代码、站点代码（`pipeline/`、`tools/`、`apps/`） | 代码按 AGPL-3.0（`pyproject.toml` 中 `GPL-3.0-only` 是冲突元数据） | 复制、修改、合并进官网代码受代码许可约束；不要直接 import 或复制粘贴到 MIT 代码库 |
| 厂商物理参数值（如额定扭矩 20 N·m、电压 24 V） | `NOTICE.md`：“厂商参数：事实性数据不主张版权” | 纯事实数值本身版权风险低；但**最稳妥的来源是原厂手册本身** |
| 整理口径、字段集合、筛选体系、备注文案（`notes`、`origin`、分类口径等） | `NOTICE.md`：“**整理口径与集合**适用 AGPL-3.0。转载时保留 `source_tier`（A/B/C）与 `last_checked`” | 批量搬运 JSON 或整库导出并公开，涉及汇编/集合版权与 AGPL 义务；应保留来源等级、核对日期与引用信息 |
| 厂商产品图（`assets/parts/`，722 张） | 版权归原厂/原商城，**未逐张取得书面许可**，出处见 `image_source` | 不受 AGPL 授权覆盖！放公网官网或公开图床会另产生图片版权与商标使用风险；内部本地也建议只展示参数、外链回原厂页 |
| BOM 关联的第三方开源仓库、材料/工艺 B 级汇编 | 各仓库按 `repo_license`（BSD、MIT、CERN-OHL 等），材料为公开资料汇编 | 引用第三方机械/电子设计（URDF、CAD、硬件图纸）时按原仓库许可证执行，不能用 AGPL 覆盖 |

**NEC 官网仓库现状**：README 末尾写“本项目采用 MIT License”，但根目录**没有 `LICENSE` 文件**、GitHub API 返回 `license: null`。这本身是个仓库合规小瑕疵（建议补一份标准 MIT `LICENSE` 文件），也说明官网对外声明的是宽松的 MIT。MIT 与 GPL-3.0/AGPL-3.0 在单向兼容上是允许的（可以把 MIT 代码并入 AGPL 项目），**反过来不行**：把 AGPL 代码并入“整体声明 MIT”的项目后，组合作品不能再以纯 MIT 整体授权。

## 2. AGPL-3.0 的核心触发机制（不是“用了就全开源”）

### 2.1 纯运行与私下修改：不触发公开源码义务（§2、§4 默认规则）

AGPL §2 明确：你可以不受限制地运行程序、对程序做私下（unpublished）修改。GPL/AGPL 的源码公开义务绑定在**两个动作**上：
1. **传播/交付（convey）**：把软件的副本交给第三方（git push 到公开仓库、发安装包、发压缩包给客户等）；
2. **修改版的远程网络交互（§13）**：见 2.2。

对应到 NEC：
- 在成员电脑或内部服务器跑 `python -m pipeline validate`、生成 SQLite、导出 MJCF 给 MuJoCo 跑仿真，**不需要公开 NEC 的任何代码**。
- 若把上游 `RoboWiki` 克隆到公开的 `necc-hub/RoboWiki` 仓库（哪怕完全没改），属于 convey 上游程序：只需遵守 §4（保留版权/许可声明、附带 LICENSE、不得移除声明），不要求公开不相关的 NEC 私有项目。
- 若把修改过的上游 Python 包分发给外部供应商使用，属于 convey 修改版：触发 §5（标明修改与日期、保留声明、以 AGPL 许可整个基于它的修改作品）+ §6（提供 Corresponding Source）。

### 2.2 网络远程交互条款（§13）的精确边界

AGPL §13 原文的关键限定（逐字核对 `LICENSE`）：

> "if you **modify the Program**, your modified version must prominently offer **all users interacting with it remotely through a computer network** (if your version supports such interaction) an opportunity to receive the **Corresponding Source** ... at no charge, through some standard or customary means..."

两个关键限定同时满足才触发 §13 的源码提供义务：

1. **你修改了 Program**：上游原封不动跑一个 AGPL 服务，§13 字面条款针对“修改版”的强制提供义务；注意若包含前端 JS/CSS 直接发送给浏览器执行，仍属于 §6 传播目标代码/非源码形式，需按 §6 提供对应源码。
2. **程序是“明确设计用于通过网络接受用户请求并返回响应”**：引用 GNU 官方 FAQ：
   - [`#AGPLv3InteractingRemotely`](https://www.gnu.org/licenses/gpl-faq.html#AGPLv3InteractingRemotely)：Web 应用、邮件服务器、在线交互服务算；**用户只是通过 SSH 或远程 X 会话运行一个本来不设计网络交互的程序，不算 §13 意义上的远程网络交互**。
   - [`#UnreleasedModsAGPL`](https://www.gnu.org/licenses/gpl-faq.html#UnreleasedModsAGPL)：公司把修改版 AGPL 程序跑在网站上供用户访问，即落入该条款，必须提供修改后的源码。

提供源码的内容不是“只给 diff”：按 §1 定义与 [FAQ `#AGPLv3CorrespondingSource`](https://www.gnu.org/licenses/gpl-faq.html#AGPLv3CorrespondingSource)，Corresponding Source 包含构建运行修改版所需的全部源码（含链接/合并进去的 GPLv3 代码，系统库除外），且必须免费、用标准复制方式（例如页面显眼处放源码仓库下载链接）提供。

### 2.3 “独立聚合”与“组合成一个程序”的边界

上游代码许可是否“传染”到 NEC 代码，核心看两者是**两个独立程序的组合（aggregate，§5 末段明确不传染）**，还是**一个基于上游作品的衍生/组合程序**。

GNU 官方判据（[`#MereAggregation`](https://www.gnu.org/licenses/gpl-faq.html#MereAggregation)、[`#GPLPlugins`](https://www.gnu.org/licenses/gpl-faq.html#GPLPlugins)）：
- **倾向于独立程序**：通过命令行参数、管道（pipe）、socket/HTTP 等机制通信，两个程序各自独立运行。但如果交换的数据结构“复杂且内部语义高度亲密（intimate）”，也可能被认定为一个程序。
- **几乎肯定合并成一个程序**：编译/打包进同一个可执行文件，或运行在同一个地址空间内直接函数调用、动态链接、共享内部复杂数据结构。
- 最终法律界限由法院判定，FSF FAQ 是其立场参考，不是法院判例。

程序输出物的一般原则（[`#WhatCaseIsOutputGPL`](https://www.gnu.org/licenses/gpl-faq.html#WhatCaseIsOutputGPL)）：**程序输出通常不继承程序代码的许可证**，除非输出中包含程序自带的受版权保护的完整文本或艺术内容。因此你用 NEC 自研算法处理事实参数生成的 MJCF / CSV，一般属于你自己的成果；但若直接批量导出上游带版权的整理字段与文本集合再公开，就要回到上游 `NOTICE.md` 对“整理集合”的 AGPL 声明。

## 3. 对照我们当前的实现做逐项评估

| 我们的实现点 | 法律/许可证性质 | 风险判断 |
|---|---|---|
| `robopedia.lock.json` 只存版本号、commit、SHA-256、条目计数 | 纯粹事实与校验数字，不含上游代码或数据集 | 无风险 |
| `scripts/sync-robopedia.mjs` 调 `git clone` 外部官方仓库、用独立 Python 进程下载官方 Release | 子进程命令行调用 + 公开 URL 下载；未把上游代码复制进官网仓 | 低耦合，风险很低 |
| `scripts/robopedia/build_db.py` 为 NEC 编写的独立 SQLite 建库脚本 | 纯自研代码，读通用 JSON 文件；未 import 上游 `pipeline/` | 无代码许可传染 |
| `src/lib/robopedia/`（选型标准与参数建模） | 自研 TypeScript，领域口径参考事实性工程概念（额定≠峰值、`null`≠0 等不受版权保护的概念），未复制上游表达式代码 | 不构成上游代码的衍生作品 |
| 本地预览 `/robopedia`：Vite `apply: 'serve'` 中间件仅在本机开发服务器上通过 HTTP 返回剥离 `image_url` 后的参数 JSON；页面不加载产品图 | 浏览器只接收事实参数值，不接收上游源码文件，不分发产品图；生产构建已验证不含上游目录记录 | 内部预览风险很低；生产公网部署只带空壳页，数据接口不存在 |
| 上游 `selector.ts` / `mjcf.ts` 留在 `D:\Project_env\RoboWiki.github.io` 独立目录供参考 | 未链接进官网包，保持独立仓库与 AGPL 许可原样 | 作为外部参考软件使用，风险低 |

**唯一需要留意的表达层细节**：参考开源项目思路时，应避免把上游注释原文、文案（如 `NOTICE.md` 段落、页面说明文案）和函数体逐行改变量名搬入自研代码。目前 `src/lib/robopedia/` 的注释与提示文案均为 NEC 重写；后续维护继续保持。

## 4. 场景风险矩阵（NEC 接下来可能怎么用）

| 场景 | AGPL 源码义务 | 其他风险 | 建议 |
|---|---|---|---|
| **A. 成员本机/内部服务器跑选型、SQLite 查询、自动化测试、MuJoCo 建模** | 无公开源码义务（私下运行/使用） | 无图片公网传播问题 | **推荐当前用法**，可放心用 |
| **B. NEC 内部局域网网页工作台（本工作台部署到内网给队员用，代码全为 NEC 自研 + 本地 JSON）** | 内网用户与 NEC 自研代码交互，未修改上游网络程序 → 不触发上游代码对自研页面的 AGPL 化 | 若页面公开显示上游整库数据，保留 `source_tier`/`last_checked` 与引用格式 | **推荐用于内网选型台**，页面保留许可证提示 |
| **C. 把当前预览页挂到官网公网 `www.newenergycoder.club/robopedia`，只展示“推荐结果 + 必要参数 + 原厂链接”** | 页面与算法均为 NEC 自研，无上游代码；只给事实参数而非批量分发上游整理集合 → 风险可控 | 避免一次性暴露 427 条全量库、避免带 `notes` 长文与产品图；加来源链接 | **可做，但建议收敛字段**（只展示 NEC 核验过的关键参数与来源链接），并尽量放内网 |
| **D. 修改 `RoboWiki.github.io` 或 `RoboWiki/pipeline` 后部署成 `wiki.newenergycoder.club` 对外公网开放** | **触发 §13**：必须向所有远程网络用户免费提供修改版 Corresponding Source（显眼链接、无收费）；前端 JS 下发本身也涉 §6 | 修改部分须按 AGPL 许可；产品图仍需另找授权 | 若要这么做，单独建公开 AGPL 仓库放修改源码并在页面提供链接；不要闭源 |
| **E. 把上游 JSON/SQLite 原样打包进 `public/` 或上传公开 R2/CDN 供下载** | 构成 convey 上游整理集合：须遵守 AGPL 标注、许可证随附、提供/对应源码可获取等义务 | `assets/parts` 产品图若一起传公开 CDN，侵犯原厂/商城图片版权风险高 | **不建议**。尤其不要传产品图；数据库需要共享时在内网共享或让成员各自跑 `pnpm robopedia:sync` |
| **F. 把上游 `selector.ts` 直接复制进 NEC 官网前端，并让官网保持 MIT 标签** | 同一前端 bundle 打包分发 → 几乎肯定构成组合作品，整体须按 AGPL 提供源码，与 MIT 整体声明冲突 | 违反 §4/§5 若删许可证头或修改后仍标纯 MIT | **禁止**；继续维护自研 `src/lib/robopedia/` |
| **G. 将选型工具做进对外商业闭源 SaaS，内部服务端 `import` 上游 Python `pipeline/` 模块** | 同一进程 import/共享数据结构 → FSF 立场认为构成单一组合程序，须开源整个组合 | 商业闭源与 AGPL 冲突 | 用独立进程边界（管道/CLI 输入输出纯事实数据）并评估语义耦合，或完全自研（我们已是自研） |

### 关于 `pyproject.toml` 的 `GPL-3.0-only` 与 `LICENSE` 的 AGPL-3.0 冲突

- 两个仓库的 `pyproject.toml` 均写 `GPL-3.0-only`，而仓库 `LICENSE` 全文是 AGPLv3，`README.md` 和 `NOTICE.md` 也明确写 AGPL-3.0，GitHub 自动识别结果也是 `agpl-3.0`。
- 法律解释上，`LICENSE` 全文 + README/NOTICE 的明确授权声明比打包配置文件里的元数据字段更具代表性；若不同许可文件范围不一致，也可能存在部分贡献者/子目录只授 GPL-3.0 的歧义。
- **GPL-3.0 没有 §13 网络条款**（GPL-3.0 程序修改后只在服务器上运行、不对外发副本时，无公开源码义务）。这正是冲突字段不能忽视的原因。
- **保守处理**：一律按 **AGPL-3.0（含 §13）** 执行。
- 两者本身可以共存组合：AGPL §13 第二段明确允许与 GPLv3 作品链接或组合成单一作品，各自部分保留各自许可（见官方 FAQ [`#AGPLGPL`](https://www.gnu.org/licenses/gpl-faq.html#AGPLGPL)）。所以即使部分 Python 代码真是 GPLv3，与 AGPLv3 组合也是合法的，只是合并运行网络服务时 Corresponding Source 要包含 GPL 部分。
- 建议顺手给上游提一个 data-fix/issue，请维护者把两个 `pyproject.toml` 的 `license` 改为 AGPL-3.0，消除歧义。

### 关于上游 `NOTICE.md` 中的“引用格式”要求

`NOTICE.md` 要求转载时写：
> `RoboWiki Data, <data_version>, https://github.com/RoboWiki/RoboWiki`，并记录 `MANIFEST.json` 中的计数。

以及保留 `source_tier` 与 `last_checked`。我们已在工作台页面和 `snapshot.meta.json` 中落实。

补充许可法理：GPL/AGPL §7(b) 允许要求保留合理的法律声明或作者署名，但把“学术论文引用”作为强制附加许可限制条件是有争议的（见 [`#RequireCitation`](https://www.gnu.org/licenses/gpl-faq.html#RequireCitation)）。这里保留一行来源标注 + 数据版本 + `source_tier`/`last_checked` 成本极低，直接照做即可，既满足上游诉求也符合署名惯例。

## 5. 产品图与红黑榜数据的额外非 AGPL 风险

1. **产品图（722 张）**：上游明确写“未逐张取得书面许可，使用请回源头确认”。即使你的代码完全自研，把图片传到自己 CDN 也是独立的照片/商品图复制与信息网络传播行为，不能用“数据是 AGPL 的”来抗辩。本工作台开发接口已主动剔除 `image_url`，页面上线公网也不建议带图。
2. **渠道红黑榜（234 家 `suppliers`）**：包含对淘宝店铺的“红榜/黑榜”、质量与准时度主观评价。虽然上游称已去掉个人信息，公开转载负面评价到 NEC 官网可能带来商家名誉/商誉争议。**建议仅在团队内部采购参考，不在官网公开展示供应商红黑榜名单**。
3. **安全责任**：上游 `NOTICE.md` 与 AGPL §15 均声明不担保、不承担使用风险（A 级只代表手册里能查到，不代表适合工况）。我们选型页保留“仅作工程初筛，不构成安全认证”提示是对的。

## 6. 实操合规 Checklist（给后续维护者）

- [ ] 不把上游 `assets/parts/` 图片加入官网 `public/`、`dist/`、R2 或 PR。
- [ ] 不直接复制 `selector.ts`、`mjcf.ts`、`pipeline/` 到 `src/`；扩展功能写在 `src/lib/robopedia/` 自研模块。
- [ ] 若必须对外运行修改版上游网站或网络服务，单独建公开 AGPL-3.0 仓库放完整 Corresponding Source，并在页面显眼位置放永久可用的源码下载链接（§13 要求“prominently offer”）。
- [ ] 对外展示引用上游整理的参数时，保留 `source_tier`、`last_checked`，标注版本与上游链接，不把 `null` 改成估算值再冒充原厂值。
- [ ] 不在公网展示供应商“红黑榜”评价。
- [x] 官网仓库补一个标准 `LICENSE` 文件（MIT），与 README 的许可声明对齐，避免后续开源合规审计歧义（已补齐，并以 `THIRD_PARTY_NOTICES.md` 和 `public/fonts/*-OFL.txt` 区分肖像/商标/字体/GSAP 边界）。
- [ ] 修改上游代码 fork 时，保留原有版权与许可声明，并在修改文件中标明修改说明与日期（§5(a)(b)）。

## 参考链接

- AGPL-3.0 全文（本地 `D:\Project_env\RoboWiki\LICENSE`）：https://www.gnu.org/licenses/agpl-3.0.html
- 上游权利说明：`D:\Project_env\RoboWiki\NOTICE.md`（两个仓库内容一致）
- GNU GPL/AGPL 官方 FAQ：https://www.gnu.org/licenses/gpl-faq.html
  - 远程交互定义 `#AGPLv3InteractingRemotely`、修改版 Web 服务 `#UnreleasedModsAGPL`、对应源码范围 `#AGPLv3CorrespondingSource`、聚合与合并 `#MereAggregation`、程序输出 `#WhatCaseIsOutputGPL`、AGPL 与 GPLv3 组合 `#AGPLGPL`、引用要求 `#RequireCitation`
