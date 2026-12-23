import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Box,
  Check,
  Download,
  Layers,
  Package,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import {
  LOCAL_CAT_LABELS,
  buildCatalogViewItems,
  buildPartLocalIndex,
  extractRangeAxes,
  filterAndSortCatalogItems,
  partFactItems,
  specFieldLabel,
  type CatalogFilterCriteria,
  type CatalogViewItem,
  type EducationDiscountRow,
  type ProcurementLine,
} from '@/lib/robopedia'
import type { CatalogPart } from '@/lib/robopedia'
import { ProductImage, formatCny } from './shared'

const COMPARE_STORAGE_KEY = 'nec-robopedia-catalog-compare-v1'
const PAGE_SIZE = 24

interface StepLite {
  fileName: string
  sizeBytes: number
  downloadUrl: string
  relatedPartIds: string[]
}

function loadPickedFromStorage(): string[] {
  try {
    const raw = localStorage.getItem(COMPARE_STORAGE_KEY)
    const arr = raw ? (JSON.parse(raw) as unknown) : []
    return Array.isArray(arr) ? arr.filter((x): x is string => typeof x === 'string').slice(0, 4) : []
  } catch {
    return []
  }
}

export default function CatalogExplorerView({
  parts,
  steps,
  lines,
  educationDiscounts,
  onModelPart,
  publicMode = false,
}: {
  parts: CatalogPart[]
  steps: StepLite[]
  lines: ProcurementLine[]
  educationDiscounts: EducationDiscountRow[]
  onModelPart: (part: CatalogPart, overridePriceCny?: number) => void
  publicMode?: boolean
}) {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialUrl = useMemo(() => {
    if (typeof window === 'undefined') return new URLSearchParams()
    return new URL(window.location.href).searchParams
  }, [])
  const urlCat = searchParams.get('cat') || ''
  const [category, setCategory] = useState(urlCat || initialUrl.get('cat') || '')

  useEffect(() => {
    setCategory(urlCat)
  }, [urlCat])

  const selectCategory = (cat: string) => {
    setCategory(cat)
    setSubtype('')
    setBrand('')
    setRanges({})
    setLimit(PAGE_SIZE)
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (cat) next.set('cat', cat)
      else next.delete('cat')
      return next
    }, { replace: true })
  }

  const [includeEquipment, setIncludeEquipment] = useState(false)
  const [subtype, setSubtype] = useState('')
  const [brand, setBrand] = useState('')
  const [keyword, setKeyword] = useState(() => initialUrl.get('q') || '')
  const [ranges, setRanges] = useState<Record<string, [number, number]>>({})
  const [rangesOpen, setRangesOpen] = useState(false)
  const [offerOnly, setOfferOnly] = useState(false)
  const [purchasedOnly, setPurchasedOnly] = useState(false)
  const [modelOnly, setModelOnly] = useState(false)
  const [sortKey, setSortKey] = useState(() => (initialUrl.get('sort') || '').split(':')[0] || '')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>(
    () => ((initialUrl.get('sort') || '').split(':')[1] as 'asc' | 'desc') || (initialUrl.get('sort')?.startsWith('price') ? 'asc' : 'desc'),
  )
  const [limit, setLimit] = useState(PAGE_SIZE)

  const [pickedIds, setPickedIds] = useState<string[]>(loadPickedFromStorage)
  const [compareOpen, setCompareOpen] = useState(false)
  const [compareHint, setCompareHint] = useState('')
  const [detailId, setDetailId] = useState<string | null>(null)

  const localMap = useMemo(() => buildPartLocalIndex(lines, steps, educationDiscounts), [lines, steps, educationDiscounts])

  const basePool = useMemo(() => {
    const withEquip = includeEquipment || category === 'equipment'
    return parts.filter((p) => withEquip || p.category !== 'equipment')
  }, [parts, includeEquipment, category])

  const categoryCounts = useMemo(() => {
    const m = new Map<string, number>()
    for (const p of basePool) m.set(p.category, (m.get(p.category) || 0) + 1)
    return m
  }, [basePool])

  const categoryKeys = useMemo(
    () => [...categoryCounts.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k),
    [categoryCounts],
  )

  const poolForCategory = useMemo(
    () => (category ? basePool.filter((p) => p.category === category) : basePool),
    [basePool, category],
  )

  const subtypeOptions = useMemo(() => {
    const m = new Map<string, number>()
    for (const p of poolForCategory) {
      const s = p.subtype || ''
      if (s) m.set(s, (m.get(s) || 0) + 1)
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1])
  }, [poolForCategory])

  const vendorOptions = useMemo(() => {
    const m = new Map<string, number>()
    for (const p of poolForCategory) {
      const v = p.vendor || ''
      if (v) m.set(v, (m.get(v) || 0) + 1)
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'))
  }, [poolForCategory])

  const axes = useMemo(() => extractRangeAxes(poolForCategory, 0.2), [poolForCategory])

  const viewItems = useMemo(() => buildCatalogViewItems(basePool, localMap), [basePool, localMap])

  const offerCount = useMemo(
    () => viewItems.filter((i) => (!category || i.part.category === category) && i.hasOffer).length,
    [viewItems, category],
  )
  const purchaseCount = useMemo(
    () => viewItems.filter((i) => (!category || i.part.category === category) && i.local.orderCount > 0).length,
    [viewItems, category],
  )
  const modelCount = useMemo(
    () => viewItems.filter((i) => (!category || i.part.category === category) && i.local.stepCount > 0).length,
    [viewItems, category],
  )

  const criteria: CatalogFilterCriteria = useMemo(
    () => ({
      category: category || undefined,
      subtype: subtype || undefined,
      brand: brand || undefined,
      keyword: keyword || undefined,
      ranges,
      offerOnly,
      purchasedOnly,
      modelOnly,
      sortKey: sortKey || undefined,
      sortDir,
    }),
    [category, subtype, brand, keyword, ranges, offerOnly, purchasedOnly, modelOnly, sortKey, sortDir],
  )

  const filtered = useMemo(() => filterAndSortCatalogItems(viewItems, criteria), [viewItems, criteria])
  const shown = filtered.slice(0, limit)

  useEffect(() => {
    setLimit(PAGE_SIZE)
  }, [category, subtype, brand, keyword, ranges, offerOnly, purchasedOnly, modelOnly])

  useEffect(() => {
    try {
      const u = new URL(window.location.href)
      if (category) u.searchParams.set('cat', category)
      else u.searchParams.delete('cat')
      if (keyword) u.searchParams.set('q', keyword)
      else u.searchParams.delete('q')
      if (sortKey) u.searchParams.set('sort', `${sortKey}:${sortDir}`)
      else u.searchParams.delete('sort')
      window.history.replaceState(null, '', `${u.pathname}${u.search}${u.hash}`)
    } catch {
      // ignore history errors
    }
  }, [category, keyword, sortKey, sortDir])

  useEffect(() => {
    try {
      localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(pickedIds))
    } catch {
      // ignore storage quota
    }
  }, [pickedIds])

  const activeAxesKeys = Object.keys(ranges).filter(
    (k) => ranges[k] && Number.isFinite(ranges[k][0]) && Number.isFinite(ranges[k][1]),
  )

  const hasFilter = Boolean(
    category || subtype || brand || keyword || offerOnly || purchasedOnly || modelOnly || activeAxesKeys.length || sortKey,
  )

  const resetAll = () => {
    selectCategory('')
    setSubtype('')
    setBrand('')
    setKeyword('')
    setRanges({})
    setOfferOnly(false)
    setPurchasedOnly(false)
    setModelOnly(false)
    setSortKey('')
    setSortDir('desc')
    setLimit(PAGE_SIZE)
  }

  const togglePick = (id: string) => {
    if (pickedIds.includes(id)) {
      setPickedIds((prev) => prev.filter((x) => x !== id))
      setCompareHint('')
      return
    }
    if (pickedIds.length >= 4) {
      setCompareHint('最多同时对比 4 个部件，可先移除一个再添加')
      setCompareOpen(true)
      return
    }
    setPickedIds((prev) => [...prev, id])
    setCompareHint('')
  }

  const itemById = useMemo(() => {
    const m = new Map<string, CatalogViewItem>()
    for (const it of viewItems) m.set(it.part.id, it)
    return m
  }, [viewItems])

  const pickedItems = pickedIds.map((id) => itemById.get(id)).filter((x): x is CatalogViewItem => Boolean(x))

  const compareLabels = useMemo(() => {
    const labels: string[] = []
    for (const it of pickedItems) {
      for (const f of partFactItems(it.part, 99)) {
        if (!labels.includes(f.label)) labels.push(f.label)
      }
    }
    return labels
  }, [pickedItems])

  const detailItem = detailId ? itemById.get(detailId) || null : null

  const selectSortField = (field: string) => {
    setSortKey(field)
    setSortDir(field === 'price' || field === 'bestPrice' ? 'asc' : 'desc')
    setLimit(PAGE_SIZE)
  }

  return (
    <div className="space-y-4 pb-28">
      <div className="rounded-[2px] border border-[#1E285E] bg-[#0B1033]/80 p-3.5 text-xs leading-relaxed text-[#94A3B8]">
        {publicMode ? (
          <>公开部件参数目录（口径参考 RoboWiki）：支持<strong className="text-[#E2E8F0]">吸顶搜索、品类与子类切换、参数区间筛选、参数排序与最多 4 项并排对比</strong>；价格均为公开目录参考价，参数等级 A/B/C 越接近 A 越经官方手册核对。</>
        ) : (
          <>
            参考 RoboWiki 部件库目录（catalog.html）视图交互实现：<strong className="text-[#E2E8F0]">吸顶搜索、品类与子类切换、参数范围区间筛选、任意参数列排序、最多 4 项并排对比托盘</strong>。
            在参考布局上叠加 NEC 本地数据：卡片显示<strong className="text-[#4FC3F7]">官方教育优惠价 / 淘宝实付均价</strong>对比参考价、有本地 STEP 的部件可直接在卡片上下载三维模型；上游产品图不加载，图片取本机实购商品缩略图或参数标识卡。
          </>
        )}
      </div>

      {/* Sticky search bar (reference to catalog.html) */}
      <div className="sticky top-2 z-30 rounded-[2px] border border-[#1E285E] bg-[#070A1D]/95 px-3 py-2.5 backdrop-blur-md">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E8BA8]" />
            <input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索型号、厂商、品牌或用途关键词…"
              className="h-9 w-full rounded-[2px] border border-[#1E285E] bg-[#0B1033] pl-9 pr-9 text-sm text-[#F1F5F9] placeholder:text-[#5A6472] focus:border-[#1FA9E8] focus:outline-none"
            />
            {keyword && (
              <button
                onClick={() => setKeyword('')}
                aria-label="清空搜索"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7E8BA8] hover:text-zinc-200"
              >
                ×
              </button>
            )}
          </div>
          <div className="flex items-center justify-between gap-3 text-xs sm:justify-end">
            <span className="text-[#94A3B8]">
              <strong className="font-mono text-[#F1F5F9]">{filtered.length}</strong> 个结果
              {category && <span> · {LOCAL_CAT_LABELS[category] || category}</span>}
            </span>
            {hasFilter && (
              <button
                onClick={resetAll}
                className="inline-flex items-center gap-1 rounded border border-[#2A3880] px-2.5 py-1 text-[#CBD5E1] hover:border-[#1FA9E8] hover:text-[#4FC3F7]"
              >
                <RotateCcw className="h-3 w-3" /> 重置
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category chips */}
      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => selectCategory('')}
          className={`rounded-[2px] px-2.5 py-1.5 text-xs font-medium transition ${
            !category ? 'bg-[#1FA9E8] text-[#070A1D] ring-1 ring-[#1FA9E8]' : 'bg-[#0B1033] text-[#94A3B8] ring-1 ring-[#1E285E] hover:text-zinc-100'
          }`}
        >
          全部 <span className="font-mono opacity-70">{basePool.length}</span>
        </button>
        {categoryKeys.map((cat) => (
          <button
            key={cat}
            onClick={() => selectCategory(category === cat ? '' : cat)}
            className={`rounded-[2px] px-2.5 py-1.5 text-xs font-medium transition ${
              category === cat ? 'bg-[#1FA9E8] text-[#070A1D] ring-1 ring-[#1FA9E8]' : 'bg-[#0B1033] text-[#94A3B8] ring-1 ring-[#1E285E] hover:text-zinc-100'
            }`}
          >
            {LOCAL_CAT_LABELS[cat] || cat} <span className="font-mono opacity-70">{categoryCounts.get(cat) || 0}</span>
          </button>
        ))}
        <label className="ml-auto inline-flex items-center gap-1.5 self-center text-[11px] text-[#7E8BA8]">
          <input
            type="checkbox"
            checked={includeEquipment}
            onChange={(e) => {
              setIncludeEquipment(e.target.checked)
              if (!e.target.checked && category === 'equipment') selectCategory('')
            }}
            className="accent-[#1FA9E8]"
          />
          显示实验设备品类
        </label>
      </div>

      {/* Subtype chips */}
      {category && subtypeOptions.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setSubtype('')}
            className={`rounded px-2.5 py-1 text-xs ${!subtype ? 'bg-[#141B5E] text-[#F1F5F9]' : 'text-[#94A3B8] hover:text-zinc-200'}`}
          >
            全部子类
          </button>
          {subtypeOptions.map(([sub, count]) => (
            <button
              key={sub}
              onClick={() => setSubtype(subtype === sub ? '' : sub)}
              className={`rounded px-2.5 py-1 text-xs ${
                subtype === sub ? 'bg-[#1FA9E8]/15 text-[#4FC3F7] ring-1 ring-[#1FA9E8]/40' : 'bg-[#0B1033]/90 text-[#94A3B8] ring-1 ring-zinc-800/80 hover:text-zinc-200'
              }`}
            >
              {sub} <span className="font-mono opacity-70">{count}</span>
            </button>
          ))}
        </div>
      )}

      {/* Quick toggles + brand + sort (reference to catalog.html) */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <button
          onClick={() => setOfferOnly((v) => !v)}
          className={`rounded px-2.5 py-1 ${
            offerOnly ? 'bg-[#1FA9E8] text-[#070A1D] ring-1 ring-[#1FA9E8]' : 'bg-[#0B1033] text-[#94A3B8] ring-1 ring-[#1E285E]'
          }`}
          title="含官方教育优惠价或实付价低于目录参考价的部件"
        >
          有优惠 <span className="font-mono opacity-70">{offerCount}</span>
        </button>
        <button
          onClick={() => setPurchasedOnly((v) => !v)}
          className={`rounded px-2.5 py-1 ${
            purchasedOnly ? 'bg-[#1FA9E8] text-[#070A1D] ring-1 ring-[#1FA9E8]' : 'bg-[#0B1033] text-[#94A3B8] ring-1 ring-[#1E285E]'
          }`}
          title="NEC 淘宝有效订单中实际购买过的型号"
        >
          有采购记录 <span className="font-mono opacity-70">{purchaseCount}</span>
        </button>
        <button
          onClick={() => setModelOnly((v) => !v)}
          className={`rounded px-2.5 py-1 ${
            modelOnly ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/40' : 'bg-[#0B1033] text-[#94A3B8] ring-1 ring-[#1E285E]'
          }`}
          title="本地已有可直接下载 STEP 三维模型的部件"
        >
          有 STEP 模型 <span className="font-mono opacity-70">{modelCount}</span>
        </button>

        <span className="mx-1 text-zinc-700">|</span>

        <label className="inline-flex items-center gap-1.5 text-[#94A3B8]">
          品牌
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="rounded border border-[#1E285E] bg-[#0B1033] px-2 py-1 text-xs text-[#E2E8F0]"
          >
            <option value="">全部品牌（{vendorOptions.length}）</option>
            {vendorOptions.map(([v, n]) => (
              <option key={v} value={v}>
                {v}（{n}）
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-1.5 text-[#94A3B8]">
          排序
          <select
            value={sortKey}
            onChange={(e) => selectSortField(e.target.value)}
            className="rounded border border-[#1E285E] bg-[#0B1033] px-2 py-1 text-xs text-[#E2E8F0]"
          >
            <option value="">综合推荐</option>
            <option value="bestPrice">本地最优到手价</option>
            <option value="price">目录参考价格</option>
            <option value="stepCount">本地 STEP 可用性</option>
            {axes.map((a) => (
              <option key={a.key} value={a.key}>
                {a.label}{a.unit ? ` (${a.unit.trim()})` : ''}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-1.5 text-[#94A3B8]">
          方向
          <select
            value={sortDir}
            disabled={!sortKey}
            onChange={(e) => setSortDir(e.target.value as 'asc' | 'desc')}
            className="rounded border border-[#1E285E] bg-[#0B1033] px-2 py-1 text-xs text-[#E2E8F0] disabled:opacity-50"
          >
            <option value="asc">升序</option>
            <option value="desc">降序</option>
          </select>
        </label>
      </div>

      {/* Parameter range filter panel */}
      {axes.length > 0 && (
        <section className="overflow-hidden rounded-[2px] border border-[#1E285E] bg-[#0B1033]/80">
          <div className="flex flex-wrap items-center gap-2 px-3.5 py-2.5 text-xs">
            <span className="font-semibold text-[#E2E8F0]">参数范围</span>
            <span className="font-mono text-[#7E8BA8]">
              {activeAxesKeys.length ? `${activeAxesKeys.length} 项生效` : `${axes.length} 个可筛参数轴`}
            </span>
            {activeAxesKeys.length > 0 && (
              <button onClick={() => setRanges({})} className="text-[#1FA9E8] hover:underline">
                清除参数
              </button>
            )}
            <button onClick={() => setRangesOpen((v) => !v)} className="ml-auto text-[#94A3B8] hover:text-zinc-100">
              {rangesOpen ? '收起 ▲' : `展开（${axes.length}）▼`}
            </button>
          </div>

          {activeAxesKeys.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#1E285E] px-3.5 py-2">
              {activeAxesKeys.map((k) => {
                const axis = axes.find((a) => a.key === k)
                const val = ranges[k]
                return (
                  <button
                    key={k}
                    onClick={() => setRanges((prev) => {
                      const copy = { ...prev }
                      delete copy[k]
                      return copy
                    })}
                    className="inline-flex items-center gap-1.5 rounded bg-[#1FA9E8]/10 px-2 py-1 font-mono text-[11px] text-[#4FC3F7] ring-1 ring-[#1FA9E8]/40 hover:bg-cyan-500/20"
                    title="点击移除该区间条件"
                  >
                    {axis?.label || specFieldLabel(k).label} {val[0]}–{val[1]}{axis?.unit || ''} <span>×</span>
                  </button>
                )
              })}
            </div>
          )}

          {rangesOpen && (
            <div className="grid grid-cols-1 gap-3 border-t border-[#1E285E] p-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {axes.map((axis) => {
                const cur = ranges[axis.key]
                const loVal = cur ? cur[0] : axis.min
                const hiVal = cur ? cur[1] : axis.max
                return (
                  <div key={axis.key} className="rounded-[2px] border border-[#1E285E] bg-[#070A1D]/80 p-2.5">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-[#CBD5E1]">
                        {axis.label}
                        {axis.unit && <span className="ml-1 font-mono text-[10px] text-[#7E8BA8]">{axis.unit.trim()}</span>}
                      </span>
                      {cur && (
                        <button
                          onClick={() => setRanges((prev) => {
                            const copy = { ...prev }
                            delete copy[axis.key]
                            return copy
                          })}
                          className="text-[10px] text-[#7E8BA8] hover:text-zinc-200"
                        >
                          重置
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        step="any"
                        value={cur ? cur[0] : ''}
                        placeholder={String(axis.min)}
                        onChange={(e) => {
                          const n = Number(e.target.value)
                          if (e.target.value.trim() === '') {
                            setRanges((prev) => {
                              const copy = { ...prev }
                              delete copy[axis.key]
                              return copy
                            })
                            return
                          }
                          if (Number.isFinite(n)) {
                            const hi = cur ? cur[1] : axis.max
                            setRanges((prev) => ({ ...prev, [axis.key]: [Math.min(n, hi), hi] }))
                          }
                        }}
                        className="w-full rounded border border-[#1E285E] bg-[#0B1033] px-2 py-1 font-mono text-xs text-[#F1F5F9] placeholder:text-[#5A6472]"
                      />
                      <span className="text-xs text-[#7E8BA8]">至</span>
                      <input
                        type="number"
                        step="any"
                        value={cur ? cur[1] : ''}
                        placeholder={String(axis.max)}
                        onChange={(e) => {
                          const n = Number(e.target.value)
                          if (e.target.value.trim() === '') {
                            setRanges((prev) => {
                              const copy = { ...prev }
                              delete copy[axis.key]
                              return copy
                            })
                            return
                          }
                          if (Number.isFinite(n)) {
                            const lo = cur ? cur[0] : axis.min
                            setRanges((prev) => ({ ...prev, [axis.key]: [lo, Math.max(lo, n)] }))
                          }
                        }}
                        className="w-full rounded border border-[#1E285E] bg-[#0B1033] px-2 py-1 font-mono text-xs text-[#F1F5F9] placeholder:text-[#5A6472]"
                      />
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-[#5A6472]">
                      全量范围 {axis.min}–{axis.max}
                      {axis.unit}
                      {loVal !== axis.min || hiVal !== axis.max ? ' · 已限制' : ''}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* Card grid */}
      {shown.length === 0 ? (
        <div className="rounded-[2px] border border-dashed border-[#1E285E] py-16 text-center text-sm text-[#7E8BA8]">
          <div className="font-medium text-[#CBD5E1]">没有匹配的部件</div>
          <p className="mt-1 text-xs">可放宽参数范围、取消子类或快捷筛选条件。</p>
          {hasFilter && (
            <button onClick={resetAll} className="mt-4 rounded border border-[#2A3880] px-3 py-1.5 text-xs text-[#E2E8F0] hover:border-[#1FA9E8]">
              清空筛选
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((it) => {
            const p = it.part
            const facts = partFactItems(p, 4)
            const isPicked = pickedIds.includes(p.id)
            const firstStep = it.local.steps[0]
            const catName = LOCAL_CAT_LABELS[p.category] || p.category
            const bestTag = it.local.educationPriceCny !== null ? '教育优惠价' : it.local.avgUnitPriceCny !== null && it.bestPriceCny === it.local.avgUnitPriceCny ? '实付均价' : '目录价'
            const cardImage = it.local.primaryImage || p.image_url || null

            return (
              <div
                key={p.id}
                className="group relative flex flex-col overflow-hidden rounded-[2px] border border-[#1E285E] bg-[#0B1033]/80 transition duration-150 hover:-translate-y-0.5 hover:border-[#1FA9E8]"
              >
                <button
                  onClick={() => togglePick(p.id)}
                  aria-pressed={isPicked}
                  title={isPicked ? '移出对比' : '加入对比（最多 4 个）'}
                  className={`absolute right-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[11px] font-medium backdrop-blur transition ${
                    isPicked
                      ? 'border-[#1FA9E8] bg-[#1FA9E8] text-[#070A1D]'
                      : 'border-[#2A3880] bg-[#0B1033]/90 text-[#E2E8F0] hover:border-[#1FA9E8]'
                  }`}
                >
                  {isPicked ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                  {isPicked ? '已加入' : '加入对比'}
                </button>

                <div
                  onClick={() => setDetailId(p.id)}
                  className="relative flex h-36 cursor-pointer items-center justify-center overflow-hidden border-b border-[#1E285E] bg-[#070A1D] p-3"
                >
                  {cardImage ? (
                    <ProductImage
                      localSrc={cardImage}
                      remoteSrc={it.local.primaryImageRemote}
                      alt={p.title || p.model || p.id}
                      className="h-full w-full rounded object-contain"
                      enablePreview={false}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center">
                      <Box className="mb-2 h-8 w-8 text-[#5A6472] transition group-hover:text-cyan-400/70" />
                      <div className="max-w-[200px] truncate font-mono text-xs font-semibold text-[#CBD5E1]">{p.model || p.title}</div>
                      <div className="mt-1 text-[10px] text-[#5A6472]">{publicMode ? '参数部件 · 点击查看规格' : '参数部件 · 点击看规格与建模'}</div>
                    </div>
                  )}
                  <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col items-start gap-1">
                    {it.hasOffer && (
                      <span className="rounded bg-emerald-500/90 px-1.5 py-0.5 text-[10px] font-semibold text-[#070A1D]">优惠</span>
                    )}
                    {it.local.orderCount > 0 && (
                      <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] text-sky-200 ring-1 ring-sky-500/30">
                        实购 {it.local.totalQuantity} 件
                      </span>
                    )}
                    {it.local.stepCount > 0 && (
                      <span className="rounded bg-[#1FA9E8]/20 px-1.5 py-0.5 font-mono text-[10px] text-[#4FC3F7] ring-1 ring-[#1FA9E8]/40">
                        STEP ×{it.local.stepCount}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-2 p-3.5">
                  <div className="truncate text-xs text-[#7E8BA8]">
                    {catName} · {p.vendor_cn || p.vendor || '未标品牌'}
                  </div>
                  <button
                    onClick={() => setDetailId(p.id)}
                    className="line-clamp-2 min-h-10 text-left text-sm font-semibold leading-5 text-[#F1F5F9] group-hover:text-cyan-200"
                  >
                    {p.model || p.title || p.id}
                  </button>

                  <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                    {facts.map((f) => (
                      <div key={f.key} className="min-w-0">
                        <dt className="text-[11px] text-[#7E8BA8]">{f.label}</dt>
                        <dd className="truncate font-mono text-xs text-[#E2E8F0]" title={f.value}>
                          {f.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-auto border-t border-[#1E285E] pt-2.5">
                    <div className="flex items-end justify-between gap-2 text-xs">
                      <div>
                        {it.bestPriceCny !== null ? (
                          <div className="flex items-baseline gap-1.5">
                            <span className={`font-mono text-base font-bold ${bestTag !== '目录价' ? 'text-emerald-300' : 'text-[#F1F5F9]'}`}>
                              {formatCny(it.bestPriceCny)}
                            </span>
                            <span className="text-[10px] text-[#7E8BA8]">{bestTag}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-[#7E8BA8]">未报价</span>
                        )}
                        {it.bestPriceCny !== null && it.referencePriceCny !== null && it.bestPriceCny < it.referencePriceCny && (
                          <div className="font-mono text-[10px] text-[#7E8BA8] line-through">参考 {formatCny(it.referencePriceCny)}</div>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {p.source_tier && (
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                              p.source_tier === 'A'
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : p.source_tier === 'B'
                                  ? 'bg-sky-500/15 text-sky-300'
                                  : 'bg-red-500/15 text-red-300'
                            }`}
                            title={`来源可信等级 ${p.source_tier}（越接近 A 越经官方手册核对）`}
                          >
                            {p.source_tier} 级
                          </span>
                        )}
                        {firstStep && (
                          <a
                            href={firstStep.downloadUrl}
                            download
                            onClick={(e) => e.stopPropagation()}
                            title={`直接下载本地三维模型：${firstStep.fileName}（${formatCny(0).replace('¥0', '')}${Math.round(firstStep.sizeBytes / 1024)} KB）`}
                            className="inline-flex items-center gap-0.5 rounded border border-[#1FA9E8]/60 bg-[#1FA9E8]/15 px-2 py-1 font-mono text-[11px] text-[#4FC3F7] hover:bg-[#1FA9E8]/25"
                          >
                            <Download className="h-3 w-3" /> STEP
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <button onClick={() => setDetailId(p.id)} className="text-[#1FA9E8] hover:underline">
                        {publicMode ? '查看全部参数' : '全部参数 / 下载'}
                      </button>
                      {!publicMode && p.category === 'actuator' && (
                        <button
                          onClick={() => onModelPart(p, it.local.avgUnitPriceCny || it.local.educationPriceCny || undefined)}
                          className="inline-flex items-center gap-0.5 text-[#94A3B8] hover:text-[#4FC3F7]"
                        >
                          <Layers className="h-3 w-3" /> 用于建模
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Load more button (reference to catalog.html) */}
      {filtered.length > PAGE_SIZE && (
        <div className="flex flex-col items-center gap-1.5 pt-2">
          <p className="font-mono text-xs text-[#7E8BA8]">
            已显示 {shown.length} / {filtered.length}
          </p>
          {limit < filtered.length ? (
            <button
              onClick={() => setLimit((v) => v + PAGE_SIZE)}
              className="rounded-[2px] border border-[#2A3880] bg-[#0B1033] px-6 py-2 text-xs font-medium text-[#E2E8F0] hover:border-[#1FA9E8]"
            >
              加载更多（剩余 {filtered.length - limit}）
            </button>
          ) : (
            <p className="text-xs text-[#7E8BA8]">已显示全部 {filtered.length} 个部件</p>
          )}
        </div>
      )}

      {/* Bottom floating compare tray (reference to catalog.html, max 4) */}
      {pickedIds.length > 0 && (
        <div className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-5xl overflow-hidden rounded-[2px] border border-[#2A3880] bg-[#0B1033]/95 shadow-2xl backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2 border-b border-[#1E285E] px-3.5 py-2.5 text-xs">
            <Package className="h-3.5 w-3.5 text-[#1FA9E8]" />
            <span className="font-mono font-semibold text-[#F1F5F9]">对比 {pickedIds.length}/4</span>
            <button
              onClick={() => setCompareOpen((v) => !v)}
              className="rounded-[2px] border border-[#2A3880] bg-[#070A1D] px-2.5 py-1 text-[#E2E8F0] hover:border-[#1FA9E8]"
            >
              {compareOpen ? '收起对比' : '展开对比'}
            </button>
            {compareHint && <span className="text-amber-300">{compareHint}</span>}
            <button onClick={() => { setPickedIds([]); setCompareOpen(false) }} className="ml-auto text-[#94A3B8] hover:text-zinc-100">
              清空
            </button>
          </div>
          {compareOpen && (
            <div className="max-h-[56vh] overflow-auto p-3">
              <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                <thead>
                  <tr>
                    <th className="sticky left-0 z-10 w-28 bg-[#0B1033] p-2 font-medium text-[#94A3B8]">参数</th>
                    {pickedItems.map((it) => {
                      const p = it.part
                      return (
                        <th key={p.id} className="min-w-[175px] p-2 align-top">
                          <div className="flex items-start gap-2">
                            {it.local.primaryImage || p.image_url ? (
                              <ProductImage localSrc={it.local.primaryImage || p.image_url} remoteSrc={it.local.primaryImageRemote} alt={p.model || p.id} className="h-11 w-11" enablePreview={false} />
                            ) : (
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-[#1E285E] bg-[#070A1D] text-[#7E8BA8]">
                                <Box className="h-4 w-4" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="line-clamp-2 font-semibold text-[#F1F5F9]">{p.model || p.title || p.id}</div>
                              <div className="mt-0.5 truncate text-[11px] text-[#7E8BA8]">{p.vendor_cn || p.vendor}</div>
                            </div>
                            <button
                              onClick={() => togglePick(p.id)}
                              aria-label="移出对比"
                              className="rounded p-0.5 text-[#7E8BA8] hover:bg-[#141B5E] hover:text-white"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-[#1E285E]">
                    <th className="sticky left-0 z-10 bg-[#0B1033] p-2 font-medium text-[#94A3B8]">最优价格</th>
                    {pickedItems.map((it) => (
                      <td key={it.part.id} className="p-2 font-mono font-semibold text-emerald-300">
                        {it.bestPriceCny !== null ? formatCny(it.bestPriceCny) : '未报价'}
                        {it.referencePriceCny !== null && it.bestPriceCny !== null && it.bestPriceCny < it.referencePriceCny && (
                          <span className="ml-1.5 text-[10px] font-normal text-[#7E8BA8] line-through">¥{it.referencePriceCny}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-t border-[#1E285E]">
                    <th className="sticky left-0 z-10 bg-[#0B1033] p-2 font-medium text-[#94A3B8]">本地 STEP 下载</th>
                    {pickedItems.map((it) => (
                      <td key={it.part.id} className="p-2">
                        {it.local.steps.length > 0 ? (
                          <div className="space-y-1">
                            {it.local.steps.slice(0, 2).map((s) => (
                              <a key={s.downloadUrl} href={s.downloadUrl} download className="block truncate text-[#4FC3F7] hover:underline">
                                ↓ {s.fileName}
                              </a>
                            ))}
                            {it.local.steps.length > 2 && <span className="text-[#7E8BA8]">共 {it.local.steps.length} 个</span>}
                          </div>
                        ) : (
                          <span className="text-[#5A6472]">—</span>
                        )}
                      </td>
                    ))}
                  </tr>
                  {compareLabels.map((label) => (
                    <tr key={label} className="border-t border-[#1E285E]">
                      <th className="sticky left-0 z-10 bg-[#0B1033] p-2 font-medium text-[#94A3B8]">{label}</th>
                      {pickedItems.map((it) => {
                        const match = partFactItems(it.part, 99).find((f) => f.label === label)
                        return (
                          <td key={it.part.id} className="p-2 font-mono text-[#E2E8F0]">
                            {match?.value ?? '—'}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Detail modal */}
      {detailItem && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm" onClick={() => setDetailId(null)}>
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[2px] border border-[#1E285E] bg-[#070A1D] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs text-[#7E8BA8]">
                  {LOCAL_CAT_LABELS[detailItem.part.category] || detailItem.part.category} · {detailItem.part.vendor || ''}
                  {detailItem.part.vendor_cn ? `（${detailItem.part.vendor_cn}）` : ''}
                </div>
                <h3 className="mt-1 text-lg font-bold text-[#F1F5F9]">{detailItem.part.model || detailItem.part.title}</h3>
              </div>
              <button onClick={() => setDetailId(null)} className="rounded p-1 text-[#94A3B8] hover:bg-[#141B5E] hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {(detailItem.local.primaryImage || detailItem.part.image_url) && (
              <div className="mt-3 flex h-52 items-center justify-center overflow-hidden rounded-[2px] border border-[#1E285E] bg-[#0B1033] p-2">
                <ProductImage
                  localSrc={detailItem.local.primaryImage || detailItem.part.image_url}
                  remoteSrc={detailItem.local.primaryImageRemote}
                  alt={detailItem.part.title || detailItem.part.model || detailItem.part.id}
                  className="h-full w-full object-contain"
                />
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
              <span className="text-[#CBD5E1]">
                目录参考价 <strong className="font-mono text-[#F1F5F9]">{detailItem.referencePriceCny !== null ? formatCny(detailItem.referencePriceCny) : '未报价'}</strong>
              </span>
              {detailItem.local.educationPriceCny !== null && (
                <span className="text-emerald-300">NEC 教育优惠价 <strong className="font-mono">{formatCny(detailItem.local.educationPriceCny)}</strong></span>
              )}
              {detailItem.local.avgUnitPriceCny !== null && (
                <span className="text-[#4FC3F7]">
                  淘宝实付均价 {formatCny(detailItem.local.avgUnitPriceCny)}（{detailItem.local.orderCount} 单 / {detailItem.local.totalQuantity} 件）
                </span>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {partFactItems(detailItem.part, 99).map((f) => (
                <div key={f.key} className="flex justify-between gap-3 rounded border border-[#1E285E] bg-[#0B1033]/80 px-2.5 py-1.5 text-xs">
                  <span className="text-[#7E8BA8]">{f.label}</span>
                  <span className="font-mono text-[#E2E8F0]">{f.value}</span>
                </div>
              ))}
            </div>

            {detailItem.local.steps.length > 0 && (
              <div className="mt-4 rounded-[2px] border border-[#1FA9E8]/35 bg-[#1FA9E8]/5 p-3">
                <div className="mb-2 text-xs font-semibold text-[#4FC3F7]">本地可下载三维模型（{detailItem.local.steps.length} 个，已校验存在）</div>
                <div className="space-y-1.5">
                  {detailItem.local.steps.map((s) => (
                    <div key={s.downloadUrl} className="flex flex-wrap items-center justify-between gap-2 rounded bg-[#070A1D]/85 px-2.5 py-1.5 text-xs">
                      <span className="truncate font-mono text-[#E2E8F0]" title={s.fileName}>
                        {s.fileName}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] text-[#7E8BA8]">{(s.sizeBytes / 1024 / 1024).toFixed(1)} MB</span>
                        <a href={s.downloadUrl} download className="rounded bg-[#1FA9E8]/20 px-2 py-0.5 text-[#4FC3F7] hover:bg-[#1FA9E8]/30">
                          下载 STEP
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <button
                onClick={() => togglePick(detailItem.part.id)}
                className="rounded-[2px] border border-[#2A3880] px-3 py-1.5 text-[#E2E8F0] hover:border-[#1FA9E8]"
              >
                {pickedIds.includes(detailItem.part.id) ? '移出对比托盘' : '加入对比托盘'}
              </button>
              {detailItem.part.category === 'actuator' && (
                <button
                  onClick={() => {
                    setDetailId(null)
                    onModelPart(detailItem.part, detailItem.local.avgUnitPriceCny || detailItem.local.educationPriceCny || undefined)
                  }}
                  className="rounded-[2px] bg-[#1FA9E8]/20 px-3 py-1.5 font-medium text-[#1FA9E8] hover:bg-[#1FA9E8]/30"
                >
                  用于参数建模并导出 MJCF
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
