export type RoleId = 'visitor' | 'developer' | 'maintainer' | 'operator'
export type Decision = 'undecided' | 'keep' | 'merge' | 'remove'
export type BlueprintGroup = 'site' | 'datasite' | 'business'
export type BlueprintKind = 'page' | 'pricing' | 'flow'
export type Sensitivity = 'public' | 'local' | 'internal'
export type AccessLevel = 'view' | 'edit' | 'none'

export interface RoleAccess {
  access: AccessLevel
  note: string
}

export interface BlueprintItem {
  id: string
  kind: BlueprintKind
  group: BlueprintGroup
  title: string
  path: string
  summary: string
  sensitivity: Sensitivity
  roles: Record<RoleId, RoleAccess>
  relatedFlow?: string[]
  relatedPricing?: string[]
  recommendedDecision?: Decision
  auditNote?: string
}

export interface PricingNode {
  id: string
  title: string
  rule: string
  formula?: string
  detail: string
  exceptions?: string[]
  sources: string[]
  sensitivity: Sensitivity
  roles: Record<RoleId, RoleAccess>
  relatedFlow: string[]
  relatedItems?: string[]
  auditNote?: string
}

export interface FlowStage {
  id: string
  order: number
  title: string
  summary: string
  commands: string[]
  outputs: string[]
  sensitivity: Sensitivity
  roles: Record<RoleId, RoleAccess>
  relatedPricing: string[]
  relatedItems?: string[]
  auditNote?: string
}

export interface RoleMeta {
  id: RoleId
  label: string
  summary: string
  scope: string[]
}

export const ROLE_IDS: RoleId[] = ['visitor', 'developer', 'maintainer', 'operator']

export const ROLES: Record<RoleId, RoleMeta> = {
  visitor: {
    id: 'visitor',
    label: '游客',
    summary: '公开只读访客：可浏览主站公开栏目、公开部件目录与选型/价格口径说明；不接触本地报价、支付记录、供应商数据与管理后台。',
    scope: ['主站公开页面', '公开部件目录 public/robopedia/catalog.json', '选型标准与价格口径说明'],
  },
  developer: {
    id: 'developer',
    label: '开发者',
    summary: '本地开发与数据工作台使用者：负责上游同步脚本、建模标准化、选型与本地报价融合、数据契约与本地接口。',
    scope: ['数据站本地工作台（选型/报价/模型/组件注册表）', 'scripts/robopedia 同步与导入脚本', '本地数据契约与 /__robopedia/* 接口'],
  },
  maintainer: {
    id: 'maintainer',
    label: '维护者',
    summary: '团队与品牌数据维护者：负责团队页与成员数据、R2/公开目录发布、组件注册表、供应商红黑榜与合并卫生。',
    scope: ['团队页、成员、校友与时间线', '公开目录导出与 R2 图片发布', '组件注册表、供应商红黑榜、仓库合并卫生'],
  },
  operator: {
    id: 'operator',
    label: '运营',
    summary: '运营与采购负责人：负责活动、招新、赞助、加入与联系入口，以及采购预算、微信对账与供应商花费。',
    scope: ['活动 / 招新 / 赞助 / 加入 / 联系', '采购预算、BOM 与供应商花费', '微信支付对账与教育优惠核对'],
  },
}

export const GROUP_LABELS: Record<BlueprintGroup, string> = {
  site: '主站栏目',
  datasite: '数据站 Robopedia',
  business: '价格与业务流程',
}

export const SENSITIVITY_LABELS: Record<Sensitivity, string> = {
  public: '公开',
  local: '本地私有',
  internal: '内部受保护',
}

export const DECISION_LABELS: Record<Decision, string> = {
  undecided: '未决策',
  keep: '保留',
  merge: '合并',
  remove: '移除',
}

export const ACCESS_LABELS: Record<AccessLevel, string> = {
  view: '查看',
  edit: '编辑',
  none: '不可见',
}

type RoleTuple = [AccessLevel, string]

function m(
  visitor: RoleTuple,
  developer: RoleTuple,
  maintainer: RoleTuple,
  operator: RoleTuple,
): Record<RoleId, RoleAccess> {
  return {
    visitor: { access: visitor[0], note: visitor[1] },
    developer: { access: developer[0], note: developer[1] },
    maintainer: { access: maintainer[0], note: maintainer[1] },
    operator: { access: operator[0], note: operator[1] },
  }
}

const view = (note: string): RoleTuple => ['view', note]
const edit = (note: string): RoleTuple => ['edit', note]
const none = (note: string): RoleTuple => ['none', note]

export const SITE_ITEMS: BlueprintItem[] = [
  {
    id: 'home',
    kind: 'page',
    group: 'site',
    title: '首页',
    path: '/',
    summary: '主站入口：社区定位、品牌视觉、最新动态与主要栏目导流。',
    sensitivity: 'public',
    roles: m(
      view('公开浏览'),
      view('开发预览首页改动'),
      edit('维护品牌视觉与首页内容'),
      view('查看活动与招新入口'),
    ),
    relatedFlow: ['flow-community'],
    recommendedDecision: 'keep',
  },
  {
    id: 'projects',
    kind: 'page',
    group: 'site',
    title: '项目展示',
    path: '/projects',
    summary: 'NEC 开源机器人项目与作品展示，含项目背景、技术要点与仓库链接。',
    sensitivity: 'public',
    roles: m(
      view('公开浏览项目'),
      edit('维护项目数据与展示字段'),
      edit('审核项目内容与品牌一致性'),
      view('了解可对外宣传的项目'),
    ),
    relatedFlow: ['flow-modeling'],
    recommendedDecision: 'keep',
  },
  {
    id: 'events',
    kind: 'page',
    group: 'site',
    title: '活动',
    path: '/events',
    summary: '社区活动、比赛、工作坊与线下聚会信息。',
    sensitivity: 'public',
    roles: m(
      view('公开浏览活动'),
      view('查看活动数据契约'),
      view('查看活动内容'),
      edit('发布与维护活动信息'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'resources',
    kind: 'page',
    group: 'site',
    title: '资源',
    path: '/resources',
    summary: '学习资料、工具链与社区资源汇总入口。',
    sensitivity: 'public',
    roles: m(
      view('公开浏览资源'),
      edit('维护资源清单与链接'),
      edit('审核资源内容'),
      view('查看可推荐资源'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'vendors',
    kind: 'page',
    group: 'site',
    title: '厂商手册',
    path: '/vendors',
    summary: '厂商文档与硬件手册索引，衔接数据站部件目录与选型资料。',
    sensitivity: 'public',
    roles: m(
      view('公开查阅厂商手册索引'),
      edit('维护厂商文档数据'),
      edit('审核厂商资料与引用'),
      view('采购前查阅厂商资料'),
    ),
    relatedPricing: ['price-sources', 'price-priority'],
    recommendedDecision: 'keep',
  },
  {
    id: 'contact',
    kind: 'page',
    group: 'site',
    title: '联系我们',
    path: '/contact',
    summary: '合作、赞助与社区联系入口。',
    sensitivity: 'public',
    roles: m(
      view('公开查看联系方式'),
      view('查看联系页数据'),
      view('查看对外联系人信息'),
      edit('维护对外联系渠道与文案'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'team',
    kind: 'page',
    group: 'site',
    title: '团队',
    path: '/team',
    summary: 'NEC 团队成员、部门与角色展示。',
    sensitivity: 'public',
    roles: m(
      view('公开浏览团队'),
      view('查看成员数据契约'),
      edit('维护成员数据、部门与品牌规范'),
      view('了解团队结构'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'team-member',
    kind: 'page',
    group: 'site',
    title: '成员详情',
    path: '/team/member/:memberId',
    summary: '单个成员的个人介绍与参与项目信息。',
    sensitivity: 'public',
    roles: m(
      view('公开浏览成员主页'),
      view('查看成员数据字段'),
      edit('维护成员详情与头像'),
      view('查看成员信息'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'sponsors',
    kind: 'page',
    group: 'site',
    title: '赞助案例',
    path: '/sponsors',
    summary: '赞助伙伴、合作案例与支持方式展示。',
    sensitivity: 'public',
    roles: m(
      view('公开浏览赞助伙伴'),
      view('查看赞助数据结构'),
      view('审核赞助素材与品牌'),
      edit('维护赞助案例与合作信息'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'alumni',
    kind: 'page',
    group: 'site',
    title: '校友',
    path: '/alumni',
    summary: '毕业成员去向与校友网络。',
    sensitivity: 'public',
    roles: m(
      view('公开浏览校友'),
      view('查看校友数据'),
      edit('维护校友名单与资料'),
      view('了解校友资源'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'timeline',
    kind: 'page',
    group: 'site',
    title: '时间线',
    path: '/timeline',
    summary: '社区发展与重大事件时间线。',
    sensitivity: 'public',
    roles: m(
      view('公开浏览时间线'),
      view('查看时间线数据'),
      edit('维护时间线节点与描述'),
      view('了解社区里程碑'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'engineering',
    kind: 'page',
    group: 'site',
    title: '工程落地',
    path: '/engineering',
    summary: '工程实践记录：从需求、设计到落地复盘的完整过程。',
    sensitivity: 'public',
    roles: m(
      view('公开浏览工程记录'),
      edit('维护工程记录与数据'),
      edit('审核工程内容与品牌'),
      view('了解工程落地案例'),
    ),
    relatedFlow: ['flow-modeling'],
    recommendedDecision: 'keep',
  },
  {
    id: 'team-roster',
    kind: 'page',
    group: 'site',
    title: '招新名册',
    path: '/team/roster',
    summary: '招新阶段的成员/分组名册预览。',
    sensitivity: 'public',
    roles: m(
      view('公开查看名册预览'),
      view('查看名册数据'),
      edit('维护招新名册数据'),
      edit('维护招新名单与分组'),
    ),
    recommendedDecision: 'merge',
  },
  {
    id: 'gallery',
    kind: 'page',
    group: 'site',
    title: '图库',
    path: '/gallery',
    summary: '活动现场、机器人作品与团队照片墙。',
    sensitivity: 'public',
    roles: m(
      view('公开浏览图库'),
      view('查看图片资源'),
      edit('维护图库与图片压缩产物'),
      edit('上传活动图片与说明'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'learning-electronics',
    kind: 'page',
    group: 'site',
    title: '电控学习路径',
    path: '/learning/electronics',
    summary: '从电路基础、单片机到电机驱动的电控学习路线。',
    sensitivity: 'public',
    roles: m(
      view('公开学习'),
      edit('维护学习内容与数据'),
      edit('审核学习内容'),
      view('查看可推广的学习资源'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'learning-quiz',
    kind: 'page',
    group: 'site',
    title: '电控学习测验',
    path: '/learning/electronics/quiz',
    summary: '电控学习路径配套测验，帮助成员巩固知识点。',
    sensitivity: 'public',
    roles: m(
      view('公开答题'),
      edit('维护题库与判分逻辑'),
      edit('审核题目内容'),
      view('查看测验入口'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'updates-electronics-learning',
    kind: 'page',
    group: 'site',
    title: '电控学习路径更新',
    path: '/updates/electronics-learning',
    summary: '电控学习路径的发布记录与更新说明。',
    sensitivity: 'public',
    roles: m(
      view('公开查看更新日志'),
      edit('维护更新记录'),
      edit('审核发布说明'),
      view('查看更新内容'),
    ),
    recommendedDecision: 'merge',
  },
  {
    id: 'learning-detail',
    kind: 'page',
    group: 'site',
    title: '学习内容详情',
    path: '/learning/:slug',
    summary: '按 slug 渲染的学习文章与教程详情页。',
    sensitivity: 'public',
    roles: m(
      view('公开阅读学习内容'),
      edit('维护学习文章数据'),
      edit('审核学习文章'),
      view('查看学习内容'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'docs-technical',
    kind: 'page',
    group: 'site',
    title: '技术文档',
    path: '/docs/technical',
    summary: 'NEC 机器人开发与工程实践技术文档入口。',
    sensitivity: 'public',
    roles: m(
      view('公开阅读技术文档'),
      edit('维护技术文档目录与内容'),
      edit('审核文档发布'),
      view('查看技术文档'),
    ),
    recommendedDecision: 'keep',
    auditNote: 'docs/robopedia-integration.md 部分行号与流程说明已落后于代码，合并梳理时需同步更新。',
  },
  {
    id: 'docs-technical-doc',
    kind: 'page',
    group: 'site',
    title: '技术文档详情',
    path: '/docs/technical/:slug',
    summary: '按 slug 渲染的技术文档正文页。',
    sensitivity: 'public',
    roles: m(
      view('公开阅读文档正文'),
      edit('新增与修订技术文档'),
      edit('审核文档内容'),
      view('查看技术文档正文'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'join',
    kind: 'page',
    group: 'site',
    title: '加入我们',
    path: '/join',
    summary: '招新介绍、加入流程与入口说明。',
    sensitivity: 'public',
    roles: m(
      view('公开了解加入方式'),
      view('查看招新页数据'),
      view('查看招新入口'),
      edit('维护招新文案与流程'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'join-form',
    kind: 'page',
    group: 'site',
    title: '加入申请表',
    path: '/join/form',
    summary: '通过飞书表单提交加入申请的入口页。',
    sensitivity: 'public',
    roles: m(
      view('公开填写申请表'),
      view('查看表单嵌入方式'),
      view('查看表单入口'),
      edit('维护飞书表单配置与说明'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'dashboard',
    kind: 'page',
    group: 'site',
    title: '成员工作台',
    path: '/dashboard',
    summary: '需要登录的成员个人工作台。',
    sensitivity: 'internal',
    roles: m(
      none('需登录，不对游客开放'),
      edit('开发调试工作台功能'),
      edit('维护工作台数据与权限'),
      view('查看运营相关数据'),
    ),
    recommendedDecision: 'keep',
  },
  {
    id: 'admin',
    kind: 'page',
    group: 'site',
    title: '管理后台',
    path: '/admin',
    summary: '受保护的管理后台，用于站点内容与成员管理。',
    sensitivity: 'internal',
    roles: m(
      none('管理员专用，不对游客开放'),
      none('普通开发者不直接访问后台'),
      edit('维护后台权限与内容'),
      view('查看运营后台数据'),
    ),
    recommendedDecision: 'keep',
  },
]

export const DATASITE_ITEMS: BlueprintItem[] = [
  {
    id: 'data-hub',
    kind: 'page',
    group: 'datasite',
    title: '数据站概览',
    path: '/data',
    summary: '数据站总入口：公开目录、选型方法、报价口径与本地工作台导航。',
    sensitivity: 'public',
    roles: m(
      view('公开浏览数据站概览'),
      edit('维护数据站导航与指标'),
      edit('维护数据口径说明'),
      view('了解数据站能力'),
    ),
    relatedFlow: ['flow-community', 'flow-selection'],
    relatedPricing: ['price-data-boundary'],
    recommendedDecision: 'keep',
    auditNote: '/data 与 /robopedia 尚未进入 public/sitemap.xml（目前仅 /vendors），公开入口需在导出流程中补齐。',
  },
  {
    id: 'robopedia-catalog',
    kind: 'page',
    group: 'datasite',
    title: '开源硬件与部件目录',
    path: '/robopedia?tab=catalog',
    summary: '公开部件参数目录，支持筛选、排序与并排对比；本地模式联动实付价与模型下载。',
    sensitivity: 'public',
    roles: m(
      view('公开浏览部件参数'),
      edit('维护目录数据与筛选逻辑'),
      edit('维护公开导出与许可说明'),
      view('采购前检索部件'),
    ),
    relatedFlow: ['flow-modeling', 'flow-community'],
    relatedPricing: ['price-priority', 'price-sources'],
    recommendedDecision: 'keep',
    auditNote: '公开模式下仅 catalog 可用；其余 7 个本地工作台标签（suppliers/wechat/assets/purchases/steps/registry/selection）应对游客隐藏或门禁。本地 loadParts 会剥离 R2 重写的 image_url，PR40 部件图仅在公开模式可见。',
  },
  {
    id: 'robopedia-suppliers',
    kind: 'page',
    group: 'datasite',
    title: '供应商看板与管理',
    path: '/robopedia?tab=suppliers',
    summary: '本地采购供应商分级、花费聚合、红黑榜联动与人工备注。',
    sensitivity: 'local',
    roles: m(
      none('本地采购数据，不对游客开放'),
      view('查看供应商聚合逻辑'),
      edit('维护供应商红黑榜与分级'),
      edit('跟踪供应商花费与复购'),
    ),
    relatedFlow: ['flow-suppliers'],
    relatedPricing: ['price-supplier-stage', 'price-red-black', 'price-procurement-groups'],
    recommendedDecision: 'keep',
  },
  {
    id: 'robopedia-wechat',
    kind: 'page',
    group: 'datasite',
    title: '支付与教育优惠',
    path: '/robopedia?tab=wechat',
    summary: '微信支付记录对账（已确认/待确认/退款）与教育优惠价对比。',
    sensitivity: 'local',
    roles: m(
      none('微信支付明细，不对游客开放'),
      view('查看对账数据结构'),
      view('查看教育优惠口径'),
      edit('核对支付记录与教育优惠'),
    ),
    relatedFlow: ['flow-reconcile'],
    relatedPricing: ['price-paid-benchmark', 'price-sources'],
    recommendedDecision: 'merge',
    auditNote: '教育优惠对比与报价库存在重叠，建议合并口径；公开模式下 WechatPaymentView 未做本地数据门禁会触发开发接口原始报错，需补降级处理。',
  },
  {
    id: 'robopedia-assets',
    kind: 'page',
    group: 'datasite',
    title: 'NEC 自有设备与参数',
    path: '/robopedia?tab=assets',
    summary: '已购设备资产、参数与关联订单证据。',
    sensitivity: 'local',
    roles: m(
      none('自有设备数据，不对游客开放'),
      edit('维护资产参数与关联'),
      edit('维护设备台账'),
      view('查看设备资产'),
    ),
    relatedFlow: ['flow-modeling', 'flow-budget'],
    recommendedDecision: 'merge',
    auditNote: '自有设备台账与供应商看板、教育优惠表存在字段重叠（NecAssets 教育优惠表），建议合并去重后保留单一设备视图。',
  },
  {
    id: 'robopedia-purchases',
    kind: 'page',
    group: 'datasite',
    title: '带图采购明细',
    path: '/robopedia?tab=purchases',
    summary: '本地淘宝机器人采购明细与图片、订单实付与商品货值。',
    sensitivity: 'local',
    roles: m(
      none('采购明细，不对游客开放'),
      view('查看采购明细字段'),
      view('查看采购记录'),
      edit('核对采购明细与花费'),
    ),
    relatedFlow: ['flow-budget'],
    relatedPricing: ['price-procurement-groups'],
    recommendedDecision: 'merge',
    auditNote: '带图采购明细与供应商看板数据重叠，建议合并为统一采购视图，保留本页作为订单行下钻。',
  },
  {
    id: 'robopedia-steps',
    kind: 'page',
    group: 'datasite',
    title: '模型与零件管理',
    path: '/robopedia?tab=steps',
    summary: 'STEP 模型目录、零件文件与来源追溯。',
    sensitivity: 'local',
    roles: m(
      none('本地模型文件，不对游客开放'),
      edit('维护 STEP 模型目录'),
      edit('审核模型来源与关联'),
      view('查看模型资产'),
    ),
    relatedFlow: ['flow-modeling'],
    recommendedDecision: 'keep',
  },
  {
    id: 'robopedia-registry',
    kind: 'page',
    group: 'datasite',
    title: 'AI 组件库',
    path: '/robopedia?tab=registry',
    summary: '统一组件注册表：部件、设备、模型、采购项与家族关系统一检索。',
    sensitivity: 'local',
    roles: m(
      none('本地组件注册表，不对游客开放'),
      edit('维护组件数据契约'),
      edit('维护组件注册表与别名'),
      view('查看组件信息'),
    ),
    relatedFlow: ['flow-modeling'],
    recommendedDecision: 'keep',
  },
  {
    id: 'robopedia-selection',
    kind: 'page',
    group: 'datasite',
    title: '选型标准与 MJCF 建模',
    path: '/robopedia?tab=selection',
    summary: '按电压、总线、扭矩、质量与预算做执行器选型，并生成参数模型与 BOM。',
    sensitivity: 'local',
    roles: m(
      none('选型工作台依赖本地参数快照'),
      edit('维护选型规则与建模逻辑'),
      view('查看选型标准'),
      view('按预算评估候选'),
    ),
    relatedFlow: ['flow-selection'],
    relatedPricing: ['price-verdict', 'price-budget', 'price-gap-fill'],
    recommendedDecision: 'keep',
    auditNote: '选型页默认预算为空时，无价执行器不会因缺价进入 conditional（可能 pass）；页面“无报价记为待复核”的提示需与实际判定对齐。',
  },
  {
    id: 'robopedia-quotes',
    kind: 'page',
    group: 'datasite',
    title: '报价库与选型预算补位',
    path: '/robopedia-quotes',
    summary: '本地报价汇总、官方缺价补位模拟与实付折扣学习参考。',
    sensitivity: 'local',
    roles: m(
      none('本地报价库，不对游客开放'),
      edit('维护报价索引与补位模拟'),
      view('查看报价口径'),
      edit('核对报价与预算'),
    ),
    relatedFlow: ['flow-quotes', 'flow-budget'],
    relatedPricing: ['price-priority', 'price-gap-fill', 'price-reliability', 'price-local-sim', 'price-paid-benchmark'],
    recommendedDecision: 'keep',
    auditNote: '与支付/教育优惠页口径部分重叠，建议以本页作为报价与学习参考主入口；页面直接读取 /.robopedia/local_quotes.json，仅开发服务器可用。',
  },
  {
    id: 'public-catalog',
    kind: 'page',
    group: 'datasite',
    title: '公开部件目录文件',
    path: 'public/robopedia/catalog.json',
    summary: '可公开的 427 个部件参数目录，供数据站公开浏览与社区复用。',
    sensitivity: 'public',
    roles: m(
      view('公开读取'),
      edit('生成与校验公开目录'),
      edit('发布公开目录与许可声明'),
      view('查看公开目录'),
    ),
    relatedFlow: ['flow-community'],
    relatedPricing: ['price-data-boundary'],
    recommendedDecision: 'keep',
  },
  {
    id: 'local-api',
    kind: 'page',
    group: 'datasite',
    title: '本地数据接口',
    path: '/__robopedia/*',
    summary: 'Vite 开发服务器提供的本地只读接口（目录、报价、分析、模型），生产构建不包含本地数据。',
    sensitivity: 'local',
    roles: m(
      none('本地接口仅在开发环境可用'),
      edit('维护接口实现与数据格式'),
      view('查看接口输出'),
      view('查看本地数据状态'),
    ),
    relatedFlow: ['flow-sync', 'flow-quotes'],
    relatedPricing: ['price-data-boundary'],
    recommendedDecision: 'keep',
  },
  {
    id: 'local-data',
    kind: 'page',
    group: 'datasite',
    title: '本地私有数据目录',
    path: '.robopedia/*.json',
    summary: '本地生成的报价、微信支付、供应商与快照数据，不入 git、不进入生产构建。',
    sensitivity: 'local',
    roles: m(
      none('本机私有数据'),
      edit('生成本地数据与索引'),
      view('核对本地数据边界'),
      view('查看采购与对账数据'),
    ),
    relatedFlow: ['flow-sync', 'flow-quotes', 'flow-reconcile'],
    relatedPricing: ['price-data-boundary'],
    recommendedDecision: 'keep',
  },
]

export const PRICING_NODES: PricingNode[] = [
  {
    id: 'price-priority',
    title: '官方目录价优先',
    rule: '目录存在官方参考价时优先使用官方价；本地报价不覆盖已有官方价。',
    formula: 'effectiveUnitPriceCny = catalogPrice_cny ?? localQuotePrice',
    detail:
      'evaluateActuator 先读取 part.price_cny，再回退 specs.price_cny；两者都缺失时才使用 localPrices[part.id]。RobopediaQuotesPage 的补位模拟把 localPrices 传入 selectActuators，用于观察缺价部件结论变化。',
    exceptions: ['目录价必须为有限正数；null 表示未公布，不当作 0。'],
    sources: ['src/lib/robopedia/standards.ts', 'src/pages/RobopediaQuotesPage.tsx'],
    sensitivity: 'public',
    roles: m(
      view('公开选型规则'),
      edit('维护价格优先级实现'),
      view('确认公开口径'),
      view('了解报价口径'),
    ),
    relatedFlow: ['flow-selection', 'flow-quotes'],
    relatedItems: ['robopedia-selection', 'robopedia-quotes'],
  },
  {
    id: 'price-gap-fill',
    title: '本地报价仅补缺价',
    rule: '本地报价只给官方未定价部件补位：officialUnpricedPartIds 标记缺价，localPrices 只在这些部件上生效。',
    formula: 'officialUnpricedPartIds = 官方 price_cny 与 specs.price_cny 均缺失的部件 ID',
    detail:
      '本地报价索引 meta.officialUnpricedPartIds 列出缺价部件；页面提供“只补官方缺价”过滤，查看可靠补位记录。本地报价不会写回公开目录。',
    sources: ['src/pages/RobopediaQuotesPage.tsx', 'scripts/robopedia/import_local_quotes.py'],
    sensitivity: 'local',
    roles: m(
      none('本地补位数据不对游客开放'),
      edit('维护补位索引生成'),
      view('查看补位口径'),
      view('查看补位结果'),
    ),
    relatedFlow: ['flow-quotes', 'flow-selection'],
    relatedItems: ['robopedia-quotes', 'robopedia-selection'],
  },
  {
    id: 'price-reliability',
    title: 'reliableForBudget 预算准入',
    rule: '只有 reliableForBudget=true 的报价可进入自动补位与预算计算；存疑记录仅作参考展示。',
    detail:
      '报价记录带 reliableForBudget 标志：本地单件单价与通过小计校验的付款单价为可靠；发票总额、数量未核或均摊价不可靠。界面会对不可靠记录标注“不进自动预算”。',
    sources: ['src/pages/RobopediaQuotesPage.tsx', 'scripts/robopedia/import_local_quotes.py'],
    sensitivity: 'local',
    roles: m(
      none('本地报价可靠性数据'),
      edit('维护可靠性判定'),
      view('查看预算准入口径'),
      edit('核对报价可靠性'),
    ),
    relatedFlow: ['flow-quotes', 'flow-reconcile'],
    relatedItems: ['robopedia-quotes', 'robopedia-wechat'],
  },
  {
    id: 'price-verdict',
    title: '选型结论 pass / conditional / reject',
    rule: '任一检查 fail → reject；存在 unknown 或 warn → conditional；全部 pass → pass。缺价格仅在设置了单价上限或总预算时记 unknown → conditional；未设预算约束时缺价不阻断选型。',
    detail:
      'evaluateActuator 检查 voltage、bus、tau_rated、tau_peak、speed_rated、mass、price、budget 等项；未公布值一律记 null 并视为未知，不用 0 或峰值冒充。价格检查只在 maxUnitPriceCny 或 budgetCny 存在时触发，默认选型页预算为空时无价部件仍可 pass，需按“待复核”人工确认。',
    exceptions: ['价格 unknown 只在 maxUnitPriceCny / budgetCny 有值时参与 verdict。'],
    sources: ['src/lib/robopedia/standards.ts', 'src/lib/robopedia/types.ts'],
    sensitivity: 'public',
    roles: m(
      view('公开选型标准'),
      edit('维护判定与评分逻辑'),
      view('确认口径'),
      view('了解选型结论'),
    ),
    relatedFlow: ['flow-selection'],
    relatedItems: ['robopedia-selection'],
    auditNote: 'RobopediaLabPage 默认预算为空，无价执行器可能显示 pass；页面“无报价记为待复核”的文案与实际判定不一致，需修正。',
  },
  {
    id: 'price-budget',
    title: '预算口径：单价 = 预算 / 数量',
    rule: '总预算均摊为单价上限：maxUnitPriceCny = budgetCny / qty；总价以 effectiveUnitPriceCny × qty 校核。',
    formula: 'maxUnitPriceCny = budgetCny / qty；totalPriceCny = effectiveUnitPriceCny × qty',
    detail:
      'RobopediaQuotesPage 模拟表单由总预算与数量推导 maxUnitPriceCny 与 budgetCny，分别触发单价上限与总价预算检查；数量默认为 1。',
    sources: ['src/pages/RobopediaQuotesPage.tsx', 'src/lib/robopedia/standards.ts'],
    sensitivity: 'public',
    roles: m(
      view('公开预算规则'),
      edit('维护预算检查逻辑'),
      view('查看预算口径'),
      edit('按预算评估采购'),
    ),
    relatedFlow: ['flow-budget', 'flow-selection'],
    relatedItems: ['robopedia-quotes', 'robopedia-selection'],
  },
  {
    id: 'price-local-sim',
    title: '本地报价模拟与结论迁移',
    rule: '同一组条件分别以“仅目录价”和“目录价+本地报价”运行 selectActuators，对比每个部件 verdict 变化。',
    detail:
      '本地报价可能让缺价件从 conditional 变为 pass，也可能因报价超预算变为 reject。页面展示 changes 列表，证明本地报价只影响模拟，不改变公开目录。',
    sources: ['src/pages/RobopediaQuotesPage.tsx'],
    sensitivity: 'local',
    roles: m(
      none('本地模拟不对游客开放'),
      edit('维护模拟逻辑'),
      view('查看模拟结果'),
      view('了解本地报价影响'),
    ),
    relatedFlow: ['flow-quotes', 'flow-selection'],
    relatedItems: ['robopedia-quotes'],
  },
  {
    id: 'price-paid-benchmark',
    title: '实付 vs 标价基准（isUnitPaidRecord）',
    rule: '仅明确单件实付单价进入基准：taobao_order 的 priceKind="淘宝实付单价" 且 reliable；payment_record 的 priceKind="单价" 且 reliable。发票总额与均摊价排除。',
    formula: 'paidToListRatio = medianPaidCny / officialPriceCny',
    detail:
      'learning.ts 的 comparePaidVsCatalog 按 partId 归集样本并取中位数（抗异常值），要求目录有官方价；同时输出 min/max 区间与样本数。feishu_paid 记录不进入该基准。',
    exceptions: ['isUnitPaidRecord 只认 taobao_order 与 payment_record，其余来源（含 feishu_paid）不参与折扣率。'],
    sources: ['src/lib/robopedia/learning.ts', 'src/lib/robopedia/learning.test.ts'],
    sensitivity: 'local',
    roles: m(
      none('历史实付数据不对游客开放'),
      edit('维护基准算法与测试'),
      view('查看学习参考口径'),
      edit('核对实付与标价差异'),
    ),
    relatedFlow: ['flow-reconcile', 'flow-quotes'],
    relatedItems: ['robopedia-quotes', 'robopedia-wechat'],
  },
  {
    id: 'price-sources',
    title: '报价来源类型（9 类）',
    rule: 'sourceType 区分本地表格、微信文件/群聊、付款记录、飞书已支付/报价、淘宝实付、教育优惠与 BOM 参考价。',
    detail:
      'SOURCE_LABELS：local_sheet 本地表格、wechat_file 微信报价文件、wechat_quote 微信群聊报价、payment_record 付款/报销记录、feishu_paid 飞书已支付记录、feishu_quote 飞书报价/BOM、taobao_order 淘宝实付、robopedia_offer 教育/赞助优惠、bom_reference BOM 参考价。',
    exceptions: ['feishu_paid / feishu_quote 仅通过 extraQuoteJsonPaths 额外导入；报价页直接读取本地 /.robopedia/local_quotes.json（仅开发服务器可用）。'],
    sources: [
      'src/pages/RobopediaQuotesPage.tsx',
      'scripts/robopedia/import_local_quotes.py',
      'scripts/robopedia/import_feishu_tables.py',
      'scripts/robopedia/build_taobao_dataset.py',
    ],
    sensitivity: 'public',
    roles: m(
      view('公开来源分类口径'),
      edit('维护导入脚本与来源映射'),
      view('查看来源口径'),
      edit('核对报价来源'),
    ),
    relatedFlow: ['flow-quotes', 'flow-reconcile'],
    relatedItems: ['robopedia-quotes', 'vendors'],
  },
  {
    id: 'price-procurement-groups',
    title: '采购域分组',
    rule: '采购明细按 hardware / mechanical / embedded / vision / equipment 五组归类。',
    detail:
      'GROUP_LABELS：硬件电子、机械结构、嵌入式与主控、视觉与雷达、工具与仪器。供应商看板与采购明细按此聚合花费与订单。',
    sources: ['src/lib/robopedia/suppliers.ts'],
    sensitivity: 'public',
    roles: m(
      view('公开采购分类'),
      view('查看分组数据'),
      view('查看采购口径'),
      edit('维护采购分组与花费'),
    ),
    relatedFlow: ['flow-suppliers', 'flow-budget'],
    relatedItems: ['robopedia-suppliers', 'robopedia-purchases'],
  },
  {
    id: 'price-supplier-stage',
    title: '供应商四级分级',
    rule: '黑榜 → risk；下单 ≥4 次，或复购且货值 ≥¥2,000 → core；下单 ≥2 次 → repeat；否则 backup。',
    detail:
      'STAGE_META 定义核心优选 / 稳定复购 / 备选观察 / 风险关注；支持手动 stageOverride 覆盖默认分级，并保留备注、标签、评分与置顶。',
    sources: ['src/lib/robopedia/suppliers.ts', 'src/pages/robopedia/SupplierBoardView.tsx'],
    sensitivity: 'local',
    roles: m(
      none('供应商分级数据不对游客开放'),
      view('查看分级算法'),
      edit('维护供应商分级与覆盖'),
      edit('按分级管理供应商'),
    ),
    relatedFlow: ['flow-suppliers'],
    relatedItems: ['robopedia-suppliers'],
  },
  {
    id: 'price-red-black',
    title: 'RoboWiki 红黑榜风险联动',
    rule: '店铺名命中黑榜 → 默认风险关注；红榜只记录不降级。',
    detail:
      'resolveRedBlack 先精确匹配店铺名，再按中文 ≥3 字、英文 ≥5 字做包含匹配；匹配结果随供应商看板展示并参与默认分级。',
    sources: ['src/lib/robopedia/suppliers.ts'],
    sensitivity: 'local',
    roles: m(
      none('红黑榜本地数据'),
      view('查看匹配逻辑'),
      edit('维护红黑榜与风险标记'),
      view('查看风险供应商'),
    ),
    relatedFlow: ['flow-suppliers'],
    relatedItems: ['robopedia-suppliers'],
  },
  {
    id: 'price-data-boundary',
    title: '公开与本地数据边界',
    rule: 'public/robopedia/catalog.json（427 个部件）可公开；.robopedia/*.json 仅本机私有；/__robopedia/* 为本地开发接口，生产构建不含本地报价/订单/支付数据。',
    detail:
      '公开目录仅含目录参数、不加载上游产品图；本地接口由 Vite 开发服务器提供，接口不可用时页面降级为公开模式。搜索引擎不索引内部工作台。',
    sources: [
      'public/robopedia/catalog.json',
      'scripts/robopedia/export_public_catalog.mjs',
      'vite.config.ts',
      'src/components/robopedia/LocalDataNotice.tsx',
    ],
    sensitivity: 'public',
    roles: m(
      view('公开浏览公开数据'),
      edit('维护数据边界与导出'),
      edit('审核发布内容与隐私'),
      view('确认运营数据边界'),
    ),
    relatedFlow: ['flow-community', 'flow-sync'],
    relatedItems: ['public-catalog', 'local-data', 'local-api', 'data-hub'],
  },
]

export const FLOW_STAGES: FlowStage[] = [
  {
    id: 'flow-sync',
    order: 1,
    title: '上游同步',
    summary: '从上游 RoboWiki 同步代码与数据快照，作为建模、选型与导出的输入。',
    commands: ['pnpm robopedia:sync', 'pnpm robopedia:sync:code', 'pnpm robopedia:sync:data'],
    outputs: ['.robopedia/snapshot/（本地快照，不入 git）'],
    sensitivity: 'local',
    roles: m(
      none('上游同步仅在本地开发环境运行'),
      edit('执行同步脚本并维护快照'),
      view('查看同步状态'),
      none('运营不直接操作同步'),
    ),
    relatedPricing: ['price-data-boundary'],
    relatedItems: ['local-api', 'local-data'],
  },
  {
    id: 'flow-modeling',
    order: 2,
    title: '建模与标准化',
    summary: '构建部件库、STEP 模型目录、MJCF 参数建模与统一组件注册表，统一“参数—模型—组件”口径。',
    commands: ['pnpm robopedia:build-local', 'pnpm robopedia:steps', 'pnpm robopedia:registry'],
    outputs: ['部件库与组件注册表（.robopedia/ 本地）', 'STEP 目录与 MJCF 建模输入', 'public/robopedia/catalog.json（公开导出）'],
    sensitivity: 'local',
    roles: m(
      none('本地建模数据不对游客开放'),
      edit('维护建模脚本与数据契约'),
      edit('维护组件注册表与模型关联'),
      view('查看模型与部件能力'),
    ),
    relatedPricing: ['price-priority', 'price-data-boundary'],
    relatedItems: ['robopedia-steps', 'robopedia-registry', 'robopedia-catalog', 'engineering'],
  },
  {
    id: 'flow-selection',
    order: 3,
    title: '选型与初筛',
    summary: '按电压档位、总线、额定/峰值扭矩、质量、来源等级与预算运行 selectActuators，输出 pass / conditional / reject。',
    commands: ['pnpm robopedia:build-local', 'pnpm dev → /robopedia?tab=selection'],
    outputs: ['SelectionResult（recommended / conditional / rejected）', '预算内候选清单与检查明细'],
    sensitivity: 'public',
    roles: m(
      view('查看公开选型标准'),
      edit('维护选型规则与界面'),
      view('查看选型标准'),
      view('按预算查看候选'),
    ),
    relatedPricing: ['price-verdict', 'price-budget', 'price-gap-fill'],
    relatedItems: ['robopedia-selection'],
  },
  {
    id: 'flow-quotes',
    order: 4,
    title: '本地报价融合',
    summary: '导入本地表格、微信报价、飞书报价/已支付与淘宝实付，归一化为报价索引并标注可靠性与官方缺价补位。',
    commands: ['pnpm robopedia:quotes', 'pnpm robopedia:quotes:feishu', 'pnpm robopedia:taobao'],
    outputs: ['.robopedia/local_quotes.json（本地私有）', 'officialUnpricedPartIds 与 localPrices 补位映射'],
    sensitivity: 'local',
    roles: m(
      none('本地报价数据不对游客开放'),
      edit('维护报价导入与归一化'),
      view('查看报价口径'),
      edit('核对报价来源与预算'),
    ),
    relatedPricing: ['price-priority', 'price-gap-fill', 'price-reliability', 'price-sources', 'price-paid-benchmark'],
    relatedItems: ['robopedia-quotes'],
    auditNote: 'feishu_paid / feishu_quote 仅通过 extraQuoteJsonPaths 导入；报价页读取 /.robopedia/local_quotes.json（仅开发服务器可用），生产构建不包含这些数据。',
  },
  {
    id: 'flow-budget',
    order: 5,
    title: '预算与采购',
    summary: '用选型与报价结果生成 BOM / 参数模型 BOM，按预算与数量校核单价并落到采购明细。',
    commands: ['pnpm robopedia:build-local', 'pnpm dev → /robopedia-quotes 模拟', 'pnpm dev → /robopedia?tab=purchases'],
    outputs: ['ParametricModel.bom（BomLine、knownCny、unpricedLineCount）', '采购明细与花费聚合'],
    sensitivity: 'local',
    roles: m(
      none('采购与预算数据不对游客开放'),
      view('查看 BOM 数据结构'),
      view('查看采购口径'),
      edit('维护采购预算与明细'),
    ),
    relatedPricing: ['price-budget', 'price-local-sim', 'price-procurement-groups'],
    relatedItems: ['robopedia-quotes', 'robopedia-purchases', 'robopedia-selection'],
  },
  {
    id: 'flow-reconcile',
    order: 6,
    title: '对账与实付学习',
    summary: '分析微信支付记录（已确认/待确认/退款），通过 WechatPaymentView 核对教育优惠价，并将单件实付与官方标价做中位数基准。',
    commands: ['pnpm robopedia:wechat', 'pnpm dev → /robopedia?tab=wechat'],
    outputs: ['.robopedia/wechat_analysis.json（本地）', 'PaidPriceBenchmark（medianPaidCny、paidToListRatio）'],
    sensitivity: 'local',
    roles: m(
      none('支付与对账数据不对游客开放'),
      view('查看对账数据结构'),
      view('查看教育优惠口径'),
      edit('执行支付对账与优惠核对'),
    ),
    relatedPricing: ['price-paid-benchmark', 'price-reliability', 'price-sources'],
    relatedItems: ['robopedia-wechat', 'robopedia-quotes'],
  },
  {
    id: 'flow-suppliers',
    order: 7,
    title: '供应商分级与红黑榜',
    summary: '按订单数、复购与货值给供应商分级（核心优选/稳定复购/备选观察/风险关注），联动 RoboWiki 红黑榜与人工备注。',
    commands: ['pnpm robopedia:taobao', 'pnpm dev → /robopedia?tab=suppliers'],
    outputs: ['SupplierSummary 与供应商看板 CSV', '红黑榜命中与分级结果'],
    sensitivity: 'local',
    roles: m(
      none('供应商数据不对游客开放'),
      view('查看聚合与分级逻辑'),
      edit('维护红黑榜与供应商分级'),
      edit('跟踪供应商花费与复购'),
    ),
    relatedPricing: ['price-supplier-stage', 'price-red-black', 'price-procurement-groups'],
    relatedItems: ['robopedia-suppliers'],
  },
  {
    id: 'flow-community',
    order: 8,
    title: '公开导出与社区共享',
    summary: '导出不含本地隐私的公开目录与组件数据，上传部件图到 CDN，供社区与主站公开页面消费。',
    commands: ['pnpm robopedia:export-public', 'pnpm robopedia:upload-images'],
    outputs: ['public/robopedia/catalog.json（427 个部件）', 'CDN 部件图与公开数据站'],
    sensitivity: 'public',
    roles: m(
      view('公开浏览数据站与目录'),
      edit('维护公开导出脚本'),
      edit('发布公开目录与 CDN 图片'),
      view('查看公开数据成果'),
    ),
    relatedPricing: ['price-data-boundary'],
    relatedItems: ['robopedia-catalog', 'public-catalog', 'data-hub'],
    auditNote: '公开部件图依赖 R2 重写；本地 loadParts 会剥离 specs.image_url，PR40 图片仅在公开模式可见；/data 与 /robopedia 尚未进入 public/sitemap.xml，导出流程需补齐。',
  },
]

function pricingNodeToItem(node: PricingNode): BlueprintItem {
  return {
    id: node.id,
    kind: 'pricing',
    group: 'business',
    title: node.title,
    path: node.sources[0] ?? node.id,
    summary: node.rule,
    sensitivity: node.sensitivity,
    roles: node.roles,
    relatedFlow: node.relatedFlow,
    recommendedDecision: 'keep',
  }
}

function flowStageToItem(stage: FlowStage): BlueprintItem {
  return {
    id: stage.id,
    kind: 'flow',
    group: 'business',
    title: `${stage.order}. ${stage.title}`,
    path: stage.commands[0] ?? stage.id,
    summary: stage.summary,
    sensitivity: stage.sensitivity,
    roles: stage.roles,
    relatedPricing: stage.relatedPricing,
    recommendedDecision: 'keep',
  }
}

export const BUSINESS_ITEMS: BlueprintItem[] = [
  ...PRICING_NODES.map(pricingNodeToItem),
  ...FLOW_STAGES.map(flowStageToItem),
]

export const BLUEPRINT_ITEMS: BlueprintItem[] = [
  ...SITE_ITEMS,
  ...DATASITE_ITEMS,
  ...BUSINESS_ITEMS,
]

export const PRICING_BY_ID: Record<string, PricingNode> = Object.fromEntries(
  PRICING_NODES.map((node) => [node.id, node]),
)

export const FLOW_BY_ID: Record<string, FlowStage> = Object.fromEntries(
  FLOW_STAGES.map((stage) => [stage.id, stage]),
)

export const ITEM_BY_ID: Record<string, BlueprintItem> = Object.fromEntries(
  BLUEPRINT_ITEMS.map((item) => [item.id, item]),
)

export const EXCLUDED_ROUTES: Array<{ path: string; reason: string }> = [
  { path: '/learning', reason: '重定向路由：/learning → /learning/embedded' },
  { path: '/docs/:category/:subcategory/:slug', reason: '文档动态路由：由 DocumentPage 按文档目录统一承载' },
  { path: '/docs/:category', reason: '文档动态路由：按分类目录由 DocumentPage 承载' },
  { path: '/docs/:category/:slug', reason: '文档动态路由：由 DocumentPage 承载' },
  { path: '*', reason: '404 兜底路由' },
  { path: '/blueprint', reason: '本人工梳理页自身，不纳入站点栏目决策' },
]
