import { useMemo, useState } from 'react'
import { ExternalLink, PackageSearch, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  GROUP_LABELS,
  type CatalogPart,
  type ProcurementGroup,
  type TaobaoDataset,
} from '@/lib/robopedia'
import { GROUP_BADGE, PartSpecsPanel, ProductImage, formatCny } from './shared'

const PAGE_SIZE = 24

export default function PurchaseLinesView({
  dataset,
  initialShopName,
  onModelPart,
}: {
  dataset: TaobaoDataset
  initialShopName?: string
  onModelPart: (part: CatalogPart, overridePriceCny?: number) => void
}) {
  const [group, setGroup] = useState<ProcurementGroup | 'all'>('all')
  const [subcategory, setSubcategory] = useState('')
  const [brand, setBrand] = useState('')
  const [onlyMatched, setOnlyMatched] = useState(false)
  const [sortBy, setSortBy] = useState<'orderTime' | 'lineGoodsCny' | 'unitPriceCny' | 'quantity'>('orderTime')
  const [keyword, setKeyword] = useState(initialShopName || '')
  const [page, setPage] = useState(1)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  const brands = useMemo(() => {
    const s = new Set<string>()
    for (const l of dataset.lines) if (l.brand) s.add(l.brand)
    return [...s].sort()
  }, [dataset.lines])

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    const rows = dataset.lines.filter((l) => {
      if (group !== 'all' && l.group !== group) return false
      if (subcategory && l.subcategory !== subcategory) return false
      if (brand && l.brand !== brand) return false
      if (onlyMatched && !l.matchedPart) return false
      if (kw) {
        const hay = `${l.title} ${l.skuText} ${l.shopName} ${l.description} ${l.specChips.join(' ')}`.toLowerCase()
        if (!hay.includes(kw)) return false
      }
      return true
    })
    return rows.sort((a, b) => {
      if (sortBy === 'orderTime') return b.orderTime.localeCompare(a.orderTime)
      if (sortBy === 'lineGoodsCny') return (b.lineGoodsCny || 0) - (a.lineGoodsCny || 0)
      if (sortBy === 'unitPriceCny') return (b.unitPriceCny || 0) - (a.unitPriceCny || 0)
      return b.quantity - a.quantity
    })
  }, [dataset.lines, group, subcategory, brand, onlyMatched, sortBy, keyword])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const subOptions = Object.entries(dataset.subcategories).filter(([, v]) => group === 'all' || v.group === group)

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-zinc-400">
            机器人相关有效采购明细共 <span className="font-mono text-cyan-300">{dataset.lines.length}</span> 行；当前筛选{' '}
            <span className="font-mono text-cyan-300">{filtered.length}</span> 行，合计货值{' '}
            <span className="font-mono text-cyan-300">
              {formatCny(Math.round(filtered.reduce((s, l) => s + (l.lineGoodsCny || 0), 0) * 100) / 100)}
            </span>
          </div>
          <label className="flex items-center gap-2 text-xs text-zinc-300">
            <input
              type="checkbox"
              checked={onlyMatched}
              onChange={(e) => {
                setOnlyMatched(e.target.checked)
                setPage(1)
              }}
              className="accent-cyan-500"
            />
            仅看已匹配目录参数的商品
          </label>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(['all', 'hardware', 'mechanical', 'embedded', 'vision', 'equipment'] as const).map((g) => (
            <button
              key={g}
              onClick={() => {
                setGroup(g)
                setSubcategory('')
                setPage(1)
              }}
              className={`rounded px-2.5 py-1 text-xs ${
                group === g ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40' : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {g === 'all' ? '全部' : GROUP_LABELS[g]}
            </button>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-5">
          <select
            value={subcategory}
            onChange={(e) => {
              setSubcategory(e.target.value)
              setPage(1)
            }}
            className="rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-200"
          >
            <option value="">全部细分类目</option>
            {subOptions.map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
          <select
            value={brand}
            onChange={(e) => {
              setBrand(e.target.value)
              setPage(1)
            }}
            className="rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-200"
          >
            <option value="">全部识别品牌</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-200"
          >
            <option value="orderTime">按下单时间（新→旧）</option>
            <option value="lineGoodsCny">按行货值从高到低</option>
            <option value="unitPriceCny">按成交单价从高到低</option>
            <option value="quantity">按购买数量从多到少</option>
          </select>
          <div className="col-span-2">
            <input
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value)
                setPage(1)
              }}
              placeholder="搜索商品标题 / 规格 / 店铺 / 描述参数..."
              className="w-full rounded border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-600"
            />
          </div>
        </div>
      </div>

      {pageRows.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/30 py-16 text-zinc-500">
          <PackageSearch className="mb-2 h-8 w-8" />
          当前条件没有匹配的机器人商品记录
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {pageRows.map((ln) => (
            <div key={ln.key} className="flex flex-col rounded-lg border border-zinc-800 bg-zinc-900/40 overflow-hidden">
              <div className="border-b border-zinc-800 bg-zinc-950 p-3">
                <ProductImage
                  localSrc={ln.imageLocal}
                  remoteSrc={ln.imageRemote}
                  alt={ln.title}
                  className="mx-auto aspect-square w-full max-w-[220px] rounded-md object-contain"
                />
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <div className="mb-1.5 flex flex-wrap items-center gap-1">
                  <span className={`rounded border px-1.5 py-0.5 text-[10px] ${GROUP_BADGE[ln.group]}`}>
                    {dataset.subcategories[ln.subcategory]?.label || GROUP_LABELS[ln.group]}
                  </span>
                  {ln.brand && (
                    <span className="rounded bg-cyan-500/10 px-1.5 py-0.5 text-[10px] text-cyan-200">{ln.brand}</span>
                  )}
                </div>
                <a
                  href={ln.itemUrl || undefined}
                  target="_blank"
                  rel="noreferrer"
                  className={`line-clamp-2 text-sm font-medium leading-snug ${ln.itemUrl ? 'text-zinc-100 hover:text-cyan-300' : 'text-zinc-200'}`}
                  title={ln.title}
                >
                  {ln.title} {ln.itemUrl && <ExternalLink className="inline h-3 w-3 text-zinc-500" />}
                </a>
                <p className="mt-1.5 line-clamp-2 text-[11px] text-zinc-400">{ln.description}</p>
                {ln.specChips.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {ln.specChips.map((c) => (
                      <span key={c} className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                        {c}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <div className="font-mono text-lg font-bold text-emerald-300">
                      {formatCny(ln.unitPriceCny)} <span className="text-xs font-normal text-zinc-500">× {ln.quantity}</span>
                    </div>
                    <div className="text-[11px] text-zinc-400">行货值 {formatCny(ln.lineGoodsCny)}</div>
                  </div>
                  <div className="text-right text-[11px] text-zinc-400">
                    <div className="max-w-[130px] truncate font-medium text-zinc-200" title={ln.shopName}>
                      {ln.shopName}
                    </div>
                    <div className="font-mono text-[10px] text-zinc-500">{ln.orderDay}</div>
                  </div>
                </div>

                {ln.matchedPart && (
                  <div className="mt-3 rounded border border-cyan-500/20 bg-cyan-500/5 px-2.5 py-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium text-cyan-200">关联：{ln.matchedPart.model}</span>
                      <button
                        onClick={() => setExpanded({ ...expanded, [ln.key]: !expanded[ln.key] })}
                        className="shrink-0 text-cyan-300 hover:underline"
                      >
                        {expanded[ln.key] ? '收起' : '比价参数'}
                      </button>
                    </div>
                    {ln.matchedPart.price_cny != null && ln.unitPriceCny != null && (
                      <div className="mt-1 text-[11px] text-zinc-400">
                        参考价 ¥{ln.matchedPart.price_cny} vs 实付 ¥{ln.unitPriceCny}
                      </div>
                    )}
                  </div>
                )}
                {expanded[ln.key] && ln.matchedPart && (
                  <div className="mt-2.5">
                    <PartSpecsPanel
                      part={ln.matchedPart}
                      paidUnitPrice={ln.unitPriceCny}
                      onModelPart={(p) => onModelPart(p, ln.unitPriceCny || undefined)}
                      compact
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 px-4 py-3 text-xs text-zinc-400">
        <span>
          第 {safePage} / {totalPages} 页（每页 {PAGE_SIZE} 条，点击图片可放大查看）
        </span>
        <div className="flex items-center gap-2">
          <button
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2.5 py-1 disabled:opacity-40 hover:border-cyan-500"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> 上一页
          </button>
          <button
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded border border-zinc-700 px-2.5 py-1 disabled:opacity-40 hover:border-cyan-500"
          >
            下一页 <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
