import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ExternalLink, RefreshCw, Tags } from 'lucide-react'
import SEO from '@/components/SEO'
import { selectActuators, type CatalogPart, type LocalQuotePrice, type VoltageClass } from '@/lib/robopedia'
import { comparePaidVsCatalog, summarizePaidReferences } from '@/lib/robopedia/learning'

interface LocalQuoteRecord {
  id: string
  sourceType: string
  partId: string | null
  name: string
  modelSpec: string | null
  priceCny: number
  priceKind: string
  quantity: number | null
  vendor: string | null
  quotedAt: string | null
  dateBasis: string
  url: string | null
  sourceFile: string
  sheetName: string | null
  rowNo: number | null
  note: string | null
  warning: string | null
  reliableForBudget: boolean
  matchMethod: string
}

interface LocalQuotesPayload {
  meta: {
    generatedAt: string
    filesRead: number
    fileLabels: string[]
    totalQuotes: number
    bySourceType: Record<string, number>
    linkedQuotes: number
    distinctPartsWithReliableQuote: number
    officialUnpricedPartsCovered: number
    officialUnpricedPartIds: string[]
  }
  localPrices: Record<string, LocalQuotePrice>
  learning?: {
    paidGroups?: Array<{
      group: string
      label: string
      goodsCny: number
      lineCount: number
      orderCount: number
      medianUnitPriceCny: number | null
    }>
    paidRange?: { min: string; max: string } | null
    roboticsGoodsCny?: number
  }
  quotes: LocalQuoteRecord[]
}

const fieldClass =
  'w-full rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-sm text-zinc-100 focus:border-cyan-500 focus:outline-none'

const SOURCE_LABELS: Record<string, string> = {
  local_sheet: '本地表格',
  wechat_file: '微信报价文件',
  wechat_quote: '微信群聊报价',
  payment_record: '付款/报销记录',
  feishu_paid: '飞书已支付记录',
  feishu_quote: '飞书报价/BOM',
  taobao_order: '淘宝实付',
  robopedia_offer: '教育/赞助优惠',
  bom_reference: 'BOM 参考价',
}

const DATE_BASIS_LABELS: Record<string, string> = {
  order_date: '下单日期',
  excel_serial_date: 'Excel日期',
  invoice_date: '开票日期',
  sheet_date_column: '表内日期',
  chat_date: '消息日期',
  config_date: '指定日期',
  file_name: '文件名日期',
  file_mtime: '文件修改日',
  offer: '活动起期',
  bom_fetched_at: 'BOM抓取日',
  bom: 'BOM日期',
}

export default function RobopediaQuotesPage() {
  const [data, setData] = useState<LocalQuotesPayload | null>(null)
  const [parts, setParts] = useState<CatalogPart[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [sourceFilter, setSourceFilter] = useState('')
  const [keyword, setKeyword] = useState('')
  const [onlyLinked, setOnlyLinked] = useState(false)
  const [onlyGapFill, setOnlyGapFill] = useState(false)
  const [onlyPaid, setOnlyPaid] = useState(false)

  const [simVoltage, setSimVoltage] = useState<VoltageClass>(48)
  const [simMinRated, setSimMinRated] = useState('8')
  const [simBudget, setSimBudget] = useState('6000')
  const [simQty, setSimQty] = useState('6')

  useEffect(() => {
    let alive = true
    setLoading(true)
    Promise.all([
      fetch(`/.robopedia/local_quotes.json?ts=${Date.now()}`).then(async (r) => {
        if (!r.headers.get('content-type')?.includes('json')) throw new Error('未找到 .robopedia/local_quotes.json')
        return r.json()
      }),
      fetch('/__robopedia/parts').then((r) => r.json()),
    ])
      .then(([q, p]) => {
        if (!alive) return
        if (!q || !q.meta || !Array.isArray(q.quotes) || !Array.isArray(p)) {
          throw new Error('本地报价或部件快照格式不正确，请先执行导入命令')
        }
        setData(q)
        setParts(p)
        setError(null)
      })
      .catch((e) => {
        if (alive) setError(e instanceof Error ? e.message : String(e))
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [reloadKey])

  const partsById = useMemo(() => new Map(parts.map((p) => [p.id, p])), [parts])
  const gapSet = useMemo(() => new Set(data?.meta.officialUnpricedPartIds ?? []), [data])

  const filteredQuotes = useMemo(() => {
    if (!data) return []
    const kw = keyword.trim().toLowerCase()
    return data.quotes.filter((q) => {
      if (sourceFilter && q.sourceType !== sourceFilter) return false
      if (onlyLinked && !q.partId) return false
      if (onlyGapFill && !(q.partId && gapSet.has(q.partId) && q.reliableForBudget)) return false
      if (onlyPaid && !['taobao_order', 'payment_record', 'feishu_paid'].includes(q.sourceType)) return false
      if (kw) {
        const hay = `${q.name} ${q.modelSpec ?? ''} ${q.vendor ?? ''} ${q.sourceFile} ${q.partId ?? ''}`.toLowerCase()
        if (!hay.includes(kw)) return false
      }
      return true
    })
  }, [data, sourceFilter, keyword, onlyLinked, onlyGapFill, onlyPaid, gapSet])

  const benchmarks = useMemo(() => (data ? comparePaidVsCatalog(parts, data.quotes) : []), [data, parts])
  const paidSummary = useMemo(() => (data ? summarizePaidReferences(data.quotes) : null), [data])

  const simulation = useMemo(() => {
    if (!data || parts.length === 0) return null
    const budget = Number(simBudget)
    const qty = Math.max(1, Number(simQty) || 1)
    const rated = simMinRated.trim() ? Number(simMinRated) : undefined
    const base = {
      voltageClass: simVoltage,
      minRatedTorqueNm: Number.isFinite(rated) ? rated : undefined,
      maxUnitPriceCny: Number.isFinite(budget) && simBudget.trim() !== '' ? budget / qty : undefined,
      budgetCny: Number.isFinite(budget) && simBudget.trim() !== '' ? budget : undefined,
      qty,
    }
    const withoutLocal = selectActuators(parts, base)
    const withLocal = selectActuators(parts, { ...base, localPrices: data.localPrices })
    const beforeById = new Map(withoutLocal.recommended.concat(withoutLocal.conditional, withoutLocal.rejected).map((e) => [e.part.id, e.verdict]))
    const changes: Array<{ id: string; model: string; from: string; to: string; localLabel: string; localPrice: number }> = []
    for (const ev of withLocal.recommended.concat(withLocal.conditional, withLocal.rejected)) {
      const from = beforeById.get(ev.part.id)
      if (from && from !== ev.verdict) {
        changes.push({
          id: ev.part.id,
          model: String(ev.part.model || ev.part.id),
          from,
          to: ev.verdict,
          localLabel: ev.metrics.priceSourceLabel || '本地报价',
          localPrice: ev.metrics.effectiveUnitPriceCny || 0,
        })
      }
    }
    return { withoutLocal, withLocal, changes }
  }, [data, parts, simVoltage, simMinRated, simBudget, simQty])

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <SEO title="本地报价库与预算补位" description="NEC 本地表格、采购记录与优惠报价汇总及选型预算补位。" noindex />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
              <Link to="/" className="inline-flex items-center gap-1 hover:text-cyan-300">
                <ArrowLeft className="h-3.5 w-3.5" /> 官网首页
              </Link>
              <Link to="/robopedia" className="text-cyan-300/90 hover:text-cyan-200">
                进入选型与供应商工作台 →
              </Link>
            </div>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">本地报价库与选型预算补位</h1>
            <p className="mt-1 text-sm text-zinc-400">
              数据只来自本机真实表格、订单快照与上游公开优惠 · 不入库到 git · 官方参考价优先，本地报价只在官方缺价时补位
            </p>
          </div>
          {data && (
            <button
              onClick={() => setReloadKey((k) => k + 1)}
              className="inline-flex items-center gap-1.5 rounded-md border border-zinc-700 px-3 py-2 text-xs text-zinc-200 hover:border-cyan-500 hover:text-cyan-200"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> 重新读取报价文件
            </button>
          )}
        </div>

        {loading && <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-10 text-center text-zinc-400">读取本地报价中…</div>}

        {!loading && error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-100">
            <p className="font-semibold">本地报价尚未生成或开发接口不可用：{error}</p>
            <p className="mt-3 text-zinc-300">在本机开发环境生成后刷新本页（生产构建不会包含任何本地报价数据）：</p>
            <pre className="mt-2 overflow-x-auto rounded bg-zinc-950 p-3 font-mono text-xs text-cyan-200">pnpm robopedia:quotes{"\n"}pnpm dev --host 127.0.0.1 --port 5199</pre>
          </div>
        )}

        {!loading && data && (
          <>
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/5 p-3.5">
                <div className="text-xs text-cyan-300/90">报价记录总数</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-cyan-100">{data.meta.totalQuotes}</div>
                <div className="mt-0.5 text-[11px] text-zinc-500">{data.meta.filesRead} 个本地表格文件</div>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3.5">
                <div className="text-xs text-zinc-400">本地表格报价</div>
                <div className="mt-1 font-mono text-2xl font-semibold">{data.meta.bySourceType.local_sheet || 0}</div>
                <div className="mt-0.5 text-[11px] text-zinc-500">含教育折扣、低配/高配单价</div>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3.5">
                <div className="text-xs text-zinc-400">已严格关联目录部件</div>
                <div className="mt-1 font-mono text-2xl font-semibold">{data.meta.linkedQuotes}</div>
                <div className="mt-0.5 text-[11px] text-zinc-500">可靠报价覆盖 {data.meta.distinctPartsWithReliableQuote} 个部件</div>
              </div>
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3.5">
                <div className="text-xs text-emerald-300">补位官方未报价部件</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-emerald-200">{data.meta.officialUnpricedPartsCovered}</div>
                <div className="mt-0.5 text-[11px] text-zinc-500">原来 price_cny 为 null</div>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3.5">
                <div className="text-xs text-zinc-400">微信报价文件 / 付款记录</div>
                <div className="mt-1 font-mono text-2xl font-semibold">
                  {data.meta.bySourceType.wechat_file || 0} <span className="text-sm text-zinc-500">/ {data.meta.bySourceType.payment_record || 0}</span>
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-500">报价表/PDF · 实付与发票金额</div>
              </div>
              <div className="rounded-lg border border-sky-500/25 bg-sky-500/5 p-3.5">
                <div className="text-xs text-sky-300">飞书云表（实时拉取）</div>
                <div className="mt-1 font-mono text-2xl font-semibold text-sky-100">
                  {(data.meta.bySourceType.feishu_paid || 0) + (data.meta.bySourceType.feishu_quote || 0)}
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-500">
                  已支付 {data.meta.bySourceType.feishu_paid || 0} · BOM报价 {data.meta.bySourceType.feishu_quote || 0}
                </div>
              </div>
            </div>

            <div className="mb-6 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold">
                  <Tags className="h-4 w-4 text-emerald-400" /> 预算模拟：套用本地报价前后的选型结果对比
                </div>
                <span className="text-xs text-zinc-500">仅改变价格依据，扭矩/电压/总线等硬规则不变</span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">母线电压档</label>
                  <select className={fieldClass} value={simVoltage} onChange={(e) => setSimVoltage(Number(e.target.value) as VoltageClass)}>
                    <option value={12}>12 V</option>
                    <option value={24}>24 V</option>
                    <option value={48}>48 V</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">最小额定扭矩 (N·m)</label>
                  <input type="number" step="any" className={fieldClass} value={simMinRated} onChange={(e) => setSimMinRated(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">采购数量</label>
                  <input type="number" step="any" className={fieldClass} value={simQty} onChange={(e) => setSimQty(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-zinc-400">总预算 (¥)</label>
                  <input type="number" step="any" className={fieldClass} value={simBudget} onChange={(e) => setSimBudget(e.target.value)} />
                </div>
              </div>

              {simulation && (
                <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div className="space-y-2 lg:col-span-5">
                    <div className="grid grid-cols-2 gap-3 text-center text-xs">
                      <div className="rounded-md border border-zinc-800 bg-zinc-950 p-3">
                        <div className="text-zinc-400">仅用官方价格</div>
                        <div className="mt-1 text-emerald-300 font-mono">推荐 {simulation.withoutLocal.stats.pass}</div>
                        <div className="text-amber-300 font-mono">待复核 {simulation.withoutLocal.stats.conditional}</div>
                        <div className="text-red-300 font-mono">排除 {simulation.withoutLocal.stats.reject}</div>
                      </div>
                      <div className="rounded-md border border-cyan-500/30 bg-cyan-500/5 p-3">
                        <div className="text-cyan-200">叠加本地报价后</div>
                        <div className="mt-1 text-emerald-300 font-mono">推荐 {simulation.withLocal.stats.pass}</div>
                        <div className="text-amber-300 font-mono">待复核 {simulation.withLocal.stats.conditional}</div>
                        <div className="text-red-300 font-mono">排除 {simulation.withLocal.stats.reject}</div>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-400">
                      缺报价的电机原本只能进「待复核」。填入真实表格/成交报价后，符合预算的直接进「推荐」，超预算的明确进「排除」，不再含糊。
                    </p>
                  </div>
                  <div className="lg:col-span-7">
                    {simulation.changes.length === 0 ? (
                      <div className="rounded-md border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-400">
                        当前预算与扭矩条件下，本地报价没有改变结论（可试着提高或降低总预算观察）。
                      </div>
                    ) : (
                      <div className="max-h-48 overflow-auto rounded-md border border-zinc-800 bg-zinc-950">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b border-zinc-800 text-zinc-400">
                              <th className="p-2 font-medium">型号</th>
                              <th className="p-2 font-medium">变化</th>
                              <th className="p-2 font-medium">采用的本地报价</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-800/60">
                            {simulation.changes.map((c) => (
                              <tr key={c.id}>
                                <td className="p-2 font-medium text-zinc-100">{c.model}</td>
                                <td className="p-2">
                                  <span className={c.to === 'pass' ? 'text-emerald-300' : 'text-amber-300'}>
                                    {c.from === 'conditional' ? '待复核' : c.from} → {c.to === 'pass' ? '推荐' : c.to === 'reject' ? '超预算排除' : '待复核'}
                                  </span>
                                </td>
                                <td className="p-2 text-zinc-400">
                                  ¥{c.localPrice}（{c.localLabel}）
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 lg:col-span-7">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-zinc-100">历史已付 vs 官方标价学习参考（官方价 vs 实付中位数）</h2>
                  <span className="text-[11px] text-zinc-500">严格单件实付样本 · 共 {benchmarks.length} 个部件可对比</span>
                </div>
                <p className="mb-3 text-[11px] leading-relaxed text-amber-200/80">
                  说明：折扣系数 = 历史实付中位数 ÷ 当前目录标价，受当年促销、教育折扣或渠道价差影响，只作预算情景参考，不等于下次采购承诺价。发票单笔总额、均摊价已排除在外。
                </p>
                {benchmarks.length === 0 ? (
                  <p className="py-6 text-center text-xs text-zinc-500">当前匹配到的单件实付样本不足。</p>
                ) : (
                  <div className="max-h-72 overflow-auto rounded-md border border-zinc-800">
                    <table className="w-full text-left text-xs">
                      <thead className="sticky top-0 bg-zinc-950 text-zinc-400">
                        <tr>
                          <th className="p-2 font-medium">型号</th>
                          <th className="p-2 font-medium">官方标价</th>
                          <th className="p-2 font-medium">实付中位</th>
                          <th className="p-2 font-medium">实付区间</th>
                          <th className="p-2 font-medium">样本</th>
                          <th className="p-2 font-medium">参考系数</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/60 bg-zinc-950/60">
                        {benchmarks.slice(0, 60).map((b) => (
                          <tr key={b.partId}>
                            <td className="p-2 font-medium text-zinc-200">{b.model}</td>
                            <td className="p-2 font-mono text-zinc-400">¥{b.officialPriceCny}</td>
                            <td className="p-2 font-mono text-emerald-300">¥{b.medianPaidCny}</td>
                            <td className="p-2 font-mono text-zinc-500">¥{b.minPaidCny}–{b.maxPaidCny}</td>
                            <td className="p-2 font-mono text-zinc-400">n={b.sampleCount}</td>
                            <td className={`p-2 font-mono ${b.paidToListRatio <= 0.85 ? 'text-emerald-300' : 'text-amber-300'}`}>
                              {(b.paidToListRatio * 10).toFixed(1)} 折
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 lg:col-span-5">
                <div className="mb-1 text-sm font-semibold text-zinc-100">已付款订单品类支出结构</div>
                {data.learning?.paidRange && (
                  <p className="mb-3 text-[11px] text-zinc-500">
                    淘宝已支付商品口径 {data.learning.paidRange.min} ~ {data.learning.paidRange.max} · 实付商品合计 ¥{data.learning.roboticsGoodsCny}
                  </p>
                )}
                <div className="space-y-3">
                  {(data.learning?.paidGroups || []).map((g) => {
                    const total = data.learning?.roboticsGoodsCny || 1
                    const pct = Math.round((g.goodsCny / total) * 1000) / 10
                    return (
                      <div key={g.group}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-zinc-200">{g.label}</span>
                          <span className="font-mono text-zinc-300">¥{g.goodsCny} <span className="text-zinc-500">({pct}%)</span></span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-full bg-zinc-800">
                          <div className="h-full rounded-full bg-cyan-500/70" style={{ width: `${Math.min(100, pct)}%` }} />
                        </div>
                        <div className="mt-0.5 text-[11px] text-zinc-500">
                          {g.orderCount} 单 / {g.lineCount} 行 · 单件实付中位数 ¥{g.medianUnitPriceCny ?? '-'}
                        </div>
                      </div>
                    )
                  })}
                </div>
                {paidSummary && (
                  <p className="mt-4 text-[11px] leading-relaxed text-zinc-500">
                    学习要点：实付大头在机械结构与五金耗材（笔数多、单件中位价低），视觉与激光雷达笔数少但单件单价高。按“件数”备货还是按“总价”卡预算，结论完全不同。
                  </p>
                )}
              </div>
            </div>

            <div className="mb-6 rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
              <h2 className="mb-2 text-sm font-semibold text-emerald-200">
                官方 price_cny 缺失、由本地可靠报价补位的 {data.meta.officialUnpricedPartsCovered} 个部件
              </h2>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {data.meta.officialUnpricedPartIds.map((pid) => {
                  const lp = data.localPrices[pid]
                  if (!lp) return null
                  return (
                    <div key={pid} className="rounded-md border border-zinc-800 bg-zinc-950/80 p-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-zinc-200">{partsById.get(pid)?.model || pid}</span>
                        <span className="font-mono text-emerald-300">¥{lp.priceCny}</span>
                      </div>
                      <div className="mt-1 truncate text-[11px] text-zinc-500" title={lp.label}>
                        {lp.label} {lp.quotedAt ? `· ${lp.quotedAt}` : ''}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold">全部报价明细（显示 {Math.min(120, filteredQuotes.length)} / {filteredQuotes.length} 条）</h2>
                <span className="text-xs text-zinc-500">生成于 {new Date(data.meta.generatedAt).toLocaleString('zh-CN')}</span>
              </div>
              <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-12">
                <div className="md:col-span-3">
                  <select className={fieldClass} value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
                    <option value="">全部报价来源</option>
                    {Object.entries(SOURCE_LABELS).filter(([k]) => (data.meta.bySourceType[k] || 0) > 0).map(([k, v]) => (
                      <option key={k} value={k}>{v}（{data.meta.bySourceType[k] || 0}）</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-5">
                  <input className={fieldClass} placeholder="搜索品名、型号规格、店铺、来源文件…" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
                </div>
                <label className="flex items-center gap-2 text-xs text-zinc-300 md:col-span-2">
                  <input type="checkbox" checked={onlyLinked} onChange={(e) => setOnlyLinked(e.target.checked)} /> 只看已关联部件
                </label>
                <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-300 md:col-span-2">
                  <label className="flex items-center gap-1"><input type="checkbox" checked={onlyGapFill} onChange={(e) => setOnlyGapFill(e.target.checked)} /> 补位</label>
                  <label className="flex items-center gap-1"><input type="checkbox" checked={onlyPaid} onChange={(e) => setOnlyPaid(e.target.checked)} /> 已付款</label>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-400">
                      <th className="pb-2 pr-2 font-medium">品名 / 规格</th>
                      <th className="pb-2 pr-2 font-medium">关联部件</th>
                      <th className="pb-2 pr-2 font-medium">报价</th>
                      <th className="pb-2 pr-2 font-medium">供应商 / 店铺</th>
                      <th className="pb-2 pr-2 font-medium">日期</th>
                      <th className="pb-2 font-medium">来源</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {filteredQuotes.slice(0, 120).map((q) => {
                      const linked = q.partId ? partsById.get(q.partId) : undefined
                      return (
                        <tr key={q.id} className="align-top hover:bg-zinc-800/30">
                          <td className="max-w-xs py-2.5 pr-2">
                            <div className="font-medium text-zinc-100">{q.name}</div>
                            {q.modelSpec && <div className="mt-0.5 text-zinc-500">{q.modelSpec}</div>}
                            {q.warning ? (
                              <div className="mt-1 text-amber-300">⚠ {q.warning}</div>
                            ) : q.note && q.sourceType !== 'taobao_order' ? (
                              <div className="mt-0.5 text-[11px] text-zinc-500">{q.note}</div>
                            ) : null}
                          </td>
                          <td className="py-2.5 pr-2">
                            {q.partId ? (
                              <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-cyan-300" title={q.partId}>
                                {linked?.model || q.partId}
                              </span>
                            ) : (
                              <span className="text-zinc-600">未关联</span>
                            )}
                          </td>
                          <td className="py-2.5 pr-2">
                            <div className="font-mono text-sm font-semibold text-zinc-100">¥{q.priceCny}</div>
                            <div className="text-[11px] text-zinc-400">{q.priceKind}{q.quantity ? ` · 数量 ${q.quantity}` : ''}</div>
                            {!q.reliableForBudget && <div className="text-[10px] text-amber-400/80">不进自动预算</div>}
                          </td>
                          <td className="py-2.5 pr-2 text-zinc-300">{q.vendor || '-'}</td>
                          <td className="py-2.5 pr-2 font-mono text-zinc-400">
                            <div>{q.quotedAt || '-'}</div>
                            <div className="text-[10px] text-zinc-600">{DATE_BASIS_LABELS[q.dateBasis] || q.dateBasis}</div>
                          </td>
                          <td className="py-2.5 text-zinc-400">
                            <div>{SOURCE_LABELS[q.sourceType] || q.sourceType} · {q.sourceFile}</div>
                            <div className="text-[10px] text-zinc-600">
                              {q.sheetName ? `${q.sheetName}${q.rowNo ? ` 第${q.rowNo}行` : ''}` : ''}
                              {q.url && (
                                <>
                                  {' · '}
                                  <a href={q.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-cyan-400 hover:underline">
                                    链接 <ExternalLink className="h-2.5 w-2.5" />
                                  </a>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
