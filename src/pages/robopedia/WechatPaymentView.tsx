import { Fragment, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  FileSpreadsheet,
  Search,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import {
  filterWechatPayments,
  summarizeEduVerdicts,
  type WechatEduComparison,
  type WechatPaymentAnalysisData,
  type WechatPaymentItem,
} from '@/lib/robopedia'
import { PartSpecsPanel, formatCny } from './shared'

function cny(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—'
  return formatCny(v)
}

export default function WechatPaymentView() {
  const [data, setData] = useState<WechatPaymentAnalysisData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [mainTab, setMainTab] = useState<'payments' | 'edu'>('payments')
  const [paySubTab, setPaySubTab] = useState<'confirmed' | 'merchants' | 'pending' | 'refunded'>('confirmed')
  const [groupFilter, setGroupFilter] = useState('all')
  const [keyword, setKeyword] = useState('')
  const [openBomKey, setOpenBomKey] = useState<string | null>(null)

  const [eduFilter, setEduFilter] = useState<'all' | 'paid_at_or_below_official' | 'paid_above_official' | 'no_paid_ref'>('all')
  const [eduKeyword, setEduKeyword] = useState('')
  const [openEduKey, setOpenEduKey] = useState<string | null>(null)
  const [openPartKey, setOpenPartKey] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    fetch('/__robopedia/wechat-analysis')
      .then(async (r) => ({ ok: r.ok, body: await r.json() }))
      .then(({ ok, body }) => {
        if (!alive) return
        if (!ok || !body?.summary) setError(body?.message || '微信分析数据接口未就绪')
        else setData(body as WechatPaymentAnalysisData)
      })
      .catch((e) => {
        if (alive) setError(String(e))
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const s = data?.summary

  const filteredPayments = useMemo(() => {
    if (!data) return []
    const src = paySubTab === 'confirmed' ? data.confirmedPayments : paySubTab === 'pending' ? data.pendingPayments : data.refundedPayments
    return filterWechatPayments(src, { keyword, group: groupFilter })
  }, [data, paySubTab, keyword, groupFilter])

  const filteredEdu = useMemo(() => {
    if (!data) return []
    const kw = eduKeyword.trim().toLowerCase()
    return data.education.comparisons.filter((c) => {
      if (eduFilter !== 'all' && c.verdictCode !== eduFilter) return false
      if (kw && !`${c.canonicalKey} ${c.bestChannelLabel} ${c.categoryLabel}`.toLowerCase().includes(kw)) return false
      return true
    })
  }, [data, eduFilter, eduKeyword])

  if (loading) {
    return <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 py-16 text-center text-sm text-zinc-400">正在读取本地微信付款与教育优惠交叉分析数据…</div>
  }
  if (error || !data || !s) {
    return (
      <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-200">
        {error || '数据为空'}
        <pre className="mt-3 rounded bg-zinc-950 p-3 font-mono text-xs text-cyan-200">python scripts/robopedia/build_wechat_analysis.py</pre>
      </div>
    )
  }

  const maxGroupNet = Math.max(1, ...s.groupStats.map((g) => g.netCny))
  const maxMonthVal = Math.max(1, ...s.monthly.map((m) => Math.max(m.confirmedNetCny, m.pendingCny)))
  const eduSummary = summarizeEduVerdicts(data.education.comparisons)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/50 p-1.5 text-xs">
        <button
          onClick={() => setMainTab('payments')}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 font-medium ${
            mainTab === 'payments' ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-500/40' : 'text-zinc-400 hover:text-zinc-100'
          }`}
        >
          <Wallet className="h-3.5 w-3.5" /> 微信付款记录分析
        </button>
        <button
          onClick={() => setMainTab('edu')}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 font-medium ${
            mainTab === 'edu' ? 'bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-500/40' : 'text-zinc-400 hover:text-zinc-100'
          }`}
        >
          <Coins className="h-3.5 w-3.5" /> 教育优惠与实付交叉比价
        </button>
      </div>

      <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3.5 text-xs leading-relaxed text-emerald-100/90">
        <div className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          <div>
            <div className="font-semibold text-emerald-200">隐私与统计口径说明</div>
            <p className="mt-1 text-emerald-100/80">{s.privacyNote}</p>
            <p className="mt-1 text-emerald-100/70">
              已合并去重 {s.mergedUniqueTransactions} 笔唯一交易。时间覆盖：两份 XLSX 账单（2026-02-01~06-07、2026-08-30~11-30）+ PDF 交易明细证明（2026-07-26~10-26）；06-08~07-25 本地暂无账单导出文件。
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: '已确认机器人净支出', value: cny(s.confirmedNetCny), sub: `${s.confirmedCount} 笔（明确型号/硬件备注）`, cls: 'text-emerald-300' },
          { label: '待确认关联转账', value: cny(s.pendingTotalCny), sub: `${s.pendingCount} 笔（不计入确认总额）`, cls: 'text-amber-300' },
          { label: '全额退款已剔除', value: `${s.refundedExcludedCount} 笔`, sub: `原付款额 ${cny(s.refundedOriginalCny)} 净计 0`, cls: 'text-zinc-300' },
          { label: '非机器人/中性已剔除', value: `${s.excludedNonRobotCount} 笔`, sub: '生活消费/AI订阅/红包提现等', cls: 'text-zinc-300' },
          { label: '微信收款方（已确认）', value: `${s.merchantCount} 家`, sub: '按收款人统计购买与复购笔数', cls: 'text-cyan-300' },
          { label: '教育优惠比价维度', value: `${s.eduComparisonCount} 项`, sub: `${s.eduEntryCount} 条优惠来源记录 + ${s.eduRuleCount} 条规则`, cls: 'text-cyan-300' },
        ].map((c) => (
          <div key={c.label} className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-3">
            <div className="text-[11px] text-zinc-400">{c.label}</div>
            <div className={`mt-1 font-mono text-lg font-semibold ${c.cls}`}>{c.value}</div>
            <div className="mt-1 text-[10px] leading-snug text-zinc-500">{c.sub}</div>
          </div>
        ))}
      </div>

      {mainTab === 'payments' && (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 lg:col-span-6">
              <div className="mb-3 text-xs font-semibold text-zinc-200">已确认支出 · 按品类净额分布</div>
              <div className="space-y-2.5">
                {s.groupStats.map((g) => (
                  <div key={g.label} className="text-xs">
                    <div className="mb-1 flex justify-between text-zinc-300">
                      <span>{g.label}</span>
                      <span className="font-mono">{cny(g.netCny)}（{g.count} 笔）</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded bg-zinc-950">
                      <div className="h-full rounded bg-cyan-500/70" style={{ width: `${Math.round((g.netCny / maxGroupNet) * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 lg:col-span-6">
              <div className="mb-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-200">月度金额趋势（绿=确认净支出 / 黄=待确认转账）</span>
                <span className="text-[10px] text-zinc-500">单位：元</span>
              </div>
              <div className="flex h-36 items-end gap-2">
                {s.monthly.map((m) => (
                  <div key={m.month} className="flex flex-1 flex-col items-center gap-1">
                    <div className="flex h-24 w-full items-end justify-center gap-1">
                      <div
                        title={`确认 ${cny(m.confirmedNetCny)}`}
                        style={{ height: `${Math.max(2, Math.round((m.confirmedNetCny / maxMonthVal) * 96))}px` }}
                        className="w-3 rounded-t bg-emerald-500/75"
                      />
                      <div
                        title={`待确认 ${cny(m.pendingCny)}`}
                        style={{ height: `${Math.max(2, Math.round((m.pendingCny / maxMonthVal) * 96))}px` }}
                        className="w-3 rounded-t bg-amber-500/50"
                      />
                    </div>
                    <span className="font-mono text-[9px] text-zinc-500">{m.month.slice(5)}月</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['confirmed', `已确认明细 (${s.confirmedCount})`],
                  ['merchants', `收款方汇总/复购 (${s.merchantCount})`],
                  ['pending', `待确认核对 (${s.pendingCount})`],
                  ['refunded', `退款剔除记录 (${s.refundedExcludedCount})`],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  onClick={() => setPaySubTab(k)}
                  className={`rounded px-3 py-1.5 font-medium ${
                    paySubTab === k ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-cyan-500/40' : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {paySubTab !== 'merchants' && (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={groupFilter}
                  onChange={(e) => setGroupFilter(e.target.value)}
                  className="rounded border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-zinc-200"
                >
                  <option value="all">全部品类</option>
                  <option value="mechanical">机械结构/传动/加工</option>
                  <option value="hardware">硬件电子/电源/电调</option>
                  <option value="embedded">嵌入式/主控/通信</option>
                  <option value="vision">视觉/雷达/传感</option>
                  <option value="equipment">工具/仪器/加工设备</option>
                </select>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2 top-2 h-3.5 w-3.5 text-zinc-500" />
                  <input
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="搜品名/收款人/BOM明细（如 3508、P630、气缸）"
                    className="w-64 rounded border border-zinc-800 bg-zinc-950 py-1.5 pl-7 pr-2 text-zinc-100 placeholder:text-zinc-600"
                  />
                </div>
              </div>
            )}
          </div>

          {paySubTab !== 'merchants' ? (
            <div className="space-y-3">
              {filteredPayments.map((p: WechatPaymentItem) => (
                <div key={p.key} className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-zinc-500">{p.day}</span>
                        <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">{p.tradeType}</span>
                        {p.groupLabel && <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[10px] text-cyan-200">{p.groupLabel}</span>}
                        {p.refundLabel !== '无退款' && (
                          <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-amber-300">{p.refundLabel}</span>
                        )}
                      </div>
                      <div className="mt-1.5 text-sm font-semibold text-zinc-100">{p.title}</div>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-400">{p.detailText}</p>
                      {p.unitEstimateNote && (
                        <div className="mt-1.5 inline-block rounded bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-200">{p.unitEstimateNote}</div>
                      )}
                      <div className="mt-1 text-[11px] text-zinc-500">
                        交易对方：{p.counterparty}
                        {p.tradeNoTail ? ` · 交易单号尾号 ${p.tradeNoTail}` : ''}
                        {p.payMethod ? ` · ${p.payMethod}` : ''}
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className={`font-mono text-lg font-bold ${p.netCny === 0 ? 'text-zinc-500 line-through' : 'text-zinc-100'}`}>
                        {cny(p.netCny)}
                      </div>
                      {p.netCny !== p.amountCny && <div className="font-mono text-xs text-zinc-500 line-through">原 {cny(p.amountCny)}</div>}
                      {p.linkedBom && (
                        <button
                          onClick={() => setOpenBomKey(openBomKey === p.key ? null : p.key)}
                          className="mt-2 inline-flex items-center gap-1 rounded border border-cyan-500/40 px-2 py-1 text-[11px] text-cyan-200 hover:bg-cyan-500/10"
                        >
                          报价明细 ({p.linkedBom.items.length} 项)
                          {openBomKey === p.key ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        </button>
                      )}
                    </div>
                  </div>

                  {openBomKey === p.key && p.linkedBom && (
                    <div className="mt-3 rounded-md border border-cyan-500/20 bg-zinc-950/80 p-3 text-xs">
                      <div className="font-medium text-cyan-200">{p.linkedBom.title}</div>
                      <p className="mt-1 text-[11px] text-zinc-400">{p.linkedBom.matchNote}</p>
                      <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                        {p.linkedBom.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between rounded bg-zinc-900/70 px-2.5 py-1">
                            <span className="text-zinc-300">{it.name}</span>
                            <span className="font-mono text-zinc-200">¥{it.amountCny}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-2 text-right font-mono text-xs text-zinc-200">报价表合计：{cny(p.linkedBom.totalCny)}</div>
                    </div>
                  )}
                </div>
              ))}
              {filteredPayments.length === 0 && (
                <div className="rounded-lg border border-zinc-800 py-12 text-center text-sm text-zinc-500">当前筛选条件下没有记录</div>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-900/40">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-900 text-zinc-400">
                  <tr>
                    <th className="px-3 py-2 font-medium">收款方 / 商户</th>
                    <th className="px-3 py-2 font-medium">购买付款笔数</th>
                    <th className="px-3 py-2 font-medium">复购判断</th>
                    <th className="px-3 py-2 font-medium">净支出合计</th>
                    <th className="px-3 py-2 font-medium">平均单笔</th>
                    <th className="px-3 py-2 font-medium">涉及品类</th>
                    <th className="px-3 py-2 font-medium">代表品名 / 备注</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {data.merchantSummary.map((m) => (
                    <tr key={m.counterparty} className="hover:bg-zinc-800/30">
                      <td className="max-w-[220px] truncate px-3 py-2 font-medium text-zinc-100" title={m.counterparty}>
                        {m.counterparty}
                      </td>
                      <td className="px-3 py-2 font-mono text-zinc-200">{m.paymentCount} 笔</td>
                      <td className="px-3 py-2">
                        {m.paymentCount >= 2 ? (
                          <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-cyan-300">复购 ×{m.paymentCount}（覆盖 {m.activeDays} 天）</span>
                        ) : (
                          <span className="text-zinc-500">单次</span>
                        )}
                      </td>
                      <td className="px-3 py-2 font-mono text-zinc-100">{cny(m.totalNetCny)}</td>
                      <td className="px-3 py-2 font-mono text-zinc-300">{cny(m.avgPaymentCny)}</td>
                      <td className="px-3 py-2 text-zinc-400">{m.groups.join('、')}</td>
                      <td className="max-w-xs px-3 py-2 text-zinc-400">{m.sampleTitles.join('；')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {mainTab === 'edu' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-4 text-xs">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['all', `全部 (${data.education.comparisons.length})`],
                  ['paid_at_or_below_official', `实付已达优惠 (${eduSummary.atOrBelow})`],
                  ['paid_above_official', `实付偏高可优化 (${eduSummary.above})`],
                  ['no_paid_ref', `暂无实付对照 (${eduSummary.noRef})`],
                ] as const
              ).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => setEduFilter(k)}
                  className={`rounded px-3 py-1.5 font-medium ${
                    eduFilter === k ? 'bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-500/40' : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-2 h-3.5 w-3.5 text-zinc-500" />
              <input
                value={eduKeyword}
                onChange={(e) => setEduKeyword(e.target.value)}
                placeholder="搜索型号（如 C620、M3508、8010、Livox）"
                className="w-64 rounded border border-zinc-800 bg-zinc-950 py-1.5 pl-7 pr-2 text-zinc-100 placeholder:text-zinc-600"
              />
            </div>
          </div>

          {data.education.rules.length > 0 && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {data.education.rules.map((r) => (
                <div key={r.id} className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-emerald-200">{r.title}</span>
                    <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-emerald-100">{r.discountLabel}</span>
                  </div>
                  <p className="mt-2 leading-relaxed text-zinc-300">{r.detail}</p>
                  {r.expiresOn && <p className="mt-1 text-[11px] text-zinc-500">有效期至：{r.expiresOn}（来源：RoboWiki 教育优惠目录）</p>}
                </div>
              ))}
            </div>
          )}

          <div className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-900/40">
            <table className="w-full min-w-[1050px] text-left text-xs">
              <thead className="bg-zinc-900 text-zinc-400">
                <tr>
                  <th className="px-3 py-2.5 font-medium">型号 / 部件</th>
                  <th className="px-2.5 py-2.5 font-medium">NEC 旧清单</th>
                  <th className="px-2.5 py-2.5 font-medium">2026 教育价</th>
                  <th className="px-2.5 py-2.5 font-medium">赛事优惠价</th>
                  <th className="px-2.5 py-2.5 font-medium">微信 BOM 教育价</th>
                  <th className="px-2.5 py-2.5 font-medium">市场参考</th>
                  <th className="px-2.5 py-2.5 font-medium">当前最优优惠</th>
                  <th className="px-2.5 py-2.5 font-medium">比价结论与实付核验</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {filteredEdu.map((c: WechatEduComparison) => {
                  const open = openEduKey === c.canonicalKey
                  return (
                    <Fragment key={c.canonicalKey}>
                      <tr onClick={() => setOpenEduKey(open ? null : c.canonicalKey)} className="cursor-pointer hover:bg-zinc-800/30">
                        <td className="px-3 py-2.5">
                          <div className="font-medium text-zinc-100">{c.label}</div>
                          <div className="text-[10px] text-zinc-500">{c.sources.length} 条来源记录 · 点击展开明细</div>
                        </td>
                        <td className="px-2.5 py-2.5 font-mono text-zinc-300">{c.necSheetEduPriceCny !== null ? `¥${c.necSheetEduPriceCny}` : '—'}</td>
                        <td className="px-2.5 py-2.5 font-mono text-emerald-300">{c.rwEduPriceCny !== null ? `¥${c.rwEduPriceCny}` : '—'}</td>
                        <td className="px-2.5 py-2.5 font-mono text-sky-300">{c.rwEventPriceCny !== null ? `¥${c.rwEventPriceCny}` : '—'}</td>
                        <td className="px-2.5 py-2.5 font-mono text-purple-300">{c.wechatBomEduPriceCny !== null ? `¥${c.wechatBomEduPriceCny}` : '—'}</td>
                        <td className="px-2.5 py-2.5 font-mono text-zinc-500">{c.marketRefPriceCny !== null ? `¥${c.marketRefPriceCny}` : '—'}</td>
                        <td className="px-2.5 py-2.5">
                          <div className="font-mono font-bold text-emerald-300">¥{c.bestEduPriceCny}</div>
                          <div className="text-[10px] text-zinc-500">{c.bestChannelLabel}</div>
                        </td>
                        <td className="px-2.5 py-2.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] ${
                              c.verdictCode === 'paid_at_or_below_official'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : c.verdictCode === 'paid_above_official'
                                  ? 'bg-amber-500/15 text-amber-300'
                                  : 'bg-cyan-500/10 text-cyan-200'
                            }`}
                          >
                            {c.verdictCode === 'paid_at_or_below_official' && <CheckCircle2 className="h-3 w-3" />}
                            {c.verdictCode === 'paid_above_official' && <AlertTriangle className="h-3 w-3" />}
                            {c.verdictText}
                          </span>
                        </td>
                      </tr>
                      {open && (
                        <tr className="bg-zinc-950/75">
                          <td colSpan={8} className="p-4">
                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                              <div className="space-y-2 text-xs">
                                {c.variantNote && (
                                  <div className="rounded border border-amber-500/30 bg-amber-500/10 p-2.5 text-amber-200">规格提醒：{c.variantNote}</div>
                                )}
                                {c.savingsTips.length > 0 && (
                                  <div className="rounded border border-emerald-500/25 bg-emerald-500/10 p-2.5 text-emerald-200">
                                    {c.savingsTips.map((t, i) => (
                                      <div key={i}>· {t}</div>
                                    ))}
                                  </div>
                                )}
                                {c.actualPaidSources.length > 0 && (
                                  <div className="rounded border border-zinc-800 bg-zinc-900/50 p-2.5">
                                    <div className="mb-1 font-medium text-zinc-200">本地实付证据明细</div>
                                    {c.actualPaidSources.map((a, i) => (
                                      <div key={i} className="mt-1 text-zinc-300">
                                        <span className="font-mono font-semibold text-cyan-200">¥{a.unitPriceCny}</span> · {a.label}
                                        <div className="text-[11px] text-zinc-500">{a.note}</div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                                {c.matchedPart && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      setOpenPartKey(openPartKey === c.canonicalKey ? null : c.canonicalKey)
                                    }}
                                    className="rounded border border-cyan-500/40 px-2.5 py-1 text-cyan-200 hover:bg-cyan-500/10"
                                  >
                                    {openPartKey === c.canonicalKey ? '收起目录参数卡' : `查看目录参数（${c.matchedPart.model}）`}
                                  </button>
                                )}
                              </div>

                              <div className="space-y-1.5 text-xs">
                                <div className="mb-1 font-medium text-zinc-300">各教育价来源明细</div>
                                {c.sources.map((src, i) => (
                                  <div key={i} className="rounded bg-zinc-900/60 p-2 text-[11px]">
                                    <div className="flex justify-between gap-2 text-zinc-200">
                                      <span className="font-medium">{src.sourceLabel}</span>
                                      <span className="font-mono text-emerald-300">{src.eduPriceCny !== null ? `¥${src.eduPriceCny}` : '原价/未单列'}</span>
                                    </div>
                                    {(src.marketPriceCny || src.quantityText || src.discountOffPct !== null) && (
                                      <div className="mt-0.5 text-zinc-500">
                                        {src.marketPriceCny ? `原/市价 ¥${src.marketPriceCny} ` : ''}
                                        {src.discountOffPct !== null ? `（省 ${src.discountOffPct}%） ` : ''}
                                        {src.quantityText || ''}
                                      </div>
                                    )}
                                    {src.note && <div className="mt-0.5 text-zinc-400">{src.note}</div>}
                                  </div>
                                ))}
                              </div>
                            </div>
                            {openPartKey === c.canonicalKey && c.matchedPart && (
                              <div className="mt-3">
                                <PartSpecsPanel part={c.matchedPart} paidUnitPrice={c.bestEduPriceCny} />
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>
          </div>

          {data.wechatQuoteGroups.length > 0 && (
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-100">
                  <FileSpreadsheet className="h-4 w-4 text-cyan-400" /> 微信接收的报价 / BOM 文件汇总（只读自本地报价库）
                </div>
                <Link to="/robopedia-quotes" className="text-xs text-cyan-300 hover:underline">
                  去完整报价库检索 →
                </Link>
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                以下文件均为本机微信聊天中接收的报价单与 BOM 表，已由本地报价导入流程解析；仅列摘要供交叉参考，详细规格可去报价库页查询。
              </p>
              <div className="mt-3 overflow-x-auto rounded border border-zinc-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-900 text-zinc-400">
                    <tr>
                      <th className="px-3 py-2 font-medium">微信报价文件名</th>
                      <th className="px-3 py-2 font-medium">提取报价行数</th>
                      <th className="px-3 py-2 font-medium">价格口径</th>
                      <th className="px-3 py-2 font-medium">含教育/优惠行数</th>
                      <th className="px-3 py-2 font-medium">型号样本</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {data.wechatQuoteGroups.map((g) => (
                      <tr key={g.sourceFile}>
                        <td className="max-w-xs px-3 py-2 font-medium text-zinc-200">{g.sourceFile}</td>
                        <td className="px-3 py-2 font-mono text-zinc-200">{g.rowCount}</td>
                        <td className="px-3 py-2 text-zinc-400">{g.priceKinds.join('、')}</td>
                        <td className="px-3 py-2 font-mono text-emerald-300">{g.eduRowCount > 0 ? g.eduRowCount : '—'}</td>
                        <td className="max-w-md px-3 py-2 text-zinc-400">{g.sampleNames.join('、')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

