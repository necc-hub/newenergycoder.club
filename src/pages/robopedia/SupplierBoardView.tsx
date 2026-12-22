import { useMemo, useState } from 'react'
import {
  Award,
  BarChart3,
  ChevronRight,
  Download,
  ExternalLink,
  Filter,
  KanbanSquare,
  Pin,
  Search,
  Star,
  Table2,
  X,
} from 'lucide-react'
import {
  GROUP_LABELS,
  STAGE_META,
  aggregateSuppliers,
  buildSupplierDashboard,
  buildSupplierListCsv,
  filterAndSortSuppliers,
  type CatalogPart,
  type ProcurementGroup,
  type SupplierSortKey,
  type SupplierStage,
  type SupplierSummary,
  type SupplierUserMeta,
  type TaobaoDataset,
} from '@/lib/robopedia'
import { GROUP_BADGE, PartSpecsPanel, ProductImage, formatCny } from './shared'

const META_STORAGE_KEY = 'nec-robopedia-supplier-meta-v1'

function loadSavedMeta(): Record<string, SupplierUserMeta> {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Record<string, SupplierUserMeta>) : {}
  } catch {
    return {}
  }
}

function stageBadgeClass(stage: SupplierStage): string {
  switch (stage) {
    case 'core':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
    case 'repeat':
      return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
    case 'risk':
      return 'bg-red-500/15 text-red-300 border-red-500/40'
    default:
      return 'bg-zinc-800 text-zinc-300 border-zinc-700'
  }
}

export default function SupplierBoardView({
  dataset,
  onModelPart,
}: {
  dataset: TaobaoDataset
  onModelPart: (part: CatalogPart, overridePriceCny?: number) => void
}) {
  const [metaMap, setMetaMap] = useState<Record<string, SupplierUserMeta>>(loadSavedMeta)
  const [group, setGroup] = useState<ProcurementGroup | 'all'>('all')
  const [stageFilter, setStageFilter] = useState<SupplierStage | 'all'>('all')
  const [subcategory, setSubcategory] = useState('')
  const [redBlackFilter, setRedBlackFilter] = useState<'all' | '红榜' | '黑榜'>('all')
  const [onlyRepeat, setOnlyRepeat] = useState(false)
  const [minOrders, setMinOrders] = useState('')
  const [keyword, setKeyword] = useState('')
  const [sortBy, setSortBy] = useState<SupplierSortKey>('totalGoodsCny')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [viewMode, setViewMode] = useState<'board' | 'table'>('board')
  const [tagFilter, setTagFilter] = useState('')
  const [selectedShop, setSelectedShop] = useState<string | null>(null)
  const [expandedPartKey, setExpandedPartKey] = useState<string | null>(null)
  const [tagDraft, setTagDraft] = useState('')

  const saveMeta = (next: Record<string, SupplierUserMeta>) => {
    setMetaMap(next)
    try {
      localStorage.setItem(META_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore quota errors in private mode
    }
  }

  const updateMeta = (shopName: string, patch: Partial<SupplierUserMeta>) => {
    const prev = metaMap[shopName] || {}
    const merged = { ...prev, ...patch }
    saveMeta({ ...metaMap, [shopName]: merged })
  }

  const allSuppliers = useMemo(
    () => aggregateSuppliers(dataset.lines, dataset.redBlack, metaMap),
    [dataset.lines, dataset.redBlack, metaMap],
  )
  const dashboard = useMemo(() => buildSupplierDashboard(allSuppliers), [allSuppliers])

  const filter = useMemo(
    () => ({
      group,
      stage: stageFilter,
      subcategory: subcategory || undefined,
      redBlack: redBlackFilter,
      onlyRepeat,
      minPurchaseCount: minOrders ? Number(minOrders) : undefined,
      keyword,
      tag: tagFilter || undefined,
    }),
    [group, stageFilter, subcategory, redBlackFilter, onlyRepeat, minOrders, keyword, tagFilter],
  )

  const filteredSuppliers = useMemo(
    () => filterAndSortSuppliers(allSuppliers, filter, sortBy, sortDir),
    [allSuppliers, filter, sortBy, sortDir],
  )

  const allTags = useMemo(() => {
    const s = new Set<string>()
    for (const meta of Object.values(metaMap)) {
      for (const t of meta.tags || []) s.add(t)
    }
    return [...s].sort()
  }, [metaMap])

  const filteredSummary = useMemo(() => {
    const names = new Set(filteredSuppliers.map((s) => s.shopName))
    const lines = dataset.lines.filter((l) => names.has(l.shopName) && (group === 'all' || l.group === group))
    const goods = lines.reduce((sum, l) => sum + (l.lineGoodsCny || 0), 0)
    return { lineCount: lines.length, goodsCny: Math.round(goods * 100) / 100 }
  }, [filteredSuppliers, dataset.lines, group])

  const trendData = useMemo(() => {
    const filtered = dataset.lines.filter((l) => group === 'all' || l.group === group)
    const map = new Map<string, { goods: number; orders: Set<string> }>()
    for (const l of filtered) {
      const m = (l.orderDay || '').slice(0, 7)
      if (!m) continue
      const rec = map.get(m) || { goods: 0, orders: new Set<string>() }
      rec.goods += l.lineGoodsCny || 0
      rec.orders.add(l.orderId)
      map.set(m, rec)
    }
    const rows = [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, v]) => ({ month, goods: Math.round(v.goods * 100) / 100, orders: v.orders.size }))
    const maxGoods = Math.max(1, ...rows.map((r) => r.goods))
    return { rows, maxGoods }
  }, [dataset.lines, group])

  const selectedSupplier = useMemo(
    () => allSuppliers.find((s) => s.shopName === selectedShop) || null,
    [allSuppliers, selectedShop],
  )

  const selectedOrders = useMemo(() => {
    if (!selectedSupplier) return []
    return dataset.orders.filter((o) => o.shopName === selectedSupplier.shopName)
  }, [dataset.orders, selectedSupplier])

  const subcategoryOptions = useMemo(() => {
    const entries = Object.entries(dataset.subcategories).filter(
      ([, info]) => group === 'all' || info.group === group,
    )
    return entries.sort((a, b) => a[1].label.localeCompare(b[1].label))
  }, [dataset.subcategories, group])

  const exportCsv = (rows: SupplierSummary[], namePrefix: string) => {
    const csv = '﻿' + buildSupplierListCsv(rows)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${namePrefix}-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const stageColumns: SupplierStage[] = ['core', 'repeat', 'backup', 'risk']

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: '机器人相关供应商', value: dashboard.supplierCount, sub: `复购供应商 ${dashboard.repeatSupplierCount} 家（${dashboard.repeatSupplierRatioPct}%）` },
          { label: '累计复购下单次数', value: dashboard.totalRepurchaseOrders, sub: `同款追加购买 ${dashboard.totalRepeatItemEvents} 次` },
          { label: '复购供应商占比', value: `${dashboard.repeatSupplierRatioPct}%`, sub: `近90天活跃供应商 ${dashboard.active90dCount} 家` },
          { label: '机器人商品货值', value: formatCny(dashboard.totalGoodsCny), sub: `商品行口径，不含关闭/退款单` },
          { label: 'Top10 采购集中度', value: `${dashboard.top10SpendSharePct}%`, sub: `前 10 家供应商货值占比` },
          { label: '红黑榜命中', value: `${dashboard.redListCount} / ${dashboard.blackListCount}`, sub: '红榜数 / 黑榜数（匿名参考信号）' },
        ].map((c) => (
          <div key={c.label} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3.5">
            <div className="text-xs text-zinc-400">{c.label}</div>
            <div className="mt-1.5 font-mono text-xl font-semibold text-zinc-100">{c.value}</div>
            <div className="mt-1 text-[11px] leading-snug text-zinc-500">{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 lg:col-span-8 lg:grid-cols-5">
          <button
            onClick={() => {
              setGroup('all')
              setSubcategory('')
            }}
            className={`rounded-lg border p-3 text-left transition ${
              group === 'all'
                ? 'border-cyan-500/50 bg-cyan-500/10'
                : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
            }`}
          >
            <div className="text-xs font-medium text-zinc-200">全部机器人域</div>
            <div className="mt-1 font-mono text-lg font-semibold text-cyan-200">{dashboard.supplierCount}</div>
            <div className="text-[10px] text-zinc-500">{formatCny(dashboard.totalGoodsCny)}</div>
          </button>
          {dashboard.groupStats.map((gs) => (
            <button
              key={gs.group}
              onClick={() => {
                setGroup(gs.group)
                setSubcategory('')
              }}
              className={`rounded-lg border p-3 text-left transition ${
                group === gs.group
                  ? 'border-cyan-500/50 bg-cyan-500/10'
                  : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
              }`}
            >
              <div className="text-xs font-medium text-zinc-200">{gs.label}</div>
              <div className="mt-1 font-mono text-lg font-semibold text-zinc-100">{gs.supplierCount} 家</div>
              <div className="text-[10px] text-zinc-500">
                货值 {formatCny(gs.goodsCny)} · 复购 {gs.repeatSupplierCount} 家
              </div>
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3 lg:col-span-4">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-zinc-300">
            <BarChart3 className="h-3.5 w-3.5 text-cyan-400" />
            月度机器人商品货值趋势（{group === 'all' ? '全部域' : GROUP_LABELS[group]}）
          </div>
          <div className="flex h-24 items-end gap-1">
            {trendData.rows.map((r) => (
              <div
                key={r.month}
                title={`${r.month}：${formatCny(r.goods)}，${r.orders} 笔订单`}
                className="group relative flex flex-1 flex-col items-center justify-end"
              >
                <div
                  style={{ height: `${Math.max(3, Math.round((r.goods / trendData.maxGoods) * 72))}px` }}
                  className="w-full rounded-t bg-cyan-500/40 transition group-hover:bg-cyan-400/80"
                />
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between font-mono text-[9px] text-zinc-500">
            <span>{trendData.rows[0]?.month || '-'}</span>
            <span>{trendData.rows[Math.floor(trendData.rows.length / 2)]?.month || ''}</span>
            <span>{trendData.rows[trendData.rows.length - 1]?.month || '-'}</span>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
            <Filter className="h-3.5 w-3.5 text-cyan-400" />
            <span>
              当前筛选出 <strong className="font-mono text-cyan-300">{filteredSuppliers.length}</strong> 家供应商，
              {filteredSummary.lineCount} 行商品，筛选货值 <strong className="font-mono text-cyan-300">{formatCny(filteredSummary.goodsCny)}</strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-md border border-zinc-700 p-0.5">
              <button
                onClick={() => setViewMode('board')}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs ${
                  viewMode === 'board' ? 'bg-cyan-500/20 text-cyan-200' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <KanbanSquare className="h-3.5 w-3.5" /> 看板
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs ${
                  viewMode === 'table' ? 'bg-cyan-500/20 text-cyan-200' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" /> 列表
              </button>
            </div>
            <button
              onClick={() => exportCsv(filteredSuppliers, 'NEC机器人供应商清单')}
              className="inline-flex items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/20"
            >
              <Download className="h-3.5 w-3.5" /> 导出供应商 CSV
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-8">
          <div>
            <label className="mb-1 block text-[11px] text-zinc-400">管理阶段</label>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value as SupplierStage | 'all')}
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-100"
            >
              <option value="all">全部阶段</option>
              {stageColumns.map((st) => (
                <option key={st} value={st}>
                  {STAGE_META[st].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-zinc-400">细分类目</label>
            <select
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-100"
            >
              <option value="">全部细分类目</option>
              {subcategoryOptions.map(([k, info]) => (
                <option key={k} value={k}>
                  {info.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-zinc-400">红黑榜信号</label>
            <select
              value={redBlackFilter}
              onChange={(e) => setRedBlackFilter(e.target.value as 'all' | '红榜' | '黑榜')}
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-100"
            >
              <option value="all">不限</option>
              <option value="红榜">仅红榜</option>
              <option value="黑榜">仅黑榜</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-zinc-400">复购筛选</label>
            <label className="flex h-[30px] items-center gap-2 rounded-md border border-zinc-800 bg-zinc-950 px-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={onlyRepeat}
                onChange={(e) => setOnlyRepeat(e.target.checked)}
                className="accent-cyan-500"
              />
              仅看复购店铺
            </label>
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-zinc-400">最少购买单数</label>
            <input
              type="number"
              min={0}
              value={minOrders}
              onChange={(e) => setMinOrders(e.target.value)}
              placeholder="不限"
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-zinc-400">排序指标</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SupplierSortKey)}
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-100"
            >
              <option value="totalGoodsCny">货值最高</option>
              <option value="repurchaseCount">复购次数最多</option>
              <option value="purchaseCount">购买单数最多</option>
              <option value="repeatItemKindCount">同款复购款数最多</option>
              <option value="avgOrderGoodsCny">客单价最高</option>
              <option value="lastOrderDay">最近下单</option>
              <option value="rating">手动评分最高</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-zinc-400">排序方向</label>
            <button
              onClick={() => setSortDir(sortDir === 'desc' ? 'asc' : 'desc')}
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-200 hover:border-cyan-500"
            >
              {sortDir === 'desc' ? '降序 ↓' : '升序 ↑'}
            </button>
          </div>
          <div>
            <label className="mb-1 block text-[11px] text-zinc-400">搜索店铺 / 商品 / 备注 / 标签</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-2 h-3.5 w-3.5 text-zinc-500" />
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="如 达妙、螺丝、铝型材、立创..."
                className="w-full rounded-md border border-zinc-800 bg-zinc-950 py-1.5 pl-7 pr-2 text-xs text-zinc-100 placeholder:text-zinc-600"
              />
            </div>
          </div>
        </div>

        {allTags.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-zinc-500">自定义标签：</span>
            {allTags.map((t) => (
              <button
                key={t}
                onClick={() => setTagFilter(tagFilter === t ? '' : t)}
                className={`rounded-full border px-2 py-0.5 ${
                  tagFilter === t
                    ? 'border-cyan-500 bg-cyan-500/20 text-cyan-200'
                    : 'border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-md border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-[11px] text-zinc-500">
        <span className="font-medium text-zinc-400">指标口径说明：</span>
        <span>购买次数 = 含该店机器人商品的有效订单数（剔除交易关闭/已取消/整行退款成功）。</span>
        <span>复购次数 = 购买次数 − 1（首次之后的下单次数）；同款复购款数 = 跨订单买过 ≥2 次的商品款数。</span>
        <span>金额默认用「商品货值 = 成交单价 × 数量」避免混买零食等非机器人商品污染统计；整单实付在详情中另列。</span>
        <span>默认阶段规则：{STAGE_META.core.desc} → 核心优选；黑榜自动进风险关注，可手动调整（保存在本机浏览器）。</span>
      </div>

      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stageColumns.map((st) => {
            const colItems = filteredSuppliers.filter((s) => s.stage === st)
            const colGoods = colItems.reduce((sum, s) => sum + s.totalGoodsCny, 0)
            return (
              <div key={st} className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/30">
                <div className="flex items-center justify-between border-b border-zinc-800 px-3.5 py-3">
                  <div className="flex items-center gap-2">
                    <span className={`rounded border px-2 py-0.5 text-xs font-medium ${stageBadgeClass(st)}`}>
                      {STAGE_META[st].label}
                    </span>
                    <span className="font-mono text-xs text-zinc-400">{colItems.length} 家</span>
                  </div>
                  <span className="font-mono text-xs text-zinc-500">{formatCny(Math.round(colGoods))}</span>
                </div>
                <div className="max-h-[780px] space-y-3 overflow-y-auto p-3">
                  {colItems.length === 0 && (
                    <div className="py-10 text-center text-xs text-zinc-600">该阶段暂无匹配供应商</div>
                  )}
                  {colItems.slice(0, 120).map((s) => (
                    <SupplierCard
                      key={s.shopName}
                      supplier={s}
                      onOpen={() => setSelectedShop(s.shopName)}
                      onStageChange={(next) => updateMeta(s.shopName, { stageOverride: next })}
                      onPinToggle={() => updateMeta(s.shopName, { pinned: !s.meta.pinned })}
                    />
                  ))}
                  {colItems.length > 120 && (
                    <p className="text-center text-[11px] text-zinc-500">
                      该列共 {colItems.length} 家，仅展示前 120 家，可搜索或切换「列表」查看全部。
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-900/40">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-900 text-zinc-400">
              <tr>
                <th className="px-3 py-2.5 font-medium">供应商 / 主营域</th>
                <th className="px-2 py-2.5 font-medium">购买次数</th>
                <th className="px-2 py-2.5 font-medium">复购次数</th>
                <th className="px-2 py-2.5 font-medium">同款复购款数</th>
                <th className="px-2 py-2.5 font-medium">商品货值</th>
                <th className="px-2 py-2.5 font-medium">客单价</th>
                <th className="px-2 py-2.5 font-medium">最近下单</th>
                <th className="px-2 py-2.5 font-medium">阶段 / 信号</th>
                <th className="px-3 py-2.5 font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {filteredSuppliers.slice(0, 400).map((s) => (
                <tr key={s.shopName} className="hover:bg-zinc-800/30">
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2.5">
                      <ProductImage
                        localSrc={s.topItems[0]?.imageLocal}
                        remoteSrc={s.topItems[0]?.imageRemote}
                        alt={s.topItems[0]?.title || s.shopName}
                        className="h-9 w-9"
                        enablePreview={false}
                      />
                      <div>
                        <div className="flex items-center gap-1.5 font-medium text-zinc-100">
                          {s.meta.pinned && <Pin className="h-3 w-3 text-cyan-400" />}
                          {s.shopName}
                        </div>
                        <div className="mt-0.5 flex flex-wrap gap-1">
                          {s.groups.map((g) => (
                            <span key={g} className={`rounded border px-1 text-[10px] ${GROUP_BADGE[g]}`}>
                              {GROUP_LABELS[g]}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-2 py-2 font-mono text-zinc-200">{s.purchaseCount}</td>
                  <td className="px-2 py-2 font-mono">
                    <span className={s.repurchaseCount > 0 ? 'text-cyan-300' : 'text-zinc-500'}>
                      {s.repurchaseCount}
                    </span>
                    <span className="ml-1 text-[10px] text-zinc-500">
                      ({s.purchaseCount ? Math.round((s.repurchaseCount / s.purchaseCount) * 100) : 0}%)
                    </span>
                  </td>
                  <td className="px-2 py-2 font-mono text-zinc-200">{s.repeatItemKindCount}</td>
                  <td className="px-2 py-2 font-mono text-zinc-100">{formatCny(s.totalGoodsCny)}</td>
                  <td className="px-2 py-2 font-mono text-zinc-300">{formatCny(s.avgOrderGoodsCny)}</td>
                  <td className="px-2 py-2 font-mono text-zinc-400">{s.lastOrderDay}</td>
                  <td className="px-2 py-2">
                    <div className="flex flex-wrap gap-1">
                      <span className={`rounded border px-1.5 py-0.5 text-[10px] ${stageBadgeClass(s.stage)}`}>
                        {STAGE_META[s.stage].label}
                      </span>
                      {s.redBlack && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] ${
                            s.redBlack.listing === '红榜'
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-red-500/15 text-red-300'
                          }`}
                        >
                          {s.redBlack.listing}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <button
                      onClick={() => setSelectedShop(s.shopName)}
                      className="inline-flex items-center gap-0.5 rounded border border-zinc-700 px-2 py-1 text-cyan-300 hover:border-cyan-500"
                    >
                      详情 <ChevronRight className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredSuppliers.length > 400 && (
            <p className="p-3 text-center text-xs text-zinc-500">仅展示前 400 行，导出 CSV 可获得全部筛选结果。</p>
          )}
        </div>
      )}

      {selectedSupplier && (
        <div className="fixed inset-0 z-[80] flex justify-end bg-black/60 backdrop-blur-sm" onClick={() => setSelectedShop(null)}>
          <div
            className="h-full w-full max-w-2xl overflow-y-auto border-l border-zinc-800 bg-zinc-950 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold text-zinc-100">{selectedSupplier.shopName}</h3>
                  <span className={`rounded border px-2 py-0.5 text-xs ${stageBadgeClass(selectedSupplier.stage)}`}>
                    {STAGE_META[selectedSupplier.stage].label}
                  </span>
                  {selectedSupplier.redBlack && (
                    <span
                      title={selectedSupplier.redBlack.reason}
                      className={`rounded px-2 py-0.5 text-xs ${
                        selectedSupplier.redBlack.listing === '红榜'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-red-500/15 text-red-300'
                      }`}
                    >
                      红黑榜·{selectedSupplier.redBlack.listing}
                    </span>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                  {selectedSupplier.shopUrl ? (
                    <a href={selectedSupplier.shopUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-cyan-400 hover:underline">
                      打开淘宝店铺 <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span>无店铺主页链接</span>
                  )}
                  <span>
                    首单 {selectedSupplier.firstOrderDay} · 最近 {selectedSupplier.lastOrderDay} · 活跃 {selectedSupplier.activeMonths} 个月
                  </span>
                </div>
              </div>
              <button onClick={() => setSelectedShop(null)} className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center sm:grid-cols-4">
              {[
                ['购买次数', `${selectedSupplier.purchaseCount} 单`],
                ['复购次数', `${selectedSupplier.repurchaseCount} 次`],
                ['复购率', `${Math.round((selectedSupplier.repurchaseCount / selectedSupplier.purchaseCount) * 100)}%`],
                ['同款复购款数', `${selectedSupplier.repeatItemKindCount} 款`],
                ['商品件数合计', `${selectedSupplier.totalQuantity} 件`],
                ['机器人商品货值', formatCny(selectedSupplier.totalGoodsCny)],
                ['整单实付合计', formatCny(selectedSupplier.totalOrderPaidCny)],
                ['平均客单价', formatCny(selectedSupplier.avgOrderGoodsCny)],
              ].map(([label, val]) => (
                <div key={label} className="rounded-md border border-zinc-800 bg-zinc-900/50 p-2.5">
                  <div className="text-[11px] text-zinc-500">{label}</div>
                  <div className="mt-1 font-mono text-sm font-semibold text-zinc-100">{val}</div>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-zinc-500">
              注：「整单实付合计」为该店每笔有效订单的整单 actualFee 求和，含订单运费与可能的非机器人混购商品；「商品货值」仅汇总已识别为机器人相关商品行的单价×数量。
            </p>

            <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-900/40 p-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">管理阶段（可手动覆盖自动规则）</label>
                  <select
                    value={selectedSupplier.meta.stageOverride || ''}
                    onChange={(e) =>
                      updateMeta(selectedSupplier.shopName, {
                        stageOverride: (e.target.value || undefined) as SupplierStage | undefined,
                      })
                    }
                    className="w-full rounded border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-xs text-zinc-100"
                  >
                    <option value="">自动（默认：{STAGE_META[selectedSupplier.defaultStage].label}）</option>
                    {stageColumns.map((st) => (
                      <option key={st} value={st}>
                        {STAGE_META[st].label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">内部评分</label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((r) => (
                      <button
                        key={r}
                        onClick={() =>
                          updateMeta(selectedSupplier.shopName, {
                            rating: selectedSupplier.meta.rating === r ? 0 : r,
                          })
                        }
                        className="rounded p-1 hover:bg-zinc-800"
                        title={`评 ${r} 星`}
                      >
                        <Star
                          className={`h-5 w-5 ${
                            r <= (selectedSupplier.meta.rating || 0) ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <label className="mb-1 block text-xs text-zinc-400">自定义标签（如：达妙代理 / 交期快 / 可开票 / 弹簧质量好）</label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(selectedSupplier.meta.tags || []).map((t) => (
                    <span key={t} className="inline-flex items-center gap-1 rounded bg-cyan-500/15 px-2 py-0.5 text-xs text-cyan-200">
                      {t}
                      <button
                        onClick={() =>
                          updateMeta(selectedSupplier.shopName, {
                            tags: (selectedSupplier.meta.tags || []).filter((x) => x !== t),
                          })
                        }
                        className="text-cyan-400 hover:text-white"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    value={tagDraft}
                    onChange={(e) => setTagDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && tagDraft.trim()) {
                        const t = tagDraft.trim()
                        const nextTags = Array.from(new Set([...(selectedSupplier.meta.tags || []), t]))
                        updateMeta(selectedSupplier.shopName, { tags: nextTags })
                        setTagDraft('')
                      }
                    }}
                    placeholder="输入后回车添加"
                    className="w-36 rounded border border-zinc-700 bg-zinc-950 px-2 py-1 text-xs text-zinc-100"
                  />
                </div>
              </div>

              <div className="mt-3">
                <label className="mb-1 block text-xs text-zinc-400">管理备注（自动保存在本机 localStorage）</label>
                <textarea
                  value={selectedSupplier.meta.note || ''}
                  onChange={(e) => updateMeta(selectedSupplier.shopName, { note: e.target.value })}
                  rows={2}
                  placeholder="记录对接人、开票要求、质量反馈、下次采购注意事项..."
                  className="w-full rounded border border-zinc-700 bg-zinc-950 p-2 text-xs text-zinc-100 placeholder:text-zinc-600"
                />
              </div>

              {selectedSupplier.redBlack && (
                <div className="mt-3 rounded border border-amber-500/20 bg-amber-500/5 p-2.5 text-xs text-amber-100/90">
                  <div className="font-medium text-amber-200">
                    RoboWiki《红黑榜》匿名评价（{selectedSupplier.redBlack.shopType || selectedSupplier.redBlack.listing}，仅供参考）
                  </div>
                  <p className="mt-1 leading-relaxed">{selectedSupplier.redBlack.reason || '无详细理由'}</p>
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {selectedSupplier.subcategoryBreakdown.map((b) => (
                <span key={b.subcategory} className="rounded bg-zinc-900 px-2 py-1 text-[11px] text-zinc-300 ring-1 ring-zinc-800">
                  {dataset.subcategories[b.subcategory]?.label || b.subcategory} · {b.orderCount} 单 / {formatCny(b.goodsCny)}
                </span>
              ))}
            </div>

            <h4 className="mt-5 mb-2 flex items-center gap-1.5 text-sm font-semibold text-zinc-200">
              <Award className="h-4 w-4 text-cyan-400" /> 商品明细与复购（共 {selectedSupplier.items.length} 款）
            </h4>
            <div className="space-y-3">
              {selectedSupplier.items.map((it) => {
                const partKey = `${selectedSupplier.shopName}::${it.itemKey}`
                return (
                  <div key={it.itemKey} className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-3">
                    <div className="flex gap-3">
                      <ProductImage
                        localSrc={it.imageLocal}
                        remoteSrc={it.imageRemote}
                        alt={it.title}
                        className="h-16 w-16"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <a
                            href={it.itemUrl || undefined}
                            target="_blank"
                            rel="noreferrer"
                            className={`text-sm font-medium hover:text-cyan-300 ${it.itemUrl ? 'text-zinc-100' : 'text-zinc-200'}`}
                          >
                            {it.title}
                          </a>
                          {it.orderCount >= 2 && (
                            <span className="shrink-0 rounded bg-cyan-500/15 px-2 py-0.5 text-[11px] font-medium text-cyan-300">
                              复购 ×{it.orderCount} 次
                            </span>
                          )}
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                          {it.skuText && it.skuText !== '暂无' ? `规格：${it.skuText} · ` : ''}
                          均价 {formatCny(it.avgUnitPriceCny)}
                          {it.minUnitPriceCny !== it.maxUnitPriceCny && it.minUnitPriceCny !== null
                            ? `（区间 ${formatCny(it.minUnitPriceCny)}~${formatCny(it.maxUnitPriceCny)}）`
                            : ''}{' '}
                          · 累计 {it.quantity} 件 · 货值 {formatCny(it.totalGoodsCny)}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500">
                          <span>最近购买 {it.lastOrderDay}</span>
                          <div className="flex gap-2">
                            {it.sampleLine.matchedPart && (
                              <button
                                onClick={() => setExpandedPartKey(expandedPartKey === partKey ? null : partKey)}
                                className="rounded border border-cyan-500/30 px-2 py-0.5 text-cyan-300 hover:bg-cyan-500/10"
                              >
                                {expandedPartKey === partKey ? '收起参数' : '匹配参数/比价'}
                              </button>
                            )}
                            {it.sampleLine.matchedPart?.category === 'actuator' && (
                              <button
                                onClick={() =>
                                  onModelPart(it.sampleLine.matchedPart!, it.avgUnitPriceCny || undefined)
                                }
                                className="rounded border border-emerald-500/30 px-2 py-0.5 text-emerald-300 hover:bg-emerald-500/10"
                              >
                                按均价建模
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    {expandedPartKey === partKey && it.sampleLine.matchedPart && (
                      <div className="mt-2.5">
                        <PartSpecsPanel
                          part={it.sampleLine.matchedPart}
                          paidUnitPrice={it.avgUnitPriceCny}
                          onModelPart={(p) => onModelPart(p, it.avgUnitPriceCny || undefined)}
                        />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            <h4 className="mt-5 mb-2 text-sm font-semibold text-zinc-200">有效订单记录（{selectedOrders.length} 笔）</h4>
            <div className="overflow-x-auto rounded-lg border border-zinc-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-900 text-zinc-400">
                  <tr>
                    <th className="px-2.5 py-2 font-medium">日期</th>
                    <th className="px-2.5 py-2 font-medium">订单号</th>
                    <th className="px-2.5 py-2 font-medium">机器人行数</th>
                    <th className="px-2.5 py-2 font-medium">机器人货值</th>
                    <th className="px-2.5 py-2 font-medium">整单实付</th>
                    <th className="px-2.5 py-2 font-medium">状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {selectedOrders.map((o) => (
                    <tr key={o.orderId}>
                      <td className="px-2.5 py-1.5 font-mono text-zinc-300">{o.orderDay}</td>
                      <td className="px-2.5 py-1.5 font-mono text-[11px] text-zinc-400">{o.orderId}</td>
                      <td className="px-2.5 py-1.5 font-mono text-zinc-200">{o.roboticsLineCount}</td>
                      <td className="px-2.5 py-1.5 font-mono text-zinc-200">{formatCny(o.roboticsGoodsCny)}</td>
                      <td className="px-2.5 py-1.5 font-mono text-zinc-200">{formatCny(o.orderActualFeeCny)}</td>
                      <td className="px-2.5 py-1.5 text-zinc-400">{o.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function SupplierCard({
  supplier: s,
  onOpen,
  onStageChange,
  onPinToggle,
}: {
  supplier: SupplierSummary
  onOpen: () => void
  onStageChange: (st: SupplierStage) => void
  onPinToggle: () => void
}) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950/90 p-3 transition hover:border-zinc-700">
      <div className="flex items-start justify-between gap-2">
        <button onClick={onOpen} className="min-w-0 text-left">
          <div className="truncate text-sm font-semibold text-zinc-100 hover:text-cyan-200">{s.shopName}</div>
          <div className="mt-1 flex flex-wrap gap-1">
            {s.groups.map((g) => (
              <span key={g} className={`rounded border px-1 text-[10px] ${GROUP_BADGE[g]}`}>
                {GROUP_LABELS[g]}
              </span>
            ))}
            {s.redBlack && (
              <span
                className={`rounded px-1 text-[10px] ${
                  s.redBlack.listing === '红榜' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                }`}
              >
                {s.redBlack.listing}
              </span>
            )}
          </div>
        </button>
        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={onPinToggle}
            title={s.meta.pinned ? '取消置顶' : '置顶供应商'}
            className={`rounded p-1 ${s.meta.pinned ? 'bg-cyan-500/20 text-cyan-300' : 'text-zinc-500 hover:text-zinc-200'}`}
          >
            <Pin className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded bg-zinc-900/80 py-1.5">
          <div className="text-[10px] text-zinc-500">购买</div>
          <div className="font-mono text-sm font-semibold text-zinc-100">{s.purchaseCount} 次</div>
        </div>
        <div className="rounded bg-zinc-900/80 py-1.5">
          <div className="text-[10px] text-zinc-500">复购</div>
          <div className={`font-mono text-sm font-semibold ${s.repurchaseCount > 0 ? 'text-cyan-300' : 'text-zinc-500'}`}>
            {s.repurchaseCount} 次
          </div>
        </div>
        <div className="rounded bg-zinc-900/80 py-1.5">
          <div className="text-[10px] text-zinc-500">货值</div>
          <div className="font-mono text-xs font-semibold text-zinc-200">{formatCny(s.totalGoodsCny)}</div>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-4 gap-1.5">
        {s.topItems.slice(0, 4).map((it) => (
          <button
            key={it.itemKey}
            onClick={onOpen}
            title={`${it.title}\n买过 ${it.orderCount} 次订单 · 累计 ${it.quantity} 件`}
            className="group relative overflow-hidden rounded-md"
          >
            <ProductImage
              localSrc={it.imageLocal}
              remoteSrc={it.imageRemote}
              alt={it.title}
              className="h-14 w-full"
              enablePreview={false}
            />
            <span
              className={`absolute bottom-0 right-0 rounded-tl px-1 text-[9px] font-mono ${
                it.orderCount >= 2 ? 'bg-cyan-500 text-zinc-950 font-bold' : 'bg-black/70 text-zinc-300'
              }`}
            >
              {it.orderCount >= 2 ? `×${it.orderCount}次` : `×${it.quantity}`}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 whitespace-nowrap text-[10px] text-zinc-500">
        <span>
          同款复购 <span className="font-mono text-zinc-300">{s.repeatItemKindCount}</span> 款 · 共 {s.totalQuantity} 件
        </span>
        <span className="shrink-0">{s.lastOrderDay.slice(5)}</span>
      </div>

      {Boolean((s.meta.tags && s.meta.tags.length > 0) || s.meta.note || (s.meta.rating || 0) > 0) && (
        <div className="mt-2 space-y-1 border-t border-zinc-900 pt-2 text-[11px]">
          {s.meta.tags && s.meta.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {s.meta.tags.map((t) => (
                <span key={t} className="rounded bg-cyan-500/10 px-1.5 text-[10px] text-cyan-300">
                  {t}
                </span>
              ))}
            </div>
          )}
          {s.meta.note && <p className="line-clamp-2 text-zinc-400">{s.meta.note}</p>}
          {(s.meta.rating || 0) > 0 && (
            <div className="font-mono text-[10px] text-amber-300">{'★'.repeat(s.meta.rating || 0)}</div>
          )}
        </div>
      )}

      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-zinc-800/80 pt-2.5">
        <select
          value={s.stage}
          onChange={(e) => onStageChange(e.target.value as SupplierStage)}
          title="调整看板阶段（写入本机浏览器存储）"
          className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-1 text-[11px] text-zinc-300"
        >
          {(Object.keys(STAGE_META) as SupplierStage[]).map((st) => (
            <option key={st} value={st}>
              移至：{STAGE_META[st].label}
            </option>
          ))}
        </select>
        <button
          onClick={onOpen}
          className="inline-flex items-center gap-0.5 text-xs text-cyan-300 hover:text-cyan-200"
        >
          详情管理 <ChevronRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  )
}
